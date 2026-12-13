# Texas Hold'em ♠

Poker Texas Hold'em (No-Limit): você contra 1 a 6 adversários, cada um com seu jeito de jogar.
No menu inicial você escolhe quantos são e com quantas fichas todos começam (de $100 a $1.000).
Os blinds são **$5/$10**.

Feito com **React + JavaScript + Vite**, sem bibliotecas extras.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando              | O que faz                              |
| -------------------- | -------------------------------------- |
| `npm run dev`        | Inicia o jogo em modo desenvolvimento  |
| `npm test`           | Roda os testes automatizados           |
| `npm run test:watch` | Roda os testes a cada alteração        |
| `npm run lint`       | Verifica problemas no código           |
| `npm run build`      | Gera a versão de produção em `dist/`   |

## Como jogar

No **menu inicial**, escolha:

- **Tema**: **Cassino** (mesa de couro e feltro num salão à meia-luz) ou **Saloon** (mesa de madeira do
  Velho Oeste). O jogo lembra a sua escolha, e dá para trocar no meio da partida.
- **Número de jogadores** (1 a 6): os adversários na mesa, além de você. Eles são sorteados entre
  os 18 jogadores de `opponents.json`.
- **Valor do pote** ($100 a $1.000): as fichas que cada jogador recebe.

Clique em **Sentar à mesa** para começar. O primeiro dealer é sorteado, as cartas são embaralhadas e
distribuídas uma a uma, começando pelo jogador à esquerda dele. O rodapé avisa quem é o dealer e quem
decide primeiro. No alto da tela ficam o número da mão, a etapa, os blinds e três botões: **Tema**,
**Som ligado/desligado** e **Abandonar jogo**, que volta ao menu principal (e pergunta antes, porque o
jogo é perdido).

### Quem decide primeiro?

Como numa mesa de verdade, depende do botão do dealer (**D**), que passa para o próximo jogador a
cada mão:

- **Antes do flop**: começa quem está à esquerda do big blind (BB).
- **Do flop em diante**: começa o primeiro jogador à esquerda do dealer que ainda está na mão.
- **Só dois jogadores**: o dealer paga o small blind, decide primeiro antes do flop e por último depois.

### Sua vez

Na sua vez aparecem os botões embaixo da mesa, sempre no mesmo lugar. Cada um mostra o nome usado no
poker e o que ele faz (ex.: **Call**, "Pagar $10"). São 6 ações em 4 lugares: **Check/Call** dividem um
botão e **Bet/Raise** outro, porque nunca valem ao mesmo tempo. Passe o mouse num botão para ver a regra.

| Ação       | O que significa           | Quando é permitida                  |
| ---------- | ------------------------- | ----------------------------------- |
| **Fold**   | Desistir da mão           | A qualquer momento na sua vez       |
| **Check**  | Passar a vez              | Somente se ninguém apostou antes    |
| **Call**   | Igualar a aposta vigente  | Quando já existe aposta             |
| **Bet**    | Fazer a primeira aposta   | Quando a rodada está em check       |
| **Raise**  | Aumentar a aposta vigente | Quando já existe aposta             |
| **All-in** | Apostar todas as fichas   | Conforme sua pilha permitir         |

Para Bet e Raise, escolha o valor na barra ou use os atalhos **Mín**, **½ Pote** e **Pote**.

Para quem está aprendendo, o painel **Sua mão** (ao lado da mesa) mostra a combinação que você tem
agora (ex.: Dois Pares), o que ela significa, as 5 cartas que a formam (as suas em dourado) e uma
barra de força de 1 a 10.
Ele se atualiza a cada carta aberta na mesa. Logo abaixo, o botão **Ver combinações** abre as 10 mãos
do poker, da mais forte para a mais fraca. Os adversários esperam enquanto você consulta.

No fim de cada mão, um **aviso curto na mesa** diz se você venceu, perdeu ou desistiu. Ele some sozinho
e abre o **ranking**: a posição de cada jogador, a combinação que ele fez, as 5 cartas da mão e quanto ganhou. Ao lado aparece a escala das 10 combinações,
marcando onde ficou a mão de cada um (só em telas largas). As cartas que cada jogador recebeu aparecem com **fundo
dourado**; se uma delas não entrou na melhor mão, ela aparece apagada à esquerda.
Se você desistiu (fold), sua linha mostra **a mão que você teria feito** se tivesse continuado,
com as cartas numa moldura tracejada.
**Ver mesa** fecha o ranking para olhar a mesa;
**Próxima mão** recolhe as cartas, embaralha e distribui a mão seguinte.

O jogo termina quando você fica sem fichas ou quando ganha todas as fichas da mesa.
**Novo jogo** volta ao menu inicial, com as suas últimas escolhas.

A mesa imita uma mesa de poker de verdade, vista de uma cadeira: formato oval, borda de couro
acolchoado e anel de madeira, levemente inclinada em perspectiva.
Tudo se ajusta ao tamanho da janela, então mesa, painel e botões cabem na tela sem rolagem.
Embaixo do nome de cada jogador aparece a última ação dele (Check, Call, Raise...), e ao lado dele
ficam as **fichas que ele ainda tem**, em pilhas por cor ($500 roxa, $100 preta, $25 verde,
$5 vermelha, $1 azul).

### No celular

O jogo se reorganiza em telas pequenas, e dá para girar o aparelho no meio da mão:

- **Em pé**: a mesa fica em cima, vista de cima e ocupando a altura; **Sua mão** vira uma faixa, e os
  botões ficam embaixo, ao alcance do polegar.
- **Deitado**: a mesa fica à esquerda, e tudo o que se toca fica à direita.

Para a mesa caber, o celular não mostra as pilhas de fichas dos jogadores (o valor continua na placa de
cada um) nem os objetos dos cantos da mesa do Saloon.
Para testar no computador, abra as ferramentas do navegador (F12) e ligue o modo celular (Ctrl+Shift+M).

As cartas saem voando do baralho (deitado na mesa, acima das cartas comunitárias) e só viram para
cima depois de pousar. Quem desiste devolve as cartas ao baralho.

## Os adversários

Os 18 jogadores ficam em `src/game/opponents.json`. Cada um tem nome, um estilo (aparece ao passar o
mouse na placa dele) e seis atributos, de 0 a 1:

| Atributo     | Perto de 0                    | Perto de 1                           |
| ------------ | ----------------------------- | ------------------------------------ |
| `looseness`  | Só entra com cartas boas      | Paga para ver quase tudo             |
| `aggression` | Prefere passar e pagar        | Aposta e aumenta sempre que pode     |
| `bluff`      | Só aposta quando tem jogo     | Aposta muitas vezes sem ter nada     |
| `skill`      | Avalia mal as próprias chances | Avalia as chances com precisão      |
| `tilt`       | Mantém a calma                | Perde a cabeça depois de perder muito |
| `speed`      | Pensa bastante antes de jogar | Decide rápido                        |

Para decidir, o bot imagina várias vezes como a mão pode terminar e conta em quantas ganharia. Ele
**não trapaceia**: usa só as cartas dele e as que estão abertas na mesa. Depois a personalidade entra:
quem tem pouca habilidade erra essa conta, quem está irritado arrisca mais, quem é cauteloso só paga
com folga.

## Créditos

Todo o material de fora está em domínio público ou é CC0, menos a fonte Rye, que é livre (OFL):

- **Cartas** (naipes, números, figuras e o ás de espadas):
  [Public Domain and CC0 Playing Cards](https://github.com/AustinGabriel/Public-Domain-and-CC0-Playing-Cards),
  de Austin Gabriel. Os versos foram desenhados para este projeto.
- **Sons das cartas**: [Casino Audio](https://kenney.nl/assets/casino-audio), da Kenney.
- **Texturas, fundos e o relógio de bolso dos temas**: [Poly Haven](https://polyhaven.com). O charuto
  e o cantil foram modelados para este projeto.
- **Revólver**: foto de um
  [Colt Single Action Army](https://commons.wikimedia.org/wiki/File:%22Peacemaker%22_Colt_Single-Action_Army_Revolver,_serial_no._4519_MET_59.143.4_169744_jan2015.jpg)
  do Metropolitan Museum of Art (CC0), recortada e colorida para este projeto.
- **Notas de 1 dólar**: digitalizações em domínio público do Wikimedia Commons
  ([1](https://commons.wikimedia.org/wiki/File:United_States_one_dollar_bill,_obverse.jpg),
  [2](https://commons.wikimedia.org/wiki/File:US_one_dollar_bill,_obverse,_series_2009.jpg)), envelhecidas
  para este projeto.
- **Letreiro do tema Saloon**: fonte [Rye](https://fonts.google.com/specimen/Rye), da Sorkin Type
  (licença em `public/themes/saloon/rye-LICENSE.txt`).

## Estrutura do projeto

```
src/
├── game/                  ← Regras do poker (JavaScript puro, sem React)
│   ├── config.js          ← Fichas iniciais, blinds e opções do menu
│   ├── opponents.json     ← Os 18 adversários: nome, estilo e atributos
│   ├── opponents.js       ← Explica os atributos e sorteia os adversários
│   ├── cards.js           ← Cartas, baralho e embaralhamento
│   ├── handEvaluator.js   ← Descobre a melhor mão e compara mãos
│   ├── players.js         ← Funções sobre jogadores e assentos
│   ├── betting.js         ← As 6 ações (Fold, Check, Call, Bet, Raise, All-in) e regras de aposta
│   ├── pots.js            ← Pote principal e potes laterais (all-in)
│   ├── showdown.js        ← Revela as mãos e paga os vencedores
│   ├── ranking.js         ← Classificação dos jogadores no fim da mão
│   ├── outcome.js         ← Como a mão terminou para você: vitória, derrota ou desistência
│   ├── engine.js          ← Controla o andamento da mão (pre-flop → river → showdown)
│   ├── bot.js             ← Decisões dos bots, conforme a personalidade de cada um
│   └── __tests__/         ← Testes das regras
├── themes/                ← Temas visuais
│   ├── themes.js          ← Lista de temas
│   ├── casino.css         ← Cores, texturas, cartas e fichas do Cassino
│   └── saloon.css         ← As mesmas variáveis, com os valores do Saloon
├── hooks/
│   ├── usePokerGame.js    ← Liga o motor ao React: bots, fim da mão e troca de mão
│   ├── useCardSounds.js   ← Toca o som de cada movimento de carta
│   ├── useTheme.js        ← Tema escolhido, lembrado na próxima visita
│   └── useMediaQuery.js   ← Avisa quando a tela é pequena (celular)
├── animation/
│   ├── cardAnimation.js   ← Tempos das cartas (os mesmos para o CSS e para os sons)
│   └── outcomeAnimation.js ← Tempos do aviso de vitória ou derrota
├── audio/
│   └── soundEffects.js    ← Carrega e toca os sons (Web Audio API)
├── components/            ← Componentes visuais (cada um com seu CSS Module)
│   ├── StartMenu/         ← Menu inicial: tema, número de jogadores e valor do pote
│   ├── PokerRoom/         ← A sala de jogo: junta mesa, painel, controles e janelas
│   ├── Table/             ← Mesa em perspectiva: cartas, pote, apostas e jogadores
│   │   ├── tableLayout.js ← Onde fica cada coisa na mesa, para 2 a 7 jogadores
│   │   ├── compactLayout.js ← O mesmo, para a mesa do celular
│   │   └── tablePerspective.js ← Calcula onde assentos e fichas ficam na mesa inclinada
│   ├── PlayerSeat/        ← Cartas, nome, fichas e situação de um jogador
│   ├── Card/              ← Uma carta
│   │   ├── cardPaths.js   ← Desenho dos naipes e dos números
│   │   ├── cardArt.js     ← Imagens das figuras e do ás de espadas (public/cards)
│   │   └── pipLayouts.js  ← Posição dos naipes nas cartas de 2 a 10
│   ├── DealtCard/         ← Carta que voa do baralho até o lugar dela (e volta)
│   ├── ChipStack/         ← Fichas: a pilha da aposta e as pilhas de cada jogador
│   ├── ActionBar/         ← Os botões das 6 ações e o seletor de valor
│   ├── HandGuide/         ← Consulta das 10 combinações, com exemplos
│   ├── HandOutcome/       ← Aviso de vitória, derrota ou desistência
│   ├── HandRanking/       ← Ranking animado do fim da mão
│   ├── HandResult/        ← Resumo da mão no rodapé
│   ├── ContinueButton/    ← "Próxima mão" ou "Novo jogo"
│   ├── MyHand/            ← Painel "Sua mão": a combinação que você tem agora
│   ├── SoundToggle/       ← Botão para ligar e desligar o som
│   ├── ThemeButton/       ← Botão para trocar o tema durante o jogo
│   ├── LeaveDialog/       ← Pergunta "Abandonar o jogo?"
│   ├── Dialog/            ← Janela reutilizável (guia, ranking e saída usam esta)
│   ├── HeaderButton/      ← Botão pequeno do cabeçalho
│   ├── Icon/              ← Ícones em SVG
│   ├── Brand/             ← Letreiro "Texas Hold'em"
│   └── Button/            ← Botão reutilizável
├── utils/                 ← Pequenas funções genéricas (formatar dinheiro, etc.)
├── App.jsx                ← Alterna entre o menu inicial e a sala de jogo
└── main.jsx               ← Ponto de entrada
```

### Como as partes conversam

```
Componentes  ──(ação do jogador)──▶  usePokerGame  ──▶  engine.js
     ▲                                                     │
     └──────────────(novo estado do jogo)──────────────────┘
```

1. O **estado do jogo** é um objeto simples (jogadores, cartas, pote, de quem é a vez...).
2. O **motor** (`engine.js`) recebe o estado atual e uma ação, e devolve um **estado novo**.
   Ele nunca altera o estado antigo, por isso é fácil de testar.
3. O **hook** `usePokerGame` guarda o estado com `useReducer` e, na vez de um bot,
   pede a decisão para `bot.js`.
4. Os **componentes** só desenham o estado na tela e avisam quando o jogador clica em algo.

A pasta `game/` não conhece o React. Por isso dá para reaproveitar as regras em outra
interface (um servidor multiplayer, por exemplo) sem mudar nada.

## Como estender

- **Mudar os blinds**: edite `GAME_CONFIG` em `src/game/config.js`.
- **Mudar as opções do menu** (limites, valor inicial): edite `MENU_OPTIONS`, no mesmo arquivo.
  Para mais de 7 pessoas na mesa, inclua também o lugar do baralho e do pote em `tableLayout.js` e as
  cadeiras do celular em `compactLayout.js`.
- **Criar um tema**: copie `src/themes/casino.css`, mude os valores, importe o arquivo em `main.jsx` e
  adicione uma linha em `themes.js`. Ele já aparece no menu, e um teste avisa se faltar alguma variável.
- **Criar um adversário**: adicione um item em `src/game/opponents.json`. Ele já entra no sorteio.
- **Ajustar o comportamento de todos os bots**: mude os números de `TUNING` em `src/game/bot.js`.
- **Mudar a velocidade das animações**: ajuste `CARD_TIMING` em `src/animation/cardAnimation.js`
  (o som acompanha sozinho).
- **Trocar ou adicionar sons**: coloque os arquivos em `public/sounds/` e liste-os em `SOUNDS`
  (`src/audio/soundEffects.js`).
- **Criar um bot mais esperto**: escreva uma função que recebe o jogo e devolve uma ação
  (igual a `decideBotAction`) e use-a no `usePokerGame`.
- **Nova ação de aposta**: adicione em `ACTIONS`, `ACTION_LABELS` e `ACTION_RULES` (`betting.js`).

## Regras implementadas

- Baralho de 52 cartas; Ás alto ou baixo (A-2-3-4-5); naipes nunca desempatam.
- Primeiro dealer sorteado, blinds, botão do dealer girando a cada mão e regra especial do heads-up (2 jogadores).
- Cartas distribuídas uma por vez, começando pelo primeiro à esquerda do dealer.
- Pre-flop, flop, turn e river, com carta queimada antes de cada etapa.
- Ordem de ação: no pre-flop começa à esquerda do big blind (que tem a opção de aumentar);
  depois do flop, começa o primeiro à esquerda do dealer.
- As 6 ações: Fold, Check, Call, Bet, Raise e All-in.
- No-Limit: aposta mínima igual ao big blind, aumento mínimo igual ao último aumento, sem limite máximo.
- All-in menor que o aumento mínimo não reabre a ação para quem já agiu.
- Aposta que ninguém pagou volta para quem apostou (não conta como prêmio).
- Se todos desistem, quem sobrou leva o pote sem mostrar as cartas.
- Potes laterais quando alguém está all-in.
- Showdown: melhor mão de 5 entre as 7 cartas (pode usar 2, 1 ou nenhuma carta própria);
  quem apostou por último no river mostra primeiro.
- As 10 combinações (de Carta Alta a Royal Flush), desempate por kicker, divisão do pote em
  empates e ficha ímpar para o primeiro à esquerda do dealer.
- Jogador sem fichas é eliminado; o jogo acaba quando sobra um só (ou quando você é eliminado).
