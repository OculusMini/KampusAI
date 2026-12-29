(function () {
  const A = App.yksArchive, E = App.utils.esc, T = (...labels) => App.i18n.pick(...labels);
  const PREF_FILTER = "yksArchiveFilter", PREF_PROGRESS = "yksArchiveProgress";
  const PROGRESS_ID = "yks-archive-progress:v1";
  const states = [
    ["", ["Durum seç", "Choose status", "Status wählen"]],
    ["correct", ["Doğru", "Correct", "Richtig"]],
    ["wrong", ["Yanlış", "Incorrect", "Falsch"]],
    ["blank", ["Boş", "Skipped", "Übersprungen"]]
  ];
  const option = (id, name, selected) => '<option value="' + E(id) + '"' + (id === selected ? ' selected' : '') + '>' + E(name) + '</option>';
  const clone = (value) => value && typeof value === "object" ? JSON.parse(JSON.stringify(value)) : {};

  async function loadProgress() {
    const current = await App.db.get("meta", PROGRESS_ID).catch(() => null);
    const legacyPref = App.prefs.get(PREF_PROGRESS, null);
    let legacyRaw = null;
    try { legacyRaw = localStorage.getItem(PREF_PROGRESS); } catch (_) { /* unavailable */ }
    let legacyDirect = null;
    try { legacyDirect = legacyRaw ? JSON.parse(legacyRaw) : null; } catch (_) { /* malformed legacy value */ }
    if (current && current.progress && typeof current.progress === "object") {
      App.prefs.remove(PREF_PROGRESS);
      try { localStorage.removeItem(PREF_PROGRESS); } catch (_) { /* ignore */ }
      return clone(current.progress);
    }
    const data = legacyPref && typeof legacyPref === "object" ? legacyPref
      : legacyDirect && typeof legacyDirect === "object" ? legacyDirect : {};
    if (Object.keys(data).length) {
      await App.db.put("meta", { id: PROGRESS_ID, progress: data, migratedAt: Date.now() });
      App.prefs.remove(PREF_PROGRESS);
      try { localStorage.removeItem(PREF_PROGRESS); } catch (_) { /* keep the IDB copy */ }
    }
    return clone(data);
  }

  async function saveProgress(progress) {
    await App.db.put("meta", { id: PROGRESS_ID, progress: clone(progress), updatedAt: Date.now() });
  }

  function subjectFor(item) {
    const code = item.id.slice(item.exam.length + 1);
    if (item.exam === "YDT") return "ydt";
    if (item.exam === "TYT") {
      if (code === "tur") return "turkce";
      if (["tar", "cog", "fel", "din"].includes(code)) return "sosyal";
      if (code === "mat") return "matematik";
      if (["fiz", "kim", "biy"].includes(code)) return "fen";
      return null;
    }
    const map = { edb: "edebiyat", tar1: "tarih1", cog1: "cografya1", tar2: "tarih2", cog2: "cografya2", fel: "felsefe", din: "din", mat: "matematik", fiz: "fizik", kim: "kimya", biy: "biyoloji" };
    return map[code] || null;
  }

  function displayName(item) { return T(...item.name); }
  function contextLabel(item, number) { return "YKS " + item.year + " " + item.exam + " · " + displayName(item) + " · " + T("Soru", "Question", "Aufgabe") + " " + number; }

  async function addMistake(item, number) {
    const id = "yks-wrong:" + item.year + ":" + item.id + ":" + number;
    const existing = await App.db.get("mistakes", id);
    if (existing) return false;
    const label = "YKS " + item.year + " " + item.exam + " · " + displayName(item);
    await App.mistakes.add({
      id, source: "manual", sourceRef: "yks-archive", sourceUrl: item.url,
      label, q: contextLabel(item, number), explain: T("Soru metni ve cevap anahtarı ÖSYM arşivinden açılır.", "Open the ÖSYM archive for the question text and answer key.", "Aufgabentext und Lösungsschlüssel im ÖSYM-Archiv öffnen."),
      examYear: item.year, examType: item.exam, subject: item.id, questionNumber: number,
      questionContent: null, image: null, chosen: null, answer: null, nextAt: new Date().toISOString()
    });
    return true;
  }

  async function addWrongQuestions(item, progress) {
    const marked = progress[item.key] || {};
    const wrong = Object.entries(marked).filter(([, state]) => state === "wrong").map(([number]) => Number(number));
    let added = 0;
    for (const number of wrong) if (await addMistake(item, number)) added++;
    return { total: wrong.length, added };
  }

  async function convertSession(year, exam, languageId, progress) {
    const sections = A.list({ year, exam }).filter(item => !item.alternative && (!languageId || item.id === languageId));
    const counts = {};
    for (const item of sections) {
      const subject = subjectFor(item);
      if (!subject) continue;
      const marked = progress[item.key] || {};
      const hasMarks = Object.keys(marked).length > 0;
      if (!hasMarks) continue;
      const row = counts[subject] || (counts[subject] = { d: 0, y: 0 });
      for (let n = item.range[0]; n <= item.range[1]; n++) {
        const state = marked[n];
        if (state === "correct") row.d++;
        else if (state === "wrong") row.y++;
      }
    }
    if (!Object.keys(counts).length) return null;
    const language = exam === "YDT" ? sections[0]?.id : null;
    const id = "yks-archive:" + year + ":" + exam + (language ? ":" + language.slice(4) : "");
    const existing = await App.db.get("exams", id);
    const now = new Date().toISOString();
    const record = {
      id, type: exam, name: "YKS " + year + " " + exam + (language ? " · " + displayName(sections[0]) : ""),
      date: "", examYear: year, source: "yks-archive", sourceUrl: A.archiveUrl,
      archiveSections: sections.filter(item => Object.keys(progress[item.key] || {}).length).map(item => item.key),
      language: language ? language.slice(4) : undefined,
      results: Object.fromEntries(Object.entries(counts).map(([subject, value]) => [subject, { d: value.d, y: value.y }])),
      createdAt: existing?.createdAt || now, updatedAt: now
    };
    await App.db.put("exams", record);
    return record;
  }

  async function render(view) {
    const title = T("Çıkmış YKS Soruları", "Past YKS Questions", "Frühere YKS-Aufgaben");
    App.setTitle(title);
    const saved = App.prefs.get(PREF_FILTER, {});
    const filter = { year: A.years.includes(saved?.year) ? saved.year : A.years[0], exam: ["TYT", "AYT", "YDT"].includes(saved?.exam) ? saved.exam : "", subject: saved?.subject || "" };
    let progress = await loadProgress();
    const progressLabel = T("Sonuçlar eşitlenen cihaz verilerinde tutulur; ÖSYM soru metni ve cevap anahtarı burada saklanmaz.", "Results are kept in synced device data. ÖSYM question text and answer keys are not stored here.", "Ergebnisse werden in synchronisierten Gerätedaten gespeichert. ÖSYM-Aufgabentext und Lösungen werden hier nicht gespeichert.");
    view.innerHTML = '<div class="page yks-archive"><header class="page-head"><div><h1>' + E(title) + '</h1><p>' +
      E(T("2018–2026 TYT, AYT ve beş YDT dili. Dersini seç, ÖSYM kitapçığını aç ve kendi sonuçlarını kaydet.", "2018–2026 TYT, AYT and all five YDT languages. Pick a subject, open the official booklet and log your results.", "2018–2026 TYT, AYT und fünf YDT-Sprachen. Fach auswählen, offizielles Heft öffnen und Ergebnisse festhalten.")) +
      '</p></div><a class="btn" href="' + A.archiveUrl + '" target="_blank" rel="noopener noreferrer">' + App.icon("book") + E(T("ÖSYM arşivi", "ÖSYM archive", "ÖSYM-Archiv")) + '</a></header>' +
      '<section class="card yks-filters">' +
      [["year", T("Yıl", "Year", "Jahr")], ["exam", T("Oturum", "Session", "Prüfungsteil")], ["subject", T("Ders", "Subject", "Fach")]].map(([id, label]) =>
        '<label class="field"><span class="field__label">' + E(label) + '</span><select class="input" data-yks-filter="' + id + '"></select></label>').join("") +
      '</section><p class="hint">' + E(progressLabel) + '</p><p data-yks-count role="status"></p><div class="yks-grid"></div></div>';
    const select = field => view.querySelector('[data-yks-filter="' + field + '"]');
    const grid = view.querySelector(".yks-grid");
    select("year").innerHTML = A.years.map(y => option(y, y, filter.year)).join("");
    select("exam").innerHTML = option("", T("Tüm oturumlar", "All sessions", "Alle Prüfungsteile"), filter.exam) + ["TYT", "AYT", "YDT"].map(x => option(x, x, filter.exam)).join("");

    function note(item) {
      const entries = Object.values(progress[item.key] || {});
      return states.slice(1).map(([id, name]) => E(T(...name)) + " " + entries.filter(x => x === id).length).join(" · ");
    }

    function paint() {
      const opened = new Set([...grid.querySelectorAll(".yks-item details[open]")]
        .map(details => details.closest(".yks-item")?.dataset.yksItem).filter(Boolean));
      const subjects = A.sections.filter(s => !filter.exam || filter.exam === s.exam);
      if (!subjects.some(s => s.id === filter.subject)) filter.subject = "";
      select("subject").innerHTML = option("", T("Tüm dersler", "All subjects", "Alle Fächer"), filter.subject) +
        subjects.map(s => option(s.id, s.exam + " · " + T(...s.name), filter.subject)).join("");
      const items = A.list(filter);
      view.querySelector("[data-yks-count]").textContent = items.length + " " + T("ders bölümü", "subject sections", "Fachbereiche");
      grid.innerHTML = items.map(item => {
        const label = T(...item.name), marked = progress[item.key] || {};
        const wrong = Object.entries(marked).filter(([, state]) => state === "wrong").length;
        const canConvert = Object.keys(marked).length > 0;
        return '<article class="card yks-item" data-yks-item="' + E(item.key) + '"><div><p class="hint">' + item.year + " · " + item.exam +
          ' · ' + E(item.test) + '</p><h2>' + E(label) + '</h2><p>' + E(T("Soru", "Questions", "Aufgaben")) + ' ' + item.range.join("–") +
          (item.alternative ? " · " + E(T("Alternatif sorular", "Alternative questions", "Alternativaufgaben")) : "") +
          '</p></div><a class="btn btn--primary" href="' + E(item.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
          E(T("Kitapçık ve cevap anahtarını aç", "Open booklet and key", "Heft und Lösungen öffnen") + " · " + label) + '">' +
          App.icon("book") + E(T("Kitapçık ve cevap anahtarı", "Booklet and answer key", "Heft und Lösungen")) +
          '</a><details><summary>' + E(T("Sonuçlarımı işaretle", "Log my results", "Ergebnisse eintragen")) + '</summary><p data-yks-progress class="hint" aria-live="polite">' +
          note(item) + '</p><p class="hint">' + E(T("Yanlış işaretleri doğrudan Yanlış Defteri’ne ekleyebilirsin.", "Send incorrect marks to the Mistake Notebook.", "Falsche Antworten ins Fehlerheft übernehmen.")) + '</p>' +
          (wrong ? '<button class="btn btn--sm" type="button" data-yks-mistakes>' + E(T("Tüm yanlışları Yanlış Defteri’ne ekle", "Add all incorrect questions to Mistake Notebook", "Alle falschen Antworten ins Fehlerheft übernehmen")) + ' (' + wrong + ')</button>' : "") +
          (canConvert && !item.alternative ? '<button class="btn btn--sm" type="button" data-yks-convert>' + E(T("Deneme kaydına dönüştür", "Convert to mock exam", "In Prüfungseintrag umwandeln")) + '</button>' : "") +
          '<div class="yks-questions"></div></details></article>';
      }).join("");
      for (const card of grid.querySelectorAll(".yks-item"))
        if (opened.has(card.dataset.yksItem)) card.querySelector("details").open = true;
      App.hydrateIcons(grid);
    }

    view.querySelector(".yks-filters").addEventListener("change", event => {
      const field = event.target.dataset.yksFilter;
      if (!field) return;
      filter[field] = field === "year" ? Number(event.target.value) : event.target.value;
      paint();
      App.prefs.set(PREF_FILTER, filter);
    });
    grid.addEventListener("toggle", event => {
      const details = event.target;
      if (!details.open) return;
      const questions = details.querySelector(".yks-questions");
      if (!questions || questions.children.length) return;
      const card = details.closest("[data-yks-item]");
      const item = A.list(filter).find(entry => entry.key === card.dataset.yksItem);
      if (!item) return;
      const [first, last] = item.range;
      questions.innerHTML = Array.from({ length: last - first + 1 }, (_, i) => {
        const number = first + i;
        return '<div class="yks-question"><label><span>' + E(T("Soru", "Question", "Aufgabe")) + ' ' + number + '</span><select class="input" data-question="' + number + '">' +
          states.map(([id, name]) => option(id, T(...name), progress[item.key]?.[number] || "")).join("") + '</select></label>' +
          (progress[item.key]?.[number] === "wrong" ? '<button type="button" class="btn btn--sm" data-yks-one-mistake="' + number + '">' + E(T("Yanlış Defteri’ne ekle", "Add to Mistake Notebook", "Ins Fehlerheft übernehmen")) + '</button>' : "") + '</div>';
      }).join("");
    }, true);
    grid.addEventListener("change", async event => {
      const number = event.target.dataset.question, card = event.target.closest("[data-yks-item]");
      if (!number || !card) return;
      const key = card.dataset.yksItem, value = event.target.value, section = { ...progress[key] };
      if (value) section[number] = value;
      else delete section[number];
      if (Object.keys(section).length) progress[key] = section;
      else delete progress[key];
      try {
        await saveProgress(progress);
        card.querySelector("[data-yks-progress]").textContent = note({ key });
        paint();
      } catch (_) { App.ui.toast(T("Sonuç kaydedilemedi. Depolama alanını kontrol edip yeniden dene.", "Could not save the result. Check storage and try again.", "Ergebnis konnte nicht gespeichert werden."), "error"); }
    });
    grid.addEventListener("click", async event => {
      const card = event.target.closest("[data-yks-item]");
      if (!card) return;
      const item = A.list(filter).find(entry => entry.key === card.dataset.yksItem);
      if (!item) return;
      const one = event.target.closest("[data-yks-one-mistake]");
      if (one) {
        const added = await addMistake(item, Number(one.dataset.yksOneMistake));
        App.ui.toast(added ? T("Yanlış Defteri’ne eklendi.", "Added to the Mistake Notebook.", "Ins Fehlerheft übernommen.") : T("Bu soru zaten Yanlış Defteri’nde.", "This question is already in the Mistake Notebook.", "Diese Aufgabe steht bereits im Fehlerheft."));
      }
      if (event.target.closest("[data-yks-mistakes]")) {
        const result = await addWrongQuestions(item, progress);
        App.ui.toast(T("{n} yanlış eklendi; {added} yenisi oluşturuldu.", "{n} incorrect questions processed; {added} new entries created.", "{n} falsche Antworten geprüft; {added} neue Einträge erstellt.").replace("{n}", result.total).replace("{added}", result.added));
      }
      if (event.target.closest("[data-yks-convert]")) {
        const record = await convertSession(item.year, item.exam, item.exam === "YDT" ? item.id : null, progress);
        if (record) App.ui.toast(T("Deneme kaydı güncellendi: {name}", "Mock exam updated: {name}", "Prüfungseintrag aktualisiert: {name}").replace("{name}", record.name));
        else App.ui.toast(T("Önce en az bir soruyu işaretle.", "Mark at least one question first.", "Markiere zuerst mindestens eine Aufgabe."));
      }
    });
    paint();
  }

  App.yksArchiveProgress = { load: loadProgress, save: saveProgress, convertSession, addMistake, PROGRESS_ID };
  App.router.register("cikmis-sorular", render);
})();
