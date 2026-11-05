// ============================================================
// CHEFES: dados por chefe. Cada registro e uma lista:
// [chave, nome, curto, hab, intNomes, intDesc, intMult, intro, fase2, derrota]
//  0      1     2      3    4         5        6        7      8      9
// O combate (main_atual.ms) le o chefe atual por chefeFind(bsBossName).
// Golpes e falas dos chefes alem do Madrich sao PROVISORIOS: o livro
// nao os descreve; aprovar com o Gileade.
// intNomes/intDesc/intMult: 0 golpe comum, 1 golpe forte, 2 finta, 3 duplo.
// ============================================================

chefesDados = []

chefesInit = function()
  if chefesDados.length > 0 then return end
  chefesDados.push(["Madrich", "SR. MADRICH", "Madrich", 7, ["GOLPE", "ESTOCADA", "FINTA", "GOLPE DUPLO"], ["Ataque comum", "Ataque forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "Mostre o que aprendeu, rapaz!", "AGORA E PRA VALER!", "O Sr. Madrich foi mais forte desta vez."])
  chefesDados.push(["Charcham", "CHARCHAM", "Charcham", 7, ["PENAS NEGRAS", "JURAMENTO QUEBRADO", "MANTO ENGANOSO", "QUEDA DUPLA"], ["Chuva de penas", "Golpe forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois golpes seguidos!"], [1.25, 2, 0.75, 1], "Quem atravessa sem pedir licenca, paga o preco.", "A QUEDA COMECA COM UM PASSO PARA CIMA!", "Charcham guarda o que foi esquecido... e Guer tambem."])
  chefesDados.push(["Rashi", "MAL'ACH HARASHI", "HaRashi", 8, ["GOLPE DE GUARDA", "ESTOCADA SEVERA", "POSTURA FIRME", "DUPLA DO VAU"], ["Ataque comum", "Ataque forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "Prove que merece cruzar o vau.", "VOCE AINDA NAO CAIU!", "Mal'ach HaRashi derrubou Guer no vau."])
  chefesDados.push(["Orev", "OREV", "Orev", 8, ["BICADA", "MERGULHO DO VENTO", "ASAS NEGRAS", "GARRAS DUPLAS"], ["Ataque comum", "Mergulho! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "Nao e facil enganar o vento.", "O PENHASCO E MEU!", "O vento de Orev levou Guer."])
  chefesDados.push(["Kanna", "KANNA", "Kanna", 9, ["GARRADA", "RUGIDO QUE TREME", "SOMBRA DE FUMACA", "GARRAS GEMEAS"], ["Ataque comum", "Rugido forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "Esta clareira e o ultimo limite.", "A LUZ QUE VOCE LEVA NAO E SUA!", "Kanna reclamou a luz que Guer carregava."])
  chefesDados.push(["Leao", "O LEAO", "O Leao", 10, ["MORDIDA", "BOTE", "RUGIDO", "GARRAS DUPLAS"], ["Ataque comum", "Bote forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "O Leao ruge na nevoa.", "O LEAO ENFURECE!", "O Leao venceu o atalho."])
  chefesDados.push(["Urso", "O URSO", "O Urso", 7, ["PATADA", "ABRACO", "POSTURA DE URSO", "INVESTIDA"], ["Ataque comum", "Abraco forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "O Urso bloqueia o desvio.", "O URSO NAO RECUA!", "O Urso esgotou as forcas de Guer."])
end

// Chefe generico (bandoleiros, guardas, guardiao...) com o nome vindo da camara
chefeGenerico = function(nome)
  local n = nome
  if n == null or n == "" then n = "Inimigo" end
  return ["", n, n, 6, ["GOLPE", "INVESTIDA", "FINTA", "GOLPE DUPLO"], ["Ataque comum", "Ataque forte! Defenda!", "Esquiva: seu ataque causa metade", "Dois ataques seguidos!"], [1.25, 2, 0.75, 1], "Nao vai passar sem lutar!", "SEM PIEDADE!", n + " venceu desta vez."]
end

chefeFind = function(nome)
  chefesInit()
  if nome != null then
    for c in chefesDados
      if nome.indexOf(c[0]) >= 0 then return c end
    end
  end
  return chefeGenerico(nome)
end

// Sprites dos chefes e inimigos: id usado nas camaras -> [base, largura, altura, tem 3 poses].
// Com 3 poses o sprite e <base>_0 (parado), <base>_1 (ataque) e <base>_2 (dano).
chefeSpritesTab = [
  ["guarda", "guarda", 68, 78, false],
  ["charcham", "charcham", 159, 170, true],
  ["cicatriz", "cicatriz", 119, 170, true],
  ["harpia", "harpia", 171, 170, true],
  ["mercador", "mercador", 127, 150, true],
  ["maktreg", "maktreg", 102, 170, true],
  ["malach", "rashi", 115, 170, true],
  ["rashi", "rashi", 115, 170, true],
  ["kanna", "kanna", 112, 150, true],
  ["orev", "orev", 156, 150, true],
  ["leao", "leao", 186, 150, true],
  ["urso", "urso", 142, 150, true],
  ["bandoleiro_arqueiro", "bandoleiro_arqueiro", 115, 150, true],
  ["bandoleiro_lanceiro", "bandoleiro_lanceiro", 190, 148, true],
  ["bandoleiro_lider", "bandoleiro_lider", 190, 131, true]
]

// Variante do bandoleiro por camara (arqueiro, lanceiro ou lider de capa vermelha/barba trancada)
chefeBandVariante = function(idCam)
  local id = idCam
  if id != null and id.length > 1 and id.substring(0, 1) == "B" then id = id.substring(1) end
  if id == "4E" or id == "7C" or id == "7E" or id == "8D" or id == "9D" or id == "9E" then return "bandoleiro_lider" end
  if id == "2A" or id == "2C" or id == "3B" or id == "3C" or id == "4A" or id == "4B" or id == "7A" or id == "8B" or id == "8C" or id == "9A" or id == "9B" then return "bandoleiro_arqueiro" end
  return "bandoleiro_lanceiro"
end

chefeSprite = function(id)
  if id == null then return null end
  local alvo = id
  if alvo == "bandoleiro" then alvo = chefeBandVariante(camaraAtualId) end
  for s in chefeSpritesTab
    if s[0] == alvo then return [s[1], s[2], s[3], s[4]] end
  end
  return null
end

// Nome do quadro: pose 0 parado, 1 ataque, 2 dano (so para sprites de 3 poses)
chefeQuadro = function(sp, pose)
  if sp[3] then return sp[0] + "_" + pose end
  return sp[0]
end
