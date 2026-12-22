// Padrão Gileade Games: tela cheia sempre e controle no padrão Xbox.
// O navegador só aceita tela cheia depois de um toque, clique ou tecla do jogador.
import { controles, esconderAviso, mostrarAviso, telaAberta } from './nucleo';

type Opcoes = {
  /** Pausa a partida, se houver uma em andamento. Chamar com o jogo já pausado não faz nada. */
  pausar: () => void;
  /** Diz se a partida está pausada agora. */
  pausado: () => boolean;
};

type Raiz = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const raiz = () => document.documentElement as Raiz;
export const temTelaCheia = () =>
  typeof document !== 'undefined' && Boolean(raiz().requestFullscreen || raiz().webkitRequestFullscreen);
export const emTelaCheia = () =>
  Boolean(document.fullscreenElement ?? (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement)
  || window.matchMedia('(display-mode: fullscreen)').matches;

let opcoes: Opcoes = { pausar: () => undefined, pausado: () => false };
let saiu = false;

export async function entrarTelaCheia(): Promise<boolean> {
  if (emTelaCheia()) return true;
  if (!temTelaCheia()) return false;
  try {
    if (raiz().requestFullscreen) await raiz().requestFullscreen({ navigationUI: 'hide' });
    else await raiz().webkitRequestFullscreen?.();
    saiu = false;
    return true;
  } catch {
    return false;
  } finally {
    atualizarAviso();
  }
}

// ---------------------------------------------------------------- controle

let conectado = false;
const ouvintes = new Set<() => void>();
export const controleConectado = () => conectado;
/** Avisa quando o controle conecta ou desconecta. Devolve a função que para de avisar. */
export function observarControle(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

function atualizarAviso() {
  if (conectado && temTelaCheia() && !emTelaCheia() && !(saiu && opcoes.pausado())) {
    mostrarAviso('tela-cheia', 'Toque na tela ou aperte uma tecla para jogar em tela cheia', 0, 'alto');
  } else {
    esconderAviso('tela-cheia');
  }
}

function conferirControle() {
  const agora = controles().length > 0;
  if (agora === conectado) return;
  conectado = agora;
  // Os estilos de cada jogo escondem carcaça, console e controle digital com html[data-gg-controle].
  if (agora) raiz().dataset.ggControle = '1';
  else delete raiz().dataset.ggControle;
  ouvintes.forEach((o) => o());
  if (agora) {
    void entrarTelaCheia();
  } else {
    opcoes.pausar();
    mostrarAviso('controle', 'Controle desconectado', 3000, 'alto');
  }
  atualizarAviso();
}

// ---------------------------------------------------------------- toque, clique e tecla

function gesto(e: Event) {
  if (!e.isTrusted || !temTelaCheia() || emTelaCheia()) return;
  if (e instanceof KeyboardEvent && (e.key === 'Escape' || e.key === 'F11' || e.ctrlKey || e.altKey || e.metaKey)) return;
  // Links, campos de texto e itens marcados (Login, por exemplo) ficam de fora.
  const fora = e.composedPath().some((n) => n instanceof Element && n.matches('a[href],input,select,textarea,[data-sem-tela-cheia]'));
  if (fora) return;
  // Espera o jogo tratar o toque: quem saiu da tela cheia volta a ela ao continuar, não antes.
  window.setTimeout(() => {
    if (telaAberta() || document.hidden || (saiu && opcoes.pausado())) return;
    if (!emTelaCheia()) void entrarTelaCheia();
  }, 30);
}

let iniciado = false;
export function iniciarTela(novas: Opcoes) {
  opcoes = novas;
  if (iniciado) return;
  iniciado = true;
  for (const tipo of ['click', 'touchend', 'keydown']) window.addEventListener(tipo, gesto, { capture: true, passive: true });
  let estava = emTelaCheia();
  const mudou = () => {
    const agora = emTelaCheia();
    if (estava && !agora && !document.hidden) {
      saiu = true;
      opcoes.pausar();
    }
    if (agora) saiu = false;
    estava = agora;
    atualizarAviso();
  };
  document.addEventListener('fullscreenchange', mudou);
  document.addEventListener('webkitfullscreenchange', mudou);
  window.addEventListener('gamepadconnected', conferirControle);
  window.addEventListener('gamepaddisconnected', conferirControle);
  conferirControle();
}

