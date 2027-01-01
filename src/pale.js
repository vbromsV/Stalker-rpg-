// Behind the walls of the Green Line: bolts, loose plates, roots that close and open, shelves of your own, and people who only trade in the dark.
import { T, dist, pick, rng } from './util.js';
import { CALLS, CREW, PAL, RACK, RIMMA, SAID, SAVVA, SWAPS, WHERE } from './data/green.js';
import { ITEMS } from './data/items.js';
import { PEOPLE } from './data/people.js';
import { period, SHIFT_LEFT } from './maps4.js';
import { G, addProp, bark, burst, mapState, noise, removeProp } from './game.js';
import { sfx } from './audio.js';

const S = () => G.S, here = () => G.map?.id === 'greenrun', me = () => { const g = S().metro.greenrun; g.pale ||= { like: 0, day: 0, n: 0, done: {}, cut: 0, scare: 0 }; g.beds ||= {}; return g; };
const USES = ['door17', 'plate17', 'root17', 'bed17', 'pale17', 'phone17'], L = { lit: 0, t: 0 };
const names = c => Object.entries(c).map(([k, n]) => `${n} ${ITEMS[k].n}`).join(', '), can = c => Object.entries(c).every(([k, n]) => G.count(k) >= n), pay = c => { for (const k in c) G.takeItem(k, c[k]); };
const swap = (q, p) => { removeProp(q); return addProp({ id: q.id, p, x: q.x, y: q.y, side: q.side }); };
const inHome = (x = G.p.x / T, y = G.p.y / T) => (x > 59 && x < 84 && y > 8 && y < 14) || (x > 59 && x < 63.4 && y < 19 && y > 8);

// ---- ways through
const inside = q => (q.side === 's' ? G.p.y >= q.y - 3 : G.p.y < q.y - 3);
function door(q) {
  if (!inside(q)) { G.ui.ask('A steel door', 'STAFF ONLY. It is bolted on the other side.\n\nSomebody used to come out through here. So there is another way in.', [['Leave it', null]]); return; }
  me().open[q.id] = 1; sfx.gate(); G.shake = 2; G.xp(15); swap(q, 'sOpen'); noise(q.x, q.y, 110); G.toast('The bolt goes back. This way is open from now on.');
}
function plate(q) { me().open[q.id] = 1; sfx.squeal(); G.shake = 2; G.xp(20); burst(q.x, q.y, 10, 16, ['#8d8878', '#525e6b', '#3a4452'], 60); swap(q, 'sHole'); noise(q.x, q.y, 130); G.toast('The plate comes away in your hands. There is a way in behind it.'); }
function roots(q) {
  G.ui.ask('Roots', `They were not here last time. They have closed the whole passage, and they are warm.\n\nThey move on by themselves ${SHIFT_LEFT(S().day)}. You can cut through now, but it takes half an hour, and everything that sleeps nearby will hear it.`, [['Cut through', () => {
    const s = S(); if (s.en < 10) { G.toast('Too tired. Eat something first.'); sfx.no(); return; } s.en -= 10; s.min += 30; me().pale.cut++; mapState('greenrun').gone[q.id] = s.day; removeProp(q); sfx.dig(); sfx.creakwood(); G.shake = 3; G.xp(12); burst(q.x, q.y, 20, 30, ['#3a2f25', '#54442f', '#6e5a40'], 80); noise(q.x, q.y, 260);
    let woke = 0; for (const f of G.foes) if (f.st === 'sleep' && dist(f.x, f.y, q.x, q.y) < 420) { f.st = 'hunt'; f.tx = q.x; f.ty = q.y; f.t = 6; woke++; } G.toast(woke ? 'You are through. Something further in has stopped snoring.' : 'You are through. The ends are still moving.');
  }], ['Leave it', null]]);
}
function phone() {
  const m = G.map, shut = [...m.roots, ...m.shut].filter(([id]) => !mapState('greenrun').gone[id + '_' + period(S().day)]).map(([id]) => `${WHERE[id]}: shut.`).join('\n'); sfx.static();
  G.ui.ask('The third telephone', `${CALLS[period(S().day) % CALLS.length]}\n\n${shut || 'All ways clear.'}\n\nThe list changes ${SHIFT_LEFT(S().day)}. Then the line goes quiet, and waits for you to say something.`, [['Hang up', null]]);
}

// ---- your own shelves
const ripe = b => b?.k && S().day >= b.day, art = b => (!b ? 'sSpot' : !b.k ? 'sBed' : 'sBed' + (b.k === 's_glow' ? 'G' : 'P') + (ripe(b) ? 2 : 1));
function bed(q) {
  const g = me(), b = g.beds[q.id], s = S();
  if (!b) { const ok = can(RACK.cost); G.ui.ask('A damp spot', `Water comes through the lining here, a little at a time, and something green has already noticed.\n\nA shelf would do well. Mushrooms grow by themselves in the dark: no watering, no lamp.\n\nNeeds: ${names(RACK.cost)}.`, [...(ok ? [['Build a shelf', () => { pay(RACK.cost); g.beds[q.id] = { k: '', day: 0 }; swap(q, 'sBed'); sfx.build(); G.xp(15); G.toast('Three planks. Now it wants spores.'); }]] : []), ['Leave it', null]]); return; }
  if (!b.k) { const o = Object.keys(RACK.crop).filter(k => G.count(k) >= RACK.seed); G.ui.ask('Your shelf', `Empty and wet, as it should be.\n\n${o.length ? 'What should grow here?' : `It takes ${RACK.seed} spores, of pale caps or of glowcaps.`}`, [...o.map(k => [`${ITEMS[k].n} (${RACK.seed}), ready in ${RACK.crop[k].days} days`, () => { G.takeItem(k, RACK.seed); g.beds[q.id] = { k, day: s.day + RACK.crop[k].days }; swap(q, art(g.beds[q.id])); sfx.plant(); s.st.plant++; G.xp(3); }]), ['Leave it', null]]); return; }
  if (!ripe(b)) { const d = b.day - s.day; G.ui.ask('Your shelf', `Small, and a great many of them. ${d === 1 ? 'Tomorrow.' : `${d} more days.`}`, [['Leave it', null]]); return; }
  const c = RACK.crop[b.k], like = g.pale.like >= PAL.like, rats = !like && rng(b.day * 31 + q.x)() < 0.35, n = rats ? Math.ceil(c.n / 2) : c.n + (like ? 2 : 0); g.beds[q.id] = { k: '', day: 0 }; swap(q, 'sBed'); G.give(c.give, n); G.give(b.k, RACK.seed, 1); s.st.harvest++; sfx.pick(); G.xp(8);
  G.toast(rats ? 'Rats have been at it. Half is left, and the spores.' : like ? 'Not a tooth mark on them. Somebody has been minding your shelf.' : 'A good shelf. You shake the spores out for next time.');
}

// ---- the Pale
const offers = h => { const r = rng(S().day * 53 + h * 17 + 3), o = SWAPS.map((_, i) => i), l = []; r(); while (l.length < 3) l.push(o.splice((r() * o.length) | 0, 1)[0]); return l; };
function trade(q) {
  const g = me().pale, s = S(), h = q.id === 'pale0' ? 0 : 1; if (s.flash) { G.ui.ask('A door made of blankets', 'There is somebody behind it, standing quite still.\n\n"Lamp," says a voice. "Down."', [['Step back', null]]); return; } if (g.day !== s.day) { g.day = s.day; g.n = 0; g.done = {}; }
  const l = offers(h).filter(i => !g.done[i]), deal = i => () => { const [a, b] = SWAPS[i]; if (!can(a)) return; pay(a); for (const k in b) G.give(k, b[k]); g.done[i] = 1; sfx.pick(); G.xp(4); if (g.n++ < PAL.perDay) { g.like++; if (g.like === PAL.like) G.toast('They have begun to say your name. They will mind your shelves.'); } if (g.like >= PAL.gift && !g.gift) { g.gift = 1; G.give('shroud', 1); G.toast('Somebody lays something over your shoulders. It was made for you, by feel.'); return; } trade(q); };
  G.ui.ask('Behind the blankets', `Small green lights, and hands that find yours without looking. They have no use for rounds.\n\n${l.length ? l.map(i => `${names(SWAPS[i][0])}  for  ${names(SWAPS[i][1])}`).join('\n') : 'That was all for today.'}`, [...l.filter(i => can(SWAPS[i][0])).map(i => [`Give ${names(SWAPS[i][0])}`, deal(i)]), ['Leave', null]]);
}
function chat(id) {
  const s = S(), g = me().pale, end = [['Leave', null]];
  if (id === 'v_track') return { t: SAVVA.t, o: [...(g.cut ? [[`I have cut ${g.cut} (${g.cut * SAVVA.pay} rounds)`, () => { s.rounds += g.cut * SAVVA.pay; g.cut = 0; sfx.coin(); G.ui.close(); G.toast('He counts them out on the blanket, twice.'); }]] : []), ...end] };
  if (id === 'v_guard') return { t: g.seed === s.day ? 'Come back tomorrow. I have only just finished counting.' : RIMMA.t, o: [...(g.seed !== s.day && G.count('pale') >= RIMMA.give ? [[`Give her ${RIMMA.give} pale caps`, () => { G.takeItem('pale', RIMMA.give); g.seed = s.day; const r = rng(s.day * 71 + 9); r(); for (let i = 0; i < RIMMA.n; i++) G.give(RIMMA.seeds[(r() * RIMMA.seeds.length) | 0], 2); sfx.pick(); G.ui.close(); }]] : []), ...end] };
  return { t: s.flash ? pick(SAID.lit) : pick(g.like >= PAL.like ? [...SAID.dark, ...SAID.like] : SAID.dark), o: end };
}

// ---- every frame, every visit
export const label = (u, q) => (!USES.includes(u) ? '' : u === 'door17' ? (inside(q) ? 'Pull back the bolt' : 'A steel door') : u === 'plate17' ? 'A loose plate. It draws' : u === 'root17' ? 'Roots' : u === 'phone17' ? 'Lift the receiver' : u === 'pale17' ? (S().flash ? 'A door made of blankets' : 'Trade in the dark') : ripe(me().beds[q.id]) ? 'Gather your mushrooms' : me().beds[q.id] ? 'Your shelf' : 'A damp spot');
export function use(u, q) { if (!USES.includes(u)) return false; ({ door17: door, plate17: plate, root17: roots, bed17: bed, pale17: trade, phone17: phone })[u](q); return true; }
export function arrive(id) { L.lit = 0; L.t = 0; if (id !== 'greenrun') return; const g = me(); for (const k in CREW) PEOPLE[k].talk = () => chat(k); const n = Object.values(g.beds).filter(ripe).length; if (n) G.toast(n === 1 ? 'Something is ready on one of your shelves.' : `Something is ready on ${n} of your shelves.`); }
export function tick(dt) {
  if (!here()) return; const p = G.p, s = S(), g = me().pale; L.t -= dt; const beat = L.t <= 0; if (beat) L.t = 0.3;
  if (beat) for (const q of [...G.props]) { // blankets go up when the lamp goes out
    if (q.def.use === 'pale17') { const d = dist(q.x, q.y, p.x, p.y), open = !s.flash && d < 150 && !G.foes.some(f => f.st === 'hunt' && dist(f.x, f.y, q.x, q.y) < 200), want = (open ? 'gOpen' : 'gHome') + q.p.at(-1); if (q.p !== want && (open || s.flash || d > 190)) { swap(q, want); if (d < 150) sfx.leaves(); } }
    else if (q.p === 'sPlate' && Math.random() < 0.3 && dist(q.x, q.y, p.x, p.y) < 200) burst(q.x + 14, q.y, 6, 2, ['#8d8878', '#a0937a'], 14, 6);
  }
  if (!s.flash || !inHome()) { L.lit = 0; return; } if (!s.flags.paletip) { s.flags.paletip = 1; G.toast('Somebody hisses. Put the lamp out (F) and they will talk to you.'); }
  L.lit += dt; if (beat && Math.random() < 0.12) { const n = pick(G.npcs.filter(n => n.id.startsWith('v_') && dist(n.x, n.y, p.x, p.y) < 130)); if (n && !(n.bt > 0)) bark(n, pick(SAID.lit), 2); }
  if (L.lit > 20 && g.scare !== s.day) { g.scare = s.day; if (g.like > 0) g.like--; G.toast('They have gone in behind the blankets. They will remember that light.'); }
}
