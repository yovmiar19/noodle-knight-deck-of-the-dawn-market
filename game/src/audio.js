// WebAudio synth: pentatonic market-day loop plus card/hit/coin/win sound effects. No audio files.
let ctx = null;
let master = null;
let musicTimer = null;
let step = 0;
export let muted = false;

const SCALE = [262, 294, 330, 392, 440, 524, 587, 659];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startMusic();
}

function tone(freq, dur, type = 'triangle', vol = 0.16, when = 0, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!ctx || muted) return;
    const note = SCALE[MELODY[step % MELODY.length]];
    tone(note, 0.34, 'triangle', 0.055);
    if (step % 4 === 0) tone(note / 2, 0.7, 'sine', 0.07);
    if (step % 8 === 6) tone(SCALE[4] * 2, 0.2, 'sine', 0.03);
    step++;
  }, 335);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export const sfx = {
  card: () => { tone(660, 0.12, 'triangle', 0.12, 0, 990); },
  hit: () => { tone(180, 0.16, 'square', 0.1, 0, 70); tone(920, 0.08, 'triangle', 0.08); },
  bigHit: () => { tone(120, 0.3, 'square', 0.14, 0, 45); tone(60, 0.34, 'sine', 0.18); },
  block: () => { tone(420, 0.14, 'sine', 0.13); tone(630, 0.18, 'sine', 0.1, 0.05); },
  hurt: () => { tone(300, 0.2, 'sawtooth', 0.08, 0, 140); },
  coin: () => { tone(1180, 0.1, 'square', 0.06); tone(1560, 0.16, 'square', 0.06, 0.07); },
  heal: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.24, 'sine', 0.1, i * 0.09)); },
  power: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.08)); },
  turn: () => { tone(440, 0.12, 'triangle', 0.09); tone(587, 0.16, 'triangle', 0.09, 0.09); },
  win: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.36, 'triangle', 0.12, i * 0.13)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, i * 0.2)); },
  select: () => { tone(784, 0.09, 'sine', 0.08); },
};
