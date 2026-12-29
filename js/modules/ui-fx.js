/* =========================================================
   ui-fx.js — v1.76 görsel katman
     • ortam: renk ağı (mesh) + yavaş süzülen ışık parçacıkları; fareyle hafif paralaks
     • fare ışığı: karolarda imleci izleyen parıltı ve kenar ışığı; hafif 3B eğim
     • kaydırınca belirme (IntersectionObserver): ekranın altındaki kartlar süzülerek gelir
     • sayaçlar: tam sayı istatistikleri görsel katmanda 0'dan sayar (metnin kendisi hiç değişmez)
     • ipuçları: yalnız simgeli düğmelerin adı (aria-label) şık bir balonda
     • tema değişimi: View Transitions API ile yumuşak geçiş (destekleyen tarayıcıda, kullanıcı tıklayınca)
   Kurallar: yalnız transform/opacity ve öğeye özel CSS değişkenleri; işaretçi olayları requestAnimationFrame
   ile kare başına bir kez işlenir. Dokunmatik ekran, azaltılmış hareket, data-a11y-motion, hareket
   "sade/kapalı", düşük güç (lite/nogpu) ve yüksek kontrastta efektler kapalıdır. Açılış animasyonuna dokunmaz.
   ========================================================= */
(function () {
  const root = document.documentElement;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const calm = () => !!(App.motion && App.motion.reduced()) || root.dataset.uiMotionLevel === "gentle" ||
    root.classList.contains("lite") || root.classList.contains("nogpu") || root.hasAttribute("data-a11y-contrast");
  const TILES = ".hub-tile, .subj-card, .discovery-tile, .lab-tile, .about-feat, .sa-scan, .study-card, a.card, .subj-continue";
  const PANELS = ".card, .stat, .settings-section";
  const REVEAL = ".page > .card, .page > section, .page > .grid > *, .hub-tile, .subj-card, .study-card, .discovery-tile, .lab-tile, .about-feat, .sa-scan, .bar-row";

  /* ---------- Ortam: parçacıklar ve paralaks ---------- */
  function decorate() {
    const a = document.querySelector(".ui-aurora");
    if (!a || a.dataset.fx) return a;
    a.dataset.fx = "1";
    const dots = [];
    for (let i = 0; i < 16; i++) {
      // Sabit tohumla dağılım: her açılışta aynı, rastgele görünen yerleşim
      const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
      dots.push('<b style="--x:' + (r(1) * 100).toFixed(1) + "%;--y:" + (40 + r(2) * 70).toFixed(1) + "%;--s:" + (1.5 + r(3) * 2.5).toFixed(1) +
        "px;--d:" + (16 + r(4) * 18).toFixed(1) + "s;--w:" + (-r(5) * 30).toFixed(1) + 's"></b>');
    }
    a.insertAdjacentHTML("beforeend", dots.join(""));
    return a;
  }

  /* ---------- Fare ışığı ve 3B eğim (tek işleyici, kare başına bir kez) ---------- */
  let host = null, last = null, raf = 0, aurora = null;
  const relOk = new WeakMap();
  /** "rel": konumsuz (relative verilir) · "own": zaten konumlu · false: dokunma */
  function canHost(el) {
    if (relOk.has(el)) return relOk.get(el);
    let mode = getComputedStyle(el).position !== "static" ? "own" : "rel";
    // Konumsuz öğeye relative verirsek mutlak konumlu iç öğeleri kayar: o kartlara dokunulmaz
    if (mode === "rel" && Array.from(el.children).some((c) => /absolute|fixed/.test(getComputedStyle(c).position))) mode = false;
    relOk.set(el, mode);
    return mode;
  }
  // Işık ::before (karoda içeriğin arkasında) ve ::after (kenar ışığı) ile çizilir: DOM'a öğe eklenmez
  function enter(el) {
    const mode = canHost(el);
    if (!mode) return;
    if (mode === "rel") el.classList.add("fx-rel");
    el.classList.add("fx-host", "fx-on");
    if (el.matches(TILES)) el.classList.add("fx-tilt");
  }
  function leave(el) {
    if (!el) return;
    el.classList.remove("fx-on");
    el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
  }
  function frame() {
    raf = 0;
    const e = last;
    if (!e) return;
    if (aurora) { aurora.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3)); aurora.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3)); }
    const t = e.target instanceof Element ? e.target.closest(TILES + "," + PANELS) : null;
    if (t !== host) { leave(host); host = t; if (t) enter(t); }
    if (!host || !host.classList.contains("fx-on")) return;
    const r = host.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    host.style.setProperty("--mx", x.toFixed(0) + "px");
    host.style.setProperty("--my", y.toFixed(0) + "px");
    if (host.classList.contains("fx-tilt") && r.width < 720) {
      host.style.setProperty("--rx", ((0.5 - y / r.height) * 5).toFixed(2) + "deg");
      host.style.setProperty("--ry", ((x / r.width - 0.5) * 5).toFixed(2) + "deg");
    }
  }
  function onMove(e) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (!finePointer.matches || calm()) { if (host) { leave(host); host = null; } return; }
    last = e;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  /* ---------- Kaydırınca belirme + sayaçlar ---------- */
  let io = null;
  const INT = /^\d{1,6}$/;
  function count(el) {
    const txt = el.textContent.trim();
    if (el.children.length || !INT.test(txt) || Number(txt) < 2 || el.classList.contains("fx-count")) return;
    el.style.setProperty("--n-to", txt);
    el.classList.add("fx-count");
    // Sayım bitince gerçek metin yeniden görünür (sonradan canlı güncellenen değerler eski kalmasın)
    el.addEventListener("animationend", () => el.classList.remove("fx-count"), { once: true });
    setTimeout(() => el.classList.remove("fx-count"), 1600);
  }
  function watch() {
    if (io) io.disconnect();
    const view = document.getElementById("view");
    if (!view || calm() || typeof IntersectionObserver !== "function") return;
    const seen = new WeakSet();
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const el = en.target;
        if (!seen.has(el)) {                       // ilk ölçüm: ekranda olan hemen görünür kalır, altta olan gizlenip bekler
          seen.add(el);
          if (en.isIntersecting) { io.unobserve(el); el.querySelectorAll(".stat__value").forEach(count); if (el.matches(".stat__value")) count(el); continue; }
          el.classList.add("fx-reveal");
          continue;
        }
        if (en.isIntersecting) {
          el.classList.add("is-revealed");
          el.querySelectorAll(".stat__value").forEach(count);
          io.unobserve(el);
        }
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    const nodes = Array.from(view.querySelectorAll(REVEAL)).filter((el, i, all) => !all.some((p) => p !== el && p.contains(el))).slice(0, 80);
    nodes.forEach((el) => io.observe(el));
    view.querySelectorAll(".stat__value").forEach((el) => { if (!nodes.some((n) => n.contains(el))) count(el); });
  }

  /* ---------- İpuçları: simgeli düğmelerin adı ---------- */
  let tip = null, tipFor = null, tipTimer = 0;
  const TIP = "[data-tip], button[aria-label], a[aria-label], button[title], a[title], [role=button][title]";
  function tipTarget(el) {
    const t = el instanceof Element ? el.closest(TIP) : null;
    if (!t) return null;
    const text = t.getAttribute("data-tip") || t.dataset.fxTitle || t.getAttribute("title") || t.getAttribute("aria-label");
    if (!text || (!t.hasAttribute("data-tip") && t.textContent.trim())) return null;   // yazılı düğmede gerek yok
    return { t, text };
  }
  // Tarayıcının sade ipucu iki kez görünmesin: title balon açıkken saklanır, kapanınca geri konur.
  // Adı yalnız title'dan gelen düğmeye aynı metin aria-label olarak da yazılır (erişilebilir ad korunur).
  function hideNativeTitle(t) {
    const title = t.getAttribute("title");
    if (!title) return;
    t.dataset.fxTitle = title;
    if (!t.hasAttribute("aria-label")) t.setAttribute("aria-label", title);
    t.removeAttribute("title");
  }
  function restoreTitle(t) {
    if (!t || !t.dataset.fxTitle) return;
    t.setAttribute("title", t.dataset.fxTitle);
    delete t.dataset.fxTitle;
  }
  function showTip(target) {
    if (!tip) { tip = document.createElement("div"); tip.className = "ui-tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
    tip.textContent = target.text;
    const r = target.t.getBoundingClientRect();
    tip.classList.remove("is-in", "is-below");
    tip.style.left = "0px"; tip.style.top = "0px";
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const below = r.top < h + 14;
    const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    tip.style.left = left + "px";
    tip.style.top = (below ? r.bottom + 8 : r.top - h - 8) + "px";
    tip.classList.toggle("is-below", below);
    requestAnimationFrame(() => tip && tip.classList.add("is-in"));
    tipFor = target.t;
  }
  let pending = null;
  function hideTip() {
    clearTimeout(tipTimer);
    restoreTitle(tipFor); restoreTitle(pending);
    tipFor = null; pending = null;
    if (tip) tip.classList.remove("is-in");
  }
  function onOver(e) {
    if (!finePointer.matches) return;
    const target = tipTarget(e.target);
    if (!target) { if ((tipFor || pending) && !(e.target instanceof Element && (tipFor || pending).contains(e.target))) hideTip(); return; }
    if (target.t === tipFor || target.t === pending) return;
    hideTip();
    pending = target.t;
    hideNativeTitle(target.t);                       // bekleme süresinde de tarayıcı balonu çıkmasın
    tipTimer = setTimeout(() => { pending = null; showTip(target); }, 380);
  }
  // Pencere açılınca odak kendiliğinden "Kapat"a gider; ipucu yalnız klavyeyle gezinirken çıkar.
  let byKey = false;
  document.addEventListener("keydown", () => { byKey = true; }, { passive: true, capture: true });
  document.addEventListener("pointerdown", () => { byKey = false; }, { passive: true, capture: true });
  function onFocus(e) {
    const target = tipTarget(e.target);
    if (target && byKey && e.target.matches(":focus-visible")) { hideTip(); hideNativeTitle(target.t); showTip(target); } else hideTip();
  }

  /* ---------- Tema değişimi: yumuşak geçiş ----------
     Yalnız tema düğmesine (data-theme-set) tıklanınca: geçiş animasyonu teması bir kare sonra uygular,
     temayı değiştirip hemen okuyan kod (Ayarlar → Kaydet, yedekten geri yükleme) eş zamanlı kalır. */
  let armed = 0;
  document.addEventListener("click", (e) => { if (e.target instanceof Element && e.target.closest("[data-theme-set]")) armed = performance.now(); }, true);
  function wrapTheme() {
    if (!App.theme || App.theme._fx || typeof document.startViewTransition !== "function") return;
    const set = App.theme.set.bind(App.theme);
    let running = false;
    App.theme.set = function (next) {
      const fromButton = armed && performance.now() - armed < 400;
      armed = 0;
      if (!fromButton || running || calm() || next === App.theme.current) return set(next);
      running = true;
      const vt = document.startViewTransition(() => set(next));
      vt.finished.finally(() => { running = false; });
      return undefined;
    };
    App.theme._fx = true;
  }

  function init() {
    aurora = decorate();
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", () => { leave(host); host = null; }, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("focusin", onFocus);
    ["scroll", "pointerdown", "keydown"].forEach((n) => document.addEventListener(n, hideTip, { passive: true, capture: true }));
    // İlk sayfa açılış ekranının altında çizilir: kaydırma efekti açılış bitince kurulur
    const whenStarted = (n) => { if (!(App.startup && App.startup.active)) watch(); else if (n < 20) setTimeout(() => whenStarted(n + 1), 300); };
    window.addEventListener("da:route", () => { hideTip(); host = null; whenStarted(0); });
    wrapTheme();
  }

  App.uiFx = { refresh: watch, hideTip };
  init();
})();
