import { isInHand } from './players';

/**
 * Divide as fichas apostadas em pote principal e potes laterais.
 * Regra: um jogador all-in só ganha, de cada adversário, o mesmo valor que ele apostou.
 *
 * Ex.: A apostou 50 (all-in), B e C apostaram 150 cada.
 *   → pote principal de 150 (A, B e C) + pote lateral de 200 (só B e C)
 */
export function buildPots(players) {
  const contenders = players.filter(isInHand);
  const levels = [...new Set(contenders.map((player) => player.totalBet))].sort((a, b) => a - b);

  return levels.map((level, index) => {
    const previousLevel = levels[index - 1] ?? 0;
    // O último pote também recolhe o que sobrou de quem desistiu depois de apostar mais
    const cap = index === levels.length - 1 ? Infinity : level;
    const amount = players.reduce(
      (sum, player) => sum + Math.max(0, Math.min(player.totalBet, cap) - previousLevel),
      0,
    );
    const eligibleIds = contenders.filter((player) => player.totalBet >= level).map((player) => player.id);

    return { amount, eligibleIds };
  });
}

/**
 * Divide um pote entre os vencedores.
 * Fichas que não dividem por igual vão para os primeiros da lista
 * (quem chama deve ordenar os vencedores a partir da esquerda do dealer).
 */
export function splitPot(amount, winnerIds) {
  const share = Math.floor(amount / winnerIds.length);
  const remainder = amount % winnerIds.length;

  return winnerIds.map((playerId, index) => ({
    playerId,
    amount: share + (index < remainder ? 1 : 0),
  }));
}
