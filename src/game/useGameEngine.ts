/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Authentic Lolo 1, 2 & 3 Puzzle Engine
 *
 * Features:
 * - Ref-driven 60fps deterministic loop (zero React 60fps state thrashing)
 * - Smooth tile-to-tile interpolation with 1-step input buffer & sand slowdown
 * - Authentic line-of-sight (Trees/Grass/Sand/Water/Arrows do NOT block beams or shots)
 * - Working Egg Raft walking, sinking countdown, drowning & classic spawn-blocking
 * - Medusa & Don Medusa invulnerability + obstacle-aware patrolling
 * - Directional Gol fireballs, smart 2-axis Skull, charging Alma, pushing Rocky, sleeping Leeper
 * - Special Powers (Hammer, Bridge Builder, Arrow Rotator) + full-grid Undo
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Direction,
  TileType,
  PlayerState,
  HeartFramer,
  EmeraldFramer,
  JewelChest,
  Enemy,
  MagicShot,
  Fireball,
  LaserBeam,
  HistorySnapshot,
  GameScreen,
  RoomDefinition,
  LiveRenderState
} from './types';
import { LEVELS } from './levels';
import { sound } from './sound';

const SAVE_KEY = 'NEW_LOLO_GBA_SAVE_V2';

interface SavedProgress {
  firstRoomId?: number;
  unlockedLevel: number;
  currentLevelIndex: number;
  highScore: number;
}

export interface UseGameEngineOptions {
  keyboardBlocked?: boolean;
  onPauseShortcut?: () => void;
  onMuteShortcut?: () => void;
}

function readSavedProgress(): { unlockedLevel: number; highScore: number } {
  try {
    const savedStr = localStorage.getItem(SAVE_KEY);
    if (savedStr) {
      const saved: SavedProgress = JSON.parse(savedStr);
      // Older saves include M1-1 at index zero.
      const offset = saved.firstRoomId === LEVELS[0].id ? 0 : 1;
      const safeUnlocked = Math.max(0, Math.min((saved.unlockedLevel || 0) - offset, LEVELS.length - 1));
      return {
        unlockedLevel: safeUnlocked,
        highScore: saved.highScore || 0
      };
    }
  } catch {
    // ignore storage errors
  }
  return { unlockedLevel: 0, highScore: 0 };
}

const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
  UP: { dx: 0, dy: -1 },
  DOWN: { dx: 0, dy: 1 },
  LEFT: { dx: -1, dy: 0 },
  RIGHT: { dx: 1, dy: 0 }
};

function isArrowBlocking(tile: TileType, dir: Direction): boolean {
  if (tile === 'ARROW_UP' && dir === 'DOWN') return true;
  if (tile === 'ARROW_DOWN' && dir === 'UP') return true;
  if (tile === 'ARROW_LEFT' && dir === 'RIGHT') return true;
  if (tile === 'ARROW_RIGHT' && dir === 'LEFT') return true;
  return false;
}

function rotateArrowClockwise(tile: TileType): TileType {
  if (tile === 'ARROW_UP') return 'ARROW_RIGHT';
  if (tile === 'ARROW_RIGHT') return 'ARROW_DOWN';
  if (tile === 'ARROW_DOWN') return 'ARROW_LEFT';
  if (tile === 'ARROW_LEFT') return 'ARROW_UP';
  return tile;
}

function cloneGrid(grid: TileType[][]): TileType[][] {
  return grid.map(row => [...row]);
}

function buildLiveState(level: RoomDefinition, lives: number, score: number): LiveRenderState {
  const startDir = level.playerStart.dir || 'UP';
  const px = level.playerStart.x;
  const py = level.playerStart.y;

  return {
    currentLevel: level,
    grid: cloneGrid(level.grid),
    player: {
      x: px,
      y: py,
      renderX: px,
      renderY: py,
      fromX: px,
      fromY: py,
      targetX: px,
      targetY: py,
      dir: startDir,
      isMoving: false,
      isPushing: false,
      moveProgress: 1,
      moveDuration: 125,
      shots: 0,
      lives,
      score,
      powerType: level.specialPower?.type ?? null,
      powerHeartsNeeded: level.specialPower?.heartsNeeded ?? 0,
      powerAvailable: false,
      powerUsed: false,
      isDead: false,
      isVictory: false,
      deathReason: undefined,
      animationFrame: 0
    },
    hearts: level.hearts.map((h, i) => ({
      id: `heart_${i}`,
      x: h.x,
      y: h.y,
      shotsGranted: h.shots,
      collected: false
    })),
    emeralds: level.emeralds.map((e, i) => ({
      id: `emerald_${i}`,
      x: e.x,
      y: e.y,
      renderX: e.x,
      renderY: e.y
    })),
    chest: {
      x: level.chest.x,
      y: level.chest.y,
      isOpen: false,
      isCollected: false
    },
    enemies: level.enemies.map((e, i) => ({
      id: `enemy_${i}`,
      type: e.type,
      x: e.x,
      y: e.y,
      renderX: e.x,
      renderY: e.y,
      startX: e.x,
      startY: e.y,
      dir: e.dir || (e.patrolAxis === 'Y' ? 'DOWN' : 'RIGHT'),
      patrolMin: e.patrolMin,
      patrolMax: e.patrolMax,
      patrolAxis: e.patrolAxis,
      patrolSpeed: e.patrolSpeed || 1.4,
      isEgg: false,
      isFlownAway: false,
      isInWater: false,
      isAwake: e.type !== 'GOLG' && e.type !== 'SKULL',
      isRolling: false,
      isSleepingObstacle: false,
      lastMoveTime: performance.now() + 250 + i * 70,
      fireCooldown: 0,
      vanished: false
    })),
    magicShot: null,
    fireballs: [],
    laserBeam: null
  };
}

export function useGameEngine(options?: UseGameEngineOptions) {
  const [screen, setScreenState] = useState<GameScreen>('TITLE');
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [unlockedLevel, setUnlockedLevel] = useState<number>(() => readSavedProgress().unlockedLevel);
  const [highScore, setHighScore] = useState<number>(() => readSavedProgress().highScore);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(false);

  const keyboardBlockedRef = useRef<boolean>(Boolean(options?.keyboardBlocked));
  keyboardBlockedRef.current = Boolean(options?.keyboardBlocked);
  const onPauseShortcutRef = useRef<(() => void) | undefined>(options?.onPauseShortcut);
  onPauseShortcutRef.current = options?.onPauseShortcut;
  const onMuteShortcutRef = useRef<(() => void) | undefined>(options?.onMuteShortcut);
  onMuteShortcutRef.current = options?.onMuteShortcut;

  // Live 60fps mutable state read directly by GameCanvas
  const liveRef = useRef<LiveRenderState>(buildLiveState(LEVELS[0], 5, 0));

  // Lightweight React HUD snapshot updated ONLY when discrete HUD values change
  const [hudState, setHudState] = useState<{
    currentLevel: RoomDefinition;
    player: PlayerState;
    hearts: HeartFramer[];
  }>(() => ({
    currentLevel: liveRef.current.currentLevel,
    player: { ...liveRef.current.player },
    hearts: liveRef.current.hearts.map(h => ({ ...h }))
  }));

  const screenRef = useRef<GameScreen>(screen);
  screenRef.current = screen;

  const levelIdxRef = useRef<number>(currentLevelIndex);
  levelIdxRef.current = currentLevelIndex;

  const unlockedLevelRef = useRef<number>(unlockedLevel);
  unlockedLevelRef.current = unlockedLevel;

  const highScoreRef = useRef<number>(highScore);
  highScoreRef.current = highScore;

  // Progresso trazido da nuvem (conta Gileade): só soma, nunca tira salas liberadas.
  useEffect(() => {
    const onProgress = () => {
      const saved = readSavedProgress();
      setUnlockedLevel((prev) => Math.max(prev, saved.unlockedLevel));
      setHighScore((prev) => Math.max(prev, saved.highScore));
    };
    window.addEventListener('newlolo:progress', onProgress);
    return () => window.removeEventListener('newlolo:progress', onProgress);
  }, []);

  const historyRef = useRef<HistorySnapshot[]>([]);
  const lastMoveRequestRef = useRef<number>(0);
  const bufferedDirRef = useRef<Direction | null>(null);
  const activePushRef = useRef<{
    kind: 'EMERALD' | 'EGG';
    id: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  } | null>(null);
  const pendingTimeoutRef = useRef<number | null>(null);
  const pendingTransitionRef = useRef<
    | { kind: 'DEATH'; remainingMs: number; startedAt: number | null }
    | { kind: 'VICTORY'; remainingMs: number; startedAt: number | null; nextIdx: number; lives: number; score: number }
    | null
  >(null);
  const laserCooldownRef = useRef<number>(0);

  const syncHud = useCallback(() => {
    const s = liveRef.current;
    setHudState({
      currentLevel: s.currentLevel,
      player: { ...s.player },
      hearts: s.hearts.map(h => ({ ...h }))
    });
  }, []);

  const clearPendingTimeout = useCallback(() => {
    if (pendingTimeoutRef.current !== null) {
      window.clearTimeout(pendingTimeoutRef.current);
      pendingTimeoutRef.current = null;
    }
  }, []);

  const clearPendingTransition = useCallback(() => {
    clearPendingTimeout();
    pendingTransitionRef.current = null;
  }, [clearPendingTimeout]);

  const saveProgress = useCallback((unlocked: number, currentIdx: number, scoreVal: number) => {
    try {
      const nextHigh = Math.max(highScoreRef.current, scoreVal);
      const nextUnlocked = Math.max(unlockedLevelRef.current, unlocked);
      setHighScore(nextHigh);
      setUnlockedLevel(nextUnlocked);
      highScoreRef.current = nextHigh;
      unlockedLevelRef.current = nextUnlocked;

      const data: SavedProgress = {
        firstRoomId: LEVELS[0].id,
        unlockedLevel: nextUnlocked,
        currentLevelIndex: currentIdx,
        highScore: nextHigh
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      window.dispatchEvent(new Event('newlolo:save'));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Load or reset a specific level
  const loadLevel = useCallback((index: number, preserveLives?: number, preserveScore?: number) => {
    clearPendingTransition();
    const safeIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
    const level = LEVELS[safeIndex];
    const nextLives = preserveLives !== undefined ? preserveLives : liveRef.current.player.lives;
    const nextScore = preserveScore !== undefined ? preserveScore : liveRef.current.player.score;

    liveRef.current = buildLiveState(level, nextLives, nextScore);
    historyRef.current = [];
    activePushRef.current = null;
    bufferedDirRef.current = null;
    laserCooldownRef.current = performance.now() + 250; // brief room-entry grace frame

    setCurrentLevelIndex(safeIndex);
    levelIdxRef.current = safeIndex;
    syncHud();
    sound.startBgm(level.theme);
  }, [clearPendingTransition, syncHud]);

  const pausePendingTransition = useCallback(() => {
    clearPendingTimeout();
    const transition = pendingTransitionRef.current;
    if (transition && transition.startedAt !== null) {
      const elapsed = Math.max(0, performance.now() - transition.startedAt);
      transition.remainingMs = Math.max(0, transition.remainingMs - elapsed);
      transition.startedAt = null;
    }
  }, [clearPendingTimeout]);

  const resumePendingTransition = useCallback(() => {
    const transition = pendingTransitionRef.current;
    if (!transition || pendingTimeoutRef.current !== null || screenRef.current !== 'PLAYING') return;

    transition.startedAt = performance.now();
    pendingTimeoutRef.current = window.setTimeout(() => {
      pendingTimeoutRef.current = null;
      if (screenRef.current !== 'PLAYING') return;
      const active = pendingTransitionRef.current;
      if (!active) return;
      pendingTransitionRef.current = null;

      if (active.kind === 'DEATH') {
        const nextLives = liveRef.current.player.lives - 1;
        if (nextLives <= 0) {
          sound.stopBgm();
          screenRef.current = 'GAME_OVER';
          setScreenState('GAME_OVER');
        } else {
          loadLevel(levelIdxRef.current, nextLives, liveRef.current.player.score);
        }
      } else {
        if (active.nextIdx >= LEVELS.length) {
          sound.stopBgm();
          screenRef.current = 'ALL_CLEAR';
          setScreenState('ALL_CLEAR');
        } else {
          loadLevel(active.nextIdx, active.lives, active.score);
        }
      }
    }, Math.max(0, transition.remainingMs));
  }, [loadLevel]);

  const setScreen = useCallback((next: GameScreen | ((prev: GameScreen) => GameScreen)) => {
    const resolved = typeof next === 'function' ? next(screenRef.current) : next;
    screenRef.current = resolved;
    if (resolved === 'PAUSED') {
      pausePendingTransition();
    } else if (resolved === 'PLAYING') {
      resumePendingTransition();
    } else {
      clearPendingTransition();
    }
    setScreenState(resolved);
  }, [clearPendingTransition, pausePendingTransition, resumePendingTransition]);

  // Save Undo snapshot
  const pushHistory = useCallback(() => {
    const s = liveRef.current;
    const snapshot: HistorySnapshot = {
      grid: cloneGrid(s.grid),
      player: {
        x: s.player.x,
        y: s.player.y,
        dir: s.player.dir,
        shots: s.player.shots,
        powerAvailable: s.player.powerAvailable,
        powerUsed: s.player.powerUsed
      },
      hearts: s.hearts.map(h => ({ id: h.id, collected: h.collected })),
      emeralds: s.emeralds.map(e => ({ id: e.id, x: e.x, y: e.y })),
      enemies: s.enemies.map(en => ({
        id: en.id,
        x: en.x,
        y: en.y,
        dir: en.dir,
        isEgg: en.isEgg,
        eggTimer: en.eggTimer,
        isInWater: en.isInWater,
        waterTimer: en.waterTimer,
        isFlownAway: en.isFlownAway,
        respawnTimer: en.respawnTimer,
        isAwake: en.isAwake,
        isSleepingObstacle: en.isSleepingObstacle,
        vanished: en.vanished
      })),
      chest: { isOpen: s.chest.isOpen, isCollected: s.chest.isCollected }
    };
    historyRef.current = [...historyRef.current.slice(-30), snapshot];
  }, []);

  const undo = useCallback(() => {
    const s = liveRef.current;
    if (s.player.isDead || s.player.isVictory || historyRef.current.length === 0) return;

    const prev = historyRef.current.pop()!;
    sound.playSelect();

    s.grid = cloneGrid(prev.grid);
    s.player.x = prev.player.x;
    s.player.y = prev.player.y;
    s.player.renderX = prev.player.x;
    s.player.renderY = prev.player.y;
    s.player.fromX = prev.player.x;
    s.player.fromY = prev.player.y;
    s.player.targetX = prev.player.x;
    s.player.targetY = prev.player.y;
    s.player.dir = prev.player.dir;
    s.player.shots = prev.player.shots;
    s.player.powerAvailable = prev.player.powerAvailable;
    s.player.powerUsed = prev.player.powerUsed;
    s.player.isMoving = false;
    s.player.isPushing = false;
    s.player.moveProgress = 1;

    s.hearts.forEach(h => {
      const match = prev.hearts.find(ph => ph.id === h.id);
      if (match) h.collected = match.collected;
    });

    s.emeralds.forEach(e => {
      const match = prev.emeralds.find(pe => pe.id === e.id);
      if (match) {
        e.x = match.x;
        e.y = match.y;
        e.renderX = match.x;
        e.renderY = match.y;
      }
    });

    s.enemies.forEach(en => {
      const match = prev.enemies.find(pen => pen.id === en.id);
      if (match) {
        en.x = match.x;
        en.y = match.y;
        en.renderX = match.x;
        en.renderY = match.y;
        en.dir = match.dir;
        en.isEgg = match.isEgg;
        en.eggTimer = match.eggTimer;
        en.eggWobble = false;
        en.isInWater = match.isInWater;
        en.waterTimer = match.waterTimer;
        en.isFlownAway = match.isFlownAway;
        en.respawnTimer = match.respawnTimer;
        en.isAwake = match.isAwake;
        en.isSleepingObstacle = match.isSleepingObstacle;
        en.isRolling = false;
        en.vanished = match.vanished;
      }
    });

    s.chest.isOpen = prev.chest.isOpen;
    s.chest.isCollected = prev.chest.isCollected;
    s.magicShot = null;
    s.fireballs = [];
    s.laserBeam = null;
    activePushRef.current = null;
    bufferedDirRef.current = null;
    syncHud();
  }, [syncHud]);

  // Trigger player death
  const triggerDeath = useCallback((reason: string) => {
    const s = liveRef.current;
    if (s.player.isDead || s.player.isVictory) return;

    sound.playDeath();
    s.player.isDead = true;
    s.player.isMoving = false;
    s.player.isPushing = false;
    s.player.deathReason = reason;
    bufferedDirRef.current = null;
    activePushRef.current = null;
    syncHud();

    clearPendingTransition();
    pendingTransitionRef.current = {
      kind: 'DEATH',
      remainingMs: 1250,
      startedAt: null
    };
    if (screenRef.current === 'PLAYING') {
      resumePendingTransition();
    }
  }, [clearPendingTransition, resumePendingTransition, syncHud]);

  // Trigger room clear victory
  const triggerVictory = useCallback(() => {
    const s = liveRef.current;
    if (s.player.isVictory || s.player.isDead) return;

    sound.playStageClear();
    const newScore = s.player.score + 500;
    s.player.score = newScore;
    s.player.isVictory = true;
    s.player.isMoving = false;
    s.player.isPushing = false;
    bufferedDirRef.current = null;
    activePushRef.current = null;
    syncHud();

    const nextIdx = levelIdxRef.current + 1;
    saveProgress(nextIdx, nextIdx, newScore);

    clearPendingTransition();
    pendingTransitionRef.current = {
      kind: 'VICTORY',
      remainingMs: 1500,
      startedAt: null,
      nextIdx,
      lives: s.player.lives,
      score: newScore
    };
    if (screenRef.current === 'PLAYING') {
      resumePendingTransition();
    }
  }, [clearPendingTransition, resumePendingTransition, saveProgress, syncHud]);

  // Helper: authentic Lolo line-of-sight blocker check
  // ONLY Walls, Rocks, Emerald Blocks, Land Eggs, and active/sleeping Enemies block beams & shots!
  // Trees, Grass, Sand, Water, Lava, Bridges, Arrows, Hearts, Chest do NOT block beams/shots!
  const isSightBlocked = (s: LiveRenderState, x: number, y: number, ignoreEnemyId?: string): boolean => {
    if (x < 0 || x >= 11 || y < 0 || y >= 11) return true;
    const tile = s.grid[y][x];
    if (tile === 'WALL' || tile === 'ROCK') return true;
    if (s.emeralds.some(e => e.x === x && e.y === y)) return true;
    if (
      s.enemies.some(
        en =>
          en.id !== ignoreEnemyId &&
          !en.isFlownAway &&
          !en.vanished &&
          !en.isInWater &&
          en.x === x &&
          en.y === y
      )
    ) {
      return true;
    }
    return false;
  };

  // Helper: check if a tile is occupied by any entity (for spawn-blocking & pushes)
  const isTileOccupiedByEntity = (s: LiveRenderState, x: number, y: number, ignoreEnemyId?: string): boolean => {
    if (s.player.x === x && s.player.y === y) return true;
    if (s.chest.x === x && s.chest.y === y) return true;
    if (s.emeralds.some(e => e.x === x && e.y === y)) return true;
    if (s.hearts.some(h => !h.collected && h.x === x && h.y === y)) return true;
    if (
      s.enemies.some(
        en => en.id !== ignoreEnemyId && !en.isFlownAway && !en.vanished && en.x === x && en.y === y
      )
    ) {
      return true;
    }
    return false;
  };

  // Helper: can an enemy step onto (x, y)?
  const canEnemyStepTo = (s: LiveRenderState, en: Enemy, x: number, y: number, allowPlayerTile: boolean): boolean => {
    if (x < 0 || x >= 11 || y < 0 || y >= 11) return false;
    const tile = s.grid[y][x];
    // Enemies cannot walk on WALL, ROCK, TREE, WATER, LAVA, or GRASS sanctuary!
    if (tile === 'WALL' || tile === 'ROCK' || tile === 'TREE' || tile === 'WATER' || tile === 'LAVA' || tile === 'GRASS') {
      return false;
    }
    if (s.chest.x === x && s.chest.y === y) return false;
    if (s.emeralds.some(e => e.x === x && e.y === y)) return false;
    if (s.hearts.some(h => !h.collected && h.x === x && h.y === y)) return false;
    if (
      s.enemies.some(
        other => other.id !== en.id && !other.isFlownAway && !other.vanished && other.x === x && other.y === y
      )
    ) {
      return false;
    }
    if (!allowPlayerTile && s.player.x === x && s.player.y === y) return false;
    return true;
  };

  // Helper: can a pushed block or egg land on (x, y)?
  const canPushTarget = (s: LiveRenderState, x: number, y: number, dir: Direction, isEgg: boolean): boolean => {
    if (x < 0 || x >= 11 || y < 0 || y >= 11) return false;
    const tile = s.grid[y][x];
    if (tile === 'WALL' || tile === 'ROCK' || tile === 'TREE' || tile === 'LAVA') return false;
    if (tile === 'WATER' && !isEgg) return false;
    if (isArrowBlocking(tile, dir)) return false;

    // Cannot push onto chest, uncollected heart, another emerald, or any enemy/raft
    if (s.chest.x === x && s.chest.y === y) return false;
    if (s.hearts.some(h => !h.collected && h.x === x && h.y === y)) return false;
    if (s.emeralds.some(e => e.x === x && e.y === y)) return false;
    if (s.enemies.some(en => !en.isFlownAway && !en.vanished && en.x === x && en.y === y)) return false;

    return true;
  };

  // Check interactions when Lolo arrives at (x, y)
  const checkTileInteractions = useCallback((nx: number, ny: number) => {
    const s = liveRef.current;
    let hudDirty = false;

    // 1. Collect Heart Framer
    const heart = s.hearts.find(h => !h.collected && h.x === nx && h.y === ny);
    if (heart) {
      heart.collected = true;
      sound.playHeart();
      s.player.score += 100;
      if (heart.shotsGranted > 0) {
        s.player.shots += heart.shotsGranted;
      }

      const collectedCount = s.hearts.filter(h => h.collected).length;

      // Unlock Special Power if threshold reached
      if (
        s.player.powerType &&
        !s.player.powerUsed &&
        !s.player.powerAvailable &&
        collectedCount >= s.player.powerHeartsNeeded
      ) {
        s.player.powerAvailable = true;
        sound.playDoorOpen();
      }

      // If all hearts collected -> Open Chest & Wake Golg + Skull!
      if (collectedCount === s.hearts.length) {
        s.chest.isOpen = true;
        sound.playChestOpen();
        s.enemies.forEach(en => {
          if ((en.type === 'GOLG' || en.type === 'SKULL') && !en.vanished) {
            en.isAwake = true;
            en.lastMoveTime = performance.now() + 260;
            en.fireCooldown = performance.now() + 220;
          }
        });
      }
      hudDirty = true;
    }

    // 2. Collect Open Chest Jewel -> Clear ALL enemies & Unlock Exit Door!
    if (s.chest.x === nx && s.chest.y === ny && s.chest.isOpen && !s.chest.isCollected) {
      s.chest.isCollected = true;
      sound.playDoorOpen();
      s.player.score += 250;

      // Authentic Lolo 1-3 rule: grabbing the Jewel vanishes ALL enemies and fireballs!
      s.enemies.forEach(en => {
        en.vanished = true;
        en.isEgg = false;
        en.isInWater = false;
      });
      s.fireballs = [];
      s.laserBeam = null;
      hudDirty = true;
    }

    if (hudDirty) syncHud();
  }, [syncHud]);

  // Execute a discrete grid move (with smooth visual interpolation)
  const executeStep = useCallback((dir: Direction) => {
    const s = liveRef.current;
    if (screenRef.current !== 'PLAYING' || s.player.isDead || s.player.isVictory) return;

    const { dx, dy } = DIR_DELTA[dir];
    const px = s.player.x;
    const py = s.player.y;
    const nx = px + dx;
    const ny = py + dy;

    // Always update facing direction immediately (allows turning in place to aim magic/powers!)
    s.player.dir = dir;

    // 1. Check Exit Door victory (exit is at top center x=5, y=-1)
    if (nx === 5 && ny === -1 && s.chest.isCollected) {
      s.player.fromX = px;
      s.player.fromY = py;
      s.player.x = 5;
      s.player.y = -0.6;
      s.player.renderX = 5;
      s.player.renderY = -0.35;
      triggerVictory();
      return;
    }

    // 2. Perimeter bounds
    if (nx < 0 || nx >= 11 || ny < 0 || ny >= 11) {
      return;
    }

    // 3. One-way arrow check on CURRENT tile (leaving) and TARGET tile (entering)
    const currTile = s.grid[py][px];
    const destTile = s.grid[ny][nx];
    if (isArrowBlocking(currTile, dir) || isArrowBlocking(destTile, dir)) {
      return;
    }

    // 4. Solid static obstacles
    if (destTile === 'WALL' || destTile === 'ROCK' || destTile === 'TREE' || destTile === 'LAVA') {
      return;
    }

    // 5. Closed Chest is solid; Open/Collected Chest is walkable!
    if (s.chest.x === nx && s.chest.y === ny && !s.chest.isOpen) {
      return;
    }

    // 6. Check floating Egg Raft on Water FIRST (fixes the broken Level 3 raft bug!)
    const waterRaft = s.enemies.find(
      en => !en.isFlownAway && !en.vanished && en.isEgg && en.isInWater && en.x === nx && en.y === ny
    );
    if (destTile === 'WATER') {
      if (!waterRaft) {
        return; // Cannot walk into open water without an Egg Raft!
      }
      // Step smoothly onto the Egg Raft!
      pushHistory();
      sound.playStep();
      s.player.fromX = px;
      s.player.fromY = py;
      s.player.x = nx;
      s.player.y = ny;
      s.player.targetX = nx;
      s.player.targetY = ny;
      s.player.isMoving = true;
      s.player.moveProgress = 0;
      s.player.moveDuration = 135;
      activePushRef.current = null;
      return;
    }

    if (s.emeralds.some(block => block.x === nx && block.y === ny)) return;

    const enemy = s.enemies.find(
      en => !en.isFlownAway && !en.vanished && !en.isInWater && en.x === nx && en.y === ny
    );
    if (enemy) {
      if (enemy.isEgg) return;

      // Sleeping Leeper acts as an immovable solid wall!
      if (enemy.isSleepingObstacle) {
        return;
      }

      // Awake Leeper: touching Lolo makes Leeper fall asleep permanently right where it stands!
      if (enemy.type === 'LEEPER') {
        enemy.isSleepingObstacle = true;
        sound.playEggHit();
        return;
      }

      // Harmless enemies (Snakey, Rocky, sleeping Golg, sleeping Skull) simply block Lolo
      if (
        enemy.type === 'SNAKEY' ||
        enemy.type === 'ROCKY' ||
        (enemy.type === 'GOLG' && !enemy.isAwake) ||
        (enemy.type === 'SKULL' && !enemy.isAwake) ||
        enemy.type === 'MEDUSA' ||
        enemy.type === 'DON_MEDUSA'
      ) {
        return;
      }

      // Walking directly into active Alma or awake Skull kills Lolo
      triggerDeath(`Você esbarrou em ${enemy.type}!`);
      return;
    }

    // 9. Normal unobstructed tile move!
    pushHistory();
    sound.playStep();
    s.player.fromX = px;
    s.player.fromY = py;
    s.player.x = nx;
    s.player.y = ny;
    s.player.targetX = nx;
    s.player.targetY = ny;
    s.player.isMoving = true;
    s.player.moveProgress = 0;
    s.player.moveDuration = currTile === 'SAND' || destTile === 'SAND' ? 240 : 125;
    activePushRef.current = null;

    checkTileInteractions(nx, ny);
  }, [checkTileInteractions, pushHistory, triggerDeath, triggerVictory]);

  const moveObject = useCallback((pull: boolean) => {
    const s = liveRef.current;
    const player = s.player;
    if (screenRef.current !== 'PLAYING' || player.isDead || player.isVictory || player.isMoving) return;

    const { dir, x, y } = player;
    const { dx, dy } = DIR_DELTA[dir];
    const frontX = x + dx;
    const frontY = y + dy;
    const block = s.emeralds.find(item => item.x === frontX && item.y === frontY);
    const egg = s.enemies.find(item => item.x === frontX && item.y === frontY &&
      item.isEgg && !item.isInWater && !item.isFlownAway && !item.vanished);
    const object = block ?? egg;
    if (!object) return;

    const travel = pull ? ({ UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' } as const)[dir] : dir;
    const step = DIR_DELTA[travel];
    const nextX = x + step.dx;
    const nextY = y + step.dy;
    const objectX = frontX + step.dx;
    const objectY = frontY + step.dy;
    const currentTile = s.grid[y][x];
    const nextTile = s.grid[nextY]?.[nextX];
    const objectTile = s.grid[frontY]?.[frontX];
    if (!nextTile || !objectTile || isArrowBlocking(currentTile, travel) ||
        isArrowBlocking(nextTile, travel) || isArrowBlocking(objectTile, travel)) return;
    if (!canPushTarget(s, objectX, objectY, travel, Boolean(egg) && !pull)) return;

    if (pull && (
      nextTile === 'WALL' || nextTile === 'ROCK' || nextTile === 'TREE' ||
      nextTile === 'LAVA' || nextTile === 'WATER' ||
      (s.chest.x === nextX && s.chest.y === nextY && !s.chest.isOpen) ||
      s.emeralds.some(item => item.x === nextX && item.y === nextY) ||
      s.enemies.some(item => !item.isFlownAway && !item.vanished && item.x === nextX && item.y === nextY)
    )) return;

    pushHistory();
    if (egg && s.grid[objectY][objectX] === 'WATER') {
      sound.playEggSplash();
      egg.isInWater = true;
      egg.waterTimer = 9000;
      egg.eggTimer = undefined;
      egg.eggWobble = false;
    } else {
      sound.playPush();
    }

    activePushRef.current = {
      kind: block ? 'EMERALD' : 'EGG',
      id: object.id,
      fromX: frontX,
      fromY: frontY,
      toX: objectX,
      toY: objectY,
    };
    object.x = objectX;
    object.y = objectY;
    object.renderX = frontX;
    object.renderY = frontY;
    bufferedDirRef.current = null;
    player.fromX = x;
    player.fromY = y;
    player.x = player.targetX = nextX;
    player.y = player.targetY = nextY;
    player.isMoving = player.isPushing = true;
    player.moveProgress = 0;
    player.moveDuration = currentTile === 'SAND' || nextTile === 'SAND' ? 235 : 145;
    checkTileInteractions(nextX, nextY);
  }, [checkTileInteractions, pushHistory]);

  const pushObject = useCallback(() => moveObject(false), [moveObject]);
  const pullObject = useCallback(() => moveObject(true), [moveObject]);

  // Public move handler (handles single-step throttle + crisp input buffering)
  const movePlayer = useCallback((dir: Direction) => {
    const s = liveRef.current;
    if (screenRef.current !== 'PLAYING' || s.player.isDead || s.player.isVictory) return;

    const now = performance.now();
    // If mid-step, allow buffering 1 upcoming direction only in the second half of the move
    // so accidental double-taps never skip two tiles, while deliberate holds feel silky smooth!
    if (s.player.isMoving) {
      if (s.player.moveProgress >= 0.55) {
        bufferedDirRef.current = dir;
      }
      return;
    }

    if (now - lastMoveRequestRef.current < 95) return;
    lastMoveRequestRef.current = now;

    executeStep(dir);
  }, [executeStep]);

  // Shoot Magic Shot (A / Z / Space)
  const shootMagic = useCallback(() => {
    const s = liveRef.current;
    if (screenRef.current !== 'PLAYING' || s.player.isDead || s.player.isVictory) return;
    if (s.magicShot && s.magicShot.active) return;
    if (s.player.shots <= 0) return;

    pushHistory();
    sound.playShoot();
    s.player.shots -= 1;
    s.magicShot = {
      x: s.player.renderX,
      y: s.player.renderY,
      dir: s.player.dir,
      active: true
    };
    syncHud();
  }, [pushHistory, syncHud]);

  // Activate Room Special Power (C key or HUD / Mobile Power button)
  const useSpecialPower = useCallback(() => {
    const s = liveRef.current;
    if (screenRef.current !== 'PLAYING' || s.player.isDead || s.player.isVictory) return;
    if (!s.player.powerType || !s.player.powerAvailable || s.player.powerUsed) return;

    const { dx, dy } = DIR_DELTA[s.player.dir];
    const tx = s.player.x + dx;
    const ty = s.player.y + dy;
    if (tx < 0 || tx >= 11 || ty < 0 || ty >= 11) return;

    const targetTile = s.grid[ty][tx];

    if (s.player.powerType === 'HAMMER') {
      if (targetTile !== 'ROCK') return;
      pushHistory();
      s.grid[ty][tx] = 'EMPTY';
      s.player.powerUsed = true;
      s.player.powerAvailable = false;
      sound.playEggLaunch();
      syncHud();
      return;
    }

    if (s.player.powerType === 'BRIDGE') {
      if (targetTile !== 'WATER' && targetTile !== 'LAVA') return;
      // Don't overwrite an egg raft
      if (s.enemies.some(en => !en.vanished && !en.isFlownAway && en.x === tx && en.y === ty)) return;
      pushHistory();
      s.grid[ty][tx] = s.player.dir === 'LEFT' || s.player.dir === 'RIGHT' ? 'BRIDGE_H' : 'BRIDGE_V';
      s.player.powerUsed = true;
      s.player.powerAvailable = false;
      sound.playChestOpen();
      syncHud();
      return;
    }

    if (s.player.powerType === 'ARROW_ROTATE') {
      if (
        targetTile !== 'ARROW_UP' &&
        targetTile !== 'ARROW_DOWN' &&
        targetTile !== 'ARROW_LEFT' &&
        targetTile !== 'ARROW_RIGHT'
      ) {
        return;
      }
      pushHistory();
      s.grid[ty][tx] = rotateArrowClockwise(targetTile);
      s.player.powerUsed = true;
      s.player.powerAvailable = false;
      sound.playDoorOpen();
      syncHud();
    }
  }, [pushHistory, syncHud]);

  const resetRoom = useCallback(() => {
    if (screenRef.current !== 'PLAYING' && screenRef.current !== 'PAUSED') return;
    if (liveRef.current.player.isDead || liveRef.current.player.isVictory) return;
    sound.playSelect();
    loadLevel(levelIdxRef.current, liveRef.current.player.lives, liveRef.current.player.score);
    setScreen('PLAYING');
  }, [loadLevel, setScreen]);

  const startGame = useCallback((startIndex: number = 0) => {
    sound.enableAudio();
    sound.playSelect();
    loadLevel(startIndex, 5, 0);
    setScreen('PLAYING');
  }, [loadLevel, setScreen]);

  const continueGame = useCallback(() => {
    sound.enableAudio();
    sound.playSelect();
    loadLevel(unlockedLevelRef.current, 5, 0);
    setScreen('PLAYING');
  }, [loadLevel, setScreen]);

  // --- MAIN 60FPS DETERMINISTIC SIMULATION LOOP ---
  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(now - lastTime, 50);
      const dtSec = dtMs / 1000;
      lastTime = now;

      if (screenRef.current === 'PLAYING') {
        const s = liveRef.current;

        // 1. Update Laser Beam decay
        if (s.laserBeam && s.laserBeam.active) {
          s.laserBeam.timer -= dtMs;
          if (s.laserBeam.timer <= 0) {
            s.laserBeam = null;
          }
        }

        if (!s.player.isDead && !s.player.isVictory) {
          // 2. Smooth Player & Pushed Block/Egg Interpolation
          if (s.player.isMoving) {
            s.player.moveProgress = Math.min(1, s.player.moveProgress + dtMs / s.player.moveDuration);
            const t = s.player.moveProgress;
            // Subtle ease-out for crisp tactile movement
            const ease = t < 1 ? 1 - Math.pow(1 - t, 2) : 1;
            s.player.renderX = s.player.fromX + (s.player.targetX - s.player.fromX) * ease;
            s.player.renderY = s.player.fromY + (s.player.targetY - s.player.fromY) * ease;

            if (activePushRef.current) {
              const ap = activePushRef.current;
              const rx = ap.fromX + (ap.toX - ap.fromX) * ease;
              const ry = ap.fromY + (ap.toY - ap.fromY) * ease;
              if (ap.kind === 'EMERALD') {
                const em = s.emeralds.find(e => e.id === ap.id);
                if (em) {
                  em.renderX = rx;
                  em.renderY = ry;
                }
              } else {
                const en = s.enemies.find(e => e.id === ap.id);
                if (en) {
                  en.renderX = rx;
                  en.renderY = ry;
                }
              }
            }

            if (s.player.moveProgress >= 1) {
              s.player.isMoving = false;
              s.player.isPushing = false;
              s.player.renderX = s.player.x;
              s.player.renderY = s.player.y;
              if (activePushRef.current) {
                const ap = activePushRef.current;
                if (ap.kind === 'EMERALD') {
                  const em = s.emeralds.find(e => e.id === ap.id);
                  if (em) {
                    em.renderX = em.x;
                    em.renderY = em.y;
                  }
                } else {
                  const en = s.enemies.find(e => e.id === ap.id);
                  if (en) {
                    en.renderX = en.x;
                    en.renderY = en.y;
                  }
                }
                activePushRef.current = null;
              }

              // Execute buffered directional step if queued
              if (bufferedDirRef.current) {
                const nextDir = bufferedDirRef.current;
                bufferedDirRef.current = null;
                executeStep(nextDir);
              }
            }
          }

          // 3. Update Magic Shot Projectile
          if (s.magicShot && s.magicShot.active) {
            const shot = s.magicShot;
            const speed = 14.5; // tiles/sec
            const { dx, dy } = DIR_DELTA[shot.dir];
            shot.x += dx * speed * dtSec;
            shot.y += dy * speed * dtSec;

            const gx = Math.round(shot.x);
            const gy = Math.round(shot.y);

            if (gx < 0 || gx >= 11 || gy < 0 || gy >= 11) {
              s.magicShot = null;
            } else {
              const tile = s.grid[gy][gx];
              // WALL, ROCK, Emerald Block stop Magic Shots (TREE, GRASS, SAND, WATER, ARROWS do NOT!)
              if (tile === 'WALL' || tile === 'ROCK' || s.emeralds.some(e => e.x === gx && e.y === gy)) {
                s.magicShot = null;
              } else {
                const hitEnemy = s.enemies.find(
                  en =>
                    !en.isFlownAway &&
                    !en.vanished &&
                    !en.isInWater &&
                    Math.abs(en.x - shot.x) < 0.55 &&
                    Math.abs(en.y - shot.y) < 0.55
                );
                if (hitEnemy) {
                  s.magicShot = null;
                  if (hitEnemy.type === 'MEDUSA' || hitEnemy.type === 'DON_MEDUSA' || hitEnemy.isSleepingObstacle) {
                    // Authentic Lolo rule: Medusa, Don Medusa & sleeping Leeper are IMMUNE to magic shots!
                    sound.playPush();
                  } else if (!hitEnemy.isEgg) {
                    sound.playEggHit();
                    hitEnemy.isEgg = true;
                    hitEnemy.isRolling = false;
                    hitEnemy.eggTimer = 9000;
                    hitEnemy.eggWobble = false;
                  } else {
                    // Shooting an already-egged enemy launches it off-screen until respawn!
                    sound.playEggLaunch();
                    hitEnemy.isEgg = false;
                    hitEnemy.isFlownAway = true;
                    hitEnemy.respawnTimer = 5000;
                  }
                }
              }
            }
          }

          // 4. Update Enemy Timers, Egg Rafts, Respawns & AI
          for (const en of s.enemies) {
            if (en.vanished) continue;

            // 4a. Respawn timer (with classic Lolo spawn-blocking!)
            if (en.isFlownAway) {
              en.respawnTimer = (en.respawnTimer ?? 0) - dtMs;
              if (en.respawnTimer <= 0) {
                if (!isTileOccupiedByEntity(s, en.startX, en.startY, en.id)) {
                  en.isFlownAway = false;
                  en.isEgg = false;
                  en.isInWater = false;
                  en.isRolling = false;
                  en.x = en.startX;
                  en.y = en.startY;
                  en.renderX = en.startX;
                  en.renderY = en.startY;
                  en.lastMoveTime = now + 350;
                } else {
                  // Blocked spawn: wait cleanly and re-check
                  en.respawnTimer = 450;
                }
              }
              continue;
            }

            // 4b. Floating Egg Raft in Water
            if (en.isEgg && en.isInWater) {
              en.waterTimer = (en.waterTimer ?? 9000) - dtMs;
              en.eggWobble = en.waterTimer <= 3000;
              if (en.waterTimer <= 0) {
                const raftX = en.x;
                const raftY = en.y;
                en.isEgg = false;
                en.isInWater = false;
                en.eggWobble = false;
                en.isFlownAway = true;
                en.respawnTimer = 4500;
                sound.playEggSplash();

                // If Lolo was still standing on the sinking raft -> Drowned!
                if (s.player.x === raftX && s.player.y === raftY) {
                  triggerDeath('A balsa afundou com você no fosso!');
                  break;
                }
              }
              continue;
            }

            // 4c. Egg on Land Hatching Timer
            if (en.isEgg) {
              en.eggTimer = (en.eggTimer ?? 9000) - dtMs;
              en.eggWobble = en.eggTimer <= 2500;
              if (en.eggTimer <= 0) {
                en.isEgg = false;
                en.eggWobble = false;
                en.lastMoveTime = now + 300;
              }
              continue;
            }

            // 4d. Sleeping Leeper obstacle does nothing
            if (en.isSleepingObstacle) {
              continue;
            }

            // Smoothly lerp enemy visual position toward logical grid position
            const lerpRate = Math.min(1, dtSec * 14);
            en.renderX += (en.x - en.renderX) * lerpRate;
            en.renderY += (en.y - en.renderY) * lerpRate;
            if (Math.abs(en.x - en.renderX) < 0.02) en.renderX = en.x;
            if (Math.abs(en.y - en.renderY) < 0.02) en.renderY = en.y;

            const pX = s.player.x;
            const pY = s.player.y;

            // 4e. DON MEDUSA Patrol (obstacle-aware!)
            if (en.type === 'DON_MEDUSA') {
              const interval = 1000 / (en.patrolSpeed || 1.4);
              if (now - (en.lastMoveTime || 0) >= interval) {
                en.lastMoveTime = now;
                const axis = en.patrolAxis || 'X';
                const minB = en.patrolMin ?? 1;
                const maxB = en.patrolMax ?? 9;

                if (axis === 'X') {
                  let step = en.dir === 'RIGHT' ? 1 : -1;
                  let nx = en.x + step;
                  if (nx > maxB || nx < minB || !canEnemyStepTo(s, en, nx, en.y, false)) {
                    step = -step;
                    en.dir = step > 0 ? 'RIGHT' : 'LEFT';
                    nx = en.x + step;
                    if (nx <= maxB && nx >= minB && canEnemyStepTo(s, en, nx, en.y, false)) {
                      en.x = nx;
                    }
                  } else {
                    en.x = nx;
                  }
                } else {
                  let step = en.dir === 'DOWN' ? 1 : -1;
                  let ny = en.y + step;
                  if (ny > maxB || ny < minB || !canEnemyStepTo(s, en, en.x, ny, false)) {
                    step = -step;
                    en.dir = step > 0 ? 'DOWN' : 'UP';
                    ny = en.y + step;
                    if (ny <= maxB && ny >= minB && canEnemyStepTo(s, en, en.x, ny, false)) {
                      en.y = ny;
                    }
                  } else {
                    en.y = ny;
                  }
                }
              }
            }

            // 4f. MEDUSA & DON MEDUSA Lethal Line-of-Sight Check
            if ((en.type === 'MEDUSA' || en.type === 'DON_MEDUSA') && now > laserCooldownRef.current) {
              if (en.x === pX || en.y === pY) {
                let blocked = false;
                if (en.x === pX) {
                  const step = pY > en.y ? 1 : -1;
                  for (let y = en.y + step; y !== pY; y += step) {
                    if (isSightBlocked(s, en.x, y, en.id)) {
                      blocked = true;
                      break;
                    }
                  }
                } else {
                  const step = pX > en.x ? 1 : -1;
                  for (let x = en.x + step; x !== pX; x += step) {
                    if (isSightBlocked(s, x, en.y, en.id)) {
                      blocked = true;
                      break;
                    }
                  }
                }

                if (!blocked) {
                  sound.playLaser();
                  s.laserBeam = {
                    startX: en.x,
                    startY: en.y,
                    endX: pX,
                    endY: pY,
                    sourceType: en.type,
                    active: true,
                    timer: 420
                  };
                  triggerDeath(
                    en.type === 'MEDUSA'
                      ? 'Atingido pelo olhar fatal da Medusa!'
                      : 'Alvejado pela patrulha da Don Medusa!'
                  );
                  break;
                }
              }
            }

            // 4g. GOLG Directional Fireball (ONLY in en.dir after waking!)
            if (en.type === 'GOLG' && en.isAwake && now >= (en.fireCooldown || 0)) {
              const { dx, dy } = DIR_DELTA[en.dir];
              const alignedInFacingDir =
                (en.dir === 'UP' && pX === en.x && pY < en.y) ||
                (en.dir === 'DOWN' && pX === en.x && pY > en.y) ||
                (en.dir === 'LEFT' && pY === en.y && pX < en.x) ||
                (en.dir === 'RIGHT' && pY === en.y && pX > en.x);

              if (alignedInFacingDir) {
                let blocked = false;
                let cx = en.x + dx;
                let cy = en.y + dy;
                while (cx !== pX || cy !== pY) {
                  if (isSightBlocked(s, cx, cy, en.id)) {
                    blocked = true;
                    break;
                  }
                  cx += dx;
                  cy += dy;
                }

                if (!blocked) {
                  en.fireCooldown = now + 1150;
                  sound.playLaser();
                  s.fireballs.push({
                    id: `fb_${en.id}_${now}`,
                    x: en.x + dx * 0.4,
                    y: en.y + dy * 0.4,
                    dir: en.dir,
                    active: true
                  });
                }
              }
            }

            // 4h. SKULL Smart 2-Axis Chase (respects GRASS sanctuary & obstacles)
            if (en.type === 'SKULL' && en.isAwake) {
              if (now - (en.lastMoveTime || 0) >= 390) {
                en.lastMoveTime = now;
                const ddx = pX - en.x;
                const ddy = pY - en.y;

                const candidates: { nx: number; ny: number; dir: Direction }[] = [];
                if (Math.abs(ddx) >= Math.abs(ddy)) {
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                } else {
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                }

                for (const cand of candidates) {
                  if (canEnemyStepTo(s, en, cand.nx, cand.ny, true)) {
                    en.x = cand.nx;
                    en.y = cand.ny;
                    en.dir = cand.dir;
                    if (en.x === pX && en.y === pY) {
                      triggerDeath('O Crânio alcançou você!');
                    }
                    break;
                  }
                }
              }
            }

            // 4i. ALMA Patrol & Rapid Sightline Roll (respects obstacles & GRASS)
            if (en.type === 'ALMA') {
              const aligned = en.x === pX || en.y === pY;
              let canRoll = false;
              let rollDir: Direction = en.dir;

              if (aligned) {
                rollDir = en.x === pX ? (pY > en.y ? 'DOWN' : 'UP') : (pX > en.x ? 'RIGHT' : 'LEFT');
                const { dx, dy } = DIR_DELTA[rollDir];
                let cx = en.x + dx;
                let cy = en.y + dy;
                canRoll = true;
                while (cx !== pX || cy !== pY) {
                  if (!canEnemyStepTo(s, en, cx, cy, true)) {
                    canRoll = false;
                    break;
                  }
                  cx += dx;
                  cy += dy;
                }
                if (s.grid[pY][pX] === 'GRASS') canRoll = false;
              }

              en.isRolling = canRoll;
              const speedMs = canRoll ? 175 : 460;

              if (now - (en.lastMoveTime || 0) >= speedMs) {
                en.lastMoveTime = now;
                if (canRoll) {
                  en.dir = rollDir;
                  const { dx, dy } = DIR_DELTA[rollDir];
                  const nx = en.x + dx;
                  const ny = en.y + dy;
                  if (canEnemyStepTo(s, en, nx, ny, true)) {
                    en.x = nx;
                    en.y = ny;
                    if (en.x === pX && en.y === pY) {
                      triggerDeath('O Tatu Alma atropelou você!');
                    }
                  }
                } else {
                  const axis = en.patrolAxis || 'X';
                  const minB = en.patrolMin ?? 1;
                  const maxB = en.patrolMax ?? 9;
                  if (axis === 'X') {
                    let step = en.dir === 'RIGHT' ? 1 : -1;
                    let nx = en.x + step;
                    if (nx > maxB || nx < minB || !canEnemyStepTo(s, en, nx, en.y, true)) {
                      step = -step;
                      en.dir = step > 0 ? 'RIGHT' : 'LEFT';
                      nx = en.x + step;
                    }
                    if (nx <= maxB && nx >= minB && canEnemyStepTo(s, en, nx, en.y, true)) {
                      en.x = nx;
                      if (en.x === pX && en.y === pY) triggerDeath('O Tatu Alma pegou você!');
                    }
                  } else {
                    let step = en.dir === 'DOWN' ? 1 : -1;
                    let ny = en.y + step;
                    if (ny > maxB || ny < minB || !canEnemyStepTo(s, en, en.x, ny, true)) {
                      step = -step;
                      en.dir = step > 0 ? 'DOWN' : 'UP';
                      ny = en.y + step;
                    }
                    if (ny <= maxB && ny >= minB && canEnemyStepTo(s, en, en.x, ny, true)) {
                      en.y = ny;
                      if (en.x === pX && en.y === pY) triggerDeath('O Tatu Alma pegou você!');
                    }
                  }
                }
              }
            }

            // 4j. ROCKY Harmless Pursuer (chases, gently pushes Lolo, blocks Medusa beams!)
            if (en.type === 'ROCKY') {
              if (now - (en.lastMoveTime || 0) >= 520) {
                en.lastMoveTime = now;
                const ddx = pX - en.x;
                const ddy = pY - en.y;
                const candidates: { nx: number; ny: number; dir: Direction }[] = [];
                if (Math.abs(ddx) >= Math.abs(ddy)) {
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                } else {
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                }

                for (const cand of candidates) {
                  // If Rocky bumps into Lolo, try to gently shove Lolo 1 tile away harmlessly!
                  if (cand.nx === pX && cand.ny === pY && !s.player.isMoving) {
                    const { dx, dy } = DIR_DELTA[cand.dir];
                    const shoveX = pX + dx;
                    const shoveY = pY + dy;
                    if (
                      shoveX >= 0 &&
                      shoveX < 11 &&
                      shoveY >= 0 &&
                      shoveY < 11 &&
                      !isArrowBlocking(s.grid[pY][pX], cand.dir) &&
                      !isArrowBlocking(s.grid[shoveY][shoveX], cand.dir) &&
                      (s.grid[shoveY][shoveX] === 'EMPTY' ||
                        s.grid[shoveY][shoveX] === 'GRASS' ||
                        s.grid[shoveY][shoveX] === 'SAND' ||
                        s.grid[shoveY][shoveX] === 'BRIDGE_H' ||
                        s.grid[shoveY][shoveX] === 'BRIDGE_V' ||
                        s.grid[shoveY][shoveX].startsWith('ARROW_')) &&
                      !isTileOccupiedByEntity(s, shoveX, shoveY, en.id)
                    ) {
                      sound.playPush();
                      s.player.fromX = pX;
                      s.player.fromY = pY;
                      s.player.x = shoveX;
                      s.player.y = shoveY;
                      s.player.targetX = shoveX;
                      s.player.targetY = shoveY;
                      s.player.isMoving = true;
                      s.player.moveProgress = 0;
                      s.player.moveDuration = 120;
                      en.x = cand.nx;
                      en.y = cand.ny;
                      en.dir = cand.dir;
                      checkTileInteractions(shoveX, shoveY);
                    }
                    break;
                  }

                  if (canEnemyStepTo(s, en, cand.nx, cand.ny, false)) {
                    en.x = cand.nx;
                    en.y = cand.ny;
                    en.dir = cand.dir;
                    break;
                  }
                }
              }
            }

            // 4k. LEEPER Classic Chaser (falls asleep permanently on touching Lolo!)
            if (en.type === 'LEEPER') {
              if (now - (en.lastMoveTime || 0) >= 440) {
                en.lastMoveTime = now;
                const manhattan = Math.abs(pX - en.x) + Math.abs(pY - en.y);
                if (manhattan === 1) {
                  // Touched Lolo! Falls asleep permanently right here as a solid obstacle!
                  en.isSleepingObstacle = true;
                  sound.playEggHit();
                  continue;
                }

                const ddx = pX - en.x;
                const ddy = pY - en.y;
                const candidates: { nx: number; ny: number; dir: Direction }[] = [];
                if (Math.abs(ddx) >= Math.abs(ddy)) {
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                } else {
                  if (ddy !== 0) candidates.push({ nx: en.x, ny: en.y + Math.sign(ddy), dir: ddy > 0 ? 'DOWN' : 'UP' });
                  if (ddx !== 0) candidates.push({ nx: en.x + Math.sign(ddx), ny: en.y, dir: ddx > 0 ? 'RIGHT' : 'LEFT' });
                }

                for (const cand of candidates) {
                  if (canEnemyStepTo(s, en, cand.nx, cand.ny, false)) {
                    en.x = cand.nx;
                    en.y = cand.ny;
                    en.dir = cand.dir;
                    if (Math.abs(pX - en.x) + Math.abs(pY - en.y) === 1) {
                      en.isSleepingObstacle = true;
                      sound.playEggHit();
                    }
                    break;
                  }
                }
              }
            }
          }

          // 5. Update Golg Moving Fireballs
          if (s.fireballs.length > 0 && !s.player.isDead) {
            const fbSpeed = 8.8; // tiles/sec
            const surviving: Fireball[] = [];

            for (const fb of s.fireballs) {
              if (!fb.active) continue;
              const { dx, dy } = DIR_DELTA[fb.dir];
              fb.x += dx * fbSpeed * dtSec;
              fb.y += dy * fbSpeed * dtSec;

              const gx = Math.round(fb.x);
              const gy = Math.round(fb.y);

              // Check hit on Lolo
              if (Math.abs(fb.x - s.player.renderX) < 0.48 && Math.abs(fb.y - s.player.renderY) < 0.48) {
                triggerDeath('Atingido pela bola de fogo do Dragão Golg!');
                fb.active = false;
                break;
              }

              // Blocked by walls, rocks, emeralds, eggs, or other enemies
              if (isSightBlocked(s, gx, gy)) {
                fb.active = false;
                continue;
              }

              surviving.push(fb);
            }
            s.fireballs = surviving;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [checkTileInteractions, executeStep, triggerDeath]);

  // Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (screenRef.current !== 'PLAYING' || keyboardBlockedRef.current) return;

      const key = e.key.toLowerCase();
      if ((key === 'enter' || key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a, input, select')) return;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'arrowup' || key === 'w') movePlayer('UP');
      else if (key === 'arrowdown' || key === 's') movePlayer('DOWN');
      else if (key === 'arrowleft' || key === 'a') movePlayer('LEFT');
      else if (key === 'arrowright' || key === 'd') movePlayer('RIGHT');
      else if (key === 'z' && !e.repeat) pushObject();
      else if (key === 'x' && !e.repeat) pullObject();
      else if (key === 'q' && !e.repeat) shootMagic();
      else if (key === 'e' && !e.repeat) useSpecialPower();
      else if (key === 'escape' || key === 'p') {
        e.preventDefault();
        if (e.repeat) return;
        if (onPauseShortcutRef.current) onPauseShortcutRef.current();
        else setScreen('PAUSED');
      }
      else if (key === 'm') {
        if (e.repeat) return;
        if (onMuteShortcutRef.current) onMuteShortcutRef.current();
        else sound.toggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, pushObject, pullObject, shootMagic, useSpecialPower, setScreen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPendingTransition();
      sound.stopBgm();
    };
  }, [clearPendingTransition]);

  return {
    screen,
    setScreen,
    liveRef,
    currentLevel: hudState.currentLevel,
    currentLevelIndex,
    unlockedLevel,
    highScore,
    crtEnabled,
    setCrtEnabled,
    player: hudState.player,
    hearts: hudState.hearts,
    movePlayer,
    pushObject,
    pullObject,
    shootMagic,
    useSpecialPower,
    resetRoom,
    undo,
    startGame,
    continueGame,
    loadLevel
  };
}
