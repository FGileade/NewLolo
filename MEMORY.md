# Memória do projeto NewLolo (Guardiões do Castelo)

## Padrão dos jogos Gileade Games (14/12/2026)
- Entrada: no menu do título, sem conta, aparecem "Login" (conta Gileade, save na nuvem) ou "Jogar como convidado" (save só no aparelho). Escolha de convidado vale na aba (`sessionStorage gge_entrada`). Com conta: "Sair da conta".
- Login único igual ao Zaqueu (`src/sso.ts`, jogo `new-lolo`, rotas /sso/iniciar e /sso/retorno com rewrite no vercel.json). Save na nuvem em `src/cloudSave.ts`: documento `jogadores/{uid}/jogos/new-lolo/slots/main` com salas liberadas e recorde; junta pelo maior valor.
- Pausa da partida: "Salvar e voltar ao Gileade Games" (`src/portal.ts`) envia o progresso à nuvem (espera até 4 s) e abre https://gileadegames.vercel.app.
- Para o login funcionar no ar falta: cliente `new-lolo` no SSO do portal, documento `jogos/new-lolo` ativo no Firestore e a regra publicada (PR no gileadegames). Branch `feat/padrao-entrada`.

## Ajuste de proporção dos heróis (14/12/2026)
- `src/game/spriteAtlas.ts`: mantida proporção nativa 1:1 para frames 40x40 já desenhados com corpo entre 30–35 px (`heroi-azul-40.png` e `heroi-verde-40.png`), evitando distorção fracionária desigual entre os dois heróis e preservando o alinhamento dos pés em `y=37`.
- `src/game/sprites.ts`: ajustada a escala em `drawLolo` de `1.12` para `0.92` (e sombra proporcional nos pés), mantendo os heróis dentro da célula de 36 px e proporcionais ao portão, blocos, árvores, estátuas de Medusa, Snakeys, baús e corações.
- `src/components/console-shell.css`: ajustado `.lolo-title-hero` (`height: 20%`, `aspect-ratio: 1`, `translateY(105%)`) para enquadrar o herói proporcionalmente ao portão e ao piso do pátio na tela inicial.
- `src/game/dioramaAssets.ts`: aplicada escala uniforme `0.86` em `createLoloModel` e ajuste de altura do chapéu do Guardião Azul para equilibrar os dois heróis em relação às portas, blocos e inimigos no modo 3D.

## Restauração de Guardiões do Castelo, Tilesets Pixel Art e Proporções (16/12/2026)
- **Restauração e limpeza de cache PWA**: restaurados `src/App.tsx`, `src/main.tsx`, `vite.config.ts`, `index.html` e `tsconfig.json` para **Guardiões do Castelo** (removendo os artefatos temporários do experimento DMG Tetris e `dev-dist`). Adicionado `/public/sw.js` autodestrutivo e limpeza automática de Service Workers/caches antigos em `src/main.tsx`.
- **Integração dos dois tilesets pixel art (`src/game/terrainArt.ts`)**: integrados `/assets/aistudio/Top-Down_2D_Pixel_Art_Tileset_Collection__1__8d1eb005.jpeg` (pisos por bioma, muros, rochas e árvores de pátio) e `/assets/aistudio/Mapa_de_solo_em_Pixel_Art_16-bit__1___1__ffb7326f.jpeg` (carvalhos altos 16-bit com proporção vertical preservada em `GARDENS` e tufos floridos), mantendo `/assets/castle-night/terreno-mundos.png` como base de pátio/madeira.
- **Hierarquia real de proporções 16-bit + Y-sort (`src/game/sprites.ts`, `src/components/GameCanvas.tsx`, `src/game/dioramaAssets.ts`)**:
  - Ativada ordenação por profundidade (`footY`) em `GameCanvas.tsx` envolvendo árvores, rochas, corações, baú, blocos, inimigos e herói, permitindo sobreposição natural quando personagens passam atrás de árvores altas, estátuas e blocos.
  - Escalas 2D calibradas pela área visível real de cada sprite (tile 36 px): árvores altas (`1.14–1.16×` largura, até `1.5×` altura com copa acima do tile), heróis (`1.18`, ~35 px reais com pés ancorados), estátuas Medusa/Don Medusa (`1.06–1.08`), Golg/Rocky (`0.88–0.90`), Snakey (`0.96` atlas / `0.78` fallback), Alma/Skull/Leeper (`0.74–0.80`), rochas (`0.86`), blocos empurráveis (`0.82–0.84`), baú (`0.78` + joia `0.48`), ovos mágicos equiparados (`1.04` `SNAKEY_OVO` / `0.66` `EGG_SPIRIT`), corações coletáveis (`0.58`), projéteis (`0.52`), balsa (`1.04`) e decorações de muralha (`0.84`/`0.78`).
  - Proporções 3D alinhadas em `dioramaAssets.ts`: árvores (`1.36` com proporção preservada / cristais `1.04`), estátuas Medusa (`1.02`), heróis (`0.94`), Golg/Rocky (`0.94`), Snakey (`0.86`), demais inimigos (`0.82`), blocos/rochas (`0.86`), baú (`0.80`), ovos (`0.76`) e corações (`0.72`).

## Acabamento fino top-down, coerência de terrenos e auto-tiling (16/12/2026)
- **Separação estrita de terrenos (`src/game/terrainArt.ts`, `src/game/dioramaAssets.ts`)**:
  - Removida a mistura de perspectiva isométrica (bases losangulares de `Mapa_de_solo`) no modo top-down: árvores, arbustos, rochas e terrenos agora usam 100% peças ortogonais top-down de `Top-Down_2D_Pixel_Art_Tileset_Collection`, mantendo `terreno-mundos.png` apenas para pátio `CASTLE` e tábuas de ponte.
  - Cada mundo usa apenas UMA família coesa de piso normal (`EMPTY`): `CASTLE` (terra quente de pátio, sem mistura com pedra cinza), `GARDENS` (trilha terrosa musgosa, inconfundível frente à `GRASS` verde-esmeralda de refúgio), `CRYSTAL_CAVERN` (ardósia de caverna), `SUN_TEMPLE` (lajotas esculpidas de arenito, separadas da `SAND` lisa dourada) e `SHADOW_TOWER` (pedra real escura).
  - Adicionado material dedicado `'sand'` para areia lenta e corrigido `'wall'` para alvenaria sólida (em vez de cerca com recorte). Texturas 3D (`wallTop`, `wallSide`, `sand`) sincronizadas com os mesmos materiais.
- **Auto-tiling top-down e acabamento das 5 câmaras (`src/game/sprites.ts`, `src/components/GameCanvas.tsx`)**:
  - Implementado `NeighborMask` para paredes conectadas (fachada sul esculpida 2.5D apenas onde exposta, sem grades internas), água e lava contínuas (margens e espuma apenas nas bordas com terra firme), pontes com água animada sob as tábuas e bordas unificadas em zonas de `GRASS` e `SAND`.
  - Restaurado o tapete real carmesim e dourado na coluna central da `SHADOW_TOWER`, adicionadas sombras projetadas pelas paredes em todos os 5 biomas (`drawRoomLighting`) e decoração de muralha específica por mundo (`drawWorldWallDecor`).
