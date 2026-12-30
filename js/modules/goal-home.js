/* =========================================================
   goal-home.js — hedefe göre ana ekran (v1.81)

   Ana ekrandaki başlangıç kartı tek bir eylem öne çıkarır; hedef seçilirse eylem ona göre değişir ve tek dokunuşla
   "Benim Alanım" kartlarını o hedefe uyan altı araçla doldurur; diğer araçlar menüde ve Tüm Araçlar'da
   kalır. Seçim yalnız bu cihazda saklanır (homeGoal); Ana Panelim'den değiştirilir ya da kartlar elle düzenlenir.
   Açılış animasyonuna dokunmaz: kart ana ekranın içinde, açılış bittikten sonra görünür.

   App.goalHome = { GOALS, current(), apply(id), cardHtml(), panelHtml() }
   ========================================================= */
(function () {
  const esc = App.utils.esc;
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : (App.i18n.lang === "en" ? en : tr));
  // widgets: ana ekran kartları (araç adresleri, sırayla); exam: Denemeler'de ilk açılacak tür
  const GOALS = [
    { id: "tyt", icon: "target", title: ["TYT'ye hazırlanıyorum", "Preparing for TYT"], desc: ["Deneme, tekrar ve soru çözümü", "Mock exams, reading and practice"],
      widgets: ["bugun", "denemeler", "konular", "tekrar", "soru-asistani", "cikmis-sorular"], exam: "TYT" },
    { id: "say", icon: "sMath", title: ["AYT Sayısal", "AYT Science & Maths"], desc: ["Matematik, fizik, kimya, biyoloji", "Maths, physics, chemistry, biology"],
      widgets: ["bugun", "denemeler", "konular", "formuller", "bilim-lab", "tekrar"], exam: "AYT" },
    { id: "ea", icon: "chart", title: ["AYT Eşit Ağırlık", "AYT Equal Weight"], desc: ["Matematik, edebiyat, tarih, coğrafya", "Maths, literature, history, geography"],
      widgets: ["bugun", "denemeler", "konular", "formuller", "cikmis-sorular", "tekrar"], exam: "AYT" },
    { id: "soz", icon: "book", title: ["AYT Sözel", "AYT Verbal"], desc: ["Edebiyat, tarih, coğrafya, felsefe", "Literature, history, geography, philosophy"],
      widgets: ["bugun", "denemeler", "konular", "zaman", "atlas", "tekrar"], exam: "AYT" },
    { id: "dil", icon: "sLang", title: ["Yabancı dil (YDT)", "Foreign language (YDT)"], desc: ["Konuşma, kelime kartları, dinleme", "Speaking, word cards, listening"],
      widgets: ["bugun", "konusma", "kartlar", "dinle-konus", "konular", "tekrar"] },
    { id: "okul", icon: "pen", title: ["Okul derslerim ve yazılılar", "School lessons and written exams"], desc: ["9–12. sınıf konular, yazılı provası", "Grade 9–12 lessons, written exam practice"],
      widgets: ["bugun", "konular", "yazili", "program", "tekrar", "sozlu-prova"] },
    { id: "kesif", icon: "lightbulb", title: ["Keşfetmek istiyorum", "I want to explore"], desc: ["Deneyler, haritalar ve oyunlar", "Experiments, maps and games"],
      widgets: ["bugun", "bilim-lab", "dunya-tarih", "oyunlar", "konular", "tekrar"] }
  ];
  const find = (id) => GOALS.find((g) => g.id === id) || null;
  const current = () => find(App.prefs.get("homeGoal", ""));
  const hasTool = (r) => App.hub && App.hub.TOOLS.some((x) => x[0] === r);

  /** Hedefi kaydeder ve ana ekran kartlarını o hedefin araçlarıyla değiştirir */
  function apply(id) {
    const g = find(id);
    if (!g) return false;
    App.prefs.set("homeGoal", g.id);
    App.prefs.set("homeWidgets", g.widgets.filter(hasTool));
    if (g.exam && !App.prefs.get("examType", "")) App.prefs.set("examType", g.exam);
    return true;
  }

  const chip = (g, on) => '<button type="button" class="goal-chip" data-goal-pick="' + g.id + '" aria-pressed="' + !!on + '">' +
    '<span class="goal-chip__icon" aria-hidden="true">' + App.icon(g.icon) + "</span><b>" + esc(T(...g.title)) + "</b><small>" + esc(T(...g.desc)) + "</small></button>";

  /* Hedefe göre tek başlangıç eylemi: [adres, simge, metin]. Sınav hedefleri ve hedefsiz öğrenci günlük çalışmayla başlar. */
  const START = {
    dil: () => ["konusma", "mic", T("Konuşma pratiğine başla", "Start speaking practice", "Sprechübung starten")],
    okul: () => ["konular", "book", T("Ders anlatımı aç", "Open a lesson", "Lektion öffnen")],
    kesif: () => ["bilim-lab", "lightbulb", T("İlk deneyini yap", "Run your first experiment", "Mach dein erstes Experiment")]
  };
  function startHtml(g) {
    const other = g && START[g.id] ? START[g.id]() : null;
    if (other) return '<a class="btn btn--primary goal-card__start" href="#/' + other[0] + '">' + App.icon(other[1]) + esc(other[2]) + "</a>";
    const running = App.guided && App.guided.load(), open = running && !running.endedAt;
    return '<button class="btn btn--primary goal-card__start" type="button" data-guided="' + (open ? "resume" : "start") + '">' + App.icon("play") +
      esc(open ? T("Çalışmana devam et", "Continue your session", "Einheit fortsetzen")
        : T("Bugün {n} dakika çalış", "Study {n} minutes today", "Heute {n} Minuten lernen").replace("{n}", App.guided ? App.guided.minutes() : 20)) + "</button>";
  }

  /** Ana ekranda yazı kutusunun altındaki başlangıç kartı: tek öne çıkan eylem ve istenince değişen hedef */
  function cardHtml() {
    const g = current(), asking = !g && !App.prefs.get("homeGoalSkip", false);
    const chips = '<div class="goal-card__grid goal-card__grid--compact" id="goalHomeChoices"' + (asking ? "" : " hidden") + ">" + GOALS.map((x) => chip(x, g && x.id === g.id)).join("") + "</div>";
    const themes = ["dark", "light"].map((id) => '<button type="button" class="btn btn--sm" data-start-theme="' + id + '" aria-pressed="' + (App.theme.current === id) + '">' +
      App.icon(App.theme.list[id].icon) + esc(App.t(App.theme.list[id].labelKey)) + "</button>").join("");
    return '<section class="goal-card" data-goal-card aria-labelledby="goalCardTitle"><div class="goal-card__head"><div>' +
      '<h2 id="goalCardTitle">' + esc(g ? T("Hedefin: ", "Your goal: ", "Dein Ziel: ") + T(...g.title) : asking ? T("Hedefin ne?", "What's your goal?", "Was ist dein Ziel?") : T("Bugün nereden başlayalım?", "Where shall we start today?", "Womit fangen wir heute an?")) + "</h2>" +
      (asking ? "<p>" + esc(T("Seçersen kısayolların ona göre dizilir. Seçmeden de başlayabilirsin.", "Pick one and your shortcuts follow it. You can also start without choosing.", "Wähle eins, dann passen sich deine Kurzwege an. Du kannst auch ohne Auswahl anfangen.")) + "</p>"
        : '<button class="goal-card__open" data-goal-open type="button" aria-expanded="false" aria-controls="goalHomeChoices">' +
          esc(g ? T("Hedefi değiştir", "Change goal", "Ziel ändern") : T("Hedef seç", "Choose a goal", "Ziel wählen")) + App.icon("chevronD") + "</button>") +
      "</div>" + startHtml(g) + "</div>" + chips +
      (asking ? '<div class="goal-card__foot"><span class="goal-card__themes" role="group" aria-label="' + esc(T("Görünüm", "Appearance", "Design")) + '">' + themes + "</span>" +
        '<button type="button" class="btn btn--ghost btn--sm goal-card__skip" data-goal-skip>' + esc(T("Şimdilik geç", "Skip for now", "Vorerst überspringen")) + "</button></div>" : "") + "</section>";
  }
  /** Ana Panelim sayfasındaki hedef seçimi */
  function panelHtml() {
    const g = current();
    return '<section class="goal-panel" aria-labelledby="goalPanelTitle"><h2 id="goalPanelTitle">' + esc(T("Çalışma hedefin", "Your study goal")) + "</h2><p class=\"hint\">" +
      esc(T("Bir hedef seçince ana ekran kartları o hedefe göre yeniden düzenlenir. Kartları aşağıdan elle de değiştirebilirsin.",
        "Picking a goal rearranges the home cards for it. You can still change the cards below by hand.")) + "</p>" +
      '<div class="goal-card__grid">' + GOALS.map((x) => chip(x, g && g.id === x.id)).join("") + "</div></section>";
  }

  /** Ana ekrandaki "Benim Alanım" bölümünü yerinde yeniler (sohbet ekranı yeniden çizilmez) */
  function repaintHome(from) {
    const home = from.closest(".home");
    if (!home || !App.smartHome) return App.router.refresh();
    const wrap = document.createElement("div");
    wrap.innerHTML = App.smartHome.html();
    const old = home.querySelectorAll("[data-goal-card], .v159-home");
    old.forEach((el, i) => (i === old.length - 1 ? el.replaceWith(...wrap.childNodes) : el.remove()));
    App.hydrateIcons(home);
  }
  document.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-goal-open]");
    if (toggle) {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      document.getElementById("goalHomeChoices").hidden = !open;
      return;
    }
    const theme = e.target.closest("[data-start-theme]");
    if (theme) {
      App.theme.set(theme.dataset.startTheme);
      document.querySelectorAll("[data-start-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b === theme)));
      return;
    }
    const pick = e.target.closest("[data-goal-pick]"), skip = e.target.closest("[data-goal-skip]");
    if (!pick && !skip) return;
    if (skip) { App.prefs.set("homeGoalSkip", true); repaintHome(skip); return; }
    if (!apply(pick.dataset.goalPick)) return;
    const g = current();
    App.ui.toast(T("Ana ekran hedefe göre düzenlendi: ", "Home arranged for: ") + T(...g.title));
    if (pick.closest(".goal-panel")) App.router.refresh();
    else repaintHome(pick);
  });

  App.goalHome = { GOALS, current, apply, cardHtml, panelHtml };
})();
