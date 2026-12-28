// What a person can take for themselves up there: a room, a way over the roofs, and for an afternoon somebody else's block.
import { T, clamp, dist, range } from './util.js';
import { INK } from './palette.js';
import { WD } from './art/capital.js';
import { ITEMS } from './data/items.js';
import { BAIT, BLOCKS, DEN, OPEN, OWNERS, ROOFS, SPAN, SPANS } from './data/surface.js';
import { drifts, houseAt, owners } from './citymap.js';
import { roofAt } from './roofmap.js';
import { G, addProp, free, mapState, maul, noise, removeProp, sleep, travel } from './game.js';
import { sfx } from './audio.js';

const S = () => G.S, O = () => G.S.out, D = () => G.S.surf, up = () => G.map?.id === 'roofs', cost = c => Object.entries(c).map(([k, n]) => `${n} ${ITEMS[k].n}`).join(' and '), has = c => Object.entries(c).every(([k, n]) => G.count(k) >= n), pay = c => { for (const k in c) G.takeItem(k, c[k]); };
let L = { pull: {}, t: 0 };
export const denAt = (x, y) => { if (up()) return null; const b = houseAt(x, y); return b?.den ? b : null; };
export const safe = b => !!b?.den && D().den[b.id]?.b > 0;
const swap = (q, p) => { const { x, y, id, hook } = q; removeProp(q); return addProp({ p, x, y, id, hook }); };

// ---------- a new day, and after the wind ----------
export function newDay(s, seed) { const d = s.surf; d.turf = owners(seed, d.turf); d.read = {}; for (const k in d.den) if (d.den[k].b > 0 && Math.random() < 0.3) d.den[k].b--; }
export function blown() { // the black wind has been here
  const d = D(), o = O(), here = denAt(G.p.x, G.p.y); o.blow = (o.blow || 0) + 1; let gone = 0; for (const k in d.den) if (d.den[k].b > 0 && --d.den[k].b === 0) gone++; for (const s of SPANS) if (d.span[s.id] > 0 && Math.random() < 0.4 && --d.span[s.id] === 0) { gone++; if (up()) gap(s, 1); }
  if (!up()) { G.map.rads = G.map.rads.filter(z => !z.drift); for (const z of drifts(d.seed, o.blow)) G.map.rads.push({ x: z.x * T, y: z.y * T, r: z.r * T, a: z.a, drift: 1 }); if (here) furnish(here); }
  G.toast(gone ? 'The dust lies in new places now, and the wind has taken something you built.' : 'The dust lies in new places now. Listen to the counter.');
}
export function arrive(id) {
  L = { pull: {}, t: 0 }; if (id === 'roofs') { const w = G.world, b = w.block; for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) { const r = roofAt(x, y); if (!r || x < r.s[0] * T + 6 || y < r.s[1] * T + 10 || x > (r.s[0] + r.s[2]) * T - 6 || y > (r.s[1] + r.s[3]) * T - 5) b[y * w.w + x]++; } for (const s of SPANS) if (D().span[s.id] > 0) gap(s, 0); return; }
  if (id !== 'surface') return; const o = O(); for (const f of G.foes) { const q = o.moved?.[f.idx]; if (q) { f.x = f.hx = q[0]; f.y = f.hy = q[1]; } }
}
const gap = (s, on) => { const w = G.world, [a, b] = [s.a, s.b], n = Math.hypot(b[0] - a[0], b[1] - a[1]) * T, dx = ((b[0] - a[0]) * T) / n, dy = ((b[1] - a[1]) * T) / n, seen = new Set(); for (let k = -14; k < n + 14; k++) for (let j = -8; j <= 8; j++) { const x = (a[0] * T + dx * k - dy * j) | 0, y = (a[1] * T + dy * k + dx * j) | 0; seen.add(y * w.w + x).add(y * w.w + x + 1); } for (const i of seen) { const r = roofAt(i % w.w, (i / w.w) | 0), x = i % w.w, y = (i / w.w) | 0; if (r && !(x < r.s[0] * T + 6 || y < r.s[1] * T + 10 || x > (r.s[0] + r.s[2]) * T - 6 || y > (r.s[1] + r.s[3]) * T - 5)) continue; w.block[i] = on ? 1 : 0; } if (on && !free(G.p.x, G.p.y)) { const r = ROOFS.reduce((m, q) => (Math.hypot(q.down[0] * T - G.p.x, q.down[1] * T - G.p.y) < Math.hypot(m.down[0] * T - G.p.x, m.down[1] * T - G.p.y) ? q : m)); G.p.x = r.down[0] * T; G.p.y = (r.down[1] + 0.9) * T; } };

// ---------- things to walk up to ----------
const USES = ['den', 'denbed', 'wash', 'sign', 'bait', 'light', 'rung', 'span'];
export function label(u, q) {
  if (!USES.includes(u)) return ''; const d = D();
  if (u === 'den') return safe({ den: 1, id: q.den }) ? 'Look after the place' : d.den[q.den] ? 'The boards are gone' : 'A room with four walls'; if (u === 'denbed') return 'Rest here'; if (u === 'wash') return d.den[q.den]?.washed === S().day ? '' : 'Wash the dust off'; if (u === 'sign') return q.block ? 'Read the signs' : ''; if (u === 'bait') return O().baits[q.id] ? '' : 'An iron hook';
  if (u === 'light') return !q.id.startsWith('barrel') || O().fires[q.id] > 0 ? '' : 'Light a fire'; if (u === 'rung') return up() ? 'Climb down' : 'Climb to the roofs'; const n = d.span[q.span] || 0; return n >= SPAN.max ? '' : n ? 'Mend the bridge' : 'Lay a bridge';
}
export function use(u, q) {
  if (!USES.includes(u)) return false; const d = D(), o = O(), s = S();
  if (u === 'rung') { sfx.clang(); up() ? travel('surface', 'l_' + q.roof) : travel('roofs', 'r_' + q.roof); }
  else if (u === 'den') room(q.den); else if (u === 'denbed') rest(q.den);
  else if (u === 'wash') { d.den[q.den].washed = s.day; s.rad = Math.max(0, s.rad - DEN.wash); s.min += 15; sfx.splash(); G.toast('Rain off a roof, cold as nails. The water in the tub turns grey, and you turn a little less so.'); }
  else if (u === 'sign') { const b = BLOCKS.find(k => k.id === q.block), w = OWNERS[G.map.turf[b.id]], fresh = !d.read[b.id]; d.read[b.id] = 1; if (fresh) G.xp(4); G.ui.ask(b.n, `${w.d}\n\nToday this block belongs to: ${w.n.toLowerCase()}. It is written on your map until tomorrow.`, [['Step back', null]]); }
  else if (u === 'bait') { const l = Object.keys(BAIT).filter(k => G.count(k)); G.ui.ask('An iron hook', `Somebody hung meat here once, and it was not to dry it. What hangs here can be smelled all over the blocks around it. Whoever owns them will come and eat, and be somewhere else than at home.\n\n${l.length ? 'If two owners come to the same hook, they will settle it between them.' : 'You have no meat or fish with you.'}`, [...l.slice(0, 5).map(k => [`Hang up ${ITEMS[k].n}`, () => { G.takeItem(k, 1); o.baits[q.id] = { t: BAIT[k] }; swap(q, 'ybait'); sfx.pop(); G.toast('It turns slowly in the wind. Do not be here when they come.'); }]), ['Leave it', null]]); }
  else if (u === 'light') { if (!G.count('wood')) { G.toast('It needs a piece of wood.'); return true; } G.takeItem('wood', 1); o.fires[q.id] = 240; swap(q, 'ylit'); sfx.click(); G.toast('Animals keep away from fire. So does the thing in the air.'); }
  else { const n = d.span[q.span] || 0, c = n ? SPAN.mend : SPAN.lay, lay = () => { pay(c); d.span[q.span] = SPAN.max; if (!n) { gap(SPANS.find(k => k.id === q.span), 0); G.xp(30); } sfx.clang(); G.toast(n ? 'Tight again.' : 'It holds you. It complains, but it holds you.'); }; G.ui.ask(n ? 'A bridge that has seen weather' : 'Four floors of nothing', `${n ? 'The ropes have slackened and a plank is missing. If the wind takes it, you have to lay it again.' : 'On the other side is another roof. Planks, ropes made of coats, and you could walk there above the dogs and the fog. It stays when you go home.'}\n\n${n ? 'Mending' : 'Laying it'} costs ${cost(c)}.`, has(c) ? [[n ? 'Mend it' : 'Lay it', lay], ['Not now', null]] : [['Come back with more', null]]); }
  return true;
}

// ---------- a room of your own ----------
export function furnish(b) { // take away what stands there and put in what is yours
  for (const q of G.props.filter(k => k.den === b.id && k.p !== 'ydenmap')) removeProp(q); const d = D().den[b.id]; if (!d) return; const at = (p, x, y, id) => { const q = addProp({ p, x: Math.round((b.x + x) * T), y: Math.round((b.y + y) * T), id: 'den_' + b.id + '_' + id, den: b.id }); q.under = b.id; };
  if (d.b > 0) { at('ydenwin', 2.2, 2.7, 'w1'); at('ydenwin', 6.8, 2.7, 'w2'); } if (d.bed) at('ydenbed', 2.6, 4.6, 'bed'); if (d.stove) at('ydenstove', 6, 4.1, 'stove'); if (d.rain) at('yrain', 6.4, b.h - 2.3, 'rain'); if (d.box) at('crate', 1.8, b.h - 2.2, 'box'); if (!free(G.p.x, G.p.y, 3)) { G.p.x = (b.x + 4) * T; G.p.y = (b.y + 5.6) * T; }
}
function room(id) {
  const b = OPEN.find(k => k.id === id), d = D().den[id], build = (k, t, on) => [`${t} (${cost(DEN[k])})`, has(DEN[k]) ? () => { pay(DEN[k]); on(); furnish(b); sfx.clang(); noise(G.p.x + 1, G.p.y, 120); G.xp(12); room(id); } : () => { G.toast('You need ' + cost(DEN[k]) + '.'); }];
  if (!d || d.b <= 0) { G.ui.ask(b.n, d ? 'The boards are gone from the windows. Nothing else has been touched. Whoever looked in thought better of it.' : 'Four walls, a door that closes, and a map somebody left on the wall. Board up the windows and it is yours. The black wind stays outside, and so do they.\n\nWith a bed and a stove you can sleep up here, and start the next day this far from the stairs.', [build('board', 'Board it up', () => { D().den[id] = { ...(d || {}), b: DEN.max }; if (!d) G.toast('Yours. As much as anything up here is.'); }), ['Not now', null]]); return; }
  const l = []; if (d.b < DEN.max) l.push(build('mend', 'Mend the boards', () => { d.b = DEN.max; })); if (!d.bed) l.push(build('bed', 'A bed', () => { d.bed = 1; })); if (!d.stove) l.push(build('stove', 'A stove to cook on and sleep by', () => { d.stove = 1; })); if (!d.box) l.push(build('box', 'A chest. What lies in it stays in it', () => { d.box = 1; })); if (!d.rain) l.push(build('rain', 'A rain barrel, to wash off the dust', () => { d.rain = 1; }));
  G.ui.ask(b.n, `The boards: ${['', 'one gust from gone', 'loose', 'good', 'tight'][d.b]}. Every black wind takes something out of them.\n\n${l.length ? 'What could be better:' : 'There is nothing more to wish for. It smells of wood smoke, and nobody knocks.'}`, [...l, ['That will do', null]]);
}
function rest(id) {
  const d = D().den[id], o = O(), wind = o.storm > 0 || o.front > 30, wood = G.count('wood'); G.ui.ask('Lie down for a while', `${o.storm > 0 ? 'It is roaring out there.' : o.front > 30 ? 'The wind is on its way.' : 'It is quiet outside.'}${d.stove ? (wood < 2 ? ' You need 2 Wood to keep the stove going through a night.' : '') : ' Without a stove you would not wake up from a night here.'}`, [
    ...(wind && d.b > 0 ? [['Wait until the black wind has passed', () => { S().min = Math.min(1550, S().min + 50); o.storm = 0; o.front = 0; o.stage = 0; blown(); G.toast('You count the boards. When you have counted them often enough, it is over.'); }]] : []),
    ...(d.stove && d.b > 0 && wood >= 2 ? [['Sleep here until morning (2 Wood)', () => { G.takeItem('wood', 2); sleep(0, ['surface', 'den_' + id]); }]] : []), ['Get up', null]]);
}
export const late = () => { const b = denAt(G.p.x, G.p.y); if (!safe(b)) return false; sleep(0, ['surface', 'den_' + b.id]); return true; }; // two in the morning, but indoors

// ---------- meat and fire ----------
const field = q => { // walking distance from the hook, tile by tile
  const m = G.map, d = new Int16Array(m.w * m.h).fill(-1), l = [((q.y - 2) >> 4) * m.w + (q.x >> 4)]; for (const k of [l[0], l[0] + m.w]) { d[k] = 0; if (k !== l[0]) l.push(k); } for (let h = 0; h < l.length; h++) { const i = l[h], v = d[i]; if (v > 42) break; const x = i % m.w, y = (i / m.w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || d[k] >= 0 || !free(X * T + 8, Y * T + 10, 3)) continue; d[k] = v + 1; l.push(k); } } return d; };
export function tick(dt, storm) {
  if (up()) return; const o = O(); L.t -= dt; if (L.t <= 0) { L.t = 0.5; L.fires = G.props.filter(q => q.p === 'ylit' || q.p === 'yfire'); L.hooks = G.props.filter(q => o.baits[q.id]); for (const q of L.hooks) L.pull[q.id] ||= field(q); }
  for (const k in o.fires) if ((o.fires[k] -= dt * (storm ? 12 : 1)) <= 0) { delete o.fires[k]; const q = G.props.find(p => p.id === k); if (q) swap(q, 'ycold'); L.t = 0; }
  for (const k in o.baits) { const b = o.baits[k], q = L.hooks?.find(p => p.id === k); b.n = q ? G.foes.filter(f => f.pull === k && dist(f.x, f.y, q.x, q.y) < 34).length : 0; b.t -= dt * (b.n ? 1 : 0.25); if (b.t <= 0) { delete o.baits[k]; delete L.pull[k]; if (q) swap(q, 'yhook'); L.t = 0; } }
}
export const warm = (x, y) => !!L.fires?.some(q => dist(q.x, q.y, x, y) < 66);
export function lured(f, dt, d, go) { // true = it has other things to do than you
  if (up() || f.kind === 'kite' || f.leap > 0 || f.run > 0 || f.stun > 0 || f.wind > 0 || f.fear > 0) return false; const o = O(), r = f.kind === 'bear' ? 54 : 100, q = L.fires?.find(k => dist(k.x, k.y, f.x, f.y) < r);
  if (q) { const a = Math.atan2(f.y - q.y, f.x - q.x); f.pose = 'walk'; f.paw = 0; go(a + Math.sin(G.time + f.hx) * 0.5, f.v); if (d > 90) { f.st = 'idle'; f.hx = f.x + Math.cos(a) * 60; f.hy = f.y + Math.sin(a) * 60; } return true; }
  if (!L.hooks?.length || f.hunt || (f.st === 'hunt' && d < 130)) { f.pull = null; return false; } const m = G.map, x = f.x >> 4, y = (f.y - 2) >> 4, i = y * m.w + x; let best = null, bv = 43; for (const h of L.hooks) { const v = L.pull[h.id]?.[i] ?? -1; if (v >= 0 && v < bv) { bv = v; best = h; } } if (!best) { f.pull = null; return false; }
  f.pull = best.id; f.st = 'idle'; const e = dist(best.x, best.y, f.x, f.y); f.hx = best.x + range(-20, 20); f.hy = best.y + 16; if (f.idx != null) (o.moved ||= {})[f.idx] = [Math.round(f.x), Math.round(f.y)];
  const foe = e < 90 && G.foes.find(k => k !== f && k.pull === f.pull && k.kind !== f.kind && dist(k.x, k.y, f.x, f.y) < 80); if (foe) { const a = Math.atan2(foe.y - f.y, foe.x - f.x); f.pose = 'run'; if (dist(foe.x, foe.y, f.x, f.y) > f.r + foe.r + 2) go(a, f.v); else if (f.cd <= 0) { f.cd = range(0.7, 1.1); maul(foe, f.dmg, a, f); f.st = 'idle'; sfx.hit(); } return true; }
  if (e < 24) { f.pose = f.kind === 'dog' ? 'bite' : 'walk'; return true; } const p = L.pull[best.id]; let bx = 0, by = 0, v0 = bv, ok = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = p[(y + b) * m.w + x + a]; if (v >= 0 && v < v0) { v0 = v; bx = a; by = b; ok = 1; } }
  f.pose = f.kind === 'dog' ? 'run' : 'walk'; if (f.way2 > 0) { f.way2 -= dt; go(f.turn, f.v); return true; } // caught on a corner: a step to the side
  const at = [f.x, f.y]; go(ok ? Math.atan2((y + by) * T + 10 - f.y, (x + bx) * T + 8 - f.x) : Math.atan2(best.y + 6 - f.y, best.x - f.x), f.v); f.caught = dist(at[0], at[1], f.x, f.y) < f.v * dt * 0.3 ? (f.caught || 0) + dt : 0; if (f.caught > 0.25) { f.caught = 0; f.way2 = range(0.15, 0.5); f.turn = range(0, 6.28); } return true;
}
// Bridges are drawn before everything else that stands on the roofs.
export function bridges(sx, view, t) {
  if (!up()) return; for (const s of SPANS) { const n0 = D().span[s.id] || 0; if (!n0) continue; const [ax, ay] = [s.a[0] * T, s.a[1] * T], n = Math.hypot(s.b[0] * T - ax, s.b[1] * T - ay), dx = (s.b[0] * T - ax) / n, dy = (s.b[1] * T - ay) / n, hor = Math.abs(dx) > Math.abs(dy), me = clamp(1 - Math.min(...[0, 0.5, 1].map(k => dist(G.p.x, G.p.y, ax + dx * n * k, ay + dy * n * k))) / 40, 0, 1);
    for (let k = -6; k < n + 6; k++) { const x = Math.round(ax + dx * k - view.cx), y = Math.round(ay + dy * k + Math.sin(clamp(k / n, 0, 1) * 3.14) * (3 + me * 2 + Math.sin(t * 1.4) * 0.7) - view.cy); if (x < -12 || y < -14 || x > view.w + 12 || y > view.h + 14) continue; const p = (k + 60) / 6 | 0, out = n0 < SPAN.max && (p * 7) % (n0 === 1 ? 5 : 9) === 2; sx.fillStyle = 'rgba(5,7,10,.4)'; hor ? sx.fillRect(x, y + 9, 1, 4) : sx.fillRect(x + 9, y, 3, 1); if (!out) { sx.fillStyle = (k + 60) % 6 < 1 ? INK : WD[2 + ((p * 7) % 3)]; hor ? sx.fillRect(x, y - 7, 1, 15) : sx.fillRect(x - 7, y, 15, 1); } sx.fillStyle = '#8a7650'; if (hor) { sx.fillRect(x, y - 14, 1, 1); sx.fillRect(x, y + 7, 1, 1); if ((k + 60) % 18 < 1) sx.fillRect(x, y - 14, 1, 7); } else { sx.fillRect(x - 9, y, 1, 1); sx.fillRect(x + 9, y, 1, 1); } }
  }
}
