import { describe, expect, it } from 'vitest';
import { createDeck } from '../cards';
import { createGame, getHandOutcome, isGameOver, OUTCOMES, startHand } from '../engine';
import { allIn, call, check, fold, parseCards, play, TEST_PLAYERS } from './helpers';

/** Só você (dealer) contra Vinicius, com as cartas escolhidas. A mesa abre K K 8 8 3. */
function newDuel(yourCards, theirCards) {
  const game = startHand(createGame(TEST_PLAYERS.slice(0, 2)), createDeck());
  game.players[0].cards = parseCards(yourCards);
  game.players[1].cards = parseCards(theirCards);
  game.deck = parseCards('2c Kh Kc 8s 2d 8d 2h 3c'); // queima, flop, queima, turn, queima, river
  return game;
}

const playToShowdown = (game) => play(game, call, check, check, check, check, check, check, check);

describe('getHandOutcome', () => {
  it('vitória: diz quanto você ganhou e com qual mão', () => {
    const outcome = getHandOutcome(playToShowdown(newDuel('Ks Ad', '7s 4h')));

    expect(outcome).toMatchObject({ type: OUTCOMES.WIN, amountWon: 20, isSplit: false });
    expect(outcome.hand.name).toBe('Full House');
  });

  it('derrota: você foi até o fim e perdeu', () => {
    const outcome = getHandOutcome(playToShowdown(newDuel('7s 4h', 'Ks Ad')));

    expect(outcome).toMatchObject({ type: OUTCOMES.LOSE, amountWon: 0 });
  });

  it('pote dividido também conta como vitória', () => {
    const outcome = getHandOutcome(playToShowdown(newDuel('As 4h', 'Ad 5h'))); // os dois têm K K 8 8 A

    expect(outcome).toMatchObject({ type: OUTCOMES.WIN, amountWon: 10, isSplit: true });
  });

  it('desistência: diferente de perder no showdown', () => {
    expect(getHandOutcome(play(newDuel('7s 4h', 'Ks Ad'), fold)).type).toBe(OUTCOMES.FOLD);
  });

  it('se todos desistem, você vence sem mostrar a mão', () => {
    const outcome = getHandOutcome(play(newDuel('7s 4h', 'Ks Ad'), allIn, fold));

    expect(outcome).toMatchObject({ type: OUTCOMES.WIN, hand: null });
  });

  it('perder todas as fichas é derrota e fim de jogo', () => {
    const game = play(newDuel('7s 4h', 'Ks Ad'), allIn, call);

    expect(isGameOver(game)).toBe(true);
    expect(getHandOutcome(game).type).toBe(OUTCOMES.LOSE);
  });
});
