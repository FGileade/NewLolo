// Save só com login: o progresso fica na conta e na memória enquanto o jogo está aberto. Convidado joga sem salvar.
// Três slots: jogadores/{uid}/jogos/new-lolo/slots/{main|2|3}, cada um com o progresso (salas liberadas e recorde).
// 'main' é o slot 1, o mesmo documento de antes dos 3 slots. O jogo continua no slot salvo por último.
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { onAuthStateChanged } from 'firebase/auth';
import { LEVELS } from './game/levels';
import { clearLegacyProgress, DEVICE_SAVE_POLICY, readProgressRaw, takeLegacyProgress, writeProgressRaw } from './progressStore';
import type { Slot, SlotId } from './gileade';
import { app, auth } from './sso';

type Progress = { firstRoomId: number; unlockedLevel: number; currentLevelIndex: number; highScore: number };

const db = getFirestore(app);
const SLOTS = ['main', '2', '3'];
const ref = (uid: string, slot: SlotId) => doc(db, 'jogadores', uid, 'jogos', 'new-lolo', 'slots', slot);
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
let active: SlotId = SLOTS[0];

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
  if (!hasProgress(progress)) return;
  try {
    await write(uid, active, progress);
  } catch (error) {
    dirty = true; // tenta de novo no próximo save, na volta da internet ou ao salvar
    throw error;
  }
}
const write = (uid: string, slot: SlotId, progress: Progress) =>
  setDoc(ref(uid, slot), { version: 1, savedAt: serverTimestamp(), progress });

type Saved = { id: SlotId; progress: Progress; at: number };
async function readSlot(uid: string, id: SlotId): Promise<Saved | null> {
  const snapshot = await getDoc(ref(uid, id));
  if (!snapshot.exists()) return null;
  const at = snapshot.data().savedAt?.toMillis?.();
  return { id, progress: normalize(snapshot.data().progress), at: typeof at === 'number' ? at : 0 };
}
const readSlots = (uid: string) => Promise.all(SLOTS.map((id) => readSlot(uid, id)));

/** Primeiro acesso da conta nesta aba: soma o da conta, o desta aba e (se for levar) o do aparelho. */
async function load(uid: string) {
  const saved = (await readSlots(uid)).filter((s): s is Saved => s !== null);
  if (auth.currentUser?.uid !== uid) return;
  const latest = saved.reduce<Saved | null>((a, b) => (!a || b.at > a.at ? b : a), null);
  active = latest?.id ?? SLOTS[0];
  const cloud = latest?.progress ?? null;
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
    const leftAccount = loadedFor !== null;
    loadedFor = null;
    dirty = false;
    active = SLOTS[0];
    writeProgressRaw(null);
    // Saiu da conta: o progresso dela não fica para o convidado nem para a próxima conta.
    if (leftAccount) window.dispatchEvent(new Event('newlolo:progress'));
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

export const activeSlot = (): SlotId => active;

function signedUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('sem conta');
  return uid;
}

/** Os 3 slots da conta, para as telas de salvar e carregar. */
export async function listSlots(): Promise<Slot[]> {
  const slots = await readSlots(signedUid());
  return slots.map((s, i) => {
    if (!s) return { id: SLOTS[i], resumo: null, quando: null };
    const room = LEVELS[s.progress.unlockedLevel];
    return { id: s.id, resumo: `Andar ${s.progress.unlockedLevel + 1} de ${LEVELS.length}, ${room.name}`, quando: s.at || null };
  });
}

/** Grava o progresso atual no slot escolhido, que passa a ser o slot em uso. Rejeita se a conta não confirmou. */
export function saveToSlot(slot: SlotId): Promise<void> {
  const task = queue.then(async () => {
    const uid = signedUid();
    // O progresso da conta precisa ter chegado antes, para não gravar por cima dele.
    if (loadedFor !== uid) await load(uid);
    await write(uid, slot, parse(readProgressRaw()));
    active = slot;
    dirty = false;
  });
  queue = task.catch(() => undefined);
  return task;
}

/** Troca a partida atual pela do slot escolhido. */
export function loadSlot(slot: SlotId): Promise<void> {
  const task = queue.then(async () => {
    const uid = signedUid();
    if (dirty) await upload(uid);
    const saved = await readSlot(uid, slot);
    if (!saved) throw new Error('slot vazio');
    active = slot;
    loadedFor = uid;
    writeProgressRaw(JSON.stringify(saved.progress));
    window.dispatchEvent(new Event('newlolo:progress'));
  });
  queue = task.catch(() => undefined);
  return task;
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
