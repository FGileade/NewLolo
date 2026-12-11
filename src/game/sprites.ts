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
      ctx.fillStyle = 'rgba(40, 33, 32, 0.22)';
      ctx.fillRect(x, y + size - 1, size, 1);
      ctx.fillRect(x + size - 1, y, 1, size);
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

    // Subtle bevel keeps the puzzle grid visible over the tileset.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(x, y, size, u * 0.8);
    ctx.fillStyle = 'rgba(20, 27, 27, 0.08)';
    ctx.fillRect(x, y + size - u * 0.8, size, u * 0.8);

    const hash = (col * 17 + row * 31) % 19;

    if (theme === 'CASTLE') {
      // Sandy village / courtyard paving stones (Example 1-3 look)
      if (hash === 2 || hash === 9) {
        ctx.fillStyle = pal.FLOOR_ACCENT;
        ctx.fillRect(x + u * 3, y + u * 4, u * 5, u * 3);
        ctx.fillStyle = pal.FLOOR_LINE;
        ctx.fillRect(x + u * 3, y + u * 7, u * 5, u * 0.8);
      } else if (hash === 5 || hash === 14) {
        // Tiny pebble speckles
        ctx.fillStyle = pal.FLOOR_LINE;
        ctx.fillRect(x + u * 10, y + u * 11, u * 2, u * 1.5);
        ctx.fillStyle = '#fce2ca';
        ctx.fillRect(x + u * 4, y + u * 10, u * 1.5, u * 1.5);
      }
    } else if (theme === 'GARDENS') {
      // Grass blades & delicate meadow wildflowers (Example 4 & 5)
      if (hash % 4 === 0) {
        ctx.fillStyle = pal.FLOOR_ACCENT;
        ctx.fillRect(x + u * 3, y + u * 5, u * 1.2, u * 2.5);
        ctx.fillRect(x + u * 5, y + u * 4, u * 1.2, u * 3.5);
      }
      if (hash === 3) {
        this.drawSpriteCentered(ctx, 'FLOWER_WHITE', x, y, size, { scale: 0.42, alpha: 0.85 });
      } else if (hash === 13) {
        this.drawSpriteCentered(ctx, 'FLOWER_RED', x, y, size, { scale: 0.36, alpha: 0.8 });
      }
    } else if (theme === 'CRYSTAL_CAVERN') {
      // Flagstone cracks & glowing cyan specks
      if (hash % 5 === 0) {
        ctx.fillStyle = '#71ddee';
        ctx.fillRect(x + u * 6, y + u * 6, u * 1.5, u * 1.5);
      }
      if (hash % 3 === 1) {
        ctx.fillStyle = '#141b1b';
        ctx.fillRect(x + u * 2, y + u * 12, u * 5, u * 0.8);
      }
    } else if (theme === 'SUN_TEMPLE') {
      // Ancient sandstone temple tiles
      ctx.fillStyle = pal.FLOOR_LINE;
      ctx.fillRect(x + u * 2, y + u * 13, u * 12, u * 0.8);
      if (hash % 4 === 0) {
        ctx.fillStyle = pal.FLOOR_ACCENT;
        ctx.fillRect(x + u * 4, y + u * 4, u * 4, u * 2);
      }
    } else if (theme === 'SHADOW_TOWER') {
      // Royal crimson & gold carpet runner down the center
      if (col === 5) {
        ctx.fillStyle = this.PALETTES.SHADOW_TOWER.CARPET_MAIN;
        ctx.fillRect(x + u * 1.5, y, u * 13, size);
        ctx.fillStyle = this.PALETTES.SHADOW_TOWER.CARPET_BORDER;
        ctx.fillRect(x + u * 1.5, y, u * 1.4, size);
        ctx.fillRect(x + u * 13.1, y, u * 1.4, size);
        // Subtle diamond motif
        ctx.fillStyle = '#8f3e56';
        ctx.fillRect(x + u * 6.5, y + u * 6.5, u * 3, u * 3);
      }
    }
  }

  static drawGrass(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    row: number
  ) {
    const u = size / 16;
    const isEven = (col + row) % 2 === 0;

    // Vibrant emerald sanctuary tile (visually unmistakable safe zone against enemies!)
    ctx.fillStyle = isEven ? '#74a334' : '#56864c';
    ctx.fillRect(x, y, size, size);

    const surface = terrainTile(isEven ? 'grass' : 'grassAlternate', 'GARDENS');
    if (surface) {
      ctx.drawImage(surface, x, y, size, size);
      ctx.strokeStyle = '#a6c54b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      if ((col + row) % 3 === 0) {
        const tuft = terrainTile('tuft', 'GARDENS');
        if (tuft) ctx.drawImage(tuft, x + size * 0.32, y + size * 0.27, size * 0.4, size * 0.4);
      }
      return;
    }
    const grass = (col + row) % 3 === 0 ? 'GRASS_FLOWERS' : 'GRASS_PLAIN';
    if (this.drawSpriteCentered(ctx, grass, x, y, size, { scale: 1 })) {
      // Keep the safe tile distinguishable from a garden floor.
      ctx.strokeStyle = '#adbc3a';
      ctx.lineWidth = u;
      ctx.strokeRect(x + u / 2, y + u / 2, size - u, size - u);
      if ((col + row) % 3 === 0) {
        this.drawSpriteCentered(ctx, 'FOLHAGEM_TUFO', x, y, size, { scale: 0.63, offsetY: u * 2 });
      }
      return;
    }

    // Soft leaf border
    ctx.fillStyle = '#adbc3a';
    ctx.fillRect(x, y, size, u * 1.1);
    ctx.fillStyle = '#345a52';
    ctx.fillRect(x, y + size - u * 1.1, size, u * 1.1);

    // Crisp pixel grass tufts
    ctx.fillStyle = '#adbc3a';
    ctx.fillRect(x + u * 2.5, y + u * 4, u * 1.6, u * 3.5);
    ctx.fillRect(x + u * 4.5, y + u * 3, u * 1.6, u * 4.5);
    ctx.fillRect(x + u * 9.5, y + u * 9, u * 1.6, u * 3.5);
    ctx.fillRect(x + u * 11.5, y + u * 8, u * 1.6, u * 4.5);

    ctx.fillStyle = '#345a52';
    ctx.fillRect(x + u * 2.5, y + u * 7.5, u * 3.6, u * 1);
    ctx.fillRect(x + u * 9.5, y + u * 12.5, u * 3.6, u * 1);
  }

  static drawSand(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    row: number
  ) {
    const u = size / 16;
    const isEven = (col + row) % 2 === 0;

    // Warm golden desert sand (slows Lolo by 50%)
    ctx.fillStyle = isEven ? '#f1c471' : '#eecf9b';
    ctx.fillRect(x, y, size, size);

    const soil = terrainTile('earthAlternate', 'SUN_TEMPLE');
    if (soil) {
      ctx.drawImage(soil, x, y, size, size);
      ctx.fillStyle = 'rgba(255, 218, 136, 0.35)';
      ctx.fillRect(x, y, size, size);
    }
    // Subtle sand dune wave lines & granular speckles
    ctx.fillStyle = '#d78b4a';
    ctx.fillRect(x + u * 2, y + u * 4, u * 5, u * 1.1);
    ctx.fillRect(x + u * 8, y + u * 9.5, u * 5.5, u * 1.1);
    ctx.fillRect(x + u * 3, y + u * 13, u * 4, u * 1);

    ctx.fillStyle = '#ffe18d';
    ctx.fillRect(x + u * 2, y + u * 3, u * 5, u * 0.9);
    ctx.fillRect(x + u * 8, y + u * 8.5, u * 5.5, u * 0.9);

    ctx.fillStyle = '#a3754e';
    ctx.fillRect(x + u * 11, y + u * 3.5, u * 1.3, u * 1.3);
    ctx.fillRect(x + u * 4, y + u * 9, u * 1.3, u * 1.3);
  }

  static drawWall(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    theme: WorldTheme,
    isPerimeter: boolean = false
  ) {
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;
    const u = size / 16;

    ctx.fillStyle = this.PALETTES.OUTLINE;
    ctx.fillRect(x, y, size, size);
    const masonry = terrainTile('wall', theme);
    if (masonry) {
      ctx.drawImage(masonry, x, y, size, size);
      ctx.fillStyle = 'rgba(23, 27, 39, 0.33)';
      ctx.fillRect(x, y + size * 0.72, size, size * 0.28);
      ctx.fillStyle = 'rgba(255, 230, 187, 0.18)';
      ctx.fillRect(x, y, size, 2);
      return;
    }
    const wall = (Math.round(x / size) + 3 * Math.round(y / size)) % 4 === 0
      ? 'CASTLE_WALL_MOSS' : 'CASTLE_WALL';
    if (theme === 'CASTLE' && this.drawSpriteCentered(ctx, wall, x, y, size, { scale: 1 })) {
      // The cap catches light, while the vertical face recedes toward the floor.
      ctx.fillStyle = 'rgba(255, 234, 194, 0.18)';
      ctx.fillRect(x, y, size, Math.round(size * 0.14));
      ctx.fillStyle = 'rgba(13, 24, 45, 0.28)';
      ctx.fillRect(x, y + Math.round(size * 0.72), size, Math.round(size * 0.28));
      return;
    }
    if (this.drawSpriteCentered(ctx, 'WALL_STONE', x, y, size, { scale: 1 })) {
      ctx.fillStyle = pal.WALL_TOP;
      ctx.save();
      ctx.globalAlpha *= theme === 'CASTLE' ? 0.1 : 0.25;
      ctx.fillRect(x, y, size, size);
      ctx.restore();
      if (!isPerimeter) {
        ctx.strokeStyle = this.PALETTES.OUTLINE;
        ctx.lineWidth = u;
        ctx.strokeRect(x + u / 2, y + u / 2, size - u, size - u);
      }
      return;
    }

    // Masonry inner face
    ctx.fillStyle = pal.WALL_MAIN;
    ctx.fillRect(x + u * 1, y + u * 1, size - u * 2, size - u * 2);

    // Bright top bevel (3D top-down RPG ledge)
    ctx.fillStyle = pal.WALL_TOP;
    ctx.fillRect(x + u * 1, y + u * 1, size - u * 2, u * 3.5);

    // Lower front wall shadow band
    ctx.fillStyle = pal.WALL_SHADOW;
    ctx.fillRect(x + u * 1, y + u * 9.5, size - u * 2, u * 5.5);

    // Crisp dark masonry mortar lines
    ctx.fillStyle = pal.WALL_DEEP;
    ctx.fillRect(x + u * 1, y + u * 4.5, size - u * 2, u * 1.1);
    ctx.fillRect(x + u * 1, y + u * 9.5, size - u * 2, u * 1.1);

    // Brick seams
    ctx.fillRect(x + u * 7.5, y + u * 5.5, u * 1.1, u * 4);
    ctx.fillRect(x + u * 4, y + u * 10.5, u * 1.1, u * 4.5);
    ctx.fillRect(x + u * 11.5, y + u * 10.5, u * 1.1, u * 4.5);

    // Subtle interior cast shadow
    if (!isPerimeter) {
      ctx.fillStyle = 'rgba(20, 27, 27, 0.25)';
      ctx.fillRect(x + u * 1, y + size - u * 2, size - u * 2, u * 1);
    }
  }

  static drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: WorldTheme) {
    const u = size / 16;
    this.drawFloor(ctx, x, y, size, 0, 0, theme);
    this.drawShadow(ctx, x + size / 2, y + u * 13.5, u * 6.2, u * 2.5);

    let key: SpriteKey = 'TREE_LUSH';
    if (theme === 'CRYSTAL_CAVERN') key = 'CRYSTAL_PURPLE';
    else if (theme === 'SUN_TEMPLE') key = 'CRYSTAL_RED';
    else if (theme === 'SHADOW_TOWER') key = 'TORCH_SCROLL';
    else if (theme === 'CASTLE') key = 'BUSH_GREEN';

    const tree = terrainTile('tree', theme);
    if (tree && (theme === 'CASTLE' || theme === 'GARDENS')) {
      ctx.drawImage(tree, x, y, size, size);
      return;
    }

    if ((theme === 'CASTLE' || theme === 'GARDENS') &&
        this.drawSpriteCentered(ctx, 'FOLHAGEM_ARVORE', x, y, size, { scale: 1 })) return;

    if (this.drawSpriteCentered(ctx, key, x, y, size, { scale: 0.98, offsetY: -u * 0.5 })) {
      return;
    }

    // Fallback before image loads
    ctx.fillStyle = '#56864c';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, u * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: WorldTheme) {
    const u = size / 16;
    this.drawFloor(ctx, x, y, size, 0, 0, theme);
    this.drawShadow(ctx, x + size / 2, y + u * 13.5, u * 6, u * 2.4);

    const rock = terrainTile('rock', theme);
    if (rock) {
      ctx.drawImage(rock, x, y, size, size);
      return;
    }

    let key: SpriteKey = 'BOULDER_STONE';
    if (theme === 'CRYSTAL_CAVERN') key = 'BOULDER_DARK';
    else if (theme === 'SUN_TEMPLE') key = 'BOULDER_CLAY';
    else if (theme === 'SHADOW_TOWER') key = 'STATUE_TOAD';

    if (this.drawSpriteCentered(ctx, key, x, y, size, { scale: 0.92 })) {
      return;
    }

    ctx.fillStyle = '#8e7c73';
    ctx.fillRect(x + u * 2, y + u * 2, u * 12, u * 12);
  }

  static drawWater(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    time: number,
    theme: WorldTheme,
    isLava: boolean = false
  ) {
    const pal = this.PALETTES[theme] || this.PALETTES.CASTLE;
    const u = size / 16;

    if (isLava || theme === 'SUN_TEMPLE') {
      // Molten Lava Canal using Palette row 2 & 0
      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_DEEP;
      ctx.fillRect(x, y, size, size);

      const wave = Math.sin(time * 3.5 + x * 0.08) * (u * 1.8);
      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_MAIN;
      ctx.fillRect(x, y + u * 2.5 + wave * 0.5, size, u * 10);

      ctx.fillStyle = this.PALETTES.SUN_TEMPLE.LAVA_LIGHT;
      ctx.fillRect(x + u * 2, y + u * 5 + wave * 0.4, u * 5, u * 1.8);
      ctx.fillRect(x + u * 9, y + u * 10 - wave * 0.4, u * 4, u * 1.6);

      // Dark volcanic rim
      ctx.fillStyle = this.PALETTES.OUTLINE;
      ctx.fillRect(x, y, size, u * 1);
      ctx.fillRect(x, y + size - u * 1, size, u * 1);
      return;
    }

    // Crisp Ninja Adventure cerulean water (matching Example_5 lake!)
    ctx.fillStyle = pal.WATER_DEEP;
    ctx.fillRect(x, y, size, size);

    ctx.fillStyle = pal.WATER;
    ctx.fillRect(x, y + u * 1.5, size, size - u * 3);

    // Animated wave glints
    const waveShift = Math.floor((time * 4 + (x + y) * 0.05) % 16);
    ctx.fillStyle = pal.WATER_LIGHT;
    ctx.fillRect(x + ((waveShift * u) % (size - u * 5)), y + u * 5, u * 5, u * 1.4);
    ctx.fillRect(x + (((waveShift + 8) * u) % (size - u * 5)), y + u * 10.5, u * 4, u * 1.4);

    // Top & bottom shoreline foam
    ctx.fillStyle = pal.WATER_FOAM;
    ctx.fillRect(x, y + u * 1, size, u * 1.2);
    ctx.fillStyle = this.PALETTES.OUTLINE;
    ctx.fillRect(x, y, size, u * 0.9);
    ctx.fillRect(x, y + size - u * 0.9, size, u * 0.9);
  }

  static drawBridge(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isVertical: boolean, theme: WorldTheme) {
    const u = size / 16;
    this.drawWater(ctx, x, y, size, 0, theme);

    const wood = terrainTile('wood', theme);
    if (wood) {
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      if (!isVertical) ctx.rotate(Math.PI / 2);
      ctx.drawImage(wood, -size * 0.4, -size / 2, size * 0.8, size);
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

    const gate = isOpen ? 'CASTLE_GATE_OPEN' : 'CASTLE_GATE_CLOSED';
    if (theme === 'CASTLE' && this.drawSpriteCentered(ctx, gate, x, y, size, { scale: 1 })) return;

    if (!isOpen) {
      // Locked Golden Keyhole Block sprite!
      if (this.drawSpriteCentered(ctx, 'LOCK_BLOCK', x, y, size, { scale: 0.96 })) {
        return;
      }
      ctx.fillStyle = '#f1c471';
      ctx.fillRect(x + u * 2, y + u * 2, u * 12, u * 12);
    } else {
      // Open passage doorway with warm radiant glow
      this.drawSpriteCentered(ctx, 'DOOR_CAVE', x, y, size, { scale: 0.98 });

      const grad = ctx.createLinearGradient(x, y + size, x, y);
      grad.addColorStop(0, 'rgba(255, 225, 141, 0.05)');
      grad.addColorStop(1, 'rgba(255, 225, 141, 0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + u * 2, y + u * 2, u * 12, u * 13);
    }
  }

  static drawCastleDecor(ctx: CanvasRenderingContext2D, tile: number, time: number) {
    for (const col of [2, 10]) {
      this.drawSpriteCentered(ctx, 'CASTLE_BANNER', col * tile, 0, tile);
    }
    for (const col of [4, 8]) {
      const x = col * tile;
      this.drawWarmLight(ctx, x + tile / 2, tile * 0.45, tile * 1.9, 0.23 + Math.sin(time * 9 + col) * 0.035);
      this.drawSpriteCentered(ctx, 'CASTLE_TORCH', x, 0, tile);
    }
  }

  static drawCastleFloorLight(ctx: CanvasRenderingContext2D, grid: readonly (readonly string[])[], size: number) {
    for (const column of [3, 7]) {
      this.drawWarmLight(ctx, (column + 0.5) * size, 0, size * 2.3, 0.22);
    }

    // The light comes from above-left; walls cast short shadows onto nearby floor.
    const shadowSteps = ['rgba(18, 25, 45, 0.26)', 'rgba(18, 25, 45, 0.14)', 'rgba(18, 25, 45, 0.06)'];
    const band = Math.max(1, Math.round(size / 10));
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const tile = grid[row][col];
        if (tile !== 'EMPTY') continue;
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

    this.drawShadow(ctx, x + size / 2, y + u * 13.5, u * 5, u * 2);

    const floatY = Math.sin(time * 5 + heart.x + heart.y) * (u * 1.1);

    this.drawWarmLight(ctx, x + size / 2, y + size / 2 + floatY, size * 0.68, 0.22);

    // Cyan glow if the heart grants magic shots
    if (heart.shotsGranted > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(113, 221, 238, 0.35)';
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2 + floatY, u * 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.drawSpriteCentered(ctx, 'HEART_FULL', x, y, size, { scale: 0.86, offsetY: floatY })) {
      // Small magic indicator badge when heart grants shots
      if (heart.shotsGranted > 0) {
        this.drawSpriteCentered(ctx, 'SHURIKEN', x + u * 5, y + u * 4.5, size, {
          scale: 0.38,
          rotation: time * 4
        });
      }
      return;
    }

    // Fallback
    ctx.fillStyle = '#e0394c';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2 + floatY, u * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawEmeraldFramer(ctx: CanvasRenderingContext2D, block: EmeraldFramer, size: number, theme: WorldTheme) {
    const x = block.renderX * size;
    const y = block.renderY * size;
    const u = size / 16;

    this.drawShadow(ctx, x + size / 2, y + u * 14, u * 6.4, u * 2.6);

    if (theme === 'CASTLE') {
      this.drawShadow(ctx, x + size * 0.53, y + u * 14, u * 5.4, u * 1.35);
      if (this.drawSpriteCentered(ctx, 'CASTLE_BLOCK', x, y, size, { offsetY: -u * 0.45 })) return;
    }

    // Pushable crate with an inlaid jewel.
    if (this.drawSpriteCentered(ctx, 'CRATE_BLOCK', x, y, size, { scale: 0.94 })) {
      this.drawSpriteCentered(ctx, 'JEWEL_BLUE', x, y, size, { scale: 0.44, offsetY: -u * 0.4 });
      return;
    }

    // Fallback
    ctx.fillStyle = '#d3865f';
    ctx.fillRect(x + u * 2, y + u * 2, u * 12, u * 12);
  }

  static drawChest(ctx: CanvasRenderingContext2D, chest: JewelChest, size: number, time: number, theme: WorldTheme) {
    const x = chest.x * size;
    const y = chest.y * size;
    const u = size / 16;

    this.drawShadow(ctx, x + size / 2, y + u * 13.8, u * 6.2, u * 2.4);

    const closedSprite = theme === 'CASTLE' ? 'CASTLE_CHEST_CLOSED' : 'CHEST_CLOSED';
    const openSprite = theme === 'CASTLE' ? 'CASTLE_CHEST_OPEN' : 'CHEST_OPEN';
    if (theme === 'CASTLE') this.drawShadow(ctx, x + size / 2, y + u * 14, u * 4.5, u * 1.25);
    if (!chest.isCollected) this.drawWarmLight(ctx, x + size / 2, y + size / 2, size, chest.isOpen ? 0.42 : 0.12);

    if (!chest.isOpen) {
      if (this.drawSpriteCentered(ctx, closedSprite, x, y, size, { scale: 0.92 })) return;
    } else if (!chest.isCollected) {
      // Radiant golden aura behind open chest
      ctx.save();
      ctx.fillStyle = 'rgba(255, 225, 141, 0.32)';
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, u * 7.2 + Math.sin(time * 6) * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.drawSpriteCentered(ctx, openSprite, x, y, size, { scale: 0.92 });

      // Floating Magical Blue Jewel hovering over open chest!
      const floatY = -u * 4.5 + Math.sin(time * 5.5) * (u * 1.6);
      this.drawSpriteCentered(ctx, 'JEWEL_BLUE', x, y, size, { scale: 0.65, offsetY: floatY });
      return;
    } else {
      if (this.drawSpriteCentered(ctx, openSprite, x, y, size, { scale: 0.92, alpha: 0.72 })) return;
    }

    ctx.fillStyle = '#e0394c';
    ctx.fillRect(x + u * 2, y + u * 3, u * 12, u * 10);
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

    this.drawShadow(ctx, x + size / 2, y + u * 14.2, u * 5.8, u * 2.4);
    this.drawShadow(ctx, x + size / 2, y + u * 14.2, u * 3.8, u * 1.2);

    const pose = player.isPushing ? 'push' : player.isMoving ? 'walk' : 'idle';
    const heroKey = spriteAtlas.getHeroAnimationKey(
      heroSkin, player.dir, pose, player.moveProgress, player.isDead ? 0 : time,
    );

    if (player.isDead) {
      this.drawSpriteCentered(ctx, heroKey, x, y, size, {
        scale: 0.9,
        rotation: Math.PI,
        alpha: 0.75
      });
      return;
    }

    const hop = player.isVictory ? -Math.abs(Math.sin(time * 10)) * (u * 4) : 0;
    const scale = 1.12;
    // The feet line is at y=38 in each 40-pixel atlas frame.
    const feetOffset = u * 14.2 - size / 2 - Math.round(size * scale) * (38 / 40 - 0.5);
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
    const baseY = y + size * 0.91;
    this.drawShadow(ctx, x + size / 2, baseY, size * 0.24, size * 0.09);
    const halo = attackFrame >= 0 ? spriteAtlas.getSprite(`M1_MEDUSA_HALO_${attackFrame}`) : null;
    if (halo) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      const diameter = size * 1.25;
      ctx.drawImage(halo, x + (size - diameter) / 2, y + size * 0.49 - diameter / 2, diameter, diameter);
      ctx.restore();
    }
    ctx.drawImage(sprite, x, baseY - size * 44 / 48, size, size);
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
        if (this.drawSpriteCentered(ctx, 'RAFT_BOAT', x, y, size, { scale: 1.05, offsetY: bob, alpha: blinkAlpha })) {
          return;
        }
      }

      this.drawShadow(ctx, x + size / 2 + wobble, y + u * 14, u * 5.2, u * 2.2);

      if (!enemy.isInWater && enemy.type === 'SNAKEY' &&
          this.drawSpriteCentered(ctx, 'SNAKEY_OVO', x, y, size, { scale: 1, offsetX: wobble })) {
        return;
      }

      // Cute Glowing Spirit Capsule / Egg from preview-part-1
      if (this.drawSpriteCentered(ctx, 'EGG_SPIRIT', x, y, size, { scale: 0.9, offsetX: wobble })) {
        return;
      }

      // Fallback egg
      ctx.fillStyle = '#fce2ca';
      ctx.beginPath();
      ctx.ellipse(x + size / 2 + wobble, y + size / 2, u * 5, u * 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    this.drawShadow(ctx, x + size / 2, y + u * 14, u * 5.6, u * 2.3);

    const idleBob = Math.sin(time * 4 + enemy.startX + enemy.startY) * (u * 0.7);
    const flipX = enemy.dir === 'LEFT';

    switch (enemy.type) {
      case 'SNAKEY': {
        const frame = Math.floor(time * 1000 / 180) % 4;
        if (!this.drawSpriteCentered(ctx, ('SNAKEY_FRAME_' + frame) as SpriteKey, x, y, size, { scale: 1, flipX })) {
          this.drawSpriteCentered(ctx, 'SNAKEY', x, y, size, { scale: 0.94, offsetY: idleBob, flipX });
        }
        break;
      }

      case 'GOLG': {
        const key: SpriteKey = enemy.isAwake ? 'GOLG_FIRE' : 'GOLG_DRAGON';
        this.drawSpriteCentered(ctx, key, x, y, size, {
          scale: 0.96,
          offsetY: enemy.isAwake ? Math.sin(time * 12) * u : 0,
          flipX
        });

        // Directional facing indicator pip so player sees Golg's exact firing lane!
        let gx = x + size / 2;
        let gy = y + size / 2;
        if (enemy.dir === 'UP') gy -= u * 7;
        else if (enemy.dir === 'DOWN') gy += u * 7;
        else if (enemy.dir === 'LEFT') gx -= u * 7;
        else if (enemy.dir === 'RIGHT') gx += u * 7;
        ctx.save();
        ctx.fillStyle = enemy.isAwake ? '#ff9554' : '#f1c471';
        ctx.strokeStyle = this.PALETTES.OUTLINE;
        ctx.lineWidth = u * 0.8;
        ctx.beginPath();
        ctx.arc(gx, gy, u * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (!enemy.isAwake) {
          const zFloat = (time * 2.2) % 3;
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.4;
          ctx.font = `bold ${Math.floor(u * 5.2)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.restore();
        }
        break;
      }

      case 'MEDUSA': {
        this.drawShadow(ctx, x + size / 2, y + u * 14.5, u * 5.4, u * 2);
        this.drawSpriteCentered(ctx, 'MEDUSA_EYE', x, y, size, { scale: 0.96 });
        break;
      }

      case 'DON_MEDUSA': {
        this.drawShadow(ctx, x + size / 2, y + u * 14.5, u * 5, u * 1.8);
        const row = { DOWN: 0, LEFT: 1, RIGHT: 2, UP: 3 }[enemy.dir];
        const elapsed = laser?.active && laser.sourceType === 'DON_MEDUSA' &&
          laser.startX === enemy.x && laser.startY === enemy.y ? 420 - laser.timer : -1;
        const attack = elapsed >= 0 && elapsed < 320 ? Math.floor(elapsed / 80) : -1;
        const patrol = Math.floor(time * 1000 / 120) % 4;
        const frame = attack >= 0 && row === 0 ? 16 + attack : row * 4 + patrol;
        if (this.drawSpriteCentered(ctx, ('DON_MEDUSA_FRAME_' + frame) as SpriteKey, x, y, size, { scale: 1 })) {
          if (attack >= 0) {
            this.drawSpriteCentered(ctx, ('DON_MEDUSA_HALO_' + attack) as SpriteKey, x, y, size, {
              scale: 1.12, offsetX: (row === 1 ? -0.2 : row === 2 ? 0.2 : 0) * size,
              offsetY: -size * 0.23, alpha: 0.75
            });
          }
          break;
        }
        const hover = Math.sin(time * 6) * (u * 1.5);
        this.drawSpriteCentered(ctx, 'DON_MEDUSA', x, y, size, { scale: 0.98, offsetY: hover });
        break;
      }

      case 'SKULL': {
        this.drawSpriteCentered(ctx, 'SKULL', x, y, size, {
          scale: 0.94,
          offsetY: enemy.isAwake ? Math.sin(time * 10) * u : 0,
          alpha: enemy.isAwake ? 1 : 0.85
        });

        if (!enemy.isAwake) {
          const zFloat = (time * 2) % 3;
          ctx.save();
          ctx.fillStyle = '#b8dce5';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.3;
          ctx.font = `bold ${Math.floor(u * 4.8)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10.5, y + u * 3 - zFloat * u * 2);
          ctx.restore();
        }
        break;
      }

      case 'ALMA': {
        this.drawSpriteCentered(ctx, 'ALMA', x, y, size, {
          scale: 0.96,
          rotation: enemy.isRolling ? time * 16 : 0,
          flipX
        });
        break;
      }

      case 'ROCKY': {
        this.drawSpriteCentered(ctx, 'ROCKY', x, y, size, { scale: 0.98, offsetY: idleBob, flipX });
        break;
      }

      case 'LEEPER': {
        if (enemy.isSleepingObstacle) {
          // Permanently sleeping Leeper blocker with subtle blue halo + Zzz!
          ctx.save();
          ctx.fillStyle = 'rgba(113, 221, 238, 0.22)';
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2 + u * 1.5, u * 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          this.drawSpriteCentered(ctx, 'LEEPER', x, y, size, {
            scale: 0.88,
            offsetY: u * 1.2,
            alpha: 0.88
          });

          const zFloat = (time * 1.8) % 3;
          ctx.save();
          ctx.fillStyle = '#71ddee';
          ctx.strokeStyle = this.PALETTES.OUTLINE;
          ctx.lineWidth = u * 1.3;
          ctx.font = `bold ${Math.floor(u * 4.6)}px 'Press Start 2P', monospace`;
          ctx.strokeText('Z', x + u * 10, y + u * 3.5 - zFloat * u * 2);
          ctx.fillText('Z', x + u * 10, y + u * 3.5 - zFloat * u * 2);
          ctx.restore();
        } else {
          // Awake hopping Leeper!
          const hop = -Math.abs(Math.sin(time * 7 + enemy.startX)) * (u * 2.2);
          this.drawSpriteCentered(ctx, 'LEEPER', x, y, size, {
            scale: 0.95,
            offsetY: hop,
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
    ctx.arc(x + size / 2, y + size / 2, u * 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Spinning pixel-art Shuriken!
    if (this.drawSpriteCentered(ctx, 'SHURIKEN', x, y, size, { scale: 0.72, rotation: time * 18 })) {
      return;
    }

    ctx.fillStyle = '#71ddee';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, u * 3, 0, Math.PI * 2);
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
