// The front on the Rust Line: who fights over it, what they hold, what they say, and what a post of your own costs.
import { S, B, G, E, A } from '../palette.js';

export const POSTS = ['toll', 'hall', 'noman', 'depot', 'gate'];
export const POST = { // x = where the barrier stands, in tiles
  toll: { n: 'The Toll', x: 64 }, hall: { n: 'The Hall Barrier', x: 98 }, noman: { n: "No Man's Land", x: 124 }, depot: { n: 'The Depot Barrier', x: 157 }, gate: { n: 'The Iron Gate', x: 192 },
};
export const START = { toll: 'fin', hall: 'fin', noman: null, depot: 'col', gate: 'col' };
export const SIDE = {
  des: { n: 'The Deserters', s: 'Deserter', c: '#7f9a63', flag: 'flagD', home: 'noman', pow: 0.72, hp: 50, dmg: 9, guns: ['nagan', 'karabin'], band: '#e2e4d4', drop: 'bandD', scr: 'WE WENT HOME',
    looks: [{ coat: G, ci: 2, hat: 'ushanka', hatc: G, skin: 1, beard: B[2] }, { coat: G, ci: 1, hat: 'helmet', skin: 2, armor: 1 }, { coat: G, ci: 1, hat: 'cap', hatc: G, skin: 1, scarf: A[1] }] },
  fin: { n: 'The Finders', s: 'Finder', c: '#c2513a', flag: 'flagB', home: 'toll', pow: 0.95, hp: 46, dmg: 8, guns: ['nagan', 'truba', 'nagan'], band: null, drop: 'bandF',
    looks: [{ coat: B, ci: 2, hat: 'balaclava', hatc: S, skin: 1, scarf: E[2] }, { coat: E, ci: 0, hat: 'cap', hatc: S, skin: 0, armor: 1, scarf: E[2] }, { coat: S, ci: 3, hat: 'hood', hatc: B, skin: 2, scarf: E[2] }] },
  col: { n: 'The Column', s: 'Column soldier', c: '#8f9aa6', flag: 'flagK', home: 'gate', pow: 1.22, hp: 62, dmg: 11, guns: ['karabin', 'karabin', 'shveika'], band: A[1], drop: 'tagK',
    looks: [{ coat: S, ci: 1, hat: 'helmet', skin: 1, armor: 1, mask: 1 }, { coat: S, ci: 1, hat: 'cap', hatc: S, skin: 1, mask: 1, scarf: A[1] }] },
  me: { n: 'You', s: 'Your guard', c: '#efb85a', flag: 'flagP', pow: 1, hp: 80, dmg: 13, guns: ['nagan'], band: '#efb85a', looks: [{ coat: B, ci: 2, hat: 'cap', hatc: S, skin: 1, armor: 1 }, { coat: S, ci: 2, hat: 'helmet', skin: 2 }] },
};
export const SAY = {
  des: { alert: ['Not again. NOT AGAIN!', 'I walked away from this once already!', 'Down! Down!'], halt: ['Easy. Hands where I can count them.', 'Who sent you? Nobody? Good answer.'], idle: ['My sister had a garden.', 'Listen. No. It was nothing.', 'I counted the sleepers home. Twice.'], lost: ['Gone. Let them go.', 'I am not running after anybody ever again.'], fight: ['For the garden!', 'We went HOME!'] },
  fin: { alert: ['Found one!', 'Mind the boots, I want the boots!', 'That is OUR tunnel!'], halt: ['Stop. Three rounds. Or two and your hat.', 'Toll! It says so on the wall!'], idle: ['Finders, not thieves. There is paperwork.', 'Whose turn is it to be the shield?', 'I once found a piano.'], lost: ['Finders lose sometimes.', 'It will turn up. Things do.'], fight: ['Finders keepers!', 'Get his tins!'] },
  col: { alert: ['CONTACT!', 'Unregistered person!', 'By order of the Colonel!'], halt: ['Halt. Papers.', 'Halt. State your unit.'], idle: ['The Colonel will want a report.', 'The Colonel has not spoken today either.', 'Eleven. All present.'], lost: ['Contact lost. Write it down.', 'Resume positions.'], fight: ['The Column holds!', 'Deserter! Deserter!'] },
  me: { alert: ['Company!', 'Over there!'], halt: [''], idle: ['Quiet. I do not trust it.', 'You brought soup? No? All right.', 'Four walked through. One of them paid with a fish.'], lost: ['That is all of them.'], fight: ['Not this one!', 'This is ours now!'] },
};
export const PASS = {
  fin: { n: 3, b: 'Pay 3 rounds', t: 'He holds out a tin with a slit in the lid. It says CHARITY on it.\n\nThree clean rounds, and the Finders will not find you until tomorrow.', ok: 'It rattles. "Lovely," he says to the tin. "Lovely. Walk on."' },
  col: { n: 5, b: 'Pay a fine of 5 rounds', t: 'The mask does not move when he speaks. Everybody in this tunnel has a unit. You do not have one. That is an offence, and an offence is five clean rounds.', ok: 'He writes out a receipt. In the line for your name he has written NOT FOUND.' },
  des: { n: 1, b: 'Share some food', t: '"Pay? No, no. We had enough of that. But if you have something to eat. We are more people than we have tins."', ok: 'He breaks it into five pieces without looking, the way you do when you have done it often.' },
};
export const UPS = { // what a post of your own can be given
  plate: { n: 'Plate the walls', d: 'Boiler plate and rivets. The post holds longer when you are not there.', cost: { scrap: 14, wire: 2 }, def: 1.8 },
  wire: { n: 'Wire and tin cans', d: 'It tears, it slows them down, and it rattles.', cost: { wire: 6, scrap: 4 }, def: 1.2 },
  tower: { n: 'A tower with a searchlight', d: 'You see them long before they see you.', cost: { wood: 10, scrap: 8, elec: 1 }, def: 1.2 },
  mg: { n: 'A machine gun', d: 'You can stand at it yourself. So can whoever you leave here.', cost: { gunpart: 6, core: 1, scrap: 8 }, def: 2.2 },
};
export const RAISE = { wood: 4, scrap: 6, cloth: 2 };
export const STASH = {
  fin: [['caps', 0.9, 14, 60], ['tushonka', 0.7, 1, 3], ['shell', 0.7, 4, 12], ['gunpart', 0.7, 1, 3], ['spirit', 0.4, 1, 2], ['suitcoat', 0, 1, 1], ['cloth', 0.6, 2, 5], ['round', 0.7, 2, 6]],
  col: [['long', 0.9, 4, 12], ['gunpart', 1, 2, 5], ['rev', 0.8, 8, 20], ['filter', 0.6, 1, 2], ['bandage', 0.6, 1, 3], ['round', 0.8, 3, 9], ['core', 0.3, 1, 1]],
  des: [['rev', 0.8, 6, 16], ['tushonka', 0.5, 1, 2], ['s_potato', 0.6, 2, 5], ['bandage', 0.6, 1, 2], ['gunpart', 0.8, 1, 3], ['fuel', 0.4, 1, 1]],
};
export const LATHE = [
  { out: 'shveika', cost: { gunpart: 8, scrap: 10, core: 1 }, r: 6 }, { out: 'karabin', cost: { gunpart: 10, wood: 4, core: 2 }, r: 10 }, { out: 'long', n: 8, cost: { gunpart: 1, powder: 2 }, r: 0 },
];
