/**
 * Junta classes CSS, ignorando valores falsos.
 * Ex.: cx('card', isRed && 'red') → "card red" ou "card"
 */
export const cx = (...classes) => classes.filter(Boolean).join(' ');
