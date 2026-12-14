# Memória do projeto NewLolo (Guardiões do Castelo)

## Padrão dos jogos Gileade Games (14/12/2026)
- Entrada: no menu do título, sem conta, aparecem "Login" (conta Gileade, save na nuvem) ou "Jogar como convidado" (save só no aparelho). Escolha de convidado vale na aba (`sessionStorage gge_entrada`). Com conta: "Sair da conta".
- Login único igual ao Zaqueu (`src/sso.ts`, jogo `new-lolo`, rotas /sso/iniciar e /sso/retorno com rewrite no vercel.json). Save na nuvem em `src/cloudSave.ts`: documento `jogadores/{uid}/jogos/new-lolo/slots/main` com salas liberadas e recorde; junta pelo maior valor.
- Pausa da partida: "Salvar e voltar ao Gileade Games" (`src/portal.ts`) envia o progresso à nuvem (espera até 4 s) e abre https://gileadegames.vercel.app.
- Para o login funcionar no ar falta: cliente `new-lolo` no SSO do portal, documento `jogos/new-lolo` ativo no Firestore e a regra publicada (PR no gileadegames). Branch `feat/padrao-entrada`.
