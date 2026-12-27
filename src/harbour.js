// Life at Rybachya: pots hung in the water, the weighing in the evening, and the boat that goes out after the bell.
import { pick, rng } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE } from './data/people.js';
import { BAIT, KG, KINDS, LIKES, NEAR, ODD, OUT, POTS, RECORD, RIVALS, SWIM, TIDE } from './data/harbour.js';
import { G, propArt } from './game.js';
import { high } from './maps5.js';
import { sfx } from './audio.js';
import * as CW from './crowd.js';
import * as REP from './repute.js';

const S = () => G.S, here = () => G.map?.id === 'rybachya', many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, now = () => S().day * 1440 + S().min, kilo = v => `${v.toFixed(1)} kg`, low1 = id => ITEMS[id].n.toLowerCase();
const Z = () => { const s = S(), b = s.hbr; if (b.day !== s.day) { settle(); if (b.trip) b.trip = null; b.day = s.day; } return b; };
const lots = l => Object.entries(l.reduce((o, id) => ({ ...o, [id]: (o[id] || 0) + 1 }), {})).map(([id, n]) => (n > 1 ? `${n} × ` : '') + ITEMS[id].n).join(', ');
const draw = (w, r = Math.random) => { let t = r() * Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) if ((t -= w[k]) < 0) return k; return Object.keys(w)[0]; };
export const weigh = (id, r = Math.random, up = 1) => { const [a, b] = KG[id]; return Math.round((a + (b - a) * r() ** 1.7) * up * 10) / 10; }; // most are small

// ---------- the tag: the heaviest fish you have landed and not weighed yet ----------
const tagKg = () => { const t = S().hbr.tag; return t ? Math.round(t.kg * 0.9 ** (S().day - t.day) * 10) / 10 : 0; }; // it dries, and gets lighter
export function landed(id, kg = KG[id] ? weigh(id) : 0) { if (kg < 1 || kg <= tagKg()) return kg; S().hbr.tag = { id, kg, day: S().day }; if (kg >= 2) G.toast(`${kilo(kg)}. The heaviest you have for the scale`, id); return kg; }

// ---------- pots ----------
export const odds = (spot, bait, up) => { const o = {}; for (const k in SWIM[spot]) o[k] = SWIM[spot][k] * (LIKES[BAIT[bait]][k] ?? 1) * ((up ? TIDE.high : TIDE.low)[k] ?? 1); return o; };
export function haul(i, p, hours, r = Math.random) { // what is in it by now
  const [spot] = POTS[i], l = [], o = odds(spot, p.bait, p.up), n = hours < 4 ? 0 : hours < 10 ? (r() < 0.6 ? 1 : 0) : hours > 80 ? 0 : 2 + (r() < 0.55 ? 1 : 0) + (r() < 0.2 ? 1 : 0) + (p.bait === 'pork' ? 1 : 0); for (let k = 0; k < n; k++) { const id = draw(o, r); l.push([id, weigh(id, r)]); if (id === 'som') break; } // a catfish leaves no room for anybody else
  const odd = hours >= 10 && r() < 0.14 ? draw(Object.fromEntries(ODD), r) : null; return { l, odd };
}
const hours = p => (now() - p.t) / 60, baits = () => Object.keys(BAIT).filter(id => G.count(id) > 0);
function show(i) { const q = G.props.find(q => q.id === 'fpot' + i); if (q) q.art = propArt(S().hbr.pots[i] ? 'rpostF' : 'rpost'); }
const book = i => { const m = S().hbr.notes[POTS[i][0]], l = m ? Object.keys(m) : []; return l.length ? '\n\nWhat you have learnt here: ' + l.map(k => `${KINDS[k]} brought ${Object.entries(m[k]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => low1(id)).join(' and ')}`).join('; ') + '.' : ''; };
export function pot(i) {
  const b = Z(), p = b.pots[i], [, name, , , water] = POTS[i], tide = `The water is ${high(S()) ? 'high' : 'low'} today.`;
  if (p) { const h = hours(p), t = h < 4 ? 'The line hangs straight down. It is too early.' : h < 10 ? 'The line moves a little, now and then.' : h > 80 ? 'The line hangs very loose.' : 'The line is tight, and it is humming.'; G.ui.ask(name, `Your pot is down there with ${low1(p.bait)} in it, since ${h < 1.5 ? 'just now' : h < 30 ? many(Math.round(h), 'hour') + ' ago' : many(Math.round(h / 24), 'day') + ' ago'}.\n\n${t} A night in the water is usually enough. After three days somebody else has emptied it.`, [['Pull it up', () => pull(i)], ['Let it hang', null]]); return; }
  if (!b.free && !G.count('fpot')) { G.ui.ask(name, `${water}\n\nA post, a line and a float. On the end of the line there is an old pot that nobody seems to own. The hole in the side has been mended with a spoon.`, [['Take it. It is yours now', () => { b.free = 1; G.give('fpot', 1); pot(i); }], ['Step back', null]]); return; }
  if (!G.count('fpot')) { G.ui.ask(name, `${water}${book(i)}\n\nYou have no pot to hang here. Nonna sells them, or you can make one at a workbench out of wire and wood.`, [['Step back', null]]); return; }
  const l = baits(); if (!l.length) { G.ui.ask(name, `${water}${book(i)}\n\nYou have nothing to put in the pot. Vegetables, mushrooms, meat, a small fish: they all like something different.`, [['Step back', null]]); return; }
  G.ui.ask(name, `${water} ${tide}${book(i)}\n\nWhat do you put in the pot?`, [...l.slice(0, 7).map(id => [`${ITEMS[id].n} (you have ${G.count(id)})`, () => set(i, id)]), ['Nothing, today', null]]);
}
function set(i, id) { const b = Z(); if (!take({ fpot: 1, [id]: 1 })) return; b.pots[i] = { bait: id, t: now(), up: high(S()) ? 1 : 0 }; S().min += 5; sfx.splash(); show(i); G.toast(`A pot with ${low1(id)}. Come back tomorrow`, 'fpot'); }
const take = c => { if (Object.entries(c).some(([id, n]) => G.count(id) < n)) return 0; for (const id in c) { let n = c[id]; for (let i = 0; i < S().inv.length && n; i++) { const it = S().inv[i]; if (it?.id !== id) continue; const k = Math.min(n, it.n); it.n -= k; n -= k; if (!it.n) S().inv[i] = null; } } return 1; };
function pull(i) {
  const b = Z(), p = b.pots[i], h = hours(p), { l, odd } = haul(i, p, h), kind = BAIT[p.bait], m = ((b.notes[POTS[i][0]] ||= {})[kind] ||= {}); delete b.pots[i]; S().min += 5; sfx.splash(); show(i); G.give('fpot', 1, true); for (const [id, kg] of l) { G.give(id, 1, true); m[id] = (m[id] || 0) + 1; landed(id, kg); } if (!Object.keys(m).length) delete b.notes[POTS[i][0]][kind]; if (odd) G.give(odd, 1, true); if (l.length) G.xp(4 + l.length * 2);
  const best = l.slice().sort((x, y) => y[1] - x[1])[0]; G.ui.ask(l.length ? 'Something in it' : 'Empty', `${l.length ? `${lots(l.map(q => q[0]))}.${best[1] >= 1 ? ` The biggest weighs ${kilo(best[1])}.` : ''}` : h > 80 ? 'The door is open and the bait is gone. Somebody has hung it back again, nicely.' : h < 4 ? 'You are too early. The bait has not even got properly wet. It falls apart in your hand.' : 'Nothing. The bait is half eaten. It was somebody small, with good manners.'}${odd ? `\n\nAnd this, which nobody had put there: ${low1(odd)}.` : ''}`, [['Hang it out again', () => pot(i)], ['Take the pot with you', null]]);
}

// ---------- the scale ----------
const OPEN = 1140, SHUT = 1300, fee = () => (S().min < 1200 ? 2 : S().min < 1250 ? 3 : 5);
export const field = (day = S().day) => { const r = rng(day * 43 + 11); r(); return RIVALS.map(q => ({ ...q, kg: Math.round((q.kg[0] + (q.kg[1] - q.kg[0]) * r() ** 1.4) * 10) / 10 })); };
const record = () => S().hbr.rec || RECORD;
export function scale() {
  const s = S(), b = Z(), l = field().filter(q => s.min >= q.at), t = b.tag, kg = tagKg(), o = [], open = s.min >= OPEN && s.min < SHUT, f = fee(), rows = l.length ? l.map(q => `${q.n}, ${kilo(q.kg)}`).join('\n\n') : '', head = `Heaviest ever: ${record().n}, ${kilo(record().kg)}.`;
  if (b.in) { G.ui.ask('The scale', `Your ${low1(b.in.id)} hangs there with a tag through its lip. ${kilo(b.in.kg)}.\n\n${rows || 'Nobody else has come yet.'}\n\nTrofim reads it out at twenty to ten.`, [['Leave it hanging', null]]); return; }
  if (open && b.ban <= s.day && kg >= 1) { if (s.rounds >= f) { o.push([`Hang up your ${low1(t.id)}, ${kilo(kg)} (${many(f, 'round')})`, () => enter(kg, 0)]); o.push(['Put a bolt in its mouth first', () => G.ui.ask('A bolt', `It is a good heavy bolt. It would make ${kilo(kg)} into ${kilo(kg + 1.8)}. Trofim has read this scale for nineteen years, and about every third bolt he finds.`, [['Push it down its throat', () => enter(kg + 1.8, 1)], ['No', scale]])]); } }
  o.push(['Step back', null]); const why = b.ban > s.day ? 'Trofim turns his back. "Not you. Not this week."' : s.min >= SHUT ? 'It is over for tonight. Tomorrow at seven again.' : !open ? 'The weighing starts at seven in the evening. Heaviest fish takes the pot.' : `It costs ${many(f, 'round')} now, and more the later you come. But the later you come, the more of the others you have seen. Heaviest fish takes the pot, second gets the money back.${kg < 1 ? ' You have nothing that is worth weighing.' : s.rounds < f ? ' You do not have enough clean rounds.' : ''}`;
  G.ui.ask('The scale', `${head}\n\n${why}${rows ? '\n\n' + rows : ''}${kg >= 1 ? `\n\nYour heaviest: ${low1(t.id)}, ${kilo(kg)}. It loses a little every day.` : ''}`, o);
}
function enter(kg, lead) { const s = S(), b = Z(), f = fee(); if (s.rounds < f) return; s.rounds -= f; b.in = { id: b.tag.id, kg: Math.round(kg * 10) / 10, lead, day: s.day, fee: f, r: Math.random() }; b.tag = null; sfx.coin(); sfx.clang(); G.toast('It hangs. Trofim reads it out at twenty to ten', b.in.id); }
export function settle() { // twenty to ten, or whenever you hear of it
  const s = S(), b = s.hbr, a = b.in; if (!a || (a.day === s.day && s.min < SHUT)) return ''; b.in = null; const l = field(a.day).sort((x, y) => y.kg - x.kg), pot = 12 + a.fee, top = l[0], rec = b.rec || RECORD;
  if (a.lead && a.r < 0.35) { b.ban = s.day + 5; REP.add('blue', -8); return `Trofim shakes your fish. It rattles.\n\nNobody says anything for a while. Then he holds up the bolt between two fingers, so that everybody can see it. You may not weigh here for five days.\n\n${top.n} takes the pot with ${kilo(top.kg)}.`; }
  if (a.kg > top.kg) { s.rounds += pot; b.won++; G.xp(18); if (!a.lead) REP.add('blue', 2); let t = `"${kilo(a.kg)}! That is the one!"\n\n${top.out}\n\nThe pot is yours: ${many(pot, 'clean round')}.`; if (a.kg > rec.kg) { const first = !b.rec; b.rec = { n: 'You', kg: a.kg }; s.rounds += first ? 25 : 8; if (first) REP.add('blue', 8); t += `\n\nThen it is very quiet. Trofim wipes the top line of the board with his sleeve and writes your name there. ${first ? 'It has said the same name for thirty-one years.' : 'He only has to change the number.'} They have collected ${first ? 25 : 8} rounds.`; } return t; }
  const place = l.filter(q => q.kg >= a.kg).length + 1; if (place === 2) { s.rounds += a.fee; return `"${kilo(a.kg)}. Second."\n\n${top.n} takes the pot with ${kilo(top.kg)}. You get your ${many(a.fee, 'round')} back, and somebody pats the fish.`; } return `"${kilo(a.kg)}. Number ${place}."\n\n${top.n} takes the pot with ${kilo(top.kg)}. Trofim gives you the tag as a keepsake.`;
}

// ---------- the night boat ----------
const OUTAT = 1320, LAST = 1500, OIL = 8, isNight = () => S().min >= OUTAT && S().min < LAST, home = t => Math.ceil(t.out / 2);
export function trip() { return { out: 0, oil: OIL, near: 0, hold: [], here: 0, dark: 0 }; }
export const fishAt = (t, r = Math.random) => { const o = t.out, w = { carp: Math.max(0.2, 3 - o), eel: 1.6, pike: 0.5 + o * 0.7, som: o < 2 ? 0 : (o - 1) * 0.55 }, some = [0.86, 0.6, 0.3, 0.12][Math.min(3, t.here)]; if (r() > some) return null; if (o >= 4 && r() < 0.12) return [pick(['medal', 'oldradio', 'core']), 0]; const id = draw(w, r); return [id, weigh(id, r, 0.75 + o * 0.12)]; };
export function night() {
  const s = S(), b = Z(); if (b.trip) { boat(); return; } const talk = b.out === s.day ? '"One time a night. It has to forget what you smell like."' : !isNight() ? '"Not before the bell. At ten Glasha rings, and then it knows that we are home. After that it is calmer. For a while."' : `"Three rounds for the oil. The lamp burns for ${OIL} strokes, and it takes half as many home as it took out. Count. Those who do not count are on the ropes up there."`;
  G.ui.ask('The night boat', `A low black boat with a hood and one lamp. Matryona holds the line. She does not come along herself.\n\n${talk}\n\nThe further out, the bigger the fish. What you take in the boat is only yours when you are back.`, [...(isNight() && b.out !== s.day && s.rounds >= 3 ? [['Get in, 3 rounds', () => { s.rounds -= 3; b.out = s.day; b.trip = trip(); sfx.splash(); boat('Matryona lets go of the line. You hear her count the strokes.'); }]] : []), ['Stay on the jetty', null]]);
}
const held = t => (t.hold.length ? `In the boat: ${lots(t.hold.map(q => q[0]))}. The heaviest ${kilo(Math.max(...t.hold.map(q => q[1])))}.` : 'Nothing in the boat yet.');
function step(t, d, min = 8) { t.oil = Math.max(0, t.oil - d); S().min = Math.min(1550, S().min + min); }
function boat(said = '') {
  const t = Z().trip; if (!t) return; if (t.near >= 5) { up(said); return; } if (t.oil <= 0 && t.out > 0) { dark(said); return; } const o = [];
  if (t.out < 6) o.push(['Row further out', () => { t.out++; t.here = 0; step(t, 1); sfx.splash(); if (Math.random() < 0.3 + t.out * 0.03) t.near++; boat(); }]);
  if (t.out) { o.push(['Put the line down here', () => { const f = fishAt(t); t.here++; step(t, 1); if (Math.random() < 0.26 + t.out * 0.06) t.near++; if (f) { t.hold.push(f); sfx.splash(); boat(f[1] ? `${ITEMS[f[0]].n}, ${kilo(f[1])}.` : `Not a fish. ${ITEMS[f[0]].n}.`); } else boat(t.here > 2 ? 'Nothing. They have gone quiet here.' : 'Nothing this time.'); }]); o.push(['Cover the lamp and sit still', () => { const was = t.near; t.near = Math.max(0, t.near - 2); step(t, 0, 15); let x = was ? 'You sit with your hand over your mouth. After a while there is only water around you.' : 'You sit in the dark for nothing. It was only the dark.'; if (Math.random() < 0.3 && t.out < 6) { t.out++; t.here = 0; x += ' When you take the cloth off the lamp you are further out than you were.'; } boat(x); }]); }
  o.push([t.out ? `Row home (${many(home(t), 'stroke')} of oil)` : 'Step ashore again', () => back(0)]); view(t, 'On the water', `${said ? said + '\n\n' : ''}${OUT[t.out]} ${NEAR[t.near]}\n\nOil for ${many(t.oil, 'stroke')}. ${held(t)}`, o);
}
function up(said) { // it has come
  const t = Z().trip, i = t.hold.reduce((a, q, k) => (q[1] > (t.hold[a]?.[1] ?? 0) ? k : a), -1), o = []; sfx.boom?.(); G.shake = 3; if (i >= 0) o.push([`Give it the ${low1(t.hold[i][0])}, ${kilo(t.hold[i][1])}`, () => { t.hold.splice(i, 1); t.near = 1; sfx.splash(); boat('You lower it over the side with both hands. It is taken from you, not hard. It is almost polite.'); }]); o.push(['Row for your life', () => { if (Math.random() < 0.72 - t.out * 0.07) back(1); else lost('An oar goes. Then the whole boat stands on its side, and for a moment you see what is under it.'); }]);
  view(t, 'It has come up', `${said ? said + '\n\n' : ''}The boat rises. There are no waves. It is only lifted, a hand's breadth, and held there.\n\nBeside the lamp there is an eye as big as a plate. It is white, and it looks at your catch, and then at you.`, o);
}
function dark(said) { const t = Z().trip; view(t, 'The lamp goes out', `${said ? said + '\n\n' : ''}First it turns blue, then it is gone. ${t.out > 2 ? 'You cannot see the village from here.' : 'You can see the village, but not the water between.'}\n\nSomething turns over in the dark, quite near, like somebody in a bed.`, [['Row towards where you think it is', () => { if (Math.random() < 0.9 - t.out * 0.13) back(2); else lost('You row into something soft. It moves.'); }]]); }
function lost(why) { const s = S(), b = Z(), t = b.trip; b.trip = null; const keep = t.hold.length > 1 ? [t.hold[Math.random() * t.hold.length | 0]] : []; s.hp = Math.max(8, s.hp - 30); s.min = Math.min(1550, s.min + 25); sfx.splash(); G.shake = 5; land(keep); G.ui.ask('In the water', `${why}\n\nMatryona pulls you up by the collar. She must have rowed out in something, but there is no other boat at the jetty.\n\n${keep.length ? `You are still holding on to one thing: ${lots([keep[0][0]])}.` : 'You have nothing with you.'}`, [['Cough', null]]); }
const land = l => { for (const [id, kg] of l) { G.give(id, 1, true); if (kg) landed(id, kg); } };
function back(how) {
  const s = S(), b = Z(), t = b.trip; if (!how && t.oil < home(t)) { t.oil = 0; dark('You turn round. You should have turned round before.'); return; } b.trip = null; s.min = Math.min(1550, s.min + t.out * 4); land(t.hold); if (t.out) G.xp(6 + t.out * 5 + t.hold.length * 2); sfx.build();
  G.ui.ask('Ashore', `${how === 1 ? 'You do not look round once. The boat hits the jetty so hard that somebody wakes up and swears.' : how === 2 ? 'You row until the wood hits wood. Somebody is standing there with a lamp, and has been standing there for a while.' : t.out ? 'Matryona takes the line, and counts you, although there is only one of you.' : 'You have been a whole metre out.'}\n\n${t.hold.length ? `Yours: ${lots(t.hold.map(q => q[0]))}.` : 'The boat is empty.'}${t.hold.some(q => q[1] >= 5) ? '\n\n"Show that one to Trofim," she says. "Tomorrow at seven."' : ''}`, [['Feel the planks under your feet', null]]);
}
// the picture above the text: the lamp, how much of it is left, the village behind you, and what is below
function view(t, title, text, o) {
  G.ui.ask(title, text, o); const p = document.querySelector('#panel .body'); if (!p) return; const cv = document.createElement('canvas'); cv.className = 'race'; cv.width = 260; cv.height = 96; p.prepend(cv); const x = cv.getContext('2d'); let k = Math.random() * 9;
  const paint = () => { if (!cv.isConnected) return; k += 0.05; const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); }, lit = t.near >= 5 ? 1 : t.oil / OIL, r = lit ? 26 + lit * 44 : 0, bx = 130, by = 44 + Math.sin(k) * 1.2 - (t.near >= 5 ? 6 : 0); R(0, 0, 260, 96, '#070a10'); R(0, 34, 260, 62, '#0a1420');
    for (let i = 0; i < 7; i++) { const a = 14 + i * 40 - (t.out * 13) % 40; R(a, 0, 7, 40 - (i % 2) * 3, '#0d121a'); R(a, 0, 1, 40 - (i % 2) * 3, '#151c26'); } for (let i = 0; i < 9 - t.out; i++) if (t.out < 5) { const s = 1 / (1 + t.out * 0.6); R(16 + i * 11 * s, 32 - (i % 3) * 3 * s, t.out < 2 ? 2 : 1, t.out < 2 ? 2 : 1, i % 2 ? '#d48536' : '#efb85a'); if (t.out < 4) R(16 + i * 11 * s, 36 + Math.sin(k * 2 + i), 1, 2, 'rgba(212,133,54,.4)'); }
    if (r) for (let j = -r; j < r; j += 2) for (let i = -r; i < r; i += 2) { const d = Math.hypot(i, j * 1.5) / r; if (d < 1 && ((i + j) & 2 ? d < 0.94 : d < 0.7)) { const Y = by - 12 + j; if (Y > 2 && Y < 96) R(bx + 34 + i, Y, 2, 2, Y > 36 ? `rgba(70,110,110,${0.34 * (1 - d)})` : `rgba(239,184,90,${0.16 * (1 - d)})`); } }
    if (t.near >= 2) { const n = t.near, L = 60 + n * 30, dx = n >= 5 ? 130 : 130 + Math.sin(k * 0.35) * (90 - n * 14), y = 92 - n * 7; for (let i = 0; i < L; i++) { const v = i / L, h = Math.sin(v * 3.1) ** 0.7 * (2 + n * 2.2); R(dx - L / 2 + i, y - h / 2 + Math.sin(v * 5 + k) * 2, 1, h, `rgba(2,4,8,${0.4 + n * 0.1})`); } if (n >= 5) { x.fillStyle = '#c9c6a8'; x.beginPath(); x.arc(bx + 46, 70, 6, 0, 7); x.fill(); R(bx + 45, 69, 3, 3, '#070a10'); } }
    for (let i = 0; i < 34; i++) { const a = (i * 53 + k * 5) % 260, b = 38 + (i * 29) % 56, lamp = r && Math.hypot(a - bx - 34, (b - by) * 1.5) < r; if (t.near === 3 && Math.abs(b - 62) < 5) continue; R(a, b, 3 + i % 4, 1, lamp ? 'rgba(180,200,170,.5)' : 'rgba(70,96,116,.3)'); }
    for (let i = 0; i < 70; i++) { const v = Math.abs(i - 35) / 35, y = by - v ** 3 * 7; R(bx - 35 + i, y, 1, 9 - v * 5, i % 10 ? '#20262a' : '#15191c'); R(bx - 35 + i, y, 1, 1, '#525e6b'); } for (let i = 0; i < 22; i++) R(bx - 26 + i, by - 10 + Math.abs(i - 11) ** 2 / 24, 1, 10, i % 5 ? '#3c463c' : '#2c342d'); R(bx + 2, by - 9, 6, 8, '#3d2b22'); R(bx + 2, by - 14, 6, 5, '#ba8765'); R(bx + 1, by - 16, 8, 3, '#29313d'); R(bx + 30, by - 20, 1, 20, '#584032'); R(bx + 30, by - 20, 5, 1, '#584032'); R(bx + 32, by - 18, 5, 6, lit ? '#efb85a' : '#26282b'); if (lit) R(bx + 33, by - 17, 2, 3, '#fff0c0'); t.hold.slice(0, 6).forEach(([, kg], i) => R(bx + 10 + i * 3, by - 2 - (kg > 4 ? 2 : 0), 3, 3, '#7d8683')); const oar = Math.sin(k * 1.4) * 5; for (let i = 0; i < 20; i++) R(bx + 4 - i * 0.5 + oar * i / 20, by - 4 + i, 1, 1, '#7a5b45'); setTimeout(paint, 50); }; paint();
}

// ---------- the ropes ----------
function loops() { const s = S(), b = Z(), n = 208 + Math.floor(s.day / 6); b.felt = 1; G.ui.ask('The ropes', `One loop for everybody the water has taken. They are left open, in case somebody comes back and wants to be let in.\n\nYou count ${n}. You count again, and get ${n + 1}.\n\nHere and there somebody has tied something small into the loop. A button. A key. A child's glove.`, [['Step back quietly', null]]); }

// ---------- at Rybachya ----------
const L = { bell: 0 };
const tell = () => { const t = settle(); if (t) { sfx.bell(); G.ui.ask('The weighing', t, [['Well', null]]); } };
export function arrive(id) { if (id !== 'rybachya') return; people(); const s = S(), late = s.hbr.in; if (late && (late.day !== s.day || s.min >= SHUT)) { const t = settle(); s.hbr.said = t; } Z(); L.bell = s.min >= OPEN ? 1 : 0; const n = Object.values(s.hbr.pots).filter(p => hours(p) >= 10).length; if (n) G.toast(`${many(n, 'pot')} ready to pull up`, 'fpot'); if (s.min >= OPEN && s.min < SHUT) G.toast('They are weighing fish, out in the middle'); }
export function tick() {
  if (!here() || G.ui.isOpen()) return; const s = S(), b = s.hbr; if (b.said) { const t = b.said; b.said = ''; G.ui.ask('The weighing', 'Trofim has waited for you with the result.\n\n' + t, [['Well', null]]); return; } if (b.in && s.min >= SHUT) { tell(); return; } if (!L.bell && s.min >= OPEN) { L.bell = 1; G.toast('Seven o\'clock. They are weighing fish, out in the middle'); CW.arrive('rybachya'); }
}
export const label = (u, q) => (u === 'fpot' ? (S().hbr.pots[q.pot] ? 'Your pot' : 'A post with a line') : u === 'scale10' ? 'The scale' : u === 'night10' ? (S().hbr.trip ? 'Back into the boat' : 'The night boat') : u === 'loops10' ? 'The ropes' : '');
export function use(u, q) { if (u === 'fpot') pot(q.pot); else if (u === 'scale10') scale(); else if (u === 'night10') night(); else if (u === 'loops10') loops(); else return false; return true; }
let wired = 0; function people() { if (wired++) return; const go = (id, w, f) => { const p = PEOPLE['b_' + id], old = p.talk; p.talk = g => ({ t: old(g).t, o: [[w, () => { G.ui.close(); f(); return null; }], ['Leave', null]] }); }; go('scale', 'What does it say today?', scale); go('ferry', 'The boat', night); }
