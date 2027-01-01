// The Green Line: doors, roots, shelves, the people who stopped using lamps, and the small rooms behind the walls.
import { S, B, G, U } from '../palette.js';
const L = (coat, ci, hat, hatc, skin, o) => ({ coat, ci, hat, hatc, skin, ...o });
// steel doors: [id, x, y, the side the bolt is on]. Plates: loose pieces of the lining
export const DOOR = [['d_relay', 35.7, 20.4, 's'], ['d_cabin', 47.2, 21.2, 's'], ['d_batt', 86.4, 19.6, 'n'], ['d_mess', 112, 20.4, 's'], ['d_tool', 103, 23.6, 's'], ['d_seep', 32.8, 47.2, 'n'], ['d_store', 52.8, 62.2, 's'], ['d_guard', 14.2, 60.4, 's']];
export const PLATE = [['p_filt', 88, 54], ['p_east', 125.8, 15.2], ['p_under', 110.4, 52.4]];
// where the roots may close. Two of them at a time
export const ROOTS = [['k_fall', 6.8, 35.6], ['k_name', 41.4, 12.4], ['k_hid', 95.4, 56.4], ['k_root', 84.6, 68], ['k_fan', 94, 17.6], ['k_low', 56, 28.6]];
export const WHERE = { k_fall: 'The fall, west', k_name: 'Shelter to main', k_hid: 'Filter way to the hollow', k_root: 'Under the seed vault', k_fan: 'The fan, down to Mokhovaya', k_low: 'The low track, east end', r1: 'The steps under the low track', r2: 'The air shaft', r3: 'The night guard, north door', r4: 'The siding, lower door' };
// damp places where a shelf would do well
export const SHELF = [['b_low', 31, 31], ['b_drain', 56.6, 45.8], ['b_cable', 59, 41.1], ['b_south', 102.6, 35.3], ['b_root', 89, 64.5], ['b_mokh', 68, 21.9]];
export const RACK = { cost: { wood: 3, scrap: 2 }, seed: 3, crop: { s_pale: { days: 3, give: 'pale', n: 7 }, s_glow: { days: 4, give: 'glowcap', n: 5 } } };
export const PAL = { like: 4, gift: 8, perDay: 2 }; // trades before they mind your shelves, trades before they give you something, how many a day count
export const SWAPS = [ // what they want, what they give
  [{ cloth: 3 }, { glowcap: 3 }], [{ glass: 3 }, { s_glow: 5 }], [{ tushonka: 1 }, { drops: 2 }], [{ bandage: 1 }, { wormwood: 3 }], [{ rope: 1 }, { umbra: 1 }], [{ potato: 4 }, { core: 1 }], [{ wire: 4 }, { filter: 1 }], [{ carp: 2 }, { elec: 2 }], [{ onion: 4 }, { drops: 1, s_pale: 6 }], [{ oldphoto: 1 }, { drops: 3 }],
];
export const SAID = { lit: ['Lamp. Down.', 'You are very loud to look at.', 'We can wait. We are good at it.'], dark: ['There. Now you have a face.', 'Listen. The drain is a long way down today.', 'We had lamps. Then the lamps had us.', 'You smell of soup. It is not an insult.', 'Hold out your hand. No, the other one. Warm.', 'The roots moved in the night. They were polite about it.'], like: ['We turned your shelves today. The left ones were cold.', 'The rats know whose shelves they are. We told them.'] };
// the people who live here. at = standing, way = walking back and forth
const P = (n, look, o) => ({ n, look, night: 1, stays: 1, ...o });
export const CREW = {
  v_one: P('One of the Pale', L(S, 3, 'hood', S, 0), { at: [66.6, 12.4], dir: 0, l: ['Shh.', 'Lower.'] }),
  v_two: P('One of the Pale', L(B, 2, 'hair', S, 0), { way: [[68.6, 11.4], [74, 11.8], [80, 11.2]], l: ['Left hand on the wall. Always the left.', 'Eleven steps. Then the bucket.'] }),
  v_three: P('One of the Pale', L(G, 1, 'kerchief', S, 0, { skirt: 1 }), { at: [73, 12], dir: 1, l: ['These are ready. Hear how full they are?'] }),
  v_four: P('One of the Pale', L(S, 2, 'hood', G, 0), { at: [77.6, 12], dir: 3, l: ['Somebody is coming. Two boots. One has a nail in it.'] }),
  v_kid: P('A pale child', L(S, 2, 'hair', S, 0, { small: 1 }), { way: [[78, 11.5], [74, 11.7], [70, 11.2]], l: ['I have seen the sun. It was on a tin.', 'You are it. Nobody can see that you are it.'] }),
  v_door: P('One of the Pale', L(S, 3, 'hood', S, 0), { at: [61.4, 18.4], dir: 0, l: ['Lamp down before the bend.'] }),
  v_old: P('The oldest of the Pale', L(G, 2, 'hood', S, 0, { beard: S[6] }), { at: [80.6, 11.6], dir: 0, l: ['I put mine out first. Then it was quiet, so we stayed.', 'You can count people by their breathing. We are short of one.'] }),
  v_batt: P('One of the Pale', L(S, 2, 'hair', S, 0), { way: [[73.4, 17.6], [83.6, 17.6]], l: ['They still hum, some of them. I keep them company.'] }),
  v_cable: P('One of the Pale', L(B, 2, 'hood', S, 0), { way: [[52, 41], [64, 41.5]], l: ['The cables are warm at four. Nobody knows why four.'] }),
  v_track: P('Savva, trackman', L(U, 1, 'cap', B, 1, { beard: S[5] }), { at: [45, 25.5], dir: 0, l: ['Forty years on this kilometre. It has moved more than I have.', 'Mind the third sleeper.'] }),
  v_guard: P('Rimma, night guard', L(G, 2, 'ushanka', B, 1), { at: [20.4, 64.9], dir: 0, l: ['Nobody has relieved me. So I am still on.', 'Who goes there. I have to ask.'] }),
};
export const SAVVA = { pay: 3, t: 'The roots close two ways every third day, and open two others. I used to cut them myself. Now I have a knee.\n\nCut one, come and tell me, and there are three rounds in it. Mind the noise. It carries.' };
export const RIMMA = { give: 3, n: 2, seeds: ['s_onion', 's_potato', 's_beet', 's_worm', 's_tomato'], t: 'I guard the seed vault. Nobody has come to rob it since the first winter, which shows that I am good at it.\n\nI am tired of tins. Bring me three pale caps and I may forget to count a drawer. Once a day.' };
export const CALLS = ['A woman reads slowly, as if from a list.', 'A man reads, and behind him somebody is washing up.', 'Somebody breathes, and then reads.', 'A child reads, and stumbles on the long words.'];
// the small rooms: id, name, x, y, w, h, and what you think
export const NOOK = [
  ['relay', 'The Relay Room', 30, 21, 5, 5, 'Every switch on the line went through here. Some of them still click.'], ['cabin', "The Trackman's Cabin", 42, 23, 6, 3, 'It is exactly as wide as a bed and a stove.'],
  ['batt', 'The Battery Room', 75, 15, 7, 5, 'Two hundred jars. You can taste it on your teeth.'], ['tools', 'The Tool Store', 104, 27, 6, 4, 'Every tool has its outline painted on the wall. Most of the outlines are empty.'],
  ['wc', 'The Staff Toilets', 115, 23, 7, 5, 'Three doors. Somebody has made a bed behind the fourth.'], ['phone', 'The Signal Room', 17, 38, 6, 4, 'Three telephones. Two of them are dead.'],
  ['cable', 'The Cable Way', 50, 40, 26, 3, 'The whole south track goes by on the other side of the bricks.'], ['store', 'The Sample Store', 58, 56, 7, 4, 'Jars with labels. On the last shelf only labels.'],
  ['valve', 'The Valve Room', 68, 58, 6, 4, 'OPEN, says one wheel. OPEN, says the other.'], ['sick', 'The Sick Room', 80, 56, 6, 4, 'He locked himself in to be safe. He was, from everything else.'],
  ['guard', "The Night Guard's Room", 15, 62, 7, 4, 'A chair, a radio, and a rota with one name on it.'], ['air', 'The Air Shaft', 118, 7, 7, 5, 'The ladder goes up into the dark. The air smells of snow.'], ['under', 'The Hide', 111, 47, 7, 5, 'Somebody lived here, and was careful.'],
];
