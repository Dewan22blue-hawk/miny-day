import * as THREE from 'three';

export const BOUQUET_WORD = 'iloveyourima';

export type BouquetThemeId = 'pink' | 'crimson' | 'pearl';

export interface BouquetThemePalette {
  id: BouquetThemeId;
  codeKey: 'pink' | 'red' | 'white';
  label: string;
  shadow: string;
  core: string;
  mid: string;
  outer: string;
  aura: string;
  wrapHi: string;
  wrapLo: string;
  heart: string;
  text: string;
  swatch: string;
}

// Exact velvet-to-sakura palettes calibrated from the reference video
export const BOUQUET_THEMES: Record<BouquetThemeId, BouquetThemePalette> = {
  pink: {
    id: 'pink',
    codeKey: 'pink',
    label: 'Pink',
    shadow: '#8A0038',
    core: '#FF1E70',
    mid: '#FF7EB3',
    outer: '#FFD1E3',
    aura: '#FF2478',
    wrapHi: '#F0DCD6',
    wrapLo: '#C09696',
    heart: '#FF2A78',
    text: '#FFEAE8',
    swatch: '#FF4F93',
  },
  crimson: {
    id: 'crimson',
    codeKey: 'red',
    label: 'Crimson Red',
    shadow: '#4C0412',
    core: '#D20E28',
    mid: '#F43454',
    outer: '#FFA0B6',
    aura: '#DC183E',
    wrapHi: '#ECE8DA',
    wrapLo: '#B4A898',
    heart: '#F0264A',
    text: '#FCDEE2',
    swatch: '#E01E3C',
  },
  pearl: {
    id: 'pearl',
    codeKey: 'white',
    label: 'Pearl White',
    shadow: '#7C727A',
    core: '#E0D2DA',
    mid: '#F0EEF2',
    outer: '#FFFDFC',
    aura: '#E6DADF',
    wrapHi: '#E6DED6',
    wrapLo: '#B2A29C',
    heart: '#F6E0EA',
    text: '#F8F4F6',
    swatch: '#F4EFF2',
  },
};

export const SHARED_BOUQUET_COLORS = {
  ribbonCream: '#FFF3E8',
  ribbonShade: '#B4A096',
  sparkleWarm: '#FFF4F0',
  stemDark: '#2D5A43',
  stemLight: '#4C8C68',
} as const;

export function createGlyphAtlasTexture(): THREE.CanvasTexture {
  const cellSize = 128;
  const count = BOUQUET_WORD.length;
  const canvas = document.createElement('canvas');
  canvas.width = cellSize * count;
  canvas.height = cellSize;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 92px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < count; i++) {
      ctx.fillText(BOUQUET_WORD[i], i * cellSize + cellSize / 2, cellSize / 2 + 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

export function createMinimalGiftTagTexture(recipient = 'for Rima'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 220);

    // Sleek dark obsidian rounded tag with thin silver-cream border (matching reference video)
    const r = 24;
    const x = 14;
    const y = 14;
    const w = 484;
    const h = 192;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = '#08080C';
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#D8CECA';
    ctx.stroke();

    // Inner subtle hairline border
    ctx.strokeStyle = 'rgba(255, 243, 232, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 26, 460, 168);

    // Small circular string eyelet on the left
    ctx.beginPath();
    ctx.arc(64, 110, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#050507';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#E6DCD6';
    ctx.stroke();

    // Clean monospace recipient label
    ctx.fillStyle = '#F5ECE8';
    ctx.font = '500 50px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(recipient, 282, 113);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createRadialAuraTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
