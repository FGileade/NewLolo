// Padrão Gileade Games: tela de instalação. Instala o próprio jogo, com o ícone dele, e tem a marca da plataforma.
import { abrirTela, cabecalho, el } from './nucleo';

type Pedido = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let pedido: Pedido | null = null;
let instalou = false;
const ouvintes = new Set<() => void>();
const mudou = () => ouvintes.forEach((o) => o());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedido = e as Pedido;
    mudou();
  });
  window.addEventListener('appinstalled', () => {
    instalou = true;
    pedido = null;
    mudou();
  });
}

/** Jogo aberto como app (Android, computador ou tela de início do iPhone). */
export function jogoInstalado(): boolean {
  if (instalou) return true;
  return (navigator as unknown as { standalone?: boolean }).standalone === true
    // Em tela cheia o navegador também responde "fullscreen"; só vale se não foi o jogo que pediu.
    || (window.matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement)
    || window.matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches;
}
export function observarInstalacao(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

const aparelhoApple = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function abrirInstalador(jogo: { nome: string; icone: string }) {
  const tela = abrirTela(`Instalar ${jogo.nome}`);
  const fechar = () => tela.fechar();
  const capa = el('div', { class: 'centro' },
    el('img', { class: 'icone', src: jogo.icone, alt: '' }),
    el('div', { class: 'nome' }, jogo.nome));
  const depois = (texto = 'Agora não') => el('button', { class: 'simples', type: 'button', click: fechar }, texto);

  const passos = (titulo: string, ...lista: string[]) =>
    tela.trocar(cabecalho('Instalar o jogo', fechar), capa, el('p', {}, titulo), el('ol', {}, ...lista.map((t) => el('li', {}, t))), depois('Entendi'));

  if (jogoInstalado()) {
    tela.trocar(cabecalho('Instalar o jogo', fechar), capa, el('p', {}, 'O jogo já está instalado neste aparelho.'), depois('Fechar'));
  } else if (pedido) {
    const botao = el('button', { class: 'principal', type: 'button', 'data-foco': true, click: () => void instalar() }, 'Instalar') as HTMLButtonElement;
    const instalar = async () => {
      const atual = pedido;
      if (!atual) return;
      botao.disabled = true;
      pedido = null; // cada pedido do navegador só pode ser usado uma vez
      try {
        await atual.prompt();
        if ((await atual.userChoice).outcome === 'accepted') instalou = true;
      } catch {
        // o navegador não abriu a confirmação
      }
      mudou();
      fechar();
    };
    tela.trocar(cabecalho('Instalar o jogo', fechar), capa,
      el('p', {}, 'O jogo fica no seu aparelho, com ícone próprio, e abre em tela cheia.'),
      el('div', { class: 'lista par' }, botao, depois()));
  } else if (aparelhoApple()) {
    passos('No iPhone e no iPad, a instalação é feita pelo navegador:',
      'Toque em Compartilhar.', 'Escolha “Adicionar à Tela de Início”.', 'Toque em “Adicionar”.');
  } else {
    passos('Instale pelo menu do navegador:',
      'Abra o menu do navegador (⋮ ou ⋯).', 'Escolha “Instalar app” ou “Adicionar à tela inicial”.', 'Confirme.');
  }
}
