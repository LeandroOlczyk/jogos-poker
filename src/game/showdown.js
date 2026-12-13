import { formatMoney } from '../utils/format';
import { compareScores, evaluateHand } from './handEvaluator';
import { isInHand, orderFromSeat } from './players';
import { buildPots, splitPot } from './pots';

function findWinners(contenders) {
  const best = contenders.reduce((top, player) =>
    compareScores(player.bestHand.score, top.bestHand.score) > 0 ? player : top,
  );
  return contenders.filter((player) => compareScores(player.bestHand.score, best.bestHand.score) === 0);
}

/** Soma os prêmios de quem ganhou mais de um pote. */
function mergePayouts(payouts) {
  const totals = new Map();
  payouts.forEach(({ playerId, amount }) => totals.set(playerId, (totals.get(playerId) ?? 0) + amount));
  return [...totals].map(([playerId, amount]) => ({ playerId, amount }));
}

/**
 * Revela as mãos, decide cada pote (principal e laterais) e paga os vencedores.
 * Altera `game` diretamente e retorna quem ganhou quanto: [{ playerId, amount }].
 */
export function resolveShowdown(game) {
  const { players, board, dealerIndex } = game;

  players.filter(isInHand).forEach((player) => {
    player.bestHand = evaluateHand([...player.cards, ...board]);
  });

  const payouts = buildPots(players).flatMap((pot) => {
    // Ordem a partir da esquerda do dealer: em empate, a ficha ímpar vai para o primeiro
    const contenders = orderFromSeat(players, dealerIndex).filter((player) => pot.eligibleIds.includes(player.id));
    const winnerIds = findWinners(contenders).map((player) => player.id);
    return splitPot(pot.amount, winnerIds);
  });

  payouts.forEach(({ playerId, amount }) => {
    players[playerId].chips += amount;
  });

  return mergePayouts(payouts);
}

/** Uma frase para cada vencedor da mão. Ex.: ["Vinicius ganhou $120 com Full House"] */
export const describeWinners = ({ results, players }) =>
  results.map(({ playerId, amount }) => {
    const { name, bestHand } = players[playerId];
    return `${name} ganhou ${formatMoney(amount)}${bestHand ? ` com ${bestHand.name}` : ''}`;
  });
