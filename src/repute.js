// What the other lines think of you, and what they have heard.
import { clamp, hash2 } from './util.js';
import { ITEMS } from './data/items.js';
import { PEOPLE, SHOPS } from './data/people.js';
import { GREET, HEARD, LINE, STANDING, WANTED } from './data/places.js';
import { G } from './game.js';
import { safer } from './front.js';
import { sfx } from './audio.js';

const S = () => G.S, R = () => G.S.rep, RIVAL = { amber: 'rust', rust: 'amber' };
export const LINES3 = Object.keys(LINE);
export const row = f => STANDING.filter(r => R()[f] >= r[0]).pop();
export const at = (f, n) => R()[f] >= n;
export const shut = f => !!f && R()[f] < -40;

export function add(f, n) { // the two trading powers keep an eye on each other
  const r = R(), was = row(f)[1]; r[f] = clamp(r[f] + n, -100, 100); const o = RIVAL[f]; if (o && n >= 4 && r[o] > -12) r[o] = Math.max(-12, r[o] - n * 0.25);
  const now = row(f)[1]; if (now !== was) { G.ui.toast(`${LINE[f].n}: ${now.toLowerCase()}`, n > 0 ? 'medal' : 'button'); if (n > 0) sfx.quest(); }
}
export function did(k, o = {}) { const r = R(); if (r.did.some(d => d.k === k)) return false; r.did.push({ k, day: S().day, o }); for (const f in o) add(f, o[f]); return true; }
export const later = (days, k, o, line) => R().later.push({ day: S().day + days, k, o, line });
export function dawn(lines) { const r = R(); for (const l of [...r.later]) if (l.day <= S().day) { r.later.splice(r.later.indexOf(l), 1); if (did(l.k, l.o) && l.line) lines.push(l.line); } }

// ---------- things that get about ----------
export function killed(f) { // the men at the toll road
  if (f.side) return;  if (f.rust) { add('rust', -4); return; } if (f.kind === 'vod') { did('vod', { blue: 10 }); return; } if (f.kind !== 'bandit' || f.idx == null || G.map.id !== 'line4') return; const r = R(); if ((r.toll4 = (r.toll4 || 0) + 1) === 4) did('toll', { amber: 10, rust: -5 });
}
export function van(k, how) { if (how === 'lost') return; const n = how === 'ok' ? 1 : 0.5, o = { salt: { amber: 5 }, fish: { blue: 7, amber: 2 }, iron: { rust: 7 }, zav: { amber: 2 }, green: { amber: 5 } }[k]; for (const f in o) add(f, o[f] * n); did('van_' + k); }
export function risk(k) { const r = R(); let a = 0; if (['salt', 'fish', 'iron'].includes(k) && r.leak >= S().day) a += 0.15; const f = { salt: 'amber', fish: 'blue', iron: 'rust' }[k]; if (f && r[f] >= 40) a -= 0.08; if ((k === 'salt' || k === 'iron') && r.rust < -40) a += 0.08; if (k === 'iron' || k === 'salt') a -= safer(); return a; }
export const friends = () => LINES3.filter(f => at(f, 40)); // they send somebody when raiders come

// ---------- what they say ----------
export function hello(f, id) { // each person brings up each thing once
  const r = R(); for (const d of [...r.did].reverse()) { const t = HEARD[d.k]?.[f], k = d.k + ':' + id; if (!t || r.said[k] || LOCAL(d.k, f) > 2) continue; r.said[k] = 1; return t; }
  const v = r[f]; if (v < -12 && Math.random() < 0.5) return G.pick(GREET[f].low); if (v >= 40 && Math.random() < 0.35) return G.pick(GREET[f].high); return null;
}
const LOCAL = (k) => Object.keys(R().said).filter(x => x.startsWith(k + ':')).length;
export function listens(f, ids) { for (const id of ids) { const t = PEOPLE[id].talk; PEOPLE[id].talk = g => { const n = t(g); if (n && n.o[n.o.length - 1]?.[0] === 'Leave' && !n.keep) { const l = hello(f, id); if (l) n.t = l; } return n; }; } }

// ---------- trade ----------
const line = shop => SHOPS[shop].f;
export const asks = (shop, id) => (line(shop) ? row(line(shop))[2] : 1) * (SHOPS[shop].cheap?.[id] || 1);
export const offers = (shop, id) => (line(shop) ? clamp(1 + R()[line(shop)] / 1000, 0.85, 1.08) : 1) * (SHOPS[shop].likes?.[id] || 1);
export function traded(shop, rounds) { const f = line(shop), r = R(); if (!f) return; if (r.trade.day !== S().day) r.trade = { day: S().day }; const b = r.trade[f] || 0; r.trade[f] = b + rounds; const n = Math.min(3, Math.floor((b + rounds) / 8)) - Math.min(3, Math.floor(b / 8)); if (n > 0) add(f, n); }

// ---------- the wanted notes ----------
const today = f => { const l = WANTED[f], i = Math.floor(hash2(S().day, LINES3.indexOf(f), 21) * l.length); return [i, (i + 3) % l.length].map(k => l[k]); };
export const fee = ([id, n]) => Math.max(1, Math.round((ITEMS[id].val * n * 1.2) / 10));
export function board(f) {
  const r = R(), s = S(); if (r.notes.day !== s.day) r.notes = { day: s.day, done: [] };
  if (shut(f)) { G.ui.ask('Notice board', 'Somebody has taken down all the notes before you got here. One is left. It has your name on it, and it is not an order for potatoes.', [['Step back', null]]); return; }
  G.ui.list('Wanted', { amber: 'TRUCE UNTIL THE LAMPS GO OUT. Under it, smaller notes.', blue: 'LEAVE THE WET THINGS OUTSIDE. Under it, smaller notes.', rust: 'WHOEVER READS THIS HAS TIME TO WORK. Under it, smaller notes.' }[f], today(f).map((w, i) => { const [id, n, t, vs] = w, k = f + i, done = r.notes.done.includes(k), have = G.count(id); return { icon: id, n: `${n > 1 ? n + ' × ' : ''}${ITEMS[id].n}`, s: `${t} ${fee(w)} clean round${fee(w) > 1 ? 's' : ''}.${vs ? ` ${LINE[vs].l} will not like it.` : ''}`, parts: done ? null : [[id, Math.min(have, n), n]], b: done ? 'Done' : 'Hand over', off: done || have < n, f: () => { G.takeItem(id, n); s.rounds += fee(w); r.notes.done.push(k); add(f, 5); if (vs) add(vs, -4); G.xp(12); sfx.coin(); board(f); } }; }), 'New notes every morning.');
}
export const amends = f => (R()[f] < -12 ? [['How do I put this right?', () => { const n = 10, can = S().rounds >= n; return { t: `With clean rounds. ${n} of them, for the people who had to clean up. After that we talk about the weather again.`, o: [...(can ? [[`Pay ${n} rounds`, () => { S().rounds -= n; add(f, 18); sfx.coin(); return { t: 'Good. The weather is dark.', o: [['Leave', null]] }; }]] : []), ['Leave', null]] }; }]] : []);
