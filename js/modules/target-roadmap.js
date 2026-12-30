/* Hedef üniversite ve bölüm: yalnızca öğrencinin girdiği kişisel net hedefleri. */
(function () {
  const { esc, fmtNum, fmtDate } = App.utils;
  const CFG = App.data.exams;
  const KEY = "kampusai:target-roadmap:v1";
  const META_ID = "target-roadmap:v1";
  const T = (tr, en) => App.i18n.pick(tr, en);
  const tracks = {
    TYT: [],
    SAY: ["matematik", "fizik", "kimya", "biyoloji"],
    EA: ["matematik", "edebiyat", "tarih1", "cografya1"],
    SOZ: ["edebiyat", "tarih1", "cografya1", "tarih2", "cografya2", "felsefe", "din"],
    DIL: ["ydt"]
  };
  const labels = () => ({ TYT: T("TYT", "TYT"), SAY: T("SAY · Sayısal", "SAY · Science"), EA: T("EA · Eşit Ağırlık", "EA · Balanced"), SOZ: T("SÖZ · Sözel", "SÖZ · Verbal"), DIL: T("DİL · Dil", "DİL · Foreign Language") });
  const key = (type, id) => type + ":" + id;
  const fields = Object.keys(CFG.types).flatMap((type) => CFG.types[type].subjects.map((s) => ({ ...s, type, key: key(type, s.id) })));
  const safeText = (v) => typeof v === "string" ? v.trim().slice(0, 120) : "";
  const quarter = (v) => Math.round(v * 4) / 4;

  function targetValue(value, max) {
    if (typeof value !== "number" && typeof value !== "string") return null;
    const raw = String(value).trim().replace(",", ".");
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= max && n === quarter(n) ? n : null;
  }

  function normalize(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    const input = r.targets && typeof r.targets === "object" ? r.targets : {};
    const targets = {};
    fields.forEach((s) => {
      if (!Object.prototype.hasOwnProperty.call(input, s.key)) return;
      const val = targetValue(input[s.key], s.questions);
      if (val !== null) targets[s.key] = val;
    });
    return { university: safeText(r.university), program: safeText(r.program), track: Object.prototype.hasOwnProperty.call(tracks, r.track) ? r.track : "TYT", targets };
  }

  function visibleSubjects(track) {
    return fields.filter((s) => s.type === "TYT" || (Array.isArray(tracks[track]) && tracks[track].includes(s.id)));
  }

  function getNet(exam, subject) {
    const item = exam?.results?.[subject.id];
    if (!item || typeof item !== "object") return null;
    const valid = (v) => (typeof v === "number" || (typeof v === "string" && /^\d+$/.test(v))) && Number.isInteger(Number(v)) && Number(v) >= 0;
    if (!valid(item.d) || !valid(item.y)) return null;
    const canceled = Math.min(subject.questions, Number(exam?.cancelledCounts?.[subject.id]) || 0);
    if (Number(item.d) + Number(item.y) > subject.questions - canceled) return null;
    return CFG.calcNet(Number(item.d), Number(item.y));
  }

  function compare(exams, raw) {
    const goal = normalize(raw);
    const groups = {};
    const primary = visibleSubjects(goal.track);
    const list = Array.isArray(exams) ? exams : [];
    const when = (e) => String(e.date || (Number.isInteger(e.examYear) ? e.examYear + "-12-31" : "")) + "|" + String(e.createdAt || "");
    ["TYT", "AYT", "YDT"].forEach((type) => {
      const subjects = primary.filter((s) => s.type === type);
      if (!subjects.length) return;
      const exam = list.filter((e) => e && e.type === type && subjects.some((s) => getNet(e, s) !== null)).sort((a, b) => when(b).localeCompare(when(a)))[0] || null;
      const rows = subjects.map((s) => {
        const net = getNet(exam, s);
        const target = goal.targets[s.key] ?? null;
        const gap = net === null || target === null ? null : quarter(Math.max(0, target - net));
        return { ...s, net, target, gap };
      });
      const urgent = rows.filter((r) => r.gap > 0).sort((a, b) => b.gap - a.gap);
      const compared = rows.filter((r) => r.gap !== null);
      groups[type] = { exam, rows, urgent, compared: compared.length, totalGap: compared.length ? quarter(compared.reduce((sum, r) => sum + r.gap, 0)) : null };
    });
    return { goal, groups };
  }

  function cardHtml() {
    return '<section class="card" aria-labelledby="roadmap-card-title">' +
      '<div class="card__title" id="roadmap-card-title">' + esc(T("Hedef Üniversite / Bölüm Yol Haritası", "Target University / Program Roadmap")) + '</div>' +
      '<p class="card__sub">' + esc(T("Kişisel ders neti hedeflerini son uygun denemelerinle karşılaştır; önce hangi derse çalışacağını gör.", "Compare your subject net targets with your latest relevant exams and see where to focus first.")) + '</p>' +
      '<a class="btn" href="#/denemeler/hedef-yol-haritasi">' + esc(T("Yol haritasını aç", "Open roadmap")) + '</a></section>';
  }

  async function load() {
    const row = await App.db.get("meta", META_ID).catch(() => null);
    if (row) {
      App.prefs.remove("target-roadmap:v1");
      try { localStorage.removeItem(KEY); } catch (_) { /* ignore */ }
      return normalize(row);
    }
    let legacy = App.prefs.get("target-roadmap:v1", null);
    try { legacy = legacy || JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { /* ignore malformed legacy data */ }
    const data = normalize(legacy);
    if (legacy) {
      await App.db.put("meta", { id: META_ID, ...data });
      App.prefs.remove("target-roadmap:v1");
      try { localStorage.removeItem(KEY); } catch (_) { /* ignore */ }
    }
    return data;
  }

  async function render(view, route) {
    const exams = await App.db.getAll("exams");
    if (App.router.current().path !== route.path) return;
    const draft = await load(), nameOf = (s) => App.L(s.name), text = (tr, en) => esc(T(tr, en));
    App.setTitle(T("Hedef Üniversite / Bölüm Yol Haritası", "Target University / Program Roadmap"));
    view.innerHTML = '<div class="page"><div class="page-head"><div><h1>' +
      text("Hedef Üniversite / Bölüm Yol Haritası", "Target University / Program Roadmap") +
      '</h1><p>' + text("Net hedeflerini belirle; TYT, AYT ve YDT açıklarını ayrı ayrı gör.", "Set personal net targets and see your TYT, AYT and YDT gaps separately.") +
      '</p></div><a class="btn" href="#/denemeler">' + text("Denemeler", "Exams") + '</a></div>' +
      '<form class="card" data-roadmap-form><h2 class="card__title">' + text("Üniversite ve bölüm hedefim", "My university and program") +
      '</h2><p class="card__sub">' + text("Net hedefleri senin planındır; taban puan, sıralama tahmini veya yerleşme garantisi değildir. Hedef eşitlenen meta kayıtlarında tutulur.", "Targets are your own plan, not an admission cutoff, rank prediction, or guarantee. Targets are stored in synced metadata.") + ' <a href="https://yokatlas.yok.gov.tr/netler.php" target="_blank" rel="noopener noreferrer">' + text("YÖK Atlas''ı aç", "Open YÖK Atlas") + '</a></p>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))"><label class="field"><span class="field__label">' + text("Üniversite", "University") +
      '</span><input class="input" name="university" maxlength="120" required value="' + esc(draft.university) + '"></label><label class="field"><span class="field__label">' +
      text("Bölüm / program", "Program") + '</span><input class="input" name="program" maxlength="120" required value="' + esc(draft.program) +
      '"></label><label class="field"><span class="field__label">' + text("Puan türü", "Score type") + '</span><select class="select" name="track">' +
      Object.entries(labels()).map(([id, label]) => '<option value="' + id + '"' + (id === draft.track ? ' selected' : '') + '>' + esc(label) + '</option>').join("") +
      '</select></label></div><p class="hint">' + text("Hedef netleri boş bırakabilir veya 0,25 net adımıyla girebilirsin. Sıfır, boş alanla aynı değildir.", "Leave unknown targets blank or enter targets in 0.25-net increments. Zero is not the same as blank.") +
      '</p><div data-roadmap-inputs></div><button class="btn btn--primary" type="submit">' + text("Hedefi kaydet", "Save target") + '</button> <span role="status" aria-live="polite" data-roadmap-status></span></form>' +
      '<section data-roadmap-output aria-labelledby="roadmap-summary" style="margin-top:16px"></section></div>';
    const form = view.querySelector("[data-roadmap-form]");
    const inputs = form.querySelector("[data-roadmap-inputs]");
    const output = view.querySelector("[data-roadmap-output]");
    const status = form.querySelector("[data-roadmap-status]");
    const score = form.elements.namedItem("track");
    const readNames = () => {
      draft.university = form.elements.namedItem("university").value.trim();
      draft.program = form.elements.namedItem("program").value.trim();
    };
    const fmt = (n) => fmtNum(n, 2);

    function paint() {
      const { goal, groups } = compare(exams, draft);
      const title = goal.university && goal.program ? goal.university + " · " + goal.program : T("Ders bazında net farkı", "Net gap by subject");
      output.innerHTML = '<h2 class="card__title" id="roadmap-summary" style="overflow-wrap:anywhere">' + esc(title) + '</h2>' +
        '<p class="hint">' + text("Öncelik, ölçülebilen en büyük kişisel net açığına göre sıralanır. Eksik sonuç sıfır sayılmaz; başka bir denemeyle doldurulmaz.", "Priority is based on the largest comparable target gap. Missing results are not zero or filled from a different exam.") + '</p>' +
        Object.entries(groups).map(([type, group]) => {
          const example = group.exam ? esc(group.exam.name || type) + (group.exam.date ? " · " + esc(fmtDate(group.exam.date, true)) : "") : text("Uygun deneme yok", "No relevant practice exam");
          const summary = group.totalGap === null ? text("Net açığı henüz hesaplanamıyor.", "The net gap cannot be calculated yet.") : esc(fmt(group.totalGap)) + " " + text("net açık", "net gap") + " · " + esc(String(group.compared)) + "/" + esc(String(group.rows.length)) + " " + text("ders karşılaştırıldı", "subjects compared");
          const priority = group.urgent.length ? '<ol>' + group.urgent.map((r) => '<li>' + esc(nameOf(r)) + ": +" + esc(fmt(r.gap)) + " net</li>").join("") + '</ol>' : "";
          return '<div class="card" data-roadmap-group="' + type + '" style="margin-top:12px"><h3 class="card__title">' + type + '</h3><p class="card__sub" style="overflow-wrap:anywhere">' + example + " · " + summary + '</p>' +
            (group.exam ? "" : '<a class="btn btn--sm" href="#/denemeler/yeni/' + type.toLowerCase() + '">' + text("Deneme ekle", "Add practice exam") + '</a>') +
            (priority ? '<p><strong>' + text("Çalışma önceliği", "Study priority") + '</strong></p>' + priority : "") +
            '<ul style="padding-inline-start:1.2rem">' +
            group.rows.map((r) => '<li data-roadmap-row="' + r.key + '"><strong>' + esc(nameOf(r)) + '</strong> · ' +
              text("Son net:", "Latest net:") + " " + (r.net === null ? text("Kayıt yok", "Not recorded") : esc(fmt(r.net))) +
              ' · ' + text("Hedef:", "Target:") + " " + (r.target === null ? "—" : esc(fmt(r.target))) +
              ' · ' + (r.gap === null ? text("Açık: —", "Gap: —") : r.gap === 0 ? text("Hedefe ulaşıldı", "Target reached") : text("Açık:", "Gap:") + " +" + esc(fmt(r.gap))) + '</li>').join("") +
            '</ul></div>';
        }).join("");
    }

    function drawFields() {
      const subjects = visibleSubjects(draft.track);
      inputs.innerHTML = ["TYT", "AYT", "YDT"].map((ty) => {
        const rows = subjects.filter((s) => s.type === ty);
        return !rows.length ? "" : '<fieldset style="min-width:0;border:0;padding:0;margin:0 0 14px"><legend class="field__label">' + ty +
          '</legend><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))">' +
          rows.map((s) => '<label class="field"><span class="field__label">' + esc(nameOf(s)) + '</span><input class="input" type="number" inputmode="decimal" min="0" max="' +
            s.questions + '" step="0.25" data-roadmap-target="' + s.key + '" value="' + (draft.targets[s.key] ?? "") + '"></label>').join("") +
          '</div></fieldset>';
      }).join("");
      paint();
    }
    form.addEventListener("input", (e) => {
      const input = e.target;
      if (input === score) return;
      status.textContent = "";
      const id = input.dataset.roadmapTarget;
      if (id) {
        const field = fields.find((s) => s.key === id);
        const val = targetValue(input.value, field.questions);
        if (val === null) delete draft.targets[id]; else draft.targets[id] = val;
      } else readNames();
      paint();
    });
    score.addEventListener("change", () => {
      if (!Object.prototype.hasOwnProperty.call(tracks, score.value)) return;
      draft.track = score.value;
      status.textContent = "";
      drawFields();
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      readNames();
      if (!draft.university || !draft.program) {
        status.textContent = T("Üniversiteyi ve bölümü yaz.", "Enter a university and a program.");
        return;
      }
      try { await App.db.put("meta", { id: META_ID, ...normalize(draft) }); }
      catch (_) {
        status.textContent = T("Tarayıcı depolaması izin vermedi; hedef kaydedilemedi.", "Browser storage was unavailable. The target was not saved.");
        return;
      }
      status.textContent = T("Hedef kaydedildi.", "Target saved.");
    });
    drawFields();
  }

  App.targetRoadmap = { compare, normalize, visibleSubjects, targetValue, cardHtml, render, load, META_ID };
})();

