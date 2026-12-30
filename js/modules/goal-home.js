/* =========================================================
   goal-home.js — hedefe göre ana ekran (v1.81)

   Ana ekranda mesaj kutusunun altında başlama düğmesi ve öğrencinin favorileri durur (Favorilerim sayfasıyla aynı liste); hedef seçilirse düğmenin eylemi ona göre değişir.
   Hedef ve kısayol kartları Ana Panelim'dedir. Seçim yalnız bu cihazda saklanır (homeGoal).

   App.goalHome = { GOALS, current(), apply(id), startHtml(), favoritesHtml(), panelHtml() }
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
  function startHtml() {
    const g = current();
    const other = g && START[g.id] ? START[g.id]() : null;
    if (other) return '<a class="btn btn--primary home__start" href="#/' + other[0] + '">' + App.icon(other[1]) + esc(other[2]) + "</a>";
    const running = App.guided && App.guided.load(), open = running && !running.endedAt;
    return '<button class="btn btn--primary home__start" type="button" data-guided="' + (open ? "resume" : "start") + '">' + App.icon("play") +
      esc(open ? T("Çalışmana devam et", "Continue your session", "Einheit fortsetzen")
        : T("Bugün {n} dakika çalış", "Study {n} minutes today", "Heute {n} Minuten lernen").replace("{n}", App.guided ? App.guided.minutes() : 20)) + "</button>";
  }

  /** Ana ekrandaki favoriler: her biri tek dokunuşla açılır, sondaki düğme ekleme penceresini açar */
  function favoritesInner() {
    const F = App.favorites, add = T("Favori ekle", "Add favourite", "Favorit hinzufügen");
    return F.list().map(F.item).filter(Boolean).map((x) =>
      '<button class="btn home-fav" type="button" data-home-fav="' + esc(x.key) + '">' + App.icon(x.icon) + "<span>" + esc(x.title) + "</span></button>").join("") +
      '<button class="btn home-fav home-fav--add" type="button" data-home-fav-add>' + App.icon("plus") + "<span>" + esc(add) + "</span></button>";
  }
  const favoritesHtml = () => '<section class="home-favs" data-home-favs aria-label="' + esc(T("Favorilerin", "Your favourites", "Deine Favoriten")) + '">' + favoritesInner() + "</section>";
  function paintFavorites() {
    document.querySelectorAll("[data-home-favs]").forEach((el) => { el.innerHTML = favoritesInner(); });
  }
  /** Sayfa seçme penceresi: dokununca eklenir, yeniden dokununca çıkar. Sıra pencere açıkken değişmez. */
  function pickFavorites() {
    const F = App.favorites, W = App.workspaceNavigation, chosen = F.list();
    const rows = [...new Set([...chosen, ...App.hub.TOOLS.filter((x) => x[0] && x[0] !== "favorilerim" && W.visible(x[0])).map((x) => "tool:" + x[0])])].map(F.item).filter(Boolean);
    const m = App.ui.modal({
      title: T("Favori ekle", "Add favourite", "Favorit hinzufügen"),
      body: '<p class="hint">' + esc(T("Dokunduğun sayfa ana ekrana eklenir. Çıkarmak için yeniden dokun.", "Tap a page to add it to the home screen. Tap again to remove it.", "Tippe auf eine Seite, um sie zur Startseite hinzuzufügen. Tippe erneut, um sie zu entfernen.")) + "</p>" +
        '<input class="input" type="search" data-fav-search autocomplete="off" placeholder="' + esc(T("Sayfa ara", "Search pages", "Seite suchen")) + '" aria-label="' + esc(T("Sayfa ara", "Search pages", "Seite suchen")) + '">' +
        '<div class="fav-pick">' + rows.map((x) => '<button class="btn fav-pick__item" type="button" data-fav-pick="' + esc(x.key) + '" aria-pressed="' + chosen.includes(x.key) + '">' + App.icon(x.icon) + "<span>" + esc(x.title) + "</span></button>").join("") + "</div>" +
        '<p class="hint" data-fav-none hidden role="status">' + esc(T("Bu adla sayfa yok.", "No page with this name.", "Keine Seite mit diesem Namen.")) + "</p>",
      onClose: () => document.querySelector("[data-home-fav-add]")?.focus({ preventScroll: true })
    });
    const box = m.el, fold = (s) => s.toLocaleLowerCase("tr");
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-fav-pick]");
      if (!b) return;
      F.toggle(b.dataset.favPick);
      b.setAttribute("aria-pressed", String(F.list().includes(b.dataset.favPick)));
    });
    box.querySelector("[data-fav-search]").addEventListener("input", (e) => {
      const q = fold(e.target.value.trim());
      let any = false;
      box.querySelectorAll("[data-fav-pick]").forEach((b) => { b.hidden = !fold(b.textContent).includes(q); any = any || !b.hidden; });
      box.querySelector("[data-fav-none]").hidden = any;
    });
  }

  /** Ana Panelim sayfasındaki hedef seçimi */
  function panelHtml() {
    const g = current();
    return '<section class="goal-panel" aria-labelledby="goalPanelTitle"><h2 id="goalPanelTitle">' + esc(T("Çalışma hedefin", "Your study goal")) + "</h2><p class=\"hint\">" +
      esc(T("Bir hedef seçince aşağıdaki kısayollar ve ana ekrandaki başlama düğmesi ona göre değişir. Kısayolları elle de düzenleyebilirsin.",
        "Picking a goal changes the shortcuts below and the start button on the home screen. You can also edit the shortcuts by hand.",
        "Ein Ziel ändert die Kurzwege unten und die Starttaste auf der Startseite. Du kannst die Kurzwege auch selbst bearbeiten.")) + "</p>" +
      '<div class="goal-card__grid">' + GOALS.map((x) => chip(x, g && g.id === x.id)).join("") + "</div></section>";
  }

  window.addEventListener("da:favorites", paintFavorites);
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-home-fav-add]")) return pickFavorites();
    const fav = e.target.closest("[data-home-fav]");
    if (fav) return App.favorites.open(fav.dataset.homeFav);
    const pick = e.target.closest("[data-goal-pick]");
    if (!pick || !apply(pick.dataset.goalPick)) return;
    App.ui.toast(T("Kısayollar hedefe göre düzenlendi: ", "Shortcuts arranged for: ", "Kurzwege angepasst an: ") + T(...current().title));
    App.router.refresh();
  });

  App.goalHome = { GOALS, current, apply, startHtml, favoritesHtml, panelHtml };
})();
