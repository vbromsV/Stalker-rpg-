// The rules of the world: moving, working, fighting, sleeping.
import { T, clamp, dist, angDiff, pick, range, irange, hash2, lerp } from './util.js';
import { ITEMS, CROPS, LOOT, PERKS } from './data/items.js';
import { PEOPLE, QUESTS, BARKS, SHOPS } from './data/people.js';
import { MAPS, LOOKS } from './maps.js';
import { bake, M } from './art/bake.js';
import { PROPS } from './art/props.js';
import { person } from './art/people.js';
import { cast } from './render.js';
import { input, hit } from './input.js';
import { sfx, setScene } from './audio.js';
import * as ST from './state.js';
import * as HM from './home.js';
import * as CAR from './car.js';
import * as RD from './roads.js';
import * as MEM from './memory.js';
import * as REP from './repute.js';
import * as PLC from './places.js';
import * as LO from './lore.js';
import { FOES } from './data/lore.js';
import * as DP from './deep.js';
import * as SF from './surface.js';
import { FOES7, THROUGH, WADE } from './data/surface.js';
import * as GORE from './gore.js';
import * as WL from './wild.js';
import * as MT from './metro.js';
import * as PAL from './pale.js';
import * as CW from './crowd.js';
import * as CP from './capital.js';
import * as CB from './cabins.js';
import * as BZ from './bazaar.js';
import * as HB from './harbour.js';
import * as SM from './smithy.js';
import * as FR from './front.js';
import { FOES8 } from './data/wild.js';
import { FOES6, MARKS } from './data/deep.js';

export const G = {
  S: null, map: null, world: null, props: [], npcs: [], foes: [], drops: [], shots: [], parts: [], floats: [], flashes: [], globs: [], p: null, time: 0, paused: true, title: true, shake: 0, hurt: 0, fade: 1, fadeTo: 0, onFade: null, radNow: 0, near: null, target: null, ui: null, pick, car: null, carts: [], walk: [], trek: null, fish: null,
};
const S = () => G.S, sprCache = {};
export const propArt = k => (sprCache[k] ||= PROPS[k].f());
const baked = {};

// ---------- helpers other files use ----------
G.count = id => ST.count(S(), id);
G.takeItem = (id, n) => ST.remove(S(), id, n);
G.sfx = k => sfx[k] && sfx[k]();
G.toast = (t, icon) => G.ui.toast(t, icon);
G.give = (id, n = 1, quiet, inst) => { const left = ST.add(S(), id, n, inst); if (n - left > 0 && !quiet) { G.ui.toast(`${n - left > 1 ? n - left + ' ' : ''}${ITEMS[id].n}`, id); sfx.pick(); } if (left) { drop(id, left, G.p.x, G.p.y + 6, inst); G.ui.toast('Your pockets are full'); } return left; };
G.quest = id => { if (S().q[id]) return; S().q[id] = 1; sfx.quest(); G.ui.toast('New task: ' + QUESTS[id].n); };
G.caravans = () => RD.board(1);
G.finish = id => { if (S().q[id] !== 1) return; S().q[id] = 2; const q = QUESTS[id]; q.done && q.done(G); sfx.quest(); G.ui.toast('Task done: ' + q.n); if (q.end) G.ui.toast(q.end); G.xp(q.xp); };
G.shop = id => { G.ui.openShop(id); return null; };
G.xp = n => {
  const s = S(); if (s.trait === 'soldier') n *= 0.85; s.xp += n;
  while (s.xp >= ST.xpFor(s.lvl)) { s.xp -= ST.xpFor(s.lvl); s.lvl++; s.pts++; s.hp = Math.min(ST.hpCap(s), s.hp + 30); sfx.level(); G.ui.levelUp(); }
};
G.station = () => { // power, air and water at home
  const s = S(), pl = (s.maps.home && s.maps.home.placed) || []; let supply = 3, demand = 2, airCap = 4, water = 14, airNeed = 4 + (s.flags.west ? 1 : 0); const run = new Set(['purifier0']); let diesel = 0;
  for (const m of pl) { if (m.p === 'pedalgen') { supply += 3; run.add(m.id); } if (m.p === 'dieselgen' && m.fuel) { supply += 8; diesel++; run.add(m.id); } }
  const st = HM.homeStation({ supply, airNeed, water }); ({ supply, airNeed, water } = st);
  for (const m of pl) { const need = HM.NEED[m.p]; if (!need) continue; demand += need; if (demand <= supply) { run.add(m.id); if (m.p === 'fan') airCap += 6; if (m.p === 'purifier') water += 18; } }
  airNeed += diesel * 2; return { supply, demand, airCap, airNeed, water, run };
};
G.fansOn = () => { const st = G.station(); return ((S().maps.home && S().maps.home.placed) || []).filter(m => m.p === 'fan' && st.run.has(m.id)).length; };
G.westReady = () => { const st = G.station(); return st.supply >= 6 && st.airCap >= 10 && G.count('scrap') >= 20 && G.count('wood') >= 10; };
const mapState = id => (S().maps[id] ||= { gone: {}, looted: {}, dead: {}, placed: [], soil: {}, store: {}, fog: '' });

// ---------- entering a place ----------
export function enter(id, at) {
  if (id === 'deep') DP.fresh(); MT.fresh(id); const s = S(), ms = mapState(id), def = MAPS[id](s), key = id === 'home' ? HM.homeKey(s.flags) : def.key || id;
  if (['home', 'road', 'deep'].includes(id) && !baked[key]) for (const k in baked) if (k.startsWith(id)) delete baked[k];
  if (baked[key] && s.day - (baked[key].stained ?? s.day) >= (def.safe ? 1 : 3)) delete baked[key]; // somebody has been round with a bucket
  const world = (baked[key] ||= bake(def)); G.map = def; G.world = world; s.map = id;
  world.occ = new Uint8Array(world.w * world.h); for (let i = 0; i < world.occ.length; i++) world.occ[i] = world.solid[i] === 1 ? 1 : 0; world.block = new Uint8Array(world.w * world.h);
  for (const [X, Y, W, H] of def.deep || []) for (let y = Y * T; y < (Y + H) * T; y++) for (let x = X * T; x < (X + W) * T; x++) if (world.mats[y * world.w + x] === M.WATER) world.block[y * world.w + x] = 1; // too deep to walk in
  G.props = []; G.npcs = []; G.foes = []; G.drops = []; G.shots = []; G.parts = []; G.floats = []; G.flashes = []; G.globs = []; GORE.fresh(); G.raid = null;
  const back = { scrap: 4, puffs: 3, glows: 4, worms: 5 };
  def.props.forEach((d, i) => { const pid = d.id || d.p + i, gone = ms.gone[pid]; if (PLC.hide({ ...d, id: pid }, ms) || LO.hide({ ...d, id: pid }, id)) return; if (ms.gone[pid] && !(back[d.p] && s.day - gone >= LO.back(id, back[d.p]))) return; if (gone) delete ms.gone[pid]; if ((d.p === 'gate' && s.flags[d.flag || 'gate']) || (d.p === 'plate' && !HM.plateOut())) return; if (d.p === 'purifier' && d.fixed) d.run = 1; addProp({ ...d, id: pid }); });
  for (const d of ms.placed) addProp({ ...d, placed: 1 });
  for (const n of def.npcs) G.npcs.push({ ...n, ax: n.x, ay: n.y, face: n.dir ?? 0, fr: 0, t: range(0, 4), cat: n.id === 'cat' });
  def.foes.forEach((f, i) => { const d = ms.dead[i]; if (d && (f.kind === 'vod' || s.day - d < 3)) return; delete ms.dead[i]; spawnFoe(f.kind, f.x, f.y, { idx: i, sleep: f.sleep, mark: f.mark, key: f.key, pack: f.pack, lead: f.lead, host: f.host }); });
  if (at) { const sp = (at === 'camp' && s.metro[id]?.stand) || def.spawn[at] || Object.values(def.spawn)[0]; s.x = sp[0] * T; s.y = sp[1] * T; }
  Object.assign(G.p, { x: s.x, y: s.y, kx: 0, ky: 0, brake: 0 });
  const n = def.w * def.h; G.fog = new Uint8Array(n); if (def.safe) G.fog.fill(1); else if (ms.fog.length === Math.ceil(n / 4)) for (let i = 0; i < ms.fog.length; i++) { const v = parseInt(ms.fog[i], 16); for (let b = 0; b < 4; b++) if (v & (1 << b)) G.fog[i * 4 + b] = 1; }
  if (!s.flags[id]) { s.flags[id] = 1; s.known[id] = 1; if (id !== 'home') G.xp(25); }
  if (id === 'home') HM.populate(); CAR.arrive(id, at); RD.arrive(id); PLC.arrive(id); LO.arrive(id); DP.arrive(id); SF.arrive(id); WL.arrive(id); MT.arrive(id); PAL.arrive(id); FR.arrive(id); CW.arrive(id); CP.arrive(id); BZ.arrive(id); HB.arrive(id); SM.arrive(id); if (!G.p.ride) { unstick(G.p); if (!free(G.p.x, G.p.y, 3)) { const sp = Object.values(def.spawn)[0]; G.p.x = sp[0] * T; G.p.y = sp[1] * T; } } setScene(def.tone); G.ui.place(def.name, def.sub); flow.t = 0;
}
export function saveFog() { if (!G.map || G.map.safe) return; let o = ''; for (let i = 0; i < G.fog.length; i += 4) o += (G.fog[i] | (G.fog[i + 1] << 1) | (G.fog[i + 2] << 2) | (G.fog[i + 3] << 3)).toString(16); mapState(G.map.id).fog = o; }
export function persist() { if (G.title || G.dead || G.onFade || !S()) return; S().x = G.p.x; S().y = G.p.y; saveFog(); ST.save(S()); }
export function travel(id, at, before) { if (G.onFade) return; G.fadeTo = 1; G.paused = true; G.onFade = () => { if (before) before(); saveFog(); enter(id, at); ST.save({ ...S(), x: G.p.x, y: G.p.y }); G.fadeTo = 0; G.paused = !!G.ui.isOpen(); }; }

export function addProp(d, loose) {
  const def = PROPS[d.p], pr = { ...d, def, art: propArt(d.p), fr: 0 }; if (!loose) mark(pr, 1);
  if (def.light) { const [ox, oy, r, col, k, kind] = def.light; pr.light = { x: pr.x + ox, y: pr.y + (def.hang ? 0 : -3), r, col, k, kind, vy: oy, beam: def.beam }; if (d.p === 'names') pr.light.y = pr.y + 3; relight(pr); }
  G.props.push(pr); return pr;
}
function relight(pr) { const l = pr.light; l.pts = pr.def.thru ? cast({ occ: [], w: G.world.w, h: G.world.h }, l.x, l.y, l.r, 0, Math.PI * 2, 36) : l.beam ? cast(G.world, l.x, l.y - 14, l.r, l.beam[0], l.beam[1], 30) : cast(G.world, l.x, l.y - (pr.def.hang ? 2 : 0), l.r, 0, Math.PI * 2, 84); }
export function markProp(pr, on) { mark(pr, on); }
function mark(pr, on) { const w = G.world; for (const [k, arr] of [['solid', w.block], ['occl', w.occ]]) { const r = pr.def[k]; if (!r) continue; for (let y = pr.y + r[1]; y < pr.y + r[1] + r[3]; y++) for (let x = pr.x + r[0]; x < pr.x + r[0] + r[2]; x++) if (x >= 0 && y >= 0 && x < w.w && y < w.h) { const i = (y | 0) * w.w + (x | 0); if (k === 'occl') arr[i] = on ? 1 : w.solid[i] === 1 ? 1 : 0; else arr[i] = Math.max(0, arr[i] + (on ? 1 : -1)); } } }
G.scrapProp = (pr, m) => { removeProp(pr); const pl = mapState('home').placed, i = pl.indexOf(m); if (i >= 0) pl.splice(i, 1); burst(pr.x, pr.y, 3, 8, ['#707c84', '#9da89f']); };
export function removeProp(pr) { mark(pr, 0); G.props.splice(G.props.indexOf(pr), 1); if (pr.def.occl) for (const o of G.props) if (o.light && dist(o.x, o.y, pr.x, pr.y) < o.light.r + 30) relight(o); }

// ---------- movement ----------
const wall = (x, y) => { const w = G.world; x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w.w || y >= w.h) return 1; const i = y * w.w + x; return w.solid[i] || w.block[i]; };
export const free = (x, y, r = 4) => !(wall(x - r, y) || wall(x + r, y) || wall(x - r, y - 4) || wall(x + r, y - 4) || wall(x, y) || wall(x, y - 4));
export const matAt = (x, y) => { const w = G.world; x |= 0; y |= 0; return x < 0 || y < 0 || x >= w.w || y >= w.h ? 0 : w.solid[y * w.w + x] ? 0 : w.mats[y * w.w + x]; };
function unstick(e) { if (free(e.x, e.y)) return; for (let r = 4; r < 90; r += 4) for (let a = 0; a < 6.28; a += 0.4) if (free(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r)) { e.x += Math.cos(a) * r; e.y += Math.sin(a) * r; return; } }
export function move(e, dx, dy, r = 4) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3)); let ok = false;
  for (let i = 0; i < n; i++) {
    const sx = dx / n, sy = dy / n;
    if (sx) { if (free(e.x + sx, e.y, r)) { e.x += sx; ok = true; } else if (!sy) { for (const o of [-1.2, 1.2]) if (free(e.x + sx, e.y + o * 2, r)) { e.y += o * 0.6; break; } } }
    if (sy) { if (free(e.x, e.y + sy, r)) { e.y += sy; ok = true; } else if (!sx) { for (const o of [-1.2, 1.2]) if (free(e.x + o * 2, e.y + sy, r)) { e.x += o * 0.6; break; } } }
  }
  return ok;
}
export function sees(ax, ay, bx, by) { const d = dist(ax, ay, bx, by), n = Math.ceil(d / 5), w = G.world; for (let i = 1; i < n; i++) if (w.occ[((ay + ((by - ay) * i) / n) | 0) * w.w + ((ax + ((bx - ax) * i) / n) | 0)]) return false; return true; }
// Walking distance to the player for every nearby tile, so hunters find their way round corners.
const flow = { t: 0, d: null };
function updateFlow(dt) {
  flow.t -= dt; if (flow.t > 0) return; flow.t = 0.3; const m = G.map, d = (flow.d = new Int16Array(m.w * m.h).fill(-1)), q = [((G.p.y - 2) >> 4) * m.w + (G.p.x >> 4)]; d[q[0]] = 0;
  for (let h = 0; h < q.length; h++) { const i = q[h], v = d[i]; if (v > (G.raid ? 75 : G.map.id === 'deep' ? 150 : G.map.city ? 40 : 26)) break; const x = i % m.w, y = (i / m.w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || d[k] >= 0 || !free(X * T + 8, Y * T + 10, 3)) continue; d[k] = v + 1; q.push(k); } }
}
export function chaseDir(e, tx, ty) { // the way there; somebody caught on a corner steps aside for a moment
  const a = wayTo(e, tx, ty); e.jam = Math.abs(e.x - e.lx) + Math.abs(e.y - e.ly) < 0.12 ? (e.jam || 0) + 1 : Math.max(0, (e.jam || 0) - 1); e.lx = e.x; e.ly = e.y; if (e.jam > 16) { e.jam = 0; e.aside = 22; e.turn = (e.turn || (Math.random() < 0.5 ? 1 : -1)) * -1; } return e.aside > 0 ? (e.aside--, a + e.turn * 1.5) : a;
}
function wayTo(e, tx, ty) {
  const straight = Math.atan2(ty - e.y, tx - e.x); if ((e.at && !G.raid) || (sees(e.x, e.y - 2, tx, ty - 2) && dist(e.x, e.y, tx, ty) < 60)) return straight;
  const m = G.map, x = e.x >> 4, y = (e.y - 2) >> 4; let best = flow.d ? flow.d[y * m.w + x] : -1, bx = 0, by = 0, f = 0; if (best < 0) best = 999;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = flow.d && flow.d[(y + b) * m.w + x + a]; if (v >= 0 && v < best && (!(a && b) || (flow.d[y * m.w + x + a] >= 0 && flow.d[(y + b) * m.w + x] >= 0))) { best = v; bx = a; by = b; f = 1; } }
  return f ? Math.atan2((y + by) * T + 10 - e.y, (x + bx) * T + 8 - e.x) : straight;
}

// ---------- small effects ----------
export function noise(x, y, r) { if (x === G.p.x && y === G.p.y) { r *= DP.sum('hush') * SF.hush(); DP.heard(r); } SF.heard(x, y, r); WL.heard(x, y, r); for (const f of G.foes) { const d = dist(x, y, f.x, f.y); if (f.kind === 'blind' && d < r) { if (f.st === 'sleep' && d > r * 0.8) continue; if (f.st !== 'hunt') sfx.blind(); f.st = 'hunt'; f.tx = x; f.ty = y; f.t = 4.5; } if (f.kind === 'bandit' && d < r * 0.7 && f.st === 'idle') { f.st = 'look'; f.tx = x; f.ty = y; f.t = 6; } } }
const float = (x, y, t, c = '#e2e4d4') => G.floats.push({ x, y, t: String(t), c, life: 0.9 });
export function bark(e, t, life = 2.2) { if (e.kind !== 'echo' && e.kind !== 'ghoul') WL.said(t); e.bark = t; e.bt = life; }
export function burst(x, y, z, n, cols, sp = 50, g = 140) { for (let i = 0; i < n; i++) { const a = range(0, 6.28); G.parts.push({ x, y, z, vx: Math.cos(a) * range(5, sp), vy: Math.sin(a) * range(3, sp) * 0.6, vz: range(10, sp), g, c: pick(cols), life: range(0.3, 0.8) }); } }
export function flash(x, y, r, col, k, t) { G.flashes.push({ x, y, r, col, k, t, m: t, pts: cast(G.world, x, y, r, 0, 6.2832, 40) }); }
export function drop(id, n, x, y, inst) { const a = range(0, 6.28); G.drops.push({ id, n, x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 4, z: 6, vz: 40, t: 0, inst }); }
function rollLoot(table) { const out = []; for (const [id, c, a, b] of LOOT[table] || []) if (Math.random() < c) { let n = irange(a, b); if (S().trait === 'rat' && (id === 'caps' || ITEMS[id]?.t === 'ammo' || id === 'round')) n = Math.ceil(n * 1.33); out.push([id, n]); } return SF.sweeten(DP.sweeten(out, table), table); }
function spill(table, x, y) { for (const [id, n, inst] of rollLoot(table)) drop(id, n, x, y, inst); }

// ---------- items in hand ----------
export const held = () => S().inv[S().hot];
const inHand = () => { const h = held(); return h && ITEMS[h.id]; };
const spend = n => { const s = S(); if (s.en <= 0) { G.toast('Too tired. Eat something or sleep.'); sfx.no(); return false; } s.en = Math.max(0, s.en - n * (s.perks.rail ? 0.5 : 1)); return true; };
const DIRV = [[0, 1], [0, -1], [1, 0], [-1, 0]];
export function targetTile() {
  const p = G.p, tx = Math.floor(p.x / T), ty = Math.floor((p.y - 3) / T);
  if (!input.touch && input.mouse.in) { const mx = Math.floor(G.mouseX / T), my = Math.floor(G.mouseY / T); if (Math.abs(mx - tx) <= 1 && Math.abs(my - ty) <= 1) return [mx, my]; }
  const [dx, dy] = DIRV[p.dir]; return [tx + dx, ty + dy];
}
const propAtTile = (tx, ty, f) => G.props.find(q => f(q) && (() => { const r = q.def.solid || [-7, -8, 14, 8]; return q.x + r[0] < (tx + 1) * T - 1 && q.x + r[0] + r[2] > tx * T + 1 && q.y + r[1] < (ty + 1) * T - 1 && q.y + r[1] + r[3] > ty * T + 1; })());
function tileFree(tx, ty) { for (let y = 2; y < T; y += 5) for (let x = 2; x < T; x += 5) if (wall(tx * T + x, ty * T + y)) return false; return true; }

function useHeld(first) {
  const p = G.p, s = S(), h = held(), it = inHand(); if (p.cd > 0 || p.act) return; if (p.mg && FR.gunner()) return;
  const ms = mapState(G.map.id), [tx, ty] = targetTile(), key = tx + ',' + ty, soil = ms.soil[key];
  if (first && !p.ride && soil && soil.crop && ripe(soil) && !(it && (it.t === 'gun' || it.t === 'melee'))) { harvest(key, tx, ty); return; }
  if (!it) return;
  if (p.ride && ['tool', 'seed', 'place'].includes(it.t)) { if (first) { G.toast('Step off first'); sfx.no(); } return; }
  if (it.t === 'gun') { shoot(h, first); return; }
  if (it.t === 'melee') { swing(it); return; }
  if (it.t === 'tool') {
    if (it.act === 'water' && !first) return;
    p.act = { t: 0, dur: it.act === 'water' ? 0.38 : it.rate, id: h.id, a: aimTool(tx, ty), fx: () => toolHit(it, tx, ty, key, ms) }; p.cd = (it.rate || 0.4) + 0.05; if (it.dmg) sfx.swing(); return;
  }
  if (!first) return;
  if (it.t === 'seed') {
    if (!soil) { G.toast('Seeds need turned soil. Use the shovel on dirt.'); sfx.no(); return; } if (soil.crop) return;
    soil.crop = it.crop; soil.d = s.trait === 'garden' ? 1 : 0; ST.remove(s, h.id, 1); s.st.plant++; sfx.plant(); G.xp(1); if (CROPS[it.crop].lamp && !lampNear(tx, ty)) G.toast('This plant needs a powered Grow Lamp nearby', 'm_growlamp'); return;
  }
  if (it.t === 'food') { eat(s.hot); p.cd = 0.5; return; }
  if (it.t === 'mask' || it.t === 'body' || it.t === 'back') { equip(s.hot); return; }
  if (it.t === 'filter') { fitFilter(h.id); return; } if (it.t === 'throw') { DP.toss(h, it); return; } if (it.t === 'rope') { DP.rope(); return; }
  if (it.t === 'place') { placeItem(it, h, tx, ty); return; }
  if (it.t === 'quest') G.toast('Play it in a radio with a tape deck.');
}
const aimTool = (tx, ty) => Math.atan2(ty * T + 8 - (G.p.y - 6), tx * T + 8 - G.p.x);
function toolHit(it, tx, ty, key, ms) {
  const s = S(), cx = tx * T + 8, cy = ty * T + 8;
  if (it.dmg) { const got = melee(it, 1); if (got) return; }
  if (it.act === 'till') {
    if (matAt(cx, cy) !== M.DIRT || !tileFree(tx, ty)) { if (matAt(cx, cy)) sfx.clang(); return; } if (ms.soil[key]) return; if (!spend(2.4)) return;
    ms.soil[key] = { w: 0 }; s.st.till++; sfx.dig(); burst(cx, cy, 2, 7, ['#584032', '#3d2b22', '#7a5b45']); G.xp(1); G.shake = 1.5;
  } else if (it.act === 'water') {
    const so = ms.soil[key]; if (!so) { sfx.water(); burst(cx, cy, 4, 6, ['#2f7672', '#58b096']); return; } if (so.w) return; if (s.water < 1) { G.toast('The station tank is empty. Purifiers refill it overnight.'); sfx.no(); return; } if (!spend(1.4)) return;
    so.w = 1; s.water--; s.st.water++; sfx.water(); burst(cx, cy, 5, 9, ['#2f7672', '#58b096', '#a4e6c4'], 30);
  } else if (it.act === 'mine') {
    const pr = propAtTile(tx, ty, q => q.def.use === 'mine' || q.placed); if (!pr) { if (wall(cx, cy)) { sfx.clang(); burst(cx, cy + 6, 6, 3, ['#ffe7a6', '#d48536'], 60); } return; } if (!spend(2)) return; noise(G.p.x, G.p.y, 110);
    if (pr.placed) { if (pr.p === 'crate' && (mapState(G.map.id).store[pr.id] || []).some(Boolean)) { G.toast('Empty the crate first'); return; } if (pr.job) { G.toast('Wait until it is finished, and empty it first'); return; } removeProp(pr); ms.placed.splice(ms.placed.findIndex(q => q.id === pr.id), 1); G.give('m_' + pr.p, 1); if (pr.fuel) G.give('fuel', 1); sfx.build(); return; }
    pr.hp = (pr.hp ?? pr.def.hp) - 1; pr.jolt = 0.15; sfx.clang(); G.shake = 2; burst(pr.x, pr.y - 6, 8, 6, ['#707c84', '#525e6b', '#ab5427'], 60);
    if (pr.hp <= 0) { removeProp(pr); ms.gone[pr.id] = s.day; spill(pr.def.drop, pr.x, pr.y); burst(pr.x, pr.y - 8, 10, 16, ['#525e6b', '#3a4452', '#707c84'], 80); G.xp(4); if (pr.p === 'crack') { G.toast('A service recess. It is not on the map.'); G.xp(20); sfx.quest(); } }
  }
}
export function lampNear(tx, ty) { const st = G.station(); return (mapState('home').placed || []).some(m => m.p === 'growlamp' && st.run.has(m.id) && dist(m.x, m.y - 4, tx * T + 8, ty * T + 8) < 3.3 * T); }
export const ripe = so => so.crop && so.d >= CROPS[so.crop].days;
function harvest(key, tx, ty) {
  const s = S(), so = mapState(G.map.id).soil[key], c = CROPS[so.crop]; let n = irange(...c.n); if (s.perks.thumb && Math.random() < 0.34) n *= 2;
  delete so.crop; delete so.d; for (let i = 0; i < n; i++) drop(c.give, 1, tx * T + 8, ty * T + 8); if (Math.random() < 0.55) drop({ pale: 's_pale', glowcap: 's_glow', potato: 's_potato', wormwood: 's_worm', onion: 's_onion', beet: 's_beet' }[c.give], irange(1, 2), tx * T + 8, ty * T + 8);
  s.st.harvest++; sfx.pop(); burst(tx * T + 8, ty * T + 8, 4, 6, ['#73935c', '#c9a980']); G.xp(c.xp); G.p.cd = 0.18;
}
function placeItem(it, h, tx, ty) {
  if (G.map.id !== 'home') { G.toast('You can only build at Polynnaya'); sfx.no(); return; } const def = PROPS[it.prop], x = tx * T + 8, y = ty * T + 13, r = def.solid || [-20, -20, 40, 20];
  const m = matAt(x, y - 4); for (let yy = y + r[1]; yy <= y + r[1] + r[3]; yy += 4) for (let xx = x + r[0]; xx <= x + r[0] + r[2]; xx += 4) if (wall(xx, yy)) { G.toast('No room for it there'); sfx.no(); return; }
  if (def.solid && Math.abs(G.p.x - x) < -r[0] + 4 && G.p.y > y + r[1] - 1 && G.p.y < y + 5) { G.toast('You are standing in the way'); sfx.no(); return; } if (!m) return;
  const d = { p: it.prop, x, y, id: 'm' + Date.now().toString(36) + ((Math.random() * 99) | 0) }; mapState('home').placed.push(d); addProp({ ...d, placed: 1 }); ST.remove(S(), h.id, 1); sfx.build(); burst(x, y, 2, 8, ['#707c84', '#9da89f']); G.xp(5);
  const st = G.station(), need = HM.NEED[it.prop]; if (need && !st.run.has(d.id)) G.toast('Not enough power to run it. Build another generator.'); if (it.prop === 'dieselgen') G.toast('It needs a Fuel Can. Press E beside it.');
}
export function eat(i) {
  const s = S(), h = s.inv[i], it = ITEMS[h.id], k = s.perks.stomach ? 1.4 : 1; s.hp = Math.min(ST.hpCap(s), s.hp + (it.heal || 0) * k); s.en = Math.min(100, s.en + (it.en || 0) * k); s.rad = clamp(s.rad + (it.rad || 0), 0, 100); if (it.buff) s.buffs[it.buff[0]] = it.buff[1];
  h.n--; if (!h.n) s.inv[i] = null; sfx.pop(); if (it.heal) float(G.p.x, G.p.y - 28, '+' + Math.round(it.heal * k), '#a9bc7c'); if (it.rad < 0) float(G.p.x, G.p.y - 36, it.rad + ' RAD', '#a4e6c4');
}
export function equip(i) { const s = S(), h = s.inv[i], sl = ITEMS[h.id].t; if (sl === 'back') { if (ST.carry(s, h, i)) sfx.build(); else G.toast('Everything you carry does not fit in that one'); return; } const old = s[sl]; s[sl] = h; s.inv[i] = old; if (sl === 'mask') G.toast('Press G to pull the mask on'); if (!s.mask) s.maskOn = 0; sfx.build(); }
export function unequip(sl) { const s = S(); if (!s[sl]) return; if (sl === 'back') { if (ST.carry(s, null)) sfx.pop(); else G.toast('Empty some pockets first'); return; } const left = ST.add(s, s[sl].id, 1, s[sl]); if (left) { G.toast('Your pockets are full'); return; } s[sl] = null; if (sl === 'mask') s.maskOn = 0; }
export function fitFilter(want) { const id = ITEMS[want]?.t === 'filter' ? want : G.count('filter') ? 'filter' : 'bigfilter'; const s = S(); if (!s.mask) { G.toast('You need a gas mask first'); sfx.no(); return false; } if (s.filter > 100) { G.toast('The filter is still good'); return false; } if (!ST.remove(s, id, 1)) return false; s.filter = (ITEMS[id].secs || 120) * (s.perks.breath ? 1.5 : 1); sfx.reload(); G.toast('New filter fitted', 'filter'); return true; }
export function toggleMask() { const s = S(); if (!s.mask) { G.toast('You have no gas mask'); return; } if (!s.maskOn && s.filter <= 0 && !fitFilter()) { G.toast('No filter left', 'filter'); return; } s.maskOn = s.maskOn ? 0 : 1; sfx.click(); }

// ---------- fighting ----------
function swing() { if (!spend(0.5)) return; const it = ST.gun(held()), p = G.p; p.act = { t: 0, dur: it.rate, id: held().id, a: p.aim, fx: () => melee(it, 1) }; p.cd = it.rate + 0.06; sfx.swing(); noise(p.x, p.y, 30); }
function melee(it) {
  const p = G.p, s = S(); let any = false; for (const f of [...G.foes]) { if (f.hidden) continue; const d = dist(p.x, p.y, f.x, f.y), a = Math.atan2(f.y - p.y, f.x - p.x); if (d < it.reach + f.r && (d < 14 || Math.abs(angDiff(a, p.aim)) < 1.05)) { let dmg = it.dmg * range(0.85, 1.15); if (s.trait === 'garden') dmg *= 0.8; if (s.buffs.strong) dmg *= 1.25; hurtFoe(f, dmg, p.aim, 120, 0, held()); any = true; } }
  if (any) { sfx.hit(); G.shake = 2.5; } return any;
}
function shoot(h, first) {
  const s = S(), p = G.p, g = ST.gun(h); if (!g.auto && !first) return; if (p.reload > 0) return; if (MEM.jams(h)) { sfx.dry(); p.cd = 0.5; G.toast(`${MEM.nameOf(h)} jams. It hates damp.`); return; }
  if (s.burn) { if (s.rounds < 1) { s.burn = 0; G.toast('No clean rounds left'); return; } if (!MEM.spares(h)) s.rounds--; } else { if (!(h.a > 0)) { if (!reload(h)) sfx.dry(); return; } h.a--; }
  const spread = g.spread * (s.perks.steady ? 0.55 : 1) * (s.buffs.drunk ? 2.6 : 1) * (p.moving ? 1.35 : 1); let dmg = g.dmg * (s.trait === 'soldier' ? 1.2 : 1) * (s.buffs.strong ? 1.25 : 1) * (s.burn ? 2.3 : 1);
  const mx = p.x + Math.cos(p.aim) * 12, my = p.y + Math.sin(p.aim) * 8; for (let i = 0; i < g.pel; i++) { const a = p.aim + MEM.pulls(h) + (Math.random() + Math.random() - 1) * spread; G.shots.push({ x: p.x + Math.cos(a) * 9, y: p.y + Math.sin(a) * 6, a, v: range(400, 440), dmg, life: g.pel > 1 ? 0.3 : 0.75, me: 1, gold: s.burn, w: h, pc: DP.trait(h, 'pierce') | 0 }); }
  p.cd = g.rate; p.kick = 0.1; const quiet = g.noise < 100; flash(mx, my - 2, quiet ? 50 : 120, s.burn ? '#fff0b0' : '#efb85a', quiet ? 0.5 : 1.1, 0.08); (s.burn ? sfx.gold : g.pel > 1 ? sfx.boom : () => sfx.shot(quiet))(); G.shake = g.pel > 1 ? 5 : s.burn ? 4 : 2; noise(p.x, p.y, g.noise);
  G.parts.push({ x: p.x, y: p.y, z: 12, vx: -Math.cos(p.aim) * 22 + range(-10, 10), vy: range(-14, 14), vz: 46, g: 190, c: '#d48536', life: 0.7 });
}
export function reload(h = held()) { const s = S(), p = G.p; if (!h || ITEMS[h.id].t !== 'gun') return false; const g = ST.gun(h); if (p.reload > 0 || (h.a || 0) >= g.mag) return false; if (!G.count(g.ammo)) { G.toast('Out of ' + ITEMS[g.ammo].n.toLowerCase(), g.ammo); return false; } p.reload = p.reloadMax = g.reload * (s.perks.steady ? 0.75 : 1) * DP.sum('reload'); p.rh = h; sfx.reload(); return true; }
const FOE = {
  rat: { hp: 14, v: 80, dmg: 6, xp: 6, r: 7, h: 6 }, blind: { hp: 62, v: 96, dmg: 18, xp: 24, r: 10, h: 16 }, moth: { hp: 13, v: 66, dmg: 6, xp: 9, r: 9, h: 18, fly: 1 }, bandit: { hp: 46, v: 52, dmg: 9, xp: 24, r: 8, h: 13 }, vod: { hp: 340, v: 62, dmg: 22, xp: 190, r: 22, h: 24, boss: 'Vodyanoy, the Old Man of the Water' }, ...FOES, ...FOES6, ...FOES7, ...FOES8,
};
export function spawnFoe(kind, x, y, o = {}) { const d = FOE[kind]; const f = { kind, x, y, hx: x, hy: y, ...d, max: d.hp, st: o.st || (o.sleep ? 'sleep' : kind === 'vod' ? 'hide' : 'idle'), t: range(0, 2), cd: 0, face: 1, a: range(0, 6.28), fr: range(0, 4), kx: 0, ky: 0, idx: o.idx, sum: o.sum, host: o.host }; if (kind === 'bandit') { f.look = person(pick(LOOKS.bandit)); f.dir = 0; f.gun = Math.random() < 0.3 ? 'truba' : 'nagan'; } if (kind === 'vod') f.hidden = 1; if (!f.fly && kind !== 'vod' && kind !== 'rus') unstick(f); DP.born(f, o); SF.born(f, o); WL.born(f); G.foes.push(f); return f; }
export function hurtFoe(f, dmg, a, kb = 60, gold, by) { // by = the weapon in your hand, which remembers this
  if (f.side) { if (f.side === 'me') return; FR.hit(f); dmg = FR.struck(f, dmg, a); } if (LO.mine(f) && !(dmg = LO.struck(f, dmg, gold))) return; if (WL.mine(f) && !(dmg = WL.struck(f, dmg, kb))) return; dmg = DP.struck(f, dmg, by); if (SF.mine(f)) dmg = SF.struck(f, dmg); const s = S(); const unaware = f.st === 'sleep' || f.st === 'idle' || f.st === 'look'; if (unaware && s.perks.dark) dmg *= 2.5; else if (unaware && f.st === 'sleep') dmg *= 1.5; if (by) dmg *= MEM.strike(by, f, unaware); f.by = by ? { it: by, unaware, gold } : f.burn > 0 ? f.by : by;
  f.hp -= dmg; f.hit = 0.1; if (f.peace) RD.angry(); if (!['vod', 'rus', 'lesh'].includes(f.kind)) { f.kx += Math.cos(a) * kb; f.ky += Math.sin(a) * kb; } float(f.x + range(-4, 4), f.y - f.h - 12, Math.round(dmg), gold ? '#ffe7a6' : unaware ? '#d4513d' : '#e2e4d4'); GORE.struck(f, dmg, a, kb);
  if (f.st === 'idle' || f.st === 'look' || f.st === 'sleep') { f.st = 'hunt'; f.tx = G.p.x; f.ty = G.p.y; f.t = 5; if (f.kind === 'blind') sfx.blind(); }
  if (f.hp <= 0 && !WL.falls(f, kb)) killFoe(f, 0, dmg, a, kb);
}
export function maul(f, dmg, a, by) { // one creature hurting another. Nobody gets any credit for it
  if (f.shield) dmg = FR.struck(f, dmg, a); f.hp -= dmg; f.hit = 0.1; f.by = null; f.kx += Math.cos(a) * 50; f.ky += Math.sin(a) * 50; GORE.struck(f, dmg, a, 50); if (['idle', 'look', 'sleep'].includes(f.st) && !['scav', 'echo', 'shade', 'rat', 'moth'].includes(f.kind)) { f.st = 'hunt'; f.tx = by.x; f.ty = by.y; f.t = 5; } f.qt = 0; if (f.hp <= 0) killFoe(f, 2, dmg, a, 50);
}
function killFoe(f, quiet, dmg = 0, a = 0, kb = 0) {
  const i = G.foes.indexOf(f); if (i < 0) return; G.foes.splice(i, 1); const s = S(); if (f.idx != null) mapState(G.map.id).dead[f.idx] = s.day; if (quiet === 1) return; WL.died(f); FR.died(f); f.eaten = quiet; if (!quiet) { s.st.kills++; G.xp(f.xp); } if (f.by) MEM.kill(f.by.it, f, f.by.unaware, f.by.gold); if (f.by || f.kind === 'vod') REP.killed(f); spill(f.kind, f.x, f.y); if (f.kind === 'bandit' && Math.random() < 0.12) drop(f.gun, 1, f.x, f.y); GORE.killed(f, dmg, a, kb);
  if (LO.mine(f)) LO.died(f); DP.died(f); SF.died(f); if (f.kind === 'vod') { s.flags.vod = 1; sfx.vod(); G.shake = 8; G.toast('The water goes still.'); for (const o of [...G.foes]) if (o.sum) killFoe(o, 1); }
}
export function hurt(n, a = 0, kb = 90, why = 'The tunnel took you.') {
  const s = S(), p = G.p; if (p.inv > 0 || G.dead) return; if (s.body) n *= (1 - ITEMS[s.body.id].armor) * 0.95 ** (s.body.lv || 0); n *= DP.sum('take'); s.hp -= n; p.inv = 0.45; p.hit = 0.12; G.hurt = 1; G.shake = 4; p.kx += Math.cos(a) * kb; p.ky += Math.sin(a) * kb; sfx.hurt(); float(p.x, p.y - 30, '-' + Math.round(n), '#d4513d'); GORE.player(n, a); if (s.hp <= 0) die(why);
}
function die(why) {
  if (LO.saved()) return; const s = S(); if (s.perks.wind && s.wind !== s.day) { s.wind = s.day; s.hp = Math.min(30, ST.hpCap(s)); G.p.inv = 2; G.toast('Second wind. Not yet.'); return; } if (DP.here()) { DP.lost(why); return; } if (SF.here()) { SF.lost(why); return; }
  s.hp = 0; G.dead = 1; G.ui.close(); const soft = s.flags.sick ? 0.5 : 1, lostC = Math.floor(s.caps * 0.3 * soft), lostR = Math.floor(s.rounds * 0.2 * soft), junk = s.inv.map((x, i) => [x, i]).filter(([x]) => x && ['junk', 'mat', 'ammo'].includes(ITEMS[x.id].t)); const lost = [];
  for (let k = 0; k < 2 && junk.length; k++) { const [x, i] = junk.splice((Math.random() * junk.length) | 0, 1)[0]; lost.push(`${x.n} ${ITEMS[x.id].n}`); s.inv[i] = null; } s.caps -= lostC; s.rounds -= lostR;
  G.ui.summary(G.raid ? 'You went down by the gate' : 'You were carried home', [why, G.raid ? 'Somebody dragged you behind the stove by your collar.' : 'A caravan found you by the rails and brought you to Polynnaya.', `Missing: ${[lostC + ' caps', lostR + (lostR === 1 ? ' round' : ' rounds'), ...lost].join(', ')}.`], () => { G.dead = 0; sleep(1); });
}

// ---------- a new day ----------
export function sleep(hurtNight, bed = ['home', 'bed']) {
  const s = S(); G.ui.close(); if (G.onFade) return; if (G.raid && !hurtNight) { G.toast('Not now!'); return; } G.fadeTo = 1; G.paused = true;
  G.onFade = () => {
    saveFog(); const lines = [], fell = HM.raidLost(); if (fell) lines.push(...fell); else if (HM.tonight()) lines.push(...HM.missed(G.map.id === 'home')); const st = G.station(), h = mapState('home'); let grew = 0, dry = 0, dark = 0;
    for (const k in h.soil) { const so = h.soil[k]; if (so.crop && !ripe(so)) { const [x, y] = k.split(',').map(Number), c = CROPS[so.crop]; if (!so.w) dry++; else if (c.lamp && !lampNear(x, y)) dark++; else { so.d++; grew++; } } so.w = 0; }
    if (grew) lines.push(`${grew} ${grew > 1 ? 'beds' : 'bed'} grew in the night.`); if (dry) lines.push(`${dry} dry ${dry > 1 ? 'beds' : 'bed'} did not grow. Water them.`); if (dark) lines.push(`${dark} ${dark > 1 ? 'plants need' : 'plant needs'} a powered Grow Lamp.`);
    s.day++; s.min = 360; const use = HM.people().length, tank = HM.tankMax(); s.water = clamp(s.water + st.water - use, 0, tank); lines.push(`Water tank: ${Math.floor(s.water)} of ${tank}. The people drank ${use}.`);
    for (const m of h.placed) if (m.p === 'dieselgen' && m.fuel) { m.fuel = 0; if (ST.remove(s, 'fuel', 1)) { m.fuel = 1; lines.push('The diesel generator burned another can of fuel.'); } else lines.push('The diesel generator is out of fuel.'); }
    const stale = st.airNeed > st.airCap, sam = h.placed.some(m => m.p === 'samovar'); s.en = hurtNight ? 55 : stale ? 75 : 100; if (stale) lines.push('The air is stale. Everyone woke tired. Build a fan.'); if (sam && !hurtNight) { s.buffs.warm = 180; lines.push('Tea was ready when you woke.'); }
    s.rad = Math.max(0, s.rad - 8); s.hp = hurtNight ? ST.hpCap(s) * 0.5 : ST.hpCap(s); s.bought = {};
    if (s.flags.westSoon && !s.flags.west) { s.flags.west = 1; s.flags.westSoon = 0; G.finish('west'); lines.push('At four there was a bang. The West Gallery is open.'); }
    if (s.day === 3) { const g = pick([['medal', 1], ['tushonka', 1], ['filter', 1], ['matryoshka', 1], ['s_worm', 3], ['clock', 1]]); s.flags.gift = g; lines.push('Something was left on the step of your wagon. A slice of bread is missing.'); }
    if (s.flags.market && s.day % 3 === 0) lines.push('At 03:00 the loudspeakers chimed. There is no power to the loudspeakers.');
    if (hurtNight && s.flags.sick) { s.hp = ST.hpCap(s) * 0.85; s.en = 80; lines.push('You woke in the Sick Bay, washed and bandaged.'); } RD.dawn(lines); REP.dawn(lines); FR.dawn(lines); LO.dawn(lines); HM.dawn(lines, hurtNight); CAR.dawn(lines); if (bed[0] === 'surface') SF.dawn(lines);
    s.map = bed[0]; enter(...bed); if (s.flags.gift && s.map === 'home') { drop(s.flags.gift[0], s.flags.gift[1], 20.6 * T, 19.6 * T); s.flags.gift = 0; } ST.save({ ...s, x: G.p.x, y: G.p.y });
    G.ui.summary(`Day ${s.day}`, lines, () => { G.fadeTo = 0; G.paused = false; });
  };
}

// ---------- things you can walk up to ----------
const HM_USE = { cheat: () => 'Golden chest', pantry: () => 'Pantry', plate: q => (q.full ? 'The plate' : 'Put food on the plate'), names: () => 'Read the names', gramo: () => 'Wind the gramophone' };
function interactables() {
  const p = G.p, out = [], ms = mapState(G.map.id), [fx, fy] = DIRV[p.dir], px = p.x + fx * 7, py = p.y - 3 + fy * 7;
  if (p.ride) return Math.abs(S().car.v || 0) < 30 ? { ride: 1, label: 'Step off', x: p.x, y: p.y - 46 } : null;
  for (const n of G.npcs) if (n.own && n.hp <= 0) { if (!n.carried && G.count('bandage')) out.push([dist(px, py, n.x, n.y) - 9, 26, { heal: n, label: 'Bandage ' + PEOPLE[n.id].n, x: n.x, y: n.y - 20 }]); } else if (!n.guard) out.push([dist(px, py, n.x, n.y), 26, { n, label: n.cat ? 'Pet ' + PEOPLE[n.id].n : n.domo ? 'Say something' : 'Talk to ' + PEOPLE[n.id].n, x: n.x, y: n.y - 30 }]);
  FR.near(px, py, out);
  for (const q of G.props) {
    const u = q.def.use; if (!u || u === 'mine') continue; if (u === 'car') { out.push(...CAR.near(px, py, 13)); continue; } const r = q.def.solid, dx = r ? Math.max(q.x + r[0] - px, 0, px - q.x - r[0] - r[2]) : Math.abs(px - q.x), dy = r ? Math.max(q.y + r[1] - py, 0, py - q.y) : Math.abs(py - q.y + 3); let d = Math.hypot(dx, dy), label = '', reach = 13;
    if (u === 'crate') { if (q.deco) continue; label = q.loot && !ms.store[q.id] ? 'Search crate' : 'Open crate'; } else if (u === 'loot') { if (q.deco || (ms.looted[q.id] && S().day - ms.looted[q.id] < 6)) continue; label = q.p === 'corpse' ? 'Search body' : 'Search ' + (q.def.what || { ammobox: 'ammunition box', shelf: 'shelf', locker: 'locker', suitcase: 'suitcase', desk: 'desk', medshelf: 'medicine shelf' }[q.p] || ''); reach = 15; }
    else if (SF.label(u, q)) { label = SF.label(u, q); reach = u === 'cityup' || u === 'updown' ? 28 : 20; } else if (CP.label(u, q)) { label = CP.label(u, q); reach = 20; } else if (BZ.label(u, q)) { label = BZ.label(u, q); reach = u === 'blanket' ? 24 : 20; } else if (HB.label(u, q)) { label = HB.label(u, q); reach = u === 'night10' ? 30 : 22; } else if (SM.label(u, q)) { label = SM.label(u, q); reach = u === 'slag16' ? 26 : 22; } else if (CB.label(u, q)) { label = CB.label(u, q); reach = 18; } else if (FR.label(u, q)) { label = FR.label(u, q); reach = 18; } else if (PAL.label(u, q)) { label = PAL.label(u, q); reach = 20; } else if (MT.label(u, q)) { label = MT.label(u, q); reach = 20; } else if (DP.label(u, q)) { label = DP.label(u, q); reach = 17; } else if (LO.label(u)) { label = LO.label(u); reach = 16; } else if (HM_USE[u]) { label = HM_USE[u](q); reach = 16; } else if (u === 'jack') label = S().car.ok ? 'Work on the handcar' : 'The tool board'; else if (u === 'wreck') { label = 'Take the axle'; reach = 16; } else if (u === 'chalk') label = 'Read the caravan board'; else if (u === 'fish') label = 'Fish here'; else if (u === 'listen') { label = 'Knock on the door'; reach = 16; } else if (u === 'bell') label = 'Ring the bell'; else if (u === 'bench') label = 'Use workbench'; else if (u === 'stove') label = 'Cook'; else if (u === 'bed') { d = dist(px, py, q.x - 22, q.y); reach = 20; label = 'Sleep until morning'; } else if (u === 'gate') label = 'Open the gate'; else if (u === 'exit') label = 'Go through: ' + q.label;
    else if (u === 'radio') label = q.tape ? (S().flags.tape ? '' : 'Take the cassette') : 'Radio'; else if (u === 'board') label = 'Read the notice board'; else if (u === 'pick') { label = 'Gather ' + ({ puffs: 'pale caps', glows: 'glowcaps', worms: 'wormwood' })[q.p]; reach = 15; } else if (u === 'machine') label = { dieselgen: q.fuel ? 'Diesel generator (running)' : 'Fill with fuel', purifier: 'Water purifier', fan: 'Ventilation fan', pedalgen: 'Pedal generator', growlamp: 'Grow lamp', samovar: G.map.id === 'home' && S().min >= 1080 && S().h.sat !== S().day ? 'Sit down for the evening' : 'Samovar', still: q.job === 2 ? 'Collect the spirit' : 'Still', rack: q.job === 2 ? 'Collect the dried caps' : 'Drying rack', press: q.job === 2 ? 'Collect the reloads' : 'Cartridge press', drip: 'Drip pipe', pigpen: 'Marshal the pig', flood: 'Searchlight' }[q.p] || '';
    if (label) out.push([d, reach, { q, label, x: q.x, y: q.y - (q.tall || q.art[0].height) - 4 }]);
  }
  const [tx, ty] = targetTile(), so = ms.soil[tx + ',' + ty]; if (so && ripe(so)) out.push([0, 5, { soil: tx + ',' + ty, tx, ty, label: 'Harvest ' + ITEMS[CROPS[so.crop].give].n.toLowerCase(), x: tx * T + 8, y: ty * T - 4 }]);
  let best = null, bd = 1e9; for (const [d, r, o] of out) if (d < r && d < bd) { bd = d; best = o; } return best;
}
function interact(o) {
  const s = S(), ms = mapState(G.map.id); if (o.ride) { CAR.off(); return; } if (o.heal) { RD.heal(o.heal); return; } if (o.fac) { FR.speak(o.fac); return; }
  if (o.n) { const n = o.n, dx = G.p.x - n.x, dy = G.p.y - n.y; n.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; n.t = 4; G.ui.talk(n.id); return; }
  if (o.soil) { harvest(o.soil, o.tx, o.ty); return; } const q = o.q, u = q.def.use; if (CP.use(u, q) || CB.use(u, q) || BZ.use(u, q) || HB.use(u, q) || SM.use(u, q) || LO.use(u) || SF.use(u, q) || DP.use(u, q) || PAL.use(u, q) || MT.use(u, q) || FR.use(u, q)) return;
  if (u === 'cheat') G.ui.openCheat(); else if (u === 'car') CAR.use(o); else if (u === 'jack') CAR.work(); else if (u === 'wreck') CAR.loot(q); else if (u === 'chalk') { if (s.flags.marfa) RD.board(); else G.ui.talk('marfa'); } else if (u === 'fish') PLC.cast(q); else if (u === 'listen') PLC.listen(q); else if (u === 'bell') PLC.ring(); else if (u === 'pantry') HM.pantry(); else if (u === 'plate') HM.plate(); else if (u === 'names') HM.names(); else if (u === 'gramo' || (u === 'machine' && q.p === 'samovar' && G.map.id === 'home')) { if (u === 'gramo') HM.machine(q); else HM.samovar(); }
  else if (u === 'crate') { if (!ms.store[q.id]) { const fill = q.store || (q.loot ? rollLoot(q.loot).filter(([id]) => id !== 'caps' && id !== 'round') : []); ms.store[q.id] = Array(18).fill(null); fill.forEach(([id, n], i) => (ms.store[q.id][i] = { id, n })); } sfx.click(); G.ui.openCrate(ms.store[q.id]); }
  else if (u === 'loot') { ms.looted[q.id] = s.day; sfx.click(); const l = rollLoot(q.loot || q.p); if (q.always && !s.flags['al_' + q.id]) { s.flags['al_' + q.id] = 1; l.push([q.always, 1]); } if (!l.length) G.toast('Empty'); for (const [id, n, inst] of l) { if (id === 'caps') { s.caps += n; G.toast(n + ' caps', 'cap'); sfx.coin(); } else if (id === 'round') { s.rounds += n; G.toast(n + ' clean round' + (n > 1 ? 's' : ''), 'round'); sfx.coin(); } else G.give(id, n, 0, inst); } q.open = 1; G.xp(3); }
  else if (u === 'bench') G.ui.open('craft', 'bench'); else if (u === 'stove') G.ui.open('craft', 'stove');
  else if (u === 'bed' && G.raid) G.toast('Not now!'); else if (u === 'bed' && HM.tonight() && s.min < 1260) G.ui.ask('They come tonight', 'You can lie down for a while. Yegor will ring the bell.', [['Rest until the bell', () => { s.min = Math.max(s.min, 1195); s.en = Math.min(100, s.en + 45); s.hp = Math.min(ST.hpCap(s), s.hp + 40); }], ['Stay up', null]]);
  else if (u === 'bed') G.ui.ask('Sleep until morning?', 'Crops grow, the tank fills, and the game saves.', [['Sleep', () => sleep()], ['Stay up', null]]);
  else if (u === 'gate' && q.flag) G.ui.talk('arkady');
  else if (u === 'gate') { if (!s.flags.armed) { G.ui.talk('yegor'); return; } s.flags.gate = 1; sfx.gate(); G.shake = 4; removeProp(q); G.toast('The gate grinds open. The tunnel breathes in.'); G.quest('road'); }
  else if (u === 'exit') { sfx.clang(); travel(q.to, q.at); }
  else if (u === 'pick') { removeProp(q); ms.gone[q.id] = s.day; const c = CROPS[q.def.drop]; for (let i = 0; i < irange(1, c.n[1]); i++) drop(c.give, 1, q.x, q.y); if (Math.random() < 0.6) drop({ pale: 's_pale', glowcap: 's_glow', wormwood: 's_worm' }[c.give], irange(1, 2), q.x, q.y); sfx.pop(); G.xp(4); LO.picked(q); }
  else if (u === 'radio') { if (q.tape) { s.flags.tape = 1; G.give('tape', 1); G.quest('dawn'); G.toast('The tape is still warm.'); } else if (G.count('tape') && !s.flags.played) G.ui.tape(); else if (G.map.id === 'home') HM.radio(); else G.ui.ask('Radio', 'Static. Then, for a second, something that is almost a tune. It has a cassette deck.', [['Turn it off', null]]); }
  else if (u === 'board' && G.map.id !== 'home') REP.board({ market: 'amber', rybachya: 'blue', kuzn: 'rust', capital: 'amber' }[G.map.id]);
  else if (u === 'board') G.ui.ask('Notice board', homeBoard(), [['Step back', null]]);
  else if (u === 'machine' && G.map.id === 'home' && HM.machine(q)) return;
  else if (u === 'machine') { const st = G.station(), rec = ms.placed.find(m => m.id === q.id); if (q.p === 'dieselgen' && rec && !rec.fuel) { if (ST.remove(s, 'fuel', 1)) { rec.fuel = q.fuel = 1; sfx.build(); G.toast('The generator coughs and catches'); } else { G.toast('You have no Fuel Can', 'fuel'); sfx.no(); } return; } const on = q.fixed || st.run.has(q.id); G.ui.ask(ITEMS['m_' + q.p]?.n || 'Machine', `${ITEMS['m_' + q.p]?.d || ''}\n\n${q.p === 'rug' || q.p === 'samovar' || q.p === 'drip' ? '' : on ? 'It is running.' : 'It stands still. There is not enough power.'}`, [['Leave it', null]]); }
}

function homeBoard() { const s = S(), h = s.h, o = ['WATER IS COUNTED. SO ARE YOU.']; if (h.raid) o.push(`GUNS TO BE CLEANED. ${h.raid.day === s.day ? 'TONIGHT AT NINE.' : 'DAYS LEFT: ' + (h.raid.day - s.day) + '.'}`); o.push(HM.councilDue() ? 'Council today. Bring your own chair.' : HM.settled().length ? `Next council: day ${h.vote.day}.` : 'Lost: one button, brass. Has sentimental value.'); if (h.folk.length > 2) o.push(['Whoever borrowed the ladle: we know.', 'Choir on Thursdays. Listening is allowed.', 'Found: one tooth. Ask at the machine hall.'][s.day % 3]); o.push('To whoever moves the chairs at night: please put them back.'); return o.join('\n\n'); }

// ---------- every frame ----------
export function update(dt) {
  G.time += dt; if (G.fade !== G.fadeTo) { const d = dt * 2.6; G.fade = Math.abs(G.fadeTo - G.fade) < d ? G.fadeTo : G.fade + Math.sign(G.fadeTo - G.fade) * d; if (G.fade === 1 && G.onFade) { const f = G.onFade; G.onFade = null; f(); } }
  if (!G.map) return; G.shake = Math.max(0, G.shake - dt * 14); G.hurt = Math.max(0, G.hurt - dt * 2.2); effects(dt); if (G.title) { npcs(dt); return; } if (G.paused || G.dead) return;
  const s = S(), p = G.p; clock(dt); player(dt); npcs(dt); updateFlow(dt); for (const f of [...G.foes]) foe(f, dt); if (G.map.id === 'home') HM.tick(dt); RD.tick(dt); PLC.tick(dt); LO.tick(dt); DP.tick(dt); SF.tick(dt); MT.tick(dt); PAL.tick(dt); FR.tick(dt); CW.tick(dt); CP.tick(dt); BZ.tick(dt); HB.tick(dt); radiation(dt); reveal(dt);
  for (const k in s.buffs) { s.buffs[k] -= dt; if (s.buffs[k] <= 0) delete s.buffs[k]; } if (s.buffs.warm) s.en = Math.min(100, s.en + dt * 0.35); const cap = ST.hpCap(s); if (s.hp > cap) s.hp = cap; else if (G.map.safe && !G.raid && s.rad < 60) s.hp = Math.min(cap, s.hp + dt * 0.4);
  for (const d of [...G.drops]) { d.t += dt; d.vz -= 180 * dt; d.z += d.vz * dt; if (d.z < 0) { d.z = 0; d.vz = 0; } const r = dist(d.x, d.y, p.x, p.y); if (d.t > 0.45 && r < 34) { const a = Math.atan2(p.y - d.y, p.x - d.x), v = 150 * dt; d.x += Math.cos(a) * v; d.y += Math.sin(a) * v; if (r < 8) { if (d.id === 'caps') { s.caps += d.n; G.toast(d.n + ' caps', 'cap'); sfx.coin(); } else if (d.id === 'round') { s.rounds += d.n; G.toast(d.n + ' clean rounds', 'round'); sfx.coin(); } else { const left = ST.add(s, d.id, d.n, d.inst); if (left === d.n) { d.t = -2; if (!d.told) { d.told = 1; G.toast('Your pockets are full'); } continue; } G.toast(`${d.n - left > 1 ? d.n - left + ' ' : ''}${ITEMS[d.id].n}`, d.id); sfx.pick(); if (left) { d.n = left; continue; } } G.drops.splice(G.drops.indexOf(d), 1); } } }
  const ex = p.ride ? p.x - 9 + Math.sign(s.car.v || 0) * 31 : p.x;
  for (const e of G.map.exits) if (ex > e.x && ex < e.x + e.w && p.y > e.y && p.y < e.y + e.h) { if (G.map.id === 'road' && !RD.leave(e)) { p.x = e.x > 99 ? e.x - 8 : e.x + e.w + 10; return; } if (e.fork) { PLC.fork(e); return; } if (e.ask) { CP.leave(e); return; } if (G.raid) { p.x = e.x - 6; G.toast('Not now. They need you here.'); return; } if (e.to === 'line4' && G.map.id === 'home') sfx.gate(); travel(e.to, e.at); return; }
  G.qt = (G.qt || 0) - dt; if (G.qt <= 0) { G.qt = 0.6; for (const id in QUESTS) if (s.q[id] === 1 && !QUESTS[id].manual && QUESTS[id].steps(G).every(([, a, b]) => a >= b)) G.finish(id); }
  G.sv = (G.sv || 30) - dt; if (G.sv <= 0) { G.sv = 30; persist(); }
}
function clock(dt) { const s = S(), b = s.min; s.min += dt * 1.45 * (G.map.slow || 1); if (b < 1440 && s.min >= 1440) G.toast('Midnight. The gate closes at two.'); if (s.min >= 1560 && !G.raid) { s.min = 1559; if (G.map.id === 'home') G.ui.summary('You fell asleep on your feet', ['Someone put a coat over you.'], () => sleep()); else if (SF.here()) SF.lost('Two in the morning. You sat down on a kerb for a moment, and the grass closed over you.', 1); else if (DP.here()) DP.lost('Two in the morning. You sat down for a moment, and the dark sat down beside you.'); else { const l = Math.floor(s.caps * 0.15); s.caps -= l; G.ui.summary('Two in the morning', ['You sat down for a moment by the rails.', `A caravan carried you home. They charged ${l} caps for it.`], () => sleep(1)); } } }

function player(dt) {
  const p = G.p, s = S(), it = inHand(); p.cd -= dt; p.inv -= dt; p.hit -= dt; p.kick -= dt; if (G.fish && PLC.fishing(dt)) return;
  for (let i = 0; i < 9; i++) if (hit('Digit' + (i + 1))) { s.hot = i; p.reload = 0; sfx.ui(); } if (G.wheel) { s.hot = (s.hot + G.wheel + 9) % 9; G.wheel = 0; p.reload = 0; sfx.ui(); }
  if (hit('KeyF')) { s.flash = s.flash ? 0 : 1; sfx.click(); } if (hit('KeyG')) toggleMask(); if (hit('KeyR')) reload(); if (hit('KeyB')) { if (!s.rounds) G.toast('You have no clean rounds'); else { s.burn = s.burn ? 0 : 1; sfx.reload(); G.toast(s.burn ? 'Firing clean rounds: 2.3x damage, one round a shot' : 'Back to reloads', s.burn ? 'round' : 'rev'); } }
  const run = (input.keys.has('ShiftLeft') || input.keys.has('ShiftRight') || G.runLock) && s.en > 0, sneak = input.keys.has('ControlLeft') || input.keys.has('KeyC') || (input.stick && Math.hypot(input.mx, input.my) < 0.55);
  const m = Math.hypot(input.mx, input.my), wet = matAt(p.x, p.y - 2), inWater = wet === M.WATER || wet === M.SLUDGE; let v = sneak ? 40 : run ? 122 : 80; if (inWater) v *= 0.62; if (p.snag) v *= 0.42; if (s.en <= 0) v *= 0.65; if (s.body) v *= ITEMS[s.body.id].slow || 1; v *= DP.sum('speed'); if (p.act) v *= it && it.t === 'melee' ? 0.6 : 0.15; if (input.stick && m > 0.05) { v /= m; }
  p.moving = m > 0.05; G.running = run && !sneak; p.inWater = inWater && !p.ride; p.sneak = sneak;
  if (p.ride) CAR.drive(dt); else if (p.moving) { move(p, input.mx * v * dt, input.my * v * dt); if (run && !sneak) s.en = Math.max(0, s.en - dt * 1.3); const o = p.fr; p.fr += dt * (v / 11.5); if ((o | 0) % 2 === 0 && (p.fr | 0) % 2 === 1) { if (!sneak) sfx.step(inWater); let n = sneak ? 14 : run ? 120 : 52; if (inWater) n *= 1.5; if (s.perks.soles) n *= 0.5; noise(p.x, p.y, n); if (inWater) burst(p.x, p.y, 1, 3, ['#58b096', '#2f7672'], 25); } } else p.fr = 0;
  if (Math.abs(p.kx) + Math.abs(p.ky) > 4) { move(p, p.kx * dt, p.ky * dt); p.kx *= 1 - dt * 9; p.ky *= 1 - dt * 9; }
  G.lastX = p.moving ? input.mx : 0; G.lastY = p.moving ? input.my : 0; // Where are we looking?
  const armed = it && (it.t === 'gun' || it.t === 'melee' || it.t === 'throw'), mouse = !input.touch && input.mouse.in; G.byMouse = mouse; let want = p.aim;
  if (mouse && (armed || !G.map.safe)) want = Math.atan2(G.mouseY - (p.y - 10), G.mouseX - p.x); else if (p.moving) want = Math.atan2(input.my, input.mx);
  if (!mouse && armed) { let b = null, bd = 150; for (const f of G.foes) { if (f.hidden || f.st === 'sleep' || (f.side && FR.calm(f))) continue; const d = dist(p.x, p.y, f.x, f.y); if (d < bd && sees(p.x, p.y - 3, f.x, f.y - 3)) { bd = d; b = f; } } if (b) want = Math.atan2(b.y - b.h * 0.5 + 5 - (p.y - 4), b.x - p.x); }
  p.aim += angDiff(want, p.aim) * Math.min(1, dt * (mouse ? 26 : 13)); const da = p.moving && !(mouse && (armed || !G.map.safe)) ? Math.atan2(input.my, input.mx) : p.aim; if (p.moving || armed || (mouse && !G.map.safe)) { const c = Math.cos(da), q = Math.sin(da); p.dir = Math.abs(c) > Math.abs(q) * 0.9 ? (c > 0 ? 2 : 3) : q > 0 ? 0 : 1; }
  if (p.act) { const a = p.act; a.t += dt; if (!a.done && a.t > a.dur * 0.5) { a.done = 1; a.fx(); } if (a.t >= a.dur) p.act = null; }
  if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) { const h = p.rh; if (s.inv.includes(h)) { const g = ST.gun(h), n = Math.min(g.mag - (h.a || 0), G.count(g.ammo)); ST.remove(s, g.ammo, n); h.a = (h.a || 0) + n; sfx.click(); } } }
  G.near = interactables(); if (input.touch && G.near?.n?.cat && it && (it.t === 'place' || mapState(G.map.id).soil?.[targetTile().join(',')])) G.near = null; // the cat may walk by without stopping the work
  if (hit('KeyE') || hit('Space')) { if (G.near) { interact(G.near); return; } if (p.ride) { CAR.brake(); return; } } const down = input.mouse.down || input.use; if (input.usePressed) { if (input.touch && G.near && !(armed && G.foes.some(f => !f.hidden && f.st !== 'sleep' && !(f.side && FR.calm(f)) && dist(f.x, f.y, p.x, p.y) < 90)) && !(it && it.t === 'tool' && G.near.q?.placed)) { interact(G.near); return; } useHeld(true); } else if (down) useHeld(false);
  G.target = !p.ride && it && (it.t === 'tool' || it.t === 'seed' || it.t === 'place') ? targetTile() : null;
  // Being inside the dark makes the counter worth listening to
  p.lit = s.flash && !(G.map.safe && s.min < 1320 && G.map.id !== 'line4');
}
function npcs(dt) {
  for (const n of G.npcs) { n.t -= dt; n.hit -= dt; if (n.bt > 0) n.bt -= dt; if (n.own) continue; if (n.path && !n.go) { if (n.path.length) { const [x, y] = n.path.shift(); n.go = { x, y, on: 1 }; } else { n.path = null; n.t = range(2, 5); } } const roam = n.guard ? 0 : n.cat ? 60 : n.roam != null ? n.roam : ['anya', 'crowd1', 'crowd3', 'crowd4', 'ilya', 'zoya'].includes(n.id) ? 26 : 0; if (n.go) { const a = Math.atan2(n.go.y - n.y, n.go.x - n.x), v = (n.cat ? 34 : n.path ? 38 : 24) * dt; if (dist(n.x, n.y, n.go.x, n.go.y) < 3 || !(n.path ? ((n.x += Math.cos(a) * v), (n.y += Math.sin(a) * v), true) : move(n, Math.cos(a) * v, Math.sin(a) * v))) { n.go = null; if (!n.path) n.t = range(2, 7); } else { n.fr += dt * (n.path ? 7 : 5); n.face = Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 2 : 3) : Math.sin(a) > 0 ? 0 : 1; } } else { n.fr = 0; if (n.t <= 0) { n.t = range(2, 7); if (roam) n.go = { x: n.ax + range(-roam, roam), y: n.ay + range(-roam, roam) * 0.6 }; else if (n.dir == null && Math.random() < 0.4) n.face = irange(0, 3); } } }
}
const bite = (f, reach, kb) => { const p = f.at || G.p; if (dist(f.x, f.y, p.x, p.y) < reach) if (p !== G.p) RD.hit(p, f.dmg); else hurt(f.dmg * range(0.85, 1.15), Math.atan2(p.y - f.y, p.x - f.x), kb, { rat: 'Rats. Of all things.', blind: 'A blind one heard you.', moth: 'The moths came to your lamp.', vod: 'The Old Man of the Water kept you a while.' }[f.kind]); };
function foe(f, dt) {
  if (f.peace) { f.hit -= dt; if (f.bt > 0) f.bt -= dt; return; } const p = f.at || G.p, s = S(), me = G.p, d = dist(f.x, f.y, p.x, p.y); f.cd -= dt; f.hit -= dt; f.t -= dt; if (f.bt > 0) f.bt -= dt; if (d > 420 && f.st === 'idle' && d > SF.called()) return;
  if (Math.abs(f.kx) + Math.abs(f.ky) > 4) { if (f.fly) { f.x += f.kx * dt; f.y += f.ky * dt; } else move(f, f.kx * dt, f.ky * dt); f.kx *= 1 - dt * 8; f.ky *= 1 - dt * 8; }
  const go = (a, v) => { if (f.still) return true; f.fr += (dt * v) / 9; if (Math.abs(Math.cos(a)) > 0.15) f.face = Math.cos(a) > 0 ? 1 : -1; f.a = a; if (f.fly) { f.x += Math.cos(a) * v * dt; f.y += Math.sin(a) * v * dt; return true; } return move(f, Math.cos(a) * v * dt, Math.sin(a) * v * dt, f.kind === 'rat' ? 3 : 4); };
  const wander = v => { if (f.t <= 0) { f.t = range(1, 3.4); f.wa = Math.random() < 0.5 ? null : dist(f.x, f.y, f.hx, f.hy) > 46 ? Math.atan2(f.hy - f.y, f.hx - f.x) : range(0, 6.28); } if (f.wa != null) go(f.wa, v); };
  const inBeam = s.flash && dist(f.x, f.y, me.x, me.y) < 130 && Math.abs(angDiff(Math.atan2(f.y - me.y, f.x - me.x), me.aim)) < 0.42;
  if (f.kind !== 'shade' && f.kind !== 'echo' && DP.baited(f, go)) return; if (WL.hunts(f, dt, go)) return; if (f.side && FR.think(f, dt, d, go, wander)) return;
  if (f.kind === 'rat') {
    if (f.st === 'idle') { wander(26); if (d < 86 && (sees(f.x, f.y - 2, p.x, p.y - 2) || d < 30)) { f.st = 'hunt'; sfx.rat(); } return; }
    if (d > 260) { f.st = 'idle'; return; } const pack = G.foes.filter(o => o.kind === 'rat' && dist(o.x, o.y, p.x, p.y) < 110).length; if (f.leap > 0) { f.leap -= dt; go(f.a, 190); if (d < 12 && f.cd <= 0) { f.cd = 0.9; bite(f, 14, 50); f.leap = 0; f.back = 0.4; } return; } if (f.back > 0) { f.back -= dt; go(Math.atan2(f.y - p.y, f.x - p.x), 70); return; }
    // Rats hate the lamp. Alone they circle it, in a pack they do not care.
    if (inBeam && pack < 3 && d < 80) { go(Math.atan2(f.y - p.y, f.x - p.x) + (f.x > p.x ? 1.1 : -1.1), f.v * 0.8); if (Math.random() < dt * 0.7) f.leap = 0.28; return; }
    if (d < 40 && f.cd <= 0) { f.leap = 0.26; f.a = Math.atan2(p.y - f.y, p.x - f.x); sfx.rat(); return; } go(chaseDir(f, p.x, p.y) + Math.sin(G.time * 5 + f.hx) * 0.4, f.v);
  } else if (f.kind === 'blind') {
    if (f.st === 'sleep') return; if (f.st === 'idle') { wander(16); if (d < 17) { f.st = 'hunt'; f.t = 4; sfx.blind(); } return; } if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.rec = 0.55; bite(f, 31, 170); G.shake = Math.max(G.shake, 1); sfx.swing(); } return; } if (f.rec > 0) { f.rec -= dt; return; }
    if (d < 26 && f.cd <= 0) { f.wind = 0.36; f.cd = 1.15; f.face = p.x > f.x ? 1 : -1; f.tx = p.x; f.ty = p.y; f.t = 3.5; return; } if (d < 30) { f.tx = p.x; f.ty = p.y; f.t = 3; } const dt2 = dist(f.x, f.y, f.tx, f.ty); if (dt2 < 8 || f.t <= 0) { if (f.t <= 0) { f.st = 'idle'; f.hx = f.x; f.hy = f.y; f.t = 1; bark(f, '...?', 1.5); } return; }
    go(dist(f.tx, f.ty, p.x, p.y) < 40 ? chaseDir(f, p.x, p.y) : Math.atan2(f.ty - f.y, f.tx - f.x), f.v);
  } else if (f.kind === 'moth') {
    // Moths go to light. Put the lamp out and they lose interest.
    if (s.flash && !G.map.safe && d < 170 && (d < 70 || sees(f.x, f.y, p.x, p.y))) { if (f.st !== 'hunt') sfx.moth(); f.st = 'hunt'; } else if (f.st === 'hunt') f.st = 'idle'; f.fr += dt * 9; if (f.st === 'hunt') { if (f.back > 0) { f.back -= dt; go(Math.atan2(f.y - p.y, f.x - p.x), 80); return; } go(Math.atan2(p.y - f.y, p.x - f.x) + Math.sin(G.time * 4 + f.hx) * 0.9, f.v * (d < 40 ? 1.5 : 1)); if (d < 11 && f.cd <= 0) { f.cd = 1; f.back = 0.7; bite(f, 13, 30); burst(p.x, p.y, 14, 8, ['#dccb9e', '#b39c74'], 40); } } else go(Math.atan2(f.hy + Math.sin(G.time * 0.9 + f.hx) * 26 - f.y, f.hx + Math.cos(G.time * 0.7 + f.hy) * 34 - f.x), 30);
  } else if (f.kind === 'bandit') bandit(f, dt, f.at ? dist(f.x, f.y, f.at.x, f.at.y) : d, go, wander, inBeam); else if (LO.mine(f)) LO.think(f, dt, d, go); else if (WL.mine(f)) WL.think(f, dt, d, go, wander); else if (SF.mine(f)) SF.think(f, dt, d, go, wander); else if (DP.mine(f)) DP.think(f, dt, d, go, () => sees(f.x, f.y - 3, p.x, p.y - 3)); else vod(f, dt, d);
}
function bandit(f, dt, d, go, wander) {
  const p = f.at || G.p, s = S(), range0 = f.raid ? 210 : s.flash ? 165 : p.sneak ? 55 : 88, vis = d < (f.st === 'hunt' ? 210 : range0) && sees(f.x, f.y - 3, p.x, p.y - 3), face = a => { const c = Math.cos(a), q = Math.sin(a); f.dir = Math.abs(c) > Math.abs(q) * 0.9 ? (c > 0 ? 2 : 3) : q > 0 ? 0 : 1; f.aim = a; };
  if (f.st === 'idle') { wander(18); if (f.wa != null) face(f.wa); if (Math.random() < dt * 0.05 && d < 190) bark(f, pick(FR.says(f, 'idle') || BARKS.idle), 3); if (vis) alert(f); return; }
  if (f.st === 'look') { const a = Math.atan2(f.ty - f.y, f.tx - f.x); if (dist(f.x, f.y, f.tx, f.ty) > 14) go(a, 34); face(a); if (vis) alert(f); else if (f.t <= 0) f.st = 'idle'; return; }
  if (vis) { f.tx = p.x; f.ty = p.y; f.t = 6; const a = Math.atan2(p.y - f.y, p.x - f.x); face(a); f.sw = (f.sw || 0) - dt; if (f.sw <= 0) { f.sw = range(0.7, 1.7); f.sd = pick([-1, 1, 0]); } const best = f.gun === 'truba' ? 50 : 96, slow = f.slow > 0 ? 0.4 : f.glare ? 0.75 : 1; go(d > best + 22 ? chaseDir(f, p.x, p.y) : d < best - 26 ? a + Math.PI : a + (f.sd * Math.PI) / 2, f.sd || d > best + 22 || d < best - 26 ? f.v * slow : 0.01); face(a);
    if (f.aimT > 0) { f.aimT -= dt; if (f.aimT <= 0) { const n = f.gun === 'truba' ? 5 : 1; for (let i = 0; i < n; i++) { const b = a + range(-1, 1) * (n > 1 ? 0.2 : 0.1) * (f.glare ? 3 : 1); G.shots.push({ x: f.x + Math.cos(b) * 9, y: f.y + Math.sin(b) * 6, a: b, v: 290, dmg: n > 1 ? 6 * (f.k || 1) : f.dmg, life: n > 1 ? 0.4 : 0.9, wild: f.side ? f : undefined }); } flash(f.x + Math.cos(a) * 12, f.y + Math.sin(a) * 8, 90, '#efb85a', 0.9, 0.08); n > 1 ? sfx.boom() : sfx.shot(); f.cd = n > 1 ? range(1.5, 2.4) : range(0.8, 1.7); noise(f.x, f.y, 180); } } else if (f.cd <= 0 && d < 190) f.aimT = 0.34; }
  else if (f.raid) { const a = chaseDir(f, G.p.x, G.p.y); go(a, f.v * (f.slow > 0 ? 0.4 : 1)); face(a); f.aimT = 0; }
  else { if (f.t <= 0) { f.st = 'idle'; bark(f, pick(FR.says(f, 'lost') || BARKS.lost)); f.hx = f.x; f.hy = f.y; return; } if (dist(f.x, f.y, f.tx, f.ty) > 12) { const a = dist(f.tx, f.ty, p.x, p.y) < 90 ? chaseDir(f, f.tx, f.ty) : Math.atan2(f.ty - f.y, f.tx - f.x); go(a, f.v); face(a); } }
}
function alert(f) { f.st = 'hunt'; f.t = 6; f.cd = range(0.4, 0.9); if (MEM.recognised(f)) f.cd += 1.8; else bark(f, pick(FR.says(f, 'alert') || BARKS.bandit)); for (const o of G.foes) if (o.kind === 'bandit' && o !== f && FR.same(o, f) && dist(o.x, o.y, f.x, f.y) < 130 && o.st !== 'hunt') { o.st = 'look'; o.tx = G.p.x; o.ty = G.p.y; o.t = 6; } }
function vod(f, dt, d) {
  const p = G.p, swim = (a, v) => { for (const o of [0, 0.7, -0.7, 1.4, -1.4]) { const x = f.x + Math.cos(a + o) * v * dt, y = f.y + Math.sin(a + o) * v * dt; if (matAt(x, y) === M.WATER && matAt(x + 10, y) === M.WATER && matAt(x - 10, y) === M.WATER) { f.x = x; f.y = y; return; } } };
  f.fr += dt * 3; if (f.st === 'hunt') f.st = f.last || 'up';
  if (f.st === 'hide') { f.hidden = 1; if (d > 215) return; if (!f.seen) { f.seen = 1; sfx.vod(); G.shake = 5; G.toast('Something large turns over in the water.'); f.t = 2; } swim(Math.atan2(p.y - f.y, p.x - f.x), d > 34 ? f.v : 8); if (Math.random() < dt * 8) burst(f.x + range(-14, 14), f.y, 1, 2, ['#58b096', '#a4e6c4'], 30); if (f.t <= 0) { f.st = 'rise'; f.t = 0.75; f.hidden = 0; sfx.splash(); burst(f.x, f.y, 2, 24, ['#58b096', '#2f7672', '#a4e6c4'], 90); } }
  else if (f.st === 'rise') { if (f.t <= 0) { f.st = 'up'; f.t = 3.1; f.cd = 0.25; f.n = 0; sfx.vod(); if (d < 44) bite(f, 46, 220); } }
  else if (f.st === 'up') { f.face = p.x > f.x ? 1 : -1; f.atk = Math.max(0, (f.atk || 0) - dt); if (f.cd <= 0) { f.cd = f.hp < f.max / 2 ? 0.75 : 1.05; f.atk = 0.35; if (d < 46) bite(f, 50, 220); else { const n = f.hp < f.max / 2 ? 5 : 3, a = Math.atan2(p.y - f.y, p.x - f.x); for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * 0.24, tt = clamp(d / 125, 0.5, 1.5); G.globs.push({ x: f.x, y: f.y, z: 26, vx: Math.cos(b) * 125, vy: Math.sin(b) * 125, vz: 90 * tt - 26 / tt, t: tt }); } sfx.splash(); } } if (f.hp < f.max * 0.5 && !f.called) { f.called = 1; for (let i = 0; i < 3; i++) spawnFoe('rat', p.x + range(-90, 90), p.y + range(-50, 50), { sum: 1 }).st = 'hunt'; G.toast('Rats pour out of the walls.'); } if (f.t <= 0) { f.st = 'hide'; f.t = range(1.6, 2.7); f.hidden = 1; sfx.splash(); burst(f.x, f.y, 2, 20, ['#58b096', '#2f7672'], 70); } }
  f.last = f.st;
}
function radiation(dt) {
  const p = G.p, s = S(); let r = G.map.air || 0, hard = SF.wading() ? WADE : 0; r += hard; // hard = what no mask will stop
  for (const f of G.foes) if (f.mark === 'hot') { const d = dist(p.x, p.y, f.x, f.y); if (d < 62) r += MARKS.hot.rad * (1 - d / 62); } const roof = SF.inside(); for (const z of G.map.rads) { if (z.drift && roof) continue; const d = dist(p.x, p.y, z.x, z.y); if (d < z.r) { const v = z.a * Math.pow(1 - d / z.r, 0.65); r += v; hard += v * (z.hot ? THROUGH : z.drift ? 0.12 : 0); } } G.radNow = lerp(G.radNow, r, Math.min(1, dt * 5)); if (s.maskOn) { s.filter -= dt * DP.sum('air'); if (s.filter <= 0) { s.filter = 0; if (G.count('filter') || G.count('bigfilter')) fitFilter(); else { s.maskOn = 0; G.toast('The filter is dead. You pull the mask off.'); } } }
  let k = r * 0.85; if (s.maskOn) k = (r - hard) * 0.085 + hard * 0.85; if (s.body) k *= 1 - (ITEMS[s.body.id].rad || 0); if (s.perks.lead) k *= 0.67; const b = s.rad; s.rad = clamp(s.rad + k * dt, 0, 100); if (b < 35 && s.rad >= 35) G.toast('You taste metal. Wormwood tea would help.', 'wtea'); if (s.rad >= 99 && !p.inv0) hurt(4, 0, 0, 'Radiation. It was quiet about it.');
}
function reveal(dt) { if (G.map.safe) return; G.rv = (G.rv || 0) - dt; if (G.rv > 0) return; G.rv = 0.25; const p = G.p, w = G.world, m = G.map; for (let a = 0; a < 6.28; a += 0.13) for (let d = 0; d < (m.city ? 210 : 132); d += 7) { const x = (p.x + Math.cos(a) * d) | 0, y = (p.y - 4 + Math.sin(a) * d) | 0; if (x < 0 || y < 0 || x >= w.w || y >= w.h) break; G.fog[(y >> 4) * m.w + (x >> 4)] = 1; if (w.occ[y * w.w + x]) break; } }
function stopped(b) { // sandbags and people in the way of a raider's bullet
  for (const q of G.props) { const c = q.def.cover; if (!c || (b.seen ||= []).includes(q)) continue; if (b.x > q.x + c[0] && b.x < q.x + c[0] + c[2] && b.y > q.y + c[1] && b.y < q.y + c[1] + c[3]) { b.seen.push(q); if (Math.random() < 0.6) { burst(b.x, b.y, 9, 4, ['#a07d5e', '#7a5b45'], 40); return true; } } }
  for (const n of G.npcs) if (n.own && n.hp > 0 && !n.walk && Math.abs(b.x - n.x) < 6 && Math.abs(b.y - n.y) < 9) { RD.hit(n, b.dmg); return true; } else if (n.guard && n.hp > 0 && Math.abs(b.x - n.x) < 6 && Math.abs(b.y - n.y) < 9) { n.hp -= b.dmg; n.hit = 0.12; burst(n.x, n.y, 10, 4, ['#9c2b2b', '#5e1a21']); sfx.hit(); return true; } return false;
}
function effects(dt) {
  GORE.tick(dt); for (const a of ['parts', 'floats', 'flashes']) G[a] = G[a].filter(q => (q.life ?? q.t) > 0); for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; if (q.z < 0) { q.z = 0; q.vz *= -0.3; q.vx *= 0.5; q.vy *= 0.5; } } for (const q of G.floats) { q.life -= dt; q.y -= dt * 16; } for (const q of G.flashes) q.t -= dt; for (const q of G.props) { if (q.jolt > 0) q.jolt -= dt; q.fr += dt; }
  if (G.paused) return; const w = G.world;
  for (const b of [...G.shots]) { b.life -= dt; const n = 4, k = (b.v * dt) / n; let dead = b.life <= 0; for (let i = 0; i < n && !dead; i++) { b.x += Math.cos(b.a) * k; b.y += Math.sin(b.a) * k; const X = b.x | 0, Y = b.y | 0; if (X < 0 || Y < 0 || X >= w.w || Y >= w.h || w.occ[Y * w.w + X] || (w.solid[Y * w.w + X] === 2 && (Y < 14 || w.solid[(Y - 13) * w.w + X]))) { dead = 1; burst(b.x, b.y, 9, 4, ['#ffe7a6', '#707c84'], 40); break; } if (DP.pops(b) || WL.stray(b)) { dead = 1; break; } if (!b.me && G.map.cover && FR.stops(b)) { dead = 1; break; } if (b.me) { for (const f of [...G.foes]) if (!f.hidden && f.side !== 'me' && !b.hits?.includes(f) && Math.abs(b.x - f.x) < f.r && Math.abs(b.y - 9 - (f.y - f.h * 0.6)) < f.r + 4) { hurtFoe(f, b.dmg * range(0.9, 1.1), b.a, 45, b.gold, b.w); sfx.hit(); if (b.pc > 0) { b.pc--; (b.hits ||= []).push(f); } else dead = 1; break; } } else if ((G.raid || G.trek) && (RD.soak(b) || stopped(b))) { dead = 1; } else if (Math.abs(b.x - G.p.x) < 6 && Math.abs(b.y - G.p.y) < 9 && G.p.inv <= 0) { if (!(G.p.ride && CAR.shield(b))) hurt(b.dmg, b.a, 60, 'Shot dead over a pair of boots.'); dead = 1; } } if (dead) G.shots.splice(G.shots.indexOf(b), 1); }
  for (const g of [...G.globs]) { g.t -= dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.vz -= 180 * dt; if (g.toss && wall(g.x, g.y)) { g.x -= g.vx * dt * 1.5; g.y -= g.vy * dt * 1.5; g.t = 0; } if (g.t <= 0 || g.z < 0) { G.globs.splice(G.globs.indexOf(g), 1); if (g.toss) { DP.land(g); continue; } burst(g.x, g.y, 2, 9, g.wet ? ['#58b096', '#2f7672', '#a4e6c4'] : ['#a5d852', '#5f8f34', '#e2f98a'], 60); sfx.splash(); flash(g.x, g.y, 44, g.wet ? '#58b096' : '#a5d852', 0.6, 0.25); if (dist(g.x, g.y, G.p.x, G.p.y) < 17) { hurt(g.dmg || 11, Math.atan2(g.vy, g.vx), 80, g.why || 'The Old Man of the Water kept you a while.'); if (!g.wet) S().rad = Math.min(100, S().rad + 3); } } }
}
export { mapState, SHOPS, PERKS };
