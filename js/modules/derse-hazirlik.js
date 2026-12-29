/* =========================================================
   derse-hazirlik.js — Yarınki Derse Hazırlık (#/derse-hazirlik)

   Öğrenci okuldaki haftalık ders programını ve her derste sınıfın
   hangi konuda olduğunu bir kez girer. Sayfa:
     • Yarın (bir sonraki okul günü) işlenecek her ders için 10 dakikalık
       ön çalışma hazırlar: hap bilgiler, temel kavramlar, derste
       öğreneceği başlıklardan merak soruları ve derse girmeden
       denenecek bir örnek. İnternet ve yapay zekâ gerekmez; içerik
       uygulamadaki konu anlatımlarından çıkarılır.
     • "Bugün ne işlendi?" bölümünde tek dokunuşla konuyu işlendi sayar:
       sınıfın sıradaki konusu ilerler, konu "Bugün Tekrar Etmen
       Gerekenler" listesine (review-queue.js, tür "class") eklenir.

   Kayıt: "schedules" deposu, id = "school"
     { grade, days: [[sid…] × 7] (Pazartesi=0), at: { sid: "u1/k2" },
       prepared: { "YYYY-MM-DD": [sid…] }, covered: { "YYYY-MM-DD": { sid: "u1/k2" } } }
   Tekrar kaydı: "meta" deposu, id = "prep:rev:<sınıf/ders/ünite/kazanım>"
   extract() ve nextSchoolDay() saftır (tools/coach-prep-check.mjs sınar).
   ========================================================= */
(function () {
  const { esc, pad, weekdayIndex } = App.utils;
  const P = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : tr);
  const L = (v) => (App.L ? App.L(v) : (v && (v.tr || v.en)) || String(v || ""));
  const C = () => App.data.curriculum;
  const ID = "school", REV = "prep:rev:", DAY = 24 * 3600 * 1000, AUTO = "__auto__";
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const dayNames = () => App.t("days").split(",");
  const md = (s) => (App.markdown ? App.markdown.render(String(s || "")).replace(/^<p>|<\/p>$/g, "") : esc(s));
  const plain = (s) => String(s || "").replace(/\$\$?[^$]*\$\$?/g, " ").replace(/[*_`>#|]/g, " ").replace(/\s+/g, " ").trim();

  /* ---------------- Saf yardımcılar ---------------- */
  function blank(grade) {
    return { id: ID, grade: String(grade || "9"), days: [[], [], [], [], [], [], []], at: {}, prepared: {}, covered: {}, updatedAt: null };
  }
  function normalize(r, fallbackGrade) {
    const b = blank(r && C().findGrade(String(r.grade)) ? r.grade : fallbackGrade);
    if (!r || typeof r !== "object") return b;
    const allowed = new Set((C().findGrade(b.grade)?.subjects || []).map((s) => s.id));
    b.days = b.days.map((_, i) => (Array.isArray(r.days && r.days[i]) ? r.days[i].filter((sid) => allowed.has(sid)).slice(0, 12) : []));
    b.at = r.at && typeof r.at === "object" ? Object.assign({}, r.at) : {};
    b.prepared = r.prepared && typeof r.prepared === "object" ? r.prepared : {};
    b.covered = r.covered && typeof r.covered === "object" ? r.covered : {};
    b.updatedAt = r.updatedAt || null;
    return b;
  }
  /** Bugünden sonraki ilk dersli gün: { offset (gün), day (Pzt=0), date } ya da null */
  function nextSchoolDay(days, now) {
    const base = new Date(now || Date.now());
    for (let k = 1; k <= 7; k++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + k);
      const wd = weekdayIndex(d);
      if (days[wd] && days[wd].length) return { offset: k, day: wd, date: d };
    }
    return null;
  }
  /** Bir derste ders saati sayısıyla tekil liste: [{ sid, hours }] */
  function lessonsOf(list) {
    const out = [];
    (list || []).forEach((sid) => { const x = out.find((o) => o.sid === sid); if (x) x.hours++; else out.push({ sid, hours: 1 }); });
    return out;
  }
  /** Dersin kazanımları sırayla: [{ ref: "u1/k1", unit, outcome }] */
  function outcomesOf(subject) {
    const out = [];
    (subject && subject.units || []).forEach((u) => (u.outcomes || []).forEach((o) => out.push({ ref: u.id + "/" + o.id, unit: u, outcome: o })));
    return out;
  }
  /** Konu anlatımından 10 dakikalık ön çalışma malzemesi çıkarır */
  function extract(content, title) {
    const c = content || {};
    const text = L(c.anlatim);
    const headings = [];
    String(text).replace(/^#{1,4}\s+(.+)$/gm, (m, h) => { const v = plain(h).replace(/[:.]$/, ""); if (v && v.length <= 80 && !headings.includes(v)) headings.push(v); return m; });
    const terms = [];
    String(text).replace(/\*\*([^*\n]{2,40})\*\*/g, (m, t) => {
      const v = t.trim().replace(/[:.,;]$/, "");
      if (v && !/^\$/.test(v) && !terms.some((x) => x.toLocaleLowerCase("tr") === v.toLocaleLowerCase("tr"))) terms.push(v);
      return m;
    });
    let summary = Array.isArray(c.ozet) ? c.ozet.map((x) => L(x)).filter(Boolean).slice(0, 4) : [];
    if (!summary.length && text) {
      const sentences = (plain(text).match(/[^.!?]+[.!?]+/g) || []).map((x) => x.trim()).filter((x) => x.length > 25);
      summary = sentences.slice(0, 2);
    }
    const topics = headings.slice(0, 3);
    while (topics.length < 3 && title && !topics.includes(title)) topics.push(title);
    const templates = [
      (h) => P("\"" + h + "\" ne anlama geliyor olabilir? Derse girmeden kendi cümlenle tahmin et.", "What might \"" + h + "\" mean? Guess in your own words before class.", "Was könnte „" + h + "“ bedeuten? Rate vor dem Unterricht in eigenen Worten."),
      (h) => P("\"" + h + "\" günlük hayatta ya da başka bir derste nerede karşına çıkar?", "Where does \"" + h + "\" show up in daily life or another subject?", "Wo begegnet dir „" + h + "“ im Alltag oder in einem anderen Fach?"),
      (h) => P("\"" + h + "\" hakkında derste öğretmenine sormak istediğin bir soru yaz.", "Write one question about \"" + h + "\" to ask your teacher in class.", "Schreibe eine Frage zu „" + h + "“ auf, die du deiner Lehrkraft im Unterricht stellen möchtest.")
    ];
    const questions = topics.slice(0, 3).map((h, i) => templates[i](h));
    const ex = Array.isArray(c.ornekler) && c.ornekler.length ? c.ornekler[0] : null;
    return {
      hasContent: !!(text || summary.length), summary, terms: terms.slice(0, 6), headings: headings.slice(0, 6), questions,
      example: ex ? { q: L(ex.soru), a: L(ex.cozum) } : null
    };
  }

  /* ---------------- Kayıt ---------------- */
  async function load() {
    const r = await App.db.get("schedules", ID).catch(() => null);
    return normalize(r, App.prefs.get("curGrade", "9"));
  }
  async function save(r) { r.updatedAt = new Date().toISOString(); await App.db.put("schedules", r); }
  function prune(map, keep) {   // eski gün kayıtları birikmesin: son 30 gün
    const lim = iso(new Date(Date.now() - keep * DAY));
    Object.keys(map).forEach((k) => { if (k < lim) delete map[k]; });
  }
  async function doneKeys() {
    const rows = await App.db.getAll("progress").catch(() => []);
    return new Set(rows.filter((r) => r && r.done).map((r) => r.id));
  }
  /** Sınıfın sıradaki konusu: kayıtlı değilse öğrencinin henüz bitirmediği ilk kazanım */
  function pointer(r, subject, done) {
    const list = outcomesOf(subject);
    if (Object.hasOwn(r.at, subject.id)) return r.at[subject.id] === null ? null : list.find((x) => x.ref === r.at[subject.id]) || list[0] || null;
    return list.find((x) => !done.has(C().key(r.grade, subject.id, x.unit.id, x.outcome.id))) || list[0] || null;
  }
  async function queueReview(key) {
    const id = REV + key, cur = await App.db.get("meta", id).catch(() => null);
    const due = new Date(Date.now() + DAY).toISOString();
    await App.db.put("meta", { id, kind: "class-review", key, box: 0, due, done: false, at: new Date().toISOString(), first: cur ? cur.first : new Date().toISOString() });
  }
  async function unqueueReview(key) {
    const cur = await App.db.get("meta", REV + key).catch(() => null);
    if (cur && !cur.box) await App.db.remove("meta", REV + key).catch(() => {});
  }

  /* ---------------- Ders programı düzenleyici ---------------- */
  async function renderSetup(view, alive) {
    const r = await load(), done = await doneKeys();
    if (!alive()) return;
    const names = dayNames();
    const grade = () => C().findGrade(r.grade);
    const subjectName = (sid) => { const s = grade().subjects.find((x) => x.id === sid); return s ? L(s.name) : sid; };
    function paint() {
      const subjects = grade().subjects;
      const used = [...new Set(r.days.flat())];
      view.innerHTML = '<div class="page page--narrow dh">' +
        '<div class="page-head"><div><h1>' + esc(P("Okul ders programım", "My school timetable")) + "</h1><p>" +
          esc(P("Okulda hangi gün hangi derslerin olduğunu sırasıyla ekle. Değişiklikler hemen kaydedilir.", "Add each school day's lessons in order. Changes are saved immediately.")) + "</p></div>" +
          '<div class="page-head__actions"><a class="btn btn--primary" href="#/derse-hazirlik">' + App.icon("check") + esc(P("Bitti", "Done")) + "</a></div></div>" +
        '<label class="field dh-grade"><span class="field__label">' + esc(P("Sınıfın", "Your grade")) + '</span><select class="select" data-dh-grade>' +
          C().grades.map((g) => '<option value="' + g.id + '"' + (g.id === r.grade ? " selected" : "") + ">" + esc(C().gradeName(g.id)) + "</option>").join("") + "</select></label>" +
        names.slice(0, 6).map((name, d) => '<section class="card dh-day"><div class="dh-day__head"><h2 class="card__title">' + esc(name) + '</h2><span class="hint">' +
            esc(r.days[d].length ? r.days[d].length + " " + P("ders saati", "periods") : P("ders yok", "no lessons")) + "</span></div>" +
          '<ol class="dh-slots">' + r.days[d].map((sid, i) => '<li><span>' + esc(subjectName(sid)) + '</span><button class="icon-btn icon-btn--sm" type="button" data-dh-del="' + d + ":" + i + '" aria-label="' +
            esc(P("Kaldır: ", "Remove: ") + subjectName(sid)) + '">' + App.icon("close") + "</button></li>").join("") + "</ol>" +
          '<select class="select dh-add" data-dh-add="' + d + '" aria-label="' + esc(P(name + " gününe ders ekle", "Add a lesson to " + name, "Fach zum " + name + " hinzufügen")) + '"><option value="">+ ' + esc(P("Ders ekle", "Add lesson")) + "</option>" +
            subjects.map((s) => '<option value="' + s.id + '">' + esc(L(s.name)) + "</option>").join("") + "</select></section>").join("") +
        (used.length ? '<section class="card"><h2 class="card__title">' + esc(P("Sınıfta sıradaki konu", "Next topic in class")) + '</h2><p class="card__sub">' +
            esc(P("Her derste öğretmenin işleyeceği bir sonraki konuyu seç. \"Bugün ne işlendi?\" ile işaretledikçe kendiliğinden ilerler.", "Pick the next topic your teacher will cover in each subject. It moves on by itself as you mark lessons as covered.")) + "</p>" +
          used.map((sid) => {
            const s = grade().subjects.find((x) => x.id === sid), list = outcomesOf(s), cur = pointer(r, s, done);
            return '<label class="field"><span class="field__label">' + esc(L(s.name)) + '</span><select class="select" data-dh-at="' + sid + '">' +
              (list.length ? list.map((x) => '<option value="' + esc(x.ref) + '"' + (cur && cur.ref === x.ref ? " selected" : "") + ">" + esc((L(x.unit.name) + " — " + L(x.outcome.title)).slice(0, 110)) + "</option>").join("") +
                '<option value=""' + (!cur ? " selected" : "") + ">" + esc(P("Tüm konular işlendi", "All topics covered")) + "</option>"
                : '<option value="">' + esc(P("Bu ders için konu listesi yok", "No topic list for this subject")) + "</option>") + "</select></label>";
          }).join("") + "</section>" : "") +
      "</div>";
      App.hydrateIcons(view);
    }
    paint();
    const onChange = async (e) => {
      const g = e.target.closest("[data-dh-grade]"), add = e.target.closest("[data-dh-add]"), at = e.target.closest("[data-dh-at]");
      if (g) {
        if (r.days.some((d) => d.length) && !(await App.ui.confirm(P("Sınıfı değiştirirsen bu sınıfta olmayan dersler programdan çıkar. Devam edilsin mi?", "Changing the grade removes lessons that grade does not have. Continue?"), P("Değiştir", "Change")))) { g.value = r.grade; return; }
        const next = normalize(Object.assign({}, r, { grade: g.value }), g.value);
        Object.assign(r, next, { at: {} });
      } else if (add && add.value) {
        const d = Number(add.dataset.dhAdd);
        if (r.days[d].length >= 12) { App.ui.toast(P("Bir güne en çok 12 ders eklenebilir.", "At most 12 lessons per day."), "error"); return; }
        r.days[d].push(add.value);
      } else if (at) {
        r.at[at.dataset.dhAt] = at.value || null;
      } else return;
      try { await save(r); } catch (err) { App.ui.toast(P("Kaydedilemedi.", "Could not save."), "error"); }
      if (alive() && !at) paint();
    };
    const onClick = async (e) => {
      const del = e.target.closest("[data-dh-del]");
      if (!del) return;
      const [d, i] = del.dataset.dhDel.split(":").map(Number);
      r.days[d].splice(i, 1);
      try { await save(r); } catch (err) { App.ui.toast(P("Kaydedilemedi.", "Could not save."), "error"); }
      if (alive()) paint();
    };
    view.addEventListener("change", onChange);
    view.addEventListener("click", onClick);
    return () => { view.removeEventListener("change", onChange); view.removeEventListener("click", onClick); };
  }

  /* ---------------- Ana sayfa ---------------- */
  async function renderMain(view, alive) {
    const r = await load();
    const g = C().findGrade(r.grade);
    if (!r.days.some((d) => d.length)) {
      if (!alive()) return;
      view.innerHTML = '<div class="page dh">' + App.ui.empty("calendar", P("Önce okul ders programını gir", "Enter your school timetable first"),
        P("Hangi gün hangi derslerin olduğunu bir kez girersen, her akşam yarınki derslerin için 10 dakikalık bir ön çalışma hazırlanır.", "Enter which lessons you have on each day once; every evening a 10-minute warm-up is prepared for tomorrow's lessons."),
        '<a class="btn btn--primary" href="#/derse-hazirlik/program">' + App.icon("plus") + esc(P("Ders programımı gir", "Enter my timetable")) + "</a>") + "</div>";
      return;
    }
    const next = nextSchoolDay(r.days);
    const todayIdx = weekdayIndex(), todayKey = iso(new Date());
    const todayLessons = lessonsOf(r.days[todayIdx]);
    const nextLessons = next ? lessonsOf(r.days[next.day]) : [];
    const sids = [...new Set(nextLessons.concat(todayLessons).map((x) => x.sid))];
    await Promise.all(sids.map((sid) => App.content ? App.content.ensure(r.grade, sid).catch(() => false) : null));
    const done = await doneKeys();
    if (!alive()) return;
    const nextKey = next ? iso(next.date) : "";
    prune(r.prepared, 30); prune(r.covered, 30);
    const prepared = new Set(r.prepared[nextKey] || []);
    const coveredToday = r.covered[todayKey] || {};
    const subj = (sid) => g.subjects.find((x) => x.id === sid);
    const when = next ? (next.offset === 1 ? P("Yarın", "Tomorrow") : dayNames()[next.day]) : "";

    function prepCard(x) {
      const s = subj(x.sid); if (!s) return "";
      const cur = pointer(r, s, done);
      const hours = x.hours > 1 ? " · " + x.hours + " " + P("ders saati", "periods") : "";
      const isPrepared = prepared.has(x.sid);
      const headHtml = '<div class="dh-card__head"><span class="dh-dot" style="--c:' + esc(s.color || "var(--accent)") + '"></span><div><h3 class="card__title">' + esc(L(s.name)) + '<small class="hint">' + esc(hours) + "</small></h3>" +
        (cur ? '<p class="card__sub">' + esc(L(cur.unit.name)) + " · <b>" + esc(L(cur.outcome.title)) + "</b></p>" : "") + "</div></div>";
      if (!cur) return '<article class="card dh-card">' + headHtml + '<p class="hint">' + esc(P("Bu dersin tüm konuları işlendi olarak görünüyor. Sıradaki konuyu ders programı sayfasından seçebilirsin.", "All topics of this subject look covered. You can pick the next topic on the timetable page.")) + "</p></article>";
      const key = C().key(r.grade, s.id, cur.unit.id, cur.outcome.id);
      const m = extract(cur.outcome.content, L(cur.outcome.title));
      const body = m.hasContent
        ? (m.summary.length ? '<div class="dh-block"><h4>' + App.icon("lightbulb") + esc(P("Hap bilgiler", "Key points")) + ' <small class="hint">~3 ' + esc(P("dk", "min")) + '</small></h4><ul class="md">' + m.summary.map((t) => "<li>" + md(t) + "</li>").join("") + "</ul></div>" : "") +
          (m.terms.length ? '<div class="dh-block"><h4>' + App.icon("layers") + esc(P("Temel kavramlar", "Key terms")) + ' <small class="hint">~2 ' + esc(P("dk", "min")) + '</small></h4><ul class="dh-terms">' + m.terms.map((t) => '<li class="md">' + md(t) + "</li>").join("") + "</ul></div>" : "") +
          (m.questions.length ? '<div class="dh-block"><h4>' + App.icon("quiz") + esc(P("Merak soruları", "Curiosity questions")) + ' <small class="hint">~3 ' + esc(P("dk", "min")) + '</small></h4><ol class="md">' + m.questions.map((t) => "<li>" + md(t) + "</li>").join("") + "</ol></div>" : "") +
          (m.example ? '<div class="dh-block"><h4>' + App.icon("pen") + esc(P("Derse girmeden dene", "Try before class")) + ' <small class="hint">~2 ' + esc(P("dk", "min")) + '</small></h4><div class="md dh-ex">' + App.markdown.render(m.example.q) + "</div>" +
            '<details class="dh-sol"><summary>' + esc(P("Çözümü göster", "Show solution")) + '</summary><div class="md">' + App.markdown.render(m.example.a) + "</div></details></div>" : "")
        : '<p class="hint">' + esc(P("Bu konu için hazır anlatım yok. Konu sayfasında anlatımı oluşturup buraya dönebilirsin.", "There is no ready lesson for this topic yet. Create it on the topic page and come back.")) + "</p>";
      return '<article class="card dh-card' + (isPrepared ? " is-prepared" : "") + '">' + headHtml + body +
        '<div class="dh-card__act"><a class="btn btn--ghost" href="#/konular/' + esc(key) + '">' + App.icon("book") + esc(P("Konu anlatımını aç", "Open the lesson")) + "</a>" +
          '<button class="btn' + (isPrepared ? " btn--on" : " btn--primary") + '" type="button" data-dh-prep="' + x.sid + '" aria-pressed="' + isPrepared + '">' + App.icon(isPrepared ? "checkCircle" : "check") +
            esc(isPrepared ? P("Hazırlandım", "Prepared") : P("Hazırlandım olarak işaretle", "Mark as prepared")) + "</button></div></article>";
    }
    function coverRow(x) {
      const s = subj(x.sid); if (!s) return "";
      const marked = coveredToday[x.sid];
      if (marked) {
        const f = App.lessons && App.lessons.find(r.grade + "/" + x.sid + "/" + marked);
        return '<li class="dh-cover is-done"><div><b>' + esc(L(s.name)) + '</b><span class="hint">' + App.icon("checkCircle") + esc(P("İşlendi: ", "Covered: ") + (f ? L(f.outcome.title) : marked)) + "</span></div>" +
          '<button class="btn btn--sm btn--ghost" type="button" data-dh-undo="' + x.sid + '">' + App.icon("undo") + esc(P("Geri al", "Undo")) + "</button></li>";
      }
      const cur = pointer(r, s, done);
      if (!cur) return '<li class="dh-cover"><div><b>' + esc(L(s.name)) + '</b><span class="hint">' + esc(P("Sıradaki konu seçilmemiş", "No next topic set")) + "</span></div></li>";
      return '<li class="dh-cover"><div><b>' + esc(L(s.name)) + '</b><span class="hint">' + esc(L(cur.outcome.title)) + "</span></div>" +
        '<div class="dh-cover__act"><button class="btn btn--sm btn--primary" type="button" data-dh-cover="' + x.sid + '">' + App.icon("check") + esc(P("İşlendi", "Covered")) + "</button>" +
        '<a class="btn btn--sm btn--ghost" href="#/derse-hazirlik/program">' + esc(P("Başka konu", "Other topic")) + "</a></div></li>";
    }

    view.innerHTML = '<div class="page dh">' +
      '<div class="page-head"><div><h1>' + esc(P("Yarınki Derse Hazırlık", "Prepare for Tomorrow's Lessons")) + "</h1><p>" +
        esc(P("Derse girmeden 10 dakikalık ön çalışma: hap bilgiler, kavramlar, merak soruları ve bir örnek. İnternet gerekmez.", "A 10-minute warm-up before class: key points, terms, curiosity questions and one example. No internet needed.")) + "</p></div>" +
        '<div class="page-head__actions"><a class="btn" href="#/derse-hazirlik/program">' + App.icon("calendar") + esc(P("Ders programımı düzenle", "Edit my timetable")) + "</a>" +
        '<a class="btn" href="#/tekrar">' + App.icon("refresh") + esc(P("Tekrar listesi", "Review list")) + "</a></div></div>" +
      (todayLessons.length ? '<section class="card dh-today"><h2 class="card__title">' + esc(P("Bugün ne işlendi?", "What was covered today?")) + '</h2><p class="card__sub">' +
        esc(P("İşlenen konuyu işaretle: yarın tekrar listende çıkar ve sınıfın sıradaki konusu ilerler.", "Mark the covered topic: it shows up in your review list tomorrow and the class moves on to the next topic.")) + '</p><ul class="dh-covers">' +
        todayLessons.map(coverRow).join("") + "</ul></section>" : "") +
      (next ? '<h2 class="section-title">' + esc(when + " · " + dayNames()[next.day] + " · " + App.utils.fmtDate(nextKey)) +
          ' <small class="hint">' + esc(prepared.size + "/" + nextLessons.length + " " + P("ders hazır", "ready")) + "</small></h2>" +
          '<div class="dh-cards">' + nextLessons.map(prepCard).join("") + "</div>" : "") +
    "</div>";
    App.hydrateIcons(view);

    let busy = false;
    const onClick = async (e) => {
      const prep = e.target.closest("[data-dh-prep]"), cover = e.target.closest("[data-dh-cover]"), undo = e.target.closest("[data-dh-undo]");
      if ((!prep && !cover && !undo) || busy) return;
      busy = true;
      try {
        if (prep) {
          const list = new Set(r.prepared[nextKey] || []), sid = prep.dataset.dhPrep;
          if (list.has(sid)) list.delete(sid); else list.add(sid);
          r.prepared[nextKey] = [...list];
          await save(r);
        } else if (cover) {
          const sid = cover.dataset.dhCover, s = subj(sid), cur = pointer(r, s, done);
          if (!cur) return;
          const list = outcomesOf(s), idx = list.findIndex((x) => x.ref === cur.ref);
          r.covered[todayKey] = Object.assign({}, r.covered[todayKey], { [sid]: cur.ref });
          r.covered[todayKey]["_prev_" + sid] = Object.hasOwn(r.at, sid) ? r.at[sid] : AUTO;
          r.at[sid] = list[idx + 1] ? list[idx + 1].ref : null;
          await save(r);
          await queueReview(C().key(r.grade, sid, cur.unit.id, cur.outcome.id));
          App.ui.toast(P("Konu tekrar listene eklendi; yarın karşına çıkacak.", "Added to your review list; it comes back tomorrow."));
          window.dispatchEvent(new CustomEvent("da:review-queue"));
        } else {
          const sid = undo.dataset.dhUndo, day = r.covered[todayKey] || {}, ref = day[sid];
          if (!ref) return;
          const prev = day["_prev_" + sid];
          if (prev === undefined || prev === AUTO) delete r.at[sid]; else r.at[sid] = prev;
          delete day[sid]; delete day["_prev_" + sid];
          await save(r);
          await unqueueReview(r.grade + "/" + sid + "/" + ref);
          window.dispatchEvent(new CustomEvent("da:review-queue"));
        }
      } catch (err) {
        App.ui.toast(P("Kaydedilemedi. Tekrar dene.", "Could not save. Try again."), "error");
      } finally { busy = false; }
      if (alive()) App.router.refresh();
    };
    view.addEventListener("click", onClick);
    return () => view.removeEventListener("click", onClick);
  }

  /* ---------------- Rota ---------------- */
  let seq = 0;
  App.router.register("derse-hazirlik", async (view, params) => {
    const my = ++seq, path = App.router.current().path;
    const alive = () => my === seq && App.router.current().path === path;
    App.setTitle(P("Yarınki Derse Hazırlık", "Prepare for Tomorrow's Lessons"));
    return params[0] === "program" ? renderSetup(view, alive) : renderMain(view, alive);
  });

  App.classPrep = { extract, nextSchoolDay, lessonsOf, outcomesOf, normalize, load };
})();
