import { cx } from '../../utils/classNames';
import styles from './Button.module.css';

/** Botão padrão do jogo. `variant`: 'default' | 'gold' | 'success' | 'danger' | 'allIn' */
export function Button({ variant = 'default', className, ...props }) {
  return <button type="button" className={cx(styles.button, styles[variant], className)} {...props} />;
}
