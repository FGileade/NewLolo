// ============================================================
// A ULTIMA JORNADA - EXPANSAO DE CAMARAS DA CAMPANHA
// Modulo adicional para MicroStudio / MicroScript 2.0
// Depende de: camaras.ms e jornada_dados.ms
// Nao substitui os mapas autorais ja existentes.
// Cria uma câmara individual para cada registro de jornada sem mapa.
// ============================================================

campanhaBioma = function(id)
  if id == "3A" or id == "3B" or id == "3C" or id == "3D" or id == "3E" then return "granito" end
  if id == "4A" or id == "4B" or id == "4C" or id == "4D" or id == "4E" then return "desfiladeiro" end
  if id == "5A" or id == "5B" or id == "5C" or id == "5D" or id == "5E" then return "penhasco" end
  if id == "6" then return "granito" end
  if id == "7A" or id == "7B" or id == "7C" or id == "7D" or id == "7E" then return "sal" end
  if id == "8A" or id == "8B" or id == "8C" or id == "8D" or id == "8E" then return "ossos" end
  if id == "9A" or id == "9B" or id == "9C" or id == "9D" or id == "9E" then return "pedras" end
  if id == "10A" or id == "10B" or id == "10C" or id == "10D" or id == "10E" then return "hevel" end
  if id == "11" then return "trevas" end
  return "hevel"
end

campanhaMapaGerar = function(seed, temChefe)
  local m = []
  for y = 0 to 13
    local row = []
    for x = 0 to 15
      local tile = 0
      if x == 0 or x == 15 or y == 0 or y == 13 then
        tile = 1
      elsif ((x * 7 + y * 11 + seed * 3) % 17) == 0 then
        tile = 1
      end
      row.push(tile)
    end
    m.push(row)
  end

  // Corredores de seguranca: entrada, tres pontos de prova e saida.
  for x = 1 to 14
    m[1][x] = 0
    m[6][x] = 0
    m[11][x] = 0
  end
  for y = 1 to 11
    m[y][1] = 0
    m[y][7] = 0
    m[y][14] = 0
  end

  // Acesso aos tres objetivos de luz, sempre alcançaveis.
  m[2][4] = 0
  m[3][4] = 0
  m[4][11] = 0
  m[4][12] = 0
  m[4][13] = 0
  m[9][2] = 0
  m[9][3] = 0
  m[9][4] = 0

  // Obstaculos tematicos, fora das rotas principais.
  if seed % 2 == 0 then
    m[3][3] = 2
    m[3][10] = 2
    m[8][10] = 2
  else
    m[2][9] = 2
    m[7][3] = 2
    m[8][12] = 2
  end
  m[3][6] = 3
  m[5][9] = 3
  m[8][6] = 3
  m[8][10] = 3

  // Reabre os pontos que devem permanecer transitaveis.
  m[2][4] = 4
  m[4][11] = 4
  m[9][4] = 4
  m[9][8] = 0
  m[10][8] = 0
  m[9][7] = 0

  // Inimigo comum usado pelo sistema de combate atual.
  m[9][8] = 0

  // Portal do chefe e porta final.
  if temChefe then
    m[11][7] = 6
  else
    m[11][7] = 0
  end
  m[11][14] = 5

  // Entrada do jogador e corredor inferior sempre livres.
  m[1][1] = 0
  m[11][1] = 0
  return m
end

campanhaTemCamara = function(id)
  for i = 0 to camarasLista.length - 1
    if camarasLista[i][0] == id then return true end
  end
  return false
end

campanhaCamarasExpandir = function()
  if camarasLista == null then camarasLista = [] end
  if jornadaCapitulos == null or jornadaCapitulos.length == 0 then
    jornadaDadosInit()
  end

  for i = 0 to jornadaCapitulos.length - 1
    local d = jornadaCapitulos[i]
    local id = d[0]
    // O capitulo 12 e um tribunal narrativo, nao uma camara de exploracao.
    if id != "12" and not campanhaTemCamara(id) then
      local hp = d[10]
      local hab = d[11]
      local chefe = hp > 0
      local sprite = "bandoleiro"
      local cor = "#e8473e"
      if not chefe then sprite = "" end
      if id == "5B" or id == "5C" or id == "5D" or id == "5E" then
        sprite = "charcham"
        cor = "#9b42f5"
      elsif id == "6" then
        sprite = "malach"
        cor = "#ffbe26"
      elsif id == "10D" then
        sprite = "kanna"
        cor = "#3a2a1d"
      end
      local intro = d[4][0]
      if d[4].length > 1 then intro += " " + d[4][1] end
      local mapa = campanhaMapaGerar(i + 1, chefe)
      camarasLista.push([id, "Capitulo " + id + " - " + d[1], campanhaBioma(id), mapa, 1, 1, 3, d[9], hp, hab, sprite, cor, intro])
    end
  end
end

// Consulta segura: retorna null para IDs inexistentes, nunca outra fase.
campanhaCamaraExiste = function(id)
  if camarasLista == null or camarasLista.length == 0 then return false end
  return campanhaTemCamara(id)
end

// Retorno ao fluxo narrativo correto quando a porta da camara e alcançada.
campanhaRetornoCamara = function()
  if camaraAtualId == "1" then
    uiChapterEndOpen("2D")
    return
  end
  if camaraAtualId == "2A" or camaraAtualId == "2B" or camaraAtualId == "2C" or camaraAtualId == "2D" or camaraAtualId == "2E" then
    c2Passo = "fim_salve"
    c2PzSel = 0
    state = "cap2"
    return
  end
  // Camara de puzzle -> camara do chefe (cenario do livro) -> salve
  if camaraAtualId.substring(0, 1) != "B" and camarasGet != null then
    if camarasGet("B" + camaraAtualId) != null then
      camaraCarregar("B" + camaraAtualId)
      return
    end
  end
  if camaraAtualId.substring(0, 1) == "B" then camaraAtualId = camaraAtualId.substring(1) end
  jornadaPasso = "fim_salve"
  if camaraAtualId == "6" then jornadaPasso = "emaus_recompensa" end
  jornadaPzSel = 0
  state = "jornada"
end
