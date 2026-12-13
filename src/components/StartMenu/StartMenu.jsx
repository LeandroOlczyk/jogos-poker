import { useState } from 'react';
import { GAME_CONFIG, MENU_OPTIONS } from '../../game/config';
import { OPPONENT_COUNT } from '../../game/opponents';
import { THEMES } from '../../themes/themes';
import { formatMoney } from '../../utils/format';
import { Brand } from '../Brand/Brand';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { ChipColumns } from '../ChipStack/ChipStack';
import styles from './StartMenu.module.css';

const { opponents: OPPONENTS, startingChips: CHIPS } = MENU_OPTIONS;

// [1, 2, 3, 4, 5, 6]
const OPPONENT_CHOICES = Array.from({ length: OPPONENTS.max - OPPONENTS.min + 1 }, (_, i) => OPPONENTS.min + i);

/** Escolha do tema. Cada opção é uma miniatura da mesa, desenhada com as variáveis do próprio tema (`data-theme`). */
function ThemeField({ value, onChange }) {
  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>Tema</legend>
      <div className={styles.themes}>
        {THEMES.map(({ id, name }) => (
          <label key={id} className={styles.theme} data-theme={id}>
            <input type="radio" name="theme" checked={id === value} onChange={() => onChange(id)} />
            <span className={styles.themePreview}>
              <Card faceDown />
              <Card faceDown />
              <ChipColumns amount={630} />
            </span>
            <span className={styles.themeName}>{name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Escolha da quantidade de adversários: um botão para cada número. */
function OpponentsField({ value, onChange }) {
  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>Número de jogadores</legend>
      <div className={styles.choices}>
        {OPPONENT_CHOICES.map((count) => (
          <label key={count} className={styles.choice}>
            <input type="radio" name="opponents" checked={count === value} onChange={() => onChange(count)} />
            <span>{count}</span>
          </label>
        ))}
      </div>
      <p className={styles.hint}>Adversários na mesa, além de você, sorteados entre {OPPONENT_COUNT}.</p>
    </fieldset>
  );
}

/** Escolha das fichas com que cada jogador começa, mostrando as pilhas que ele vai receber. */
function ChipsField({ value, onChange }) {
  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor="starting-chips">
          Valor do pote
        </label>
        <div className={styles.chipsValue}>
          <ChipColumns amount={value} />
          <output htmlFor="starting-chips">{formatMoney(value)}</output>
        </div>
      </div>
      <input
        id="starting-chips"
        type="range"
        className={styles.slider}
        min={CHIPS.min}
        max={CHIPS.max}
        step={CHIPS.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className={styles.limits}>
        <span>{formatMoney(CHIPS.min)}</span>
        <span>{formatMoney(CHIPS.max)}</span>
      </div>
      <p className={styles.hint}>
        Fichas que cada jogador recebe. Blinds de {formatMoney(GAME_CONFIG.smallBlind)} e{' '}
        {formatMoney(GAME_CONFIG.bigBlind)}.
      </p>
    </div>
  );
}

/** Tela inicial: as configurações da partida, antes de sentar à mesa. */
export function StartMenu({ initialSettings, themeId, onThemeChange, onStart }) {
  const [settings, setSettings] = useState(initialSettings);
  const change = (name) => (value) => setSettings({ ...settings, [name]: value });

  const handleSubmit = (event) => {
    event.preventDefault();
    onStart(settings);
  };

  return (
    <main className={styles.screen}>
      <form className={styles.panel} onSubmit={handleSubmit}>
        <div className={styles.brand}>
          <Brand />
        </div>
        <ThemeField value={themeId} onChange={onThemeChange} />
        <OpponentsField value={settings.opponents} onChange={change('opponents')} />
        <ChipsField value={settings.startingChips} onChange={change('startingChips')} />
        <Button type="submit" variant="gold" className={styles.start}>
          Sentar à mesa
        </Button>
      </form>
    </main>
  );
}
