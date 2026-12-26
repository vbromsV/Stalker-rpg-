// Blood. It flies the way the blow went, stays where it lands, runs down walls, spreads under the dead and sticks to boots.
import { clamp, nz, NOISE, pick, range } from './util.js';
import { E, G as GR, INK, K, R, S as SL, A, U } from './palette.js';
import { G, burst, matAt } from './game.js';
import { M } from './art/bake.js';
import { canvas, flip, tint } from './art/kit.js';
import { creatures } from './art/creatures.js';
import { sfx } from './audio.js';
import { person } from './art/people.js';

const COATS = [{ coat: U, ci: 1, hat: 'ushanka' }, { coat: SL, ci: 2, hat: 'hood', hatc: SL, hi: 1 }, { coat: GR, ci: 2, hat: 'cap' }, { coat: E, ci: 1, hat: 'kerchief', skirt: 1 }]; // what the Echo wears

// Four shades each: dried, dark, wet, shine.
const RED = [E[0], E[1], E[2], E[3]], KINDS = { lesh: [R[0], R[1], R[2], R[3]], obkhod: [INK, SL[0], E[0], E[1]], vod: [GR[0], E[0], E[1], GR[4]], ghoul: [E[0], '#451419', '#7d2426', '#8f7a3a'], shade: ['#020307', '#05070d', '#0a0d16', '#29313d'], rus: [E[0], E[1], E[2], GR[4]] };
const HOLLOW = ['vod', 'rus', 'lesh', 'shade']; // these leave no body behind
const inkOf = f => KINDS[f?.kind] || RED;
export const fresh = () => { G.gore = { pools: [], drips: [], falls: [], clouds: [] }; };

let CR; // which picture a creature is showing right now
export function foeArt(f) {
  const fr = (f.fr | 0) % 4; if (f.kind === 'bandit') return f.look[f.dir][fr]; if (f.kind === 'echo' && f.st !== 'hunt') return person(COATS[f.coat])[1][0]; const c = (CR ||= creatures())[f.lead ? 'leader' : f.host ? 'host' : f.kind];
  const set = f.kind === 'blind' ? (f.st === 'sleep' ? c.sleep : f.wind > 0 || f.rec > 0.35 ? c.attack : c.walk) : f.kind === 'vod' ? (f.st === 'rise' ? c.rise : f.atk > 0 ? c.attack : c.walk) : c[f.pose] || c.walk;
  return (f.face > 0 ? set.r : set.l)[fr];
}

// ---------- on the ground and on the walls ----------
const solid = (x, y) => { const w = G.world; return x < 0 || y < 0 || x >= w.w || y >= w.h ? 1 : w.solid[(y | 0) * w.w + (x | 0)]; };
const ink = () => { const w = G.world; w.stained ??= G.S.day; return (w.brush ||= w.canvas.getContext('2d')); };
const dry = (x, y) => { const m = matAt(x, y); return m && m !== M.WATER && m !== M.SLUDGE; };
function dot(x, y, c, a = 0.88) { x |= 0; y |= 0; if (!dry(x, y)) return false; const g = ink(); g.globalAlpha = a; g.fillStyle = c; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; return true; }
function soak(x, y) { const w = G.world; (w.soaked ||= new Set()).add((y >> 2) * w.w + (x >> 2)); }
const cloud = (x, y, r, c) => { const l = G.gore.clouds; if (l.length > 40) l.shift(); l.push({ x, y, r, c, t: 5 }); };
function stain(x, y, s, cols, vx = 0, vy = 0) { // one drop landing: a blot, a tail in the direction it flew, now and then a speck beyond
  if (!dry(x, y)) { if (matAt(x, y) && Math.random() < 0.3) cloud(x, y, 2 + s * 2, cols[2]); return; }
  const v = Math.hypot(vx, vy), n = Math.min(5, (v / 32) | 0), ux = v ? vx / v : 0, uy = v ? vy / v : 0, c = pick([cols[1], cols[2], cols[2]]);
  for (let j = 0; j < s; j++) for (let i = 0; i < s + (s > 1 ? 1 : 0); i++) dot(x + i, y + j, c); for (let i = 1; i <= n; i++) dot(x + ux * (i + s), y + uy * (i + s) * 0.7, cols[1], 0.8); if (s > 1) dot(x, y + s, cols[0], 0.7); if (n > 2) dot(x + ux * (n + s + 3), y + uy * (n + s + 3) * 0.7, cols[1], 0.8);
}
function wallDot(x, y, c) { x |= 0; y |= 0; if (solid(x, y) !== 2) return false; const g = ink(); g.globalAlpha = 0.85; g.fillStyle = c; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; return true; }
function wallSplash(x, y, n, cols) {
  for (let i = 0; i < n; i++) { const r = Math.random() ** 1.7 * (5 + n * 0.28), a = range(0, 6.28), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.8, c = pick([cols[1], cols[2], cols[2]]); wallDot(X, Y, c); if (r < 6) { wallDot(X + 1, Y, c); wallDot(X, Y + 1, cols[1]); } }
  for (let i = 0, k = 1 + (n >> 3); i < k && G.gore.drips.length < 60; i++) G.gore.drips.push({ x: x + range(-5, 5), y: y + range(-2, 3), n: range(4, 15), t: range(0, 0.5), c: cols[1], w: cols[2] });
}
export function pool(x, y, r, cols = RED, secs = 2.4) {
  if (!dry(x, y)) { cloud(x, y, r, cols[2]); return; }
  const lobes = [[0, 0, 1]], px = [], sx = range(0, 200), R2 = Math.ceil(r * 1.6); for (let i = 0; i < 3; i++) { const a = range(0, 6.28); lobes.push([Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.32, range(0.4, 0.7)]); }
  for (let j = -R2; j <= R2; j++) for (let i = -R2; i <= R2; i++) { let d = 9; for (const [a, b, k] of lobes) d = Math.min(d, Math.hypot((i - a) / r, (j - b) / (r * 0.58)) / k); d *= 0.78 + nz(NOISE.fine, i + sx, j + sx) * 0.44; if (d < 1) px.push([d, x + i, y + j]); }
  px.sort((a, b) => a[0] - b[0]); if (G.gore.pools.length > 24) flood(G.gore.pools.shift(), 1e9); G.gore.pools.push({ px, i: 0, v: px.length / secs, k: 0, cols, sx });
}
function flood(q, n) { const end = Math.min(q.px.length, q.i + n), c = q.cols; for (; q.i < end; q.i++) { const [d, x, y] = q.px[q.i], v = nz(NOISE.mid, x * 2 + q.sx, y * 3); if (G.world.dead?.has((y | 0) * G.world.w + (x | 0))) continue; if (dot(x, y, d > 0.86 ? c[0] : d > 0.7 || v < 0.42 ? c[1] : v > 0.66 && d < 0.5 && ((x + y) | 0) % 3 === 0 ? c[3] : c[2], 0.92) && d < 0.8) soak(x | 0, y | 0); } }

// ---------- when something is hit ----------
const fling = (x, y, z, a, sp, vz, cols, s) => G.parts.push({ x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75, vz, g: 260, c: pick([cols[1], cols[2], cols[2], cols[3]]), life: 3, wet: cols, s });
export function spray(x, y, z, n, a, cols = RED, sp = 170, cone = 0.5) { if (G.parts.length > 700) n = Math.min(n, 6); for (let i = 0; i < n; i++) { const back = Math.random() < 0.2; fling(x + range(-3, 3), y + range(-1, 1), z + range(-3, 3), a + (back ? Math.PI : 0) + (Math.random() + Math.random() - 1) * (back ? 1 : cone), range(18, back ? sp * 0.45 : sp), range(-20, 75), cols, Math.random() < 0.3 ? 2 : 1); } }
export function struck(f, dmg, a, kb) {
  const cols = inkOf(f); if (!kb) { if (Math.random() < 0.4) stain(f.x + range(-4, 4), f.y + range(-2, 2), 1, cols); return; } // fire does not splash
  if (f.kind === 'moth') burst(f.x, f.y, f.h, 5, ['#dccb9e', '#857256'], 50); const n = Math.round(clamp(9 + dmg * 0.75, 10, 46)); spray(f.x, f.y, f.h * 0.65, n, a, cols, 120 + Math.min(130, dmg * 2)); for (let i = 0; i < 4 + n / 6; i++) stain(f.x + range(-7, 7), f.y + range(-3, 4), Math.random() < 0.4 ? 2 : 1, cols, Math.cos(a) * 60, Math.sin(a) * 60);
  for (let d = 4; d < 52; d += 3) { const X = f.x + Math.cos(a) * d, Y = f.y + Math.sin(a) * d * 0.75, k = solid(X, Y); if (k === 2) { wallSplash(X, Y - range(5, 14), Math.round(n * (1.3 - d / 60)), cols); break; } if (k === 1) break; }
}
export function killed(f, dmg, a, kb) {
  const cols = inkOf(f), hard = !f.boss && f.kind !== 'obkhod' && (f.kind === 'puffer' || f.kind === 'pod' || (kb >= 45 && (f.hp < -f.max * 0.9 || kb >= 165))), r = clamp(5 + f.r * 0.85, 8, 22);
  sfx.gore(hard); spray(f.x, f.y, f.h * 0.6, hard ? 46 : 22, a, cols, hard ? 210 : 130, hard ? 3.1 : 1.3);
  if (hard) { for (let i = 0, n = 5 + (f.r >> 1); i < n; i++) { const t = kb ? a + range(-1.5, 1.5) : range(0, 6.28), s = range(30, 135); G.parts.push({ x: f.x, y: f.y, z: f.h * 0.5, vx: Math.cos(t) * s, vy: Math.sin(t) * s * 0.7, vz: range(50, 130), g: 300, c: pick([cols[1], cols[2], K[1], A[2]]), life: 3, wet: cols, s: Math.random() < 0.4 ? 3 : 2, gib: 1 }); } pool(f.x, f.y, r * 1.15, cols, 0.7); return; }
  if (HOLLOW.includes(f.kind)) { pool(f.x, f.y, r, cols); return; } if (G.gore.falls.length > 20) lie(G.gore.falls.shift());
  G.gore.falls.push({ art: laid(f), x: f.x, y: f.y, vx: Math.cos(a) * kb * 0.85, vy: Math.sin(a) * kb * 0.6, z: f.kind === 'moth' ? 14 : 3, vz: kb ? 38 : 0, t: 0.42, r, cols, n: 0 });
}
export function player(n, a) { const p = G.p; spray(p.x, p.y, 11, Math.round(clamp(5 + n * 0.6, 6, 24)), a, RED, 110, 0.9); }

// ---------- the dead ----------
function laid(f) { // the last picture of it, on its side or on its back, and darker
  const src = foeArt(f), up = !['rat', 'moth', 'wolf', 'puffer', 'dog', 'boar', 'kite', 'bear', 'brood'].includes(f.kind) && f.pose !== 'down', [c, x] = up ? canvas(src.height, src.width) : canvas(src.width, src.height), left = Math.random() < 0.5;
  if (up) { x.translate(left ? 0 : src.height, left ? src.width : 0); x.rotate(left ? -Math.PI / 2 : Math.PI / 2); } else { x.translate(0, src.height); x.scale(1, -1); } x.drawImage(src, 0, 0); const t = tint(c, E[0], 0.34), g = t.getContext('2d'), cols = inkOf(f); g.globalCompositeOperation = 'source-atop';
  for (let i = 0, cx = range(0.35, 0.65) * t.width, cy = range(0.4, 0.7) * t.height; i < 26; i++) { g.fillStyle = pick([cols[1], cols[2]]); g.fillRect((cx + range(-1, 1) * Math.random() * 9) | 0, (cy + range(-1, 1) * Math.random() * 7) | 0, 2, 1); } return Math.random() < 0.5 ? flip(t) : t;
}
function lie(q) { // it has stopped moving: it becomes part of the floor
  if (matAt(q.x, q.y) === M.WATER || matAt(q.x, q.y) === M.SLUDGE) { cloud(q.x, q.y, q.r * 1.4, q.cols[2]); return; }
  const w = G.world, g = ink(), a = q.art, ox = Math.round(q.x - a.width / 2), oy = Math.round(q.y - a.height * 0.72), d = a.getContext('2d').getImageData(0, 0, a.width, a.height).data; w.dead ||= new Set(); pool(q.x, q.y - 1, q.r * 1.4, q.cols, 3.4);
  for (let j = 0; j < a.height; j++) for (let i = 0; i < a.width; i++) { const k = (j * a.width + i) * 4, X = ox + i, Y = oy + j; if (d[k + 3] < 128 || solid(X, Y) === 1) continue; g.fillStyle = `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`; g.fillRect(X, Y, 1, 1); w.dead.add(Y * w.w + X); }
}

// ---------- every frame ----------
function tread(e, dt, hurt) { // the wounded drip, and whoever walks through a pool carries it along
  if (e.tx0 == null) { e.tx0 = e.x; e.ty0 = e.y; return; } const dx = e.x - e.tx0, dy = e.y - e.ty0, d = Math.hypot(dx, dy); if (d < 7) return; e.tx0 = e.x; e.ty0 = e.y; if (d > 40 || e.fly) return;
  const w = G.world; if (w.soaked?.has(((e.y | 0) >> 2) * w.w + ((e.x | 0) >> 2))) e.soles = 12; if (e.soles > 0) { e.soles--; e.foot = !e.foot; const s = e.foot ? 2.5 : -2.5, X = e.x - (dy / d) * s, Y = e.y + (dx / d) * s * 0.7, al = 0.25 + e.soles * 0.055; for (const [i, j] of Math.abs(dx) > Math.abs(dy) ? [[0, 0], [1, 0], [2, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(X + i, Y + j, E[1], al); }
  if (hurt && Math.random() < 0.55) stain(e.x + range(-2, 2), e.y + range(-1, 2), Math.random() < 0.35 ? 2 : 1, inkOf(e));
}
export function tick(dt) {
  const o = G.gore, s = G.S; for (const q of G.parts) if (q.wet) {
    if (q.gib) { q.n = (q.n || 0) + dt; if (q.n > 0.04) { q.n = 0; stain(q.x, q.y, 1, q.wet); } if (solid(q.x, q.y)) { q.vx *= -0.4; q.vy *= -0.4; q.x += q.vx * dt * 2; q.y += q.vy * dt * 2; } if (q.z <= 0 && Math.hypot(q.vx, q.vy) < 9) { for (let j = 0; j < q.s; j++) for (let i = 0; i < q.s; i++) dot(q.x + i, q.y + j, j === q.s - 1 ? q.wet[0] : q.c, 1); q.life = 0; } continue; }
    const k = solid(q.x, q.y); if (k) { if (k === 2 && wallDot(q.x, q.y - q.z, q.c)) { wallDot(q.x + 1, q.y - q.z, q.wet[1]); if (Math.random() < 0.12 && o.drips.length < 60) o.drips.push({ x: q.x, y: q.y - q.z, n: range(3, 10), t: 0, c: q.wet[1], w: q.wet[2] }); } q.life = 0; } else if (q.z <= 0) { stain(q.x, q.y, q.s, q.wet, q.vx * 2, q.vy * 2); q.life = 0; }
  }
  o.pools = o.pools.filter(q => { q.k += dt * q.v; const n = q.k | 0; q.k -= n; flood(q, n); return q.i < q.px.length; });
  o.drips = o.drips.filter(q => { if ((q.t -= dt) > 0) return true; q.t = range(0.05, 0.22); const ok = wallDot(q.x, q.y, q.c); if (ok) wallDot(q.x, q.y + 1, q.w); else dot(q.x, q.y, q.c); q.y++; return ok && --q.n > 0; });
  o.falls = o.falls.filter(q => { q.t -= dt; const X = q.x + q.vx * dt, Y = q.y + q.vy * dt; if (!solid(X, Y) && matAt(X, Y)) { q.x = X; q.y = Y; } q.vx *= 1 - 4 * dt; q.vy *= 1 - 4 * dt; q.z = Math.max(0, q.z + q.vz * dt); q.vz -= 260 * dt; if (!q.z && (q.n -= dt) <= 0) { q.n = 0.03; stain(q.x + range(-4, 4), q.y + range(-2, 1), 2, q.cols); } if (q.t > 0) return true; lie(q); return false; });
  for (const q of o.clouds) { q.t -= dt; q.r += dt * 2.2; } o.clouds = o.clouds.filter(q => q.t > 0);
  for (const f of G.foes) if (!f.hidden) tread(f, dt, f.hp < f.max * 0.55 && !f.fly); if (!G.p.ride) tread(G.p, dt, s.hp < 30);
}
export function clouds(g, view) { for (const q of G.gore.clouds) { g.globalAlpha = Math.min(0.5, q.t * 0.16); g.fillStyle = q.c; const h = q.r * 0.6; for (let j = -h | 0; j <= h; j++) { const w = Math.round(q.r * Math.sqrt(Math.max(0, 1 - (j / h) ** 2)) * (0.8 + nz(NOISE.fine, j * 5, q.x) * 0.4)); if (matAt(q.x, q.y + j) === M.WATER) g.fillRect(Math.round(q.x - w - view.cx), Math.round(q.y + j - view.cy), w * 2, 1); } } g.globalAlpha = 1; }
export function falling(g, view) { return G.gore.falls.map(q => [q.y, () => g.drawImage(q.art, Math.round(q.x - q.art.width / 2 - view.cx), Math.round(q.y - q.art.height * 0.72 - q.z - view.cy))]); }
