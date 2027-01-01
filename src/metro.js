// Learning a line by heart: places found, ways opened for good, camps of your own, and sacs that burst when you light them up.
import { T, angDiff, dist, range } from './util.js';
import { LINE } from './data/metro.js';
import { G, burst, hurt, mapState, maul, noise, propArt, removeProp, sees, travel } from './game.js';
import { ITEMS } from './data/items.js';
import { period } from './maps4.js';
import { high } from './maps5.js';
import { sfx } from './audio.js';
import * as ST from './state.js';

const S = () => G.S, SPORE = ['#e6dcc0', '#c8bb9c', '#a0937a', '#756b5a'], me = id => (S().metro[id] ||= { open: {}, seen: {}, camp: {}, per: -1 }), L = { clouds: [], t: 0, c: 0 };
const here = () => LINE[G.map?.id];
export function fresh(id) { if (!LINE[id]) return; const g = me(id), per = period(S().day); moved(id, g); if (g.per !== per) { g.per = per; const m = mapState(id); m.dead = {}; for (const o of [m.looted, m.gone]) for (const k in o) if (/_\d+$/.test(k) && !k.endsWith('_' + per)) delete o[k]; } } // somebody else has moved in
function moved(id, g) { // the tunnels were laid out anew once: old drawings of them are worth nothing, and nobody may be left standing in a wall
  const plan = LINE[id].plan; if (!plan || g.plan === plan) return; g.plan = plan; delete g.stand; const s = S(), m = mapState(id); m.fog = ''; m.gone = {}; m.looted = {}; m.dead = {}; if (s.map === id) { s.x = 3.5 * T; s.y = 22 * T; }
}
export function arrive(id) {
  L.clouds = []; L.t = 0; const s = S(); if (id === 'rybachya' && !s.q.tide) G.quest('tide'); if (id === 'market' && s.day >= 4 && !s.q.green && s.flags.marfa) G.quest('green'); if (!LINE[id]) return; const g = me(id); for (const q of G.props) if (q.on && q.p === 'pump9') q.art = propArt('pump9o');
  if (id === 'bluerun') { const up = high(s); if (g.up != null && g.up !== up) G.toast(up ? 'The water has come up since last time.' : 'The water has gone down. There is a floor where there was none.'); g.up = up; }
  if (g.last != null && g.last !== g.per) G.toast('It has changed down here since last time.'); g.last = g.per;
}
const costOf = c => Object.entries(c).map(([k, n]) => `${n} ${ITEMS[k].n} (you have ${G.count(k)})`).join('\n'), can = c => Object.entries(c).every(([k, n]) => G.count(k) >= n), pay = c => { for (const k in c) G.takeItem(k, c[k]); };
export function label(u, q) {
  if (u === 'fix') return q.on ? (q.fix === 'sluice' ? 'Turn the wheel' : '') : q.dead ? 'Pump No. 1' : { pump: 'Pump No. 2', fuse: 'The switchboard', sluice: 'The sluice' }[q.fix] || 'The cave-in'; if (u === 'gauge9') return 'Water marker'; if (u === 'row9') return high(S()) ? 'Row' : q.to.startsWith('boat') ? 'Climb down' : 'A boat, aground'; if (u === 'grille') return 'The grille'; if (u === 'boards') return 'Nailed shut'; if (u === 'camp9') return q.on ? 'Your camp' : 'A cold fireplace'; return '';
}
export function use(u, q) {
  if (!['fix', 'grille', 'boards', 'camp9', 'gauge9', 'row9'].includes(u)) return false; if (u === 'gauge9') { marker(); return true; } if (u === 'row9') { row(q); return true; } const g = me(G.map.id), D = here(), s = S();
  if (u === 'boards') { G.ui.ask('Nailed shut', 'From the inside. You put your ear to the planks and hear nothing, which is not the same as nobody.\n\nPeople come and go down here. In a few days it may stand open.', [['Leave it', null]]); return true; }
  if (u === 'grille') { if (G.p.y < q.y - 2) { G.ui.ask('A grille', 'The bolt is on the other side. Below it you can hear a pump room dripping.', [['Leave it', null]]); return true; } g.open.grille = 1; sfx.gate(); G.shake = 3; removeProp(q); G.xp(30); G.toast('The bolt goes back. Now the platform is a minute away.'); return true; }
  if (u === 'camp9') { q.on ? rest(q) : pitch(q); return true; }
  if (q.dead) { G.ui.ask('Pump No. 1', 'Rusted into one piece.', [['Leave it', null]]); return true; } if (q.on) { if (q.fix === 'sluice') wheel(); return true; } const f = D.fixes[q.fix], ok = can(f.cost);
  G.ui.ask(f.n, `${f.d}\n\nNeeds:\n${costOf(f.cost)}`, [...(ok ? [[f.b, () => { pay(f.cost); g.open[q.fix] = 1; sfx.build(); G.shake = 5; G.xp(60); noise(q.x, q.y, 200); if (f.remake) travel(G.map.id, q.fix, () => sfx.pump()); else { burst(q.x, q.y, 10, 30, ['#525e6b', '#3a4452', '#584032'], 90); removeProp(q); } G.toast(f.done); }]] : []), ['Leave it', null]]); return true;
}
const swaps = () => ((S().day - 1) % 2 ? 'tomorrow' : 'in two days');
function marker() { const s = S(), up = high(s), set = s.metro.bluerun?.tide; G.ui.ask('Water marker', `${up ? 'High water. Only the boards are dry, and the boats can go anywhere.' : 'Low water. There is a floor to walk on, and things lying on it.'}\n\n${set ? 'The sluice holds it where you left it.' : `It turns ${swaps()}.`}`, [['Step back', null]]); }
function row(q) {
  if (!high(S()) && q.to.startsWith('boat')) { G.ui.ask('A boat, aground', 'The water has gone, and taken its floor with it. The mooring rope is still made fast, and it reaches all the way down.', [['Climb down the rope', () => { S().min += 10; travel(G.map.id, q.to); }], ['Stay up here', null]]); return; }
  if (!high(S())) { G.ui.ask('A boat, aground', `It lies on its side in the silt. It needs high water, and that comes ${S().metro.bluerun?.tide ? 'when you turn the wheel at the sluice' : swaps()}.`, [['Leave it', null]]); return; }
  const names = { gal: 'a gallery above the station', galE: 'a gallery above the station', boatW: "Timokha's jetty", boatE: 'the train grave' }; G.ui.ask('A boat', `The oars are dry, and somebody has bailed it out. From here you can row to ${names[q.to]}.`, [['Row', () => { sfx.splash(); S().min += 10; travel(G.map.id, q.to, () => sfx.splash()); }], ['Stay on the boards', null]]);
}
function wheel() { const g = me('bluerun'), up = high(S()), turn = t => () => { g.tide = t; sfx.gate(); G.shake = 4; S().min += 60; travel('bluerun', 'sluice', () => sfx.splash()); G.toast(t === 'high' ? 'It takes an hour. Then the boats begin to move.' : 'It takes an hour. Then the stones come up, one at a time.'); }; G.ui.ask('The sluice', `It is ${up ? 'high' : 'low'} water on the Blue Line. High water carries the boats. Low water uncovers the cellar and the platform at Kolodeznaya.`, [[up ? 'Let the water out' : 'Let the water in', turn(up ? 'low' : 'high')], ['Leave it', null]]); }
function pitch(q) {
  const D = here(), g = me(G.map.id), ok = can(D.camp.cost); G.ui.ask('A cold fireplace', `Somebody camped here, and then did not. It is a good spot: one way in, and a draught that takes the smoke.\n\nA camp of your own gives you light, a crate and a place to rest, for good.\n\nNeeds:\n${costOf(D.camp.cost)}`, [...(ok ? [['Make camp', () => { pay(D.camp.cost); g.camp[q.camp] = 1; sfx.build(); G.xp(40); const s = S(); s.x = G.p.x; s.y = G.p.y; G.map.spawn.here = [G.p.x / T, G.p.y / T]; g.stand = [G.p.x / T, G.p.y / T]; travel(G.map.id, 'camp'); G.toast('A fire. It changes the whole tunnel.'); }]] : []), ['Leave it', null]]);
}
function rest(q) {
  const s = S(), g = me(G.map.id), d = (g.rest ||= {}); if (G.foes.some(f => f.st === 'hunt' && dist(f.x, f.y, G.p.x, G.p.y) < 220)) { G.toast('Not with them so close.'); return; }
  G.ui.ask('Your camp', d[q.camp] === s.day ? 'The blanket is still warm. You have already rested here today.' : 'The fire is low and the blanket is dry. Two hours would do you good.', [...(d[q.camp] === s.day || s.min > 1380 ? [] : [['Rest for two hours', () => { d[q.camp] = s.day; s.min += 120; s.hp = Math.min(ST.hpCap(s), s.hp + ST.maxHp(s) * 0.5); s.en = Math.min(100, s.en + 50); G.toast('You slept with one eye open. It helped.'); ST.save({ ...s, x: G.p.x, y: G.p.y }); }]]), ['Walk home, the way you know (one hour)', () => { s.min += 60; travel('home', 'east'); }], ['Get up', null]]);
}
export function puff(x, y) { L.clouds.push({ x, y, t: 7, r: 40 }); burst(x, y, 8, 26, SPORE, 60, 10); sfx.pop(); }
export function tick(dt) {
  const p = G.p, s = S(); L.t -= dt; const beat = L.t <= 0; if (beat) L.t = 0.25;
  if (here()) {
    for (const q of G.props) if (q.p === 'sac9' && !q.burst) { const d = dist(q.x, q.y, p.x, p.y); if (d > 110) { q.lit = 0; continue; } const on = s.flash && d < 88 && Math.abs(angDiff(Math.atan2(q.y - p.y, q.x - p.x), p.aim)) < 0.42 && sees(p.x, p.y - 3, q.x, q.y - 3); q.lit = on ? (q.lit || 0) + dt : 0; if (on && !s.flags.sactip) { s.flags.sactip = 1; G.toast('The sacs open in the light. Lamp off, or mask on.'); } if (q.lit > 0.8 || G.shots.some(b => Math.abs(b.x - q.x) < 12 && Math.abs(b.y - q.y) < 12)) { q.burst = 1; q.art = propArt('sac9o'); puff(q.x, q.y); } }
    if (beat) found();
  }
  if (!L.clouds.length) return; L.c -= dt; const hit = L.c <= 0; if (hit) L.c = 0.8; let inside = 0;
  for (const c of L.clouds) { c.t -= dt; if (Math.random() < dt * 22) burst(c.x + range(-c.r, c.r) * 0.7, c.y + range(-c.r, c.r) * 0.45, range(2, 22), 1, SPORE, 9, -4); if (dist(c.x, c.y, p.x, p.y) < c.r) inside = 1; if (hit) for (const f of [...G.foes]) if (!f.host && !f.boss && !f.peace && !['shade', 'puffer', 'pod'].includes(f.kind) && dist(f.x, f.y, c.x, c.y) < c.r) maul(f, 6, 0, c); }
  L.clouds = L.clouds.filter(c => c.t > 0); if (inside && s.maskOn) s.filter -= dt * 2; else if (inside && hit) { hurt(5, 0, 0, 'You breathed it in.'); s.en = Math.max(0, s.en - 3); }
}
function found() {
  const g = me(G.map.id), D = here(), x = G.p.x / T, y = G.p.y / T, l = D.places; for (const [id, n, a, b, w, h, d] of l) if (!g.seen[id] && x > a && x < a + w && y > b && y < b + h) { g.seen[id] = S().day; const k = Object.keys(g.seen).length; G.ui.place(n, `${k} of ${l.length} places found`); G.toast(d); G.xp(15); sfx.quest(); if (D.flag?.[id]) S().flags[D.flag[id]] = 1; if (k === l.length && S().q[D.quest] === 1) G.finish(D.quest); }
  for (const [id, n, a, b, w, h, d] of D.nooks || []) if (!(g.nook ||= {})[id] && x > a && x < a + w && y > b && y < b + h) { g.nook[id] = S().day; const k = Object.keys(g.nook).length; G.ui.place(n, `${k} of ${D.nooks.length} small rooms`); G.toast(d); G.xp(8); sfx.pick(); if (k === D.nooks.length) { S().pts++; sfx.level(); G.toast('You know what is behind every wall on this line. One perk point.'); } }
}
export const tally = id => (LINE[id] ? [Object.keys(me(id).seen).length, LINE[id].places.length] : null);
