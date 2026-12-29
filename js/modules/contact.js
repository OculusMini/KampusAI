/* =========================================================
   contact.js — iletişim ve hata bildirimi (v1.73)
   Sunucu yok: "Hata bildir" önce gönderilecek bilgiyi gösterir, sonra
   sürüm, platform ve sayfa bilgisini içeren hazır bir e-posta açar.
   Kullanıcı e-postayı kendi uygulamasından gönderir; hiçbir şey
   kendiliğinden yollanmaz. Kişisel kayıtlar (deneme, not) eklenmez.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const EMAIL = "alperenayleon@gmail.com";
  const INSTAGRAM = "AlposquiX";
  const T = (tr, en) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n && App.i18n.lang === "en" ? en : tr));
  let lastError = "";

  function platformName() {
    const p = App.platform || {};
    if (p.desktop) return (window.desktopApp && window.desktopApp.platform === "linux" ? "Linux" : "Windows") + " " + T("masaüstü", "desktop");
    if (p.native) return "Android " + T("uygulaması", "app");
    return p.standalone ? T("Ana ekrana eklenmiş web", "Installed web app") : T("Web tarayıcı", "Web browser");
  }

  /** E-postanın altına eklenen teknik bilgi (kişisel kayıt içermez) */
  function details(extra) {
    const r = App.router && App.router.current ? App.router.current() : { path: "" };
    const lines = [
      T("Sürüm", "Version") + ": " + (App.version || "dev"),
      "Platform: " + platformName(),
      T("Sayfa", "Page") + ": #/" + (r.path || ""),
      T("Dil", "Language") + ": " + (App.i18n ? App.i18n.lang : navigator.language),
      T("Ekran", "Screen") + ": " + window.innerWidth + "×" + window.innerHeight + " @" + (window.devicePixelRatio || 1),
      T("Tarayıcı", "Browser") + ": " + navigator.userAgent
    ];
    const err = extra && extra.error;
    if (err) lines.push(T("Hata", "Error") + ": " + String(err).slice(0, 400));
    return lines.join("\n");
  }

  function mail(extra) {
    const kind = extra && extra.error ? T("Hata bildirimi", "Bug report") : T("Geri bildirim", "Feedback");
    const subject = "KampüsAI " + (App.version || "") + " — " + kind;
    const body = T("Merhaba,\n\n(Sorunu ya da önerini buraya yaz: ne yaptığında oldu, ne bekliyordun?)\n\n",
      "Hi,\n\n(Describe the problem or idea: what did you do, what did you expect?)\n\n") +
      "-----\n" + details(extra) + "\n";
    return { subject, body, href: "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body) };
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* izin yok: eski yol */ }
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* yok */ }
    ta.remove();
    return ok;
  }

  /** Hata bildir / öneri gönder penceresi */
  function report(extra) {
    extra = extra || (lastError ? { error: lastError } : null);
    const m = mail(extra);
    const ui = App.ui.modal({
      title: T("Hata bildir / öneri gönder", "Report a bug / send feedback"),
      body:
        '<div class="contact-report">' +
          "<p>" + esc(T("E-posta uygulaman hazır bir mesajla açılır. Sorunu kısaca yazıp gönder; aşağıdaki bilgiler sorunu bulmamıza yardım eder.",
            "Your e-mail app opens with a ready message. Describe the problem and send it; the details below help us find it.")) + "</p>" +
          '<pre class="contact-report__details" aria-label="' + esc(T("Eklenecek bilgiler", "Included details")) + '">' + esc(details(extra)) + "</pre>" +
          '<p class="hint">' + esc(T("Deneme sonuçların, notların ve sohbetlerin eklenmez. E-posta adresi: ", "Your exams, notes and chats are not included. Address: ")) +
            '<b>' + esc(EMAIL) + "</b></p>" +
          '<div class="contact-report__alt">' +
            '<button class="btn btn--ghost btn--sm" type="button" data-contact-copy>' + App.icon("copy") + esc(T("Bilgileri kopyala", "Copy details")) + "</button>" +
            '<a class="btn btn--ghost btn--sm" href="https://instagram.com/' + INSTAGRAM + '" target="_blank" rel="noopener">' + App.icon("chat") + "Instagram @" + esc(INSTAGRAM) + "</a>" +
          "</div>" +
        "</div>",
      actions:
        '<button class="btn btn--ghost" type="button" data-close>' + esc(App.t("close")) + "</button>" +
        '<a class="btn btn--primary" id="contactMail" href="' + esc(m.href) + '" target="_blank" rel="noopener">' + App.icon("send") + esc(T("E-postayı aç", "Open e-mail")) + "</a>"
    });
    ui.el.classList.add("modal--contact");
    App.hydrateIcons(ui.el);
    ui.el.querySelector("[data-contact-copy]").addEventListener("click", async () => {
      const ok = await copy(EMAIL + "\n\n" + m.subject + "\n\n" + m.body);
      App.ui.toast(ok ? T("Kopyalandı: e-postana ya da mesajına yapıştırabilirsin", "Copied: paste it into your e-mail or message") : T("Kopyalanamadı", "Could not copy"), ok ? "" : "error");
    });
    ui.el.querySelector("#contactMail").addEventListener("click", () => setTimeout(() => ui.close(), 300));
    return ui;
  }

  /** Hata ekranlarına eklenen "Bu hatayı bildir" düğmesi */
  function button(error) {
    if (error) lastError = String(error);
    return '<button class="btn" type="button" data-contact-report>' + App.icon("chat") + esc(T("Bu hatayı bildir", "Report this error")) + "</button>";
  }

  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element ? e.target.closest("[data-contact-report]") : null;
    if (b) { e.preventDefault(); report(lastError ? { error: lastError } : null); }
  });
  window.addEventListener("hashchange", () => { lastError = ""; });   // router'dan önce çalışır: yeni sayfanın hatası kalır

  App.contact = { EMAIL, INSTAGRAM, report, button, details, mail };
})();
