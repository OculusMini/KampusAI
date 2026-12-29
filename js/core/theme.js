/* Theme choice and resolved light/dark appearance. */
(function () {
  const THEMES = {
    dark: { icon: "moon", labelKey: "theme.dark" },
    light: { icon: "sun", labelKey: "theme.light" },
    system: { icon: "sun", labelKey: "theme.system" }
  };
  const DEFAULT = "dark";
  let theme = App.prefs.get("theme", DEFAULT);
  if (!THEMES[theme]) theme = DEFAULT;
  const listeners = [];
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  const effective = () => theme === "system" ? (media?.matches ? "light" : "dark") : theme;

  function apply() {
    const resolved = effective(), root = document.documentElement;
    root.setAttribute("data-theme", resolved);
    root.setAttribute("data-theme-choice", theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", resolved);
    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || (resolved === "light" ? "#edf0f5" : "#121318"));
    try { if (window.KampusNative?.setLightBars) window.KampusNative.setLightBars(resolved === "light"); } catch (_) { /* unavailable */ }
  }
  function notify() { listeners.forEach((fn) => { try { fn(theme); } catch (error) { console.error(error); } }); }
  if (media?.addEventListener) media.addEventListener("change", () => { if (theme === "system") { apply(); notify(); } });
  else if (media?.addListener) media.addListener(() => { if (theme === "system") { apply(); notify(); } });

  App.theme = {
    list: THEMES,
    get current() { return theme; },
    get effective() { return effective(); },
    set(next) {
      if (!THEMES[next] || next === theme) return;
      theme = next;
      App.prefs.set("theme", theme);
      apply();
      notify();
    },
    onChange(fn) { listeners.push(fn); },
    apply
  };
  apply();
})();
