/** Estado de um jogador que é zerado a cada mão. */
const freshHandState = () => ({
  cards: [],
  bet: 0, // apostado na rodada atual (pre-flop, flop, turn ou river)
  totalBet: 0, // apostado na mão inteira (é o que forma o pote)
  folded: false,
  allIn: false,
  hasActed: false,
  lastAction: null, // última ação na rodada atual (ex.: 'call')
  bestHand: null, // preenchido só no showdown
});

/**
 * O `id` do jogador é a posição dele na mesa (0, 1, 2...).
 * `style` e `traits` são a personalidade dos bots (veja opponents.js).
 */
export const createPlayer = ({ name, isHuman = false, style = null, traits = null }, id, chips) => ({
  id,
  name,
  isHuman,
  style,
  traits,
  frustration: 0, // de 0 (calmo) a 1 (furioso): sobe quando perde muitas fichas
  chips,
  chipsAtHandStart: chips,
  isOut: false, // eliminado (sem fichas)
  ...freshHandState(),
});

export function resetPlayerForNewHand(player) {
  Object.assign(player, freshHandState(), { isOut: player.chips === 0, chipsAtHandStart: player.chips });
}

/** Perder boa parte das fichas irrita o jogador; a cada mão, a irritação cai pela metade. */
export function updateFrustration(player) {
  const lost = Math.max(player.chipsAtHandStart - player.chips, 0);
  const lostShare = lost / Math.max(player.chipsAtHandStart, 1);
  player.frustration = Math.min(player.frustration / 2 + lostShare, 1);
}

/** Está disputando a mão atual: não foi eliminado e não desistiu. */
export const isInHand = (player) => !player.isOut && !player.folded;

/** A carta é uma das 2 que o jogador recebeu no início da mão? */
export const isHoleCard = (player, card) => player.cards.some((holeCard) => holeCard.id === card.id);

/** Ainda pode tomar decisões: está na mão e tem fichas. */
export const canAct = (player) => isInHand(player) && !player.allIn;

export const countPlayers = (players, predicate) => players.filter(predicate).length;

export const getPotTotal = (players) => players.reduce((sum, player) => sum + player.totalBet, 0);

/** Todos os jogadores em ordem (sentido horário), começando pelo assento seguinte a `fromIndex`. */
export const orderFromSeat = (players, fromIndex) =>
  players.map((_, step) => players[(fromIndex + 1 + step) % players.length]);

/** Índice do próximo assento (sentido horário) depois de `fromIndex` que atende ao `predicate`. */
export function findNextSeat(players, fromIndex, predicate) {
  for (let step = 1; step <= players.length; step += 1) {
    const index = (fromIndex + step) % players.length;
    if (predicate(players[index])) return index;
  }
  return -1;
}

/**
 * Move fichas do jogador para a aposta.
 * Se ele não tiver o suficiente, aposta tudo o que tem (all-in).
 * Retorna quanto foi realmente apostado.
 */
export function placeChips(player, amount) {
  const chips = Math.min(amount, player.chips);
  player.chips -= chips;
  player.bet += chips;
  player.totalBet += chips;
  player.allIn = player.chips === 0;
  return chips;
}
