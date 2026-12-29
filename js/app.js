/* =========================================================
   app.js — uygulamayı başlatır: depolama, dil, menü, rotalar
   ========================================================= */
(function () {
  const { $, esc, fmtNum } = App.utils;
  const app = $("#app");
  const t = App.t;

  /** Üst çubuk ve sekme başlığı */
  App.setTitle = function (text) {
    $("#topbarTitle").textContent = text || t("appName");
    document.title = text ? text + " · " + t("appName") : t("appName");
  };

  App.applyProfile = function () {
    const name = App.prefs.get("userName", "");
    $("#profileName").textContent = name || t("defaultName");
    $("#avatar").textContent = App.utils.initials(name || t("defaultName"));
  };

  /* ---------------- Sol menü içeriği ---------------- */
  /* Sohbet geçmişi (Gemini'deki "Son kullanılanlar" gibi) */
  async function renderSideChats() {
    const chats = (await App.modules.assistant.listChats()).slice(0, 12);
    const here = location.hash.replace(/^#\/?/, "");
    $("#sideChats").innerHTML = chats.length
      ? chats.map((c) =>
          '<div class="side-chat">' +
            '<a class="side-link' + (here === "sohbet/" + c.id ? " is-active" : "") + '" href="#/sohbet/' + encodeURIComponent(c.id) + '" data-path="sohbet/' + esc(c.id) + '" title="' + esc(c.title) + '">' +
              '<span class="side-link__text">' + esc(c.title) + "</span></a>" +
            '<button class="side-chat__del" type="button" data-del-chat="' + esc(c.id) + '" title="' + esc(t("ai.deleteChat")) + '" aria-label="' + esc(t("ai.deleteChat")) + '">' + App.icon("close") + "</button>" +
          "</div>").join("")
      : '<p class="side-empty">' + esc(t("nav.noChats")) + "</p>";
  }

  /* ---------------- Dil seçici ---------------- */
  function renderLangSwitch() {
    $("#langSwitch").innerHTML = Object.entries(App.i18n.langs).map(([code, l]) =>
      '<button type="button" role="radio" data-lang="' + code + '" aria-checked="' + (code === App.i18n.lang) + '" title="' + esc(l.name) + '">' + l.short + "</button>"
    ).join("");
  }

  /* ---------------- Tema seçici ---------------- */
  function renderThemeSwitch() {
    $("#themeSwitch").innerHTML = Object.entries(App.theme.list).map(([key, th]) =>
      '<button type="button" role="radio" data-theme-set="' + key + '" aria-checked="' + (key === App.theme.current) + '" title="' + esc(t(th.labelKey)) + '" aria-label="' + esc(t(th.labelKey)) + '">' + App.icon(th.icon) + "</button>"
    ).join("");
  }

  /* ---------------- Menü davranışı ---------------- */
  const isMobile = () => window.matchMedia("(max-width: 860px)").matches;

  function setCollapsed(on) {
    app.classList.toggle("is-collapsed", on && !isMobile());
    App.prefs.set("sidebarCollapsed", on);
    $("#sidebarToggle").title = on ? t("nav.expand") : t("nav.collapse");
  }

  function setMenuOpen(on) {
    app.classList.toggle("is-menu-open", on);
    $("#scrim").hidden = !on;
    $("#menuBtn").setAttribute("aria-expanded", String(on));
  }

  function bindChrome() {
    $("#sidebarToggle").addEventListener("click", () => setCollapsed(!app.classList.contains("is-collapsed")));
    $("#menuBtn").addEventListener("click", () => setMenuOpen(true));
    $("#scrim").addEventListener("click", () => setMenuOpen(false));
    window.addEventListener("resize", App.utils.debounce(() => {
      setCollapsed(App.prefs.get("sidebarCollapsed", false));
      if (!isMobile()) setMenuOpen(false);
    }, 120));

    $("#backupBtn").addEventListener("click", () => App.modules.settings.exportBackup());
    $("#profileBtn").addEventListener("click", () => {
      // Close the mobile drawer before opening the settings sheet.
      setMenuOpen(false);
      App.modules.settings.open();
    });

    $("#themeSwitch").addEventListener("click", (e) => {
      const b = e.target.closest("[data-theme-set]");
      if (b) App.theme.set(b.dataset.themeSet);
    });

    $("#sideChats").addEventListener("click", (e) => {
      const del = e.target.closest("[data-del-chat]");
      if (del) { e.preventDefault(); App.modules.assistant.deleteChat(del.dataset.delChat); }
    });

    $("#langSwitch").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-lang]");
      if (!b || b.disabled) return;
      const buttons = Array.from($("#langSwitch").querySelectorAll("[data-lang]"));
      buttons.forEach(button => { button.disabled = true; });
      try { await App.i18n.setLang(b.dataset.lang); }
      finally { renderLangSwitch(); }
    });

    // "Yeni sohbet" her zaman temiz bir sohbet açar
    document.querySelectorAll('a[href="#/"]').forEach((a) => a.addEventListener("click", () => {
      App.modules.assistant.reset();
      if (location.hash === "#/" || location.hash === "") App.router.refresh();
    }));
  }

  /** Dil değişince: sabit metinler (data-i18n) i18n.js'de güncellenir; burada dinamik kısımlar yeniden çizilir */
  function onLanguageChange() {
    renderLangSwitch();
    renderThemeSwitch();
    renderSideChats();
    App.applyProfile();
    setCollapsed(App.prefs.get("sidebarCollapsed", false));
    App.router.refresh();
  }

  /* ---------------- Başlat ---------------- */
  async function start() {
    await App.i18n.ready();
    // Windows uygulaması ekran kartını yapay zekaya bıraktığında arayüz efektleri hafifletilir
    if (window.desktopApp && !window.desktopApp.uiGpu) document.documentElement.classList.add("lite", "nogpu");
    App.i18n.apply(document);
    App.hydrateIcons(document);
    App.a11y.init();
    App.applyProfile();
    renderLangSwitch();
    renderThemeSwitch();
    setCollapsed(App.prefs.get("sidebarCollapsed", false));
    bindChrome();
    if (App.nav) App.nav.init();
    App.theme.onChange(renderThemeSwitch);

    await App.db.init();
    // Preserve records from the retired optical answer reader while moving them
    // to neutral exam/source fields. This migration is safe to rerun and keeps
    // the original answer payload intact for existing backups and exports.
    const [legacyExams, legacyMistakes] = await Promise.all([
      App.db.getAll("exams").catch(() => []),
      App.db.getAll("mistakes").catch(() => [])
    ]);
    for (const exam of legacyExams) {
      if (!Object.prototype.hasOwnProperty.call(exam, "omr")) continue;
      const archived = exam.omr && typeof exam.omr === "object" ? exam.omr : { value: exam.omr };
      const cancelledCounts = { ...(exam.cancelledCounts || {}) };
      Object.entries(archived.key || {}).forEach(([subject, answers]) => {
        if (!Array.isArray(answers)) return;
        const cancelled = answers.filter((answer) => String(answer || "").trim().toUpperCase() === "X").length;
        if (cancelled) cancelledCounts[subject] = Math.max(Number(cancelledCounts[subject]) || 0, cancelled);
      });
      const updated = { ...exam, cancelledCounts, archivedAnswerData: archived, updatedAt: new Date().toISOString() };
      delete updated.omr;
      await App.db.put("exams", updated).catch((error) => console.warn("[data-migration] archived exam data could not be updated", error));
    }
    for (const mistake of legacyMistakes) {
      if (!["omrReferenceOnly", "omrExamId", "omrRef"].some((key) => Object.prototype.hasOwnProperty.call(mistake, key))) continue;
      const updated = { ...mistake };
      if (updated.sourceRefOnly == null && Object.prototype.hasOwnProperty.call(updated, "omrReferenceOnly")) updated.sourceRefOnly = !!updated.omrReferenceOnly;
      if (updated.sourceRecordId == null && updated.omrExamId != null) updated.sourceRecordId = updated.omrExamId;
      if (updated.sourceQuestionRef == null && updated.omrRef != null) updated.sourceQuestionRef = updated.omrRef;
      updated.updatedAt = new Date().toISOString();
      delete updated.omrReferenceOnly;
      delete updated.omrExamId;
      delete updated.omrRef;
      await App.db.put("mistakes", updated).catch((error) => console.warn("[data-migration] mistake source fields could not be updated", error));
    }
    await Promise.all([App.i18n.restoreSyncedLanguage(), App.appearance.restoreSynced()]);
    App.i18n.apply(document);
    renderLangSwitch();
    renderThemeSwitch();
    const appearanceOnboarding = await App.appearance.startOnboarding();
    // v1.73: birbirinden bağımsız yerel kayıtlar sırayla değil aynı anda okunur (daha kısa açılış)
    await Promise.all([
      App.lessons.load().catch(() => {}),          // yapay zekâyla hazırlanmış konu listeleri ve anlatımlar
      App.roots.load().catch(() => {}),            // yapay zekâyla çıkarılmış ön koşul haritaları
      App.goals.load().catch(() => {})
    ]);
    App.lessons.init();
    App.goals.init();
    App.focus.init();
    App.autoPlan?.init();

    // Birleşik tekrar kuyruğu (v1.42): bugün tekrar edilecek öğe sayısı
    const rqBadge = async () => {
      if (!App.reviewQueue) return;
      const s = await App.reviewQueue.summary().catch(() => null);
      const b = document.getElementById("rqBadge");
      if (b && s) { b.hidden = !s.total; b.textContent = s.total; }
    };
    const rqLater = App.utils.debounce(rqBadge, 400);
    ["cards", "mistakes", "quizzes"].forEach((st) => App.db.on(st, rqLater));
    window.addEventListener("da:review-queue", rqLater);
    window.addEventListener("da:ai-fb", rqLater);
    // Yanlış defterinde bugün tekrar edilecek soru sayısı
    const misBadge = async () => {
      const c = await App.mistakes.counts();
      const b = document.getElementById("misBadge");
      if (b) { b.hidden = !c.due; b.textContent = c.due; }
    };
    App.db.on("mistakes", App.utils.debounce(misBadge, 200));
    const cardsBadge = async () => {
      if (!App.cards) return;
      const c = await App.cards.stats().catch(() => null);
      const b = document.getElementById("cardsBadge");
      if (b && c) { b.hidden = !c.due; b.textContent = c.due; }
    };
    App.db.on("cards", App.utils.debounce(cardsBadge, 200));
    App.db.on("chats", App.utils.debounce(renderSideChats, 150));
    App.i18n.onChange(onLanguageChange);

    App.router.register("", (view) => App.modules.assistant.render(view));
    App.router.start();
    // Release the branded launch stage only once the first route can render.
    if (App.startup?.ready) App.startup.ready();
    App.classConnections.start();

    // Optional sidebar data can contain large histories and images.
    setTimeout(() => {
      const populateSidebar = () => {
        Promise.allSettled([renderSideChats(), rqBadge(), misBadge(), cardsBadge()])
          .then(() => App.router.syncNav());
      };
      if (window.requestIdleCallback) window.requestIdleCallback(populateSidebar, { timeout: 1500 });
      else populateSidebar();
    }, 400);

    // Cihazlar arası eşitleme (kod girilmişse)
    App.sync.init();
    App.sync.onChange((st) => {
      if (st.running || st.error || !st.received) return;
      st.received = 0;
      renderSideChats();
      // Başka cihazdan veri geldiyse açık sayfayı tazele (yazı yazılırken ya da yanıt akarken değil)
      const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (!typing && !App.modules.assistant.isBusy() && !document.querySelector(".modal-backdrop")) App.router.refresh();
    });

    // Ders hatırlatıcıları (Programım'daki bloklar) ve ilk açılış tanıtım turu
    App.reminders.init();
    if (App.smartNotify) App.smartNotify.init();
    if (!appearanceOnboarding && App.router.current().name !== "sinifa-katil") {
      App.tour.maybeStart();
      App.tour.shouldShow().then((tour) => { if (!tour) setTimeout(() => App.modules.aiSettings.askPriority(), 1500); }).catch(() => {});
    }

    // Yapay zekayı arka planda yokla (Ollama açık mı, internet servisi ayarlı mı)
    App.modules.assistant.refreshStatus();

    // İnternetten açılan sürüm (iPhone/Android ana ekran uygulaması): çevrimdışı önbellek
    if ("serviceWorker" in navigator && location.protocol === "https:" && !App.platform.native && !App.platform.desktop) {
      // v1.73: tüm dosyaları önbelleğe alan kurulum ilk sayfayla yarışmasın; sayfa yüklendikten sonra başlar
      const register = () => setTimeout(() => navigator.serviceWorker.register("sw.js").catch(() => {}), 1500);
      if (document.readyState === "complete") register(); else window.addEventListener("load", register, { once: true });
    }
    // Tarayıcı yer açmak için verileri silmesin (desteklenen yerlerde)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  start();
})();
