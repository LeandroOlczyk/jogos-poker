import { useEffect, useReducer, useState } from 'react';
import { CARD_TIMING, getDealDuration, TABLE_PHASE } from '../animation/cardAnimation';
import { decideBotAction, getThinkTime } from '../game/bot';
import { createShuffledDeck } from '../game/cards';
import { GAME_CONFIG, HUMAN_PLAYER } from '../game/config';
import { applyAction, createGame, getAvailableActions, isHandFinished, startHand } from '../game/engine';
import { pickOpponents } from '../game/opponents';

/**
 * O reducer só repassa os eventos para o motor do jogo.
 * Ele precisa ser puro, então o baralho embaralhado chega pronto no evento.
 */
function gameReducer(game, event) {
  switch (event.type) {
    case 'ACT':
      return applyAction(game, event.action);
    case 'NEXT_HAND':
      return startHand(game, event.deck);
    default:
      return game;
  }
}

/** Monta a mesa com as escolhas do menu. Os adversários e o primeiro dealer são sorteados. */
function createNewGame({ opponents, startingChips }) {
  const players = [HUMAN_PLAYER, ...pickOpponents(opponents)];
  const firstDealer = Math.floor(Math.random() * players.length);
  return createGame(players, { ...GAME_CONFIG, startingChips }, firstDealer);
}

/** O que aparece sobre a mesa no fim da mão. */
export const HAND_END_VIEW = Object.freeze({
  OUTCOME: 'outcome', // animação de vitória ou derrota
  RANKING: 'ranking', // ranking das mãos
  TABLE: 'table', // nada: o jogador clicou em "Ver mesa"
});

/**
 * Liga o motor do jogo ao React: faz os bots jogarem sozinhos, controla o que aparece no fim da mão
 * e a troca de mão (recolher as cartas → embaralhar → distribuir).
 * `settings` são as escolhas do menu; com `isPaused`, os bots esperam.
 */
export function usePokerGame(settings, isPaused) {
  const [game, dispatch] = useReducer(gameReducer, settings, createNewGame);
  const [phase, setPhase] = useState(TABLE_PHASE.SHUFFLING); // a primeira mão começa sozinha
  const [handEndView, setHandEndView] = useState(HAND_END_VIEW.OUTCOME);
  const isReady = phase === TABLE_PHASE.READY;
  const currentPlayer = game.players[game.currentPlayerIndex] ?? null;
  const isBotTurn = isReady && !isPaused && currentPlayer !== null && !currentPlayer.isHuman;

  // Na vez de um bot, ele "pensa" um pouco e depois age
  useEffect(() => {
    if (!isBotTurn) return undefined;

    const timer = setTimeout(() => {
      dispatch({ type: 'ACT', action: decideBotAction(game) });
    }, getThinkTime(game));
    return () => clearTimeout(timer);
  }, [game, isBotTurn]);

  // Troca de mão: cada fase espera a sua animação terminar e passa para a próxima
  useEffect(() => {
    const steps = {
      [TABLE_PHASE.COLLECTING]: { duration: CARD_TIMING.collect, next: () => setPhase(TABLE_PHASE.SHUFFLING) },
      [TABLE_PHASE.SHUFFLING]: {
        duration: CARD_TIMING.shuffle,
        next: () => {
          dispatch({ type: 'NEXT_HAND', deck: createShuffledDeck() });
          setPhase(TABLE_PHASE.DEALING);
        },
      },
      [TABLE_PHASE.DEALING]: { duration: getDealDuration(game), next: () => setPhase(TABLE_PHASE.READY) },
    };
    const step = steps[phase];
    if (!step) return undefined;

    const timer = setTimeout(step.next, step.duration);
    return () => clearTimeout(timer);
  }, [phase, game]);

  const startNextHand = () => {
    setHandEndView(HAND_END_VIEW.OUTCOME);
    setPhase(TABLE_PHASE.COLLECTING);
  };

  return {
    game,
    phase,
    isReady,
    currentPlayer,
    // Opções de jogada só existem na vez do jogador humano, com as cartas já distribuídas
    availableActions: isReady && currentPlayer?.isHuman ? getAvailableActions(game) : null,
    act: (action) => dispatch({ type: 'ACT', action }),
    startNextHand,
    // Só existe com a mão terminada
    handEndView: isReady && isHandFinished(game) ? handEndView : null,
    setHandEndView,
  };
}
