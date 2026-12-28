// Kuznechnaya: a town of smiths, grown in a ring around one hammer. The gate in the west, gunsmiths in the north-west, the counting house in the north-east, arms in the east, the warm wall and the slag in the south.
import { T, hash2 } from './util.js';
import { S, B } from './palette.js';
import { M, W, sign, stain, scrawl } from './art/bake.js';
import { BITS } from './art/capital.js';
import { PROPS } from './art/props.js';
import { Map0 } from './maps.js';
import { FOLK, HANDS } from './data/forge.js';
const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c);
const along = w => w.slice(1).flatMap(([x, y], i) => { const [a, b] = w[i], n = Math.ceil(Math.hypot(x - a, y - b) / 0.6) || 1; return Array.from({ length: n + 1 }, (_, k) => [a + (x - a) * k / n, b + (y - b) * k / n]); }); // a way that somebody walks
export function kuzn(state) {
  const back = state?.metro?.rustrun?.open?.cave2;
  const m = new Map0('kuzn', 88, 62, 909), b = (...a) => m.blob(...a), way = (p, r, t = M.CONC) => m.path(p, r, t);
  Object.assign(m, { name: 'Kuznechnaya', sub: 'Rust Line. The forge.', safe: 1, amb: [0.17, 0.158, 0.172], tone: 'forge', key: 'kuzn2' + (back ? 'b' : ''), spawn: { west: [4, 31.4], south: [4, 45.4] } });
  m.style(0, 0, 88, 62, W.BRICK); m.open = (x, y) => x < 2 && ((y >= 28 && y < 34) || (back && y >= 44 && y < 47));
  m.floor(0, 28, 14, 6, M.GRAV); b(14, 30, 9, 8, M.CONC); b(42, 32, 17, 12, M.CONC); b(20, 17, 12, 7, M.CONC); b(41, 14, 13, 6, M.CONC); b(62, 16, 11, 7.6, M.CONC); b(66, 33, 13, 8, M.CONC); b(77, 28, 8, 11, M.CONC); b(42, 51, 16, 7, M.DIRT); b(20, 47, 13, 8.6, M.CONC); b(66, 50, 10, 7, M.CONC); m.floor(66, 48, 19, 5, M.GRAV);
  way([[14, 24], [17, 17], [30, 14], [41, 14], [54, 15], [64, 17], [76, 22], [78, 30]], 2.2); way([[20, 30], [30, 31]], 3); way([[56, 32], [66, 33]], 2.8); way([[38, 24], [38, 16]], 2); way([[14, 36], [18, 46], [28, 49], [38, 50]], 2.2); way([[48, 41], [47, 50]], 2.2); way([[56, 52], [66, 50], [72, 40]], 2); if (back) way([[0, 45.4], [12, 45.4]], 1.6); way([[28, 40], [24, 44]], 1.8); way([[56, 22], [57, 28]], 1.6);
  b(42, 33, 11.6, 7.6, M.GRATE, 1); b(42, 34, 6, 3.4, M.CONC, 1); b(20, 16, 6, 3, M.WOOD, 1); b(62, 16, 6, 3, M.GRATE, 1); b(74, 30, 5, 4, M.WOOD, 1); b(24, 49, 6, 3, M.WOOD, 1); b(40, 14, 4, 2, M.DIRT, 1); b(12, 34, 3, 2, M.DIRT, 1);
  for (let i = 0; i < 30; i++) b(6 + h2(i, 61) * 76, 10 + h2(i, 62) * 48, 1.6 + h2(i, 63) * 3, 1 + h2(i, 64) * 2, [M.GRATE, M.DIRT, M.WOOD, M.DIRT][h2(i, 65) * 4 | 0], 1);
  m.rails.push({ y: 31 * T, x0: 0, x1: 24 * T }); m.track = [[0, 31 * T], [21 * T, 31 * T]]; m.carAt = { west: 3.2 };
  const put = (p, x, y) => m.put(p, x, y);
  // the middle: the hammer, and the ring of fires that feeds it
  m.put('kHammer', 42, 32.4, { id: 'bighammer' }); for (const [p, x, y] of [['kF2', 30.6, 28.6], ['kF2', 53.4, 28.8], ['kF0', 28.6, 38.4], ['kF0', 55.4, 38.8], ['kAnv', 33.4, 33.4], ['kAnv', 51, 34], ['kAnv', 36, 38], ['kAnv', 48.4, 38.4], ['kBell', 33.6, 28.8], ['kQuen', 32, 36.4], ['kQuen', 52, 37.2], ['kPlate', 42, 42.4], ['kCoal', 25.4, 34.6], ['kCoal', 57.6, 34.8], ['kCart', 25.6, 31.6], ['kGrind', 38.4, 41.2], ['kPress', 32.6, 42.6], ['kCase', 51.6, 42.2]]) put(p, x, y); put('kCrane', 42, 40.4);
  // the gate: whoever comes in hangs up what they carry
  put('kTags', 15.6, 26.4); for (const [p, x, y] of [['kH2', 8.4, 26.2], ['turnstile', 8, 33.6], ['flagpole', 12.4, 27.2], ['kBags', 9.4, 36], ['kH9', 16.2, 37.4], ['kH1', 24, 26.6], ['kLine', 9, 30], ['kTube', 20.2, 35.6]]) put(p, x, y);
  // gunsmiths' terrace, in the north-west
  for (const [p, x, y] of [['kH0', 11.6, 14.6], ['kH3', 16, 13.4], ['kH5', 20.8, 12.8], ['kH8', 25.6, 13.6], ['kFh', 30, 13.4], ['kH1', 13, 21.6], ['kH11', 24.6, 21.6], ['kAnv', 29.6, 15.6], ['kCase', 27.4, 18], ['kLine', 21, 16], ['kPlate', 29.4, 20], ['kBrd', 26.6, 16], ['vice', 15.6, 16.6], ['workbench', 18.6, 20.8], ['kGrind', 21.4, 18.8]]) put(p, x, y);
  // the row above the hammer: homes, and the big chimney
  for (const [p, x, y] of [['kChim', 34.2, 13.4], ['kH6', 37.6, 11.8], ['kH10', 42.4, 11.4], ['kH3', 47.2, 12.2], ['kTube', 51.8, 12.8], ['kH4', 45.4, 19.6], ['kH7', 33.4, 20.6], ['kLine', 41, 15.6], ['kPot', 41.8, 18.8], ['sboard', 37, 16.6]]) put(p, x, y);
  // the counting house, in the north-east
  for (const [p, x, y] of [['kUp', 56.6, 13.8], ['kC3', 62.4, 12.4], ['kH5', 68.2, 13.8], ['kOrd', 62.4, 15.6], ['kCase', 58.6, 19.4], ['kCase', 66, 19.2], ['kPlate', 70.6, 18.8], ['kH2', 61.4, 23.2], ['kPress', 66.8, 23]]) put(p, x, y);
  // the carriages that never left: arms for anybody, and one table for everybody
  for (const [p, x, y] of [['kC0', 65.4, 29.8], ['kC1', 77.4, 23.6], ['kC2', 63.6, 40], ['kUp', 72.4, 26.2], ['kTable', 75.6, 30.8], ['kPot', 82, 30.4], ['kH8', 83, 26.4], ['kH1', 79.4, 37.4], ['kTube', 74, 37.4], ['kLine', 78.4, 34], ['kLine', 70, 34.4]]) put(p, x, y);
  // the warm wall, and those who sleep in it
  put('kWarm', 21.6, 45); for (const [p, x, y] of [['kH0', 11.2, 42.8], ['kPot', 17.4, 50], ['kTube', 27.8, 53.6], ['kH11', 13.2, 53.8], ['kTube', 21, 54.4], ['kLine', 24, 50.4], ['kH9', 30.6, 47.6], ['kCoal', 11, 49.4]]) put(p, x, y);
  // the slag
  for (const [p, x, y] of [['kSlag', 38.6, 52], ['kSlag', 46, 54.6], ['kSlag2', 51.6, 51], ['kSlag2', 33.4, 54.6], ['kCart', 43.2, 48.6], ['kCart', 53.6, 55], ['kChim', 56.4, 49.6], ['kSlag2', 39.4, 56.6], ['kH7', 36, 48.4]]) put(p, x, y);
  // the short tunnel where they try them
  for (const [p, x, y] of [['kBags', 70, 51.6], ['kTarg', 80.4, 50.4], ['kTarg', 82, 52.6], ['kH10', 62.6, 47.2], ['kH4', 67, 46.4], ['kCase', 64, 53.4], ['kTube', 69.6, 55.4], ['kPlate', 60.4, 54]]) put(p, x, y);
  m.put('lathe', 46.4, 42.2, { id: 'lathe' }).put('front11', 53.4, 17.8, { id: 'frontboard' }); [[34.6, 52.8], [49, 56], [42.4, 57], [32.2, 50.6]].forEach(([x, y], i) => m.put('scrap', x, y, { id: 's' + (i + 1) }));
  m.npc('bronya', 46.4, 36, { dir: 0 }).npc('ignat', 23.6, 16.8, { dir: 0 }).npc('zhanna', 66.4, 30.7, { dir: 0 }).npc('rust1', 34, 34.6, { dir: 0 }).npc('rust2', 50.4, 35, { dir: 1 }).npc('rust3', 9.6, 34, { dir: 3 }).npc('lyova', 57.4, 20.4).npc('inna', 54.6, 19, { dir: 0 });
  for (const [x, y] of [[31, 25.4], [58, 25], [38, 21.4], [16, 41], [50, 47]]) put('kPipe', x, y);
  for (const [x, y] of [[6, 29.6], [12.6, 27.4], [18.6, 27.4], [22, 30], [36, 50], [44, 56], [23, 24.4], [34, 24.6], [50, 24.6], [57, 31.4], [30, 44.8], [60, 34.4], [15.4, 47.6], [48.8, 48.4], [60.6, 50.6], [74.6, 47.6], [54.6, 18]]) put('lantern', x, y); put('redlamp', 3.6, 27.8); put('redlamp', 3.4, 43.6);
  // where people stand, so that nothing is built on top of them
  const stand = [...FOLK, ...HANDS].flatMap(q => (Array.isArray(q[2]?.[0]) ? along(q[2]) : [q[2] || q])).map(([x, y]) => ({ x: x * T, y: y * T })).concat(m.npcs);
  // Every gap gets built on, except where people have to walk.
  const lanes = [[[1, 31], [30, 31]], [[14, 24], [17, 17], [30, 15.4], [41, 14.6], [54, 16], [64, 18], [76, 23], [78, 30]], [[56, 32], [66, 33], [80, 33]], [[38, 25], [38.6, 16]], [[14, 34], [16.4, 46], [18, 49], [28, 50], [38, 50]], [[48, 41], [47, 50], [44, 52]], [[56, 52], [66, 50.4], [84, 50]], [[66, 50], [71, 42], [73, 35]], [[1, 45.4], [14, 46]], [[28, 40], [27, 45], [28, 50]], [[56, 20], [57, 32]], [[30, 34], [40, 40], [54, 36], [48, 30]], [[14, 24], [16, 30]], [[14, 18], [24, 19]]];
  const lane = (x, y, g) => lanes.some(l => l.some((a, i) => { if (!i) return 0; const [c, d] = l[i - 1], q = Math.max(0, Math.min(1, ((x - c) * (a[0] - c) + (y - d) * (a[1] - d)) / ((a[0] - c) ** 2 + (a[1] - d) ** 2))); return Math.hypot(x - c - q * (a[0] - c), (y - d - q * (a[1] - d)) * 1.2) < g; }));
  const KEEP = [[33, 32, 51, 37.4], [26, 28, 35, 31], [50, 28, 57, 31.4], [26, 38, 31.4, 40.4], [53, 38, 58, 40.6], [0, 28, 28, 33.4], [14, 44, 29, 47.6], [34, 44, 50, 56], [11, 24, 20.6, 28.6], [58, 14, 66.4, 18.8], [72, 45, 86, 54], [70, 27, 83, 33.4], [58, 28, 72, 31.6], [71, 22, 81, 25.4], [59, 11, 66, 14]];
  const room = (x, y, w, h) => { if (KEEP.some(([a, c, d, e]) => x + w / 2 > a && x - w / 2 < d && y > c && y - h < e)) return 0; for (let j = y - h; j <= y + 0.1; j += 0.5) for (let i = x - w / 2; i <= x + w / 2; i += 0.5) if (m.wall[(j | 0) * m.w + (i | 0)] || lane(i, j, 0.95)) return 0; return !m.props.some(p => { const q = PROPS[p.p]?.solid; return q && x + w / 2 > (p.x + q[0]) / T && x - w / 2 < (p.x + q[0] + q[2]) / T && y > (p.y + q[1]) / T && y - h < p.y / T; }) && !stand.some(p => Math.abs(p.x / T - x) < w / 2 + 0.3 && y - p.y / T > -0.2 && y - p.y / T < h + 1.6); };
  const used = {}; const fill = (n, list, tall, most) => { for (let i = 0; i < n; i++) { const x = 4 + h2(i, 31, tall) * 80, y = 8 + h2(i, 32, tall) * 51, k = list[h2(i, 33) * list.length | 0], q = PROPS[k].solid; if ((used[k] || 0) >= most || m.props.some(p => p.p === k && Math.hypot(p.x / T - x, p.y / T - y) < (tall === 1 ? 5 : 9))) continue; if (x > 30 && x < 54 && y > 27 && y < 43 && tall === 1) continue; if (room(x, y, q[2] / T + 0.1, tall === 1 ? 2.1 : q[3] / T)) { m.put(k, x, y); used[k] = (used[k] || 0) + 1; } } };
  fill(3000, ['kH1', 'kH2', 'kH9', 'kH7', 'kH11', 'kH3', 'kH8', 'kH6', 'kH10', 'kH5', 'kTube'], 1, 5); fill(6000, ['kShelf', 'kWood', 'kDrum', 'kWheel', 'kRail', 'kMend', 'kStv', 'kSit', 'kPlate', 'kCoal', 'kCart', 'kShelf', 'kStv', 'kSit', 'kMend'], 2, 7); fill(500, ['kCase', 'kAnv', 'kQuen', 'kGrind'], 3, 1);
  let n = 0; for (let i = 0; i < 20000 && n < 260; i++) { const x = 4 + h2(i, 1) * 80, y = 9 + h2(i, 2) * 50, k = (y | 0) * m.w + (x | 0); if (m.wall[k] || m.wall[k - 1] || m.wall[k + 1] || m.wall[k - m.w] || (x < 27 && y > 29.6 && y < 32.6)) continue; const s = p => PROPS[p.p]?.solid, hit = m.props.some(p => { const q = s(p); return q ? x * T > p.x + q[0] - 9 && x * T < p.x + q[0] + q[2] + 9 && y * T > p.y + q[1] - 6 && y * T < p.y + 15 : Math.hypot(p.x / T - x, p.y / T - y) < 1; }) || stand.some(p => Math.hypot(p.x / T - x, p.y / T - y) < 1), near = m.props.some(p => { const q = s(p); return q && x * T > p.x + q[0] - 26 && x * T < p.x + q[0] + q[2] + 26 && y * T > p.y + q[1] - 22 && y * T < p.y + 28; }); if (hit || !near) continue; m.put('hb' + (h2(i, 7) * BITS.length | 0), x, y); n++; }
  for (const [x, y, r] of [[42, 36, 60], [30, 30, 34], [54, 31, 34], [28, 40, 30], [55, 41, 30], [18, 18, 40], [42, 52, 60], [22, 48, 44], [64, 18, 36], [70, 34, 34], [42, 14, 40]]) m.dec(stain(x * T, y * T, r, B[0], 0.5, x)); for (let i = 0; i < 46; i++) m.dec(stain((6 + h2(i, 51) * 76) * T, (10 + h2(i, 52) * 48) * T, 16 + h2(i, 53) * 30, [B[0], '#0d0b0a'][i & 1], 0.42, i)); m.dec(scrawl(58.6 * T, 26 * T, 'NO FLAGS IN HERE', S[6]), scrawl(75.4 * T, 47 * T, 'LOW AND LEFT', S[6]), sign(1.4, 28 * T, 'KUZNECHNAYA', S[2]));
  m.exit(0, 28, 1.2, 6, 'rustrun', 'east', 'the tunnel'); if (back) m.exit(0, 44, 1.2, 3, 'rustrun', 'south', 'the back door'); return m;
}
