import { gsap } from 'gsap';

const fmt = (n) => n.toFixed(2).replace('.', ',');
const PH_COLORS = gsap.utils.interpolate(['#ff5a6e', '#f8bd2b', '#86e6da', '#37a99a', '#6a7bff']);
const phLabel = (ph) => (ph < 4 ? 'Asidik' : ph < 6.5 ? 'Zayıf asidik' : ph <= 7.5 ? 'Nötr' : ph < 10 ? 'Zayıf bazik' : 'Bazik');

// Kendin dene: sekmeler, pH sürgüsü, küre ve DNA'yı sürükleme.
// 3B sahne sonradan yüklendiği için attach(stage) ile bağlanır; sahne yoksa da HTML kısmı çalışır.
export function setupPlay({ reduceMotion }) {
  let stage = null;
  const section = document.getElementById('dene');

  // ---------------------------------------------------------------- Kendin dene
  if (section) {
    const tabs = Array.from(section.querySelectorAll('[data-play]'));
    const panels = Array.from(section.querySelectorAll('.play__panel'));
    const range = section.querySelector('#play-range');
    const readout = section.querySelector('#play-ph');
    const value = section.querySelector('[data-play-value]');
    const label = section.querySelector('[data-play-label]');
    const pct = section.querySelector('[data-play-pct]');
    const area = section.querySelector('.play__stage');
    let mode = 'ph';
    section.dataset.mode = mode;

    const select = (next, focus = false) => {
      if (next === mode) return;
      mode = next;
      section.dataset.mode = mode;
      tabs.forEach((t) => {
        const on = t.dataset.play === mode;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach((p) => {
        const on = p.id === `panel-${mode}`;
        p.hidden = !on;
        if (on && !reduceMotion) gsap.fromTo(p, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
      });
      if (stage) stage.setPlayMode(mode);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t.dataset.play));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n.dataset.play, true);
      });
    });

    const renderPH = () => {
      const k = Number(range.value) / 100;
      const ph = 2 + 10 * k;
      value.textContent = fmt(ph);
      label.textContent = phLabel(ph);
      pct.textContent = `%${range.value}`;
      range.style.setProperty('--k', k);
      readout.style.setProperty('--ph-color', PH_COLORS(k));
      range.setAttribute('aria-valuetext', `pH ${fmt(ph)}, ${phLabel(ph)}`);
      if (stage) stage.setPlayValue(k);
    };
    range.addEventListener('input', renderPH);
    renderPH();

    // Sürükleme: yatay hareket döndürür, dikey hareket eğer. Dokunmatikte dikey kaydırma serbest kalır.
    let last = null;
    area.addEventListener('pointerdown', (e) => {
      last = { x: e.clientX, y: e.clientY };
      area.setPointerCapture(e.pointerId);
      area.classList.add('is-dragging');
    });
    area.addEventListener('pointermove', (e) => {
      if (!last || !stage) return;
      stage.dragPlay(e.clientX - last.x, e.pointerType === 'touch' ? 0 : e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
    });
    const end = () => {
      last = null;
      area.classList.remove('is-dragging');
      if (stage) stage.releasePlay();
    };
    area.addEventListener('pointerup', end);
    area.addEventListener('pointercancel', end);
  }

  return {
    attach(s) {
      stage = s;
      if (!section || !stage) return;
      stage.setPlayMode(section.dataset.mode);
      stage.setPlayValue(Number(section.querySelector('#play-range').value) / 100);
    },
  };
}

// Sık sorulan sorular: aynı anda tek cevap açık durur.
export function setupFaq({ reduceMotion }) {
  const items = Array.from(document.querySelectorAll('.faq__item'));
  const setOpen = (item, open) => {
    const btn = item.querySelector('.faq__q');
    const answer = item.querySelector('.faq__a');
    if (open === item.classList.contains('is-open')) return;
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    gsap.killTweensOf(answer);
    if (open) {
      answer.hidden = false;
      if (!reduceMotion) gsap.fromTo(answer, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.55, ease: 'expo.out' });
    } else if (reduceMotion) {
      answer.hidden = true;
    } else {
      gsap.to(answer, {
        height: 0,
        opacity: 0,
        duration: 0.4,
        ease: 'power3.inOut',
        onComplete: () => {
          answer.hidden = true;
          gsap.set(answer, { clearProps: 'height,opacity' });
        },
      });
    }
  };
  items.forEach((item) =>
    item.querySelector('.faq__q').addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach((other) => other !== item && setOpen(other, false));
      setOpen(item, open);
    }),
  );
}
