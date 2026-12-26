# Jogo do Gugu · Cartas

[Edição de fãs para jogar em família](https://icazevedo-private.github.io/jogodogugu/). Use o tabuleiro, o dado e as regras que vocês já têm. Esta adaptação independente não é uma edição oficial.

Escolha uma das três pilhas. Só quem está com o aparelho deve ver a frente da carta. Em Dicas, leia as pistas em ordem sem revelar a resposta. Deslize a seta até o fim para guardar ou toque nela e confirme. “Última carta” reabre a carta sem consumir outra. “Reembaralhar” reinicia os três baralhos.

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

