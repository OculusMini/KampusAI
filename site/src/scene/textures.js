import * as THREE from 'three';

// Sayfanın yazı tipiyle aynı (main.js yükler); kanvas dokuları yazı tipi hazır olunca çizilir
export const FONT = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';
export const MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';
export const SERIF = '"Instrument Serif", Georgia, serif';

export const COLORS = {
  lime: '#cbf53f',
  ink: '#0c0f04',
  bg: '#0b0e08',
  panel: '#12160d',
  text: '#eef3e2',
  muted: '#8e977f',
  teal: '#5fd3c4',
  acid: '#ff5a6e',
};

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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

// Logo (siyah, saydam zeminli PNG) istenen renge boyanmış bir dokuya çevrilir.
export function tintedImageTexture(url, color, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}
