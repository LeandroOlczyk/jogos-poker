import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import styles from './LeaveDialog.module.css';

/** Confirmação antes de abandonar o jogo, para ninguém perdê-lo num clique sem querer. */
export function LeaveDialog({ onClose, onLeave }) {
  return (
    <Dialog
      className={styles.dialog}
      title="Abandonar o jogo?"
      subtitle="O jogo atual será perdido e você volta para o menu principal."
      onClose={onClose}
      footer={
        <>
          <Button variant="danger" onClick={onLeave}>
            Abandonar jogo
          </Button>
          <Button type="submit" variant="gold">
            Continuar jogando
          </Button>
        </>
      }
    />
  );
}
