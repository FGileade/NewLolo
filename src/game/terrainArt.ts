import type { WorldTheme } from './types';

const TILE = 64;
const SOURCE = '/assets/castle-night/terreno-mundos.png';
const ATLAS = {
  earth: 0, earthAlternate: 1, stone: 2, wall: 3, grass: 4, grassAlternate: 5,
  wood: 6, tree: 7, tuft: 8, rock: 9,
} as const;
type Material = keyof typeof ATLAS;

export const TERRAIN_COLORS: Record<WorldTheme, { floor: string; stone: string }> = {
  CASTLE: { floor: '#a08052', stone: '#77706a' },
  GARDENS: { floor: '#829052', stone: '#6c7356' },
  CRYSTAL_CAVERN: { floor: '#687993', stone: '#6b7789' },
  SUN_TEMPLE: { floor: '#bd8b52', stone: '#a47556' },
  SHADOW_TOWER: { floor: '#665671', stone: '#62576d' },
};

const image = new Image();
const ready = new Promise<boolean>(resolve => {
  image.onload = () => resolve(true);
  image.onerror = () => resolve(false);
  image.src = SOURCE;
});
const cache = new Map<string, HTMLCanvasElement>();

export function terrainReady() {
  return ready;
}

export function terrainTile(kind: Material, theme: WorldTheme): HTMLCanvasElement | undefined {
  if (!image.naturalWidth) return undefined;
  const key = kind + ':' + theme;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  ctx.drawImage(image, ATLAS[kind] * TILE, 0, TILE, TILE, 0, 0, TILE, TILE);

  if (kind === 'wall' || kind === 'stone' || kind === 'rock' ||
      ((kind === 'earth' || kind === 'earthAlternate') && theme !== 'CASTLE')) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = theme === 'SHADOW_TOWER' || theme === 'CRYSTAL_CAVERN' ? 0.42 : 0.24;
    ctx.fillStyle = kind === 'wall' || kind === 'rock' ? TERRAIN_COLORS[theme].stone : TERRAIN_COLORS[theme].floor;
    ctx.fillRect(0, 0, TILE, TILE);
  }
  cache.set(key, canvas);
  return canvas;
}

export function floorMaterial(theme: WorldTheme, alternate = false): Material {
  if (theme === 'CASTLE') return alternate ? 'stone' : 'earth';
  if (theme === 'GARDENS') return alternate ? 'grassAlternate' : 'earthAlternate';
  if (theme === 'SUN_TEMPLE') return alternate ? 'earthAlternate' : 'stone';
  return 'stone';
}
