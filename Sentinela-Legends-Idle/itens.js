// Notas de item por campeão. Simula o conjunto de itens inteiro, trocando uma peça de cada vez.
// Duas contas: "farm" (velocidade de limpar bandos comuns) e "poder" (dano + resistência, ajustada pelo Poder que o jogo mostra).
const SENT_ITENS = (() => {
  'use strict';
  // multiplicadores da classe: habilidade, ataque básico, efeito de item
  // Limite por golpe dos itens que batem pela vida do alvo, como aparece na wiki (na tela, no nível do item).
  const TETO = { 'voltaic-cyclosword': 368, 'divine-sunderer': 515, 'madreds-bloodrazor': 309, 'blade-of-the-ruined-king': 184, eclipse: 368, 'prowlers-claw': 551, 'zazzaks-realmspike': 300, 'kinkou-jitte': 644, 'hellfire-hatchet': 368, 'liandrys-torment': 104 };
  const CLS = { ahri: [2.2, .5, 1], 'aurelion-sol': [2.2, .5, 1], braum: [2.2, .5, 1], darius: [2.6, .5, .5], draven: [1, 1, 1], ezreal: [1, 1, 1], galio: [2.4, .5, 1], garen: [2.6, .5, .5], irelia: [2.6, .5, .5], katarina: [2.6, .5, .5], locke: [2, .5, 1], lulu: [2.2, .5, 1], lux: [2.2, .5, 1], singed: [2.4, .5, 1], sion: [2.4, .5, .5], twitch: [1, 1, 1], yasuo: [1, 1, 1], yone: [1, 1, 1], zeri: [1, 1, 1] };
  const LONGE = new Set(['ahri', 'aurelion-sol', 'draven', 'ezreal', 'locke', 'lulu', 'lux', 'twitch', 'zeri']);
  // por habilidade: dano fixo (tela do nível 100), AP, AD, AD de bônus, vida de bônus, alvos, recarga (-1 = a cada ataque, 0 = segue a velocidade de ataque)
  const K = {
    ahri: [[220, 1, 0, 0, 0, 3, 7], [300, 1.2, 0, 0, 0, 1.2, 6], [200, .85, 0, 0, 0, 1, 12], [1125, 3.15, 0, 0, 0, 1, 120]],
    'aurelion-sol': [[131, .25, 0, 0, 0, 2.5, 1.75], [190, .65, 0, 0, 0, 3, 9], [540, 1, 0, 0, 0, 2.5, 6], [250, .7, 0, 0, 0, 4, 90]],
    braum: [[210, 0, 0, 0, .025, 1, 6.5], [250, .6, 0, 0, 0, 4, 115]],
    darius: [[33, 0, 0, .25, 0, 2.5, 1], [140, 0, 1.3, 0, 0, 2.5, 5.25], [0, 0, .55, 0, 0, 1, 5], [300, 0, 0, .9, 0, 1, 60]],
    draven: [[55, 0, 0, 1.05, 0, 1, -1], [180, 0, 0, .5, 0, 3, 13], [480, 0, 0, 2.1, 0, 3, 90]],
    ezreal: [[95, .4, 1.3, 0, 0, 1, 3], [245, 1, 0, 1.15, 0, 1, 6], [230, .75, 0, .6, 0, 1, 14], [300, 1.1, 0, 1, 0, 4, 95]],
    galio: [[126, .4, 1, 0, 0, 3, 3], [325, .7, 0, 0, 0, 3, 8], [90, .6, 0, 0, 0, 3, 15], [164, .8, 0, 0, 0, 3, 8], [250, .7, 0, 0, 0, 4, 150]],
    garen: [[120, 0, .5, 0, 0, 1, 8], [104, 0, 3.9, 0, 0, 3.5, 6.75], [400, 0, 0, 0, 0, 1, 100]],
    irelia: [[150, 0, .8, 0, 0, 1, 1.6], [120, 1.5, 1.2, 0, 0, 2.5, 14], [190, 1, 0, 0, 0, 2.5, 11.5], [200, 1, 0, 0, 0, 3.5, 105]],
    katarina: [[160, .7, 0, .6, 0, 3.5, 3.5], [185, .4, 0, 0, 0, 3, 6], [50, .25, .4, 0, 0, 1, 3], [570, 2.85, 0, 2.4, 0, 3, 40]],
    locke: [[342, 1.9, 0, 0, 0, 3, 7], [170, .9, 0, 0, 0, 3, 6.5], [225, .6, 0, 0, 0, 3.5, 100]],
    lulu: [[248, .75, 0, 0, 0, 2.5, 7], [190, .5, 0, 0, 0, 1, 8.5]],
    lux: [[219, .35, 0, 0, 0, 1, 2.5], [200, .75, 0, 0, 0, 2, 10], [215, .8, 0, 0, 0, 3.5, 8.5], [400, 1.2, 0, 0, 0, 4, 50]],
    singed: [[50, .425, 0, 0, 0, 3.5, 1], [200, .55, 0, 0, 0, 1, 8.5]],
    sion: [[285, 0, 2.1, 0, 0, 3.5, 7], [140, .4, 0, 0, .1, 3, 12], [170, .55, 0, 0, 0, 1.5, 9], [300, 0, 0, .4, 0, 3.5, 100]],
    twitch: [[55, .18, 0, 0, 0, 3, 1], [230, 2.1, 0, 2.1, 0, 4, 9]],
    yasuo: [[95, 0, 1, 0, 0, 2, 0], [115, .6, 0, .2, 0, 1, 1.5], [350, 0, 0, 1.5, 0, 3, 50]],
    yone: [[100, 0, 1.05, 0, 0, 2, 0], [260, 0, 0, 0, 0, 2.5, 8], [300, 0, .8, 0, 0, 1.5, 13], [400, 0, 0, .8, 0, 3.5, 100]],
    zeri: [[34, 0, 1.08, 0, 0, 1.2, -1], [327, 1.1, 0, 0, 0, 1, 5], [150, .5, 1, 0, 0, 1.3, 9], [100, .6, 0, 0, 0, 1.3, 12], [250, 1.1, 0, .6, 0, 4.5, 75]]
  };
  const CONTATO = { braum: [80, 0], irelia: [67, 0], locke: [60, .15], lulu: [129, .15] };
  /* Efeitos. Números da tela na faixa do item; a conta divide pela escala.
     h: a cada ataque [fixo, AP, AD, vida máx. do alvo, alvos]   e: de tempos em tempos [fixo, AP, AD, vida máx. do alvo, alvos, segundos]
     l: Lâmina Arcana [fixo, AP, AD base, vida do alvo]           q: queima por habilidade, por segundo [fixo, AP, vida do alvo, alvos]
     m: dano a mais em tudo; mh: só habilidade; mc: só elite e chefe; x: atributos a mais; d: vida efetiva a mais (base); r: parte à distância
     w: o porquê, em linguagem simples */
  const F = {
    'the-collector': { m: .05, w: 'Mata na hora monstro comum com pouca vida, e esse abate ainda rende 3% mais ouro.' },
    'seraphs-embrace': { x: { AP: 22 }, w: 'Transforma mana em mais poder de habilidade.' },
    'archangels-staff': { x: { AP: 8 }, w: 'Transforma mana em poder de habilidade e ainda evolui.' },
    'demonic-embrace': { x: { APp: .06 }, w: 'Quanto mais ferido o campeão, mais forte ele bate.' },
    'atmas-reckoning': { x: { crit: 5 }, w: 'A vida que ele dá também vira chance de crítico.' },
    'navori-flickerblade': { x: { AH: 22 }, w: 'Cada ataque adianta a recarga das habilidades.' },
    'zhonyas-hourglass': { d: 250, w: 'Salva da morte uma vez a cada 2 minutos.' },
    'guardian-angel': { d: 300, w: 'Revive em vez de morrer, então a caçada não para.' },
    'stormsurge': { mc: .05, w: 'Solta um raio forte em elite e chefe.' },
    'winters-approach': { d: 75, w: 'A mana que ele junta vira vida.' },
    'fimbulwinter': { d: 230, w: 'A mana vira vida e ainda dá escudo em luta com chefe.' },
    'axiom-arc': { x: { AH: 5 }, w: 'Cada abate adianta a ultimate.' },
    'immortal-shieldbow': { d: 250, w: 'Dá um escudo grande quando a vida fica baixa.' },
    'maw-of-malmortius': { d: 150, w: 'Segura o dano mágico quando a vida fica baixa.' },
    'steraks-gage': { x: { AD: 48 }, d: 100, w: 'Soma metade do ataque base como dano extra.' },
    'warmogs-armor': { d: 120, w: 'É o item que mais dá vida.' },
    'overlords-bloodmail': { x: { AD: 14 }, w: 'Transforma vida em dano de ataque.' },
    'dusk-and-dawn': { l: [0, .1, .75, 0], w: 'Depois de cada habilidade, o próximo ataque bate bem mais forte.' },
    'rod-of-ages': { x: { AP: 27, HP: 90 }, w: 'Fica mais forte a cada minuto de caçada, até 10 vezes. Combina com deixar rodando.' },
    'void-staff': { m: .02, w: 'Ignora boa parte da resistência mágica dos monstros.' },
    'bloodsong': { l: [0, 0, 1, 0], m: .04, w: 'Marca o alvo para ele levar mais dano.' },
    'rapid-firecannon': { e: [74, 0, 0, 0, 1, 8], w: 'Aumenta o alcance e carrega golpes mais fortes.' },
    'rabadons-deathcap': { x: { APp: .3 }, w: 'Aumenta todo o poder de habilidade em 30%, contando o dos outros itens.' },
    'ionic-spark': { h: [138, 0, 0, 0, 4, .25], w: 'A cada 4 ataques solta um raio que pega até 4 monstros.' },
    'rylais-crystal-scepter': { d: 60, w: 'As habilidades deixam os monstros lentos, então ele apanha menos.' },
    'sundered-sky': { e: [0, 0, .8, 0, 1, 4], d: 80, w: 'O primeiro golpe em cada monstro é crítico garantido e cura.' },
    'shadowflame': { m: .07, w: 'Bate 20% mais forte em monstro que já está ferido.' },
    'stormrazor': { e: [184, 0, 0, 0, 1, 8], w: 'Carrega choques que somam dano no ataque.' },
    'voltaic-cyclosword': { e: [0, 0, 0, .06, 1, 7], x: { LET: 6 }, w: 'Andar entre os bandos carrega um golpe bem forte.' },
    'essence-reaver': { l: [25, 0, 1.25, 0], w: 'Depois de cada habilidade o próximo ataque bate mais forte e devolve mana.' },
    'trinity-force': { l: [0, 0, 2, 0], w: 'Depois de cada habilidade o próximo ataque bate muito mais forte.' },
    'lich-bane': { l: [0, .45, .75, 0], w: 'Depois de cada habilidade o próximo ataque bate muito mais forte.' },
    'iceborn-gauntlet': { l: [0, 0, 1.5, 0], d: 60, w: 'Depois de cada habilidade o próximo ataque bate mais forte e deixa o grupo lento.' },
    'divine-sunderer': { l: [0, 0, 1.8, .05], d: 100, w: 'Depois de cada habilidade o próximo ataque bate muito mais forte e cura.' },
    'night-harvester': { e: [294, .4, 0, 0, 2.5, 7], w: 'Solta um dano extra alto em cada monstro novo, ótimo para limpar grupo.' },
    'reapers-toll': { h: [0, 0, 0, .012, 1], x: { AS: 15 }, w: 'Cada ataque tira uma parte da vida máxima do monstro.' },
    'madreds-bloodrazor': { h: [0, 0, 0, .04, 1], w: 'Cada ataque tira 4% da vida máxima do monstro.' },
    'blade-of-the-ruined-king': { h: [0, 0, 0, .05, 1], w: 'Cada ataque tira uma fatia da vida atual do monstro.' },
    'flesheater': { m: .06, w: 'Vai quebrando a defesa do monstro a cada golpe.' },
    'actualizer': { mh: .1, x: { AH: 6 }, w: 'Gasta mana para as habilidades baterem mais e voltarem antes.' },
    'heartsteel': { x: { HP: 400 }, e: [180, 0, 0, 0, 1, 30, .06], mcSo: 1, w: 'Junta até 400 de vida por caçada em líder, elite e chefe (cresce com o nível). Zera ao morrer ou trocar de zona.' },
    'crown-of-the-shattered-queen': { d: 150, w: 'Segura quase todo o primeiro golpe de elite e chefe.' },
    'anathemas-chains': { d: 120, w: 'Apanha 30% menos de um elite ou chefe.' },
    'dead-mans-plate': { e: [44, 0, 1, 0, 1, 7], w: 'Andar entre os bandos carrega um golpe forte.' },
    'protoplasm-harness': { d: 200, w: 'Cura bastante quando a vida fica baixa.' },
    'duskblade-of-draktharr': { mc: .12, w: 'As habilidades batem mais forte em elite e chefe.' },
    'riftmaker': { m: .07, w: 'O dano vai subindo enquanto a luta dura, e ainda cura.' },
    'runecarver': { e: [110, .12, 0, 0, 1.5, 3], w: 'Lança projéteis sozinho enquanto ele luta.' },
    'black-cleaver': { m: .07, w: 'Vai quebrando a armadura do monstro a cada golpe.' },
    'deaths-dance': { d: 150, w: 'Divide o dano recebido, então ele aguenta mais.' },
    'nashors-tooth': { h: [28, .15, 0, 0, 1], w: 'Cada ataque soma dano mágico que cresce com o poder de habilidade.' },
    'unending-despair': { e: [0, 0, 0, 0, 4, 4, 0, .03], d: 100, w: 'Fere os monstros em volta e cura com isso.' },
    'malady': { h: [17, .1, 0, 0, 1], m: .03, w: 'Cada ataque soma dano mágico e enfraquece a defesa do monstro.' },
    'eclipse': { e: [0, 0, 0, .08, 1, 6], d: 80, mcSo: 1, w: 'Tira um pedaço da vida de elite e chefe e dá escudo.' },
    'ludens-echo': { e: [138, .05, 0, 0, 5, 12], w: 'As habilidades soltam 6 ecos que acertam o grupo todo.' },
    'sunfire-aegis': { e: [36, 0, 0, 0, 3, 1, 0, .025], w: 'Queima sem parar todos os monstros em volta.' },
    'hollow-radiance': { e: [21, 0, 0, 0, 3, 1, 0, .0125], w: 'Queima sem parar todos os monstros em volta.' },
    'hemomancers-helm': { d: 200, w: 'Cura com o dano causado, então ele não precisa parar.' },
    'atmas-impaler': { x: { AD: 28 }, w: 'Transforma vida em dano de ataque.' },
    'shield-of-molten-stone': { d: 150, w: 'Multiplica a armadura e bloqueia ataques.' },
    'cloak-of-starry-night': { d: 100, w: 'Segura muito dano mágico.' },
    'sword-of-the-divine': { m: .06, w: 'Metade dos golpes vira crítico, e os críticos ficam mais fortes.' },
    'hextech-rocketbelt': { e: [150, .15, 0, 0, 3, 50], w: 'Avança no bando soltando foguetes.' },
    'statikk-shiv': { h: [100, 0, 0, 0, 5, .17], w: 'Solta raios que pulam por vários monstros, ótimo contra bandos.' },
    'yun-tal-wildarrows': { x: { crit: 22 }, w: 'Cada ataque aumenta a chance de crítico até o fim da caçada.' },
    'horizon-focus': { mh: .07, w: 'Bate 10% mais forte em alvo acertado de longe.' },
    'endless-hunger': { x: { AH: 12 }, w: 'O dano de ataque também acelera as habilidades.' },
    'force-of-entropy': { d: 40, w: 'Dá muita vida e habilidades mais rápidas.' },
    'galeforce': { e: [645, 0, .5, 0, 1, 30], w: 'Dispara 3 mísseis fortes no monstro mais ferido.' },
    'runaans-hurricane': { h: [0, 0, .6, 0, 1.7], longe: 1, w: 'Cada ataque dispara mais 2 flechas em outros monstros.' },
    'prowlers-claw': { mc: .1, e: [0, 0, 0, .15, 1, 25], mcSo: 1, w: 'Salta em elite e chefe com um golpe forte.' },
    'darksteel-talons': { h: [68, 0, 0, 0, 1], r: .5, w: 'Cada ataque soma dano que ignora a defesa.' },
    'everfrost': { e: [332, .85, 0, 0, 3, 30], w: 'Congela e fere o grupo num cone a cada 30 segundos.' },
    'umbral-glaive': { e: [82, 0, 0, 0, 1, 7], w: 'O primeiro ataque de cada luta dá dano que ignora a defesa.' },
    'opportunity': { x: { LET: 5 }, w: 'Entra em cada bando furando mais a armadura.' },
    'serpents-fang': { e: [0, 0, .6, 0, 1, 2.2], w: 'O primeiro golpe em cada monstro bate 60% mais, e no farm sempre tem monstro novo.' },
    'infinity-edge': { x: { CD: 0 }, w: 'Deixa todos os críticos mais fortes.' },
    'goredrinker': { e: [0, 0, 1.4, 0, 4, 15], d: 120, w: 'Corta todo mundo em volta e cura com isso.' },
    'experimental-hexplate': { x: { AS: 8 }, w: 'Usa a ultimate mais vezes e ataca rápido depois dela.' },
    'hexoptics-c44': { m: .06, w: 'Bate mais forte quanto mais longe o alvo.' },
    'profane-hydra': { h: [0, 0, .4, 0, 2.2], r: .5, w: 'Cada ataque corta também os monstros em volta.' },
    'ravenous-hydra': { h: [0, 0, .4, 0, 2.2], r: .5, w: 'Cada ataque corta os monstros em volta e cura.' },
    'stridebreaker': { h: [0, 0, .4, 0, 2.2], r: .5, w: 'Cada ataque corta também os monstros em volta.' },
    'titanic-hydra': { h: [70, 0, 0, 0, 2], r: .5, w: 'A vida vira dano em área a cada ataque.' },
    'hubris': { x: { AD: 12 }, xc: { AD: 45 }, w: 'Cada elite ou chefe morto aumenta o ataque. Só rende se eles caírem com frequência.' },
    'cosmic-drive': { ms: 3, w: 'Acelera as habilidades e ele corre entre os bandos.' },
    'zazzaks-realmspike': { e: [10, .15, 0, .03, 1, 8], mcSo: 1, w: 'Explode em elite e chefe.' },
    'jaksho-the-protean': { d: 120, w: 'A defesa cresce 30% nas lutas longas.' },
    'gargoyle-stoneplate': { d: 300, w: 'Dá um escudo enorme antes dos golpes mais perigosos.' },
    'kinkou-jitte': { e: [0, 0, 0, .06, 1, 11], w: 'Abre um ponto fraco e o golpe seguinte ignora a defesa.' },
    'knights-vow': { d: 180, w: 'Apanha 14% menos de tudo.' },
    'mejais-soulstealer': { x: { AP: 124 }, ms: 8, w: 'Parece fraco, mas em cerca de 100 abates ganha uns 137 de poder de habilidade. Só zera se morrer ou trocar de caçada.' },
    'dark-seal': { x: { AP: 30 }, w: 'Junta poder de habilidade a cada 5 abates.' },
    'guinsoos-rageblade': { h: [77, 0, 0, 0, 1.2], x: { AS: 28 }, w: 'Ataca cada vez mais rápido, e cada ataque soma dano mágico.' },
    'youmuus-ghostblade': { ms: 6, w: 'Corre mais rápido até o próximo bando.' },
    'sanguine-blade': { x: { AS: 25, LET: 5 }, w: 'Contra poucos monstros, ataca muito mais rápido.' },
    'spear-of-shojin': { x: { AH: 22 }, mh: .07, w: 'As habilidades voltam mais rápido e batem cada vez mais forte.' },
    'lord-dominiks-regards': { mc: .15, w: 'Fura a armadura e bate 15% mais em elite e chefe.' },
    'mortal-reminder': { m: .05, w: 'Fura a armadura, e os críticos deixam o monstro sangrando.' },
    'chempunk-chainsword': { m: .04, w: 'Bate mais forte em monstro com menos da metade da vida.' },
    'morellonomicon': { mh: .12, w: 'As habilidades deixam uma praga que continua ferindo.' },
    'edge-of-night': { d: 70, w: 'Bloqueia um golpe perigoso a cada 40 segundos.' },
    'banshees-veil': { d: 70, w: 'Dá muito poder de habilidade e bloqueia um golpe perigoso.' },
    'wits-end': { h: [83, 0, 0, 0, 1], w: 'Cada ataque soma dano mágico, e ele ataca bem rápido.' },
    'hellfire-hatchet': { q: [0, 0, .015, 2], w: 'As habilidades deixam os monstros queimando.' },
    'bloodletters-curse': { m: .08, w: 'Vai derretendo a resistência mágica do monstro.' },
    'malignance': { x: { AH: 3 }, e: [330, .15, 0, 0, 2, 45], w: 'Usa a ultimate mais vezes, e ela deixa uma área que fere.' },
    'frozen-mallet': { d: 60, w: 'Ataca muito rápido e deixa os monstros lentos.' },
    'manamune': { x: { AD: 22 }, w: 'Transforma mana em dano de ataque e ainda evolui.' },
    'muramana': { x: { AD: 32 }, w: 'Transforma mana em dano de ataque.' },
    'imperial-mandate': { mc: .07, w: 'Faz elite e chefe levarem mais dano.' },
    'black-hole-gauntlet': { e: [450, 0, 0, 0, 4, 30], d: 60, w: 'Puxa o bando inteiro para perto e fere todos.' },
    'abyssal-mask': { mm: .12, w: 'Monstros por perto levam 12% mais dano mágico.' },
    'kraken-slayer': { h: [368, 0, 0, 0, 1, .33], r: .8, w: 'A cada 3 ataques soma um golpe extra bem forte.' },
    'locket-of-the-iron-solari': { d: 80, w: 'Dá escudo antes dos golpes perigosos.' },
    'innervating-locket': { x: { AP: 55 }, d: 80, w: 'Em luta longa, carrega e ganha muito poder de habilidade e um escudo.' },
    'detonation-orb': { mh: .1, w: 'Guarda parte do dano e explode no alvo.' },
    'perplexity': { m: .09, w: 'Fura armadura e resistência mágica ao mesmo tempo e bate mais em monstro com muita vida.' },
    'hextech-gunblade': { e: [400, .3, 0, 0, 1, 60], w: 'Cura com todo dano causado.' },
    'evenshroud': { m: .04, w: 'Quem ele prende leva mais dano.' },
    'chemtech-putrifier': { m: .04, w: 'Depois de curar ou dar escudo, bate mais.' },
    'bastionbreaker': { mc: .08, w: 'Dá um golpe forte em elite e chefe.' },
    'hullbreaker': { mc: .12, w: 'Bate muito mais em elite e chefe.' },
    'turbo-chemtank': { e: [180, 0, 0, 0, 4, 20], ms: 3, w: 'Corre até o bando e solta uma onda que fere todos.' },
    'rite-of-ruin': { x: { crit: 18 }, w: 'Cada habilidade usada aumenta a chance de crítico.' },
    'kaenic-rookern': { d: 150, w: 'Mantém um escudo grande contra dano mágico.' },
    'bloodthirster': { d: 150, w: 'Cura muito a cada ataque e guarda o excesso como escudo.' },
    'spirit-visage': { d: 100, w: 'Toda cura que ele recebe vale 25% mais.' },
    'deathfire-grasp': { e: [0, 0, 0, .15, 1, 90], m: .01, w: 'Tira um pedaço da vida do alvo e bate mais nele por uns segundos.' },
    'terminus': { h: [77, .1, 0, 0, 1], x: { PM: 15, PA: 15 }, w: 'Cada ataque soma dano mágico e vai furando a defesa.' },
    'blackfire-torch': { q: [74, .02, 0, 3], w: 'As habilidades deixam o grupo inteiro queimando.' },
    'liandrys-torment': { q: [0, 0, .02, 3], w: 'As habilidades queimam uma parte da vida máxima de cada monstro.' },
    'cryptbloom': { d: 40, w: 'Ignora 30% da resistência mágica e cura quando cai um elite ou chefe.' },
    'ardent-censer': { x: { AS: 8 }, w: 'Curar ou dar escudo faz ele atacar mais rápido.' },
    'staff-of-flowing-water': { x: { AP: 14, AH: 5 }, w: 'Curar ou dar escudo aumenta o poder de habilidade.' },
    'dawncore': { x: { AP: 15 }, w: 'A regeneração de mana vira poder de habilidade.' },
    'spirit-of-the-ancient-golem': { d: 200, w: 'Aumenta toda a vida extra em 25%.' },
    'randuins-omen': { d: 60, w: 'Dá muita armadura e deixa os inimigos lentos.' },
    'frozen-heart': { d: 150, w: 'Monstros por perto atacam 20% mais devagar.' },
    'thornmail': { e: [15, 0, 0, 0, 3, 1.5], w: 'Devolve dano a quem bate nele.' },
    'phantom-dancer': { ms: 1, w: 'Ataca muito rápido, dá crítico e não trava nos monstros.' },
    'zephyr': { ms: 12, w: 'Ataca rápido, corre muito entre os bandos e acelera as habilidades.' },
    'radiant-virtue': { d: 120, w: 'A ultimate aumenta a vida e cura.' }, 'adaptive-helm': { d: 60, w: 'Apanha menos do mesmo golpe mágico.' }, 'force-of-nature': { d: 100, w: 'Fica mais resistente quanto mais dano mágico leva.' },
    'swiftmarch': { x: { ADAP: 19 }, ms: 3, w: 'A velocidade também vira dano.' }, 'immortal-path': { m: .03, w: 'Bate 4% mais com a vida acima da metade.' }, 'mobility-boots': { ms: 8, w: 'Corre bem mais rápido de um bando para o outro.' }, 'plated-steelcaps': { d: 90, w: 'Apanha 10% menos dos ataques.' }, 'armored-advance': { d: 130, w: 'Apanha 10% menos dos ataques e ganha escudo.' }, 'mercurys-treads': { d: 10, w: 'Fica menos tempo preso por golpes.' }, 'chainlaced-crushers': { d: 80, w: 'Ganha escudo contra dano mágico.' }, 'symbiotic-soles': { ms: 3, w: 'Corre mais rápido entre os bandos.' }, 'synchronized-souls': { ms: 6, w: 'Corre mais rápido entre os bandos.' },
    sheen: { l: [0, 0, 1, 0], w: 'Depois de cada habilidade o próximo ataque bate mais forte.' }, tiamat: { h: [0, 0, .4, 0, 2.2], r: .5, w: 'Cada ataque corta também os monstros em volta.' }, rageknife: { h: [37, 0, 0, 0, 1], w: 'Cada ataque soma dano mágico.' }, 'recurve-bow': { h: [15, 0, 0, 0, 1], w: 'Cada ataque soma um pouco de dano.' }, 'kircheis-shard': { e: [50, 0, 0, 0, 1, 8] }, 'bamis-cinder': { e: [18, 0, 0, 0, 3, 1], w: 'Queima os monstros em volta.' }, 'fated-ashes': { q: [20, 0, 0, 3], w: 'As habilidades deixam os monstros queimando.' }, 'haunting-guise': { mc: .05 }, 'oblivion-orb': { mh: .06, w: 'As habilidades deixam uma praga que continua ferindo.' }, 'ironspike-whip': { e: [0, 0, 1, 0, 4, 15], w: 'Corta todo mundo em volta de tempos em tempos.' }, 'executioners-calling': { m: .03 }, 'dorans-helm': { h: [5, 0, 0, 0, 1] }, 'tear-of-the-goddess': { x: { MANA: 240 } }
  };
  const FORCA = { D: .73, C: .82, B: .91, A: 1, S: 1.1, SS: 1.21, SSS: 1.34 }, REFINO = [0, 2, 4, 7, 10, 14, 18, 23, 29, 36, 45], FAIXAS = [1, 20, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
  const escala = n => n <= 1000 ? Math.pow(1621, Math.pow((n - 1) / 999, 1.08)) : 1621;
  const ESC = { AD: 1, AP: 1, HP: 1, ADAP: 1 }, RAIZ = { AS: 1, crit: 1, RV: 1, VU: 1, MSp: 1, TEN: 1, CE: 1 };
  const NOMES = [['Dano de ataque', 'AD'], ['Poder de habilidade', 'AP'], ['Vida a cada', ''], ['Mana a cada', ''], ['Regenera', ''], ['Vida', 'HP'], ['Mana', 'MANA'], ['Velocidade de ataque', 'AS'], ['Chance de crítico', 'crit'], ['Dano crítico', 'CD'], ['Aceleração', 'AH'], ['Letalidade', 'LET'], ['Penetração de armadura', 'PA'], ['Penetração mágica', 'PM'], ['Armadura', 'AR'], ['Resistência mágica', 'RM'], ['Roubo de vida', 'RV'], ['Vampirismo', 'VU'], ['Velocidade de movimento', 'MS'], ['Força adaptativa', 'ADAP'], ['Tenacidade', 'TEN'], ['Cura e escudo', 'CE']];
  const memo = new Map();
  // atributos da letra A, em unidade de base (sem a escala do nível)
  function base(I, id) {
    if (memo.has(id)) return memo.get(id);
    const x = I[id], o = {}, e = escala(x.b || 1);
    for (const t of x.a) {
      const m = /^(.*?) \+([\d.]+(?:,\d+)?)(%?)$/.exec(t); if (!m) continue;
      const v = +m[2].replace(/\./g, '').replace(',', '.'); let k = (NOMES.find(n => m[1].startsWith(n[0])) || [, ''])[1]; if (!k) continue;
      if (k === 'MS' && m[3]) k = 'MSp'; if (k === 'PM' && !m[3]) k = 'PMf';
      o[k] = (o[k] || 0) + (ESC[k] ? v / e : v);
    }
    memo.set(id, o); return o;
  }
  const fimDaFaixa = f => FAIXAS[FAIXAS.indexOf(f) + 1] || f + 50;
  function atributos(I, it, nivel) {
    const b = base(I, it.id), l = FORCA[it.l] || 1, q = l * (1 + REFINO[it.r || 0] / 100), f = it.f || 0, idade = f ? 1 / (1 + .12 * Math.max(0, nivel - fimDaFaixa(f)) / 50) : 1, o = {};
    for (const k in b) o[k] = b[k] * (k === 'PA' || k === 'PM' ? l : RAIZ[k] ? Math.sqrt(q) : q) * (ESC[k] ? idade : 1);
    return o;
  }
  // Tipo do caminho pelos itens que ele pede: os talentos mudam de onde vem o dano.
  function tipo(I, ch, p) {
    const s = ch.p[p].s; let ap = 0, ad = 0, as = 0, hp = 0;
    for (const id of s) { const b = base(I, id); if (b.AP) ap++; if (b.AD || b.crit) ad++; if (b.AS) as++; if ((b.HP || 0) > 100 && !b.AP && !b.AD || b.HP > 300) hp++; }
    return { ap: ap >= 3 && ap >= ad, ad: ad >= 3 && ad > ap, contato: as >= 4, vida: hp >= 3 };
  }
  // Quanto cada item combina com o caminho: 1 = o mesmo tipo de atributo que a build pede, 0 = nada a ver.
  const GRUPO = { AP: ['ap', 20], PM: ['ap', 45], PMf: ['ap', 46], AD: ['ad', 35], LET: ['ad', 50], PA: ['ad', 40], AS: ['at', 25], crit: ['at', 40], CD: ['at', 40], RV: ['at', 40], HP: ['vida', 2.67], AR: ['vida', 20], RM: ['vida', 20] };
  const PEDE = { ap: 'poder de habilidade', ad: 'dano de ataque', at: 'velocidade de ataque e crítico', vida: 'vida e defesa' }, memoR = new Map();
  function partes(I, id) { const b = base(I, id), o = { ap: 0, ad: 0, at: 0, vida: 0 }; let t = 0; for (const k in b) if (GRUPO[k]) { const v = b[k] * GRUPO[k][1]; o[GRUPO[k][0]] += v; t += v; } if (t) for (const k in o) o[k] /= t; return t ? o : null; }
  function perfil(I, champ, ch, p) {
    const c = champ + p; if (memoR.has(c)) return memoR.get(c); const o = { ap: 0, ad: 0, at: 0, vida: 0 };
    for (const id of ch.p[p].s) if (I[id] && !base(I, id).MS) { const x = partes(I, id); if (x) for (const k in o) o[k] += x[k]; }
    const mx = Math.max(...Object.values(o)) || 1; for (const k in o) o[k] /= mx; const r = { o, set: new Set([...ch.p[p].s, ...(ch.p[p].up || []).flat().map(x => x[1])]), it: new Map() }; // as trocas que renderam mais nos dois cálculos também são da build
    memoR.set(c, r); return r;
  }
  function combina(I, champ, ch, p, id) {
    const r = perfil(I, champ, ch, p); if (r.it.has(id)) return r.it.get(id); const x = partes(I, id); let v = .5;
    if (r.set.has(id)) v = 1; else if (x) { v = 0; for (const k in x) v += x[k] * r.o[k]; } r.it.set(id, v); return v;
  }
  // Espaço vago vale o mesmo que item sem relação com a build: melhor ter algo do que nada.
  function rumo(I, champ, ch, p, itens) {
    let v = 0, n = 0; const set = perfil(I, champ, ch, p).set;
    for (const x of itens) { if (base(I, x.id).MS) { v += set.has(x.id) ? 5 : 0; continue; } n++; v += set.has(x.id) ? 14 : -24 * (1 - combina(I, champ, ch, p, x.id)); }
    return v - 24 * Math.max(0, 6 - n);
  }
  // Vida que o Sion juntou nos abates desta caçada, sem a escala do nível. null = ainda não vi.
  let juntou = null; const juntar = v => { juntou = v > 0 ? v : null; };
  const vidaBase = n => n < 20 ? 600 + (n - 1) * 55 : 1645 + Math.min(300, (n - 20) * 1.3);
  // Avalia um conjunto de itens. Devolve as duas notas.
  function avaliar(I, champ, ch, p, nivel, itens) {
    const c = CLS[champ], longe = LONGE.has(champ), T = tipo(I, ch, p), n = Math.max(1, nivel), s = { AD: 0, AP: 0, HP: 0, AS: 0, crit: 0, CD: 0, AH: 0, LET: 0, PA: 0, PM: 0, PMf: 0, AR: 0, RM: 0, RV: 0, VU: 0, MS: 0, MSp: 0, MANA: 0, ADAP: 0, TEN: 0, CE: 0, APp: 0 };
    const sc = { AD: 0 }, fx = [];
    for (const it of itens) {
      const a = atributos(I, it, n); for (const k in a) if (k in s && it.sem !== k) s[k] += a[k];
      const f = F[it.id]; if (!f || it.sem === 'efeito' || f.longe && !longe) continue; fx.push([f, escala(I[it.id].b || 1), it.id]);
      for (const k in f.x || {}) s[k] += f.x[k]; if (f.xc) sc.AD += f.xc.AD;
    }
    if (s.ADAP) { const k = s.AP > s.AD || (s.AP === s.AD && T.ap) ? 'AP' : 'AD'; s[k] += s.ADAP * (k === 'AD' ? .6 : 1); }
    s.AP *= 1 + s.APp;
    const vira = T.vida || /Vida/.test(ch.p[p].dep) ? s.HP * Math.min(1, n / 40) : 0; if (vira) s.AD += .016 * vira;
    // Sion: cada abate soma vida até voltar à Fonte (4 no comum, 15 no grande). Conto 2 horas de caçada, uns 2 mil abates por hora.
const visto = champ === 'sion' && juntou || 0, junta = champ === 'sion' && vira ? Math.max(visto, 27000 * Math.min(1, n / 60)) : visto;
    if (junta) { if (vira) s.AD += .016 * junta; for (const it of itens) if (it.sem !== 'efeito') s.AD += (it.id === 'overlords-bloodmail' ? .025 : it.id === 'atmas-impaler' ? .015 : 0) * junta; }
    const adB = n < 20 ? 58 + (n - 1) * 2.4 : 104 + Math.min(20, (n - 20) * .05), hpB = vidaBase(n), tropa = n < 26;
    const aprox = n < 20 ? .5 + n * .015 : Math.min(1, .8 + (n - 20) * .0025);
    let crit = s.crit / 100; if (champ === 'yasuo' || champ === 'yone') crit *= 2; else if (c[1] < 1) crit *= .25;
    const dc = .75 + s.CD / 100 + Math.max(0, crit - 1) * .5, mc = 1 + Math.min(1, crit) * dc;
    let as = .68 * (1 + (longe ? .3 : .35) + s.AS / 100); if (as > 2) as = 2 + (as - 2) / 2;
    const calc = modo => {
      const farm = modo === 'farm', alvo = tropa ? 1600 : farm ? 4500 : 8000, // vida dos monstros: 2 mil nos pequenos, 7 a 13 mil nos grandes
        pv = (q, id, e) => TETO[id] ? Math.min(q * alvo, TETO[id] / e) : q * alvo, AD = adB + s.AD + (farm ? 0 : sc.AD), bAD = AD - adB, al = t => farm ? Math.min(3.2, t) : 1 + (Math.min(t, 3.5) - 1) * .55, ah = 1 + s.AH / 100;
      let hab = 0, bas = 0, ite = 0, usos = 0, fis = 0, mag = 0; let magHab = 0; const soma = (v, m) => { if (m) mag += v; else fis += v; }, somaH = (v, m) => { hab += v; if (m) magHab += v; soma(v, m); };
      let kap = 0, kad = 0; for (const k of K[champ]) { kap += k[1] / Math.max(1, k[6]); kad += (k[2] + k[3]) / Math.max(1, k[6]); }
      for (const [fl, ap, ad, ba, hp, t, cd] of K[champ]) {
        const taxa = cd === -1 ? as : cd === 0 ? as * .55 : cd <= 1 ? 1 : ah / cd; let aap = ap, aad = ad + ba * 0, aba = ba;
        if (farm && T.ap && kap < kad) { aap += .7 * (ad + ba); aad *= .3; aba *= .3; } if (farm && T.ad && kad < kap) { aba += .5 * ap; aap *= .6; }
        const v = fl / 1.84 * aprox + aap * s.AP + aad * AD + aba * bAD + (hp + (T.vida ? .03 : 0)) * s.HP, cr = (champ === 'yasuo' || champ === 'yone') && cd === 0 || cd === -1 ? mc : 1;
        const d = v * cr * taxa * al(t) * (cd === -1 ? c[1] : c[0]) * .8; somaH(d, ap > ad + ba); if (cd > 0) usos += ah / cd;
      }
      const ct = CONTATO[champ]; const bv = as * (AD * mc + (ct ? ct[0] / 1.84 * aprox + ct[1] * s.AP : 0)) * c[1] * (champ === 'zeri' ? .35 : 1); bas += bv; soma(bv, false);
      if (junta) { const d = (vira ? junta * (.27 * al(3) * ah / 12 + .006 * as) * c[0] * .4 : 0) + (itens.some(x => x.id === 'titanic-hydra') ? junta * .02 * as * c[2] : 0); somaH(d, true); }
      if (vira) { const d = vira * (.045 * al(3) * c[0] * .4 + .02 * Math.min(1, n / 100) * al(4)); somaH(d, true); } // talentos que transformam vida em dano
      if (T.contato) { const d = as * (18 + .1 * s.AP + .08 * bAD) * c[2]; bas += d; soma(d, true); }
      let am = 1, amh = 1, ammm = 1, lam = 0, vidaEf = 0, ms = 0;
      for (const [f, e, id] of fx) {
        const r = longe && f.r ? f.r : 1, chefe = f.mcSo ? (farm ? .12 : .6) : 1;
        if (f.h) { const [a, ap, ad, hp, t, raro] = f.h, v = (a / e + ap * s.AP + ad * AD * (ad ? mc : 1) + pv(hp, id, e)) * r * al(t) * as * (raro || 1) * c[2]; ite += v; soma(v, !(ad > 0)); }
        if (f.e) { const [a, ap, ad, hp, t, seg, minha, bonus] = f.e, v = (a / e + ap * s.AP + ad * AD + pv(hp, id, e) + (minha || 0) * (hpB + s.HP) + (bonus || 0) * s.HP) * r * al(t) / seg * chefe * c[2]; ite += v; soma(v, ap > 0 || !ad); }
        if (f.q) { const [a, ap, hp, t] = f.q, v = (a / e + ap * s.AP + pv(hp, id, e)) * al(t) * .7 * c[2]; ite += v; soma(v, true); }
        if (f.l) lam = Math.max(lam, f.l[0] / e + f.l[1] * s.AP + f.l[2] * adB + pv(f.l[3], id, e));
        if (f.m) am *= 1 + f.m; if (f.mc) am *= 1 + f.mc * (farm ? .12 : .6); if (f.mh) amh += f.mh; if (f.mm) ammm += f.mm; if (f.d) vidaEf += f.d; if (f.ms) ms += f.ms;
      }
      if (lam) { const v = lam * Math.min(usos * .8, .6, as) * c[2]; ite += v; soma(v, false); }
      // o bônus de dano de habilidade só aumenta a parte das habilidades, no tipo de dano delas
      const tot = fis + mag || 1, D0 = hab * amh + bas + ite, fm = (mag + magHab * (amh - 1)) / (D0 || 1);
      // Armadura e resistência dos monstros na wiki: 20 nos comuns, 42 nos grandes e chefes, perto de 0 nas rotas do começo.
      // A penetração nunca passa de zero; cada ponto fixo que sobra dá só 0,15% de dano.
      const pas = r => 100 / (100 + Math.max(0, r)), rota = tropa, ar0 = rota ? (farm ? 3 : 10) : farm ? 28 : 42, rm0 = rota ? 0 : ar0, ar = ar0 * (1 - Math.min(.8, s.PA / 100)) - s.LET, rm = rm0 * (1 - Math.min(.8, s.PM / 100)) - s.PMf, sobra = x => 1 + .0015 * Math.max(0, -x);
      const D = D0 * am * ((1 - fm) * pas(ar) * sobra(ar) + fm * pas(rm) * sobra(rm) * ammm), vel = ms + s.MS * .11 + s.MSp;
      const cura = (s.RV * bas / tot + s.VU) / 100, HP = hpB + s.HP + vidaEf + visto, R = 1 + (45 + s.AR + 38 + s.RM) / 200;
      return { D, HP, R, cura, vel, mana: s.MANA };
    };
    const a = calc('farm'), b = calc('poder');
    return {
      rumo: rumo(I, champ, ch, p, itens),
      // limpar bandos: quase tudo é dano; andar mais rápido e não morrer ajudam um pouco
      dano: 100 * Math.log(b.D), // só o dano num alvo resistente, sem contar defesa
      farm: 100 * (Math.log(a.D) + .22 * Math.log(1 + a.vel / 100 * 2) + .06 * Math.log(a.HP * a.R) + .25 * Math.min(.3, a.cura) + .00002 * Math.min(1500, a.mana)),
      poder: 100 * (P.d * Math.log(b.D) + P.h * Math.log(b.HP) + P.r * Math.log(b.R) + P.c * Math.min(.4, b.cura) + P.v * b.vel / 100 + P.m * Math.min(1500, b.mana) / 1000)
    };
  }

  const bota = (I, id) => !!base(I, id).MS;
  const NOME = { AD: 'dano de ataque', AP: 'poder de habilidade', HP: 'vida', AS: '% de velocidade de ataque', crit: '% de crítico', CD: '% de dano crítico', AH: 'aceleração de habilidade', LET: 'letalidade', PA: '% de penetração de armadura', PM: '% de penetração mágica', PMf: 'penetração mágica', AR: 'armadura', RM: 'resistência mágica', RV: '% de roubo de vida', VU: '% de vampirismo', MS: 'velocidade de movimento', MSp: '% de velocidade de movimento', MANA: 'mana', ADAP: 'força adaptativa' };
  const PESO = { AS: 25, crit: 40, CD: 40, AH: 27, LET: 50, PA: 40, PM: 45, PMf: 46, AR: 20, RM: 20, RV: 40, VU: 50, MS: 12, MSp: 40, MANA: 1, AD: 35, AP: 20, HP: 2.67, ADAP: 25 };
  // O que muda de verdade na troca, nos números que o jogo mostra neste nível.
  function muda(I, nivel, it, sai) {
    const a = atributos(I, it, nivel), b = sai ? atributos(I, sai, nivel) : {}, l = [];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (!NOME[k]) continue; const d = (a[k] || 0) - (b[k] || 0), v = Math.round(d * (ESC[k] ? escala(nivel) : 1)); if (v) l.push({ k, v, w: Math.abs(d) * PESO[k] }); }
    const t = v => Math.abs(v).toLocaleString('pt-BR'), diz = x => `${t(x.v)}${NOME[x.k][0] === '%' ? '' : ' de '}${NOME[x.k]}`, lista = s => l.filter(x => Math.sign(x.v) === s).sort((x, y) => y.w - x.w).slice(0, 2).map(diz).join(' e ');
    return [lista(1), lista(-1)];
  }
  function motivo(I, champ, ch, p, nivel, conj, it, modo, sai) {
    const cam = ch.p[p], r = perfil(I, champ, ch, p), f = F[it.id], [g, d] = muda(I, nivel, it, sai), x = partes(I, it.id), frases = [];
    const vira = /Vida/.test(cam.dep) && x && x.vida > .4 ? ', que transforma vida em dano' : /Armadura/.test(cam.dep) && base(I, it.id).AR ? ', que transforma armadura em dano' : '';
    if (sai && sai.id === it.id) frases.push('É o mesmo item, numa versão mais forte.');
    else if (r.set.has(it.id)) frases.push(`É da build de ${cam.n}${vira}.`);
    else if (combina(I, champ, ch, p, it.id) >= .6 && x) { const k = Object.keys(x).sort((a, b) => x[b] * r.o[b] - x[a] * r.o[a])[0]; frases.push(`Combina com ${cam.n}${vira || `, que usa ${PEDE[k]}`}.`); }
    else if (!sai) frases.push(`Não é da build de ${cam.n}, mas é melhor do que o espaço vazio.`);
    else frases.push(base(I, it.id).MS ? 'São as melhores botas que você tem para ele.' : `Não é da build de ${cam.n}. Serve até cair um item dela.`);
    if (g || d) frases.push(`${g ? 'Ganha ' + g : ''}${g && d ? '; perde ' : d ? 'Perde ' : ''}${d}.`);
    if (f && f.w && !(f.longe && !LONGE.has(champ)) && !(sai && sai.id === it.id)) frases.push(f.w);
    return frases.join('\n');
  }
  /* bolsa e usa: [{id, l, r, f, min}]. usa = null quando não se sabe o que o campeão veste.
     Devolve, para cada nota, a melhor troca e as seguintes, já com o motivo. */
  const MODOS = ['farm', 'dano', 'poder'];
  function melhores(I, champ, ch, p, nivel, bolsa, usa) {
    const vistos = new Set(), cand = bolsa.filter(x => { const k = [x.id, x.l, x.r, x.f, x.min, x.ok].join(); if (vistos.has(k) || !I[x.id] || !I[x.id].a.length) return false; vistos.add(k); return serve(I, x, nivel); });
    // sem saber o que ele veste, mede em cima de metade do conjunto recomendado, sem mostrar ganho
    const sabe = !!usa, ref = sabe ? usa.filter(x => I[x.id]) : ch.p[p].s.filter(id => I[id] && !bota(I, id)).slice(0, 3).map(id => ({ id, l: 'C', r: 0, f: Math.min(20, nivel) }));
    const zero = avaliar(I, champ, ch, p, nivel, ref), sai = { farm: [], dano: [], poder: [], botaFarm: [], botaDano: [], botaPoder: [] };
    for (const it of cand) {
      const eB = bota(I, it.id), igual = sabe && ref.find(x => x.id === it.id), lado = sabe ? ref.filter(x => bota(I, x.id) === eB) : ref.filter(x => x.id === it.id), cheio = sabe ? lado.length >= (eB ? 1 : 6) : lado.length > 0;
      const ops = igual ? [igual] : cheio ? lado : [null], m = {};
      for (const o of ops) { const conj = o ? ref.map(x => x === o ? it : x) : [...ref, it], v = avaliar(I, champ, ch, p, nivel, conj); for (const k of MODOS) { const cru = v[k] - zero[k], g = cru + v.rumo - zero.rumo; if (sabe && o && (cru < -perde(I, ch, p, nivel, [o], [it]) || empata({ ch, p }, o, it, g))) continue; if (!m[k] || g > m[k].g) m[k] = { it, sai: o, g, cru, conj }; } }
      for (const k of MODOS) if (m[k]) { m[k].nota = m[k].g; sai[eB ? 'bota' + k[0].toUpperCase() + k.slice(1) : k].push(m[k]); }
    }
    for (const k in sai) {
      const modo = MODOS.find(x => k.toLowerCase().endsWith(x)); sai[k] = sai[k].filter(x => !sabe || x.g > .5).sort((a, b) => b.nota - a.nota).slice(0, 3);
      for (const x of sai[k]) { x.por = motivo(I, champ, ch, p, nivel, x.conj, x.it, modo, sabe ? x.sai : null); x.pct = sabe ? Math.round((Math.exp(x.cru / 100) - 1) * 100) : null; if (!sabe) x.sai = null; delete x.conj; }
    }
    return { sabe, ...sai };
  }
  /* Arruma o time inteiro de uma vez. grupo: [{champ, ch, p, nivel, usa}], bolsa: itens soltos.
     A cada volta faz a troca que mais rende, e o que saiu de um fica livre para outro.
     Devolve só a diferença entre o começo e o fim, na ordem em que dá para executar. */
  // ok = menor nível em que o jogo mostrou o item sem "Precisa do nível". Abaixo dele, só vale se não houver outra faixa no meio.
  const podeSer = (x, nivel) => x.min || !x.ok || x.ok <= nivel || !FAIXAS.some(f => f > nivel && f <= x.ok);
  const serve = (I, x, nivel) => I[x.id] && I[x.id].a.length && Math.max(x.min || 0, x.f || 0, I[x.id].c === 'l' ? 20 : 0) <= nivel && podeSer(x, nivel);
  // O jogo só escreve o nível exigido quando o campeão aberto ainda não o tem. Junta a leitura nova com o que já se sabia de cada peça.
  function lembrar(antes, agora, nivel) {
    const k = x => x.id + '/' + x.l + '/' + x.r, velho = new Map(), tot = new Map(), vez = new Map(); for (const x of antes || []) velho.set(k(x), [...(velho.get(k(x)) || []), x]); for (const x of agora) tot.set(k(x), (tot.get(k(x)) || 0) + 1);
    return agora.map(x => {
      const c = k(x), g = velho.get(c) || [], j = vez.get(c) || 0; vez.set(c, j + 1);
      const a = g.length === tot.get(c) || g.length > tot.get(c) && g.every(y => y.min === g[0].min && y.ok === g[0].ok) ? g[j] || {} : {}, { ok, ...r } = x;
      const min = x.min || (a.min && nivel && a.min > nivel ? 0 : a.min || 0); return min ? { ...r, min } : { ...r, min, ok: Math.min(a.ok || 9999, nivel || 9999) };
    });
  }
  const PISO = { farm: 12, dano: 20, poder: 0 }; // não troca se o Poder cair mais que isto (em %): dano nenhum serve com o campeão morto
  // Ser da build conta, mas não vale perder mais que isto (em %) no objetivo escolhido. Em caminho de vida ou armadura a build manda:
  // o dano vem do conjunto inteiro, e item solto de dano parece melhor do que é.
  // Mas só vale perder se a troca dá mais daquilo que a build usa. Sem isso, o item tirava vida de quem vive dela e ainda piorava o dano.
  const doCaminho = (ch, p) => { const d = ch.p[p].dep || ''; return /Vida/.test(d) ? 'HP' : /Armadura/.test(d) ? 'AR' : ''; };
  const perde = (I, ch, p, nivel, sai, entra) => { const k = doCaminho(ch, p), soma = l => l.reduce((n, x) => n + (x && I[x.id] ? atributos(I, x, nivel)[k] || 0 : 0), 0); return k && soma(entra) > soma(sai) ? 15 : 2; };
  const emPct = g => (Math.exp(g / 100) - 1) * 100, queda = d => (1 - Math.exp(-d / 100)) * 100; // diferença em log vira % de ganho ou de perda
  // Ser da build não basta: o conjunto novo tem de ganhar do que ele usava em pelo menos um dos três objetivos.
  const piorTudo = (v, v0) => !!v0 && MODOS.every(k => v[k] < v0[k] - .01);
  // Trocar uma peça da build por outra da mesma build só vale com ganho claro: menos que isto é erro de estimativa, e o item central ficava indo e voltando.
  const EMPATE = 5, daBuild = (e, x) => !!x && e.ch.p[e.p].s.includes(x.id), empata = (e, sai, it, g) => daBuild(e, sai) && daBuild(e, it) && sai.id !== it.id && emPct(g) < EMPATE;
  function trocaPara(I, e, it, modo, zero) {
    const eB = bota(I, it.id), igual = e.usa.findIndex(x => x && x.id === it.id), faixa = eB ? [6] : [0, 1, 2, 3, 4, 5]; let ops = igual >= 0 ? [igual] : faixa.filter(i => !e.usa[i]).slice(0, 1); if (!ops.length) ops = faixa; let m = null;
    for (const i of ops) { const c = e.usa.slice(); c[i] = it; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, c.filter(Boolean)), real = modo === 'poder' && e.dif ? e.dif(it, e.usa[i]) : null; if (piorTudo(v, e.ini)) continue; if (real !== null && real <= 0) continue; // o próprio jogo diz que o Poder não sobe
      const g = (real !== null ? 100 * Math.log(1 + real / e.tot) : v[modo] - zero[modo]) + v.rumo - zero.rumo; if (real === null && (queda(zero.poder - v.poder) > PISO[modo] || empata(e, e.usa[i], it, g) || e.usa[i] && v[modo] < zero[modo] - perde(I, e.ch, e.p, e.nivel, [e.usa[i]], [it]))) continue; if (!m || g > m.g) m = { it, i, g }; }
    return m;
  }
  // Coloca os itens lidos nos 7 espaços do boneco: 6 de item e o de botas.
  function espacos(I, usa) { const s = Array(7).fill(null); let n = 0; for (const x of usa) if (I[x.id]) { if (bota(I, x.id)) s[6] = x; else if (n < 6) s[n++] = x; } return s; }
  // Põe as trocas numa ordem que dá para fazer. O que está no corpo de outro só vai depois que ele soltar.
  // Quando um espera pelo outro em roda, um deles tira a peça antes (precisa de um lugar livre na mochila).
  function ordenar(time, folga) {
    const falta = time.map(e => e.usa.map((it, i) => it === e.era[i] ? null : { champ: e.champ, i, it, sai: e.era[i] }).filter(Boolean)), livre = new Set(), passos = [], preso = new Set(time.flatMap(e => e.era.filter(Boolean)));
    for (;;) {
      let andou = false; for (const l of falta) for (let j = 0; j < l.length; j++) if (!preso.has(l[j].it) || livre.has(l[j].it)) { const [x] = l.splice(j--, 1); if (x.sai && !x.vazio) livre.add(x.sai); passos.push(x); andou = true; }
      if (andou) continue; const x = falta.flat().find(x => x.sai && !x.vazio); if (!x || !folga) break;
      passos.push({ champ: x.champ, i: x.i, it: null, sai: x.sai }); livre.add(x.sai); x.vazio = 1;
    }
    return { passos, ok: !falta.some(l => l.length) };
  }
  // A melhor troca de cada vez nem sempre dá a melhor soma. Aqui um campeão cede a peça que outro aproveita mais e pega a seguinte,
  // só quando o total do time sobe e ninguém termina pior do que começou.
  function melhorarDivisao(I, time, saco, folga) {
    const l = time.filter(e => !(e.modo === 'poder' && e.dif)); if (l.length < 2) return;
    const val = (e, u) => { const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, u.filter(Boolean)); return { n: v[e.modo] + v.rumo, p: v.poder, r: v[e.modo], u, t: v }; }, com = (e, i, it) => { const u = e.usa.slice(); u[i] = it; return u; };
    const cabe = (e, i, it) => it && bota(I, it.id) === (i === 6) && serve(I, it, e.nivel) && !e.usa.some((x, j) => x && j !== i && x.id === it.id), nao = new Set();
    for (const e of l) { e.v0 = val(e, e.era); e.v = val(e, e.usa); } const bom = (e, v) => !piorTudo(v.t, e.ini) && v.n >= Math.min(e.v0.n, e.v.n) - 1e-9 && v.r >= Math.min(e.v0.r, e.v.r) - perde(I, e.ch, e.p, e.nivel, e.v0.u, v.u) && queda(e.v0.p - v.p) <= Math.max(PISO[e.modo], queda(e.v0.p - e.v.p));
    for (let volta = 0; volta < 8; volta++) {
      const memo = new Map(), resto = (f, j) => { const k = f.champ + j; if (!memo.has(k)) { let m = null; const vistos = new Set(); for (const it of saco) { const c = [it.id, it.l, it.r, it.f, it.min, it.ok].join(); if (vistos.has(c) || !cabe(f, j, it)) continue; vistos.add(c); const v = val(f, com(f, j, it)); if (bom(f, v) && !empata(f, f.usa[j], it, v.n - f.v.n) && (!m || v.n > m.v.n)) m = { it, v }; } memo.set(k, m); } return memo.get(k); };
      let m = null;
      for (const e of l) for (const f of l) if (e !== f) for (let j = 0; j < 7; j++) { const y = f.usa[j]; if (!y) continue; for (let i = 0; i < 7; i++) {
        if (!e.usa[i] || !cabe(e, i, y)) continue; const ve = val(e, com(e, i, y)); if (!bom(e, ve) || ve.n <= e.v.n || empata(e, e.usa[i], y, ve.n - e.v.n)) continue; const x = e.usa[i], ops = [resto(f, j)]; if (cabe(f, j, x)) { const v = val(f, com(f, j, x)); if (bom(f, v) && !empata(f, y, x, v.n - f.v.n)) ops.push({ it: x, v }); }
        for (const o of ops) if (o) { const g = ve.n - e.v.n + o.v.n - f.v.n, k = [e.champ, f.champ, i, j, volta, o.it.id, o.it.l, o.it.r].join(); if (g >= 2 && !nao.has(k) && (!m || g > m.g)) m = { g, e, f, i, j, x, y, o, ve, k }; }
      } }
      if (!m) break; const { e, f, i, j, x, y, o } = m, antes = [e.usa, f.usa]; e.usa = com(e, i, y); f.usa = com(f, j, o.it);
      if (!ordenar(time, folga).ok) { [e.usa, f.usa] = antes; nao.add(m.k); continue; }
      e.v = m.ve; f.v = o.v; if (o.it !== x) { saco.splice(saco.indexOf(o.it), 1); saco.push(x); }
    }
  }
  // Próximo refino de cada peça vestida, do que rende mais por ouro para o que rende menos.
  function refinos(I, champ, ch, p, nivel, usa, modo, custo, ate = 5) {
    const l = usa.filter(x => I[x.id]), z = avaliar(I, champ, ch, p, nivel, l)[modo];
    return l.filter(x => I[x.id].c === 'l' && (x.r || 0) < ate && !(x.f && fimDaFaixa(x.f) < nivel)).map(x => { const r = x.r || 0, g = emPct(avaliar(I, champ, ch, p, nivel, l.map(y => y === x ? { ...x, r: r + 1 } : y))[modo] - z), o = custo(x.l, r); return { it: x, de: r, g, o, nota: g / o }; }).filter(x => x.g > 0).sort((a, b) => b.nota - a.nota);
  }
  // Cada campeão pode ter o próprio objetivo (g.modo); sem ele, vale o do time.
  function arrumarTime(I, grupo, bolsa, modo, minimo = 1, folga = true) {
    const saco = bolsa.map(x => ({ ...x })), time = grupo.map(g => { const usa = espacos(I, g.usa.map(x => ({ ...x }))); return { ...g, modo: g.modo || modo, usa, era: usa.slice(), ini: usa.some(Boolean) ? avaliar(I, g.champ, g.ch, g.p, g.nivel, usa.filter(Boolean)) : null }; });
    const melhor = e => {
      const zero = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean)), vistos = new Set(); let m = null;
      for (const it of saco) { const k = [it.id, it.l, it.r, it.f, it.min, it.ok].join(); if (vistos.has(k) || !serve(I, it, e.nivel)) continue; vistos.add(k); const x = trocaPara(I, e, it, e.modo, zero); if (x && emPct(x.g) >= minimo && (!m || x.g > m.g)) m = x; }
      return m;
    };
    const ach = new Map();
    for (let volta = 0; volta < 40; volta++) {
      for (const e of time) if (!ach.has(e)) ach.set(e, melhor(e));
      const e = time.filter(x => ach.get(x)).sort((a, b) => ach.get(b).g - ach.get(a).g)[0]; if (!e) break;
      const { it, i } = ach.get(e), sai = e.usa[i]; e.usa[i] = it; saco.splice(saco.indexOf(it), 1); if (sai) saco.push(sai);
      ach.delete(e); for (const o of time) if (sai || (ach.get(o) || {}).it === it) ach.delete(o);
    }
    melhorarDivisao(I, time, saco, folga);
    const { passos } = ordenar(time, folga), naBolsa = new Set(saco);
    const quem = time.map(e => {
      const a = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.era.filter(Boolean)), b = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean)), meus = passos.filter(x => x.champ === e.champ && x.it);
      for (const x of meus) { const sem = e.usa.slice(); sem[x.i] = x.sai; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, sem.filter(Boolean)); for (const k of MODOS) x[k] = Math.round(emPct(b[k] - v[k])); x.por = motivo(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean), x.it, e.modo, x.sai); }
      return { champ: e.champ, nivel: e.nivel, modo: e.modo, usa: e.usa.filter(Boolean), trocas: meus, ...Object.fromEntries(MODOS.map(k => [k, Math.round(emPct(b[k] - a[k]))])) };
    });
    return { modo, passos, quem, sobra: [...naBolsa] };
  }
  // O que dá para vender na loja sem medo: 'vender', 'ver' (olhe o preço antes) ou 'fica'. Na dúvida, fica.
  function limpeza(I, itens, reservados, build, preco) {
    const falta = new Map(reservados), ordem = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
    return itens.map(it => {
      const x = I[it.id], k = it.id + '/' + it.l + '/' + it.r; if (!x || it.t || it.r > 0 || x.c === 'l' || !['b', 'e'].includes(x.c) || ordem.indexOf(it.l) < 0 || ordem.indexOf(it.l) >= 3) return 'fica';
      if (falta.get(k) > 0) { falta.set(k, falta.get(k) - 1); return 'fica'; }
      if (build.has(it.id)) return 'fica'; const p = preco ? preco(it) : null; if (p >= 15000) return 'ver';
      return x.c === 'b' ? 'vender' : it.l === 'B' || p === null ? 'ver' : 'vender';
    });
  }
  const P = { d: .5, h: .15, r: .19, c: .37, v: .22, m: .02 };
  // Soma dos atributos que entram menos os que saem, com os nomes que o jogo usa.
  const PCT = { AS: 1, crit: 1, CD: 1, PA: 1, PM: 1, RV: 1, VU: 1, MSp: 1, TEN: 1, CE: 1 }, NOMEJ = { AH: 'Aceleração de habilidade', VU: 'Vampirismo universal', PMf: 'Penetração mágica', MSp: 'Velocidade de movimento' };
  function diferenca(I, entra, sai, nivel) {
    const o = {}; for (const [l, s] of [[entra, 1], [sai, -1]]) for (const x of l) { const a = atributos(I, x, nivel); for (const k in a) o[k] = (o[k] || 0) + a[k] * s * (ESC[k] ? escala(nivel) : 1); }
    return Object.keys(o).filter(k => Math.abs(o[k]) >= .05).map(k => [NOMEJ[k] || (NOMES.find(n => n[1] === k) || [k])[0], (o[k] < 0 ? '−' : '+') + Math.abs(o[k]).toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(o[k]) >= 20 ? 0 : 1 }) + (PCT[k] ? '%' : '')]);
  }
  const avaliarTroca = (I, champ, ch, p, nivel, de, para) => emPct(avaliar(I, champ, ch, p, nivel, para).dano - avaliar(I, champ, ch, p, nivel, de).dano);
  // Qual caminho pede o mesmo tipo de atributo que ele já veste. null = não dá para saber.
  function peloCorpo(I, champ, ch, usa) {
    const l = (usa || []).filter(x => I[x.id] && !bota(I, x.id)), o = { ap: 0, ad: 0, at: 0, vida: 0 }; let n = 0;
    for (const x of l) { const y = partes(I, x.id); if (y) { n++; for (const k in o) o[k] += y[k]; } } if (n < 3) return null;
    const nota = [0, 1, 2].map(p => { const r = perfil(I, champ, ch, p).o, t = Object.values(r).reduce((a, b) => a + b, 0) || 1; let s = 0; for (const k in o) s += Math.min(o[k] / n, r[k] / t); return s + .08 * new Set(l.map(x => x.id).filter(x => ch.p[p].s.includes(x))).size; }), or = [0, 1, 2].sort((a, b) => nota[b] - nota[a]);
    return nota[or[0]] >= .5 && nota[or[0]] - nota[or[1]] >= .4 ? or[0] : null;
  }
  return { juntar, vidaBase, peloCorpo, diferenca, avaliarTroca, combina, refinos, serve, CLS, F, P, MODOS, bota, melhores, lembrar, arrumarTime, limpeza, espacos, motivo, combina, FAIXAS, FORCA, base, atributos, tipo, avaliar, escala, fimDaFaixa };
})();
if (typeof module !== 'undefined') module.exports = SENT_ITENS;
