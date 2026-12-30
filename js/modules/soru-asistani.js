/* =========================================================
   soru-asistani.js — Soru Asistanı (v1.75)   (#/soru-asistani)
   Sorunun fotoğrafı → cihazda metne çevirme (Tesseract OCR, Türkçe, internetsiz) →
   konu (kazanım) tahmini → ipucu ya da çözüm (yapay zekâ), yanlış defteri, benzer soru.
     • OCR dosyaları (assets/vendor/tesseract, ~5 MB) yalnız ilk taramada yüklenir; açılışı yavaşlatmaz.
     • Fotoğraf cihazdan çıkmaz. Yalnız "İpucu iste" ya da "Çözümü göster" seçilirse yapay zekâya gider.
     • Son 8 tarama küçük önizlemeyle "meta" deposunda (id: soruAsistani) tutulur; Sil ile temizlenir.
   Saf mantık: soru-asistani-model.js (App.soruModel). Test: tools/soru-asistani-check.mjs, v175-ui-check.mjs
   ========================================================= */
(function () {
  const { esc, uid } = App.utils;
  const SM = App.soruModel;
  const T = (tr, en) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang === "en" ? en : tr)));
  const L = (v) => App.L(v);
  const VENDOR = "assets/vendor/tesseract/";
  // Minimal WebAssembly function with SIMD instructions (v128). Validate it before
  // starting the worker: some x64 CPUs and VMs cannot compile the SIMD core.
  const SIMD_PROBE = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  const HIST_ID = "soruAsistani", HIST_MAX = 8;
  const abs = (p) => new URL(p, location.href).href;          // worker içinde göreli yol worker'a göre çözülür

  /* ---------------- OCR motoru (tek worker, ilk taramada) ---------------- */
  let ready = null, onProgress = null, readerState = "idle", readerJobs = 0;
  let recognitionQueue = Promise.resolve();
  function readerStatus(value) {
    if (readerState === value) return;
    readerState = value;
    if (window.dispatchEvent && typeof Event === "function") window.dispatchEvent(new Event("da:ocr-status"));
  }
  function engine() {
    if (ready) return ready;
    readerStatus("loading");
    ready = (async () => {
      await App.utils.loadScript(VENDOR + "tesseract.min.js");
      const hasSimd = typeof WebAssembly !== "undefined" && WebAssembly.validate(SIMD_PROBE);
      const core = hasSimd ? "tesseract-core-simd-lstm.js" : "tesseract-core-lstm.js";
      return window.Tesseract.createWorker("tur", 1, {
        workerPath: abs(VENDOR + "worker.min.js"),
        corePath: abs(VENDOR + core),
        langPath: abs(VENDOR).replace(/\/$/, ""),
        // Android AAPT, .gz varlığını açıp tur.traineddata adıyla paketler.
        // Web/Electron sıkıştırılmış dosyayı, Android paketi açılmış dosyayı ister.
        workerBlobURL: false, gzip: !(App.platform && App.platform.native && App.platform.os === "android"), cacheMethod: "none",
        logger: (m) => { if (onProgress) onProgress(m); }
      });
    })();
    ready.then(() => readerStatus(readerJobs ? "reading" : "ready"), () => { ready = null; readerStatus("error"); });
    return ready;
  }

  /** Fotoğrafı OCR için hazırlar: kırp, 1000–2200 px genişliğe ölçekle, gri ton ve kontrast */
  function prepare(img, crop, onSource) {
    const c = crop || { x: 0, y: 0, w: 1, h: 1 };
    const width = img.naturalWidth || img.width, height = img.naturalHeight || img.height;
    const sx = Math.round(c.x * width), sy = Math.round(c.y * height);
    const sw = Math.max(8, Math.round(c.w * width)), sh = Math.max(8, Math.round(c.h * height));
    const scale = Math.min(2.5, Math.max(1, 1000 / sw), 2200 / sw);
    const cv = document.createElement("canvas");
    cv.width = Math.round(sw * scale); cv.height = Math.round(sh * scale);
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    if (onSource) onSource(cv);
    const d = ctx.getImageData(0, 0, cv.width, cv.height), p = d.data;
    const hist = new Uint32Array(256);
    for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; p[i] = g; hist[g]++; }
    // %2–%98 aralığını tam aralığa yay (soluk fotokopi ve gölgeli sayfa için)
    const total = p.length / 4; let lo = 0, hi = 255, acc = 0;
    for (; lo < 255; lo++) { acc += hist[lo]; if (acc > total * 0.02) break; }
    acc = 0; for (; hi > 0; hi--) { acc += hist[hi]; if (acc > total * 0.02) break; }
    const span = Math.max(1, hi - lo);
    for (let i = 0; i < p.length; i += 4) { const v = Math.max(0, Math.min(255, (p[i] - lo) * 255 / span)); p[i] = p[i + 1] = p[i + 2] = v; }
    ctx.putImageData(d, 0, 0);
    return cv;
  }

  function recognize(canvas, progress, { withLines = false } = {}) {
    const task = recognitionQueue.then(() => recognizeNext(canvas, progress, withLines));
    recognitionQueue = task.catch(() => {});
    return task;
  }

  async function recognizeNext(canvas, progress, withLines) {
    onProgress = progress || null;
    let reading = false, failed = false;
    try {
      const w = await engine();
      reading = true; readerJobs++; readerStatus("reading");
      const { data } = await w.recognize(canvas, {}, withLines ? { blocks: true } : undefined);
      const result = { text: SM.clean(data.text), confidence: Math.round(data.confidence || 0) };
      if (withLines) {
        result.rawText = data.text || "";
        result.lines = (data.blocks || []).flatMap(block =>
          (block.paragraphs || []).flatMap(paragraph => paragraph.lines || []));
      }
      return result;
    } catch (e) { failed = true; readerStatus("error"); throw e; }
    finally { onProgress = null; if (reading) readerJobs--; if (!readerJobs && !failed) readerStatus("ready"); }
  }

  /** Paketlenmiş uygulamanın açılış testi için: çizilen kısa metni okuyabiliyor mu? */
  async function selfTest() {
    const t0 = Date.now();
    const cv = document.createElement("canvas"); cv.width = 900; cv.height = 200;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#000"; ctx.font = "bold 64px Arial, sans-serif"; ctx.fillText("Cismin ivmesi kaçtır?", 30, 125);
    const r = await recognize(cv);
    return { ok: /ivme/i.test(r.text), text: r.text.slice(0, 60), confidence: r.confidence, ms: Date.now() - t0 };
  }

  /* ---------------- Konu dizini (müfredat kazanımları) ---------------- */
  let index = null;
  function topicIndex() {
    if (index) return index;
    const list = App.learnmap.allOutcomes().map((x) => ({
      key: x.key, title: L(x.outcome.title), official: x.outcome.kazanim ? L(x.outcome.kazanim) : "", unit: L(x.unit.name), subject: L(x.subject.name), subjectId: x.subject.id, grade: x.grade.id
    }));
    index = SM.buildIndex(list);
    return index;
  }

  /* ---------------- Geçmiş ---------------- */
  async function history() { const r = await App.db.get("meta", HIST_ID).catch(() => null); return (r && r.items) || []; }
  async function remember(item) {
    const items = (await history()).filter((x) => x.id !== item.id);
    items.unshift(item);
    await App.db.put("meta", { id: HIST_ID, items: items.slice(0, HIST_MAX) });
  }
  async function forget(id) {
    const items = (await history()).filter((x) => id && x.id !== id);
    await App.db.put("meta", { id: HIST_ID, items: id ? items : [] });
  }

  /** Görüntünün küçük JPEG kopyası (geçmiş, yanlış defteri, yapay zekâ) */
  function jpeg(source, max, q) {
    const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    const k = Math.min(1, max / Math.max(w, h));
    const cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext("2d").drawImage(source, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", q);
  }
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("image")); im.src = src; });

  /* ---------------- Sayfa ---------------- */
  async function render(view) {
    App.setTitle(T("Fotoğraftan Soru Çöz", "Solve from a Photo"));
    const st = { img: null, src: null, crop: null, result: null, scanId: null, busy: false };
    view.innerHTML =
      '<div class="page sa-page">' +
        '<div class="page-head"><div><h1>' + esc(T("Fotoğraftan Soru Çöz", "Solve from a Photo")) + "</h1><p>" +
          esc(T("Sorunun fotoğrafını çek ya da seç. Metni cihazında okur, büyük olasılıkla hangi konudan olduğunu söyler; istersen ipucu ya da çözüm ister, yanlış defterine eklersin.",
            "Take or pick a photo of a question. It reads the text on your device, suggests the likely topic, and lets you ask for a hint or solution, or save it to your mistake log.")) + "</p></div></div>" +
        '<section class="card sa-drop" id="saDrop" tabindex="0" aria-label="' + esc(T("Fotoğraf seç", "Choose a photo")) + '">' +
          '<span class="sa-drop__icon" aria-hidden="true">' + App.icon("camera") + "</span>" +
          "<strong>" + esc(T("Fotoğraf çek ya da seç", "Take or choose a photo")) + "</strong>" +
          "<small>" + esc(T("Sürükle bırak ya da Ctrl+V ile yapıştır · fotoğraf internete gönderilmez", "Drag and drop or paste with Ctrl+V · the photo is not uploaded")) + "</small>" +
          '<div class="sa-drop__actions"><label class="btn btn--primary">' + App.icon("camera") + esc(T("Fotoğraf çek / seç", "Take / choose photo")) +
            '<input type="file" accept="image/*" capture="environment" id="saFile" hidden></label></div>' +
        "</section>" +
        '<section class="card sa-work" id="saWork" hidden>' +
          '<div class="sa-stage" id="saStage"><img id="saImg" alt=""><div class="sa-crop" id="saCrop" hidden></div></div>' +
          '<p class="hint sa-hint">' + App.icon("info") + esc(T("Yalnız soruyu okutmak için fotoğrafın üzerinde sürükleyerek alan seç.", "Drag on the photo to select only the question.")) + "</p>" +
          '<div class="sa-actions"><button class="btn btn--primary" type="button" id="saRead">' + App.icon("scan") + esc(T("Metni oku", "Read text")) + "</button>" +
            '<button class="btn btn--ghost" type="button" id="saAll">' + esc(T("Tümünü seç", "Select all")) + "</button>" +
            '<button class="btn btn--ghost" type="button" id="saNew">' + App.icon("refresh") + esc(T("Başka fotoğraf", "Another photo")) + "</button></div>" +
          '<div class="sa-progress" id="saProgress" hidden aria-live="polite"><div class="skeleton-lines" aria-hidden="true"><i></i><i></i><i></i></div>' +
            '<div class="sa-bar"><span id="saBar"></span></div><small id="saStatus"></small></div>' +
        "</section>" +
        '<div id="saResult"></div>' +
        '<section class="sa-history" id="saHistory"></section>' +
      "</div>";
    App.hydrateIcons(view);
    const page = view.firstElementChild;
    const $ = (s) => page.querySelector(s);
    const active = () => page.isConnected && App.router.current().name === "soru-asistani";

    /* --- fotoğraf alma --- */
    const useFile = async (file) => {
      if (!file || !/^image\//.test(file.type || "image/")) return;
      const reader = new FileReader();
      const data = await new Promise((res, rej) => { reader.onload = () => res(reader.result); reader.onerror = rej; reader.readAsDataURL(file); });
      await useSrc(data);
    };
    const useSrc = async (src) => {
      const img = await loadImg(src);
      if (!active()) return;
      st.img = img; st.src = src; st.crop = null; st.result = null; st.scanId = null;
      $("#saImg").src = src; $("#saCrop").hidden = true;
      $("#saWork").hidden = false; $("#saDrop").hidden = true; $("#saResult").innerHTML = "";
      $("#saWork").scrollIntoView({ block: "start", behavior: App.motion && App.motion.reduced() ? "auto" : "smooth" });
    };
    $("#saFile").addEventListener("change", (e) => useFile(e.target.files[0]));
    const drop = $("#saDrop");
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("is-over"); useFile(e.dataTransfer.files[0]); });
    drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#saFile").click(); } });
    const onPaste = (e) => {
      const item = Array.from((e.clipboardData && e.clipboardData.items) || []).find((x) => /^image\//.test(x.type));
      if (item) { e.preventDefault(); useFile(item.getAsFile()); }
    };
    document.addEventListener("paste", onPaste);

    /* --- kırpma: fotoğraf üzerinde sürükle --- */
    const stage = $("#saStage"), box = $("#saCrop");
    let start = null;
    const rel = (e) => { const r = $("#saImg").getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
    const drawBox = (c) => { box.hidden = !c; if (c) Object.assign(box.style, { left: c.x * 100 + "%", top: c.y * 100 + "%", width: c.w * 100 + "%", height: c.h * 100 + "%" }); };
    stage.addEventListener("pointerdown", (e) => { if (st.busy) return; start = rel(e); stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", (e) => {
      if (!start) return;
      const p = rel(e), c = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
      if (c.w > 0.02 && c.h > 0.02) { st.crop = c; drawBox(c); }
    });
    const end = () => { start = null; };
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    $("#saAll").addEventListener("click", () => { st.crop = null; drawBox(null); });
    $("#saNew").addEventListener("click", () => { st.img = null; st.src = null; $("#saWork").hidden = true; $("#saDrop").hidden = false; $("#saResult").innerHTML = ""; $("#saFile").value = ""; });

    /* --- okuma --- */
    $("#saRead").addEventListener("click", async () => {
      if (!st.img || st.busy) return;
      st.busy = true;
      const sourceImage = st.img;
      const btn = $("#saRead"), prog = $("#saProgress"), bar = $("#saBar"), status = $("#saStatus");
      btn.disabled = true; prog.hidden = false; $("#saResult").innerHTML = "";
      const say = (m) => {
        const first = /load|initializ/i.test(m.status || "");
        status.textContent = first ? T("Okuma motoru hazırlanıyor (ilk seferde birkaç saniye)…", "Preparing the reader (a few seconds the first time)…") : T("Metin okunuyor…", "Reading text…");
        bar.style.transform = "scaleX(" + Math.max(0.04, Math.min(1, first ? (m.progress || 0) * 0.4 : 0.4 + (m.progress || 0) * 0.6)) + ")";
      };
      say({ status: "loading", progress: 0 });
      try {
        let preview;
        const canvas = prepare(st.img, st.crop, source => { preview = jpeg(source, 1200, 0.82); });
        const r = await recognize(canvas, say, { withLines: true });
        if (!active() || st.img !== sourceImage) return;
        r.preview = preview;
        const bbox = (word) => {
          const b = word.bbox;
          return b && [b.x0, b.y0, b.x1, b.y1].every(Number.isFinite) &&
            b.x0 >= 0 && b.y0 >= 0 && b.x1 > b.x0 && b.y1 > b.y0 && b.x1 <= canvas.width && b.y1 <= canvas.height;
        };
        r.regions = r.lines.flatMap(line => line.words?.length ? line.words : [line])
          .filter(word => word.confidence < 65 && bbox(word)).slice(0, 60)
          .map(word => {
            const b = word.bbox;
            return [b.x0 / canvas.width, b.y0 / canvas.height, (b.x1 - b.x0) / canvas.width, (b.y1 - b.y0) / canvas.height];
          });
        st.result = r; st.scanId = uid("sa");
        showResult(r);
        const thumb = jpeg(st.img, 320, 0.6);
        await remember({ id: st.scanId, at: new Date().toISOString(), text: r.text.slice(0, 1500), confidence: r.confidence, thumb, topics: (st.topics || []).slice(0, 3).map((x) => ({ key: x.key, title: x.title, subject: x.subject })) })
          .catch(() => App.ui.toast(T("Tarama geçmişe eklenemedi.", "Could not save the scan to history."), "error"));
        drawHistory();
      } catch (e) {
        if (!active() || st.img !== sourceImage) return;
        st.result = { text: "", confidence: 0 };
        showResult(st.result);
        console.warn("OCR", e);
      } finally {
        st.busy = false; btn.disabled = false; prog.hidden = true;
      }
    });

    /* --- sonuç --- */
    function topicsHtml(list) {
      if (!list.length) return '<p class="hint">' + esc(T("Konu tahmin edilemedi. Metni düzeltip yeniden dene ya da yapay zekâya sor.", "No topic found. Fix the text and try again, or ask the AI.")) + "</p>";
      return '<ol class="sa-topics">' + list.map((x, i) =>
        '<li><a href="#/konular/' + esc(x.key) + '"' + (i === 0 ? ' class="is-best"' : "") + ">" +
          '<span class="sa-topics__title">' + esc(x.title) + "</span>" +
          '<small>' + esc(x.grade + ". " + T("sınıf", "grade") + " · " + x.subject + " · " + x.unit) + "</small>" +
          (x.words && x.words.length ? '<small class="sa-topics__why">' + esc(T("Eşleşen: ", "Matched: ") + x.words.join(", ")) + "</small>" : "") +
        "</a></li>").join("") + "</ol>";
    }
    function showResult(r) {
      const opts = SM.options(r.text);
      st.topics = SM.matchTopics(r.text, topicIndex(), 3);
      const low = r.confidence < 60;
      $("#saResult").innerHTML =
        '<section class="card sa-result">' +
          '<div class="card__title">' + App.icon("note") + esc(T("Okunan metin", "Recognised text")) +
            '<span class="badge' + (low ? " badge--warn" : " badge--good") + '">' + esc(T("Okuma güveni %", "Confidence ") + r.confidence + ((App.i18n && App.i18n.pick ? App.i18n.pick("","%") : (App.i18n.lang === "en" ? "%" : "")))) + "</span></div>" +
          '<p class="hint">' + esc(T("Fotoğrafla karşılaştır. Özellikle +, −, ×, ÷ ve = işaretlerini kontrol et. Turuncu çerçeveler düşük güvenle okunan alanları gösterir.", "Compare with the photo. Check signs such as +, −, ×, ÷ and =. Orange outlines mark low-confidence areas.")) + "</p>" +
          '<div class="sa-compare">' +
            (r.preview || st.src ? '<div class="sa-compare__photo"><img src="' + esc(r.preview || st.src) + '" alt="' + esc(T("Sorunun kaynak görüntüsü", "Source image of the question")) + '">' +
              (r.regions || []).map(([x, y, w, h]) => '<span aria-hidden="true" style="left:' + x * 100 + '%;top:' + y * 100 + '%;width:' + w * 100 + '%;height:' + h * 100 + '%"></span>').join("") + '</div>' : "") +
            '<textarea class="textarea sa-text" id="saText" rows="7" spellcheck="false" aria-label="' + esc(T("Düzenlenebilir soru metni", "Editable question text")) + '">' + esc(r.text) + "</textarea></div>" +
          '<label class="check-row"><input type="checkbox" id="saVerified"> ' + esc(T("Metni ve işlem işaretlerini kontrol ettim.", "I checked the text and mathematical signs.")) + "</label>" +
          (opts.choices.length ? '<div class="sa-choices">' + opts.choices.map((c) => '<span class="chip"><b>' + esc(c.harf) + ")</b> " + esc(c.metin.slice(0, 60)) + "</span>").join("") + "</div>" : "") +
          '<h3 class="sa-sub">' + esc(T("Büyük olasılıkla şu konudan", "Most likely topic")) + "</h3>" +
          '<div id="saTopics">' + topicsHtml(st.topics) + "</div>" +
          '<div class="sa-actions sa-actions--main">' +
            '<button class="btn btn--primary" type="button" data-sa="hint" disabled>' + App.icon("lightbulb") + esc(T("İpucu iste", "Ask for a hint")) + "</button>" +
            '<button class="btn" type="button" data-sa="solve" disabled>' + App.icon("sparkle") + esc(T("Çözümü göster", "Show solution")) + "</button>" +
            '<button class="btn" type="button" data-sa="mistake">' + App.icon("bookmark") + esc(T("Yanlış defterine ekle", "Add to mistake log")) + "</button>" +
            '<button class="btn btn--ghost" type="button" data-sa="similar">' + App.icon("refresh") + esc(T("Benzer soru", "Similar question")) + "</button>" +
          "</div>" +
          '<p class="hint">' + App.icon("lock") + esc(T("İpucu ve çözüm için doğruladığın soru metni seçtiğin yapay zekâya gönderilir.", "For hints and solutions, the text you verified is sent to your chosen AI.")) + "</p>" +
        "</section>";
      App.hydrateIcons($("#saResult"));
      const confirmation = $("#saVerified");
      const check = () => {
        $("#saResult").querySelectorAll('[data-sa="solve"], [data-sa="hint"]').forEach(button => {
          button.disabled = !confirmation.checked || !$("#saText").value.trim();
        });
      };
      confirmation.addEventListener("change", check);
      $("#saText").addEventListener("input", () => { confirmation.checked = false; check(); });
      // Metin düzeltilince konu tahmini yenilenir
      const ta = $("#saText");
      ta.addEventListener("input", App.utils.debounce(() => {
        if (!active() || !ta.isConnected) return;
        st.topics = SM.matchTopics(ta.value, topicIndex(), 3);
        $("#saTopics").innerHTML = topicsHtml(st.topics);
      }, 300));
      requestAnimationFrame(() => { if (active()) $("#saResult .sa-result")?.classList.add("is-in"); });
    }

    /* --- eylemler --- */
    const text = () => ($("#saText")?.value || "").trim();
    const onAction = async (e) => {
      const b = e.target.closest("[data-sa]");
      if (!b) return;
      const kind = b.dataset.sa, q = text(), top = st.topics && st.topics[0];
      const topic = top ? T("Tahmini konu: ", "Likely topic: ") + top.title + " (" + top.subject + ")\n" : "";
      if ((kind === "hint" || kind === "solve") && (!$("#saVerified")?.checked || !q)) return;
      if (kind === "hint") {
        App.modules.assistant.startWith(T("Bu soruyu hemen çözme. Hangi konu ve kavramla ilgili olduğunu söyle, sonra yalnız ilk adımı bulmama yardım edecek kısa bir ipucu ver; cevabı söyleme.\n\n",
          "Don't solve this yet. Tell me which topic and concept it is about, then give a short hint for the first step only; don't reveal the answer.\n\n") + topic +
          T("Doğrulanmış soru metni:\n", "Verified question text:\n") + q);
      } else if (kind === "solve") {
        App.modules.assistant.startWith(T("Bu soruyu adım adım çöz; her adımda neden öyle yaptığını kısaca açıkla ve sonunda cevabı yaz.\n\n", "Solve this step by step, briefly explaining each step, and give the answer at the end.\n\n") +
          topic + T("Doğrulanmış soru metni:\n", "Verified question text:\n") + q, null, null, q);
      } else if (kind === "mistake") {
        if (!q && !st.img) return;
        await App.mistakes.add({ source: "manual", label: top ? top.title : T("Fotoğraftan soru", "Question from photo"), key: top ? top.key : undefined, q, image: st.img ? jpeg(st.img, 900, 0.7) : undefined, explain: "" });
        App.ui.toast(T("Yanlış defterine eklendi; yarın tekrar karşına çıkar.", "Added to your mistake log; it comes back tomorrow."));
        b.disabled = true;
      } else if (kind === "similar") {
        App.similar.open({ q, label: top ? top.title : "", key: top ? top.key : undefined, image: st.img ? jpeg(st.img, 1200, 0.8) : undefined });
      }
    };
    view.addEventListener("click", onAction);

    /* --- geçmiş --- */
    async function drawHistory() {
      const items = await history();
      const host = $("#saHistory");
      if (!active()) return;
      if (!items.length) { host.innerHTML = ""; return; }
      host.innerHTML = '<div class="sa-history__head"><h2 class="section-title">' + esc(T("Son taramalar", "Recent scans")) + "</h2>" +
        '<button class="btn btn--ghost btn--sm" type="button" data-sa-clear>' + App.icon("trash") + esc(T("Hepsini sil", "Clear all")) + "</button></div>" +
        '<div class="sa-history__grid">' + items.map((x) =>
          '<button class="sa-scan" type="button" data-sa-open="' + esc(x.id) + '">' + (x.thumb ? '<img src="' + esc(x.thumb) + '" alt="">' : "") +
          "<span><b>" + esc((x.topics && x.topics[0] && x.topics[0].title) || T("Konu bulunamadı", "No topic")) + "</b><small>" + esc(x.text.slice(0, 80)) + "</small></span></button>").join("") + "</div>";
      App.hydrateIcons(host);
    }
    const onHistory = async (e) => {
      const open = e.target.closest("[data-sa-open]"), clear = e.target.closest("[data-sa-clear]");
      if (clear && (await App.ui.confirm(T("Son taramaların hepsi silinsin mi?", "Delete all recent scans?"), T("Sil", "Delete"), true))) { await forget(null); drawHistory(); return; }
      if (!open) return;
      const item = (await history()).find((x) => x.id === open.dataset.saOpen);
      if (!item || !active()) return;
      if (item.thumb) await useSrc(item.thumb);
      if (!active()) return;
      st.result = { text: item.text, confidence: item.confidence }; st.scanId = item.id;
      showResult(st.result);
      $("#saResult").scrollIntoView({ block: "start", behavior: "smooth" });
    };
    view.addEventListener("click", onHistory);
    drawHistory();

    return () => { document.removeEventListener("paste", onPaste); view.removeEventListener("click", onAction); view.removeEventListener("click", onHistory); };
  }

  App.router.register("soru-asistani", render);
  App.soruAsistani = { selfTest, recognize, prepare, topicIndex, status: () => readerState };
})();
