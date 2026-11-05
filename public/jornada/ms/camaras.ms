// ===== CAMARAS JOGAVEIS E MAPAS 16x14 — A ULTIMA JORNADA =====
// Autoridade: Gileade | Manual do Desenvolvedor v1.7 e Fluxograma Oficial
// Sintaxe 100% compativel com microScript 2.0 (sem ponto-e-virgula e sem bloco object)
//
// Tiles:
// 0: chao livre
// 1: parede/rocha/muralha
// 2: agua/lago/abismo
// 3: bloco empurravel (com B)
// 4: centelha de luz
// 5: porta/passagem de saida
// 6: inimigo ou chefe da camara
//
// Cada camara contem:
// [id, nome, bioma, mapData, px, py, sparksTotal, inimigoNome, inimigoHp, inimigoHab, spriteInimigo, corInimigo, introText]

camarasLista = []
  if camarasLoloInit != null then camarasLoloInit() end

camarasInit = function()
  camarasLista = []

  // ==========================================
  // CAPITULO 1: CIDADE DE HEVEL E O CHAMADO
  // Bioma: hevel (patio de pedras calcarias, agua e muros cinzentos)
  // Chefe Unico: Sr. Madrich
  // ==========================================
  local m1 = [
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
  camarasLista.push(["1", "Capitulo 1 - Ir Hevel: O Patio de Bet Chai", "hevel", m1, 2, 1, 3, "Sr. Madrich", 100, 7, "madrich_0", "#ffbe26", "Na escola militar Bet Chai, Guer precisa cruzar espadas contra seu mestre de esgrima, Sr. Madrich, para obter a aprovacao e fugir das muralhas de Ir Hevel."])

  // ==========================================
  // CAPITULO 2A: O CAMINHO DAS PEDRAS BRANCAS
  // Bioma: pedras (colinas claras, 12 rochas sagradas)
  // Adversario: Bandoleiros das Pedras
  // ==========================================
  local m2A = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,4,0,1,0,0,0,0,0,1],
    [1,0,1,0,3,0,1,0,0,1,0,3,0,1,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,1,0,1],
    [1,0,0,0,1,1,0,0,0,0,1,1,0,0,0,1],
    [1,0,0,0,0,0,0,4,0,0,0,0,0,0,0,1],
    [1,1,1,2,2,2,0,0,0,0,2,2,2,1,1,1],
    [1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1],
    [1,0,3,0,0,0,0,1,1,0,0,0,0,3,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,4,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["2A", "Capitulo 2A - O Caminho das Pedras Brancas", "pedras", m2A, 1, 1, 3, "Bandoleiros das Pedras", 45, 4, "bandoleiro", "#e8473e", "A terra vermelha cedeu lugar a pedras brancas e lisas. Entre doze grandes rochas com palavras gravadas, quatro bandoleiros armados surgem das sombras exigindo a mochila."])

  // ==========================================
  // CAPITULO 2B: O VALE DOS ECOS
  // Bioma: ecos (desfiladeiro estreito com paredes rochosas escuras)
  // Adversario: Emboscada do Vale dos Ecos
  // ==========================================
  local m2B = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,4,0,1,0,3,0,0,3,0,1,0,4,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,1,0,1,1,1,2,2,2,2,1,1,1,0,1,1],
    [1,0,0,0,0,0,2,0,0,2,0,0,0,0,0,1],
    [1,0,3,0,0,0,2,0,0,2,0,0,0,3,0,1],
    [1,0,0,0,0,0,2,0,0,2,0,0,0,0,0,1],
    [1,1,0,1,1,1,2,2,2,2,1,1,1,0,1,1],
    [1,0,0,0,1,0,0,4,0,0,0,1,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["2B", "Capitulo 2B - O Vale dos Ecos", "ecos", m2B, 1, 1, 3, "Bandoleiros do Vale", 50, 5, "bandoleiro", "#e8473e", "O vale estreito devolve cada passo e palavra em tres ecos. Apos um falso grito de socorro, bandoleiros cercam Guer com laminas em punho."])

  // ==========================================
  // CAPITULO 2C: A TRILHA DE SAL
  // Bioma: sal (chao branco rachado sob calor de dois sois)
  // Adversario: Guarda da Poca de Sal
  // ==========================================
  local m2C = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],
    [1,0,4,0,0,2,0,3,3,0,2,0,0,4,0,1],
    [1,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],
    [1,2,2,0,0,2,2,0,0,2,2,0,0,2,2,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,3,0,1,1,0,0,0,0,1,1,0,3,0,1],
    [1,0,0,0,1,1,0,4,0,0,1,1,0,0,0,1],
    [1,2,2,0,0,2,2,0,0,2,2,0,0,2,2,1],
    [1,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],
    [1,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["2C", "Capitulo 2C - A Trilha de Sal", "sal", m2C, 1, 1, 3, "Guarda da Poca de Sal", 52, 5, "bandoleiro", "#e8473e", "A terra rachada ficou branca sob o sol inclemente. Homens armados vigiam a unica poca de agua cristalina protegida por estacas, cobrando tudo o que o peregrino carrega."])

  // ==========================================
  // CAPITULO 2D: O DESFILADEIRO DO VENTO CORTANTE
  // Bioma: desfiladeiro (muralhas altas, vento forte e fendas)
  // Adversario: Emboscada do Desfiladeiro
  // ==========================================
  local m2D = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1],
    [1,0,1,1,0,3,0,1,1,0,3,0,1,1,0,1],
    [1,0,1,4,0,0,0,0,0,0,0,0,4,1,0,1],
    [1,0,1,1,0,0,1,1,1,1,0,0,1,1,0,1],
    [1,0,0,0,0,0,2,2,2,2,0,0,0,0,0,1],
    [1,1,1,0,3,0,2,0,0,2,0,3,0,1,1,1],
    [1,0,0,0,0,0,2,2,2,2,0,0,0,0,0,1],
    [1,0,1,1,0,0,1,1,1,1,0,0,1,1,0,1],
    [1,0,1,4,0,0,0,0,0,0,0,0,0,1,0,1],
    [1,0,1,1,0,0,0,0,0,0,0,0,1,1,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["2D", "Capitulo 2D - O Desfiladeiro do Vento", "desfiladeiro", m2D, 1, 1, 3, "Emboscada do Desfiladeiro", 55, 5, "bandoleiro", "#e8473e", "Muralhas tao altas que a luz do sol so chega em faixas. A passagem se estreita e vultos se destacam da rocha: 'Largas o que tens, ou o vento te carrega aos pedacos!'"])

  // ==========================================
  // CAPITULO 2E: A PASSAGEM DOS OSSOS
  // Bioma: ossos (chao cinzento, neblina e lama funda)
  // Adversario: O Homem da Cicatriz
  // ==========================================
  local m2E = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,2,2,0,0,2,2,1,1,1,0,1],
    [1,0,1,4,0,2,0,0,0,0,2,0,4,1,0,1],
    [1,0,1,0,3,2,0,3,3,0,2,3,0,1,0,1],
    [1,0,0,0,0,2,2,0,0,2,2,0,0,0,0,1],
    [1,2,2,0,0,0,0,0,0,0,0,0,0,2,2,1],
    [1,0,0,0,1,1,0,0,0,0,1,1,0,0,0,1],
    [1,0,3,0,1,4,0,0,0,0,1,0,3,0,0,1],
    [1,0,0,0,1,1,1,0,0,1,1,1,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["2E", "Capitulo 2E - A Passagem dos Ossos", "ossos", m2E, 1, 1, 3, "O Homem da Cicatriz", 60, 6, "cicatriz", "#c0392b", "Uma cortina de nevoa cobre o chao de ossadas. De tras de um monte ergue-se um guerreiro alto com armadura remendada de soldados caidos e uma cicatriz no rosto."])

  // ==========================================
  // CAPITULO 3A: AS ESCADAS NATURAIS
  // Bioma: granito (encosta de montanha cinzenta em degraus)
  // Adversario: Guardas do Degrau de Granito
  // ==========================================
  local m3A = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,4,0,0,1,0,3,3,0,1,0,0,4,0,1],
    [1,1,1,0,0,1,1,0,0,1,1,0,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,3,0,0,0,2,2,2,2,0,0,0,3,0,1],
    [1,0,0,0,1,1,2,0,0,2,1,1,0,0,0,1],
    [1,0,0,0,1,1,2,4,0,2,1,1,0,0,0,1],
    [1,1,1,0,0,0,2,2,2,2,0,0,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,0,0,0,0,0,0,0,1,1,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["3A", "Capitulo 3A - As Escadas Naturais", "granito", m3A, 1, 1, 3, "Guardas do Degrau", 55, 5, "bandoleiro", "#e8473e", "Degraus largos e irregulares esculpidos pelo tempo sobem em direcao as nuvens baixas de Har Sinai. Cinco homens de capas gastas bloqueiam o patamar."])

  // ==========================================
  // CAPITULO 5B: O NINHO DAS HARPIAS (BOSS CHARCHAM)
  // Bioma: penhasco (penhascos negros sobre o abismo)
  // Chefe Oficial: Charcham (Senhor do Penhasco)
  // ==========================================
  local m5B = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,0,2,2,2,2,0,0,1,1,0,1],
    [1,0,1,4,0,3,2,0,0,2,3,0,4,1,0,1],
    [1,0,1,0,0,0,2,0,0,2,0,0,0,1,0,1],
    [1,0,0,0,1,1,2,0,0,2,1,1,0,0,0,1],
    [1,2,2,2,2,0,0,0,0,0,0,2,2,2,2,1],
    [1,0,0,0,1,1,0,4,0,0,1,1,0,0,0,1],
    [1,0,3,0,0,0,0,0,0,0,0,0,0,3,0,1],
    [1,0,1,0,0,0,1,1,1,1,0,0,0,1,0,1],
    [1,0,1,1,0,0,0,0,0,0,0,0,1,1,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["5B", "Capitulo 5B - O Ninho das Harpias", "penhasco", m5B, 1, 1, 3, "Boss: Charcham", 110, 7, "charcham", "#9b42f5", "No terraço natural cercado por penhascos negros e penas escuras, ergue-se Charcham, Senhor do Penhasco, envolto em asas negras desafiando o peregrino."])

  // ==========================================
  // CAPITULO 6: CONVERGENCIA EM EMAUS (CHEFE DA GUARDA)
  // Bioma: emaus (vilarejo sagrado e vau de Jaboque)
  // Chefe Oficial: Mal'ach HaRashi
  // ==========================================
  local m6 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,0,3,0,1,4,0,1,0,3,0,1,0,1],
    [1,0,1,0,0,0,1,0,0,1,0,0,0,1,0,1],
    [1,0,0,0,1,1,1,0,0,1,1,1,0,0,0,1],
    [1,2,2,2,2,2,2,0,0,2,2,2,2,2,2,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,3,0,1,1,0,4,0,0,1,1,0,3,0,1],
    [1,0,0,0,1,1,0,0,0,0,1,1,0,0,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,1,0,1],
    [1,0,1,0,0,0,0,4,0,0,0,0,0,1,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["6", "Capitulo 6 - O Sol de Emaus: Vau de Jaboque", "emaus", m6, 1, 1, 3, "Mal'ach HaRashi", 150, 8, "malach", "#ffbe26", "Na penumbra do vau de Jaboque, Guer e testado pelo temido capitao da guarda celestial Mal'ach HaRashi antes de receber as novas armas sagradas do Melech."])

  // ==========================================
  // CAPITULO 10D: A CLAREIRA DO URSO (BOSS KANNA)
  // Bioma: floresta (floresta densa e clareira de terra batida)
  // Chefe Oficial: Kanna (Sombra do Deserto)
  // ==========================================
  local m10D = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,3,0,1,1,0,3,0,1,1,0,1],
    [1,0,1,4,0,0,0,0,0,0,0,0,4,1,0,1],
    [1,0,0,0,0,2,2,2,2,2,2,0,0,0,0,1],
    [1,1,1,0,0,2,0,0,0,0,2,0,0,1,1,1],
    [1,0,0,0,3,2,0,4,0,0,2,3,0,0,0,1],
    [1,1,1,0,0,2,0,0,0,0,2,0,0,1,1,1],
    [1,0,0,0,0,2,2,2,2,2,2,0,0,0,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,1,0,1],
    [1,0,1,1,0,0,0,0,0,0,0,0,1,1,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["10D", "Capitulo 10D - A Clareira do Urso", "floresta", m10D, 1, 1, 3, "Boss: Kanna", 145, 9, "kanna", "#3a2a1d", "Na clareira de arvores arranhadas, a criatura ancestral de quatro patas ergue-se com pelagem de fumaca e olhos claros: Kanna, o limite antes de Emek Tzel."])

  // ==========================================
  // CAPITULO 11: EMEK TZEL (VALE DA SOMBRA E DA MORTE)
  // Bioma: trevas (abismo escuro, névoa densa e escuridão física)
  // Adversario: Guardiao do Monte (Leao / Urso)
  // ==========================================
  local m11 = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,0,2,2,0,0,1,1,1,0,1],
    [1,0,1,4,0,0,0,2,2,0,0,0,4,1,0,1],
    [1,0,1,0,3,3,0,0,0,0,3,3,0,1,0,1],
    [1,0,0,0,0,0,2,2,2,2,0,0,0,0,0,1],
    [1,2,2,2,0,0,2,0,0,2,0,0,2,2,2,1],
    [1,0,0,0,0,0,2,4,0,2,0,0,0,0,0,1],
    [1,0,3,0,1,1,2,2,2,2,1,1,0,3,0,1],
    [1,0,0,0,1,1,0,0,0,0,1,1,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,6,0,0,0,0,0,0,5,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
  camarasLista.push(["11", "Capitulo 11 - Emek Tzel: O Vale sem Estrelas", "trevas", m11, 1, 1, 3, "Guardiao do Monte", 90, 8, "fera", "#100d1c", "A escuridao e uma barreira fisica. Guiado pela Lamparina e pelo Azeite de Galed, Guer deve atravessar as fendas enfrentando a provacao de Har HaZeitim."])  if camarasGerarRestantes != null then camarasGerarRestantes() end
  if camarasCenasRegistrar != null then camarasCenasRegistrar() end
end

camarasGet = function(id)
  if camarasLista.length == 0 then camarasInit() end
  for i = 0 to camarasLista.length - 1
    if camarasLista[i][0] == id then return camarasLista[i] end
  end
  return null
end

camaraAtualId = "1"
camaraBiomaAtual = "hevel"
camaraIntroAtual = ""

// Carrega câmara no motor principal
camaraCarregar = function(id)
  camarasInit()
  local c = camarasGet(id)
  if c == null then return false end
  camaraAtualId = c[0]
  uiCamName = c[1]
  camaraBiomaAtual = c[2]
  camaraIntroAtual = c[12]
  if id == "C_3D" and puzzleMapaIniciar != null then
    puzzleMapaIniciar("C_3D", [[4, 4], [7, 4], [10, 4]])
  end
  if id == "C_4C" and puzzleMapaIniciar != null then
    puzzleMapaIniciar("C_4C", [])
  end
  if id == "C_5C" and puzzleMapaIniciar != null then
    puzzleMapaIniciar("C_5C", [])
  end
  if id == "C_7A" and puzzleMapaIniciar != null then
    puzzleMapaIniciar("C_7A", [])
  end


  // Copia a matriz 16x14 do mapa
  map = []
  local raw = c[3]
  for y = 0 to 13
    local row = []
    for x = 0 to 15
      row.push(raw[y][x])
    end
    map.push(row)
  end

  px = c[4]
  py = c[5]
  ax = px
  ay = py
  sparks = 0
  total = c[6]
  won = false
  bossDone = false
  hist = []
  anim = 0
  face = 0
  t = 0
  state = "game"

  // Configura atributos exclusivos do adversario da camara
  bsBossName = c[7]
  bsBossHpMax = c[8]
  bsBossHab = c[9]
  bsBossSprite = c[10]
  bsBossColor = c[11]
  // Capitulo 11: o guardiao do monte e o Leao (trilha direita) ou o Urso (trilha esquerda)
  if bsBossSprite == "fera" then
    if random.next() < 0.5 then
      bsBossSprite = "urso"
      bsBossName = "O Urso"
    else
      bsBossSprite = "leao"
      bsBossName = "O Leao"
    end
  end

  bossDone = c[8] <= 0
  if camarasGet("B" + id) != null and id.substring(0, 1) != "B" then
    bossDone = true
    for yy = 0 to 13
      for xx = 0 to 15
        if map[yy][xx] == 6 then map[yy][xx] = 0 end
      end
    end
  end
  camaraGuarda = true
  if camarasLivroGet != null then
    if camarasLivroGet(id) != null then camaraGuarda = false end
  end
  if id.substring(0, 1) == "B" then camaraGuarda = false end
  if uiInitCamEnemies != null then uiInitCamEnemies() end
  return true
end
