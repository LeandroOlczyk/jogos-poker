import { isRedSuit, rankLabel } from '../../game/cards';
import { cx } from '../../utils/classNames';
import { PIP_LAYOUTS } from './pipLayouts';
import styles from './Card.module.css';

const ACE = 14;
// Símbolo no centro das figuras. O "︎" pede a versão em texto (não emoji) do símbolo.
const FACE_EMBLEMS = { 11: '⚜︎', 12: '♛︎', 13: '♚︎' };

function getVariant(card, faceDown) {
  if (faceDown) return styles.back;
  if (!card) return styles.slot;
  return isRedSuit(card.suit) ? styles.red : styles.black;
}

/** Valor e naipe no canto. O canto de baixo fica de cabeça para baixo, como nas cartas reais. */
function Corner({ card, flipped = false }) {
  return (
    <span className={cx(styles.corner, flipped && styles.flipped)}>
      <span>{rankLabel(card.rank)}</span>
      <span className={styles.cornerSuit}>{card.suit}</span>
    </span>
  );
}

/** Metade de uma figura (J, Q, K). As figuras reais são espelhadas: a metade de baixo é invertida. */
function FaceHalf({ card, flipped = false }) {
  return (
    <span className={cx(styles.faceHalf, flipped && styles.flipped)}>
      <span className={styles.emblem}>{FACE_EMBLEMS[card.rank]}</span>
      <span className={styles.faceSuit}>{card.suit}</span>
    </span>
  );
}

/** Centro da carta: um naipe grande (Ás), uma figura (J, Q, K) ou os naipes posicionados (2 a 10). */
function CardCenter({ card }) {
  if (card.rank === ACE) return <span className={styles.ace}>{card.suit}</span>;

  if (FACE_EMBLEMS[card.rank]) {
    return (
      <span className={styles.faceFrame}>
        <FaceHalf card={card} />
        <FaceHalf card={card} flipped />
      </span>
    );
  }

  return (
    <span className={styles.pips}>
      {PIP_LAYOUTS[card.rank].map(([x, y], index) => (
        <span
          key={index}
          className={cx(styles.pip, y > 50 && styles.upsideDown)}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          {card.suit}
        </span>
      ))}
    </span>
  );
}

/**
 * Carta de baralho.
 * Sem `card` mostra um espaço vazio na mesa; com `faceDown` mostra o verso (mesmo sem `card`, como no baralho).
 * `golden` pinta a frente de dourado (marca as cartas que o jogador recebeu).
 * O tamanho vem da variável CSS `--card-width`, definida por quem usa o componente.
 */
export function Card({ card, faceDown = false, highlighted = false, golden = false }) {
  const showFront = card && !faceDown;
  const label = showFront ? card.id : card && 'Carta virada';

  return (
    <div
      className={cx(
        styles.card,
        getVariant(card, faceDown),
        highlighted && styles.highlighted,
        showFront && golden && styles.golden,
      )}
      role={card ? 'img' : undefined}
      aria-label={label || undefined}
    >
      {showFront && (
        <>
          <Corner card={card} />
          <CardCenter card={card} />
          <Corner card={card} flipped />
        </>
      )}
    </div>
  );
}
