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
     m: dano a mais em tudo; mh: só habilidade; mc: só elite e chefe; x: atributos a mais; d: vida efetiva a mais (base), dl: a mesma à distância; r: parte à distância, rv: só da vida do alvo, antes do limite; fis: dano físico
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
    'essence-reaver': { l: [25, 0, .9, 0], w: 'Depois de cada habilidade o próximo ataque bate mais forte e devolve mana.' },
    'trinity-force': { l: [0, 0, 2, 0], w: 'Depois de cada habilidade o próximo ataque bate muito mais forte.' },
    'lich-bane': { l: [0, .45, .75, 0], w: 'Depois de cada habilidade o próximo ataque bate muito mais forte.' },
    'iceborn-gauntlet': { l: [0, 0, 1.5, 0], d: 60, w: 'Depois de cada habilidade o próximo ataque bate mais forte e deixa o grupo lento.' },
    'divine-sunderer': { l: [0, 0, 1.8, .05], d: 100, w: 'Depois de cada habilidade o próximo ataque bate muito mais forte e cura.' },
    'night-harvester': { e: [294, .4, 0, 0, 2.5, 7], w: 'Solta um dano extra alto em cada monstro novo, ótimo para limpar grupo.' },
    'reapers-toll': { h: [0, 0, 0, .01, 1], x: { AS: 10 }, w: 'Cada ataque tira uma parte da vida máxima do monstro.' },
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
    'riftmaker': { m: .0525, w: 'O dano vai subindo enquanto a luta dura, e ainda cura.' },
    'runecarver': { e: [110, .12, 0, 0, 1.5, 3], w: 'Lança projéteis sozinho enquanto ele luta.' },
    'black-cleaver': { m: .07, w: 'Vai quebrando a armadura do monstro a cada golpe.' },
    'deaths-dance': { d: 150, w: 'Divide o dano recebido, então ele aguenta mais.' },
    'nashors-tooth': { h: [28, .15, 0, 0, 1], w: 'Cada ataque soma dano mágico que cresce com o poder de habilidade.' },
    'unending-despair': { e: [0, 0, 0, 0, 4, 4, 0, .03], d: 100, w: 'Fere os monstros em volta e cura com isso.' },
    'malady': { h: [17, .1, 0, 0, 1], m: .03, w: 'Cada ataque soma dano mágico e enfraquece a defesa do monstro.' },
    'seryldas-grudge': { m: .05, w: 'Bate 10% mais em monstro com menos da metade da vida.' },
    'eclipse': { e: [0, 0, 0, .12, 1, 6], rv: .625, fis: 1, d: 80, dl: 40, w: 'Tira um pedaço da vida de qualquer monstro e dá escudo.' },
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
    'runaans-hurricane': { h: [0, 0, .4, 0, 1.7], longe: 1, w: 'Cada ataque dispara mais 2 flechas em outros monstros.' },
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
    'wits-end': { h: [110, 0, 0, 0, 1], w: 'Cada ataque soma dano mágico, e ele ataca bem rápido.' },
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
    'detonation-orb': { mh: .05, w: 'Guarda parte do dano e explode no alvo.' },
    'perplexity': { m: .06, w: 'Fura armadura e resistência mágica ao mesmo tempo e bate mais em monstro com muita vida.' },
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
  // Itens que enchem de mana na caçada e viram outro na Fonte (360 de mana, 2.500 de ouro). Mantêm letra, refino, faixa e encaixes: já valem pelo que viram.
  const VIRA = { manamune: 'muramana', 'archangels-staff': 'seraphs-embrace', 'winters-approach': 'fimbulwinter', 'whispering-circlet': 'diadem-of-songs' }, VEM = Object.fromEntries(Object.entries(VIRA).map(([a, b]) => [b, a])), fam = id => VIRA[id] || id;
  // Gemas: melhor valor (100% de efetividade) por tipo do item; 0% vale 2/3 disso. Não mudam com a letra nem com o refino.
  const GEMA = { ad: ['AD', 6, 2, .8], ap: ['AP', 11, 3.5, 1.4], critChance: ['crit', 5, 1.8, .7], critDamage: ['CD', 7.5, 2.5, 1], attackSpeed: ['AS', 6, 2, .8, 2], hp: ['HP', 80, 28, 11], armor: ['AR', 10.5, 3.5, 1.4], mr: ['RM', 10.5, 3.5, 1.4], abilityHaste: ['AH', 0, 0, 0, 1.5], moveSpeed: ['MS', 0, 0, 0, 6] };
  const fimDaFaixa = f => FAIXAS[FAIXAS.indexOf(f) + 1] || f + 50;
  function atributos(I, it, nivel) {
    const b = base(I, it.id), l = FORCA[it.l] || 1, q = l * (1 + REFINO[it.r || 0] / 100), f = it.f || 0, idade = f ? 1 / (1 + .12 * Math.max(0, nivel - fimDaFaixa(f)) / 50) : 1, o = {};
    for (const k in b) o[k] = b[k] * (k === 'PA' || k === 'PM' ? l : RAIZ[k] ? Math.sqrt(q) : q) * (ESC[k] ? idade : 1);
    for (const [t, ef] of it.g || []) { const x = GEMA[t]; if (!x) continue; const v = b.MS ? x[4] || 0 : x[I[it.id].c === 'l' ? 1 : I[it.id].c === 'e' ? 2 : 3]; o[x[0]] = (o[x[0]] || 0) + v * (2 + Math.min(100, ef) / 100) / 3; }
    return o;
  }
  // Tipo do caminho pelos itens que ele pede: os talentos mudam de onde vem o dano.
  // O mesmo campeão visto pela lista de itens da faixa de nível dele. s0 guarda o conjunto que o jogo mostra na árvore.
  const vistas = new WeakMap();
  function vista(ch, nivel) {
    if (ch.faixa !== undefined || !ch.p.some(p => p.fx)) return ch; let m = vistas.get(ch); if (!m) vistas.set(ch, m = new Map());
    if (!m.has(nivel)) m.set(nivel, { ...ch, faixa: nivel, p: ch.p.map(p => { const f = p.fx && (p.fx.find(x => nivel >= x[0] && nivel < x[1]) || p.fx[p.fx.length - 1]); return f ? { ...p, s: f[2], s0: p.s } : p; }) }); return m.get(nivel);
  }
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
    const c = champ + p + '/' + (ch.faixa || ''); if (memoR.has(c)) return memoR.get(c); const o = { ap: 0, ad: 0, at: 0, vida: 0 };
    for (const id of ch.p[p].s) if (I[id] && !base(I, id).MS) { const x = partes(I, id); if (x) for (const k in o) o[k] += x[k]; }
    const mx = Math.max(...Object.values(o)) || 1; for (const k in o) o[k] /= mx; const r = { o, set: new Set([...ch.p[p].s, ...ch.p[p].s.map(x => VEM[x]).filter(Boolean)]), it: new Map() }; // só o conjunto que o jogo mostra na árvore: palpite da minha conta não vira "da build"
    memoR.set(c, r); return r;
  }
  function combina(I, champ, ch, p, id) {
    const r = perfil(I, champ, ch, p); if (r.it.has(id)) return r.it.get(id); const x = partes(I, id); let v = .5;
    if (r.set.has(id)) v = 1; else if (x) { v = 0; for (const k in x) v += x[k] * r.o[k]; } r.it.set(id, v); return v;
  }
  // Peça da build fraca (letra D ou C sem refino que compense) quase não ganha o bônus de ser da build. As centrais ganham sempre.
  const daForca = (champ, p, x, ch) => { const q = (FORCA[x.l] || 1) * (1 + REFINO[x.r || 0] / 100); return q >= .87 || eCore(champ, p, x.id, ch) ? 14 : q >= .79 ? 6 : 1; };
  // Espaço vago vale o mesmo que item sem relação com a build: melhor ter algo do que nada.
  function rumo(I, champ, ch, p, itens) {
    let v = 0, n = 0; const set = perfil(I, champ, ch, p).set;
    for (const x of itens) { if (base(I, x.id).MS) { v += set.has(x.id) ? 5 : 0; continue; } n++; v += set.has(x.id) ? daForca(champ, p, x, ch) : -24 * (1 - combina(I, champ, ch, p, x.id)); }
    return v - 24 * Math.max(0, 6 - n);
  }
  // Efeito ao contato fora do ataque básico: habilidades que contam como ataque e talentos que repetem uma parte dele. Devolve contatos por segundo.
  const NATIVO = { irelia: 1, ezreal: 1, yasuo: 1, yone: 1 }, memoC = new Map(); // Q que leva o contato dos itens, pela página de interações
  function repete(champ, ch, p) {
    const c = champ + p; if (memoC.has(c)) return memoC.get(c); const l = [];
    for (const t of ch.p[p].t) for (const f of String(t.e).split(/(?<=\.) /)) {
      const partesF = f.split(';'); let gat = '';
      for (const s of partesF) {
        const g = /(ataque básico|\b[QWER]\b|abater|sofrer|usar uma habilidade)/.exec((/^(.*?):/.exec(s) || [])[1] || ''); if (g) gat = (/^(.*?):/.exec(s) || [])[1];
        const m = /aplica (\d+)% dos efeitos ao contato/.exec(s); if (!m) continue; const cada = +(/uma vez a cada (\d+)\)/.exec(gat) || [0, 1])[1], alvos = +(/(?:em mais|nos) (\d+) monstros/.exec(s) || [0, 1])[1], vezes = +(/, (\d+) vezes/.exec(s) || [0, 1])[1];
        l.push({ q: m[1] / 100 * alvos * vezes / cada, por: /ataque básico/.test(gat) ? 'A' : (/(?:usar|Quando|com) ([QWER])\b/.exec(gat) || [0, 'Q'])[1], rec: +(/Recarga: ([\d,]+) s/.exec(t.e) || [0, '0'])[1].replace(',', '.') });
      }
    }
    memoC.set(c, l); return l;
  }
  // Vida que o Sion juntou nos abates desta caçada, sem a escala do nível. null = ainda não vi.
  let juntou = null; const juntar = v => { juntou = v > 0 ? v : null; };
  const vidaBase = n => n < 20 ? 600 + (n - 1) * 55 : 1645 + Math.min(300, (n - 20) * 1.3);
  // Avalia um conjunto de itens. Devolve as duas notas.
  // A mesma conta se repete milhares de vezes num plano: guarda o resultado para não travar o jogo.
  const contas = new Map(), chaves = new WeakMap(), chaveDe = x => { let k = chaves.get(x); if (k === undefined) chaves.set(x, k = '|' + x.id + x.l + (x.r || 0) + '.' + (x.f || 0) + (x.g ? JSON.stringify(x.g) : '') + (x.sem ? '!' + x.sem : '')); return k; };
  function avaliar(I, champ, ch, p, nivel, itens) {
    let k = champ + p + '/' + nivel + '/' + (juntou || 0) + (ch.faixa ? 'f' : ''); for (const x of itens) k += chaveDe(x);
    let v = contas.get(k); if (!v) { if (contas.size > 30000) contas.clear(); v = Object.freeze(avaliar0(I, champ, ch, p, nivel, itens)); contas.set(k, v); } return v;
  }
  function avaliar0(I, champ, ch, p, nivel, itens) {
    itens = itens.map(x => VIRA[x.id] && I[VIRA[x.id]] ? { ...x, id: VIRA[x.id] } : x);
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
      const cdQ = Math.min(...K[champ].map(k => k[6]).filter(x => x > 0), 12), usoQ = champ === 'yasuo' || champ === 'yone' ? as * .55 : ah / Math.max(1, cdQ), taxaDe = { A: as, Q: usoQ, W: ah / 13, E: ah / 11, R: ah / 80 };
      const toques = as + (NATIVO[champ] ? usoQ : 0) + repete(champ, ch, p).reduce((n, x) => n + x.q * Math.min(taxaDe[x.por], x.rec ? 1 / x.rec : 9), 0) * Math.min(1, n / 120); // os talentos abrem aos poucos
      for (const [f, e, id] of fx) {
        const r = longe && f.r ? f.r : 1, chefe = f.mcSo ? (farm ? .12 : .6) : 1;
        if (f.h) { const [a, ap, ad, hp, t, raro] = f.h, v = (a / e + ap * s.AP + ad * AD * (ad ? mc : 1) + pv(hp, id, e)) * r * al(t) * toques * (raro || 1) * c[2]; ite += v; soma(v, !(ad > 0)); }
        if (f.e) { const [a, ap, ad, hp, t, seg, minha, bonus] = f.e, v = (a / e + ap * s.AP + ad * AD + pv(longe && f.rv ? hp * f.rv : hp, id, e) + (minha || 0) * (hpB + s.HP) + (bonus || 0) * s.HP) * r * al(t) / seg * chefe * c[2]; ite += v; soma(v, !f.fis && (ap > 0 || !ad)); }
        if (f.q) { const [a, ap, hp, t] = f.q, v = (a / e + ap * s.AP + pv(hp, id, e)) * al(t) * .7 * c[2]; ite += v; soma(v, true); }
        if (f.l) lam = Math.max(lam, f.l[0] / e + f.l[1] * s.AP + f.l[2] * adB + pv(f.l[3], id, e));
        if (f.m) am *= 1 + f.m; if (f.mc) am *= 1 + f.mc * (farm ? .12 : .6); if (f.mh) amh += f.mh; if (f.mm) ammm += f.mm; if (f.d) vidaEf += longe && f.dl ? f.dl : f.d; if (f.ms) ms += f.ms;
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
    else if (eCore(champ, p, it.id, ch)) frases.push(`É item central da build de ${cam.n}${vira}: é o que mais combina com os talentos.`);
    else if (r.set.has(it.id)) frases.push(`É da build de ${cam.n}${vira}.`);
    else if (combina(I, champ, ch, p, it.id) >= .6 && x) { const k = Object.keys(x).sort((a, b) => x[b] * r.o[b] - x[a] * r.o[a])[0]; frases.push(`Combina com ${cam.n}${vira || `, que usa ${PEDE[k]}`}.`); }
    else if (!sai) frases.push(`Não é da build de ${cam.n}, mas é melhor do que o espaço vazio.`);
    else frases.push(base(I, it.id).MS ? 'São as melhores botas que você tem para ele.' : `Não é da build de ${cam.n}. Serve até cair um item dela.`);
    if (sai && cam.s.includes(fam(sai.id)) && !cam.s.includes(fam(it.id))) frases.unshift(bemMaisForte(it, sai) ? `${I[sai.id].n} faz parte da build, mas o seu é muito fraco (letra ${sai.l}${sai.r ? ' +' + sai.r : ''}). Troque e volte para ele quando cair um melhor.` : `${I[sai.id].n} faz parte da build, mas hoje este rende mais, e o Poder do jogo também sobe.`);
    if (VIRA[it.id]) frases.push(`Vira ${I[VIRA[it.id]].n}: encha 360 de mana na caçada e evolua na Fonte. A conta já é com ele pronto.`);
    if (it.g || sai && sai.g) frases.push('Já conta as gemas.');
    if (g || d) frases.push(`${g ? 'Ganha ' + g : ''}${g && d ? '; perde ' : d ? 'Perde ' : ''}${d}.`);
    if (f && f.w && !(f.longe && !LONGE.has(champ)) && !(sai && sai.id === it.id)) frases.push(f.w);
    return frases.join('\n');
  }
  /* bolsa e usa: [{id, l, r, f, min}]. usa = null quando não se sabe o que o campeão veste.
     Devolve, para cada nota, a melhor troca e as seguintes, já com o motivo. */
  const MODOS = ['farm', 'dano', 'poder'];
  function melhores(I, champ, ch, p, nivel, bolsa, usa) {
    ch = vista(ch, nivel);
    const vistos = new Set(), cand = bolsa.filter(x => { const k = [x.id, x.l, x.r, x.f, x.min, x.ok, x.g].join(); if (vistos.has(k) || !I[x.id] || !I[x.id].a.length) return false; vistos.add(k); return serve(I, x, nivel); });
    // sem saber o que ele veste, mede em cima de metade do conjunto recomendado, sem mostrar ganho
    const sabe = !!usa, ref = sabe ? usa.filter(x => I[x.id]) : ch.p[p].s.filter(id => I[id] && !bota(I, id)).slice(0, 3).map(id => ({ id, l: 'C', r: 0, f: Math.min(20, nivel) }));
    const zero = avaliar(I, champ, ch, p, nivel, ref), sai = { farm: [], dano: [], poder: [], botaFarm: [], botaDano: [], botaPoder: [] };
    for (const it of cand) {
      const eB = bota(I, it.id), igual = sabe && ref.find(x => fam(x.id) === fam(it.id)), lado = sabe ? ref.filter(x => bota(I, x.id) === eB) : ref.filter(x => x.id === it.id), cheio = sabe ? lado.length >= (eB ? 1 : 6) : lado.length > 0;
      const ops = igual ? [igual] : cheio ? lado : [null], m = {};
      for (const o of ops) { const conj = o ? ref.map(x => x === o ? it : x) : [...ref, it], v = avaliar(I, champ, ch, p, nivel, conj); for (const k of MODOS) { const cru = v[k] - zero[k], g = cru + v.rumo - zero.rumo; if (sabe && o && (cru < -perde(I, ch, p, nivel, [o], [it]) || empata({ champ, ch, p }, o, it, g))) continue; if (!m[k] || g > m[k].g) m[k] = { it, sai: o, g, cru, conj }; } }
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
  const PISO = { farm: 12, dano: 10, poder: 0 }; // não troca se o Poder cair mais que isto (em %): dano nenhum serve com o campeão morto
  // Ser da build conta, mas não vale perder mais que isto (em %) no objetivo escolhido. Em caminho de vida ou armadura a build manda:
  // o dano vem do conjunto inteiro, e item solto de dano parece melhor do que é.
  // Mas só vale perder se a troca dá mais daquilo que a build usa. Sem isso, o item tirava vida de quem vive dela e ainda piorava o dano.
  const doCaminho = (ch, p) => { const d = ch.p[p].dep || ''; return /Vida/.test(d) ? 'HP' : /Armadura/.test(d) ? 'AR' : ''; };
  const perde = (I, ch, p, nivel, sai, entra) => { const k = doCaminho(ch, p), soma = l => l.reduce((n, x) => n + (x && I[x.id] ? atributos(I, x, nivel)[k] || 0 : 0), 0); return k && soma(entra) > soma(sai) ? 15 : 2; };
  const emPct = g => (Math.exp(g / 100) - 1) * 100, queda = d => (1 - Math.exp(-d / 100)) * 100; // diferença em log vira % de ganho ou de perda
  // Ser da build não basta: o conjunto novo tem de ganhar do que ele usava em pelo menos um dos três objetivos.
  const piorTudo = (v, v0) => !!v0 && MODOS.every(k => v[k] < v0[k] - .01);
  // Trocar uma peça da build por outra da mesma build só vale com ganho claro: menos que isto é erro de estimativa, e o item central ficava indo e voltando.
  // Em cadeia (build > meio-termo > item de fora) a conta é sempre contra a peça da build que estava no espaço.
  function burla(I, e, i, it, modo) {
    const o = e.era && e.era[i]; if (!o || o === e.usa[i] || o === it || !daBuild(e, o)) return false;
    const val = x => { const c = e.usa.slice(); c[i] = x; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, c.filter(Boolean)); return v[modo] + v.rumo; };
    return empata(e, o, it, val(it) - val(o));
  }
  // Cópia mais fraca do mesmo item nunca entra no lugar da mais forte.
  const vigor = x => (FORCA[x.l] || 1) * (1 + REFINO[x.r || 0] / 100), bemMaisForte = (a, b) => vigor(a) / vigor(b) >= 1.2, /* letra e refino juntos: umas 2 letras de vantagem. Um D +10 vale mais que um A */ copiaPior = (sai, it) => !!sai && fam(sai.id) === fam(it.id) && vigor(it) < vigor(sai) - 1e-9 && !(sai.f && it.f && sai.f < it.f);
  // Peça central que está na mochila entra no lugar de item de fora da build, mesmo que a estimativa empate ou perca até 5%: os talentos dela pesam mais do que eu consigo calcular. Vale do nível 50 em diante e se ela não for bem mais fraca, contando letra e refino.
  const entraCore = (e, sai, it) => !!sai && e.nivel >= 50 && eCore(e.champ, e.p, it.id, e.ch) && fam(sai.id) !== fam(it.id) && !daBuild(e, sai) && !bemMaisForte(sai, it);
  // Desde 28/12 o refino alto de S, SS e SSS só aumenta o número do Poder, não a caçada. Em Farmar e Dano esse número não vota.
  const inchado = x => !!x && (x.l === 'SSS' || x.l === 'SS' && x.r >= 8 || x.l === 'S' && x.r >= 9), lePoder = (e, sai, it) => e.dif && (e.modo === 'poder' || !inchado(sai) && !inchado(it)) ? e.dif(it, sai) : null;
  // O jogo mostra que o Poder cai e a estimativa sobe menos de 5%: não vale mexer.
  const contraJogo = (e, sai, it, ganho) => { if (!e.dif || !sai || fam(sai.id) === fam(it.id)) return false; const r = lePoder(e, sai, it); return r !== null && r < 0 && emPct(ganho) < EMPATE; };
  // Peças centrais de cada caminho: as que mais talentos da árvore citam em "Brilha com" (3 ou mais), e as que juntam força na caçada. Só saem por uma cópia melhor delas mesmas.
  const CORE = {ahri:['horizon-focus','guinsoos-rageblade','heartsteel spirit-visage'],'aurelion-sol':['cosmic-drive','black-hole-gauntlet','detonation-orb'],braum:['wits-end madreds-bloodrazor','heartsteel','everfrost'],darius:['','','liandrys-torment'],draven:['infinity-edge','liandrys-torment','youmuus-ghostblade'],ezreal:['blade-of-the-ruined-king','ludens-echo','iceborn-gauntlet fimbulwinter frozen-heart'],galio:['','heartsteel','terminus malady'],garen:['stormrazor','titanic-hydra',''],irelia:['blade-of-the-ruined-king wits-end guinsoos-rageblade','titanic-hydra iceborn-gauntlet','liandrys-torment'],katarina:['liandrys-torment','blade-of-the-ruined-king','goredrinker deaths-dance'],locke:['lich-bane','liandrys-torment','heartsteel spirit-visage'],lulu:['horizon-focus','heartsteel','nashors-tooth malady'],lux:['malignance horizon-focus','radiant-virtue','nashors-tooth blackfire-torch malady'],singed:['liandrys-torment blackfire-torch','unending-despair','nashors-tooth'],sion:['heartsteel overlords-bloodmail','','blade-of-the-ruined-king'],twitch:['infinity-edge','liandrys-torment shadowflame','blade-of-the-ruined-king madreds-bloodrazor'],yasuo:['infinity-edge','titanic-hydra','liandrys-torment'],yone:['infinity-edge','blade-of-the-ruined-king','nashors-tooth malady'],zeri:['statikk-shiv','dead-mans-plate heartsteel','statikk-shiv']};
  // Com a lista da faixa, a peça central só segue presa se ainda estiver nela. As que juntam força na caçada ficam sempre: a conta por hora não vê o que já foi juntado.
  const JUNTA = new Set(['heartsteel', 'overlords-bloodmail']);
  const eCore = (champ, p, id, ch) => (CORE[champ] && CORE[champ][p] || '').split(' ').includes(fam(id)) && (!ch || ch.faixa === undefined || JUNTA.has(fam(id)) || ch.p[p].s.includes(fam(id)));
  // Tirar peça da build por item de fora: só se o Poder que o jogo mostra sobe de verdade (1% ou mais). Sem ver esse número, só se for 20% mais forte, contando letra e refino.
  const ORDEM = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  const EMPATE = 5, daBuild = (e, x) => !!x && (e.ch.p[e.p].s.includes(x.id) || e.ch.p[e.p].s.includes(fam(x.id)));
  function empata(e, sai, it, g) {
    if (!sai || sai.id === it.id) return false; if (eCore(e.champ, e.p, sai.id, e.ch) && fam(sai.id) !== fam(it.id)) return true; if (!daBuild(e, sai)) return false; if (daBuild(e, it)) return emPct(g) < EMPATE;
    const real = e.tot ? lePoder(e, sai, it) : null; if (real !== null) return real / e.tot < .01 || emPct(g) < EMPATE;
    return !bemMaisForte(it, sai) || emPct(g) < 10;
  }
  function trocaPara(I, e, it, modo, zero) {
    if (modo !== 'poder' && e.veta && (e.veta.has(marca(it)) || e.veta.has('*') && e.usa.every(Boolean) && !e.usa.some(x => fam(x.id) === fam(it.id)))) return null; // o motor já simulou essa peça nele e viu que perde
    const eB = bota(I, it.id), igual = e.usa.findIndex(x => x && fam(x.id) === fam(it.id)), faixa = eB ? [6] : [0, 1, 2, 3, 4, 5]; let ops = igual >= 0 ? [igual] : faixa.filter(i => !e.usa[i]).slice(0, 1); if (!ops.length) ops = faixa; let m = null;
    for (const i of ops) { const y = e.usa[i], real = modo === 'poder' && e.dif ? e.dif(it, y) : null; /* no objetivo Poder, com o número do jogo, só fica presa a peça que junta força na caçada */ if (copiaPior(y, it) || y && fam(y.id) !== fam(it.id) && (real !== null ? JUNTA.has(fam(y.id)) : eCore(e.champ, e.p, y.id, e.ch))) continue; const c = e.usa.slice(); c[i] = it; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, c.filter(Boolean));
      if (modo === 'poder' && real === null && e.mede && !e.era.includes(it)) continue; // com o Poder já lido, só sugiro o que o jogo confirma. Estimativa misturada com leitura fazia a lista andar em círculo
      if (real === null && entraCore(e, y, it) && MODOS.every(k => emPct(v[k] - zero[k]) > -5)) { const g = 60 + v[modo] - zero[modo]; if (!m || g > m.g) m = { it, i, g }; continue; }
      if (real === null && piorTudo(v, e.ini) || contraJogo(e, y, it, v[modo] - zero[modo])) continue; if (real !== null && real <= 0) continue; // o próprio jogo diz que o Poder não sobe
      const g = real !== null ? 100 * Math.log(1 + real / e.tot) + .002 * (v.rumo - zero.rumo) /* com o número do jogo, ser da build só desempata */ : v[modo] - zero[modo] + v.rumo - zero.rumo; if (real === null && (queda(zero.poder - v.poder) > PISO[modo] || empata(e, e.usa[i], it, g) || e.usa[i] && v[modo] < zero[modo] - perde(I, e.ch, e.p, e.nivel, [e.usa[i]], [it]))) continue; if ((!m || g > m.g || !y && g >= m.g) && !(real === null && burla(I, e, i, it, modo))) m = { it, i, g, real }; }
    return m;
  }
  // Coloca os itens lidos nos 7 espaços do boneco: 6 de item e o de botas.
  function espacos(I, usa) { const s = Array(7).fill(null); let n = 0; for (const x of usa) if (I[x.id]) { if (bota(I, x.id)) s[6] = x; else if (n < 6) s[n++] = x; } return s; }
  const marca = x => x.id + '/' + x.l + '/' + (x.r || 0);
  // Que contas o motor precisa fazer para conferir as trocas de um campeão: antes, depois, e depois sem cada troca. Peça que junta força e lugar vago não entram.
  function provas(q, era) {
    const l = q.trocas.filter(x => x.sai && fam(x.sai.id) !== fam(x.it.id) && !JUNTA.has(fam(x.it.id)));
    return l.length ? { trocas: l, listas: [era, q.usa, ...l.map(x => q.usa.map(y => y === x.it ? x.sai : y))] } : null;
  }
  // Com as notas do motor, devolve as marcas das peças que não pagam a troca.
  function reprovadas(pr, notas, dano) { // em Dano a caçada pode render um pouco menos, mas não despencar
    const ruim = pr.trocas.filter((x, i) => notas[1] < notas[2 + i] * (dano ? .97 : 1.002)); if (ruim.length) return ruim.map(x => marca(x.it));
    if (notas[1] >= notas[0] * (dano ? .97 : 1.005)) return []; let p = 0; pr.trocas.forEach((x, i) => { if (notas[2 + i] > notas[2 + p]) p = i; }); return [marca(pr.trocas[p].it)];
  }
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
    const cabe = (e, i, it) => it && bota(I, it.id) === (i === 6) && serve(I, it, e.nivel) && !copiaPior(e.usa[i], it) && !e.usa.some((x, j) => x && j !== i && fam(x.id) === fam(it.id)), nao = new Set();
    for (const e of l) { e.v0 = val(e, e.base || e.era); e.v = val(e, e.usa); } const bom = (e, v) => !piorTudo(v.t, e.ini) && v.n >= Math.min(e.v0.n, e.v.n) - 1e-9 && v.r >= Math.min(e.v0.r, e.v.r) - perde(I, e.ch, e.p, e.nivel, e.v0.u, v.u) && queda(e.v0.p - v.p) <= Math.max(PISO[e.modo], queda(e.v0.p - e.v.p));
    for (let volta = 0; volta < 8; volta++) {
      const memo = new Map(), resto = (f, j) => { const k = f.champ + j; if (!memo.has(k)) { let m = null; const vistos = new Set(); for (const it of saco) { const c = [it.id, it.l, it.r, it.f, it.min, it.ok, it.g].join(); if (vistos.has(c) || !cabe(f, j, it)) continue; vistos.add(c); const v = val(f, com(f, j, it)); if (bom(f, v) && !contraJogo(f, f.usa[j], it, v.r - f.v.r) && !empata(f, f.usa[j], it, v.n - f.v.n) && !burla(I, f, j, it, f.modo) && (!m || v.n > m.v.n)) m = { it, v }; } memo.set(k, m); } return memo.get(k); };
      let m = null;
      for (const e of l) for (const f of l) if (e !== f) for (let j = 0; j < 7; j++) { const y = f.usa[j]; if (!y) continue; for (let i = 0; i < 7; i++) {
        if (!e.usa[i] || !cabe(e, i, y)) continue; const ve = val(e, com(e, i, y)); if (!bom(e, ve) || ve.n <= e.v.n || contraJogo(e, e.usa[i], y, ve.r - e.v.r) || empata(e, e.usa[i], y, ve.n - e.v.n) || burla(I, e, i, y, e.modo)) continue; const x = e.usa[i], ops = [resto(f, j)]; if (cabe(f, j, x)) { const v = val(f, com(f, j, x)); if (bom(f, v) && !contraJogo(f, y, x, v.r - f.v.r) && !empata(f, y, x, v.n - f.v.n) && !burla(I, f, j, x, f.modo)) ops.push({ it: x, v }); }
        for (const o of ops) if (o) { const g = ve.n - e.v.n + o.v.n - f.v.n, k = [e.champ, f.champ, i, j, volta, o.it.id, o.it.l, o.it.r].join(); if (g >= 2 && !nao.has(k) && (!m || g > m.g)) m = { g, e, f, i, j, x, y, o, ve, k }; }
      } }
      if (!m) break; const { e, f, i, j, x, y, o } = m, antes = [e.usa, f.usa]; e.usa = com(e, i, y); f.usa = com(f, j, o.it);
      if (!ordenar(time, folga).ok) { [e.usa, f.usa] = antes; nao.add(m.k); continue; }
      e.v = m.ve; f.v = o.v; if (o.it !== x) { saco.splice(saco.indexOf(o.it), 1); saco.push(x); }
    }
  }
  // Próximo refino de cada peça vestida, do que rende mais por ouro para o que rende menos.
  function refinos(I, champ, ch, p, nivel, usa, modo, custo, ate = 5) {
    ch = vista(ch, nivel);
    const l = usa.filter(x => I[x.id]), z = avaliar(I, champ, ch, p, nivel, l)[modo];
    return l.filter(x => I[x.id].c === 'l' && (x.r || 0) < ate && !(x.f && fimDaFaixa(x.f) < nivel)).map(x => { const r = x.r || 0, g = emPct(avaliar(I, champ, ch, p, nivel, l.map(y => y === x ? { ...x, r: r + 1 } : y))[modo] - z), o = custo(x.l, r); return { it: x, de: r, g, o, nota: g / o }; }).filter(x => x.g > 0).sort((a, b) => b.nota - a.nota);
  }
  // O jogo mostra que o Poder sobe, e é isso que a pessoa pediu: a estimativa não desfaz.
  const subiu = (e, sai, it) => e.modo === 'poder' && !!e.dif && !!it && e.dif(it, sai) > 0;
  // Quantas trocas do plano deixam o campeão pior em farm, dano e poder.
  function temRuim(I, time) {
    let n = 0; for (const e of time) { const b = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean)); for (let i = 0; i < 7; i++) if (e.usa[i] !== e.era[i] && !subiu(e, e.era[i], e.usa[i]) && !(e.usa[i] && entraCore(e, e.era[i], e.usa[i]))) { const u = e.usa.slice(); u[i] = e.era[i]; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, u.filter(Boolean)); if (MODOS.every(m => emPct(b[m] - v[m]) <= -.5)) n++; } }
    return n;
  }
  // so = 'sim': divide peças entre campeões. 'bolsa': cada um pega da mochila e do que os outros largam. 'sozinho': ninguém pega o que outro largou.
  function montar(I, grupo, bolsa, modo, minimo, folga, so) {
    const dono = new Map(), dividir = so === 'sim', saco = bolsa.map(x => ({ ...x })), nota = (e, u) => u.some(Boolean) ? avaliar(I, e.champ, e.ch, e.p, e.nivel, u.filter(Boolean)) : null, time = grupo.map(g => { const usa = espacos(I, g.usa.map(x => ({ ...x, corpo: 1 }))); return { ...g, modo: g.modo || modo, usa, era: usa.slice(), ini: nota(g, usa) }; });
    const chave = x => [x.id, x.l, x.r, x.f, x.min, x.ok, x.g].join();
    const melhor = e => {
      const zero = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean)), vistos = new Set(); let m = null;
      for (const it of saco) { if (dono.has(it) && dono.get(it) !== e) continue; const k = chave(it); if (vistos.has(k) || !serve(I, it, e.nivel)) continue; vistos.add(k); const x = trocaPara(I, e, it, e.modo, zero); if (x && !e.usa[x.i]) { const c = e.usa.slice(); c[x.i] = it; x.g += .02 * (avaliar(I, e.champ, e.ch, e.p, e.nivel, c.filter(Boolean)).farm - zero.farm) + .001; } if (x && emPct(x.g) >= (!e.usa[x.i] ? 0 : e.usa[x.i] && fam(e.usa[x.i].id) === fam(it.id) || x.real > 0 /* ganho visto no jogo não precisa de folga */ ? Math.min(minimo, .2) : minimo) && (!m || x.g > m.g)) m = x; }
      return m;
    };
    for (let rodada = 0; rodada < 5; rodada++) { // repete até assentar: o que sobrar aqui ele pediria de novo depois de equipar
      const antes = time.map(e => e.usa.slice()), ach = new Map();
      for (let volta = 0; volta < 40; volta++) {
        for (const e of time) if (!ach.has(e)) ach.set(e, melhor(e));
        const e = time.filter(x => ach.get(x)).sort((a, b) => ach.get(b).g - ach.get(a).g)[0]; if (!e) break;
        const { it, i } = ach.get(e), sai = e.usa[i]; e.usa[i] = it; saco.splice(saco.indexOf(it), 1); if (sai) { saco.push(sai); if (so === 'sozinho' && e.era.includes(sai)) dono.set(sai, e); }
        ach.delete(e); for (const o of time) if (sai || (ach.get(o) || {}).it === it) ach.delete(o);
      }
      if (dividir) melhorarDivisao(I, time, saco, folga); desfazerRuins(I, time, saco); voltarPoder(time, saco);
      if (time.every((e, n) => e.usa.every((x, i) => x === antes[n][i]))) break;
      for (const e of time) { e.base = e.usa.slice(); e.ini = nota(e, e.usa); }
    }
    return { time, saco };
  }
  // Cada campeão pode ter o próprio objetivo (g.modo); sem ele, vale o do time.
  // Última conferência, sem o bônus de "é da build": troca que piora farm, dano e poder volta. Se a peça antiga foi para outro campeão, só fica lá se o time ganhar com isso.
  function desfazerRuins(I, time, saco) {
    const v = (e, usa) => avaliar(I, e.champ, e.ch, e.p, e.nivel, usa.filter(Boolean)), rep = u => { const l = u.filter(Boolean).map(x => fam(x.id)); return new Set(l).size < l.length; };
    let algum = false; const pior = (a, b) => MODOS.every(m => a[m] <= b[m] + 1e-9);
    for (let volta = 0; volta < 20; volta++) {
      let fez = false;
      for (const e of time) for (let i = 0; i < 7 && !fez; i++) {
        const o = e.era[i], x = e.usa[i]; if (!o || !x || o === x || subiu(e, o, x)) continue; const ue = e.usa.slice(); ue[i] = o; if (rep(ue)) continue;
        const agora = v(e, e.usa), antes = v(e, ue); if (!pior(agora, antes) || entraCore(e, o, x)) continue;
        const k = saco.indexOf(o); if (k >= 0) { saco.splice(k, 1, x); e.usa = ue; fez = true; continue; }
        for (const f of time) { const j = f === e ? -1 : f.usa.indexOf(o); if (j < 0) continue; const y = f.era[j], uf = f.usa.slice(), s = y ? saco.indexOf(y) : -1; if (y && s < 0 && y !== x) continue; uf[j] = y || null; if (rep(uf)) continue;
          const perdeF = v(f, f.usa)[f.modo] - v(f, uf)[f.modo], ganhaE = antes[e.modo] - agora[e.modo]; if (ganhaE <= perdeF) continue;
          if (y && y !== x) saco.splice(s, 1); if (y !== x) saco.push(x); e.usa = ue; f.usa = uf; fez = true; break; }
      }
      if (!fez) break; algum = true;
    }
    return algum;
  }
  // Objetivo Poder: em cadeia de trocas, o que vale é a peça final contra a que ele usava. Se o jogo mostra que não sobe, fica a antiga.
  function voltarPoder(time, saco) {
    for (const e of time) if (e.modo === 'poder' && e.dif) for (let i = 0; i < 7; i++) {
      const o = e.era[i], x = e.usa[i], k = o && x && o !== x ? saco.indexOf(o) : -1; if (k < 0 || e.usa.some((y, j) => j !== i && y && fam(y.id) === fam(o.id))) continue;
      const r = e.dif(x, o); if (r !== null && r <= 0) { saco.splice(k, 1, x); e.usa[i] = o; }
    }
  }
  // Poder que o jogo mostrou para um campeão (p), com o conjunto j vestido: quanto muda pondo `it` no lugar de `sai`. null = ainda não vi.
  const nomeP = x => x.id + '/' + x.l + '/' + x.r;
  const saiDe = (d, sai) => sai ? d[2] === nomeP(sai) : d[1] === ''; // +3 no lugar das Grevas C não é +3 no lugar das Grevas A
  function difPoder(p, j, it, sai) {
    if (!p || !it) return null; const d = p.d[nomeP(it)]; if (d && saiDe(d, sai) && (sai || p.j === j)) return d[0];
    const a = p.v[nomeP(it)], b = sai ? p.v[nomeP(sai)] : 0; return a === undefined || b === undefined ? null : a - b;
  }
  // O que o plano precisa saber do Poder lido. Já vi baixar o Poder: só volta se o jogo mostrar ganho nesta mesma troca.
  const doPoder = (p, j) => p ? { tot: p.tot || 1500, mede: Object.keys(p.v).length >= 5, dif: (it, sai) => { const k = nomeP(it), d = p.d[k], v = difPoder(p, j, it, sai); return p.nao && p.nao[k] && !(v > 0 && d && d[0] === v && saiDe(d, sai)) ? -1 : v; } } : {};
  // O mesmo plano, a partir de dados simples: roda no segundo plano da extensão para não travar a página do jogo.
  const religar = r => { for (const q of r.quem) { const livre = q.usa.slice(); for (const x of q.trocas) { const i = livre.findIndex(y => marca(y) === marca(x.it) && y.f === x.it.f); if (i >= 0) [x.it] = livre.splice(i, 1); } } return r; }; // a resposta chega copiada: a peça da troca volta a ser a mesma do conjunto
  function arrumarPedido(I, C, q) {
    juntar(q.junta); const g = q.g.map(({ pod, j, veta, ...x }) => ({ ...x, ch: C[x.champ], ...doPoder(pod, j), veta: veta ? new Set(veta) : undefined })); const faz = (alvo, mesmas, firme) => arrumarTime(I, g, q.bolsa, q.modo, q.minimo, q.folga, alvo, mesmas, firme), usaDe = r => Object.fromEntries(r.quem.map(x => [x.champ, x.usa])), igual = (a, b) => Object.keys(a).every(k => a[k].map(marca).sort().join() === (b[k] || []).map(marca).sort().join());
    let r = faz(q.alvo, q.mesmas, false); if (!r.passos.length || q.alvo && igual(q.alvo, usaDe(r))) return r;
    // Lista nova: vejo já o que eu pediria depois de tudo trocado e mostro direto o conjunto final. Assim ninguém põe uma peça para tirar em seguida.
    let fim = r, foi = false; for (let n = 0; n < 4; n++) { const u = usaDe(fim), x = arrumarTime(I, g.map(e => ({ ...e, usa: u[e.champ] })), fim.sobra, q.modo, q.minimo, q.folga); if (!x.passos.length) break; fim = x; foi = true; }
    if (foi) { const x = faz(usaDe(fim), false, true); if (igual(usaDe(fim), usaDe(x))) r = x; } return r;
  }
  // Quem troca à mão faz uma peça por vez, e a cada uma a conta roda de novo. Refazer tudo do zero no meio do caminho podia andar em círculo ou terminar pior.
  // Então o plano que a pessoa já está seguindo só dá lugar a outro se o novo render mais.
  const peloJogo = e => e.modo === 'poder' && !!e.dif; // as trocas dele vêm do número que o jogo mostra
  function manterAlvo(I, time, saco, alvo, mesmas, firme) {
    if (!alvo) return null; const nota = (e, u) => { if (peloJogo(e)) return u.reduce((s, x, i) => s + (x && x !== e.era[i] ? e.dif(x, e.era[i]) || 0 : 0), 0); const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, u.filter(Boolean)); return v[e.modo] + v.rumo; };
    const livres = [...time.flatMap(e => e.era.filter(Boolean)), ...saco.filter(x => !time.some(e => e.era.includes(x))), ...time.flatMap(e => e.usa.filter(x => x && !time.some(o => o.era.includes(x))))], pega = (l, x, nv) => { const c = y => marca(y) === marca(x) && serve(I, y, nv); let i = l.findIndex(y => c(y) && (y.f || 0) === (x.f || 0)); if (i < 0) i = l.findIndex(c); /* entre cópias iguais, a que ele tem nível para usar */ return i < 0 ? null : l.splice(i, 1)[0]; };
    const falta = [], novos = time.map(e => { const a = (alvo[e.champ] || []).slice(), u = Array(7).fill(null); e.era.forEach((x, i) => { const j = x && livres.includes(x) ? a.findIndex(y => marca(y) === marca(x)) : -1; if (j >= 0) { a.splice(j, 1); u[i] = x; livres.splice(livres.indexOf(x), 1); } }); falta.push(a); return u; }); let mudou = false;
    if (time.some(e => !alvo[e.champ])) return null;
    for (let n = 0; n < time.length; n++) for (const x of falta[n]) {
      const e = time[n], it = pega(livres, x, e.nivel), u = novos[n], b = bota(I, x.id); if (!it || e.veta && (e.veta.has(marca(it)) || e.veta.has('*'))) return null; mudou = true;
      let i = e.era.findIndex((y, j) => y && !u[j] && fam(y.id) === fam(it.id)); if (i < 0) i = b ? 6 : [0, 1, 2, 3, 4, 5].find(j => !u[j] && !e.era[j]) ?? [0, 1, 2, 3, 4, 5].find(j => !u[j]); if (i === undefined || u[i]) return null; u[i] = it;
    }
    if (!mudou && !mesmas || novos.some((u, n) => u.filter(Boolean).length < time[n].era.filter(Boolean).length)) return null;
    let a = 0, b = 0; if (time.some((e, n) => peloJogo(e) && novos[n].some((x, i) => { const v = x && x !== e.era[i] ? e.dif(x, e.era[i]) : 1; return v === null || v <= 0; }))) return null; /* o jogo mostra que este passo não sobe mais */ time.forEach((e, n) => { a += nota(e, novos[n]); b += nota(e, e.usa); }); if (!firme && !(mudou && mesmas) && b > a + (mudou ? .5 : 1e-6)) return null; // plano terminado e nada novo na mochila: só muda se render mais
    time.forEach((e, n) => { e.usa = novos[n]; }); return livres;
  }
  function arrumarTime(I, grupo, bolsa, modo, minimo = 1, folga = true, alvo = null, mesmas = false, firme = false) {
    grupo = grupo.map(g => ({ ...g, ch: vista(g.ch, g.nivel) }));
    let { time, saco } = montar(I, grupo, bolsa, modo, minimo, folga, 'sim'), ruins = temRuim(I, time);
    for (const so of ['bolsa', 'sozinho']) { if (!ruins) break; const b = montar(I, grupo, bolsa, modo, minimo, folga, so), n = temRuim(I, b.time); if (n < ruins) { ({ time, saco } = b); ruins = n; } } // dividir peças entre campeões às vezes prejudica um deles: aí cada um só pega da mochila
    // Montar uma vez só para no primeiro bom arranjo. Procuro de novo a partir dele, e com só parte do time trocada, enquanto render mais: a lista já sai com o conjunto final.
    // Enquanto a pessoa segue um plano com as mesmas peças, não preciso procurar outra vez.
    const seguro = alvo && mesmas && !grupo.some(g => g.veta && g.veta.size && (g.veta.has('*') || (alvo[g.champ] || []).some(x => g.veta.has(marca(x)))));
    if (!seguro && !time.every(peloJogo)) {
      const usado = e => e.usa.filter(Boolean).map(marca).sort().join(), preso = time.map(e => peloJogo(e) ? usado(e) : null), igual = t => t.every((e, i) => preso[i] === null || usado(e) === preso[i]); /* quem segue o número do jogo não muda por causa dos outros */
      const soma = t => t.reduce((s, e, i) => { if (preso[i] !== null) return s; const v = avaliar(I, e.champ, e.ch, e.p, e.nivel, e.usa.filter(Boolean)); return s + v[e.modo] + v.rumo; }, 0), todas = [...grupo.flatMap(g => g.usa), ...bolsa].map(marca);
      const segue = usas => { const l = todas.slice(); for (const x of usas.flat()) { const i = l.indexOf(marca(x)); if (i < 0) return null; l.splice(i, 1); } const m = new Map(); for (const k of l) m.set(k, (m.get(k) || 0) + 1); const sobra = [...grupo.flatMap(g => g.usa), ...bolsa].filter(x => { const n = m.get(marca(x)); if (!n) return false; m.set(marca(x), n - 1); return true; }); return montar(I, grupo.map((g, i) => ({ ...g, usa: usas[i] })), sobra, modo, minimo, folga, 'sim'); };
      const era = grupo.map(g => g.usa), usaDe = t => t.map((e, i) => preso[i] === null ? e.usa.filter(Boolean) : era[i]), val = (e, u) => avaliar(I, e.champ, e.ch, e.p, e.nivel, u)[e.modo], piso = time.map((e, i) => Math.min(val(e, era[i]), val(e, e.usa.filter(Boolean)))), cai = t => t.some((e, i) => preso[i] === null && val(e, e.usa.filter(Boolean)) < piso[i] - 1e-9); /* ninguém paga pela melhora do outro */ let vez = usaDe(time), melhor = soma(time), foi = false;
      for (let n = 0; n < 5; n++) {
        let achou = false; const comeco = [vez, ...(time.length > 1 ? time.flatMap((_, k) => k ? [vez.map((u, i) => i < k ? u : era[i])] : []) : []), ...(time.length > 2 ? vez.map((u, k) => vez.map((v, i) => i === k ? v : era[i])).slice(1) : [])], base = vez;
        for (const c of comeco) { if (c !== base && n && !achou && c.every((u, i) => u === era[i])) continue; const m = segue(c); if (!m) continue; const s = soma(m.time); if (s > melhor + .5 && !cai(m.time) && igual(m.time)) { melhor = s; vez = usaDe(m.time); foi = achou = true; } }
        if (!achou) break;
      }
      if (foi) { const l = manterAlvo(I, time, saco, Object.fromEntries(time.map((e, i) => [e.champ, preso[i] === null ? vez[i] : e.usa.filter(Boolean)])), false, true); if (l) { saco = l; const u0 = time.map(e => e.usa.slice()), s0 = l.slice(); desfazerRuins(I, time, saco); if (cai(time) || !igual(time)) { time.forEach((e, i) => { e.usa = u0[i]; }); saco = s0; } } }
    }
    saco = manterAlvo(I, time, saco, alvo, mesmas, firme) || saco; const { passos } = ordenar(time, folga), naBolsa = new Set(saco);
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
      if (build.has(it.id) || build.has(fam(it.id))) return 'fica'; const p = preco ? preco(it) : null; if (p >= 15000) return 'ver';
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
  const avaliarTroca = (I, champ, ch, p, nivel, de, para) => (ch = vista(ch, nivel), emPct(avaliar(I, champ, ch, p, nivel, para).dano - avaliar(I, champ, ch, p, nivel, de).dano));
  // Qual caminho pede o mesmo tipo de atributo que ele já veste. null = não dá para saber.
  function peloCorpo(I, champ, ch, usa) {
    const l = (usa || []).filter(x => I[x.id] && !bota(I, x.id)), o = { ap: 0, ad: 0, at: 0, vida: 0 }; let n = 0;
    for (const x of l) { const y = partes(I, x.id); if (y) { n++; for (const k in o) o[k] += y[k]; } } if (n < 3) return null;
    const nota = [0, 1, 2].map(p => { const r = perfil(I, champ, ch, p).o, t = Object.values(r).reduce((a, b) => a + b, 0) || 1; let s = 0; for (const k in o) s += Math.min(o[k] / n, r[k] / t); return s + .08 * new Set(l.map(x => x.id).filter(x => ch.p[p].s.includes(x))).size; }), or = [0, 1, 2].sort((a, b) => nota[b] - nota[a]);
    return nota[or[0]] >= .5 && nota[or[0]] - nota[or[1]] >= .4 ? or[0] : null;
  }
  return { religar, difPoder, doPoder, arrumarPedido, eCore, vista, provas, reprovadas, VIRA, VEM, fam, juntar, vidaBase, peloCorpo, diferenca, avaliarTroca, combina, refinos, serve, CLS, F, P, MODOS, bota, melhores, lembrar, arrumarTime, limpeza, espacos, motivo, combina, FAIXAS, FORCA, base, atributos, tipo, avaliar, escala, fimDaFaixa };
})();
if (typeof module !== 'undefined') module.exports = SENT_ITENS;
