import { gsap } from 'gsap';

// Mobil / tablet menüsü: perde gibi açılır, bağlantılar sırayla yükselir. Esc ile kapanır.
export function setupMenu({ lenis, reduceMotion, goTo }) {
  const btn = document.querySelector('.nav__menu');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const root = document.documentElement;
  const links = menu.querySelectorAll('.menu__link');
  const tl = gsap
    .timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: 'expo.inOut' })
    .fromTo(links, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out' }, 0.35)
    .fromTo('.menu__foot', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.6);
  let open = false;
  menu.inert = true;

  const toggle = (next) => {
    if (next === open) return;
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    root.classList.toggle('menu-open', open);
    if (open) {
      if (reduceMotion) tl.progress(1);
      else tl.timeScale(1).play();
      if (lenis) lenis.stop();
    } else {
      if (reduceMotion) tl.progress(0);
      else tl.timeScale(1.7).reverse();
      if (lenis) lenis.start();
    }
  };

  btn.addEventListener('click', () => toggle(!open));
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      toggle(false);
      goTo(a.getAttribute('href').slice(1));
    }),
  );
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) toggle(false);
  });
  window.addEventListener('resize', () => {
    if (open && window.innerWidth > 1020) toggle(false);
  });
}
