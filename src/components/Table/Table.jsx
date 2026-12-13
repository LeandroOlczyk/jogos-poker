import { Fragment } from 'react';
import { CARD_TIMING, getBoardDelay, getDealDelays, TABLE_PHASE } from '../../animation/cardAnimation';
import { getPotTotal } from '../../game/engine';
import { cx } from '../../utils/classNames';
import { Card } from '../Card/Card';
import { ChipColumns, ChipStack } from '../ChipStack/ChipStack';
import { DealtCard } from '../DealtCard/DealtCard';
import { PlayerSeat } from '../PlayerSeat/PlayerSeat';
import { getPathFrom, PERSPECTIVE_RATIO, projectOntoTable, TABLE_TILT_DEG } from './tablePerspective';
import styles from './Table.module.css';

const BOARD_SLOTS = 5;
const DECK_LAYERS = 3; // cartas desenhadas no monte do baralho
// Pontos do tampo, em % (x: largura, y: altura). O centro da mesa é { x: 50, y: 50 }.
const SEAT_RADIUS = { x: 50, y: 50 }; // assentos na borda
const BET_RADIUS = { x: 31, y: 30 }; // fichas apostadas, na frente de cada jogador
const STACK_RADIUS = { x: 38, y: 36 }; // fichas que o jogador ainda tem, perto dele
const STACK_OFFSET = 0.3; // as fichas ficam de um lado do assento...
const DEALER_BUTTON_RADIUS = { x: 36, y: 31 };
const DEALER_BUTTON_OFFSET = -0.4; // ...e o botão do dealer do outro
const POT_POINT = { x: 58, y: 31 };
const DECK_POINT = { x: 37.6, y: 24.8 }; // centro do baralho, acima das cartas da mesa
// Porta-copos de inox na borda de madeira (decoração, como nas mesas reais)
const CUP_HOLDERS = [
  { x: 27, side: 'top' },
  { x: 73, side: 'top' },
  { x: 27, side: 'bottom' },
  { x: 73, side: 'bottom' },
];

/** Ponto ao redor da mesa. O assento 0 fica embaixo e os demais seguem no sentido horário. */
function getPointAround(seat, total, radius) {
  const angle = (seat / total) * 2 * Math.PI;
  return { x: 50 - radius.x * Math.sin(angle), y: 50 + radius.y * Math.cos(angle) };
}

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
 */
export function Table({ game, phase }) {
  const { players, board } = game;
  const pot = getPotTotal(players);
  const winningCardIds = getWinningCardIds(game);
  const dealDelays = getDealDelays(game);
  const seatCount = players.length;
  const isReady = phase === TABLE_PHASE.READY;
  // Recolhidas no fim da mão, as cartas ficam escondidas no baralho até a próxima distribuição
  const cardsCollected = phase === TABLE_PHASE.COLLECTING || phase === TABLE_PHASE.SHUFFLING;

  const sceneStyle = {
    '--tilt': `${TABLE_TILT_DEG}deg`,
    '--perspective': PERSPECTIVE_RATIO,
    '--flight-ms': CARD_TIMING.flight,
    '--collect-ms': CARD_TIMING.collect,
    '--shuffle-ms': CARD_TIMING.shuffle,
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
                    />
                  </div>
                );
              })}
            </div>
            <span className={styles.logo}>Texas Hold&apos;em · No-Limit</span>
          </div>

          {game.dealerIndex >= 0 && (
            <span
              className={styles.dealerButton}
              style={onTabletop(getPointAround(game.dealerIndex + DEALER_BUTTON_OFFSET, seatCount, DEALER_BUTTON_RADIUS))}
              title="Dealer"
            >
              D
            </span>
          )}
        </div>

        {/* Em pé, por cima do tampo: o pote, as fichas e os jogadores */}
        <div className={styles.standing}>
          {pot > 0 && (
            <div className={styles.chips} style={projectOntoTable(POT_POINT)}>
              <ChipStack amount={pot} label="Pote" />
            </div>
          )}

          {players.map((player, index) => {
            const seatPoint = getPointAround(index, seatCount, SEAT_RADIUS);

            return (
              <Fragment key={player.id}>
                {player.chips > 0 && (
                  <div
                    className={styles.chips}
                    style={projectOntoTable(getPointAround(index + STACK_OFFSET, seatCount, STACK_RADIUS))}
                  >
                    <ChipColumns amount={player.chips} />
                  </div>
                )}
                {player.bet > 0 && (
                  <div className={styles.chips} style={projectOntoTable(getPointAround(index, seatCount, BET_RADIUS))}>
                    <ChipStack amount={player.bet} />
                  </div>
                )}
                {/* O caminho até o baralho é usado pelas cartas para "sair" dele e voltar */}
                <div
                  className={styles.seat}
                  style={{ ...projectOntoTable(seatPoint), ...getPathFrom(DECK_POINT, seatPoint) }}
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
