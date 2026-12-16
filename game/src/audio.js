// Synthesized WebAudio for Lumen Reef — bubble pops, chimes, a soft
// underwater pad. No audio files, no network. Everything is created lazily
// on the first user gesture so browsers never block it, and M mutes all.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

function ensureCtx() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
}
export function isMuted() { return muted; }

// One enveloped oscillator note with an optional pitch glide.
function tone({ freq, end, type = 'sine', dur = 0.25, gain = 0.2, delay = 0 }) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A wet bubble pop: fast upward chirp through a bandpass.
function bubblePop(base = 520, delay = 0, gain = 0.22) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const env = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(base, t0);
  osc.frequency.exponentialRampToValueAtTime(base * 2.6, t0 + 0.09);
  filter.type = 'bandpass';
  filter.frequency.value = base * 2.2;
  filter.Q.value = 2.2;
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
  osc.connect(filter).connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + 0.22);
}

export const sfx = {
  // Found a difference: pop + happy two-note chime, pitch rises with streak.
  found(streak = 0) {
    bubblePop(480 + streak * 60);
    const root = 660 * Math.pow(2, Math.min(streak, 6) / 12);
    tone({ freq: root, type: 'triangle', dur: 0.22, gain: 0.16, delay: 0.05 });
    tone({ freq: root * 1.5, type: 'triangle', dur: 0.3, gain: 0.14, delay: 0.13 });
  },
  // Wrong click: dull thud + a descending blip.
  wrong() {
    tone({ freq: 150, end: 70, type: 'sine', dur: 0.22, gain: 0.3 });
    tone({ freq: 320, end: 190, type: 'square', dur: 0.16, gain: 0.05, delay: 0.02 });
  },
  // Hint: shimmering arpeggio.
  hint() {
    [880, 1174, 1568, 2093].forEach((f, i) =>
      tone({ freq: f, type: 'sine', dur: 0.34, gain: 0.1, delay: i * 0.07 }));
    bubblePop(900, 0.02, 0.1);
  },
  // UI clicks and scene starts.
  click() { bubblePop(700, 0, 0.12); },
  start() {
    [523, 659, 784].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.3, gain: 0.13, delay: i * 0.09 }));
  },
  // Scene complete fanfare.
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.42, gain: 0.16, delay: i * 0.13 }));
    for (let i = 0; i < 6; i++) bubblePop(500 + i * 110, 0.15 + i * 0.09, 0.1);
  },
  // Time out: low descending tones.
  timeout() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.4, gain: 0.16, delay: i * 0.18 }));
  },
  // Final rank flourish.
  triumph() {
    [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.55, gain: 0.15, delay: i * 0.14 }));
    for (let i = 0; i < 10; i++) bubblePop(420 + i * 90, 0.2 + i * 0.08, 0.09);
  },
  tick() { tone({ freq: 1180, type: 'sine', dur: 0.06, gain: 0.05 }); },
};

// Soft looping underwater pad: two detuned sines through a slow filter LFO,
// plus occasional far-off bubble blips. Started once, on first interaction.
export function startAmbient() {
  const ac = ensureCtx();
  if (!ac || ambientNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.035;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 210;
  lfo.connect(lfoGain).connect(filter.frequency);
  const oscs = [130.81, 196.0, 261.63].map((f, i) => {
    const o = ac.createOscillator();
    o.type = i === 2 ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    o.connect(filter);
    o.start();
    return o;
  });
  filter.connect(gain).connect(master);
  lfo.start();
  ambientNodes = { gain, oscs, lfo };
  // Distant bubbles now and then.
  const blip = () => {
    if (!muted) bubblePop(300 + Math.random() * 420, 0, 0.035);
    ambientNodes.timer = setTimeout(blip, 2600 + Math.random() * 5200);
  };
  ambientNodes.timer = setTimeout(blip, 1800);
}
