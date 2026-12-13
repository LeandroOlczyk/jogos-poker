import { describe, expect, it } from 'vitest';
import { decideBotAction } from '../bot';
import { createDeck, shuffle } from '../cards';
import { HUMAN_PLAYER, MENU_OPTIONS } from '../config';
import {
  applyAction,
  createGame,
  getAvailableActions,
  getCurrentHand,
  getDealOrder,
  getHandIfStayed,
  getHandRanking,
  getPotTotal,
  isHandFinished,
  STAGES,
  startHand,
} from '../engine';
import { pickOpponents } from '../opponents';
import { allIn, bet, call, check, createSeededRandom, fold, parseCards, play, raise, TEST_PLAYERS } from './helpers';

// Na primeira mão: assento 0 = dealer, 1 = small blind, 2 = big blind, 3 = primeiro a agir
const DEALER = 0;
const SMALL_BLIND = 1;
const BIG_BLIND = 2;
const UTG = 3;

/** Começa uma mão com baralho fixo (não embaralhado). `chips` define as fichas de cada assento. */
function newHand(chips = []) {
  const game = createGame(TEST_PLAYERS);
  chips.forEach((amount, seat) => {
    game.players[seat].chips = amount;
  });
  return startHand(game, createDeck());
}

/** Pre-flop com todos pagando e o big blind passando: vai direto para o flop. */
const playToFlop = () => play(newHand(), call, call, call, check);

const totalChips = (game) => game.players.reduce((sum, player) => sum + player.chips, 0) + getPotTotal(game.players);

/**
 * Mão com pote lateral: UTG tem só $50 e a melhor mão; o dealer tem a segunda melhor.
 * UTG vai all-in, o dealer e o big blind pagam e depois disputam um pote lateral.
 */
function playSidePotHand() {
  let game = newHand([300, 300, 300, 50]);
  game.players[UTG].cards = parseCards('As Ad');
  game.players[DEALER].cards = parseCards('Ks Kd');
  game.players[SMALL_BLIND].cards = parseCards('7c 2d');
  game.players[BIG_BLIND].cards = parseCards('Qs Qd');
  // Ordem: queima, flop, queima, turn, queima, river
  game.deck = parseCards('3c 9h 5c 2s 4d Jc 6s 8d');

  game = play(game, allIn, call, fold, call); // pre-flop
  game = play(game, bet(100), call); // flop: aposta disputada só entre os outros dois
  return play(game, check, check, check, check); // turn e river
}

describe('início da mão', () => {
  it('distribui as cartas começando pelo primeiro à esquerda do dealer', () => {
    expect(getDealOrder(newHand()).map((player) => player.id)).toEqual([SMALL_BLIND, BIG_BLIND, UTG, DEALER]);
  });

  it('cobra os blinds, distribui 2 cartas e passa a vez para quem está à esquerda do big blind', () => {
    const game = newHand();

    expect(game.players[SMALL_BLIND].chips).toBe(295);
    expect(game.players[BIG_BLIND].chips).toBe(290);
    expect(getPotTotal(game.players)).toBe(15);
    expect(game.players.every((player) => player.cards.length === 2)).toBe(true);
    expect(game.currentPlayerIndex).toBe(UTG);
  });

  it('distribui uma carta por vez, começando pelo primeiro à esquerda do dealer', () => {
    const game = newHand(); // baralho ordenado: 2♠, 3♠, 4♠, 5♠, 6♠...

    expect(game.players[SMALL_BLIND].cards.map((card) => card.id)).toEqual(['2♠', '6♠']);
    expect(game.players[DEALER].cards.map((card) => card.id)).toEqual(['5♠', '9♠']);
  });

  it('no heads-up o dealer é o small blind e age primeiro no pre-flop', () => {
    const game = newHand([300, 300, 0, 0]);

    expect(game.smallBlindIndex).toBe(game.dealerIndex);
    expect(game.currentPlayerIndex).toBe(game.dealerIndex);
  });

  it.each([
    // firstDealer, primeiro a agir no pre-flop (à esquerda do big blind)
    [0, 3],
    [1, 0],
    [2, 1],
    [3, 2],
  ])('com o dealer no assento %i, quem começa é o assento %i', (firstDealer, firstToAct) => {
    const game = startHand(createGame(TEST_PLAYERS, undefined, firstDealer));

    expect(game.dealerIndex).toBe(firstDealer);
    expect(game.currentPlayerIndex).toBe(firstToAct);
  });

  it('o botão do dealer passa para o próximo a cada mão, e quem começa muda junto', () => {
    const game = startHand(play(newHand(), fold, fold, fold));

    expect(game.dealerIndex).toBe(1);
    expect(game.currentPlayerIndex).toBe(0);
  });
});

describe('ações de aposta', () => {
  it('Raise só quando já existe aposta; Bet só quando ninguém apostou', () => {
    expect(getAvailableActions(newHand())).toMatchObject({ canRaise: true, canBet: false, canCheck: false });
    expect(getAvailableActions(playToFlop())).toMatchObject({ canBet: true, canRaise: false, canCheck: true });
    expect(() => applyAction(playToFlop(), raise(20))).toThrow('Ação inválida');
  });

  it('Bet abre a rodada e obriga os outros a pagar', () => {
    const game = play(playToFlop(), bet(20));

    expect(game.currentBet).toBe(20);
    expect(getAvailableActions(game)).toMatchObject({ canCall: true, callAmount: 20, canCheck: false });
  });

  it('All-in aposta todas as fichas do jogador', () => {
    const game = play(newHand(), allIn);

    expect(game.players[UTG]).toMatchObject({ chips: 0, bet: 300, allIn: true });
    expect(game.currentBet).toBe(300);
  });

  it('se todos desistem, o big blind leva o pote e recebe de volta a parte não paga', () => {
    const game = play(newHand(), fold, fold, fold);

    expect(game.stage).toBe(STAGES.HAND_OVER);
    expect(game.results).toEqual([{ playerId: BIG_BLIND, amount: 10 }]); // $5 dele + $5 do small blind
    expect(game.players[BIG_BLIND].chips).toBe(305);
    expect(game.log).toContain('Lucas recebeu de volta $5 (aposta não paga)');
  });

  it('devolve a aposta que ninguém pagou depois do flop', () => {
    const game = play(playToFlop(), bet(20), fold, fold, fold);

    expect(game.results).toEqual([{ playerId: SMALL_BLIND, amount: 40 }]);
    expect(game.players[SMALL_BLIND].chips).toBe(330);
  });

  it('o big blind tem a opção de aumentar quando todos só pagam', () => {
    const game = play(newHand(), call, call, call);

    expect(game.currentPlayerIndex).toBe(BIG_BLIND);
    expect(getAvailableActions(game)).toMatchObject({ canCheck: true, canRaise: true });
  });

  it('abre o flop e passa a vez para o primeiro à esquerda do dealer', () => {
    const game = playToFlop();

    expect(game.stage).toBe(STAGES.FLOP);
    expect(game.board).toHaveLength(3);
    expect(game.currentPlayerIndex).toBe(SMALL_BLIND);
  });

  it('exige aumento mínimo do tamanho do último aumento', () => {
    const game = play(newHand(), raise(30)); // aumentou 20 sobre o big blind

    expect(getAvailableActions(game).minAmount).toBe(50);
    expect(() => applyAction(game, raise(40))).toThrow('Ação inválida');
  });

  it('all-in menor que o aumento mínimo não reabre o aumento para quem já agiu', () => {
    // Big blind com só $40: o all-in dele aumenta só $10 sobre os $30
    const game = play(newHand([300, 300, 40, 300]), raise(30), call, fold, allIn);

    expect(game.currentPlayerIndex).toBe(UTG);
    expect(getAvailableActions(game)).toMatchObject({
      canCall: true,
      callAmount: 10,
      canRaise: false,
      canAllIn: false,
    });
  });
});

describe('showdown', () => {
  it('paga o pote principal e o lateral para vencedores diferentes', () => {
    const game = playSidePotHand();

    expect(game.stage).toBe(STAGES.HAND_OVER);
    expect(game.results).toEqual(
      expect.arrayContaining([
        { playerId: UTG, amount: 155 }, // 3 × $50 + $5 do small blind
        { playerId: DEALER, amount: 200 }, // pote lateral: 2 × $100
      ]),
    );
    expect(game.players[UTG].bestHand.name).toBe('Um Par');
  });

  it('quem apostou por último no river mostra as cartas primeiro', () => {
    const checkRound = [check, check, check, check];
    let game = play(playToFlop(), ...checkRound, ...checkRound); // flop e turn
    game = play(game, check, check, check, bet(20), fold, call, fold); // river: o dealer aposta

    const showOrder = game.log.filter((line) => line.includes(' mostra '));
    expect(showOrder[0]).toMatch(/^Você mostra/);
    expect(showOrder[1]).toMatch(/^Lucas mostra/);
  });
});

describe('ranking da mão', () => {
  it('ordena da melhor mão para a pior e deixa quem desistiu no fim', () => {
    const ranking = getHandRanking(playSidePotHand());

    expect(ranking.map(({ player, position }) => [player.name, position])).toEqual([
      ['Wilson', 1],
      ['Você', 2],
      ['Lucas', 3],
      ['Vinicius', null],
    ]);
    expect(ranking[0].hand.cards.map((card) => card.id)).toEqual(['A♠', 'A♦', 'J♣', '9♥', '8♦']);
    expect(ranking[0].amountWon).toBe(155);
  });

  it('quem ganha sem showdown fica em 1º sem mostrar as cartas', () => {
    const ranking = getHandRanking(play(newHand(), fold, fold, fold));

    expect(ranking[0]).toMatchObject({ position: 1, hand: null, amountWon: 10 });
    expect(ranking.slice(1).every((entry) => entry.position === null)).toBe(true);
  });
});

describe('quem desistiu', () => {
  it('mostra a mão que teria feito, completando a mesa com o baralho na ordem certa', () => {
    let game = newHand();
    game.players[UTG].cards = parseCards('7s 7d');
    // Ordem: queima, flop, queima, turn, queima, river
    game.deck = parseCards('2c 7h Kd 3s 9h 5c 4d Kc');

    game = play(game, fold, fold, fold); // todos desistem: a mesa nem chega a abrir

    expect(game.board).toEqual([]);
    expect(getHandIfStayed(game, game.players[UTG]).name).toBe('Full House'); // 7 7 7 K K
  });
});

describe('mão atual do jogador', () => {
  it('combina as cartas do jogador com as cartas já abertas na mesa', () => {
    let game = newHand();
    game.players[UTG].cards = parseCards('7s 7d');
    game.deck = parseCards('2c 7h Kd 3s'); // queima, depois o flop

    expect(getCurrentHand(game, game.players[UTG]).name).toBe('Um Par');

    game = play(game, call, call, call, check);
    expect(getCurrentHand(game, game.players[UTG]).name).toBe('Trinca');
  });

  it('não mostra combinação para quem desistiu', () => {
    const game = play(newHand(), fold);

    expect(getCurrentHand(game, game.players[UTG])).toBeNull();
  });
});

describe('simulação', () => {
  const { min, max } = MENU_OPTIONS.opponents;

  it.each([min, 3, max])('com %i adversário(s), nunca cria nem perde fichas', (opponentCount) => {
    const random = createSeededRandom(opponentCount);
    // Aqui o seu lugar também é ocupado por um bot
    const setup = [{ ...pickOpponents(1, random)[0], ...HUMAN_PLAYER }, ...pickOpponents(opponentCount, random)];
    const startNext = (game) => startHand(game, shuffle(createDeck(), random));
    let game = startNext(createGame(setup));
    const initialTotal = totalChips(game);

    for (let step = 0; step < 400 && game.stage !== STAGES.GAME_OVER; step += 1) {
      // Poucas simulações por decisão, para o teste ser rápido
      game = isHandFinished(game) ? startNext(game) : applyAction(game, decideBotAction(game, random, 5));
      expect(totalChips(game)).toBe(initialTotal);
    }
  });
});
