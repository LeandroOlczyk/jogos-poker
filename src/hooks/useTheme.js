import { useLayoutEffect, useState } from 'react';
import { DEFAULT_THEME, findTheme } from '../themes/themes';

const STORAGE_KEY = 'poker-theme';

function loadTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return findTheme(saved) ? saved : DEFAULT_THEME;
}

/**
 * Tema visual escolhido pelo jogador, lembrado na próxima visita.
 * O atributo `data-theme` na página liga as variáveis do tema (src/themes/*.css).
 */
export function useTheme() {
  const [themeId, setThemeId] = useState(loadTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = themeId;
    localStorage.setItem(STORAGE_KEY, themeId);
  }, [themeId]);

  return [themeId, setThemeId];
}
