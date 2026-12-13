// Ícones de linha, desenhados num quadrado de 24 x 24
const PATHS = {
  cards: 'M4 7.5 12.5 5l4 13.5L8 21zM15 4h5v14.5h-2',
  soundOn: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  soundOff: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  theme: 'M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2-1 1.6-2.2-.5-1.4.3-2.6 1.9-2.6H18c1.6 0 2.5-1.2 2.5-3.2 0-5-3.8-9-8.5-9zM7.8 12h.01M10 8h.01M14.6 7.8h.01',
  exit: 'M14 4H6v16h8M10.5 12H21M17.5 8.5 21 12l-3.5 3.5',
};

/** Ícone decorativo, na cor do texto ao redor. `name`: uma das chaves de PATHS. */
export function Icon({ name }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
