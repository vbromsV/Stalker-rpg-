// The drawing kit every sprite is made with.
import { INK, rgb } from '../palette.js';
import { bayer, clamp } from '../util.js';

// Colours as whole numbers, for pictures painted pixel by pixel.
export const pack = h => { const [r, g, b] = rgb(h); return (255 << 24) | (b << 16) | (g << 8) | r; };
export const ramp = a => a.map(pack);
export const sh = (r, v, x, y, d = 0.5) => r[clamp(Math.floor(v * r.length + (bayer(x, y) - 0.5) * d), 0, r.length - 1)];
export const mul = (c, f) => { const r = (c & 255) * f, g = ((c >> 8) & 255) * f, b = ((c >> 16) & 255) * f; return (255 << 24) | (b << 16) | (g << 8) | r; };

export function canvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false;
  return [c, x];
}
function tools(x, w, h) {
  const g = {
    x, w, h,
    r(a, b, ww, hh, c) { x.fillStyle = c; x.fillRect(a, b, ww, hh); return g; },
    p(a, b, c) { x.fillStyle = c; x.fillRect(a, b, 1, 1); return g; },
    clr(a, b, ww = 1, hh = 1) { x.clearRect(a, b, ww, hh); return g; },
    l(x0, y0, x1, y1, c) {
      x.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
      return g;
    },
    // A shaded round form, lit from the upper left.
    ball(cx, cy, rx, ry, ramp, bias = 0) {
      for (let yy = Math.floor(cy - ry); yy <= cy + ry; yy++) for (let xx = Math.floor(cx - rx); xx <= cx + rx; xx++) {
        const dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry, d = dx * dx + dy * dy;
        if (d > 1) continue;
        const v = 0.62 - dx * 0.3 - dy * 0.42 - d * 0.18 + bias + (bayer(xx, yy) - 0.5) * 0.16;
        x.fillStyle = ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)]; x.fillRect(xx, yy, 1, 1);
      }
      return g;
    },
    // A box with a lit top edge and a shaded right and bottom edge.
    box(a, b, ww, hh, lo, mid, hi) { g.r(a, b, ww, hh, mid); g.r(a, b, ww, 1, hi); g.r(a, b, 1, hh, hi); g.r(a + ww - 1, b, 1, hh, lo); g.r(a, b + hh - 1, ww, 1, lo); return g; },
  };
  return g;
}
export function outline(x, w, h, col = INK) {
  const im = x.getImageData(0, 0, w, h), d = im.data, src = new Uint8Array(w * h);
  for (let i = 0; i < src.length; i++) src[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  const [r, g, b] = rgb(col);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const i = y * w + xx; if (src[i]) continue;
    if ((xx && src[i - 1]) || (xx < w - 1 && src[i + 1]) || (y && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  }
  x.putImageData(im, 0, 0);
}
export function sprite(w, h, draw, { line = true, col = INK } = {}) {
  const [c, x] = canvas(w, h); draw(tools(x, w, h)); if (line) outline(x, w, h, col); return c;
}
export function flip(src) { const [c, x] = canvas(src.width, src.height); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; }
export function tint(src, col, a = 1) { const [c, x] = canvas(src.width, src.height); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }

// 3x5 lettering for signs, map labels and damage numbers.
const GLY = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '-': '000000111000000', '+': '000010111010000', '.': '000000000000010', '!': '010010010000010', '?': '110001010000010', ':': '000010000010000', "'": '010010000000000', '/': '001001010100100', ' ': '000000000000000',
};
export const textW = s => s.length * 4 - 1;
export function text(x, s, px, py, col) {
  x.fillStyle = col; s = String(s).toUpperCase();
  for (let i = 0; i < s.length; i++) { const m = GLY[s[i]] || GLY[' ']; for (let k = 0; k < 15; k++) if (m[k] === '1') x.fillRect(px + i * 4 + (k % 3), py + ((k / 3) | 0), 1, 1); }
}
