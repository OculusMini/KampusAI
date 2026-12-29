import { gsap } from 'gsap';

// Açılış: düz beyaz slayt seçilir, sonra aynı slayt 3B sahnede katlanıp kâğıt gemi olur.
// Oturumda bir kez oynar; kaydırma, tuş ya da "Geç" ile hemen biter.
export function setupIntro({ enabled }) {
  const el = document.getElementById('intro');
  const root = document.documentElement;
  const off = { active: false, play() {}, cancel() {} };
  let seen = false;
  try { seen = sessionStorage.getItem('kampusai-giris') === '1'; } catch { /* gizli pencere */ }
  if (!enabled || !el || (seen && !location.search.includes('giris'))) return off;

  el.hidden = false;
  root.classList.add('intro-on');
  const shown = performance.now();
  let tl = null;
  let sea = null;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(guard);
    tl?.kill();
    if (sea) sea.intro.k = 1;
    root.classList.remove('intro-on');
    el.hidden = true;
    try { sessionStorage.setItem('kampusai-giris', '1'); } catch { /* yok */ }
    ['wheel', 'touchmove', 'keydown'].forEach((ev) => window.removeEventListener(ev, skip));
  };
  const skip = () => finish();
  const guard = setTimeout(finish, 9000); // sahne geç gelirse sayfa beklemesin
  el.querySelector('.intro__skip').addEventListener('click', finish);
  ['wheel', 'touchmove', 'keydown'].forEach((ev) => window.addEventListener(ev, skip, { passive: true }));

  return {
    active: true,
    play(world) {
      if (done) { if (world) world.intro.k = 1; return; }
      sea = world;
      clearTimeout(guard);
      const wait = Math.max(0, 0.7 - (performance.now() - shown) / 1000);
      tl = gsap.timeline({ delay: wait, onComplete: finish })
        .add(() => el.classList.add('is-selected'))
        .to(el.querySelector('.intro__slide'), { autoAlpha: 0, duration: 0.25, ease: 'none' }, '+=0.75')
        .to(world.intro, { k: 1, duration: 3.1, ease: 'power1.inOut' }, '<')
        .add(() => root.classList.remove('intro-on'), '-=0.7');
    },
    cancel: finish,
  };
}
