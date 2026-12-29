import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const asset = (p) => import.meta.env.BASE_URL + p.replace(/^\//, '');
export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, a, b) => clamp01((t - a) / (b - a));
export const smooth = (t, a = 0, b = 1) => {
  const x = ramp(t, a, b);
  return x * x * (3 - 2 * x);
};
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// Her yüklemede aynı dizilim: tohumlu sözde rastgele sayı.
export function rng(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Metin solda (telefonda üstte) dururken nesneyi boş kalan yana kaydırır.
export function shiftView(camera, x, y, w, h) {
  camera.setViewOffset(w, h, -x * w, -y * h, w, h);
}

export const NOISE = /* glsl */ `
  float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float a = 0.5, s = 0.0;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = r * p * 2.03 + 17.3; a *= 0.5; }
    return s;
  }
`;
