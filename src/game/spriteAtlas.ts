import type { Direction } from './types';

export type HeroSkin = 'BLUE_HERO' | 'GREEN_NINJA';

export type SpriteKey =
  // Heroes & NPCs
  | 'HERO_BLUE'
  | 'HERO_BLUE_BACK'
  | 'HERO_BLUE_SIDE'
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
  | 'DON_MEDUSA'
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
  castle: '/assets/castle-night/tiles.png',
  legacy1: '/assets/aistudio/preview-part-1_27c91dfd.png',
  legacy2: '/assets/aistudio/preview-part-2_07e6561b.png',
  player: `${PACK_PATH}/player.png`,
  loloVerde: `${PACK_PATH}/lolo-verde.png`,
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

const BLUE = [49, 156, 229] as const;
const PINK = [242, 132, 181] as const;

const GREEN_DIRECTIONS: Record<Direction, number> = { DOWN: 0, UP: 1, RIGHT: 2, LEFT: 3 };
const GREEN_FRAMES: Record<`HERO_NINJA_FRAME_${number}`, SpriteRect> = {};

for (let frame = 0; frame < 32; frame++) {
  // Use the same crop and feet baseline for every pose.
  GREEN_FRAMES[`HERO_NINJA_FRAME_${frame}`] = {
    sheet: 'loloVerde',
    x: (frame % 8) * 32 + 4,
    y: Math.floor(frame / 8) * 32 + 4,
    w: 24,
    h: 26,
  };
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

const SPRITE_RECTS: Record<SpriteKey, SpriteRect> = {
  ...GREEN_FRAMES,
  ...CASTLE_RECTS,
  HERO_BLUE: { sheet: 'player', x: 6, y: 10, w: 21, h: 48, tint: BLUE },
  HERO_BLUE_BACK: { sheet: 'player', x: 38, y: 10, w: 21, h: 48, tint: BLUE },
  HERO_BLUE_SIDE: { sheet: 'player', x: 69, y: 10, w: 21, h: 48, tint: BLUE },
  HERO_NINJA: { sheet: 'loloVerde', x: 7, y: 6, w: 18, h: 24 },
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

    this.loadingPromise = Promise.all(
      (Object.keys(SHEETS) as Sheet[]).map(async sheet => {
        const image = await this.loadImage(SHEETS[sheet]);
        const source = sheet === 'legacy1' || sheet === 'legacy2'
          ? this.createTransparentSheet(image)
          : image;
        return [sheet, source] as const;
      }),
    )
      .then(entries => {
        const sheets = new Map(entries);
        for (const [key, { sheet, x, y, w, h, tint }] of Object.entries(SPRITE_RECTS)) {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          const source = sheets.get(sheet);
          if (!ctx || !source) continue;

          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(source, x, y, w, h, 0, 0, w, h);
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
      img.onerror = reject;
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
    if (skin === 'BLUE_HERO') {
      if (direction === 'UP') return 'HERO_BLUE_BACK';
      if (direction === 'LEFT' || direction === 'RIGHT') return 'HERO_BLUE_SIDE';
      return 'HERO_BLUE';
    }

    const directionIndex = GREEN_DIRECTIONS[direction];
    if (pose === 'walk') {
      return `HERO_NINJA_FRAME_${16 + directionIndex * 4 + Math.min(3, Math.floor(progress * 4))}`;
    }
    if (pose === 'push') {
      return `HERO_NINJA_FRAME_${8 + directionIndex * 2 + Math.min(1, Math.floor(progress * 2))}`;
    }
    return `HERO_NINJA_FRAME_${directionIndex * 2 + Math.floor(time * 2) % 2}`;
  }
}

export const spriteAtlas = new SpriteAtlasManager();
// Begin preloading immediately
spriteAtlas.load();
