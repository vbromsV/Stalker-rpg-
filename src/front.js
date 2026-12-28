// The front on the Rust Line. Three groups fight over five barriers whether you are there or not. You can pay them, sneak past them, set them on each other, or take a barrier and keep it.
import { T, angDiff, clamp, dist, irange, pick, range, rng } from './util.js';
import { LATHE, PASS, POST, POSTS, RAISE, SAY, SIDE, START, STASH, UPS } from './data/front.js';
import { WON } from './data/forge.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, QUESTS } from './data/people.js';
import { FOLK } from './data/residents.js';
import { PROPS } from './art/props.js';
import { person } from './art/people.js';
import { drawLight } from './render.js';
import { LOOKS } from './maps.js';
import { G, addProp, bark, burst, drop, flash, free, hurt, mapState, move, noise, propArt, removeProp, sees, spawnFoe, travel } from './game.js';
import { sfx } from './audio.js';
import { input } from './input.js';
import * as HM from './home.js';
import * as ST from './state.js';

const S = () => G.S, F = () => G.S.front, ENEMY = ['des', 'fin', 'col'], L = { t: 0, on: 0, war: 0, seen: {}, siege: null, inwire: 0 }, here = () => G.map?.id === 'rustrun', X = p => POST[p].x * T;
const fromEast = (side, p) => side === 'col' && p !== 'gate';
export const mine = () => POSTS.filter(p => F().own[p] === 'me');
export const mad = side => F().mad[side] === S().day || F().rep[side] <= -30; // do they shoot on sight?
export const friend = side => !mad(side) && F().rep[side] >= 25;
export const hostile = f => f.side !== 'me' && (!!f.siege || mad(f.side));
export const calm = f => !!f.side && !hostile(f);
export const same = (a, b) => (a.side || 0) === (b.side || 0);
export function foes(a, b) { if (!a.side || a === b) return false; if (!b.side) return a.side === 'me' && b.kind === 'bandit'; if (a.side === b.side) return false; if (a.side === 'me') return hostile(b); if (b.side === 'me') return hostile(a); return true; }
export const says = (f, k) => (f.side ? SAY[f.side][k] : null);
export function like(side, n) { const r = F().rep; r[side] = clamp(r[side] + n, -100, 100); }

// ---------- putting people where they stand ----------
function man(side, x, y, o = {}) {
  const d = SIDE[side], f = spawnFoe('bandit', x, y, { sum: 1 }); Object.assign(f, { side, hp: d.hp, max: d.hp, dmg: d.dmg, band: d.band, face: 1, hx: f.x, hy: f.y }, o); f.gun = o.gun || pick(d.guns); f.look = o.who ? person(LOOKS[o.who]) : person(pick(d.looks)); f.dir = o.dir ?? 3; f.aim = Math.PI;
  if (o.shield) { f.v = 40; f.gun = 'nagan'; f.hp = f.max = d.hp + 20; } if (o.mg) { f.still = 1; f.gun = 'shveika'; } return f;
}
const size = p => ({ toll: 4, hall: 4, noman: 3, depot: 5, gate: 5 })[p];
const spots = (x, p) => [[x - 2.8, 24.0, { mg: 1 }], [x - 1.6, 18.6, {}], [x + 3.4, 19.4, {}], [x - 4.4, 21.2, { shield: 1 }], [x + 6, 20.6, {}]];
function garrison(p) {
  const own = F().own[p], x = POST[p].x; if (!own) return; if (own === 'me') { const m = F().me[p]; let i = 0; if (m.crew) man('me', (x - 1.6) * T, 18.8 * T, { who: m.crew, crew: m.crew, post: p, hp: 110, max: 110 }); for (; i < m.hired; i++) man('me', (x + (i ? 2.4 : 1.4)) * T, (i ? 21.6 : 17.6) * T, { hired: 1, post: p }); if (m.up.mg && (m.crew || m.hired)) { const g = G.foes.filter(f => f.side === 'me' && f.post === p).pop(); g.x = g.hx = (x - 2.9) * T; g.y = g.hy = 23.7 * T; g.still = 1; g.mg = 1; g.gun = 'shveika'; } return; }
  if (F().broken[p]) return; const n = size(p) - (F().fallen[p]?.n || 0); spots(x, p).slice(0, size(p)).filter(q => !(q[2].mg && p === 'toll')).concat(p === 'toll' ? [[x + 6, 20.6, {}]] : []).slice(0, n).forEach(([a, b, o]) => man(own, a * T, b * T, { ...o, post: p }));
}
const BASE = { des: [[122, 43.6], [127.6, 44.6], [136, 43.6], [117.6, 43], [129.6, 41.4]], fin: [[82, 42.4], [90, 40.4], [94, 41.6], [78, 42]], col: [[166, 39.6], [174, 40], [169.6, 42]] };
const CHIEF = { des: ['stepan', 126.4, 41.6], fin: ['shilo', 86.6, 43], col: ['orlov', 170, 39.4] };
export function arrive(id) {
  L.war = 0; L.siege = null; G.p.mg = null; if (id === 'kuzn') { if (!S().q.front) G.quest('front'); return; } if (!here()) return; const s = S(), f = F(); f.seen = 1;
  for (const p of POSTS) if (f.fallen[p] && s.day - f.fallen[p].day > 1 && !f.broken[p]) delete f.fallen[p]; for (const p of POSTS) garrison(p);
  for (const k in BASE) { BASE[k].forEach(([x, y], i) => man(k, x * T, y * T, { base: k, dir: i & 1 ? 0 : 2, shield: k === 'fin' && i === 2 ? 1 : 0 })); if (mad(k)) man(k, CHIEF[k][1] * T, CHIEF[k][2] * T, { base: k, hp: 95, max: 95 }); else { const [n, x, y] = CHIEF[k]; G.npcs.push({ id: n, x: x * T, y: y * T, ax: x * T, ay: y * T, face: 0, dir: 0, fr: 0, t: 2, side: k, roam: 0 }); } }
  for (const q of G.props) if (q.def.use === 'boom11' && ok(q.post)) lift(q, 1); if (f.lamp.day === s.day) for (const q of [...G.props]) if (q.p === 'tower' && f.lamp[q.post]) dark(q);
  if (f.siege?.day === s.day) G.toast(`${SIDE[f.siege.side].n} are on their way to your post: ${POST[f.siege.post].n}`);
}
function skirmish() { // whoever wants the middle meets there. They do not wait for you to be ready
  const f = F(), k = S().day; if (L.war || f.own.noman || f.warday === k || f.siege?.day === k) return; if (Math.abs(G.p.x - X('noman')) > 330 || G.p.y > 25 * T || G.p.y < 11 * T) return; L.war = 1; f.warday = k; const near = p => { const o = f.own[p]; return o && o !== 'me' ? o : null; }, a = near('hall') === 'fin' && rng(k * 31)() < 0.5 ? 'fin' : 'des', b = near('depot') && near('depot') !== a ? near('depot') : a === 'col' ? 'fin' : 'col', x = X('noman');
  for (let i = 0; i < 3; i++) { man(a, x - (4.6 + (i % 2)) * T, (16.8 + i * 1.8) * T, { dir: 2, gun: i ? 0 : 'nagan', patrol: 1 }); man(b, x + (4.6 + (i % 2)) * T, (17 + i * 1.8) * T, { patrol: 1, shield: i === 1 ? 1 : 0 }); } G.toast(`Shooting ahead. ${SIDE[a].n} and ${SIDE[b].n.replace('The', 'the')}`);
}

// ---------- how they think ----------
export function think(f, dt, d, go, wander) { // true = nothing to do with you
  if (f.slow > 0) f.slow -= dt; const p = G.p;
  if (hostile(f)) {
    if (f.siege && f.st !== 'hunt') { const x = X(f.siege); f.face = 1; if (Math.abs(f.x - x) > 34) { const a = Math.atan2(18.6 * T - f.y, x - f.x); go(a, f.v * (f.slow > 0 ? 0.4 : 1)); f.aim = a; f.dir = Math.cos(a) > 0 ? 2 : 3; } if (d < 200 && sees(f.x, f.y - 3, p.x, p.y - 3)) { f.st = 'hunt'; f.t = 6; } return f.st !== 'hunt'; }
    if (f.mg) { const a = Math.atan2(p.y - f.y, p.x - f.x), front = Math.abs(angDiff(a, Math.PI)) < 1.05; if (!front) { f.aimT = 0; if (d < 60 && !p.sneak) { f.mg = 0; f.still = 0; f.gun = 'nagan'; } return true; } if (f.st === 'hunt' && d < 240 && sees(f.x, f.y - 3, p.x, p.y - 3)) { burstOf(f, a, dt); return true; } }
    return false;
  }
  if (f.side === 'me' && (f.st === 'look' || f.st === 'hunt')) f.st = 'idle'; if (f.st !== 'idle') f.st = 'idle'; f.aimT = 0;
  if (p.ride && Math.abs(f.y - G.car.y) < 16 && Math.abs(f.x - G.car.x) < 90) { move(f, 0, (f.y < G.car.y ? -1 : 1) * 80 * dt); return true; }
  if (f.still || f.base) { if (d < 70) look(f, p); } else if (dist(f.x, f.y, f.hx, f.hy) > 16) { const a = Math.atan2(f.hy - f.y, f.hx - f.x); go(a, 34); f.dir = Math.abs(Math.cos(a)) > 0.6 ? (Math.cos(a) > 0 ? 2 : 3) : Math.sin(a) > 0 ? 0 : 1; } else { if (d < 80) look(f, p); if (f.patrol && !G.foes.some(o => foes(f, o)) && d > 60) { f.hx += (f.hx < X('noman') ? -1 : 1) * 30; if (Math.abs(f.hx - X('noman')) > 260) f.hx = f.x; } }
  if (Math.random() < dt * 0.05 && d < 190 && !(f.bt > 0)) bark(f, pick(SAY[f.side].idle), 3); return true;
}
const look = (f, p) => { const x = p.x - f.x, y = p.y - f.y; f.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 2 : 3) : y > 0 ? 0 : 1; f.aim = Math.atan2(y, x); };
function burstOf(f, a, dt) { f.aim = a; f.mgT = (f.mgT ?? 0.7) - dt; if (f.mgT > 0) { f.aimT = 0.2; return; } f.aimT = 0; f.mgR = (f.mgR || 0) - dt; if (f.mgR > 0) return; f.mgR = 0.09; f.mgN = (f.mgN || 0) + 1; tracer(f.x - 12, f.y - 2, a + range(-0.09, 0.09), 9, f); if (f.mgN > 9) { f.mgN = 0; f.mgT = range(1.3, 2.1); } }
function tracer(x, y, a, dmg, wild, me) { G.shots.push({ x, y, a, v: 340, dmg, life: 0.8, wild: me ? undefined : wild, me: me ? 1 : 0 }); flash(x, y - 4, 90, '#efb85a', 0.9, 0.07); sfx.shot(); noise(x, y, 220); }
export function struck(f, dmg, a) { // a shield: from the front almost nothing gets through
  if (!f.shield || Math.abs(angDiff(a + Math.PI, f.aim || 0)) > 0.95) return dmg; burst(f.x + Math.cos(f.aim) * 9, f.y, 10, 7, ['#ffe7a6', '#9da89f', '#707c84'], 80); sfx.clang(); if (!S().flags.shieldtip) { S().flags.shieldtip = 1; G.toast('It bounces off the shield. Get round behind'); } return dmg * 0.08;
}
export function stops(b) { // sandbags and crates between you and them
  for (const q of G.props) { const c = q.def.cover; if (!c || (b.seen ||= []).includes(q)) continue; if (b.x > q.x + c[0] && b.x < q.x + c[0] + c[2] && b.y > q.y + c[1] && b.y < q.y + c[1] + c[3]) { b.seen.push(q); if (b.wild && dist(b.wild.x, b.wild.y, q.x, q.y) < 44) continue; if (Math.random() < 0.6) { burst(b.x, b.y, 9, 4, ['#6a6554', '#4d493e'], 40); return true; } } } return false;
}
export function hit(f) { if (f.side === 'me') return; if (!f.siege && !mad(f.side)) { like(f.side, -8); rouse(f.side); } }
export function rouse(side, why) { // now everybody on this side knows
  const was = mad(side); F().mad[side] = S().day; if (!was) { G.toast(why || `${SIDE[side].n} are shooting at you`); sfx.alarm?.(); } for (const n of G.npcs.filter(n => n.side === side)) { G.npcs.splice(G.npcs.indexOf(n), 1); man(side, n.x, n.y, { base: side, hp: 95, max: 95 }); }
  let first = 1; for (const f of G.foes) if (f.side === side && dist(f.x, f.y, G.p.x, G.p.y) < 230) { f.st = 'hunt'; f.t = 6; f.tx = G.p.x; f.ty = G.p.y; f.cd = range(0.3, 1); if (first) { first = 0; bark(f, pick(SAY[side].alert), 2.4); } }
}
export function died(f) {
  if (!f.side) return; const F0 = F(), s = S(); if (f.side === 'me') { const m = F0.me[f.post]; if (!m) return; if (f.crew) { const w = HM.who(f.crew); if (w) { w.away = s.day + 2; w.post = null; } m.crew = null; G.toast(`${FOLK[f.crew].n} is hit, and is carried home. Two days in bed`); } else m.hired = Math.max(0, m.hired - 1); return; }
  F0.pow[f.side] = Math.max(0.3, F0.pow[f.side] - 0.05); if (f.by) { like(f.side, -4); for (const o of ENEMY) if (o !== f.side) like(o, 1.5); } if (Math.random() < 0.75) drop(SIDE[f.side].drop, 1, f.x, f.y); if (Math.random() < 0.6) drop('gunpart', irange(1, 2), f.x, f.y);
  if (f.siege && !G.foes.some(o => o.siege) && L.siege?.wave > 1) held(); if (!f.post || f.siege) return; const x = (F0.fallen[f.post] ||= { n: 0, day: s.day }); x.n++; x.day = s.day; if (!G.foes.some(o => o.post === f.post && o.side === f.side)) { F0.broken[f.post] = s.day; for (const q of G.props) if (q.def.use === 'boom11' && q.post === f.post) lift(q); G.toast(`${POST[f.post].n} stands empty. The desk by the wall is yours, if you want it`); G.xp(40); sfx.quest(); }
}

// ---------- getting past ----------
const guards = p => G.foes.filter(f => f.post === p && f.side !== 'me' && !f.siege);
export const ok = p => { const f = F(), o = f.own[p]; return !o || o === 'me' || !!f.broken[p] || (!mad(o) && (f.paid[p] === S().day || friend(o))); };
function lift(q, quiet) { if (q.up) return; q.up = 1; q.art = propArt('boomUp'); if (!quiet) sfx.gate(); }
function pass(p) { F().paid[p] = S().day; for (const q of G.props) if (q.def.use === 'boom11' && q.post === p) lift(q); }
const FOOD = () => S().inv.find(i => i && ITEMS[i.id].meal)?.id;
export function talk(p) { // at the boom, at the desk, or to a guard
  const f = F(), side = f.own[p], s = S(), bye = ['Step back', null]; if (side === 'me' || !side || f.broken[p]) { post(p); return; } const d = SIDE[side], q = PASS[side], done = t => G.ui.ask(POST[p].n, t, [['Walk on', null]]); if (mad(side)) { G.toast('They are done talking'); return; }
  if (f.paid[p] === s.day || friend(side)) { G.ui.ask(POST[p].n, friend(side) ? { des: '"You again. Mind the wire, it is on the left today."', fin: '"Family goes free. Do not tell my family."', col: '"Pass. You are in the book now. On a good page."' }[side] : 'They have seen you. They look past you, which is what you paid for.', [['Walk on', null]]); return; }
  const food = FOOD(), can = side === 'des' ? !!food : s.rounds >= q.n; G.ui.ask(`${POST[p].n}. ${d.n}`, q.t, [...(can ? [[side === 'des' ? `Give them 1 ${ITEMS[food].n}` : q.b, () => { if (side === 'des') { G.takeItem(food, 1); like('des', 2); } else { s.rounds -= q.n; sfx.coin(); like(side, 1); } pass(p); done(q.ok); }]] : []), ...(side === 'col' && G.count('tagK') ? [['Show a tag. It is not yours', () => { G.takeItem('tagK', 1); pass(p); done('He reads the number, and compares it with a list. Then he salutes.\n\nYou had better not come back with the same face.'); }]] : []), ['What if I just walk through?', () => done({ des: '"Then we get frightened. You do not want us frightened."', fin: '"Then you are lost property."', col: '"Then you are the enemy. It is not personal. There is a form."' }[side])], bye]);
}
function watch(dt) { // do they see you, and have you any business being here?
  const p = G.p, s = S(), f = F(); if (p.y < 11 * T || p.y > 25 * T) { L.last = null; return; }
  for (const id of POSTS) {
    const x = X(id), own = f.own[id], dx = p.x - x; if (Math.abs(dx) > 300) continue; const g = guards(id);
    if (p.ride) { const b = G.props.find(q => q.def.use === 'boom11' && q.post === id && !q.up); if (b && Math.abs(b.x - G.car.x) < 34) { if (ok(id) || !g.length) lift(b); else { removeProp(b); burst(b.x, b.y - 20, 12, 30, ['#7a5b45', '#a07d5e', '#e2e4d4'], 100); sfx.crash(); G.shake = 6; s.car.v *= 0.6; s.car.hp = Math.max(1, s.car.hp - (s.car.plate ? 3 : 10)); like(own, -5); rouse(own, 'You drove through their barrier'); } } }
    if (!own || own === 'me' || ok(id) || mad(own) || !g.length) continue; const near = g.some(o => dist(o.x, o.y, p.x, p.y) < (s.flash ? 130 : p.sneak ? 40 : 80) && sees(o.x, o.y - 3, p.x, p.y - 3)), seen = near || L.beam === id;
    if (seen && Math.abs(dx) < 190 && !L.seen[id]) { L.seen[id] = 1; const o = g[0]; bark(o, pick(SAY[own].halt), 3.4); G.toast(own === 'des' ? 'They want to talk. Go to the boom' : 'They want paying. Go to the boom, or do not be seen'); }
    if (L.last && L.lx != null && Math.sign(L.lx - x) !== Math.sign(dx) && Math.abs(L.lx - x) < 60 && seen) { like(own, -4); rouse(own); }
  }
  L.last = 1; L.lx = p.x;
}

// ---------- searchlights, wire, the gun ----------
const lamp = q => ({ x: q.x - 15, y: q.y + 4 }), swing = q => Math.PI + Math.sin(G.time * 0.55 + q.x) * 0.62, BEAM = 236;
function dark(q) { q.out = 1; q.art = propArt('tower9o'); q.light = null; q.p = 'tower9o'; }
function lights() {
  L.beam = null; const p = G.p; for (const q of G.props) if (q.p === 'tower') {
    for (const b of G.shots) if (b.me && Math.abs(b.x - (q.x - 14)) < 16 && b.y > q.y - 96 && b.y < q.y + 4 && dist(b.x, b.y, q.x, q.y) < 100) { dark(q); const f = F(); if (f.lamp.day !== S().day) f.lamp = { day: S().day }; f.lamp[q.post] = 1; burst(q.x - 15, q.y, 84, 26, ['#ffffff', '#ffe7a6', '#9da89f'], 110); sfx.crash(); G.toast('The searchlight is out'); const o = f.own[q.post]; if (o && o !== 'me' && guards(q.post).length && !mad(o)) { for (const g of guards(q.post)) bark(g, pick(['Who did that?', 'The LAMP!', 'Nobody move!']), 2); if (guards(q.post).some(g => dist(g.x, g.y, p.x, p.y) < 90 && sees(g.x, g.y - 3, p.x, p.y - 3))) rouse(o); } break; }
    if (q.out) continue; const l = lamp(q), d = dist(l.x, l.y, p.x, p.y); if (d < BEAM && Math.abs(angDiff(Math.atan2(p.y - l.y, p.x - l.x), swing(q))) < 0.2) { L.beam = q.post; const o = F().own[q.post]; if (o && o !== 'me' && mad(o)) for (const f of guards(q.post)) if (f.st !== 'hunt') { f.st = 'hunt'; f.tx = p.x; f.ty = p.y; f.t = 7; f.cd = range(0.3, 0.9); } }
  }
}
export function draw() { if (!here()) return; for (const q of G.props) if (q.p === 'tower' && !q.out) { const l = lamp(q), a = swing(q), pts = []; for (let i = 0; i <= 8; i++) { const b = a - 0.2 + i * 0.05; pts.push(l.x + Math.cos(b) * BEAM, l.y + Math.sin(b) * BEAM); } drawLight(l.x, l.y, BEAM * 1.5, '#e8e6d2', 0.62, pts, true); } }
function wires(dt) {
  const p = G.p; L.w = (L.w || 0) - dt; let inside = 0; for (const q of G.props) { const r = q.def.snag; if (!r) continue; const on = o => o.x > q.x + r[0] && o.x < q.x + r[0] + r[2] && o.y > q.y + r[1] && o.y < q.y + r[1] + r[3]; if (!p.ride && on(p)) { inside = 1; if (p.moving && L.w <= 0) { L.w = 0.7; if (q.def.cans) { noise(p.x, p.y, 190); sfx.clack?.(0.6); q.jolt = 0.3; for (const f of G.foes) if (f.side && f.side !== 'me' && !hostile(f) && dist(f.x, f.y, p.x, p.y) < 170) { look(f, p); if (f.post && !ok(f.post)) { L.seen[f.post] = 1; bark(f, pick(['The cans!', 'Who is there?']), 2); } } } if (G.S.hp > 8) hurt(2.5, 0, 0, 'Barbed wire. It took its time.'); } } for (const f of G.foes) if (f.side && on(f)) f.slow = 0.2; }
  p.snag = inside;
}
export function use(u, q) {
  if (u === 'boom11') { talk(q.post); return true; } if (u === 'desk11') { talk(q.post); return true; } if (u === 'mg11') { man_gun(q); return true; } if (u === 'arms11') { stash(q); return true; } if (u === 'front11') { board(); return true; } if (u === 'lathe11') { lathe(); return true; } return false;
}
export function label(u, q) {
  if (u === 'boom11') return q.up || F().own[q.post] === 'me' ? '' : 'The barrier'; if (u === 'desk11') return F().own[q.post] === 'me' ? 'Your post' : !F().own[q.post] || F().broken[q.post] ? 'An empty post' : 'The toll desk'; if (u === 'mg11') return q.deco || (guards(q.post).length && F().own[q.post] !== 'me') || G.foes.some(f => f.mg && f.post === q.post) ? '' : 'Man the machine gun'; if (u === 'arms11') return q.deco || mapState('rustrun').looted[q.id] >= S().day - 2 ? '' : 'Ammunition crates'; if (u === 'front11') return 'The front board'; if (u === 'lathe11') return q.deco ? '' : 'The lathe'; return '';
}
function man_gun(q) { const s = S(), f = F(); if (f.belt.day !== s.day) f.belt = { day: s.day }; if ((f.belt[q.post] ?? 80) <= 0) { G.toast('The belt is empty. There is a new one tomorrow'); return; } G.p.mg = q; G.p.x = q.x + 4; G.p.y = q.y + 5; G.p.kx = G.p.ky = 0; sfx.reload(); G.toast(input.touch ? 'Fire to shoot. Walk to let go' : 'Hold the button to shoot. Walk to let go'); }
export function gunner() { // called instead of whatever you hold
  const p = G.p, q = p.mg; if (!q) return false; if (p.moving || !G.props.includes(q) || dist(p.x, p.y, q.x, q.y) > 30) { p.mg = null; return false; } const b = F().belt, n = b[q.post] ?? 80; if (n <= 0) { sfx.dry(); p.cd = 0.4; p.mg = null; G.toast('The belt is empty'); return true; } b[q.post] = n - 1; p.cd = 0.085; const a = p.aim + range(-0.05, 0.05); tracer(p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 9, a, 17, null, 1); G.shake = 2; return true;
}
function stash(q) {
  const own = q.side || (F().broken[q.post] ? null : F().own[q.post]), around = own && own !== 'me' && G.foes.some(f => f.side === own && dist(f.x, f.y, q.x, q.y) < 260), take = () => { mapState('rustrun').looted[q.id] = S().day; sfx.click(); for (const [id, c, a, b] of STASH[q.side || F().own[q.post]] || STASH.fin) if (ITEMS[id] || id === 'caps' || id === 'round') if (Math.random() < c) { const n = irange(a, b); if (id === 'caps') { S().caps += n; G.toast(n + ' caps', 'cap'); } else if (id === 'round') { S().rounds += n; G.toast(`${n} clean round${n > 1 ? 's' : ''}`, 'round'); } else G.give(id, n); } G.xp(6); };
  if (!around || mad(own)) { take(); return; } G.ui.ask('Ammunition crates', `They belong to ${SIDE[own].n.replace('The', 'the')}. Somebody is looking at you, in the way you look at a hand near your own pocket.`, [['Leave it', null], ['Take it anyway', () => { G.ui.close(); take(); const seen = G.foes.some(f => f.side === own && dist(f.x, f.y, G.p.x, G.p.y) < (G.p.sneak && !S().flash ? 50 : 130) && sees(f.x, f.y - 3, G.p.x, G.p.y - 3)); if (seen) { like(own, -10); rouse(own, 'They saw that'); } else G.toast('Nobody saw it. This time'); }]]);
}

// ---------- a post of your own ----------
const costOf = c => Object.entries(c).map(([k, n]) => `${n} ${ITEMS[k].n} (you have ${G.count(k)})`).join('\n'), can = c => Object.entries(c).every(([k, n]) => G.count(k) >= n), pay = c => { for (const k in c) G.takeItem(k, c[k]); };
const rebuild = () => { const g = (S().metro.rustrun ||= { open: {}, seen: {}, camp: {}, per: -1 }); g.stand = [G.p.x / T, G.p.y / T]; travel('rustrun', 'camp'); };
const fighting = () => G.foes.some(f => f.st === 'hunt' && (!f.side || hostile(f)) && dist(f.x, f.y, G.p.x, G.p.y) < 240);
export function take(p, side) { const f = F(); f.own[p] = side; delete f.broken[p]; delete f.fallen[p]; if (side === 'me') { f.me[p] = { up: {}, crew: null, hired: 0, till: 0, day: S().day }; f.calm = S().day + 2; if (S().q.flag === 1) G.finish('flag'); else S().q.flag ||= 2; } }
function post(p) {
  const f = F(), s = S(), m = f.me[p], n = POST[p].n; if (fighting()) { G.toast('Not while they are shooting'); return; }
  if (f.own[p] !== 'me') {
    const D = f.deal?.post === p ? f.deal : null; G.ui.ask(`${n} stands empty`, `The lamp is still burning on the desk. Whoever raises a flag here takes the toll, sleeps here, and gets shot at here.\n\nYour own flag needs:\n${costOf(RAISE)}`, [...(can(RAISE) ? [['Raise your own flag', () => { pay(RAISE); const was = f.own[p]; take(p, 'me'); if (was) like(was, -8); G.xp(80); sfx.build(); G.ui.close(); rebuild(); G.toast(`${n} is yours`); }]] : []), ...(D ? [[`Raise the flag of ${SIDE[D.side].n.replace('The', 'the')}`, () => { take(p, D.side); f.deal = null; like(D.side, 16); for (const o of ENEMY) if (o !== D.side) like(o, -6); s.rounds += 12; G.xp(70); sfx.coin(); G.ui.close(); rebuild(); G.toast(`${SIDE[D.side].n} pay twelve clean rounds`); }]] : []), ['Leave it as it is', null]]); return;
  }
  const upk = Object.keys(UPS).filter(k => !m.up[k]), who = m.crew ? FOLK[m.crew].n : null; const rested = (f.rest[p] === s.day);
  G.ui.ask(n, `Your flag. ${who || m.hired ? `On guard: ${[who, m.hired ? `${m.hired} hired gun${m.hired > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')}.` : 'Nobody is on guard, so nobody takes the toll.'}\nIn the till: ${m.till} clean round${m.till === 1 ? '' : 's'}.\nHow well it holds without you: ${strength(p) >= 7 ? 'like a wall' : strength(p) >= 4.5 ? 'well' : strength(p) >= 2.5 ? 'so-so' : 'badly'}.${f.siege?.post === p ? `\n\n${SIDE[f.siege.side].n} come ${f.siege.day === s.day ? 'today' : 'tomorrow'}.` : ''}`, [
    ...(m.till ? [[`Take the ${m.till} rounds`, () => { s.rounds += m.till; m.till = 0; sfx.coin(); post(p); }]] : []), ...(upk.length ? [['Build', () => build(p)]] : []), ['Who stands here', () => crew(p)],
    ...(rested || s.min > 1380 ? [] : [['Rest for two hours', () => { f.rest[p] = s.day; s.min += 120; s.hp = Math.min(ST.hpCap(s), s.hp + ST.maxHp(s) * 0.5); s.en = Math.min(100, s.en + 50); G.ui.close(); G.toast('Behind your own wall. You slept like somebody who owns a wall.'); }]]), ['Walk home, the way you know (one hour)', () => { s.min += 60; travel('home', 'east'); }], ['Get up', null]]);
}
function build(p) { const m = F().me[p]; G.ui.list(POST[p].n, 'What it could have.', Object.entries(UPS).map(([k, u]) => ({ icon: Object.keys(u.cost)[0], n: u.n, s: u.d, parts: m.up[k] ? null : Object.entries(u.cost).map(([i, n]) => [i, Math.min(n, G.count(i)), n]), b: m.up[k] ? 'Built' : 'Build', off: !!m.up[k] || !can(u.cost), f: () => { pay(u.cost); m.up[k] = 1; sfx.build(); G.xp(30); G.ui.close(); rebuild(); } })), 'What you build here stays, for as long as the post is yours.'); }
const free_ = () => HM.folk().filter(f => !FOLK[f.id].kid && !f.away);
function crew(p) {
  const m = F().me[p], s = S(), rows = []; if (m.crew) rows.push({ icon: 'bandage', n: FOLK[m.crew].n, s: 'Stands here. Has made the place almost nice.', b: 'Send home', f: () => { const w = HM.who(m.crew); if (w) { w.away = 0; w.post = null; } m.crew = null; G.ui.close(); rebuild(); } });
  else for (const q of free_()) rows.push({ icon: 'loaf', n: FOLK[q.id].n, s: 'From home. Does not get paid, but does not work at home either.', b: 'Ask', f: () => { m.crew = q.id; q.away = 1e6; q.post = p; sfx.build(); G.ui.close(); rebuild(); } });
  rows.push({ icon: 'nagan', n: `Hired guns: ${m.hired} of 2`, s: 'Inna at Kuznechnaya finds them. Each keeps one round a day out of the till.', b: m.hired < 2 ? 'Hire, 8' : 'Full', off: m.hired > 1 || s.rounds < 8, f: () => { s.rounds -= 8; m.hired++; sfx.coin(); G.ui.close(); rebuild(); } }); G.ui.list('Who stands here', 'Somebody has to hold the tin.', rows, 'A post with nobody in it takes no toll, and falls easily.');
}
export const strength = p => { const m = F().me[p]; return Object.keys(m.up).reduce((a, k) => a + (k === 'mg' && !m.crew && !m.hired ? 0 : UPS[k].def), 0.6) + (m.crew ? 2 : 0) + m.hired * 1.3 + (F().guard > S().day ? 2.2 : 0); };
function lose(p, to, lines) { const f = F(), m = f.me[p]; if (m.crew) { const w = HM.who(m.crew); if (w) { w.away = S().day + 2; w.post = null; } lines.push(`${FOLK[m.crew].n} came home from ${POST[p].n} with a bandage and without a hat.`); } delete f.me[p]; f.own[p] = to; }

// ---------- when they want it back ----------
function siege(dt) {
  const f = F(), g = f.siege, p = G.p; if (!g || g.day !== S().day) return; const x = X(g.post); if (!L.siege) { if (Math.abs(p.x - x) > 260 || p.y > 26 * T || p.y < 11 * T) return; L.siege = { wave: 0, t: 5 }; G.toast(`They are coming from the ${fromEast(g.side, g.post) ? 'east' : 'west'}. Get behind something`); sfx.horn?.(); return; }
  const q = L.siege; q.t -= dt; if (q.wave < 2 && (q.t <= 0 || (q.wave && !G.foes.some(o => o.siege)))) { q.wave++; q.t = 24; const e = fromEast(g.side, g.post) ? 1 : -1, n = 2 + q.wave + Math.min(2, (f.raids / 3) | 0); for (let i = 0; i < n; i++) man(g.side, x + e * (250 + (i >> 1) * 22), (16.8 + (i % 4) * 1.4) * T, { siege: g.post, dir: e > 0 ? 3 : 2, shield: q.wave === 2 && i < 2 ? 1 : 0 }); const o = G.foes.find(o => o.siege); if (o) bark(o, pick(SAY[g.side].fight), 3); if (friend('des') && g.side !== 'des' && q.wave === 1) { man('me', x + 20, 20 * T, { post: g.post, ally: 1 }).look = person(SIDE.des.looks[0]); G.toast('A Deserter has come to help. They forget nothing'); } }
}
function held() { const f = F(), g = f.siege; if (!g) return; f.siege = null; f.raids++; f.calm = S().day + 3; f.pow[g.side] = Math.max(0.3, f.pow[g.side] - 0.2); L.siege = null; S().rounds += 6 + Math.min(6, f.raids); G.xp(90); sfx.quest(); G.toast(`${POST[g.post].n} holds. They left ${6 + Math.min(6, f.raids)} clean rounds behind`); G.ui.place(POST[g.post].n, 'It holds'); }

// ---------- the days in between ----------
export function dawn(lines) {
  const f = F(), s = S(), say = t => f.seen && lines.push(t), rnd = rng(s.day * 7919 + 13);
  for (const k of ENEMY) { f.pow[k] += (SIDE[k].pow - f.pow[k]) * 0.18; if (f.rep[k] < -5) f.rep[k] = Math.min(-5, f.rep[k] + 1); }
  for (const w of HM.folk()) if (w.post && f.me[w.post]?.crew !== w.id) { w.post = null; if (w.away > 1e5) w.away = 0; } else if (!w.post && w.away && w.away < 1e5 && w.away <= s.day && !s.road.vans.some(v => v.esc === w.id)) w.away = 0;
  for (const p of mine()) { const m = f.me[p]; if (m.crew && !HM.who(m.crew)) m.crew = null; if (m.crew || m.hired) { m.till = Math.min(20, m.till + 3 + (p === 'gate' || p === 'toll' ? 1 : 0) - m.hired); } }
  if (f.siege && f.siege.day < s.day) { const g = f.siege; f.siege = null; f.raids++; f.calm = s.day + 2; if (f.own[g.post] === 'me') { const str = 1.4 + rnd() * (3.8 + Math.min(4, f.raids * 0.4)), d = strength(g.post); if (d >= str) { say(`${SIDE[g.side].n} came for ${POST[g.post].n} in the night. Your people held it without you.`); if (f.me[g.post].hired && rnd() < 0.35) { f.me[g.post].hired--; say('One of the hired guns did not get up again.'); } } else { lose(g.post, g.side, lines); say(`${SIDE[g.side].n} have taken ${POST[g.post].n} from you.`); } } }
  // somebody walks back into a post you emptied and left
  for (const p of POSTS) if (f.broken[p] && f.broken[p] < s.day) { const o = f.own[p], l = around(p).filter(k => k !== o && k !== 'me'); delete f.broken[p]; delete f.fallen[p]; const to = l.length && rnd() < 0.6 ? l[(rnd() * l.length) | 0] : o; if (to !== o) { f.own[p] = to; say(`${SIDE[to].n} have moved into ${POST[p].n}. It stood empty.`); } }
  push(rnd, say, t => lines.push(t));
  const mineNow = mine(); if (!f.siege && mineNow.length && s.day >= f.calm && rnd() < 0.36 + mineNow.length * 0.07) { const p = mineNow[(rnd() * mineNow.length) | 0], l = ENEMY.filter(k => !friend(k)); if (l.length) { const side = l.sort((a, b) => f.rep[a] - f.pow[a] * 8 - (f.rep[b] - f.pow[b] * 8))[rnd() < 0.7 ? 0 : (rnd() * l.length) | 0]; f.siege = { post: p, side, day: s.day + 1 }; lines.push(`Word from the Rust Line: ${SIDE[side].n.replace('The', 'the')} want ${POST[p].n} back. They come tomorrow.`); } }
}
const around = p => { const f = F(), i = POSTS.indexOf(p), l = []; for (const j of [i - 1, i + 1]) { const o = f.own[POSTS[j]]; if (o) l.push(o); } for (const k of ENEMY) if (SIDE[k].home === p || (k === 'des' && (p === 'hall' || p === 'depot')) || (k === 'col' && p === 'depot')) l.push(k); return [...new Set(l)]; };
function push(rnd, say, lines) { // one attack a day, somewhere. The more you hold the thinner you stand
  const f = F(), held = k => POSTS.filter(p => f.own[p] === k).length; let best = null; for (const p of POSTS) { const o = f.own[p]; if (o === 'me') continue; for (const k of around(p)) if (k !== o && k !== 'me') { const v = f.pow[k] * (1 - held(k) * 0.13) + rnd() * 0.55 + (f.shove?.vs === o && o ? 0.8 : 0) + (f.deal?.post === p && f.deal.side === k ? 0.15 : 0) + (f.arms?.side === k ? 0.6 : 0), d = o ? 0.42 + (f.arms?.side === o ? 0.55 : 0) + f.pow[o] * (1 - held(o) * 0.13) * 0.55 + (SIDE[o].home === p ? 0.3 : 0) + rnd() * 0.3 : 0.75; if (v - d > (best?.m ?? 0)) best = { p, k, o, m: v - d }; } }
  f.shove = null; const arms = f.arms; f.arms = null; if (arms && arms.side === best?.k) lines(WON[arms.side]); else if (arms) lines(`${SIDE[arms.side].n} did not lose anything last night. They had what you sent them.`); if (!best) return; f.own[best.p] = best.k; delete f.fallen[best.p]; delete f.paid[best.p]; if (f.deal?.post === best.p) f.deal = null; say(best.o ? `${SIDE[best.k].n} took ${POST[best.p].n} from ${SIDE[best.o].n.replace('The', 'the')} in the night.` : `${SIDE[best.k].n} have moved into ${POST[best.p].n}.`);
}
export const summary = () => POSTS.map(p => `${POST[p].n}: ${F().own[p] ? SIDE[F().own[p]].n.replace('The ', '') : 'nobody'}`).join(' · ');
export const safer = () => mine().length * 0.04; // caravans that pass your posts

// ---------- Kuznechnaya: anybody's money ----------
function board() { const f = F(), s = S(); G.ui.ask('The front board', `Pins on a map that has been folded too often.\n\n${POSTS.map(p => `${POST[p].n}: ${f.own[p] ? SIDE[f.own[p]].n : 'nobody'}${f.broken[p] ? ' (empty today)' : ''}`).join('\n')}\n\n${ENEMY.map(k => `${SIDE[k].n}: ${mad(k) ? 'shoot on sight' : friend(k) ? 'let you through' : f.rep[k] < -10 ? 'do not like you' : f.rep[k] > 10 ? 'nod at you' : 'do not know you'}`).join('\n')}${f.siege ? `\n\nA red pin at ${POST[f.siege.post].n}, and the word ${f.siege.day === s.day ? 'TODAY' : 'TOMORROW'}.` : ''}${f.arms ? `\n\nA small paper wagon stands beside ${SIDE[f.arms.side].n.replace('The', 'the')}. You sent it.` : ''}`, [['Step back', null]]); }
function lathe() {
  const s = S(), rows = LATHE.map(r => ({ icon: r.out, n: ITEMS[r.out].n + (r.n ? ` × ${r.n}` : ''), s: ITEMS[r.out].d, parts: Object.entries(r.cost).map(([i, n]) => [i, Math.min(n, G.count(i)), n]), b: r.r ? `Build, ${r.r}` : 'Build', off: !can(r.cost) || s.rounds < r.r, f: () => { pay(r.cost); s.rounds -= r.r; G.give(r.out, r.n || 1); sfx.build(); G.xp(r.r * 4 + 4); lathe(); } }));
  for (const it of s.inv) if (it && ITEMS[it.id].t === 'gun') { const lv = it.lv || 0, n = 3 + lv * 2, r = 2 + lv; rows.push({ it, icon: it.id, n: `${it.mem?.name || ITEMS[it.id].n}${lv ? ' +' + lv : ''}`, s: 'New springs and a barrel that has met a ruler. 10% more damage.', parts: [['gunpart', Math.min(n, G.count('gunpart')), n]], b: lv > 5 ? 'As good as it gets' : `Improve, ${r}`, off: lv > 5 || G.count('gunpart') < n || s.rounds < r, f: () => { G.takeItem('gunpart', n); s.rounds -= r; it.lv = lv + 1; sfx.build(); G.xp(12); lathe(); } }); }
  G.ui.list('The lathe', 'It does not ask whose gun it was.', rows, `You have ${s.rounds} rounds and ${G.count('gunpart')} gun parts. Parts come from people on the Rust Line.`);
}

// ---------- the ones in charge ----------
Object.assign(LOOKS, { stepan: { ...SIDE.des.looks[0], beard: '#9da89f', skin: 2, scarf: '#c7b88d' }, shilo: { ...SIDE.fin.looks[1], hat: 'cap', beard: '#533428', apron: 1 }, orlov: { ...SIDE.col.looks[1], mask: 0, beard: 0, glasses: 1 }, inna: { ...SIDE.me.looks[0], hat: 'bun', scarf: '#5b83bd', glasses: 1, armor: 0, skin: 1 } });
const bye = ['Leave', null], say = (t, ...o) => ({ t, o: [...o, bye] });
const WANT = { des: ['tagK', 'bandF'], fin: ['bandD', 'tagK'], col: ['bandD', 'bandF'] };
function hand(k) { const n = WANT[k].reduce((a, i) => a + G.count(i), 0); return n ? [[`Hand over what you took (${n})`, () => { for (const i of WANT[k]) { const c = G.count(i); if (c) G.takeItem(i, c); } const r = Math.ceil(n * 0.8); S().rounds += r; like(k, n * 2); G.xp(n * 4); sfx.coin(); return say({ des: `He lays them in a row and reads the numbers. He knew two of them.\n\n${r} clean rounds. "Not for this," he says. "For coming back."`, fin: `"Look at that! Finders!" He counts out ${r} clean rounds, and then one of them back again.`, col: `Each one is entered in the book. ${r} clean rounds. You are asked to sign for them, and you see that they have spelled you right.` }[k]); }]] : []; }
function job(k) {
  const f = F(), s = S(), l = POSTS.filter(p => f.own[p] && f.own[p] !== k && f.own[p] !== 'me'); if (f.deal?.side === k) return [['About that post', () => say(`${POST[f.deal.post].n}. Empty it, and put our flag on the desk. Twelve rounds.`, ['I have changed my mind', () => { f.deal = null; like(k, -3); return say('A pity. People usually change it afterwards.'); }])]]; if (!l.length) return [];
  const p = l[s.day % l.length]; return [['Have you any work?', () => say({ des: `We do not want the tunnel. We want it to be quiet. ${POST[p].n} is not quiet.\n\nTwelve clean rounds, if you empty it and leave it to us.`, fin: `I have lost something! ${POST[p].n}. It was never mine, but I have lost it all the same. Find it for me. Twelve clean rounds.`, col: `The Colonel wishes to have ${POST[p].n}. He has not said so. He has not said otherwise.\n\nTwelve clean rounds on completion.` }[k], ['I will do it', () => { f.deal = { side: k, post: p }; return say({ des: 'Come back with all your fingers.', fin: 'Mind the boots, will you? If there are boots.', col: 'Noted. You are now a temporary measure.' }[k]); }])]];
}
function first(k) { const d = (F().met ||= {}); if (d[k]) return false; d[k] = 1; return true; }
const CHIEFS = {
  stepan: { n: 'Stepan', r: 'Went home first', k: 'des', a: 'Sit. It does not move, you can lean on it.\n\nWe were eleven hundred. One morning I took off the armband and put on a white one, and I said: I am going home. I thought they would shoot me. Then I heard boots behind me, and it was forty people, going home.', l: ['We have a rule. Nobody gives an order before breakfast.', 'They still send us the ration lists. We are on them. Marked as present.', 'You can see the wheels have rusted to the rail. I had two men guard it until it was done.'] },
  shilo: { n: 'Shilo', r: 'Finds things', k: 'fin', a: 'Thieves? Who said thieves? A thief takes a thing that somebody has. We only find things. Sometimes there is still somebody inside them.\n\nShilo. Sit down, those shoes are nice, keep them on.', l: ['Everything is lost sooner or later. We are only early.', 'The Column has rules. The Deserters have feelings. We have a tin.', 'That shelf? Those are only the left ones.'] },
  orlov: { n: 'Captain Orlov', r: 'Speaks for the Colonel', k: 'col', a: 'You may stand there. Not there. There.\n\nThe Colonel is behind that door, and he is thinking. He has been thinking since the year before last. Until he has finished, his last order stands. His last order was: hold.', l: ['The Colonel took his tea this morning. It was cold when I fetched it. It is always cold when I fetch it.', 'Discipline is when you know what to do and nobody needs to be alive.', 'Kuznechnaya has another colonel. We do not discuss it.'] },
};
for (const id in CHIEFS) { const c = CHIEFS[id]; PEOPLE[id] = { n: c.n, r: c.r, talk: () => { const s = S(), f = F(), k = c.k; if (first(k)) return say(c.a, ...hand(k), ...job(k)); return say(pick(c.l), ...hand(k), ...job(k), ...(k === 'fin' && !f.shove && s.rounds >= 10 ? [['I want trouble for somebody', () => ({ t: '"Trouble I can find." He gets out a very small notebook. "Ten rounds. Whose door do we knock on tonight?"', o: ['col', 'des'].map(o => [SIDE[o].n, () => { s.rounds -= 10; f.shove = { vs: o }; f.pow[o] = Math.max(0.3, f.pow[o] - 0.35); like(o, -2); sfx.coin(); return say('"Tonight, then. If anybody asks, you were at home, and so was I."'); }]).concat([bye]) })]] : [])); } }; }
PEOPLE.inna = { n: 'Inna', r: 'Moves the pins on the front board', talk: () => {
  const s = S(), f = F(); if (!s.q.flag && f.seen) G.quest('flag'); const bad = ENEMY.filter(k => mad(k) || f.rep[k] < -8), lack = mine().filter(p => f.me[p].hired < 2);
  return say(pick(['Three armies, five barriers. I move the pins before breakfast. Some mornings I just put them back where they were the day before that.', 'They all drink in here. At the same table, if it is raining. Nobody shoots at Kuznechnaya, because everybody has to buy the next cartridge somewhere.', 'Whoever holds a barrier gets the toll. Whoever holds two gets no sleep.']), ['How does the front stand?', () => { board(); return null; }],
    ...(bad.length ? [['Somebody out there is angry with me', () => ({ t: 'They are. But they are also thirsty, and they sit over there. For a few rounds I can say that you were somebody else.', o: [...bad.map(k => { const n = 5 + Math.ceil(Math.max(0, -f.rep[k]) / 6); return [`${SIDE[k].n}, ${n} rounds`, () => { if (s.rounds < n) return say('That is not what it costs.'); s.rounds -= n; f.rep[k] = Math.max(f.rep[k], -4); delete f.mad[k]; sfx.coin(); return say('She walks over to the table. There is some shouting, and then some laughing.\n\n"You had a brother," she says when she comes back. "He is dead. Congratulations."'); }]; }), bye] })]] : []),
    ...(lack.length ? [['I need somebody for a post', () => ({ t: 'Eight rounds each, and they keep one a day out of the till. They are honest about it, which is the most you can ask.', o: [...lack.map(p => [`${POST[p].n} (${f.me[p].hired} of 2)`, () => { if (s.rounds < 8) return say('Eight, I said.'); s.rounds -= 8; f.me[p].hired++; sfx.coin(); return say('"That one," she says. "He has all his own teeth." He is already lacing his boots.'); }]), bye] })]] : []));
} };
Object.assign(QUESTS, {
  front: { n: 'Three Armies, One Tunnel', d: 'The Deserters, the Finders and the Column fight over the Rust Line, and the front moves whether you are there or not. Pay, sneak, take the cable passage, or let two of them finish each other. Find out who lives where.', steps: g => [['Places found on the Rust Line', Object.keys(g.S.metro.rustrun?.seen || {}).length, 10]], manual: 1, done: g => { g.S.rounds += 15; g.S.pts++; g.give('gunpart', 6); }, xp: 150, end: 'You know the Rust Line better than any of its three armies. One perk point, fifteen clean rounds, and a sack of gun parts from Inna.' },
  flag: { n: 'A Flag of Your Own', d: 'A barrier with nobody left behind it belongs to whoever raises a flag there. Empty one, go to the desk by the wall, and raise yours (4 wood, 6 scrap, 2 cloth). Then you take the toll, and they come to take it back.', steps: g => [['Hold a post on the Rust Line', g.S.front && POSTS.some(p => g.S.front.own[p] === 'me') ? 1 : 0, 1]], manual: 1, xp: 120, end: 'Your flag, your barrier, your problem. Leave somebody there, or it will not last.' },
});

export function near(px, py, out) { if (!here()) return; for (const f of G.foes) if (f.side && calm(f) && !f.still) { const d = dist(px, py, f.x, f.y); if (d < 24) out.push([d + 3, 27, { fac: f, label: f.crew ? 'Talk to ' + FOLK[f.crew].n : f.side === 'me' ? 'Talk to your guard' : 'Talk to the ' + SIDE[f.side].s, x: f.x, y: f.y - 30 }]); } }
export function speak(f) { look(f, G.p); if (f.side === 'me') { if (f.post && !f.ally) post(f.post); else bark(f, 'We forget nothing.', 3); } else if (f.post && !ok(f.post)) talk(f.post); else bark(f, pick(SAY[f.side].idle), 3.4); }
export function tick(dt) {
  if (!here()) { G.p.snag = 0; return; } lights(); wires(dt); L.t -= dt; if (L.t <= 0) { L.t = 0.12; watch(0.12); skirmish(); } siege(dt);
  if (G.p.mg && G.p.moving) G.p.mg = null; const id = POSTS.find(p => Math.abs(G.p.x - X(p)) < 300); if (!id) L.seen = {};
}
if (typeof window !== 'undefined') window.__front = { F, take, dawn, post, talk, siege: () => L.siege, man, strength, held, foes, hostile, ok, L, use, rouse, like };
