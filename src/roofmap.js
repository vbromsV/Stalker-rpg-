// The way over the roofs: six roofs, and the gaps between them.
import { T, NOISE, clamp, nz, rng } from './util.js';
import { M } from './art/bake.js';
import { INK } from './palette.js';
import { LEAF } from './art/town.js';
import { SKIN } from './art/ruins.js';
import { WD } from './art/capital.js';
import { ROOFS, SPANS, WEATHER } from './data/surface.js';
import { Map0 } from './maps.js';

export const roofAt = (x, y) => ROOFS.find(r => x > r.s[0] * T && x < (r.s[0] + r.s[2]) * T && y > r.s[1] * T && y < (r.s[1] + r.s[3]) * T) || null;
const FIXED = [ // what stands up there and never moves
  ['ydove', 14, 34.6, 1], ['ywash', 9.4, 30], ['yshed', 16.4, 29.4, 1], ['bush1', 5.4, 28.4], ['birch', 11.6, 29], ['weeds1', 13, 32], ['barrel', 17.6, 35.6], ['ytarp', 9.6, 35.6], ['bush3', 17.8, 33],
  ['mast', 27, 9.4], ['yshed', 22.6, 9.6, 1], ['ybags', 26, 16.4, 1], ['bush2', 17.6, 12], ['weeds2', 23, 13], ['ytarp', 21.6, 16.6], ['heap', 27.4, 13], ['barrel', 29, 8],
  ['ytarp', 29.6, 33.4], ['yshed', 27.6, 27.2, 1], ['birch2', 36.4, 26.6], ['ybones', 34.6, 30.4], ['ywash', 32.6, 28], ['bush1', 26.4, 34.4], ['weeds1', 37.6, 31], ['mast', 31, 26], ['barrel', 38.8, 26],
  ['yforest', 47.6, 14.6], ['ytarp', 50, 9.6], ['slab', 43.6, 12.6], ['bush2', 39.4, 14.4], ['yshed', 45, 9.4, 1], ['weeds2', 51.6, 13],
  ['ydove', 57.6, 27, 1], ['ybags', 50, 32.4, 1], ['yforest', 54.6, 32.6], ['bush3', 48.4, 25.4], ['ytarp', 53.6, 27.4], ['birch', 60, 29.6], ['weeds1', 51.4, 29.6],
  ['yshed', 30, 50.6, 1], ['ywash', 36.4, 45.4], ['ytarp', 35, 50.6], ['bush1', 28.4, 44.6], ['yrock', 40, 45.6], ['weeds2', 33, 47.6], ['barrel', 41, 48.4],
];
const paint = x => {
  const r = rng(7), W = 66 * T, H = 58 * T; x.fillStyle = '#0c1012'; x.fillRect(0, 0, W, H); for (let i = 0; i < 2300; i++) { x.fillStyle = [LEAF[0], LEAF[1], '#13181a', '#171d1e'][(r() * 4) | 0]; x.fillRect(r() * W, r() * H, 6 + r() * 14, 3 + r() * 6); }
  const gaps = [[21, 1], [31, 1], [43, 1], [22, 0], [40.4, 0]]; x.fillStyle = '#1a1f21'; for (const [q, v] of gaps) v ? x.fillRect(q * T, 0, 2.4 * T, H) : x.fillRect(0, q * T, W, 1.8 * T); for (let i = 0; i < 44; i++) { const [q, v] = gaps[i % 5], a = v ? q * T + 6 + r() * 14 : r() * W, b = v ? r() * H : q * T + 4 + r() * 10, w = v ? 9 : 17, h = v ? 17 : 9; x.fillStyle = '#2b2a28'; x.fillRect(a, b, w, h); x.fillStyle = '#101416'; x.fillRect(a + 1, b + 3, w - 4, h - 6); }
  for (const { id, s: [X, Y, w, h, st, sd] } of ROOFS) {
    const px = X * T, py = Y * T, W0 = w * T, H0 = h * T, sk = SKIN[st]; for (let y = 0; y < 62; y++) for (let i = 0; i < W0; i++) { x.fillStyle = sk[clamp((2.6 - y / 24 + (nz(NOISE.mid, i + sd * 30, y * 2) - 0.5) * 1.4) | 0, 0, 4)]; x.fillRect(px + i, py + H0 + y, 1, 1); } for (let i = 6; i < W0 - 16; i += 24) for (const y of [9, 36]) { x.fillStyle = INK; x.fillRect(px + i, py + H0 + y, 13, 16); x.fillStyle = sk[y > 20 ? 1 : 3]; x.fillRect(px + i - 1, py + H0 + y + 16, 15, 2); }
    for (let y = 0; y < H0; y++) for (let i = 0; i < W0; i++) { const e = Math.min(i, y, W0 - 1 - i, H0 - 1 - y), n = nz(NOISE.mid, i + sd * 31, y + 50), b = nz(NOISE.big, i + sd * 53, y + sd * 29), f = nz(NOISE.fine, i * 2, y * 2); x.fillStyle = e < 4 ? sk[e < 1 ? 4 : 3] : e < 6 ? INK : b > 0.66 ? (n > 0.5 ? '#1d2f36' : '#182830') : b * 0.6 + n * 0.4 < 0.42 ? LEAF[1 + ((f * 4) | 0)] : ['#1c2122', '#25292a', '#2e3231', '#393c38', '#444640'][clamp(((n * 0.5 + b * 0.5) * 5 + (f - 0.5)) | 0, 0, 4)]; if ((i % 46 === 9 || y % 34 === 20) && e > 6) x.fillStyle = '#171b1c'; x.fillRect(px + i, py + y, 1, 1); }
    if (id === 'd') for (let a = 0; a < 9; a++) for (let b = 0; b < 5; b++) { const q = (a * 7 + b * 5) % 4, wx = px + 14 + a * 25, wy = py + 14 + b * 29; x.fillStyle = sk[4]; x.fillRect(wx - 1, wy - 1, 14, 16); x.fillStyle = INK; x.fillRect(wx, wy, 12, 14); if (q) { x.fillStyle = q === 1 ? '#223438' : WD[2]; x.fillRect(wx + 1, wy + 1, 10, 12); if (q > 1) { x.fillStyle = INK; for (let k = 0; k < 3; k++) x.fillRect(wx + 1, wy + 4 + k * 4, 10, 1); } } }
    for (let i = 0; i < 5; i++) { const a = px + 14 + r() * (W0 - 40), b = py + 12 + r() * (H0 - 34); x.fillStyle = 'rgba(6,8,10,.5)'; x.fillRect(a + 2, b + 4, 15, 13); x.fillStyle = sk[1]; x.fillRect(a, b, 13, 13); x.fillStyle = sk[3]; x.fillRect(a, b, 13, 8); x.fillStyle = INK; x.fillRect(a + 2, b + 2, 9, 5); }
  }
};
let fixed = null;
export function roofs(state) {
  const d = state?.surf || {}, wx = WEATHER[state?.out?.sky] || WEATHER.grey, m = new Map0('roofs', 66, 58, 91), r = rng((d.seed || 1) * 53 + 9); m.floor(0, 0, 66, 58, M.CONC);
  Object.assign(m, { name: 'The roofs', sub: wx.n + '. ' + 'The dogs are a long way down.', amb: [0.4, 0.43, 0.44], tone: 'city', slow: 0.55, air: 0.3, roof: 1, open: () => 1, leads: [], crows: [], rooms: [], signs: [], turf: {} }); m.dec(paint);
  fixed ||= FIXED; fixed.forEach(([p, x, y, loot], i) => m.put(p, x, y, { id: 'r' + i, ...(loot ? { loot: 'crate', deco: r() < 0.5 ? 1 : 0 } : p === 'ybones' ? { bare: 1 } : {}) }));
  for (const q of ROOFS) { m.put('ydown', ...q.down, { id: 'r_' + q.id, roof: q.id }); m.spawn['r_' + q.id] = [q.down[0], q.down[1] + 0.9]; } for (const s of SPANS) { const a = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]); m.put('yspan', s.a[0] - Math.cos(a) * 0.5, s.a[1] - Math.sin(a) * 0.5 - (Math.abs(Math.cos(a)) > 0.7 ? 0.7 : 0), { id: 's0' + s.id, span: s.id }); m.put('yspan', s.b[0] + Math.cos(a) * 0.5, s.b[1] + Math.sin(a) * 0.5 - (Math.abs(Math.cos(a)) > 0.7 ? 0.7 : 0.2), { id: 's1' + s.id, span: s.id }); }
  let n = 0; for (let i = 0; i < 300 && n < 7; i++) { const q = ROOFS[(r() * 6) | 0].s, x = q[0] + 1.6 + r() * (q[2] - 3.2), y = q[1] + 2 + r() * (q[3] - 3); if (m.props.some(o => Math.hypot(o.x / T - x, (o.y / T - y) * 1.3) < 3.4)) continue; m.put(['suitcase', 'armcrate', 'stalker2', 'suitcase'][n % 4], x, y, { id: 'd' + n, loot: ['suitcase', 'army', 'corpse', 'suitcase'][n % 4] }); n++; }
  return m;
}
