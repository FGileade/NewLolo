// ============================================================
// INIMIGOS DAS CAMARAS (estilo Adventures of Lolo), turno a turno:
// cada passo do Guer move/aciona os inimigos (inimStep).
// Entrada em uiEnemies: [x, y, hp, hpMax, hab, nome, cd, tipo, estado, aux, invulneravel]
// estado 0 = parado (sprite _0), 1 = alerta/ativo (sprite _1).
// Os sprites <tipo>_0.._2 vem das folhas em proto/arte/personagens/novos/inimigos.
// ============================================================

// [tipo, nome, vida, ajuste de habilidade, invulneravel]
// Habilidade do inimigo = 7 + bonus do Guer + ajuste + (bonus de ataque e defesa da loja) / 3,
// calculada ao entrar na camara: a luta fica equilibrada ao longo do jogo e o equipamento
// da tenda ajuda sem tirar o perigo. Balanceamento por simulacao (tools/balanceamento).
inimDefs = [
  ["vigia_pedra", "Vigia de Pedra", 1, 1, true],
  ["serpente_areia", "Serpente da Areia", 20, -1, false],
  ["filhote_harpia", "Filhote de Harpia", 22, 0, false],
  ["cranio_osso", "Cranio de Osso", 26, 0, false],
  ["espinheiro", "Espinheiro Rolante", 26, 1, false],
  ["corvo_orev", "Corvo de Orev", 24, 0, false],
  ["lamina_viva", "Lamina Viva", 28, 1, false],
  ["sombra_inveja", "Sombra da Inveja", 24, 0, false],
  ["lamparina_apagada", "Lamparina Apagada", 18, -1, false],
  ["nevoa_negra", "Nevoa Negra", 14, -1, false]
]

inimDef = function(tipo)
  for d in inimDefs
    if d[0] == tipo then return d end
  end
  return inimDefs[1]
end

inimCarregar = function()
  if inimTabInit != null then inimTabInit() end
  for ent in inimTab
    if ent[0] == camaraAtualId then
      for q in ent[1]
        local d = inimDef(q[0])
        local aux = 0
        if q[0] == "espinheiro" then aux = ((q[1] + q[2]) % 2) * 2 end
        local hab = 7 + habBonus + d[3] + floor((lojaBonusAtk() + lojaBonusDef()) / 3)
        uiEnemies.push([q[1], q[2], d[2], d[2], hab, d[1], 0, q[0], 0, aux, d[4]])
      end
    end
  end
end

inimSinal = function(v)
  if v > 0 then return 1 end
  if v < 0 then return -1 end
  return 0
end

inimLivre = function(x, y)
  if x < 1 or x > 14 or y < 1 or y > 12 then return false end
  if map[y][x] != 0 then return false end
  if x == px and y == py then return false end
  if uiEnemyAt(x, y) >= 0 then return false end
  return true
end

// Linha de visao reta (mesma linha ou coluna) ate o Guer, barrada por parede, bloco ou outro inimigo
inimVe = function(e, alcance)
  local ex = e[0]
  local ey = e[1]
  if ex == px then
    local d = abs(py - ey)
    if d > alcance or d == 0 then return false end
    local s = inimSinal(py - ey)
    local y = ey + s
    while y != py
      if map[y][ex] == 1 or map[y][ex] == 3 or uiEnemyAt(ex, y) >= 0 then return false end
      y += s
    end
    return true
  end
  if ey == py then
    local d = abs(px - ex)
    if d > alcance or d == 0 then return false end
    local s = inimSinal(px - ex)
    local x = ex + s
    while x != px
      if map[ey][x] == 1 or map[ey][x] == 3 or uiEnemyAt(x, ey) >= 0 then return false end
      x += s
    end
    return true
  end
  return false
end

inimDist = function(e)
  return abs(px - e[0]) + abs(py - e[1])
end

// Anda ate "n" casas em direcao ao Guer (eixo de maior diferenca primeiro)
inimPasso = function(e, n)
  for i = 1 to n
    if inimDist(e) <= 1 then return end
    local dx = px - e[0]
    local dy = py - e[1]
    local mx = 0
    local my = 0
    local ox = 0
    local oy = 0
    if abs(dx) >= abs(dy) then
      mx = inimSinal(dx)
      oy = inimSinal(dy)
    else
      my = inimSinal(dy)
      ox = inimSinal(dx)
    end
    if (mx != 0 or my != 0) and inimLivre(e[0] + mx, e[1] + my) then
      e[0] += mx
      e[1] += my
    elsif (ox != 0 or oy != 0) and inimLivre(e[0] + ox, e[1] + oy) then
      e[0] += ox
      e[1] += oy
    else
      return
    end
  end
end

inimAtaca = function(e, diagonal)
  local perto = inimDist(e) == 1
  if diagonal then
    perto = max(abs(px - e[0]), abs(py - e[1])) == 1
  end
  if perto then
    e[8] = 1
    if e[6] > 0 then
      e[6] -= 1
    else
      e[6] = 1
      uiHitRoll("E", e[4])
    end
  else
    e[6] = 0
  end
end

// Dispara um ataque a distancia (vigia/lamparina) com intervalo de "pausa" passos
inimRaio = function(e, alcance, pausa)
  if inimVe(e, alcance) then
    e[8] = 1
    if e[6] > 0 then
      e[6] -= 1
    else
      e[6] = pausa
      uiHitRoll("E", e[4])
      uiHintSay(e[5] + " te acerta!")
    end
  else
    e[8] = 0
  end
end

inimAlinhado = function(e)
  return e[0] == px or e[1] == py
end

inimBloqueado = function(e)
  local dx = inimSinal(px - e[0])
  local dy = inimSinal(py - e[1])
  local x = e[0]
  local y = e[1]
  if dx != 0 then
    while x != px
      x += dx
      if map[y][x] == 1 or map[y][x] == 3 then return true end
    end
  end
  if dy != 0 then
    while y != py
      y += dy
      if map[e[1]][x] == 1 or map[e[1]][x] == 3 then return true end
    end
  end
  return false
end

inimStep = function(mdx, mdy)
  for e in uiEnemies
    if e.length > 7 and e[2] > 0 then
      local t = e[7]
      // SNAKEY (serpente / lamparina): parado, inofensivo
      if t == "serpente_areia" or t == "lamparina_apagada" then
        e[8] = 0
      // ROCKY (vigia_pedra): anda devagar; investe se alinhar vertical
      elsif t == "vigia_pedra" then
        if e[0] == px and abs(e[1] - py) > 1 then
          e[8] = 1
          local dy = inimSinal(py - e[1])
          if inimLivre(e[0], e[1] + dy) then e[1] += dy end
        else
          e[8] = 0
          if e[9] % 2 == 0 then inimPasso(e, 1) end
          e[9] += 1
        end
      // ALMA (filhote_harpia): persegue; rola se alinhar horizontal
      elsif t == "filhote_harpia" then
        if e[1] == py and abs(e[0] - px) > 1 then
          e[8] = 1
          local dx = inimSinal(px - e[0])
          if inimLivre(e[0] + dx, e[1]) then e[0] += dx end
        else
          e[8] = 1
          inimPasso(e, 1)
        end
        if inimDist(e) == 1 then uiHitRoll("E", e[4]) end
      // SKULL (cranio_osso): dorme ate ultima centelha, depois persegue
      elsif t == "cranio_osso" then
        if sparks >= total then
          e[8] = 1
          inimPasso(e, 1)
          if inimDist(e) == 1 then uiHitRoll("E", e[4]) end
        else
          e[8] = 0
        end
      // LEEPER (espinheiro): anda; ao tocar, adormece
      elsif t == "espinheiro" then
        if e[9] == 99 then
          e[8] = 0
        else
          e[8] = 1
          inimPasso(e, 1)
          if inimDist(e) == 1 then
            e[9] = 99
            e[8] = 0
          end
        end
      // GOL (corvo_orev): dorme ate ultima centelha; depois atira se cruzar linha
      elsif t == "corvo_orev" then
        if sparks >= total then
          e[8] = 1
          if inimAlinhado(e) and not inimBloqueado(e) then
            if e[6] <= 0 then
              e[6] = 2
              uiHitRoll("E", e[4])
              uiHintSay("Gol atira!")
            else
              e[6] -= 1
            end
          end
        else
          e[8] = 0
        end
      // DON MEDUSA (sombra_inveja): anda em uma linha; mata se alinhar
      elsif t == "sombra_inveja" then
        e[8] = 1
        if e[9] % 2 == 0 then
          local dx = 1
          if e[9] > 10 then dx = -1 end
          if inimLivre(e[0] + dx, e[1]) then
            e[0] += dx
          else
            e[9] = 11 - (e[9] % 2)
          end
        end
        e[9] += 1
        if inimAlinhado(e) and not inimBloqueado(e) then
          uiHitRoll("E", e[4] + 2)
        end
      // MEDUSA (nevoa_negra): parada; mata se alinhar (bloqueavel)
      elsif t == "nevoa_negra" then
        e[8] = 0
        if inimAlinhado(e) and not inimBloqueado(e) then
          uiHitRoll("E", e[4] + 2)
        end
      end
    end
  end
end

inimDesenhar = function(e, ex, ey, ts)
  local frame = e[8]
  if frame != 1 then frame = 0 end
  screen.drawSprite(e[7] + "_" + frame, ex, ey + ts * 0.12, ts * 1.15, ts * 1.15)
  if not e[10] then
    local efrac = e[2] / e[3]
    screen.fillRect(ex, ey + ts * 0.62, ts * 0.8, ts * 0.1, "#1b1424")
    screen.fillRect(ex - (ts * 0.8 * (1 - efrac) / 2), ey + ts * 0.62, ts * 0.8 * efrac, ts * 0.1, "#c0392b")
  end
end
