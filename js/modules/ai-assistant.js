/* =========================================================
   ai-assistant.js — Yapay Zeka Asistanı arayüzü
   #/               → yeni sohbet (karşılama ekranı)
   #/sohbet/<id>    → kayıtlı sohbet

   Yanıtları üreten işlem hattı js/ai/pipeline.js içindedir
   (App.ai.run). Bu dosya yalnızca ekranı ve sohbet kaydını yönetir.
   Sohbetler IndexedDB "chats" deposunda saklanır.
   ========================================================= */
(function () {
  const { esc, uid } = App.utils;
  const t = App.t;
  const SAVE_EVERY_MS = 1500;
  const CHAT_PAGE_SIZE = 24;

  /* ---------------- Durum ---------------- */
  const live = { chatId: null, chat: null, msg: null, controller: null, timer: null, lastSave: 0 };
  // Denetlenmemiş taslak yalnız ekranda gösterilir; mesaj nesnesine yazılmadığı için kaydedilmez.
  const drafts = new WeakMap();
  let draft = { image: null, text: App.prefs.get("aiDraftPrivate", "") || "" };            // yazılıp henüz gönderilmemiş mesaj
  let mounted = null;                                // { view, chatId } ekranda olan sohbet
  let useData = App.prefs.get("aiUseData", true);
  let socratic = App.prefs.get("aiSocratic", false);     // Sokratik mod: cevap yerine ipuçlarıyla yönlendir

  /* ---------------- Bağlantı durumu ---------------- */
  // state: unknown | ok | partial | missing | offline | file | token | nokey | auth | net | quota | error
  const status = { state: "unknown", missing: [], installed: [], engine: null, cfg: null, checking: null };
  const statusListeners = [];

  async function refreshStatus() {
    if (status.checking) return status.checking;
    status.checking = (async () => {
      try {
        const r = await App.engine.status();
        Object.assign(status, { state: r.state, missing: r.missing, installed: r.installed, engine: r.engine, cfg: r.cfg, error: r.error || null });
      } catch (e) {
        Object.assign(status, { state: "error", missing: [], error: e });
      }
      status.checking = null;
      statusListeners.forEach((fn) => fn(status));
      paintStatus();
      return status;
    })();
    return status.checking;
  }

  /** Şu an seçili (ya da son kontrol edilen) motor ve modelleri */
  const curEngine = () => status.engine || App.engine.local;
  const curCfg = () => status.cfg || curEngine().config();
  const engineName = () => curEngine().name;

  function statusText() {
    const cfg = curCfg();
    switch (status.state) {
      case "ok": return t("ai.st.ok", { name: engineName() });
      case "partial": return t("ai.st.partial", { models: status.missing.join(", ") });
      case "missing": return t("ai.st.missing", { model: cfg.chatModel });
      case "offline": return t("ai.st.offline", { url: cfg.url || "" });
      case "device": return t("ai.err.deviceTitle");
      case "file": return t("ai.st.file");
      case "token": return t("ai.err.tokenTitle");
      case "nokey": return t("ai.st.nokey");
      case "auth": return t("ai.err.authTitle", { name: engineName() });
      case "net": return t("ai.err.netTitle");
      case "quota": return t("ai.err.quotaTitle", { name: engineName() });
      case "error": return t("ai.err.httpTitle");
      default: return t("ai.st.checking");
    }
  }

  function paintStatus() {
    document.querySelectorAll("[data-ai-dot]").forEach((el) => { el.className = "dot dot--" + dotClass(); });
    document.querySelectorAll("[data-ai-pill]").forEach((el) => { el.title = statusText(); });
    document.querySelectorAll("[data-ai-model]").forEach((el) => { el.textContent = modelText(); });
    document.querySelectorAll("[data-ai-cap-status]").forEach((el) => { el.textContent = capabilityStatus(); });
    document.querySelectorAll("[data-ai-cap-model]").forEach((el) => { el.textContent = capabilityModel(); });
    document.querySelectorAll("[data-ai-capability]").forEach((el) => { el.title = statusText(); });
    document.querySelectorAll(".composer__model").forEach(el => el.setAttribute("aria-label", modelLabel()));
    const note = document.getElementById("aiNotice");
    if (note) {
      const show = !["ok", "unknown"].includes(status.state);
      note.hidden = !show;
      if (show) note.innerHTML = noticeHtml();
    }
  }

  // İlk kontrol bitmeden varsayılan modelin adı gösterilmez; gerçek bağlantı belli olunca yazılır.
  const connecting = () => status.state === "unknown" || !status.engine;
  const waitingText = () => status.state === "unknown" ? App.i18n.pick("Bağlanıyor…", "Connecting…", "Verbindet…") : App.i18n.pick("Model seç", "Choose model", "Modell wählen");
  // Ana ekranda model adı yazmaz; adı düğmeye ya da durum satırına dokununca görünür.
  const modelText = () => connecting() ? waitingText() : App.i18n.pick("Model", "Model", "Modell");
  const connectionText = () => connecting() ? "" : engineName() + " · " + shortModel(curCfg().chatModel);
  /** Yazmadan önce görünen satır: soruyla birlikte ne gönderilir, cevap nasıl verilir */
  const contextText = () => (useData ? App.i18n.pick("Soruna ek olarak ilgili notların, programın ve denemelerin kullanılır", "Uses your question plus related notes, schedule and exams", "Nutzt deine Frage und passende Notizen, Plan und Prüfungen")
    : App.i18n.pick("Yalnız yazdığın soru gönderilir", "Only your question is sent", "Nur deine Frage wird gesendet")) + " · " +
    (socratic ? App.i18n.pick("İpucu modu: cevap yerine yönlendirir", "Hint mode: guides instead of answering", "Tippmodus: führt statt zu antworten") : App.i18n.pick("Tam çözüm verir", "Gives the full solution", "Gibt die ganze Lösung"));
  const contextHtml = () => '<p class="ai-context" data-ai-context>' + esc(contextText()) + "</p>";
  const paintContext = () => document.querySelectorAll("[data-ai-context]").forEach((el) => { el.textContent = contextText(); });

  const dotClass = () => ({ ok: "ok", partial: "partial", missing: "missing", unknown: "unknown" })[status.state] || (status.state === "file" ? "file" : "offline");

  function capabilityStatus() {
    if (status.state === "unknown") return t("ai.cap.checking");
    if (status.state === "ok") return t("ai.cap.ready");
    if (status.state === "partial") return t("ai.cap.partial");
    return t("ai.cap.unavailable");
  }

  // Bağlantı yokken model adı yazmaz; durum bildirimi nedeni zaten söyler.
  const capabilityModel = () => (["ok", "partial", "unknown"].includes(status.state) ? connectionText() : "");

  function capabilityHtml() {
    return '<details class="ai-capability" data-ai-capability title="' + esc(statusText()) + '"><summary><span class="dot dot--' + dotClass() + '" data-ai-dot></span><strong data-ai-cap-status>' + esc(capabilityStatus()) +
      '</strong>' + App.icon("chevronD") + '</summary><p class="ai-capability__model" data-ai-cap-model>' + esc(capabilityModel()) + '</p>' +
      '<div class="ai-capability__grid"><section><h3>' + esc(t("ai.cap.offlineTitle")) + '</h3><ul><li>' + esc(t("ai.cap.calculators")) + '</li><li>' + esc(t("ai.cap.curriculum")) + '</li><li>' + esc(t("ai.cap.mistakes")) + '</li></ul></section>' +
      '<section><h3>' + esc(t("ai.cap.connectedTitle")) + '</h3><ul><li>' + esc(t("ai.cap.chat")) + '</li><li>' + esc(t("ai.cap.questions")) + '</li><li>' + esc(t("ai.cap.explanations")) + '</li></ul></section></div></details>';
  }

  const settingsBtn = (tab) => ' <button class="btn btn--sm" type="button" data-ai-settings="' + (tab || "") + '">' + App.icon("settings") + esc(t("set.aiSettings")) + "</button>";

  /** Cihazdaki yapay zekâ açılamadı: gerçek nedeni ve ne yapılacağını göster */
  function deviceBody(err) {
    const msg = String((err && err.message) || (App.engine.device && App.engine.device.error()) || "").trim();
    const mem = /bellek|memory|kapandı|killed|signal/i.test(msg);
    return esc(t(mem ? "ai.err.deviceMemory" : "ai.err.deviceBody")) + (msg ? "<br><small>" + esc(msg.slice(0, 300)) + "</small>" : "");
  }

  function noticeHtml() {
    const cfg = curCfg();
    const cmd = (m) => '<code class="cmd">ollama pull ' + esc(m) + "</code>";
    const local = curEngine().kind === "local";
    switch (status.state) {
      case "file": return "<b>" + esc(t("ai.err.fileTitle")) + "</b> " + esc(t("ai.err.fileBody"));
      case "offline": return "<b>" + esc(t("ai.err.offlineTitle")) + "</b> " + esc(t(App.platform.native || App.platform.mobile ? "ai.err.offlinePhone" : "ai.err.offlineBody", { url: cfg.url || "" })) + settingsBtn("local");
      case "device": return "<b>" + esc(t("ai.err.deviceTitle")) + "</b> " + deviceBody(status.error) + settingsBtn("local");
      case "token": return "<b>" + esc(t("ai.err.tokenTitle")) + "</b> " + esc(t("ai.err.tokenBody")) + settingsBtn("local");
      case "nokey": return "<b>" + esc(t("ai.st.nokey")) + "</b> " + esc(t(App.platform.mobile ? "ai.err.nokeyBodyPhone" : "ai.err.nokeyBody")) + settingsBtn("cloud");
      case "auth": return "<b>" + esc(t("ai.err.authTitle", { name: engineName() })) + "</b> " + esc(t("ai.err.authBody")) + settingsBtn("cloud");
      case "net": return "<b>" + esc(t("ai.err.netTitle")) + "</b> " + esc(t("ai.err.netBody"));
      case "quota": return "<b>" + esc(t("ai.err.quotaTitle", { name: engineName() })) + "</b> " + esc(t("ai.err.quotaBody"));
      case "missing": case "partial":
        return local
          ? "<b>" + esc(t("ai.err.missingTitle")) + "</b> " + esc(t("ai.err.missingBody")) + " " + status.missing.map(cmd).join(" ")
          : "<b>" + esc(t("ai.err.cloudModelTitle", { model: status.missing.join(", ") })) + "</b> " + esc(t("ai.err.cloudModelBody")) + settingsBtn("cloud");
      case "error": return "<b>" + esc(t("ai.err.httpTitle")) + "</b> " + esc((status.error && status.error.message) || "");
      default: return "";
    }
  }

  const shortModel = (m) => String(m || "").replace(/:latest$/, "");
  const modelLabel = () => App.i18n.pick("Model seç", "Choose model", "Modell wählen") + (status.state === "unknown" ? ": " + waitingText() : "");

  // Çapraz kontrol cevaptan sonra biter; aynı sohbetin başka kopyası kaydedilse de sonuç kaybolmasın
  const crossDone = new Map(), crossBusy = new Set();

  /* ---------------- Sohbet kaydı ---------------- */
  async function saveChat(chat) {
    chat.updatedAt = new Date().toISOString();
    chat.messages.forEach((m) => { if (crossDone.has(m.id)) m.cross = crossDone.get(m.id); });
    const clean = {
      ...chat,
      messages: chat.messages.map(({pending, stage, visionLive, memProgress, ...message}) =>
        pending ? {...message, interrupted:true} : message),
    };
    await App.db.put("chats", clean);
  }

  function newChat(firstText) {
    const title = (firstText || "").replace(/\s+/g, " ").trim();
    return {
      id: uid("chat"),
      title: title ? (title.length > 60 ? title.slice(0, 57) + "…" : title) : t("ai.photoChatTitle"),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };
  }

  // Explicit follow-ups are anchored to this chat and one completed answer only.
  let followUpDraft = null;
  const followT = (...parts) => App.i18n.pick(...parts);
  const followLabel = () => followT("Bu çözümü sor", "Ask about this solution", "Zu dieser Lösung fragen");
  const followHint = () => followT("Bu çözüm hakkında sor…", "Ask about this solution…", "Frage zu dieser Lösung…");
  const followPhoto = () => followT("Takip sorusu yalnızca metinle gönderilir. Fotoğraf eklemek için çözüm bağlamını kapat.", "Follow-ups are text only. Clear the solution context to attach a photo.", "Nachfragen sind nur als Text möglich. Entferne den Lösungskontext, um ein Foto anzuhängen.");
  const followMissing = () => followT("Çözüm bulunamadı. Lütfen başka bir yanıt seç.", "This solution is unavailable. Select another reply.", "Diese Lösung ist nicht verfügbar. Wähle eine andere Antwort.");
  const completedAnswer = msg => msg?.role === "assistant" && msg.text?.trim() && !msg.pending && !msg.error && !msg.stopped && !msg.interrupted;
  function followHistory(chat, answerId) {
    const rows = chat?.messages || [];
    const idx = rows.findIndex(m => m.id === answerId);
    const answer = rows[idx];
    if (!completedAnswer(answer) || rows[idx - 1]?.role !== "user") return null;
    let question = rows[idx - 1], limit = idx;
    while (question.followUpFor) {
      const previous = rows.findIndex((m, i) => i < limit && m.id === question.followUpFor);
      if (previous < 1 || rows[previous - 1]?.role !== "user") break;
      question = rows[previous - 1]; limit = previous;
    }
    const text = [question.text, question.transcription].filter(Boolean).join("\n\n").trim() ||
      followT("[Önceki soru fotoğraftı; fotoğraf yeniden gönderilmedi.]", "[The earlier question was a photo; the photo was not resent.]", "[Die frühere Frage war ein Foto; es wurde nicht erneut gesendet.]");
    return [{ role: "user", text: text.slice(0, 5000) }, { role: "assistant", text: answer.text.slice(0, 9000) }];
  }
  function updateFollowUp(form, focus = false) {
    const input = form.querySelector("#composerInput");
    const banner = form.querySelector(".composer__context");
    const selected = !!(followUpDraft && followUpDraft.chatId === mounted?.chatId);
    banner.hidden = !selected;
    input.placeholder = selected ? followHint() : input.dataset.placeholder;
    if (focus) input.focus({ preventScroll: true });
  }

  /* ---------------- HTML parçaları ---------------- */
  function composerHtml(placeholder) {
    const busyHere = live.controller && mounted && live.chatId === mounted.chatId;
    const selected = !!(followUpDraft && followUpDraft.chatId === mounted?.chatId);
    const label = (tr, en, de) => '<span class="composer__mobile-label">' + esc(App.i18n.pick(tr, en, de)) + "</span>";
    return (
      '<form class="composer" id="composer" autocomplete="off">' +
        '<div class="composer__context"' + (selected ? "" : " hidden") + '><span role="status"><strong>' + esc(followT("Seçili çözüm", "Selected solution", "Gewählte Lösung")) + '</strong><small>' + esc(followT("Soru ve yanıt metni kullanılır; fotoğraf gönderilmez.", "Uses the question and answer text, not the photo.", "Frage und Antwort werden als Text verwendet, ohne das Foto.")) + '</small></span><button type="button" class="icon-btn" data-act="clear-follow-up" aria-label="' + esc(followT("Çözüm bağlamını kaldır", "Clear solution context", "Lösungskontext entfernen")) + '">' + App.icon("close") + '</button></div>' +
        '<div class="composer__preview" id="imgPreview"' + (draft.image ? "" : " hidden") + ">" +
          (draft.image ? previewInner() : "") +
        "</div>" +
        '<div class="composer__row">' +
          '<textarea class="composer__input" id="composerInput" rows="1" placeholder="' + esc(selected ? followHint() : placeholder) + '" data-placeholder="' + esc(placeholder) + '" aria-label="' + esc(t("ai.inputLabel")) + '">' + esc(draft.text) + "</textarea>" +
          '<button class="icon-btn composer__options-toggle" type="button" data-act="options" aria-expanded="false" aria-controls="composerOptions">' +
            App.icon("settings") + '<span>' + esc(followT("Araçlar", "Tools", "Werkzeuge")) + '</span>' + App.icon("chevronD") + '</button>' +
          '<div class="composer__options" id="composerOptions">' +
          '<button class="icon-btn icon-btn--sm" type="button" data-act="attach" title="' + esc(t("ai.attach")) + '">' + App.icon("image") + label("Fotoğraf", "Photo", "Foto") + "</button>" +
          '<button class="icon-btn icon-btn--sm composer__voice" type="button" data-act="voice" title="' + esc(App.i18n.pick("Sesli öğretmen", "Voice teacher", "Sprachlehrer")) + '">' + App.icon("mic") + label("Sesli", "Voice", "Sprache") + "</button>" +
          '<button class="icon-btn icon-btn--sm composer__toggle" type="button" data-act="data" aria-pressed="' + useData + '" title="' + esc(useData ? t("ai.dataOn") : t("ai.dataOff")) + '">' + App.icon("database") + label("Veriler", "Data", "Daten") + "</button>" +
          '<button class="icon-btn icon-btn--sm composer__toggle composer__soc" type="button" data-act="socratic" aria-pressed="' + socratic + '" title="' + esc(socratic ? t("soc.on") : t("soc.off")) + '">' + App.icon("compass") + label("İpucu", "Hints", "Tipps") + "</button>" +
          '</div>' +
          '<button class="composer__model" type="button" data-act="model" data-ai-pill aria-label="' + esc(modelLabel()) + '" title="' + esc(statusText()) + '">' +
            '<span class="dot dot--' + dotClass() + '" data-ai-dot></span><span class="composer__model-name" data-ai-model>' + esc(modelText()) + "</span>" + App.icon("chevronD") + label("Model", "Model", "Modell") + "</button>" +
          (busyHere
            ? '<button class="icon-btn icon-btn--sm composer__send composer__stop" type="button" data-act="stop" title="' + esc(t("ai.stop")) + '">' + App.icon("stop") + "</button>"
            : '<button class="icon-btn icon-btn--sm composer__send" type="submit" title="' + esc(t("ai.send")) + '"' + (draft.text.trim() || draft.image ? "" : " disabled") + ">" + App.icon("send") + "</button>") +
        "</div>" +
        '<input type="file" accept="image/*" id="imgInput" hidden>' +
      "</form>"
    );
  }

  function previewInner() {
    return '<img src="' + draft.image.dataUrl + '" alt="">' +
      '<span class="composer__preview-meta">' + esc(t("ai.photoAttached")) + "<small>" + draft.image.width + "×" + draft.image.height + "</small></span>" +
      '<button class="icon-btn icon-btn--sm" type="button" data-act="unattach" title="' + esc(t("ai.removePhoto")) + '">' + App.icon("close") + "</button>" + (App.infoNotes ? App.infoNotes.html('photo') : '');
  }

  function heroHtml() {
    const name = App.prefs.get("userName", "");
    const first = name ? name.trim().split(/\s+/)[0] : "";
    const countdown = App.goals ? App.goals.countdownHtml() : "";
    const dailyNote = App.motivation ? '<p class="home-note">' + App.icon("quote") +
      "<span>" + esc(App.motivation.today().text) + "</span></p>" : "";
    return (
      '<div class="home">' +
        '<div class="home__brand" aria-hidden="true">' + App.icon("logo") + "</div>" +
        '<h1 class="home__title">' + (first ? "<b>" + esc(t("ai.hello", { name: first })) + "</b><br>" : "") + esc(t("ai.headline")) + "</h1>" +
        (App.goalHome && !App.goalHome.current() ? '<p class="home__lead">' + esc(App.i18n.pick("Soru sor, konu çalış, test çöz. YKS ve okul derslerin tek yerde.", "Ask, study, take quizzes. YKS and school lessons in one place.", "Fragen, lernen, Tests machen. YKS und Schulfächer an einem Ort.")) + "</p>" : "") +
        composerHtml(t("ai.placeholder")) +
        contextHtml() +
        '<p class="ai-notice" id="aiNotice" hidden></p>' +
        capabilityHtml() +
        (App.smartHome ? App.smartHome.html() : "") +
        (countdown || dailyNote ? '<div class="home__study-context">' + countdown + dailyNote + "</div>" : "") +
      "</div>"
    );
  }

  const STAGE_ICON = { routing: "sparkle", vision: "eye", memory: "search", answer: "sparkle", calc: "calc", web: "search" };

  function stageHtml(msg) {
    const secs = Math.max(0, Math.round((Date.now() - (msg.startedAt || Date.now())) / 1000));
    let label = t("ai.stage." + (msg.stage || "answer"));
    if (msg.stage === "memory" && msg.memProgress && msg.memProgress[1]) label = t("ai.stage.indexing", { i: msg.memProgress[0], n: msg.memProgress[1] });
    const model = (msg.models || []).filter((m) => m.role === msg.stage).map((m) => m.model)[0] || "";
    const key = (msg.stage || "answer") + "|" + model + "|" + (msg.memProgress || []).join(":");
    return '<div class="stage stage--orbit" role="status" aria-live="off" data-stage-key="' + esc(key) + '">' +
      '<span class="stage__visual" aria-hidden="true"><i class="stage__ring stage__ring--outer"></i><i class="stage__ring stage__ring--inner"></i><i class="stage__core"></i></span>' +
      '<span class="stage__content"><span class="stage__title">' + App.icon(STAGE_ICON[msg.stage] || "sparkle") +
      '<span class="stage__label">' + esc(label) + '</span></span>' +
      '<span class="stage__meta">' + (model ? '<code>' + esc(shortModel(model)) + '</code>' : '') +
      '<span class="stage__time" data-stage-seconds>' + esc(t("ai.seconds", { n: secs })) + '</span></span>' +
      '<span class="stage__track" aria-hidden="true"><i></i></span></span></div>';
  }

  function sourcesHtml(src) {
    if (!src) return "";
    const chk = src.check;
    const kindIcon = (k) => k === "exam" ? "chart" : k === "schedule" ? "calendar" : k === "note" ? "note" : k === "lesson" ? "book" : k === "quiz" ? "quiz" : k === "mistake" ? "bookmark" : k === "feynman" ? "mic" : "checkCircle";
    const tag = (App.i18n && App.i18n.pick ? App.i18n.pick("K","R") : (App.i18n.lang === "en" ? "R" : "K"));
    const items = (src.overview ? ['<li>' + App.icon("chart") + "<span>" + esc(t("ai.src.overview")) + "</span></li>"] : []).concat(src.hits.map((h, i) => {
      const used = chk && chk.used && chk.used[i];
      return '<li class="' + (used ? "is-used" : "") + '">' + App.icon(kindIcon(h.kind)) +
        '<span class="src-main"><span class="src-tag">' + tag + (i + 1) + "</span>" +
        '<a href="' + esc(h.link) + '">' + esc(h.label) + "</a>" +
        (used ? '<span class="src-used">' + esc((App.i18n && App.i18n.pick ? App.i18n.pick("kullanıldı","used") : (App.i18n.lang === "en" ? "used" : "kullanıldı"))) + "</span>" : "") +
        ((chk && chk.quotes && chk.quotes[i]) ? '<small class="src-snip src-quote">“' + esc(chk.quotes[i]) + '”</small>' : h.snippet ? '<small class="src-snip">' + esc(h.snippet) + "</small>" : "") + "</span>" +
        (Number.isFinite(h.score) ? '<span class="src-score" title="' + esc(t("ai.src.score")) + '">' + Math.round(h.score * 100) + "%</span>" : "") + "</li>";
    }));
    let badge = "";
    if (chk && App.cite) {
      const pct = chk.checked ? " · %" + Math.round(chk.ratio * 100) : "";
      const extra = chk.invalid ? " " + App.i18n.pick("(" + chk.invalid + " geçersiz kaynak etiketi temizlendi)", "(" + chk.invalid + " invalid citation removed)", "(" + chk.invalid + " ungültige Quellenangabe entfernt)") : "";
      badge = '<p class="src-check src-check--' + chk.status + '" title="' + esc(App.cite.help(chk.status)) + '">' +
        App.icon(chk.status === "good" ? "checkCircle" : chk.status === "partial" ? "info" : "eye") +
        "<b>" + esc(App.cite.label(chk.status)) + "</b>" +
        (chk.cited.length ? "<span>" + esc(((App.i18n && App.i18n.pick ? App.i18n.pick("kaynak: ","cited: ") : (App.i18n.lang === "en" ? "cited: " : "kaynak: "))) + chk.cited.map((n) => tag + n).join(", ")) + "</span>" : "") +
        "<span>" + esc(pct) + "</span>" + (extra ? "<small>" + esc(extra) + "</small>" : "") + "</p>";
    }
    return badge + '<details class="msg__details"><summary>' + App.icon("search") + esc(t("ai.src.title", { n: src.hits.length + (src.overview ? 1 : 0) })) + "</summary>" +
      (chk ? '<p class="hint src-help">' + esc(App.cite.help(chk.status)) + "</p>" : "") +
      '<ul class="src-list">' + items.join("") + "</ul></details>";
  }

  function errorHtml(err) {
    const engine = App.engine.engines[err.engine] || curEngine();
    const name = engine.name;
    let title, body = "", extra = "";
    switch (err.code) {
      case "file-origin": title = t("ai.err.fileTitle"); body = esc(t("ai.err.fileBody")); break;
      case "offline": title = t("ai.err.offlineTitle");
        body = esc(t(App.platform.mobile ? "ai.err.offlinePhone" : "ai.err.offlineBody", { url: (engine.config().url) || "" })); extra = settingsBtn("local"); break;
      case "device": title = t("ai.err.deviceTitle"); body = deviceBody(err); extra = settingsBtn("local"); break;
      case "token": title = t("ai.err.tokenTitle"); body = esc(t("ai.err.tokenBody")); extra = settingsBtn("local"); break;
      case "no-key": title = t("ai.st.nokey"); body = esc(t("ai.err.nokeyBody")); extra = settingsBtn("cloud"); break;
      case "auth": title = t("ai.err.authTitle", { name }); body = esc(t("ai.err.authBody")); extra = settingsBtn("cloud"); break;
      case "net": title = t("ai.err.netTitle"); body = esc(t("ai.err.netBody")); break;
      case "timeout": title=t("ai.err.timeoutTitle"); body=esc(t("ai.err.timeoutBody")); break;
      case "busy":
        title = t("ai.err.busyTitle", { name: /^nvidia-/.test(err.model || "") ? "NVIDIA" : name });
        body = esc(/^nvidia-/.test(err.model || "") ? followT(
          "NVIDIA modeli geçici olarak yanıt veremedi. Biraz sonra tekrar dene veya başka bir model seç.",
          "The NVIDIA model is temporarily unavailable. Try again later or choose another model.",
          "Das NVIDIA-Modell ist vorübergehend nicht verfügbar. Versuche es später erneut oder wähle ein anderes Modell."
        ) : t("ai.err.busyBody"));
        break;
      case "quota": title = t("ai.err.quotaTitle", { name });
        // KampüsAI sunucusu kendi açıklamasını (Türkçe, ne yapılacağıyla) gönderir
        body = engine.id === "server" && err.message ? esc(String(err.message).slice(0, 300))
          : esc(t("ai.err.quotaBody")) + (err.message ? '<br><small>' + esc(String(err.message).slice(0, 240)) + "</small>" : "");
        if (engine.id === "server" && App.engine.device && App.engine.device.bridge) extra = settingsBtn("local");
        break;
      case "blocked": title = t("ai.err.blockedTitle"); body = esc(t("ai.err.blockedBody")); break;
      case "model-missing":
        title = t("ai.err.modelTitle", { model: err.model || "" });
        if (engine.kind === "local") body = esc(t("ai.err.modelBody")) + ' <code class="cmd">ollama pull ' + esc(err.model || "") + "</code>";
        else { title = t("ai.err.cloudModelTitle", { model: err.model || "" }); body = esc(t("ai.err.cloudModelBody")); extra = settingsBtn("cloud"); }
        break;
      default: title = engine.kind === "local" ? t("ai.err.httpTitle") : t("ai.err.cloudHttpTitle", { name }); body = esc(err.message || "");
        if (/memory|bellek/i.test(err.message || "")) body += "<br>" + esc(t("ai.err.memoryHint"));
    }
    if (err.engine === "server" && /^nvidia-/i.test(err.model || "") &&
        ["auth", "busy", "http", "model-missing", "net", "quota", "timeout"].includes(err.code)) {
      extra = '<button class="btn btn--sm" type="button" data-act="retry-gemini">' +
        esc(App.i18n.pick("Gemini ile yeniden dene", "Retry with Gemini", "Mit Gemini erneut versuchen")) + "</button> " + extra;
    }
    extra += ' <a class="btn btn--sm" href="#/ai-baglanti">'+esc(App.i18n.pick("Bağlantı sorununu incele","Diagnose connection","Verbindung prüfen"))+'</a>';
    return '<div class="msg__error"><b>' + esc(title) + "</b><p>" + body + "</p>" +
      '<div class="msg__error-actions"><button class="btn btn--sm" type="button" data-act="retry">' + App.icon("refresh") + esc(t("ai.retry")) + "</button>" + extra + "</div></div>";
  }

  /** Uyarı yalnızca en son yanıtta gösterilsin */
  let latestAiId = null;
  const lastAssistant = (msg) => (latestAiId === null || latestAiId === msg.id ? msg : null);

  /** Denetim etiketi ve (açıksa) çapraz kontrol yan yana */
  function checksHtml(msg, auditTag) {
    const cross = App.crossCheck ? App.crossCheck.html(crossDone.get(msg.id) || msg.cross, crossBusy.has(msg.id)) : "";
    return cross ? '<div class="msg__checks">' + auditTag + cross + "</div>" : auditTag;
  }

  /** Yerel cevap gösterildikten sonra arka planda: isteğe bağlı çapraz kontrol (cross-check.js) */
  async function crossCheck(chat, userMsg, aiMsg) {
    if (!App.crossCheck?.ready() || aiMsg.engine !== "local" || aiMsg.socratic || !aiMsg.text || aiMsg.error || aiMsg.stopped || typeof userMsg.crossText !== "string") return;
    const paint = () => {
      const el = mounted?.chatId === chat.id && mounted.view.querySelector('.msg[data-mid="' + aiMsg.id + '"] .msg__body');
      if (!el) return;
      const tag = el.querySelector(".audit-tag"), box = el.querySelector(".msg__checks"), old = box && box.querySelector(".cross-check");
      const next = document.createElement("div");
      next.innerHTML = App.crossCheck.html(crossDone.get(aiMsg.id), crossBusy.has(aiMsg.id));
      const card = next.firstElementChild;
      if (!card) { if (box && tag) box.replaceWith(tag); else if (box) box.remove(); return; }
      if (old) old.replaceWith(card);
      else {
        const anchor = tag || el.querySelector(":scope > .md");
        if (!anchor) return;
        const host = document.createElement("div"); host.className = "msg__checks";
        anchor.after(host); if (tag) host.appendChild(tag); host.appendChild(card);
      }
      App.hydrateIcons(card);
    };
    crossBusy.add(aiMsg.id); paint();
    let record = null;
    try { record = await App.crossCheck.run({ question: userMsg.crossText, image: userMsg.image, answer: aiMsg.text, hidden: aiMsg.audit?.state === "hidden" }); }
    finally { crossBusy.delete(aiMsg.id); }
    if (record) {
      crossDone.set(aiMsg.id, record);
      // Bu sırada silinen sohbet geri gelmesin; aynı sohbette süren yanıt varsa onun kaydına eklenir
      const saved = live.chatId === chat.id ? live.chat : await App.db.get("chats", chat.id);
      if (saved && saved.messages.some((m) => m.id === aiMsg.id)) await saveChat(saved).catch(() => {});
    }
    paint();
  }

  function assistantHtml(msg) {
    const parts = [];
    if (msg.transcription || msg.visionLive) {
      parts.push('<details class="msg__details msg__ocr"' + (msg.pending && msg.stage === "vision" ? " open" : "") + "><summary>" + App.icon("eye") +
        esc(t("ai.readFromPhoto")) + "</summary><div class=\"md\">" + App.markdown.render(msg.transcription || msg.visionLive) + "</div></details>");
    }
    (msg.warnings || []).forEach((w) => parts.push('<p class="msg__warn">' + App.icon(w.code === "fallback" ? "refresh" : "search") + esc(t("ai.warn." + w.code, { model: w.model })) + "</p>"));
    const auditTag = !msg.pending && !msg.error && !msg.stopped && App.auditLabel ? App.auditLabel.html(msg.audit, { socratic: msg.socratic }) : "";
    // Etiket gösterilince metnin sonundaki "Denetim: n kapsam içi kontrol" satırı ikinci kez yazılmaz.
    const shown = auditTag ? App.auditLabel.withoutNote(msg.text) : msg.text;
    if (msg.text) parts.push('<div class="md">' + (App.cite ? App.cite.decorate(App.markdown.render(shown), msg.sources) : App.markdown.render(shown)) + "</div>" + checksHtml(msg, auditTag));
    else if (msg.pending && drafts.get(msg)) parts.push('<div class="msg__draft" aria-busy="true"><p class="msg__draft-note">' + App.icon("checkCircle") +
      esc(App.i18n.pick("Yanıt yazılıyor; bilimsel denetimden sonra kesinleşecek.", "Writing the answer; it is finalised after the scientific check.", "Die Antwort wird geschrieben; nach der wissenschaftlichen Prüfung wird sie endgültig.")) +
      '</p><div class="md">' + App.markdown.render(drafts.get(msg)) + "</div></div>");
    if (msg.pending) parts.push(stageHtml(msg));
    if (msg.stopped) parts.push('<p class="msg__note">' + esc(t("ai.stopped")) + "</p>");
    if (msg.interrupted && !msg.pending && !msg.error) {
      parts.push('<div class="msg__error"><p>' + esc(t("ai.interrupted")) + '</p><button class="btn btn--sm" type="button" data-act="retry">' + App.icon("refresh") + esc(t("ai.retry")) + "</button></div>");
    }
    if (msg.error) parts.push(errorHtml(msg.error));
    if (!msg.pending && !msg.error && !msg.interrupted) {
      if (msg.socratic && msg.text && msg.id === latestAiId) {
        parts.push('<div class="soc-actions">' + App.icon("compass") + '<span class="hint">' + esc(t("soc.label")) + "</span>" +
          '<button class="btn btn--sm" type="button" data-prompt="' + esc(t("soc.hintMsg")) + '">' + App.icon("lightbulb") + esc(t("soc.hint")) + "</button>" +
          '<button class="btn btn--sm btn--ghost" type="button" data-prompt="' + esc(t("soc.solveMsg")) + '">' + App.icon("eye") + esc(t("soc.solve")) + "</button></div>");
      }
      parts.push(sourcesHtml(msg.sources));
      if (msg.text && msg === lastAssistant(msg) && App.infoNotes) parts.push(App.infoNotes.html('answer'));
      if (msg.gpu && msg.gpu.ratio < 0.98 && msg === lastAssistant(msg)) {
        parts.push('<div class="msg__warn msg__gpu">' + App.icon("search") + "<span>" + esc(t("ai.gpuPartial", { pct: Math.round(msg.gpu.ratio * 100), model: shortModel(msg.gpu.model) })) +
          ' <button class="btn btn--sm" type="button" data-act="reload-model" data-mid="' + esc(msg.id) + '" data-model="' + esc(msg.gpu.model) + '">' + App.icon("refresh") + esc(t("ai.gpuReload")) + "</button></span></div>");
      }
      const chain = (msg.models || []).map((m) => '<span class="chip-model" title="' + esc(t("ai.role." + m.role)) + '">' + App.icon(STAGE_ICON[m.role]) + esc(shortModel(m.model)) + "</span>").join("");
      const speed = msg.stats && msg.stats.evalMs ? t("ai.speed", { n: Math.round(msg.stats.evalCount / (msg.stats.evalMs / 1000)) }) : "";
      const elapsedText = ms => {
        const seconds = Math.max(0, Number(ms) || 0) / 1000;
        const number = typeof Intl !== "undefined" && Intl.NumberFormat
          ? new Intl.NumberFormat(App.i18n.lang || "tr", { maximumFractionDigits: 1 }).format(seconds)
          : seconds.toFixed(1);
        return t("ai.seconds", { n: number });
      };
      const timing = [];
      if (Number.isFinite(msg.firstTokenMs)) timing.push(App.i18n.pick("İlk görünen metin", "First visible text", "Erster sichtbarer Text") + ": " + elapsedText(msg.firstTokenMs));
      if (msg.durationMs) timing.push(App.i18n.pick("Toplam", "Total", "Gesamt") + ": " + elapsedText(msg.durationMs));
      // Güven göstergesi (v1.42): kaynak, hesap doğrulaması, fotoğraf okuma ve çekincelere göre açıklanabilir puan
      if (msg.text && App.confidence) parts.push(App.confidence.aiBadgeHtml(msg));
      parts.push('<div class="msg__foot">' + chain +
        (timing.length ? '<span class="msg__meta">' + esc(timing.join(" · ")) + (speed ? " · " + esc(speed) : "") + "</span>" : "") +
        (completedAnswer(msg) ? '<button class="btn btn--sm composer-follow-up" type="button" data-act="follow-up" data-mid="' + esc(msg.id) + '">' + App.icon("chat") + esc(followLabel()) + "</button>" : "") +
        (msg.text ? '<button class="icon-btn icon-btn--sm" type="button" data-act="copy" data-mid="' + esc(msg.id) + '" title="' + esc(t("ai.copy")) + '">' + App.icon("copy") + "</button>" : "") +
        (msg.text && App.speech.ttsAvailable() ? '<button class="icon-btn icon-btn--sm" type="button" data-listen aria-pressed="false" title="' + esc(t("a11y.listenTitle")) + '">' + App.icon("volume") + "</button>" : "") +
        (msg.text ? '<button class="icon-btn icon-btn--sm" type="button" data-act="to-mistakes" data-mid="' + esc(msg.id) + '" title="' + esc(t("mis.addFromChat")) + '">' + App.icon("bookmark") + "</button>" : "") +
        (msg.text ? '<button class="icon-btn icon-btn--sm" type="button" data-act="similar" data-mid="' + esc(msg.id) + '" title="' + esc(t("sim.fromChat")) + '">' + App.icon("layers") + "</button>" : "") +
        (msg.text && App.feedback ? App.feedback.chatButtonsHtml(msg) : "") +
        "</div>");
    }
    return '<div class="msg__avatar">' + App.icon("logo") + '</div><div class="msg__body">' + parts.join("") + "</div>";
  }

  function messageHtml(msg) {
    if (msg.role === "user") {
      return '<div class="msg msg--user" data-mid="' + esc(msg.id) + '"><div class="msg__bubble">' +
        (msg.image ? '<button type="button" class="msg__img" data-act="zoom" data-mid="' + esc(msg.id) + '"><img src="' + msg.image + '" alt="' + esc(t("ai.photo")) + '"></button>' : "") +
        (msg.text ? '<div class="msg__text">' + esc(msg.text) + "</div>" : "") +
        (App.experimentQuestion?.match(msg.text) ? '<button class="btn btn--sm experiment-question-action" type="button" data-act="experiment" data-mid="' + esc(msg.id) + '">' + esc(App.i18n.pick("Bu soruyu deneyle incele","Explore this question in a lab","Diese Frage im Labor untersuchen")) + '</button>' : "") + "</div></div>";
    }
    return '<div class="msg msg--ai" data-mid="' + esc(msg.id) + '">' + assistantHtml(msg) + "</div>";
  }

  function chatHtml(chat, first) {
    latestAiId = null;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      if (chat.messages[i].role === "assistant") { latestAiId = chat.messages[i].id; break; }
    }
    const earlier = App.i18n.pick("Önceki mesajları göster", "Show earlier messages", "Frühere Nachrichten anzeigen");
    return (
      '<div class="chat">' +
        '<div class="chat__log" id="chatLog">' +
          (first ? '<button type="button" class="btn chat__earlier" data-act="earlier">' + esc(earlier) + '</button>' : '') +
          chat.messages.slice(first).map(messageHtml).join("") + "</div>" +
        '<div class="chat__bottom">' + composerHtml(t("ai.placeholderChat")) + contextHtml() +
          '<p class="ai-notice" id="aiNotice" hidden></p>' +
        "</div>" +
      "</div>"
    );
  }

  /* ---------------- Ekran ---------------- */
  function renderHome(view) {
    followUpDraft = null;
    mounted = { view, chatId: null };
    document.getElementById("main").classList.add("is-home");
    view.innerHTML = heroHtml();
    if (App.aiFavorites) App.aiFavorites.mount(view.querySelector('[data-ai-favs]'));
    App.hydrateIcons(view);
    bind(view, null);
    paintStatus();
    if (status.state !== "ok" && status.state !== "partial") refreshStatus();
  }

  // Code blocks stay readable on narrow screens and can be copied independently.
  function decorateCodeBlocks(host) {
    if (!host) return;
    host.querySelectorAll("pre.md-code").forEach(pre => {
      if (pre.querySelector("[data-copy-code]")) return;
      const b=document.createElement("button");
      b.type="button";b.className="v159-code-copy";b.dataset.copyCode="";
      b.setAttribute("aria-label", (App.i18n && App.i18n.pick ? App.i18n.pick("Kodu kopyala","Copy code") : (App.i18n.lang==="en"?"Copy code":"Kodu kopyala")));
      b.textContent=(App.i18n && App.i18n.pick ? App.i18n.pick("Kopyala","Copy") : (App.i18n.lang==="en"?"Copy":"Kopyala"));
      pre.appendChild(b);
    });
  }

  async function renderChat(view, chatId) {
    const chat = live.chatId === chatId && live.chat ? live.chat : await App.db.get("chats", chatId);
    const route = App.router.current();
    if (route.name !== "sohbet" || route.params[0] !== chatId) return;
    if (!chat) { App.ui.toast(t("ai.chatNotFound"), "error"); App.router.go(""); return; }
    if (followUpDraft?.chatId !== chatId) followUpDraft = null;
    mounted = { view, chatId, first: Math.max(0, chat.messages.length - CHAT_PAGE_SIZE) };
    document.getElementById("main").classList.remove("is-home");
    App.setTitle(chat.title);
    App.router.syncNav();
    view.innerHTML = chatHtml(chat, mounted.first);
    decorateCodeBlocks(view);
    App.hydrateIcons(view);
    bind(view, chat);
    paintStatus();
    scrollToEnd(view, true);
  }

  function scrollToEnd(view, force) {
    const nearBottom = view.scrollHeight - view.scrollTop - view.clientHeight < 160;
    if (force || nearBottom) view.scrollTop = view.scrollHeight;
  }

  let paintQueued = false;
  let lastPaintAt = 0;
  function updateStageTime(el) {
    const counter = el?.querySelector("[data-stage-seconds]");
    if (counter && live.msg) {
      const secs = Math.max(0, Math.round((Date.now() - (live.msg.startedAt || Date.now())) / 1000));
      counter.textContent = t("ai.seconds", { n: secs });
    }
  }
  /* A running timer only changes text; do NOT destroy the animation every second.
     On mobile, batch streamed Markdown updates to avoid WebView frame drops. */
  function paintLive(changed = true) {
    if (!changed) {
      if (mounted?.chatId === live.chatId) {
        updateStageTime(mounted.view.querySelector('.msg[data-mid="' + live.msg?.id + '"]'));
      }
      return;
    }
    if (paintQueued) return;
    paintQueued = true;
    const renderedChars = (live.msg?.text?.length || 0) + (live.msg?.visionLive?.length || 0);
    const baseInterval = App.performance?.isLite?.() ? 160 : 80;
    const interval = renderedChars > 3200 ? Math.max(baseInterval, 120) : baseInterval;
    const delay = Math.max(0, interval - (performance.now() - lastPaintAt));
    const expected = live.msg;
    setTimeout(() => requestAnimationFrame(() => {
      paintQueued = false;
      lastPaintAt = performance.now();
      if (!mounted || !live.msg || live.msg !== expected || mounted.chatId !== live.chatId || document.hidden) return;
      const el = mounted.view.querySelector('.msg[data-mid="' + live.msg.id + '"]');
      if (!el) return;
      const stick = mounted.view.scrollHeight - mounted.view.scrollTop - mounted.view.clientHeight < 160;
      const existingStage = el.querySelector(".stage--orbit");
      if (existingStage) existingStage.remove();
      el.innerHTML = assistantHtml(live.msg);
      decorateCodeBlocks(el);
      const freshStage = el.querySelector(".stage--orbit");
      if (existingStage && freshStage && existingStage.dataset.stageKey === freshStage.dataset.stageKey) {
        freshStage.replaceWith(existingStage); // continuous animation: no restart per token
        updateStageTime(existingStage);
      }
      if (stick) mounted.view.scrollTop = mounted.view.scrollHeight;
    }), delay);
  }

  function repaintComposerButton() {
    if (!mounted || !mounted.view) return;
    const form = mounted.view.querySelector("#composer");
    if (!form) return;
    const input = form.querySelector("#composerInput");
    draft.text = input ? input.value : draft.text;
    const fresh = document.createElement("div");
    fresh.innerHTML = composerHtml(input?.dataset.placeholder || "");
    form.replaceWith(fresh.firstChild);
    bind(mounted.view, null, true);
  }

  /* ---------------- Gönder ---------------- */
  async function send(view, chat) {
    if (live.controller) { App.ui.toast(t("ai.busy")); return; }
    const text = draft.text.trim();
    const image = draft.image;
    if (!text && !image) return;
    const anchor = followUpDraft?.chatId === chat?.id ? followUpDraft : null;
    const context = anchor ? followHistory(chat, anchor.answerId) : null;
    if (anchor && image) { App.ui.toast(followPhoto()); return; }
    if (anchor && !context) { App.ui.toast(followMissing()); return; }
    const contribution = anchor ? null : draft.sourceQuestion === undefined
      ? { text: toolPrefix && text.startsWith(toolPrefix) ? text.slice(toolPrefix.length).trim() : text, image: image?.dataUrl }
      : draft.sourceQuestion;

    if (!chat) {
      chat = newChat(text);
      history.replaceState(null, "", "#/sohbet/" + chat.id);
    }
    const history_ = context || chat.messages.slice();
    const userMsg = { id: uid("m"), role: "user", text, image: image ? image.dataUrl : null, at: new Date().toISOString() };
    const aiMsg = { id: uid("m"), role: "assistant", text: "", pending: true, models: [], startedAt: Date.now(), socratic };
    if (anchor) userMsg.followUpFor = anchor.answerId;
    // Çapraz kontrol açıksa yalnız sorunun kendisi ayrılır (hazır istemler ve takip soruları katılmaz)
    const crossText = anchor ? null : draft.crossText ?? (contribution ? contribution.text || "" : null);
    if (crossText !== null && App.crossCheck?.enabled()) userMsg.crossText = crossText;
    chat.messages.push(userMsg, aiMsg);
    followUpDraft = null;
    if (contribution) App.trainingContributions?.capture(contribution);
    latestAiId = aiMsg.id;
    draft = { image: null, text: "" };
    toolPrefix = "";
    App.prefs.set("aiDraftPrivate", "");
    await start(chat, userMsg, aiMsg, history_, image);
  }

  async function start(chat, userMsg, aiMsg, history_, image) {
    aiMsg.stage = App.ai.greetingReply(userMsg.text, userMsg.image) || App.ai.sessionSelection(chat) ||
      App.ai.quickCalculation({ text: userMsg.text, image: userMsg.image, socratic: aiMsg.socratic }) ? "answer" : "routing";
    live.chatId = chat.id; live.chat = chat; live.msg = aiMsg;
    live.controller = new AbortController();
    live.lastSave = 0;
    live.timer = setInterval(() => paintLive(false), 1000);
    saveChat(chat).catch(() => {});
    if (mounted && (mounted.chatId === chat.id || !mounted.chatId)) await renderChat(mounted.view, chat.id);

    const throttledSave = () => {
      if (Date.now() - live.lastSave > SAVE_EVERY_MS) { live.lastSave = Date.now(); saveChat(chat).catch(() => {}); }
    };

    try {
      const res = await App.ai.run({
        session: chat,
        text: userMsg.text,
        image: image || (userMsg.image ? { base64: userMsg.image.split(",")[1] } : null),
        history: history_,
        useData: !userMsg.followUpFor && useData,
        followUp: !!userMsg.followUpFor,
        socratic: !!aiMsg.socratic,
        signal: live.controller.signal,
        on: {
          engine: (engine) => { aiMsg.engine = engine.id; },
          stage: (name, model) => {
            aiMsg.stage = name;
            const cur = aiMsg.models.find((m) => m.role === name);
            if (!cur) aiMsg.models.push({ role: name, model }); else cur.model = model;
            paintLive();
          },
          visionDelta: (full) => {
            aiMsg.visionLive = full;
            if (String(full || "").trim() && !Number.isFinite(aiMsg.firstTokenMs)) aiMsg.firstTokenMs = Date.now() - aiMsg.startedAt;
            paintLive();
          },
          transcription: (txt) => {
            aiMsg.transcription = txt; userMsg.transcription = txt;
            if (String(txt || "").trim() && !Number.isFinite(aiMsg.firstTokenMs)) aiMsg.firstTokenMs = Date.now() - aiMsg.startedAt;
            paintLive(); throttledSave();
          },
          memoryProgress: (i, n) => { aiMsg.memProgress = [i, n]; paintLive(); },
          sources: (s) => { aiMsg.sources = s; paintLive(); },
          warning: (w) => { (aiMsg.warnings = aiMsg.warnings || []).push(w); paintLive(); },
          draft: (full) => {
            if (full) drafts.set(aiMsg, full); else drafts.delete(aiMsg);
            if (String(full || "").trim() && !Number.isFinite(aiMsg.firstTokenMs)) aiMsg.firstTokenMs = Date.now() - aiMsg.startedAt;
            paintLive();
          },
          delta: (full) => {
            drafts.delete(aiMsg);
            aiMsg.text = full;
            if (String(full || "").trim() && !Number.isFinite(aiMsg.firstTokenMs)) aiMsg.firstTokenMs = Date.now() - aiMsg.startedAt;
            paintLive(); throttledSave();
          }
        }
      });
      drafts.delete(aiMsg);
      aiMsg.text = res.text;
      aiMsg.sources = res.sources;
      aiMsg.stats = res.stats;
      aiMsg.models = res.models;
      aiMsg.engine = res.engine;
      aiMsg.gpu = res.gpu || null;
      aiMsg.audit = App.auditLabel?.compact(res.audit) || null;
      if (res.warnings && res.warnings.length) aiMsg.warnings = res.warnings;
      if (res.engine !== "calculator" && res.engine !== "local-reply" &&
        (status.state !== "ok" || (status.engine && status.engine.id !== res.engine))) refreshStatus();
    } catch (e) {
      drafts.delete(aiMsg);
      if (e && e.code === "aborted") aiMsg.stopped = true;
      else {
        aiMsg.error = { code: (e && e.code) || "http", model: e && e.model, message: (e && e.message) || String(e), engine: aiMsg.engine };
        if (e && e.code !== "http") { App.engine.invalidate(false); refreshStatus(); }
      }
      if (e && e.partial && !aiMsg.text) aiMsg.text = e.partial;
    }
    aiMsg.pending = false;
    aiMsg.durationMs = Date.now() - aiMsg.startedAt;
    clearInterval(live.timer);
    live.controller = null; live.msg = null; live.chat = null; live.chatId = null;
    saveChat(chat).catch(() => App.ui.toast(App.i18n.pick("Sohbet kaydedilemedi.", "The chat could not be saved.", "Der Chat konnte nicht gespeichert werden."), "error"));
    if (mounted && mounted.chatId === chat.id) {
      const el = mounted.view.querySelector('.msg[data-mid="' + aiMsg.id + '"]');
      if (el) { el.innerHTML = assistantHtml(aiMsg); decorateCodeBlocks(el); App.hydrateIcons(el); }
      repaintComposerButton();
    }
    crossCheck(chat, userMsg, aiMsg).catch(() => {});
  }

  async function retry(chat, alternateProvider) {
    if (live.controller) { App.ui.toast(t("ai.busy")); return; }
    // "Tekrar dene": cihazdaki yapay zekâ az önce açılamadıysa beklemeden yeniden başlatılsın
    if (App.engine.device && App.engine.device.allowRetry) App.engine.device.allowRetry();
    // Son kullanıcı mesajını ve başarısız yanıtı bul
    let i = chat.messages.length - 1;
    while (i >= 0 && chat.messages[i].role !== "assistant") i--;
    const userIdx = i - 1;
    if (userIdx < 0 || chat.messages[userIdx].role !== "user") return;
    const userMsg = chat.messages[userIdx];
    const history_ = userMsg.followUpFor ? followHistory(chat, userMsg.followUpFor) : chat.messages.slice(0, userIdx);
    if (!history_) { App.ui.toast(followMissing()); return; }
    const restoreModel = alternateProvider === "gemini";
    const previousModel = restoreModel ? App.prefs.get("srvModel") : null;
    if (restoreModel) {
      App.prefs.set("srvModel", null);
      App.engine.invalidate();
      App.ui.toast(App.i18n.pick("Gemini ile yeniden deneniyor; NVIDIA tercihin korunacak.", "Retrying with Gemini; your NVIDIA preference will be kept.", "Erneuter Versuch mit Gemini; deine NVIDIA-Auswahl bleibt erhalten."));
    }
    chat.messages.splice(i, 1);
    const aiMsg = { id: uid("m"), role: "assistant", text: "", pending: true, stage: userMsg.image ? "vision" : useData ? "memory" : "answer", models: [], startedAt: Date.now(), socratic };
    chat.messages.push(aiMsg);
    latestAiId = aiMsg.id;
    try { await start(chat, userMsg, aiMsg, history_, null); }
    finally {
      if (restoreModel) {
        App.prefs.set("srvModel", previousModel);
        App.engine.invalidate();
      }
    }
  }

  /* ---------------- Olaylar ---------------- */
  async function attachFile(file, view) {
    if (followUpDraft && followUpDraft.chatId === mounted?.chatId) { App.ui.toast(followPhoto()); return; }
    try {
      draft.image = await App.vision.prepare(file);
    } catch (e) {
      App.ui.toast(t("ai.photoError"), "error");
      return;
    }
    const prev = view.querySelector("#imgPreview");
    if (prev) { prev.innerHTML = previewInner(); prev.hidden = false; App.hydrateIcons(prev); }
    const sendBtn = view.querySelector(".composer__send:not(.composer__stop)");
    if (sendBtn) sendBtn.disabled = false;
    const input = view.querySelector("#composerInput");
    if (input) input.focus();
  }

  function bind(view, chat, composerOnly) {
    const form = view.querySelector("#composer");
    const input = view.querySelector("#composerInput");
    const fileInput = view.querySelector("#imgInput");

    const grow = () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 180) + "px";
      draft.text = input.value;
      if (draft.sourceQuestion === undefined && draft.text.length < 12000) {
        const typed = toolPrefix && draft.text.startsWith(toolPrefix) ? draft.text.slice(toolPrefix.length) : draft.text;
        App.prefs.set("aiDraftPrivate", typed);
      }
      const sendBtn = form.querySelector(".composer__send:not(.composer__stop)");
      if (sendBtn) sendBtn.disabled = !(input.value.trim() || draft.image);
    };
    input.addEventListener("input", grow);
    if (input.value) grow();
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
    });
    input.addEventListener("paste", (e) => {
      const item = Array.from((e.clipboardData && e.clipboardData.items) || []).find((it) => it.type.indexOf("image/") === 0);
      if (item) { e.preventDefault(); attachFile(item.getAsFile(), view); }
    });
    fileInput.addEventListener("change", () => { if (fileInput.files[0]) attachFile(fileInput.files[0], view); fileInput.value = ""; });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      draft.text = input.value;
      const currentChat = chat || (mounted && mounted.chatId ? await App.db.get("chats", mounted.chatId) : null);
      send(view, currentChat);
    });

    const options = form.querySelector(".composer__options-toggle");
    const setOptions = (open) => options.setAttribute("aria-expanded", String(open));
    form.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && options.getAttribute("aria-expanded") === "true") {
        e.stopPropagation();
        setOptions(false);
        options.focus();
      }
    });
    form.addEventListener("click", (e) => {
      const act = e.target.closest("[data-act]");
      if (!act) return;
      const a = act.dataset.act;
      if ((a === "data" || a === "socratic") && options.getAttribute("aria-expanded") === "true") {
        act.focus({ preventScroll: true });
      }
      if (a === "options") {
        setOptions(options.getAttribute("aria-expanded") !== "true");
        options.focus({ preventScroll: true });
      }
      else if (a === "clear-follow-up") { followUpDraft = null; updateFollowUp(form, true); }
      else if (a === "attach") {
        if (followUpDraft && followUpDraft.chatId === mounted?.chatId) App.ui.toast(followPhoto());
        else fileInput.click();
      }
      else if (a === "voice") { if (App.voice) App.voice.open(); }
      else if (a === "unattach") { draft.image = null; const p = view.querySelector("#imgPreview"); p.hidden = true; p.innerHTML = ""; grow(); }
      else if (a === "data") {
        useData = !useData;
        App.prefs.set("aiUseData", useData);
        act.setAttribute("aria-pressed", useData);
        act.title = useData ? t("ai.dataOn") : t("ai.dataOff");
        paintContext();
        App.ui.toast(useData ? t("ai.dataOn") : t("ai.dataOff"));
      } else if (a === "socratic") {
        socratic = !socratic;
        App.prefs.set("aiSocratic", socratic);
        view.querySelectorAll('[data-act="socratic"]').forEach((b) => { b.setAttribute("aria-pressed", socratic); b.title = socratic ? t("soc.on") : t("soc.off"); });
        paintContext();
        App.ui.toast(socratic ? t("soc.toastOn") : t("soc.toastOff"));
      } else if (a === "model") { setOptions(false); App.modules.aiSettings.open(); }
      else if (a === "stop") { if (live.controller) live.controller.abort(); }
    });

    if (composerOnly) return;

    // Sohbet alanındaki düğmeler (kopyala, yeniden dene, fotoğrafı büyüt)
    view.onclick = async (e) => {
      const codeButton=e.target.closest("[data-copy-code]");
      if(codeButton) {
        try {
          await navigator.clipboard.writeText(codeButton.closest("pre")?.querySelector("code")?.textContent||"");
          App.ui.toast((App.i18n && App.i18n.pick ? App.i18n.pick("Kod kopyalandı","Code copied") : (App.i18n.lang==="en"?"Code copied":"Kod kopyalandı")));
        }catch(err){App.ui.toast((App.i18n && App.i18n.pick ? App.i18n.pick("Kopyalanamadı","Could not copy") : (App.i18n.lang==="en"?"Could not copy":"Kopyalanamadı")),"error");}
        return;
      }
      const prompt = e.target.closest("[data-prompt]");
      if (prompt) {
        // Yanıt bitince yazı kutusu yeniden çiziliyor: her zaman güncel öğeleri kullan
        const f = view.querySelector("#composer"), inp = view.querySelector("#composerInput");
        draft.text = prompt.dataset.prompt;
        if (inp) { inp.value = draft.text; inp.dispatchEvent(new Event("input")); }
        if (f) f.requestSubmit();
        return;
      }
      const act = e.target.closest("[data-act]");
      if (!act || act.closest("#composer")) return;           // biçimin kendi düğmeleri yukarıda işleniyor
      const a = act.dataset.act;
      // Dosya seçici, tıklamayla aynı anda açılmalı (araya bekleme girerse tarayıcı engeller)
      if (a === "attach") { fileInput.click(); return; }
      const c = chat || (mounted && mounted.chatId ? (live.chatId === mounted.chatId ? live.chat : await App.db.get("chats", mounted.chatId)) : null);
      if (!c) return;
      if (a === "experiment") {
        const match = App.experimentQuestion.match(c.messages.find(m => m.id === act.dataset.mid && m.role === 'user')?.text);
        if (match) App.experimentQuestion.go(match);
        return;
      }
      if (a === "earlier" && mounted?.chatId === c.id) {
        const first = Math.max(0, mounted.first - CHAT_PAGE_SIZE);
        const height = view.scrollHeight;
        const top = view.scrollTop;
        act.insertAdjacentHTML("afterend", c.messages.slice(first, mounted.first).map(messageHtml).join(""));
        mounted.first = first;
        if (!first) act.remove();
        decorateCodeBlocks(view);
        App.hydrateIcons(view);
        view.scrollTop = top + view.scrollHeight - height;
        return;
      }
      const msg = c.messages.find((m) => m.id === act.dataset.mid);
      if (a === "follow-up" && msg) {
        if (live.controller) { App.ui.toast(t("ai.busy")); return; }
        if (draft.image) { App.ui.toast(followT("Önce taslaktaki fotoğrafı kaldır, sonra bu çözümü seç.", "Remove the draft photo before selecting this solution.", "Entferne das Foto aus dem Entwurf, bevor du diese Lösung auswählst.")); return; }
        if (!followHistory(c, msg.id)) { App.ui.toast(followMissing()); return; }
        followUpDraft = { chatId: c.id, answerId: msg.id };
        const currentForm = view.querySelector("#composer");
        if (currentForm) { updateFollowUp(currentForm, true); scrollToEnd(view, true); }
      } else if (a === "copy" && msg) {
        try { await navigator.clipboard.writeText(App.cite ? App.cite.strip(msg.text) : msg.text); App.ui.toast(t("ai.copied")); }
        catch (err) { App.ui.toast(t("ai.copyFailed"), "error"); }
      } else if (a === "to-mistakes" && msg) {
        const idx = c.messages.indexOf(msg);
        const u = c.messages.slice(0, idx).reverse().find((m) => m.role === "user");
        const q = [u && u.text, u && u.transcription].filter(Boolean).join("\n\n");
        await App.mistakes.add({ source: "chat", label: c.title || t("mis.src.chat"), q, image: (u && u.image) || null, explain: msg.text, nextAt: new Date().toISOString() });
        App.ui.toast(t("mis.added"));
      } else if (a === "similar" && msg) {
        const idx = c.messages.indexOf(msg);
        const u = c.messages.slice(0, idx).reverse().find((m) => m.role === "user");
        const q = [u && u.text, u && u.transcription].filter(Boolean).join("\n\n");
        if (!q && !(u && u.image)) return;
        App.similar.open({ q, image: (u && u.image) || null, explain: msg.text, label: c.title || "" });
      } else if ((a === "fb-up" || a === "fb-down") && msg && App.feedback) {
        if (await App.feedback.onChat(a, c, msg)) {
          await saveChat(c);
          const box = act.closest(".fb-btns");
          if (box) { box.outerHTML = App.feedback.chatButtonsHtml(msg); }
        }
      } else if (a === "retry-gemini") retry(c, "gemini");
      else if (a === "retry") retry(c);
      else if (a === "reload-model") {
        act.disabled = true;
        try { await App.ollama.unload(act.dataset.model); App.ui.toast(t("ai.gpuReloaded")); act.closest(".msg__gpu").remove(); if (msg) { msg.gpu = null; saveChat(c); } }
        catch (err) { App.ui.toast(t("ai.err.offlineTitle"), "error"); act.disabled = false; }
      }
      else if (a === "zoom" && msg && msg.image) {
        App.ui.modal({ title: t("ai.photo"), body: '<img class="zoom-img" src="' + msg.image + '" alt="">' });
      }
    };

    // Fotoğrafı sürükle-bırak
    view.ondragover = (e) => { if (Array.from(e.dataTransfer.types || []).includes("Files")) { e.preventDefault(); form.classList.add("is-drop"); } };
    view.ondragleave = (e) => { if (!view.contains(e.relatedTarget)) form.classList.remove("is-drop"); };
    view.ondrop = (e) => {
      const f = Array.from(e.dataTransfer.files || []).find((x) => /^image\//.test(x.type));
      form.classList.remove("is-drop");
      if (f) { e.preventDefault(); attachFile(f, view); }
    };
  }

  function cleanup(view) {
    return () => { view.onclick = null; view.ondragover = null; view.ondragleave = null; view.ondrop = null; mounted = null; };
  }

  /* ---------------- Sohbet listesi (kenar çubuğu) ---------------- */
  async function listChats() {
    const all = await App.db.getAll("chats");
    return all.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  }

  async function deleteChat(id) {
    if (!(await App.ui.confirm(t("ai.deleteConfirm"), t("delete"), true))) return;
    if (live.chatId === id && live.controller) live.controller.abort();
    await App.db.remove("chats", id);
    const r = App.router.current();
    if (r.name === "sohbet" && r.params[0] === id) App.router.go("");
    App.ui.toast(t("ai.deleted"));
  }

  /* ---------------- Rotalar ---------------- */
  App.router.register("sohbet", async (view, params) => {
    if (!params || !params[0]) { App.router.go(""); return; }   // kimliksiz #/sohbet → asistan ana ekranı
    await renderChat(view, params[0]);
    return cleanup(view);
  });

  function render(view) {
    renderHome(view);
    if (autoSend) {
      autoSend = false;
      const form = view.querySelector("#composer");
      if (form) setTimeout(() => form.requestSubmit(), 60);
    }
    return cleanup(view);
  }

  /** Başka sayfadan (ör. yanlış defteri) hazır bir soruyla yeni sohbet başlat */
  let autoSend = false;
  function startWith(text, imageDataUrl, sourceQuestion = null, crossText = null) {
    if (live.controller) { App.ui.toast(t("ai.busy")); return; }
    draft = { text: text || "", sourceQuestion, crossText, image: imageDataUrl ? { dataUrl: imageDataUrl, base64: String(imageDataUrl).split(",")[1], width: 0, height: 0 } : null };
    autoSend = true;
    if (location.hash === "#/" || location.hash === "") App.router.refresh(); else App.router.go("");
  }

  function reset() { if (!live.controller) { draft = { image: null, text: "" }; toolPrefix = ""; followUpDraft = null; } }

  let toolPrefix = "";
  function prepareTool(text, coach) {
    if (live.controller) { App.ui.toast(t("ai.busy")); return; }
    socratic = !!coach; App.prefs.set("aiSocratic", socratic);
    const input = document.querySelector('#composer textarea');
    const current = input ? input.value : draft.text;
    const content = toolPrefix && current.startsWith(toolPrefix) ? current.slice(toolPrefix.length) : current;
    toolPrefix = String(text || "");
    draft = { text: toolPrefix + content, image: draft.image }; autoSend = false;
    if (location.hash === "#/" || location.hash === "") App.router.refresh(); else App.router.go("");
    requestAnimationFrame(() => { const input = document.querySelector('#composer textarea'); if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } });
  }
  App.modules.assistant = { render, reset, startWith, prepareTool, refreshStatus, status, statusText, capabilityHtml, listChats, deleteChat, onStatus: (fn) => statusListeners.push(fn), isBusy: () => !!live.controller, liveChatId: () => live.chatId };
})();
