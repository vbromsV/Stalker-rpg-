// Kuznechnaya: only tunnels. Two tracks around a narrow platform, a siding in the north, a drain in the south, short passages, and an escalator that came down. People live along the walls. Nothing big fits in here.
import { T, hash2 } from './util.js';
import { S, B, INK } from './palette.js';
import { M, W, sign, stain, scrawl } from './art/bake.js';
import { BITS } from './art/capital.js';
import { PROPS } from './art/props.js';
import { Map0 } from './maps.js';
import { FOLK, HANDS } from './data/forge.js';
const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c);
const along = w => w.slice(1).flatMap(([x, y], i) => { const [a, b] = w[i], n = Math.ceil(Math.hypot(x - a, y - b) / 0.6) || 1; return Array.from({ length: n + 1 }, (_, k) => [a + (x - a) * k / n, b + (y - b) * k / n]); }); // a way that somebody walks
export const spline = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const t = k / 16, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([q(0), q(1)]); } } o.push(p[p.length - 1]); return o; };
// a tube that bends, cut out smoothly
export const bend = (m, p, r, mat) => { const P = spline(p), old = Uint8Array.from(m.wall); m.curves ||= []; m.bent ||= new Uint8Array(m.w * m.h); m.path(P, r, mat); for (let i = 0; i < old.length; i++) if (old[i] && !m.wall[i]) m.bent[i] = 1; const px = []; for (let i = 1; i < P.length; i++) for (let k = 0; k < 8; k++) px.push([(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / 8) * T, (P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / 8) * T]); m.curves.push({ pts: px, r: r * T, mat }); return m; };
// rails that bend with it
export const crail = pts => x => { const P = spline(pts).map(q => [q[0] * T, q[1] * T]), L = []; let acc = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.hypot(c - a, d - b), ux = (c - a) / n, uy = (d - b) / n; for (let k = 0; k < n; k += 0.5) L.push([a + ux * k, b + uy * k, ux, uy, acc + k]); acc += n; } let last = -9; const dot = (a, b, c, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
  for (const [a, b, ux, uy, s] of L) if (s - last > 8) { last = s; if (h2(s, 3) < 0.07) continue; for (let k = -10; k <= 10; k++) { dot(a - uy * k, b + ux * k + 1, INK, 3, 3); } for (let k = -10; k <= 10; k++) dot(a - uy * k, b + ux * k, h2(s, k) > 0.7 ? B[2] : B[3], 3, 2); } for (const o of [-6, 6]) for (const [a, b, ux, uy, s] of L) { dot(a - uy * o, b + ux * o + 1, INK, 2, 2); } for (const o of [-6, 6]) for (const [a, b, ux, uy, s] of L) dot(a - uy * o, b + ux * o, h2(s / 9, o) > 0.6 ? S[4] : S[5], 2, 1); };
const RINGS = 25;
// the lining of the tube shows on both sides of the track bed: rings, seams, bolts and old water
export const lining = tubes => (x, map, { w, h, solid }) => { const near = new Float32Array(w * h).fill(9), along = new Float32Array(w * h); for (const { p, r } of tubes) { const q = spline(p); let s = 0; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, d] = q[i], n = Math.hypot(c - a, d - b) * T, ux = (c - a) * T / n, uy = (d - b) * T / n; for (let k = 0; k < n; k += 0.5) for (let o = -r * T - 2; o <= r * T + 2; o += 0.5) { const X = Math.round(a * T + ux * k - uy * o), Y = Math.round(b * T + uy * k + ux * o), v = Math.abs(o) / (r * T); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const z = Y * w + X; if (v < near[z]) { near[z] = v; along[z] = s + k; } } s += n; } }
  const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0, z = 0; z < w * h; i += 4, z++) { const v = near[z]; if (v > 1.1 || solid[z]) continue; const s = along[z] % RINGS; let f = 1; if (v > 0.6) { const t = Math.min(1, (v - 0.6) / 0.4), L = 58 - t * 22 + (s < 1.5 ? -30 : s < 3 ? 16 : 0) + (h2(z % w >> 1, z / w >> 1, 4) - 0.5) * 9, q = v < 0.64 ? 0.5 : 0.86; if (v < 0.635) { f = 0.55; } else { d[i] = d[i] * (1 - q) + L * 0.93 * q; d[i + 1] = d[i + 1] * (1 - q) + L * q; d[i + 2] = d[i + 2] * (1 - q) + L * 1.13 * q; if (s > 5 && s < 7 && (v * 40 | 0) % 6 === 0) f = 1.5; } } else f = 0.8 + (0.6 - v) * 0.25; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; } x.putImageData(im, 0, 0); };

export function kuzn(state) {
  const back = state?.metro?.rustrun?.open?.cave2, m = new Map0('kuzn', 100, 62, 909), P = PROPS;
  Object.assign(m, { name: 'Kuznechnaya', sub: 'Rust Line. The truce.', safe: 1, amb: [0.128, 0.132, 0.162], tone: 'forge', key: 'kuzn3' + (back ? 'b' : ''), spawn: { west: [4, 31.2], south: [4, 45.4] } });
  m.style(0, 0, 100, 62, W.LINING); m.open = (x, y) => x < 2 && ((y >= 28 && y < 34) || (back && y >= 43 && y < 48));
  const TU = {
    north: { p: [[0, 31], [5, 31], [10, 30.7], [17, 28.4], [27, 24.6], [40, 23.6], [54, 23.6], [66, 22.4], [77, 19.4], [87, 21], [93, 27], [93.6, 34], [88, 40], [78, 42.4], [66, 40.4], [54, 38.8], [40, 38.8], [28, 40.4], [16, 44.4], [6, 45.4], ...(back ? [[0, 45.4]] : [])], r: 2.35, k: M.GRAV },
    hall: { p: [[29, 31.4], [40, 31.2], [52, 31.2], [64, 31.4]], r: 2.05, k: M.CONC },
    siding: { p: [[24, 25.6], [29, 18.6], [38, 13.6], [50, 11.8], [61, 13.4], [70, 19.6]], r: 2.05, k: M.DIRT },
    drain: { p: [[22, 42.4], [26, 49], [36, 53.6], [49, 54.6], [61, 52], [70, 42.4]], r: 1.75, k: M.CONC },
    cut: { p: [[12, 30.4], [13.6, 37], [12.6, 44.6]], r: 1.5, k: M.DIRT }, vent: { p: [[50, 12], [49, 17.6], [51.6, 23]], r: 1.1, k: M.CONC }, vent2: { p: [[46, 39], [44, 46.4], [46, 54]], r: 1.1, k: M.CONC }, tip: { p: [[63, 31.4], [70, 30.6], [77, 31.4]], r: 3, k: M.DIRT }, far: { p: [[77, 31.4], [84, 31], [92, 30.6]], r: 1.4, k: M.DIRT } };
  for (const k in TU) bend(m, TU[k].p, TU[k].r, TU[k].k);
  // short passages between the platform and the tracks; no two opposite each other
  for (const [x, a, b, r] of [[34, 24, 31, 1.15], [45, 24, 31, 1.15], [57, 24, 31, 1.15], [38, 31, 38.6, 1.15], [51, 31, 38.6, 1.15], [61.4, 31, 39, 1.05]]) bend(m, [[x, a], [x + (r > 1.1 ? 0.5 : 0), (a + b) / 2], [x, b]], r, M.CONC);
  // niches, one person deep
  for (const [x, y, w, h] of [[29.4, 28.6, 4, 3], [53, 27.4, 4, 3], [40, 27.4, 3, 3], [55, 34, 3, 3], [21, 20.4, 5, 3], [70, 36, 4, 3], [31, 34.4, 3, 3], [83, 16.6, 5, 3], [34, 49, 4, 3], [55, 48.6, 4, 3]]) bend(m, [[x + 1, y + 1], [x + w - 1, y + 1.4]], 1.3, M.CONC);
  m.style(64, 24, 16, 6, W.ROCK);
  const at = (k, x, side = -1, off = 0.55) => { const q = spline(TU[k].p); let b = null; for (let i = 1; i < q.length; i++) { if (k === 'north' && (x < 0 ? q[i][1] < 34 : q[i][1] > 36 && i > q.length * 0.5)) continue; const e = Math.abs(q[i][0] - Math.abs(x)); if (!b || e < b[0]) b = [e, i]; } const [a, c] = q[b[1] - 1], [d, e] = q[b[1]], n = Math.hypot(d - a, e - c) || 1; let nx = -(e - c) / n, ny = (d - a) / n; if (ny < 0) { nx = -nx; ny = -ny; } const o = side * TU[k].r + (side < 0 ? 1 : -1) * off; return [d + nx * o, e + ny * o]; };
  m.track = [[0, 31 * T], [9 * T, 31 * T]]; m.carAt = { west: 3.2 }; const put = (p, x, y) => m.put(p, x, y), N = (k, l) => l.forEach(([p, x, off = 0.8]) => put(p, ...at(k, x, -1, off))), Z = (k, l) => l.forEach(([p, x, off = 0.15]) => put(p, ...at(k, x, 1, off)));
  // the way in, along the track
  put('qHook', 7.4, 29.4); put('flagpole', 3.4, 29.2); N('north', [['qR0', 19], ['qV1', 14.4, 2.1]]); Z('north', [['bagsX', 8, 0.3], ['turnstile', 11, 0.5], ['qJ2', 18], ['qM0', 22.4, 0.3]]);
  // the north track: a train that never left, and those who live in it
  put('qWag', 41, 22.7); N('north', [['qS1', 28.6], ['qR1', 53.4], ['qS4', 58.4], ['kcase0', 62.4], ['qV2', 65.4, 2.1]]); Z('north', [['qJ0', 31], ['qJ4', 38], ['barrel', 41, 0.2], ['ktyre', 49], ['qM1', 53, 0.3], ['qJ1', 60]]);
  // the platform: nobody's
  N('hall', [['qN0', 32.6, 0.4], ['qN1', 48.4, 0.4], ['qN2', 62.4, 0.4]]); m.put('front11', 37, 29.9, { id: 'frontboard' }).put('vice', 39, 29.4).put('workbench', 60.6, 30); put('qFire', 54.8, 29.2); m.put('qMama', 51.8, 30.2, { id: 'bighammer' }); put('qTab2', 43.4, 32.2); put('qSit1', 41.6, 33); put('qSit2', 44, 33.1); put('qSit3', 45.8, 32.9); put('qSos', 47.6, 32.6); put('qIgn', 41.4, 28.4); m.put('qPed', 57, 33.2, { id: 'lathe' }); put('sboard', 34.4, 30); put('qRag', 31, 29.4); put('kbl1', 59.4, 32.6);
  // the escalators came down, and everything above them
  put('qTip2', 70.4, 30.4); put('qTip2', 74.6, 32.9); put('qJ3', 67, 29.6); put('qJ5', 67.4, 33); put('collapse', 76.6, 29.8); put('cave9', 72.6, 28.9); [[68.6, 31.4], [71.4, 32], [66.2, 32.4], [77.4, 31.6]].forEach(([x, y], i) => m.put('scrap', x, y, { id: 's' + (i + 1) }));
  // the Deserters, in the siding
  N('siding', [['qS0', 33], ['tent', 37.6, 0.9], ['qR2', 43.4], ['tent', 53.6, 0.9], ['qS8', 58.4], ['cot', 47.4, 1], ['cot', 62.6, 1]]); Z('siding', [['qM0', 36, 0.3], ['qJ1', 41], ['qSos', 45.4, 0.7], ['qM2', 55, 0.3], ['flagD', 31.2, 0.4]]); put('qV3', ...at('siding', 28.6, -1, 1.5)); put('ktarp3', 40, 14);
  // the Column, where the track turns
  N('north', [['kcase1', 71], ['kcase0', 73], ['kcase2', 75], ['desk11', 78.6, 1], ['ycots', 84, 0.9], ['flagK', 81, 0.6]]); Z('north', [['bagsX', 72, 0.3], ['hogX', 68, 0.5], ['armcrate', 78, 0.2], ['bagsX', 83, 0.4]]); put('qV1', 90, 25.6); put('bagsX', 91.4, 33.4); put('kcase1', 94.6, 28); put('crate', 94.4, 31);
  // the south track, and those who belong to nobody
  const L = (l, s) => l.forEach(([p, x, off]) => put(p, ...at('north', -x, s, off ?? (s < 0 ? 0.8 : 0.15)))); L([['qR1', 32], ['qS2', 41.6], ['hcofE', 47.6], ['hcofJ', 50.2], ['qS6', 56], ['qR0', 66], ['qS7', 75.6], ['qS3', 21.4], ['qS9', 84.6]], -1); L([['qJ2', 34], ['qM3', 40, 0.3], ['qSos', 44, 0.8], ['qJ0', 53], ['qM1', 58, 0.3], ['ktyre', 63], ['qJ5', 73], ['barrel', 78, 0.2], ['qJ4', 27], ['qM2', 18, 0.3], ['qJ1', 83]], 1); put('qV2', ...at('north', -70, -1, 2.1)); put('qJ3', 8.6, 46.8);
  // the Finders, in the drain
  N('drain', [['ybags', 33, 0.7], ['qS5', 40], ['shack', 50, 0.9], ['cage', 57.4, 0.9], ['qS1', 63]]); Z('drain', [['heap', 37, 0.1], ['hsofa', 45, 0.2], ['kh_boots', 52, 0.1], ['telly', 55, 0.1], ['kbike', 60, 0.1], ['flagB', 30, 0.4]]); put('qV3', ...at('drain', 27, -1, 1.4)); put('qSos', ...at('drain', 47.6, -1, 1.7));
  // light where somebody has bothered
  for (const [x, y] of [[13.4, 29.6], [25, 25.4], [33.4, 26.6], [46.2, 25.6], [56, 25.4], [68.6, 21.4], [80, 19.4], [88.4, 23], [94.8, 34.6], [83, 42.6], [71.4, 41.6], [59, 39.6], [48.8, 40.4], [36.6, 40.4], [24, 43.4], [13, 38], [35.4, 15.4], [48.4, 13], [60, 14.4], [34, 54], [43, 55.8], [54.6, 54.4], [66, 48.4], [66, 30.4], [73, 31.6], [82, 31.6], [59.4, 30.6]]) put('lantern', x, y);
  for (const [x, y] of [[39, 31], [49.6, 31]]) put('bulb', x, y); put('lampline', 45, 26.4); put('ktarp1', 28, 40.6); put('ktarp0', 62, 40); put('ktarp1', 56, 24.6); put('ktarp3', 84, 41.6); put('redlamp', 3.6, 29); put('redlamp', 3.4, 43.6); put('redlamp', ...at('drain', 29, -1, 0.6)); put('bulb', 76.6, 19.6); put('lantern', 37.4, 23.4); put('lantern', 43.6, 38.2); put('lantern', 54, 12.2); put('lantern', 71, 20); put('lantern', 57.6, 53.2);
  // who is here tonight
  m.npc('bronya', 39.6, 31.6, { dir: 0 }).npc('ignat', 41.4, 29.6, { dir: 0 }).npc('zhanna', 59.6, 31.6, { dir: 0 }).npc('rust1', 51, 33, { dir: 2 }).npc('rust2', 54.4, 30.6, { dir: 1 }).npc('rust3', 9.4, 32, { dir: 3 }).npc('lyova', 47.6, 31.8).npc('inna', 37.6, 31, { dir: 0 });
  const stand = [...FOLK.flatMap(q => (Array.isArray(q[2][0]) ? along(q[2]) : [q[2]])), ...HANDS].map(([x, y]) => ({ x: x * T, y: y * T })).concat(m.npcs);
  // what lies along the edges
  const spots = []; for (const k in TU) { const q = spline(TU[k].p), r = TU[k].r; for (let i = 1; i < q.length; i++) { if (r < 1.6 && i % 6) continue; const [a, b] = q[i - 1], [c, d] = q[i], n = Math.hypot(c - a, d - b) || 1; for (const s of [-1, 1]) spots.push([c - (d - b) / n * s * (r - 0.55), d + (c - a) / n * s * (r - 0.55)]); } }
  let n = 0; for (let i = 0; i < 2600 && n < 170; i++) { const [a, b] = spots[h2(i, 1) * spots.length | 0], x = a + (h2(i, 2) - 0.5) * 0.6, y = b + (h2(i, 3) - 0.5) * 0.4, k = (y | 0) * m.w + (x | 0); if (m.wall[k] || x < 3 || m.props.some(p => { const q = P[p.p]?.solid || [-6, -4, 12, 4]; return x * T > p.x + q[0] - 9 && x * T < p.x + q[0] + q[2] + 9 && y * T > p.y + q[1] - 7 && y * T < p.y + 13; }) || stand.some(p => Math.hypot(p.x / T - x, p.y / T - y) < 1.1)) continue; put(n % 6 ? 'hb' + (h2(i, 7) * BITS.length | 0) : 'qJ' + (n / 6 % 6 | 0), x, y); n++; }
  if (!back) for (const [x, y] of [[4.6, 45], [5.4, 46.6], [4.4, 47.4]]) put('collapse', x, y); m.dec(lining(Object.values(TU)), crail(TU.north.p.slice(0, 13)), crail(TU.north.p.slice(13)), crail(TU.siding.p.slice(0, 4)));
  for (let i = 0; i < 70; i++) { const [x, y] = spots[h2(i, 51) * spots.length | 0]; m.dec(stain(x * T, y * T, 14 + h2(i, 53) * 26, [B[0], '#0b0d10', '#0d0b0a'][i % 3], 0.4, i)); }
  m.dec(scrawl(58.6 * T, 29.4 * T, 'NO SHOOTING', '#a8a694'), sign(1.2, 28.6 * T, 'KUZNECHNAYA', S[2]));
  m.exit(0, 28, 1.2, 6, 'rustrun', 'east', 'the tunnel'); if (back) m.exit(0, 43, 1.2, 5, 'rustrun', 'south', 'the back door'); return m;
}
