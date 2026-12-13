export const OUTCOMES = Object.freeze({
  WIN: 'win', // você ganhou o pote (ou parte dele)
  LOSE: 'lose', // você foi até o fim e perdeu
  FOLD: 'fold', // você desistiu antes do fim
});

/**
 * Como a mão terminou para você. `hand` é a sua mão no showdown (ou `null`);
 * `isSplit` diz se o pote foi dividido com outros jogadores.
 */
export function getHandOutcome(game) {
  const human = game.players.find((player) => player.isHuman);
  const prize = game.results.find((result) => result.playerId === human.id);
  const lossType = human.folded ? OUTCOMES.FOLD : OUTCOMES.LOSE;

  return {
    type: prize ? OUTCOMES.WIN : lossType,
    amountWon: prize?.amount ?? 0,
    hand: human.bestHand,
    isSplit: game.results.length > 1,
  };
}
