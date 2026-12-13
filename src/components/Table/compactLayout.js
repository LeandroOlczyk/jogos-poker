/**
 * Lugares da mesa nas telas pequenas (celular e tablet em pé).
 *
 * Aqui não há espaço para distribuir os jogadores por igual na borda: eles ficam em lugares fixos,
 * escolhidos para deixar livre a faixa do meio, onde abrem as cartas.
 * Os pontos são { x, y } em % da mesa, como em tableLayout.js.
 */
const BOTTOM = { seat: { x: 50, y: 100 }, bet: { x: 50, y: 66 }, dealerButton: { x: 76, y: 88 } }; // você
const LOWER_LEFT = { seat: { x: 0, y: 79 }, bet: { x: 26, y: 66 }, dealerButton: { x: 27, y: 88 } };
const UPPER_LEFT = { seat: { x: 0, y: 25 }, bet: { x: 28, y: 32 }, dealerButton: { x: 15, y: 15 } };
const TOP_LEFT = { seat: { x: 28, y: 0 }, bet: { x: 28, y: 21 }, dealerButton: { x: 50, y: 3 } };
const TOP = { seat: { x: 50, y: 0 }, bet: { x: 34, y: 17 }, dealerButton: { x: 70, y: 4 } };

/** O mesmo lugar, do outro lado da mesa. */
function mirror(place) {
  const flip = ({ x, y }) => ({ x: 100 - x, y });
  return { seat: flip(place.seat), bet: flip(place.bet), dealerButton: flip(place.dealerButton) };
}

const LOWER_RIGHT = mirror(LOWER_LEFT);
const UPPER_RIGHT = mirror(UPPER_LEFT);
const TOP_RIGHT = mirror(TOP_LEFT);

// Por número de jogadores. Começa por você e segue no sentido horário.
const SEATS = {
  2: [BOTTOM, TOP],
  3: [BOTTOM, UPPER_LEFT, UPPER_RIGHT],
  4: [BOTTOM, UPPER_LEFT, TOP, UPPER_RIGHT],
  5: [BOTTOM, LOWER_LEFT, UPPER_LEFT, UPPER_RIGHT, LOWER_RIGHT],
  6: [BOTTOM, LOWER_LEFT, UPPER_LEFT, TOP, UPPER_RIGHT, LOWER_RIGHT],
  7: [BOTTOM, LOWER_LEFT, UPPER_LEFT, TOP_LEFT, TOP_RIGHT, UPPER_RIGHT, LOWER_RIGHT],
};

const MIDDLE_SLOT = 2;

export function getCompactLayout(seatCount) {
  const seats = SEATS[seatCount];
  const hasTopSeat = seats.includes(TOP); // a aposta dele fica no meio, então o pote vai para o lado

  return {
    tilt: 0, // vista de cima: aproveita melhor a altura da tela
    seats,
    deckSlot: MIDDLE_SLOT,
    deck: { x: 50, y: 30 },
    pot: { x: hasTopSeat ? 65 : 50, y: hasTopSeat ? 17 : 13 },
    notice: { x: 50, y: 25 }, // em cima do baralho: no fim da mão, o pote e as apostas já saíram dali
  };
}
