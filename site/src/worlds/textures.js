import * as THREE from 'three';

// Sayfanın yazı tipiyle aynı (main.js yükler); kanvas dokuları yazı tipi hazır olunca çizilir.
export const FONT = '"Archivo Variable", Archivo, system-ui, sans-serif';

export const COLORS = {
  mint: '#86e6da',
  teal: '#1d7a70',
  acid: '#ff5a6e',
  deep: '#04191c',
  paper: '#fbfdfc',
  select: '#4a5bd0',
  red: '#d11a2a',
  yellow: '#f7d51d',
  text: '#eefaf8',
  muted: '#8fb3b2',
};

// Filmdeki geniş harfler: Archivo'nun genişlik ekseni (desteklemeyen tarayıcıda normal genişlik kalır).
export function wideFont(ctx, weight, size) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  if ('fontStretch' in ctx) ctx.fontStretch = 'expanded';
}
export function normalFont(ctx, weight, size) {
  if ('fontStretch' in ctx) ctx.fontStretch = 'normal';
  ctx.font = `${weight} ${size}px ${FONT}`;
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Logo (saydam zeminli PNG) istenen renge boyanmış bir dokuya çevrilir.
export function tintedImageTexture(url, colorA, colorB = colorA, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-in';
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, colorA);
    g.addColorStop(1, colorB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}
