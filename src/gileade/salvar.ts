// Padrão Gileade Games: 3 slots, alerta antes de sobrepor e as três opções de salvar.
import { abrirTela, cabecalho, el, PORTAL } from './nucleo';

export type SlotId = string;
export type Slot = {
  id: SlotId;
  /** Ponto do jogo, em poucas palavras. Vazio = slot livre. */
  resumo: string | null;
  /** Data do save em milissegundos. */
  quando: number | null;
};

export type OpcoesSalvar = {
  /** false = convidado: não salva. */
  conta: boolean;
  /** Lê os slots na conta. */
  listar: () => Promise<Slot[]>;
  /** Slot em uso nesta partida; ele é gravado sem perguntar. null = partida nova que ainda não tem slot. */
  slotEmUso: () => SlotId | null;
  /** Grava a partida no slot. Rejeita se a conta não confirmou. */
  gravar: (slot: SlotId) => Promise<void>;
  /** Volta à partida. */
  aoContinuar: () => void;
  /** Volta à tela inicial do jogo. */
  aoSair: () => void;
  /** O que o save guarda, quando a fase em andamento recomeça. */
  nota?: string;
  /** Login com a conta da plataforma, para o convidado. */
  aoEntrar: () => void;
};

const LIMITE_MS = 4000;

export function dataDoSlot(quando: number | null): string {
  if (!quando) return '';
  return new Date(quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
}

export function irParaPlataforma() {
  window.location.assign(PORTAL);
}

const comLimite = <T>(tarefa: Promise<T>) =>
  Promise.race([tarefa, new Promise<never>((_, falhar) => window.setTimeout(() => falhar(new Error('tempo')), LIMITE_MS))]);

const linhaDoSlot = (slot: Slot, i: number, extra: Record<string, string | boolean | ((e: Event) => void)>) =>
  el('button', { type: 'button', ...extra }, `Slot ${i + 1}: ${slot.resumo ?? 'vazio'}`,
    slot.quando ? el('small', {}, dataDoSlot(slot.quando)) : null);

type Acao = 'continuar' | 'plataforma' | 'sair';

export function abrirSalvar(op: OpcoesSalvar) {
  const tela = abrirTela('Salvar jogo');
  const fechar = () => tela.fechar();

  if (!op.conta) {
    tela.trocar(cabecalho('Salvar jogo', fechar),
      el('p', {}, 'Convidado joga sem salvar. Entre com a sua conta Gileade Games para guardar o progresso. Ao entrar, a partida de convidado recomeça.'),
      el('div', { class: 'lista' },
        el('button', { type: 'button', class: 'principal', click: op.aoEntrar }, 'Login'),
        el('button', { type: 'button', click: irParaPlataforma }, 'Retornar à Gileade Games'),
        el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar')));
    return;
  }

  let slots: Slot[] = [];
  let escolhido: SlotId | null = op.slotEmUso();

  const terminar = (acao: Acao) => {
    if (acao === 'plataforma') return irParaPlataforma();
    fechar();
    if (acao === 'continuar') op.aoContinuar();
    else op.aoSair();
  };

  const salvar = async (acao: Acao) => {
    if (escolhido === null) return;
    const slot = escolhido;
    tela.trocar(el('h2', {}, 'Salvando…'));
    try {
      await comLimite(op.gravar(slot));
      terminar(acao);
    } catch {
      const semSalvar = acao === 'continuar' ? 'Continuar sem salvar' : 'Sair sem salvar';
      tela.trocar(cabecalho('Não deu para confirmar o save', fechar),
        el('p', { class: 'erro' }, 'A sua conta não confirmou a gravação. Confira a internet e tente de novo.'),
        el('div', { class: 'lista' },
          el('button', { type: 'button', class: 'principal', click: () => void salvar(acao) }, 'Tentar de novo'),
          el('button', { type: 'button', click: () => terminar(acao) }, semSalvar),
          el('button', { type: 'button', class: 'simples', click: mostrar }, 'Voltar')));
    }
  };

  const pedir = (acao: Acao) => {
    const i = slots.findIndex((s) => s.id === escolhido);
    const slot = slots[i];
    if (!slot) return;
    if (slot.resumo === null || slot.id === op.slotEmUso()) return void salvar(acao);
    tela.trocar(cabecalho(`Sobrepor o slot ${i + 1}?`, mostrar),
      el('p', {}, `Ele já guarda outra partida: ${slot.resumo}${slot.quando ? `, de ${dataDoSlot(slot.quando)}` : ''}. Ela será apagada.`),
      el('div', { class: 'lista' },
        el('button', { type: 'button', class: 'principal', 'data-foco': true, click: mostrar }, 'Escolher outro slot'),
        el('button', { type: 'button', click: () => void salvar(acao) }, 'Sobrepor')));
  };

  function mostrar() {
    const opcao = (texto: string, acao: Acao, classe?: string) =>
      el('button', { type: 'button', class: classe, click: () => pedir(acao) }, texto);
    tela.trocar(cabecalho('Salvar jogo', fechar),
      el('p', {}, `Escolha o slot e depois o que fazer.${op.nota ? ` ${op.nota}` : ''}`),
      el('div', { class: 'lista', role: 'group', 'aria-label': 'Slots' },
        ...slots.map((s, i) => linhaDoSlot(s, i, {
          'aria-pressed': String(s.id === escolhido),
          ...(s.id === escolhido ? { 'data-foco': true } : {}),
          click: () => { escolhido = s.id; mostrar(); },
        }))),
      el('div', { class: 'lista' },
        opcao('Salvar e continuar', 'continuar', 'principal'),
        opcao('Salvar e retornar à Gileade Games', 'plataforma'),
        opcao('Salvar e sair', 'sair')));
  }

  const ler = async () => {
    tela.trocar(el('h2', {}, 'Lendo os slots…'), el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar'));
    try {
      slots = await comLimite(op.listar());
      escolhido ??= (slots.find((s) => s.resumo === null) ?? slots[0]).id;
      mostrar();
    } catch {
      tela.trocar(cabecalho('Salvar jogo', fechar),
        el('p', { class: 'erro' }, 'Não deu para ler os slots da sua conta. Confira a internet e tente de novo.'),
        el('div', { class: 'lista' },
          el('button', { type: 'button', class: 'principal', click: () => void ler() }, 'Tentar de novo'),
          el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar')));
    }
  };
  void ler();
}

/** Escolher qual partida continuar, na tela inicial. */
export function abrirCarregar(op: { listar: () => Promise<Slot[]>; carregar: (slot: SlotId) => Promise<void>; aoCarregar: () => void }) {
  const tela = abrirTela('Carregar partida');
  const fechar = () => tela.fechar();
  const erro = (texto: string) => tela.trocar(cabecalho('Carregar partida', fechar), el('p', { class: 'erro' }, texto),
    el('div', { class: 'lista' },
      el('button', { type: 'button', class: 'principal', click: () => void ler() }, 'Tentar de novo'),
      el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar')));
  const usar = async (slot: SlotId) => {
    tela.trocar(el('h2', {}, 'Carregando…'));
    try {
      await op.carregar(slot);
      fechar();
      op.aoCarregar();
    } catch {
      erro('Não deu para carregar a partida. Confira a internet e tente de novo.');
    }
  };
  async function ler() {
    tela.trocar(el('h2', {}, 'Lendo os slots…'), el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar'));
    try {
      const slots = await comLimite(op.listar());
      tela.trocar(cabecalho('Carregar partida', fechar),
        el('div', { class: 'lista' }, ...slots.map((s, i) => linhaDoSlot(s, i, { disabled: s.resumo === null, click: () => void usar(s.id) }))),
        el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar'));
    } catch {
      erro('Não deu para ler os slots da sua conta. Confira a internet e tente de novo.');
    }
  }
  void ler();
}
