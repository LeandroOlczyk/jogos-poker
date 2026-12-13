// Posição [x, y] de cada naipe nas cartas de 2 a 10, como nas cartas reais.
// A carta é desenhada num espaço de 200 de largura por 280 de altura.
const LEFT = 62;
const CENTER = 100;
const RIGHT = 138;
const TOP = 50;
const MIDDLE = 140;
const BOTTOM = 230;

/** Altura que fica a `share` (0 a 1) do caminho entre a linha de cima e a de baixo. */
const between = (share) => TOP + (BOTTOM - TOP) * share;
const row = (y) => [[LEFT, y], [RIGHT, y]];

const FOUR_CORNERS = [...row(TOP), ...row(BOTTOM)];
const SIX = [...FOUR_CORNERS, ...row(MIDDLE)];
const EIGHT_SIDES = [...FOUR_CORNERS, ...row(between(1 / 3)), ...row(between(2 / 3))];

export const PIP_LAYOUTS = {
  2: [[CENTER, TOP], [CENTER, BOTTOM]],
  3: [[CENTER, TOP], [CENTER, MIDDLE], [CENTER, BOTTOM]],
  4: FOUR_CORNERS,
  5: [...FOUR_CORNERS, [CENTER, MIDDLE]],
  6: SIX,
  7: [...SIX, [CENTER, between(1 / 4)]],
  8: [...SIX, [CENTER, between(1 / 4)], [CENTER, between(3 / 4)]],
  9: [...EIGHT_SIDES, [CENTER, MIDDLE]],
  10: [...EIGHT_SIDES, [CENTER, between(1 / 6)], [CENTER, between(5 / 6)]],
};
