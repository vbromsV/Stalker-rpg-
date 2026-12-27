// The rest of the capital: a stall of your own, the pawn shop, the clinic, a shift at the Mint, the theatre, the baths,
// quiet errands past the patrols, and the council where citizens vote.
import { T, clamp, dist, pick, rng } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, QUESTS, SHOPS } from './data/people.js';
import { NIGHT, PLAYS, POLICY, QUIET, UNCLAIMED } from './data/capital.js';
import { near } from './maps7.js';
import { G, bark } from './game.js';
import { sfx } from './audio.js';
import * as REP from './repute.js';
import * as ST from './state.js';

const S = () => G.S, C = () => G.S.cap, bye = ['Leave', null], say = (t, ...o) => ({ t, o: [...o, bye] }), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pay = n => { if (S().rounds < n) return false; S().rounds -= n; sfx.coin(); return true; }, earn = v => { const s = S(), a = Math.floor(v / 10), b = v % 10; s.rounds += a; s.caps += b; sfx.coin(); G.toast(`${a ? many(a, 'clean round') : ''}${a && b ? ' and ' : ''}${b ? many(b, 'cap') : ''}`, a ? 'round' : 'cap'); };
const talkTo = f => () => { G.ui.close(); f(); return null; };
export const policy = k => C().policy.k === k && C().policy.until >= S().day;
export const evening = () => S().min >= 1080 && S().min < 1430, night = () => S().min >= 1200 || S().min < 330;

// ---------- your own stall in the Crush ----------
const rent = () => (C().citizen ? 3 : 6), open = () => C().stall.until >= S().day;
export function sold(day) { // one night's trade: called for every night that has passed
  const c = C(), st = c.stall; if (st.until < day) return; const r = rng(day * 37 + 11); let buyers = 10 + (r() * 7 | 0); const list = st.items.map((it, i) => i).filter(i => st.items[i] && ITEMS[st.items[i].id].val && !st.items[i].mem?.s).sort(() => r() - 0.5);
  for (const i of list) { if (buyers <= 0) break; const it = st.items[i], d = ITEMS[it.id], n = Math.min(it.n, Math.max(1, Math.round(buyers * (0.35 + r() * 0.4)))); if (r() < 0.12) continue; const v = Math.max(1, Math.round(d.val * price(it.id))); st.till += v * n; st.log.push([it.id, n, v * n]); buyers -= n; it.n -= n; if (!it.n) st.items[i] = null; } while (st.log.length > 6) st.log.shift();
}
export const price = id => { const n = C().need, t = ITEMS[id].t, k = t === 'food' ? n.food : ['wire', 'elec', 'fuel'].includes(id) ? n.power : ['filter', 'chem', 'bigfilter'].includes(id) ? n.water : 50; return 0.92 * clamp(1 + (50 - k) / 110, 0.8, 1.3); };
export function stall() {
  const c = C(), st = c.stall, s = S(); if (!open()) { G.ui.ask('An empty stall', `A roof of tin, a lamp and a shelf. A note: "TO LET. ${rent()} rounds for seven days. Ask Zinaida, or put the money in the tin."${st.till ? `\n\nThe tin holds ${st.till} caps' worth that is yours.` : ''}${st.items.some(Boolean) ? '\n\nYour things are still under the shelf.' : ''}`, [...(s.rounds >= rent() ? [[`Rent it for a week, ${rent()} rounds`, () => { pay(rent()); st.until = s.day + 6; sfx.build(); stall(); }]] : []), ...(st.till ? [['Empty the tin', () => { empty(); }]] : []), ...(st.items.some(Boolean) ? [['Take out your things', () => G.ui.openCrate(st.items)]] : []), ['Step back', null]]); return; }
  G.ui.ask('Your stall', `${st.until === s.day ? 'The rent ends tonight.' : `Paid for ${many(st.until - s.day + 1, 'more day')}.`} Put things on the shelf, and a boy sells them for you while you are away. He gets better prices than any shop gives you, and best for what the city lacks.\n\n${st.log.length ? 'Sold lately: ' + st.log.map(([id, n]) => `${n} ${ITEMS[id].n}`).join(', ') + '.' : 'Nothing sold yet. The shelf opens at night, when people come home.'}`, [['Put things on the shelf', () => G.ui.openCrate(st.items)], ...(st.till ? [[`Empty the tin (${st.till >= 10 ? many(Math.floor(st.till / 10), 'round') : many(st.till, 'cap')})`, () => { empty(); }]] : []), ...(s.rounds >= rent() && st.until - s.day < 14 ? [[`Another week, ${rent()} rounds`, () => { pay(rent()); st.until += 7; stall(); }]] : []), ['Step back', null]]);
}
function empty() { const st = C().stall; earn(st.till); if (st.till >= 60) REP.add('amber', 1); G.xp(Math.min(20, 2 + st.till / 20 | 0)); st.till = 0; }

// ---------- the pawn shop and the night counter: something new every day ----------
Object.assign(SHOPS, { cap_pawn: { n: 'Unclaimed', f: 'amber', cut: 0.72, fond: { medal: 1.4, icon: 1.3, clock: 1.6, camera: 1.3 }, sell: [] }, cap_fence: { n: 'Nobody\'s counter', cut: 0.7, fond: { voice: 1.5, umbra: 1.5, heart: 1.3, spindle: 1.4, claw: 1.3 }, sell: [] } });
export function stock() { const deal = (list, n, sd) => { const r = rng(S().day * sd + 9), l = [...list], o = []; while (o.length < n && l.length) o.push(l.splice(r() * l.length | 0, 1)[0]); return o; }; SHOPS.cap_pawn.sell = deal(UNCLAIMED, 5, 61); SHOPS.cap_fence.sell = deal(NIGHT, 5, 83); }

// ---------- a shift at the Mint ----------
const HITS = 8;
export function mint() {
  const c = C(), s = S(); if (c.shift === s.day) { G.ui.ask('The press', 'Your shift is done. Your ears will come back during the evening.', [['Step back', null]]); return; } if (s.en < 25) { G.ui.ask('The press', 'You can hardly lift your own arms. Eat something first.', [['Step back', null]]); return; }
  G.ui.ask('A shift at the press', `Eight cartridges, eight strokes. Let the hammer go when the shell is under it: the light has to be inside the marks.\n\nEach good one pays 9 caps, and all eight pay two rounds extra. It takes an hour and a half and most of your strength.`, [['Start the shift', work], ['Another day', null]]);
}
export function wage(good) { const c = C(), s = S(); c.shift = s.day; s.min += 90; s.en = Math.max(5, s.en - 22); const v = 8 + good * 9 + (good === HITS ? 20 : 0); earn(v); G.xp(4 + good * 2); c.struck += good; return v; }
function work() {
  const box = G.ui.pane('The press', '<canvas class="race" width="220" height="92"></canvas><p class="linetext">Stroke 1 of 8. Space, or the button.</p>', 'Strike', 'strike'), cv = box.querySelector('canvas'), text = box.querySelector('p'); const x = cv.getContext('2d'); let t = 0, n = 0, good = 0, flash = 0, ok = 0, zone = 0.5, wide = 0.17, done = 0; const pos = () => 0.5 + Math.sin(t * (2.1 + n * 0.22)) * 0.48;
  G.ui.strike = () => { if (done) { G.ui.strike = null; G.ui.close(); return; } if (flash > 0) return; ok = Math.abs(pos() - zone) < wide / 2; good += ok ? 1 : 0; n++; flash = 0.5; (ok ? sfx.hammer : sfx.no)(1); if (n >= HITS) { done = 1; const v = wage(good); text.textContent = `${good} of 8. ${good === HITS ? 'The foreman looks at them for a long time. "Hm," he says. That is the highest praise there is.' : good > 4 ? 'They will do. Somebody will trust them with their life.' : 'The bent ones go in the bucket. It is a large bucket.'} ${Math.floor(v / 10)} rounds and ${v % 10} caps.`; const b = box.querySelector('[data-do=strike]'); if (b) b.textContent = 'Hang up the apron'; } else { zone = 0.2 + rng(S().day * 7 + n)() * 0.6; wide = 0.17 - n * 0.008; text.textContent = `Stroke ${n + 1} of 8. ${good} good so far.`; } };
  const step = () => { if (!cv.isConnected) { G.ui.strike = null; return; } flash -= 0.033; if (flash <= 0) t += 0.033; const f = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }, down = flash > 0.3 ? 1 : 0; f('#1c1815', 0, 0, 220, 92); f('#30353b', 70, 2, 10, 60); f('#30353b', 140, 2, 10, 60); f('#454b50', 66, 0, 88, 9); f('#575c5c', 104, 9, 12, down ? 33 : 14); f('#6b6e6c', 98, down ? 38 : 20, 24, 8); f('#454b50', 60, 58, 100, 6); f('#8f4b30', 107, 48, 6, 10); f('#efb85a', 107, 46, 6, 4); if (flash > 0) { x.fillStyle = ok ? '#ffe08a' : '#6d6d66'; for (let i = 0; i < 9; i++) x.fillRect(110 + Math.cos(i * 0.7) * (0.5 - flash) * 70, 50 + Math.sin(i * 0.7) * (0.5 - flash) * 34, 2, 2); }
    f('#0d0b0a', 10, 74, 200, 10); f('#5a4a2a', 10 + (zone - wide / 2) * 200, 74, wide * 200, 10); f('#d98a3c', 10 + (zone - wide / 2) * 200, 74, 1, 10); f('#d98a3c', 9 + (zone + wide / 2) * 200, 74, 1, 10); f('#ffe08a', 9 + pos() * 200, 71, 3, 16); for (let i = 0; i < HITS; i++) f(i < good ? '#efb85a' : i < n ? '#6b3524' : '#30353b', 10 + i * 6, 66, 4, 4); setTimeout(step, 33); }; step();
}

// ---------- the theatre ----------
export const tonight = () => PLAYS[S().day % PLAYS.length];
export function show() {
  const c = C(), s = S(), p = tonight(), cost = c.citizen ? 0 : 1; c.show = s.day; if (cost) pay(cost); s.min = Math.min(1500, s.min + 70); s.buffs[p.buff] = Math.max(s.buffs[p.buff] || 0, 420); s.en = Math.min(100, s.en + 15); G.xp(12);
  const box = G.ui.pane(p.n, '<canvas class="race" width="220" height="92"></canvas><p class="linetext"></p>', 'Leave your seat'), cv = box.querySelector('canvas'), text = box.querySelector('p'), x = cv.getContext('2d'); let t = 0;
  const step = () => { if (!cv.isConnected) return; t += 0.033; const i = Math.min(p.lines.length - 1, t / 3.6 | 0), who = i & 1, o = clamp(t / 1.2, 0, 1), end = t > p.lines.length * 3.6, f = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); }; f('#12141f', 0, 0, 220, 92); for (let k = 0; k < 26; k++) f('#6e6250', (k * 53) % 214, (k * 31) % 44, 1, 1); for (const [y, w] of [[0, 5], [1, 9], [3, 11], [8, 9], [10, 5]]) f('#a39b88', 172 - (w >> 1), 10 + y, w, y === 3 ? 5 : y === 1 || y === 8 ? 2 : 1); f('#857d6c', 169, 14, 3, 2); f('#857d6c', 174, 17, 2, 2); f('#3b3229', 0, 70, 220, 22); f('#5d5244', 0, 70, 220, 1);
    for (const [k, a, col] of [[0, 78, p.c[0]], [1, 130, p.c[1]]]) { const y = 44 + (who === k && !end ? Math.round(Math.abs(Math.sin(t * 7)) * -3) : 0), X = a + (end ? 0 : Math.sin(t * 0.7 + k * 2) * 5); f('#120d0b', X - 1, y - 1, 14, 29); f('#ba8765', X + 2, y, 8, 7); f(k ? '#4a3a2e' : '#24262a', X + 2, y - 1, 8, 3); f(col, X, y + 7, 12, 14); f('#120d0b', X + 2, y + 21, 3, 5); f('#120d0b', X + 7, y + 21, 3, 5); if (end) f('#ba8765', X + 2, y + 5, 8, 4); }
    const w = 24 + (1 - o) * 86; for (let k = 0; k < w; k += 4) { f(k % 8 ? '#4a1f1d' : '#5e2c26', k, 0, 4, 78); f(k % 8 ? '#4a1f1d' : '#5e2c26', 216 - k, 0, 4, 78); } for (let k = 0; k < 11; k++) { f('#0a0908', 6 + k * 20, 82 - (end && (t * 9 + k | 0) % 2 ? 3 : 0), 9, 12); } const tx = end ? 'The whole carriage stamps its feet. ' + p.end : p.lines[i]; if (text.textContent !== tx) text.textContent = tx; setTimeout(step, 33); }; step();
}

// ---------- quiet errands ----------
function offer() {
  const c = C(), s = S(); if (c.smug) return say(`You still have it. ${PEOPLE[c.smug.to].n}, ${QUIET.where[c.smug.to]}. Do not run past a patrol. Do not walk past one either.`); if (c.runs >= 2) return say('Two a night is what the city can swallow. Come back tomorrow.'); if (s.min > 1380) return say('Too late. Only patrols are out now, and you.');
  const r = rng(s.day * 29 + c.runs * 7 + 1), to = pick(Object.keys(QUIET.where), r), what = pick(QUIET.goods, r), v = 85 + (r() * 35 | 0); return say(`${what}. To ${PEOPLE[to].n}, ${QUIET.where[to]}. It pays ${Math.floor(v / 10)} rounds and a bit, and nobody signs anything.\n\nThe patrols on the street and the tracks look where they walk. Keep behind them, or round a corner. If they see you they take it, and three rounds with it.`, ['Give it to me', () => { c.smug = { to, what, v, day: s.day }; c.runs++; sfx.pick(); return { t: 'You never saw me. That will be easy, nobody has.', o: [bye] }; }]);
}
export function quietly(id) { const c = C(), j = c.smug; c.smug = null; c.trust++; earn(j.v); G.xp(16); return say(pick(['They look over your shoulder, take it, and it is gone. You did not even see where.', '"What parcel?" they say, and put the money in your hand.', 'A nod. The parcel goes under the floor. The floor goes back.'])); }
const FACE = [[0, 1], [0, -1], [1, 0], [-1, 0]]; let eye = 0;
export function watch(dt) { // the patrols look where they are going
  const c = C(), p = G.p; if (!c.smug) { eye = 0; return; } let seen = null; for (const n of G.npcs) if (n.patrol) { const d = dist(n.x, n.y, p.x, p.y), [a, b] = FACE[n.face]; if (d < 16 || (d < 82 && ((p.x - n.x) * a + (p.y - n.y) * b) / d > 0.72 && clear(n, p))) seen = n; } if (!seen) { eye = Math.max(0, eye - dt); return; } if (!eye) { bark(seen, 'You there. What is that?', 1.6); sfx.no(); } eye += dt; if (eye < 0.75) return;
  eye = 0; const s = S(), n = Math.min(3, s.rounds); c.smug = null; s.rounds -= n; REP.add('amber', -3); sfx.hurt?.(); G.ui.ask('Seen', `"A parcel without a paper," says the patrol, and he is nearly sorry. He takes it, and ${n ? many(n, 'round') : 'looks into your empty pockets'}.\n\nHe does not ask who it was for. That is also a kind of kindness.`, [['Walk on', null]]);
}
function clear(a, b) { const n = Math.ceil(dist(a.x, a.y, b.x, b.y) / 5), w = G.world; for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n | 0, y = a.y + (b.y - a.y) * i / n | 0; if (w.solid[y * w.w + x]) return false; } return true; }
function climb() { const up = near(76, 13.6), k = C(); G.ui.ask('Behind the pipes', k.trust ? 'A rope ladder. It goes up between two walls, past somebody\'s kitchen, and ends behind a curtain in the Waiting Hall. No stairs, no guard, no papers.' : 'A rope ladder goes up into the dark between two walls. Someone has tied a tin to it, so that it rattles.\n\n"Not for strangers," says a voice. "Carry something for Vorona first."', [...(k.trust ? [['Climb up', () => { sfx.step?.(); G.p.x = up[0] * T; G.p.y = up[1] * T; k.zone = 'hall'; G.toast('A curtain, a smell of soup, and you are in the Waiting Hall.'); }]] : []), ['Leave it', null]]); }

// ---------- the baths ----------
export function bath() { const c = C(), s = S(); if (c.bath === s.day) { G.ui.ask('The tub', 'Once a day. The water has to rest too, says Marusya.', [['Step back', null]]); return; } G.ui.ask('The tub', 'Hot water, nearly clean. A towel that has been a flag. It washes off dust, and the dust is where the radiation sits.', [...(s.rounds >= 1 ? [['Get in, 1 round', () => { pay(1); c.bath = s.day; s.min += 45; s.rad = Math.max(0, s.rad - 25); s.en = Math.min(100, s.en + 35); s.buffs.warm = Math.max(s.buffs.warm || 0, 200); G.xp(4); G.toast('You had forgotten what colour you are.'); }]] : []), ['Another time', null]]); }

// ---------- the council ----------
export const needed = () => [['Work pass', C().work, 1], ['Things brought to the city', Math.min(12, C().gave), 12], ['Standing on the Amber Line', Math.max(0, Math.min(25, Math.round(S().rep.amber))), 25]];
export function apply() { // at the papers booth
  const c = C(), s = S(), l = needed(), ok = l.every(([, a, b]) => a >= b); G.quest('citizen'); return say(`Citizenship. There is a form.\n\n${l.map(([n, a, b]) => `${n}: ${a} of ${b}`).join('\n\n')}\n\nAnd fifteen rounds for the ink.`, ...(ok && s.rounds >= 15 ? [['Here. Everything, and the ink', () => { pay(15); c.citizen = 1; sfx.quest(); G.finish('citizen'); return say('She reads it twice. She takes off her glasses.\n\nDo you know how many of these I have done? Four. One was for a dog.\n\nWelcome. The red carpet is behind the Mint. Wipe your feet.'); }]] : [])); }
function council() {
  const c = C(), s = S(), cur = POLICY.find(p => policy(p.k)); if (cur && c.policy.until - s.day > 0) return say(`We have decided: ${cur.n.toLowerCase()}. It stands for ${many(c.policy.until - s.day, 'more day')}. After that you may ask for the floor again.`); return say('One week, one decision. That is how it has been since the winter when we made forty in one night. You have the floor, citizen.', ...POLICY.map(p => [`${p.n}: ${p.d}`, () => { c.policy = { k: p.k, until: s.day + 6 }; REP.add('amber', 2); G.xp(15); sfx.bell(); return say(`Hands go up. ${p.t}`); }]));
}
QUESTS.citizen = { n: 'Citizen', d: 'A citizen may walk on the red carpet and vote on how the capital is run. It takes a work pass, twelve deliveries to the big board in the Waiting Hall, and a good name on the Amber Line. Then talk to Ludmila at the papers booth.', steps: () => [...needed(), ['Sign the form with Ludmila', C().citizen, 1]], manual: 1, xp: 160, end: 'You are one of five citizens who applied. The council votes once a week, and now you do too.' };

// ---------- who lives there ----------
export const TALK = {
  cap_zina: () => say(pick(['I own four walls. I let out nine of them.', 'The Crush is not crowded. It is well used.']), ['About the stall', talkTo(stall)]),
  cap_doc: () => { const s = S(); return say(s.rad > 40 ? 'Stick out your tongue. No, put it back. You should not have a tongue that glows.' : pick(['I was a vet. It turns out to be the same, but people bite more.', 'Sit. What did you step in?']), ...(s.rounds >= 4 && (s.rad > 0 || s.hp < ST.hpCap(s)) ? [['Patch me up and clean my blood, 4 rounds', () => { pay(4); s.rad = Math.max(0, s.rad - 60); s.hp = ST.hpCap(s); s.min += 30; return say('There. Drink water, avoid barrels, and do not lick your fingers after the tunnel.'); }]] : []), ...(s.rounds >= 3 ? [['Drops for the eyes, 3 rounds', () => { pay(3); s.buffs.eyes = Math.max(s.buffs.eyes || 0, 480); return say('You will see in the dark for a while. You may not like all of it.'); }]] : [])); },
  cap_pawn: () => say(pick(['Everything here belongs to somebody who said "back on Friday".', 'New things every day. Every day somebody is short of money.', 'I do not ask where. I ask how much.']), ['Show me what nobody came back for', () => G.shop('cap_pawn')]),
  cap_mintf: () => say(pick(['The hammer does not wait. It is the only honest thing in this city.', 'We take the ones people have dropped, spat on and sat on, and make them worth something again.', C().struck > 40 ? 'You have the arm for it. My daughter has the arm for it too. She is nine.' : 'Eight good strokes. Nobody does eight the first time.']), ['I can take a shift', talkTo(mint)]),
  cap_ticket: () => { const c = C(), p = tonight(), s = S(); if (c.show === s.day) return say('Once an evening. The actors remember faces, and it makes them nervous.'); return say(`Tonight: "${p.n}". ${p.d}`, ...(evening() ? (s.rounds >= 1 || c.citizen ? [[c.citizen ? 'A seat, please (citizens sit for free)' : 'A ticket, 1 round', talkTo(show)]] : []) : [['When does it start?', () => say('Six in the evening until late. They play it until everybody has cried, or until the lamp oil is gone.')]])); },
  cap_bathw: () => say(pick(['Shoes off. Weapons off. Secrets you may keep.', 'I have washed three colonels. Without the uniform it is hard to say which is which.']), ['I would like a bath', talkTo(bath)]),
  cap_engine: () => { const v = C().need.power; return say(v < 25 ? 'She is starving! Fuel, wire, anything! I have been burning chairs.' : v < 45 ? 'She coughs. Do you hear? That is not a good cough.' : 'Listen to that. Four hundred lamps, and she hums.', ['What do you need?', talkTo(() => G.needs())]); },
  cap_smith: () => say(pick(['Use the bench if you like. Put the hammer back where it was, or I will know.', 'I mend what the Mint breaks. The Mint does not know that it breaks things.'])),
  cap_crow: () => { const c = C(); return c.trust || c.runs || S().flags.crow ? offer() : (S().flags.crow = 1, say('You came down all those stairs, and you did not turn round once. That is unusual.\n\nThere are people up there who want things that have no paper. I have the things. I do not have the legs.', ['What sort of things?', offer])); },
  cap_fence: () => say(night() ? pick(['The counter is open. The counter does not exist.', 'You did not buy it here. Where did you buy it? Good.']) : 'Come back after eight in the evening. By day I am an old woman who sits on a box.', ...(night() ? [['What have you got?', () => G.shop('cap_fence')]] : [])),
  cap_chair: () => (C().citizen ? council() : say('Who let you in?')),
  cap_gcrush: () => say('To the Waiting Hall you need a paper. Even this way. Especially this way.', ...G.dayPass()),
  cap_gmint: () => say(C().work ? pick(['Work pass. Go in. Empty your pockets when you come out.', 'Mint to the right, council straight on. You are not going straight on.']) : 'The Mint and the council. A pass for the day is not enough here: you need a work pass. Foma on Carriage Street knows how that is done.'),
  cap_gcouncil: () => say(C().citizen ? 'Citizen. Wipe your feet.' : 'Citizens only past the lamps. You can apply at the papers booth in the Waiting Hall. I have never seen anybody do it, but there is a form.', ...(C().citizen ? [] : [['What does a citizen do?', () => { G.quest('citizen'); return say('Votes, once a week, on how the city spends what it has. And pays half the rent. And sits for free at the theatre.'); }]])),
};
export const used = u => ({ capstall: stall, capmint: mint, capbath: bath, caprope: climb }[u]);
export const label = u => ({ capstall: open() ? 'Your stall' : 'A stall to let', capmint: 'The press', capbath: 'Hot tub', caprope: 'Rope ladder' }[u] || '');
export const title = () => (C().smug ? ['A quiet errand', `${C().smug.what} to ${PEOPLE[C().smug.to].n}, ${QUIET.where[C().smug.to]}. Keep out of the patrols' sight`] : null);

