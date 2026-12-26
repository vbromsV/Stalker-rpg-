// The ghoul, the brood mother, the Undertaker, the Echo and the Standing Man.
import { S, B, R, C, E, K, A, X, U, INK } from '../palette.js';
import { sprite } from './kit.js';

const SICK = ['#191713', '#33302a', '#565143', '#7b7560', '#a09a7e', '#c2bc9c'], RAG = ['#12151d', '#1d2230', '#2b3346', '#3f4a5f'], FUR = ['#100c0d', '#1f1717', '#33262a', '#4a3836', '#66504a', '#87705f'], SORE = ['#3b1d1c', '#7a332f', '#a8564a'], GREY = ['#16171b', '#2a2b31', '#45464c', '#64645f', '#87857a', '#aca894'];
const sw = f => [0, 1, 0, -1][f];

const host = (f, mode) => sprite(32, 32, g => { body(g, f, mode); const P = ['#4b453c', '#756b5a', '#a0937a', '#c8bb9c', '#e6dcc0'], y = Math.abs(sw(f)); for (const [x, b, r] of mode === 'down' ? [[10, 23, 3], [16, 22, 3.6], [21, 24, 2.4]] : [[9, 13, 3.4], [13, 10, 3], [8, 18, 2.6], [17, 4, 2.8], [14, 7, 2.2]]) { g.r(x, b + y, 1, 3, P[1]); g.ball(x, b + y, r, r * 0.65, P); } }); // something has found a use for it
const ghoul = (f, mode) => sprite(32, 32, g => body(g, f, mode)), body = (g, f, mode) => { // what is left of somebody who waited for a train
  if (mode === 'down') { const j = f & 1; g.ball(14, 26, 9, 3.6, RAG); g.ball(24, 26 - j, 4, 3.6, SICK, 0.05); g.l(6, 27, 1, 29, SICK[2]); g.l(7, 28, 2, 30, SICK[1]); g.l(17, 27, 20 + j, 30, SICK[3]); g.r(26, 26 - j, 2, 1, E[1]); g.r(11, 25, 5, 2, SORE[0]); g.p(13, 25, SORE[2]); g.r(8, 29, 14, 1, E[1]); return; }
  const s = sw(f), y = Math.abs(s), hit = mode === 'attack', run = mode === 'run', k = run ? 3 : 2;
  g.l(12, 22, 11 + s * k, 29, RAG[1]); g.l(13, 22, 12 + s * k, 29, RAG[2]); g.l(14, 22, 13 + s * k, 29, RAG[1]); g.l(17, 22, 17 - s * k, 29, RAG[0]); g.l(18, 22, 18 - s * k, 29, RAG[1]); g.r(11 + s * k, 30, 4, 1, SICK[2]); g.r(17 - s * k, 30, 4, 1, INK);
  g.ball(14.5, 17 + y, 6, 7, RAG); g.r(15, 14 + y, 4, 7, SICK[2]); for (let i = 0; i < 3; i++) g.r(15, 15 + y + i * 2, 4, 1, SICK[4]); g.r(9, 21 + y, 3, 4, RAG[2]); g.r(13, 23 + y, 2, 3, RAG[3]); g.r(19, 22 + y, 1, 4, RAG[1]); g.r(12, 12 + y, 3, 2, SORE[1]);
  const hx = run || hit ? 21 : 19, hy = 8 + y + (mode === 'stand' ? 2 : 0); g.ball(hx, hy, 4.6, 5.2, SICK, 0.05); g.r(hx + 1, hy - 1, 3, 2, INK); g.p(hx + 2, hy - 1, A[2]); g.r(hx + 1, hy + 2, 4, hit ? 4 : 1, E[0]); g.p(hx + 2, hy + 2, A[1]); g.p(hx + 4, hy + 2, A[1]); if (hit) g.p(hx + 3, hy + 5, A[1]);
  g.r(hx - 3, hy - 5, 3, 1, B[1]); g.l(hx - 4, hy - 3, hx - 5, hy + 3, B[1]); g.l(hx - 1, hy - 5, hx + 3, hy - 4, SICK[2]); g.r(hx - 2, hy + 1, 2, 2, SORE[1]); g.p(hx - 2, hy + 1, SORE[2]);
  const arm = hit ? [[14, 14, 22, 15], [22, 15, 30, 12]] : run ? [[14, 14, 21, 18 + s], [21, 18 + s, 27, 15 + s]] : [[13, 14, 11, 20], [11, 20, 13 - s, 26]]; for (const [a, b, c, d] of arm) { g.l(a, b + y, c, d + y, SICK[2]); g.l(a, b + 1 + y, c, d + 1 + y, SICK[4]); } const e = arm[1]; for (const q of [-1, 0, 1]) g.p(Math.min(31, e[2] + 1), e[3] + y + q * 1.5 | 0, A[1]); g.r(10, 14 + y, 3, 3, RAG[3]);
};

const brood = (f, mode) => sprite(66, 40, g => { // she has not been out of the tunnel for eleven years. She has not needed to
  const run = mode === 'run', s = sw(f) * (run ? 4 : 2), y = run ? -(f & 1) * 2 : 0, eat = mode === 'eat' ? 5 : 0; for (let i = 0; i < 15; i++) g.r(14 - i, 25 + y + Math.round(Math.sin(i / 3 + f) * 2.4) + (i >> 2), 2, i < 6 ? 3 : 2, i % 3 ? K[1] : K[0]);
  for (const [x, k, c] of [[18, s, 1], [40, -s, 1], [23, -s, 2], [45, s, 2]]) { g.r(x + Math.round(k / 2), 29 + y, 6, 5, FUR[c]); g.r(x + k, 33, 5, 4, FUR[c]); g.r(x + k, 37, 7, 1, K[c - 1]); g.p(x + k + 6, 38, A[1]); }
  g.ball(23, 22 + y, 15, 12.5, FUR); g.ball(39, 22 + y, 13, 10.5, FUR, 0.03); for (let i = 0; i < 26; i++) { const x = 11 + i * 1.5; g.l(x, 12 + y + Math.abs(i - 9) * 0.24, x - 2, 8 + y + Math.abs(i - 9) * 0.3 + (i % 3), FUR[1 + (i % 4)]); }
  for (const [x, yy, q] of [[18, 18, 4.4], [28, 13, 3.2], [33, 24, 3.4], [13, 25, 2.6]]) { g.ball(x, yy + y, q, q * 0.8, SORE, 0.05); g.p(x, yy - 1 + y, X[1]); g.p(x + 1, yy + 1 + y, SORE[2]); } for (let i = 0; i < 6; i++) g.r(21 + i * 4, 32 + y, 2, 2, K[1]);
  for (const [x, yy] of [[24, 8], [36, 11]]) { const j = (f + x) & 1; g.ball(x, yy + y - j, 3.4, 2.2, FUR, 0.12); g.p(x + 3, yy + y - j, K[2]); g.p(x + 2, yy - 1 + y - j, E[3]); g.l(x - 3, yy + y, x - 6, yy + 2 + y, K[1]); }
  const hy = y + eat; g.ball(52, 22 + hy, 8, 7, FUR, 0.05); g.ball(58, 25 + hy, 5, 4, FUR, 0.03); g.ball(47, 14 + hy, 3.6, 3.8, [K[0], K[1], K[2]]); g.ball(53, 14 + hy, 2.6, 3, [K[0], K[1]]); g.r(62, 24 + hy, 2, 2, K[2]); g.r(54, 20 + hy, 2, 2, E[3]); g.p(54, 20 + hy, R[6]); g.p(57, 19 + hy, E[2]); g.r(56, 28 + hy, 6, run || eat ? 4 : 1, E[0]); g.r(59, 28 + hy, 1, 4, A[2]); g.r(61, 28 + hy, 1, 4, A[1]); if (eat) g.r(56, 31 + hy, 7, 2, E[2]); g.l(58, 26 + hy, 65, 23 + hy, S[4]); g.l(58, 27 + hy, 65, 28 + hy, S[3]);
});

const scav = (f, mode) => sprite(40, 46, g => { // tall, patient, and dressed for a funeral
  const s = sw(f), eat = mode === 'eat', hit = mode === 'attack', y = eat ? 14 : Math.abs(s);
  if (!eat) { g.l(16, 28 + y, 13 + s * 3, 36, GREY[1]); g.l(17, 28 + y, 14 + s * 3, 36, GREY[2]); g.l(13 + s * 3, 36, 15 + s * 3, 44, GREY[2]); g.l(20, 28 + y, 22 - s * 3, 36, GREY[1]); g.l(22 - s * 3, 36, 22 - s * 3, 44, GREY[1]); g.r(14 + s * 3, 44, 5, 1, GREY[3]); g.r(21 - s * 3, 44, 5, 1, GREY[1]); } else { g.ball(13, 39, 7, 5, GREY, -0.1); g.r(8, 43, 12, 1, GREY[1]); }
  g.ball(17, 22 + y, 6, 9, [INK, S[0], S[1], S[2]]); g.r(12, 25 + y, 11, 7, S[0]); for (let i = 0; i < 5; i++) g.r(12 + i * 2, 32 + y, 1, 1 + ((i * 3 + f) % 4), S[1]); g.ball(8, 22 + y, 5, 7, [B[0], B[1], B[2], B[3]], 0.02); g.l(10, 15 + y, 20, 20 + y, B[3]); g.r(6, 26 + y, 3, 3, E[0]); g.p(7, 27 + y, E[1]); g.l(4, 28 + y, 3, 31 + y, A[0]); // the sack
  const hx = eat ? 26 : 22, hy = 9 + y + (eat ? 4 : 0); g.l(18, 15 + y, hx - 1, hy + 3, GREY[2]); g.l(19, 15 + y, hx, hy + 3, GREY[3]); g.ball(hx, hy, 4.2, 5, GREY, 0.08); g.r(hx + 1, hy - 1, 3, 2, INK); g.p(hx + 2, hy - 1, R[5]); g.l(hx + 2, hy + 2, hx + 9, hy + 6, GREY[4]); g.l(hx + 2, hy + 3, hx + 9, hy + 6, GREY[2]); if (eat || hit) g.l(hx + 5, hy + 6, hx + 9, hy + 6, E[2]); g.r(hx - 5, hy - 5, 9, 2, S[0]); g.r(hx - 3, hy - 8, 6, 4, S[1]); g.r(hx - 3, hy - 5, 6, 1, E[1]);
  const arm = hit ? [[18, 18, 27, 15], [27, 15, 37, 20]] : eat ? [[18, 19, 24, 24], [24, 24, 31, 28]] : [[18, 18, 23 + s, 27], [23 + s, 27, 21 - s, 37]]; for (const [a, b, c, d] of arm) { g.l(a, b + y, c, d + y, GREY[2]); g.l(a + 1, b + y, c + 1, d + y, GREY[4]); } const e = arm[1]; for (const q of [-2, 0, 2]) g.l(e[2], e[3] + y, Math.min(39, e[2] + 2), Math.min(45, e[3] + 3 + y + q / 2 | 0), A[1]);
});

const echo = (f, mode) => sprite(34, 40, g => { // opened, like a coat
  const s = sw(f), y = Math.abs(s), P = ['#1a1216', '#3d2a30', '#6e5355', '#9c7c76', '#c5a99c', '#e4d0c0'], wide = mode === 'attack' ? 3 : 0;
  g.l(14, 27, 12 + s * 3, 38, P[2]); g.l(15, 27, 13 + s * 3, 38, P[1]); g.l(18, 27, 20 - s * 3, 38, P[2]); g.l(19, 27, 21 - s * 3, 38, P[1]); g.r(8, 13 + y, 4, 18, U[0]); g.r(21, 13 + y, 4, 18, U[0]); g.r(8, 13 + y, 1, 18, U[1]); g.r(24, 13 + y, 1, 18, U[1]);
  g.ball(16.5, 20 + y, 5.5, 9, P); g.r(14 - wide, 5 + y, 6 + wide * 2, 21, E[0]); g.r(16, 3 + y, 2, 24, E[1]); for (let i = 0; i < 6; i++) { g.r(13 - wide, 6 + y + i * 3, 3, 1, A[2]); g.r(18 + wide, 7 + y + i * 3, 3, 1, A[1]); } g.ball(13 - wide, 6 + y, 2.6, 5, P, 0.1); g.ball(20 + wide, 6 + y, 2.6, 5, P, 0.02); g.p(16, 27 + y, E[3]);
  for (const d of [-1, 1]) { const ax = 16 + d * 14, ay = mode === 'attack' ? 9 : 27 + s * d; g.l(16 + d * 6, 14 + y, 16 + d * 11, 20 + y, P[3]); g.l(16 + d * 6, 15 + y, 16 + d * 11, 21 + y, P[2]); g.l(16 + d * 11, 20 + y, ax, ay + y, P[4]); for (const q of [-2, 0, 2]) g.l(ax, ay + y, ax + d + (q >> 1), ay + y + (mode === 'attack' ? -3 : 4), P[5]); }
});

const shade = f => sprite(24, 46, g => { // the outline of a man, and nothing inside it
  const j = [0, 1, 0, -1][f], D = ['#020307', '#05070d', '#0a0d16', '#121724']; g.ball(12, 7, 4, 5.4, D); g.r(11, 11, 3, 3, D[1]); g.ball(12, 21, 6, 10, D, -0.1); g.l(6, 16, 4 + j, 37, D[1]); g.l(7, 16, 5 + j, 37, D[2]); g.l(18, 16, 20 - j, 37, D[1]); g.l(17, 16, 19 - j, 37, D[2]); g.r(8, 27, 3, 16, D[1]); g.r(13, 27, 3, 16, D[0]); for (let i = 0; i < 7; i++) g.r(5 + i * 2, 42 - ((i * 5 + f * 2) % 5), 1, 3, D[i & 1]); g.p(10, 6, S[6]); g.p(14, 6, S[6]);
}, { col: '#1a2030' });

export const wildBeasts = set => ({
  ghoul: { walk: set(f => ghoul(f)), run: set(f => ghoul(f, 'run')), stand: set(() => ghoul(0, 'stand')), attack: set(f => ghoul(f, 'attack')), down: set(f => ghoul(f, 'down')) },
  host: { walk: set(f => host(f)), run: set(f => host(f, 'run')), stand: set(() => host(0, 'stand')), attack: set(f => host(f, 'attack')), down: set(f => host(f, 'down')) },
  brood: { walk: set(f => brood(f)), run: set(f => brood(f, 'run')), eat: set(f => brood(f, 'eat')) },
  scav: { walk: set(f => scav(f)), eat: set(f => scav(f, 'eat')), attack: set(f => scav(f, 'attack')) },
  echo: { walk: set(f => echo(f)), attack: set(f => echo(f, 'attack')) }, shade: { walk: set(f => shade(f)) },
});

export const ICONS8 = {
  passport: g => { g.box(4, 2, 9, 12, E[0], E[1], E[2]); g.r(6, 4, 5, 1, A[1]); g.ball(8.5, 8, 2, 2, [A[0], A[1]]); g.r(6, 11, 5, 1, A[0]); g.r(4, 12, 4, 2, B[1]); },
  voice: g => { g.ball(8, 8, 5, 5.6, [E[0], E[1], E[2], K[2]]); g.r(6, 5, 4, 6, INK); for (let i = 0; i < 3; i++) g.r(6, 5 + i * 2, 4, 1, A[2]); g.r(7, 13, 2, 2, K[1]); g.l(12, 4, 14, 2, C[4]); g.l(13, 7, 15, 7, C[4]); },
  umbra: g => { g.l(8, 1, 3, 8, S[3]); for (let i = 0; i < 12; i++) { const w = i < 7 ? i : (12 - i) * 1.3; g.r(8 - w * 0.7, 2 + i, w * 1.4 + 1, 1, i & 1 ? '#05070d' : '#0a0d16'); } g.l(8, 2, 4, 8, S[4]); g.p(6, 6, S[7]); g.l(11, 7, 9, 12, S[2]); },
};
