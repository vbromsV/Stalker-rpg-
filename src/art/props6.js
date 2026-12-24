// What stands in the Deep, the few things that live only there, and what you bring back up.
import { S, B, R, G, C, U, E, K, A, X, INK } from '../palette.js';
import { sprite } from './kit.js';
import { hash2 } from '../util.js';
const frames = (n, w, h, d) => Array.from({ length: n }, (_, i) => sprite(w, h, g => d(g, i))), one = (w, h, d) => frames(1, w, h, d);
const ring = (g, x, y, r, c, c2) => { for (let a = 0; a < 6.28; a += 0.12) g.p(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), Math.sin(a) < 0 ? c2 : c); };

export const PROPS6 = {
  // The way in: a lift cage that stopped, with its shutters bent open and a ladder going down inside.
  shaft: { f: () => one(40, 50, g => {
    g.box(1, 6, 38, 43, S[1], S[3], S[4]); g.r(1, 1, 38, 6, S[2]); g.r(1, 1, 38, 1, S[5]); for (let i = 0; i < 9; i++) g.r(3 + i * 4, 3, 2, 2, i & 1 ? INK : R[4]); g.r(6, 11, 28, 37, INK); g.r(7, 12, 26, 35, '#07090d');
    for (let y = 13; y < 47; y += 5) { g.r(15, y, 10, 1, y < 30 ? R[3] : R[1]); } g.r(14, 12, 1, 34, R[2]); g.r(25, 12, 1, 34, R[2]); g.r(19, 11, 1, 20, S[4]);
    for (const x of [6, 9]) g.r(x, 11, 1, 37, S[5]); for (const x of [30, 33]) g.r(x, 11, 1, 37, S[5]); for (let y = 13; y < 47; y += 6) { g.l(6, y, 10, y + 5, S[4]); g.l(33, y, 29, y + 5, S[4]); }
    g.r(2, 22, 3, 5, B[2]); g.r(3, 23, 1, 1, E[3]); g.r(35, 9, 3, 12, S[2]); g.r(36, 10, 1, 4, R[5]); for (let i = 0; i < 16; i++) g.p(2 + ((hash2(i, 3) * 36) | 0), 8 + ((hash2(i, 5) * 38) | 0), i & 1 ? R[2] : R[3]); g.r(1, 47, 38, 2, S[1]);
  }), solid: [-19, -7, 38, 7], occl: [-19, -8, 38, 6], use: 'shaft', light: [0, 2, 62, R[5], 0.5], glow: [36, 10, 1, 4, R[5]] },
  // A blast door with the stairs behind it already dark.
  pit: { f: () => one(36, 40, g => {
    g.box(1, 1, 34, 38, S[1], S[3], S[4]); g.r(5, 6, 26, 32, INK); for (let i = 0; i < 6; i++) { const y = 16 + i * 4; g.r(7 + i, y, 22 - i * 2, 3, [S[3], S[2], S[2], S[1], S[1], S[0]][5 - i]); g.r(7 + i, y, 22 - i * 2, 1, [S[5], S[4], S[3], S[3], S[2], S[1]][5 - i]); }
    g.r(5, 6, 3, 32, S[4]); g.r(28, 6, 3, 32, S[2]); for (let i = 0; i < 7; i++) { g.r(4 + i * 4, 2, 2, 3, R[4]); g.r(6 + i * 4, 2, 2, 3, INK); } g.r(2, 12, 2, 6, R[3]); g.r(2, 26, 2, 6, R[3]); g.l(14, 9, 18, 13, R[4]); g.l(22, 9, 18, 13, R[4]); g.l(14, 10, 18, 14, R[4]); g.l(22, 10, 18, 14, R[4]);
  }), solid: [-17, -8, 34, 8], use: 'pit', light: [0, 2, 48, R[4], 0.42], glow: [17, 12, 3, 3, R[4]] },
  // Iron rungs under a hole, and a little real light.
  rungs: { f: () => one(26, 60, g => {
    g.r(1, 1, 24, 7, S[2]); g.r(3, 1, 20, 5, INK); g.r(5, 1, 16, 3, C[2]); g.r(7, 1, 12, 1, C[4]); for (const x of [6, 18]) { g.r(x, 3, 2, 54, R[2]); g.r(x, 3, 1, 54, R[3]); } for (let y = 8; y < 56; y += 6) { g.r(7, y, 12, 2, R[3]); g.r(7, y, 12, 1, R[4]); } g.r(3, 56, 20, 3, S[2]); g.r(3, 56, 20, 1, S[4]);
  }), solid: [-9, -4, 18, 4], use: 'rungs', light: [0, 0, 96, C[5], 0.8], glow: [7, 1, 12, 2, C[5]] },
  camp: { f: () => frames(3, 40, 20, (g, i) => {
    g.r(20, 10, 18, 7, U[1]); g.r(20, 10, 18, 2, U[2]); g.ball(35, 11, 3, 3, [A[0], A[1], A[2]]); g.r(24, 13, 9, 1, U[0]); for (const [x, y] of [[2, 14], [5, 16], [10, 16], [13, 14], [11, 11], [4, 11]]) { g.r(x, y, 3, 2, S[4]); g.r(x, y, 3, 1, S[6]); } g.r(5, 13, 8, 2, B[1]); g.l(5, 14, 12, 12, B[3]); g.l(6, 12, 12, 14, B[3]);
    for (const [x, y] of [[7, 13], [9, 12], [10, 14], [8, 14]]) g.p(x, y, [R[4], R[5], R[3]][(i + x) % 3]);
  }), solid: [-19, -6, 14, 6], use: 'camp', light: [-11, 0, 74, R[4], 0.62, 'fire'], glow: [7, 12, 4, 3, R[4]] },
  strongbox: { f: () => one(30, 28, g => {
    g.box(1, 5, 28, 22, S[1], S[3], S[5]); g.r(1, 1, 28, 5, S[4]); g.r(1, 1, 28, 1, S[6]); g.r(5, 9, 20, 14, S[2]); g.r(5, 9, 20, 1, INK); ring(g, 12, 16, 5, S[5], S[7]); g.r(12, 11, 1, 11, S[6]); g.r(7, 16, 11, 1, S[6]); g.r(11, 15, 3, 3, R[4]); g.r(20, 12, 3, 8, INK); g.r(21, 13, 1, 3, R[5]); for (const [x, y] of [[3, 7], [26, 7], [3, 24], [26, 24]]) g.p(x, y, S[7]); for (let i = 0; i < 8; i++) g.r(2 + i * 4, 25, 2, 2, i & 1 ? INK : R[4]);
  }), solid: [-14, -9, 28, 9], use: 'hold', light: [6, 0, 40, R[5], 0.4], glow: [21, 13, 1, 3, R[5]] },
  lockbox: { f: () => one(24, 32, g => { g.box(1, 1, 22, 30, G[0], G[2], G[4]); g.r(4, 5, 16, 22, G[1]); g.r(4, 5, 16, 1, INK); g.r(4, 5, 1, 22, INK); g.r(14, 14, 4, 5, S[4]); g.r(15, 15, 2, 3, INK); g.r(6, 8, 7, 5, A[1]); g.r(7, 10, 5, 1, E[2]); g.r(2, 8, 1, 4, S[5]); g.r(2, 20, 1, 4, S[5]); }), solid: [-11, -8, 22, 8], use: 'lock', light: [0, 0, 34, G[5], 0.3] },
  goldchest: { f: () => one(28, 24, g => { // only while the game is being built, see dev.js
    g.box(1, 9, 26, 14, R[2], R[4], R[5]); g.r(1, 2, 26, 8, R[5]); g.r(2, 1, 24, 1, R[6]); g.r(1, 3, 26, 1, R[6]); g.r(1, 9, 26, 1, R[1]); for (const x of [5, 20]) { g.r(x, 1, 3, 22, R[3]); g.r(x, 1, 1, 22, R[4]); } g.r(11, 7, 6, 7, R[2]); g.r(12, 8, 4, 5, R[6]); g.r(13, 9, 2, 3, INK); g.r(1, 21, 26, 2, R[2]); g.p(3, 5, '#fff2c4'); g.p(10, 4, '#fff2c4'); g.p(24, 12, R[6]);
  }), solid: [-13, -10, 26, 10], use: 'cheat', light: [0, -4, 40, R[5], 0.4] },
  sack: { f: () => one(20, 20, g => { g.ball(10, 12, 8, 7, [B[1], B[2], B[3], B[4], B[5]]); g.r(6, 5, 8, 6, B[3]); g.r(6, 5, 8, 1, B[5]); g.r(8, 2, 4, 3, B[2]); g.r(7, 12, 6, 4, B[2]); g.r(7, 12, 6, 1, B[5]); g.r(9, 13, 2, 2, R[5]); g.l(3, 8, 6, 16, B[1]); }), use: 'sack', light: [0, 0, 44, R[5], 0.55], glow: [9, 13, 2, 2, R[5]] },
  boomer: { f: () => one(16, 23, g => { g.box(2, 4, 12, 18, E[0], E[2], E[3]); g.ball(8, 4, 6, 3, [E[1], E[2], E[3]]); g.r(7, 3, 2, 1, INK); g.r(2, 9, 12, 1, E[1]); g.r(2, 16, 12, 1, E[1]); g.r(5, 11, 6, 4, R[5]); g.l(8, 11, 6, 13, INK); g.l(8, 11, 10, 14, INK); g.p(8, 13, E[3]); }), solid: [-6, -7, 12, 7] },
  desk: { f: () => one(34, 28, g => { g.box(1, 12, 32, 15, S[1], G[2], G[4]); g.r(1, 9, 32, 4, G[4]); g.r(1, 9, 32, 1, G[5]); g.r(4, 15, 10, 4, G[1]); g.r(4, 21, 10, 4, G[1]); g.r(8, 16, 2, 1, S[6]); g.r(8, 22, 2, 1, S[6]); g.r(17, 14, 13, 12, INK); g.r(18, 2, 11, 8, S[2]); g.r(19, 3, 9, 5, C[1]); g.p(21, 5, C[4]); g.p(24, 4, C[3]); g.r(4, 7, 8, 2, A[1]); g.r(5, 6, 7, 1, A[2]); }), solid: [-16, -9, 32, 9], use: 'loot' },
  pipes: { f: () => one(38, 26, g => { for (const [y, c] of [[5, S], [12, R], [19, S]]) { const o = c === R ? 1 : 0; g.r(1, y, 36, 5, c[2 + o]); g.r(1, y, 36, 1, c[4]); g.r(1, y + 4, 36, 1, c[1]); for (const x of [6, 28]) { g.r(x, y - 1, 3, 7, c[3 + o]); g.r(x, y - 1, 3, 1, c[5]); } } ring(g, 18, 9, 5, E[1], E[3]); g.r(17, 5, 2, 9, E[2]); g.r(14, 8, 9, 2, E[2]); }), solid: [-18, -7, 36, 7] },
  reel: { f: () => one(26, 28, g => { g.ball(13, 14, 12, 13, [B[1], B[2], B[3], B[4], B[5]]); g.ball(13, 14, 7, 8, [S[0], S[1], S[2], S[3]]); for (let y = 8; y < 21; y += 2) g.r(8, y, 10, 1, S[1]); g.ball(13, 14, 3, 3, [B[2], B[4], B[5]]); g.r(12, 13, 2, 2, INK); }), solid: [-11, -7, 22, 7] },
};

const PUFF = ['#241a16', '#43302a', '#6b4b3e', '#94715a', '#bd9a77', '#dcc4a0'], FLESH = ['#1c1413', '#3b2322', '#643433', '#8f5048', '#b97c68', '#dcae93'];
// Puffer: a rat that has eaten the wrong mushroom, and is about to regret it near you.
const puffer = (f, swell) => sprite(28, 24, g => {
  const s = [0, 1, 0, -1][f], r = swell ? 9 + (f & 1) : 7; g.l(1, 14 + s, 6, 18, K[0]); g.r(9 + s, 20, 2, 3, K[0]); g.r(17 - s, 20, 2, 3, K[0]); g.ball(13, 14, r + 1, r - 0.5, PUFF); for (const [x, y, q] of [[9, 9, 2.4], [15, 7, 2.8], [17, 12, 2]]) { g.ball(x, y, q, q, [X[0], X[0], X[1]]); if (swell) g.p(x, y - 1, X[2]); } g.ball(22, 16, 3.4, 3, PUFF, 0.05); g.r(21, 11, 2, 2, K[1]); g.p(23, 15, E[3]); g.p(26, 17, K[2]); g.p(24, 18, A[2]); if (swell) for (let i = 0; i < 4; i++) g.p(8 + i * 3, 17, X[1]);
});
// Pod: it looks like a flower.
const pod = (f, spit) => sprite(26, 30, g => {
  const s = [0, 1, 1, 0][f]; for (let i = 0; i < 5; i++) { const a = i * 5; g.l(13, 27, 3 + a, 28, G[2]); g.p(3 + a, 27, G[3]); } g.r(11, 17, 4, 11, G[2]); g.r(11, 17, 1, 11, G[4]); g.ball(13, 13 + s, 9, 8.5, FLESH); for (const x of [7, 11, 16, 20]) g.l(x, 6 + s, 13, 18 + s, FLESH[1]);
  if (spit) { g.ball(13, 9, 6, 5, [E[0], E[1], E[2]]); g.ball(13, 9, 3, 2.6, [X[0], X[1], X[2]]); for (const x of [6, 9, 13, 17, 19]) g.r(x, 4 + (x === 13 ? -1 : 0), 1, 3, A[2]); } else { g.r(9, 7 + s, 8, 2, E[1]); g.r(10, 7 + s, 6, 1, X[0]); for (const x of [9, 12, 15]) g.p(x, 6 + s, A[2]); }
});
// Obkhodchik, the track-walker: a long coat, a long hammer, and a lantern where a face should be.
const obkhod = (f, hit) => sprite(40, 48, g => {
  const s = [0, 1, 0, -1][f], y = Math.abs(s); g.r(14 + s * 2, 41, 5, 6, INK); g.r(21 - s * 2, 41, 5, 6, INK); for (let j = 0; j < 27; j++) { const w = 7 + j * 0.22; g.r(Math.round(20 - w), 15 + y + j, Math.round(w * 2), 1, S[j % 7 === 6 ? 0 : 1]); g.r(Math.round(20 - w), 15 + y + j, 2, 1, S[3]); g.r(Math.round(20 + w - 4), 15 + y + j, 2, 1, S[0]); }
  g.r(19, 17 + y, 1, 24, S[0]); for (let j = 0; j < 4; j++) g.p(21, 19 + j * 5 + y, R[4]); g.r(12, 14 + y, 16, 4, S[2]); g.r(12, 14 + y, 16, 1, S[4]); g.r(12, 26 + y, 16, 2, R[1]); g.ball(20, 9 + y, 5, 5.4, [INK, S[0], S[1], S[2]]); g.r(12, 4 + y, 16, 3, S[1]); g.r(12, 4 + y, 16, 1, S[3]); g.r(15, 1 + y, 10, 4, S[2]); g.r(19, 2 + y, 3, 2, R[4]); g.p(20, 9 + y, E[3]); g.p(23, 9 + y, E[3]);
  g.l(12, 17 + y, 8, 27 + y, S[2]); g.l(13, 17 + y, 9, 27 + y, S[1]); g.r(5, 27 + y, 6, 1, S[5]); g.r(5, 28 + y, 6, 7, R[5]); g.r(6, 29 + y, 3, 5, R[6]); g.r(5, 35 + y, 6, 1, S[4]);
  if (hit) { g.l(27, 18, 35, 14, S[2]); g.l(27, 19, 35, 15, S[1]); g.l(34, 3, 36, 26, B[4]); g.l(35, 3, 37, 26, B[3]); g.r(30, 1, 9, 5, S[4]); g.r(30, 1, 9, 1, S[6]); } else { g.l(27, 17 + y, 31, 27 + y, S[2]); g.l(26, 17 + y, 30, 27 + y, S[1]); g.l(33, 13 + y, 30, 44, B[4]); g.l(34, 13 + y, 31, 44, B[3]); g.r(29, 10 + y, 9, 5, S[4]); g.r(29, 10 + y, 9, 1, S[6]); }
});
export const deepBeasts = set => ({ puffer: { walk: set(f => puffer(f)), swell: set(f => puffer(f, 1)) }, pod: { walk: set(f => pod(f)), spit: set(f => pod(f, 1)) }, obkhod: { walk: set(f => obkhod(f)), attack: set(f => obkhod(f, 1)) } });

export const ICONS6 = {
  core: g => { g.ball(8, 8, 6, 6, [S[2], S[4], S[5], S[7]]); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.r(Math.round(7.5 + Math.cos(a) * 6.4), Math.round(7.5 + Math.sin(a) * 6.4), 2, 2, S[6]); } g.ball(8, 8, 3, 3, [R[3], R[4], R[5]]); g.r(7, 7, 2, 2, INK); g.p(5, 4, S[8]); },
  rope: g => { for (const [y, r] of [[11, 6], [8, 5.4], [5, 4.6]]) { g.ball(8, y, r, 2.6, [B[2], B[3], B[4], B[5], B[6]]); for (let x = 8 - r + 1; x < 8 + r - 1; x += 2) g.p(Math.round(x), y, B[2]); } g.r(6, 4, 4, 1, B[1]); g.l(12, 6, 14, 14, B[5]); g.r(13, 13, 2, 2, S[6]); },
  firebottle: g => { g.r(6, 7, 5, 8, R[3]); g.r(6, 7, 1, 8, R[5]); g.r(7, 9, 3, 5, R[4]); g.r(7, 4, 3, 3, R[2]); g.r(7, 3, 4, 2, A[1]); g.r(9, 1, 2, 3, R[5]); g.p(10, 0, R[6]); g.p(11, 2, R[4]); },
  lure: g => { g.ball(8, 9, 5.6, 5.6, [R[2], R[3], R[4], R[5]]); g.ball(8, 9, 4, 4, [A[1], A[2]]); g.l(8, 9, 8, 6, INK); g.l(8, 9, 10, 10, INK); g.r(3, 2, 4, 3, R[4]); g.r(9, 2, 4, 3, R[4]); g.r(7, 1, 2, 2, S[5]); g.r(3, 14, 2, 2, R[2]); g.r(11, 14, 2, 2, R[2]); },
};
