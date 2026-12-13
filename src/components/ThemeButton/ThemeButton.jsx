import { findTheme, getNextTheme } from '../../themes/themes';
import { HeaderButton } from '../HeaderButton/HeaderButton';

/** Troca o tema visual sem sair do jogo. */
export function ThemeButton({ themeId, onChange }) {
  const next = getNextTheme(themeId);

  return (
    <HeaderButton
      icon="theme"
      label={`Tema: ${findTheme(themeId).name}`}
      title={`Mudar para o tema ${next.name}`}
      onClick={() => onChange(next.id)}
    />
  );
}
