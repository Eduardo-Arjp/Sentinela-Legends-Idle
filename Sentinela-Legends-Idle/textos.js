// Textos do guia. Fonte dos números: wiki oficial do jogo, publicada em 25/12/2026.
var SENT_TEXTOS = {
  jornada: [
    [1, 10, 'Primeiros passos', ['Rota Inferior até abrir a Rota do Meio (nível 13).', 'Na Forja, itens C baratos enchem os espaços: não gaste refino neles.', 'No nível 10 abre o Mercado. Épicos B ou A costumam valer mais que qualquer coisa da Forja.', 'Pontos: um por nível. Complete os 4 talentos de 6 pontos do seu caminho antes de espalhar.']],
    [10, 20, 'Montando a base', ['Rota do Meio a partir do 15.', 'Todo dia: voto no TopIdle (+50% de XP por 4 h) e missões do Diário.', 'Entrar no servidor do Discord e vincular a conta dá +5% de XP.', 'Comece as façanhas cedo: elas contam sozinhas enquanto você caça e liberam as técnicas depois.']],
    [20, 45, 'Primeiros lendários', ['Itens lendários pedem nível 20. Krugs · Azul (30–65) é a primeira zona que solta lendário em abate comum.', 'Guarde 45 pontos no caminho principal e feche a postura (fileira 5): é um dos maiores saltos.', 'Junte D em C e C em B: 100% de chance. B em A cai para 25%, então só com sobra.', 'Marque na Sentinela os itens do seu set como favoritos.']],
    [45, 100, 'Set de verdade', ['Lobos · Azul (50) já solta moeda de Platina e, no chefe, Hextech.', 'Troque item por item: o item perde força quando você passa da faixa seguinte (20, 50, 100, 150…).', 'Refino até +5 ou +6 é barato. Do +7 em diante a falha volta 1 nível.', 'Complete a segunda técnica (70 pontos no caminho).']],
    [100, 200, 'Meio do jogo', ['Misturar caminhos rende: as fileiras de baixo dos outros dois custam pouco e valem muito.', 'Combos são grátis: dois talentos no máximo ligam o efeito extra sozinhos.', 'Chefe não é sorteio de lendário só: em 3 chefes seguidos, pelo menos um deixa item.', 'Itens A têm 2 gemas. Encaixe antes de trocar de letra.']],
    [200, 350, 'Lado vermelho', ['Zonas vermelhas soltam todas as moedas.', 'Mire em letra S ou maior: só S, SS e SSS sobem de faixa e acompanham você para sempre.', 'Subir de faixa nunca falha e guarda refino e encaixes, mas gasta itens do mesmo tipo.', 'Ápice: 190 pontos no caminho e a façanha feita. Só um ápice por caminho.']],
    [350, 501, 'Endgame', ['O último ponto da árvore vem no nível 500 e o nível continua subindo sem teto.', 'Obra do Ornn: item lendário, letra A ou maior, em +10.', 'SS em SSS tem no máximo 0,5% de chance; não faça com o que está usando.', 'Azuporã · Vermelho (465–500) é a última zona da lista.', 'Compare refinos na aba Forja: muitas vezes uma letra acima vale mais que três refinos.']]
  ],
  dicas: [
    ['Árvore', ['Redistribuir devolve todos os pontos do campeão e mantém as façanhas. A primeira vez custa 500 mil de ouro e o preço dobra a cada uso na conta. Teste cedo, não tarde.', 'A fileira abre pelos pontos nas fileiras DE BAIXO do MESMO caminho. A raiz não conta para abrir fileira.', 'Façanhas pedidas por técnica e ápice contam na caçada. Se a técnica está travada, siga pondo pontos no passo seguinte.', 'Talentos do tipo “ganha AP igual a X% da Vida de bônus” só valem com itens daquele atributo.']],
    ['XP e caçada', ['Acima do topo da zona o XP cai 2% por nível, até sobrar 10%. Mude de zona antes disso.', 'Cada nível do monstro acima do seu reduz seu dano. Subir cedo demais pode render menos.', 'Elite paga 5× o XP.', 'A caçada segue até 12 h com o jogo fechado.', 'Poções acabando travam a caçada; ligue a compra automática em Caça automática.', 'Abra o Hunt Analyzer (H) antes e depois de trocar item ou talento: o número que decide é XP por hora.']],
    ['Itens e forja', ['Não derreta: item trancado, equipado, S ou maior, nem o que tem encaixe usado.', 'Item comprado na Forja fica marcado: não derrete, não junta e não vende no Mercado.', 'Uma letra acima vale mais que um refino a mais (A +6 vence B +7).', 'Velocidade de ataque conta inteira até 2 por segundo; o que passa conta metade.']],
    ['Mercado', ['O anúncio dura 48 h, fica 60 s em espera antes de poder ser comprado, e o jogo cobra 5% de taxa.', 'Mediana só aparece com 3 vendas ou mais em 30 dias. Com menos, compare com a última venda e desconfie.', 'O sino (Alvos) do próprio jogo aceita até 10 itens. Use junto com os favoritos daqui.', 'Preço baixo em letra D ou C de lendário quase sempre é só isso: preço de item fraco.']],
    ['Time', ['Shift+1 a Shift+4 troca o campeão em foco; as caçadas seguem.', 'Cada campeão tem nível, árvore e itens próprios. Ouro, mochila e poções são da conta.', 'Um ! no cartão avisa que a caçada dele acabou.']]
  ],
  novo: [
    'Caiu um lendário? Aparece uma festa na tela, com o item, quem achou e o que fazer com ele.',
    'Aba Drops: tudo que já caiu, quando, onde e qual campeão mais acha.',
    'No Lojista, aba Vender: $ marca o que dá para vender sem medo, e ? o que vale ver o preço.',
    'O time inteiro na tela Agora, e aviso quando a mochila enche.',
    'Visual novo, com 4 cores em Ajustes.'
  ],
  teclas: [['K', 'Árvore'], ['I', 'Mochila'], ['C', 'Ficha'], ['M', 'Mapa'], ['P', 'Mercado'], ['H', 'Hunt Analyzer'], ['J', 'Diário'], ['T', 'Passe'], ['O', 'Coleção'], ['N', 'Clã'], ['R', 'Ranking'], ['V', 'Atributos'], ['B', 'Voltar à Fonte'], ['Shift+1–4', 'Trocar o foco']]
};
