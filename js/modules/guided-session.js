/* =========================================================
   guided-session.js — Bugün ekranındaki "Başla" akışı

   Öğrenci seçim yapmaz: zamanı gelen tekrarlar → en zayıf konu → aynı konudan kısa test.
   Yaklaşık 20 dakikadır; süre öneridir, akış öğrencinin yerine hiçbir çalışmayı tamamlanmış saymaz.
   Adımlar var olan sayfaları açar (#/tekrar, #/konular/…, #/test/…); üstteki çubuk sıradaki adıma götürür,
   sonuç Bugün ekranında gösterilir. Durum cihazda "guided20" tercihinde durur, yapay zekâ çağrısı yapılmaz.
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const T = (tr, en, de) => App.i18n.pick(tr, en, de);
  const PREF = "guided20", LIMIT = 20 * 60000, TICK = 5000;
  const NAMES = {
    review: () => T("Zamanı gelen tekrarların", "Reviews that are due", "Fällige Wiederholungen"),
    lesson: () => T("Zayıf konunu oku", "Read your weak topic", "Lies dein schwaches Thema"),
    test: () => T("Kısa test", "Short quiz", "Kurzer Test")
  };
  const day = (d) => App.learnmap.dayKey(d || new Date());

  /** Saf plan: tekrar sayısı ve önerilen konu → en çok üç adım (tools/guided-session-check.mjs) */
  function plan(due, key) {
    const steps = [];
    if (due > 0) steps.push({ id: "review", href: "tekrar" });
    if (key) steps.push({ id: "lesson", href: "konular/" + key }, { id: "test", href: "test/" + key });
    return steps;
  }
  /** Sonuç: yalnız gerçekten yapılanlar (çözülen test, azalan tekrar) */
  function advice(s) {
    if (s.quiz) return s.quiz.correct / s.quiz.total >= 0.7 ? "good" : "again";
    return s.steps.some((x) => x.id === "test") ? "notest" : "reviewed";
  }
  function load() {
    const s = App.prefs.get(PREF, null);
    return s && s.day === day() && Array.isArray(s.steps) && s.steps.length ? s : null;
  }
  const save = (s) => App.prefs.set(PREF, s);
  const active = () => { const s = load(); return s && !s.endedAt ? s : null; };
  const topic = (key) => { const f = key && App.lessons.find(key); return f ? App.L(f.outcome.title) : ""; };
  const dueCount = () => App.reviewQueue.summary().then((x) => x.total).catch(() => 0);
  const minutes = (s) => Math.max(1, Math.round((s.ms || 0) / 60000));

  async function start() {
    const [due, pick] = await Promise.all([dueCount(), App.study.recommend().catch(() => ({ complete: true }))]);
    const key = pick.complete ? null : pick.key, steps = plan(due, key);
    if (!steps.length) { App.ui.toast(T("Bugünlük bekleyen çalışma yok. İstersen yeni bir konu aç.", "Nothing is waiting today. Open a new topic if you like.", "Heute wartet nichts. Öffne gern ein neues Thema.")); App.router.go("konular"); return; }
    save({ day: day(), startedAt: new Date().toISOString(), ms: 0, step: 0, steps, key, due, quiz: null, endedAt: null });
    App.router.go(steps[0].href);
  }
  async function next() {
    const s = active(); if (!s) return;
    if (s.step >= s.steps.length - 1) return finish();
    s.step++; save(s); App.router.go(s.steps[s.step].href);
  }
  async function finish() {
    const s = active(); if (!s) return;
    const left = s.steps[0].id === "review" ? await dueCount() : 0;
    s.reviewed = s.steps[0].id === "review" ? Math.max(0, s.due - left) : 0;
    s.endedAt = new Date().toISOString(); save(s);
    if (App.router.current().name === "bugun") App.router.refresh(); else App.router.go("bugun");
  }

  /* ---------------- Üstteki yol gösterici çubuk ---------------- */
  /** Çubuk yalnız akıştaki sayfalarda görünür; başka sayfaya geçen öğrenci rahatsız edilmez. */
  function onStep(s, r) {
    const step = s.steps[s.step];
    if (r.path === step.href) return true;
    return step.id === "review" && ["tekrar", "kartlar", "yanlislar"].includes(r.name);
  }
  function paintBar(r) {
    const old = document.getElementById("guidedBar"), s = active(), view = document.getElementById("view");
    if (!s || !r || !view || !onStep(s, r)) { old?.remove(); return; }
    const bar = old || document.createElement("section");
    bar.id = "guidedBar"; bar.className = "guided-bar no-print";
    bar.setAttribute("aria-label", T("Bugünkü çalışman", "Today's session", "Deine heutige Einheit"));
    const last = s.step === s.steps.length - 1, done = last && !!s.quiz;
    const upcoming = last ? T("Bitir ve sonucu gör", "Finish and see result", "Beenden und Ergebnis ansehen") : T("Sıradaki: ", "Next: ", "Weiter: ") + NAMES[s.steps[s.step + 1].id]();
    bar.innerHTML = '<div class="guided-bar__text"><b>' + (s.step + 1) + "/" + s.steps.length + " · " + esc(NAMES[s.steps[s.step].id]()) + "</b><span>" +
      esc((s.ms || 0) >= LIMIT ? T("20 dakika doldu, istediğin an bitirebilirsin", "20 minutes are up; finish whenever you like", "20 Minuten sind um; du kannst jederzeit aufhören")
        : T("Yaklaşık {n} dk kaldı", "About {n} min left", "Noch etwa {n} Min.").replace("{n}", Math.max(1, Math.ceil((LIMIT - (s.ms || 0)) / 60000)))) + "</span></div>" +
      '<div class="guided-bar__acts"><button type="button" class="btn ' + (!last || done ? "btn--primary" : "") + '" data-guided="next">' + esc(upcoming) + "</button>" +
      (last ? "" : '<button type="button" class="btn btn--ghost" data-guided="finish">' + esc(T("Bitir", "Finish", "Beenden")) + "</button>") + "</div>";
    if (!old) view.before(bar);
  }

  /* ---------------- Bugün kartı ---------------- */
  async function cardHtml() {
    const s = load();
    const wrap = (inner) => '<section class="card guided-card" id="guided20" aria-labelledby="guidedTitle">' + inner + "</section>";
    if (s && !s.endedAt) {
      return wrap('<div><h2 id="guidedTitle">' + esc(T("Çalışman sürüyor", "Your session is in progress", "Deine Einheit läuft")) + "</h2><p>" +
        esc((s.step + 1) + "/" + s.steps.length + " · " + NAMES[s.steps[s.step].id]() + (s.steps[s.step].id !== "review" && topic(s.key) ? " · " + topic(s.key) : "")) + "</p></div>" +
        '<div class="guided-card__acts"><button type="button" class="btn btn--primary guided-start" data-guided="resume">' + App.icon("play") + esc(T("Devam et", "Continue", "Weiter")) + "</button>" +
        '<button type="button" class="btn btn--ghost" data-guided="finish">' + esc(T("Bitir", "Finish", "Beenden")) + "</button></div>");
    }
    if (s) {
      const rows = [[T("Süre", "Time", "Zeit"), minutes(s) + " " + T("dk", "min", "Min.")]];
      if (s.steps[0].id === "review") rows.push([T("Tamamlanan tekrar", "Reviews done", "Erledigte Wiederholungen"), s.reviewed + " / " + s.due]);
      if (s.key) rows.push([T("Konu", "Topic", "Thema"), topic(s.key)]);
      if (s.steps.some((x) => x.id === "test")) rows.push([T("Kısa test", "Short quiz", "Kurzer Test"), s.quiz ? s.quiz.correct + " / " + s.quiz.total : T("çözülmedi", "not taken", "nicht gemacht")]);
      const text = {
        good: T("Bu konu oturuyor. Yarın sıradaki konuya geçersin.", "This topic is settling in. Tomorrow you move on to the next one.", "Dieses Thema sitzt langsam. Morgen geht es mit dem nächsten weiter."),
        again: T("Bu konu biraz daha tekrar istiyor. Yanlışların tekrar listene eklendi.", "This topic needs a little more review. Your mistakes were added to your review list.", "Dieses Thema braucht noch etwas Wiederholung. Deine Fehler stehen in der Wiederholungsliste."),
        notest: T("Testi çözmeden bitirdin; konuyu ne kadar bildiğini görmek için testi sonra çözebilirsin.", "You finished without the quiz; take it later to see how well you know the topic.", "Du hast ohne Test beendet; mach ihn später, um dein Wissen zu prüfen."),
        reviewed: T("Tekrarların için ayırdığın süre tamam.", "Your review time is done.", "Deine Wiederholungszeit ist geschafft.")
      }[advice(s)];
      return wrap('<div><h2 id="guidedTitle">' + App.icon("checkCircle") + esc(T("Bugünkü çalışmanın sonucu", "Today's session result", "Ergebnis deiner heutigen Einheit")) + '</h2><dl class="guided-result">' +
        rows.map(([k, v]) => "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>").join("") + "</dl><p>" + esc(text) + "</p></div>" +
        '<div class="guided-card__acts"><button type="button" class="btn guided-start" data-guided="start">' + App.icon("refresh") + esc(T("Bir tur daha", "Another round", "Noch eine Runde")) + "</button></div>");
    }
    return wrap('<div><h2 id="guidedTitle">' + esc(T("Bugün 20 dakika çalış", "Study for 20 minutes today", "Lerne heute 20 Minuten")) + "</h2><p>" +
      esc(T("Sen yalnızca başla. Sırayla tekrarların, zayıf bir konun ve kısa bir test açılır; sonunda sonucunu görürsün.",
        "Just start. Your due reviews, one weak topic and a short quiz open in order; you see your result at the end.",
        "Fang einfach an. Fällige Wiederholungen, ein schwaches Thema und ein kurzer Test öffnen sich nacheinander; am Ende siehst du dein Ergebnis.")) + "</p></div>" +
      '<div class="guided-card__acts"><button type="button" class="btn btn--primary guided-start" data-guided="start">' + App.icon("play") + esc(T("Başla", "Start", "Starten")) + "</button></div>");
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-guided]"); if (!b || b.disabled) return;
    const s = active();
    if (b.dataset.guided === "resume") { if (s) App.router.go(s.steps[s.step].href); return; }
    b.disabled = true;
    ({ start, next, finish })[b.dataset.guided]?.().catch((err) => { console.error(err); App.ui.toast(App.t("errorTitle"), "error"); }).finally(() => { b.disabled = false; });
  });
  window.addEventListener("da:route", (e) => paintBar(e.detail));
  App.i18n.onChange(() => paintBar(App.router.current()));
  // Akıştaki konunun testi kaydedilince sonuç akışa yazılır.
  App.db.on("quizzes", async () => {
    const s = active(); if (!s || !s.key) return;
    const row = (await App.db.getAll("quizzes")).filter((q) => q.key === s.key && !q.demo && q.total > 0 && String(q.date) >= s.startedAt).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    const now = active();
    if (!row || !now || now.startedAt !== s.startedAt) return;
    now.quiz = { correct: row.correct, total: row.total }; save(now); paintBar(App.router.current());
  });
  // Süre yalnız akış sayfası açık ve görünürken sayılır.
  setInterval(() => {
    const s = active();
    if (!s || document.hidden || !document.getElementById("guidedBar")) return;
    const before = Math.ceil((LIMIT - (s.ms || 0)) / 60000);
    s.ms = (s.ms || 0) + TICK; save(s);
    if (Math.ceil((LIMIT - s.ms) / 60000) !== before) paintBar(App.router.current());
  }, TICK);

  App.guided = { plan, advice, cardHtml, start, load };
})();
