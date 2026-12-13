import styles from './Brand.module.css';

/** Letreiro dourado do jogo. O tamanho acompanha o `font-size` de quem usa. */
export function Brand() {
  return (
    <div className={styles.brand}>
      <span className={styles.suits}>♠ ♥ ♦ ♣</span>
      <h1 className={styles.title}>Texas Hold&apos;em</h1>
    </div>
  );
}
