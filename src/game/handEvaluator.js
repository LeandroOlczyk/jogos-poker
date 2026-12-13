/** Categorias de mão, da mais fraca (0) para a mais forte (9). */
export const HAND_RANK = Object.freeze({
  HIGH_CARD: 0,
  ONE_PAIR: 1,
  TWO_PAIR: 2,
  THREE_OF_A_KIND: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  FOUR_OF_A_KIND: 7,
  STRAIGHT_FLUSH: 8,
  ROYAL_FLUSH: 9,
});

/**
 * As 10 combinações do poker, da mais forte para a mais fraca.
 * `keyCards`: quantas cartas do exemplo formam a combinação (o resto só serve de desempate).
 */
export const HAND_CATEGORIES = Object.freeze([
  {
    rank: HAND_RANK.ROYAL_FLUSH,
    name: 'Royal Flush',
    description: 'A, K, Q, J e 10 do mesmo naipe',
    example: 'A♠ K♠ Q♠ J♠ 10♠',
    keyCards: 5,
  },
  {
    rank: HAND_RANK.STRAIGHT_FLUSH,
    name: 'Straight Flush',
    description: 'Cinco cartas seguidas do mesmo naipe',
    example: '9♥ 8♥ 7♥ 6♥ 5♥',
    keyCards: 5,
  },
  {
    rank: HAND_RANK.FOUR_OF_A_KIND,
    name: 'Quadra',
    description: 'Quatro cartas do mesmo valor',
    example: 'Q♠ Q♥ Q♦ Q♣ 7♠',
    keyCards: 4,
  },
  {
    rank: HAND_RANK.FULL_HOUSE,
    name: 'Full House',
    description: 'Uma trinca e um par',
    example: 'K♠ K♥ K♦ 8♣ 8♠',
    keyCards: 5,
  },
  {
    rank: HAND_RANK.FLUSH,
    name: 'Flush',
    description: 'Cinco cartas do mesmo naipe, fora de sequência',
    example: 'A♦ J♦ 8♦ 6♦ 2♦',
    keyCards: 5,
  },
  {
    rank: HAND_RANK.STRAIGHT,
    name: 'Sequência',
    description: 'Cinco cartas seguidas de naipes diferentes',
    example: '10♣ 9♦ 8♠ 7♥ 6♣',
    keyCards: 5,
  },
  {
    rank: HAND_RANK.THREE_OF_A_KIND,
    name: 'Trinca',
    description: 'Três cartas do mesmo valor',
    example: '7♠ 7♥ 7♦ K♣ 3♠',
    keyCards: 3,
  },
  {
    rank: HAND_RANK.TWO_PAIR,
    name: 'Dois Pares',
    description: 'Dois pares diferentes',
    example: 'J♠ J♥ 4♦ 4♣ A♠',
    keyCards: 4,
  },
  {
    rank: HAND_RANK.ONE_PAIR,
    name: 'Um Par',
    description: 'Duas cartas do mesmo valor',
    example: '10♠ 10♥ K♦ 7♣ 2♠',
    keyCards: 2,
  },
  {
    rank: HAND_RANK.HIGH_CARD,
    name: 'Carta Alta',
    description: 'Nenhuma combinação: vale a carta mais alta',
    example: 'A♠ Q♦ 9♣ 6♥ 3♠',
    keyCards: 1,
  },
]);

const HAND_NAMES = Object.fromEntries(HAND_CATEGORIES.map(({ rank, name }) => [rank, name]));

/** Nome e descrição de uma combinação. Ex.: getHandCategory(HAND_RANK.FLUSH) */
export const getHandCategory = (rank) => HAND_CATEGORIES.find((category) => category.rank === rank);

// Quantidade de cartas de cada valor → categoria. Ex.: "3,2" = trinca + par = Full House
const RANK_BY_GROUP_SHAPE = {
  '4,1': HAND_RANK.FOUR_OF_A_KIND,
  '3,2': HAND_RANK.FULL_HOUSE,
  '3,1,1': HAND_RANK.THREE_OF_A_KIND,
  '2,2,1': HAND_RANK.TWO_PAIR,
  '2,1,1,1': HAND_RANK.ONE_PAIR,
  '1,1,1,1,1': HAND_RANK.HIGH_CARD,
  // Pré-flop: o jogador só tem as 2 cartas dele
  '2': HAND_RANK.ONE_PAIR,
  '1,1': HAND_RANK.HIGH_CARD,
};

const HAND_SIZE = 5;
const ACE = 14;
const WHEEL = '14,5,4,3,2'; // A-2-3-4-5: a menor sequência, onde o Ás vale 1
const WHEEL_HIGH_CARD = 5;

/**
 * Agrupa as cartas por valor, ordenando por quantidade e depois por valor.
 * Ex.: K K 5 5 5 → [{ rank: 5, count: 3 }, { rank: 13, count: 2 }]
 * Essa ordem já é a ordem de desempate de todas as mãos.
 */
function groupByRank(cards) {
  const counts = new Map();
  cards.forEach(({ rank }) => counts.set(rank, (counts.get(rank) ?? 0) + 1));

  return [...counts]
    .map(([rank, count]) => ({ rank, count }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);
}

/** Retorna a carta mais alta da sequência, ou 0 se não houver sequência. */
function getStraightHighCard(ranks) {
  if (ranks.length !== HAND_SIZE) return 0; // há cartas repetidas
  if (ranks.join() === WHEEL) return WHEEL_HIGH_CARD;
  return ranks[0] - ranks[HAND_SIZE - 1] === HAND_SIZE - 1 ? ranks[0] : 0;
}

function getHandRank(groups, isFlush, straightHighCard) {
  if (straightHighCard && isFlush) {
    return straightHighCard === ACE ? HAND_RANK.ROYAL_FLUSH : HAND_RANK.STRAIGHT_FLUSH;
  }
  if (isFlush) return HAND_RANK.FLUSH;
  if (straightHighCard) return HAND_RANK.STRAIGHT;
  return RANK_BY_GROUP_SHAPE[groups.map((group) => group.count).join()];
}

/** Ordena as cartas como se lê a mão. Ex.: K K K 5 5, ou 5 4 3 2 A na menor sequência. */
function sortForDisplay(cards, groups, straightHighCard) {
  const countOf = new Map(groups.map(({ rank, count }) => [rank, count]));
  const displayRank = ({ rank }) => (straightHighCard === WHEEL_HIGH_CARD && rank === ACE ? 1 : rank);

  return [...cards].sort((a, b) => countOf.get(b.rank) - countOf.get(a.rank) || displayRank(b) - displayRank(a));
}

function evaluateCombination(cards) {
  const groups = groupByRank(cards);
  const ranks = groups.map((group) => group.rank);
  const isFlush = cards.length === HAND_SIZE && cards.every((card) => card.suit === cards[0].suit);
  const straightHighCard = getStraightHighCard(ranks);
  const rank = getHandRank(groups, isFlush, straightHighCard);
  const tiebreakers = straightHighCard ? [straightHighCard] : ranks;

  return {
    rank,
    name: HAND_NAMES[rank],
    score: [rank, ...tiebreakers], // serve para comparar mãos: [categoria, ...cartas de desempate]
    cards: sortForDisplay(cards, groups, straightHighCard),
  };
}

/** Todas as combinações de `size` itens. Ex.: 7 cartas, escolhendo 5 → 21 combinações. */
function getCombinations(items, size) {
  if (size === 0) return [[]];
  if (items.length < size) return [];

  const [first, ...rest] = items;
  const withFirst = getCombinations(rest, size - 1).map((combo) => [first, ...combo]);
  return [...withFirst, ...getCombinations(rest, size)];
}

/**
 * Compara duas pontuações (`score`).
 * Positivo: `a` vence. Negativo: `b` vence. Zero: empate.
 */
export function compareScores(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

/**
 * Encontra a melhor mão de 5 cartas entre as cartas dadas
 * (normalmente 7: as 2 do jogador + as 5 da mesa).
 * No pré-flop, com só 2 cartas, avalia as 2 (um par ou carta alta).
 */
export function evaluateHand(cards) {
  return getCombinations(cards, Math.min(HAND_SIZE, cards.length))
    .map(evaluateCombination)
    .reduce((best, hand) => (compareScores(hand.score, best.score) > 0 ? hand : best));
}
