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
  if (!own) { m.put('bagsX', x - 4.6, 16.2).put('bagsX', x + 8, 22.6).put('wireA', x - 1.6, 14.2).put('wireB', x + 3.4, 23.8).put('hogX', x - 2.8, 21.4).put('hogX', x + 4.4, 15.8).put('hogX', x + 2.4, 22.2).put('shells', x - 3.4, 18.9).put('shells', x + 7, 19.6).put('bulb', x - 5, 13.6).put('bulb', x + 9, 13.6); m.put('desk11', x + 0.6, 13.6, { id: 'desk_' + id, ...k }); return; }
  m.put('vN', x, 16.4).put('vS', x, 25).put('boom', x + 0.2, 20.4, { id: 'boom_' + id, ...k }).put('shells', x - 4, 19.6); m.put(SIDE[own].flag, x + 3.4, 22.2).put('fire', x + 6.6, 22).put('bulb', x + 2.6, 21.2).put('bulb', x - 2.6, 13.4).put('desk11', x + 6.4, 15.4, { id: 'desk_' + id, ...k });
  m.put('bagsX', x - 3.4, 15.2); if (mine || own !== 'fin') m.put('ammobox', x + 4.8, 24.2, { deco: 1 });
  if (up.tower) m.put('tower', x + 4, 16.8, { id: 'tw_' + id, ...k }); if (up.mg) m.put('mgnest', x - 2.9, 22.8, { id: 'mg_' + id, ...k }); if (up.wire) m.put('wireB', x - 8.4, 14.6, { id: 'wn_' + id }).put('wireA', x - 8.4, 23.8, { id: 'ws_' + id }); if (up.plate) m.put('hogX', x - 10.2, 16.6).put('hogX', x - 6.6, 21.4);
  if (!mine) m.put('arms11', x + 9.6, 15, { id: 'arms_' + id, ...k }); else { m.put('bunk', x + 9.4, 14.2).put('crate', x + 11.6, 14.4, { id: 'pc_' + id }).put('lamp', x + 8, 24).put('table', x + 9.4, 23.6); if (F.me[id]?.crew) m.put('stove', x + 11.4, 23.4); }
  m.dec(haz((x - 3) * T, 16.5 * T, 44), stain((x - 4) * T, 20 * T, 11, E[1], gone ? 0.7 : 0.45, 3));
}
export function rustrun(state) {
  const s = state || {}, F = s.front || { own: START, me: {}, broken: {} }, g = s.metro?.rustrun || {}, open = g.open || {}, camp = g.camp || {}, per = Math.floor(((s.day || 1) - 1) / SHIFT), rnd = rng(per * 4793 + 77), k = '_' + per, w = 186, m = new Map0('rustrun', w, 50, 808), f = (...a) => m.floor(...a);
  Object.assign(m, { name: 'Rust Line, km 14', sub: 'Three armies, one tunnel', cover: 1, amb: [0.194, 0.194, 0.222], tone: 'tunnel', key: 'rustrun' + POSTS.map(p => (F.own[p] || 'x')[0]).join(''), spawn: { west: [3.5, 21], east: [w - 3.5, 21], south: [w - 4, 39.6] } });
  // ---- what the builders left
  f(0, 11, w, 14, M.CONC); f(0, 14, w, 8, M.GRAV); f(26, 6, 15, 5, M.CONC).floor(32, 10, 3, 2, M.CONC); // Vesovaya, closed for stocktaking
  f(28, 25, 2, 6, M.CONC).floor(18, 31, 21, 8, M.CONC); // the shooting range
  m.path([[49, 24], [49.6, 29], [51, 33]], 1.7, M.DIRT).blob(51, 34, 6.4, 3.8, M.DIRT); // where Rodion sits
  f(78, 25, 17, 4, M.CONC); m.paint(79, 23, 15, 5, M.GRATE); f(84, 28, 3, 6, M.CONC).floor(73, 34, 25, 11, M.CONC); m.paint(80, 37, 12, 5, M.GRATE); // the hall, and the Finders' nest under it
  f(115, 25, 3, 8, M.CONC).floor(103, 33, 31, 13, M.CONC); m.paint(103, 35, 31, 4, M.GRAV); // Zapasnaya
  f(149, 25, 3, 8, M.CONC).floor(141, 33, 18, 10, M.MARB); f(134, 38, 7, 3, M.CONC); f(159, 38, w - 159, 3, M.CONC); // the staff, and two ways nobody uses any more
  f(56, 4, 116, 3, M.CONC).floor(57, 6, 2, 6, M.CONC).floor(107, 6, 2, 6, M.CONC).floor(169, 6, 2, 6, M.CONC); m.blob(84, 5.4, 4, 2.4, M.CONC).blob(140, 5.4, 4, 2.4, M.CONC); m.paint(118, 4, 9, 3, M.SLUDGE); // the cable passage
  m.style(0, 0, w, 50, W.ROCK).style(0, 7, w, 4, W.LINING).style(0, 25, w, 4, W.LINING); for (const [x, y, a, b, q] of [[24, 2, 19, 4, W.RED], [16, 27, 25, 4, W.BRICK], [76, 29, 21, 5, W.BRICK], [71, 30, 29, 4, W.BRICK], [101, 29, 35, 4, W.CREAM], [139, 29, 22, 4, W.CREAM], [44, 26, 13, 5, W.ROCK], [54, 0, 120, 4, W.BRICK], [134, 34, 7, 4, W.BRICK], [161, 34, 25, 4, W.BRICK]]) m.style(x, y, a, b, q);
  m.open = (a, b) => (b >= 11 && b < 25 && (a < 2 || a > w - 3)) || (a > w - 3 && b >= 38 && b < 41); m.dec(calm);
  m.rails.push({ y: Y * T, x0: 0, x1: w * T, worn: 0.08 }, { y: 36.8 * T, x0: 103 * T, x1: 134 * T, worn: 0.2 }); m.track = [[0, Y * T], [w * T, Y * T]]; m.carAt = { west: 3.2, east: w - 3.2 };
  for (const x of [8, 20, 34, 47, 56]) m.put('bulb', x, 13.4, { flick: x === 34 ? 1 : 0 }); for (const x of [78, 88, 106, 128, 148, 168, 180]) m.put('bulb', x, 13.4, { flick: x === 128 ? 1 : 0 }); for (const x of [14, 42, 146, 174]) m.put('lamp', x, 24.2);
  // ---- the first stretch: nobody's yet
  m.put('slot', 33.4, 7.9, { id: 'vesova' }).put('turnstile', 29, 9).put('turnstile', 31, 9).put('collapse', 27.4, 8.8).put('crate', 38, 8.8, { id: 'cr1', loot: 'crate' }).put('bulb', 36, 9.4, { flick: 1 });
  m.put('hogX', 11, 14.6).put('wireA', 17, 24).put('scrap', 11, 23.4, { id: 's1' }).put('scrap', 22, 24, { id: 's2' }).put('rubble', 41.6, 23.6, { id: 'r1' }).put('puffs', 21, 37.6, { id: 'p1' }).put('puffs', 36.6, 37.4, { id: 'p2' }).put('scrap', 52, 13.4, { id: 's3' });
  for (const x of [20.4, 23, 25.6]) m.put('butts11', x, 33.6); m.put('table', 34.6, 36.4).put('locker', 37.4, 33.2, { id: 'l1', loot: 'locker', always: 'drum' }).put('casings', 32.6, 36).put('redlamp', 30.6, 32.4, { flick: 1 }).put('sandbags', 30, 37.8);
  m.put('knife', 53.4, 33.8, { id: 'wolfknife' }).put('oldstump', 53.4, 33.8, { id: 'oldstump' }).put('bones', 47.6, 35).put('bones', 54.8, 36).put('fire', 48.4, 33);
  // ---- the hall, and the nest under it
  m.put('lathe', 81, 27.6, { deco: 1 }).put('crate', 92, 27.4, { deco: 1 }).put('crate', 93.8, 27.8, { id: 'cr2', loot: 'crate' }).put('barrel', 79, 24.4).put('reel', 90, 28.2).put('casings', 85.6, 26.4).put('scrap', 88, 13.2, { id: 's4' });
  m.put('shack', 77, 38.4).put('shack', 92.6, 38.6).put('cage', 95, 43.4).put('fire', 85, 41.4).put('bench', 82.4, 41.4).put('table', 88, 42.6).put('wallC', 76, 44.6).put('barrel', 74, 41).put('bales', 74.4, 43).put('bulb', 81, 36).put('bulb', 89, 36).put('flagB', 80.4, 37.2).put('suitcase', 88.6, 36.6, { id: 'fn1' + k, loot: 'suitcase' }).put('arms11', 85.2, 37, { id: 'arms_nest', post: 'nest', side: 'fin' });
  // ---- Zapasnaya: the train that went home
  m.put('ptrain', 124, 38.4).put('ptrain', 112.6, 38.4).put('fire', 118, 43).put('bench', 115.2, 43).put('bench', 121, 43.4).put('bagsX', 107.6, 41.4).put('mgnest', 106.4, 44.4, { deco: 1 }).put('wash', 128.6, 42).put('tent', 126.4, 45.2).put('table', 123.4, 45).put('flagD', 111.6, 41.6).put('stove', 124.6, 41.8).put('gunrack', 131, 44.6).put('bulb', 107, 39.8).put('bulb', 118, 40).put('bulb', 130, 40).put('arms11', 113, 45, { id: 'arms_train', post: 'train', side: 'des' });
  // ---- the staff: a dead man's office
  m.put('longtable', 150, 37.6).put('bench', 147, 38.4).put('bench', 153, 38.4).put('flagK', 144.2, 35.2).put('flagK', 156.2, 35.2).put('desk', 150, 34.9, { id: 'sd' + k, loot: 'desk' }).put('bulb', 146, 35).put('bulb', 154, 35).put('gunrack', 143.6, 41.6).put('radio', 157, 38.8, { deco: 1 }).put('locker', 157.6, 41.4, { id: 'sl' + k, loot: 'locker' }).put('arms11', 146.6, 42, { id: 'arms_staff', post: 'staff', side: 'col' }).put('tube', 150, 41);
  // ---- the barriers
  for (const p of POSTS) barrier(m, p, F);
  m.put('corpse', 118.4, 18.6, { id: 'c1', loot: 'corpse' }).put('corpse', 113.4, 21.4, { id: 'c2' + k, loot: 'corpse' }).put('corpse', 146, 23.6, { id: 'c3' + k, loot: 'corpse' }).put('scrap', 122.6, 24.2, { id: 's5' }).put('scrap', 144, 12.8, { id: 's6' });
  // the town's own roadblock, before the last bend
  m.put('barricade', 173, 19.6, { id: 'rustbar' }).put('sandbags', 175.4, 17.1).put('sandbags', 175.4, 22.4).put('fire', 177.4, 14.6).put('flagP', 171.4, 14.6).put('crate', 180, 14.6, { deco: 1 }).put('bench', 179, 24.2); m.npc('kolun', 174.6, 20.6, { dir: 3 }).npc('rust3', 177, 17.8, { dir: 3 });
  // ---- the cable passage: the way round, with things in it that are not soldiers
  for (const [x, q] of [[62, 1], [84, 0], [104, 1], [122, 0], [140, 1], [162, 0]]) m.put('redlamp', x, 4.9, { flick: q }); m.put('pipes', 70, 4.8).put('reel', 78, 4.9).put('pipes', 96, 4.8).put('pipes', 132, 4.8).put('reel', 150, 4.9).put('glows', 88, 6.8, { id: 'g1' }).put('puffs', 143, 6.8, { id: 'p3' });
  if (!open.cable) m.put('cave9v', 113.4, 7.2, { id: 'cable', fix: 'cable' }); if (!open.cave) m.put('cave9v', 137.4, 41.2, { id: 'cave', fix: 'cave' }); if (!open.cave2) m.put('cave9v', 163, 41.2, { id: 'cave2', fix: 'cave2' }); m.put('redlamp', 170, 38.9, { flick: 1 });
  for (const [id, x, y] of [['c1', 22, 37.4], ['c2', 81.4, 5.6]]) if (camp[id]) m.put('fire', x, y).put('camp9', x + 1.9, y + 0.1, { id: 'camp_' + id, camp: id, on: 1 }).put('crate', x + 4, y - 0.1, { id: 'pcr_' + id }); else m.put('ash9', x, y, { id: 'camp_' + id, camp: id });
  // ---- what shifts
  const spots = [['locker', 45, 13], ['suitcase', 13, 13], ['corpse', 37, 23.4], ['ammobox', 24, 36], ['corpse', 86.6, 5.6], ['locker', 100.6, 4.9], ['suitcase', 129, 5.4], ['ammobox', 142, 4.9], ['locker', 158, 4.9], ['corpse', 73.4, 13.4], ['suitcase', 91, 44], ['ammobox', 105, 34.8], ['locker', 132, 41.6], ['suitcase', 166, 38.9], ['locker', 178, 38.9], ['tools', 0, 0]].slice(0, 15);
  spots.forEach(([p, x, y], i) => { if (rnd() < 0.62 && (open.cave2 || i < 13)) m.put(p, x, y, { id: 'q' + i + k, loot: p }); });
  const nests = { range: [31, 35.6], wire: [97, 5.6], wireE: [148, 5.6], back: [172, 39.8] }; m.guests = {};
  for (const id in nests) { const l = LINE.rustrun.guests[id]; let r = rnd() * l.reduce((a, q) => a + q[1], 0); const who = l.find(q => (r -= q[1]) < 0)[0], near = (camp.c1 && id === 'range') || (camp.c2 && id === 'wire') ? 'none' : who; m.guests[id] = near; if (id !== 'back' || open.cave2) GUESTS[near].forEach((q, i) => m.foe(q, nests[id][0] + (i - 1) * 1.1, nests[id][1] + (i & 1) * 0.4, { sleep: q === 'blind' && rnd() < 0.6 ? 1 : 0 })); }
  m.foe('rat', 16, 22).foe('rat', 43, 22);
  m.exit(0, 11, 1.2, 14, 'market', 'east', 'Rynochnaya').exit(w - 1.2, 11, 1.2, 14, 'kuzn', 'west', 'Kuznechnaya'); if (open.cave2) m.exit(w - 1.2, 38, 1.2, 3, 'kuzn', 'south', 'the back door to Kuznechnaya');
  m.dec(sign(27, 6 * T, 'VESOVAYA', S[2]), scrawl(37 * T, 6 * T, 'COUNTING', S[5]), scrawl(19 * T, 31 * T, 'BREATHE OUT FIRST', S[6]), scrawl(42 * T, 11 * T, 'HOME BY SIX', E[2]), scrawl(52 * T, 11 * T, 'PAY OR WALK BACK', S[6]), sign(80, 11 * T, 'WORKSHOP 6', S[2]), scrawl(79 * T, 34 * T, 'FINDERS', S[6]), scrawl(104 * T, 11 * T, 'NO MORE COLONELS', S[6]), scrawl(121 * T, 11 * T, 'THE COLUMN HOLDS', S[6]), sign(105, 33 * T, 'ZAPASNAYA', S[2]), scrawl(120 * T, 33 * T, 'WE WENT HOME', S[6]), scrawl(142.4 * T, 33 * T, 'SILENCE. HE IS THINKING', S[5]), scrawl(165 * T, 11 * T, 'WHEELS PAY', S[6]), sign(177, 11 * T, 'KUZNECHNAYA', S[2]), scrawl(66 * T, 4 * T, 'KEEP LOW', S[5]), scrawl(152 * T, 4 * T, 'LISTEN AT THE GRATE', S[5]),
    poster(45 * T, 11 * T, 0), poster(130 * T, 33 * T, 1), poster(154 * T, 33 * T, 0), haz(79 * T, 23 * T, 230), stain(51 * T, 35 * T, 16, E[0], 0.4, 7), stain(84 * T, 26 * T, 26, B[0], 0.4, 2), stain(116 * T, 19 * T, 26, B[0], 0.4, 4), stain(113 * T, 20.6 * T, 13, E[1], 0.7, 5), stain(120 * T, 17 * T, 12, E[1], 0.7, 2), stain(95 * T, 43 * T, 12, E[1], 0.6, 2), stain(34 * T, 36 * T, 14, E[0], 0.4), stain(87 * T, 5.4 * T, 10, E[1], 0.5, 6), cable(66 * T, 11.2 * T, 80 * T, 11.3 * T), cable(142 * T, 11.2 * T, 156 * T, 11.4 * T), cable(58 * T, 4.2 * T, 106 * T, 4.4 * T), cable(110 * T, 4.2 * T, 168 * T, 4.3 * T));
  return m;
}
