// Padrão Gileade Games: "Salvar e voltar ao Gileade Games".
import { flushCloudSave } from './cloudSave';

export const PORTAL_URL = 'https://gileadegames.vercel.app';

/** Envia o progresso à nuvem (com conta) e abre a plataforma. Espera no máximo 4 s pela nuvem. */
export async function saveAndReturn(): Promise<void> {
  const limite = new Promise<void>((resolve) => window.setTimeout(resolve, 4000));
  await Promise.race([flushCloudSave().catch(() => undefined), limite]);
  window.location.assign(PORTAL_URL);
}
