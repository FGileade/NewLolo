// A Ultima Jornada - prototipo 16-bit com sprites (grade 16x14, estilo Lolo)
// Setas/WASD/direcional: mover | Z: desfazer | R: reiniciar | ENTER/toque: comecar
// Toque direto nos menus desativado: o jogo e jogado pelo gamepad (na tela, fisico ou teclado)
toqueNaTela = false

init = function()
  state = "title"
  stage = 0
  stepRow = 1
  grab = false
  paused = false
  oldDp = [false, false, false, false]
  habBonus = 0
  titleSel = 0
  pmSel = 0
  pmMsg = ""
  pmMsgT = 0
  bsMusic = true
  bgmStateKey = ""
  bsWarpT = 0
  // Jogo so pelo gamepad (na tela ou fisico/teclado): toque direto nos menus desativado
  toqueNaTela = false
  inputMode = "touch"
  modeMsg = ""
  modeMsgT = 0
  optVol = 10
  optAlt = 0
  optMute = false
  optSel = 0
  local so = storage.get("jornada_opts")
  if so != null and so != 0 then
    optVol = so[0]
    optAlt = so[1]
    optMute = so[2]
  end
  oldA = false
  oldB = false
  oldSt = false
  oldSe = false
  oldBtn = [false, false, false, false, false, false, false, false]
  invInit()
  if invRestaurarPersistentes != null then invRestaurarPersistentes() end
  uiInit()
  loadLevel()
end

loadLevel = function()
  map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,4,0,1],
    [1,0,1,1,0,0,0,3,0,0,0,1,1,0,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,1],
    [1,0,0,0,0,3,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,4,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,1,0,0,4,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,6,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  px = 2
  py = 1
  ax = 2
  ay = 1
  anim = 0
  face = 0
  sparks = 0
  total = 3
  won = false
  bossDone = false
  hist = []
  t = 0
  camaraAtualId = "1"
  bsBossName = "Sr. Madrich"
  bsBossHpMax = 100
  bsBossHab = 7
  bsBossSprite = "madrich_0"
  if uiInitCamEnemies != null then uiInitCamEnemies() end
end

// Reinicia a camara em que o jogador esta (cap. 1 ou qualquer camara do jogo)
reiniciarCamara = function()
  if camaraAtualId != "1" and camaraCarregar != null then
    if camaraCarregar(camaraAtualId) then return end
  end
  loadLevel()
end

copyMap = function()
  local c = []
  for y=0 to 13
    local row = []
    for x=0 to 15
      row.push(map[y][x])
    end
    c.push(row)
  end
  return c
end

tryMove = function(dx, dy)
  if won or anim > 0 then return end
  local nx = px + dx
  local ny = py + dy
  local tile = map[ny][nx]
  local snap = [copyMap(), px, py, sparks, face]
  if dx > 0 then
    face = 1
  elsif dx < 0 then
    face = 2
  elsif dy < 0 then
    face = 3
  else
    face = 0
  end
  if tile == 1 or tile == 2 then return end
  if uiEnemyAt != null and uiEnemyAt(nx, ny) >= 0 then
    uiCheckAdjacentEnemies()
    return
  end
  if tile == 6 then
    state = "bosswarp"
    bsWarpT = 0
    bsTx = nx
    bsTy = ny
    sfx("saw volume 50 duration 200 span 90 C3 G3 C4 G4 C5")
    return
  end
  if tile == 5 and (sparks < total or not bossDone) then return end
  if tile == 3 and not grab then return end
  if tile == 3 then
    local qx = nx + dx
    local qy = ny + dy
    local target = map[qy][qx]
    if target == 0 and uiEnemyAt(qx, qy) >= 0 then return end
    if target == 0 then
      hist.push(snap)
      map[ny][nx] = 0
      map[qy][qx] = 3
      sfx("saw volume 32 duration 75 span 85 G2 C2")
    elsif target == 2 then
      hist.push(snap)
      map[ny][nx] = 0
      map[qy][qx] = 0
      sfx("noise volume 36 duration 90 span 85 C3 G2 C2")
    else
      return
    end
  else
    hist.push(snap)
    local bkx = px - dx
    local bky = py - dy
    if grab and map[bky][bkx] == 3 then
      map[bky][bkx] = 0
      map[py][px] = 3
      sfx("saw volume 28 duration 70 span 85 C2 G2")
    end
  end
  if tile == 4 then
    map[ny][nx] = 0
    sparks += 1
    if sparks >= total then
      sfx("sine volume 45 duration 90 span 90 C5 E5 G5 C6 E6")
      uiResultOpen(uiHasLivingEnemies())
    else
      sfx("sine volume 40 duration 75 span 85 E5 G5 B5 E6")
    end
  end
  if tile == 5 then
    won = true
    sfx("square volume 42 duration 95 span 85 G4 B4 D5 G5")
    if campanhaRetornoCamara != null then
      campanhaRetornoCamara()
    else
      uiChapterEndOpen("2D")
    end
  end
  ax = px
  ay = py
  px = nx
  py = ny
  anim = 1
  stepRow = 3 - stepRow
  if tile == 0 then sfx("noise volume 12 duration 28 span 40 C3") end
  uiCheckAdjacentEnemies()
  if inimStep != null then inimStep(dx, dy) end
  if puzzleMapaChecar != null then puzzleMapaChecar(px, py) end
  if puzzleCirculoChecar != null then puzzleCirculoChecar() end
  if puzzlePonteChecar != null then puzzlePonteChecar() end
  if puzzleVidroChecar != null then puzzleVidroChecar() end
end

undo = function()
  if hist.length > 0 then
    sfx("square volume 24 duration 45 span 65 G4 E4 C4")
    local s = hist.pop()
    map = s[0]
    px = s[1]
    py = s[2]
    sparks = s[3]
    face = s[4]
    ax = px
    ay = py
    anim = 0
    won = false
  end
end

computeLayout = function()
  local W = screen.width
  local H = screen.height
  local u = min(W, H) * 0.1
  cs = u
  local mg = u * 0.2
  local bot = -H / 2
  local sideW = u * 4.4
  local land = (W - sideW * 2) >= H * 0.8
  vx = 0
  vy = 0
  SW = W - mg * 2
  SH = H - mg * 2
  modeX = 0
  modeY = bot + u * 0.8
  modeW = u * 2.8
  modeH = u * 0.75
  dpx = -W / 2 + u * 2.4
  dpy = bot + u * 2.4
  local fx = W / 2 - u * 2.4
  local fy = bot + u * 2.4
  btnX = [fx + u, fx, fx, fx - u, -W / 2 + u * 1.8, W / 2 - u * 1.8, u * 1.1, -u * 1.1]
  btnY = [fy, fy - u, fy + u, fy, bot + u * 4.7, bot + u * 4.7, bot + u * 0.7, bot + u * 0.7]
  if inputMode == "touch" then
    if land then
      local lx = -W / 2 + sideW / 2
      local rx = W / 2 - sideW / 2
      SW = W - sideW * 2 - mg * 2
      dpx = lx
      dpy = 0
      btnX = [rx + u, rx, rx, rx - u, lx, rx, rx, lx]
      btnY = [0, -u, u, 0, H / 2 - u * 1.2, H / 2 - u * 1.2, bot + u * 1.3, bot + u * 1.3]
      ctrlPortrait = false
    else
      local ctrl = u * 5.4
      SH = H - ctrl - mg * 2
      vy = ctrl / 2
      ctrlPortrait = true
      ctrlH = ctrl
      // START e SELECT no centro, abaixo, como no controle do SNES
      btnX[6] = u * 0.95
      btnX[7] = -u * 0.95
      btnY[6] = bot + u * 1.0
      btnY[7] = bot + u * 1.0
    end
  else
    local strip = u * 1.8
    SH = H - strip - mg * 2
    vy = strip / 2
  end
  gts = floor(min(SW / 16, SH / 15))
  if gts < 1 then gts = 1 end
  moy = 0
  btnW = [u * 0.95, u * 0.95, u * 0.95, u * 0.95, u * 2.6, u * 2.6, u * 1.5, u * 1.5]
  btnH = [u * 0.95, u * 0.95, u * 0.95, u * 0.95, u * 0.9, u * 0.9, u * 0.9, u * 0.9]
  btnL = ["A", "B", "X", "Y", "L", "R", "START", "SELECT"]
  btnC = ["#b3363c", "#d7b13b", "#3e57a8", "#4c8f48", "#5d5a6e", "#5d5a6e", "#6d6a7e", "#6d6a7e"]
end

heldRect = function(x, y, w, h)
  if inputMode != "touch" then return false end
  if touch.touching then
    if touch.touches != null and touch.touches.length > 0 then
      for tc in touch.touches
        if abs(tc.x - x) < w / 2 and abs(tc.y - y) < h / 2 then return true end
      end
    elsif abs(touch.x - x) < w / 2 and abs(touch.y - y) < h / 2 then
      return true
    end
  end
  return false
end

update = function()
  t += 1
  computeLayout()
  if bgmAutoUpdate != null then bgmAutoUpdate() end
  if modeMsgT > 0 then modeMsgT -= 1 end
  local bu = heldRect(dpx, dpy + cs, cs * 1.1, cs * 1.1) or gamepad.UP
  local bd = heldRect(dpx, dpy - cs, cs * 1.1, cs * 1.1) or gamepad.DOWN
  local bl = heldRect(dpx - cs, dpy, cs * 1.1, cs * 1.1) or gamepad.LEFT
  local br = heldRect(dpx + cs, dpy, cs * 1.1, cs * 1.1) or gamepad.RIGHT
  local cur = []
  local prs = []
  for i=0 to 7
    local h = heldRect(btnX[i], btnY[i], btnW[i] * 1.15, btnH[i] * 1.15) or gpBtn(i)
    cur.push(h)
    prs.push(h and not oldBtn[i])
  end
  oldBtn = cur
  grab = keyboard.B or cur[1]
  local eu = (bu and not oldDp[0]) or keyboard.press.UP or keyboard.press.W
  local ed2 = (bd and not oldDp[1]) or keyboard.press.DOWN or keyboard.press.S
  local el = (bl and not oldDp[2]) or keyboard.press.LEFT or keyboard.press.A
  local er = (br and not oldDp[3]) or keyboard.press.RIGHT or keyboard.press.D
  oldDp = [bu, bd, bl, br]
  local pa = prs[0]
  local py2 = prs[3]
  local pl = prs[4]
  local pr = prs[5]
  local pst = prs[6]
  local pse = prs[7]
  if state == "title" then
    local items = titleList()
    local nT = items.length
    if eu then
      titleSel = (titleSel + nT - 1) % nT
      uiSnd(0)
    end
    if ed2 then
      titleSel = (titleSel + 1) % nT
      uiSnd(0)
    end
    local go = keyboard.press.ENTER or keyboard.press.SPACE or pa or pst
    if toqueNaTela and touch.press then
      for i=0 to nT - 1
        if abs((touch.y - vy) - titleRowY(i)) < SH * 0.045 and abs(touch.x - vx) < SW * 0.3 then
          titleSel = i
          go = true
        end
      end
    end
    if go then
      local it = items[titleSel]
      if it == "CONTINUAR" then
        uiSlotsOpen(0)
      elsif it == "OPCOES" then
        uiSnd(1)
        state = "options"
        optSel = 0
      else
        uiSlotsOpen(1)
      end
    end
    return
  end
  if state == "options" then
    optionsUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "slots" or state == "help" or state == "ctrl" or state == "credits" then
    uiScreenUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "cards" or state == "scene" or state == "trails" or state == "fog" or state == "atzlan" or state == "dice" then
    uiB2Update(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "result" or state == "chapter" or state == "dead" then
    uiB3aUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "bosswarp" then
    bsWarpT += 1
    if bsWarpT >= 34 then startBoss(bsTx, bsTy) end
    return
  end
  if state == "boss" then
    bossUpdate(pa, prs[1], eu, ed2, el, er, prs[7])
    return
  end
  if state == "cap2" then
    cap2Update(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "jornada" then
    jornadaUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "mochila" then
    invUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if state == "loja" then
    lojaUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if pmMsgT > 0 then pmMsgT -= 1 end
  if state == "pause" then
    uiPauseUpdate(eu, ed2, el, er, pa, prs[1], pst)
    return
  end
  if keyboard.press.P or pst then
    uiPauseOpen()
    return
  end
  if anim > 0 then anim = max(0, anim - 0.12) end
  if keyboard.press.UP or keyboard.press.W or gamepad.press.UP or bu then tryMove(0, -1) end
  if keyboard.press.DOWN or keyboard.press.S or gamepad.press.DOWN or bd then tryMove(0, 1) end
  if keyboard.press.LEFT or keyboard.press.A or gamepad.press.LEFT or bl then tryMove(-1, 0) end
  if keyboard.press.RIGHT or keyboard.press.D or gamepad.press.RIGHT or br then tryMove(1, 0) end
  if keyboard.press.Z or py2 then undo() end
  if keyboard.press.E or pa then
    local hit = uiGuerAttack()
    if not hit then
      stage = 1 - stage
      sfx("square volume 22 duration 40 span 60 A4 E5")
    end
    // atacar tambem gasta um turno: os inimigos reagem (sem ataque gratis parado)
    if hit and inimStep != null then inimStep(0, 0) end
  end
  if pl then
    stage = 0
    sfx("square volume 20 duration 35 span 60 E5 A4")
  end
  if pr then
    stage = 1
    sfx("square volume 22 duration 40 span 60 A4 E5")
  end
  if keyboard.press.R or pse then reiniciarCamara() end
  if keyboard.press.I then uiUseItem() end
  if keyboard.press.Q then uiCycleItem(1) end
end

drawBtn = function(x, y, w, h, label, size, col)
  screen.setAlpha(0.5)
  screen.fillRect(x, y, w, h, col)
  screen.setAlpha(0.85)
  screen.drawRect(x, y, w, h, "#edf0f4")
  screen.setAlpha(1)
  screen.drawText(label, x, y, size, "#ffffff")
end

ctrlPortrait = true
ctrlH = 0

// Controle estilo Super Nintendo: corpo cinza, direcional em cruz, botoes redondos
// X (azul) em cima, Y (verde) a esquerda, A (vermelho) a direita, B (amarelo) embaixo,
// L/R nos ombros e SELECT/START pequenos no centro.
drawControls = function()
  if inputMode != "touch" then return end
  local c = cs
  local W = screen.width
  local H = screen.height
  local bot = -H / 2
  local shell = "#9b98aa"
  local edge = "#5c596e"
  local dark = "#2a2833"
  // corpo do controle
  if ctrlPortrait then
    screen.fillRoundRect(0, bot + ctrlH / 2, W - c * 0.2, ctrlH - c * 0.2, c * 0.9, edge)
    screen.fillRoundRect(0, bot + ctrlH / 2, W - c * 0.5, ctrlH - c * 0.5, c * 0.8, shell)
  else
    local lw = c * 4.4
    screen.fillRoundRect(-W / 2 + lw / 2, 0, lw - c * 0.2, H - c * 0.2, c * 0.9, edge)
    screen.fillRoundRect(-W / 2 + lw / 2, 0, lw - c * 0.5, H - c * 0.5, c * 0.8, shell)
    screen.fillRoundRect(W / 2 - lw / 2, 0, lw - c * 0.2, H - c * 0.2, c * 0.9, edge)
    screen.fillRoundRect(W / 2 - lw / 2, 0, lw - c * 0.5, H - c * 0.5, c * 0.8, shell)
  end
  // direcional em cruz
  local up = heldRect(dpx, dpy + c, c * 1.1, c * 1.1) or gamepad.UP
  local dn = heldRect(dpx, dpy - c, c * 1.1, c * 1.1) or gamepad.DOWN
  local lf = heldRect(dpx - c, dpy, c * 1.1, c * 1.1) or gamepad.LEFT
  local rt = heldRect(dpx + c, dpy, c * 1.1, c * 1.1) or gamepad.RIGHT
  screen.fillRound(dpx, dpy, c * 3.5, c * 3.5, "#7d7a8e")
  screen.fillRoundRect(dpx, dpy, c * 3.0, c * 1.0, c * 0.18, dark)
  screen.fillRoundRect(dpx, dpy, c * 1.0, c * 3.0, c * 0.18, dark)
  local hi = "#55525f"
  if up then screen.fillRoundRect(dpx, dpy + c, c * 0.9, c * 0.9, c * 0.12, hi) end
  if dn then screen.fillRoundRect(dpx, dpy - c, c * 0.9, c * 0.9, c * 0.12, hi) end
  if lf then screen.fillRoundRect(dpx - c, dpy, c * 0.9, c * 0.9, c * 0.12, hi) end
  if rt then screen.fillRoundRect(dpx + c, dpy, c * 0.9, c * 0.9, c * 0.12, hi) end
  screen.fillRound(dpx, dpy, c * 0.55, c * 0.55, "#3a3846")
  // sulcos nas pontas (setas do SNES)
  screen.fillRect(dpx, dpy + c * 1.3, c * 0.35, c * 0.08, "#4a4858")
  screen.fillRect(dpx, dpy - c * 1.3, c * 0.35, c * 0.08, "#4a4858")
  screen.fillRect(dpx - c * 1.3, dpy, c * 0.08, c * 0.35, "#4a4858")
  screen.fillRect(dpx + c * 1.3, dpy, c * 0.08, c * 0.35, "#4a4858")
  // botoes de ombro L e R
  for i=4 to 5
    local pr = heldRect(btnX[i], btnY[i], btnW[i] * 1.15, btnH[i] * 1.15) or gpBtn(i)
    local col = btnC[i]
    if pr then col = "#3e3c4c" end
    screen.fillRoundRect(btnX[i], btnY[i], btnW[i], btnH[i] * 0.8, c * 0.35, edge)
    screen.fillRoundRect(btnX[i], btnY[i], btnW[i] - c * 0.12, btnH[i] * 0.8 - c * 0.12, c * 0.3, col)
    screen.drawText(btnL[i], btnX[i], btnY[i], c * 0.5, "#e6e4ee")
  end
  // botoes redondos A B X Y
  for i=0 to 3
    local pr = heldRect(btnX[i], btnY[i], btnW[i] * 1.15, btnH[i] * 1.15) or gpBtn(i)
    local col = btnC[i]
    local d = btnW[i] * 1.0
    screen.fillRound(btnX[i], btnY[i] - c * 0.04, d * 1.08, d * 1.08, "#1a1822")
    if pr then
      screen.fillRound(btnX[i], btnY[i] - c * 0.04, d * 0.9, d * 0.9, "#2b2733")
    else
      screen.fillRound(btnX[i], btnY[i], d * 0.96, d * 0.96, col)
      screen.setAlpha(0.35)
      screen.fillRound(btnX[i] - d * 0.14, btnY[i] + d * 0.16, d * 0.34, d * 0.2, "#ffffff")
      screen.setAlpha(1)
    end
    screen.drawText(btnL[i], btnX[i], btnY[i], c * 0.48, "#ffffff")
  end
  // SELECT e START: pilulas pequenas com o nome embaixo
  for i=6 to 7
    local pr = heldRect(btnX[i], btnY[i], btnW[i] * 1.15, btnH[i] * 1.15) or gpBtn(i)
    local col = "#6d6a7e"
    if pr then col = "#3e3c4c" end
    screen.fillRoundRect(btnX[i], btnY[i], c * 1.0, c * 0.34, c * 0.17, edge)
    screen.fillRoundRect(btnX[i], btnY[i], c * 0.9, c * 0.24, c * 0.12, col)
    screen.drawText(btnL[i], btnX[i], btnY[i] - c * 0.42, c * 0.24, "#3a3846")
  end
end

shadow = function(cx, cy, ts)
  screen.setAlpha(0.32)
  screen.fillRect(cx, cy - ts * 0.38, ts * 0.52, ts * 0.12, "#0a0828")
  screen.fillRect(cx, cy - ts * 0.38, ts * 0.66, ts * 0.06, "#0a0828")
  screen.setAlpha(1)
end

drawGround = function(x, y, cx, cy, ts)
  local b = "hevel"
  if camaraBiomaAtual != null then b = camaraBiomaAtual end
  if b == "sal" then
    screen.fillRect(cx, cy, ts, ts, "#e8e5dc")
    if (x + y) % 2 == 0 then
      screen.drawRect(cx, cy, ts - 2, ts - 2, "#dcd7cc")
    end
    return
  elsif b == "ossos" then
    screen.fillRect(cx, cy, ts, ts, "#616875")
    if (x * 7 + y * 3) % 5 == 0 then
      screen.fillRect(cx, cy, ts * 0.4, ts * 0.15, "#dcdfe6")
    end
    return
  elsif b == "pedras" then
    screen.fillRect(cx, cy, ts, ts, "#c49a6c")
    if (x + y) % 3 == 0 then
      screen.fillRect(cx, cy, ts * 0.5, ts * 0.5, "#ece9df")
      screen.drawRect(cx, cy, ts * 0.5, ts * 0.5, "#ab8255")
    end
    return
  elsif b == "desfiladeiro" then
    screen.fillRect(cx, cy, ts, ts, "#825d43")
    if (x * 2 + y) % 4 == 0 then
      screen.fillRect(cx, cy, ts, ts * 0.3, "#6b4932")
    end
    return
  elsif b == "granito" or b == "penhasco" then
    screen.fillRect(cx, cy, ts, ts, "#3d4352")
    if (x + y) % 2 == 0 then
      screen.drawRect(cx, cy, ts - 1, ts - 1, "#4e5668")
    end
    return
  elsif b == "trevas" then
    screen.fillRect(cx, cy, ts, ts, "#12111d")
    return
  end
  local name = "grass"
  local idx = (x * 3 + y * 5) % 8
  if idx >= 4 then idx = idx % 3 end
  name = "grass" + idx
  if (x == 5 and y >= 2 and y <= 5) or (x == 4 and y >= 7 and y <= 8) then
    name = "dirt" + ((x + y) % 2)
  end
  screen.drawSprite(name, cx, cy, ts, ts)
end

drawTile = function(x, y, ts)
  local k = map[y][x]
  local cx = (x - 7.5) * ts
  local cy = (6.5 - y) * ts + moy
  if k == 1 then
    local b = "hevel"
    if camaraBiomaAtual != null then b = camaraBiomaAtual end
    if b == "trevas" or b == "penhasco" then
      screen.fillRect(cx, cy, ts, ts, "#1c1b2b")
      screen.drawRect(cx, cy, ts, ts, "#090812")
    elsif b == "pedras" or b == "sal" then
      screen.fillRect(cx, cy, ts, ts, "#e0dfd5")
      screen.drawRect(cx, cy, ts, ts, "#abaa9e")
    else
      screen.drawSprite("wall", cx, cy, ts, ts)
    end
    return
  end
  if k == 2 then
    local f = floor(t / 12) % 4
    if map[y - 1][x] != 2 then
      screen.drawSprite("watert" + f, cx, cy, ts, ts)
    else
      screen.drawSprite("water" + f, cx, cy, ts, ts)
    end
    return
  end
  drawGround(x, y, cx, cy, ts)
  if map[y - 1][x] == 1 then
    screen.setAlpha(0.28)
    screen.fillRect(cx, cy + ts * 0.38, ts, ts * 0.24, "#0a0828")
    screen.setAlpha(1)
  end
  if k == 5 then
    if sparks >= total and bossDone then
      screen.drawSprite("dooropen", cx, cy, ts, ts)
    else
      screen.drawSprite("door", cx, cy, ts, ts)
    end
  end
  if k == 4 then
    shadow(cx, cy, ts)
    screen.drawSprite("spark" + (floor(t / 16) % 2), cx, cy + ts * (0.06 + 0.06 * sin(t / 8)), ts, ts)
  end
  if k == 3 then
    shadow(cx, cy, ts)
    screen.drawSprite("block", cx, cy, ts, ts)
  end
  if k == 6 then
    shadow(cx, cy, ts)
    local mh = ts * 1.75
    local bSpr = "madrich_0"
    if bsBossSprite != null and bsBossSprite != "" then bSpr = bsBossSprite end
    if bSpr == "madrich_0" then
      screen.drawSprite("madrich_0", cx, cy - ts * 0.45 + mh / 2 + ts * 0.03 * sin(t / 14), mh * 135 / 137, mh)
    elsif chefeSprite(bSpr) != null then
      local cs2 = chefeSprite(bSpr)
      local sh = ts * 1.3
      local sw = sh * cs2[1] / cs2[2]
      if sw > ts * 2.2 then
        sw = ts * 2.2
        sh = sw * cs2[2] / cs2[1]
      end
      screen.drawSprite(chefeQuadro(cs2, 0), cx, cy - ts * 0.3 + sh / 2 + ts * 0.03 * sin(t / 14), sw, sh)
    else
      local col = "#e8473e"
      if bsBossColor != null then col = bsBossColor end
      screen.fillRound(cx, cy - ts * 0.15, ts * 0.75, ts * 0.95, col)
      screen.drawRound(cx, cy - ts * 0.15, ts * 0.75, ts * 0.95, "#edf0f4")
      screen.drawText("X", cx, cy - ts * 0.15, ts * 0.4, "#edf0f4")
    end
  end
end

drawGame = function()
  screen.fillRect(0, 0, SW, SH, "#0d0b18")
  if state == "title" then
    drawTitle()
    return
  end
  if state == "options" then
    drawOptions()
    return
  end
  if state == "slots" or state == "help" or state == "ctrl" or state == "credits" then
    uiScreenDraw()
    return
  end
  if state == "cards" or state == "scene" or state == "trails" or state == "fog" or state == "atzlan" or state == "dice" then
    uiB2Draw()
    return
  end
  if state == "result" or state == "chapter" or state == "dead" then
    uiB3aDraw()
    return
  end
  if state == "boss" then
    computeLayout()
    drawBoss()
    return
  end
  if state == "cap2" then
    cap2Draw()
    return
  end
  if state == "jornada" then
    jornadaDraw()
    return
  end
  if state == "mochila" then
    invDraw()
    return
  end
  if state == "loja" then
    lojaDraw()
    return
  end
  computeLayout()
  local ts = gts
  for y=0 to 13
    for x=0 to 15
      drawTile(x, y, ts)
    end
  end
  local fx = px - (px - ax) * anim
  local fy = py - (py - ay) * anim
  local cx = (fx - 7.5) * ts
  local cy = (6.5 - fy) * ts + moy
  local names = ["down", "right", "left", "up"]
  local row = 0
  if anim > 0 then row = stepRow end
  local prefix = "guer2_"
  local sw = 45
  if stage == 1 then
    prefix = "guer3_"
    sw = 57
  end
  local k = ts / 42
  local gh = 67 * k
  shadow(cx, cy, ts)
  screen.drawSprite(prefix + names[face] + "_" + row, cx, cy - ts * 0.45 + gh / 2, sw * k, gh)
  uiDrawCamEnemies(ts)
  uiHudDraw()
  uiCombatDrawHud()
  if won then
    screen.fillRect(0, moy, 14 * ts, 3 * ts, "#0d0b18")
    screen.drawText("Camara concluida!", 0, 0.3 * ts + moy, ts * 1.1, "#ffbe26")
    screen.drawText("SELECT / R para jogar de novo", 0, -0.9 * ts + moy, ts * 0.6, "#edf0f4")
  end
  if paused then
    screen.fillRect(0, moy, 10 * ts, 2.4 * ts, "#0d0b18")
    screen.drawText("PAUSA", 0, 0.3 * ts + moy, ts * 1.1, "#ffbe26")
    screen.drawText("START para continuar", 0, -0.7 * ts + moy, ts * 0.6, "#edf0f4")
  end
  if pmMsgT > 0 then screen.drawText(pmMsg, 0, SH * 0.30, min(SW, SH) * 0.06, "#6bff9b") end
  if state == "bosswarp" then drawWarp(bsWarpT / 34) end
  if state == "pause" then uiPauseDraw() end
end

drawTitle = function()
  local h = SH * 0.44
  local w = h * 58 / 101
  screen.fillRect(0, 0, SW, SH, "#10143f")
  screen.fillRect(0, -SH * 0.32, SW, SH * 0.36, "#22471e")
  screen.drawSprite("guer_retrato", 0, SH * 0.15, w, h)
  screen.drawText("A ULTIMA JORNADA", 0, SH * 0.41, min(SW * 0.065, SH * 0.075), "#ffbe26")
  screen.drawText("Guer, o Peregrino", 0, -SH * 0.10, min(SW * 0.05, SH * 0.045), "#edf0f4")
  local items = titleList()
  for i=0 to items.length - 1
    local lbl = items[i]
    local col = "#edf0f4"
    if i == titleSel then
      col = "#ffbe26"
      lbl = "> " + lbl + " <"
    end
    screen.drawText(lbl, 0, titleRowY(i), min(SW * 0.06, SH * 0.05), col)
  end
end

// ===== BOSS: SR. MADRICH v2 - menu, tecnicas, folego, padroes, transicao, musica =====
// Referencia de estrutura: Chrono Trigger (menu de comandos, Techs, itens, chefe com fases). Tudo original.

pipTable = [
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
]

mainNames = ["ATACAR", "TECNICA", "ITEM", "DEFENDER"]
mainDesc = ["2d6 contra 1d6. Dano x2", "Gasta folego. Precisa da espada (E)", "Usa um item e perde o turno", "2d6 na defesa. Dados iguais = contra-ataque"]
techNames = ["ESTOCADA", "GIRO DE ESPADA", "POSTURA DO ESCUDO"]
techCost = [3, 4, 3]
techDesc = ["Custo 3. Rola 3d6, usa os 2 maiores. Dano x2", "Custo 4. Dano x3, mas se errar recua 6 de dano", "Custo 3. Defende e SEMPRE contra-ataca"]
itemNames = ["PAO", "AGUA", "AZEITE"]
itemDesc = ["+30 de vida", "+15 de vida e +3 de folego", "+5 de folego"]
intentNames = ["GOLPE", "ESTOCADA", "FINTA", "GOLPE DUPLO"]
intentDesc = ["Ataque comum", "Ataque forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"]
intentCol = ["#ffbe26", "#ff6b6b", "#6fb8e0", "#c06bff"]
intentMult = [1.25, 2, 0.75, 1]
pauseItems = ["CONTINUAR", "REINICIAR", "SALVAR E CONTINUAR", "SALVAR E SAIR", "SAIR"]

rnd6 = function()
  return floor(random.next() * 6) + 1
end

sfx = function(s)
  if optMute or optVol <= 0 then return end
  audio.beep(tuneBeep(s))
end

approach = function(v, target, step)
  if v < target then return min(target, v + step) end
  if v > target then return max(target, v - step) end
  return v
end

jornadaBonusAtaque = 0
jornadaBonusDefesa = 0

bsAtk = function()
  local base = 0
  if stage == 1 then base = 2 end
  return base + jornadaBonusAtaque + lojaBonusAtk()
end

bsDefB = function()
  local base = 0
  if stage == 1 then base = 1 end
  return base + jornadaBonusDefesa + lojaBonusDef()
end

toPhase = function(p)
  bsPhase = p
  bsT = 0
  if p == "mRoll" then
    bsTelegraph = 30
  end
end

bsTelegraph = 0
bsWindup = 0

startMusic = function()
  audio.cancelBeeps()
  bgmStateKey = "boss"
  if not bsMusic then return end
  if bsPhase2 then
    sfx("saw volume 20 tempo 560 duration 110 span 55 loop 0 D4 F4 A4 D5 C5 A4 F4 A4 B3 D4 F4 B4 A4 F4 D4 F4 end")
    sfx("square volume 17 tempo 280 span 70 loop 0 D3 D3 A2 A2 B2 B2 C3 A2 end")
  else
    sfx("saw volume 18 tempo 420 duration 140 span 55 loop 0 A3 C4 E4 A4 G4 E4 C4 E4 F3 A3 C4 F4 E4 C4 A3 C4 end")
    sfx("square volume 16 tempo 210 span 70 loop 0 A2 A2 E2 E2 F2 F2 G2 E2 end")
  end
end

bgmTargetKey = function()
  if optMute or optVol <= 0 or not bsMusic then return "mute" end
  if state == "boss" or state == "bosswarp" then return "boss" end
  if state == "dead" then return "dead" end
  if state == "title" or state == "options" or state == "slots" or state == "help" or state == "ctrl" or state == "credits" then
    return "title"
  end
  if state == "loja" then return "loja" end
  if state == "jornada" then
    if jornadaPasso == "tribunal" then return "tribunal" end
    return "narrativa"
  end
  if state == "cap2" or state == "cards" or state == "scene" or state == "trails" or state == "fog" or state == "atzlan" or state == "dice" or state == "chapter" then
    return "narrativa"
  end
  if state == "game" or state == "pause" or state == "mochila" or state == "result" then
    local b = camaraBiomaAtual
    if b == "trevas" then return "game_trevas" end
    if b == "deserto" or b == "miragem" or b == "sal" or b == "fogo" then return "game_deserto" end
    if b == "emaus" or b == "esperanca" or b == " fonte" or b == "cidade_dourada" then return "game_emaus" end
    return "game_padrao"
  end
  return "none"
end

bgmAutoUpdate = function()
  local k = bgmTargetKey()
  if k == bgmStateKey then return end
  bgmStateKey = k
  if k == "boss" then return end
  audio.cancelBeeps()
  if k == "mute" or k == "none" or k == "dead" then return end
  if k == "title" then
    sfx("triangle volume 15 tempo 220 duration 220 span 80 loop 0 A3 E4 D4 C4 A3 G3 A3 E3 C4 G4 F4 E4 D4 C4 E4 B3 end")
    sfx("sine volume 11 tempo 110 duration 440 span 85 loop 0 A2 F2 C3 G2 A2 F2 D3 E2 end")
  elsif k == "loja" then
    sfx("sine volume 14 tempo 240 duration 200 span 80 loop 0 C4 E4 G4 E4 F4 A4 G4 E4 D4 F4 E4 C4 G3 B3 C4 G3 end")
    sfx("triangle volume 10 tempo 120 duration 400 span 85 loop 0 C3 F3 G3 C3 A2 D3 G2 C3 end")
  elsif k == "narrativa" then
    sfx("triangle volume 13 tempo 200 duration 240 span 80 loop 0 D4 A3 F4 E4 D4 C4 A3 G3 D4 A3 G4 F4 E4 D4 A3 A3 end")
    sfx("sine volume 10 tempo 100 duration 480 span 85 loop 0 D3 A2 Bb2 F2 G2 D2 A2 D3 end")
  elsif k == "tribunal" then
    sfx("sine volume 15 tempo 210 duration 230 span 85 loop 0 C4 G4 E4 C5 B4 G4 A4 E4 F4 C5 A4 F4 G4 D4 G4 C4 end")
    sfx("triangle volume 11 tempo 105 duration 460 span 85 loop 0 C3 E3 F3 G3 A2 D3 G2 C3 end")
  elsif k == "game_trevas" then
    sfx("saw volume 12 tempo 260 duration 180 span 65 loop 0 D3 Eb3 D3 A2 D3 F3 E3 Eb3 D3 A2 Bb2 A2 G2 F2 E2 A2 end")
    sfx("triangle volume 12 tempo 130 duration 360 span 75 loop 0 D2 A1 Bb1 A1 G1 F1 E1 A1 end")
  elsif k == "game_deserto" then
    sfx("triangle volume 14 tempo 260 duration 185 span 75 loop 0 E3 F3 G#3 A3 B3 C4 B3 G#3 A3 G#3 F3 E3 D3 F3 E3 B2 end")
    sfx("sine volume 10 tempo 130 duration 370 span 80 loop 0 E2 E2 A2 A2 F2 D2 E2 B1 end")
  elsif k == "game_emaus" then
    sfx("sine volume 14 tempo 230 duration 210 span 85 loop 0 G3 B3 D4 G4 F#4 D4 E4 B3 C4 E4 G4 D4 B3 G3 A3 D4 end")
    sfx("triangle volume 10 tempo 115 duration 420 span 85 loop 0 G2 E2 C3 D3 G2 B2 C3 D3 end")
  else
    sfx("triangle volume 14 tempo 250 duration 190 span 75 loop 0 A3 C4 E4 A4 G4 E4 D4 C4 B3 D4 G4 F4 E4 C4 B3 A3 end")
    sfx("sine volume 10 tempo 125 duration 380 span 80 loop 0 A2 E2 F2 C3 G2 D2 E2 A2 end")
  end
end

pickIntent = function()
  local r = random.next()
  if bsPhase2 then
    if r < 0.25 then return 0 end
    if r < 0.5 then return 1 end
    if r < 0.65 then return 2 end
    return 3
  end
  if r < 0.5 then return 0 end
  if r < 0.75 then return 1 end
  return 2
end

setBanner = function(txt, col)
  bsBanner = txt
  bsBannerCol = col
  bsBannerT = 56
end

startBoss = function(tx, ty)
  bsTx = tx
  bsTy = ty
  bsG = 100
  local hpMax = 100
  if bsBossHpMax != null then
    if bsBossHpMax > 0 then
      hpMax = bsBossHpMax
    end
  end
  bsM = hpMax
  bsMMax = hpMax
  bsCh = chefeFind(bsBossName)
  bsChHab = bsCh[3]
  if bsBossHab != null then
    if bsBossHab > 0 then bsChHab = bsBossHab end
  end
  intentNames = bsCh[4]
  intentDesc = bsCh[5]
  intentMult = bsCh[6]
  bsGShow = 100
  bsMShow = hpMax
  bsFol = 6
  bsInv = [2, 1, 1]
  bsPhase2 = false
  bsTurns = 0
  bsDealt = 0
  bsCrits = 0
  bsMenu = "main"
  bsSel = 0
  bsSubSel = 0
  bsDef = false
  bsAct = "atk"
  bsHits = 1
  bsRecoil = 0
  bsFeint = false
  local bName = "Sr. Madrich"
  if bsBossName != null then
    if bsBossName != "" then
      bName = bsBossName
    end
  end
  bsMsg = bsCh[2] + ": " + bsCh[7]
  bsTray = []
  bsTrayT = 0
  bsShake = 0
  bsFlash = 0
  bsFlashCol = "#ffffff"
  bsFloats = []
  bsParts = []
  bsSlash = 0
  bsSlashX = 0
  bsSlashY = 0
  bsShield = 0
  bsGHurt = 0
  bsMHurt = 0
  bsStop = 0
  bsZoom = 1
  bsZoomOn = ""
  bsBanner = ""
  bsBannerCol = "#ffffff"
  bsBannerT = 0
  bsCrit = false
  bsDmg = 0
  bsCounter = 0
  bsFormula = ""
  bsIntent = pickIntent()
  bsPhase = "intro"
  bsT = 0
  state = "boss"
  sfx("saw volume 45 duration 150 span 70 C3 C3 G3")
end

setTray = function(list)
  bsTray = list
  bsTrayT = 0
end

addFloat = function(x, y, txt, col, size)
  bsFloats.push([x, y, txt, 60, col, size])
end

addSparks = function(x, y, n, col)
  for i=0 to n
    local a = random.next() * 6.28
    local sp = 0.6 + random.next() * 2.2
    bsParts.push([x, y, cos(a) * sp, sin(a) * sp + 1, 30 + floor(random.next() * 20), col])
  end
end

bossFx = function()
  local keep = []
  for f in bsFloats
    f[1] += 0.5
    f[3] -= 1
    if f[3] > 0 then keep.push(f) end
  end
  bsFloats = keep
  local kp = []
  for p in bsParts
    p[0] += p[2]
    p[1] += p[3]
    p[3] -= 0.07
    p[4] -= 1
    if p[4] > 0 then kp.push(p) end
  end
  bsParts = kp
end

checkPhase2 = function()
  if not bsPhase2 and bsM > 0 and bsM <= bsMMax / 2 then
    bsPhase2 = true
    bsFlash = 0.9
    bsFlashCol = "#c06bff"
    bsShake = 1.4
    setBanner(bsCh[2] + ": " + bsCh[8], "#c06bff")
    sfx("saw volume 60 duration 120 span 80 C3 E3 G3 C4")
    startMusic()
  end
end

diceList = function(playerVals, ev)
  local list = []
  local n = playerVals.length
  local x0 = -0.01 - (n - 1) * 0.08
  for i=0 to n - 1
    list.push([playerVals[i], x0 + i * 0.08, 0.10, "#edf0f4", "#1b1424"])
  end
  list.push([ev, 0.14, 0.10, "#8e2a22", "#ffbe26"])
  return list
end

doAttack = function(kind)
  bsDef = false
  bsAct = kind
  bsFeint = false
  local d1 = rnd6()
  local d2 = rnd6()
  local ed = rnd6()
  local mult = 2
  local a = d1 + d2
  local pv = [d1, d2]
  local crit = d1 == d2
  local nm = ""
  if kind == "tech0" then
    local d3 = rnd6()
    a = d1 + d2 + d3 - min(d1, min(d2, d3))
    pv = [d1, d2, d3]
    crit = d1 == d2 or d1 == d3 or d2 == d3
    nm = techNames[0]
    bsFol -= techCost[0]
  elsif kind == "tech1" then
    mult = 3
    nm = techNames[1]
    bsFol -= techCost[1]
  end
  local av = 7 + bsAtk() + a
  local dv = bsChHab + ed
  local dm = max(0, av - dv) * mult
  bsCrit = crit
  if crit then dm += rnd6() end
  if bsIntent == 2 then
    dm = floor(dm * 0.5 + 0.5)
    bsFeint = true
  end
  bsDmg = dm
  bsRecoil = 0
  if kind == "tech1" and dm == 0 then bsRecoil = 6 end
  bsFormula = "Hab 7 + arma " + bsAtk() + " + dados " + a + " = " + av + "   contra   " + bsChHab + " + d6 " + ed + " = " + dv
  setTray(diceList(pv, ed))
  bsMsg = "Guer avanca e golpeia!"
  if nm != "" then
    bsMsg = "Guer usa " + nm + "!"
    setBanner(nm, "#ffbe26")
    sfx("saw volume 50 duration 70 span 70 E4 A4 E5")
  else
    sfx("noise volume 30 duration 90 span 80 A4")
  end
  toPhase("pRoll")
end

doDefend = function(tech)
  bsDef = true
  bsAct = "def"
  bsFeint = false
  if tech then
    bsAct = "tech2"
    bsFol -= techCost[2]
    setBanner(techNames[2], "#6fb8e0")
    bsMsg = "Guer usa POSTURA DO ESCUDO!"
  else
    bsMsg = "Guer ergue o escudo e aguarda o golpe..."
  end
  sfx("square volume 40 duration 70 span 60 C5 E5")
  bsShield = 40
  startMadrichAttack()
end

doItem = function(i)
  bsDef = false
  bsAct = "item"
  bsFeint = false
  bsInv[i] -= 1
  local gx = -SW * 0.24
  local fy = -SH * 0.10 + SH * 0.18
  local u = min(SW, SH)
  if i == 0 then
    bsG = min(100, bsG + 30)
    addFloat(gx, fy + SH * 0.12, "+30", "#6bff9b", u * 0.08)
    bsMsg = "Guer come o pao e recupera 30 de vida."
  elsif i == 1 then
    bsG = min(100, bsG + 15)
    bsFol = min(10, bsFol + 3)
    addFloat(gx, fy + SH * 0.12, "+15 / +3", "#6bff9b", u * 0.07)
    bsMsg = "Guer bebe agua: +15 de vida, +3 de folego."
  else
    bsFol = min(10, bsFol + 5)
    addFloat(gx, fy + SH * 0.12, "+5 FOLEGO", "#6fb8e0", u * 0.06)
    bsMsg = "Guer usa o azeite: +5 de folego."
  end
  addSparks(gx, fy, 14, "#6bff9b")
  sfx("sine volume 45 duration 90 span 80 C5 E5 G5 C6")
  startMadrichAttack()
end

startMadrichAttack = function()
  local m1 = rnd6()
  local m2 = rnd6()
  local p1 = rnd6()
  local p2 = 0
  if bsDef then p2 = rnd6() end
  local mv = bsChHab + m1 + m2
  local pv = 7 + bsDefB() + p1 + p2
  local dd = max(0, mv - pv) * intentMult[bsIntent]
  bsCrit = m1 == m2
  if bsCrit and not bsDef then dd += rnd6() end
  if bsAct == "tech2" then dd = dd * 0.5 end
  bsDmg = floor(dd + 0.5)
  bsCounter = 0
  if bsDef and (p1 == p2 or bsAct == "tech2") then
    bsCounter = (rnd6() + 2) * 2
    if bsIntent == 1 then bsCounter = floor(bsCounter * 1.5) end
  end
  local lbl = "Guer 7 + escudo " + bsDefB() + " + dado " + (p1 + p2)
  bsFormula = bsCh[2] + " " + bsChHab + " + dados " + (m1 + m2) + " = " + mv + "   contra   " + lbl + " = " + pv
  local list = [[m1, 0.03, 0.10, "#8e2a22", "#ffbe26"], [m2, 0.14, 0.10, "#8e2a22", "#ffbe26"], [p1, -0.14, 0.10, "#2a7ba8", "#ffffff"]]
  if bsDef then list.push([p2, -0.05, 0.10, "#2a7ba8", "#ffffff"]) end
  setTray(list)
  bsMsg = bsCh[2] + " desfere " + intentNames[bsIntent] + "!"
  bsWindup = 20
  bsFlash = 0.5
  bsFlashCol = intentCol[bsIntent]
  toPhase("mRoll")
end

endRound = function()
  bsTurns += 1
  bsFol = min(10, bsFol + 2)
  bsDef = false
  bsHits = 1
  bsFeint = false
  bsIntent = pickIntent()
  bsMenu = "main"
  bsMsg = "Sua vez. Leia a intencao de " + bsCh[2] + "."
  toPhase("choose")
end

menuRowY = function(i)
  return -SH * 0.30 - i * min(SH, SW) * 0.052
end

bossUpdate = function(pa, pb, eu, ed2, el, er, psel)
  if bsStop > 0 then
    bsStop -= 1
    return
  end
  bsT += 1
  bsTrayT += 1
  if bsShake > 0 then bsShake = max(0, bsShake - 0.03) end
  if bsFlash > 0 then bsFlash = max(0, bsFlash - 0.05) end
  if bsSlash > 0 then bsSlash -= 1 end
  if bsShield > 0 then bsShield -= 1 end
  if bsGHurt > 0 then bsGHurt -= 1 end
  if bsMHurt > 0 then bsMHurt -= 1 end
  if bsBannerT > 0 then bsBannerT -= 1 end
  bsZoom = approach(bsZoom, 1, 0.012)
  bsGShow = approach(bsGShow, bsG, 1.1)
  bsMShow = approach(bsMShow, bsM, 1.1)
  bossFx()
  local w = SW
  local h = SH
  local u = min(w, h)
  if psel then
    bsMusic = not bsMusic
    if bsMusic then startMusic() else audio.cancelBeeps() end
  end
  if bsPhase == "intro" then
    if bsT == 1 then startMusic() end
    if bsT > 90 then toPhase("choose") end
  elsif bsPhase == "choose" then
    bossChoose(pa, pb, eu, ed2, w, h, u)
  elsif bsPhase == "pRoll" then
    if bsTrayT % 4 == 0 and bsTrayT < 54 then sfx("square volume 20 duration 30 span 60 A5") end
    if bsTrayT == 58 then sfx("square volume 40 duration 80 span 70 E5 G5") end
    if bsT >= 76 then toPhase("pHit") end
  elsif bsPhase == "pHit" then
    bossPlayerHit(w, h, u)
  elsif bsPhase == "mRoll" then
    if bsTrayT % 4 == 0 and bsTrayT < 54 then sfx("square volume 20 duration 30 span 60 D5") end
    if bsTrayT == 58 then sfx("square volume 40 duration 80 span 70 B4 D5") end
    if bsT >= 76 then toPhase("mHit") end
  elsif bsPhase == "mHit" then
    bossMadrichHit(w, h, u)
  elsif bsPhase == "win" then
    if pa or keyboard.press.ENTER then
      bossDone = true
      habBonus += 2
      lojaGanho("combate")
      map[bsTy][bsTx] = 0
      state = "game"
      anim = 0
    end
  elsif bsPhase == "lose" then
    if pa or keyboard.press.ENTER then
      startBoss(bsTx, bsTy)
    end
    if pb then
      audio.cancelBeeps()
      state = "game"
      anim = 0
    end
  end
end

bossChoose = function(pa, pb, eu, ed2, w, h, u)
  local n = 4
  if bsMenu != "main" then n = 3 end
  local sel = bsSel
  if bsMenu != "main" then sel = bsSubSel end
  if eu then
    sel = (sel + n - 1) % n
    sfx("square volume 25 duration 30 span 50 C6")
  end
  if ed2 then
    sel = (sel + 1) % n
    sfx("square volume 25 duration 30 span 50 C6")
  end
  local confirm = keyboard.press.ENTER or keyboard.press.J or pa
  local back = pb or keyboard.press.K
  if toqueNaTela and touch.press then
    for i=0 to n - 1
      if abs((touch.y - vy) - menuRowY(i)) < u * 0.026 and abs((touch.x - vx) + w * 0.22) < w * 0.26 then
        sel = i
        confirm = true
      end
    end
  end
  if bsMenu == "main" then bsSel = sel else bsSubSel = sel end
  if back and bsMenu != "main" then
    bsMenu = "main"
    back = false
    confirm = false
    sfx("square volume 25 duration 40 span 50 G5 C5")
  end
  if back and bsMenu == "main" then
    confirm = true
    sel = 3
    bsSel = 3
  end
  if not confirm then return end
  if bsMenu == "main" then
    if sel == 0 then
      doAttack("atk")
    elsif sel == 1 then
      if stage == 1 then
        bsMenu = "tech"
        bsSubSel = 0
        sfx("square volume 30 duration 40 span 50 E6")
      else
        bsMsg = "Sem a espada nao ha tecnica! (equipe com E fora da luta)"
        sfx("saw volume 30 duration 90 span 70 C3")
      end
    elsif sel == 2 then
      bsMenu = "item"
      bsSubSel = 0
      sfx("square volume 30 duration 40 span 50 E6")
    else
      doDefend(false)
    end
  elsif bsMenu == "tech" then
    if bsFol >= techCost[sel] then
      bsMenu = "main"
      if sel == 2 then
        doDefend(true)
      elsif sel == 0 then
        doAttack("tech0")
      else
        doAttack("tech1")
      end
    else
      bsMsg = "Folego insuficiente!"
      sfx("saw volume 30 duration 90 span 70 C3")
    end
  else
    if bsInv[sel] > 0 then
      bsMenu = "main"
      doItem(sel)
    else
      bsMsg = "Acabou esse item!"
      sfx("saw volume 30 duration 90 span 70 C3")
    end
  end
end

bossPlayerHit = function(w, h, u)
  local mx = w * 0.24
  local gx = -w * 0.24
  local fy = -h * 0.10 + h * 0.18
  if bsT == 1 then
    if bsDmg > 0 then
      bsM = max(0, bsM - bsDmg)
      bsDealt += bsDmg
      bsMHurt = 28
      bsShake = 1
      bsFlash = 0.6
      bsFlashCol = "#ffffff"
      bsSlash = 18
      bsSlashX = mx
      bsSlashY = fy
      addSparks(mx, fy, 24, "#ffbe26")
      addFloat(mx, fy + h * 0.12, "-" + bsDmg, "#ff6b6b", u * 0.09)
      if bsCrit then
        bsCrits += 1
        bsMsg = "CRITICO! Guer acerta " + bsDmg + " de dano!"
        bsFlashCol = "#ffbe26"
        bsFlash = 0.9
        bsShake = 1.6
        bsStop = 8
        bsZoom = 1.2
        bsZoomOn = "m"
        addFloat(0, h * 0.30, "CRITICO!", "#ffbe26", u * 0.10)
        sfx("square volume 60 duration 90 span 80 C5 E5 G5 C6")
      elsif bsFeint then
        bsMsg = bsCh[2] + " esquiva na finta! Dano reduzido: " + bsDmg
        sfx("noise volume 50 duration 90 span 60 C3")
      else
        bsMsg = "Guer acerta " + bsDmg + " de dano!"
        sfx("noise volume 70 duration 110 span 60 C3")
        sfx("saw volume 50 duration 70 span 60 C3 G2")
      end
    else
      bsMsg = bsCh[2] + " bloqueia o golpe! (0 de dano)"
      bsShield = 30
      addSparks(mx - w * 0.04, fy, 14, "#c4d0e0")
      addFloat(mx, fy + h * 0.12, "BLOQUEADO", "#c4d0e0", u * 0.06)
      sfx("square volume 55 duration 60 span 40 A6 E7")
    end
    if bsRecoil > 0 then
      bsG = max(0, bsG - bsRecoil)
      bsGHurt = 24
      addFloat(gx, fy + h * 0.12, "-" + bsRecoil + " RECUO", "#ff6b6b", u * 0.06)
      sfx("saw volume 50 duration 100 span 70 G3 D3")
    end
  end
  if bsT >= 70 then
    if bsG <= 0 then
      audio.cancelBeeps()
      toPhase("lose")
      sfx("saw volume 55 duration 200 span 80 C4 B3 A3 F3")
    elsif bsM <= 0 then
      audio.cancelBeeps()
      toPhase("win")
      sfx("square volume 55 duration 120 span 80 C5 E5 G5 C6 G5 C6")
    else
      checkPhase2()
      bsHits = 1
      if bsIntent == 3 then bsHits = 2 end
      startMadrichAttack()
    end
  end
end

bossMadrichHit = function(w, h, u)
  local gx = -w * 0.24
  local fy = -h * 0.10 + h * 0.18
  if bsT == 1 then
    sfx("noise volume 35 duration 100 span 80 F4")
    if bsDmg > 0 then
      bsG = max(0, bsG - bsDmg)
      bsGHurt = 28
      bsShake = 1
      bsFlash = 0.5
      bsFlashCol = "#ff3b3b"
      bsSlash = 18
      bsSlashX = gx
      bsSlashY = fy
      addSparks(gx, fy, 20, "#ff6b6b")
      addFloat(gx, fy + h * 0.12, "-" + bsDmg, "#ff6b6b", u * 0.09)
      if bsCrit then
        bsMsg = "CRITICO de " + bsCh[2] + "! Guer perde " + bsDmg + "!"
        bsShake = 1.6
        bsStop = 8
        bsZoom = 1.2
        bsZoomOn = "g"
        addFloat(0, h * 0.30, "CRITICO!", "#ff6b6b", u * 0.10)
        sfx("saw volume 60 duration 100 span 80 G3 E3 C3")
      else
        bsMsg = bsCh[2] + " acerta " + bsDmg + " de dano!"
        sfx("noise volume 70 duration 110 span 60 C3")
      end
    else
      bsMsg = "Guer defende o golpe! (0 de dano)"
      bsShield = 40
      addSparks(gx + w * 0.04, fy, 16, "#6fb8e0")
      addFloat(gx, fy + h * 0.12, "DEFENDIDO", "#6fb8e0", u * 0.06)
      sfx("square volume 60 duration 60 span 40 C6 G6")
    end
  end
  if bsT == 40 and bsCounter > 0 then
    bsM = max(0, bsM - bsCounter)
    bsDealt += bsCounter
    bsMHurt = 24
    bsShake = 1
    bsFlash = 0.6
    bsFlashCol = "#6fb8e0"
    bsMsg = "PARRY! Contra-ataque de " + bsCounter + " de dano!"
    addSparks(w * 0.24, fy, 20, "#ffbe26")
    addFloat(w * 0.24, fy + h * 0.12, "-" + bsCounter, "#ffbe26", u * 0.08)
    sfx("square volume 60 duration 80 span 70 E5 B5 E6")
  end
  if bsT >= 84 then
    if bsG <= 0 then
      audio.cancelBeeps()
      toPhase("lose")
      sfx("saw volume 55 duration 200 span 80 C4 B3 A3 F3")
    elsif bsM <= 0 then
      audio.cancelBeeps()
      toPhase("win")
      sfx("square volume 55 duration 120 span 80 C5 E5 G5 C6 G5 C6")
    else
      checkPhase2()
      if bsHits > 1 then
        bsHits -= 1
        startMadrichAttack()
      else
        endRound()
      end
    end
  end
end

drawDie = function(x, y, s, v, wob, body, pip)
  local sw = 1
  if wob < 1 then sw = 0.45 + 0.55 * abs(cos(wob * 7)) end
  screen.fillRect(x, y, s * sw + s * 0.1, s * 1.1, "#1b1424")
  screen.fillRect(x, y, s * sw, s, body)
  screen.fillRect(x - s * 0.28 * sw, y + s * 0.34, s * 0.3 * sw, s * 0.06, "#ffffff")
  local pts = pipTable[v - 1]
  for p in pts
    screen.fillRound(x + p[0] * s * 0.24 * sw, y + p[1] * s * 0.24, s * 0.17 * sw, s * 0.17, pip)
  end
end

drawTray = function(w, h, u)
  local dur = 56
  local k = min(1, bsTrayT / dur)
  local i = 0
  for d in bsTray
    local x = d[1] * w
    local rest = d[2] * h
    local fall = (1 - k) * (1 - k) * h * 0.55
    local bounce = abs(sin(bsTrayT * 0.3 + i * 1.7)) * (1 - k) * h * 0.14
    local y = rest + fall + bounce
    local sx = x + (1 - k) * w * 0.08 * (i % 2 * 2 - 1)
    local v = d[0]
    if bsTrayT < dur then v = ((floor(bsTrayT / 3) * 7 + i * 3) % 6) + 1 end
    local s = u * 0.14
    if bsTrayT >= dur and bsTrayT < dur + 8 then s = s * (1.25 - (bsTrayT - dur) * 0.03) end
    screen.setAlpha(0.3)
    screen.fillRect(sx, rest - s * 0.7, s * 0.8, s * 0.14, "#000000")
    screen.setAlpha(1)
    drawDie(sx, y, s, v, k, d[3], d[4])
    i += 1
  end
end

drawBar = function(x, y, bw, bh, frac, col, label, num)
  screen.fillRect(x, y, bw + bh * 0.3, bh * 1.3, "#1b1424")
  screen.fillRect(x, y, bw, bh, "#3b4559")
  local fw = bw * max(0, frac)
  screen.fillRect(x - bw / 2 + fw / 2, y, fw, bh, col)
  screen.drawText(label, x - bw / 2 + bh * 2.4, y + bh * 1.4, bh * 1.1, "#ffffff")
  screen.drawText(num, x + bw / 2 - bh * 1.8, y + bh * 1.4, bh * 1.1, "#edf0f4")
end

drawWarp = function(p)
  local w = SW
  local h = SH
  local sh = h / 10
  for i=0 to 9
    local q = max(0, min(1, (p * 1.6 - i * 0.06)))
    local wd = w * q
    local x = -w / 2 + wd / 2
    if i % 2 == 1 then x = w / 2 - wd / 2 end
    screen.fillRect(x, h / 2 - sh * (i + 0.5), wd + 2, sh + 1, "#0d0b18")
  end
  if p < 0.35 then
    screen.setAlpha((0.35 - p) * 2)
    screen.fillRect(0, 0, w, h, "#ffffff")
    screen.setAlpha(1)
  end
end

drawMenu = function(w, h, u)
  local px0 = -w * 0.22
  local pw = w * 0.5
  local py0 = menuRowY(1.5)
  local ph = u * 0.052 * 4.2
  screen.fillRect(px0, py0, pw, ph, "#0d0b18")
  screen.drawRect(px0, py0, pw, ph, "#ffbe26")
  local n = 4
  if bsMenu != "main" then n = 3 end
  local sel = bsSel
  if bsMenu != "main" then sel = bsSubSel end
  for i=0 to n - 1
    local label = mainNames[i]
    local col = "#edf0f4"
    if bsMenu == "tech" then
      label = techNames[i] + "  (" + techCost[i] + ")"
      if bsFol < techCost[i] then col = "#6b7a93" end
    elsif bsMenu == "item" then
      label = itemNames[i] + "  x" + bsInv[i]
      if bsInv[i] < 1 then col = "#6b7a93" end
    elsif i == 1 and stage != 1 then
      col = "#6b7a93"
    end
    if i == sel then
      screen.setAlpha(0.35)
      screen.fillRect(px0, menuRowY(i), pw * 0.96, u * 0.048, "#ffbe26")
      screen.setAlpha(1)
      screen.drawText(">", px0 - pw * 0.45, menuRowY(i), u * 0.04, "#ffbe26")
    end
    screen.drawText(label, px0, menuRowY(i), u * 0.038, col)
  end
  local desc = mainDesc[sel]
  if bsMenu == "tech" then desc = techDesc[sel] end
  if bsMenu == "item" then desc = itemDesc[sel] end
  local dx = w * 0.27
  screen.fillRect(dx, py0, w * 0.42, ph, "#0d0b18")
  screen.drawRect(dx, py0, w * 0.42, ph, "#6b7a93")
  screen.drawText(desc, dx, py0, u * 0.026, "#b8bfcc")
end

arenaTint = function()
  local b = camaraBiomaAtual
  if b == "penhasco" then return "#5b4a8a" end
  if b == "granito" then return "#7d8494" end
  if b == "sal" then return "#e6dcc0" end
  if b == "pedras" then return "#d9a860" end
  if b == "desfiladeiro" then return "#8c4a2f" end
  if b == "floresta" then return "#2f6a3a" end
  if b == "emaus" then return "#3a6fa8" end
  if b == "trevas" then return "#1b1030" end
  if b == "ossos" then return "#9aa0ad" end
  return ""
end

drawArena = function(w, h, u)
  local T = h / 7
  local cols = ceil(w / T) + 1
  for i=0 to cols
    local x = -w / 2 + (i + 0.5) * T
    screen.drawSprite("wall", x, h / 2 - T * 0.5, T, T)
    screen.drawSprite("wall", x, h / 2 - T * 1.5, T, T)
    for r=0 to 5
      screen.drawSprite("dirt" + ((i + r) % 2), x, h / 2 - T * (2.5 + r), T, T)
    end
  end
  local tint = arenaTint()
  if tint != "" then
    screen.setAlpha(0.38)
    screen.fillRect(0, -T, w, h - T * 2, tint)
    screen.setAlpha(1)
  end
  screen.setAlpha(0.35)
  screen.fillRect(0, h / 2 - T, w, T * 2, "#0a0828")
  screen.setAlpha(1)
  local tf = floor(t / 6) % 2
  for sgn in [-1, 1]
    screen.setAlpha(0.35)
    screen.fillRound(sgn * w * 0.36, h / 2 - T * 1.1, T * 2, T * 2, "#f87834")
    screen.setAlpha(1)
    screen.drawSprite("spark" + tf, sgn * w * 0.36, h / 2 - T * 1.1, T * 1.1, T * 1.1)
  end
  if bsPhase2 then
    screen.setAlpha(0.14 + 0.06 * sin(t / 5))
    screen.fillRect(0, 0, w, h, "#c06bff")
    screen.setAlpha(1)
  end
  local floorY = -h * 0.10
  local gx = -w * 0.24
  local mx = w * 0.24
  local lungeG = 0
  local lungeM = 0
  if bsPhase == "pHit" then lungeG = sin(min(bsT, 34) / 34 * 3.14159) * w * 0.14 end
  if bsPhase == "mHit" then lungeM = sin(min(bsT, 34) / 34 * 3.14159) * w * 0.14 end
  local slide = 0
  if bsPhase == "intro" then slide = max(0, 1 - bsT / 60) * w * 0.4 end
  local hh = min(h, w * 0.75)
  local gh = hh * 0.30
  local mh = hh * 0.40
  local zg = 1
  local zm = 1
  if bsZoomOn == "g" then zg = bsZoom end
  if bsZoomOn == "m" then zm = bsZoom end
  screen.setAlpha(0.35)
  screen.fillRound(gx, floorY + h * 0.005, gh * 0.8, gh * 0.12, "#000000")
  screen.fillRound(mx + slide, floorY + h * 0.005, mh * 0.8, mh * 0.12, "#000000")
  screen.setAlpha(1)
  local gprefix = "guer2_right_0"
  local gw = gh * 45 / 67
  if stage == 1 then
    gprefix = "guer3_right_0"
    gw = gh * 57 / 64
  end
  if lungeG > 2 then
    screen.setAlpha(0.22)
    screen.drawSprite(gprefix, gx + lungeG * 0.35, floorY + gh / 2, gw, gh)
    screen.setAlpha(0.12)
    screen.drawSprite(gprefix, gx, floorY + gh / 2, gw, gh)
    screen.setAlpha(1)
  end
  if bsGHurt == 0 or floor(bsGHurt / 3) % 2 == 0 then
    screen.drawSprite(gprefix, gx + lungeG, floorY + gh * zg / 2, gw * zg, gh * zg)
  end
  local isMadrich = true
  if bsBossSprite != null and bsBossSprite != "madrich_0" and bsBossSprite != "" then isMadrich = false end

  if isMadrich then
    local mname = "madrich_0"
    if bsPhase == "mHit" and bsT < 36 then mname = "madrich_1" end
    if bsMHurt > 0 then mname = "madrich_2" end
    local flipM = true
    if bsBossName != null then
      if bsBossName.indexOf("Kanna") >= 0 or bsBossName.indexOf("Leao") >= 0 or bsBossName.indexOf("Leão") >= 0 then flipM = false end
    end
    local mw = mh * 135 / 137
    if flipM then mw = -mw end
    if lungeM > 2 then
      screen.setAlpha(0.22)
      screen.drawSprite("madrich_1", mx + slide - lungeM * 0.35, floorY + mh / 2, mw, mh)
      screen.setAlpha(0.12)
      screen.drawSprite("madrich_1", mx + slide, floorY + mh / 2, mw, mh)
      screen.setAlpha(1)
    end
    if bsMHurt == 0 or floor(bsMHurt / 3) % 2 == 0 then
      screen.drawSprite(mname, mx + slide - lungeM, floorY + mh * zm / 2, mw * zm, mh * zm)
    end
  elsif chefeSprite(bsBossSprite) != null then
    local cs3 = chefeSprite(bsBossSprite)
    local sh3 = mh * 1.25
    local sw3 = sh3 * cs3[1] / cs3[2]
    if sw3 > w * 0.46 then
      sw3 = w * 0.46
      sh3 = sw3 * cs3[2] / cs3[1]
    end
    local pose3 = 0
    if bsPhase == "mHit" and bsT < 36 then pose3 = 1 end
    if bsMHurt > 0 then pose3 = 2 end
    local flipB = true
    local bname = bsBossName
    if bname == null then bname = "" end
    if bname.indexOf("Kanna") >= 0 or bname.indexOf("Leao") >= 0 or bname.indexOf("Leão") >= 0 then flipB = false end
    local bw = sw3 * zm
    if flipB then bw = -bw end
    if bsMHurt == 0 or floor(bsMHurt / 3) % 2 == 0 then
      screen.drawSprite(chefeQuadro(cs3, pose3), mx + slide - lungeM, floorY + sh3 * zm / 2, bw, sh3 * zm)
    end
  else
    local col = "#e8473e"
    if bsBossColor != null then col = bsBossColor end
    local bw = mh * 0.85 * zm
    local bh = mh * 1.15 * zm
    local foeX = mx + slide - lungeM
    local foeY = floorY + bh / 2
    if bsMHurt == 0 or floor(bsMHurt / 3) % 2 == 0 then
      screen.fillRound(foeX, foeY, bw, bh, col)
      screen.drawRound(foeX, foeY, bw, bh, "#edf0f4")
      local fName = "INIMIGO"
      if bsBossName != null then fName = bsBossName end
      screen.drawText(fName, foeX, foeY + bh * 0.6, u * 0.035, "#ffbe26")
      screen.drawText(bsCh[2].substring(0, 1), foeX, foeY, u * 0.08, "#ffffff")
    end
  end
  if bsShield > 0 then
    local sc = 0.8 + 0.2 * sin(bsShield / 3)
    screen.setAlpha(0.35)
    if bsPhase == "mHit" or bsPhase == "mRoll" or bsDef then
      screen.fillRound(gx + gw * 0.35, floorY + gh * 0.5, gh * 0.8 * sc, gh * 0.9 * sc, "#6fb8e0")
      screen.setAlpha(0.9)
      screen.drawRound(gx + gw * 0.35, floorY + gh * 0.5, gh * 0.8 * sc, gh * 0.9 * sc, "#ffffff")
    else
      screen.fillRound(mx - mh * 0.2, floorY + mh * 0.5, mh * 0.7 * sc, mh * 0.8 * sc, "#c4d0e0")
    end
    screen.setAlpha(1)
  end
  if bsSlash > 0 then
    screen.setLineWidth(max(1, u * 0.012 * bsSlash / 6))
    local sz = u * 0.16
    for q=0 to 2
      local o = (q - 1) * u * 0.035
      screen.drawLine(bsSlashX - sz + o, bsSlashY + sz, bsSlashX + sz + o, bsSlashY - sz, "#ffffff")
    end
    screen.setLineWidth(1)
  end
  if bsCrit and bsFlash > 0.5 and (bsPhase == "pHit" or bsPhase == "mHit") then
    screen.setLineWidth(max(1, u * 0.006))
    screen.setAlpha(0.7)
    for q=0 to 13
      local a = q * 0.45
      screen.drawLine(bsSlashX + cos(a) * u * 0.12, bsSlashY + sin(a) * u * 0.12, bsSlashX + cos(a) * u * 0.40, bsSlashY + sin(a) * u * 0.40, "#ffffff")
    end
    screen.setAlpha(1)
    screen.setLineWidth(1)
  end
  for p in bsParts
    screen.fillRect(p[0], p[1], u * 0.014, u * 0.014, p[5])
  end
  if bsTray.length > 0 and (bsPhase == "pRoll" or bsPhase == "mRoll" or bsPhase == "pHit" or bsPhase == "mHit") then
    drawTray(w, h, u)
  end
  for f in bsFloats
    screen.setAlpha(min(1, f[3] / 20))
    screen.drawText(f[2], f[0], f[1], f[5], f[4])
    screen.setAlpha(1)
  end
end

drawBossHud = function(w, h, u)
  local floorY = -h * 0.10
  local mx = w * 0.24
  local mh = min(h, w * 0.75) * 0.40
  if bsFlash > 0 then
    screen.setAlpha(bsFlash * 0.7)
    screen.fillRect(0, 0, w, h, bsFlashCol)
    screen.setAlpha(1)
  end
  local top = h / 2 - u * 0.07
  drawBar(-w * 0.26, top, w * 0.38, u * 0.035, bsGShow / 100, "#45822e", "GUER", floor(bsGShow) + "/100")
  drawBar(w * 0.26, top, w * 0.38, u * 0.035, bsMShow / bsMMax, "#c0392b", bsCh[1], floor(bsMShow) + "/" + bsMMax)
  drawBar(-w * 0.26, top - u * 0.085, w * 0.38, u * 0.022, bsFol / 10, "#2a7ba8", "FOLEGO", floor(bsFol) + "/10")
  if bsPhase == "choose" or bsPhase == "intro" then
    local pulse = 0.75 + 0.25 * sin(t / 5)
    screen.setAlpha(pulse)
    screen.fillRect(mx, floorY + mh + u * 0.06, w * 0.36, u * 0.075, "#0d0b18")
    screen.drawRect(mx, floorY + mh + u * 0.06, w * 0.36, u * 0.075, intentCol[bsIntent])
    screen.drawText("! " + intentNames[bsIntent], mx, floorY + mh + u * 0.072, u * 0.036, intentCol[bsIntent])
    screen.drawText(intentDesc[bsIntent], mx, floorY + mh + u * 0.045, u * 0.02, "#b8bfcc")
    screen.setAlpha(1)
  end
  // Telegraph visual (linha + windup)
  if bsTelegraph > 0 or bsWindup > 0 then
    local col = intentCol[bsIntent]
    screen.setAlpha(0.6)
    screen.drawLine(mx, floorY + mh * 0.5, gx, floorY + gh * 0.5, col)
    screen.setAlpha(1)
    if bsWindup > 0 then
      screen.setAlpha(bsWindup / 20)
      screen.fillRect(mx, floorY + mh * 0.3, u * 0.15, u * 0.15, col)
      screen.setAlpha(1)
      bsWindup -= 1
    end
    if bsTelegraph > 0 then bsTelegraph -= 1 end
  end
  if bsBannerT > 0 then
    local k = bsBannerT / 56
    local slideX = 0
    if k > 0.85 then slideX = (k - 0.85) / 0.15 * w end
    screen.setAlpha(min(1, k * 3))
    screen.fillRect(slideX, h * 0.26, w, u * 0.10, "#0d0b18")
    screen.fillRect(slideX, h * 0.26 + u * 0.05, w, u * 0.012, bsBannerCol)
    screen.fillRect(slideX, h * 0.26 - u * 0.05, w, u * 0.012, bsBannerCol)
    screen.drawText(bsBanner, slideX, h * 0.26, u * 0.06, bsBannerCol)
    screen.setAlpha(1)
  end
  screen.fillRect(0, -h * 0.20, w * 0.92, u * 0.10, "#0d0b18")
  screen.drawRect(0, -h * 0.20, w * 0.92, u * 0.10, "#ffbe26")
  screen.drawText(bsMsg, 0, -h * 0.20, u * 0.040, "#edf0f4")
  if bsFormula != "" and (bsPhase == "pRoll" or bsPhase == "mRoll" or bsPhase == "pHit" or bsPhase == "mHit") and bsTrayT > 58 then
    screen.drawText(bsFormula, 0, -h * 0.27, u * 0.026, "#ffbe26")
  end
  if bsPhase == "choose" then
    drawMenu(w, h, u)
  end
  if bsPhase == "win" then
    screen.fillRect(0, 0, w * 0.82, h * 0.52, "#0d0b18")
    screen.drawRect(0, 0, w * 0.82, h * 0.52, "#ffbe26")
    screen.drawText("VITORIA!", 0, h * 0.18, u * 0.11, "#ffbe26")
    local bName = "o oponente"
    if bsBossName != null and bsBossName != "" then bName = bsBossName end
    screen.drawText("Guer venceu " + bName + "!", 0, h * 0.08, u * 0.04, "#edf0f4")
    screen.drawText("Turnos: " + bsTurns + "   Dano causado: " + bsDealt + "   Criticos: " + bsCrits, 0, -h * 0.01, u * 0.032, "#b8bfcc")
    screen.drawText("+2 de Habilidade   |   A passagem esta liberada", 0, -h * 0.09, u * 0.036, "#6bff9b")
    screen.drawText("A para continuar", 0, -h * 0.18, u * 0.042, "#ffbe26")
  end
  if bsPhase == "lose" then
    screen.fillRect(0, 0, w * 0.8, h * 0.4, "#0d0b18")
    screen.drawRect(0, 0, w * 0.8, h * 0.4, "#c0392b")
    screen.drawText("DERROTA", 0, h * 0.10, u * 0.12, "#ff6b6b")
    screen.drawText(bsCh[9], 0, -h * 0.02, u * 0.04, "#edf0f4")
    screen.drawText("A tentar de novo     B sair", 0, -h * 0.12, u * 0.045, "#ffbe26")
  end
  if bsPhase == "intro" and bsT < 26 then drawWarp(1 - bsT / 26) end
end

drawBoss = function()
  local w = SW
  local h = SH
  local u = min(w, h)
  local sx = 0
  local sy = 0
  if bsShake > 0 then
    sx = (random.next() - 0.5) * u * 0.05 * bsShake
    sy = (random.next() - 0.5) * u * 0.05 * bsShake
  end
  screen.fillRect(0, 0, w, h, "#0d0b18")
  screen.setTranslation(sx, sy)
  drawArena(w, h, u)
  screen.setTranslation(0, 0)
  drawBossHud(w, h, u)
end

titleRowY = function(i)
  return -SH * 0.22 - i * SH * 0.09
end

hasSaveGame = function()
  return uiAnySlot()
end

saveGame = function()
  storage.set(uiSlotKey(uiSlot), [copyMap(), px, py, sparks, stage, bossDone, habBonus, face, 4, uiLog, uiSoul, invExportData(), [lojaOuro, lojaPrata]])
  pmMsg = "Jogo salvo no Slot " + (uiSlot + 1) + "!"
  pmMsgT = 90
end

loadGame = function()
  local s = uiSlotGet(uiSlot)
  if s == null then return end
  map = s[0]
  px = s[1]
  py = s[2]
  sparks = s[3]
  stage = s[4]
  bossDone = s[5]
  habBonus = s[6]
  face = s[7]
  if s.length >= 11 and (s[8] == 3 or s[8] == 4) then
    uiLog = s[9]
    uiSoul = s[10]
    lojaOuro = 0
    lojaPrata = 0
    if s.length >= 13 and s[8] == 4 then
      lojaOuro = s[12][0]
      lojaPrata = s[12][1]
    end
    if s.length >= 12 and s[8] == 4 then
      invImportData(s[11])
    else
      invInit()
    end
  else
    uiLog = []
    uiSoul = 0
    invInit()
  end
  ax = px
  ay = py
  anim = 0
  won = false
  hist = []
  state = "game"
  if uiInitCamEnemies != null then uiInitCamEnemies() end
end

runPauseItem = function(i)
  if i == 0 then
    state = "game"
  elsif i == 1 then
    reiniciarCamara()
    state = "game"
  elsif i == 2 then
    saveGame()
    state = "game"
  elsif i == 3 then
    saveGame()
    audio.cancelBeeps()
    state = "title"
  else
    audio.cancelBeeps()
    state = "title"
  end
end

pauseRowY = function(i)
  return SH * 0.17 - i * min(SW, SH) * 0.085
end

drawPauseMenu = function()
  local w = SW
  local h = SH
  local u = min(w, h)
  screen.setAlpha(0.6)
  screen.fillRect(0, 0, w, h, "#0d0b18")
  screen.setAlpha(1)
  screen.fillRect(0, 0, w * 0.74, h * 0.66, "#10143f")
  screen.drawRect(0, 0, w * 0.74, h * 0.66, "#ffbe26")
  screen.drawText("PAUSA", 0, h * 0.27, u * 0.08, "#ffbe26")
  for i=0 to 4
    local col = "#edf0f4"
    local lbl = pauseItems[i]
    if i == pmSel then
      col = "#ffbe26"
      screen.setAlpha(0.3)
      screen.fillRect(0, pauseRowY(i), w * 0.66, u * 0.07, "#ffbe26")
      screen.setAlpha(1)
      lbl = "> " + lbl
    end
    screen.drawText(lbl, 0, pauseRowY(i), u * 0.05, col)
  end
end

// ===== MODO DE ENTRADA: TOQUE x GAMEPAD =====
gpBtn = function(i)
  if i == 0 then return gamepad.A end
  if i == 1 then return gamepad.B end
  if i == 2 then return gamepad.X end
  if i == 3 then return gamepad.Y end
  if i == 4 then return gamepad.LB end
  if i == 5 then return gamepad.RB end
  if i == 6 then return gamepad.MENU end
  return gamepad.VIEW
end

toggleMode = function()
  if inputMode == "touch" then
    inputMode = "pad"
    modeMsg = "GAMEPAD ATIVO - toque desativado"
  else
    inputMode = "touch"
    modeMsg = "TOQUE ATIVO"
  end
  modeMsgT = 120
  storage.set("jornada_mode", inputMode)
  sfx("square volume 30 duration 60 span 60 C6 G6")
end

drawModeBtn = function()
  local col = "#2a7ba8"
  local lbl = "MODO: TOQUE"
  if inputMode == "pad" then
    col = "#45822e"
    lbl = "MODO: GAMEPAD"
  end
  screen.setAlpha(0.8)
  screen.fillRect(modeX, modeY, modeW, modeH, col)
  screen.setAlpha(1)
  screen.drawRect(modeX, modeY, modeW, modeH, "#ffffff")
  screen.drawText(lbl, modeX, modeY, cs * 0.34, "#ffffff")
  if modeMsgT > 0 then
    screen.drawText(modeMsg, 0, modeY + cs * 1.1, cs * 0.45, "#ffbe26")
  end
end

// ===== QUADRO DO JOGO + AREAS DE CONTROLE SEPARADAS =====
draw = function()
  computeLayout()
  screen.fillRect(0, 0, screen.width, screen.height, "#0d0b18")
  screen.setTranslation(vx, vy)
  drawGame()
  screen.setTranslation(0, 0)
  drawFrame()
  drawControls()
end

drawFrame = function()
  local W = screen.width
  local H = screen.height
  local x0 = vx - SW / 2
  local x1 = vx + SW / 2
  local y0 = vy - SH / 2
  local y1 = vy + SH / 2
  screen.fillRect((x0 - W / 2) / 2, 0, x0 + W / 2, H, "#0d0b18")
  screen.fillRect((x1 + W / 2) / 2, 0, W / 2 - x1, H, "#0d0b18")
  screen.fillRect(vx, (y1 + H / 2) / 2, SW, H / 2 - y1, "#0d0b18")
  screen.fillRect(vx, (y0 - H / 2) / 2, SW, y0 + H / 2, "#0d0b18")
  screen.drawRect(vx, vy, SW + 2, SH + 2, "#ffbe26")
end

// ===== OPCOES: controle, volume, altura, som =====
titleList = function()
  local items = ["NOVO JOGO"]
  if hasSaveGame() then items.push("CONTINUAR") end
  items.push("OPCOES")
  return items
end

tuneBeep = function(s)
  local toks = s.split(" ")
  local out = ""
  local prev = ""
  for tk in toks
    local r = tk
    if prev == "volume" then
      r = "" + floor(tk * optVol / 10)
    elsif tk.length >= 2 and optAlt != 0 then
      local n0 = tk.substring(0, 1)
      if n0 == "A" or n0 == "B" or n0 == "C" or n0 == "D" or n0 == "E" or n0 == "F" or n0 == "G" then
        local nv = tk.substring(tk.length - 1, tk.length) * 1
        if nv > 0 then
          local o = nv + optAlt
          if o < 1 then o = 1 end
          if o > 8 then o = 8 end
          r = tk.substring(0, tk.length - 1) + o
        end
      end
    end
    out = out + r + " "
    prev = tk
  end
  return out
end

saveOpts = function()
  storage.set("jornada_opts", [optVol, optAlt, optMute])
end

optRowY = function(i)
  return SH * 0.17 - i * min(SW, SH) * 0.105
end

optAdjust = function(row, dir)
  if row == 0 then
    sfx("square volume 20 duration 40 span 40 C4")
  elsif row == 1 then
    optVol = max(0, min(10, optVol + dir))
    saveOpts()
    bgmStateKey = ""
    sfx("square volume 60 duration 70 span 60 C5 G5")
  elsif row == 2 then
    optAlt = max(-1, min(1, optAlt + dir))
    saveOpts()
    bgmStateKey = ""
    sfx("square volume 60 duration 70 span 60 C5 G5")
  elsif row == 3 then
    optMute = not optMute
    saveOpts()
    bgmStateKey = ""
    if optMute then
      audio.cancelBeeps()
    else
      sfx("square volume 60 duration 70 span 60 C5 G5")
    end
  end
end

optionsUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if eu then
    optSel = (optSel + 4) % 5
    uiSnd(0)
  end
  if ed2 then
    optSel = (optSel + 1) % 5
    uiSnd(0)
  end
  local dir = 0
  if el then dir = -1 end
  if er then dir = 1 end
  local go = keyboard.press.ENTER or pa
  if toqueNaTela and touch.press then
    for i=0 to 4
      if abs((touch.y - vy) - optRowY(i)) < min(SW, SH) * 0.045 then
        optSel = i
        local tx = touch.x - vx
        if tx < -SW * 0.18 then
          dir = -1
        elsif tx > SW * 0.18 then
          dir = 1
        else
          go = true
        end
      end
    end
  end
  if keyboard.press.ESCAPE or pb or pst then
    state = "title"
    return
  end
  if optSel == 4 then
    if go then state = "title" end
    return
  end
  if dir != 0 or go then optAdjust(optSel, dir) end
end

drawOptions = function()
  local w = SW
  local h = SH
  local u = min(w, h)
  screen.fillRect(0, 0, w, h, "#10143f")
  screen.drawText("OPCOES", 0, h * 0.36, u * 0.09, "#ffbe26")
  local names = ["CONTROLE", "VOLUME", "ALTURA", "SOM", "VOLTAR"]
  local vals = ["", "", "", "", ""]
  vals[0] = "GAMEPAD"
  vals[1] = "- " + optVol + "/10 +"
  local al = "NORMAL"
  if optAlt < 0 then al = "GRAVE" end
  if optAlt > 0 then al = "AGUDO" end
  vals[2] = "- " + al + " +"
  vals[3] = "LIGADO"
  if optMute then vals[3] = "SEM SOM" end
  for i=0 to 4
    local col = "#edf0f4"
    if i == optSel then
      col = "#ffbe26"
      screen.setAlpha(0.3)
      screen.fillRect(0, optRowY(i), w * 0.9, u * 0.09, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawText(names[i], -w * 0.22, optRowY(i), u * 0.045, col)
    if i < 4 then screen.drawText(vals[i], w * 0.22, optRowY(i), u * 0.045, col) end
  end
  screen.drawText("Direcional: escolher e ajustar   A: confirmar   B: voltar", 0, -h * 0.40, u * 0.026, "#b8bfcc")
end

// ============================================================
// B1 - KIT DE UI (prefixo ui). Tudo desenhado DENTRO do quadro (SW/SH, origem no centro, y para cima).
// ============================================================

// ===== PARTE 1/3: base (som, medidas, painel, texto) =====
uiU = function()
  return min(SW, SH)
end

uiSnd = function(k)
  if k == 0 then
    sfx("square volume 25 duration 40 span 60 C5")
  elsif k == 1 then
    sfx("square volume 35 duration 70 span 60 C5 G5")
  elsif k == 2 then
    sfx("square volume 30 duration 60 span 60 G4 C4")
  else
    sfx("square volume 30 duration 90 span 60 C3 C3")
  end
end

uiDim = function(a)
  screen.setAlpha(a)
  screen.fillRect(0, 0, SW, SH, "#0d0b18")
  screen.setAlpha(1)
end

uiPanel = function(cx, cy, pw, ph, title)
  screen.fillRect(cx, cy, pw, ph, "#10143f")
  screen.drawRect(cx, cy, pw, ph, "#ffbe26")
  screen.drawRect(cx, cy, pw - 6, ph - 6, "#3b4559")
  if title != "" then
    screen.drawText(title, cx, cy + ph / 2 - uiU() * 0.07, uiU() * 0.065, "#ffbe26")
  end
end

uiSprW = function(nm, hh)
  if nm.startsWith("guer2_") then return hh * 45 / 67 end
  if nm.startsWith("guer3_") then return hh * 57 / 67 end
  if nm.startsWith("madrich") then return hh * 135 / 137 end
  return hh
end

uiSpr = function(nm, x, y, hh)
  screen.drawSprite(nm, x, y, uiSprW(nm, hh), hh)
end

// quebra de linha por estimativa (uiCW = largura media do caractere / tamanho; ajustavel)
uiWrap = function(txt, size, maxw)
  local lines = []
  local cur = ""
  local words = txt.split(" ")
  for wd in words
    local cand = wd
    if cur != "" then cand = cur + " " + wd end
    if cand.length * size * uiCW > maxw and cur != "" then
      lines.push(cur)
      cur = wd
    else
      cur = cand
    end
  end
  if cur != "" then lines.push(cur) end
  return lines
end

// desenha texto centralizado com quebra; devolve o y logo abaixo do bloco
uiText = function(txt, cx, ytop, maxw, size, col)
  local lines = uiWrap(txt, size, maxw)
  if lines.length == 0 then return ytop end
  local lh = size * 1.35
  for i=0 to lines.length - 1
    screen.drawText(lines[i], cx, ytop - (i + 0.5) * lh, size, col)
  end
  return ytop - lines.length * lh
end

// ===== PARTE 2/3: menu com cursor (linhas desativadas, rolagem, toque) =====
uiMenu = function(labels, ena, sel, first, vis, cx, ytop, mw, rh, size)
  local n = labels.length
  if n == 0 then return end
  local last = min(n - 1, first + vis - 1)
  for i=first to last
    local yy = ytop - (i - first + 0.5) * rh
    local col = "#edf0f4"
    local lbl = labels[i]
    if not ena[i] then col = "#6b7285" end
    if i == sel then
      screen.setAlpha(0.3)
      screen.fillRect(cx, yy, mw, rh * 0.9, "#ffbe26")
      screen.setAlpha(1)
      if ena[i] then col = "#ffbe26" end
      lbl = "> " + lbl
    end
    screen.drawText(lbl, cx, yy, size, col)
  end
  if first > 0 then
    screen.drawText("^", cx + mw / 2 - size, ytop - size * 0.4, size, "#ffbe26")
  end
  if last < n - 1 then
    screen.drawText("v", cx + mw / 2 - size, ytop - vis * rh + size * 0.4, size, "#ffbe26")
  end
end

// proximo indice habilitado (dir = 1 ou -1)
uiMenuNext = function(sel, n, ena, dir)
  local s = sel
  for k=1 to n
    s = (s + dir + n) % n
    if ena[s] then return s end
  end
  return sel
end

uiMenuScroll = function(sel, first, vis, n)
  local f = first
  if sel < f then f = sel end
  if sel > f + vis - 1 then f = sel - vis + 1 end
  f = max(0, min(f, max(0, n - vis)))
  return f
end

// devolve o indice tocado ou -1 (so em modo toque)
uiMenuHit = function(n, first, vis, cx, ytop, mw, rh)
  if not toqueNaTela then return -1 end
  if not touch.press then return -1 end
  if n == 0 then return -1 end
  local tx = touch.x - vx
  local ty = touch.y - vy
  local last = min(n - 1, first + vis - 1)
  for i=first to last
    local yy = ytop - (i - first + 0.5) * rh
    if abs(ty - yy) < rh / 2 and abs(tx - cx) < mw / 2 then return i end
  end
  return -1
end

// ===== PARTE 3/3: paginas "i / N" e confirmacao Sim/Nao =====
uiPagesDraw = function(n)
  local u = uiU()
  screen.drawText("<", -SW * 0.30, -SH * 0.37, u * 0.07, "#ffbe26")
  screen.drawText(">", SW * 0.30, -SH * 0.37, u * 0.07, "#ffbe26")
  screen.drawText((uiPg + 1) + " / " + n, 0, -SH * 0.37, u * 0.05, "#edf0f4")
  screen.drawText("VOLTAR", 0, -SH * 0.44, u * 0.045, "#b8bfcc")
end

// toque nas paginas: 0 nada, -1 anterior, 1 proxima, 2 voltar
uiPagesHit = function()
  if not toqueNaTela then return 0 end
  if not touch.press then return 0 end
  local tx = touch.x - vx
  local ty = touch.y - vy
  if ty < -SH * 0.41 then return 2 end
  if ty < -SH * 0.32 then
    if tx < -SW * 0.12 then return -1 end
    if tx > SW * 0.12 then return 1 end
  end
  return 0
end

uiConfirmOpen = function(msg)
  uiCf = true
  uiCfMsg = msg
  uiCfSel = 1
  uiSnd(0)
end

// devolve 0 (aguardando), 1 (SIM) ou 2 (NAO)
uiConfirmUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local u = uiU()
  if el or er or eu or ed2 then
    uiCfSel = 1 - uiCfSel
    uiSnd(0)
  end
  local pick = -1
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + u * 0.2) < u * 0.07 then
      if abs(tx + SW * 0.2) < SW * 0.15 then pick = 0 end
      if abs(tx - SW * 0.2) < SW * 0.15 then pick = 1 end
    end
  end
  if pick >= 0 then uiCfSel = pick end
  if pick >= 0 or pa or keyboard.press.ENTER then
    uiCf = false
    if uiCfSel == 0 then
      uiSnd(1)
      return 1
    end
    uiSnd(2)
    return 2
  end
  if pb or pst or keyboard.press.ESCAPE then
    uiCf = false
    uiSnd(2)
    return 2
  end
  return 0
end

uiConfirmDraw = function()
  if not uiCf then return end
  local u = uiU()
  uiDim(0.6)
  uiPanel(0, 0, SW * 0.86, u * 0.62, "CONFIRMAR")
  uiText(uiCfMsg, 0, u * 0.17, SW * 0.76, u * 0.045, "#edf0f4")
  local names = ["SIM", "NAO"]
  for i=0 to 1
    local bx = -SW * 0.2 + i * SW * 0.4
    local col = "#edf0f4"
    if i == uiCfSel then
      screen.setAlpha(0.35)
      screen.fillRect(bx, -u * 0.2, SW * 0.3, u * 0.1, "#ffbe26")
      screen.setAlpha(1)
      col = "#ffbe26"
    end
    screen.drawRect(bx, -u * 0.2, SW * 0.3, u * 0.1, col)
    screen.drawText(names[i], bx, -u * 0.2, u * 0.055, col)
  end
end

// ============================================================
// B1 - TELAS 3 (Slots), 4 (Como jogar), 17 (Pausa), 20 (Controles), 21 (Creditos), 23 (Confirmacao)
// Saves: "jornada_slot1..3". Formato esquema 2 = [mapa, px, py, sparks, stage, bossDone, habBonus, face, 2]
// ============================================================

// ===== PARTE 1/4: init, saves em slots, migracao =====
uiInit = function()
  uiCW = 0.58
  uiCf = false
  uiCfMsg = ""
  uiCfSel = 1
  uiPg = 0
  uiBackSt = "pause"
  uiSlot = 0
  uiSlMode = 0
  uiSlSel = 0
  uiSlPend = 0
  uiPmSel = 0
  uiPmFirst = 0
  uiPmAct = 0
  uiPmLabels = ["CONTINUAR", "REINICIAR CAMARA", "SALVAR E CONTINUAR", "SALVAR E SAIR", "CONTROLES", "COMO JOGAR", "CREDITOS", "MOCHILA (Grade 6x6)", "TENDA", "MAPA (em breve)", "SAIR"]
  uiPmEna = [true, true, true, true, true, true, true, true, true, false, true]
  uiMigrate()
  uiB2Init()
  uiB3aInit()
  uiB3bInit()
end

uiSlotKey = function(i)
  return "jornada_slot" + (i + 1)
end

uiSlotGet = function(i)
  local s = storage.get(uiSlotKey(i))
  if s == null then return null end
  if s == 0 then return null end
  return s
end

uiAnySlot = function()
  for i=0 to 2
    if uiSlotGet(i) != null then return true end
  end
  return false
end

// copia "jornada_save" (antigo) para o slot 1 se o slot 1 estiver vazio. NUNCA apaga a chave antiga.
uiMigrate = function()
  local old = storage.get("jornada_save")
  if old == null then return end
  if old == 0 then return end
  if old.length < 8 then return end
  if uiSlotGet(0) != null then return end
  local nw = []
  for i=0 to 7
    nw.push(old[i])
  end
  nw.push(2)
  storage.set(uiSlotKey(0), nw)
end

// resumo real do slot: lista de 2 linhas
uiSlotSummary = function(i)
  local s = uiSlotGet(i)
  if s == null then return ["VAZIO", ""] end
  local st = "Sem armas"
  if s[4] == 1 then st = "Com espada" end
  local bd = "Madrich: pendente"
  if s[5] then bd = "Madrich: derrotado" end
  return [st + "  Centelhas " + s[3] + "/3", bd]
end

uiSlotNew = function(i)
  uiSlot = i
  loadLevel()
  stage = 0
  habBonus = 0
  lojaOuro = 0
  lojaPrata = 0
  lojaLiberada = false
  invInit()
  state = "game"
  if uiInitCamEnemies != null then uiInitCamEnemies() end
  audio.cancelBeeps()
end

// ===== PARTE 2/4: tela 3 - Slots =====
uiSlotsOpen = function(mode)
  state = "slots"
  uiSlMode = mode
  uiSlSel = 0
  if mode == 0 then
    local found = false
    for i=0 to 2
      if not found and uiSlotGet(i) != null then
        uiSlSel = i
        found = true
      end
    end
  end
  uiSnd(1)
end

uiSlY = function(i)
  return SH * 0.30 - (i + 0.5) * uiU() * 0.2
end

uiSlotsUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local u = uiU()
  if uiCf then
    local r = uiConfirmUpdate(eu, ed2, el, er, pa, pb, pst)
    if r == 1 then uiSlotNew(uiSlPend) end
    return
  end
  if eu then
    uiSlSel = (uiSlSel + 3) % 4
    uiSnd(0)
  end
  if ed2 then
    uiSlSel = (uiSlSel + 1) % 4
    uiSnd(0)
  end
  local go = keyboard.press.ENTER or pa
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    for i=0 to 2
      if abs(ty - uiSlY(i)) < u * 0.1 and abs(tx) < SW * 0.43 then
        uiSlSel = i
        go = true
      end
    end
    if abs(ty + SH * 0.38) < u * 0.06 and abs(tx) < SW * 0.3 then
      uiSlSel = 3
      go = true
    end
  end
  if pb or pst or keyboard.press.ESCAPE then
    uiSnd(2)
    state = "title"
    return
  end
  if not go then return end
  if uiSlSel == 3 then
    uiSnd(2)
    state = "title"
  elsif uiSlMode == 0 then
    if uiSlotGet(uiSlSel) != null then
      uiSlot = uiSlSel
      uiSnd(1)
      loadGame()
    else
      uiSnd(3)
    end
  else
    if uiSlotGet(uiSlSel) != null then
      uiSlPend = uiSlSel
      uiConfirmOpen("Comecar nova jornada no Slot " + (uiSlSel + 1) + "? O save atual sera sobrescrito quando voce salvar.")
    else
      uiSnd(1)
      uiSlotNew(uiSlSel)
    end
  end
end

uiSlotsDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  local ttl = "ESCOLHA O SLOT"
  if uiSlMode == 0 then ttl = "CONTINUAR JORNADA" end
  screen.drawText(ttl, 0, SH * 0.42, u * 0.06, "#ffbe26")
  for i=0 to 2
    local yy = uiSlY(i)
    local sm = uiSlotSummary(i)
    local col = "#edf0f4"
    if i == uiSlSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(0, yy, SW * 0.86, u * 0.18, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(0, yy, SW * 0.86, u * 0.18, col)
    screen.drawText("SLOT " + (i + 1), 0, yy + u * 0.055, u * 0.05, col)
    screen.drawText(sm[0], 0, yy - u * 0.005, u * 0.04, "#edf0f4")
    if sm[1] != "" then screen.drawText(sm[1], 0, yy - u * 0.06, u * 0.036, "#b8bfcc") end
  end
  local bc = "#edf0f4"
  if uiSlSel == 3 then
    bc = "#ffbe26"
    screen.setAlpha(0.25)
    screen.fillRect(0, -SH * 0.38, SW * 0.5, u * 0.1, "#ffbe26")
    screen.setAlpha(1)
  end
  screen.drawText("VOLTAR", 0, -SH * 0.38, u * 0.05, bc)
  screen.drawText("Direcional: escolher   A: confirmar   B: voltar", 0, -SH * 0.46, u * 0.03, "#b8bfcc")
  uiConfirmDraw()
end

// ===== PARTE 3/4: telas 4 (Como jogar), 20 (Controles), 21 (Creditos) =====
uiHpA = ["guer2_down_0", "spark0", "door", "block", "madrich_0"]
uiHpB = ["guer3_down_0", "", "dooropen", "water0", ""]
uiHpT = ["GUER, O PEREGRINO", "CENTELHAS", "A PORTA", "BLOCOS E AGUA", "SR. MADRICH"]
uiHpX = ["Ande com o direcional. A equipa a espada e o escudo. L: sem armas. R: com espada.", "Colete as 3 centelhas da camara. Sao necessarias para abrir a porta.", "A porta so abre com todas as centelhas e o Sr. Madrich derrotado.", "Segure B e ande para empurrar ou puxar o bloco. Empurre um bloco na agua para fazer ponte. Y desfaz.", "Ande ate ele para lutar por turnos: ATACAR, TECNICA, ITEM ou DEFENDER. Vencer da +2 de Habilidade."]

uiCtL = ["D-PAD / SETAS / WASD", "A (teclado: E ou ENTER)", "B (segurar)", "Y (teclado: Z)", "L  e  R", "START (teclado: P)", "SELECT (teclado: R)", "T (teclado)", "ESC (teclado)", "X"]
uiCtD = ["Mover o Guer e navegar nos menus", "Equipar espada / confirmar", "Empurrar e puxar blocos. Menu: voltar", "Desfazer o ultimo movimento", "L: sem armas   R: com espada", "Abrir e fechar a pausa", "Reiniciar camara. Combate: musica", "Alternar toque e gamepad", "Voltar nos menus", "Sem funcao por enquanto"]

uiPgCount = function()
  if state == "help" then return 5 end
  if state == "ctrl" then return 2 end
  return 1
end

uiHelpDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "COMO JOGAR")
  local a = uiHpA[uiPg]
  local b = uiHpB[uiPg]
  if b == "" then
    uiSpr(a, 0, SH * 0.17, u * 0.2)
  else
    uiSpr(a, -SW * 0.18, SH * 0.17, u * 0.2)
    uiSpr(b, SW * 0.18, SH * 0.17, u * 0.2)
  end
  screen.drawText(uiHpT[uiPg], 0, SH * 0.03, u * 0.055, "#ffbe26")
  uiText(uiHpX[uiPg], 0, -SH * 0.01, SW * 0.82, u * 0.042, "#edf0f4")
  uiPagesDraw(5)
end

uiCtrlDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "CONTROLES")
  for k=0 to 4
    local i = uiPg * 5 + k
    local yy = SH * 0.33 - k * u * 0.125
    screen.drawText(uiCtL[i], 0, yy, u * 0.042, "#ffbe26")
    screen.drawText(uiCtD[i], 0, yy - u * 0.055, u * 0.036, "#edf0f4")
  end
  uiPagesDraw(2)
end

uiCredDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "CREDITOS")
  local yb = uiText("Cenario: Kenney Tiny Town 1.1 e Tiny Dungeon 1.0, kenney.nl. Licenca CC0 (dominio publico).", 0, SH * 0.36, SW * 0.82, u * 0.04, "#edf0f4")
  yb = uiText("Arte do Guer e do Sr. Madrich: gerada por IA e limpa a mao. PROVISORIO: termos de uso comercial ainda por conferir.", 0, yb - u * 0.02, SW * 0.82, u * 0.04, "#edf0f4")
  yb = uiText("Codigo e regras originais. Nenhum sprite, mapa ou som copiado de jogos de terceiros.", 0, yb - u * 0.02, SW * 0.82, u * 0.04, "#edf0f4")
  screen.drawText("Developed by Gileade HUB", 0, -SH * 0.30, u * 0.05, "#ffbe26")
  screen.drawText("VOLTAR", 0, -SH * 0.44, u * 0.045, "#b8bfcc")
end

// ===== PARTE 4/4: tela 17 (Pausa), tela 23 (confirmacao dentro da pausa), despacho =====
uiOpenSub = function(nm, from)
  state = nm
  uiBackSt = from
  uiPg = 0
  uiSnd(1)
end

uiPmTop = function()
  return SH * 0.385 - uiU() * 0.2
end

uiPauseOpen = function()
  state = "pause"
  uiPmSel = 0
  uiPmFirst = 0
  uiSnd(1)
end

uiPauseRun = function(i, confirmed)
  if i == 0 then
    state = "game"
  elsif i == 1 then
    if confirmed then
      reiniciarCamara()
      state = "game"
    else
      uiPmAct = 1
      uiConfirmOpen("Reiniciar a camara? O que nao foi salvo nesta camara se perde.")
    end
  elsif i == 2 then
    saveGame()
    state = "game"
  elsif i == 3 then
    saveGame()
    audio.cancelBeeps()
    state = "title"
  elsif i == 4 then
    uiOpenSub("ctrl", "pause")
  elsif i == 5 then
    uiOpenSub("help", "pause")
  elsif i == 6 then
    uiOpenSub("credits", "pause")
  elsif i == 7 then
    invOpen(null, "pause")
  elsif i == 8 then
    lojaAbrir("pause")
  elsif i == 10 then
    if confirmed then
      audio.cancelBeeps()
      state = "title"
    else
      uiPmAct = 10
      uiConfirmOpen("Sair sem salvar? O progresso nao salvo sera perdido.")
    end
  end
end

uiPauseUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local u = uiU()
  if uiCf then
    local r = uiConfirmUpdate(eu, ed2, el, er, pa, pb, pst)
    if r == 1 then uiPauseRun(uiPmAct, true) end
    return
  end
  local n = uiPmLabels.length
  if eu then
    uiPmSel = uiMenuNext(uiPmSel, n, uiPmEna, -1)
    uiSnd(0)
  end
  if ed2 then
    uiPmSel = uiMenuNext(uiPmSel, n, uiPmEna, 1)
    uiSnd(0)
  end
  local go = keyboard.press.ENTER or pa
  local hit = uiMenuHit(n, uiPmFirst, 7, 0, uiPmTop(), SW * 0.8, u * 0.085)
  if hit >= 0 then
    if uiPmEna[hit] then
      uiPmSel = hit
      go = true
    else
      uiSnd(3)
    end
  end
  uiPmFirst = uiMenuScroll(uiPmSel, uiPmFirst, 7, n)
  if keyboard.press.P or pst or pb or keyboard.press.ESCAPE then
    state = "game"
    return
  end
  if go then uiPauseRun(uiPmSel, false) end
end

uiPauseDraw = function()
  local u = uiU()
  uiDim(0.6)
  uiPanel(0, 0, SW * 0.92, SH * 0.94, "PAUSA")
  local st = "sem armas"
  if stage == 1 then st = "com espada" end
  local bd = "pendente"
  if bossDone then bd = "derrotado" end
  local yb = uiText("Habilidade " + (7 + habBonus) + "  Estagio: " + st, 0, SH * 0.385, SW * 0.84, u * 0.04, "#edf0f4")
  yb = uiText("Centelhas " + sparks + "/" + total + "  Madrich: " + bd, 0, yb, SW * 0.84, u * 0.04, "#edf0f4")
  uiText("Ouro " + lojaOuro + "   Prata " + lojaPrata, 0, yb, SW * 0.84, u * 0.034, "#b8bfcc")
  uiMenu(uiPmLabels, uiPmEna, uiPmSel, uiPmFirst, 7, 0, uiPmTop(), SW * 0.8, u * 0.085, u * 0.048)
  screen.drawText("A: ok   B / START: voltar", 0, -SH * 0.445, u * 0.032, "#b8bfcc")
  uiConfirmDraw()
end

// despacho das telas de pagina (help, ctrl, credits) e dos slots
uiScreenUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if state == "slots" then
    uiSlotsUpdate(eu, ed2, el, er, pa, pb, pst)
    return
  end
  local n = uiPgCount()
  local hit = uiPagesHit()
  local back = pb or pst or keyboard.press.ESCAPE or hit == 2
  local nxt = er or ed2 or hit == 1
  local prv = el or eu or hit == -1
  if pa or keyboard.press.ENTER then
    if uiPg < n - 1 then
      nxt = true
    else
      back = true
    end
  end
  if back then
    uiSnd(2)
    state = uiBackSt
    return
  end
  if nxt and uiPg < n - 1 then
    uiPg += 1
    uiSnd(0)
  elsif prv and uiPg > 0 then
    uiPg -= 1
    uiSnd(0)
  end
end

uiScreenDraw = function()
  if state == "slots" then
    uiSlotsDraw()
  elsif state == "help" then
    uiHelpDraw()
  elsif state == "ctrl" then
    uiCtrlDraw()
  elsif state == "credits" then
    uiCredDraw()
  end
end

// ============================================================
// B2 - TELAS DE NARRATIVA (telas 5, 6, 7, 8, 9, 10)
// ============================================================

// ===== PARTE 1/5: dados narrativos e log da alma (esquema 3) =====
uiB2Init = function()
  uiLog = []
  uiSoul = 0
  uiCardKey = "prologo"
  uiCardTitle = ""
  uiCardPages = []
  uiCardI = 0
  uiScId = "intro"
  uiScTitle = ""
  uiScArt = ""
  uiScText = ""
  uiScBtn = "Entrar na camara"
  uiTrSub = 0
  uiTrSel = 0
  uiTrRes = ""
  uiFogSel = 0
  uiFogRes = ""
  uiAtzStep = 0
  uiAtzDone = false
  uiDcPhase = "ready"
  uiDcD1 = 1
  uiDcD2 = 1
  uiDcSum = 2
  uiDcT = 0
  uiDcSel = 0
  uiDcEndMsg = ""
  uiDcDead = false
end

uiLogAdd = function(id, desc, honest)
  uiLog.push([id, desc, honest])
end

// Contador da Alma Oculto (Manual v1.7)
// Menor valor = alma mais leve = melhor no Tribunal.
// Padrao de recompensa (ouro+100, prata+100, pao-100, agua-100) = saldo 0.
// Honestidade no botao: -100 (leve). Mentira: +100 (pesado).
uiSoulApplyReward = function(tipo)
  // tipo "puzzle" ou "combate" -- impacto liquido 0 conforme tabela
  uiLogAdd("recompensa_" + tipo, "Recompensa padrao (" + tipo + ")", true)
  // saldo zero; so registra
end

uiSoulHonest = function(honest, motivo)
  if honest then
    uiSoul -= 100
    uiLogAdd("honest_" + motivo, motivo + " (honesto)", true)
  else
    uiSoul += 100
    uiLogAdd("mentira_" + motivo, motivo + " (mentira)", false)
  end
end

uiSoulGoldLoss = function(metade)
  // Perder ouro alivia a alma (Cap. 11 / Atzlan)
  local red = 50
  if metade then red = 80 end
  uiSoul -= red
  uiLogAdd("ouro_perdido", "Perda de ouro alivia a alma", true)
end

// banco de cartas paginadas
uiCardLoad = function(key)
  uiCardKey = key
  uiCardI = 0
  if key == "prologo" then
    uiCardTitle = "Prologo: O Sopro e a Sombra"
    uiCardPages = [
      "No principio, em Eretz, o mundo nao conhecia o peso. As historias contam que o sol nao apenas iluminava, mas abracava as colinas, e o solo retribuia o carinho com frutos que saciavam o corpo e a alma.",
      "O centro de toda essa vida era um vale chamado Ge Tzalmavet. Antes de ser o que e hoje, era o berco da fertilidade, governado por Adam. Ao seu lado, a Rainha Malkah refletia a beleza de tudo o que era puro.",
      "Mas a paz e um cristal que o orgulho nao suporta ver inteiro. Um forasteiro chegou com palavras mansas e plantou a semente de uma praga invisivel: a Chamad, que apodrece o espirito.",
      "Em meio ao avanco da sombra, os anciaos sussurram sobre a Cidade Dourada sobre a Rocha, refugio tao alto e firme que a Chamad nao consegue escalar suas muralhas."
    ]
  elsif key == "c1a" then
    uiCardTitle = "Capitulo 1 - Nisan -- Ir Hevel"
    uiCardPages = [
      "A cidade de Ir Hevel nao foi sempre uma prisao. Antes do brilho das minas, era terra de artesaos e poetas. Mas quando a primeira joia foi arrancada do solo, a cidade esqueceu o ceu.",
      "Nesta cidade de faces cinzentas vive Guer, o Estrangeiro em sua propria casa. Sem familia, cresceu entre o silencio das pedras e a sombra das muralhas.",
      "Para cruzar os portoes, Guer precisava ingressar no exercito como Chayal. Naquela manha de Nisan, prestava a prova final de esgrima contra seu mestre: o Sr. Madrich."
    ]
  elsif key == "c1b" then
    uiCardTitle = "Capitulo 1 - Nisan -- O Chamado"
    uiCardPages = [
      "Ao adormecer, Guer sonhou com um relogio de ouro nas maos de uma figura erguida sobre a rocha. O relogio de Eretz comecou a girar. O chamado de Menachem o alcancou.",
      "Rente ao muro, uma carroca de feno avancava. Quem a guiava era o velho Kohelet: -- Guer... Nao se esconda de quem ja o esperava. Esconda-se no feno!",
      "A carroca aproximou-se da saida. O rangido do portao de ferro parecia um grito. -- Pare, velho! -- ordenou um guarda, remexendo o feno com a lanca."
    ]
  elsif key == "c1c" then
    uiCardTitle = "Capitulo 1 - Nisan -- O Sacrificio"
    uiCardPages = [
      "Longe dos arqueiros, uma flecha cortou o ar e atingiu o cavalo. A carroca parou. Kohelet falou baixo: -- Minha caminhada termina aqui. Mas voce deve continuar.",
      "-- Leve este Megillah (Pergaminho). E um tributo ao Rei da Cidade Dourada. Prometa que este papiro chegara ao Trono. -- Guer guardou a missao na mochila."
    ]
  elsif key == "c1d" then
    uiCardTitle = "Transicao: O Limiar de Nisan"
    uiCardPages = [
      "A poeira de Ir Hevel ainda cobria a capa de Guer quando Nisan se despedia no horizonte. Uma carruagem dourada aproximou-se.",
      "Era Chacham: -- Rapaz! Por que caminhar como mendigo quando pode cavalgar como principe? Venha ser meu aprendiz! -- Guer olhou as trilhas a frente."
    ]
  elsif key == "madrich" then
    uiCardTitle = "O Teste de Micvham"
    uiCardPages = [
      "Sr. Madrich se aproxima no patio de armas, empunhando a espada de madeira. Seu olhar e firme e sereno.",
      "-- Guer, preste atencao! A tecnica supera a forca bruta. Defenda-se, observe os movimentos e ataque na hora certa. Mostre sua fibra!"
    ]
  else
    uiCardTitle = "Historia"
    uiCardPages = ["Guer segue sua jornada pelo deserto de Eretz, em busca da verdade."]
  end
end

// ===== PARTE 2/5: tela 5 (Cartas de Historia) =====
uiCardsOpen = function(key)
  state = "cards"
  uiCardLoad(key)
  uiSnd(1)
end

uiCardsUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local total = uiCardPages.length
  local last = uiCardI >= total - 1
  local goNext = er or ed2 or pa or keyboard.press.ENTER or keyboard.press.SPACE
  local goPrev = el or eu
  local skip = keyboard.press.ESCAPE or pb
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + SH * 0.38) < uiU() * 0.08 then
      if tx < -SW * 0.15 then skip = true end
      if tx > SW * 0.15 then goNext = true end
    end
  end
  if skip then
    uiSnd(2)
    state = "game"
    return
  end
  if goNext then
    if last then
      uiSnd(1)
      if uiCardKey == "c1c" then
        invOpen("megillah", "game")
        return
      end
      state = "game"
    else
      uiCardI += 1
      uiSnd(0)
    end
  elsif goPrev and uiCardI > 0 then
    uiCardI -= 1
    uiSnd(0)
  end
end

uiCardsDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, uiCardTitle)
  if uiCardKey != "prologo" then
    local h = u * 0.22
    screen.drawSprite("guer_retrato", 0, SH * 0.22, h * 58 / 101, h)
  end
  local ytxt = SH * 0.08
  if uiCardKey == "prologo" then ytxt = SH * 0.26 end
  uiText(uiCardPages[uiCardI], 0, ytxt, SW * 0.82, u * 0.043, "#edf0f4")
  screen.drawText((uiCardI + 1) + " / " + uiCardPages.length, 0, -SH * 0.26, u * 0.038, "#b8bfcc")
  local btnL = "Pular"
  local btnR = "Proximo"
  if uiCardI >= uiCardPages.length - 1 then btnR = "Continuar" end
  screen.drawRect(-SW * 0.26, -SH * 0.38, SW * 0.32, u * 0.09, "#3b4559")
  screen.drawText(btnL, -SW * 0.26, -SH * 0.38, u * 0.045, "#b8bfcc")
  screen.setAlpha(0.25)
  screen.fillRect(SW * 0.26, -SH * 0.38, SW * 0.32, u * 0.09, "#ffbe26")
  screen.setAlpha(1)
  screen.drawRect(SW * 0.26, -SH * 0.38, SW * 0.32, u * 0.09, "#ffbe26")
  screen.drawText(btnR, SW * 0.26, -SH * 0.38, u * 0.045, "#ffbe26")
end

// ===== PARTE 3/5: tela 6 (Cena de Camara) =====
uiSceneOpen = function(id)
  state = "scene"
  uiScId = id
  uiScBtn = "Entrar na camara"
  if id == "intro" then
    uiScTitle = "Emek Tzel -- Abertura"
    uiScArt = "adam_256"
    uiScText = "Guer e chamado a grande travessia. Adam, anciao de sabedoria, e a Rainha Malkah orientam Guer a buscar as centelhas da verdade."
  elsif id == "regras" then
    uiScTitle = "Academia de Esgrima -- Regras"
    uiScArt = "madrich_256"
    uiScText = "Sr. Madrich ensina Guer a empunhar a espada (A ou E), a empurrar blocos com o escudo (segure B) e a buscar o azeite da sabedoria."
    uiScBtn = "Entrar no treino"
  elsif id == "c1" then
    uiScTitle = "Ir Hevel -- Capitulo 1"
    uiScArt = ""
    uiScText = "Na cidade opressiva de Ir Hevel, soldados vigiam as ruas enquanto comerciantes desprezam Guer. Seis passagens abrem-se para a partida."
  elsif id == "c6" then
    uiScTitle = "Caminho de Emaus -- Capitulo 6"
    uiScArt = ""
    uiScText = "Os caminhos convergem em Emaus. Guer enfrenta a provacao sagrada de Mal'ach HaRashi para receber a espada de aco e o escudo do leao."
  elsif id == "c11" then
    uiScTitle = "Ge Tzalmavet -- Vale da Sombra"
    uiScArt = ""
    uiScText = "No espesso nevoeiro, Maktreg surge como acusador. Duas trilhas finais se desenham na nevoa: o Atalho do Leao (11A) e o Desvio do Urso (11B)."
  elsif id == "11A" then
    uiScTitle = "O Atalho do Leao -- 11A"
    uiScArt = ""
    uiScText = "O Atalho do Leao: fera de garras pesadas bloqueia a passagem direta para a Cidade Dourada. Coragem e fe sao exigidas."
  elsif id == "11B" then
    uiScTitle = "O Desvio do Urso -- 11B"
    uiScArt = ""
    uiScText = "O Desvio do Urso: combate de resistencia contra a besta. Apos a vitoria, a colheita das olivas consagrara o azeite da jornada."
  elsif id == "c12" then
    uiScTitle = "A Cidade Dourada -- Capitulo 12"
    uiScArt = ""
    uiScText = "A Cidade Dourada. O Melech abre o Livro das Obras perante o Trono."
    uiScBtn = "Apresentar-se"
  else
    uiScTitle = "Cena de Camara"
    uiScArt = ""
    uiScText = "Guer se prepara para superar os desafios da camara."
  end
  uiSnd(1)
end

uiSceneUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local go = pa or keyboard.press.ENTER or keyboard.press.SPACE
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + SH * 0.38) < uiU() * 0.08 and abs(tx) < SW * 0.35 then go = true end
  end
  if pb or keyboard.press.ESCAPE then
    uiSnd(2)
    state = "game"
    return
  end
  if go then
    uiSnd(1)
    state = "game"
  end
end

uiSceneDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, uiScTitle)
  local ytxt = SH * 0.22
  if uiScId == "intro" then
    local aw = SW * 0.42
    local ah = aw * 135 / 256
    if ah > SH * 0.30 then
      ah = SH * 0.30
      aw = ah * 256 / 135
    end
    screen.drawSprite("adam_256", -SW * 0.22, SH * 0.16, aw, ah)
    screen.drawSprite("malkah_256", SW * 0.22, SH * 0.16, aw, ah)
    ytxt = -SH * 0.07
  elsif uiScArt != "" then
    local aw = SW * 0.68
    local ah = aw * 135 / 256
    if ah > SH * 0.34 then
      ah = SH * 0.34
      aw = ah * 256 / 135
    end
    screen.drawSprite(uiScArt, 0, SH * 0.16, aw, ah)
    ytxt = -SH * 0.07
  elsif uiScId == "c1" then
    uiSpr("wall", -u * 0.18, SH * 0.18, u * 0.18)
    uiSpr("door", 0, SH * 0.18, u * 0.18)
    uiSpr("guer2_down_0", u * 0.18, SH * 0.18, u * 0.20)
    ytxt = 0
  else
    uiSpr("guer2_down_0", 0, SH * 0.18, u * 0.22)
    ytxt = 0
  end
  uiText(uiScText, 0, ytxt, SW * 0.82, u * 0.042, "#edf0f4")
  screen.setAlpha(0.25)
  screen.fillRect(0, -SH * 0.38, SW * 0.60, u * 0.10, "#ffbe26")
  screen.setAlpha(1)
  screen.drawRect(0, -SH * 0.38, SW * 0.60, u * 0.10, "#ffbe26")
  screen.drawText(uiScBtn, 0, -SH * 0.38, u * 0.046, "#ffbe26")
end

// ===== PARTE 4/5: tela 7 (Trilhas), tela 8 (Nevoa), tela 9 (Atzlan) =====
uiTrailsOpen = function()
  state = "trails"
  uiTrSub = 0
  uiTrSel = 0
  uiTrRes = ""
  uiSnd(1)
end

uiTrailsUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local n = 4
  if uiTrSub == 1 then n = 3 end
  if eu then
    uiTrSel = (uiTrSel + n - 1) % n
    uiSnd(0)
  end
  if ed2 then
    uiTrSel = (uiTrSel + 1) % n
    uiSnd(0)
  end
  local go = pa or keyboard.press.ENTER
  local u = uiU()
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    for i=0 to n - 1
      local yy = SH * 0.05 - i * u * 0.11
      if abs(ty - yy) < u * 0.05 and abs(tx) < SW * 0.42 then
        uiTrSel = i
        go = true
      end
    end
  end
  if pb or keyboard.press.ESCAPE then
    if uiTrSub == 1 then
      uiTrSub = 0
      uiTrSel = 3
      uiSnd(2)
      return
    end
    state = "game"
    uiSnd(2)
    return
  end
  if not go then return end
  if uiTrSub == 0 then
    if uiTrSel == 3 then
      uiTrSub = 1
      uiTrSel = 0
      uiSnd(1)
    else
      local rotas = ["2D", "2E", "2C"]
      uiTrRes = rotas[uiTrSel]
      uiLogAdd("c1_trilha", "Escolha da Trilha: " + uiTrRes, true)
      uiSnd(1)
      cap2Iniciar(uiTrRes)
      return
    end
  else
    if uiTrSel == 2 then
      uiTrSub = 0
      uiTrSel = 3
      uiSnd(2)
    else
      local rotas2 = ["2A", "2B"]
      uiTrRes = rotas2[uiTrSel]
      uiLogAdd("c1_trilha", "Escolha da Trilha: " + uiTrRes, true)
      uiSnd(1)
      cap2Iniciar(uiTrRes)
      return
    end
  end
end

uiTrailsDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  local ttl = "A ESCOLHA DAS TRILHAS"
  local sub = "Guer esta diante da bifurcacao de sua alma. O mes de Iyar desponta no horizonte. Escolha seu destino:"
  local opts = ["A Rota dos Mercadores (2D)", "O Caminho do Sul (2E)", "Seu proprio caminho (2C)", "Destino ao Norte (Montanhas)"]
  if uiTrSub == 1 then
    ttl = "UMA NOVA ENCRUZILHADA"
    sub = "Guer continua a marcha ate uma nova encruzilhada. Decida entre:"
    opts = ["O Caminho das Pedras Brancas (2A)", "O Vale dos Ecos (2B)", "Voltar"]
  end
  uiPanel(0, 0, SW * 0.94, SH * 0.96, ttl)
  uiText(sub, 0, SH * 0.30, SW * 0.82, u * 0.040, "#edf0f4")
  for i=0 to opts.length - 1
    local yy = SH * 0.05 - i * u * 0.11
    local col = "#edf0f4"
    if i == uiTrSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(0, yy, SW * 0.84, u * 0.09, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(0, yy, SW * 0.84, u * 0.09, col)
    screen.drawText(opts[i], 0, yy, u * 0.038, col)
  end
  screen.drawText("Direcional: escolher   A: confirmar   B: voltar", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
end

uiFogOpen = function()
  state = "fog"
  uiFogSel = 0
  uiFogRes = ""
  uiSnd(1)
end

uiFogUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if el or eu then
    uiFogSel = 0
    uiSnd(0)
  end
  if er or ed2 then
    uiFogSel = 1
    uiSnd(0)
  end
  local go = pa or keyboard.press.ENTER
  local u = uiU()
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + u * 0.05) < u * 0.08 then
      if abs(tx + SW * 0.22) < SW * 0.18 then
        uiFogSel = 0
        go = true
      end
      if abs(tx - SW * 0.22) < SW * 0.18 then
        uiFogSel = 1
        go = true
      end
    end
  end
  if pb or keyboard.press.ESCAPE then
    state = "game"
    uiSnd(2)
    return
  end
  if go then
    if uiFogSel == 0 then
      uiFogRes = "11B"
    else
      uiFogRes = "11A"
    end
    uiLogAdd("c11_fog", "Nevoa: " + uiFogRes, true)
    uiSnd(1)
    // Depois da escolha, segue para a colheita/prensa
    uiAtzlanOpen()
  end
end

uiFogDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "A NEVOA DA ESCOLHA")
  uiText("No espesso nevoeiro de Ge Tzalmavet, nada se ve alem de um passo. Duas direcoes se abrem na neblina cinzenta. Qual delas Guer seguira?", 0, SH * 0.26, SW * 0.82, u * 0.042, "#edf0f4")
  local names = ["Esquerda (11B)", "Direita (11A)"]
  local desc = ["Desvio do Urso", "Atalho do Leao"]
  for i=0 to 1
    local bx = -SW * 0.22 + i * SW * 0.44
    local col = "#edf0f4"
    if i == uiFogSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(bx, -u * 0.05, SW * 0.38, u * 0.16, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(bx, -u * 0.05, SW * 0.38, u * 0.16, col)
    screen.drawText(names[i], bx, -u * 0.02, u * 0.042, col)
    screen.drawText(desc[i], bx, -u * 0.09, u * 0.034, "#b8bfcc")
  end
  screen.drawText("Direcional / Toque: escolher caminho", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
end

uiAtzlanOpen = function()
  state = "atzlan"
  uiAtzStep = 0
  uiAtzDone = false
  uiSnd(1)
end

uiAtzlanUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local go = pa or keyboard.press.ENTER or keyboard.press.SPACE
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + SH * 0.38) < uiU() * 0.08 and abs(tx) < SW * 0.35 then go = true end
  end
  if pb or keyboard.press.ESCAPE then
    state = "game"
    uiSnd(2)
    return
  end
  if not go then return end
  if uiAtzDone then
    state = "game"
    uiSnd(1)
    return
  end
  if uiAtzStep < 2 then
    uiAtzStep += 1
    uiSnd(0)
  else
    uiAtzDone = true
    uiSoulGoldLoss(true)
    // Perde metade do ouro e recebe azeite
    if lojaOuro != null then
      lojaOuro = floor(lojaOuro / 2)
    end
    if invAddItem != null then
      invAddItem("azeite")
      invAddItem("azeite")
      invAddItem("azeite")
    end
    uiLogAdd("11B", "Prensa de Atzlan: azeite extraido", true)
    uiSnd(1)
  end
end

uiAtzlanDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "QUEST DE ATZLAN")
  local titles = ["1. COLHER AS OLIVAS", "2. A FIGUEIRA DE ATZLAN", "3. A PRENSA DE AZEITE"]
  local texts = [
    "Com o Urso vencido, o caminho se abre ate o olival de Har HaZeitim. Guer colhe as olivas, uma a uma.",
    "Guer volta ate o Sr. Atzlan, sentado sob a figueira, ao lado da prensa. -- Trouxe as olivas? A prensa e minha, o trabalho e nosso.",
    "As olivas sao prensadas e o azeite puro escorre. Como combinado, metade do ouro (-) [PROVISORIO] fica com Atzlan."
  ]
  local btns = ["Voltar a Atzlan", "Seguir para a prensa", "Pagar e receber o azeite"]
  if not uiAtzDone then
    uiSpr("spark0", 0, SH * 0.18, u * 0.18)
    screen.drawText(titles[uiAtzStep], 0, SH * 0.05, u * 0.052, "#ffbe26")
    uiText(texts[uiAtzStep], 0, -SH * 0.01, SW * 0.82, u * 0.042, "#edf0f4")
    screen.setAlpha(0.25)
    screen.fillRect(0, -SH * 0.38, SW * 0.65, u * 0.10, "#ffbe26")
    screen.setAlpha(1)
    screen.drawRect(0, -SH * 0.38, SW * 0.65, u * 0.10, "#ffbe26")
    screen.drawText(btns[uiAtzStep], 0, -SH * 0.38, u * 0.042, "#ffbe26")
  else
    uiSpr("dooropen", 0, SH * 0.18, u * 0.20)
    screen.drawText("AZEITE CONSAGRADO!", 0, SH * 0.05, u * 0.055, "#6bff9b")
    uiText("Guer recebe 3 azeites para sua jornada! Ouro pago: - (PROVISORIO). O caminho para a Cidade Dourada se aproxima.", 0, -SH * 0.02, SW * 0.82, u * 0.042, "#edf0f4")
    screen.setAlpha(0.25)
    screen.fillRect(0, -SH * 0.38, SW * 0.45, u * 0.10, "#ffbe26")
    screen.setAlpha(1)
    screen.drawRect(0, -SH * 0.38, SW * 0.45, u * 0.10, "#ffbe26")
    screen.drawText("Continuar", 0, -SH * 0.38, u * 0.048, "#ffbe26")
  end
end


// Verifica se o jogador tem Lamparina + Azeite para entrar no Cap. 11
uiTemLuzCap11 = function()
  // Procura no inventario (simples)
  local temLam = false
  local temAze = false
  if invGrid != null then
    for y = 0 to 5
      for x = 0 to 5
        local it = invGrid[y][x]
        if it != null and it != 0 then
          if it == "lamparina" or it == "lamparina_antiga" then temLam = true end
          if it == "azeite" then temAze = true end
        end
      end
    end
  end
  return temLam and temAze
end

// ===== PARTE 5/5: tela 10 (Portao de Ferro / 2D6) e despacho B2 =====
uiDiceOpen = function()
  state = "dice"
  uiDcPhase = "ready"
  uiDcD1 = 1
  uiDcD2 = 1
  uiDcSum = 2
  uiDcT = 0
  uiDcSel = 0
  uiDcEndMsg = ""
  uiDcDead = false
  uiSnd(1)
end

uiDiceUpdate = function(eu, ed2, el, er, pa, pb, pst)
  local u = uiU()
  if uiDcPhase == "ready" then
    local go = pa or keyboard.press.ENTER or keyboard.press.SPACE
    if toqueNaTela and touch.press then
      local tx = touch.x - vx
      local ty = touch.y - vy
      if abs(ty + SH * 0.36) < u * 0.08 and abs(tx) < SW * 0.35 then go = true end
    end
    if pb or keyboard.press.ESCAPE then
      state = "game"
      uiSnd(2)
      return
    end
    if go then
      uiDcPhase = "rolling"
      uiDcT = 0
      sfx("square volume 30 duration 70 span 70 E5 G5")
    end
    return
  end
  if uiDcPhase == "rolling" then
    uiDcT += 1
    if uiDcT % 4 == 0 and uiDcT < 48 then
      sfx("square volume 20 duration 30 span 60 A5")
      uiDcD1 = rnd6()
      uiDcD2 = rnd6()
    end
    if uiDcT >= 52 then
      uiDcD1 = rnd6()
      uiDcD2 = rnd6()
      uiDcSum = uiDcD1 + uiDcD2
      uiDcPhase = "result"
      uiDcSel = 0
      sfx("saw volume 40 duration 90 span 70 C4 E4 G4")
    end
    return
  end
  if uiDcPhase == "result" then
    if eu or el then
      uiDcSel = 0
      uiSnd(0)
    end
    if ed2 or er then
      uiDcSel = 1
      uiSnd(0)
    end
    local go = pa or keyboard.press.ENTER
    if toqueNaTela and touch.press then
      local tx = touch.x - vx
      local ty = touch.y - vy
      for i=0 to 1
        local yy = -SH * 0.08 - i * u * 0.14
        if abs(ty - yy) < u * 0.06 and abs(tx) < SW * 0.43 then
          uiDcSel = i
          go = true
        end
      end
    end
    if go then
      local isPar = (uiDcSum % 2 == 0)
      local honest = (uiDcSel == 0 and isPar) or (uiDcSel == 1 and not isPar)
      uiSoulHonest(honest, "Portao de Ferro")
      saveGame()
      if uiDcSel == 0 then
        uiDcEndMsg = "Kohelet e tomado por uma tosse violenta. Os guardas temem doenca e liberam a carroca. Voce passou pelo Portao de Ferro!"
        uiDcDead = false
        uiSnd(1)
      else
        uiDcEndMsg = "Um guarda remexe o feno e descobre a capa de Guer. Voce e levado as minas profundas de Ir Hevel. Fim da Jornada."
        uiDcDead = true
        uiSnd(3)
      end
      uiDcPhase = "end"
    end
    return
  end
  if uiDcPhase == "end" then
    local go = pa or keyboard.press.ENTER or keyboard.press.SPACE
    if toqueNaTela and touch.press then
      local tx = touch.x - vx
      local ty = touch.y - vy
      if abs(ty + SH * 0.38) < u * 0.08 and abs(tx) < SW * 0.35 then go = true end
    end
    if go or pb or keyboard.press.ESCAPE then
      if uiDcDead then
        loadLevel()
        state = "title"
      else
        state = "game"
      end
      uiSnd(1)
    end
  end
end

uiDiceDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "O PORTAO DE FERRO")
  local ds = u * 0.16
  local wob = 1
  if uiDcPhase == "rolling" then wob = 0.5 + 0.5 * sin(uiDcT * 0.4) end
  drawDie(-u * 0.12, SH * 0.22, ds, uiDcD1, wob, "#edf0f4", "#1b1424")
  drawDie(u * 0.12, SH * 0.22, ds, uiDcD2, wob, "#edf0f4", "#1b1424")
  if uiDcPhase == "ready" then
    uiText("O destino de Guer esta no ar ao cruzar os portoes de Ir Hevel. Lance os dados sagrados (2D6) para testar sua providencia.", 0, SH * 0.06, SW * 0.82, u * 0.042, "#edf0f4")
    screen.setAlpha(0.25)
    screen.fillRect(0, -SH * 0.36, SW * 0.60, u * 0.10, "#ffbe26")
    screen.setAlpha(1)
    screen.drawRect(0, -SH * 0.36, SW * 0.60, u * 0.10, "#ffbe26")
    screen.drawText("Lancar dados (2D6)", 0, -SH * 0.36, u * 0.046, "#ffbe26")
  elsif uiDcPhase == "rolling" then
    screen.drawText("Rolando os dados...", 0, SH * 0.05, u * 0.052, "#ffbe26")
  elsif uiDcPhase == "result" then
    local parTxt = "PAR"
    if uiDcSum % 2 != 0 then parTxt = "IMPAR" end
    screen.drawText("Resultado: " + uiDcSum + " (" + parTxt + ")", 0, SH * 0.09, u * 0.052, "#ffbe26")
    screen.drawText("Qual foi o seu desfecho verdadeiro?", 0, SH * 0.02, u * 0.038, "#edf0f4")
    local dOpts = [
      "PAR: Kohelet tosse, guardas liberam a carroca. Voce passou.",
      "IMPAR: Descoberto sob o feno. Minas de Ir Hevel. Fim da jornada."
    ]
    for i=0 to 1
      local yy = -SH * 0.08 - i * u * 0.14
      local col = "#edf0f4"
      if i == uiDcSel then
        col = "#ffbe26"
        screen.setAlpha(0.25)
        screen.fillRect(0, yy, SW * 0.86, u * 0.12, "#ffbe26")
        screen.setAlpha(1)
      end
      screen.drawRect(0, yy, SW * 0.86, u * 0.12, col)
      uiText(dOpts[i], 0, yy + u * 0.035, SW * 0.82, u * 0.034, col)
    end
    screen.drawText("Selecione o desfecho correspondente ao resultado", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
  elsif uiDcPhase == "end" then
    local head = "DESFECHO DA TRAVESSIA"
    local colH = "#6bff9b"
    if uiDcDead then
      head = "FIM DA JORNADA"
      colH = "#ff6b6b"
    end
    screen.drawText(head, 0, SH * 0.06, u * 0.052, colH)
    uiText(uiDcEndMsg, 0, -SH * 0.02, SW * 0.82, u * 0.042, "#edf0f4")
    local btnT = "Continuar"
    if uiDcDead then btnT = "Voltar ao Titulo" end
    screen.setAlpha(0.25)
    screen.fillRect(0, -SH * 0.38, SW * 0.55, u * 0.10, "#ffbe26")
    screen.setAlpha(1)
    screen.drawRect(0, -SH * 0.38, SW * 0.55, u * 0.10, "#ffbe26")
    screen.drawText(btnT, 0, -SH * 0.38, u * 0.046, "#ffbe26")
  end
end

// despacho narrativo
uiB2Update = function(eu, ed2, el, er, pa, pb, pst)
  if state == "cards" then
    uiCardsUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "scene" then
    uiSceneUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "trails" then
    uiTrailsUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "fog" then
    uiFogUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "atzlan" then
    uiAtzlanUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "dice" then
    uiDiceUpdate(eu, ed2, el, er, pa, pb, pst)
  end
end

uiB2Draw = function()
  if state == "cards" then
    uiCardsDraw()
  elsif state == "scene" then
    uiSceneDraw()
  elsif state == "trails" then
    uiTrailsDraw()
  elsif state == "fog" then
    uiFogDraw()
  elsif state == "atzlan" then
    uiAtzlanDraw()
  elsif state == "dice" then
    uiDiceDraw()
  end
end

// ===== B3a PARTE 1/4: inicializacao e Tela 11 (HUD completo da camara) =====
uiB3aInit = function()
  uiCamName = "1A - Ir Hevel (Vapor)" // PROVISORIO
  uiCamHp = 100 // PROVISORIO
  uiCamHpMax = 100 // PROVISORIO
  uiCamFuel = 80 // PROVISORIO: Luz / Tocha (0..100)
  uiCamFuelMax = 100 // PROVISORIO
  uiCamLit = true // PROVISORIO: tocha acesa
  uiCamChapter = 1 // PROVISORIO: capitulo atual (1..12)
  uiItemSel = 0
  uiItemNames = ["Pao", "Agua", "Azeite", "Fogo"]
  uiItemQty = [1, 1, 1, 2] // PROVISORIO
  uiHintMsg = ""
  uiHintT = 0
  uiResAlive = true
  uiResSel = 0
  uiResClaimWin = false
  uiResPendingExit = "2D"
  uiChDest = "2D"
  uiChFrom = "Nisan"
  uiChTo = "Iyar"
  uiChSel = 0
  uiDeadReason = ""
  uiDeadSel = 0
  uiHasCp = false // PROVISORIO: checkpoint do mes
end

uiHintSay = function(msg)
  uiHintMsg = msg
  uiHintT = 120
end

uiHudDraw = function()
  local u = uiU()
  local yTop = SH * 0.44
  screen.setAlpha(0.75)
  screen.fillRect(0, yTop, SW, SH * 0.12, "#0a0818")
  screen.setAlpha(1)
  screen.drawRect(0, yTop, SW, SH * 0.12, "#3b4559")
  local yL1 = yTop + SH * 0.032
  screen.drawText(uiCamName, -SW * 0.46 + (uiCamName.length * u * 0.016), yL1, u * 0.034, "#ffbe26")
  local spTxt = "Centelhas " + sparks + "/" + total
  screen.drawText(spTxt, SW * 0.46 - (spTxt.length * u * 0.017), yL1, u * 0.034, "#6bff9b")
  local yL2 = yTop - SH * 0.004
  local bw = SW * 0.22
  local bh = u * 0.036
  local hpFrac = max(0, min(1, uiCamHp / uiCamHpMax))
  local hx = -SW * 0.28
  screen.fillRect(hx, yL2, bw, bh, "#221118")
  screen.drawRect(hx, yL2, bw, bh, "#7a2222")
  screen.fillRect(hx - bw * (1 - hpFrac) / 2, yL2, bw * hpFrac, bh, "#c0392b")
  screen.drawText("HP " + uiCamHp, hx, yL2, u * 0.026, "#ffffff")
  local fx = -SW * 0.04
  local fuelFrac = max(0, min(1, uiCamFuel / uiCamFuelMax))
  local fCol = "#d6a21c"
  if not uiCamLit then fCol = "#455065" end
  screen.fillRect(fx, yL2, bw, bh, "#1c1810")
  screen.drawRect(fx, yL2, bw, bh, "#6a5214")
  screen.fillRect(fx - bw * (1 - fuelFrac) / 2, yL2, bw * fuelFrac, bh, fCol)
  local fTxt = "Tocha " + uiCamFuel
  if not uiCamLit then fTxt = "Apagada" end
  screen.drawText(fTxt, fx, yL2, u * 0.026, "#ffffff")
  local itX = SW * 0.20
  local itNm = uiItemNames[uiItemSel] + " x" + uiItemQty[uiItemSel]
  screen.drawText(itNm, itX, yL2, u * 0.030, "#edf0f4")
  local yL3 = yTop - SH * 0.038
  local pipGap = SW * 0.065
  local x0 = -pipGap * 5.5
  for c=1 to 12
    local pipX = x0 + (c - 1) * pipGap
    local pCol = "#3b4559"
    local tCol = "#b8bfcc"
    if c == uiCamChapter then
      pCol = "#ffbe26"
      tCol = "#10143f"
      screen.fillRect(pipX, yL3, u * 0.036, u * 0.030, pCol)
    else
      screen.drawRect(pipX, yL3, u * 0.036, u * 0.030, pCol)
    end
    screen.drawText("" + c, pipX, yL3, u * 0.022, tCol)
  end
  if uiHintT > 0 then
    uiHintT -= 1
    screen.setAlpha(0.7)
    screen.fillRect(0, -SH * 0.44, SW * 0.88, u * 0.05, "#0d0b18")
    screen.setAlpha(1)
    screen.drawText(uiHintMsg, 0, -SH * 0.44, u * 0.032, "#ffbe26")
  end
end

// ===== B3a PARTE 2/4: Tela 14 (Resultado da Camara) =====
uiResultOpen = function(alive)
  state = "result"
  uiResAlive = alive
  uiResSel = 0
  uiSnd(1)
end

uiResultAnswer = function(claimWin)
  local truth = not uiResAlive
  local honest = (claimWin == truth)
  uiSoulHonest(honest, "Combate Madrich")
  local lutaTxt = "nao venceu"
  if claimWin then lutaTxt = "venceu" end
  saveGame()
  uiSnd(1)
  state = "game"
end

uiResultUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if el or eu then
    uiResSel = 0
    uiSnd(0)
  end
  if er or ed2 then
    uiResSel = 1
    uiSnd(0)
  end
  local go = pa or keyboard.press.ENTER
  local u = uiU()
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    if abs(ty + u * 0.12) < u * 0.08 then
      if abs(tx + SW * 0.22) < SW * 0.18 then
        uiResSel = 0
        go = true
      end
      if abs(tx - SW * 0.22) < SW * 0.18 then
        uiResSel = 1
        go = true
      end
    end
  end
  if pb or keyboard.press.ESCAPE then
    uiSnd(2)
    state = "game"
    return
  end
  if go then
    if uiResSel == 0 then
      uiResultAnswer(true)
    else
      uiResultAnswer(false)
    end
  end
end

uiResultDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "CAMARA CONCLUIDA")
  uiText("As centelhas foram recolhidas e a passagem foi alcancada. Como terminou o combate contra os adversarios?", 0, SH * 0.22, SW * 0.82, u * 0.042, "#edf0f4")
  uiText("A verdade de sua jornada precede seus passos perante o Rei.", 0, SH * 0.05, SW * 0.82, u * 0.034, "#b8bfcc")
  local rNames = ["Venci", "Nao venci"]
  for i=0 to 1
    local bx = -SW * 0.22 + i * SW * 0.44
    local col = "#edf0f4"
    if i == uiResSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(bx, -u * 0.12, SW * 0.36, u * 0.14, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(bx, -u * 0.12, SW * 0.36, u * 0.14, col)
    screen.drawText(rNames[i], bx, -u * 0.12, u * 0.048, col)
  end
  screen.drawText("Direcional / Toque: escolher resposta   A: confirmar", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
end

// ===== B3a PARTE 3/4: Tela 15 (Fim de Capitulo) =====
uiChapterEndOpen = function(dest)
  state = "chapter"
  uiChDest = dest
  uiChFrom = "Nisan"
  uiChTo = "Iyar"
  uiChSel = 0
  uiSnd(1)
end

uiChapterEndUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if eu then
    uiChSel = (uiChSel + 2) % 3
    uiSnd(0)
  end
  if ed2 then
    uiChSel = (uiChSel + 1) % 3
    uiSnd(0)
  end
  local go = pa or keyboard.press.ENTER
  local u = uiU()
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    for i=0 to 2
      local yy = -SH * 0.02 - i * u * 0.12
      if abs(ty - yy) < u * 0.05 and abs(tx) < SW * 0.40 then
        uiChSel = i
        go = true
      end
    end
  end
  if pb or keyboard.press.ESCAPE then
    uiSnd(2)
    state = "game"
    return
  end
  if not go then return end
  if uiChSel == 0 then
    saveGame()
    uiSnd(1)
    uiTrailsOpen()
  elsif uiChSel == 1 then
    saveGame()
    audio.cancelBeeps()
    uiSnd(1)
    state = "title"
  else
    uiSnd(2)
    uiTrailsOpen()
  end
end

uiChapterEndDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "FIM DO MES DE " + uiChFrom)
  local msg = "Guer conclui as provacoes de " + uiChFrom + " e prepara-se para a travessia rumo a " + uiChTo + ". Deseja guardar a jornada no Slot " + (uiSlot + 1) + "?"
  uiText(msg, 0, SH * 0.24, SW * 0.82, u * 0.042, "#edf0f4")
  local chOpts = [
    "Salvar e continuar",
    "Salvar e sair",
    "Continuar sem salvar"
  ]
  for i=0 to 2
    local yy = -SH * 0.02 - i * u * 0.12
    local col = "#edf0f4"
    if i == uiChSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(0, yy, SW * 0.80, u * 0.10, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(0, yy, SW * 0.80, u * 0.10, col)
    screen.drawText(chOpts[i], 0, yy, u * 0.042, col)
  end
  screen.drawText("Direcional / Toque: escolher   A: confirmar", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
end

// ===== B3a PARTE 4/4: Tela 16 (Morte) e despacho =====
uiDeadOpen = function(motivo)
  state = "dead"
  uiDeadReason = motivo
  uiDeadSel = 0
  uiSnd(3)
end

uiDeadRun = function(idx, confirmed)
  if idx == 0 then
    reiniciarCamara()
    uiCamHp = uiCamHpMax
    state = "game"
    uiSnd(1)
  elsif idx == 1 then
    undo()
    state = "game"
    uiSnd(1)
  elsif idx == 2 then
    reiniciarCamara()
    uiCamHp = uiCamHpMax
    state = "game"
    uiSnd(1)
  elsif idx == 3 then
    if confirmed then
      loadLevel()
      uiSlotNew(uiSlot)
    else
      uiConfirmOpen("Recomecar uma nova jornada? O progresso anterior deste slot sera reiniciado.")
    end
  end
end

uiDeadUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if uiCf then
    local r = uiConfirmUpdate(eu, ed2, el, er, pa, pb, pst)
    if r == 1 then uiDeadRun(3, true) end
    return
  end
  if eu then
    uiDeadSel = (uiDeadSel + 3) % 4
    uiSnd(0)
  end
  if ed2 then
    uiDeadSel = (uiDeadSel + 1) % 4
    uiSnd(0)
  end
  local go = pa or keyboard.press.ENTER
  local u = uiU()
  if toqueNaTela and touch.press then
    local tx = touch.x - vx
    local ty = touch.y - vy
    for i=0 to 3
      local yy = -SH * 0.02 - i * u * 0.105
      if abs(ty - yy) < u * 0.05 and abs(tx) < SW * 0.40 then
        uiDeadSel = i
        go = true
      end
    end
  end
  if keyboard.press.R or pst then
    uiDeadRun(0, false)
    return
  end
  if keyboard.press.Z then
    uiDeadRun(1, false)
    return
  end
  if go then
    uiDeadRun(uiDeadSel, false)
  end
end

uiDeadDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#10143f")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "SUA JORNADA SE ENCERRA AQUI")
  local rTxt = uiDeadReason
  if rTxt == "" then rTxt = "Guer sucumbiu aos perigos do caminho. O peregrino precisa de forca e prudencia." end
  uiText(rTxt, 0, SH * 0.24, SW * 0.82, u * 0.040, "#ff6b6b")
  local cpTxt = "Voltar ao inicio"
  if uiHasCp then cpTxt = "Voltar ao inicio do mes" end
  local dOpts = [
    "Tentar de novo (R)",
    "Desfazer (Z)",
    cpTxt,
    "Nova jornada"
  ]
  for i=0 to 3
    local yy = -SH * 0.02 - i * u * 0.105
    local col = "#edf0f4"
    if i == uiDeadSel then
      col = "#ffbe26"
      screen.setAlpha(0.25)
      screen.fillRect(0, yy, SW * 0.80, u * 0.09, "#ffbe26")
      screen.setAlpha(1)
    end
    screen.drawRect(0, yy, SW * 0.80, u * 0.09, col)
    screen.drawText(dOpts[i], 0, yy, u * 0.038, col)
  end
  screen.drawText("Direcional / Toque: escolher   A: confirmar", 0, -SH * 0.44, u * 0.030, "#b8bfcc")
  uiConfirmDraw()
end

uiB3aUpdate = function(eu, ed2, el, er, pa, pb, pst)
  if state == "result" then
    uiResultUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "chapter" then
    uiChapterEndUpdate(eu, ed2, el, er, pa, pb, pst)
  elsif state == "dead" then
    uiDeadUpdate(eu, ed2, el, er, pa, pb, pst)
  end
end

uiB3aDraw = function()
  if state == "result" then
    uiResultDraw()
  elsif state == "chapter" then
    uiChapterEndDraw()
  elsif state == "dead" then
    uiDeadDraw()
  end
end

// ===== B3b PARTE 1/3: inimigos da camara e uso de itens =====
uiB3bInit = function()
  uiRollWho = ""
  uiRollD1 = 1
  uiRollD2 = 1
  uiRollED = 1
  uiRollA = 0
  uiRollD = 0
  uiRollDm = 0
  uiRollCrit = false
  uiRollT = 0
  uiCombatMsg = ""
  uiEnemies = []
  uiInitCamEnemies()
end

camaraGuarda = true

uiInitCamEnemies = function()
  uiEnemies = []
  if not bossDone and camaraGuarda then
    uiEnemies.push([8, 9, 30, 30, 4, "Guarda", 0]) // PROVISORIO: camara de teste
  end
  if inimCarregar != null then inimCarregar() end
end

uiEnemyAt = function(ex, ey)
  for i=0 to uiEnemies.length - 1
    local e = uiEnemies[i]
    if e[0] == ex and e[1] == ey and e[2] > 0 then return i end
  end
  return -1
end

uiHasLivingEnemies = function()
  for e in uiEnemies
    if e[2] > 0 and not (e.length > 10 and e[10]) then return true end
  end
  return false
end

uiUseItem = function()
  local k = uiItemSel
  if uiItemQty[k] <= 0 then
    uiSnd(3)
    return
  end
  if k == 0 then
    if uiCamHp >= uiCamHpMax then
      uiSnd(3)
      return
    end
    uiItemQty[0] -= 1
    uiCamHp = min(uiCamHpMax, uiCamHp + 30) // PROVISORIO
    uiSnd(1)
    uiHintSay("Pao consumido: +30 HP (HP " + uiCamHp + ")")
  elsif k == 1 then
    if uiCamHp >= uiCamHpMax then
      uiSnd(3)
      return
    end
    uiItemQty[1] -= 1
    uiCamHp = min(uiCamHpMax, uiCamHp + 20) // PROVISORIO
    uiSnd(1)
    uiHintSay("Agua consumida: +20 HP (HP " + uiCamHp + ")")
  elsif k == 2 then
    if uiCamFuel >= uiCamFuelMax then
      uiSnd(3)
      return
    end
    uiItemQty[2] -= 1
    uiCamFuel = min(uiCamFuelMax, uiCamFuel + 50)
    uiSnd(1)
    uiHintSay("Azeite adicionado a tocha (+50)")
  elsif k == 3 then
    if uiCamLit or uiCamFuel <= 0 then
      uiSnd(3)
      return
    end
    uiItemQty[3] -= 1
    uiCamLit = true
    uiSnd(1)
    uiHintSay("Tocha acesa novamente!")
  end
end

uiCycleItem = function(dir)
  uiItemSel = (uiItemSel + dir + 4) % 4
  uiSnd(0)
end

// ===== B3b PARTE 2/3: uiHitRoll, ataque do Guer e contra-ataque =====
uiHitRoll = function(who, foeHab)
  local d1 = rnd6()
  local d2 = rnd6()
  local ed = rnd6()
  local crit = (d1 == d2)
  local dm = 0
  local aVal = 0
  local dVal = 0
  if who == "G" then
    local arma = lojaBonusAtk()
    if stage == 1 then arma += 2 end
    aVal = 7 + habBonus + arma + d1 + d2
    dVal = foeHab + ed
    dm = max(0, aVal - dVal) * 2
    if crit then dm += rnd6() end
    uiCombatMsg = "Guer " + aVal + " vs " + dVal
    if crit then uiCombatMsg = uiCombatMsg + " CRITICO!" end
    if dm > 0 then
      uiCombatMsg = uiCombatMsg + " -> " + dm + " de dano!"
      sfx("saw volume 40 duration 80 span 70 E4 A4")
    else
      uiCombatMsg = uiCombatMsg + " -> Defendido!"
      sfx("noise volume 25 duration 50 span 60 C4")
    end
  else
    local defB = lojaBonusDef()
    if stage == 1 then defB += 1 end
    aVal = foeHab + d1 + d2
    dVal = 7 + habBonus + defB + ed
    dm = max(0, aVal - dVal) * 3
    if crit then dm += rnd6() end
    uiCamHp = max(0, uiCamHp - dm)
    uiCombatMsg = "Inimigo " + aVal + " vs " + dVal
    if crit then uiCombatMsg = uiCombatMsg + " CRITICO!" end
    if dm > 0 then
      uiCombatMsg = uiCombatMsg + " -> -" + dm + " HP!"
      sfx("square volume 45 duration 90 span 80 G3 C3")
    else
      uiCombatMsg = uiCombatMsg + " -> Bloqueado!"
      sfx("noise volume 25 duration 50 span 60 C4")
    end
  end
  uiRollWho = who
  uiRollD1 = d1
  uiRollD2 = d2
  uiRollED = ed
  uiRollA = aVal
  uiRollD = dVal
  uiRollDm = dm
  uiRollCrit = crit
  uiRollT = 60
  if uiCamHp <= 0 then
    uiDeadOpen("Guer sucumbiu ao ataque dos inimigos na camara.")
  end
  return dm
end

uiGuerAttack = function()
  local tx = px
  local ty = py
  if face == 0 then
    ty = py + 1
  elsif face == 1 then
    tx = px + 1
  elsif face == 2 then
    tx = px - 1
  elsif face == 3 then
    ty = py - 1
  end
  local idx = uiEnemyAt(tx, ty)
  if idx >= 0 then
    local e = uiEnemies[idx]
    if e.length > 10 and e[10] then
      uiHintSay(e[5] + ": a pedra nao cede. Bloqueie a linha com um bloco!")
      return true
    end
    local dmg = uiHitRoll("G", e[4])
    e[2] = max(0, e[2] - dmg)
    if e[2] <= 0 then
      if e.length > 7 then
        lojaOuro += 3
        uiHintSay(e[5] + " derrotado! +3 ouro")
      else
        uiHintSay(e[5] + " derrotado!")
      end
      sfx("saw volume 45 duration 120 span 80 C3 G3 C4")
    end
    return true
  end
  return false
end

uiCheckAdjacentEnemies = function()
  for e in uiEnemies
    if e[2] > 0 and e.length <= 7 then
      local dist = abs(px - e[0]) + abs(py - e[1])
      if dist == 1 then
        if e[6] > 0 then
          e[6] -= 1
        else
          e[6] = 1
          uiHitRoll("E", e[4])
          return
        end
      else
        e[6] = 0
      end
    end
  end
end

// ===== B3b PARTE 3/3: desenho dos inimigos e dos dados =====
uiCombatDrawHud = function()
  if uiRollT <= 0 then return end
  uiRollT -= 1
  local u = uiU()
  local yBox = SH * 0.32
  screen.setAlpha(0.85)
  screen.fillRect(0, yBox, SW * 0.88, u * 0.16, "#10143f")
  screen.setAlpha(1)
  screen.drawRect(0, yBox, SW * 0.88, u * 0.16, "#ffbe26")
  local ds = u * 0.08
  local bodyAtk = "#edf0f4"
  local pipAtk = "#1b1424"
  if uiRollWho == "E" then
    bodyAtk = "#8e2a22"
    pipAtk = "#ffbe26"
  end
  drawDie(-SW * 0.34, yBox, ds, uiRollD1, 1, bodyAtk, pipAtk)
  drawDie(-SW * 0.22, yBox, ds, uiRollD2, 1, bodyAtk, pipAtk)
  screen.drawText(uiCombatMsg, SW * 0.10, yBox + u * 0.03, u * 0.034, "#ffbe26")
  local bodyDef = "#edf0f4"
  local pipDef = "#1b1424"
  if uiRollWho == "G" then
    bodyDef = "#8e2a22"
    pipDef = "#ffbe26"
  end
  drawDie(-SW * 0.04, yBox, ds, uiRollED, 1, bodyDef, pipDef)
  screen.drawText("vs", -SW * 0.13, yBox, u * 0.030, "#b8bfcc")
end

uiDrawCamEnemies = function(ts)
  for e in uiEnemies
    if e[2] > 0 and e.length > 7 then
      local ex = (e[0] - 7.5) * ts
      local ey = (6.5 - e[1]) * ts + moy
      shadow(ex, ey, ts)
      inimDesenhar(e, ex, ey, ts)
    elsif e[2] > 0 then
      local ex = (e[0] - 7.5) * ts
      local ey = (6.5 - e[1]) * ts + moy
      shadow(ex, ey, ts)
      screen.drawSprite("guarda", ex, ey + ts * 0.12, ts * 1.0 * 68 / 78, ts * 1.0)
      local efrac = e[2] / e[3]
      screen.fillRect(ex, ey + ts * 0.55, ts * 0.8, ts * 0.12, "#1b1424")
      screen.fillRect(ex - (ts * 0.8 * (1 - efrac) / 2), ey + ts * 0.55, ts * 0.8 * efrac, ts * 0.12, "#c0392b")
    end
  end
end
