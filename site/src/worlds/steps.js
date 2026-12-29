// Uzay şeridindeki ekranlar ve kaydırmanın hangi ekrana denk geldiği. three.js içermez; sayfa kodu da kullanır.
export const SCREENS = ['bugun', 'konular', 'deneme-kocu', 'tercih', 'odak', 'kure', 'zaman', 'oyunlar'];
// Son %14: kamera geri çekilip bütün şeridi gösterir.
export const END = 0.86;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
export function screenAt(p) {
  return Math.min(SCREENS.length - 1, Math.max(0, Math.round(clamp01(p / END) * SCREENS.length - 0.5)));
}
