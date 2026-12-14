// Save na nuvem para quem entrou com a conta Gileade. Convidado continua só no aparelho.
// Um documento: jogadores/{uid}/jogos/new-lolo/slots/main com o progresso (salas liberadas e recorde).
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { LEVELS } from './game/levels';
import { app, auth } from './sso';

const SAVE_KEY = 'NEW_LOLO_GBA_SAVE_V2';
const OWNER_KEY = 'NEW_LOLO_SAVE_OWNER_V1';

type Progress = { firstRoomId: number; unlockedLevel: number; currentLevelIndex: number; highScore: number };

const db = getFirestore(app);
const ref = (uid: string) => doc(db, 'jogadores', uid, 'jogos', 'new-lolo', 'slots', 'main');
const empty = (): Progress => ({ firstRoomId: LEVELS[0].id, unlockedLevel: 0, currentLevelIndex: 0, highScore: 0 });
const whole = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0);

/** Lê qualquer versão do save e devolve no formato atual (saves antigos contam M1-1 como sala zero). */
function normalize(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') return empty();
  const r = raw as Partial<Progress>;
  const offset = r.firstRoomId === LEVELS[0].id ? 0 : 1;
  const last = LEVELS.length - 1;
  return {
    firstRoomId: LEVELS[0].id,
    unlockedLevel: Math.min(last, Math.max(0, whole(r.unlockedLevel) - offset)),
    currentLevelIndex: Math.min(last, Math.max(0, whole(r.currentLevelIndex) - offset)),
    highScore: whole(r.highScore),
  };
}
function merge(a: Progress, b: Progress): Progress {
  return {
    firstRoomId: LEVELS[0].id,
    unlockedLevel: Math.max(a.unlockedLevel, b.unlockedLevel),
    currentLevelIndex: a.unlockedLevel >= b.unlockedLevel ? a.currentLevelIndex : b.currentLevelIndex,
    highScore: Math.max(a.highScore, b.highScore),
  };
}
const same = (a: Progress, b: Progress) =>
  a.unlockedLevel === b.unlockedLevel && a.currentLevelIndex === b.currentLevelIndex && a.highScore === b.highScore;

let queue: Promise<void> = Promise.resolve();

async function sync() {
  const user = auth.currentUser;
  if (!user) return;
  const snapshot = await getDoc(ref(user.uid));
  const cloud = snapshot.exists() ? normalize(snapshot.data().progress) : null;
  const owner = localStorage.getItem(OWNER_KEY);
  let local = empty();
  try {
    local = normalize(JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null'));
  } catch {
    // save ilegível: começa do zero
  }
  // Aparelho compartilhado: o progresso de outra conta não se mistura com esta. Convidado (sem dono) passa para a conta.
  const base = owner && owner !== user.uid ? empty() : local;
  const merged = cloud ? merge(base, cloud) : base;
  localStorage.setItem(SAVE_KEY, JSON.stringify(merged));
  localStorage.setItem(OWNER_KEY, user.uid);
  window.dispatchEvent(new Event('newlolo:progress'));
  const hasProgress = merged.unlockedLevel > 0 || merged.highScore > 0;
  if (hasProgress && !(cloud && same(cloud, merged))) {
    await setDoc(ref(user.uid), { version: 1, savedAt: serverTimestamp(), progress: merged });
  }
}

function schedule() {
  queue = queue.then(sync).catch(() => undefined);
  return queue;
}

/** Grava agora na nuvem (se houver conta) e espera terminar. */
export function flushCloudSave(): Promise<void> {
  return schedule();
}

export function initCloudSave() {
  onAuthStateChanged(auth, () => void schedule());
  window.addEventListener('online', () => void schedule());
  window.addEventListener('newlolo:save', () => void schedule());
}
