// How home fills up. The first cabins stand along the north track, the next ones on top of them, and lodgers sleep wherever a person fits.
import { T, hash2 } from './util.js';
import { FOLK } from './data/residents.js';
import { BITN, JOBART, boards, edge, rug } from './art/homestead.js';

const h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c);
export const SLOTS = [[31.2, 17.9], [38, 17.9], [41.9, 17.9], [50.2, 17.9], [54, 17.9], [57.4, 21.8], [57.4, 26], ...[[31.2, 17.9], [38, 17.9], [41.9, 17.9], [50.2, 17.9], [54, 17.9]].map(q => [...q, 1])];
export const stage = s => { const n = s.h.folk.length; return (s.h.grown = Math.max(s.h.grown || 1, n < 3 ? 1 : n < 8 ? 2 : 3)); };
export const art = f => JOBART[f.id] || FOLK[f.id].job;
const things = s => s.maps.home?.placed || [];
export function lodge(s) { // who has which place. A place where you have put something yourself is left alone
  const l = s.h.folk, busy = i => l.some(f => f.slot === i), mine = i => i < 7 && things(s).some(m => Math.abs(m.x / T - SLOTS[i][0]) < 3 && m.y / T > SLOTS[i][1] - 2.2 && m.y / T < SLOTS[i][1] + 1);
  for (const f of l) if (f.slot == null || f.slot < 0) { const g = ['guard', 'guard2'].includes(art(f)), order = g ? [5, 6, 0, 1, 2, 3, 4, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 5, 6]; f.slot = order.find(i => !busy(i) && !mine(i) && (i < 7 || busy(i - 7))) ?? -1; }
}
const oval = (x, y, a, b, c, d) => ((x - a) / c) ** 2 + ((y - b) / d) ** 2 < 1.15;
const soil = (x, y) => oval(x, y, 23.5, 7.5, 8, 3.2) || oval(x, y, 8, 26.5, 6, 5) || oval(x, y, 7.5, 19, 5.6, 2.8) || (y > 27.8 && y < 33.2 && x > 14 && x < 36.4); // never on ground that can be dug
// Ways through that must stay open
const WAYS = [[22, 10.5, 2], [22, 13, 2], [34.5, 11, 2], [34.5, 14, 2], [46, 10.5, 2.2], [46, 13, 2], [45.5, 32, 2], [45.5, 37.5, 2.6], [23.5, 34, 2], [23.5, 38, 2.6], [14, 20, 1.6], [14, 24, 2], [14, 28, 1.6], [7.5, 11, 2.4], [7.5, 15, 2], [54, 41.6, 2], [55, 8, 2], [19.4, 19.1, 1.8], [22.2, 19.5, 2], [58.8, 29.4, 2]];
export function settle(m, s) {
  lodge(s); const lv = stage(s), f = s.flags, D = m.dec.bind(m), own = things(s), beds = Object.keys(s.maps.home?.soil || {}).map(k => k.split(',').map(Number)), at = i => s.h.folk.find(q => q.slot === i);
  const drop = (x, y, r) => { m.props = m.props.filter(p => p.id || Math.hypot(p.x - x * T, p.y - y * T) >= r * T); };
  if (at(5)) drop(56, 21.6, 1); if (at(6)) drop(57, 25.4, 1); if (lv > 1) { if (f.west) { drop(4, 17.6, 0.6); drop(7, 17.6, 0.6); } } if (lv > 2) for (const x of [40, 43, 50, ...(f.dorm ? [19.8, 27.4, 30, 32.4] : [])]) drop(x, 39.4, 0.6);
  // anything that is only there to be looked at gives way to what is yours, to beds of soil and to the ways through
  const box = (p, x, y) => { const d = SIZE[p] ?? SIZE[p.slice(0, 2)] ?? [8, 6]; return [x - d[0] / T, y - d[1] / T, x + d[0] / T, y]; }, taken = [], put = (p, x, y, o = {}) => {
    const q = box(p, x, y), hit = (a, b, k) => a > q[0] - k && a < q[2] + k && b > q[1] - 0.1 && b < q[3] + 1.1; if (own.some(n => hit(n.x / T, n.y / T, 0.9)) || beds.some(([a, b]) => hit(a + 0.5, b + 0.5, 0.4)) || taken.some(b => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] + 0.5 && q[3] > b[1] - 0.5)) return false; taken.push(q); m.put(p, x, y, o); return true; };
  D(boards(19 * T, 18.6 * T, 40 * T, 15, 1), boards(21.2 * T, 10 * T, 26, 8 * T - 4), boards(45.2 * T, 10 * T, 26, 8 * T));
  if (lv > 1) { D(edge(15 * T - 2, 28 * T + 4, 33 * T, 33 * T - 2), rug(30.4 * T, 22.2 * T, 116, 52, ['#4a2a26', '#5e3a30', '#7d6a4a']), rug(43.4 * T, 22.4 * T, 84, 38, ['#33383a', '#454a48', '#6e6250']), boards(33.4 * T, 9.6 * T, 32, 130), boards(45 * T, 28 * T, 26, 9 * T)); if (f.west) D(edge(3 * T, 22 * T, 13.4 * T, 31.4 * T)); }
  // cabins
  SLOTS.forEach(([x, y, up], i) => { const r = at(i); if (r) { m.put(`hc_${art(r)}${up ? 1 : 0}${r.cab || 1}`, x, y + (up ? 0.02 : 0), { id: 'cab' + i, cab: r.id, tall: up ? 0 : 60 }).put('hlit', x, y - (up ? 5.1 : 1.6)); if (up) m.put('hladder', x + 1.75, y + 0.05, { cab: r.id, tall: 60 }); } else if (!up && i < 5 && at(i + 7)) m.put('hshut', x, y); });
  if (lv > 1) m.put('hroof', 23.4, 18.12); if (lv > 1) put('hwatch', 61, 28.9);
  // holes to sleep in
  for (const [p, x, y, v, need] of [['hdrain', 16.6, 17.7, 1], ['hcofE', 53, 38.75, 1], ['hcofD', 48, 26.9, 2], ['hcofE', 30, 20.5, 2], ['hcofA', 11.3, 16.6, 1, 'west'], ['hcofB', 3.9, 16.6, 2, 'west'], ['hdrain2', 3.8, 31.7, 9, 'west'], ['hcofF', 28.6, 38.9, 2, 'dorm'], ['hcofD', 32.2, 38.9, 2, 'dorm'], ['hcofD', 19.4, 38.8, 2, 'dorm'], ['hcofA', 40.7, 38.9, 3], ['hcofD', 50, 38.8, 3], ['hcofD', 18, 26.9, 3], ['hcofE', 54, 20.5, 9], ['hcofE', 11.9, 10.6, 3, 'common'], ['hcofE', 53.2, 10.6, 3], ['hcofE', 38.2, 10.5, 2]]) if (lv >= v && (!need || (f[need] && (need !== 'common' || f.west)))) { if (p === 'hcofF') for (const X of [27.4, 30, 32.4]) drop(X, 39.4, 0.6); if (p === 'hcofD' && y === 38.8) drop(x < 30 ? 19.8 : 50, 39.4, 0.6); if (p === 'hcofA' && y > 30) for (const X of [40, 43]) drop(X, 39.4, 0.6); put(p === 'hcofD' ? ['hcofD', 'hcofG', 'hcofH', 'hcofK'][(x * 3 + y | 0) % 4] : p === 'hcofE' ? ['hcofE', 'hcofI', 'hcofJ'][(x | 0) % 3] : p, x, y); }
  // pillars, halls and rooms
  for (const [p, x, y, v, need] of [['hpilC', 24, 26.8, 1], ['hpilB', 24, 20.45, 3], ['hpilA', 36, 26.8, 2], ['hpilA', 54, 26.8, 2], ['hpilB', 42, 26.8, 2], ['hpilC', 30, 26.8, 3], ['htools', 18, 5.2, 1], ['hpipes', 44.4, 5.8, 1], ['hgrow', 27.6, 5.05, 2], ['hgrow', 22.4, 5.05, 2], ['hfuse', 38.6, 5.5, 2], ['cBoil', 41.4, 5.4, 3], ['hpipes', 60.6, 5.8, 2, 'cistern'], ['hscreen', 48.2, 41, 2], ['hsofa', 40.4, 43.5, 2], ['hscreen', 24.6, 43.4, 2, 'dorm'], ['hscreen', 59.4, 40.4, 2, 'sick'], ['hdrip', 61.8, 39.6, 1, 'sick'], ['hdrip', 57, 39.6, 1, 'sick'], ['hpiano', 4.8, 6, 1, 'common'], ['hsofa', 4.9, 10.7, 2, 'common']]) if (lv >= v && (!need || (f[need] && (need !== 'common' || f.west)))) put(p, x, y);
  // small things along the walls
  const AREA = [[15, 5.6, 31.6, 10.6], [37.4, 5.6, 54.6, 10.6], [14.6, 19, 59.4, 27.6], [38.4, 39, 53.6, 43.6], ...(f.dorm ? [[18.4, 39, 33.6, 43.6]] : []), ...(f.west ? [[2.6, 17, 13.6, 31.4]] : []), ...(f.cistern ? [[57.4, 6, 64.6, 10.6]] : []), ...(f.common && f.west ? [[3.4, 5.6, 12.6, 10.6]] : []), ...(f.sick ? [[56.4, 39.4, 63.6, 43.6]] : [])], got = [], most = AREA.length * [0, 5, 9, 13][lv];
  for (let i = 0; i < 6000 && got.length < most; i++) { const a = AREA[i % AREA.length], side = h2(i, 1) * 4 | 0, j = i % 27 * 3 + (i / 27 / AREA.length % 9 | 0) * 81, near = (h2(i, 5) - 0.5) * 2.6, pil = AREA[i % AREA.length][0] === 14.6; // in heaps: each corner gets a few
    let x = side === 0 ? a[0] + 0.3 : side === 1 ? a[2] - 0.3 : a[0] + h2(j, 2) * (a[2] - a[0]) + near, y = side === 2 ? a[1] + 0.35 : side === 3 ? a[3] : a[1] + h2(j, 2) * (a[3] - a[1]) + near; if (pil) { x = 18 + 6 * (h2(j, 6) * 7 | 0) + near * 0.8; y = (h2(j, 7) < 0.4 ? 20.5 : 26.9) + h2(i, 8) * 0.4; } if (x < a[0] || x > a[2] || y < a[1] || y > a[3] + 0.01) continue; if (soil(x, y) || got.some(q => Math.hypot(q[0] - x, q[1] - y) < 0.85) || WAYS.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2]) || m.props.some(p => Math.abs(p.x / T - x) < (p.p === 'column' ? 0.9 : 1.6) && p.y / T - y < 0.9 && p.y / T - y > -1.3 && !p.p.startsWith('hb') && !p.p.startsWith('hl')) || SLOTS.slice(5, 7).some(q => Math.abs(q[0] - x) < 2.8 && Math.abs(q[1] - y) < 2.6)) continue; if (put('hb' + (h2(i, 7) * BITN | 0), x, y)) got.push([x, y]); }
  // washing and lamps overhead
  [[27, 22.6, 'hl0', 1], [39, 25.2, 'hl1', 1], [51, 22.8, 'hl0', 2], [21, 25, 'hl3', 2], [45, 27.2, 'hl2', 2], [33.4, 27.4, 'hl2', 2], [22, 31, 'hl0', 3], [48, 8.6, 'hl0', 3], [25, 9, 'hl1', 3], [8, 25, 'hl2', 2, 'west'], [44.6, 41.8, 'hl3', 2], [26, 41.8, 'hl3', 2, 'dorm'], [8, 9.6, 'hl0', 2, 'common']].forEach(([x, y, k, v, need]) => { if (lv >= v && (!need || (f[need] && (need !== 'common' || f.west)))) m.put(k, x, y); });
  return m;
}
// half width and depth of what stands on the floor
const SIZE = { hb: [7, 5], hcofA: [39, 11], hcofB: [39, 11], hcofC: [56, 11], hcofF: [39, 11], hcofD: [22, 11], hcofE: [22, 11], hcofG: [22, 11], hcofH: [22, 11], hcofK: [22, 11], hcofI: [22, 11], hcofJ: [22, 11], hdrain: [42, 14], hdrain2: [42, 14], hwatch: [30, 8], hpilA: [16, 8], hpilB: [18, 8], hpilC: [20, 10], htools: [24, 8], hpipes: [46, 8], hgrow: [30, 12], hfuse: [19, 8], cBoil: [18, 12], hscreen: [14, 5], hsofa: [22, 10], hdrip: [4, 3], hpiano: [24, 10] };
