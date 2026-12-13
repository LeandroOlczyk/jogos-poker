import { isGameOver } from '../../game/engine';
import { Button } from '../Button/Button';

/** "Próxima mão" durante o jogo, ou "Novo jogo" quando o jogo acabou. */
export function ContinueButton({ game, onContinue }) {
  return (
    <Button variant="gold" onClick={onContinue}>
      {isGameOver(game) ? 'Novo jogo' : 'Próxima mão'}
    </Button>
  );
}
