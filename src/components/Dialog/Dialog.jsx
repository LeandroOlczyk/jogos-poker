import { useEffect, useId, useRef } from 'react';
import { cx } from '../../utils/classNames';
import styles from './Dialog.module.css';

/**
 * Janela que abre por cima do jogo. Usa o <dialog> do navegador, que já cuida do foco e fecha com Esc.
 * Também fecha num clique fora dela ou em qualquer botão de envio dentro de `footer`.
 * `className` define a largura da janela.
 */
export function Dialog({ title, subtitle, footer, className, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const closeOnBackdrop = (event) => {
    if (event.target === dialog.current) dialog.current.close(); // dispara `onClose`
  };

  return (
    <dialog
      ref={dialog}
      className={cx(styles.dialog, className)}
      onClose={onClose}
      onClick={closeOnBackdrop}
      aria-labelledby={titleId}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </header>
        {children}
        <form method="dialog" className={styles.footer}>
          {footer}
        </form>
      </div>
    </dialog>
  );
}
