/* Desktop navigation is a view of the router, never a separate application state. */
(function () {
  const nav = /** @type {HTMLElement} */ (document.querySelector('#desktopNav'));
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll('a[data-desktop-route]')).map(el=>/** @type {HTMLAnchorElement} */(el));
  const pill = /** @type {HTMLElement} */ (nav.querySelector('.desktop-nav__indicator'));
  const desktop = matchMedia('(min-width: 1100px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, animation = null;
  const text = [
    ['Konu Anlatımı', 'Lessons'], ['Deney Laboratuvarı', 'Science Lab'],
    ['Yapay Zekâ', 'AI Assistant'], ['Bugün', 'Today'], ['Ders Programı', 'Study Schedule'],
  ];
  function active() {
    const r = App.router.current().name;
    return links.find(a => a.dataset.desktopRoute === r || (a.dataset.desktopAlso || '').split(',').filter(Boolean).includes(r));
  }
  function reduced() { return reduce.matches || document.documentElement.hasAttribute('data-a11y-motion') || document.documentElement.dataset.uiMotionLevel !== 'full'; }
  function align() {
    frame = 0;
    // Yalnız açık sayfanın sekmesi vurgulanır; üzerine gelinen ya da odakta kalan sekme iz bırakmaz.
    const target = active(), current = target;
    links.forEach(a => {
      const on = a === current;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (!desktop.matches || !target || document.hidden) { pill.hidden = true; animation?.cancel(); return; }
    const rect = target.getBoundingClientRect(), box = nav.getBoundingClientRect();
    const x = rect.left - box.left - nav.clientLeft, y = rect.top - box.top - nav.clientTop;
    const old = pill.hidden ? null : getComputedStyle(pill).transform;
    animation?.cancel();
    pill.hidden = false;
    pill.style.width = rect.width + 'px'; pill.style.height = rect.height + 'px';
    pill.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if (old && old !== 'none' && !reduced() && typeof pill.animate === 'function') {
      animation = pill.animate([{transform:old}, {transform:pill.style.transform}], {duration:240,easing:'cubic-bezier(.2,.75,.3,1)'});
      animation.finished.catch(() => {});
    }
  }
  function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(align); }
  nav.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    const index = links.findIndex(a=>a===document.activeElement); if (index < 0) return;
    e.preventDefault();
    links[e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length].focus();
  });
  function language() {
    const en = App.i18n.lang === 'en';
    links.forEach((a,i) => { a.querySelector('.desktop-nav__label').textContent = (App.i18n && App.i18n.pick ? App.i18n.pick((text[i])[0],(text[i])[1]) : (text[i][en ? 1 : 0])); a.title = (App.i18n && App.i18n.pick ? App.i18n.pick((text[i])[0],(text[i])[1]) : (text[i][en ? 1 : 0])); });
    nav.setAttribute('aria-label', (App.i18n && App.i18n.pick ? App.i18n.pick("Ana çalışma alanları","Main workspaces") : (en ? 'Main workspaces' : 'Ana çalışma alanları')));
    schedule();
  }
  window.addEventListener('da:route', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('da:appearance', schedule);
  document.addEventListener('visibilitychange', () => { animation?.cancel(); schedule(); });
  desktop.addEventListener('change', schedule); reduce.addEventListener('change', schedule);
  const preferences = new MutationObserver(() => { animation?.cancel(); schedule(); });
  preferences.observe(document.documentElement, {attributes:true,attributeFilter:['data-a11y-motion','data-ui-motion-level']});
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); animation?.cancel(); });
  window.addEventListener('pageshow', schedule);
  const observer = new ResizeObserver(schedule); observer.observe(nav); links.forEach(a => observer.observe(a));
  document.fonts?.ready.then(schedule).catch(() => {});
  // Sidebar collapse changes the available width without a window resize.
  App.i18n.onChange(language); language();
  App.desktopWorkspace = { refresh:schedule };
})();
