import { describe, expect, it } from 'vitest';
import { getTableLayout } from './tableLayout';

const SEAT_COUNTS = [2, 3, 4, 5, 6, 7]; // você + 1 a 6 adversários
const SCREENS = [
  { screen: 'grande', isCompact: false },
  { screen: 'pequena', isCompact: true },
];

describe.each(SCREENS)('mesa na tela $screen', ({ isCompact }) => {
  it.each(SEAT_COUNTS)('com %i jogadores, você fica no meio do lado de baixo e a mesa é simétrica', (count) => {
    const seats = getTableLayout(count, isCompact).seats.map(({ seat }) => seat);

    expect(seats).toHaveLength(count);
    expect(seats[0]).toEqual({ x: 50, y: 100 });
    seats.slice(1).forEach(({ x, y }, index) => {
      const mirrored = seats[count - 1 - index];
      expect(x).toBeCloseTo(100 - mirrored.x);
      expect(y).toBeCloseTo(mirrored.y);
    });
  });

  it('os assentos seguem no sentido horário: o próximo depois de você fica à esquerda na tela', () => {
    const [, next, opposite, last] = getTableLayout(4, isCompact).seats.map(({ seat }) => seat);

    expect(next.x).toBeLessThan(10);
    expect(opposite).toMatchObject({ x: expect.closeTo(50), y: expect.closeTo(0) });
    expect(last.x).toBeGreaterThan(90);
  });
});

it.each(SEAT_COUNTS)('na tela pequena com %i jogadores, ninguém senta na faixa das cartas da mesa', (count) => {
  getTableLayout(count, true).seats.forEach(({ seat }) => {
    expect(Math.abs(seat.y - 50)).toBeGreaterThan(20);
  });
});
