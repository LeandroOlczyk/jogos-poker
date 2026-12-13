/**
 * Configurações do jogo.
 * Mude os valores aqui para alterar fichas e blinds sem mexer na lógica.
 * Os adversários ficam em `opponents.json`.
 */
export const GAME_CONFIG = Object.freeze({
  startingChips: 300, // fichas de cada jogador no início do jogo
  smallBlind: 5,
  bigBlind: 10,
});

/** O que o jogador pode escolher no menu inicial. */
export const MENU_OPTIONS = Object.freeze({
  opponents: { min: 1, max: 6, initial: 3 },
  startingChips: { min: 100, max: 1000, step: 50, initial: GAME_CONFIG.startingChips },
});

export const HUMAN_PLAYER = Object.freeze({ name: 'Você', isHuman: true });
