import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MEDIA } from '../../site.config.js';
import { createRibbons } from './ribbons.js';
import { createDust, createFloaters } from './atmosphere.js';
import { createLaptop, createPhone } from './devices.js';
import {
  createBars,
  createBeaker,
  createCards,
  createCubes,
  createDNA,
  createGallery,
  createGlobe,
  createOrb,
  createQuestion,
  createScan,
  createVoice,
} from './props.js';
import { resolveModel } from './models.js';
import { createReel } from './reel.js';
import { createNetwork } from './network.js';
import { createOrbits } from './orbits.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const asset = (p) => import.meta.env.BASE_URL + p.replace(/^\//, '');
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// Hafif taşmalı yaylanma: nesne yerine otururken bir an büyüyüp geri gelir.
const backOut = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

// Sinematik son geçiş: kenarlarda renk sapması (kamera hızıyla artar) ve yumuşak vinyet.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uAmount: { value: 0.0015 }, uVignette: { value: 0.28 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uAmount;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec2 d = vUv - 0.5;
      float r = dot(d, d);
      vec2 off = d * uAmount * (0.35 + r * 3.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      col *= 1.0 - uVignette * smoothstep(0.08, 0.62, r * 1.5);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

// Kamera istasyonları. Her bölümün `data-station` değeri buradaki bir anahtardır.
//   center : kameranın baktığı nokta (nesnenin merkezi)
//   cam    : center'a göre kamera konumu (yatay ekran), camP: dikey/telefon ekranı
//   shift  : görüntünün ekranda kaydırılması [x sağa, y aşağı] (ekran oranı). Masaüstünde nesne
//            sağda dururken metin solda kalır; telefonda nesne üstte, metin altta.
//   rib    : arka plandaki ışık şeritlerinin konumu, açısı, yayılımı ve parlaklığı
const STATIONS = {
  hero: { center: V(0.3, 0.8, 0), cam: V(-2.9, 1.5, 8.8), camP: V(-0.4, 1.9, 14.5), shift: [0.23, 0.03], shiftP: [0, 0.24], rib: { x: 1.4, y: -0.3, rot: 0.02, spread: 1, intensity: 1 } },
  screen: { center: V(0, 0, 0), cam: V(0, 0, 3.4), camP: V(0, 0, 9), shift: [0, -0.08], shiftP: [0, -0.07], rib: { x: 0, y: 0.2, rot: 0.28, spread: 1.45, intensity: 0.42 } },
  // Dikey tanıtım: ekranında 90 sn'lik video oynayan büyük telefon, çevresinde yenilik kartları
  reel: { center: V(9, 1.6, -12), cam: V(-1.1, 0.4, 8.6), camP: V(0, 0.5, 15.5), shift: [0.2, 0], shiftP: [0, -0.21], rib: { x: -0.8, y: 0.3, rot: 0.3, spread: 1.15, intensity: 0.7 } },
  cubes: { center: V(-16, 2, -24), cam: V(0, 0.8, 11.8), camP: V(0, 1, 15.5), shift: [0.24, 0], shiftP: [0, -0.21], rib: { x: -1, y: 0.4, rot: 0.32, spread: 1.1, intensity: 0.85 } },
  cards: { center: V(-5, 5, -50), cam: V(-1.2, 0.3, 11), camP: V(-0.4, 0.4, 15.5), shift: [0.21, 0], shiftP: [0, -0.21], rib: { x: 1.4, y: -0.6, rot: -0.22, spread: 1, intensity: 0.85 } },
  beaker: { center: V(10, 1.9, -74), cam: V(-1, 1.2, 10.6), camP: V(-0.3, 1, 15), shift: [0.22, 0], shiftP: [0, -0.2], rib: { x: -0.5, y: 0.6, rot: 0.55, spread: 0.9, intensity: 0.8 } },
  globe: { center: V(0, -3, -100), cam: V(-1.5, 0.6, 11.6), camP: V(-0.4, 0.5, 16), shift: [0.19, 0], shiftP: [0, -0.2], rib: { x: 0.8, y: -0.2, rot: -0.45, spread: 1.2, intensity: 0.75 } },
  voice: { center: V(-12, 0, -126), cam: V(0, 0.3, 9.6), camP: V(0, 0.3, 17), shift: [0.21, 0], shiftP: [0, -0.2], rib: { x: -0.3, y: 0.2, rot: 0.18, spread: 1.1, intensity: 1 } },
  // Soru Asistanı: Yapay zekâ (voice) ile galeri arasında; kâğıt hafifçe sağda, metin solda okunur
  scan: { center: V(2, 2.4, -131), cam: V(-0.9, 0.5, 9.4), camP: V(0, 0.6, 15), shift: [0.21, 0], shiftP: [0, -0.21], rib: { x: 0.9, y: -0.3, rot: -0.2, spread: 1.05, intensity: 0.8 } },
  // 1.78 yenilikleri: Ortak AI istasyonu takımyıldızı (çekirdek, denetim halkası, cihazlar)
  network: { center: V(-9, 1, -147), cam: V(-0.8, 1.6, 9.8), camP: V(0, 1.4, 16.5), shift: [0.21, 0], shiftP: [0, -0.21], rib: { x: 1, y: -0.2, rot: -0.3, spread: 1.1, intensity: 0.85 } },
  gallery: { center: V(16, 3, -137), cam: V(0, 0.3, 6.9), camP: V(0, 0.3, 12.5), shift: [0.21, 0], shiftP: [0, -0.2], rib: { x: -0.6, y: 0.4, rot: 0.25, spread: 1.1, intensity: 0.7 } },
  play: { center: V(-14, 1.6, -186), cam: V(-0.6, 0.8, 9), camP: V(0, 0.8, 15), shift: [0.22, 0], shiftP: [0, -0.22], rib: { x: 0.8, y: -0.4, rot: -0.35, spread: 1, intensity: 0.8 } },
  faq: { center: V(12, 2.2, -232), cam: V(-0.8, 0.5, 8), camP: V(0, 0.5, 12.5), shift: [0.23, 0], shiftP: [0, -0.26], rib: { x: -0.5, y: 0.3, rot: 0.3, spread: 1.2, intensity: 0.85 } },
  drift1: { center: V(-4, 6, -150), cam: V(0, 0, 10), camP: V(0, 0, 10), shift: [0, 0], shiftP: [0, 0], rib: { x: 0.4, y: 0, rot: -0.08, spread: 1.35, intensity: 1.1 } },
  bars: { center: V(8, 0.9, -175), cam: V(-4.3, 4.2, 10.8), camP: V(-3, 4.6, 18), shift: [0.23, 0.04], shiftP: [0, -0.18], rib: { x: 1, y: -0.8, rot: -0.3, spread: 1, intensity: 0.7 } },
  drift2: { center: V(0, 3, -198), cam: V(0, 0, 10), camP: V(0, 0, 10), shift: [0, 0], shiftP: [0, 0], rib: { x: -0.6, y: 0.3, rot: 0.42, spread: 1.3, intensity: 1.05 } },
  drift3: { center: V(-8, 1, -220), cam: V(0, 0, 10), camP: V(0, 0, 10), shift: [0, 0], shiftP: [0, 0], rib: { x: 0.5, y: -0.4, rot: -0.15, spread: 1.2, intensity: 0.95 } },
  orb: { center: V(0, 0, -246), cam: V(0, 0.5, 9.6), camP: V(0, 0.5, 16), shift: [0, -0.19], shiftP: [0, -0.24], rib: { x: 0, y: 0.3, rot: 0.05, spread: 1, intensity: 0.9 } },
};

function detectQuality() {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const params = new URLSearchParams(window.location.search);
  const low = small || coarse || cores <= 4 || params.has('dusuk');
  return { low, bloom: !low && !params.has('bloomsuz') };
}

export async function createStage({ canvas, video, reel: reelVideo = null, reduceMotion, onUnavailable }) {
  const quality = detectQuality();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !quality.low,
    alpha: false,
    powerPreference: quality.low ? 'low-power' : 'high-performance',
  });
  renderer.setClearColor(0x090b07, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  let dpr = Math.min(window.devicePixelRatio || 1, quality.low ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  // Arka plan rengi sahneye verilir: bloom'lu (render hedefli) yolda temizleme rengi ton eşlemeden
  // geçip açılıyordu.
  scene.background = new THREE.Color(0x090b07);
  scene.fog = new THREE.FogExp2(0x090b07, 0.021);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xe9ffd0, 0x0a0c08, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  const limeLight = new THREE.PointLight(0xcbf53f, 9, 16, 2);
  scene.add(limeLight);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 320);
  scene.add(camera);

  // Font yüklenmeden kanvas dokuları çizilirse yedek yazı tipi görünür; kısa süre bekle.
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  }

  // --- Arka plan
  const ribbons = createRibbons({ quality });
  ribbons.group.position.z = -14;
  camera.add(ribbons.group);
  const dust = createDust({ quality });
  scene.add(dust.object);
  const floaters = createFloaters({ quality });
  scene.add(floaters.object);

  // --- Video ekranı
  const texLoader = new THREE.TextureLoader();
  let invalidate = () => {};
  const posterTex = texLoader.load(asset(MEDIA.promoPoster), () => invalidate());
  posterTex.colorSpace = THREE.SRGBColorSpace;
  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  // 0.66: videodaki beyaz yazılar bloom eşiğinin altında kalsın, parlayıp okunmaz olmasın.
  const screenMaterial = new THREE.MeshBasicMaterial({ map: posterTex, toneMapped: false, color: new THREE.Color(0.66, 0.66, 0.66) });
  const useVideo = () => {
    if (screenMaterial.map !== videoTex) {
      screenMaterial.map = videoTex;
      screenMaterial.needsUpdate = true;
    }
  };
  video.addEventListener('playing', useVideo);
  if (!video.paused && video.readyState >= 2) useVideo();

  // --- Dikey tanıtım ekranı (telefon): oynamaya başlayana kadar kapak görseli
  const reelPosterTex = texLoader.load(asset(MEDIA.reelPoster), () => invalidate());
  reelPosterTex.colorSpace = THREE.SRGBColorSpace;
  const reelMaterial = new THREE.MeshBasicMaterial({ map: reelPosterTex, toneMapped: false, color: new THREE.Color(0.7, 0.7, 0.7) });
  if (reelVideo) {
    const reelTex = new THREE.VideoTexture(reelVideo);
    reelTex.colorSpace = THREE.SRGBColorSpace;
    const useReel = () => {
      if (reelMaterial.map !== reelTex) {
        reelMaterial.map = reelTex;
        reelMaterial.needsUpdate = true;
      }
    };
    reelVideo.addEventListener('playing', useReel);
  }
  // Videonun müziği 120 BPM: saniyede iki vuruş. Halkalar ve parçacıklar vuruşta parlar.
  const reelBeat = () => (reelVideo && !reelVideo.paused ? (reelVideo.currentTime * 2) % 1 : null);

  // --- Nesneler (site.config.js > MODELS ile GLB'ye çevrilebilir)
  const [laptop, phone, beaker, dna, orb] = await Promise.all([
    resolveModel('laptop', () => createLaptop({ screenMaterial, reduceMotion }), { screenMaterial }),
    resolveModel('phone', () => createPhone()),
    resolveModel('beaker', () => createBeaker()),
    resolveModel('dna', () => createDNA({ quality })),
    resolveModel('orb', () => createOrb({ markUrl: asset(MEDIA.brandMark) })),
  ]);
  const cubes = createCubes();
  const cards = createCards();
  const globe = createGlobe({ textureUrl: asset(MEDIA.earthTexture), quality });
  const voice = createVoice({ quality });
  const bars = createBars();

  // Uygulamadan kareler: görsellerin listesi HTML'deki data-shot öğelerinden okunur (tek kaynak).
  const shotUrls = Array.from(document.querySelectorAll('[data-shot]')).map((el) => asset(el.dataset.shot));
  const gallery = createGallery({ urls: shotUrls });
  const question = createQuestion();
  const scan = createScan();
  const reel = createReel({ material: reelMaterial, quality, getBeat: reelBeat });
  const network = createNetwork({ quality });

  // Kendin dene: sekmeyle seçilen nesne istasyonda görünür; sürgü ve sürükleme buradan yönetilir.
  const play = { mode: 'ph', value: 0, rotX: 0.15, rotY: 0, velY: 0, dragging: false };
  const playBeaker = createBeaker({ range: 'full' });
  const playGlobe = createGlobe({ textureUrl: asset(MEDIA.earthTexture), quality });
  const playDna = createDNA({ quality });
  const playScan = createScan({ auto: true });
  const playObjs = {
    ocr: { group: playScan.group, update: (t) => playScan.update(t, 1) },
    ph: { group: playBeaker.group, update: (t, _l, dt) => playBeaker.update(t, play.value, dt) },
    globe: {
      group: playGlobe.group,
      update: (t) => {
        playGlobe.update(t * 0.25, play.rotY / 2.4);
        playGlobe.group.rotation.x = play.rotX;
      },
    },
    dna: {
      group: playDna.group,
      update: (t) => {
        playDna.group.rotation.y = play.rotY + t * 0.12;
        playDna.group.rotation.x = play.rotX;
      },
    },
  };

  const holder = (pos, ry = 0) => {
    const g = new THREE.Group();
    g.position.copy(pos);
    g.rotation.y = ry;
    scene.add(g);
    return g;
  };

  const props = [
    { obj: laptop, stations: ['hero', 'screen'], parent: holder(V(0, 0, 0), -0.28) },
    { obj: phone, stations: ['hero'], parent: holder(V(1.85, 1.02, 1.5), -0.5), hideOnPortrait: true },
    { obj: cubes, stations: ['cubes'], parent: holder(STATIONS.cubes.center), local: 'cubes' },
    { obj: cards, stations: ['cards'], parent: holder(STATIONS.cards.center), local: 'cards' },
    { obj: beaker, stations: ['beaker'], parent: holder(STATIONS.beaker.center), local: 'beaker' },
    { obj: globe, stations: ['globe'], parent: holder(STATIONS.globe.center.clone().add(V(1.1, 0, 0))), local: 'globe' },
    { obj: dna, stations: ['globe'], parent: holder(STATIONS.globe.center.clone().add(V(-1.7, 0.3, 0.6))) },
    { obj: voice, stations: ['voice'], parent: holder(STATIONS.voice.center) },
    { obj: scan, stations: ['scan'], parent: holder(STATIONS.scan.center), local: 'scan' },
    { obj: reel, stations: ['reel'], parent: holder(STATIONS.reel.center), local: 'reel' },
    { obj: network, stations: ['network'], parent: holder(STATIONS.network.center), local: 'network' },
    { obj: bars, stations: ['bars'], parent: holder(STATIONS.bars.center.clone().add(V(0, -0.9, 0))), local: 'bars' },
    { obj: orb, stations: ['orb'], parent: holder(STATIONS.orb.center) },
    { obj: gallery, stations: ['gallery'], parent: holder(STATIONS.gallery.center), local: 'gallery', live: true },
    { obj: playObjs.ph, stations: ['play'], parent: holder(STATIONS.play.center), gate: () => play.mode === 'ph', live: true },
    { obj: playObjs.globe, stations: ['play'], parent: holder(STATIONS.play.center), gate: () => play.mode === 'globe', live: true },
    { obj: playObjs.dna, stations: ['play'], parent: holder(STATIONS.play.center), gate: () => play.mode === 'dna', live: true },
    { obj: playObjs.ocr, stations: ['play'], parent: holder(STATIONS.play.center), gate: () => play.mode === 'ocr', live: true },
    { obj: question, stations: ['faq'], parent: holder(STATIONS.faq.center) },
    { obj: createOrbits({ kind: 'hero', quality }), stations: ['hero'], parent: holder(V(0.22, 1.1, -0.85)) },
    { obj: createOrbits({ kind: 'lab', quality }), stations: ['beaker'], parent: holder(STATIONS.beaker.center.clone().add(V(0, 0.12, -0.48))), local: 'beaker' },
    { obj: createOrbits({ kind: 'orb', quality }), stations: ['orb'], parent: holder(STATIONS.orb.center.clone().add(V(0, 0, -0.42))) },
  ];
  props.forEach((p, i) => {
    p.parent.add(p.obj.group);
    p.w = 0;
    p.parent.visible = false;
    p.baseRy = p.parent.rotation.y;
    p.spin = i % 2 ? -1 : 1;
  });
  props[0].w = 1;
  props[1].w = 1;
  dna.group.rotation.z = 0.35;

  // --- Son işlem (bloom)
  let composer = null;
  let bloom = null;
  let grade = null;
  function setupComposer() {
    if (!quality.bloom) {
      composer = null;
      return;
    }
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(scene, camera));
    // Küçük yarıçap: parlama yalnızca en parlak çizgilerin çevresinde kalsın, tüm sahneyi pus gibi kaplamasın.
    bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.75, 0.1, 0.7);
    // En geniş iki mip katmanı ekranın tamamına sönük bir parıltı yayıyordu; kapatıldı.
    bloom.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.7, 0.35, 0.0, 0.0];
    composer.addPass(bloom);
    grade = new ShaderPass(GradeShader);
    composer.addPass(grade);
    composer.addPass(new OutputPass());
  }
  setupComposer();

  // --- Düzen
  let portrait = false;
  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    portrait = w / h < 0.8;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
    }
    const ribScale = Math.min(1, Math.max(0.5, camera.aspect / 1.7));
    ribbons.baseScale = ribScale;
    cubes.setPortrait?.(portrait);
    reel.setPortrait(portrait);
    dna.group.parent.position.copy(STATIONS.globe.center).add(portrait ? V(-0.9, 1.9, -1.6) : V(-1.7, 0.3, 0.6));
    props.forEach((p) => {
      p.hidden = Boolean(p.hideOnPortrait && portrait);
      p.basePos = p.parent.position.clone();
    });
    needsRender = true;
  }

  // --- Kaydırma durumu (scroll.js doldurur)
  let segments = [];
  let firstStation = 'hero';
  let locals = {};

  const pose = { pos: new THREE.Vector3(), look: new THREE.Vector3(), shift: [0, 0], rib: { ...STATIONS.hero.rib } };
  const tmpA = { center: new THREE.Vector3(), cam: new THREE.Vector3(), shift: [0, 0], rib: null };
  const tmpB = { center: new THREE.Vector3(), cam: new THREE.Vector3(), shift: [0, 0], rib: null };
  const n = new THREE.Vector3();

  function stationPose(id, out) {
    const s = STATIONS[id] || STATIONS.hero;
    out.rib = s.rib;
    out.shift = portrait ? s.shiftP : s.shift;
    if (id === 'screen') {
      const scr = laptop.screen;
      if (scr) {
        scr.getWorldPosition(out.center);
        scr.getWorldDirection(n);
      } else {
        props[0].parent.getWorldPosition(out.center).add(V(0, 1.1, 0));
        props[0].parent.getWorldDirection(n);
      }
      const size = laptop.screenSize || { w: 3, h: 1.7 };
      const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dH = size.h / 0.68 / (2 * tanH);
      const dW = size.w / 0.9 / (2 * tanH * camera.aspect);
      out.cam.copy(n).multiplyScalar(Math.max(dH, dW));
      return out;
    }
    out.center.copy(s.center);
    out.cam.copy(portrait ? s.camP : s.cam);
    return out;
  }

  const ctrl = new THREE.Vector3();
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const weights = {};
  let current = { from: 'hero', to: 'hero', p: 0 };

  function computeGoal() {
    let from = firstStation;
    let to = firstStation;
    let p = 0;
    for (const s of segments) {
      const pr = s.st.progress;
      if (pr > 0) {
        from = s.from;
        to = s.to;
        p = pr;
      }
    }
    if (reduceMotion) p = p < 0.5 ? 0 : 1;
    current = { from, to, p };
    const e = easeInOut(p);
    stationPose(from, tmpA);
    stationPose(to, tmpB);
    pA.copy(tmpA.center).add(tmpA.cam);
    pB.copy(tmpB.center).add(tmpB.cam);
    // Yükselen bir yay çizerek uç.
    ctrl.addVectors(pA, pB).multiplyScalar(0.5);
    ctrl.y += Math.min(4, pA.distanceTo(pB) * 0.12);
    const u = 1 - e;
    pose.pos.set(0, 0, 0).addScaledVector(pA, u * u).addScaledVector(ctrl, 2 * u * e).addScaledVector(pB, e * e);
    pose.look.lerpVectors(tmpA.center, tmpB.center, e);
    pose.shift[0] = tmpA.shift[0] + (tmpB.shift[0] - tmpA.shift[0]) * e;
    pose.shift[1] = tmpA.shift[1] + (tmpB.shift[1] - tmpA.shift[1]) * e;
    for (const k of ['x', 'y', 'rot', 'spread', 'intensity']) {
      pose.rib[k] = tmpA.rib[k] + (tmpB.rib[k] - tmpA.rib[k]) * e;
    }
    for (const k in weights) weights[k] = 0;
    weights[from] = (weights[from] || 0) + (1 - e);
    weights[to] = (weights[to] || 0) + e;
  }

  // --- Durum ve döngü
  const cur = { pos: new THREE.Vector3(), look: new THREE.Vector3(), shift: [0, 0], rib: { ...STATIONS.hero.rib } };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let needsRender = true;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let frames = 0;
  let slowFrames = 0;

  layout();
  computeGoal();
  cur.pos.copy(pose.pos);
  cur.look.copy(pose.look);
  cur.shift = [...pose.shift];
  if (!reduceMotion) cur.pos.add(V(1.2, 1.6, 7)); // açılışta kamera uzaktan süzülerek gelir

  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const prevPos = new THREE.Vector3().copy(cur.pos);
  const vel = new THREE.Vector3();
  let flight = 0; // 0: istasyonda duruyor, 1: tam hızla uçuyor
  let roll = 0;
  let fxTime = 0;
  const BASE_FOV = camera.fov;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (quality.low && now - last < 30) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (reduceMotion && !needsRender) return;
    needsRender = false;
    if (!reduceMotion) time += dt;

    computeGoal();
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 4.2);
    cur.pos.lerp(pose.pos, k);
    cur.look.lerp(pose.look, k);
    cur.shift[0] += (pose.shift[0] - cur.shift[0]) * k;
    cur.shift[1] += (pose.shift[1] - cur.shift[1]) * k;
    for (const key in pose.rib) cur.rib[key] += (pose.rib[key] - cur.rib[key]) * k;

    // Uçuş hızı: istasyonlar arası geçişte hız hissi (görüş açısı, yatış, şerit akışı, renk sapması).
    vel.subVectors(cur.pos, prevPos).divideScalar(Math.max(dt, 1e-3));
    prevPos.copy(cur.pos);
    if (!reduceMotion) {
      const target = Math.min(1, vel.length() / 16);
      flight += (target - flight) * (1 - Math.exp(-dt * (target > flight ? 6 : 2.5)));
    }
    fxTime += dt * (1 + flight * 2.4);

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    camera.position.copy(cur.pos);
    camera.lookAt(cur.look);
    if (!reduceMotion) {
      right.setFromMatrixColumn(camera.matrix, 0);
      up.setFromMatrixColumn(camera.matrix, 1);
      camera.position.addScaledVector(right, pointer.x * 0.35).addScaledVector(up, -pointer.y * 0.22);
      camera.lookAt(cur.look);
      // Yana uçarken uçak gibi hafifçe yatar.
      const bank = THREE.MathUtils.clamp(-vel.dot(right) * 0.0045, -0.09, 0.09);
      roll += (bank - roll) * (1 - Math.exp(-dt * 3));
      camera.rotateZ(roll);
      camera.fov = BASE_FOV + flight * 7;
    }
    const W = window.innerWidth;
    const H = window.innerHeight;
    camera.setViewOffset(W, H, -cur.shift[0] * W, -cur.shift[1] * H, W, H);
    if (grade) {
      grade.uniforms.uAmount.value = 0.0012 + flight * 0.009;
      grade.uniforms.uVignette.value = 0.26 + flight * 0.14;
    }

    limeLight.position.copy(cur.look).add(V(-2.5, 2.5, 3.5));

    // Dikey ekranda nesneler yukarı/aşağı kaydırılır; şeritler ise görüntünün ortasında kalsın.
    const ribScale = ribbons.baseScale || 1;
    const rib = { ...cur.rib, scale: ribScale };
    if (portrait) {
      const ribH = 2 * 14 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      rib.x = cur.rib.x * ribScale - cur.shift[0] * ribH * camera.aspect;
      rib.y = cur.rib.y * ribScale + cur.shift[1] * ribH;
    }
    rib.intensity = cur.rib.intensity * (1 + flight * 0.4);
    rib.spread = cur.rib.spread * (1 + flight * 0.35);
    ribbons.update(fxTime, rib, quality.bloom ? 1 : 1.8);
    ribbons.group.rotation.x = pointer.y * 0.04;
    ribbons.group.rotation.y = pointer.x * 0.06;
    dust.update(fxTime, dpr);
    floaters.update(time);

    const kw = reduceMotion ? 1 : 1 - Math.exp(-dt * 5);
    for (const p of props) {
      let target = 0;
      for (const s of p.stations) target += weights[s] || 0;
      target = p.hidden || (p.gate && !p.gate()) ? 0 : Math.min(1, target);
      p.w += (target - p.w) * kw;
      if (Math.abs(target - p.w) < 0.001) p.w = target;
      const visible = p.w > 0.002;
      p.parent.visible = visible;
      if (!visible) continue;
      // Gelişte dönerek aşağıdan yükselir ve yaylanarak yerine oturur.
      const arrive = reduceMotion ? 1 : p.w;
      p.parent.scale.setScalar(0.25 + 0.75 * backOut(arrive));
      p.parent.rotation.y = p.baseRy + (1 - easeOut(arrive)) * 0.9 * p.spin;
      if (p.basePos) p.parent.position.set(p.basePos.x, p.basePos.y - (1 - easeOut(arrive)) * 1.2, p.basePos.z);
      // "live" nesneler (galeri, Kendin dene) hareket azaltmada da kullanıcının girdisini izler.
      const progress = p.local && locals[p.local] ? locals[p.local].progress : 0;
      const local = reduceMotion && !p.live ? 1 : progress;
      p.obj.update(time, local, reduceMotion ? 1 : dt);
    }
    bars.faceCamera(camera);
    reel.faceCamera(camera);
    // Bırakılan küre/DNA bir süre dönmeye devam eder (atalet).
    if (!play.dragging && Math.abs(play.velY) > 1e-4) {
      play.rotY += play.velY;
      play.velY *= Math.exp(-dt * 3);
    }

    if (composer) composer.render();
    else renderer.render(scene, camera);

    // Performans: ilk saniyelerde kare süresi yüksekse bloom'u kapat, sonra çözünürlüğü düşür.
    if (!reduceMotion && frames < 240) {
      frames++;
      if (frames > 40 && dt > 0.026) slowFrames++;
      if (frames === 240 && slowFrames > 90) degrade();
    }
  }

  function degrade() {
    if (quality.bloom) {
      quality.bloom = false;
      setupComposer();
    } else if (dpr > 1) {
      dpr = 1;
      renderer.setPixelRatio(dpr);
    }
    frames = 0;
    slowFrames = 0;
    layout();
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  invalidate = () => {
    needsRender = true;
  };

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
    needsRender = true;
  });
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    onUnavailable?.();
  });

  start();

  return {
    setSegments(list, first) {
      segments = list;
      firstStation = first;
      needsRender = true;
    },
    setLocals(map) {
      locals = map;
      needsRender = true;
    },
    invalidate() {
      needsRender = true;
    },
    // Kendin dene bölümü
    setPlayMode(mode) {
      play.mode = mode;
      needsRender = true;
    },
    setPlayValue(v) {
      play.value = Math.min(1, Math.max(0, v));
      needsRender = true;
    },
    dragPlay(dx, dy) {
      play.dragging = true;
      const d = dx * 0.009;
      play.rotY += d;
      play.velY = reduceMotion ? 0 : d;
      play.rotX = Math.min(0.7, Math.max(-0.5, play.rotX + dy * 0.005));
      needsRender = true;
    },
    releasePlay() {
      play.dragging = false;
    },
    // Sık sorulan sorularda bir soru açılınca soru işareti döner.
    pulseQuestion() {
      if (!reduceMotion) question.pulse();
    },
    // Açılış ekranı kalkarken: kamera uzaktan süzülür, dizüstünün kapağı açılır.
    intro() {
      if (reduceMotion) return;
      computeGoal();
      cur.pos.copy(pose.pos).add(V(1.4, 1.8, 8));
      prevPos.copy(cur.pos);
      if (laptop.restartIntro) laptop.restartIntro();
    },
    get current() {
      return current;
    },
    get quality() {
      return { ...quality, dpr };
    },
    get debug() {
      return { scene, renderer, composer, bloom, ribbons, camera };
    },
    getPH(local) {
      return beaker.getPH ? beaker.getPH(local) : 2 + 5 * local;
    },
  };
}
