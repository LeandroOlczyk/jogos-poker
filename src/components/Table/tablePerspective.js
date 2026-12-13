/**
 * A mesa é desenhada inclinada, como vista por quem está sentado nela.
 *
 * O que fica deitado na mesa (feltro, cartas comunitárias, botão do dealer) vai
 * dentro do tampo inclinado pelo CSS. O que fica "em pé" (jogadores e fichas) é
 * desenhado reto, por cima, e esta função calcula onde cada ponto do tampo
 * aparece na tela, para colocá-los no lugar certo.
 * Com `tiltDeg` 0 (telas pequenas) a mesa é vista de cima, e os pontos ficam onde estão.
 */
export const PERSPECTIVE_RATIO = 1.8; // distância do observador, em larguras da mesa
const TABLE_ASPECT = 0.5; // altura / largura do tampo (2:1)

/** Onde um ponto do tampo ({ x, y } em %, centro = 50) aparece na tela, em % da cena, e o quanto ele cresce. */
function project({ x, y }, tiltDeg) {
  const tilt = (tiltDeg * Math.PI) / 180;
  // Coordenadas a partir do centro do tampo, medidas em larguras da mesa
  const horizontal = x / 100 - 0.5;
  const vertical = (y / 100 - 0.5) * TABLE_ASPECT;

  // Com a inclinação, a parte de cima da mesa se afasta e a de baixo se aproxima
  const depth = vertical * Math.sin(tilt);
  const scale = PERSPECTIVE_RATIO / (PERSPECTIVE_RATIO - depth);

  return {
    x: 50 + horizontal * scale * 100,
    y: 50 + ((vertical * Math.cos(tilt) * scale) / TABLE_ASPECT) * 100,
    scale,
  };
}

/**
 * Estilo para posicionar algo "em pé" sobre um ponto do tampo:
 * `left`, `top` e `--depth-scale` (maior quando está mais perto).
 */
export function projectOntoTable(point, tiltDeg) {
  const { x, y, scale } = project(point, tiltDeg);
  return { left: `${x}%`, top: `${y}%`, '--depth-scale': scale.toFixed(3) };
}

/**
 * Caminho de `from` até `to` (pontos do tampo), nas variáveis --from-x e --from-y,
 * para algo em pé em `to` partir de `from` numa animação. Ex.: carta saindo do baralho.
 * Medido na largura (--tw) e na altura (--th) da mesa.
 */
export function getPathFrom(from, to, tiltDeg) {
  const start = project(from, tiltDeg);
  const end = project(to, tiltDeg);
  const toPixels = (percent, size) => `calc(var(${size}) * ${(percent / 100).toFixed(4)} / var(--depth-scale))`;

  return {
    '--from-x': toPixels(start.x - end.x, '--tw'),
    '--from-y': toPixels(start.y - end.y, '--th'),
  };
}
