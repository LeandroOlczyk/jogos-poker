import { formatMoney } from '../../utils/format';
import styles from './ChipStack.module.css';

// Valores das fichas, do maior para o menor. A cor de cada um vem do tema (--chip-500, --chip-100...)
const CHIP_VALUES = [500, 100, 25, 5, 1];
const MAX_CHIPS_PER_PILE = 10;

/** Quantas fichas de cada valor formam a quantia, usando as maiores possíveis. Ex.: 135 → 1×100, 1×25, 2×5 */
function countChips(amount) {
  let rest = amount;
  return CHIP_VALUES.map((chip) => {
    const count = Math.floor(rest / chip);
    rest -= count * chip;
    return { chip, count };
  }).filter(({ count }) => count > 0);
}

/** Uma pilha de fichas, uma em cima da outra. */
function ChipPile({ chips }) {
  const visible = chips.slice(0, MAX_CHIPS_PER_PILE);

  return (
    <div className={styles.stack} style={{ '--count': visible.length }}>
      {visible.map((chip, index) => (
        <span key={index} className={styles.chip} style={{ '--index': index, '--chip-color': `var(--chip-${chip})` }} />
      ))}
    </div>
  );
}

/** Pilha de fichas com o valor ao lado. Ex.: aposta de um jogador ou o pote. */
export function ChipStack({ amount, label }) {
  const chips = countChips(amount).flatMap(({ chip, count }) => Array(count).fill(chip));

  return (
    <div className={styles.wrapper}>
      <ChipPile chips={chips} />
      <span className={styles.amount}>
        {label && <span className={styles.label}>{label}</span>}
        {formatMoney(amount)}
      </span>
    </div>
  );
}

/** As fichas que o jogador ainda tem, em pilhas separadas por cor, como numa mesa real. */
export function ChipColumns({ amount }) {
  return (
    <div className={styles.columns} title={`Fichas: ${formatMoney(amount)}`}>
      {countChips(amount).map(({ chip, count }) => (
        <ChipPile key={chip} chips={Array(count).fill(chip)} />
      ))}
    </div>
  );
}
