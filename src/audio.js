// audio.js - synthesized sound with the Web Audio API (no audio files needed).
// Owner: Member 3

let AC, noiseBuf;

export function initAudio() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // low ambient drone
    const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 45; f.type = 'lowpass'; f.frequency.value = 120; g.gain.value = 0.05;
    o.connect(f); f.connect(g); g.connect(AC.destination); o.start();
  } catch (_) {}
}

function tone(f, d, type = 'sine', v = 0.2, f2) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
}

function hiss(d, freq, v) {
  if (!AC) return;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.4); g.gain.linearRampToValueAtTime(0.001, t + d);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + d);
}

// Named sound effects used by the rest of the game
export const sfx = {
  pickup() { tone(660, 0.12, 'triangle', 0.25); setTimeout(() => tone(990, 0.2, 'triangle', 0.25), 110); },
  door() { tone(140, 1.1, 'sawtooth', 0.18, 50); hiss(1, 500, 0.2); },
  step() { tone(80, 0.08, 'sine', 0.18, 40); },
  drip() { tone(1400, 0.05, 'sine', 0.07, 700); },
  whisper() { hiss(0.9, 1400, 0.25); },
  heartbeat() { tone(55, 0.14, 'sine', 0.45, 35); setTimeout(() => tone(55, 0.14, 'sine', 0.35, 35), 170); },
  hideIn() { tone(200, 0.1, 'square', 0.08); },
  hideOut() { tone(300, 0.1, 'square', 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.25), i * 150)); },
  lose() { tone(220, 1, 'sawtooth', 0.3, 40); }
};
