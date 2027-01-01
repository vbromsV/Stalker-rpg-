// 16x16 item pictures.
import { S, B, R, G, C, U, E, K, A, X, INK } from '../palette.js';
import { sprite } from './kit.js';
import { CROPART } from './props.js';
import { ICONS2, PROPS2 } from './props2.js';
import { ICONS3 } from './props3.js';
import { ICONS4 } from './props4.js';
import { ICONS14 } from './harbour.js';
import { ICONS16 } from './forge.js';
import { ICONS17 } from './green.js';
import { ICONS5 } from './props5.js';
import { ICONS6 } from './props6.js';
import { ICONS7 } from './props7.js';
import { ICONS8 } from './props8.js';
import { ICONS9 } from './props11.js';
const STEEL = [S[2], S[3], S[4], S[5], S[6], S[7]];
const cap = (g, x, y, r, w) => g.ball(x, y, r, r * 0.75, w);
const bul = (g, x, y, h, a, b, c) => { g.r(x, y + 3, 3, h - 3, a); g.r(x, y + 3, 1, h - 3, b); g.r(x, y + 1, 3, 2, c); g.p(x + 1, y, c); };
const D = {
  shovel: g => { g.l(3, 12, 10, 5, B[4]); g.l(4, 12, 11, 5, B[3]); g.r(2, 12, 3, 2, B[5]); g.ball(11.5, 4.5, 3.4, 3.4, STEEL); g.p(13, 2, S[7]); },
  can: g => { g.box(4, 7, 7, 6, G[2], G[3], G[5]); g.l(11, 10, 14, 6, G[4]); g.r(13, 5, 2, 2, G[5]); g.r(4, 4, 6, 1, G[4]); g.r(3, 5, 1, 4, G[4]); g.r(10, 5, 1, 2, G[4]); g.r(6, 9, 3, 2, C[4]); },
  pickaxe: g => { g.l(4, 13, 11, 6, B[4]); g.l(4, 12, 11, 5, B[5]); g.l(6, 2, 10, 3, S[5]); g.l(10, 3, 14, 9, S[5]); g.l(6, 3, 10, 4, S[4]); g.l(10, 4, 13, 9, S[4]); g.p(6, 2, S[7]); },
  pipe: g => { g.l(3, 12, 11, 4, S[4]); g.l(4, 12, 12, 4, S[5]); g.r(10, 2, 4, 4, S[4]); g.r(10, 2, 4, 1, S[6]); g.l(3, 12, 5, 10, R[2]); },
  spike: g => { g.l(3, 13, 11, 5, B[4]); g.l(4, 13, 12, 5, B[3]); g.r(9, 3, 4, 5, B[5]); g.l(8, 3, 12, 8, S[4]); g.p(8, 2, S[7]); g.p(13, 3, S[7]); g.p(14, 6, S[7]); g.p(8, 7, S[7]); },
  nagan: g => { g.r(6, 5, 9, 2, S[4]); g.r(6, 5, 9, 1, S[6]); g.r(5, 6, 4, 4, S[3]); g.r(6, 7, 2, 2, S[5]); g.r(3, 8, 3, 6, B[4]); g.r(3, 8, 1, 6, B[5]); g.r(8, 10, 2, 1, S[3]); g.p(4, 5, S[5]); },
  truba: g => { g.r(1, 6, 14, 2, S[4]); g.r(1, 6, 14, 1, S[6]); g.r(1, 8, 5, 3, B[4]); g.r(1, 8, 5, 1, B[5]); g.r(1, 10, 2, 3, B[3]); g.r(8, 8, 3, 1, R[3]); g.r(4, 5, 2, 1, R[4]); g.p(6, 9, S[3]); },
  tarakan: g => { g.r(4, 5, 9, 3, S[3]); g.r(4, 5, 9, 1, S[5]); g.r(12, 6, 3, 1, S[5]); g.r(7, 8, 2, 6, R[3]); g.r(3, 8, 2, 4, B[4]); g.l(0, 6, 4, 6, S[4]); g.r(0, 6, 1, 4, S[4]); for (let i = 0; i < 3; i++) g.p(8 + i * 2, 6, INK); },
  rev: g => { bul(g, 3, 5, 8, R[4], R[5], S[5]); bul(g, 7, 3, 9, R[4], R[5], S[5]); bul(g, 11, 6, 8, R[4], R[5], S[5]); },
  shell: g => { for (const [x, y] of [[3, 4], [9, 6]]) { g.r(x, y, 4, 5, E[2]); g.r(x, y, 1, 5, E[3]); g.r(x, y + 5, 4, 3, R[4]); g.r(x, y + 5, 1, 3, R[5]); } },
  round: g => { bul(g, 4, 2, 11, R[5], R[6], R[3]); bul(g, 9, 2, 11, R[5], R[6], R[3]); },
  cap: g => { g.ball(8, 8, 5.5, 5, [E[1], E[2], E[3]]); g.ball(8, 8, 3, 2.6, [A[1], A[2]]); for (const [x, y] of [[8, 2], [12, 4], [14, 8], [12, 12], [8, 13], [3, 12], [2, 8], [3, 4]]) g.p(x, y, S[6]); },
  gasmask: g => { g.ball(8, 7, 5.5, 5.5, [S[1], S[2], S[3]]); g.r(4, 5, 3, 3, C[4]); g.r(9, 5, 3, 3, C[4]); g.p(4, 5, C[5]); g.p(9, 5, C[5]); g.box(6, 10, 4, 4, S[2], S[4], S[6]); },
  filter: g => { g.box(3, 4, 10, 9, S[2], S[4], S[6]); g.r(3, 7, 10, 2, G[4]); for (let i = 0; i < 4; i++) g.r(4 + i * 2, 11, 1, 1, S[1]); g.r(5, 2, 6, 2, S[3]); },
  coat: g => { g.r(4, 3, 8, 10, B[4]); g.r(2, 4, 3, 7, B[3]); g.r(11, 4, 3, 7, B[2]); g.r(8, 3, 1, 10, B[2]); for (const y of [5, 8, 11]) g.r(4, y, 8, 1, B[3]); g.r(6, 2, 4, 2, A[1]); },
  rig: g => { g.r(4, 3, 8, 10, G[2]); g.r(2, 4, 3, 7, G[3]); g.r(11, 4, 3, 7, G[1]); g.r(5, 5, 6, 5, S[3]); g.r(5, 5, 6, 1, S[5]); g.r(5, 11, 2, 2, B[4]); g.r(9, 11, 2, 2, B[4]); g.r(6, 2, 4, 1, S[4]); },
  barrel_long: g => { g.l(2, 12, 12, 2, S[4]); g.l(3, 12, 13, 2, S[6]); g.l(3, 13, 13, 3, S[3]); g.r(2, 11, 3, 3, S[3]); },
  silencer: g => { g.r(2, 5, 12, 6, G[2]); g.r(2, 5, 12, 1, G[4]); g.r(2, 10, 12, 1, G[1]); g.r(5, 6, 1, 4, A[1]); g.r(6, 7, 4, 2, A[2]); g.r(13, 7, 2, 2, S[5]); g.p(1, 7, S[4]); g.p(1, 8, S[4]); },
  drum: g => { g.ball(8, 8, 5.5, 5.5, STEEL); g.ball(8, 8, 2, 2, [INK, S[2]]); for (let i = 0; i < 6; i++) g.r(7 + Math.round(Math.cos(i * 1.05) * 4), 7 + Math.round(Math.sin(i * 1.05) * 4), 1, 1, INK); },
  grip: g => { g.r(5, 3, 5, 10, B[3]); for (let i = 0; i < 5; i++) g.r(5, 3 + i * 2, 5, 1, i & 1 ? A[0] : A[1]); g.r(4, 12, 7, 2, B[2]); },
  tushonka: g => { g.box(3, 4, 10, 9, S[3], S[5], S[7]); g.r(3, 6, 10, 5, E[2]); g.r(5, 7, 6, 2, A[2]); g.ball(8, 4, 5, 1.6, [S[4], S[6], S[7]]); },
  spirit: g => { g.r(6, 6, 5, 8, C[3]); g.r(6, 6, 1, 8, C[5]); g.r(7, 2, 3, 4, C[4]); g.r(7, 1, 3, 1, B[5]); g.r(6, 9, 5, 3, A[2]); },
  bandage: g => { g.ball(8, 8, 5, 5, [A[0], A[1], A[2], '#efe6cc']); g.r(7, 6, 3, 5, E[2]); g.r(6, 7, 5, 3, E[2]); g.r(12, 9, 3, 3, A[2]); },
  skewer: g => { g.l(2, 14, 14, 2, B[5]); for (const [x, y] of [[5, 11], [8, 8], [11, 5]]) g.ball(x, y, 2.6, 2.4, [R[1], R[3], R[4], A[1]]); },
  tea: g => { g.box(4, 6, 8, 7, S[4], S[6], S[8]); g.r(5, 6, 6, 2, R[2]); g.r(12, 8, 2, 3, S[6]); g.p(6, 3, S[5]); g.p(7, 2, S[5]); g.p(9, 4, S[5]); },
  wtea: g => { g.box(4, 6, 8, 7, S[4], S[6], S[8]); g.r(5, 6, 6, 2, G[4]); g.r(12, 8, 2, 3, S[6]); g.p(6, 5, G[5]); g.l(8, 5, 11, 1, G[4]); g.p(11, 3, G[5]); g.p(8, 3, G[5]); },
  stew: g => { g.r(3, 8, 10, 4, B[3]); g.r(4, 12, 8, 2, B[2]); g.ball(8, 8, 5.5, 2.4, [R[1], R[2], R[3]]); g.p(6, 7, A[2]); g.p(9, 8, G[4]); g.p(10, 7, R[5]); g.p(7, 4, S[5]); g.p(9, 3, S[5]); },
  broth: g => { g.r(3, 8, 10, 4, S[4]); g.r(4, 12, 8, 2, S[3]); g.ball(8, 8, 5.5, 2.4, [C[2], C[3], C[4]]); g.p(6, 7, C[5]); g.p(10, 8, C[5]); g.p(7, 4, C[4]); g.p(9, 3, C[3]); },
  bakedpot: g => { g.ball(8, 9, 5.5, 4, [B[2], B[3], B[4], B[5]]); g.r(5, 7, 6, 2, A[2]); g.r(6, 7, 3, 1, R[6]); g.p(8, 3, S[5]); },
  pale: g => { g.r(6, 8, 4, 6, A[2]); g.r(9, 8, 1, 6, A[0]); cap(g, 8, 6, 5.5, ['#6d5947', '#a08a6c', '#d5c298', '#f0e7cb']); },
  glowcap: g => { g.r(7, 8, 3, 6, C[3]); cap(g, 8, 6, 5.2, [C[2], C[3], C[4], C[5]]); g.p(6, 5, '#eafff2'); },
  potato: g => { g.ball(8, 8, 5.5, 4.4, [B[3], B[4], B[5], B[6]]); g.p(6, 7, B[3]); g.p(10, 9, B[3]); g.p(9, 6, B[4]); },
  wormwood: g => { for (const x of [4, 8, 12]) { g.l(8, 14, x, 3, G[4]); g.r(x - 1, 3, 2, 2, R[5]); g.p(x - 1, 7, G[5]); g.p(x + 1, 9, G[5]); } g.r(6, 11, 5, 2, B[5]); },
  s_pale: g => packet(g, A[2], A[1]), s_glow: g => packet(g, C[4], C[5]), s_potato: g => packet(g, B[5], G[4]), s_worm: g => packet(g, G[4], R[5]),
  scrap: g => { g.r(2, 8, 7, 5, S[4]); g.r(2, 8, 7, 1, S[6]); g.l(6, 11, 13, 3, S[5]); g.l(7, 12, 14, 4, S[3]); g.ball(11, 11, 3, 2.6, [R[1], R[2], R[3]]); },
  wood: g => { for (const y of [4, 7, 10]) { g.r(2, y, 12, 3, B[4]); g.r(2, y, 12, 1, B[6]); g.r(12, y, 2, 3, B[2]); } },
  cloth: g => { g.r(3, 4, 10, 8, U[2]); g.r(3, 4, 10, 1, U[3]); g.r(3, 8, 10, 1, U[1]); g.r(9, 5, 3, 3, U[3]); g.r(3, 12, 8, 1, U[1]); },
  wire: g => { for (const r of [5, 3.6, 2.2]) for (let a = 0; a < 6.3; a += 0.2) g.p(Math.round(8 + Math.cos(a) * r), Math.round(8 + Math.sin(a) * r * 0.8), r === 3.6 ? R[5] : R[3]); g.l(12, 9, 14, 13, R[4]); },
  chem: g => { g.r(6, 2, 4, 5, S[6]); g.ball(8, 10, 4.6, 4, [X[0], X[1], X[2]]); g.r(6, 1, 4, 1, B[4]); g.p(6, 9, '#f4ffd0'); },
  glass: g => { g.l(4, 13, 7, 3, C[4]); g.r(6, 5, 4, 7, C[3]); g.l(7, 3, 11, 12, C[5]); g.l(4, 13, 11, 12, C[4]); g.r(7, 8, 2, 3, C[4]); },
  elec: g => { g.r(3, 4, 10, 8, G[3]); g.r(3, 4, 10, 1, G[4]); g.r(5, 6, 3, 3, INK); g.r(9, 6, 2, 1, R[5]); g.r(9, 8, 2, 2, E[2]); g.r(4, 10, 7, 1, R[4]); for (let i = 0; i < 4; i++) g.p(4 + i * 2, 13, S[6]); },
  powder: g => { g.box(4, 5, 8, 8, B[2], B[4], B[5]); g.r(4, 5, 8, 2, S[1]); g.r(6, 8, 4, 3, A[2]); g.p(8, 9, E[2]); g.p(7, 4, S[3]); g.p(9, 3, S[3]); },
  fuel: g => { g.box(3, 4, 10, 10, E[1], E[2], E[3]); g.r(9, 2, 3, 2, S[4]); g.r(4, 3, 4, 1, E[1]); g.l(5, 6, 11, 12, E[1]); g.l(11, 6, 5, 12, E[1]); },
  clock: g => { g.ball(8, 9, 5, 5, [R[2], R[3], R[4]]); g.ball(8, 9, 3.4, 3.4, [A[1], A[2]]); g.r(8, 7, 1, 3, INK); g.r(8, 9, 2, 1, INK); g.r(4, 3, 3, 2, R[4]); g.r(9, 3, 3, 2, R[4]); },
  oldradio: g => { g.box(2, 5, 12, 8, B[2], B[4], B[5]); g.r(4, 7, 5, 4, INK); g.r(4, 8, 5, 1, B[5]); g.r(11, 7, 2, 1, R[5]); g.p(11, 10, S[6]); g.l(11, 5, 14, 1, S[5]); },
  samobroke: g => { g.ball(8, 8, 4.6, 5, [R[1], R[2], R[3], R[4]]); g.r(6, 2, 4, 2, R[3]); g.r(2, 6, 2, 4, R[2]); g.r(5, 13, 6, 1, R[2]); g.l(7, 5, 10, 10, INK); },
  oldcoat: g => { g.r(4, 3, 8, 10, S[3]); g.r(2, 4, 3, 7, S[2]); g.r(11, 4, 3, 7, S[2]); g.r(8, 3, 1, 10, S[1]); g.r(5, 9, 2, 2, B[3]); g.r(10, 6, 1, 2, S[1]); },
  bottle: g => { g.r(6, 6, 5, 8, G[3]); g.r(6, 6, 1, 8, G[5]); g.r(7, 2, 3, 4, G[4]); },
  matryoshka: g => { g.ball(8, 10, 4.6, 4.6, [E[1], E[2], E[3]]); g.ball(8, 4.6, 3.2, 3.2, [E[1], E[2], E[3]]); g.r(7, 3, 3, 3, K[3]); g.p(7, 4, INK); g.p(9, 4, INK); g.r(7, 9, 3, 3, R[5]); g.p(8, 10, E[2]); },
  medal: g => { g.r(5, 1, 6, 5, E[2]); g.r(7, 1, 2, 5, R[5]); g.ball(8, 10, 4, 4, [R[3], R[4], R[5], R[6]]); g.r(7, 9, 3, 3, E[2]); },
  toy: g => { g.ball(8, 10, 4, 4, [B[3], B[4], B[5]]); g.ball(8, 5, 3, 3, [B[3], B[4], B[5]]); g.p(5, 2, B[4]); g.p(11, 2, B[4]); g.p(7, 5, INK); g.p(9, 5, INK); g.r(7, 6, 2, 1, INK); g.p(8, 11, E[2]); },
  tail: g => { g.l(3, 13, 7, 9, K[1]); g.l(7, 9, 12, 7, K[1]); g.l(12, 7, 13, 3, K[2]); g.l(4, 13, 8, 9, K[2]); },
  dust: g => { g.ball(8, 10, 5, 3, ['#5b4d3e', '#b39c74', '#dccb9e']); g.p(5, 5, '#dccb9e'); g.p(9, 3, '#dccb9e'); g.p(11, 6, '#b39c74'); },
  heart: g => { g.ball(8, 8, 5, 5.5, [G[1], G[2], G[4], X[0]]); g.r(7, 5, 3, 4, X[1]); g.p(8, 6, X[2]); g.l(8, 2, 10, 4, G[3]); g.l(5, 12, 3, 14, G[3]); },
  tape: g => { g.box(2, 4, 12, 8, S[0], S[2], S[4]); g.r(4, 5, 8, 3, A[2]); g.ball(5.5, 9.5, 1.6, 1.6, [S[6]]); g.ball(10.5, 9.5, 1.6, 1.6, [S[6]]); g.r(5, 6, 6, 1, E[2]); },
};
function packet(g, a, b) { g.r(4, 3, 8, 11, A[1]); g.r(4, 3, 8, 1, A[2]); g.r(11, 3, 1, 11, A[0]); g.r(4, 5, 8, 1, A[0]); g.ball(8, 9.5, 2.6, 2.6, [a, a, b]); }
Object.assign(D, ICONS2, ICONS3, ICONS4, ICONS5, ICONS6, ICONS7, ICONS8, ICONS9, ICONS14, ICONS16, ICONS17, { s_onion: g => packet(g, R[4], G[5]), s_beet: g => packet(g, '#93325a', G[4]) });
const M = { bunk: 'bunk', table: 'table', bench: 'bench', ...Object.fromEntries(['still', 'press', 'rack', 'drip', 'pigpen', 'bags', 'flood', 'trap', 'lights', 'fern', 'books', 'gramo', 'tree', 'banner', 'chess', 'fish', 'pclock', 'drawing', 'bluerug', 'net', 'loco', 'orchid'].map(k => [k, k])), crate: 'crate', lamp: 'lamp', growlamp: 'growlamp', pedalgen: 'pedalgen', dieselgen: 'dieselgen', purifier: 'purifier', fan: 'fan', samovar: 'samovar', rug: 'rug', workbench: 'workbench' };
import { PROPS } from './props.js';
export function icons() {
  const out = {};
  for (const k in D) out[k] = sprite(16, 16, D[k]);
  for (const k in M) { // machines use a scaled picture of themselves
    const src = PROPS[M[k]].f()[0], f = Math.min(16 / src.width, 16 / src.height), c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const w = Math.round(src.width * f), h = Math.round(src.height * f); x.drawImage(src, (16 - w) >> 1, (16 - h) >> 1, w, h); out['m_' + k] = c;
  }
  return out;
}
