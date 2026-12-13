/**
 * Bots com personalidade.
 *
 * Cada decisão tem três passos:
 * 1. estimar a chance de ganhar, só com as cartas que o bot conhece (`estimateWinChance`);
 * 2. distorcer essa chance como uma pessoa faria: erro de leitura, humor e medo (`readSituation`);
 * 3. escolher a ação (`decideBotAction`).
 *
 * Os atributos de cada bot (looseness, aggression, bluff...) estão explicados em `opponents.js`.
 */
import { clamp } from '../utils/math';
import { ACTIONS, getAvailableActions } from './betting';
import { createDeck, shuffle } from './cards';
import { compareScores, evaluateHand } from './handEvaluator';
import { countPlayers, isInHand } from './players';

const BOARD_SIZE = 5;
const CHIP_STEP = 5; // pessoas apostam valores redondos

// Ajuste fino do comportamento. Chances e forças vão de 0 a 1.
const TUNING = Object.freeze({
  simulations: 120, // mãos imaginadas para estimar a chance de ganhar
  crowdPenalty: 0.03, // cada adversário a mais na mão diminui a confiança
  maxMisread: 0.35, // erro máximo de leitura de quem tem skill 0
  raiseThreshold: 0.74, // confiança para aumentar com aggression 0...
  raiseThresholdDrop: 0.2, // ...e quanto isso cai com aggression 1
  caution: 0.24, // confiança extra que quem tem looseness 0 exige para pagar
  fear: 0.3, // confiança extra exigida para arriscar todas as fichas
  weakHand: 0.45, // abaixo disso, apostar é blefe
  bluffRate: 0.3, // frequência de blefe de quem tem bluff 1, contra um adversário só
});

/**
 * Chance de ganhar de uma mão qualquer, de 0 a 1.
 * Sorteia várias vezes as cartas que faltam na mesa e as de um adversário, e conta as vitórias.
 * O bot não trapaceia: só usa as cartas dele e as que estão abertas na mesa.
 */
export function estimateWinChance(cards, board, random = Math.random, simulations = TUNING.simulations) {
  const known = new Set([...cards, ...board].map((card) => card.id));
  const unknown = createDeck().filter((card) => !known.has(card.id));
  let wins = 0;

  for (let i = 0; i < simulations; i += 1) {
    const [first, second, ...rest] = shuffle(unknown, random);
    const finalBoard = [...board, ...rest.slice(0, BOARD_SIZE - board.length)];
    const mine = evaluateHand([...cards, ...finalBoard]);
    const theirs = evaluateHand([first, second, ...finalBoard]);
    const result = compareScores(mine.score, theirs.score);
    if (result > 0) wins += 1;
    if (result === 0) wins += 0.5;
  }
  return wins / simulations;
}

/** Personalidade no momento: quem está irritado arrisca, aposta e blefa mais. */
function getMood({ traits, frustration }) {
  const heat = traits.tilt * frustration;
  const heated = (trait) => clamp(trait + heat * 0.5, 0, 1);
  return {
    ...traits,
    looseness: heated(traits.looseness),
    aggression: heated(traits.aggression),
    bluff: heated(traits.bluff),
  };
}

/** Como o bot enxerga a situação: a confiança na mão e quanto da pilha está em risco. */
function readSituation(game, player, options, mood, random, simulations) {
  const opponents = countPlayers(game.players, isInHand) - 1;
  const misread = (random() - 0.5) * 2 * TUNING.maxMisread * (1 - mood.skill);
  const winChance = estimateWinChance(player.cards, game.board, random, simulations);

  return {
    opponents,
    confidence: winChance - TUNING.crowdPenalty * (opponents - 1) + misread,
    risk: options.callAmount / player.chips,
    // Pot odds: fração do pote final que o bot precisa colocar para pagar
    potOdds: options.callAmount / (options.pot + options.callAmount),
  };
}

function wantsToRaise({ confidence, risk }, mood, random) {
  // Contra uma aposta alta, só aumenta com uma mão ainda melhor
  const threshold = TUNING.raiseThreshold - TUNING.raiseThresholdDrop * mood.aggression + TUNING.fear * risk;
  // Os mais passivos às vezes só pagam, mesmo com mão boa
  return confidence >= threshold && random() < 0.3 + 0.7 * mood.aggression;
}

function wantsToBluff({ confidence, risk, opponents }, mood, random) {
  // Blefar contra muita gente, ou arriscando muitas fichas, raramente funciona
  const chance = (TUNING.bluffRate * mood.bluff * (1 - risk)) / opponents;
  return confidence < TUNING.weakHand && random() < chance;
}

/** Aposta ou aumento entre 1/3 do pote e o pote inteiro: quanto mais agressivo, maior. */
function chooseAggressiveAction(options, mood, random) {
  if (!options.canBet && !options.canRaise) return { type: ACTIONS.ALL_IN };

  const potShare = clamp(0.33 + mood.aggression * 0.5 + (random() - 0.5) * 0.3, 0.33, 1);
  const target = options.currentBet + options.pot * potShare;
  const amount = clamp(Math.round(target / CHIP_STEP) * CHIP_STEP, options.minAmount, options.maxAmount);
  return { type: options.canBet ? ACTIONS.BET : ACTIONS.RAISE, amount };
}

export function decideBotAction(game, random = Math.random, simulations = TUNING.simulations) {
  const player = game.players[game.currentPlayerIndex];
  const options = getAvailableActions(game);
  const mood = getMood(player);
  const situation = readSituation(game, player, options, mood, random, simulations);

  const isAggressive = wantsToRaise(situation, mood, random) || wantsToBluff(situation, mood, random);
  if (options.canAllIn && isAggressive) return chooseAggressiveAction(options, mood, random);
  if (options.canCheck) return { type: ACTIONS.CHECK };

  // Para pagar, a confiança precisa cobrir o preço; os cautelosos exigem uma folga maior
  const { confidence, potOdds, risk } = situation;
  const needed = potOdds + TUNING.caution * (1 - mood.looseness) + TUNING.fear * risk * (1 - mood.looseness);
  return { type: confidence >= needed ? ACTIONS.CALL : ACTIONS.FOLD };
}

/** Tempo (em ms) que o bot "pensa" antes de agir: depende dele e pesa mais quando há muitas fichas em jogo. */
export function getThinkTime(game, random = Math.random) {
  const player = game.players[game.currentPlayerIndex];
  const { callAmount } = getAvailableActions(game);
  const pace = 500 + (1 - player.traits.speed) * 800;
  const hesitation = 1500 * Math.min(callAmount / player.chips, 1) * (1 - player.traits.speed);
  return Math.round(pace + hesitation + random() * 400);
}
