import { Fragment } from 'react';
import { CARD_TIMING, getBoardDelay, getDealDelays, TABLE_PHASE } from '../../animation/cardAnimation';
import { getPotTotal, hasGameStarted } from '../../game/engine';
import { COMPACT_SCREEN, useMediaQuery } from '../../hooks/useMediaQuery';
import { cx } from '../../utils/classNames';
import { Card } from '../Card/Card';
import { ChipColumns, ChipStack } from '../ChipStack/ChipStack';
import { DealtCard } from '../DealtCard/DealtCard';
import { PlayerSeat } from '../PlayerSeat/PlayerSeat';
import { getTableLayout } from './tableLayout';
import { getPathFrom, PERSPECTIVE_RATIO, projectOntoTable } from './tablePerspective';
import styles from './Table.module.css';

const BOARD_SLOTS = 5;
const DECK_LAYERS = 3; // cartas desenhadas no monte do baralho
// Porta-copos de inox na borda de madeira (decoração, como nas mesas reais)
const CUP_HOLDERS = [
  { x: 27, side: 'top' },
  { x: 73, side: 'top' },
  { x: 27, side: 'bottom' },
  { x: 73, side: 'bottom' },
];

/** Posição de algo deitado no tampo (dentro do plano inclinado). */
const onTabletop = ({ x, y }) => ({ left: `${x}%`, top: `${y}%` });

/** Marcas de blind do jogador (o dealer tem o botão próprio na mesa). */
function getBlindRoles(game, index) {
  return [index === game.smallBlindIndex && 'SB', index === game.bigBlindIndex && 'BB'].filter(Boolean);
}

/** Ids das 5 cartas que formaram a mão vencedora, para destacá-las. */
function getWinningCardIds(game) {
  const winnerIds = new Set(game.results.map((result) => result.playerId));
  return new Set(
    game.players
      .filter((player) => winnerIds.has(player.id))
      .flatMap((player) => player.bestHand?.cards ?? [])
      .map((card) => card.id),
  );
}

/** O baralho deitado na mesa: as cartas saem dele e voltam para ele no fim da mão. */
function Deck({ shuffling }) {
  return (
    <div className={cx(styles.deck, shuffling && styles.shuffling)} title="Baralho">
      {Array.from({ length: DECK_LAYERS }, (_, layer) => (
        <div key={layer} className={styles.deckCard} style={{ '--layer': layer }}>
          <Card faceDown />
        </div>
      ))}
    </div>
  );
}

/**
 * A mesa e tudo o que está sobre ela.
 * `phase` diz o que acontece entre as mãos: recolher, embaralhar ou distribuir as cartas.
 * `children` aparece no feltro, entre as cartas da mesa e o seu assento (ex.: o aviso de fim da mão).
 */
export function Table({ game, phase, children }) {
  const { players, board } = game;
  const pot = getPotTotal(players);
  const winningCardIds = getWinningCardIds(game);
  const dealDelays = getDealDelays(game);
  const isCompact = useMediaQuery(COMPACT_SCREEN);
  const layout = getTableLayout(players.length, isCompact);
  const isReady = phase === TABLE_PHASE.READY;
  // Recolhidas no fim da mão, as cartas ficam escondidas no baralho até a próxima distribuição
  const cardsCollected = phase === TABLE_PHASE.COLLECTING || phase === TABLE_PHASE.SHUFFLING;

  const sceneStyle = {
    '--tilt': `${layout.tilt}deg`,
    '--perspective': PERSPECTIVE_RATIO,
    '--flight-ms': CARD_TIMING.flight,
    '--collect-ms': CARD_TIMING.collect,
    '--shuffle-ms': CARD_TIMING.shuffle,
    '--flip-ms': CARD_TIMING.flip,
    '--deck-slot': layout.deckSlot,
  };

  return (
    <section className={styles.stage}>
      <div className={styles.scene} style={sceneStyle}>
        {/* Tampo inclinado: tudo o que fica deitado na mesa */}
        <div className={styles.tabletop}>
          <div className={styles.rail} />
          <div className={styles.racetrack} />
          {CUP_HOLDERS.map(({ x, side }) => (
            <span key={`${side}-${x}`} className={cx(styles.cupHolder, styles[side])} style={{ left: `${x}%` }} />
          ))}

          <div className={styles.felt}>
            <div className={styles.board}>
              <Deck shuffling={phase === TABLE_PHASE.SHUFFLING} />
              {Array.from({ length: BOARD_SLOTS }, (_, slot) => {
                const card = board[slot];
                if (!card) return <Card key={`empty-${slot}`} />;

                return (
                  <div key={`${game.handNumber}-${card.id}`} className={styles.boardCard} style={{ '--slot': slot }}>
                    <DealtCard
                      card={card}
                      faceUp
                      delayMs={getBoardDelay(game, slot)}
                      collecting={cardsCollected}
                      highlighted={winningCardIds.has(card.id)}
                      compact={isCompact}
                    />
                  </div>
                );
              })}
            </div>
            <span className={styles.logo}>Texas Hold&apos;em · No-Limit</span>
          </div>

          {hasGameStarted(game) && (
            <span
              className={styles.dealerButton}
              style={onTabletop(layout.seats[game.dealerIndex].dealerButton)}
              title="Dealer: passa para o próximo jogador a cada mão. Quem está à esquerda dele começa as apostas depois do flop."
            >
              D
            </span>
          )}
        </div>

        {/* Em pé, por cima do tampo: o pote, as fichas e os jogadores */}
        <div className={styles.standing}>
          {pot > 0 && (
            <div className={styles.chips} style={projectOntoTable(layout.pot, layout.tilt)}>
              <ChipStack amount={pot} label="Pote" />
            </div>
          )}
          <div className={styles.notice} style={projectOntoTable(layout.notice, layout.tilt)}>
            {children}
          </div>

          {players.map((player, index) => {
            const points = layout.seats[index];

            return (
              <Fragment key={player.id}>
                {points.stack && player.chips > 0 && (
                  <div className={styles.chips} style={projectOntoTable(points.stack, layout.tilt)}>
                    <ChipColumns amount={player.chips} />
                  </div>
                )}
                {player.bet > 0 && (
                  <div className={styles.chips} style={projectOntoTable(points.bet, layout.tilt)}>
                    <ChipStack amount={player.bet} />
                  </div>
                )}
                {/* O caminho até o baralho é usado pelas cartas para "sair" dele e voltar */}
                <div
                  className={styles.seat}
                  style={{
                    ...projectOntoTable(points.seat, layout.tilt),
                    ...getPathFrom(layout.deck, points.seat, layout.tilt),
                  }}
                >
                  {/* key: a cada mão o assento recomeça, e as cartas novas chegam voando */}
                  <PlayerSeat
                    key={game.handNumber}
                    player={player}
                    roles={getBlindRoles(game, index)}
                    isActive={isReady && index === game.currentPlayerIndex}
                    isWinner={game.results.some((result) => result.playerId === player.id)}
                    showCards={player.isHuman || player.bestHand !== null}
                    highlightedCardIds={winningCardIds}
                    dealDelays={dealDelays[player.id] ?? []}
                    collecting={cardsCollected}
                    compactCards={isCompact}
                  />
                </div>
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
