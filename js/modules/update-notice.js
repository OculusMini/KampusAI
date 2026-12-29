/* =========================================================
   update-notice.js — yeni sürüm bildirimi (v1.73)
   GitHub deposundaki herkese açık surum.json dosyasına bakar (tools/github-yayin.mjs yazar):
   açılıştan birkaç saniye sonra, uygulama açık kaldıkça 6 saatte bir
   ve internet geri geldiğinde. Daha yeni bir sürüm varsa altta
   kapatılabilir bir kart çıkar:
     • Windows / Linux / Android: o platformun indirme bağlantısı
     • web sürümü: "Yenile" (yeni dosyalar önbelleğe alınıp sayfa yenilenir)
   İndirme kartında paketin boyutu ve SHA-256 değeri yazar; indirilen dosya cihazda
   (hiçbir yere gönderilmeden) bu değerle karşılaştırılabilir. Güncellemeden önce yedek hatırlatılır.
   Kullanıcı kartı kapatırsa aynı sürüm bir daha gösterilmez.
   Gönderilen bir şey yoktur; yalnızca küçük bir JSON dosyası okunur.
   Uygulama tamamen kapalıyken bildirim gelmez (bunun için sunucu gerekir).
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const URL_DEFAULT = "https://raw.githubusercontent.com/OculusMini/KampusAI/main/surum.json";
  const FIRST_DELAY = 4000;              // açılış animasyonu ve ilk sayfa bitsin
  const EVERY = 6 * 60 * 60 * 1000;      // açık kaldıkça 6 saatte bir
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : (App.i18n && App.i18n.lang === "en" ? en : tr));
  const updateTitle = () => T("KampüsAI güncellemesi hazır", "KampüsAI update available", "KampüsAI-Update verfügbar");
  let lastCheck = 0, timer = null, shown = null, busy = false;

  /** "1.73.0" > "1.72.4" → 1; eşitse 0 */
  function compare(a, b) {
    const pa = String(a || "").split(/[.+-]/).map((x) => parseInt(x, 10) || 0);
    const pb = String(b || "").split(/[.+-]/).map((x) => parseInt(x, 10) || 0);
    for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1; }
    return 0;
  }

  const safeUrl = (u) => typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : "";

  /** surum.json'u doğrular; tanımadığı alanları atar */
  function parse(json) {
    if (!json || typeof json !== "object" || !/^\d+\.\d+\.\d+$/.test(String(json.version || ""))) return null;
    const notes = (list) => (Array.isArray(list) ? list : []).filter((s) => typeof s === "string" && s.trim()).slice(0, 4).map((s) => s.slice(0, 160));
    const files = (Array.isArray(json.files) ? json.files : []).slice(0, 12)
      .filter((f) => f && typeof f === "object" && /^(windows|android|linux)$/.test(f.platform) && /^[\w.-]{1,80}$/.test(String(f.name || ""))
        && Number.isSafeInteger(f.bytes) && f.bytes > 0 && /^[a-f0-9]{64}$/i.test(String(f.sha256 || "")))
      .map((f) => ({ platform: f.platform, name: f.name, bytes: f.bytes, sha256: f.sha256.toLowerCase() }));
    const d = json.downloads && typeof json.downloads === "object" ? json.downloads : {};
    return {
      version: String(json.version),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(json.date || "")) ? String(json.date) : "",
      notes: notes(json.notes), notesEn: notes(json.notes_en),
      page: safeUrl(json.page), files,
      downloads: { windows: safeUrl(d.windows), android: safeUrl(d.android), linux: safeUrl(d.linux), web: safeUrl(d.web) }
    };
  }

  /** Bu cihazda kullanılacak işlem: indirme bağlantısı ya da web için yenileme */
  function action(info, platform) {
    const p = platform || App.platform || {};
    if (p.desktop) {
      const linux = window.desktopApp && window.desktopApp.platform === "linux";
      const href = (linux ? info.downloads.linux : info.downloads.windows) || info.page;
      return href ? { kind: "download", href } : null;
    }
    if (p.native) {
      const href = info.downloads.android || info.page;
      return href ? { kind: "download", href } : null;
    }
    // Kaynaktan (Baslat.bat) açılan kopya yenilenince güncellenmez: indirme sayfasına götür
    const host = window.location && window.location.hostname;
    if (/^(localhost|127\.0\.0\.1)$/.test(host || "") && info.page) return { kind: "download", href: info.page };
    return { kind: "reload" };
  }

  /** Bu cihazın paketleri (Linux'ta .deb ve .AppImage olmak üzere iki tane) */
  function packages(info, platform) {
    const p = platform || App.platform || {};
    const name = p.desktop ? (window.desktopApp && window.desktopApp.platform === "linux" ? "linux" : "windows") : p.native ? "android" : "";
    return info.files.filter((f) => f.platform === name);
  }

  /** İndirilen dosyayı yayımlanan SHA-256 değerleriyle karşılaştırır; dosya cihazdan çıkmaz */
  async function verify(blob, list) {
    if (!list.some((f) => f.bytes === blob.size)) return false;
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
    const hex = Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
    return list.some((f) => f.bytes === blob.size && f.sha256 === hex);
  }

  function fileInfo(list) {
    if (!list.length) return "";
    const size = (n) => (n / 1048576).toLocaleString(App.i18n.lang === "en" ? "en-US" : App.i18n.lang === "de" ? "de-DE" : "tr-TR", { maximumFractionDigits: 1 }) + " MB";
    return '<details class="update-notice__file"><summary>' + esc(T("Dosya bilgisi", "File details", "Dateidetails")) + "</summary>" +
      list.map((f) => "<p>" + esc(f.name + " · " + size(f.bytes)) + "<br>SHA-256: <code>" + esc(f.sha256) + "</code></p>").join("") +
      (window.crypto && window.crypto.subtle
        ? '<button class="btn btn--sm" type="button" id="updateNoticeVerify">' + esc(T("İndirdiğim dosyayı kontrol et", "Check the file I downloaded", "Heruntergeladene Datei prüfen")) + "</button>" +
          '<input type="file" id="updateNoticeFile" hidden><p id="updateNoticeResult" role="status"></p>'
        : "") + "</details>";
  }

  async function fetchInfo(url) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const tm = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
    try {
      const res = await fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "v=" + encodeURIComponent(App.version || ""), {
        cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) return null;
      return parse(await res.json());
    } catch (e) {
      return null;                         // internet yok, site kapalı: sessizce geç
    } finally { if (tm) clearTimeout(tm); }
  }

  async function check(opts) {
    opts = opts || {};
    if (busy || App.prefs.get("updateNotice", true) === false) return null;
    if (navigator.onLine === false && !opts.force) return null;
    busy = true; lastCheck = Date.now();
    try {
      const info = await fetchInfo(App.prefs.get("updateNoticeUrl", "") || URL_DEFAULT);
      if (!info || compare(info.version, App.version) <= 0) return null;
      if (!opts.force && App.prefs.get("updateNoticeSkip", "") === info.version) return info;
      show(info);
      return info;
    } finally { busy = false; }
  }

  function notes(info) {
    const list = App.i18n && App.i18n.lang && App.i18n.lang !== "tr" && info.notesEn.length ? info.notesEn : info.notes;
    return list.length ? '<ul class="update-notice__notes">' + list.slice(0, 3).map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" : "";
  }

  function show(info) {
    if (shown === info.version && document.getElementById("updateNotice")) return;
    hide();
    const act = action(info);
    if (!act) return;
    shown = info.version;
    const list = act.kind === "download" ? packages(info) : [];
    const box = document.createElement("aside");
    box.id = "updateNotice";
    box.className = "update-notice";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    box.innerHTML =
      '<span class="update-notice__icon" aria-hidden="true">' + App.icon("sparkle") + "</span>" +
      '<div class="update-notice__body">' +
        "<strong>" + esc(updateTitle()) + "</strong>" +
        notes(info) + fileInfo(list) +
        (act.kind === "download"
          ? '<p class="update-notice__backup">' + esc(T("Kurmadan önce çalışmalarının yedeğini al.", "Back up your work before installing.", "Sichere deine Arbeit vor der Installation.")) + "</p>" : "") +
        '<div class="update-notice__actions">' +
          (act.kind === "download"
            ? '<a class="btn btn--primary btn--sm" id="updateNoticeGo" href="' + esc(act.href) + '" target="_blank" rel="noopener">' + App.icon("download") + esc(T("İndir", "Download")) + "</a>"
            : '<button class="btn btn--primary btn--sm" type="button" id="updateNoticeGo">' + App.icon("refresh") + esc(T("Yenile", "Reload")) + "</button>") +
          (act.kind === "download" ? '<button class="btn btn--sm" type="button" id="updateNoticeBackup">' + esc(T("Yedek al", "Back up", "Sichern")) + "</button>" : "") +
          '<button class="btn btn--ghost btn--sm" type="button" id="updateNoticeLater">' + esc(T("Sonra", "Later")) + "</button>" +
        "</div>" +
      "</div>" +
      '<button class="update-notice__close" type="button" id="updateNoticeClose" aria-label="' + esc(T("Bu sürümü gösterme", "Don't show this version")) + '">' + App.icon("close") + "</button>";
    document.body.appendChild(box);
    const skip = () => { App.prefs.set("updateNoticeSkip", info.version); hide(); };
    box.querySelector("#updateNoticeClose").addEventListener("click", skip);
    box.querySelector("#updateNoticeLater").addEventListener("click", hide);
    const go = box.querySelector("#updateNoticeGo");
    if (act.kind === "download") {
      box.querySelector("#updateNoticeBackup").addEventListener("click", () => App.modules.settings.exportBackup());
      const pick = box.querySelector("#updateNoticeFile"), result = box.querySelector("#updateNoticeResult");
      if (pick) {
        box.querySelector("#updateNoticeVerify").addEventListener("click", () => pick.click());
        pick.addEventListener("change", async () => {
          const file = pick.files[0];
          if (!file) return;
          result.textContent = T("Kontrol ediliyor…", "Checking…", "Wird geprüft…");
          const ok = await verify(file, list).catch(() => null);
          pick.value = "";
          result.textContent = ok ? T("Dosya doğru, kurabilirsin.", "The file is correct. You can install it.", "Die Datei ist korrekt. Du kannst sie installieren.")
            : ok === null ? T("Dosya okunamadı.", "The file could not be read.", "Die Datei konnte nicht gelesen werden.")
            : T("Dosya yayımlanan sürümle aynı değil. Kurma, yeniden indir.", "The file does not match the published version. Do not install it; download it again.", "Die Datei stimmt nicht mit der veröffentlichten Version überein. Nicht installieren, bitte erneut herunterladen.");
        });
      }
    } else go.addEventListener("click", () => { go.disabled = true; reloadFresh(); });
    requestAnimationFrame(() => box.classList.add("is-in"));
    osNotify();
  }

  function hide() {
    const box = document.getElementById("updateNotice");
    if (box) box.remove();
  }

  /** Web: yeni service worker dosyaları alsın, sonra sayfayı yenile */
  async function reloadFresh() {
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg) {
        await Promise.race([
          new Promise((res) => { navigator.serviceWorker.addEventListener("controllerchange", res, { once: true }); reg.update().catch(res); }),
          new Promise((res) => setTimeout(res, 8000))
        ]);
      }
    } catch (e) { /* service worker yok */ }
    location.reload();
  }

  /** Sistem bildirimi: yalnızca izin önceden verildiyse ve uygulama arka plandaysa */
  function osNotify() {
    if (!document.hidden || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      const n = new Notification(updateTitle(),
        { body: T("Yeni sürümü indirmek için uygulamayı aç.", "Open the app to get the new version."), icon: "assets/brand/logo.png", tag: "kampusai-update" });
      n.onclick = () => { try { window.focus(); } catch (e) { /* yok */ } n.close(); };
    } catch (e) { /* Android tarayıcısı vb. */ }
  }

  function init() {
    if (timer) return;
    setTimeout(() => check(), FIRST_DELAY);
    timer = setInterval(() => check(), EVERY);
    window.addEventListener("online", () => { if (Date.now() - lastCheck > 30 * 60 * 1000) check(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastCheck > EVERY) check(); });
  }

  window.addEventListener("da:route", init, { once: true });

  App.updateNotice = { check, compare, parse, action, packages, verify, show, hide, URL: URL_DEFAULT };
})();
