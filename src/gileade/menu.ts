// Padrão Gileade Games: anda pelos botões de um menu do próprio jogo com o controle (direcional ou analógico, e A).
// Só para jogos que ainda não têm essa navegação. B e Menu continuam com o jogo.
import { controles, controleOcupado } from './nucleo';

let alvo: () => HTMLElement | null = () => null;
let usando = false;
let ultimo: HTMLElement | null = null;
let marcado: HTMLElement | null = null;
let antes = new Set<string>();
let repetir = 0;

/** true quando o jogador está andando pelo menu com o controle: o A é do botão marcado, não do jogo. */
export const menuEmUso = () => usando;

function marcar(botao: HTMLElement | null) {
  marcado?.classList.remove('gg-foco');
  marcado = botao;
  botao?.classList.add('gg-foco');
  botao?.focus({ preventScroll: true });
  botao?.scrollIntoView({ block: 'nearest' });
}

function quadro(agora: number) {
  requestAnimationFrame(quadro);
  const menu = alvo();
  if (menu !== ultimo) {
    ultimo = menu;
    usando = false;
    marcar(null);
  }
  const botoes = new Set<string>();
  for (const p of controles()) {
    const b = (i: number) => p.buttons[i]?.pressed;
    const [x = 0, y = 0] = p.axes;
    if (b(0)) botoes.add('A');
    if (b(12) || b(14) || y < -0.55 || x < -0.55) botoes.add('ANTES');
    if (b(13) || b(15) || y > 0.55 || x > 0.55) botoes.add('DEPOIS');
  }
  const novo = (n: string) => botoes.has(n) && !antes.has(n);
  if (menu && !controleOcupado()) {
    for (const [nome, passo] of [['ANTES', -1], ['DEPOIS', 1]] as const) {
      const primeiro = novo(nome);
      if (!primeiro && !(botoes.has(nome) && agora >= repetir)) continue;
      repetir = agora + (primeiro ? 380 : 160);
      const itens = Array.from(menu.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')).filter((i) => i.getClientRects().length > 0);
      if (itens.length === 0) continue;
      const i = marcado ? itens.indexOf(marcado) : passo > 0 ? -1 : 0;
      marcar(itens[(i + passo + itens.length) % itens.length]);
      usando = true;
    }
    if (novo('A') && usando && marcado?.isConnected) marcado.click();
  }
  antes = botoes;
}

let iniciado = false;
/** menu() devolve o menu aberto agora, ou null durante a partida. */
export function iniciarMenuPorControle(menu: () => HTMLElement | null) {
  alvo = menu;
  if (iniciado) return;
  iniciado = true;
  const estilo = document.createElement('style');
  estilo.textContent = '.gg-foco{outline:3px solid #ffd86b!important;outline-offset:2px!important}';
  document.head.append(estilo);
  requestAnimationFrame(quadro);
}
