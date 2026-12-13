/** Ilustrações das cartas (public/cards): as figuras e o ás de espadas. O verso vem do tema. */
import { createDeck } from '../../game/cards';

const CARDS_URL = `${import.meta.env.BASE_URL}cards/`;
const ILLUSTRATED_RANKS = { 11: 'jack', 12: 'queen', 13: 'king' };
const SUIT_NAMES = { '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' };
const ACE_OF_SPADES = 'A♠';

/** Endereço da ilustração da carta, ou `null` se ela só tem naipes. */
export function getArtUrl({ id, rank, suit }) {
  if (id === ACE_OF_SPADES) return `${CARDS_URL}ace-spades.webp`;
  return ILLUSTRATED_RANKS[rank] ? `${CARDS_URL}${ILLUSTRATED_RANKS[rank]}-${SUIT_NAMES[suit]}.webp` : null;
}

/** Carrega tudo assim que o site abre, para nenhuma carta virar em branco. */
export function preloadCardArt() {
  const urls = createDeck().map(getArtUrl).filter(Boolean);
  urls.forEach((url) => {
    new Image().src = url;
  });
}
