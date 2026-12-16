import type { Direction } from './types';

export type HeroSkin = 'BLUE_HERO' | 'GREEN_NINJA';

export type SpriteKey =
  // Heroes & NPCs
  | 'HERO_BLUE'
  | `HERO_BLUE_FRAME_${number}`
  | 'HERO_NINJA'
  | `HERO_NINJA_FRAME_${number}`
  | 'PRINCESS_LALA'
  // Collectibles & Puzzle Objects
  | 'HEART_FULL'
  | 'HEART_HALF'
  | 'HEART_EMPTY'
  | 'CHEST_CLOSED'
  | 'CHEST_OPEN'
  | 'JEWEL_BLUE'
  | 'CRATE_BLOCK'
  | 'LOCK_BLOCK'
  | 'DOOR_CAVE'
  | 'RAFT_BOAT'
  | 'SHURIKEN'
  | 'POTION_BLUE'
  // Enemies
  | 'SNAKEY'
  | 'GOLG_DRAGON'
  | 'GOLG_FIRE'
  | 'MEDUSA_EYE'
  | `M1_MEDUSA_FRAME_${number}`
  | `M1_MEDUSA_HALO_${number}`
  | 'DON_MEDUSA'
  | `DON_MEDUSA_FRAME_${number}`
  | `DON_MEDUSA_HALO_${number}`
  | `SNAKEY_FRAME_${number}`
  | 'SNAKEY_OVO'
  | 'FOLHAGEM_ARVORE'
  | 'FOLHAGEM_TUFO'
  | 'SKULL'
  | 'ALMA'
  | 'ROCKY'
  | 'LEEPER'
  | 'EGG_SPIRIT'
  | 'POWER_HAMMER'
  // Environment Props
  | 'TREE_LUSH'
  | 'BUSH_GREEN'
  | 'CRYSTAL_PURPLE'
  | 'CRYSTAL_RED'
  | 'BOULDER_STONE'
  | 'BOULDER_CLAY'
  | 'BOULDER_DARK'
  | 'STATUE_TOAD'
  | 'MONOLITH'
  | 'TORCH_SCROLL'
  | 'FLOWER_WHITE'
  | 'FLOWER_RED'
  | 'SUNFLOWER'
  | 'FLOOR_STONE'
  | 'FLOOR_GARDEN'
  | 'GRASS_PLAIN'
  | 'GRASS_FLOWERS'
  | 'WALL_STONE'
  | 'CASTLE_FLOOR_A'
  | 'CASTLE_FLOOR_B'
  | 'CASTLE_FLOOR_C'
  | 'CASTLE_FLOOR_D'
  | 'CASTLE_WALL'
  | 'CASTLE_WALL_MOSS'
  | 'CASTLE_BLOCK'
  | 'CASTLE_CHEST_CLOSED'
  | 'CASTLE_CHEST_OPEN'
  | 'CASTLE_GATE_CLOSED'
  | 'CASTLE_GATE_OPEN'
  | 'CASTLE_TORCH'
  | 'CASTLE_BANNER';

const PACK_PATH = '/assets/pixel-art-top-down';
const SHEETS = {
  donMedusa: '/assets/castle-night/don-medusa-atlas.png',
  donMedusaHalo: '/assets/castle-night/don-medusa-halo.png',
  snakey: '/assets/castle-night/snakey-atlas.png',
  snakeyEgg: '/assets/castle-night/snakey-ovo.png',
  foliage: '/assets/castle-night/folhagem-atlas.png',
  castle: '/assets/castle-night/tiles.png',
  medusa: '/assets/castle-night/medusa-m1-atlas.png',
  medusaHalo: '/assets/castle-night/medusa-m1-halo.png',
  legacy1: '/assets/aistudio/preview-part-1_27c91dfd.png',
  legacy2: '/assets/aistudio/preview-part-2_07e6561b.png',
  player: `${PACK_PATH}/player.png`,
  heroiAzul: `${PACK_PATH}/heroi-azul-40.png`,
  heroiVerde: `${PACK_PATH}/heroi-verde-40.png`,
  props: `${PACK_PATH}/props.png`,
  plants: `${PACK_PATH}/plants.png`,
  grass: `${PACK_PATH}/grass.png`,
  stone: `${PACK_PATH}/stone.png`,
  wall: `${PACK_PATH}/wall.png`,
};

type Sheet = keyof typeof SHEETS;

interface SpriteRect {
  sheet: Sheet;
  tint?: readonly [number, number, number];
  x: number;
  y: number;
  w: number;
  h: number;
}

const PINK = [242, 132, 181] as const;

const HERO_DIRECTIONS: Record<Direction, number> = { DOWN: 0, UP: 1, RIGHT: 2, LEFT: 3 };
const HERO_FRAMES: Partial<Record<SpriteKey, SpriteRect>> = {};
for (let frame = 0; frame < 32; frame++) {
  const rect = { x: (frame % 8) * 40, y: Math.floor(frame / 8) * 40, w: 40, h: 40 };
  HERO_FRAMES[`HERO_BLUE_FRAME_${frame}`] = { ...rect, sheet: 'heroiAzul' };
  HERO_FRAMES[`HERO_NINJA_FRAME_${frame}`] = { ...rect, sheet: 'heroiVerde' };
}

function heroBounds(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = ctx.getImageData(0, 0, width, height);
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return bottom < top ? null : { top, bottom };
}

function alignHeroFrame(ctx: CanvasRenderingContext2D, scale: number) {
  const { width, height } = ctx.canvas;
  const bounds = heroBounds(ctx, width, height);
  if (!bounds) return;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const copyCtx = copy.getContext('2d');
  if (!copyCtx) return;
  copyCtx.drawImage(ctx.canvas, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;
  const srcHeight = bounds.bottom - bounds.top + 1;
  const bodyHeight = Math.round(srcHeight * scale);
  const scaledWidth = Math.round(width * scale);
  const targetY = Math.max(1, 37 - bodyHeight);
  ctx.drawImage(copy, 0, bounds.top, width, srcHeight,
    Math.round((width - scaledWidth) / 2), targetY, scaledWidth, bodyHeight);
}

// Add a one-pixel outline before scaling so it stays crisp at any viewport size.
function finishHeroSprite(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const image = ctx.getImageData(0, 0, width, height);
  const original = new Uint8ClampedArray(image.data);
  const alpha = (x: number, y: number) =>
    x >= 0 && x < width && y >= 0 && y < height ? original[(y * width + x) * 4 + 3] : 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      const left = alpha(x - 1, y);
      const right = alpha(x + 1, y);
      const above = alpha(x, y - 1);
      const below = alpha(x, y + 1);
      if (!original[i + 3] && Math.max(left, right, above, below) >= 128) {
        image.data.set([15, 19, 30, 255], i);
      } else if (y < height * 0.55 && original[i + 3] >= 128 && !above && (left || right) && below) {
        // Lift only the upper edge, keeping each hero's palette and silhouette.
        for (let c = 0; c < 3; c++) {
          image.data[i + c] += Math.round((214 - original[i + c]) * 0.32);
        }
      }
    }
  }
  ctx.putImageData(image, 0, 0);
}

const shadedCastleItems = new Set<string>([
  'CASTLE_BLOCK', 'CASTLE_CHEST_CLOSED', 'CASTLE_CHEST_OPEN', 'HEART_FULL',
]);

function shadeCastleItem(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Shade only opaque pixels so the atlas cutouts stay transparent.
  const light = ctx.createLinearGradient(0, 0, width * 0.35, height);
  light.addColorStop(0, 'rgba(255, 235, 191, 0.27)');
  light.addColorStop(0.36, 'rgba(255, 235, 191, 0)');
  light.addColorStop(0.62, 'rgba(17, 25, 44, 0)');
  light.addColorStop(1, 'rgba(17, 25, 44, 0.38)');
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

const CASTLE_SPRITES = [
  'CASTLE_FLOOR_A', 'CASTLE_FLOOR_B', 'CASTLE_FLOOR_C', 'CASTLE_FLOOR_D',
  'CASTLE_WALL', 'CASTLE_WALL_MOSS', 'CASTLE_BLOCK', 'CASTLE_CHEST_CLOSED',
  'CASTLE_CHEST_OPEN', 'CASTLE_GATE_CLOSED', 'CASTLE_GATE_OPEN', 'CASTLE_TORCH',
  'HEART_FULL', 'CASTLE_BANNER',
] as const;
const CASTLE_RECTS = Object.fromEntries(CASTLE_SPRITES.map((key, i) => [
  key, { sheet: 'castle', x: i % 7 * 48, y: Math.floor(i / 7) * 48, w: 48, h: 48 },
])) as Record<typeof CASTLE_SPRITES[number], SpriteRect>;

const MEDUSA_FRAMES: Partial<Record<SpriteKey, SpriteRect>> = {};
for (let column = 0; column < 4; column++) {
  const rect = { x: column * 48, y: 0, w: 48, h: 48 };
  MEDUSA_FRAMES[`M1_MEDUSA_FRAME_${column}`] = { ...rect, sheet: 'medusa' };
  MEDUSA_FRAMES[`M1_MEDUSA_FRAME_${column + 4}`] = { ...rect, y: 48, sheet: 'medusa' };
  MEDUSA_FRAMES[`M1_MEDUSA_HALO_${column}`] = { ...rect, sheet: 'medusaHalo' };
}

const NEW_ENEMY_FRAMES: Partial<Record<SpriteKey, SpriteRect>> = {};
for (let frame = 0; frame < 20; frame++) {
  const rect = { x: (frame % 4) * 48, y: Math.floor(frame / 4) * 48, w: 48, h: 48 };
  NEW_ENEMY_FRAMES['DON_MEDUSA_FRAME_' + frame as SpriteKey] = { ...rect, sheet: 'donMedusa' };
  if (frame < 4) {
    NEW_ENEMY_FRAMES['DON_MEDUSA_HALO_' + frame as SpriteKey] = { ...rect, sheet: 'donMedusaHalo' };
    NEW_ENEMY_FRAMES['SNAKEY_FRAME_' + frame as SpriteKey] = { ...rect, sheet: 'snakey' };
  }
}

const SPRITE_RECTS: Partial<Record<SpriteKey, SpriteRect>> = {
  ...MEDUSA_FRAMES,
  ...NEW_ENEMY_FRAMES,
  SNAKEY_OVO: { sheet: 'snakeyEgg', x: 0, y: 0, w: 48, h: 48 },
  FOLHAGEM_ARVORE: { sheet: 'foliage', x: 0, y: 0, w: 48, h: 48 },
  FOLHAGEM_TUFO: { sheet: 'foliage', x: 48, y: 0, w: 48, h: 48 },
  ...HERO_FRAMES,
  ...CASTLE_RECTS,
  HERO_BLUE: { sheet: 'heroiAzul', x: 0, y: 0, w: 40, h: 40 },
  HERO_NINJA: { sheet: 'heroiVerde', x: 0, y: 0, w: 40, h: 40 },
  PRINCESS_LALA: { sheet: 'player', x: 6, y: 10, w: 21, h: 48, tint: PINK },

  // Collectibles & Puzzle Objects
  HEART_HALF: { sheet: 'legacy1', x: 378, y: 333, w: 32, h: 26 },
  HEART_EMPTY: { sheet: 'legacy1', x: 412, y: 333, w: 32, h: 26 },
  CHEST_CLOSED: { sheet: 'props', x: 96, y: 30, w: 32, h: 31 },
  CHEST_OPEN: { sheet: 'props', x: 96, y: 77, w: 32, h: 49 },
  JEWEL_BLUE: { sheet: 'legacy1', x: 413, y: 279, w: 24, h: 16 },
  CRATE_BLOCK: { sheet: 'props', x: 160, y: 18, w: 32, h: 46 },
  LOCK_BLOCK: { sheet: 'props', x: 29, y: 103, w: 37, h: 50 },
  DOOR_CAVE: { sheet: 'props', x: 29, y: 166, w: 37, h: 53 },
  RAFT_BOAT: { sheet: 'legacy1', x: 457, y: 330, w: 64, h: 32 },
  SHURIKEN: { sheet: 'legacy1', x: 348, y: 287, w: 26, h: 26 },
  POTION_BLUE: { sheet: 'legacy1', x: 64, y: 139, w: 28, h: 30 },
  POWER_HAMMER: { sheet: 'legacy1', x: 202, y: 281, w: 18, h: 32 },

  // Enemies
  SNAKEY: { sheet: 'legacy2', x: 414, y: 330, w: 24, h: 30 },
  GOLG_DRAGON: { sheet: 'legacy2', x: 342, y: 328, w: 32, h: 30 },
  GOLG_FIRE: { sheet: 'legacy1', x: 406, y: 137, w: 32, h: 30 },
  MEDUSA_EYE: { sheet: 'legacy2', x: 380, y: 328, w: 28, h: 32 },
  DON_MEDUSA: { sheet: 'legacy2', x: 410, y: 290, w: 32, h: 32 },
  SKULL: { sheet: 'legacy2', x: 346, y: 176, w: 30, h: 28 },
  ALMA: { sheet: 'legacy2', x: 342, y: 250, w: 32, h: 30 },
  ROCKY: { sheet: 'legacy1', x: 301, y: 172, w: 32, h: 32 },
  LEEPER: { sheet: 'legacy1', x: 364, y: 139, w: 32, h: 30 },
  EGG_SPIRIT: { sheet: 'legacy1', x: 342, y: 172, w: 24, h: 28 },

  // Environment Props
  TREE_LUSH: { sheet: 'plants', x: 24, y: 14, w: 113, h: 139 },
  BUSH_GREEN: { sheet: 'plants', x: 215, y: 185, w: 48, h: 43 },
  CRYSTAL_PURPLE: { sheet: 'legacy1', x: 60, y: 251, w: 30, h: 28 },
  CRYSTAL_RED: { sheet: 'legacy2', x: 148, y: 132, w: 32, h: 28 },
  BOULDER_STONE: { sheet: 'props', x: 130, y: 484, w: 27, h: 22 },
  BOULDER_CLAY: { sheet: 'props', x: 162, y: 482, w: 27, h: 27 },
  BOULDER_DARK: { sheet: 'props', x: 3, y: 430, w: 58, h: 43 },
  STATUE_TOAD: { sheet: 'props', x: 445, y: 20, w: 37, h: 73 },
  MONOLITH: { sheet: 'props', x: 226, y: 9, w: 27, h: 52 },
  TORCH_SCROLL: { sheet: 'legacy1', x: 344, y: 239, w: 32, h: 32 },
  FLOWER_WHITE: { sheet: 'legacy1', x: 59, y: 322, w: 32, h: 28 },
  FLOWER_RED: { sheet: 'legacy2', x: 216, y: 132, w: 28, h: 28 },
  SUNFLOWER: { sheet: 'legacy2', x: 184, y: 130, w: 30, h: 31 },

  FLOOR_STONE: { sheet: 'stone', x: 96, y: 96, w: 32, h: 32 },
  FLOOR_GARDEN: { sheet: 'grass', x: 0, y: 128, w: 32, h: 32 },
  GRASS_PLAIN: { sheet: 'grass', x: 32, y: 0, w: 32, h: 32 },
  GRASS_FLOWERS: { sheet: 'grass', x: 128, y: 32, w: 32, h: 32 },
  WALL_STONE: { sheet: 'wall', x: 48, y: 192, w: 64, h: 64 },
};

class SpriteAtlasManager {
  private sprites: Partial<Record<SpriteKey, HTMLCanvasElement>> = {};
  private dataUrls: Partial<Record<SpriteKey, string>> = {};
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private listeners: Set<() => void> = new Set();

  public isLoaded(): boolean {
    return this.loaded;
  }

  public onLoaded(cb: () => void): () => void {
    if (this.loaded) {
      cb();
      return () => {};
    }
    this.listeners.add(cb);
    this.load();
    return () => {
      this.listeners.delete(cb);
    };
  }

  public load(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = Promise.allSettled(
      (Object.keys(SHEETS) as Sheet[]).map(async sheet => {
        const image = await this.loadImage(SHEETS[sheet]);
        const source = sheet === 'legacy1' || sheet === 'legacy2'
          ? this.createTransparentSheet(image)
          : image;
        return [sheet, source] as const;
      }),
    )
      .then(entries => {
        const sheets = new Map<Sheet, HTMLImageElement | HTMLCanvasElement>();
        for (const entry of entries) {
          if (entry.status === 'fulfilled') {
            sheets.set(...entry.value);
          } else {
            console.warn('Sprite sheet unavailable:', entry.reason);
          }
        }
        const heroScales = new Map<Sheet, number>();
        for (const [key, rect] of Object.entries(SPRITE_RECTS)) {
          if (!rect) continue;
          const { sheet, x, y, w, h, tint } = rect;
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          const source = sheets.get(sheet);
          if (!ctx || !source) continue;

          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(source, x, y, w, h, 0, 0, w, h);
          if (sheet === 'heroiAzul' || sheet === 'heroiVerde') {
            const bounds = heroBounds(ctx, w, h);
            if (!heroScales.has(sheet) && bounds) {
              const bodyHeight = bounds.bottom - bounds.top + 1;
              const normalizedScale = bodyHeight >= 30 && bodyHeight <= 35 ? 1 : Math.min(1.15, 32 / bodyHeight);
              heroScales.set(sheet, normalizedScale);
            }
            alignHeroFrame(ctx, heroScales.get(sheet) ?? 1);
            finishHeroSprite(ctx, w, h);
          }
          if (shadedCastleItems.has(key)) shadeCastleItem(ctx, w, h);
          if (tint) {
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = `rgba(${tint.join(', ')}, 0.55)`;
            ctx.fillRect(0, 0, w, h);
          }
          this.sprites[key as SpriteKey] = canvas;
        }

        this.loaded = true;
        this.listeners.forEach(cb => cb());
        this.listeners.clear();
      })
      .catch(err => {
        this.loadingPromise = null;
        console.warn('Sprite atlas failed to load:', err);
      });

    return this.loadingPromise;
  }

  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Unable to load sprite sheet: ${url}`));
      img.src = url;
    });
  }

  /**
   * Removes exact olive-gray background RGB(104, 101, 87) (#686557)
   * which does not exist in the Ninja Adventure sprite palette.
   */
  private createTransparentSheet(img: HTMLImageElement): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (Math.abs(r - 104) <= 5 && Math.abs(g - 101) <= 5 && Math.abs(b - 87) <= 5) {
        data[i + 3] = 0;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  public getSprite(key: SpriteKey): HTMLCanvasElement | null {
    return this.sprites[key] || null;
  }

  public getDataUrl(key: SpriteKey): string | null {
    if (this.dataUrls[key]) return this.dataUrls[key]!;
    const canvas = this.sprites[key];
    if (!canvas) return null;
    try {
      const url = canvas.toDataURL('image/png');
      this.dataUrls[key] = url;
      return url;
    } catch {
      return null;
    }
  }

  public getHeroSpriteKey(skin: HeroSkin): SpriteKey {
    return skin === 'GREEN_NINJA' ? 'HERO_NINJA' : 'HERO_BLUE';
  }

  public getHeroAnimationKey(
    skin: HeroSkin,
    direction: Direction,
    pose: 'idle' | 'walk' | 'push',
    progress: number,
    time: number,
  ): SpriteKey {
    const directionIndex = HERO_DIRECTIONS[direction];
    const framePrefix = skin === 'BLUE_HERO' ? 'HERO_BLUE_FRAME_' : 'HERO_NINJA_FRAME_';
    if (pose === 'walk') {
      return `${framePrefix}${16 + directionIndex * 4 + Math.min(3, Math.floor(progress * 4))}`;
    }
    if (pose === 'push') {
      return `${framePrefix}${8 + directionIndex * 2 + Math.min(1, Math.floor(progress * 2))}`;
    }
    return `${framePrefix}${directionIndex * 2 + Math.floor(time * 2) % 2}`;
  }
}

export const spriteAtlas = new SpriteAtlasManager();
// Begin preloading immediately
spriteAtlas.load();
