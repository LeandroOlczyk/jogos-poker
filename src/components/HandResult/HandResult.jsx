import { describeWin, getGameOverMessage } from '../../game/engine';
import { Button } from '../Button/Button';
import { ContinueButton } from '../ContinueButton/ContinueButton';
import styles from './HandResult.module.css';

/** Resumo da mão no rodapé, para quando o ranking é fechado com "Ver mesa". */
export function HandResult({ game, onShowRanking, onContinue }) {
  const gameOverMessage = getGameOverMessage(game);

  return (
    <div className={styles.result}>
      <ul className={styles.winners}>
        {game.results.map(({ playerId, amount }) => (
          <li key={playerId}>{describeWin(game.players[playerId], amount)}</li>
        ))}
      </ul>

      {gameOverMessage && <p className={styles.gameOver}>{gameOverMessage}</p>}

      <Button onClick={onShowRanking}>Ver ranking</Button>
      <ContinueButton game={game} onContinue={onContinue} />
    </div>
  );
}
