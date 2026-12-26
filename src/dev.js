// Only while the game is being built: a golden chest at home with everything in it, for trying things out.
// To take it away before the game is given to anyone, set DEV to false.
import { ITEMS } from './data/items.js';
import { BASES } from './data/deep.js';
import { G } from './game.js';
import { sfx } from './audio.js';
import { roll } from './deep.js';
import * as ST from './state.js';

export const DEV = true;
const of = (...t) => Object.keys(ITEMS).filter(k => t.includes(ITEMS[k].t));
const TABS = {
  arms: ['Weapons', () => [...of('gun', 'melee', 'mod', 'throw', 'ammo')]], made: ['Shaft weapons', () => BASES.map(b => '*' + b[0])], gear: ['Gear', () => [...of('mask', 'filter', 'body', 'tool', 'rope', 'gear', 'back')]], cash: ['Money', () => ['$round', '$cap']],
  mat: ['Materials', () => of('mat')], food: ['Food', () => of('food')], seed: ['Seeds', () => of('seed')], home: ['For home', () => of('place')], junk: ['Odds', () => of('junk')], story: ['Story', () => of('quest')],
};
const NOTE = { made: 'Made with random properties, new ones every time you take one. As if found at depth 10.', cash: 'Clean rounds come 100 at a time, caps 500 at a time.', story: 'These belong to people in the game. Taking one here can skip a piece of their story.' };
export const missing = () => { const seen = new Set(Object.values(TABS).flatMap(t => t[1]())); return Object.keys(ITEMS).filter(k => !seen.has(k)); };
let tab = 'arms', last = '';
export const open = t => { if (t) tab = t; last = ''; };
export function view() { return { tab, tabs: Object.entries(TABS).map(([k, v]) => [k, v[0]]), ids: TABS[tab][1](), note: last || NOTE[tab] || 'Tap a thing to take it. It never runs out.' }; }
export function take(id) { // one tap gives a full stack
  const s = G.S; if (id === '$round') { s.rounds += 100; sfx.coin(); last = 'Took 100 clean rounds.'; return; } if (id === '$cap') { s.caps += 500; sfx.coin(); last = 'Took 500 caps.'; return; }
  const made = id[0] === '*', k = made ? id.slice(1) : id, it = ITEMS[k], n = made ? 1 : ST.stackMax(k); let inst; if (made) { inst = roll(10, 0.25, k); delete inst.fresh; } else if (it.t === 'gun') inst = { id: k, n: 1 }; if (it.t === 'gun') inst.a = it.mag;
  const got = n - ST.add(s, k, n, inst); if (!got) { sfx.no(); last = 'Your pockets are full. Put something in the wooden crate first.'; return; } sfx.pick(); last = `Took ${got > 1 ? got + ' ' : ''}${it.n}. ${it.d || ''}`;
}
