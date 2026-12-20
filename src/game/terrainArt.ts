import type { WorldTheme } from './types';

const TILE = 64;
const SOURCE = '/assets/castle-night/terreno-mundos.png';
const TILESET_SOLARPUNK = '/assets/aistudio/Solarpunk_Environment_Pack_a5397999.jpeg';

const ATLAS = {
  earth: 0,
  earthAlternate: 1,
  stone: 2,
  wall: 3,
  grass: 4,
  grassAlternate: 5,
  wood: 6,
  tree: 7,
  tuft: 8,
  rock: 9,
  sand: 1,
  water: 2,
  lilyPad: 8,
} as const;
export type Material = keyof typeof ATLAS;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const TERRAIN_COLORS: Record<WorldTheme, { floor: string; stone: string; wall: string; water: string }> = {
  CASTLE: { floor: '#b89f78', stone: '#7d7b78', wall: '#5e687c', water: '#2b7b96' },
  GARDENS: { floor: '#9c7e56', stone: '#68785c', wall: '#557056', water: '#22969c' },
  CRYSTAL_CAVERN: { floor: '#4f6484', stone: '#5b7090', wall: '#3e516e', water: '#266b96' },
  SUN_TEMPLE: { floor: '#c47948', stone: '#b06d45', wall: '#9f5734', water: '#d15a26' },
  SHADOW_TOWER: { floor: '#4b385e', stone: '#59456b', wall: '#3d284f', water: '#463168' },
};

// Unified pure top-down 8x8 grid regions on the 735x809 Solarpunk Environment Pack.
// Studio background is uniform rgb(229, 234, 227) across all cells; exact bounds verified by pixel scan.
const SOLARPUNK_REGIONS = {
  // Row 2 — Seamless square top-down ground tiles (~60x58 px each, inset 4 px to remove anti-aliased edge)
  grass: { x: 16, y: 232, w: 60, h: 58 },
  cloverGrass: { x: 108, y: 232, w: 60, h: 58 },
  flowerGrass: { x: 198, y: 232, w: 63, h: 58 },
  dirt: { x: 292, y: 233, w: 60, h: 57 },
  sand: { x: 384, y: 233, w: 59, h: 57 },
  gravel: { x: 474, y: 232, w: 62, h: 58 },
  terracottaPaving: { x: 567, y: 232, w: 60, h: 58 },
  stonePaving: { x: 660, y: 232, w: 60, h: 58 },

  // Row 4 — Water & Wooden Bridge Deck
  clearWater: { x: 15, y: 433, w: 62, h: 59 },
  deepWater: { x: 104, y: 434, w: 65, h: 58 },
  // Pure wooden plank deck + side rails isolated from vertical_bridge (zero teal water pixels)
  bridgeDeck: { x: 581, y: 434, w: 31, h: 56 },

  // Row 5 & Row 6 — Isolated pure top-down cutout props
  broadleafTree: { x: 6, y: 521, w: 76, h: 74 },
  slenderTree: { x: 118, y: 521, w: 39, h: 74 },
  ferns: { x: 563, y: 539, w: 66, h: 56 },
  mossyBoulder: { x: 381, y: 646, w: 67, h: 50 },
  rockCluster: { x: 473, y: 649, w: 65, h: 47 },
  lilyPads: { x: 657, y: 646, w: 65, h: 50 },
} as const;

const cache = new Map<string, HTMLCanvasElement>();

interface SheetHandle {
  img: HTMLImageElement;
  promise: Promise<boolean>;
  rasterCanvas: HTMLCanvasElement | null;
  rasterCtx: CanvasRenderingContext2D | null;
}

function loadImage(src: string): SheetHandle {
  const img = new Image();
  const handle: SheetHandle = {
    img,
    promise: Promise.resolve(false),
    rasterCanvas: null,
    rasterCtx: null,
  };
  handle.promise = new Promise<boolean>(resolve => {
    img.onload = () => {
      handle.rasterCanvas = null;
      handle.rasterCtx = null;
      cache.clear();
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = src;
  });
  return handle;
}

const baseSheet = loadImage(SOURCE);
const solarpunkSheet = loadImage(TILESET_SOLARPUNK);
const ready = Promise.all([baseSheet.promise, solarpunkSheet.promise]).then(([a, b]) => a || b);

function getSheetRaster(
  handle: SheetHandle,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (!handle.img.naturalWidth) return null;
  if (!handle.rasterCanvas || !handle.rasterCtx) {
    const canvas = document.createElement('canvas');
    canvas.width = handle.img.naturalWidth;
    canvas.height = handle.img.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(handle.img, 0, 0);
    handle.rasterCanvas = canvas;
    handle.rasterCtx = ctx;
  }
  return { canvas: handle.rasterCanvas, ctx: handle.rasterCtx };
}

/**
 * Extracts a seamless opaque top-down square from the Solarpunk Environment Pack,
 * trimming 4px inside the soft studio edge so adjacent tiles join with zero pale seams.
 */
function extractSurfaceTile(region: Box, insetX = 4, insetY = 4): HTMLCanvasElement | null {
  const raster = getSheetRaster(solarpunkSheet);
  if (!raster) return null;

  const cropX = region.x + insetX;
  const cropY = region.y + insetY;
  const cropW = Math.max(8, region.w - insetX * 2);
  const cropH = Math.max(8, region.h - insetY * 2);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(raster.canvas, cropX, cropY, cropW, cropH, 0, 0, TILE, TILE);
  return canvas;
}

/**
 * Extracts a pure top-down transparent cutout prop from the uniform sage-grey matte
 * rgb(229, 234, 227) using edge-connected flood-fill + anti-alias halo strip.
 */
function extractCutoutProp(
  region: Box,
  options?: { targetW?: number; targetH?: number; fillScale?: number; bottomMargin?: number },
): HTMLCanvasElement | null {
  const raster = getSheetRaster(solarpunkSheet);
  if (!raster) return null;

  const targetW = options?.targetW ?? TILE;
  const targetH = options?.targetH ?? TILE;
  const fillScale = options?.fillScale ?? 0.94;
  const bottomMargin = options?.bottomMargin ?? 2;

  const sx = Math.max(0, Math.floor(region.x));
  const sy = Math.max(0, Math.floor(region.y));
  const sw = Math.min(raster.canvas.width - sx, Math.ceil(region.w));
  const sh = Math.min(raster.canvas.height - sy, Math.ceil(region.h));
  if (sw <= 0 || sh <= 0) return null;

  const imgData = raster.ctx.getImageData(sx, sy, sw, sh);
  const data = imgData.data;

  // Flat studio matte rgb(229, 234, 227) sampled directly from outer corners
  const bgR = 229;
  const bgG = 234;
  const bgB = 227;

  const isStudioBg = (r: number, g: number, b: number) => {
    const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
    return dist < 38 || (r > 214 && g > 218 && b > 210 && Math.max(r, g, b) - Math.min(r, g, b) < 22);
  };

  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const pos = y * sw + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (isStudioBg(data[idx], data[idx + 1], data[idx + 2])) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < sw; x++) {
    trySeed(x, 0);
    trySeed(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    trySeed(0, y);
    trySeed(sw - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const x = pos % sw;
    const y = (pos - x) / sw;
    data[pos * 4 + 3] = 0;

    if (x > 0) trySeed(x - 1, y);
    if (x < sw - 1) trySeed(x + 1, y);
    if (y > 0) trySeed(x, y - 1);
    if (y < sh - 1) trySeed(x, y + 1);
  }

  // Strip 1px pale neutral JPEG anti-alias halo touching transparent exterior
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const pos = y * sw + x;
      const idx = pos * 4;
      if (data[idx + 3] === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const paleHalo = r > 186 && g > 190 && b > 182 && Math.max(r, g, b) - Math.min(r, g, b) < 28;
      if (!paleHalo) continue;
      const touchesBg =
        data[(pos - 1) * 4 + 3] === 0 ||
        data[(pos + 1) * 4 + 3] === 0 ||
        data[(pos - sw) * 4 + 3] === 0 ||
        data[(pos + sw) * 4 + 3] === 0;
      if (touchesBg) data[idx + 3] = 0;
    }
  }

  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;

  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const tmpCtx = tmp.getContext('2d');
  if (!tmpCtx) return null;
  tmpCtx.putImageData(imgData, 0, 0);

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const maxW = targetW * fillScale;
  const maxH = (targetH - bottomMargin) * fillScale;
  const ratio = Math.min(maxW / bw, maxH / bh);
  const drawW = Math.round(bw * ratio);
  const drawH = Math.round(bh * ratio);
  const dx = Math.round((targetW - drawW) / 2);
  const dy = Math.round(targetH - bottomMargin - drawH);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, drawW, drawH);
  return canvas;
}

function buildTilesetMaterial(kind: Material, theme: WorldTheme): HTMLCanvasElement | null {
  switch (kind) {
    // Dedicated Sanctuary Grass (vibrant meadow & clover — never used as normal floor!)
    case 'grass':
      return extractSurfaceTile(SOLARPUNK_REGIONS.grass, 4, 4);
    case 'grassAlternate':
      return extractSurfaceTile(SOLARPUNK_REGIONS.cloverGrass, 4, 4);

    // Dedicated Slow Sand (smooth golden sand — unmistakable vs SUN_TEMPLE terracotta floor!)
    case 'sand':
      return extractSurfaceTile(SOLARPUNK_REGIONS.sand, 4, 4);

    // Crystalline Top-Down Water (clear turquoise for bright worlds, deep teal for cavern/shadow)
    case 'water':
      return extractSurfaceTile(
        theme === 'CRYSTAL_CAVERN' || theme === 'SHADOW_TOWER'
          ? SOLARPUNK_REGIONS.deepWater
          : SOLARPUNK_REGIONS.clearWater,
        4,
        4,
      );

    // Pure Wooden Bridge Deck + Rails (isolated cleanly without water backdrop)
    case 'wood':
      return extractSurfaceTile(SOLARPUNK_REGIONS.bridgeDeck, 0, 2);

    // Pure Top-Down Props (100% same artist & line weight as the ground tiles!)
    case 'tree':
      if (theme === 'GARDENS') {
        return extractCutoutProp(SOLARPUNK_REGIONS.broadleafTree, {
          targetW: 64,
          targetH: 72,
          fillScale: 0.96,
          bottomMargin: 2,
        });
      }
      return extractCutoutProp(SOLARPUNK_REGIONS.slenderTree, {
        targetW: 64,
        targetH: 82,
        fillScale: 0.96,
        bottomMargin: 2,
      });

    case 'rock':
      return extractCutoutProp(
        theme === 'GARDENS' ? SOLARPUNK_REGIONS.mossyBoulder : SOLARPUNK_REGIONS.rockCluster,
        {
          targetW: 64,
          targetH: 64,
          fillScale: 0.94,
          bottomMargin: 3,
        },
      );

    case 'tuft':
      return extractCutoutProp(SOLARPUNK_REGIONS.ferns, {
        targetW: 64,
        targetH: 64,
        fillScale: 0.88,
        bottomMargin: 4,
      });

    case 'lilyPad':
      return extractCutoutProp(SOLARPUNK_REGIONS.lilyPads, {
        targetW: 64,
        targetH: 64,
        fillScale: 0.86,
        bottomMargin: 6,
      });

    // Solid Connected Masonry Walls (unified carved flagstones tinted per world!)
    case 'wall':
      return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);

    // Architectural stone slabs
    case 'stone':
      if (theme === 'CRYSTAL_CAVERN') return extractSurfaceTile(SOLARPUNK_REGIONS.gravel, 4, 4);
      return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);

    // Primary walkable chamber floor (ONE cohesive, unmistakable material per world!)
    case 'earth':
      if (theme === 'CASTLE') return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);
      if (theme === 'GARDENS') return extractSurfaceTile(SOLARPUNK_REGIONS.dirt, 4, 4);
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(SOLARPUNK_REGIONS.terracottaPaving, 4, 4);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);
      return extractSurfaceTile(SOLARPUNK_REGIONS.gravel, 4, 4);

    // Subtle secondary floor variation from the EXACT SAME material family (zero jarring contrast!)
    case 'earthAlternate':
      if (theme === 'CASTLE') return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);
      if (theme === 'GARDENS') return extractSurfaceTile(SOLARPUNK_REGIONS.dirt, 4, 4);
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(SOLARPUNK_REGIONS.terracottaPaving, 4, 4);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(SOLARPUNK_REGIONS.stonePaving, 4, 4);
      return extractSurfaceTile(SOLARPUNK_REGIONS.gravel, 4, 4);
  }
}

export function terrainReady() {
  return ready;
}

export function terrainTile(kind: Material, theme: WorldTheme): HTMLCanvasElement | undefined {
  const key = kind + ':' + theme;
  if (cache.has(key)) return cache.get(key);

  let canvas = buildTilesetMaterial(kind, theme);

  if (!canvas) {
    if (!baseSheet.img.naturalWidth) return undefined;
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = TILE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(baseSheet.img, ATLAS[kind] * TILE, 0, TILE, TILE, 0, 0, TILE, TILE);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  // Cohesive world color grading so every chamber has a distinct mood while keeping crisp art
  const needsWorldTint =
    kind === 'wall' ||
    (kind === 'water' && (theme === 'SHADOW_TOWER' || theme === 'CRYSTAL_CAVERN')) ||
    (kind === 'rock' && theme !== 'GARDENS' && theme !== 'CASTLE') ||
    ((kind === 'earth' || kind === 'earthAlternate' || kind === 'stone') &&
      (theme === 'CASTLE' || theme === 'CRYSTAL_CAVERN' || theme === 'SHADOW_TOWER'));

  if (needsWorldTint) {
    ctx.globalCompositeOperation = 'source-atop';
    const tintColor =
      kind === 'wall'
        ? TERRAIN_COLORS[theme].wall
        : kind === 'water'
          ? TERRAIN_COLORS[theme].water
          : kind === 'rock'
            ? TERRAIN_COLORS[theme].stone
            : TERRAIN_COLORS[theme].floor;
    const alpha =
      kind === 'wall'
        ? theme === 'SHADOW_TOWER'
          ? 0.68
          : theme === 'SUN_TEMPLE'
            ? 0.56
            : theme === 'CRYSTAL_CAVERN'
              ? 0.58
              : 0.50
        : kind === 'water'
          ? theme === 'SHADOW_TOWER'
            ? 0.52
            : 0.24
          : kind === 'rock'
            ? 0.36
            : theme === 'SHADOW_TOWER'
              ? 0.64
              : theme === 'CRYSTAL_CAVERN'
                ? 0.48
                : 0.28; // warm golden courtyard cast on CASTLE stone paving
    ctx.globalAlpha = alpha;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // Subtle organic shade variation for earthAlternate so floors stay natural with zero checkering
  if (kind === 'earthAlternate') {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(20, 14, 10, 0.07)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
  }

  cache.set(key, canvas);
  return canvas;
}

/**
 * Returns primary & alternate walkable floor materials from the SAME cohesive material family
 * per world theme (never mixing mismatched dirt/rock or confusing floor with GRASS/SAND).
 */
export function floorMaterial(theme: WorldTheme, alternate = false): Material {
  if (theme === 'CASTLE') return alternate ? 'earthAlternate' : 'earth';
  if (theme === 'GARDENS') return alternate ? 'earthAlternate' : 'earth';
  if (theme === 'SUN_TEMPLE') return alternate ? 'earthAlternate' : 'earth';
  if (theme === 'SHADOW_TOWER') return alternate ? 'earthAlternate' : 'earth';
  return alternate ? 'earthAlternate' : 'stone';
}
