/**
 * ADVENTURES OF LOLO - NINJA ADVENTURE SPRITE ATLAS
 * Extracts pixel-perfect transparent sprites from the attached sprite sheets
 * with exact background chroma-key removal (#686557) and zero-blur scaling.
 */

export type HeroSkin = 'BLUE_HERO' | 'BLUE_SLIME' | 'GREEN_NINJA';

export type SpriteKey =
  // Heroes & NPCs
  | 'HERO_BLUE'
  | 'HERO_SLIME'
  | 'HERO_NINJA'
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
  | 'SUNFLOWER';

interface SpriteRect {
  sheet: 1 | 2;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SHEET_1_URL = '/assets/aistudio/preview-part-1_27c91dfd.png';
const SHEET_2_URL = '/assets/aistudio/preview-part-2_07e6561b.png';

// Exact pixel bounding boxes measured from preview-part-1 & preview-part-2 (641x417)
export const SPRITE_RECTS: Record<SpriteKey, SpriteRect> = {
  // Heroes & NPCs
  HERO_BLUE: { sheet: 2, x: 414, y: 140, w: 32, h: 30 },
  HERO_SLIME: { sheet: 2, x: 378, y: 260, w: 32, h: 18 },
  HERO_NINJA: { sheet: 1, x: 108, y: 135, w: 32, h: 30 },
  PRINCESS_LALA: { sheet: 1, x: 152, y: 135, w: 30, h: 30 },

  // Collectibles & Puzzle Objects
  HEART_FULL: { sheet: 1, x: 344, y: 333, w: 32, h: 26 },
  HEART_HALF: { sheet: 1, x: 378, y: 333, w: 32, h: 26 },
  HEART_EMPTY: { sheet: 1, x: 412, y: 333, w: 32, h: 26 },
  CHEST_CLOSED: { sheet: 1, x: 263, y: 247, w: 32, h: 24 },
  CHEST_OPEN: { sheet: 1, x: 303, y: 243, w: 32, h: 28 },
  JEWEL_BLUE: { sheet: 1, x: 413, y: 279, w: 24, h: 16 },
  CRATE_BLOCK: { sheet: 1, x: 162, y: 177, w: 28, h: 28 },
  LOCK_BLOCK: { sheet: 1, x: 59, y: 211, w: 32, h: 32 },
  DOOR_CAVE: { sheet: 1, x: 162, y: 209, w: 28, h: 28 },
  RAFT_BOAT: { sheet: 1, x: 457, y: 330, w: 64, h: 32 },
  SHURIKEN: { sheet: 1, x: 348, y: 287, w: 26, h: 26 },
  POTION_BLUE: { sheet: 1, x: 64, y: 139, w: 28, h: 30 },
  POWER_HAMMER: { sheet: 1, x: 202, y: 281, w: 18, h: 32 },

  // Enemies
  SNAKEY: { sheet: 2, x: 414, y: 330, w: 24, h: 30 },
  GOLG_DRAGON: { sheet: 2, x: 342, y: 328, w: 32, h: 30 },
  GOLG_FIRE: { sheet: 1, x: 406, y: 137, w: 32, h: 30 },
  MEDUSA_EYE: { sheet: 2, x: 380, y: 328, w: 28, h: 32 },
  DON_MEDUSA: { sheet: 2, x: 410, y: 290, w: 32, h: 32 },
  SKULL: { sheet: 2, x: 346, y: 176, w: 30, h: 28 },
  ALMA: { sheet: 2, x: 342, y: 250, w: 32, h: 30 },
  ROCKY: { sheet: 1, x: 301, y: 172, w: 32, h: 32 },
  LEEPER: { sheet: 1, x: 364, y: 139, w: 32, h: 30 },
  EGG_SPIRIT: { sheet: 1, x: 342, y: 172, w: 24, h: 28 },

  // Environment Props
  TREE_LUSH: { sheet: 1, x: 530, y: 228, w: 60, h: 54 },
  BUSH_GREEN: { sheet: 1, x: 98, y: 179, w: 30, h: 26 },
  CRYSTAL_PURPLE: { sheet: 1, x: 60, y: 251, w: 30, h: 28 },
  CRYSTAL_RED: { sheet: 2, x: 148, y: 132, w: 32, h: 28 },
  BOULDER_STONE: { sheet: 1, x: 128, y: 209, w: 32, h: 28 },
  BOULDER_CLAY: { sheet: 1, x: 225, y: 238, w: 31, h: 30 },
  BOULDER_DARK: { sheet: 2, x: 34, y: 228, w: 64, h: 60 },
  STATUE_TOAD: { sheet: 1, x: 262, y: 209, w: 32, h: 28 },
  MONOLITH: { sheet: 1, x: 394, y: 205, w: 24, h: 30 },
  TORCH_SCROLL: { sheet: 1, x: 344, y: 239, w: 32, h: 32 },
  FLOWER_WHITE: { sheet: 1, x: 59, y: 322, w: 32, h: 28 },
  FLOWER_RED: { sheet: 2, x: 216, y: 132, w: 28, h: 28 },
  SUNFLOWER: { sheet: 2, x: 184, y: 130, w: 30, h: 31 }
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

    this.loadingPromise = Promise.all([
      this.loadImage(SHEET_1_URL),
      this.loadImage(SHEET_2_URL)
    ])
      .then(([img1, img2]) => {
        const clean1 = this.createTransparentSheet(img1);
        const clean2 = this.createTransparentSheet(img2);

        (Object.keys(SPRITE_RECTS) as SpriteKey[]).forEach(key => {
          const rect = SPRITE_RECTS[key];
          const src = rect.sheet === 1 ? clean1 : clean2;
          const spriteCanvas = document.createElement('canvas');
          spriteCanvas.width = rect.w;
          spriteCanvas.height = rect.h;
          const sctx = spriteCanvas.getContext('2d');
          if (sctx) {
            sctx.imageSmoothingEnabled = false;
            sctx.drawImage(src, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
          }
          this.sprites[key] = spriteCanvas;
        });

        this.loaded = true;
        this.listeners.forEach(cb => cb());
        this.listeners.clear();
      })
      .catch(err => {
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
    if (skin === 'BLUE_SLIME') return 'HERO_SLIME';
    if (skin === 'GREEN_NINJA') return 'HERO_NINJA';
    return 'HERO_BLUE';
  }
}

export const spriteAtlas = new SpriteAtlasManager();
// Begin preloading immediately
spriteAtlas.load();
