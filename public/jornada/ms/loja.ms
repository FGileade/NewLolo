// ============================================================
// TENDA DO TECELAO CEGO (Halver): ouro, prata e compra de itens.
// Porta do jogo da raiz (index.html, SHOP). Precos ajustados por simulacao (tools/balanceamento): o livro
// nao define precos; aprovar com o Gileade. Bonus de equipamento conforme
// o Apendice do livro (elmo 1/2, espada 3/5, escudo 3/5).
// ============================================================

lojaOuro = 0
lojaPrata = 0
lojaLiberada = false
lojaVoltar = "game"
lojaSel = 0
lojaTopo = 0
lojaMsg = ""
lojaMsgT = 0
lojaVisitouNoFim = false
lojaModo = "compra"

// [id do item na mochila, nome, preco, moeda ("o" ouro, "p" prata)]
lojaItens = [
  ["pao", "Pao de Cevada", 5, "o"],
  ["agua", "Cantil de Agua", 4, "o"],
  ["azeite", "Frasco de Azeite", 8, "o"],
  ["fogo", "Pederneira (Fogo)", 6, "o"],
  ["corda", "Corda", 10, "o"],
  ["cajado", "Cajado", 12, "o"],
  ["lamparina", "Lamparina", 20, "o"],
  ["faca", "Faca (ataque +1)", 10, "o"],
  ["arco", "Arco (ataque +2)", 25, "o"],
  ["flechas", "Flechas", 10, "o"],
  ["elmo_prata", "Elmo de Prata (defesa +1)", 12, "p"],
  ["elmo_ouro", "Elmo de Ouro (defesa +2)", 30, "o"],
  ["espada_prata", "Espada de Prata (ataque +3)", 30, "p"],
  ["espada_ouro", "Espada de Ouro (ataque +5)", 80, "o"],
  ["escudo_prata", "Escudo de Prata (defesa +3)", 30, "p"],
  ["escudo_ouro", "Escudo de Ouro (defesa +5)", 70, "o"]
]

// Itens novos da loja entram no catalogo da mochila: [id, nome, w, h, vital, cor, descricao, tipo, valor]
lojaCatalogoExtra = function()
  invCatalog.push(["corda", "Corda", 1, 2, false, "#a07840", "Corda resistente.", "", 0])
  invCatalog.push(["faca", "Faca", 1, 1, false, "#9aa3b8", "Ataque +1.", "w", 1])
  invCatalog.push(["arco", "Arco", 2, 3, false, "#7a5a2a", "Ataque +2.", "w", 2])
  invCatalog.push(["flechas", "Flechas", 1, 2, false, "#b8b8c8", "Munição para o arco.", "", 0])
  invCatalog.push(["elmo_prata", "Elmo de Prata", 2, 2, false, "#c4ccdc", "Defesa +1.", "h", 1])
  invCatalog.push(["elmo_ouro", "Elmo de Ouro", 2, 2, false, "#f0c040", "Defesa +2.", "h", 2])
  invCatalog.push(["espada_prata", "Espada de Prata", 1, 3, false, "#c4ccdc", "Ataque +3.", "w", 3])
  invCatalog.push(["espada_ouro", "Espada de Ouro", 1, 3, false, "#f0c040", "Ataque +5.", "w", 5])
  invCatalog.push(["escudo_prata", "Escudo de Prata", 2, 2, false, "#c4ccdc", "Defesa +3.", "s", 3])
  invCatalog.push(["escudo_ouro", "Escudo de Ouro", 2, 2, false, "#f0c040", "Defesa +5.", "s", 5])
end

lojaTemItem = function(id)
  for it in invItems
    if it[1] == id then return true end
  end
  return false
end

// Bonus de ataque: maior arma na mochila
lojaBonusAtk = function()
  local best = 0
  for it in invItems
    local d = invFindDef(it[1])
    if d != null and d.length > 8 then
      if d[7] == "w" and d[8] > best then best = d[8] end
    end
  end
  return best
end

// Bonus de defesa: melhor elmo + melhor escudo na mochila
lojaBonusDef = function()
  local h = 0
  local s = 0
  for it in invItems
    local d = invFindDef(it[1])
    if d != null and d.length > 8 then
      if d[7] == "h" and d[8] > h then h = d[8] end
      if d[7] == "s" and d[8] > s then s = d[8] end
    end
  end
  return h + s
end

// Ganhos do livro: puzzle +10 ouro/+10 prata; combate +20 ouro/+15 prata; ambos dao pao e agua
lojaGanhoMoedas = function(tipo)
  if tipo == "puzzle" then
    lojaOuro += 10
    lojaPrata += 10
  else
    lojaOuro += 20
    lojaPrata += 15
  end
end

lojaGanho = function(tipo)
  lojaGanhoMoedas(tipo)
  if invAddItem != null then
    invAddItem("pao")
    invAddItem("agua")
  end
  if uiSoulApplyReward != null then uiSoulApplyReward(tipo) end
end

lojaAbrir = function(voltar)
  lojaVoltar = voltar
  lojaLiberada = true
  lojaSel = 0
  lojaTopo = 0
  lojaMsg = ""
  lojaMsgT = 0
  state = "loja"
  if uiSnd != null then uiSnd(1) end
end

// Abre a tenda uma vez na tela de salve de cada capitulo; devolve true se abriu
lojaAbrirNoFim = function()
  if lojaVisitouNoFim then return false end
  lojaVisitouNoFim = true
  lojaAbrir(state)
  return true
end

lojaReiniciarVisita = function()
  lojaVisitouNoFim = false
end

lojaComprar = function()
  local it = lojaItens[lojaSel]
  local def = invFindDef(it[0])
  if def == null then return end
  if def.length > 8 and def[7] != "" and lojaTemItem(it[0]) then
    lojaMsg = "Voce ja tem este equipamento."
    lojaMsgT = 90
    if uiSnd != null then uiSnd(2) end
    return
  end
  local saldo = lojaOuro
  if it[3] == "p" then saldo = lojaPrata end
  if saldo < it[2] then
    lojaMsg = "Moedas insuficientes."
    lojaMsgT = 90
    if uiSnd != null then uiSnd(2) end
    return
  end
  if not invAddItem(it[0]) then
    lojaMsg = "A mochila esta cheia."
    lojaMsgT = 90
    if uiSnd != null then uiSnd(2) end
    return
  end
  if it[3] == "p" then
    lojaPrata -= it[2]
  else
    lojaOuro -= it[2]
  end
  lojaMsg = it[1] + " guardado na mochila."
  lojaMsgT = 90
  if sfx != null then
    sfx("sine volume 40 duration 70 span 85 B5 E6")
  elsif uiSnd != null then
    uiSnd(1)
  end
end

lojaVender = function()
  if invItems.length == 0 then
    lojaMsg = "Nada para vender."
    lojaMsgT = 90
    return
  end
  if lojaSel >= invItems.length then lojaSel = invItems.length - 1 end
  local it = invItems[lojaSel]
  local def = invFindDef(it[1])
  if def == null then return end
  // Preco de venda = metade do preco de compra (se existir na loja)
  local preco = 2
  local moeda = "o"
  for li in lojaItens
    if li[0] == it[1] then
      preco = floor(li[2] / 2)
      if preco < 1 then preco = 1 end
      moeda = li[3]
    end
  end
  // Remove o item
  invItems.splice(lojaSel, 1)
  if moeda == "p" then
    lojaPrata += preco
  else
    lojaOuro += preco
  end
  lojaMsg = def[1] + " vendido por " + preco + "."
  lojaMsgT = 90
  if sfx != null then
    sfx("sine volume 38 duration 70 span 85 E6 B5")
  elsif uiSnd != null then
    uiSnd(1)
  end
end

lojaUpdate = function(eu, ed, el, er, pa, pb, pst)
  if lojaMsgT > 0 then lojaMsgT -= 1 end
  if eu and lojaSel > 0 then
    lojaSel -= 1
    if uiSnd != null then uiSnd(0) end
  end
  if ed and lojaSel < lojaItens.length - 1 then
    lojaSel += 1
    if uiSnd != null then uiSnd(0) end
  end
  if lojaSel < lojaTopo then lojaTopo = lojaSel end
  if lojaSel > lojaTopo + 6 then lojaTopo = lojaSel - 6 end
  if el or er then
    if lojaModo == "compra" then
      lojaModo = "venda"
    else
      lojaModo = "compra"
    end
    lojaSel = 0
    lojaTopo = 0
    if uiSnd != null then uiSnd(0) end
    return
  end
  local maxSel = lojaItens.length - 1
  if lojaModo == "venda" then maxSel = invItems.length - 1 end
  if maxSel < 0 then maxSel = 0 end
  if ed and lojaSel < maxSel then
    lojaSel += 1
    if uiSnd != null then uiSnd(0) end
  end
  if lojaSel < lojaTopo then lojaTopo = lojaSel end
  if lojaSel > lojaTopo + 6 then lojaTopo = lojaSel - 6 end
  if pa or keyboard.press.ENTER then
    if lojaModo == "compra" then
      lojaComprar()
    else
      lojaVender()
    end
    return
  end
  if pb or pst or keyboard.press.ESCAPE then
    state = lojaVoltar
    if uiSnd != null then uiSnd(1) end
  end
end

lojaDraw = function()
  local u = uiU()
  screen.fillRect(0, 0, SW, SH, "#1a1208")
  // Cenario da Tenda do Halver
  screen.drawSprite("tenda_halver", 0, 0, SW, SH)
  uiPanel(0, 0, SW * 0.94, SH * 0.96, "TENDA DO TECELAO CEGO")
  screen.drawSprite("halver", SW * 0.30, SH * 0.36, u * 0.20 * 171 / 66, u * 0.20)
  screen.drawText("OURO " + lojaOuro + "   PRATA " + lojaPrata, -SW * 0.10, SH * 0.36, u * 0.040, "#ffbe26")
  screen.drawText("Ataque +" + (lojaBonusAtk()) + "   Defesa +" + (lojaBonusDef()), -SW * 0.10, SH * 0.30, u * 0.032, "#b8bfcc")
  if lojaModo == "compra" then
    for i = 0 to 6
      local idx = lojaTopo + i
      if idx < lojaItens.length then
        local it = lojaItens[idx]
        local yy = SH * 0.20 - i * u * 0.085
        local col = "#edf0f4"
        if idx == lojaSel then
          col = "#ffbe26"
          screen.fillRect(0, yy, SW * 0.84, u * 0.07, "#28346e")
        end
        local moeda = "ouro"
        if it[3] == "p" then moeda = "prata" end
        local tag = ""
        if lojaTemItem(it[0]) then
          local d = invFindDef(it[0])
          if d != null and d.length > 8 and d[7] != "" then tag = " (tem)" end
        end
        screen.drawText(it[1] + " - " + it[2] + " " + moeda + tag, 0, yy, u * 0.033, col)
      end
    end
  else
    for i = 0 to 6
      local idx = lojaTopo + i
      if idx < invItems.length then
        local it = invItems[idx]
        local def = invFindDef(it[1])
        local nome = it[1]
        if def != null then nome = def[1] end
        local yy = SH * 0.20 - i * u * 0.085
        local col = "#edf0f4"
        if idx == lojaSel then
          col = "#ffbe26"
          screen.fillRect(0, yy, SW * 0.84, u * 0.07, "#28346e")
        end
        screen.drawText(nome + " - vender", 0, yy, u * 0.033, col)
      end
    end
    if invItems.length == 0 then
      screen.drawText("Mochila vazia.", 0, 0, u * 0.036, "#b8bfcc")
    end
  end
  if lojaMsgT > 0 then
    screen.drawText(lojaMsg, 0, -SH * 0.385, u * 0.034, "#6bff9b")
  end
  local modoTxt = "COMPRAR"
  if lojaModo == "venda" then modoTxt = "VENDER" end
  screen.drawText("Modo: " + modoTxt + "   Esq/Dir: trocar", 0, -SH * 0.40, u * 0.030, "#ffbe26")
  screen.drawText("Cima/Baixo: escolher   [A] Confirmar   [B] Sair", 0, -SH * 0.445, u * 0.028, "#b8bfcc")
end
