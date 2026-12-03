/**
 * ADVENTURES OF LOLO - GBA EDITION
 * 5 Worlds with 10 Rooms each (50 Total Rooms)
 *
 * Authentic Adventures of Lolo 1, 2 & 3 puzzle design:
 * - Zero spawn-kills, zero overlapping entities, verified logical solutions
 * - Introduces Grass sanctuaries, Sand slowdown, Egg Rafts, Leeper blockers,
 *   Rocky shields, Directional Gol fireballs, One-Way Arrows, and Special Powers
 *   (Hammer, Bridge Builder, Arrow Rotator)
 */

import { RoomDefinition, TileType, WorldTheme, RoomSpecialPower } from './types';

function makeEmptyGrid(): TileType[][] {
  const grid: TileType[][] = [];
  for (let r = 0; r < 11; r++) {
    const row: TileType[] = [];
    for (let c = 0; c < 11; c++) {
      row.push('EMPTY');
    }
    grid.push(row);
  }
  return grid;
}

// Helper to parse clean 11x11 ASCII blueprints so layouts are impossible to misalign!
// Legend:
// '.' EMPTY | 'G' GRASS | 'S' SAND | '#' WALL | 'T' TREE | 'R' ROCK
// '~' WATER | 'L' LAVA  | '-' BRIDGE_H | '|' BRIDGE_V
// '^' ARROW_UP | 'v' ARROW_DOWN | '<' ARROW_LEFT | '>' ARROW_RIGHT
function gridFromAscii(rows: string[]): TileType[][] {
  const map: Record<string, TileType> = {
    '.': 'EMPTY',
    'G': 'GRASS',
    'S': 'SAND',
    '#': 'WALL',
    'T': 'TREE',
    'R': 'ROCK',
    '~': 'WATER',
    'L': 'LAVA',
    '-': 'BRIDGE_H',
    '|': 'BRIDGE_V',
    '^': 'ARROW_UP',
    'v': 'ARROW_DOWN',
    '<': 'ARROW_LEFT',
    '>': 'ARROW_RIGHT'
  };

  const g = makeEmptyGrid();
  for (let r = 0; r < 11; r++) {
    const line = rows[r] || '...........';
    for (let c = 0; c < 11; c++) {
      g[r][c] = map[line[c]] || 'EMPTY';
    }
  }
  return g;
}

// Handcrafted World 1 (Rooms 1-1 to 1-10) introducing every classic Lolo 1-3 mechanic cleanly
const WORLD_1_ROOMS: RoomDefinition[] = [
  // ROOM 1-1: Basic movement, blocks, hearts & chest
  {
    id: 1,
    world: 1,
    roomNumber: 1,
    worldName: 'O Castelo Esmeralda',
    name: 'O Pátio das Rosas',
    subtitle: 'Aprendizado: Blocos e Corações',
    hint: 'Empurre os blocos para abrir caminho e pegue os 3 corações para abrir o Baú Real!',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '..T.....T..',
      '...........',
      '.....R.....',
      '...........',
      '...........',
      '.....R.....',
      '...........',
      '..T.....T..',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 5 },
    hearts: [
      { x: 2, y: 3, shots: 0 },
      { x: 8, y: 3, shots: 0 },
      { x: 5, y: 8, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 4 },
      { x: 6, y: 4 }
    ],
    enemies: [
      { type: 'SNAKEY', x: 2, y: 6, dir: 'RIGHT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-2: Safe spawn Medusa shield tutorial (FIXED: Lolo spawns safely off Medusa's sightline!)
  {
    id: 2,
    world: 1,
    roomNumber: 2,
    worldName: 'O Castelo Esmeralda',
    name: 'O Olhar da Medusa',
    subtitle: 'Escudo Protetor',
    hint: 'Medusas são imunes a magia! Empurre blocos para bloquear a visão dela antes de cruzar a fila ou coluna.',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '...........',
      '...........',
      '.##.....##.',
      '...........',
      '...........',
      '...........',
      '.##.....##.',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 1, shots: 0 },
      { x: 9, y: 1, shots: 0 },
      { x: 8, y: 9, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 6 },
      { x: 6, y: 6 },
      { x: 5, y: 3 }
    ],
    enemies: [
      { type: 'MEDUSA', x: 5, y: 5 }
    ],
    playerStart: { x: 2, y: 9, dir: 'UP' }
  },

  // ROOM 1-3: Authentic Egg Raft crossing across the moat!
  {
    id: 3,
    world: 1,
    roomNumber: 3,
    worldName: 'O Castelo Esmeralda',
    name: 'A Balsa do Fosso',
    subtitle: 'Magia de Ovos e Rios',
    hint: 'Pegue o coração azul para ganhar 2 tiros. Transforme o Snakey em ovo e empurre-o na água para atravessar!',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '...........',
      '...T...T...',
      '...........',
      '~~~~~~~~~~~',
      '...........',
      '...........',
      '...........',
      '..T.....T..',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 2, y: 7, shots: 2 },
      { x: 8, y: 7, shots: 0 },
      { x: 2, y: 2, shots: 0 }
    ],
    emeralds: [
      { x: 7, y: 7 }
    ],
    enemies: [
      { type: 'SNAKEY', x: 5, y: 6, dir: 'DOWN' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-4: Directional Golg Dragons (shoot fireballs ONLY in facing direction!)
  {
    id: 4,
    world: 1,
    roomNumber: 4,
    worldName: 'O Castelo Esmeralda',
    name: 'O Sono dos Dragões',
    subtitle: 'Golg Direcional',
    hint: 'Dragões Golg acordam no último coração e cospem bolas de fogo apenas para onde olham. Bloqueie-os antes!',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '...........',
      '...........',
      '...R...R...',
      '...........',
      '...........',
      '...........',
      '...R...R...',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 1, shots: 0 },
      { x: 9, y: 1, shots: 0 },
      { x: 1, y: 9, shots: 0 },
      { x: 9, y: 9, shots: 0 }
    ],
    emeralds: [
      { x: 2, y: 6 },
      { x: 8, y: 6 }
    ],
    enemies: [
      { type: 'GOLG', x: 2, y: 3, dir: 'DOWN' },
      { type: 'GOLG', x: 8, y: 3, dir: 'DOWN' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-5: Crossfire Medusas & Tree sightline lesson (Trees do NOT block Medusa beams!)
  {
    id: 5,
    world: 1,
    roomNumber: 5,
    worldName: 'O Castelo Esmeralda',
    name: 'A Galeria dos Espelhos',
    subtitle: 'Fogo Cruzado',
    hint: 'Atenção: árvores NÃO bloqueiam o raio da Medusa! Use os 2 blocos de baixo para proteger a passagem central e os de cima para bloquear as colunas laterais.',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '...........',
      '..#.....#..',
      '..#T...T#..',
      '..#.....#..',
      '..#.....#..',
      '..#.....#..',
      '..#.....#..',
      '..#.....#..',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 5, shots: 0 },
      { x: 9, y: 5, shots: 0 },
      { x: 5, y: 8, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 4 },
      { x: 6, y: 4 },
      { x: 4, y: 7 },
      { x: 6, y: 7 }
    ],
    enemies: [
      { type: 'MEDUSA', x: 3, y: 5 },
      { type: 'MEDUSA', x: 7, y: 5 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-6: Sleeping Skulls + Grass Sanctuary tiles (FIXED chest outside wall!)
  {
    id: 6,
    world: 1,
    roomNumber: 6,
    worldName: 'O Castelo Esmeralda',
    name: 'O Santuário da Grama',
    subtitle: 'Crânios e Grama Segura',
    hint: 'Inimigos NÃO podem pisar na grama verde! Use a grama como abrigo seguro após acordar os Crânios.',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '....GGG....',
      '....GGG....',
      '...#...#...',
      '....GGG....',
      '....GGG....',
      '...#...#...',
      '...........',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 2 },
    hearts: [
      { x: 1, y: 2, shots: 1 },
      { x: 9, y: 2, shots: 1 },
      { x: 5, y: 8, shots: 0 }
    ],
    emeralds: [
      { x: 3, y: 5 },
      { x: 7, y: 5 }
    ],
    enemies: [
      { type: 'SKULL', x: 1, y: 8 },
      { type: 'SKULL', x: 9, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-7: Special Power HAMMER! Smash a Rock barrier to enter the vault!
  {
    id: 7,
    world: 1,
    roomNumber: 7,
    worldName: 'O Castelo Esmeralda',
    name: 'O Martelo do Ferreiro',
    subtitle: 'Poder Especial: Martelo',
    hint: 'Pegue 2 corações para liberar o MARTELO (tecla C ou botão B). Vire para a rocha no meio e quebre-a!',
    theme: 'CASTLE',
    specialPower: { type: 'HAMMER', heartsNeeded: 2 },
    grid: gridFromAscii([
      '...........',
      '...........',
      '...........',
      '..###R###..',
      '...........',
      '...........',
      '..##...##..',
      '...........',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 2, y: 7, shots: 2 },
      { x: 8, y: 7, shots: 0 },
      { x: 2, y: 1, shots: 0 }
    ],
    emeralds: [
      { x: 3, y: 5 },
      { x: 7, y: 5 }
    ],
    enemies: [
      { type: 'SNAKEY', x: 5, y: 5, dir: 'LEFT' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-8: Alma rolling armadillo + Sand slowdown tiles!
  {
    id: 8,
    world: 1,
    roomNumber: 8,
    worldName: 'O Castelo Esmeralda',
    name: 'As Dunas do Tatu',
    subtitle: 'Areia Lenta e Alma',
    hint: 'A areia reduz sua velocidade! Não fique alinhado com o Alma sobre a areia — use blocos ou magia para travá-lo.',
    theme: 'CASTLE',
    grid: gridFromAscii([
      '...........',
      '...........',
      '...........',
      '...#SSS#...',
      '....SSS....',
      '...........',
      '...#SSS#...',
      '....GGG....',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 2, shots: 2 },
      { x: 9, y: 2, shots: 1 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 5 },
      { x: 6, y: 5 }
    ],
    enemies: [
      { type: 'ALMA', x: 2, y: 5, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-9: Don Medusa patrol + Special Power BRIDGE!
  {
    id: 9,
    world: 1,
    roomNumber: 9,
    worldName: 'O Castelo Esmeralda',
    name: 'A Ponte da Don Medusa',
    subtitle: 'Poder Especial: Ponte',
    hint: 'Pegue 2 corações para liberar a PONTE (tecla C ou botão B). Construa a ponte sobre a água e passe pela Don Medusa!',
    theme: 'CASTLE',
    specialPower: { type: 'BRIDGE', heartsNeeded: 2 },
    grid: gridFromAscii([
      '...........',
      '...........',
      '...........',
      '...........',
      '~~~~~~~~~~~',
      '...........',
      '...........',
      '..#.....#..',
      '...........',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 0 },
      { x: 9, y: 7, shots: 0 },
      { x: 1, y: 1, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 6 },
      { x: 6, y: 6 },
      { x: 5, y: 2 }
    ],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 3, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X', patrolSpeed: 1.3 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },

  // ROOM 1-10: Leeper blocker + Arrow Rotator power + Royal Castle Finale!
  {
    id: 10,
    world: 1,
    roomNumber: 10,
    worldName: 'O Castelo Esmeralda',
    name: 'A Sala do Trono Real',
    subtitle: 'Leeper & Rotação de Seta',
    hint: 'O Leeper dorme permanentemente ao encostar em você — use-o para bloquear a Medusa! Gire a seta com o poder (C/B)!',
    theme: 'CASTLE',
    specialPower: { type: 'ARROW_ROTATE', heartsNeeded: 2 },
    grid: gridFromAscii([
      '...........',
      '...........',
      '..#.....#..',
      '..###v###..',
      '...........',
      '...........',
      '..#..G..#..',
      '...........',
      '..#.....#..',
      '...........',
      '...........'
    ]),
    exitDoor: { x: 5, y: -1 },
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 6, shots: 2 },
      { x: 9, y: 6, shots: 2 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [
      { x: 4, y: 5 },
      { x: 6, y: 5 }
    ],
    enemies: [
      { type: 'MEDUSA', x: 2, y: 4 },
      { type: 'LEEPER', x: 8, y: 5, dir: 'LEFT' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  }
];

// Blueprint generator for Worlds 2–5 (40 rooms across 20 distinct handcrafted layouts!)
interface BlueprintTemplate {
  namePrefix: string;
  subtitle: string;
  hint: string;
  specialPower?: RoomSpecialPower;
  ascii: string[];
  chest: { x: number; y: number };
  hearts: { x: number; y: number; shots: number }[];
  emeralds: { x: number; y: number }[];
  enemies: RoomDefinition['enemies'];
  playerStart: { x: number; y: number; dir?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' };
}

const WORLD_2_TEMPLATES: BlueprintTemplate[] = [
  // 2A: River Crossing with Snakey Raft + Grass Island
  {
    namePrefix: 'Riacho das Ninfas',
    subtitle: 'Balsas e Ilhas',
    hint: 'Use a magia no Snakey e empurre o ovo no rio para alcançar a ilha norte com segurança.',
    ascii: [
      '...........',
      '.T.......T.',
      '....GGG....',
      '...........',
      '~~~~~.~~~~~',
      '...........',
      '...........',
      '.T.......T.',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 2, y: 6, shots: 2 },
      { x: 8, y: 6, shots: 0 },
      { x: 5, y: 2, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 6 }, { x: 6, y: 6 }],
    enemies: [
      { type: 'SNAKEY', x: 3, y: 7, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 2, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 2B: Rocky Shield vs Medusa in the Gardens
  {
    namePrefix: 'Bosque do Rocky',
    subtitle: 'Escudo Vivo',
    hint: 'Rocky persegue sem matar e bloqueia raios da Medusa! Use-o junto com blocos para cruzar o bosque.',
    ascii: [
      '...........',
      '...........',
      '..T..G..T..',
      '...........',
      '.##.....##.',
      '...........',
      '..T..G..T..',
      '...........',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 2, shots: 1 },
      { x: 9, y: 2, shots: 1 },
      { x: 8, y: 8, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'MEDUSA', x: 5, y: 4 },
      { type: 'ROCKY', x: 2, y: 7, dir: 'RIGHT' }
    ],
    playerStart: { x: 2, y: 9, dir: 'UP' }
  },
  // 2C: Bridge Power across Twin Canals
  {
    namePrefix: 'Canais de Esmeralda',
    subtitle: 'Poder Especial: Ponte',
    hint: 'Colete 2 corações para liberar a PONTE (C/B) e construa passagem sobre o segundo canal.',
    specialPower: { type: 'BRIDGE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '~~~~~~~~~~~',
      '...........',
      '...GGGGG...',
      '...........',
      '~~~~~|~~~~~',
      '...........',
      '..T.....T..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 8, shots: 2 },
      { x: 8, y: 4, shots: 0 },
      { x: 2, y: 4, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 7 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'SKULL', x: 1, y: 5 },
      { type: 'GOLG', x: 9, y: 4, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 2D: Leeper & Grass Maze
  {
    namePrefix: 'Labirinto do Leeper',
    subtitle: 'Dorminhoco Estratégico',
    hint: 'Deixe o Leeper dormir em um lugar útil — cuidado para não trancar sua própria passagem!',
    ascii: [
      '...........',
      '..T.....T..',
      '....GGG....',
      '..#.....#..',
      '...........',
      '..#..G..#..',
      '...........',
      '..T.....T..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 4, shots: 2 },
      { x: 9, y: 4, shots: 0 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 6 }, { x: 6, y: 6 }],
    enemies: [
      { type: 'LEEPER', x: 3, y: 5, dir: 'RIGHT' },
      { type: 'ALMA', x: 8, y: 6, dir: 'LEFT', patrolMin: 3, patrolMax: 9, patrolAxis: 'X' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 2E: Hammer Garden Gate + Don Medusa
  {
    namePrefix: 'Portão das Flores',
    subtitle: 'Poder Especial: Martelo',
    hint: 'Quebre a rocha central com o MARTELO (C/B) após coletar 2 corações e desvie da Don Medusa!',
    specialPower: { type: 'HAMMER', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '...........',
      '..###R###..',
      '....GGG....',
      '...........',
      '..T..S..T..',
      '...........',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 2 },
      { x: 9, y: 7, shots: 0 },
      { x: 1, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 2, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X', patrolSpeed: 1.35 },
      { type: 'SNAKEY', x: 5, y: 7, dir: 'UP' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  }
];

const WORLD_3_TEMPLATES: BlueprintTemplate[] = [
  // 3A: One-Way Crystal Corridors + Arrow Rotator
  {
    namePrefix: 'Salão das Setas',
    subtitle: 'Poder: Girar Seta',
    hint: 'As setas bloqueiam o sentido contrário! Colete 2 corações e use Girar Seta (C/B) para abrir retorno.',
    specialPower: { type: 'ARROW_ROTATE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '..#..R..#..',
      '..###v###..',
      '..>>>.<<<..',
      '...........',
      '..<<<.>>>..',
      '...........',
      '..R.....R..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 5, shots: 2 },
      { x: 9, y: 5, shots: 0 },
      { x: 5, y: 8, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 7 }, { x: 6, y: 7 }],
    enemies: [
      { type: 'SNAKEY', x: 2, y: 7, dir: 'RIGHT' },
      { type: 'SKULL', x: 9, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 3B: Crystal Sand & Alma Ambush
  {
    namePrefix: 'Gruta de Quartzo',
    subtitle: 'Areia e Emboscada',
    hint: 'A areia cristalina retarda seus passos. Sele o Alma em ovo ou bloqueie seu corredor com caixas!',
    ascii: [
      '...........',
      '..R.....R..',
      '....SSS....',
      '...........',
      '.#..GGG..#.',
      '...........',
      '....SSS....',
      '..R.....R..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 3, shots: 2 },
      { x: 9, y: 3, shots: 1 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [{ x: 3, y: 5 }, { x: 7, y: 5 }],
    enemies: [
      { type: 'ALMA', x: 2, y: 5, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 3C: Subterranean River & Hammer
  {
    namePrefix: 'Lago Subterrâneo',
    subtitle: 'Martelo e Balsa',
    hint: 'Empurre o ovo de Snakey no rio ou quebre a rocha da margem com o Martelo (C/B)!',
    specialPower: { type: 'HAMMER', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '..##.R.##..',
      '...........',
      '~~~~|~~~~~~',
      '...........',
      '....GGG....',
      '...........',
      '..R.....R..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 2, y: 7, shots: 2 },
      { x: 8, y: 7, shots: 0 },
      { x: 8, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'SNAKEY', x: 7, y: 6, dir: 'UP' },
      { type: 'MEDUSA', x: 1, y: 3 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 3D: Twin Leeper & Medusa Cross
  {
    namePrefix: 'Abismo das Sombras',
    subtitle: 'Leeper Escudo',
    hint: 'Atraia os Leepers para a linha de visão da Medusa antes de avançar ao baú!',
    ascii: [
      '...........',
      '...........',
      '..#.....#..',
      '....GGG....',
      '...........',
      '..#.....#..',
      '...........',
      '....GGG....',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 2, shots: 1 },
      { x: 9, y: 2, shots: 1 },
      { x: 1, y: 8, shots: 0 }
    ],
    emeralds: [{ x: 5, y: 5 }, { x: 4, y: 6 }],
    enemies: [
      { type: 'MEDUSA', x: 3, y: 4 },
      { type: 'LEEPER', x: 7, y: 4, dir: 'LEFT' },
      { type: 'ROCKY', x: 8, y: 7, dir: 'UP' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 3E: Don Medusa Cavern Bridge
  {
    namePrefix: 'Ponte de Cristal',
    subtitle: 'Poder Especial: Ponte',
    hint: 'Construa uma ponte com o poder (C/B) longe da linha de tiro da Don Medusa!',
    specialPower: { type: 'BRIDGE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '...........',
      '...........',
      '~~~~~~~~~~~',
      '....GGG....',
      '..#.....#..',
      '...........',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 2 },
      { x: 9, y: 7, shots: 0 },
      { x: 9, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 2 }],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 3, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X', patrolSpeed: 1.45 },
      { type: 'SKULL', x: 2, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  }
];

const WORLD_4_TEMPLATES: BlueprintTemplate[] = [
  // 4A: Lava Canals & Bridge Builder
  {
    namePrefix: 'Fosso de Magma',
    subtitle: 'Lava e Ponte Mágica',
    hint: 'A lava é letal para ovos! Colete 2 corações e use a PONTE (C/B) para cruzar o canal de magma.',
    specialPower: { type: 'BRIDGE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '..R.....R..',
      '...........',
      'LLLLLLLLLLL',
      '...........',
      '....GGG....',
      '..R.....R..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 2 },
      { x: 9, y: 7, shots: 0 },
      { x: 1, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 3, y: 5 }, { x: 7, y: 5 }],
    enemies: [
      { type: 'ROCKY', x: 2, y: 6, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 4B: Desert Sand & Double Golg
  {
    namePrefix: 'Altar das Chamas',
    subtitle: 'Fogo Cruzado',
    hint: 'Bloqueie os dragões Golg antes de pegar o último coração — a areia dificulta desviar das bolas de fogo!',
    ascii: [
      '...........',
      '...........',
      '..#SSSSS#..',
      '....SSS....',
      '...........',
      '..LL...LL..',
      '...........',
      '....GGG....',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 3, shots: 2 },
      { x: 9, y: 3, shots: 1 },
      { x: 1, y: 8, shots: 0 },
      { x: 9, y: 8, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 4 }, { x: 6, y: 4 }],
    enemies: [
      { type: 'GOLG', x: 1, y: 1, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' },
      { type: 'ALMA', x: 5, y: 6, dir: 'RIGHT', patrolMin: 2, patrolMax: 8, patrolAxis: 'X' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 4C: Hammer Vault with Don Medusa
  {
    namePrefix: 'Cofre do Sol',
    subtitle: 'Poder: Martelo',
    hint: 'Quebre a barreira de rocha no momento exato em que a Don Medusa estiver do outro lado!',
    specialPower: { type: 'HAMMER', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '...........',
      '..###R###..',
      '..LL...LL..',
      '....GGG....',
      '...........',
      '..#.....#..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 2 },
      { x: 9, y: 7, shots: 0 },
      { x: 9, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 4 }],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 2, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X', patrolSpeed: 1.5 },
      { type: 'SKULL', x: 1, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 4D: Lava Bridges & One-Way Arrows
  {
    namePrefix: 'Caminho Solar',
    subtitle: 'Setas sobre Magma',
    hint: 'Use Girar Seta (C/B) para inverter a passagem bloqueada e escapar do Leeper e dos Crânios!',
    specialPower: { type: 'ARROW_ROTATE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '..##.v.##..',
      '...........',
      'LL|LLLLL|LL',
      '...........',
      '....GGG....',
      '...........',
      '..R.....R..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 2, y: 7, shots: 2 },
      { x: 8, y: 7, shots: 0 },
      { x: 8, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 6 }, { x: 6, y: 6 }],
    enemies: [
      { type: 'LEEPER', x: 2, y: 3, dir: 'RIGHT' },
      { type: 'SKULL', x: 9, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 4E: Sanctuary of Rocky & Medusa
  {
    namePrefix: 'Colunas de Ouro',
    subtitle: 'Fogo Cruzado Solar',
    hint: 'Medusas protegem as laterais. Empurre blocos na coluna central e use o Rocky como escudo móvel!',
    ascii: [
      '...........',
      '...........',
      '..#.....#..',
      '....GGG....',
      '...........',
      '..L.....L..',
      '...........',
      '..#.....#..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 2, shots: 2 },
      { x: 9, y: 2, shots: 2 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 4 }, { x: 6, y: 4 }, { x: 5, y: 6 }],
    enemies: [
      { type: 'MEDUSA', x: 3, y: 5 },
      { type: 'MEDUSA', x: 7, y: 5 },
      { type: 'ROCKY', x: 1, y: 8, dir: 'UP' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  }
];

const WORLD_5_TEMPLATES: BlueprintTemplate[] = [
  // 5A: Shadow Fortress Guard
  {
    namePrefix: 'Bastilha do Rei Egger',
    subtitle: 'Guarda Imperial',
    hint: 'Coordene a proteção contra Medusa, Golg e Crânios! Ao pegar a Joia no baú, todos os inimigos desaparecem!',
    ascii: [
      '...........',
      '...........',
      '..#.....#..',
      '....GGG....',
      '..#.....#..',
      '...........',
      '..#.....#..',
      '...........',
      '..#.....#..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 3, shots: 2 },
      { x: 9, y: 3, shots: 2 },
      { x: 1, y: 7, shots: 0 },
      { x: 9, y: 7, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 4 }, { x: 6, y: 4 }, { x: 5, y: 6 }],
    enemies: [
      { type: 'MEDUSA', x: 3, y: 5 },
      { type: 'GOLG', x: 1, y: 5, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 5, dir: 'LEFT' },
      { type: 'SKULL', x: 7, y: 7 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 5B: Shadow Moat & Bridge Power
  {
    namePrefix: 'Fosso das Trevas',
    subtitle: 'Poder: Ponte Sombria',
    hint: 'Construa a ponte com o poder (C/B) e sele o Alma ou Snakey para atravessar com segurança.',
    specialPower: { type: 'BRIDGE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '...........',
      '....GGG....',
      '~~~~~~~~~~~',
      '...........',
      '..#..S..#..',
      '...........',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 7, shots: 2 },
      { x: 9, y: 7, shots: 2 },
      { x: 1, y: 1, shots: 0 },
      { x: 9, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 2, dir: 'RIGHT', patrolMin: 1, patrolMax: 9, patrolAxis: 'X', patrolSpeed: 1.55 },
      { type: 'ALMA', x: 7, y: 6, dir: 'LEFT', patrolMin: 3, patrolMax: 7, patrolAxis: 'X' },
      { type: 'LEEPER', x: 1, y: 6, dir: 'RIGHT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 5C: Hammer Citadel
  {
    namePrefix: 'Cidadela de Obsidiana',
    subtitle: 'Poder: Martelo Real',
    hint: 'Quebre a rocha do cofre com o MARTELO (C/B) e proteja-se do fogo cruzado dos dragões!',
    specialPower: { type: 'HAMMER', heartsNeeded: 3 },
    ascii: [
      '...........',
      '...........',
      '..###R###..',
      '...........',
      '....GGG....',
      '..#.....#..',
      '....SSS....',
      '...........',
      '..#.....#..',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 4, shots: 2 },
      { x: 9, y: 4, shots: 2 },
      { x: 5, y: 7, shots: 0 },
      { x: 1, y: 1, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }],
    enemies: [
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' },
      { type: 'SKULL', x: 1, y: 8 },
      { type: 'SKULL', x: 9, y: 8 },
      { type: 'ROCKY', x: 3, y: 6, dir: 'RIGHT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 5D: Arrow Maze of Egger
  {
    namePrefix: 'Salão dos Espinhos',
    subtitle: 'Poder: Girar Seta',
    hint: 'Inverta a seta da câmara real com Girar Seta (C/B) depois de neutralizar a patrulha.',
    specialPower: { type: 'ARROW_ROTATE', heartsNeeded: 2 },
    ascii: [
      '...........',
      '...........',
      '..###v###..',
      '....GGG....',
      '..>.....<..',
      '...........',
      '..#.....#..',
      '...........',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 4, shots: 2 },
      { x: 9, y: 4, shots: 2 },
      { x: 5, y: 7, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 6 }],
    enemies: [
      { type: 'MEDUSA', x: 2, y: 5 },
      { type: 'MEDUSA', x: 8, y: 5 },
      { type: 'LEEPER', x: 2, y: 7, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 1, dir: 'LEFT' }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  },
  // 5E: Grand Finale Throne Room (Rescue Princess Lala!)
  {
    namePrefix: 'O Trono do Rei Egger',
    subtitle: 'Desafio Final da Torre',
    hint: 'O desafio supremo! Combine blocos, grama segura, Martelo (C/B) e magia para libertar a Princesa Lala!',
    specialPower: { type: 'HAMMER', heartsNeeded: 3 },
    ascii: [
      '...........',
      '...........',
      '..###R###..',
      '...........',
      '....GGG....',
      '..#.....#..',
      '....GGG....',
      '..#.....#..',
      '...........',
      '...........',
      '...........'
    ],
    chest: { x: 5, y: 1 },
    hearts: [
      { x: 1, y: 3, shots: 2 },
      { x: 9, y: 3, shots: 2 },
      { x: 1, y: 7, shots: 1 },
      { x: 9, y: 7, shots: 1 },
      { x: 5, y: 8, shots: 0 }
    ],
    emeralds: [{ x: 4, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 6 }],
    enemies: [
      { type: 'DON_MEDUSA', x: 2, y: 3, dir: 'RIGHT', patrolMin: 2, patrolMax: 8, patrolAxis: 'X', patrolSpeed: 1.5 },
      { type: 'GOLG', x: 1, y: 5, dir: 'RIGHT' },
      { type: 'GOLG', x: 9, y: 5, dir: 'LEFT' },
      { type: 'SKULL', x: 8, y: 8 }
    ],
    playerStart: { x: 5, y: 9, dir: 'UP' }
  }
];

function buildWorldRooms(
  world: number,
  worldName: string,
  theme: WorldTheme,
  templates: BlueprintTemplate[]
): RoomDefinition[] {
  const rooms: RoomDefinition[] = [];
  for (let i = 0; i < 10; i++) {
    const id = (world - 1) * 10 + i + 1;
    const roomNumber = i + 1;
    // Pick template cleanly across all 10 rooms (0..4 first pass, 0..4 advanced mirror/variation second pass)
    const tpl = templates[i % templates.length];
    const isSecondTier = i >= templates.length;

    // On second-tier rooms (rooms 6-10 of each world), mirror horizontally for fresh spatial puzzles!
    const mirror = isSecondTier && roomNumber !== 10;
    const mx = (x: number) => (mirror ? 10 - x : x);
    const flipDir = (d?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      if (!mirror || !d) return d;
      if (d === 'LEFT') return 'RIGHT';
      if (d === 'RIGHT') return 'LEFT';
      return d;
    };

    const rawGrid = gridFromAscii(tpl.ascii);
    const grid: TileType[][] = rawGrid.map(row => {
      if (!mirror) return [...row];
      return [...row].reverse().map(t => {
        if (t === 'ARROW_LEFT') return 'ARROW_RIGHT';
        if (t === 'ARROW_RIGHT') return 'ARROW_LEFT';
        return t;
      });
    });

    const isGrandFinale = world === 5 && roomNumber === 10;
    const roomName = isGrandFinale
      ? 'O Resgate Final da Princesa Lala'
      : isSecondTier
      ? `${tpl.namePrefix} II`
      : tpl.namePrefix;

    rooms.push({
      id,
      world,
      roomNumber,
      worldName,
      name: roomName,
      subtitle: isGrandFinale ? 'Batalha Final — Torre Sombria' : tpl.subtitle,
      hint: tpl.hint,
      theme,
      specialPower: tpl.specialPower ? { ...tpl.specialPower } : undefined,
      grid,
      exitDoor: { x: 5, y: -1 },
      chest: { x: mx(tpl.chest.x), y: tpl.chest.y },
      hearts: tpl.hearts.map(h => ({ x: mx(h.x), y: h.y, shots: h.shots })),
      emeralds: tpl.emeralds.map(e => ({ x: mx(e.x), y: e.y })),
      enemies: tpl.enemies.map(en => ({
        ...en,
        x: mx(en.x),
        dir: flipDir(en.dir),
        patrolMin: mirror && en.patrolAxis === 'X' && en.patrolMax !== undefined ? 10 - en.patrolMax : en.patrolMin,
        patrolMax: mirror && en.patrolAxis === 'X' && en.patrolMin !== undefined ? 10 - en.patrolMin : en.patrolMax,
        patrolSpeed: en.patrolSpeed ? en.patrolSpeed + (isSecondTier ? 0.15 : 0) : undefined
      })),
      playerStart: {
        x: mx(tpl.playerStart.x),
        y: tpl.playerStart.y,
        dir: flipDir(tpl.playerStart.dir) || 'UP'
      }
    });
  }
  return rooms;
}

export const LEVELS: RoomDefinition[] = [
  ...WORLD_1_ROOMS,
  ...buildWorldRooms(2, 'Os Jardins Encantados', 'GARDENS', WORLD_2_TEMPLATES),
  ...buildWorldRooms(3, 'As Cavernas de Cristal', 'CRYSTAL_CAVERN', WORLD_3_TEMPLATES),
  ...buildWorldRooms(4, 'O Templo Solar Antigo', 'SUN_TEMPLE', WORLD_4_TEMPLATES),
  ...buildWorldRooms(5, 'A Torre Sombria do Rei Egger', 'SHADOW_TOWER', WORLD_5_TEMPLATES)
];
