// Padrão Gileade Games: base das telas comuns aos jogos (instalar, salvar, suporte e avisos).
// Esta pasta é igual em todos os jogos. O que muda por jogo vai na chamada.
// As telas ficam em um Shadow DOM: o CSS do jogo não entra e o daqui não sai.

const CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none;color-scheme:dark}
*{box-sizing:border-box;margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.fundo{position:fixed;inset:0;display:grid;place-items:center;overflow:auto;pointer-events:auto;background:#05060fe0;
 padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.caixa{width:min(100%,440px);display:grid;gap:12px;padding:18px;border:2px solid #54a5f6;border-radius:16px;background:#0e101d;color:#f3f7ff;font-size:16px;line-height:1.4}
.topo{display:flex;align-items:center;gap:12px}
.topo h2{flex:1;font-size:20px;line-height:1.25;font-weight:700}
.marca{display:block;width:auto;height:72px}
.topo .marca{height:44px}
.centro{display:grid;justify-items:center;gap:10px;text-align:center}
.icone{width:84px;height:84px;border-radius:18px;border:2px solid #8fa3c4;object-fit:cover;background:#05060f}
.nome{font-size:20px;font-weight:700}
p{font-size:15px;color:#d3def2}
ol{margin:0;padding-left:22px;display:grid;gap:6px;font-size:15px;color:#f3f7ff;text-align:left}
.lista{display:grid;gap:8px}
button,a.botao{min-height:48px;width:100%;padding:10px 14px;border:2px solid #8fa3c4;border-radius:12px;background:#182038;color:#f3f7ff;
 font-size:16px;font-weight:600;line-height:1.25;text-align:left;text-decoration:none;cursor:pointer;display:block;touch-action:manipulation}
button small,a.botao small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#c3d1ea}
button:hover,a.botao:hover{border-color:#bcd9ff}
button:focus-visible,a:focus-visible,button.foco,a.foco{outline:3px solid #ffd86b;outline-offset:2px}
button[aria-pressed=true]{border-color:#54a5f6;background:#143a66}
button.principal{background:#54a5f6;border-color:#54a5f6;color:#05101f;text-align:center}
button.principal small{color:#05101f}
button.simples{text-align:center;background:transparent}
button:disabled{opacity:.55;cursor:default}
.fechar{width:48px;flex:none;text-align:center;padding:0}
.erro{padding:10px 12px;border:2px solid #ff9d9d;border-radius:12px;color:#ffdcdc;background:#3a1015;font-size:15px}
.assinatura{text-align:center;font-size:13px;color:#c3d1ea}
.assinatura a{color:#7cbcff;font-weight:600}
.aviso{position:fixed;left:50%;transform:translateX(-50%);max-width:calc(100vw - 24px);width:max-content;padding:10px 16px;border:2px solid #54a5f6;
 border-radius:999px;background:#0e101df5;color:#f3f7ff;font-size:15px;font-weight:600;line-height:1.3;text-align:center;border-radius:14px}
.aviso.baixo{bottom:max(20px,env(safe-area-inset-bottom))}
.aviso.alto{top:max(14px,env(safe-area-inset-top))}
@media (max-height:480px){.caixa{width:min(100%,680px);padding:12px;gap:8px}.lista.par{grid-template-columns:1fr 1fr}.marca{height:48px}.icone{width:56px;height:56px}}
`;

export const PORTAL = 'https://gileadegames.vercel.app';
export const LOGOMARCA = '/brand/logo-oficial-azul-transparente-v1.png';

type Filho = Node | string | null | undefined | false;
type Props = Record<string, string | boolean | ((e: Event) => void) | undefined>;

/** Cria um elemento. Texto entra sempre como texto, nunca como HTML. */
export function el(tag: string, props: Props = {}, ...filhos: Filho[]): HTMLElement {
  const no = document.createElement(tag);
  for (const [nome, valor] of Object.entries(props)) {
    if (typeof valor === 'function') no.addEventListener(nome, valor);
    else if (valor === true) no.setAttribute(nome, '');
    else if (typeof valor === 'string') no.setAttribute(nome, valor);
  }
  for (const filho of filhos) if (filho) no.append(filho);
  return no;
}

let host: HTMLElement | null = null;
let raiz: ShadowRoot | null = null;

function area(): ShadowRoot {
  if (!host || !raiz) {
    host = document.createElement('div');
    host.id = 'gileade-games-telas';
    raiz = host.attachShadow({ mode: 'open' });
    raiz.append(el('style', {}, CSS));
    // Toques nas nossas telas não chegam aos controles do jogo.
    for (const tipo of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu']) {
      host.addEventListener(tipo, (e) => e.stopPropagation(), { passive: true });
    }
  }
  // Em tela cheia só aparece o que está dentro do elemento em tela cheia.
  const pai = document.fullscreenElement ?? document.body;
  if (host.parentNode !== pai) pai.append(host);
  return raiz;
}
if (typeof document !== 'undefined') {
  document.addEventListener('fullscreenchange', () => {
    if (host?.isConnected) area();
  });
}

// ---------------------------------------------------------------- telas

export type Tela = { fechar: () => void; trocar: (...conteudo: Filho[]) => void };
type TelaInterna = Tela & { fundo: HTMLElement; caixa: HTMLElement; voltar: () => void };

const pilha: TelaInterna[] = [];
const topo = () => pilha[pilha.length - 1];
export const telaAberta = () => pilha.length > 0;

/** Voltar (B, Esc ou o voltar do aparelho) na tela de cima. */
export function voltarTela(): boolean {
  const atual = topo();
  if (!atual) return false;
  atual.voltar();
  return true;
}

function itens(): HTMLElement[] {
  return Array.from(topo()?.caixa.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]') ?? []);
}
function focar(item: HTMLElement | undefined) {
  if (!item) return;
  for (const outro of itens()) outro.classList.toggle('foco', outro === item);
  item.focus({ preventScroll: true });
  item.scrollIntoView({ block: 'nearest' });
}
function focado(): HTMLElement | undefined {
  const ativo = raiz?.activeElement as HTMLElement | null;
  const lista = itens();
  return lista.find((i) => i === ativo) ?? lista.find((i) => i.classList.contains('foco'));
}
function mover(passo: number) {
  const lista = itens();
  if (lista.length === 0) return;
  const agora = focado();
  const i = agora ? lista.indexOf(agora) : passo > 0 ? -1 : 0;
  focar(lista[(i + passo + lista.length) % lista.length]);
}

export function abrirTela(titulo: string, aoVoltar?: () => void): Tela {
  const anterior = document.activeElement as HTMLElement | null;
  const caixa = el('section', { class: 'caixa', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo });
  const fundo = el('div', { class: 'fundo' }, caixa);
  const tela: TelaInterna = {
    fundo,
    caixa,
    voltar: () => (aoVoltar ? aoVoltar() : tela.fechar()),
    trocar: (...conteudo) => {
      caixa.replaceChildren(...conteudo.filter((c): c is Node | string => Boolean(c)));
      if (topo() === tela) focar(caixa.querySelector<HTMLElement>('[data-foco]') ?? itens().find((i) => !i.classList.contains('fechar')) ?? itens()[0]);
    },
    fechar: () => {
      const i = pilha.indexOf(tela);
      if (i < 0) return;
      pilha.splice(i, 1);
      fundo.remove();
      soltarControle();
      if (pilha.length > 0) focar(itens()[0]);
      else if (anterior?.isConnected) anterior.focus({ preventScroll: true });
    },
  };
  area().append(fundo);
  pilha.push(tela);
  ligarControle();
  return tela;
}

export function cabecalho(titulo: string, aoFechar: () => void): HTMLElement {
  return el('div', { class: 'topo' },
    el('img', { class: 'marca', src: LOGOMARCA, alt: 'Gileade Games' }),
    el('h2', {}, titulo),
    el('button', { class: 'fechar', type: 'button', 'aria-label': 'Fechar', click: aoFechar }, '✕'));
}

// ---------------------------------------------------------------- avisos

const avisos = new Map<string, { no: HTMLElement; timer?: number }>();

/** Mostra um aviso curto. Com ms = 0, fica até esconderAviso(id). */
export function mostrarAviso(id: string, texto: string, ms = 2500, lugar: 'alto' | 'baixo' = 'baixo') {
  esconderAviso(id);
  const no = el('div', { class: `aviso ${lugar}`, role: 'status' }, texto);
  area().append(no);
  avisos.set(id, { no, timer: ms > 0 ? window.setTimeout(() => esconderAviso(id), ms) : undefined });
}
export function esconderAviso(id: string) {
  const aviso = avisos.get(id);
  if (!aviso) return;
  window.clearTimeout(aviso.timer);
  aviso.no.remove();
  avisos.delete(id);
}

// ---------------------------------------------------------------- teclado e controle nas nossas telas

function teclado(e: KeyboardEvent) {
  if (!telaAberta()) return;
  // Com uma tela nossa aberta, o jogo não recebe as teclas.
  e.stopImmediatePropagation();
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.type !== 'keydown') return;
  if (e.key === 'Tab') { e.preventDefault(); mover(e.shiftKey ? -1 : 1); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); mover(1); return; }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); return; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) focado()?.click(); return; }
  if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); if (!e.repeat) voltarTela(); }
}

const lerControles: () => (Gamepad | null)[] =
  typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
    ? navigator.getGamepads.bind(navigator)
    : () => [];
/** Controles de verdade, mesmo com uma tela nossa aberta. */
export function controles(): Gamepad[] {
  try {
    return Array.from(lerControles()).filter((p): p is Gamepad => Boolean(p?.connected));
  } catch {
    return [];
  }
}

let segurando = false; // o jogo só volta a ler o controle depois que os botões forem soltos
/** Com uma tela nossa aberta (ou acabando de fechar), os botões não são do jogo. */
export const controleOcupado = () => telaAberta() || segurando;
const PARADO: GamepadButton = { pressed: false, touched: false, value: 0 };
const apertado = (p: Gamepad) => p.buttons.some((b) => b.pressed);

function neutro(p: Gamepad): Gamepad {
  return {
    id: p.id, index: p.index, connected: true, mapping: p.mapping, timestamp: p.timestamp,
    axes: p.axes.map(() => 0), buttons: p.buttons.map(() => PARADO), vibrationActuator: p.vibrationActuator,
  } as unknown as Gamepad;
}

let quadro = 0;
let antes = new Set<string>();
let repetir = 0;
function lerBotoes(agora: number) {
  if (!telaAberta()) {
    quadro = 0;
    return;
  }
  const botoes = new Set<string>();
  for (const p of controles()) {
    const b = (i: number) => p.buttons[i]?.pressed;
    const [x = 0, y = 0] = p.axes;
    if (b(0)) botoes.add('A');
    if (b(1)) botoes.add('B');
    if (b(12) || b(14) || y < -0.55 || x < -0.55) botoes.add('ANTES');
    if (b(13) || b(15) || y > 0.55 || x > 0.55) botoes.add('DEPOIS');
  }
  const novo = (n: string) => botoes.has(n) && !antes.has(n);
  for (const [nome, passo] of [['ANTES', -1], ['DEPOIS', 1]] as const) {
    if (novo(nome)) { mover(passo); repetir = agora + 380; }
    else if (botoes.has(nome) && agora >= repetir) { mover(passo); repetir = agora + 160; }
  }
  const confirmar = novo('A');
  const cancelar = novo('B');
  antes = botoes;
  if (confirmar) focado()?.click();
  else if (cancelar) voltarTela();
  quadro = requestAnimationFrame(lerBotoes);
}
function ligarControle() {
  if (quadro) return;
  antes = new Set(['A', 'B', 'ANTES', 'DEPOIS']); // o botão que abriu a tela não conta
  quadro = requestAnimationFrame(lerBotoes);
}
function soltarControle() {
  if (!telaAberta()) segurando = controles().some(apertado);
}

let pronto = false;
export function iniciarNucleo() {
  if (pronto || typeof window === 'undefined') return;
  pronto = true;
  for (const tipo of ['keydown', 'keyup', 'keypress'] as const) window.addEventListener(tipo, teclado, true);
  if (typeof navigator.getGamepads === 'function') {
    try {
      Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: () => {
          const lista = Array.from(lerControles());
          if (segurando && !lista.some((p) => p && apertado(p))) segurando = false;
          return controleOcupado() ? lista.map((p) => (p ? neutro(p) : null)) : lista;
        },
      });
    } catch {
      // navegador não deixa trocar: o jogo continua lendo o controle normalmente
    }
  }
}
iniciarNucleo();
