// Creatures of the tunnels. Each entry gives animation frames facing right; left is a mirror image.
import { S, B, R, G, C, E, K, A, X, U, INK } from '../palette.js';
import { sprite, flip } from './kit.js';
import { beasts } from './beasts.js';
import { deepBeasts } from './props6.js';
import { cityBeasts } from './props7.js';
import { wildBeasts } from './props8.js';

const PALE = ['#1f1a1d', '#3a3034', '#5e5052', '#87766f', '#b09d8c', '#d2c3ab'];
const FUR = ['#130f10', '#221a1a', '#352927', '#4c3b35', '#665047', '#85695a'];
const BOG = ['#0d1617', '#17282a', '#25403c', '#3b5c4c', '#5c7f5e', '#8aa677'];
const MOTH = ['#1c1819', '#38302b', '#5b4d3e', '#857256', '#b39c74', '#dccb9e'];

const rat = f => sprite(22, 14, g => {
  const s = [0, 1, 0, -1][f];
  g.l(1, 6 + s, 6, 9, K[0]); g.p(0, 5 + s, K[0]);
  g.ball(10, 7.5, 6, 4, FUR); g.ball(16, 7.5, 3.5, 3, FUR, 0.05); g.r(18, 8, 2, 2, FUR[3]); g.p(20, 8, K[2]);
  g.r(14, 3, 2, 2, K[1]); g.p(17, 6, E[3]);
  g.r(7 + s, 11, 2, 2, K[0]); g.r(13 - s, 11, 2, 2, K[0]); g.p(18, 10, A[2]);
});
// Slepets, "the blind one": no eyes, only a mouth and long arms.
const blind = (f, mode) => sprite(30, 32, g => {
  const s = [0, 1, 0, -1][f], y = mode === 'sleep' ? 5 : Math.abs(s);
  g.r(10 + s * 2, 23, 4, 7, PALE[2]); g.r(16 - s * 2, 23, 4, 7, PALE[1]); g.r(10 + s * 2, 29, 5, 2, PALE[1]); g.r(16 - s * 2, 29, 5, 2, PALE[1]);
  g.ball(14, 18 + y, 7, 8, PALE); for (let i = 0; i < 3; i++) g.l(11, 16 + y + i * 3, 17, 15 + y + i * 3, PALE[2]);
  g.ball(19, 8 + y, 5.5, 6, PALE, 0.05);
  if (mode === 'attack') { g.r(20, 7 + y, 5, 6, E[0]); g.r(20, 7 + y, 5, 1, A[2]); g.r(21, 12 + y, 4, 1, A[2]); g.p(22, 8 + y, A[2]); }
  else { g.r(20, 11 + y, 5, 1, E[1]); g.p(21, 10 + y, A[1]); g.p(23, 10 + y, A[1]); }
  g.r(17, 6 + y, 5, 2, PALE[2]); g.p(16, 4 + y, PALE[5]); g.r(14, 7 + y, 1, 3, PALE[1]);
  const arm = mode === 'attack' ? [[10, 14 + y, 20, 17 + y], [20, 17 + y, 28, 12 + y]] : [[10, 14 + y, 8 - s, 21 + y], [8 - s, 21 + y, 11 - s * 2, 28]];
  for (const [a, b, c, d] of arm) { g.l(a, b, c, d, PALE[3]); g.l(a + 1, b, c + 1, d, PALE[4]); g.l(a + 2, b, c + 2, d, PALE[2]); }
  const e = arm[1]; g.p(e[2] + 1, e[3] + 1, A[2]); g.p(e[2] + 3, e[3], A[2]);
});
const moth = f => sprite(26, 20, g => {
  const up = [0, 3, 6, 3][f];
  for (const d of [-1, 1]) { const cx = 13 + d * 6; g.ball(cx, 8 + (up - 3) * 0.6, 5.5, 6 - Math.abs(up - 3) * 0.6, MOTH, -0.1); g.r(cx - 1, 7 + ((up - 3) >> 1), 2, 2, E[2]); g.ball(13 + d * 4, 13, 3.4, 3, MOTH, -0.22); }
  g.ball(13, 10, 2.6, 6, MOTH, 0.02); g.p(12, 6, R[5]); g.p(14, 6, R[5]); g.l(11, 4, 9, 1, MOTH[3]); g.l(15, 4, 17, 1, MOTH[3]);
});
// Vodyanoy, the old man of the water.
const vod = (f, mode) => sprite(56, 50, g => {
  const s = [0, 1, 0, -1][f], y = mode === 'rise' ? 14 : 0;
  g.ball(28, 34 + y, 22, 16, BOG, -0.05); g.ball(28, 20 + y + s, 14, 13, BOG, 0.02);
  g.ball(18, 16 + y + s, 3, 3, ['#23220f', '#6c6a22', '#c9c544', '#f2f0a0'], 0.1); g.ball(38, 16 + y + s, 3, 3, ['#23220f', '#6c6a22', '#c9c544', '#f2f0a0'], 0.1); g.r(18, 15 + y + s, 1, 3, INK); g.r(38, 15 + y + s, 1, 3, INK);
  const open = mode === 'attack' ? 9 : 3; g.r(18, 23 + y + s, 20, open, E[0]); for (let i = 0; i < 6; i++) { g.r(19 + i * 3, 23 + y + s, 1, 2, A[2]); if (open > 4) g.r(20 + i * 3, 21 + open + y + s, 1, 2, A[2]); }
  for (let i = 0; i < 9; i++) { const xx = 15 + i * 3.2, len = 9 + ((i * 7) % 6); g.l(xx, 27 + y + (open >> 1), xx + (i - 4) * 0.5 + s, 27 + len + y, i & 1 ? G[3] : G[2]); }
  for (const d of [-1, 1]) { const ax = 28 + d * 19, ay = mode === 'attack' ? 20 : 36; g.l(28 + d * 13, 30 + y, ax, ay + y, BOG[3]); g.l(28 + d * 13, 31 + y, ax, ay + 1 + y, BOG[4]); g.l(28 + d * 13, 32 + y, ax, ay + 2 + y, BOG[2]); g.r(ax - 2, ay + y, 5, 4, BOG[4]); g.p(ax - 2, ay + 4 + y, A[1]); g.p(ax, ay + 4 + y, A[1]); g.p(ax + 2, ay + 4 + y, A[1]); }
  g.p(24, 11 + y, X[1]); g.p(31, 9 + y, X[1]); g.p(16, 32 + y, X[1]); g.p(40, 38 + y, X[1]);
  if (y) g.clr(0, 46, 56, 4);
});
const CAT = { b: '#4e2f1c', c: '#8f5a2e', d: '#b97b3f', e: '#dcc199', y: X[2] };
const SIT = ['', '.........b...b', '.........cb.bc', '.........ccccc', '.........dcbcd', '.........cycyc', '......ccccdedc', '.....cdbdcceec', '....ccdbccceed', '....cbdccbceed', '.c..cbdccbceed', '.cb.ccbcccbcee', '..cccccccbccee'];
const WALK = ['', '............b..b', '.c..........cbbc', '.c..........cccc', '.cb.........cycy', '..cbccbccbcccdee', '...ccbccbccbccd', '...cdbcdbcdbcc', '...cccccccccc', '....eeddddee'];
const cat = (f, mode) => sprite(18, 14, g => {
  (mode === 'sit' ? SIT : WALK).forEach((r, y) => [...r].forEach((k, x) => CAT[k] && g.p(x, y, CAT[k]))); if (mode === 'sit') return;
  const s = [0, 1, 0, -1][f]; for (const [x, c] of [[4 + s, 'c'], [6 - s, 'b'], [10 + s, 'c'], [12 - s, 'b']]) g.r(x, 9, 1, 4, CAT[c]);
});
const set = fn => { const r = [0, 1, 2, 3].map(fn); return { r, l: r.map(flip) }; };
export function creatures() {
  return {
    ...beasts(set), ...deepBeasts(set), ...cityBeasts(set), ...wildBeasts(set),
    rat: { walk: set(rat) },
    blind: { walk: set(f => blind(f)), sleep: set(() => blind(0, 'sleep')), attack: set(f => blind(f, 'attack')) },
    moth: { walk: set(moth) },
    vod: { walk: set(f => vod(f)), rise: set(f => vod(f, 'rise')), attack: set(f => vod(f, 'attack')) },
    cat: { walk: set(f => cat(f)), sit: set(() => cat(0, 'sit')) },
  };
}
