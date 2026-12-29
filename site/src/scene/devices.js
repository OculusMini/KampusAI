import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, rrect, COLORS, FONT, MONO, SERIF } from './textures.js';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// Dizüstü bilgisayar: kapağı açılış animasyonuyla açılır, ekranında tanıtım videosu oynar.
export function createLaptop({ screenMaterial, reduceMotion }) {
  const group = new THREE.Group();
  group.name = 'laptop';

  const shell = new THREE.MeshStandardMaterial({ color: 0x2a2e25, metalness: 0.78, roughness: 0.3 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x14170f, metalness: 0.45, roughness: 0.55 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x0b0d08, metalness: 0.25, roughness: 0.65 });
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x050604, metalness: 0.2, roughness: 0.4 });

  const W = 3.3;
  const D = 2.25;
  const T = 0.11;

  const base = new THREE.Mesh(new RoundedBoxGeometry(W, T, D, 4, 0.05), shell);
  base.position.y = T / 2;
  group.add(base);

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.88, D * 0.46), deckMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, T + 0.002, -0.3);
  group.add(deck);

  const cols = 14;
  const rows = 5;
  const kw = (W * 0.84) / cols;
  const kd = (D * 0.42) / rows;
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(kw * 0.8, 0.03, kd * 0.76, 2, 0.008), keyMat, cols * rows);
  const m = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      m.makeTranslation(-W * 0.42 + kw * (c + 0.5), T + 0.016, -0.3 - D * 0.21 + kd * (r + 0.5));
      keys.setMatrixAt(n++, m);
    }
  }
  group.add(keys);

  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.32, D * 0.25),
    new THREE.MeshStandardMaterial({ color: 0x1e2219, metalness: 0.55, roughness: 0.3 }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, T + 0.002, D * 0.3);
  group.add(pad);

  // Kapak bir menteşe grubuna bağlı: rotation.x = +PI/2 kapalı, ~ -0.26 açık.
  const hinge = new THREE.Group();
  hinge.position.set(0, T, -D / 2 + 0.05);
  group.add(hinge);

  const LH = 2.1;
  const LT = 0.07;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W, LH, LT, 4, 0.035), shell);
  lid.position.set(0, LH / 2, -LT / 2);
  hinge.add(lid);

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.07, LH - 0.07), bezelMat);
  bezel.position.set(0, LH / 2, 0.002);
  hinge.add(bezel);

  const SW = 3.02;
  const SH = SW * (9 / 16);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMaterial);
  screen.name = 'Screen';
  screen.position.set(0, LH / 2 + 0.03, 0.004);
  hinge.add(screen);

  // Ekrandan klavyeye düşen hafif ışık.
  const glow = new THREE.PointLight(0xd9f2a0, 0, 4.5, 2);
  glow.position.set(0, LH * 0.45, 0.9);
  hinge.add(glow);

  const OPEN = -0.26;
  const CLOSED = 1.5;
  hinge.rotation.x = reduceMotion ? OPEN : CLOSED;
  const screenColor = screenMaterial.color.clone();
  if (!reduceMotion) screenMaterial.color.setRGB(0, 0, 0);

  let introT = reduceMotion ? 10 : 0;
  return {
    group,
    screen,
    screenSize: { w: SW, h: SH },
    restartIntro() {
      if (reduceMotion) return;
      introT = 0;
      hinge.rotation.x = CLOSED;
      screenMaterial.color.setRGB(0, 0, 0);
    },
    update(_time, _local, dt) {
      if (introT < 10) {
        introT += dt;
        const k = easeOutCubic(clamp01((introT - 0.35) / 1.7));
        hinge.rotation.x = CLOSED + (OPEN - CLOSED) * k;
        const s = clamp01((introT - 1.2) / 0.8);
        screenMaterial.color.copy(screenColor).multiplyScalar(s);
        glow.intensity = 1.6 * s;
      } else {
        glow.intensity = 1.6;
      }
    },
  };
}

function drawPhoneUI(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#10140c');
  g.addColorStop(1, '#070906');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 20px ${MONO}`;
  ctx.fillText('09:41', 34, 50);
  ctx.textAlign = 'right';
  ctx.fillText('KampüsAI', w - 34, 50);
  ctx.textAlign = 'left';

  ctx.fillStyle = COLORS.lime;
  ctx.font = `600 18px ${MONO}`;
  ctx.fillText('● BUGÜN', 34, 128);
  ctx.fillStyle = COLORS.text;
  ctx.font = `600 48px ${FONT}`;
  ctx.fillText('Nereden', 34, 190);
  ctx.font = `italic 400 56px ${SERIF}`;
  ctx.fillText('başlayalım?', 34, 246);

  const items = [
    ['Konu anlatımı', 'Türev · 12 dk'],
    ['Sanal pH deneyi', '7,00 · nötr'],
    ['Hap Kartlar', '8 kart tekrar'],
    ['3B Dünya Küresi', 'Coğrafya'],
  ];
  items.forEach(([t, s], i) => {
    const y = 300 + i * 118;
    rrect(ctx, 28, y, w - 56, 100, 22);
    ctx.fillStyle = i === 1 ? 'rgba(203,245,63,0.14)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = i === 1 ? 'rgba(203,245,63,0.7)' : 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i === 1 ? COLORS.lime : COLORS.text;
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText(t, 56, y + 46);
    ctx.fillStyle = COLORS.muted;
    ctx.font = `500 19px ${MONO}`;
    ctx.fillText(s.toUpperCase(), 56, y + 78);
  });

  rrect(ctx, 28, h - 128, w - 56, 84, 42);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(203,245,63,0.55)';
  ctx.stroke();
  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText('Bir soru sor…', 64, h - 76);
  ctx.beginPath();
  ctx.arc(w - 82, h - 86, 28, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.lime;
  ctx.fill();
}

export function createPhone() {
  const group = new THREE.Group();
  group.name = 'phone';
  const shell = new THREE.MeshStandardMaterial({ color: 0x2a2e25, metalness: 0.8, roughness: 0.28 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.94, 1.95, 0.09, 6, 0.1), shell);
  group.add(body);
  const tex = canvasTexture(480, 1000, drawPhoneUI);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 1.87),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
  );
  screen.position.z = 0.047;
  group.add(screen);
  return {
    group,
    update(time) {
      group.position.y = Math.sin(time * 0.9) * 0.05;
      group.rotation.z = Math.sin(time * 0.6) * 0.015;
    },
  };
}
