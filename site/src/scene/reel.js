import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, rrect, COLORS, FONT, MONO } from './textures.js';

// Dikey tanıtım istasyonu: ekranında 90 sn'lik 1.78 videosu oynayan büyük telefon.
// Çevresinde eğik bir yörüngede yenilik kartları döner, ışık halkaları ve yükselen veri parçacıkları
// videonun müziğine (120 BPM) göre nabız atar.

const TILES = [
  ['Ortak AI', 'İstasyonu', '#5fd3c4'],
  ['Bilimsel', 'Denetim', '#cbf53f'],
  ['Tanısal', 'Öğretmen', '#8b7bff'],
  ['Onaylı', 'Soru Seti', '#ffc23d'],
  ['Soru', 'Asistanı', '#cbf53f'],
  ['Otomatik', 'Plan', '#ff6b7f'],
];

const clamp01 = (t) => Math.min(1, Math.max(0, t));

function drawTile(ctx, w, h, [a, b, color], i) {
  ctx.clearRect(0, 0, w, h);
  rrect(ctx, 6, 6, w - 12, h - 12, 38);
  ctx.fillStyle = 'rgba(10, 13, 8, 0.9)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `700 30px ${MONO}`;
  ctx.fillText(`0${i + 1}`, 36, 64);
  ctx.beginPath();
  ctx.arc(w - 48, 52, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = `700 52px ${FONT}`;
  ctx.fillText(a, 36, 140);
  ctx.fillStyle = color;
  ctx.fillText(b, 36, 198);
}

// Köşeleri yuvarlatılmış ekran: ShapeGeometry'nin UV'leri 0–1 aralığına çekilir ki video tam otursun.
function roundedScreen(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(s, 10);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  uv.needsUpdate = true;
  return geo;
}

export function createReel({ material, quality, getBeat = () => null }) {
  const group = new THREE.Group();
  group.name = 'reel';
  const rig = new THREE.Group();
  group.add(rig);

  // --- Telefon
  const SW = 1.4;
  const SH = (SW * 16) / 9;
  const BW = SW + 0.12;
  const BH = SH + 0.14;
  const BT = 0.12;
  const shell = new THREE.MeshStandardMaterial({ color: 0x1b2118, metalness: 0.88, roughness: 0.24 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(BW, BH, BT, 6, 0.17), shell);
  rig.add(body);

  const screen = new THREE.Mesh(roundedScreen(SW, SH, 0.12), material);
  screen.position.z = BT / 2 + 0.002;
  rig.add(screen);

  const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const island = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.1, 0.01, 4, 0.05), black);
  island.position.set(0, SH / 2 - 0.1, BT / 2 + 0.006);
  rig.add(island);

  // Arka kamera adası (telefon dönerken görünür)
  const bump = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.52, 0.05, 4, 0.1), shell);
  bump.position.set(-BW / 2 + 0.38, BH / 2 - 0.38, -BT / 2 - 0.02);
  rig.add(bump);
  const lensGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24);
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x050605, metalness: 0.4, roughness: 0.1 });
  [
    [-0.11, 0.11],
    [0.11, -0.11],
    [0.11, 0.11],
  ].forEach(([dx, dy]) => {
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(bump.position.x + dx, bump.position.y + dy, -BT / 2 - 0.055);
    rig.add(lens);
  });

  // Kenarda ışıyan çerçeve (arkadan görünen kabuk)
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xcbf53f,
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const halo = new THREE.Mesh(new RoundedBoxGeometry(BW + 0.07, BH + 0.07, BT * 0.6, 6, 0.2), haloMat);
  rig.add(halo);

  // --- Işık halkaları: telefonun arkasında, çerçevesinin dışından dolanır (videonun önüne geçmez)
  const glowMat = (color, opacity) =>
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const rings = [
    { r: 1.78, tube: 0.012, color: 0xcbf53f, rx: 0.18, ry: 0.35, rz: 0, speed: 0.5, op: 0.75 },
    { r: 2.02, tube: 0.008, color: 0x5fd3c4, rx: -0.3, ry: -0.25, rz: 0.4, speed: -0.32, op: 0.6 },
    { r: 2.28, tube: 0.006, color: 0x8b7bff, rx: 0.42, ry: 0.1, rz: -0.6, speed: 0.22, op: 0.5 },
  ].map((d) => {
    const pivot = new THREE.Group();
    pivot.position.z = -0.35;
    pivot.rotation.set(d.rx, d.ry, d.rz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(d.r, d.tube, 6, 180), glowMat(d.color, d.op));
    pivot.add(ring);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), glowMat(d.color, 1));
    bead.position.x = d.r;
    ring.add(bead);
    group.add(pivot);
    return { ...d, ring, mat: ring.material };
  });

  // --- Yenilik kartları: eğik elips yörünge (önde aşağıda, arkada yukarıda) → videoyu kapatmaz
  // Yatay ekranda geniş, dikey ekranda (telefonda) dar yörünge: kartlar ekrandan taşmasın.
  const WIDE = { rx: 2.3, ry: 1.6, rz: 1.25 };
  const NARROW = { rx: 1.72, ry: 1.7, rz: 1.0 };
  const ORBIT = { ...WIDE };
  const orbitPoint = (a, out) => out.set(Math.cos(a) * ORBIT.rx, -Math.sin(a) * ORBIT.ry, Math.sin(a) * ORBIT.rz);
  const orbitGeo = new THREE.BufferGeometry();
  const tmp = new THREE.Vector3();
  const buildOrbit = () => {
    const pts = [];
    for (let i = 0; i <= 160; i++) pts.push(orbitPoint((i / 160) * Math.PI * 2, tmp).clone());
    orbitGeo.setFromPoints(pts);
  };
  buildOrbit();
  const orbitLine = new THREE.LineLoop(
    orbitGeo,
    new THREE.LineBasicMaterial({ color: 0xcbf53f, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  group.add(orbitLine);

  const tileGeo = new THREE.PlaneGeometry(1.06, 0.58);
  const tiles = TILES.map((t, i) => {
    const mat = new THREE.MeshBasicMaterial({
      map: canvasTexture(420, 230, (ctx, w, h) => drawTile(ctx, w, h, t, i)),
      transparent: true,
      toneMapped: false,
      color: new THREE.Color(0.82, 0.82, 0.82),
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(tileGeo, mat);
    mesh.renderOrder = 2;
    group.add(mesh);
    return mesh;
  });

  // --- Yükselen veri parçacıkları
  const N = quality.low ? 110 : 220;
  const seeds = Array.from({ length: N }, (_, i) => ({
    a: Math.random() * Math.PI * 2,
    r: 1.05 + Math.random() * 1.9,
    y: Math.random(),
    v: 0.06 + Math.random() * 0.12,
    w: (Math.random() - 0.5) * 0.6,
    i,
  }));
  const pPos = new Float32Array(N * 3);
  const pCol = new Float32Array(N * 3);
  const lime = new THREE.Color(0xcbf53f);
  const teal = new THREE.Color(0x5fd3c4);
  const violet = new THREE.Color(0x8b7bff);
  seeds.forEach((s, i) => {
    const c = i % 3 === 0 ? teal : i % 3 === 1 ? lime : violet;
    pCol.set([c.r, c.g, c.b], i * 3);
  });
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const points = new THREE.Points(pGeo, pMat);
  group.add(points);

  const qParent = new THREE.Quaternion();

  return {
    group,
    setPortrait(portrait) {
      Object.assign(ORBIT, portrait ? NARROW : WIDE);
      buildOrbit();
    },
    // Kartlar her zaman kameraya bakar (yalnız istasyondayken çağrılır).
    faceCamera(camera) {
      if (!group.parent || !group.parent.visible) return;
      group.updateWorldMatrix(true, false);
      group.getWorldQuaternion(qParent).invert().multiply(camera.quaternion);
      tiles.forEach((t) => t.quaternion.copy(qParent));
    },
    update(time, local) {
      const phase = getBeat();
      const pulse = phase === null ? 0 : Math.exp(-phase * 5);
      const breathe = 0.5 + 0.5 * Math.sin(time * 1.6);

      // Telefon: kaydırdıkça yavaşça döner, havada süzülür
      rig.rotation.y = -0.42 + clamp01(local) * 0.84 + Math.sin(time * 0.55) * 0.1;
      rig.rotation.x = Math.sin(time * 0.4) * 0.04;
      rig.rotation.z = Math.sin(time * 0.7) * 0.025;
      rig.position.y = Math.sin(time * 0.9) * 0.06;
      haloMat.opacity = 0.22 + 0.12 * breathe + 0.35 * pulse;

      rings.forEach((r, i) => {
        r.ring.rotation.z = time * r.speed;
        r.mat.opacity = r.op * (0.7 + 0.3 * breathe) + 0.25 * pulse * (i === 0 ? 1 : 0.6);
        r.ring.scale.setScalar(1 + 0.025 * pulse);
      });

      const base = time * 0.32 + clamp01(local) * Math.PI;
      tiles.forEach((t, i) => {
        const a = base + (i / tiles.length) * Math.PI * 2;
        orbitPoint(a, t.position);
        t.position.y += Math.sin(time * 1.3 + i) * 0.05;
        // Öndeki kartlar biraz büyür, arkadakiler küçülür ve söner (derinlik)
        const front = (Math.sin(a) + 1) / 2;
        t.scale.setScalar((0.8 + 0.22 * front) * (1 + 0.05 * pulse));
        t.material.opacity = 0.55 + 0.45 * front;
      });

      for (let i = 0; i < N; i++) {
        const s = seeds[i];
        const y = ((s.y + time * s.v) % 1) * 5 - 2.5;
        const a = s.a + time * s.w + y * 0.35;
        pPos[i * 3] = Math.cos(a) * s.r;
        pPos[i * 3 + 1] = y;
        pPos[i * 3 + 2] = Math.sin(a) * s.r * 0.7;
      }
      pGeo.attributes.position.needsUpdate = true;
      pMat.size = 0.045 * (1 + 0.6 * pulse);
    },
  };
}
