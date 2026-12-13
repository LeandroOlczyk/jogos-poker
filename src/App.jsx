import { useEffect, useState } from 'react';
import { preloadCardArt } from './components/Card/cardArt';
import { PokerRoom } from './components/PokerRoom/PokerRoom';
import { StartMenu } from './components/StartMenu/StartMenu';
import { MENU_OPTIONS } from './game/config';
import { useTheme } from './hooks/useTheme';

const INITIAL_SETTINGS = {
  opponents: MENU_OPTIONS.opponents.initial,
  startingChips: MENU_OPTIONS.startingChips.initial,
};

/** Alterna entre o menu inicial e a sala de jogo. */
export default function App() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [themeId, setThemeId] = useTheme();

  // Deixa as cartas prontas enquanto o jogador está no menu
  useEffect(preloadCardArt, []);

  const startGame = (chosenSettings) => {
    setSettings(chosenSettings);
    setIsPlaying(true);
  };

  const theme = { themeId, onThemeChange: setThemeId };
  if (!isPlaying) return <StartMenu initialSettings={settings} onStart={startGame} {...theme} />;
  return <PokerRoom settings={settings} onLeave={() => setIsPlaying(false)} {...theme} />;
}
