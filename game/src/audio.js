// Grey Gull Light — synthesized sound: no audio files, everything is WebAudio.
// Wind, gull cries, clicks and a small success chime, all generated at runtime.

let ctx = null;
let enabled = true;
let windNodes = null;

export function setEnabled(v) {
  enabled = v;
  if (!enabled && windNodes) {
    try { windNodes.gain.gain.value = 0; } catch { /* ignore */ }
  } else if (enabled && windNodes) {
    try { windNodes.gain.gain.value = 0.035; } catch { /* ignore */ }
  }
}

export function isEnabled() {
  return enabled;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function startAmbience() {
  const ac = ensureCtx();
  if (!ac || windNodes) return;
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.0;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ac.createGain();
  gain.gain.value = enabled ? 0.035 : 0;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  windNodes = { src, gain };
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ac = ensureCtx();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function clickSound() {
  tone(660, 0.07, 'triangle', 0.08);
}

export function pickupSound() {
  tone(523, 0.12, 'sine', 0.1);
  tone(784, 0.18, 'sine', 0.1, 0.07);
}

export function successSound() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.11, i * 0.09));
}

export function gullSound() {
  tone(1180, 0.09, 'sawtooth', 0.05);
  tone(990, 0.12, 'sawtooth', 0.05, 0.1);
}

export function crankSound() {
  tone(180, 0.1, 'square', 0.06);
  tone(140, 0.12, 'square', 0.06, 0.12);
}
