import { useState } from 'react';
import { ACTION_LABELS, ACTIONS } from '../../game/engine';
import { formatMoney } from '../../utils/format';
import { clamp } from '../../utils/math';
import { Button } from '../Button/Button';
import styles from './ActionBar.module.css';

// Quando cada ação é permitida (aparece ao passar o mouse no botão)
const ACTION_RULES = {
  [ACTIONS.FOLD]: 'Desistir da mão: a qualquer momento na sua vez',
  [ACTIONS.CHECK]: 'Passar a vez: somente se ninguém apostou antes',
  [ACTIONS.CALL]: 'Igualar a aposta vigente: quando já existe aposta',
  [ACTIONS.BET]: 'Fazer a primeira aposta: quando a rodada está em check',
  [ACTIONS.RAISE]: 'Aumentar a aposta vigente: quando já existe aposta',
  [ACTIONS.ALL_IN]: 'Apostar todas as fichas: conforme sua pilha permitir',
};

/** Os 6 botões, na ordem da mesa. `hint` é a linha pequena embaixo do nome. */
function getActionButtons(options, amount) {
  return [
    { type: ACTIONS.FOLD, variant: 'danger', enabled: options.canFold, hint: 'Desistir' },
    { type: ACTIONS.CHECK, variant: 'success', enabled: options.canCheck, hint: 'Passar' },
    { type: ACTIONS.CALL, variant: 'success', enabled: options.canCall, hint: formatMoney(options.callAmount) },
    { type: ACTIONS.BET, variant: 'gold', enabled: options.canBet, hint: formatMoney(amount), amount },
    { type: ACTIONS.RAISE, variant: 'gold', enabled: options.canRaise, hint: `para ${formatMoney(amount)}`, amount },
    { type: ACTIONS.ALL_IN, variant: 'allIn', enabled: options.canAllIn, hint: formatMoney(options.allInAmount) },
  ];
}

/** Atalhos de valor. "Pote" segue a regra do pot-size: pagar a aposta e aumentar o pote inteiro. */
function getPresets(options) {
  const potAfterCall = options.pot + options.callAmount;
  return [
    { label: 'Mín', value: options.minAmount },
    { label: '½ Pote', value: options.currentBet + Math.round(potAfterCall / 2) },
    { label: 'Pote', value: options.currentBet + potAfterCall },
  ];
}

function AmountPicker({ options, amount, onChange }) {
  return (
    <div className={styles.amountPicker}>
      {getPresets(options).map(({ label, value }) => (
        <button key={label} type="button" className={styles.preset} onClick={() => onChange(value)}>
          {label}
        </button>
      ))}
      <input
        type="range"
        className={styles.slider}
        min={options.minAmount}
        max={options.maxAmount}
        value={amount}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Valor da aposta"
      />
      <span className={styles.amount}>{formatMoney(amount)}</span>
    </div>
  );
}

/** Ações do jogador humano. `options` vem de `getAvailableActions`. */
export function ActionBar({ options, onAction }) {
  const [selectedAmount, setSelectedAmount] = useState(options.minAmount);
  // Garante um valor válido mesmo se as opções mudarem entre uma rodada e outra
  const amount = clamp(selectedAmount, options.minAmount, options.maxAmount);
  const canChooseAmount = options.canBet || options.canRaise;

  return (
    <div className={styles.bar}>
      <div className={styles.buttons}>
        {getActionButtons(options, amount).map(({ type, variant, enabled, hint, amount: actionAmount }) => (
          <Button
            key={type}
            variant={variant}
            disabled={!enabled}
            title={ACTION_RULES[type]}
            onClick={() => onAction({ type, amount: actionAmount })}
          >
            <span className={styles.label}>{ACTION_LABELS[type]}</span>
            <span className={styles.hint}>{enabled ? hint : '—'}</span>
          </Button>
        ))}
      </div>

      {canChooseAmount && <AmountPicker options={options} amount={amount} onChange={setSelectedAmount} />}
    </div>
  );
}
