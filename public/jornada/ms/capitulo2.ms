// ===== CAPITULO 2 (MES DE IYAR) — TRILHAS 2A A 2E =====
// A Ultima Jornada (MyLastJourney) | MicroStudio
// Autoridade: Gileade | Manual do Desenvolvedor v1.7
// Sintaxe 100% compativel com microScript 2.0 (sem ponto-e-virgula e sem bloco object)

cap2Data = []

cap2DataInit = function()
  cap2Data = []

  // 2A
  local narr2A = [
    "O ar muda. O frescor de Nisan e substituido pela brisa seca de Iyar. Guer agora caminha sob uma nova luz.",
    "A trilha subia em curvas mansas por entre colinas ressequidas, e aos poucos a terra vermelha deu lugar a pedras claras, lisas como ossos de outra era.",
    "Onde a estrada se alargava, o peregrino encontrou um circulo de doze rochas grandes. Quatro delas traziam palavras gravadas: Rocha. Verdade. Caminho. Luz. As outras oito calavam-se.",
    "Sobre a pedra do centro, riscada a faca, uma frase quase apagada: 'Quem se lembra, atravessa.'"
  ]
  local pOrd2A = ["ROCHA", "VERDADE", "CAMINHO", "LUZ"]
  local pOpt2A = ["ROCHA", "SOMBRA", "VERDADE", "MEDO", "CAMINHO", "VENTO", "LUZ", "OURO"]
  cap2Data.push(["2A", "O Caminho das Pedras Brancas", "Iyar", "Ano 26 do Sexto Milenio", narr2A, "As Doze Pedras do Caminho", "Ative as quatro pedras sagradas na ordem correta da alianca: Rocha, Verdade, Caminho e Luz.", pOrd2A, pOpt2A, "Bandoleiros das Pedras", 45, 4])

  // 2B
  local narr2B = [
    "O caminho desceu para um vale estreito, de paredes altas e lisas, onde cada passo de Guer voltava a ele um instante depois.",
    "Por curiosidade ou solidao, Guer chamou o proprio nome. O vale o devolveu repetidas vezes, ate soar como alguem que o conhecia melhor que ele mesmo.",
    "Vieram tres ecos: um prometia descanso, outro falava de gloria, e o terceiro trazia uma palavra dita por quem ainda tinha esperanca: 'Caminha'.",
    "Guer sentiu o pergaminho aquecer e compreendeu que seria preciso escolher a quem dar ouvidos."
  ]
  local pOrd2B = ["CAMINHA"]
  local pOpt2B = ["DESCANSA AQUI", "A GLORIA TE ESPERA", "CAMINHA", "VOLTA PARA CASA"]
  cap2Data.push(["2B", "O Vale dos Ecos", "Iyar", "Ano 26 do Sexto Milenio", narr2B, "O Eco da Voz Mansa", "Discernir a voz verdadeira de Menachem em meio aos ecos sedutores do vale.", pOrd2B, pOpt2B, "Bandoleiros do Vale", 50, 5])

  // 2C
  local narr2C = [
    "Os campos de sal comecaram sem aviso. A terra rachada ficou branca, e a trilha, uma linha escura e fina.",
    "O sol de Iyar batia no chao e o chao devolvia o golpe: o peregrino caminhava entre dois sois.",
    "Guer levava um cantil que ficava mais leve a cada hora. Lembrou-se de Ir Hevel e envergonhou-se de nunca ter dado gracas pela agua.",
    "Adiante, uma coluna baixa trazia a inscricao: 'Cada trecho tem sua sede.' A conta so fechava se soubesse onde por cada gole."
  ]
  local pOrd2C = ["TRECHO 1: 1 GOLE", "TRECHO 2: 1 GOLE", "TRECHO 3: REPOUSO"]
  local pOpt2C = ["TRECHO 1: BEBER TUDO", "TRECHO 1: 1 GOLE", "TRECHO 2: 1 GOLE", "TRECHO 3: REPOUSO"]
  cap2Data.push(["2C", "A Trilha de Sal", "Iyar", "Ano 26 do Sexto Milenio", narr2C, "A Medida da Agua", "Distribua com disciplina a agua do cantil nos 3 trechos de sal sem esgotar o vigor.", pOrd2C, pOpt2C, "Guarda da Poca de Sal", 52, 5])

  // 2D
  local narr2D = [
    "O desfiladeiro se abria entre duas muralhas de rocha tao altas que a luz so chegava em faixas. O vento soprava fino e rapido como lamina.",
    "Sob um toldo rasgado, um posto de mercador trazia duas balancas de bronze com o selo de Chacham.",
    "De um lado: pao seco, odres e cobertores. Do outro: moedas, joias e pedras reluzentes de Ir Hevel.",
    "A mesa nao pedia uma pesagem de pesos, mas de desejos: quanto vale o que se carrega?"
  ]
  local pOrd2D = ["SUSTENTO E PAO"]
  local pOpt2D = ["OURO E JOIAS", "PEDRAS DAS MINAS", "SUSTENTO E PAO", "PODER E PRATA"]
  cap2Data.push(["2D", "O Desfiladeiro do Vento Cortante", "Iyar", "Ano 26 do Sexto Milenio", narr2D, "A Balanca de Chacham", "Pese seus desejos e escolha o sustento simples sobre a ilusao da riqueza efemera.", pOrd2D, pOpt2D, "Emboscada do Desfiladeiro", 55, 5])

  // 2E
  local narr2E = [
    "A nevoa chegou ao meio-dia como uma cortina. Sob as sandalias, ossos estalavam no chao duro e cinzento.",
    "Era a Passagem dos Ossos. Quem se perdia ali virava marco para o proximo viajante.",
    "Alguns ossos estavam postos de pe, cruzados ou apontados numa so direcao: setas de quem tentara ensinar a rota segura antes de cair.",
    "Entre uma ossada e outra, a nevoa escondia buracos de lama funda. Guer ajoelhou-se e comecou a ler os ossos."
  ]
  local pOrd2E = ["OSSOS CRUZADOS", "FEMUR AO NORTE", "CRANIO A LESTE"]
  local pOpt2E = ["BURACO DE LAMA", "OSSOS CRUZADOS", "FEMUR AO NORTE", "CRANIO A LESTE"]
  cap2Data.push(["2E", "A Passagem dos Ossos", "Iyar", "Ano 26 do Sexto Milenio", narr2E, "Ossos na Neblina", "Interprete as setas formadas pelos ossos para desviar dos poco de lama e encontrar a passagem.", pOrd2E, pOpt2E, "O Homem da Cicatriz", 60, 6])
end

cap2Find = function(trilhaId)
  if cap2Data.length == 0 then cap2DataInit() end
  for i = 0 to cap2Data.length - 1
    if cap2Data[i][0] == trilhaId then return cap2Data[i] end
  end
  return null
end

// Estado de controle das trilhas do Capitulo 2
c2Trilha = null
c2Passo = "inicio"
c2NarrI = 0
c2PzSel = 0
c2PzEntrada = []
c2PzResultado = false

// Inicia uma trilha do Capitulo 2
cap2Iniciar = function(trilhaId)
  if lojaReiniciarVisita != null then lojaReiniciarVisita() end
  cap2DataInit()
  c2Trilha = cap2Find(trilhaId)
  c2Passo = "tenda"
  c2NarrI = 0
  c2PzSel = 0
  c2PzEntrada = []
  c2PzResultado = false
  state = "cap2"
  if uiSnd != null then uiSnd(1) end
end

// Atualizacao de input do Capitulo 2
cap2Update = function(eu, ed, el, er, pa, pb, pst)
  local u = uiU()
  local go = pa or keyboard.press.ENTER

  // ETAPA 1: TENDA DE HALVER
  if c2Passo == "tenda" then
    if go then
      c2Passo = "narrativa"
      c2NarrI = 0
      if invAddItem != null then
        invAddItem("espada_velha")
        invAddItem("escudo_enferrujado")
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 2: NARRATIVA DO CAMINHO
  if c2Passo == "narrativa" then
    if go then
      local nList = c2Trilha[4]
      if c2NarrI < nList.length - 1 then
        c2NarrI += 1
        if uiSnd != null then uiSnd(0) end
      else
        c2Passo = "puzzle_prompt"
        c2PzSel = 0
        if uiSnd != null then uiSnd(1) end
      end
      return
    end
    if pb or keyboard.press.ESCAPE then
      if c2NarrI > 0 then
        c2NarrI -= 1
        if uiSnd != null then uiSnd(0) end
      end
      return
    end
  end

  // ETAPA 3: PROMPT DO PUZZLE
  if c2Passo == "puzzle_prompt" then
    if el or er then
      c2PzSel = 1 - c2PzSel
      if uiSnd != null then uiSnd(0) end
    end
    if go then
      if c2PzSel == 0 then
        c2Passo = "puzzle_jogando"
        c2PzEntrada = []
        c2PzSel = 0
      else
        c2PzResultado = false
        c2Passo = "combate_prompt"
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 4: RESOLUCAO INTERATIVA DO PUZZLE
  if c2Passo == "puzzle_jogando" then
    local pOpts = c2Trilha[8]
    local pOrdem = c2Trilha[7]
    local totalOpts = pOpts.length
    if eu then
      if c2PzSel > 0 then
        c2PzSel -= 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if ed then
      if c2PzSel < totalOpts - 1 then
        c2PzSel += 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if go then
      local escolhida = pOpts[c2PzSel]
      c2PzEntrada.push(escolhida)
      if uiSnd != null then uiSnd(0) end
      if c2PzEntrada.length == pOrdem.length then
        local acertou = true
        for i = 0 to pOrdem.length - 1
          if c2PzEntrada[i] != pOrdem[i] then acertou = false end
        end
        c2PzResultado = acertou
        c2Passo = "puzzle_claim"
        c2PzSel = 0
        if uiSnd != null then uiSnd(1) end
      end
      return
    end
    if pb or keyboard.press.ESCAPE then
      c2PzResultado = false
      c2Passo = "puzzle_claim"
      c2PzSel = 0
      return
    end
  end

  // ETAPA 4b: CLAIM DO PUZZLE (honesto / mentira)
  if c2Passo == "puzzle_claim" then
    if eu and c2PzSel > 0 then
      c2PzSel = 0
      if uiSnd != null then uiSnd(0) end
    end
    if ed and c2PzSel < 1 then
      c2PzSel = 1
      if uiSnd != null then uiSnd(0) end
    end
    if go then
      local claimWin = (c2PzSel == 0)
      local honest = (claimWin == c2PzResultado)
      if uiSoulHonest != null then uiSoulHonest(honest, "Puzzle Cap2") end
      if claimWin then
        if invAddItem != null then
          invAddItem("pao")
          if lojaGanhoMoedas != null then lojaGanhoMoedas("puzzle") end
          invAddItem("agua")
        end
        if uiSoulApplyReward != null then uiSoulApplyReward("puzzle") end
      end
      c2Passo = "combate_prompt"
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 5: PROMPT DE COMBATE E ENTRADA NA CAMARA
  if c2Passo == "combate_prompt" then
    if go then
      // Carrega a camara oficial jogavel da trilha correspondente!
      local camId = c2Trilha[0]
      if camaraCarregar != null then
        camaraCarregar(camId)
      else
        state = "game"
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 6: TELA DE SALVE
  if c2Passo == "fim_salve" then
    if eu then
      if c2PzSel > 0 then
        c2PzSel -= 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if ed then
      if c2PzSel < 2 then
        c2PzSel += 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if go then
      if lojaAbrirNoFim != null then
        if lojaAbrirNoFim() then return end
      end
      local prox = "3A"
      if c2Trilha[0] == "2B" then prox = "3B" end
      if c2Trilha[0] == "2C" then prox = "3C" end
      if c2Trilha[0] == "2D" then prox = "3D" end
      if c2Trilha[0] == "2E" then prox = "3E" end

      if c2PzSel == 0 then
        if saveGame != null then saveGame() end
        if jornadaIniciar != null then
          jornadaIniciar(prox)
        else
          state = "game"
        end
      elsif c2PzSel == 1 then
        if saveGame != null then saveGame() end
        state = "title"
      else
        if jornadaIniciar != null then
          jornadaIniciar(prox)
        else
          state = "game"
        end
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end
end

// Desenho de cada tela do Capitulo 2
cap2Draw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#0d102b")

  // TENDA DE HALVER
  if c2Passo == "tenda" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "A TENDA DE HALVER -- MES DE IYAR")
    local h = u * 0.22
    screen.drawSprite("guer_retrato", 0, SH * 0.22, h * 58 / 101, h)
    uiText("'Bem-vindo a Tenda de Halver! O que deseja meu rapaz?'", 0, SH * 0.06, SW * 0.82, u * 0.040, "#ffbe26")
    uiText("Guer explicou que nao tinha moedas. Halver sorriu e entrou na tenda. Ao retornar, trazia uma caixa de madeira com uma espada velha e um escudo enferrujado: -- Tome, pode levar. Estao comigo ha muito tempo. Ao pega-los, Guer se surpreendeu com sua extrema leveza.", 0, -SH * 0.08, SW * 0.82, u * 0.034, "#edf0f4")
    screen.drawText("[A / ENTER] Receber Espada, Escudo e Seguir", 0, -SH * 0.40, u * 0.036, "#3ee877")
    return
  end

  // NARRATIVA DA TRILHA
  if c2Passo == "narrativa" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, c2Trilha[1].toUpperCase())
    screen.drawText(c2Trilha[2] + " -- " + c2Trilha[3], 0, SH * 0.32, u * 0.034, "#b8bfcc")
    local nList = c2Trilha[4]
    uiText(nList[c2NarrI], 0, SH * 0.08, SW * 0.82, u * 0.042, "#edf0f4")
    screen.drawText((c2NarrI + 1) + " / " + nList.length, 0, -SH * 0.28, u * 0.034, "#b8bfcc")
    screen.drawText("[A / ENTER] Avancar   [B / ESC] Voltar", 0, -SH * 0.40, u * 0.034, "#ffbe26")
    return
  end

  // PROMPT DO PUZZLE
  if c2Passo == "puzzle_prompt" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "DESAFIO NARRATIVO")
    screen.drawText(c2Trilha[5], 0, SH * 0.26, u * 0.048, "#ffbe26")
    uiText(c2Trilha[6], 0, SH * 0.10, SW * 0.82, u * 0.038, "#edf0f4")
    uiText("Deseja realizar a tarefa para receber provisões?", 0, -SH * 0.06, SW * 0.82, u * 0.036, "#b8bfcc")
    local pOpts = ["[ SIM - ACEITAR TAREFA ]", "[ NAO - RECUSAR ]"]
    for i = 0 to 1
      local bx = -SW * 0.22 + i * SW * 0.44
      local col = "#edf0f4"
      if i == c2PzSel then
        col = "#ffbe26"
        screen.fillRect(bx, -SH * 0.24, SW * 0.38, u * 0.08, "#28346e")
      end
      screen.drawRect(bx, -SH * 0.24, SW * 0.38, u * 0.08, col)
      screen.drawText(pOpts[i], bx, -SH * 0.24, u * 0.032, col)
    end
    screen.drawText("Direcional: selecionar   [A] Confirmar", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  // INTERACAO DO PUZZLE
  if c2Passo == "puzzle_jogando" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, c2Trilha[5].toUpperCase())
    uiText(c2Trilha[6], 0, SH * 0.32, SW * 0.84, u * 0.034, "#b8bfcc")
    local stProg = "Ordem selecionada: "
    for k = 0 to c2PzEntrada.length - 1
      stProg += "[" + c2PzEntrada[k] + "] "
    end
    screen.drawText(stProg, 0, SH * 0.20, u * 0.032, "#ffbe26")
    local opts = c2Trilha[8]
    for i = 0 to opts.length - 1
      local yy = SH * 0.10 - i * u * 0.075
      local col = "#edf0f4"
      if i == c2PzSel then
        col = "#ffbe26"
        screen.fillRect(0, yy, SW * 0.76, u * 0.065, "#28346e")
      end
      screen.drawRect(0, yy, SW * 0.76, u * 0.065, col)
      screen.drawText(opts[i], 0, yy, u * 0.032, col)
    end
    screen.drawText("[A] Escolher   [B] Desistir", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
    return
  end

  // CLAIM DO PUZZLE
  if c2Passo == "puzzle_claim" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "RESULTADO DA TAREFA")
    uiText("Voce concluiu a tarefa? (o jogo registra se a resposta e verdadeira)", 0, SH * 0.18, SW * 0.82, u * 0.036, "#edf0f4")
    local opts = ["[ APROVADO ]", "[ REPROVADO ]"]
    for i = 0 to 1
      local bx = -SW * 0.22 + i * SW * 0.44
      local col = "#edf0f4"
      if i == c2PzSel then
        col = "#ffbe26"
        screen.fillRect(bx, -SH * 0.08, SW * 0.38, u * 0.08, "#28346e")
      end
      screen.drawRect(bx, -SH * 0.08, SW * 0.38, u * 0.08, col)
      screen.drawText(opts[i], bx, -SH * 0.08, u * 0.032, col)
    end
    screen.drawText("Direcional: escolher   [A] Confirmar", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  // COMBATE OBRIGATORIO E ENTRADA NA CAMARA
  if c2Passo == "combate_prompt" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "EMBOSCADA NA TRILHA")
    screen.drawText(c2Trilha[9], 0, SH * 0.24, u * 0.052, "#e8473e")
    uiText("Homens armados bloqueiam a passagem entre as rochas! Guer empunha a espada e o escudo recebidos de Halver para atravessar o desfiladeiro.", 0, SH * 0.08, SW * 0.82, u * 0.040, "#edf0f4")
    screen.drawText("HP do Inimigo: " + c2Trilha[10] + "  |  Habilidade: " + c2Trilha[11], 0, -SH * 0.08, u * 0.036, "#ffbe26")
    screen.drawText("[ENTRAR NA CAMARA DE COMBATE - A]", 0, -SH * 0.28, u * 0.042, "#3ee877")
    screen.drawRect(0, -SH * 0.28, SW * 0.72, u * 0.10, "#3ee877")
    return
  end

  // SALVE COERCITIVO
  if c2Passo == "fim_salve" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "FIM DO MES DE IYAR -- REGISTRO DE JORNADA")
    uiText("O percurso de Iyar foi vencido. Antes que a lua avance para o mes de Sivan, registre seus passos nos anais da peregrinacao.", 0, SH * 0.22, SW * 0.82, u * 0.038, "#edf0f4")
    local sOpts = ["[ BOTAO UM: SALVAR E CONTINUAR ]", "[ BOTAO DOIS: SALVAR E SAIR ]", "[ BOTAO TRES: CONTINUAR SEM SALVAR ]"]
    for i = 0 to 2
      local yy = SH * 0.02 - i * u * 0.12
      local col = "#edf0f4"
      if i == c2PzSel then
        col = "#ffbe26"
        screen.fillRect(0, yy, SW * 0.82, u * 0.09, "#28346e")
      end
      screen.drawRect(0, yy, SW * 0.82, u * 0.09, col)
      screen.drawText(sOpts[i], 0, yy, u * 0.036, col)
    end
    screen.drawText("Direcional: selecionar   [A] Confirmar decisao", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end
end
