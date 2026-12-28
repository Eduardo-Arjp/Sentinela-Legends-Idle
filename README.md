# Sentinela · Legends Idle

Extensão de navegador que ajuda a jogar [Legends Idle](https://legendsidle.lol). Mostra o próximo talento, o melhor item da mochila para cada campeão e deixa você arrumar a tela do jogo.

## Instalar

### Chrome, Edge, Brave, Opera, Opera GX e Vivaldi

1. Baixe `Sentinela-Legends-Idle.zip` na [última versão](https://github.com/Eduardo-Arjp/Sentinela-Legends-Idle/releases/latest).
2. Extraia numa pasta que você não vai apagar.
3. Abra a página de extensões e ligue o **Modo do desenvolvedor**: `chrome://extensions`, `edge://extensions`, `brave://extensions`, `opera://extensions` ou `vivaldi://extensions`.
4. Clique em **Carregar sem compactação** e escolha a pasta `Sentinela-Legends-Idle`.
5. Volte ao jogo e aperte F5. Aparece um botão com uma sentinela no canto esquerdo.

### Firefox (em teste)

Precisa do Firefox 128 ou mais novo, no computador. Por enquanto o Firefox tira a extensão quando fecha, e é preciso carregar de novo.

1. Baixe `Sentinela-Legends-Idle-Firefox.zip` na [última versão](https://github.com/Eduardo-Arjp/Sentinela-Legends-Idle/releases/latest) e extraia.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Clique em **Carregar extensão temporária** e escolha o arquivo `manifest.json` da pasta.
4. Volte ao jogo e aperte F5. Se a Sentinela não aparecer, clique no ícone de extensões e permita o acesso a legendsidle.lol.

### Atualizar

Troque os arquivos da pasta, clique na setinha de recarregar da extensão e aperte F5 no jogo. Seus ajustes continuam.

## O que tem

- **Lendário caiu:** uma festa na tela mostra o item, quem achou e o que fazer com ele. Com o jogo escondido, avisa no Windows.
- **Drops:** histórico do que caiu, quando, onde e qual campeão mais acha.
- **Lojista:** marca o que dá para vender sem medo e o que vale ver o preço antes. Quem vende é você.
- **Tierlists:** os melhores campeões para farmar, do nível 1 ao 45 e do 45 ao máximo, e uma prévia estimada do PvP, que ainda não saiu.
- **Top 5:** lê os perfis públicos do ranking e mostra itens, letra, refino e atributos dos 5 melhores, por campeão ou do servidor. A árvore é deduzida, e dá para segui-la na sua.
- **Simulador:** refaz a sua caçada golpe a golpe e mostra quanto cada item vale e o que trocar.
- **Ouro por hora:** soma o time inteiro, na tela.
- **Hunts:** a melhor zona para cada campeão do time, para XP, ouro ou os lendários que faltam na build. Usa as estimativas do próprio jogo, lidas do mapa quando você o abre. Um botão manda o time para a zona que rende mais.
- **Vou dormir:** confere poções, mochila, zona e itens antes de você sair, e diz em que nível o time deve acordar. Na volta, conta o que aconteceu.
- **Redistribuir:** veja outro caminho com os itens que você já tem, a ordem dos pontos e o preço, antes de gastar ouro.
- **Golpes para matar:** escreva o número do seu golpe e veja em que zona ele mata de uma vez.
- **Busca:** campeão, item, aba ou dica, no alto do painel.
- **Comparar caçadas:** fixe uma caçada, troque um item e veja se os abates, o XP e as mortes melhoraram.
- **Build:** 19 campeões, 3 caminhos cada, na ordem do nível 1 ao 500, com os itens que mais rendem em cada faixa de nível. Na árvore do jogo, os números 1, 2 e 3 mostram onde pôr os pontos.
- **XP por hora:** o ritmo do campeão em foco e o tempo para o próximo nível, sempre na tela.
- **Mochila:** cada item mostra todos os campeões que aproveitam, quanto ganham e por quê.
- **Atributos:** na mochila, embaixo do boneco, com o que muda ao passar o mouse num item ou trocar.
- **O que falta:** o próximo passo de cada campeão, do mais importante para o menos.
- **Baú:** abra uma vez, mesmo caçando, e ela diz se tem item melhor guardado.
- **Equipar com um clique:** escolha **Farmar**, **Dano** ou **Poder** e aperte **Equipar time**. Em Farmar, ela simula a caçada com e sem cada troca antes de sugerir. Ela mostra as trocas antes, faz uma por uma, e dá para parar ou desfazer. Cada campeão pode ter o próprio objetivo, ou ficar como está.
- **Interface:** mova, aumente ou esconda o minimapa, o chat, os campeões e o menu.
- **Chat:** tamanho da letra, transparência, palavras em destaque e mensagens escondidas.
- **Itens, Jornada, Forja e Dicas:** onde cada item cai, quanto tempo falta para cada faixa de item, custo do refino e um guia por fase.
- **Avisos:** campeão parado, poção acabando, mochila cheia e pontos livres.

**Mercado:** a Sentinela não lê os anúncios. Os Termos de Uso do jogo (item 4.5) proíbem extensão que vigie o mercado.

## O que ela faz e não faz

Ela lê a tela do jogo e muda o visual dela. **Ler o time** abre a mochila e a árvore de cada campeão só para ver. Só mexe no jogo quando você aperta um botão: **Equipar**, **Ler o time**, **Desfazer**, **Mandar o time** ou **Ler o top 5**, que abre o ranking e lê os perfis públicos. Com a mochila aberta, ela abre a janela Atributos (V) do jogo atrás, para ler os números, e fecha junto. No objetivo Poder, põe cada campeão em foco enquanto equipa. Não compra, não vende, não gasta pontos. As configurações ficam no seu navegador.

**O que sai do seu navegador:** só um número sorteado, trocado todo dia, que serve para mostrar quantas Sentinelas estão abertas agora. Ele vai para um servidor da própria Sentinela na Cloudflare a cada 5 minutos e é apagado depois que você fecha o jogo. Não vai nada da sua conta, do time ou do jogo. Dá para desligar em **Ajustes**. No Firefox nada é enviado, ela só lê o total. Veja a [política de privacidade](PRIVACIDADE.md).

As builds e os ganhos em % são estimativas de um simulador próprio, escrito em Rust e compilado para WebAssembly (`motor.wasm`), com os números da [wiki](https://wiki.legendsidle.lol). Confirme o XP por hora no Hunt Analyzer do jogo.

Projeto de fã, sem ligação com a equipe do Legends Idle.
