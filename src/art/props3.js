// The handcar, the caravan's cart, and what stands in the way of both.
import { S, B, R, G, C, U, E, K, A, X, INK } from '../palette.js';
import { sprite, text } from './kit.js';
const one = (w, h, d) => [sprite(w, h, d)];
const wheel = (g, x, y, r = 4) => { g.ball(x, y, r, r, [S[1], S[3], S[5]]); g.p(Math.round(x), Math.round(y), S[7]); };
export const PAINT = [['Rust', R[1], R[2], R[3]], ['Blue Line blue', U[0], U[1], U[2]], ['Garden green', G[1], G[2], G[3]], ['Old cream', '#5f594c', '#857c66', '#aca184']];

// The handcar is put together from what has been built on to it. 60 x 40, the wheels stand on the last rows.
const cars = {};
export function carArt(c) {
  const k = [c.ok, c.paint || 0, c.box, c.plate, c.lamp, c.hp > 0 ? 1 : 0, c.load ? 1 : 0].join(); return (cars[k] ||= sprite(60, 40, g => {
    const [, lo, mid, hi] = PAINT[c.paint || 0]; if (!c.ok) { // as it stood for twenty-three years
      g.r(6, 24, 48, 5, B[3]); g.r(6, 24, 48, 1, B[4]); g.r(6, 29, 48, 2, S[2]); wheel(g, 45, 33); g.r(16, 31, 3, 6, S[3]); g.r(12, 36, 12, 2, B[2]); g.r(29, 12, 3, 12, R[2]); g.l(18, 19, 42, 11, R[2]); g.l(18, 20, 42, 12, R[1]); for (const x of [10, 24, 37, 49]) g.r(x, 24, 1, 5, B[2]); g.r(33, 25, 7, 3, R[1]); return; }
    g.r(3, 22, 54, 3, B[4]); g.r(3, 22, 54, 1, B[5]); for (const x of [12, 22, 32, 42, 52]) g.r(x, 22, 1, 3, B[3]); g.r(3, 25, 54, 6, mid); g.r(3, 25, 54, 1, hi); g.r(3, 30, 54, 1, lo); g.r(3, 31, 54, 1, S[1]);
    if (!c.plate) text(g.x, 'SWALLOW', 17, 25, c.paint === 3 ? B[2] : A[1]); for (const x of [13, 47]) { wheel(g, x, 34, 4.4); }
    g.r(27, 32, 7, 2, S[3]); g.r(29, 14, 3, 8, S[4]); g.r(29, 14, 1, 8, S[6]);
    if (c.box) { g.box(4, 12, 17, 10, B[2], B[4], B[5]); g.r(4, 11, 17, 2, B[5]); g.r(4, 11, 17, 1, B[6]); g.r(8, 13, 1, 9, B[3]); g.r(16, 13, 1, 9, B[3]); g.r(11, 14, 3, 3, S[5]); if (c.box > 1) { g.box(5, 3, 15, 9, B[1], B[3], B[4]); g.r(5, 6, 15, 1, S[3]); g.p(12, 7, S[6]); } }
    if (c.load) { g.ball(40, 18, 6, 5, [A[0], A[0], A[1], A[2]]); g.ball(48, 18.6, 5, 4.4, [B[4], A[0], A[1]]); g.r(39, 13, 2, 2, R[3]); }
    if (c.plate) { for (const x of [0, 56]) { g.box(x, 9, 4, 22, S[2], S[4], S[6]); g.p(x + 1, 12, S[7]); g.p(x + 1, 27, S[7]); g.p(x + 2, 20, R[2]); } g.r(4, 25, 52, 7, S[3]); g.r(4, 25, 52, 1, S[5]); g.r(4, 31, 52, 1, S[2]); for (const x of [6, 11, 48, 53]) g.p(x, 28, S[6]); text(g.x, 'SWALLOW', 17, 26, c.paint === 3 ? A[2] : c.paint ? U[3] : R[4]); }
    if (c.lamp) for (const x of [1, 55]) { g.ball(x + 2, c.plate ? 7 : 19, 2.8, 2.8, [S[2], S[4], S[6]]); g.r(x + 1, (c.plate ? 7 : 19) - 1, 2, 2, R[6]); }
    if (!(c.hp > 0)) { g.l(10, 22, 20, 31, INK); g.l(40, 22, 36, 32, INK); g.r(24, 33, 14, 2, B[2]); }
  }));
}
export const leverArt = [-2, -1, 0, 1, 2].map(k => sprite(38, 18, g => { const a = k * 2.6; g.l(4, 8 + a, 34, 8 - a, R[3]); g.l(4, 9 + a, 34, 9 - a, R[2]); for (const [x, y] of [[3, 8 + a], [33, 8 - a]]) { g.r(x, Math.round(y) - 1, 3, 2, B[5]); } g.r(18, 7, 3, 3, S[6]); }));

// A caravan cart, drawn with its load tied down.
export const cartArt = () => [0, 1, 2, 3].map(f => sprite(54, 40, g => {
  g.r(4, 23, 44, 4, B[4]); g.r(4, 23, 44, 1, B[5]); g.r(4, 27, 44, 1, B[2]); g.l(47, 25, 53, 21, B[4]); g.l(47, 26, 53, 22, B[3]);
  g.ball(26, 16, 21, 10, [B[1], G[1], G[2], G[2], G[3]]); g.r(6, 21, 41, 2, G[1]); g.ball(15, 12, 8, 6, [G[1], G[2], G[3]]); g.ball(35, 11, 9, 7, [G[1], G[2], G[3], G[4]]);
  for (const x of [12, 26, 40]) { g.l(x, 22, x + 3, 6, A[0]); g.p(x + 3, 6, A[1]); } g.r(5, 8, 1, 15, B[3]); g.r(3, 5, 5, 6, S[3]); g.r(4, 6, 3, 4, R[6]); g.r(4, 4, 3, 1, S[5]); g.box(36, 18, 9, 5, B[2], B[5], B[6]);
  for (const x of [14, 38]) { g.ball(x, 31, 7, 7, [B[1], B[3], B[5]]); g.ball(x, 31, 4.6, 4.6, [INK, S[1]]); for (let i = 0; i < 4; i++) { const a = (i + f / 4) * 0.785 * 2; g.l(x - Math.cos(a) * 4, 31 - Math.sin(a) * 4, x + Math.cos(a) * 4, 31 + Math.sin(a) * 4, B[4]); } g.r(x - 1, 30, 2, 2, S[5]); }
}));
export const PROPS3 = {
  car: { f: () => one(60, 40, () => 0), solid: [-28, -13, 56, 13], use: 'car' }, // drawn from carArt, see draw.js
  cart: { f: () => cartArt().slice(0, 1), solid: [-23, -12, 46, 12], cover: [-22, -30, 44, 30], light: [-22, -29, 66, R[5], 0.7, 'fire'], glow: [4, 6, 3, 4, R[6]] },
  wreck: { f: () => one(48, 26, g => { g.l(4, 21, 42, 12, B[4]); g.l(4, 22, 42, 13, B[4]); g.l(4, 23, 42, 14, B[3]); g.l(4, 24, 42, 15, B[2]); g.l(20, 17, 25, 3, S[4]); g.l(21, 17, 26, 3, S[3]); g.l(17, 5, 34, 2, R[2]); wheel(g, 37, 19, 4.4); wheel(g, 10, 20, 3.6); g.r(24, 20, 13, 2, S[4]); g.r(1, 23, 9, 2, B[2]); }), solid: [-20, -8, 40, 8], use: 'wreck' },
  jack: { f: () => one(34, 38, g => { g.r(5, 3, 2, 32, B[3]); g.r(27, 3, 2, 32, B[2]); g.box(2, 4, 30, 14, B[1], B[3], B[5]); g.l(6, 7, 12, 14, S[5]); g.r(5, 6, 3, 3, S[6]); g.r(16, 7, 2, 8, R[3]); g.r(14, 6, 6, 2, S[6]); g.ball(25, 11, 3.6, 3.6, [S[3], S[5]]); g.ball(25, 11, 1.6, 1.6, [B[2]]); g.box(6, 25, 20, 9, S[1], E[2], E[3]); g.r(12, 23, 8, 2, S[4]); g.r(14, 28, 4, 2, S[6]); }), solid: [-13, -6, 26, 6], use: 'jack' },
  barricade: { f: () => one(34, 44, g => { for (const [a, b, c, d] of [[4, 40, 28, 10], [28, 41, 6, 13]]) { g.l(a, b, c, d, B[4]); g.l(a + 1, b, c + 1, d, B[5]); g.l(a + 2, b, c + 2, d, B[3]); g.l(a + 3, b, c + 3, d, B[2]); } g.ball(16, 31, 6, 7, [S[2], S[3], S[4]]); g.r(11, 28, 11, 1, S[5]); g.r(11, 34, 11, 1, S[2]); g.r(6, 22, 22, 3, B[4]); g.r(6, 22, 22, 1, B[6]); g.r(5, 14, 24, 9, A[1]); g.r(5, 14, 24, 1, A[2]); g.r(5, 22, 24, 1, A[0]); text(g.x, 'TOLL', 10, 16, E[2]); for (let i = 0; i < 6; i++) { g.p(3 + i * 5, 37 + (i & 1), S[6]); g.p(4 + i * 5, 38 - (i & 1), S[5]); } }), solid: [-15, -34, 30, 34], use: 'mine', hp: 3, drop: 'barricade' },
  bales: { f: () => one(44, 36, g => { g.box(2, 16, 19, 18, B[2], A[0], A[1]); g.box(22, 18, 20, 16, B[1], B[4], B[5]); g.ball(15, 11, 9, 6, [G[1], G[2], G[3]]); g.r(10, 16, 2, 18, B[3]); g.r(2, 24, 19, 1, B[3]); g.r(27, 18, 1, 16, B[2]); g.r(36, 18, 1, 16, B[2]); g.r(29, 23, 6, 4, A[2]); g.r(30, 24, 4, 1, E[2]); g.box(26, 9, 12, 9, S[2], S[4], S[5]); }), solid: [-20, -12, 40, 12] },
  chalk: { f: () => one(40, 38, g => { g.r(6, 24, 2, 12, B[3]); g.r(32, 24, 2, 12, B[2]); g.box(1, 2, 38, 24, B[2], S[1], B[5]); g.r(3, 4, 34, 20, S[1]); const l = (y, c, n) => { g.r(5, y, 3, 3, c); g.r(10, y + 1, n, 1, S[6]); g.r(28, y, 1, 3, S[7]); g.r(30, y, 1, 3, S[7]); }; l(6, S[5], 14); l(11, R[4], 11); l(16, U[3], 15); l(20, E[3], 9); }), solid: [-17, -5, 34, 5], use: 'chalk' },
  net: { f: () => one(34, 40, g => { g.r(2, 2, 2, 37, B[3]); g.r(30, 2, 2, 37, B[2]); g.r(2, 2, 30, 2, B[4]); for (let i = 0; i < 7; i++) { g.l(4 + i * 4, 4, 4 + Math.min(26, i * 4 + 14), 24 - (i > 3 ? 4 : 0), U[2]); g.l(30 - i * 4, 4, 30 - Math.min(26, i * 4 + 14), 24 - (i > 3 ? 4 : 0), U[1]); } for (const [x, c] of [[6, R[4]], [14, E[3]], [22, R[4]], [28, A[2]]]) g.ball(x, 25, 2.4, 2.4, [c]); g.r(12, 13, 7, 3, '#d9cdb8'); g.r(19, 12, 2, 5, '#b8a48c'); g.p(13, 14, INK); }), solid: [-14, -4, 28, 4] },
  loco: { f: () => one(38, 30, g => { g.r(5, 20, 2, 9, B[3]); g.r(31, 20, 2, 9, B[2]); g.box(1, 4, 36, 17, R[2], E[1], R[5]); g.box(3, 6, 32, 13, E[1], E[2], E[2]); g.x.save(); g.x.translate(6, 7); g.x.scale(2, 2); text(g.x, 'P36', 1, 0, R[5]); g.x.restore(); for (const [x, y] of [[4, 7], [33, 7], [4, 17], [33, 17]]) g.p(x, y, R[6]); }), solid: [-15, -4, 30, 4] },
  orchid: { f: () => one(22, 38, g => { g.box(4, 28, 14, 8, B[2], B[4], B[5]); g.r(4, 28, 14, 1, B[6]); g.l(11, 28, 9, 14, G[4]); g.l(9, 14, 13, 5, G[4]); g.l(11, 28, 17, 20, G[3]); g.l(11, 28, 4, 21, G[3]); for (const [x, y] of [[13, 5], [8, 11], [14, 12]]) { g.ball(x, y, 3.4, 2.6, [C[3], C[4], C[5]]); g.p(x, y, '#eafff2'); } }), solid: [-6, -5, 12, 5], light: [0, -26, 40, C[4], 0.42], glow: [12, 4, 2, 2, C[5]] },
};
export const ICONS3 = {
  axle: g => { g.l(3, 12, 13, 4, S[5]); g.l(3, 13, 13, 5, S[3]); g.ball(4, 11.6, 3.2, 3.2, [S[2], S[4], S[6]]); g.ball(12, 4.6, 3.2, 3.2, [S[2], S[4], S[6]]); g.p(4, 11, INK); g.p(12, 4, INK); g.p(8, 8, R[3]); },
  smoked: g => { g.ball(7, 8, 5.4, 3, [B[2], R[2], R[3], R[4]]); g.l(12, 8, 15, 5, R[3]); g.l(12, 8, 15, 11, R[2]); g.r(14, 5, 1, 6, R[2]); g.p(4, 7, INK); g.l(6, 6, 6, 10, R[1]); g.l(8, 6, 8, 10, R[1]); g.l(10, 6, 10, 9, R[1]); g.l(3, 2, 3, 7, A[1]); },
  letter: g => { g.box(1, 4, 14, 9, A[0], A[2], '#efe6cc'); g.l(1, 4, 8, 9, A[0]); g.l(14, 4, 8, 9, A[0]); g.ball(8, 9, 1.8, 1.8, [E[2], E[3]]); g.r(11, 5, 3, 3, U[2]); },
  car: g => { g.r(1, 8, 14, 2, B[5]); g.r(1, 10, 14, 2, R[2]); g.r(1, 10, 14, 1, R[3]); g.ball(4, 13, 2, 2, [S[2], S[5]]); g.ball(12, 13, 2, 2, [S[2], S[5]]); g.r(7, 4, 2, 4, S[5]); g.l(3, 5, 13, 2, R[4]); },
  cart: g => { g.ball(8, 6, 6, 4.4, [G[1], G[2], G[3], G[4]]); g.r(1, 9, 13, 2, B[4]); g.r(1, 9, 13, 1, B[5]); g.l(13, 9, 15, 7, B[4]); g.ball(4, 12.4, 2.6, 2.6, [B[2], B[4]]); g.ball(11, 12.4, 2.6, 2.6, [B[2], B[4]]); g.p(4, 12, S[6]); g.p(11, 12, S[6]); g.l(5, 9, 6, 3, A[1]); g.l(10, 9, 10, 2, A[1]); },
};
