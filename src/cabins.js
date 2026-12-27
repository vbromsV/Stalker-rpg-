// The cabins at home: a small favour a day from whoever lives there, and a place worth building out together.
import { T, dist, pick, range } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE } from './data/people.js';
import { COST, DAYS, DONE, FINDS, LOOK, MAKE, MEALS, NIGHTS, SEEDS } from './data/cabins.js';
import { SLOTS, art } from './maps8.js';
import { G, addProp, removeProp } from './game.js';
import { sfx } from './audio.js';
import * as HM from './home.js';
import * as ST from './state.js';

const S = () => G.S, H = () => G.S.h, first = id => PEOPLE[id].n.split(' ')[0], lv = f => f.cab || 1, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const pride = () => Math.min(8, H().folk.reduce((n, f) => n + lv(f) - 1, 0));
const list = o => Object.entries(o).map(([i, n]) => `${n} ${ITEMS[i].n}`).join(', '), enough = o => Object.entries(o).every(([i, n]) => G.ui.have(i) >= n), take = o => { for (const i in o) G.ui.use(i, o[i]); };
const upTo = (a, f) => a.slice(0, lv(f));
function favours(f) { // [what the button says, what happens, can it be done]
  const k = art(f), s = S(), h = H(), v = lv(f), give = (id, n) => { G.give(id, n); sfx.pick(); };
  if (MAKE[k]) return upTo(MAKE[k], f).map(([need, [id, n]]) => [`${list(need)} into ${n} ${ITEMS[id].n}`, () => { take(need); give(id, n); }, enough(need)]);
  switch (k) {
    case 'garden': return upTo(SEEDS, f).flat().map(([id, n]) => [`${n} × ${ITEMS[id].n}`, () => give(id, n), 1]);
    case 'cook': return upTo(MEALS, f).map((id, i) => [`${ITEMS[id].n}, for ${4 + i * 3} meals from the pantry`, () => { h.food -= 4 + i * 3; give(id, 1); }, h.food >= 4 + i * 3]);
    case 'scav': return upTo(FINDS, f).flat().map(([id, n]) => [`Look for ${ITEMS[id].n} (${n})`, () => { h.order = { id, n, by: f.id }; sfx.click(); }, 1]);
    case 'guard': return [['Practise shooting', () => { s.min += 30; s.buffs.strong = Math.max(s.buffs.strong || 0, 180 + v * 120); }, 1]];
    case 'guard2': return [['Something for the tunnel', () => { give('rev', 6 + v * 2); if (v > 1) give('firebottle', 1); if (v > 2) give('long', 5); }, 1]];
    case 'medic': return [[`Look me over (health, and ${[20, 40, 70][v - 1]} radiation out)`, () => { s.hp = ST.hpCap(s); s.rad = Math.max(0, s.rad - [20, 40, 70][v - 1]); s.min += 20; }, s.rad > 0 || s.hp < ST.hpCap(s)]];
    case 'music': return [['Play something', () => { HM.mood(1 + v); s.buffs.warm = Math.max(s.buffs.warm || 0, 120 + v * 60); s.min += 30; }, 1]];
    case 'teach': return [['Teach me something', () => { G.xp([10, 18, 28][v - 1]); s.min += 45; }, 1]];
    case 'trade': { const n = Math.min(v * 4, Math.floor(s.caps / 11)); return [[`Change caps for rounds, 11 each (up to ${v * 4})`, () => { s.caps -= n * 11; s.rounds += n; sfx.coin(); G.toast(many(n, 'clean round'), 'round'); }, n > 0]]; }
  } return [];
}
export function open(f) {
  const k = art(f), v = lv(f), s = S(), n = first(f.id), next = COST[v + 1], o = [], sour = H().mood < 25, done = f.srv === s.day, out = f.away; if (!done && !sour && !out) for (const [t, go, ok] of favours(f)) if (ok) o.push([t, () => { f.srv = s.day; go(); G.xp(3); G.ui.close(); if (DONE[k]) G.ui.ask(`${n}'s cabin`, DONE[k], [['Thank you', null]]); }]);
  if (next && enough(next)) o.push([`Build it out together: ${list(next)}`, () => build(f, next)]); o.push(['Step back', null]);
  G.ui.ask(`${n}'s cabin`, `${LOOK[k][v - 1]}\n\n${out ? `${n} is out on the road.` : sour ? `${n} does not look up. Nobody here feels like doing anything for anybody.` : done ? `${n} has done today's favour. Come back tomorrow.` : o.length > 1 || k === 'guard' ? `One favour a day.` : `There is nothing ${n} can do for you with what you have.`}${next && !enough(next) ? `\n\nTo build it out: ${list(next)}. What lies in your crates counts too.` : v > 2 ? '\n\nThere is not room for one more nail.' : ''}`, o);
}
function build(f, cost) {
  take(cost); f.cab = lv(f) + 1; H().mood = Math.min(100, H().mood + 2); G.xp(20 * f.cab); sfx.build(); for (const q of G.props.filter(q => q.id === 'cab' + f.slot)) { const [x, y, up] = SLOTS[f.slot]; removeProp(q); addProp({ p: `hc_${art(f)}${up ? 1 : 0}${f.cab}`, x: Math.round(x * T), y: Math.round((y + (up ? 0.02 : 0)) * T), id: q.id, cab: f.id, tall: q.tall }); }
  G.ui.close(); G.ui.ask(`${first(f.id)}'s cabin`, `${LOOK[art(f)][f.cab - 1]}\n\nThe two of you stand and look at it for a while. Nobody says anything. It is good.`, [['Good', null]]);
}
export function dawn(lines) { const h = H(), o = h.order; if (!o) return; h.order = null; if (!h.folk.some(f => f.id === o.by && !f.away)) return; const full = (G.morning || []).length; HM.stow(o.id, o.n); lines.push(`${first(o.by)} found what you asked for: ${o.n} ${ITEMS[o.id].n}, ${(G.morning || []).length > full ? 'by your bed' : 'in the crate'}.`); }
const at = q => H().folk.find(f => f.id === q.cab);
export const label = (u, q) => (u === 'cabin' && q.cab && at(q) ? (q.p === 'hladder' ? `Up to ${first(q.cab)}'s cabin` : `${first(q.cab)}'s cabin`) : '');
export function use(u, q) { if (u !== 'cabin' || !at(q)) return false; sfx.click(); open(at(q)); return true; }
// somebody is in there
const L = { t: 3 };
export function tick(dt) { L.t -= dt; if (L.t > 0 || G.raid) return; const late = S().min >= 1290 || S().min < 360; L.t = late ? range(1.2, 3) : range(9, 20); const l = G.props.filter(q => /^h(cof|drain)/.test(q.p) && dist(q.x, q.y, G.p.x, G.p.y) < 150); if (l.length) { const q = pick(l), w = q.art[0].width; G.floats.push({ x: q.x + range(-w / 3, w / 3), y: q.y - range(14, q.art[0].height - 6), t: pick(late ? NIGHTS : DAYS), c: '#8b8b80', life: 1.8 }); } }
