// Weapons with a memory: they count, they get a name, and they grow a temper of their own.
import { dist, hash2, pick } from './util.js';
import { ITEMS } from './data/items.js';
import { TRAITS } from './data/deep.js';
import { DEEDS, LEGEND, POINTS, QUIRKS, STAGES, TEMPERS } from './data/memory.js';
import { G, bark, held } from './game.js';
import { sfx } from './audio.js';

const S = () => G.S, melee = it => ITEMS[it.id].t === 'melee';
export const learns = it => !!it && ['gun', 'melee'].includes(ITEMS[it.id].t);
export const nameOf = it => it.mem?.name || (it.tr?.length ? TRAITS[it.tr[0][0]].n + ' ' : '') + ITEMS[it.id].n + (it.lv ? ' +' + it.lv : '');
export const stage = it => it?.mem?.s || 0;
const has = (it, q) => !!it.mem?.q?.includes(q);
export const known = () => S().inv.filter(it => it && learns(it)); // what you carry with you
const best = m => Object.keys(DEEDS).filter(k => m.k[k]).sort((a, b) => m.k[b] * DEEDS[b].w - m.k[a] * DEEDS[a].w);

// ---------- what a hit is worth ----------
export function strike(it, f, unaware) { // how much harder this weapon hits this enemy, now
  const m = it.mem; if (!m?.q) return 1; const s = S(); let k = 1;
  if (has(it, 'rat') && f.kind === 'rat') k *= 1.5; if (has(it, 'moth') && f.kind === 'moth') k *= 1.6; if (has(it, 'blind') && f.kind === 'blind') k *= 1.3; if (has(it, 'bandit') && f.kind === 'bandit') k *= 1.25;
  if (has(it, 'water') && G.p.inWater) k *= 1.35; if (has(it, 'low') && s.hp < 34) k *= 1.5; if (has(it, 'dark') && unaware) k *= 1.3;
  if (has(it, 'hungry')) k *= m.fed === s.day ? 1.15 : 0.85; if (has(it, 'sulks')) k *= s.day - (m.last ?? s.day) > 2 ? 0.8 : 1.1; return k;
}
export const jams = it => has(it, 'damp') && G.p.inWater && Math.random() < 0.14;
export const pulls = it => (has(it, 'left') ? -0.045 : 0);
export const spares = it => has(it, 'gold') && Math.random() < 0.25;

// ---------- a kill it will remember ----------
export function kill(it, f, unaware, gold) {
  if (!learns(it)) return; const s = S(), m = (it.mem ||= { k: {}, n: 0, s: 0, day: s.day }); m.k[f.kind] = (m.k[f.kind] || 0) + 1; if (gold) m.k.gold = (m.k.gold || 0) + 1; if (unaware) m.k.dark = (m.k.dark || 0) + 1; if (s.hp < 34) m.k.low = (m.k.low || 0) + 1;
  m.n += POINTS[f.kind] || 0; m.last = m.fed = s.day; while (m.s < 3 && m.n >= STAGES[m.s]) grow(it);
}
function grow(it) {
  const m = it.mem, n = ITEMS[it.id].n; m.s++; m.q ||= [];
  if (m.s === 1) { const d = DEEDS[best(m)[0]]; m.name = freshName(d.names) || d.names[0]; m.q.push(d.q); G.ui.toast(`Your ${n} has earned a name: ${m.name}. ${QUIRKS[d.q].n}.`); }
  else if (m.s === 2) { const q = temper(it); m.q.push(q); G.ui.toast(`${m.name} has developed a temper. ${QUIRKS[q].n}.`); }
  else { G.ui.toast(`People have started to talk about ${m.name}.`); S().log.push(`${m.name}, my ${n.toLowerCase()}. Strangers have heard of it. Day ${S().day}.`); }
  sfx.quest(); G.xp(10 * m.s);
}
const freshName = l => l.find(x => !S().inv.some(o => o?.mem?.name === x));
const temper = (it, not) => pick(TEMPERS.filter(q => q !== not && !(QUIRKS[q].gun && melee(it)) && !(QUIRKS[q].melee && !melee(it))));

// ---------- what the gunsmith can do ----------
export function rename(it) { const m = it.mem, l = [...new Set(best(m).slice(0, 3).flatMap(k => DEEDS[k].names))]; m.name = l[(l.indexOf(m.name) + 1) % l.length]; }
export function regrind(it) { const m = it.mem, q = temper(it, m.q[1]); m.q[1] = q; return q; }

// ---------- how it tells its own story ----------
export function story(it) {
  const m = it.mem; if (!m?.n) return null; const next = STAGES[m.s], from = m.s ? STAGES[m.s - 1] : 0;
  return { lines: [`Yours since day ${m.day}.`, ...best(m).slice(0, 3).map(k => DEEDS[k].t(m.k[k]))], q: [...(m.q || []).map(k => QUIRKS[k]), ...(m.s > 2 ? [LEGEND] : [])], next: next ? { k: (m.n - from) / (next - from), t: ['It is getting to know you. Soon it will need a name.', 'It has a name, but not yet a temper.', 'A little more, and strangers will know it.'][m.s] } : null };
}

// ---------- in the hand ----------
let wait = 0;
export function tick(dt) { // some of them go cold when a blind one is near
  wait -= dt; if (wait > 0) return; wait = 0.5; const it = held(); if (!it || !has(it, 'cold')) return; const p = G.p;
  if (G.foes.some(f => f.kind === 'blind' && f.st !== 'hunt' && dist(f.x, f.y, p.x, p.y) < 200)) { wait = 14; G.ui.toast(`${nameOf(it)} has gone cold in your hand.`); }
}
export function recognised(f) { // a bandit who has heard the stories
  const it = held(); if (stage(it) < 3 || f.knows || hash2(f.hx | 0, S().day, 5) > 0.3) return false; f.knows = 1; bark(f, pick([`Is that ${nameOf(it)}?`, `Oh no. ${nameOf(it)}.`, 'I know that gun. I KNOW that gun.']), 3); return true;
}
