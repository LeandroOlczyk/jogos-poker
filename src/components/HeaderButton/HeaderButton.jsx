import { cx } from '../../utils/classNames';
import { Icon } from '../Icon/Icon';
import styles from './HeaderButton.module.css';

/**
 * Botão discreto do cabeçalho: um ícone com o texto ao lado. Nas telas pequenas, só o ícone aparece.
 * `danger` destaca uma ação sem volta.
 */
export function HeaderButton({ icon, label, danger = false, ...props }) {
  return (
    <button type="button" className={cx(styles.button, danger && styles.danger)} aria-label={label} {...props}>
      <Icon name={icon} />
      <span className={styles.label}>{label}</span>
    </button>
  );
}
