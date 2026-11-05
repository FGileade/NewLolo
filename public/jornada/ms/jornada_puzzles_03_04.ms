// ============================================================
// A ULTIMA JORNADA - PUZZLES INTERATIVOS 3A-8E
// MicroScript 2.0 | Modulo complementar do motor de jornada
// Cada ID usa os objetivos e opcoes cadastrados em jornada_dados.ms.
// Controles: cima/baixo selecionam; A/ENTER confirma; B/ESC desiste.
// ============================================================

jornadaPuzzleFisicoAtivo = false
jornadaPuzzleFisicoId = ""
jornadaPuzzleFisicoPasso = 0
jornadaPuzzleFisicoSel = 0
jornadaPuzzleFisicoHistorico = []
jornadaPuzzleFisicoTitulo = ""
jornadaPuzzleFisicoInstrucao = ""

jornadaPuzzleFisicoSuporta = function(id)
  if id == "3A" then return true end
  if id == "3C" then return true end
  if id == "3D" then return true end
  if id == "3E" then return true end
  if id == "4A" then return true end
  if id == "4B" then return true end
  if id == "4C" then return true end
  if id == "4D" then return true end
  if id == "4E" then return true end
  if id == "5A" then return true end
  if id == "5B" then return true end
  if id == "5C" then return true end
  if id == "5D" then return true end
  if id == "5E" then return true end
  if id == "7A" then return true end
  if id == "7B" then return true end
  if id == "7C" then return true end
  if id == "7D" then return true end
  if id == "7E" then return true end
  if id == "8A" then return true end
  if id == "8B" then return true end
  if id == "8C" then return true end
  if id == "8D" then return true end
  if id == "8E" then return true end
  if id == "9A" then return true end
  if id == "9B" then return true end
  if id == "9C" then return true end
  if id == "9D" then return true end
  if id == "9E" then return true end
  if id == "10A" then return true end
  if id == "10B" then return true end
  if id == "10C" then return true end
  if id == "10D" then return true end
  if id == "10E" then return true end
  if id == "11" then return true end
  if id == "12" then return true end
  return false
end

jornadaPuzzleFisicoIniciar = function(id)
  if not jornadaPuzzleFisicoSuporta(id) then return false end
  jornadaPuzzleFisicoAtivo = true
  jornadaPuzzleFisicoId = id
  jornadaPuzzleFisicoPasso = 0
  jornadaPuzzleFisicoSel = 0
  jornadaPuzzleFisicoHistorico = []
  jornadaPuzzleFisicoTitulo = jornadaAtual[5]
  jornadaPuzzleFisicoInstrucao = jornadaAtual[6]
  jornadaPasso = "puzzle_fisico"
  return true
end

jornadaPuzzleFisicoFalhar = function()
  jornadaPuzzleFisicoAtivo = false
  jornadaPzResultado = false
  if uiSnd != null then uiSnd(2) end
  jornadaMsg = "A tarefa nao foi concluida. A jornada prossegue sem a recompensa."
  jornadaMsgT = 150
  jornadaPzSel = 0
  if jornadaAtual[10] > 0 then
    jornadaPasso = "combate_prompt"
  else
    jornadaPasso = "fim_salve"
  end
end

jornadaPuzzleFisicoConcluir = function(acertou)
  jornadaPuzzleFisicoAtivo = false
  jornadaPzResultado = acertou
  if acertou then
    if sfx != null then sfx("square volume 45 duration 95 span 85 C5 E5 G5 C6") end
    if invAddItem != null then
      invAddItem("pao")
      if lojaGanhoMoedas != null then lojaGanhoMoedas("puzzle") end
      invAddItem("agua")
      if jornadaAtual[13] != null then invAddItem(jornadaAtual[13]) end
    end
    jornadaMsg = "Tarefa concluida. As provisoes foram adicionadas a mochila."
  else
    if sfx != null then sfx("saw volume 38 duration 95 span 80 F3 D3 C3") end
    jornadaMsg = "A tarefa nao foi concluida. Nenhuma recompensa foi recebida."
  end
  jornadaMsgT = 150
  jornadaPzSel = 0
  if jornadaAtual[10] > 0 then
    jornadaPasso = "combate_prompt"
  else
    jornadaPasso = "fim_salve"
  end
end

jornadaPuzzleFisicoUpdate = function(eu, ed, el, er, pa, pb, pst)
  if not jornadaPuzzleFisicoAtivo then return end
  if pb or keyboard.press.ESCAPE then
    jornadaPuzzleFisicoFalhar()
    return
  end
  local opts = jornadaAtual[8]
  local ordem = jornadaAtual[7]
  if eu then
    jornadaPuzzleFisicoSel -= 1
    if jornadaPuzzleFisicoSel < 0 then jornadaPuzzleFisicoSel = opts.length - 1 end
    if uiSnd != null then uiSnd(0) end
  end
  if ed then
    jornadaPuzzleFisicoSel += 1
    if jornadaPuzzleFisicoSel >= opts.length then jornadaPuzzleFisicoSel = 0 end
    if uiSnd != null then uiSnd(0) end
  end
  if pa or keyboard.press.ENTER then
    local escolha = opts[jornadaPuzzleFisicoSel]
    jornadaPuzzleFisicoHistorico.push(escolha)
    jornadaPuzzleFisicoPasso += 1
    if uiSnd != null then uiSnd(1) end
    if jornadaPuzzleFisicoPasso >= ordem.length then
      local certo = true
      for i = 0 to ordem.length - 1
        if jornadaPuzzleFisicoHistorico[i] != ordem[i] then certo = false end
      end
      jornadaPuzzleFisicoConcluir(certo)
      return
    end
    jornadaPuzzleFisicoSel = 0
  end
end

jornadaPuzzleFisicoTema = function(id)
  if id == "3A" then return "O FARDO E A BOLSA" end
  if id == "3C" then return "O CESTO E O CANTICO" end
  if id == "3D" then return "A PORTA ESTREITA" end
  if id == "3E" then return "AS MAOS VAZIAS" end
  if id == "4A" then return "A SOMBRA DO CAJADO" end
  if id == "4B" then return "AS LAMPADAS NA AREIA" end
  if id == "4C" then return "O CIRCULO DAS PEDRAS" end
  if id == "4D" then return "O PESO DO ALFORGE" end
  if id == "4E" then return "A VIGILIA NA FRONTEIRA" end
  if id == "5A" then return "A GRANDE REVELACAO" end
  if id == "5B" then return "O NINHO DAS HARPIAS" end
  if id == "5C" then return "A PONTE DE CORDAS PUIDAS" end
  if id == "5D" then return "A QUEDA DOS ANJOS" end
  if id == "5E" then return "O TEMPLO ESQUECIDO NAS NUVENS" end
  if id == "7A" then return "O DESERTO DE VIDRO" end
  if id == "7B" then return "O ACAMPAMENTO DAS SOMBRAS" end
  if id == "7C" then return "A ROTA DOS SAQUEADORES" end
  if id == "7D" then return "AS DUNAS DE SANGUE" end
  if id == "7E" then return "O OASIS SECO" end
  if id == "8A" then return "O CAMPO DAS ESPADAS QUEBRADAS" end
  if id == "8B" then return "A PASSAGEM DA INVEJA" end
  if id == "8C" then return "O RIO DO FIO CORTANTE" end
  if id == "8D" then return "A ARENA DOS ESQUECIDOS" end
  if id == "8E" then return "A TUMBA DO IRMAO" end
  if id == "9A" then return "A FONTE SELADA" end
  if id == "9B" then return "O JARRO DE GAL'ED" end
  if id == "9C" then return "A PRENSA DE ATZLAN" end
  if id == "9D" then return "A CHAMA E O FRASCO" end
  if id == "9E" then return "A ENTREGA DA LUZ" end
  if id == "10A" then return "AS AVES DE OREV" end
  if id == "10B" then return "O PENHASCO DO CORVO" end
  if id == "10C" then return "A NEVOA SEM PASSOS" end
  if id == "10D" then return "A SOMBRA DE KANNA" end
  if id == "10E" then return "O TRONO DE AREIA" end
  if id == "11" then return "EMEK TZEL - A TRAVESSIA PELO VALE SEM ESTRELAS" end
  if id == "12" then return "IR ZAHAV - O LIVRO ABERTO NO TRIBUNAL DO REI" end
  return "PROVACAO"
end

jornadaPuzzleFisicoDraw = function()
  local u = uiU()
  local id = jornadaPuzzleFisicoId
  local corFundo = "#252638"
  local corDestaque = "#ffbe26"
  if id == "3C" then corFundo = "#4a5268" end
  if id == "3D" then corFundo = "#552d20" end
  if id == "3E" then corFundo = "#34251f" end
  if id == "4A" or id == "4B" then corFundo = "#8a6032" end
  if id == "4C" then corFundo = "#65513c" end
  if id == "4D" then corFundo = "#59402e" end
  if id == "4E" then corFundo = "#343342" end
  if id == "5A" then corFundo = "#3c4963" end
  if id == "5B" then corFundo = "#211d2b" end
  if id == "5C" then corFundo = "#303b4b" end
  if id == "5D" then corFundo = "#45465b" end
  if id == "5E" then corFundo = "#4b4b55" end
  if id == "7A" then corFundo = "#b69b65" end
  if id == "7B" then corFundo = "#282333" end
  if id == "7C" then corFundo = "#70533b" end
  if id == "7D" then corFundo = "#713d3b" end
  if id == "7E" then corFundo = "#52664b" end
  if id == "8A" then corFundo = "#514b46" end
  if id == "8B" then corFundo = "#57452f" end
  if id == "8C" then corFundo = "#354e59" end
  if id == "8D" then corFundo = "#4c414d" end
  if id == "8E" then corFundo = "#40363d" end
  if id == "9A" then corFundo = "#31566a" end
  if id == "9B" then corFundo = "#6b5936" end
  if id == "9C" then corFundo = "#66502d" end
  if id == "9D" then corFundo = "#493b2c" end
  if id == "9E" then corFundo = "#5c4b2b" end
  if id == "10A" then corFundo = "#28352b" end
  if id == "10B" then corFundo = "#39465a" end
  if id == "10C" then corFundo = "#59616c" end
  if id == "10D" then corFundo = "#493b32" end
  if id == "10E" then corFundo = "#6a542f" end
  if id == "11" then corFundo = "#11101c" end
  if id == "12" then corFundo = "#6b5728" end
  screen.fillRect(0, 0, SW, SH, corFundo)
  uiPanel(0, 0, SW * 0.94, SH * 0.96, jornadaPuzzleFisicoTema(id))
  screen.drawText(jornadaPuzzleFisicoTitulo, 0, SH * 0.31, u * 0.043, corDestaque)
  uiText(jornadaPuzzleFisicoInstrucao, 0, SH * 0.19, SW * 0.82, u * 0.033, "#edf0f4")
  // Elementos cenicos distintos por câmara; a interação usa os dados oficiais do capítulo.
  if id == "3A" then
    screen.drawText("[ FARDO DE LA ]       [ BOLSA DE MOEDAS ]", 0, SH * 0.06, u * 0.035, "#f2dfc2")
  elsif id == "3C" then
    screen.drawText("PAO  |  ODRE  |  FIGOS  |  PRATA  |  ESPELHO", 0, SH * 0.06, u * 0.032, "#f2dfc2")
  elsif id == "3D" then
    screen.drawText("ABISMO DE FOGO  -  CORNija ESTREITA", 0, SH * 0.06, u * 0.034, "#ff9b57")
  elsif id == "3E" then
    screen.drawText("TROUXA DE OURO       OU       TROUXA DE LINHO", 0, SH * 0.06, u * 0.032, "#f2dfc2")
  elsif id == "4A" then
    screen.drawText("CAJADO  |  SOL  |  SOMBRA SOBRE A AREIA", 0, SH * 0.06, u * 0.034, "#fff0a8")
  elsif id == "4B" then
    screen.drawText("LAMPADAS DE BARRO E FRASCOS DE AZEITE", 0, SH * 0.06, u * 0.034, "#fff0a8")
  elsif id == "4C" then
    screen.drawText("PEDRAS SECAS - CIRCULO INCOMPLETO", 0, SH * 0.06, u * 0.034, "#f2dfc2")
  elsif id == "4D" then
    screen.drawText("BALANCA DE BRONZE - ALFORGE DE GUER", 0, SH * 0.06, u * 0.034, "#f2dfc2")
  elsif id == "4E" then
    screen.drawText("TORRES DE VIGIA - LINHA VERMELHA", 0, SH * 0.06, u * 0.034, "#e6d9ff")
  elsif id == "5A" then
    screen.drawText("HAR SINAI - PEDRA, ORVALHO E A ESCADA DO SONHO", 0, SH * 0.06, u * 0.030, "#f4dfad")
  elsif id == "5B" then
    screen.drawText("PENHASCOS NEGROS - NINHOS - CANTOS DAS HARPIAS", 0, SH * 0.06, u * 0.030, "#d9d2e5")
  elsif id == "5C" then
    screen.drawText("ABISMO - TABUAS - CORDAS E JURAMENTOS", 0, SH * 0.06, u * 0.032, "#d5e0ee")
  elsif id == "5D" then
    screen.drawText("MURALHA - ASAS INTEGRAS E ASAS QUEBRADAS", 0, SH * 0.06, u * 0.032, "#e0e2f0")
  elsif id == "5E" then
    screen.drawText("TEMPLO - VEU - PORTAIS - ALTAR E LAMPADA", 0, SH * 0.06, u * 0.032, "#e8e1d6")
  elsif id == "7A" then
    screen.drawText("PLACAS DE VIDRO - FOSCAS FIRMES / ESPELHOS FRAGEIS", 0, SH * 0.06, u * 0.029, "#fff0c2")
  elsif id == "7B" then
    screen.drawText("TENDAS NEGRAS - TOCHAS - SOMBRAS EM MOVIMENTO", 0, SH * 0.06, u * 0.029, "#e5d7ff")
  elsif id == "7C" then
    screen.drawText("RASTROS - CINZAS - TECIDO AZUL - CERAMICA QUEBRADA", 0, SH * 0.06, u * 0.028, "#f1dfc8")
  elsif id == "7D" then
    screen.drawText("DUNAS RUBRAS - BANDEIRAS - OSSADAS COMO MARCOS", 0, SH * 0.06, u * 0.029, "#ffd0c2")
  elsif id == "7E" then
    screen.drawText("OASIS-MIRAGEM - DOIS POCOS - AGUA E DISCERNIMENTO", 0, SH * 0.06, u * 0.028, "#d9edc8")
  elsif id == "8A" then
    screen.drawText("CAMPO ENCHARCADO - LAMINAS ENFERRUJADAS - PORTAO DE PEDRA", 0, SH * 0.06, u * 0.027, "#e3d5c7")
  elsif id == "8B" then
    screen.drawText("NICHO DE OURO - JOIAS - OLHO DA INVEJA", 0, SH * 0.06, u * 0.030, "#f1d89b")
  elsif id == "8C" then
    screen.drawText("RIO BARRENTO - FIO CORTANTE - PEDRAS SUBMERSAS", 0, SH * 0.06, u * 0.029, "#c8e5ed")
  elsif id == "8D" then
    screen.drawText("ARENA DESABADA - LEAO - COROA - BALANCA - POMBA", 0, SH * 0.06, u * 0.028, "#e5d6e8")
  elsif id == "8E" then
    screen.drawText("CAMARA FUNERARIA - PEDRAS PARTIDAS - COROA DE ESPINHOS", 0, SH * 0.06, u * 0.027, "#e6d5d9")
  elsif id == "9A" then
    screen.drawText("POCO CRISTALINO - RUNAS: CIRCULO, ONDA, CHAMA E SETA", 0, SH * 0.06, u * 0.027, "#c8efff")
  elsif id == "9B" then
    screen.drawText("ROCHA SELADA - JARRO DE GAL'ED - GOTAS DE AZEITE", 0, SH * 0.06, u * 0.028, "#f1dfad")
  elsif id == "9C" then
    screen.drawText("OLIVAS - PRENSA DE BASALTO ATZLAN - PRIMEIRO AZEITE", 0, SH * 0.06, u * 0.028, "#e7d49a")
  elsif id == "9D" then
    screen.drawText("CANDEEIRO DE BARRO - PAVIO - VENTO DE KISLEV", 0, SH * 0.06, u * 0.029, "#ffd68a")
  elsif id == "9E" then
    screen.drawText("TENDA DE HALVER - TECELAO CEGO - LAMPARINA SAGRADA", 0, SH * 0.06, u * 0.027, "#ffe7a8")
  elsif id == "10A" then
    screen.drawText("OLIVAL SOMBRIO - CORVOS EM ESPIRAL - OREV", 0, SH * 0.06, u * 0.029, "#d5dfc8")
  elsif id == "10B" then
    screen.drawText("PENHASCO - PLATAFORMAS - RAJADAS - CORVO GIGANTE", 0, SH * 0.06, u * 0.028, "#d5e4f5")
  elsif id == "10C" then
    screen.drawText("NEVOA - MEMORIAS DE IR HEVEL E BET CHAI - ORACAO", 0, SH * 0.06, u * 0.028, "#e2e5eb")
  elsif id == "10D" then
    screen.drawText("CLAREIRA - GARRAS NO CHAO - TRONCOS RISCADOS - KANNA", 0, SH * 0.06, u * 0.027, "#e5c9a9")
  elsif id == "10E" then
    screen.drawText("POCO CIRCULAR - LUZ DOURADA - TRONO DE AREIA", 0, SH * 0.06, u * 0.028, "#ffe3a0")
  elsif id == "11" then
    screen.drawText("GE TZALMAVET - NEVOA NEGRA - LAMPARINA - HAR HAZEITIM", 0, SH * 0.06, u * 0.026, "#f3d78b")
  elsif id == "12" then
    screen.drawText("IR ZAHAV - PORTOES - PERGAMINHO - LIVRO DAS OBRAS - TRONO", 0, SH * 0.06, u * 0.025, "#ffe6a3")
  end
  local ordem = jornadaAtual[7]
  local progresso = "ETAPA " + (jornadaPuzzleFisicoPasso + 1) + " DE " + ordem.length
  screen.drawText(progresso, 0, -SH * 0.02, u * 0.034, corDestaque)
  local hist = "SELECAO: "
  for i = 0 to jornadaPuzzleFisicoHistorico.length - 1
    hist += jornadaPuzzleFisicoHistorico[i] + " / "
  end
  uiText(hist, 0, -SH * 0.11, SW * 0.82, u * 0.030, "#d9e1ed")
  local opts = jornadaAtual[8]
  for i = 0 to opts.length - 1
    local yy = -SH * 0.20 - i * u * 0.075
    local col = "#edf0f4"
    if i == jornadaPuzzleFisicoSel then
      col = corDestaque
      screen.fillRect(0, yy, SW * 0.78, u * 0.064, "#20243a")
    end
    screen.drawRect(0, yy, SW * 0.78, u * 0.064, col)
    screen.drawText(opts[i], 0, yy, u * 0.031, col)
  end
  screen.drawText("CIMA/BAIXO: escolher   A/ENTER: confirmar   B/ESC: desistir", 0, -SH * 0.44, u * 0.027, "#edf0f4")
end
