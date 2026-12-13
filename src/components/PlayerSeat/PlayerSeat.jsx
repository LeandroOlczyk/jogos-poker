import { ACTION_LABELS, isInHand } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { formatMoney } from '../../utils/format';
import { DealtCard } from '../DealtCard/DealtCard';
import styles from './PlayerSeat.module.css';

/** Texto curto sobre a situação do jogador na mão. */
function getStatus(player, isActive) {
  if (player.isOut) return 'Eliminado';
  if (player.folded) return 'Desistiu';
  if (player.bestHand) return player.bestHand.name;
  if (player.allIn) return 'All-in';
  if (isActive) return player.isHuman ? 'Sua vez' : 'Pensando…';
  return ACTION_LABELS[player.lastAction] ?? null;
}

/**
 * Assento de um jogador: cartas, nome, fichas e situação na mão.
 * `roles` são as marcas de blind, ex.: ['SB'].
 * `dealDelays` diz quando cada carta sai do baralho; com `collecting`, elas voltam para ele.
 */
export function PlayerSeat({
  player,
  roles,
  isActive,
  isWinner,
  showCards,
  highlightedCardIds,
  dealDelays,
  collecting,
  compactCards,
}) {
  const status = getStatus(player, isActive);

  return (
    <div
      className={cx(
        styles.seat,
        player.isHuman && styles.human,
        isActive && styles.active,
        isWinner && styles.winner,
        !isInHand(player) && styles.inactive,
      )}
    >
      <div className={styles.cards}>
        {player.cards.map((card, index) => (
          <DealtCard
            key={card.id}
            card={card}
            faceUp={showCards}
            delayMs={dealDelays[index]}
            // Quem desiste joga as cartas fora, como numa mesa real
            collecting={collecting || player.folded}
            highlighted={highlightedCardIds.has(card.id)}
            compact={compactCards}
          />
        ))}
      </div>

      <div className={styles.plate} title={player.style}>
        <span className={styles.avatar}>{player.name[0]}</span>
        <div className={styles.details}>
          <span className={styles.name}>
            {player.name}
            {roles.map((role) => (
              <span key={role} className={styles.role}>
                {role}
              </span>
            ))}
          </span>
          <span className={styles.chips}>{formatMoney(player.chips)}</span>
        </div>
      </div>

      {status && <span className={styles.status}>{status}</span>}
    </div>
  );
}
