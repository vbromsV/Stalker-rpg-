// Every person is built from the same body, dressed differently. Sheet layout: 3 directions (down, up, right) x 4 steps.
import { S, B, R, G, C, U, E, K, A, INK } from '../palette.js';
import { canvas, sprite, flip } from './kit.js';

export const PW = 18, PH = 26;
function body(g, o, dir, f) {
  const sk = K[o.skin ?? 2], sk2 = K[(o.skin ?? 2) - 1] || K[0], co = o.coat || B, ci = o.ci ?? 3, c = co[ci], cd = co[ci - 1] || INK, ch = co[ci + 1] || c;
  const pt = o.pants || S[2], pt2 = o.pants2 || S[1], bt = o.boots || B[1], hr = o.hair || B[2], hr2 = o.hair2 || B[1];
  const up = f === 1 || f === 3 ? 1 : 0, y = 2 - up + 1;
  // legs
  const step = f === 1 ? 1 : f === 3 ? -1 : 0;
  if (dir === 2) {
    const a = step * 2;
    g.r(7 - (a > 0 ? 1 : 0) + (a < 0 ? 1 : 0), 18, 3, 4, pt2); g.r(6 - a + (a ? 0 : 1), 21, 4, 2, bt);
    g.r(8 + (a > 0 ? 1 : 0) - (a < 0 ? 1 : 0), 18, 3, 4, pt); g.r(8 + a, 21, 4, 2, bt); g.p(8 + a, 21, B[2]);
  } else {
    g.r(5, 18, 3, step > 0 ? 3 : 4, pt); g.r(10, 18, 3, step < 0 ? 3 : 4, pt2); g.r(5, step > 0 ? 20 : 21, 3, 2, bt); g.r(10, step < 0 ? 20 : 21, 3, 2, bt);
    if (o.skirt) { g.r(4, 17, 10, 4, cd); g.r(5, 17, 6, 4, c); }
  }
  // torso
  if (dir === 2) {
    g.r(5, y + 10, 8, 8, c); g.r(5, y + 10, 2, 8, cd); g.r(11, y + 11, 1, 5, ch); g.r(5, y + 15, 8, 1, cd);
    if (o.pack) { g.r(2, y + 9, 4, 7, B[3]); g.r(2, y + 9, 1, 7, B[4]); g.r(2, y + 12, 4, 1, B[2]); g.r(2, y + 8, 4, 1, G[3]); }
    g.r(7 + step, y + 11, 3, 5, cd); g.r(7 + step, y + 11, 1, 5, c); g.r(7 + step * 2, y + 16, 3, 2, o.glove || sk);
  } else {
    g.r(4, y + 10, 10, 8, c); g.r(12, y + 11, 2, 7, cd); g.r(4, y + 10, 3, 1, ch); g.r(5, y + 11, 1, 4, ch); g.r(4, y + 15, 10, 1, cd);
    g.r(3, y + 11 + (step > 0 ? 0 : 0), 2, 5 - (step > 0 ? 1 : 0), c); g.r(13, y + 11, 2, 5 - (step < 0 ? 1 : 0), cd);
    g.r(3, y + 16 - (step > 0 ? 1 : 0), 2, 2, o.glove || sk); g.r(13, y + 16 - (step < 0 ? 1 : 0), 2, 2, o.glove || sk2);
    if (dir === 0) { g.r(8, y + 11, 1, 6, cd); if (o.armor) { g.r(5, y + 11, 8, 4, S[3]); g.r(5, y + 11, 8, 1, S[4]); g.r(6, y + 13, 2, 2, S[2]); g.r(10, y + 13, 2, 2, S[2]); } if (o.apron) { g.r(6, y + 12, 6, 6, A[1]); g.r(6, y + 12, 6, 1, A[2]); } }
    else if (o.pack) { g.r(5, y + 9, 8, 7, B[3]); g.r(5, y + 9, 8, 1, G[3]); g.r(5, y + 10, 1, 6, B[4]); g.r(6, y + 13, 6, 1, B[2]); g.r(8, y + 13, 2, 2, B[5]); }
  }
  if (o.scarf) { g.r(5, y + 9, 8, 2, o.scarf); if (dir === 0) g.r(10, y + 10, 2, 4, o.scarf); }
  // head
  const hy = y;
  g.r(5, hy + 2, 8, 8, sk); g.r(5, hy + 9, 8, 1, sk2);
  if (dir === 0) {
    g.r(12, hy + 4, 1, 5, sk2); g.p(7, hy + 6, INK); g.p(10, hy + 6, INK); g.p(7, hy + 5, sk2); g.p(10, hy + 5, sk2);
    if (o.beard) { g.r(5, hy + 7, 8, 3, o.beard); g.r(6, hy + 10, 6, 1, o.beard); g.r(8, hy + 7, 2, 1, sk2); }
    if (o.glasses) { g.r(6, hy + 5, 3, 3, S[1]); g.r(9, hy + 5, 3, 3, S[1]); g.p(7, hy + 6, C[5]); g.p(10, hy + 6, C[5]); }
  } else if (dir === 2) { g.r(5, hy + 4, 3, 5, hr); g.p(11, hy + 6, INK); g.p(13, hy + 7, sk); if (o.beard) { g.r(9, hy + 7, 4, 3, o.beard); g.r(9, hy + 10, 3, 1, o.beard); } }
  else g.r(5, hy + 3, 8, 6, hr);
  // hair and hats
  const hat = o.hat;
  if (!hat || hat === 'hair' || hat === 'bun') {
    g.r(5, hy + 1, 8, 3, hr); g.r(6, hy, 6, 1, hr); g.r(6, hy + 1, 3, 1, hr2 === B[1] ? B[3] : hr2); if (dir !== 1) { g.r(4, hy + 2, 1, 5, hr); if (dir === 0) g.r(13, hy + 2, 1, 5, hr); }
    if (hat === 'bun') { g.r(7, hy - 1, 4, 2, hr); if (dir === 1) g.r(7, hy + 2, 4, 3, hr2); }
    if (o.long) { g.r(4, hy + 3, 2, 8, hr); if (dir !== 2) g.r(12, hy + 3, 2, 8, hr); if (dir === 1) g.r(5, hy + 3, 8, 8, hr); }
  } else if (hat === 'ushanka') {
    const h = o.hatc || B; g.r(5, hy, 8, 2, h[3]); g.r(4, hy + 2, 10, 2, h[4]); g.r(4, hy + 2, 4, 1, h[5]); if (dir === 0) { g.r(4, hy + 4, 1, 4, h[4]); g.r(13, hy + 4, 1, 4, h[3]); g.p(8, hy + 2, E[3]); g.p(9, hy + 2, E[3]); } else if (dir === 2) g.r(5, hy + 4, 3, 4, h[4]); else { g.r(4, hy + 4, 10, 3, h[3]); }
  } else if (hat === 'hood') {
    const h = o.hatc || co, i = o.hi ?? ci; g.r(5, hy, 8, 3, h[i]); g.r(4, hy + 1, 2, 9, h[i]); g.r(6, hy, 4, 1, h[i + 1] || h[i]); if (dir === 0) { g.r(12, hy + 1, 2, 9, h[i - 1]); g.r(6, hy + 3, 6, 1, h[i - 1]); } else if (dir === 1) g.r(5, hy + 1, 8, 9, h[i]); else g.r(5, hy + 2, 4, 8, h[i]);
  } else if (hat === 'helmet') { g.r(5, hy, 8, 2, S[4]); g.r(4, hy + 1, 10, 3, S[3]); g.r(6, hy, 3, 1, S[5]); g.r(4, hy + 3, 10, 1, S[2]); if (dir === 0) { g.r(8, hy + 1, 2, 2, R[6]); } }
  else if (hat === 'cap') { const h = o.hatc || U; g.r(5, hy, 8, 3, h[1]); g.r(6, hy, 5, 1, h[2]); if (dir === 0) g.r(4, hy + 3, 10, 1, h[0]); else if (dir === 2) g.r(9, hy + 3, 6, 1, h[0]); }
  else if (hat === 'kerchief') { const h = o.hatc || E; g.r(5, hy, 8, 3, h[2]); g.r(4, hy + 1, 1, 8, h[2]); g.r(13, hy + 1, 1, 8, h[1]); g.r(6, hy, 4, 1, h[3]); if (dir === 1) g.r(5, hy + 2, 8, 8, h[2]); if (dir === 2) g.r(5, hy + 2, 3, 7, h[2]); if (dir === 0) g.r(7, hy + 10, 4, 1, h[1]); }
  else if (hat === 'balaclava') { const h = o.hatc || S; g.r(5, hy, 8, 10, h[2]); g.r(6, hy, 4, 1, h[3]); if (dir === 0) { g.r(6, hy + 5, 6, 2, sk); g.p(7, hy + 6, INK); g.p(10, hy + 6, INK); } if (dir === 2) { g.r(10, hy + 5, 3, 2, sk); g.p(11, hy + 6, INK); } }
  if (o.mask && dir !== 1) {
    if (dir === 0) { g.r(5, hy + 4, 8, 6, S[1]); g.r(6, hy + 5, 2, 2, C[4]); g.r(10, hy + 5, 2, 2, C[4]); g.p(6, hy + 5, C[5]); g.p(10, hy + 5, C[5]); g.r(7, hy + 8, 4, 3, S[4]); g.r(8, hy + 9, 2, 1, S[2]); }
    else { g.r(8, hy + 4, 5, 6, S[1]); g.r(10, hy + 5, 2, 2, C[4]); g.r(12, hy + 8, 3, 2, S[4]); }
  }
}
const cache = new Map();
export function person(o) {
  const key = JSON.stringify(o); let s = cache.get(key); if (s) return s;
  s = [0, 1, 2].map(d => [0, 1, 2, 3].map(f => sprite(PW, PH, g => body(g, o, d, f))));
  s.push(s[2].map(flip)); cache.set(key, s); return s; // [down, up, right, left][step]
}
// A larger face for the dialogue box, drawn from the same choices.
export function portrait(o) {
  const src = person(o)[0][0], [c, x] = canvas(16, 16); x.drawImage(src, 1, 1, 16, 15, 0, 1, 16, 15); return c;
}
