import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, rrect, tintedImageTexture, COLORS, FONT, MONO, SERIF } from './textures.js';

const LIME = new THREE.Color(COLORS.lime);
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

// ---------------------------------------------------------------- Dağınıklıktan düzene: küpler

export function createCubes() {
  const group = new THREE.Group();
  const labels = ['KONU', 'DENEY', 'AI', 'KÜRE', 'PROGRAM'];
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x151b0f, metalness: 0.65, roughness: 0.26 });
  const boxGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.09);
  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.03, 1.03, 1.03));
  const rand = (a) => (Math.random() - 0.5) * a;

  const mains = labels.map((label, i) => {
    const g = new THREE.Group();
    const edgeMat = glowLine(LIME, 0.3);
    const tex = canvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(203,245,63,0.55)';
      ctx.font = `500 22px ${MONO}`;
      ctx.fillText(`0${i + 1}`, 26, 44);
      ctx.fillStyle = COLORS.text;
      ctx.font = `600 ${label.length > 5 ? 34 : 44}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(label, w / 2, h / 2 + 22);
      ctx.fillStyle = COLORS.lime;
      ctx.fillRect(w / 2 - 22, h - 58, 44, 4);
    });
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.92),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
    );
    plate.position.z = 0.505;
    g.add(new THREE.Mesh(boxGeo, faceMat), new THREE.LineSegments(edgeGeo, edgeMat), plate);
    group.add(g);
    const scatter0 = new THREE.Vector3(rand(8), rand(5), rand(4));
    return {
      g,
      edgeMat,
      target: new THREE.Vector3((i - 2) * 1.38, 0, 0),
      scatter0,
      scatter: scatter0.clone(),
      rot: new THREE.Euler(rand(4), rand(4), rand(3)),
      phase: Math.random() * 6,
    };
  });

  const debrisCount = 40;
  const debris = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0x1f2616,
      metalness: 0.5,
      roughness: 0.35,
      emissive: LIME,
      emissiveIntensity: 0.22,
    }),
    debrisCount,
  );
  debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(debris);
  const dData = Array.from({ length: debrisCount }, (_, i) => {
    const scatter0 = new THREE.Vector3(rand(11), rand(6.5), rand(5));
    return {
      scatter0,
      scatter: scatter0.clone(),
      target: i % 5,
      spin: new THREE.Vector3(rand(2), rand(2), rand(2)),
      delay: Math.random() * 0.25,
    };
  });

  const q = new THREE.Quaternion();
  const qa = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const mtx = new THREE.Matrix4();

  return {
    group,
    // Dar ekranda beş küp tek sıra yerine 3 + 2 dizilir.
    setPortrait(portrait) {
      mains.forEach((c, i) => {
        if (!portrait) c.target.set((i - 2) * 1.38, 0, 0);
        else if (i < 3) c.target.set((i - 1) * 1.38, 0.72, 0);
        else c.target.set((i - 3.5) * 1.38, -0.72, 0);
        c.scatter.copy(c.scatter0);
        if (portrait) c.scatter.x *= 0.45;
      });
      dData.forEach((d) => {
        d.scatter.copy(d.scatter0);
        if (portrait) d.scatter.x *= 0.4;
      });
    },
    update(time, local) {
      const k = easeInOut(clamp01((local - 0.05) / 0.7));
      mains.forEach((c, i) => {
        c.g.position.lerpVectors(c.scatter, c.target, k);
        c.g.position.y += Math.sin(time * 0.8 + c.phase) * 0.08 * (1 - k * 0.6);
        qa.setFromEuler(c.rot);
        e.set(0.12 * Math.sin(time * 0.5 + i), Math.sin(time * 0.35 + i) * 0.18, 0);
        q.setFromEuler(e);
        c.g.quaternion.slerpQuaternions(qa, q, k);
        c.edgeMat.opacity = 0.22 + 0.7 * k;
      });
      dData.forEach((d, i) => {
        const kk = clamp01((k - d.delay) / (1 - d.delay));
        const tgt = mains[d.target].g.position;
        p.lerpVectors(d.scatter, tgt, easeInOut(kk));
        p.y += Math.sin(time * 0.9 + i) * 0.1 * (1 - kk);
        e.set(time * d.spin.x, time * d.spin.y, time * d.spin.z);
        q.setFromEuler(e);
        s.setScalar(Math.max(0.0001, 1 - kk));
        mtx.compose(p, q, s);
        debris.setMatrixAt(i, mtx);
      });
      debris.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- Hap Kartlar

const CARD_TOPICS = [
  ['MATEMATİK', 'Türev', 'Anlık değişim hızı;', 'teğetin eğimi.', 'f′(x) = lim Δy / Δx'],
  ['FİZİK', 'Kuvvet ve', 'hareket', 'Net kuvvet ivmeyi belirler.', 'F = m · a'],
  ['KİMYA', 'Mol kavramı', '1 mol tanecik sayısı', 'Avogadro sayısı kadardır.', 'n = m / M'],
  ['BİYOLOJİ', 'Hücre', 'bölünmesi', 'Mitoz büyüme, mayoz', 'üreme hücresi içindir.'],
  ['TÜRKÇE', 'Paragraf', 'Ana düşünce metnin', 'bütününe yayılır.', 'Önce soruyu oku.'],
  ['TARİH', 'Osmanlı', 'kuruluş', 'Söğüt ve Domaniç', 'çevresinde, 1299.'],
];

function drawCard(ctx, w, h, topic, i) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#171d10');
  g.addColorStop(1, '#0c0f08');
  ctx.fillStyle = g;
  rrect(ctx, 0, 0, w, h, 34);
  ctx.fill();
  ctx.strokeStyle = i === 0 ? 'rgba(203,245,63,0.85)' : 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  rrect(ctx, 2, 2, w - 4, h - 4, 32);
  ctx.stroke();

  ctx.fillStyle = COLORS.lime;
  ctx.font = `600 22px ${MONO}`;
  ctx.fillText(`HAP KART · ${topic[0]}`, 40, 66);
  ctx.fillStyle = COLORS.text;
  ctx.font = `600 66px ${FONT}`;
  ctx.fillText(topic[1], 40, 170);
  if (i === 1 || i === 3 || i === 5) {
    ctx.font = `italic 400 70px ${SERIF}`;
    ctx.fillText(topic[2], 40, 240);
  }
  ctx.fillStyle = '#b3bba5';
  ctx.font = `400 30px ${FONT}`;
  const lines = i === 1 || i === 3 || i === 5 ? [topic[3], topic[4]] : [topic[2], topic[3], topic[4]];
  lines.forEach((l, k) => ctx.fillText(l, 40, (i === 1 || i === 3 || i === 5 ? 320 : 250) + k * 46));

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  rrect(ctx, 40, h - 110, w - 80, 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.lime;
  rrect(ctx, 40, h - 110, (w - 80) * (0.35 + 0.1 * i), 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 21px ${MONO}`;
  ctx.fillText(`TEKRAR · ${i + 2} GÜN SONRA`, 40, h - 56);
}

export function createCards() {
  const group = new THREE.Group();
  const backMat = new THREE.MeshStandardMaterial({ color: 0x10140b, metalness: 0.4, roughness: 0.5 });
  const geo = new RoundedBoxGeometry(1.5, 2.1, 0.03, 3, 0.08);
  const cards = CARD_TOPICS.map((topic, i) => {
    const holder = new THREE.Group();
    const body = new THREE.Mesh(geo, backMat);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 2.08),
      new THREE.MeshBasicMaterial({
        map: canvasTexture(512, 716, (ctx, w, h) => drawCard(ctx, w, h, topic, i)),
        transparent: true,
        toneMapped: false,
      }),
    );
    face.position.z = 0.017;
    holder.add(body, face);
    group.add(holder);
    return holder;
  });
  // İlk kart (Türev) en önde dursun.
  const order = cards.slice().reverse();
  const R = 3.1;
  return {
    group,
    update(time, local) {
      const k = easeInOut(clamp01((local - 0.04) / 0.62));
      order.forEach((c, j) => {
        const idx = j - (order.length - 1) / 2;
        const a = idx * 0.21 * k;
        c.position.set(Math.sin(a) * R, Math.cos(a) * R - R + Math.sin(time * 0.7 + j) * 0.04, j * 0.045);
        c.rotation.set(0, 0, -a);
        if (j === order.length - 1) {
          c.position.y += 0.35 * k;
          c.position.z += 0.5 * k;
        }
      });
      group.rotation.y = Math.sin(time * 0.3) * 0.12 - 0.15;
      group.rotation.x = -0.08;
    },
  };
}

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
    color: 0xe8ffd8,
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
    new THREE.MeshStandardMaterial({ color: 0xf2ffe0, transparent: true, opacity: 0.55, roughness: 0.15 }),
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
    color: 0xe8ffd8,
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
    new THREE.MeshStandardMaterial({ color: 0x20261a, roughness: 0.6 }),
  );
  bulb.position.y = 0.74;
  pipette.add(tube, tip, bulb);
  pipette.position.set(0.32, H / 2 + 1.25, 0.1);
  group.add(pipette);
  const dropMat = new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.9, toneMapped: false });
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
      else if (full && k > 0.5) col.copy(LIME).lerp(TEAL, (k - 0.5) * 4);
      else col.copy(ACID).lerp(LIME, full ? k * 2 : k);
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

// Kaydırdıkça lime tarama ışığı soru kâğıdının üzerinden iner, okunan satırlar yanar, sonunda tahmin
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
  ctx.fillStyle = '#efeee6';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);           // kâğıt dokusu
  ctx.fillStyle = '#6b7360';
  ctx.font = `600 22px ${MONO}`;
  ctx.fillText('TYT · KİMYA', 52, 78);
  ctx.textAlign = 'right';
  ctx.fillText('7.', w - 52, 78);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9c7bb';
  ctx.fillRect(52, 98, w - 104, 2);
  ctx.fillStyle = '#1b1d17';
  SCAN_LINES.forEach((l, i) => {
    ctx.font = `${i < 3 ? 500 : 600} ${i < 3 ? 34 : 32}px ${FONT}`;
    ctx.fillText(l.text, 52, l.y * h + 12);
  });
  ctx.fillStyle = '#9aa38c';
  ctx.font = `500 20px ${MONO}`;
  ctx.fillText('Kimya 10 · Çözeltiler', 52, h - 52);
}

function drawTopicTag(ctx, w, h) {
  rrect(ctx, 4, 4, w - 8, h - 8, 34);
  ctx.fillStyle = 'rgba(14, 18, 10, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.lime;
  ctx.stroke();
  ctx.fillStyle = COLORS.lime;
  ctx.font = `600 24px ${MONO}`;
  ctx.fillText('BÜYÜK OLASILIKLA', 44, 64);
  ctx.fillStyle = COLORS.text;
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText('Derişim birimleri: molarite', 44, 128);
  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText('10. sınıf · Kimya · okuma güveni %91', 44, 176);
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
    new THREE.MeshBasicMaterial({ map: canvasTexture(768, 1018, drawPaper), toneMapped: false, color: new THREE.Color(0.8, 0.8, 0.8) }),
  );
  const back = new THREE.Mesh(new RoundedBoxGeometry(W + 0.08, H + 0.08, 0.04, 3, 0.04), new THREE.MeshStandardMaterial({ color: 0x10140b, metalness: 0.4, roughness: 0.6 }));
  back.position.z = -0.03;
  sheet.add(back, paper);

  // Okunan satırları çevreleyen lime kutular (tarama ışığı geçince yanar)
  const hiMat = (o) => new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const marks = SCAN_LINES.map((l) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W * l.w + 0.08, 0.16), hiMat(0));
    m.position.set(-W / 2 + 0.14 + (W * l.w + 0.08) / 2 - 0.02, H / 2 - l.y * H - 0.01, 0.006);
    sheet.add(m);
    return { mesh: m, y: l.y };
  });

  // Tarama ışığı: ince parlak çizgi + üstünde sönen iz
  const beam = new THREE.Group();
  const line = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.3, 0.025), new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false, transparent: true, opacity: 0.95 }));
  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(W + 0.3, 0.55),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(16, 128, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(203,245,63,0)'); g.addColorStop(1, 'rgba(203,245,63,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }),
  );
  trail.position.y = 0.29;
  beam.add(trail, line);
  beam.position.z = 0.02;
  sheet.add(beam);

  // Vizör köşeleri (telefon kamerası çerçevesi)
  const cm = glowLine(LIME, 0.85);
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
      marks.forEach((m) => { m.mesh.material.opacity = clamp01((scanned - m.y) * 12) * 0.22; });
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

// ---------------------------------------------------------------- Uygulamadan kareler: 3B ekran halkası

// Ekran görüntüleri bir çemberin üzerine dizilir; kaydırma ilerledikçe halka döner ve sıradaki
// ekran öne gelir. Öndeki ekran parlar ve limon bir kenarla vurgulanır.
export function createGallery({ urls }) {
  const group = new THREE.Group();
  const ring = new THREE.Group();
  group.add(ring);
  const N = Math.max(1, urls.length);
  const R = 5.4;
  const step = (Math.PI * 2) / N;
  const loader = new THREE.TextureLoader();
  const frameGeo = new RoundedBoxGeometry(3.44, 2.22, 0.08, 4, 0.06);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x11150d, metalness: 0.65, roughness: 0.28 });
  const imgGeo = new THREE.PlaneGeometry(3.28, 2.05);
  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.48, 2.26, 0.09));
  const screens = urls.map((url, i) => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(0.3, 0.3, 0.3) });
    const holder = new THREE.Group();
    const img = new THREE.Mesh(imgGeo, mat);
    img.position.z = 0.045;
    const edgeMat = glowLine(LIME, 0);
    holder.add(new THREE.Mesh(frameGeo, frameMat), img, new THREE.LineSegments(edgeGeo, edgeMat));
    const a = i * step;
    holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    holder.rotation.y = a;
    ring.add(holder);
    return { holder, mat, edgeMat };
  });
  ring.position.z = -R; // öndeki ekran grubun merkezinde dursun
  let cur = 0;
  return {
    group,
    update(time, local, dt) {
      // Her ekran kendi diliminin ortasında bir süre öne sabitlenir, aralarda halka döner.
      const f = clamp01(local) * (N - 1);
      const base = Math.min(N - 2, Math.floor(f));
      // dt >= 1: hareket azaltma (anlık çizim); halka ara açıda kalmasın, en yakın ekrana otursun.
      const target = N < 2 ? 0 : dt >= 1 ? Math.round(f) : base + easeInOut(clamp01((f - base - 0.22) / 0.56));
      cur += (target - cur) * (1 - Math.exp(-(dt || 0.016) * 6));
      ring.rotation.y = -cur * step;
      screens.forEach((s, i) => {
        const f = Math.max(0, 1 - Math.abs(i - cur));
        // 0.68'in altı: ekrandaki beyaz yazılar bloom eşiğini aşıp parlamasın.
        s.mat.color.setScalar(0.24 + 0.44 * f);
        s.edgeMat.opacity = 0.8 * f;
        s.holder.scale.setScalar(0.9 + 0.1 * f);
        s.holder.position.y = Math.sin(time * 0.6 + i * 1.7) * 0.06;
      });
      group.rotation.x = -0.05 + Math.sin(time * 0.3) * 0.02;
    },
  };
}

// ---------------------------------------------------------------- Sık sorulan sorular: neon soru işareti

export function createQuestion() {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.62, 0),
    new THREE.Vector3(-0.5, 1.02, 0),
    new THREE.Vector3(0, 1.2, 0),
    new THREE.Vector3(0.52, 1.02, 0),
    new THREE.Vector3(0.6, 0.6, 0),
    new THREE.Vector3(0.32, 0.22, 0),
    new THREE.Vector3(0.02, 0.0, 0),
    new THREE.Vector3(0, -0.22, 0),
    new THREE.Vector3(0, -0.42, 0),
  ]);
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.78, 0.2), toneMapped: false });
  const glass = fresnelMaterial('#5fd3c4', '#e4ff8f', 2.2, 1.1);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.075, 16, false), core));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.2, 24, false), glass));
  const capGeo = new THREE.SphereGeometry(0.075, 16, 12);
  [curve.getPoint(0), curve.getPoint(1)].forEach((p) => {
    const cap = new THREE.Mesh(capGeo, core);
    cap.position.copy(p);
    group.add(cap);
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), core);
  dot.position.set(0, -0.82, 0);
  const dotGlass = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), glass);
  dotGlass.position.copy(dot.position);
  group.add(dot, dotGlass);

  // Çevresinde dönen konuşma balonları
  const bubbles = new THREE.Group();
  const bubbleGeo = new RoundedBoxGeometry(0.44, 0.28, 0.05, 3, 0.06);
  const bubbleEdge = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.46, 0.3, 0.06));
  const bubbleMat = new THREE.MeshStandardMaterial({ color: 0x0f130b, metalness: 0.6, roughness: 0.25 });
  const colors = [LIME, TEAL, new THREE.Color(0xe9eedf)];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group();
    b.add(new THREE.Mesh(bubbleGeo, bubbleMat), new THREE.LineSegments(bubbleEdge, glowLine(colors[i % 3], 0.75)));
    // Üç küçük "yazı" çizgisi
    for (let j = 0; j < 2; j++) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(j ? 0.18 : 0.28, 0.025),
        new THREE.MeshBasicMaterial({ color: colors[i % 3], transparent: true, opacity: 0.8, toneMapped: false }),
      );
      line.position.set(j ? -0.05 : 0, 0.04 - j * 0.07, 0.03);
      b.add(line);
    }
    const a = (i / 6) * Math.PI * 2;
    b.position.set(Math.cos(a) * 1.9, Math.sin(a * 2) * 0.35 + 0.2, Math.sin(a) * 1.9);
    b.rotation.y = Math.PI / 2 - a; // yüzü dışarı baksın
    bubbles.add(b);
  }
  group.add(bubbles);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.005, 6, 200),
    new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.4, toneMapped: false, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  let spin = 0;
  let spinVel = 0;
  return {
    group,
    // Bir soru açılınca soru işareti bir tur döner.
    pulse() {
      spinVel += Math.PI * 2.2;
    },
    update(time, _local, dt) {
      const step = Math.min(spinVel, spinVel * Math.min(1, (dt || 0.016) * 3.2));
      spin += step;
      spinVel -= step;
      group.rotation.y = Math.sin(time * 0.5) * 0.35 + spin;
      group.position.y = Math.sin(time * 0.9) * 0.08;
      bubbles.rotation.y = time * 0.35;
    },
  };
}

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
    float f = pow(1.0 - abs(dot(vN, vV)), uPower);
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
    new THREE.MeshStandardMaterial({ color: LIME, emissive: LIME, emissiveIntensity: 0.14, roughness: 0.35, metalness: 0.2 }),
    pairs,
  );
  const backB = new THREE.InstancedMesh(
    sphere,
    new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.14, roughness: 0.35, metalness: 0.2 }),
    pairs,
  );
  const rung = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.022, 0.022, 1, 8),
    new THREE.MeshStandardMaterial({ color: 0x9aa38c, emissive: 0x3a4030, emissiveIntensity: 0.3, roughness: 0.5 }),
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
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.05, emissive: 0x0b1408, emissiveIntensity: 0.6 }),
  );
  earth.rotation.z = 0.41;
  group.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 48, 48), fresnelMaterial('#3fa8ff', '#cbf53f', 3.0, 1.4, THREE.BackSide));
  group.add(atmo);
  const rimGlow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.005, 48, 48), fresnelMaterial('#5fd3c4', '#e4ff8f', 3.2, 0.9));
  group.add(rimGlow);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(R * 1.55, 0.006, 6, 220),
    new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.6, toneMapped: false, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.set(Math.PI / 2.25, 0.2, 0);
  group.add(ring);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }));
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

// ---------------------------------------------------------------- Sesli öğretmen

export function createVoice({ quality }) {
  const group = new THREE.Group();
  const count = quality.low ? 64 : 96;
  const bars = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.05, 1, 0.05),
    new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }),
    count,
  );
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const c = LIME.clone().lerp(TEAL, Math.pow(Math.abs(Math.sin(i * 0.11)), 3));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  bars.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
  group.add(bars);

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshBasicMaterial({ color: 0x07090a }));
  group.add(core);
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.08, 1)), glowLine(LIME, 0.55));
  group.add(shell);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 40), fresnelMaterial('#5fd3c4', '#cbf53f', 2.2, 1.5));
  group.add(halo);
  const inner = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 24),
    new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.85, toneMapped: false }),
  );
  group.add(inner);

  const R = 1.55;
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  return {
    group,
    update(time) {
      const speak = 0.55 + 0.45 * Math.max(0, Math.sin(time * 0.9)) * Math.abs(Math.sin(time * 2.3));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const n = Math.abs(Math.sin(i * 0.37 + time * 3.1) * Math.sin(i * 0.13 - time * 1.7) + 0.3 * Math.sin(i * 0.9 + time * 5.0));
        const h = 0.12 + 1.05 * Math.pow(n, 1.4) * speak;
        p.set(Math.cos(a) * (R + h / 2), Math.sin(a) * (R + h / 2), 0);
        q.setFromAxisAngle(zAxis, a - Math.PI / 2);
        s.set(1, h, 1);
        mtx.compose(p, q, s);
        bars.setMatrixAt(i, mtx);
      }
      bars.instanceMatrix.needsUpdate = true;
      shell.rotation.set(time * 0.15, time * 0.22, 0);
      core.rotation.copy(shell.rotation);
      inner.scale.setScalar(0.85 + 0.25 * speak);
      group.rotation.z = Math.sin(time * 0.2) * 0.1;
    },
  };
}

// ---------------------------------------------------------------- Haftalık çalışma çubukları

const DAYS = ['PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT', 'PAZ'];
const HEIGHTS = [1.3, 2.7, 1.7, 2.0, 1.15, 0.75, 1.5];

export function createBars() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a2013, metalness: 0.55, roughness: 0.32 });
  const hotMat = new THREE.MeshStandardMaterial({ color: 0x2a3510, metalness: 0.4, roughness: 0.3, emissive: LIME, emissiveIntensity: 0.18 });
  const capGeo = new THREE.BoxGeometry(0.62, 0.04, 0.62);
  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 1, 0.62));
  const bars = HEIGHTS.map((h, i) => {
    const holder = new THREE.Group();
    holder.position.x = (i - 3) * 0.95;
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.6, 1, 0.6, 2, 0.04), i === 1 ? hotMat : bodyMat);
    const edges = new THREE.LineSegments(edgeGeo, glowLine(i === 1 ? LIME : 0xffffff, i === 1 ? 0.7 : 0.12));
    const cap = new THREE.Mesh(
      capGeo,
      new THREE.MeshBasicMaterial({
        color: i === 1 ? LIME : 0xe9eedf,
        transparent: true,
        opacity: i === 1 ? 1 : 0.4,
        toneMapped: false,
      }),
    );
    holder.add(body, edges, cap);
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.28),
      new THREE.MeshBasicMaterial({
        map: canvasTexture(256, 100, (ctx, w, hh) => {
          ctx.fillStyle = i === 1 ? COLORS.lime : COLORS.muted;
          ctx.font = `600 44px ${MONO}`;
          ctx.textAlign = 'center';
          ctx.fillText(DAYS[i], w / 2, hh / 2 + 16);
        }),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(0, 0.01, 0.62);
    holder.add(label);
    group.add(holder);
    return { body, edges, cap, h };
  });

  const tag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.5),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(420, 140, (ctx, w, h) => {
        rrect(ctx, 4, 4, w - 8, h - 8, 26);
        ctx.fillStyle = COLORS.lime;
        ctx.fill();
        ctx.fillStyle = COLORS.ink;
        ctx.font = `700 52px ${FONT}`;
        ctx.fillText('2 sa 40 dk', 30, 88);
      }),
      color: new THREE.Color(0.78, 0.78, 0.78),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  group.add(tag);

  const gridMat = glowLine(LIME, 0.12);
  const grid = [];
  for (let i = -8; i <= 8; i++) {
    grid.push(i * 0.5, 0, -2.5, i * 0.5, 0, 2.5);
  }
  for (let i = -5; i <= 5; i++) {
    grid.push(-4, 0, i * 0.5, 4, 0, i * 0.5);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3));
  group.add(new THREE.LineSegments(gridGeo, gridMat));

  const tagQ = new THREE.Quaternion();
  return {
    group,
    update(time, local) {
      bars.forEach((b, i) => {
        const k = easeOut(clamp01((local * 1.6 - 0.08 - i * 0.07) / 0.55));
        const h = Math.max(0.02, b.h * k);
        b.body.scale.y = h;
        b.body.position.y = h / 2;
        b.edges.scale.y = h;
        b.edges.position.y = h / 2;
        b.cap.position.y = h + 0.02;
        if (i === 1) {
          tag.position.set((i - 3) * 0.95, h + 0.55 + Math.sin(time * 1.2) * 0.04, 0);
          tag.material.opacity = k;
        }
      });
      group.rotation.y = -0.55 + Math.sin(time * 0.25) * 0.05;
    },
    faceCamera(camera) {
      group.getWorldQuaternion(tagQ).invert();
      tag.quaternion.copy(tagQ).multiply(camera.quaternion);
    },
  };
}

// ---------------------------------------------------------------- Son sahne: uygulamanın açılışından ilham alan küre

const GRID_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const GRID_FRAG = /* glsl */ `
  uniform vec3 uCenter;
  uniform vec3 uColor;
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec2 p = (vWorld.xz - uCenter.xz);
    vec2 q = p + vec2(0.0, uTime * 0.4);
    vec2 g = abs(fract(q * 0.6 - 0.5) - 0.5) / fwidth(q * 0.6);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    float fade = smoothstep(16.0, 2.0, length(p));
    gl_FragColor = vec4(uColor * line * fade * 0.4, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createOrb({ markUrl }) {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 64), fresnelMaterial('#3c8a5a', '#d6ff6a', 2.0, 1.5));
  group.add(shell);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x0c1408, transparent: true, opacity: 0.78 }),
  );
  group.add(core);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 48), fresnelMaterial('#cbf53f', '#5fd3c4', 3.4, 0.9, THREE.BackSide));
  group.add(glow);

  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: tintedImageTexture(markUrl, '#f2ffd2'),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mark.position.z = 0.2;
  group.add(mark);

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(1.95, 0.008, 6, 200),
    new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.85, toneMapped: false, blending: THREE.AdditiveBlending }),
  );
  ringA.scale.y = 0.42;
  ringA.rotation.z = 0.25;
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.006, 6, 200),
    new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0.7, toneMapped: false, blending: THREE.AdditiveBlending }),
  );
  ringB.scale.y = 0.36;
  ringB.rotation.z = -0.3;
  group.add(ringA, ringB);

  const sparkA = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }));
  const sparkB = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false }));
  group.add(sparkA, sparkB);

  const gridUniforms = { uCenter: { value: new THREE.Vector3() }, uColor: { value: new THREE.Color('#5fd3c4') }, uTime: { value: 0 } };
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShaderMaterial({
      uniforms: gridUniforms,
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.4;
  group.add(floor);

  const tmp = new THREE.Vector3();
  return {
    group,
    update(time) {
      shell.scale.setScalar(1 + Math.sin(time * 1.4) * 0.015);
      mark.position.y = Math.sin(time * 1.1) * 0.04;
      const a = time * 0.8;
      tmp.set(Math.cos(a) * 1.95, Math.sin(a) * 1.95 * 0.42, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), ringA.rotation.z);
      sparkA.position.set(tmp.x, tmp.y, Math.sin(a) * 0.6);
      const b = -time * 0.6 + 2;
      tmp.set(Math.cos(b) * 2.25, Math.sin(b) * 2.25 * 0.36, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), ringB.rotation.z);
      sparkB.position.set(tmp.x, tmp.y, Math.cos(b) * 0.6);
      floor.getWorldPosition(gridUniforms.uCenter.value);
      gridUniforms.uTime.value = time;
    },
  };
}
