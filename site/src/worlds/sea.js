import * as THREE from 'three';
import { canvasTexture, wideFont } from './textures.js';
import { clamp01, damp, easeInOut, lerp, NOISE, rng, shiftView, smooth, V } from './util.js';

// Açılış: filmdeki fırtınalı deniz. Sıkıcı "YKS'ye Hazırlık" slaydı katlanıp kâğıt gemiye dönüşür;
// kaydırdıkça fırtına diner, gemiden fenere giden rota suyun üzerinde belirir.

const WAVES = [
  // yön x, yön z, dalga boyu, yükseklik, hız
  [1.0, 0.25, 17, 0.62, 1.0],
  [0.55, 0.83, 11, 0.34, 1.15],
  [-0.4, 0.92, 6.4, 0.17, 1.3],
  [0.9, -0.42, 3.7, 0.085, 1.5],
].map(([dx, dz, len, amp, sp]) => {
  const l = Math.hypot(dx, dz);
  const k = (Math.PI * 2) / len;
  return { x: dx / l, z: dz / l, k, amp, w: Math.sqrt(9.8 * k) * 0.42 * sp };
});
const heightAt = (x, z, t, storm) => WAVES.reduce((s, w) => s + w.amp * storm * Math.sin(w.k * (w.x * x + w.z * z) - w.w * t), 0);

const SKY = /* glsl */ `
  uniform float uDawn, uTime;
  uniform vec3 uSunDir;
  ${NOISE}
  vec3 skyColor(vec3 d) {
    float h = clamp(d.y, -0.1, 1.0);
    vec3 storm = mix(vec3(0.020, 0.105, 0.115), vec3(0.004, 0.022, 0.028), smoothstep(0.0, 0.55, h));
    vec3 dawn = mix(vec3(0.86, 0.42, 0.22), vec3(0.16, 0.42, 0.42), smoothstep(0.0, 0.22, h));
    dawn = mix(dawn, vec3(0.014, 0.12, 0.15), smoothstep(0.16, 0.8, h));
    vec3 c = mix(storm, dawn, uDawn);
    float s = max(dot(d, uSunDir), 0.0);
    c += vec3(1.0, 0.62, 0.32) * (pow(s, 8.0) * 0.14 + pow(s, 90.0) * 0.55) * uDawn;
    return c;
  }
`;

const SEA_VERT = /* glsl */ `
  uniform float uTime, uStorm;
  varying vec3 vW;
  varying vec3 vN;
  varying float vCrest;
  void main() {
    vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
    vec3 q = p;
    vec3 n = vec3(0.0, 1.0, 0.0);
    float crest = 0.0;
    ${WAVES.map(
      (w) => `{
      float a = ${w.amp.toFixed(3)} * uStorm;
      float f = ${w.k.toFixed(5)} * (${w.x.toFixed(4)} * q.x + ${w.z.toFixed(4)} * q.z) - ${w.w.toFixed(4)} * uTime;
      p.y += a * sin(f);
      n.x -= ${(w.k * w.x).toFixed(5)} * a * cos(f);
      n.z -= ${(w.k * w.z).toFixed(5)} * a * cos(f);
      crest += a * sin(f);
    }`,
    ).join('\n')}
    vW = p;
    vN = n;
    vCrest = crest;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;
const SEA_FRAG = /* glsl */ `
  uniform float uStorm;
  uniform vec3 uBeamPos, uBeamDir, uLamp;
  varying vec3 vW;
  varying vec3 vN;
  varying float vCrest;
  ${SKY}
  void main() {
    vec3 toCam = cameraPosition - vW;
    float dist = length(toCam);
    vec3 v = toCam / dist;
    float detail = exp(-dist * 0.028);
    vec2 u = vW.xz;
    float e = 0.12;
    vec2 m = vec2(uTime * 0.35, uTime * 0.22);
    float n0 = fbm(u * 1.3 + m), nx = fbm((u + vec2(e, 0.0)) * 1.3 + m), nz = fbm((u + vec2(0.0, e)) * 1.3 + m);
    vec3 n = normalize(vN + vec3(n0 - nx, 0.0, n0 - nz) * 3.2 * detail);
    float fres = 0.03 + 0.97 * pow(clamp(1.0 - dot(n, v), 0.0, 1.0), 5.0);
    vec3 r = reflect(-v, n);
    r.y = abs(r.y);
    vec3 deep = mix(vec3(0.004, 0.040, 0.046), vec3(0.012, 0.150, 0.155), uDawn);
    vec3 c = mix(deep, skyColor(r), fres * 0.92);
    // Dalga tepesinden sızan ışık
    c += mix(vec3(0.02, 0.16, 0.15), vec3(0.06, 0.34, 0.30), uDawn) * smoothstep(0.1, 1.1, vCrest / max(uStorm, 0.2)) * 0.5;
    float foam = smoothstep(0.50, 0.95, vCrest / 1.05) * smoothstep(0.42, 0.72, fbm(u * 2.2 - m * 1.4));
    c = mix(c, vec3(0.62, 0.80, 0.78) * mix(0.42, 1.0, uDawn), foam * 0.75 * uStorm * detail);
    c += vec3(1.0, 0.66, 0.36) * pow(max(dot(r, uSunDir), 0.0), 220.0) * 1.5 * uDawn;
    // Fener ışığının sudaki izi ve gemideki lambanın yansıması
    vec2 b = vW.xz - uBeamPos.xz;
    float bl = length(b);
    float cone = pow(max(dot(b / bl, normalize(uBeamDir.xz)), 0.0), 260.0) * smoothstep(3.0, 10.0, bl) * exp(-bl * 0.018);
    c += vec3(0.85, 0.95, 0.80) * cone * (0.20 + 0.9 * pow(max(n.y * 0.5 + 0.5 * n0, 0.0), 6.0)) * (1.0 - uDawn * 0.8);
    float ld = length(vW - uLamp);
    c += vec3(1.0, 0.62, 0.22) * exp(-ld * 0.95) * 0.55 * (1.0 - uDawn * 0.6);
    c = mix(c, skyColor(normalize(vec3(-v.x, 0.02, -v.z))), smoothstep(28.0, 95.0, dist));
    gl_FragColor = vec4(c, 1.0);
  }
`;

// ------------------------------------------------------------------ Slayttan kâğıt gemiye
// 12 üçgenlik ızgara (slayt) ile 12 üçgenlik gemi arasında, her üçgen kendi sırasında katlanır.
const B = V(1.75, 0.92, 0), S = V(-1.75, 0.92, 0), KA = V(-0.85, 0, 0), KB = V(0.85, 0, 0);
const M1 = V(0, 0.62, 0.62), M2 = V(0, 0.62, -0.62), T = V(0, 1.95, 0), E1 = V(0.86, 0.5, 0), E2 = V(-0.86, 0.5, 0);
const F1 = V(0, 0.46, 0.34), F2 = V(0, 0.46, -0.34), IN = V(0, 0.36, 0);
const BOAT = [
  [KA, KB, M1], [KB, B, M1], [S, KA, M1], [KB, KA, M2], [B, KB, M2], [KA, S, M2],
  [E2, F1, T], [F1, E1, T], [E1, F2, T], [F2, E2, T], [M1, B, IN], [S, M2, IN],
];

export function drawDullSlide(ctx, w, h) {
  ctx.fillStyle = '#fbfdfc';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0b2427';
  ctx.textAlign = 'center';
  // Açılıştaki HTML slaydıyla (.intro) aynı ölçü: dar ekranda yazı küçülür.
  const H = Math.max(window.innerHeight, window.innerWidth * 0.5625);
  const size = (Math.min(H * 0.105, window.innerWidth * 0.082) / H) * h;
  ctx.textBaseline = 'middle';
  wideFont(ctx, 600, size);
  ctx.fillText('YKS’ye Hazırlık', w / 2, h * 0.5);
  ctx.fillStyle = '#9fb3b3';
  ctx.fillRect(w / 2 - size * 2, h * 0.5 + size * 0.95, size * 4, size * 0.09);
}

function createPaper() {
  const pos = new Float32Array(36 * 3);
  const uv = new Float32Array(36 * 2);
  const flat = [];
  const SW = 3.56, SH = 2;
  for (let i = 0; i < 6; i++) {
    const cx = i % 3, cy = Math.floor(i / 3);
    const x0 = (cx / 3) * SW - SW / 2, x1 = ((cx + 1) / 3) * SW - SW / 2;
    const y0 = (cy / 2) * SH - SH / 2, y1 = ((cy + 1) / 2) * SH - SH / 2;
    flat.push([V(x0, y0, 0), V(x1, y0, 0), V(x1, y1, 0)], [V(x0, y0, 0), V(x1, y1, 0), V(x0, y1, 0)]);
  }
  flat.flat().forEach((p, i) => {
    uv[i * 2] = p.x / SW + 0.5;
    uv[i * 2 + 1] = p.y / SH + 0.5;
  });
  // Izgara üçgenleri gemide en yakın yere gitsin: alt sıra gövdeye, üst sıra yelkene.
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mat = new THREE.MeshStandardMaterial({
    map: canvasTexture(1280, 720, drawDullSlide), side: THREE.DoubleSide, roughness: 0.82, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0,
  });
  mat.emissiveMap = mat.map;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  const a = V(0, 0, 0), c0 = V(0, 0, 0), c1 = V(0, 0, 0), axis = V(0, 0, 0);
  let lastK = -1;
  return {
    mesh,
    mat,
    fold(k) {
      if (k === lastK) return;
      lastK = k;
      for (let t = 0; t < 12; t++) {
        const from = flat[t], to = BOAT[order[t]];
        const kk = easeInOut(clamp01(k * 1.75 - t * 0.0625));
        const arc = Math.sin(kk * Math.PI);
        c0.copy(from[0]).add(from[1]).add(from[2]).divideScalar(3);
        c1.copy(to[0]).add(to[1]).add(to[2]).divideScalar(3);
        axis.copy(from[1]).sub(from[0]).normalize();
        for (let v = 0; v < 3; v++) {
          a.copy(from[v]).sub(c0).lerp(V(to[v].x - c1.x, to[v].y - c1.y, to[v].z - c1.z), kk);
          a.applyAxisAngle(axis, arc * 1.5 * (t % 2 ? 1 : -1));
          a.x += lerp(c0.x, c1.x, kk);
          a.y += lerp(c0.y, c1.y, kk) + arc * 0.12;
          a.z += lerp(c0.z, c1.z, kk) + arc * 0.5;
          pos.set([a.x, a.y, a.z], (t * 3 + v) * 3);
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

function createLighthouse() {
  const g = new THREE.Group();
  const rockGeo = new THREE.IcosahedronGeometry(1, 2);
  const rand = rng(11);
  const p = rockGeo.attributes.position;
  const seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i).toFixed(3), p.getY(i).toFixed(3), p.getZ(i).toFixed(3)].join();
    if (!seen.has(key)) seen.set(key, 0.78 + rand() * 0.42);
    const k = seen.get(key);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  rockGeo.computeVertexNormals();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x16363a, roughness: 0.9, flatShading: true });
  [[0, -0.7, 0, 5.2, 2.6, 4.2], [4.2, -0.9, 1.6, 2.6, 1.7, 2.2], [-4.1, -1.1, -0.6, 2.8, 1.8, 2.4]].forEach(([x, y, z, sx, sy, sz], i) => {
    const r = new THREE.Mesh(rockGeo, rockMat);
    r.position.set(x, y, z);
    r.scale.set(sx, sy, sz);
    r.rotation.y = i * 1.3;
    g.add(r);
  });
  const stripes = canvasTexture(8, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f4f9f8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d11a2a';
    for (let i = 0; i < 4; i++) ctx.fillRect(0, h * (0.06 + i * 0.25), w, h * 0.125);
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.35, 9, 40), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 }));
  tower.position.y = 6;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.1, 0.35, 40), new THREE.MeshStandardMaterial({ color: 0x0f2c30, roughness: 0.7 }));
  deck.position.y = 10.65;
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.9, 1.7) });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.05, 24), lampMat);
  lamp.position.y = 11.35;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.95, 40), new THREE.MeshStandardMaterial({ color: 0xd11a2a, roughness: 0.5 }));
  cap.position.y = 12.3;
  g.add(tower, deck, lamp, cap);
  const beamGeo = new THREE.CylinderGeometry(5.2, 0.35, 64, 40, 1, true);
  beamGeo.translate(0, 32, 0);
  beamGeo.rotateZ(-Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uO: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uO; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float e = pow(abs(dot(vN, vV)), 1.6); float f = pow(max(0.0, 1.0 - vUv.y), 1.9); gl_FragColor = vec4(vec3(0.92, 0.96, 0.78) * e * f * uO, 1.0); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 11.35;
  beam.frustumCulled = false;
  g.add(beam);
  return { group: g, beam, beamMat, lampMat };
}

export function createSea({ quality }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const sunDir = V(0.62, 0.07, -1).normalize();
  const shared = { uTime: { value: 0 }, uDawn: { value: 0 }, uSunDir: { value: sunDir } };

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: shared, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; ${SKY}
        void main() {
          vec3 d = normalize(vD);
          vec3 c = skyColor(d);
          vec2 q = d.xz / max(d.y + 0.16, 0.05);
          float n = fbm(q * 1.15 + vec2(uTime * 0.035, uTime * 0.012));
          float n2 = fbm(q * 2.6 + n * 1.7 - vec2(uTime * 0.05, 0.0));
          float cover = smoothstep(mix(0.28, 0.52, uDawn), mix(0.78, 0.86, uDawn), n * 0.65 + n2 * 0.42) * smoothstep(-0.02, 0.16, d.y);
          vec3 cloud = mix(mix(vec3(0.007, 0.034, 0.040), vec3(0.055, 0.17, 0.18), n2), mix(vec3(0.20, 0.17, 0.19), vec3(0.80, 0.46, 0.32), n2), uDawn);
          gl_FragColor = vec4(mix(c, cloud, cover * 0.9), 1.0);
        }`,
    }),
  );
  scene.add(sky);

  const seaGeo = new THREE.PlaneGeometry(220, 220, quality.low ? 130 : 230, quality.low ? 130 : 230);
  seaGeo.rotateX(-Math.PI / 2);
  // Yakında sık, uzakta seyrek köşe: aynı köşe sayısıyla daha ayrıntılı dalga.
  const sp = seaGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i) / 110, z = sp.getZ(i) / 110;
    sp.setX(i, Math.sign(x) * Math.pow(Math.abs(x), 1.7) * 110);
    sp.setZ(i, Math.sign(z) * Math.pow(Math.abs(z), 1.7) * 110);
  }
  const lh = createLighthouse();
  lh.group.position.set(15, 0, -34);
  scene.add(lh.group);
  const seaU = { ...shared, uStorm: { value: 1 }, uBeamPos: { value: V(15, 11, -34) }, uBeamDir: { value: V(-1, 0, 0) }, uLamp: { value: V(0, 1, 0) } };
  const sea = new THREE.Mesh(seaGeo, new THREE.ShaderMaterial({ uniforms: seaU, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG }));
  sea.frustumCulled = false;
  scene.add(sea);

  // Gemi ve feneri
  const boat = new THREE.Group();
  const paper = createPaper();
  boat.add(paper.mesh);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.3, 0.8) }));
  lantern.position.set(1.18, 1.14, 0);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0x3d2a1c }));
  pole.position.set(1.18, 0.9, 0);
  const lampLight = new THREE.PointLight(0xffa64a, 7, 9, 1.8);
  lampLight.position.set(1.0, 1.35, 0.35);
  boat.add(lantern, pole, lampLight);
  scene.add(boat);

  const hemi = new THREE.HemisphereLight(0x5fa3a5, 0x0a2a2c, 1.1);
  const key = new THREE.DirectionalLight(0xffc79a, 0);
  key.position.copy(sunDir).multiplyScalar(40).setY(12);
  const front = new THREE.DirectionalLight(0xbfe8e6, 0.9);
  front.position.set(-6, 8, 12);
  scene.add(hemi, key, front);

  // Yağmur
  const drops = quality.low ? 500 : 1100;
  const rainPos = new Float32Array(drops * 6);
  const rainEnd = new Float32Array(drops * 2);
  const r = rng(5);
  for (let i = 0; i < drops; i++) {
    const x = (r() - 0.5) * 34, y = r() * 20, z = (r() - 0.5) * 30;
    rainPos.set([x, y, z, x, y, z], i * 6);
    rainEnd[i * 2 + 1] = 1;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  rainGeo.setAttribute('aEnd', new THREE.BufferAttribute(rainEnd, 1));
  const rainMat = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uO: { value: 1 } },
    vertexShader: `attribute float aEnd; uniform float uTime; varying float vA; void main() { vec3 p = position; p.y = mod(p.y - uTime * 21.0, 20.0) - 1.5; p.x -= p.y * 0.16; p += vec3(0.10, -0.62, 0.0) * aEnd; vA = aEnd; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uO; varying float vA; void main() { gl_FragColor = vec4(vec3(0.55, 0.78, 0.78) * uO * (0.04 + 0.22 * vA), 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  scene.add(rain);

  // Rota: gemiden fenere, suyun üzerinde sırayla yanan işaretler
  const MARKS = 34;
  const route = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.035, 0.62), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 2.5, 2.2) }), MARKS);
  route.frustumCulled = false;
  scene.add(route);
  const curve = new THREE.CatmullRomCurve3([V(1.6, 0, -1.4), V(5.4, 0, -6), V(3.4, 0, -14), V(9.5, 0, -21), V(11.6, 0, -29)]);
  const pts = Array.from({ length: MARKS }, (_, i) => ({ p: curve.getPointAt((i + 0.5) / MARKS), t: curve.getTangentAt((i + 0.5) / MARKS) }));

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1), tmp = V(0, 0, 0), zAxis = V(0, 0, 1);
  const camPos = V(0, 0, 0), look = V(0, 0, 0), sheetPos = V(0, 0, 0), sheetQuat = new THREE.Quaternion(), boatPos = V(0, 0, 0), boatQuat = new THREE.Quaternion(), e = new THREE.Euler();
  const intro = { k: 1 };
  let aim = 0;

  return {
    scene,
    camera,
    intro,
    update({ p, t, dt, pointer, portrait, w, h }) {
      const dawn = smooth(p, 0.12, 0.72);
      const storm = lerp(1, 0.3, dawn);
      shared.uTime.value = t;
      shared.uDawn.value = dawn;
      seaU.uStorm.value = storm;
      hemi.intensity = lerp(0.75, 2.1, dawn);
      key.intensity = lerp(0, 2.6, dawn);
      front.intensity = lerp(0.7, 1.3, dawn);
      rainMat.uniforms.uO.value = 1 - smooth(p, 0.1, 0.42);
      rain.visible = rainMat.uniforms.uO.value > 0.01;

      // Kamera
      const cp = easeInOut(clamp01(p * 1.05));
      const bob = heightAt(0, 9, t, storm) * 0.22;
      camPos.set(lerp(-0.6, -3.6, cp) + pointer.x * 0.5, lerp(1.75, 5.4, cp) + bob + pointer.y * 0.25, lerp(9.2, 12.5, cp));
      look.set(lerp(1.2, 4.6, cp), lerp(2.3, 2.2, cp), lerp(-8, -20, cp));
      camera.position.copy(camPos);
      camera.up.set(Math.sin(t * 0.5) * 0.035 * storm, 1, 0);
      camera.lookAt(look);
      camera.fov = portrait ? 56 : 42;
      shiftView(camera, portrait ? 0.04 : 0.17, portrait ? 0.17 : 0.03, w, h);

      // Gemi dalgaya oturur; açılışta kameranın önündeki slayttan katlanarak iner.
      const y = heightAt(0, 0, t, storm);
      const dx = heightAt(0.9, 0, t, storm) - heightAt(-0.9, 0, t, storm);
      const dz = heightAt(0, 0.7, t, storm) - heightAt(0, -0.7, t, storm);
      boatPos.set(0, y - 0.2, 0);
      e.set(Math.atan2(dz, 1.4) * 0.8, 0.42 + Math.sin(t * 0.3) * 0.12, Math.atan2(dx, 1.8) * 0.9);
      boatQuat.setFromEuler(e);
      const k = intro.k;
      const fly = easeInOut(clamp01((k - 0.22) / 0.78));
      if (k < 1) {
        const dist = 2.25;
        const fit = (Math.tan((camera.fov * Math.PI) / 360) * dist * 2) / 2;
        const cover = Math.max(fit, (fit * camera.aspect) / 1.78);
        sheetPos.set(-(portrait ? 0.04 : 0.17) * fit * 2 * camera.aspect, (portrait ? 0.17 : 0.03) * fit * 2, -dist).applyQuaternion(camera.quaternion).add(camera.position);
        sheetQuat.copy(camera.quaternion);
        tmp.lerpVectors(sheetPos, boatPos, fly);
        tmp.y += Math.sin(fly * Math.PI) * 1.4;
        boat.position.copy(tmp);
        boat.quaternion.slerpQuaternions(sheetQuat, boatQuat, fly);
        boat.scale.setScalar(lerp(cover * 1.02, 1, fly));
      } else {
        boat.position.copy(boatPos);
        boat.quaternion.copy(boatQuat);
        boat.scale.setScalar(1);
      }
      paper.fold(clamp01(k / 0.85));
      // Başta yalnız kendi rengi görünür (düz slaytla birebir aynı), katlandıkça sahnenin ışığını alır
      paper.mat.emissiveIntensity = lerp(0.9, 0, smooth(k, 0.1, 0.8));
      paper.mat.color.setScalar(smooth(k, 0.08, 0.6));
      const lit = smooth(k, 0.86, 1);
      lantern.scale.setScalar(Math.max(0.001, lit));
      pole.visible = lit > 0.01;
      lampLight.intensity = 7 * lit * lerp(1, 0.4, dawn) * (0.92 + 0.08 * Math.sin(t * 9));
      seaU.uLamp.value.set(1.2, y + 0.4, 0.4);

      // Fener ışığı döner, imleç onu yönlendirir
      aim = damp(aim, pointer.x * 0.5, 2.5, dt);
      const ang = Math.PI * 0.86 + Math.sin(t * 0.42) * 0.42 - aim;
      lh.beam.rotation.y = ang;
      lh.beam.rotation.z = -0.055;
      lh.beamMat.uniforms.uO.value = lerp(0.42, 0.06, dawn);
      seaU.uBeamDir.value.set(Math.cos(ang), 0, -Math.sin(ang));

      const on = smooth(p, 0.42, 0.9) * (MARKS + 5);
      pts.forEach((it, i) => {
        const kk = clamp01((on - i) / 4);
        tmp.copy(it.p);
        tmp.y = heightAt(tmp.x, tmp.z, t, storm) + 0.09;
        q.setFromUnitVectors(zAxis, it.t);
        s.setScalar(Math.max(0.0001, kk * (1 + 0.25 * Math.sin(t * 3 - i * 0.5))));
        m.compose(tmp, q, s);
        route.setMatrixAt(i, m);
      });
      route.instanceMatrix.needsUpdate = true;
      route.visible = on > 0.1;
    },
  };
}
