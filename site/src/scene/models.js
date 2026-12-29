import * as THREE from 'three';
import { MODELS } from '../../site.config.js';

// site.config.js > MODELS içinde `url` verilen nesneler GLB/GLTF olarak yüklenir ve
// kodla kurulan (prosedürel) modelin yerine geçer. Yükleme başarısız olursa prosedürel model kalır.

// Prosedürel modellerin yaklaşık en büyük boyutu (sahne birimi); GLB bu boyuta ölçeklenir.
const FIT_SIZE = { laptop: 3.3, phone: 1.95, beaker: 2.9, dna: 4.2, orb: 2.6 };

let loaderPromise = null;
function getLoader() {
  if (!loaderPromise) {
    loaderPromise = import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader());
  }
  return loaderPromise;
}

export async function resolveModel(key, build, { screenMaterial } = {}) {
  const cfg = MODELS[key];
  if (!cfg || !cfg.url) return build();
  try {
    const loader = await getLoader();
    const gltf = await loader.loadAsync(import.meta.env.BASE_URL + cfg.url.replace(/^\//, ''));
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const fit = (FIT_SIZE[key] || 2) / Math.max(size.x, size.y, size.z, 1e-6);
    model.position.sub(center);
    const inner = new THREE.Group();
    inner.add(model);
    inner.scale.setScalar(fit * (cfg.scale ?? 1));
    const group = new THREE.Group();
    group.add(inner);
    if (cfg.position) group.position.fromArray(cfg.position);
    if (cfg.rotation) group.rotation.fromArray(cfg.rotation);

    let screen = null;
    if (screenMaterial && cfg.screenMesh) {
      model.traverse((o) => {
        if (o.isMesh && o.name === cfg.screenMesh) {
          // glTF'de UV'nin v ekseni aşağı bakar; video dokusu (flipY) ters görünmesin diye çevrilir.
          const uv = o.geometry.attributes.uv;
          if (uv) {
            for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
            uv.needsUpdate = true;
          }
          o.material = screenMaterial;
          screen = o;
        }
      });
      if (!screen) console.warn(`[KampüsAI] "${cfg.screenMesh}" adlı ekran ağı ${cfg.url} içinde bulunamadı.`);
    }
    return { group, screen, custom: true, update() {} };
  } catch (err) {
    console.warn(`[KampüsAI] ${key} modeli yüklenemedi (${cfg.url}); yerleşik model kullanılıyor.`, err);
    return build();
  }
}
