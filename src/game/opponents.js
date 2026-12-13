/**
 * Cada adversário de `opponents.json` tem um jeito de jogar, com atributos de 0 a 1:
 * - looseness:  0 só entra com cartas boas, 1 paga para ver quase tudo
 * - aggression: 0 prefere passar e pagar, 1 aposta e aumenta sempre que pode
 * - bluff:      com que frequência aposta sem ter nada
 * - skill:      0 avalia mal as próprias chances, 1 avalia com precisão
 * - tilt:       quanto perde a cabeça depois de perder muitas fichas
 * - speed:      0 pensa bastante antes de jogar, 1 decide rápido
 */
import { shuffle } from './cards';
import opponents from './opponents.json';

export const OPPONENT_COUNT = opponents.length;

/** Sorteia adversários diferentes para a mesa. */
export const pickOpponents = (count, random = Math.random) => shuffle(opponents, random).slice(0, count);
