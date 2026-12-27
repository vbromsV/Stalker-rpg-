// Life at the station: who lives there, what they do, what they decide, who comes to the gate and who comes over it.
import { T, dist, range, irange, pick, clamp, hash2, angDiff } from './util.js';
import { ITEMS, RECIPES } from './data/items.js';
import { LINE } from './data/places.js';
import * as REP from './repute.js';
import { PEOPLE, SHOPS } from './data/people.js';
import { FOLK, CORE, JOBS, COUNCIL, HEARD, AIRWAVES, NAMES, ROOMS, PEDLAR } from './data/residents.js';
import { LOOKS } from './maps.js';
import { PROPS } from './art/props.js';
import { G, enter, mapState, free, noise, bark, drop, spawnFoe, hurtFoe, sleep, sees, flash } from './game.js';
import { sfx } from './audio.js';
import { person } from './art/people.js';
import * as ST from './state.js';
import * as CB from './cabins.js';
import { START } from './data/cabins.js';
import { stage } from './maps8.js';

const S = () => G.S, H = () => G.S.h, home = () => mapState('home'), bye = ['Leave', null], many = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
export const NEED = { purifier: 2, fan: 2, growlamp: 1, flood: 1, fish: 1, press: 1 };
export const homeKey = f => 'home' + ['west', 'dorm', 'cistern', 'sick', 'common'].map(k => (f[k] ? '+' + k[0] + k[1] : '')).join('') + (S() ? stage(S()) : '');
const log = t => { const l = S().log; if (!l.includes(t)) l.push(t); if (l.length > 40) l.shift(); };

// ---------- who lives here ----------
export const folk = () => H().folk, who = id => H().folk.find(f => f.id === id);
export const settled = () => [...(S().flags.west ? ['ilya'] : []), ...H().folk.map(f => f.id)]; // everybody Zoya cannot feed from her own beds
export const people = () => ['zoya', 'matvei', 'anya', 'yegor', ...settled()];
const name = id => PEOPLE[id].n, first = id => name(id).split(' ')[0], tale = id => H().tales[id] || 0;
const lvl = f => (f.need ? 2 : 1), jobOf = f => (f.id === 'ilya' ? 'hand' : f.duty || FOLK[f.id].job);
export const workers = job => (H().mood < 25 ? [] : H().folk.filter(f => !f.away && jobOf(f) === job));
export const here = () => settled().filter(id => !who(id)?.away); // not out guarding a caravan
const work = (job, a, b) => workers(job).reduce((n, f) => n + (lvl(f) > 1 ? b : a), 0);
const has = (p, on) => (home().placed || []).some(m => m.p === p && (!on || G.station().run.has(m.id)));
const placed = p => home().placed.filter(m => m.p === p).length;

export function homeStation(st) { // what the people and rooms add to power, air and water
  const f = S().flags, h = H(); st.supply += work('mech', 2, 3) + (f.west && h.mood >= 25 ? 1 : 0) + (h.done.cable ? 2 : 0); st.airNeed += h.folk.length; if (f.cistern) st.water += 8; return st;
}
export const tankMax = () => (S().flags.cistern ? 120 : 60);
export const beds = () => 6 + (S().flags.west ? 4 : 0) + (S().flags.dorm ? 8 : 0) + placed('bunk') * 2;
export const foodNeed = () => { const l = H().law.bowls; let n = settled().length * (l === 0 ? 0.67 : l === 1 ? 1.33 : 1) * (H().law.school === 0 ? 1.1 : 1); const c = workers('cook')[0]; if (c) n *= lvl(c) > 1 ? 0.5 : 0.75; return Math.ceil(n - 0.01); };
export function cosy() { const seen = {}; let n = 0; for (const m of home().placed) { const c = ITEMS['m_' + m.p]?.cosy; if (!c) continue; seen[m.p] = (seen[m.p] || 0) + 1; n += seen[m.p] === 1 ? c : seen[m.p] === 2 ? c / 2 : 0; } return Math.min(30, Math.round(n)); }
export function moodWhy() { // [reason, amount]: shown on the Station page exactly as it is counted
  const s = S(), h = H(), l = h.law, st = G.station(), o = [['Being alive', 45]], add = (t, n) => n && o.push([t, n]);
  add('A nicer home', cosy()); add('Music', work('music', 6, 10)); add('The Long Table', s.flags.common ? 10 : 0); add('Needs that were met', Math.min(8, h.folk.filter(f => f.need).length)); add('Marshal the pig', h.pig && s.day - h.pig <= 2 ? 3 : 0); add('The one in the wall', h.wall.met ? 4 : 0); add('Evenings together', s.day - h.sat <= 2 ? 4 : 0); add('Cabins people are proud of', CB.pride()); add('A candle at the wall', s.day - h.candle <= 1 ? 2 : 0);
  add('Thin soup', l.bowls === 0 ? -6 : 0); add('Full bowls', l.bowls === 1 ? 8 : 0); add('The loudspeakers are quiet', l.three === 1 ? 5 : 0); add('Lessons', l.school === 0 ? 3 : 0); add('Children working', l.school === 1 ? -5 : 0); add('A gun by every bed', l.guns === 0 ? -4 : 0); add('No guns lying about', l.guns === 1 ? 4 : 0); add('Dry weekdays', l.spirit === 0 ? -4 : 0); add('A drink in the evening', l.spirit === 1 ? 6 : 0); add('Strangers get a name', l.wall === 0 ? 4 : 0);
  const no = people().length - beds(); add('People sleep on the floor', no > 0 ? -Math.min(15, no * 4) : 0); add('Stale air', st.airNeed > st.airCap ? -15 : 0); add('Empty bowls', h.hungry ? -25 : 0); add('We lost someone', s.day - (h.lost || -99) <= 5 ? -12 : 0); add('Something else is in the wall', h.wall.other ? -8 : 0); return o;
}
export const moodGoal = () => clamp(moodWhy().reduce((n, [, a]) => n + a, 0), 0, 100);
export const moodWord = m => (m >= 85 ? 'People sing while they work' : m >= 70 ? 'People are content and work harder' : m >= 50 ? 'People get on' : m >= 25 ? 'People are quiet' : 'Nobody wants to get up');
export const mood = n => (H().mood = clamp(H().mood + n, 0, 100));

// Put things in the crates at home. What does not fit lies by the wagon in the morning.
export function stow(id, n) { const st = home().store; if (!st.hc1) { st.hc1 = Array(18).fill(null); START.forEach(([id, n], i) => (st.hc1[i] = { id, n })); } for (const k in st) { const c = st[k], m = ST.stackMax(id); for (let i = 0; i < c.length && n > 0; i++) if (c[i] && c[i].id === id && c[i].n < m) { const q = Math.min(n, m - c[i].n); c[i].n += q; n -= q; } for (let i = 0; i < c.length && n > 0; i++) if (!c[i]) { const q = Math.min(n, m); c[i] = { id, n: q }; n -= q; } } if (n > 0) (G.morning ||= []).push([id, n]); }

// ---------- somebody at the gate ----------
const pool = () => Object.keys(FOLK).filter(id => !H().used.includes(id));
export const waves = () => { const o = { lost: 0, craft: 0, trade: 0, raid: 0 }, r = H().radio; if (r) r.forEach((c, i) => { const w = AIRWAVES[i][1][c][1]; for (const k in w) o[k] += w[k]; }); const g = H().law.gate; if (g === 0) { o.lost += 2; o.raid += 1; } if (g === 1) { o.lost -= 3; o.raid -= 1; } return o; };
const why = () => { const st = G.station(), o = []; if (people().length >= beds()) o.push('There is no free bed.'); if (st.airNeed >= st.airCap) o.push('There is not enough air for one more.'); return o; };
function plea(id) {
  const f = FOLK[id], no = why(), o = [], h = H(); h.gate.seen = S().day;
  if (!no.length) o.push(['Come in', () => { join(id); return { t: f.kid ? 'For real? I can start now. I can start right now.' : { rodion: 'Thank you. Where can I wash my hands?', klavdia: 'Where is the kitchen? Oh, God. That is the kitchen.', timofey: 'What time does the day begin here? ... You mean nobody decides?', varvara: 'Good. Which of these chairs has its back to a wall?', lidia: 'You will not regret it. Take your shoes off, I want to see your feet.', innokenty: 'Then allow me.\n\nHe plays four bars, on the spot, in the draught from the tunnel. Somewhere behind you a hammer stops.', raisa: 'Thank you. Give me the coat. No, now.', semyon: 'Thank you. Thank you. And the gate? You will close the gate?', nikifor: 'Excellent. I shall need a wall, some chalk and one curious person.', dunya: 'You will not be sorry. And if you are, there is no money back.', fyodor: 'He bows, very slightly, like someone who once had to do it often.' }[id] || 'Thank you.', o: [bye] }; }]);
  if (H().food >= 5) o.push(['We have no room. Take food for five days', () => { H().food -= 5; H().used.push(id); H().gate = null; mood(1); unseat(id); return { t: 'The food goes into the coat, close to the body.\n\n"Is it far to the next station that has a light on?"', o: [['Follow the south wall', null]] }; }]);
  o.push(['There is no place for you here', () => { const h = H(); h.used.push(id); h.out.push({ id, day: S().day }); h.gate = null; mood(-3); unseat(id); return { t: 'No argument. People who have walked this far have heard it before.\n\nYegor closes the gate, and stands there a while with his hand on it.', o: [bye] }; }], ['Wait here. I have to think', null]);
  return { t: f.plea + (no.length ? '\n\n(' + no.join(' ') + ' More bunks, or another fan.)' : ''), o };
}
function unseat(id) { G.npcs = G.npcs.filter(n => n.id !== id || !n.guest); }
function join(id) { const h = H(); h.used.push(id); h.folk.push({ id, day: S().day }); h.gate = null; mood(3); G.xp(30); sfx.quest(); const n = G.npcs.find(n => n.id === id); if (n) { n.guest = 0; n.roam = 26; walkTo(n, spot(id)); } G.toast(`${FOLK[id].n} lives here now. ${JOBS[FOLK[id].job].n}.`); if (S().q.knock === 1) G.finish('knock'); if (!S().q.larder) G.quest('larder'); }
function leave(id) { const h = H(); h.folk = h.folk.filter(f => f.id !== id); G.npcs = G.npcs.filter(n => n.id !== id); }
export function bury(id, how) { const h = H(); h.dead.push({ n: `${FOLK[id].n}. ${how}`, day: S().day }); h.lost = S().day; leave(id); }

// ---------- talking to the people who stayed ----------
function resident(id) {
  const f = who(id), d = FOLK[id], h = H(); if (h.gate && h.gate.id === id) return plea(id); if (!f) return { t: '...', o: [bye] };
  const o = [], n = d.need; if (!f.need && !f.asked) { f.asked = 1; return { t: `${d.lines[0]}\n\nThere is one thing, if it is not too much to ask.`, o: [['What is it?', () => ({ t: n.t, o: [["I'll see what I can do", null]] })], bye] }; }
  if (!f.need) { if (n.item && G.count(n.item) >= n.n) o.push([`Give ${n.n > 1 ? n.n + ' × ' : ''}${ITEMS[n.item].n}`, () => { G.takeItem(n.item, n.n); return content(f); }]); else if (n.prop && has(n.prop)) return content(f); else o.push(['What was it you needed?', () => ({ t: n.t + `\n\n(${n.item ? (n.n > 1 ? n.n + ' × ' : '') + ITEMS[n.item].n + ', from your pockets' : ITEMS['m_' + n.prop].n + ', placed anywhere at home'})`, o: [bye] })]); }
  o.push([d.kid ? 'Show me your cabin' : 'About your cabin', () => { G.ui.close(); CB.open(f); return null; }]); if (!d.kid) o.push([`About your work (${JOBS[jobOf(f)].n})`, () => duty(f)]); o.push(bye);
  return { t: pick(d.lines), o };
}
function content(f) { f.need = S().day; mood(3); G.xp(25); sfx.quest(); G.toast(`${FOLK[f.id].n} feels at home and works better`); return { t: FOLK[f.id].need.y, o: [bye] }; }
function duty(f) { const own = FOLK[f.id].job, now = jobOf(f), o = []; for (const j of new Set([own, 'guard', 'garden', 'scav'])) if (j !== now) o.push([`${JOBS[j].n}: ${JOBS[j].d(j === own ? lvl(f) : 1)}`, () => { f.duty = j === own ? null : j; const n = G.npcs.find(n => n.id === f.id); if (n) walkTo(n, spot(f.id)); return { t: j === own ? 'Good. That is what I know.' : j === 'guard' ? 'If you put something in my hands, I will hold it the right way round.' : 'I can learn.', o: [bye] }; }]); o.push(bye); return { t: `Now: ${JOBS[now].n}. ${JOBS[now].d(lvl(f))}${f.need ? '' : ' It would go better with my mind at rest.'}`, o }; }

// ---------- evenings by the samovar ----------
export function samovar() {
  const s = S(), h = H(); if (s.min < 1080 && s.min > 300) { G.ui.ask('Samovar', 'It is warm all day. People gather here after six in the evening.\n\nSit down then, and somebody will sit down beside you.', [['Leave it', null]]); return; }
  if (h.sat === s.day) { G.ui.ask('Samovar', 'You have had your evening. The glasses are washed and stand upside down.', [['Leave it', null]]); return; }
  const all = people().filter(id => (CORE[id] || FOLK[id]).tales[tale(id)]).sort((a, b) => hash2(a.charCodeAt(1) + a.length, s.day, 7) - hash2(b.charCodeAt(1) + b.length, s.day, 7)).slice(0, 5);
  const down = () => { h.sat = s.day; s.min += 55; s.en = Math.min(100, s.en + 18); s.buffs.warm = Math.max(s.buffs.warm || 0, 120); };
  G.ui.list('Who sits down beside you?', 'The tea is black and there is sugar for whoever asks first. An evening takes an hour, and gives you some strength back.', [...all.map(id => ({ face: id, n: name(id), s: ['You hardly know each other', 'You have talked once', 'There is something they want to say'][tale(id)], b: 'Sit', f: () => { G.ui.close(); down(); tell(id); } })), { icon: 'tea', n: 'Nobody in particular', s: 'Listen to the room', b: 'Sit', f: () => { G.ui.close(); down(); sfx.pop(); G.ui.ask('An evening', pick(['Somebody tells the one about the cow on the escalator. Everybody knows it. Everybody waits for the cow.', 'Yegor wins at cards. Yegor always wins at cards. Nobody has ever seen him look at them.', 'For a while nobody says anything, and it is not the bad kind of silence.', 'Anya falls asleep in the middle of a word. Matvei finishes it for her.', 'Zoya counts the glasses, and then she counts them again.']), [['Get up', null]]); } }]);
}
function tell(id) {
  const h = H(), n = tale(id), q = (CORE[id] || FOLK[id]).tales[n]; h.tales[id] = n + 1; G.xp(12 + n * 8); mood(1); const last = n === 2;
  const end = q.o ? q.o.map(([a, r, fx]) => [a, () => { secret(id, fx); return { t: r, o: [['Good night', null]] }; }]) : [['Listen', () => ({ t: pick(['The samovar ticks as it cools. After a while you both get up.', 'You fill the glass again. That seems to be the right answer.', 'Somebody puts another plank on the fire.']), o: [['Good night', null]] })]];
  G.ui.sayAs(id, { t: q.t, o: end }); if (last) G.toast(`${first(id)} trusts you now, and votes as you do`);
}
function secret(id, fx) { // what a confidence is worth
  const h = H(), s = S(); h.done[fx] = s.day; const g = (i, n = 1) => G.give(i, n);
  ({
    burn: () => g('wormwood', 4), jar: () => { g('s_glow', 8); log('Rodion keeps a jar under his bunk. The glowcaps turn towards it. They grow a day faster now.'); }, pot: () => g('borscht', 3), wheel: () => g('elec', 4), key: () => log('Varvara keeps the second key to the gate. She does not miss any more.'), horse: () => g('bandage', 4),
    photo: () => { g('oldphoto'); log('Pasha followed something small down behind the western tiles, to a platform with the lights on. The board said two minutes.'); }, voice: () => { log('Innokenty was the voice in the loudspeakers. He never read out a station called Zarya.'); s.log.includes(ZARYA) || log(ZARYA); }, liner: () => { g('rig'); log("Raisa's brother had his name sewn into a coat. The coat was found hanging in a train with the lights on."); },
    stand: () => { g('m_trap', 3); g('powder', 14); const r = h.raid; if (r) r.n += 2; else h.next = Math.min(h.next, s.day + 3); h.done.hunt = 1; log('The people Semyon ran from are coming for him. He is making something in the workshop.'); }, leave: () => { h.leaving = id; }, letter: () => { g('oldphoto'); log("Nikifor's pupil inside the Ring has sent him the same letter for twenty-three years. The coffee stain is always wet."); }, debt: () => { if (s.rounds >= 10) { s.rounds -= 10; const f = who(id); if (f && !f.need) f.need = s.day; h.done.paid = 1; } else G.toast('You do not have ten rounds. Dunya pretends not to notice.'); }, none: () => 0,
    ringkey: () => { s.flags.ringkey = 1; log('Fyodor guarded the inside of the door to the Ring. One night somebody knocked from behind him. I have his key.'); }, glass: () => { g('wtea', 3); log('Arkady, Zoya\'s husband, drove the last train out. "One stop further than the line goes," he said. "There is a signal, and it is green."'); }, cable: () => log('A live cable runs behind the west wall and down. Somebody has paid our electricity for twenty-three years.'), chair: () => log('The lady in the train showed Anya a drawing of us. There was one chair too many. Anya thinks it is mine.'), bolt: () => { G.S.rounds += 8; G.toast('8 clean rounds', 'round'); log('There is a bolt on the outside of our gate. Some mornings it has been oiled.'); }, path: () => log('Ilya rode a lift to the surface from the Works. Outside, somebody has shovelled a path through the snow.'),
  })[fx]?.();
}
const ZARYA = 'He says the name Zarya in his sleep. In his other voice.';

// ---------- the pantry ----------
export const LARDER = 60;
export function pantry() {
  const s = S(), h = H(), need = foodNeed(), rows = [], ids = [...new Set(s.inv.filter(i => i && ITEMS[i.id].meal).map(i => i.id))].sort((a, b) => ITEMS[a].meal - ITEMS[b].meal);
  for (const id of ids) { const m = ITEMS[id].meal, n = G.count(id), room = Math.floor((LARDER - h.food) / m), k = Math.min(n, room), put = a => () => { G.takeItem(id, a); h.food += a * m; sfx.pop(); if (h.hungry && h.food >= need) h.hungry = 0; pantry(); }; rows.push({ icon: id, n: `${ITEMS[id].n} × ${n}`, s: `${many(m, 'meal')} each`, b: '1', f: put(1), off: k < 1, b2: k > 1 ? 'All' : '', f2: put(k) }); }
  G.ui.list('Pantry', `${many(Math.floor(h.food), 'meal')} of ${LARDER}. ${settled().length ? `${many(settled().length, 'person eats', 'people eat')} from it, ${many(need, 'meal')} a day. It lasts ${need ? many(Math.floor(h.food / need), 'day') : 'for ever'}.` : 'Zoya feeds the four who were here from the start. Everybody who comes after them eats from here.'}`, rows, rows.length ? '' : 'You have no food in your pockets.');
}

// ---------- the one in the wall ----------
export const plateOut = () => S().day >= 4 || H().wall.fed;
export function plate() {
  const s = S(), w = H().wall; if (w.on) { G.ui.ask('A plate', w.other ? 'The food has gone hard. The spoon has been bent double.' : 'It is still there. Nobody comes while you are looking.', [['Leave it', null]]); return; }
  const ids = [...new Set(s.inv.filter(i => i && (ITEMS[i.id].meal || i.id === 'tea')).map(i => i.id))].slice(0, 7), put = id => () => { G.takeItem(id, 1); w.on = id; sfx.pick(); G.toast('You put it down and go away, as one should'); if (!s.q.wall) { G.quest('wall'); } };
  G.ui.list('A plate by the step', w.other ? 'It has been scratched, from underneath. Whatever is in the wall now does not leave buttons.' : w.days ? 'Empty, and licked clean.' : 'It was not here yesterday. There is a crumb on it, and beside it a brass button, polished.', ids.map(id => ({ icon: id, n: ITEMS[id].n, s: 'Leave it here overnight', b: 'Put', f: () => { G.ui.close(); put(id)(); } })), ids.length ? '' : 'You have nothing to put on it.');
}
function wallNight(lines) {
  const s = S(), h = H(), w = h.wall;
  if (w.on) { const good = ITEMS[w.on].meal >= 3; w.on = null; w.fed = s.day; w.days++; w.miss = 0; if (w.other) { w.back = (w.back || 0) + 1; if (w.back >= 3) { w.other = 0; w.back = 0; lines.push('The plate is clean, and there is a button on it. The old one is back.'); s.flags.gift = ['button', 1]; } else lines.push('Something took the food and threw the plate at the wall.'); return; }
    const t = w.days + (good ? 3 : 0), g = t < 3 ? [['button', 1], ['scrap', 3], ['bottle', 2], ['glass', 2], ['wire', 2]] : t < 6 ? [['elec', 2], ['chem', 3], ['s_onion', 3], ['s_beet', 3], ['clock', 1], ['spirit', 1], ['wire', 4]] : [['medal', 1], ['matryoshka', 1], ['filter', 2], ['grip', 1], ['drum', 1], ['round', 4], ['oldphoto', 1], ['tushonka', 2]]; s.flags.gift = pick(g); lines.push(pick(['The plate by your step is empty. Something lies beside it.', 'The plate has been washed. There is something on it.', 'Your boots have been polished, and something was put inside one of them.'])); if (w.met) { let k = 0; for (const q of Object.values(home().soil)) if (q.crop && !q.w && k < 4) { q.w = 1; k++; } if (k) lines.push(`Small wet footprints. ${many(k, 'bed')} had already been watered.`); } return; }
  if (!w.days) return; w.miss++;
  if (w.miss === 2) lines.push('The plate has been turned upside down.');
  else if (w.miss === 4) { const c = Object.values(home().store).flat().filter(i => i && ITEMS[i.id].t === 'mat'); const i = pick(c.length ? c : [null]); if (i) { const n = Math.min(i.n - 1, 6); i.n -= n; if (n > 0) lines.push(`Every chair faces the wall this morning. ${n} ${ITEMS[i.id].n} is missing.`); } else lines.push('Every chair faces the wall this morning.'); }
  else if (w.miss === 6) { s.en = Math.min(s.en, 70); lines.push('Something sat on your chest all night. It weighed as much as a cat, and then more.'); }
  else if (w.miss === 9 && !w.other) { w.other = 1; w.days = 0; lines.push('It is quiet in the wall. Then something moves in there that is much longer than before.'); log('The small one has left the wall. Something else moved in. Food might bring the first one back.'); }
  else if (w.other && w.miss % 3 === 0) { const k = Object.keys(home().soil).filter(k => home().soil[k].crop); if (k.length) { const q = home().soil[pick(k)]; delete q.crop; delete q.d; lines.push('Something has been at the beds. One of them is empty, with long marks in the soil.'); } }
}
function meetDomo() {
  const w = H().wall; w.met = S().day; G.finish('wall'); G.S.flags.gift = 0; G.give('button', 1); G.xp(60); mood(5); log('I met the one who lives in the wall. It has been here longer than the station.');
  return { t: 'It is the size of a cat and made of beard. It holds the plate in both hands, and it does not run.\n\nIt points at you, and at the wagon, and nods. It points at the west wall, and shakes its head for a long time.', o: [['Bow', () => ({ t: 'It bows back, much deeper. Then it puts a button in your hand, folds your fingers around it one by one, and walks into the wall as if there were a door there.', o: [['Good night, grandfather', null]] })], ['What is behind the west wall?', () => ({ t: 'It puts both hands over its eyes. Then it opens them a little and makes a sound, very softly, through its beard.\n\nIt is the chime. The one before the names.', o: [['...', null]] })]] };
}

// ---------- the council ----------
export const councilDue = () => { const h = H(); return !h.vote.done && S().day >= h.vote.day && settled().length > 0; };
const topic = () => { const h = H(); let c = COUNCIL[h.vote.i % COUNCIL.length]; if (c.folk && !h.folk.filter(f => !FOLK[f.id].kid).length) c = COUNCIL[++h.vote.i % COUNCIL.length]; return c; };
export function council() {
  const h = H(), c = topic(); if (c.folk && !h.vote.x) h.vote.x = pick(h.folk.filter(f => !FOLK[f.id].kid)).id; const x = h.vote.x ? first(h.vote.x) : '', fill = t => t.replaceAll('{x}', x), all = people().filter(id => id !== h.vote.x), side = c.o.map(() => []);
  for (const id of all) { let k = c.o.findIndex(o => o.who.includes(id)); if (k < 0) k = Math.floor(hash2(id.length + id.charCodeAt(0), h.vote.i, 3) * c.o.length); side[k].push(id); }
  G.ui.list('The council: ' + c.n, fill(c.t) + '\n\nYour voice counts for two. The ones who trust you change their minds for you.', c.o.map((o, k) => ({ n: fill(o.n), s: `${fill(o.d)} For: ${side[k].map(first).join(', ') || 'nobody'}.`, b: 'Vote', f: () => { const n = side.map((s, j) => s.filter(id => j === k || tale(id) < 3).length); n[k] += 2 + all.filter(id => tale(id) >= 3 && !side[k].includes(id)).length; let win = k; n.forEach((v, j) => { if (v > n[win]) win = j; }); G.ui.close(); decide(c, win, n, k, fill); } })));
}
function decide(c, win, n, mine, fill) {
  const h = H(), s = S(), o = c.o[win]; h.law[c.id] = win; h.vote.done = 1; sfx.quest(); G.xp(20); if (c.id === 'wall' && win === 1) { s.rounds += 6; G.toast('6 clean rounds', 'round'); }
  const x = h.vote.x; if (o.fx === 'exile') h.leaving = x; if (o.fx === 'work') h.food = Math.min(LARDER, h.food + 6); if (o.fx === 'ask') { mood(5); h.food = Math.max(0, h.food - 3); } if (o.fx === 'exile') mood(-5);
  G.ui.ask(fill(o.n), `${n.slice().sort((a, b) => b - a).join(' against ')}. ${win === mine ? 'It goes your way.' : 'You were outvoted.'}\n\n${o.fx === 'ask' ? `${first(x)} says a name nobody has heard, and then a station. Koren. There are children there who did not get out. Nobody says anything. In the morning somebody has filled the sack again and stood it by the gate.` : fill(o.d)}\n\nThe council meets again in a week.`, [['Go home', null]]); h.vote = { day: h.vote.day + 7 > s.day ? h.vote.day + 7 : s.day + 7, i: h.vote.i + 1, done: 0 };
}

// ---------- the transmitter, the wall, the rooms ----------
export function radio() {
  const s = S(), h = H(), o = []; if (!h.mast) { const ok = G.count('elec') >= 2 && G.count('wire') >= 3; o.push([ok ? 'Mend the transmitter (2 Electronics, 3 Copper Wire)' : 'The transmitter is dead. It needs 2 Electronics and 3 Copper Wire', ok ? () => { G.takeItem('elec', 2); G.takeItem('wire', 3); h.mast = 1; sfx.build(); G.xp(30); G.finish('mast'); record(0, []); } : null]); if (!s.q.mast) G.quest('mast'); } else o.push([h.radio ? 'Record a new message' : 'Record a message', () => record(0, [])]);
  if (h.radio) o.push(['Hear your own message', () => { sfx.static(); G.ui.ask('Polynnaya, every hour', '"' + h.radio.map((c, i) => AIRWAVES[i][1][c][0]).join(' ') + '"\n\nIt sounds like somebody older than you.', [['Turn it off', null]]); }]);
  if (h.mast && s.flags.marfa) o.push(['Call Marfa about the caravans', () => { sfx.static(); G.caravans(); }]); o.push(['Turn it off', null]); sfx.static(); G.ui.ask('Radio', h.answer && h.radio ? h.answer : 'Static. Then, for a second, something that is almost a tune. It has a cassette deck, and under the lid a transmitter.', o);
}
function record(i, got) { const [q, o] = AIRWAVES[i]; G.ui.ask(q, i ? '"' + got.map((c, k) => AIRWAVES[k][1][c][0]).join(' ') + '"' : 'The red lamp comes on. Everything within forty kilometres that has a wire and an ear can hear you now.\n\nThink about who you want to come. And who you do not.', o.map(([t], k) => [t, () => { const g = [...got, k]; if (i < 2) { record(i + 1, g); return; } const h = H(); h.radio = g; h.answer = ''; sfx.static(); h.come = Math.min(h.come, S().day + 2); const w = waves(); G.toast(w.craft > w.lost ? 'The message goes out. Somebody with a trade might listen.' : w.lost > 1 ? 'The message goes out. Hungry people will hear it.' : 'The message goes out.'); if (w.raid > 1) G.toast('You may have said too much about the soup.'); }])); }
export function names() {
  const h = H(), s = S(), l = [...NAMES, ...(s.flags.tape ? ['Lev. He recorded everything.'] : []), ...h.dead.map(d => d.n)];
  G.ui.list('The wall', 'Everyone we have lost since the doors closed. There is one line with nothing on it, and somebody has polished it.', [], '', { text: l, foot: h.candle === s.day ? '' : 'Light a candle', f: () => { h.candle = s.day; mood(2); sfx.pop(); names(); } });
}
export function rooms() {
  const h = H(), s = S(), have = k => G.ui.have(k), rows = Object.entries(ROOMS).filter(([k]) => !s.flags[k]).map(([k, r]) => { const ok = Object.entries(r.in).every(([i, n]) => have(i) >= n), west = r.west && !s.flags.west; return { icon: { dorm: 'm_bunk', cistern: 'can', sick: 'bandage', common: 'm_table' }[k], n: r.n, s: r.d, parts: Object.entries(r.in).map(([i, n]) => [i, Math.min(have(i), n), n]), b: h.build ? 'Busy' : west ? 'West Gallery first' : 'Build', off: !ok || h.build || west, f: () => { for (const i in r.in) G.ui.use(i, r.in[i]); h.build = { id: k, left: 2 }; sfx.build(); G.ui.close(); G.toast(`Matvei starts on the ${r.n}. Two nights.`); } }; });
  G.ui.list('What shall we open?', h.build ? `Matvei is working on: ${ROOMS[h.build.id].n}. ${many(h.build.left, 'night')} left.` : 'Matvei has the old drawings on the floor, with a boot on each corner. Materials in your crates count too.', rows, rows.length ? '' : 'There is nothing left to open. "Now we clean," says Matvei.');
}

// ---------- machines that take a night ----------
export const PROC = { still: { in: { pale: 4, bottle: 1 }, out: ['spirit', 4] }, rack: { in: { pale: 6 }, out: ['dried', 6] }, press: { in: { scrap: 3, powder: 4 }, out: ['rev', 45] } };
export function machine(q) { // returns true when it was handled here
  const m = home().placed.find(m => m.id === q.id), s = S(), h = H(); if (!m) return false;
  if (q.p === 'gramo') { if (h.tune === s.day) G.toast('Once a day. The needle is older than you.'); else { h.tune = s.day; s.buffs.warm = Math.max(s.buffs.warm || 0, 150); mood(1); G.toast('A waltz. The station works more slowly for three minutes, and better.'); } sfx.waltz(); return true; }
  if (q.p === 'pigpen') { const fed = h.pig === s.day, food = ['pale', 'potato', 'beet', 'onion'].find(i => G.count(i) >= 3); G.ui.ask('Marshal', `A pig with a good record.\n\n${fed ? 'Fed today, and asleep on his feet.' : 'He looks at you, and then at your pockets.'} Every third day he has been fed there is pork: one of the piglets goes to Rynochnaya, and something else comes back.`, [...(!fed && food ? [[`Give him 3 ${ITEMS[food].n}`, () => { G.takeItem(food, 3); h.pig = s.day; m.fed = (m.fed || 0) + 1; sfx.pig(); G.xp(4); }]] : []), ['Scratch his ear', () => sfx.pig()]]); return true; }
  const r = PROC[q.p]; if (!r) return false; const d = ITEMS['m_' + q.p], [out, n] = r.out, off = NEED[q.p] && !G.station().run.has(m.id);
  if (m.job === 2) { m.job = 0; G.give(out, n); G.xp(5); return true; } if (m.job === 1) { G.ui.ask(d.n, `It is working. ${many(n, ITEMS[out].n, ITEMS[out].n)} by morning.`, [['Leave it', null]]); return true; }
  const ok = Object.entries(r.in).every(([k, a]) => G.ui.have(k) >= a); G.ui.ask(d.n, `${d.d}\n\n${off ? 'There is not enough power to run it.' : `Takes ${Object.entries(r.in).map(([k, a]) => `${a} ${ITEMS[k].n}`).join(' and ')}. Gives ${n} ${ITEMS[out].n} by morning.`}`, [...(ok && !off ? [['Load it', () => { for (const k in r.in) G.ui.use(k, r.in[k]); m.job = 1; sfx.build(); }]] : []), ['Leave it', null]]); return true;
}

// ---------- the morning ----------
export function dawn(lines, bad) {
  const s = S(), h = H(), f = s.flags, hm = home(), up = h.mood >= 70 ? 1.5 : 1, n = settled().length;
  // work done while you slept
  let wet = 0; const wet1 = q => { if (q.crop && !q.w && s.water >= 1) { q.w = 1; s.water--; wet++; } }; for (const m of hm.placed) if (m.p === 'drip') for (const k in hm.soil) { const [x, y] = k.split(',').map(Number); if (Math.abs(x * T + 8 - m.x) < 26 && Math.abs(y * T + 8 - (m.y - 5)) < 26) wet1(hm.soil[k]); }
  let can = Math.round(work('garden', 6, 9) * up); for (const q of Object.values(hm.soil)) if (can > 0 && q.crop && !q.w) { wet1(q); can--; } if (wet) lines.push(`${many(wet, 'bed')} had been watered before you got up.`);
  for (const w of workers('scav')) { const got = {}, k = Math.round((lvl(w) > 1 ? 4 : 2) * up); for (let i = 0; i < k; i++) { const [id, a, b] = pick([['scrap', 2, 4], ['wood', 1, 3], ['cloth', 1, 2], ['wire', 1, 2], ['glass', 1, 2], ['chem', 1, 1], ['elec', 1, 1], ['bottle', 1, 2]]); got[id] = (got[id] || 0) + irange(a, b); } for (const i in got) stow(i, got[i]); lines.push(`${first(w.id)} came home with ${Object.entries(got).map(([i, n]) => `${n} ${ITEMS[i].n}`).join(', ')}.`); }
  CB.dawn(lines); for (const w of workers('tailor')) if (lvl(w) > 1 || s.day % 2) { stow('bandage', 1); stow('cloth', 2); lines.push(`${first(w.id)} left a bandage and 2 Cloth in the crate.`); }
  for (const w of workers('chem')) if (lvl(w) > 1 || s.day % 2) { const g = s.day % 4 < 2 ? ['powder', 5] : ['filter', 1]; stow(...g); lines.push(`${first(w.id)} left ${g[1]} ${ITEMS[g[0]].n} in the crate.`); }
  const c = Math.round(work('trade', 10, 18) * up * (h.done.paid ? 1.5 : 1)); if (c) { s.caps += c; lines.push(`${first(workers('trade')[0].id)} pays you ${c} caps.`); } const t = work('teach', 9, 16) + (h.law.school === 0 ? 7 : 0); if (t) G.xp(t); if (h.law.school === 1) { stow('scrap', 3); stow('wire', 1); } const med = work('medic', 15, 25) + (f.sick ? 10 : 0); if (med) s.rad = Math.max(0, s.rad - med);
  for (const m of hm.placed) { if (m.job === 1) { m.job = 2; lines.push(`${ITEMS['m_' + m.p].n}: ${PROC[m.p].out[1]} ${ITEMS[PROC[m.p].out[0]].n} ready.`); } if (m.p === 'pigpen' && m.fed >= 3) { m.fed = 0; stow('pork', 2); lines.push('One of the piglets has been traded. 2 Pork in the crate. Marshal has not been told.'); } }
  if (h.done.jar) for (const q of Object.values(hm.soil)) if (q.crop === 'glowcap' && q.d === 1) q.d = 2;
  // food
  if (n) { const need = foodNeed(); if (h.food >= need) { h.food -= need; h.hungry = 0; lines.push(`${many(need, 'meal')} eaten. ${Math.floor(h.food)} left in the pantry.`); } else { h.food = 0; h.hungry++; lines.push('The pantry is empty. People went to bed hungry.'); if (h.hungry >= 3) quit('left at night, with the good blanket. There was nothing to eat.', lines); } }
  // mood creeps towards what the station deserves
  const goal = moodGoal(); h.mood += clamp((goal - h.mood) * 0.3, -9, 9); if (h.mood < 22 && Math.random() < 0.3) quit('packed a bag and walked east. Nobody asked why.', lines);
  if (h.leaving) { const id = h.leaving; h.leaving = null; if (who(id)) { h.used.push(id); lines.push(`${first(id)} is gone. The bunk is made.`); leave(id); } }
  if (h.build && --h.build.left <= 0) { f[h.build.id] = 1; lines.push(`Matvei wakes you. "Come and see." The ${ROOMS[h.build.id].n} is open.`); h.build = null; G.xp(60); if (s.q.roof === 1) G.finish('roof'); }
  // the ones we sent away
  for (const o of h.out.filter(o => s.day - o.day === 2)) if (hash2(o.day, o.id.length, 5) < 0.6) { h.dead.push({ n: `${FOLK[o.id].n}. We said there was no place.`, day: s.day }); mood(-6); lines.push(`A caravan found ${FOLK[o.id].n} at kilometre two, sitting down. Zoya has already written the name on the wall.`); }
  if (h.law.three === 0) { s.en = Math.max(20, s.en - 10); if (s.day % 3 === 0 && h.heard < HEARD.length) { log('Three in the morning. ' + HEARD[h.heard++]); lines.push('Something was written down at three. It is in your notes.'); } }
  wallNight(lines); if (f.west && !s.q.roof) G.quest('roof');
  // who is coming?
  const w = waves(); if (h.gate && s.day - h.gate.day >= 3) { h.used.push(h.gate.id); h.out.push({ id: h.gate.id, day: s.day }); lines.push(`${FOLK[h.gate.id].n} got tired of waiting at the gate, and walked on.`); h.gate = null; h.come = s.day + 2; }
  if (!h.gate && s.q.air === 2 && s.flags.gate && s.day >= h.come && pool().length) { const craft = ['mech', 'chem', 'medic', 'tailor', 'cook', 'trade'], p = pool(), a = w.craft > w.lost ? p.filter(id => craft.includes(FOLK[id].job)) : w.lost > w.craft ? p.filter(id => !craft.includes(FOLK[id].job)) : p; h.gate = { id: pick(a.length ? a : p), day: s.day }; h.come = s.day + clamp(4 - Math.floor((Math.max(0, w.lost) + Math.max(0, w.craft)) / 2), 2, 4); if (w.lost < 0) h.come += 3; lines.push(`Somebody is sitting by the gate. ${FOLK[h.gate.id].n}, from ${FOLK[h.gate.id].from}.`.replace('from does not say', 'who does not say where from').replace('from silence', 'who says nothing else')); if (!s.q.knock) G.quest('knock'); if (h.radio) h.answer = `Static. Then a stranger's voice: "${pick(['...is it true about the soup...', '...Polynnaya, we are three, we have a cart...', '...tell my sister I am walking...', '...how do you spell Polynnaya...'])}" It has a cassette deck, and a transmitter under the lid.`; }
  h.pedlar = 0; if (s.flags.gate && s.day >= 5 && s.day >= h.trader) { h.pedlar = 1; h.trader = s.day + clamp(5 - Math.max(0, w.trade), 2, 5); SHOPS.dyoma.sell = null; lines.push('Dyoma the Pedlar has put his pack down on the platform. He stays until tomorrow.'); } stock();
  if (councilDue()) lines.push('The council meets today. Zoya has the list.');
  raidDawn(lines, w); if (bad) mood(-2);
}
function quit(how, lines) { const h = H(), f = h.folk.filter(f => tale(f.id) < 3).pop(); if (!f) return; lines.push(`${first(f.id)} ${how}`); leave(f.id); }
function stock() { const d = S().day, sh = SHOPS.dyoma; if (!H().pedlar) return; sh.sell = PEDLAR.pool.map(([id, n], i) => [hash2(i, H().trader, 4), id, n]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, id, n]) => [id, n, ITEMS[id].t === 'place' ? 1 : 2]); }

// ---------- raids: three days' warning ----------
const raidOn = () => !H().calm && S().flags.gate && settled().length > 0;
function raidDawn(lines, w) {
  const s = S(), h = H(), r = h.raid; if (!raidOn()) { if (r) { h.raid = null; if (s.q.siege === 1) s.q.siege = 0; } h.next = Math.max(h.next, s.day + 6); return; }
  if (!r && s.day >= h.next - 3) { const n = clamp(3 + Math.floor(h.raids * 1.4) + Math.max(-1, Math.round(w.raid / 2)) + (h.done.hunt === 1 ? 2 : 0) - (h.done.key ? 1 : 0), 3, 11); h.raid = { day: s.day + 3, n }; const pals = REP.friends().slice(0, Math.max(0, Math.min(2, n - 2))); h.raid.n -= pals.length; for (const f of pals) lines.push(`${LINE[f].n} has sent word: some of theirs will walk the tunnel that night. One raider less to count.`); if (h.done.hunt === 1) h.done.hunt = 2; lines.push(pick(['A boot hangs from the gate this morning, cut in half. Yegor knows what it means. They come in three days.', 'Somebody has painted a line across the rails, and a number: three.', 'A boy came to the gate, said "three days", and ran.'])); s.q.siege = 0; G.quest('siege'); }
  else if (r && r.day - s.day === 2) lines.push('Two days until the raiders come. ' + (h.wall.met ? `Something has laid out ${r.n} buttons in a row on your step.` : 'Yegor is counting cartridges.'));
  else if (r && r.day - s.day === 1) lines.push('Tomorrow evening. Nobody says it out loud.'); else if (r && r.day === s.day) lines.push('They come tonight, at nine. Be home.'); else if (r && r.day < s.day) h.raid = null;
}
export const strength = () => { const h = H(), g = guards(); return { guards: g.length, bags: Math.min(4, placed('bags')), flood: Math.min(2, home().placed.filter(m => m.p === 'flood' && G.station().run.has(m.id)).length), traps: Math.min(6, placed('trap')), law: h.law.guns === 0 ? 2 : 0 }; };
const guards = () => ['yegor', ...workers('guard').map(f => f.id)];
export const tonight = () => H().raid && H().raid.day === S().day && raidOn();
function missed(asleep) { // fought without you
  const h = H(), s = S(), q = strength(), us = q.guards * 2 + q.bags + q.flood * 1.5 + q.traps * 0.4 + q.law * 1.2, them = h.raid.n * 1.15, held = us * range(0.8, 1.25) >= them; return aftermath(held, held ? 0.12 : 0.5, asleep ? 'You slept through it, they tell you.' : 'You were not here.');
}
function aftermath(held, risk, lead) {
  const h = H(), s = S(), lines = [lead], r = h.raid; h.raid = null; h.raids++; h.next = s.day + irange(9, 12) - clamp(waves().raid, -2, 2); if (s.q.siege === 1) held ? G.finish('siege') : (s.q.siege = 2); G.raid = null; if (h.done.key) risk *= 0.8; if (s.flags.sick || workers('medic').length) risk *= 0.35;
  const cand = h.folk.filter(f => !FOLK[f.id].kid && (jobOf(f) === 'guard' || !held)); if (cand.length && Math.random() < risk) { const f = pick(cand); bury(f.id, `The night of day ${s.day}.`); lines.push(`${FOLK[f.id].n} is dead. The name is on the wall before the samovar has gone cold.`); mood(-8); }
  if (held) { const c = 12 + r.n * 5; s.rounds += r.n; s.caps += c; mood(6); G.xp(30 + r.n * 12); lines.push(`They left ${many(r.n, 'clean round')} and ${c} caps in their pockets.`, 'Nobody goes to bed for a while. Somebody lights the samovar.'); }
  else { const f = Math.floor(h.food * 0.5); h.food -= f; let took = 0; for (const c of Object.values(home().store)) c.forEach((i, k) => { if (i && ITEMS[i.id].t === 'mat' && Math.random() < 0.4) { const n = Math.ceil(i.n / 2); i.n -= n; took += n; if (!i.n) c[k] = null; } }); mood(-8); lines.push(`They took ${many(f, 'meal')} from the pantry and ${many(took, 'thing')} from the crates.`, 'Then they went. There will be others.'); }
  return lines;
}
const POST = [[54.6, 29.4], [54.6, 32.1], [52, 30.6], [56.2, 27.2], [50.6, 28.9], [51, 32.2]];
function begin() {
  const h = H(), s = S(), r = h.raid; G.raid = { boss: 'Raiders', hp: r.n, max: r.n, left: r.n, t: 0, wave: 0, down: [] }; sfx.bell(); G.shake = 3; const g = guards(), more = h.law.guns === 0 ? people().filter(id => !g.includes(id) && !FOLK[id]?.kid && id !== 'anya' && id !== 'zoya').slice(0, 2) : [];
  const posts = [...home().placed.filter(m => m.p === 'bags' && m.x > 40 * T && m.y > 26 * T).flatMap(m => [[m.x / T - 1.5, m.y / T - 0.1], [m.x / T - 0.4, m.y / T - 0.9]]).filter(([x, y]) => free(x * T, y * T)), ...POST];
  G.npcs = [...g, ...more].slice(0, 6).map((id, i) => { const p = posts[i], hp = 90 + (who(id)?.need ? 30 : 0); return { id, x: p[0] * T, y: p[1] * T, ax: p[0] * T, ay: p[1] * T, face: 2, fr: 0, t: 9, guard: 1, hp, max: hp, cd: range(0.5, 1.6), aim: 0 }; }); G.toast('They are at the gate! Zoya bars the door to the living quarters.');
}
function wave(n) { const r = G.raid; for (let i = 0; i < n; i++) { const f = spawnFoe('bandit', (60.2 + (i % 3) * 0.9) * T, (29.2 + (i % 4)) * T); f.st = 'hunt'; f.raid = 1; f.t = 9; f.tx = G.p.x; f.ty = G.p.y; f.sum = 1; f.cd = range(0.8, 2.2); f.v = 46 + range(0, 12); } r.left -= n; r.wave++; }
function raid(dt) {
  const r = G.raid, foes = G.foes.filter(f => f.raid); r.t += dt; r.hp = r.left + foes.length;
  if (r.left > 0 && (r.wave === 0 ? r.t > 2.5 : foes.length === 0 || r.t > 24 * r.wave)) { sfx.gate(); wave(r.wave === 0 ? Math.ceil(r.max * 0.6) : r.left); }
  for (const f of foes) { let b = G.p, bd = dist(f.x, f.y, G.p.x, G.p.y); for (const n of G.npcs) if (n.guard && n.hp > 0) { const d = dist(f.x, f.y, n.x, n.y); if (d < bd * 0.8) { bd = d; b = n; } } f.at = b; f.glare = 0; f.slow = Math.max(0, (f.slow || 0) - dt); for (const q of G.props) { if (q.p === 'flood' && q.on) { const a = Math.atan2(f.y - q.y, f.x - q.x); if (dist(f.x, f.y, q.x, q.y) < 240 && Math.abs(angDiff(a, 0)) < 0.5) f.glare = 1; } if (q.p === 'trap' && f.slow <= 0 && Math.abs(f.x - q.x) < 9 && Math.abs(f.y - q.y + 4) < 7) { f.slow = 2.2; hurtFoe(f, 15, 0, 20); const m = home().placed.find(m => m.id === q.id); if (m && (m.uses = (m.uses ?? 6) - 1) <= 0) G.scrapProp(q, m); } } }
  for (const n of G.npcs) { if (!n.guard) continue; if (n.hp <= 0) { if (!n.down) { n.down = 1; r.down.push(n.id); bark(n, 'I am hit!', 3); } continue; } shootAt(n, foes, dt); }
  if (r.left <= 0 && !foes.length && r.wave) { const hit = r.down.filter(id => FOLK[id]).length, lines = aftermath(true, hit ? 0.3 : 0, r.down.length ? `The gate held. ${r.down.map(first).join(' and ')} ${r.down.length > 1 ? 'were' : 'was'} hit.` : 'The gate held. Nobody was hit.'); G.ui.summary('Quiet again', lines, () => { populate(); G.paused = false; }); }
}
export function shootAt(n, foes, dt) { // somebody from home with a gun, choosing for themselves
  n.cd -= dt; let b = null, bd = 200; for (const f of foes) { const d = dist(n.x, n.y, f.x, f.y); if (d < bd && sees(n.x, n.y - 4, f.x, f.y - 4)) { bd = d; b = f; } } if (!b) return; n.aim = Math.atan2(b.y - n.y, b.x - n.x); n.face = Math.abs(Math.cos(n.aim)) > 0.7 ? (Math.cos(n.aim) > 0 ? 2 : 3) : Math.sin(n.aim) > 0 ? 0 : 1; if (n.cd <= 0) { const l = H().law.spirit, sp = (who(n.id)?.need || H().done.key ? 0.09 : 0.14) * (l === 0 ? 0.6 : l === 1 ? 1.5 : 1), a = n.aim + range(-sp, sp); n.cd = range(1.2, 2.3); G.shots.push({ x: n.x + Math.cos(a) * 9, y: n.y + Math.sin(a) * 6, a, v: 400, dmg: 9, life: 0.75, me: 1, ally: 1 }); flash(n.x + Math.cos(a) * 12, n.y + Math.sin(a) * 8, 90, '#efb85a', 0.9, 0.08); sfx.shot(); }
}
export function raidLost() { return H().raid && G.raid ? aftermath(false, 0.55, 'The gate did not hold.') : null; }
export const fightGoing = () => !!G.raid;

// ---------- where people are during the day ----------
const WORK = { garden: [[19.2, 9.4], [25, 9.6]], cook: [[40.9, 22.7]], mech: [[52.4, 8.8]], guard: [[56, 29.3], [55.4, 32.2], [53.8, 31.8]], medic: [[50.4, 42.2]], scav: [[47, 32.4], [45.6, 29.3]], tailor: [[40.6, 41.6]], music: [[36.7, 24.7]], chem: [[48.4, 9.6]], teach: [[31.2, 24.9]], trade: [[50.6, 24.6]], hand: [[11, 20]] };
const EVE = [[46.3, 23.7], [49.8, 22.9], [47.4, 25], [43.2, 24.9], [32, 24.7], [35.7, 24.9], [33.1, 25.7], [37.2, 24.9], [30.6, 24.5], [51, 23.8], [45.3, 25.8], [34.7, 22], [38.3, 23.2]], BED = [[40, 40.4], [43, 40.4], [50, 40.4], [41.5, 40.8], [48.4, 40.8], [51.8, 41]];
const slotNow = () => (S().min < 1080 ? 'work' : S().min < 1350 ? 'eve' : 'bed');
function spot(id) { const all = settled(), i = all.indexOf(id), t = slotNow(); if (t === 'eve' && jobOf(who(id) || { id }) !== 'guard') return EVE[i % EVE.length]; if (t === 'bed' && jobOf(who(id) || { id }) !== 'guard') return BED[i % BED.length]; const j = jobOf(who(id) || { id }), w = j === 'medic' && S().flags.sick ? [[59.4, 42]] : WORK[j], same = all.filter(o => jobOf(who(o) || { id: o }) === j); return w[Math.max(0, same.indexOf(id)) % w.length]; }
function put(id, x, y, o = {}) { const n = { id, x: x * T, y: y * T, ax: x * T, ay: y * T, face: irange(0, 3), fr: 0, t: range(0, 4), roam: 26, ...o }; for (let r = 0; r < 60 && !free(n.x, n.y); r += 4) for (let a = 0; a < 6.28; a += 0.5) if (free(x * T + Math.cos(a) * r, y * T + Math.sin(a) * r)) { n.x = n.ax = x * T + Math.cos(a) * r; n.y = n.ay = y * T + Math.sin(a) * r; break; } G.npcs.push(n); return n; }
export function populate() { // called every time you come home
  const h = H(), s = S(); G.npcs = G.npcs.filter(n => ['zoya', 'matvei', 'anya', 'yegor', 'cat'].includes(n.id) && !n.guard); if (!G.npcs.some(n => n.id === 'yegor')) for (const n of G.map.npcs) if (['yegor', 'matvei', 'anya', 'zoya', 'cat'].includes(n.id) && !G.npcs.some(o => o.id === n.id)) G.npcs.push({ ...n, ax: n.x, ay: n.y, face: 0, fr: 0, t: 1, cat: n.id === 'cat' });
  h.slot = slotNow(); if (h.slot === 'bed' && !s.flags.nobed) { for (const id of here()) if (jobOf(who(id) || { id }) === 'guard') put(id, ...spot(id)); } else for (const id of here()) put(id, ...spot(id));
  if (h.gate) put(h.gate.id, 58.8, 29.4, { guest: 1, roam: 0, face: 3, dir: 3 }); if (h.pedlar) { stock(); put('dyoma', 38.6, 26, { roam: 10 }); } if (G.morning) { for (const [id, n] of G.morning) drop(id, n, 21.4 * T, 19.2 * T); G.morning = null; }
}
export function walkTo(n, [x, y]) { // find a way round pillars and furniture
  const m = G.map, W = m.w, a = (n.x >> 4) + ((n.y - 2) >> 4) * W, b = Math.floor(x) + Math.floor(y) * W, prev = new Int32Array(W * m.h).fill(-1), q = [a]; prev[a] = a; let end = a, bd = 1e9;
  for (let h = 0; h < q.length; h++) { const i = q[h], X = i % W, Y = (i / W) | 0, d = Math.hypot(X - (b % W), Y - ((b / W) | 0)); if (d < bd) { bd = d; end = i; if (!d) break; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = X + u, B = Y + v, k = A + B * W; if (A < 0 || B < 0 || A >= W || B >= m.h || prev[k] >= 0 || !free(A * T + 8, B * T + 10, 4)) continue; prev[k] = i; q.push(k); } }
  const p = []; for (let i = end; i !== a; i = prev[i]) p.push([(i % W) * T + 8, ((i / W) | 0) * T + 10]); n.path = p.reverse(); n.ax = (end % W) * T + 8; n.ay = ((end / W) | 0) * T + 10; n.go = null;
}
export function tick(dt) { // every frame at home
  CB.tick(dt); if (G.morning && !G.paused && !G.raid) { const m = G.morning; G.morning = null; for (const [id, n] of m) G.give(id, n); } // no room in the crates: into the pack, or on the floor
  const s = S(), h = H(); const st = (G.stT = (G.stT || 0) - dt) <= 0 ? ((G.stT = 0.5), G.station()) : null; if (st) for (const q of G.props) { if (q.placed) { q.on = st.run.has(q.id) || !(NEED[q.p] || q.p === 'dieselgen'); if (PROC[q.p]) { q.job = home().placed.find(m => m.id === q.id)?.job || 0; q.on = q.job === 1; } } if (q.p === 'plate') q.full = h.wall.on ? 1 : 0; }
  if (G.raid) { raid(dt); return; }
  if (tonight()) { if (s.min >= 1200 && h.rung !== s.day) { h.rung = s.day; sfx.bell(); G.toast('Yegor rings the bell. One hour.'); } if (s.min >= 1260) { begin(); return; } }
  if (h.slot !== slotNow()) { h.slot = slotNow(); for (const id of here()) { const n = G.npcs.find(n => n.id === id); if (n) n.wait = range(0, 9); else if (h.slot !== 'bed') put(id, ...spot(id)); } }
  for (const n of [...G.npcs]) { if (n.wait != null && (n.wait -= dt) <= 0) { n.wait = null; walkTo(n, spot(n.id)); } if (h.slot === 'bed' && FOLK[n.id] && !n.guest && !n.path && n.wait == null && jobOf(who(n.id) || { id: n.id }) !== 'guard' && dist(n.x, n.y, G.p.x, G.p.y) > 30) G.npcs.splice(G.npcs.indexOf(n), 1); }
  G.gossip = (G.gossip ?? 12) - dt; if (G.gossip <= 0) { G.gossip = range(14, 30); const n = pick(G.npcs.filter(n => FOLK[n.id] && !n.guest && dist(n.x, n.y, G.p.x, G.p.y) < 170)); if (n) bark(n, pick(h.hungry ? ['Is there any bread?', 'I am fine. I am fine.', 'Water it is, then.'] : h.raid ? ['Did you hear that?', 'Where do I stand?', 'Three days. Two. One.'] : h.slot === 'eve' ? ['Move up a bit.', 'Sing the other one.', 'Who had my glass?', 'Tell it again.'] : ['Mind your feet.', 'Who moved my chair?', 'Is it Tuesday?', 'Pass me that. No, that.', 'Somebody is humming.']), 3); }
  // it comes out when the lamps are low, if it likes you
  const w = h.wall; if (w.on && w.days >= 4 && !w.met && !w.other && s.min > 1340 && !G.npcs.some(n => n.id === 'domo') && dist(G.p.x, G.p.y, 19.4 * T, 19 * T) > 60) put('domo', 19.9, 19.6, { roam: 0, domo: 1 });
}
export function wants(id) { const h = H(); if (!h) return false; if (h.gate?.id === id) return h.gate.seen !== S().day; if (id === 'domo') return true; if (id === 'zoya') return councilDue(); const f = who(id); if (!f) return false; const n = FOLK[id].need; return !f.asked || (!f.need && (n.item ? G.count(n.item) >= n.n : has(n.prop))); }

// ---------- hook the new people into the old conversations ----------
for (const id in FOLK) { PEOPLE[id] = { n: FOLK[id].n, r: '', talk: () => { PEOPLE[id].r = who(id) ? JOBS[jobOf(who(id))].n : { varvara: 'Does not say where from', fyodor: 'Says nothing else' }[id] || 'From ' + FOLK[id].from; return resident(id); } }; LOOKS[id] = FOLK[id].look; }
PEOPLE.domo = { n: 'Someone', r: 'Lives in the wall', talk: () => { const r = meetDomo(); G.npcs = G.npcs.filter(n => n.id !== 'domo'); return r; } };
PEOPLE.dyoma = { n: PEDLAR.n, r: 'Here today', shop: 'dyoma', talk: () => ({ t: pick(PEDLAR.lines), o: [['Open the pack', () => G.shop('dyoma')], bye] }) }; LOOKS.dyoma = PEDLAR.look; SHOPS.dyoma = { n: "The pedlar's pack", sell: null, cut: 0.6 };
export const extend = (id, fn) => { const t = PEOPLE[id].talk; PEOPLE[id].talk = g => { const n = t(g); if (n && n.o[n.o.length - 1]?.[0] === 'Leave') { const x = fn(); if (x) n.o.splice(n.o.length - 1, 0, ...x); } return n; }; };
{ const t = PEOPLE.zoya.talk; PEOPLE.zoya.talk = g => (councilDue() && S().q.soil === 2 ? { t: 'Everybody is here, and nobody agrees. Good. That is how it should be.\n\nShall we begin?', o: [['Open the council', () => { G.ui.close(); council(); return null; }], ['Something else', () => t(g)]] } : t(g)); }
extend('matvei', () => (S().q.air === 2 ? [['What more can we open here?', () => { G.ui.close(); rooms(); return null; }]] : null));
extend('yegor', () => { const h = H(), r = h.raid; return r ? [['How do we stand?', () => { const q = strength(); return { t: `${r.day === S().day ? 'Tonight at nine.' : r.day - S().day === 1 ? 'Tomorrow at nine in the evening.' : 'In ' + (r.day - S().day) + ' days, at nine in the evening.'} I count ${r.n} of them.\n\nOn our side: you, ${many(q.guards, 'guard')}${q.law ? ' and two who were given a gun' : ''}. Sandbags: ${q.bags} of 4. Searchlights that have power: ${q.flood} of 2. Traps: ${q.traps} of 6.\n\nThey come through the gate. Put the bags where you want to stand, and point your mind east.`, o: [bye] }; }]] : null; });
if (typeof window !== 'undefined') window.__home = { H, dawn, begin, populate, tick, aftermath, council, rooms, missed };
export { missed, begin, first, tale, jobOf, lvl, many, FOLK, JOBS, COUNCIL, ROOMS };
