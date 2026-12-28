// Life at Rybachya and Kuznechnaya: the way there, the fishing, and the three offers nobody can say yes to twice.
import { T, clamp, irange, pick, range } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, QUESTS, SHOPS } from './data/people.js';
import { CATCH, CHAT, LOCALS } from './data/places.js';
import { QUIRKS } from './data/memory.js';
import { G, bark, burst, removeProp, spawnFoe, travel } from './game.js';
import { hit, input } from './input.js';
import { sfx } from './audio.js';
import * as HB from './harbour.js';
import * as MEM from './memory.js';
import * as LO from './lore.js';
import * as CAR from './car.js';
import * as REP from './repute.js';

const S = () => G.S, R = () => G.S.rep, bye = ['Leave', null], say = (t, ...o) => ({ t, o: [...o, bye] });
const pay = n => { S().rounds += n; sfx.coin(); G.toast(`${n} clean rounds`, 'round'); };

// ---------- getting there ----------
export function hide(d, ms) { // what is not standing there today
  if (d.id === 'rustbar') { delete ms.gone.rustbar; return R().toll === S().day || REP.at('rust', 40); }
  return d.id === 'bigbell' && !!R().sold;
}
export function arrive(id) {
  G.fish = null; if (id === 'rustrun' && REP.shut('rust')) { for (const n of G.npcs.filter(n => ['kolun', 'rust3'].includes(n.id))) spawnFoe('bandit', n.x, n.y, { sum: 1 }).rust = 1; G.npcs = G.npcs.filter(n => !['kolun', 'rust3'].includes(n.id)); }
  if (id === 'rybachya' && R().sold && S().day > R().sold + 3) G.npcs = G.npcs.filter(n => n.id !== 'fish2');
}
export function fork(e) { // east of the market the track splits in two
  const p = G.p, c = S().car; if (p.ride) { c.v = 0; c.x = e.x - 36; p.x = c.x + 9; if (G.car) G.car.x = c.x; } else p.x = e.x - 10; const go = id => () => travel(id, 'west');
  G.ui.ask('The track splits', 'Two tunnels, and between them a low door that somebody once painted green. Cold air comes out of the left one, warm air out of the right one. Somebody has painted a fish on one wall and a hammer on the other.', [['Left: Rybachya, on the Blue Line', go('bluerun')], ['Right: Kuznechnaya, on the Rust Line', go('rustrun')], ['The low door: Mokhovaya, on the Green Line (on foot)', () => { if (p.ride) CAR.off(); travel('greenrun', 'west'); }], ['Turn back', null]]);
}
export function rammed() { if (R().toll === S().day) return; R().toll = S().day; REP.did('ram'); REP.add('rust', -6); for (const n of G.npcs) if (n.id === 'kolun') bark(n, pick(['MY BARRICADE!', 'Three HOURS! Three hours that took!']), 4); }
export function listen(q) {
  G.ui.ask(...(q.id === 'sadova' ? ['A slot in the door', 'You knock. After a long time somebody whispers: "Shh. They are asleep."\n\nWho is asleep?\n\n"All of them," says the voice, and it sounds proud. "Since autumn."'] : ['A slot in the door', '"Closed for stocktaking."\n\nSince when?\n\n"Since we found one more person than we had. We are counting until it comes out right."']), [['Step back', null]]);
}
export function ring() { sfx.bell(); G.shake = 1; if (G.map.id === 'rybachya') { for (const n of G.npcs) if (n.id === 'glasha') bark(n, 'That is MY job.', 3); else if (n.id === 'lavr') bark(n, 'It is not ten yet!', 3); } }

// ---------- fishing ----------
export function cast(q) {
  const s = S(), r = R(); if (!G.count('rod')) { G.toast('You need a fishing rod. Nonna at Rybachya has some.', 'rod'); sfx.no(); return; } if (s.en < 4) { G.toast('Too tired. Eat something or sleep.'); sfx.no(); return; }
  if (r.fish.day !== s.day) r.fish = { day: s.day, n: 0, all: r.fish.all || 0 }; if (r.fish.n >= LO.fishMax()) { G.toast('Nothing bites any more today. They talk to each other.'); return; }
  const [dx, dy] = q.cast || [30, 4]; G.fish = { q, x: q.x + dx, y: q.y + dy, st: 'wait', t: range(1.6, 5) * LO.calmWater(), n: 0, what: bites() }; const p = G.p; p.act = null; p.aim = Math.atan2(dy, dx); p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; sfx.swing(); if (!r.fish.told) { r.fish.told = 1; G.toast(input.touch ? 'Wait until the float goes under. Then press the round button at once.' : 'Wait until the float goes under. Then press E at once.'); }
}
function bites() { const r = R(); if (!r.grand && r.fish.all > 14 && Math.random() < 0.12) return 'grandad'; let k = Math.random(); for (const [id, c] of CATCH) if ((k -= c) < 0) return id; return 'carp'; }
export function fishing(dt) { // true while the line is out
  const f = G.fish, p = G.p, press = hit('KeyE') || hit('Space') || input.usePressed; input.usePressed = false; p.moving = false; G.target = null;
  if (Math.hypot(input.mx, input.my) > 0.4 || p.hit > 0 || G.foes.some(o => o.st === 'hunt' && Math.hypot(o.x - p.x, o.y - p.y) < 90)) { G.fish = null; return false; } f.t -= dt; f.dip = f.st === 'bite' ? 1 : 0;
  if (f.st === 'wait') { if (f.t > 0.9 && Math.random() < dt * 0.35) f.nib = 0.16; f.nib = (f.nib || 0) - dt; if (press) { G.toast('Too early. It is still thinking.'); again(); } else if (f.t <= 0) { f.st = 'bite'; f.t = f.what === 'grandad' ? 0.75 : 0.95; sfx.splash(); burst(f.x, f.y, 1, 6, ['#58b096', '#a4e6c4'], 34); } }
  else if (f.st === 'pull') { if (f.t <= 0) { f.st = 'bite'; f.t = 0.8; sfx.splash(); } }
  else if (press) { f.n++; sfx.pump(); burst(f.x, f.y, 1, 5, ['#58b096', '#2f7672'], 40); if (f.n >= ({ eel: 2, grandad: 4 }[f.what] || 1)) land(f); else { f.st = 'pull'; f.t = range(0.4, 1); G.toast(f.what === 'grandad' ? 'Something very large leans the other way.' : 'It fights. Wait for the next pull.'); } } else if (f.t <= 0) { G.toast('It took the bait and left.'); again(); }
  if (G.fish) G.near = { fish: 1, label: G.fish.st === 'bite' ? 'Pull!' : 'Wait', x: p.x, y: p.y - 30 }; return true;
}
function again() { const f = G.fish; Object.assign(f, { st: 'wait', t: range(1.6, 5) * LO.calmWater(), n: 0, what: bites() }); S().en = Math.max(0, S().en - 1); if (S().en < 4) G.fish = null; }
function land(f) {
  const s = S(), r = R(); s.en = Math.max(0, s.en - 3); r.fish.n++; r.fish.all = (r.fish.all || 0) + 1; G.xp(4); sfx.pop(); if (f.what !== 'grandad') HB.landed(f.what); if (r.fish.all === 10) REP.did('fish', { blue: 8 });
  if (f.what === 'grandad') { r.grand = 1; G.fish = null; G.ui.ask('Something old', 'It is as long as your arm and has a beard. It has a hook in its lip already, a good one, from before the war. It looks straight at you, and it is not blind.', [['Put it back', () => { sfx.splash(); REP.add('blue', 12); G.xp(40); G.toast('It stays by the jetty for a while. Then it is gone.'); s.log.push('I caught something old at Rybachya and let it go. It nodded. I am quite sure that it nodded.'); }], ['Keep it', () => { G.give('grandad', 1); HB.landed('grandad'); REP.add('blue', -4); }]]); return; }
  if (f.what === 'caps') { const n = irange(6, 20); s.caps += n; G.toast(`${n} caps in a tin`, 'cap'); sfx.coin(); } else G.give(f.what, 1); if (r.fish.n >= LO.fishMax()) { G.fish = null; G.toast('That was the last one for today.'); } else again();
}

// ---------- every frame ----------
let beat = 0;
export function tick(dt) {
  MEM.tick(dt); const s = S(), id = G.map.id; if (id === 'kuzn') { const q = G.props.find(q => q.id === 'bighammer'), f = ((G.time * 5) | 0) % 8; if (q && f === 7 && beat !== 7) { const d = Math.hypot(q.x - G.p.x, q.y - G.p.y); sfx.hammer(clamp(1 - d / 520, 0.12, 1)); if (d < 90) G.shake = Math.max(G.shake, 1); burst(q.x, q.y, q.def.hit || 18, q.def.hit ? 9 : 5, ['#ffe7a6', '#efb85a', '#d48536'], 70); } beat = f; }
  if (id === 'rybachya' && s.min >= 1320 && R().rang !== s.day) { R().rang = s.day; if (R().sold) G.toast('Ten in the evening. Nobody rings anything.'); else { sfx.bell(); G.toast('Glasha rings the bell. Everybody stops and listens to the water.'); } }
}

// ---------- the east gate ----------
PEOPLE.arkady = { ...LOCALS.arkady, talk: () => {
  const s = S(), open = t => { s.flags.east = 1; const q = G.props.find(q => q.p === 'gate'); if (q) removeProp(q); sfx.gate(); G.shake = 4; G.quest('east'); return say(t); };
  if (s.flags.east) return say(pick(['Left smells of fish, right smells of soot. You cannot go wrong. You can, but not there.', 'Nobody has come through from Sadovaya since autumn. I say good evening to the door anyway.', 'If the Rust Line asks: I have never heard of you. If the Blue Line asks: greet Nonna.']));
  return say("The east gate is shut. Behind it the track splits: the fishers on one side, the smiths on the other, and on neither side anybody I would lend a ladder to.\n\nI open for people somebody can vouch for. Or for eight rounds.", ...(s.road.wins || REP.at('amber', 12) ? [[s.road.wins ? 'Marfa can vouch for me' : 'Ask anybody here about me', () => open(s.road.wins ? 'Marfa? She once vouched for a goat. But the goat paid its debts too. Go on.' : 'I did. You would be surprised how nice they were. Go on.')]] : []), ...(s.rounds >= 8 ? [['Pay 8 rounds', () => { s.rounds -= 8; sfx.coin(); return open('Now I can vouch for you myself. Go on. The gate is heavier than it looks, and so am I.'); }]] : []));
} };

// ---------- Rybachya ----------
SHOPS.nonna = { n: "Nonna's hooks", f: 'blue', cut: 0.6, cheap: { smoked: 0.62, carp: 0.8 }, likes: { wood: 1.6, cloth: 1.5, onion: 1.7, potato: 1.6, spirit: 1.5, pie: 1.4, wire: 1.4, beet: 1.4 }, sell: [['smoked', 3, 3], ['carp', 3, 2], ['rod', 1, 1], ['fpot', 1, 2], ['ukha', 1, 3], ['bottle', 5, 2], ['glass', 4, 2], ['filter', 1, 2], ['m_net', 1, 1, 12], ['m_fish', 1, 1, 12], ['chem', 4, 2, 12], ['m_bell', 1, 1, 40]] };
PEOPLE.nonna = { ...LOCALS.nonna, shop: 'nonna', talk: g => { const f = S().flags; if (!f.nonna) { f.nonna = 1; return { ...say("A new face. Dry, too. Sit down before you fall in.\n\nHere, take a rod. Sit by one of the posts on the jetty, look at the float, and shut up. When it goes under, pull. That is the whole secret, and it took my husband thirty years.", ['Take the rod', () => { g.give('rod', 1); return null; }]), keep: 1 }; } return say(pick(['Smoked goes for half again as much at the market. Do not tell Gleb that I know.', 'Wood, cloth, onions. We have water, fish and opinions. Everything else we buy.', 'Eel! It is see-through. If you hold it up to the lamp you can see what it was thinking.']), ['Buy and sell', () => g.shop('nonna')]); } };
PEOPLE.lavr = { ...LOCALS.lavr, talk: () => {
  const s = S(), r = R(), q = s.q, f = s.flags; if (!f.lavr) { f.lavr = 1; return { ...say("Polynnaya. I drove through there, before. You had a mosaic with an egg on it.\n\nHere we tie ourselves together at night. Everybody has a loop on the rope, and I hold the end. In the morning I count the loops. That is all I do, and it is the most important job on the Blue Line.", ['Why the rope?', () => say('Because some people get up in the night and walk out into the water. They do not wake up. They smile.\n\nSince we got the rope, only one. He had untied the knot himself.')]), keep: 1 }; }
  const o = []; if (q.weight === 1 && r.d2 === 'scale') o.push(['It is hollow. Here it is', () => { G.takeItem('weight', 1); G.finish('weight'); REP.did('scale', { blue: 24 }); return say("He turns it over. He puts his thumb in the hole, and he is quiet for a long time.\n\nNine years. My brother went out in bad water because we were a kilo short.\n\nThank you. We will weigh our own fish from now on."); }]);
  if (q.weight === 1 && r.d2 === 'bribe') o.push(['It weighed five kilos', () => { G.takeItem('weight', 1); G.finish('weight'); REP.add('blue', 4); REP.later(3, 'bribe', { blue: -26, amber: 6 }, 'Word from Rybachya: somebody at the market has talked about twelve rounds and a weight. They have taken your loop off the rope.'); return say('Five. Well. Then it is we who have been counting wrong for nine years.\n\nHe does not look angry. That is the worst part.'); }], ['He paid me to say five. It was four', () => { G.takeItem('weight', 1); G.finish('weight'); REP.did('scale', { blue: 14, amber: -10 }); return say('You took his money, and then you came here and said it out loud.\n\nI do not know what to call that. But I will take it.'); }]);
  if (!q.weight && !REP.shut('blue')) o.push(['Is anything wrong?', () => ({ t: "Our fish weigh less in Rynochnaya than here. A kilo in every five. Nonna says it is the smoke. I say it is Gleb.\n\nThis stone weighs five kilos. I have weighed it on three scales and against my grandson. Put it on his scale, look at the needle, and tell me what it says.", o: [['I will ask the scale', () => { G.quest('weight'); G.give('weight', 1); return null; }], ['Not today', null]] })]);
  if (q.bell === 1) o.push(['Colonel Bronya wants your bell', () => ({ t: "She does. Of course she does. Four hundred kilos of bronze.\n\nWe ring it at ten every night. Not for us. So that what is down there knows that somebody is awake.\n\nWhat did you come to say?", o: [['She pays well. Sell it', () => { if (!REP.at('blue', 12)) return say('You have eaten here twice, and now you tell me what to sell. No.\n\n(They would have to know you better.)'); r.sold = s.day; const b = G.props.find(q => q.id === 'bigbell'); if (b) removeProp(b); G.finish('bell'); REP.did('bell_sold', { rust: 26, blue: -14 }); pay(20); sfx.clang(); return say('He looks at the water for a long time.\n\nForty rounds is a new boat. All right. Tell her to fetch it in the daytime. And take your half, I do not want to see it.'); }], ['Put somebody beside it at night', () => { G.finish('bell'); REP.did('bell_warn', { blue: 20, rust: -14 }); return say('So that is how it is. Then there will be two men, and a lamp, and a pot of tea.\n\nYou could have taken her money. I will remember that you did not. I remember most things. It is the loops.'); }], ['I am still thinking', null]] })]);
  const t = r.sold ? (s.day > r.sold + 3 ? 'There was a loop too many this morning. The old one, the one who sat by the jetty. The knot was tied. There was just nobody in it.' : 'It is so quiet at ten that I wake up from it.') : pick(['Thirty-one loops. Thirty-one people. A good morning.', 'I drove a train once. Now I hold a rope. It is the same job, only slower.', 'Do not walk out further than the lanterns. We did not hang them there for the light.']); return { ...say(t, ...o, ...REP.amends('blue')), keep: !!r.sold };
} };
PEOPLE.vadim = { ...LOCALS.vadim, talk: () => say(pick(['I dive for copper. Down there is a train with the lights on. I do not swim to that end any more.', S().flags.vod ? 'You killed the big one in Tikhaya. There was a small one following it around. It is not so small now.' : 'There is something big at Tikhaya. The water there runs into the water here. I say no more.', 'Pressure is not the problem. The problem is when somebody knocks on the outside of the helmet.'])) };
PEOPLE.timokha = { ...LOCALS.timokha, talk: () => say(pick(['Shh.', 'You are standing on my shadow.', 'I came here to be alone. That was in the spring. Now there is a railway.', 'When it goes under you count to nothing. Then you pull.', 'I have not caught anything here for two years. That is not why I sit here.'])) };

// ---------- Kuznechnaya ----------
SHOPS.zhanna = { n: 'The hatch', f: 'rust', cut: 0.6, cheap: { rev: 0.7, shell: 0.8 }, likes: { scrap: 1.6, powder: 1.4, potato: 1.7, stew: 1.5, borscht: 1.5, smoked: 1.5, tushonka: 1.4, pale: 1.4, ukha: 1.4 }, sell: [['rev', 20, 6], ['shell', 10, 5], ['long', 8, 5], ['obrez', 1, 1], ['kosar', 1, 1], ['drum', 1, 1], ['barrel_long', 1, 1], ['scrap', 10, 3], ['vint', 1, 1, 12], ['m_flood', 1, 1, 12], ['m_gunrack', 1, 1, 12], ['plate', 1, 1, 40]] };
PEOPLE.zhanna = { ...LOCALS.zhanna, shop: 'zhanna', talk: g => say(pick(['Sign here. And here. And here you sign that you have signed.', 'Cartridges are cheapest where they are made. That is here. Food is cheapest where it is made. That is not here.', 'The rifle is for people we know. The plate is for people we like.']), ['Open the hatch', () => g.shop('zhanna')]) };
PEOPLE.kolun = { ...LOCALS.kolun, talk: () => {
  const s = S(), r = R(), lift = () => { r.toll = s.day; const q = G.props.find(q => q.id === 'rustbar'); if (q) removeProp(q); sfx.build(); G.xp(3); };
  if (r.toll === s.day || REP.at('rust', 40)) return say(pick(['Drive. Slowly. It is made of planks, but I am fond of it.', 'You have paid. I have written it down. I cannot write, but I have made a mark.', 'Whatever they do to each other out there, they do it out there. In here they queue.']));
  return say("Kuznechnaya, round the bend. No flags in there and no shooting, whoever you were shooting at this morning. Walkers walk. Wheels pay.\n\nIf you are on foot, go round the edge like everybody else. If that handcar is coming through, it is three rounds a day, and I lift this away with my own hands.", ...(s.rounds >= 3 ? [['Pay 3 rounds', () => { s.rounds -= 3; sfx.coin(); lift(); return say('There. Beautiful, is it not? Three hours. Four with the sign.'); }]] : []), ['What is further on?', () => say('Three armies. The Column still does what the last colonel told it, and he is dead. The Deserters went home. The Finders found the rest. In here they all buy cartridges from us, so here it is quiet.')]);
} };
PEOPLE.bronya = { ...LOCALS.bronya, talk: () => {
  const s = S(), r = R(), q = s.q, f = s.flags; if (!f.bronya) { f.bronya = s.day; return { ...say("You are the one with the wormwood. Good. I like people who grow things. They are easy to find again.\n\nWe make cartridges here. The Amber Line sells them for three times the price and calls it peace. I call it the time in between.", ['In between what?', () => say('She looks at you as if you had asked what time it is in a place without clocks.')]), keep: 1 }; }
  const o = []; if (!r.d1 && !REP.shut('rust') && (s.day > f.bronya || REP.at('rust', 8))) o.push(['You wanted to ask me something', () => ({ t: 'The salt caravan. The one Marfa sends to Vesovaya. You know her. You know which day it leaves.\n\nFourteen clean rounds. Nobody gets hurt. They only have to walk home without boots.', o: [
    ['Tell her the day', () => { r.d1 = 'told'; r.leak = s.day + 6; pay(14); REP.add('rust', 18); REP.later(1, 'told', { amber: -22 }, 'Word from Rynochnaya: the salt caravan was stopped. Four men came home barefoot. The roads are more dangerous for some days.'); return say('Good. That was not hard, was it. It never is.'); }],
    ['Tell her the wrong day', () => { r.d1 = 'lied'; pay(14); REP.later(2, 'lied', { rust: -20, amber: 10 }, 'Word from km 14: Rust Line soldiers have waited two nights in a side tunnel for a caravan that never came. They want to talk to you.'); return say('Good. If it is right we will be friends. If it is wrong we will be something else.'); }],
    ['No', () => { r.d1 = 'no'; REP.add('rust', -3); return say('No. All right. I had to ask, and you had to say that.\n\nMarfa would pay you nothing to know I asked. Think about that when you tell her.'); }]] })]);
  if (r.d1 && !q.bell && f.lavr && !REP.shut('rust') && REP.at('rust', -12)) o.push(['Do you need anything else?', () => ({ t: 'Bronze. For casings. The fishers have a bell, four hundred kilos, and they ring it at an empty lake.\n\nForty rounds for them, if they sell. If they do not sell, I will have to think of something, and I am bad at thinking of nice things. You know Lavr. Talk to him.', o: [['I will talk to him', () => { G.quest('bell'); return null; }], ['Leave me out of this', null]] })]);
  if (q.bell === 1 && G.count('mutebell')) o.push(['Here is a bell', () => { G.takeItem('mutebell', 1); G.finish('bell'); REP.did('bell_swap', { rust: 18, blue: 16 }); pay(20); return say("She knocks on it. She looks inside. She looks at you.\n\nIt has no clapper.\n\nNo, you say.\n\nIt was in fact a bell I asked for, says the Colonel slowly, and for a moment she nearly smiles. Leave the fishers their noise. We have ours."); }]);
  return say(pick(['Three colonels before me. The last one still has more soldiers than I do, and he is dead.', 'We have iron, fire and discipline. We would swap a good deal of it for potatoes.', 'Peace is when both sides are out of cartridges. I am never out of cartridges.']), ...o, ...REP.amends('rust'));
} };
PEOPLE.ignat = { ...LOCALS.ignat, talk: () => {
  const f = S().flags, known = MEM.known(), named = known.filter(i => MEM.stage(i)); if (REP.shut('rust')) return say('He does not look up from the vice. The gun on the bench is pointing at you. It may be a coincidence.');
  if (!f.ignat) { f.ignat = 1; return { ...say("Put it here. No, the weapon. You can stand.\n\nPeople think that iron forgets. Iron forgets nothing. Shoot rats with it for a month and it will know rats. Carry it when you are afraid and it will know that too. After a while it has a name, and then it is no longer yours. Then you belong to each other.", ['Look at what I carry', () => { G.ui.close(); smith(); return null; }]), keep: 1 }; }
  return say(named.length ? pick([`${MEM.nameOf(named[0])}. Yes. I heard it when you came down the stairs.`, 'It has a scratch it did not have last time. Good. That one it got itself.', 'Do not clean it too much. You wash off what it has learned.']) : pick(['Nothing yet. It is only a gun. Come back when it has been somewhere.', 'Use one, not three. They get jealous, and then none of them learns anything.']), ['Look at what I carry', () => { G.ui.close(); smith(); return null; }]);
} };
function smith() {
  const s = S(), r = R(), rows = []; for (const it of MEM.known()) {
    const n = ITEMS[it.id].n, m = it.mem, st = MEM.stage(it); if (!st) { rows.push({ icon: it.id, n, s: m?.n ? 'It has begun to notice you. Keep using it.' : 'It has not been anywhere yet.', b: 'No name', off: 1 }); continue; }
    rows.push({ it, icon: it.id, n: `${m.name}`, s: `${n}. ${m.q.map(k => QUIRKS[k].n).join('. ')}.`, b: 'New name, 2', off: s.rounds < 2, f: () => { s.rounds -= 2; MEM.rename(it); sfx.clang(); smith(); } });
    if (st > 1) rows.push({ it, icon: it.id, n: `Regrind ${m.name}`, s: `${QUIRKS[m.q[1]].d} Ignat can grind that away, but something else always takes its place.`, b: r.grind === s.day ? 'Tomorrow' : 'Regrind, 8', off: s.rounds < 8 || r.grind === s.day, f: () => { s.rounds -= 8; r.grind = s.day; const q = MEM.regrind(it); sfx.build(); G.toast(`${m.name}: ${QUIRKS[q].n}`, it.id); smith(); } });
  }
  G.ui.list("Ignat's vice", 'He holds each of them up to the lamp and listens to it, as you listen to a shell from the sea.', rows, rows.length ? `You have ${s.rounds} rounds. A weapon learns from what it kills in your hand.` : 'You carry no weapon.');
}
for (const id in CHAT) PEOPLE[id] = { ...LOCALS[id], talk: () => say(id === 'glasha' && R().sold ? 'I do not have anything to ring. I say "ding" at ten. Quietly, so that Grandfather does not hear.' : pick(CHAT[id])) };

// ---------- tasks ----------
Object.assign(QUESTS, {
  east: { n: 'Past the East Gate', d: 'Behind the market the track splits. The fishers live at one end and the smiths at the other. You can walk or take the handcar.', steps: g => [['Reach Rybachya', g.S.flags.rybachya ? 1 : 0, 1], ['Reach Kuznechnaya', g.S.flags.kuzn ? 1 : 0, 1]], xp: 90, end: 'Two more stations know what you look like. See what they think of you under Station.' },
  weight: { n: 'Five Kilos', d: "Lavr's stone weighs exactly five kilos. Put it on Gleb's scale at Rynochnaya, and tell Lavr what the needle says.", steps: g => [["Weigh the stone on Gleb's scale", g.S.rep.d2 ? 1 : 0, 1], ['Tell Lavr at Rybachya', 0, 1]], manual: 1, xp: 90 },
  bell: { n: 'Four Hundred Kilos of Bronze', d: 'Colonel Bronya wants the bell at Rybachya. Lavr does not want to be without it. You can talk him into it, or warn him. Or somebody else may have a bell to spare. Marfa moves strange things.', steps: g => [[g.count('mutebell') ? 'Take the bell to Colonel Bronya' : 'Settle the matter of the bell', 0, 1]], manual: 1, xp: 120 },
});

// ---------- people at the market who are part of this ----------
export const also = extend => {
  extend('gleb', () => (S().q.weight === 1 && !R().d2 ? [['Weigh this for me', () => ({ t: 'He puts the stone on the scale without looking at it. The needle stops at four.\n\nThen he sees whose stone it is. He looks around. He speaks very quietly.\n\nTwelve clean rounds, and it weighed five.', o: [['Take the twelve rounds', () => { R().d2 = 'bribe'; pay(12); REP.add('amber', 6); return say('A pleasure to do business with somebody who can count.'); }], ['Pick up his weight and look under it', () => { R().d2 = 'scale'; REP.add('amber', -12); return say('There is a hole in it, plugged with candle wax.\n\nTake it, says Gleb. Take it and go. Everybody here has a hole somewhere, and one day somebody will look under you.'); }], ['Take the stone back for now', null]] })]] : null));
  extend('marfa', () => { const r = R(), s = S(), o = []; if (r.d1 === 'no' && !r.did.some(d => d.k === 'warned')) o.push(['The Colonel asked me about your salt caravan', () => { REP.did('warned', { amber: 16, rust: -10 }); return say("She did. And you said no. And then you walked here to tell me, for nothing.\n\nThey leave on another day from now on. And you, you sit down. You are drinking tea with me."); }]); if (s.q.bell === 1 && !G.count('mutebell')) o.push(['Do you still have that church bell?', () => ({ t: 'The one without a clapper? It has been to four stations and back. Nobody wants a bell that is quiet.\n\nTwelve rounds, and I never have to lift it again.', o: [...(s.rounds >= 12 ? [['Buy the bell for 12 rounds', () => { s.rounds -= 12; sfx.coin(); G.give('mutebell', 1); return null; }]] : []), bye] })]); return o; });
  extend('gleb', () => REP.amends('amber'));
};
export const wants = id => { const s = S(), r = R(); return (id === 'lavr' && (!s.q.weight || (s.q.weight === 1 && r.d2) || s.q.bell === 1)) || (id === 'arkady' && !s.flags.east) || (id === 'gleb' && s.q.weight === 1 && !r.d2) || (id === 'ignat' && !s.flags.ignat) || (id === 'bronya' && (!s.flags.bronya || (!r.d1 && s.day > s.flags.bronya) || (s.q.bell === 1 && G.count('mutebell') > 0))) || (id === 'nonna' && !s.flags.nonna); };
