// The two roads out from Rynochnaya, and the stations at the end of them.
import { T } from './util.js';
import { M, W, sign, poster, mosaic, stain, scrawl, cable } from './art/bake.js';
import { S, B, R, G, U, E, C, X } from './palette.js';
import { Map0 } from './maps.js';

export function bluerun() { // half under water
  const w = 126, m = new Map0('bluerun', w, 40, 606), y = 18.4;
  Object.assign(m, { name: 'Blue Line, km 11', sub: 'Between Rynochnaya and Rybachya', amb: [0.178, 0.208, 0.255], tone: 'tunnel', spawn: { west: [3.5, 21], east: [w - 3.5, 21] } });
  m.floor(0, 15, w, 11, M.GRAV); m.style(0, 0, w, 40, W.ROCK).style(0, 10, w, 5, W.TEAL).style(0, 26, w, 4, W.TEAL); m.open = (a, b) => b >= 15 && b < 26;
  m.paint(0, 21, w, 5, M.WATER); for (const x of [4, 24, 48, 70, 96, 119]) m.blob(x, 23, 4.5, 3.4, M.GRAV, 1); for (const [x, r] of [[14, 6], [37, 7], [60, 6], [84, 8], [108, 7]]) m.blob(x, 18, r, 1.7, M.WATER, 1);
  // the drowned siding to the south
  m.blob(37, 30, 8, 4.4, M.WATER).blob(43, 33, 5, 3, M.MOSS).blob(32, 32, 4, 3, M.WATER).blob(84, 29.4, 7, 3.6, M.WATER).blob(90, 32, 4, 3, M.CONC);
  // Sadovaya, which does not open
  m.floor(48, 11, 16, 5, M.MARB); m.style(46, 6, 20, 5, W.CREAM);
  m.rails.push({ y: y * T, x0: 0, x1: w * T, worn: 0.12 }, { y: 23.6 * T, x0: 0, x1: w * T, worn: 0.5, gap: x => (x > 420 && x < 700) || (x > 1200 && x < 1500) }); m.track = [[0, y * T], [w * T, y * T]]; m.carAt = { west: 3.2, east: w - 3.2 };
  for (const x of [9, 22, 35, 73, 88, 101, 114, 122]) m.put('lantern', x, 16.2); for (const x of [50, 61]) m.put('redlamp', x, 12.4);
  m.put('slot', 56, 11.9, { id: 'sadova' }).put('bench', 52, 13.6).put('collapse', 47.4, 13.4).put('collapse', 64.6, 13.4).put('suitcase', 60, 13, { id: 'sc1', loot: 'suitcase' });
  m.put('boat', 36.6, 31.4).put('corpse', 43.6, 32.4, { id: 'c1', loot: 'corpse' }).put('locker', 90.6, 30.6, { id: 'l1', loot: 'locker', always: 'grip' }).put('crate', 92.6, 32.4, { id: 'cr1', loot: 'crate' }).put('net', 17.6, 16.3).put('boat', 66, 25);
  m.put('spot', 26.6, 24.4, { id: 'f1', cast: [34, -4] }).put('bench', 23.4, 24.8).put('fire', 21, 24.4).put('spot', 97.8, 24.2, { id: 'f2', cast: [-34, -2] });
  m.put('glows', 45, 34, { id: 'g1' }).put('glows', 41, 34.6, { id: 'g2' }).put('puffs', 71.4, 25, { id: 'p1' }).put('puffs', 69, 24.4, { id: 'p2' }).put('worms', 93, 33.4, { id: 'w1' }).put('scrap', 46.6, 24.8, { id: 's1' }).put('scrap', 80, 16.6, { id: 's2' }).put('scrap', 106, 16.6, { id: 's3' }).put('radbarrel', 81, 30.4).put('radbarrel', 87, 28);
  m.foe('rat', 44, 23).foe('rat', 46.4, 24).foe('rat', 72, 23.6).foe('rat', 69.4, 23).foe('moth', 41, 31).foe('moth', 58, 13.4).foe('blind', 40, 32.4, { sleep: 1 }).foe('blind', 91, 31.6, { sleep: 1 }).foe('blind', 82, 23.4).foe('rat', 109, 23);
  m.rad(84, 29.6, 6, 3.4); m.npc('timokha', 25.2, 24.4, { dir: 2 });
  m.exit(0, 15, 1.2, 11, 'market', 'east', 'Rynochnaya').exit(w - 1.2, 15, 1.2, 11, 'rybachya', 'west', 'Rybachya');
  m.dec(sign(52, 11 * T, 'SADOVAYA', S[1]), scrawl(49 * T, 11 * T, 'SLEEPING', S[5]), scrawl(28 * T, 15 * T, 'MIND THE STEP'), scrawl(76 * T, 15 * T, 'THERE IS NO STEP'), sign(112, 15 * T, 'RYBACHYA', U[0]), poster(62.6 * T, 11 * T, 1), poster(18 * T, 15 * T, 2), stain(82 * T, 22 * T, 14, E[0], 0.5), stain(56 * T, 14 * T, 18, C[1], 0.4, 3), cable(5 * T, 15.2 * T, 21 * T, 15.3 * T), cable(90 * T, 15.2 * T, 104 * T, 15.3 * T));
  return m;
}

export function rybachya() { // a platform by black water
  const m = new Map0('rybachya', 68, 46, 707);
  Object.assign(m, { name: 'Rybachya', sub: 'Blue Line. The fishing station.', safe: 1, amb: [0.172, 0.196, 0.25], tone: 'quay', spawn: { west: [4, 17.6] } });
  m.floor(0, 13, 62, 5, M.GRAV).floor(5, 18, 57, 7, M.MARB).floor(4, 25, 59, 15, M.WATER); m.style(0, 8, 68, 5, W.TEAL).style(2, 40, 64, 4, W.TEAL).style(0, 18, 5, 4, W.LINING); m.open = (a, b) => a < 2 && b >= 13 && b < 18;
  // jetties, and the smokehouse on its own piles
  m.floor(13, 25, 3, 9, M.WOOD).floor(26, 25, 3, 11, M.WOOD).floor(20, 33, 9, 3, M.WOOD).floor(40, 25, 3, 4, M.WOOD).floor(38, 28, 17, 7, M.WOOD);
  m.blob(8, 26, 4, 2, M.DIRT).blob(59, 25.6, 3.4, 2.2, M.MOSS); m.deep = [[4, 27, 59, 13]];
  // where they sleep, tied together
  m.floor(22, 3, 16, 7, M.WOOD).floor(28, 9, 4, 5, M.CONC); m.style(20, 0, 20, 3, W.TEAL).style(20, 9, 8, 4, W.TEAL).style(32, 9, 8, 4, W.TEAL);
  m.rails.push({ y: 15.4 * T, x0: 0, x1: 58 * T, worn: 0.1 }); m.track = [[0, 15.4 * T], [55 * T, 15.4 * T]]; m.carAt = { west: 3.2 };
  m.put('collapse', 60, 17.4).put('collapse', 60.6, 15.6).put('turnstile', 7, 20.2).put('sboard', 32.6, 19.4);
  for (const x of [10, 19, 37, 46, 55]) m.put('column', x, 20.4).put('columnB', x + 3.4, 24.6);
  for (const x of [15.4, 23.4, 42.4, 50.6]) m.put('bulb', x, 22.4); m.put('lantern', 12.6, 33.4).put('lantern', 29.6, 35.4).put('lantern', 20.6, 35.6).put('lantern', 37.4, 34.6).put('lantern', 55, 29.6).put('lantern', 6.6, 24.8).put('lantern', 60, 25.6);
  m.put('smoker', 51, 32.2).put('fishrack', 43, 31).put('fishrack', 42.4, 34.4).put('crate', 47, 30.4, { deco: 1 }).put('barrel', 53.8, 33.6).put('barrel', 54, 31.4).put('stove', 47.8, 34.2);
  m.put('bell', 34.6, 24.6, { id: 'bigbell' }).put('net', 23.8, 19.4).put('net', 50.4, 19.4).put('boat', 18.6, 30.6).put('boat', 33.6, 29.4).put('boat', 58, 32).put('bales', 58, 19.6).put('bench', 28, 20.2).put('fire', 30, 23.2).put('bench', 27, 23.4).put('table', 14, 20.2);
  m.put('spot', 13.6, 33.2, { id: 'f1', cast: [-28, 6] }).put('spot', 21, 34.6, { id: 'f2', cast: [-30, 8] }).put('spot', 27.4, 35.4, { id: 'f3', cast: [6, 30] }).put('spot', 39, 34.2, { id: 'f4', cast: [-28, 10] });
  for (const x of [24, 27.2, 33, 36]) m.put('bunk', x, 5.4); m.put('rope', 30, 8.2).put('tube', 30, 5.6).put('fern', 37, 9.4, { deco: 1 });
  m.npc('lavr', 31.2, 21.4, { dir: 0 }).npc('nonna', 48.4, 32, { dir: 0 }).npc('glasha', 36.6, 23.4).npc('vadim', 17.4, 23.6, { dir: 0 }).npc('fish1', 24.8, 20.6, { dir: 0 }).npc('fish2', 28.2, 34.2, { dir: 0 });
  m.exit(0, 13, 1.2, 5, 'bluerun', 'east', 'the tunnel');
  m.dec(sign(17, 13 * T, 'RYBACHYA', U[0]), sign(43, 13 * T, 'RYBACHYA', U[0]), mosaic(33 * T, 13 * T, 40), poster(12 * T, 13 * T, 1), poster(52 * T, 13 * T, 0), scrawl(24 * T, 3 * T, 'COUNT THE LOOPS', S[6]), stain(30 * T, 22 * T, 22, C[1], 0.4), stain(48 * T, 23 * T, 18, C[1], 0.4, 2), stain(47 * T, 32 * T, 14, B[0], 0.4, 3), cable(8 * T, 13.2 * T, 16 * T, 13.4 * T));
  return m;
}

export function rustrun() { // scrap, smoke, and a man with a hammer
  const w = 132, m = new Map0('rustrun', w, 42, 808), y = 18.4;
  Object.assign(m, { name: 'Rust Line, km 14', sub: 'Between Rynochnaya and Kuznechnaya', amb: [0.202, 0.19, 0.238], tone: 'tunnel', spawn: { west: [3.5, 21], east: [w - 3.5, 21] } });
  m.floor(0, 15, w, 10, M.GRAV); m.style(0, 0, w, 42, W.ROCK).style(0, 11, w, 4, W.LINING).style(56, 11, w - 56, 4, W.METAL).style(0, 25, w, 4, W.LINING).style(56, 25, w - 56, 4, W.METAL); m.open = (a, b) => b >= 15 && b < 25;
  m.floor(26, 11, 15, 5, M.CONC); m.style(24, 6, 19, 5, W.RED); // Vesovaya, closed for stocktaking
  m.floor(88, 28, 20, 9, M.CONC).floor(96, 24, 4, 6, M.CONC); m.paint(90, 30, 8, 4, M.GRATE); m.style(86, 24, 24, 5, W.BRICK); // where the deserters live
  m.blob(50, 13.4, 5, 3, M.CONC).blob(114, 13, 6, 3.4, M.CONC).blob(18, 26.4, 5, 3, M.DIRT).blob(121, 26, 4, 2.6, M.GRATE); m.blob(76, 22.4, 7, 2, M.SLUDGE, 1); m.path([[49, 24], [49.6, 29], [51, 33]], 1.7, M.DIRT).blob(51, 34, 6.4, 3.8, M.DIRT); m.style(46, 26, 8, 3, W.ROCK); // where Rodion sits
  m.rails.push({ y: y * T, x0: 0, x1: w * T, worn: 0.08 }, { y: 22.8 * T, x0: 0, x1: w * T, worn: 0.35, gap: x => x > 1080 && x < 1320 }); m.track = [[0, y * T], [w * T, y * T]]; m.carAt = { west: 3.2, east: w - 3.2 };
  for (const x of [7, 18, 47, 72, 84, 104, 117, 127]) m.put('redlamp', x, 16.2, { flick: x % 4 === 0 ? 1 : 0 });
  m.put('slot', 33.4, 11.9, { id: 'vesova' }).put('turnstile', 29, 13).put('turnstile', 31, 13).put('collapse', 25.4, 13.4).put('crate', 38, 12.8, { id: 'cr1', loot: 'crate' }).put('bulb', 36, 13.4, { flick: 1 });
  // the roadblock
  m.put('barricade', 62, 19.6, { id: 'rustbar' }).put('sandbags', 64.4, 17.1).put('sandbags', 64.4, 22.4).put('fire', 66.4, 16.6).put('flagpole', 60.4, 16.6).put('crate', 69, 16.6, { deco: 1 }).put('bench', 68, 24.4).put('lamp', 65.6, 24.6);
  m.npc('kolun', 63.6, 20.6, { dir: 3 }).npc('rust3', 66, 17.8, { dir: 3 });
  m.put('wagon', 78, 25).put('fire', 100, 33.4).put('bunk', 91, 30.4).put('bunk', 94, 30.4).put('ammobox', 106.4, 30.6, { id: 'a1' }).put('locker', 104, 30, { id: 'l1', loot: 'locker', always: 'drum' }).put('crate', 90, 35.6, { id: 'cr2', loot: 'crate' }).put('suitcase', 105.6, 35.6, { id: 'sc1', loot: 'suitcase' }).put('sandbags', 94, 25).put('table', 102, 35.4);
  m.put('scrap', 11, 16.4, { id: 's1' }).put('scrap', 22, 24.6, { id: 's2' }).put('scrap', 52, 13.4, { id: 's3' }).put('scrap', 48.6, 12.6, { id: 's4' }).put('scrap', 112, 12.4, { id: 's5' }).put('scrap', 116, 13.6, { id: 's6' }).put('scrap', 122, 26.4, { id: 's7' }).put('rubble', 41.6, 23.6, { id: 'r1' }).put('corpse', 81, 16.6, { id: 'c1', loot: 'corpse' }).put('casings', 119, 26.2).put('puffs', 17, 27, { id: 'p1' }).put('puffs', 20, 26.6, { id: 'p2' }).put('radbarrel', 75, 24.4);
  m.foe('rat', 16, 22).foe('rat', 18.6, 25.4).foe('rat', 50, 14).foe('rat', 43, 22).foe('blind', 114, 13.4).foe('bandit', 97, 26.4).foe('bandit', 98.6, 33.6).foe('bandit', 103, 34).foe('bandit', 92, 34).foe('bandit', 100, 31).foe('rat', 76, 21);
  m.put('knife', 53.4, 33.8, { id: 'wolfknife' }).put('oldstump', 53.4, 33.8, { id: 'oldstump' }).put('bones', 47.6, 35).put('bones', 54.8, 36).put('fire', 48.4, 33);
  m.rad(76, 23, 4, 1.8);
  m.exit(0, 15, 1.2, 10, 'market', 'east', 'Rynochnaya').exit(w - 1.2, 15, 1.2, 10, 'kuzn', 'west', 'Kuznechnaya');
  m.dec(sign(27, 11 * T, 'VESOVAYA', R[1]), scrawl(37 * T, 11 * T, 'COUNTING', S[5]), scrawl(53 * T, 15 * T, 'WHEELS PAY'), scrawl(72 * T, 15 * T, 'NO MORE COLONELS'), scrawl(42 * T, 15 * T, 'HOME BY SIX', E[2]), stain(51 * T, 35 * T, 16, E[0], 0.4, 7), sign(116, 15 * T, 'KUZNECHNAYA', E[0]), poster(45 * T, 15 * T, 0), poster(106 * T, 15 * T, 2), stain(97 * T, 27 * T, 14, E[0], 0.5), stain(81 * T, 17 * T, 12, E[1], 0.4, 2), stain(62 * T, 20 * T, 22, B[0], 0.45, 4), cable(56 * T, 15.2 * T, 70 * T, 15.4 * T), cable(108 * T, 15.2 * T, 126 * T, 15.2 * T));
  return m;
}

export function kuzn() { // the whole station is one workshop
  const m = new Map0('kuzn', 68, 46, 909);
  Object.assign(m, { name: 'Kuznechnaya', sub: 'Rust Line. The forge.', safe: 1, amb: [0.2, 0.182, 0.212], tone: 'forge', spawn: { west: [4, 31.4] } });
  m.floor(0, 28, 62, 5, M.GRAV).floor(6, 16, 55, 12, M.CONC); m.paint(24, 17, 21, 8, M.GRATE); m.style(0, 11, 68, 5, W.METAL).style(0, 33, 68, 4, W.METAL).style(0, 24, 6, 4, W.LINING).style(60, 11, 5, 22, W.METAL); m.open = (a, b) => a < 2 && b >= 28 && b < 33;
  // the gunsmith's corner, up a short passage
  m.floor(8, 4, 16, 7, M.WOOD).floor(14, 10, 4, 7, M.CONC); m.style(6, 0, 20, 4, W.BRICK).style(6, 11, 8, 5, W.METAL);
  // the armoury and the guard room
  m.floor(44, 4, 15, 7, M.CONC).floor(50, 10, 4, 7, M.CONC); m.style(42, 0, 19, 4, W.RED);
  // slag heaps south
  m.floor(22, 36, 24, 6, M.DIRT).floor(32, 32, 4, 5, M.GRAV); m.style(20, 33, 28, 3, W.BRICK);
  m.rails.push({ y: 30.4 * T, x0: 0, x1: 58 * T }); m.track = [[0, 30.4 * T], [54 * T, 30.4 * T]]; m.carAt = { west: 3.2 };
  m.put('forge', 27.4, 18.6).put('hammer', 34.5, 19.2, { id: 'bighammer' }).put('forge', 41.6, 18.6).put('anvil', 28.6, 21.6).put('anvil', 40, 21.6).put('anvil', 34.4, 23.8).put('casings', 23.4, 22.6).put('casings', 46.4, 24.6).put('barrel', 45.6, 18).put('barrel', 24, 18.4);
  for (const x of [10, 19, 49, 57]) m.put('column', x, 19.8); for (const x of [11.6, 20.6]) m.put('columnB', x, 26); for (const x of [14.4, 53]) m.put('bulb', x, 22.8); m.put('redlamp', 6.8, 24.4).put('lamp', 21, 27).put('lamp', 48, 27.2).put('redlamp', 58.6, 29.6);
  m.put('wagon', 50.4, 29.1).put('sboard', 37, 27).put('flagpole', 44, 27.2).put('collapse', 60, 32.6).put('collapse', 60.4, 30.6).put('turnstile', 8.4, 28.4).put('sandbags', 8.6, 27.4).put('sandbags', 11.6, 33);
  m.put('vice', 11, 6.8).put('gunrack', 16.6, 5.4).put('workbench', 21, 6.4).put('table', 21.4, 10).put('bulb', 13, 8.6).put('bulb', 19.6, 8.6).put('stove', 9.4, 10.2);
  m.put('gunrack', 47, 5.4).put('gunrack', 52, 5.4).put('ammobox', 56, 5.8, { deco: 1 }).put('ammobox', 57.6, 6.8, { deco: 1 }).put('stall', 48.4, 9.4).put('bulb', 46.4, 10).put('tube', 54.6, 6.4).put('casings', 56.6, 9.8);
  m.put('scrap', 25, 39, { id: 's1' }).put('scrap', 29, 40.6, { id: 's2' }).put('scrap', 39, 39, { id: 's3' }).put('scrap', 43, 40.8, { id: 's4' }).put('redlamp', 34, 37.6).put('fire', 36, 40.4);
  m.npc('bronya', 40.4, 26.4, { dir: 0 }).npc('ignat', 13.6, 7.6, { dir: 0 }).npc('zhanna', 48.4, 8.2, { dir: 0 }).npc('rust1', 30.4, 22.2, { dir: 0 }).npc('rust2', 43, 20.4, { dir: 1 }).npc('rust3', 9.6, 31.8, { dir: 3 }).npc('lyova', 22.4, 24.4);
  m.exit(0, 28, 1.2, 5, 'rustrun', 'east', 'the tunnel');
  m.dec(sign(19, 16 * T, 'KUZNECHNAYA', E[0]), sign(46, 33 * T, 'KUZNECHNAYA', E[0]), poster(56 * T, 16 * T, 0), poster(11 * T, 16 * T, 2), poster(9.4 * T, 4 * T, 1), scrawl(37 * T, 33 * T, 'IT STRIKES. WE STAND.'), scrawl(54 * T, 4 * T, 'COUNT', S[6]), stain(28 * T, 21 * T, 24, B[0], 0.55), stain(41 * T, 22 * T, 24, B[0], 0.5, 3), stain(34 * T, 39 * T, 26, B[0], 0.5, 5), cable(24 * T, 16.2 * T, 45 * T, 16.4 * T), cable(12 * T, 33.2 * T, 26 * T, 33.3 * T));
  return m;
}
