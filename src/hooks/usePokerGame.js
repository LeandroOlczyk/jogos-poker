import { useEffect, useReducer, useState } from 'react';
import { CARD_TIMING, getDealDuration, TABLE_PHASE } from '../animation/cardAnimation';
import { enableSound } from '../audio/soundEffects';
import { decideBotAction } from '../game/bot';
import { createShuffledDeck } from '../game/cards';
import { BOT_THINK_TIME_MS } from '../game/config';
import {
  applyAction,
  createGame,
  getAvailableActions,
  hasGameStarted,
  isGameOver,
  isHandFinished,
  startHand,
} from '../game/engine';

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
    case 'NEW_GAME':
      return startHand(createGame(), event.deck);
    default:
      return game;
  }
}

// Como o ranking do fim da mão está sendo mostrado
const RANKING_VIEW = Object.freeze({
  AUTO: 'auto', // abre sozinho, com a animação completa
  CLOSED: 'closed', // fechado com "Ver mesa"
  REOPENED: 'reopened', // aberto de novo com "Ver ranking" (sem a pausa inicial)
});

const hasCardsOnTable = (game) => game.board.length > 0 || game.players.some((player) => player.cards.length > 0);

/**
 * Liga o motor do jogo ao React: faz os bots jogarem sozinhos, controla o ranking do fim da mão
 * e a troca de mão (recolher as cartas → embaralhar → distribuir).
 */
export function usePokerGame() {
  const [game, dispatch] = useReducer(gameReducer, undefined, () => createGame());
  const [phase, setPhase] = useState(TABLE_PHASE.READY);
  const [rankingView, setRankingView] = useState(RANKING_VIEW.AUTO);
  const isReady = phase === TABLE_PHASE.READY;
  const currentPlayer = game.players[game.currentPlayerIndex] ?? null;
  const isBotTurn = isReady && currentPlayer !== null && !currentPlayer.isHuman;

  // Na vez de um bot, ele "pensa" um pouco e depois age
  useEffect(() => {
    if (!isBotTurn) return undefined;

    const timer = setTimeout(() => {
      dispatch({ type: 'ACT', action: decideBotAction(game) });
    }, BOT_THINK_TIME_MS);
    return () => clearTimeout(timer);
  }, [game, isBotTurn]);

  // Troca de mão: cada fase espera a sua animação terminar e passa para a próxima
  useEffect(() => {
    const steps = {
      [TABLE_PHASE.COLLECTING]: { duration: CARD_TIMING.collect, next: () => setPhase(TABLE_PHASE.SHUFFLING) },
      [TABLE_PHASE.SHUFFLING]: {
        duration: CARD_TIMING.shuffle,
        next: () => {
          dispatch({ type: isGameOver(game) ? 'NEW_GAME' : 'NEXT_HAND', deck: createShuffledDeck() });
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

  /** Começa o jogo, a próxima mão ou um jogo novo (se o atual acabou). */
  const continueGame = () => {
    enableSound(); // o clique do jogador libera o som no navegador
    setRankingView(RANKING_VIEW.AUTO);
    setPhase(hasCardsOnTable(game) ? TABLE_PHASE.COLLECTING : TABLE_PHASE.SHUFFLING);
  };

  return {
    game,
    phase,
    isReady,
    currentPlayer,
    // Opções de jogada só existem na vez do jogador humano, com as cartas já distribuídas
    availableActions: isReady && currentPlayer?.isHuman ? getAvailableActions(game) : null,
    act: (action) => dispatch({ type: 'ACT', action }),
    continueGame,
    // O ranking abre sozinho no fim de cada mão
    isRankingOpen: isReady && hasGameStarted(game) && isHandFinished(game) && rankingView !== RANKING_VIEW.CLOSED,
    skipRankingIntro: rankingView === RANKING_VIEW.REOPENED,
    openRanking: () => setRankingView(RANKING_VIEW.REOPENED),
    closeRanking: () => setRankingView(RANKING_VIEW.CLOSED),
  };
}
