// Posição [x, y], em %, de cada naipe no centro das cartas de 2 a 10, como nas cartas reais.
// x: 0 = coluna da esquerda, 50 = centro, 100 = direita. y: 0 = topo, 100 = base.
const LEFT = 0;
const CENTER = 50;
const RIGHT = 100;

export const PIP_LAYOUTS = {
  2: [[CENTER, 0], [CENTER, 100]],
  3: [[CENTER, 0], [CENTER, 50], [CENTER, 100]],
  4: [[LEFT, 0], [RIGHT, 0], [LEFT, 100], [RIGHT, 100]],
  5: [[LEFT, 0], [RIGHT, 0], [CENTER, 50], [LEFT, 100], [RIGHT, 100]],
  6: [[LEFT, 0], [RIGHT, 0], [LEFT, 50], [RIGHT, 50], [LEFT, 100], [RIGHT, 100]],
  7: [[LEFT, 0], [RIGHT, 0], [CENTER, 25], [LEFT, 50], [RIGHT, 50], [LEFT, 100], [RIGHT, 100]],
  8: [[LEFT, 0], [RIGHT, 0], [CENTER, 25], [LEFT, 50], [RIGHT, 50], [CENTER, 75], [LEFT, 100], [RIGHT, 100]],
  9: [[LEFT, 0], [RIGHT, 0], [LEFT, 33], [RIGHT, 33], [CENTER, 50], [LEFT, 67], [RIGHT, 67], [LEFT, 100], [RIGHT, 100]],
  10: [
    [LEFT, 0], [RIGHT, 0], [CENTER, 17], [LEFT, 33], [RIGHT, 33],
    [LEFT, 67], [RIGHT, 67], [CENTER, 83], [LEFT, 100], [RIGHT, 100],
  ],
};
