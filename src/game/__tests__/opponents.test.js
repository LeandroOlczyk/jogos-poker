import { describe, expect, it } from 'vitest';
import { MENU_OPTIONS } from '../config';
import { OPPONENT_COUNT, pickOpponents } from '../opponents';
import opponents from '../opponents.json';

const TRAITS = ['looseness', 'aggression', 'bluff', 'skill', 'tilt', 'speed'];

describe('opponents.json', () => {
  it('tem nomes diferentes e gente suficiente para a maior mesa', () => {
    expect(new Set(opponents.map(({ name }) => name)).size).toBe(OPPONENT_COUNT);
    expect(OPPONENT_COUNT).toBeGreaterThanOrEqual(MENU_OPTIONS.opponents.max);
  });

  it.each(opponents)('$name tem estilo e todos os atributos de 0 a 1', ({ style, traits }) => {
    expect(style).toBeTruthy();
    expect(Object.keys(traits).sort()).toEqual([...TRAITS].sort());
    Object.values(traits).forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    });
  });
});

describe('pickOpponents', () => {
  it('sorteia a quantidade pedida, sem repetir ninguém', () => {
    const names = pickOpponents(6).map(({ name }) => name);

    expect(names).toHaveLength(6);
    expect(new Set(names).size).toBe(6);
  });
});
