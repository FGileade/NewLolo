// ===== REGISTRO UNIVERSAL DE CAMARAS — A ULTIMA JORNADA =====
// Gera uma câmara jogável própria para cada capítulo/subcapítulo cadastrado.
// Mantém os textos, nomes, puzzles e adversários dos arquivos capitulo2.ms e jornada_dados.ms.
// Mapa 16x14: 0 chão, 1 parede, 2 água/abismo, 3 bloco, 4 centelha, 5 saída, 6 chefe.

camarasIdExiste = function(id)
  for i = 0 to camarasLista.length - 1
    if camarasLista[i][0] == id then return true end
  end
  return false
end

camarasMapaGerar = function(seed, temChefe)
  local m = []
  for y = 0 to 13
    local row = []
    for x = 0 to 15
      if x == 0 or x == 15 or y == 0 or y == 13 then
        row.push(1)
      else
        row.push(0)
      end
    end
    m.push(row)
  end

  // Obstáculos decorativos determinísticos: variam por ID, sem fechar corredores.
  for i = 0 to 5
    local wx = 2 + ((seed * 3 + i * 5) % 12)
    local wy = 2 + ((seed * 5 + i * 3) % 9)
    if not (wx == 1 and wy == 1) and not (wx == 4 and wy == 3) and not (wx == 10 and wy == 6) and not (wx == 6 and wy == 10) and not (wx == 8 and wy == 11) and not (wx == 14 and wy == 11) then
      m[wy][wx] = 1
    end
  end

  // Três objetivos físicos da câmara e a porta de saída.
  m[3][4] = 4
  m[6][10] = 4
  m[10][6] = 4
  m[11][14] = 5
  if temChefe then
    m[11][8] = 6
  end
  return m
end

camarasBiomaPorId = function(id, seed)
  if id == "2A" then return "pedras" end
  if id == "2B" then return "ecos" end
  if id == "2C" then return "sal" end
  if id == "2D" then return "desfiladeiro" end
  if id == "2E" then return "ossos" end
  if id == "6" then return "emaus" end
  if id == "11" then return "trevas" end
  if id == "12" then return "irzahav" end
  if id == "3A" or id == "3B" or id == "3C" then return "granito" end
  if id == "3D" or id == "3E" then return "penhasco" end
  if id == "4A" or id == "4B" or id == "4C" or id == "4D" or id == "4E" then return "sal" end
  if id == "5A" or id == "5B" or id == "5C" or id == "5D" or id == "5E" then return "penhasco" end
  if id == "7A" or id == "7B" or id == "7C" or id == "7D" or id == "7E" then return "pedras" end
  if id == "8A" or id == "8B" or id == "8C" or id == "8D" or id == "8E" then return "desfiladeiro" end
  if id == "9A" or id == "9B" or id == "9C" or id == "9D" or id == "9E" then return "floresta" end
  if id == "10A" or id == "10B" or id == "10C" or id == "10D" or id == "10E" then return "floresta" end
  return "granito"
end

camarasGerarRestantes = function()
  if cap2Data.length == 0 then cap2DataInit() end
  if jornadaCapitulos.length == 0 then jornadaDadosInit() end
  local seed = 1

  // Trilhas do capítulo 2: os dados narrativos oficiais já estão em capitulo2.ms.
  for i = 0 to cap2Data.length - 1
    local d = cap2Data[i]
    local id = d[0]
    if not camarasIdExiste(id) then
      local hp = d[10]
      local boss = hp > 0
      local mapData = camarasMapaGerar(seed, boss)
      local intro = d[4][0] + " " + d[6]
      local sprite = "bandoleiro"
      local cor = "#e8473e"
      camarasLista.push([id, "Capitulo " + id + " - " + d[1], camarasBiomaPorId(id, seed), mapData, 1, 1, 3, d[9], hp, d[11], sprite, cor, intro])
    end
    seed += 1
  end

  // Capítulos 3 a 12: cada ID cadastrado recebe uma câmara independente.
  for i = 0 to jornadaCapitulos.length - 1
    local d = jornadaCapitulos[i]
    local id = d[0]
    if not camarasIdExiste(id) then
      local hp = d[10]
      local boss = hp > 0
      local mapData = camarasMapaGerar(seed, boss)
      local ml = null
      if camarasLivroGet != null then ml = camarasLivroGet(id) end
      if ml != null then mapData = ml end
      local intro = d[4][0] + " " + d[6]
      local sprite = "bandoleiro"
      local cor = "#e8473e"
      if d[9].indexOf("Charcham") >= 0 then
        sprite = "charcham"
        cor = "#9b42f5"
      elsif d[9].indexOf("Orev") >= 0 then
        sprite = "orev"
        cor = "#9b42f5"
      elsif d[9].indexOf("Kanna") >= 0 then
        sprite = "kanna"
        cor = "#9b42f5"
      end
      if hp <= 0 then
        sprite = ""
        cor = "#ffbe26"
      end
      camarasLista.push([id, "Capitulo " + id + " - " + d[1], camarasBiomaPorId(id, seed), mapData, 1, 1, 3, d[9], hp, d[11], sprite, cor, intro])
    end
    seed += 1
  end
end

// Abertura direta da câmara associada ao registro narrativo atual.
jornadaCamaraAbrir = function(id)
  if camarasLista.length == 0 then camarasInit() end
  local c = camarasGet(id)
  if c == null then return false end
  camaraCarregar(id)
  return true
end
