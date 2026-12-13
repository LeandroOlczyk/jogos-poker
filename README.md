# Texas Hold'em ♠

Poker Texas Hold'em (No-Limit) para 4 jogadores: você contra 3 bots (Vinicius, Lucas e Wilson).
Cada jogador começa com **$300** e os blinds são **$5/$10**.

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

Clique em **Sentar à mesa** para começar. As cartas são embaralhadas e distribuídas uma a uma,
começando pelo jogador à esquerda do dealer, com som de cartas de verdade (o botão
**Som ligado/desligado**, no alto, liga e desliga os sons).

Na sua vez aparecem as 6 ações do poker. As que não valem no momento ficam apagadas;
passe o mouse num botão para ver quando ele é permitido.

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
Ele se atualiza a cada carta aberta na mesa.

No fim de cada mão a tela escurece e abre o **ranking**: a posição de cada jogador, a combinação
que ele fez, as 5 cartas da mão e quanto ganhou. Ao lado aparece a escala das 10 combinações,
marcando onde ficou a mão de cada um. As cartas que cada jogador recebeu aparecem com **fundo
dourado**; se uma delas não entrou na melhor mão, ela aparece apagada à esquerda.
Se você desistiu (fold), sua linha mostra **a mão que você teria feito** se tivesse continuado,
com as cartas numa moldura tracejada.
**Ver mesa** fecha o ranking para olhar a mesa;
**Próxima mão** recolhe as cartas, embaralha e distribui a mão seguinte.

O jogo termina quando você fica sem fichas ou quando ganha todas as fichas da mesa ($1.200).

A mesa imita uma mesa de poker de verdade, vista de uma cadeira: formato oval, borda de couro
acolchoado, anel de madeira com porta-copos e feltro verde, levemente inclinada em perspectiva.
Tudo se ajusta ao tamanho da janela, então mesa, painel e botões cabem na tela sem rolagem.
Embaixo do nome de cada jogador aparece a última ação dele (Check, Call, Raise...), e ao lado dele
ficam as **fichas que ele ainda tem**, em pilhas por cor ($500 roxa, $100 preta, $25 verde,
$5 vermelha, $1 branca).

As cartas saem voando do baralho (deitado na mesa, acima das cartas comunitárias) e só viram para
cima depois de pousar. Quem desiste devolve as cartas ao baralho.

Os sons são gravações reais do pacote [Casino Audio](https://kenney.nl/assets/casino-audio), da
Kenney, em domínio público (CC0). Estão em `public/sounds/`.

## Estrutura do projeto

```
src/
├── game/                  ← Regras do poker (JavaScript puro, sem React)
│   ├── config.js          ← Fichas iniciais, blinds e jogadores
│   ├── cards.js           ← Cartas, baralho e embaralhamento
│   ├── handEvaluator.js   ← Descobre a melhor mão e compara mãos
│   ├── players.js         ← Funções sobre jogadores e assentos
│   ├── betting.js         ← As 6 ações (Fold, Check, Call, Bet, Raise, All-in) e regras de aposta
│   ├── pots.js            ← Pote principal e potes laterais (all-in)
│   ├── showdown.js        ← Revela as mãos e paga os vencedores
│   ├── ranking.js         ← Classificação dos jogadores no fim da mão
│   ├── engine.js          ← Controla o andamento da mão (pre-flop → river → showdown)
│   ├── bot.js             ← Decisões dos bots
│   └── __tests__/         ← Testes das regras
├── hooks/
│   ├── usePokerGame.js    ← Liga o motor ao React: bots, ranking e troca de mão
│   └── useCardSounds.js   ← Toca o som de cada movimento de carta
├── animation/
│   └── cardAnimation.js   ← Tempos das animações (os mesmos para o CSS e para os sons)
├── audio/
│   └── soundEffects.js    ← Carrega e toca os sons (Web Audio API)
├── components/            ← Componentes visuais (cada um com seu CSS Module)
│   ├── Table/             ← Mesa real em 3D: couro, madeira, porta-copos, feltro, pote e apostas
│   │   └── tablePerspective.js ← Calcula onde assentos e fichas ficam na mesa inclinada
│   ├── PlayerSeat/        ← Cartas, nome, fichas e situação de um jogador
│   ├── Card/              ← Uma carta realista (pipLayouts.js posiciona os naipes de 2 a 10)
│   ├── DealtCard/         ← Carta que voa do baralho até o lugar dela (e volta)
│   ├── ChipStack/         ← Fichas de cassino: a pilha da aposta e as pilhas de cada jogador
│   ├── ActionBar/         ← As 6 ações e o seletor de valor
│   ├── HandRanking/       ← Ranking animado do fim da mão
│   ├── HandResult/        ← Resumo da mão no rodapé
│   ├── ContinueButton/    ← "Próxima mão" ou "Novo jogo"
│   ├── MyHand/            ← Painel "Sua mão": a combinação que você tem agora
│   ├── SoundToggle/       ← Botão para ligar e desligar o som
│   └── Button/            ← Botão reutilizável
├── utils/                 ← Pequenas funções genéricas (formatar dinheiro, etc.)
├── App.jsx                ← Monta a tela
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

- **Mudar fichas ou blinds**: edite `GAME_CONFIG` em `src/game/config.js`.
- **Mudar a quantidade de jogadores**: adicione ou remova itens em `PLAYER_SETUP`
  (mesmo arquivo). Os assentos se distribuem sozinhos ao redor da mesa.
- **Mudar a velocidade das animações**: ajuste `CARD_TIMING` em `src/animation/cardAnimation.js`
  (o som acompanha sozinho).
- **Trocar ou adicionar sons**: coloque os arquivos em `public/sounds/` e liste-os em `SOUND_FILES`
  (`src/audio/soundEffects.js`).
- **Criar um bot mais esperto**: escreva uma função que recebe o jogo e devolve uma ação
  (igual a `decideBotAction`) e use-a no `usePokerGame`.
- **Nova ação de aposta**: adicione em `ACTIONS`, `ACTION_LABELS` e `ACTION_RULES` (`betting.js`).

## Regras implementadas

- Baralho de 52 cartas; Ás alto ou baixo (A-2-3-4-5); naipes nunca desempatam.
- Blinds, botão do dealer girando a cada mão e regra especial do heads-up (2 jogadores).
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
