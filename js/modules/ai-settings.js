/* =========================================================
   ai-settings.js — Yapay zeka ayarları penceresi

   Bölümler:
     Çalışma şekli : Otomatik / Bu cihaz (indirilen yapay zeka ya da Ollama) / İnternet
     İnternet      : Gemini (anahtar, model) ya da OpenAI-uyumlu servis
     Yerel         : Ollama adresi, telefon bağlantı kodu, üç model
     Telefon       : (yalnızca Windows uygulamasında) telefonların bu
                     bilgisayardaki modelleri kullanmasına izin ver
     Hafıza        : kayıtların vektörlerini yeniden oluştur
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const t = App.t;
  const T = (tr, en) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang === "en" ? en : tr)));

  const LOCAL_FIELDS = [
    { key: "aiChatModel",   role: "chat",   icon: "sparkle", def: () => App.ollama.autoChatModel() },
    { key: "aiEmbedModel",  role: "embed",  icon: "search",  def: () => App.ollama.DEFAULTS.embedModel },
    { key: "aiVisionModel", role: "vision", icon: "eye",     def: () => App.ollama.autoVisionModel() }
  ];
  /* Formdaki tüm ayar anahtarları (test sırasında geçici uygulanır, iptalde geri alınır) */
  const KEYS = ["aiMode", "aiOncelik", "aiCloud", "srvSpeed", "srvModel", "gemSpeed", "gemKey", "gemModel", "gemEmbed", "oaPreset", "oaBase", "oaKey", "oaModel", "oaVision", "oaEmbed",
    "aiUrl", "aiToken", "aiChatModel", "aiEmbedModel", "aiVisionModel", "aiHesap", "aiWeb", "aiOncelikSoruldu"].concat(App.crossCheck.KEYS);

  const v = (k, d) => { const x = App.prefs.get(k, null); return x == null ? (d == null ? "" : d) : x; };

  function seg(name, options, value) {
    return '<div class="lang-switch seg" role="radiogroup" data-seg="' + name + '">' +
      options.map(([val, label]) => '<button type="button" role="radio" data-val="' + val + '" aria-checked="' + (val === value) + '">' + esc(label) + "</button>").join("") + "</div>";
  }

  function keyInput(id, value, ph) {
    return '<span class="key-field"><input class="input" id="' + id + '" type="password" value="' + esc(value) + '" placeholder="' + esc(ph || "") + '" spellcheck="false" autocomplete="off">' +
      '<button class="icon-btn icon-btn--sm" type="button" data-reveal="' + id + '" title="' + esc(t("ais.showKey")) + '">' + App.icon("eye") + "</button></span>";
  }

  const field = (label, html, hint) => '<label class="field"><span class="field__label">' + label + "</span>" + html + (hint ? '<span class="hint">' + hint + "</span>" : "") + "</label>";
  const input = (id, value, ph, list) => '<input class="input" id="' + id + '" value="' + esc(value) + '" placeholder="' + esc(ph || "") + '" spellcheck="false" autocomplete="off"' + (list ? ' list="' + list + '"' : "") + ">";
  const link = (href, text) => '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(text) + "</a>";

  function body() {
    const desktop = App.platform.desktop;
    const phone = App.platform.mobile;
    const presets = App.cloud.PRESETS;
    const preset = v("oaPreset", "openrouter");

    const cloudTab =
      field(esc(t("ais.cloudService")), seg("aiCloud",
        (App.cloud.server.configured() ? [["server", t("ais.server")]] : []).concat([["gemini", t("ais.ownGemini")], ["openai", t("ais.openaiCompat")]]),
        v("aiCloud", App.engine.defaultCloud()))) +
      (App.cloud.server.configured()
        ? '<div data-panel-cloud="server" class="ais-stack"><p class="hint">' + esc(t("ais.serverHint")) + "</p>" +
            '<details class="context-note"><summary>'+esc(T('Veriler ve kullanım sınırı','Data and usage limit'))+'</summary><p class="hint">' + esc(t("ais.serverPrivacy")) + "</p></details></div>" : "") +
      '<div data-panel-cloud="gemini" class="ais-stack">' +
        field(esc(t("ais.apiKey")), keyInput("gemKey", v("gemKey"), "AIza…"), esc(t("ais.gemKeyHint")) + " " + link(App.cloud.gemini.keyUrl, t("ais.getKey"))) +
        field(esc(t("ais.speed")), seg("gemSpeed", [["fast", t("ais.speed.fast")], ["smart", t("ais.speed.smart")]], v("gemSpeed", "fast")), esc(t("ais.speedHint"))) +
        field(App.icon("sparkle") + esc(t("ais.gemModel")),
          '<select class="select" id="gemModel"><option value="">' + esc(t("ais.autoModel", { model: v("gemAutoModel", "") || "…" })) + "</option>" +
          (v("gemModel") ? '<option value="' + esc(v("gemModel")) + '" selected>' + esc(v("gemModel")) + "</option>" : "") + "</select>",
          esc(t("ais.gemModelHint"))) +
        field(App.icon("search") + esc(t("ais.role.embed")), input("gemEmbed", v("gemEmbed"), "gemini-embedding-001")) +
        '<p class="hint">' + esc(t("ais.gemPrivacy")) + "</p>" +
      "</div>" +
      '<div data-panel-cloud="openai" class="ais-stack">' +
        field(esc(t("ais.provider")), '<select class="select" id="oaPreset">' + Object.entries(presets).map(([id, p]) =>
          '<option value="' + id + '"' + (id === preset ? " selected" : "") + ">" + esc(p.name || t("ais.custom")) + "</option>").join("") + "</select>") +
        field(esc(t("ais.baseUrl")), input("oaBase", v("oaBase"), (presets[preset] || {}).url || "https://…/v1")) +
        field(esc(t("ais.apiKey")), keyInput("oaKey", v("oaKey"), "sk-…"), '<span id="oaKeyLink"></span>') +
        field(App.icon("sparkle") + esc(t("ais.role.chat")), input("oaModel", v("oaModel"), t("ais.oaModelPh"), "aisCloudModels")) +
        field(App.icon("eye") + esc(t("ais.role.vision")), input("oaVision", v("oaVision"), t("ais.oaVisionPh"), "aisCloudModels"), esc(t("ais.oaVisionHint"))) +
        field(App.icon("search") + esc(t("ais.role.embed")), input("oaEmbed", v("oaEmbed"), t("ais.oaEmbedPh"), "aisCloudModels"), esc(t("ais.oaEmbedHint"))) +
      "</div>" +
      '<datalist id="aisCloudModels"></datalist>' +
      '<div class="ais-test"><button class="btn btn--sm" type="button" data-test="cloud">' + App.icon("refresh") + esc(t("ais.test")) + '</button><span class="hint" id="aisCloudResult"></span></div>';

    const devCard = App.engine.device && App.engine.device.bridge
      ? '<div class="lan-info dev-card"><b>' + App.icon("download") + 'Qwen3.5-4B' + "</b>" +
        '<p class="hint">' + esc(T("Metin ve fotoğrafla soru çözmek için indir. Yanıtlar cihazında üretilir.", "Download to solve text and photo questions on your device.")) + '</p><p class="hint" id="devWarn" hidden></p>' +
        '<span class="hint" id="devState"></span><progress id="devBar" max="1" value="0" hidden></progress>' +
        '<div class="ais-test"><button class="btn btn--primary btn--sm" type="button" id="devGo"></button>' +
        '<button class="btn btn--sm" type="button" id="devCancel" hidden>' + esc(t("dev.cancel")) + "</button>" +
        '<button class="btn btn--ghost btn--sm" type="button" id="devDel" hidden>' + esc(t("dev.remove")) + "</button></div>" +
        '<p class="hint">' + esc(T("İndirme, uygulama arka plandayken sürer. Bağlantı kesilirse tekrar İndir’e dokunarak devam edebilirsin.", "The download continues while the app is in the background. If the connection drops, tap Download again to resume.")) + "</p></div>"
      : "";

    const localTab =
      '<p class="hint">' + esc(t(phone ? "ais.localIntroPhone" : "ais.intro")) + "</p>" +
      (App.ollama.isFileOrigin() ? '<p class="ai-notice"><b>' + esc(t("ai.err.fileTitle")) + "</b> " + esc(t("ai.err.fileBody")) + "</p>" : "") +
      (App.pairing.canScan()
        ? '<button class="btn btn--primary" type="button" id="pairScan">' + App.icon("image") + esc(t("pair.scanBtn")) + '</button><p class="hint">' + esc(t("pair.scanBtnHint")) + "</p>" : "") +
      (App.pairing.connected()
        ? '<button class="btn" type="button" id="pairOff">' + App.icon("close") + esc(App.i18n.pick("Bilgisayar bağlantısını kes", "Disconnect from computer", "Verbindung zum Computer trennen")) + "</button>" : "") +
      field(esc(t("ais.url")), input("aisUrl", v("aiUrl"), phone ? "http://192.168.1.20:8765/ollama" : t("ais.urlAuto", { url: App.ollama.config().url }))) +
      field(esc(t("ais.token")), input("aisToken", v("aiToken"), "ABC123"), esc(t("ais.tokenHint"))) +
      LOCAL_FIELDS.map((f) =>
        field(App.icon(f.icon) + esc(t("ais.role." + f.role)),
          '<span class="model-field">' + '<input class="input" data-key="' + f.key + '" value="' + esc(v(f.key) || f.def()) + '" spellcheck="false" list="aisModels">' +
          '<span class="model-state" data-state="' + f.key + '"></span></span>')).join("") +
      '<datalist id="aisModels"></datalist>' +
      (App.platform.desktop && window.desktopApp && window.desktopApp.gpu
        ? '<label class="check-row"><input type="checkbox" id="uiGpu"' + (window.desktopApp.uiGpu ? " checked" : "") + "> <span>" + esc(t("ais.uiGpu")) + '</span></label><p class="hint">' + esc(t("ais.uiGpuHint")) + "</p>" : "") +
      '<label class="check-row"><input type="checkbox" id="aisCalc"' + (App.calc.enabled() ? " checked" : "") + "> <span>" + esc(t("ais.calc")) + '</span></label><p class="hint">' + esc(t("ais.calcHint")) + "</p>" +
      '<label class="check-row"><input type="checkbox" id="aisWeb"' + (App.prefs.get("aiWeb", true) !== false ? " checked" : "") + "> <span>" + esc(t("ais.web")) + '</span></label><p class="hint">' + esc(t("ais.webHint")) + "</p>" +
      '<div class="ais-test"><button class="btn btn--sm" type="button" data-test="local">' + App.icon("refresh") + esc(t("ais.test")) + '</button><span class="hint" id="aisResult"></span></div>' +
      '<p class="hint">' + esc(t("ais.privacy")) + "</p>";

    const phoneTab = desktop ?
      '<p class="hint">' + esc(t("ais.lanIntro")) + "</p>" +
      '<label class="check-row"><input type="checkbox" id="lanOn"> <span>' + esc(t("ais.lanToggle")) + "</span></label>" +
      '<div id="lanInfo" class="lan-info" hidden></div>' +
      '<p class="hint">' + esc(t(window.desktopApp && window.desktopApp.platform === "linux" ? "ais.lanFirewallLinux" : "ais.lanFirewall")) + "</p>"
      : "";

    const memTab =
      '<p class="hint">' + esc(t("ais.memText")) + "</p>" +
      '<div class="ais-test"><button class="btn btn--sm" type="button" id="aisRebuild">' + App.icon("database") + esc(t("ais.rebuild")) + '</button><span class="hint" id="aisMem"></span></div>';

    /* ---------- Basit görünüm ---------- */
    const modeCard = (id, icon, title, text) =>
      '<button type="button" role="radio" class="ais-mode" data-val="' + id + '" aria-checked="' + (v("aiMode", "auto") === id) + '">' +
      '<span class="ais-mode__title">' + App.icon(icon) + esc(title) + "</span><span class=\"ais-mode__text\">" + esc(text) + "</span></button>";
    const hasDevice = !!(App.engine.device && App.engine.device.bridge);
    // v1.75: KampüsAI sunucusunun bildirdiği bugünkü kalan internet sorusu (ilk sorudan sonra bilinir)
    const srvQuotaHtml = () => {
      const q = App.cloud.server.quota && App.cloud.server.quota();
      if (!q) return "";
      return '<p class="hint ais-quota' + (q.kalan <= Math.ceil(q.sinir * 0.1) ? " is-low" : "") + '" id="aisSrvKalan">' + App.icon("info") +
        esc((App.i18n.lang==='de' ? App.i18n.format("Online questions left today: {v0} / {v1} · resets daily at 08:00 UTC.",{v0:(q.kalan),v1:(q.sinir)}) : T("Bugün kalan internet sorusu: " + q.kalan + " / " + q.sinir + " · her gün 11.00'de yenilenir.",
          "Online questions left today: " + q.kalan + " / " + q.sinir + " · resets daily at 08:00 UTC."))) + "</p>";
    };
    const download = devCard ? '<details class="ais-download" id="aisDownload"><summary>' + App.icon("download") + esc(T("İnternetsiz kullanım için model indir", "Download a model for offline use")) + '</summary><p class="hint">' + esc(T("İsteğe bağlıdır. İnternet üzerinden kullanmak için model indirmen gerekmez. Boyutu ve cihaz gereksinimini kontrol et.", "Optional. Online use does not require a model download. Check download size and device requirements.")) + "</p>" + devCard + "</details>" : "";
    const serverModel = v("srvModel");
    const serverModelPicker = App.cloud.server.configured() ?
      '<div class="ais-sub" id="aisSrvChoice" hidden>' +
      field(esc(App.i18n.pick("İnternet modeli", "Online model", "Online-Modell")),
        '<select class="select" id="aisSrvModel"><option value="">' +
        esc(App.i18n.pick("Otomatik (Gemini)", "Automatic (Gemini)", "Automatisch (Gemini)")) + "</option>" +
        (serverModel ? '<option selected value="' + esc(serverModel) + '">' + esc(serverModel) + "</option>" : "") + "</select>") +
      '<p class="hint" id="aisSrvModelStatus" role="status"></p></div>' : "";
    const simple =
      '<section class="ais-primary"><div><h3 class="ais-h" id="aisModeTitle">' + esc(T("Yapay zekâ nerede çalışsın?", "Where should AI run?")) + "</h3>" +
      '<p class="hint ais-simple-help">' + esc(T("Kararsızsan Otomatik’i seç. Diğer ayarlar isteğe bağlıdır.", "Choose Automatic if unsure. The other settings are optional.")) + "</p>" +
      '<div class="ais-status" id="aisStatus"><span class="dot" id="aisStatusDot" aria-hidden="true"></span><span id="aisStatusText" role="status">' + esc(T("Durum kontrol ediliyor…", "Checking…")) + "</span>" +
        '<button class="btn btn--sm" type="button" id="aisTry">' + App.icon("refresh") + esc(T("Bağlantıyı dene", "Test connection")) + "</button></div></div>" +
      '<div class="ais-modes" role="radiogroup" aria-labelledby="aisModeTitle" data-seg="aiMode">' +
        modeCard("auto", "sparkle", T("Otomatik (önerilen)", "Automatic (recommended)"),
          T("Önce tercih ettiğin bağlantıyı kullanır.", "Tries your preferred connection first.")) +
        modeCard("cloud", "send", T("İnternetle kullan", "Use online"),
          T("Soruları seçtiğin internet sağlayıcısıyla yanıtlar.", "Answers questions through your online provider.")) +
        modeCard("local", "lock", T("Yerel model kullan", "Use a local model"),
          hasDevice ? T("İndirdiğin modelle cihazında çalışır.", "Runs on this device with a downloaded model.")
            : T("Ollama çalışan bilgisayarına bağlanır.", "Connects to your computer running Ollama.")) +
      "</div></section>" + serverModelPicker +
      '<details class="ais-download"><summary>' + esc(T("Bağlantı tercihleri", "Connection preferences")) + '</summary>' +
      '<div id="aisPrio" class="ais-sub">'  + field(esc(T("Otomatikte önce hangisi denensin?", "In automatic mode, try first:")),
        seg("aiOncelik", [["cihaz", T("Önce yerel model", "Local model first")], ["internet", T("Önce internet", "Internet first")]], v("aiOncelik", "cihaz")),
        '<span class="hint" id="aisPrioHint"></span>') + "</div>" +
      (App.cloud.server.configured()
        ? '<div class="ais-sub" id="aisOnlineOptions">' + field(esc(T("İnternet yanıtı", "Online answers")),
            seg("srvSpeed", [["fast", T("Hızlı (önerilen)", "Fast (recommended)")], ["smart", T("Daha güçlü", "Stronger")]], v("srvSpeed", "fast")),
            esc(T("Hızlı: daha kısa bekleme için. Daha güçlü: farklı bir model dener ve daha uzun sürebilir. Doğruluk garanti edilmez.", "Fast prioritises a shorter wait. Stronger tries another model and may take longer. Accuracy is not guaranteed."))) +
            srvQuotaHtml() + "</div>" : "") +
      '</details>' + App.crossCheck.settingsHtml() + download;
    const feedback =
      '<details class="ais-download"><summary>' + App.icon("thumbUp") + esc(T("Geri bildirim ve eğitim katkıları", "Feedback and training contributions")) + '</summary><div class="ais-stack">' +
      (App.trainingContributions?.permissionHtml() || "") +
      '<a class="btn btn--sm" href="#/katkilarim" data-close>' + esc(T("Katkılarım", "My contributions")) + '</a>' +
      '<a class="subj-continue ais-fb-link" href="#/geribildirim" data-close>' + App.icon("thumbUp") + '<span class="subj-continue__text"><small>' + esc(T("Cevaplara verdiğin 👍 / 👎 ve hata bildirimleri", "Your ratings and error reports")) + "</small><b>" + esc(T("Yapay zekâ geri bildirimlerim", "My AI feedback")) + '</b></span><span class="subj-continue__go">' + App.icon("chevron") + "</span></a>" +
      '</div></details>' +
      (App.infoNotes ? App.infoNotes.html('connection') : '') + '<button class="btn btn--ghost btn--sm" type="button" data-ais-help>'+App.icon('compass')+esc(T('Yapay zekâ ayarları rehberi','AI settings guide'))+'</button>';

    const tabs2 = [["cloud", T("İnternet bağlantısı", "Online connection")], ["local", T("Bilgisayarımdaki model (Ollama)", "Model on my computer (Ollama)")]]
      .concat(desktop ? [["phone", T("Telefon bağlantısı", "Phone link")]] : [], [["memory", T("Hafıza", "Memory")]]);

    return (
      simple +
      '<details class="ais-adv"><summary>' + App.icon("settings") +
        esc(T("Gelişmiş ayarlar", "Advanced settings")) + '<span class="hint">' + esc(T("kendi API anahtarın, model adları, Ollama, telefon bağlantısı", "own API key, model names, Ollama, phone link")) + "</span></summary>" +
      '<div class="ais-tabs" role="tablist">' + tabs2.map(([id, label]) => '<button type="button" role="tab" data-tab="' + id + '">' + esc(label) + "</button>").join("") + "</div>" +
      '<div class="ais-panel ais-stack" data-panel="cloud">' + cloudTab + "</div>" +
      '<div class="ais-panel ais-stack" data-panel="local">' + localTab + "</div>" +
      (desktop ? '<div class="ais-panel ais-stack" data-panel="phone">' + phoneTab + "</div>" : "") +
      '<div class="ais-panel ais-stack" data-panel="memory">' + memTab + "</div>" +
      "</details>" + feedback
    );
  }

  function open(startTab) {
    const m = App.ui.modal({
      title: t("ais.title"),
      body: body()+'<details class="ais-permissions"><summary>'+App.icon('mic')+esc(T('Mikrofon ve ses denetimi','Microphone and audio check'))+'</summary><p class="hint">'+esc(T('Sesli araçları kullanacaksan mikrofonunu burada kontrol et. Konuşma için ayrıca izin istenir.','Check your microphone here when using voice tools. Recording requires separate permission.'))+'</p><button type="button" class="btn" id="aisMicTest">'+esc(T('Mikrofonu test et','Test microphone'))+'</button></details>',
      actions:
        '<button class="btn btn--ghost" type="button" id="aisReset" style="margin-right:auto">' + esc(t("ais.defaults")) + "</button>" +
        '<button class="btn btn--ghost" type="button" data-close>' + esc(t("cancel")) + "</button>" +
        '<button class="btn btn--primary" type="button" id="aisSave">' + esc(t("save")) + "</button>"
    });
    const el = m.el;
    App.trainingContributions?.bindPermission(el);
    App.crossCheck.bindSettings(el);
    el.querySelector("#aisMicTest").onclick=()=>App.media.openTest();
    el.classList.add("modal--wide", "ais-dialog");
    const $ = (s) => el.querySelector(s);
    const segVal = (name) => { const b = el.querySelector('[data-seg="' + name + '"] [aria-checked="true"]'); return b ? b.dataset.val : ""; };

    /* ---- Sekmeler ve seçimler ---- */
    function showTab(id) {
      el.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === id));
      el.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== id; });
    }
    function syncCloudPanel() {
      const c = segVal("aiCloud");
      el.querySelectorAll("[data-panel-cloud]").forEach((p) => { p.hidden = p.dataset.panelCloud !== c; });
      syncServerModels();
    }
    function syncModeHint() {
      const dl = $("#aisDownload"); if (dl && segVal("aiMode") === "local") dl.open = true;
      $("#aisPrio").hidden = segVal("aiMode") !== "auto";
      $("#aisPrioHint").textContent = t("prio.hint." + (segVal("aiOncelik") || "cihaz"));
      if ($("#aisOnlineOptions")) $("#aisOnlineOptions").hidden = segVal('aiMode') === 'local';
      syncServerModels();
    }
    let serverModelsLoaded = false;
    let loadingServerModels = false;
    let serverProvidersStatus = "";
    function updateServerProvidersStatus(models) {
      const names = (Array.isArray(models) ? models : []).map((model) => typeof model === "string" ? model : String(model?.name || ""));
      const gemini = names.some((name) => /^gemini-/i.test(name));
      const nvidia = names.some((name) => /^nvidia-/i.test(name));
      serverProvidersStatus = gemini && nvidia
        ? App.i18n.pick("Gemini ve NVIDIA hazır.", "Gemini and NVIDIA are available.", "Gemini und NVIDIA sind verfügbar.")
        : gemini
          ? App.i18n.pick("Gemini hazır · NVIDIA sunucuda etkin değil.", "Gemini is ready · NVIDIA is not enabled on the server.", "Gemini ist bereit · NVIDIA ist auf dem Server nicht aktiviert.")
          : nvidia
            ? App.i18n.pick("NVIDIA hazır · Gemini sunucuda etkin değil.", "NVIDIA is ready · Gemini is not enabled on the server.", "NVIDIA ist bereit · Gemini ist auf dem Server nicht aktiviert.")
            : App.i18n.pick("Sunucuda kullanılabilir sohbet modeli yok.", "No chat model is available on the server.", "Auf dem Server ist kein Chatmodell verfügbar.");
    }
    function showModelHint() {
      if (!serverModelsLoaded) return;
      const selected = /^nvidia-/i.test($("#aisSrvModel").value)
        ? App.i18n.pick("NVIDIA yalnızca metin destekler. Fotoğraf, ses veya video için Gemini seç.",
          "NVIDIA supports text only. Choose Gemini for photos, audio or video.",
          "NVIDIA unterstützt nur Text. Wähle Gemini für Fotos, Audio oder Video.")
        : "";
      $("#aisSrvModelStatus").textContent = [serverProvidersStatus, selected].filter(Boolean).join(" ");
    }
    async function syncServerModels(force = false) {
      const panel = $("#aisSrvChoice");
      if (!panel) return;
      panel.hidden = segVal("aiCloud") !== "server" || segVal("aiMode") === "local";
      if (panel.hidden || loadingServerModels || (serverModelsLoaded && !force)) return;
      const select = $("#aisSrvModel"), status = $("#aisSrvModelStatus");
      loadingServerModels = true;
      status.textContent = App.i18n.pick("Modeller yükleniyor…", "Loading models…", "Modelle werden geladen…");
      try {
        const models = (await App.cloud.server.listModels()).filter((model) => model.methods.includes("generateContent"));
        if (!el.isConnected) return;
        const chosen = select.value;
        updateServerProvidersStatus(models);
        select.length = 1;
        for (const model of models) select.add(new Option(model.label || model.name, model.name));
        if (chosen && !models.some((model) => model.name === chosen)) select.add(new Option(chosen, chosen));
        select.value = chosen;
        serverModelsLoaded = true;
        showModelHint();
      } catch {
        if (el.isConnected) status.textContent = App.i18n.pick("Model listesi alınamadı. Bağlantıyı dene ile tekrar yükleyebilirsin.",
          "Could not load models. Use Test connection to retry.", "Modellliste nicht verfügbar. Prüfe die Verbindung, um es erneut zu versuchen.");
      } finally {
        loadingServerModels = false;
      }
    }
    function syncPreset() {
      const p = App.cloud.PRESETS[$("#oaPreset").value] || {};
      $("#oaBase").placeholder = p.url || "https://…/v1";
      $("#oaKeyLink").innerHTML = p.keyUrl ? link(p.keyUrl, t("ais.getKey")) : "";
    }

    el.addEventListener("click", (e) => {
      if (e.target.closest('[data-ais-help]')) { m.close(); App.router.go('rehber/ai-settings'); return; }
      const segBtn = e.target.closest("[data-seg] [data-val]");
      if (segBtn) {
        segBtn.parentElement.querySelectorAll("[data-val]").forEach((b) => b.setAttribute("aria-checked", b === segBtn));
        if (segBtn.parentElement.dataset.seg === "aiCloud") syncCloudPanel();
        if (segBtn.parentElement.dataset.seg === "aiMode" || segBtn.parentElement.dataset.seg === "aiOncelik") syncModeHint();
        return;
      }
      const tab = e.target.closest("[data-tab]");
      if (tab) { showTab(tab.dataset.tab); return; }
      const rev = e.target.closest("[data-reveal]");
      if (rev) { const inp = $("#" + rev.dataset.reveal); inp.type = inp.type === "password" ? "text" : "password"; return; }
      const test = e.target.closest("[data-test]");
      if (test) { test.dataset.test === "cloud" ? testCloud() : testLocal(); }
    });
    el.addEventListener('keydown', e => {
      const radio=e.target.closest('[role="radio"]'), tab=e.target.closest('[role="tab"]');
      if ((!radio&&!tab)||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
      const items=Array.from((radio||tab).parentElement.querySelectorAll(radio?'[role="radio"]':'[role="tab"]'));
      const at=items.indexOf(radio||tab), next=e.key==='Home'?0:e.key==='End'?items.length-1:(at+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+items.length)%items.length;
      e.preventDefault();items[next].click();items[next].focus();
    });
    $("#oaPreset").addEventListener("change", () => { $("#oaBase").value = ""; syncPreset(); });
    $("#aisSrvModel")?.addEventListener("change", (event) => {
      if (event.target.value && segVal("aiMode") === "auto") el.querySelector('[data-seg="aiMode"] [data-val="cloud"]').click();
      showModelHint();
    });

    /* ---- Formu ayarlara uygula ---- */
    function apply() {
      const set = (k, val) => App.prefs.set(k, val === "" ? null : val);
      set("aiMode", segVal("aiMode"));
      set("aiOncelik", segVal("aiOncelik"));
      App.prefs.set("aiHesap", !!$("#aisCalc").checked);
      App.prefs.set("aiWeb", !!$("#aisWeb").checked);
      App.crossCheck.applySettings(el);
      App.prefs.set("aiOncelikSoruldu", true);
      set("aiCloud", segVal("aiCloud"));
      if (el.querySelector('[data-seg="srvSpeed"]')) set("srvSpeed", segVal("srvSpeed"));
      if ($("#aisSrvModel")) set("srvModel", $("#aisSrvModel").value);
      set("gemSpeed", segVal("gemSpeed"));
      set("gemKey", $("#gemKey").value.trim());
      set("gemModel", $("#gemModel").value.trim());
      set("gemEmbed", $("#gemEmbed").value.trim());
      set("oaPreset", $("#oaPreset").value);
      set("oaBase", $("#oaBase").value.trim().replace(/\/+$/, ""));
      set("oaKey", $("#oaKey").value.trim());
      set("oaModel", $("#oaModel").value.trim());
      set("oaVision", $("#oaVision").value.trim());
      set("oaEmbed", $("#oaEmbed").value.trim());
      set("aiUrl", $("#aisUrl").value.trim().replace(/\/+$/, ""));      // boş = otomatik
      set("aiToken", $("#aisToken").value.trim().toUpperCase());
      el.querySelectorAll("[data-key]").forEach((inp) => {
        const f = LOCAL_FIELDS.find((x) => x.key === inp.dataset.key);
        const val = inp.value.trim() || f.def();
        // Ana model ve göz modeli otomatik değerde bırakıldıysa kaydetme: kampusai / qwen3-vl sonradan
        // yüklenirse kendiliğinden kullanılsın
        App.prefs.set(f.key, f.role !== "embed" && App.ollama.sameModel(val, f.def()) ? "" : val);
      });
      App.engine.invalidate();
    }

    /** Geçici olarak formdaki değerlerle çalıştır (kaydetmeden) */
    async function withForm(fn) {
      const saved = App.prefs.all();
      apply();
      try { return await fn(); }
      finally {
        KEYS.forEach((k) => App.prefs.set(k, saved[k] != null ? saved[k] : null));
        App.engine.invalidate();
      }
    }

    const errText = (e, engine) => {
      const name = engine ? engine.name : "";
      switch (e && e.code) {
        case "no-key": return t("ai.err.nokeyBody");
        case "auth": return t("ai.err.authTitle", { name }) + " " + t("ai.err.authBody");
        case "net": return t("ai.err.netTitle") + " " + t("ai.err.netBody");
        case "quota": return t("ai.err.quotaTitle", { name });
        case "token": return t("ai.err.tokenTitle");
        case "file-origin": return t("ai.err.fileTitle");
        case "offline": case "aborted": return t("ai.err.offlineBody", { url: $("#aisUrl").value.trim() || App.ollama.config().url });
        default: return (e && e.message) || String(e);
      }
    };

    /* ---- İnternet servisini test et ---- */
    async function testCloud() {
      const out = $("#aisCloudResult");
      out.textContent = t("ai.st.checking");
      const which = segVal("aiCloud");
      try {
        const r = await withForm(async () => {
          const engine = App.engine.engines[which];
          const res = await engine.check();
          return { res, cfg: engine.config(), engine };
        });
        if (which === "server" && $("#aisSrvModel")) {
          serverModelsLoaded = true;
          updateServerProvidersStatus(r.res.installed);
          showModelHint();
        }
        let gone = "";
        if (which === "gemini") {
          const sel = $("#gemModel"), cur = sel.value;
          // Eski sürümde seçilmiş model artık listede yoksa otomatiğe dön (kaydedince düzelir)
          if (cur && !r.res.chatModels.includes(cur)) gone = cur;
          sel.innerHTML = '<option value="">' + esc(t("ais.autoModel", { model: r.res.chatModels.includes(r.cfg.chatModel) ? r.cfg.chatModel : (r.res.chatModels[0] || r.cfg.chatModel) })) + "</option>" +
            r.res.chatModels.map((n) => '<option value="' + esc(n) + '"' + (n === cur ? " selected" : "") + ">" + esc(n) + "</option>").join("");
          if (gone) sel.value = "";
        } else {
          $("#aisCloudModels").innerHTML = r.res.installed.slice(0, 500).map((n) => '<option value="' + esc(n) + '">').join("");
        }
        out.textContent = gone
          ? (App.i18n.lang==='de' ? App.i18n.format("The selected model ({v0}) is no longer offered; switched to automatic. Press Save.",{v0:(gone)}) : T("Seçili model (" + gone + ") artık sunulmuyor; otomatik seçime alındı. Kaydet'e bas.", "The selected model (" + gone + ") is no longer offered; switched to automatic. Press Save."))
          : r.res.chat
          ? t("ais.cloudOk", { name: r.engine.name, model: r.cfg.chatModel }) + (r.cfg.embedModel && !r.res.embed ? " " + t("ais.embedMissing", { model: r.cfg.embedModel }) : "")
          : (r.cfg.chatModel ? t("ai.err.cloudModelTitle", { model: r.cfg.chatModel }) : t("ais.pickModel"));
      } catch (e) {
        out.textContent = errText(e, App.engine.engines[which]);
      }
    }

    /* ---- Ollama'yı test et ---- */
    async function testLocal() {
      const result = $("#aisResult");
      result.textContent = t("ai.st.checking");
      el.querySelectorAll("[data-state]").forEach((s) => { s.className = "model-state"; s.textContent = ""; });
      try {
        const r = await withForm(() => App.ollama.check());
        $("#aisModels").innerHTML = r.installed.map((n) => '<option value="' + esc(n) + '">').join("");
        const map = { aiChatModel: r.chat, aiEmbedModel: r.embed, aiVisionModel: r.vision };
        Object.entries(map).forEach(([k, ok]) => {
          const s = el.querySelector('[data-state="' + k + '"]');
          s.className = "model-state " + (ok ? "is-ok" : "is-missing");
          s.textContent = ok ? t("ais.installed") : t("ais.notInstalled");
          s.title = ok ? "" : "ollama pull " + el.querySelector('[data-key="' + k + '"]').value.trim();
        });
        result.textContent = t("ais.found", { n: r.installed.length });
      } catch (e) {
        result.textContent = errText(e);
      }
    }

    /* ---- Telefon bağlantısı (Windows uygulaması) ---- */
    async function paintLan(info) {
      const box = $("#lanInfo");
      $("#lanOn").checked = !!info.enabled;
      box.hidden = !info.enabled;
      if (!info.enabled) return;
      const urls = (info.addresses || []).map((ip) => "http://" + ip + ":" + info.port + "/ollama");
      box.innerHTML =
        (urls.length ? '<div class="lan-qr"><div class="lan-qr__code" id="lanQr"></div><p class="hint">' + esc(t("pair.qrHint")) + "</p></div>" : "") +
        '<div class="lan-row"><span class="hint">' + esc(t("ais.lanAddress")) + "</span>" +
          (urls.length ? urls.map((u) => '<code class="cmd">' + esc(u) + "</code>").join(" ") : '<span class="hint">' + esc(t("ais.lanNoNet")) + "</span>") + "</div>" +
        '<div class="lan-row"><span class="hint">' + esc(t("ais.token")) + '</span><code class="cmd lan-code">' + esc(info.token) + "</code>" +
          '<button class="btn btn--sm btn--ghost" type="button" id="lanRegen">' + App.icon("refresh") + esc(t("ais.lanRegen")) + "</button></div>" +
        '<p class="hint">' + esc(t("ais.lanSteps")) + "</p>" +
        (info.error ? '<p class="ai-notice">' + esc(info.error) + "</p>" : "");
      App.hydrateIcons(box);
      if (urls.length) App.pairing.renderQR($("#lanQr"), App.pairing.payload(info)).catch(() => {});
      const regen = $("#lanRegen");
      if (regen) regen.addEventListener("click", async () => paintLan(await window.desktopApp.lan.regenerate()));
    }
    if (App.platform.desktop && window.desktopApp && window.desktopApp.lan) {
      window.desktopApp.lan.get().then(paintLan).catch(() => {});
      $("#lanOn").addEventListener("change", async (e) => {
        try { paintLan(await window.desktopApp.lan.set(e.target.checked)); }
        catch (err) { App.ui.toast(String(err && err.message || err), "error"); }
      });
    }

    /* ---- Yapay zekayı bu bilgisayara indir ---- */
    const dev = App.engine.device && App.engine.device.bridge;
    if (dev && $("#devGo")) {
      const gb = (b) => (b / 1e9).toLocaleString(App.i18n.locale, { maximumFractionDigits: 1 }) + " GB";
      let size = 0;
      let off = null;
      const paint = (st) => {
        if (!el.isConnected) { if (off) off(); return; }
        if (!st) return;
        if (st.boyut) size = st.boyut;
        const a = st.asama || "yok";
        const ini = a === "iniyor";
        const phone = !!dev.phone;
        const warn = $("#devWarn");
        const warnText = st.destek === false ? t("dev.unsupported")
          : phone && st.bellek && st.bellek < 5.5e9 && !st.kurulu ? t("dev.lowRam", { ram: gb(st.bellek) }) : "";
        warn.hidden = !warnText;
        warn.textContent = warnText;
        $("#devState").textContent = t("dev.st." + a + (phone && (a === "kurulu" || a === "hazir") ? "Phone" : ""), { done: gb(st.indirilen || 0), total: gb(st.toplam || size), file: st.dosya || "", msg: st.hata || "" });
        const bar = $("#devBar");
        bar.hidden = !ini;
        if (ini && st.toplam) bar.value = Math.min(1, (st.indirilen || 0) / st.toplam);
        const go = $("#devGo");
        go.hidden = ini || a === "hazir" || a === "hazirlaniyor" || st.destek === false;
        go.textContent = st.kurulu ? t("dev.start") : t("dev.download", { size: gb(size) });
        go.disabled = false;
        $("#devCancel").hidden = !ini;
        $("#devDel").hidden = ini || !(st.kurulu || a === "hata");
      };
      off = dev.onProgress(paint);
      dev.status().then(paint).catch(() => {});
      $("#devGo").addEventListener("click", async (e) => {
        e.currentTarget.disabled = true;
        try {
          const st = await dev.status();
          paint(await (st.kurulu ? dev.start() : dev.download("qwen")));
        } catch (error) {
          App.ui.toast(error.message, "error");
        } finally { if (e.target) e.target.disabled = false; }
        App.engine.invalidate();
        App.modules.assistant.refreshStatus();
      });
      $("#devCancel").addEventListener("click", async () => paint(await dev.cancel()));
      $("#devDel").addEventListener("click", async () => {
        if (!(await App.ui.confirm(t("dev.removeConfirm", { size: gb(size) }), t("dev.remove")))) return;
        await dev.remove();
        paint(await dev.status());
        App.engine.invalidate();
        App.modules.assistant.refreshStatus();
      });
    }

    const gpuBox = $("#uiGpu");
    if (gpuBox) gpuBox.addEventListener("change", async () => {
      if (!(await App.ui.confirm(t("ais.uiGpuRestart"), t("ok")))) { gpuBox.checked = !gpuBox.checked; return; }
      window.desktopApp.gpu.set(gpuBox.checked);
    });

    const pairOff = $("#pairOff");
    if (pairOff) pairOff.addEventListener("click", () => { App.pairing.disconnect(); m.close(); open("local"); });
    const scanBtn = $("#pairScan");
    if (scanBtn) scanBtn.addEventListener("click", async () => {
      if (await App.pairing.scanAndConnect()) {
        $("#aisUrl").value = App.prefs.get("aiUrl", "") || "";
        $("#aisToken").value = App.prefs.get("aiToken", "") || "";
        testLocal();
      }
    });

    /* ---- Hafıza ---- */
    $("#aisRebuild").addEventListener("click", async (e) => {
      const btn = e.currentTarget, out = $("#aisMem");
      btn.disabled = true;
      try {
        const res = await withForm(async () => {
          const engine = await App.engine.resolve();
          await engine.prepare();
          return App.rag.rebuild((i, n) => { out.textContent = t("ai.stage.indexing", { i, n }); }, null, engine);
        });
        out.textContent = res.method === "lexical" ? t("ais.rebuiltLexical", { n: res.chunks.length }) : t("ais.rebuilt", { n: res.chunks.length });
      } catch (err) {
        out.textContent = err.code === "model-missing" ? t("ai.err.modelTitle", { model: err.model }) : errText(err);
      }
      btn.disabled = false;
    });

    $("#aisReset").addEventListener("click", () => {
      $("#aisUrl").value = "";
      el.querySelectorAll("[data-key]").forEach((inp) => { inp.value = LOCAL_FIELDS.find((x) => x.key === inp.dataset.key).def(); });
      $("#gemModel").value = "";
      $("#gemEmbed").value = "";
      if ($("#aisSrvModel")) $("#aisSrvModel").value = "";
      showModelHint();
      el.querySelectorAll('[data-seg="aiMode"] [data-val]').forEach((b) => b.setAttribute("aria-checked", b.dataset.val === "auto"));
      syncModeHint();
    });

    $("#aisSave").addEventListener("click", () => {
      apply();
      m.close();
      App.ui.toast(t("set.saved"));
      App.modules.assistant.refreshStatus();
      const r = App.router.current();
      if (r.name === "") App.router.refresh();
    });

    /* ---- Basit görünüm: durum satırı ---- */
    const A = App.modules.assistant;
    function paintStatus() {
      if (!el.isConnected) return;
      const st = A.status.state;
      const ok = st === "ok" || st === "partial";
      $("#aisStatusDot").className = "dot dot--" + (ok ? "ok" : st === "unknown" ? "unknown" : "offline");
      const eng = A.status.engine;
      const where = !eng ? "" : eng.kind === "cloud" ? T("İnternetteki yapay zekâ", "Online AI") : eng.device ? T("Bu cihazdaki yapay zekâ", "AI on this device") : T("Bilgisayardaki model (Ollama)", "Model on the computer (Ollama)");
      $("#aisStatusText").innerHTML = ok
        ? "<b>" + esc(T("Çalışıyor", "Working")) + "</b> · " + esc(where)
        : st === "unknown" ? esc(T("Durum kontrol ediliyor…", "Checking…"))
        : "<b>" + esc(T("Bağlanamadı", "Not connected")) + "</b> · " + esc(A.statusText ? A.statusText() : "");
    }
    $("#aisTry").addEventListener("click", async (e) => {
      const b = e.currentTarget; b.disabled = true;
      $("#aisStatusDot").className = "dot dot--unknown";
      $("#aisStatusText").textContent = T("Deneniyor…", "Testing…");
      try { await Promise.all([withForm(() => A.refreshStatus()), syncServerModels(true)]); } catch (err) { /* durum satırında görünür */ }
      paintStatus(); b.disabled = false;
    });
    paintStatus();
    if (A.status.state === "unknown") A.refreshStatus().then(paintStatus).catch(() => {});

    const adv = el.querySelector(".ais-adv");
    adv.addEventListener("toggle", () => App.prefs.set("aisAdvOpen", adv.open));

    syncCloudPanel();
    syncModeHint();
    syncPreset();
    // Gelişmiş bölümde ilk açılan sekme: istenen ya da kullanılan motora göre
    const status = App.modules.assistant.status;
    const mode = App.engine.mode();
    const firstTab = (startTab !== "device" && startTab) || (mode === "local" ? "local" : mode === "cloud" ? "cloud"
      : status.engine && status.engine.kind === "cloud" ? "cloud" : App.engine.localPossible() ? "local" : "cloud");
    showTab(firstTab);
    if (startTab === "device" && $("#aisDownload")) $("#aisDownload").open = true;
    if (startTab && startTab !== "device") adv.open = true;
    if (adv.open) {
      if (firstTab === "local" && !App.ollama.isFileOrigin()) testLocal();
      else if (firstTab === "cloud" && App.engine.cloud().configured()) testCloud();
    }
  }

  // Uyarı kutularındaki "Yapay zeka ayarları" düğmeleri
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ai-settings]");
    if (b) { e.preventDefault(); open(b.dataset.aiSettings || undefined); }
  });

  /* ---- İlk açılış: otomatik modda öncelik sorusu (Windows ve Android; yalnızca bir kez) ---- */
  function askPriority() {
    if (App.tour?.isActive?.()) return;
    if (document.querySelector(".modal-backdrop")) { setTimeout(askPriority, 4000); return; }
    if (!App.prefs.get("trainingAutoIntroSeen", false)) { explainContributions(); return; }
    if (App.prefs.get("aiOncelikSoruldu", false) || !(App.platform.desktop || App.platform.native)) return;
    const opt = (id, icon) => '<button type="button" class="card prio-opt" data-prio="' + id + '">' +
      '<span class="prio-opt__title">' + App.icon(icon) + esc(t("prio." + id)) + "</span>" +
      '<span class="hint">' + esc(t("prio.hint." + id)) + "</span></button>";
    const m = App.ui.modal({
      title: t("prio.title"),
      body: '<p class="hint">' + esc(t("prio.intro")) + '</p><div class="prio-opts">' + opt("cihaz", "lock") + opt("internet", "sparkle") + "</div>" +
        '<p class="hint">' + esc(t("prio.later")) + "</p>",
      actions: "",
      onClose: () => App.prefs.set("aiOncelikSoruldu", true)
    });
    m.el.querySelectorAll("[data-prio]").forEach((b) => b.addEventListener("click", () => {
      App.prefs.set("aiOncelik", b.dataset.prio);
      App.prefs.set("aiOncelikSoruldu", true);
      m.close();
      App.engine.invalidate();
      App.modules.assistant.refreshStatus();
      App.ui.toast(t("prio.saved", { name: t("prio." + b.dataset.prio) }));
    }));
  }

  const contributionTitle = () => T("KampüsAI ile öğren", "Learn with KampüsAI");
  const contributionBody = () => '<p>' + esc(T("Soru yaz, fotoğraf ekle ya da bir konuyu örnekle açıklamasını iste. Qwen’i desteklenen cihazlarda indirip çevrimdışı kullanabilirsin.", "Type a question, attach a photo or ask for a lesson. Download Qwen on supported devices for offline use.")) +
    '</p>' + (App.trainingContributions?.permissionHtml() || "");
  const contributionActions = () => '<button class="btn" type="button" data-close>' + esc(T("Geç", "Skip")) + '</button>' +
    '<button class="btn btn--primary" type="button" data-save-contribution-permission>' + esc(T("Devam et", "Continue")) + '</button>';

  function explainContributions() {
    if (App.prefs.get("trainingAutoIntroSeen", false)) return;
    App.ui.modal({
      title: contributionTitle(),
      body: contributionBody(),
      actions: contributionActions(),
      onMount(api) { App.trainingContributions?.bindPermission(api.el, api.close); },
      onClose: () => { App.prefs.set("trainingAutoIntroSeen", true); askPriority(); }
    });
  }

  /* İlk açılış karşılaması: görünüm seçiminden sonra aynı pencerede ikinci adım olarak gösterilir,
     böylece ilk açılışta art arda iki ayrı pencere açılmaz. Gösterildiyse true döner. */
  function contributionStep(api) {
    if (App.prefs.get("trainingAutoIntroSeen", false) || !api?.el) return false;
    const title = contributionTitle();
    api.el.setAttribute("aria-label", title);
    const head = api.el.querySelector(".modal__head h2");
    if (head) head.textContent = title;
    api.el.querySelector(".modal__body").innerHTML = contributionBody();
    let actions = api.el.querySelector(".form-actions");
    if (!actions) { actions = document.createElement("div"); actions.className = "form-actions"; api.el.appendChild(actions); }
    actions.innerHTML = contributionActions();
    actions.querySelector("[data-close]").addEventListener("click", api.close);
    App.trainingContributions?.bindPermission(api.el, api.close);
    App.prefs.set("trainingAutoIntroSeen", true);
    api.el.querySelector("input, button")?.focus({ preventScroll: true });
    return true;
  }
  App.modules.aiSettings = { open, askPriority, explainContributions, contributionStep };
})();
