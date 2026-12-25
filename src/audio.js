// All sound is made in code: no audio files. Nothing plays until the player has clicked once.
let ac, master, music, amb, noiseBuf, verb;
export const audio = { on: true, vol: 0.8 };
export function startAudio() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createGain(); master.gain.value = audio.on ? audio.vol : 0;
  const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // A long tunnel echo.
  verb = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate); for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2); }
  verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.32; verb.connect(vg); vg.connect(master);
  music = ac.createGain(); music.gain.value = 0; music.connect(master); music.connect(verb);
  amb = ac.createGain(); amb.gain.value = 0.0; amb.connect(master);
  // The Metro breathing: two low tones and filtered air.
  for (const [f, g] of [[41, 0.16], [61.8, 0.07], [82.6, 0.03]]) { const o = ac.createOscillator(), a = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; a.gain.value = g; l.frequency.value = 0.05 + Math.random() * 0.07; lg.gain.value = g * 0.6; l.connect(lg); lg.connect(a.gain); o.connect(a); a.connect(amb); o.start(); l.start(); }
  const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; const ng = ac.createGain(); ng.gain.value = 0.09; n.connect(f); f.connect(ng); ng.connect(amb); n.start(); setScene(scene);
}
export function setSound(on) { audio.on = on; if (ac) master.gain.setTargetAtTime(on ? audio.vol : 0, ac.currentTime, 0.05); }
export function setScene(tone) {
  scene = tone; if (!ac) return; const t = ac.currentTime, cosy = ['home', 'market', 'title', 'quay', 'forge'].includes(tone);
  amb.gain.setTargetAtTime(cosy ? 0.35 : 1, t, 1.2); music.gain.setTargetAtTime(cosy ? 0.5 : 0, t, 1.5);
}
let scene = 'title', air;
export function wind(v, rain = 0) { // outdoors: a wind that rises and falls, and rain on tin
  if (!ac || (!air && !v)) return; const t = ac.currentTime; if (!air) { air = {}; const mk = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(master); s.start(0, Math.random()); return [b, g]; }; air.w = mk('bandpass', 320, 1.1); air.h = mk('bandpass', 900, 5); air.r = mk('highpass', 2600, 0.4); }
  const k = 0.6 + 0.4 * Math.sin(t * 0.43) * Math.sin(t * 0.17 + 1); air.w[0].frequency.setTargetAtTime(240 + v * 330 * k, t, 0.5); air.w[1].gain.setTargetAtTime(v * 0.22 * k, t, 0.4); air.h[0].frequency.setTargetAtTime(560 + v * 520 * k, t, 0.7); air.h[1].gain.setTargetAtTime(Math.max(0, v - 0.3) * 0.13 * k, t, 0.5); air.r[1].gain.setTargetAtTime(rain * 0.035, t, 0.5);
}
function nz({ t = 0, dur = 0.1, f = 1000, q = 1, type = 'bandpass', g = 0.3, f2, wet = 0, at = 0.002 }) {
  if (!ac) return; const s = ac.createBufferSource(); s.buffer = noiseBuf; const b = ac.createBiquadFilter(), a = ac.createGain(), n = ac.currentTime + t;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, n); if (f2) b.frequency.exponentialRampToValueAtTime(f2, n + dur);
  a.gain.setValueAtTime(0.0001, n); a.gain.linearRampToValueAtTime(g, n + at); a.gain.exponentialRampToValueAtTime(0.0001, n + dur);
  s.connect(b); b.connect(a); a.connect(master); if (wet) { const w = ac.createGain(); w.gain.value = wet; a.connect(w); w.connect(verb); }
  s.start(n, Math.random()); s.stop(n + dur + 0.05);
}
function tn({ t = 0, dur = 0.1, f = 440, f2, type = 'square', g = 0.1, wet = 0, out }) {
  if (!ac) return; const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + dur);
  a.gain.setValueAtTime(g, n); a.gain.exponentialRampToValueAtTime(0.0001, n + dur); o.connect(a); a.connect(out || master); if (wet) { const w = ac.createGain(); w.gain.value = wet; a.connect(w); w.connect(verb); } o.start(n); o.stop(n + dur + 0.05);
}
// A plucked string.
function pluck(freq, t, g = 0.25) {
  const sr = ac.sampleRate, N = Math.round(sr / freq), len = sr * 2.2, b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1; for (let i = 1; i < N; i++) ring[i] = (ring[i] + ring[i - 1]) * 0.5;
  for (let i = 0; i < len; i++) { const k = i % N, v = ring[k]; d[i] = v * Math.exp(-i / (sr * 0.9)); ring[k] = (v + ring[(k + 1) % N]) * 0.4985; }
  const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = b; a.gain.value = g; s.connect(a); a.connect(music); s.start(ac.currentTime + t);
}
const SCALE = [110, 130.8, 146.8, 164.8, 174.6, 220, 261.6, 293.7, 329.6, 349.2, 440], CH = [[0, 3, 6], [2, 5, 7], [1, 5, 8], [3, 5, 8], [4, 6, 9], [0, 5, 8]]; // A minor
let nextBar = 0, bar = 0, nextDrip = 0, gei = 0;
export function tickAudio(dt, rad, now) {
  if (!ac || !audio.on) return;
  if (scene === 'home' || scene === 'title') { nextBar -= dt; if (nextBar <= 0) { const c = CH[(bar * 5 + ((bar / 4) | 0)) % CH.length]; const pat = [[0, 0], [0.42, 1], [0.84, 2], [1.26, 1], [1.68, 2]]; for (const [t, i] of pat) if (i === 0 || Math.random() < 0.82) pluck(SCALE[c[i]], t + Math.random() * 0.02, 0.2 + (i ? 0 : 0.1)); if (Math.random() < 0.4) pluck(SCALE[6 + ((Math.random() * 5) | 0)], 2.1, 0.16); bar++; nextBar = bar % 8 === 0 ? 6.5 : 2.6; } }
  if (scene === 'tunnel' || scene === 'deep') { nextDrip -= dt; if (nextDrip <= 0) { nextDrip = 1.5 + Math.random() * 6; const r = Math.random(); if (r < 0.6) tn({ f: 900 + Math.random() * 900, f2: 500, dur: 0.07, type: 'sine', g: 0.05, wet: 1.6 }); else if (r < 0.85) tn({ f: 90 + Math.random() * 60, f2: 50, dur: 2.2, type: 'sawtooth', g: 0.012, wet: 1.4 }); else nz({ f: 300, f2: 120, dur: 1.4, g: 0.04, q: 3, wet: 1.2, at: 0.4 }); } }
  // By the water: slow waves against the piles, and somebody who only knows half a song.
  if (scene === 'quay') { nextBar -= dt; if (nextBar <= 0) { nextBar = 3.4 + Math.random() * 2; nz({ dur: 1.9, f: 420, f2: 200, g: 0.05, q: 0.7, at: 0.8, wet: 0.5 }); const c = CH[bar++ % CH.length]; if (bar % 5) c.slice().reverse().forEach((i, k) => pluck(SCALE[i] / (k ? 1 : 2), k * 0.7 + Math.random() * 0.04, 0.17)); } }
  if (scene === 'forge') { nextBar -= dt; if (nextBar <= 0) { nextBar = 5 + Math.random() * 6; nz({ dur: 1.6, f: 500, f2: 900, type: 'lowpass', g: 0.07, at: 0.7 }); if (Math.random() < 0.6) for (const f of [55, 82.4]) tn({ dur: 3, f, type: 'sawtooth', g: 0.012, wet: 0.9 }); } }
  if (scene === 'city') { nextDrip -= dt; if (nextDrip <= 0) { nextDrip = 3 + Math.random() * 8; const r = Math.random(); if (r < 0.3) sfx.caw(0.35); else if (r < 0.5) tn({ f: 170 + Math.random() * 60, f2: 120, dur: 1.3, type: 'sawtooth', g: 0.01, wet: 1.3 }); else if (r < 0.7) nz({ f: 1600, f2: 900, dur: 0.5, g: 0.03, q: 2, wet: 0.8, at: 0.1 }); else if (r < 0.82) tn({ f: 250, f2: 330, dur: 1.1, type: 'triangle', g: 0.018, wet: 2 }); } }
  // Geiger counter: random clicks, faster with more radiation.
  if (rad > 0.05) { gei -= dt * (1.2 + rad * rad * 3.4 + rad * 5); while (gei <= 0) { gei += -Math.log(1 - Math.random()); nz({ t: Math.random() * dt, dur: 0.012, f: 3600, q: 0.8, g: 0.26, at: 0.0005 }); tn({ dur: 0.006, f: 2200, g: 0.05 }); } }
}
export const sfx = {
  bark: () => { for (const t of [0, 0.19]) { tn({ t, dur: 0.1, f: 330 + Math.random() * 60, f2: 150, type: 'sawtooth', g: 0.1, wet: 0.5 }); nz({ t, dur: 0.09, f: 900, f2: 400, g: 0.22, q: 1.4, wet: 0.4 }); } },
  caw: (v = 1) => { for (let i = 0; i < (v < 1 ? 2 : 5); i++) { const t = i * 0.24 + Math.random() * 0.05; tn({ t, dur: 0.17, f: 560 + Math.random() * 90, f2: 420, type: 'sawtooth', g: 0.05 * v, wet: 0.9 }); nz({ t, dur: 0.16, f: 1500, f2: 1000, g: 0.12 * v, q: 3, wet: 0.7 }); } if (v >= 1) sfx.leaves(); },
  shriek: () => { tn({ dur: 0.9, f: 2100, f2: 1250, type: 'sawtooth', g: 0.045, wet: 1.7 }); nz({ dur: 0.8, f: 2600, f2: 1500, g: 0.1, q: 5, wet: 1.2 }); },
  gust: () => { nz({ dur: 2.6, f: 260, f2: 900, g: 0.5, q: 0.9, at: 1.1, wet: 0.5 }); nz({ t: 0.6, dur: 1.6, f: 1400, f2: 2200, g: 0.07, q: 3, at: 0.7 }); },
  siren: () => { for (const f of [1, 1.5]) for (const t of [0, 2.4]) { tn({ t, dur: 2.3, f: 190 * f, f2: 430 * f, type: 'sawtooth', g: 0.028, wet: 1.8 }); } },
  cough: () => { for (const t of [0, 0.22]) { nz({ t, dur: 0.13, f: 620, f2: 300, g: 0.32, q: 1.3, wet: 0.2 }); tn({ t, dur: 0.1, f: 170, f2: 110, type: 'sawtooth', g: 0.05 }); } },
  step: w => nz({ dur: 0.05, f: w ? 700 : 260 + Math.random() * 120, q: 0.8, g: w ? 0.09 : 0.055, f2: w ? 300 : 150 }),
  dig: () => { nz({ dur: 0.14, f: 500, f2: 160, g: 0.3, q: 0.7 }); nz({ t: 0.05, dur: 0.1, f: 1500, g: 0.08 }); },
  water: () => { for (let i = 0; i < 5; i++) tn({ t: i * 0.03, dur: 0.08, f: 500 + Math.random() * 700, f2: 300, type: 'sine', g: 0.05 }); nz({ dur: 0.28, f: 1800, g: 0.07, q: 0.6 }); },
  plant: () => { nz({ dur: 0.06, f: 700, g: 0.12 }); tn({ t: 0.05, dur: 0.07, f: 420, f2: 560, type: 'triangle', g: 0.08 }); },
  pop: () => { tn({ dur: 0.07, f: 380, f2: 760, type: 'triangle', g: 0.14 }); nz({ dur: 0.05, f: 900, g: 0.09 }); },
  pick: () => { tn({ dur: 0.05, f: 660, type: 'triangle', g: 0.09 }); tn({ t: 0.05, dur: 0.07, f: 880, type: 'triangle', g: 0.08 }); },
  coin: () => { tn({ dur: 0.05, f: 2100, type: 'triangle', g: 0.07 }); tn({ t: 0.04, dur: 0.12, f: 2900, type: 'triangle', g: 0.05 }); },
  clang: () => { for (const f of [820, 1370, 2210]) tn({ dur: 0.18, f: f * (0.97 + Math.random() * 0.06), type: 'triangle', g: 0.06, wet: 0.5 }); nz({ dur: 0.06, f: 2400, g: 0.16 }); },
  swing: () => nz({ dur: 0.14, f: 600, f2: 1600, g: 0.1, q: 1.5, at: 0.05 }),
  hit: () => { nz({ dur: 0.09, f: 320, f2: 120, g: 0.4, q: 0.7 }); tn({ dur: 0.08, f: 140, f2: 60, type: 'sine', g: 0.3 }); },
  gore: big => { nz({ dur: big ? 0.22 : 0.13, f: 520, f2: 110, g: big ? 0.42 : 0.26, q: 1.6, at: 0.01 }); for (let i = 0; i < (big ? 5 : 2); i++) nz({ t: 0.06 + i * 0.05 + Math.random() * 0.03, dur: 0.04, f: 300 + Math.random() * 500, g: 0.09, q: 3 }); },
  hurt: () => { tn({ dur: 0.16, f: 190, f2: 80, type: 'sawtooth', g: 0.13 }); nz({ dur: 0.1, f: 500, g: 0.18 }); },
  shot: q => { nz({ dur: q ? 0.09 : 0.2, f: q ? 900 : 1500, f2: 200, type: 'lowpass', g: q ? 0.3 : 0.9, q: 0.3, wet: q ? 0.2 : 1.1 }); if (!q) tn({ dur: 0.13, f: 160, f2: 45, type: 'sine', g: 0.55 }); },
  boom: () => { nz({ dur: 0.34, f: 1100, f2: 90, type: 'lowpass', g: 1.1, q: 0.3, wet: 1.3 }); tn({ dur: 0.24, f: 120, f2: 34, type: 'sine', g: 0.7 }); },
  gold: () => { nz({ dur: 0.24, f: 3000, f2: 260, type: 'lowpass', g: 1, q: 0.3, wet: 1.4 }); tn({ dur: 0.4, f: 1760, type: 'triangle', g: 0.06, wet: 0.8 }); tn({ dur: 0.15, f: 180, f2: 45, type: 'sine', g: 0.6 }); },
  dry: () => tn({ dur: 0.03, f: 900, g: 0.05 }),
  reload: () => { nz({ dur: 0.04, f: 2600, g: 0.18 }); nz({ t: 0.18, dur: 0.05, f: 1700, g: 0.2 }); },
  click: () => nz({ dur: 0.02, f: 2800, g: 0.14 }),
  ui: () => tn({ dur: 0.03, f: 520, type: 'triangle', g: 0.06 }),
  no: () => tn({ dur: 0.12, f: 150, f2: 110, g: 0.05 }),
  build: () => { sfx.clang(); nz({ t: 0.12, dur: 0.08, f: 700, g: 0.25 }); },
  level: () => [440, 554, 659, 880].forEach((f, i) => tn({ t: i * 0.1, dur: 0.4, f, type: 'triangle', g: 0.09, wet: 0.5 })),
  quest: () => [329, 440, 494].forEach((f, i) => tn({ t: i * 0.14, dur: 0.5, f, type: 'triangle', g: 0.08, wet: 0.6 })),
  rat: () => tn({ dur: 0.09, f: 1900 + Math.random() * 700, f2: 1200, type: 'sawtooth', g: 0.025, wet: 0.5 }),
  giggle: () => { for (let i = 0; i < 6; i++) tn({ t: i * 0.085 + Math.random() * 0.02, dur: 0.07, f: 1250 - i * 70 + Math.random() * 160, f2: 860 - i * 40, type: 'triangle', g: 0.055, wet: 1.2 }); nz({ t: 0.1, dur: 0.5, f: 3400, g: 0.03, q: 3, wet: 0.8 }); },
  whistle: (v = 1) => { [[0, 1180, 1480, 0.34], [0.42, 1480, 1120, 0.5], [1.05, 1120, 1330, 0.26]].forEach(([t, f, f2, dur]) => { tn({ t, dur, f, f2, type: 'sine', g: 0.07 * v, wet: 1.8 }); nz({ t, dur, f, f2, g: 0.05 * v, q: 14, wet: 1 }); }); },
  song: (v = 1) => { const m = [[0, 440, 0.7], [0.62, 523.3, 0.6], [1.15, 493.9, 0.5], [1.6, 392, 1]]; for (const [t, f, dur] of m) { tn({ t, dur, f, f2: f * 1.012, type: 'sine', g: 0.085 * v, wet: 2 }); tn({ t: t + 0.03, dur, f: f * 1.5, type: 'sine', g: 0.02 * v, wet: 2 }); } },
  ghoul: () => { tn({ dur: 0.5, f: 150 + Math.random() * 50, f2: 260, type: 'sawtooth', g: 0.07, wet: 1 }); tn({ t: 0.35, dur: 0.5, f: 280, f2: 110, type: 'sawtooth', g: 0.06, wet: 1 }); nz({ dur: 0.8, f: 700, f2: 1500, g: 0.12, q: 3, wet: 0.7 }); },
  whisper: () => { for (let i = 0; i < 4; i++) nz({ t: i * 0.13, dur: 0.12, f: 2600 + Math.random() * 1500, g: 0.06, q: 4, wet: 1.3 }); },
  scream: () => { tn({ dur: 0.8, f: 1300, f2: 520, type: 'sawtooth', g: 0.05, wet: 1.4 }); nz({ dur: 0.7, f: 2400, f2: 900, g: 0.22, q: 2, wet: 1 }); },
  growl: () => { for (let i = 0; i < 9; i++) tn({ t: i * 0.045, dur: 0.06, f: 74 + (i % 2) * 14, f2: 58, type: 'sawtooth', g: 0.13, wet: 0.3 }); nz({ dur: 0.45, f: 260, g: 0.2, q: 1.6 }); },
  howl: () => { tn({ dur: 0.5, f: 210, f2: 420, type: 'triangle', g: 0.1, wet: 1.8 }); tn({ t: 0.42, dur: 1.9, f: 430, f2: 250, type: 'triangle', g: 0.13, wet: 2 }); tn({ t: 0.45, dur: 1.8, f: 860, f2: 505, type: 'sine', g: 0.03, wet: 2 }); },
  tok: () => { tn({ dur: 0.06, f: 330, f2: 210, type: 'triangle', g: 0.2, wet: 0.4 }); nz({ dur: 0.04, f: 900, g: 0.16, q: 2 }); },
  leaves: () => { for (let i = 0; i < 7; i++) nz({ t: i * 0.06 + Math.random() * 0.03, dur: 0.09, f: 3000 + Math.random() * 1800, g: 0.07, q: 1.4, wet: 0.7 }); },
  creakwood: () => { for (let i = 0; i < 7; i++) tn({ t: i * 0.07 + Math.random() * 0.02, dur: 0.05, f: 130 + Math.random() * 70, f2: 95, type: 'sawtooth', g: 0.08, wet: 0.8 }); nz({ dur: 0.5, f: 420, f2: 180, g: 0.2, q: 3, wet: 0.6 }); },
  blind: () => { tn({ dur: 0.7, f: 210, f2: 90, type: 'sawtooth', g: 0.09, wet: 1 }); nz({ dur: 0.6, f: 900, f2: 300, g: 0.16, q: 2, wet: 0.8 }); },
  moth: () => { for (let i = 0; i < 5; i++) nz({ t: i * 0.045, dur: 0.03, f: 800, g: 0.05 }); },
  vod: () => { tn({ dur: 1.5, f: 74, f2: 38, type: 'sawtooth', g: 0.3, wet: 1.4 }); nz({ dur: 1.2, f: 240, f2: 90, g: 0.4, q: 1.2, wet: 1 }); },
  splash: () => nz({ dur: 0.45, f: 1200, f2: 300, g: 0.4, q: 0.5, wet: 0.6 }),
  gate: () => { tn({ dur: 1.1, f: 58, f2: 70, type: 'sawtooth', g: 0.12, wet: 0.8 }); for (let i = 0; i < 4; i++) nz({ t: i * 0.26, dur: 0.06, f: 1200, g: 0.2, wet: 0.6 }); },
  hum: s => { for (const f of [388, 391, 583]) tn({ dur: s, f, type: 'sine', g: 0.035, wet: 0.7 }); },
  train: s => { nz({ dur: s, f: 180, f2: 420, type: 'lowpass', g: 0.9, q: 0.6, at: s * 0.4, wet: 0.5 }); tn({ dur: s, f: 46, f2: 40, type: 'sawtooth', g: 0.24 }); for (let i = 0; i < s * 7; i++) nz({ t: 0.7 + i / 7, dur: 0.05, f: 900, g: 0.22 }); },
  horn: () => { for (const f of [233, 277, 349]) tn({ dur: 1.9, f, f2: f * 0.97, type: 'sawtooth', g: 0.05, wet: 1.6 }); },
  chime: () => [659, 523, 587, 392].forEach((f, i) => tn({ t: i * 0.55, dur: 1.6, f, type: 'sine', g: 0.11, wet: 1.6 })),
  bell: () => { for (let i = 0; i < 5; i++) for (const [f, g] of [[587, 0.12], [1180, 0.06], [1760, 0.03]]) tn({ t: i * 0.42, dur: 0.9, f, type: 'triangle', g, wet: 1 }); },
  static: () => { nz({ dur: 1.3, f: 1900, f2: 2600, g: 0.07, q: 0.6, at: 0.1 }); tn({ t: 0.3, dur: 0.5, f: 870, f2: 640, type: 'sine', g: 0.02, wet: 0.8 }); },
  waltz: () => { if (!ac) return; const m = [[329.6, 110], [440, 0], [523.3, 0], [493.9, 164.8], [440, 0], [415.3, 0], [440, 110], [523.3, 0], [659.3, 0], [587.3, 146.8], [523.3, 0], [493.9, 0], [523.3, 130.8], [440, 0], [329.6, 0], [349.2, 146.8], [440, 0], [415.3, 164.8], [440, 110]]; m.forEach(([a, b], i) => { pluck(a, i * 0.34, 0.24); if (b) { pluck(b, i * 0.34, 0.3); } else pluck(a / 2, i * 0.34, 0.08); }); nz({ dur: m.length * 0.34, f: 3200, g: 0.012, q: 0.4 }); },
  pig: () => { for (let i = 0; i < 3; i++) tn({ t: i * 0.13, dur: 0.11, f: 150 + Math.random() * 50, f2: 95, type: 'sawtooth', g: 0.08 }); nz({ dur: 0.3, f: 500, g: 0.07, q: 2 }); },
  pump: () => { nz({ dur: 0.09, f: 420, f2: 260, g: 0.12, q: 1.4 }); tn({ dur: 0.09, f: 210 + Math.random() * 30, f2: 150, type: 'sawtooth', g: 0.018, wet: 0.3 }); },
  clack: k => { for (const t of [0, 0.09]) nz({ t, dur: 0.045, f: 1100, f2: 500, g: 0.06 + 0.12 * k, q: 1.2, wet: 0.5 }); },
  squeal: () => { tn({ dur: 0.55, f: 1450, f2: 1180, type: 'sawtooth', g: 0.022, wet: 0.8 }); nz({ dur: 0.5, f: 2900, g: 0.05, q: 5 }); },
  crash: () => { nz({ dur: 0.4, f: 700, f2: 120, type: 'lowpass', g: 0.8, q: 0.4, wet: 0.7 }); for (let i = 0; i < 4; i++) nz({ t: 0.06 + i * 0.07, dur: 0.06, f: 900 + Math.random() * 900, g: 0.2, wet: 0.4 }); sfx.clang(); },
  creak: () => tn({ dur: 0.2, f: 300 + Math.random() * 80, f2: 240, type: 'sawtooth', g: 0.008, wet: 0.5 }),
  hammer: k => { nz({ dur: 0.16, f: 260, f2: 70, type: 'lowpass', g: 0.7 * k, q: 0.6, wet: 0.7 }); tn({ dur: 0.2, f: 92, f2: 40, type: 'sine', g: 0.5 * k }); for (const f of [610, 1240]) tn({ dur: 0.3, f, type: 'triangle', g: 0.03 * k, wet: 0.8 }); },
  meow: () => tn({ dur: 0.28, f: 620, f2: 440, type: 'triangle', g: 0.07 }),
};
