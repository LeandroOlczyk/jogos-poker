import { useState } from 'react';
import { ACTION_LABELS, ACTIONS } from '../../game/engine';
import { formatMoney } from '../../utils/format';
import { clamp } from '../../utils/math';
import { Button } from '../Button/Button';
import styles from './ActionBar.module.css';

const AMOUNT_STEP = 5;

// Quando cada ação é permitida (aparece ao passar o mouse no botão)
const ACTION_RULES = {
  [ACTIONS.FOLD]: 'Desistir da mão: a qualquer momento na sua vez',
  [ACTIONS.CHECK]: 'Passar a vez sem apostar: só quando ninguém apostou',
  [ACTIONS.CALL]: 'Igualar a aposta: quando alguém já apostou',
  [ACTIONS.BET]: 'Fazer a primeira aposta: quando ninguém apostou',
  [ACTIONS.RAISE]: 'Aumentar a aposta: quando alguém já apostou',
  [ACTIONS.ALL_IN]: 'Apostar todas as suas fichas',
};

/** Atalhos de valor. "Pote" segue a regra do pot-size: pagar a aposta e aumentar o pote inteiro. */
function getPresets(options) {
  const potAfterCall = options.pot + options.callAmount;
  return [
    { label: 'Mín', value: options.minAmount },
    { label: '½ Pote', value: options.currentBet + Math.round(potAfterCall / 2) },
    { label: 'Pote', value: options.currentBet + potAfterCall },
  ];
}

/** Escolha do valor do Bet ou Raise: atalhos em cima, barra embaixo. */
function AmountPicker({ options, amount, disabled, onChange }) {
  return (
    <div className={styles.amountPicker}>
      <div className={styles.presets}>
        {getPresets(options).map(({ label, value }) => (
          <button key={label} type="button" className={styles.preset} disabled={disabled} onClick={() => onChange(value)}>
            {label}
          </button>
        ))}
      </div>
      <input
        type="range"
        className={styles.slider}
        min={options.minAmount}
        max={Math.max(options.minAmount, options.maxAmount)}
        step={AMOUNT_STEP}
        value={amount}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Valor da aposta"
      />
    </div>
  );
}

/** Um botão de ação. `hint` explica em português, embaixo do nome que se usa no poker. */
function ActionButton({ type, variant, hint, disabled, onClick }) {
  return (
    <Button
      className={styles.action}
      variant={variant}
      disabled={disabled}
      title={ACTION_RULES[type]}
      onClick={() => onClick(type)}
    >
      <span>{ACTION_LABELS[type]}</span>
      <span className={styles.hint}>{hint}</span>
    </Button>
  );
}

/**
 * Ações do jogador humano. `options` vem de `getAvailableActions`.
 *
 * Cada botão tem um lugar fixo, para a mão "decorar" onde clicar. Check e Call dividem o mesmo lugar,
 * e Bet e Raise também, porque nunca valem ao mesmo tempo.
 */
export function ActionBar({ options, onAction }) {
  const [selectedAmount, setSelectedAmount] = useState(options.minAmount);
  // Garante um valor válido mesmo se as opções mudarem entre uma rodada e outra
  const amount = clamp(selectedAmount, options.minAmount, options.maxAmount);
  const canChooseAmount = options.canBet || options.canRaise;
  const isFirstBet = options.currentBet === 0;

  const act = (type) => onAction({ type });
  const actWithAmount = (type) => onAction({ type, amount });

  return (
    <div className={styles.bar}>
      <ActionButton type={ACTIONS.FOLD} variant="danger" hint="Desistir" onClick={act} />

      {options.canCheck ? (
        <ActionButton type={ACTIONS.CHECK} variant="success" hint="Passar a vez" onClick={act} />
      ) : (
        <ActionButton
          type={ACTIONS.CALL}
          variant="success"
          hint={`Pagar ${formatMoney(options.callAmount)}`}
          onClick={act}
        />
      )}

      <div className={styles.betGroup}>
        <AmountPicker options={options} amount={amount} disabled={!canChooseAmount} onChange={setSelectedAmount} />
        <ActionButton
          type={isFirstBet ? ACTIONS.BET : ACTIONS.RAISE}
          variant="gold"
          hint={`${isFirstBet ? 'Apostar' : 'Subir para'} ${formatMoney(amount)}`}
          disabled={!canChooseAmount}
          onClick={actWithAmount}
        />
      </div>

      <ActionButton
        type={ACTIONS.ALL_IN}
        variant="allIn"
        hint={`Tudo: ${formatMoney(options.allInAmount)}`}
        disabled={!options.canAllIn}
        onClick={act}
      />
    </div>
  );
}
