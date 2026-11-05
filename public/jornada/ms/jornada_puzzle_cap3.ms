// ============================================================
// A ULTIMA JORNADA - PUZZLE FISICO 3B: O PASTOR E A OVELHA
// Minicamara jogavel em grade: seguir o caminho e alcancar a ovelha.
// Controles: setas/WASD ou direcional; B/ESC abandona a tarefa.
// ============================================================

jornadaOvelhaAtiva = false
jornadaOvelhaX = 0
jornadaOvelhaY = 2
jornadaOvelhaMapa = []
jornadaOvelhaPassos = 0

jornadaPuzzleOvelhaIniciar = function()
  jornadaOvelhaMapa = [
    [0,0,1,0,0,0,0],
    [1,0,1,0,1,1,0],
    [0,0,0,0,0,1,0],
    [0,1,1,1,0,0,0],
    [0,0,0,1,0,1,0]
  ]
  jornadaOvelhaX = 0
  jornadaOvelhaY = 2
  jornadaOvelhaPassos = 0
  jornadaOvelhaAtiva = true
end

jornadaPuzzleOvelhaConcluir = function(acertou)
  jornadaOvelhaAtiva = false
  jornadaPzResultado = acertou
  if acertou then
    if sfx != null then sfx("square volume 48 duration 100 span 85 C5 E5 G5 C6") end
    if invAddItem != null then
      invAddItem("pao")
      if lojaGanhoMoedas != null then lojaGanhoMoedas("puzzle") end
      invAddItem("agua")
      invAddItem("cajado")
    end
    jornadaMsg = "A ovelha foi encontrada! Cajado de Pastor recebido."
  else
    if sfx != null then sfx("saw volume 38 duration 95 span 80 F3 D3 C3") end
    jornadaMsg = "A ovelha continua perdida. A jornada prossegue sem recompensa."
  end
  jornadaMsgT = 150
  jornadaPasso = "combate_prompt"
  jornadaPzSel = 0
end

jornadaPuzzleOvelhaUpdate = function(eu, ed, el, er, pb)
  if not jornadaOvelhaAtiva then return end
  if pb or keyboard.press.ESCAPE then
    jornadaPuzzleOvelhaConcluir(false)
    return
  end
  local nx = jornadaOvelhaX
  local ny = jornadaOvelhaY
  if eu then ny -= 1 end
  if ed then ny += 1 end
  if el then nx -= 1 end
  if er then nx += 1 end
  if nx != jornadaOvelhaX or ny != jornadaOvelhaY then
    if nx >= 0 and nx <= 6 and ny >= 0 and ny <= 4 then
      if jornadaOvelhaMapa[ny][nx] == 0 then
        jornadaOvelhaX = nx
        jornadaOvelhaY = ny
        jornadaOvelhaPassos += 1
        if sfx != null then sfx("noise volume 14 duration 30 span 45 C3") end
        if nx == 6 and ny == 2 then
          jornadaPuzzleOvelhaConcluir(true)
          return
        end
      else
        if uiSnd != null then uiSnd(3) end
      end
    end
  end
end

jornadaPuzzleOvelhaDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#17251f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "3B - O PASTOR E A OVELHA PERDIDA")
  uiText("Siga as pegadas pelas colinas. Alcance a ovelha sem atravessar os rochedos.", 0, SH * 0.34, SW * 0.82, u * 0.034, "#edf0f4")
  local cell = min(SW / 10, SH / 7)
  local ox = -cell * 3
  local oy = cell * 1.15
  for y = 0 to 4
    for x = 0 to 6
      local cx = ox + x * cell
      local cy = oy - y * cell
      local col = "#6d8a54"
      if jornadaOvelhaMapa[y][x] == 1 then col = "#555b62" end
      screen.fillRect(cx, cy, cell * 0.92, cell * 0.92, col)
      screen.drawRect(cx, cy, cell * 0.92, cell * 0.92, "#d8d0b8")
      if x == 6 and y == 2 then
        screen.drawText("O", cx, cy, cell * 0.48, "#fff1c4")
      elsif x == jornadaOvelhaX and y == jornadaOvelhaY then
        screen.drawText("G", cx, cy, cell * 0.48, "#ffbe26")
      elsif jornadaOvelhaMapa[y][x] == 1 then
        screen.drawText("X", cx, cy, cell * 0.38, "#d8dce4")
      end
    end
  end
  screen.drawText("G = Guer     O = Ovelha     X = Rocha", 0, -SH * 0.30, u * 0.032, "#edf0f4")
  screen.drawText("Passos: " + jornadaOvelhaPassos + "   [B / ESC] Desistir", 0, -SH * 0.41, u * 0.030, "#ffbe26")
end
