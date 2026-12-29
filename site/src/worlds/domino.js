import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, FONT, wideFont } from './textures.js';
import { clamp01, easeInOut, lerp, shiftView, smooth, V } from './util.js';

// Tekrar aralıkları: her küçük taş bir gün. 1, 3, 7, 16 ve 35 günlük aralıkların sonunda büyük tekrar taşı durur.
export const STEPS = [1, 3, 7, 16, 35];
const SMALL = [0.16, 1.25, 0.74];
const BIG = [0.34, 2.7, 1.9];
const SKY = '#f3b48e';

export function createDomino({ quality }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 16, 58);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 300);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(200, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uUp: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uUp; varying vec3 vD;
        void main() {
          vec3 d = normalize(vD);
          float h = max(d.y, 0.0);
          vec3 c = mix(vec3(0.90, 0.455, 0.27), vec3(0.93, 0.66, 0.50), smoothstep(0.0, 0.10, h));
          c = mix(c, vec3(0.33, 0.55, 0.56), smoothstep(0.08, 0.5, h));
          vec3 s = normalize(vec3(0.42, mix(0.015, 0.13, uUp), -1.0));
          float k = max(dot(d, s), 0.0);
          c += vec3(1.0, 0.55, 0.22) * pow(k, 18.0) * 0.5;
          c = mix(c, vec3(2.4, 1.75, 1.05), smoothstep(0.99755, 0.99795, k));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  scene.add(sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: '#e9b597', roughness: 0.85 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  scene.add(new THREE.HemisphereLight(0xffe3cf, 0xb06a4d, 1.5));
  const sun = new THREE.DirectionalLight(0xffc48f, 3.6);
  sun.castShadow = !quality.low;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 70 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  const fill = new THREE.DirectionalLight(0xd8f3f0, 1.5);
  fill.position.set(-8, 7, 14);
  scene.add(sun, sun.target, fill);

  // Taşların dizildiği yol: uzayan bir S
  const curve = new THREE.CatmullRomCurve3([V(-7, 0, 6), V(-1, 0, 4.4), V(5, 0, 0.5), V(2, 0, -6), V(-6, 0, -9), V(-8, 0, -16), V(0, 0, -21), V(9, 0, -23), V(12, 0, -31)]);
  const stones = [];
  let day = 0;
  STEPS.forEach((s, si) => {
    for (let i = 1; i <= s; i++) {
      day++;
      stones.push({ day, big: i === s ? si : -1 });
    }
  });
  stones.unshift({ day: 0, big: -1 });
  const L = curve.getLength();
  // Büyük taşların çevresinde daha çok yer bırakılır.
  const gaps = stones.map((s, i) => (i === 0 ? 0 : s.big >= 0 || stones[i - 1].big >= 0 ? 1.25 : 0.62));
  const sum = gaps.reduce((a, b) => a + b, 0);
  let acc = 0;
  stones.forEach((s, i) => {
    acc += gaps[i];
    s.u = 0.02 + (acc / sum) * 0.95;
    s.gap = ((gaps[i + 1] || 1.25) / sum) * 0.95 * L;
    s.p = curve.getPointAt(s.u);
    const tan = curve.getTangentAt(s.u);
    s.ry = Math.atan2(-tan.z, tan.x);
  });
  const small = stones.filter((s) => s.big < 0);
  const mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(...SMALL, 2, 0.05), new THREE.MeshStandardMaterial({ color: '#fbfdfc', roughness: 0.45 }), small.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);

  const face = (n) => (ctx, w, h) => {
    ctx.fillStyle = '#d11a2a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    wideFont(ctx, 700, n > 9 ? 236 : 290);
    ctx.fillText(String(n), w / 2, h * 0.52);
    ctx.fontStretch = 'normal';
    ctx.font = `600 66px ${FONT}`;
    ctx.fillText('gün sonra', w / 2, h * 0.68);
  };
  const bigGeo = new RoundedBoxGeometry(...BIG, 4, 0.09);
  const red = new THREE.MeshStandardMaterial({ color: '#d11a2a', roughness: 0.42 });
  const bigs = stones.filter((s) => s.big >= 0).map((s) => {
    const pivot = new THREE.Group();
    const body = new THREE.Mesh(bigGeo, red);
    body.castShadow = body.receiveShadow = true;
    body.position.set(-BIG[0] / 2, BIG[1] / 2, 0);
    pivot.add(body);
    const tex = canvasTexture(512, 728, face(STEPS[s.big]));
    [1, -1].forEach((side) => {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(BIG[2] - 0.2, BIG[1] - 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }));
      pl.rotation.y = (side * Math.PI) / 2;
      pl.position.set(-BIG[0] / 2 + side * (BIG[0] / 2 + 0.004), BIG[1] / 2, 0);
      pl.receiveShadow = true;
      pivot.add(pl);
    });
    scene.add(pivot);
    s.node = pivot;
    return s;
  });

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), tmp = V(0, 0, 0), off = V(0, 0, 0), look = V(0, 0, 0);
  const Z = V(0, 0, 1);
  // Kaydırma → gün: her büyük taşın önünde kısa bir duraklama
  const stops = bigs.map((s) => stones.indexOf(s));
  const frontAt = (p) => {
    const x = clamp01((p - 0.06) / 0.86) * STEPS.length;
    const i = Math.min(STEPS.length - 1, Math.floor(x));
    const from = i ? stops[i - 1] : -1;
    return lerp(from, stops[i], easeInOut(clamp01((x - i) / 0.72)));
  };
  return {
    scene,
    camera,
    update({ p, enter, t, pointer, portrait, w, h }) {
      const front = frontAt(p);
      const rest = (s, i) => {
        const next = stones[i + 1];
        const height = s.big >= 0 ? BIG[1] : SMALL[1];
        const nh = next && next.big >= 0;
        const lean = Math.asin(clamp01(s.gap / height)) * (nh ? 1.0 : 1.32);
        return Math.min(1.45, lean);
      };
      let si = 0;
      stones.forEach((s, i) => {
        const k = clamp01((front - i) / 1.7);
        const last = i === stones.length - 1;
        const a = last ? 0 : k * k * (3 - 2 * k) * rest(s, i);
        q.setFromAxisAngle(tmp.set(0, 1, 0), s.ry);
        q2.setFromAxisAngle(Z, -a);
        q.multiply(q2);
        if (s.big >= 0) {
          s.node.position.copy(s.p);
          const glow = last ? smooth(p, 0.9, 1) : 0;
          s.node.quaternion.copy(q);
          s.node.scale.setScalar(1 + glow * 0.06 * (1 + Math.sin(t * 2.4)));
        } else {
          off.set(-SMALL[0] / 2, SMALL[1] / 2, 0).applyQuaternion(q);
          m.compose(tmp.copy(s.p).add(off), q, one);
          mesh.setMatrixAt(si++, m);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;

      const uCam = lerp(stones[0].u, 1, clamp01(front / (stones.length - 1)));
      const f = curve.getPointAt(clamp01(lerp(0.05, 0.97, uCam)));
      const ang = lerp(0.62, -0.12, smooth(p, 0, 1)) + pointer.x * 0.12;
      const dist = portrait ? 13 : 9.6;
      camera.position.set(f.x + Math.sin(ang) * dist, 3.1 + pointer.y * 0.5 + (1 - enter) * 2 + p * 0.8, f.z + Math.cos(ang) * dist);
      look.set(f.x, 1.25, f.z - 1.5);
      camera.lookAt(look);
      camera.fov = portrait ? 46 : 38;
      shiftView(camera, portrait ? 0 : 0.17, portrait ? 0.15 : 0.05, w, h);
      sun.position.set(f.x + 13, 9 + p * 5, f.z - 20);
      sun.target.position.copy(f);
      sky.material.uniforms.uUp.value = p;
      sky.position.copy(camera.position);
    },
  };
}
