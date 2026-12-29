/* =========================================================
   exam-plan.js — deneme sonuçlarından otomatik haftalık plan (v1.73)
   Yapay zekâ ya da internet gerekmez. Son 3 TYT/AYT/YDT denemesindeki
   kayıp netlere (soru sayısı − net) göre dersleri ağırlıklandırır;
   en yeni denemenin ağırlığı en fazladır, düşen derse biraz daha süre
   verilir. Konu analizi olan denemelerde (fotoğraftan okunan sonuç
   belgeleri) en çok yanlış/boş bırakılan konular blok notlarına yazılır.
     • 50 dk blok + 10 dk ara; 23:30'dan sonra blok yok
     • aynı ders bir günde art arda gelmez, haftaya yayılır
     • boşu çok olan derste konu anlatımı, yanlışı çok olanda soru çözümü ağır basar
     • hafta içi son blok gün sonu tekrarı; hafta sonu deneme + deneme analizi
   build() saf bir fonksiyondur (tools/exam-plan-check.mjs sınar);
   open() önizleme penceresini açar, uygulanınca Programım'a kaydeder.
   ========================================================= */
(function () {
  const { esc, uid, toMinutes, pad, round } = App.utils;
  const CFG = App.data.exams;
  const T = (tr, en) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n && App.i18n.lang === "en" ? en : tr));
  const L = (v) => App.L ? App.L(v) : (v && (v.tr || v.en)) || String(v || "");
  const BLOCK = 50, GAP = 10, LAST_END = 23 * 60 + 30;
  const RECENT = 3, RECENCY = [0.5, 0.3, 0.2];
  const EXAM_MIN = { TYT: 165, AYT: 180, YDT: 120 };
  const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
  const fmt = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const examDate = (exam) => String(exam?.date || (Number.isInteger(exam?.examYear) ? exam.examYear + "-12-31" : ""));
  const byDate = (a, b) => examDate(a).localeCompare(examDate(b)) || String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
  const int = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

  function normalize(o) {
    o = Object.assign({ wdStart: "17:00", wdHours: 4, weStart: "10:00", weHours: 6, focus: "tyt" }, o || {});
    return {
      wdStart: HHMM.test(o.wdStart) ? o.wdStart : "17:00",
      weStart: HHMM.test(o.weStart) ? o.weStart : "10:00",
      wdHours: Math.max(1, Math.min(8, Number(o.wdHours) || 4)),
      weHours: Math.max(1, Math.min(10, Number(o.weHours) || 6)),
      focus: ["tyt", "ayt", "both", "ydt"].includes(o.focus) ? o.focus : "tyt",
      weightTargetGap: o.weightTargetGap === true
    };
  }

  /** Denemelerde en çok yanlış/boş bırakılan konular (ders başına) */
  function topicsFor(list, subjectId) {
    const agg = {};
    list.forEach((e) => (Array.isArray(e.topics) ? e.topics : []).forEach((x) => {
      if (!x || x.subject !== subjectId || !x.topic) return;
      const k = String(x.topic).toLocaleLowerCase("tr");
      const a = agg[k] || (agg[k] = { topic: String(x.topic).slice(0, 50), key: x.key || null, wrong: 0, blank: 0 });
      a.wrong += Number(x.wrong) || 0; a.blank += Number(x.blank) || 0;
    }));
    return Object.values(agg).sort((a, b) => b.wrong + b.blank * 0.5 - (a.wrong + a.blank * 0.5)).slice(0, 4);
  }

  /** Ders başına kayıp net, eğilim ve konu listesi */
  function analyze(exams, focus) {
    const types = focus === "both" ? ["TYT", "AYT"] : [focus === "ayt" ? "AYT" : focus === "ydt" ? "YDT" : "TYT"];
    const rows = [], used = {};
    types.forEach((type) => {
      const list = (exams || []).filter((e) => e && e.type === type && e.results && typeof e.results === "object").sort(byDate).slice(-RECENT).reverse();
      used[type] = list.length;
      if (!list.length) return;
      CFG.types[type].subjects.forEach((s) => {
        const vals = [];
        list.forEach((e, i) => {
          const r = e.results[s.id];
          if (!r) return;
          const d = int(r.d, s.questions), y = int(r.y, s.questions - d);
          vals.push({ i, net: CFG.calcNet(d, y), wrong: y, blank: s.questions - d - y });
        });
        if (!vals.length && type === "AYT") return;          // AYT'de öğrencinin girmediği testler plana girmez
        let w = 0, lost = 0, wrong = 0, blank = 0;
        vals.forEach((v) => { const k = RECENCY[v.i] || 0.1; w += k; lost += k * (s.questions - v.net); wrong += k * v.wrong; blank += k * v.blank; });
        const lostNets = vals.length ? lost / w : s.questions * 0.5;
        const trend = vals.length > 1 && vals[0].i === 0 ? round(vals[0].net - vals[1].net, 2) : 0;
        rows.push({
          type, id: s.id, key: type + ":" + s.id, q: s.questions,
          name: (types.length > 1 ? type + " " : "") + L(s.short || s.name),
          net: vals.length ? round(s.questions - lostNets, 1) : null,
          lostNets: round(lostNets, 2), trend, exams: vals.length,
          blankShare: wrong + blank > 0 ? blank / (wrong + blank) : 0.5,
          topics: topicsFor(list, s.id),
          // kayıp net + küçük taban (güçlü ders tamamen bırakılmasın); düşüşte %15 fazla
          score: (lostNets + s.questions * 0.08) * (trend < 0 ? 1.15 : 1)
        });
      });
    });
    return { rows, used, types };
  }

  /** Blok sayılarını ağırlığa göre dağıt (her derse en az bir blok, kalan en büyük kalanla) */
  function allocate(rows, slots) {
    const n = rows.length;
    if (!n || slots <= 0) return rows.map(() => 0);
    if (slots < n) {
      const top = rows.map((r, i) => [r.score, i]).sort((a, b) => b[0] - a[0]).slice(0, slots).map((x) => x[1]);
      return rows.map((r, i) => (top.includes(i) ? 1 : 0));
    }
    const counts = rows.map(() => 1);
    const left = slots - n, sum = rows.reduce((a, r) => a + r.score, 0) || 1;
    const quota = rows.map((r) => (left * r.score) / sum);
    quota.forEach((q, i) => { counts[i] += Math.floor(q); });
    let rest = slots - counts.reduce((a, b) => a + b, 0);
    quota.map((q, i) => [q - Math.floor(q), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { counts[i]++; rest--; } });
    // Tek ders haftanın %40'ını geçmesin: çeşitlilik kalır, aynı ders art arda gelmek zorunda kalmaz
    const cap = n >= 3 ? Math.ceil(slots * 0.4) : n === 2 ? Math.ceil(slots * 0.6) : slots;
    for (let guard = 0; guard < slots; guard++) {
      const over = counts.findIndex((x) => x > cap);
      if (over < 0) break;
      let to = -1, best = -1;
      counts.forEach((x, i) => { if (x < cap && rows[i].score / (x + 1) > best) { best = rows[i].score / (x + 1); to = i; } });
      if (to < 0) break;
      counts[over]--; counts[to]++;
    }
    return counts;
  }

  function topicNote(row, kind, k) {
    const tp = row.topics.length ? row.topics[Math.floor(k / 2) % row.topics.length] : null;
    if (kind === "ders") return tp ? (App.i18n.lang==='de' ? App.i18n.format("{v0}: lesson + 15 questions",{v0:(tp.topic)}) : T(tp.topic + ": konu anlatımı + 15 soru", tp.topic + ": lesson + 15 questions")) : T("Eksik konular: anlatım + örnek soru", "Weak topics: lesson + examples");
    const n = row.q >= 30 ? 30 : 20;
    return tp ? (App.i18n.lang==='de' ? App.i18n.format("{v0} · {v1} questions + review mistakes",{v0:(tp.topic),v1:(n)}) : T(tp.topic + " · " + n + " soru + yanlış analizi", tp.topic + " · " + n + " questions + review mistakes")) : (App.i18n.lang==='de' ? App.i18n.format("{v0} mixed questions + log mistakes",{v0:(n)}) : T(n + " karışık soru + yanlışları deftere yaz", n + " mixed questions + log mistakes"));
  }

  /** Saf plan üretimi: { ok, blocks, rows, used, warnings, minutes } */
  function build(exams, opts, roadmapData) {
    const o = normalize(opts);
    const { rows, used, types } = analyze(exams, o.focus);
    const warnings = [];
    let weightMode = "lost-nets";
    // Otomatik haftalık plan (auto-plan.js): ders ağırlıkları ve zayıf konular dışarıdan verilebilir
    if (opts && opts.topics && typeof opts.topics === "object") rows.forEach((row) => { if (Array.isArray(opts.topics[row.key]) && opts.topics[row.key].length) row.topics = opts.topics[row.key].slice(0, 4); });
    if (opts && opts.weights && typeof opts.weights === "object") {
      let any = false;
      rows.forEach((row) => { const w = Number(opts.weights[row.key]); if (Number.isFinite(w) && w >= 0) { row.score = w; any = true; } });
      if (any) weightMode = opts.weightMode || "target-score";
    }
    if (types.includes("AYT") && !used.AYT) warnings.push(T("Kayıtlı AYT denemesi yok; AYT dersleri plana eklenmedi.", "No AYT exams saved; AYT subjects were left out."));
    if (types.includes("YDT") && !used.YDT) warnings.push(T("Kayıtlı YDT denemesi yok; YDT dersleri plana eklenmedi.", "No YDT exams saved; YDT subjects were left out."));
    if (types.includes("TYT") && !used.TYT) warnings.push(T("Kayıtlı TYT denemesi yok; TYT dersleri plana eklenmedi.", "No TYT exams saved; TYT subjects were left out."));
    if (rows.some((r) => !r.exams)) warnings.push(T("Bazı derslerde sonuç girilmemiş; onlara orta düzey süre verildi.", "Some subjects have no results; they got a moderate share."));
    if (o.weightTargetGap && App.targetRoadmap?.compare) {
      const comparison = App.targetRoadmap.compare(exams, roadmapData || {});
      let sum = 0;
      rows.forEach((row) => {
        const gap = comparison.groups[row.type]?.rows.find((x) => x.id === row.id)?.gap;
        row.targetGap = gap;
        row.score = gap === null || gap === undefined ? 0 : gap;
        if (gap > 0) sum += gap;
      });
      if (sum > 0) weightMode = "target-gap";
      else {
        warnings.push(T("Henüz karşılaştırılabilir net hedef açığı yok; son denemelerdeki kayıp net ağırlıkları kullanıldı.", "No comparable target net gaps are available yet; the plan uses recent lost-net weights."));
        rows.forEach((row) => { row.score = (row.lostNets + row.q * 0.08) * (row.trend < 0 ? 1.15 : 1); });
      }
    }
    if (!rows.length) return { ok: false, reason: "no-exams", blocks: [], rows, used, warnings, minutes: 0, weightMode };

    // 1) Gün çerçeveleri ve sabit bloklar (deneme, deneme analizi)
    const days = [];
    for (let d = 0; d < 7; d++) {
      const weekend = d >= 5;
      const start = toMinutes(weekend ? o.weStart : o.wdStart);
      days.push({ day: d, cursor: start, end: Math.min(LAST_END, start + (weekend ? o.weHours : o.wdHours) * 60), fixed: [] });
    }
    const examDays = types.filter((ty) => used[ty]).map((ty, i) => ({ ty, day: 5 + i }));      // Cumartesi TYT, Pazar AYT
    examDays.forEach(({ ty, day }) => {
      const dd = days[day], dur = EXAM_MIN[ty];
      if (dd.cursor + dur > dd.end) {
        warnings.push(App.i18n.pick(ty + " denemesi seçilen hafta sonu süresine sığmadığı için eklenmedi.",
          "The " + ty + " practice exam did not fit the selected weekend time and was not scheduled.",
          "Die " + ty + "-Probeprüfung passte nicht in die gewählte Wochenendzeit und wurde nicht eingeplant."));
        return;
      }
      dd.fixed.push({ start: dd.cursor, end: dd.cursor + dur, kind: "deneme", subject: (App.i18n.lang==='de' ? App.i18n.format("{v0} practice exam",{v0:(ty)}) : T(ty + " denemesi", ty + " practice exam")), note: T("Gerçek süre, tek oturum", "Real timing, one sitting") });
      dd.cursor += dur + 30;
      if (dd.cursor + BLOCK <= dd.end) {
        dd.fixed.push({ start: dd.cursor, end: dd.cursor + BLOCK, kind: "tekrar", subject: T("Deneme analizi", "Exam review"), note: T("Yanlış ve boşları incele, yanlış defterine ekle", "Go through mistakes, add them to the mistake log") });
        dd.cursor += BLOCK + GAP;
      }
    });

    // 2) Kalan zaman 50+10 dakikalık yuvalara bölünür; hafta içi son yuva gün sonu tekrarı
    const slots = [];
    days.forEach((dd) => {
      const list = [];
      for (let s = dd.cursor; s + BLOCK <= dd.end; s += BLOCK + GAP) list.push(s);
      const review = list.length >= 3 && (dd.day < 5 || (dd.day === 6 && !dd.fixed.some((x) => x.kind === "deneme")));
      list.forEach((s, i) => slots.push({ day: dd.day, start: s, review: review && i === list.length - 1 }));
    });
    const subjectSlots = slots.filter((s) => !s.review);
    const counts = allocate(rows, subjectSlots.length);

    // 3) Yerleştirme: en çok bloğu kalan ders seçilir; aynı ders art arda ve günde ikiden fazla gelmez
    const placed = rows.map(() => 0), kinds = rows.map(() => ({ ders: 0, all: 0 }));
    const blocks = [];
    days.forEach((dd) => dd.fixed.forEach((f) => blocks.push({ id: uid("b"), day: dd.day, start: fmt(f.start), end: fmt(f.end), subject: f.subject, kind: f.kind, note: f.note })));
    let prev = null, prevDay = -1;
    const perDay = {};
    slots.forEach((slot) => {
      if (slot.day !== prevDay) { prev = null; prevDay = slot.day; }
      if (slot.review) {
        blocks.push({ id: uid("b"), day: slot.day, start: fmt(slot.start), end: fmt(slot.start + BLOCK), kind: "tekrar",
          subject: slot.day === 6 ? T("Haftalık tekrar", "Weekly review") : T("Gün sonu tekrarı", "End-of-day review"),
          note: slot.day === 6 ? T("Haftanın konuları + yanlış defteri", "This week's topics + mistake log") : T("Bugünkü konular + hap kartları + yanlış defteri", "Today's topics + flashcards + mistake log") });
        prev = null;
        return;
      }
      const day = perDay[slot.day] || (perDay[slot.day] = {});
      const pick = (strict) => {
        let best = -1, bestV = -Infinity;
        rows.forEach((r, i) => {
          if (placed[i] >= counts[i]) return;
          if (strict && (r.key === prev || (day[r.key] || 0) >= 2)) return;
          const v = counts[i] - placed[i] + r.score * 1e-6;
          if (v > bestV) { bestV = v; best = i; }
        });
        return best;
      };
      let i = pick(true);
      if (i < 0) i = pick(false);
      if (i < 0) return;
      const r = rows[i], k = kinds[i];
      const topic = r.topics.length ? r.topics[Math.floor(k.all / 2) % r.topics.length] : null;
      const ratio = Math.max(0.3, Math.min(0.7, 0.3 + 0.4 * r.blankShare));
      const kind = k.ders < ratio * (k.all + 1) ? "ders" : "soru";
      if (kind === "ders") k.ders++;
      blocks.push({ id: uid("b"), day: slot.day, start: fmt(slot.start), end: fmt(slot.start + BLOCK), subject: r.name.slice(0, 60), kind, note: topicNote(r, kind, k.all).slice(0, 80), topicKey: topic?.key && App.lessons?.find(topic.key) ? topic.key : undefined });
      k.all++; placed[i]++; prev = r.key; day[r.key] = (day[r.key] || 0) + 1;
    });
    blocks.sort((a, b) => a.day - b.day || toMinutes(a.start) - toMinutes(b.start));
    const minutes = blocks.reduce((a, b) => a + toMinutes(b.end) - toMinutes(b.start), 0);
    rows.forEach((r, i) => { r.blocks = placed[i]; });
    return { ok: blocks.length > 0, blocks, rows, used, warnings, minutes, options: o, weightMode };
  }

  /* ---------------- Önizleme penceresi ---------------- */
  function whyHtml(res) {
    const total = res.rows.reduce((a, r) => a + (r.blocks || 0), 0) || 1;
    const used = Object.entries(res.used).filter(([, n]) => n).map(([ty, n]) => n + " " + ty).join(" + ");
    return '<div class="exam-plan__why">' +
      '<p class="hint">' + esc(res.weightMode === "target-score" ? T("Ders dağılımı Puan ve Hedef'teki gereken net farkına ve son denemelerdeki kayıp netlere göre ağırlıklandırıldı.", "Subject time is weighted by the needed-net gap from Score & Target and recent lost nets.") : res.weightMode === "target-gap" ? T("Ders dağılımı son denemedeki kişisel hedef net açıklarına göre ağırlıklandırıldı.", "Subject time is weighted by your personal target net gaps in the latest relevant exams.") : (App.i18n.lang==='de' ? App.i18n.format("Based on lost nets in your last {v0} exams (newer exams weigh more).",{v0:(used)}) : T("Son " + used + " denemendeki kayıp netlere göre (yeni deneme daha ağır sayılır).", "Based on lost nets in your last " + used + " exams (newer exams weigh more)."))) + "</p>" +
      '<div class="bars">' + res.rows.slice().sort((a, b) => (b.blocks || 0) - (a.blocks || 0)).map((r) => {
        const pct = Math.round(((r.blocks || 0) / total) * 100);
        const trend = r.trend < 0 ? ' <span class="delta-down">▼ ' + esc(String(Math.abs(r.trend))) + "</span>" : r.trend > 0 ? ' <span class="delta-up">▲ ' + esc(String(r.trend)) + "</span>" : "";
        return '<div class="bar-row" title="' + esc(r.topics.map((x) => x.topic).join(", ")) + '">' +
          '<span class="bar-row__name">' + esc(r.name) + "</span>" +
          '<span class="bar-row__track"><span class="bar-row__fill" style="width:' + pct + '%"></span></span>' +
          '<span class="bar-row__val">' + (r.blocks || 0) + " " + esc(T("blok", "blocks")) + ' <small>· net ' + (r.net == null ? "—" : esc(String(r.net))) + "/" + r.q + "</small>" + trend + "</span></div>";
      }).join("") + "</div>" +
      res.warnings.map((w) => '<p class="hint exam-plan__warn">' + App.icon("info") + esc(w) + "</p>").join("") +
    "</div>";
  }

  async function open(plan) {
    const S = App.schedule;
    plan = plan || await S.loadPlan();
    const exams = await App.db.getAll("exams");
    const saved = App.prefs.get("planPrefs", null) || {};
    const roadmapData = App.targetRoadmap?.load ? await App.targetRoadmap.load() : {};
    const has = (ty) => exams.some((e) => e.type === ty);
    const o = normalize(Object.assign({ focus: has("YDT") && !has("TYT") && !has("AYT") ? "ydt" : has("AYT") ? (has("TYT") ? "both" : "ayt") : "tyt" }, saved));
    const hours = (sel, max) => Array.from({ length: max }, (_, i) => i + 1).map((h) => '<option value="' + h + '"' + (h === Number(sel) ? " selected" : "") + ">" + h + " " + esc(T("saat", "h")) + "</option>").join("");
    let res = null;
    const m = App.ui.modal({
      title: T("Denemelerden otomatik plan", "Automatic plan from exams"),
      body:
        '<div class="exam-plan">' +
          '<p class="hint">' + esc(T("Yapay zekâ ya da internet gerekmez: son denemelerinde en çok net kaybettiğin derslere daha çok süre ayrılır. Uygulamadan önce önizlemeyi incele.",
            "No AI or internet needed: subjects where you lose the most nets get more time. Check the preview before applying.")) + "</p>" +
          '<div class="form-row"><label class="field"><span class="field__label">' + esc(T("Hafta içi başlangıç", "Weekday start")) + '</span><input class="input" type="time" id="epWdS" value="' + esc(o.wdStart) + '"></label>' +
            '<label class="field"><span class="field__label">' + esc(T("Hafta içi süre", "Weekday hours")) + '</span><select class="select" id="epWdH">' + hours(o.wdHours, 8) + "</select></label></div>" +
          '<div class="form-row"><label class="field"><span class="field__label">' + esc(T("Hafta sonu başlangıç", "Weekend start")) + '</span><input class="input" type="time" id="epWeS" value="' + esc(o.weStart) + '"></label>' +
            '<label class="field"><span class="field__label">' + esc(T("Hafta sonu süre", "Weekend hours")) + '</span><select class="select" id="epWeH">' + hours(o.weHours, 10) + "</select></label></div>" +
          '<label class="field"><span class="field__label">' + esc(T("Odak", "Focus")) + '</span><select class="select" id="epFocus">' +
            [["tyt", "TYT"], ["ayt", "AYT"], ["both", T("TYT ve AYT", "TYT and AYT")], ["ydt", "YDT"]].map(([v, l]) => '<option value="' + v + '"' + (v === o.focus ? " selected" : "") + ">" + esc(l) + "</option>").join("") + "</select></label>" +
          '<label class="check-row"><input type="checkbox" id="epWeightGap"' + (o.weightTargetGap ? " checked" : "") + '><span>' + esc(T("Hedef net açığına göre ağırlıklandır", "Weight by target net gap")) + '</span></label>' +
          '<div id="epOut" aria-live="polite"></div>' +
        "</div>",
      actions:
        '<button class="btn btn--ghost" type="button" data-close>' + esc(App.t("cancel")) + "</button>" +
        '<button class="btn btn--primary" type="button" id="epApply">' + App.icon("check") + esc(T("Programıma uygula", "Apply to my plan")) + "</button>"
    });
    const el = m.el;
    el.classList.add("modal--plan", "modal--exam-plan");
    const q = (s) => el.querySelector(s);
    const read = () => normalize({ wdStart: q("#epWdS").value, wdHours: q("#epWdH").value, weStart: q("#epWeS").value, weHours: q("#epWeH").value, focus: q("#epFocus").value, weightTargetGap: q("#epWeightGap").checked });
    const draw = () => {
      const opts = read();
      res = build(exams, opts, roadmapData);
      const out = q("#epOut");
      if (!res.ok) {
        out.innerHTML = App.ui.empty("chart", T("Önce deneme sonucu ekle", "Add an exam result first"),
          T("Plan, son denemelerindeki netlere göre hazırlanır. Bir TYT, AYT ya da YDT denemesi kaydedince burada önizlemesi çıkar.", "The plan uses your recent exam nets. Save a TYT, AYT or YDT result to see a preview here."),
          '<a class="btn btn--primary" href="#/denemeler/yeni/' + (opts.focus === "ayt" ? "ayt" : opts.focus === "ydt" ? "ydt" : "tyt") + '">' + App.icon("plus") + esc(T("Deneme ekle", "Add exam")) + "</a>");
      } else {
        out.innerHTML = whyHtml(res) + S.statsHtml(res.blocks) + S.weekHtml(res.blocks, false) + S.legendHtml();
      }
      q("#epApply").disabled = !res.ok;
      App.hydrateIcons(out);
    };
    ["#epWdS", "#epWdH", "#epWeS", "#epWeH", "#epFocus", "#epWeightGap"].forEach((s) => q(s).addEventListener("change", draw));
    draw();
    q("#epApply").addEventListener("click", async () => {
      if (!res || !res.ok) return;
      if (plan.blocks.length && !(await App.ui.confirm(App.t("plan.replaceConfirm"), T("Uygula", "Apply"), true))) return;
      App.prefs.set("planPrefs", Object.assign({}, saved, res.options));
      plan.blocks = res.blocks;
      await S.savePlan(plan);
      m.close();
      App.ui.toast(T("Plan denemelerine göre hazırlandı", "Plan built from your exams"));
      App.router.go("program/benim");
      App.router.refresh();
    });
    return m;
  }

  App.examPlan = { build, analyze, allocate, open };
})();
