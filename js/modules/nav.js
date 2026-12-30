/* =========================================================
   nav.js — menü grupları, hızlı ayarlar, arama (Ctrl+K) ve kategorili özellik kataloğu

   • Sol menü altı başlıktır (Yapay zekâ · Ders çalış · Pratik yap · Haritalar ve 3B · Planla ve izle · Yardım); başlıklar açılıp
     kapanır, açık olduğu sayfanın grubu her zaman açılır. Kapalı grupta
     bekleyen bir rozet varsa başlığında nokta görünür.
   • Üst çubuk sadeleşti: tema, dil, yedek ve ayarlar tek bir açılır panelde.
   • Arama paleti: sayfalar, eylemler, tüm kazanımlar ve sohbetler; Türkçe
     karakterlerden bağımsız arar (ş = s, ı = i …). Ctrl/⌘ + K ya da "/".
   ========================================================= */
(function () {
  const { esc } = App.utils;
  const t = App.t;
  const $ = (s, r) => (r || document).querySelector(s);
  const route = () => location.hash.replace(/^#\/?/, "").split("/")[0];
  const isMobile = () => window.matchMedia("(max-width: 860px)").matches;

  /* ---------------- Menü grupları ---------------- */
  const DEFAULT_OPEN = { pins: true, ai: false, science: false, classroom: false, explore: false, study: false, practice: false, track: false, tools: false, chats: true };
  const openState = () => isMobile()
    ? Object.assign({ chats: true }, App.prefs.get("navOpenMobile", {}))
    : Object.assign({}, DEFAULT_OPEN, App.prefs.get("navOpen", {}));

  function setGroup(el, open, save) {
    el.classList.toggle("is-closed", !open);
    const head = el.querySelector(".nav-group__head, [data-side-toggle]");
    if (head) head.setAttribute("aria-expanded", String(open));
    if (save) {
      const key = isMobile() ? "navOpenMobile" : "navOpen";
      const state = App.prefs.get(key, {});
      state[el.dataset.group || el.dataset.side] = open;
      App.prefs.set(key, state);
    }
  }
  const holds = (g, r) => [...g.querySelectorAll(".nav__item[data-route]")].some((a) => a.dataset.route === r || (a.dataset.routeAlso || "").split(",").includes(r));
  const showOnly = (open) => document.querySelectorAll(".nav-group").forEach((g) => setGroup(g, g === open, false));
  function syncGroups() {
    const st = openState(), r = App.workspaceNavigation?.menuRoute(route()) || route();
    const groups = [...document.querySelectorAll(".nav-group")];
    // Aynı anda tek grup açık: önce açık sayfanın grubu, yoksa en son açılan grup.
    showOnly(groups.find((g) => holds(g, r)));
    document.querySelectorAll("[data-side-toggle]").forEach((b) => {
      const sec = b.closest(".side-section");
      sec.dataset.side = b.dataset.sideToggle;
      setGroup(sec, st[b.dataset.sideToggle], false);
    });
  }
  function bindGroups() {
    document.querySelectorAll(".nav-group__head").forEach((h) => h.addEventListener("click", () => {
      const g = h.closest(".nav-group");
      // Daraltılmış menüde yalnız başlık simgeleri görünür; basınca menü genişler ve o başlık açılır.
      const rail = !isMobile() && $("#app").classList.contains("is-collapsed");
      if (rail) $("#sidebarToggle").click();
      const open = rail || g.classList.contains("is-closed");
      document.querySelectorAll(".nav-group").forEach((other) => setGroup(other, other === g && open, true));
    }));
    document.querySelectorAll("[data-side-toggle]").forEach((b) => b.addEventListener("click", () => {
      const sec = b.closest(".side-section"); setGroup(sec, sec.classList.contains("is-closed"), true);
    }));
    window.addEventListener("hashchange", () => {
      const r = App.workspaceNavigation?.menuRoute(route()) || route();
      const active = [...document.querySelectorAll(".nav-group")].find((g) => holds(g, r));
      showOnly(active);
      closeQuick();
      // Telefonda menüden bir sayfa seçilince menü kapanır
      if (isMobile()) { const app = $("#app"); if (app.classList.contains("is-menu-open")) { app.classList.remove("is-menu-open"); $("#scrim").hidden = true; $("#menuBtn").setAttribute("aria-expanded", "false"); } }
    });
    const drawerMode = window.matchMedia("(max-width: 860px)");
    const nav = $("#sidebar .nav"), chats = $("#sideChats").closest(".side-section");
    const arrange = () => {
      nav.after(chats);
      syncGroups();
    };
    drawerMode.addEventListener("change", arrange);
    arrange();
  }

  /* ---------------- Hızlı ayarlar paneli ---------------- */
  function paintQuick() {
    const ic = $("#quickIcon");
    if (ic) { ic.innerHTML = App.icon((App.theme.effective || App.theme.current) === "light" ? "sun" : "moon"); }
    const w = $("#backupWhen");
    if (w) { const last = App.prefs.get("lastBackup", null); w.textContent = last ? t("quick.last", { date: new Date(last).toLocaleDateString(App.i18n.locale) }) : t("quick.never"); }
  }
  function openQuick() {
    paintQuick();
    // Panel açıkken düğmenin ipucu balonu panelin üstünde kalmasın
    $("#quickBtn").removeAttribute("title");
    $("#quickPanel").hidden = false; $("#quickBtn").setAttribute("aria-expanded", "true");
    const first = $("#quickPanel [aria-checked='true']"); if (first && !window.matchMedia("(pointer: coarse)").matches) first.focus();
  }
  function closeQuick() {
    const panel = $("#quickPanel");
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    $("#quickBtn").title = t("quick.title");
    $("#quickBtn").setAttribute("aria-expanded", "false");
    const status = panel.querySelector("#systemConsole");
    if (status) status.open = false;
  }
  function bindQuick() {
    const narrow = window.matchMedia("(max-width: 860px)");
    const mount = $("#systemConsoleMount"), slot = $("#quickSystemConsole");
    const moveStatus = () => {
      const details = mount.querySelector("details");
      if (details) details.open = false;
      if (narrow.matches) slot.append(mount);
      else $(".topbar__actions").prepend(mount);
    };
    narrow.addEventListener("change", moveStatus);
    moveStatus();
    $("#quickBtn").addEventListener("click", (e) => { e.stopPropagation(); $("#quickPanel").hidden ? openQuick() : closeQuick(); });
    document.addEventListener("click", (e) => { if (e.target.isConnected && !e.target.closest(".qs")) closeQuick(); });   // seçici yeniden çizilince tıklanan düğme kopar
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || $("#quickPanel").hidden || slot.querySelector("details[open]")) return;
      closeQuick();
      $("#quickBtn").focus();
    });
    $("#backupBtn").addEventListener("click", () => setTimeout(() => { paintQuick(); }, 300));
    $("#quickSettings").addEventListener("click", () => { closeQuick(); App.modules.settings.open(); });
    $("#quickAppearance").addEventListener("click", () => { closeQuick(); App.appearance.open("colours"); });
    $("#quickA11y").addEventListener("click", () => { closeQuick(); App.a11y.open(); });
    App.theme.onChange(paintQuick);
    if (App.i18n && App.i18n.onChange) App.i18n.onChange(paintQuick);
    paintQuick();
  }

  /* ---------------- Arama paleti ---------------- */
  const norm = (s) => String(s || "").toLocaleLowerCase("tr").replace(/[ıİ]/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

  function bindMenuSearch() {
    const input = $("#navFilter"), nav = input.closest(".nav"), empty = $("#navEmpty");
    const labels = { scienceLab: ["Deney Laboratuvarı", "Experiment Laboratory"], explore: ["Keşfet ve yarış", "Explore and compete"], duel: ["Arkadaş Düellosu", "Friend Duel"], pastYks: ["Çıkmış YKS Soruları", "Past YKS Questions", "Frühere YKS-Aufgaben"], ph: ["Sanal pH Deneyi", "Virtual pH Experiment"], eco: ["Ekosistem Kavanozu", "Ecosystem Jar"], careerMap: ["Meslek Haritası", "Career Map"], report: ["Üstbiliş Karnesi", "Metacognition Report"], classQR: ["Sınıf Modu · QR Aktarımı", "Class Mode · QR Transfer"] };
    const matches = (text, words) => words.every((w) => text.includes(w));
    const subText = (a) => {
      const tool = App.hub?.TOOLS.find((x) => x[0] === a.dataset.subRoute);
      return norm(a.textContent + " " + (tool && !App.navigationLayout.subs.has(tool[0]) ? App.hub.searchWords(tool) : ""));
    };
    const deep = $("#navDeep");
    deep.addEventListener("click", () => { const q = input.value; input.value = ""; filter(); openPalette(q, input); });
    function filter() {
      const words = norm(input.value).split(" ").filter(Boolean);
      nav.classList.toggle("is-filtering", !!words.length);
      let count = 0;
      nav.querySelectorAll("a.nav__item[data-route]").forEach((a) => {
        const tool = App.hub && App.hub.TOOLS.find((x) => x[0] === a.dataset.route);
        const category=App.toolCategories?.groupFor(a.dataset.route);
        const text = norm(a.textContent + " " + (tool ? App.hub.searchWords(tool) : "")+" "+(category?App.toolCategories.text(category.title):""));
        if(words.length&&a.closest("#navPins")){a.hidden=true;return;}
        a.hidden = !App.workspaceNavigation.permitted(a.dataset.route || "") || (words.length > 0 && !words.every((w) => text.includes(w)));
        if (!a.hidden) count++;
      });
      // Aramada yalnız eşleşen alt sayfalar görünür; arama yokken açık olan liste görünür.
      App.navigationLayout?.subs.forEach(({ parent, list }, id) => {
        let hits = 0;
        list.querySelectorAll("a").forEach((a) => {
          a.hidden = !!words.length && ((a.dataset.subRoute === id && !parent.hidden) || !matches(subText(a), words));
          if (!a.hidden) hits++;
        });
        list.hidden = words.length ? !hits : parent.hidden || parent.getAttribute("aria-expanded") !== "true";
        if (words.length) count += hits;
      });
      nav.querySelectorAll(".nav-group").forEach((g) => {
        g.classList.toggle("nav-filter-empty", !!words.length && !g.querySelector("a.nav__item:not([hidden])"));
      });
      // Menüde olmayan konu ve sohbetler tek dokunuşla genel aramada bulunur.
      deep.hidden = !words.length;
      empty.hidden = !words.length || count > 0;
      empty.textContent = (App.i18n && App.i18n.pick ? App.i18n.pick("Eşleşen özellik yok. Başka bir kelime dene.","No matching feature. Try another word.") : (App.i18n.lang === "en" ? "No matching feature. Try another word." : "Eşleşen özellik yok. Başka bir kelime dene."));
    }
    function language() {
      const en = App.i18n.lang === "en";
      $("#navFilterLabel").textContent = (App.i18n && App.i18n.pick ? App.i18n.pick("Menüde ara","Search menu") : (en ? "Search menu" : "Menüde ara"));
      deep.textContent = App.i18n.pick("Konularda ve sohbetlerde ara", "Search topics and chats", "In Themen und Chats suchen");
      input.placeholder = (App.i18n && App.i18n.pick ? App.i18n.pick("Özellik ara…","Find a feature…") : (en ? "Find a feature…" : "Özellik ara…"));
      nav.querySelectorAll("[data-nav-label]").forEach((el) => { el.textContent = (App.i18n && App.i18n.pick ? App.i18n.pick(...labels[el.dataset.navLabel]) : (labels[el.dataset.navLabel][en ? 1 : 0])); });
      titles(); filter();
    }
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { input.value = ""; filter(); }
      if (e.key === "Enter" && input.value.trim()) { const first = nav.querySelector(".nav-sub:not([hidden]) a:not([hidden])") || nav.querySelector("a.nav__item[data-route]:not([hidden])"); if (first) first.click(); else deep.click(); }
    });
    window.addEventListener("hashchange", () => { input.value = ""; filter(); });
    App.i18n.onChange(language); language();
  }

  function pages() {
    const entries = Array.from(document.querySelectorAll("#sidebar a.nav__item[data-route]")).filter((a) => !a.closest("#navPins") && App.workspaceNavigation.permitted(a.dataset.route || "")).map((a) => {
      const lab = a.querySelector(".sidebar__label"), ic = a.querySelector("[data-icon]");
      const grp = a.closest(".nav-group");
      const tool = App.hub?.TOOLS.find(t=>t[0]===a.dataset.route);
      return { kind: "page", extra: tool ? App.hub.searchWords(tool) : "", title: lab ? lab.textContent.trim() : "", sub: grp ? grp.querySelector(".nav-group__head .sidebar__label").textContent : "", icon: ic ? ic.dataset.icon : "chevron", href: a.getAttribute("href") };
    }).filter((p) => p.title && p.href !== "#/");
    // Alt sekmeler de aranır; ana sekmeyle aynı adresi açan ilk alt sekme yinelenmez.
    App.navigationLayout?.subs.forEach(({ parent, list }, id) => list.querySelectorAll("a").forEach((a) => {
      const route = a.dataset.subRoute, tool = App.hub?.TOOLS.find((x) => x[0] === route);
      if (route !== id) entries.push({ kind: "page", extra: tool ? App.hub.searchWords(tool) : "", title: a.textContent.trim(), sub: parent.title, icon: tool?.[1] || App.hub?.TOOLS.find((x) => x[0] === id)?.[1] || "chevron", href: a.getAttribute("href") });
    }));
    if (App.workspaceNavigation.permitted("bilim-lab")) {
      entries.push({ kind: "page", title: App.i18n.pick("Ekosistem Kavanozu", "Ecosystem Jar", "Ökosystem im Glas"),
        sub: App.i18n.pick("Deney Laboratuvarı", "Experiment Laboratory", "Experimentlabor"),
        extra: "ekosistem kavanoz ekoloji ecosystem", icon: "flask", href: "#/bilim-lab/deneyler/ekosistem" });
    }
    return entries;
  }
  function actions() {
    const A = (title, icon, run, extra) => ({ kind: "action", title, icon, run, extra: extra || "" });
    return [
      A(t("act.newChat"), "sparkle", () => { App.modules.assistant.reset(); location.hash = "#/"; App.router.refresh(); }, "sohbet chat soru"),
      A(t("act.voice"), "mic", () => App.voice && App.voice.open(), "ses konuş voice"),
      A(t("act.studyCards"), "layers", () => { location.hash = "#/kartlar/calis"; }, "kart tekrar flashcard"),
      A(t("act.focus"), "timer", () => { location.hash = "#/odak"; }, "pomodoro sayaç"),
      A(t("act.addExam"), "plus", () => { location.hash = "#/denemeler/yeni"; }, "deneme net exam"),
      A(t("act.theme"), (App.theme.effective || App.theme.current) === "light" ? "moon" : "sun", () => App.theme.set((App.theme.effective || App.theme.current) === "light" ? "dark" : "light"), "karanlık aydınlık tema dark light"),
      ...Object.entries(App.i18n.langs).filter(([code])=>code!==App.i18n.lang).map(([code,l])=>A(App.i18n.pick('Dili değiştir','Switch language')+' · '+l.name,'chat',()=>App.i18n.setLang(code),'dil language english türkçe deutsch almanca')),
      A(t("act.backup"), "download", () => App.modules.settings.exportBackup(), "yedek backup indir"),
      A(t("act.a11y"), "a11y", () => App.a11y.open(), "erişilebilirlik yazı boyutu disleksi"),
      A(t("act.settings"), "settings", () => App.modules.settings.open(), "ayar yapay zekâ gemini eşitleme")
    ];
  }
  let OUTCOMES = null;
  function outcomes() {
    if (OUTCOMES && OUTCOMES.lang === App.i18n.lang) return OUTCOMES.list;
    const C = App.data.curriculum, L = App.L, list = [];
    C.grades.forEach((g) => (g.subjects || []).forEach((s) => (s.units || []).forEach((u) => (u.outcomes || []).forEach((o) => {
      const title = L(o.title);
      list.push({ kind: "topic", title, sub: C.gradeName(g) + " · " + L(s.name) + " · " + L(u.name), icon: "book",
        href: "#/konular/" + [g.id, s.id, u.id, o.id].join("/"), n: norm(title + " " + L(s.name) + " " + g.id + " " + (o.code || "")), nt: norm(title) });
    }))));
    OUTCOMES = { lang: App.i18n.lang, list };
    return list;
  }

  function score(item, q, words) {
    const hay = item.n || (item.n = norm(item.title + " " + (item.sub || "") + " " + (item.extra || "")));
    if (!words.every((w) => hay.includes(w))) return -1;
    const tt = item.nt || (item.nt = norm(item.title));
    if (tt.startsWith(q)) return 3;
    if (tt.includes(q)) return 2;
    return 1;
  }

  let P = null;     // açık palet durumu
  async function openPalette(initial, opener) {
    if (P) return;
    closeQuick();
    const source = opener || document.activeElement;
    const chats = App.modules.assistant ? (await App.modules.assistant.listChats().catch(() => [])).slice(0, 40) : [];
    if (P) return;
    const chatItems = chats.map((c) => ({ kind: "chat", title: c.title, icon: "chat", href: "#/sohbet/" + encodeURIComponent(c.id) }));
    const el = document.createElement("div");
    el.className = "palette-backdrop";
    el.innerHTML = '<div class="palette" role="dialog" aria-modal="true" aria-label="' + esc(t("search.title")) + '">' +
      '<div class="palette__bar">' + App.icon("search") +
        '<input class="palette__input" type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(t("search.input")) + '" aria-controls="palList" aria-autocomplete="list" role="combobox" aria-expanded="true">' +
        '<button class="icon-btn icon-btn--sm palette__close" type="button" aria-label="' + esc(t("close")) + '">' + App.icon("close") + "</button></div>" +
      '<div class="palette__list" id="palList" role="listbox"></div>' +
      '<p class="palette__hint">' + esc(t("search.hint")) + "</p></div>";
    document.body.appendChild(el);
    const input = el.querySelector("input"), list = el.querySelector(".palette__list");
    P = { el, input, list, items: [], sel: 0, prevFocus: source, chats: chatItems };

    function build(qRaw) {
      const q = norm(qRaw), words = q.split(" ").filter(Boolean);
      const groups = [];
      const pick = (arr, max) => {
        if (!q) return arr.slice(0, max);
        return arr.map((it) => [score(it, q, words), it]).filter((x) => x[0] >= 0).sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]);
      };
      const acts = pick(actions(), q ? 4 : 5), pgs = pick(pages(), q ? 5 : 30);
      if (q) {
        groups.push([t("search.g.topics"), pick(outcomes(), 8)]);
        groups.push([t("search.g.pages"), pgs]);
        groups.push([t("search.g.actions"), acts]);
        groups.push([t("search.g.chats"), pick(P.chats, 5)]);
      } else {
        groups.push([t("search.g.actions"), acts]);
        groups.push([t("search.g.pages"), pgs]);
        if (P.chats.length) groups.push([t("search.g.chats"), P.chats.slice(0, 5)]);
      }
      const items = [];
      let html = "";
      groups.forEach(([name, arr]) => {
        if (!arr.length) return;
        html += '<div class="palette__group" role="presentation">' + esc(name) + "</div>";
        arr.forEach((it) => {
          const i = items.length; items.push(it);
          html += '<div class="palette__item" role="option" id="pal' + i + '" data-i="' + i + '">' + App.icon(it.icon) +
            '<span class="palette__text"><span class="palette__title">' + esc(it.title) + "</span>" + (it.sub ? '<span class="palette__sub">' + esc(it.sub) + "</span>" : "") + "</span></div>";
        });
      });
      if (q) {
        const i = items.length;
        items.push({ kind: "ask", title: t("search.askAi", { q: qRaw.trim() }), icon: "sparkle", q: qRaw.trim() });
        if (items.length === 1) html += '<p class="palette__empty">' + esc(t("search.empty")) + "</p>";
        html += '<div class="palette__item palette__item--ask" role="option" id="pal' + i + '" data-i="' + i + '">' + App.icon("sparkle") + '<span class="palette__text"><span class="palette__title">' + esc(items[i].title) + "</span></span></div>";
      }
      list.innerHTML = html;
      P.items = items; P.sel = 0;
      mark();
    }
    function mark() {
      list.querySelectorAll(".palette__item").forEach((n) => n.setAttribute("aria-selected", String(Number(n.dataset.i) === P.sel)));
      const cur = list.querySelector("#pal" + P.sel);
      input.setAttribute("aria-activedescendant", cur ? cur.id : "");
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }
    function run(i) {
      const it = P.items[i]; if (!it) return;
      closePalette(false);
      if (it.kind === "action") it.run();
      else if (it.kind === "ask") askAi(it.q);
      else location.hash = it.href;
    }
    input.addEventListener("input", () => build(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); P.sel = Math.min(P.items.length - 1, P.sel + 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); P.sel = Math.max(0, P.sel - 1); mark(); }
      else if (e.key === "Enter") { e.preventDefault(); run(P.sel); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(true); }
    });
    list.addEventListener("click", (e) => { const n = e.target.closest(".palette__item"); if (n) run(Number(n.dataset.i)); });
    list.addEventListener("mousemove", (e) => { const n = e.target.closest(".palette__item"); if (n && Number(n.dataset.i) !== P.sel) { P.sel = Number(n.dataset.i); mark(); } });
    el.addEventListener("mousedown", (e) => { if (e.target === el) closePalette(true); });
    el.querySelector(".palette__close").addEventListener("click", () => closePalette(true));
    App.hydrateIcons(el);
    input.value = initial || "";
    build(input.value);
    requestAnimationFrame(() => { el.classList.add("is-open"); input.focus(); });
  }
  function closePalette(restore) {
    if (!P) return false;
    const { el, prevFocus } = P; P = null;
    el.remove();
    if (restore && prevFocus?.isConnected) prevFocus.focus();
    return true;
  }
  /** Aramada sonuç yoksa: soruyu asistana gönder */
  function askAi(q) { App.modules.assistant.startWith(q); }
  function bindPalette() {
    $("#searchBtn").addEventListener("click", event => openPalette("", event.currentTarget));
    document.addEventListener("keydown", (e) => {
      const typing = /input|textarea|select/i.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); P ? closePalette(true) : openPalette(); }
      else if (e.key === "/" && !typing && !P && !document.querySelector(".modal-backdrop, .voice-overlay")) { e.preventDefault(); openPalette(); }
    });
    App.i18n.onChange(() => { OUTCOMES = null; });
  }

  /* ---------------- Asistan açılışında "Bugün" şeridi ---------------- */
  async function fillToday(root) {
    const el = (root || document).querySelector("[data-home-today]");
    if (!el || !App.learnmap) return;
    try {
      const d = await App.learnmap.dailyPlan();
      const parts = [t("home.todayTasks", { d: d.doneCount, n: d.total })];
      if (d.review && d.review.due) parts.push(t("home.todayMis", { n: d.review.due }));
      if (d.cards && d.cards.todo) parts.push(t("home.todayCards", { n: d.cards.todo }));
      if (!el.isConnected) return;
      el.innerHTML = '<a class="home-today" href="#/bugun" title="' + esc(t("home.todayGo")) + '">' + App.icon(d.completed ? "checkCircle" : "sun") +
        "<b>" + esc(t("home.today")) + '</b><span class="home-today__info">' + esc(parts.join(" · ")) + "</span>" +
        '<span class="home-today__bar" aria-hidden="true"><i style="width:' + Math.round((d.doneCount / Math.max(1, d.total)) * 100) + '%"></i></span>' + App.icon("chevron") + "</a>";
      App.hydrateIcons(el);
    } catch (e) { /* yoksa şerit görünmez */ }
  }

  /** Daraltılmış menüde simgelerin adı görünsün */
  function titles() {
    document.querySelectorAll("#sidebar .nav__item").forEach((a) => { const l = a.querySelector(".sidebar__label"); if (l) { a.title = l.textContent.trim(); } });
  }
  function init() {
    if(App.navigationLayout)App.navigationLayout.organize();
    titles(); App.i18n.onChange(titles);
    bindGroups();
    bindMenuSearch();
    bindQuick();
    bindPalette();
  }

  const nativeApp = window.Capacitor?.Plugins?.App;
  if (window.Capacitor?.getPlatform?.() === "android" && nativeApp?.addListener) {
    try {
      const listener = nativeApp.addListener("backButton", ({ canGoBack }) => {
        if (P && closePalette(true)) return;
        if (canGoBack) history.back();
      });
      Promise.resolve(listener).catch(err => console.warn("Android back listener", err));
    } catch (err) { console.warn("Android back listener", err); }
  }
  App.nav = { init, open: openPalette, close: closePalette, fillToday, syncGroups, norm };
})();
