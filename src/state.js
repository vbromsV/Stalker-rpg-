// The saved game: what the player owns and what has happened to the world.
import { ITEMS, PERKS } from './data/items.js';
import { LEGEND, QUIRKS } from './data/memory.js';
import { TRAITS } from './data/deep.js';
import { SIDE, START } from './data/front.js';
const KEY = 'wormwood-station-1';
export function newState(trait) {
  const s = {
    v: 1, trait, day: 1, min: 370, map: 'home', x: 24 * 16, y: 21.5 * 16, hp: 100, en: 100, rad: 0, xp: 0, lvl: 1, pts: 0, perks: {}, rounds: 8, caps: 35, burn: 0,
    inv: Array(54).fill(null), hot: 0, mask: null, body: null, back: null, maskOn: 0, filter: 0, flash: 1, buffs: {}, water: 24, q: {}, flags: {}, known: {}, st: { till: 0, plant: 0, water: 0, harvest: 0, kills: 0, craft: 0 }, maps: {}, wind: 0, bought: {}, log: [], h: homeState(), car: carState(), metro: metroState(), front: frontState(), road: roadState(), rep: repState(), lore: loreState(), baz: bazState(), hbr: hbrState(), frg: frgState(), trek: null, deep: deepState(), run: null, cap: capState(), surf: surfState(), out: null,
  };
  s.inv[0] = { id: 'shovel', n: 1 }; s.inv[1] = { id: 'can', n: 1 }; s.inv[2] = { id: 'pickaxe', n: 1 }; s.inv[3] = { id: 'pipe', n: 1 }; s.inv[4] = { id: 's_pale', n: 5 }; s.inv[5] = { id: 'tushonka', n: 1 }; s.inv[6] = { id: 'bandage', n: 2 };
  if (trait === 'night') s.hp = 85;
  return s;
}
// Everything about life at home. Older saves get this the first time they are opened.
export const homeState = (day = 1) => ({ folk: [], used: [], out: [], dead: [], gate: null, come: day > 3 ? day + 1 : 4, food: 0, hungry: 0, mood: 50, law: {}, vote: { day: day + 6, i: 0, done: 0 }, wall: { on: null, days: 0, miss: 0 }, radio: null, mast: 0, raid: null, raids: 0, next: Math.max(14, day + 8), calm: 0, tales: {}, done: {}, sat: -9, candle: -9, lost: -99, pig: 0, heard: 0, trader: day > 5 ? day + 1 : 5 });
// The handcar, and the caravans you have put rounds in.
export const carState = () => ({ ok: 0, map: 'home', x: 49 * 16, v: 0, hp: 100, lamp: 0, box: 0, plate: 0, gear: 0, paint: 0, store: null, load: null, runs: 0 });
export const roadState = () => ({ vans: [], sent: 0, wins: 0, lost: 0, gifts: {}, met: {}, esc: null, boot: 0, walked: 0 });
// What the other lines think of you, what they have heard, and what is still on its way to them.
export const repState = () => ({ amber: 0, blue: 0, rust: 0, did: [], said: {}, later: [], notes: { day: 0, done: [] }, trade: { day: 0 }, fish: { day: 0, n: 0, all: 0 } });
// The four nobody believes in: which of them you have met, and how it ended.
export const loreState = () => ({ told: {}, met: {}, end: {}, heard: {}, nest: [], stole: { day: 0, n: 0 }, picks: { day: 0, n: 0 } });
// Trips down the Shaft: how deep, from where you may start, and the bag you left behind.
export const deepState = () => ({ best: 0, runs: 0, ups: 0, stop: 0, bag: null, tuned: 0 });
// The city above: today's number, the ways in you have opened, and the bag you left there.
export const metroState = () => ({});
// The capital: your papers, the porter's work, and how the city is doing.
export const bazState = () => ({ day: 0, pit: {}, sold: 0, lots: {}, purse: null, tip: 0, won: 0, seen: 0 });
// Rybachya: pots in the water, the tag from the biggest fish, the weighing and the night boat.
export const hbrState = () => ({ day: 0, pots: {}, notes: {}, tag: null, in: null, trip: null, out: 0, felt: 0, rec: null, won: 0, ban: 0, free: 0 });
// Kuznechnaya: the fire you rent, what lies half finished on the anvil, who gets the wagon, and today's slag.
export const frgState = () => ({ day: 0, rent: 0, made: 0, work: null, best: 0, sent: 0, last: '', slag: null });
export const capState = () => ({ pass: 0, work: 0, jobs: 0, done: 0, job: null, last: '', need: { power: 46, water: 58, food: 38 }, day: 1, gave: 0, races: 0, win: 0, read: 0, books: 0, heard: 0, citizen: 0, stall: { until: 0, items: Array(12).fill(null), till: 0, log: [] }, shift: 0, struck: 0, show: 0, bath: 0, smug: null, runs: 0, trust: 0, policy: { k: '', until: 0 }, zone: 0 });
export const surfState = () => ({ day: 0, seed: 0, trips: 0, backs: 0, best: 0, covers: {}, bag: null, den: {}, span: {}, turf: null, read: {}, plan: 2 });
export const outState = () => ({ fires: {}, baits: {}, moved: {}, blow: 0 }); // what you have set going up there today
function rebuilt(s) { // the streets were laid out anew once: old map drawings of them are worth nothing, and a bag must lie where it can be found
  if (!s.surf || s.surf.plan === 2) return; s.surf.plan = 2; s.surf.turf = null; delete s.maps?.surface; if (s.surf.bag) Object.assign(s.surf.bag, { x: 24 * 16, y: 80.6 * 16 }); if (s.map === 'surface') { s.x = 13.5 * 16; s.y = 74.9 * 16; }
}
// The Rust Line: who holds which barrier, what they think of you, and the ones that are yours.
export const frontState = () => ({ own: { ...START }, me: {}, broken: {}, fallen: {}, paid: {}, mad: {}, rep: { des: 0, fin: 0, col: -6 }, pow: { des: SIDE.des.pow, fin: SIDE.fin.pow, col: SIDE.col.pow }, lamp: {}, belt: {}, rest: {}, met: {}, arms: null, guard: 0, siege: null, deal: null, shove: null, raids: 0, calm: 0, seen: 0, warday: 0 });
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (!s || s.v !== 1) return null; while (s.inv.length < 54) s.inv.push(null); s.h = { ...homeState(s.day), ...s.h }; s.car = { ...carState(), ...s.car, v: 0 }; s.road = { ...roadState(), ...s.road }; s.rep = { ...repState(), ...s.rep }; s.hbr = { ...hbrState(), ...s.hbr }; s.frg = { ...frgState(), ...s.frg }; s.lore = { ...loreState(), ...s.lore }; s.deep = { ...deepState(), ...s.deep }; rebuilt(s); s.surf = { ...surfState(), ...s.surf }; if (s.out) s.out = { ...outState(), ...s.out }; s.cap = { ...capState(), day: s.day, ...s.cap }; s.baz = { ...bazState(), ...s.baz }; s.metro = { ...metroState(), ...s.metro }; s.front = { ...frontState(), ...s.front }; if ((s.map === 'deep' && !s.run) || (['surface', 'roofs'].includes(s.map) && !s.out)) { s.map = 'home'; s.x = 24 * 16; s.y = 21.5 * 16; } return s; } catch { return null; } }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* private browsing */ } }

export const xpFor = l => Math.round(55 * Math.pow(l, 1.45));
export const slots = s => 27 + (s.perks.mule ? 9 : 0) + (s.back ? ITEMS[s.back.id].room : 0);
export function carry(s, it, i = -1) { // put another pack on (or none), and move what lay in the old one. False if it will not all fit
  const old = s.back, inv = [...s.inv]; if (i >= 0) inv[i] = null; const list = inv.filter(Boolean).length + (old ? 1 : 0); s.back = it; const n = slots(s); if (list > n) { s.back = old; return false; }
  const over = [...inv.splice(n), ...(old ? [old] : [])].filter(Boolean); while (inv.length < 54) inv.push(null); for (const q of over) inv[inv.findIndex((x, j) => !x && j < n)] = q; s.inv.splice(0, s.inv.length, ...inv); return true;
}
export const maxHp = s => (s.trait === 'night' ? 85 : 100) + (s.lvl - 1) * 4;
export const hpCap = s => Math.max(12, maxHp(s) * (1 - (s.rad / 100) * 0.75)); // radiation eats the top of the health bar
export const stackMax = id => ITEMS[id].st || 1;
export function count(s, id) { let n = 0; for (const i of s.inv) if (i && i.id === id) n += i.n; return n; }
export function add(s, id, n = 1, inst) { // returns how many did not fit
  const m = stackMax(id), lim = slots(s); if (m > 1) for (let i = 0; i < lim && n > 0; i++) { const it = s.inv[i]; if (it && it.id === id && it.n < m) { const k = Math.min(n, m - it.n); it.n += k; n -= k; } }
  for (let i = 0; i < lim && n > 0; i++) if (!s.inv[i]) { const k = Math.min(n, m); s.inv[i] = inst ? { ...inst, n: k } : { id, n: k }; n -= k; }
  return n;
}
export function remove(s, id, n = 1) { for (let i = s.inv.length - 1; i >= 0 && n > 0; i--) { const it = s.inv[i]; if (it && it.id === id) { const k = Math.min(n, it.n); it.n -= k; n -= k; if (!it.n) s.inv[i] = null; } } return n === 0; }
export function gun(it) { // a weapon with its modifications and its memory counted in
  const b = ITEMS[it.id], g = { ...b }; for (const m of it.mods || []) for (const k in ITEMS[m].mod) g[k] = k === 'mag' ? Math.round(g.mag * ITEMS[m].mod.mag) : g[k] * ITEMS[m].mod[k];
  for (const [k, v] of it.tr || []) { const n = TRAITS[k].k; if (n && g[n] != null) g[n] = n === 'mag' ? Math.round(g.mag * v) : g[n] * v; } if (it.lv) g.dmg *= 1 + it.lv * 0.1;
  const mem = it.mem; if (mem?.q) { for (const q of mem.q) for (const k in QUIRKS[q].mod || {}) if (g[k] != null) g[k] *= QUIRKS[q].mod[k]; if (mem.q.includes('dark') && g.noise) g.noise *= 0.8; if (mem.s > 2) g.dmg *= LEGEND.mod.dmg; } return g;
}
export const modSlots = s => (s.perks.tinker ? 3 : 2);
