// ===== DADOS GLOBAIS DE CAPITULOS (3 AO 12) — A ULTIMA JORNADA =====
// Autoridade: Gileade | Manual do Desenvolvedor v1.7
// Sintaxe 100% compativel com microScript 2.0 (sem ponto-e-virgula e sem bloco object)
// Estrutura de cada capitulo: [id, nome, mes, ano, narrativa[], puzzleNome, puzzleDesc, puzzleOrdem[], puzzleOpcoes[], inimigoNome, inimigoHp, inimigoHab, proxCap[], recompensaItem]

jornadaCapitulos = []

jornadaDadosInit = function()
  jornadaCapitulos = []

  // 3A
  local n3A = [
    "O mes de Sivan trouxe o cheiro de pedra aquecida e um silencio atento. Uma encosta de granito cinzento subia em degraus largos talhados pelo tempo.",
    "Num patamar, uma senhora de cabelos brancos tentava erguer um fardo de la molhada. Ao lado, uma bolsinha de couro aberta mostrava moedas sob a luz difusa.",
    "A senhora nao pediu ajuda; apenas olhou para Guer e para a bolsa. O granito calou-se esperando o gesto do peregrino."
  ]
  jornadaCapitulos.push(["3A", "As Escadas Naturais", "Sivan", "Ano 26 do Sexto Milenio", n3A, "A Oferta do Tecelao", "Auxilie a carregar o fardo sem ceder a tentacao de recolher a bolsa esquecida.", ["AJUDAR COM O FARDO"], ["PEGAR A BOLSA", "IGNORAR E SEGUIR", "AJUDAR COM O FARDO"], "Guardas do Degrau de Granito", 55, 5, ["4A", "4B"], null])

  // 3B
  local n3B = [
    "Guer encontra um pastor com o olhar aflito nas colinas verdes. Ele havia perdido uma ovelha e pediu a ajuda do viajante.",
    "Guer pensou no que ouvira em Ir Hevel: por que arriscar noventa e nove por apenas uma? Olhando as pegadas na terra, entendeu que a resposta nao estava na matematica."
  ]
  jornadaCapitulos.push(["3B", "O Pastor e a Ovelha Perdida", "Sivan", "Ano 26 do Sexto Milenio", n3B, "O Fio e a Rocha", "Ligue os pontos de apoio sobre a ravina para resgatar a ovelha desgarrada.", ["RAVINA SUL", "PEDRA FIRME", "RESGATE DO CORDEIRO"], ["VOLTAR AO REBANHO", "RAVINA SUL", "PEDRA FIRME", "RESGATE DO CORDEIRO"], "Ladroes de Rebanho", 58, 5, ["4A", "4B"], "cajado"])

  // 3C
  local n3C = [
    "As nuvens viraram chao. Guer entrou no plato como quem atravessa um veu de algodao umido.",
    "Uma mulher ajoelhada sobre uma esteira ordenava oferendas ao redor de um cesto: pao de cevada, odre, perfume, pulseira de prata, espelho e figos secos.",
    "Guer compreendeu a licao silenciosa: o que alimenta e o que apenas brilha."
  ]
  jornadaCapitulos.push(["3C", "O Plato das Nuvens Baixas", "Sivan", "Ano 26 do Sexto Milenio", n3C, "O Cesto e o Cantico", "Separe os itens de puro sustento dos adornos de ostentacao vazia.", ["PAO DE CEVADA", "ODRE DE AGUA", "FIGOS SECOS"], ["PULSEIRA DE PRATA", "PAO DE CEVADA", "ESPELHO DE BRONZE", "ODRE DE AGUA", "FIGOS SECOS"], "Bando do Plato", 60, 6, ["4A", "4B"], null])

  // 3D
  local n3D = [
    "O chao esquentou sob as sandalias antes que Guer visse o fogo. Uma fenda profunda expunha um brilho alaranjado de calor intenso.",
    "A trilha ladeava o abismo por uma cornija tao estreita que so cabia um pe por vez. Na pedra lia-se: 'Estreita e a porta, e poucos a encontram.'"
  ]
  jornadaCapitulos.push(["3D", "A Fenda de Fogo", "Sivan", "Ano 26 do Sexto Milenio", n3D, "A Porta Estreita do Vento", "Escolha a sequencia exata de pisadas firmes para vencer a cornija sob rajadas de vento.", ["PASSO CURTO", "CORPO INCLINADO", "EQUILIBRIO NA ROCHA"], ["CORRER AS CEGAS", "PASSO CURTO", "CORPO INCLINADO", "EQUILIBRIO NA ROCHA"], "Guerreiros da Fenda", 62, 6, ["4C", "4D"], null])

  // 3E
  local n3E = [
    "No flanco do monte, espinheiros ardiam em chamas amarelas sem se consumir. O ar tinha aroma de incenso sagrado.",
    "Duas trouxas repousavam sobre uma laje: uma enorme de vasos de ouro e roupas finas, e outra modesta com pao, odre e linho. Dizia a madeira: 'So passa quem leva o que pode carregar.'"
  ]
  jornadaCapitulos.push(["3E", "O Jardim de Espinhos Embrasados", "Sivan", "Ano 26 do Sexto Milenio", n3E, "As Maos Vazias", "Renuncie ao fardo da cobica para atravessar o fogo sem ser detido.", ["TROUXA PEQUENA DE LINHO"], ["TROUXA DE OURO", "VASOS DE PRATA", "TROUXA PEQUENA DE LINHO"], "Salteadores dos Espinheiros", 65, 6, ["4C", "4E"], null])

  // 4A
  local n4A = [
    "Tamuz chegou com sol inclemente. O ar tremia sobre a areia e o horizonte desmanchava-se em lagos de prata.",
    "Uma lona refletia luz como espelho. Diante dela, um cajado fincado projetava sombra com marcas horarias: 'Quem segue a sombra certa nunca anda perdido.'"
  ]
  jornadaCapitulos.push(["4A", "A Tenda de Lona Prateada", "Tamuz", "Ano 26 do Sexto Milenio", n4A, "A Sombra do Cajado", "Alinhe a direcao da marcha conforme a projecao da sombra das horas.", ["SOMBRA DA SEXTA HORA"], ["MIRAGEM DO SUL", "BRILHO DA AREIA", "SOMBRA DA SEXTA HORA"], "Bandoleiros da Areia", 60, 6, ["5A", "5B"], null])

  // 4B
  local n4B = [
    "Em meio as dunas erguia-se um tear solitario de madeira escura com fios vibrando ao vento.",
    "Ao pe dele, cinco lamparinas de barro apagadas com frascos de azeite. Dizia a pedra: 'Quem vigia, acende a tempo.'"
  ]
  jornadaCapitulos.push(["4B", "O Tear de Madeira Antiga", "Tamuz", "Ano 26 do Sexto Milenio", n4B, "Cinco Lampadas na Areia", "Acenda as lamparinas na ordem cerimonial antes que a tempestade se levante.", ["LAMPADA CENTRAL", "LAMPADA ORIENTAL", "LAMPADA OCIDENTAL"], ["LAMPADA CENTRAL", "APAGAR COM AREIA", "LAMPADA ORIENTAL", "LAMPADA OCIDENTAL"], "Vigias da Noite", 62, 6, ["5A", "5B"], null])

  // 4C
  local n4C = [
    "Fios de la vermelhos e brancos presos a espinheiros e pedras desenhavam trilhas divergentes pelo ermo.",
    "No centro de uma planicie, um circulo de pedras secas incompleto esperava pelas pecas corretas sob o lema: 'Lembra-te da Rocha.'"
  ]
  jornadaCapitulos.push(["4C", "A Rota dos Fios Soltos", "Tamuz", "Ano 26 do Sexto Milenio", n4C, "O Circulo das Pedras Secas", "Feche o circulo com as pedras de alianca que apontam para a Rocha Verdadeira.", ["PEDRA BRANCA", "PEDRA DE CANTO", "PEDRA MEMORIAL"], ["PEDRA DE SAL", "PEDRA BRANCA", "PEDRA DE CANTO", "PEDRA MEMORIAL"], "Emboscada dos Fios", 65, 6, ["5C", "5D"], null])

  // 4D
  local n4D = [
    "Um homem com turbante safira vendia promessas baratas sobre pilhas de tapetes.",
    "O mercador estendeu uma balanca de bronze exigindo pesar os pertences de Guer: 'O que for necessario fica contigo, o que for vaidade me pertence.'"
  ]
  jornadaCapitulos.push(["4D", "O Mercador de Miragens", "Tamuz", "Ano 26 do Sexto Milenio", n4D, "O Peso do Alforge", "Mantenha o foco no essencial e dispense os falsos tesouros do mercador.", ["PERGAMINHO", "AGUA E PAO"], ["PERGAMINHO", "JOIAS DE ILUSAO", "AGUA E PAO", "ESPELHOS"], "Capangas do Mercador", 68, 6, ["5C", "5D"], null])

  // 4E
  local n4E = [
    "Um vale de areia avermelhada cortado por um longo fio escarlate atado a estacas altas.",
    "Torres de pedra abrigavam sentinelas que patrulhavam em intervalos rigorosos. Apenas olhos vigilantes poderiam cruzar despercebidos."
  ]
  jornadaCapitulos.push(["4E", "O Vale do Fio Vermelho", "Tamuz", "Ano 26 do Sexto Milenio", n4E, "Vigilia na Fronteira", "Observe o giro das sentinelas e cruze a linha vermelha no momento cego da vigilia.", ["ESPERAR RONDA", "AVANCAR NA PENUMBRA", "ABRIGO DE ROCHA"], ["CORRER EM CAMPO ABERTO", "ESPERAR RONDA", "AVANCAR NA PENUMBRA", "ABRIGO DE ROCHA"], "Sentinelas da Fronteira", 70, 7, ["5E"], null])

  // 5A
  local n5A = [
    "No cume de Har Sinai, exausto, Guer dormiu sobre uma pedra e sonhou com a escadaria que alcancava a Cidade Dourada.",
    "Viu os Mal'ach e o Melech cingido de ouro com diadema real, que o olhou com profundo amor e autoridade. Acordou com o pergaminho aquecido em suas costas."
  ]
  jornadaCapitulos.push(["5A", "A Grande Revelacao", "Av", "Ano 26 do Sexto Milenio", n5A, "O Penhasco Silencioso", "Momento de contemplacao e preparo interior sob o sol que nasce sobre as nuvens.", ["MEDITAR NA PROMESSA"], ["MEDITAR NA PROMESSA"], "Sem Luta", 0, 0, ["6"], null])

  // 5B
  local n5B = [
    "Penhascos negros com ninhos de ossos e panos. Criaturas com asas e rostos humanos cantavam melodias sedutoras com promessas de alivio.",
    "No trono de galhos secos levantou-se uma figura de manto de penas negras e olhos claros: Charcham, Senhor do Penhasco."
  ]
  jornadaCapitulos.push(["5B", "O Ninho das Harpias", "Av", "Ano 26 do Sexto Milenio", n5B, "O Canto das Harpias", "Tape os ouvidos as promessas de falsa gloria e firme os pes na rocha.", ["OUVIR APENAS A VERDADE"], ["SEGUIR AS VOZES DOCES", "OUVIR APENAS A VERDADE", "SUBIR AOS NINHOS"], "Boss: Charcham (Senhor do Penhasco)", 110, 7, ["6"], null])

  // 5C
  local n5C = [
    "Um abismo intransponivel com tabuas apodrecidas suspensas por cordas roidas pelo tempo.",
    "Do outro lado, Charcham recolhia os juramentos quebrados que haviam caido no precipicio, aguardando Guer com sua lamina negra."
  ]
  jornadaCapitulos.push(["5C", "A Ponte de Cordas Puidas", "Av", "Ano 26 do Sexto Milenio", n5C, "A Ponte dos Juramentos", "Identifique as tabuas de sustentacao legitima sem pisar nas ilusoes ocas.", ["TABUA DE CEDRO", "CORDA NOVA", "PASSO FIRME"], ["TABUA RACHADA", "TABUA DE CEDRO", "CORDA NOVA", "PASSO FIRME"], "Boss: Charcham (Guarda da Travessia)", 120, 7, ["6"], null])

  // 5D
  local n5D = [
    "Muralha imensa esculpida com figuras de asas quebradas e a advertencia: 'O orgulho vai adiante da ruina.'",
    "No alto, Charcham abriu suas asas escuras com um riso amargo desafiando o peregrino."
  ]
  jornadaCapitulos.push(["5D", "A Queda dos Anjos", "Av", "Ano 26 do Sexto Milenio", n5D, "A Queda dos Altivos", "Suba pelas plataformas de asas integras sem tocar nos relevos da soberba.", ["ASA DA HUMILDADE", "ASA DO SERVICO", "TOPO DA MURALHA"], ["ASA DO ORGULHO", "ASA DA HUMILDADE", "ASA DO SERVICO", "TOPO DA MURALHA"], "Boss: Charcham (O Altivo)", 125, 7, ["6"], null])

  // 5E
  local n5E = [
    "Colunas de marmore sob nevoa espessa sustentavam as ruinas de um templo onde outrora a presenca habitara.",
    "Ao cruzar o veu rasgado, Charcham surgiu: 'Quem atravessa o veu sem pedir licenca costuma ter pressa ou culpa!'"
  ]
  jornadaCapitulos.push(["5E", "O Templo Esquecido nas Nuvens", "Av", "Ano 26 do Sexto Milenio", n5E, "O Veu do Templo", "Decifre os portais de reverencia para encontrar o caminho ate o confronto decisivo.", ["PORTAL DA REVERENCIA", "ALTAR RECONSTRUIDO"], ["PORTAL DOURADO", "PORTAL DA REVERENCIA", "ALTAR RECONSTRUIDO"], "Boss: Charcham (Guarda do Esquecido)", 130, 7, ["6"], null])

  // 6
  local n6 = [
    "Todas as trilhas convergiram para Emaus. Ao cruzar o vau de Jaboque na penumbra da madrugada, uma figura luminosa ataca Guer: Mal'ach Rashi, testando sua determinacao.",
    "Guer luta por sua vida com bravura. Ferido e exausto, cai no caminho, ate ser socorrido por um homem que o leva a hospedaria.",
    "O hospedeiro sauda o salvador: 'Boa noite, Melech!' Ao partir, o Rei Melech entrega a Guer uma Espada Nova e um Escudo Novo (+2 Ataque, +2 Defesa) e restaura integralmente seu HP."
  ]
  jornadaCapitulos.push(["6", "O Sol de Emaus: Onde os Caminhos se Tornam Um", "Elul", "Ano 26 do Sexto Milenio", n6, "Prova de Emaus", "Reconhecimento da verdadeira soberania e recebimento do novo equipamento de guerra.", ["RECONHECER O REI", "ACEITAR AS ARMAS NOVAS"], ["RECONHECER O REI", "REJEITAR O SUSTENTO", "ACEITAR AS ARMAS NOVAS"], "Chefe de Guarda: Mal'ach HaRashi", 150, 8, ["7A", "7B", "7C", "7D", "7E"], "espada_nova"])

  // 7A
  local n7A = [
    "Planicie de areia vitrificada refletindo o sol como fogo branco. Um rugido distante ecoa no horizonte: Kanna.",
    "Placas reluzentes partiam-se ao toque; apenas as placas foscas sustentavam o peso do homem."
  ]
  jornadaCapitulos.push(["7A", "O Deserto de Vidro", "Tishre", "Ano 26 do Sexto Milenio", n7A, "O Vidro sob o Sol", "Pise apenas nas placas opacas e firmes desviando das miragens frageis.", ["PLACA FOSCA DE OSSO", "PLACA DE GRANITO"], ["ESPELHO DE VIDRO", "PLACA FOSCA DE OSSO", "PLACA DE GRANITO"], "Guerreiros do Vidro", 65, 6, ["8A", "8B"], null])

  // 7B
  local n7B = [
    "Tendas negras dispostas em circulo onde tochas ardiam e sombras se moviam sozinhas.",
    "Guer precisava discernir qual entrada conduzia ao caminho seguro lendo a chama das tochas."
  ]
  jornadaCapitulos.push(["7B", "O Acampamento das Sombras", "Tishre", "Ano 26 do Sexto Milenio", n7B, "Sombras entre Tendas", "Decifre o tremeluzir do fogo legitimo para atravessar o arraial.", ["CHAMA PURA", "PASSAGEM CENTRAL"], ["SOMBRA ENGANOSA", "CHAMA PURA", "PASSAGEM CENTRAL"], "Homens das Sombras", 70, 6, ["8A", "8B"], null])

  // 7C
  local n7C = [
    "Rastros de pilhagem na areia dura: cascos, pegadas de sandalia e sulcos de cargas pesadas roubadas de vilas desoladas."
  ]
  jornadaCapitulos.push(["7C", "A Rota dos Saqueadores", "Tishre", "Ano 26 do Sexto Milenio", n7C, "O Rastro dos Saqueadores", "Siga o rastro verdadeiro da justica evitando as armadilhas deixadas pelos saqueadores.", ["RASTRO DE SANDALIA", "CINZAS FRIAS"], ["RASTRO FALSO", "RASTRO DE SANDALIA", "CINZAS FRIAS"], "Lider dos Saqueadores", 72, 7, ["8C", "8D"], null])

  // 7D
  local n7D = [
    "Dunas de areia purpura onde bandeiras esfarrapadas e ossadas sinalizavam a persistencia dos que cairam."
  ]
  jornadaCapitulos.push(["7D", "As Dunas de Sangue", "Tishre", "Ano 26 do Sexto Milenio", n7D, "Dunas de Sangue", "Trace a linha de memoria das bandeiras para nao afundar nas areias movedicas.", ["BANDEIRA RASGADA", "MARCO DE OSSO"], ["VALE VERMELHO", "BANDEIRA RASGADA", "MARCO DE OSSO"], "Guerreiros Rubros", 78, 7, ["8C", "8D"], null])

  // 7E
  local n7E = [
    "Palmeiras e lago reluzente que pareciam vida, mas guardavam poco de agua enganosa e poco de agua humilde."
  ]
  jornadaCapitulos.push(["7E", "O Oasis Seco", "Tishre", "Ano 26 do Sexto Milenio", n7E, "Oasis Vazio", "Reconheca a fonte modesta que contem a vida real sob as aparencias.", ["POCO MODESTO", "AGUA VERDADEIRA"], ["LAGO DE CRISTAL", "POCO MODESTO", "AGUA VERDADEIRA"], "Guardas da Miragem", 85, 7, ["8E"], null])

  // 8A
  local n8A = [
    "Milhares de laminas enferrujadas fincadas no solo encharcado pelas primeiras chuvas.",
    "Para abrir o portao de pedra era preciso rearranjar espadas na ordem certa da paz."
  ]
  jornadaCapitulos.push(["8A", "O Campo das Espadas Quebradas", "Cheshvan", "Ano 26 do Sexto Milenio", n8A, "As Espadas Quebradas", "Deposite as armas no mecanismo desarmando o portao de guerra.", ["LAMINA EMBOTADA", "BAINHA VAZIA", "CHAVE DE PAZ"], ["LAMINA AFIADA", "LAMINA EMBOTADA", "BAINHA VAZIA", "CHAVE DE PAZ"], "Ladroes do Campo de Guerra", 70, 6, ["9A", "9B"], null])

  // 8B
  local n8B = [
    "Paredoes com nichos de ouro e joias que provocavam o espirito com a comparacao: 'Por que o outro tem e eu nao?'",
    "Um dos objetos trazia um olho gravado: o sinal do desejo que consome a alma."
  ]
  jornadaCapitulos.push(["8B", "A Passagem da Inveja", "Cheshvan", "Ano 26 do Sexto Milenio", n8B, "O Olho da Inveja", "Identifique o artefato da comparacao e recuse toca-lo para passar ileso.", ["IGNORAR A RELIQUIA DO OLHO"], ["TOCAR O CALICE", "PEGAR A COROA", "IGNORAR A RELIQUIA DO OLHO"], "Bando dos Homens Ressentidos", 75, 7, ["9A", "9B"], null])

  // 8C
  local n8C = [
    "Rio barrento e violento atravessado por um fio fino como lamina e pedras submersas traicoeiras."
  ]
  jornadaCapitulos.push(["8C", "O Rio do Fio Cortante", "Cheshvan", "Ano 26 do Sexto Milenio", n8C, "O Fio sobre o Rio", "Equilibre-se nas pedras sem encostar no fio cortante da pressa.", ["PEDRA EMERSA", "PASSO DE PRECISÃO", "MARGEM SEGURA"], ["SEGURAR O FIO", "PEDRA EMERSA", "PASSO DE PRECISÃO", "MARGEM SEGURA"], "Bandoleiros da Floresta", 78, 7, ["9C", "9D"], null])

  // 8D
  local n8D = [
    "Arena desabada com simbolos esquecidos: leao, coroa, balanca, espada e pomba gravados nas pedras."
  ]
  jornadaCapitulos.push(["8D", "A Arena dos Esquecidos", "Cheshvan", "Ano 26 do Sexto Milenio", n8D, "Arena dos Esquecidos", "Ative os marcos na ordem historica da redencao para erguer a grade.", ["POMBA", "BALANCA", "COROA"], ["ESPADAS CRUZADAS", "POMBA", "BALANCA", "COROA"], "Gladiadores Esquecidos", 82, 7, ["9C", "9D"], null])

  // 8E
  local n8E = [
    "Camara funeraria de pedras partidas por luto antigo e coroa de espinhos secos sobre a laje."
  ]
  jornadaCapitulos.push(["8E", "A Tumba do Irmao", "Cheshvan", "Ano 26 do Sexto Milenio", n8E, "A Camara do Irmao", "Reconstitua a frase de perdao e reconciliacao entre as pedras partidas.", ["SOU EU O GUARDA", "DO MEU IRMAO"], ["CULPA ETERNA", "SOU EU O GUARDA", "DO MEU IRMAO"], "Vingadores da Tumba", 85, 7, ["9E"], null])

  // 9A
  local n9A = [
    "Um poco de bordas lisas com agua pura retida em canais gravados com runas: circulo, onda, chama e seta.",
    "Lia-se: 'O que esta selado so se abre a quem sabe esperar.'"
  ]
  jornadaCapitulos.push(["9A", "O Poco Cristalino", "Kislev", "Ano 26 do Sexto Milenio", n9A, "A Fonte Selada", "Gire as rodas das runas para liberar a agua que sacia o peregrino.", ["CIRCULO", "ONDA", "CHAMA", "SETA"], ["CIRCULO", "ONDA", "CHAMA", "SETA", "TREVAS"], "Guardas de Gal'ed", 75, 7, ["10A", "10B"], null])

  // 9B
  local n9B = [
    "Uma rocha lisa como dente fechava o vale com uma tampa runica. Ao pe dela, o jarro de Gal'ed para servir com azeite."
  ]
  jornadaCapitulos.push(["9B", "A Rocha Selada", "Kislev", "Ano 26 do Sexto Milenio", n9B, "O Jarro de Gal'ed", "Colete o oleo gota a gota sem derramar para abrir a fenda da montanha.", ["ENCHER O JARRO", "SERVICO PACIENTE", "UNTO DA RUNA"], ["QUEBRAR A TAMPA", "ENCHER O JARRO", "SERVICO PACIENTE", "UNTO DA RUNA"], "Emboscada das Oliveiras", 80, 7, ["10A", "10B"], null])

  // 9C
  local n9C = [
    "O som de pedras que falavam baixinho levava ate a prensa antiga de basalto: Atzlan.",
    "Capitulo especial de trabalho e colheita: o peregrino prepara as olivas com devocao humilde sem necessidade de confronto armado."
  ]
  jornadaCapitulos.push(["9C", "O Caminho dos Sussurros", "Kislev", "Ano 26 do Sexto Milenio", n9C, "A Prensa de Atzlan", "Mova as pesadas pedras de basalto extraindo a primeira gota de azeite.", ["COLHER AS OLIVAS", "PRENSAR NO BASALTO", "GUARDAR O AZEITE"], ["ABANDONAR A PRENSA", "COLHER AS OLIVAS", "PRENSAR NO BASALTO", "GUARDAR O AZEITE"], "Sem Luta", 0, 0, ["10C", "10D"], "azeite"])

  // 9D
  local n9D = [
    "Um antigo candeeiro de barro apagado guardava um pavio com chama minuscula: 'Leva a chama ate o fim do caminho.'"
  ]
  jornadaCapitulos.push(["9D", "As Ruinas do Testemunho", "Kislev", "Ano 26 do Sexto Milenio", n9D, "A Chama e o Frasco", "Proteja a chama do vento de Kislev com a palma das maos.", ["COBRIR DO VENTO", "PASSO CONSTANTE"], ["SOPRAR O FOGO", "COBRIR DO VENTO", "PASSO CONSTANTE"], "Arqueiros das Ruinas", 85, 7, ["10C", "10D"], null])

  // 9E
  local n9E = [
    "Uma ferida de ouro na rocha levava ate a tenda de Halver. O cego tocou o azeite de Guer: 'Entregar e a metade da luz; a outra e saber a quem.'",
    "Guer recebe a Lamparina e prepara-se para a descida as trevas."
  ]
  jornadaCapitulos.push(["9E", "A Fenda Luminosa", "Kislev", "Ano 26 do Sexto Milenio", n9E, "A Entrega da Luz", "Partilhe o azeite com o Tecelao e receba a Lamparina sagrada.", ["PARTILHAR O AZEITE", "RECEBER A LAMPARINA"], ["GUARDAR O OLEO PARA SI", "PARTILHAR O AZEITE", "RECEBER A LAMPARINA"], "Guardas da Fenda", 90, 7, ["10E"], "lamparina"])

  // 10A
  local n10A = [
    "No olival sombrio, corvos de penas de fumo circundavam as copas. Uma voz rouca descia do alto: Orev, a ave de rapina."
  ]
  jornadaCapitulos.push(["10A", "O Olival Antigo", "Tevet", "Ano 26 do Sexto Milenio", n10A, "As Aves de Orev", "Observe os circulos de voo nos ceus antecipando a investida do predador.", ["VOO EM ESPIRAL", "DESVIO DE RAPINA"], ["FUGIR DESESPERADO", "VOO EM ESPIRAL", "DESVIO DE RAPINA"], "Boss: Orev (Rapina do Monte)", 120, 8, ["11"], null])

  // 10B
  local n10B = [
    "Plataformas sobre o vazio expostas a rajadas brutais de vento. No centro, o corvo tomou a forma de um gigante alado: Orev."
  ]
  jornadaCapitulos.push(["10B", "A Prensa de Pedra", "Tevet", "Ano 26 do Sexto Milenio", n10B, "O Penhasco do Corvo", "Salte entre as plataformas firmes sem ceder a vertigem do abismo.", ["PLATAFORMA CENTRAL", "SALTAR NO VENTO", "LAJE FIRME"], ["SALTO CEGO", "PLATAFORMA CENTRAL", "SALTAR NO VENTO", "LAJE FIRME"], "Boss: Orev (Senhor do Vento)", 140, 8, ["11"], null])

  // 10C
  local n10C = [
    "Nevoa espessa onde passos pareciam pisar em lembrancas de Ir Hevel e Bet Chai. Capitulo de oracao e entrega sem combate."
  ]
  jornadaCapitulos.push(["10C", "O Monte das Memorias", "Tevet", "Ano 26 do Sexto Milenio", n10C, "A Nevoa sem Passos", "Guarde as lembrancas de fe e liberte os ressentimentos do passado.", ["ABRAÇAR A MISSAO", "DEIXAR O MEDO PARA TRAS"], ["VOLTAR A IR HEVEL", "ABRAÇAR A MISSAO", "DEIXAR O MEDO PARA TRAS"], "Sem Luta", 0, 0, ["11"], null])

  // 10D
  local n10D = [
    "Pegadas com garras fundas e arvores riscadas. No centro, a sombra de quatro patas ergueu-se com olhos brilhantes: Kanna."
  ]
  jornadaCapitulos.push(["10D", "A Clareira do Urso", "Tevet", "Ano 26 do Sexto Milenio", n10D, "A Sombra de Kanna", "Identifique as marcas de territorio e encare a fera sem recuar.", ["FIRMAR O ESCUDO", "LEITURA DAS GARRAS"], ["TREMER NA PENUMBRA", "FIRMAR O ESCUDO", "LEITURA DAS GARRAS"], "Boss: Kanna (Sombra do Deserto)", 145, 9, ["11"], null])

  // 10E
  local n10E = [
    "Poco circular no coracao da montanha de onde brotava luz dourada. No trono de areia, a sombra de Kanna bradou seu desafio final."
  ]
  jornadaCapitulos.push(["10E", "A Fonte de Luz Liquida", "Tevet", "Ano 26 do Sexto Milenio", n10E, "O Trono de Areia", "Encha a lamparina com luz liquida e enfrente o guardiao do vale.", ["GUARDAR A LUZ LIQUIDA", "EMPUNHAR A ESPADA"], ["COBIÇAR O TRONO", "GUARDAR A LUZ LIQUIDA", "EMPUNHAR A ESPADA"], "Boss: Kanna (Senhor das Sombras)", 160, 9, ["11"], null])

  // 11
  local n11 = [
    "Guer chega a borda de Gal'ed diante da fenda colossal onde o ceu e engolido por nevoa fisica e fria: Ge Tzalmavet.",
    "Sem a Lamparina e o Azeite, o terror ancestral o impede de dar um passo. A luz e o unico escudo contra o abismo.",
    "No Har HaZeitim, Guer enfrenta a provacao decisiva da colheita contra as feras da montanha."
  ]
  jornadaCapitulos.push(["11", "Emek Tzel: O Vale da Sombra e da Morte", "Shevat", "Ano 26 do Sexto Milenio", n11, "A Prova da Luz em Gal'ed", "Escolha a trilha da colheita no Monte das Oliveiras.", ["SUBIR HAR HAZEITIM", "COLHER AS OLIVAS", "ACENDER A LAMPARINA"], ["SUBIR HAR HAZEITIM", "RETROCEDER COM MEDO", "COLHER AS OLIVAS", "ACENDER A LAMPARINA"], "Guardiao do Monte (Leao ou Urso)", 90, 8, ["12"], null])

  // 12
  local n12 = [
    "Guer sobe a grande escadaria e cruza os portoes reluzentes de Ir Zahav. Diante do posto de guarda, Mal'ach HaRashi o interroga: 'Quem es e o que buscas?'",
    "Guer e conduzido perante o Trono Supremo. 'Todos de pe, porque entrara o Melech! O Eterno!' Ao lado do Rei esta Menachem, e na acusacao, Maktreg.",
    "O Melech abre o Livro das Obras. O pergaminho e estendido revelando cada escolha da peregrinacao. O Contador Oculto e finalmente revelado perante toda a corte celestial!"
  ]
  jornadaCapitulos.push(["12", "Portoes da Cidade Dourada e o Tribunal do Rei", "Adar", "Ano 26 do Sexto Milenio", n12, "O Livro Aberto no Tribunal", "Apresente o pergaminho e responda com sinceridade ao julgamento do Melech.", ["ENTREGAR O PERGAMINHO", "CONFISSÃO DA VERDADE"], ["OCULTAR FALHAS", "ENTREGAR O PERGAMINHO", "CONFISSÃO DA VERDADE"], "Tribunal do Rei (Pesagem da Alma)", 0, 0, [], null])
end

jornadaFindCap = function(capId)
  if jornadaCapitulos.length == 0 then jornadaDadosInit() end
  for i = 0 to jornadaCapitulos.length - 1
    if jornadaCapitulos[i][0] == capId then return jornadaCapitulos[i] end
  end
  return null
end
