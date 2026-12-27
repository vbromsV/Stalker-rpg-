// Rynochnaya, the market: a town made of goods. The platform is split into lanes, and a back way runs round it through the cold, the tea and the auction.
import { T, hash2 } from './util.js';
import { S, B } from './palette.js';
import { M, W, poster, sign, stain } from './art/bake.js';
import { Map0 } from './maps.js';
import { PROPS } from './art/props.js';
import { BITN, boards, rug } from './art/homestead.js';

const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c);
const WAYS = [[12, 14, 2], [12, 19, 2.4], [12, 23.6, 2], [31, 13, 2.2], [45, 15, 2], [53, 17, 2.4], [53, 22, 2.4], [17.5, 44.5, 2.4], [31, 44.5, 2.4], [17.5, 38.4, 2], [31, 38.4, 2], [18.6, 50.4, 1.6], [25, 33, 1.4], [38.8, 30, 1.6]]; // must stay open
export function bazaar() {
  const m = new Map0('market', 64, 58, 303); Object.assign(m, { name: 'Rynochnaya', sub: 'Amber Line. The market station.', safe: 1, amb: [0.19, 0.18, 0.23], tone: 'market', spawn: { west: [5.5, 40.5], marfa: [18.6, 50.4], east: [59.6, 40.6], green: [58.8, 41.6] } });
  // floor plan: platform, two tracks, and a back way round through the tea room, the cold store and the auction
  m.floor(6, 23, 52, 4, M.GRAV).floor(7, 27, 50, 11, M.MARB).floor(0, 38, 64, 5, M.GRAV);
  m.floor(24, 5, 14, 7, M.WOOD).floor(4, 6, 14, 8, M.TILE).floor(44, 5, 16, 11, M.CONC); m.floor(10, 13, 4, 11, M.CONC).floor(12, 15, 34, 3, M.CONC).floor(29, 11, 4, 5, M.CONC).floor(43, 13, 4, 5, M.CONC).floor(51, 15, 4, 9, M.CONC).floor(12, 47, 24, 7, M.CONC).floor(15, 42, 5, 6, M.CONC).floor(29, 42, 4, 6, M.CONC);
  m.style(3, 18, 58, 5, W.RED); m.style(0, 34, 7, 4, W.LINING); m.style(58, 34, 6, 4, W.LINING); m.style(3, 43, 58, 4, W.BRICK); m.style(20, 0, 22, 5, W.BRICK); m.style(2, 1, 18, 5, W.TEAL); m.style(42, 0, 20, 5, W.METAL); m.style(12, 11, 34, 4, W.BRICK); m.open = (x, y) => (x < 2 || x > 61) && y >= 38 && y < 43;
  m.rails.push({ y: 25 * T, x0: 6 * T, x1: 58 * T }, { y: 40.5 * T, x0: 0, x1: 64 * T });
  for (const x of [11, 18, 25, 38, 45, 52]) m.put('column', x, 29.4).put('column', x, 36.4);
  const stall = (k, x, y, who) => { m.put('kb_' + k, x, y - 1.7).put('kc_' + k, x, y); if (who) m.npc(who, x + 0.3, y - 1, { dir: 0 }); };
  // the north row stands on the platform edge, back to back with the pit; the islands make the lanes bend
  stall('guns', 9.6, 30.2, 'faina'); stall('scale', 14.6, 30, 'gleb'); stall('boots', 21.4, 30.2); stall('lamps', 41.4, 30.2); stall('mint', 48.4, 30, 'mint'); stall('seed', 54.4, 30.4, 'seed');
  stall('masks', 14.4, 35.4); stall('cloth', 21.6, 34.4); stall('still', 41.8, 35.2); stall('pots', 48.6, 34.4);
  m.put('ktruce', 31.6, 32.6).put('kcook', 36.4, 36.6).put('bench', 32.8, 36.7).put('table', 29.4, 36.9).put('bench', 26.4, 36.5).put('board', 27.6, 29.1).put('kscale', 35.4, 29.6);
  m.put('kwagon', 21.4, 26.95).put('kwagon', 45, 26.95); [[3, 18.6], [0, 24], [1, 29], [2, 34], [3, 39.4], [0, 45], [1, 49.4], [2, 57]].forEach(([i, x]) => m.put('kfr' + i, x, 23.35)); m.put('kfr2', 7.8, 23.35); for (const [x, y] of [[11.5, 24.6], [30.4, 24.8], [34, 24.8], [52.6, 24.8]]) m.put('bulb', x, y);
  for (const [p, x, y] of [['kh_boots', 24.6, 31.4], ['ksack0', 11.8, 32], ['kcages', 17.9, 32.4], ['kcase0', 44.9, 31.8], ['ktyre', 51.8, 32.6], ['kbed', 10, 36.6], ['kh_clocks', 38.4, 32], ['kfridge', 53.8, 36.6], ['workbench', 45.2, 36.9], ['kh_books', 25, 36.6], ['ksack1', 18, 36.8], ['kcase1', 56, 33.2], ['kcase2', 7.9, 32.8], ['kh_masks', 10.4, 33.6], ['kh_pots', 56, 36.8], ['kdebt', 26.6, 33.4], ['ktyre', 37.6, 34.4], ['hcofE', 56, 30.4]]) m.put(p, x, y);
  [[30.4, 35.2, 2], [36.6, 32.6, 3], [27.4, 32.4, 3], [22, 19.2, 0], [11.9, 20.6, 3], [53, 20.4, 3], [40.4, 19.6, 1], [17.4, 46.2, 3], [31, 46.2, 3]].forEach(([x, y, i]) => m.put('ktarp' + i, x, y));
  // the pit, on the old north track
  [[8.2, 26.2], [15.6, 25.8], [28.6, 25.7], [32.2, 26.2], [35.2, 25.6], [50.8, 26.2], [54.4, 25.8], [38, 26.4]].forEach(([x, y], i) => { m.put('kbl' + i, x, y, { id: 'pit' + i, pit: i }); });
  // back lane: small doors, holes to sleep in and the things nobody sells openly
  for (const [p, x, y] of [['hcofD', 16.6, 15.4], ['kh_books', 20, 15.7], ['hcofA', 24.6, 15.5], ['ksack2', 36, 15.8], ['hcofE', 39, 15.5], ['kbike', 27.4, 17.8], ['kcase1', 34.6, 17.8], ['ktyre', 19, 17.9], ['kbed', 41.6, 18], ['kcages', 15.6, 18], ['kh_masks', 32.6, 18]]) m.put(p, x, y);
  // tea room
  m.put('kbar', 31, 7.4).put('hcofB', 26.4, 6.2).put('table', 27, 10).put('bench', 27, 11).put('table', 35, 9.8).put('bench', 35, 10.8).put('hcofD', 36.6, 6.2).put('bulb', 31, 9.6);
  // cold store
  m.put('khook', 7, 8.6).put('khook', 13.4, 8.6).put('khook', 7.4, 11.4).put('kice', 5.4, 13.6).put('kice', 16.6, 9).put('kshroom', 15.8, 13.4).put('tube', 10, 9.4).put('barrel', 8.6, 13.6).put('table', 12, 11.4); m.put('bunk', 6.2, 12).npc('osip', 7.6, 12.6);
  // auction
  m.put('kstage', 52, 9).put('kbars', 46.2, 9).put('kbars', 57.8, 9).put('bench', 49, 11.4).put('bench', 52.6, 11.4).put('bench', 56, 11.6).put('bench', 50, 13.2).put('bench', 54.4, 13.2).put('kcase2', 45.2, 11.6).put('kfridge', 58.2, 14.8).put('ksack0', 47, 6.8).put('kh_clocks', 57.6, 6.8);
  // Marfa's yard
  m.put('kfr1', 27.4, 47.4).put('kfr2', 13.4, 47.4).put('chalk', 17.6, 48.2).put('kcrane', 24, 50.4).put('cart', 21, 53.2).put('cart', 28.4, 53.4).put('bales', 32.6, 48.4).put('bales', 34, 51).put('bales', 13.6, 49).put('ksack0', 13.8, 52.4).put('ksack1', 26.8, 48.4).put('kbath', 32.8, 53.6).put('kcase1', 16.6, 53.6).put('lamp', 20.4, 48.2).put('lamp', 30.6, 50.4).put('hcofE', 24.8, 48); m.npc('marfa', 18.2, 49.6, { dir: 0 }).npc('porter1', 24.4, 52.2, { dir: 3 }).npc('porter2', 18.6, 46, { dir: 2 });
  // south track
  m.put('turnstile', 8, 38.4).put('sandbags', 8, 39.4).put('sandbags', 8, 43).put('redlamp', 6, 39.4).put('collapse', 57, 26.8).put('gate', 58, 43.05, { flag: 'east' }).put('redlamp', 55.6, 39).put('cart', 40.4, 43).put('lamp', 43.8, 43).put('bales', 37, 43).put('ksack2', 47, 43).put('kcase0', 49.6, 43).put('bales', 24, 43).put('kbath', 11.4, 43);
  for (const [x, y] of [[13, 33.4], [21, 32.8], [47, 33], [53, 33.6], [31.4, 30], [23, 36.6], [40, 33.4]]) m.put('bulb', x, y); for (const [x, y] of [[14, 40.4], [27, 40.4], [44, 40.4], [16, 52], [52, 13], [48.6, 9.6], [55.6, 9.6], [19, 16.8], [29.4, 16.8], [38, 16.6], [7, 11.6]]) m.put('bulb', x, y);
  let n = 0; for (let i = 0; i < 2500 && n < 70; i++) { const A_ = [[7.4, 27.8, 56.6, 37.6], [12.4, 47.8, 35.6, 53.6], [44.4, 6, 59.6, 15.6], [4.6, 8, 17.6, 13.6], [6.4, 23.6, 57.6, 26.6], [24.6, 8, 37.6, 11.7], [13, 15.5, 45, 17.8]][i % 7], x = A_[0] + h2(i, 1) * (A_[2] - A_[0]), y = A_[1] + h2(i, 2) * (A_[3] - A_[1]); const near = m.props.filter(p => !PROPS[p.p]?.hang && Math.abs(p.x / T - x) < 2.7 && Math.abs(p.y / T - y) < 1.6), hit = m.props.some(p => !PROPS[p.p]?.hang && Math.abs(p.x / T - x) < 1.4 && p.y / T - y < 1.5 && p.y / T - y > -0.9) || WAYS.some(w => Math.hypot(w[0] - x, w[1] - y) < w[2]) || m.npcs.some(p => Math.hypot(p.x / T - x, p.y / T - y) < 0.9); if (hit || !near.length) continue; m.put('hb' + (h2(i, 7) * BITN | 0), x, y); n++; }
  m.dec(boards(7 * T, 31.2 * T, 44 * T, 13, 1), boards(24.6 * T, 28 * T, 13, 9 * T), boards(38.6 * T, 28 * T, 13, 9 * T), boards(15.6 * T, 38 * T, 26, 9 * T), boards(29.8 * T, 38 * T, 26, 9 * T), rug(29 * T, 32.2 * T, 92, 40, ['#4a2a26', '#5e3a30', '#7d6a4a']), rug(48.6 * T, 10.4 * T, 120, 56, ['#33383a', '#454a48', '#6e6250']), sign(28, 23 * T, 'RYNOCHNAYA'), poster(9 * T, 23 * T, 0), poster(53 * T, 23 * T, 2), stain(12 * T, 11 * T, 22, '#4a1f1c', 0.4), stain(7 * T, 9 * T, 14, '#4a1f1c', 0.4, 3), stain(20 * T, 34 * T, 24, B[1], 0.3), stain(44 * T, 35 * T, 20, S[0], 0.3, 2)); m.exit(0, 38, 1.2, 5, 'line4', 'east', 'the tunnel'); m.exits.push({ x: 62.8 * T, y: 38 * T, w: 1.2 * T, h: 5 * T, fork: 1 });
  m.track = [[0, 40.5 * T], [64 * T, 40.5 * T]]; m.carAt = { west: 3.2, east: 59.6 };
  m.npc('vesna', 28.6, 34.4).npc('crowd1', 17.4, 31.8).npc('crowd2', 37.6, 30.6).npc('crowd3', 49.6, 31.4).npc('crowd4', 24.6, 35).npc('guard', 9.4, 42.2).npc('lukerya', 53, 37.1, { dir: 0 }).npc('arkady', 56, 39.8, { dir: 0 }).npc('cap_wagoner', 34.6, 42.2, { dir: 0 });
  m.put('stove', 37, 11.4); return m;
}
