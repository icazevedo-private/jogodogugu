---
name: gugu-desenho
description: Criar, simplificar ou revisar cartas de Desenho do Jogo do Gugu. Avaliar o primeiro palpite, a liberdade de representação, o equilíbrio dos desafios e os asteriscos.
---

# Desenho

Ler o [AGENTS.md](../../../AGENTS.md) e consultar as cartas 47, 125 e 132 em `baralhos.desenho` de `cartas.js`. Usar o português que a família falaria à mesa.

## Escolher um conceito por opção

Buscar a dificuldade na representação do conceito. Deixar a cena, os objetos de apoio e os gestos por conta de quem desenha. Aceitar uma solução difícil de desenhar quando o palpite for natural.

| Evitar | Preferir | Motivo |
| --- | --- | --- |
| bebê de fralda | bebê | A fralda é uma pista que o jogador pode escolher. |
| ilha com coqueiro | ilha | O coqueiro é só um dos caminhos até a resposta. |
| rede entre árvores | rede | A posição da rede é livre. |
| concha de feijão | concha | O conteúdo da concha é dispensável. |
| gato de chapéu | gato | O acessório não define o animal. |
| homem de terno | terno | A roupa já é um conceito completo. |
| palhaço triste | tristeza | A emoção pode ser desenhada de muitas maneiras. |
| copo com canudo | canudo | Escolher um único foco. |

Usar a tabela para decidir o que cortar. Quando a versão curta já existir, buscar outra ideia. Conferir também variações de número, gênero, diminutivos e sinônimos que produziriam o mesmo desenho.

Preservar expressões consagradas cujo sentido dependa do conjunto. “Cadeira de rodas”, “estrela-do-mar”, “dor de cabeça” e “pé-frio” têm significado próprio. Conferir se alguém diria a expressão inteira ao ver o desenho. Evitar exigir cor, sabor, material, espécie, pose ou cenário por mero detalhe.

## Testar as seis opções de cada carta

1. Imaginar cinco pessoas desenhando a mesma opção. Elas podem escolher soluções próprias? Para objetos simples, uma silhueta óbvia já basta. Para conceitos, tentar imaginar duas pistas visuais diferentes.
2. Esconder mentalmente a resposta. Qual seria o primeiro palpite razoável de uma criança ou de um adulto? Se quem acerta o essencial ainda precisar adivinhar palavras extras, simplificar ou substituir.
3. Variar objetos, bichos, comida, situações cotidianas, humor, expressões e sentimentos. Combinar itens fáceis de reconhecer com desafios como “apaixonado”, “ciúme”, “preguiça”, “vergonha”, “azar”, “desastrado” e “casamento”. Para “apaixonado”, imaginar tanto um rosto com corações quanto alguém oferecendo flores.
4. Escrever substantivos, adjetivos ou expressões nominais em minúsculas, salvo grafia própria. Excluir verbos, comandos, ações no infinitivo e cores. Conferir que o desenho funcione com lápis comum, sem escrever a resposta.
5. Ler a carta inteira. Evitar blocos do mesmo tema ou de seis desafios abstratos. Conferir as respostas dos três baralhos antes de fechar a seleção. Tratar todos os exemplos acima como referências, sujeitos à mesma verificação de repetição.

## Gravar e validar

Salvar `numero`, `tipo` igual a `Desenho`, seis `itens` e `asteriscos`. Preservar números e posições ao revisar. Em cartas novas, sortear as posições uma vez antes da publicação e gravar índices distintos de 1 a 6 em ordem crescente. Manter metade das cartas com um asterisco e metade com dois, independentemente da dificuldade.

Nesta edição de 200 cartas, conferir 100 de cada, 50 marcações por linha e as 15 duplas e seis posições simples representadas. Em expansões, distribuir as marcações tão igualmente quanto o novo total permitir.

Executar `node verificar.cjs` na raiz. O jogo e a impressão leem o mesmo `cartas.js`. Conferir as opções revisadas e a posição dos asteriscos no jogo e em um novo PDF. Seguir o AGENTS.md para os testes e a publicação.
