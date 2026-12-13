import { describeWinners, getGameOverMessage } from '../../game/engine';
import { Button } from '../Button/Button';
import { ContinueButton } from '../ContinueButton/ContinueButton';
import styles from './HandResult.module.css';

/** Resumo da mão no rodapé, para quando o ranking é fechado com "Ver mesa". */
export function HandResult({ game, onShowRanking, onContinue }) {
  const message = getGameOverMessage(game) ?? describeWinners(game).join(' · ');

  return (
    <div className={styles.result}>
      <p className={styles.message}>{message}</p>
      <Button onClick={onShowRanking}>Ver ranking</Button>
      <ContinueButton game={game} onContinue={onContinue} />
    </div>
  );
}
