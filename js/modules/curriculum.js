/* =========================================================
   curriculum.js — Konu Anlatımı ve Kazanımlar
   #/konular                         → sınıflar
   #/konular/9                       → 9. sınıf dersleri
   #/konular/9/matematik             → üniteler ve kazanımlar
   #/konular/9/matematik/u1/k1       → kazanım sayfası (şablon)
   İlerleme: "progress" deposu, kişisel notlar: "notes" deposu
   ========================================================= */
(function () {
  const { esc } = App.utils;

  /** İçerik metni: HTML ile başlıyorsa izin listesinden geçirilerek (v1.64: kayıtlı/eşitlenmiş ders güvenilmez),
      değilse Markdown + LaTeX olarak çizilir */
  function lessonHtml(value) {
    const template = document.createElement("template");
    template.innerHTML = App.sanitize.html(value);
    template.content.querySelectorAll("figure, figcaption, img").forEach((visual) => visual.remove());
    return template;
  }

  const rich = (v) => {
    const s = L(v);
    return /^\s*</.test(s) ? lessonHtml(s).innerHTML : App.markdown.render(s);
  };
  /** Tek satırlık metin (liste maddesi, soru): dıştaki <p> kaldırılır */
  const richInline = (v) => rich(v).replace(/^<p>([\s\S]*)<\/p>$/, "$1");
  const C = App.data.curriculum;
  const hiddenSubjects = new Set(["gorsel", "muzik", "almanca", "saglik", "beden"]);
  const lessonSubjects = (grade) => grade.subjects.filter(subject => !hiddenSubjects.has(subject.id));
  const t = App.t, tn = App.tn, L = App.L;
  const T2 = (tr, en, de) => ((App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : (App.i18n.lang === "en" ? en : tr)));
  const textbookSubjects = new Set(["biyoloji", "cografya", "din", "edebiyat", "felsefe", "fizik", "inkilap", "kimya", "matematik", "tarih"]);

  async function progressMap() {
    const rows = await App.db.getAll("progress");
    const map = {};
    rows.forEach((r) => { if (r.done) map[r.id] = r; });
    return map;
  }

  function outcomesOf(subject) {
    const out = [];
    subject.units.forEach((u) => u.outcomes.forEach((k) => out.push({ unit: u, outcome: k })));
    return out;
  }

  function countSubject(grade, subject, done) {
    const list = outcomesOf(subject);
    const completed = list.filter((x) => done[C.key(grade.id, subject.id, x.unit.id, x.outcome.id)]).length;
    return { total: list.length, done: completed };
  }

  function crumbs(parts) {
    return '<nav class="crumbs" aria-label="' + esc(t("cur.breadcrumb")) + '">' + parts.map((p, i) =>
      (i ? '<span aria-hidden="true">›</span>' : "") + (p.href ? '<a href="' + p.href + '">' + esc(p.text) + "</a>" : "<span>" + esc(p.text) + "</span>")
    ).join("") + "</nav>";
  }

  function progressText(c) {
    if (!c.total) return t("cur.aiAvailable");
    return t("cur.progress", { done: c.done, total: c.total });
  }

  /* ---------------- Yapay zekâyla içerik üretimi ---------------- */
  const aiNote = (info, text, regenAttr) =>
    '<div class="ai-note">' + App.icon("sparkle") + "<span>" + esc(text) +
      (info && info.model ? ' <small>' + esc(info.model) + (info.date ? " · " + esc(App.utils.fmtDate(String(info.date).slice(0, 10))) : "") + "</small>" : "") + "</span>" +
      '<button class="btn btn--sm btn--ghost" type="button" ' + regenAttr + ">" + App.icon("refresh") + esc(t("cur.aiRegen")) + "</button></div>";

  function genCardHtml(title, hint) {
    return '<section class="card ai-gen" id="aiGen"><div class="stage"><span class="spinner"></span>' + App.icon("sparkle") +
      "<span>" + esc(title) + '</span><code id="aiGenModel" hidden></code><span class="stage__time" id="aiGenTime"></span></div>' +
      '<p class="hint">' + esc(hint) + "</p></section>";
  }

  /** Üretimi çalıştır; bitince sayfayı yeniden çiz. Kullanıcı sayfadan çıktıysa üretim yine tamamlanır ve kaydedilir. */
  async function runGeneration(view, job) {
    const myHash = location.hash;
    const started = Date.now();
    const tick = setInterval(() => { const el = view.querySelector("#aiGenTime"); if (el) el.textContent = t("ai.seconds", { n: Math.round((Date.now() - started) / 1000) }); }, 1000);
    try {
      await job((eng, model) => { const c = view.querySelector("#aiGenModel"); if (c && model) { c.hidden = false; c.textContent = model; } });
      clearInterval(tick);
      if (location.hash === myHash) App.router.refresh();
    } catch (e) {
      clearInterval(tick);
      if (location.hash !== myHash) return;
      const box = view.querySelector("#aiGen");
      if (!box) return;
      box.outerHTML = '<div class="msg__error" id="aiGen"><b>' + esc(t("cur.aiFailed")) + "</b><p>" + esc(App.quiz.errorText(e)) + '</p><div class="msg__error-actions">' +
        '<button class="btn btn--sm" type="button" id="aiRetry">' + App.icon("refresh") + esc(t("ai.retry")) + "</button></div></div>";
      App.hydrateIcons(view);
      view.querySelector("#aiRetry").addEventListener("click", () => App.router.refresh());
    }
  }

  /* ---------------- Ortak: ders kimliği ---------------- */
  const subjIco = (s, size) => '<span class="subj-ico' + (size ? " subj-ico--" + size : "") + '">' + App.icon(s.icon || "book") + "</span>";
  /** Dersin sıradaki (tamamlanmamış, içeriği olan) kazanımı */
  function nextOf(grade, subject, done) {
    const list = outcomesOf(subject);
    const x = list.find((y) => !done[C.key(grade.id, subject.id, y.unit.id, y.outcome.id)]);
    return x ? { unit: x.unit, outcome: x.outcome, href: "#/konular/" + [grade.id, subject.id, x.unit.id, x.outcome.id].join("/"), first: x === list[0] } : null;
  }
  const masteryMap = () => (App.roots ? App.roots.mastery().catch(() => new Map()) : Promise.resolve(new Map()));
  const mTag = (m) => (m && ["weak", "mid", "strong"].includes(m.status) ? '<span class="m-tag m-tag--' + m.status + '">' + esc(t("cur.m." + m.status)) + "</span>" : "");

  /* ---------------- Sınıflar ve dersler (tek sayfa) ---------------- */
  async function renderGrades(view, grade) {
    const done = await progressMap();
    if (!grade) grade = C.findGrade(App.prefs.get("curGrade", "")) || C.grades[0];
    App.prefs.set("curGrade", grade.id);
    const pct = (g) => {
      let total = 0, comp = 0;
      lessonSubjects(g).forEach((s) => { const c = countSubject(g, s, done); total += c.total; comp += c.done; });
      return total ? Math.round((comp / total) * 100) : 0;
    };
    view.innerHTML =
      '<div class="page">' +
        '<div class="page-head"><div><h1>' + esc(t("cur.title")) + "</h1><p>" + esc(t("cur.intro")) + "</p></div></div>" +
        '<nav class="grade-tabs" aria-label="' + esc(t("cur.gradePick")) + '">' + C.grades.map((g) =>
          '<a href="#/konular/' + g.id + '"' + (g.id === grade.id ? ' aria-current="page"' : "") + ">" + esc(C.gradeName(g)) + (pct(g) ? "<small>%" + pct(g) + "</small>" : "") + "</a>").join("") + "</nav>" +
        '<div class="subj-grid">' + lessonSubjects(grade).map((s) => {
          const c = countSubject(grade, s, done);
          const nx = c.total ? nextOf(grade, s, done) : null;
          return '<a class="subj-tile subj-' + s.id + '" href="#/konular/' + grade.id + "/" + s.id + '">' + subjIco(s) +
            '<span class="subj-tile__name">' + esc(L(s.name)) + '</span><span class="mobile-link-arrow" aria-hidden="true">' + App.icon("chevron") + '</span>' +
            '<span class="subj-tile__meta">' + esc(!c.total ? t("cur.aiAvailable") : c.done ? progressText(c) : t("cur.outcomeCount", { n: c.total })) + "</span>" +
            (c.done ? '<span class="subj-tile__bar"><span class="progress progress--subj"><i style="width:' + Math.round((c.done / c.total) * 100) + '%"></i></span></span>' : "") +
            (nx && c.done ? '<span class="subj-tile__next"><b>' + esc(t("cur.upNext")) + ":</b> " + esc(L(nx.outcome.title)) + "</span>" : "") +
          "</a>";
        }).join("") + "</div>" +
      "</div>";
  }
  const renderSubjects = (view, grade) => renderGrades(view, grade);

  /* ---------------- Üniteler ---------------- */
  async function renderUnits(view, grade, subject) {
    App.prefs.set("curGrade", grade.id);
    const [done, M] = await Promise.all([progressMap(), masteryMap()]);
    const c = countSubject(grade, subject, done);
    const nx = c.total ? nextOf(grade, subject, done) : null;
    // Hepsi bittiyse en zayıf konuyu öner
    let weakest = null;
    if (c.total && !nx) outcomesOf(subject).forEach((x) => {
      const k = C.key(grade.id, subject.id, x.unit.id, x.outcome.id), m = M.get(k);
      if (m && m.score != null && (!weakest || m.score < weakest.score)) weakest = { score: m.score, outcome: x.outcome, href: "#/konular/" + k };
    });
    const openUnit = nx ? nx.unit.id : (subject.units[0] || {}).id;
    const body = subject.units.length
      ? subject.units.map((u) => {
          const doneCount = u.outcomes.filter((k) => done[C.key(grade.id, subject.id, u.id, k.id)]).length;
          const n = u.outcomes.length;
          return '<details class="unit"' + (u.id === openUnit ? " open" : "") + ">" +
            '<summary><span class="unit__chev">' + App.icon("chevron") + '</span><span class="unit__name">' + esc(L(u.name)) + "</span>" +
            '<span class="unit__count">' + esc(!doneCount ? t("cur.outcomeCount", { n }) : doneCount === n ? t("cur.done") : doneCount + " / " + n) + "</span></summary>" +
            '<div class="outcomes">' + u.outcomes.map((k, i) => {
              const key = C.key(grade.id, subject.id, u.id, k.id);
              const isDone = !!done[key];
              return '<a class="outcome' + (isDone ? " is-done" : "") + '" href="#/konular/' + [grade.id, subject.id, u.id, k.id].join("/") + '">' +
                '<span class="outcome__no" aria-hidden="true">' + (i + 1) + "</span>" +
                '<span class="outcome__title">' + esc(L(k.title)) + "</span>" +
                mTag(M.get(key)) +
                (k.content ? (k.ai ? '<span class="badge badge--ai" title="' + esc(t("cur.aiMadeShort")) + '">' + App.icon("sparkle") + "</span>" : "") : '<span class="badge">' + esc(t("cur.aiBadge")) + "</span>") +
                '<span class="outcome__state" title="' + esc(isDone ? t("cur.done") : t("cur.notDone")) + '">' + App.icon(isDone ? "checkCircle" : "circle") + "</span>" +
              "</a>";
            }).join("") + "</div></details>";
        }).join("")
      : genCardHtml(t("cur.aiSyllabusMaking", { subject: L(subject.name) }), t("cur.aiSyllabusHint"));

    const cont = nx
      ? '<a class="subj-continue" href="' + nx.href + '">' + App.icon("play") + '<span class="subj-continue__text"><small>' + esc(nx.first ? t("cur.startHere") : t("cur.continue")) + "</small><b>" + esc(L(nx.outcome.title)) + "</b></span>" + '<span class="subj-continue__go">' + App.icon("chevron") + "</span></a>"
      : weakest ? '<a class="subj-continue" href="' + weakest.href + '">' + App.icon("refresh") + '<span class="subj-continue__text"><small>' + esc(t("cur.allDone") + " · " + t("cur.reviewWeak")) + "</small><b>" + esc(L(weakest.outcome.title)) + "</b></span>" + '<span class="subj-continue__go">' + App.icon("chevron") + "</span></a>" : "";

    const written = ["matematik", "fizik", "kimya", "biyoloji", "edebiyat", "tarih", "cografya", "inkilap"].includes(subject.id)
      ? '<a class="subj-continue subj-written" href="#/yazili/' + grade.id + "/" + subject.id + '">' + App.icon("pen") + '<span class="subj-continue__text"><small>' + esc(T2("Okul sınavın mı var?", "Have a school exam?", "Steht eine Klausur an?")) + "</small><b>" + esc(T2("Örnek yazılı sınavlar ve cevapları", "Sample written exams with answers", "Beispielklausuren mit Lösungen")) + '</b></span><span class="subj-continue__go">' + App.icon("chevron") + "</span></a>" : "";

    view.innerHTML =
      '<div class="page page--narrow subj-page subj-' + subject.id + '">' +
        crumbs([{ text: t("cur.title"), href: "#/konular" }, { text: C.gradeName(grade), href: "#/konular/" + grade.id }, { text: L(subject.name) }]) +
        '<div class="subj-head">' + subjIco(subject, "lg") + '<div class="subj-head__main">' +
          "<h1>" + esc(L(subject.name)) + "</h1>" +
          (c.total ? '<div class="subj-head__prog"><span class="progress progress--subj"><i style="width:' + Math.round((c.done / c.total) * 100) + '%"></i></span>' + esc(progressText(c)) + "</div>" : "") +
        "</div></div>" +
        (subject.ai ? aiNote(subject.ai, t("cur.aiSyllabusNote"), 'id="aiRegenSyl"') : "") +
        cont +
        body +
        written +
      "</div>";

    if (!subject.units.length) {
      runGeneration(view, (onStage) => App.lessons.generateSyllabus(grade.id, subject.id, { onStage }));
      return;
    }
    const regen = view.querySelector("#aiRegenSyl");
    if (regen) regen.addEventListener("click", async () => {
      if (!(await App.ui.confirm(t("cur.aiRegenSylConfirm"), t("cur.aiRegen")))) return;
      await App.lessons.removeSyllabus(grade.id, subject.id);
      App.router.refresh();
    });
  }

  /* ---------------- "Bu sayfada" içindekiler ---------------- */
  function buildToc(view) {
    const secs = Array.from(view.querySelectorAll(".lesson > section"));
    if (secs.length < 3) { view.querySelectorAll("[data-toc]").forEach((n) => n.remove()); return; }
    const items = secs.map((sec, i) => {
      sec.id = sec.id || "sec-" + i;
      let label = "";
      if (sec.classList.contains("lab-card")) label = t("cur.sec.lab");
      else if (sec.classList.contains("cards-card")) label = t("cur.sec.cards");
      else { const h = sec.querySelector("h2, .card__title, h3"); if (h) { const c = h.cloneNode(true); c.querySelectorAll("button, .badge").forEach((b) => b.remove()); label = c.textContent.trim(); } }
      if (sec.querySelector("#myNote")) label = t("cur.sec.notes");
      const main = sec.matches(".lesson__section--summary, .lesson__section--reading, .practice-hub") || !!sec.querySelector(":scope #myNote, .lesson-notes");
      return label ? { id: sec.id, main, label: label.length > 34 ? label.slice(0, 32) + "…" : label } : null;
    }).filter(Boolean);
    view.querySelectorAll("[data-toc]").forEach((nav) => {
      const links = (list) => list.map((x) => '<a href="#/' + esc(location.hash.replace(/^#\/?/, "")) + '" data-sec="' + x.id + '">' + esc(x.label) + "</a>").join("");
      const more = items.filter((x) => !x.main);
      // Herkes ilk bakışta anlasın: ana bölümler hep görünür, ek bölümler tek başlık altında (telefonda yalnız ana bölümler)
      nav.innerHTML = links(items.filter((x) => x.main)) + (more.length && !nav.classList.contains("toc--inline")
        ? '<details class="toc__more"><summary>' + esc(T2("Diğer bölümler", "More sections", "Weitere Abschnitte")) + " (" + more.length + ")</summary>" + links(more) + "</details>" : "");
      nav.addEventListener("click", (e) => {
        const a = e.target.closest("[data-sec]"); if (!a) return;
        e.preventDefault();
        const el = document.getElementById(a.dataset.sec);
        if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      });
    });
    // Görünen bölümü işaretle: ekranın üst üçte birini geçen son bölüm (en alta inilince sonuncusu)
    const root = document.getElementById("view");
    let last = null, raf = 0;
    const spy = () => {
      raf = 0;
      if (!view.contains(secs[0])) { root.removeEventListener("scroll", onScroll); return; }
      const line = window.innerHeight * 0.32;
      let cur = secs[0];
      secs.forEach((sec) => { if (sec.getBoundingClientRect().top <= line) cur = sec; });
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) cur = secs[secs.length - 1];
      if (cur === last) return;
      last = cur;
      const at = items.findIndex((x) => x.id === cur.id);
      const lastMain = items.slice(0, at + 1).filter((x) => x.main).pop();
      view.querySelectorAll("[data-toc] a").forEach((a) => {
        const on = a.dataset.sec === cur.id || (!!lastMain && a.dataset.sec === lastMain.id && !!a.closest(".toc--inline"));
        a.classList.toggle("is-on", on);
        if (on && a.closest(".toc--inline") && a.offsetParent) { const n = a.parentElement; n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2 }); }
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(spy); };
    root.addEventListener("scroll", onScroll, { passive: true });
    spy();
  }

  /* ---------------- Kazanım sayfası ---------------- */
  /** v1.81: Kartlar, Test, Bana anlat ve Çözüm kontrol ayrı ayrı kartlardı (kalabalık). Tek "Kendini dene" bölümünde
      üstte mod seçilir, altında yalnız o aracın paneli açılır. Her araç kendi kartını üretmeye ve bağlamaya devam eder;
      son seçilen mod cihazda hatırlanır (practiceMode). modes: [kimlik, simge, ad, kısa açıklama, kart HTML'i] */
  function practiceHub(modes) {
    const list = modes.filter((m) => m[4]);
    if (!list.length) return "";
    const saved = App.prefs.get("practiceMode", "test");
    const cur = (list.find((m) => m[0] === saved) || list.find((m) => m[0] === "test") || list[0])[0];
    return '<section class="card lesson__section practice-hub" data-practice>' +
      "<h2>" + App.icon("target") + esc(T2("Kendini dene", "Try it yourself", "Teste dich selbst")) + "</h2>" +
      '<p class="hint practice-hub__lead">' + esc(T2("Nasıl çalışmak istersin? Birini seç, hemen altında açılsın.", "How would you like to practise? Pick one and it opens right below.", "Wie möchtest du üben? Wähle etwas aus, es öffnet sich direkt darunter.")) + "</p>" +
      '<div class="practice-hub__modes" role="tablist" aria-label="' + esc(T2("Çalışma modu", "Practice mode")) + '">' +
      list.map(([id, icon, title, sub]) => '<button type="button" role="tab" class="practice-hub__mode" id="pm-' + id + '" data-practice-mode="' + id + '" aria-controls="pp-' + id + '" aria-selected="' + (id === cur) + '" tabindex="' + (id === cur ? 0 : -1) + '">' +
        App.icon(icon) + "<span><b>" + esc(title) + "</b><small>" + esc(sub) + "</small></span></button>").join("") + "</div>" +
      list.map(([id, , , , html]) => '<div class="practice-hub__panel" role="tabpanel" id="pp-' + id + '" aria-labelledby="pm-' + id + '" data-practice-panel="' + id + '"' + (id === cur ? "" : " hidden") + ">" + html + "</div>").join("") +
      "</section>";
  }
  function bindPracticeHub(view) {
    const hub = view.querySelector("[data-practice]");
    if (!hub) return;
    const tabs = Array.from(hub.querySelectorAll("[data-practice-mode]"));
    const select = (id, focus) => {
      tabs.forEach((b) => { const on = b.dataset.practiceMode === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      hub.querySelectorAll("[data-practice-panel]").forEach((p) => { p.hidden = p.dataset.practicePanel !== id; });
      App.prefs.set("practiceMode", id);
    };
    hub.addEventListener("click", (e) => { const b = e.target.closest("[data-practice-mode]"); if (b) select(b.dataset.practiceMode); });
    // Klavye: sekme listesinde ok tuşları, Home/End
    hub.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const j = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % tabs.length : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (j < 0) return;
      e.preventDefault();
      select(tabs[j].dataset.practiceMode, true);
    });
  }

  function textbookTopic(key) {
    const book = App.data["textbook" + key.split("/")[0]];
    const topic = book && book.topics[key];
    return topic ? {book, topic} : null;
  }

  function textbookHtml(entry) {
    if (!entry) return "";
    const {book, topic} = entry;
    const source = book.sources[topic.source];
    return '<div lang="tr"><h3>' + esc(topic.heading) + '</h3><p>' + esc(topic.explanation) +
      '</p><h3>Uygulama ve kontrol</h3><p>' + esc(topic.review) + '</p></div>' +
      '<p class="hint"><cite lang="tr">MEB · ' + esc(source.title) + '</cite>' +
      (source.isbn ? ' · ISBN ' + esc(source.isbn) : "") + ' · ' +
      esc(T2("PDF sayfaları", "PDF pages", "PDF-Seiten")) + " " + esc(topic.pages) + "</p>";
  }

  function lessonNotesHtml(note, key) {
    const saved = typeof note?.text === "string" && note.text.trim();
    return '<div class="lesson-notes">' +
      (saved ? '<details class="lesson-notes__saved"><summary>' +
        esc(T2("Notu göster", "Show note", "Notiz anzeigen")) + '</summary>' +
        '<div class="documents-note-preview" id="myNote">' + esc(note.text) + "</div></details>" : "") +
      '<div class="lesson-ask">' +
      '<form data-lesson-ask>' +
      '<label for="lessonQuestion">' + esc(T2("Bu konuyla ilgili soru sor", "Ask about this topic", "Frage zu diesem Thema")) + "</label>" +
      '<textarea class="textarea" id="lessonQuestion" rows="2" maxlength="800" required aria-describedby="lessonAskPrivacy"></textarea>' +
      '<div class="lesson-ask__actions"><button class="btn btn--primary btn--sm" type="submit">' +
      App.icon("sparkle") + esc(T2("Yapay zekâya sor", "Ask AI", "KI fragen")) + "</button></div>" +
      '<p class="hint" id="lessonAskPrivacy">' + esc(T2(
        "Yapay zekâ sorunu ve ders metninden kısa bir bölümü kullanır. Kişisel notların gönderilmez.",
        "AI uses your question and a short lesson excerpt. Your personal notes stay private.",
        "Die KI verwendet deine Frage und einen kurzen Lerntextauszug. Deine persönlichen Notizen bleiben privat."
      )) + "</p></form>" +
      '<p class="hint" data-lesson-ask-status role="status"></p>' +
      '<div class="lesson-ask__thread" data-lesson-ask-thread role="log" aria-label="' +
      esc(T2("Konu sohbeti", "Topic chat", "Themenchat")) + '" hidden></div></div></div>';
  }

  function bindLessonQuestion(view, grade, subject, unit, outcome, bookTopic) {
    const form = view.querySelector("[data-lesson-ask]");
    const input = form.querySelector("textarea");
    const button = form.querySelector('button[type="submit"]');
    const status = view.querySelector("[data-lesson-ask-status]");
    const thread = view.querySelector("[data-lesson-ask-thread]");
    const session = {};
    const history = [];
    let request = null;

    const content = outcome.content;
    const mainText = L(content?.anlatim || "");
    const excerpt = [
      bookTopic?.heading, bookTopic?.explanation, bookTopic?.review,
      ...((content?.ozet || []).map(L)),
      /^\s*</.test(mainText) ? lessonHtml(mainText).content.textContent : mainText
    ].filter(Boolean).join("\n\n").slice(0, 4200);

    function addAnswer(question, answer) {
      const turn = document.createElement("article");
      turn.className = "lesson-ask__turn";
      const heading = document.createElement("p");
      heading.className = "lesson-ask__question";
      heading.textContent = question;
      const body = document.createElement("div");
      body.className = "md lesson-ask__answer";
      body.innerHTML = App.markdown.render(answer);
      turn.append(heading, body);
      const experiment = App.experimentQuestion?.action(question);
      if (experiment) turn.append(experiment);
      if (excerpt) {
        const source = document.createElement("details");
        source.className = "context-note";
        const label = document.createElement("summary");
        label.textContent = T2("Ders kaynağı · ", "Lesson source · ") + L(outcome.title);
        const quote = document.createElement("p");
        quote.textContent = excerpt;
        source.append(label, quote);
        turn.append(source);
      }
      thread.hidden = false;
      thread.append(turn);
      if (thread.childElementCount > 6) thread.firstElementChild.remove();
      thread.scrollTop = thread.scrollHeight - turn.offsetHeight;
    }

    async function onSubmit(event) {
      event.preventDefault();
      const question = input.value.trim();
      if (!question || request) return;
      App.trainingContributions?.capture({ kind: "lesson", text: question, grade: Number(grade.id), subject: L(subject.name) });

      request = new AbortController();
      const { signal } = request;
      button.disabled = true;
      input.readOnly = true;
      status.textContent = T2("Yanıt hazırlanıyor…", "Preparing an answer…", "Antwort wird vorbereitet…");
      const prompt = [
        "Use the lesson excerpt to answer the student's question briefly and clearly. Reply in the language of the question. If the excerpt does not support the answer, say so.",
        "Topic: " + [L(subject.name), L(unit.name), L(outcome.title)].join(" / "),
        excerpt ? "Lesson excerpt:\n" + excerpt : "",
        "Question:\n" + question
      ].filter(Boolean).join("\n\n");
      const failed = T2("Yanıt alınamadı. Tekrar deneyebilirsin.", "No answer received. Try again.", "Keine Antwort erhalten. Versuche es erneut.");

      try {
        const result = await App.ai.run({ session, text: prompt, history: history.slice(-4), lessonContext: true, useData: false, signal });
        if (signal.aborted) return;
        const answer = result.text?.trim();
        if (!answer) {
          status.textContent = failed;
          return;
        }
        addAnswer(question, answer);
        history.push({ role: "user", text: question }, { role: "assistant", text: answer });
        if (history.length > 4) history.splice(0, 2);
        input.value = "";
        status.textContent = "";
      } catch {
        if (!signal.aborted) status.textContent = failed;
      } finally {
        request = null;
        if (!signal.aborted) {
          button.disabled = false;
          input.readOnly = false;
        }
      }
    }

    form.addEventListener("submit", onSubmit);
    return () => {
      request?.abort();
      form.removeEventListener("submit", onSubmit);
    };
  }

  async function renderOutcome(view, grade, subject, unit, outcome) {
    const key = C.key(grade.id, subject.id, unit.id, outcome.id);
    const loadTextbook = ["9", "10", "11", "12"].includes(grade.id) && textbookSubjects.has(subject.id) && !App.data["textbook" + grade.id]
      ? App.utils.loadScript("js/data/textbook-" + grade.id + ".js").catch(() => {}) : null;
    const [prog, note] = await Promise.all([App.db.get("progress", key), App.db.get("notes", key), loadTextbook]);
    const bookEntry = textbookTopic(key);
    const textbook = textbookHtml(bookEntry);
    let isDone = !!(prog && prog.done);
    const ct = outcome.content;
    const visual = App.lessonVisuals.describe(key, outcome, subject.id, bookEntry);
    const visualTitles = {
      archive: T2("Gerçek kaynaktan incele", "Inspect the original source", "Originalquelle betrachten"),
      textbook: T2("Kitaptaki şekli incele", "Inspect the textbook figure", "Abbildung aus dem Schulbuch ansehen"),
      model: T2("Konuyu bir modelle gör", "See the topic as a model", "Thema am Modell betrachten")
    };

    const flat = outcomesOf(subject);
    const idx = flat.findIndex((x) => x.unit.id === unit.id && x.outcome.id === outcome.id);
    const prev = flat[idx - 1], next = flat[idx + 1];
    const link = (x) => "#/konular/" + [grade.id, subject.id, x.unit.id, x.outcome.id].join("/");

    // İngilizce arayüzde içeriğin İngilizcesi yoksa kullanıcıya belirt
    const missingLang = ct && App.i18n.lang !== "tr" && !App.i18n.has(ct.anlatim);

    const [quizCard, feyCard, chkCard, rootCard, cardsCard, fmCard] = await Promise.all([
      ct && App.quiz ? App.quiz.cardHtml(key, "#/test/" + key) : "",
      ct && App.feynman ? App.feynman.cardHtml(key, "#/anlat/" + key) : "",
      ct && App.check ? App.check.cardHtml(key) : "",
      App.roots ? App.roots.cardHtml(key).catch(() => "") : "",
      ct && App.cards ? App.cards.cardHtml(key).catch(() => "") : "",
      App.formuller ? App.formuller.cardHtml(key).catch(() => "") : ""
    ]);
    const prerequisiteCheck = App.learningDiagnostics.button(key);
    const ksCard = subject.id === "ingilizce" && App.konusma ? App.konusma.cardHtml(unit) : "";
    const labCards = ksCard + fmCard + (App.learningTools ? App.learningTools.sectionHtml(key) : "") + (App.labs ? App.labs.sectionHtml(key) : "");
    // Okunabilir bölümlerde "Dinle" düğmesi (erişilebilirlik: sesli okuma)
    const section = (icon, title, inner, listen, className = "") =>
      '<section class="card lesson__section ' + className + '"' + (listen ? " data-read-scope" : "") + "><h2>" + App.icon(icon) + esc(title) + (listen && App.a11y ? App.a11y.listenBtnHtml() : "") + '</h2><div class="lesson__body md">' + inner + "</div></section>";
    const summary = ct?.ozet?.length
      ? section("lightbulb", T2("Kısa özet", "Quick summary", "Kurzüberblick"),
          '<ul class="facts">' + ct.ozet.map((s) => "<li>" + richInline(s) + "</li>").join("") + "</ul>",
          true, "lesson__section--summary")
      : "";
    const soon = '<p class="placeholder">' + esc(t("cur.contentSoon")) + "</p>";

    const pos = idx + 1, total = flat.length;
    view.innerHTML =
      '<div class="page page--narrow lesson-page subj-' + subject.id + '"><div class="lesson-main">' +
        '<div class="page-head"><div>' +
          crumbs([
            { text: C.gradeName(grade), href: "#/konular/" + grade.id },
            { text: L(subject.name), href: "#/konular/" + grade.id + "/" + subject.id },
            { text: L(unit.name) }
          ]) +
          '<h1 style="margin-top:8px;font-size:24px;line-height:1.3">' + esc(L(outcome.title)) + "</h1>" +
          
        "</div>" +
        '<div class="page-head__actions">' + (ct && ct.anlatim && App.podcast ? '<a class="btn" href="#/podcast/' + key + '" title="' + esc(T2("Bu konuyu iki sesli sohbet olarak dinle", "Listen to this topic as a two-voice chat")) + '">🎧 ' + esc(T2("Sesli dinle", "Listen", "Anhören")) + "</a>" : "") + '<button class="btn' + (isDone ? "" : " btn--primary") + '" type="button" id="toggleDone"></button></div></div>' +

        '<nav class="toc toc--inline" data-toc aria-label="' + esc(t("cur.onPage")) + '"></nav>' +
        (missingLang ? '<p class="hint" style="margin:-8px 0 14px">' + esc(t("cur.onlyTurkish")) + "</p>" : "") +

        (outcome.ai ? aiNote(outcome.ai, t("cur.aiLessonNote"), 'id="aiRegenLes"') : "") +
        '<div class="lesson">' + rootCard + summary +
          (!ct ? genCardHtml(t("cur.aiLessonMaking"), t("cur.aiLessonHint")) :
          section("book", t("cur.lesson"), ct.anlatim ? rich(ct.anlatim) : soon, !!ct.anlatim, "lesson__section--reading")) +
          (textbook ? section("book", T2("Ders kitabından", "From the textbook", "Aus dem Schulbuch"), textbook, true) : "") +
          (visual ? '<section class="card lesson__section lesson-visual" data-lesson-visual="' + visual.kind +
            '"><h2>' + App.icon("image") + esc(visualTitles[visual.kind]) +
            '</h2>' + visual.html + '</section>' : "") +
          labCards + (prerequisiteCheck ? '<section class="card lesson__section prereq-check">' + prerequisiteCheck + '</section>' : '') +
          practiceHub([
            ["kartlar", "layers", T2("Kartlar", "Cards"), T2("Önemli bilgileri tekrar et", "Review the key facts", "Wichtiges wiederholen"), cardsCard],
            ["test", "quiz", T2("Test", "Quiz"), T2("Konuyla ilgili sorular", "Questions on this topic", "Fragen zum Thema"), quizCard],
            ["anlat", "mic", T2("Bana Öğret", "Teach Me", "Erklär es mir"), T2("Konuyu kendi cümlelerinle söyle", "In your own words", "In eigenen Worten"), feyCard],
            ["kontrol", "scan", T2("Çözümüme bak", "Check my solution", "Lösung prüfen"), T2("Defterindeki çözümün fotoğrafını çek", "Take a photo of your work", "Foto deiner Lösung machen"), chkCard]
          ]) +
          section("note", t("cur.myNotes"), lessonNotesHtml(note, key)) +
        "</div>" +

        (/^(?!EK)[A-ZÇĞİÖŞÜ]/.test(outcome.code || "") ? '<p class="hint lesson-code">' + esc(T2("Öğretim programındaki kodu", "Curriculum code", "Lehrplancode")) + ": " + esc(outcome.code) + (outcome.kazanim ? " · " + esc(L(outcome.kazanim)) : "") + "</p>" : "") +
        '<nav class="lesson-nav">' +
          (prev ? '<a class="btn" href="' + link(prev) + '">' + App.icon("chevronL") + esc(t("cur.prev")) + "</a>" : "<span></span>") +
          (next ? '<a class="btn btn--next" href="' + link(next) + '"><span><small>' + esc(t("cur.next")) + "</small>" + esc(L(next.outcome.title)) + "</span>" + App.icon("chevron") + "</a>" : "") +
        "</nav>" +
        // Telefonda alt çubuk: önceki/sonraki, test, anlat ve "tamamlandı" başparmağın altında
        (ct ? '<nav class="lesson-dock" aria-label="' + esc(t("cur.dock")) + '">' +
          (prev ? '<a class="lesson-dock__btn" href="' + link(prev) + '">' + App.icon("chevronL") + "<span>" + esc(t("cur.dockPrev")) + "</span></a>" : '<span class="lesson-dock__btn is-off" aria-hidden="true"></span>') +
          '<a class="lesson-dock__btn" href="#/test/' + key + '">' + App.icon("quiz") + "<span>" + esc(t("cur.dockQuiz")) + "</span></a>" +
          '<a class="lesson-dock__btn" href="#/anlat/' + key + '">' + App.icon("mic") + "<span>" + esc(t("cur.dockExplain")) + "</span></a>" +
          '<button class="lesson-dock__btn" type="button" id="dockDone"></button>' +
          (next ? '<a class="lesson-dock__btn" href="' + link(next) + '">' + App.icon("chevron") + "<span>" + esc(t("cur.dockNext")) + "</span></a>" : '<span class="lesson-dock__btn is-off" aria-hidden="true"></span>') +
        "</nav>" : "") +
      "</div>" +
      // Geniş ekranda sağ sütun: konum, bu sayfada, kısayollar
      '<aside class="lesson-aside" aria-label="' + esc(t("cur.onPage")) + '">' +
        '<div class="lesson-aside__pos"><span>' + subjIco(subject, "sm") + " " + esc(t("cur.pos", { i: pos, n: total })) + '</span><span class="progress progress--subj"><i style="width:' + Math.round((pos / total) * 100) + '%"></i></span></div>' +
        '<nav class="toc" data-toc></nav>' +
        (ct ? '<div class="lesson-aside__acts"><a class="btn btn--sm" href="#/test/' + key + '">' + App.icon("quiz") + esc(T2("Test çöz", "Take a quiz", "Test machen")) + "</a>" +
          '<a class="btn btn--sm" href="#/anlat/' + key + '">' + App.icon("mic") + esc(T2("Bana Öğret", "Teach Me", "Erklär es mir")) + "</a>" +
          (App.cards && App.cards.buildFor(key).length ? '<a class="btn btn--sm" href="#/kartlar/konu/' + key + '">' + App.icon("layers") + esc(T2("Kartlarla tekrar et", "Review with cards", "Mit Karten wiederholen")) + "</a>" : "") +
          (App.meslek && App.meslek.useCount(subject.id, outcome.title) ? '<a class="btn btn--sm" href="#/meslek/k/' + key + '">' + App.icon("compass") + esc(T2("Hangi meslekte?", "Used in careers")) + "</a>" : "") + "</div>" : "") +
        '<div class="lesson-aside__nav">' + (prev ? '<a class="btn btn--sm" href="' + link(prev) + '" title="' + esc(L(prev.outcome.title)) + '">' + App.icon("chevronL") + esc(t("cur.prev")) + "</a>" : "") +
          (next ? '<a class="btn btn--sm" href="' + link(next) + '" title="' + esc(L(next.outcome.title)) + '">' + esc(t("cur.next")) + App.icon("chevron") + "</a>" : "") + "</div>" +
      "</aside>" +
      "</div>";
    buildToc(view);

    if (!ct) runGeneration(view, (onStage) => App.lessons.generateLesson(key, { onStage }));
    const regenLes = view.querySelector("#aiRegenLes");
    if (regenLes) regenLes.addEventListener("click", async () => {
      if (!(await App.ui.confirm(t("cur.aiRegenLesConfirm"), t("cur.aiRegen")))) return;
      await App.lessons.removeLesson(key);
      App.router.refresh();
    });

    bindPracticeHub(view);
    if (App.cards) App.cards.bindCard(view);
    if (App.labs) App.labs.mountIn(view, key);
    const toolsCleanup=App.learningTools ? App.learningTools.bind(view) : ()=>{};
    const lessonQuestionCleanup = bindLessonQuestion(view, grade, subject, unit, outcome, bookEntry?.topic);
    // Bölüm başına etiketli bilim görselleri (geniş ekranda metnin yanında, dar ekranda altında)
    try { App.sectionVisuals?.enhance(view, subject.id); } catch (error) { console.error("[section-visuals]", error); }
    // Konuya özel çizimler (akış, grafik, harita, şema…) ait oldukları bölümün altına yerleşir
    try { App.lessonDiagrams?.enhance(view, ct); } catch (error) { console.error("[lesson-diagrams]", error); }
    const visualCleanup = App.lessonVisuals.bind(view);

    const btn = view.querySelector("#toggleDone");
    const paint = () => {
      btn.innerHTML = App.icon(isDone ? "checkCircle" : "check") + esc(isDone ? t("cur.done") : t("cur.markDone"));
      btn.classList.toggle("btn--primary", !isDone);
      btn.classList.toggle("badge--good", isDone);
      const dd = view.querySelector("#dockDone");
      if (dd) {
        dd.innerHTML = App.icon(isDone ? "checkCircle" : "check") + "<span>" + esc(isDone ? t("cur.dockDone") : t("cur.dockMark")) + "</span>";
        dd.classList.toggle("is-on", isDone);
        dd.setAttribute("aria-pressed", String(isDone));
      }
    };
    const dockDone = view.querySelector("#dockDone");
    if (dockDone) dockDone.addEventListener("click", () => btn.click());
    paint();
    btn.addEventListener("click", async () => {
      isDone = !isDone;
      if (isDone) await App.db.put("progress", { id: key, done: true, at: new Date().toISOString() });
      else await App.db.remove("progress", key);
      paint();
      App.ui.toast(isDone ? t("cur.toastDone") : t("cur.toastUndone"));
    });
    return () => {
      visualCleanup();
      lessonQuestionCleanup();
      toolsCleanup();
    };
  }

  App.router.register("konular", async (view, p) => {
    App.setTitle(t("cur.title"));
    if (!p[0]) return renderGrades(view);
    const grade = C.findGrade(p[0]);
    if (!grade) return renderGrades(view);
    if (!p[1]) return renderSubjects(view, grade);
    const subject = C.findSubject(p[0], p[1]);
    if (!subject || hiddenSubjects.has(subject.id)) return renderSubjects(view, grade);
    if (!p[2]) return renderUnits(view, grade, subject);
    const unit = subject.units.find((u) => u.id === p[2]);
    const outcome = unit && unit.outcomes.find((k) => k.id === p[3]);
    if (!outcome) return renderUnits(view, grade, subject);
    return renderOutcome(view, grade, subject, unit, outcome);
  });
  App.curriculumView = { lessonSubjects };
})();
