/**
 * Tempos das animações das cartas.
 * O CSS recebe esses valores por variáveis e os sons usam os mesmos números,
 * então imagem e som ficam sempre sincronizados.
 */
import { getDealOrder, isHandFinished } from '../game/engine';

/** O que a mesa está fazendo entre uma mão e outra. */
export const TABLE_PHASE = Object.freeze({
  READY: 'ready', // jogo andando normalmente
  COLLECTING: 'collecting', // cartas voltando para o baralho
  SHUFFLING: 'shuffling', // embaralhando
  DEALING: 'dealing', // distribuindo as cartas da mão nova
});

/** Durações em milissegundos. */
export const CARD_TIMING = Object.freeze({
  dealInterval: 150, // entre uma carta e a próxima na distribuição
  flight: 420, // voo de uma carta entre o baralho e o lugar dela
  flip: 450, // carta virando para cima, depois de pousar
  boardInterval: 220, // entre as cartas do flop
  collect: 650, // cartas sendo recolhidas
  shuffle: 1550, // embaralhar
});

// Primeira casa de cada etapa na mesa: flop (casas 0, 1 e 2), turn (3) e river (4)
const STREET_FIRST_SLOT = [0, 0, 0, 3, 4];

/** Atraso de cada carta da distribuição, por jogador: { [playerId]: [1ª carta, 2ª carta] }. */
export function getDealDelays(game) {
  const order = getDealOrder(game);
  return Object.fromEntries(
    order.map((player, position) => [
      player.id,
      // 1ª volta: uma carta para cada um; 2ª volta: mais uma para cada um
      [position, order.length + position].map((turn) => turn * CARD_TIMING.dealInterval),
    ]),
  );
}

/** Quanto tempo leva para distribuir todas as cartas da mão. */
export function getDealDuration(game) {
  const cardsDealt = getDealOrder(game).length * 2;
  return (cardsDealt - 1) * CARD_TIMING.dealInterval + CARD_TIMING.flight;
}

/**
 * Atraso da carta da mesa que está na casa `slot`.
 * As cartas do flop saem uma depois da outra. Quando várias etapas abrem de uma vez
 * (todos all-in, a mão termina), a sequência continua até o river.
 */
export function getBoardDelay(game, slot) {
  const firstSlot = isHandFinished(game) ? 0 : STREET_FIRST_SLOT[slot];
  return (slot - firstSlot) * CARD_TIMING.boardInterval;
}
