import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, findTheme, getNextTheme, THEMES } from './themes';

const readCss = (id) => readFileSync(new URL(`./${id}.css`, import.meta.url), 'utf8');

/** Nomes das variáveis que o tema define. Ex.: ['--card-back', '--card-black', ...] */
const getVariables = (id) => [...readCss(id).matchAll(/^ {2}(--[\w-]+):/gm)].map(([, name]) => name).sort();

describe('temas', () => {
  it.each(THEMES)('$name define as mesmas variáveis que o tema padrão', ({ id }) => {
    expect(readCss(id)).toContain(`[data-theme='${id}']`);
    expect(getVariables(id)).toEqual(getVariables(DEFAULT_THEME));
  });

  it('passa por todos os temas e volta para o primeiro', () => {
    const visited = THEMES.reduce((ids) => [...ids, getNextTheme(ids.at(-1)).id], [DEFAULT_THEME]);

    expect(new Set(visited).size).toBe(THEMES.length);
    expect(visited.at(-1)).toBe(DEFAULT_THEME);
  });

  it('não encontra um tema que não existe', () => {
    expect(findTheme('praia')).toBeUndefined();
  });
});
