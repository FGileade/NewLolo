import type { WorldTheme } from './types';

const TILE = 64;
const SOURCE = '/assets/castle-night/terreno-mundos.png';
const TILESET_TOP_DOWN = '/assets/aistudio/Top-Down_2D_Pixel_Art_Tileset_Collection__1__8d1eb005.jpeg';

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
} as const;
export type Material = keyof typeof ATLAS;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const TERRAIN_COLORS: Record<WorldTheme, { floor: string; stone: string; wall: string }> = {
  CASTLE: { floor: '#a88456', stone: '#7a736d', wall: '#666b78' },
  GARDENS: { floor: '#8f7d58', stone: '#68765b', wall: '#556e54' },
  CRYSTAL_CAVERN: { floor: '#586985', stone: '#64768c', wall: '#485b73' },
  SUN_TEMPLE: { floor: '#c4834b', stone: '#b06d45', wall: '#a85a38' },
  SHADOW_TOWER: { floor: '#594566', stone: '#5e4c6b', wall: '#4d3559' },
};

// Pure top-down orthogonal regions on the 736x736 Top-Down 2D Pixel Art Tileset Collection.
// Exact tile/prop bounds are refined automatically by non-white pixel scanning (zero white seams,
// zero isometric diamond bases).
const TOP_DOWN_REGIONS = {
  // Sanctuary Grass (vibrant emerald, never used as normal floor!)
  grassRich: { x: 6, y: 23, w: 40, h: 42 },
  grassFlower: { x: 83, y: 23, w: 40, h: 42 },

  // Gardens normal walkable paths (warm earthy moss/soil — distinct from emerald safe GRASS!)
  gardenPath: { x: 165, y: 63, w: 40, h: 42 },
  gardenPathAlt: { x: 165, y: 23, w: 40, h: 42 },

  // Sun Temple normal walkable floor (carved sandstone slabs — distinct from smooth dune SAND!)
  templeFloor: { x: 324, y: 63, w: 40, h: 42 },
  templeFloorAlt: { x: 246, y: 63, w: 40, h: 42 },

  // Dedicated Slow Sand (smooth golden desert sand, zero stone joints!)
  desertSand: { x: 246, y: 23, w: 40, h: 42 },

  // Shadow Tower normal walkable floor (unified dark violet stone family)
  shadowFloor: { x: 525, y: 63, w: 40, h: 42 },
  shadowFloorAlt: { x: 486, y: 23, w: 40, h: 42 },

  // Crystal Cavern / Solid Architectural Stone & Walls (unified carved rock slabs, zero fence notches)
  rockSlab: { x: 606, y: 23, w: 40, h: 42 },
  rockCobble: { x: 645, y: 23, w: 40, h: 42 },
  rockWallBlock: { x: 606, y: 63, w: 40, h: 42 },

  // Pure Top-Down Props (clean circular base shadows, zero diamond ground stickers)
  treeLush: { x: 105, y: 325, w: 54, h: 52 },
  treeMeadow: { x: 106, y: 376, w: 52, h: 50 },
  rockBoulder: { x: 215, y: 331, w: 56, h: 48 },
  tuftGrass: { x: 33, y: 672, w: 40, h: 32 },
} as const;

const cache = new Map<string, HTMLCanvasElement>();

function loadImage(src: string): { img: HTMLImageElement; promise: Promise<boolean> } {
  const img = new Image();
  const promise = new Promise<boolean>(resolve => {
    img.onload = () => {
      cache.clear();
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = src;
  });
  return { img, promise };
}

const baseSheet = loadImage(SOURCE);
const topDownSheet = loadImage(TILESET_TOP_DOWN);
const ready = Promise.all([baseSheet.promise, topDownSheet.promise]).then(([a, b]) => a || b);

let rasterCanvas: HTMLCanvasElement | null = null;
let rasterCtx: CanvasRenderingContext2D | null = null;

function getTopDownRaster(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (!topDownSheet.img.naturalWidth) return null;
  if (!rasterCanvas || !rasterCtx) {
    rasterCanvas = document.createElement('canvas');
    rasterCanvas.width = topDownSheet.img.naturalWidth;
    rasterCanvas.height = topDownSheet.img.naturalHeight;
    rasterCtx = rasterCanvas.getContext('2d', { willReadFrequently: true });
    if (rasterCtx) rasterCtx.drawImage(topDownSheet.img, 0, 0);
  }
  return rasterCtx ? { canvas: rasterCanvas, ctx: rasterCtx } : null;
}

function isNearWhite(r: number, g: number, b: number, threshold = 224): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > threshold && g > threshold && b > threshold && (max - min) < 28;
}

function scanNonWhiteBounds(ctx: CanvasRenderingContext2D, region: Box): Box | null {
  const sx = Math.max(0, Math.floor(region.x));
  const sy = Math.max(0, Math.floor(region.y));
  const sw = Math.min(ctx.canvas.width - sx, Math.ceil(region.w));
  const sh = Math.min(ctx.canvas.height - sy, Math.ceil(region.h));
  if (sw <= 0 || sh <= 0) return null;

  const { data } = ctx.getImageData(sx, sy, sw, sh);
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 4;
      if (!isNearWhite(data[idx], data[idx + 1], data[idx + 2])) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return {
    x: sx + minX,
    y: sy + minY,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
  };
}

/**
 * Extracts a seamless opaque top-down terrain square, trimming white gutters,
 * outer dark box borders, and bottom 3D block skirts so adjacent tiles blend cleanly.
 */
function extractSurfaceTile(
  region: Box,
  insetTop = 3,
  insetSides = 3,
  insetBottom = 7,
): HTMLCanvasElement | null {
  const raster = getTopDownRaster();
  if (!raster) return null;

  const bounds = scanNonWhiteBounds(raster.ctx, region);
  if (!bounds) return null;

  const cropX = bounds.x + insetSides;
  const cropY = bounds.y + insetTop;
  const cropW = Math.max(8, bounds.w - insetSides * 2);
  const cropH = Math.max(8, bounds.h - insetTop - insetBottom);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(raster.canvas, cropX, cropY, cropW, cropH, 0, 0, TILE, TILE);
  return canvas;
}

/**
 * Extracts a pure top-down transparent cutout prop (tree, boulder, grass tuft)
 * using edge-connected white flood-fill + anti-alias halo removal, anchored cleanly
 * at the bottom edge with zero isometric diamond base.
 */
function extractCutoutProp(
  region: Box,
  options?: { targetW?: number; targetH?: number; fillScale?: number; bottomMargin?: number },
): HTMLCanvasElement | null {
  const raster = getTopDownRaster();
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
  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const pos = y * sw + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (isNearWhite(data[idx], data[idx + 1], data[idx + 2])) {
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

  // Strip pale JPEG halo pixels adjacent to transparent background
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const pos = y * sw + x;
      const idx = pos * 4;
      if (data[idx + 3] === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const brightNeutral = r > 184 && g > 184 && b > 184 && (Math.max(r, g, b) - Math.min(r, g, b)) < 36;
      if (!brightNeutral) continue;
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
    // Dedicated Sanctuary Grass (never confused with normal floor in any world)
    case 'grass':
      return extractSurfaceTile(TOP_DOWN_REGIONS.grassRich, 3, 3, 7);
    case 'grassAlternate':
      return extractSurfaceTile(TOP_DOWN_REGIONS.grassFlower, 3, 3, 7);

    // Dedicated Slow Sand (smooth golden dunes, never confused with SUN_TEMPLE stone floor)
    case 'sand':
      return extractSurfaceTile(TOP_DOWN_REGIONS.desertSand, 3, 3, 7);

    // Pure Top-Down Props (zero isometric diamond ground bases)
    case 'tree':
      return extractCutoutProp(
        theme === 'GARDENS' ? TOP_DOWN_REGIONS.treeLush : TOP_DOWN_REGIONS.treeMeadow,
        { targetW: 64, targetH: 72, fillScale: 0.96, bottomMargin: 2 },
      );
    case 'rock':
      return extractCutoutProp(TOP_DOWN_REGIONS.rockBoulder, {
        targetW: 64,
        targetH: 64,
        fillScale: 0.92,
        bottomMargin: 3,
      });
    case 'tuft':
      return extractCutoutProp(TOP_DOWN_REGIONS.tuftGrass, {
        targetW: 64,
        targetH: 64,
        fillScale: 0.88,
        bottomMargin: 4,
      });

    // Solid Connected Masonry Walls (solid stone block texture — never a notched fence)
    case 'wall':
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(TOP_DOWN_REGIONS.templeFloor, 3, 3, 7);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(TOP_DOWN_REGIONS.shadowFloorAlt, 3, 3, 7);
      return extractSurfaceTile(TOP_DOWN_REGIONS.rockWallBlock, 3, 3, 7);

    // Architectural stone slabs (wall caps & stone floors)
    case 'stone':
      if (theme === 'CASTLE') return null; // Keep warm castle flagstone from terreno-mundos.png so it matches CASTLE earth!
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(TOP_DOWN_REGIONS.templeFloor, 3, 3, 7);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(TOP_DOWN_REGIONS.shadowFloorAlt, 3, 3, 7);
      if (theme === 'CRYSTAL_CAVERN') return extractSurfaceTile(TOP_DOWN_REGIONS.rockSlab, 3, 3, 7);
      return extractSurfaceTile(TOP_DOWN_REGIONS.rockSlab, 3, 3, 7);

    // Primary walkable chamber floor (each world uses ONE cohesive material family!)
    case 'earth':
      if (theme === 'CASTLE') return null; // Warm castle courtyard sandstone from terreno-mundos.png
      if (theme === 'GARDENS') return extractSurfaceTile(TOP_DOWN_REGIONS.gardenPath, 3, 3, 7);
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(TOP_DOWN_REGIONS.templeFloor, 3, 3, 7);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(TOP_DOWN_REGIONS.shadowFloor, 3, 3, 7);
      return extractSurfaceTile(TOP_DOWN_REGIONS.rockSlab, 3, 3, 7);

    // Subtle secondary floor variation from the EXACT SAME material family (zero jarring contrast!)
    case 'earthAlternate':
      if (theme === 'CASTLE') return null; // Matching warm courtyard variation from terreno-mundos.png
      if (theme === 'GARDENS') return extractSurfaceTile(TOP_DOWN_REGIONS.gardenPathAlt, 3, 3, 7);
      if (theme === 'SUN_TEMPLE') return extractSurfaceTile(TOP_DOWN_REGIONS.templeFloorAlt, 3, 3, 7);
      if (theme === 'SHADOW_TOWER') return extractSurfaceTile(TOP_DOWN_REGIONS.shadowFloorAlt, 3, 3, 7);
      return extractSurfaceTile(TOP_DOWN_REGIONS.rockCobble, 3, 3, 7);

    case 'wood':
      return null; // Keep crisp wooden bridge planks from terreno-mundos.png
  }
}

export function terrainReady() {
  return ready;
}

export function terrainTile(kind: Material, theme: WorldTheme): HTMLCanvasElement | undefined {
  const key = kind + ':' + theme;
  if (cache.has(key)) return cache.get(key);

  let canvas = buildTilesetMaterial(kind, theme);
  const fromNewTileset = Boolean(canvas);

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

  // Cohesive theme color grading so walls, rocks, and floors harmonize per chamber
  const needsTint =
    kind === 'wall' ||
    kind === 'rock' ||
    (kind === 'stone' && theme !== 'CASTLE' && theme !== 'SUN_TEMPLE' && theme !== 'SHADOW_TOWER') ||
    ((kind === 'earth' || kind === 'earthAlternate') && theme === 'CRYSTAL_CAVERN');

  if (needsTint) {
    ctx.globalCompositeOperation = 'source-atop';
    const tintColor =
      kind === 'wall'
        ? TERRAIN_COLORS[theme].wall
        : kind === 'rock'
          ? TERRAIN_COLORS[theme].stone
          : TERRAIN_COLORS[theme].floor;
    const alpha =
      kind === 'wall'
        ? theme === 'CASTLE' ? 0.34 : 0.42
        : theme === 'CRYSTAL_CAVERN' || theme === 'SHADOW_TOWER'
          ? 0.36
          : 0.22;
    ctx.globalAlpha = fromNewTileset ? alpha : alpha * 1.15;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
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
