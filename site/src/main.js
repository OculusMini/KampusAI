import '@fontsource-variable/archivo/wdth.css';
import './styles/base.css';
import './styles/slides.css';
import './styles/pages.css';
import { setupPage } from './page.js';
import { setupFilm } from './film.js';
import { setupIntro } from './intro.js';
import { setupMenu } from './fx/menu.js';
import { setupPlay, setupFaq } from './fx/interact.js';
import { setupTelemetry } from './fx/telemetry.js';
import { setupCopy } from './fx/copy.js';
import { setupOcrDemo } from './fx/ocr-demo.js';
import { setupSmoothScroll } from './fx/smooth.js';

const root = document.documentElement;
const params = new URLSearchParams(window.location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('sade-hareket');
const touch = matchMedia('(pointer: coarse)').matches;
const connection = navigator.connection;
const limitedData = Boolean(connection?.saveData || connection?.type === 'cellular' || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType));
if (reduceMotion) root.classList.add('reduce-motion');

const canWebGL = () => {
  if (params.has('nowebgl') || reduceMotion) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
};

function boot() {
  const possible = canWebGL();
  const auto = possible && !limitedData;
  // Kaydırmalı düzen baştan kurulur: sahneler sonradan yüklenince sayfa yüksekliği değişmez.
  if (auto) root.classList.remove('no-webgl');

  const lenis = reduceMotion || touch ? null : setupSmoothScroll();
  const film = setupFilm({ autoplay: !reduceMotion && !limitedData, limited: limitedData, lenis });
  const page = setupPage({ lenis, reduceMotion, film });
  setupMenu({ reduceMotion, lenis, goTo: page.goTo });
  setupCopy();
  setupOcrDemo();
  setupTelemetry({ reduceMotion });
  const play = setupPlay({ reduceMotion });
  setupFaq({ reduceMotion });
  const intro = setupIntro({ enabled: auto && page.atTop(), lenis });

  const button = document.querySelector('.scene-toggle');
  const status = document.querySelector('.scene-status');
  const fallback = () => {
    root.classList.add('no-webgl');
    root.classList.remove('webgl-ready');
    intro.cancel();
    page.measure();
  };

  async function startScenes(explicit = false) {
    button.disabled = true;
    if (explicit) {
      status.hidden = false;
      status.textContent = '3B sahneler hazırlanıyor.';
    }
    try {
      const { createWorlds } = await import('./worlds/index.js');
      await document.fonts?.load('600 40px "Archivo Variable"').catch(() => {});
      const engine = await createWorlds({ canvas: document.getElementById('gl'), onUnavailable: fallback, holdIntro: intro.active });
      root.classList.remove('no-webgl');
      root.classList.add('webgl-ready');
      page.attach(engine);
      play.attach(engine.world('play'));
      page.measure();
      status.hidden = true;
      button.hidden = true;
      intro.play(engine.world('sea'));
      if (import.meta.env.DEV) window.__kampusai = { engine, page, lenis };
    } catch (error) {
      console.warn('[KampüsAI] 3B sahneler başlatılamadı.', error);
      fallback();
      if (explicit) status.textContent = '3B sahneler bu tarayıcıda açılamadı.';
      button.hidden = true;
    }
  }
  button.addEventListener('click', () => startScenes(true));
  if (auto) requestAnimationFrame(() => startScenes());
  else if (possible) button.hidden = false;
}

boot();
