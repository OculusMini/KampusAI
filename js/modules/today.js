/* =========================================================
   today.js — "Bugün" ekranı   (#/bugun)

   Tek bakışta: şu an / sıradaki ders (Programım), bugünün akışı, tekrar
   zamanı gelen yanlışlar, odak süresi ve seri, YKS sayacı ve hedef,
   üzerinde çalışılması önerilen konu ve en sık yapılan hata türü.
   Sayfa açıkken her dakika kendini günceller.
   ========================================================= */
(function () {
  const { esc, toMinutes, durationText, weekdayIndex } = App.utils;
  const t = App.t, L = App.L;

  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  function greeting() {
    const h = new Date().getHours();
    return h < 5 ? t("today.hiNight") : h < 12 ? t("today.hiMorning") : h < 18 ? t("today.hiDay") : t("today.hiEvening");
  }

  /** Bugünün blokları (Programım), şimdiki ve sıradaki */
  async function todayBlocks() {
    const plan = await App.db.get("schedules", "user");
    const all = (plan && plan.blocks) || [];
    const day = weekdayIndex();
    const blocks = all.filter((b) => Number(b.day) === day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    const n = nowMin();
    const current = blocks.find((b) => toMinutes(b.start) <= n && n < toMinutes(b.end));
    const next = blocks.find((b) => toMinutes(b.start) > n);
    return { has: all.length > 0, blocks, current, next };
  }

  function topicLinks(block) {
    const candidate = block?.outcomeKey || block?.topicKey || block?.lessonKey || block?.key || block?.outcome?.key || block?.topic?.key;
    if (!candidate || !App.lessons?.find(candidate)) return "";
    const key = encodeURIComponent(candidate);
    return '<span class="tday-topic-links"><a href="#/konular/' + key + '">' + esc(t("today.topicLesson")) + '</a><a href="#/test/' + key + '">' + esc(t("today.topicQuiz")) + '</a></span>';
  }

  function dailyQueue(weaknesses, dueMistakes, dueChecks) {
    const rows = [];
    dueMistakes.slice(0, 5).forEach((item) => rows.push({ rank: 0, title: item.title, detail: item.detail, href: item.href || "#/yanlislar", type: t("today.queueMistake") }));
    dueChecks.slice(0, 5).forEach((item) => {
      const f = App.lessons?.find(item.topic);
      rows.push({ rank: 1, title: f ? L(f.outcome.title) : item.topic, detail: t("today.queueRetention"), href: "#/kalicilik/" + encodeURIComponent(item.id), type: t("today.queueRetention") });
    });
    weaknesses.slice(0, 3).forEach((row) => {
      const topic = row.topics.find((x) => x.key && App.lessons?.find(x.key));
      const base = topic?.key ? "#/konular/" + encodeURIComponent(topic.key) : "#/denemeler";
      rows.push({ rank: 2, title: row.name, detail: t("today.queueWeakness", { net: Number(row.net).toFixed(1) }), href: base, quiz: topic?.key ? "#/test/" + encodeURIComponent(topic.key) : "", type: t("today.queueMock") });
    });
    rows.sort((a, b) => a.rank - b.rank);
    if (!rows.length) return '<section class="card tday-card tday-queue"><h2>' + esc(t("today.queueTitle")) + '</h2><p class="hint">' + esc(t("today.queueEmpty")) + '</p><a class="btn" href="#/konular">' + esc(t("study.explore")) + '</a></section>';
    return '<section class="card tday-card tday-queue" data-today-queue><h2>' + App.icon("sparkle") + esc(t("today.queueTitle")) + '</h2><ol>' + rows.slice(0, 10).map((row) =>
      '<li><span class="badge">' + esc(row.type) + '</span> <a href="' + esc(row.href) + '"><strong>' + esc(row.title) + '</strong></a>' +
      (row.detail ? '<p class="hint">' + esc(row.detail) + '</p>' : "") +
      (row.quiz ? '<a class="btn btn--sm" href="' + esc(row.quiz) + '">' + esc(t("today.topicQuiz")) + '</a>' : "") + '</li>').join("") + '</ol></section>';
  }

  async function onlineAssignments() {
    try {
      if (!App.onlineClassroom) await App.lazy.load("onlineClass");
      return App.onlineClassroom?.pendingAssignments ? await App.onlineClassroom.pendingAssignments({ days: 7, limit: 8 }) : [];
    } catch (_) { return []; }
  }

  function assignmentsCard(assignments) {
    if (!assignments.length) return "";
    const now = Date.now();
    const deadlineLabel = (due) => due < now ? t("today.assignmentOverdue") : new Date(due).toDateString() === new Date().toDateString() ? t("today.assignmentToday") : t("today.assignmentSoon");
    return '<section class="card tday-card tday-assignments"><h2>' + App.icon("book") + esc(t("today.assignments")) + '</h2><ul>' + assignments.map((item) =>
      '<li><a class="card cl-item" href="' + esc(item.href) + '"><span><strong>' + esc(item.title) + '</strong><small>' + esc(item.className) + ' · ' + esc(new Date(item.due).toLocaleString(App.i18n.locale, { dateStyle: "short", timeStyle: "short" })) + '</small></span><span class="badge ' + (item.due < now ? 'badge--warn' : '') + '">' + esc(deadlineLabel(item.due)) + '</span></a></li>').join("") + '</ul><a class="btn btn--sm" href="#/odevlerim">' + esc(t("today.openAssignments")) + '</a></section>';
  }

  /** Eski App.today.suggestion API'si aynı öneri motoruna yönlenir. */
  async function suggestion() {
    const item = await App.study.recommend();
    return item.complete ? null : Object.assign({}, item, { why: t(item.reason, { pct: Math.round((item.accuracy || 0) * 100) }) });
  }

  function blockRow(b, state) {
    const color = ((App.data.scheduleKinds[b.kind] || App.data.scheduleKinds.ders) || {}).color;
    return '<li class="tday-block is-' + state + '" style="--c:' + color + '"><span class="tday-block__time">' + esc(b.start) + "–" + esc(b.end) + "</span>" +
      '<span class="tday-block__name">' + esc(L(b.subject)) + (L(b.note) ? " <small>" + esc(L(b.note)) + "</small>" : "") + topicLinks(b) + "</span>" +
      (state === "now" ? '<span class="badge badge--good">' + esc(t("today.nowBadge")) + "</span>" : state === "done" ? App.icon("check") : "") + "</li>";
  }

  async function render(view) {
    App.setTitle(t("today.title"));
    const [tb, focus, mc, mistakes, dueChecks, reviewItems, exams, assignmentRows] = await Promise.all([
      todayBlocks(), App.focus.stats(), App.mistakes.counts(), App.db.getAll("mistakes"),
      App.learningFollowup.list().catch(() => []),
      App.reviewQueue ? App.reviewQueue.list({ types: ["mistake"] }).catch(() => []) : Promise.resolve([]),
      App.db.getAll("exams").catch(() => []), onlineAssignments()
    ]);
    const name = (App.prefs.get("userName", "") || "").trim().split(/\s+/)[0];
    const dateText = new Date().toLocaleDateString(App.i18n.locale, { weekday: "long", day: "numeric", month: "long" });
    const n = nowMin();

    // Şimdi / sıradaki
    let nowCard;
    if (tb.current) {
      const left = toMinutes(tb.current.end) - n;
      nowCard = '<section class="card tday-now is-live" style="--c:' + ((App.data.scheduleKinds[tb.current.kind] || {}).color || "var(--accent)") + '">' +
        '<span class="tday-now__eyebrow">' + esc(t("today.now")) + "</span>" +
        '<h2 class="tday-now__title">' + esc(L(tb.current.subject)) + "</h2>" +
        '<p class="hint">' + esc(tb.current.start + "–" + tb.current.end + " · " + t("kind." + (tb.current.kind || "ders")) + (L(tb.current.note) ? " · " + L(tb.current.note) : "")) + "</p>" + topicLinks(tb.current) +
        '<p class="tday-now__left">' + esc(t("today.minsLeft", { n: left })) + "</p>" +
        '<button class="btn btn--primary" type="button" data-focus="' + esc(L(tb.current.subject)) + '">' + App.icon("play") + esc(t("today.startFocus")) + "</button></section>";
    } else if (tb.next) {
      const inMin = toMinutes(tb.next.start) - n;
      nowCard = '<section class="card tday-now">' +
        '<span class="tday-now__eyebrow">' + esc(t("today.next")) + "</span>" +
        '<h2 class="tday-now__title">' + esc(L(tb.next.subject)) + "</h2>" +
        '<p class="hint">' + esc(tb.next.start + "–" + tb.next.end + " · " + t("kind." + (tb.next.kind || "ders"))) + "</p>" + topicLinks(tb.next) +
        '<p class="tday-now__left">' + esc(inMin >= 60 ? t("today.inHours", { h: Math.floor(inMin / 60), m: inMin % 60 }) : t("today.inMins", { n: inMin })) + "</p>" +
        '<button class="btn" type="button" data-focus="' + esc(L(tb.next.subject)) + '">' + App.icon("timer") + esc(t("today.startEarly")) + "</button></section>";
    } else {
      nowCard = '<section class="card tday-now">' +
        '<span class="tday-now__eyebrow">' + esc(t("today.planTitle")) + "</span>" +
        '<h2 class="tday-now__title">' + esc(tb.has ? (tb.blocks.length ? t("today.dayDone") : t("today.noBlocksToday")) : t("today.noPlan")) + "</h2>" +
        '<p class="hint">' + esc(tb.has ? t("today.freeHint") : t("today.noPlanHint")) + "</p>" +
        '<div class="tday-actions">' + (tb.has ? '<button class="btn" type="button" data-focus="">' + App.icon("timer") + esc(t("today.freeFocus")) + "</button>"
          : '<a class="btn btn--primary" href="#/program/benim">' + App.icon("sparkle") + esc(t("today.makePlan")) + "</a>") + "</div></section>";
    }

    const flow = tb.blocks.length ? '<section class="card tday-card"><h3>' + App.icon("calendar") + esc(t("today.flow")) + '</h3><ol class="tday-flow">' +
      tb.blocks.map((b) => blockRow(b, b === tb.current ? "now" : toMinutes(b.end) <= n ? "done" : "later")).join("") + "</ol></section>" : "";

    // v1.42: birleşik tekrar kuyruğu (kart + yanlış + test + düzeltilen bilgi); yoksa eski yanlış sayısı
    const rq = App.reviewQueue ? await App.reviewQueue.summary().catch(() => null) : null;
    const review = rq ? '<a class="card tday-stat" href="#/tekrar">' + App.icon("refresh") +
      '<span class="tday-stat__n">' + rq.total + '</span><span class="tday-stat__l">' + esc(rq.total ? t("today.rqDue") : t("today.rqNone")) + "</span></a>"
      : '<a class="card tday-stat" href="#/yanlislar">' + App.icon("bookmark") +
      '<span class="tday-stat__n">' + mc.due + '</span><span class="tday-stat__l">' + esc(mc.due ? t("today.reviewDue") : t("today.reviewNone")) + "</span></a>";
    const focusStat = '<a class="card tday-stat" href="#/odak">' + App.icon("timer") +
      '<span class="tday-stat__n">' + esc(durationText(focus.today) || "0") + '</span><span class="tday-stat__l">' + esc(t("today.focusToday", { streak: focus.streak })) + "</span></a>";
    const days = App.goals.daysLeft();
    const g = App.goals.get();
    const tTarget = App.goals.targetTotal("TYT");
    const goalStat = '<a class="card tday-stat" href="#/denemeler">' + App.icon("flag") +
      '<span class="tday-stat__n">' + (days != null && days >= 0 ? days : "–") + '</span><span class="tday-stat__l">' +
      esc(t("today.daysToYks") + (g.estimated ? " " + t("goal.estimated") : "") + (tTarget != null ? " · " + t("today.target", { n: tTarget }) : "")) + "</span></a>";


    let errCard = "";
    const es = App.mistakes.errorStats(mistakes);
    if (es.top) {
      const c = App.mistakes.ERR[es.top].color;
      errCard = '<a class="card tday-card tday-err" href="#/yanlislar/tumu" style="--c:' + c + '"><h3>' + App.icon("chart") + esc(t("today.errTitle")) + "</h3>" +
        "<p><b>" + esc(t("mis.err.topTitle", { type: t("mis.err." + es.top), pct: Math.round(es.topShare * 100) })) + "</b> " + esc(t("mis.err.tip." + es.top)) + "</p></a>";
    }

    const weaknesses = App.examPlan ? App.examPlan.analyze(exams, "both").rows.filter((row) => row.exams > 0 && row.net !== null).sort((a, b) => b.lostNets - a.lostNets) : [];
    const guided = App.guided ? await App.guided.cardHtml() : "";
    const queueCard = dailyQueue(weaknesses, reviewItems, dueChecks);
    const assignmentHtml = assignmentsCard(assignmentRows);
    view.innerHTML =
      '<div class="page today">' +
        '<div class="page-head"><div><h1>' + esc(t("today.title")) + "</h1><p>" + esc(greeting() + (name ? ", " + name : "") + " · " + dateText) + "</p>" +
          (App.motivation ? '<p class="home-note home-note--left">' + App.icon("quote") + "<span>" + esc(App.motivation.today().text) + "</span></p>" : "") + "</div>" +
          '<div class="page-head__actions"><button class="btn btn--ai" type="button" id="todayAsk">' + App.icon("sparkle") + esc(t("today.ask")) + "</button></div></div>" +
        guided +
        '<div class="tday-grid">' +
          '<div class="tday-main">' + queueCard + assignmentHtml + nowCard + flow + "</div>" +
          '<div class="tday-side"><div class="tday-stats">' + review + focusStat + goalStat + "</div>" +
            errCard + "</div>" +
        "</div>" +
      "</div>";

    const onClick = (e) => {
      const f = e.target.closest("[data-focus]");
      if (f) {
        if (f.dataset.focus) App.focus.setSubject(f.dataset.focus);
        location.hash = "#/odak";
        setTimeout(() => App.focus.start(), 250);
        return;
      }
      if (e.target.closest("#todayAsk")) App.modules.assistant.startWith(t("ai.sugg.today"), null);

    };
    view.addEventListener("click", onClick);
    const stopListeners = ["exams", "mistakes", "meta"].map((store) => App.db.on(store, () => {
      if (location.hash === "#/bugun" && !document.querySelector(".modal-backdrop")) App.router.refresh();
    }));
    const classRefresh = () => { if (location.hash === "#/bugun") App.router.refresh(); };
    window.addEventListener("kampus:class-reports", classRefresh);

    // Her dakika güncelle (ders başladı/bitti)
    const minute = setInterval(() => { if (location.hash === "#/bugun" && !document.querySelector(".modal-backdrop")) App.router.refresh(); }, 60000);
    return () => { clearInterval(minute); stopListeners.forEach((stop) => stop()); window.removeEventListener("kampus:class-reports", classRefresh); view.removeEventListener("click", onClick); };
  }

  App.router.register("bugun", render);
  App.today = { todayBlocks, suggestion };
})();
