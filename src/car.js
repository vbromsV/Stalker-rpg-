// The handcar: mending it, building on to it, and driving it through km 4.
import { T, clamp, hash2, trackY } from './util.js';
import { ITEMS } from './data/items.js';
import { FREIGHT } from './data/roads.js';
import { G, addProp, removeProp, markProp, free, noise, bark, hurtFoe, spawnFoe, burst, mapState } from './game.js';
import { input } from './input.js';
import { sfx } from './audio.js';
import { slots } from './state.js';
import * as HM from './home.js';
import * as REP from './repute.js';
import { rammed } from './places.js';

const S = () => G.S, C = () => G.S.car, HOME = 49 * T, has = (id, n) => G.ui.have(id) >= n;
const mark = on => { const q = G.car; if (q && !!q.marked !== !!on) { markProp(q, on ? 1 : 0); q.marked = on; } }; // solid when it stands, not while you ride it
const place = () => { const c = C(), q = G.car; if (!q) return; q.x = c.x; q.y = Math.round(trackY(G.map.track, c.x)) + 9; };

// Called every time a map is entered: puts the handcar where it was left, or under your feet if you came riding.
export function arrive(id, at) {
  const c = C(), p = G.p; G.car = null; if (at === 'bed' || at === 'start' || !G.map.track) p.ride = 0; if (p.ride) c.map = id; if (c.map !== id || !G.map.track) { p.ride = 0; return; }
  if (p.ride && G.map.carAt[at]) c.x = G.map.carAt[at] * T; G.car = addProp({ p: 'car', x: c.x, y: 0, id: 'car' }, 1); place(); mark(!p.ride);
  if (p.ride) { p.x = c.x + 9; p.y = G.car.y + 1; if (id === 'home' && c.load) deliver(1); if (id === 'line4' && c.load) ambush(); }
}
export const riding = () => !!G.p.ride;
export function on() { // step up
  const c = C(), p = G.p; if (G.raid) { G.toast('Not now!'); return; } if (!c.ok) { work(); return; } if (!(c.hp > 0)) { rerail(); return; }
  p.ride = 1; p.act = null; p.kx = p.ky = 0; c.v = 0; c.ph = 0; mark(0); sfx.clang(); if (!c.told) { c.told = 1; G.toast(input.touch ? 'Push the stick left or right to pump. Let go to roll to a stop.' : 'Left and right to pump. Let go to roll to a stop. E to step off.'); }
}
export function off() {
  const p = G.p, c = C(); p.ride = 0; c.v = 0; const y = G.car.y; let done = 0; for (const [dx, dy] of [[0, 7], [0, -17], [12, 8], [-12, 8], [36, 2], [-36, 2], [0, 12], [0, -22]]) if (free(c.x + dx, y + dy)) { p.x = c.x + dx; p.y = y + dy; done = 1; break; } mark(1); if (!done) { p.x = c.x + 40; p.y = y; } sfx.step();
}
const smash = (x, y, n = 12) => { burst(x, y, 10, n, ['#7a5b45', '#a07d5e', '#707c84', '#ffe7a6'], 90); sfx.crash(); G.shake = 5; };
function damage(n) { const c = C(); c.hp = Math.max(0, c.hp - n); if (c.hp <= 0) wreck(); }
function wreck() { const c = C(); c.hp = 0; c.v = 0; smash(c.x, G.car.y, 26); if (c.load) { G.toast(`Gone: ${c.load.n}.`); c.load = null; } if (G.p.ride) off(); G.toast('The handcar is off the rails'); }
function ahead(dir) { const c = C(), x = c.x + dir * 31; if (x < 3 || x > G.world.w - 3) return 0; const y = Math.round(trackY(G.map.track, x)) + 9; for (const o of [-1, -5, -10]) if (!free(x, y + o, 1)) return G.props.find(q => q !== G.car && q.def.solid && x > q.x + q.def.solid[0] - 8 && x < q.x + q.def.solid[0] + q.def.solid[2] + 8 && y + o > q.y + q.def.solid[1] - 6 && y + o < q.y + 6) || 1; return 0; }

export function drive(dt) {
  const c = C(), p = G.p, s = S(), q = G.car, tr = G.map.track, max = c.gear ? 212 : 162, acc = c.gear ? 128 : 92; let want = Math.abs(input.mx) > 0.25 ? Math.sign(input.mx) : 0; if (p.brake) { want = 0; if (Math.abs(c.v) < 14) { p.brake = 0; off(); return; } }
  if (want && s.en <= 0) { want *= 0.5; } const v0 = c.v || 0; if (want && v0 * want >= 0) c.v = clamp(v0 + want * acc * dt, -max * Math.abs(want), max * Math.abs(want)); else { const k = (want || p.brake ? 270 : 74) * dt; c.v = Math.abs(v0) < k ? 0 : v0 - Math.sign(v0) * k; if ((want || p.brake) && Math.abs(v0) > 90 && Math.random() < dt * 30) burst(c.x - Math.sign(v0) * 18, q.y - 1, 2, 2, ['#ffe7a6', '#d48536'], 40); if ((want || p.brake) && Math.abs(v0) > 110 && !(c.sq > G.time)) { c.sq = G.time + 1; sfx.squeal(); } }
  const v = c.v, sp = Math.abs(v), dir = Math.sign(v) || want; if (want && sp > 4) s.en = Math.max(0, s.en - dt * 0.4);
  const o = c.ph || 0; c.ph = o + dt * (want ? 2.4 + sp / 34 : sp / 60); if (((o / Math.PI) | 0) !== ((c.ph / Math.PI) | 0) && sp > 8) { sfx.pump(); noise(c.x, q.y, c.gear ? 90 : 135); } if (((c.x / 88) | 0) !== (((c.x + v * dt) / 88) | 0)) sfx.clack(sp / max);
  if (sp > 1) {
    const hit = ahead(dir); if (hit) { if (hit.p === 'barricade' && c.plate && sp > 85) { removeProp(hit); (mapState(G.map.id).gone[hit.id] = s.day); if (hit.id === 'rustbar') rammed(); smash(hit.x, hit.y, 30); c.v *= 0.6; damage(5); G.xp(10); if (hit.id === 'ambush') c.load && (c.load.hit = 1); } else { if (sp > 60) { smash(c.x + dir * 28, q.y, 10); damage(hit.p === 'barricade' ? 12 : 6); } else if (!(c.blk > G.time)) G.toast('Something is standing on the rails'); c.blk = G.time + 4; c.v = 0; if (!p.ride) return; } }
    c.x = clamp(c.x + c.v * dt, tr[0][0] + 14, tr[tr.length - 1][0] - 14); if (c.x <= tr[0][0] + 14 || c.x >= tr[tr.length - 1][0] - 14) c.v = 0; place();
    // whatever stands on the rails
    for (const f of [...G.foes]) if (!f.fly && !f.hidden && !(f.ram > G.time) && Math.abs(f.x - c.x) < 31 && Math.abs(f.y - q.y + 4) < 15 && sp > 45) { f.ram = G.time + 0.6; hurtFoe(f, sp * (c.plate ? 0.32 : 0.19), v > 0 ? -0.4 : 3.5, 260); sfx.hit(); c.v *= c.plate ? 0.9 : 0.72; damage(c.plate ? 1 : 3); if (!p.ride) return; }
    for (const n of G.npcs) if (!n.guard && !n.path && Math.abs(n.y - q.y + 2) < 17 && (n.x - c.x) * dir > 0 && Math.abs(n.x - c.x) < 78) { const up = n.y < q.y - 4 ? -1 : 1; if (free(n.x, n.y + up * 2)) n.y += up * 90 * dt; else if (free(n.x, n.y - up * 2)) n.y -= up * 90 * dt; n.go = null; if (!(n.bt > 0) && !n.cat) bark(n, G.pick(['Mind out!', 'Rails!', 'Look where you are going!', 'Swallow! Swallow!']), 1.6); }
  }
  p.x = c.x + 9; p.y = q.y + 1; p.moving = sp > 60; p.inWater = false; p.kx = p.ky = 0;
}
export const brake = () => { G.p.brake = 1; };
export const shield = b => { const c = C(); if (!c.plate || Math.random() > 0.66) return false; burst(b.x, b.y, 9, 5, ['#ffe7a6', '#939e9f'], 60); sfx.clang(); damage(3); return true; }; // two bullets of three stop in the plates
export function train(t, y) { const c = C(); if (!G.car || !(c.hp > 0) || !c.ok || Math.abs(trackY(G.map.track, c.x) - y) > 16 || c.x < t.x - 20 || c.x > t.x + 200) return; wreck(); if (c.map === 'line4') c.x = clamp(c.x, 0, 149 * T); }

// ---------- what you can do beside it ----------
export function near(px, py, r) { // the freight box at one end, the lever at the other
  const c = C(), q = G.car, d = (x0, w) => Math.hypot(Math.max(x0 - px, 0, px - x0 - w), Math.max(q.y - 13 - py, 0, py - q.y)), o = [];
  if (c.ok && c.box) o.push([d(q.x - 28, 18), r, { q, box: 1, label: 'Open the freight box', x: q.x - 18, y: q.y - 40 }]); const x0 = c.ok && c.box ? q.x - 8 : q.x - 28; o.push([d(x0, q.x + 28 - x0), r + 1, { q, label: !c.ok ? 'Look at the old handcar' : c.hp > 0 ? 'Ride the handcar' : 'Set it back on the rails', x: q.x + 4, y: q.y - 40 }]); return o;
}
export function use(o) { const c = C(); if (o.box) { const n = c.box > 1 ? 36 : 18; c.store ||= []; while (c.store.length < n) c.store.push(null); sfx.click(); G.ui.openCrate(c.store); } else on(); }
function rerail() { const c = C(), ok = has('scrap', 5) && has('wood', 1); G.ui.ask('Off the rails', `It lies on its side with two wheels in the air. A bar, somebody strong, and a little luck.\n\n(${ITEMS.scrap.n} ${Math.min(5, G.ui.have('scrap'))} of 5, ${ITEMS.wood.n} ${Math.min(1, G.ui.have('wood'))} of 1. If you leave it, Yegor rolls it home in the night.)`, [...(ok ? [['Get it up again', () => { G.ui.use('scrap', 5); G.ui.use('wood', 1); c.hp = 45; sfx.build(); G.toast('It stands. It creaks, but it stands.'); }]] : []), ['Leave it', null]]); }

export const PARTS = [
  ['lamp', 'Headlamps', 'm_lamp', { glass: 2, wire: 3, elec: 1, scrap: 3 }, 'One at each end. They light the track you are heading for.'],
  ['box', 'Freight box', 'm_crate', { wood: 10, scrap: 4 }, 'Room for 18 stacks. Marfa gives freight only to people with somewhere to put it.'],
  ['plate', 'Boiler plate', 'rig', { scrap: 18, wire: 2, cloth: 2 }, 'Stops two bullets of three while you ride, and goes straight through a barricade at full speed.'],
  ['gear', 'New gears', 'drum', { scrap: 10, wire: 2, chem: 3 }, 'A third faster, and it does not wake the whole tunnel.'],
  ['box2', 'Second box', 'm_crate', { wood: 12, scrap: 8, wire: 2 }, 'On top of the first. 36 stacks in all.'],
];
export function work() { // the tool board by the track
  const c = C(), rows = [], partsOf = r => Object.entries(r).map(([k, n]) => [k, Math.min(G.ui.have(k), n), n]), can = r => Object.entries(r).every(([k, n]) => has(k, n)), pay = r => { for (const k in r) G.ui.use(k, r[k]); sfx.build(); };
  if (!c.ok) { const r = { axle: 1, scrap: 10, wood: 6 }; if (!S().q.wheels) G.quest('wheels'); rows.push({ icon: 'car', n: 'Mend the handcar', s: 'One axle is cracked straight through. There is another handcar like it, lying on its side at km 4 just before the toll.', parts: partsOf(r), b: 'Mend', off: !can(r), f: () => { pay(r); c.ok = 1; c.hp = 100; G.ui.close(); G.finish('wheels'); G.toast('Anya paints a name on the side: SWALLOW.', 'car'); } }); G.ui.list('The old handcar', 'It has stood here since before the doors closed. The lever still moves, if two people hang on it.', rows, 'Materials in your crates at home count too.'); return; }
  if (c.map !== 'home') { G.ui.ask('The tool board', 'Everything for the handcar hangs here. The handcar does not. It has to be home before anybody can work on it.', [['Leave it', null]]); return; }
  if (c.hp < 100) { const r = { scrap: 3, wood: 1 }; rows.push({ icon: 'scrap', n: 'Knock out the dents', s: `The frame holds to ${Math.round(c.hp)} of 100.`, parts: partsOf(r), b: 'Mend', off: !can(r), f: () => { pay(r); c.hp = 100; work(); } }); }
  for (const [k, n, icon, r, d] of PARTS) { if (k === 'box2' ? c.box !== 1 : c[k]) continue; rows.push({ icon, n, s: d, parts: partsOf(r), b: 'Build', off: !can(r), f: () => { pay(r); if (k === 'box2') c.box = 2; else c[k] = 1; G.xp(15); G.toast(n + ' fitted', 'car'); work(); } }); }
  rows.push({ icon: 'chem', n: 'Paint', s: 'Four tins, none of them quite empty. Free of charge.', b: 'Next', f: () => { c.paint = ((c.paint || 0) + 1) % 4; sfx.water(); work(); } });
  G.ui.list('The Swallow', `${['Pump the lever, and it rolls all the way to Rynochnaya.', c.lamp && 'Headlamps.', c.box && `Freight box for ${c.box > 1 ? 36 : 18} stacks.`, c.plate && 'Boiler plate.', c.gear && 'New gears.'].filter(Boolean).join(' ')}`, rows, 'Materials in your crates at home count too.');
}
const owns = id => G.count(id) > 0 || Object.values(mapState('home').store).some(c => c.some(x => x && x.id === id));
export const loot = q => { if (S().inv.slice(0, slots(S())).every(Boolean)) { G.toast('Your pockets are full'); sfx.no(); return; } removeProp(q); mapState('line4').gone[q.id] = S().day; G.give('axle', 1); G.give('scrap', 3); sfx.clang(); G.xp(10); if (!S().q.wheels) G.quest('wheels'); G.toast('One good axle. The handcar at home needs exactly this.'); };

// ---------- freight ----------
export const cargo = () => { const s = S(), n = (hash2(s.day, 3, 41) * FREIGHT.length) | 0, far = hash2(s.day, 5, 41); return { n: FREIGHT[n], pay: 6 + Math.floor(far * 4) + Math.min(3, Math.floor(C().runs / 3)) }; };
export function freight() { // Marfa's offer
  const c = C(), s = S(), j = cargo(), bye = ['Leave', null], back = { t: '', o: [bye] };
  if (!c.ok) return { ...back, t: 'Freight? On your back?\n\nThere is an old handcar at Polynnaya. I saw it myself, before. Get it rolling and we will talk.' }; if (!c.box) return { ...back, t: 'And where would you put it? Nail a box to that thing first.' };
  if (c.load) return { ...back, t: `You already have ${c.load.n} on it. Go home before it gets cold.` }; if (c.job === s.day) return { ...back, t: 'Nothing more today. Tomorrow somebody will have paid for something stupid again.' }; if (c.map !== 'market' || !(c.hp > 0)) return { ...back, t: `I have ${j.n} for Polynnaya, and ${j.pay} rounds for whoever rolls it there. But I do not see a handcar on my track.` };
  return { t: `I have ${j.n}. Paid for, for Polynnaya. ${j.pay} clean rounds when it stands on your platform, today.\n\nPeople have seen it being loaded. I say that so you know.`, o: [['Load it', () => { c.job = s.day; c.load = { n: j.n, pay: j.pay }; sfx.build(); if (!s.q.freight) G.quest('freight'); return { t: 'Do not stop for anybody. Especially not for the ones who lie down on the track.', o: [bye] }; }], ['Not today', null]] };
}
function deliver(k, lines) { const c = C(), s = S(), l = c.load, n = Math.ceil(l.pay * k); c.load = null; c.runs++; s.rounds += n; G.xp(k === 1 ? 30 : 10); REP.add('amber', 3); REP.did('freight'); const t = `Delivered: ${l.n}. ${n} clean rounds.`; if (lines) lines.push(`Yegor rolled the handcar home in the night, with ${l.n} on it. Late freight: ${n} clean rounds.`); else { sfx.coin(); G.toast(t, 'round'); } if (s.q.freight === 1) G.finish('freight'); }
function ambush() { // word gets round when a handcar is loaded
  const c = C(), h = hash2(S().day, 9, 13); if (c.load.met) return; c.load.met = 1; if (h > 0.72) return; const tx = h < 0.36 ? 120 : 30, y = trackY(G.map.track, tx * T), n = 2 + ((h * 100) & 1); addProp({ p: 'barricade', x: tx * T, y: y + 12, id: 'ambush' }); for (let i = 0; i < n; i++) spawnFoe('bandit', (tx - 4 + i * 2.6) * T, y + (i & 1 ? 1.6 : -2.4) * T, { sum: 1 });
}

// ---------- the morning ----------
export function dawn(lines) {
  const c = C(); G.p.ride = 0; if (!c.ok) { if (!owns('axle')) delete mapState('line4').gone.wreck; return; } if (c.map !== 'home') { if (c.load) deliver(0.5, lines); else lines.push(c.hp > 0 ? 'Yegor has walked out and rolled the handcar home.' : 'Yegor and two others carried what is left of the handcar home.'); } c.map = 'home'; c.x = HOME; c.v = 0;
  if (c.hp < 100 && HM.workers('mech').length) { c.hp = 100; lines.push(`${HM.first(HM.workers('mech')[0].id)} has knocked the dents out of the handcar.`); }
}
