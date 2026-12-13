import { getGameOverMessage, getHandIfStayed, getHandRanking, HAND_CATEGORIES, isHoleCard } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { formatMoney } from '../../utils/format';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { ContinueButton } from '../ContinueButton/ContinueButton';
import { Dialog } from '../Dialog/Dialog';
import styles from './HandRanking.module.css';

function getHandLabel({ player, hand }) {
  if (hand) return hand.name;
  return player.folded ? 'Desistiu (fold)' : 'Venceu: todos desistiram';
}

/** Se você desistiu, a mão que teria feito se continuasse até o fim. As cartas dos bots continuam secretas. */
const getMissedHand = (game, player) => (player.isHuman && player.folded ? getHandIfStayed(game, player) : null);

/**
 * Uma linha do ranking: posição, jogador, combinação, cartas e prêmio.
 * As cartas que o jogador recebeu ficam douradas, para lembrar o que ele tinha na mão.
 */
function StandingRow({ entry, index, missedHand }) {
  const { player, position, hand, amountWon } = entry;
  const shownHand = hand ?? missedHand;
  // Quem mostrou: as 5 cartas da melhor mão. Quem não mostrou: as cartas fechadas (exceto as suas).
  const cards = shownHand ? shownHand.cards : player.cards;
  const faceDown = !shownHand && !player.isHuman;
  // Carta recebida que não entrou na melhor mão: aparece separada, à esquerda
  const unusedHoleCards = player.cards.filter((holeCard) => !cards.some((card) => card.id === holeCard.id));

  return (
    <li className={cx(styles.row, amountWon > 0 && styles.winnerRow)} style={{ '--row-index': index }}>
      <span className={cx(styles.position, styles[`place${position}`])}>{position ? `${position}º` : '—'}</span>
      <div className={styles.who}>
        <span className={styles.playerName}>{player.name}</span>
        <span className={styles.handName}>{getHandLabel(entry)}</span>
        {missedHand && (
          <span className={styles.missedHand}>
            Se tivesse continuado: <strong>{missedHand.name}</strong>
          </span>
        )}
      </div>
      <div
        className={cx(styles.cards, faceDown && styles.secret, missedHand && styles.hypothetical)}
        title={missedHand ? 'As cartas que você teria se não tivesse desistido' : undefined}
      >
        {unusedHoleCards.length > 0 && (
          <div className={styles.unused} title="Carta que o jogador recebeu, mas não entrou na melhor mão">
            {unusedHoleCards.map((card) => (
              <Card key={card.id} card={card} golden compact />
            ))}
          </div>
        )}
        {cards.map((card) => (
          <Card key={card.id} card={card} faceDown={faceDown} golden={isHoleCard(player, card)} compact />
        ))}
      </div>
      <span className={styles.prize}>{amountWon > 0 && `+${formatMoney(amountWon)}`}</span>
    </li>
  );
}

/** As 10 combinações do poker, marcando onde ficou a mão de cada jogador. */
function HandLadder({ ranking }) {
  return (
    <ol className={styles.ladder}>
      {HAND_CATEGORIES.map((category, index) => {
        const names = ranking.filter((entry) => entry.hand?.rank === category.rank).map((entry) => entry.player.name);
        return (
          <li
            key={category.rank}
            className={cx(styles.step, names.length > 0 && styles.reached)}
            title={category.description}
          >
            <span className={styles.stepNumber}>{index + 1}</span>
            <span className={styles.stepName}>{category.name}</span>
            <span className={styles.stepPlayers}>{names.join(', ')}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Ranking do fim da mão. As linhas entram uma por uma. */
export function HandRanking({ game, onClose, onContinue }) {
  const ranking = getHandRanking(game);
  const gameOverMessage = getGameOverMessage(game);

  return (
    <Dialog
      className={styles.dialog}
      title={gameOverMessage ?? `Ranking da mão ${game.handNumber}`}
      subtitle={
        <>
          <span className={styles.swatch} /> Fundo dourado: as cartas que cada jogador recebeu
        </>
      }
      onClose={onClose}
      footer={
        <>
          <Button type="submit">Ver mesa</Button>
          <ContinueButton game={game} onContinue={onContinue} autoFocus />
        </>
      }
    >
      <div className={styles.content}>
        <ol className={styles.standings} style={{ '--row-count': ranking.length }}>
          {ranking.map((entry, index) => (
            <StandingRow
              key={entry.player.id}
              entry={entry}
              index={index}
              missedHand={getMissedHand(game, entry.player)}
            />
          ))}
        </ol>
        <HandLadder ranking={ranking} />
      </div>
    </Dialog>
  );
}
