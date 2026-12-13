import { useSyncExternalStore } from 'react';

/** Celular (em pé ou deitado) ou tablet em pé. É a mesma condição usada nos @media dos arquivos CSS. */
export const COMPACT_SCREEN = '(max-aspect-ratio: 1/1), (max-height: 500px)';

/** Diz se a tela atende à condição, e atualiza quando isso muda (ex.: ao girar o celular). */
export function useMediaQuery(query) {
  const subscribe = (onChange) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  };
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
