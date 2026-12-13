/**
 * Temas visuais do jogo.
 * As cores, texturas e fichas de cada um ficam em `<id>.css`, sempre com as mesmas variáveis.
 * Para criar um tema: copie um desses arquivos, importe-o em `main.jsx` e adicione uma linha aqui.
 */
export const THEMES = Object.freeze([
  { id: 'casino', name: 'Cassino' },
  { id: 'saloon', name: 'Saloon' },
]);

export const DEFAULT_THEME = THEMES[0].id;

export const findTheme = (id) => THEMES.find((theme) => theme.id === id);

/** O tema seguinte da lista; depois do último, volta para o primeiro. */
export function getNextTheme(id) {
  const index = THEMES.findIndex((theme) => theme.id === id);
  return THEMES[(index + 1) % THEMES.length];
}
