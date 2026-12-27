# Manutenção editorial do Jogo do Gugu

Antes de criar, substituir ou revisar cartas, leia a orientação do baralho correspondente.

- [Desenho](.agents/skills/gugu-desenho/SKILL.md) orienta a escolha de palavras, o nível de desafio e os asteriscos.
- [Mímica](.agents/skills/gugu-mimica/SKILL.md) orienta a seleção de filmes e músicas.
- [Dicas](.agents/skills/gugu-dicas/SKILL.md) orienta a classificação e a progressão das pistas.

Incorpore decisões editoriais novas na orientação relevante, com um exemplo curto e o motivo. Substitua instruções superadas. Distinga preferências confirmadas de escolhas feitas só para esta edição. Evite levar correções de um baralho aos demais. Preserve os trechos já aprovados e restrinja as mudanças ao pedido.

## Preparar o conteúdo

- Escreva em português brasileiro para famílias de várias gerações. Varie o repertório e confira a leitura em voz alta. Use as fotos das cartas como referência de hierarquia, densidade e legibilidade.
- Edite o baralho correspondente em `cartas.js`. Grave cada carta pronta com `numero` sequencial, `tipo` e seis entradas em `itens`. Pode preparar um conjunto de candidatos antes de publicar. Durante o jogo, embaralhe somente a ordem das cartas.
- Confira a coleção inteira antes de aceitar sugestões. Compare os títulos de Mímica, as palavras de Desenho e as respostas de Dicas. Evite repetições, inclusive variantes de pontuação e acentos ou disfarçadas por qualificadores.
- Ao expandir, acrescente no final de cada lista. O progresso salvo em `mesa.js` usa índices. Planeje como incluir as novas cartas nas filas antigas, sem apagar o histórico. Atualize os totais da edição no verificador, na interface, nos metadados e no README. Mantenha os testes de proporção e unicidade.

## Conferir antes de publicar

1. Rode `node verificar.cjs`. O jogo e a impressão publicada leem o mesmo `cartas.js`. Preserve essa fonte única e nunca cole os dados no HTML do site. Só o download para uso offline contém uma cópia fixa. Revise as mudanças e aumente a versão do cache de `sw.js` ao alterar o jogo.
2. Confira as cartas mais longas no celular e no PDF. Teste a última carta, a confirmação ou o deslize para guardar, a persistência após recarregar e o funcionamento offline.
3. Mantenha a página de impressão fora dos menus e dos links do jogo. Preserve as frentes brancas, os fundos opcionais dos versos e a posição espelhada das cartas no verso. Use Gerar PDF e confira uma folha de cada baralho em escala de 100%. O padrão é 55 × 77 mm (sleeves), com opção de 53 × 75 mm (original). Nos dois tamanhos, confira 11 cartas por A4, seis em pé e cinco giradas em sentido oposto no verso, para um total de 55 folhas ou 110 páginas. Na opção A4 de 48 × 69 mm, as 600 cartas devem ocupar 38 folhas e 76 páginas intercaladas, sem páginas extras de rodapé. O botão de PDF deve gerar páginas físicas diretamente para evitar a repaginação do Safari.
4. Em uma publicação autorizada, confira se os arquivos servidos pelo GitHub Pages correspondem aos testados. Mantenha as orientações editoriais no repositório, fora da interface do jogo.
