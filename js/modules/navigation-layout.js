(function () {
  const { esc } = App.utils;
  /* Yan menü altı başlıktır. Başlığa basınca sayfaları, alt sayfası olan bir sayfaya basınca onlar da hemen altında
     girintili bir çizgiyle açılır. Aynı anda tek liste açıktır; açık sayfanın listesi kendiliğinden açılır. */
  const subs = new Map();
  let last = null;
  const filtering = () => !!document.querySelector("#sidebar .nav.is-filtering");
  /** Yalnız verilen bölümün alt sayfalarını açar (null: hepsi kapanır); arama sırasında görünen sonuçlara dokunmaz */
  function openSub(id) {
    for (const [key, { parent, list }] of subs) {
      parent.setAttribute("aria-expanded", String(key === id));
      if (!filtering()) list.hidden = key !== id;
    }
  }
  /** Açık sayfayı menüde işaretler ve listesini açar */
  function sync(route) {
    const W = App.workspaceNavigation, path = W?.activeSub(route), section = W?.sectionFor(route.name)?.id || null, key = section + "|" + path;
    for (const { list } of subs.values()) list.querySelectorAll("[data-sub-route]").forEach((link) => {
      const on = link.dataset.subRoute === path;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    // Sayfa değişmediyse kullanıcının kapattığı liste kapalı kalır
    if (key !== last) { last = key; openSub(section); }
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
    parent.after(list);
    parent.setAttribute("role", "button");
    parent.setAttribute("aria-expanded", "false");
    parent.setAttribute("aria-controls", list.id);
    parent.insertAdjacentHTML("beforeend", '<span class="nav__more" aria-hidden="true">' + App.icon("chevronD") + "</span>");
    // Satır alt sayfaları açar; arama sonucunda ise doğrudan sayfaya gider
    parent.addEventListener("click", (e) => {
      if (filtering() || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      openSub(parent.getAttribute("aria-expanded") === "true" ? null : id);
    });
    parent.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); parent.click(); } });
    subs.set(id, { parent, list, items });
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
    for (const group of App.toolCategories.groups) {
      const routes = [
        ...group.routes,
        ...App.hub.TOOLS.filter(
          (t) => App.toolCategories.groupFor(t[0]).id === group.id,
        ).map((t) => t[0]),
      ];
      const list = [...new Set(routes)].filter(
        (r) => r !== "favorilerim" && anchors.has(r) && (!App.workspaceNavigation || App.workspaceNavigation.menuRoute(r) === r),
      );
      if (!list.length) continue;
      const el = document.createElement("div");
      el.className = "nav-group nav-category";
      el.dataset.group = group.id;
      el.innerHTML =
        '<button class="nav-group__head" type="button" aria-expanded="true" aria-controls="ng-' +
        group.id +
        '"><span class="nav-category__icon" aria-hidden="true">' +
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
        body.appendChild(a);
      });
      nav.appendChild(el);
    }
    // Menüde satırı olmayan bir araç açıkken Tüm Araçlar işaretlenir
    const W = App.workspaceNavigation, all = anchors.get("araclar");
    if (all) all.dataset.routeAlso = App.hub.TOOLS.map((t) => t[0]).filter((r) => !W?.teacherRoutes.includes(r) && !anchors.get(W ? W.menuRoute(r) : r)?.closest(".nav-group")).join(",");
    for (const [r,a] of anchors) if (r === "favorilerim" || (App.workspaceNavigation && App.workspaceNavigation.menuRoute(r) !== r)) a.remove();
    subs.clear();
    last = null;
    nav.querySelectorAll(".nav__more").forEach((el) => el.remove());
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
            (el) => { el.textContent = el.closest("button").title = App.toolCategories.text(group.title); },
          );
      }
    }
    language();
    App.i18n.onChange(language);
    App.hydrateIcons(nav);
    if (App.router?.current) sync(App.router.current());
  }
  App.navigationLayout = { organize, sync, subs };
})();
