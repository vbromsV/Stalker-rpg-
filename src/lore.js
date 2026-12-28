// Kikimora, Leshy, Rusalka and the Wolf. Each has one rule of its own, and each can be met with a gun or with manners.
import { T, angDiff, clamp, dist, hash2, irange, pick, range } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, QUESTS, SHOPS } from './data/people.js';
import { BEASTS, FOLK, FOUR, LOST, LUK, TAKEN } from './data/lore.js';
import { CLEAR } from './maps3.js';
import { G, addProp, bark, burst, chaseDir, drop, free, hurt, matAt, move, removeProp, sees, spawnFoe } from './game.js';
import { M } from './art/bake.js';
import { sfx } from './audio.js';
import * as ST from './state.js';
import * as HM from './home.js';
import * as REP from './repute.js';

const S = () => G.S, L = () => G.S.lore, bye = ['Leave', null], say = (t, ...o) => ({ t, o: [...o, bye] }), note = t => { if (!S().log.includes(t)) S().log.push(t); };
const MINE = ['kik', 'rus', 'lesh', 'wolf'], beast = k => G.foes.find(f => f.kind === k), WATER = ['#58b096', '#2f7672', '#a4e6c4'], LEAF = ['#4a6a48', '#73935c', '#584032'];
export const mine = f => MINE.includes(f.kind);
export const ended = k => L().end[k];
export const night = () => S().min >= 1080;
const near = (x, y, r = 1e9) => dist(x, y, G.p.x, G.p.y) < r, inWood = () => G.map.id === 'wood';
const lit = (f, r = 140, w = 0.42) => { const p = G.p; return !!S().flash && dist(f.x, f.y, p.x, p.y) < r && Math.abs(angDiff(Math.atan2(f.y - p.y, f.x - p.x), p.aim)) < w && sees(p.x, p.y - 3, f.x, f.y - 3); };
let run = {};

function settle(k, how, rep, line) { // the end of one of them, one way or the other
  const l = L(); if (l.end[k]) return; l.end[k] = how; l.met[k] = 1; G.xp(120); sfx.quest(); if (rep) REP.did(`${k}_${how}`, rep); note(line); G.toast(how === 'peace' ? `${BEASTS[k].n}: at peace` : `${BEASTS[k].n}: dead`, 'redthread');
}
function meet(k, t) { const l = L(); if (l.met[k]) return false; l.met[k] = 1; if (t) G.toast(t); return true; }

// ---------- arriving ----------
function person(id, x, y, o = {}) { G.npcs.push({ id, x: x * T, y: y * T, ax: x * T, ay: y * T, face: 0, dir: 0, fr: 0, t: 1, roam: 0, ...o }); }
export function hide(d, id) { // what is not there any more
  const l = L(); if (id === 'wood' && l.end.lesh === 'dead' && ['glows', 'puffs', 'worms'].includes(d.p)) return true; const out = l.end.wolf === 'peace' || l.stuck; return (d.id === 'wolfknife' && out) || (d.id === 'oldstump' && !out);
}
export const back = (id, days) => (id === 'wood' && L().end.lesh === 'peace' ? 1 : days); // how soon things grow again
export function arrive(id) {
  const l = L(), s = S(); run = { t: 0, next: range(9, 16) };
  if (id === 'wood' && l.end.lesh !== 'dead') spawnFoe('lesh', 32 * T, 7.9 * T, { st: l.end.lesh ? 'calm' : 'watch' });
  if (id === 'bluerun' && !l.end.rus && l.hush !== s.day) { const f = spawnFoe('rus', 37 * T, 30.4 * T, { st: 'quiet' }); f.hidden = 1; f.t = 3; }
  if (id === 'rustrun' && !l.end.wolf) { if (night() || l.stuck) prowl(); else person('radimir', 51, 34.6); }
  if (id === 'kuzn' && l.end.wolf === 'peace') person('radimir', 44.6, 16.4);
}
function prowl() { const f = spawnFoe('wolf', 50 * T, 34 * T, { st: 'far' }); f.hidden = 1; f.t = 2.5; f.o = 1; return f; }

// ---------- every frame ----------
export function tick(dt) {
  const s = S(), l = L(), p = G.p, id = G.map.id; run.t += dt;
  if (id === 'ducts' && !l.end.kik) { if (l.stole.day !== s.day) l.stole = { day: s.day, n: 0 }; if (!beast('kik') && l.stole.n < 3 && (run.next -= dt) <= 0) { run.next = range(20, 36); creep(); } }
  if (id === 'rustrun' && !l.end.wolf && !beast('wolf') && night()) { const n = G.npcs.find(n => n.id === 'radimir'); if (n) { G.npcs.splice(G.npcs.indexOf(n), 1); if (near(n.x, n.y, 200)) { G.toast('It is six. He takes off his boots and puts them side by side.'); burst(n.x, n.y, 8, 16, ['#4a4648', '#322f32'], 60); } sfx.howl(); prowl(); } }
  if (id === 'wood') wander(dt);
}
const wrong = k => (hash2(S().day, k, 31) < 0.5 ? -1 : 1); // which way out of each clearing leads back to the door today
export const lostWay = wrong;
const straight = () => !!L().end.lesh || L().coat === S().day;
function wander(dt) {
  const p = G.p; if (straight()) return;
  for (const g of G.map.gates) if (g.s === wrong(g.k) && p.x > g.x && p.x < g.x + g.w && p.y > g.y && p.y < g.y + g.h) {
    p.x = CLEAR[0][0] * T + 8; p.y = CLEAR[0][1] * T + 14; G.fade = 1; G.fadeTo = 0; sfx.leaves(); G.toast(pick(LOST)); L().lost = (L().lost || 0) + 1; if (L().lost === 2) G.toast('It whistles where you should not go.'); meet('lesh'); return;
  }
  run.w = (run.w ?? 2) - dt; if (run.w > 0) return; run.w = range(2.6, 4); const g = G.map.gates.filter(g => g.s === wrong(g.k) && p.y > g.cy).sort((a, b) => b.cy - a.cy)[0]; if (!g || beast('lesh')?.st === 'mad') return;
  const a = Math.atan2(g.cy - p.y, g.cx - p.x), d = Math.min(118, dist(g.cx, g.cy, p.x, p.y)); sfx.whistle(clamp(dist(g.cx, g.cy, p.x, p.y) / 220, 0.35, 1)); for (let i = 0; i < 3; i++) notes(p.x + Math.cos(a) * d + i * 9 - 9, p.y + Math.sin(a) * d - i * 5, '#a9bc7c', 1.4 + i * 0.25); // loud when he is far, quiet when he is close
}
const notes = (x, y, c, life = 1.1) => G.floats.push({ x, y, t: '', note: 1, c, life });

// ---------- Kikimora ----------
const LOOT_T = ['mat', 'food', 'seed', 'ammo', 'junk'];
const vents = () => G.props.filter(q => q.p === 'vent');
function creep() {
  const o = vents().filter(q => { const d = dist(q.x, q.y, G.p.x, G.p.y); return d > 50 && d < 260 && !lit(q, 200, 0.6); }).sort((a, b) => dist(a.x, a.y, G.p.x, G.p.y) - dist(b.x, b.y, G.p.x, G.p.y))[0]; if (!o) { run.next = 5; return; }
  const f = spawnFoe('kik', o.x, o.y, { st: 'come' }); f.t = 9; sfx.giggle(); burst(o.x, o.y, 2, 9, ['#8a8674', '#3a3034'], 40); meet('kik', 'Something giggles inside the pipes.'); return f;
}
function gone(f) { const i = G.foes.indexOf(f); if (i >= 0) G.foes.splice(i, 1); burst(f.x, f.y, 4, 12, ['#8a8674', '#3a3034', '#b99f6d'], 50); }
function kik(f, dt, d, go) {
  const s = S(), l = L(), p = G.p; f.pose = 'walk';
  if (f.st === 'come' || f.st === 'hunt') {
    if (f.t <= 0) { gone(f); return; } if (lit(f, 110)) { f.pose = 'shy'; f.dazzle = (f.dazzle || 0) + dt; if (f.dazzle < 1.1) return; } go(chaseDir(f, p.x, p.y), f.v * (f.dazzle ? 0.8 : 1)); if (d > 15) return;
    const c = s.inv.map((it, i) => [it, i]).filter(([it]) => it && LOOT_T.includes(ITEMS[it.id].t)); s.flash = 0; sfx.giggle(); if (c.length) { const [it, i] = pick(c), n = Math.min(12, Math.ceil(it.n / 2)); f.got = { id: it.id, n }; it.n -= n; if (!it.n) s.inv[i] = null; G.toast(`${pick(TAKEN)} ${n > 1 ? n + ' × ' : ''}${ITEMS[f.got.id].n} gone, and your lamp is out.`, f.got.id); } else G.toast('She has blown out your lamp. She found nothing she wanted, and seems offended.');
    l.stole.n++; f.st = 'run'; f.t = 4.5; const o = vents().filter(q => dist(q.x, q.y, f.x, f.y) > 40 && sees(f.x, f.y - 2, q.x, q.y - 2)).sort((a, b) => dist(a.x, a.y, f.x, f.y) - dist(b.x, b.y, f.x, f.y))[0]; f.to = o; f.wa = Math.atan2(f.y - p.y, f.x - p.x); return;
  }
  f.pose = f.got ? 'run' : 'walk'; const a = f.to ? Math.atan2(f.to.y - f.y, f.to.x - f.x) : f.wa; if (!go(a, 122)) f.wa += 1.3 * (f.idle ||= Math.random() < 0.5 ? -1 : 1) * dt * 8; if (f.t <= 0 || (f.to && dist(f.x, f.y, f.to.x, f.to.y) < 9)) { if (f.got) l.nest.push(f.got); gone(f); sfx.giggle(); }
}
function nest() {
  const s = S(), l = L(), n = l.nest, e = l.end.kik, list = n.map(g => `${g.n > 1 ? g.n + ' × ' : ''}${ITEMS[g.id].n}`).join(', '); meet('kik');
  const take = () => { for (const g of n.splice(0)) if (ITEMS[g.id]) G.give(g.id, g.n); };
  G.ui.ask('A nest in the pipes', `Rags, wire, hair, a child's mitten. A spindle with no thread on it.\n\nIn the middle six dolls sit in a row, sewn from stolen things. Each has a name on a scrap of paper. They are the names of people who used to live at Tikhaya.${list ? `\n\nBeside them: ${list}.` : ''}${e === 'peace' ? '\n\nThere is thread on the spindle now. It is still turning.' : ''}`, [
    ...(!e && G.count('cloth') >= 3 ? [['Leave three pieces of cloth by the spindle', () => { G.takeItem('cloth', 3); const f = beast('kik'); if (f) gone(f); take(); G.give('toy', 1); settle('kik', 'peace', null, 'I left cloth in the nest in Service Duct 4-B. Behind me something started to spin.'); G.toast('Behind you, something starts to spin.'); }]] : []),
    ...(list ? [['Take your things back', () => { take(); if (!e) { run.next = 6; l.stole.n = 0; G.toast('Somebody hisses in the dark.'); } }]] : []), [!e && G.count('cloth') < 3 ? 'Leave it (she would want cloth, three pieces)' : 'Leave it', null]]);
}

// ---------- Rusalka ----------
function swim(f, a, v, dt) { for (const o of [0, 0.7, -0.7, 1.4, -1.4]) { const x = f.x + Math.cos(a + o) * v * dt, y = f.y + Math.sin(a + o) * v * dt; if (matAt(x, y) === M.WATER && matAt(x + 9, y) === M.WATER && matAt(x - 9, y) === M.WATER) { f.x = x; f.y = y; return true; } } return false; }
function rus(f, dt, d) {
  const s = S(), p = G.p; f.fr += dt * 3; if (Math.abs(p.x - f.x) > 4) f.face = p.x > f.x ? 1 : -1; f.atk = Math.max(0, (f.atk || 0) - dt); f.pose = f.st === 'rise' ? 'rise' : f.atk > 0 ? 'attack' : 'walk'; if (f.st === 'hunt') f.st = 'quiet';
  if (!f.mad) {
    if (f.st === 'quiet') { f.hidden = 1; if (d < 250 && f.t <= 0) { f.st = 'rise'; f.t = 0.7; f.hidden = 0; sfx.splash(); } return; }
    if (f.st === 'rise') { if (f.t <= 0) { f.st = 'sing'; f.t = 9; meet('rus', G.count('wormwood') ? 'Somebody is singing. The wormwood in your pocket smells very strongly.' : 'Somebody is singing. Your feet have started to walk.'); } return; }
    run.s = (run.s || 0) - dt; if (run.s <= 0) { run.s = 2.3; sfx.song(clamp(1 - d / 330, 0.2, 1)); } if (Math.random() < dt * 3.4) notes(f.x + range(-16, 16), f.y - 34, '#a4e6c4');
    if (!G.count('wormwood') && !p.ride && d < 250 && d > 20) { const a = Math.atan2(f.y - p.y, f.x - p.x), v = 20 + 44 * (1 - d / 250); move(p, Math.cos(a) * v * dt, Math.sin(a) * v * dt); }
    if (d < 34) { asks(f); return; } if (f.t <= 0) { f.st = 'quiet'; f.t = range(4, 7); f.hidden = 1; sfx.splash(); } return;
  }
  f.seen = 1; if (f.st === 'quiet') { f.hidden = 1; swim(f, Math.atan2(p.y - f.y, p.x - f.x), d > 30 ? f.v : 0, dt); if (Math.random() < dt * 7) burst(f.x + range(-9, 9), f.y, 1, 2, WATER, 30); if (d > 330 && f.t < -14) { f.mad = 0; f.third = 3; f.hp = f.max; f.seen = 0; f.t = 3; return; } if (f.t <= 0 && d < 200) { f.st = 'rise'; f.t = 0.5; f.hidden = 0; sfx.splash(); burst(f.x, f.y, 2, 18, WATER, 80); } }
  else if (f.st === 'rise') { if (f.t <= 0) { f.st = 'up'; f.t = 2.6; f.cd = 0.35; } }
  else { if (f.cd <= 0) { f.cd = f.hp < f.max / 2 ? 0.8 : 1.1; f.atk = 0.4; if (d < 42) { sfx.scream(); G.shake = 3; hurt(f.dmg * range(0.85, 1.15), Math.atan2(p.y - f.y, p.x - f.x), 210, 'She held your hand all the way down.'); } else { const n = f.hp < f.max / 2 ? 5 : 3, a = Math.atan2(p.y - f.y, p.x - f.x), tt = clamp(d / 135, 0.5, 1.5); for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * 0.26; G.globs.push({ x: f.x, y: f.y, z: 24, vx: Math.cos(b) * 135, vy: Math.sin(b) * 135, vz: 90 * tt - 24 / tt, t: tt, wet: 1, dmg: 12, why: 'She held your hand all the way down.' }); } sfx.splash(); } } if (f.t <= 0) { f.st = 'quiet'; f.t = range(1.2, 2.2); f.hidden = 1; sfx.splash(); burst(f.x, f.y, 2, 16, WATER, 70); } }
}
function dives(f, sec) { f.st = 'quiet'; f.hidden = 1; f.t = sec; sfx.splash(); burst(f.x, f.y, 2, 16, WATER, 70); }
function asks(f) {
  const s = S(), l = L(), p = G.p, away = () => { const a = Math.atan2(p.y - f.y, p.x - f.x); p.kx += Math.cos(a) * 260; p.ky += Math.sin(a) * 260; dives(f, 9); };
  const drown = t => { s.hp = Math.max(5, s.hp - 35); s.en = Math.max(8, s.en - 30); G.hurt = 1; sfx.hurt(); G.fade = 1; G.fadeTo = 0; p.x = 24 * T; p.y = 22.6 * T; p.kx = p.ky = 0; dives(f, 22); G.toast(t); };
  G.ui.ask('She holds out a comb', '"There you are," she says, as if you were late.\n\nHer hair is wet and very long. She looks at your hands, and then at your mouth.\n\n"Wormwood," she asks, "or parsley?"', [
    ...(l.name ? [['Say her name: Ksenia', () => { const sold = !!s.rep.sold, end = t => () => { G.foes.splice(G.foes.indexOf(f), 1); burst(f.x, f.y, 4, 26, ['#a4e6c4', '#e2e4d4'], 60); sfx.chime(); settle('rus', 'peace', { blue: 20 }, t); G.give('comb', 1); }; G.ui.ask('Ksenia', '"Say it again."\n\nYou say it again. She puts the comb in her hair and leaves it there.\n\n"Is he still awake?"', [[sold ? 'He sold the bell. But he is awake' : 'He rings the bell every night at ten', end(sold ? 'I told the girl at km 11 her name. She asked about the bell. I told the truth, and she went anyway.' : 'I told the girl at km 11 her name, and that her father still rings for her. She laughed, and then there was only water.')], ['He sleeps now. You can sleep too', end('I told the girl at km 11 her name, and that everybody is asleep. It was a lie. It was kind enough.')]]); }]] : []),
    ['"Wormwood."', () => { if (ST.remove(s, 'wormwood', 1)) { l.hush = s.day; G.foes.splice(G.foes.indexOf(f), 1); burst(f.x, f.y, 4, 20, WATER, 80); sfx.scream(); G.xp(15); G.toast('"Oh, get lost!" she shouts, and the water closes. She will not sing again today.', 'wormwood'); } else drown('"Show me," she says. You have none. She laughs, and it is dark and cold for a long time.'); }],
    ['"Parsley."', () => drown('"Then you are mine, darling." You wake on the gravel with your boots full of water.')],
    ['Say nothing and step back', away]]);
}

// ---------- Leshy ----------
export function rage(why) { const f = beast('lesh'); if (!f || f.st === 'mad' || L().end.lesh) return; meet('lesh'); f.st = 'mad'; f.seen = 1; f.cd = 1.4; f.wood = 0; if (dist(f.x, f.y, G.p.x, G.p.y) > 150) rise(f); sfx.creakwood(); G.shake = 6; G.toast(why); }
function rise(f) { // he goes into the ground and comes up somewhere else
  burst(f.x, f.y, 4, 22, LEAF, 80); const p = G.p, a0 = p.aim + Math.PI; for (let k = 0; k < 24; k++) { const a = a0 + range(-1.1, 1.1) * (1 + k / 8), r = range(70, 118), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (free(x, y, 6) && sees(p.x, p.y - 3, x, y - 3)) { f.x = x; f.y = y; break; } } burst(f.x, f.y, 4, 22, LEAF, 80); f.cd = Math.max(f.cd, 0.9); f.wood = 0; sfx.creakwood();
}
function lesh(f, dt, d, go) {
  const p = G.p, light = lit(f, 165, 0.46); if (f.st !== 'mad') { f.pose = f.st === 'calm' ? 'walk' : light || d > 190 ? 'still' : 'walk'; f.fr = 0; f.face = p.x > f.x ? 1 : -1; return; }
  if (f.wind > 0) { f.wind -= dt; f.pose = 'attack'; if (f.wind <= 0) { f.rec = 0.6; sfx.swing(); G.shake = Math.max(G.shake, 3); if (d < 40) hurt(f.dmg * range(0.85, 1.15), Math.atan2(p.y - f.y, p.x - f.x), 230, 'In spring somebody will find your basket.'); } return; } if (f.rec > 0) { f.rec -= dt; f.pose = 'attack'; return; }
  f.inlight = light; if (light) { f.pose = 'still'; f.wood = (f.wood || 0) + dt; if (f.wood > 3) rise(f); return; } f.pose = 'walk'; f.wood = Math.max(0, (f.wood || 0) - dt * 0.5);
  if (d < 34 && f.cd <= 0) { f.wind = 0.45; f.cd = 1.5; sfx.creakwood(); return; } f.far = d > 210 ? (f.far || 0) + dt : 0; if (f.far > 2.5) { f.far = 0; rise(f); return; } go(chaseDir(f, p.x, p.y), f.v * (f.hp < f.max / 2 ? 1.25 : 1));
  if (f.hp < f.max * 0.5 && !f.called) { f.called = 1; for (let i = 0; i < 2; i++) spawnFoe('moth', p.x + range(-90, 90), p.y + range(-60, 60), { sum: 1 }); G.toast('Moths fall out of the caps above you.'); }
}
export function picked(q) {
  if (!inWood() || L().end.lesh) return; const l = L(), s = S(); if (l.picks.day !== s.day) l.picks = { day: s.day, n: 0 }; const n = ++l.picks.n; meet('lesh'); if (n < 4) { G.toast(['A branch cracks, far away. "One."', '"Two."', '"Three." It is very quiet now.'][n - 1]); sfx.tok(); } else rage('"Four," says somebody behind you.');
}
function gift() {
  const l = L(), e = l.end.lesh; if (e === 'dead') { G.ui.ask('A stump', 'The bread has gone hard. Nobody has touched it.', [['Step back', null]]); return; } if (e) { G.ui.ask('A stump', 'Somebody has swept it clean. In the middle lies a single mushroom, with the best side towards you.', [['Step back', null]]); return; }
  const angry = beast('lesh')?.st === 'mad', has = G.count('loaf') > 0;
  G.ui.ask('A stump', 'Old crumbs. A saucer of salt, grey with age. Somebody used to come here, and then they stopped.', [...(has ? [['Leave bread and salt', () => { G.takeItem('loaf', 1); G.ui.ask('Do not move', 'You put it down. Behind you somebody is breathing, very slowly, a long way above your head.\n\nIt smells of soil.', [['Walk away without turning round', () => { const f = beast('lesh'); if (f) { f.st = 'calm'; f.seen = 0; f.hp = f.max; f.x = 32 * T; f.y = 7.9 * T; } for (const o of [...G.foes]) if (o.sum) G.foes.splice(G.foes.indexOf(o), 1); G.give('s_glow', 6); G.give('s_worm', 4); settle('lesh', 'peace', { amber: 4 }, 'I left bread and salt in the Low Wood and did not turn round. When I dared to look, there was a path.'); }], ['Turn round', () => rage('You turned round. You should not have turned round.')]]); }]] : []), [has ? 'Step back' : angry ? 'Back away' : 'Step back (bread and salt would be right)', null]]);
}
function sit() {
  const l = L(), on = l.coat === S().day; G.ui.ask('A fallen log', on ? 'Your coat is inside out and your boots are on the wrong feet. It is hard to feel dignified, but nobody whistles at you.' : 'Good to sit on. Somebody has cut words into the wood: HE KNOWS YOU BY YOUR COAT.', [...(on || l.end.lesh ? [] : [['Turn your coat inside out and swap your boots', () => { l.coat = S().day; meet('lesh'); sfx.build(); G.toast('Nobody would know you now. The whistling stops, a little confused.'); }]]), ['Get up', null]]);
}

// ---------- the Wolf ----------
const LAND = [27 * T, 60.5 * T];
function wolf(f, dt, d, go) {
  const s = S(), p = G.p, here = p.x > LAND[0] && p.x < LAND[1]; if (f.st === 'hunt') f.st = f.last && f.last !== 'far' ? f.last : 'stalk'; f.last = f.st;
  if (f.st === 'far') { f.hidden = 1; f.seen = 0; if (!here) { f.t = Math.max(f.t, 1.5); return; } if (f.t > 0) return; for (let k = 0; k < 20; k++) { const a = p.aim + Math.PI + range(-1, 1), r = range(110, 160), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.6; if (free(x, y, 6) && x > LAND[0] && x < LAND[1]) { f.x = x; f.y = y; f.hidden = 0; f.seen = 1; f.st = 'stalk'; f.cd = 3.2; f.un = 0; sfx.howl(); meet('wolf', 'Something howls. Then it stops, because it has heard you.'); break; } } if (f.hidden) f.t = 1; return; }
  if (!here && d > 60) { f.st = 'far'; f.hidden = 1; f.t = 2; return; } f.hidden = 0; const to = Math.atan2(p.y - f.y, p.x - f.x), watched = Math.abs(angDiff(to + Math.PI, p.aim)) < 0.8;
  if (f.st === 'wind') { f.pose = 'low'; f.face = p.x > f.x ? 1 : -1; if (f.t <= 0) { f.st = 'charge'; f.t = 1.15; f.a = to; } return; }
  if (f.st === 'charge') { f.pose = 'run'; f.a += clamp(angDiff(d < 60 ? to : chaseDir(f, p.x, p.y), f.a), -2.6 * dt, 2.6 * dt); const ok = go(f.a, 212); if (d < 18) { if (!p.ride) hurt(f.dmg * range(0.85, 1.15), to, 170, 'You turned your back.'); sfx.swing(); f.st = 'flee'; f.t = 1.2; return; } if (d > 46 && watched && lit(f, 170, 0.5) && Math.random() < dt * 3.2) { skid(f); return; } if (f.t <= 0 || !ok) { f.st = 'flee'; f.t = 0.5; } return; }
  if (f.st === 'skid') { f.pose = 'low'; if (f.t <= 0) { f.st = 'flee'; f.t = 0.8; } return; } if (f.st === 'flee') { f.pose = 'run'; if (!go(to + Math.PI + (f.o || 1) * 0.5, 130)) f.o = -(f.o || 1); if (f.t <= 0 || d > 140) { f.st = 'stalk'; f.cd = range(3.6, 6); f.un = 0; } return; }
  f.pose = 'walk'; const a = to + Math.PI + 0.5 * f.o, r = 104, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.62; if (!go(Math.atan2(y - f.y, x - f.x), f.v)) f.o = -f.o; f.un = watched ? 0 : f.un + dt; const weak = p.reload > 0 || s.hp < 35;
  if (d < 190 && (f.un > (weak ? 0.35 : 0.9) || (weak && f.cd < 2.4) || f.cd <= 0) && sees(f.x, f.y - 3, p.x, p.y - 3)) { f.st = 'wind'; f.t = f.un > 0 ? 0.36 : 0.55; sfx.growl(); }
}
function skid(f) { f.st = 'skid'; f.t = 0.55; burst(f.x, f.y, 1, 9, ['#707c84', '#525e6b'], 60); }
function knife() {
  const l = L(), rod = G.npcs.find(n => n.id === 'radimir'); if (rod) { G.ui.talk('radimir'); return; }
  G.ui.ask('A knife in a stump', 'A kitchen knife with a red handle, driven in to the hilt. The wood around it is warm.\n\nSomewhere in the tunnel it goes quiet.', [['Pull out the knife', () => { l.stuck = 1; const q = G.props.find(q => q.id === 'wolfknife'); if (q) { const { x, y } = q; removeProp(q); addProp({ p: 'oldstump', id: 'oldstump', x, y }); } sfx.howl(); G.shake = 5; note('I pulled a knife out of a stump at km 14, at night. Something howled, and it did not sound like a wolf. It sounded like somebody who understood.'); G.toast('It howls for a long time. There is nothing to go back to now.'); }], ['Leave it alone', null]]);
}
PEOPLE.radimir = { ...FOLK.radimir, talk: () => {
  const s = S(), l = L(); if (l.end.wolf === 'peace') return say(pick(['She counts me every evening. One brother. She writes it down.', 'I still wake up at six. Then I sit on the edge of the bed until it has passed.', 'The Colonel has seen me. She looked at the scarf, and then she looked at something else.'])); meet('wolf');
  const o = []; if (G.count('tinwhistle')) o.push(['Zhanna sends you this', () => ({ t: 'He takes the tin whistle. He does not blow it. He holds it as you hold something that can break.\n\n"She has struck me off the list?"\n\nThe first night, you say.\n\nHe looks at the knife. "I cannot do it myself. I have tried. It has to be somebody who is not afraid of me."', o: [['Pull out the knife', () => { G.takeItem('tinwhistle', 1); const q = G.props.find(q => q.id === 'wolfknife'); if (q) { const { x, y } = q; removeProp(q); addProp({ p: 'oldstump', id: 'oldstump', x, y }); } G.npcs = G.npcs.filter(n => n.id !== 'radimir'); sfx.clang(); G.ui.close(); settle('wolf', 'peace', { rust: 24 }, 'I pulled a knife out of a stump at km 14, by day. Radimir put on his boots and walked home to his sister.'); G.give('kosar', 1); G.toast('He leaves his blade with you. He says that he has had enough of knives.'); return null; }]] })]);
  else if (!l.rod) o.push(['Who are you?', () => { l.rod = 1; return say('"Radimir. I made cartridges, before. My sister still counts them."\n\n"The Colonel, not this one, the one before, wanted us to shoot at people with sacks. I walked. They had dogs then. An old woman told me how to get away from dogs. A knife in a stump, and three jumps."\n\nHe laughs a little. "Nobody looks for a wolf."', ['Pull the knife out, then', () => say('"And then? Then I am only Radimir, and Radimir is on a list. As long as she counts me I am a deserter."\n\nHe looks at the clock he does not have. "Be gone by six."')]); }]);
  else o.push(['Your sister still counts cartridges', () => say('"Zhanna. At the hatch. Do not tell her about this."\n\nHe thinks.\n\n"Tell her that I am well. Tell her that I eat."')]);
  return say(l.rod ? `"You came back." He looks behind you. "What time is it?" It is ${Math.floor(s.min / 60)}. "Be gone by six."` : '"Do not come closer. What time is it?"\n\nThere is a stump with a knife in it, and he sits between you and the knife.\n\n"By day it is only me here. After six it is somebody else."', ...o);
} };

// ---------- what the rest of the game asks ----------
export function think(f, dt, d, go) { ({ kik, rus, lesh, wolf })[f.kind](f, dt, d, go); }
function slips(f, dmg) { const k = Math.ceil(((f.hp - dmg) / f.max) * 3); if (k < (f.third ?? 3) && k > 0) { f.third = k; return true; } return false; } // at two thirds and at one third they get away from you
export function struck(f, dmg, gold) { // what a blow does to somebody like this
  if (f.st === 'calm') { G.toast('He looks at you until you lower it.'); return 0; } if (f.kind === 'lesh') { if (f.st !== 'mad') { rage('You should not have done that.'); return dmg; } if (lit(f, 165, 0.46)) { sfx.tok(); if (!run.told) { run.told = 1; G.toast('It hits wood. In the light he is only a tree.'); } return dmg * 0.08; } if (slips(f, dmg)) { f.wind = 0; rise(f); } return dmg; }
  if (f.kind === 'rus' && f.mad && slips(f, dmg)) { dives(f, range(1.6, 2.4)); return dmg; } if (f.kind === 'rus' && !f.mad) { f.mad = 1; f.seen = 1; sfx.scream(); f.t = Math.min(f.t, 0.6); meet('rus'); } if (f.kind === 'wolf') { if (gold) dmg *= 1.8; if (slips(f, dmg)) { f.st = f.last = 'far'; f.hidden = 1; f.t = range(2.5, 4.5); burst(f.x, f.y, 6, 12, ['#4a4648', '#322f32'], 80); sfx.growl(); if (f.third === 2) G.toast('It is gone. It is not far away.'); return dmg; } if (f.st === 'charge' && Math.random() < 0.4) skid(f); } if (f.kind === 'kik' && f.got) { drop(f.got.id, f.got.n, f.x, f.y); f.got = null; G.toast('She drops it, and is very hurt that you noticed.'); } return dmg;
}
export function died(f) {
  const l = L(); if (f.kind === 'kik') settle('kik', 'dead', null, 'I killed what lived in the pipes at Service Duct 4-B. It weighed nothing.'); if (f.kind === 'lesh') { settle('lesh', 'dead', { amber: 4 }, 'I put out my lamp and killed something in the Low Wood. The glow went out of the caps, one after another.'); for (const q of [...G.props]) if (['glows', 'puffs', 'worms'].includes(q.p)) removeProp(q); for (const o of [...G.foes]) if (o.kind === 'moth') G.foes.splice(G.foes.indexOf(o), 1); }
  if (f.kind === 'rus') { sfx.scream(); settle('rus', 'dead', { blue: 6 }, 'I shot the one who sang at km 11. She had a comb in her hand.'); } if (f.kind === 'wolf') settle('wolf', 'dead', { rust: l.rod ? -6 : 8 }, l.rod ? 'I killed the wolf at km 14. It wore a red scarf. I knew what his name was.' : 'I killed a wolf at km 14. It wore a red scarf.');
}
export const label = u => ({ gift: 'Look at the stump', sit: 'Sit on the log', nest: 'Look in the nest', knife: 'Look at the knife' })[u];
export function use(u) { const f = { gift, sit, nest, knife }[u]; if (f) f(); return !!f; }
export const fishMax = () => ({ peace: 18, dead: 7 })[L().end.rus] || 12;
export const calmWater = () => (L().end.rus === 'peace' ? 0.7 : L().end.rus ? 1.5 : 1);
export function saved() { const s = S(), l = L(); if (!s.flags.thread || l.saved === s.day) return false; l.saved = s.day; s.hp = 25; G.p.inv = 2; G.toast('The red thread snaps. You do not.', 'redthread'); sfx.chime(); return true; }
export function dawn(lines) {
  const l = L(), d = S().day; if (l.end.kik === 'peace' && d % 3 === 0) { const [id, n] = pick([['elec', 1], ['clock', 1], ['wire', 3], ['toy', 1], ['glass', 2], ['rev', 8], ['filter', 1], ['cloth', 2]]); HM.stow(id, n); lines.push(`Something lay beside your pillow, wrapped in thread: ${n > 1 ? n + ' × ' : ''}${ITEMS[id].n}. It is in the crate.`); }
  if (l.end.lesh === 'peace' && d % 4 === 1) { HM.stow('glowcap', 3); HM.stow('pale', 5); lines.push('A basket stood by the gate, woven from roots. Nobody saw who brought it. The mushrooms are in the crate.'); }
}
export function pages() { // the notebook: what you have heard, met and settled
  const l = L(), s = S(), end = { ...l.end, vod: s.flags.vod && 'dead', domo: s.h.wall.met && 'peace' }; return Object.keys(BEASTS).filter(k => l.told[k] || l.met[k] || end[k] || (k === 'vod' && s.flags.tikhaya)).map(k => ({ id: 'b_' + k, k, n: BEASTS[k].n, w: BEASTS[k].w, t: [BEASTS[k].said, ...(l.told[k] ? BEASTS[k].know.split('\n\n') : [])], end: end[k] && BEASTS[k].end[end[k]], how: end[k] }));
}

// ---------- Lukerya, and those who knew them ----------
SHOPS.lukerya = { n: "Lukerya's basket", f: 'amber', cut: 0.5, likes: { onion: 1.4, cloth: 1.3 }, sell: [['loaf', 1, 3], ['wormwood', 1, 4], ['cloth', 3, 2], ['tea', 1, 3], ['wtea', 1, 2]] };
QUESTS.lore = { n: 'What People Do Not Say Out Loud', d: 'Lukerya at the market knows four of them by name. Ask her what they are like, and then decide for yourself: a gun, or good manners. What you find out is written under Tasks.', steps: g => [...FOUR.map(k => [`${BEASTS[k].n}: ${BEASTS[k].w}`, g.S.lore.end[k] ? 1 : 0, 1]), ['Go back to Lukerya', 0, 1]], manual: 1, xp: 200 };
const ASK = { kik: 'The one in the pipes', lesh: 'The one in the wood', rus: 'The one who sings', wolf: 'The one who howls' };
PEOPLE.lukerya = { ...FOLK.lukerya, shop: 'lukerya', talk: g => {
  const s = S(), l = L(), f = s.flags, all = FOUR.every(k => l.end[k]); const left = FOUR.filter(k => !l.end[k]), topics = left.length ? [['Ask about one of them', () => ({ t: 'Which one? Say it quietly.', o: [...left.map(k => [ASK[k] + (l.told[k] ? ', again' : ''), () => { l.told[k] = 1; return { t: `${BEASTS[k].n}. ${BEASTS[k].w}.\n\n${BEASTS[k].know}`, o: [['Ask about something else', () => PEOPLE.lukerya.talk(g)], bye] }; }]), bye] })]] : [];
  if (!f.lukerya) { f.lukerya = 1; G.quest('lore'); return { ...say("Sit. Not there, somebody is sitting there.\n\nYou walk in the tunnels, so I will tell you what the others will not. There are four of them between here and the end of the line, and they had names long before there were rails. Learn the names. Something with a name can be talked to.\n\nAsk. It costs nothing. The bread costs.", ...topics, ['What is in the basket?', () => g.shop('lukerya')]), keep: 1 }; }
  if (all && s.q.lore === 1) return say('All four. And you are still walking about.\n\nGive me your hand. No, the other one.\n\nShe ties a red thread round your wrist, with three knots, and bites off the end.\n\nOnce a day, when it is your turn, it will be the thread\'s turn instead.', ['Thank her', () => { f.thread = 1; G.finish('lore'); G.toast('Red Thread: once a day it saves your life', 'redthread'); return null; }]);
  const fresh = FOUR.find(k => l.end[k] && !l.heard[k]); if (fresh) l.heard[fresh] = 1; return { ...say(fresh ? LUK.done[fresh][l.end[fresh]] : pick(LUK.idle), ...topics, ['What is in the basket?', () => g.shop('lukerya')]), keep: !!fresh };
} };
export const also = extend => {
  extend('lavr', () => { const l = L(), s = S(); if (REP.shut('blue')) return null; if (l.met.rus && !l.name && !l.end.rus) return [['Somebody is singing at km 11', () => { l.name = 1; note('Her name was Ksenia. Lavr rings the bell for her.'); return say('He goes on coiling the rope. It takes a while before you see that he is coiling the same loop.\n\n"Ksenia. She was nineteen. It was before the rope. It is why there is a rope."\n\n"I have never gone there. I ring at ten. I think that if she hears it, she knows that somebody is up."\n\n"If you are going that way again, say her name. I have not been able to."'); }]]; if (l.end.rus === 'peace' && !l.thanks) return [['It is quiet at km 11 now', () => { l.thanks = 1; REP.add('blue', 8); return say('"I know," says Lavr. "I stood there last night. First time."\n\nHe unties a loop from the rope, a small one, grey with age, and puts it in his pocket.\n\n"Thirty-one," he says. "It has always been thirty-one. I have been counting one too many."'); }]]; return null; });
  extend('zhanna', () => { const l = L(), s = S(); if (REP.shut('rust')) return null; if (l.rod && !l.whistle && !l.end.wolf) return [['I have met Radimir', () => { l.whistle = 1; G.give('tinwhistle', 1); return say('The pencil stops.\n\n"There is nobody with that name on the list," she says. "I struck it off myself the first night. Lost property. That is what I wrote. Nobody has asked."\n\nShe takes something out of the drawer where the money should be. A tin whistle.\n\n"He made it when he was nine. Give it to him. Say that nobody is counting him. Say it in the daytime."'); }]]; if (l.end.wolf === 'peace' && !l.thanks2) return [['How is your brother?', () => { l.thanks2 = 1; s.rounds += 14; sfx.coin(); G.toast('14 clean rounds', 'round'); return say('"He eats," says Zhanna. "He eats like a wolf."\n\nShe hears what she has said. She laughs so that she has to hold on to the hatch.\n\nThen she counts out fourteen rounds, and does not write them down.'); }]]; return null; });
};
export const wants = id => { const s = S(), l = L(); return (id === 'lukerya' && (!s.flags.lukerya || (s.q.lore === 1 && FOUR.every(k => l.end[k])))) || (id === 'lavr' && ((l.met.rus && !l.name && !l.end.rus) || (l.end.rus === 'peace' && !l.thanks))) || (id === 'zhanna' && ((l.rod && !l.whistle && !l.end.wolf) || (l.end.wolf === 'peace' && !l.thanks2))) || (id === 'radimir' && !l.end.wolf && G.count('tinwhistle') > 0); };
