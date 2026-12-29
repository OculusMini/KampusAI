// Kendin dene bölümünün nesneleri: pH beheri, Soru Asistanı kâğıdı, DNA ve Dünya küresi.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, rrect, COLORS, FONT } from './textures.js';

const MINT = new THREE.Color(COLORS.mint);
const TEAL = new THREE.Color(COLORS.teal);
const ACID = new THREE.Color(COLORS.acid);

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

const glowLine = (color, opacity) =>
  new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

// ---------------------------------------------------------------- Sanal pH deneyi

const PH_COLORS = [
  '#e5403a', '#ef5a35', '#f47b2f', '#f79c2a', '#f8bd2b', '#f2d82e', '#d9e63a', '#b5e548',
  '#7fd65a', '#4fc27a', '#37a99a', '#3a86b8', '#4a63c4', '#5b49b8', '#6a3aa6',
];

const BASE = new THREE.Color('#6a7bff');

// range: 'half' kaydırmalı bölüm (pH 2 → 7), 'full' Kendin dene sürgüsü (pH 2 → 12, asit → nötr → baz).
export function createBeaker({ range = 'half' } = {}) {
  const full = range === 'full';
  const group = new THREE.Group();
  const H = 2.5;
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe2fffb,
    metalness: 0.1,
    roughness: 0.06,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.9, H, 64, 1, true), glassMat);
  glass.renderOrder = 2;
  group.add(glass);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.025, 10, 80),
    new THREE.MeshStandardMaterial({ color: 0xe9fffc, transparent: true, opacity: 0.55, roughness: 0.15 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = H / 2;
  group.add(rim);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), glassMat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = -H / 2;
  group.add(bottom);

  // Kenar parlamaları ve hacim çizgileri
  const hl = [];
  [-0.55, -0.45].forEach((a, i) => {
    const r = 0.95;
    hl.push(Math.sin(a) * r, -H / 2 + 0.15, Math.cos(a) * r, Math.sin(a) * r * 1.02, H / 2 - 0.1, Math.cos(a) * r * 1.02);
    if (i === 0) {
      for (let k = 1; k <= 6; k++) {
        const y = -H / 2 + k * 0.32;
        const a2 = 0.55;
        const w = k % 2 ? 0.16 : 0.09;
        hl.push(Math.sin(a2) * 0.955, y, Math.cos(a2) * 0.955, Math.sin(a2 + w) * 0.955, y, Math.cos(a2 + w) * 0.955);
      }
    }
  });
  const hlGeo = new THREE.BufferGeometry();
  hlGeo.setAttribute('position', new THREE.Float32BufferAttribute(hl, 3));
  group.add(new THREE.LineSegments(hlGeo, glowLine(0xffffff, 0.35)));

  // Işıksız malzeme: sıvının rengi (asit kırmızısı → nötr yeşili) aydınlatmayla beyaza kaçmasın.
  const liquidMat = new THREE.MeshBasicMaterial({
    color: ACID.clone(),
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    toneMapped: false,
  });
  const LIQUID_DIM = 0.62;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.86, 1, 64), liquidMat);
  liquid.renderOrder = 1;
  group.add(liquid);
  const surfaceMat = new THREE.MeshBasicMaterial({
    color: ACID.clone(),
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.9, 64), surfaceMat);
  surface.rotation.x = -Math.PI / 2;
  group.add(surface);

  const bubbleCount = 28;
  const bubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
    bubbleCount,
  );
  bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(bubbles);
  const bData = Array.from({ length: bubbleCount }, () => ({
    a: Math.random() * Math.PI * 2,
    r: Math.sqrt(Math.random()) * 0.75,
    speed: 0.25 + Math.random() * 0.45,
    off: Math.random(),
    s: 0.6 + Math.random() * 0.9,
  }));

  // Pipet ve damla
  const pipette = new THREE.Group();
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0xe2fffb,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    depthWrite: false,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 20), tubeMat);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 20), tubeMat);
  tip.rotation.x = Math.PI;
  tip.position.y = -0.84;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x0c3236, roughness: 0.6 }),
  );
  bulb.position.y = 0.74;
  pipette.add(tube, tip, bulb);
  pipette.position.set(0.32, H / 2 + 1.25, 0.1);
  group.add(pipette);
  const dropMat = new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.9, toneMapped: false });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), dropMat);
  drop.scale.y = 1.3;
  group.add(drop);

  // pH ölçeği
  const scale = new THREE.Group();
  const cellGeo = new RoundedBoxGeometry(0.22, 0.15, 0.06, 2, 0.02);
  PH_COLORS.forEach((c, i) => {
    const cell = new THREE.Mesh(
      cellGeo,
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4 }),
    );
    cell.position.y = -1.12 + i * 0.16;
    scale.add(cell);
  });
  const marker = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.018, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
  );
  marker.scale.set(1.15, 0.75, 1);
  scale.add(marker);
  scale.position.set(-1.75, 0.05, 0.2);
  group.add(scale);

  const col = new THREE.Color();
  const mtx = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const one = new THREE.Quaternion();
  const sc = new THREE.Vector3();

  return {
    group,
    update(time, local) {
      const k = full ? clamp01(local) : easeInOut(clamp01((local - 0.06) / 0.86));
      const ph = full ? 2 + 10 * k : 2 + 5 * k;
      if (full && k > 0.75) col.copy(TEAL).lerp(BASE, (k - 0.75) * 4);
      else if (full && k > 0.5) col.copy(MINT).lerp(TEAL, (k - 0.5) * 4);
      else col.copy(ACID).lerp(MINT, full ? k * 2 : k);
      liquidMat.color.copy(col).multiplyScalar(LIQUID_DIM);
      surfaceMat.color.copy(col);

      const level = (0.24 + 0.5 * k) * H;
      liquid.scale.y = level;
      liquid.position.y = -H / 2 + level / 2;
      surface.position.y = -H / 2 + level + 0.002;

      bData.forEach((b, i) => {
        const t = (time * b.speed + b.off) % 1;
        v.set(Math.cos(b.a + t * 2) * b.r, -H / 2 + 0.05 + t * (level - 0.1), Math.sin(b.a + t * 2) * b.r);
        sc.setScalar(b.s * (t < 0.92 ? 1 : (1 - t) * 12));
        mtx.compose(v, one, sc);
        bubbles.setMatrixAt(i, mtx);
      });
      bubbles.instanceMatrix.needsUpdate = true;

      // Damla yalnızca nötrleştirme sırasında düşer.
      const active = full ? true : local > 0.04 && local < 0.96;
      const dt = (time * 0.9) % 1;
      drop.visible = active;
      drop.position.set(0.32, pipette.position.y - 1.05 - dt * (pipette.position.y - 1.05 - surface.position.y), 0.1);
      drop.scale.setScalar(dt > 0.95 ? (1 - dt) * 20 : 1);
      drop.scale.y *= 1.3;
      pipette.position.x = 0.32 + Math.sin(time * 0.8) * 0.02;

      marker.position.set(0, -1.12 + (ph / 14) * 14 * 0.16, 0.05);
      group.rotation.y = Math.sin(time * 0.35) * 0.18;
    },
    getPH: (local) => 2 + 5 * easeInOut(clamp01((local - 0.06) / 0.86)),
  };
}

// ---------------------------------------------------------------- Soru Asistanı: kâğıt, tarama ışığı, konu etiketi

// Kaydırdıkça mint tarama ışığı soru kâğıdının üzerinden iner, okunan satırlar yanar, sonunda tahmin
// edilen konu etiketi kâğıdın önüne süzülür. auto: Kendin dene sekmesinde ışık kendiliğinden döner.
const SCAN_LINES = [
  { y: 0.205, w: 0.9, text: '0,2 mol NaOH katısı suda çözülerek 500 mL' },
  { y: 0.275, w: 0.76, text: 'çözelti hazırlanıyor. Çözeltinin molar' },
  { y: 0.345, w: 0.5, text: 'derişimi kaç M olur?' },
  { y: 0.48, w: 0.2, text: 'A) 0,1' },
  { y: 0.545, w: 0.2, text: 'B) 0,2' },
  { y: 0.61, w: 0.2, text: 'C) 0,4' },
  { y: 0.675, w: 0.2, text: 'D) 0,5' },
  { y: 0.74, w: 0.16, text: 'E) 1' },
];

function drawPaper(ctx, w, h) {
  ctx.fillStyle = '#fbfdfc';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);           // kâğıt dokusu
  ctx.fillStyle = '#5b7476';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('TYT Kimya', 52, 78);
  ctx.textAlign = 'right';
  ctx.fillText('7.', w - 52, 78);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfdcdb';
  ctx.fillRect(52, 98, w - 104, 2);
  ctx.fillStyle = '#0b2427';
  SCAN_LINES.forEach((l, i) => {
    ctx.font = `${i < 3 ? 500 : 600} ${i < 3 ? 34 : 32}px ${FONT}`;
    ctx.fillText(l.text, 52, l.y * h + 12);
  });
  ctx.fillStyle = '#7d9698';
  ctx.font = `500 20px ${FONT}`;
  ctx.fillText('10. sınıf, Çözeltiler', 52, h - 52);
}

function drawTopicTag(ctx, w, h) {
  rrect(ctx, 4, 4, w - 8, h - 8, 34);
  ctx.fillStyle = 'rgba(4, 25, 28, 0.94)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.mint;
  ctx.stroke();
  ctx.fillStyle = COLORS.mint;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('Büyük olasılıkla', 44, 64);
  ctx.fillStyle = COLORS.text;
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText('Derişim birimleri: molarite', 44, 128);
  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText('10. sınıf Kimya', 44, 176);
}

export function createScan({ auto = false } = {}) {
  const group = new THREE.Group();
  const W = 2.3, H = 3.05;
  const sheet = new THREE.Group();
  sheet.rotation.x = -0.22;
  group.add(sheet);
  // Kâğıt: bloom eşiğinin altında kalsın diye renk 0.8 ile çarpılır (beyaz kâğıt parlayıp okunmaz olmasın)
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: canvasTexture(768, 1018, drawPaper), toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) }),
  );
  const back = new THREE.Mesh(new RoundedBoxGeometry(W + 0.08, H + 0.08, 0.04, 3, 0.04), new THREE.MeshStandardMaterial({ color: 0x06262a, metalness: 0.4, roughness: 0.6 }));
  back.position.z = -0.03;
  sheet.add(back, paper);

  // Okunan satırları çevreleyen mint kutular (tarama ışığı geçince yanar)
  const hiMat = (o) => new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true });
  const marks = SCAN_LINES.map((l) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W * l.w + 0.08, 0.16), hiMat(0));
    m.position.set(-W / 2 + 0.14 + (W * l.w + 0.08) / 2 - 0.02, H / 2 - l.y * H - 0.01, 0.006);
    sheet.add(m);
    return { mesh: m, y: l.y };
  });

  // Tarama ışığı: ince parlak çizgi + üstünde sönen iz
  const beam = new THREE.Group();
  const line = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.3, 0.025), new THREE.MeshBasicMaterial({ color: MINT, toneMapped: false, transparent: true, opacity: 0.95 }));
  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(W + 0.3, 0.55),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(16, 128, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(134,230,218,0)'); g.addColorStop(1, 'rgba(134,230,218,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }),
  );
  trail.position.y = 0.29;
  beam.add(trail, line);
  beam.position.z = 0.02;
  sheet.add(beam);

  // Vizör köşeleri (telefon kamerası çerçevesi)
  const cm = glowLine(MINT, 0.85);
  const cw = W / 2 + 0.22, ch = H / 2 + 0.22, L = 0.42;
  const corner = (sx, sy) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(sx * cw, sy * (ch - L)), V3(sx * cw, sy * ch), V3(sx * (cw - L), sy * ch)]), cm);
  const corners = [corner(-1, 1), corner(1, 1), corner(-1, -1), corner(1, -1)];
  corners.forEach((c) => sheet.add(c));

  // Konu etiketi
  const tag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.68),
    new THREE.MeshBasicMaterial({ map: canvasTexture(1024, 280, drawTopicTag), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }),
  );
  group.add(tag);

  return {
    group,
    update(time, local) {
      // auto: 6 sn'lik döngü (tara → etiket → bekle); kaydırmada ilerleme bölümün kendi değeri
      const p = auto ? (time % 6) / 6 * 1.25 : local;
      const k = easeInOut(clamp01((p - 0.04) / 0.56));
      const yTop = H / 2 + 0.05, yBot = -H / 2 + 0.25;
      beam.position.y = yTop - (yTop - yBot) * k;
      const scanned = k * 0.92;                                   // ışığın geçtiği kâğıt oranı (yukarıdan)
      marks.forEach((m) => { m.mesh.material.opacity = clamp01((scanned - m.y) * 12) * 0.85; });
      const fade = 1 - clamp01((p - 0.66) / 0.1);
      line.material.opacity = 0.95 * fade;
      trail.material.opacity = fade;
      const t = easeOut(clamp01((p - 0.62) / 0.28));
      tag.material.opacity = t;
      tag.position.set(0.55 + 0.25 * t, -0.95 + 0.35 * t + Math.sin(time * 1.3) * 0.03 * t, 0.35 + 0.6 * t);
      tag.rotation.set(-0.1, -0.12 * t, 0.03 * (1 - t));
      tag.scale.setScalar(0.85 + 0.15 * t);
      cm.opacity = 0.55 + 0.3 * Math.sin(time * 2.2) ** 2;
      group.rotation.y = Math.sin(time * 0.35) * 0.1 - 0.12;
      group.rotation.x = Math.sin(time * 0.27) * 0.03;
    },
  };
}
const V3 = (x, y) => new THREE.Vector3(x, y, 0);

// ---------------------------------------------------------------- Dünya küresi + DNA

const ATMO_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const ATMO_FRAG = /* glsl */ `
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform float uPower;
  uniform float uStrength;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(max(0.0, 1.0 - abs(dot(normalize(vN), normalize(vV)))), uPower);
    vec3 col = mix(uColA, uColB, f);
    gl_FragColor = vec4(col * f * uStrength, 1.0);
    #include <colorspace_fragment>
  }
`;

export function fresnelMaterial(colA, colB, power = 2.4, strength = 1.2, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
      uPower: { value: power },
      uStrength: { value: strength },
    },
    vertexShader: ATMO_VERT,
    fragmentShader: ATMO_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side,
    toneMapped: false,
  });
}

export function createDNA({ quality }) {
  const group = new THREE.Group();
  const pairs = quality.low ? 22 : 30;
  const sphere = new THREE.SphereGeometry(0.09, 14, 10);
  const backA = new THREE.InstancedMesh(
    sphere,
    new THREE.MeshStandardMaterial({ color: MINT, emissive: MINT, emissiveIntensity: 0.14, roughness: 0.35, metalness: 0.2 }),
    pairs,
  );
  const backB = new THREE.InstancedMesh(
    sphere,
    new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.14, roughness: 0.35, metalness: 0.2 }),
    pairs,
  );
  const rung = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.022, 0.022, 1, 8),
    new THREE.MeshStandardMaterial({ color: 0x9fc4c2, emissive: 0x1c4a4a, emissiveIntensity: 0.3, roughness: 0.5 }),
    pairs,
  );
  const r = 0.55;
  const step = 0.14;
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const len = new THREE.Vector3();
  for (let i = 0; i < pairs; i++) {
    const ang = i * 0.5;
    const y = (i - pairs / 2) * step;
    a.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    b.set(Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r);
    mtx.makeTranslation(a.x, a.y, a.z);
    backA.setMatrixAt(i, mtx);
    mtx.makeTranslation(b.x, b.y, b.z);
    backB.setMatrixAt(i, mtx);
    mid.addVectors(a, b).multiplyScalar(0.5);
    dir.subVectors(b, a);
    len.set(1, dir.length(), 1);
    q.setFromUnitVectors(up, dir.normalize());
    mtx.compose(mid, q, len);
    rung.setMatrixAt(i, mtx);
  }
  group.add(backA, backB, rung);
  return {
    group,
    update(time) {
      group.rotation.y = time * 0.5;
    },
  };
}

export function createGlobe({ textureUrl, quality }) {
  const group = new THREE.Group();
  const tex = new THREE.TextureLoader().load(textureUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const R = 1.75;
  const seg = quality.low ? 48 : 72;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(R, seg, seg),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.05, emissive: 0x061416, emissiveIntensity: 0.6 }),
  );
  earth.rotation.z = 0.41;
  group.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 48, 48), fresnelMaterial('#3fa8ff', '#86e6da', 3.0, 1.4, THREE.BackSide));
  group.add(atmo);
  const rimGlow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.005, 48, 48), fresnelMaterial('#5fd3c4', '#d8fff8', 3.2, 0.9));
  group.add(rimGlow);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(R * 1.55, 0.006, 6, 220),
    new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.6, toneMapped: false, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.set(Math.PI / 2.25, 0.2, 0);
  group.add(ring);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: MINT, toneMapped: false }));
  group.add(moon);

  const tmp = new THREE.Vector3();
  return {
    group,
    update(time, local) {
      earth.rotation.y = time * 0.08 + local * 2.4;
      const t = time * 0.45;
      tmp.set(Math.cos(t) * R * 1.55, 0, Math.sin(t) * R * 1.55).applyEuler(ring.rotation);
      moon.position.copy(tmp);
    },
  };
}
