import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { asset, clamp01, easeInOut, lerp, rng, shiftView, smooth, V } from './util.js';

// Kapanış: "Bir sonraki slayt senin." Yüzlerce küçük slayt birleşip KampüsAI işaretini kurar.
export function createFinale({ quality }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#86e6da');
  scene.fog = new THREE.Fog('#86e6da', 18, 46);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3aa79b, 2.0));
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.position.set(-6, 9, 9);
  sun.castShadow = !quality.low;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -0.001;
  scene.add(sun);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.ShadowMaterial({ opacity: 0.16 }));
  wall.position.z = -1.6;
  wall.receiveShadow = true;
  scene.add(wall);

  const G = quality.low ? 34 : 46;
  const CELL = 6 / G;
  let mesh = null;
  let items = [];
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = G;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, G, G);
    const d = ctx.getImageData(0, 0, G, G).data;
    const r = rng(41);
    for (let y = 0; y < G; y++)
      for (let x = 0; x < G; x++) {
        if (d[(y * G + x) * 4 + 3] < 110) continue;
        items.push({
          x: (x - G / 2 + 0.5) * CELL, y: (G / 2 - y - 0.5) * CELL,
          sx: (r() - 0.5) * 24, sy: (r() - 0.5) * 15, sz: -8 + r() * 15, a: r() * 6.28, b: r() * 6.28, s: 0.5 + r(), d: r() * 0.35 + (x / G) * 0.25, w: r(),
        });
      }
    mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(CELL * 0.93, CELL * 0.93, CELL * 2.4, 2, CELL * 0.14), new THREE.MeshStandardMaterial({ roughness: 0.4 }), items.length);
    mesh.castShadow = mesh.receiveShadow = !quality.low;
    mesh.frustumCulled = false;
    const c = new THREE.Color();
    items.forEach((it, i) => mesh.setColorAt(i, c.set(it.w < 0.05 ? '#f7d51d' : it.w < 0.09 ? '#d11a2a' : it.w < 0.55 ? '#04333a' : '#0d4a4e')));
    scene.add(mesh);
  };
  img.src = asset('brand/mark.png');

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), pos = V(0, 0, 0), scl = V(1, 1, 1);
  return {
    scene,
    camera,
    update({ p, enter, t, pointer, portrait, w, h }) {
      const k = clamp01(smooth(enter, 0.5, 1) * 0.3 + p * 1.7);
      const mx = pointer.x * 5.5 * (w / h > 1 ? 1 : 0.6) - (portrait ? 0 : 1.8);
      const my = pointer.y * 3.4;
      if (mesh) {
        items.forEach((it, i) => {
          const a = easeInOut(clamp01((k - it.d * 0.6) / 0.6));
          // İmlecin değdiği yerde küpler öne çıkar
          const near = pointer.inside ? Math.exp(-((it.x - mx) ** 2 + (it.y - my) ** 2) * 0.9) * a : 0;
          const wave = Math.sin(t * 1.4 + it.x * 1.1 + it.y * 0.7) * 0.06 * a;
          pos.set(lerp(it.sx + Math.sin(t * 0.3 * it.s + it.a) * 0.8, it.x, a), lerp(it.sy + Math.cos(t * 0.26 * it.s + it.b) * 0.8, it.y, a), lerp(it.sz, 0, a) + wave + near * 0.9);
          e.set(it.a + t * 0.25 * it.s, it.b + t * 0.2 * it.s, 0);
          q.setFromEuler(e).slerp(q2, a);
          scl.set(lerp(2.4 * it.s, 1, a), lerp(1.35 * it.s, 1, a), lerp(0.2, 1, a));
          m.compose(pos, q, scl);
          mesh.setMatrixAt(i, m);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
      const ang = lerp(-0.5, 0.0, k) + pointer.x * 0.14 + Math.sin(t * 0.3) * 0.05;
      const dist = portrait ? 20 : 14.5;
      camera.position.set(Math.sin(ang) * dist, pointer.y * 0.8, Math.cos(ang) * dist);
      camera.lookAt(0, 0, 0);
      camera.fov = 36;
      shiftView(camera, portrait ? 0 : 0.2, portrait ? 0.2 : 0.02, w, h);
    },
  };
}
