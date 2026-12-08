/**
 * Onboarding guiado: calcula o PRÓXIMO PASSO sugerido (alvo no mapa + 1 dica curta).
 * Lógica pura, sem React: usada pelos renderizadores (marcador) e pelo App (texto da dica).
 */

import type { LiveRenderState, Position, TileType } from './types';

export const ONBOARDING_STORAGE_KEY = 'NEW_LOLO_ONBOARDING_V1';
export const ONBOARDING_ROOM_ID = 1;
/** Segundos parado sem progresso até o marcador "chamar atenção" mais forte. */
export const ONBOARDING_NUDGE_SECONDS = 6;

export type GuideKind = 'HEART' | 'CHEST' | 'DOOR';

export interface GuideStep {
  kind: GuideKind;
  target: Position;
  tip: string;
}

const BLOCKED: ReadonlySet<TileType> = new Set<TileType>(['WALL', 'TREE', 'ROCK', 'WATER', 'LAVA']);

export function readOnboardingDone(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'done';
  } catch {
    return false;
  }
}

export function writeOnboardingDone(done: boolean): void {
  try {
    if (done) localStorage.setItem(ONBOARDING_STORAGE_KEY, 'done');
    else localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Distância (em passos) por tiles andáveis; Infinity se inalcançável. */
function walkDistances(grid: TileType[][], from: Position): number[][] {
  const dist = Array.from({ length: 11 }, () => Array<number>(11).fill(Infinity));
  const queue: Position[] = [from];
  dist[from.y][from.x] = 0;
  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx > 10 || ny > 10 || dist[ny][nx] !== Infinity) continue;
      if (BLOCKED.has(grid[ny]?.[nx] ?? 'EMPTY')) continue;
      dist[ny][nx] = dist[y][x] + 1;
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

export function getNextStep(live: LiveRenderState): GuideStep | null {
  const { player, hearts, chest, currentLevel, grid } = live;
  if (player.isDead || player.isVictory) return null;

  const pending = hearts.filter(h => !h.collected);
  if (pending.length > 0) {
    const dist = walkDistances(grid, { x: player.x, y: player.y });
    let best = pending[0];
    let bestScore = Infinity;
    for (const h of pending) {
      const d = dist[h.y]?.[h.x];
      const score = Number.isFinite(d) ? d : 100 + Math.abs(h.x - player.x) + Math.abs(h.y - player.y);
      if (score < bestScore) {
        bestScore = score;
        best = h;
      }
    }
    const untouched = pending.length === hearts.length
      && player.x === currentLevel.playerStart.x && player.y === currentLevel.playerStart.y;
    return {
      kind: 'HEART',
      target: { x: best.x, y: best.y },
      tip: untouched ? 'Use as setas: pegue o ♥ brilhante' : `Pegue os ♥ (faltam ${pending.length})`
    };
  }
  if (!chest.isCollected) {
    return { kind: 'CHEST', target: { x: chest.x, y: chest.y }, tip: 'O baú abriu! Pegue a joia' };
  }
  return { kind: 'DOOR', target: { ...currentLevel.exitDoor }, tip: 'Agora entre pela porta' };
}
