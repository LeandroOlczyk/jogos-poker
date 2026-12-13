import { describe, expect, it } from 'vitest';
import { buildPots, splitPot } from '../pots';

const player = (id, totalBet, folded = false) => ({ id, totalBet, folded, isOut: false });

describe('buildPots', () => {
  it('cria pote principal e pote lateral quando alguém está all-in', () => {
    const players = [player(0, 50), player(1, 150), player(2, 150)];

    expect(buildPots(players)).toEqual([
      { amount: 150, eligibleIds: [0, 1, 2] },
      { amount: 200, eligibleIds: [1, 2] },
    ]);
  });

  it('mantém as fichas de quem desistiu no pote, mas ele não concorre', () => {
    const players = [player(0, 100), player(1, 100), player(2, 40, true)];

    expect(buildPots(players)).toEqual([{ amount: 240, eligibleIds: [0, 1] }]);
  });
});

describe('splitPot', () => {
  it('divide por igual e dá a ficha ímpar ao primeiro vencedor', () => {
    expect(splitPot(101, [2, 0])).toEqual([
      { playerId: 2, amount: 51 },
      { playerId: 0, amount: 50 },
    ]);
  });
});
