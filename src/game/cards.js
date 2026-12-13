export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J, 12=Q, 13=K, 14=A

const RANK_LABELS = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const RED_SUITS = new Set(['♥', '♦']);

export const rankLabel = (rank) => RANK_LABELS[rank] ?? String(rank);
export const isRedSuit = (suit) => RED_SUITS.has(suit);

/** Uma carta é um objeto simples. Ex.: { id: 'A♠', rank: 14, suit: '♠' } */
export const createCard = (rank, suit) => ({ id: `${rankLabel(rank)}${suit}`, rank, suit });

/** Baralho ordenado com as 52 cartas. */
export const createDeck = () => SUITS.flatMap((suit) => RANKS.map((rank) => createCard(rank, suit)));

/** Embaralha com o algoritmo Fisher-Yates. Retorna um novo array, sem alterar o original. */
export function shuffle(cards, random = Math.random) {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export const createShuffledDeck = () => shuffle(createDeck());

export const formatCards = (cards) => cards.map((card) => card.id).join(' ');
