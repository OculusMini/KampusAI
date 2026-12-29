/* Branded first paint for Android/Web: take over the early HTML boot layer.
   The app never waits for this animation to finish. */
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const DURATION_MS = document.documentElement.dataset.uiMotionLevel === "gentle" ? 400 : 1050;
  let el = document.getElementById("startupPreload");
  let timer = 0, safety = 0, observer = null, started = false;
  let appReady = false, minElapsed = false, leaving = false;

  function dismiss() {
    clearTimeout(timer);
    clearTimeout(safety);
    clearTimeout(window.__startupFallback);
    observer?.disconnect();
    if (el) { el.remove(); el = null; }
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pagehide", dismiss);
    document.removeEventListener("visibilitychange", onVisibility);
    reduced.removeEventListener?.("change", onReduced);
  }
  function onKey(e) {
    if (["Escape", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      dismiss();
    } else if (e.key === "Tab") dismiss();
  }
  function onReduced() { if (reduced.matches) dismiss(); }
  function onVisibility() {
    // On Android document.hidden can be true while the WebView is first attached.
    // Keep the static brand visible and animate only after the first resume.
    if (!document.hidden && !started) run();
    else if (document.hidden && started) dismiss();
  }
  function maybeLeave() {
    if (!el || !started || leaving || !minElapsed || !appReady) return;
    leaving = true;
    el.classList.add("is-leaving");
    safety = setTimeout(dismiss, 500);
  }
  App.startup = {
    dismiss,
    ready() { appReady = true; maybeLeave(); },
    get active() { return !!el; }
  };
  if (reduced.matches || App.prefs.get("a11yMotion", false) || window.__startupSkip ||
      document.documentElement.dataset.uiMotionLevel === "off" || document.documentElement.dataset.uiIntro === "off") {
    dismiss();
    return;
  }

  function run() {
    if (started || !el || !el.isConnected || window.__startupSkip) return;
    started = true;
    clearTimeout(window.__startupFallback);
    el.className = "startup-brand";
    el.innerHTML =
      '<div class="startup-kinetic" aria-hidden="true">' +
      '<span class="startup-kinetic__campus">KAMPÜS</span>' +
      '<span class="startup-kinetic__wipe"></span>' +
      '<span class="startup-kinetic__ai">AI</span></div>' +
      '<div class="startup-lockup">' +
      '<span class="startup-logo" aria-hidden="true">' + App.icon("logo") + '</span>' +
      '<span class="startup-word">Kampüs<span>AI</span></span></div>' +
      '<button type="button" class="startup-skip">' +
      App.utils.esc(App.i18n.pick("Geç", "Skip", "Überspringen")) + "</button>";

    el.style.setProperty("--startup-duration", DURATION_MS + "ms");
    el.addEventListener("animationend", (e) => {
      if (e.target === el && e.animationName === "kinetic-leave") dismiss();
    });
    // Stay visible until routing is ready: do not reveal an empty application view.
    timer = setTimeout(() => { minElapsed = true; maybeLeave(); }, DURATION_MS);
    // Still release if initialization fails (never block the app forever).
    safety = setTimeout(() => { appReady = true; minElapsed = true; maybeLeave(); }, 8000);
  }

  // Do not disable the entrance permanently because Android initially reports hidden.
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("keydown", onKey);
  window.addEventListener("pagehide", dismiss);
  reduced.addEventListener?.("change", onReduced);
  el.addEventListener("click", dismiss, { once: true });
  observer = new MutationObserver(() => {
    if (document.documentElement.hasAttribute("data-a11y-motion") || document.documentElement.dataset.uiMotionLevel === "off" || document.documentElement.dataset.uiIntro === "off") dismiss();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-a11y-motion", "data-ui-motion-level", "data-ui-intro"] });
  if (!document.hidden) run();
})();
