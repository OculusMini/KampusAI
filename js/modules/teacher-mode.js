(function () {
  const SESSION_KEY = "kampusai:teacher-session";
  const REMEMBER_KEY = "kampusai:teacher-session-remembered";
  const APPLICATION_KEY = "kampusai:teacher-application-session";
  const esc = value => App.utils.esc(value);
  const pick = (tr, en, de) => App.i18n?.pick ? App.i18n.pick(tr, en, de) : (App.i18n?.lang === "en" ? en : tr);
  let memorySession = "", verifiedUntil = 0, applicationAccess = null;

  function apiBase() {
    if (App.config?.teacherServerUrl) return String(App.config.teacherServerUrl).replace(/\/+$/, "");
    const localHost = ["localhost", "127.0.0.1"].includes(window.location?.hostname);
    if (window.location?.protocol === "http:" && localHost) return "http://localhost:8787";
    return String(App.config.serverUrl || "").replace(/\/+$/, "");
  }

  function token() {
    try { return memorySession || localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || ""; } catch { return memorySession; }
  }
  function setToken(value, remember = false) {
    memorySession = value || "";
    verifiedUntil = 0;
    try {
      localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
      if (value) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, value);
      if (remember) localStorage.setItem(REMEMBER_KEY, "1"); else localStorage.removeItem(REMEMBER_KEY);
    } catch { /* Memory-only session for restricted WebViews. */ }
    window.dispatchEvent(new Event("da:teacher-auth"));
  }
  function remembered() {
    try { return localStorage.getItem(REMEMBER_KEY) === "1" && !!localStorage.getItem(SESSION_KEY); } catch { return false; }
  }
  function setApplicationAccess(value) {
    applicationAccess = value || null;
    try { if (value) sessionStorage.setItem(APPLICATION_KEY, JSON.stringify(value)); else sessionStorage.removeItem(APPLICATION_KEY); } catch { /* Access remains available for this page only. */ }
  }
  function getApplicationAccess() {
    if (applicationAccess) return applicationAccess;
    try { applicationAccess = JSON.parse(sessionStorage.getItem(APPLICATION_KEY) || "null"); } catch { applicationAccess = null; }
    return applicationAccess && /^[a-f0-9]{24}$/.test(applicationAccess.id || "") && /^[a-f0-9]{64}$/.test(applicationAccess.manageSecret || "") ? applicationAccess : null;
  }
  async function api(path, data) {
    const response = await fetch(apiBase() + path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data || {}),
      cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    });
    const value = await response.json().catch(() => null);
    if (!response.ok || !value) throw new Error(typeof value?.error === "string" ? value.error : pick("İstek tamamlanamadı. Bağlantını kontrol edip yeniden dene.", "The request could not be completed. Check your connection and retry.", "Die Anfrage konnte nicht abgeschlossen werden. Prüfe die Verbindung und versuche es erneut."));
    return value;
  }
  async function verify(force = false) {
    if (!navigator.onLine) { verifiedUntil = 0; return false; }
    const session = token();
    if (!/^[a-f0-9]{64}$/.test(session)) return false;
    if (!force && Date.now() < verifiedUntil) return true;
    try {
      const result = await api("/teacher/session", { session });
      verifiedUntil = result.active === true ? Date.now() + 15000 : 0;
      return result.active === true;
    } catch { verifiedUntil = 0; return false; }
  }
  async function logout() {
    const session = token();
    setToken("");
    try { if (session) await api("/teacher/logout", { session }); } catch { /* Local logout still clears the session token. */ }
  }
  async function guard(view) {
    if (navigator.onLine && await verify(true)) {
      const route = App.router?.current()?.path;
      const stop = () => { window.removeEventListener("offline", offline); window.removeEventListener("da:route", changed); };
      const offline = () => { if (App.router?.current()?.path === route) lock(); else stop(); };
      const changed = event => { if (event.detail?.path !== route) stop(); };
      window.addEventListener("offline", offline);
      window.addEventListener("da:route", changed);
      return true;
    }
    const lock = () => { view.innerHTML = '<div class="page page--narrow"><section class="card"><h1>' + esc(pick("Öğretmen erişimi gerekli", "Teacher access required", "Lehrerzugang erforderlich")) + '</h1><p>' + esc(pick("Bu işlem için çevrimiçi doğrulanmış etkin öğretmen hesabı gerekir. Çevrimdışı öğretmen yetkisi henüz imzalı ve zaman sınırlı olmadığı için kapalıdır; mevcut QR ve sınıf kayıtları korunur.", "This action requires an active teacher account verified online. Offline teacher access remains locked because signed, time-limited grants are not configured; existing QR and class records are preserved.", "Für diese Aktion ist ein online bestätigtes, aktives Lehrerkonto erforderlich. Offline-Lehrerzugriff bleibt gesperrt, da keine signierten, zeitlich begrenzten Berechtigungen eingerichtet sind; QR- und Klassendaten bleiben erhalten.")) + '</p><a class="btn btn--primary" href="#/ogretmen-modu">' + esc(pick("Öğretmen Modu’na git", "Open Teacher Mode", "Lehrermodus öffnen")) + '</a></section></div>'; };
    lock();
    return false;
  }
  App.teacherAuth = { token, verify, logout, setToken, guard, hasSession: () => /^[a-f0-9]{64}$/.test(token()) };

  const field = (id, label, type = "text", options = "") => '<label class="field"><span>' + esc(label) + '</span><input class="input" id="' + id + '" name="' + id + '" type="' + type + '" ' + options + ' required></label>';
  const message = text => '<p class="teacher-mode__message" role="status" aria-live="polite">' + esc(text) + '</p>';
  const card = (title, copy, body) => '<section class="card teacher-mode__card"><h2>' + esc(title) + '</h2><p>' + esc(copy) + '</p>' + body + '</section>';
  const frame = body => '<div class="page page--narrow teacher-mode"><header class="page-head"><div><h1>' + esc(pick("Öğretmen Modu", "Teacher Mode", "Lehrermodus")) + '</h1><p>' + esc(pick("Başvuru, öğretmen hesabı ve sınıf araçları", "Applications, teacher accounts and class tools", "Bewerbungen, Lehrerkonten und Klassenwerkzeuge")) + '</p></div></header>' + body + '</div>';

  function applicationForm(values = {}, action = "apply") {
    const value = name => esc(values[name] || "");
    return '<form data-form="' + action + '" class="teacher-mode__form">' +
      '<input type="hidden" name="name" value="Öğretmen adayı"><input type="hidden" name="institution" value="Belirtilmedi">' +
      '<label class="field"><span>' + esc(pick("Ders veya uzmanlık alanı", "Subject or area", "Fach oder Bereich")) + '</span><input class="input" name="role" maxlength="80" value="' + value("role") + '" required></label>' +
      '<label class="field"><span>' + esc(pick("İletişim e-postası", "Contact email", "Kontakt-E-Mail")) + '</span><input class="input" name="email" type="email" maxlength="160" autocomplete="email" value="' + value("email") + '" required></label>' +
      '<label class="field"><span>' + esc(pick("Öğretim deneyimin ve yaklaşımın", "Teaching experience and approach", "Unterrichtserfahrung und Ansatz")) + '</span><textarea class="input" name="experience" rows="3" minlength="20" maxlength="220" required>' + value("experience") + '</textarea></label>' +
      '<label class="field"><span>' + esc(pick("KampüsAI’ı nasıl kullanacaksın?", "How will you use KampüsAI?", "Wie möchtest du KampüsAI nutzen?")) + '</span><textarea class="input" name="useCase" rows="3" minlength="30" maxlength="300" required>' + value("useCase") + '</textarea></label>' +
      '<label class="field"><span>' + esc(pick("Ek bilgi (isteğe bağlı)", "Additional context (optional)", "Zusätzlicher Kontext (optional)")) + '</span><textarea class="input" name="reason" rows="2" maxlength="160">' + value("reason") + '</textarea></label>' +
      '<label class="teacher-mode__trap" aria-hidden="true">' + esc(pick("Web sitesi", "Website", "Website")) + '<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<label class="teacher-mode__consent"><input type="checkbox" name="consent" required><span>' + esc(pick(
        "Başvuru açıklamam iletişim bilgileri ayıklandıktan sonra AI tarafından yalnızca ön incelemeden geçirilebilir. AI karar vermez; son kararı yönetici verir. E-posta adresim başvuruyu takip etmek ve onaylanırsa aktivasyon kodu göndermek için kullanılır.",
        "My statement may receive an AI pre-review after contact details are removed. AI does not decide; an administrator makes the final decision. My email is used to track the application and send an activation code if approved.",
        "Meine Erklärung kann nach Entfernung von Kontaktdaten durch KI vorgeprüft werden. Die KI entscheidet nicht; ein Administrator trifft die endgültige Entscheidung. Meine E-Mail wird zur Verfolgung der Bewerbung und zum Versand eines Aktivierungscodes bei Genehmigung verwendet.")) + '</span></label>' +
      '<p class="hint">' + esc(pick("Ad-soyad, telefon, kimlik numarası, kurum adı, öğrenci bilgisi, belge veya fotoğraf istemiyoruz. Başvuruyu değerlendirebilmek için branş, deneyim ve kullanım amacını yaz; kişisel ya da öğrenciye ait bilgi ekleme. Saklama süresi yönetim panelinde yapılandırılır.", "We do not ask for your name, phone, ID number, institution, student data, documents or photos. Describe your subject, experience and intended use; do not include personal or student information. Retention is configurable in the admin panel.", "Wir fragen weder Namen, Telefonnummer, Ausweisnummer, Institution noch Schülerdaten, Dokumente oder Fotos ab. Beschreibe Fach, Erfahrung und geplante Nutzung; gib keine persönlichen Daten oder Schülerdaten an. Die Aufbewahrung ist im Adminbereich konfigurierbar.")) + '</p>' +
      '<button class="btn btn--primary" type="submit">' + esc(pick(action === "update" ? "Ek bilgiyi gönder" : action === "reapply" ? "Yeniden başvur" : "Başvuruyu gönder", action === "update" ? "Send update" : action === "reapply" ? "Reapply" : "Submit application", action === "update" ? "Ergänzung senden" : action === "reapply" ? "Erneut bewerben" : "Bewerbung senden")) + '</button></form>';
  }

  function loginForm() {
    return '<form data-form="login" class="teacher-mode__form">' + field("email", pick("E-posta", "Email", "E-Mail"), "email", 'maxlength="160" autocomplete="username"') + field("password", pick("Parola", "Password", "Passwort"), "password", 'maxlength="128" autocomplete="current-password"') + '<label class="teacher-mode__remember"><input type="checkbox" name="remember"> <span>' + esc(pick("Oturum açık kalsın (30 gün)", "Keep me signed in (30 days)", "Angemeldet bleiben (30 Tage)")) + '</span></label><p class="hint">' + esc(pick("Paylaşılan cihazda bu seçeneği işaretleme.", "Leave this unchecked on a shared device.", "Auf gemeinsam genutzten Geräten deaktiviert lassen.")) + '</p><button class="btn" type="submit">' + esc(pick("Giriş yap", "Sign in", "Anmelden")) + '</button></form>';
  }

  function loginCard(active) {
    if (active) return card(pick("Öğretmen hesabın açık", "You are signed in as a teacher", "Du bist als Lehrkraft angemeldet"), pick("Öğretmen araçlarına geçebilir veya oturumu kapatabilirsin.", "Open your teacher tools or sign out.", "Öffne deine Lehrkräftewerkzeuge oder melde dich ab."),
      '<div class="teacher-mode__actions"><a class="btn btn--primary" href="#/ogretmen-modu">' + esc(pick("Öğretmen paneline git", "Open teacher panel", "Lehrkräftebereich öffnen")) + '</a><button class="btn" type="button" data-action="logout">' + esc(pick("Çıkış yap", "Sign out", "Abmelden")) + '</button></div>');
    return card(pick("Öğretmen girişi", "Teacher sign in", "Lehrer-Anmeldung"), pick("Hesabın onaylanıp etkinleştirildiyse e-posta ve parolanla giriş yap. Onay e-postasındaki aktivasyon bağlantısıyla önce hesabını etkinleştirmen gerekir.", "If your account was approved and activated, sign in with your email and password. Activate it first with the link in your approval email.", "Wenn dein Konto genehmigt und aktiviert wurde, melde dich mit E-Mail und Passwort an. Aktiviere es zuerst über den Link in der Genehmigungs-E-Mail."), loginForm());
  }

  function activationForm() {
    return '<form data-form="activate" class="teacher-mode__form">' + field("activationToken", pick("Aktivasyon kodu", "Activation code", "Aktivierungscode"), "text", 'maxlength="64" autocomplete="off"') + field("password", pick("Yeni parola (en az 14 karakter)", "New password (at least 14 characters)", "Neues Passwort (mindestens 14 Zeichen)"), "password", 'minlength="14" maxlength="128" autocomplete="new-password"') + '<button class="btn btn--primary" type="submit">' + esc(pick("Hesabı etkinleştir", "Activate account", "Konto aktivieren")) + '</button></form>';
  }

  function activationCard() {
    return '<details class="card teacher-mode__card teacher-mode__activation"><summary><h2>' + esc(pick("Aktivasyon kodum var", "I have an activation code", "Ich habe einen Aktivierungscode")) + '</h2></summary><p>' +
      esc(pick("Başvurun onaylandıysa yöneticinin e-postayla gönderdiği tek kullanımlık kodu gir ve parolanı belirle.", "If your application was approved, enter the single-use code from the administrator’s email and choose a password.", "Wenn deine Bewerbung genehmigt wurde, gib den einmaligen Code aus der E-Mail ein und lege ein Passwort fest.")) + '</p>' + activationForm() + '</details>';
  }

  function accessForms() {
    return '<div class="teacher-mode__guide"><h2>' + esc(pick("Öğretmen hesabına başla", "Getting started as a teacher", "Als Lehrkraft starten")) + '</h2><ol><li>' + esc(pick("Başvuru formunu gönder; kişisel veya öğrenci bilgisi ekleme.", "Submit the application; do not include personal or student data.", "Sende die Bewerbung ohne persönliche oder Schülerdaten.")) + '</li><li>' + esc(pick("Yönetici incelemesinden sonra aktivasyon kodunu e-postayla alırsın.", "After administrator review, you receive an activation code by email.", "Nach der Prüfung erhältst du einen Aktivierungscode per E-Mail.")) + '</li><li>' + esc(pick("Kodu etkinleştirip öğretmen hesabında oturum aç.", "Activate the code and sign in to your teacher account.", "Aktiviere den Code und melde dich an.")) + '</li></ol></div><div class="teacher-mode__grid">' +
      card(pick("Başvuru yap", "Apply", "Bewerben"), pick("Öğretmen hesabı için kısa başvuru gönder.", "Send a short application for a teacher account.", "Sende eine kurze Bewerbung für ein Lehrerkonto."), applicationForm()) +
      card(pick("Başvurumu takip et", "Check my application", "Bewerbung prüfen"), pick("Başvuru kodu ve sana bir kez gösterilen erişim anahtarı gerekir.", "Use the reference and the access key shown to you once.", "Du brauchst den Referenzcode und den einmal angezeigten Zugriffsschlüssel."),
      '<form data-form="status" class="teacher-mode__form">' + field("reference", pick("Başvuru kodu", "Reference", "Referenz"), "text", 'maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false"') + field("manageSecret", pick("Başvuru erişim anahtarı", "Application access key", "Bewerbungszugriffsschlüssel"), "password", 'maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"') + '<p class="hint">' + esc(pick("Başvurudan sonra verilen kodu ve erişim anahtarını birlikte gir. Bu hata, ikisinden biri eşleşmediğinde de görünür.", "Enter both the reference and access key shown after submitting the application. This message also appears if either value does not match.", "Gib Referenz und Zugriffsschlüssel aus der Bestätigung ein. Diese Meldung erscheint auch, wenn einer der Werte nicht übereinstimmt.")) + '</p><button class="btn" type="submit">' + esc(pick("Durumu gör", "Check status", "Status prüfen")) + '</button></form>') +
      card(pick("Onaylı hesabı etkinleştir", "Activate an approved account", "Genehmigtes Konto aktivieren"), pick("Yönetici tarafından verilen tek kullanımlık kodu kullan.", "Use the single-use code issued by an administrator.", "Verwende den einmaligen Code des Administrators."), activationForm()) +
      card(pick("Öğretmen girişi", "Teacher sign in", "Lehrer-Anmeldung"), pick("Yalnızca etkin öğretmen hesapları giriş yapabilir.", "Only active teacher accounts can sign in.", "Nur aktive Lehrerkonten können sich anmelden."), loginForm()) + '</div>';
  }

  function statusCard(status) {
    const names = {
      pending: pick("İnceleme bekliyor.", "Your application is awaiting review.", "Deine Bewerbung wird geprüft."),
      ai_reviewed: pick("Ön inceleme tamamlandı; son kararı yönetici verir.", "The pre-review is complete; an administrator makes the final decision.", "Die Vorprüfung ist abgeschlossen; ein Administrator entscheidet endgültig."),
      needs_information: pick("Yönetici ek bilgi istedi.", "An administrator requested more information.", "Ein Administrator hat weitere Informationen angefordert."),
      approved: pick("Başvurun onaylandı. Aktivasyon kodunu gir.", "Your application was approved. Enter the activation code.", "Deine Bewerbung wurde genehmigt. Gib den Aktivierungscode ein."),
      activation_issued: pick("Hesabın için aktivasyon bağlantısı üretildi.", "An activation link was issued for your account.", "Ein Aktivierungslink wurde für dein Konto erstellt."),
      activated: pick("Hesabın etkin. Giriş yapabilirsin.", "Your account is active. You can sign in.", "Dein Konto ist aktiv. Du kannst dich anmelden."),
      rejected: pick("Başvurun reddedildi.", "Your application was rejected.", "Deine Bewerbung wurde abgelehnt."),
      suspended: pick("Öğretmen erişimin askıya alınmış.", "Teacher access is suspended.", "Der Lehrerzugang ist gesperrt."),
    };
    const note = status.note ? '<p class="teacher-mode__note">' + esc(status.note) + '</p>' : "";
    const access = getApplicationAccess();
    const follow = status.status === "needs_information" ? applicationForm({}, "update") : status.status === "rejected" && access ? applicationForm({}, "reapply") : "";
    return '<section class="card teacher-mode__status"><h2>' + esc(pick("Başvuru durumu", "Application status", "Bewerbungsstatus")) + '</h2><p>' + esc(names[status.status] || pick("Durum alınamadı.", "Status unavailable.", "Status nicht verfügbar.")) + '</p>' + note +
      (status.status === "needs_information" && access ? follow : "") + (status.status === "rejected" && access ? follow : "") + '</section>';
  }

  function activeView() {
    const refs = (App.classConnections?.list("teacher") || []).filter(ref => !ref.pending);
    return frame('<section class="card teacher-mode__active"><h2>' + esc(pick("Öğretmen hesabın etkin", "Your teacher account is active", "Dein Lehrerkonto ist aktiv")) + '</h2>' +
      '<p>' + esc(remembered()
        ? pick("Öğretmen API işlemleri hesabını sunucuda doğrular. “Oturum açık kalsın” seçildiği için oturum bu cihazda 30 güne kadar saklanır; paylaşılan bir cihazdaysan işin bitince çıkış yap.", "Teacher API actions verify your account on the server. Because “Keep me signed in” is on, the session is stored on this device for up to 30 days; sign out when you finish on a shared device.", "Lehrer-API-Aufrufe prüfen dein Konto auf dem Server. Da „Angemeldet bleiben“ aktiv ist, wird die Sitzung bis zu 30 Tage auf diesem Gerät gespeichert; melde dich auf gemeinsam genutzten Geräten ab.")
        : pick("Öğretmen API işlemleri hesabını sunucuda doğrular. Oturum bu sekmenin sessionStorage alanında tutulur ve sekme kapanınca silinir.", "Teacher API actions verify your account on the server. The session stays in this tab’s sessionStorage and is removed when the tab closes.", "Lehrer-API-Aufrufe prüfen dein Konto auf dem Server. Die Sitzung liegt im sessionStorage dieses Tabs und wird beim Schließen gelöscht.")) + '</p>' +
      '<div class="teacher-mode__actions"><a class="btn btn--primary" href="#/siniflarim">' + esc(pick("Sınıflarım", "My classes", "Meine Klassen")) + '</a><a class="btn" href="#/sinif-modu">' + esc(pick("QR Sınıf Modu", "QR Classroom Mode", "QR-Klassenmodus")) + '</a><a class="btn" href="#/sinif">' + esc(pick("Sınıf araçları", "Class tools", "Klassenwerkzeuge")) + '</a><button class="btn" type="button" data-action="logout">' + esc(pick("Çıkış yap", "Sign out", "Abmelden")) + '</button></div>' +
      (refs.length ? '<h3>' + esc(pick("Mevcut sınıf sahipliğini bağla", "Claim existing class ownership", "Bestehenden Klassenbesitz verknüpfen")) + '</h3><p>' + esc(pick("Yerel sınıf kayıtların korunur. Her sınıfta mevcut sınıf sahibi anahtarını sunucuda kanıtlayarak hesabına tek tek bağla.", "Your local class records remain. Prove each existing class-owner key to link that class to this account.", "Deine lokalen Klassendaten bleiben erhalten. Bestätige für jede Klasse den bisherigen Besitzschlüssel, um sie zu verknüpfen.")) + '</p><ul class="teacher-mode__claims">' + refs.map(ref => '<li><span>' + esc(ref.title || ref.id) + '</span><button class="btn btn--sm" type="button" data-claim="' + esc(ref.id) + '">' + esc(pick("Bu hesabı bağla", "Link this account", "Dieses Konto verknüpfen")) + '</button></li>').join("") + '</ul>' : '') + '</section>');
  }

  function render(view, params = []) {
    const applicationOnly = params[0] === "application";
    App.setTitle(applicationOnly ? pick("Öğretmen başvurusu", "Teacher application", "Lehrkräfte-Bewerbung") : pick("Öğretmen Modu", "Teacher Mode", "Lehrermodus"));
    let activationFromLink = "";
    if (params[0] === "activate" && /^[a-f0-9]{64}$/.test(params[1] || "")) {
      activationFromLink = params[1];
      history.replaceState(null, "", location.pathname + location.search + "#/ogretmen-modu");
    }
    let latestStatus = null;
    let statusValues = { reference: "", manageSecret: "" };
    const paint = async notice => {
      const active = await verify(true);
      if (active && !applicationOnly) { view.innerHTML = activeView(); }
      else {
        const access = getApplicationAccess();
        const followStatus = latestStatus && !applicationOnly ? statusCard(latestStatus) : "";
        const handle = access && !applicationOnly ? '<section class="card teacher-mode__access"><h2>' + esc(pick("Bu oturumdaki başvuru anahtarın", "Application access for this tab", "Bewerbungsschlüssel für diesen Tab")) + '</h2><p>' + esc(pick("Bu kodları kapatmadan önce güvenli bir yere kopyala; başvuru kodu tek başına ayrıntıları açmaz.", "Copy these values somewhere safe before closing the tab; the reference alone cannot reveal application details.", "Kopiere diese Werte vor dem Schließen des Tabs an einen sicheren Ort; der Referenzcode allein zeigt keine Details.")) + '</p><code>' + esc(access.id) + '</code><br><code>' + esc(access.manageSecret) + '</code><button class="btn btn--sm" type="button" data-action="copy-application">' + esc(pick("Kodları kopyala", "Copy codes", "Codes kopieren")) + '</button></section>' : "";
        const application = applicationOnly ? loginCard(active) + (active ? "" : activationCard()) + card(pick("Öğretmen başvuru formu", "Teacher application", "Bewerbung als Lehrkraft"), pick("Başvurular yönetici tarafından incelenir. Öğretmen araçları yalnızca başvuru onaylandıktan sonra açılır.", "Applications are reviewed by an administrator. Teacher tools become available only after approval.", "Bewerbungen werden administrativ geprüft. Lehrkräftewerkzeuge werden erst nach der Genehmigung freigeschaltet."), applicationForm()) + '<section class="card teacher-mode__admin-entry"><div><h2>' + esc(pick("Yönetici misin?", "Administrator?", "Administrator?")) + '</h2><p>' + esc(pick("Başvuruları incelemek için yönetici paneline güvenli giriş yap.", "Sign in securely to review applications.", "Melde dich sicher an, um Bewerbungen zu prüfen.")) + '</p></div><a class="btn btn--primary" href="' + ((location.protocol === "http:" && ["localhost", "127.0.0.1"].includes(location.hostname)) ? "http://localhost:8788/" : "https://kampusai-yonetim.alperenayleon-67a.workers.dev/") + '">' + esc(pick("Yönetici paneline git", "Open admin panel", "Zum Admin-Panel")) + '</a></section>' : accessForms();
        view.innerHTML = frame((notice ? message(notice) : "") + handle + followStatus + application);
        const referenceField = view.querySelector('[data-form="status"] [name="reference"]');
        const accessField = view.querySelector('[data-form="status"] [name="manageSecret"]');
        if (referenceField) referenceField.value = statusValues.reference;
        if (accessField) accessField.value = statusValues.manageSecret;
        const activation = view.querySelector('[name="activationToken"]');
        if (activation && activationFromLink) activation.value = activationFromLink;
      }
      App.hydrateIcons(view);
    };
    void paint("");
    const submit = async event => {
      const form = event.target.closest("form[data-form]");
      if (!form) return;
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const action = form.dataset.form;
      const submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      try {
        let result, notice = "";
        if (action === "apply" || action === "update" || action === "reapply") {
          const reason = ["Deneyim: " + String(values.experience || "").trim(), "Kullanım amacı: " + String(values.useCase || "").trim(), values.reason?.trim() ? "Ek bilgi: " + values.reason.trim() : ""]
            .filter(Boolean).join("\n").slice(0, 800);
          const fields = { name: values.name || "Öğretmen adayı", institution: values.institution || "Belirtilmedi", role: values.role, email: values.email, reason, consent: values.consent === "on", website: values.website || "" };
          if (action === "apply") result = await api("/teacher/applications", fields);
          else {
            const access = getApplicationAccess();
            if (!access) throw new Error(pick("Başvuru erişim kodu bu sekmede bulunamadı; referans ve erişim anahtarını tekrar gir.", "Application access is not available in this tab; enter the reference and access key again.", "Der Bewerbungszugriff ist in diesem Tab nicht verfügbar; gib Referenz und Zugriffsschlüssel erneut ein."));
            result = await api(action === "update" ? "/teacher/application/update" : "/teacher/application/reapply", { ...fields, id: access.id, manageSecret: access.manageSecret });
          }
          setApplicationAccess({ id: result.id || getApplicationAccess()?.id, manageSecret: result.manageSecret || getApplicationAccess()?.manageSecret });
          notice = action === "update" ? pick("Ek bilgi gönderildi.", "Update sent.", "Ergänzung gesendet.") : action === "reapply" ? pick("Yeni başvurun alındı.", "Your new application was received.", "Deine neue Bewerbung wurde empfangen.") : pick("Başvurun alındı. Referans ve erişim anahtarını şimdi kopyala.", "Application received. Copy the reference and access key now.", "Bewerbung empfangen. Kopiere jetzt Referenz und Zugriffsschlüssel.");
        } else if (action === "status") {
          const id = values.reference.trim().toLowerCase(), manageSecret = values.manageSecret.trim().toLowerCase();
          statusValues = { reference: values.reference, manageSecret: values.manageSecret };
          result = await api("/teacher/application/status", { id, manageSecret });
          setApplicationAccess({ id, manageSecret });
          latestStatus = result;
          notice = pick("Durum doğrulandı.", "Status verified.", "Status bestätigt.");
        } else if (action === "activate") {
          result = await api("/teacher/activate", { activationToken: values.activationToken.trim(), password: values.password });
          setToken(result.session);
          activationFromLink = "";
          if (applicationOnly) { location.hash = "#/ogretmen-modu"; return; }
          notice = pick("Hesap etkinleştirildi.", "Account activated.", "Konto aktiviert.");
        } else if (action === "login") {
          const remember = values.remember === "on";
          result = await api("/teacher/login", { email: values.email, password: values.password, remember });
          setToken(result.session, remember);
          if (applicationOnly) { location.hash = "#/ogretmen-modu"; return; }
          notice = pick("Giriş yapıldı.", "Signed in.", "Angemeldet.");
        }
        await paint(notice);
      } catch (error) {
        const detail = error instanceof Error ? error.message : pick("İstek tamamlanamadı.", "Request failed.", "Anfrage fehlgeschlagen.");
        const statusError = action === "status" && /başvuru bulunamadı/i.test(detail);
        await paint(statusError ? pick("Başvuru kodu veya erişim anahtarı eşleşmedi. Başvuruyu gönderdiğinde verilen iki değeri birlikte kopyalayıp yeniden dene. Erişim anahtarı güvenlik nedeniyle sonradan görüntülenemez.", "The application reference or access key did not match. Copy both values from the submission confirmation and retry. The access key cannot be retrieved later for security reasons.", "Referenz oder Zugriffsschlüssel stimmen nicht überein. Kopiere beide Werte aus der Bestätigung und versuche es erneut. Der Zugriffsschlüssel kann aus Sicherheitsgründen später nicht wiederhergestellt werden.") : detail);
      } finally { if (submitButton?.isConnected) submitButton.disabled = false; }
    };
    const click = async event => {
      const logoutButton = event.target.closest('[data-action="logout"]');
      if (logoutButton) { await logout(); latestStatus = null; await paint(pick("Oturum kapatıldı.", "Signed out.", "Abgemeldet.")); return; }
      const copy = event.target.closest('[data-action="copy-application"]');
      if (copy) {
        const access = getApplicationAccess();
        if (!access) return;
        try { await navigator.clipboard.writeText(access.id + "\n" + access.manageSecret); await paint(pick("Başvuru kodları kopyalandı.", "Application codes copied.", "Bewerbungscodes kopiert.")); }
        catch { await paint(pick("Kopyalanamadı. Kodları elle seç.", "Could not copy; select the codes manually.", "Kopieren fehlgeschlagen. Markiere die Codes manuell.")); }
        return;
      }
      const claim = event.target.closest("[data-claim]");
      if (claim) {
        claim.disabled = true;
        try {
          const ref = App.classConnections?.get("teacher", claim.dataset.claim);
          if (!ref) throw new Error(pick("Bu cihazda sınıf sahibi kaydı bulunamadı.", "No class-owner record was found on this device.", "Auf diesem Gerät wurde kein Klassenbesitz gefunden."));
          await App.classConnections.request(ref.id, "claim", {}, ref);
          await paint(pick("Sınıf sahipliği öğretmen hesabına bağlandı. Yerel kayıtlar korundu.", "Class ownership linked to your teacher account. Local records were preserved.", "Klassenbesitz mit dem Lehrerkonto verknüpft. Lokale Daten bleiben erhalten."));
        } catch (error) { await paint(error instanceof Error ? error.message : pick("Sınıf bağlanamadı.", "Could not link the class.", "Klasse konnte nicht verknüpft werden.")); }
        finally { if (claim.isConnected) claim.disabled = false; }
      }
    };
    view.addEventListener("submit", submit);
    view.addEventListener("click", click);
    return () => { view.removeEventListener("submit", submit); view.removeEventListener("click", click); };
  }
  App.router.register("ogretmen-modu", render);
  App.router.register("ogretmen-basvuru", (view) => render(view, ["application"]));
})();
