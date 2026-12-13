/**
 * Onde fica cada coisa no tampo da mesa, para 2 a 7 jogadores.
 * Os pontos são { x, y } em % do tampo (x: largura, y: altura); o centro é { x: 50, y: 50 }.
 * As distâncias são medidas em larguras da mesa (a mesa tem 1 de largura e 0,5 de altura).
 */
import { clamp } from '../../utils/math';
import { getCompactLayout } from './compactLayout';

const TABLE_TILT_DEG = 22; // inclinação do tampo

const CORNER_RADIUS = 0.25; // as pontas da mesa são dois semicírculos...
const STRAIGHT_SIDE = 0.5; // ...ligados por duas retas
const HALF_STRAIGHT = STRAIGHT_SIDE / 2;
const CURVE = Math.PI * CORNER_RADIUS; // comprimento de cada semicírculo
const PERIMETER = 2 * (STRAIGHT_SIDE + CURVE);

// Cada item: distância até a borda (`inset`) e quanto ele se afasta do assento pela borda (`along`).
// `sideInset` é uma distância extra nas pontas da mesa, onde a placa do jogador avança mais sobre o feltro.
const BET = { inset: 0.14, sideInset: 0.06, along: 0 }; // fichas apostadas, na frente do jogador
const STACK = { inset: 0.085, sideInset: 0.015, along: 0.18 }; // fichas que o jogador ainda tem, de um lado...
const DEALER_BUTTON = { inset: 0.088, sideInset: 0.03, along: -0.11 }; // ...e o botão do dealer do outro

const toPercent = (x, y) => ({ x: x * 100, y: (y / 0.5) * 100 });

/**
 * Ponto perto da borda, andando `distance` pela borda a partir do meio do lado de baixo,
 * no sentido horário, e depois entrando `inset` na direção do centro.
 */
function getPointNearEdge(distance, { inset, sideInset = 0 }) {
  const position = ((distance % PERIMETER) + PERIMETER) % PERIMETER;
  // A mesa é simétrica: calculamos só o lado esquerdo e espelhamos o direito
  const isRightSide = position > PERIMETER / 2;
  const walked = isRightSide ? PERIMETER - position : position;

  // Quanto já foi andado da ponta: 0 na reta de baixo, meia volta (π) na reta de cima
  const angle = clamp((walked - HALF_STRAIGHT) / CORNER_RADIUS, 0, Math.PI);
  const straightWalked = walked - angle * CORNER_RADIUS;
  // Centro da ponta esquerda, deslocado enquanto o ponto está numa das retas
  const centerX = CORNER_RADIUS + Math.abs(HALF_STRAIGHT - straightWalked);
  const radius = CORNER_RADIUS - inset - sideInset * Math.sin(angle);

  const x = centerX - radius * Math.sin(angle);
  const y = CORNER_RADIUS + radius * Math.cos(angle);
  return toPercent(isRightSide ? 1 - x : x, y);
}

/**
 * Pontos de um jogador. O assento 0 fica no meio do lado de baixo e os demais
 * seguem no sentido horário, com a mesma distância entre eles.
 */
function getSeatLayout(seat, seatCount) {
  const seatDistance = (seat / seatCount) * PERIMETER;
  const getPoint = (item) => getPointNearEdge(seatDistance + item.along, item);

  return {
    seat: getPoint({ inset: 0, along: 0 }),
    bet: getPoint(BET),
    stack: getPoint(STACK),
    dealerButton: getPoint(DEALER_BUTTON),
  };
}

/** Espaço livre do feltro entre as cartas da mesa e o seu assento. */
const NOTICE_POINT = { x: 50, y: 71 };

// Medidas das cartas da mesa, iguais às de .board em Table.module.css
const BOARD_STEP = 8.3; // de uma casa até a próxima: largura da carta + espaço
const MIDDLE_SLOT = 2;

// Espaço livre no alto da mesa, entre as fichas dos jogadores de cima. Muda com o número de jogadores.
// `deckSlot`: casa que fica embaixo do baralho (0 = a primeira). `potX`: lugar do pote.
const WITH_TOP_SEAT = { deckSlot: 0, potX: 63 }; // um jogador bem no meio: a aposta dele fica entre os dois
const CENTER_BY_SEAT_COUNT = {
  2: WITH_TOP_SEAT,
  3: { deckSlot: 1, potX: 55 },
  4: WITH_TOP_SEAT,
  5: { deckSlot: 2, potX: 60 },
  6: WITH_TOP_SEAT,
  7: { deckSlot: 1, potX: 54 },
};

/** Mesa grande, inclinada, com os jogadores distribuídos por igual na borda. */
function getWideLayout(seatCount) {
  const { deckSlot, potX } = CENTER_BY_SEAT_COUNT[seatCount];
  return {
    tilt: TABLE_TILT_DEG,
    seats: Array.from({ length: seatCount }, (_, seat) => getSeatLayout(seat, seatCount)),
    deckSlot,
    deck: { x: 50 + (deckSlot - MIDDLE_SLOT) * BOARD_STEP, y: 24.8 },
    pot: { x: potX, y: 28 }, // ao lado do baralho, acima das cartas da mesa
    notice: NOTICE_POINT,
  };
}

/**
 * Posição de tudo na mesa.
 * - `tilt`: inclinação do tampo, em graus;
 * - `seats`: por jogador, onde ficam o assento, a aposta, o botão do dealer e (na mesa grande) as fichas dele;
 * - `deckSlot`: casa das cartas da mesa que fica embaixo do baralho (0 = a primeira);
 * - `deck`, `pot` e `notice`: o baralho, o pote e o aviso de fim da mão.
 */
export const getTableLayout = (seatCount, isCompact) =>
  isCompact ? getCompactLayout(seatCount) : getWideLayout(seatCount);
