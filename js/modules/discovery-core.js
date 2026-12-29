/* Shared scoped resources: permissions are requested only by explicit user action. */
(function () {
  const esc = App.utils.esc;
  // Keşif sayfalarının İngilizce/Almanca karşılıkları açılışta yüklenen js/data/discovery.js içindedir (menü de kullanır).
  const L10N = App.data.discovery.l10n || {};
  const pick = (tr, en, de) => (App.i18n?.pick ? App.i18n.pick(tr, en, de) : tr);
  function page(view, id, body) {
    const m = App.data.discovery.modules.find((m) => m[0] === id);
    const l = (m && L10N[id]) || [];
    const lab = pick("Deney Laboratuvarı", "Experiment Laboratory", "Experimentlabor");
    const title = m ? pick(m[1], l[0] || m[1], l[2] || l[0] || m[1]) : lab;
    const hint = m ? pick(m[2], l[1] || m[2], l[3] || l[1] || m[2]) : pick("Ölç, modelle, açıkla ve kanıtını kaydet.", "Measure, model, explain and record your evidence.", "Messen, modellieren, erklären und Belege festhalten.");
    App.setTitle(title);
    view.innerHTML =
      '<div class="page discovery"><a href="#/bilim-lab">← ' + esc(lab) + '</a><h1>' +
      esc(title) +
      '</h1><p class="hint">' +
      esc(hint) +
      "</p>" +
      body +
      "</div>";
    const root = view.querySelector(".discovery");
    return root;
  }
  const input = (id, label, value, min, max, step = "any") =>
    "<label>" +
    esc(label) +
    '<input id="' +
    id +
    '" type="number" value="' +
    value +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '"></label>';
  const field = (id, label, value = "") =>
    "<label>" +
    esc(label) +
    '<textarea id="' +
    id +
    '" maxlength="16000">' +
    esc(value) +
    "</textarea></label>";
  const button = (id, label) =>
    '<button class="btn" type="button" id="' +
    id +
    '">' +
    esc(label) +
    "</button>";
  function scope(root) {
    let closed = false;
    const cleaners = [],
      controllers = [];
    function release(fn) {
      try {
        const result = fn();
        if (result && typeof result.catch === "function")
          result.catch(() => {});
      } catch (e) {
        /* one failed release must not retain other resources */
      }
    }
    const api = {
      get alive() {
        return !closed && root.isConnected;
      },
      add(fn) {
        if (closed) release(fn);
        else cleaners.push(fn);
      },
      controller() {
        const c = new AbortController();
        controllers.push(c);
        return c;
      },
      close() {
        if (closed) return;
        closed = true;
        document.removeEventListener("visibilitychange", hidden);
        controllers.forEach((c) => c.abort());
        cleaners.splice(0).reverse().forEach(release);
      },
    };
    const hidden = () => {
      if (document.hidden) {
        controllers.forEach((c) => c.abort());
        // Pause resources, not the page itself: controls remain usable on return.
        cleaners.slice().reverse().forEach(release);
      }
    };
    document.addEventListener("visibilitychange", hidden);
    return api;
  }
  function download(name, data) {
    App.utils.downloadText(
      name,
      typeof data === "string" ? data : JSON.stringify(data, null, 2),
    );
  }
  function protect(root, fn) {
    return async () => {
      const status = root.querySelector("[data-status]");
      try {
        await fn();
      } catch (e) {
        if (root.isConnected && status)
          status.textContent = e.message || pick("İşlem tamamlanamadı.", "The action could not be completed.", "Der Vorgang konnte nicht abgeschlossen werden.");
      }
    };
  }
  App.discovery = {
    page,
    input,
    field,
    button,
    scope,
    download,
    protect,
  };
})();
