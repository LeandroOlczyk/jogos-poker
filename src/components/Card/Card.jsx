import { isRedSuit } from '../../game/cards';
import { cx } from '../../utils/classNames';
import { getArtUrl } from './cardArt';
import { RANK_PATHS, SUIT_PATHS } from './cardPaths';
import { PIP_LAYOUTS } from './pipLayouts';
import styles from './Card.module.css';

// A carta é um SVG de 200 x 280: tudo é desenhado nessas medidas e acompanha o tamanho da carta
const VIEW_BOX = '0 0 200 280';
const CENTER = { x: 100, y: 140 };
const TURNED = `rotate(180 ${CENTER.x} ${CENTER.y})`; // de cabeça para baixo, como na metade de baixo das cartas
const ACE = 14;

function getVariant(card, faceDown) {
  if (faceDown) return styles.back;
  if (!card) return styles.slot;
  return isRedSuit(card.suit) ? styles.red : styles.black;
}

/** Um naipe ou um valor, centrado em (x, y) e com `size` de altura. */
function Shape({ path, x, y, size, turned = false }) {
  const scale = (turned ? -size : size) / 100;
  return <path d={path} transform={`translate(${x} ${y}) scale(${scale})`} />;
}

/** Valor e naipe no canto, para reconhecer a carta de relance. */
function CornerIndex({ card, turned = false }) {
  return (
    <g transform={turned ? TURNED : undefined}>
      <Shape path={RANK_PATHS[card.rank]} x={21} y={29} size={40} />
      <Shape path={SUIT_PATHS[card.suit]} x={21} y={68} size={26} />
    </g>
  );
}

/** Centro da carta: ilustração (figuras e ás de espadas), um naipe (ases) ou vários (2 a 10). */
function CardCenter({ card }) {
  const artUrl = getArtUrl(card);
  if (artUrl) return <image href={artUrl} x={37} y={37} width={126} height={206} />;

  const suit = SUIT_PATHS[card.suit];
  if (card.rank === ACE) return <Shape path={suit} {...CENTER} size={74} />;
  return PIP_LAYOUTS[card.rank].map(([x, y]) => (
    <Shape key={`${x}-${y}`} path={suit} x={x} y={y} size={45} turned={y > CENTER.y} />
  ));
}

/** Carta pequena: só o valor e o naipe, bem grandes, para continuar legível. */
function CompactFace({ card }) {
  return (
    <>
      <Shape path={RANK_PATHS[card.rank]} x={66} y={80} size={112} />
      <Shape path={SUIT_PATHS[card.suit]} x={126} y={200} size={108} />
    </>
  );
}

/**
 * Carta de baralho.
 * Sem `card` mostra um espaço vazio na mesa; com `faceDown` mostra o verso (mesmo sem `card`, como no baralho).
 * `golden` pinta a frente de dourado (marca as cartas que o jogador recebeu).
 * `compact` é a versão para cartas pequenas, com o valor e o naipe ampliados.
 * O tamanho vem da variável CSS `--card-width`, definida por quem usa o componente.
 */
export function Card({ card, faceDown = false, highlighted = false, golden = false, compact = false }) {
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
        <svg className={styles.face} viewBox={VIEW_BOX} aria-hidden="true">
          {compact ? (
            <CompactFace card={card} />
          ) : (
            <>
              <CornerIndex card={card} />
              <CardCenter card={card} />
              <CornerIndex card={card} turned />
            </>
          )}
        </svg>
      )}
    </div>
  );
}
