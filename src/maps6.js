// The Rust Line: one tunnel and three armies. The backbone never moves. Who stands on it does.
import { T, rng } from './util.js';
import { M, W, sign, poster, stain, scrawl, cable } from './art/bake.js';
import { calm, haz } from './art/props11.js';
import { S, B, E } from './palette.js';
import { Map0 } from './maps.js';
import { GUESTS, LINE, SHIFT } from './data/metro.js';
import { POST, POSTS, SIDE, START } from './data/front.js';

const Y = 18.4;
function barrier(m, id, F) { // the same few pieces, put together by whoever is there
  const x = POST[id].x, own = F.own[id], mine = own === 'me', up = mine ? F.me[id]?.up || {} : { tower: id === 'toll' || id === 'gate' || own === 'col', mg: id !== 'toll', wire: 1, plate: 1 }, gone = F.broken[id], k = { post: id };
  if (!own) { m.put('bagsX', x - 4.6, 16.2).put('bagsX', x + 7.6, 22.6).put('wireA', x - 1.6, 14.2).put('wireB', x + 3.4, 23.8).put('hogX', x - 2.8, 21.4).put('hogX', x + 4.4, 15.8).put('hogX', x + 2.4, 22.2).put('shells', x - 3.4, 18.9).put('shells', x + 7, 19.6).put('bulb', x - 5, 13.6).put('bulb', x + 9, 13.6); m.put('desk11', x + 0.6, 13.6, { id: 'desk_' + id, ...k }); return; }
  m.put('vN', x, 16.4).put('vS', x, 25).put('boom', x + 0.2, 20.4, { id: 'boom_' + id, ...k }).put('shells', x - 4, 19.6); m.put(SIDE[own].flag, x + 3.4, 22.2).put('fire', x + 6.6, 22).put('bulb', x + 2.6, 21.2).put('bulb', x - 2.6, 13.4).put('desk11', x + 6.4, 15.4, { id: 'desk_' + id, ...k });
  m.put('bagsX', x - 3.4, 15.2); if (mine || own !== 'fin') m.put('ammobox', x + 4.8, 24.2, { deco: 1 });
  if (up.tower) m.put('tower', x + 4, 16.8, { id: 'tw_' + id, ...k }); if (up.mg) m.put('mgnest', x - 2.9, 22.8, { id: 'mg_' + id, ...k }); if (up.wire) m.put('wireB', x - 6.8, 13.6, { id: 'wn_' + id }).put('wireA', x - 7, 23.9, { id: 'ws_' + id }); if (up.plate) m.put('hogX', x - 7.6, 16.4).put('hogX', x - 6.2, 21.6);
  if (!mine) m.put('arms11', x + 8.3, 13.2, { id: 'arms_' + id, ...k }); else { m.put('bunk', x + 8.6, 13).put('crate', x + 9, 15.8, { id: 'pc_' + id }).put('lamp', x + 9.4, 21.6).put('table', x + 7.6, 23.9); if (F.me[id]?.crew) m.put('stove', x + 9.4, 23.8); }
  m.dec(haz((x - 3) * T, 16.5 * T, 44), stain((x - 4) * T, 20 * T, 11, E[1], gone ? 0.7 : 0.45, 3));
}
export const ROOM = { toll: [55, 11, 19, 14], hall: [89, 11, 18, 14], noman: [116, 12, 19, 12], depot: [148, 11, 19, 14], gate: [183, 11, 19, 14] }; // the only places where the tunnel widens
export function rustrun(state) {
  const s = state || {}, F = s.front || { own: START, me: {}, broken: {} }, g = s.metro?.rustrun || {}, open = g.open || {}, camp = g.camp || {}, per = Math.floor(((s.day || 1) - 1) / SHIFT), rnd = rng(per * 4793 + 77), k = '_' + per, w = 218, m = new Map0('rustrun', w, 50, 808), f = (...a) => m.floor(...a);
  Object.assign(m, { name: 'Rust Line, km 14', sub: 'Three armies, one tunnel', cover: 1, amb: [0.194, 0.194, 0.222], tone: 'tunnel', key: 'rustrun' + POSTS.map(p => (F.own[p] || 'x')[0]).join(''), spawn: { west: [3.5, 20.6], east: [w - 3.5, 20.6], south: [w - 4, 39.6] } });
  // ---- the bore: six steps wide, and it opens only where somebody once got off
  f(0, 16, w, 6, M.GRAV); for (const p of POSTS) { const [x, y, a, b] = ROOM[p]; f(x, y, a, b, M.CONC); m.paint(x, 16, a, 6, M.GRAV); }
  for (const x of [9, 17, 45, 77, 112, 175]) f(x, 13, 3, 3, M.CONC); // refuges, for when there were still trains
  f(24, 12, 18, 4, M.MARB).floor(26, 5, 15, 4, M.CONC).floor(32, 8, 3, 5, M.CONC); // Vesovaya, closed for stocktaking
  f(5, 22, 2, 5, M.CONC).floor(5, 26, 15, 3, M.GRAV).floor(18, 28, 2, 4, M.CONC); f(28, 22, 2, 9, M.CONC).floor(18, 31, 21, 8, M.CONC); // the old bore, and the shooting range between it and the station
  m.path([[49, 21], [49.6, 28], [51, 33]], 1.6, M.DIRT).blob(51, 34, 6.4, 3.8, M.DIRT); // where Rodion sits
  m.paint(89, 11, 18, 5, M.MARB).paint(89, 22, 18, 3, M.MARB); f(82, 22, 13, 7, M.CONC); m.paint(82, 23, 13, 5, M.GRATE); f(84, 28, 3, 6, M.CONC).floor(73, 34, 25, 11, M.CONC); m.paint(80, 37, 12, 5, M.GRATE); // the hall, and the Finders' nest under it
  m.blob(121, 13, 4, 3, M.DIRT).blob(131, 22.6, 4.4, 3.2, M.DIRT).blob(118, 23, 3, 2.6, M.DIRT).blob(124, 18, 7, 4, M.DIRT, 1); f(123, 22, 3, 11, M.CONC).floor(111, 33, 31, 13, M.CONC); m.paint(111, 35, 31, 4, M.GRAV); // no man's land, and Zapasnaya
  f(135, 10, 13, 3, M.CONC).floor(137, 12, 2, 5, M.CONC).floor(145, 12, 2, 5, M.CONC); // the twin bore
  f(152, 25, 10, 4, M.GRATE); f(169, 22, 3, 12, M.CONC).floor(161, 33, 18, 10, M.MARB); f(142, 38, 19, 3, M.CONC); f(179, 38, w - 179, 3, M.CONC); // the magazine, the staff, and two ways nobody uses any more
  f(172, 26, 13, 3, M.GRAV).floor(181, 22, 2, 5, M.CONC); f(206, 13, 10, 3, M.CONC); // the siding, and the town's checkpoint
  f(50, 4, 155, 3, M.CONC); for (const x of [51, 109, 203]) f(x, 6, 2, 11, M.CONC); m.blob(84, 5.4, 4, 2.4, M.CONC).blob(170, 5.4, 4, 2.4, M.CONC); m.paint(130, 4, 9, 3, M.SLUDGE); // the cable passage
  m.style(0, 0, w, 50, W.ROCK).style(0, 9, w, 20, W.LINING); for (const [x, y, a, b, q] of [[23, 1, 20, 4, W.RED], [23, 9, 20, 7, W.RED], [16, 27, 25, 4, W.BRICK], [44, 24, 13, 7, W.ROCK], [81, 7, 27, 5, W.CREAM], [81, 24, 27, 9, W.CREAM], [82, 29, 14, 5, W.BRICK], [71, 30, 29, 4, W.BRICK], [114, 7, 22, 9, W.ROCK], [115, 22, 21, 5, W.ROCK], [109, 29, 35, 4, W.CREAM], [147, 7, 21, 5, W.METAL], [147, 21, 21, 6, W.METAL], [182, 7, 21, 5, W.METAL], [159, 29, 22, 4, W.CREAM], [48, 0, 159, 4, W.BRICK], [142, 34, 19, 4, W.BRICK], [179, 34, 39, 4, W.BRICK], [205, 9, 12, 4, W.BRICK]]) m.style(x, y, a, b, q);
  m.open = (a, b) => (b >= 16 && b < 22 && (a < 2 || a > w - 3)) || (a > w - 3 && b >= 38 && b < 41); m.dec(calm);
  m.rails.push({ y: Y * T, x0: 0, x1: w * T, worn: 0.08 }, { y: 36.8 * T, x0: 111 * T, x1: 142 * T, worn: 0.2 }, { y: 28 * T, x0: 5 * T, x1: 20 * T, worn: 0.3 }, { y: 28 * T, x0: 172 * T, x1: 185 * T, worn: 0.25 }); m.track = [[0, Y * T], [w * T, Y * T]]; m.carAt = { west: 3.2, east: w - 3.2 };
  for (const [x, q] of [[6, 0], [14, 0], [21, 1], [47, 0], [79, 0], [86, 0], [114, 1], [141, 0], [175, 0], [180, 1], [212, 0]]) m.put('bulb', x, x > 205 ? 15 : 17.3, { flick: q }); m.put('bulb', 141, 11.8, { flick: 1 }).put('redlamp', 12, 27.2, { flick: 1 }).put('redlamp', 178, 27.2);
  // ---- the first stretch: nobody's yet
  m.put('slot', 33.4, 6.9, { id: 'vesova' }).put('turnstile', 29, 8).put('turnstile', 31, 8).put('collapse', 27.4, 7.8).put('crate', 38, 7.8, { id: 'cr1', loot: 'crate' }).put('bulb', 36, 8.4, { flick: 1 }).put('bulb', 28, 14.4).put('bulb', 38, 14.4, { flick: 1 });
  for (const x of [26, 30.4, 36.6, 41]) m.put('column', x, 15.9); m.put('bench', 28.2, 13.5).put('bench', 39, 13.5).put('barrel', 24.8, 13.6).put('puffs', 41.2, 13.4, { id: 'p4' }).put('bagsX', 33.6, 14.7);
  m.put('locker', 10.5, 13.9, { id: 'l2', loot: 'locker' }).put('scrap', 18.4, 14.6, { id: 's1' }).put('reel', 46.4, 14).put('scrap', 78.4, 14.6, { id: 's3' }).put('pipes', 113.6, 13.9).put('cart', 9, 28).put('scrap', 15, 28.6, { id: 's2' }).put('bales', 6.6, 28.4).put('rubble', 43.4, 21.4, { id: 'r1' }).put('wireA', 20.6, 21.7).put('barrel', 13, 21.5).put('reel', 53.4, 17).put('bagsX', 76, 21.6).put('casings', 79, 20.4).put('scrap', 22.6, 17, { id: 's8' }).put('rubble', 3.4, 17.2, { id: 'r4' }).put('sandbags', 44.4, 17).put('hogX', 48, 21.4).put('pipes', 110.8, 21.7).put('barrel', 108.4, 21.4).put('crate', 80.4, 21.4, { deco: 1 });
  m.put('puffs', 21, 37.6, { id: 'p1' }).put('puffs', 36.6, 37.4, { id: 'p2' }); for (const x of [20.4, 23, 25.6]) m.put('butts11', x, 33.6); m.put('table', 34.6, 36.4).put('locker', 37.4, 33.2, { id: 'l1', loot: 'locker', always: 'drum' }).put('casings', 32.6, 36).put('redlamp', 30.6, 32.4, { flick: 1 }).put('sandbags', 30, 37.8);
  m.put('knife', 53.4, 33.8, { id: 'wolfknife' }).put('oldstump', 53.4, 33.8, { id: 'oldstump' }).put('bones', 47.6, 35).put('bones', 54.8, 36).put('fire', 48.4, 33);
  // ---- Workshop 6, and the nest under it
  m.put('lathe', 91.4, 26.4, { deco: 1 }).put('crate', 92.4, 28.4, { deco: 1 }).put('crate', 94, 28.2, { id: 'cr2', loot: 'crate' }).put('barrel', 83, 24.4).put('reel', 88.6, 28.4).put('casings', 88, 25.6).put('forgeX', 83.6, 27.8).put('scrap', 82.8, 28.6, { id: 's4' }).put('column', 106.2, 24.4).put('bench', 103, 24.2).put('bulb', 88, 23.6);
  m.put('shack', 77, 38.4).put('shack', 92.6, 38.6).put('cage', 95, 43.4).put('fire', 85, 41.4).put('bench', 82.4, 41.4).put('table', 88, 42.6).put('wallC', 76, 44.6).put('barrel', 74, 41).put('bales', 74.4, 43).put('bulb', 81, 36).put('bulb', 89, 36).put('flagB', 80.4, 37.2).put('suitcase', 88.6, 36.6, { id: 'fn1' + k, loot: 'suitcase' }).put('arms11', 85.2, 37, { id: 'arms_nest', post: 'nest', side: 'fin' });
  // ---- no man's land: the roof has come down more than once
  m.put('collapse', 118, 13.6).put('collapse', 133.4, 14).put('collapse', 117.4, 24.2).put('rubble', 129.4, 14, { id: 'r2' }).put('rubble', 120.6, 23.6, { id: 'r3' }).put('wreck', 131, 21.8);
  // ---- Zapasnaya: the train that went home
  m.put('ptrain', 132, 38.4).put('ptrain', 120.6, 38.4).put('fire', 126, 43).put('bench', 123.2, 43).put('bench', 129, 43.4).put('bagsX', 115.6, 41.4).put('mgnest', 114.4, 44.4, { deco: 1 }).put('wash', 136.6, 42).put('tent', 134.4, 45.2).put('table', 131.4, 45).put('flagD', 119.6, 41.6).put('stove', 132.6, 41.8).put('gunrack', 139, 44.6).put('bulb', 115, 39.8).put('bulb', 126, 40).put('bulb', 138, 40).put('arms11', 121, 45, { id: 'arms_train', post: 'train', side: 'des' });
  // ---- the twin bore, the magazine and the siding
  m.put('crate', 142, 12.4, { deco: 1 }).put('bagsX', 138, 21.6).put('barrel', 143.6, 21.5).put('barrel', 144.6, 21.2).put('hogX', 146.6, 21.6);
  m.put('rack2', 154, 26.4, { deco: 1 }).put('rack2', 156.8, 26.4, { deco: 1 }).put('armcrate', 160, 26.6, { deco: 1 }).put('armcrate', 160.2, 28.2, { deco: 1 }).put('crate', 153, 28.6, { deco: 1 }).put('bulb', 157.6, 27.4);
  m.put('cart', 177, 28).put('bales', 183.4, 27.4).put('scrap', 173.6, 28.6, { id: 's7' }).put('barrel', 184.2, 28.6).put('locker', 176.5, 13.9, { id: 'l3', loot: 'locker' }).put('crate', 178.6, 21.5, { deco: 1 }).put('reel', 173.6, 17);
  // ---- the staff: a dead man's office
  m.put('longtable', 170, 37.6).put('bench', 167, 38.4).put('bench', 173, 38.4).put('flagK', 164.2, 35.2).put('flagK', 176.2, 35.2).put('desk', 166.6, 34.9, { id: 'sd' + k, loot: 'desk' }).put('bulb', 166, 35).put('bulb', 174, 35).put('gunrack', 163.6, 41.6).put('radio', 177, 38.8, { deco: 1 }).put('locker', 177.6, 41.4, { id: 'sl' + k, loot: 'locker' }).put('arms11', 166.6, 42, { id: 'arms_staff', post: 'staff', side: 'col' }).put('tube', 170, 41);
  // ---- the barriers
  for (const p of POSTS) barrier(m, p, F);
  m.put('corpse', 126.4, 18.8, { id: 'c1', loot: 'corpse' }).put('corpse', 121.4, 21.4, { id: 'c2' + k, loot: 'corpse' }).put('corpse', 173, 21, { id: 'c3' + k, loot: 'corpse' }).put('scrap', 131, 23.8, { id: 's5' }).put('scrap', 146.2, 10.9, { id: 's6' });
  // the town's own roadblock, before the last bend
  m.put('barricade', 207, 19.6, { id: 'rustbar' }).put('sandbags', 208.6, 17).put('sandbags', 208.6, 21.7).put('fire', 210.6, 14.6).put('flagP', 207.2, 15).put('crate', 214.4, 14.4, { deco: 1 }).put('bench', 213, 21.4); m.npc('kolun', 208.6, 20.2, { dir: 3 }).npc('rust3', 211, 17.6, { dir: 3 });
  // ---- the cable passage: the way round, with things in it that are not soldiers
  for (const [x, q] of [[56, 1], [84, 0], [106, 1], [134, 0], [154, 1], [178, 0], [200, 1]]) m.put('redlamp', x, 4.9, { flick: q }); m.put('pipes', 70, 4.8).put('reel', 78, 4.9).put('pipes', 96, 4.8).put('pipes', 146, 4.8).put('reel', 166, 4.9).put('pipes', 188, 4.8).put('glows', 88, 6.8, { id: 'g1' }).put('puffs', 172, 6.8, { id: 'p3' });
  if (!open.cable) m.put('cave9v', 115.4, 7.2, { id: 'cable', fix: 'cable' }); if (!open.cave) m.put('cave9v', 150.4, 41.2, { id: 'cave', fix: 'cave' }); if (!open.cave2) m.put('cave9v', 183, 41.2, { id: 'cave2', fix: 'cave2' }); m.put('redlamp', 198, 38.9, { flick: 1 }).put('redlamp', 146, 38.9);
  for (const [id, x, y] of [['c1', 22, 37.4], ['c2', 81.4, 5.6]]) if (camp[id]) m.put('fire', x, y).put('camp9', x + 1.9, y + 0.1, { id: 'camp_' + id, camp: id, on: 1 }).put('crate', x + 4, y - 0.1, { id: 'pcr_' + id }); else m.put('ash9', x, y, { id: 'camp_' + id, camp: id });
  // ---- what shifts
  const spots = [['locker', 46.6, 13.9], ['suitcase', 18.8, 26.9], ['corpse', 37, 21.4], ['ammobox', 24, 36], ['corpse', 86.6, 5.6], ['locker', 100.6, 4.9], ['suitcase', 143, 5.4], ['ammobox', 160, 4.9], ['locker', 192, 4.9], ['corpse', 72.6, 23.6], ['suitcase', 91, 44], ['ammobox', 113, 34.8], ['locker', 140, 41.6], ['suitcase', 194, 38.9], ['locker', 210, 38.9], ['ammobox', 139.6, 11.4], ['suitcase', 179.6, 26.9]];
  spots.forEach(([p, x, y], i) => { if (rnd() < 0.62 && (open.cave2 || (i !== 13 && i !== 14))) m.put(p, x, y, { id: 'q' + i + k, loot: p }); });
  const nests = { range: [31, 35.6], wire: [97, 5.6], wireE: [172, 5.6], back: [204, 39.8] }; m.guests = {};
  for (const id in nests) { const l = LINE.rustrun.guests[id]; let r = rnd() * l.reduce((a, q) => a + q[1], 0); const who = l.find(q => (r -= q[1]) < 0)[0], near = (camp.c1 && id === 'range') || (camp.c2 && id === 'wire') ? 'none' : who; m.guests[id] = near; if (id !== 'back' || open.cave2) GUESTS[near].forEach((q, i) => m.foe(q, nests[id][0] + (i - 1) * 1.1, nests[id][1] + (i & 1) * 0.4, { sleep: q === 'blind' && rnd() < 0.6 ? 1 : 0 })); }
  m.foe('rat', 14, 27.6).foe('rat', 43, 20).foe('rat', 175, 27.4);
  m.exit(0, 16, 1.2, 6, 'market', 'east', 'Rynochnaya').exit(w - 1.2, 16, 1.2, 6, 'kuzn', 'west', 'Kuznechnaya'); if (open.cave2) m.exit(w - 1.2, 38, 1.2, 3, 'kuzn', 'south', 'the back door to Kuznechnaya');
  const h = y => y * T; m.dec(sign(27, h(5), 'VESOVAYA', S[2]), sign(34, h(12), 'VESOVAYA', S[2]), scrawl(h(37), h(5), 'COUNTING', S[5]), scrawl(h(19), h(31), 'BREATHE OUT FIRST', S[6]), scrawl(h(42.4), h(16), 'HOME BY SIX', E[2]), scrawl(h(56), h(11), 'PAY OR WALK BACK', S[6]), sign(90, h(11), 'WORKSHOP 6', S[2]), scrawl(h(79), h(34), 'FINDERS', S[6]), scrawl(h(110), h(16), 'NO MORE COLONELS', S[6]), scrawl(h(139.4), h(16), 'THE COLUMN HOLDS', S[6]), sign(113, h(33), 'ZAPASNAYA', S[2]), scrawl(h(128), h(33), 'WE WENT HOME', S[6]), scrawl(h(173), h(33), 'SILENCE. HE IS THINKING', S[5]), scrawl(h(152.6), h(25), 'COUNT IT AGAIN', S[5]), scrawl(h(196), h(11), 'WHEELS PAY', S[6]), sign(210, h(13), 'KUZNECHNAYA', S[2]), scrawl(h(60), h(4), 'KEEP LOW', S[5]), scrawl(h(162), h(4), 'LISTEN AT THE GRATE', S[5]), scrawl(h(8), h(26), 'BORE 2. NOT FINISHED', S[5]),
    poster(h(40), h(12), 0), poster(h(138), h(33), 1), poster(h(163), h(33), 0), haz(h(82), h(23), 200), haz(h(152), h(25), 160), haz(h(206), h(16), 150), stain(h(51), h(35), 16, E[0], 0.4, 7), stain(h(87), h(26), 24, B[0], 0.4, 2), stain(h(124), h(19), 26, B[0], 0.4, 4), stain(h(121), h(20.6), 13, E[1], 0.7, 5), stain(h(128), h(17), 12, E[1], 0.7, 2), stain(h(95), h(43), 12, E[1], 0.6, 2), stain(h(34), h(36), 14, E[0], 0.4), stain(h(87), h(5.4), 10, E[1], 0.5, 6), stain(h(173), h(20.6), 11, E[1], 0.6, 6), stain(h(12), h(20), 16, B[0], 0.4, 3), stain(h(78), h(19), 14, B[0], 0.4, 5), stain(h(142), h(20), 16, B[0], 0.4, 8));
  for (const [a, b, y] of [[1, 23, 16.2], [43, 54, 16.2], [75, 81, 16.2], [136, 147, 16.2], [168, 182, 16.2], [57, 106, 4.4], [118, 200, 4.3]]) m.dec(cable(h(a), h(y), h(b), h(y + 0.1)));
  return m;
}
