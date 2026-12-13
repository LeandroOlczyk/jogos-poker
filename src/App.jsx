import { TABLE_PHASE } from './animation/cardAnimation';
import { ActionBar } from './components/ActionBar/ActionBar';
import { Button } from './components/Button/Button';
import { HandRanking } from './components/HandRanking/HandRanking';
import { HandResult } from './components/HandResult/HandResult';
import { MyHand } from './components/MyHand/MyHand';
import { SoundToggle } from './components/SoundToggle/SoundToggle';
import { Table } from './components/Table/Table';
import { hasGameStarted, isHandFinished, STAGE_LABELS } from './game/engine';
import { useCardSounds } from './hooks/useCardSounds';
import { usePokerGame } from './hooks/usePokerGame';
import { formatMoney } from './utils/format';
import styles from './App.module.css';

// O que aparece nos controles enquanto a mesa troca de mão
const PHASE_MESSAGES = {
  [TABLE_PHASE.COLLECTING]: 'Recolhendo as cartas…',
  [TABLE_PHASE.SHUFFLING]: 'Embaralhando…',
  [TABLE_PHASE.DEALING]: 'Distribuindo as cartas…',
};

/** Área de controles: muda conforme o momento do jogo. */
function Controls({ game, phase, currentPlayer, availableActions, act, continueGame, openRanking }) {
  if (PHASE_MESSAGES[phase]) return <p className={styles.waiting}>{PHASE_MESSAGES[phase]}</p>;
  if (!hasGameStarted(game)) {
    return (
      <div className={styles.start}>
        <span>Bem-vindo! Cada jogador começa com {formatMoney(game.config.startingChips)}.</span>
        <Button variant="gold" onClick={continueGame}>
          Sentar à mesa
        </Button>
      </div>
    );
  }
  if (isHandFinished(game)) return <HandResult game={game} onShowRanking={openRanking} onContinue={continueGame} />;
  if (availableActions) return <ActionBar options={availableActions} onAction={act} />;
  return <p className={styles.waiting}>{currentPlayer.name} está pensando…</p>;
}

export default function App() {
  const poker = usePokerGame();
  const { game, phase } = poker;
  useCardSounds(game, phase);
  const blinds = `${formatMoney(game.config.smallBlind)}/${formatMoney(game.config.bigBlind)}`;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.suits}>♠ ♥ ♦ ♣</span>
          <h1 className={styles.title}>Texas Hold&apos;em</h1>
        </div>
        <div className={styles.headerRight}>
          <ul className={styles.info}>
            {hasGameStarted(game) && (
              <>
                <li>Mão #{game.handNumber}</li>
                <li>{STAGE_LABELS[game.stage]}</li>
              </>
            )}
            <li>Blinds {blinds}</li>
          </ul>
          <SoundToggle />
        </div>
      </header>

      <main className={styles.main}>
        <Table game={game} phase={phase} />
        <aside className={styles.side}>
          <MyHand game={game} waiting={!poker.isReady} />
        </aside>
      </main>

      <footer className={styles.controls}>
        <Controls {...poker} />
      </footer>

      {poker.isRankingOpen && (
        <HandRanking
          game={game}
          skipIntro={poker.skipRankingIntro}
          onClose={poker.closeRanking}
          onContinue={poker.continueGame}
        />
      )}
    </div>
  );
}
