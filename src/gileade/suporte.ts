// Padrão Gileade Games: "Ajuda e suporte" com o contato oficial e a assinatura. Este é o único lugar com os contatos.
import { abrirTela, cabecalho, el } from './nucleo';

export const SUPORTE = {
  whatsapp: 'https://wa.me/5527992832887',
  telefone: '+55 27 99283-2887',
  email: 'gileadehub@gmail.com',
} as const;

export function abrirSuporte(jogo: string) {
  const tela = abrirTela('Ajuda e suporte');
  const fechar = () => tela.fechar();
  const fora = { class: 'botao', target: '_blank', rel: 'noopener noreferrer' };
  tela.trocar(cabecalho('Ajuda e suporte', fechar),
    el('p', {}, `Fale com a Gileade Hub sobre ${jogo}.`),
    el('div', { class: 'lista' },
      el('a', { ...fora, href: SUPORTE.whatsapp, 'data-foco': true }, 'WhatsApp', el('small', {}, SUPORTE.telefone)),
      el('a', { ...fora, href: `mailto:${SUPORTE.email}` }, 'E-mail', el('small', {}, SUPORTE.email)),
      el('button', { type: 'button', class: 'simples', click: fechar }, 'Voltar')),
    el('div', { class: 'assinatura' }, 'Developed by ',
      el('a', { href: 'https://gileadehub.com.br/', target: '_blank', rel: 'noopener noreferrer' }, 'Gileade HUB')));
}
