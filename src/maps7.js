// Monetny Dvor, the capital on the Amber Line. The halls are filled with houses; only the lanes between them are left.
// First part: Carriage Street, the Great Stairs and the Waiting Hall. The ways on are shut for now.
import { T, hash2, rng } from './util.js';
import { M } from './art/bake.js';
import { S, B, INK } from './palette.js';
import { canvas, text, textW } from './art/kit.js';
import { PROPS } from './art/props.js';
import { BITS, WD, big, dirt, front, line, roof } from './art/capital.js';
import { Map0 } from './maps.js';

const MW = 128, MH = 76, PX = MW * T, PY = MH * T, WALL = 46, h2 = (a, b, c = 5) => hash2(a | 0, b | 0, c);
const spline = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const t = k / 16, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([q(0), q(1)]); } } o.push(p[p.length - 1]); return o; };
const seg = (p, r) => ({ p: spline(p), r }), el = (x, y, a, b) => ({ x, y, a, b });
// H = how far the halls reach, WAY = the lanes, L = everything left open
const H = [el(66, 18, 27, 15), el(66, 18, 24, 15.6), seg([[66, 30], [66, 46]], 8.4), seg([[20, 55], [66, 56], [110, 55]], 14.5), seg([[34, 60], [60, 60.4], [98, 60]], 13), seg([[0, 66], [10, 62], [22, 55]], 5), seg([[108, 52], [118, 46], [128, 43]], 5), seg([[25, 50], [25, 44]], 6), seg([[98, 50], [98, 44]], 6)];
const STREET = [[0, 66.4], [10, 62.4], [18, 55.4], [30, 54.4], [46, 55], [60, 54], [66, 54], [80, 55], [96, 54], [108, 52.6], [118, 46.6], [128, 43.4]];
const WAY = { street: seg(STREET, 2.3), stairs: seg([[66, 23], [66, 53]], 2.1), west: seg([[57, 20], [51, 16.5], [46, 21], [47, 26], [54, 27.4], [60, 23]], 1.5), north: seg([[51, 17], [57, 12.6], [66, 11.6], [76, 12.8], [82, 17], [74, 20]], 1.5), east: seg([[82, 17], [87, 25], [79, 27.4], [72, 23]], 1.5) };
WAY.back = seg([[29, 56], [31.6, 61.6], [40, 65], [50, 65.6], [57, 62.4], [59.4, 57]], 1.5); WAY.back2 = seg([[78, 56], [80.4, 62], [87, 65.4], [95, 64.8], [101, 61], [103, 54.4]], 1.5); // behind the houses on the south side
const L = [...Object.values(WAY), el(66, 20, 9, 4.6), el(66, 54.6, 8, 3.4), el(34, 55, 5, 3), el(66, 34, 5.6, 2.5), seg([[25, 55], [25, 48.6]], 1.6), seg([[98, 54], [98, 48.4]], 1.6), seg([[47, 55], [47.4, 60.8]], 1.3)];
export const SHUT = { crush: [25, 47], mint: [98, 47], under: [47.4, 58.4] }; // what is not open yet
const mask = l => { const m = new Uint8Array(PX * PY), row = (x0, x1, y) => { y |= 0; if (y >= 0 && y < PY) m.fill(1, y * PX + Math.max(0, x0 | 0), y * PX + Math.max(0, Math.min(PX, x1 | 0))); }; for (const s of l) if (s.p) { const rr = s.r * T; for (let i = 1; i < s.p.length; i++) for (let k = 0; k < 4; k++) { const cx = (s.p[i - 1][0] + (s.p[i][0] - s.p[i - 1][0]) * k / 4) * T, cy = (s.p[i - 1][1] + (s.p[i][1] - s.p[i - 1][1]) * k / 4) * T; for (let j = -rr | 0; j <= rr; j++) { const d = Math.sqrt(rr * rr - j * j); row(cx - d, cx + d, cy + j); } } } else for (let j = -s.b * T | 0; j <= s.b * T; j++) { const d = s.a * T * Math.sqrt(Math.max(0, 1 - (j / (s.b * T)) ** 2)); row(s.x * T - d, s.x * T + d, s.y * T + j); } return m; };
// carriages and rooms with something to do in them: [prop, x, how far down to start looking for the wall]
const SET = [['towerP', 87, 54], ['upend', 33.4, 54], ['cBar', 57, 54], ['cHomA', 43, 54], ['cLib', 75.6, 54], ['cPapers', 59.6, 20], ['cPapers', 72.4, 20], ['gCrush', 25, 52], ['gMint', 98, 52]];

let made;
function plan() { // where every house stands, and where that leaves room to walk
  if (made) return made; big(PROPS); const hull = mask(H), lane = mask(L), r = rng(4711), fronts = []; for (let i = 0; i < lane.length; i++) lane[i] &= hull[i];
  const runs = x => { const o = []; let y0 = -1; for (let y = 0; y < PY; y++) { const i = y * PX + x, q = hull[i] && !lane[i]; if (q && y0 < 0) y0 = y; if (!q && y0 >= 0) { o.push([y0, y - 1, hull[i] === 1]); y0 = -1; } } return o; }, R_ = Array.from({ length: PX }, (_, x) => runs(x));
  const at = (x, y) => (R_[x] || []).find(q => q[2] && Math.abs(q[1] - y) < 18), used = [], add = (x, base, w, h, o) => fronts.push({ x, base, w, h, ...o });
  for (const [p, tx, ty] of SET) { const cx = tx * T | 0, d = PROPS[p].f()[0], hw = (d.width >> 1) - 3; let base = 1e9; for (let x = cx - hw; x < cx + hw; x++) { let y = ty * T | 0; if (!lane[y * PX + x]) continue; while (y > 0 && lane[y * PX + x]) y--; base = Math.min(base, y); } used.push([cx - hw, cx + hw, base]); add(cx, base, d.width, d.height, { p }); }
  const hit = (x, y) => used.find(u => x >= u[0] && x < u[1] && Math.abs(u[2] - y) < 46), done = [];
  for (let x = 2; x < PX - 14; x++) for (const q of R_[x]) { if (!q[2] || done.some(v => v[0] > x && Math.abs(v[1] - q[1]) < 22) || hit(x, q[1])) continue;
    const want = 26 + (r() * 38 | 0); let w = 1, b = q[1], dep = q[1] - q[0]; while (w < want) { const n = at(x + w, b); if (!n || Math.abs(n[1] - q[1]) > 15 || hit(x + w, n[1])) break; b = Math.min(b, n[1]); dep = Math.min(dep, n[1] - n[0]); w++; } done.push([x + Math.max(w, 5), q[1]]); if (w < 13) continue;
    add(x + (w >> 1), b, w, Math.max(26, Math.min(98, (dep + 14) * (0.55 + r() * 0.35) | 0))); }
  // behind every house there is another house, a little higher up
  for (const f of [...fronts]) { let y = f.base - (f.p ? f.h - 8 : f.h - 4), n = 0; const step = f.p && f.w > 100 ? 3 : 1; while (n++ < 5) { y -= 5 + (r() * 16 | 0); let any = 0, hh = 0; for (let k = 0; k < step; k++) { const w = (f.w / step) * (0.8 + r() * 0.34) | 0, x = f.x - f.w / 2 + (k + 0.5) * f.w / step + (r() * 10 - 5) | 0, i = (y | 0) * PX + x; if (y < 20 || !hull[i] || lane[i] || !hull[i - PX * 16]) continue; let up = 0; while (up < 90 && hull[i - PX * up] && !lane[i - PX * up]) up++; if (up < 12) continue; const h = 24 + (r() * 34 | 0); if (h > up + 6) continue; add(x, y | 0, w, h, { q: 1 }); hh = Math.max(hh, h); any = 1; } if (!any) break; y -= hh; } }
  // sheds on top of the roofs, everywhere there is room
  const box = (x, y, w, h) => fronts.some(f => Math.abs(f.x - x) < (f.w + w) / 2 - 7 && y > f.base - f.h - 6 && y - h < f.base - 4); for (let y = 40; y < PY - 6; y += 7) for (let x = 14 + (y * 13 % 23); x < PX - 14; x += 17) { const w = 24 + (r() * 36 | 0), h = 23 + (r() * r() * 46 | 0), ok = (a, b) => { const i = b * PX + a; return b > 0 && a > 0 && a < PX && hull[i] && !lane[i]; }; if (!ok(x, y) || !ok(x - w * 0.42 | 0, y) || !ok(x + w * 0.42 | 0, y) || !ok(x, y - h * 0.62 | 0) || !ok(x - w * 0.4 | 0, y - h * 0.6 | 0) || !ok(x + w * 0.4 | 0, y - h * 0.6 | 0) || r() < 0.12 || box(x, y, w, h)) continue; add(x, y, w, h, { q: 1 }); }
  fronts.sort((a, b) => a.base - b.base); const walk = lane.slice();
  fronts.forEach((f, i) => { // draw it, and take away the ground it hides
    if (f.p) { const d = PROPS[f.p]; f.cv = d.f()[0]; f.gl = d.glows || []; f.light = d.light; } else { const o = front(f.w, f.h, i + 3, f.q); f.cv = o.cv; f.gl = o.gl; if (h2(i, 4) > (f.q ? 0.8 : 0.45) && f.gl.length) f.light = [0, -10, 52, ['#e08a3a', '#efb85a'][i & 1], 0.5]; }
    const w = f.cv.width, h = f.cv.height, X0 = f.x - (w >> 1), Y0 = f.base + 1 - h, d = f.cv.getContext('2d').getImageData(0, 0, w, h).data; for (let y = f.p ? 0 : 20; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { const a = X0 + x, b = Y0 + y; if (a >= 0 && a < PX && b >= 0 && b < PY) walk[b * PX + a] = 0; } });
  for (let y = SHUT.under[1] * T | 0; y < 62.4 * T; y++) walk.fill(0, y * PX + 44 * T, y * PX + 51 * T);
  // small things that pile up along the walls, wherever there is still room to get past
  const clut = [], room = (x, y, dx, dy) => { let n = 0; while (n < 60 && walk[(y + dy * n) * PX + x + dx * n]) n++; return n; };
  for (let i = 0; i < 9000 && clut.length < 330; i++) { const x = 8 + r() * (PX - 16) | 0, y = 24 + r() * (PY - 40) | 0, k = y * PX + x; if (!walk[k]) continue; const up = !walk[k - PX * 9], lf = !walk[k - 9], rt = !walk[k + 9], dn = !walk[k + PX * 5]; if (!(up || lf || rt || dn) || (y > 47 * T && y < 52 * T && (x < 27 * T || x > 96 * T)) || (Math.abs(x - 66 * T) < 40 && y > 25 * T && y < 52 * T && Math.abs(y - 34 * T) > 34) || (x < 9 * T && y > 58 * T)) continue;
    const cv = BITS[h2(i, 3) * BITS.length | 0](), w = cv.width, h = cv.height; if ((dn || !up && (lf || rt)) && room(x, y - h, 0, -1) < 27 && dn) continue; if (up && room(x, y + 3, 0, 1) < 27 && !(lf || rt)) continue; if ((lf || rt) && !dn && !up && room(x + (lf ? w >> 1 : -(w >> 1)), y, lf ? 1 : -1, 0) < 27) continue; if (clut.some(c => Math.abs(c.x - x) < 13 && Math.abs(c.y - y) < 9)) continue;
    clut.push({ x, y, cv }); for (let b = y - h + 4; b <= y; b++) walk.fill(0, b * PX + x - (w >> 1) + 1, b * PX + x + (w >> 1) - 1); }
  clut.sort((a, b) => a.y - b.y);
  // only what can be reached from the gate counts as ground
  const fit = i => walk[i] && walk[i - 4] && walk[i + 4] && walk[i - PX * 4] && walk[i - PX * 4 - 4] && walk[i - PX * 4 + 4], go = new Uint8Array(PX * PY), q = [62 * T * PX + 10 * T]; go[q[0]] = 1; while (q.length) { const i = q.pop(), x = i % PX; for (const k of [x > 5 ? i - 1 : i, x < PX - 6 ? i + 1 : i, i - PX, i + PX]) if (k > PX * 5 && k < go.length - PX && !go[k] && fit(k)) { go[k] = 1; q.push(k); } }
  return made = { hull, lane, walk, go, fronts, clut };
}
export function near(x, y, gap = 0) { // the closest place somebody can stand. In tiles
  const { go } = plan(), X = Math.round(x * T), Y = Math.round(y * T), ok = (a, b) => a > 3 && b > 3 && a < PX - 3 && b < PY - 3 && go[b * PX + a] && (!gap || (go[b * PX + a - gap] && go[b * PX + a + gap])); if (ok(X, Y)) return [x, y]; for (let r = 2; r < 160; r += 2) for (let a = 0; a < 6.28; a += 0.3) { const u = Math.round(X + Math.cos(a) * r), v = Math.round(Y + Math.sin(a) * r); if (ok(u, v)) return [u / T, v / T]; } return null;
}
export function stroll(k, a, b) { const p = WAY[k].p, i = p.length - 1 | 0, o = []; for (let n = 0; n <= 12; n++) o.push(near(...p[Math.round(i * (a + (b - a) * n / 12))])); return o; } // a walk along one of the lanes, from a to b (0 to 1)

const rails = pts => x => { const P = spline(pts).map(q => [q[0] * T, q[1] * T]), l = []; let acc = 0, last = -9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.hypot(c - a, d - b), ux = (c - a) / n, uy = (d - b) / n; for (let k = 0; k < n; k += 0.5) l.push([a + ux * k, b + uy * k, ux, uy, acc + k]); acc += n; }
  const dot = (a, b, c, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); }; for (const [a, b, ux, uy, s] of l) if (s - last > 8) { last = s; if (h2(s, 3) < 0.07) continue; for (let k = -10; k <= 10; k++) dot(a - uy * k, b + ux * k + 1, INK, 3, 3); for (let k = -10; k <= 10; k++) dot(a - uy * k, b + ux * k, h2(s, k) > 0.7 ? B[2] : B[3], 3, 2); } for (const o of [-6, 6]) for (const [a, b, ux, uy] of l) dot(a - uy * o, b + ux * o + 1, INK, 2, 2); for (const o of [-6, 6]) for (const [a, b, ux, uy, s] of l) dot(a - uy * o, b + ux * o, h2(s / 9, o) > 0.6 ? S[4] : S[5], 2, 1); };
function paint(x) { // walls, roofs and the lanes themselves
  const { hull, lane } = plan(), im = x.getImageData(0, 0, PX, PY), by = im.data, d = new Uint32Array(by.buffer); for (let i = 0; i < by.length; i += 4) { const l = by[i] * 0.34 + by[i + 1] * 0.5 + by[i + 2] * 0.16; by[i] = by[i] * 0.42 + l * 0.58; by[i + 1] = by[i + 1] * 0.42 + l * 0.56; by[i + 2] = by[i + 2] * 0.42 + l * 0.52; }
  const [, rx] = canvas(PX, PY), r = rng(99); for (let y = 0; y < PY;) { const hh = 22 + (r() * 22 | 0); for (let a = -(r() * 30 | 0); a < PX;) { const w = 20 + (r() * 38 | 0); roof(rx, a, y, w, hh, r); a += w; } y += hh; } const q = new Uint32Array(rx.getImageData(0, 0, PX, PY).data.buffer);
  const dim = (c, f) => ((255 << 24) | (((c >> 16 & 255) * f) << 16) | (((c >> 8 & 255) * f) << 8) | ((c & 255) * f)) >>> 0, tile = (X, v) => { const a = X % 72, arch = Math.abs(a - 36) < 25 && v > 12 + (Math.abs(a - 36) ** 2) / 34, c = arch ? [52, 58, 70] : a < 6 || a > 66 ? [132, 124, 104] : [106, 101, 88]; let f = (X % 7 === 0 || v % 6 === 0 ? 0.72 : 1) * (0.55 + v / WALL * 0.4) * (0.85 + h2(X / 7, v / 6) * 0.25); if (h2(X / 7, v / 6, 9) < 0.07) f *= 0.4; return ((255 << 24) | (c[2] * f << 16) | (c[1] * f << 8) | c[0] * f) >>> 0; };
  for (let X = 0; X < PX; X++) { let top = -1; for (let y = 0; y < PY; y++) { const i = y * PX + X; if (!hull[i]) { top = -1; const nearby = (y + 3 < PY && hull[i + PX * 3]) || hull[i - PX * 3] || hull[i + 3] || hull[i - 3]; d[i] = nearby ? 0xff3a322c : h2(X >> 1, y >> 1) > 0.93 ? 0xff16110f : 0xff110c0a; continue; } if (top < 0) top = y; const v = y - top; if (!lane[i]) d[i] = v < WALL && y > 6 ? tile(X, v) : dim(q[i], 0.62); else { if (!lane[i - PX * 3] || !lane[i - 3] || !lane[i + 3]) d[i] = dim(d[i], 0.42); else if (!lane[i - PX * 8] || !lane[i - 7] || !lane[i + 7]) d[i] = dim(d[i], 0.7); if (i + PX < d.length && !lane[i + PX]) d[i] = h2(X / 5, y) > 0.35 ? 0xff2f3a44 : 0xff141b27; } } }
  x.putImageData(im, 0, 0);
}
function stairs(x) {
  for (let y = 27.6 * T; y < 47 * T; y += 5) { if (y > 31.6 * T && y < 36.4 * T) continue; x.fillStyle = S[4]; x.fillRect(64 * T, y, 4 * T, 2); x.fillStyle = INK; x.fillRect(64 * T, y + 3, 4 * T, 1); }
  const X = 46 * T, W = 2.7 * T; for (let y = 57.4 * T, n = 0; y < 62 * T; y += 6, n++) { x.fillStyle = `rgba(4,5,8,${Math.min(0.94, 0.2 + n * 0.12)})`; x.fillRect(X, y, W, 6); x.fillStyle = n < 5 ? S[3] : INK; x.fillRect(X, y, W, 1); } // down to the Underside
  x.fillStyle = S[5]; for (let i = 0; i < W; i += 3) x.fillRect(X + i, 58 * T - 8 + Math.sin(i / W * 3.14) * 4, 2, 1); x.fillStyle = S[4]; for (const a of [X - 1, X + W - 1]) x.fillRect(a, 58 * T - 11, 2, 12); const s = 'NO WAY DOWN', w = textW(s) + 4; x.fillStyle = INK; x.fillRect(X + W / 2 - w / 2 - 1 | 0, 58 * T - 5, w + 2, 11); x.fillStyle = WD[2]; x.fillRect(X + W / 2 - w / 2 | 0, 58 * T - 4, w, 9); text(x, s, X + W / 2 - w / 2 + 2 | 0, 58 * T - 2, '#b5ab92');
}
function houses(x, map, out) {
  const { hull, lane, walk, fronts, clut } = plan(); for (const f of fronts) x.drawImage(f.cv, f.x - (f.cv.width >> 1), f.base + 1 - f.cv.height); for (const c of clut) { x.fillStyle = 'rgba(6,7,11,.4)'; x.fillRect(c.x - (c.cv.width >> 1), c.y - 1, c.cv.width, 2); x.drawImage(c.cv, c.x - (c.cv.width >> 1), c.y - c.cv.height); }
  for (let i = 0; i < walk.length; i++) out.solid[i] = !hull[i] ? 1 : walk[i] ? 0 : 2; void lane;
}

export function capital(s) {
  const { fronts, go, lane } = plan(), m = new Map0('capital', MW, MH, 78);
  Object.assign(m, { name: 'Monetny Dvor', sub: 'Amber Line. The capital, as they call it themselves.', safe: 1, amb: [0.29, 0.262, 0.25], tone: 'quay', spawn: { west: near(6.4, 63.6), room: near(37, 54.6), hall: near(66, 24), stairs: near(66, 51.6) } });
  for (let y = 1; y < MH - 1; y++) for (let x = 0; x < MW; x++) { let n = 0; for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13], [8, 8]]) n += lane[(y * T + b) * PX + x * T + a]; if (n) m.floor(x, y, 1, 1, x < 14 || x > 110 ? M.GRAV : M.MARB); }
  m.open = x => x < 2 || x > MW - 3; m.exits.push({ x: 0, y: 58 * T, w: 1.4 * T, h: 14 * T, ask: 'wagon' }, { x: 125.6 * T, y: 36 * T, w: 3 * T, h: 14 * T, ask: 'north' });
  m.dec(rails([[0, 66.4], [10, 62.4], [18, 55.4], [30, 54.4], [44, 55]]), rails([[96, 54], [108, 52.6], [118, 46.6], [128, 43.4]]), paint, stairs, houses);
  // the lights and the lit windows of the houses, which are part of the picture
  fronts.forEach((f, i) => { const id = 'cl' + i, W = f.cv.width >> 1, HH = f.cv.height; if (!f.gl.length && !f.light) return; PROPS[id] ||= { f: PROPS.capuse.f, light: f.light, glows: f.gl.map(g => [g[0] - W, g[1] - HH + 1, g[2], g[3], g[4]]) }; m.put(id, f.x / T, (f.base + 1) / T, { id }); });
  const gate = fronts.find(f => f.p === 'gCrush'), mint = fronts.find(f => f.p === 'gMint');
  m.put('capuse', gate.x / T, (gate.base + 2) / T, { id: 'crush', shut: 'crush', tall: 44 }).put('capuse', mint.x / T, (mint.base + 2) / T, { id: 'mint', shut: 'mint', tall: 44 }).put('capuse', 47.3, 57.8, { id: 'under', shut: 'under', tall: 20 });
  // over the lanes: washing, lanterns, bridges and lamps
  const r = rng(31), over = [], lamps = []; for (let i = 0; i < 5000 && over.length < 30; i++) { const x = 20 + r() * (PX - 40) | 0, y = 60 + r() * (PY - 120) | 0; if (!lane[y * PX + x]) continue; let a = x, b = x; while (a > 0 && lane[y * PX + a]) a--; while (b < PX && lane[y * PX + b]) b++; const w = b - a + 14; if (w > 130 || w < 34 || (y > 45 * T && y < 52 * T) || over.some(o => Math.abs(o[0] - x) < 60 && Math.abs(o[1] - y) < 40)) continue; over.push([x, y]); const k = r(), id = 'cv' + over.length; PROPS[id] ||= { f: line(w, i, k < 0.3 && w < 68 ? 2 : k < 0.62 ? 1 : 0), ...(k < 0.62 ? {} : { light: [0, -40, 74, '#efb85a', 0.55] }) }; m.put(id, (a + b) / 2 / T, (y + 22) / T, { id }); }
  for (let i = 0; i < 6000 && lamps.length < 60; i++) { const x = 20 + r() * (PX - 40) | 0, y = 20 + r() * (PY - 40) | 0; if (!lane[y * PX + x] || lamps.some(o => Math.hypot(o[0] - x, o[1] - y) < 82)) continue; lamps.push([x, y]); m.put(h2(i, 2) < 0.16 ? 'lampB' : 'lampD', x / T, y / T, { grid: lamps.length }); }
  m.put('houseB', 66, 39.4).put('nBar', 50.6, 52.4).put('nRoom', 38, 52.4).put('nTea', 82, 53).put('nRoom', 45.6, 16.6).put('nOpen', 79.6, 15.6);
  PROPS.cCart ||= { ...PROPS.cart, f: () => PROPS.cart.f().map(c => dirt(c, [], 0.8)) }; PROPS.cTable ||= { ...PROPS.longtable, f: () => PROPS.longtable.f().map(c => dirt(c, [], 0.7)) };
  m.put('lustre', 66, 25).put('cFlap', 66, 17.6).put('cRace', 71, 23.4).put('cTable', 61.6, 22.4).put('gramo', 58.8, 20.4).put('cNoodle', 62, 56).put('cRace', 71.4, 57).put('table', 56.4, 56.2).put('fire', 34, 56.8).put('chess', 31.6, 55.8).put('board', 67.6, 52.2 + 0.4).put('cCart', 8.6, 61.4).put('bench', 69, 33.6).put('table', 62.6, 34.4);
  void s; return m;
}
