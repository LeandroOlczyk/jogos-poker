/**
 * Efeitos sonoros das cartas: gravações reais do pacote "Casino Audio" (Kenney.nl, licença CC0),
 * em public/sounds. A Web Audio API deixa agendar cada som no momento exato da animação.
 */

// Cada som tem algumas gravações; uma é sorteada a cada vez para não ficar repetitivo
const SOUND_FILES = {
  slide: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `card-slide-${n}.ogg`), // carta deslizando no feltro
  place: [1, 2, 3, 4].map((n) => `card-place-${n}.ogg`), // carta pousando na mesa
  collect: [1, 2, 3, 4].map((n) => `card-shove-${n}.ogg`), // cartas sendo empurradas/recolhidas
  shuffle: ['card-shuffle.ogg'], // baralho sendo embaralhado
};
const SOUNDS_URL = `${import.meta.env.BASE_URL}sounds/`;
const PITCH_VARIATION = 0.12; // cada carta soa um pouco mais aguda ou mais grave

let context = null;
let recordings = null; // { nome: Promise<AudioBuffer[]> }
let muted = false;

async function loadRecording(file) {
  const response = await fetch(SOUNDS_URL + file);
  return context.decodeAudioData(await response.arrayBuffer());
}

function loadAllRecordings() {
  return Object.fromEntries(
    Object.entries(SOUND_FILES).map(([name, files]) => [
      name,
      // Se o navegador não conseguir carregar, o jogo continua, só que sem som
      Promise.all(files.map(loadRecording)).catch(() => []),
    ]),
  );
}

/** Os navegadores só liberam o som depois de um clique: chame isto num clique do jogador. */
export function enableSound() {
  context ??= new AudioContext();
  context.resume();
  recordings ??= loadAllRecordings();
}

export const isSoundMuted = () => muted;

export function setSoundMuted(value) {
  muted = value;
}

/** Toca um som daqui a `delayMs` milissegundos. Ex.: playSound('slide', 300) */
export async function playSound(name, delayMs = 0) {
  if (muted || !context) return;

  const variations = await recordings[name];
  if (variations.length === 0) return;

  const source = context.createBufferSource();
  source.buffer = variations[Math.floor(Math.random() * variations.length)];
  source.playbackRate.value = 1 + (Math.random() - 0.5) * PITCH_VARIATION;
  source.connect(context.destination);
  source.start(context.currentTime + delayMs / 1000);
}
