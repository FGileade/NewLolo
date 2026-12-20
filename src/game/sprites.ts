import { floorMaterial, terrainTile } from './terrainArt';
import {
  Direction,
  WorldTheme,
  HeartFramer,
  EmeraldFramer,
  JewelChest,
  Enemy,
  MagicShot,
  Fireball,
  LaserBeam,
  PlayerState
} from './types';
import { spriteAtlas, SpriteKey, HeroSkin } from './spriteAtlas';

const CASTLE_FLOORS = ['CASTLE_FLOOR_A', 'CASTLE_FLOOR_B', 'CASTLE_FLOOR_C', 'CASTLE_FLOOR_D'] as const;

export interface NeighborMask {
  n: boolean;
  s: boolean;
  e: boolean;
  w: boolean;
}

export class GBASpriteRenderer {
  // Exact colors extracted from Palette_769f5ae6.png
  static readonly PALETTES = {
    OUTLINE: '#141b1b',

    // World 1: Royal Village & Castle (Warm Sandstone / Terracotta from Example 1-3)
    CASTLE: {
      FLOOR_1: '#ffcb8d',
      FLOOR_2: '#ffbc75',
      FLOOR_ACCENT: '#eecf9b',
      FLOOR_LINE: '#d78b4a',
      WALL_TOP: '#fce2ca',
      WALL_MAIN: '#d2b37d',
      WALL_SHADOW: '#a3754e',
      WALL_DEEP: '#695953',
      WATER: '#71ddee',
      WATER_LIGHT: '#8feff1',
      WATER_DEEP: '#2d697b',
      WATER_FOAM: '#f2eaf1'
    },

    // World 2: Enchanted Gardens (Lush Meadow & Woodland from Example 4-5)
    GARDENS: {
      FLOOR_1: '#adbc3a',
      FLOOR_2: '#74a334',
      FLOOR_ACCENT: '#56864c',
      FLOOR_LINE: '#345a52',
      WALL_TOP: '#adbc3a',
      WALL_MAIN: '#74a334',
      WALL_SHADOW: '#56864c',
      WALL_DEEP: '#345a52',
      WATER: '#79b8ce',
      WATER_LIGHT: '#8feff1',
      WATER_DEEP: '#2d697b',
      WATER_FOAM: '#f2eaf1'
    },

    // World 3: Crystal Cavern (Slate & Teal Gems)
    CRYSTAL_CAVERN: {
      FLOOR_1: '#4e484a',
      FLOOR_2: '#3b3643',
      FLOOR_ACCENT: '#543c52',
      FLOOR_LINE: '#141b1b',
      WALL_TOP: '#abc2bc',
      WALL_MAIN: '#5f7160',
      WALL_SHADOW: '#345a52',
      WALL_DEEP: '#141b1b',
      WATER: '#2d697b',
      WATER_LIGHT: '#71ddee',
      WATER_DEEP: '#141b1b',
      WATER_FOAM: '#b8dce5'
    },

    // World 4: Sun Temple (Golden Ochre & Molten Lava)
    SUN_TEMPLE: {
      FLOOR_1: '#f1c471',
      FLOOR_2: '#ffad5d',
      FLOOR_ACCENT: '#ffe18d',
      FLOOR_LINE: '#d78b4a',
      WALL_TOP: '#ffe18d',
      WALL_MAIN: '#e46d3a',
      WALL_SHADOW: '#965340',
      WALL_DEEP: '#695953',
      LAVA_LIGHT: '#ffe18d',
      LAVA_MAIN: '#ff9554',
      LAVA_DEEP: '#d14b34',
      WATER: '#79b8ce',
      WATER_LIGHT: '#8feff1',
      WATER_DEEP: '#2d697b',
      WATER_FOAM: '#f2eaf1'
    },

    // World 5: Shadow Tower (Royal Plum, Crimson & Gold)
    SHADOW_TOWER: {
      FLOOR_1: '#543c52',
      FLOOR_2: '#3b3643',
      FLOOR_ACCENT: '#8f3e56',
      FLOOR_LINE: '#141b1b',
      CARPET_MAIN: '#e0394c',
      CARPET_BORDER: '#f1c471',
      WALL_TOP: '#d3a2c0',
      WALL_MAIN: '#8f3e56',
      WALL_SHADOW: '#543c52',
      WALL_DEEP: '#141b1b',
      WATER: '#4a5270',
      WATER_LIGHT: '#a5608b',
      WATER_DEEP: '#3b3643',
      WATER_FOAM: '#d3a2c0'
    }
  };

  // Helper: draw crisp pixel sprite centered & aspect-preserved inside a cell
  private static drawSpriteCentered(
    ctx: CanvasRenderingContext2D,
    key: SpriteKey,
    x: number,
    y: number,
    size: number,
    options?: {
      scale?: number;
      offsetY?: number;
      offsetX?: number;
      flipX?: boolean;
      rotation?: number;
      alpha?: number;
    }
  ): boolean {
    const sprite = spriteAtlas.getSprite(key);
    if (!sprite) return false;

    const scaleFactor = options?.scale ?? 0.94;
    const maxDim = size * scaleFactor;
    const ratio = Math.min(maxDim / sprite.width, maxDim / sprite.height);
    const drawW = Math.round(sprite.width * ratio);
    const drawH = Math.round(sprite.height * ratio);

    const cx = x + size / 2 + (options?.offsetX ?? 0);
    const cy = y + size / 2 + (options?.offsetY ?? 0);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (options?.alpha !== undefined) ctx.globalAlpha = options.alpha;
    ctx.translate(cx, cy);
    if (options?.rotation) ctx.rotate(options.rotation);
    if (options?.flipX) ctx.scale(-1, 1);

    ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return true;
  }

  // Soft crisp pixel-art oval shadow beneath entities
  static drawShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 27, 27, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- TILE & ENVIRONMENT RENDERING ---

  static drawFloor(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    row: number,
    theme: WorldTheme
  ) {
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;
    const isEven = (col + row) % 2 === 0;
    const u = size / 16;

    const variation = ((col * 73856093) ^ (row * 19349663)) >>> 0;
    const surface = terrainTile(floorMaterial(theme, variation % 4 === 0), theme);
    if (surface) {
      ctx.drawImage(surface, x, y, size, size);

      // Subtle cohesive floor grid groove (quiet enough not to clash, clear enough for puzzle steps)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(x, y, size, 1);
      ctx.fillRect(x, y, 1, size);
      ctx.fillStyle = 'rgba(24, 20, 26, 0.16)';
      ctx.fillRect(x, y + size - 1, size, 1);
      ctx.fillRect(x + size - 1, y, 1, size);

      // Subtle per-world architectural floor accents
      if (theme === 'SHADOW_TOWER' && col === 5) {
        ctx.fillStyle = 'rgba(196, 42, 66, 0.86)';
        ctx.fillRect(x + u * 1.6, y, u * 12.8, size);
        ctx.fillStyle = this.PALETTES.SHADOW_TOWER.CARPET_BORDER;
        ctx.fillRect(x + u * 1.6, y, u * 1.2, size);
        ctx.fillRect(x + u * 13.2, y, u * 1.2, size);
        ctx.fillStyle = 'rgba(116, 36, 68, 0.72)';
        ctx.fillRect(x + u * 6.5, y + u * 6.5, u * 3, u * 3);
      } else if (theme === 'CRYSTAL_CAVERN' && variation % 11 === 0) {
        ctx.fillStyle = 'rgba(113, 221, 238, 0.45)';
        ctx.fillRect(x + u * 6, y + u * 7, u * 1.4, u * 1.4);
      }
      return;
    }

    const castleFloor = CASTLE_FLOORS[(variation >>> 2) % CASTLE_FLOORS.length];
    if (theme === 'CASTLE' && this.drawSpriteCentered(ctx, castleFloor, x, y, size, { scale: 1 })) return;

    const floor = theme === 'GARDENS' ? 'FLOOR_GARDEN' : 'FLOOR_STONE';
    ctx.fillStyle = isEven ? pal.FLOOR_1 : pal.FLOOR_2;
    ctx.fillRect(x, y, size, size);
    this.drawSpriteCentered(ctx, floor, x, y, size, {
      scale: 1,
      alpha: theme === 'CASTLE' || theme === 'GARDENS' ? 1 : 0.42,
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(x, y, size, u * 0.8);
    ctx.fillStyle = 'rgba(20, 27, 27, 0.08)';
    ctx.fillRect(x, y + size - u * 0.8, size, u * 0.8);

    if (theme === 'SHADOW_TOWER' && col === 5) {
      ctx.fillStyle = this.PALETTES.SHADOW_TOWER.CARPET_MAIN;
      ctx.fillRect(x + u * 1.6, y, u * 12.8, size);
      ctx.fillStyle = this.PALETTES.SHADOW_TOWER.CARPET_BORDER;
      ctx.fillRect(x + u * 1.6, y, u * 1.2, size);
      ctx.fillRect(x + u * 13.2, y, u * 1.2, size);
      ctx.fillStyle = '#8f3e56';
      ctx.fillRect(x + u * 6.5, y + u * 6.5, u * 3, u * 3);
    }
  }

  static drawGrass(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    row: number,
    neighbors?: NeighborMask
  ) {
    const u = size / 16;
    const isEven = (col + row) % 2 === 0;
    const n = neighbors?.n ?? false;
    const s = neighbors?.s ?? false;
    const e = neighbors?.e ?? false;
    const w = neighbors?.w ?? false;

    // Vibrant emerald sanctuary tile (unmistakably distinct from walkable floor in every world!)
    ctx.fillStyle = isEven ? '#74a334' : '#56864c';
    ctx.fillRect(x, y, size, size);

    const surface = terrainTile(isEven ? 'grass' : 'grassAlternate', 'GARDENS');
    if (surface) {
      ctx.drawImage(surface, x, y, size, size);
      // Slight emerald lift so safe grass always pops cleanly against garden/castle floors
      ctx.fillStyle = 'rgba(92, 184, 62, 0.14)';
      ctx.fillRect(x, y, size, size);

      if ((col * 7 + row * 13) % 4 === 0) {
        const tuft = terrainTile('tuft', 'GARDENS');
        if (tuft) ctx.drawImage(tuft, Math.round(x + size * 0.30), Math.round(y + size * 0.32), Math.round(size * 0.38), Math.round(size * 0.38));
      }
    } else {
      const grass = (col + row) % 3 === 0 ? 'GRASS_FLOWERS' : 'GRASS_PLAIN';
      if (!this.drawSpriteCentered(ctx, grass, x, y, size, { scale: 1 })) {
        ctx.fillStyle = '#adbc3a';
        ctx.fillRect(x + u * 2.5, y + u * 4, u * 1.6, u * 3.5);
        ctx.fillRect(x + u * 9.5, y + u * 9, u * 1.6, u * 3.5);
      }
    }

    // Connected sanctuary border ONLY on outer edges touching non-grass terrain
    const borderW = Math.max(1.5, u * 0.85);
    ctx.fillStyle = '#b4e45c';
    if (!n) ctx.fillRect(x, y, size, borderW);
    if (!w) ctx.fillRect(x, y, borderW, size);
    ctx.fillStyle = '#2d5938';
    if (!s) ctx.fillRect(x, y + size - borderW, size, borderW);
    if (!e) ctx.fillRect(x + size - borderW, y, borderW, size);
  }

  static drawSand(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    row: number,
    neighbors?: NeighborMask
  ) {
    const u = size / 16;
    const isEven = (col + row) % 2 === 0;
    const n = neighbors?.n ?? false;
    const s = neighbors?.s ?? false;
    const e = neighbors?.e ?? false;
    const w = neighbors?.w ?? false;

    // Warm golden desert sand (slows Lolo by 50% — smooth dunes, zero stone paving joints!)
    ctx.fillStyle = isEven ? '#f1c471' : '#eecf9b';
    ctx.fillRect(x, y, size, size);

    const soil = terrainTile('sand', 'SUN_TEMPLE');
    if (soil) {
      ctx.drawImage(soil, x, y, size, size);
      ctx.fillStyle = 'rgba(255, 224, 146, 0.28)';
      ctx.fillRect(x, y, size, size);
    }

    // Soft curved sand dune ripples so SAND is instantly readable even inside SUN_TEMPLE!
    ctx.fillStyle = 'rgba(186, 114, 52, 0.65)';
    ctx.fillRect(x + u * 2, y + u * 4.2, u * 5.2, u * 1.0);
    ctx.fillRect(x + u * 8.2, y + u * 9.6, u * 5.2, u * 1.0);
    ctx.fillRect(x + u * 3.2, y + u * 13.0, u * 4.2, u * 0.9);

    ctx.fillStyle = 'rgba(255, 241, 186, 0.85)';
    ctx.fillRect(x + u * 2, y + u * 3.2, u * 5.2, u * 0.85);
    ctx.fillRect(x + u * 8.2, y + u * 8.6, u * 5.2, u * 0.85);

    // Connected sandy rim ONLY on edges bordering other terrains
    const rim = Math.max(1.5, u * 0.8);
    ctx.fillStyle = 'rgba(255, 232, 168, 0.72)';
    if (!n) ctx.fillRect(x, y, size, rim);
    if (!w) ctx.fillRect(x, y, rim, size);
    ctx.fillStyle = 'rgba(156, 98, 48, 0.55)';
    if (!s) ctx.fillRect(x, y + size - rim, size, rim);
    if (!e) ctx.fillRect(x + size - rim, y, rim, size);
  }

  static drawWall(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    theme: WorldTheme,
    isPerimeter: boolean = false,
    neighbors?: NeighborMask
  ) {
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;
    const u = size / 16;
    const n = neighbors?.n ?? isPerimeter;
    const s = neighbors?.s ?? false;
    const e = neighbors?.e ?? isPerimeter;
    const w = neighbors?.w ?? isPerimeter;

    ctx.fillStyle = this.PALETTES.OUTLINE;
    ctx.fillRect(x, y, size, size);

    const masonry = terrainTile('wall', theme);
    if (masonry) {
      ctx.drawImage(masonry, x, y, size, size);

      // Connected top-down architectural relief:
      // Exposed southern edge shows a sculpted vertical masonry facade facing the floor!
      if (!s) {
        const faceH = Math.round(size * 0.28);
        const faceY = y + size - faceH;
        ctx.fillStyle = 'rgba(14, 18, 30, 0.44)';
        ctx.fillRect(x, faceY, size, faceH);
        // Mortar band separating top cap from vertical wall front
        ctx.fillStyle = 'rgba(12, 14, 22, 0.62)';
        ctx.fillRect(x, faceY, size, Math.max(1, Math.round(u * 0.65)));
        ctx.fillStyle = 'rgba(255, 235, 200, 0.16)';
        ctx.fillRect(x, faceY - 1, size, 1);
        // Subtle vertical brick joints on the front face
        ctx.fillStyle = 'rgba(12, 14, 22, 0.45)';
        ctx.fillRect(x + Math.round(size * 0.34), faceY, 1, faceH);
        ctx.fillRect(x + Math.round(size * 0.72), faceY, 1, faceH);
        // Crisp dark ground-contact outline
        ctx.fillStyle = this.PALETTES.OUTLINE;
        ctx.fillRect(x, y + size - 1, size, 1);
      }

      // Exposed top / left sunlit bevels & right shadow edge (no internal box seams between connected walls!)
      if (!n) {
        ctx.fillStyle = this.PALETTES.OUTLINE;
        ctx.fillRect(x, y, size, 1);
        ctx.fillStyle = 'rgba(255, 240, 212, 0.26)';
        ctx.fillRect(x, y + 1, size, Math.max(1, Math.round(u * 0.9)));
      }
      if (!w) {
        ctx.fillStyle = this.PALETTES.OUTLINE;
        ctx.fillRect(x, y, 1, size);
        ctx.fillStyle = 'rgba(255, 240, 212, 0.16)';
        ctx.fillRect(x + 1, y, Math.max(1, Math.round(u * 0.7)), size);
      }
      if (!e) {
        ctx.fillStyle = 'rgba(14, 18, 30, 0.30)';
        ctx.fillRect(x + size - Math.max(2, Math.round(u * 0.9)), y, Math.max(2, Math.round(u * 0.9)), size);
        ctx.fillStyle = this.PALETTES.OUTLINE;
        ctx.fillRect(x + size - 1, y, 1, size);
      }

      // Subtle world-specific masonry flourish on exposed edges
      const cellHash = (Math.round(x / size) * 19 + Math.round(y / size) * 37) & 7;
      if (theme === 'GARDENS' && !s && cellHash < 3) {
        ctx.fillStyle = 'rgba(116, 178, 62, 0.65)';
        ctx.fillRect(x + u * 2.5, y + size - u * 5.2, u * 4.5, u * 1.4);
        ctx.fillStyle = 'rgba(174, 214, 88, 0.75)';
        ctx.fillRect(x + u * 3.0, y + size - u * 5.6, u * 2.8, u * 0.8);
      } else if (theme === 'SHADOW_TOWER' && !n) {
        ctx.fillStyle = 'rgba(214, 152, 224, 0.20)';
        ctx.fillRect(x, y + 1, size, 2);
      } else if (theme === 'SUN_TEMPLE' && !n) {
        ctx.fillStyle = 'rgba(255, 218, 128, 0.26)';
        ctx.fillRect(x, y + 1, size, 2);
      }
      return;
    }

    const wall = (Math.round(x / size) + 3 * Math.round(y / size)) % 4 === 0
      ? 'CASTLE_WALL_MOSS' : 'CASTLE_WALL';
    if (theme === 'CASTLE' && this.drawSpriteCentered(ctx, wall, x, y, size, { scale: 1 })) {
      ctx.fillStyle = 'rgba(255, 234, 194, 0.18)';
      ctx.fillRect(x, y, size, Math.round(size * 0.14));
      if (!s) {
        ctx.fillStyle = 'rgba(13, 24, 45, 0.30)';
        ctx.fillRect(x, y + Math.round(size * 0.72), size, Math.round(size * 0.28));
      }
      return;
    }

    // Procedural fallback
    ctx.fillStyle = pal.WALL_MAIN;
    ctx.fillRect(x + u * 0.5, y + u * 0.5, size - u, size - u);
    if (!n) {
      ctx.fillStyle = pal.WALL_TOP;
      ctx.fillRect(x + u * 0.5, y + u * 0.5, size - u, u * 3);
    }
    if (!s) {
      ctx.fillStyle = pal.WALL_SHADOW;
      ctx.fillRect(x + u * 0.5, y + u * 10.5, size - u, u * 5);
    }
  }

  static drawTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    theme: WorldTheme,
    skipFloor = false
  ) {
    const u = size / 16;
    if (!skipFloor) this.drawFloor(ctx, x, y, size, 0, 0, theme);
    this.drawShadow(ctx, x + size / 2, y + u * 14.2, u * 6.4, u * 2.5);

    let key: SpriteKey = 'TREE_LUSH';
    if (theme === 'CRYSTAL_CAVERN') key = 'CRYSTAL_PURPLE';
    else if (theme === 'SUN_TEMPLE') key = 'CRYSTAL_RED';
    else if (theme === 'SHADOW_TOWER') key = 'TORCH_SCROLL';
    else if (theme === 'CASTLE') key = 'BUSH_GREEN';

    const tree = terrainTile('tree', theme);
    if (tree && (theme === 'CASTLE' || theme === 'GARDENS')) {
      const drawW = size * (theme === 'GARDENS' ? 1.14 : 1.16);
      const drawH = drawW * (tree.height / tree.width);
      const dx = Math.round(x + (size - drawW) / 2);
      const dy = Math.round(y + size * 0.95 - drawH);
      ctx.drawImage(tree, dx, dy, Math.round(drawW), Math.round(drawH));
      return;
    }

    if ((theme === 'CASTLE' || theme === 'GARDENS') &&
        this.drawSpriteCentered(ctx, 'FOLHAGEM_ARVORE', x, y, size, { scale: 1.24, offsetY: -u * 2.2 })) return;

    const propScale = theme === 'CRYSTAL_CAVERN' || theme === 'SUN_TEMPLE' || theme === 'SHADOW_TOWER' ? 0.96 : 1.22;
    const propOffsetY = propScale > 1 ? -u * 2.0 : -u * 0.4;
    if (this.drawSpriteCentered(ctx, key, x, y, size, { scale: propScale, offsetY: propOffsetY })) {
      return;
    }

    // Fallback before image loads
    ctx.fillStyle = '#56864c';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2 - u * 1.5, u * 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawRock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    theme: WorldTheme,
    skipFloor = false
  ) {
    const u = size / 16;
    if (!skipFloor) this.drawFloor(ctx, x, y, size, 0, 0, theme);
    this.drawShadow(ctx, x + size / 2, y + u * 13.7, u * 5.4, u * 2.1);

    const rock = terrainTile('rock', theme);
    if (rock) {
      const drawSize = size * 0.86;
      ctx.drawImage(rock, Math.round(x + (size - drawSize) / 2), Math.round(y + size * 0.93 - drawSize), Math.round(drawSize), Math.round(drawSize));
      return;
    }

    let key: SpriteKey = 'BOULDER_STONE';
    if (theme === 'CRYSTAL_CAVERN') key = 'BOULDER_DARK';
    else if (theme === 'SUN_TEMPLE') key = 'BOULDER_CLAY';
    else if (theme === 'SHADOW_TOWER') key = 'STATUE_TOAD';

    if (this.drawSpriteCentered(ctx, key, x, y, size, { scale: 0.84, offsetY: u * 0.3 })) {
      return;
    }

    ctx.fillStyle = '#8e7c73';
    ctx.fillRect(x + u * 2.5, y + u * 3, u * 11, u * 10);
  }

  static drawWater(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    time: number,
    theme: WorldTheme,
    isLava: boolean = false,
    neighbors?: NeighborMask,
    allowDecor: boolean = true
  ) {
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;
    const u = size / 16;
    const n = neighbors?.n ?? false;
    const s = neighbors?.s ?? false;
    const e = neighbors?.e ?? false;
    const w = neighbors?.w ?? false;

    if (isLava || theme === 'SUN_TEMPLE') {
      // Continuous molten lava canal with volcanic bank ONLY on edges meeting land
      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_MAIN;
      ctx.fillRect(x, y, size, size);

      const wave = Math.sin(time * 3.2 + (x + y) * 0.06) * (u * 1.4);
      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_DEEP;
      if (!n) ctx.fillRect(x, y, size, u * 2.2);
      if (!s) ctx.fillRect(x, y + size - u * 2.0, size, u * 2.0);
      if (!w) ctx.fillRect(x, y, u * 1.8, size);
      if (!e) ctx.fillRect(x + size - u * 1.8, y, u * 1.8, size);

      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_LIGHT;
      ctx.fillRect(x + u * 2.5, y + u * 5.2 + wave * 0.35, u * 4.8, u * 1.5);
      ctx.fillRect(x + u * 8.8, y + u * 10.2 - wave * 0.35, u * 4.0, u * 1.4);

      // Dark volcanic rim ONLY where lava borders solid land
      ctx.fillStyle = this.PALETTES.OUTLINE;
      if (!n) ctx.fillRect(x, y, size, u * 0.9);
      if (!s) ctx.fillRect(x, y + size - u * 0.9, size, u * 0.9);
      if (!w) ctx.fillRect(x, y, u * 0.9, size);
      if (!e) ctx.fillRect(x + size - u * 0.9, y, u * 0.9, size);
      return;
    }

    // Continuous top-down water with pixel-art river texture & shoreline embankments ONLY on edges touching land
    ctx.fillStyle = pal.WATER;
    ctx.fillRect(x, y, size, size);

    const waterTex = terrainTile('water', theme);
    if (waterTex) {
      ctx.drawImage(waterTex, x, y, size, size);
    }

    // Deeper shaded water recess along northern & western banks (top-down canal depth)
    ctx.fillStyle = pal.WATER_DEEP;
    ctx.globalAlpha = 0.72;
    if (!n) ctx.fillRect(x, y, size, u * 2.6);
    if (!s) ctx.fillRect(x, y + size - u * 1.6, size, u * 1.6);
    if (!w) ctx.fillRect(x, y, u * 1.8, size);
    if (!e) ctx.fillRect(x + size - u * 1.6, y, u * 1.6, size);
    ctx.globalAlpha = 1;

    // Gentle animated wave glints flowing across connected water tiles
    const waveShift = Math.floor((time * 3.4 + (x + y) * 0.04) % 16);
    ctx.fillStyle = pal.WATER_LIGHT;
    ctx.globalAlpha = 0.78;
    ctx.fillRect(x + ((waveShift * u) % (size - u * 4.5)), y + u * 5.2, u * 4.5, u * 1.1);
    ctx.fillRect(x + (((waveShift + 8) * u) % (size - u * 4.0)), y + u * 10.6, u * 3.8, u * 1.1);
    ctx.globalAlpha = 1;

    // Crisp foam line & stone embankment edge ONLY where water meets non-water land
    ctx.fillStyle = pal.WATER_FOAM;
    if (!n) ctx.fillRect(x, y + u * 2.2, size, u * 0.9);
    if (!w) ctx.fillRect(x + u * 1.4, y, u * 0.7, size);

    ctx.fillStyle = this.PALETTES.OUTLINE;
    if (!n) ctx.fillRect(x, y, size, u * 0.9);
    if (!s) ctx.fillRect(x, y + size - u * 0.9, size, u * 0.9);
    if (!w) ctx.fillRect(x, y, u * 0.9, size);
    if (!e) ctx.fillRect(x + size - u * 0.9, y, u * 0.9, size);

    // Subtle floating water lilies on calm interior GARDENS water tiles
    if (allowDecor && theme === 'GARDENS' && n && s && ((Math.round(x / size) * 13 + Math.round(y / size) * 29) % 5 === 0)) {
      const lily = terrainTile('lilyPad', theme);
      if (lily) {
        const padSize = Math.round(size * 0.72);
        const padBob = Math.round(Math.sin(time * 2.1 + x * 0.07) * 0.8);
        ctx.drawImage(
          lily,
          Math.round(x + (size - padSize) / 2),
          Math.round(y + (size - padSize) / 2) + padBob,
          padSize,
          padSize,
        );
      }
    }
  }

  static drawBridge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    isVertical: boolean,
    theme: WorldTheme,
    time: number = 0,
    neighbors?: NeighborMask
  ) {
    const u = size / 16;
    this.drawWater(ctx, x, y, size, time, theme, false, neighbors, false);

    const wood = terrainTile('wood', theme);
    if (wood) {
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      if (!isVertical) ctx.rotate(Math.PI / 2);
      // Soft shadow cast onto water below the bridge deck
      ctx.fillStyle = 'rgba(15, 22, 34, 0.34)';
      ctx.fillRect(-size * 0.42, -size / 2, size * 0.88, size);
      // Solarpunk wooden plank deck with built-in carved side rails
      ctx.drawImage(wood, -size * 0.38, -size / 2, size * 0.76, size);
      ctx.restore();
      return;
    }

    if (isVertical) {
      ctx.fillStyle = this.PALETTES.OUTLINE;
      ctx.fillRect(x + u * 1.5, y, u * 13, size);
      ctx.fillStyle = '#9c6546';
      ctx.fillRect(x + u * 2.5, y, u * 11, size);
      for (let i = 0; i < 16; i += 4) {
        ctx.fillStyle = '#d3865f';
        ctx.fillRect(x + u * 3, y + u * i + u * 0.5, u * 10, u * 2.6);
        ctx.fillStyle = '#ffe18d';
        ctx.fillRect(x + u * 3.6, y + u * i + u * 1.3, u * 0.9, u * 0.9);
        ctx.fillRect(x + u * 11.5, y + u * i + u * 1.3, u * 0.9, u * 0.9);
      }
    } else {
      ctx.fillStyle = this.PALETTES.OUTLINE;
      ctx.fillRect(x, y + u * 1.5, size, u * 13);
      ctx.fillStyle = '#9c6546';
      ctx.fillRect(x, y + u * 2.5, size, u * 11);
      for (let i = 0; i < 16; i += 4) {
        ctx.fillStyle = '#d3865f';
        ctx.fillRect(x + u * i + u * 0.5, y + u * 3, u * 2.6, u * 10);
        ctx.fillStyle = '#ffe18d';
        ctx.fillRect(x + u * i + u * 1.3, y + u * 3.6, u * 0.9, u * 0.9);
        ctx.fillRect(x + u * i + u * 1.3, y + u * 11.5, u * 0.9, u * 0.9);
      }
    }
  }

  static drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, dir: Direction, theme: WorldTheme) {
    const u = size / 16;
    this.drawFloor(ctx, x, y, size, 0, 0, theme);

    // Crisp stone plate with dark outline
    ctx.fillStyle = this.PALETTES.OUTLINE;
    ctx.fillRect(x + u * 1.5, y + u * 1.5, u * 13, u * 13);

    ctx.fillStyle = '#4a5270';
    ctx.fillRect(x + u * 2.5, y + u * 2.5, u * 11, u * 11);

    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    if (dir === 'UP') ctx.rotate(0);
    else if (dir === 'RIGHT') ctx.rotate(Math.PI / 2);
    else if (dir === 'DOWN') ctx.rotate(Math.PI);
    else if (dir === 'LEFT') ctx.rotate(-Math.PI / 2);

    ctx.fillStyle = '#f1c471';
    ctx.beginPath();
    ctx.moveTo(0, -u * 4.5);
    ctx.lineTo(u * 4, u * 1);
    ctx.lineTo(u * 1.8, u * 1);
    ctx.lineTo(u * 1.8, u * 4.5);
    ctx.lineTo(-u * 1.8, u * 4.5);
    ctx.lineTo(-u * 1.8, u * 1);
    ctx.lineTo(-u * 4, u * 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe18d';
    ctx.beginPath();
    ctx.moveTo(0, -u * 3);
    ctx.lineTo(u * 2, u * 0.5);
    ctx.lineTo(u * 0.8, u * 0.5);
    ctx.lineTo(u * 0.8, u * 3.5);
    ctx.lineTo(-u * 0.8, u * 3.5);
    ctx.lineTo(-u * 0.8, u * 0.5);
    ctx.lineTo(-u * 2, u * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  static drawExitDoor(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isOpen: boolean, theme: WorldTheme) {
    const u = size / 16;
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;

    ctx.fillStyle = pal.WALL_DEEP;
    ctx.fillRect(x, y, size, size);

    if (!isOpen) {
      const gate = 'CASTLE_GATE_CLOSED';
      if (theme === 'CASTLE' && this.drawSpriteCentered(ctx, gate, x, y, size, { scale: 1 })) return;
      // Locked Golden Keyhole Block sprite!
      if (this.drawSpriteCentered(ctx, 'LOCK_BLOCK', x, y, size, { scale: 0.96 })) {
        return;
      }
      ctx.fillStyle = '#f1c471';
      ctx.fillRect(x + u * 2, y + u * 2, u * 12, u * 12);
      return;
    }

    // Open Ascending Golden Staircase leading to the next Castle floor!
    // Carved stone archway frame
    ctx.fillStyle = '#2d2430';
    ctx.fillRect(x + u * 1.4, y + u * 0.8, u * 13.2, u * 15.2);
    ctx.fillStyle = '#f1c471';
    ctx.fillRect(x + u * 1.0, y + u * 0.6, u * 14.0, u * 1.4);
    ctx.fillRect(x + u * 1.0, y + u * 0.6, u * 1.4, u * 15.4);
    ctx.fillRect(x + u * 13.6, y + u * 0.6, u * 1.4, u * 15.4);

    // Radiant light pouring down from the upper floor
    const glow = ctx.createLinearGradient(x, y + u * 2, x, y + size);
    glow.addColorStop(0, '#fff7c8');
    glow.addColorStop(0.55, '#f6c866');
    glow.addColorStop(1, '#5a3b2c');
    ctx.fillStyle = glow;
    ctx.fillRect(x + u * 2.4, y + u * 2.0, u * 11.2, u * 14.0);

    // Ascending staircase steps (5 crisp steps rising up toward the light!)
    const stepColors = ['#8c6e54', '#a68666', '#bfa078', '#d9bc8e', '#f4dc9e'];
    for (let i = 0; i < 5; i++) {
      const sy = y + size - (i + 1) * (u * 2.65);
      const inset = i * (u * 0.45);
      ctx.fillStyle = stepColors[i];
      ctx.fillRect(x + u * 2.4 + inset, sy, u * 11.2 - inset * 2, u * 2.0);
      // Sunlit step lip
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(x + u * 2.4 + inset, sy, u * 11.2 - inset * 2, u * 0.55);
      // Step riser shadow
      ctx.fillStyle = '#33221a';
      ctx.fillRect(x + u * 2.4 + inset, sy + u * 2.0, u * 11.2 - inset * 2, u * 0.65);
    }

    // Subtle upward golden arrow shimmer inside doorway arch
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + u * 7.5, y + u * 2.4, u * 1.0, u * 1.0);
  }

  static drawCastleDecor(ctx: CanvasRenderingContext2D, tile: number, time: number) {
    this.drawWorldWallDecor(ctx, tile, time, 'CASTLE');
  }

  static drawWorldWallDecor(ctx: CanvasRenderingContext2D, tile: number, time: number, theme: WorldTheme) {
    if (theme === 'CASTLE' || theme === 'SHADOW_TOWER') {
      for (const col of [2, 10]) {
        this.drawSpriteCentered(ctx, 'CASTLE_BANNER', col * tile, 0, tile, { scale: 0.84, offsetY: tile * 0.04 });
      }
      for (const col of [4, 8]) {
        const x = col * tile;
        this.drawWarmLight(ctx, x + tile / 2, tile * 0.45, tile * 1.9, 0.23 + Math.sin(time * 9 + col) * 0.035);
        this.drawSpriteCentered(ctx, 'CASTLE_TORCH', x, 0, tile, { scale: 0.78 });
      }
      return;
    }

    if (theme === 'SUN_TEMPLE') {
      for (const col of [3, 9]) {
        const x = col * tile;
        this.drawWarmLight(ctx, x + tile / 2, tile * 0.48, tile * 2.1, 0.26 + Math.sin(time * 8 + col) * 0.04);
        this.drawSpriteCentered(ctx, 'CASTLE_TORCH', x, 0, tile, { scale: 0.78 });
      }
      return;
    }

    if (theme === 'CRYSTAL_CAVERN') {
      for (const col of [3, 9]) {
        const cx = col * tile + tile / 2;
        const cy = tile * 0.5;
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, tile * 1.7);
        const strength = 0.22 + Math.sin(time * 4 + col) * 0.04;
        glow.addColorStop(0, `rgba(113, 221, 238, ${strength})`);
        glow.addColorStop(1, 'rgba(113, 221, 238, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = glow;
        ctx.fillRect(cx - tile * 1.7, cy - tile * 1.7, tile * 3.4, tile * 3.4);
        ctx.restore();
        this.drawSpriteCentered(ctx, 'CRYSTAL_PURPLE', col * tile, 0, tile, { scale: 0.56 });
      }
      return;
    }

    if (theme === 'GARDENS') {
      const tuft = terrainTile('tuft', 'GARDENS');
      for (const col of [2, 4, 8, 10]) {
        if (tuft) {
          ctx.drawImage(tuft, Math.round(col * tile + tile * 0.26), Math.round(tile * 0.36), Math.round(tile * 0.48), Math.round(tile * 0.48));
        }
      }
    }
  }

  static drawCastleFloorLight(ctx: CanvasRenderingContext2D, grid: readonly (readonly string[])[], size: number) {
    this.drawRoomLighting(ctx, grid, size, 'CASTLE');
  }

  static drawRoomLighting(
    ctx: CanvasRenderingContext2D,
    grid: readonly (readonly string[])[],
    size: number,
    theme: WorldTheme
  ) {
    if (theme === 'CASTLE' || theme === 'SUN_TEMPLE' || theme === 'SHADOW_TOWER') {
      const cols = theme === 'CASTLE' || theme === 'SHADOW_TOWER' ? [3, 7] : [2, 8];
      for (const column of cols) {
        this.drawWarmLight(ctx, (column + 0.5) * size, 0, size * 2.1, 0.18);
      }
    }

    // Consistent top-left directional shadows cast by walls onto walkable floor tiles across ALL chambers
    const shadowSteps = ['rgba(16, 22, 38, 0.24)', 'rgba(16, 22, 38, 0.12)', 'rgba(16, 22, 38, 0.05)'];
    const band = Math.max(1, Math.round(size / 11));
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const tile = grid[row][col];
        if (tile === 'WALL' || tile === 'WATER' || tile === 'LAVA') continue;
        const fromNorth = row === 0 || grid[row - 1]?.[col] === 'WALL';
        const fromWest = col === 0 || grid[row][col - 1] === 'WALL';
        if (!fromNorth && !fromWest) continue;
        shadowSteps.forEach((color, index) => {
          ctx.fillStyle = color;
          const offset = index * band;
          if (fromNorth) ctx.fillRect(col * size, row * size + offset, size, band);
          if (fromWest) ctx.fillRect(col * size + offset, row * size, band, size);
        });
      }
    }
  }

  private static drawWarmLight(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, strength: number) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(255, 171, 64, ${strength})`);
    glow.addColorStop(0.5, `rgba(255, 134, 44, ${strength / 2})`);
    glow.addColorStop(1, 'rgba(255, 134, 44, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  // --- COLLECTIBLES & PUZZLE OBJECTS ---

  static drawHeartFramer(ctx: CanvasRenderingContext2D, heart: HeartFramer, size: number, time: number) {
    if (heart.collected) return;
    const x = heart.x * size;
    const y = heart.y * size;
    const u = size / 16;
    const cx = x + size / 2;
    const floatY = Math.sin(time * 5 + heart.x + heart.y) * (u * 0.9);
    const cy = y + size / 2 + floatY;
    const partMatch = /_(\d+)$/.exec(heart.id);
    const partIndex = partMatch ? Number(partMatch[1]) % 3 : 0; // 0, 1, 2 (4th is inside the chest!)

    this.drawShadow(ctx, cx, y + u * 12.8, u * 3.6, u * 1.3);
    this.drawWarmLight(ctx, cx, cy, size * 0.56, 0.25);

    // Cyan aura when this heart part grants magic shots
    if (heart.shotsGranted > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(113, 221, 238, 0.34)';
      ctx.beginPath();
      ctx.arc(cx, cy, u * 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Golden 4-part compass medallion ring showing which quarter of the Heart this piece is
    const startAngle = -Math.PI / 2 + partIndex * (Math.PI / 2);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 225, 141, 0.32)';
    ctx.lineWidth = Math.max(1.2, u * 0.55);
    ctx.beginPath();
    ctx.arc(cx, cy + u * 0.4, u * 4.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffe18d';
    ctx.lineWidth = Math.max(1.8, u * 0.85);
    ctx.beginPath();
    ctx.arc(cx, cy + u * 0.4, u * 4.8, startAngle, startAngle + Math.PI / 2);
    ctx.stroke();
    ctx.restore();

    // Heart Fragment Shard (distinct glowing ruby-gold quarter piece!)
    ctx.save();
    ctx.translate(cx, cy + u * 0.35);
    const shardScale = size * 0.032;
    ctx.scale(shardScale, shardScale);

    // Crisp dark ink outline
    ctx.fillStyle = '#141b1b';
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(-7.5, -1);
    ctx.lineTo(-4.5, -6.8);
    ctx.lineTo(0, -3.5);
    ctx.lineTo(4.5, -6.8);
    ctx.lineTo(7.5, -1);
    ctx.closePath();
    ctx.fill();

    // Faint golden hollow frame (uncollected rest of heart)
    ctx.fillStyle = 'rgba(62, 24, 38, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, 5.4);
    ctx.lineTo(-6.0, -0.8);
    ctx.lineTo(-3.8, -5.2);
    ctx.lineTo(0, -2.2);
    ctx.lineTo(3.8, -5.2);
    ctx.lineTo(6.0, -0.8);
    ctx.closePath();
    ctx.fill();

    // Lit active Heart Quarter (1st = top-left, 2nd = top-right, 3rd = bottom-right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 5.4);
    ctx.lineTo(-6.0, -0.8);
    ctx.lineTo(-3.8, -5.2);
    ctx.lineTo(0, -2.2);
    ctx.lineTo(3.8, -5.2);
    ctx.lineTo(6.0, -0.8);
    ctx.closePath();
    ctx.clip();

    const quadX = partIndex === 0 ? -8 : 0;
    const quadY = partIndex === 2 ? 0 : -8;
    const shardGrad = ctx.createLinearGradient(quadX, quadY, quadX + 8, quadY + 8);
    shardGrad.addColorStop(0, '#ff809a');
    shardGrad.addColorStop(0.55, '#e82c4f');
    shardGrad.addColorStop(1, '#ffd466');
    ctx.fillStyle = shardGrad;
    ctx.fillRect(quadX, quadY, 8, 8);

    // Specular highlight glint on active shard
    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(quadX + 2.0, quadY + 2.0, 2.2, 2.2);
    ctx.restore();

    // Crisp gold cross seams dividing the 4 heart parts
    ctx.strokeStyle = '#ffd975';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -2.8);
    ctx.lineTo(0, 5.6);
    ctx.moveTo(-6.2, 0);
    ctx.lineTo(6.2, 0);
    ctx.stroke();

    ctx.restore();

    // Small magic indicator badge when heart part grants shots
    if (heart.shotsGranted > 0) {
      this.drawSpriteCentered(ctx, 'SHURIKEN', x + u * 3.9, y + u * 3.5, size, {
        scale: 0.28,
        rotation: time * 4
      });
    }
  }

  static drawEmeraldFramer(ctx: CanvasRenderingContext2D, block: EmeraldFramer, size: number, theme: WorldTheme) {
    const x = block.renderX * size;
    const y = block.renderY * size;
    const u = size / 16;

    this.drawShadow(ctx, x + size / 2, y + u * 13.7, u * 5.4, u * 2.0);

    if (theme === 'CASTLE') {
      this.drawShadow(ctx, x + size * 0.52, y + u * 13.7, u * 4.7, u * 1.2);
      if (this.drawSpriteCentered(ctx, 'CASTLE_BLOCK', x, y, size, { scale: 0.82, offsetY: u * 0.3 })) return;
    }

    // Pushable crate with an inlaid jewel.
    if (this.drawSpriteCentered(ctx, 'CRATE_BLOCK', x, y, size, { scale: 0.84, offsetY: u * 0.2 })) {
      this.drawSpriteCentered(ctx, 'JEWEL_BLUE', x, y, size, { scale: 0.36, offsetY: -u * 0.1 });
      return;
    }

    // Fallback
    ctx.fillStyle = '#d3865f';
    ctx.fillRect(x + u * 2.5, y + u * 2.5, u * 11, u * 11);
  }

  static drawChest(ctx: CanvasRenderingContext2D, chest: JewelChest, size: number, time: number, theme: WorldTheme) {
    const x = chest.x * size;
    const y = chest.y * size;
    const u = size / 16;

    this.drawShadow(ctx, x + size / 2, y + u * 13.4, u * 5.0, u * 1.8);

    const closedSprite = theme === 'CASTLE' ? 'CASTLE_CHEST_CLOSED' : 'CHEST_CLOSED';
    const openSprite = theme === 'CASTLE' ? 'CASTLE_CHEST_OPEN' : 'CHEST_OPEN';
    if (theme === 'CASTLE') this.drawShadow(ctx, x + size / 2, y + u * 13.6, u * 3.9, u * 1.1);
    if (!chest.isCollected) this.drawWarmLight(ctx, x + size / 2, y + size / 2, size * 0.88, chest.isOpen ? 0.42 : 0.12);

    if (!chest.isOpen) {
      if (this.drawSpriteCentered(ctx, closedSprite, x, y, size, { scale: 0.78, offsetY: u * 0.7 })) return;
    } else if (!chest.isCollected) {
      // Radiant golden aura behind open chest containing the 4th & final Heart Part!
      ctx.save();
      ctx.fillStyle = 'rgba(255, 225, 141, 0.36)';
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, u * 6.4 + Math.sin(time * 6) * u * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.drawSpriteCentered(ctx, openSprite, x, y, size, { scale: 0.78, offsetY: u * 0.7 });

      // Floating glowing Whole / 4th Heart Part rising from the open chest!
      const floatY = -u * 3.9 + Math.sin(time * 5.5) * (u * 1.2);
      if (!this.drawSpriteCentered(ctx, 'HEART_FULL', x, y, size, { scale: 0.56, offsetY: floatY })) {
        ctx.fillStyle = '#ff385f';
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2 + floatY, u * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    } else {
      if (this.drawSpriteCentered(ctx, openSprite, x, y, size, { scale: 0.78, offsetY: u * 0.7, alpha: 0.72 })) return;
    }

    ctx.fillStyle = '#e0394c';
    ctx.fillRect(x + u * 2.5, y + u * 4, u * 11, u * 8.5);
  }

  // --- PLAYER HERO SPRITE ---

  static drawLolo(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    size: number,
    time: number,
    heroSkin: HeroSkin = 'BLUE_HERO'
  ) {
    const x = player.renderX * size;
    const y = player.renderY * size;
    const u = size / 16;

    this.drawShadow(ctx, x + size / 2, y + u * 14.5, u * 4.6, u * 1.9);
    this.drawShadow(ctx, x + size / 2, y + u * 14.5, u * 3.1, u * 1.0);

    const pose = player.isPushing ? 'push' : player.isMoving ? 'walk' : 'idle';
    const heroKey = spriteAtlas.getHeroAnimationKey(
      heroSkin, player.dir, pose, player.moveProgress, player.isDead ? 0 : time,
    );

    const scale = 1.18;
    if (player.isDead) {
      this.drawSpriteCentered(ctx, heroKey, x, y, size, {
        scale: scale * 0.92,
        rotation: Math.PI,
        alpha: 0.75
      });
      return;
    }

    const hop = player.isVictory ? -Math.abs(Math.sin(time * 10)) * (u * 4) : 0;
    // The feet line is at y=38 in each 40-pixel atlas frame; feet stay grounded inside the tile while head rises naturally above.
    const feetOffset = u * 14.5 - size / 2 - Math.round(size * scale) * (38 / 40 - 0.5);
    if (this.drawSpriteCentered(ctx, heroKey, x, y, size, { scale, offsetY: feetOffset + hop })) return;

    // Fallback
    ctx.fillStyle = '#71ddee';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, u * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- ENEMIES (EXTRACTED FROM NINJA ADVENTURE SPRITES) ---

  static drawM1Medusa(ctx: CanvasRenderingContext2D, enemy: Enemy, size: number, time: number, laser: LaserBeam | null) {
    if (enemy.isFlownAway || enemy.vanished || enemy.isEgg) return false;

    const elapsed = laser?.active && laser.sourceType === 'MEDUSA' &&
      laser.startX === enemy.x && laser.startY === enemy.y
      ? 420 - laser.timer
      : -1;
    const attackFrame = elapsed >= 0 && elapsed < 320 ? Math.floor(elapsed / 80) : -1;
    const idleFrame = Math.floor(time * 1000 / 180) % 4;
    const frame = attackFrame >= 0 ? attackFrame + 4 : idleFrame;
    const sprite = spriteAtlas.getSprite(`M1_MEDUSA_FRAME_${frame}`);
    if (!sprite) return false;

    const x = enemy.renderX * size;
    const y = enemy.renderY * size;
    const baseY = y + size * 0.92;
    const drawSize = size * 1.08;
    this.drawShadow(ctx, x + size / 2, baseY, size * 0.27, size * 0.10);
    const halo = attackFrame >= 0 ? spriteAtlas.getSprite(`M1_MEDUSA_HALO_${attackFrame}`) : null;
    if (halo) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      const diameter = size * 1.28;
      ctx.drawImage(halo, x + (size - diameter) / 2, y + size * 0.45 - diameter / 2, diameter, diameter);
      ctx.restore();
    }
    ctx.drawImage(sprite, Math.round(x + (size - drawSize) / 2), Math.round(baseY - drawSize * 44 / 48), Math.round(drawSize), Math.round(drawSize));
    return true;
  }

  static drawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy, size: number, time: number, laser?: LaserBeam | null) {
    if (enemy.isFlownAway || enemy.vanished) return;
    const x = enemy.renderX * size;
    const y = enemy.renderY * size;
    const u = size / 16;

    // EGG FORM (Magic Sealed Enemy / Boat Raft in Water)
    if (enemy.isEgg) {
      const wobble = enemy.eggWobble ? Math.sin(time * 26) * (u * 1.8) : 0;

      if (enemy.isInWater) {
        // Floating Wooden Boat Raft from preview-part-1!
        const bob = Math.sin(time * 4) * (u * 0.8);
        // Blink warning during final 3 seconds before sinking!
        const blinkAlpha = enemy.eggWobble ? (Math.sin(time * 22) > 0 ? 1 : 0.45) : 1;
        if (this.drawSpriteCentered(ctx, 'RAFT_BOAT', x, y, size, { scale: 1.04, offsetY: bob, alpha: blinkAlpha })) {
          return;
        }
      }

      this.drawShadow(ctx, x + size / 2 + wobble, y + u * 13.6, u * 4.2, u * 1.7);

      if (!enemy.isInWater && enemy.type === 'SNAKEY' &&
          this.drawSpriteCentered(ctx, 'SNAKEY_OVO', x, y, size, { scale: 1.04, offsetX: wobble, offsetY: -u * 0.2 })) {
        return;
      }

      // Cute Glowing Spirit Capsule / Egg from preview-part-1
      if (this.drawSpriteCentered(ctx, 'EGG_SPIRIT', x, y, size, { scale: 0.66, offsetX: wobble, offsetY: u * 0.8 })) {
        return;
      }

      // Fallback egg
      ctx.fillStyle = '#fce2ca';
      ctx.beginPath();
      ctx.ellipse(x + size / 2 + wobble, y + size / 2, u * 4.2, u * 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    this.drawShadow(ctx, x + size / 2, y + u * 14.0, u * 4.9, u * 2.0);

    const idleBob = Math.sin(time * 4 + enemy.startX + enemy.startY) * (u * 0.6);
    const flipX = enemy.dir === 'LEFT';

    switch (enemy.type) {
      case 'SNAKEY': {
        const frame = Math.floor(time * 1000 / 180) % 4;
        if (!this.drawSpriteCentered(ctx, ('SNAKEY_FRAME_' + frame) as SpriteKey, x, y, size, { scale: 0.96, offsetY: u * 0.4, flipX })) {
          this.drawSpriteCentered(ctx, 'SNAKEY', x, y, size, { scale: 0.78, offsetY: idleBob + u * 0.4, flipX });
        }
        break;
      }

      case 'GOLG': {
        const key: SpriteKey = enemy.isAwake ? 'GOLG_FIRE' : 'GOLG_DRAGON';
        this.drawSpriteCentered(ctx, key, x, y, size, {
          scale: 0.90,
          offsetY: enemy.isAwake ? Math.sin(time * 12) * u : 0,
          flipX
        });

        // Directional facing indicator pip so player sees Golg's exact firing lane!
        let gx = x + size / 2;
        let gy = y + size / 2;
        if (enemy.dir === 'UP') gy -= u * 6.5;
        else if (enemy.dir === 'DOWN') gy += u * 6.5;
        else if (enemy.dir === 'LEFT') gx -= u * 6.5;
        else if (enemy.dir === 'RIGHT') gx += u * 6.5;
        ctx.save();
        ctx.fillStyle = enemy.isAwake ? '#ff9554' : '#f1c471';
        ctx.strokeStyle = this.PALETTES.OUTLINE;
        ctx.lineWidth = u * 0.8;
        ctx.beginPath();
        ctx.arc(gx, gy, u * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (!enemy.isAwake) {
          const zFloat = (time * 2.2) % 3;
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.4;
          ctx.font = `bold ${Math.floor(u * 4.8)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.restore();
        }
        break;
      }

      case 'MEDUSA': {
        this.drawShadow(ctx, x + size / 2, y + u * 14.3, u * 5.0, u * 1.9);
        this.drawSpriteCentered(ctx, 'MEDUSA_EYE', x, y, size, { scale: 0.94, offsetY: -u * 0.3 });
        break;
      }

      case 'DON_MEDUSA': {
        this.drawShadow(ctx, x + size / 2, y + u * 14.3, u * 5.2, u * 1.9);
        const row = { DOWN: 0, LEFT: 1, RIGHT: 2, UP: 3 }[enemy.dir];
        const elapsed = laser?.active && laser.sourceType === 'DON_MEDUSA' &&
          laser.startX === enemy.x && laser.startY === enemy.y ? 420 - laser.timer : -1;
        const attack = elapsed >= 0 && elapsed < 320 ? Math.floor(elapsed / 80) : -1;
        const patrol = Math.floor(time * 1000 / 120) % 4;
        const frame = attack >= 0 && row === 0 ? 16 + attack : row * 4 + patrol;
        if (this.drawSpriteCentered(ctx, ('DON_MEDUSA_FRAME_' + frame) as SpriteKey, x, y, size, { scale: 1.06, offsetY: -u * 0.8 })) {
          if (attack >= 0) {
            this.drawSpriteCentered(ctx, ('DON_MEDUSA_HALO_' + attack) as SpriteKey, x, y, size, {
              scale: 1.16, offsetX: (row === 1 ? -0.2 : row === 2 ? 0.2 : 0) * size,
              offsetY: -size * 0.26, alpha: 0.75
            });
          }
          break;
        }
        const hover = Math.sin(time * 6) * (u * 1.3);
        this.drawSpriteCentered(ctx, 'DON_MEDUSA', x, y, size, { scale: 0.92, offsetY: hover });
        break;
      }

      case 'SKULL': {
        this.drawSpriteCentered(ctx, 'SKULL', x, y, size, {
          scale: 0.78,
          offsetY: (enemy.isAwake ? Math.sin(time * 10) * u : 0) + u * 0.5,
          alpha: enemy.isAwake ? 1 : 0.85
        });

        if (!enemy.isAwake) {
          const zFloat = (time * 2) % 3;
          ctx.save();
          ctx.fillStyle = '#b8dce5';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.3;
          ctx.font = `bold ${Math.floor(u * 4.4)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.restore();
        }
        break;
      }

      case 'ALMA': {
        this.drawSpriteCentered(ctx, 'ALMA', x, y, size, {
          scale: 0.80,
          offsetY: u * 0.5,
          rotation: enemy.isRolling ? time * 16 : 0,
          flipX
        });
        break;
      }

      case 'ROCKY': {
        this.drawSpriteCentered(ctx, 'ROCKY', x, y, size, { scale: 0.88, offsetY: idleBob + u * 0.2, flipX });
        break;
      }

      case 'LEEPER': {
        if (enemy.isSleepingObstacle) {
          // Permanently sleeping Leeper blocker with subtle blue halo + Zzz!
          ctx.save();
          ctx.fillStyle = 'rgba(113, 221, 238, 0.22)';
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2 + u * 1.4, u * 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          this.drawSpriteCentered(ctx, 'LEEPER', x, y, size, {
            scale: 0.74,
            offsetY: u * 1.4,
            alpha: 0.88
          });

          const zFloat = (time * 1.8) % 3;
          ctx.save();
          ctx.fillStyle = '#71ddee';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.3;
          ctx.font = `bold ${Math.floor(u * 4.2)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10, y + u * 3.5 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10, y + u * 3.5 - zFloat * u * 2);
          ctx.restore();
        } else {
          // Awake hopping Leeper!
          const hop = -Math.abs(Math.sin(time * 7 + enemy.startX)) * (u * 1.8);
          this.drawSpriteCentered(ctx, 'LEEPER', x, y, size, {
            scale: 0.80,
            offsetY: hop + u * 0.5,
            flipX
          });
        }
        break;
      }
    }
  }

  // --- PROJECTILES & LASER BEAMS ---

  static drawMagicShot(ctx: CanvasRenderingContext2D, shot: MagicShot, size: number, time: number) {
    if (!shot.active) return;
    const x = shot.x * size;
    const y = shot.y * size;
    const u = size / 16;

    // Cyan aura halo
    ctx.save();
    ctx.fillStyle = 'rgba(113, 221, 238, 0.42)';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, u * 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Spinning pixel-art Shuriken!
    if (this.drawSpriteCentered(ctx, 'SHURIKEN', x, y, size, { scale: 0.52, rotation: time * 18 })) {
      return;
    }

    ctx.fillStyle = '#71ddee';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, u * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawFireball(ctx: CanvasRenderingContext2D, fb: Fireball, size: number, time: number) {
    if (!fb.active) return;
    const cx = fb.x * size + size / 2;
    const cy = fb.y * size + size / 2;
    const u = size / 16;
    const pulse = u * (4.6 + Math.sin(time * 28) * 0.7);

    ctx.save();
    // Dark outline
    ctx.fillStyle = this.PALETTES.OUTLINE;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse + u * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Crimson outer flame
    ctx.fillStyle = '#d14b34';
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fill();

    // Orange mid flame
    ctx.fillStyle = '#ff9554';
    ctx.beginPath();
    ctx.arc(cx, cy, pulse * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Bright yellow hot core
    ctx.fillStyle = '#ffe18d';
    ctx.beginPath();
    ctx.arc(cx, cy, pulse * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  static drawLaser(ctx: CanvasRenderingContext2D, laser: LaserBeam, size: number) {
    if (!laser.active) return;
    const u = size / 16;

    const startX = laser.startX * size + size / 2;
    const startY = laser.startY * size + size / 2;
    const endX = laser.endX * size + size / 2;
    const endY = laser.endY * size + size / 2;

    ctx.save();
    if (laser.sourceType === 'GOLG') {
      ctx.strokeStyle = '#d14b34';
      ctx.lineWidth = u * 6.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#ff9554';
      ctx.lineWidth = u * 4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#ffe18d';
      ctx.lineWidth = u * 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(224, 57, 76, 0.55)';
      ctx.lineWidth = u * 7;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#e0394c';
      ctx.lineWidth = u * 3.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = '#fff0ee';
      ctx.lineWidth = u * 1.8;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Mark the source only once the engine has emitted a beam.
      ctx.fillStyle = '#9e263d';
      ctx.fillRect(startX - u * 2.5, startY - u * 2.5, u * 5, u * 5);
      ctx.fillStyle = '#ff6577';
      ctx.fillRect(startX - u * 1.5, startY - u * 1.5, u * 3, u * 3);
      ctx.fillStyle = '#fff0ee';
      ctx.fillRect(startX - u * 0.5, startY - u * 0.5, u, u);
    }
    ctx.restore();
  }
}
