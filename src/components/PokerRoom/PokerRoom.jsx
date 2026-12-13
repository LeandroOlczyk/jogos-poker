import { useState } from 'react';
import { TABLE_PHASE } from '../../animation/cardAnimation';
import { getCurrentHand, hasGameStarted, isGameOver, isHandFinished, STAGE_LABELS } from '../../game/engine';
import { useCardSounds } from '../../hooks/useCardSounds';
import { HAND_END_VIEW, usePokerGame } from '../../hooks/usePokerGame';
import { formatMoney } from '../../utils/format';
import { ActionBar } from '../ActionBar/ActionBar';
import { Brand } from '../Brand/Brand';
import { Button } from '../Button/Button';
import { HandGuide } from '../HandGuide/HandGuide';
import { HandOutcome } from '../HandOutcome/HandOutcome';
import { HandRanking } from '../HandRanking/HandRanking';
import { HandResult } from '../HandResult/HandResult';
import { HeaderButton } from '../HeaderButton/HeaderButton';
import { Icon } from '../Icon/Icon';
import { LeaveDialog } from '../LeaveDialog/LeaveDialog';
import { MyHand } from '../MyHand/MyHand';
import { SoundToggle } from '../SoundToggle/SoundToggle';
import { Table } from '../Table/Table';
import { ThemeButton } from '../ThemeButton/ThemeButton';
import styles from './PokerRoom.module.css';

// Janelas que o jogador abre durante o jogo
const DIALOG = Object.freeze({ GUIDE: 'guide', LEAVE: 'leave' });

/** Quem é o dealer e quem decide primeiro. Ex.: "Dealer: Lucas · Camila começa" */
function describeTurnOrder({ players, dealerIndex, currentPlayerIndex }) {
  const firstToAct = players[currentPlayerIndex]; // não existe se todos já estão all-in nos blinds
  return `Dealer: ${players[dealerIndex].name}${firstToAct ? ` · ${firstToAct.name} começa` : ''}`;
}

/** O que escrever nos controles enquanto o jogador não tem nada para fazer (ou `null`). */
function getWaitingMessage({ game, phase, handEndView, currentPlayer, availableActions }) {
  if (phase === TABLE_PHASE.COLLECTING) return 'Recolhendo as cartas…';
  if (phase === TABLE_PHASE.SHUFFLING) return 'Embaralhando…';
  if (phase === TABLE_PHASE.DEALING) return `Distribuindo as cartas… ${describeTurnOrder(game)}`;
  if (handEndView === HAND_END_VIEW.OUTCOME) return 'Fim da mão…';
  if (isHandFinished(game) || availableActions) return null;
  return `${currentPlayer.name} está pensando…`;
}

/** Área de controles: muda conforme o momento do jogo. */
function Controls({ poker, onContinue }) {
  const { game, availableActions, act, setHandEndView } = poker;
  const waitingMessage = getWaitingMessage(poker);

  if (waitingMessage) return <p className={styles.waiting}>{waitingMessage}</p>;
  if (availableActions) return <ActionBar options={availableActions} onAction={act} />;
  return (
    <HandResult game={game} onShowRanking={() => setHandEndView(HAND_END_VIEW.RANKING)} onContinue={onContinue} />
  );
}

/** Marca, informações da mão (só leitura) e os botões que não fazem parte da jogada. */
function Header({ game, themeId, onThemeChange, onLeave }) {
  const { smallBlind, bigBlind } = game.config;
  const info = [
    hasGameStarted(game) && { label: 'Mão', value: game.handNumber },
    hasGameStarted(game) && { label: 'Etapa', value: STAGE_LABELS[game.stage] },
    { label: 'Blinds', value: `${formatMoney(smallBlind)}/${formatMoney(bigBlind)}` },
  ].filter(Boolean);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Brand />
      </div>
      <dl className={styles.info}>
        {info.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.headerButtons}>
        <ThemeButton themeId={themeId} onChange={onThemeChange} />
        <SoundToggle />
        <HeaderButton icon="exit" label="Abandonar jogo" title="Voltar ao menu principal" danger onClick={onLeave} />
      </div>
    </header>
  );
}

/** A sala de jogo: mesa, controles, painel lateral e as janelas que abrem por cima. */
export function PokerRoom({ settings, themeId, onThemeChange, onLeave }) {
  const [openDialog, setOpenDialog] = useState(null);
  const poker = usePokerGame(settings, openDialog !== null); // os bots esperam com uma janela aberta
  const { game, phase, isReady, handEndView, setHandEndView, startNextHand } = poker;
  useCardSounds(game, phase);

  const human = game.players.find((player) => player.isHuman);
  const currentHand = isReady ? getCurrentHand(game, human) : null;
  const handleContinue = isGameOver(game) ? onLeave : startNextHand;
  const closeDialog = () => setOpenDialog(null);

  return (
    <div className={styles.room}>
      <Header
        game={game}
        themeId={themeId}
        onThemeChange={onThemeChange}
        onLeave={() => setOpenDialog(DIALOG.LEAVE)}
      />

      <main className={styles.table}>
        <Table game={game} phase={phase}>
          {handEndView === HAND_END_VIEW.OUTCOME && openDialog === null && (
            <HandOutcome game={game} onDone={() => setHandEndView(HAND_END_VIEW.RANKING)} />
          )}
        </Table>
      </main>

      <section className={styles.controls} aria-label="Suas ações">
        <Controls poker={poker} onContinue={handleContinue} />
      </section>

      <aside className={styles.side}>
        <MyHand game={game} waiting={!isReady} />
        <Button className={styles.guideButton} aria-label="Ver combinações" onClick={() => setOpenDialog(DIALOG.GUIDE)}>
          <Icon name="cards" />
          <span className={styles.guideLabel}>Ver combinações</span>
        </Button>
      </aside>

      {handEndView === HAND_END_VIEW.RANKING && (
        <HandRanking game={game} onClose={() => setHandEndView(HAND_END_VIEW.TABLE)} onContinue={handleContinue} />
      )}
      {openDialog === DIALOG.GUIDE && <HandGuide currentRank={currentHand?.rank} onClose={closeDialog} />}
      {openDialog === DIALOG.LEAVE && <LeaveDialog onClose={closeDialog} onLeave={onLeave} />}
    </div>
  );
}
