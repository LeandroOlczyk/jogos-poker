import { useEffect, useEffectEvent } from 'react';
import { getOutcomeDelay, OUTCOME_DURATION_MS } from '../../animation/outcomeAnimation';
import { describeWinners, getHandOutcome, isGameOver, OUTCOMES } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { formatMoney } from '../../utils/format';
import styles from './HandOutcome.module.css';

/** Título e frase de cada resultado. */
function getMessage(game, { type, hand, isSplit }) {
  const gameOver = isGameOver(game);

  if (type === OUTCOMES.WIN) {
    if (gameOver) return { title: 'Você venceu o jogo!', detail: 'Todas as fichas são suas' };
    return {
      title: isSplit ? 'Pote dividido' : 'Você venceu',
      detail: hand ? `com ${hand.name}` : 'Todos os outros desistiram',
    };
  }

  const lossTitle = type === OUTCOMES.FOLD ? 'Você desistiu' : 'Você perdeu';
  return { title: gameOver ? 'Suas fichas acabaram' : lossTitle, detail: describeWinners(game).join(' · ') };
}

/**
 * Aviso curto, sobre a mesa, de como a mão terminou para você.
 * Não cobre as cartas nem bloqueia cliques. Some sozinho e chama `onDone`.
 */
export function HandOutcome({ game, onDone }) {
  const outcome = getHandOutcome(game);
  const { title, detail } = getMessage(game, outcome);
  const delayMs = getOutcomeDelay(game);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    const timer = setTimeout(finish, delayMs + OUTCOME_DURATION_MS);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return (
    <div
      className={cx(styles.notice, outcome.type === OUTCOMES.WIN && styles.win)}
      style={{ '--delay': `${delayMs}ms`, '--duration': `${OUTCOME_DURATION_MS}ms` }}
      role="status"
    >
      <p className={styles.title}>
        {title}
        {outcome.amountWon > 0 && <span className={styles.amount}>+{formatMoney(outcome.amountWon)}</span>}
      </p>
      <p className={styles.detail}>{detail}</p>
    </div>
  );
}
