// Rybachya: a village on piles, grown in a ring around a small harbour. West the nets, south the smoke, east the boat yard, and the scale in the middle.
import { T, hash2 } from './util.js';
import { S, B, U } from './palette.js';
import { M, W, sign, stain, mosaic, scrawl } from './art/bake.js';
import { BITS } from './art/capital.js';
import { rug } from './art/homestead.js';
import { PROPS } from './art/props.js';
import { Map0 } from './maps.js';
import { POTS } from './data/harbour.js';
const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c), KEEP = [[10.3, 25, 10.3, 30], [11.4, 33, 11.6, 39], [18.4, 33, 18.4, 42], [18, 41, 27, 41], [27, 42, 27, 46.6], [27, 46.4, 41, 46.6], [38.8, 35, 38.8, 46], [41, 46.6, 50, 46.4], [32, 32.4, 42, 33], [45, 24, 45, 31], [57.6, 33, 62, 33.4], [58.6, 36, 58.6, 41], [53, 45, 58, 45], [67.3, 25, 67.3, 38], [67.3, 37.4, 71, 37.6]];
export function rybachya(state) {
  const back = state?.metro?.bluerun?.open?.cave2;
  const m = new Map0('rybachya', 84, 60, 707), F = (...a) => m.floor(...a), D = (x, y, w, h) => m.decks.push([x, y, w, h]);
  Object.assign(m, { name: 'Rybachya', sub: 'Blue Line. The fishing station.', safe: 1, sea: 1, amb: [0.188, 0.196, 0.224], tone: 'quay', decks: [], roofs: [[69, 42.6, 9, 2.6]], spawn: { west: [4, 16.6], south: [76, 44.8] } });
  // the hall under water, with bays in the rock instead of a box
  F(0, 13, 78, 6, M.WATER).blob(18, 32, 17, 13, M.WATER).blob(42, 34, 22, 17, M.WATER).blob(64, 33, 18, 16, M.WATER).blob(9, 26, 7, 8, M.WATER).blob(73, 22, 9, 8, M.WATER).blob(30, 44, 14, 8, M.WATER).blob(54, 43, 15, 8, M.WATER).blob(73, 44, 8, 6, M.WATER);
  for (const [x, y, w, h] of [[5, 19, 12, 5], [8, 24, 6, 2], [22, 18, 13, 6], [30, 24, 6, 2], [42, 19, 11, 6], [45, 18, 6, 2], [59, 18, 14, 5], [64, 23, 7, 3]]) F(x, y, w, h, M.MARB); // what is left of the platform
  F(20, 3, 15, 7, M.WOOD); F(26, 9, 4, 5, M.CONC); F(44, 3, 14, 7, M.WOOD); F(49, 9, 4, 5, M.CONC); m.style(0, 0, 84, 60, W.ROCK).style(0, 8, 84, 5, W.TEAL).style(18, 0, 20, 3, W.TEAL).style(42, 0, 18, 3, W.BRICK); m.open = (a, b) => a < 2 && b >= 13 && b < 19; m.deep = [[0, 13, 84, 46]];
  D(0, 14, 62, 3); D(26, 12.8, 4, 1.6); D(49, 12.8, 4, 1.6); D(7, 16.8, 2.4, 2.4); D(28.4, 16.8, 2.2, 1.6); D(46.6, 16.8, 2, 1.8); D(60, 16, 2.4, 2.6);
  D(16.6, 20.4, 5.8, 1.7); D(34.6, 21, 7.8, 2.2); D(52.6, 20.6, 6.8, 1.6); // over the canals
  // west: the net lofts
  D(9.4, 25.6, 1.8, 3); D(5, 28, 10, 5); D(13, 30.4, 7, 5); D(7, 32.6, 5, 5.6); D(10.4, 37.6, 8, 4.4); D(17.6, 34.6, 1.8, 4.2);
  // south: the smoke, and the long table
  D(17.6, 40, 5, 1.6); D(21.6, 40.6, 8, 6.6); D(28.4, 43, 9, 6); D(36.4, 41.4, 5.4, 5.8); D(41, 43.4, 9, 5.4); D(23.4, 45.6, 4, 4.6);
  // east: the boat yard
  D(66.4, 25.6, 1.8, 3.4); D(61, 28.4, 11, 5); D(56.6, 32, 6, 5.4); D(64.4, 33, 8, 5.4); D(57.8, 37.2, 1.8, 3.4); D(52.4, 40, 9, 5.4); D(49.4, 45.4, 4, 1.4); D(70, 37.8, 1.8, 5.2);
  // the middle: the weighing float, and the ways out to it
  D(33.6, 25.6, 1.8, 5.4); D(31, 30.6, 11.4, 5.6); D(19.6, 31.6, 11.8, 1.5); D(42, 32.4, 15, 1.5); D(38, 35.8, 1.8, 6); D(44, 24.8, 1.6, 4); D(42.4, 28.2, 6.4, 3);
  m.rails.push({ y: 15.4 * T, x0: 0, x1: 58 * T, worn: 0.1 }); m.track = [[0, 15.4 * T], [55 * T, 15.4 * T]]; m.carAt = { west: 3.2 };
  for (const x of [12, 24, 33, 44, 51, 62, 70]) m.put('column', x, 20);
  // the platform: grown over with houses
  for (const [k, x, y] of [[1, 6.8, 21.6], [3, 14.4, 23], [6, 23.6, 22], [2, 32.6, 22], [5, 43.8, 23.4], [8, 51.4, 22.4], [4, 61, 21.4], [0, 66.4, 21.6], [7, 71.6, 22.4], [0, 6.6, 31], [9, 12.2, 30], [6, 18, 33.2], [2, 8.6, 35.6], [4, 12.6, 40.2], [7, 24, 43.4], [3, 31, 45.6], [1, 47.6, 46.4], [5, 63.4, 31.2], [9, 69.4, 30.4], [8, 59, 34.8], [3, 70, 36.2], [6, 58.6, 42.6], [2, 25.4, 48.6]]) m.put('rh' + k, x, y);
  m.put('bell', 27.8, 23.6, { id: 'bigbell' }).put('gauge9', 41.4, 20.4, { id: 'gaugeR' }).put('sboard', 48, 21.4).put('turnstile', 9.6, 22.2);
  m.put('rscale', 36.6, 33).put('rboard', 32.8, 32.4).put('rboom', 41, 35.4).put('rtubs', 33, 35.6).put('rkeep', 29, 36.6).put('rkeep', 29, 39).put('rfloat', 40.4, 32);
  m.put('rsmoke', 35.1, 46).put('fishrack', 29.6, 48.4).put('rline0', 38.8, 44.6).put('rgut', 43.6, 45.8).put('rgut', 43, 48.2).put('rtubs', 48.6, 48.4).put('stove', 39.8, 44.6).put('table', 23.4, 45).put('bench', 23.4, 46);
  m.put('rhull', 56.2, 44).put('roars', 61.4, 36.8).put('roars', 53.4, 41.6).put('rpots', 71, 33).put('rpots', 65.6, 37.8).put('rfloat', 67.4, 33.4);
  m.put('rnets', 9.6, 33).put('rnets', 16.4, 35.2).put('rnet2', 15, 41.8).put('rnet2', 45.6, 30.8).put('rpots', 18.6, 31.6).put('rpots', 6, 37.4).put('rfloat', 10.8, 37.6).put('net', 69, 25.6).put('rline1', 11, 25.8).put('rline1', 33, 25.8).put('rline1', 67.6, 25.8).put('rline0', 37.6, 23);
  m.put('rtun', 49.3, 24.3).put('rtun', 17.4, 40.8).put('rber', 64.6, 24.8).put('rber', 25.4, 20).put('rtun', 60.2, 44.6).put('rber', 45, 28.9);
  m.put('rwheel', 3.6, 20.8).put('rwheel', 55.6, 24.4); m.put('rnight', 42.4, 38.9).put('punt', 21.6, 29.6).put('punt', 48.6, 35.4).put('punt', 65.6, 41).put('raft', 53.4, 37.4).put('boat', 22, 38).put('punt', 14.6, 44).put('raft', 45.6, 40.4).put('rkeep', 76, 34).put('rkeep', 4, 41).put('rdeep', 50, 38.6);
  m.put('spot', 7.6, 38, { id: 'f1', cast: [-10, 30] }).put('spot', 31.6, 48.8, { id: 'f2', cast: [-8, 28] }).put('spot', 46, 48.7, { id: 'f3', cast: [6, 30] }).put('spot', 57, 37.2, { id: 'f4', cast: [-30, 10] });
  POTS.forEach(([, , x, y], i) => m.put(state?.hbr?.pots?.[i] ? 'rpostF' : 'rpost', x, y, { id: 'fpot' + i, pot: i }));
  if (back) m.put('hatch', 77, 44.2, { id: 'backway', to: 'bluerun', at: 'south', label: 'the sluice, on the Blue Line' });
  m.npc('lavr', 31.4, 23.6, { dir: 0 }).npc('glasha', 26.1, 23.8).npc('nonna', 37, 47.2, { dir: 0 }).npc('vadim', 14.4, 34.2, { dir: 0 }).npc('fish1', 10.4, 34.6, { dir: 0 }).npc('fish2', 32.8, 48.6, { dir: 0 });
  [['rw0', 5.2], ['rw2', 21], ['rw1', 33], ['rw3', 45.4], ['rw1', 61.6], ['rw2', 67.4], ['rw0', 73.6]].forEach(([p, x]) => m.put(p, x, 13.9));
  m.put('raft', 25, 28.9).put('rh9', 25, 28.4).put('raft', 52.6, 30.6).put('rh1', 52.6, 30.2).put('raft', 75.4, 27).put('rh4', 75.4, 26.6).put('rh7', 73.4, 44).put('rline1', 76.6, 44.6).put('rkeep', 64, 46).put('rkeep', 60.4, 48).put('rkeep', 38, 51).put('punt', 45, 51).put('boat', 20, 46.6).put('punt', 74, 38).put('boat', 66, 49);
  m.put('rark', 51, 5.6).put('rcase', 46.4, 5).put('rcase', 55.6, 5).put('hb1', 45, 9.4);
  // rooms in the rock: beds for travellers, and the ropes
  for (const x of [22, 25, 31, 33.6]) m.put('bunk', x, 5.4); m.put('tube', 28, 5.6).put('stove', 21.4, 8.6).put('rber', 32.4, 9); m.put('rrope', 51, 6.2).put('rcand', 47.8, 7).put('rcand', 54.4, 7).put('bench', 48, 9).put('bench', 54.6, 9);
  for (const [x, y] of [[5.4, 14.6], [18, 14.6], [37, 14.6], [58, 14.6], [14.6, 32.6], [19.6, 36.8], [21, 41.4], [28, 44.8], [41.6, 45.4], [50, 44.4], [61.6, 33], [63, 38], [72, 35.4], [31.4, 36], [42.4, 32], [48.4, 31], [57.4, 41], [70.4, 42.4]]) m.put('lantern', x, y); for (const [x, y] of [[11, 22], [28, 22], [47, 22.6], [66, 22], [36, 45]]) m.put('bulb', x, y); m.put('wash', 56, 33.4).put('wash', 28.4, 25.8).put('lampline', 25, 33).put('lampline', 50, 33.8).put('lampline', 38, 25);
  m.put('rcat', 45, 45).put('rcat', 13.6, 34.6).put('rcat', 31.8, 24.4);
  const wet = (x, y) => !m.decks.some(([a, b, w, h]) => x > a + 0.4 && x < a + w - 0.4 && y > b + 0.5 && y < b + h - 0.1); let n = 0; for (let i = 0; i < 4000 && n < 80; i++) { const [a, b, w, h] = m.decks[3 + (h2(i, 9) * (m.decks.length - 3)) | 0], x = a + h2(i, 1) * w, y = b + h2(i, 2) * h; if (w < 4 || h < 3 || wet(x, y)) continue; const near = m.props.some(p => !PROPS[p.p]?.hang && Math.abs(p.x / T - x) < 2.7 && Math.abs(p.y / T - y) < 1.6), hit = m.props.some(p => !PROPS[p.p]?.hang && Math.abs(p.x / T - x) < 1.5 && p.y / T - y < 1.6 && p.y / T - y > -0.9) || m.npcs.some(p => Math.hypot(p.x / T - x, p.y / T - y) < 0.9); if (hit || !near || KEEP.some(([a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t) < 1.2; })) continue; m.put('hb' + (h2(i, 7) * BITS.length | 0), x, y); n++; }
  m.dec(sign(13, 13 * T, 'RYBACHYA', U[0]), sign(57, 13 * T, 'RYBACHYA', U[0]), mosaic(38 * T, 13 * T, 40), scrawl(46 * T, 3 * T, 'COUNT THE LOOPS', S[6]), rug(46.8 * T, 6.4 * T, 130, 34, ['#3a2a26', '#4e3a32', '#6e6250']), stain(28 * T, 22.6 * T, 22, B[0], 0.4), stain(47 * T, 23 * T, 20, B[0], 0.4, 2), stain(65 * T, 22 * T, 18, B[0], 0.4, 3)); m.exit(0, 13, 1.2, 6, 'bluerun', 'east', 'the tunnel'); return m;
}
