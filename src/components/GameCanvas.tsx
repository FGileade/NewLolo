/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Game Canvas Component
 * Runs an isolated 60fps requestAnimationFrame loop reading directly from liveRef
 * with smooth sub-tile interpolation, Special Power target reticle, and Ninja Adventure sprites
 */

import React, { useRef, useEffect } from 'react';
import { LiveRenderState, Particle } from '../game/types';
import { GBASpriteRenderer } from '../game/sprites';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';
import { getNextStep, ONBOARDING_NUDGE_SECONDS } from '../game/onboarding';

interface GameCanvasProps {
  liveRef: React.MutableRefObject<LiveRenderState>;
  crtEnabled: boolean;
  heroSkin: HeroSkin;
  guideEnabled?: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ liveRef, crtEnabled, heroSkin, guideEnabled = false }) => {
  const guideRef = useRef(guideEnabled);
  guideRef.current = guideEnabled;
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

    const TILES_COUNT = 13;
    const TILE_SIZE = 36;
    const LOGICAL_WIDTH = TILES_COUNT * TILE_SIZE;
    const LOGICAL_HEIGHT = TILES_COUNT * TILE_SIZE;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;

    let animId: number;
    let lastTime = performance.now();
    let guideKey = '';
    let guideSince = performance.now();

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

      // 1. Draw Outer Perimeter Walls & Exit Door
      for (let c = 0; c < TILES_COUNT; c++) {
        for (let r = 0; r < TILES_COUNT; r++) {
          const isBorder = c === 0 || c === TILES_COUNT - 1 || r === 0 || r === TILES_COUNT - 1;
          if (isBorder) {
            if (r === 0 && c === 6) {
              GBASpriteRenderer.drawExitDoor(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, chest.isCollected, theme);
            } else {
              GBASpriteRenderer.drawWall(ctx, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, theme, true);
            }
          }
        }
      }

      // Playfield offset inside perimeter (1 tile margin)
      ctx.save();
      ctx.translate(TILE_SIZE, TILE_SIZE);

      // 2. Draw Floor & Terrain Tiles
      for (let r = 0; r < 11; r++) {
        for (let c = 0; c < 11; c++) {
          const tile = grid[r]?.[c] || 'EMPTY';
          const px = c * TILE_SIZE;
          const py = r * TILE_SIZE;

          if (tile === 'WALL') {
            GBASpriteRenderer.drawWall(ctx, px, py, TILE_SIZE, theme, false);
          } else if (tile === 'GRASS') {
            GBASpriteRenderer.drawGrass(ctx, px, py, TILE_SIZE, c, r);
          } else if (tile === 'SAND') {
            GBASpriteRenderer.drawSand(ctx, px, py, TILE_SIZE, c, r);
          } else if (tile === 'TREE') {
            GBASpriteRenderer.drawTree(ctx, px, py, TILE_SIZE, theme);
          } else if (tile === 'ROCK') {
            GBASpriteRenderer.drawRock(ctx, px, py, TILE_SIZE, theme);
          } else if (tile === 'WATER') {
            GBASpriteRenderer.drawWater(ctx, px, py, TILE_SIZE, time, theme, false);
          } else if (tile === 'LAVA') {
            GBASpriteRenderer.drawWater(ctx, px, py, TILE_SIZE, time, theme, true);
          } else if (tile === 'BRIDGE_H') {
            GBASpriteRenderer.drawBridge(ctx, px, py, TILE_SIZE, false, theme);
          } else if (tile === 'BRIDGE_V') {
            GBASpriteRenderer.drawBridge(ctx, px, py, TILE_SIZE, true, theme);
          } else if (tile === 'ARROW_UP') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'UP', theme);
          } else if (tile === 'ARROW_DOWN') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'DOWN', theme);
          } else if (tile === 'ARROW_LEFT') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'LEFT', theme);
          } else if (tile === 'ARROW_RIGHT') {
            GBASpriteRenderer.drawArrow(ctx, px, py, TILE_SIZE, 'RIGHT', theme);
          } else {
            GBASpriteRenderer.drawFloor(ctx, px, py, TILE_SIZE, c, r, theme);
          }
        }
      }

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
          GBASpriteRenderer.drawEnemy(ctx, en, TILE_SIZE, time);
        }
      });

      // 4. Draw Heart Framers
      hearts.forEach(h => {
        GBASpriteRenderer.drawHeartFramer(ctx, h, TILE_SIZE, time);
      });

      // 5. Draw Jewel Chest
      GBASpriteRenderer.drawChest(ctx, chest, TILE_SIZE, time);

      // 6. Draw Pushable Blocks (Crates)
      emeralds.forEach(e => {
        GBASpriteRenderer.drawEmeraldFramer(ctx, e, TILE_SIZE);
      });

      // 7. Draw Land Enemies & Sleeping Leepers
      enemies.forEach(en => {
        if (!(en.isEgg && en.isInWater)) {
          GBASpriteRenderer.drawEnemy(ctx, en, TILE_SIZE, time);
        }
      });

      // 8. Draw Hero Lolo
      GBASpriteRenderer.drawLolo(ctx, player, TILE_SIZE, time, heroSkinRef.current);

      // 9. Draw Magic Shots
      if (magicShot && magicShot.active) {
        GBASpriteRenderer.drawMagicShot(ctx, magicShot, TILE_SIZE, time);
      }

      // 10. Draw Moving Golg Fireballs
      fireballs.forEach(fb => {
        GBASpriteRenderer.drawFireball(ctx, fb, TILE_SIZE, time);
      });

      // 11. Draw Medusa Laser Beams
      if (laserBeam && laserBeam.active) {
        GBASpriteRenderer.drawLaser(ctx, laserBeam, TILE_SIZE);
      }

      // 11b. Onboarding: destaque do próximo passo (anel pulsante + seta)
      const step = guideRef.current ? getNextStep(liveRef.current) : null;
      if (step) {
        const key = `${step.kind}:${step.target.x},${step.target.y}:${player.x},${player.y}`;
        if (key !== guideKey) {
          guideKey = key;
          guideSince = now;
        }
        const idle = (now - guideSince) / 1000 > ONBOARDING_NUDGE_SECONDS;
        const gx = step.target.x * TILE_SIZE + TILE_SIZE / 2;
        const gy = step.target.y * TILE_SIZE + TILE_SIZE / 2;
        const pulse = 0.5 + 0.5 * Math.sin(time * (idle ? 9 : 5));
        ctx.save();
        ctx.strokeStyle = `rgba(255, 232, 140, ${0.55 + pulse * 0.45})`;
        ctx.fillStyle = `rgba(255, 232, 140, ${0.12 + pulse * (idle ? 0.3 : 0.15)})`;
        ctx.lineWidth = 3;
        const half = TILE_SIZE / 2 - 2 + pulse * (idle ? 4 : 2);
        ctx.fillRect(gx - half, gy - half, half * 2, half * 2);
        ctx.strokeRect(gx - half, gy - half, half * 2, half * 2);
        // seta apontando para o alvo
        const bob = Math.sin(time * 6) * 3;
        const ay = gy - TILE_SIZE / 2 - 8 - bob;
        ctx.fillStyle = '#ffe88c';
        ctx.strokeStyle = '#141b1b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - 7, ay - 9);
        ctx.lineTo(gx + 7, ay - 9);
        ctx.lineTo(gx, ay + 2);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      } else {
        guideKey = '';
      }

      // 12. Ambient Environmental Particles
      if (particlesRef.current.length < 10 && Math.random() < 0.06) {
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
