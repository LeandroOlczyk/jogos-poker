import { useEffect, useRef } from 'react';
import { CARD_TIMING, getBoardDelay, getDealDelays, TABLE_PHASE } from '../animation/cardAnimation';
import { playSound } from '../audio/soundEffects';

// Sons das fases entre uma mão e outra, com a mesma duração da animação
const PHASE_SOUNDS = {
  [TABLE_PHASE.COLLECTING]: { name: 'collect', durationMs: CARD_TIMING.collect },
  [TABLE_PHASE.SHUFFLING]: { name: 'shuffle', durationMs: CARD_TIMING.shuffle },
};

/** Resumo do jogo, para descobrir o que mudou desde a última vez. */
const snapshot = (game) => ({
  handNumber: game.handNumber,
  boardSize: game.board.length,
  foldedCount: game.players.filter((player) => player.folded).length,
});

/** O som de uma carta voando do baralho até o lugar dela. */
const playFlight = (delayMs) => playSound('slide', { delayMs, durationMs: CARD_TIMING.flight });

/** Toca o som de cada movimento de carta, no mesmo ritmo das animações. */
export function useCardSounds(game, phase) {
  const previous = useRef(snapshot(game));

  useEffect(() => {
    const sound = PHASE_SOUNDS[phase];
    // Ao mudar de fase, o som da fase anterior é interrompido
    return sound && playSound(sound.name, { durationMs: sound.durationMs });
  }, [phase]);

  useEffect(() => {
    const before = previous.current;
    const now = snapshot(game);
    previous.current = now;

    if (now.handNumber !== before.handNumber) {
      // Mão nova: uma carta deslizando para cada jogador, na ordem da distribuição
      Object.values(getDealDelays(game)).flat().forEach(playFlight);
      return;
    }

    // Cartas novas na mesa: deslizam do baralho e pousam viradas para cima
    for (let slot = before.boardSize; slot < now.boardSize; slot += 1) {
      const delayMs = getBoardDelay(game, slot);
      playFlight(delayMs);
      playSound('place', { delayMs: delayMs + CARD_TIMING.flight, durationMs: CARD_TIMING.flip });
    }

    // Alguém desistiu: as cartas dele voltam para o baralho
    if (now.foldedCount > before.foldedCount) playSound('collect', { durationMs: CARD_TIMING.collect });
  }, [game]);
}
