// Paints a whole map to one picture. The map is stored as tiles, but edges between dirt, water and rock
// are bent by noise, so the world does not look like a grid of boxes.
import { T, NOISE, nz, hash2, bayer, clamp, trackY } from '../util.js';
import { S, B, R, G, C, E, K, A, U, INK, rgb } from '../palette.js';
import { canvas, text, textW, pack, ramp, sh, mul } from './kit.js';
import { house, street, brush, wear } from './town.js';

import { decks } from './decks.js';
export const M = { NONE: 0, CONC: 1, MARB: 2, DIRT: 3, GRAV: 4, WATER: 5, WOOD: 6, GRATE: 7, MOSS: 8, TILE: 9, SLUDGE: 10, ASPH: 11, PAVE: 12, GRASS: 13, DEBRIS: 14 };
export const W = { NONE: 0, ROCK: 1, LINING: 2, CREAM: 3, BRICK: 4, METAL: 5, RED: 6, TEAL: 7, RUIN: 8 };
const HARD_MAT = new Set([M.MARB, M.WOOD, M.GRATE, M.TILE]), FREE = q => q > M.SLUDGE;
export const FACE = 27; // how tall a wall looks from the front, in pixels

const rS = ramp(S), rB = ramp(B), rR = ramp(R), rG = ramp(G), rC = ramp(C), rInk = pack(INK);
const rMarb = ramp(['#1d2027', '#30343a', '#4a4d4f', '#66675f', '#858272', '#a49d85']);
const rCream = ramp(['#211f1f', '#3d3a35', '#5f594c', '#857c66', '#aca184', '#cdc4a3']);
const rRed = ramp(['#1c1013', '#34191c', '#542a29', '#77413a', '#985f50', '#b98873']);
const rTealT = ramp(['#0f1a1d', '#1a2f32', '#2a4a4a', '#416a65', '#648e84', '#97b7a7']);
const rBrick = ramp(['#170f10', '#2b1a19', '#432723', '#5e382e', '#7a4d3c', '#94674e']);
const rTop = ramp(['#090b10', '#0c0f15', '#11151c', '#181d26', '#252c37', '#3a4452']);


function ground(m, x, y) {
  const big = nz(NOISE.big, x, y), mid = nz(NOISE.mid, x, y), fine = nz(NOISE.fine, x * 2, y * 2), h = hash2(x, y, 5);
  switch (m) {
    case M.ASPH: case M.PAVE: case M.GRASS: case M.DEBRIS: return street(m, x, y, big, mid, fine, h);
    case M.CONC: {
      let v = 0.33 + (big - 0.5) * 0.45 + (mid - 0.5) * 0.22 + (fine - 0.5) * 0.12;
      if (x % 48 === 0 || y % 48 === 0) v -= mid > 0.42 ? 0.13 : 0;
      if (Math.abs(nz(NOISE.mid, x + 71, y + 33) - 0.5) < 0.007 && big > 0.48) v -= 0.17;
      if (h > 0.992) v += 0.12;
      return sh(rS, clamp(v, 0.1, 0.62), x, y, 0.35);
    }
    case M.MARB: {
      const tx = x >> 4, ty = y >> 4, id = hash2(tx, ty, 3);
      if (id < 0.05) return ground(M.CONC, x, y);
      let v = ((tx + ty) & 1 ? 0.6 : 0.47) + (id - 0.5) * 0.07 - Math.max(0, 0.55 - big) * 0.75 + (mid - 0.5) * 0.12;
      const ex = x & 15, ey = y & 15;
      if (ex === 0 || ey === 0) v -= 0.15; else if (ex === 1 || ey === 1) v += 0.05;
      if (id > 0.86 && Math.abs(nz(NOISE.mid, x + 9, y) - 0.5) < 0.018) v -= 0.17;
      return sh(rMarb, clamp(v, 0.05, 0.85), x, y, 0.3);
    }
    case M.TILE: {
      const tx = (x / 6) | 0, ty = (y / 6) | 0, id = hash2(tx, ty, 9);
      if (id < 0.09) return ground(M.CONC, x, y);
      let v = 0.42 + (id - 0.5) * 0.12 + (big - 0.5) * 0.5; if (x % 6 === 0 || y % 6 === 0) v -= 0.17;
      return sh(rTealT, clamp(v, 0.05, 0.75), x, y, 0.3);
    }
    case M.DIRT: {
      let v = 0.36 + (big - 0.5) * 0.35 + (mid - 0.5) * 0.4 + (fine - 0.5) * 0.25;
      if (h > 0.988) v += 0.25; if (hash2(x >> 1, y >> 1, 8) > 0.985) v -= 0.16;
      return sh(rB, clamp(v, 0.14, 0.66), x, y, 0.4);
    }
    case M.GRAV: {
      const s = hash2((x + (y >> 1)) >> 1, y >> 1, 2), v = 0.17 + s * 0.24 + (big - 0.5) * 0.2 + (mid - 0.5) * 0.12;
      return hash2(x >> 1, y >> 1, 77) > 0.87 ? sh(rB, v + 0.12, x, y, 0.3) : sh(rS, clamp(v, 0.06, 0.55), x, y, 0.3);
    }
    case M.WATER: return sh(rC, clamp(0.22 + (big - 0.5) * 0.35 + (mid - 0.5) * 0.18, 0.02, 0.45), x, y, 0.5);
    case M.SLUDGE: return sh(rG, clamp(0.32 + (big - 0.5) * 0.4 + (mid - 0.5) * 0.35, 0.05, 0.7), x, y, 0.5);
    case M.MOSS: {
      const v = 0.3 + (big - 0.5) * 0.4 + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.2;
      return mid > 0.44 ? sh(rG, clamp(v, 0.06, 0.62), x, y, 0.5) : sh(rB, clamp(v, 0.1, 0.45), x, y, 0.4);
    }
    case M.WOOD: {
      const row = (y / 6) | 0, off = (hash2(row, 1, 4) * 40) | 0, pl = ((x + off) / 38) | 0, id = hash2(pl, row, 6);
      let v = 0.42 + (id - 0.5) * 0.2 + (nz(NOISE.mid, x >> 2, y * 4) - 0.5) * 0.22 + (big - 0.5) * 0.15;
      if (y % 6 === 0) v -= 0.2; if ((x + off) % 38 === 0) v -= 0.22; if (y % 6 === 1) v += 0.06;
      if ((y % 6 === 3) && ((x + off) % 38 === 2)) v -= 0.14;
      return sh(rB, clamp(v, 0.06, 0.76), x, y, 0.25);
    }
    case M.GRATE: {
      const a = x % 4, b = y % 4; if (a && b) return sh(rTop, 0.2, x, y);
      return sh(rS, clamp(0.36 + (big - 0.5) * 0.3 + (b === 0 ? 0.06 : 0), 0.1, 0.6), x, y, 0.2);
    }
  }
  return rInk;
}

function face(st, x, v) { // v = height above the floor in pixels
  const big = nz(NOISE.big, x, v * 3), mid = nz(NOISE.mid, x, v * 2), h = hash2(x, v, 12);
  const grime = Math.max(0, 0.5 - v / 22) * 0.35 + Math.max(0, 0.52 - big) * 0.7;
  const drip = Math.max(0, nz(NOISE.mid, x * 3, 7) - 0.62) * 0.9 * (v / FACE);
  switch (st) {
    case W.ROCK: {
      let q = 0.4 + (mid - 0.5) * 0.7 + (big - 0.5) * 0.3 + (nz(NOISE.fine, x, v * 2) - 0.5) * 0.25 - grime * 0.4 + (v > FACE - 3 ? 0.1 : 0);
      return big > 0.55 ? sh(rB, clamp(q - 0.04, 0.06, 0.6), x, v, 0.4) : sh(rS, clamp(q - 0.02, 0.06, 0.52), x, v, 0.4);
    }
    case W.LINING: { // cast rings of a running tunnel, with cables
      const m = x % 26, cab = 17 + Math.round(Math.sin(x * 0.12) * 1.3), cab2 = 21 + Math.round(Math.sin(x * 0.12 + 1) * 1.1);
      if (v === cab) return rTop[1]; if (v === cab + 1) return sh(rS, 0.5, x, v);
      if (v === cab2) return rTop[1]; if (v === cab2 + 1) return sh(rR, 0.38, x, v);
      if (m < 4) { let q = [0.52, 0.42, 0.36, 0.2][m] - grime * 0.5; if ((v === 5 || v === 12) && m === 1) q += 0.2; return sh(rS, clamp(q, 0.05, 0.7), x, v, 0.3); }
      let q = 0.34 + (mid - 0.5) * 0.18 - grime * 0.6 - drip * 0.5; if (v === 9) q -= 0.13; if (v === 8) q += 0.08; if (v > FACE - 2) q += 0.12;
      return drip > 0.09 ? sh(rR, clamp(q, 0.1, 0.4), x, v) : sh(rS, clamp(q, 0.05, 0.6), x, v, 0.3);
    }
    case W.CREAM: case W.RED: case W.TEAL: {
      const r = st === W.CREAM ? rCream : st === W.RED ? rRed : rTealT;
      if (v < 6) return sh(rS, clamp(0.23 + (mid - 0.5) * 0.15 + (v === 5 ? 0.17 : 0), 0.05, 0.6), x, v, 0.3);
      if (v >= FACE - 3) return sh(r, clamp((v === FACE - 1 ? 0.8 : 0.42) - grime * 0.6, 0.1, 0.9), x, v, 0.2);
      const tx = (x / 7) | 0, ty = ((v - 6) / 6) | 0, id = hash2(tx, ty, 21);
      if (id < 0.06) return sh(rS, 0.2 + mid * 0.12, x, v);
      let q = 0.6 + (id - 0.5) * 0.12 - grime - drip; if (x % 7 === 0 || (v - 6) % 6 === 0) q -= 0.18; if (x % 7 === 1 && (v - 6) % 6 === 4) q += 0.13;
      return sh(r, clamp(q, 0.07, 0.86), x, v, 0.25);
    }
    case W.BRICK: case W.RUIN: {
      const row = (v / 4) | 0, off = row & 1 ? 4 : 0, id = hash2(((x + off) / 8) | 0, row, 31);
      let q = 0.42 + (id - 0.5) * 0.3 - grime * 0.7 + (h - 0.5) * 0.06; if (v % 4 === 0 || (x + off) % 8 === 0) q = 0.16; else if (v % 4 === 3) q += 0.08;
      return sh(rBrick, clamp(q, 0.05, 0.85), x, v, 0.2);
    }
    case W.METAL: {
      const m = x % 20; let q = 0.4 + (mid - 0.5) * 0.12 - grime * 0.5 - drip * 0.3; if (m === 0) q -= 0.2; if (m === 1) q += 0.12;
      if ((m === 4 || m === 16) && (v === 4 || v === 21)) q += 0.22; if (v === 13) q -= 0.13; if (v === 12) q += 0.1;
      return nz(NOISE.mid, x + 40, v * 2) > 0.6 ? sh(rR, clamp(q - 0.1, 0.05, 0.5), x, v) : sh(rS, clamp(q, 0.05, 0.7), x, v, 0.25);
    }
  }
  return rInk;
}

const chipped = (map, x, y) => { const bite = (nz(NOISE.fine, x * 0.7, y * 0.7) - 0.42) * 13; if (bite < 1) return false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (map.mat[((y + b * bite) >> 4) * map.w + ((x + a * bite) >> 4)] === M.WATER) return true; return false; }; // a platform edge that has lost pieces
export function bake(map) {
  const w = map.w * T, h = map.h * T, [cv, x] = canvas(w, h), im = x.createImageData(w, h), out = new Uint32Array(im.data.buffer);
  const solid = new Uint8Array(w * h), mats = new Uint8Array(w * h), sty = new Uint8Array(w * h);
  const lot = map.lot, city = map.city, scars = city && wear(map), bend = 26;
  const arc = map.curves && new Uint8Array(w * h); // tunnels that bend: cut out smoothly, not tile by tile
  if (arc) for (const c of map.curves) for (const [px, py] of c.pts) for (let j = -c.r | 0; j <= c.r; j++) { const half = Math.sqrt(c.r * c.r - j * j) | 0, yy = (py + j) | 0; if (yy >= 0 && yy < h) arc.fill(c.mat, yy * w + Math.max(0, (px - half) | 0), yy * w + Math.min(w, (px + half) | 0)); }
  const at = (a, tx, ty) => (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h ? -1 : a[ty * map.w + tx]);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const i = y * w + xx, bx = xx >> 4, by = y >> 4, own = lot && lot[by * map.w + bx];
    if (own) { const b = map.houses[own - 1], q = b.h * T - 1 - (y - b.y * T); solid[i] = q < b.H ? 2 : 1; sty[i] = 99; out[i] = house(b, xx - b.x * T, y - b.y * T); continue; }
    const mb = at(map.mat, bx, by), wb = at(map.wall, bx, by);
    const wx = Math.round(xx + (nz(NOISE.mid, xx, y) - 0.5) * bend) >> 4, wy = Math.round(y + (nz(NOISE.mid, xx + 91, y + 47) - 0.5) * bend) >> 4;
    let ww = at(map.wall, wx, wy); if (ww < 0) ww = W.ROCK; if (lot && ww && lot[wy * map.w + wx]) ww = 98;
    let wl = 0, m = mb;
    if (wb > W.ROCK) wl = wb;
    else if (wb === W.ROCK) { if (ww === 0) m = at(map.mat, wx, wy) || M.CONC; else wl = W.ROCK; }
    else {
      const mw = ww === 0 ? at(map.mat, wx, wy) : 0, wet = q => q === M.WATER || q === M.SLUDGE;
      if (HARD_MAT.has(mb) || (city && (mb === M.ASPH || mb === M.PAVE) && (mw === M.ASPH || mw === M.PAVE))) m = map.sea ? (mb === M.MARB && chipped(map, xx, y) ? M.WATER : mb) : wet(mw) ? mw : mb; // floods lap over laid floors
      else if (ww === W.ROCK) wl = W.ROCK;
      else if (mw > 0 && (!HARD_MAT.has(mw) || (wet(mb) && !map.sea))) m = mw;
    }
    if (xx < 2 || y < 2 || xx > w - 3 || y > h - 3) wl = wl || (map.open && map.open(bx, by) ? 0 : W.ROCK);
    if (scars && !wl && FREE(m)) { const q = scars[i]; if (q) m = q === 2 ? M.WATER : q === 1 ? M.DIRT : q === 3 ? M.DEBRIS : m; }
    if (arc) { if (arc[i]) { if (wl) { wl = 0; m = arc[i]; } } else if (!wb && map.bent[by * map.w + bx]) wl = W.LINING; }
    solid[i] = wl ? 1 : 0; sty[i] = wl; mats[i] = m;
  }
  // Front faces: walk each column from the bottom up.
  for (let xx = 0; xx < w; xx++) {
    let base = -1, st = 0;
    for (let y = h - 1; y >= 0; y--) {
      const i = y * w + xx;
      if (sty[i] === 99) { base = -1; continue; }
      if (!solid[i]) { base = -1; out[i] = ground(mats[i], xx, y); continue; }
      if (base < 0) { if (y < h - 1 && !solid[i + w]) { base = y + 1; st = sty[i]; } else base = 99999; }
      const v = base - y - 1, tall = st === W.RUIN ? 9 + ((nz(NOISE.mid, xx, base) * 24) | 0) : FACE;
      if (base < 99999 && v < tall) { solid[i] = 2; out[i] = city && st === W.ROCK ? brush(xx, y, 1 + v * 0.12) : face(st, xx, v); }
      else out[i] = 0;
    }
  }
  // Tops of walls fade into black, with a thin lit rim where they meet open space.
  const open = (xx, y) => xx >= 0 && y >= 0 && xx < w && y < h && solid[y * w + xx] !== 1;
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const i = y * w + xx; if (solid[i] !== 1 || sty[i] === 99) continue;
    let d = 9; for (const k of [1, 2, 4, 7]) if (open(xx + k, y) || open(xx - k, y) || open(xx, y + k) || open(xx, y - k)) { d = k; break; }
    const n = nz(NOISE.mid, xx, y); if (city && sty[i] === W.ROCK) { out[i] = brush(xx, y, d); continue; } if (sty[i] === W.RUIN) { out[i] = sh(rBrick, 0.2 + n * 0.45 + (d === 1 ? 0.14 : 0) - (hash2(xx >> 1, y >> 1, 4) > 0.86 ? 0.15 : 0), xx, y, 0.6); continue; }
    out[i] = d === 1 ? rTop[4] : d === 2 ? rTop[3] : d === 4 ? sh(rTop, 0.3 + n * 0.12, xx, y) : d === 7 ? sh(rTop, 0.14 + n * 0.14, xx, y) : rTop[n > 0.58 ? 1 : 0];
  }
  // Contact shadows, shorelines and platform edges.
  for (let xx = 0; xx < w; xx++) {
    let d = 99, wd = 0, eg = 0, kerb = 0;
    for (let y = 0; y < h; y++) {
      const i = y * w + xx;
      if (solid[i]) { d = 0; wd = 0; eg = 0; continue; }
      d++; const m = mats[i], up = y ? mats[i - w] : m, upSolid = y ? solid[i - w] : 1;
      if ((m === M.WATER || m === M.SLUDGE) && !upSolid) { if (up !== m) wd = 1; else if (wd) wd++; } else wd = 0;
      if (wd && wd < 7) out[i] = wd < 3 ? mul(out[i], 0.45) : wd === 3 ? (m === M.WATER ? rC[3] : rG[4]) : wd < 5 ? (m === M.WATER ? rC[2] : rG[3]) : out[i];
      if (m === M.DIRT && !upSolid && (up === M.CONC || up === M.MARB || up === M.TILE)) out[i] = rTop[1];
      if (city && !upSolid && up === M.PAVE && m === M.ASPH) { kerb = 3; } if (kerb) { out[i] = kerb === 3 ? rMarb[nz(NOISE.mid, xx, y) > 0.42 ? 4 : 3] : mul(out[i], 0.5); kerb--; }
      if (up === M.MARB && !upSolid && m !== M.MARB && m !== M.CONC) eg = 1; else if (eg) eg++;
      if (eg && eg <= 9 && m !== M.MARB) out[i] = eg === 1 ? rMarb[4] : sh(rS, 0.36 - eg * 0.026 + (nz(NOISE.mid, xx, y) - 0.5) * 0.15, xx, y, 0.3); else if (eg > 9 && eg < 13) out[i] = mul(out[i], 0.55);
      if (d < 7) out[i] = mul(out[i], [0.42, 0.5, 0.58, 0.68, 0.78, 0.88, 0.95][d - 1] || 1);
      else { let q = 1; for (let k = 1; k < 5; k++) if ((xx - k >= 0 && solid[i - k]) || (xx + k < w && solid[i + k])) { q = 0.62 + k * 0.08; break; } if (q < 1) out[i] = mul(out[i], q); }
      // Worn yellow warning line along platform edges.
      if (m === M.MARB) for (const dir of [1, -1]) {
        const a = i + dir * w * 6, b2 = i + dir * w * 4, c = i + dir * w * 7;
        if (y > 8 && y < h - 8 && !solid[c] && mats[b2] === M.MARB && mats[a] !== M.MARB && mats[a] !== M.WATER && nz(NOISE.fine, xx, y) > 0.38 && nz(NOISE.big, xx, y) > 0.4) out[i] = rR[4 - (hash2(xx, y) > 0.7 ? 1 : 0)];
      }
    }
  }
  x.putImageData(im, 0, 0);
  if (city) for (const r of map.lines || []) r(x, mats, solid, w);
  if (map.sea) decks(x, map, { w, h, mats, solid }, M);
  for (const r of map.rails || []) rails(x, r, solid, w);
  if (map.track) points(x, map.track, solid, w);
  for (const d of map.decals || []) d(x, map, { w, h, solid, mats });
  return { canvas: cv, solid, mats, w, h };
}

function rails(x, r, solid, w) {
  const free = (px, py) => !solid[py * w + px];
  for (let px = r.x0; px < r.x1; px += 11) {
    if (hash2(px, r.y, 3) < (r.worn || 0.06) || !free(px + 2, r.y)) continue;
    const t = hash2(px, r.y, 9) < 0.5 ? 0 : 1;
    x.fillStyle = B[1]; x.fillRect(px, r.y - 14, 6, 29); x.fillStyle = B[2 + t]; x.fillRect(px, r.y - 14, 5, 27); x.fillStyle = B[3 + t]; x.fillRect(px, r.y - 14, 1, 27);
    x.fillStyle = B[1]; x.fillRect(px + 2, r.y - 12 + ((hash2(px, 1) * 18) | 0), 1, 5);
  }
  for (const o of [-9, 8]) for (let px = r.x0; px < r.x1; px++) {
    if (!free(px, r.y + o) || (r.gap && r.gap(px))) continue;
    const n = nz(NOISE.mid, px, r.y + o);
    x.fillStyle = INK; x.fillRect(px, r.y + o + 3, 1, 1); x.fillStyle = n > 0.56 ? R[2] : S[2]; x.fillRect(px, r.y + o + 1, 1, 2);
    x.fillStyle = n > 0.6 ? R[3] : r.shiny ? S[7] : S[5]; x.fillRect(px, r.y + o, 1, 1);
  }
}

// Where a track crosses over to the next one.
function points(x, tr, solid, w) {
  for (let i = 1; i < tr.length; i++) {
    const [ax, ay] = tr[i - 1], [bx, by] = tr[i]; if (ay === by) continue; const y = px => Math.round(trackY(tr, px));
    for (let px = ax + 6; px < bx - 4; px += 11) { const c = y(px + 2), t = hash2(px, 7, 9) < 0.5 ? 0 : 1; if (solid[c * w + px]) continue; x.fillStyle = B[1]; x.fillRect(px, c - 14, 6, 29); x.fillStyle = B[2 + t]; x.fillRect(px, c - 14, 5, 27); x.fillStyle = B[3 + t]; x.fillRect(px, c - 14, 1, 27); }
    for (const o of [-9, 8]) for (let px = ax; px < bx; px++) { const a = y(px), h = Math.abs(y(px + 1) - a), t = Math.min(a, y(px + 1)); if (solid[(a + o) * w + px]) continue; x.fillStyle = INK; x.fillRect(px, t + o + 3, 1, 1 + h); x.fillStyle = nz(NOISE.mid, px, a) > 0.56 ? R[2] : S[2]; x.fillRect(px, t + o + 1, 1, 2 + h); x.fillStyle = S[6]; x.fillRect(px, t + o, 1, 1 + h); }
    for (const [px, d] of [[ax - 14, ay < by ? -1 : 1], [bx + 12, ay < by ? 1 : -1]]) { const c = y(px) + d * 19; x.fillStyle = INK; x.fillRect(px - 4, c - 2, 9, 5); x.fillStyle = S[4]; x.fillRect(px - 3, c - 1, 7, 3); x.fillStyle = R[4]; x.fillRect(px, c - 9, 1, 9); x.fillStyle = E[2]; x.fillRect(px - 1, c - 11, 3, 3); }
  }
}

// ---- things painted straight onto walls and floors ----
export const sign = (tx, base, s, bg = S[1], fg = A[2]) => x => { // station name on a wall face; base = pixel row where the wall meets the floor
  const w = textW(s) + 10, px = tx * T; x.fillStyle = INK; x.fillRect(px - 1, base - 21, w + 2, 13); x.fillStyle = bg; x.fillRect(px, base - 20, w, 11);
  x.fillStyle = R[3]; x.fillRect(px, base - 11, w, 2); text(x, s, px + 5, base - 18, fg);
};
export const poster = (px, base, k = 0) => x => {
  const pal = [[E[2], A[2]], [U[1], R[5]], [A[1], E[1]]][k % 3]; x.fillStyle = INK; x.fillRect(px - 1, base - 23, 13, 17); x.fillStyle = pal[0]; x.fillRect(px, base - 22, 11, 15); x.fillStyle = pal[1];
  if (k % 3 === 0) { x.fillRect(px + 4, base - 19, 3, 3); x.fillRect(px + 3, base - 16, 5, 5); x.fillRect(px + 7, base - 20, 1, 5); }
  else if (k % 3 === 1) { x.fillRect(px + 5, base - 20, 1, 7); x.fillRect(px + 2, base - 17, 7, 1); x.fillRect(px + 2, base - 11, 7, 1); }
  else { x.fillRect(px + 2, base - 20, 7, 1); x.fillRect(px + 2, base - 17, 5, 1); x.fillRect(px + 2, base - 15, 7, 1); x.fillRect(px + 2, base - 13, 4, 1); }
  x.clearRect(px + 10, base - 8, 1, 1); x.fillStyle = 'rgba(10,12,17,.3)'; x.fillRect(px, base - 13, 11, 6);
};
export const mosaic = (px, base, w = 46) => x => { // the dawn mosaic
  x.fillStyle = INK; x.fillRect(px - 2, base - 26, w + 4, 24); x.fillStyle = R[3]; x.fillRect(px - 1, base - 25, w + 2, 22);
  for (let yy = 0; yy < 20; yy += 2) for (let xx = 0; xx < w; xx += 2) {
    const dx = xx - w / 2, dy = 17 - yy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = hash2(px + xx, yy, 4);
    let c = d < 8 ? R[6] : d < 10 ? R[5] : Math.sin(a * 16) > 0 ? R[4] : E[2]; if (dy < 2) c = n > 0.5 ? U[1] : U[2]; if (n < 0.13) c = S[2]; else if (n > 0.9) c = d < 10 ? R[5] : R[3];
    x.fillStyle = c; x.fillRect(px + xx, base - 24 + yy, 2, 2);
  }
};
export const stain = (px, py, r, col, a = 0.35, seed = 1) => x => {
  x.fillStyle = col; x.globalAlpha = a;
  for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (Math.hypot(xx, yy * 1.5) < r * (0.55 + nz(NOISE.mid, px + xx * 3 + seed * 50, py + yy * 3) * 0.7)) x.fillRect(px + xx, py + yy, 1, 1);
  x.globalAlpha = 1;
};
export const scrawl = (px, base, s, col = E[2]) => x => { x.globalAlpha = 0.8; text(x, s, px, base - 14, col); x.globalAlpha = 1; };
export const cable = (x0, y0, x1, y1, col = INK) => x => { x.fillStyle = col; const n = Math.abs(x1 - x0) + Math.abs(y1 - y0); for (let i = 0; i <= n; i++) { const t = i / n; x.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5), 1, 1); } };

// Damp that has turned green: a film on still water, runs down the walls, moss where the floor has cracked. spots = [tx, ty, radius] where it is worst
export const damp = (spots, base = 0.1) => (x, map, { w, h, solid, mats }) => {
  const im = x.getImageData(0, 0, w, h), d = im.data, rg = ramp(G), px = new Uint32Array(d.buffer);
  for (let i = 0; i < w; i++) { let top = 0; for (let j = 0; j < h; j++) {
    const k = j * w + i, s = solid[k]; if (s === 1) { top = j; continue; } let f = base; for (const [a, b, r] of spots) f = Math.max(f, 1 - Math.hypot(i - a * T, (j - b * T) * 1.3) / (r * T)); if (f <= 0) continue;
    const big = nz(NOISE.big, i, j), mid = nz(NOISE.mid, i * 2, j * 2), fine = nz(NOISE.fine, i * 2, j * 2), q = k * 4, l = (d[q] + d[q + 1] + d[q + 2]) / 765; let v = -1;
    if (s === 2) { const run = nz(NOISE.mid, i * 5, 40), len = 5 + nz(NOISE.fine, i * 3, 9) * 26 * (0.4 + f), y = j - top; if (run > 0.66 - f * 0.34 && y < len) v = 0.2 + l * 0.8 + (fine - 0.5) * 0.2; }
    else if (mats[k] === M.WATER) { if (mid * 0.6 + big * 0.4 + fine * 0.12 > 0.62 - f * 0.17) v = 0.33 + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.3; }
    else if (mid * 0.75 + fine * 0.25 + (l < 0.13 ? 0.14 : 0) > 0.86 - f * 0.34) v = 0.14 + l * 0.85 + (fine - 0.5) * 0.22;
    if (v >= 0) px[k] = sh(rg, clamp(v, 0.06, 0.6), i, j, 0.4);
  } }
  x.putImageData(im, 0, 0);
};
