import * as THREE from 'three';
import { asset, clamp01, damp, lerp, NOISE, rng, shiftView, smooth, V } from './util.js';

// Tercih dağı: her ışık, 2025 taban puanı olan gerçek bir üniversite programı. Yatay eksen puan,
// yükseklik o puandaki program sayısı. Seçilen puana kadar olan programlar yanar.
export const TYPES = ['TYT', 'SAY', 'EA', 'SÖZ', 'DİL'];
const LO = 100, HI = 560;
const SPAN = 19;
const BINS = 110;
export const scoreToX = (s) => ((s - LO) / (HI - LO) - 0.5) * SPAN;

export function createMountain({ quality }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
  const u = {
    uTime: { value: 0 }, uSel: { value: 1 }, uPrev: { value: 1 }, uMix: { value: 1 }, uX: { value: 0 }, uSize: { value: 1 }, uGrow: { value: 0 },
  };
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(90, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { uTime: u.uTime },
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime; varying vec3 vD; ${NOISE} void main() { vec3 d = normalize(vD); float n = fbm(d.xy * 2.4 + vec2(uTime * 0.01, 3.0)); vec3 c = mix(vec3(0.060, 0.006, 0.022), vec3(0.24, 0.028, 0.060), smoothstep(0.35, -0.12, d.y) * (0.45 + n)); c += vec3(0.16, 0.03, 0.02) * pow(n, 3.0); gl_FragColor = vec4(c, 1.0); }`,
    }),
  ));

  const group = new THREE.Group();
  scene.add(group);
  const state = { scores: null, type: 1, score: 350, x: scoreToX(350), points: null, listeners: [] };

  function build(buf) {
    const all = new Uint16Array(buf);
    const counts = Array.from(all.slice(0, 5));
    const n = counts.reduce((a, b) => a + b, 0);
    const pos = new Float32Array(n * 3);
    const info = new Float32Array(n * 4);
    const r = rng(17);
    state.scores = [];
    let off = 5, w = 0;
    counts.forEach((cnt, type) => {
      const arr = all.subarray(off, off + cnt);
      off += cnt;
      state.scores.push(arr);
      const bins = new Uint16Array(BINS);
      const bin = (s) => Math.min(BINS - 1, Math.max(0, Math.floor(((s / 100 - LO) / (HI - LO)) * BINS)));
      arr.forEach((s) => bins[bin(s)]++);
      // Komşu dilimlerle yumuşatılmış yükseklik: sırt çizgisi testere dişi gibi görünmesin.
      const sm = Array.from(bins, (_, i) => { let a = 0, c = 0; for (let k = -2; k <= 2; k++) if (bins[i + k] !== undefined) { const g = 3 - Math.abs(k); a += bins[i + k] * g; c += g; } return a / c; });
      const max = Math.max(...sm);
      arr.forEach((s) => {
        const x = scoreToX(s / 100);
        const top = (sm[bin(s)] / max) * 5.4 + 0.12;
        const z = (r() + r() + r() - 1.5) * 1.15;
        // Sırt: ortada yüksek, önde ve arkada alçalan bir kesit
        const y = Math.pow(r(), 0.8) * top * Math.max(0.06, 1 - Math.abs(z) / 1.9);
        pos.set([x + (r() - 0.5) * 0.12, y, z * (0.8 + top * 0.16)], w * 3);
        info.set([type, r(), r(), r()], w * 4);
        w++;
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aI', new THREE.BufferAttribute(info, 4));
    const mat = new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aI;
        uniform float uTime, uSel, uPrev, uMix, uX, uSize, uGrow;
        varying vec3 vC;
        void main() {
          float sel = step(abs(aI.x - uSel), 0.5);
          float prev = step(abs(aI.x - uPrev), 0.5);
          float d = clamp(uMix * 1.7 - aI.y * 0.7, 0.0, 1.0);
          d = d * d * (3.0 - 2.0 * d);
          float on = mix(prev, sel, d);
          vec3 star = vec3((aI.y - 0.5) * 34.0, 0.3 + aI.z * 12.0, -7.0 - aI.w * 14.0);
          vec3 hill = position;
          hill.y *= smoothstep(0.0, 1.0, clamp(uGrow * 1.6 - aI.z * 0.6, 0.0, 1.0));
          hill += vec3(sin(uTime * 0.7 + aI.y * 40.0), cos(uTime * 0.6 + aI.z * 40.0), sin(uTime * 0.5 + aI.w * 40.0)) * 0.022;
          vec3 p = mix(star, hill, on);
          p.y += sin(on * 3.1416) * 1.6 * aI.z;
          float reach = smoothstep(0.05, -0.05, position.x - uX);
          float edge = exp(-abs(position.x - uX) * 5.0) * on;
          vec3 lit = mix(vec3(1.10, 0.46, 0.10), vec3(1.5, 1.05, 0.34), aI.w);
          vec3 dim = vec3(0.34, 0.10, 0.17);
          vC = mix(vec3(0.17, 0.05, 0.08), mix(dim, lit, reach), on) + vec3(1.4, 1.1, 0.6) * edge * 0.55;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uSize * mix(0.62, mix(0.72, 1.0, reach) + edge * 0.5, on) * (0.65 + aI.y * 0.7) / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC * a * a * 0.62, 1.0); }',
    });
    state.points = new THREE.Points(geo, mat);
    state.points.frustumCulled = false;
    group.add(state.points);
    state.listeners.forEach((fn) => fn());
  }
  fetch(asset('data/programlar.bin')).then((res) => res.arrayBuffer()).then(build).catch((err) => console.warn('[KampüsAI] taban puanları okunamadı', err));

  // Seçilen puanın ışık perdesi ve taban çizgisi
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 6.6),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main() { float a = pow(max(0.0, 1.0 - vUv.y), 1.7) * smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x); float b = smoothstep(0.012, 0.0, vUv.y); gl_FragColor = vec4(vec3(1.0, 0.72, 0.30) * (a * 0.16 + b * 1.4), 1.0); }',
    }),
  );
  curtain.rotation.y = Math.PI / 2;
  curtain.position.y = 3.3;
  group.add(curtain);
  const ticks = [];
  for (let s = 100; s <= 550; s += 25) {
    const x = scoreToX(s);
    ticks.push(x, 0, 2.3, x, 0, s % 100 ? 2.45 : 2.75);
  }
  ticks.push(scoreToX(100), 0, 2.3, scoreToX(550), 0, 2.3);
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
  group.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0xb0606a, transparent: true, opacity: 0.7 })));

  return {
    scene,
    camera,
    onReady(fn) {
      if (state.scores) fn();
      else state.listeners.push(fn);
    },
    // Puan türünde ve bu puana kadar tabanı olan program sayısı
    count(type, score) {
      const a = state.scores?.[type];
      if (!a) return null;
      let lo = 0, hi = a.length;
      const v = score * 100;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid] <= v) lo = mid + 1;
        else hi = mid;
      }
      return { reach: lo, total: a.length };
    },
    setType(i) {
      if (i === state.type) return;
      u.uPrev.value = state.type;
      u.uSel.value = i;
      u.uMix.value = 0;
      state.type = i;
    },
    setScore(s) {
      state.score = s;
    },
    update({ p, enter, t, dt, pointer, portrait, w, h }) {
      u.uTime.value = t;
      u.uMix.value = clamp01(u.uMix.value + dt * 0.75);
      u.uGrow.value = smooth(enter, 0.35, 1);
      state.x = damp(state.x, scoreToX(state.score), 7, dt);
      u.uX.value = state.x;
      u.uSize.value = h * (portrait ? 0.095 : 0.092) * (w < 700 ? 1.7 : 1);
      curtain.position.x = state.x;
      const a = lerp(-0.42, 0.24, p) + pointer.x * 0.12;
      const dist = portrait ? 33 : 21;
      camera.position.set(Math.sin(a) * dist, lerp(3.4, 6.2, p) + pointer.y * 0.6, Math.cos(a) * dist);
      camera.lookAt(V(0, 2.0, 0));
      camera.fov = 36;
      shiftView(camera, portrait ? 0 : 0.17, portrait ? 0.27 : 0.09, w, h);
    },
  };
}
