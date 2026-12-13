import { describe, expect, it } from 'vitest';
import { decideBotAction, estimateWinChance, getThinkTime } from '../bot';
import { ACTIONS, createGame, startHand } from '../engine';
import { updateFrustration } from '../players';
import { createSeededRandom, parseCards, TEST_PLAYERS } from './helpers';

const NEUTRAL = TEST_PLAYERS[0].traits;
const DECISIONS = 150;

/** O primeiro a agir no pre-flop, com as cartas e a personalidade dadas. */
function createDecision({ cards, traits = {}, frustration = 0 }) {
  const game = startHand(createGame(TEST_PLAYERS));
  const player = game.players[game.currentPlayerIndex];
  Object.assign(player, { cards: parseCards(cards), traits: { ...NEUTRAL, ...traits }, frustration });
  return game;
}

/** Repete a mesma decisão muitas vezes e devolve a fração (0 a 1) em que o bot escolheu uma das `types`. */
function getFrequency(types, situation) {
  const random = createSeededRandom(7);
  const game = createDecision(situation);
  const chosen = Array.from({ length: DECISIONS }, () => decideBotAction(game, random, 20).type);
  return chosen.filter((type) => types.includes(type)).length / DECISIONS;
}

const PLAYS = [ACTIONS.CALL, ACTIONS.RAISE, ACTIONS.ALL_IN];
const RAISES = [ACTIONS.RAISE, ACTIONS.ALL_IN];

describe('estimateWinChance', () => {
  const random = createSeededRandom(3);

  it('um par de ases ganha quase sempre; 7 e 2 perdem quase sempre', () => {
    expect(estimateWinChance(parseCards('As Ah'), [], random)).toBeGreaterThan(0.7);
    expect(estimateWinChance(parseCards('7s 2h'), [], random)).toBeLessThan(0.5);
  });

  it('com a melhor mão possível na mesa, a chance é 100%', () => {
    const board = parseCards('Ks Qs Js 2d 3c');
    expect(estimateWinChance(parseCards('As 10s'), board, random)).toBe(1);
  });
});

describe('personalidade dos bots', () => {
  it('quem arrisca mais (looseness) entra em mais mãos médias', () => {
    const cautious = getFrequency(PLAYS, { cards: 'Jh 6c', traits: { looseness: 0, bluff: 0 } });
    const loose = getFrequency(PLAYS, { cards: 'Jh 6c', traits: { looseness: 1, bluff: 0 } });

    expect(loose).toBeGreaterThan(cautious + 0.3);
  });

  it('quem é agressivo aumenta mais com a mesma mão boa', () => {
    const passive = getFrequency(RAISES, { cards: 'As Kd', traits: { aggression: 0 } });
    const aggressive = getFrequency(RAISES, { cards: 'As Kd', traits: { aggression: 1 } });

    expect(aggressive).toBeGreaterThan(passive + 0.3);
  });

  it('só quem blefa aumenta com uma mão ruim', () => {
    const weakHand = { cards: '7s 2h' };
    const honest = getFrequency(RAISES, { ...weakHand, traits: { bluff: 0, skill: 1 } });
    const bluffer = getFrequency(RAISES, { ...weakHand, traits: { bluff: 1, skill: 1 } });

    expect(honest).toBe(0);
    expect(bluffer).toBeGreaterThan(0);
  });

  it('quem perde a cabeça (tilt) joga mais mãos quando está irritado', () => {
    const situation = { cards: 'Jh 6c', traits: { looseness: 0.2, tilt: 1 } };
    const calm = getFrequency(PLAYS, situation);
    const furious = getFrequency(PLAYS, { ...situation, frustration: 1 });

    expect(furious).toBeGreaterThan(calm);
  });

  it('quem é rápido (speed) pensa por menos tempo', () => {
    const noLuck = () => 0;
    const slow = getThinkTime(createDecision({ cards: 'As Kd', traits: { speed: 0 } }), noLuck);
    const fast = getThinkTime(createDecision({ cards: 'As Kd', traits: { speed: 1 } }), noLuck);

    expect(fast).toBeLessThan(slow);
  });
});

describe('updateFrustration', () => {
  it('sobe ao perder fichas e cai pela metade quando não perde', () => {
    const player = { chips: 100, chipsAtHandStart: 200, frustration: 0 };

    updateFrustration(player);
    expect(player.frustration).toBe(0.5);

    player.chipsAtHandStart = player.chips;
    updateFrustration(player);
    expect(player.frustration).toBe(0.25);
  });
});
