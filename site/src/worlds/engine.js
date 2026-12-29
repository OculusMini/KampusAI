import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { clamp01, damp, NOISE } from './util.js';

// Site, tanıtım filmindeki gibi "slayt dünyalarından" oluşur. Her bölümün kendi sahnesi ve kamerası vardır;
// iki bölümün sınırı ekrandan geçerken iki dünya birden çizilir ve aralarındaki geçiş bu gölgelendiricide
// üretilir. Sınır çizgisi sayfadaki bölüm sınırıyla aynı yerdedir: yazı her zaman kendi dünyasının üzerindedir.
//   edge 0 su yüzeyi · 1 yırtık kâğıt · 2 kıvrılan sayfa · 3 bloklar · 4 ışık
const EDGES = { water: 0, torn: 1, curl: 2, blocks: 3, light: 4 };

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const COMPOSE = /* glsl */ `
  uniform sampler2D tA, tB;
  uniform float uB, uTime, uAspect;
  uniform int uMode;
  varying vec2 vUv;
  ${NOISE}
  // Tek bir bozuk piksel (NaN) parlama geçişinde bütün ekrana yayılmasın.
  vec3 safe(vec3 c) { return vec3(c.r >= 0.0 && c.r < 60.0 ? c.r : 0.0, c.g >= 0.0 && c.g < 60.0 ? c.g : 0.0, c.b >= 0.0 && c.b < 60.0 ? c.b : 0.0); }
  vec3 A(vec2 uv) { return texture2D(tA, vec2(uv.x, clamp(uv.y - uB * 0.3, 0.0, 1.0))).rgb; }
  vec3 B(vec2 uv) { return texture2D(tB, vec2(uv.x, clamp(uv.y + (1.0 - uB) * 0.3, 0.0, 1.0))).rgb; }
  void main() {
    if (uB <= 0.0) { gl_FragColor = vec4(safe(texture2D(tA, vUv).rgb), 1.0); return; }
    if (uB >= 1.0) { gl_FragColor = vec4(safe(texture2D(tB, vUv).rgb), 1.0); return; }
    vec2 uv = vUv;
    float x = uv.x * uAspect;
    float mid = sin(uB * 3.14159);
    vec3 col;
    if (uMode == 0) {
      float e = (sin(x * 5.0 + uTime * 1.3) * 0.010 + sin(x * 11.0 - uTime * 1.9) * 0.005 + (fbm(vec2(x * 3.0, uTime * 0.25)) - 0.5) * 0.05) * mid;
      float d = uv.y - uB - e;
      vec2 off = vec2(sin(uv.y * 60.0 + uTime * 3.0), cos(x * 40.0 + uTime * 2.0)) * 0.012 * exp(-abs(d) * 14.0);
      col = d > 0.0 ? A(uv + off * vec2(0.4, 0.8)) : B(uv + off) * mix(vec3(0.35, 0.95, 0.92), vec3(1.0), smoothstep(0.0, 0.28, -d));
      float line = exp(-abs(d) * 260.0);
      float foam = smoothstep(0.03, 0.0, abs(d + 0.012)) * smoothstep(0.45, 0.8, vnoise(vec2(x * 46.0, uv.y * 120.0 - uTime * 2.0)));
      col += vec3(0.75, 1.0, 0.97) * (line * 0.9 + foam * 0.45);
    } else if (uMode == 1) {
      float n = fbm(vec2(x * 5.0, 3.0));
      float fine = vnoise(vec2(x * 70.0, 9.0)) * 0.006 + vnoise(vec2(x * 160.0, 2.0)) * 0.003;
      float e = ((n - 0.5) * 0.10 + fine) * mid;
      float d = uv.y - uB - e;
      float rim = (0.008 + 0.020 * vnoise(vec2(x * 14.0, 5.0)) + fine) * mid;
      if (d < 0.0) col = B(uv);
      else if (d < rim) { float g = 0.86 + 0.14 * vnoise(vec2(x * 220.0, uv.y * 420.0)); col = vec3(0.97, 0.985, 0.98) * g; }
      else col = A(uv) * (1.0 - 0.55 * exp(-(d - rim) * 26.0) * mid);
    } else if (uMode == 2) {
      // Üstteki slayt silindir gibi kıvrılarak kalkar; arka yüzü kâğıt beyazıdır.
      float tilt = (uv.x - 0.5) * 0.10 * mid;
      float r = 0.085 * mid + 0.0001;
      float d = uv.y - uB - tilt;
      if (d < 0.0) { col = B(uv) * (1.0 - 0.5 * exp(d * 22.0) * mid); }
      else if (d < r * 2.0) {
        float t = d / (r * 2.0);
        float a = t * 3.14159;
        vec3 paper = vec3(0.95, 0.975, 0.97) * (0.42 + 0.62 * sin(a * 0.86 + 0.25));
        vec3 ghost = A(vec2(uv.x, uv.y + (0.5 - t) * r * 3.0));
        col = mix(paper, ghost * 0.9, 0.10);
        col = mix(col, A(uv) * 0.35, smoothstep(0.93, 1.0, t));
      } else col = A(uv) * (1.0 - 0.45 * exp(-(d - r * 2.0) * 24.0) * mid);
    } else if (uMode == 3) {
      float cw = 1.0 / 22.0;
      float cid = floor(x / cw);
      float h1 = hash21(vec2(cid, 4.0));
      float e = (h1 - 0.5) * 0.24 * mid;
      float d = uv.y - uB - e;
      float fx = fract(x / cw);
      float cap = 0.016 * mid;
      col = d > 0.0 ? A(uv) : B(uv);
      if (d < 0.0 && d > -cap) col = mix(vec3(0.91, 0.87, 0.78), vec3(0.12, 0.46, 0.42), step(0.72, h1)) * 1.06;
      if (d < 0.0) col *= 1.0 - 0.22 * smoothstep(0.86, 1.0, fx) * smoothstep(-0.3, 0.0, d);
      else col *= 1.0 - 0.35 * exp(-d * 34.0) * mid;
    } else {
      float e = (fbm(vec2(x * 3.0, uTime * 0.3)) - 0.5) * 0.16 * mid;
      float d = uv.y - uB - e;
      float s = smoothstep(0.05, -0.05, d + (vnoise(vec2(x, uv.y) * 90.0) - 0.5) * 0.05);
      col = mix(A(uv), B(uv), s);
      col += vec3(0.42, 1.2, 1.1) * exp(-abs(d) * 34.0) * 0.9 * mid;
    }
    gl_FragColor = vec4(safe(col), 1.0);
  }
`;

const FINAL = /* glsl */ `
  uniform sampler2D tMap;
  uniform float uTime, uSpeed, uVignette;
  varying vec2 vUv;
  ${NOISE}
  // Khronos PBR Neutral: marka renkleri ve kâğıt beyazı doygunluğunu korur.
  vec3 neutral(vec3 c) {
    const float S = 0.8 - 0.04;
    const float D = 0.15;
    float x = min(c.r, min(c.g, c.b));
    float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
    c -= off;
    float peak = max(c.r, max(c.g, c.b));
    if (peak < S) return c;
    float d = 1.0 - S;
    float np = 1.0 - d * d / (peak + d - S);
    c *= np / peak;
    float g = 1.0 - 1.0 / (D * (peak - np) + 1.0);
    return mix(c, vec3(np), g);
  }
  void main() {
    vec2 d = vUv - 0.5;
    float r = dot(d, d);
    vec2 off = d * r * uSpeed * 0.05;
    vec3 c = vec3(texture2D(tMap, vUv + off).r, texture2D(tMap, vUv).g, texture2D(tMap, vUv - off).b);
    c *= 1.0 - uVignette * smoothstep(0.12, 0.75, r * 1.6);
    c = neutral(max(c, 0.0));
    c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    c += (hash21(vUv * 900.0 + fract(uTime)) - 0.5) * 0.022;
    gl_FragColor = vec4(c, 1.0);
  }
`;

export function detectQuality() {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const params = new URLSearchParams(window.location.search);
  const low = small || coarse || (navigator.hardwareConcurrency || 8) <= 4 || params.has('dusuk');
  return { low, bloom: !params.has('bloomsuz') };
}

// sections: [{ el, name, edge, create }] — sayfadaki sırayla. create(ctx) dünyayı kurar ve şunları döndürür:
//   { scene, camera, update({ p, enter, leave, t, dt, pointer, portrait, w, h }) }
export async function createEngine({ canvas, sections, onUnavailable, onFrame }) {
  const quality = detectQuality();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x04191c, 1);
  renderer.shadowMap.enabled = !quality.low;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const maxDpr = Math.min(window.devicePixelRatio || 1, quality.low ? 1.5 : 1.75);
  let scale = 1;

  const target = (samples, depth) =>
    new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: depth, generateMipmaps: false });
  const rtA = target(quality.low ? 2 : 4, true);
  const rtB = target(quality.low ? 2 : 4, true);
  const rtC = target(0, false);
  const bloom = quality.bloom ? new UnrealBloomPass(new THREE.Vector2(256, 256), quality.low ? 0.35 : 0.5, 0.55, 1.0) : null;

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const compose = new THREE.ShaderMaterial({
    uniforms: { tA: { value: rtA.texture }, tB: { value: rtB.texture }, uB: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 }, uMode: { value: 0 } },
    vertexShader: VERT, fragmentShader: COMPOSE, depthTest: false, depthWrite: false,
  });
  const final = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: rtC.texture }, uTime: { value: 0 }, uSpeed: { value: 0 }, uVignette: { value: 0.22 } },
    vertexShader: VERT, fragmentShader: FINAL, depthTest: false, depthWrite: false, toneMapped: false,
  });
  const pass = (material, rt) => {
    quad.material = material;
    renderer.setRenderTarget(rt);
    renderer.render(quadScene, quadCam);
  };

  const ctx = { quality, renderer, fineHover: window.matchMedia('(hover: hover) and (pointer: fine)').matches };
  const slots = sections.map((s) => ({ ...s, world: null, top: 0, height: 0, p: 0, enter: 0, leave: 0 }));

  let W = 1;
  let H = 1;
  let vh = 1;
  let portrait = false;
  function measure() {
    vh = window.innerHeight;
    const y = window.scrollY;
    slots.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + y;
      s.height = r.height;
    });
  }
  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    portrait = W / H < 0.85;
    const dpr = maxDpr * scale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    const w = Math.round(W * dpr);
    const h = Math.round(H * dpr);
    rtA.setSize(w, h);
    rtB.setSize(w, h);
    rtC.setSize(w, h);
    if (bloom) bloom.setSize(w, h);
    compose.uniforms.uAspect.value = W / H;
    measure();
  }

  function ensure(slot) {
    if (slot.world || slot.failed) return slot.world;
    try {
      slot.world = slot.create(ctx);
    } catch (error) {
      slot.failed = true;
      console.warn('[KampüsAI] sahne kurulamadı:', slot.name, error);
    }
    return slot.world;
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.inside = true;
    },
    { passive: true },
  );

  let time = 0;
  let last = performance.now();
  let running = false;
  let raf = 0;
  let lastY = window.scrollY;
  let speed = 0;
  let slow = 0;
  let count = 0;

  function draw(slot, rt, dt) {
    const world = ensure(slot);
    renderer.setRenderTarget(rt);
    if (!world) {
      renderer.clear();
      return;
    }
    if (world.camera.aspect !== W / H) {
      world.camera.aspect = W / H;
      world.camera.updateProjectionMatrix();
    }
    world.update({ p: slot.p, enter: slot.enter, leave: slot.leave, t: time, dt, pointer, portrait, w: W, h: H });
    renderer.setRenderTarget(rt);
    renderer.render(world.scene, world.camera);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    const visible = [];
    for (const s of slots) {
      const top = s.top - y;
      const bottom = top + s.height;
      s.p = s.height > vh + 1 ? clamp01(-top / (s.height - vh)) : clamp01(-top / vh);
      s.enter = clamp01(1 - top / vh);
      s.leave = clamp01(1 - bottom / vh);
      if (top < vh && bottom > 0) visible.push(s);
    }
    onFrame?.(visible);
    if (!visible.length) return; // Yalnız HTML bölümleri görünüyor: ekran kartı dinlenir.
    time += dt;
    pointer.x = damp(pointer.x, pointer.tx, 5, dt);
    pointer.y = damp(pointer.y, pointer.ty, 5, dt);
    speed = damp(speed, Math.min(1, Math.abs(y - lastY) / vh / Math.max(dt, 0.001) / 3), 6, dt);
    lastY = y;

    const a = visible[0];
    const b = visible[1];
    const bTop = b ? b.top - y : 0;
    draw(a, rtA, dt);
    if (b) draw(b, rtB, dt);
    // Tek dünya var ama altında/üstünde HTML bölümü olabilir: dünya bütün ekrana çizilir, HTML üstünü örter.
    compose.uniforms.uB.value = b ? clamp01(1 - bTop / vh) : 0;
    compose.uniforms.uMode.value = b ? EDGES[b.edge] ?? 1 : 0;
    compose.uniforms.uTime.value = time;
    pass(compose, rtC);
    if (bloom) bloom.render(renderer, null, rtC, dt, false);
    final.uniforms.uTime.value = time;
    final.uniforms.uSpeed.value = speed;
    pass(final, null);

    // Kare süresi uzarsa çözünürlük kademeli düşer; sahneler aynı kalır.
    count++;
    if (count > 30 && dt > 0.024) slow++;
    if (count === 150) {
      if (slow > 60 && scale > 0.55) {
        scale -= 0.18;
        resize();
      }
      count = 0;
      slow = 0;
    }
  }

  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  let timer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(resize, 100);
  });
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(document.body);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    onUnavailable?.();
  });

  resize();
  const y0 = window.scrollY;
  const first = slots.find((s) => s.top - y0 < vh && s.top + s.height - y0 > 0) || slots[0];
  ensure(first);
  if (first.world) {
    first.world.camera.aspect = W / H;
    first.world.camera.updateProjectionMatrix();
    await renderer.compileAsync(first.world.scene, first.world.camera).catch(() => {});
  }
  start();

  // Kalan dünyalar tarayıcı boştayken sırayla kurulup derlenir; kaydırınca takılma olmaz.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
  (async () => {
    for (const s of slots) {
      if (s.world) continue;
      await new Promise((res) => idle(res, { timeout: 1500 }));
      if (ensure(s)) await renderer.compileAsync(s.world.scene, s.world.camera).catch(() => {});
    }
  })();

  return {
    world: (name) => {
      const slot = slots.find((s) => s.name === name);
      return slot ? ensure(slot) : null;
    },
    measure,
    quality,
    get debug() {
      return { renderer, slots, scale, pointer };
    },
  };
}
