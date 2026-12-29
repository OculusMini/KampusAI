import { gsap } from 'gsap';

const fine = () => window.matchMedia('(pointer: fine)').matches;

// Özel imleç: küçük nokta + gecikmeli halka. Bağlantı üzerinde büyür, data-cursor="…" etiketini gösterir.
export function setupCursor() {
  const el = document.querySelector('.cursor');
  if (!el || !fine()) return;
  document.documentElement.classList.add('has-cursor');
  const dot = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  const label = el.querySelector('.cursor__label');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      el.classList.add('is-visible');
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-visible'));
  window.addEventListener('pointerdown', () => el.classList.add('is-down'));
  window.addEventListener('pointerup', () => el.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest('a[href], button, summary, [role="slider"], [data-cursor]');
    const text = target && target.getAttribute('data-cursor');
    el.classList.toggle('is-link', Boolean(target) && !text);
    el.classList.toggle('has-label', Boolean(text));
    if (text) label.textContent = text;
  });
}

// Mıknatıslı düğmeler: imleç yaklaştıkça düğme ona doğru hafifçe kayar, bırakınca yaylanarak döner.
export function setupMagnetic() {
  if (!fine()) return;
  document.querySelectorAll('.btn:not(.btn--block), .nav__links a, .nav__menu, .brand, .video-modal__close').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
    const strength = btn.classList.contains('brand') ? 0.15 : 0.3;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength * 1.2);
    });
    btn.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

// Cam kartlar: fareyi izleyen ışık ve kenar parıltısı; seçili kartlarda hafif 3B eğilme.
export function setupCards() {
  if (!fine()) return;
  const cards = document.querySelectorAll('.glass, .cta__card');
  cards.forEach((card) => {
    const tilt = card.matches('.plan, .card-diagram, .card-rows, .cta__card, .cta__side, .week-card');
    const rotX = tilt ? gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' }) : null;
    const rotY = tilt ? gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' }) : null;
    if (tilt) gsap.set(card, { transformPerspective: 1000 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (tilt) {
        rotY((x / r.width - 0.5) * 6);
        rotX(-(y / r.height - 0.5) * 6);
      }
    });
    card.addEventListener('pointerleave', () => {
      if (tilt) {
        rotX(0);
        rotY(0);
      }
    });
  });
}
