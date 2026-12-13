import { compareScores } from './handEvaluator';

const isTied = (a, b) => a.bestHand && b.bestHand && compareScores(a.bestHand.score, b.bestHand.score) === 0;

/**
 * Classificação da mão que acabou, da melhor mão para a pior.
 * - Quem ganhou sem showdown (todos desistiram) fica em 1º, sem mostrar as cartas.
 * - Mãos de mesma força dividem a mesma posição.
 * - Quem desistiu aparece no fim, sem posição. Eliminados antes da mão não aparecem.
 *
 * Retorna: [{ player, position, hand, amountWon }]
 */
export function getHandRanking(game) {
  const players = game.players.filter((player) => !player.isOut);
  const amountWon = new Map(game.results.map(({ playerId, amount }) => [playerId, amount]));

  const uncontestedWinners = players.filter((player) => !player.folded && !player.bestHand);
  const showedHands = players
    .filter((player) => player.bestHand)
    .sort((a, b) => compareScores(b.bestHand.score, a.bestHand.score));
  const ranked = [...uncontestedWinners, ...showedHands];
  const folded = players.filter((player) => player.folded);

  const toEntry = (player, position) => ({
    player,
    position,
    hand: player.bestHand,
    amountWon: amountWon.get(player.id) ?? 0,
  });

  return [
    // A posição é a do primeiro jogador com mão de mesma força (empates dividem a posição)
    ...ranked.map((player) => toEntry(player, ranked.findIndex((other) => other === player || isTied(other, player)) + 1)),
    ...folded.map((player) => toEntry(player, null)),
  ];
}
