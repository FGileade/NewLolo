// Save só com login: o progresso fica na memória enquanto o jogo está aberto e é gravado na conta.
// Nada de progresso é guardado no navegador. Convidado joga sem salvar.

/** Chaves antigas do save no aparelho (antes do save só com login). */
const LEGACY_SAVE_KEY = 'NEW_LOLO_GBA_SAVE_V2';
const LEGACY_OWNER_KEY = 'NEW_LOLO_SAVE_OWNER_V1';

/**
 * O que fazer com o progresso que ficou guardado no aparelho:
 * 'levar' = entra na conta no primeiro login e sai do aparelho; 'descartar' = sai do aparelho.
 */
export const DEVICE_SAVE_POLICY: 'levar' | 'descartar' = 'levar';

let memory: string | null = null;

export const readProgressRaw = () => memory;

export function writeProgressRaw(raw: string | null) {
  memory = raw;
}

/** Progresso antigo do aparelho, se for de convidado ou desta conta. */
export function takeLegacyProgress(uid: string): string | null {
  try {
    const raw = localStorage.getItem(LEGACY_SAVE_KEY);
    const owner = localStorage.getItem(LEGACY_OWNER_KEY);
    if (!raw || (owner && owner !== uid)) return null;
    return raw;
  } catch {
    return null;
  }
}

/** Tira do aparelho o progresso antigo desta conta (ou de convidado). O de outra conta espera essa conta entrar. */
export function clearLegacyProgress(uid: string | null) {
  try {
    const owner = localStorage.getItem(LEGACY_OWNER_KEY);
    if (uid && owner && owner !== uid && DEVICE_SAVE_POLICY === 'levar') return;
    localStorage.removeItem(LEGACY_SAVE_KEY);
    localStorage.removeItem(LEGACY_OWNER_KEY);
  } catch {
    // sem armazenamento: nada a limpar
  }
}
