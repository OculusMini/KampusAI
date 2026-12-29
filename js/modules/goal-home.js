/* =========================================================
   goal-home.js — hedefe göre ana ekran (v1.81)

   Yeni kullanıcı 140'tan fazla araçla karşılaşıyordu. Ana ekrandaki "Hedefin ne?" kartı tek dokunuşla
   "Benim Alanım" kartlarını o hedefe uyan altı araçla doldurur; diğer araçlar menüde ve Tüm özellikler'de
   kalır. Seçim yalnız bu cihazda saklanır (homeGoal); Ana Panelim'den değiştirilir ya da kartlar elle düzenlenir.
   Açılış animasyonuna dokunmaz: kart ana ekranın içinde, açılış bittikten sonra görünür.

   App.goalHome = { GOALS, current(), apply(id), cardHtml(), headHtml(), panelHtml() }
   ========================================================= */
(function () {
  const esc = App.utils.esc;
  const T = (tr, en, de) => (App.i18n && App.i18n.pick ? App.i18n.pick(tr, en, de) : (App.i18n.lang === "en" ? en : tr));
  // widgets: ana ekran kartları (araç adresleri, sırayla); exam: Deneme Takibi'nde ilk açılacak tür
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

  /** Ana ekranda, hedef seçilmemişse ve kart kapatılmamışsa görünür */
  function cardHtml() {
    if (current() || App.prefs.get("homeGoalSkip", false)) return "";
    return '<section class="goal-card" data-goal-card aria-labelledby="goalCardTitle">' +
      '<div class="goal-card__head"><span class="goal-card__icon" aria-hidden="true">' + App.icon("compass") + "</span><div>" +
      '<h2 id="goalCardTitle">' + esc(T("Hedefin ne?", "What's your goal?")) + "</h2><p>" +
      esc(T("Seçimine göre ana ekranına altı araç yerleştirelim. Diğer araçlar menüde kalır; istediğin zaman Ana Panelim'den değiştirirsin.",
        "We'll put six tools on your home screen for it. Everything else stays in the menu; change it any time in My Dashboard.")) + "</p></div></div>" +
      '<button class="btn btn--primary goal-card__open" data-goal-open type="button" aria-expanded="false" aria-controls="goalHomeChoices">' +
        App.icon("compass") + esc(T("Hedef seç", "Choose a goal")) + App.icon("chevronD") + '</button>' +
      '<div class="goal-card__grid" id="goalHomeChoices">' + GOALS.map((g) => chip(g, false)).join("") + "</div>" +
      '<button type="button" class="btn btn--ghost btn--sm goal-card__skip" data-goal-skip>' + esc(T("Şimdilik geç", "Skip for now")) + "</button></section>";
  }
  /** "Benim Alanım" başlığındaki kısa hedef satırı */
  function headHtml() {
    const g = current();
    return g ? '<a class="goal-tag" href="#/panel" title="' + esc(T("Hedefi değiştir", "Change goal")) + '">' + App.icon(g.icon) + esc(T(...g.title)) + "</a>" : "";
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
      toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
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

  App.goalHome = { GOALS, current, apply, cardHtml, headHtml, panelHtml };
})();
