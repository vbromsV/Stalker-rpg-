// Life in the capital: who gets in, work for porters, what the city is short of, and what people do in the evening.
import { T, clamp, dist, pick, range, rng } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, SHOPS } from './data/people.js';
import { BOOKS, CROWDS, FOLK, NEEDS, PASSERS, ROACH, RUMOUR, WORK } from './data/capital.js';
import { LOOKS } from './maps.js';
import { near, quarter, stroll } from './maps7.js';
import * as Q from './quarters.js';
import { G, bark, free, sleep, travel } from './game.js';
import { sfx } from './audio.js';
import { flap } from './art/capital.js';
import * as REP from './repute.js';

const S = () => G.S, C = () => G.S.cap, bye = ['Leave', null], say = (t, ...o) => ({ t, o: [...o, bye] }), here = () => G.map?.id === 'capital', many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pay = n => { if (S().rounds < n) return false; S().rounds -= n; sfx.coin(); return true; }, caps = n => { S().caps += n; sfx.coin(); G.toast(`${n} caps`, 'cap'); };

// ---------- the road there ----------
export function road(from) { // the salt wagon between Rynochnaya and the capital
  const s = S(), there = from !== 'capital', go = (min, en, cost) => () => { if (cost && !pay(cost)) { G.toast('Not enough clean rounds'); sfx.no(); return; } if (G.p.ride) G.p.ride = 0; travel(there ? 'capital' : 'market', there ? 'west' : 'marfa', () => { s.min += min; s.en = Math.max(8, s.en - en); }); };
  G.ui.ask(there ? 'North on the Amber Line' : 'South, to Rynochnaya', there ? 'Vesovaya, Khlebnaya, and then the capital. The Amber Line pays soldiers to walk up and down that tunnel, so nothing ever happens in it. The salt wagon goes all day.' : 'The wagon goes back empty. That is what makes it a good business, says Sidor: salt one way and stories the other.', [['Ride on the wagon, 2 rounds (40 minutes)', go(40, 0, 2)], ['Walk behind it for nothing (an hour and a half, and tired legs)', go(90, 18, 0)], ['Stay here', null]]);
}
export function leave(e) { // the two ends of Carriage Street
  const p = G.p; if (e.ask === 'wagon') { p.x = e.x + e.w + 12; p.y += 0; road('capital'); } else { p.x = e.x - 12; G.ui.ask('The tunnel north', 'A steel door across both tracks, and four soldiers playing cards on it. Nobody has gone north of the capital since the winter. They say it as if it had been their idea.', [['Turn back', null]]); } if (!free(p.x, p.y)) { const [x, y] = near(p.x / T, p.y / T) || [10, 62]; p.x = x * T; p.y = y * T; }
}

// ---------- the city: power, water and food ----------
const avg = () => (C().need.power + C().need.water + C().need.food) / 3, word = v => (v < 25 ? 'desperate' : v < 45 ? 'short' : v < 70 ? 'enough' : 'plenty');
export const rate = () => clamp(Math.round(14 - avg() / 17), 8, 14); // caps for one clean round: a hungry city does not trust caps
function days() { // everything that has happened since the last time anybody looked
  const c = C(), s = S(); let n = Math.min(12, s.day - c.day); if (c.day !== s.day) { c.job = c.job && c.job.day === s.day ? c.job : null; c.done = 0; c.races = 0; c.runs = 0; c.smug = null; } while (n-- > 0) { const r = rng((s.day - n) * 131 + 7); const held = c.policy.until >= s.day - n - 1 && { lamps: 'power', soup: 'food', wells: 'water' }[c.policy.k]; Q.sold(s.day - n - 1); for (const k in c.need) { const d = (r() - 0.62) * 26 + (45 - c.need[k]) * 0.12; c.need[k] = clamp(c.need[k] + (held === k ? Math.max(3, d) : d), 5, 100); } } c.day = s.day; Q.stock(); prices();
}
function prices() { // scarce things cost more, and are worth more when you bring them
  const { food, water, power } = C().need, up = (v, k) => 1 + (50 - v) / k; for (const id in SHOPS) if (id.startsWith('cap_')) { const sh = SHOPS[id]; sh.cheap = {}; sh.likes = { ...sh.fond }; for (const [k] of sh.sell) { const t = ITEMS[k].t, n = t === 'food' ? food : ['wire', 'elec', 'fuel', 'm_lamp'].includes(k) ? power : ['filter', 'bigfilter', 'chem'].includes(k) ? water : 0; sh.cheap[k] = (n ? clamp(up(n, 130), 0.75, 1.3) : 1) * (Q.policy('trade') ? 0.9 : 1); } if (sh.eat) for (const k in ITEMS) if (ITEMS[k].t === 'food' && ITEMS[k].val) sh.likes[k] = clamp(up(food, 70), 0.75, 1.55); }
}
const worth = (id, n, k) => Math.max(1, Math.round(ITEMS[id].val * n * clamp(1.7 - C().need[k] / 100, 0.75, 1.6)));
export function needs() {
  const c = C(), s = S(), rows = []; for (const k in NEEDS) for (const [id, n, up] of NEEDS[k].want) { const have = G.count(id), v = worth(id, n, k), full = c.need[k] >= 98; rows.push({ icon: id, n: `${n > 1 ? n + ' × ' : ''}${ITEMS[id].n}`, s: `For the ${NEEDS[k].n}. ${v >= 10 ? many(Math.floor(v / 10), 'clean round') : ''}${v >= 10 && v % 10 ? ' and ' : ''}${v % 10 ? many(v % 10, 'cap') : ''}.`, parts: [[id, Math.min(have, n), n]], b: full ? 'Full' : 'Hand over', off: full || have < n, f: () => { G.takeItem(id, n); s.rounds += Math.floor(v / 10); s.caps += v % 10; c.need[k] = Math.min(100, c.need[k] + up); c.gave++; if (c.gave % 3 === 0) REP.add('amber', 2); G.xp(4); sfx.coin(); prices(); dim(); needs(); } }); }
  G.ui.list('The city needs', `Power: ${Math.round(c.need.power)} of 100, ${word(c.need.power)}.\n\nWater: ${Math.round(c.need.water)} of 100, ${word(c.need.water)}.\n\nFood: ${Math.round(c.need.food)} of 100, ${word(c.need.food)}.\n\nThe less there is, the more they pay. One clean round costs ${rate()} caps here today.`, rows, 'The numbers fall a little every night. In a dark city the lamps go out, in a hungry one the food gets dear.');
}
function dim() { const v = C().need.power; for (const q of G.props) if (q.grid) q.flick = v < 25 ? q.grid % 2 : v < 45 ? q.grid % 5 === 0 : 0; else if (q.p === 'cFlap') q.art = [flap(C().need, rate())]; }

// ---------- papers ----------
const may = { hall: () => C().work || C().pass === S().day || !!C().job, mint: () => C().work, council: () => C().citizen }, WHO = { mint: () => 'cap_gmint', council: () => 'cap_gcouncil', hall: p => (p.x < 50 * T ? 'cap_gcrush' : 'cap_guard') };
function borders() { // somebody asks for your papers wherever one part of the city ends and a better one begins
  const p = G.p, c = C(), z = quarter(p.x / T, p.y / T); if (L.map !== G.map || L.zone == null) { L.map = G.map; L.zone = z; L.ok = [p.x, p.y]; } if (c.zone) { L.zone = c.zone; c.zone = 0; }
  if (z !== L.zone && may[z] && !may[z]() && !(L.zone === 'council' && z === 'mint')) { if (Math.hypot(p.x - L.ok[0], p.y - L.ok[1]) < 60) { p.x = L.ok[0]; p.y = L.ok[1]; } else { const [x, y] = near(66, 51.6); p.x = x * T; p.y = y * T; L.zone = 'open'; } G.ui.talk(WHO[z](p)); return; }
  L.zone = z; L.ok = [p.x, p.y];
}
const buyDay = () => (S().rounds >= 2 ? [['A pass for today, 2 rounds', () => { pay(2); C().pass = S().day; return say('Valid until midnight. If you are still up there after midnight I have not seen you, because I am asleep.'); }]] : []);

// ---------- work for porters ----------
const DAILY = 4;
export function title() { const j = here() && C().job; return here() && Q.title() ? Q.title() : j ? ['Porter', `${j.what} to ${PEOPLE[j.to].n}, ${WORK.where[j.to]}`] : here() && S().q.papers === 1 ? ['A paper with your name on it', C().jobs < 4 ? `Carry things for Foma ${C().jobs}/4` : 'Four signatures and five rounds to the left papers booth in the Waiting Hall'] : null; }
function offer() {
  const c = C(), s = S(); if (c.job) return say(`You are still carrying ${c.job.what}. ${PEOPLE[c.job.to].n}, ${WORK.where[c.job.to]}. It does not get lighter if you talk to me.`, ['I put it down again', () => { c.job = null; return say('Then somebody else gets the money. Somebody always wants the money.'); }]);
  if (c.done >= DAILY) return say('Four a day. After that people start dropping things. Come back tomorrow.'); const r = rng(s.day * 53 + c.done * 17 + c.jobs), to = pick(Object.keys(WORK.where).filter(k => k !== c.last), r), what = pick(WORK.goods[to], r), v = 26 + (r() * 14 | 0) + (['cap_clerk', 'cap_change', 'cap_old'].includes(to) ? 12 : 0);
  return say(`${what[0].toUpperCase() + what.slice(1)}. To ${PEOPLE[to].n}, ${WORK.where[to]}. ${v} caps, and ten more if you are quick about it.\n\nWith that on your back the guard lets you up the stairs without a pass.`, ['I will take it', () => { c.job = { to, what, v, day: s.day, t: s.min }; sfx.pick(); return { t: 'Lift with your legs. Everybody says so, and nobody does.', o: [bye] }; }]);
}
function handed(id) { const c = C(), j = c.job, quick = S().min - j.t <= 45; c.job = null; c.jobs++; c.done++; c.last = id; caps(j.v + (quick ? 10 : 0)); G.xp(8); if (c.jobs % 4 === 0) REP.add('amber', 3); return say(`${pick(WORK.thanks)}${quick ? '\n\nAnd it is still warm. Ten extra.' : ''}${c.jobs === 4 && !c.work ? '\n\nThat is your fourth, isn\'t it? Four signatures. Take them to the papers booth in the Waiting Hall.' : ''}`); }

// ---------- evenings ----------
export const form = () => { const s = S(), r = rng(s.day * 71 + 3), i = r() * 4 | 0, up = 1.2 / ROACH[i].x; return ROACH.map((q, k) => (k === i ? up : q.p * (1 - up) / (1 - ROACH[i].p))); };
export const tip = () => { const f = form(); return f.map((v, i) => [v - ROACH[i].p, i]).sort((a, b) => b[0] - a[0])[0][1]; };
export function race() {
  const c = C(), s = S(); if (c.races >= 5) { G.ui.ask('The race table', 'The cockroaches are resting. They have a union, says Filya. Five races a day and not one more.', [['Step back', null]]); return; }
  G.ui.ask('The race table', `Four cockroaches with numbers painted on their backs. Everybody knows somebody who has won.\n\nRace ${c.races + 1} of 5 today. You have ${s.caps} caps.`, [...ROACH.map((q, i) => [`${q.n}: pays ${q.x} times`, () => stake(i)]), ['Step back', null]]);
}
function stake(i) { const s = S(); G.ui.ask(ROACH[i].n, ROACH[i].d, [...[10, 30, 80].filter(v => s.caps >= v).map(v => [`${v} caps`, () => run(i, v)]), [s.caps < 10 ? 'You have no caps to lose' : 'Think about it', null]]); }
export function run(i, v, luck = Math.random()) {
  const c = C(), f = form(), sum = f.reduce((a, b) => a + b, 0); S().caps -= v; c.races++; let k = luck * sum, w = 0; while (w < 3 && (k -= f[w]) > 0) w++; c.win = (c.win || 0) + (w === i ? v * ROACH[i].x : 0); sfx.coin(); show(i, w, v); return w;
}
function show(i, w, v) { // the race itself, about six seconds
  const box = G.ui.pane('The race', `<canvas class="race" width="220" height="92"></canvas><p class="linetext">Your ${v} caps are on ${ROACH[i].n}.</p>`, w === i ? 'Take the winnings' : 'Walk away'), cv = box?.querySelector('canvas'), text = box?.querySelector('p'); if (!cv) return; const x = cv.getContext('2d'), rn = Math.random, pos = [0, 0, 0, 0], v0 = ROACH.map((_, k) => (k === w ? 1 : 0.8 + rn() * 0.13)), wob = ROACH.map(() => rn() * 9); let t = 0;
  const step = () => { if (!cv.isConnected) return; t += 0.04; x.fillStyle = '#2a231d'; x.fillRect(0, 0, 220, 92); for (let k = 0; k < 4; k++) { x.fillStyle = k & 1 ? '#3b4a34' : '#44543b'; x.fillRect(4, 5 + k * 21, 212, 19); x.fillStyle = '#a39b88'; x.fillRect(202, 5 + k * 21, 2, 19); if (t < 0.6) continue; pos[k] = Math.min(1, pos[k] + Math.max(0, v0[k] * 0.0083 * (1 + Math.sin(t * 2.3 + wob[k]) * 0.85))); }
    const lead = Math.max(...pos.filter((_, k) => k !== w)); if (pos[w] < lead && lead > 0.72) pos[w] += (lead - pos[w]) * 0.09; pos.forEach((p, k) => { if (k !== w) pos[k] = Math.min(pos[k], 0.965); const a = 8 + p * 186, b = 14 + k * 21 + Math.sin(t * 9 + k) * 1.4, l = Math.sin(t * 40 + k) > 0 ? 1 : 0; x.fillStyle = '#120d0b'; for (const n of [1, 4, 7]) { x.fillRect(a + n, b - 2 - (n + l & 1), 1, 2); x.fillRect(a + n, b + 5 + (n + l & 1), 1, 2); } x.fillStyle = '#6b3524'; x.fillRect(a, b, 9, 5); x.fillStyle = '#8f4b30'; x.fillRect(a + 1, b, 7, 2); x.fillStyle = k === i ? '#ffe08a' : '#cfc6b0'; x.fillRect(a + 3, b + 1, 3, 3); x.fillStyle = '#120d0b'; x.fillRect(a + 9, b, 2, 1); x.fillRect(a + 9, b + 4, 2, 1); });
    if (pos[w] >= 1) { text.textContent = w === i ? `${ROACH[w].n} wins! ${v * ROACH[i].x} caps to you.` : `${ROACH[w].n} wins. ${ROACH[i].n} is looking at a crumb.`; (w === i ? sfx.quest : sfx.no)(); return; } setTimeout(step, 33); }; step();
}
function read() { const c = C(), s = S(); if (c.read === s.day) return say('One book a day. Otherwise people start having ideas about the others in the queue.'); if (s.rounds < 1) return say('It is one round for the lamp oil. The words are free.'); return say('One round for the lamp oil, and an hour of your time. You may not lick your fingers.', ['Sit down and read', () => { pay(1); c.read = s.day; s.min += 60; s.en = Math.min(100, s.en + 12); G.xp(22 + s.lvl * 2); const t = BOOKS[c.books++ % BOOKS.length]; return say(t); }]); }
function room() { const s = S(); if (s.min < 1080 && s.min > 330) return say('The bed is let until six in the evening. He works nights, and he snores in shifts too. Come back then.'); if (s.rounds < 2) return say('Two rounds a night. I would let you have it for one, but then everybody would be nice to me.'); return say('Two rounds. The sheet was changed this week. The view is the best in the city: you see nothing.', ['Take the bed until morning, 2 rounds', () => { pay(2); sleep(0, ['capital', 'room']); return null; }]); }

// ---------- the people ----------
const shop = id => [SHOPS[id].ask, () => G.shop(id)], first = (id, t) => { const k = id + 'Hi'; if (S().flags[k]) return null; S().flags[k] = 1; return t; };
Object.assign(SHOPS, {
  cap_bar: { n: 'The Last Stop', ask: 'What have you got?', f: 'amber', cut: 0.6, eat: 1, fond: {}, sell: [['tea', 1, 4], ['spirit', 1, 6], ['stew', 1, 3], ['borscht', 1, 2], ['smoked', 1, 3], ['coffee', 1, 1, 12]] },
  cap_soup: { n: "Nyura's pot", ask: 'Something hot, please', f: 'amber', cut: 0.7, eat: 1, fond: {}, sell: [['skewer', 1, 6], ['ukha', 1, 3], ['pie', 1, 3], ['broth', 1, 2], ['loaf', 2, 2], ['lecho', 1, 1, 40]] },
  cap_lamp: { n: 'Lamps and Comfort', ask: 'Show me your things', f: 'amber', cut: 0.6, fond: { record: 1.5, clock: 1.4, bottle: 1.5 }, sell: [['m_lamp', 1, 2], ['m_rug', 1, 1], ['m_lights', 1, 1], ['m_samovar', 1, 1], ['m_fern', 1, 2], ['m_table', 1, 2], ['glass', 4, 3], ['wire', 3, 3], ['elec', 2, 2]] },
  cap_gear: { n: "Rurik's hooks", ask: 'I am going out there', f: 'amber', cut: 0.65, fond: { pelt: 1.4, claw: 1.4, core: 1.2 }, sell: [['filter', 1, 5], ['bigfilter', 1, 2], ['rope', 1, 2], ['medkit', 1, 2], ['bandage', 2, 3], ['firebottle', 2, 2], ['long', 8, 3], ['framepack', 1, 1], ['furcoat', 1, 1], ['hazmat', 1, 1, 12]] },
  cap_old: { n: 'Things From Before', ask: 'Do you buy old things?', f: 'amber', cut: 0.8, fond: { icon: 1.5, medal: 1.6, camera: 1.5, matryoshka: 1.5, oldphoto: 1.6, passport: 1.8, record: 1.4, samobroke: 1.5, umbra: 1.4, comb: 1.3 }, sell: [['record', 1, 1], ['clock', 1, 1], ['toy', 1, 1], ['matryoshka', 1, 1], ['icon', 1, 1, 40]] },
});
const TALK = {
  cap_sidor: () => say(first('sidor', 'Salt up, stories down. Welcome to the capital. Do not call it Monetny Dvor in there, they will think you have a map.\n\nThe street is open to anybody. For the Waiting Hall you need a paper. If you have no money, ask Foma for something heavy.') || pick(['I have driven this road for nine years. The road has never said thank you.', 'They pull the wagon, I hold the lamp. It is about leadership.']), ['Take me to Rynochnaya', () => { G.ui.close(); road('capital'); return null; }]),
  cap_guard: () => { const c = C(); if (c.work) return say(pick(['Work pass. Go on up. Hold the rail, the rail holds nothing.', 'You again. Good. I had a bet that you would come back.'])); if (c.job) return say('Porter? Up you go. Keep left, the ones who come down do not look.'); if (c.pass === S().day) return say('Day pass. Up you go. Midnight, remember.'); return say('Papers.\n\nThe street is for everybody. The stairs are for people with a paper: a pass for the day, or a work pass if you mean to come back.', ...buyDay(), ['How do I get a work pass?', () => say('You work. Foma, further west along the street, has things that need carrying. Four signatures, then you go to the booth in the Waiting Hall. While you carry something I let you up for nothing.')]); },
  cap_foma: () => { const t = first('foma', 'Hands. Good, you have two. Half the city lives upstairs and everything they own comes in down here. Somebody has to be the lift.'); if (t) return say(t, ['What do you have?', offer]); return offer(); },
  cap_clerk: () => { const c = C(), s = S(); if (c.citizen) return say(pick(['Citizen. No queue for you. There is no queue anyway.', 'I have framed the pen you used.'])); if (c.work) return say(pick(['Your work pass is in order. I made it myself, so I should know.', 'Next. Oh. There is nobody behind you. How strange.']), ['How does one become a citizen?', Q.apply]); return say(`Name. Station. Reason for existing.\n\nA work pass costs five rounds and four signatures from people you have carried for. You have ${Math.min(4, c.jobs)} of 4.`, ...(c.jobs >= 4 && s.rounds >= 5 ? [['Here are four signatures and five rounds', () => { pay(5); c.work = 1; sfx.quest(); G.finish('papers'); REP.add('amber', 8); return say('She stamps it. She stamps it again, because she likes the sound.\n\nThere. You exist. The stairs are yours for as long as the lamps burn, and nobody can ask you for two rounds again.'); }]] : c.pass !== s.day ? buyDay() : [])); },
  cap_bar: () => { const c = C(), s = S(), o = [shop('cap_bar')]; if (s.rounds >= 2 && c.heard !== s.day) o.push(['Buy the table a drink, 2 rounds', () => { pay(2); c.heard = s.day; s.buffs.warm = Math.max(s.buffs.warm || 0, 240); s.min += 20; return say(`They move over and make room for you.\n\n"${ROACH[tip()].n}," somebody says into your ear. "At the race table. It has eaten sugar. You did not hear it from me."\n\n${pick(RUMOUR)}`); }]); return say(pick(['The Last Stop. The driver said "all change", and we did.', 'You can sit as long as you drink. You can drink as long as you sit.', 'The mirror came with the carriage. It shows people who got off long ago, if you have had enough.']), ...o); },
  cap_soup: () => say(pick(['The pot has never been empty. Not once in eleven years. I do not know what is at the bottom.', 'You are thin. Everybody from outside is thin.', C().need.food < 40 ? 'Bring me anything you have grown. Anything. I pay well, and I do not ask.' : 'Good week for soup. There are things in it.']), shop('cap_soup')),
  cap_lib: () => { const o = say('Welcome to the reading room. It was the Circle Line, carriage 4417. Now it is Tolstoy to the left and engine manuals to the right.', ['I would like to read', read]); return o; },
  cap_room: () => say(pick(['Rooms. I say rooms. It is a bed with a curtain.', 'That carriage stands on its end. Nobody remembers why, but the top floor has a waiting list.']), ['I need a bed', room]),
  cap_lamp: () => say(pick(['Everything here has stood in somebody\'s home. Now it can stand in yours.', C().need.power < 45 ? 'The lamps blink. It is not me, it is the city. Buy one that burns oil.' : 'A home without a rug is a tunnel.']), shop('cap_lamp')),
  cap_gear: () => say(pick(['You are going down there on purpose? Then buy a rope.', 'I sold a rope to a man on Monday. On Friday he came back and kissed it.', 'I take pelts and claws. Do not tell me about the animal.']), shop('cap_gear')),
  cap_old: () => say(pick(['People carried strange things with them down here. I pay for every one of them.', 'A passport! Do you know what this was? You showed it to a man, and then you were allowed to go to the SEA.', 'Do not touch that. Touch this instead, it is cheaper.']), shop('cap_old')),
  cap_change: () => { const s = S(), n = rate(), t = `${n} caps for one clean round today. ${n - 1} back. ${n > 11 ? 'It is high. When the city is hungry nobody wants caps.' : n < 10 ? 'Good times. People believe in bottle caps again.' : 'An ordinary day.'}\n\nYou carry ${s.caps} caps and ${s.rounds} rounds.`; return say(t, ...(s.caps >= n ? [[`Change ${n} caps for a round`, () => { s.caps -= n; s.rounds++; sfx.coin(); return TALK.cap_change(); }], [`Change all my caps (${many(Math.floor(s.caps / n), 'round')})`, () => { const k = Math.floor(s.caps / n); s.caps -= k * n; s.rounds += k; sfx.coin(); return TALK.cap_change(); }]] : []), ...(s.rounds ? [[`A round for ${n - 1} caps`, () => { s.rounds--; s.caps += n - 1; sfx.coin(); return TALK.cap_change(); }]] : [])); },
  cap_race: () => say(pick(['Four runners, one winner, no refunds.', 'They are fed the same and loved the same. After that it is up to them.', 'If one of them flies it is disqualified. That was a terrible day.']), ['Put money on a cockroach', () => { G.ui.close(); race(); return null; }]),
};
Object.assign(TALK, Q.TALK);
for (const id in FOLK) { LOOKS[id] = FOLK[id].look; PEOPLE[id] = { n: FOLK[id].n, r: FOLK[id].r, talk: g => { days(); const j = C().job; if (C().smug?.to === id) return say('They see what you are carrying, and close the door behind you.', ['Hand it over quietly', () => Q.quietly(id)]); if (j && j.to === id) return say(`That is for me? ${WORK.open[id] || 'Put it down there. No, there.'}`, ['Hand it over', () => handed(id)]); return TALK[id](g); } }; }
LOOKS.cap_wagoner = FOLK.cap_sidor.look; PEOPLE.cap_wagoner = { n: 'Yegorka', r: 'Drives the salt wagon north', talk: () => say(S().flags.capital ? pick(['North again? Hop on.', 'They have a new lamp in the Waiting Hall. Everybody talks about it.']) : 'You have never been? You have never been to the CAPITAL?\n\nThey live on top of each other. There is a carriage standing on its end. There is a man who lets you bet on cockroaches. We leave when you say so.', ['Take me to the capital', () => { G.ui.close(); road('market'); return null; }]) };
LOOKS.cap_pat = { ...FOLK.cap_guard.look, scarf: '#5e2c26' }; PEOPLE.cap_pat = { n: 'Patrol', r: '', talk: () => say(pick(['Keep to the left. No, the other left.', 'Anything without a paper is ours. That is the whole law.', 'I walk this way, and then I walk back. Somebody has to.'])) };
PASSERS.forEach((q, i) => { LOOKS['cap_p' + i] = q.look; PEOPLE['cap_p' + i] = { n: q.n, r: '', talk: () => { const v = C().need, k = Object.keys(v).sort((a, b) => v[a] - v[b])[0]; return say(pick([...q.l, ...CROWDS.any, ...(v[k] < 45 ? CROWDS[k] : CROWDS.good)])); } }; });

// ---------- walking in ----------
const clear = (x, y) => { for (let q = 0; q < 40; q += 2) for (let a = 0; a < 6.28; a += 0.5) { const u = x * T + Math.cos(a) * q, v = y * T + Math.sin(a) * q; if (free(u, v, 6)) return [u / T, v / T]; } return [x, y]; }; // not inside the furniture
export function arrive(id) {
  if (id !== 'capital') return; G.needs = needs; G.dayPass = buyDay; days(); G.quest('papers'); const s = S(), late = s.min >= 1320 || s.min < 330, r = rng(s.day * 19 + 5);
  for (const k in FOLK) { const [x, y] = clear(...near(...FOLK[k].at, 4)); npc(k, x, y, { dir: FOLK[k].dir ?? 0 }); }
  const spots = []; let n = 0; for (let i = 0; i < 6000 && spots.length < (late ? 40 : 132); i++) { const x = 4 + r() * 118, y = 8 + r() * 101, [a, b] = near(x, y, 7) || [0, 999]; if (Math.abs(a - x) + Math.abs(b - y) > 0.01 || !free(x * T, y * T, 6) || G.npcs.some(o => dist(o.x, o.y, x * T, y * T) < 20) || spots.some(o => Math.hypot(o[0] - x, o[1] - y) < 1.3) || (Math.abs(x - 66) < 3 && y > 46 && y < 53) || (x < 9 && y > 59) || quarter(x, y) === 'council' || (Math.abs(x - 98) < 3 && y > 46 && y < 53) || (y > 76 && x > 103)) continue; spots.push([x, y]); npc('cap_p' + (n * 5 + (n / 12 | 0)) % PASSERS.length, x, y, { dir: r() * 4 | 0 }); n++; }
  for (const [k, a, b, m] of CROWDS.walks) for (let i = 0; i < (late ? 0 : m); i++) { const way = stroll(k, a, b), rev = i & 1; if (rev) way.reverse(); const at = way[r() * way.length | 0]; npc('cap_p' + (n++ * 7) % PASSERS.length, ...clear(...at), { way, t: 0, leg: 0 }); }
  if (Q.evening()) for (const y of [77.9, 79.5]) for (const x of [106, 107.2, 109, 110.2, 112, 113.2, 115, 116.2]) if (r() < 0.86) npc('cap_p' + (n++ * 5) % PASSERS.length, x, y, { dir: 1 }); // the audience
  for (const [x, y, d] of [[94.6, 13.4, 2], [105, 13.6, 3]]) npc('cap_p7', ...near(x, y), { dir: d });
  CROWDS.patrols.forEach(([k, a, b], i) => { if (Q.policy('quiet') && i & 1) return; const way = stroll(k, a, b); npc('cap_pat', ...way[r() * way.length | 0], { way, leg: 0, patrol: 1 }); });
  dim(); L.t = 2; L.zone = null;
}
const npc = (id, x, y, o) => G.npcs.push({ id, x: x * T, y: y * T, ax: x * T, ay: y * T, face: o.dir ?? 0, fr: 0, t: range(0, 4), roam: 0, ...o }), L = { t: 2 };
export function tick(dt) {
  if (!here()) return; const c = C(); if (c.day !== S().day) { days(); dim(); } if (c.win) { caps(c.win); c.win = 0; } borders(); Q.watch(dt);
  for (const n of G.npcs) if (n.way && !n.path && !n.go && (n.w = (n.w ?? range(0, 2)) - dt) <= 0) { n.w = n.patrol ? range(1, 3) : range(1, 6); const w = n.way.map(([x, y]) => [x * T, y * T]), i = w.map(q => dist(q[0], q[1], n.x, n.y)).reduce((a, v, k, l) => (v < l[a] ? k : a), 0); n.leg = i > w.length - 3 ? 1 : i < 2 ? 0 : n.leg; n.path = n.leg ? w.slice(0, i).reverse() : w.slice(i + 1); }
  L.t -= dt; if (L.t > 0 || G.ui.isOpen()) return; L.t = range(3.5, 7); const l = G.npcs.filter(n => /^cap_p\d/.test(n.id) && !(n.bt > 0) && dist(n.x, n.y, G.p.x, G.p.y) < 150 && dist(n.x, n.y, G.p.x, G.p.y) > 26); if (l.length) { const n = pick(l), t = PASSERS[+n.id.slice(5)].l.concat(CROWDS.any).filter(q => q.length < 60); bark(n, pick(t), 3.6); }
}
export const wants = id => (id === 'cap_wagoner' && !S().flags.capital) || (here() && (C().job?.to === id || (id === 'cap_foma' && !C().work && !C().job && C().done < DAILY) || (id === 'cap_clerk' && !C().work && C().jobs >= 4 && S().rounds >= 5)));
export const label = u => (u === 'capflap' ? 'What the city needs' : u === 'caprace' ? 'The race table' : Q.label(u));
export function use(u) { const f = u === 'capflap' ? () => { days(); needs(); } : u === 'caprace' ? race : Q.used(u); if (!f) return false; days(); f(); return true; }
