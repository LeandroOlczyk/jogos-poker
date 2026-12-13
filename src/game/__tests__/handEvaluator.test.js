import { describe, expect, it } from 'vitest';
import { compareScores, evaluateHand, HAND_CATEGORIES } from '../handEvaluator';
import { parseCards } from './helpers';

const evaluate = (text) => evaluateHand(parseCards(text));
const compare = (a, b) => compareScores(evaluate(a).score, evaluate(b).score);

describe('evaluateHand', () => {
  it.each([
    ['Ah Kh Qh Jh 10h 2c 3d', 'Royal Flush'],
    ['9s 8s 7s 6s 5s Kd 2c', 'Straight Flush'],
    ['Qs Qh Qd Qc 7s 2d 3c', 'Quadra'],
    ['8s 8h 8d Kc Ks 2d 3c', 'Full House'],
    ['Ad Jd 8d 6d 2d Kc 3s', 'Flush'],
    ['10c 9d 8s 7h 6c 2d Kh', 'Sequência'],
    ['7s 7h 7d Kc 3s 2d 9h', 'Trinca'],
    ['Js Jh 4d 4c As 2d 9h', 'Dois Pares'],
    ['10s 10h Kd 7c 2s 4d 9h', 'Um Par'],
    ['As Qd 9c 6h 3s 2d 8h', 'Carta Alta'],
  ])('%s → %s', (cards, expected) => {
    expect(evaluate(cards).name).toBe(expected);
  });

  it('reconhece A-2-3-4-5 como a menor sequência', () => {
    expect(evaluate('Ah 2c 3d 4s 5h Kd Qc').name).toBe('Sequência');
    expect(compare('2c 3d 4s 5h 6d Kd Qc', 'Ah 2c 3d 4s 5h Kd Qc')).toBeGreaterThan(0);
  });

  it('no pré-flop avalia só as 2 cartas do jogador', () => {
    expect(evaluate('Ks Kd').name).toBe('Um Par');
    expect(evaluate('As Ks').name).toBe('Carta Alta'); // 2 cartas do mesmo naipe não são flush
  });

  it('não aceita sequência que "dá a volta" (Q-K-A-2-3)', () => {
    expect(evaluate('Qh Kd Ac 2s 3h 7d 8c').name).toBe('Carta Alta');
  });

  it('usa as 5 melhores cartas: com duas trincas, forma o full house com a maior', () => {
    expect(evaluate('Kh Kd Kc 5s 5h 5d 2c').score).toEqual([6, 13, 5]);
  });

  it('devolve as 5 cartas na ordem em que se lê a mão', () => {
    const ids = (text) => evaluate(text).cards.map((card) => card.id);

    expect(ids('5s Kh 5h 2c Kd 9d Kc')).toEqual(['K♥', 'K♦', 'K♣', '5♠', '5♥']);
    expect(ids('3d Ah 5h 2c 4s Kd 9c')).toEqual(['5♥', '4♠', '3♦', '2♣', 'A♥']);
  });
});

describe('exemplos do guia de combinações', () => {
  it.each(HAND_CATEGORIES)('$example é $name', ({ rank, example }) => {
    const cards = parseCards(example);

    expect(evaluateHand(cards).rank).toBe(rank);
    // As cartas do exemplo já estão na ordem de leitura: primeiro as da combinação, depois as de desempate
    expect(evaluateHand(cards).cards).toEqual(cards);
  });
});

describe('desempate', () => {
  it('decide pelo kicker quando o par é igual', () => {
    const board = 'Ks 9d 7c 4h 2s';
    expect(compare(`Kh Qc ${board}`, `Kd Js ${board}`)).toBeGreaterThan(0);
  });

  it('compara flushes carta por carta, da maior para a menor', () => {
    const board = 'Ah 9h 6h 2h Kc';
    expect(compare(`Qh 3s ${board}`, `Jh 10h ${board}`)).toBeGreaterThan(0);
  });

  it('empata quando os dois usam a mão da mesa', () => {
    const board = '10s Js Qd Kc Ah';
    expect(compare(`2c 3d ${board}`, `9h 9c ${board}`)).toBe(0);
  });

  it('categoria maior sempre vence, independente das cartas', () => {
    expect(compare('2s 2h 3d 3c 7s 9d Jc', 'As Ah Kd Qc 9s 7d 4c')).toBeGreaterThan(0);
  });
});
