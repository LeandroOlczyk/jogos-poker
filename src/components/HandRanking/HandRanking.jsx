import { getGameOverMessage, getHandIfStayed, getHandRanking, HAND_CATEGORIES, isHoleCard } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { formatMoney } from '../../utils/format';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { ContinueButton } from '../ContinueButton/ContinueButton';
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
        className={cx(styles.cards, missedHand && styles.hypothetical)}
        title={missedHand ? 'As cartas que você teria se não tivesse desistido' : undefined}
      >
        {unusedHoleCards.length > 0 && (
          <div className={styles.unused} title="Carta que o jogador recebeu, mas não entrou na melhor mão">
            {unusedHoleCards.map((card) => (
              <Card key={card.id} card={card} golden />
            ))}
          </div>
        )}
        {cards.map((card) => (
          <Card key={card.id} card={card} faceDown={faceDown} golden={isHoleCard(player, card)} />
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

/**
 * Tela de fim de mão: escurece a mesa e abre o ranking.
 * A sequência da animação (escurecer → abrir painel → linhas) está no CSS.
 * `skipIntro` pula a pausa inicial (usado quando o jogador reabre o ranking).
 */
export function HandRanking({ game, skipIntro = false, onClose, onContinue }) {
  const ranking = getHandRanking(game);
  const gameOverMessage = getGameOverMessage(game);

  return (
    <div
      className={cx(styles.overlay, skipIntro && styles.skipIntro)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ranking-title"
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <span className={styles.suits}>♠ ♥ ♦ ♣</span>
          <h2 id="ranking-title" className={styles.title}>
            Ranking da mão #{game.handNumber}
          </h2>
          <p className={styles.legend}>
            <span className={styles.swatch} /> Fundo dourado: as cartas que cada jogador recebeu
          </p>
          {gameOverMessage && <p className={styles.gameOver}>{gameOverMessage}</p>}
        </header>

        <div className={styles.content}>
          <ol className={styles.standings}>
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

        <footer className={styles.footer}>
          <Button onClick={onClose}>Ver mesa</Button>
          <ContinueButton game={game} onContinue={onContinue} />
        </footer>
      </div>
    </div>
  );
}
