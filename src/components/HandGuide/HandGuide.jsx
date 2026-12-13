import { parseCards } from '../../game/cards';
import { HAND_CATEGORIES } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Dialog } from '../Dialog/Dialog';
import styles from './HandGuide.module.css';

/** Uma combinação com um exemplo. As cartas que não fazem parte dela ficam apagadas. */
function GuideRow({ category, position, isCurrent }) {
  return (
    <li className={cx(styles.row, isCurrent && styles.current)}>
      <span className={styles.position}>{position}º</span>
      <div className={styles.text}>
        <span className={styles.name}>
          {category.name}
          {isCurrent && <span className={styles.badge}>Sua mão agora</span>}
        </span>
        <span className={styles.description}>{category.description}</span>
      </div>
      <div className={styles.cards}>
        {parseCards(category.example).map((card, index) => (
          <div key={card.id} className={cx(index >= category.keyCards && styles.kicker)}>
            <Card card={card} compact />
          </div>
        ))}
      </div>
    </li>
  );
}

/**
 * Consulta das 10 combinações do poker, da mais forte para a mais fraca.
 * `currentRank` marca a combinação que o jogador tem agora (ou `undefined`, se não tiver cartas).
 */
export function HandGuide({ currentRank, onClose }) {
  return (
    <Dialog
      className={styles.dialog}
      title="Combinações, da mais forte para a mais fraca"
      subtitle="Vale a melhor mão de 5 cartas entre as suas 2 e as 5 da mesa. As cartas apagadas só servem de desempate."
      onClose={onClose}
      footer={
        <Button type="submit" variant="gold">
          Voltar ao jogo
        </Button>
      }
    >
      <ol className={styles.list}>
        {HAND_CATEGORIES.map((category, index) => (
          <GuideRow
            key={category.rank}
            category={category}
            position={index + 1}
            isCurrent={category.rank === currentRank}
          />
        ))}
      </ol>
    </Dialog>
  );
}
