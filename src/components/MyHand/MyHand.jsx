import { CARD_TIMING, getBoardDelay } from '../../animation/cardAnimation';
import { getCurrentHand, getHandCategory, HAND_CATEGORIES, isHoleCard } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { Card } from '../Card/Card';
import styles from './MyHand.module.css';

const MAX_STRENGTH = HAND_CATEGORIES.length;

/** Barra de força: Carta Alta acende 1 segmento, Royal Flush acende todos. */
function StrengthMeter({ hand }) {
  const strength = hand.rank + 1; // rank vai de 0 (mais fraca) a 9 (mais forte)

  return (
    <div className={styles.strength}>
      <span>Força</span>
      <div className={styles.meter} role="img" aria-label={`Força ${strength} de ${MAX_STRENGTH}`}>
        {HAND_CATEGORIES.map((category, index) => (
          <span key={category.rank} className={cx(styles.segment, index < strength && styles.filled)} />
        ))}
      </div>
      <span>
        {strength}/{MAX_STRENGTH}
      </span>
    </div>
  );
}

/** Espera a última carta aberta na mesa pousar, para o painel não contar a carta antes da hora. */
function getRevealDelay(game) {
  const lastSlot = game.board.length - 1;
  return lastSlot < 0 ? 0 : getBoardDelay(game, lastSlot) + CARD_TIMING.flight;
}

function getEmptyMessage(player) {
  if (player.isOut) return 'Você foi eliminado.';
  if (player.folded) return 'Você desistiu desta mão.';
  return 'Aguardando as cartas…';
}

/**
 * Mostra qual combinação você tem agora, juntando suas cartas com as da mesa.
 * Atualiza sozinho a cada carta aberta, para ajudar quem está aprendendo.
 * Suas cartas ficam douradas, para diferenciar das cartas da mesa.
 * Com `waiting` (cartas sendo recolhidas ou distribuídas), espera as cartas chegarem.
 */
export function MyHand({ game, waiting }) {
  const human = game.players.find((player) => player.isHuman);
  const hand = waiting ? null : getCurrentHand(game, human);

  return (
    <section className={styles.panel}>
      <h2 className={styles.title}>Sua mão</h2>
      {hand ? (
        // key: a cada carta nova na mesa o conteúdo reaparece, depois que ela pousa
        <div
          key={game.board.length}
          className={styles.details}
          style={{ '--reveal-delay': `${getRevealDelay(game)}ms` }}
          aria-live="polite"
        >
          <p className={styles.name}>{hand.name}</p>
          <p className={styles.description}>{getHandCategory(hand.rank).description}</p>
          <div className={styles.cards}>
            {hand.cards.map((card) => (
              <Card key={card.id} card={card} golden={isHoleCard(human, card)} compact />
            ))}
          </div>
          <StrengthMeter hand={hand} />
        </div>
      ) : (
        <p className={styles.empty}>{getEmptyMessage(human)}</p>
      )}
    </section>
  );
}
