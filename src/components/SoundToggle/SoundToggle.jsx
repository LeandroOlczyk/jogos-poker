import { useState } from 'react';
import { enableSound, isSoundMuted, setSoundMuted } from '../../audio/soundEffects';
import styles from './SoundToggle.module.css';

/** Liga e desliga os sons das cartas. */
export function SoundToggle() {
  const [muted, setMuted] = useState(isSoundMuted);

  const toggle = () => {
    enableSound();
    setSoundMuted(!muted);
    setMuted(!muted);
  };

  return (
    <button type="button" className={styles.toggle} onClick={toggle} aria-pressed={!muted}>
      {muted ? '🔇 Som desligado' : '🔊 Som ligado'}
    </button>
  );
}
