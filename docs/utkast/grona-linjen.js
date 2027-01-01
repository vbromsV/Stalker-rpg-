// The Green Line, new sketch: the same ten places, but tunnels. Damp, dark, sparse growth, and a few people who have stopped using lamps. Not part of the game.
import { P, S, B, R, G, A, K, E, INK, T, M, W, h2, dim, RAG, tin, door, plank, WD, ZINC, STEEL, BITS, Map0, MAPS, text, sign, stain, scrawl } from './kuznechnaya2.js';
import { spline, bend, crail, lining } from '/src/maps11.js';
import { damp, poster, cable } from '/src/art/bake.js';
import { LOOKS } from '/src/maps.js';
import { PEOPLE } from '/src/data/people.js';
const PALE = ['#6f6c5e', '#98937f', '#bdb79f', '#d9d4bd'], AL = ['#1c2b22', '#2a4030', '#3d5a3c', '#57774a'];
const cap = (g, x, y, r, c = PALE) => { g.r(x - 1, y, 2, 4, c[1]); g.ball(x, y, r, Math.max(1.6, r * 0.6), [c[0], c[1], c[2], c[3]]); };
// shelves of planks between two rings: what they eat
[0, 1].forEach(s => { P['gBed' + s] = { f: dim(70, 46, g => { g.r(3, 2, 2, 43, S[4]); g.r(65, 2, 2, 43, S[4]); g.r(34, 2, 2, 43, S[3]); for (const y of [13, 27, 41]) { g.r(5, y - 9, 60, 9, '#14130f'); for (let i = 0; i < 11; i++) if (h2(i, y, s) > 0.3) cap(g, 8 + i * 5.3 | 0, y - 4 - (h2(i, y, 7) * 3 | 0), 1.6 + h2(i, y, 2) * 1.6); g.r(4, y - 1, 62, 2, '#2c241c'); plank(g, 2, y, 66, 3, y + s); } }), solid: [-33, -8, 66, 8], light: [0, -12, 46, '#7fb8a4', 0.5] }; });
// somebody hangs bottles under every drip
P.gDrip = { f: dim(58, 50, g => { g.r(2, 3, 54, 2, WD[2]); for (let i = 0; i < 8; i++) { const x = 5 + i * 6.6 | 0, l = 8 + (h2(i, 4) * 12 | 0); g.r(x + 1, 5, 1, l, '#6b6756'); g.box(x - 1, 5 + l, 5, 9, INK, i % 3 ? '#34463f' : '#40505a', '#6f8a82'); g.r(x, 9 + l + (h2(i, 6) * 3 | 0), 3, 4, '#54768a'); } g.box(20, 38, 18, 10, INK, ZINC[1], ZINC[2]); g.r(22, 39, 14, 2, '#35505c'); }), solid: [-10, -6, 20, 6] };
// algae in half a cistern, and a paddle
P.gTub = { f: dim(52, 30, g => { g.box(3, 9, 44, 18, INK, STEEL[1], STEEL[2]); g.r(5, 11, 40, 7, AL[1]); for (let i = 0; i < 46; i++) g.p(5 + h2(i, 1) * 40 | 0, 11 + h2(i, 2) * 7 | 0, AL[2 + (i & 1)]); g.r(5, 11, 40, 1, AL[0]); g.l(36, 14, 48, 1, WD[4]); g.r(8, 20, 1, 5, AL[2]); g.r(21, 20, 1, 4, AL[1]); }), solid: [-22, -9, 44, 9] };
// a door made of blankets and damp, no lamp behind it
[0, 1].forEach(s => { P['gHome' + s] = { f: dim(62, 50, g => { for (let i = 0; i < 4; i++) tin(g, 2 + i * 14, 3 + (h2(i, s) * 4 | 0), 15, 10, i + s * 3); g.r(4, 12, 54, 36, '#0e0d0c'); for (let i = 0; i < 54; i++) { const k = i < 19 ? 2 : i < 37 ? (s ? 3 : 0) : 4, z = RAG[k % RAG.length]; g.r(4 + i, 12, 1, 32 + (h2(i, 5, s) * 4 | 0), z[i % 6 ? 1 : 0]); } for (let i = 0; i < 34; i++) g.p(5 + h2(i, s, 8) * 52 | 0, 30 + h2(i, s, 9) * 16 | 0, AL[1 + (i & 1)]); g.box(26, 20, 10, 9, '#2c241c', '#4a3f33'); g.r(2, 11, 3, 37, WD[2]); g.r(57, 11, 3, 37, WD[2]); cap(g, 48, 6, 3); cap(g, 53, 7, 2); }), solid: [-29, -7, 58, 7] }; });
// the same place when your lamp is out: the blankets go up, and there are things for sale
[0, 1].forEach(s => { P['gOpen' + s] = { f: dim(62, 50, g => { for (let i = 0; i < 4; i++) tin(g, 2 + i * 14, 3 + (h2(i, s) * 4 | 0), 15, 10, i + s * 3); g.r(4, 12, 54, 36, '#17211e'); g.r(8, 18, 46, 14, '#20302b'); for (const x of [14, 30, 45]) { g.ball(x, 23, 4, 3, ['#2f7f78', '#5fc9b8', '#c8fff0']); g.r(x - 1, 25, 2, 5, '#9adfd0'); } for (let i = 0; i < 9; i++) g.r(4 + i, 12, 1, 34, RAG[2][i % 3 ? 1 : 0]); for (let i = 0; i < 7; i++) g.r(51 + i, 12, 1, 34, RAG[s][i % 3 ? 1 : 0]); plank(g, 12, 36, 40, 4, s); g.r(12, 40, 40, 7, '#1b1612'); for (let i = 0; i < 6; i++) i % 3 === 1 ? g.box(14 + i * 6, 31, 4, 5, INK, '#40605a', '#7fb8a4') : cap(g, 16 + i * 6, 32, 2); g.r(2, 11, 3, 37, WD[2]); g.r(57, 11, 3, 37, WD[2]); }), solid: [-29, -7, 58, 7], light: [0, -16, 84, '#7fe0cc', 0.75] }; });
// what is left of the station's tiles
[0, 1, 2].forEach(s => { P['gTile' + s] = { f: dim(92, 27, g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const v = h2(i, j, s + 3), e = Math.min(i, 14 - i) / 4; if (v > 0.5 + e) continue; g.r(1 + i * 6, 1 + j * 6, 5, 5, v < 0.1 ? '#4c5d55' : ['#7d7864', '#8b8570', '#6f6b5a'][v * 9 % 3 | 0]); g.r(1 + i * 6, 1 + j * 6, 5, 1, '#9d9780'); } if (s !== 1) { g.box(18, 7, 56, 11, INK, '#23292b', S[3]); text(g.x, 'MOKHOVAYA', 28, 10, '#b9b39e'); } }), solid: null, light: null, deco: 1 }; });
// where a ring has given way, and the ground has come in
P.gBurst = { f: dim(72, 54, g => { for (let i = 0; i < 40; i++) g.ball(6 + h2(i, 1) * 60, 18 + h2(i, 2) * 30, 4 + h2(i, 3) * 5, 3 + h2(i, 4) * 3, ['#211a15', '#33281f', '#47382b', '#5a4735']); for (const [x, y, w, h] of [[2, 2, 20, 9], [26, 7, 18, 9], [50, 3, 18, 9], [12, 34, 17, 8], [44, 38, 19, 8]]) { g.box(x, y, w, h, INK, S[2], S[4]); g.r(x + 3, y + 3, 2, 2, S[5]); g.r(x + w - 5, y + 3, 2, 2, S[5]); } for (let i = 0; i < 7; i++) g.l(8 + i * 9, 4, 4 + i * 9 + (h2(i, 8) * 12 | 0), 26 + (h2(i, 9) * 16 | 0), i & 1 ? '#5b4a38' : '#3f3327'); }), solid: [-30, -12, 60, 12] };
// roots that have grown shut across a passage since last time
P.gPlug = { f: dim(52, 62, g => { for (let i = 0; i < 19; i++) { let x = 3 + i * 2.6, d = (h2(i, 3) - 0.5) * 0.9; const c = ['#3a2f25', '#54442f', '#6e5a40', '#4a3b2d'][i % 4]; for (let y = 1; y < 60; y++) { x += d + Math.sin(y / 7 + i) * 0.5; if (y % 14 === 0) d = (h2(i, y) - 0.5) * 1.1; x = Math.max(2, Math.min(48, x)); g.r(x | 0, y, i % 4 === 2 ? 3 : 2, 1, c); g.p(x | 0, y, '#8a7454'); } } cap(g, 12, 44, 3); cap(g, 37, 36, 2.6); cap(g, 30, 52, 2); }), solid: [-23, -11, 46, 11] };
// a sleeping place hung between the rings
P.gHam = { f: dim(50, 34, g => { g.r(2, 2, 2, 30, S[4]); g.r(46, 2, 2, 30, S[4]); for (let i = 0; i < 42; i++) { const y = 8 + Math.sin(i / 41 * 3.14) * 12 | 0; g.r(4 + i, y, 1, 7, RAG[2][i % 5 ? 1 : 2]); } g.ball(13, 13, 3, 3, [PALE[1], PALE[2]]); g.r(17, 14, 20, 3, RAG[1][1]); }), solid: [-22, -4, 44, 4] };
// bunks for forty. A name on each
P.gBunk = { f: dim(72, 44, g => { g.r(2, 3, 68, 38, '#100f0e'); for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) { const x = 3 + i * 34, y = 5 + r * 18; g.r(x, y + 9, 32, 6, ['#525049', '#45433f'][r]); g.r(x + 22, y + 7, 9, 3, '#8d8878'); g.r(x + 2, y + 10, 16, 3, '#6b675b'); g.r(x + 13, y + 16, 7, 2, '#a39d85'); } for (const x of [1, 35, 69]) g.r(x, 2, 2, 41, S[4]); for (const y of [20, 39]) g.r(1, y, 70, 2, S[3]); }), solid: [-34, -9, 68, 9] };
// drawers of seeds, built into the wall of the tube
P.gSeed = { f: dim(66, 46, g => { g.box(1, 2, 64, 42, INK, WD[1], WD[3]); for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const o = h2(i, j, 4) > 0.86; g.box(4 + i * 7.3 | 0, 5 + j * 7.5 | 0, 7, 6, INK, o ? '#0c0b0a' : WD[2], o ? '' : WD[4]); if (!o) g.p((7 + i * 7.3) | 0, (8 + j * 7.5) | 0, '#a39d85'); } }), solid: [-32, -8, 64, 8] };
LOOKS.pale0 = { coat: S, ci: 3, hat: 'hood', hatc: S, skin: 0 }; LOOKS.pale1 = { coat: B, ci: 2, hat: 'hair', hatc: S, skin: 0 }; LOOKS.pale2 = { coat: G, ci: 1, hat: 'kerchief', hatc: S, skin: 0, skirt: 1 }; LOOKS.pale3 = { coat: S, ci: 2, hat: 'hood', hatc: G, skin: 0, small: 1 };
for (let i = 0; i < 24; i++) { LOOKS['gp' + i] = LOOKS['pale' + i % 4]; PEOPLE['gp' + i] = { n: 'One of the Pale', r: '', talk: () => ({ t: 'Lamp. Down.', o: [['Leave', null]] }) }; }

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
function line() {
  const m = new Map0('greenrun', 134, 74, 1717); Object.assign(m, { name: 'Green Line, km 7', sub: 'Between Rynochnaya and Mokhovaya', amb: [0.172, 0.2, 0.212], tone: 'deep', key: 'greensketch' + (globalThis.gOpen ? 1 : 0), spawn: { west: [3.5, 22] }, far: 60 });
  m.style(0, 0, 134, 74, W.LINING); m.open = (x, y) => x < 2 && y >= 19 && y < 25; for (const k in TU) bend(m, TU[k].p, TU[k].r, TU[k].k);
  for (const [x, a, b] of [[70, 24, 29], [82.4, 24, 29], [95, 23, 29], [75, 30, 35], [88, 30, 35], [99, 30, 36]]) bend(m, [[x, a], [x + 0.4, (a + b) / 2], [x, b]], 1.1, M.CONC);
  for (let i = 0; i < 9; i++) m.blob(66 + i * 4.2, 28.4 + h2(i, 2) * 2, 1.4 + h2(i, 3) * 1.6, 0.9 + h2(i, 4), M.CONC, 1); m.blob(78.6, 48, 3.6, 2.8, M.GRATE); m.blob(104, 57, 4.6, 3.4, M.DIRT); m.style(64, 20, 40, 9, W.CREAM); m.style(74, 41, 10, 7, W.METAL); m.style(95, 46, 18, 14, W.ROCK); m.style(28, 55, 36, 11, W.CREAM); m.style(20, 2, 34, 7, W.BRICK);
  const at = (k, x, side = 0, off = 0.5) => { const q = spline(TU[k].p); let b = [1e9, 1]; for (let i = 1; i < q.length; i++) { const e = Math.abs(q[i][0] - x); if (e < b[0]) b = [e, i]; } const [a, c] = q[b[1] - 1], [d, e] = q[b[1]], n = Math.hypot(d - a, e - c) || 1; let nx = -(e - c) / n, ny = (d - a) / n; if (ny < 0) { nx = -nx; ny = -ny; } const o = side * (TU[k].r - off); return [d + nx * o, e + ny * o]; };
  const wet = (k, a, b, r, mat = M.WATER) => { const q = spline(TU[k].p); q.forEach(([x, y]) => { if (x > a && x < b) m.blob(x, y, r * (0.9 + h2(x * 3, y * 3) * 0.3), r * (0.8 + h2(x * 2, 9) * 0.3), mat, 1); }); };
  wet('drain', 21, 76, 1.5); wet('low', 22, 34, 1.5); wet('south', 104, 112, 1); wet('main', 45, 49, 1); for (const [x, y] of [[103, 57.6], [60.6, 16], [76, 11.8]]) m.blob(x, y, 1.6, 0.9, M.MOSS, 1);
  const put = (p, x, y, o) => m.put(p, x, y, o), N = (k, l) => l.forEach(([p, x, o = 0.75]) => put(p, ...at(k, x, -1, -0.05 + o))), Z = (k, l) => l.forEach(([p, x, o = 0.3]) => put(p, ...at(k, x, 1, o)));
  // the track in, and the low one beside it that the water took
  N('main', [['qS3', 15], ['gBurst', 27.4, 1], ['vine9', 35, 0.5], ['gDrip', 40], ['qR1', 47], ['roots9', 58, 0.5]]); Z('main', [['ash9', 6, 0.9], ['qJ2', 18], ['qM1', 30, 0.4], ['qJ0', 37], ['weed9', 44], ['bagsX', 51], ['qJ4', 57]]);
  N('low', [['vine9', 24, 0.5], ['gTub', 36, 0.9], ['gDrip', 44, 0.8]]); Z('low', [['reed9', 23], ['reed9', 32.4], ['boat', 26, 1.2], ['qJ1', 40], ['weed9b', 48]]); put('cave9', 42.4, 38.4);
  // Shelter No. 9: a bent tunnel full of made beds
  N('shelter', [['gBunk', 27.4, 0.9], ['gBunk', 33], ['gBunk', 38.6], ['shelf', 43], ['desk', 46.4, 1.2], ['shelf', 49]]); Z('shelter', [['cot', 31, 0.6], ['table', 36, 0.6], ['cot', 41, 0.6]]); put('tube', 33, 8.6, { flick: 1 });
  // the Pale: no lamps, only what shines by itself
  N('pale', [[globalThis.gOpen ? 'gOpen0' : 'gHome0', 65.4, 1], ['gBed0', 70.4], [globalThis.gOpen ? 'gOpen1' : 'gHome1', 75.4], ['gBed1', 80.4]]); Z('pale', [['gHam', 69.4, 0.4], ['gTub', 76, 0.3], ['glows', 73], ['glows', 79.6], ['qM0', 82.4, 0.4]]); put('glows', 61.6, 18); put('glows', 67.2, 12.8); put('glows', 71.2, 10.4); put('glows', 59.6, 14.6); put('qRag', 60.8, 20);
  put('fan9', 90, 6.2); put('pipes', 94.6, 8.4); put('qJ3', 87, 10.4); put('sac9', 93.4, 15);
  // Mokhovaya
  [['gTile0', 71.4], ['gTile1', 78.4], ['gTile2', 88.6], ['gTile1', 96]].forEach(([p, x]) => put(p, x, 26.95)); N('plat', [['gBunk', 68.2, 0.9]]); put('kiosk9', 78.6, 28.8); put('board', 73, 28.4); put('qS7', 90.6, 28.8); put('fuse9', 99.4, 28.4); put('qRag', 86, 28.5); put('clock9', 79.8, 23.4); Z('plat', [['bench', 71], ['qM2', 79], ['turnstile', 92.6], ['turnstile', 94.4], ['weed9', 84], ['qJ5', 97.4]]);
  N('main', [['vine9', 73, 0.5], ['qJ1', 78], ['gBurst', 104.6, 1], ['qS8', 110.6], ['roots9', 118, 0.5]]); Z('main', [['reed9', 67], ['qJ3', 88], ['qM3', 98, 0.4], ['weed9b', 106], ['qJ0', 117]]); put('collapse', 127.6, 19.2); put('collapse', 129.6, 20.6); put('collapse', 128.6, 18.4);
  // the south track: the train for the night, and who slept in it
  N('south', [['vine9', 51, 0.5], ['hcofE', 57.6], ['gBunk', 70], ['gDrip', 109], ['qS2', 115.4]]); put('qWag', 92, 35.2); Z('south', [['qJ4', 54], ['ash9', 66, 0.9], ['qJ2', 73], ['reed9', 84], ['qJ5', 95], ['reed9', 107], ['ktyre', 119]]); put('grille9', 81.4, 41.4);
  // the way down, the drain, the pumps
  put('gPlug', 6.8, 35.6); put('pipes', 8, 40); N('drain', [['pipes', 24, 0.9], ['vine9', 30, 0.4], ['gTub', 35, 0.7], ['qS5', 48.6, 0.7], ['gDrip', 60, 0.5], ['pipes', 68, 0.8]]); Z('drain', [['reed9', 22], ['boat', 31, 0.5], ['qJ1', 38], ['reed9', 46], ['qJ3', 53], ['reed9', 63], ['qM1', 67, 0.3]]);
  put('pump9', 76.8, 46.8); put('pump9', 80.4, 46.8); put('ash9', 78, 50);
  // under the roots
  N('root', [['roots9', 88, 0.4], ['roots9', 96, 0.4], ['gBurst', 92.6, 1]]); put('bigcap', 104.6, 57); put('stump9', 100.6, 56); put('bones', 106, 59.4); put('glows', 102, 59); put('glows', 107.4, 56.6); put('gPlug', 84.6, 68); Z('root', [['sac9', 86], ['sac9', 99]]); put('sac9', 101.4, 53.2); put('sac9', 95, 65.4); put('cave9v', 72, 67.8);
  // the seed vault: drawers all along the tube
  N('lab', [['gSeed', 62], ['gSeed', 57.4], ['vault9', 52.4, 0.9], ['gSeed', 48], ['gSeed', 42, 0.9], ['gSeed', 36.6, 1]]); Z('lab', [['table', 60, 0.6], ['cot', 55, 0.5], ['counter', 49, 0.5], ['chair2', 46, 0.5], ['table', 41, 0.6], ['weed9', 37], ['qJ2', 34]]); put('tube', 46, 64.6, { flick: 1 });
  for (const [x, y] of [[29.9, 35.6], [113, 12], [16.2, 52.4]]) put('boards9', x, y); put('bulb', 110, 41.6); put('locker', 109.4, 43.6); put('suitcase', 111, 44.4);
  for (const [x, y] of [[13, 20.4], [55, 21.6], [100, 21.4], [122, 29], [64, 35], [8, 44], [72, 46]]) put('redlamp', x, y, { flick: 1 }); for (const q of [at('main', 23, -1), at('shelter', 45.4, 0), at('drain', 47, -1, 0.9), at('plat', 76, -1, 0.9)]) put('lantern', ...q);
  // who is here
  let i = 0; for (const [x, y] of [at('pale', 65, 0.5), at('pale', 68, 0), at('pale', 72, 0.3), at('pale', 74, -0.1), at('pale', 78, 0.2), at('pale', 81, 0.3), [61, 17.4], [90, 10], at('plat', 82, 0.2), at('plat', 89, 0.2), at('drain', 46, -0.7), at('drain', 60, -0.7), at('main', 42, 0), at('low', 42.6, 0), at('south', 111, 0), at('south', 72, 0), at('lab', 51, 0), at('main', 16, 0.2)]) { m.npc('gp' + i, x, y, { dir: [0, 1, 3, 0][i % 4] }); i++; }
  // what lies along the walls
  const spots = []; for (const k in TU) { const q = spline(TU[k].p), r = TU[k].r; for (let i = 1; i < q.length; i++) { if (r < 1.7 && i % 5) continue; const [a, b] = q[i - 1], [c, d] = q[i], n = Math.hypot(c - a, d - b) || 1; for (const s of [-1, 1]) spots.push([c - (d - b) / n * s * (r - 0.5), d + (c - a) / n * s * (r - 0.5)]); } }
  let n = 0; for (let i = 0; i < 2600 && n < 150; i++) { const [a, b] = spots[h2(i, 1) * spots.length | 0], x = a + (h2(i, 2) - 0.5) * 0.5, y = b + (h2(i, 3) - 0.5) * 0.4; if (m.wall[(y | 0) * m.w + (x | 0)] || x < 3 || m.props.some(p => { const q = P[p.p]?.solid || [-6, -4, 12, 4]; return x * T > p.x + q[0] - 9 && x * T < p.x + q[0] + q[2] + 9 && y * T > p.y + q[1] - 7 && y * T < p.y + 13; }) || m.npcs.some(p => Math.hypot(p.x / T - x, p.y / T - y) < 1)) continue; put(n % 9 === 4 ? 'weed9' : n % 9 === 7 ? 'puffs' : n % 7 ? 'hb' + (h2(i, 7) * BITS.length | 0) : 'qJ' + (n / 7 % 6 | 0), x, y); n++; }
  // the channel keeps its water: the lining is only drawn on the walls of it
  m.dec(lining(Object.values(TU)), crail(TU.main.p.slice(0, 7)), crail(TU.main.p.slice(6)), crail(TU.low.p.slice(1, 5)), crail(TU.south.p));
  for (let i = 0; i < 90; i++) { const [x, y] = spots[h2(i, 51) * spots.length | 0]; m.dec(stain(x * T, y * T, 12 + h2(i, 53) * 24, [B[0], '#0b0d10', '#17231b', '#0d0b0a'][i % 4], 0.42, i)); }
  m.dec(damp([[28, 31, 7], [60, 15, 5], [72, 10, 6], [47, 17, 5], [90, 28, 5], [108, 35, 6], [30, 52, 8], [48, 50, 9], [66, 46, 7], [103, 55, 6], [40, 63, 5], [122, 17, 6]]));
  m.dec(sign(69.6, 21.2 * T, 'MOKHOVAYA', S[1]), sign(90, 21 * T, 'MOKHOVAYA', S[1]), scrawl(62.6 * T, 21.4 * T, 'LAMP DOWN', '#a8a694')); m.exit(0, 18, 1.2, 8, 'market', 'green', 'Rynochnaya'); return m;
}
export function install() { MAPS.greenrun = line; }
