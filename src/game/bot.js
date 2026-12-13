/**
 * Bot simples: decide pela força da mão e pelo custo para pagar (pot odds).
 *
 * Para criar um bot mais esperto, escreva outra função com a mesma assinatura
 * (recebe o jogo, devolve uma ação) e use-a no hook `usePokerGame`.
 */
import { clamp } from '../utils/math';
import { ACTIONS, getAvailableActions } from './betting';
import { evaluateHand, HAND_RANK } from './handEvaluator';

// Força aproximada (de 0 a 1) de cada categoria de mão depois do flop
const POSTFLOP_STRENGTH = {
  [HAND_RANK.HIGH_CARD]: 0.15,
  [HAND_RANK.ONE_PAIR]: 0.4,
  [HAND_RANK.TWO_PAIR]: 0.6,
  [HAND_RANK.THREE_OF_A_KIND]: 0.7,
  [HAND_RANK.STRAIGHT]: 0.8,
  [HAND_RANK.FLUSH]: 0.85,
  [HAND_RANK.FULL_HOUSE]: 0.92,
  [HAND_RANK.FOUR_OF_A_KIND]: 0.97,
  [HAND_RANK.STRAIGHT_FLUSH]: 1,
  [HAND_RANK.ROYAL_FLUSH]: 1,
};

const RAISE_THRESHOLD = 0.7; // força mínima para aumentar
const RANDOMNESS = 0.15; // variação para o bot não ser 100% previsível
const MAX_RANK_SUM = 28; // A + A

/** Força das 2 cartas iniciais: cartas altas, par, mesmo naipe e cartas vizinhas valem mais. */
function getPreflopStrength([first, second]) {
  const highCardScore = ((first.rank + second.rank) / MAX_RANK_SUM) * 0.7;
  const pairBonus = first.rank === second.rank ? 0.3 : 0;
  const suitedBonus = first.suit === second.suit ? 0.08 : 0;
  const connectedBonus = Math.abs(first.rank - second.rank) === 1 ? 0.04 : 0;
  return Math.min(highCardScore + pairBonus + suitedBonus + connectedBonus, 1);
}

function getHandStrength(player, board) {
  if (board.length === 0) return getPreflopStrength(player.cards);
  return POSTFLOP_STRENGTH[evaluateHand([...player.cards, ...board]).rank];
}

/** Aposta ou aumento: quanto mais forte a mão, maior o valor (em proporção ao pote). */
function chooseAggressiveAction(options, strength) {
  if (!options.canBet && !options.canRaise) return { type: ACTIONS.ALL_IN };

  const amount = clamp(options.currentBet + Math.round(options.pot * strength), options.minAmount, options.maxAmount);
  return { type: options.canBet ? ACTIONS.BET : ACTIONS.RAISE, amount };
}

export function decideBotAction(game, random = Math.random) {
  const player = game.players[game.currentPlayerIndex];
  const options = getAvailableActions(game);
  const strength = getHandStrength(player, game.board) + (random() - 0.5) * RANDOMNESS;
  // Pot odds: fração do pote final que o bot precisa colocar para pagar
  const potOdds = options.callAmount / (options.pot + options.callAmount);

  if (options.canAllIn && strength >= RAISE_THRESHOLD) return chooseAggressiveAction(options, strength);
  if (options.canCheck) return { type: ACTIONS.CHECK };
  if (strength >= potOdds) return { type: ACTIONS.CALL };
  return { type: ACTIONS.FOLD };
}
