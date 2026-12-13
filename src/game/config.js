/**
 * Configurações do jogo.
 * Mude os valores aqui para alterar fichas, blinds ou jogadores sem mexer na lógica.
 */
export const GAME_CONFIG = Object.freeze({
  startingChips: 300, // fichas de cada jogador no início do jogo
  smallBlind: 5,
  bigBlind: 10,
});

/** O primeiro da lista senta embaixo na mesa; os outros seguem no sentido horário. */
export const PLAYER_SETUP = Object.freeze([
  { name: 'Você', isHuman: true },
  { name: 'Vinicius', isHuman: false },
  { name: 'Lucas', isHuman: false },
  { name: 'Wilson', isHuman: false },
]);

/** Tempo (em ms) que um bot "pensa" antes de agir. */
export const BOT_THINK_TIME_MS = 900;
