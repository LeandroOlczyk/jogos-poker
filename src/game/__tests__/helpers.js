import { parseCards as parseSymbols } from '../cards';
import { ACTIONS, applyAction } from '../engine';

const SUIT_BY_LETTER = { s: '♠', h: '♥', d: '♦', c: '♣' };

/** Converte texto em cartas, com letras no lugar dos naipes. Ex.: 'As Kd 10h' */
export const parseCards = (text) => parseSymbols(text.replace(/[shdc]/g, (letter) => SUIT_BY_LETTER[letter]));

const traits = { looseness: 0.5, aggression: 0.5, bluff: 0.3, skill: 0.6, tilt: 0.3, speed: 0.5 };

/** Mesa fixa dos testes: quatro jogadores, com você no assento 0. */
export const TEST_PLAYERS = [
  { name: 'Você', isHuman: true, traits },
  { name: 'Vinicius', traits },
  { name: 'Lucas', traits },
  { name: 'Wilson', traits },
];

/** Sorteio previsível: a mesma semente gera sempre a mesma sequência de números (de 0 a 1). */
export function createSeededRandom(seed = 1) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Aplica várias ações em sequência. */
export const play = (game, ...actions) => actions.reduce(applyAction, game);

export const fold = { type: ACTIONS.FOLD };
export const check = { type: ACTIONS.CHECK };
export const call = { type: ACTIONS.CALL };
export const allIn = { type: ACTIONS.ALL_IN };
export const bet = (amount) => ({ type: ACTIONS.BET, amount });
export const raise = (amount) => ({ type: ACTIONS.RAISE, amount });
