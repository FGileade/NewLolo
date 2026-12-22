// Padrão Gileade Games: botão voltar do aparelho e do navegador, um passo por vez.
import { esconderAviso, mostrarAviso, voltarTela } from './nucleo';

const JANELA_MS = 2000;

/**
 * passo() volta um nível dentro do jogo (fecha o que está aberto, pausa, volta de tela) e devolve true.
 * Devolve false na tela inicial, quando não há mais para onde voltar.
 */
export function iniciarVoltar(passo: () => boolean): () => void {
  let guardado = false;
  let ultimo = 0;
  let saindo = false;
  const guardar = () => {
    if (guardado) return;
    try {
      history.pushState({ ...(history.state ?? {}), ggVoltar: true }, '', location.href);
      guardado = true;
    } catch {
      // navegador sem histórico
    }
  };
  const aoVoltar = () => {
    if (saindo) return;
    guardado = false;
    if (voltarTela() || passo()) return guardar();
    if (Date.now() - ultimo <= JANELA_MS) {
      saindo = true;
      esconderAviso('sair');
      history.back();
      // Se não havia página anterior, o jogo continua aberto e o voltar segue funcionando.
      window.setTimeout(() => { saindo = false; guardar(); }, 600);
      return;
    }
    ultimo = Date.now();
    mostrarAviso('sair', 'Toque novamente para sair', JANELA_MS);
    guardar();
  };
  guardar();
  window.addEventListener('popstate', aoVoltar);
  return () => window.removeEventListener('popstate', aoVoltar);
}
