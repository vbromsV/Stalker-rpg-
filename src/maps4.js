// The Green Line, km 7: bent tunnels, and behind their lining the narrow ways of the people who ran them. What grows here grows where the water comes in, and not much of it.
import { T, hash2, rng } from './util.js';
import { M, W, sign, stain, scrawl, damp } from './art/bake.js';
import { S, B } from './palette.js';
import { BITS } from './art/capital.js';
import { PROPS as P } from './art/props.js';
import { Map0 } from './maps.js';
import { bend, crail, lining, spline } from './maps11.js';
import { GUESTS, LINE, SHIFT } from './data/metro.js';
import { CREW, DOOR, PLATE, ROOTS, SHELF } from './data/green.js';

const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c), PEOPLE9 = Object.values(CREW).flatMap(c => c.way || [c.at]);
export const period = day => Math.floor(((day || 1) - 1) / SHIFT);
// the service ways: narrow, square-cut, and each one starts in one tunnel and comes out in another
const SV = {
  relay: [[36.6, 16], [36, 21.6], [34, 25], [35, 31]], cabin: [[35.6, 23.6], [41, 23.4], [46, 23.8], [47.4, 18.6]], name: [[40, 8], [41.4, 11.6], [41, 16]],
  batt: [[70.6, 11.4], [71, 17.2], [78, 17.4], [85.6, 17], [87, 22.4]], mess: [[112, 16], [111.6, 22], [110, 28], [111.6, 35]], tool: [[111, 25.6], [105.4, 25.8], [101.6, 21.4]], wc: [[111, 24.6], [118, 24.4]],
  cable: [[42.6, 40.6], [52, 40.8], [62, 41.2], [72, 41.4], [81, 41.4]], sign: [[7.4, 40], [14, 39.6], [21, 39.4], [29, 41]], seep: [[29, 41], [32.6, 46], [33, 51]],
  store: [[53, 48], [53.6, 56.6], [52, 65.6]], filt: [[53.6, 57.4], [64, 57.6], [75, 57.6], [86, 57.4], [88.6, 50.6]], drop: [[75, 57.6], [76, 62], [75.4, 66]], hid: [[99, 52], [92.6, 57.6], [86, 57.4]],
  guard: [[14, 57], [14.4, 62.4], [22, 64.6], [31, 61.6]], east: [[114, 8], [121, 8.4], [126, 11.6], [125.2, 18]], under: [[110, 44], [113.6, 49], [107.6, 54]] };
const ROOM = [[30.4, 22, 5, 3.6, 'CONC'], [42, 23, 6, 3, 'WOOD'], [75.4, 15.6, 6, 3.4, 'CONC'], [104, 27, 6, 3.4, 'CONC'], [115.4, 23.6, 6, 3.6, 'TILE'], [17, 38.4, 6, 3.4, 'CONC'], [58.6, 56, 6, 3.6, 'CONC'], [68, 58, 6, 3.4, 'GRATE'], [80, 56, 6, 3.4, 'CONC'], [16, 62, 6, 3.6, 'WOOD'], [119.4, 7.4, 5.6, 3.6, 'GRATE'], [112, 47.4, 5.6, 3.6, 'CONC'], [56.6, 40, 4, 2.4, 'GRATE']];
// the tubes
const TU = {
  main: { p: [[0, 22], [9, 22], [20, 18.4], [31, 15.4], [42, 16.6], [52, 21], [63, 23.4], [76, 23], [90, 23], [101, 20.6], [111, 15.6], [121, 16], [128.6, 21]], r: 2.35, k: M.GRAV },
  low: { p: [[9, 22.4], [16, 28], [27, 32], [39, 32], [50, 29.4], [60, 24.4]], r: 2.2, k: M.GRAV },
  plat: { p: [[65, 29.4], [76, 29.2], [88, 29.2], [101, 29.4]], r: 2.1, k: M.TILE },
  south: { p: [[46, 31], [54, 34.4], [64, 35.6], [77, 35.4], [90, 35.4], [102, 36.6], [113, 35], [122, 29.4], [127.6, 22]], r: 2.35, k: M.GRAV },
  shelter: { p: [[22, 18], [22.6, 11], [29, 7.6], [38, 7.4], [47, 9], [52.4, 14], [53, 21]], r: 2.1, k: M.CONC },
  pale: { p: [[61, 23], [60.6, 15], [67, 10.6], [76, 11.6], [84, 9.4]], r: 1.9, k: M.DIRT },
  fan: { p: [[84, 9.4], [91, 7.4], [94.4, 12], [92, 22]], r: 2, k: M.CONC },
  fall: { p: [[9, 23], [6.6, 32], [8, 42], [16, 48.6]], r: 1.6, k: M.CONC },
  drain: { p: [[16, 48.6], [28, 52.6], [42, 51.4], [56, 47.6], [69, 46.4], [79, 48.4]], r: 2.6, k: M.CONC },
  cave: { p: [[39, 32], [42.6, 40], [41, 51]], r: 1.4, k: M.DIRT }, up: { p: [[80, 48], [81.6, 42], [80, 35.6]], r: 1.4, k: M.CONC },
  root: { p: [[79, 48.4], [90, 50.6], [101, 51], [108, 56], [103, 63], [91, 65.4], [78, 66.6], [66, 66]], r: 1.9, k: M.DIRT },
  lab: { p: [[66, 66], [54, 66.6], [42, 65.6], [31, 62], [27.6, 52.6]], r: 2.1, k: M.CONC },
  r1: { p: [[30, 32], [29, 41]], r: 1.5, k: M.CONC }, r2: { p: [[112, 15.6], [114, 7]], r: 1.6, k: M.CONC }, r3: { p: [[17, 49], [14, 58]], r: 1.6, k: M.CONC }, r4: { p: [[108, 36], [110, 44.6]], r: 1.6, k: M.CONC } };
// what may lie in the small rooms and along the tunnels from one time to the next: [prop, x, y, what is in it]
const LOOT = [['desk', 31, 25.2], ['locker', 80.4, 17], ['locker', 22.3, 39], ['shelf', 60.4, 56.9, 'labshelf'], ['medshelf', 82, 56.9], ['suitcase', 84.4, 58.8], ['corpse', 81.6, 59], ['locker', 109.4, 43.6], ['suitcase', 111, 44.4], ['suitcase', 122.6, 10.6], ['ammobox', 116.2, 50], ['corpse', 113.4, 50.4], ['locker', 19.6, 64.9], ['suitcase', 118.6, 27],
  ['suitcase', 14, 21.6], ['corpse', 54, 21.2], ['desk', 46.4, 9.6], ['suitcase', 31, 8.4], ['corpse', 91.6, 11], ['locker', 96, 28.6], ['suitcase', 86, 30.2], ['corpse', 120, 17], ['corpse', 62, 36.2], ['suitcase', 101, 37.4], ['locker', 120.4, 29], ['locker', 9, 43], ['corpse', 44, 49.6], ['suitcase', 57, 46.2], ['corpse', 103.4, 53.6], ['suitcase', 94, 65], ['desk', 56.6, 66.2, 'seedbox'], ['corpse', 39, 65.4], ['suitcase', 113.6, 9.6], ['ammobox', 29.4, 39]];
export function greenrun(state) {
  const g = state?.metro?.greenrun || {}, open = g.open || {}, camp = g.camp || {}, per = period(state?.day), rnd = rng(per * 7919 + 77), dry = open.pump, k = '_' + per, m = new Map0('greenrun', 134, 74, 1717);
  Object.assign(m, { name: 'Green Line, km 7', sub: 'Between Rynochnaya and Mokhovaya', amb: [0.172, 0.2, 0.212], tone: 'deep', key: 'greenrun' + (dry ? 'd' : ''), spawn: { west: [3.5, 22], pump: [80.6, 49.2], fuse: [98, 30] }, far: 60 });
  m.style(0, 0, 134, 74, W.LINING); m.open = (x, y) => x < 2 && y >= 19 && y < 25; for (const [k, p] of Object.entries(SV)) m.path(p, 0.95, k === 'cable' || k === 'filt' ? M.GRATE : M.CONC); for (const [x, y, w, h, q] of ROOM) m.floor(Math.round(x), Math.round(y), Math.round(w), Math.round(h), M[q]);
  for (const t of Object.values(TU)) bend(m, t.p, t.r, t.k);
  for (const [x, a, b] of [[70, 24, 29], [82.4, 24, 29], [95, 23, 29], [75, 30, 35], [88, 30, 35], [99, 30, 36]]) bend(m, [[x, a], [x + 0.4, (a + b) / 2], [x, b]], 1.1, M.CONC);
  const far = (x, y) => { for (const k in TU) for (const [a, b] of spline(TU[k].p)) if (Math.hypot(a - x, (b - y) * (y < b ? 0.72 : 1)) < TU[k].r + 1) return 0; return 1; }; 
  for (let y = 0; y < 74; y++) for (let x = 0; x < 134; x++) if (m.wall[y * 134 + x] && far(x + 0.5, y + 0.5)) m.wall[y * 134 + x] = W.BRICK;
  for (let i = 0; i < 9; i++) m.blob(66 + i * 4.2, 28.4 + h2(i, 2) * 2, 1.4 + h2(i, 3) * 1.6, 0.9 + h2(i, 4), M.CONC, 1); m.blob(78.6, 48, 3.6, 2.8, M.GRATE); m.blob(104, 57, 4.6, 3.4, M.DIRT); m.style(64, 20, 40, 9, W.CREAM); m.style(74, 41, 10, 7, W.METAL); m.style(95, 46, 18, 14, W.ROCK); m.style(28, 55, 36, 11, W.CREAM); m.style(20, 2, 34, 7, W.BRICK);
  const at = (k, x, side = 0, off = 0.5) => { const q = spline(TU[k].p); let b = [1e9, 1]; for (let i = 1; i < q.length; i++) { const e = Math.abs(q[i][0] - x); if (e < b[0]) b = [e, i]; } const [a, c] = q[b[1] - 1], [d, e] = q[b[1]], n = Math.hypot(d - a, e - c) || 1; let nx = -(e - c) / n, ny = (d - a) / n; if (ny < 0) { nx = -nx; ny = -ny; } const o = side * (TU[k].r - off); return [d + nx * o, e + ny * o]; };
  const wet = (k, a, b, r, mat = M.WATER) => { const q = spline(TU[k].p); q.forEach(([x, y]) => { if (x > a && x < b) m.blob(x, y, r * (0.9 + h2(x * 3, y * 3) * 0.3), r * (0.8 + h2(x * 2, 9) * 0.3), mat, 1); }); };
  wet('drain', dry ? 40 : 21, dry ? 52 : 76, dry ? 0.9 : 1.5); wet('low', 22, 34, dry ? 1 : 1.5); if (!dry) { m.blob(28.6, 56.6, 3.6, 2.1, M.WATER, 1); m.deep = [[24, 55, 10, 3]]; } wet('south', 104, 112, 1); wet('main', 45, 49, 1); for (const [x, y] of [[103, 57.6], [60.6, 16], [76, 11.8]]) m.blob(x, y, 1.6, 0.9, M.MOSS, 1); // algae: where it is wet, along one side
  for (const [t, a, b, s] of [['low', 18, 48, 1], ['drain', 18, 72, 1], ['south', 50, 60, 1], ['south', 99, 118, 1], ['main', 41, 54, -1], ['root', 84, 104, 1], ['pale', 64, 82, 1], ['cave', 39, 43, -1]]) for (let x = a; x < b; x += 1.3) if (h2(x * 10, b) < 0.72) m.blob(...at(t, x, s, 0.4), 1 + h2(x * 9, 3) * 0.7, 0.6 + h2(x * 7, 4) * 0.5, M.MOSS, 1);
  const put = (p, x, y, o) => m.put(p, x, y, o), N = (k, l) => l.forEach(([p, x, o = 0.75]) => put(p, ...at(k, x, -1, -0.05 + o))), Z = (k, l) => l.forEach(([p, x, o = 0.3]) => put(p, ...at(k, x, 1, o)));
  // the track in, and the low one beside it that the water took
  N('main', [['qS3', 15], ['gBurst', 27.4, 1], ['vine9', 35, 0.5], ['gDrip', 40], ['qR1', 47], ['roots9', 58, 0.5]]); Z('main', [['qJ2', 18], ['qM1', 30, 0.4], ['qJ0', 37], ['weed9', 44], ['bagsX', 51], ['qJ4', 57]]);
  N('low', [['vine9', 24, 0.5], ['gTub', 39.4, 0.9], ['gDrip', 44, 0.8]]); Z('low', [['reed9', 23], ['reed9', 32.4], ['boat', 26, 1.2], ['qJ1', 40], ['weed9b', 48]]);
  // Shelter No. 9: a bent tunnel full of made beds
  N('shelter', [['gBunk', 27.4, 0.9], ['gBunk', 33], ['gBunk', 38.6], ['shelf', 43], ['desk', 46.4, 1.2], ['shelf', 49]]); Z('shelter', [['cot', 31, 0.6], ['table', 36, 0.6], ['cot', 41, 0.6]]); put('tube', 33, 8.6, { flick: 1 });
  // the Pale: no lamps, only what shines by itself
  N('pale', [['gHome0', 65.4, 1], ['gBed0', 70.4], ['gHome1', 75.4], ['gBed1', 80.4]]); Z('pale', [['gHam', 69.4, 0.4], ['gTub', 76, 0.3], ['glows', 73], ['glows', 79.6], ['qM0', 82.4, 0.4]]); put('glows', 61.6, 18); put('glows', 67.2, 12.8); put('glows', 71.2, 10.4); put('glows', 59.6, 14.6); put('qRag', 60.8, 20);
  put('fan9', 90, 6.2); put('pipes', 94.6, 8.4); put('qJ3', 87, 10.4);
  // Mokhovaya
  [['gTile0', 71.4], ['gTile1', 78.4], ['gTile2', 88.6], ['gTile1', 96]].forEach(([p, x]) => put(p, x, 26.95)); N('plat', [['gBunk', 68.2, 0.9]]); put('kiosk9', 78.6, 28.8, { id: 'ks' + k, loot: 'fridge9' }); put('board', 74.4, 28.4, { deco: 1, id: 'mboard' }); put('qS7', 90.6, 28.8); put('qRag', 86, 28.5); put('clock9', 79.8, 23.4); Z('plat', [['bench', 78], ['qM2', 82], ['turnstile', 92.6], ['turnstile', 94.4], ['weed9', 84], ['qJ5', 97.4]]);
  N('main', [['vine9', 73, 0.5], ['qJ1', 78], ['gBurst', 104.6, 1], ['qS8', 110.6], ['roots9', 118, 0.5]]); Z('main', [['reed9', 67], ['qJ3', 88], ['qM3', 98, 0.4], ['weed9b', 106], ['qJ0', 117]]); put('collapse', 129, 19.6); put('collapse', 130, 20.8); put('collapse', 129.6, 18.6);
  // the south track: the train for the night, and who slept in it
  N('south', [['vine9', 51, 0.5], ['hcofE', 57.6], ['gBunk', 70], ['gDrip', 109], ['qS2', 115.4]]); put('qWag', 92, 35.2); Z('south', [['qJ4', 54], ['qJ2', 73], ['reed9', 84], ['qJ5', 95], ['reed9', 107], ['ktyre', 119]]); 
  // the way down, the drain, the pumps
  put('pipes', 8, 40); N('drain', [['pipes', 24, 0.9], ['vine9', 30, 0.4], ['gTub', 35, 0.7], ['qS5', 48.6, 0.7], ['gDrip', 60, 0.5], ['pipes', 68, 0.8]]); Z('drain', [['reed9', 22], ['boat', 31, 0.5], ['qJ1', 38], ['reed9', 46], ['qJ3', 53], ['reed9', 63], ['qM1', 67, 0.3]]);
  // under the roots
  N('root', [['roots9', 88, 0.4], ['roots9', 96, 0.4], ['gBurst', 92.6, 1]]); put('bigcap', 104.6, 57); put('stump9', 100.6, 56); put('bones', 106, 59.4); put('glows', 102, 59); put('glows', 107.4, 56.6); 
  // the seed vault: drawers all along the tube
  N('lab', [['gSeed', 62], ['gSeed', 57.4], ['vault9', 65.7, 0.9], ['gSeed', 48], ['gSeed', 42, 0.9], ['gSeed', 36.6, 1]]); Z('lab', [['table', 60, 0.6], ['cot', 55, 0.5], ['counter', 49, 0.5], ['chair2', 46, 0.5], ['table', 41, 0.6], ['weed9', 37], ['qJ2', 34]]); put('tube', 46, 64.6, { flick: 1 });
  // ---- behind the walls
  for (const [p, x, y] of [['sRelay', 32.6, 22.9], ['sCab', 44.2, 24.2], ['qSos', 46.9, 25.2], ['sBatt', 77.6, 16.9], ['sTools2', 106.4, 28.2], ['qJ2', 109, 30], ['sWc', 117.4, 25], ['qM0', 119.6, 26.8], ['sPhone', 19.4, 39], ['gTub', 62, 59.6], ['sValve', 70.6, 58.9], ['barrel', 73.4, 60.6], ['sCab', 18.8, 63.5], ['radio', 21.3, 63], ['sValve', 121.8, 8.6], ['gHam', 114.6, 49], ['sTools', 114.8, 48.4], ['sCable', 48, 40], ['sCable', 66, 40.4], ['sCable', 74, 40.5], ['sCable', 64, 56.9], ['sCable', 88, 56.2], ['sHole', 70.8, 14.6], ['sHole', 111.2, 32.6], ['sHole', 11, 40.4], ['sHole', 53.6, 52.4], ['sHole', 75.8, 63.4], ['sHole', 46, 41.6], ['ladder', 124.2, 8.8]]) put(p, x, y, /^(sRelay|sBatt)$/.test(p) ? { id: p + k, loot: p } : p === 'sPhone' ? { id: 'phone' } : undefined);
  for (const [x, y] of [[36.6, 27], [42.4, 25.2], [72, 18], [84, 18.2], [110.2, 30.4], [16.4, 41], [52.2, 41.4], [70, 42], [66.4, 59.6], [78.4, 59], [17, 65], [119.8, 10.4], [112.6, 50.4]]) put('lantern', x, y); for (const q of [[25, 39.8], [57, 57.8]]) put('redlamp', ...q, { flick: 1 });
  // what lies along the walls: the same rubbish every time
  const spots = []; for (const k in TU) { const q = spline(TU[k].p), r = TU[k].r; for (let i = 1; i < q.length; i++) { if (r < 1.7 && i % 5) continue; const [a, b] = q[i - 1], [c, d] = q[i], n = Math.hypot(c - a, d - b) || 1; for (const s of [-1, 1]) spots.push([c - (d - b) / n * s * (r - 0.5), d + (c - a) / n * s * (r - 0.5)]); } }
  for (const k in SV) for (const [x, y] of SV[k].slice(1).flatMap(([x, y], i) => { const [a, b] = SV[k][i], n = Math.hypot(x - a, y - b) / 1.2 | 0; return Array.from({ length: n }, (_, j) => [a + (x - a) * j / n, b + (y - b) * j / n]); })) for (const o of [-0.7, 0.7]) spots.push([x + o, y + o * 0.6]);
  const near = [[30.6, 43], [31.6, 45], [56.6, 41.6], [53.6, 41.4], ...DOOR, ...PLATE, ...ROOTS, ...SHELF, ...LOOT.map(q => q.slice(1))].map(q => q.filter(v => typeof v === 'number')); let n = 0; for (let i = 0; i < 3400 && n < 195; i++) { const [a, b] = spots[h2(i, 1) * spots.length | 0], x = a + (h2(i, 2) - 0.5) * 0.5, y = b + (h2(i, 3) - 0.5) * 0.4; if (m.wall[(y | 0) * m.w + (x | 0)] || x < 3 || m.props.some(p => { const q = P[p.p]?.solid || [-6, -4, 12, 4]; return x * T > p.x + q[0] - 9 && x * T < p.x + q[0] + q[2] + 9 && y * T > p.y + q[1] - 7 && y * T < p.y + 13; }) || near.some(([a, b]) => Math.hypot(a - x, (b - 0.3 - y) * 1.4) < 1.7) || PEOPLE9.some(([a, b]) => Math.hypot(a - x, b - y) < 1)) continue; put(n % 9 === 4 ? 'weed9' : n % 9 === 7 ? 'puffs' : n % 7 ? 'hb' + (h2(i, 7) * BITS.length | 0) : 'qJ' + (n / 7 % 6 | 0), x, y, n % 9 === 7 ? { id: 'pf' + n + k } : undefined); n++; }
  for (const q of m.props) if (/^gHome/.test(q.p)) q.id = 'pale' + q.p.at(-1);
  m.props.forEach((q, i) => { if (!q.id && ['loot', 'crate'].includes(P[q.p].use)) q.p === 'gSeed' && i % 2 ? Object.assign(q, { id: 'sd' + i + k, loot: 'seedbox' }) : Object.assign(q, q.p === 'vault9' ? { id: 'vault' + k, loot: 'vault' } : { deco: 1, id: 'dc' + i }); });
  // ---- what can be put right for good
  if (!open.cave) put('cave9', 42.4, 38.4, { id: 'cave', fix: 'cave' }); if (!open.cave2) put('cave9v', 72, 67.9, { id: 'cave2', fix: 'cave2' }); if (!open.grille) put('grille9', 81.3, 39.4, { id: 'grille' });
  put('pump9', 76.8, 46.8, { id: 'pumpA', dead: 1 }); put('pump9', 80.4, 46.8, { id: 'pumpB', fix: 'pump', on: dry ? 1 : 0 }); put('fuse9', 99.4, 28.4, { id: 'fuse', fix: 'fuse', on: open.fuse ? 1 : 0 });
  if (open.fuse) { for (const [x, f] of [[69, 0], [83, 1], [94, 0]]) put('tube', x, 28.8, { flick: f }); for (const q of [at('main', 62), at('main', 78), at('main', 104)]) put('bulb', ...q); } if (dry) { put('bulb', 78.6, 47.8); put('bulb', ...at('drain', 64)); }
  for (const [id, x, y] of [['c1', 6, 23.5], ['c2', 70.8, 30.4], ['c3', 77.6, 49.8]]) if (camp[id]) m.put('fire', x, y).put('camp9', x + 1.9, y + 0.1, { id: 'camp_' + id, camp: id, on: 1 }).put('lamp', x - 1.5, y).put('crate', x + 3.8, y - 0.1, { id: 'cr_' + id }); else put('ash9', x, y, { id: 'camp_' + id, camp: id });
  for (const [id, x, y, side] of DOOR) put(open[id] ? 'sOpen' : 'sDoor', x, y, { id, side }); for (const [id, x, y] of PLATE) put(open[id] ? 'sHole' : 'sPlate', x, y, { id });
  SHELF.forEach(([id, x, y]) => put(look(g.beds?.[id], state?.day), x, y, { id }));
  // spore sacs: shut in the dark
  m.sacs = [[93.4, 15], at('root', 86, 1), at('root', 99, 1), [101.4, 53.4], [95, 65.2], at('main', 33, 1), at('low', 29, -1), at('fan', 90, 1), at('drain', 51, 1), at('lab', 44, 1), at('south', 99, -1), at('south', 59, 1)]; m.sacs.forEach(([x, y], i) => put('sac9', x, y, { id: 'sac' + i }));
  // ---- what shifts: which ways are boarded up or grown shut, who has moved in, what has been left behind
  const pick = a => a[(rnd() * a.length) | 0], some = (l, n) => { const o = [...l]; while (o.length > n) o.splice((rnd() * o.length) | 0, 1); return o; };
  m.shut = some([['r1', 29.9, 35.6], ['r2', 113, 12], ['r3', 16.2, 52.4], ['r4', 109, 39.6]], 2); m.shut.forEach(([id, x, y]) => put('boards9', x, y, { id: id + k }));
  m.roots = some(ROOTS, 2); m.roots.forEach(([id, x, y]) => put('gPlug', x, y, { id: id + k }));
  LOOT.forEach(([p, x, y, l], i) => { if (rnd() < 0.66) put(p, x, y, { id: 'q' + i + k, loot: l || p }); });
  for (const [p, x, y] of [['glows', 102, 59], ['glows', 107.4, 56.8], ['worms', 105, 59.4], ['puffs', 97, 51], ['puffs', 64, 41.6], ['worms', 61.6, 17.4]]) if (rnd() < 0.7) put(p, x, y, { id: 'g' + Math.round(x) + k });
  const nests = { low: at('low', 27), shelter: at('shelter', 36), mokh: at('plat', 88), drain: at('drain', 56), lab: at('lab', 50), hollow: [104, 57.6], siding: at('south', 104), fan: at('fan', 92) }; m.guests = {};
  for (const id in nests) { let r = rnd() * LINE.greenrun.guests[id].reduce((a, q) => a + q[1], 0); const who = LINE.greenrun.guests[id].find(q => (r -= q[1]) < 0)[0], now = camp.c2 && id === 'mokh' && who !== 'none' ? 'rats' : who; m.guests[id] = now; const [x, y] = nests[id]; GUESTS[now].forEach((f, i) => m.foe(f === 'host' ? 'ghoul' : f, x + (i - 1) * 1.2, y + (i & 1) * 0.7, { host: f === 'host' ? 1 : 0, sleep: ['blind', 'ghoul', 'host'].includes(f) && rnd() < 0.6 ? 1 : 0 })); }
  for (const q of [at('main', 114), at('drain', 22), at('root', 92)]) if (rnd() < 0.6) m.foe(pick(['rat', 'blind', 'rat', 'moth']), ...q);
  m.dec(lining(Object.values(TU)), crail(TU.main.p.slice(0, 7)), crail(TU.main.p.slice(6)), crail(TU.low.p.slice(1, 5)), crail(TU.south.p));
  for (let i = 0; i < 90; i++) { const [x, y] = spots[h2(i, 51) * spots.length | 0]; m.dec(stain(x * T, y * T, 12 + h2(i, 53) * 24, [B[0], '#0b0d10', '#17231b', '#0d0b0a'][i % 4], 0.42, i)); }
  m.dec(damp([[28, 31, 7], [60, 15, 5], [72, 10, 6], [47, 17, 5], [90, 28, 5], [108, 35, 6], [30, 52, 8], [48, 50, 9], [66, 46, 7], [103, 55, 6], [40, 63, 5], [122, 17, 6]]));
  m.dec(sign(69.6, 21.2 * T, 'MOKHOVAYA', S[1]), sign(90, 21 * T, 'MOKHOVAYA', S[1]), scrawl(62.6 * T, 21.4 * T, 'LAMP DOWN', '#a8a694')); m.exit(0, 18, 1.2, 8, 'market', 'green', 'Rynochnaya');

  m.dec(sign(5, 19.6 * T, 'RYNOCHNAYA'), scrawl(24 * T, 15.6 * T, 'THEY SLEEP', S[5]), scrawl(114 * T, 13 * T, 'THEY WENT EAST')); return m;
}
const look = (b, day) => (!b ? 'sSpot' : !b.k ? 'sBed' : 'sBed' + (b.k === 's_glow' ? 'G' : 'P') + (day >= b.day ? 2 : 1));
export const SHIFT_LEFT = day => { const d = SHIFT - ((day - 1) % SHIFT); return d === 1 ? 'tomorrow' : `in ${d} days`; };
