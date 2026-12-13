import { createCard } from '../cards';
import { ACTIONS, applyAction } from '../engine';

const SUIT_BY_LETTER = { s: '♠', h: '♥', d: '♦', c: '♣' };
const RANK_BY_LABEL = { J: 11, Q: 12, K: 13, A: 14 };

/** Converte texto em cartas para deixar os testes legíveis. Ex.: 'As Kd 10h' */
export function parseCards(text) {
  return text.split(' ').map((token) => {
    const label = token.slice(0, -1);
    const suit = SUIT_BY_LETTER[token.slice(-1)];
    return createCard(RANK_BY_LABEL[label] ?? Number(label), suit);
  });
}

/** Aplica várias ações em sequência. */
export const play = (game, ...actions) => actions.reduce(applyAction, game);

export const fold = { type: ACTIONS.FOLD };
export const check = { type: ACTIONS.CHECK };
export const call = { type: ACTIONS.CALL };
export const allIn = { type: ACTIONS.ALL_IN };
export const bet = (amount) => ({ type: ACTIONS.BET, amount });
export const raise = (amount) => ({ type: ACTIONS.RAISE, amount });
