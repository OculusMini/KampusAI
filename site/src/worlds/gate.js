import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, normalFont, rrect, wideFont } from './textures.js';
import { clamp01, easeInOut, lerp, rng, shiftView, V } from './util.js';

// Yapay zekâ yanıtındaki hesaplar gösterilmeden önce uygulamada denetlenir. Yanıt kartı ışık halkasından
// geçer; geçen kısım denetim sonucunu gösterir. Dört kart = uygulamadaki dört etiket.
const W = 3.7, H = 2.3;
const CARDS = [
  { q: 'Net kuvvet kaç N?', a: ['F = m · a', 'F = 2 kg · 3 m/s²', 'F = 6 N'], tag: 'Hesap denetlendi', color: '#1d7a70', hit: [2] },
  { q: '15 kutuda 12’şer kalem var. Toplam?', a: ['15 · 12 = 170'], b: ['15 · 12 = 180'], tag: 'Düzeltildi', color: '#a87900', hit: [0] },
  { q: 'Şiirin teması nedir?', a: ['Şiirde yalnızlık ve', 'özlem duygusu öne', 'çıkıyor.'], tag: 'Denetim dışı', color: '#4a5bd0', hit: [] },
  { q: 'Cismin hızı kaç m/s?', a: ['v = 4,5 · 10⁹ m/s'], b: null, tag: 'Gizlendi', color: '#d11a2a', hit: [0] },
];

function drawCard(card, done) {
  return (ctx, w, h) => {
    ctx.fillStyle = '#fbfdfc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b2427';
    ctx.textBaseline = 'alphabetic';
    normalFont(ctx, 560, 42);
    ctx.fillStyle = '#4e6b6d';
    ctx.fillText(card.q, 64, 106);
    const lines = done && card.b ? card.b : card.a;
    const hidden = done && card.b === null;
    lines.forEach((l, i) => {
      const y = 214 + i * 92;
      wideFont(ctx, 640, 60);
      const tw = Math.min(ctx.measureText(l).width, w - 128);
      if (done && card.hit.includes(i) && !hidden) {
        ctx.fillStyle = card.tag === 'Düzeltildi' ? '#ffe98a' : '#bff2ea';
        ctx.fillRect(56, y - 58, tw + 20, 78);
      }
      if (hidden) {
        ctx.fillStyle = '#0b2427';
        ctx.fillRect(56, y - 58, tw + 20, 78);
      } else {
        ctx.fillStyle = '#0b2427';
        ctx.fillText(l, 64, y, w - 128);
      }
    });
    if (done) {
      wideFont(ctx, 640, 40);
      const tw = ctx.measureText(card.tag).width;
      rrect(ctx, 60, h - 128, tw + 56, 76, 14);
      ctx.fillStyle = card.color;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(card.tag, 88, h - 76);
    }
  };
}

export function createGate({ quality }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
  const bgU = { uTime: { value: 0 }, uHue: { value: new THREE.Color('#4a5bd0') } };
  const bg = new THREE.Mesh(
    new THREE.SphereGeometry(60, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: bgU, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uHue; varying vec3 vD; void main() { vec3 d = normalize(vD); float g = pow(max(0.0, 1.0 - length(d.xy - vec2(0.12, 0.0)) * 1.15), 1.6) * step(d.z, 0.0); vec3 c = mix(vec3(0.012, 0.018, 0.115), vec3(0.050, 0.075, 0.42), g + 0.25 * max(0.0, -d.y)); gl_FragColor = vec4(c, 1.0); }',
    }),
  );
  scene.add(bg);

  // Halka
  const ring = new THREE.Group();
  const R = 2.55;
  const metal = new THREE.MeshStandardMaterial({ color: 0xdfe5ff, roughness: 0.25, metalness: 0.75 });
  const outer = new THREE.Mesh(new THREE.TorusGeometry(R, 0.17, 28, 160), metal);
  const light = new THREE.Mesh(new THREE.TorusGeometry(R - 0.17, 0.028, 10, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 3.0, 2.7) }));
  ring.add(outer, light);
  const ticks = new THREE.InstancedMesh(new RoundedBoxGeometry(0.05, 0.3, 0.42, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x4a5bd0, roughness: 0.4, metalness: 0.3 }), 48);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    q.setFromAxisAngle(V(0, 0, 1), a);
    m.compose(V(-Math.sin(a) * (R + 0.3), Math.cos(a) * (R + 0.3), 0), q, one);
    ticks.setMatrixAt(i, m);
  }
  ring.add(ticks);
  const sheetU = { uTime: { value: 0 }, uHit: { value: 0 } };
  const veil = new THREE.Mesh(
    new THREE.CircleGeometry(R - 0.18, 80),
    new THREE.ShaderMaterial({
      uniforms: sheetU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime, uHit; varying vec2 vP; void main() { float r = length(vP) / ${(R - 0.18).toFixed(2)}; float lines = 0.5 + 0.5 * sin(vP.y * 46.0 - uTime * 7.0); float v = pow(r, 5.0) * 0.55 + lines * 0.035 + 0.035 * uHit; gl_FragColor = vec4(vec3(0.42, 1.0, 0.93) * v, 1.0); }`,
    }),
  );
  ring.add(veil);
  ring.rotation.y = Math.PI / 2;
  scene.add(ring);

  // Kartlar: x < 0 ham yanıt, x > 0 denetlenmiş yanıt; sınır halkanın düzlemi
  const cards = CARDS.map((c) => {
    const g = new THREE.Group();
    const mat = new THREE.ShaderMaterial({
      uniforms: { tA: { value: canvasTexture(1120, 696, drawCard(c, false)) }, tB: { value: canvasTexture(1120, 696, drawCard(c, true)) } },
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying float vX; void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vX = p.x; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tA, tB; varying vec2 vUv; varying float vX;
        void main() {
          vec2 a = vec2(${W.toFixed(2)}, ${H.toFixed(2)});
          vec2 q = abs(vUv - 0.5) * a - (0.5 * a - 0.12);
          if (length(max(q, 0.0)) > 0.12) discard;
          vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
          vec3 c = mix(texture2D(tA, uv).rgb, texture2D(tB, uv).rgb, step(0.0, vX));
          c *= 0.9;
          c = mix(c, vec3(0.55, 2.6, 2.3), smoothstep(0.05, 0.0, abs(vX)) * 0.85);
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    g.add(pl);
    scene.add(g);
    return g;
  });

  // Halkadan saçılan ışık tozu
  const n = quality.low ? 260 : 640;
  const r = rng(3);
  const seeds = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) seeds[i] = r();
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  pg.setAttribute('aS', new THREE.BufferAttribute(seeds, 4));
  const dustU = { uTime: { value: 0 }, uSize: { value: 1 } };
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aS; uniform float uTime, uSize; varying float vA; void main() { float k = fract(aS.x + uTime * (0.05 + aS.y * 0.12)); float a = aS.z * 6.2832; float rr = ${R.toFixed(2)} - 0.1 + (aS.w - 0.3) * 0.7 * k; vec3 p = vec3((k) * 5.5 * (aS.y > 0.5 ? 1.0 : 0.7), cos(a) * rr, sin(a) * rr); vA = sin(k * 3.1416); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uSize * (0.6 + aS.w) / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.45, 1.3, 1.2) * smoothstep(0.5, 0.0, d) * vA * 0.8, 1.0); }',
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  scene.add(new THREE.HemisphereLight(0xc9d2ff, 0x141b66, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 3);
  key.position.set(4, 6, 8);
  scene.add(key);

  const N = CARDS.length;
  const indexAt = (p) => Math.min(N - 1, Math.floor(clamp01(p) * N));
  return {
    scene,
    camera,
    count: N,
    indexAt,
    update({ p, enter, t, pointer, portrait, w, h }) {
      bgU.uTime.value = sheetU.uTime.value = dustU.uTime.value = t;
      dustU.uSize.value = h * 0.05;
      const x = clamp01(p) * N;
      cards.forEach((g, i) => {
        const l = x - i;                                    // 0..1: bu kartın sırası
        const inn = easeInOut(clamp01(l / 0.62 + (i === 0 ? 0.12 * enter : 0)));
        const out = i === N - 1 ? 0 : easeInOut(clamp01((l - 0.86) / 0.3));
        g.visible = (l > 0 || i === 0) && out < 1;
        g.position.set(lerp(-2.3, 2.05, inn) + out * 7.5, Math.sin(t * 0.9 + i) * 0.05 - out * 0.6, lerp(0.1, 0, inn));
        g.rotation.set(pointer.y * -0.05, lerp(0.16, -0.06, inn) + pointer.x * 0.07 + out * 0.6, lerp(0.05, 0, inn) - out * 0.12);
        g.scale.setScalar(lerp(0.05, 1, clamp01(inn / 0.42)));
        if (l > 0 && l < 1) sheetU.uHit.value = Math.sin(inn * Math.PI);
      });
      ticks.rotation.z = t * 0.12;
      ring.rotation.y = Math.PI / 2;
      const a = 0.42 + pointer.x * 0.08;
      const dist = portrait ? 21 : 11.2;
      camera.position.set(Math.sin(a) * dist + 0.6, 0.7 + pointer.y * 0.4 + (1 - enter) * 1.2, Math.cos(a) * dist);
      camera.lookAt(0.55, 0, 0);
      camera.fov = 36;
      shiftView(camera, portrait ? -0.06 : 0.17, portrait ? 0.2 : 0.02, w, h);
    },
  };
}
