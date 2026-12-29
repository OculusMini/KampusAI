// Canlı sistem durumu: paneldeki her değer gerçek ölçümdür, uydurma sayı yoktur.
//   • İnternet YZ çekirdeği: sunucunun herkese açık /health ve /durum uçları (gecikme, etkin model, kota)
//   • Sürüm: sitenin kendi surum.json dosyası
//   • Bu cihaz: WebGL2/WebGPU (3B), WebAssembly SIMD (Soru Asistanı'nın internetsiz OCR'ı), çekirdek, bellek,
//     çevrimdışı önbellek. Cihaz bilgileri yalnız ekranda gösterilir, hiçbir yere gönderilmez.
// Panel görünür olduğunda 60 sn'de bir yenilenir; sekme gizliyken ve panel ekran dışındayken durur.
import { STATUS } from '../../site.config.js';

const $ = (s, r = document) => r.querySelector(s);
/** gemini-3.1-flash-lite → "Gemini 3.1 Flash-Lite", gemma-4-26b-a4b-it → "Gemma 4" */
function modelName(id) {
  const s = String(id), v = (s.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1];
  if (/gemma-4/.test(s)) return 'Gemma 4';
  if (/flash-lite/.test(s)) return 'Gemini ' + (v ? v + ' ' : '') + 'Flash-Lite';
  if (/flash/.test(s)) return 'Gemini ' + (v ? v + ' ' : '') + 'Flash';
  return s;
}

// WebAssembly SIMD: wasm-feature-detect'in küçük deneme modülü (Soru Asistanı'nın OCR çekirdeği SIMD ister)
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);

function deviceChecks() {
  let gl = 'yok', soft = false;
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('webgl2');
    if (ctx) {
      gl = 'WebGL2';
      const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
      const r = dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      soft = /swiftshader|llvmpipe|software|basic render/i.test(r);
      const lose = ctx.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
  } catch {
    /* yok */
  }
  let simd = false;
  try {
    simd = typeof WebAssembly === 'object' && WebAssembly.validate(SIMD);
  } catch {
    simd = false;
  }
  return {
    gl, soft, simd,
    gpu: 'gpu' in navigator,
    cores: navigator.hardwareConcurrency || 0,
    mem: navigator.deviceMemory || 0,
    offline: 'serviceWorker' in navigator && 'indexedDB' in window,
  };
}

function set(key, value, sub, state) {
  const el = document.querySelector(`[data-tm="${key}"]`);
  if (!el) return;
  $('.tm__v', el).textContent = value;
  if (sub !== undefined) $('.tm__s', el).textContent = sub;
  el.dataset.state = state || 'ok';
}

async function timed(url) {
  const t0 = performance.now();
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
    const body = res.ok ? await res.json() : null;
    return { ok: res.ok, body, ms: Math.round(performance.now() - t0) };
  } catch {
    return { ok: false, body: null, ms: 0 };
  } finally {
    clearTimeout(tm);
  }
}

export function setupTelemetry({ reduceMotion }) {
  const panel = $('#telemetry');
  const pill = $('#heroStatus');
  if (!panel && !pill) return;
  const server = location.hostname === 'kampusai-tanitim.pages.dev' ? '/api' :
    String((STATUS && STATUS.server) || '').replace(/\/+$/, '');
  let last = 0, timer = 0, visible = false;

  // Cihaz uyumluluğu bir kez ölçülür (değişmez)
  const d = deviceChecks();
  set('gl', d.gl === 'yok' ? 'Yok' : d.soft ? 'Yazılım' : 'Donanım', d.gl === 'yok' ? 'Sade görünüm kullanılır' : d.gl + (d.gpu ? ' ve WebGPU var' : ' var'), d.gl === 'yok' ? 'warn' : d.soft ? 'warn' : 'ok');
  set('ocr', d.simd ? 'Hazır' : 'Uyumsuz', d.simd ? 'İnternetsiz çalışır' : 'Fotoğraf yapay zekâya gönderilebilir', d.simd ? 'ok' : 'warn');
  set('cpu', d.cores ? d.cores + ' çekirdek' : '—', d.mem ? '≥ ' + d.mem + ' GB bellek (tarayıcıya göre)' : 'Bellek bilgisi paylaşılmıyor', 'ok');
  set('offline', d.offline ? 'Destekleniyor' : 'Sınırlı', d.offline ? 'Önbellek ve yerel kayıt' : 'Uygulamayı kurman önerilir', d.offline ? 'ok' : 'warn');

  async function refresh() {
    last = Date.now();
    tick();
    const [health, durum] = await Promise.all([
      server ? timed(server + '/health') : Promise.resolve({ ok: false }),
      server ? timed(server + '/durum') : Promise.resolve({ ok: false }),
    ]);
    const online = health.ok && health.body && health.body.ok;
    set('core', online ? 'Çevrimiçi' : server ? 'Ulaşılamıyor' : '—', online ? 'Gecikme ' + health.ms + ' ms' : 'Uygulama cihazdaki modelle çalışabilir', online ? 'ok' : 'warn');
    if (durum.ok && durum.body) {
      const models = durum.body.modeller || [];
      const dolu = (durum.body.dolu || []).length;
      set('model', models.length ? modelName(models[0].model) : 'Gemini Flash-Lite', models.length > 1 ? '+' + (models.length - 1) + ' yedek model hazır' : 'Kota dolarsa Gemma 4 devreye girer', 'ok');
      set('quota', dolu ? 'Yedek modelde' : 'Normal', dolu ? dolu + ' modelin günlük kotası doldu' : 'Gün ' + (durum.body.gun || ''), dolu ? 'warn' : 'ok');
    } else {
      set('model', '—', 'Durum alınamadı', 'warn');
      set('quota', '—', '', 'warn');
    }
    if (pill) {
      pill.dataset.state = online ? 'ok' : 'warn';
      $('.live-pill__t', pill).textContent = online ? 'YZ çekirdeği çevrimiçi, ' + health.ms + ' ms' : 'YZ çekirdeği çevrimdışı';
    }
    if (panel) panel.dataset.state = online ? 'ok' : 'warn';
  }

  function tick() {
    const el = $('#tmClock');
    if (!el || !last) return;
    const s = Math.round((Date.now() - last) / 1000);
    el.textContent = s < 5 ? 'şimdi ölçüldü' : 'son ölçüm ' + s + ' sn önce';
  }

  function schedule() {
    clearInterval(timer);
    if (document.hidden || !visible) return;
    if (Date.now() - last > 60000) refresh();
    timer = setInterval(() => { tick(); if (Date.now() - last > 60000) refresh(); }, reduceMotion ? 5000 : 1000);
  }

  // Panel ekrana gelince ölç; ekran dışındayken ağ ve zamanlayıcı durur
  if (panel && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      schedule();
    }, { rootMargin: '200px 0px' }).observe(panel);
  } else visible = true;
  document.addEventListener('visibilitychange', schedule);
  // Açılıştaki küçük durum rozeti için bir kez ölç (panel aşağıda olsa da)
  setTimeout(() => { if (!last) refresh(); }, 2500);
}
