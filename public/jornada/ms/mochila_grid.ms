// ===== MOCHILA COM GRID 6x6 — A ULTIMA JORNADA =====
// Sistema Oficial de Inventario e Insercao Coercitiva
// Autoridade: Gileade | Manual do Desenvolvedor v1.7
// Sintaxe 100% compativel com microScript 2.0 (sem ponto-e-virgula e sem bloco object)

invCatalog = []

invCatalogInit = function()
  invCatalog = []
  invCatalog.push(["megillah", "Megillah (Pergaminho)", 1, 2, true, "#d9ab55", "Tributo ao Rei da Cidade Dourada. Item vital."])
  invCatalog.push(["pao", "Pao de Cevada", 1, 1, false, "#c48a47", "Alimento sagrado. Recupera 30 HP."])
  invCatalog.push(["agua", "Cantil de Agua", 1, 1, false, "#4ba3e3", "Agua fresca de Tevel. Recupera 20 HP."])
  invCatalog.push(["azeite", "Frasco de Azeite", 1, 1, false, "#d1c443", "Oleo puro de prensa. Recarrega 50 de Luz."])
  invCatalog.push(["fogo", "Pederneira (Fogo)", 1, 1, false, "#e65c37", "Reacende tocha apagada."])
  invCatalog.push(["espada_velha", "Espada Velha", 1, 2, false, "#8b9bb4", "Dada por Halver. Leve e firme."])
  invCatalog.push(["escudo_enferrujado", "Escudo Enferrujado", 2, 2, false, "#7b6b55", "Dada por Halver. Feito para durar."])
  invCatalog.push(["lamparina", "Lamparina Antiga", 2, 1, true, "#c89f4b", "Luz de metal do Tecelao. Item vital."])
  invCatalog.push(["cajado", "Cajado de Pastor", 1, 2, false, "#6e5233", "Apoio e guia pelas colinas."])
  invCatalog.push(["espada_nova", "Espada Nova", 1, 2, false, "#edf0f4", "Concedida em Emaus. +2 de Ataque."])
  invCatalog.push(["escudo_novo", "Escudo Novo", 2, 2, false, "#ffbe26", "Concedido em Emaus. +2 de Defesa."])
  if lojaCatalogoExtra != null then lojaCatalogoExtra() end
end

invFindDef = function(itemId)
  if invCatalog.length == 0 then invCatalogInit() end
  for i = 0 to invCatalog.length - 1
    if invCatalog[i][0] == itemId then return invCatalog[i] end
  end
  return null
end

// Estado interno do grid 6x6
invGrid = []
invItems = [] // cada item: [instId, itemId, gx, gy]
invNextId = 1
invCurX = 0
invCurY = 0
invPendingItem = null
invPrevState = "game"
invMsg = ""
invMsgT = 0

// Inicializa a grade 6x6
invInit = function()
  invCatalogInit()
  invGrid = []
  for y = 0 to 5
    local row = []
    for x = 0 to 5
      row.push(0)
    end
    invGrid.push(row)
  end
  invItems = []
  invNextId = 1
  invCurX = 0
  invCurY = 0
  invPendingItem = null
  invMsg = ""
  invMsgT = 0
end

// Verifica se um retangulo (w x h) cabe em (gx, gy)
invCanPlace = function(gx, gy, w, h, ignoreInstId)
  if gx < 0 or gy < 0 or gx + w > 6 or gy + h > 6 then
    return false
  end
  for y = gy to gy + h - 1
    for x = gx to gx + w - 1
      local occ = invGrid[y][x]
      if occ != 0 and occ != ignoreInstId then
        return false
      end
    end
  end
  return true
end

// Preenche ou limpa celulas no grid
invSetGrid = function(gx, gy, w, h, val)
  for y = gy to gy + h - 1
    for x = gx to gx + w - 1
      invGrid[y][x] = val
    end
  end
end

// Tenta encontrar primeira posicao livre para um item
invFindFirstFree = function(w, h)
  for y = 0 to 6 - h
    for x = 0 to 6 - w
      if invCanPlace(x, y, w, h, 0) then
        return [x, y]
      end
    end
  end
  return null
end

// Adiciona item diretamente ou abre modal se pendente
invAddItem = function(itemId)
  local def = invFindDef(itemId)
  if def == null then return false end
  local w = def[2]
  local h = def[3]
  local pos = invFindFirstFree(w, h)
  if pos != null then
    local inst = [invNextId, itemId, pos[0], pos[1]]
    invNextId += 1
    invItems.push(inst)
    invSetGrid(pos[0], pos[1], w, h, inst[0])
    return true
  end
  return false
end

// Abre modal coercitivo para posicionamento ou inspecao da mochila
invOpen = function(pendingItemId, backState)
  invPendingItem = null
  if pendingItemId != null then
    invPendingItem = invFindDef(pendingItemId)
  end
  invPrevState = backState
  if invPrevState == null or invPrevState == "" then invPrevState = "game" end
  invCurX = 0
  invCurY = 0
  invMsg = ""
  invMsgT = 0
  state = "mochila"
  if uiSnd != null then uiSnd(1) end
end

// Retorna item sob o cursor selecionado
invGetItemAt = function(gx, gy)
  if gx < 0 or gy < 0 or gx >= 6 or gy >= 6 then return null end
  local instId = invGrid[gy][gx]
  if instId == 0 then return null end
  for i = 0 to invItems.length - 1
    if invItems[i][0] == instId then
      return invItems[i]
    end
  end
  return null
end

// Atualizacao da Mochila
invUpdate = function(eu, ed, el, er, pa, pb, pst)
  if invMsgT > 0 then invMsgT -= 1 end

  local moved = false
  if el then
    if invCurX > 0 then
      invCurX -= 1
      moved = true
    end
  end
  if er then
    local maxW = 5
    if invPendingItem != null then maxW = 6 - invPendingItem[2] end
    if invCurX < maxW then
      invCurX += 1
      moved = true
    end
  end
  if eu then
    if invCurY > 0 then
      invCurY -= 1
      moved = true
    end
  end
  if ed then
    local maxH = 5
    if invPendingItem != null then maxH = 6 - invPendingItem[3] end
    if invCurY < maxH then
      invCurY += 1
      moved = true
    end
  end
  if moved and uiSnd != null then uiSnd(0) end

  // Confirmar acao (A ou ENTER)
  local go = pa or keyboard.press.ENTER
  if go then
    if invPendingItem != null then
      local pw = invPendingItem[2]
      local ph = invPendingItem[3]
      if invCanPlace(invCurX, invCurY, pw, ph, 0) then
        local inst = [invNextId, invPendingItem[0], invCurX, invCurY]
        invNextId += 1
        invItems.push(inst)
        invSetGrid(invCurX, invCurY, pw, ph, inst[0])
        invPendingItem = null
        if uiSnd != null then uiSnd(1) end
        invMsg = "Item guardado com sucesso!"
        invMsgT = 60
        state = invPrevState
        return
      else
        if uiSnd != null then uiSnd(2) end
        invMsg = "Espaco insuficiente aqui!"
        invMsgT = 45
      end
    end
  end

  // Fechar mochila (apenas se nao houver item pendente coercitivo)
  if pb or keyboard.press.ESCAPE then
    if invPendingItem == null then
      if uiSnd != null then uiSnd(2) end
      state = invPrevState
      return
    else
      invMsg = "Posicione o item vital antes de continuar!"
      invMsgT = 60
      if uiSnd != null then uiSnd(2) end
    end
  end
end

// Desenho da Mochila Grid 6x6
invDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#0a0d24")
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "MOCHILA DO PEREGRINO -- GRADE 6x6")

  local cellSize = min(SW * 0.52, SH * 0.56) / 6
  local startX = -cellSize * 3 + cellSize * 0.5 - SW * 0.14
  local startY = cellSize * 3 - cellSize * 0.5 - SH * 0.02

  // Moldura do grid
  screen.fillRect(startX + cellSize * 2.5, startY - cellSize * 2.5, cellSize * 6 + 8, cellSize * 6 + 8, "#14193d")
  screen.drawRect(startX + cellSize * 2.5, startY - cellSize * 2.5, cellSize * 6 + 8, cellSize * 6 + 8, "#ffbe26")

  // Desenhar celulas vazias
  for gy = 0 to 5
    for gx = 0 to 5
      local cx = startX + gx * cellSize
      local cy = startY - gy * cellSize
      screen.fillRect(cx, cy, cellSize - 2, cellSize - 2, "#1d234d")
      screen.drawRect(cx, cy, cellSize - 2, cellSize - 2, "#2b3469")
    end
  end

  // Desenhar itens colocados
  for i = 0 to invItems.length - 1
    local it = invItems[i]
    local def = invFindDef(it[1])
    if def != null then
      local dw = def[2]
      local dh = def[3]
      local ix = startX + it[2] * cellSize + (dw - 1) * cellSize * 0.5
      local iy = startY - it[3] * cellSize - (dh - 1) * cellSize * 0.5
      local iw = dw * cellSize - 4
      local ih = dh * cellSize - 4
      screen.fillRect(ix, iy, iw, ih, def[5])
      screen.drawRect(ix, iy, iw, ih, "#edf0f4")
      screen.drawText(def[1].substring(0, 6), ix, iy, min(u * 0.028, cellSize * 0.35), "#0a0d24")
    end
  end

  // Cursor ou projecao do item pendente
  local curW = 1
  local curH = 1
  local curCol = "#ffbe26"
  if invPendingItem != null then
    curW = invPendingItem[2]
    curH = invPendingItem[3]
    if invCanPlace(invCurX, invCurY, curW, curH, 0) then
      curCol = "#3ee877"
    else
      curCol = "#e8473e"
    end
  end

  local px = startX + invCurX * cellSize + (curW - 1) * cellSize * 0.5
  local py = startY - invCurY * cellSize - (curH - 1) * cellSize * 0.5
  screen.drawRect(px, py, curW * cellSize - 2, curH * cellSize - 2, curCol)

  // Painel lateral de detalhes
  local pX = SW * 0.26
  screen.fillRect(pX, startY - cellSize * 2.5, SW * 0.36, cellSize * 6 + 8, "#14193d")
  screen.drawRect(pX, startY - cellSize * 2.5, SW * 0.36, cellSize * 6 + 8, "#344177")

  if invPendingItem != null then
    screen.drawText("NOVO ITEM RECEBIDO:", pX, startY + cellSize * 0.2, u * 0.034, "#ffbe26")
    screen.drawText(invPendingItem[1], pX, startY - cellSize * 0.5, u * 0.038, "#edf0f4")
    screen.drawText("Tamanho: " + invPendingItem[2] + "x" + invPendingItem[3], pX, startY - cellSize * 1.2, u * 0.030, "#b8bfcc")
    uiText(invPendingItem[6], pX, startY - cellSize * 2.4, SW * 0.32, u * 0.030, "#edf0f4")
    screen.drawText("[A] Posicionar na grade", pX, startY - cellSize * 4.5, u * 0.034, "#3ee877")
  else
    local hoverIt = invGetItemAt(invCurX, invCurY)
    if hoverIt != null then
      local hDef = invFindDef(hoverIt[1])
      screen.drawText("ITEM SELECIONADO:", pX, startY + cellSize * 0.2, u * 0.034, "#ffbe26")
      screen.drawText(hDef[1], pX, startY - cellSize * 0.5, u * 0.038, "#edf0f4")
      screen.drawText("Espaco: " + hDef[2] + "x" + hDef[3], pX, startY - cellSize * 1.2, u * 0.030, "#b8bfcc")
      uiText(hDef[6], pX, startY - cellSize * 2.4, SW * 0.32, u * 0.030, "#edf0f4")
      if hDef[4] then
        screen.drawText("ITEM VITAL (Indescartavel)", pX, startY - cellSize * 4.3, u * 0.030, "#e8a43e")
      end
    else
      screen.drawText("ESPACO LIVRE", pX, startY - cellSize * 0.5, u * 0.036, "#6b7a93")
      uiText("Mova o cursor com o direcional para inspecionar os pertences ou organizar itens.", pX, startY - cellSize * 2.0, SW * 0.32, u * 0.030, "#b8bfcc")
    end
    screen.drawText("[B / ESC] Fechar mochila", pX, startY - cellSize * 4.8, u * 0.032, "#b8bfcc")
  end

  // Mensagem temporaria de aviso
  if invMsgT > 0 then
    screen.fillRect(0, -SH * 0.38, SW * 0.7, u * 0.08, "#20132b")
    screen.drawRect(0, -SH * 0.38, SW * 0.7, u * 0.08, "#ffbe26")
    screen.drawText(invMsg, 0, -SH * 0.38, u * 0.036, "#edf0f4")
  end
end

// Serializacao para saves
invExportData = function()
  local arr = []
  for i = 0 to invItems.length - 1
    local it = invItems[i]
    arr.push([it[1], it[2], it[3]])
  end
  return arr
end

// Desserializacao a partir do save
invImportData = function(arr)
  invInit()
  if arr == null or arr.length == 0 then return end
  for i = 0 to arr.length - 1
    local row = arr[i]
    local itemId = row[0]
    local gx = row[1]
    local gy = row[2]
    local def = invFindDef(itemId)
    if def != null then
      local inst = [invNextId, itemId, gx, gy]
      invNextId += 1
      invItems.push(inst)
      invSetGrid(gx, gy, def[2], def[3], inst[0])
    end
  end
end

// Itens persistentes pos-Tribunal (Runas e Equipamentos Celestiais de Emaus)
invIsPersistent = function(itemId)
  if itemId == "espada_nova" or itemId == "escudo_novo" then return true end
  if itemId.length >= 5 and itemId.substring(0, 5) == "runa_" then return true end
  return false
end

invSalvarPersistentes = function()
  local arr = []
  for i = 0 to invItems.length - 1
    local it = invItems[i]
    if invIsPersistent(it[1]) then
      arr.push(it[1])
    end
  end
  storage.set("jornada_persistentes", arr)
end

invRestaurarPersistentes = function()
  local arr = storage.get("jornada_persistentes")
  if arr == null or arr == 0 then return end
  for i = 0 to arr.length - 1
    invAddItem(arr[i])
  end
end
