// ===== MOTOR UNIVERSAL DA JORNADA (CAPITULOS 3 AO 12) =====
// A Ultima Jornada (MyLastJourney) | MicroStudio
// Autoridade: Gileade | Manual do Desenvolvedor v1.7
// Sintaxe 100% compativel com microScript 2.0 (sem ponto-e-virgula e sem bloco object)

jornadaAtual = null
jornadaPasso = "narrativa"
jornadaNarrI = 0
jornadaPzSel = 0
jornadaPzEntrada = []
jornadaPzResultado = false
jornadaMsg = ""
jornadaMsgT = 0
jornadaSubSel = 0
jornadaEmausRecompensaEntregue = false

// Inicia qualquer capitulo ou trilha da jornada
jornadaIniciar = function(capId)
  if lojaReiniciarVisita != null then lojaReiniciarVisita() end
  jornadaDadosInit()
  jornadaAtual = jornadaFindCap(capId)
  jornadaNarrI = 0
  jornadaPzSel = 0
  jornadaPzEntrada = []
  jornadaPzResultado = false
  jornadaMsg = ""
  jornadaMsgT = 0
  jornadaSubSel = 0

  if capId == "12" then
    jornadaPasso = "tribunal"
  elsif capId == "11" then
    // Exige Lamparina + Azeite
    if uiTemLuzCap11 != null and not uiTemLuzCap11() then
      jornadaMsg = "Sem Lamparina e Azeite a nevoa impede a entrada."
      jornadaMsgT = 180
      jornadaPasso = "narrativa"
    else
      jornadaPasso = "narrativa"
    end
  else
    jornadaPasso = "narrativa"
  end

  state = "jornada"
  if uiSnd != null then uiSnd(1) end
end

// Atualizacao de controles do motor universal da jornada
jornadaUpdate = function(eu, ed, el, er, pa, pb, pst)
  local u = uiU()
  local go = pa or keyboard.press.ENTER
  if jornadaMsgT > 0 then jornadaMsgT -= 1 end

  // Puzzles com interacao cenica especifica por subcapitulo.
  if jornadaPasso == "puzzle_fisico" then
    jornadaPuzzleFisicoUpdate(eu, ed, el, er, pa, pb, pst)
    return
  end
  if jornadaPasso == "puzzle_ovelha" then
    jornadaPuzzleOvelhaUpdate(eu, ed, el, er, pb)
    return
  end

  // ETAPA 1: NARRATIVA DO CAPITULO
  if jornadaPasso == "narrativa" then
    if go then
      local nList = jornadaAtual[4]
      if jornadaNarrI < nList.length - 1 then
        jornadaNarrI += 1
        if uiSnd != null then uiSnd(0) end
      else
        if jornadaAtual[0] == "6" then
          jornadaPasso = "combate_prompt"
        else
          jornadaPasso = "puzzle_prompt"
          jornadaPzSel = 0
        end
        if uiSnd != null then uiSnd(1) end
      end
      return
    end
    if pb or keyboard.press.ESCAPE then
      if jornadaNarrI > 0 then
        jornadaNarrI -= 1
        if uiSnd != null then uiSnd(0) end
      end
      return
    end
  end

  // ETAPA 2: PROMPT DO PUZZLE [SIM] OU [NAO]
  if jornadaPasso == "puzzle_prompt" then
    if el or er then
      jornadaPzSel = 1 - jornadaPzSel
      if uiSnd != null then uiSnd(0) end
    end
    if go then
      if jornadaPzSel == 0 then
        if jornadaAtual[0] == "3B" then
          jornadaPuzzleOvelhaIniciar()
          jornadaPasso = "puzzle_ovelha"
        elsif jornadaPuzzleFisicoIniciar(jornadaAtual[0]) then
          // O modulo especializado controla o puzzle desta câmara.
        else
          jornadaPasso = "puzzle_jogando"
          jornadaPzEntrada = []
          jornadaPzSel = 0
        end
      else
        jornadaPzResultado = false
        if jornadaAtual[10] > 0 then
          jornadaPasso = "combate_prompt"
        else
          jornadaPasso = "fim_salve"
        end
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 3: RESOLUCAO INTERATIVA DO PUZZLE
  if jornadaPasso == "puzzle_jogando" then
    local pOpts = jornadaAtual[8]
    local pOrdem = jornadaAtual[7]
    local totalOpts = pOpts.length
    if eu then
      if jornadaPzSel > 0 then
        jornadaPzSel -= 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if ed then
      if jornadaPzSel < totalOpts - 1 then
        jornadaPzSel += 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if go then
      local escolhida = pOpts[jornadaPzSel]
      jornadaPzEntrada.push(escolhida)
      if uiSnd != null then uiSnd(0) end
      if jornadaPzEntrada.length == pOrdem.length then
        local acertou = true
        for i = 0 to pOrdem.length - 1
          if jornadaPzEntrada[i] != pOrdem[i] then acertou = false end
        end
        jornadaPzResultado = acertou
        jornadaPasso = "puzzle_claim"
        jornadaPzSel = 0
        if uiSnd != null then uiSnd(1) end
      end
      return
    end
    if pb or keyboard.press.ESCAPE then
      jornadaPzResultado = false
      jornadaPasso = "puzzle_claim"
      jornadaPzSel = 0
      jornadaPzResultado = false
      if jornadaAtual[10] > 0 then
        jornadaPasso = "combate_prompt"
      else
        jornadaPasso = "fim_salve"
      end
      return
    end
  end

  // ETAPA 3b: CLAIM DO PUZZLE
  if jornadaPasso == "puzzle_claim" then
    if eu and jornadaPzSel > 0 then
      jornadaPzSel = 0
      if uiSnd != null then uiSnd(0) end
    end
    if ed and jornadaPzSel < 1 then
      jornadaPzSel = 1
      if uiSnd != null then uiSnd(0) end
    end
    if go then
      local claimWin = (jornadaPzSel == 0)
      local honest = (claimWin == jornadaPzResultado)
      if uiSoulHonest != null then uiSoulHonest(honest, "Puzzle") end
      if claimWin then
        if invAddItem != null then
          invAddItem("pao")
          if lojaGanhoMoedas != null then lojaGanhoMoedas("puzzle") end
          invAddItem("agua")
          if jornadaAtual[13] != null then invAddItem(jornadaAtual[13]) end
        end
        if uiSoulApplyReward != null then uiSoulApplyReward("puzzle") end
      end
      if jornadaAtual[10] > 0 then
        jornadaPasso = "combate_prompt"
      else
        jornadaPasso = "fim_salve"
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 4: COMBATE OBRIGATORIO
  if jornadaPasso == "combate_prompt" then
    if go then
      if camarasGet != null and camaraCarregar != null then
        if camarasGet(jornadaAtual[0]) != null then
          camaraCarregar(jornadaAtual[0])
          if uiSnd != null then uiSnd(1) end
          return
        end
      end
      if jornadaAtual[0] == "6" then
        jornadaPasso = "emaus_recompensa"
      else
        jornadaPasso = "fim_salve"
      end
      jornadaPzSel = 0
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // CAPITULO 6: entrega unica das armas e restauracao apos o encontro no Jaboque.
  if jornadaPasso == "emaus_recompensa" then
    if go then
      if not jornadaEmausRecompensaEntregue then
        if invAddItem != null then
          invAddItem("espada_nova")
          invAddItem("escudo_novo")
        end
        jornadaEmausRecompensaEntregue = true
        jornadaBonusAtaque = 2
        jornadaBonusDefesa = 2
        bsG = 100
        bsGShow = 100
      end
      jornadaPasso = "emaus_trilhas"
      jornadaSubSel = 0
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // CAPITULO 6: escolha entre as cinco trilhas de Tishre.
  if jornadaPasso == "emaus_trilhas" then
    local trilhas = jornadaAtual[12]
    if eu and jornadaSubSel > 0 then
      jornadaSubSel -= 1
      if uiSnd != null then uiSnd(0) end
    end
    if ed and jornadaSubSel < trilhas.length - 1 then
      jornadaSubSel += 1
      if uiSnd != null then uiSnd(0) end
    end
    if go then
      local prox = trilhas[jornadaSubSel]
      jornadaIniciar(prox)
      return
    end
  end

  // ETAPA 5: SALVAMENTO E ENCRUZILHADA DE TRANSIÇÃO
  if jornadaPasso == "fim_salve" then
    if eu then
      if jornadaPzSel > 0 then
        jornadaPzSel -= 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if ed then
      if jornadaPzSel < 2 then
        jornadaPzSel += 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if go then
      if (jornadaPzSel == 0 or jornadaPzSel == 2) and lojaAbrirNoFim != null then
        if lojaAbrirNoFim() then return end
      end
      if jornadaPzSel == 0 or jornadaPzSel == 2 then
        if jornadaPzSel == 0 and saveGame != null then saveGame() end
        local pCaps = jornadaAtual[12]
        if pCaps != null and pCaps.length > 0 then
          if pCaps.length == 1 then
            jornadaIniciar(pCaps[0])
          else
            jornadaPasso = "escolha_trilha"
            jornadaSubSel = 0
          end
        else
          jornadaCarregarCamara()
          state = "game"
        end
      elsif jornadaPzSel == 1 then
        if saveGame != null then saveGame() end
        state = "title"
      end
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 6: ESCOLHA DA PROXIMA TRILHA RAMIFICADA
  if jornadaPasso == "escolha_trilha" then
    local pCaps = jornadaAtual[12]
    local totalTrilhas = pCaps.length
    if eu then
      if jornadaSubSel > 0 then
        jornadaSubSel -= 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if ed then
      if jornadaSubSel < totalTrilhas - 1 then
        jornadaSubSel += 1
        if uiSnd != null then uiSnd(0) end
      end
    end
    if go then
      local prox = pCaps[jornadaSubSel]
      jornadaIniciar(prox)
      if uiSnd != null then uiSnd(1) end
      return
    end
  end

  // ETAPA 7: TRIBUNAL DO REI (CAPITULO 12)
  if jornadaPasso == "tribunal" then
    if go then
      if invSalvarPersistentes != null then invSalvarPersistentes() end
      if saveGame != null then saveGame() end
      state = "title"
      if uiSnd != null then uiSnd(1) end
      return
    end
  end
end

// Renderizacao grafica do motor universal
jornadaDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#0d102b")

  // TELA NARRATIVA
  if jornadaPasso == "narrativa" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, jornadaAtual[1].toUpperCase())
    screen.drawText(jornadaAtual[2] + " -- " + jornadaAtual[3], 0, SH * 0.32, u * 0.034, "#b8bfcc")
    local nList = jornadaAtual[4]
    uiText(nList[jornadaNarrI], 0, SH * 0.08, SW * 0.82, u * 0.040, "#edf0f4")
    screen.drawText((jornadaNarrI + 1) + " / " + nList.length, 0, -SH * 0.28, u * 0.034, "#b8bfcc")
    screen.drawText("[A / ENTER] Avancar   [B / ESC] Voltar", 0, -SH * 0.40, u * 0.034, "#ffbe26")
    return
  end

  // TELA PROMPT PUZZLE
  if jornadaPasso == "puzzle_prompt" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "PROVACAO DO MES DE " + jornadaAtual[2].toUpperCase())
    screen.drawText(jornadaAtual[5], 0, SH * 0.26, u * 0.046, "#ffbe26")
    uiText(jornadaAtual[6], 0, SH * 0.10, SW * 0.82, u * 0.038, "#edf0f4")
    uiText("Deseja realizar a tarefa para receber provisões?", 0, -SH * 0.06, SW * 0.82, u * 0.036, "#b8bfcc")
    local pOpts = ["[ SIM - ACEITAR TAREFA ]", "[ NAO - RECUSAR ]"]
    for i = 0 to 1
      local bx = -SW * 0.22 + i * SW * 0.44
      local col = "#edf0f4"
      if i == jornadaPzSel then
        col = "#ffbe26"
        screen.fillRect(bx, -SH * 0.24, SW * 0.38, u * 0.08, "#28346e")
      end
      screen.drawRect(bx, -SH * 0.24, SW * 0.38, u * 0.08, col)
      screen.drawText(pOpts[i], bx, -SH * 0.24, u * 0.032, col)
    end
    screen.drawText("Direcional: selecionar   [A] Confirmar", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  // TELA DE PUZZLE FISICO ESPECIALIZADO
  if jornadaPasso == "puzzle_fisico" then
    jornadaPuzzleFisicoDraw()
    return
  end
  if jornadaPasso == "puzzle_ovelha" then
    jornadaPuzzleOvelhaDraw()
    return
  end

  // TELA JOGANDO PUZZLE LEGADO
  if jornadaPasso == "puzzle_jogando" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, jornadaAtual[5].toUpperCase())
    uiText(jornadaAtual[6], 0, SH * 0.32, SW * 0.84, u * 0.034, "#b8bfcc")
    local stProg = "Ordem selecionada: "
    for k = 0 to jornadaPzEntrada.length - 1
      stProg += "[" + jornadaPzEntrada[k] + "] "
    end
    screen.drawText(stProg, 0, SH * 0.20, u * 0.032, "#ffbe26")
    local opts = jornadaAtual[8]
    for i = 0 to opts.length - 1
      local yy = SH * 0.10 - i * u * 0.075
      local col = "#edf0f4"
      if i == jornadaPzSel then
        col = "#ffbe26"
        screen.fillRect(0, yy, SW * 0.76, u * 0.065, "#28346e")
      end
      screen.drawRect(0, yy, SW * 0.76, u * 0.065, col)
      screen.drawText(opts[i], 0, yy, u * 0.032, col)
    end
    screen.drawText("[A] Escolher   [B] Desistir", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
    return
  end

  // TELA COMBATE OBRIGATORIO
    // CLAIM DO PUZZLE (draw)
  if jornadaPasso == "puzzle_claim" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "RESULTADO DA TAREFA")
    uiText("Voce concluiu a tarefa? (o jogo registra se a resposta e verdadeira)", 0, SH * 0.18, SW * 0.82, u * 0.036, "#edf0f4")
    local opts = ["[ APROVADO ]", "[ REPROVADO ]"]
    for i = 0 to 1
      local bx = -SW * 0.22 + i * SW * 0.44
      local col = "#edf0f4"
      if i == jornadaPzSel then
        col = "#ffbe26"
        screen.fillRect(bx, -SH * 0.08, SW * 0.38, u * 0.08, "#28346e")
      end
      screen.drawRect(bx, -SH * 0.08, SW * 0.38, u * 0.08, col)
      screen.drawText(opts[i], bx, -SH * 0.08, u * 0.032, col)
    end
    screen.drawText("Direcional: escolher   [A] Confirmar", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  if jornadaPasso == "combate_prompt" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "COMBATE NA JORNADA")
    screen.drawText(jornadaAtual[9], 0, SH * 0.24, u * 0.050, "#e8473e")
    uiText("Um adversario bloqueia o seu avanco em Tevel. Guer empunha suas armas em nome da verdade!", 0, SH * 0.08, SW * 0.82, u * 0.040, "#edf0f4")
    screen.drawText("HP: " + jornadaAtual[10] + "  |  Habilidade: " + jornadaAtual[11], 0, -SH * 0.08, u * 0.036, "#ffbe26")
    screen.drawText("[CRUZAR ESPADAS - A]", 0, -SH * 0.28, u * 0.046, "#3ee877")
    screen.drawRect(0, -SH * 0.28, SW * 0.6, u * 0.10, "#3ee877")
    return
  end

  // RECOMPENSA DE EMAUS
  if jornadaPasso == "emaus_recompensa" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "A HOSPEDARIA DE EMAUS")
    uiText("Melech entrega a Guer uma espada nova e um escudo novo. O HP e restaurado integralmente.", 0, SH * 0.17, SW * 0.82, u * 0.040, "#edf0f4")
    screen.drawText("ESPADA NOVA  +2 ATAQUE", 0, -SH * 0.02, u * 0.040, "#ffbe26")
    screen.drawText("ESCUDO NOVO  +2 DEFESA", 0, -SH * 0.12, u * 0.040, "#ffbe26")
    screen.drawText("[A] RECEBER EQUIPAMENTO E CONTINUAR", 0, -SH * 0.34, u * 0.034, "#3ee877")
    return
  end

  // ENCRUZILHADA DE EMAUS: 7A A 7E
  if jornadaPasso == "emaus_trilhas" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "AS CINCO TRILHAS DE TISHRE")
    uiText("Todas as trilhas partem de Emaus. Escolha por onde Guer seguira.", 0, SH * 0.30, SW * 0.82, u * 0.036, "#b8bfcc")
    local trilhas = jornadaAtual[12]
    for i = 0 to trilhas.length - 1
      local yy = SH * 0.15 - i * u * 0.075
      local col = "#edf0f4"
      if i == jornadaSubSel then col = "#ffbe26" end
      screen.drawText("[" + trilhas[i] + "]", 0, yy, u * 0.042, col)
    end
    screen.drawText("DIRECIONAL: ESCOLHER   [A] CONFIRMAR", 0, -SH * 0.40, u * 0.030, "#b8bfcc")
    return
  end

  // TELA COERCITIVA DE SALVE
  if jornadaPasso == "fim_salve" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "FIM DO MES DE " + jornadaAtual[2].toUpperCase() + " -- SALVAMENTO")
    uiText("A jornada deste mes foi superada. Guarde sua memoria no registro da alianca antes de prosseguir.", 0, SH * 0.22, SW * 0.82, u * 0.038, "#edf0f4")
    local sOpts = ["[ BOTAO UM: SALVAR E CONTINUAR ]", "[ BOTAO DOIS: SALVAR E SAIR ]", "[ BOTAO TRES: CONTINUAR SEM SALVAR ]"]
    for i = 0 to 2
      local yy = SH * 0.02 - i * u * 0.12
      local col = "#edf0f4"
      if i == jornadaPzSel then
        col = "#ffbe26"
        screen.fillRect(0, yy, SW * 0.82, u * 0.09, "#28346e")
      end
      screen.drawRect(0, yy, SW * 0.82, u * 0.09, col)
      screen.drawText(sOpts[i], 0, yy, u * 0.036, col)
    end
    screen.drawText("Direcional: selecionar   [A] Confirmar decisao", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  // TELA DE ESCOLHA DA PROXIMA TRILHA
  if jornadaPasso == "escolha_trilha" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "A NOVA ENCRUZILHADA DE TEVEL")
    uiText("O caminho se divide em novas veredas. Para onde Guer direcionara os seus passos?", 0, SH * 0.26, SW * 0.82, u * 0.040, "#edf0f4")
    local pCaps = jornadaAtual[12]
    for i = 0 to pCaps.length - 1
      local capAlvo = jornadaFindCap(pCaps[i])
      local lbl = pCaps[i] + " -- " + capAlvo[1]
      local yy = SH * 0.08 - i * u * 0.10
      local col = "#edf0f4"
      if i == jornadaSubSel then
        col = "#ffbe26"
        screen.fillRect(0, yy, SW * 0.84, u * 0.085, "#28346e")
      end
      screen.drawRect(0, yy, SW * 0.84, u * 0.085, col)
      screen.drawText(lbl, 0, yy, u * 0.034, col)
    end
    screen.drawText("Direcional: escolher   [A] Seguir caminho", 0, -SH * 0.42, u * 0.032, "#b8bfcc")
    return
  end

  // TELA DO TRIBUNAL DO REI (CAPITULO 12)
  if jornadaPasso == "tribunal" then
    uiPanel(0, 0, SW * 0.94, SH * 0.96, "O TRIBUNAL DO REI -- IR ZAHAV")
    screen.drawText("O MELECH ABRE O LIVRO DAS OBRAS", 0, SH * 0.32, u * 0.044, "#ffbe26")
    uiText("Perante o Trono, Guer estende o Megillah. Cada escolha, renuncia e combate por toda Tevel sao testemunhados por Menachem e pelos anjos da Cidade Dourada.", 0, SH * 0.12, SW * 0.82, u * 0.038, "#edf0f4")
    local soulFinal = 0
    if uiSoul != null then soulFinal = uiSoul end
    local veredito = "Aprovado com Honra e Pureza!"
    if soulFinal > 200 then veredito = "Aprovado pela Misericordia do Rei." end
    if soulFinal < 0 then veredito = "Alma leve. Entrada com alegria!" end
    screen.drawText("PESAGEM DA ALMA: " + soulFinal, 0, -SH * 0.05, u * 0.036, "#edf0f4")
    screen.drawText("VEREDITO: " + veredito, 0, -SH * 0.12, u * 0.040, "#3ee877")
    screen.drawText("ENTRADA CONCEDIDA A CIDADE DOURADA!", 0, -SH * 0.24, u * 0.044, "#ffbe26")
    screen.drawText("[A / ENTER] Concluir a Jornada & Reiniciar em Paz", 0, -SH * 0.40, u * 0.036, "#3ee877")
    return
  end
end

// Mapeia capitulo para camara Lolo ou boss e carrega
jornadaCarregarCamara = function()
  if jornadaAtual == null then return end
  local cap = jornadaAtual[0]
  local camId = "L1"
  // Cap. 1: treinamento com Madrich
  if cap == "1" then camId = "B_Madrich"
  // Cap. 2: inicio da jornada (salas simples)
  elsif cap == "2A" or cap == "2B" then camId = "L1"
  elsif cap == "2C" or cap == "2D" then camId = "L2"
  elsif cap == "2E" then camId = "L3"
  // Cap. 3: montanha
  elsif cap == "3A" or cap == "3B" then camId = "L4"
  elsif cap == "3C" then camId = "L5"
  elsif cap == "3D" then camId = "C_3D"
  elsif cap == "3E" then camId = "L6"
  // Cap. 4
  elsif cap == "4A" or cap == "4B" then camId = "L7"
  elsif cap == "4C" then camId = "C_4C"
  elsif cap == "4D" then camId = "L8"
  elsif cap == "4E" then camId = "L9"
  // Cap. 5: final da montanha (Charcham)
  elsif cap == "5A" or cap == "5B" then camId = "L10"
  elsif cap == "5C" then camId = "C_5C"
  elsif cap == "5D" or cap == "5E" then camId = "B_Charcham"
  // Cap. 6: Emaus (Rashi)
  elsif cap == "6" then camId = "C_6"
  // Cap. 7-8: deserto
  elsif cap == "7A" then camId = "C_7A"
  elsif cap == "7B" or cap == "7C" then camId = "L1"
  elsif cap == "7D" or cap == "7E" then camId = "L2"
  elsif cap == "8A" or cap == "8B" or cap == "8C" then camId = "L3"
  // Cap. 9: Orev
  elsif cap == "9A" or cap == "9B" or cap == "9C" or cap == "9D" or cap == "9E" then camId = "B_Orev"
  // Cap. 10: Kanna
  elsif cap == "10A" or cap == "10B" or cap == "10C" or cap == "10D" or cap == "10E" then camId = "B_Kanna"
  // Cap. 11: escolha Leao ou Urso
  elsif cap == "11A" then camId = "B_Leao"
  elsif cap == "11B" or cap == "11" then camId = "B_Urso"
  // Cap. 12: Tribunal (sem boss de combate)
  elsif cap == "12" then camId = "L10"
  end
  if camaraCarregar != null then
    camaraCarregar(camId)
  end
end
