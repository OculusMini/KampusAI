/* A read-only status surface. Opening it never starts AI, OCR, GPU probes or network requests. */
(function () {
  const mount = document.getElementById("systemConsoleMount");
  if (!mount) return;
  const esc = App.utils.esc;
  const T = (tr, en) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n && App.i18n.lang === "en" ? en : tr));
  let timer = null, refreshing = false, graphics = null;
  function snapshot() {
    const state = App.engine && App.engine.device && App.engine.device.state();
    const ocr = App.soruAsistani && App.soruAsistani.status ? App.soruAsistani.status() : "idle";
    const storage = App.db && App.db.engine;
    const local = state && state.calisiyor ? T("Çalışıyor", "Running") : state && state.kurulu ? T("Kurulu · beklemede", "Installed · idle") : state ? T("Model kurulu değil", "Model not installed") : T("Henüz doğrulanmadı", "Not checked yet");
    const localNote = state && state.asama === "hata" ? T("Ayarlar’dan motoru kontrol et.", "Check the engine in Settings.") :
      state && /indir|hazirlan/.test(state.asama) ? T("Model hazırlanıyor.", "Preparing the model.") :
      state && state.gomuluMotor ? T("Linux motoru pakete dahil.", "Linux engine bundled.") :
      App.engine && App.engine.localPossible() ? T("Cihaz modeli veya Ollama ile çalışır.", "Uses a device model or Ollama.") : T("Bu tarayıcıda cihaz motoru bulunmuyor.", "No device engine in this browser.");
    const compositor = graphics && graphics.compositing;
    const gpu = compositor === "enabled" || compositor === "enabled_on" ? T("Donanım ile çizim", "Hardware compositing") :
      compositor && /software|disabled/.test(compositor) ? T("Yazılım ile çizim", "Software compositing") : T("Sistem yönetiyor", "System managed");
    return [
      { key: "connection", icon: "globe", label: T("Bağlantı", "Connection"), value: navigator.onLine === false ? T("Çevrimdışı", "Offline") : T("Ağa bağlı", "Network connected"), note: T("Ağ durumu; AI sunucusunun erişilebilirliğini ölçmez.", "Network status; not an AI server health check."), tone: navigator.onLine === false ? "idle" : "good" },
      { key: "engine", icon: "sparkle", label: T("Yerel yapay zekâ", "Local AI engine"), value: local, note: localNote, tone: state && state.asama === "hata" ? "warn" : state && state.calisiyor ? "good" : "idle" },
      { key: "vision", icon: "eye", label: T("Görsel okuma", "Local vision reader"), value: ({ idle: T("İlk taramada hazırlanır", "Loads on first scan"), loading: T("Hazırlanıyor", "Loading"), ready: T("Hazır", "Ready"), reading: T("Görsel okunuyor", "Reading image"), error: T("Yeniden denenebilir", "Retry available") })[ocr] || T("Beklemede", "Idle"), note: T("Türkçe OCR · fotoğraf cihazda işlenir.", "Turkish OCR · photo processed on device."), tone: ocr === "ready" ? "good" : ocr === "error" ? "warn" : "idle" },
      { key: "graphics", icon: "widget", label: T("Grafik hızlandırma", "Graphics acceleration"), value: gpu, note: T("Arayüzün çizim yolu. AI GPU kullanım oranı ölçülmez.", "UI rendering path. AI GPU utilization is not measured."), tone: compositor === "enabled" ? "good" : "idle" },
      { key: "storage", icon: "database", label: T("Çalışma verileri", "Study data"), value: storage === "indexeddb" ? "IndexedDB" : storage === "none" || !storage ? T("Hazırlanıyor", "Preparing") : String(storage), note: T("Bu cihazda saklanır. Ayarlar’dan yedekleyebilirsin.", "Stored on this device. Back up in Settings."), tone: storage && storage !== "none" ? "good" : "idle" }
    ];
  }
  function paint() {
    const rows = snapshot();
    const data = rows.map((r) => '<div class="system-console__metric" data-system="' + r.key + '" data-tone="' + r.tone + '"><span class="system-console__icon" aria-hidden="true">' + App.icon(r.icon) + '</span><div><span class="system-console__label">' + esc(r.label) + '</span><strong>' + esc(r.value) + '</strong><p>' + esc(r.note) + '</p></div></div>').join("");
    const body = mount.querySelector("[data-system-metrics]");
    if (body && body.innerHTML !== data) body.innerHTML = data;
    const title = mount.querySelector("[data-system-title]");
    if (title) title.textContent = T("Sistem durumu", "System status");
    const link = mount.querySelector("[data-system-link]");
    if (link) link.textContent = T("Yapay zekâ ayarları", "AI settings");
    mount.querySelector("summary").setAttribute("aria-label", T("Sistem durumunu göster", "Show system status"));
    mount.querySelector("section")?.setAttribute("aria-label", T("Cihaz ve çalışma durumu", "Device and workspace status"));
  }
  mount.innerHTML = '<details class="system-console" id="systemConsole"><summary aria-controls="systemConsolePanel"><span class="system-console__radar" aria-hidden="true"><i></i></span><span data-system-title></span></summary><section class="system-console__panel" id="systemConsolePanel" aria-label="' + esc(T("Cihaz ve çalışma durumu", "Device and workspace status")) + '"><div class="system-console__heading"><span class="system-console__eyebrow">KampüsAI</span></div><div data-system-metrics></div><a class="system-console__link" href="#/" data-system-link data-ai-settings=""></a></section></details>';
  const details = mount.querySelector("details");
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  async function refresh() {
    paint();
    if (!details.open || document.hidden || refreshing) return;
    const bridge = App.engine && App.engine.device && App.engine.device.bridge;
    refreshing = true;
    try {
      const jobs = [];
      if (bridge) jobs.push(bridge.status().then((state) => App.engine.device.set(state)));
      if (window.desktopApp && window.desktopApp.gpu && window.desktopApp.gpu.status) jobs.push(window.desktopApp.gpu.status().then((value) => { graphics = value; }));
      await Promise.allSettled(jobs);
      if (details.open) paint();
    }
    catch (e) { /* Preserve the last measured status if the bridge is temporarily unavailable. */ }
    finally { refreshing = false; }
  }
  details.addEventListener("toggle", () => { stopTimer(); if (details.open) { refresh(); timer = setInterval(refresh, 15000); } });
  document.addEventListener("pointerdown", (e) => { if (details.open && !details.contains(e.target)) details.open = false; });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || !details.open) return;
    e.preventDefault();
    details.open = false;
    details.querySelector("summary").focus();
  });
  details.querySelector("a").addEventListener("click", () => { details.open = false; });
  document.addEventListener("visibilitychange", () => { stopTimer(); if (!document.hidden && details.open) { refresh(); timer = setInterval(refresh, 15000); } });
  ["online", "offline", "da:route", "da:ocr-status"].forEach((name) => window.addEventListener(name, paint));
  document.addEventListener("ai:device", paint);
  if (App.i18n && App.i18n.onChange) App.i18n.onChange(paint);
  App.systemConsole = { snapshot, refresh: paint };
  paint();
})();
