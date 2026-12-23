// Small shared helpers: maths, seeded randomness and noise.
export const T = 16; // one tile = 16 pixels
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const pick = (arr, r = Math.random) => arr[(r() * arr.length) | 0];
export const range = (a, b, r = Math.random) => a + (b - a) * r();
export const irange = (a, b, r = Math.random) => Math.floor(a + (b - a + 1) * r());

// The height of a track at x. A track is a list of corners; where two differ in height it bends softly between them.
export function trackY(tr, x) {
  for (let i = 1; i < tr.length; i++) if (x <= tr[i][0] || i === tr.length - 1) { const [a, b] = tr[i - 1], [c, d] = tr[i], t = clamp((x - a) / (c - a), 0, 1); return b + (d - b) * t * t * (3 - 2 * t); }
}

// Repeatable random numbers, so a map looks the same every time it is built.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 256x256 noise sheets that tile seamlessly. Looking up a sheet is far cheaper than computing noise per pixel.
function sheet(cells, seed, octaves) {
  const out = new Float32Array(65536);
  let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = cells << o, step = 256 / n;
    for (let y = 0; y < 256; y++) {
      const fy = y / step, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < 256; x++) {
        const fx = x / step, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const a = hash2(x0 % n, y0 % n, seed + o), b = hash2((x0 + 1) % n, y0 % n, seed + o);
        const c = hash2(x0 % n, (y0 + 1) % n, seed + o), d = hash2((x0 + 1) % n, (y0 + 1) % n, seed + o);
        out[(y << 8) | x] += amp * lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
      }
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < 65536; i++) out[i] /= total;
  return out;
}
export const NOISE = { big: sheet(4, 11, 3), mid: sheet(16, 23, 3), fine: sheet(64, 37, 2) };
export const nz = (s, x, y) => s[((y & 255) << 8) | (x & 255)];

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export const bayer = (x, y) => B4[((y & 3) << 2) | (x & 3)];
