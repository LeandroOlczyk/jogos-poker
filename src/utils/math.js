/** Limita `value` ao intervalo entre `min` e `max`. */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
