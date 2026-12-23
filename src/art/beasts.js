// What people only whisper about. Drawn like the other creatures: four frames, facing right.
import { S, B, R, G, C, E, K, A, X, U, INK } from '../palette.js';
import { sprite } from './kit.js';

const BARK = ['#0f1210', '#1d211b', '#30342a', '#474a39', '#63634a', '#85805f'];
const HAIR = ['#0c1114', '#182226', '#26373a', '#3a5250', '#587470'];
const SKINW = ['#1b2b2f', '#35504f', '#5b7c76', '#8eaaa0', '#c3d3c5', '#e4ecdc']; // drowned
const WOLF = ['#0f0e10', '#1e1c1f', '#322f32', '#4a4648', '#6b6562', '#918981'];

// Kikimora: thin as a broom, hen's feet, and always something in her hands.
const kik = (f, mode) => sprite(28, 34, g => {
  const s = [0, 2, 0, -2][f], y = Math.abs(s) >> 1, d = mode === 'run' ? 2 : 0;
  for (const [x, k] of [[11, s], [16, -s]]) { g.l(x, 22 + y, x + k, 30, '#6b5230'); g.l(x + k - 2, 31, x + k + 3, 31, '#8a6a3c'); g.p(x + k + 3, 30, '#8a6a3c'); g.p(x + k - 2, 32, '#4a371f'); }
  for (let i = 0; i < 9; i++) { const w = 3 + i * 0.55; g.r(Math.round(14 - w + d * (1 - i / 9)), 14 + i + y, Math.round(w * 2), 1, i % 3 === 2 ? B[1] : B[2]); } for (let i = 0; i < 6; i++) g.r(8 + i * 2 + (i & 1), 22 + y, 1, 2 + (i * 5) % 3, B[2]); g.r(11, 17 + y, 3, 3, U[1]); g.r(16, 19 + y, 3, 2, E[1]);
  g.ball(15 + d, 9 + y, 4.4, 4.8, ['#2f2b22', '#565039', '#827a5b', '#a69c78']); g.r(18 + d, 9 + y, 4, 2, '#8f8768'); g.l(21 + d, 10 + y, 24 + d, 12 + y, '#7a7258'); g.r(15 + d, 7 + y, 5, 3, INK); g.r(17 + d, 8 + y, 2, 1, E[3]); g.r(16 + d, 12 + y, 6, 2, E[0]); for (let i = 0; i < 3; i++) g.p(16 + i * 2 + d, 12 + y, A[1]);
  g.r(10 + d, 4 + y, 9, 3, E[1]); g.r(10 + d, 4 + y, 9, 1, E[2]); g.r(9 + d, 6 + y, 3, 5, E[1]); for (const [a, b] of [[8, 11], [9, 13], [7, 15]]) g.l(10 + d, 8 + y, a - (s >> 1), b + y, A[0]);
  if (mode === 'shy') { g.l(12, 15 + y, 19, 8 + y, '#aaa07c'); g.r(17, 6 + y, 4, 4, '#cfc59c'); g.l(14, 16 + y, 21, 9 + y, '#7a7258'); }
  else if (mode === 'run') { g.l(12, 15 + y, 20, 17 + y, '#aaa07c'); g.ball(21, 18 + y, 4, 3.6, [B[2], B[4], B[5]]); g.r(20, 14 + y, 2, 2, B[5]); g.l(12, 16 + y, 19, 20 + y, '#7a7258'); }
  else { g.l(12, 15 + y, 20, 14 + y - (s >> 1), '#aaa07c'); g.l(20, 14 + y - (s >> 1), 23, 16 + y, '#cfc59c'); g.l(12, 17 + y, 19, 19 + y + (s >> 1), '#7a7258'); g.p(23, 17 + y, A[2]); g.p(22, 13 + y, A[2]); }
});

// Rusalka: only what is above the water.
const rus = (f, mode) => sprite(38, 40, g => {
  const s = [0, 1, 0, -1][f], y = mode === 'rise' ? 12 : 0, sc = mode === 'attack';
  g.ball(19, 14 + y, 8.5, 9, HAIR, -0.05); for (let i = 0; i < 11; i++) { const x = 9 + i * 2, len = 14 + ((i * 7) % 9); if (i > 3 && i < 7) continue; g.l(x, 12 + y, x + (i - 5) * 0.55 + s * 0.8, 12 + len + y, HAIR[1 + (i % 3)]); g.l(x + 1, 13 + y, x + 1 + (i - 5) * 0.6 + s, 10 + len + y, HAIR[2 + (i % 2)]); }
  g.r(14, 22 + y, 11, 14, SKINW[3]); g.r(14, 22 + y, 2, 14, SKINW[2]); g.r(23, 22 + y, 2, 14, SKINW[2]); g.r(13, 24 + y, 13, 12, '#7d8a80'); g.r(13, 24 + y, 13, 1, '#a9b5a6'); for (const [a, b] of [[14, 26], [17, 28], [20, 25], [23, 29]]) g.l(a, b + y, a - 1, 35 + y, '#55645f'); g.r(18, 25 + y, 3, 3, SKINW[2]); g.r(13, 33 + y, 13, 3, '#41524f'); g.r(17, 20 + y, 5, 4, SKINW[3]);
  g.ball(19.5, 14 + y, 5, 6, SKINW, 0.12); g.r(16, 13 + y, 3, 2, INK); g.r(21, 13 + y, 3, 2, INK); g.p(17, 13 + y, C[5]); g.p(22, 13 + y, C[5]);
  if (sc) { g.r(17, 16 + y, 5, 5, E[0]); g.r(18, 16 + y, 3, 1, A[2]); } else { g.r(18, 17 + y, 4, f & 1 ? 2 : 1, E[1]); }
  for (let i = 0; i < 4; i++) g.p(13 + i * 4, 8 + y - (i & 1), i & 1 ? '#c9d2a0' : G[4]); g.r(12, 9 + y, 15, 1, G[2]);
  const arm = sc ? [[13, 25, 5, 16], [25, 25, 33, 16]] : [[13, 25, 8, 31 + s], [25, 25, 30, 20 - s]]; for (const [a, b, c, d] of arm) { g.l(a, b + y, c, d + y, SKINW[3]); g.l(a, b + 1 + y, c, d + 1 + y, SKINW[2]); g.r(c - 1, d - 2 + y, 3, 3, SKINW[4]); } if (!sc) { g.r(29, 15 - s + y, 6, 2, A[2]); for (let i = 0; i < 5; i++) g.p(29 + i, 17 - s + y, i & 1 ? A[2] : A[1]); }
  if (y) g.clr(0, 36, 38, 4);
});

// Leshy: a tree that is not a tree. In the light it is only a tree.
const lesh = (f, mode) => sprite(54, 76, g => {
  const still = mode === 'still', s = still ? 0 : [0, 1, 0, -1][f], up = mode === 'attack';
  for (const [x, k] of [[20, s * 2], [31, -s * 2]]) { g.r(x + (k > 0 ? 1 : 0), 56, 7, 17, BARK[2]); g.r(x + (k > 0 ? 1 : 0), 56, 2, 17, BARK[3]); g.l(x + 1, 73, x - 5, 75, BARK[3]); g.l(x + 5, 73, x + 10, 75, BARK[2]); g.l(x + 3, 73, x + 2, 75, BARK[4]); }
  for (let y = 24; y < 60; y++) { const w = 9 + Math.sin(y * 0.21) * 1.6 + (y > 50 ? (y - 50) * 0.35 : 0); for (let x = Math.round(27 - w); x < 27 + w; x++) { const k = (x - 27 + w) / (w * 2), n = (x * 7 + ((y + x * 3) >> 2) * 5) % 11; g.p(x, y, BARK[Math.max(1, Math.min(5, Math.round(4.4 - k * 3.2 + (n === 0 ? -1.4 : n === 4 ? 0.8 : 0))))]); } }
  g.ball(27, 19, 9, 11, BARK, 0.04); for (let i = 0; i < 9; i++) { const x = 19 + i * 2, l = 12 + ((i * 5) % 9); g.l(x, 25, x + (i - 4) * 0.3 + s, 25 + l, [G[1], G[2], '#6b6a50'][i % 3]); g.l(x + 1, 25, x + 1 + (i - 4) * 0.3 + s, 23 + l, G[2]); }
  // the cap it wears, or that wears it
  g.ball(26, 10, 19, 6.4, ['#140d0c', '#241613', '#3a211a', '#573124', '#7a4b35']); g.r(9, 11, 34, 3, '#1c1311'); for (let i = 0; i < 17; i++) { const l = 2 + ((i * 7) % 5) + (i % 6 === 2 ? 5 : 0); g.r(9 + i * 2, 13, 1, l, i % 3 ? '#4a3a2e' : '#6e5a47'); } for (const [x, y, w] of [[11, 7, 5], [37, 8, 6], [22, 4, 4]]) g.clr(x, y - 3, w, 3); for (const [x, y] of [[18, 7], [30, 6], [25, 10]]) g.r(x, y, 2, 1, '#8b7a58');
  if (still) { g.r(22, 19, 3, 1, BARK[1]); g.r(30, 19, 3, 1, BARK[1]); g.r(25, 24, 5, 1, BARK[1]); } else { g.r(20, 17, 6, 5, INK); g.r(29, 17, 6, 5, INK); g.p(23, 19, X[1]); g.p(31, 19, X[1]); g.l(27, 18, 26, 23, BARK[1]); g.r(23, 25, 9, up ? 9 : 1, INK); if (up) for (let i = 0; i < 4; i++) { g.r(24 + i * 2, 25, 1, 3, A[0]); g.r(23 + i * 2, 31, 1, 3, A[0]); } }
  const arms = still ? [[18, 30, 9, 44, 8, 58], [36, 30, 45, 43, 46, 57]] : up ? [[18, 30, 7, 22, 3, 8], [36, 30, 46, 24, 52, 12]] : [[18, 30, 8, 44 + s, 5, 63 - s], [36, 30, 47, 43 - s, 49, 61 + s]];
  for (const [a, b, c, d, e, h] of arms) { for (let k = 0; k < 4; k++) { g.l(a, b + k, c, d + k, BARK[4 - k]); g.l(c, d + k, e, h + k, BARK[Math.max(1, 3 - k)]); } const t = up ? -1 : 1; for (const o of [-3, 0, 3]) g.l(e, h + 2, e + o, h + 2 + t * (6 - Math.abs(o) / 2), BARK[4]); g.ball(c, d - 1, 2.6, 1.6, [G[0], G[1], G[2]]); }
  g.ball(17, 27, 4, 2.4, [G[1], G[2], G[3], G[4]]); g.ball(38, 27, 4, 2.4, [G[1], G[2], G[3]]); g.ball(33, 47, 3, 1.6, [C[1], C[2], C[3]]); g.r(23, 36, 7, 9, INK); for (let i = 0; i < 4; i++) g.l(22, 37 + i * 2, 31, 36 + i * 2, BARK[4]);
});

// The one at km 14: too long in the back, and the hind legs bend like a man's.
const wolf = (f, mode) => sprite(46, 32, g => {
  const r = mode === 'run', s = (r ? [0, 5, 0, -5] : [0, 2, 0, -2])[f], y = r ? (f & 1) * -2 : mode === 'low' ? 4 : 0;
  g.l(3, 13 + y, 0, 20 + y, WOLF[2]); g.l(4, 13 + y, 1, 21 + y, WOLF[3]); g.l(5, 14 + y, 2, 20 + y, WOLF[1]);
  for (const [x, k, c] of [[11, -s, 1], [27, s, 1], [8, s, 3], [31, -s, 3]]) { const yy = 20 + y; g.l(x, yy - 3, x + k * 0.5 - (x < 20 ? 2 : 0), yy + 3, WOLF[c]); g.l(x + 1, yy - 3, x + 1 + k * 0.5 - (x < 20 ? 2 : 0), yy + 3, WOLF[c]); g.l(x + 2, yy - 3, x + 2 + k * 0.5 - (x < 20 ? 2 : 0), yy + 3, WOLF[c]); g.l(x + k * 0.5 - (x < 20 ? 2 : 0), yy + 3, x + k, 29, WOLF[c]); g.l(x + 1 + k * 0.5 - (x < 20 ? 2 : 0), yy + 3, x + 1 + k, 29, WOLF[c]); g.r(x + Math.round(k), 29, 4, 2, WOLF[c]); }
  g.ball(12, 15 + y, 9, 6, WOLF); g.ball(21, 14 + y, 10, 5.6, WOLF, 0.02); g.ball(30, 13 + y, 8, 7, WOLF, 0.04); for (let i = 0; i < 9; i++) g.l(14 + i * 2, 10 + y - (i > 5 ? 2 : 0), 12 + i * 2, 7 + y - (i > 5 ? 3 : 0) + (i % 3), WOLF[2 + (i % 2)]);
  const hy = y + (mode === 'low' ? 4 : r ? 1 : 0); g.ball(36, 10 + hy, 5, 5, WOLF, 0.06); g.r(38, 10 + hy, 7, 3, WOLF[3]); g.r(38, 10 + hy, 7, 1, WOLF[4]); g.r(44, 10 + hy, 2, 2, INK); g.r(38, 13 + hy, 6, r || mode === 'low' ? 3 : 1, E[0]); if (r || mode === 'low') for (const x of [39, 41, 43]) { g.p(x, 13 + hy, A[2]); g.p(x, 15 + hy, A[2]); }
  g.l(33, 7 + hy, 31, 1 + hy, WOLF[3]); g.l(34, 7 + hy, 32, 1 + hy, WOLF[2]); g.l(36, 6 + hy, 36, 1 + hy, WOLF[4]); g.l(37, 7 + hy, 37, 2 + hy, WOLF[2]); g.r(38, 8 + hy, 2, 1, R[6]); g.p(39, 8 + hy, R[5]);
  g.r(26, 17 + y, 5, 2, U[1]); g.r(29, 10 + y, 2, 8, E[1]); // what is left of a shirt, and a red scarf
});
export const beasts = set => ({
  kik: { walk: set(f => kik(f)), run: set(f => kik(f, 'run')), shy: set(() => kik(0, 'shy')) },
  rus: { walk: set(f => rus(f)), rise: set(f => rus(f, 'rise')), attack: set(f => rus(f, 'attack')) },
  lesh: { walk: set(f => lesh(f)), still: set(() => lesh(0, 'still')), attack: set(() => lesh(0, 'attack')) },
  wolf: { walk: set(f => wolf(f)), run: set(f => wolf(f, 'run')), low: set(() => wolf(0, 'low')) },
});
