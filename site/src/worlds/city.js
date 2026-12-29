import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, wideFont } from './textures.js';
import { asset, clamp01, damp, easeInOut, easeOut, lerp, rng, shiftView, smooth, V } from './util.js';

// 887 konunun her biri bir kitap: dağınık başlar, kaydırdıkça sınıf ve derse göre kulelere dizilir.
// Konular uygulamanın kendi listesinden gelir (/data/konular.json).
const GROUP = ['#4a5bd0', '#1d7a70', '#f2c51a', '#d11a2a'];
const COLS = 14;
const GX = 2.15;
const GZ = 3.3;
const BOOK = [1.5, 0.27, 0.68];

function label(text, { size = 54, w = 512, h = 96, color = '#0b2427', align = 'center' } = {}) {
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    let s = size;
    do {
      wideFont(ctx, 640, s);
      s -= 2;
    } while (ctx.measureText(text).width > w - 12 && s > 18);
    ctx.fillText(text, align === 'center' ? w / 2 : 6, h / 2);
  });
}

export function createCity({ quality }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bfe0dc');
  scene.fog = new THREE.Fog('#bfe0dc', 48, 120);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 160);

  scene.add(new THREE.HemisphereLight(0xf4fffd, 0x5d918c, 1.15));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
  sun.position.set(-16, 26, 15);
  sun.castShadow = !quality.low;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -14, near: 4, far: 70 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: '#c9e6e2', roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const world = { data: null, mesh: null, items: [], hover: -1 };
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), pos = V(0, 0, 0), scl = V(1, 1, 1), e = new THREE.Euler();
  const white = new THREE.Color('#ffffff'), c = new THREE.Color();
  const labels = new THREE.Group();
  scene.add(labels);

  function build(data) {
    const r = rng(21);
    const heights = new Map();
    const n = data.k.length;
    const mesh = new THREE.InstancedMesh(
      new RoundedBoxGeometry(BOOK[0], BOOK[1], BOOK[2], 2, 0.045),
      new THREE.MeshStandardMaterial({ roughness: 0.62 }),
      n,
    );
    mesh.castShadow = mesh.receiveShadow = !quality.low;
    mesh.frustumCulled = false;
    world.items = data.k.map(([grade, si, path, title], i) => {
      const key = grade * 20 + si;
      const idx = heights.get(key) || 0;
      heights.set(key, idx + 1);
      const layer = Math.floor(idx / 2);
      const side = idx % 2 ? 0.37 : -0.37;
      const cross = layer % 2 === 1;
      const cx = (si - (COLS - 1) / 2) * GX;
      const cz = (grade - 10.5) * GZ;
      const g = data.s[si][2];
      const shade = 0.82 + r() * 0.3;
      c.set(r() < 0.2 ? '#e9f3f1' : GROUP[g]).multiplyScalar(shade);
      mesh.setColorAt(i, c);
      return {
        x: cx + (cross ? side : 0) + (r() - 0.5) * 0.06, y: BOOK[1] / 2 + layer * (BOOK[1] + 0.012), z: cz + (cross ? 0 : side) + (r() - 0.5) * 0.06,
        ry: (cross ? Math.PI / 2 : 0) + (r() - 0.5) * 0.12,
        sx: (r() - 0.5) * 34, sy: 2.5 + r() * 15, sz: (r() - 0.5) * 26 + 2, ax: r() * 6.28, ay: r() * 6.28, az: r() * 6.28, sp: 0.2 + r() * 0.5,
        delay: 0.12 * r() + 0.52 * clamp01(layer / 16) + 0.12 * (si / COLS), lift: 0, base: c.clone(),
        title, subject: data.s[si][1], grade, path: `${grade}/${data.s[si][0]}/${path}`,
      };
    });
    world.mesh = mesh;
    scene.add(mesh);
    data.s.forEach((s, si) => {
      const top = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.4), new THREE.MeshBasicMaterial({ map: label(s[1]), transparent: true, depthWrite: false }));
      top.rotation.x = -Math.PI / 2;
      top.position.set((si - (COLS - 1) / 2) * GX, 0.02, 2.05 * GZ);
      labels.add(top);
    });
    [9, 10, 11, 12].forEach((g) => {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.72), new THREE.MeshBasicMaterial({ map: label(`${g}. sınıf`, { size: 76, h: 116 }), transparent: true, depthWrite: false }));
      l.rotation.x = -Math.PI / 2;
      l.position.set((-(COLS - 1) / 2) * GX - 2.7, 0.02, (g - 10.5) * GZ);
      labels.add(l);
    });
    world.data = data;
  }
  fetch(asset('data/konular.json')).then((res) => res.json()).then(build).catch((err) => console.warn('[KampüsAI] konu listesi okunamadı', err));

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let settled = -1;
  let orbit = 0;
  return {
    scene,
    camera,
    // Ekran noktasındaki konu (yoksa null). Vurguyu da günceller.
    pick(x, y) {
      if (!world.mesh || settled < 0.98) return null;
      ndc.set(x, y);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(world.mesh, false)[0];
      world.hover = hit ? hit.instanceId : -1;
      return hit ? world.items[hit.instanceId] : null;
    },
    unpick() {
      world.hover = -1;
    },
    update({ p, enter, t, dt, pointer, portrait, w, h }) {
      const k = clamp01(smooth(enter, 0.55, 1) * 0.12 + p * 1.45);
      const cp = easeInOut(clamp01(p * 1.15));
      orbit = damp(orbit, pointer.x * 0.14, 3, dt);
      const ang = lerp(-0.62, portrait ? 1.02 : 0.42, cp) + orbit;
      const dist = lerp(portrait ? 44 : 31, portrait ? 60 : 47, cp);
      camera.position.set(Math.sin(ang) * dist, lerp(10, 19, cp) + pointer.y * 0.8, Math.cos(ang) * dist);
      camera.lookAt(0, lerp(4.2, 1.6, cp), 0);
      camera.fov = 34;
      shiftView(camera, portrait ? 0 : 0.16, portrait ? 0.17 : 0.08, w, h);
      labels.children.forEach((l) => { l.material.opacity = smooth(k, 0.55, 0.95); });

      const mesh = world.mesh;
      if (!mesh) return;
      const active = k !== settled || k < 1 || world.items.some((it) => it.lift > 0.001) || world.hover >= 0;
      if (!active) return;
      settled = k;
      world.items.forEach((it, i) => {
        const kk = clamp01((k * 1.0 - it.delay * 0.78) / 0.34);
        const a = easeInOut(kk);
        const fall = kk > 0.86 ? Math.sin((kk - 0.86) / 0.14 * Math.PI) * 0.05 : 0;
        it.lift = damp(it.lift, i === world.hover ? 1 : 0, 12, dt);
        const drift = 1 - a;
        pos.set(
          lerp(it.sx + Math.sin(t * it.sp + it.ax) * 0.9, it.x, a),
          lerp(it.sy + Math.sin(t * it.sp * 1.3 + it.ay) * 0.7, it.y, a) + Math.sin(a * Math.PI) * 2.6 * drift + fall,
          lerp(it.sz, it.z, a) + it.lift * 0.95,
        );
        e.set(it.ax + t * it.sp * 0.6, it.ay + t * it.sp * 0.4, it.az);
        q.setFromEuler(e);
        e.set(0, it.ry, 0);
        q2.setFromEuler(e);
        q.slerp(q2, easeOut(kk));
        scl.setScalar(1 + it.lift * 0.12);
        m.compose(pos, q, scl);
        mesh.setMatrixAt(i, m);
        if (it.lift > 0.001 || it.tint) {
          c.copy(it.base).lerp(white, it.lift * 0.7);
          mesh.setColorAt(i, c);
          it.tint = it.lift > 0.001;
          mesh.instanceColor.needsUpdate = true;
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (k >= 1) mesh.computeBoundingSphere();
    },
  };
}
