(function () {
  // These device credentials belong to the local installation, outside profile backups and sync.
  const prefix = "kampusai:class-access:";
  const roomPattern = /^[0-9a-f]{32}$/;
  const tokenPattern = /^[0-9a-f]{64}$/;
  const publicSite = "https://kampusai.alperenayleon-67a.workers.dev";
  const key = (role, id) => prefix + role + ":" + id;
  const random = size => Array.from(crypto.getRandomValues(new Uint8Array(size)), b => b.toString(16).padStart(2, "0")).join("");
  function get(role, id) {
    if (!roomPattern.test(id)) return null;
    try {
      const entry = JSON.parse(localStorage.getItem(key(role, id)));
      return entry?.id === id && entry.role === role && tokenPattern.test(entry.token) ? entry : null;
    } catch { return null; }
  }
  function save(entry) {
    try { localStorage.setItem(key(entry.role, entry.id), JSON.stringify(entry)); }
    catch { throw new Error(App.i18n.pick("Cihazda sınıf erişimi kaydedilemedi. Depolama alanını kontrol et.", "Could not save class access on this device.", "Der Klassenzugang konnte nicht gespeichert werden.")); }
    return entry;
  }
  function list(role) {
    const found = [];
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i);
      if (!name?.startsWith(prefix)) continue;
      const [type, id] = name.slice(prefix.length).split(":");
      const ref = get(type, id);
      if (ref && (!role || role === type)) found.push(ref);
    }
    return found;
  }
  function prepare(role, id = random(16)) {
    return get(role, id) || save({ id, role, token: random(32), pending: true });
  }
  function remember(ref, info) {
    return save({ ...ref, title: info.title, teacher: info.teacher, memberId: info.memberId,
      active: info.active !== false, pending: false });
  }
  async function request(id, action, input = {}, ref) {
    if (!roomPattern.test(id)) throw new Error(App.i18n.pick("Sınıf adresi geçersiz.", "Invalid class address.", "Ungültige Klassenadresse."));
    const headers = { "Content-Type": "application/json" };
    if (ref) headers.Authorization = "Bearer " + ref.token;
    const teacherSession = ref?.role === "teacher" ? App.teacherAuth?.token() : "";
    if (teacherSession) headers["X-KampusAI-Teacher-Session"] = teacherSession;
    const stop = new AbortController();
    const timeout = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch(App.config.serverUrl.replace(/\/+$/, "") + "/classes/" + id + "/" + action,
        { method: "POST", headers, body: JSON.stringify(input), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: stop.signal });
      const value = await res.json().catch(() => null);
      if (!res.ok || !value) {
        const message = typeof value?.error === "string" ? value.error : App.i18n.pick("Sınıf servisine erişilemedi.", "Class service unavailable.", "Klassendienst nicht erreichbar.");
        throw Object.assign(new Error(message), { status: res.status });
      }
      return value;
    } catch (err) {
      if (err.status) throw err;
      throw new Error(App.i18n.pick("Sunucu yanıtı alınamadı. Bağlantını kontrol edip tekrar dene.", "No server response. Check your connection and retry.", "Keine Serverantwort. Verbindung prüfen und erneut versuchen."));
    } finally { clearTimeout(timeout); }
  }
  function link(id, secret, member) {
    const route = "sinifa-katil/" + id + "/" + secret + (member ? "/" + member : "");
    // Local browser previews keep both participants on the same installation.
    if (["127.0.0.1", "localhost"].includes(location.hostname) && location.protocol === "http:")
      return location.origin + location.pathname + "#/" + route;
    return publicSite + "/sinif-daveti/#/" + route;
  }
  function followAppLink(value) {
    try {
      const u = new URL(value);
      if (u.origin !== publicSite || u.pathname !== "/sinif-daveti/" ||
        !/^#\/sinifa-katil\/[a-f0-9]{32}\/[a-f0-9]{64}(?:\/[a-f0-9-]{36})?$/.test(u.hash)) return;
      const route = u.hash.slice(2);
      // go() rerenders the current route; a duplicate must not clear the form.
      if (App.router.current().path !== route) App.router.go(route);
      return true;
    } catch { /* not a class invitation */ }
    return false;
  }
  /** Öğrencinin yapıştırdığı metinden davet bağlantısını bulur; adres ne olursa olsun yalnız kendi sınıf sunucumuza sorulur. */
  function openInvite(value) {
    const found = /sinifa-katil\/([a-f0-9]{32}\/[a-f0-9]{64}(?:\/[a-f0-9-]{36})?)(?![a-f0-9/-])/i.exec(String(value || ""));
    if (!found) return false;
    App.router.go("sinifa-katil/" + found[1].toLowerCase());
    return true;
  }
  const announced = new Set();
  let checking = false;
  async function checkReports() {
    if (checking || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      if (!App.teacherAuth || !(await App.teacherAuth.verify())) return;
      await Promise.allSettled(list("teacher").filter(ref => !ref.pending).map(async ref => {
        const { reports } = await request(ref.id, "notifications", {}, ref);
        for (const report of reports) {
          const id = ref.id + ":" + report.id;
          if (announced.has(id)) continue;
          announced.add(id);
          App.ui.toast(App.i18n.pick("Teslim raporu hazır", "Submission report ready", "Abgabebericht verfügbar") + " · " + ref.title + " · " + report.title);
        }
        if (reports.length) window.dispatchEvent(new Event("kampus:class-reports"));
      }));
    } finally { checking = false; }
  }
  let started = false;
  function start() {
    if (started) return;
    started = true;
    const app = window.Capacitor?.Plugins?.App;
    if (app && window.Capacitor?.isNativePlatform?.()) {
      let openedValidLink = false;
      // Register live delivery separately: it must not wait for the cold lookup.
      void Promise.resolve().then(() => app.addListener("appUrlOpen", e => {
        if (followAppLink(e?.url)) openedValidLink = true;
      })).catch(() => {});
      // A late cold invite must not replace a newer, valid in-app delivery.
      void Promise.resolve().then(() => app.getLaunchUrl()).then(e => {
        if (!openedValidLink && e?.url) followAppLink(e.url);
      }).catch(() => {});
    }
    setTimeout(checkReports, 2500);
    setInterval(checkReports, 30000);
    document.addEventListener("visibilitychange", checkReports);
    window.addEventListener("online", checkReports);
  }
  App.classConnections = { get, save, list, prepare, remember, request, link, roomPattern, tokenPattern, openInvite, start };
})();
