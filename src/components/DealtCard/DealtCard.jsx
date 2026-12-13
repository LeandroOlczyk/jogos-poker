import { useState } from 'react';
import { cx } from '../../utils/classNames';
import { Card } from '../Card/Card';
import styles from './DealtCard.module.css';

/**
 * Carta que sai voando do baralho até o seu lugar, depois de `delayMs`.
 * Quem usa define onde fica o baralho com as variáveis CSS --from-x e --from-y.
 * A carta viaja virada para baixo e, se `faceUp`, só mostra a frente depois de pousar.
 * Com `collecting`, ela volta voando para o baralho (fim da mão ou quando o jogador desiste).
 */
export function DealtCard({ card, faceUp, delayMs = 0, collecting = false, highlighted = false, compact = false }) {
  const [landed, setLanded] = useState(false);

  // Só interessa o fim do voo desta carta, não as animações de dentro dela (como a de virar)
  const handleAnimationEnd = (event) => {
    if (event.target === event.currentTarget) setLanded(true);
  };

  return (
    <div
      className={cx(styles.dealt, collecting && styles.collecting)}
      style={{ '--deal-delay': `${delayMs}ms` }}
      onAnimationEnd={handleAnimationEnd}
    >
      <Card card={card} faceDown={!faceUp || !landed} highlighted={highlighted} compact={compact} />
    </div>
  );
}
