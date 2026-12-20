import { terrainReady, terrainTile } from '../game/terrainArt';
/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Game Canvas Component
 * Runs an isolated 60fps requestAnimationFrame loop reading directly from liveRef
 * with smooth sub-tile interpolation, Special Power target reticle, and pixel-art sprites
 */

import React, { useRef, useEffect } from 'react';
import { LiveRenderState, Particle } from '../game/types';
import { GBASpriteRenderer } from '../game/sprites';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';

const COURTYARD_GRASS = [
  [0.16, 1.35], [0.27, 1.45], [0.17, 6.54],
  [2.2, 0.23], [2.31, 0.31], [8.59, 0.27], [8.73, 0.31],
  [2.87, 4.05], [3.02, 4.13], [7.99, 8.06], [8.12, 8.14],
  [0.25, 10.88], [0.42, 10.82], [3.02, 10.9], [3.19, 10.84],
  [10.39, 10.85], [10.55, 10.9], [10.79, 6.45], [10.86, 6.58],
] as const;

function engraveCourtyardFloor(tileSize: number, image?: HTMLCanvasElement) {
  const floor = document.createElement('canvas');
  floor.width = floor.height = tileSize * 11;
  const ctx = floor.getContext('2d');
  if (!ctx) return image;
  ctx.fillStyle = '#bd8044';
  ctx.fillRect(0, 0, floor.width, floor.height);
  if (image) {
    ctx.imageSmoothingQuality = 'high';
    const alternate = terrainTile('earthAlternate', 'CASTLE') ?? image;
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 11; col++) {
        ctx.drawImage((row * 7 + col) % 5 === 0 ? alternate : image, col * tileSize, row * tileSize, tileSize, tileSize);
      }
    }
  }

  for (let line = 1; line < 11; line++) {
    const edge = line * tileSize;
    for (let cell = 0; cell < 11; cell++) {
      const variation = (line * 13 + cell * 7) % 5;
      const start = cell * tileSize + 1 + variation * 0.45;
      const length = tileSize - 3 - variation;
      // Dark groove and a thin warm lip, with gaps at the crossings.
      ctx.fillStyle = `rgba(82, 47, 25, ${0.16 + variation * 0.025})`;
      ctx.fillRect(start, edge - 1, length, 1);
      ctx.fillRect(edge - 1, start, length, 1);
      ctx.fillStyle = 'rgba(255, 219, 160, 0.20)';
      ctx.fillRect(start, edge, length, 1);
      ctx.fillRect(edge, start, length, 1);
    }
  }
  return floor;
}

function drawCourtyardGrass(ctx: CanvasRenderingContext2D, tile: number, time: number) {
  COURTYARD_GRASS.forEach(([col, row], index) => {
    const x = col * tile;
    const y = row * tile;
    const height = tile * (0.18 + (index % 3) * 0.026);
    const sway = Math.sin(time * 1.7 + index * 1.2) * height * 0.18;
    const colors = ['#475b2e', '#637a3e', '#8c9d50'];
    colors.forEach((color, blade) => {
      const spread = blade - 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + spread * height * 0.21, y);
      ctx.quadraticCurveTo(x + spread * height * 0.34, y - height * 0.55,
        x + spread * height * 0.65 + sway, y - height * (blade === 1 ? 1 : 0.72));
      ctx.quadraticCurveTo(x + spread * height * 0.19 + sway, y - height * 0.38,
        x + (spread + 0.25) * height * 0.21, y);
      ctx.fill();
    });
  });
}

interface GameCanvasProps {
  liveRef: React.MutableRefObject<LiveRenderState>;
  crtEnabled: boolean;
  heroSkin: HeroSkin;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ liveRef, crtEnabled, heroSkin }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const heroSkinRef = useRef<HeroSkin>(heroSkin);
  heroSkinRef.current = heroSkin;

  useEffect(() => {
    spriteAtlas.load();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const TILES_COUNT = 13;
    const TILE_SIZE = 36;
    let courtyardFloor = engraveCourtyardFloor(TILE_SIZE);
    void terrainReady().then(loaded => {
      if (loaded) courtyardFloor = engraveCourtyardFloor(TILE_SIZE, terrainTile('earth', 'CASTLE'));
    });
    const LOGICAL_WIDTH = TILES_COUNT * TILE_SIZE;
    const LOGICAL_HEIGHT = TILES_COUNT * TILE_SIZE;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;

    let animId: number;
    let lastTime = performance.now();
    const prevVanished = new Set<string>();
    let lastRoomId = -1;

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const time = now / 1000;

      const {
        currentLevel,
        grid,
        player,
        hearts,
        emeralds,
        chest,
        enemies,
        magicShot,
        fireballs,
        laserBeam
      } = liveRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = false;

      // Clear background
      ctx.fillStyle = '#141b1b';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      const theme = currentLevel.theme || 'CASTLE';
      const illustratedCourtyard = currentLevel.id === 2;

      const isBorderWall = (c: number, r: number) => {
        if (c < 0 || c >= TILES_COUNT || r < 0 || r >= TILES_COUNT) return true;
        if (r === 0 && c === 6) return false; // Exit door arch
        if (c === 0 || c === TILES_COUNT - 1 || r === 0 || r === TILES_COUNT - 1) return true;
        return grid[r - 1]?.[c - 1] === 'WALL';
      };

      // 1. Draw Outer Perimeter Walls & Exit Door (connected seamlessly to interior walls!)
      for (let c = 0; c < TILES_COUNT; c++) {
        for (let r = 0; r < TILES_COUNT; r++) {
          const isBorder = c === 0 || c === TILES_COUNT - 1 || r === 0 || r === TILES_COUNT - 1;
          if (isBorder) {
            if (r === 0 && c === 6) {
              GBASpriteRenderer.drawExitDoor(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, chest.isCollected, theme);
            } else {
              GBASpriteRenderer.drawWall(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, theme, true, {
                n: isBorderWall(c, r - 1),
                s: isBorderWall(c, r + 1),
                e: isBorderWall(c + 1, r),
                w: isBorderWall(c - 1, r),
              });
            }
          }
        }
      }

      GBASpriteRenderer.drawWorldWallDecor(ctx, TILE_SIZE, time, theme);

      // Playfield offset inside perimeter (1 tile margin)
      ctx.save();
      ctx.translate(TILE_SIZE, TILE_SIZE);

      if (illustratedCourtyard) {
        ctx.imageSmoothingEnabled = true;
        if (courtyardFloor) ctx.drawImage(courtyardFloor, 0, 0, TILE_SIZE * 11, TILE_SIZE * 11);
        ctx.imageSmoothingEnabled = false;
        // The threshold continues the existing gate into the painted courtyard.
        ctx.fillStyle = '#766b60';
        ctx.fillRect(TILE_SIZE * 5.08, 0, TILE_SIZE * 0.84, TILE_SIZE * 0.2);
        ctx.fillStyle = '#a39480';
        ctx.fillRect(TILE_SIZE * 5.08, TILE_SIZE * 0.16, TILE_SIZE * 0.84, TILE_SIZE * 0.05);
      }

      const tileAt = (c: number, r: number) => {
        if (c < 0 || c >= 11 || r < 0 || r >= 11) {
          return r === -1 && c === 5 ? 'EMPTY' : 'WALL';
        }
        return grid[r]?.[c] || 'EMPTY';
      };
      const isLiquid = (t: string) => t === 'WATER' || t === 'LAVA' || t === 'BRIDGE_H' || t === 'BRIDGE_V';
      const maskFor = (c: number, r: number, pred: (t: string) => boolean) => ({
        n: pred(tileAt(c, r - 1)),
        s: pred(tileAt(c, r + 1)),
        e: pred(tileAt(c + 1, r)),
        w: pred(tileAt(c - 1, r)),
      });

      // 2. Draw Flat Floor & Terrain Tiles (auto-tiled edges + queue vertical props for Y-depth sorting)
      const depthQueue: Array<{ footY: number; priority: number; draw: () => void }> = [];

      for (let r = 0; r < 11; r++) {
        for (let c = 0; c < 11; c++) {
          const tile = grid[r]?.[c] || 'EMPTY';
          const px = c * TILE_SIZE;
          const py = r * TILE_SIZE;

          if (tile === 'WALL') {
            GBASpriteRenderer.drawWall(ctx, px, py, TILE_SIZE, theme, false, maskFor(c, r, t => t === 'WALL'));
          } else if (tile === 'GRASS') {
            GBASpriteRenderer.drawGrass(ctx, px, py, TILE_SIZE, c, r, maskFor(c, r, t => t === 'GRASS'));
          } else if (tile === 'SAND') {
            GBASpriteRenderer.drawSand(ctx, px, py, TILE_SIZE, c, r, maskFor(c, r, t => t === 'SAND'));
          } else if (tile === 'TREE') {
            if (!illustratedCourtyard) GBASpriteRenderer.drawFloor(ctx, px, py, TILE_SIZE, c, r, theme);
            depthQueue.push({
              footY: r + 0.52,
              priority: 2,
              draw: () => GBASpriteRenderer.drawTree(ctx, px, py, TILE_SIZE, theme, true),
            });
          } else if (tile === 'ROCK') {
            if (!illustratedCourtyard) GBASpriteRenderer.drawFloor(ctx, px, py, TILE_SIZE, c, r, theme);
            depthQueue.push({
              footY: r + 0.50,
              priority: 2,
              draw: () => GBASpriteRenderer.drawRock(ctx, px, py, TILE_SIZE, theme, true),
            });
          } else if (tile === 'WATER') {
            GBASpriteRenderer.drawWater(ctx, px, py, TILE_SIZE, time, theme, false, maskFor(c, r, isLiquid));
          } else if (tile === 'LAVA') {
            GBASpriteRenderer.drawWater(ctx, px, py, TILE_SIZE, time, theme, true, maskFor(c, r, isLiquid));
          } else if (tile === 'BRIDGE_H') {
            GBASpriteRenderer.drawBridge(ctx, px, py, TILE_SIZE, false, theme, time, maskFor(c, r, isLiquid));
          } else if (tile === 'BRIDGE_V') {
            GBASpriteRenderer.drawBridge(ctx, px, py, TILE_SIZE, true, theme, time, maskFor(c, r, isLiquid));
          } else if (tile === 'ARROW_UP') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'UP', theme);
          } else if (tile === 'ARROW_DOWN') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'DOWN', theme);
          } else if (tile === 'ARROW_LEFT') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'LEFT', theme);
          } else if (tile === 'ARROW_RIGHT') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'RIGHT', theme);
          } else if (!illustratedCourtyard) {
            GBASpriteRenderer.drawFloor(ctx, px, py, TILE_SIZE, c, r, theme);
          }
        }
      }

      GBASpriteRenderer.drawRoomLighting(ctx, grid, TILE_SIZE, theme);
      if (illustratedCourtyard) drawCourtyardGrass(ctx, TILE_SIZE, reducedMotion.matches ? 0 : time);

      // 2b. Highlight valid Special Power target tile directly in front of Lolo!
      if (player.powerAvailable && !player.powerUsed && player.powerType && !player.isDead && !player.isVictory) {
        const dx = player.dir === 'RIGHT' ? 1 : player.dir === 'LEFT' ? -1 : 0;
        const dy = player.dir === 'DOWN' ? 1 : player.dir === 'UP' ? -1 : 0;
        const tx = player.x + dx;
        const ty = player.y + dy;
        if (tx >= 0 && tx < 11 && ty >= 0 && ty < 11) {
          const targetTile = grid[ty][tx];
          const isValid =
            (player.powerType === 'HAMMER' && targetTile === 'ROCK') ||
            (player.powerType === 'BRIDGE' && (targetTile === 'WATER' || targetTile === 'LAVA')) ||
            (player.powerType === 'ARROW_ROTATE' && targetTile.startsWith('ARROW_'));

          if (isValid) {
            const pulse = 0.55 + Math.sin(time * 9) * 0.35;
            ctx.save();
            ctx.strokeStyle = `rgba(255, 225, 141, ${pulse})`;
            ctx.lineWidth = 3;
            ctx.strokeRect(tx * TILE_SIZE + 2, ty * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.fillStyle = `rgba(255, 225, 141, ${pulse * 0.2})`;
            ctx.fillRect(tx * TILE_SIZE + 2, ty * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.restore();
          }
        }
      }

      // 3. Draw Water Egg Rafts underneath Lolo so Lolo stands cleanly ON TOP of the boat!
      enemies.forEach(en => {
        if (en.isEgg && en.isInWater) {
          GBASpriteRenderer.drawEnemy(ctx, en, TILE_SIZE, time, laserBeam);
        }
      });

      // Draw the courtyard beam behind the Medusa so it does not cover her eyes.
      const courtyardBeam = illustratedCourtyard && laserBeam?.sourceType === 'MEDUSA' && laserBeam.active ? laserBeam : null;
      if (courtyardBeam) GBASpriteRenderer.drawLaser(ctx, courtyardBeam, TILE_SIZE);

      // 4-8. Queue Collectibles, Chest, Pushable Blocks, Land Enemies & Hero for true Y-depth sorting
      hearts.forEach(h => {
        if (!h.collected) {
          depthQueue.push({
            footY: h.y + 0.42,
            priority: 1,
            draw: () => GBASpriteRenderer.drawHeartFramer(ctx, h, TILE_SIZE, time),
          });
        }
      });

      depthQueue.push({
        footY: chest.y + 0.48,
        priority: 2,
        draw: () => GBASpriteRenderer.drawChest(ctx, chest, TILE_SIZE, time, theme),
      });

      emeralds.forEach(e => {
        depthQueue.push({
          footY: e.renderY + 0.50,
          priority: 3,
          draw: () => GBASpriteRenderer.drawEmeraldFramer(ctx, e, TILE_SIZE, theme),
        });
      });

      enemies.forEach(en => {
        if (!(en.isEgg && en.isInWater)) {
          depthQueue.push({
            footY: en.renderY + 0.54,
            priority: 4,
            draw: () => {
              if (illustratedCourtyard && en.type === 'MEDUSA' &&
                  GBASpriteRenderer.drawM1Medusa(ctx, en, TILE_SIZE, time, courtyardBeam)) return;
              GBASpriteRenderer.drawEnemy(ctx, en, TILE_SIZE, time, laserBeam);
            },
          });
        }
      });

      depthQueue.push({
        footY: player.renderY + 0.58,
        priority: 5,
        draw: () => GBASpriteRenderer.drawLolo(ctx, player, TILE_SIZE, time, heroSkinRef.current),
      });

      depthQueue.sort((a, b) => (a.footY - b.footY) || (a.priority - b.priority));
      for (const item of depthQueue) {
        item.draw();
      }

      // 9. Draw Magic Shots
      if (magicShot && magicShot.active) {
        GBASpriteRenderer.drawMagicShot(ctx, magicShot, TILE_SIZE, time);
      }

      // 10. Draw Moving Golg Fireballs
      fireballs.forEach(fb => {
        GBASpriteRenderer.drawFireball(ctx, fb, TILE_SIZE, time);
      });

      // 11. Draw Medusa Laser Beams
      if (laserBeam?.active && !courtyardBeam) {
        GBASpriteRenderer.drawLaser(ctx, laserBeam, TILE_SIZE);
      }

      // 11b. Detect enemies vanishing on 4/4 Heart completion -> golden-ruby light burst!
      if (currentLevel.id !== lastRoomId) {
        lastRoomId = currentLevel.id;
        prevVanished.clear();
      }
      enemies.forEach(en => {
        if (en.vanished && !prevVanished.has(en.id)) {
          prevVanished.add(en.id);
          const cx = (en.renderX + 0.5) * TILE_SIZE;
          const cy = (en.renderY + 0.5) * TILE_SIZE;
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI * 2 * i) / 6;
            particlesRef.current.push({
              id: `van_${en.id}_${i}_${time}`,
              x: cx,
              y: cy,
              vx: Math.cos(ang) * (28 + Math.random() * 18),
              vy: Math.sin(ang) * (28 + Math.random() * 18) - 10,
              color: i % 2 === 0 ? '#ffe18d' : '#ff5e84',
              size: 3.4,
              alpha: 0.95,
              life: 0,
              maxLife: 0.65 + Math.random() * 0.25
            });
          }
        }
      });

      // 11c. Gentle golden sparkles rising from the open staircase (row -1, col 5)
      if (chest.isCollected && particlesRef.current.length < 24 && Math.random() < 0.22) {
        particlesRef.current.push({
          id: `st_${Math.random()}`,
          x: (5.15 + Math.random() * 0.7) * TILE_SIZE,
          y: -TILE_SIZE * 0.05,
          vx: (Math.random() - 0.5) * 6,
          vy: -18 - Math.random() * 14,
          color: Math.random() > 0.35 ? '#ffe18d' : '#ffffff',
          size: 2.5,
          alpha: 0.9,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.4
        });
      }

      // 12. Ambient Environmental Particles
      if (!illustratedCourtyard && particlesRef.current.length < 10 && Math.random() < 0.06) {
        const pColor =
          theme === 'GARDENS' || theme === 'CASTLE'
            ? '#adbc3a'
            : theme === 'CRYSTAL_CAVERN'
            ? '#71ddee'
            : theme === 'SUN_TEMPLE'
            ? '#ffe18d'
            : '#d3a2c0';

        particlesRef.current.push({
          id: `p_${Math.random()}`,
          x: Math.random() * (11 * TILE_SIZE),
          y: theme === 'CASTLE' || theme === 'GARDENS' ? -4 : Math.random() * (11 * TILE_SIZE),
          vx: (Math.random() - 0.3) * 14,
          vy: theme === 'CASTLE' || theme === 'GARDENS' ? 14 + Math.random() * 12 : -8 - Math.random() * 10,
          color: pColor,
          size: 2.2 + Math.random() * 1.4,
          alpha: 0.72,
          life: 0,
          maxLife: 4 + Math.random() * 3
        });
      }

      particlesRef.current = particlesRef.current.filter(p => {
        p.life += dt;
        p.x += (p.vx + Math.sin(time * 2.5 + p.life) * 8) * dt;
        p.y += p.vy * dt;
        const progress = p.life / p.maxLife;
        if (progress >= 1 || p.y > 11 * TILE_SIZE + 8) return false;

        ctx.save();
        ctx.globalAlpha = Math.sin(progress * Math.PI) * p.alpha;
        ctx.fillStyle = '#141b1b';
        ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, Math.ceil(p.size) + 2, Math.ceil(p.size) + 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
        ctx.restore();
        return true;
      });

      ctx.restore();
      ctx.restore();

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [liveRef]);

  return (
    <div className={`relative inline-block rounded-2xl overflow-hidden shadow-2xl border-4 border-[#d78b4a]/80 bg-[#141b1b] ${crtEnabled ? 'crt-screen' : ''}`}>
      <canvas
        ref={canvasRef}
        style={{
          width: 'min(92vw, 468px)',
          height: 'min(92vw, 468px)',
          display: 'block'
        }}
        className="pixelated bg-[#141b1b]"
      />
    </div>
  );
};
