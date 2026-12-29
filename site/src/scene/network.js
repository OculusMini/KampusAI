import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, rrect } from './textures.js';

// 1.78 yenilikleri istasyonu: "Ortak AI istasyonu" takımyıldızı.
// Ortada yerel modeli çalıştıran çekirdek, çevresinde dönen denetim halkası (Bilimsel denetim),
// eğik yörüngede altı cihaz. İstekler cihazdan çekirdeğe, yanıtlar çekirdekten cihaza akar;
// yanıt ulaşan cihazın ekranı yanar. Kaydırdıkça cihazlar çekirdekten dışarı açılır.

const DEVICES = 6;
const LINK_PTS = 28;
const RING_SEGS = 36;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function glowTexture(color) {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.35, `${color}66`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function drawDeviceScreen(ctx, w, h, accent) {
  ctx.fillStyle = '#0d120b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = accent;
  rrect(ctx, 14, 22, 56, 12, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(238,243,226,0.55)';
  [0.82, 0.64, 0.74, 0.5].forEach((k, i) => {
    rrect(ctx, 14, 52 + i * 22, (w - 28) * k, 9, 4.5);
    ctx.fill();
  });
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  rrect(ctx, 14, h - 52, w - 28, 34, 17);
  ctx.stroke();
}

export function createNetwork({ quality }) {
  const group = new THREE.Group();
  group.name = 'network';
  const spin = new THREE.Group();
  spin.rotation.x = 0.32;
  group.add(spin);

  const additive = (color, opacity = 1) =>
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  // --- Çekirdek: yerel model
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0b1d1a,
    emissive: 0x3cbfae,
    emissiveIntensity: 0.4,
    metalness: 0.35,
    roughness: 0.3,
    flatShading: true,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), coreMat);
  spin.add(core);
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.82, 1),
    new THREE.MeshBasicMaterial({ color: 0xcbf53f, wireframe: true, transparent: true, opacity: 0.32, toneMapped: false }),
  );
  spin.add(cage);
  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture('#5fd3c4'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }),
  );
  coreGlow.scale.setScalar(2.5);
  spin.add(coreGlow);

  // --- Denetim halkası: parçalar sırayla yanar (tarama)
  const segGeo = new THREE.BoxGeometry(0.16, 0.05, 0.05);
  const segMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const ring = new THREE.InstancedMesh(segGeo, segMat, RING_SEGS);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < RING_SEGS; i++) {
    const a = (i / RING_SEGS) * Math.PI * 2;
    q.setFromAxisAngle(zAxis, a + Math.PI / 2);
    m.compose(new THREE.Vector3(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0), q, new THREE.Vector3(1, 1, 1));
    ring.setMatrixAt(i, m);
    ring.setColorAt(i, new THREE.Color(0x1d2a18));
  }
  const ringPivot = new THREE.Group();
  ringPivot.rotation.x = Math.PI / 2.4;
  ringPivot.add(ring);
  spin.add(ringPivot);

  // --- Cihazlar
  const shell = new THREE.MeshStandardMaterial({ color: 0x22281e, metalness: 0.8, roughness: 0.3 });
  const devGeo = new RoundedBoxGeometry(0.36, 0.64, 0.05, 4, 0.06);
  const scrGeo = new THREE.PlaneGeometry(0.31, 0.56);
  const dotGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const LIME = new THREE.Color(0xcbf53f);
  const devices = Array.from({ length: DEVICES }, (_, i) => {
    const teacher = i === DEVICES - 1;
    const accent = teacher ? '#8b7bff' : '#5fd3c4';
    const g = new THREE.Group();
    g.add(new THREE.Mesh(devGeo, shell));
    const scrMat = new THREE.MeshBasicMaterial({
      map: canvasTexture(124, 224, (ctx, w, h) => drawDeviceScreen(ctx, w, h, accent)),
      toneMapped: false,
      color: new THREE.Color(0.5, 0.5, 0.5),
    });
    const scr = new THREE.Mesh(scrGeo, scrMat);
    scr.position.z = 0.027;
    g.add(scr);
    const dot = new THREE.Mesh(dotGeo, additive(new THREE.Color(accent)));
    dot.position.set(0, 0.42, 0);
    g.add(dot);
    spin.add(g);
    return { g, scrMat, dot, teacher, accent: new THREE.Color(accent), lit: 0 };
  });

  // --- Bağlantılar (çekirdekten cihaza kavisli ışık çizgileri)
  const links = devices.map((d) => {
    const pos = new Float32Array(LINK_PTS * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: d.teacher ? 0x8b7bff : 0x5fd3c4, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    spin.add(line);
    return { pos, geo, curve: new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()) };
  });

  // --- Veri paketleri: her cihaz için istek (cihaz → çekirdek) ve yanıt (çekirdek → cihaz)
  const packetGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const sparkTex = glowTexture('#ffffff');
  const packets = devices.map((d) => {
    const make = (color) => {
      const mesh = new THREE.Mesh(packetGeo, additive(color));
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: sparkTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }),
      );
      glow.scale.setScalar(0.42);
      mesh.add(glow);
      spin.add(mesh);
      return mesh;
    };
    return { req: make(d.teacher ? new THREE.Color(0x8b7bff) : new THREE.Color(0xeef3e2)), res: make(LIME) };
  });

  // --- Uzak yıldız tozu
  const S = quality.low ? 80 : 160;
  const starPos = new Float32Array(S * 3);
  for (let i = 0; i < S; i++) {
    const r = 3 + Math.random() * 3;
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 4;
    starPos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.03, color: 0xcbf53f, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  group.add(stars);

  const ringColor = new THREE.Color();
  const dim = new THREE.Color(0x1d2a18);
  const devPos = new THREE.Vector3();
  const ctrl = new THREE.Vector3();

  return {
    group,
    update(time, local) {
      const open = easeOut(clamp01(local * 1.7));
      const R = 0.9 + 1.75 * open;

      spin.rotation.y = time * 0.14 + local * 1.1;
      core.rotation.set(time * 0.4, time * 0.55, 0);
      cage.rotation.set(-time * 0.25, time * 0.18, time * 0.1);
      const beat = Math.exp(-((time * 2) % 1) * 4);
      core.scale.setScalar(1 + 0.05 * beat);
      coreMat.emissiveIntensity = 0.32 + 0.22 * beat;
      coreGlow.material.opacity = 0.28 + 0.16 * beat;
      stars.rotation.y = -time * 0.03;

      // Denetim taraması: parlak bir baş ve sönen bir kuyruk halka boyunca döner
      const head = (time * 16) % RING_SEGS;
      for (let i = 0; i < RING_SEGS; i++) {
        const d = (head - i + RING_SEGS) % RING_SEGS;
        const k = d < 9 ? 1 - d / 9 : 0;
        ringColor.copy(dim).lerp(LIME, k);
        ring.setColorAt(i, ringColor);
      }
      ring.instanceColor.needsUpdate = true;
      ringPivot.rotation.z = time * 0.2;

      devices.forEach((d, i) => {
        const a = (i / DEVICES) * Math.PI * 2 + time * 0.1;
        devPos.set(Math.cos(a) * R, Math.sin(a * 2 + time * 0.3) * 0.28 * open + (d.teacher ? 0.35 : 0), Math.sin(a) * R);
        d.g.position.copy(devPos);
        // Ekran (+z) çekirdekten dışarı baksın
        d.g.rotation.set(0, Math.atan2(devPos.x, devPos.z), 0);
        d.g.scale.setScalar((0.55 + 0.45 * open) * 1.3);

        const L = links[i];
        ctrl.copy(devPos).multiplyScalar(0.5);
        ctrl.y += 0.9;
        L.curve.v0.set(0, 0, 0);
        L.curve.v1.copy(ctrl);
        L.curve.v2.copy(devPos);
        for (let j = 0; j < LINK_PTS; j++) {
          L.curve.getPoint(j / (LINK_PTS - 1), devPos);
          L.pos[j * 3] = devPos.x;
          L.pos[j * 3 + 1] = devPos.y;
          L.pos[j * 3 + 2] = devPos.z;
        }
        L.geo.attributes.position.needsUpdate = true;
        L.geo.computeBoundingSphere();

        // Paket döngüsü: 0–0,4 istek yolda, 0,45–0,85 yanıt yolda, sonra cihaz yanar
        const c = (time * 0.42 + i / DEVICES) % 1;
        const P = packets[i];
        P.req.visible = c < 0.4;
        if (P.req.visible) L.curve.getPoint(1 - c / 0.4, P.req.position);
        P.res.visible = c > 0.45 && c < 0.85;
        if (P.res.visible) L.curve.getPoint((c - 0.45) / 0.4, P.res.position);
        if (c >= 0.85 && c < 0.88) d.lit = 1;
        d.lit *= 0.96;
        d.scrMat.color.setScalar(0.62 + 0.3 * d.lit);
        d.dot.material.color.copy(d.accent).lerp(LIME, d.lit);
        d.dot.scale.setScalar(1 + 0.8 * d.lit);
      });
    },
  };
}
