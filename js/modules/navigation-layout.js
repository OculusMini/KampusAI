(function () {
  const { esc } = App.utils;
  /* Alt sekmeler: ana sekmeye basınca hemen altında açılır, sayfa değişmez; aynı anda bir liste açıktır. */
  const subs = new Map();
  let synced = null;
  function openSub(id, open) {
    for (const [key, sub] of subs) {
      const on = key === id && open;
      sub.list.hidden = !on;
      sub.parent.setAttribute("aria-expanded", String(on));
    }
  }
  /** Açık sayfanın alt sekmesini işaretler; sayfa değiştiyse (ya da force) listesini açar.
      Aynı sayfada yenilenince kullanıcının açtığı liste kapanmaz. */
  function sync(route, force) {
    if (!subs.size) return;
    const W = App.workspaceNavigation, path = W.activeSub(route), id = W.menuRoute(route.name);
    for (const { list } of subs.values()) list.querySelectorAll("[data-sub-route]").forEach((link) => {
      const active = link.dataset.subRoute === path;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    // Menüde arama sürerken açık listeleri arama belirler; arama temizlenince burası yeniden çağrılır.
    if (document.querySelector("#sidebar nav.is-filtering") || (!force && synced === route.path)) return;
    synced = route.path;
    openSub(id, subs.has(id));
  }
  function nest(parent, id) {
    const items = App.workspaceNavigation?.submenu(id) || [];
    if (!items.length) return;
    const list = document.createElement("div");
    list.className = "nav-sub";
    list.id = "navSub-" + id;
    list.setAttribute("role", "group");
    list.hidden = true;
    list.innerHTML = items.map(([path]) => '<a class="nav__item nav__item--sub" href="#/' + esc(path) + '" data-sub-route="' + esc(path) + '"><span class="sidebar__label"></span></a>').join("");
    parent.insertAdjacentHTML("beforeend", '<span class="nav-sub__arrow" aria-hidden="true">' + App.icon("chevronD") + "</span>");
    parent.setAttribute("role", "button");
    parent.setAttribute("aria-expanded", "false");
    parent.setAttribute("aria-controls", list.id);
    const toggle = () => {
      const rail = document.getElementById("app").classList.contains("is-collapsed");
      if (rail) document.getElementById("sidebarToggle").click();
      openSub(id, rail || list.hidden);
      if (!list.hidden) list.scrollIntoView({ block: "nearest" });
    };
    parent.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // yeni sekmede açma çalışmaya devam eder
      e.preventDefault();
      toggle();
    });
    parent.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); toggle(); } });
    parent.after(list);
    subs.set(id, { parent, list, items });
    synced = null;
  }
  function organize() {
    const nav = document.querySelector("#sidebar nav.nav");
    if (!nav || !App.hub || !App.toolCategories) return;
    nav.querySelector("#navPins")?.remove();
    const anchors = new Map();
    nav.querySelectorAll("a[data-route]").forEach((a) => {
      anchors.set(a.dataset.route, a);
    });
    const toolMap = new Map(App.hub.TOOLS.map((t) => [t[0], t]));
    for (const [route, tool] of toolMap)
      if (!anchors.has(route) || !anchors.get(route).querySelector(".sidebar__label")) {
        const a = document.createElement("a");
        a.className = "nav__item";
        a.href = "#/" + route;
        a.dataset.route = route;
        a.innerHTML =
          '<span data-icon="' +
          esc(tool[1]) +
          '"></span><span class="sidebar__label">' +
          esc(
            Array.isArray(tool[2])
              ? App.toolCategories.text(tool[2])
              : App.t(tool[2]),
          ) +
          "</span>";
        const prior = anchors.get(route);
        if (prior) prior.replaceWith(a);
        anchors.set(route, a);
      }
    nav.querySelectorAll(".nav-group").forEach((g) => g.remove());
    const top = new Set(["", "bugun", "araclar"]);
    for (const route of top) {
      const anchor = anchors.get(route);
      if (anchor) {
        anchor.removeAttribute("data-more");
        const section = App.workspaceNavigation?.sectionFor(route);
        if (section?.id === route) anchor.dataset.routeAlso = App.workspaceNavigation.members(section).map(child => child[0]).join(",");
        nav.appendChild(anchor);
      }
    }
    for (const group of App.toolCategories.groups) {
      const routes = [
        ...(group.menu || []),
        ...group.routes,
        ...App.hub.TOOLS.filter(
          (t) => App.toolCategories.groupFor(t[0]).id === group.id,
        ).map((t) => t[0]),
      ];
      const list = [...new Set(routes)].filter(
        (r) => r !== "favorilerim" && !top.has(r) && anchors.has(r) && (!App.workspaceNavigation || App.workspaceNavigation.menuRoute(r) === r),
      );
      if (!list.length) continue;
      const el = document.createElement("div");
      el.className = "nav-group nav-category";
      el.dataset.group = group.id;
      el.innerHTML =
        '<button class="nav-group__head" type="button" aria-expanded="true" aria-controls="ng-' +
        group.id +
        '"><span class="nav-category__icon sidebar__label-block" aria-hidden="true">' +
        App.icon(group.icon) +
        '</span><span class="nav-category__text"><span class="sidebar__label" data-category-title="' +
        group.id +
        '">' +
        esc(App.toolCategories.text(group.title)) +
        '</span></span><span data-icon="chevronD"></span></button><div class="nav-group__body" id="ng-' +
        group.id +
        '"></div>';
      const body = el.querySelector(".nav-group__body");
      list.forEach((r) => {
        const a = anchors.get(r);
        const section = App.workspaceNavigation?.sectionFor(r);
        if (section && section.id === r) a.dataset.routeAlso = App.workspaceNavigation.members(section).map(c=>c[0]).join(",");
        a.removeAttribute("data-more");
        if (group.menu && !group.menu.includes(r)) a.dataset.more = "";   // yalnız aramada ve Tüm araçlar'da
        body.appendChild(a);
      });
      nav.appendChild(el);
    }
    for (const [r,a] of anchors) if (r === "favorilerim" || (App.workspaceNavigation && App.workspaceNavigation.menuRoute(r) !== r)) a.remove();
    subs.clear();
    for (const [r, a] of anchors) if (a.isConnected) nest(a, r);
    App.workspaceSections?.installModePicker(nav);

    // Menu entries that are not tools still need translated labels and an accessible
    // name, because the collapsed icon rail hides the visible text.
    const extraLabels = { "ogretmen-basvuru": ["Öğretmen başvurusu", "Teacher application", "Lehrkräfte-Bewerbung"] };
    function language() {
      for (const [route, anchor] of anchors) {
        const tool = toolMap.get(route), label = anchor.querySelector('.sidebar__label');
        if (!label) continue;
        // Etiketin tek sahibi bu menü düzenidir; data-i18n ile çift güncelleme dil değişiminde farklı metin bırakıyordu.
        if (tool || extraLabels[route]) label.removeAttribute('data-i18n');
        if (tool) label.textContent = Array.isArray(tool[2]) ? App.toolCategories.text(tool[2]) : App.t(tool[2]);
        else if (extraLabels[route]) label.textContent = App.i18n?.pick ? App.i18n.pick(...extraLabels[route]) : extraLabels[route][0];
        const name = label.textContent.trim();
        if (name) { anchor.title = name; anchor.setAttribute('aria-label', name); }
      }
      for (const { parent, list, items } of subs.values()) {
        list.setAttribute("aria-label", parent.title);
        list.querySelectorAll("[data-sub-route]").forEach((link, i) => {
          const name = App.workspaceNavigation.text(items[i].slice(1));
          link.querySelector(".sidebar__label").textContent = link.title = name;
        });
      }
      for (const group of App.toolCategories.groups) {
        nav
          .querySelectorAll('[data-category-title="' + group.id + '"]')
          .forEach(
            (el) => (el.textContent = App.toolCategories.text(group.title)),
          );
      }
    }
    language();
    App.i18n.onChange(language);
    App.hydrateIcons(nav);
    if (App.router?.current) sync(App.router.current());
  }
  App.navigationLayout = { organize, sync, openSub, subs };
})();
