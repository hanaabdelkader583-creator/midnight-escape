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

// One voice note: a filtered oscillator with optional vibrato, panned left/right (pan -1..1)
function voiceNote(f, f2, start, d, type, v, pan, cutoff, vib) {
  if (!AC) return;
  const t = AC.currentTime + start, o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  fl.type = 'lowpass'; fl.frequency.value = cutoff;
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.25); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  let out = g;
  if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  o.connect(fl); fl.connect(g); out.connect(AC.destination);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.5; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d); }
  o.start(t); o.stop(t + d);
}

// The blue ghost SINGS: a slow, eerie lullaby (A minor), soft sine notes with vibrato
function sing(vol, pan) {
  const mel = [[440, 0.7], [523, 0.5], [494, 0.5], [392, 0.9], [440, 0.6], [330, 1.3]];
  let t = 0;
  mel.forEach(([f, d]) => { voiceNote(f, 0, t, d + 0.25, 'sine', 0.16 * vol, pan, 1400, 6); voiceNote(f * 2, 0, t, d + 0.25, 'sine', 0.04 * vol, pan, 2400, 4); t += d; });
}

// The red ghost LAUGHS: short "ha ha ha" bursts that fall in pitch, with a rasp
function laugh(vol, pan) {
  for (let i = 0; i < 5; i++) {
    const f = 520 - i * 45;
    voiceNote(f, f * 0.8, i * 0.2, 0.16, 'sawtooth', 0.12 * vol, pan, 1800, 30);
    voiceNote(f * 1.5, f * 1.2, i * 0.2, 0.12, 'square', 0.03 * vol, pan, 2600, 0);
  }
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
  lose() { tone(220, 1, 'sawtooth', 0.3, 40); },
  voice(kind, vol, pan) { (kind === 'sing' ? sing : laugh)(vol, pan); }       // ghost voices: 'sing' (blue) or 'laugh' (red)
};
