import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, tintedImageTexture } from './textures.js';
import { asset, clamp01, easeInOut, lerp, rng, shiftView, smooth, V } from './util.js';
import { fresnelMaterial } from './props.js';
import { END, SCREENS } from './steps.js';

// "Hazırlık bir slayta sığmaz": slayttan taşan kâğıt şerit Dünya'dan uzaya sarmal çizerek yükselir.
// Şeridin yanında uygulamanın gerçek ekranları durur; kamera her birinin önünde yavaşlar.
const N = SCREENS.length;
const TURNS = 1.75;
const TOP = 58;
const RAD = 7.4;
// Her ekranda bir süre durulur, aralarda hızlanılır.
function travel(p) {
  const x = Math.min(N - 1, Math.max(0, clamp01(p / END) * N - 0.5));
  const i = Math.floor(x);
  const f = x - i;
  return (i + smooth(f, 0.24, 0.76)) / (N - 1);
}
const uOf = (k) => 0.07 + k * 0.84;
const angleOf = (u) => u * TURNS * Math.PI * 2 + 0.4;
const point = (u, r = RAD) => V(Math.sin(angleOf(u)) * r, 0.6 + Math.pow(u, 1.12) * TOP, -Math.cos(angleOf(u)) * r);

export function createOrbit({ quality }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 900);

  // Gökyüzü: yerde aydınlık, yükseldikçe uzay
  const skyU = { uAlt: { value: 0 }, uTime: { value: 0 } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 24),
    new THREE.ShaderMaterial({
      uniforms: skyU, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uAlt, uTime; varying vec3 vD;
        float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        void main() {
          vec3 d = normalize(vD);
          float up = clamp(d.y * 0.9 + 0.35, 0.0, 1.0);
          vec3 day = mix(vec3(0.62, 0.86, 0.83), vec3(0.16, 0.50, 0.56), up);
          vec3 space = mix(vec3(0.012, 0.075, 0.095), vec3(0.002, 0.008, 0.014), up);
          vec3 c = mix(day, space, smoothstep(0.05, 0.62, uAlt + up * 0.12));
          vec3 g = d * 170.0; vec3 id = floor(g); float r = h31(id);
          float star = smoothstep(0.42, 0.0, length(fract(g) - 0.5)) * step(0.985, r);
          c += vec3(0.8, 0.95, 1.0) * star * (0.6 + 0.4 * sin(uTime * 2.0 + r * 900.0)) * smoothstep(0.32, 0.8, uAlt) * 1.4;
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  scene.add(sky);

  // Dünya
  const R = 95;
  const tex = new THREE.TextureLoader().load(asset('textures/earth-nasa-2048.jpg'));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, color: 0xffffff, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 }));
  earth.position.y = -R - 1;
  // Türkiye, geri çekilen kameraya bakan yamaca gelsin.
  const lat = 0.68, lon = 0.61, th = angleOf(uOf(1)) + 2.6;
  const cosLat = Math.cos(lat), sinLat = Math.sin(lat);
  const here = V(cosLat * Math.cos(lon), sinLat, -cosLat * Math.sin(lon));
  const north = V(-sinLat * Math.cos(lon), cosLat, sinLat * Math.sin(lon));
  const toCam = V(Math.sin(th), 0, -Math.cos(th));
  const spot = toCam.clone().multiplyScalar(0.2).add(V(0, 0.98, 0)).normalize();
  const away = toCam.clone().multiplyScalar(-1).addScaledVector(spot, toCam.dot(spot)).normalize();
  const local = new THREE.Matrix4().makeBasis(here, north, here.clone().cross(north));
  const target = new THREE.Matrix4().makeBasis(spot, away, spot.clone().cross(away));
  earth.quaternion.setFromRotationMatrix(target.multiply(local.transpose()));
  scene.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 80, 48), fresnelMaterial('#4fb8ff', '#86e6da', 3.2, 1.5, THREE.BackSide));
  atmo.position.copy(earth.position);
  const atmo2 = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 80, 48), fresnelMaterial('#5fd3c4', '#c8fff6', 4.0, 0.9));
  atmo2.position.copy(earth.position);
  scene.add(atmo, atmo2);

  // Şerit: çizgili defter kâğıdı, ortasında filmin kırmızı çizgisi
  const SEG = quality.low ? 260 : 460;
  const pos = [], uv = [], nor = [], idx = [];
  const W = 1.9;
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG;
    const c = point(u);
    const a = angleOf(u);
    const inward = V(-Math.sin(a), 0, Math.cos(a));
    const twist = Math.sin(u * 21) * 0.35 + 0.25;
    const side = V(0, 1, 0).applyAxisAngle(V(Math.cos(a), 0, Math.sin(a)), twist);
    const n = inward.clone().applyAxisAngle(V(Math.cos(a), 0, Math.sin(a)), twist);
    for (const s of [-0.5, 0.5]) {
      const p = c.clone().addScaledVector(side, s * W);
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      uv.push(u * 34, s + 0.5);
    }
    if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  ribbon.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  ribbon.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  ribbon.setIndex(idx);
  const paper = canvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f7fbfa';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c7e3df';
    for (let y = 26; y < h; y += 34) ctx.fillRect(0, y, w, 2);
  });
  paper.wrapS = THREE.RepeatWrapping;
  const strip = new THREE.Mesh(ribbon, new THREE.MeshStandardMaterial({ map: paper, side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffffff, emissiveMap: paper, emissiveIntensity: 0.1 }));
  strip.frustumCulled = false;
  scene.add(strip);
  const lineCurve = new THREE.CatmullRomCurve3(Array.from({ length: 200 }, (_, i) => point(i / 199, RAD - 0.12)));
  const lineGeo = new THREE.TubeGeometry(lineCurve, SEG * 2, 0.055, 8, false);
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.05, 0.09) });
  const line = new THREE.Mesh(lineGeo, lineMat);
  line.frustumCulled = false;
  scene.add(line);
  const headMark = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.35, 0.4) }));
  scene.add(headMark);

  // Telefonlar
  const loader = new THREE.TextureLoader();
  const PW = 1.72, PH = PW * (1688 / 780);
  const body = new RoundedBoxGeometry(PW + 0.13, PH + 0.13, 0.13, 5, 0.06);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0b2a2e, roughness: 0.32, metalness: 0.65 });
  const phones = SCREENS.map((name, i) => {
    const g = new THREE.Group();
    const map = loader.load(asset(`media/arac/${name}.webp`));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    g.add(new THREE.Mesh(body, bodyMat));
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(PW, PH),
      new THREE.ShaderMaterial({
        uniforms: { uMap: { value: map }, uSel: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap; varying vec2 vUv;
          void main() {
            vec2 a = vec2(1.0, ${(1688 / 780).toFixed(4)});
            vec2 q = abs(vUv - 0.5) * a - (0.5 * a - 0.09);
            if (length(max(q, 0.0)) > 0.09) discard;
            gl_FragColor = vec4(texture2D(uMap, vUv).rgb * 0.93, 1.0);
          }`,
      }),
    );
    face.position.z = 0.071;
    g.add(face);
    const u = uOf(i / (N - 1));
    const a = angleOf(u);
    g.position.copy(point(u, RAD - 2.1));
    g.position.y += 0.1;
    g.rotation.y = -a;
    g.userData = { a, y: g.position.y, u };
    scene.add(g);
    // Seçim kutusu: filmdeki PowerPoint tutamakları
    const sel = new THREE.Group();
    const sm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 0.42, 1.5) });
    const hx = PW / 2 + 0.2, hy = PH / 2 + 0.2;
    [[0, hy, hx * 2, 0.022], [0, -hy, hx * 2, 0.022], [hx, 0, 0.022, hy * 2], [-hx, 0, 0.022, hy * 2]].forEach(([x, y, sw, sh]) => {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), sm);
      l.position.set(x, y, 0.08);
      sel.add(l);
    });
    const hm = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 0, 1].forEach((x) => [-1, 0, 1].forEach((y) => {
      if (!x && !y) return;
      const o = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.115), sm);
      const inn = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), hm);
      o.position.set(x * hx, y * hy, 0.085);
      inn.position.set(x * hx, y * hy, 0.09);
      sel.add(o, inn);
    }));
    g.add(sel);
    g.userData.sel = sel;
    return g;
  });
  // Şeridin ucundaki işaret
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: tintedImageTexture(asset('brand/mark.png'), '#86e6da'), transparent: true, depthWrite: false }));
  mark.position.copy(point(1)).setY(point(1).y + 2.8);
  scene.add(mark);

  // Şeritten kopan kâğıt parçaları
  const bits = quality.low ? 90 : 220;
  const bit = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ color: 0xf4fbfa, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x9fd8d1, emissiveIntensity: 0.12 }), bits);
  bit.frustumCulled = false;
  scene.add(bit);
  const r = rng(77);
  const bd = Array.from({ length: bits }, () => ({ u: r(), a: r() * 6.28, d: 4.5 + r() * 9, h: (r() - 0.5) * 9, s: 0.4 + r(), sp: 0.2 + r() * 0.6 }));

  const sun = new THREE.DirectionalLight(0xfff1dd, 3);
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xdaf6f3, 0x2b6a68, 1.5));

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), tmp = V(0, 0, 0), scl = V(1, 1, 1);
  const inPos = V(0, 0, 0), inLook = V(0, 0, 0), outPos = V(0, 0, 0), outLook = V(0, 0, 0);
  return {
    scene,
    camera,
    update({ p, enter, t, pointer, portrait, w, h }) {
      const k = travel(p);
      const u = uOf(k);
      const back = easeInOut(clamp01((p - END - 0.005) / (1 - END - 0.02)));
      const a = angleOf(u);
      const c = point(u);
      const alt = lerp(0.0, 1, Math.pow(k, 0.8));
      skyU.uAlt.value = lerp(alt, 1, back);
      skyU.uTime.value = t;
      // Gündüz göğünün önünde ışık halkası parlamasın, yükseldikçe belirsin
      const halo = smooth(skyU.uAlt.value, 0.18, 0.6);
      atmo.material.uniforms.uStrength.value = 1.5 * halo;
      atmo2.material.uniforms.uStrength.value = 0.9 * halo;
      // Kamera sarmalın ekseninden dışarı bakar; sonda geri çekilip bütün şeridi gösterir.
      const inner = portrait ? -4.6 : -2.1;
      inPos.set(Math.sin(a) * inner, c.y + 0.35 + pointer.y * 0.25 + (1 - enter) * 3, -Math.cos(a) * inner);
      inLook.set(Math.sin(a) * RAD + Math.cos(a) * pointer.x * 0.4, c.y - 0.15, -Math.cos(a) * RAD + Math.sin(a) * pointer.x * 0.4);
      outPos.set(Math.sin(a + 2.6) * (portrait ? 92 : 66), 62 + pointer.y * 2, -Math.cos(a + 2.6) * (portrait ? 92 : 66));
      outLook.set(0, 27, 0);
      camera.position.lerpVectors(inPos, outPos, back);
      tmp.lerpVectors(inLook, outLook, smooth(back, 0, 0.6));
      camera.lookAt(tmp);
      camera.fov = 46;
      shiftView(camera, portrait ? 0 : lerp(0.17, 0.12, back), portrait ? 0.15 : 0, w, h);
      sun.position.copy(camera.position).add(tmp.set(-18, 26, 8));
      sun.target.position.copy(c);

      const uLine = clamp01(lerp(0, u + 0.012, smooth(enter, 0.4, 1)) + back);
      lineGeo.setDrawRange(0, Math.floor(uLine * SEG * 2) * 8 * 6);
      headMark.position.copy(lineCurve.getPoint(clamp01(uLine)));

      phones.forEach((g, i) => {
        const near = 1 - clamp01(Math.abs(k * (N - 1) - i));
        const d = g.userData;
        g.position.y = d.y + Math.sin(t * 0.8 + i) * 0.05;
        g.rotation.y = -d.a + pointer.x * 0.16 * near + (1 - near) * 0.5 * Math.sign(k * (N - 1) - i || 1) * (1 - back);
        g.rotation.x = -pointer.y * 0.08 * near;
        // Geri çekilişte bütün ekranlar kameraya döner
        if (back > 0) g.quaternion.slerp(camera.quaternion, smooth(back, 0.1, 0.8));
        g.scale.setScalar(lerp(0.86, 1, near) * lerp(1, 2.6, back));
        d.sel.visible = near > 0.85 && back < 0.02;
      });
      mark.quaternion.copy(camera.quaternion);
      mark.scale.setScalar(lerp(0.4, 2.1, back));

      bd.forEach((b, i) => {
        const y = c.y + ((b.h + t * b.sp * 0.5 + 4.5) % 9) - 4.5;
        tmp.set(Math.sin(b.a + a) * b.d, y, -Math.cos(b.a + a) * b.d);
        e.set(t * b.sp, t * b.sp * 0.7 + b.a, b.a);
        q.setFromEuler(e);
        scl.setScalar(b.s * (1 - back));
        m.compose(tmp, q, scl);
        bit.setMatrixAt(i, m);
      });
      bit.instanceMatrix.needsUpdate = true;
    },
  };
}
