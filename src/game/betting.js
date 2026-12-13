import { formatMoney } from '../utils/format';
import { canAct, getPotTotal, placeChips } from './players';

export const ACTIONS = Object.freeze({
  FOLD: 'fold', // desistir da mão
  CHECK: 'check', // passar a vez sem apostar
  CALL: 'call', // igualar a maior aposta
  BET: 'bet', // fazer a primeira aposta da rodada
  RAISE: 'raise', // aumentar uma aposta que já existe
  ALL_IN: 'allIn', // apostar todas as fichas
});

/** Nome de cada ação como aparece na mesa. */
export const ACTION_LABELS = Object.freeze({
  [ACTIONS.FOLD]: 'Fold',
  [ACTIONS.CHECK]: 'Check',
  [ACTIONS.CALL]: 'Call',
  [ACTIONS.BET]: 'Bet',
  [ACTIONS.RAISE]: 'Raise',
  [ACTIONS.ALL_IN]: 'All-in',
});

/** Zera as apostas da rodada. Chamado no início de cada etapa (pre-flop, flop, turn, river). */
export function startBettingRound(game) {
  game.players.forEach((player) => {
    player.bet = 0;
    player.hasActed = false;
    player.lastAction = null;
  });
  game.currentBet = 0;
  game.minRaise = game.config.bigBlind;
  game.lastAggressorId = -1;
}

/** Precisa agir se ainda não agiu nesta rodada ou se não cobriu a maior aposta. */
export const needsToAct = (game, player) =>
  canAct(player) && (!player.hasActed || player.bet < game.currentBet);

export function isBettingRoundOver(game) {
  const actors = game.players.filter(canAct);
  const everyoneMatched = actors.every((player) => player.hasActed && player.bet === game.currentBet);
  // Se só um jogador ainda tem fichas e já cobriu a aposta, não há contra quem apostar
  const aloneAndCovered = actors.length === 1 && actors[0].bet >= game.currentBet;
  return everyoneMatched || aloneAndCovered;
}

/**
 * O que o jogador da vez pode fazer. Usado pela interface e pelos bots.
 * Valores de aposta (`minAmount`, `maxAmount`, `allInAmount`) são o total que ele
 * terá apostado na rodada. Retorna `null` se não houver jogador da vez.
 */
export function getAvailableActions(game) {
  const player = game.players[game.currentPlayerIndex];
  if (!player) return null;

  const callAmount = Math.min(game.currentBet - player.bet, player.chips);
  const allInAmount = player.bet + player.chips;
  const minAmount = game.currentBet + game.minRaise; // menor aposta ou aumento completo
  const hasOpponentWhoCanAct = game.players.some((other) => other !== player && canAct(other));
  // Quem já agiu só volta a poder aumentar depois de um aumento completo (ver raiseTo)
  const canIncrease = !player.hasActed && hasOpponentWhoCanAct && allInAmount > game.currentBet;
  // Se as fichas não passam do mínimo, a única forma de aumentar é o all-in
  const canChooseAmount = canIncrease && allInAmount > minAmount;
  const noBetYet = game.currentBet === 0;

  return {
    canFold: true,
    canCheck: callAmount === 0,
    canCall: callAmount > 0,
    callAmount,
    canBet: canChooseAmount && noBetYet,
    canRaise: canChooseAmount && !noBetYet,
    minAmount,
    maxAmount: allInAmount,
    canAllIn: canIncrease,
    allInAmount,
    currentBet: game.currentBet,
    pot: getPotTotal(game.players),
  };
}

function raiseTo(game, player, amount) {
  const raiseSize = amount - game.currentBet;

  // Um aumento completo reabre a ação: todos precisam responder de novo.
  // Um all-in menor que o aumento mínimo NÃO reabre (quem já agiu só pode pagar ou desistir).
  if (raiseSize >= game.minRaise) {
    game.minRaise = raiseSize;
    game.players.forEach((other) => {
      other.hasActed = false;
    });
  }
  game.currentBet = amount;
  game.lastAggressorId = player.id;
  placeChips(player, amount - player.bet);
}

const isAmountInRange = (options, amount) => amount >= options.minAmount && amount <= options.maxAmount;

/**
 * Regras de cada ação: quando ela é permitida e o que ela faz.
 * `perform` altera o jogo e retorna o texto para o histórico.
 * Para criar uma ação nova, basta adicionar uma entrada aqui e em ACTIONS.
 */
const ACTION_RULES = {
  [ACTIONS.FOLD]: {
    isAllowed: (options) => options.canFold,
    perform: (game, player) => {
      player.folded = true;
      return 'desistiu';
    },
  },
  [ACTIONS.CHECK]: {
    isAllowed: (options) => options.canCheck,
    perform: () => 'passou',
  },
  [ACTIONS.CALL]: {
    isAllowed: (options) => options.canCall,
    perform: (game, player) => `pagou ${formatMoney(placeChips(player, game.currentBet - player.bet))}`,
  },
  [ACTIONS.BET]: {
    isAllowed: (options, amount) => options.canBet && isAmountInRange(options, amount),
    perform: (game, player, amount) => {
      raiseTo(game, player, amount);
      return `apostou ${formatMoney(amount)}`;
    },
  },
  [ACTIONS.RAISE]: {
    isAllowed: (options, amount) => options.canRaise && isAmountInRange(options, amount),
    perform: (game, player, amount) => {
      raiseTo(game, player, amount);
      return `aumentou para ${formatMoney(amount)}`;
    },
  },
  [ACTIONS.ALL_IN]: {
    isAllowed: (options) => options.canAllIn,
    perform: (game, player) => {
      const amount = player.bet + player.chips;
      raiseTo(game, player, amount);
      return `foi all-in com ${formatMoney(amount)}`;
    },
  },
};

/**
 * Aplica a ação do jogador da vez, alterando `game` diretamente.
 * Ex.: { type: ACTIONS.RAISE, amount: 40 }. Retorna a descrição para o histórico.
 */
export function performAction(game, action) {
  const rule = ACTION_RULES[action.type];
  const options = getAvailableActions(game);
  if (!rule || !options || !rule.isAllowed(options, action.amount)) {
    throw new Error(`Ação inválida: ${JSON.stringify(action)}`);
  }

  const player = game.players[game.currentPlayerIndex];
  const description = rule.perform(game, player, action.amount);
  player.hasActed = true;
  player.lastAction = action.type;

  // Ex.: um Call que usa todas as fichas também é all-in
  const allInNote = player.allIn && action.type !== ACTIONS.ALL_IN ? ' (all-in)' : '';
  return `${player.name} ${description}${allInNote}`;
}

/**
 * No fim de uma rodada, devolve a parte da maior aposta que ninguém pagou.
 * Ex.: Vinicius aposta $100 e todos desistem → os $100 voltam para ele (não contam como prêmio).
 * Retorna { player, amount }, ou `null` se não houver nada para devolver.
 */
export function returnUncalledBet(game) {
  const [highest, second] = [...game.players].sort((a, b) => b.bet - a.bet);
  const amount = highest.bet - second.bet;
  if (amount <= 0) return null;

  highest.chips += amount;
  highest.bet -= amount;
  highest.totalBet -= amount;
  highest.allIn = false;
  return { player: highest, amount };
}
