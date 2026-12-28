// The city above, or what is left of it: streets, facades, roofs, and everything that has started to grow over them.
import { T, NOISE, nz, hash2, clamp, rng } from '../util.js';
import { S, B, R, G, C, E, A, U, INK, rgb } from '../palette.js';
import { canvas, pack, ramp, sh, text, textW } from './kit.js';

const rS = ramp(S), rB = ramp(B), rR = ramp(R), rC = ramp(C), ink = pack(INK);
const rTar = ramp(['#0e1115', '#15191d', '#1e2327', '#293032', '#363d3c', '#474e4a']);
const rPave = ramp(['#17191b', '#25292a', '#383d3b', '#4e524c', '#66685d', '#807f6f']);
export const LEAF = ['#0c1310', '#141f18', '#1f3023', '#2d442d', '#415c37', '#5f7a45', '#869a59'];
const rLeaf = ramp(LEAF), rMud = ramp(['#120e0c', '#1e1813', '#2e251b', '#433627', '#5a4936']);
const SKIN = { // what the houses are made of
  panel: ramp(['#14181b', '#252b2e', '#3a4141', '#545a55', '#71756b', '#929383']), stalin: ramp(['#171412', '#2d2722', '#4a4136', '#6a5e4c', '#8a7b63', '#ab9b7e']),
  brick: ramp(['#170f10', '#2a1a19', '#402723', '#58372e', '#73493b', '#8f644e']), plaster: ramp(['#181510', '#312a1d', '#52472f', '#746544', '#94835c', '#b5a479']), green: ramp(['#0f1613', '#1d2a23', '#324538', '#4b614b', '#677c5f', '#879778']),
};
const leaf = (v, x, y) => sh(rLeaf, clamp(v, 0.02, 0.98), x, y, 0.7);

// ---------- underfoot ----------
export function street(m, x, y, big, mid, fine, h) {
  const damp = nz(NOISE.big, x + 131, y + 57) * 0.62 + nz(NOISE.mid, x + 40, y + 90) * 0.38, green = () => leaf(0.26 + (mid - 0.5) * 0.7 + (fine - 0.5) * 0.45 + (h > 0.93 ? 0.2 : 0), x, y);
  if (m === 11) { // asphalt
    const crack = Math.abs(nz(NOISE.mid, x + 71 + ((fine * 5) | 0), y + 33) - 0.5), old = Math.abs(nz(NOISE.big, x + 17, y + 201 + ((fine * 6) | 0)) - 0.5); let v = 0.46 + (big - 0.5) * 0.55 + (mid - 0.5) * 0.2 + (fine - 0.5) * 0.16;
    if (damp > 0.63 || (damp > 0.585 && h > 0.45)) return green(); if (crack < 0.011 || old < 0.006) return damp > 0.47 ? leaf(0.42 + h * 0.3, x, y) : rTar[0]; if (crack < 0.026 && damp > 0.5 && h > 0.35) return green(); if (crack < 0.019 || old < 0.011) v -= 0.12; else if (crack < 0.024) v += 0.1;
    if (hash2(x >> 6, y >> 5, 3) < 0.13) { v += 0.1; if ((x & 63) === 0 || (y & 31) === 0) v -= 0.2; } if (h > 0.985) v += 0.2; return sh(rTar, clamp(v, 0.05, 0.92), x, y, 0.35);
  }
  if (m === 12) { // pavement slabs
    const row = (y / 11) | 0, X = x + (row & 1 ? 7 : 0), id = hash2((X / 14) | 0, row, 3), ex = X % 14, ey = y % 11; let v = 0.55 + (id - 0.5) * 0.16 + (big - 0.5) * 0.5 + (mid - 0.5) * 0.14;
    if (id < 0.07) return sh(rMud, clamp(0.5 + (mid - 0.5) * 0.8, 0.1, 0.9), x, y); if (damp > 0.6 || (damp > 0.55 && h > 0.5)) return green(); if (ex === 0 || ey === 0) return damp > 0.45 && h > 0.3 ? leaf(0.45 + h * 0.2, x, y) : rPave[1]; if (ex === 1 || ey === 1) v += 0.08; if (id > 0.8 && Math.abs(nz(NOISE.mid, x + 9, y) - 0.5) < 0.02) v -= 0.25; return sh(rPave, clamp(v, 0.08, 0.95), x, y, 0.3);
  }
  if (m === 14) { const s = hash2((x + (y >> 1)) >> 1, y >> 1, 2), k = hash2(x >> 2, y >> 2, 7); if (damp > 0.62 && h > 0.4) return green(); return k > 0.86 ? sh(SKIN.brick, 0.35 + s * 0.4, x, y, 0.3) : sh(rPave, clamp(0.16 + s * 0.42 + (big - 0.5) * 0.3, 0.04, 0.8), x, y, 0.3); }
  // grass, with blades that catch the light, and bare earth where nothing wants to grow
  if (big < 0.33 && mid < 0.52) return sh(rMud, clamp(0.45 + (mid - 0.5) * 0.9 + (fine - 0.5) * 0.4, 0.06, 0.9), x, y); const b = hash2(x, y >> 2, 9), v = 0.33 + (big - 0.5) * 0.5 + (mid - 0.5) * 0.55 + (fine - 0.5) * 0.25; return leaf(b > 0.86 ? v + 0.2 - (y & 3) * 0.05 : b < 0.1 ? v - 0.16 : v, x, y);
}
export const brush = (x, y, d) => { const a = nz(NOISE.mid, x, y), b = nz(NOISE.mid, x + 3, y + 4), f = nz(NOISE.fine, x * 2, y * 2); return leaf(0.36 + (a - b) * 2.4 + (f - 0.5) * 0.5 + (d < 3 ? 0.1 : 0) - Math.min(0.24, d * 0.028), x, y); };

// Tank tracks, craters and potholes, kept as marks on top of whatever the ground is: 1 mud, 2 standing water, 3 debris.
export function wear(map) {
  const w = map.w * T, h = map.h * T, o = new Uint8Array(w * h), dot = (cx, cy, r, v, seed) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const d = Math.hypot(x - cx, (y - cy) * 1.25), n = nz(NOISE.mid, x * 2 + seed * 37, y * 2); if (d < r * (0.62 + n * 0.62)) { const i = y * w + x; if (v === 2 || o[i] !== 2) o[i] = v; } } };
  for (const q of map.ruts || []) for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, d] = q[i], n = Math.hypot(c - a, d - b) * T, nx = -((d - b) * T) / n, ny = ((c - a) * T) / n; for (let k = 0; k < n; k += 1.5) { const t = k / n, x = (a + (c - a) * t) * T, y = (b + (d - b) * t) * T, s = nz(NOISE.big, x, y + 77), wob = (nz(NOISE.mid, x >> 1, y >> 1) - 0.5) * 9; for (const e of [-1, 1]) { const px = x + nx * (e * 9 + wob), py = y + ny * (e * 9 + wob); if (hash2(px >> 3, py >> 3, 5) < 0.1) continue; dot(px, py, 2.6 + s * 2.4, 1, 1); if (s > 0.47) dot(px, py, 1.2 + (s - 0.47) * 11, 2, 1); } } }
  for (const [x, y, r, wet] of map.craters || []) { dot(x * T, y * T, r * T * 1.35, 3, r * 9); dot(x * T, y * T, r * T, 1, r * 5); if (wet) dot(x * T, y * T, r * T * 0.72, 2, r * 3); }
  return o;
}
// Faded road markings: only where there is still asphalt to carry them.
export const lane = (x0, y0, x1, y1, on = 14, off = 12, wide = 2) => (x, mats, solid, w) => { const n = Math.hypot(x1 - x0, y1 - y0) * T, hor = Math.abs(x1 - x0) > Math.abs(y1 - y0); x.fillStyle = '#8f917f'; for (let k = 0; k < n; k++) { if (k % (on + off) >= on) continue; const px = Math.round((x0 + ((x1 - x0) * k * 1) / n) * T), py = Math.round((y0 + ((y1 - y0) * k) / n) * T); for (let j = 0; j < wide; j++) { const X = px + (hor ? 0 : j), Y = py + (hor ? j : 0), i = Y * w + X; if (mats[i] !== 11 || solid[i] || nz(NOISE.mid, X * 2, Y * 2) < 0.47 || nz(NOISE.big, X + 131, Y + 57) > 0.6) continue; x.globalAlpha = 0.34 + hash2(X, Y, 3) * 0.3; x.fillRect(X, Y, 1, 1); } } x.globalAlpha = 1; };
export const zebra = (tx, ty, tw, th) => (x, mats, solid, w) => { const hor = tw < th; x.fillStyle = '#8f917f'; for (let py = ty * T; py < (ty + th) * T; py++) for (let px = tx * T; px < (tx + tw) * T; px++) { const i = (py | 0) * w + (px | 0); if (((hor ? py : px) % 12) > 6 || mats[i] !== 11 || solid[i] || nz(NOISE.mid, px * 2, py * 2) < 0.49) continue; x.globalAlpha = 0.3 + hash2(px, py, 3) * 0.28; x.fillRect(px, py, 1, 1); } x.globalAlpha = 1; };
// A split in the road: wide in the middle, with a raised lip, side cracks, and something green at the bottom of it.
export const fissure = (tx, ty, ang, len, wide, seed) => (x, mats, solid, w) => {
  const r = rng(seed), h = mats.length / w, on = (a, b) => { const i = (b | 0) * w + (a | 0); return a > 3 && b > 3 && a < w - 3 && b < h - 3 && !solid[i] && (mats[i] === 11 || mats[i] === 12); };
  const run = (px, py, a, n, q, deep) => { for (let k = 0; k < n; k++) { a += (r() - 0.5) * 0.62; px += Math.cos(a); py += Math.sin(a) * 0.8; if (!on(px, py)) continue; const t = Math.max(1, Math.round(q * Math.sin((k / n) * 3.1) ** 0.6 + (nz(NOISE.fine, px * 2, py * 2) - 0.5) * 2)), X = px | 0, Y = py | 0; x.fillStyle = '#565c55'; x.fillRect(X, Y - (t >> 1) - 1, 1, 1); x.fillStyle = '#07090c'; x.fillRect(X, Y - (t >> 1), 1, t); if (t > 2) { x.fillStyle = r() < 0.4 ? LEAF[3 + ((r() * 3) | 0)] : '#1e1813'; x.fillRect(X, Y - (t >> 1) + t - 1, 1, 1); } x.fillStyle = '#30373a'; x.fillRect(X, Y - (t >> 1) + t, 1, 1); if (deep && r() < 0.035) run(px, py, a + (r() < 0.5 ? 1 : -1) * (0.7 + r() * 0.6), n * (0.12 + r() * 0.2), Math.max(1, q * 0.5), 0); } };
  run(tx * T, ty * T, ang, len * T, wide, 1);
};
export const tufts = seed => (x, mats, solid, w) => { // grass where people used to walk
  const h = mats.length / w, r = rng(seed), n = (mats.length / 520) | 0; for (let k = 0; k < n; k++) { const px = (r() * (w - 8)) | 0, py = 6 + ((r() * (h - 8)) | 0), i = py * w + px, m = mats[i], s = r(); if (solid[i] || solid[i - 5 * w] || !(m >= 11) || solid[i + 6]) continue; if (m !== 13 && nz(NOISE.big, px + 131, py + 57) < 0.46 + s * 0.12) continue; const c = LEAF[3 + ((s * 3.9) | 0)], d = LEAF[1]; for (let j = 0; j < 4; j++) { const q = 2 + ((r() * 4) | 0), a = j * 2 + ((r() * 2) | 0); x.fillStyle = d; x.fillRect(px + a, py, 1, 1); x.fillStyle = c; x.fillRect(px + a, py - q, 1, q); if (r() < 0.12 && m === 13) { x.fillStyle = r() < 0.5 ? '#c9c08a' : '#a59bb0'; x.fillRect(px + a, py - q - 1, 1, 1); } } } };
export const litter = seed => (x, mats, solid, w) => { const h = mats.length / w, r = rng(seed), n = (mats.length / 2400) | 0, cols = [A[1], S[6], S[5], '#7a4d3c', '#5e382e', B[4]]; for (let k = 0; k < n; k++) { const px = (r() * (w - 6)) | 0, py = 3 + ((r() * (h - 6)) | 0), i = py * w + px, m = mats[i], q = (r() * 6) | 0; if (solid[i] || solid[i + 4] || m < 11 || m === 13) continue; x.fillStyle = INK; x.globalAlpha = 0.5; x.fillRect(px, py + 1, 3 + (q & 1), 2); x.globalAlpha = 1; x.fillStyle = cols[q]; x.fillRect(px, py, 2 + (q & 1), q > 2 ? 2 : 1); } };

// ---------- houses ----------
const GRID = { panel: [14, 17], stalin: [16, 21], brick: [15, 18], plaster: [15, 18], green: [15, 18] };
function facade(b, px, v) {
  const W = b.w * T, H = b.H, sk = SKIN[b.st], [gx, gy] = GRID[b.st], sd = b.seed, big = nz(NOISE.big, px + sd * 53, v * 2 + sd * 19), mid = nz(NOISE.mid, px + sd * 31, v * 2), h = hash2(px, v, sd);
  // what has climbed up from the street, and what hangs from the roof
  const up = (nz(NOISE.big, px + sd * 77, sd * 40) * 1.9 - 0.78) * H * b.ivy + (nz(NOISE.mid, px * 2, sd) - 0.5) * 16, dn = (nz(NOISE.mid, px + sd * 11, sd * 7) - 0.47) * 3 * H * b.ivy * 0.7, f = nz(NOISE.fine, px * 2 + sd, v * 2); if ((v < up && f > 0.3 + (v / up) * 0.2) || (H - v < dn && f > 0.34)) return leaf(0.36 + (nz(NOISE.mid, px * 2, v * 2) - nz(NOISE.mid, px * 2 + 3, v * 2 - 4)) * 2.2 + (f - 0.5) * 0.5, px, v);
  for (const [hx, hv, r] of b.holes) { const d = Math.hypot(px - hx, (v - hv) * 1.1) / (r * (0.7 + nz(NOISE.mid, px * 2, v * 2 + sd * 9) * 0.6)); if (d < 0.86) { const fl = (v - 6) % gy; return fl < 2 ? sh(rPave, 0.5 - d * 0.2, px, v) : h > 0.985 ? rR[2] : (v - hv) < -r * 0.45 && f > 0.42 ? sh(SKIN.brick, 0.2 + f * 0.4, px, v) : ink; } if (d < 1) return sh(SKIN.brick, 0.3 + f * 0.45, px, v, 0.4); }
  const grime = Math.max(0, 0.5 - v / 20) * 0.4 + Math.max(0, 0.5 - big) * 0.75, drip = Math.max(0, nz(NOISE.mid, px * 3 + sd, 7) - 0.6) * (v / H) * 1.1; let q = 0.62 + (mid - 0.5) * 0.18 - grime - drip; if (px < 2) q += 0.12; else if (px > W - 3) q -= 0.2;
  if (v >= H - 5) { if (v === H - 5) return sh(sk, 0.12, px, v); if (b.st === 'stalin' && v === H - 4 && px % 4 < 2) return sh(sk, 0.35, px, v); return sh(sk, clamp(q + (v === H - 1 ? 0.24 : 0.1), 0.1, 0.98), px, v, 0.3); } // cornice
  if (v < 5) return sh(rS, clamp(0.26 + (mid - 0.5) * 0.25 + (v === 4 ? 0.13 : 0), 0.04, 0.5), px, v, 0.4);
  if (b.shop && v < 25) { // shop windows and a torn awning
    const pw = 26, sx = px % pw, id = hash2((px / pw) | 0, 3, sd); if (v > 19) { const c = b.shop, ang = (v - 20 + ((px * 0.5) | 0) * 0) | 0; return id < 0.25 && f > 0.44 ? ink : pack(rgbMix(c, (px >> 2) & 1 ? 0.75 : 0.5, ang * 0.06 - grime * 0.4)); } if (sx < 3) return sh(sk, clamp(q - 0.06, 0.08, 0.9), px, v, 0.3); if (v === 5 || v === 19 || sx === 3 || sx === pw - 1) return sh(sk, 0.3, px, v); if (id < 0.4) return (v % 5 === 0) ? rB[1] : sh(rB, 0.4 + (hash2((px / pw) | 0, (v / 5) | 0, sd) - 0.5) * 0.3 + (mid - 0.5) * 0.2, px, v, 0.3); const jag = 6 + ((nz(NOISE.fine, px * 3, sd * 5) * 9) | 0); return v < jag || v > 24 - jag * 0.4 ? sh(rC, 0.24 + ((px + v) % 13 < 2 ? 0.2 : 0), px, v, 0.3) : ink;
  }
  const off = ((W % gx) / 2) | 0, col = Math.floor((px - off + gx) / gx) - 1, wx = (px - off + gx) % gx, row = ((v - 5) / gy) | 0, wy = (v - 5) % gy, id = hash2(col, row, sd), wide = gx - 6, top = b.st === 'stalin' ? 15 : 13, inX = wx >= 3 && wx < 3 + wide && px >= off && px < W - off, fits = (row + 1) * gy + 2 < H - 5, below = hash2(col, row - 1, sd);
  for (const d of b.doors) if (Math.abs(px - d) < 8 && v < 24) { const k = Math.abs(px - d); if (v > 20) return sh(rPave, v === 23 ? 0.8 : 0.5, px, v); if (k > 5 || v > 18) return sh(sk, 0.85 - grime, px, v); return k < 1 ? ink : (v % 7 === 0 ? rB[0] : sh(rB, 0.3 + (k === 5 ? 0.14 : 0) + (mid - 0.5) * 0.3, px, v)); }
  if (b.st === 'panel' && b.balc && row > 0 && fits && (col + b.balc) % 4 === 0 && wx > 0 && wx < gx - 1 && wy < 7) { if (wy === 6) return sh(sk, 0.88, px, v); if (wy === 0) return ink; return px & 1 || id > 0.6 ? pack([S[3], '#4b614b', '#6b4636', S[4]][(id * 13) & 3]) : rS[1]; }
  if (inX && wy >= 4 && wy < top && fits) {
    const X = wx - 3, Y = wy - 4, hh = top - 5; if (X === 0 || X === wide - 1 || Y === hh) return sh(sk, clamp(0.82 - grime, 0.2, 0.95), px, v, 0.2); if (Y === 0) return sh(sk, 0.95 - grime * 0.6, px, v);
    if (id < 0.4) return (X < 3 && Y > hh - 4 && X + (hh - Y) < 4 + id * 5) || (Y < 3 && X > wide - 5) ? sh(rC, 0.32, px, v) : ink; if (id < 0.52) return Y % 3 === 0 ? rB[0] : sh(rB, 0.42 + (id - 0.46) * 2 + (h - 0.5) * 0.2, px, v); if (X === (wide >> 1)) return sh(sk, 0.6, px, v); if (id < 0.8) return (X + Y + ((id * 90) | 0)) % 10 < 2 ? rS[4] : (X + Y + ((id * 90) | 0)) % 10 < 4 ? rS[3] : rC[1]; if (id < 0.9) return X < 4 || Y > hh - 3 ? pack(id < 0.85 ? '#5b2a26' : '#6d6346') : ink; return ink;
  }
  if (inX && (id > 0.9 && wy >= top) || (inX && below > 0.9 && wy < 4 && row > 0)) q -= 0.34 * (f + 0.4); if (inX && wy === 3) q -= 0.2; if (inX && wy < 3 && nz(NOISE.mid, px * 4, sd) > 0.5) q -= 0.09;
  if (b.st === 'panel') { if (px % (gx * 2) === off % (gx * 2) || wy === 0) q -= 0.2; else if (wy === gy - 1) q += 0.06; } else if (b.st === 'brick') { const r2 = (v / 3) | 0, o2 = r2 & 1 ? 3 : 0, i2 = hash2(((px + o2) / 6) | 0, r2, 31); q += (i2 - 0.5) * 0.22; if (v % 3 === 0 || (px + o2) % 6 === 0) q -= 0.17; } else { if (row === 0 && b.st === 'stalin' && v % 6 === 0) q -= 0.14; if (b.st === 'stalin' && col % 3 === 0 && wx < 2) q += 0.14; if (nz(NOISE.mid, px + sd * 61, v * 2 + 90) > 0.63) { const r2 = (v / 3) | 0; q = 0.42 + (hash2(((px + (r2 & 1 ? 3 : 0)) / 6) | 0, r2, 5) - 0.5) * 0.3 - grime; if (v % 3 === 0) q -= 0.14; return sh(SKIN.brick, clamp(q, 0.05, 0.9), px, v, 0.3); } }
  if (hash2(px >> 1, v >> 1, sd + 3) > 0.9935) return ink; if (Math.abs(nz(NOISE.mid, px + sd * 9, v + 60) - 0.5) < 0.006 && big > 0.45) q -= 0.25; return sh(sk, clamp(q, 0.05, 0.95), px, v, 0.35);
}
const rgbMix = (hex, k, add) => { const c = rgb(hex).map(q => clamp(Math.round(q * clamp(k + add, 0.15, 1.1)), 0, 255)); return '#' + c.map(q => q.toString(16).padStart(2, '0')).join(''); };
function roof(b, px, py, dep) {
  const W = b.w * T, sd = b.seed, e = Math.min(px, py, W - 1 - px, dep - 1 - py), big = nz(NOISE.big, px + sd * 53, py + sd * 29), mid = nz(NOISE.mid, px + sd * 31, py + 50), f = nz(NOISE.fine, px * 2, py * 2); if (e < 3) return sh(SKIN[b.st], clamp((e === 0 ? 0.8 : 0.62) - (px > W - 4 ? 0.2 : 0) + (mid - 0.5) * 0.3, 0.1, 0.95), px, py, 0.3); if (e === 3 || (e === 4 && (py < 8 || px < 8))) return rTar[0];
  for (const [hx, hy, r] of b.pits) { const d = Math.hypot(px - hx, (py - hy) * 1.2) / (r * (0.7 + mid * 0.6)); if (d < 0.86) return (px + ((hy * 7) | 0)) % 11 < 2 && f > 0.4 ? sh(rB, 0.35, px, py) : ink; if (d < 1) return sh(SKIN.brick, 0.25 + f * 0.4, px, py, 0.4); }
  const wet = nz(NOISE.big, px + sd * 91, py + sd * 13); if (wet > 0.72 && e > 6) return sh(rC, 0.24 + (mid - 0.5) * 0.3, px, py); if (wet > 0.705 && e > 6) return rTar[0]; if (big * 0.6 + mid * 0.4 > 0.58 - b.ivy * 0.1) return leaf(0.32 + (mid - nz(NOISE.mid, px + sd * 31 + 3, py + 54)) * 2 + (f - 0.5) * 0.5, px, py);
  let v = 0.5 + (big - 0.5) * 0.5 + (mid - 0.5) * 0.2 + (f - 0.5) * 0.25; if (px % 46 === sd % 46 || py % 34 === 20) v -= 0.16; return sh(rTar, clamp(v, 0.06, 0.95), px, py, 0.4);
}
export function house(b, px, py) { const v = b.h * T - 1 - py; return v < b.H ? facade(b, px, v) : roof(b, px, py, b.h * T - b.H); }
// Small things on the roofs: chimneys, vents, a hatch.
export const topping = b => x => { const r = rng(b.seed * 97 + 5), dep = b.h * T - b.H, n = Math.floor((b.w * dep) / 420); for (let i = 0; i < n; i++) { const w = 7 + ((r() * 9) | 0), h = 6 + ((r() * 5) | 0), px = b.x * T + 8 + ((r() * (b.w * T - 20 - w)) | 0), py = b.y * T + 8 + ((r() * Math.max(1, dep - 22 - h)) | 0), k = r(), c = k < 0.5 ? S : ['#2a1a19', '#402723', '#58372e', '#73493b', '#8f644e', '#a57a62']; x.fillStyle = 'rgba(6,8,10,.5)'; x.fillRect(px + 2, py + 4, w + 3, h + 3); x.fillStyle = c[k < 0.5 ? 2 : 1]; x.fillRect(px, py, w, h + 5); x.fillStyle = c[k < 0.5 ? 4 : 3]; x.fillRect(px, py, w, h); x.fillStyle = INK; x.fillRect(px + 2, py + 2, w - 4, h - 3); if (k > 0.75) { x.fillStyle = S[4]; x.fillRect(px + w + 5, py - 9, 1, 14); x.fillRect(px + w + 2, py - 8, 7, 1); x.fillRect(px + w + 3, py - 5, 5, 1); } } };
// Letters above a shop. The house has its own coordinates, so the same sign works on a lid and on a wall.
export function board(x, ox, base, s, lit, bg = S[1]) { const w = textW(s) + 9; x.fillStyle = INK; x.fillRect(ox - 1, base - 37, w + 2, 12); x.fillStyle = bg; x.fillRect(ox, base - 36, w, 10); text(x, s, ox + 5, base - 34, lit); x.fillStyle = bg; for (let i = 0; i < s.length; i++) if (s.length > 5 && hash2(i, s.length, 7) < 0.1) x.fillRect(ox + 4 + Math.round((i * (w - 9)) / s.length), base - 35, 4, 8); x.fillStyle = LEAF[3]; for (let i = 0; i < w; i += 2) if (hash2(i, 3, s.length) < 0.4) x.fillRect(ox + i, base - 37, 2, 1 + ((hash2(i, 9) * 5) | 0)); }
// The roof and front of a house you can walk into. It is lifted off while you are inside.
export function lid(b) {
  const w = b.w * T, h = b.h * T, [c, x] = canvas(w, h), im = x.createImageData(w, h), o = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) o[y * w + i] = house(b, i, y); x.putImageData(im, 0, 0); const y = topping({ ...b, x: 0, y: 0 }); y(x); if (b.sign) board(x, b.signAt ?? Math.max(4, ((w - textW(b.sign)) >> 1) - 5), h, b.sign, b.lit || A[2]);
  for (const g of b.gates) { x.clearRect(g[0] + 2, h - 23, g[1] - 4, 23); x.fillStyle = 'rgba(7,9,13,.62)'; x.fillRect(g[0] + 2, h - 23, g[1] - 4, 23); x.fillStyle = b.st === 'brick' ? '#73493b' : S[4]; x.fillRect(g[0], h - 25, g[1], 2); x.fillRect(g[0], h - 25, 2, 25); x.fillRect(g[0] + g[1] - 2, h - 25, 2, 25); x.fillStyle = INK; x.fillRect(g[0] + 2, h - 23, g[1] - 4, 2); }
  return c;
}
