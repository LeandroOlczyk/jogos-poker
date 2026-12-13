/**
 * Efeitos sonoros do jogo (gravações livres, licença CC0, em public/sounds).
 *
 * Para o som acompanhar a animação:
 * - o silêncio que existe no começo de cada gravação é pulado;
 * - quem toca o som diz quanto a animação dura, e o som termina junto com ela.
 *
 * O módulo se prepara sozinho ao ser importado (veja o fim do arquivo): ninguém precisa "ligar" o som.
 */

/**
 * `files`: as gravações do som; com mais de uma, sorteamos a cada vez para não ficar repetitivo.
 * `volume`: de 0 a 1, igual para todas as gravações do som (mesmo que uma tenha sido gravada mais baixa).
 */
const SOUNDS = {
  slide: { files: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `card-slide-${n}.ogg`), volume: 0.8 }, // carta deslizando
  place: { files: [1, 2, 3, 4].map((n) => `card-place-${n}.ogg`), volume: 0.8 }, // carta pousando na mesa
  collect: { files: [1, 2, 3, 4].map((n) => `card-shove-${n}.ogg`), volume: 0.8 }, // cartas sendo recolhidas
  shuffle: { files: ['card-shuffle.ogg'], volume: 0.8 }, // baralho sendo embaralhado
};

const SOUNDS_URL = `${import.meta.env.BASE_URL}sounds/`;
const SAMPLE_RATE = 44100;
const AUDIBLE_LEVEL = 0.05; // abaixo de 5% do pico, consideramos silêncio
const PITCH_VARIATION = 0.12; // sons com várias gravações soam um pouco mais agudos ou graves a cada vez
const FADE_SECONDS = 0.06; // o som some suavemente, sem um "clique" no corte

const recordings = {}; // { nome: [{ buffer, start, peak }] }, preenchido por loadSounds
let context = null;
let masterVolume = null;
let muted = false;

/** Carrega uma gravação e descobre onde o som começa de verdade e qual é o ponto mais alto. */
async function loadRecording(file, decoder) {
  const response = await fetch(SOUNDS_URL + file);
  const buffer = await decoder.decodeAudioData(await response.arrayBuffer());
  const samples = buffer.getChannelData(0);
  const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  const firstAudible = samples.findIndex((sample) => Math.abs(sample) >= peak * AUDIBLE_LEVEL);
  return { buffer, peak, start: firstAudible / buffer.sampleRate };
}

/** Carrega todos os sons, para estarem prontos na primeira carta. */
function loadSounds() {
  const decoder = new OfflineAudioContext(1, 1, SAMPLE_RATE); // decodifica sem precisar do clique do jogador

  Object.entries(SOUNDS).forEach(async ([name, { files }]) => {
    try {
      recordings[name] = await Promise.all(files.map((file) => loadRecording(file, decoder)));
    } catch {
      // Se um som não carregar, o jogo continua sem ele
    }
  });
}

/** Liga o áudio na primeira vez e o acorda se o navegador o tiver pausado. */
function wakeUp() {
  if (!context) {
    context = new AudioContext();
    masterVolume = context.createGain();
    masterVolume.connect(context.destination);
    setSoundMuted(muted);
  }
  if (context.state !== 'running') context.resume();
}

export const isSoundMuted = () => muted;

/** Vale na hora, até para os sons que já estão tocando. */
export function setSoundMuted(value) {
  muted = value;
  if (masterVolume) masterVolume.gain.value = muted ? 0 : 1;
}

/**
 * Toca um som daqui a `delayMs` e termina em, no máximo, `durationMs` (a duração da animação).
 * Ex.: playSound('slide', { delayMs: 300, durationMs: 420 })
 * Devolve uma função que interrompe o som.
 */
export function playSound(name, { delayMs = 0, durationMs }) {
  const options = recordings[name];
  if (!context || !options) return () => {};

  const { buffer, peak, start } = options[Math.floor(Math.random() * options.length)];
  const volume = SOUNDS[name].volume / peak;
  const startTime = context.currentTime + delayMs / 1000;
  const endTime = startTime + durationMs / 1000;

  const source = context.createBufferSource();
  source.buffer = buffer;
  if (options.length > 1) source.playbackRate.value = 1 + (Math.random() - 0.5) * PITCH_VARIATION;

  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.setValueAtTime(volume, endTime - FADE_SECONDS);
  gain.gain.linearRampToValueAtTime(0, endTime);

  source.connect(gain).connect(masterVolume);
  source.start(startTime, start);
  source.stop(endTime);
  return () => source.stop();
}

loadSounds();

// Os navegadores só liberam o som depois de um clique ou tecla, e podem pausá-lo depois (ex.: computador
// suspenso). Por isso o áudio é conferido em toda interação, não só na primeira.
// `capture`: roda antes do clique que começa o jogo, para o primeiro som já sair.
['click', 'keydown'].forEach((event) => window.addEventListener(event, wakeUp, { capture: true }));
