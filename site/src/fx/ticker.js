import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Ders şeridi: iki sıra zıt yönlere akar; kaydırma hızlandıkça hızlanır, yön değişince döner ve eğilir.
export function setupTicker({ velocity, reduceMotion }) {
  const section = document.querySelector('.ticker');
  if (!section || reduceMotion) return;
  const rows = Array.from(section.querySelectorAll('.ticker__row')).map((row, i) => ({
    row,
    track: row.querySelector('.ticker__track'),
    dir: i % 2 ? 1 : -1,
    pos: i % 2 ? -50 : 0,
  }));
  const wrap = gsap.utils.wrap(-50, 0);
  let visible = false;
  let sign = 1;
  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: (self) => (visible = self.isActive) });
  gsap.ticker.add((time, deltaMs) => {
    if (!visible) return;
    const v = velocity.v;
    if (Math.abs(v) > 0.02) sign = v > 0 ? 1 : -1;
    const speed = (2.2 + Math.abs(v) * 40) * (deltaMs / 1000);
    rows.forEach((r) => {
      r.pos = wrap(r.pos + r.dir * sign * speed);
      gsap.set(r.track, { xPercent: r.pos });
      gsap.set(r.row, { skewX: -v * 10 * r.dir });
    });
  });
}
