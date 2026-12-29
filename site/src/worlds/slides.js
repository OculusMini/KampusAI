import * as THREE from 'three';
import { asset, lerp, rng, shiftView, smooth, V } from './util.js';

// Tanıtım filmi: filmin 24 karesi, videonun arkasında bir girdap gibi döner. Kaydırmanın sonunda
// "Hepsini seç" denmiş gibi her kare PowerPoint'in seçim kutusunu alır.
const COUNT = 230;
const DEPTH = 58;

export function createSlides({ quality, renderer }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 120);
  const n = quality.low ? 140 : COUNT;
  const tex = new THREE.TextureLoader().load(asset('media/film-kareleri.jpg'));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1.78, 6, 8));
  geo.instanceCount = n;
  const seed = new Float32Array(n * 4);
  const r = rng(9);
  for (let i = 0; i < n; i++) seed.set([i * 2.39996 + r() * 0.3, 3.1 + Math.pow(r(), 0.8) * 5.4, (i / n) * DEPTH, Math.floor(r() * 24)], i * 4);
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
  const u = { uMap: { value: tex }, uTime: { value: 0 }, uMove: { value: 0 }, uSpin: { value: 0 }, uSel: { value: 0 }, uOpen: { value: 0 }, uW: { value: 1 }, uH: { value: 1 }, uTop: { value: 0 }, uCalm: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime, uMove, uSpin, uOpen;
      varying vec2 vUv;
      varying float vCell, vZ, vId;
      mat3 rotZ(float a) { float s = sin(a), c = cos(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
      void main() {
        vUv = uv;
        vCell = aSeed.w;
        vId = fract(aSeed.x * 7.31);
        float z = mod(aSeed.z + uMove, ${DEPTH.toFixed(1)});
        float a = aSeed.x + uSpin + z * 0.055;
        float rad = aSeed.y * mix(0.55, 1.0, uOpen);
        vec3 p = position;
        // Kâğıt gibi hafif kıvrım
        p.z += sin(p.x * 2.4 + uTime * 0.8 + aSeed.x) * 0.09 + p.y * p.y * 0.06;
        p *= 1.55;
        float tilt = sin(uTime * 0.4 + aSeed.x * 3.0) * 0.28;
        float c = cos(tilt), s = sin(tilt);
        p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
        float yaw = cos(a) * -0.62, ys = sin(yaw), yc = cos(yaw);
        p = vec3(p.x * yc + p.z * ys, p.y, -p.x * ys + p.z * yc);
        p = rotZ(sin(a * 2.0) * 0.22) * p;
        vec3 w = vec3(cos(a) * rad * 1.25, sin(a) * rad, z - ${(DEPTH - 3).toFixed(1)}) + p;
        vZ = z / ${DEPTH.toFixed(1)};
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uSel, uW, uH, uCalm, uTop;
      varying vec2 vUv;
      varying float vCell, vZ, vId;
      float box(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return max(d.x, d.y); }
      void main() {
        vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
        vec2 p = (uv - 0.5) * vec2(1.0, 1.78);
        vec2 half_ = vec2(0.455, 0.845);
        float inside = -box(p, vec2(0.0), half_);
        vec2 im = clamp((p / half_) * 0.5 + 0.5, 0.004, 0.996);
        vec2 cell = vec2(mod(vCell, 8.0), 2.0 - floor(vCell / 8.0));
        vec3 img = texture2D(uMap, (cell + im) / vec2(8.0, 3.0)).rgb;
        float on = step(vId * 0.5 + (1.0 - vZ) * 0.5, uSel);
        // Seçim çizgisi ve sekiz tutamak
        float edge = abs(box(p, vec2(0.0), half_ + 0.008));
        float line = smoothstep(0.012, 0.006, edge);
        vec2 q = abs(p);
        float h = min(min(box(q, half_, vec2(0.032)), box(q, vec2(0.0, half_.y), vec2(0.032))), box(q, vec2(half_.x, 0.0), vec2(0.032)));
        if (inside < 0.0 && (on < 0.5 || (line < 0.5 && h > 0.0))) discard;
        vec3 col = img * 0.92;
        vec3 blue = vec3(0.10, 0.16, 0.95);
        if (on > 0.5) {
          col = mix(col, vec3(0.30, 0.40, 1.0), 0.10);
          col = mix(col, blue, line);
          if (h < 0.0) col = h < -0.009 ? vec3(0.96) : blue;
        }
        float fog = smoothstep(0.02, 0.62, vZ);
        col = mix(vec3(0.004, 0.036, 0.042), col, fog * fog);
        // Masaüstünde metnin durduğu sol yan sakin kalır
        col = mix(vec3(0.004, 0.036, 0.042), col, (1.0 - uCalm * (1.0 - smoothstep(0.30, 0.56, gl_FragCoord.x / uW))) * (1.0 - uTop * smoothstep(0.66, 0.80, gl_FragCoord.y / uH)));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  scene.background = new THREE.Color(0x05262b);

  // Girdabın ucundaki ışık
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShaderMaterial({
      depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main() { float d = length(vUv - 0.5); gl_FragColor = vec4(vec3(0.10, 0.52, 0.48) * pow(max(0.0, 1.0 - d * 2.0), 2.6), 1.0); }',
    }),
  );
  glow.position.set(0, 0, -DEPTH + 1);
  scene.add(glow);

  let move = 0;
  return {
    scene,
    camera,
    update({ p, enter, t, dt, pointer, portrait, w, h }) {
      move += dt * 1.1;
      u.uTime.value = t;
      u.uW.value = w * renderer.getPixelRatio();
      u.uH.value = h * renderer.getPixelRatio();
      u.uCalm.value = w > 900 ? 0.93 : 0;
      u.uTop.value = w > 900 ? 0 : 0.92;
      u.uMove.value = move + (enter + p * 3) * 8;
      u.uSpin.value = t * 0.045 + p * 1.5;
      u.uSel.value = smooth(p, 0.5, 0.92) * 1.02;
      u.uOpen.value = smooth(enter, 0.1, 1);
      camera.position.set(pointer.x * 0.7, pointer.y * 0.45, lerp(5, 3.4, enter));
      camera.lookAt(V(0, 0, -20));
      camera.rotation.z = (p - 0.5) * 0.16;
      camera.fov = portrait ? 74 : 62;
      shiftView(camera, 0, 0, w, h);
    },
  };
}
