import { useState } from 'react';
import { isSoundMuted, setSoundMuted } from '../../audio/soundEffects';
import { HeaderButton } from '../HeaderButton/HeaderButton';

/** Liga e desliga os sons do jogo. */
export function SoundToggle() {
  const [muted, setMuted] = useState(isSoundMuted);

  const toggle = () => {
    setSoundMuted(!muted);
    setMuted(!muted);
  };

  return (
    <HeaderButton
      icon={muted ? 'soundOff' : 'soundOn'}
      label={muted ? 'Som desligado' : 'Som ligado'}
      onClick={toggle}
    />
  );
}
