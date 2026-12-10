/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Authentic Lolo 1, 2 & 3 Types & Interfaces
 */

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type WorldTheme = 'CASTLE' | 'GARDENS' | 'CRYSTAL_CAVERN' | 'SUN_TEMPLE' | 'SHADOW_TOWER';

export type SpecialPowerType = 'HAMMER' | 'BRIDGE' | 'ARROW_ROTATE';

export type TileType =
  | 'EMPTY'         // Standard walkable floor
  | 'GRASS'         // Lolo safe sanctuary: Lolo walks freely, enemies cannot enter!
  | 'SAND'          // Slows Lolo's movement speed by 50% (classic Lolo 2/3 mechanic)
  | 'WALL'          // Solid wall (blocks movement, sightlines & shots)
  | 'TREE'          // Solid obstacle for walking, BUT beams & magic pass through (classic Lolo rule!)
  | 'ROCK'          // Heavy boulder (blocks movement, sightlines & shots; smashable with HAMMER)
  | 'WATER'         // Water moat (impassable; egg becomes raft, BRIDGE builds permanent bridge)
  | 'LAVA'          // Molten lava (impassable; BRIDGE builds temporary bridge)
  | 'BRIDGE_H'      // Horizontal walkable bridge over water/lava
  | 'BRIDGE_V'      // Vertical walkable bridge over water/lava
  | 'ARROW_UP'      // One-way arrow (blocks moving DOWN)
  | 'ARROW_DOWN'    // One-way arrow (blocks moving UP)
  | 'ARROW_LEFT'    // One-way arrow (blocks moving RIGHT)
  | 'ARROW_RIGHT';  // One-way arrow (blocks moving LEFT)

export type EnemyType =
  | 'SNAKEY'      // Sedentary green serpent, harmless, ideal for eggs & water rafts
  | 'GOLG'        // Sleeping dragon; wakes on last heart and fires fireballs ONLY in facing direction
  | 'SKULL'       // Sleeping skull; wakes on last heart and chases Lolo
  | 'ALMA'        // Armored armadillo; patrols and rolls rapidly when aligned with Lolo
  | 'MEDUSA'      // Invulnerable statue; instant lethal beam in 4 directions if sightline is clear
  | 'DON_MEDUSA'  // Invulnerable patrolling Medusa; reverses on obstacles, fires lethal beam
  | 'ROCKY'       // Harmless pursuer; chases & corners Lolo, blocks Medusa beams
  | 'LEEPER';     // Classic Lolo 1-3 enemy; chases Lolo and falls asleep permanently on touch as a solid blocker!

export interface Position {
  x: number;
  y: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface HeartFramer {
  id: string;
  x: number;
  y: number;
  shotsGranted: number;
  collected: boolean;
}

export interface EmeraldFramer {
  id: string;
  x: number;
  y: number;
  renderX: number;
  renderY: number;
}

export interface JewelChest {
  x: number;
  y: number;
  isOpen: boolean;
  isCollected: boolean;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  startX: number;
  startY: number;
  dir: Direction;
  patrolMin?: number;
  patrolMax?: number;
  patrolAxis?: 'X' | 'Y';
  patrolSpeed?: number;
  isEgg: boolean;
  eggTimer?: number;
  eggWobble?: boolean;
  isFlownAway?: boolean;
  respawnTimer?: number;
  isInWater?: boolean;
  waterTimer?: number;
  isAwake?: boolean;
  isRolling?: boolean;
  isSleepingObstacle?: boolean; // Leeper fell asleep permanently on touching Lolo!
  lastMoveTime?: number;
  fireCooldown?: number;        // Gol fireball cadence
  vanished?: boolean;           // Cleared when Jewel is collected!
}

export interface MagicShot {
  x: number;
  y: number;
  dir: Direction;
  active: boolean;
}

export interface Fireball {
  id: string;
  x: number;
  y: number;
  dir: Direction;
  active: boolean;
}

export interface LaserBeam {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  sourceType: 'MEDUSA' | 'DON_MEDUSA' | 'GOLG';
  active: boolean;
  timer: number;
}

export interface RoomSpecialPower {
  type: SpecialPowerType;
  heartsNeeded: number;
}

export interface RoomDefinition {
  id: number;            // 1 to 50
  world: number;         // 1 to 5
  roomNumber: number;    // 1 to 10
  worldName: string;
  name: string;
  subtitle: string;
  hint: string;
  theme: WorldTheme;
  specialPower?: RoomSpecialPower;
  grid: TileType[][];    // 11 rows x 11 columns
  exitDoor: { x: number; y: number };
  chest: { x: number; y: number };
  hearts: { x: number; y: number; shots: number }[];
  emeralds: { x: number; y: number }[];
  enemies: {
    type: EnemyType;
    x: number;
    y: number;
    dir?: Direction;
    patrolMin?: number;
    patrolMax?: number;
    patrolAxis?: 'X' | 'Y';
    patrolSpeed?: number;
  }[];
  playerStart: { x: number; y: number; dir?: Direction };
}

export interface PlayerState {
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  fromX: number;
  fromY: number;
  targetX: number;
  targetY: number;
  dir: Direction;
  isMoving: boolean;
  isPushing: boolean;
  moveProgress: number;
  moveDuration: number;
  shots: number;
  lives: number;
  score: number;
  powerType: SpecialPowerType | null;
  powerHeartsNeeded: number;
  powerAvailable: boolean;
  powerUsed: boolean;
  isDead: boolean;
  isVictory: boolean;
  deathReason?: string;
  animationFrame: number;
}

export interface HistorySnapshot {
  grid: TileType[][];
  player: {
    x: number;
    y: number;
    dir: Direction;
    shots: number;
    powerAvailable: boolean;
    powerUsed: boolean;
  };
  hearts: { id: string; collected: boolean }[];
  emeralds: { id: string; x: number; y: number }[];
  enemies: {
    id: string;
    x: number;
    y: number;
    dir: Direction;
    isEgg: boolean;
    eggTimer?: number;
    isInWater?: boolean;
    waterTimer?: number;
    isFlownAway?: boolean;
    respawnTimer?: number;
    isAwake?: boolean;
    isSleepingObstacle?: boolean;
    vanished?: boolean;
  }[];
  chest: { isOpen: boolean; isCollected: boolean };
}

export interface LiveRenderState {
  currentLevel: RoomDefinition;
  grid: TileType[][];
  player: PlayerState;
  hearts: HeartFramer[];
  emeralds: EmeraldFramer[];
  chest: JewelChest;
  enemies: Enemy[];
  magicShot: MagicShot | null;
  fireballs: Fireball[];
  laserBeam: LaserBeam | null;
}

export type GameScreen = 'TITLE' | 'PLAYING' | 'PAUSED' | 'STORY' | 'LEVEL_SELECT' | 'GAME_OVER' | 'ALL_CLEAR';
