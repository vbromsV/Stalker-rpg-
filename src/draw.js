// Puts the world on screen, back to front, then lights it.
import { T, clamp, hash2, dist, lerp, nz, NOISE } from './util.js';
import { S as SL, B, R, G as GR, C, E, X, A, INK } from './palette.js';
import { ITEMS, CROPS } from './data/items.js';
import { G, propArt, matAt, targetTile, held, mapState, ripe } from './game.js';
import { LOOKS } from './maps.js';
import { M } from './art/bake.js';
import { person } from './art/people.js';
import { creatures } from './art/creatures.js';
import { CROPART } from './art/props.js';
import { icons } from './art/icons.js';
import { DOMO } from './art/props2.js';
import { wants, NEED } from './home.js';
import * as FR from './front.js';
import { wants as roadWants } from './roads.js';
import { wants as placeWants } from './places.js';
import { wants as loreWants } from './lore.js';
import { wants as cityWants } from './capital.js';
import { carArt, leverArt, cartArt } from './art/props3.js';
import { sprite, canvas, text, textW, tint } from './art/kit.js';
import { MARKS } from './data/deep.js';
import { fires, lures } from './deep.js';
import * as SF from './surface.js';
import { clouds, falling, foeArt } from './gore.js';
import * as WL from './wild.js';
import { view, sx, gx, beginLight, drawLight, cast, present } from './render.js';

export const ICON = icons();
// A weapon that has been somewhere shows it: scratches, then tally marks, then a line of gold.
export function iconOf(it) {
  const n = it.mem?.s || 0; if (!n) return ICON[it.id]; const k = it.id + '~' + n; if (ICON[k]) return ICON[k]; const [c, x] = canvas(16, 16); x.drawImage(ICON[it.id], 0, 0); const d = x.getImageData(0, 0, 16, 16).data, solid = (a, b) => a >= 0 && b >= 0 && a < 16 && b < 16 && d[(b * 16 + a) * 4 + 3] > 40 && d[(b * 16 + a) * 4] + d[(b * 16 + a) * 4 + 1] > 70;
  const spots = []; for (let b = 1; b < 15; b++) for (let a = 1; a < 15; a++) if (solid(a, b) && solid(a + 1, b) && solid(a, b + 1)) spots.push([a, b]); spots.sort((a, b) => hash2(a[0], a[1], 8) - hash2(b[0], b[1], 8)); const put = (l, col) => { x.fillStyle = col; for (const [a, b] of l) x.fillRect(a, b, 1, 1); };
  put(spots.slice(0, 2 + n), '#e2e4d4'); put(spots.slice(5, 6 + n), '#2c130f'); if (n > 1) put(spots.slice(9, 12), R[3]); if (n > 2) put(spots.slice(12, 18), R[5]); return (ICON[k] = c);
}
const DM = DOMO(), CR = creatures(), CART = cartArt(), crop = {}, soilArt = {}, white = new Map();
const cropArt = (id, s) => ((crop[id] ||= [0, 1, 2, 3].map(i => CROPART[id](i)))[s]);
const whiteOf = s => { let w = white.get(s); if (!w) { w = tint(s, '#f4ead2', 0.85); white.set(s, w); } return w; };
function soil(mask, wet) { // mask: which neighbours are also turned
  const k = mask + (wet ? 16 : 0); return (soilArt[k] ||= sprite(16, 16, g => {
    const c = wet ? ['#130d0c', '#1f1512', '#2b1d18', '#38281f'] : ['#1f1512', '#36251d', '#4b3428', '#634735']; const l = mask & 8 ? 0 : 1, r = mask & 2 ? 16 : 15, t = mask & 1 ? 0 : 1, b = mask & 4 ? 16 : 15; g.r(l, t, r - l, b - t, c[1]);
    for (let y = 1; y < 16; y += 5) { if (y < t || y + 3 > b) continue; g.r(l + (l ? 1 : 0), y, r - l - (l ? 1 : 0) - (r < 16 ? 1 : 0), 2, c[2]); for (let x = l; x < r; x++) if (hash2(x, y, k) > 0.66) g.p(x, y, c[3]); g.r(l, y + 3, r - l, 1, c[0]); }
    if (t) g.r(1, 1, 14, 1, c[0]); if (l) g.clr(0, 0, 1, 1); if (!(mask & 9)) g.clr(1, 1); if (!(mask & 3)) g.clr(14, 1); if (!(mask & 12)) g.clr(1, 14); if (!(mask & 6)) g.clr(14, 14);
  }, { line: false }));
}
const put = (s, x, y) => sx.drawImage(s, Math.round(x - view.cx), Math.round(y - view.cy));
const shadow = (x, y, w) => { sx.fillStyle = 'rgba(6,8,12,.42)'; const X = Math.round(x - view.cx), Y = Math.round(y - view.cy); sx.fillRect(X - w + 2, Y - 2, w * 2 - 4, 3); sx.fillRect(X - w, Y - 1, w * 2, 1); };
export function look() { const s = G.S, o = { ...LOOKS.player }; if (s.maskOn) o.mask = 1; if (s.body?.id === 'rig') Object.assign(o, { coat: GR, ci: 2, armor: 1, hat: 'hood', hatc: GR, hi: 2 }); else if (s.body?.id === 'coat') Object.assign(o, { coat: SL, ci: 4 }); else if (s.body?.id === 'hazmat') Object.assign(o, { coat: A, ci: 1, hat: 'hood', hatc: A, hi: 1 }); else if (s.body?.id === 'furcoat') Object.assign(o, { coat: B, ci: 2 }); return o; }

export function draw() {
  const s = G.S, w = G.world, m = G.map, { cx, cy } = view, t = G.time; sx.fillStyle = '#07090d'; sx.fillRect(0, 0, view.w, view.h);
  { const a = Math.max(0, cx), b = Math.max(0, cy), ww = Math.min(w.w - a, view.w - (a - cx)), hh = Math.min(w.h - b, view.h - (b - cy)); if (ww > 0 && hh > 0) sx.drawImage(w.canvas, a, b, ww, hh, a - cx, b - cy, ww, hh); }
  // light
  const night = m.safe && (s.min > 1320 || s.min < 340) ? 0.62 : 1, eyes = m.safe ? 1 : 1 + (s.perks.eyes ? 0.55 : 0) + (s.trait === 'night' ? 0.35 : 0) + (s.buffs.eyes ? 0.9 : 0); beginLight((SF.here() ? SF.amb() : m.amb).map(v => v * night * eyes));
  water(t); clouds(sx, view); const ms = mapState(m.id);
  for (const k in ms.soil) { const [x, y] = k.split(',').map(Number); if (x * T < cx - 16 || y * T < cy - 16 || x * T > cx + view.w || y * T > cy + view.h) continue; const n = (a, b) => (ms.soil[x + a + ',' + (y + b)] ? 1 : 0); put(soil(n(0, -1) | (n(1, 0) << 1) | (n(0, 1) << 2) | (n(-1, 0) << 3), ms.soil[k].w), x * T, y * T); }
  const list = [];
  for (const q of G.props) { const a = q.art[0]; if (q.x + a.width < cx || q.x - a.width > cx + view.w || q.y < cy - 8 || q.y - a.height - 40 > cy + view.h) { const l = q.light; if (!l || l.x + l.r < cx || l.x - l.r > cx + view.w || l.y + l.r < cy - 60 || l.y - l.r > cy + view.h + 60) continue; } if (q.def.flat) propDraw(q, t); else list.push([q.def.hang ? q.y + 9000 : q.y, () => (q.p === 'car' ? carDraw(q, t) : propDraw(q, t))]); }
  for (const c of G.carts) list.push([c.y, () => cartDraw(c, t)]);
  for (const d of G.drops) list.push([d.y, () => { shadow(d.x, d.y + 1, 5); const ic = d.inst ? iconOf(d.inst) : ICON[{ caps: 'cap' }[d.id] || d.id]; sx.drawImage(ic, Math.round(d.x - 6 - cx), Math.round(d.y - 11 - d.z - Math.sin(t * 4 + d.x) * 1.2 - cy), 12, 12); }]);
  for (const k in ms.soil) { const so = ms.soil[k]; if (!so.crop) continue; const [x, y] = k.split(',').map(Number), c = CROPS[so.crop], st = ripe(so) ? 3 : Math.min(2, Math.floor((so.d / c.days) * 3)), a = cropArt(so.crop, st); list.push([y * T + 13, () => { put(a, x * T, y * T + 15 - a.height); if (ripe(so) && Math.sin(t * 3 + x) > 0.96) { gx.fillStyle = '#fff2c4'; gx.fillRect(Math.round(x * T + 8 - cx), Math.round(y * T - 2 - cy), 1, 1); } }]); if (c.glow && st > 0) drawLight(x * T + 8, y * T + 6, 20 + st * 11, C[4], 0.2 + st * 0.11); }
  for (const n of G.npcs) if (Math.abs(n.x - cx - view.w / 2) < view.w / 2 + 30 && n.y > cy - 10 && n.y < cy + view.h + 50) list.push([n.y + (n.carried ? 1 : 0), () => npcDraw(n, t)]); for (const f of G.foes) if (!SF.covered(f)) list.push([f.kind === 'moth' || f.kind === 'kite' ? f.y + 20 : f.y, () => foeDraw(f, t)]); list.push(...SF.extras(sx, gx, view, drawLight, t)); if (!G.title && !G.p.ride) list.push([G.p.y, () => playerDraw(t)]);
  for (const q of lures()) list.push([q.y, () => { shadow(q.x, q.y, 5); sx.drawImage(ICON.lure, Math.round(q.x - 6 - cx + Math.sin(t * 60)), Math.round(q.y - 12 - cy), 12, 12); drawLight(q.x, q.y - 5, 40, R[4], 0.35 + Math.sin(t * 12) * 0.12); }]);
  for (const q of fires()) { const k = clamp(q.t, 0, 1) * (0.86 + Math.sin(t * 13 + q.x) * 0.09 + Math.sin(t * 29) * 0.05); drawLight(q.x, q.y - 4, 118, '#e0792c', 0.95 * k); drawLight(q.x, q.y, 46, '#ffd27a', 0.6 * k); }
  for (const g of G.globs) list.push([g.y + 10, () => { shadow(g.x, g.y, 4); if (g.toss) { sx.save(); sx.translate(Math.round(g.x - cx), Math.round(g.y - g.z - cy)); sx.rotate(t * 11); sx.drawImage(ICON[g.toss], -6, -6, 12, 12); sx.restore(); if (g.toss === 'firebottle') drawLight(g.x, g.y - g.z, 44, R[5], 0.7); return; } sx.fillStyle = g.wet ? C[3] : X[0]; sx.fillRect(Math.round(g.x - 3 - cx), Math.round(g.y - g.z - 3 - cy), 6, 6); sx.fillStyle = g.wet ? C[5] : X[1]; sx.fillRect(Math.round(g.x - 2 - cx), Math.round(g.y - g.z - 3 - cy), 3, 3); drawLight(g.x, g.y - g.z, 26, g.wet ? C[4] : X[1], 0.6); }]);
  list.push(...falling(sx, view)); list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
  for (const q of G.parts) { const n = q.s || (q.life > 0.35 ? 2 : 1); sx.fillStyle = q.c; sx.fillRect(Math.round(q.x - cx), Math.round(q.y - q.z - cy), n, n); }
  for (const b of G.shots) { const c = b.gold ? '#fff0b0' : b.me ? '#efb85a' : '#d4513d', n = b.gold ? 14 : 8; gx.fillStyle = c; for (let i = 0; i < n; i++) { gx.globalAlpha = 1 - i / n; gx.fillRect(Math.round(b.x - Math.cos(b.a) * i - cx), Math.round(b.y - 9 - Math.sin(b.a) * i - cy), 1, 1); } gx.globalAlpha = 1; drawLight(b.x, b.y - 6, b.gold ? 34 : 18, c, 0.4); }
  SF.weather(sx, view, t); if (G.fish) line(t);
  if (!G.title) { target(); torch(t); } for (const f of G.flashes) drawLight(f.x, f.y, f.r, f.col, f.k * (f.t / f.m), f.pts);
  dust(t); FR.draw(); labels(t);
  const low = clamp(1 - s.hp / 35, 0, 1) * (0.35 + Math.sin(t * 4) * 0.12); present({ time: t, rad: G.title ? 0 : Math.min(9, G.radNow) * (s.maskOn ? 0.6 : 1), hurt: Math.max(G.hurt * 0.85, G.title ? 0 : low), dark: G.fade });
}
function propDraw(q, t) {
  const n = q.art.length, st = q.placed || q.fixed ? (q.fixed || q.on ? 1 : 0) : 1; let f = 0; if (n > 1) f = q.p === 'plate' ? (q.full ? 1 : G.S.h.wall.days ? 0 : 2) : q.p === 'rack' ? q.job || 0 : q.p === 'pigpen' ? ((t * 0.9) | 0) % n : q.p === 'fish' ? ((t * 1.4) | 0) % n : !st ? 0 : q.p === 'fire' ? ((t * 9 + q.x) | 0) % n : ((t * (q.p === 'fan' ? 16 : 5)) | 0) % n; const a = q.art[f], h = q.def.hang || 0, x = q.x - (a.width >> 1) + (q.jolt > 0 ? Math.round(Math.sin(t * 90)) : 0), y = q.y - a.height - h - (q.def.up || 0) + (h ? 12 : 0);
  let k = 1; const l = q.light; if (SF.shut(q)) k = 0; if (q.flick && k) k = Math.sin(t * 2.3 + q.x) > 0.55 && Math.sin(t * 31) > 0 ? 0.15 : 1; if (l) { if (l.kind === 'fire') k = 0.84 + Math.sin(t * 11 + q.x) * 0.07 + Math.sin(t * 23) * 0.05; if (q.placed && !q.on && (NEED[q.p] || q.p === 'still')) k = 0; if (G.S.min > 1320 && G.map.safe && (q.p === 'bulb' || q.p === 'hlit')) k *= 0.45; drawLight(l.x, l.y - (l.beam ? 14 : q.def.hang ? 2 : 0), l.r, l.col, l.k * k, l.pts, !!l.beam); }
  if (q.def.tree && q.def.solid) { shadow(q.x, q.y, a.width * 0.32 | 0); if (SF.behind(q)) sx.globalAlpha = 0.42; }
  if (!q.def.flat && !h && q.def.solid && !q.def.tree && q.p !== 'gate' && q.p !== 'crack' && q.p !== 'ladder' && q.p !== 'hatch') shadow(q.x, q.y, Math.min(a.width >> 1, -q.def.solid[0] + 1)); if (q.def.over && G.p.y < q.y && G.p.y > y && Math.abs(G.p.x - q.x) < a.width / 2) sx.globalAlpha = 0.38; put(a, x, y); sx.globalAlpha = 1;
  if (h) { sx.fillStyle = INK; for (let i = 0; i < 26; i++) { sx.globalAlpha = 1 - i / 26; sx.fillRect(Math.round(q.x - 1 - view.cx), Math.round(y - 1 - i - view.cy), 1, 1); } sx.globalAlpha = 1; } const g = q.def.glow; if (g && k > 0.1) { gx.globalAlpha = 0.6 * k; gx.fillStyle = g[4]; gx.fillRect(Math.round(x + g[0] - view.cx), Math.round(y + g[1] - view.cy), g[2], g[3]); gx.globalAlpha = 1; }
  if (q.def.glows) q.def.glows.forEach((g, i) => { gx.globalAlpha = q.def.twinkle ? 0.14 + 0.12 * Math.sin(t * 1.7 + i * 2.1) : 0.6 * k; gx.fillStyle = g[4]; gx.fillRect(Math.round(x + g[0] - view.cx), Math.round(y + g[1] - view.cy), g[2], g[3]); gx.globalAlpha = 1; });
}
function water(t) {
  const { cx, cy } = view; for (let y = cy >> 4; y <= (cy + view.h) >> 4; y++) for (let x = cx >> 4; x <= (cx + view.w) >> 4; x++) for (let k = 0; k < 2; k++) { const px = x * T + ((hash2(x, y, k) * 13) | 0), py = y * T + ((hash2(x, y, k + 5) * 15) | 0), m = matAt(px, py); if (m !== M.WATER && m !== M.SLUDGE) continue; const p = Math.sin(t * 1.3 + hash2(x, y, k + 9) * 30); if (p < 0.25) continue; const w = Math.round(2 + p * 5), of = Math.round(Math.sin(t * 0.6 + y) * 3); if (matAt(px + of + w, py) !== m || matAt(px + of, py) !== m) continue; sx.fillStyle = m === M.WATER ? (p > 0.85 ? C[4] : C[3]) : X[0]; sx.fillRect(px + of - cx, py - cy, w, 1); }
}
function npcDraw(n, t) {
  if (n.domo) { const a = DM.r[(t * 3 | 0) % 4]; shadow(n.x, n.y, 6); put(a, n.x - 8, n.y - 16); gx.fillStyle = '#efb85a'; for (const e of [5, 10]) gx.fillRect(Math.round(n.x - 8 + e - view.cx), Math.round(n.y - 9 - view.cy), 2, 1); return; }
  if (n.guard || (n.own && n.hp <= 0)) { guardDraw(n, t); return; }
  if (n.cat) { const set = n.go ? CR.cat.walk : CR.cat.sit, a = (n.face === 3 ? set.l : set.r)[(n.fr | 0) % 4]; shadow(n.x, n.y, 7); put(a, n.x - 9, n.y - 13); return; } const a = person(lookOf(n))[n.face][n.go ? (n.fr | 0) % 4 : 0], small = LOOKS[n.id].small, ghost = n.id === 'soldier'; if (ghost) { const d = dist(n.x, n.y, G.p.x, G.p.y); sx.globalAlpha = clamp(0.35 + d / 260, 0, 0.8); } else shadow(n.x, n.y, 6);
  if (small) { const X = Math.round(n.x - 7 - view.cx), Y = Math.round(n.y - 21 - view.cy); sx.drawImage(a, X, Y, 15, 22); } else put(n.hit > 0 ? whiteOf(a) : a, n.x - 9, n.y - 25); sx.globalAlpha = 1; if (n.own && !n.walk && n.hp < n.max) { const X = Math.round(n.x - view.cx), Y = Math.round(n.y - view.cy); gx.fillStyle = '#1b2a20'; gx.fillRect(X - 8, Y - 32, 16, 2); gx.fillStyle = '#73935c'; gx.fillRect(X - 8, Y - 32, Math.round((16 * n.hp) / n.max), 2); }
  if (G.S && wantsYou(n.id)) { const y = n.y - 37 + Math.sin(t * 3) * 1.5; gx.fillStyle = R[5]; gx.fillRect(Math.round(n.x - 1 - view.cx), Math.round(y - view.cy), 2, 5); gx.fillRect(Math.round(n.x - 1 - view.cx), Math.round(y + 6 - view.cy), 2, 2); }
}
const masked = {}, lookOf = n => (n.mask ? (masked[n.id] ||= { ...LOOKS[n.id], mask: 1 }) : LOOKS[n.id]);
function cartDraw(c, t) { // a caravan's cart, with its lantern
  const gone = c.hp <= 0, a = CART[(c.r | 0) % 4], X = Math.round(c.x - view.cx), Y = Math.round(c.y - view.cy), bob = c.v > 6 && Math.sin(t * 11) > 0.6 ? 1 : 0; shadow(c.x, c.y, 24); sx.save(); sx.translate(X, Y); if (c.dir < 0) sx.scale(-1, 1); if (gone) sx.rotate(0.22); sx.drawImage(a, -27, -39 - bob); sx.restore(); if (gone) return;
  const k = 0.88 + Math.sin(t * 9 + c.x) * 0.08, lx = c.x - c.dir * 21; gx.globalAlpha = 0.6 * k; gx.fillStyle = R[6]; gx.fillRect(Math.round(lx - 2 - view.cx), Y - 33 - bob, 3, 4); gx.globalAlpha = 1; drawLight(lx, c.y - 26, 82, R[5], 0.62 * k);
}
let carDir = 1;
function carDraw(q, t) { // the handcar, whoever stands on it, and the lever between them
  const c = G.S.car, a = carArt(c), sp = Math.abs(c.v || 0), ride = G.p.ride, X = q.x - 30, Y = q.y - 39 - (sp > 90 && Math.sin(t * 38) > 0.55 ? 1 : 0); if (c.v) carDir = Math.sign(c.v); shadow(q.x, q.y, 27); put(a, X, Y); if (!c.ok) return; const k = c.hp > 0 ? Math.round(Math.sin(c.ph || 0) * 2) : 2;
  if (ride) playerDraw(t); put(leverArt[k + 2], X + 11, Y + 6); if (c.lamp && c.hp > 0) { const h = c.plate ? 7 : 19; for (const s of ride ? [carDir] : [-1, 1]) { const x = q.x + s * 27, y = Y + h; gx.globalAlpha = 0.8; gx.fillStyle = '#fff0c0'; gx.fillRect(Math.round(x - 1 - view.cx), Math.round(y - 1 - view.cy), 2, 2); gx.globalAlpha = 1; if (!ride) drawLight(x, q.y - 12, 58, '#ffe2a8', 0.32); else for (const [w, r, l] of [[0.34, 250, 0.4], [0.17, 380, 0.62]]) { const m = s > 0 ? 0 : Math.PI; drawLight(x, q.y - 9, r, '#ffe2a8', l, cast(G.world, x, q.y - 9, r, m - w, m + w, 22), true); } } }
}
function guardDraw(n, t) { // somebody from home with a gun in their hands
  const a = person(LOOKS[n.id])[n.face][0], X = Math.round(n.x - view.cx), Y = Math.round(n.y - view.cy) - (n.carried ? 22 : 0); if (n.hp <= 0) { sx.save(); sx.translate(X, Y - 5); sx.rotate(-Math.PI / 2); sx.drawImage(a, -9, -13); sx.restore(); return; }
  shadow(n.x, n.y, 6); if (n.face === 1) weapon('nagan', n.x, n.y, n.aim, true, 0); put(n.hit > 0 ? whiteOf(a) : a, n.x - 9, n.y - 25); if (n.face !== 1) weapon('nagan', n.x, n.y, n.aim, false, 0); if (n.hp < n.max) { gx.fillStyle = '#1b2a20'; gx.fillRect(X - 8, Y - 32, 16, 2); gx.fillStyle = '#73935c'; gx.fillRect(X - 8, Y - 32, Math.round((16 * n.hp) / n.max), 2); }
}
function wantsYou(id) { const { q, flags: f } = G.S; return wants(id) || cityWants(id) || roadWants(id) || placeWants(id) || loreWants(id) || (id === 'zoya' && !q.soil) || (id === 'matvei' && (!f.armed || (q.air === 2 && !q.west) || (q.west === 1 && G.westReady()))) || (id === 'vesna' && (!q.quiet || (q.quiet === 1 && f.tape))) || (id === 'anya' && f.market && !f.anya); }
function foeDraw(f, t) {
  if (f.hidden && f.kind !== 'vod' && f.kind !== 'rus') return; if (f.shield && f.dir === 1) put(propArt('shield11')[0], f.x - 5, f.y - 25); if (f.hidden) { if (f.seen) { sx.fillStyle = C[4]; for (let i = 0; i < 3; i++) { const r = ((t * 18 + i * 9) % 27) + 4; for (let a = 0; a < 6.28; a += 0.35) if (Math.sin(a * 3 + i) > -0.2) sx.fillRect(Math.round(f.x + Math.cos(a) * r - view.cx), Math.round(f.y + Math.sin(a) * r * 0.45 - view.cy), 2, 1); } } return; }
  let dy = 0; const a = foeArt(f); if (f.kind === 'bandit' && (f.st === 'hunt' || f.q)) weapon(f.gun, f.x, f.y, f.aim, f.dir === 1, 0); if (f.kind === 'moth') dy = 14 + Math.sin(t * 5 + f.hx) * 3; if (f.kind === 'kite') dy = f.z || 0;
  if (f.kind !== 'vod' && f.kind !== 'rus' && f.kind !== 'kite') shadow(f.x, f.y, f.r); put(f.hit > 0 ? whiteOf(a) : a, f.x - (a.width >> 1), f.y - a.height + 1 - dy); if (f.kind === 'bandit' && (f.st === 'hunt' || f.q) && f.dir !== 1) weapon(f.gun, f.x, f.y, f.aim, false, 0);
  if (f.band && f.dir !== 1) { sx.fillStyle = f.band; sx.fillRect(Math.round(f.x - view.cx) + (f.dir === 3 ? -3 : -5), Math.round(f.y - view.cy) - 14, 3, 2); }
  if (f.shield && f.dir !== 1) put(propArt('shield11')[0], f.x + (f.dir === 2 ? 1 : f.dir === 3 ? -14 : -7), f.y - 20);
  if (WL.mine(f)) eyes8(f);
  // eyes in the dark
  gx.fillStyle = f.kind === 'rat' ? '#7a1f18' : f.kind === 'moth' ? '#8a5a20' : '#8a8630'; const X0 = Math.round(f.x - view.cx), Y0 = Math.round(f.y - view.cy); if (f.kind === 'rat') gx.fillRect(X0 + (f.face > 0 ? 6 : -7), Y0 - 7, 1, 1); else if (f.kind === 'moth') { gx.fillRect(X0 - 1, Y0 - 13 - Math.round(dy), 1, 1); gx.fillRect(X0 + 1, Y0 - 13 - Math.round(dy), 1, 1); } else if (f.kind === 'vod') { const up = f.st === 'rise' ? 14 : 0; gx.fillRect(X0 - 12, Y0 - 35 + up, 4, 4); gx.fillRect(X0 + 9, Y0 - 35 + up, 4, 4); drawLight(f.x, f.y - 20, 60, X[0], 0.4); }
  else if (f.kind === 'lesh') { if (f.pose !== 'still') { gx.fillStyle = X[1]; gx.fillRect(X0 - 4, Y0 - 56, 1, 1); gx.fillRect(X0 + 4, Y0 - 56, 1, 1); } } else if (f.kind === 'wolf') { gx.fillStyle = '#e0a53e'; gx.fillRect(X0 + (f.face > 0 ? 15 : -17), Y0 - (f.pose === 'low' ? 15 : 23), 2, 1); } else if (f.kind === 'kik') { if (f.pose !== 'shy') { gx.fillStyle = '#b8402f'; gx.fillRect(X0 + (f.face > 0 ? 3 : -5), Y0 - 25, 2, 1); } } else if (f.kind === 'rus') drawLight(f.x, f.y - 22, 74, C[4], f.mad ? 0.5 : 0.38);
  if (f.mark) { const c = MARKS[f.mark].c; drawLight(f.x, f.y - f.h * 0.6, 44, c, 0.5 + Math.sin(t * 3 + f.hx) * 0.08); const y = Y0 - f.h - 23 - dy; gx.fillStyle = c; gx.fillRect(X0 - 1, y, 3, 1); gx.fillRect(X0 - 2, y + 1, 5, 1); gx.fillRect(X0 - 1, y + 2, 3, 1); gx.fillRect(X0, y + 3, 1, 1); if (f.key) { gx.fillStyle = R[6]; gx.fillRect(X0 + 5, y, 2, 2); gx.fillRect(X0 + 7, y + 1, 3, 1); } }
  if (f.kind === 'obkhod') { const lx = f.x + (f.face > 0 ? -12 : 12), ly = f.y - 16; gx.fillStyle = R[5]; gx.fillRect(Math.round(lx - 2 - view.cx), Math.round(ly - 1 - view.cy), 4, 5); drawLight(lx, f.y - 9, 150, '#e8a24a', 0.9); gx.fillStyle = E[3]; gx.fillRect(X0 + (f.face > 0 ? 0 : -1), Y0 - 38, 1, 1); gx.fillRect(X0 + (f.face > 0 ? 3 : -4), Y0 - 38, 1, 1); } else if (f.kind === 'puffer') drawLight(f.x, f.y - 7, f.fuse > 0 ? 60 : 24, X[1], f.fuse > 0 ? 0.6 + Math.sin(t * 50) * 0.35 : 0.3); else if (f.kind === 'pod') drawLight(f.x, f.y - 14, 34, X[0], f.st === 'hunt' ? 0.5 : 0.22);
  if (SF.mine(f)) { const e = { dog: [12, 17], boar: [16, 22], bear: [f.pose === 'walk' || !f.pose ? 28 : 6, f.pose === 'walk' || !f.pose ? 36 : 53] }[f.kind]; if (e && SF.daylight() < 0.5) { gx.fillStyle = f.kind === 'dog' ? '#c08a2e' : '#b8402f'; gx.fillRect(X0 + (f.face > 0 ? e[0] : -e[0] - 1), Y0 - e[1], f.kind === 'dog' ? 1 : 2, 1); } }
  if (f.burn > 0) drawLight(f.x, f.y - 8, 54, R[4], 0.6 + Math.sin(t * 27) * 0.12);
  if (f.hp < f.max && !f.boss) { gx.fillStyle = '#3a1016'; gx.fillRect(X0 - 8, Y0 - f.h - 16 - dy, 16, 2); gx.fillStyle = '#b8402f'; gx.fillRect(X0 - 8, Y0 - f.h - 16 - dy, Math.round((16 * f.hp) / f.max), 2); }
  if (f.st === 'sleep' && (t * 0.7 + f.hx) % 3 < 1.6 && dist(f.x, f.y, G.p.x, G.p.y) < 100) text(gx, 'z', X0 + 9, Y0 - 26 - Math.round(((t * 0.7 + f.hx) % 3) * 4), '#5a6470'); if (f.aimT > 0) { gx.fillStyle = '#d4513d'; gx.fillRect(X0 - 1, Y0 - 34, 2, 4); gx.fillRect(X0 - 1, Y0 - 29, 2, 1); }
}
function eyes8(f) {
  const X0 = Math.round(f.x - view.cx), Y0 = Math.round(f.y - view.cy), at = (x, y, c, n = 1) => { gx.fillStyle = c; gx.fillRect(X0 + (f.face > 0 ? x : -x - n), Y0 - y, n, n); };
  if (f.kind === 'ghoul' && f.st === 'hunt') at(7, 24, '#a8a06a'); else if (f.kind === 'brood') at(21, 19 - (f.pose === 'eat' ? 5 : 0), '#b8402f', 2); else if (f.kind === 'scav') at(f.pose === 'eat' ? 8 : 4, f.pose === 'eat' ? 19 : 37, '#c08a2e'); else if (f.kind === 'shade') { at(-2, 39, '#4a5560'); at(2, 39, '#4a5560'); }
}
function weapon(id, x, y, a, behind, kick = 0, rot = 0) { const ic = id.id ? iconOf(id) : ICON[id]; sx.save(); sx.translate(Math.round(x + Math.cos(a) * (6 - kick) - view.cx), Math.round(y - 9 + Math.sin(a) * (4 - kick) - view.cy)); sx.rotate(a + rot); if (Math.cos(a) < 0) sx.scale(1, -1); sx.drawImage(ic, -5, -8); sx.restore(); }
function playerDraw(t) {
  const p = G.p, s = G.S, a = person(look())[p.dir][p.moving ? (p.fr | 0) % 4 : 0], h = held(), it = h && ITEMS[h.id], y = p.y + (p.inWater ? 3 : 0) - (p.ride ? 19 : 0); if (!p.ride) shadow(p.x, p.y, 6); const up = p.dir === 1, gun = it && it.t === 'gun';
  const hand = () => { if (G.fish) weapon('rod', p.x, y - 3, p.aim, up, 0, Math.cos(p.aim) < 0 ? 0.6 : -0.1); else if (p.act) { const k = clamp(p.act.t / p.act.dur, 0, 1), ic = h && h.id === p.act.id ? iconOf(h) : ICON[p.act.id], can = p.act.id === 'can', sw = can ? 0.3 : lerp(-1.5, 1.15, k < 0.35 ? 0 : k < 0.65 ? (k - 0.35) / 0.3 : 1), left = Math.cos(p.act.a) < 0; sx.save(); sx.translate(Math.round(p.x + Math.cos(p.act.a) * 6 - view.cx), Math.round(y - 9 + Math.sin(p.act.a) * 5 - view.cy)); sx.rotate(p.act.a + (left ? -sw : sw)); if (left) sx.scale(1, -1); if (!can) sx.rotate(Math.PI / 4); sx.drawImage(ic, -3, -13); sx.restore(); } else if (gun) weapon(h, p.x, y, p.aim, up, p.kick > 0 ? 3 : 0, p.reload > 0 ? 0.7 : 0); else if (it && it.t === 'melee') { sx.save(); sx.translate(Math.round(p.x + (p.dir === 3 || p.dir === 1 ? -5 : 5) - view.cx), Math.round(y - 7 - view.cy)); if (p.dir === 3) sx.scale(-1, 1); sx.drawImage(iconOf(h), -3, -12); sx.restore(); } else if (it && ['seed', 'food', 'place'].includes(it.t) && p.dir !== 1) sx.drawImage(ICON[h.id], Math.round(p.x + (p.dir === 3 ? -13 : p.dir === 2 ? 4 : -5) - view.cx), Math.round(y - 13 - view.cy), 10, 10); };
  if (up) hand(); const cut = p.inWater ? 21 : 26; if (!(p.inv > 0 && p.hit <= 0 && (t * 18) % 2 < 0.7)) sx.drawImage(p.hit > 0 ? whiteOf(a) : a, 0, 0, 18, cut, Math.round(p.x - 9 - view.cx), Math.round(y - 25 - view.cy), 18, cut); if (!up) hand(); if (p.reload > 0) { const X0 = Math.round(p.x - 9 - view.cx), Y0 = Math.round(y - 33 - view.cy); gx.fillStyle = '#29313d'; gx.fillRect(X0, Y0, 18, 2); gx.fillStyle = '#c9a980'; gx.fillRect(X0, Y0, Math.round(18 * (1 - p.reload / p.reloadMax)), 2); }
}
function line(t) { // the fishing line, hanging slack down to the float
  const f = G.fish, p = G.p, c = Math.cos(p.aim), ax = p.x + c * 14 - view.cx, ay = p.y - 24 + Math.sin(p.aim) * 4 - view.cy, low = f.st === 'bite' ? 4 : f.nib > 0 ? 2 : 0, bx = f.x - view.cx, by = f.y - view.cy + low + (low ? 0 : Math.sin(t * 2) * 1.2); sx.fillStyle = 'rgba(220,214,190,.55)'; for (let i = 0; i <= 26; i++) { const k = i / 26; sx.fillRect(Math.round(ax + (bx - ax) * k), Math.round(ay + (by - ay) * k + Math.sin(k * Math.PI) * (f.st === 'wait' ? 7 : 0)), 1, 1); }
  if (low < 4) { sx.fillStyle = E[3]; sx.fillRect(Math.round(bx) - 1, Math.round(by) - 2, 3, 2); sx.fillStyle = SL[8]; sx.fillRect(Math.round(bx) - 1, Math.round(by), 3, 1); } sx.fillStyle = C[4]; const r = low === 4 ? 4 + ((t * 14) % 8) : 3; for (let a = 0; a < 6.28; a += 0.5) sx.fillRect(Math.round(bx + Math.cos(a) * r), Math.round(by + 2 + Math.sin(a) * r * 0.4), 1, 1);
  if (f.st === 'bite') { gx.fillStyle = R[5]; gx.fillRect(Math.round(p.x - 1 - view.cx), Math.round(p.y - 41 - view.cy), 3, 7); gx.fillRect(Math.round(p.x - 1 - view.cx), Math.round(p.y - 32 - view.cy), 3, 2); }
}
function target() { // the soft outline round the tile in front of you
  if (!G.target) return; const [tx, ty] = G.target, X0 = tx * T - view.cx, Y0 = ty * T - view.cy, h = held(), it = h && ITEMS[h.id]; if (!it) return; const cx = tx * T + 8, cy = ty * T + 8, so = mapState(G.map.id).soil[tx + ',' + ty]; let ok = false; if (it.act === 'till') ok = matAt(cx, cy) === M.DIRT && !so; else if (it.act === 'water') ok = so && !so.w; else if (it.t === 'seed') ok = so && !so.crop; else if (it.act === 'mine') ok = G.props.some(q => (q.def.use === 'mine' || q.placed) && Math.abs(q.x - cx) < 22 && Math.abs(q.y - 7 - cy) < 18); else if (it.t === 'place') ok = G.map.id === 'home' && !!matAt(cx, cy);
  const c = ok ? '#6b6750' : '#24282f'; gx.fillStyle = c; for (const [x, y, w, hh] of [[1, 0, 14, 1], [1, 15, 14, 1], [0, 1, 1, 14], [15, 1, 1, 14]]) gx.fillRect(X0 + x, Y0 + y, w, hh);
  if (it.t === 'place') { const a = G.props.length && ICON[h.id]; sx.globalAlpha = 0.75; sx.drawImage(a, X0, Y0 - 3); sx.globalAlpha = 1; }
}
function torch(t) {
  const p = G.p, s = G.S, dim = 1 - SF.daylight() * 0.74; drawLight(p.x, p.y - 6, 54, '#8d9aa8', (G.map.safe ? 0.12 : 0.3) * dim); if (!p.lit) return; const ox = p.x + Math.cos(p.aim) * 4, oy = p.y - 5 + Math.sin(p.aim) * 3, k = (0.95 + Math.sin(t * 37) * 0.02) * dim;
  for (const [h, r, a] of [[0.5, 190, 0.32], [0.36, 262, 0.5], [0.19, 310, 0.5]]) drawLight(ox, oy, r, '#ffdfa0', a * k, cast(G.world, ox, oy, r, p.aim - h, p.aim + h, 30), true);
}
function dust(t) { // motes that only show where there is light
  sx.fillStyle = '#8a8674'; const { cx, cy } = view; for (let i = 0; i < 46; i++) { const px = (hash2(i, 1) * 900 + t * (3 + hash2(i, 2) * 5) - cx * 1.0) % (view.w + 20), py = (hash2(i, 3) * 700 + Math.sin(t * 0.4 + i) * 8 + t * 2 - cy * 1.0) % (view.h + 20); sx.globalAlpha = 0.35 + hash2(i, 4) * 0.4; sx.fillRect(Math.round((px + view.w + 20) % (view.w + 20)), Math.round((py + view.h + 20) % (view.h + 20)), 1, 1); } sx.globalAlpha = 1;
}
function labels(t) {
  const who = !G.title && G.map.safe && G.npcs.filter(n => wantsYou(n.id)).sort((a, b) => (b.id === 'zoya') - (a.id === 'zoya'))[0]; // someone with something to say
  if (who) { const x = who.x - view.cx, y = who.y - 20 - view.cy; if (x < 8 || y < 8 || x > view.w - 8 || y > view.h - 8) { const a = Math.atan2(who.y - G.p.y, who.x - G.p.x), r = 32 + Math.sin(t * 4) * 2, c = Math.cos(a), q = Math.sin(a), X = G.p.x + c * r - view.cx, Y = G.p.y - 10 + q * r - view.cy; gx.fillStyle = '#b97b3a'; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const f = i * c + j * q, g = Math.abs(j * c - i * q); if (f < 5 && f > -4 && g < (5 - f) * 0.62) gx.fillRect(Math.round(X) + i, Math.round(Y) + j, 1, 1); } } }
  for (const f of G.floats) { if (f.note) { const X = Math.round(f.x + Math.sin(f.life * 5) * 3 - view.cx), Y = Math.round(f.y - view.cy); gx.globalAlpha = clamp(f.life * 1.6, 0, 1); gx.fillStyle = f.c; gx.fillRect(X, Y, 3, 2); gx.fillRect(X + 2, Y - 6, 1, 7); gx.fillRect(X + 3, Y - 6, 2, 1); gx.fillRect(X + 4, Y - 5, 1, 2); gx.globalAlpha = 1; continue; } gx.globalAlpha = clamp(f.life * 2.4, 0, 1); const x = Math.round(f.x - textW(f.t) / 2 - view.cx), y = Math.round(f.y - view.cy); text(gx, f.t, x, y, f.c); gx.globalAlpha = 1; } for (const e of [...G.foes, ...G.npcs]) if (e.bt > 0 && e.bark) { const w = textW(e.bark), x = clamp(Math.round(e.x - w / 2 - view.cx), 3, view.w - w - 3), y = Math.round(e.y - (e.carried ? 62 : 42) - view.cy); sx.fillStyle = INK; text(gx, e.bark, x, y, '#a89f86'); }
}
