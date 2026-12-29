import * as THREE from 'three';
import { createBeaker, createDNA, createGlobe, createScan } from './props.js';
import { asset, damp, easeOut, lerp, shiftView, smooth } from './util.js';

// Kendin dene: pH beheri, Dünya küresi, DNA ve Soru Asistanı kâğıdı aynı masada yer değiştirir.
export function createPlay({ quality }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const bgU = { uC: { value: new THREE.Color('#0f5a55') } };
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: bgU, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC; varying vec3 vD; void main() { vec3 d = normalize(vD); float g = pow(max(0.0, 1.0 - length(d.xy - vec2(0.0, 0.03)) * 1.35), 1.4) * step(d.z, 0.0); gl_FragColor = vec4(mix(vec3(0.003, 0.020, 0.024), uC, g * 0.75), 1.0); }',
    }),
  ));
  scene.add(new THREE.HemisphereLight(0xd6fbf6, 0x0a3a3a, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(5, 6, 6);
  const rim = new THREE.DirectionalLight(0x86e6da, 2.2);
  rim.position.set(-6, 2, -4);
  scene.add(key, rim);

  // Işıklı kaide
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.16, 96), new THREE.MeshStandardMaterial({ color: 0x0b3134, roughness: 0.35, metalness: 0.5 }));
  disc.position.y = -2.05;
  const edge = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.016, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.9, 1.7) }));
  edge.rotation.x = Math.PI / 2;
  edge.position.y = -1.965;
  scene.add(disc, edge);

  const items = {
    ph: { ...createBeaker({ range: 'full' }), scale: 1.05, y: -0.42, tint: '#0f5a55' },
    globe: { ...createGlobe({ textureUrl: asset('textures/earth-nasa-2048.jpg'), quality }), scale: 0.98, y: 0.1, tint: '#123f78' },
    dna: { ...createDNA({ quality }), scale: 1.02, y: 0.15, tint: '#175a40' },
    ocr: { ...createScan({ auto: true }), scale: 1.02, y: 0.05, tint: '#3a3f8c' },
  };
  Object.values(items).forEach((it) => {
    it.holder = new THREE.Group();
    it.spin = new THREE.Group();
    it.spin.add(it.group);
    it.holder.add(it.spin);
    it.k = 0;
    scene.add(it.holder);
  });
  items.ph.k = 1;
  let mode = 'ph', value = 0, shown = 0;
  let ry = 0, rx = 0, vy = 0, vx = 0, dragging = false;
  const tint = new THREE.Color();

  return {
    scene,
    camera,
    setPlayMode(next) {
      if (next === mode) return;
      mode = next;
      ry = rx = vx = vy = 0;
    },
    setPlayValue(v) {
      value = v;
    },
    dragPlay(dx, dy) {
      dragging = true;
      vy = dx * 0.009;
      vx = dy * 0.006;
      ry += vy;
      rx = Math.max(-0.7, Math.min(0.7, rx + vx));
    },
    releasePlay() {
      dragging = false;
    },
    update({ enter, t, dt, pointer, portrait, w, h }) {
      if (!dragging) {
        ry += vy;
        vy *= Math.exp(-2.6 * dt);
        rx = damp(rx, 0, 1.8, dt);
      }
      shown = damp(shown, value, 7, dt);
      bgU.uC.value.lerp(tint.set(items[mode].tint), 1 - Math.exp(-3 * dt));
      Object.entries(items).forEach(([name, it]) => {
        it.k = damp(it.k, name === mode ? 1 : 0, name === mode ? 5 : 9, dt);
        it.holder.visible = it.k > 0.01;
        if (!it.holder.visible) return;
        const s = easeOut(it.k) * lerp(0.7, 1, smooth(enter, 0.3, 1));
        it.holder.scale.setScalar(it.scale * s);
        it.holder.position.set(0, it.y - (1 - it.k) * 1.1, 0);
        it.spin.rotation.set(rx + pointer.y * -0.06, ry + pointer.x * 0.14 + (1 - it.k) * 2.4, 0);
        it.update(t, name === 'ph' ? shown : 0.5);
      });
      camera.position.set(0, 0.9 + pointer.y * 0.2, portrait ? 15 : 11);
      camera.lookAt(0, -0.05, 0);
      camera.fov = 36;
      shiftView(camera, portrait ? 0 : 0.18, portrait ? 0.23 : 0, w, h);
    },
  };
}
