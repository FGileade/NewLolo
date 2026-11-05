// ============================================================
// PUZZLES JOGAVEIS NO MAPA (sem menu de texto)
// O jogador interage diretamente com a camara.
// ============================================================

puzzleMapaAtivo = false
puzzleMapaId = ""
puzzleMapaPassos = []
puzzleMapaIdx = 0
puzzleMapaConcluido = false

// Inicia um puzzle de sequencia de pisadas
puzzleMapaIniciar = function(id, passos)
  puzzleMapaAtivo = true
  puzzleMapaId = id
  puzzleMapaPassos = passos
  puzzleMapaIdx = 0
  puzzleMapaConcluido = false
end

// Chamado a cada movimento do jogador
puzzleMapaChecar = function(x, y)
  if not puzzleMapaAtivo then return end
  if puzzleMapaConcluido then return end
  if puzzleMapaIdx >= puzzleMapaPassos.length then return end
  local alvo = puzzleMapaPassos[puzzleMapaIdx]
  if x == alvo[0] and y == alvo[1] then
    puzzleMapaIdx += 1
    if puzzleMapaIdx >= puzzleMapaPassos.length then
      puzzleMapaConcluido = true
      if sfx != null then sfx("square volume 45 duration 95 span 85 C5 E5 G5 C6") end
      if uiHintSay != null then uiHintSay("Sequencia correta!") end
    else
      if sfx != null then sfx("sine volume 35 duration 60 span 80 E5 G5") end
    end
  else
    // Pisou errado: reinicia
    if puzzleMapaIdx > 0 and sfx != null then sfx("saw volume 38 duration 90 span 80 F3 D3 C3") end
    puzzleMapaIdx = 0
    if uiHintSay != null then uiHintSay("Sequencia errada. Comece de novo.") end
  end
end

puzzleMapaEstaConcluido = function()
  return puzzleMapaConcluido
end

puzzleMapaReset = function()
  puzzleMapaAtivo = false
  puzzleMapaConcluido = false
  puzzleMapaIdx = 0
end

// Verifica se os blocos estao nas posicoes corretas (circulo)
puzzleCirculoChecar = function()
  if not puzzleMapaAtivo then return end
  if puzzleMapaId != "C_4C" then return end
  // Posicoes alvo do circulo: (7,4), (4,6), (10,6), (7,8)
  local alvos = [[7,4], [4,6], [10,6], [7,8]]
  local ok = true
  for a in alvos
    if map[a[1]][a[0]] != 3 then ok = false end
  end
  if ok and not puzzleMapaConcluido then
    puzzleMapaConcluido = true
    if sfx != null then sfx("square volume 48 duration 100 span 85 C4 E4 G4 C5 E5 G5") end
    if uiHintSay != null then uiHintSay("Circulo fechado!") end
  end
end

// Ponte: pisar so nos tiles seguros (0) no meio da agua
puzzlePonteChecar = function()
  if not puzzleMapaAtivo then return end
  if puzzleMapaId != "C_5C" then return end
  // Tiles seguros da ponte (x,y)
  local seguros = [[6,4], [8,4], [7,5], [9,5], [6,6], [8,6]]
  local x = px
  local y = py
  local naPonte = false
  for s in seguros
    if x == s[0] and y == s[1] then naPonte = true end
  end
  // Se esta na area da ponte (y 4-6, x 5-10) e nao esta em tile seguro, falha
  if y >= 4 and y <= 6 and x >= 5 and x <= 10 then
    if not naPonte and map[y][x] == 2 then
      // Caiu na agua
      if sfx != null then sfx("saw volume 42 duration 100 span 85 F3 E3 Eb3 D3") end
      if uiHintSay != null then uiHintSay("Tabua falsa! Volte ao inicio.") end
      px = 2
      py = 2
    end
  end
  // Se chegou do outro lado (y >= 8), conclui
  if y >= 8 and not puzzleMapaConcluido then
    puzzleMapaConcluido = true
    if sfx != null then sfx("square volume 48 duration 100 span 85 C4 E4 G4 C5 E5 G5") end
    if uiHintSay != null then uiHintSay("Ponte atravessada!") end
  end
end

// Deserto de Vidro: pisar so nos tiles firmes
puzzleVidroChecar = function()
  if not puzzleMapaAtivo then return end
  if puzzleMapaId != "C_7A" then return end
  local x = px
  local y = py
  // Area do deserto (y 2-8, x 5-10)
  if y >= 2 and y <= 8 and x >= 5 and x <= 10 then
    if map[y][x] == 2 then
      if sfx != null then sfx("saw volume 42 duration 100 span 85 F3 E3 Eb3 D3") end
      if uiHintSay != null then uiHintSay("Miragem! Volte ao inicio.") end
      px = 2
      py = 2
    end
  end
  if y >= 9 and not puzzleMapaConcluido then
    puzzleMapaConcluido = true
    if sfx != null then sfx("square volume 48 duration 100 span 85 C4 E4 G4 C5 E5 G5") end
    if uiHintSay != null then uiHintSay("Deserto atravessado!") end
  end
end
