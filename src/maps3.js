// The Low Wood: a cavern where the fungus has grown as tall as trees. Three clearings, two ways out of each, one of them wrong.
import { T } from './util.js';
import { M, stain, scrawl } from './art/bake.js';
import { B, C, G, X, S } from './palette.js';
import { Map0 } from './maps.js';

export const CLEAR = [[32, 52], [32, 38], [32, 24], [32, 9.5]]; // clearings from the door to the heart
export function wood(state) {
  const dead = state?.lore?.end?.lesh === 'dead', m = new Map0('wood', 64, 62, 1212);
  Object.assign(m, { name: 'The Low Wood', sub: dead ? 'Something had planted this.' : 'Something has planted this.', amb: dead ? [0.19, 0.195, 0.22] : [0.176, 0.212, 0.222], tone: 'deep', key: 'wood', spawn: { door: [32, 56.4] } });
  for (const [x, y] of CLEAR) m.blob(x, y, 10, 4.6, M.MOSS); m.blob(32, 9, 11, 5.4, M.MOSS); m.blob(32, 56, 4, 3, M.MOSS);
  // two passages between each pair, and a gate in the middle of each
  m.gates = []; for (let k = 0; k < 3; k++) { const y0 = CLEAR[k][1], y1 = CLEAR[k + 1][1]; for (const s of [-1, 1]) { const x = 32 + s * 12.5, ym = (y0 + y1) / 2; m.path([[32 + s * 7, y0 - 1], [x, ym + 2], [x, ym - 2], [32 + s * 7, y1 + 1]], 2.3, M.MOSS); m.gates.push({ k, s, x: (x - 3.4) * T, y: (ym - 1) * T, w: 6.8 * T, h: 1.4 * T, cx: x * T, cy: ym * T }); } }
  // side pockets where other people have sat down
  m.path([[23, 52], [12, 50], [9, 53]], 1.8, M.DIRT).blob(9, 53, 5, 3.4, M.DIRT); m.path([[41, 38], [51, 37], [55, 39]], 1.8, M.MOSS).blob(55, 39, 4.6, 3.6, M.MOSS); m.path([[23, 24], [12, 23], [8, 25]], 1.8, M.MOSS).blob(8, 25, 5, 3.6, M.WATER);
  m.blob(28, 38, 4, 1.8, M.DIRT, 1).blob(37, 24, 4, 1.8, M.DIRT, 1).blob(32, 10, 6, 2.6, M.DIRT, 1).blob(30, 53, 5, 1.6, M.DIRT, 1);
  m.put('rootdoor', 35.4, 54.8, { to: 'line4', at: 'root', label: 'out to km 4', id: 'door' }); m.spawn.door = [35.4, 56.2];
  const trees = [[25, 50.6, 0], [39.4, 50.2, 1], [28.6, 49.9, 2], [43, 53.6, 0], [24, 55, 1], [24.6, 36.4, 2], [39.8, 36.2, 0], [31.6, 35.6, 1], [26, 41.4, 0], [37.6, 41.4, 2], [24.4, 22.6, 1], [30, 21.4, 0], [39.6, 22.4, 2], [27, 27.2, 2], [37.8, 27.4, 0], [22.6, 8.6, 0], [26, 5.8, 2], [38.2, 5.8, 1], [41.6, 8.6, 0], [24, 13, 1], [40.2, 13, 2], [6.4, 51.4, 1], [12.6, 54.6, 0], [57.6, 37.4, 2], [52.6, 41.4, 0], [12, 22, 0], [18.6, 45.6, 1], [45.6, 45.6, 0], [18.4, 30.8, 0], [45.4, 31, 1], [18.6, 16.6, 2], [45.4, 16.4, 0]];
  for (const [x, y, c] of trees) m.put(dead && c === 2 ? 'bigcap' : ['bigcap', 'redcap', 'bluecap'][c], x, y);
  m.put('log', 28.6, 54.4).put('stump', 32, 9.8, { id: 'altar' });
  let i = 0; for (const [x, y] of [[29, 41], [35, 36.6], [54, 37.6], [57, 40.4], [34, 27], [28, 24.4], [10, 22.8], [28.4, 7.4], [36, 7.4], [36.6, 11.8]]) m.put('glows', x, y, { id: 'g' + i++ }); i = 0; for (const [x, y] of [[33.6, 50.4], [41.4, 40], [25, 38.8], [9.6, 55], [7, 54], [40.8, 25], [30.4, 5.8], [27.4, 11.8]]) m.put('puffs', x, y, { id: 'p' + i++ }); i = 0; for (const [x, y] of [[53, 38.6], [55.4, 41.4], [23.8, 25.6], [34, 5.8], [33.4, 13]]) m.put('worms', x, y, { id: 'w' + i++ });
  m.put('corpse', 9, 52.2, { id: 'c1', loot: 'corpse' }).put('suitcase', 11.6, 52.4, { id: 'sc1', loot: 'suitcase' }).put('bones', 41.4, 38.2).put('bones', 7, 52.6).put('corpse', 57, 38.6, { id: 'c2', loot: 'corpse' }).put('crate', 30, 57.4, { id: 'cr1', loot: 'crate' }).put('locker', 53.6, 36.4, { id: 'l1', loot: 'locker', always: 'spirit' });
  if (!dead) m.foe('moth', 39, 38).foe('moth', 24, 24).foe('rat', 11, 54).foe('rat', 8, 51.4).foe('blind', 54, 40.4, { sleep: 1 }).foe('moth', 10, 24);
  m.dec(scrawl(33.6 * T, 48.6 * T, 'WRONG BOOTS', S[6]), stain(32 * T, 10 * T, 40, B[0], 0.5, 2), stain(30 * T, 38 * T, 30, G[1], 0.5, 3), stain(34 * T, 24 * T, 30, C[1], 0.35, 4), stain(9 * T, 53 * T, 18, B[0], 0.5, 5), stain(55 * T, 39 * T, 20, X[0], 0.16, 6)); m.rad(55, 39, 3.4, 1.2);
  return m;
}
