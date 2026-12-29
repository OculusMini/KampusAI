/* Device-aware rendering. Keeps every study tool available while lowering visual GPU work on phones. */
(function () {
  const root = document.documentElement;
  const valid = new Set(["auto", "lite", "full"]);
  const mobile = window.matchMedia("(max-width: 860px), (pointer: coarse)");
  const fallback = (value) => Number.isFinite(value) && value > 0 ? value : Infinity;
  const lowMemory = fallback(Number(navigator.deviceMemory)) <= 4;
  const fewCores = fallback(Number(navigator.hardwareConcurrency)) <= 4;
  let preference = "auto";

  function read() {
    try {
      const saved = App.prefs.get("performanceMode", "auto");
      return valid.has(saved) ? saved : "auto";
    } catch (_) { return "auto"; }
  }

  function apply(next) {
    preference = valid.has(next) ? next : "auto";
    const lite = preference === "lite" || (preference === "auto" && (mobile.matches || lowMemory || fewCores));
    root.dataset.uiPerformance = lite ? "lite" : "full";
    root.dataset.uiPerformanceMode = preference;
    window.dispatchEvent(new CustomEvent("da:performance", { detail: { mode: preference, lite } }));
    return lite;
  }

  function set(next) {
    preference = valid.has(next) ? next : "auto";
    App.prefs.set("performanceMode", preference);
    return apply(preference);
  }

  apply(read());
  if (mobile.addEventListener) mobile.addEventListener("change", () => apply(preference));
  else mobile.addListener(() => apply(preference));

  App.performance = {
    mode: () => preference,
    isLite: () => root.dataset.uiPerformance === "lite",
    set,
    deviceProfile: () => ({ mobile: mobile.matches, lowMemory, fewCores }),
  };
})();
