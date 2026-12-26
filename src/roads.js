// The life between the stations: caravans you put money in, the stretch you guard, and whoever you meet on the way.
import { T, clamp, dist, hash2, irange, pick, range } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, SHOPS } from './data/people.js';
import { ROUTES, STAKES, LIMIT, NEWS, TALES, WALKERS, CREW, PORTER } from './data/roads.js';
import { FOLK, CORE } from './data/residents.js';
import { evAt, ROAD_W } from './maps.js';
import { G, addProp, removeProp, bark, burst, drop, free, noise, sees, spawnFoe, travel } from './game.js';
import { sfx } from './audio.js';
import { spray } from './gore.js';
import * as HM from './home.js';
import * as CAR from './car.js';
import * as REP from './repute.js';

const S = () => G.S, R = () => G.S.road, bye = ['Leave', null], many = HM.many, KEYS = Object.keys(ROUTES);
const goods = (l, k = 1) => l.map(([id, n]) => [id, Math.max(1, Math.round(n * k))]);

// ---------- the roads and what they cost ----------
export function news(k, day = S().day) { const i = KEYS.indexOf(k), h = hash2(day, i, 77); return h < 0.22 ? { a: 0.14, t: NEWS.bad[(h * 13) % 3 | 0] } : h > 0.78 ? { a: -0.08, t: NEWS.good[(h * 13) % 3 | 0] } : { a: 0, t: '' }; }
const riskOf = (k, esc) => clamp((ROUTES[k].risk + news(k).a + REP.risk(k)) * (esc ? 0.65 : 1), 0.04, 0.9), pct = r => Math.round(r * 100) + '%', limit = () => LIMIT[Math.min(LIMIT.length - 1, R().wins)];
const out = k => R().vans.find(v => v.id === k), candidates = () => HM.folk().filter(f => !FOLK[f.id].kid && !f.away);
export function board(far) { // Marfa's chalk board: choose a road
  const r = R(), s = S(); if (r.esc && !candidates().some(f => f.id === r.esc)) r.esc = null;
  const rows = KEYS.map(k => { const d = ROUTES[k], v = out(k), n = news(k), shut = r.wins < d.need; if (shut) return { icon: d.icon, n: d.n, s: `${d.via.join(', ')}. Marfa opens this road when ${many(d.need, 'caravan has', 'caravans have')} come home.`, b: 'Closed', off: 1 }; if (v) return { icon: d.icon, n: d.n, s: `On the road with ${v.stake} of your rounds. Back ${v.back - s.day < 2 ? 'tomorrow morning' : `in ${v.back - s.day} days`}.`, b: 'Away', off: 1 }; return { icon: d.icon, n: d.n, s: `${d.via.join(', ')}. ${many(d.days, 'day')}. Goes wrong ${pct(riskOf(k, r.esc))} of the time. ${n.t ? n.t + ' ' : ''}10 rounds become ${Math.round(d.pay * 10)}.`, b: 'Choose', f: () => stake(k, far) }; });
  const c = candidates(); if (c.length) rows.push({ face: r.esc || c[0].id, n: r.esc ? `${HM.first(r.esc)} goes with them` : 'Send a guard from home', s: r.esc ? 'The road is a third safer. Away from home until they are back, and not everybody comes back.' : 'Somebody you trust, with a gun. A third less risk on any road.', b: 'Change', f: () => { const l = [null, ...c.map(f => f.id)]; r.esc = l[(l.indexOf(r.esc) + 1) % l.length]; board(far); } });
  G.ui.list('The caravans', far ? 'Marfa shouts her prices over the static. You can pay in from here, but you cannot go along.' : 'You pay in, they walk, and if they come home your money comes home with friends.', rows, '', { map: { on: KEYS.filter(k => r.wins >= ROUTES[k].need) } });
}
function stake(k, far) {
  const d = ROUTES[k], s = S(), r = R(), late = s.min > 1200, risk = riskOf(k, r.esc), rows = STAKES.filter(n => n <= limit()).map(n => ({ icon: 'round', n: `${n} clean rounds`, s: `${Math.round(n * d.pay)} back if all goes well`, b: 'Wait at home', b2: far || late ? '' : 'Go along', off: s.rounds < n, f: () => send(k, n), f2: () => send(k, n, 1) }));
  rows.push({ icon: 'cart', n: 'Another road', s: '', b: 'Back', f: () => board(far) });
  G.ui.list(d.n, `${d.d}\n\nIt goes wrong ${pct(risk)} of the time. If you go along you walk the worst stretch with them as a guard, and then it is only ${pct(risk * 0.22)}.${late && !far ? ' It is too late to go along today. Come before eight in the evening.' : ''}`, rows, r.wins < 3 ? `You have ${s.rounds} rounds. Marfa takes at most ${limit()} from you, and more when a caravan has come home.` : `You have ${s.rounds} rounds.`, { map: { on: [k], hot: k } });
}
export function send(k, n, you) {
  const s = S(), r = R(), d = ROUTES[k], v = { id: k, stake: n, start: s.day, back: s.day + d.days, risk: riskOf(k, r.esc), esc: r.esc, cargo: 1, you: you ? 1 : 0 }; if (s.rounds < n || out(k)) return; s.rounds -= n; r.vans.push(v); r.sent++; sfx.coin(); if (v.esc) { const f = HM.who(v.esc); f.away = v.back; G.npcs = G.npcs.filter(o => o.id !== v.esc); } r.esc = null; G.quest('oboz'); G.ui.close();
  if (you) { G.quest('escort'); setOut(v); } else { sfx.gate(); G.toast(`${d.n}: they leave within the hour. Back in ${many(d.days, 'day')}.`, 'cart'); }
}

// ---------- the morning: who is back? ----------
export function dawn(lines) {
  const s = S(), r = R(); if (s.trek) abandon(); for (const v of [...r.vans]) {
    const d = ROUTES[v.id]; if (s.day < v.back) { if (s.h.mast && s.day === v.start + Math.ceil(d.days / 2) && d.days > 2) lines.push(`Through the static: the caravan on the ${d.n.replace('The ', '')} has passed ${d.via[(d.via.length - 1) >> 1]}.`); continue; }
    r.vans.splice(r.vans.indexOf(v), 1); let how = Math.random() >= v.risk ? 'ok' : Math.random() < 0.6 ? 'half' : 'lost'; if (how === 'lost' && r.sent < 2) how = 'half'; const k = (how === 'ok' ? 1 : how === 'half' ? 0.5 : 0) * v.cargo * (HM.workers('trade').length ? 1.1 : 1), pay = Math.round(v.stake * d.pay * k), who = v.esc && HM.who(v.esc); if (who) who.away = 0; let t = `${d.n}: the caravan ${pick(TALES[how])}`;
    if (how === 'lost') { r.lost++; t += ` Your ${v.stake} rounds are gone.`; HM.stow('wood', 3); } else { const g = goods(d.goods, how === 'ok' ? 1 : 0.5); for (const [id, n] of g) HM.stow(id, n); s.rounds += pay; r.wins++; G.xp(12 + d.days * 6); t += ` ${pay} clean rounds for your ${v.stake}, and in the crate: ${g.map(([id, n]) => `${n} ${ITEMS[id].n}`).join(', ')}.`; HM.mood(1); }
    REP.van(v.id, how); lines.push(t); if (how === 'ok' && d.gift && !r.gifts[v.id]) { r.gifts[v.id] = 1; HM.stow(d.gift, 1); lines.push(`Marfa has sent something extra with them: ${ITEMS[d.gift].n}.`); }
    if (who) { if (how === 'lost' && Math.random() < 0.4) { HM.bury(v.esc, `${d.n}, day ${s.day}.`); lines.push(`${FOLK[v.esc].n} was with them. The name is on the wall.`); HM.mood(-8); } else lines.push(`${HM.first(v.esc)} is home again${how === 'ok' ? '' : ', on foot, and sleeps until noon'}.`); }
    if (how !== 'lost' && s.q.oboz === 1) G.finish('oboz');
  }
  if (s.post && FOLK[s.post.to] && !HM.who(s.post.to)) { s.post = null; G.takeItem('letter', 1); lines.push('There is nobody left to give the old letter to. You put it by the wall of names.'); }
  if (r.boot && r.boot <= s.day) { r.boot = 0; s.rounds += 5; lines.push('A single boot stood outside the gate this morning. There were 5 clean rounds in it.'); }
  if (s.flags.market && !s.q.wheels && !s.car.ok) { lines.push('Matvei has pulled the tarpaulin off the old handcar by the south track, and stands looking at it.'); G.quest('wheels'); }
}

// ---------- the stretch you walk with them ----------
const TRIG = { rats: 2, toll: 7, moths: 6, blind: 9, gas: 11, rubble: 6, stranger: 5 };
function setOut(v) {
  const s = S(), d = ROUTES[v.id], seed = irange(1, 9999), ev = d.ev.map((e, i) => [hash2(i, seed, 3), e]).sort((a, b) => a[0] - b[0]).map(q => q[1]).slice(0, d.n0); if (d.risk > 0.2 && !ev.some(e => e === 'toll' || e === 'rats' || e === 'blind')) ev[1] = 'rats';
  s.trek = { route: v.id, seed, ev, x: 8 * T, hp: 100, done: [], rider: 0, down: {} }; delete s.maps.road; travel('road', 'west');
}
const mate = (id, dx, dy, o = {}) => ({ id, own: 1, dx, dy, x: 0, y: 0, hp: 70, max: 70, face: 2, fr: 0, t: 9, cd: 1, aim: 0, ...o });
export function arrive(id) { // every time a map is entered
  const s = S(); G.carts = []; G.walk = []; G.trek = null; if (id === 'road' && s.trek) build(); if (id === 'line4') walkers(); if (id === 'home') { const v = out('zav'); if (v && s.day === v.start + 1) { addProp({ p: 'cart', x: 38.6 * T, y: 32.9 * T, id: 'vancart' }); for (const [w, x, y] of [['ustinya', 41, 29.4], ['porter1', 36.4, 32], ['porter2', 42.8, 29.3]]) G.npcs.push({ id: w, x: x * T, y: y * T, ax: x * T, ay: y * T, face: 0, dir: 0, fr: 0, t: 1, roam: 0 }); } }
}
function build() {
  const t = S().trek, v = out(t.route), c = { x: t.x, y: 0, hp: t.hp, r: 0, v: 0, dir: 1, main: 1 }; c.y = 14.4 * T + 9; G.carts.push(c); const m = [mate('ustinya', 50, 2), mate('porter1', 31, -4), mate('porter2', -32, 1)]; if (v?.esc) m.push(mate(v.esc, -46, -9, { guard: 1, hp: 100, max: 100 })); if (t.rider) m.push(mate('stranger', -48, 10, { hp: 40, max: 40 }));
  for (const n of m) { n.x = c.x + n.dx; n.y = c.y + n.dy; if (t.down[n.id]) n.hp = 0, (n.carried = 1); G.npcs.push(n); } G.trek = { cart: c, m, boss: 'The load', max: 100, get hp() { return c.hp; }, rest: 1.5, on: {}, say: 4 }; if (G.p.x < c.x - 120) { G.p.x = c.x - 60; G.p.y = c.y + 20; }
  t.ev.forEach((e, i) => { if (e === 'stranger' && !t.done[i]) G.npcs.push({ id: 'stranger', x: (evAt(i) + 1) * T, y: 12.9 * T, ax: 0, ay: 0, face: 0, dir: 0, fr: 0, t: 9, roam: 0, ev: i }); }); G.toast('Stay close to the cart. They only walk when you do.');
}
const up = n => n.hp > 0 && !n.carried, boss = () => G.trek.m.find(up);
export function hit(n, dmg) { if (n.hp <= 0) return; n.hp -= dmg; n.hit = 0.12; spray(n.x, n.y, 10, Math.round(6 + dmg), range(0, 6.28)); sfx.hit(); if (n.hp <= 0) { bark(n, 'I am hit!', 3); if (G.count('bandage')) G.toast(`${PEOPLE[n.id].n} is down. A bandage would help.`, 'bandage'); } }
export function heal(n) { if (!G.takeItem('bandage', 1)) return; n.hp = Math.round(n.max * 0.6); n.carried = 0; delete S().trek?.down[n.id]; sfx.pop(); bark(n, pick(['Thank you. Boots still on?', 'I can stand. I can stand.', 'Do not tell my mother.']), 3); G.xp(8); }
export function soak(b) { // the cart takes the bullet
  for (const c of G.carts) if (Math.abs(b.x - c.x) < 22 && b.y > c.y - 27 && b.y < c.y + 1 && !(b.seen ||= []).includes(c)) { b.seen.push(c); if (Math.random() < 0.65) { if (c.main) c.hp = Math.max(0, c.hp - b.dmg * 0.55); burst(b.x, b.y, 9, 4, ['#4a6a48', '#a07d5e'], 40); return true; } } return false;
}
function start(e, i) {
  const t = S().trek, k = G.trek, c = k.cart, x = evAt(i), b = boss(), risk = ROUTES[t.route].risk; t.done[i] = 1;
  if (e === 'rats') { const n = 4 + (risk > 0.3 ? 2 : 0) + (risk > 0.45 ? 1 : 0); for (let j = 0; j < n; j++) rush('rat', j & 1 ? x + 1 : x - 2, j & 1 ? 8 : 20.8); bark(b, 'Rats! Lamps on them!', 3); sfx.rat(); }
  if (e === 'moths') { for (let j = 0; j < 4; j++) spawnFoe('moth', (x + 1 + range(-4, 4)) * T, (9 + j * 2) * T, { sum: 1 }); bark(b, 'Moths. Put your lamp out!', 4); }
  if (e === 'blind') bark(b, 'Sleepers. On your toes, all of you.', 4);
  if (e === 'gas') { for (const n of k.m) n.mask = 1; k.gas = (x + 9) * T; bark(b, 'Masks. Now.', 3.5); const s = S(); if (s.mask && !s.maskOn) G.toast('Pull your mask on', 'gasmask'); else if (!s.mask) G.toast('No mask? Then run through, and breathe later.'); }
  if (e === 'rubble') { k.clear = 15; bark(b, 'Blocked. Who has a pick?', 3.5); }
  if (e === 'stranger') { k.str = { i, t: 18 }; bark(b, 'Somebody on the rails. You talk to him.', 4); }
  if (e === 'toll') { const n = 3 + (risk > 0.4 ? 1 : 0); for (let j = 0; j < n; j++) { const f = spawnFoe('bandit', (x + 5 + (j & 1) * 2.4) * T, (11.8 + j * 1.9) * T, { sum: 1 }); f.peace = 1; f.dir = 3; f.aim = Math.PI; f.toll = 1; } k.toll = { i, n, sum: 3 + Math.round((out(t.route)?.stake || 5) * 0.2), t: 0.6 }; bark(b, 'Easy now. Let me hear what they want.', 3); }
}
function toll() {
  const k = G.trek, q = k.toll, s = S(), pay = () => { q.done = 1; for (const o of G.props.filter(o => o.id === 'bar' + q.i)) { removeProp(o); burst(o.x, o.y, 8, 10, ['#7a5b45', '#a07d5e']); } sfx.clang(); G.toast('They lift the beams aside. One of them takes his hat off.'); };
  G.ui.ask('Toll road', `${['', '', '', 'Three', 'Four', 'Five'][q.n] || q.n} men behind sandbags. One of them has a ledger and a very sharp pencil.\n\n"${many(q.sum, 'clean round')}. Then nobody has to get up."`, [...(s.rounds >= q.sum ? [[`Pay ${many(q.sum, 'round')}`, () => { s.rounds -= q.sum; sfx.coin(); pay(); }]] : []), ...(G.count('tushonka') >= 2 ? [['Offer two tins of tushonka', () => { G.takeItem('tushonka', 2); G.xp(10); pay(); }]] : []), ['We do not pay', () => { q.done = 1; angry(); }]]);
}
function rush(kind, x, y) { // somebody with a plan, standing on real ground
  let px = x * T, py = y * T; for (let i = 0; i < 30 && !free(px, py, 7); i++) { px = (x + range(-3, 3)) * T; py = (y + range(-2, 2)) * T; } if (!free(px, py, 7)) py = 14.4 * T; const f = spawnFoe(kind, px, py, { sum: 1 }), c = G.trek.cart; f.st = 'hunt'; f.t = 9; f.tx = c.x; f.ty = c.y; return f;
}
const WAVE = { dry: [['rat', 3]], amber: [['bandit', 2]], blue: [['rat', 4], ['blind', 1]], rust: [['bandit', 3]], green: [['blind', 2], ['moth', 2]] };
function wave(i) { // between the bad places there may be another one
  const t = S().trek, k = G.trek, c = k.cart, d = ROUTES[t.route], back = hash2(t.seed, i, 11) < 0.5 ? -1 : 1; k.on['w' + i] = 1; (t.wave ||= [])[i] = 1; if (hash2(t.seed, i, 9) > d.risk * 1.25) return; for (const [kind, n] of WAVE[d.th]) for (let j = 0; j < n; j++) rush(kind, clamp(c.x / T + back * (13.5 + j * 1.2), 3, ROAD_W - 3), 11.6 + ((j * 2.3) % 6)); bark(boss(), back < 0 ? 'Behind us!' : 'Something in front!', 3);
}
const angry = () => { for (const f of G.foes) if (f.peace) { f.peace = 0; f.st = 'hunt'; f.t = 8; f.tx = G.p.x; f.ty = G.p.y; f.cd = range(0.5, 1.4); } }; export { angry };
function stranger(n) { // is he what he says he is? his clothes know
  const t = S().trek, k = G.trek, h = hash2(t.seed, n.ev, 5), bad = h < 0.42, over = () => { if (k) k.str = null; n.said = 1; }; if (n.said || !k) return { t: 'He nods at you, and pulls the hood down over his eyes.', o: [bye] };
  const look = bad ? pick(['He has been sitting here for two days, he says. His boots are clean.', 'He is freezing, he says. His coat is dry, and it smells of somebody else\'s soup.', 'He is alone, he says, twice, and louder the second time.']) : pick(['His boots are worn through, and he has tied string around them.', 'There is a lamp in his lap. It went out a long time ago, but he is still holding it up.', 'He has drawn a line on the wall for every caravan that did not stop. There are three.']);
  return { t: `"Take me with you. I do not eat much."\n\n${look}`, o: [['Walk with us', () => { over(); if (bad) { G.ui.close(); sfx.no(); bark(n, 'NOW!', 2); G.npcs = G.npcs.filter(o => o !== n); for (let j = 0; j < 3; j++) { rush('bandit', n.x / T + (j - 1) * 3, j & 1 ? 8 : 20.6); } return null; } t.rider = 1; Object.assign(n, mate('stranger', -48, 10, { hp: 40, max: 40, x: n.x, y: n.y })); k.m.push(n); return { t: '"Thank you. I can push. I can sing, too, but people have asked me not to."', o: [bye] }; }], ['Look at his boots for a while', () => { if (!bad) return { t: 'He looks at them too. Then he moves over, to make room for you.', o: [['Walk with us', () => { over(); t.rider = 1; Object.assign(n, mate('stranger', -48, 10, { hp: 40, max: 40, x: n.x, y: n.y })); k.m.push(n); return null; }], ['Walk on', () => { over(); return null; }]] }; over(); G.npcs = G.npcs.filter(o => o !== n); drop('rev', 8, n.x, n.y); drop('caps', 14, n.x, n.y); G.xp(20); return { t: 'He looks at them too. Then he looks past you, into the dark, and shakes his head very slightly at somebody.\n\nHe gets up and leaves. He forgets his bag.', o: [bye] }; }], ['Walk on', () => { over(); return { t: '"No. No, of course not," he says. He does not sound surprised.', o: [bye] }; }]] };
}
export function tick(dt) { if (G.trek) trek(dt); else if (G.map.id === 'line4') walk(dt); }
function trek(dt) {
  const s = S(), t = s.trek, k = G.trek, c = k.cart, p = G.p, risky = G.foes.filter(f => !f.peace && f.kind !== 'moth' && f.st !== 'sleep' && f.st !== 'idle' && dist(f.x, f.y, c.x, c.y) < 250 && (dist(f.x, f.y, c.x, c.y) < 80 || sees(f.x, f.y - 3, c.x, c.y - 4))); if (!t) return;
  // everybody hunts whoever is closest
  for (const f of G.foes) { let b = null, bd = dist(f.x, f.y, p.x, p.y) * 0.85; if (f.kind !== 'moth') for (const n of k.m) if (up(n)) { const d = dist(f.x, f.y, n.x, n.y); if (d < bd) { bd = d; b = n; } } f.at = b; }
  t.ev.forEach((e, i) => { if (!t.done[i] && c.x > (evAt(i) - TRIG[e]) * T) start(e, i); if (i < t.ev.length - 1 && !t.wave?.[i] && c.x > (evAt(i) + 12) * T) wave(i); });
  let stop = ''; const far = Math.abs(p.x - c.x); if (risky.length) { stop = 'fight'; k.rest = 2.2; } else if (k.rest > 0) { k.rest -= dt; stop = 'rest'; }
  const rub = !stop && G.props.filter(q => /^e[rs]\d/.test(q.id) && q.x > c.x && q.x - c.x < 66); if (rub?.length) { stop = 'rubble'; if ((k.clear -= dt) <= 0) { k.clear = 3; const q = rub[0]; removeProp(q); burst(q.x, q.y, 10, 14, ['#525e6b', '#3a4452', '#707c84'], 70); sfx.clang(); bark(k.m.find(n => up(n) && n.id === 'porter1') || boss(), 'And lift.', 2); } }
  if (k.toll && !k.toll.done) { const q = k.toll; stop ||= 'toll'; if (!G.props.some(o => o.id === 'bar' + q.i)) { q.done = 1; angry(); } else if (dist(p.x, p.y, evAt(q.i) * T, c.y) < 190 && (q.t -= dt) <= 0) { q.t = 6; toll(); return; } }
  if (k.str) { stop ||= 'talk'; if ((k.str.t -= dt) <= 0) { k.str = null; bark(boss(), 'We cannot stand here all day.', 3); } }
  if (!stop && far > 200) { stop = 'far'; if ((k.say -= dt) <= 0) { k.say = 9; bark(boss(), p.x < c.x ? 'Hey! We do not walk alone.' : 'Not so fast in front!', 3); } }
  if (k.gas && c.x > k.gas) { k.gas = 0; for (const n of k.m) n.mask = 0; bark(boss(), 'You can breathe now.', 2.5); }
  // the cart, and everybody round it
  const hurtN = k.m.filter(n => n.carried).length, soft = G.foes.some(f => f.st === 'sleep' && Math.abs(f.x - c.x) < 120), v = stop ? 0 : 37 * (1 - 0.14 * hurtN) * (soft ? 0.72 : 1); c.v += clamp(v - c.v, -60 * dt, 26 * dt); c.x += c.v * dt; c.r += (c.v * dt) / 5; if ((c.sq = (c.sq || 0) + c.v * dt) > 60) { c.sq = 0; sfx.creak(); noise(c.x, c.y, Math.random() < 0.3 ? 62 : 20); }
  if (stop === 'rest' && k.rest < 0.6) for (const n of k.m) if (n.hp <= 0 && !n.carried) { n.carried = 1; t.down[n.id] = 1; G.toast(`${PEOPLE[n.id].n} is lifted on to the cart`); }
  for (const n of k.m) {
    if (n.hp <= 0) { n.go = null; if (n.carried) { n.x = c.x; n.y = c.y; } continue; } const hide = stop === 'fight' && !n.guard, i = k.m.indexOf(n), tx = c.x + (hide ? (risky[0].x < c.x ? 18 : -18) + ((i % 3) - 1) * 12 : n.dx), ty = c.y + (hide ? (risky[0].y < c.y ? 8 + (i & 1) * 4 : -14) : n.dy), d = dist(n.x, n.y, tx, ty); if (d > 2) { const a = Math.atan2(ty - n.y, tx - n.x), q = Math.min(d, (d > 14 || hide ? 72 : 44) * dt); n.x += Math.cos(a) * q; n.y += Math.sin(a) * q; n.go = 1; n.fr += dt * 7; if (d > 5) n.face = Math.abs(Math.cos(a)) > 0.6 ? (Math.cos(a) > 0 ? 2 : 3) : Math.sin(a) > 0 ? 0 : 1; } else { n.go = null; if (stop && stop !== 'fight') n.face = n.id === 'ustinya' ? 3 : 0; else n.face = 2; }
    if (n.guard) HM.shootAt(n, risky, dt);
  }
  t.x = c.x; t.hp = c.hp; if (!(k.gab > 0)) { k.gab = range(16, 30); if (k.on.gab && !stop) { const n = pick(k.m.filter(up)); bark(n, pick(['Left, right, squeak.', 'Who packed this?', 'Is it further than yesterday?', 'I smelled soup. No.', 'Count the lamps.', 'My feet have an opinion.']), 3); } k.on.gab = 1; } k.gab -= dt;
  if (c.hp <= 0 || !k.m.some(up)) { lose(); return; } if (c.x > (ROAD_W - 6) * T && !stop) finish();
}
function finish() {
  const s = S(), t = s.trek, v = out(t.route), d = ROUTES[t.route], k = G.trek, fee = 4 + t.ev.length + Math.round((v?.stake || 5) * 0.12) + Math.round(d.risk * 5), hurtN = k.m.filter(n => n.hp <= 0).length, lines = [`The guards from ${d.via[Math.min(1, d.via.length - 1)]} take over here, with tea in a tin.`]; if (v) { v.risk *= 0.22; v.cargo = Math.max(0.4, t.hp / 100); v.you = 0; }
  lines.push(t.hp > 95 ? 'Not a hole in the load.' : `${Math.round(100 - t.hp)}% of the load was spoiled on the way.`); if (hurtN) lines.push(`${many(hurtN, 'of them was', 'of them were')} carried the last bit.`); s.rounds += fee; G.xp(50 + Math.round(d.risk * 120)); lines.push(`A guard's pay: ${fee} clean rounds.`); if (t.rider && k.m.find(n => n.id === 'stranger')?.hp > 0) { G.give('elec', 2, true); G.give('filter', 1, true); lines.push('The man from the rails shakes your hand for a long time. Afterwards there are 2 Electronics and a Mask Filter in your pocket.'); }
  lines.push(`They walk on. ${v ? `Back in ${many(v.back - s.day, 'day')}, and it goes wrong only ${pct(v.risk)} of the time now.` : ''}`, `You ride back to ${d.back === 'home' ? 'Polynnaya' : 'Rynochnaya'} on an empty cart.`); s.trek = null; G.trek = null; R().walked = (R().walked || 0) + 1; G.finish('escort'); sfx.quest(); G.paused = true; G.ui.summary('You got them through', lines, () => travel(d.back, d.back === 'home' ? 'east' : 'marfa'), 'Ride home');
}
function lose() {
  const s = S(), t = s.trek, v = out(t.route), k = G.trek, c = k.cart, r = R(); c.main = 0; c.hp = 0; c.v = 0; s.trek = null; G.trek = null; r.lost++; if (v) r.vans.splice(r.vans.indexOf(v), 1); if (v?.esc) { const f = HM.who(v.esc), n = k.m.find(n => n.id === v.esc); if (f) { f.away = 0; if (n && n.hp <= 0 && Math.random() < 0.5) { HM.bury(v.esc, `${ROUTES[t.route].n}, day ${s.day}.`); HM.mood(-6); G.toast(`${FOLK[v.esc].n} did not get up again.`); } } } for (const n of k.m) if (n.hp > 0) { n.own = 0; n.guard = 0; n.path = [[3 * T, n.y]]; n.go = null; } for (const f of G.foes) f.at = null;
  for (const [id, n] of goods(ROUTES[t.route].goods, 0.4)) drop(id, n, c.x + range(-20, 20), c.y + range(2, 14)); sfx.crash(); G.shake = 6; burst(c.x, c.y, 12, 30, ['#4a6a48', '#a07d5e', '#7a5b45'], 100); G.toast(`The load is lost, and your ${v ? v.stake : ''} rounds with it.`); G.toast('Get out of here. Either way will do.');
}
function abandon() { const s = S(), v = out(s.trek.route); if (v) { v.risk = Math.min(0.9, v.risk * 1.15); v.cargo = Math.max(0.4, s.trek.hp / 100); v.you = 0; } s.trek = null; G.trek = null; }
export function leave(e) { // may you go through this end of the tunnel?
  const s = S(); if (!s.trek) return true; if (e.label === 'on') { if (!(G.nagT > G.time)) { G.nagT = G.time + 4; G.toast('Wait for the caravan'); } return false; }
  G.ui.ask('Turn back?', 'They look at you, and then at the dark in front of them.\n\nIf you leave now they go on without you, and the road is as dangerous as it was.', [['Stay with them', null], ['Go back', () => { abandon(); travel(e.to, e.at); }]]); return false;
}

// ---------- people between the stations ----------
const met = k => R().met[k] === S().day, meet = k => (R().met[k] = S().day);
function walkers() {
  const s = S(), r = R(); if (!s.flags.market) return; const l = ['savely', 'post', 'pilgrim', 'stalk', 'hurt', 'family'].filter(k => !(k === 'post' && s.post) && !(k === 'family' && s.h.gate)).map(k => [hash2(s.day, k.length * 7 + k.charCodeAt(0), 19), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]).slice(0, 2);
  if (!s.flags.ghost && s.day >= 6 && hash2(s.day, 2, 23) < 0.35) l.push('soldier'); const h = hash2(s.day, 1, 29); G.walk = [];
  l.forEach((k, i) => { const d = WALKERS[k]; if (met(k) && ['family', 'hurt'].includes(k)) return; const x = (k === 'hurt' ? 20 : k === 'soldier' ? 68 : i ? 124 + h * 14 : 40 + h * 12) * T, dir = i ? 1 : k === 'stalk' ? 1 : -1, y = (k === 'hurt' ? 24.8 : 21.1) * T, g = { k, dir: d.still ? 0 : dir, x, y, m: [] }; [k, ...(d.with || [])].forEach((id, j) => { const n = { id, own: 1, walk: 1, hp: 1, max: 1, x: x - dir * j * 18, y: y + (j & 1 ? 5 : 0), face: d.still ? 0 : dir > 0 ? 2 : 3, fr: 0, t: 9, lead: k }; g.m.push(n); G.npcs.push(n); }); if (d.cart) { g.cart = { x: x - dir * 46, y: y + 4, r: 0, dir, hp: 1 }; G.carts.push(g.cart); g.m.forEach((n, j) => j && (n.off = j === 1 ? -dir * 16 : -dir * 82)); } G.walk.push(g); });
}
function walk(dt) {
  for (const g of [...G.walk]) { const near = g.m.some(n => dist(n.x, n.y, G.p.x, G.p.y) < 46), go = g.dir && !near; if (go) { g.x += g.dir * 22 * dt; g.m.forEach((n, j) => { n.x = g.x + (n.off ?? -g.dir * j * 18); n.go = 1; n.fr += dt * 5; n.face = g.dir > 0 ? 2 : 3; }); if (g.cart) { g.cart.x = g.x - g.dir * 46; g.cart.r += dt * 4.4; } } else g.m.forEach(n => (n.go = null)); if (g.x < 3 * T || g.x > 147 * T) { G.npcs = G.npcs.filter(n => !g.m.includes(n)); G.carts = G.carts.filter(c => c !== g.cart); G.walk.splice(G.walk.indexOf(g), 1); } }
}
const say = (t, ...o) => ({ t, o: [...o, bye] }), note = t => { const l = S().log; if (!l.includes(t)) l.push(t); };
const TALK = {
  savely: () => say(pick(['Salt, tins, a little of everything. The bandits at the switch room get their tenth, and in return they only insult me.', 'I walk at night. I walk in the day. Nobody has ever been able to tell me which is which.', 'Everything on this cart has been in water once. Some of it twice.']), ['Trade', () => G.shop('savely')], ['What do you hear about the roads?', () => say(KEYS.map(k => { const n = news(k); return n.t ? `${ROUTES[k].n}: ${n.t.toLowerCase()}` : ''; }).filter(Boolean).join('\n\n') || 'Nothing. No news is the best kind there is.')]),
  post: () => { const s = S(); if (s.post) return say('You still have it? People get older while you stand here.'); if (met('post')) return say('I have a letter for a street that no longer exists. I walk past it every spring, just in case.'); const l = ['zoya', 'matvei', 'yegor', ...HM.folk().filter(f => !FOLK[f.id].kid && !f.away).map(f => f.id)], to = l[(hash2(s.day, 4, 31) * l.length) | 0]; return say(`Polynnaya? Polynnaya, Polynnaya. Wait.\n\nHere. ${PEOPLE[to].n}. The date on it is from before. I do not get to choose which ones arrive.`, ['I will take it', () => { meet('post'); s.post = { to, day: s.day }; G.give('letter', 1); return say('Do not read it. I always do, and it never helps.'); }]); },
  pilgrim: () => { if (met('pilgrim')) return say('He holds up one finger without looking at you, and goes on counting.'); const n = 11000 + ((hash2(S().day, 6, 37) * 900) | 0), l = [n - 100, n, n + 10].sort((a, b) => hash2(a, 1, 2) - hash2(b, 1, 2)), done = ok => () => { meet('pilgrim'); if (ok) { S().rounds += 3; G.xp(20); sfx.coin(); note('The man who counts sleepers says there are four more of them than last month. Somebody is making the tunnel longer.'); return say(`"${n}! Yes! Bless you."\n\nHe gives you three clean rounds, and leans closer. "There are four more than last month. Somebody is making the tunnel longer."`); } return say('"No," he says slowly. "No, that was somebody else."\n\nHe turns round and starts walking back towards the beginning.'); }; return say(`"${n}. ${n + 1}. Do not speak to me, whatever you do not..."\n\nHe stops. His lips move. All the colour leaves his face.\n\n"Where was I?"`, ['I am sorry', () => ({ t: '"What did I say? What did I say last, before you came?"', o: l.map(q => [q === n ? `${n + 1}` : `${q + 1}`, done(q === n)]) })]); },
  stalk: () => say(pick(['Up is that way. We leave at noon, whatever noon is.', 'It is bright up there. You never get used to it. You only get used to missing it.']), ['What did you find?', () => { if (met('stalk')) return say('You have seen it already. It has not become more.'); meet('stalk'); G.give('glass', 3); G.xp(8); return say('A greenhouse, with all its panes left. We could carry three. Take them, they rattle.\n\nThere were footprints in the snow. Bare ones. They went in, and none came out.'); }], ...(G.count('filter') ? [['Give them a filter', () => { G.takeItem('filter', 1); G.give('elec', 3); G.xp(15); return say('The one who says nothing takes it, turns it over, and hands you a bag. Then he does say something. It is "good".'); }]] : [])),
  hurt: () => { const s = S(); if (met('hurt')) return say('He tries the leg. It holds. He looks at it as if it belonged to somebody else.'); return say('"They took the boot. Not the pair, the boot. What kind of people..."\n\nThe foot is wrapped in a page from an atlas, and the sea has gone red.', ...(G.count('bandage') ? [['Bandage the foot', () => { G.takeItem('bandage', 1); meet('hurt'); R().boot = s.day + 1; G.xp(20); return say('"I have nothing on me," he says. "But I pay. Ask anybody who knows me. No, do not do that. But I pay."'); }]] : [['I have no bandage', () => say('"No. No, who has."')]])); },
  family: () => { const h = S().h; if (met('family')) return say('The child has started to run ahead.'); const go = (t, f) => () => { meet('family'); f && f(); return say(t); }, food = ['bakedpot', 'skewer', 'tushonka', 'dried', 'potato', 'pale'].find(i => G.count(i) >= 2); return say('"We saw a light. She says there is no light, but I saw it. Is somebody living over there?"\n\nThe child behind her is counting lamps on her fingers, and has got to one.', ['Polynnaya. Say that I sent you', go('She says it once, to try it. "Polynnaya." Then she says it to the child, as if it were something to eat.', () => { h.come = Math.min(h.come, S().day + 1); HM.mood(1); G.xp(10); })], ...(food ? [[`Give them 2 ${ITEMS[food].n}`, go('She gives the child both, and says she has eaten. The child gives you a button. It is the right thing to do with a button.', () => { G.takeItem(food, 2); G.give('button', 1); G.xp(25); HM.mood(1); })]] : [])); },
  soldier: () => { const end = t => () => { S().flags.ghost = 1; note('A soldier at km 4 asked me if the last train had gone. When I lifted the lamp there was nobody there, and no footprints in the dust either.'); G.npcs = G.npcs.filter(n => n.id !== 'soldier'); G.walk = G.walk.filter(g => g.k !== 'soldier'); G.xp(25); sfx.whisper(); return { t, o: [['...', null]] }; }; return { t: 'He stands at attention beside the rails. There is no dust on his boots, and the lamp does not quite reach him.\n\n"Excuse me. Has the last train gone?"', o: [['Yes. A long time ago', end('"Ah," he says. "Then I will take the next one."\n\nYou lift the lamp to see his face.')], ['Which year is it?', end('"Forty-one," he says. "Why? What have you heard?"\n\nYou lift the lamp to see his face.')], ['It has not come yet', end('"Good," he says, and he means it more than anybody you have ever heard.\n\nYou lift the lamp to see his face.')]] }; },
};
for (const k in WALKERS) PEOPLE[k] = { n: WALKERS[k].n, r: WALKERS[k].r, talk: TALK[k] };
for (const k in CREW) PEOPLE[k] = { n: CREW[k].n, r: CREW[k].r, talk: () => say(pick(PORTER)) };
PEOPLE.savely.shop = 'savely'; SHOPS.savely = { n: "Savely's cart", sell: [['tushonka', 1, 4], ['smoked', 2, 3], ['s_onion', 4, 3], ['s_potato', 3, 3], ['fuel', 1, 3], ['filter', 1, 2], ['bandage', 1, 3], ['rev', 10, 4], ['wire', 3, 3], ['m_lights', 1, 1]], cut: 0.65 };
PEOPLE.stalk2.talk = () => ({ t: 'Two round green eyes look at you. They look at your boots. They nod.', o: [bye] }); PEOPLE.child.talk = () => ({ t: 'One.', o: [bye] });
PEOPLE.stranger.talk = () => { const n = G.npcs.filter(n => n.id === 'stranger').sort((a, b) => dist(a.x, a.y, G.p.x, G.p.y) - dist(b.x, b.y, G.p.x, G.p.y))[0]; return !n || n.own ? say('"It goes well," he says. "It goes very well." He is out of breath.') : stranger(n); };
PEOPLE.ustinya.talk = () => { const t = S().trek; if (!t) return say(pick(['We sleep here one night, if we may. Your floor is the best floor on the Grey Line.', 'Marfa does the counting. I do the walking. It is a good marriage.', 'The next bit is quiet. That is what I like least about it.'])); const left = t.ev.filter((e, i) => !t.done[i]).length, n = Math.round(((G.trek?.cart.x || 0) / (ROAD_W * T)) * 100); return say(`${n < 40 ? 'Not half yet.' : n < 75 ? 'More than half.' : 'I can almost smell their stove.'} ${left ? `I know of ${many(left, 'bad place', 'bad places')} between here and there.` : 'Nothing bad left that I know of. That is not a promise.'}\n\nIf there is shooting, stand by the cart. The salt stops bullets.`); };
PEOPLE.marfa.talk = () => {
  const s = S(), first = !s.flags.marfa; s.flags.marfa = 1; const how = ['How does it work?', () => say('You choose a road and pay in clean rounds. Short roads pay little. Long roads pay well, and sometimes the road keeps the lot.\n\nYou can sit at home and wait. Or you can come along and carry a gun over the worst stretch. Then nearly all of them get home, and you are paid for the walk.', ['Show me the roads', () => { G.ui.close(); board(); return null; }])];
  const o = [['Show me the roads', () => { G.ui.close(); board(); return null; }], ['Freight for the handcar', () => CAR.freight()], how, bye]; if (first) return { t: 'Polynnaya! So that light is real.\n\nI am Marfa. I run the caravans. You put in rounds, they walk, they come home, and everybody eats a little better. Most of the time. I will not lie to you about the rest.', o: [how, ...o.filter(q => q !== how)] };
  const v = R().vans; return { t: v.length ? `${many(v.length, 'caravan', 'caravans')} out with your money in ${v.length > 1 ? 'them' : 'it'}. ${pick(['I do not sleep either.', 'No news is news.', 'They walk. That is all I know, and it is enough.'])}` : pick(['Three carts, and somebody who can count. That is all a caravan is.', 'The chalk board does not lie. It only gets wiped.', 'Money that lies still goes bad. Like fish.']), o };
};

// ---------- a letter that arrives after twenty-three years ----------
const LETTER = { zoya: 'She reads it standing up. It is one line long.\n\n"It is my own handwriting," she says. "I wrote to my mother that I would be home by six."', matvei: 'He holds it far away, and then close.\n\n"It is the depot. My leave has been granted." He folds it very carefully. "Two weeks. In July."', yegor: 'He puts it inside his helmet without opening it.\n\n"I know what is in it. It is good that somebody else does too."' };
for (const id of [...Object.keys(CORE), ...Object.keys(FOLK)]) { if (!PEOPLE[id]) continue; const t = PEOPLE[id].talk; PEOPLE[id].talk = g => { const p = S().post; if (!p || p.to !== id) return t(g); return { t: pick(['"What have you got there?"', '"Is that a stamp? Is that a real stamp?"']), o: [['A letter for you', () => { G.takeItem('letter', 1); S().post = null; HM.mood(4); G.xp(25); sfx.quest(); return { t: LETTER[id] || pick(['It takes a long time to read, for something so short. Then the letter goes in under the shirt.\n\n"Thank you. No, I am fine. Thank you."', '"They are asking if I have eaten," comes the answer, after a while. "Twenty-three years ago they asked if I had eaten."']), o: [bye] }; }], ['Nothing', () => t(g)]] }; }; }
export const wants = id => (id === 'marfa' && !S().flags.marfa) || S().post?.to === id || (id === 'stranger' && !!G.trek?.str);
export const title = () => { const t = S().trek; return t && G.trek ? [ROUTES[t.route].n, `${Math.min(99, Math.round((t.x / ((ROAD_W - 6) * T)) * 100))}% of the stretch`] : null; };
export const where = (v, pts) => { // how far a caravan has come, as a point on the paper map
  const s = S(), d = clamp((s.day - v.start + s.min / 1440) / (v.back - v.start + 0.25), 0, 1), f = d < 0.5 ? d * 2 : (1 - d) * 2, len = pts.slice(1).map((q, i) => dist(q[0], q[1], pts[i][0], pts[i][1])); let l = f * len.reduce((a, b) => a + b, 0); for (let i = 0; i < len.length; i++) { if (l <= len[i]) return [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * l) / len[i], pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * l) / len[i]]; l -= len[i]; } return pts[pts.length - 1];
};
