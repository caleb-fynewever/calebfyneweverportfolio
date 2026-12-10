// Procedural Web Audio API sound effects—zero external assets, safe in headless/test environments.
let ctx = null;
let muted = (() => {
  try { return localStorage.getItem('cf-games-muted') === '1'; } catch { return false; }
})();

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = Boolean(next);
  try { localStorage.setItem('cf-games-muted', muted ? '1' : '0'); } catch { /* Optional storage */ }
  return muted;
}

function getContext() {
  if (muted || typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, duration = 0.08, type = 'triangle', volume = 0.08, delay = 0, endFreq = null) {
  const audio = getContext();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export const sfx = {
  click: () => tone(420, 0.045, 'triangle', 0.055, 0, 260),
  switchFlip: () => tone(520, 0.06, 'square', 0.035, 0, 720),
  ricochet: () => tone(680, 0.09, 'sine', 0.07, 0, 380),
  ping: () => tone(740, 0.18, 'sine', 0.07, 0, 520),
  boost: () => tone(320, 0.18, 'sawtooth', 0.045, 0, 820),
  chime: (step = 0) => tone(PENTATONIC[Math.abs(step) % PENTATONIC.length], 0.14, 'sine', 0.08),
  error: () => {
    tone(190, 0.12, 'sawtooth', 0.05, 0, 140);
    tone(145, 0.14, 'sawtooth', 0.05, 0.08, 110);
  },
  win: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.19, 'triangle', 0.08, i * 0.07));
  },
};
