// Life at the market: finds in the pit, the auction in the evening, and the one thing everybody is short of today.
import { T, clamp, rng } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE } from './data/people.js';
import { CRATE, LOOKS_LIKE, PIT, RIVAL, SHOPS_HERE, SHORT } from './data/bazaar.js';
import { G, free } from './game.js';
import { sfx } from './audio.js';
import * as CW from './crowd.js';

const S = () => G.S, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, OPEN = 1080, SHUT = 1300, here = () => G.map?.id === 'market';
const Z = () => { const s = S(), b = s.baz; if (b.day !== s.day) Object.assign(b, { day: s.day, pit: {}, sold: 0, lots: {}, purse: null, auc: null }); return b; };
const goods = l => l.map(([id, n]) => (n > 1 ? `${n} × ` : '') + ITEMS[id].n).join(', ');

// ---------- what there is none of ----------
export const lack = (day = S().day) => { const n = SHORT.length, k = Math.floor(day / n), r = rng(k * 71 + 13), o = SHORT.map((q, i) => [r(), i]).sort((a, b) => a[0] - b[0]); return SHORT[o[day % n][1]]; }; // every one of them once, before any comes back
export const most = id => clamp(Math.round(260 / ITEMS[id].val), 5, 24);
export const short = (shop, id) => SHOPS_HERE.includes(shop) && lack()[0] === id;
export const left = (shop, id) => (short(shop, id) ? Math.max(0, most(id) - Z().sold) : 0);
export function sold(shop, id, n) { if (short(shop, id)) { const b = Z(), was = b.sold; b.sold += n; if (was < most(id) && b.sold >= most(id)) G.toast('That was the last they needed today', id); } }
function board() {
  const [id, why] = lack(), n = Math.max(0, most(id) - Z().sold); sfx.click(); G.ui.ask('Short today', `${ITEMS[id].n.toUpperCase()}\n\n${why}\n\n${n ? `Gleb, Faina, Tamara and the doctor pay nearly double for it, until they have ${n} more. You carry ${G.count(id)}.` : 'Somebody has crossed it out. They have what they need.'}\n\nThere is a new note every morning. Baba Nyura in the tea room usually knows what it will say.`, [['Step back', null]]);
}
function tea() {
  const s = S(), b = Z(), [a] = lack(s.day + 1), [c] = lack(s.day + 2), o = []; if (s.caps >= 5) o.push(['A glass of tea, 5 caps', () => { s.caps -= 5; s.min += 15; s.en = Math.min(100, s.en + 15); s.buffs.warm = Math.max(s.buffs.warm || 0, 180); b.tip = s.day; sfx.coin(); G.ui.ask('Baba Nyura', `She turns the empty glass upside down and looks at the leaves for a while.\n\n"Tomorrow they will cry for ${ITEMS[a].n.toLowerCase()}. And the day after that, for ${ITEMS[c].n.toLowerCase()}. It is all in the leaves."\n\nA porter behind her nods. He told her this morning.`, [['Thank you', null]]); }]);
  o.push(['Leave', null]); G.ui.ask('Baba Nyura', b.tip === s.day ? `"I have told you already. ${ITEMS[a].n} tomorrow, and then ${ITEMS[c].n.toLowerCase()}. Drink something anyway."` : '"Sit. Nobody has ever got anywhere by standing. Drink, and I shall look in the leaves for you."', o);
}

// ---------- the pit ----------
export function find(i, day = S().day) { // what lies on blanket i today
  const r = rng(day * 53 + i * 17 + 3); r(); const q = r(), k = q < 0.3 ? 'good' : q < 0.6 ? 'fair' : 'bad', l = PIT[k], [id, says, n = 1] = l[r() * l.length | 0], v = ITEMS[id].val * n; // the price says nothing about what it is, only roughly how sure the seller is
  return { k, id, n, says, ask: k === 'bad' ? 12 + (r() * 34 | 0) : clamp(Math.round(v * (k === 'good' ? 0.22 + r() * 0.2 : 0.5 + r() * 0.3)), 8, 60), look: LOOKS_LIKE[k][r() * LOOKS_LIKE[k].length | 0], firm: r() };
}
export function pit(i) {
  const s = S(), b = Z(), g = find(i), m = (b.pit[i] ||= {}), who = PEOPLE['mk_pit' + i].n, ask = m.ask ?? g.ask, o = []; if (m.gone) { G.ui.ask(who, m.gone === 1 ? '"That was the good one. Come back tomorrow, I shall have found something else."' : 'The blanket is folded over. The seller looks straight through you. Tomorrow, perhaps.', [['Leave', null]]); return; }
  if (s.caps >= ask || s.rounds * 9 + s.caps >= ask) o.push([`Buy it, ${many(ask, 'cap')}${s.caps < ask ? ' (and change a few rounds)' : ''}`, () => { while (s.caps < ask) { s.rounds--; s.caps += 9; } s.caps -= ask; m.gone = 1; sfx.coin(); G.give(g.id, g.n); G.xp(g.k === 'good' ? 12 : 4); if (g.k === 'good') b.seen++; G.ui.ask(g.k === 'good' ? 'A find' : g.k === 'fair' ? 'Fair enough' : 'Well', `${g.k === 'good' ? 'You wait until you are round the corner before you wipe it clean.' : g.k === 'fair' ? 'You both think that you got the better of it.' : 'You wipe it clean, and it gets worse.'}\n\n${goods([[g.id, g.n]])}.`, [['Put it in the pack', null]]); }]);
  if (!m.look) o.push(['Pick it up and look closely (10 minutes)', () => { s.min += 10; m.look = 1; sfx.click(); pit(i); }]);
  if (!m.hag) o.push(['"That is too much."', () => { m.hag = 1; if (g.firm < 0.55) { m.ask = Math.max(4, Math.round(ask * 0.65)); m.says = `"You are taking the bread out of my mouth. ${m.ask}."`; } else if (g.firm < 0.85) m.says = '"Then do not buy it." The seller moves it one centimetre further away from you.'; else m.gone = 2; sfx.ui(); pit(i); }]);
  o.push(['Put it back', null]); G.ui.ask(who, `"${g.says}"\n\n${m.look ? g.look : 'It is dark down here, and it is dirty. You could look closer.'}\n\n${m.says || `${many(ask, 'cap')}.`} You have ${many(s.caps, 'cap')} and ${many(s.rounds, 'clean round')}.`, o);
}

// ---------- the auction ----------
const worth = l => l.reduce((v, [id, n]) => v + ITEMS[id].val * n, 0), draw = (r, k, n) => { const l = [...CRATE[k].in], o = []; while (o.length < n && l.length) { let t = r() * l.reduce((a, q) => a + q[2], 0), i = 0; while ((t -= l[i][2]) > 0 && i < l.length - 1) i++; const [id, m] = l.splice(i, 1)[0]; o.push([id, m > 2 ? Math.max(1, Math.round(m * (0.6 + r() * 0.7))) : m]); } return o; };
export function crate(i, day = S().day) { // three a night, the last one is usually the best
  const r = rng(day * 29 + i * 101 + 7); r(); const kinds = Object.keys(CRATE), real = kinds.slice(0, 5)[r() * 5 | 0], k = r() < 0.16 ? 'sand' : real, l = draw(r, k, k === 'sand' ? 3 : 2 + i + (r() < 0.4 ? 1 : 0)), secret = k !== 'sand' && r() < 0.12; if (secret) l.push([['icon', 1], ['core', 3], ['comb', 1], ['karabin', 1]][r() * 4 | 0]);
  const v = worth(l), lie = r() < 0.2 ? kinds[r() * 5 | 0] : real; return { k, l, v, secret, stamp: CRATE[lie].stamp, max: RIVAL.map(q => Math.max(1, Math.round((v * (1 - q.know) + (60 + r() * 260) * q.know) / 10 * (q.lo + r() * (q.hi - q.lo)) * (q.likes && !q.likes.includes(k) ? 0.6 : 1)))), start: 2 + (r() * 3 | 0) };
}
const feel = c => ({ smell: CRATE[c.k].smell, lift: c.v > 260 ? 'You get one corner off the floor. Your back would like to talk to you about it.' : c.v > 130 ? 'Heavy enough. Two people would carry it, and complain.' : 'It is lighter than it looks. That can mean anything. It usually does not mean anything good.', knock: c.secret ? 'It sounds hollow at the bottom. As if there were a floor under the floor.' : c.k === 'sand' ? 'A dull sound, the same all over.' : 'Things move about in there. Several things.' });
const isOpen = () => S().min >= OPEN && S().min < SHUT;
export function auction() {
  const s = S(), b = Z(), l = [0, 1, 2], next = l.find(i => !b.lots[i]?.sold); if (b.auc) { bidding(b.auc.said); return; }
  const row = i => { const c = crate(i), q = b.lots[i] || {}; return `Number ${i + 1}: ${q.sold ? `sold to ${q.sold}` : `stamped with ${c.stamp}.${q.felt ? ' ' + feel(c)[q.felt] : ''}`}`; }, o = [];
  if (next == null || s.min >= SHUT) { G.ui.ask('Sold unopened', `${l.map(row).join('\n\n')}\n\nThat was all for tonight. Three new crates tomorrow, at six in the evening.`, [['Leave', null]]); return; }
  if (isOpen()) o.push([`Sit down. Number ${next + 1} is next`, () => { const c = crate(next); b.purse ||= RIVAL.map((q, i) => { const r = rng(s.day * 7 + i * 31); r(); return Math.round(q.purse[0] + r() * (q.purse[1] - q.purse[0])); }); b.auc = { i: next, bid: c.start - 1, who: null, said: `"Number ${next + 1}! Stamped with ${c.stamp}! Nobody has claimed it, nobody has opened it, and nobody will before it is paid for! Who gives me ${many(c.start, 'round')}?"` }; sfx.bell(); bidding(b.auc.said); }]);
  if (next != null && !b.lots[next]?.felt) for (const [k, t] of [['lift', 'Lift one corner'], ['smell', 'Smell it'], ['knock', 'Knock on it']]) o.push([`${t} (number ${next + 1})`, () => { (b.lots[next] ||= {}).felt = k; s.min += 5; sfx.click(); auction(); }]);
  o.push(['Leave', null]); G.ui.ask('Sold unopened', `${l.map(row).join('\n\n')}\n\n${isOpen() ? 'You may touch each crate once before it goes. Then you pay, and then you open it.' : 'The bidding starts at six in the evening. You may touch each crate once before that. "ONCE," says the Hammer.'}`, o);
}
const able = (c, j) => Math.min(c.max[j], Z().purse[j]);
function bidding(t) {
  const s = S(), a = Z().auc, o = [], c = crate(a.i); a.said = t; for (const d of [1, 3, 6]) if (s.rounds >= a.bid + d) o.push([d === 1 ? `Bid ${many(a.bid + 1, 'round')}` : `Bid ${a.bid + d}, loudly`, () => bid(a.bid + d)]); o.push([a.who == null ? 'Shake your head' : 'Let it go', () => { let j = a.who; const b2 = RIVAL.map((_, i) => i).filter(i => able(c, i) > a.bid).sort((x, y) => able(c, y) - able(c, x)); if (j == null || b2.length > 1) { j = b2[0] ?? j; if (b2.length > 1) a.bid = Math.max(a.bid + 1, able(c, b2[1])); else if (b2.length) a.bid++; } lost(j); }]);
  G.ui.ask(`Number ${a.i + 1}`, `${t}\n\n${a.who == null ? 'Nobody has bid yet.' : `${RIVAL[a.who].n} has it for ${many(a.bid, 'round')}.`} You have ${many(s.rounds, 'clean round')}.`, o);
}
function bid(n) {
  const a = Z().auc, c = crate(a.i), jump = n - a.bid; a.bid = n; sfx.click(); const nerve = j => able(c, j) - (jump > 2 && RIVAL[j].know > 0.2 ? Math.round(jump * 0.4) : 0), l = RIVAL.map((_, i) => i).filter(j => nerve(j) > n), outs = RIVAL.map((_, i) => i).filter(j => !l.includes(j) && !(a.out ||= []).includes(j)); a.out = [...(a.out || []), ...outs]; const gone = outs.map(j => RIVAL[j].out).join(' '); // a loud bid scares those who do not know what is in it
  if (!l.length) { won(gone); return; } const j = l[Math.random() * l.length | 0], up = able(c, j) - n > 6 && Math.random() < 0.4 ? 2 : 1; a.bid = n + up; a.who = j; bidding(`"${n} from the one with the lamp!"\n\n${gone ? gone + ' ' : ''}${able(c, j) - a.bid <= 1 ? RIVAL[j].slow : RIVAL[j].bid}`);
}
function close(name) { const s = S(), b = Z(), a = b.auc; (b.lots[a.i] ||= {}).sold = name; b.auc = null; s.min += 10; return a; }
const again = () => (Z().lots[2]?.sold ? [['Leave', null]] : [['Stay for the next one', auction], ['Leave', null]]);
function won(gone) {
  const s = S(), a = close('you'), c = crate(a.i); s.rounds -= a.bid; S().baz.won++; sfx.coin(); sfx.build(); for (const [id, n] of c.l) G.give(id, n, true); G.xp(20); const v = Math.round(c.v / 10);
  G.ui.ask('SOLD', `${gone ? gone + '\n\n' : ''}The hammer comes down. ${many(a.bid, 'round')}. Somebody hands you a crowbar, and the whole room leans forward.\n\n${goods(c.l)}.${c.secret ? '\n\nAnd under the bottom there was another bottom.' : ''}\n\n${c.k === 'sand' ? 'Somebody laughs. Somebody else pats your shoulder. It happens to everybody once.' : v > a.bid * 1.8 ? 'It is very quiet. Widow Arkhipova is looking at you in a new way.' : v > a.bid ? 'A nod here and there. That was well bought.' : 'The room leans back again.'}`, again());
}
function lost(j) {
  if (j == null) { close('nobody'); G.ui.ask('Nobody', 'Nobody wants it. The Hammer looks hurt, and has it carried out again.', again()); return; } const b = Z(), a = close(RIVAL[j].n), c = crate(a.i); b.purse[j] = Math.max(0, b.purse[j] - a.bid); sfx.build();
  G.ui.ask('SOLD', `To ${RIVAL[j].n}, for ${many(a.bid, 'round')}. The lid comes off, because everybody wants to see.\n\n${goods(c.l)}.\n\n${RIVAL[j].own} There is less in the purse for the next one.`, again());
}

// ---------- at the market ----------
const L = { bell: 0 };
export function arrive(id) { if (id !== 'market') return; people(); Z(); if (!free(G.p.x, G.p.y)) { G.p.x = 5.5 * T; G.p.y = 40.5 * T; } // saved here before the market was rebuilt
  L.bell = S().min >= OPEN ? 1 : 0; const [k] = lack(); G.toast(`Short today: ${ITEMS[k].n}`, k); if (isOpen()) G.toast('The auction is open, behind the back lane'); }
export function tick() { if (!here() || L.bell || S().min < OPEN) return; L.bell = 1; sfx.bell(); G.toast('A bell behind the back lane. The auction has begun.'); CW.arrive('market'); }
export const label = (u, q) => (u === 'blanket' ? (Z().pit[q.pit]?.gone ? '' : 'Look at what lies here') : u === 'short' ? 'Short today' : u === 'teabar' ? 'Sit down at the bar' : u === 'auction' ? (isOpen() ? 'The auction' : 'Look at the crates') : '');
export function use(u, q) { if (u === 'blanket') pit(q.pit); else if (u === 'short') board(); else if (u === 'teabar') tea(); else if (u === 'auction') auction(); else return false; return true; }
let wired = 0; export function people() { if (wired++) return; const go = (id, t, w, f) => { const p = PEOPLE['mk_' + id], old = p.talk; p.talk = g => { const n = t ? { t } : old(g); return { t: n.t, o: [[w, () => { G.ui.close(); f(); return null; }], ['Leave', null]] }; }; }; go('tea', '', 'Sit down', tea); go('ham', 'Three crates a night. Left behind, forgotten, or never fetched. I do not open them, I do not shake them, and I do not take them back.', 'Show me the crates', auction); for (let i = 0; i < 8; i++) go('pit' + i, '', 'What have you got?', () => pit(i)); }
