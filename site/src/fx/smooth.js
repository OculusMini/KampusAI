import Lenis from 'lenis';
import { gsap } from 'gsap';

// Ataletli yumuşak kaydırma (fare tekerleği). Dokunmatik cihazlarda tarayıcının kendi kaydırması kalır.
export function setupSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true, autoRaf: false });
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
