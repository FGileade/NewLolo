// Procurar atualizações (manual). O jogo não usa Service Worker (o sw.js é
// autodestrutivo), então a versão publicada é identificada pelo pacote
// principal que o index.html aponta (/assets/index-<hash>.js, gerado pelo Vite).

export type UpdateResult = 'atualizado' | 'recarregando' | 'erro';

function pacoteAtual(): string | null {
  const script = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]');
  return script ? new URL(script.src, location.href).pathname : null;
}

async function pacotePublicado(): Promise<string | null> {
  const resposta = await fetch(`/?verificar=${Date.now()}`, { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const html = await resposta.text();
  const achado = html.match(/<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+\.js)"/);
  return achado ? new URL(achado[1], location.href).pathname : null;
}

async function limparCaches() {
  if ('serviceWorker' in navigator) {
    const registros = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registros.map(registro => registro.unregister()));
  }
  if ('caches' in window) {
    const chaves = await caches.keys();
    await Promise.all(chaves.map(chave => caches.delete(chave)));
  }
}

export async function procurarAtualizacoes(): Promise<UpdateResult> {
  try {
    const atual = pacoteAtual();
    const publicado = await pacotePublicado();
    if (!atual || !publicado || atual === publicado) return 'atualizado';
    await limparCaches();
    sessionStorage.setItem('guardioes_atualizado', '1');
    window.location.reload();
    return 'recarregando';
  } catch {
    return 'erro';
  }
}

/** Mostra uma vez a confirmação depois do recarregamento. */
export function acabouDeAtualizar(): boolean {
  if (sessionStorage.getItem('guardioes_atualizado') !== '1') return false;
  sessionStorage.removeItem('guardioes_atualizado');
  return true;
}

declare const __BUILD_SHA__: string;
declare const __BUILD_TIME__: string;

/** Versão deste build e data/hora da publicação (horário de Brasília). */
export function versaoDoBuild(): string {
  const quando = new Date(__BUILD_TIME__).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
  return `Versão: ${__BUILD_SHA__}\nPublicada em: ${quando.replace(',', ' às')}`;
}
