/* =========================================================
   pairing.js — telefonu bilgisayardaki yapay zekâya QR kodla bağlama

   Bilgisayar (Windows uygulaması → Ayarlar → Yapay zekâ → Telefon bağlantısı)
   bir QR kod gösterir. İçinde bağlantı kodu ve bilgisayarın ağ adresleri vardır:
       DA1;t=K7M2QX;u=http://192.168.1.20:8770/ollama;u=http://10.0.0.5:8770/ollama
   Telefondaki uygulama kamerayla bu kodu okur, adreslerden ulaşılabilen ilkini
   seçer ve ayarları kendisi yapar. Hiçbir şey yazmak gerekmez.

   QR üretimi: qrcode-generator (MIT), okuma: jsQR (Apache-2.0) —
   assets/vendor/qr/ altında, yalnızca gerektiğinde yüklenir.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const t = App.t;
  const PREFIX = "DA1;";

  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => { delete loaded[src]; reject(new Error("load " + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }

  /* ---------------- Kod içeriği ---------------- */
  function payload(info) {
    const urls = (info.addresses || []).map((ip) => "http://" + ip + ":" + info.port + "/ollama");
    return PREFIX + "t=" + info.token + urls.map((u) => ";u=" + u).join("");
  }

  function parse(text) {
    text = String(text || "").trim();
    if (!text.startsWith(PREFIX)) return null;
    const out = { token: "", urls: [] };
    text.slice(PREFIX.length).split(";").forEach((part) => {
      const i = part.indexOf("=");
      if (i < 0) return;
      const k = part.slice(0, i), val = part.slice(i + 1);
      if (k === "t") out.token = val.toUpperCase();
      if (k === "u" && /^https?:\/\/[\w.:[\]-]+\/ollama$/.test(val)) out.urls.push(val);
    });
    return out.token && out.urls.length ? out : null;
  }

  /* ---------------- QR çizimi (bilgisayar) ---------------- */
  async function renderQR(el, text) {
    await loadScript("assets/vendor/qr/qrcode.js");
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
    const svg = el.querySelector("svg");
    if (svg) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", t("pair.qrLabel")); }
  }

  /* ---------------- Bağlan: adreslerden ulaşılabilen ilkini seç ---------------- */
  async function reachable(url, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 2500);
    try {
      const r = await fetch(url.replace(/\/ollama$/, "/ping"), { signal: ctrl.signal, cache: "no-store" });
      return r.ok && (await r.json()).app === "ders-asistani";
    } catch (e) { return false; }
    finally { clearTimeout(timer); }
  }

  /* Bağlantı kurulurken önceki yapay zekâ ayarları saklanır; "Bağlantıyı kes" onları geri getirir */
  const MODEL_KEYS = ["aiMode", "aiUrl", "aiToken", "aiChatModel", "aiVisionModel", "aiEmbedModel"];
  /** Şu an bilgisayardaki model mi kullanılıyor? */
  function connected() {
    const base = App.prefs.get("stationBase", "");
    return !!base && App.prefs.get("aiUrl", "") === base + "/ollama" && App.prefs.get("aiMode", "") === "local";
  }
  /** Şifresiz (http) bağlantı yalnız ev/okul içi özel ağ adreslerine kurulur */
  function safeUrl(value) {
    try {
      const url = new URL(value), ip = url.hostname.split(".");
      const lan = ip.length === 4 && ip.every((n) => /^\d{1,3}$/.test(n) && Number(n) <= 255) &&
        /^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(url.hostname);
      return !url.username && !url.password && (url.protocol === "https:" || url.protocol === "http:" && lan);
    } catch (e) { return false; }
  }
  /** Okunan kodu uygular; başarılıysa seçilen adresi döndürür */
  async function apply(data) {
    const urls = data.urls.filter(safeUrl);
    const results = await Promise.all(urls.map((u) => reachable(u)));
    const url = urls[results.indexOf(true)];
    if (!url) return null;
    const base = url.replace(/\/ollama$/, "");
    let names;
    try {
      const res = await fetch(url + "/api/tags", { headers: { "X-DA-Token": data.token }, cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      names = ((await res.json()).models || []).map((m) => m.name || m.model).filter((n) => typeof n === "string" && n.length < 160);
    } catch (e) { return null; }
    const chat = names.find((n) => !/embed|bge-/i.test(n));
    if (!chat) return null;
    if (!connected()) App.prefs.set("stationPrevious", Object.fromEntries(MODEL_KEYS.map((k) => [k, App.prefs.get(k, null)])));
    App.prefs.set("stationBase", base);
    App.prefs.set("aiUrl", url);
    App.prefs.set("aiToken", data.token);
    App.prefs.set("aiMode", "local");
    App.prefs.set("aiChatModel", chat);
    App.prefs.set("aiVisionModel", chat);
    App.prefs.set("aiEmbedModel", names.find((n) => /embed|bge-/i.test(n)) || "");
    App.ollama.resetDetection();
    App.engine.invalidate();
    return url;
  }
  /** Bilgisayar bağlantısını kaldırır, önceki yapay zekâ ayarlarını geri getirir */
  function disconnect() {
    if (!App.prefs.get("stationBase", "")) return;
    const old = App.prefs.get("stationPrevious", null) || {};
    MODEL_KEYS.forEach((k) => (old[k] == null ? App.prefs.remove(k) : App.prefs.set(k, old[k])));
    App.prefs.remove("stationBase");
    App.prefs.remove("stationPrevious");
    App.ollama.resetDetection();
    App.engine.invalidate();
  }

  /* ---------------- Kamerayla okuma (telefon) ---------------- */
  /** Kamerayla QR okur. parser: metni çözen fonksiyon (varsayılan: bilgisayar bağlantı kodu) */
  function scan(parser, texts) {
    parser = parser || parse;
    texts = texts || {};
    return new Promise((resolve) => {
      let stream = null, stopped = false, detector = null, timer = null;
      const m = App.ui.modal({
        title: texts.title || t("pair.scanTitle"),
        body:
          '<p class="hint">' + esc(texts.hint || t("pair.scanHint")) + "</p>" +
          '<div class="qr-cam"><video playsinline muted autoplay></video><span class="qr-cam__frame"></span></div>' +
          '<p class="hint" id="qrStatus">' + esc(t("pair.starting")) + "</p>",
        onClose: () => finish(null)
      });
      const video = m.el.querySelector("video");
      const status = m.el.querySelector("#qrStatus");
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      function finish(result) {
        if (stopped) return;
        stopped = true;
        clearTimeout(timer);
        if (stream) stream.getTracks().forEach((tr) => tr.stop());
        resolve(result);
      }

      async function tick() {
        if (stopped) return;
        if (video.readyState >= 2 && video.videoWidth) {
          let text = null;
          try {
            if (detector) {
              const codes = await detector.detect(video);
              if (codes.length) text = codes[0].rawValue;
            } else if (window.jsQR) {
              const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
              canvas.width = Math.round(video.videoWidth * scale);
              canvas.height = Math.round(video.videoHeight * scale);
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
              if (code) text = code.data;
            }
          } catch (e) { /* bir sonraki karede tekrar dene */ }
          if (text) {
            const data = parser(text);
            if (data) { finish(data); m.close(); return; }
            status.textContent = t("pair.notOurs");
          }
        }
        timer = setTimeout(tick, 200);
      }

      (async () => {
        try {
          if ("BarcodeDetector" in window) {
            try {
              const formats = await window.BarcodeDetector.getSupportedFormats();
              if (formats.includes("qr_code")) detector = new window.BarcodeDetector({ formats: ["qr_code"] });
            } catch (e) { detector = null; }
          }
          if (!detector) await loadScript("assets/vendor/qr/jsQR.js");
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false });
          if (stopped) { stream.getTracks().forEach((tr) => tr.stop()); return; }
          video.srcObject = stream;
          await video.play().catch(() => {});
          status.textContent = t("pair.looking");
          tick();
        } catch (e) {
          status.textContent = t("pair.noCamera");
        }
      })();
    });
  }

  /** Telefonda: QR oku → bağlan → sonucu bildir. Başarılıysa true. */
  async function scanAndConnect() {
    const data = await scan();
    if (!data) return false;
    App.ui.toast(t("pair.connecting"));
    const url = await apply(data);
    if (!url) { App.ui.toast(t("pair.unreachable"), "error"); return false; }
    App.ui.toast(t("pair.connected"));
    if (App.modules.assistant) App.modules.assistant.refreshStatus();
    return true;
  }

  /** Bu cihaz bilgisayara QR ile bağlanabilir mi? (Android uygulaması; iPhone'daki web uygulaması yerel ağa erişemez) */
  const canScan = () => !!(App.platform && App.platform.native && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  /** Kamera var mı (eşitleme kodu okutmak için; telefon tarayıcısında da olur) */
  const hasCamera = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (App.platform.native || App.platform.mobile) && window.isSecureContext);

  App.pairing = { payload, parse, renderQR, apply, connected, disconnect, safeUrl, scan, scanAndConnect, canScan, hasCamera, loadScript };
})();
