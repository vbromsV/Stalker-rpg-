// The Green Line, km 7. Mostly concrete, tile and damp. What grows here grows where the water comes in, and not much of it.
import { T, rng } from './util.js';
import { M, W, sign, poster, stain, scrawl, cable, mosaic, damp } from './art/bake.js';
import { S, B, R, E, A, C } from './palette.js';
import { Map0 } from './maps.js';
import { GUESTS, LINE, SHIFT } from './data/metro.js';

export const period = day => Math.floor(((day || 1) - 1) / SHIFT);
export function greenrun(state) {
  const g = state?.metro?.greenrun || {}, open = g.open || {}, camp = g.camp || {}, per = period(state?.day), rnd = rng(per * 7919 + 77), m = new Map0('greenrun', 138, 72, 1717), dry = open.pump, k = '_' + per;
  Object.assign(m, { name: 'Green Line, km 7', sub: 'Between Rynochnaya and Mokhovaya', amb: [0.18, 0.207, 0.222], tone: 'deep', key: 'greenrun' + (dry ? 'd' : ''), spawn: { west: [3.5, 22], pump: [80, 47.6], fuse: [100, 24.6] }, far: 60 });
  const row = (p, l, y, o) => m.row(p, l, y, o), F = (x, y, w, h, q) => m.floor(x, y, w, h, q);
  // ---- the bones of it: these never move
  F(0, 18, 64, 8, M.GRAV); F(64, 18, 40, 4, M.GRAV); F(64, 22, 40, 9, M.MARB); F(64, 31, 40, 4, M.GRAV); F(104, 18, 30, 8, M.GRAV); F(104, 31, 15, 4, M.GRAV);
  F(22, 5, 16, 8, M.CONC); F(29, 12, 3, 7, M.CONC); F(42, 5, 10, 7, M.WOOD); F(37, 8, 6, 2, M.CONC); F(84, 3, 14, 8, M.GRATE); F(90, 10, 3, 9, M.CONC);
  F(10, 25, 3, 20, M.CONC); F(6, 44, 68, 9, M.CONC); F(73, 45, 3, 3, M.CONC); F(74, 42, 12, 9, M.GRATE); F(79, 34, 3, 9, M.CONC); F(57, 25, 3, 20, M.CONC);
  F(30, 57, 26, 12, M.MARB); F(38, 52, 3, 6, M.CONC); m.path([[86, 47], [92, 49], [99, 53]], 1.8, M.DIRT); m.blob(100, 53, 9, 5.6, M.DIRT); m.path([[96, 57], [90, 62], [78, 63.5], [70, 63.5]], 1.7, M.DIRT); F(55, 62, 17, 3, M.CONC);
  F(40, 29, 8, 6, M.CONC); F(43, 25, 2, 5, M.CONC); F(110, 8, 9, 6, M.CONC); F(113, 13, 2, 6, M.CONC); F(16, 57, 9, 7, M.CONC); F(19, 52, 2, 6, M.CONC); F(107, 39, 10, 6, M.CONC); F(110, 34, 2, 6, M.CONC);
  // walls
  m.style(0, 0, 138, 72, W.ROCK).style(0, 14, 64, 4, W.LINING).style(0, 26, 64, 3, W.LINING).style(104, 14, 34, 4, W.LINING).style(104, 26, 34, 3, W.LINING).style(62, 13, 44, 5, W.CREAM).style(62, 35, 44, 3, W.CREAM).style(104, 28, 16, 3, W.LINING).style(104, 35, 17, 3, W.LINING);
  m.style(20, 1, 20, 4, W.BRICK).style(20, 13, 9, 1, W.BRICK).style(32, 5, 5, 3, W.BRICK).style(40, 1, 14, 4, W.CREAM).style(82, 0, 18, 3, W.METAL).style(88, 11, 2, 3, W.METAL).style(93, 11, 2, 3, W.METAL);
  m.style(4, 40, 72, 4, W.BRICK).style(4, 53, 72, 3, W.BRICK).style(72, 38, 16, 4, W.METAL).style(28, 53, 30, 4, W.CREAM).style(28, 57, 2, 14, W.CREAM).style(56, 57, 3, 5, W.CREAM).style(55, 59, 16, 3, W.CREAM).style(38, 27, 12, 2, W.BRICK).style(108, 4, 13, 4, W.BRICK).style(14, 54, 13, 3, W.BRICK).style(105, 36, 14, 3, W.BRICK);
  for (const [x, y, w, h] of [[39, 60, 1, 5], [47, 57, 1, 4], [47, 64, 1, 5]]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.wall[j * m.w + i] = W.CREAM; // rooms in the institute
  m.open = (x, y) => x < 2 && y >= 18 && y < 26;
  // water: the drain is deep in the middle until somebody starts the pump
  if (dry) { m.blob(26, 48.5, 5, 1.6, M.WATER, 1).blob(44, 49, 7, 1.7, M.WATER, 1).blob(60, 48.4, 5, 1.4, M.WATER, 1); m.blob(39, 51, 4, 1.4, M.DIRT, 1); } else { m.paint(20, 47, 54, 4, M.WATER).paint(32, 47, 6, 6, M.WATER).paint(41, 47, 6, 6, M.WATER).paint(38, 47, 3, 6, M.WATER); m.deep = [[20, 48, 54, 3], [32, 48, 15, 5]]; m.blob(49, 45.6, 5, 1.2, M.WATER, 1).blob(27, 45.4, 4, 1, M.WATER, 1); }
  for (const [x, y, rx, ry] of [[21, 23.4, 5, 1.6], [48, 20.4, 4, 1.2], [90, 28.6, 4, 1.3], [122, 23, 5, 1.8], [112, 33.6, 3, 1]]) m.blob(x, y, rx, ry, M.WATER, 1); m.blob(100.6, 53.6, 2, 1.1, M.MOSS, 1); m.blob(36, 23.5, 3, 1.4, M.DIRT, 1);
  m.rails.push({ y: 22 * T, x0: 0, x1: 62 * T, worn: 0.45, gap: x => x > 540 && x < 640 }, { y: 20 * T, x0: 63 * T, x1: 132 * T, worn: 0.5, gap: x => x > 1880 && x < 1990 }, { y: 33 * T, x0: 64 * T, x1: 118 * T, worn: 0.3 });
  // ---- Mokhovaya
  for (const x of [68, 75, 82, 89, 96, 102]) m.put('column', x, 24.2).put('columnB', x, 30.4); m.put('board', 79, 26.4, { deco: 1, id: 'mboard' }).put('bench', 72, 26.6).put('bench', 93, 26.6).put('turnstile', 99, 27).put('turnstile', 101, 27).put('kiosk9', 86, 26.4, { id: 'ks' + k, loot: 'fridge9' }).put('wagon', 88, 34.8).put('clock9', 78, 22.3);
  m.put('collapse', 131.6, 20.6).put('collapse', 132.4, 23).put('collapse', 131.4, 25.4).put('wagon', 112, 33.3);
  // ---- what can be put right for good
  if (!open.cave) m.put('cave9', 58.5, 33.4, { id: 'cave', fix: 'cave' }); if (!open.cave2) m.put('cave9v', 72.6, 65.2, { id: 'cave2', fix: 'cave2' }); if (!open.grille) m.put('grille9', 80.5, 39.6, { id: 'grille' });
  m.put('pump9', 77.6, 44.6, { id: 'pumpA', dead: 1 }).put('pump9', 82.6, 44.6, { id: 'pumpB', fix: 'pump', on: dry ? 1 : 0 }).put('fuse9', 101.4, 22.8, { id: 'fuse', fix: 'fuse', on: open.fuse ? 1 : 0 });
  if (open.fuse) { for (const [x, f] of [[67, 0], [81, 1], [95, 0]]) m.put('tube', x, 27.4, { flick: f }); m.put('bulb', 60, 20).put('bulb', 107, 20).put('bulb', 52, 20); } else m.put('redlamp', 84, 23, { flick: 1 });
  if (dry) m.put('bulb', 80, 46.4).put('bulb', 66, 46);
  for (const [id, x, y] of [['c1', 7, 20.6], ['c2', 71, 28.8], ['c3', 83.6, 50]]) if (camp[id]) m.put('fire', x, y).put('camp9', x + 1.9, y + 0.1, { id: 'camp_' + id, camp: id, on: 1 }).put('lamp', x - 1.8, y).put('crate', x + 3.8, y - 0.1, { id: 'cr_' + id }); else m.put('ash9', x, y, { id: 'camp_' + id, camp: id });
  // ---- things that have always stood there
  row('redlamp', [24, 46, 118], 19, { flick: 1 }); m.put('tube', 30, 7.4, { flick: 1 }); m.put('redlamp', 11.5, 44.8).put('redlamp', 69, 45, { flick: 1 }).put('redlamp', 32, 59.6).put('redlamp', 52, 58.6, { flick: 1 }).put('redlamp', 91, 5);
  row('bunk', [23.6, 26.6, 33.4, 36], 7.6); row('cot', [24, 27], 12); m.put('table', 33.4, 11.6).put('desk', 47, 6.9, { id: 'rd' + k, loot: 'desk' }).put('shelf', 44, 6.8, { deco: 1 }).put('shelf', 50, 6.8, { deco: 1 }).put('table', 46, 10);
  m.put('fan9', 91, 4.4).put('pipes', 86.4, 5).put('pipes', 95.6, 5).put('barrel', 85.4, 9.8).put('pipes', 20, 45.2).put('pipes', 54, 45.2).put('barrel', 75.4, 49.8).put('reel', 85, 44.4).put('barrel', 14.6, 51.6).put('boat', 26, 46.4);
  m.put('table', 34, 62).put('counter', 43, 61).put('table', 51.6, 66).put('chair2', 35.6, 63).put('cot', 32.4, 67.6).put('vault9', 51.6, 59, { id: 'vault' + k, loot: 'vault' }).put('shelf', 43.6, 58.4, { id: 'ls1' + k, loot: 'labshelf' }).put('shelf', 36.7, 58.4, { id: 'ls2' + k, loot: 'labshelf' });
  // the little that grows
  for (const [x, y] of [[19.6, 18.6], [37, 18.6], [66.4, 18.6], [104, 48.8], [124, 18.6], [49.6, 57.6]]) m.put('roots9', x, y); m.put('roots9', 99, 48.4).put('bigcap', 101.6, 53.4).put('stump9', 95.4, 53.4).put('bones', 104.4, 54.8);
  // vines hang where a leak comes in, weeds stand in the cracks, reeds by the water. A few of each, never a thicket
  for (const [x, y] of [[21.6, 18.7], [47, 18.7], [77.4, 18.7], [89.4, 18.7], [129.4, 18.7], [24, 44.7], [48, 44.7], [54, 57.7]]) m.put('vine9', x, y);
  for (const [x, y] of [[24.6, 21.9], [49.6, 21.4], [86.6, 29.8], [95, 28.4], [125.6, 24.6], [18.6, 47.4], [30.6, 46.4], [72.6, 47]]) m.put('reed9', x, y);
  [[15.4, 25.2], [33, 25.4], [52, 19.4], [66, 23.4], [77.4, 30.4], [92, 23.2], [103, 29], [108.6, 25], [128, 25], [13.4, 45.8], [46, 45.4], [68.6, 51.6], [53, 60.6], [50, 61.4], [32, 65], [98, 51.6], [103.4, 56]].forEach(([x, y], i) => m.put(i & 1 ? 'weed9b' : 'weed9', x, y));
  if (open.fuse) for (const [x, y] of [[65.6, 27.8], [68.4, 28.6], [79.6, 28.4], [82, 27.6], [93.6, 28], [96.4, 28.8]]) m.put(x > 80 ? 'weed9b' : 'weed9', x, y); // light, for the first time in years
  // spore sacs: shut in the dark
  m.sacs = [[35, 21], [38, 24.6], [27, 11.4], [92, 13.6], [95, 9], [63.6, 45.6], [47, 46.2], [41.4, 58.6], [49.6, 67.6], [37.4, 66], [96.4, 50.4], [98.6, 56.6], [104.8, 52], [87.8, 48.4], [82, 63.4], [116.6, 42.6], [121, 20]]; m.sacs.forEach(([x, y], i) => m.put('sac9', x, y, { id: 'sac' + i }));
  // ---- what shifts: which side rooms are open, who has moved in, what has been left behind
  const pick = a => a[(rnd() * a.length) | 0], rooms = [['r1', 44, 26.4, [[41.2, 31.4], [46.4, 31.4], [44, 34]]], ['r2', 114, 15.6, [[111.4, 10.2], [116.6, 10.2], [114.6, 12.8]]], ['r3', 20, 55, [[17.4, 59.2], [23, 59.2], [20, 63]]], ['r4', 111, 36.8, [[108.6, 41.2], [115, 41.2], [112, 44]]]], shut = new Set(); while (shut.size < 2) shut.add((rnd() * 4) | 0); m.rooms8 = {};
  rooms.forEach(([id, x, y, l], i) => { if (shut.has(i)) { m.put('boards9', x, y, { id: id + k }); return; } m.rooms8[id] = 1; const t = pick([['ammobox', 'locker', 'suitcase'], ['suitcase', 'corpse', 'locker'], ['shelf', 'desk', 'suitcase'], ['medshelf', 'corpse', 'locker']]); l.forEach(([a, b], j) => m.put(t[j], a, b, { id: id + 'l' + j + k, loot: t[j] === 'medshelf' ? 'medshelf' : t[j] === 'shelf' ? 'labshelf' : t[j] })); m.put('bulb', l[2][0], l[2][1] - 1.2, { flick: 1 }); });
  const spots = [['corpse', 17, 20], ['scrap', 28, 24.8], ['suitcase', 40, 20], ['corpse', 53, 24.6], ['locker', 24.6, 9.8], ['suitcase', 36.6, 10.4], ['locker', 51, 9.4], ['suitcase', 70, 23.4], ['corpse', 97, 29.6], ['suitcase', 92, 24], ['suitcase', 107, 24.6], ['corpse', 126, 21], ['locker', 128, 18.9], ['ammobox', 97, 6.4], ['locker', 87.4, 8], ['locker', 8, 46], ['corpse', 30, 45.6], ['scrap', 52, 46], ['suitcase', 65, 52.2], ['locker', 50, 52.6], ['locker', 84.6, 47.4], ['corpse', 106, 52.6], ['desk', 36, 60.4], ['desk', 54, 67], ['corpse', 42, 66.6], ['ammobox', 106, 34.6], ['suitcase', 117.8, 34.6], ['locker', 81, 60.9]];
  spots.forEach(([p, x, y], i) => { const lab = y > 56 && x < 58; if (rnd() < 0.62) m.put(p, x, y, { id: 'q' + i + k, ...(p === 'scrap' ? {} : { loot: lab && rnd() < 0.6 ? 'seedbox' : p }) }); });
  for (const [p, x, y] of [['puffs', 36.4, 25], ['puffs', 20.4, 25.2], ['glows', 97, 52.6], ['glows', 103.4, 50.6], ['worms', 100.6, 56.8], ['puffs', 93, 50.6], ['puffs', 45.4, 67.8]]) if (rnd() < 0.7) m.put(p, x, y, { id: 'g' + Math.round(x) + k });
  const nests = { low: [38, 21.6], shelter: [30, 9.6], mokh: [84, 28.6], drain: [56, 45.6], lab: [44, 63.4], hollow: [101, 55], siding: [109, 34.4], fan: [92, 7.6] }; m.guests = {};
  for (const id in nests) { let r = rnd() * LINE.greenrun.guests[id].reduce((a, q) => a + q[1], 0); const who = LINE.greenrun.guests[id].find(q => (r -= q[1]) < 0)[0]; const near = camp.c2 && id === 'mokh' && who !== 'none' ? 'rats' : who; m.guests[id] = near; const [x, y] = nests[id]; GUESTS[near].forEach((f, i) => m.foe(f === 'host' ? 'ghoul' : f, x + (i - 1) * 1.7, y + (i & 1) * 0.9, { host: f === 'host' ? 1 : 0, sleep: f === 'blind' && rnd() < 0.6 ? 1 : 0 })); }
  for (const [x, y] of [[124, 21.6], [15, 47.6], [88, 63]]) if (rnd() < 0.6) m.foe(pick(['rat', 'blind', 'rat', 'moth']), x, y);
  m.exit(0, 18, 1.2, 8, 'market', 'green', 'Rynochnaya');
  m.dec(damp([[21, 21, 8], [48, 19, 7], [77, 18, 6], [90, 28, 7], [122, 21, 8], [112, 33, 4], [25, 46, 9], [48, 46, 11], [68, 48, 7], [53, 59, 6], [100, 53, 6], [80, 40, 3]]));
  m.dec(sign(70, 18 * T, 'MOKHOVAYA', S[1]), sign(92, 18 * T, 'MOKHOVAYA', S[1]), sign(6, 18 * T, 'RYNOCHNAYA'), sign(25, 5 * T, 'SHELTER 9', E[0]), sign(30.2, 57 * T, 'INSTITUTE OF SEEDS', S[1]), sign(121, 18 * T, 'BOTANICHESKAYA'), poster(81 * T, 18 * T, 1), poster(87 * T, 18 * T, 0), poster(35 * T, 5 * T, 2), mosaic(97 * T, 18 * T, 34), scrawl(33 * T, 18 * T, 'LAMP DOWN. THEY SLEEP.'), scrawl(52 * T, 18 * T, 'STONES CAN BE MOVED', S[5]), scrawl(14 * T, 44 * T, 'IT USED TO RUN DRY', S[5]), scrawl(47 * T, 5 * T, 'ALL PRESENT'), scrawl(78 * T, 42 * T, 'NO. 2 STILL WORKS', S[6]), scrawl(107 * T, 18 * T, 'THEY WENT EAST'),
    cable(66 * T, 18.2 * T, 80 * T, 18.4 * T), cable(4 * T, 18.2 * T, 22 * T, 18.3 * T), cable(44 * T, 44.2 * T, 62 * T, 44.3 * T), stain(20 * T, 21 * T, 26, S[0], 0.5), stain(48 * T, 20 * T, 24, R[0], 0.4, 2), stain(90 * T, 28 * T, 26, S[0], 0.45, 3), stain(30 * T, 9 * T, 18, E[0], 0.35, 4), stain(45 * T, 63 * T, 16, E[1], 0.35, 5), stain(77 * T, 46 * T, 22, INKY, 0.5, 6), stain(122 * T, 22 * T, 22, R[0], 0.45, 7), stain(74 * T, 25 * T, 20, B[0], 0.4, 8));
  return m;
}
const INKY = '#0a0c11';
