// The Deep: the trip down. New rooms every time, more to find the further down you go, and a dark that wakes up while you look.
import { T, clamp, dist, irange, pick, range, rng } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, SHOPS } from './data/people.js';
import { BASES, FOES6, HABITS, MARKS, STAGES, THEMES, TRAITS, TWISTS } from './data/deep.js';
import { G, burst, chaseDir, drop, flash, hurt, hurtFoe, mapState, noise, removeProp, sees, sleep, spawnFoe, travel } from './game.js';
import { sfx } from './audio.js';
import * as ST from './state.js';

const S = () => G.S, R = () => G.S.run, D = () => G.S.deep, FIRE = ['#ffe7a6', '#efb85a', '#d48536', '#7c351f'], SPORE = ['#a9bc7c', '#73935c', '#c9b48c'];
export const here = () => G.map?.id === 'deep' && !!G.S?.run;
let L = { fuse: [], fires: [], lures: [], t: 0, wave: 0 };
const th = () => THEMES[R().theme], tw = () => TWISTS[R().twist];
export const sum = k => { let v = 1; if (here()) for (const h in R().habits) if (HABITS[h][k] != null) v *= HABITS[h][k] ** R().habits[h]; return v; }; // habits that multiply
const plus = k => { let v = 0; if (here()) for (const h in R().habits) v += (HABITS[h][k] || 0) * R().habits[h]; return v; }; // habits that add up
export const trait = (it, k) => it?.tr?.find(t => t[0] === k)?.[1] || 0;

// ---------- weapons from below ----------
export function roll(d, luck = 0, id) { // a weapon that nobody has seen before
  const n = Math.random() + Math.min(0.3, d * 0.022) + luck, q = n > 1.12 ? 4 : n > 0.9 ? 3 : n > 0.55 ? 2 : 1, it = { id: id || pick(BASES.filter(b => b[1] <= d))[0], n: 1, q, tr: [], fresh: 1 }, lv = Math.floor((d - 1) / 3 + Math.random() * 0.9); if (lv) it.lv = lv; for (let i = 0; i < q; i++) addTrait(it, d); if (ITEMS[it.id].t === 'gun') it.a = irange(0, ITEMS[it.id].mag); return it;
}
function addTrait(it, d) { const melee = ITEMS[it.id].t !== 'gun', o = Object.keys(TRAITS).filter(k => !(TRAITS[k].gun && melee) && !(TRAITS[k].melee && !melee) && !(k === 'deep' && ITEMS[it.id].mag < 3) && !it.tr.some(t => t[0] === k)); if (!o.length) return; const k = pick(o), t = TRAITS[k], v = clamp(Math.random() * 0.6 + Math.min(0.32, d * 0.025) + (it.q - 1) * 0.06, 0, 1); it.tr.push([k, Math.round((t.lo + (t.hi - t.lo) * v) * 1000) / 1000]); }
export const tuneCost = it => ({ core: 1 + (it.lv || 0), scrap: 4 + (it.lv || 0) * 3 });
export function tune(it) { it.lv = (it.lv || 0) + 1; D().tuned++; }
export function rework(it) { it.q ||= 1; it.tr ||= []; if (it.tr.length >= it.q) it.tr.splice((Math.random() * it.tr.length) | 0, 1); addTrait(it, D().best); }

// ---------- what things hold ----------
const some = v => Math.floor(v) + (Math.random() < v % 1 ? 1 : 0), GUNS = { locker: 0.09, ammobox: 0.1, corpse: 0.12, suitcase: 0.05, desk: 0.06, bandit: 0.05 }, WORTH = ['mat', 'ammo', 'junk', 'food', 'seed'];
export function sweeten(out, table) { // deeper means more
  if (!here()) return out; const r = R(), d = r.depth, foe = !!FOE_KINDS[table], k = (1 + (d - 1) * 0.1) * sum('find') * (foe ? tw().drop || 1 : (tw().find || 1) * (th().rich || 1)); for (const o of out) if (o[0] === 'caps' || o[0] === 'round' || (WORTH.includes(ITEMS[o[0]].t) && ITEMS[o[0]].st)) o[1] = Math.max(1, some(o[1] * k));
  if (!foe && ['scrap', 'rubble'].includes(table)) return out; const c = (foe ? 0.03 : 0.12) * (1 + d * 0.08) * (tw().core || 1) * sum('find'); if (Math.random() < c) out.push(['core', some(1 + d * 0.08)]); if (Math.random() < (GUNS[table] || 0) * (1 + d * 0.06) * sum('find')) { const it = roll(d); out.push([it.id, 1, it]); } return out;
}
const FOE_KINDS = { rat: 1, blind: 1, moth: 1, bandit: 1, puffer: 1, pod: 1, obkhod: 1 };
const chest = (x, y, luck, cores) => { const d = R().depth, it = roll(d, luck); drop(it.id, 1, x, y, it); for (let i = 0; i < some(cores * sum('find')); i++) drop('core', 1, x, y); drop('round', some(irange(2, 4) * (1 + d * 0.15)), x, y); if (Math.random() < 0.5) drop(pick(['filter', 'firebottle', 'lure', 'bandage']), 1, x, y); burst(x, y, 8, 16, ['#ffe7a6', '#efb85a'], 70); };

// ---------- the trip ----------
export const bagged = () => { const o = {}; for (const it of [...S().inv, S().mask, S().body]) if (it) o[it.id] = (o[it.id] || 0) + it.n; return o; };
export function doors(r = R()) { // what waits behind the two ways down
  const rnd = rng(r.seed * 31 + r.depth * 7 + 3), any = (o, w) => { let k = rnd() * o.reduce((q, x) => q + w(x), 0); for (const x of o) if ((k -= w(x)) < 0) return x; return o[0]; }, d = r.depth + 1, a = any(Object.keys(THEMES).filter(k => k !== r.theme && (k !== 'ward' || d > 2)), () => 1), b = any(Object.keys(THEMES).filter(k => k !== a && (k !== 'ward' || d > 2)), () => 1), T2 = Object.keys(TWISTS).filter(k => (TWISTS[k].from || 0) <= d), t1 = any(T2, k => TWISTS[k].w), t2 = any(T2.filter(k => k !== t1), k => TWISTS[k].w); return [{ theme: a, twist: t1 }, { theme: b, twist: t2 }];
}
const seed = () => 1 + ((Math.random() * 1e6) | 0), level = r => { r.fresh = 1; r.key = 0; r.hold = null; r.stage = 0; r.bag = D().bag?.depth === r.depth ? 1 : 0; };
export function begin(depth = 1) {
  const s = S(); s.run = { seed: seed(), depth, from: depth, theme: depth < 2 ? pick(['dry', 'dry', 'flood', 'growth']) : pick(Object.keys(THEMES)), twist: 'plain', heat: 0, t: 0, habits: {}, kills: 0, snap: bagged(), caps: s.caps, rounds: s.rounds }; level(s.run); D().runs++; sfx.gate(); travel('deep', 'in');
}
export function fresh() { if (R()?.fresh) { delete S().maps.deep; R().fresh = 0; } }
function down(k) { const o = doors()[k]; sfx.clang(); travel('deep', 'in', () => { const r = R(), s = S(); Object.assign(r, { seed: (r.seed * 7 + 13 + k * 101) % 1000003, depth: r.depth + 1, theme: o.theme, twist: o.twist, heat: r.heat * 0.35 }); level(r); D().best = Math.max(D().best, r.depth); G.xp(12 + r.depth * 6); if (plus('rest')) s.hp = Math.min(ST.hpCap(s), s.hp + ST.maxHp(s) * Math.min(1, plus('rest'))); }); }
export function finds(r = R()) { // what you carry now that you did not carry down
  const s = S(), now = bagged(), o = []; for (const id in now) { const n = now[id] - (r.snap[id] || 0); if (n > 0 && ITEMS[id].t !== 'quest') o.push([id, n]); } return { list: o, caps: Math.max(0, s.caps - r.caps), rounds: Math.max(0, s.rounds - r.rounds) };
}
export const price = it => (1 + (it?.q || 0) * 0.3) * (1 + (it?.lv || 0) * 0.15);
export const haul = r => { const f = finds(r); return Math.round(f.list.reduce((n, [id, k]) => n + (ITEMS[id].val || 0) * k, f.caps + f.rounds * 10 + S().inv.reduce((n, it) => n + (it?.fresh ? ITEMS[it.id].val * (price(it) - 1) : 0), 0)) / 10); };
export const told = f => f.list.map(([id, n]) => [id, n, (ITEMS[id].val || 0) * n]).sort((a, b) => b[2] - a[2]).slice(0, 7).map(([id, n]) => (n > 1 ? n + ' ' : '') + ITEMS[id].n);
export const clean = () => { for (const it of [...S().inv, S().body]) if (it) delete it.fresh; };
function up(rope) {
  const s = S(), r = R(), f = finds(), w = haul(), d = D(), lv = r.depth - r.from + 1, stop = !rope && Math.floor(r.depth / 3) * 3, lines = [`Depth ${r.depth}. ${lv} ${lv > 1 ? 'levels' : 'level'} behind you, ${r.kills} killed.`]; d.ups++; d.best = Math.max(d.best, r.depth);
  lines.push(f.list.length || f.caps || f.rounds ? `Brought up: ${[...told(f), f.rounds ? f.rounds + ' clean rounds' : '', f.caps ? f.caps + ' caps' : ''].filter(Boolean).join(', ')}.` : 'You brought up nothing but yourself. That counts.'); if (w) lines.push(`Worth about ${w} clean ${w === 1 ? 'round' : 'rounds'}.`); if (stop && stop > d.stop) { d.stop = stop; lines.push(`You know the shaft now. Next time you can start from depth ${stop}.`); }
  G.xp(20 * lv + r.depth * 10); G.ui.summary('Back in the light', lines, () => { travel('line4', 'shaft', () => { clean(); s.run = null; delete s.maps.deep; }); }, 'Climb out'); if (!rope) sfx.quest();
}
export function rope() { if (!here()) { G.toast('It is for getting out of the Shaft. You are not in it.'); return false; } if (R().hold) { G.toast('Not with both hands on the crank'); return false; } ST.remove(S(), 'rope', 1); up(1); return true; }
export function strip(f) { // takes the finds off you again and puts them in a bag
  const s = S(), bag = { items: [], caps: f.caps, rounds: f.rounds }; s.caps -= f.caps; s.rounds -= f.rounds;
  for (const [id, n] of f.list) { let k = n; const own = s.inv.map((it, i) => [it, i]).filter(([it]) => it?.id === id).sort((a, b) => (b[0].fresh || 0) - (a[0].fresh || 0) || !!a[0].mem - !!b[0].mem || b[1] - a[1]); for (const [it, i] of own) { const m = Math.min(k, it.n); if (!m) break; bag.items.push({ ...it, n: m }); it.n -= m; k -= m; if (!it.n) s.inv[i] = null; } if (k > 0) for (const w of ['body', 'mask']) if (k > 0 && s[w]?.id === id) { bag.items.push(s[w]); s[w] = null; k--; } }
  return bag;
}
export function regain(b) { const s = S(); for (const it of b.items) { const { n, ...o } = it; if (ITEMS[it.id]) G.give(it.id, n, true, Object.keys(o).length > 1 ? it : undefined); } s.caps += b.caps; s.rounds += b.rounds; sfx.quest(); G.toast('Your own bag. Somebody has been through it and put everything back.', 'rope'); }
export function lost(why) { // everything found on this trip stays where you fell
  const s = S(), r = R(), f = finds(), bag = { depth: r.depth, ...strip(f) }; s.hp = 0; G.dead = 1; G.ui.close();
  const any = bag.items.length || bag.caps || bag.rounds, old = D().bag; if (any) D().bag = bag; clean(); s.run = null; D().best = Math.max(D().best, r.depth); s.maskOn = 0;
  G.ui.summary(`You fell at depth ${r.depth}`, [why, 'Somebody lowered a rope. You do not remember who. What you took down with you, you still have.', any ? `Left behind: ${[...told(f), f.rounds ? f.rounds + ' clean rounds' : '', f.caps ? f.caps + ' caps' : ''].filter(Boolean).join(', ')}.` : '', any ? `Your bag lies at depth ${r.depth}, in one of the rooms.${old ? ' The one you lost before is gone for good.' : ''}` : ''], () => { G.dead = 0; sleep(1); });
}

// ---------- things to walk up to ----------
const done = q => mapState('deep').looted[q.id];
export function label(u, q) {
  if (u === 'shaft') return 'The Shaft'; if (!here()) return ''; const r = R(); if (u === 'pit') return `Down to depth ${r.depth + 1}`; if (u === 'rungs') return 'Climb out'; if (u === 'camp') return done(q) ? '' : 'Sit by the embers'; if (u === 'hold') return done(q) || r.hold ? '' : 'Crank the strongbox open'; if (u === 'lock') return done(q) ? '' : r.key ? 'Unlock the safe' : 'A locked safe'; if (u === 'sack') return done(q) ? '' : 'Your own bag'; return '';
}
export function use(u, q) {
  if (!['shaft', 'pit', 'rungs', 'camp', 'hold', 'lock', 'sack'].includes(u)) return false; const s = S(), ms = mapState(G.map.id);
  if (u === 'shaft') { entrance(); return true; } if (!here()) return true; const r = R(), take = () => (ms.looted[q.id] = s.day);
  if (u === 'pit') { const o = doors()[q.k], t = TWISTS[o.twist], w = haul(); G.ui.ask(`A way down, to depth ${r.depth + 1}`, `${THEMES[o.theme].hint}${t.n ? `\n\n${t.n}. ${t.d}` : ''}\n\n${w ? `You carry finds worth about ${w} clean ${w === 1 ? 'round' : 'rounds'}. If you fall down there, they stay there.` : 'You have found nothing worth mourning yet.'}`, [['Go down', () => down(q.k)], ['Not yet', null]]); }
  else if (u === 'rungs') { const w = haul(); G.ui.ask('Iron rungs, and a draught from above', `${w ? `You carry finds worth about ${w} clean ${w === 1 ? 'round' : 'rounds'}.` : 'Your pockets are as empty as when you came.'} Up there you can keep them.`, [['Climb out', () => up()], ['Not yet', null]]); }
  else if (u === 'camp') camp(q, take);
  else if (u === 'hold') G.ui.ask('A strongbox with a crank', 'Twenty-four turns, one a second, and every one of them screams. Whatever sleeps down here will come to see who is at it.\n\nStay close to it, or the lock slips.', [['Start cranking', () => { r.hold = { t: 24, n: 0, id: q.id }; heat(12); sfx.clang(); }], ['Leave it alone', null]]);
  else if (u === 'lock') { if (!r.key) { G.toast('Locked. One of the marked ones on this level has the key.'); sfx.no(); return true; } take(); r.key = 0; sfx.gate(); chest(q.x, q.y + 6, 0.22, 2); G.xp(20); }
  else if (u === 'sack') { take(); const b = D().bag; D().bag = null; removeProp(q); if (b) regain(b); }
  return true;
}
function entrance() {
  const s = S(), d = D(), o = []; for (let k = d.stop; k > 1 && o.length < 3; k -= 3) o.push([`Go down to depth ${k}`, () => begin(k)]);
  G.ui.ask('The Shaft', `A lift that has not gone up since the war, and a ladder that goes down past where the light ends. ${d.runs ? `Deepest you have been: ${d.best}.` : 'The rooms down there are never the same twice. Nobody has explained it, and nobody has drawn a map.'}\n\nThe deeper you go, the more there is to find, and the worse it gets. If you fall, you keep what you brought down and lose what you found.${d.bag ? `\n\nYour bag lies at depth ${d.bag.depth}.` : ''}${s.mask && G.count('filter') ? '' : '\n\nFrom depth 3 the air is bad. Bring a mask and filters.'}`, [...o, ['Go down to depth 1', () => begin(1)], ['Not today', null]]);
}
function camp(q, take) {
  const s = S(), r = R(), rnd = rng(r.seed + 77), all = Object.keys(HABITS).filter(k => !(k === 'lungs' && (r.habits.lungs || 0) > 1) && !(k === 'soft' && (r.habits.soft || 0) > 2)), three = []; while (three.length < 3) three.push(all.splice((rnd() * all.length) | 0, 1)[0]);
  G.ui.list('Embers', 'Somebody sat here not long ago. You warm your hands, and think about how you want to do this. It lasts until you are back in the light.', three.map(k => ({ icon: ICONS[k], n: HABITS[k].n + (r.habits[k] ? ` (you have ${r.habits[k]})` : ''), s: HABITS[k].d, b: 'Choose', f: () => { r.habits[k] = (r.habits[k] || 0) + 1; take(); s.hp = Math.min(ST.hpCap(s), s.hp + ST.maxHp(s) * 0.3); s.en = Math.min(100, s.en + 25); G.ui.close(); sfx.level(); G.toast(HABITS[k].n + '. ' + HABITS[k].d); } })));
}
export const ICONS = { hard: 'spike', soft: 'silencer', lungs: 'filter', magpie: 'button', thick: 'coat', blood: 'bandage', quick: 'oldcoat', drill: 'drum', spark: 'firebottle', hunter: 'vint', glass: 'glass', greed: 'medal', deepcalm: 'tea' };

// ---------- how awake it is ----------
export const stage = h => { let i = 0; while (STAGES[i + 1] && h >= STAGES[i + 1][0]) i++; return i; };
function heat(n) { const r = R(); r.heat = Math.min(140, r.heat + n); }
export function heard(n) { if (here() && n > 60) heat(((n - 60) / 280) ** 2 * 1.4 * (tw().heat || 1) * sum('heat')); } // every noise you make
function wave(n) {
  const p = G.p, m = G.map, r = R(), d0 = r.depth, kinds = th().foes.filter(k => !['pod', 'moth', 'brood', 'scav', 'echo', 'shade'].includes(k[0]) && !(k[2] > d0)), spots = m.rooms.map(([x, y]) => [x * T, y * T]).filter(([x, y]) => { const d = dist(x, y, p.x, p.y); return d > 150 && !(d < 260 && sees(p.x, p.y - 3, x, y - 3)); }).sort((a, b) => dist(a[0], a[1], p.x, p.y) - dist(b[0], b[1], p.x, p.y)).slice(0, 3); if (!spots.length || G.foes.length > 26) return; const [x, y] = pick(spots); let k = n;
  while (k > 0) { const kind = pick(kinds.flatMap(q => Array(q[1]).fill(q[0]))); k -= { rat: 0.7, puffer: 1.2, blind: 1.7, bandit: 1.6, ghoul: 1.4 }[kind] || 1; const f = spawnFoe(kind, x + range(-22, 22), y + range(-14, 14)); f.hunt = 1; f.st = 'hunt'; f.tx = p.x; f.ty = p.y; f.t = 6; }
}
const SAID = [null, ['Something in the walls has noticed you.', 'A door slams, a long way off.', 'It has gone quiet. Too quiet, and all at once.'], ['It is awake. They are coming to look.', 'Feet. A lot of feet.', 'Something calls, and something answers.'], ['A lantern, far off. Somebody is walking the line.', 'Iron on iron, slow and even. He is on his round.']];
export function tick(dt) {
  toys(dt); if (!here()) return; const r = R(), p = G.p, d = r.depth; r.t += dt; L.t -= dt; heat(dt * 0.3 * (1 + (d - 1) * 0.05) * (tw().heat || 1) * sum('heat') * Math.sqrt(sum('hush')));
  const n = stage(r.heat); if (n > (r.stage || 0)) { r.stage = n; G.toast(pick(SAID[n])); sfx.hum(3); G.shake = 3; if (n < 3) wave(n === 1 ? 1.6 + d * 0.3 : 3 + d * 0.45); else { L.wave = 30; walker(); } }
  if (r.stage === 3 && (L.wave -= dt) <= 0) { L.wave = 34; wave(2.5 + d * 0.45); if (!G.foes.some(f => f.kind === 'obkhod') && Math.random() < 0.6) walker(); }
  if (L.t <= 0) { L.t = 0.5; for (const f of G.foes) if (f.hunt && f.kind !== 'moth') { if (['idle', 'look', 'sleep'].includes(f.st)) f.st = 'hunt'; f.tx = p.x; f.ty = p.y; f.t = Math.max(f.t, 4); } }
  if (r.hold) { const h = r.hold, q = G.props.find(o => o.id === h.id); if (!q || dist(q.x, q.y, p.x, p.y) < 74) { const b = h.t | 0; h.t -= dt; if ((h.t | 0) !== b) { sfx.clang(); if (q) q.jolt = 0.12; heat(0.5); } if (h.n < 3 && h.t < 22 - h.n * 7) { h.n++; wave(1.6 + d * 0.3); } if (h.t <= 0) { mapState('deep').looted[h.id] = S().day; r.hold = null; sfx.gate(); G.shake = 4; if (q) chest(q.x, q.y + 6, 0.3, 2.4); G.xp(25); } } else if (!h.told) { h.told = 1; G.toast('The lock slips. Get back to the crank.'); } }
}
function walker() { const p = G.p, s = G.map.rooms.map(([x, y]) => [x * T, y * T]).filter(([x, y]) => dist(x, y, p.x, p.y) > 200).sort((a, b) => dist(a[0], a[1], p.x, p.y) - dist(b[0], b[1], p.x, p.y)); if (!s.length) return; const f = spawnFoe('obkhod', ...s[Math.min(1, s.length - 1)]); f.st = 'hunt'; }

// ---------- creatures ----------
export const mine = f => !!FOES6[f.kind];
export function born(f, o) { // the deeper, the tougher
  if (!here()) return; const d = R().depth, k = 1 + (d - 1) * 0.14, m = MARKS[o.mark]; f.k = 1 + (d - 1) * 0.08; f.hp = f.max = Math.round(f.hp * k * (m?.hp || 1)); f.dmg *= f.k * (m?.dmg || 1); f.v *= m?.v || 1; f.xp = Math.round(f.xp * (1 + (d - 1) * 0.1) * (m ? 3 : 1)); if (m) { f.mark = o.mark; f.key = o.key; }
}
export function struck(f, dmg, by) {
  const m = f.mark && MARKS[f.mark], gun = by && ITEMS[by.id].t === 'gun'; if (by) { dmg *= sum('dmg'); if (m) dmg *= sum('big'); if (m?.armor && gun) { dmg *= 1 - m.armor; sfx.clang(); } if (trait(by, 'fire') && Math.random() < trait(by, 'fire')) f.burn = 3; if (trait(by, 'lucky') && Math.random() < trait(by, 'lucky')) { dmg *= 3; burst(f.x, f.y, 12, 10, ['#ffe7a6', '#fff2c4'], 90); } } return dmg;
}
export function died(f) {
  const s = S(), by = f.by?.it, d = here() ? R().depth : 1; if (here() && !f.eaten) R().kills++; const heal = f.eaten ? 0 : plus('leech') + trait(by, 'thirsty'); if (heal) s.hp = Math.min(ST.hpCap(s), s.hp + heal); if (trait(by, 'greedy')) drop('caps', irange(1, Math.round(trait(by, 'greedy'))), f.x, f.y);
  if (f.kind === 'puffer' && !f.popped) boom(f.x, f.y, 44, f.dmg * 1.5); else if (Math.random() < plus('burst') || (by && Math.random() < trait(by, 'burst'))) boom(f.x, f.y, 40, 22 + d * 4); if (f.kind === 'pod') burst(f.x, f.y, 6, 20, SPORE, 60);
  if (f.mark) { if (MARKS[f.mark].boom) boom(f.x, f.y, 58, 26 + d * 4); const n = plus('bigdrop') ? 2 : 1; for (let i = 0; i < n; i++) { drop('core', irange(1, 1 + (d >> 2)), f.x, f.y); drop('round', irange(1, 2 + (d >> 1)), f.x, f.y); if (Math.random() < 0.4) { const it = roll(d, 0.1); drop(it.id, 1, f.x, f.y, it); } } if (f.key) { R().key = 1; sfx.quest(); G.toast('A key on a wire round its neck. There is a safe somewhere on this level.'); } }
  if (f.kind === 'obkhod') { const it = roll(d, 0.35); drop(it.id, 1, f.x, f.y, it); drop('core', 3 + (d >> 2), f.x, f.y); sfx.vod(); G.toast('The lantern goes out. The line will not be walked tonight.'); R().heat = 45; R().stage = 1; }
}
export function think(f, dt, d, go, seesYou) {
  const p = G.p; if (f.kind === 'puffer') {
    if (f.fuse > 0) { f.fuse -= dt; f.pose = 'swell'; if (f.fuse <= 0) { f.popped = 1; f.by = null; const i = G.foes.indexOf(f); if (i >= 0) G.foes.splice(i, 1); if (f.idx != null) mapState(G.map.id).dead[f.idx] = S().day; boom(f.x, f.y, 44, f.dmg * 1.5); } return; }
    f.pose = 'walk'; if (f.st !== 'hunt') { f.fr += dt * 2; if (d < 108 && seesYou()) { f.st = 'hunt'; sfx.rat(); } return; } if (d > 280 && !f.hunt) { f.st = 'idle'; return; } if (d < 24) { f.fuse = 0.5; sfx.rat(); return; } go(chaseDir(f, p.x, p.y) + Math.sin(G.time * 6 + f.hx) * 0.3, f.v);
  } else if (f.kind === 'pod') {
    f.kx = f.ky = 0; f.fr += dt * (f.st === 'hunt' ? 5 : 2); f.pose = f.cd > 1.35 ? 'spit' : 'walk'; const v = d < 158 && seesYou(); f.st = v ? 'hunt' : 'idle'; f.face = p.x > f.x ? 1 : -1; if (v && f.cd <= 0) { f.cd = range(1.7, 2.3); const tt = clamp(d / 115, 0.45, 1.4), tx = p.x + (p.moving ? Math.cos(Math.atan2(G.lastY || 0, G.lastX || 0)) * 14 : 0), a = Math.atan2(p.y - f.y, tx - f.x), v0 = dist(tx, p.y, f.x, f.y) / tt; G.globs.push({ x: f.x, y: f.y, z: 16, vx: Math.cos(a) * v0, vy: Math.sin(a) * v0, vz: 90 * tt - 16 / tt, t: tt, dmg: f.dmg, why: 'It looked like a flower.' }); sfx.splash(); }
  } else { // Obkhodchik, the track-walker. He never runs. He never stops.
    f.kx *= 0.2; f.ky *= 0.2; f.v = Math.min(76, f.v + dt * 0.3); f.step = (f.step || 0) - dt; if (f.step <= 0) { f.step = 0.7; if (d < 300) sfx.tok(); } if (f.wind > 0) { f.wind -= dt; f.pose = 'attack'; if (f.wind <= 0) { f.rec = 0.7; sfx.swing(); G.shake = 3; if (d < 36) hurt(f.dmg * range(0.9, 1.1), Math.atan2(p.y - f.y, p.x - f.x), 240, 'He was only doing his round.'); } return; } if (f.rec > 0) { f.rec -= dt; return; } f.pose = 'walk'; if (d < 29 && f.cd <= 0) { f.wind = 0.5; f.cd = 1.5; return; } go(chaseDir(f, p.x, p.y), f.v);
  }
}

// ---------- fire, noise and things that go off ----------
const strength = () => 1 + (here() ? (R().depth - 1) * 0.12 : 0);
export function boom(x, y, r, dmg) { L.fuse.push({ x, y, r, dmg, t: 0.07 }); }
function blast({ x, y, r, dmg }) {
  sfx.boom(); G.shake = Math.max(G.shake, 7); flash(x, y, r * 2.6, '#efb85a', 1.4, 0.16); burst(x, y, 6, 26, FIRE, 150); burst(x, y, 4, 12, ['#3a4452', '#1b212b'], 70); if (here()) heat(2.5);
  for (const f of [...G.foes]) { const d = dist(x, y, f.x, f.y); if (!f.hidden && d < r + f.r) { hurtFoe(f, dmg * (1.15 - (d / (r + f.r)) * 0.6), Math.atan2(f.y - y, f.x - x), 170); } } const d = dist(x, y, G.p.x, G.p.y); if (d < r) hurt(dmg * 0.62 * (1.1 - (d / r) * 0.6), Math.atan2(G.p.y - y, G.p.x - x), 190, 'You were standing too close.');
  for (const q of G.props) if (q.p === 'boomer' && !q.lit && dist(q.x, q.y, x, y) < r + 14) pop(q);
}
function pop(q) { if (q.lit) return; q.lit = 1; const ms = mapState(G.map.id); L.fuse.push({ x: q.x, y: q.y, r: 62, dmg: 46 * strength(), t: 0.13, q, fire: 1 }); ms.gone[q.id] = S().day; }
export function pops(b) { for (const q of G.props) if (q.p === 'boomer' && Math.abs(b.x - q.x) < 8 && Math.abs(b.y - q.y + 6) < 10) { pop(q); return true; } return false; }
export function toss(h, it) { // a thing that leaves your hand and does its work where it lands
  const p = G.p; if (G.map.safe) { G.toast('Not in here'); sfx.no(); return; } let d = 96; const f = G.foes.filter(o => !o.hidden && Math.abs(Math.atan2(Math.sin(Math.atan2(o.y - p.y, o.x - p.x) - p.aim), Math.cos(Math.atan2(o.y - p.y, o.x - p.x) - p.aim))) < 0.5).map(o => dist(o.x, o.y, p.x, p.y)).sort((a, b) => a - b)[0]; if (G.byMouse) d = dist(G.mouseX, G.mouseY, p.x, p.y); else if (f) d = f; d = clamp(d, 34, 160); const tt = 0.35 + d / 260; ST.remove(S(), h.id, 1); p.cd = 0.55; sfx.swing(); G.globs.push({ x: p.x, y: p.y, z: 14, vx: (Math.cos(p.aim) * d) / tt, vy: (Math.sin(p.aim) * d) / tt, vz: 90 * tt - 14 / tt, t: tt, toss: h.id });
}
export function land(g) { if (g.toss === 'firebottle') { sfx.splash(); sfx.boom(); flash(g.x, g.y, 90, '#efb85a', 1, 0.2); burst(g.x, g.y, 4, 18, FIRE, 90); L.fires.push({ x: g.x, y: g.y, r: 27, t: 5.5, n: 0 }); if (here()) heat(1.5); } else if (g.toss === 'lure') { sfx.clang(); L.lures.push({ x: g.x, y: g.y, t: 9, n: 0 }); } }
function toys(dt) {
  for (const q of [...L.fuse]) if ((q.t -= dt) <= 0) { L.fuse.splice(L.fuse.indexOf(q), 1); if (q.q && G.props.includes(q.q)) removeProp(q.q); blast(q); if (q.fire) L.fires.push({ x: q.x, y: q.y, r: 24, t: 4, n: 0 }); }
  for (const q of [...L.fires]) { q.t -= dt; q.n -= dt; if (Math.random() < dt * 26) { const a = range(0, 6.28), r = Math.sqrt(Math.random()) * q.r; G.parts.push({ x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r * 0.62, z: 1, vx: range(-4, 4), vy: 0, vz: range(16, 38), g: -10, c: pick(FIRE), life: range(0.3, 0.6) }); } if (q.n <= 0) { q.n = 0.45; for (const f of [...G.foes]) if (!f.hidden && !f.fly && Math.hypot(f.x - q.x, (f.y - q.y) * 1.5) < q.r + 4) { f.burn = Math.max(f.burn || 0, 1.4); hurtFoe(f, 9 * strength(), 0, 0); } if (Math.hypot(G.p.x - q.x, (G.p.y - q.y) * 1.5) < q.r - 3) hurt(6, 0, 0, 'You walked into your own fire.'); } if (q.t <= 0) L.fires.splice(L.fires.indexOf(q), 1); }
  for (const f of [...G.foes]) if (f.burn > 0) { const b = f.burn; f.burn -= dt; if (Math.random() < dt * 16) burst(f.x, f.y, f.h * 0.6, 1, FIRE, 26, -20); if (((b * 2) | 0) !== ((f.burn * 2) | 0)) hurtFoe(f, 5 * strength(), 0, 0); }
  for (const q of [...L.lures]) { q.t -= dt; q.n -= dt; if (q.n <= 0) { q.n = 0.5; sfx.tok(); burst(q.x, q.y, 5, 2, ['#efb85a'], 20); noise(q.x + 0.5, q.y, 260); } if (q.t <= 0) L.lures.splice(L.lures.indexOf(q), 1); }
}
export const fires = () => L.fires, lures = () => L.lures;
export function baited(f, go) { if (!L.lures.length || f.boss || f.kind === 'pod' || f.kind === 'obkhod' || f.kind === 'vod' || f.raid || f.fuse > 0) return false; const q = L.lures.find(o => dist(o.x, o.y, f.x, f.y) < 230); if (!q || f.st === 'sleep') return false; const d = dist(q.x, q.y, f.x, f.y); if (d > 14) go(Math.atan2(q.y - f.y, q.x - f.x), (f.v || 40) * 0.8); f.wind = 0; f.aimT = 0; return true; }

// ---------- arriving ----------
export function arrive(id) {
  L = { fuse: [], fires: [], lures: [], t: 0, wave: 20 }; const s = S(); if (id === 'line4' && s.flags.gate && !s.q.deep) G.quest('deep'); if (!here()) return; const r = R(); if (r.hold) r.hold.told = 0; if (!s.flags.deeptip) { s.flags.deeptip = 1; G.ui.ask('Below', `These iron rungs go up, all the way home. They are always where you come in, on every level, so remember the way back. Somewhere further in there are two doors that go further down.\n\nThe bar shows how awake the dark is. Time wakes it, and so does every shot. When it is full, somebody comes looking, and he does not stop.\n\nOne more room, or up with what you have? Nobody down here will decide it for you.`, [['Look around', null]]); } if (r.bag) { if (!D().bag || mapState('deep').looted.bag) { const q = G.props.find(o => o.id === 'bag'); if (q) removeProp(q); } else G.toast('You dropped something on this level once.'); }
}
export function hud() { if (!here()) return null; const r = R(), n = stage(r.heat), a = STAGES[n][0], b = STAGES[n + 1]?.[0] || 140; return { depth: r.depth, n, word: STAGES[n][1], k: n > 2 ? 1 : r.heat / 100, hold: r.hold ? Math.ceil(r.hold.t) : 0, key: r.key, habits: r.habits, a, b }; }

// ---------- Uncle Kesha ----------
PEOPLE.kesha = { n: 'Uncle Kesha', r: 'Open for business, for some reason', talk: g => ({ t: pick(['"Sit, sit. Not there, that is stock."\n\nHe has a blanket, a fire and a kettle, and no explanation.', '"You again. Or somebody like you."\n\nHe is already unrolling the blanket.', '"Down is that way. Up is that way. Here is business."']), o: [['Show me the blanket', () => { g.shop('kesha'); }], ['How do you get down here?', () => ({ t: '"By the stairs."\n\nThere are no stairs.', o: [['I see', null]] })], ['Leave', null]] }) };
SHOPS.kesha = { n: "Kesha's blanket", sell: [['filter', 1, 4], ['bandage', 1, 4], ['rev', 10, 6], ['shell', 6, 5], ['tushonka', 1, 3], ['firebottle', 2, 3], ['lure', 1, 3], ['rope', 1, 1], ['core', 1, 2]], cut: 0.6 };
