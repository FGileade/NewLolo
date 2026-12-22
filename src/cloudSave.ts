// Save só com login: o progresso fica na conta e na memória enquanto o jogo está aberto. Convidado joga sem salvar.
// Um documento: jogadores/{uid}/jogos/new-lolo/slots/main com o progresso (salas liberadas e recorde).
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { LEVELS } from './game/levels';
import { clearLegacyProgress, DEVICE_SAVE_POLICY, readProgressRaw, takeLegacyProgress, writeProgressRaw } from './progressStore';
import { app, auth } from './sso';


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
let loadedFor: string | null = null;
let dirty = false;

function parse(raw: string | null): Progress {
  try {
    return normalize(JSON.parse(raw ?? 'null'));
  } catch {
    return empty();
  }
}
const hasProgress = (p: Progress) => p.unlockedLevel > 0 || p.highScore > 0;

async function upload(uid: string) {
  const progress = parse(readProgressRaw());
  dirty = false;
  if (hasProgress(progress)) await setDoc(ref(uid), { version: 1, savedAt: serverTimestamp(), progress });
}

/** Primeiro acesso da conta nesta aba: soma o da conta, o desta aba e (se for levar) o do aparelho. */
async function load(uid: string) {
  const snapshot = await getDoc(ref(uid));
  if (auth.currentUser?.uid !== uid) return;
  const cloud = snapshot.exists() ? normalize(snapshot.data().progress) : null;
  let merged = parse(readProgressRaw());
  if (cloud) merged = merge(merged, cloud);
  if (DEVICE_SAVE_POLICY === 'levar') {
    const legacy = takeLegacyProgress(uid);
    if (legacy) merged = merge(merged, parse(legacy));
  }
  writeProgressRaw(JSON.stringify(merged));
  loadedFor = uid;
  window.dispatchEvent(new Event('newlolo:progress'));
  if (hasProgress(merged) && !(cloud && same(cloud, merged))) dirty = true;
  if (dirty) await upload(uid);
  clearLegacyProgress(uid);
}

async function sync() {
  const user = auth.currentUser;
  if (!user) {
    loadedFor = null;
    dirty = false;
    writeProgressRaw(null);
    if (DEVICE_SAVE_POLICY === 'descartar') clearLegacyProgress(null);
    return;
  }
  if (loadedFor !== user.uid) await load(user.uid);
  else if (dirty) await upload(user.uid);
}

function schedule() {
  queue = queue.then(sync).catch(() => {
    if (auth.currentUser) dirty = true;
  });
  return queue;
}

/** Grava agora na conta (se houver) e espera terminar. */
export function flushCloudSave(): Promise<void> {
  return schedule();
}

export function initCloudSave() {
  if (DEVICE_SAVE_POLICY === 'descartar') clearLegacyProgress(null);
  onAuthStateChanged(auth, () => void schedule());
  window.addEventListener('online', () => void schedule());
  window.addEventListener('newlolo:save', () => {
    if (!auth.currentUser) return;
    dirty = true;
    void schedule();
  });
}
