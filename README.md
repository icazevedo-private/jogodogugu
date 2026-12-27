# Jogo do Gugu · Cartas e tabuleiro

[Edição de fãs para jogar em família](https://icazevedo-private.github.io/jogodogugu/). Abra o manual em “Regras” na tela inicial. Jogue só com as cartas ou entre no [modo com tabuleiro](https://icazevedo-private.github.io/jogodogugu/#tabuleiro). Esta adaptação independente não é uma edição oficial.

Escolha uma das três pilhas. Só quem está com o aparelho deve ver a frente da carta. Em Dicas, leia as pistas em ordem sem revelar a resposta. Deslize a seta até o fim para guardar ou toque nela e confirme. “Última carta” reabre a carta sem consumir outra. “Reembaralhar” reinicia os três baralhos.

## Tabuleiro

Duas equipes dividem o aparelho. Escolham a duração da ampulheta, rolem os dados para definir a primeira equipe e sigam as instruções de cada casa. Entreguem o aparelho a quem vai representar a palavra ou ler as dicas antes de revelar a carta. Em Desenho, usem o papel ou a tela. Para as disputas simultâneas com asterisco, usem lápis e papel. Toquem no tabuleiro para ampliá-lo.

A casa onde o peão está define a prova da vez. Em Mímica e Desenho, o dado indica o item da carta e quantas casas avançar se a equipe acertar. Após a confirmação do acerto, o peão avança casa por casa. A casa de chegada define a prova da próxima vez da equipe.

Os dois peões começam na casa 1 (Início), de Mímica. Por exemplo, ao tirar 2 na primeira jogada, faça a mímica do item 2. Com o acerto, o peão avança duas casas e chega à casa 3.

Na tela “Quem começa?”, o botão “Testar som” reproduz os dados sem rolar nem alterar a partida. Se não ouvir, verifique o volume de mídia e a saída de áudio do aparelho.

A ampulheta digital começa em 1 min e 30 s por padrão. O manual físico não especifica a duração. Revelem a carta, leiam o item em destaque e toquem em “Iniciar tempo” para começar a contagem. Três bipes avisam quando o tempo acaba. Mantenham o app aberto e o som do aparelho ligado. Na tela de desenho, é possível desfazer o último traço ou limpar o quadro e desfazer a limpeza.

Em Livre e Desafio, role o dado uma vez. Em Livre, a própria equipe escolhe entre Mímica e Desenho. Em Desafio, a adversária escolhe e devolve o aparelho a quem rolou o dado. O asterisco indica desenho simultâneo no papel.

Em Dicas, passe o aparelho a um adversário sem rolar o dado. Ele anuncia a categoria e lê as dicas em ordem, a pedido de quem joga. Ao iniciar, a primeira dica fica legível. Cada toque revela mais uma e mantém as anteriores à vista. Só a pessoa da vez dá um palpite por dica. Um acerto vale 6, 5, 4, 3, 2 ou 1 casa, conforme o número de dicas usadas.

A partida tem filas próprias e progresso local independente das cartas avulsas. O relógio continua contando ao sair. Confirmem o resultado da jogada mesmo se o tempo já tiver acabado. Ao chegar à casa 40, a equipe precisa acertar o último desenho na sua vez para vencer. Os traços desenhados na tela são temporários.

## Baralhos

- Mímica tem 100 cartas com filmes e 100 com músicas nacionais. São seis títulos por carta.
- Desenho tem 200 cartas com seis itens cada. São 100 cartas com um asterisco e 100 com dois. As posições são fixas.
- Dicas tem 70 cartas de Pessoa (incluindo personagens), 65 de Lugar e 65 de Coisa.

O conteúdo e a numeração estão fixos em `cartas.js`. Só a ordem de compra é sorteada. O progresso é local a cada navegador e aparelho. A página pode ser reaberta offline depois de concluído o primeiro carregamento e a instalação do cache, se o navegador permitir.

## Desenvolvimento

Sirva esta pasta com `python3 -m http.server 8000` e abra http://localhost:8000/. Não há compilação nem dependências de execução. Para conferir as cartas, execute `node verificar.cjs`. Em cada alteração do site, atualize a versão do cache em `sw.js`. O GitHub Pages publica a raiz de main.

## Referências

- [Ludopedia](https://ludopedia.com.br/jogo/jogo-do-gugu) e exemplares físicos para o formato dos baralhos.
- [Observatório da ANCINE](https://www.gov.br/ancine/pt-br/oca/publicacoes-2/mercado-audiovisual-brasileiro/cinema) e [paradas brasileiras do Spotify compiladas pelo Kworb](https://kworb.net/spotify/country/br_daily_totals.html) como apoio à seleção de títulos.
- Fontes Bevan e Roboto Slab. Licenças em `fontes.txt`.

