/** Tempos do aviso de vitória ou derrota, no fim da mão. Em milissegundos. */

// Pausa antes do aviso: no showdown, dá tempo de ver as últimas cartas pousarem e virarem
const WAIT = Object.freeze({ showdown: 1800, uncontested: 500 });

/** Quanto tempo o aviso fica na mesa. */
export const OUTCOME_DURATION_MS = 1800;

/** Quanto esperar, depois da última ação, para mostrar como a mão terminou. */
export const getOutcomeDelay = (game) =>
  game.players.some((player) => player.bestHand) ? WAIT.showdown : WAIT.uncontested;
