// The places in the game. Each map is painted with a few brushes: floors, walls, rails and props.
import { T, rng, hash2 } from './util.js';
import { M, W, sign, poster, mosaic, stain, scrawl, cable } from './art/bake.js';
import { S, B, R, G, U, E, K, A, C, X } from './palette.js';
import { ROUTES, WALKERS, CREW } from './data/roads.js';
import { LOCALS } from './data/places.js';
import { kuzn } from './maps2.js';
import { rustrun } from './maps6.js';
import { capital } from './maps7.js';
import { settle } from './maps8.js';
import { START } from './data/cabins.js';
import { bluerun, rybachya } from './maps5.js';
import { wood } from './maps3.js';
import { FOLK as LORE } from './data/lore.js';
import { FOLK as BELOW } from './data/deep.js';
import { deep } from './deepmap.js';
import { greenrun } from './maps4.js';
import { DEV } from './dev.js';
import { surface } from './citymap.js';

export class Map0 {
  constructor(id, w, h, seed) {
    Object.assign(this, { id, w, h, mat: new Uint8Array(w * h).fill(M.CONC), wall: new Uint8Array(w * h).fill(W.ROCK), rails: [], decals: [], props: [], npcs: [], foes: [], exits: [], zones: [], rads: [], spawn: {} });
    this.rnd = rng(seed);
  }
  floor(x, y, w, h, m = M.CONC) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) { this.wall[j * this.w + i] = 0; this.mat[j * this.w + i] = m; } return this; }
  paint(x, y, w, h, m) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!this.wall[j * this.w + i]) this.mat[j * this.w + i] = m; return this; }
  blob(cx, cy, rx, ry, m, onlyPaint) { for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const d = ((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2; if (d < 1 && i > 0 && j > 1 && i < this.w - 1 && j < this.h - 1) { const k = j * this.w + i; if (onlyPaint) { if (!this.wall[k]) this.mat[k] = m; } else { this.wall[k] = 0; this.mat[k] = m; } } } return this; }
  path(pts, r, m) { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.ceil(Math.hypot(c - a, d - b) * 2); for (let k = 0; k <= n; k++) this.blob(a + ((c - a) * k) / n, b + ((d - b) * k) / n, r, r, m); } return this; }
  style(x, y, w, h, s) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = j * this.w + i; if (i >= 0 && j >= 0 && i < this.w && j < this.h && this.wall[k]) this.wall[k] = s; } return this; }
  // Props are placed by tile. The number is where their feet stand.
  put(p, tx, ty, o = {}) { this.props.push({ p, x: Math.round(tx * T), y: Math.round(ty * T), ...o }); return this; }
  row(p, xs, y, o) { for (const x of xs) this.put(p, x, y, o); return this; }
  npc(id, tx, ty, o = {}) { this.npcs.push({ id, x: tx * T, y: ty * T, ...o }); return this; }
  foe(kind, tx, ty, o = {}) { this.foes.push({ kind, x: tx * T, y: ty * T, ...o }); return this; }
  exit(x, y, w, h, to, at, label) { this.exits.push({ x: x * T, y: y * T, w: w * T, h: h * T, to, at, label }); return this; }
  rad(tx, ty, r, a) { this.rads.push({ x: tx * T, y: ty * T, r: r * T, a }); return this; }
  dec(...d) { this.decals.push(...d); return this; }
}

function rooms(m, f) { // what Matvei has opened since
  if (f.dorm) {
    m.floor(18, 37, 16, 7, M.WOOD).floor(22, 32, 3, 6, M.CONC); m.style(16, 33, 20, 5, W.CREAM); m.style(20, 33, 7, 4, W.CREAM);
    for (const x of [19.8, 27.4, 30, 32.4]) m.put('bunk', x, 39.4); m.put('bulb', 21, 41.4).put('bulb', 30, 41.4).put('locker', 25.4, 38.8, { id: 'dl1', loot: 'locker' }).put('table', 28.4, 42.8).put('suitcase', 32.8, 42.9, { id: 'ds1', loot: 'suitcase' }).put('bluerug', 21.6, 43);
    m.dec(poster(29.6 * T, 37 * T, 1), scrawl(18 * T + 8, 37 * T, 'QUIET', S[5]), stain(27 * T, 42 * T, 16, B[0], 0.35, 5));
  }
  if (f.cistern) {
    m.floor(57, 4, 8, 7, M.CONC).floor(54, 7, 4, 2, M.CONC); m.style(56, 0, 10, 5, W.METAL); m.style(54, 4, 3, 3, W.BRICK); m.paint(58, 7, 6, 3, M.GRATE);
    m.put('watertank', 59.4, 7.2).put('watertank', 62.6, 7.2).put('tube', 61, 9.4).put('barrel', 64.2, 10.2); m.dec(cable(56 * T, 7.4 * T, 60 * T, 6 * T), stain(61 * T, 9 * T, 20, C[2], 0.5, 4));
  }
  if (f.sick) {
    m.floor(56, 37, 8, 7, M.TILE).floor(53, 41, 4, 2, M.TILE); m.style(55, 33, 10, 5, W.TEAL);
    m.put('cot', 58, 39.6).put('cot', 60.6, 39.6).put('medshelf', 63, 38.8, { id: 'md1', loot: 'med' }).put('tube', 60, 41.8).put('table', 62.4, 43); m.dec(poster(56.6 * T, 37 * T, 1), stain(59 * T, 41 * T, 10, E[1], 0.3, 7));
  }
  if (f.common && f.west) {
    m.floor(3, 4, 10, 7, M.WOOD).floor(6, 10, 3, 6, M.CONC); m.style(1, 0, 14, 5, W.RED);
    m.put('longtable', 7.9, 8.4).put('bench', 6.6, 9.9).put('bench', 9.5, 9.9).put('bulb', 5.2, 8).put('bulb', 10.6, 8).put('books', 11.8, 6.2, { deco: 1 }).put('banner', 4, 6.1); m.dec(mosaic(6.2 * T, 4 * T, 40));
  }
}
function home(state) {
  const m = new Map0('home', 66, 50, 101);
  Object.assign(m, { name: 'Polynnaya', sub: 'Grey Line. Home.', safe: 1, amb: [0.185, 0.195, 0.27], tone: 'home', spawn: { start: [24, 21], east: [60.5, 31], bed: [22.2, 19.5], city: [34.5, 10.4] } });
  m.floor(13, 14, 50, 4, M.GRAV).floor(14, 18, 46, 10, M.MARB).floor(14, 28, 49, 5, M.GRAV);
  m.paint(15, 28, 18, 5, M.DIRT); m.blob(33, 30.5, 3, 2, M.DIRT, 1);
  m.style(10, 9, 56, 6, W.CREAM); m.style(10, 33, 56, 3, W.CREAM); m.style(9, 14, 5, 20, W.ROCK); m.style(60, 12, 6, 3, W.LINING); m.style(60, 24, 6, 4, W.CREAM);
  // machine hall to the north-east
  m.floor(37, 4, 18, 7, M.CONC).floor(44, 10, 4, 5, M.CONC); m.paint(39, 5, 8, 4, M.GRATE); m.style(34, 0, 24, 5, W.BRICK); m.style(41, 9, 10, 4, W.BRICK);
  // the old ventilation hall: more soil
  m.floor(15, 4, 17, 7, M.CONC).floor(20, 10, 4, 5, M.CONC); m.blob(23.5, 7.5, 7.5, 2.8, M.DIRT, 1); m.style(12, 0, 22, 5, W.BRICK); m.style(17, 9, 10, 4, W.BRICK);
  // the passage to the hermetic door, and the stairs up to the city
  m.floor(33, 8, 3, 6, M.CONC); m.style(32, 3, 5, 5, W.LINING);
  // living quarters south
  m.floor(38, 37, 16, 7, M.WOOD).floor(44, 32, 3, 6, M.CONC); m.style(36, 33, 20, 5, W.TEAL); m.style(41, 33, 9, 4, W.TEAL);
  if (state.flags.west) { // the West Gallery, once cleared
    m.floor(2, 15, 13, 17, M.CONC); m.blob(8, 26.5, 5.5, 4.5, M.DIRT, 1); m.blob(7.5, 19, 5, 2.4, M.DIRT, 1); m.style(0, 10, 13, 5, W.CREAM);
    m.put('bulb', 5, 17.5).put('bulb', 11, 24).put('bunk', 4, 17.6).put('bunk', 7, 17.6).put('suitcase', 10, 17.5, { id: 'wg1', loot: 'suitcase' });
    m.npc('ilya', 11, 20);
  } else { for (let i = 0; i < 9; i++) m.put('collapse', 14.2 + (i & 1) * 0.7, 16.4 + i * 1.9, { proj: 1 }); }
  rooms(m, state.flags);
  m.rails.push({ y: 16 * T, x0: 14 * T, x1: 60 * T, worn: 0.12 }, { y: 30.5 * T, x0: 37 * T, x1: 63 * T, worn: 0.05 });
  for (const x of [18, 24, 30, 36, 42, 48, 54]) { m.put('column', x, 20.3).put('column', x, 26.6); }
  for (const x of [21, 27, 33, 39, 45, 51]) m.put('bulb', x, 23.4, { flick: x === 33 ? 1 : 0 });
  m.put('home', 23.4, 18.1).put('collapse', 58, 17.6).put('collapse', 60, 16.4).put('rubble', 56, 17.9, { id: 'hr1' });
  m.put('hermo', 34.5, 9.2, { id: 'hermo' }).put('redlamp', 32.2, 13.9);
  // life on the platform
  m.put('pantry', 45.3, 20.2).put('plate', 19.4, 19.1).put('names', 15.9, 22.4);
  m.put('stove', 42.4, 20.9).put('table', 45, 22.4).put('bench', 45, 24.1).put('samovar', 48.1, 21.6).put('fire', 34, 23.4).put('bench', 31.3, 23.3).put('bench', 36.7, 23.3).put('radio', 39, 19.6);
  m.put('board', 51.8, 20.4).put('crate', 28.6, 19.2, { id: 'hc1', store: START }); if (DEV) m.put('goldchest', 26, 19.2, { id: 'gold' });
  m.put('tent', 56, 21.6).put('tent', 57, 25.4).put('barrel', 53.4, 19.4).put('crate', 52.6, 26.8, { deco: 1 });
  m.put('workbench', 50.4, 6.7).put('pedalgen', 41, 7, { fixed: 1 }).put('purifier', 45.4, 6.6, { fixed: 1 }).put('locker', 53.6, 6.2, { id: 'hl1', loot: 'locker' }).put('tube', 50, 8, { flick: 1 }).put('tube', 42, 8);
  m.put('bulb', 23.5, 7.6).put('barrel', 30.7, 5.9).put('barrel', 31.6, 6.4).put('scrap', 17, 6.3, { id: 'hs1' }).put('puffs', 16.6, 9.6, { id: 'hp1' });
  m.put('bunk', 40, 39.4).put('bunk', 43, 39.4).put('bunk', 50, 39.4).put('locker', 52.3, 38.8, { id: 'hl2', loot: 'locker' }).put('shelf', 46.6, 38.8, { id: 'hsh', loot: 'shelf' }).put('table', 47, 42.4).put('bulb', 46, 41.5).put('rug', 42, 42.6);
  m.put('gate', 61, 33.05, {}).put('sandbags', 57.4, 29.3).put('jack', 41.6, 33.05).put('redlamp', 59.5, 29).put('bulb', 18, 30.6).put('bulb', 27, 30.6).put('bulb', 53, 30.4);
  m.npc('zoya', 43.6, 21.6).npc('matvei', 48.2, 7.6).npc('anya', 55.6, 27.4).npc('yegor', 58.8, 28.9).npc('cat', 37, 24.8);
  m.track = [[39 * T, 30.5 * T], [63.5 * T, 30.5 * T]]; m.carAt = { bed: 49, start: 49, east: 59.4 };
  m.exit(62, 28, 2, 5, 'line4', 'west', 'the tunnel');
  m.dec(sign(26, 14 * T, 'POLYNNAYA'), sign(48.5, 14 * T, 'POLYNNAYA'), mosaic(40 * T, 14 * T, 54), poster(38.7 * T, 14 * T, 0), poster(56 * T, 14 * T, 2), poster(20 * T, 4 * T, 1), poster(52 * T, 37 * T, 2), stain(47 * T, 24 * T, 18, B[1], 0.3), stain(29 * T, 26 * T, 22, S[0], 0.35, 3), cable(39.5 * T, 6.6 * T, 45 * T, 6.4 * T), cable(46 * T, 7 * T, 46 * T, 14 * T), scrawl(27 * T, 4 * T, 'SOIL IS LIFE', G[4]));
  return settle(m, state);
}

function line4() {
  const m = new Map0('line4', 150, 42, 202);
  Object.assign(m, { name: 'Grey Line, km 4', sub: 'Between Polynnaya and Rynochnaya', amb: [0.19, 0.205, 0.255], tone: 'tunnel', spawn: { west: [3, 21], east: [146, 21], hatch: [71, 11.9] } });
  m.floor(0, 16, 150, 10, M.GRAV); m.style(0, 0, 150, 42, W.ROCK); m.style(0, 12, 150, 4, W.LINING); m.style(0, 26, 150, 4, W.LINING);
  m.open = (x, y) => y >= 16 && y < 26;
  // guard post
  m.floor(24, 6, 12, 8, M.CONC).floor(29, 13, 3, 4, M.CONC); m.style(22, 2, 16, 4, W.BRICK); m.style(26, 12, 9, 3, W.BRICK);
  // caved-in pockets
  m.blob(45, 28, 5, 4, M.DIRT).blob(47, 32, 4, 3, M.MOSS); m.blob(86, 13, 7, 4, M.CONC).blob(90, 11, 5, 3, M.MOSS); m.blob(12, 28, 3, 3, M.DIRT);
  m.blob(84, 21, 9, 3.6, M.WATER, 1).blob(90, 18, 5, 2.4, M.SLUDGE, 1);
  // hidden service recess behind a cracked wall
  m.floor(67, 10, 8, 3, M.CONC).floor(70, 13, 2, 3, M.CONC); m.style(65, 6, 12, 5, W.BRICK); m.style(65, 13, 12, 3, W.LINING);
  // bandit camp in the old switch room
  m.floor(104, 30, 18, 8, M.CONC).floor(111, 25, 4, 6, M.CONC); m.paint(106, 32, 7, 4, M.WOOD); m.style(102, 26, 22, 5, W.BRICK); m.blob(120, 34, 4, 3, M.CONC);
  // fungus corner
  m.blob(133, 13, 6, 4, M.MOSS).blob(136, 10, 4, 3, M.MOSS); m.put('rootdoor', 138, 8.8, { to: 'wood', at: 'door', label: 'a hole between the roots', id: 'root' }); m.spawn.root = [136.6, 10.8]; m.put('shaft', 11, 16.9, { id: 'shaft' }); m.spawn.shaft = [11, 17.8];
  m.rails.push({ y: 18.4 * T, x0: 0, x1: 150 * T, worn: 0.2, gap: x => x > 830 && x < 1010 }, { y: 23.4 * T, x0: 0, x1: 150 * T, worn: 0.03, shiny: 1 });
  // The handcar's way through: round the two wagons on the south track, where something else also runs.
  { const n = 18.4 * T, q = 23.4 * T; m.track = [[0, n], [37 * T, n], [49 * T, q], [64.5 * T, q], [76.5 * T, n], [96.5 * T, n], [108.5 * T, q], [123 * T, q], [135 * T, n], [150 * T, n]]; m.carAt = { west: 3.2, east: 145.6 }; }
  m.put('wagon', 57, 19.7).put('wagon', 116, 19.7).put('rubble', 50.5, 19, { id: 'r1' }).put('rubble', 63.7, 18.2, { id: 'r2' });
  for (const x of [8, 20, 34, 78, 99, 128, 144]) m.put('redlamp', x, 17.2, { flick: x % 3 === 0 ? 1 : 0 });
  m.put('lamp', 31, 11.4).put('ammobox', 26, 7.4, { id: 'a1' }).put('locker', 34, 8, { id: 'l1', loot: 'locker' }).put('table', 29.5, 9).put('corpse', 33, 11.5, { id: 'c1', loot: 'corpse' }).put('sandbags', 27, 17.3).put('crate', 24.9, 12.6, { id: 'cr1', loot: 'crate' });
  m.put('scrap', 14, 17.3, { id: 's1' }).put('scrap', 12, 28.7, { id: 's2' }).put('scrap', 38, 25.5, { id: 's3' }).put('scrap', 74.6, 25.4, { id: 's4' }).put('scrap', 96, 17.4, { id: 's5' }).put('scrap', 126, 25.4, { id: 's6' }).put('scrap', 139, 17.4, { id: 's7' }).put('scrap', 49, 32.6, { id: 's8' });
  m.put('puffs', 43, 29.6, { id: 'p1' }).put('puffs', 46.4, 27.6, { id: 'p2' }).put('puffs', 48, 34, { id: 'p3' }).put('glows', 44.8, 33.2, { id: 'g1' }).put('puffs', 11, 27.8, { id: 'p4' }).put('glows', 131, 12, { id: 'g2' }).put('glows', 136.6, 9.6, { id: 'g3' }).put('puffs', 134.4, 14.4, { id: 'p5' }).put('puffs', 129.6, 14.6, { id: 'p6' }).put('glows', 90, 9.8, { id: 'g4' }).put('worms', 138, 11.6, { id: 'w1' });
  m.put('radbarrel', 88, 13.4).put('radbarrel', 90, 14.4).put('barrel', 85, 12.4).put('suitcase', 92.4, 11, { id: 'sc1', loot: 'suitcase' }).put('corpse', 83, 13.6, { id: 'c2', loot: 'corpse' });
  m.put('crack', 71, 16.1, { id: 'crack' }).put('hatch', 71, 10.9, { to: 'ducts', at: 'up', label: 'the service duct' }).put('redlamp', 68.6, 11);
  m.put('fire', 112, 34.4).put('bench', 109, 34.2).put('crate', 105.4, 32.2, { id: 'cr2', loot: 'crate' }).put('ammobox', 107.2, 32, { id: 'a2' }).put('ammobox', 121.4, 33.4, { id: 'a3' }).put('suitcase', 119.4, 36.4, { id: 'sc2', loot: 'suitcase' }).put('bunk', 116, 32.4).put('sandbags', 109.6, 26.4).put('sandbags', 117, 26.4).put('locker', 118.6, 32.2, { id: 'l2', loot: 'locker', always: 'barrel_long' });
  m.put('crate', 60, 24.9, { id: 'cr3', loot: 'crate' }).put('barrel', 40, 17.2).put('barrel', 41, 17.4).put('wreck', 100.6, 17.9, { id: 'wreck' });
  m.foe('rat', 17, 24).foe('rat', 40, 20).foe('rat', 42, 22).foe('rat', 46, 31).foe('rat', 47.4, 29.6).foe('rat', 76, 19).foe('rat', 78, 21).foe('rat', 80, 24).foe('rat', 97, 21).foe('rat', 126, 18);
  m.foe('blind', 62, 21.5).foe('blind', 89, 12.6).foe('blind', 130, 13.2).foe('moth', 87, 10).foe('moth', 133, 9.6).foe('moth', 135, 12);
  m.foe('bandit', 110, 33.2).foe('bandit', 114.6, 35).foe('bandit', 107, 35.6).foe('bandit', 113, 27.4);
  m.rad(89, 13, 6, 5).rad(88, 18.6, 5, 2.2);
  m.exit(0, 16, 1.2, 10, 'home', 'east', 'Polynnaya').exit(148.8, 16, 1.2, 10, 'market', 'west', 'Rynochnaya');
  m.dec(sign(4, 16 * T, 'POLYNNAYA 200 M'), sign(134, 16 * T, 'RYNOCHNAYA'), scrawl(38 * T, 16 * T, 'WALK ON THE LEFT SIDE'), scrawl(76.4 * T, 16 * T, 'NOBODY IS COMING'), scrawl(104 * T, 16 * T, 'TOLL AHEAD'), poster(31.6 * T, 6 * T, 1), stain(62 * T, 21 * T, 20, E[0], 0.5), stain(33 * T, 11 * T, 14, E[1], 0.4, 2), stain(112 * T, 27 * T, 15, E[0], 0.5, 4), cable(40 * T, 16.2 * T, 52 * T, 16.4 * T));
  return m;
}

function market() {
  const m = new Map0('market', 64, 40, 303);
  Object.assign(m, { name: 'Rynochnaya', sub: 'Amber Line. The market station.', safe: 1, amb: [0.19, 0.18, 0.23], tone: 'market', spawn: { west: [5.5, 30.5], marfa: [18.6, 30.4], east: [59.6, 30.6], green: [58.8, 31.6] } });
  m.floor(6, 13, 52, 4, M.GRAV).floor(7, 17, 50, 11, M.MARB).floor(0, 28, 64, 5, M.GRAV);
  m.style(3, 8, 58, 5, W.RED); m.style(3, 33, 58, 3, W.RED); m.style(0, 24, 7, 4, W.LINING); m.style(0, 33, 7, 3, W.LINING); m.style(58, 24, 6, 4, W.LINING); m.style(58, 33, 6, 3, W.LINING);
  m.open = (x, y) => (x < 2 || x > 61) && y >= 28 && y < 33;
  m.floor(24, 3, 14, 7, M.TILE).floor(29, 8, 4, 6, M.TILE); m.style(21, 0, 20, 4, W.TEAL); m.style(26, 8, 10, 5, W.TEAL);
  m.rails.push({ y: 15 * T, x0: 6 * T, x1: 58 * T }, { y: 30.5 * T, x0: 0, x1: 64 * T });
  m.put('wagon', 17, 17.1).put('wagon', 47, 17.1);
  for (const x of [11, 18, 25, 38, 45, 52]) m.put('column', x, 19.4).put('column', x, 26.4);
  for (const x of [14.5, 21.5, 31.5, 41.5, 48.5]) m.put('bulb', x, 20.6).put('bulb', x, 26.8);
  m.put('stall', 14.5, 21.4).put('stall', 21.6, 21.4).put('stall', 41.6, 21.4).put('stall', 48.6, 21.4).put('fire', 31.5, 23.2).put('bench', 28.6, 23.2).put('bench', 34.4, 23.2).put('table', 35, 26.4).put('bench', 31, 26.6);
  m.put('crate', 11.6, 21.4, { deco: 1 }).put('crate', 38.4, 21.8, { deco: 1 }).put('barrel', 45, 21.6).put('tent', 54, 24.8).put('tent', 9.4, 25.4).put('board', 28.6, 18.9).put('turnstile', 8, 28.4).put('sandbags', 8, 29.4).put('sandbags', 8, 33).put('redlamp', 6, 29.4).put('collapse', 57, 16.8).put('gate', 58, 33.05, { flag: 'east' }).put('redlamp', 55.6, 29);
  m.put('bunk', 26, 6.4).put('bunk', 29, 6.4).put('shelf', 34, 5.9, { deco: 1 }).put('table', 36, 7.6).put('tube', 31, 6.4).put('stove', 53.4, 20.3).put('workbench', 45.6, 27.2);
  m.npc('gleb', 14.5, 20.3, { dir: 0 }).npc('faina', 21.6, 20.3, { dir: 0 }).npc('mint', 41.6, 20.3, { dir: 0 }).npc('seed', 48.6, 20.3, { dir: 0 }).npc('osip', 33, 7.6).npc('vesna', 29, 24.6).npc('crowd1', 17.6, 23.4).npc('crowd2', 37.2, 24.4).npc('crowd3', 50.4, 24).npc('crowd4', 24.6, 24.2).npc('guard', 9.4, 32.2).npc('lukerya', 54.8, 26.9, { dir: 0 });
  // Marfa's corner: where the caravans load
  m.put('chalk', 17.6, 33.05).put('cart', 22.4, 33).put('bales', 26.6, 33).put('bales', 13.4, 33.02).put('lamp', 15.4, 33);
  m.npc('marfa', 17.4, 29.3, { dir: 0 }).npc('porter1', 24.6, 32.4, { dir: 3 }).npc('porter2', 20, 32.6, { dir: 2 });
  m.put('cart', 35.4, 33).put('lamp', 38.8, 33).npc('cap_wagoner', 33, 32.5, { dir: 0 }); // the salt wagon to the capital
  m.npc('arkady', 56, 29.8, { dir: 0 }); m.exits.push({ x: 62.8 * T, y: 28 * T, w: 1.2 * T, h: 5 * T, fork: 1 });
  m.track = [[0, 30.5 * T], [64 * T, 30.5 * T]]; m.carAt = { west: 3.2, east: 59.6 };
  m.exit(0, 28, 1.2, 5, 'line4', 'east', 'the tunnel');
  m.dec(sign(28, 13 * T, 'RYNOCHNAYA'), sign(38, 13 * T, 'TRADE UNDER TRUCE', E[1]), poster(9 * T, 13 * T, 0), poster(36 * T, 13 * T, 1), poster(23 * T, 13 * T, 2), stain(20 * T, 24 * T, 24, B[1], 0.3), stain(44 * T, 25 * T, 20, S[0], 0.3, 2));
  return m;
}

function ducts() {
  const m = new Map0('ducts', 58, 48, 404);
  Object.assign(m, { name: 'Service Duct 4-B', sub: 'Not on any map', amb: [0.18, 0.2, 0.235], tone: 'deep', spawn: { up: [8, 8.4], down: [47, 40.6] } });
  m.floor(5, 6, 7, 5, M.CONC); m.path([[8, 9], [8, 16], [16, 18], [22, 14], [30, 13]], 1.9, M.CONC); m.path([[22, 14], [21, 24], [12, 28], [11, 36]], 1.7, M.CONC); m.path([[11, 36], [22, 38], [30, 33], [30, 24], [30, 13]], 1.8, M.GRAV); m.path([[30, 13], [42, 11], [48, 17], [44, 25], [47, 33], [47, 40]], 1.9, M.CONC); m.path([[30, 33], [38, 36], [47, 34]], 1.6, M.MOSS);
  m.path([[44, 11.6], [48, 9], [52, 8.4]], 1.5, M.CONC).blob(52, 8.6, 4.6, 3.2, M.DIRT); m.blob(12, 36, 5, 4, M.MOSS).blob(30, 24, 5, 4, M.WATER).blob(45, 24, 5, 4, M.MOSS).blob(31, 12, 5, 3, M.GRATE).blob(47, 39, 4, 3, M.CONC).blob(18, 18, 3, 2, M.WATER, 1).blob(24, 37, 3, 2, M.WATER, 1);
  m.style(3, 2, 11, 5, W.BRICK); m.style(43, 34, 9, 4, W.BRICK);
  m.put('hatch', 8, 7, { to: 'line4', at: 'hatch', label: 'the main tunnel' }).put('redlamp', 8, 8).put('ladder', 47, 38.2, { to: 'tikhaya', at: 'duct', label: 'down to Tikhaya' }).put('tube', 31, 11, { flick: 1 });
  m.put('glows', 10, 35, { id: 'g1' }).put('glows', 14, 37.6, { id: 'g2' }).put('glows', 46.4, 22.6, { id: 'g3' }).put('glows', 42.4, 25, { id: 'g4' }).put('puffs', 13.4, 34.2, { id: 'p1' }).put('worms', 11.6, 38.4, { id: 'w1' }).put('worms', 47.6, 26, { id: 'w2' }).put('puffs', 37, 36, { id: 'p2' });
  m.put('scrap', 33.6, 11.8, { id: 's1' }).put('scrap', 20.4, 26, { id: 's2' }).put('locker', 28.4, 10.8, { id: 'l1', loot: 'locker', always: 'filter' }).put('ammobox', 9.4, 33.8, { id: 'a1' }).put('corpse', 45.4, 16, { id: 'c1', loot: 'corpse' }).put('shelf', 49, 37.6, { id: 'sh1', loot: 'shelf' }).put('rubble', 37.4, 12, { id: 'r1' });
  m.put('nest', 53, 8, { id: 'nest' }).put('glows', 49.4, 10, { id: 'g5' }); for (const [x, y] of [[8.4, 14], [15, 17.4], [25, 13.4], [21, 23], [12.4, 30], [16.4, 37.2], [27, 35.6], [30.6, 19.4], [37.4, 11.2], [46, 14.6], [44.6, 20.6], [46, 30], [37, 35.2], [50.6, 7.6]]) m.put('vent', x, y); // she can be behind any of them
  m.foe('blind', 21.4, 21, { sleep: 1 }).foe('blind', 30, 28.6, { sleep: 1 }).foe('blind', 45, 27, { sleep: 1 }).foe('blind', 24, 37, { sleep: 1 }).foe('rat', 14, 29).foe('rat', 12, 31).foe('moth', 44, 23).foe('moth', 11, 35.4);
  m.rad(30, 24, 5, 2);
  m.dec(scrawl(5.6 * T, 6 * T, 'QUIET', E[2]), stain(21 * T, 22 * T, 12, E[0], 0.5), stain(30 * T, 29 * T, 12, E[0], 0.5, 6));
  return m;
}

function tikhaya() {
  const m = new Map0('tikhaya', 62, 42, 505);
  Object.assign(m, { name: 'Tikhaya', sub: 'The quiet station. No one has answered since autumn.', amb: [0.175, 0.21, 0.225], tone: 'deep', spawn: { duct: [55, 19] } });
  m.floor(4, 12, 48, 5, M.WATER).floor(4, 17, 48, 10, M.MARB).floor(4, 27, 48, 6, M.WATER).floor(51, 15, 7, 7, M.CONC);
  m.blob(22, 22, 9, 4.6, M.WATER, 1).blob(34, 26, 6, 3, M.WATER, 1).blob(12, 18, 5, 3, M.WATER, 1).blob(30, 17, 5, 2, M.WATER, 1);
  m.style(2, 7, 60, 6, W.TEAL); m.style(2, 33, 54, 4, W.TEAL); m.style(50, 9, 10, 6, W.BRICK); m.floor(6, 4, 9, 6, M.TILE).floor(9, 9, 3, 4, M.TILE); m.style(4, 0, 13, 4, W.TEAL); m.style(6, 9, 9, 3, W.TEAL);
  for (const [x, b] of [[10, 0], [16, 1], [22, 1], [28, 0], [34, 0], [40, 1], [46, 0]]) m.put(b ? 'columnB' : 'column', x, 19.2).put(b ? 'column' : 'columnB', x, 26.4);
  m.put('wagon', 39, 31.4).put('ladder', 55, 16.8, { to: 'ducts', at: 'down', label: 'up to the duct' }).put('redlamp', 52.6, 16.4).put('tube', 36, 21, { flick: 1 }).put('tube', 10, 7, { flick: 1 });
  m.put('corpse', 48, 22, { id: 'c1', loot: 'corpse' }).put('corpse', 31, 23.4, { id: 'c2', loot: 'corpse' }).put('corpse', 12, 24.6, { id: 'c3', loot: 'corpse' }).put('suitcase', 44, 24.6, { id: 'sc1', loot: 'suitcase' }).put('suitcase', 37, 19.8, { id: 'sc2', loot: 'suitcase' }).put('locker', 13.4, 6, { id: 'l1', loot: 'locker', always: 'silencer' }).put('shelf', 9.6, 5.9, { id: 'sh1', loot: 'shelf' }).put('ammobox', 7.2, 7.4, { id: 'a1' }).put('bench', 43, 20).put('bench', 14.6, 21.8).put('radio', 7.4, 5.8, { id: 'tape', tape: 1 }).put('radbarrel', 19, 25).put('radbarrel', 26, 19).put('crate', 47.4, 18.2, { id: 'cr1', loot: 'crate' }).put('glows', 5.4, 25.2, { id: 'g1' }).put('glows', 6.6, 18.2, { id: 'g2' });
  m.foe('vod', 22, 23).foe('rat', 41, 22).foe('rat', 42.6, 23.6).foe('moth', 38, 21);
  m.rad(24, 22, 15, 4).rad(19, 24, 5, 5).rad(26, 18.4, 4, 4).rad(39, 28, 7, 1.6);
  m.dec(sign(23, 12 * T, 'TIKHAYA'), sign(43, 12 * T, 'TIKHAYA'), mosaic(32 * T, 12 * T, 54), scrawl(17 * T, 12 * T, 'IT LIVES UNDER'), poster(48.6 * T, 12 * T, 0), poster(37 * T, 12 * T, 1), stain(31 * T, 23 * T, 14, E[0], 0.6), stain(47 * T, 22 * T, 14, E[0], 0.5, 3));
  return m;
}

// The stretch you walk with a caravan. Built anew for every journey, from its route and what is waiting on the way.
export const ROAD_W = 132, evAt = i => 27 + i * 24;
function road(state) {
  const tr = state.trek || { route: 'zav', seed: 1, ev: [] }, r = ROUTES[tr.route], w = ROAD_W, m = new Map0('road', w, 29, 900 + tr.seed * 7), rnd = m.rnd, y0 = 14.4;
  const th = { dry: [W.LINING, M.CONC, [0.19, 0.205, 0.255]], amber: [W.LINING, M.CONC, [0.2, 0.198, 0.245]], blue: [W.TEAL, M.CONC, [0.175, 0.21, 0.25]], rust: [W.METAL, M.CONC, [0.2, 0.19, 0.24]], green: [W.ROCK, M.MOSS, [0.18, 0.212, 0.225]] }[r.th];
  Object.assign(m, { name: r.n, sub: 'With the caravan to ' + r.via[r.via.length - 1], amb: th[2], tone: 'tunnel', spawn: { west: [5, 16.6] }, key: 'road' + tr.route + tr.seed });
  m.floor(0, 10, w, 9, M.GRAV); m.style(0, 0, w, 29, W.ROCK).style(0, 6, w, 4, th[0]).style(0, 19, w, 4, th[0]); m.open = (x, y) => y >= 10 && y < 19;
  for (let x = 6; x < w; x += 9 + rnd() * 8) { const up = rnd() < 0.5; m.blob(x, up ? 9.6 : 19.2, 3 + rnd() * 3, 1.6 + rnd() * 1.6, rnd() < 0.5 ? th[1] : M.DIRT); }
  const pockets = tr.ev.map((_, i) => evAt(i)); for (const x of pockets) { m.blob(x + 1, 7.4, 5.4, 3.4, th[1]).blob(x - 2, 21.4, 5, 3, r.th === 'green' ? M.MOSS : M.DIRT); }
  if (r.th === 'blue') for (let x = 14; x < w - 8; x += 15 + rnd() * 9) m.blob(x, 11.4 + rnd() * 6, 6 + rnd() * 4, 1.6 + rnd() * 1.6, rnd() < 0.75 ? M.WATER : M.SLUDGE, 1);
  if (r.th === 'green') for (let x = 9; x < w - 6; x += 12 + rnd() * 8) m.blob(x, 10 + rnd() * 9, 4 + rnd() * 4, 1.4 + rnd() * 1.6, M.MOSS, 1);
  m.rails.push({ y: y0 * T, x0: 0, x1: w * T, worn: r.th === 'green' ? 0.3 : 0.1 }); const clear = x => pockets.every(p => Math.abs(p - x) > 5); let id = 0;
  for (let x = 9; x < w - 4; x += 15) if (clear(x)) r.th === 'amber' ? m.put('bulb', x, 11.4, { flick: rnd() < 0.3 ? 1 : 0 }) : r.th !== 'green' && m.put('redlamp', x, 11.3, { flick: rnd() < 0.4 ? 1 : 0 });
  for (let x = 13; x < w - 6; x += 10 + rnd() * 6) { const south = rnd() < 0.5, y = south ? 18.5 : 11.4, k = { dry: ['scrap', 'barrel', 'rubble'], amber: ['crate', 'barrel', 'scrap'], blue: ['scrap', 'puffs', 'barrel'], rust: ['scrap', 'scrap', 'barrel', 'ammobox'], green: ['glows', 'puffs', 'worms', 'glows'] }[r.th]; const p = k[(rnd() * k.length) | 0]; if (clear(x)) m.put(p, x, y, { id: 'p' + id++, ...(p === 'crate' ? { loot: 'crate' } : {}) }); }
  tr.ev.forEach((e, i) => { const x = evAt(i); if (rnd() < 0.8) { const p = ['locker', 'suitcase', 'corpse', 'crate'][(rnd() * 4) | 0]; m.put(p, x + 2, 6.9, { id: 'e' + i, loot: p }); }
    if (e === 'rubble') m.put('rubble', x, 14.3, { id: 'er' + i }).put('rubble', x + 0.7, 15.6, { id: 'es' + i });
    if (e === 'toll') m.put('barricade', x, 15.6, { id: 'bar' + i }).put('sandbags', x + 3.4, 12.6).put('sandbags', x + 3.4, 18.2).put('fire', x - 1.4, 8.2);
    if (e === 'gas') { m.rad(x, 14, 7.5, 3.6); m.put('radbarrel', x - 1, 7.4).put('radbarrel', x - 3, 21.4); m.dec(stain(x * T, 14 * T, 34, X[0], 0.3, i)); }
    if (e === 'moths') m.put('glows', x + 3.6, 8, { id: 'eg' + i }); if (e === 'blind') m.foe('blind', x - 1.4, 11.8, { sleep: 1 }).foe('blind', x + 3.6, 17.9, { sleep: 1 }).foe('blind', x + 8, 11.7, { sleep: 1 }).dec(stain(x * T, 12 * T, 16, E[0], 0.5, i));
  });
  const say = { dry: ['COUNT YOUR LAMPS', 'KEEP RIGHT'], amber: ['HONEST WEIGHT', 'TOLL IS THEFT'], blue: ['MIND THE STEP', 'IT IS DEEPER THAN IT WAS'], rust: ['NO CREDIT', 'WOLVES'], green: ['DO NOT EAT', 'IT HEARS WITH ITS ROOTS'] }[r.th]; [0.2, 0.72].forEach((k, i) => m.dec(scrawl(Math.round(w * k) * T, 10 * T, say[i])));
  m.dec(sign(w - 14, 10 * T, r.via[r.via.length - 1].toUpperCase()), poster(18 * T, 10 * T, tr.seed));
  m.exit(0, 10, 1.2, 9, r.back, r.back === 'home' ? 'east' : 'marfa', 'back').exit(w - 1.2, 10, 1.2, 9, r.back, r.back === 'home' ? 'east' : 'marfa', 'on'); return m;
}
export const MAPS = { surface, home, line4, market, ducts, tikhaya, road, bluerun, rybachya, rustrun, kuzn, wood, deep, greenrun, capital };

// How everyone looks.
export const LOOKS = {
  player: { coat: B, ci: 4, hat: 'ushanka', scarf: E[2], pack: 1, pants: S[2], pants2: S[1] },
  zoya: { coat: G, ci: 3, hat: 'kerchief', skirt: 1, apron: 1, hair: S[6], skin: 2 },
  matvei: { coat: U, ci: 1, hat: 'cap', hatc: S.slice(2), beard: S[5], hair: S[5], glasses: 1 },
  anya: { coat: E, ci: 2, hair: R[3], long: 1, scarf: A[1], skin: 3, small: 1 },
  yegor: { coat: G, ci: 2, hat: 'helmet', armor: 1, beard: B[2] },
  ilya: { coat: S, ci: 4, hat: 'hood', hatc: B, hi: 3, skin: 1 },
  gleb: { coat: R, ci: 2, hat: 'ushanka', hatc: S, beard: B[1], skin: 2 },
  faina: { coat: S, ci: 2, hair: B[1], hat: 'bun', scarf: E[2], armor: 1 },
  mint: { coat: B, ci: 2, hat: 'cap', hatc: R, glasses: 1, skin: 3 },
  seed: { coat: G, ci: 4, hat: 'kerchief', hatc: U.concat(U[3]), skirt: 1, skin: 1 },
  osip: { coat: A.concat(S[8]), ci: 1, hair: S[6], beard: S[6], glasses: 1 },
  vesna: { coat: G, ci: 1, hat: 'hood', hatc: G, hi: 2, armor: 1, pack: 1, hair: B[2] },
  guard: { coat: S, ci: 3, hat: 'helmet', armor: 1 },
  crowd1: { coat: U, ci: 2, hat: 'ushanka' }, crowd2: { coat: B, ci: 3, hair: B[2], beard: B[2] }, crowd3: { coat: R, ci: 1, hat: 'kerchief', hatc: G.slice(1), skirt: 1 }, crowd4: { coat: S, ci: 4, hat: 'hood', skin: 1 },
  bandit: [{ coat: S, ci: 2, hat: 'balaclava', armor: 1 }, { coat: B, ci: 2, hat: 'balaclava', hatc: E.concat(E[3]), scarf: S[3] }, { coat: G, ci: 2, hat: 'hood', beard: B[1], skin: 1 }],
};
for (const o of [WALKERS, CREW, LOCALS, LORE, BELOW]) for (const k in o) LOOKS[k] = o[k].look;
