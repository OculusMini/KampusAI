/* =========================================================
   router.js — hash tabanlı sayfa geçişi
   #/                      → asistan (ana sayfa)
   #/program               → ders programı
   #/konular/9/matematik   → segmentler handler'a dizi olarak gelir
   Sunucu gerektirmez; file:// ile açıldığında da çalışır.
   ========================================================= */
(function () {
  const routes = Object.create(null);
  const aliases = Object.create(null);
  const joins = Object.create(null);   // birleşik sayfalar: adresin kendi modülünü başka bir modülle aynı sayfada çizer
  const needs = [];    // sayfa çizilmeden önce beklenecek yüklemeler (v1.42: isteğe bağlı ders içeriği)
  const guards = [];   // geçiş koruyucuları: fn(route) bir yol döndürürse geçiş engellenir (ör. odak kilidi)
  const SKELETON = '<div class="page"><div class="generation-skeleton route-skeleton" aria-busy="true"><i class="rs-title"></i><i></i><i></i><div class="rs-cards"><i></i><i></i><i></i></div></div></div>';
  let current = null, seq = 0, lastHash = "";
  // Çizimi süren sayfalar: hızlı geçişte önceki sayfa geç bitip yenisinin üstüne yazmasın
  const drawing = new Set();
  let shown = null;    // son tamamlanan sayfa: { seq, node }

  /** Koruyucu engellerse geçişi geri alır: sayfa açıksa adresi geri yazar, yoksa izinli sayfaya gider */
  function blocked(r) {
    for (const g of guards) {
      let res = null;
      try { res = g(r); } catch (e) { res = null; }
      if (typeof res !== "string") continue;
      document.getElementById("app")?.classList.remove("is-menu-open");
      const scrim = document.getElementById("scrim");
      if (scrim) scrim.hidden = true;
      if (current && lastHash) {
        history.replaceState(null, "", location.pathname + location.search + lastHash);
        setActiveNav(parse());
      } else {
        location.replace(location.pathname + location.search + "#/" + res.replace(/^#?\/?/, ""));
      }
      return true;
    }
    return false;
  }

  function parse() {
    const hash = (location.hash || "#/").replace(/^#\/?/, "");
    const segs = hash.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    const raw = segs.join("/"), path = resolve(raw), parts = path.split("/").filter(Boolean);
    return { name: parts[0] || "", params: parts.slice(1), path, aliased: path !== raw };
  }
  function resolve(path) {
    let parts = String(path || "").replace(/^#?\/?/, "").split("/").filter(Boolean);
    for (let i = 0; i < 8; i++) {
      const pair = parts.slice(0, 2).join("/");
      const target = aliases[pair] || aliases[parts[0]];
      if (!target) break;
      const count = parts.length > 1 && aliases[pair] ? 2 : 1;
      parts = target.split("/").concat(parts.slice(count));
    }
    return parts.join("/");
  }

  async function render() {
    const r = parse();
    if (blocked(r)) return;
    App.learning182?.savePosition(App.learning182.lastPath());
    if (App.workspaceNavigation && !App.workspaceNavigation.permitted(r.name)) {
      App.ui?.toast(App.i18n?.pick("Bu özellik öğretmen görünümünde kullanılabilir.", "This feature is available in teacher view.", "Diese Funktion ist in der Lehrkräfteansicht verfügbar."));
      location.hash = "#/ogretmen-modu";
      return;
    }
    if (r.aliased) history.replaceState(null, "", location.pathname + location.search + "#/" + r.path.split("/").map(encodeURIComponent).join("/"));
    const view = document.getElementById("view");
    const main = document.getElementById("main");

    lastHash = location.hash || "#/";
    if (current && current.cleanup) { try { current.cleanup(); } catch (e) { /* yok say */ } }
    current = { name: r.name, cleanup: null };
    const entry = current;

    main.classList.toggle("is-home", r.name === "");
    view.scrollTop = 0;
    setActiveNav(r);
    App.setTitle("");

    const my = ++seq;
    if (drawing.size) {
      await Promise.race([Promise.allSettled([...drawing]), new Promise((done) => setTimeout(done, 700))]);
      if (my !== seq) return;
    }
    // Yeni sayfa hazırlanırken eski sayfa ekranda kalmaz: üst çubuk, menü ve içerik hep aynı sayfayı gösterir.
    const stale = shown && shown.path !== r.path ? shown.node : null;
    const swap = stale && setTimeout(() => { if (my === seq && stale.isConnected) view.innerHTML = SKELETON; }, 180);
    try {
      const waits = needs.map((fn) => { try { return fn(r); } catch (e) { return null; } }).filter((p) => p && p.then);
      if (waits.length) {
        // Yükleme kısa sürmezse boş sayfa yerine yükleniyor göstergesi
        const tm = setTimeout(() => { if (my === seq) view.innerHTML = SKELETON; }, 120);
        await Promise.all(waits).catch(() => {});
        clearTimeout(tm);
        if (my !== seq) return;           // bu arada başka sayfaya geçildi
      }
      // Sayfa modülü de isteğe bağlı yüklenmiş olabilir (ör. #/modeller): işleyici beklemeden sonra seçilir
      const handler = (joins[r.name] && joins[r.name](r)) || routes[r.name] || routes[""];
      const work = Promise.resolve(handler(view, r.params, r));
      drawing.add(work);
      let cleanup;
      try { cleanup = await work; } finally { drawing.delete(work); }
      if (my !== seq) {
        if (typeof cleanup === "function") { try { cleanup(); } catch (e) { /* old route only */ } }
        // Bekleme süresini aşan eski sayfa ekrandaki sayfayı sildiyse geçerli sayfa yeniden çizilir
        if (shown && shown.seq === seq && shown.node && !shown.node.isConnected) render();
        return;
      }
      if (typeof cleanup === "function") entry.cleanup = cleanup;
    } catch (e) {
      clearTimeout(swap);
      if (my !== seq) return;
      console.error(e);
      const msg = String(e && e.message || e);
      view.innerHTML = '<div class="page">' + App.ui.empty("close", App.t("errorTitle"), msg, App.contact ? App.contact.button(msg) : "") + "</div>";
    }
    clearTimeout(swap);
    App.contextChat?.mount(view, r);
    App.hydrateIcons(view);
    shown = { seq: my, path: r.path, node: view.querySelector?.(":scope > .page") };
    try { window.dispatchEvent(new CustomEvent("da:route", { detail: r })); } catch (e) { /* eski tarayıcı */ }
    document.getElementById("app").classList.remove("is-menu-open");
    document.getElementById("scrim").hidden = true;
    document.getElementById("menuBtn")?.setAttribute("aria-expanded", "false");
  }

  function setActiveNav(r) {
    App.navigationLayout?.sync(r);
    document.querySelectorAll("[data-route]").forEach((a) => {
      const route = a.getAttribute("data-route");
      let active;
      if (route === "") active = r.name === "";
      else if (route.indexOf("/") > -1) active = r.path === route;          // tam eşleşme (ör. denemeler/yeni)
      else active = r.name === route && !(r.name === "denemeler" && r.params[0] === "yeni");
      const also = a.getAttribute("data-route-also");
      if (!active && also) active = also.split(",").includes(r.name);
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.querySelectorAll("[data-path]").forEach((a) => {
      const own = a.getAttribute("data-path");
      a.classList.toggle("is-active", r.path === own || r.path.indexOf(own + "/") === 0);
    });
  }

  App.router = {
    register(name, handler) { routes[name] = handler; },
    handler(name) { return routes[name]; },
    alias(name, target) { aliases[name] = target; },
    /** fn(route) birleşik sayfanın işleyicisini döndürür; boş dönerse adresin kendi modülü çalışır */
    join(name, fn) { joins[name] = fn; },
    resolve,
    /** fn(route) bir Promise döndürürse sayfa ondan sonra çizilir (ör. ders içeriğini isteğe bağlı yükleme) */
    need(fn) { needs.push(fn); },
    /** fn(route) → izinli değilse gidilecek yol (string), izinliyse başka bir değer. Dönen işlev kaydı kaldırır. */
    guard(fn) { guards.push(fn); return () => { const i = guards.indexOf(fn); if (i > -1) guards.splice(i, 1); }; },
    start() {
      window.addEventListener("hashchange", render);
      render();
    },
    go(path) {
      const target = "#/" + path.replace(/^#?\/?/, "");
      if (location.hash === target) render(); else location.hash = target;
    },
    refresh: render,
    /** Adres history.replaceState ile değiştiğinde menüdeki etkin öğeyi günceller */
    syncNav: () => setActiveNav(parse()),
    current: () => parse()
  };
})();
