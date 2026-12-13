/**
 * Motor do jogo: controla o andamento de cada mão.
 *
 * Todas as funções públicas são puras: recebem o estado atual e devolvem um
 * estado NOVO, sem alterar o original. Por dentro, trabalhamos numa cópia
 * (`structuredClone`) para o código ficar simples de ler.
 */
import { formatMoney } from '../utils/format';
import { createShuffledDeck, formatCards } from './cards';
import { GAME_CONFIG } from './config';
import {
  countPlayers,
  createPlayer,
  findNextSeat,
  getPotTotal,
  isInHand,
  orderFromSeat,
  placeChips,
  resetPlayerForNewHand,
  updateFrustration,
} from './players';
import { isBettingRoundOver, needsToAct, performAction, returnUncalledBet, startBettingRound } from './betting';
import { describeWinners, resolveShowdown } from './showdown';
import { evaluateHand } from './handEvaluator';

// Reexporta o que a interface usa, para ela não depender dos arquivos internos de regras
export { ACTION_LABELS, ACTIONS, getAvailableActions } from './betting';
export { getHandCategory, HAND_CATEGORIES } from './handEvaluator';
export { getPotTotal, isHoleCard, isInHand } from './players';
export { getHandOutcome, OUTCOMES } from './outcome';
export { getHandRanking } from './ranking';
export { describeWinners } from './showdown';

export const STAGES = Object.freeze({
  PRE_FLOP: 'preflop',
  FLOP: 'flop',
  TURN: 'turn',
  RIVER: 'river',
  HAND_OVER: 'handOver',
  GAME_OVER: 'gameOver',
});

export const STAGE_LABELS = {
  [STAGES.PRE_FLOP]: 'Pré-flop',
  [STAGES.FLOP]: 'Flop',
  [STAGES.TURN]: 'Turn',
  [STAGES.RIVER]: 'River',
  [STAGES.HAND_OVER]: 'Fim da mão',
  [STAGES.GAME_OVER]: 'Fim de jogo',
};

// Qual etapa vem depois e quantas cartas ela abre na mesa. Depois do river vem o showdown.
const NEXT_STREET = {
  [STAGES.PRE_FLOP]: { stage: STAGES.FLOP, cardsToDeal: 3 },
  [STAGES.FLOP]: { stage: STAGES.TURN, cardsToDeal: 1 },
  [STAGES.TURN]: { stage: STAGES.RIVER, cardsToDeal: 1 },
};

const HOLE_CARDS = 2;

/** O jogo é criado sem cartas; a primeira mão começa quando o jogador senta à mesa. */
export const hasGameStarted = (game) => game.handNumber > 0;
export const isGameOver = (game) => game.stage === STAGES.GAME_OVER;
export const isHandFinished = (game) => game.stage === STAGES.HAND_OVER || isGameOver(game);

const isHumanBroke = (players) => players.some((player) => player.isHuman && player.chips === 0);

/** Mensagem de fim de jogo, ou `null` se o jogo continua. */
export function getGameOverMessage(game) {
  if (!isGameOver(game)) return null;
  if (isHumanBroke(game.players)) return 'Você foi eliminado. Fim de jogo.';

  const winner = game.players.find((player) => player.chips > 0);
  return `${winner.name} venceu o jogo! 🏆`;
}

/**
 * A melhor combinação que o jogador tem agora, com as cartas já abertas na mesa.
 * Devolve `null` se ele não está mais na mão.
 */
export function getCurrentHand(game, player) {
  if (!isInHand(player) || player.cards.length === 0) return null;
  return evaluateHand([...player.cards, ...game.board]);
}

/**
 * A mão que o jogador teria feito se não tivesse desistido.
 * As cartas da mesa que não chegaram a sair são tiradas do baralho na ordem em que
 * sairiam, então é exatamente o que teria acontecido.
 */
export function getHandIfStayed(game, player) {
  return evaluateHand([...player.cards, ...completeBoard(game)]);
}

/** Ordem da distribuição: começa no primeiro à esquerda do dealer. Eliminados não recebem cartas. */
export function getDealOrder(game) {
  return orderFromSeat(game.players, game.dealerIndex).filter((player) => !player.isOut);
}

/**
 * Cria o jogo, ainda sem cartas. `setup` é a lista de jogadores: o primeiro senta embaixo
 * na mesa e os outros seguem no sentido horário. `firstDealer` é o assento do primeiro dealer.
 */
export function createGame(setup, config = GAME_CONFIG, firstDealer = 0) {
  return {
    config,
    players: setup.map((player, index) => createPlayer(player, index, config.startingChips)),
    stage: STAGES.HAND_OVER,
    handNumber: 0,
    dealerIndex: firstDealer - 1, // startHand passa o botão para o próximo assento
    smallBlindIndex: -1,
    bigBlindIndex: -1,
    currentPlayerIndex: -1, // -1 = ninguém precisa agir
    currentBet: 0, // maior aposta da rodada atual
    minRaise: config.bigBlind, // tamanho mínimo de um aumento
    lastAggressorId: -1, // quem fez a última aposta ou aumento na rodada
    deck: [],
    board: [], // cartas comunitárias
    results: [], // vencedores da última mão: [{ playerId, amount }]
    log: [], // histórico da mão atual
  };
}

/** `deck` pode ser passado nos testes para controlar as cartas. */
export function startHand(state, deck = createShuffledDeck()) {
  const game = structuredClone(state);
  const { players, config } = game;

  players.forEach(resetPlayerForNewHand);
  Object.assign(game, { deck: [...deck], board: [], results: [], log: [], handNumber: game.handNumber + 1 });

  game.dealerIndex = findNextSeat(players, game.dealerIndex, isInHand);
  addLog(game, `Mão #${game.handNumber} · Dealer: ${players[game.dealerIndex].name}`);

  // No heads-up (só 2 jogadores) o dealer é o small blind
  const isHeadsUp = countPlayers(players, isInHand) === 2;
  game.smallBlindIndex = isHeadsUp ? game.dealerIndex : findNextSeat(players, game.dealerIndex, isInHand);
  game.bigBlindIndex = findNextSeat(players, game.smallBlindIndex, isInHand);

  startBettingRound(game);
  postBlind(game, game.smallBlindIndex, config.smallBlind, 'small blind');
  postBlind(game, game.bigBlindIndex, config.bigBlind, 'big blind');
  game.currentBet = config.bigBlind;

  dealHoleCards(game);
  game.stage = STAGES.PRE_FLOP;

  // O primeiro a agir no pre-flop é quem está à esquerda do big blind
  game.currentPlayerIndex = game.bigBlindIndex;
  return advance(game);
}

/** Aplica a ação do jogador da vez. Ex.: { type: ACTIONS.RAISE, amount: 40 } */
export function applyAction(state, action) {
  const game = structuredClone(state);
  addLog(game, performAction(game, action));
  return advance(game);
}

// ---------------------------------------------------------------------------
// Funções internas: alteram diretamente a cópia criada pelas funções públicas.
// ---------------------------------------------------------------------------

function addLog(game, text) {
  game.log.push(text);
}

function drawCards(game, count) {
  return game.deck.splice(0, count);
}

function postBlind(game, seatIndex, amount, label) {
  const player = game.players[seatIndex];
  const paid = placeChips(player, amount);
  addLog(game, `${player.name} colocou o ${label} de ${formatMoney(paid)}`);
}

/** Uma carta por vez para cada jogador, começando pelo primeiro à esquerda do dealer. */
function dealHoleCards(game) {
  const seats = getDealOrder(game);
  for (let round = 0; round < HOLE_CARDS; round += 1) {
    seats.forEach((player) => player.cards.push(...drawCards(game, 1)));
  }
}

/** Passa a vez para o próximo jogador ou, se a rodada de apostas acabou, avança a mão. */
function advance(game) {
  const onlyOneLeft = countPlayers(game.players, isInHand) === 1;

  if (!onlyOneLeft && !isBettingRoundOver(game)) {
    game.currentPlayerIndex = findNextSeat(game.players, game.currentPlayerIndex, (player) =>
      needsToAct(game, player),
    );
    return game;
  }

  const refund = returnUncalledBet(game);
  if (refund) {
    addLog(game, `${refund.player.name} recebeu de volta ${formatMoney(refund.amount)} (aposta não paga)`);
  }
  return onlyOneLeft ? awardUncontestedPot(game) : goToNextStreet(game);
}

function goToNextStreet(game) {
  const next = NEXT_STREET[game.stage];
  if (!next) return showdown(game);

  startBettingRound(game);
  drawCards(game, 1); // queima uma carta
  const newCards = drawCards(game, next.cardsToDeal);
  game.board.push(...newCards);
  game.stage = next.stage;
  addLog(game, `${STAGE_LABELS[next.stage]}: ${formatCards(newCards)}`);

  // Depois do flop, começa o primeiro jogador à esquerda do dealer.
  // Se ninguém puder apostar (todos all-in), `advance` abre as próximas cartas direto.
  game.currentPlayerIndex = game.dealerIndex;
  return advance(game);
}

/** As 5 cartas da mesa, completando as que faltam com o baralho (sem alterar o jogo). */
function completeBoard(game) {
  const board = [...game.board];
  const deck = [...game.deck];
  let boardSize = 0;

  Object.values(NEXT_STREET).forEach(({ cardsToDeal }) => {
    boardSize += cardsToDeal; // 3 no flop, 4 no turn, 5 no river
    if (board.length >= boardSize) return; // esta etapa já saiu
    deck.shift(); // queima uma carta
    board.push(...deck.splice(0, cardsToDeal));
  });
  return board;
}

/** Quem fez a última aposta no river mostra primeiro; se ninguém apostou, o primeiro à esquerda do dealer. */
function getShowdownOrder(game) {
  const aggressor = game.players[game.lastAggressorId];
  const startAfter = aggressor && isInHand(aggressor) ? aggressor.id - 1 : game.dealerIndex;
  return orderFromSeat(game.players, startAfter).filter(isInHand);
}

function showdown(game) {
  getShowdownOrder(game).forEach((player) => {
    addLog(game, `${player.name} mostra ${formatCards(player.cards)}`);
  });
  game.results = resolveShowdown(game);
  return finishHand(game);
}

/** Todos desistiram menos um: ele leva o pote sem mostrar as cartas. */
function awardUncontestedPot(game) {
  const winner = game.players.find(isInHand);
  const amount = getPotTotal(game.players);
  winner.chips += amount;
  game.results = [{ playerId: winner.id, amount }];
  return finishHand(game);
}

function finishHand(game) {
  describeWinners(game).forEach((text) => addLog(game, text));

  // O pote já foi pago: as fichas agora estão com os jogadores
  game.players.forEach((player) => {
    player.bet = 0;
    player.totalBet = 0;
    updateFrustration(player);
  });
  game.currentPlayerIndex = -1;

  const onlyOneWithChips = countPlayers(game.players, (player) => player.chips > 0) === 1;
  game.stage = isHumanBroke(game.players) || onlyOneWithChips ? STAGES.GAME_OVER : STAGES.HAND_OVER;
  return game;
}
