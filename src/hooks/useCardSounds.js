import { useEffect, useRef } from 'react';
import { CARD_TIMING, getBoardDelay, getDealDelays, TABLE_PHASE } from '../animation/cardAnimation';
import { playSound } from '../audio/soundEffects';

// Sons das fases entre uma mão e outra
const PHASE_SOUNDS = {
  [TABLE_PHASE.COLLECTING]: 'collect',
  [TABLE_PHASE.SHUFFLING]: 'shuffle',
};

/** Resumo do jogo, para descobrir o que mudou desde a última vez. */
const snapshot = (game) => ({
  handNumber: game.handNumber,
  boardSize: game.board.length,
  foldedCount: game.players.filter((player) => player.folded).length,
});

/** Toca o som de cada movimento de carta, no mesmo ritmo das animações. */
export function useCardSounds(game, phase) {
  const previous = useRef(snapshot(game));

  useEffect(() => {
    if (PHASE_SOUNDS[phase]) playSound(PHASE_SOUNDS[phase]);
  }, [phase]);

  useEffect(() => {
    const before = previous.current;
    const now = snapshot(game);
    previous.current = now;

    if (now.handNumber !== before.handNumber) {
      // Mão nova: uma carta deslizando para cada jogador, na ordem da distribuição
      Object.values(getDealDelays(game))
        .flat()
        .forEach((delay) => playSound('slide', delay));
      return;
    }

    // Cartas novas na mesa: deslizam do baralho e pousam viradas para cima
    for (let slot = before.boardSize; slot < now.boardSize; slot += 1) {
      const delay = getBoardDelay(game, slot);
      playSound('slide', delay);
      playSound('place', delay + CARD_TIMING.flight);
    }

    // Alguém desistiu: as cartas dele voltam para o baralho
    if (now.foldedCount > before.foldedCount) playSound('collect');
  }, [game]);
}
