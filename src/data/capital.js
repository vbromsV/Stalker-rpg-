// The people of Monetny Dvor and what they say. Clothes are worn and grey: colour belongs to the lamps.
import { S, B, R, E } from '../palette.js';
const RAG = [['#24262a', '#33363a', '#45484b', '#585b5c', '#6c6e6c'], ['#241e1a', '#352c26', '#483d34', '#5c5044', '#716455'], ['#20231f', '#2f332d', '#41463d', '#545a4e', '#686e60'], ['#2a1d1a', '#3e2c27', '#523c35', '#665047', '#7a6459']];
const L = (c, ci, hat, h, o) => ({ coat: RAG[c], ci, ...(hat === 'hair' ? { hair: [B[1], B[2], '#4a3a2e', S[5]][h] } : { hat, hatc: RAG[h] }), ...o });
// at = where they stand, in tiles
export const FOLK = {
  cap_sidor: { n: 'Sidor', r: 'Holds the lamp on the salt wagon', at: [10.6, 62.4], dir: 0, look: L(1, 2, 'ushanka', 3, { beard: S[5], pack: 1 }) },
  cap_foma: { n: 'Foma', r: 'Head of the porters', at: [27.6, 54.6], dir: 0, look: L(3, 2, 'cap', 1, { beard: B[2], apron: 1 }) },
  cap_room: { n: 'Fima', r: 'Has the keys', at: [36.4, 53.6], dir: 0, look: L(0, 2, 'kerchief', 3, { skirt: 1 }) },
  cap_gear: { n: 'Rurik', r: 'Sells to people who go out there', at: [43.4, 53.6], dir: 0, look: L(2, 2, 'hair', 0, { beard: B[1], armor: 1 }) },
  cap_bar: { n: 'Taras', r: 'The Last Stop', at: [54, 53.4], dir: 0, look: L(1, 3, 'hair', 3, { apron: 1, beard: S[5] }) },
  cap_soup: { n: 'Baba Nyura', r: 'Soup', at: [64.6, 56.2], dir: 0, look: L(3, 3, 'kerchief', 1, { apron: 1, skirt: 1 }) },
  cap_race: { n: 'Filya', r: 'Owner of four cockroaches', at: [68, 57], dir: 0, look: L(0, 1, 'cap', 2, { scarf: E[1] }) },
  cap_guard: { n: 'Kassian', r: 'Guard at the Great Stairs', at: [68.4, 51.8], dir: 0, look: L(0, 1, 'helmet', 0, { armor: 1 }) },
  cap_lib: { n: 'Agnessa', r: 'The reading room', at: [77, 53.6], dir: 0, look: L(2, 1, 'hair', 3, { glasses: 1, skirt: 1 }) },
  cap_lamp: { n: 'Klara', r: 'Lamps and Comfort', at: [87.6, 53], dir: 0, look: L(1, 1, 'hair', 2, { long: 1, skirt: 1 }) },
  cap_clerk: { n: 'Ludmila', r: 'Papers', at: [59.8, 18], dir: 0, look: L(0, 3, 'hair', 0, { glasses: 1 }) },
  cap_change: { n: 'Isaak', r: 'The rate', at: [72.6, 18], dir: 0, look: L(2, 1, 'cap', 0, { glasses: 1, beard: S[6] }) },
  cap_old: { n: 'Venyamin', r: 'Things From Before', at: [49.6, 17.4], dir: 0, look: L(3, 1, 'hair', 3, { beard: S[6], scarf: R[1] }) },
};
export const WORK = {
  where: { cap_bar: 'the bar on Carriage Street', cap_soup: 'the soup stand at the foot of the stairs', cap_lib: 'the reading room east of the stairs', cap_lamp: 'under the pillar tower in the east', cap_clerk: 'the left booth in the Waiting Hall', cap_change: 'the right booth in the Waiting Hall', cap_old: 'the lane west of the Waiting Hall', cap_gear: 'next to the carriage that stands on its end' },
  goods: { cap_bar: ['a barrel that sloshes', 'a crate of clean glasses'], cap_soup: ['a sack of something that was alive', 'forty spoons'], cap_lib: ['a box of wet books', 'half an encyclopedia'], cap_lamp: ['a rolled-up carpet', 'a chandelier in a pillowcase'], cap_clerk: ['a chest of blank papers', 'a very heavy stamp'], cap_change: ['a sack of bottle caps', 'a scale with a lock on it'], cap_old: ['a grandfather clock', 'a bust with no nose'], cap_gear: ['a bundle of rope', 'a coat that weighs like a person'] },
  open: { cap_bar: 'Careful! CAREFUL. That is the good one.', cap_lib: 'Oh, you carried it the right way up. Nobody does that.', cap_clerk: 'Put it on the desk. Not on the papers. Those are all papers.', cap_old: 'Did he say anything on the way? No? He used to tick.', cap_change: 'You did not open it. I can see that you did not open it. Good.' },
  thanks: ['There. Not a scratch that was not there before.', 'You came up all those stairs with that? Sit down before you fall down.', 'I signed your slip. Foma wants them back.', 'The last one dropped it. The one before that sold it.'],
};
export const NEEDS = {
  power: { n: 'power plant', want: [['fuel', 1, 9], ['wire', 5, 5], ['elec', 3, 6]] },
  water: { n: 'waterworks', want: [['filter', 1, 7], ['chem', 5, 6]] },
  food: { n: 'kitchens', want: [['pale', 10, 7], ['potato', 5, 7], ['beet', 5, 7], ['tushonka', 2, 6]] },
};
export const ROACH = [ // p = how often it wins on an ordinary day, x = what it pays
  { n: 'Comrade', p: 0.42, x: 2, d: 'Large, brown, reliable. Runs as if there were a queue at the other end.' }, { n: 'Ballerina', p: 0.28, x: 3, d: 'Light on all six feet. Sometimes she stops in the middle, and nobody knows why.' },
  { n: 'The Inspector', p: 0.19, x: 4, d: 'Walks slowly and looks at everything. Now and then something frightens him, and then he flies.' }, { n: 'Grandmother', p: 0.11, x: 8, d: 'She is four years old. She has five legs. People cry when she wins.' },
];
export const RUMOUR = ['"The council counts the lamps every night," says the woman opposite. "There is always one more than there should be."', '"There is a way in under the city. My cousin used it. He smells of soap now, and he will not say why."', '"North of here? Shut. But something knocks on that door, and it knocks politely."', '"If you have food to sell, look at the big board in the hall first. Sell on a bad day. Theirs, I mean, not yours."', '"The ones at the Mint do not make bullets any more. They polish old ones. Do not say that out loud."', '"That carriage on its end, the driver still lives at the top. He says he is waiting for the signal."'];
export const BOOKS = ['"How to Grow Tomatoes on a Balcony." Somebody has underlined the word "sun" every time it appears.', 'A timetable for the year of the war. You read it like a novel. The 08:14 is late again and again, and you begin to like it.', '"The Care of Small Engines." You learn something about springs. You did not think that you would.', 'A children\'s book about a bear who goes to the sea. The last page is missing. On the inside of the cover eleven children have written how they think it ends.', 'Poems. Between two pages lies a pressed flower, a real one, and nobody in the queue behind you says a word until you have closed the book.', '"The Moscow Metro: A Guide for Visitors." Monetny Dvor: worth seeing for its arches. You look up. You can see almost half of one.'];
export const PASSERS = [
  { n: 'Porter', look: L(1, 2, 'cap', 0, { pack: 1 }), l: ['Mind your back!', 'Forty-one steps. I have counted them with a wardrobe.'] },
  { n: 'Seamstress', look: L(3, 2, 'kerchief', 0, { skirt: 1, apron: 1 }), l: ['I sew curtains. Everybody wants a wall, and a curtain is a wall.', 'That button is about to go. I am only saying.'] },
  { n: 'Lodger', look: L(0, 2, 'hair', 1), l: ['I share the bed with a man I have never met. He has warm feet.', 'Third floor, behind the car door. You must come and visit.'] },
  { n: 'Boy', look: L(2, 2, 'cap', 1, { small: 1 }), l: ['I know a way from the street to the hall over the roofs. I am not telling.', 'Did you see the carriage? It is STANDING UP.'] },
  { n: 'Girl', look: L(1, 3, 'hair', 0, { small: 1, long: 1, skirt: 1 }), l: ['I was born on a luggage rack.', 'We live over the bar. I know all the songs, and I am not allowed to sing any of them.'] },
  { n: 'Lathe hand', look: L(0, 1, 'cap', 2, { beard: B[2] }), l: ['Nine hours at the Mint. My hands still go up and down.', 'Every cartridge you ever paid with, I have held it.'] },
  { n: 'Widow', look: L(0, 1, 'kerchief', 0, { skirt: 1 }), l: ['My husband built that house. Then he built one on top of it. Then he fell off.', 'I hang the washing at night. It is less talked about.'] },
  { n: 'Clerk', look: L(2, 3, 'hair', 2, { glasses: 1 }), l: ['There is a form for that. There is a form for the form.', 'I walk up these stairs four times a day with one paper.'] },
  { n: 'Refugee', look: L(1, 1, 'hood', 3, { pack: 1 }), l: ['Day pass, day pass, day pass. In the end I will have paid for the stairs.', 'They say you can sleep in the hall if you look as if you are waiting.'] },
  { n: 'Off-duty guard', look: L(0, 2, 'cap', 0, { armor: 1 }), l: ['I guard a door all day. In the evening I sit and look at it.', 'Truce on the street. What you do in the tunnel is your own affair.'] },
  { n: 'Cook\'s boy', look: L(3, 3, 'hair', 0, { apron: 1 }), l: ['Out of the way, hot, hot, hot!', 'It is rat on Tuesdays. The other days it has another name.'] },
  { n: 'Old man', look: L(2, 1, 'ushanka', 1, { beard: S[6] }), l: ['You could see the whole arch when I came. I complained about the draught.', 'My train is delayed. Thirty years. I have written to them.'] },
];
export const CROWDS = {
  any: ['Not here, the ceiling drips.', 'Whose goat is this?', 'I said LEFT of the radiator.', 'It is not a queue. We just stand like this.', 'Who took my ladder?', 'Is it Thursday upstairs too?'],
  good: ['The lamps burn, the soup is hot. Something is going to go wrong.', 'Good week. I bought a chair.'],
  power: ['The lamps blinked again. I count the seconds now.', 'They need fuel at the power plant. It is on the board.'], water: ['The tap coughs. That is never good.', 'Boil it twice, they said on the board. Boil it with what?'], food: ['Did you see what a potato costs? I took my hat off to it.', 'If you have food, go to the board in the hall. They will kiss you.'],
  // lane, from, to (0 to 1), how many
  walks: [['street', 0.12, 0.5, 4], ['street', 0.4, 0.86, 5], ['stairs', 0.04, 0.97, 6], ['west', 0.05, 0.95, 3], ['north', 0.05, 0.95, 4], ['east', 0.05, 0.95, 3], ['back', 0.05, 0.95, 3], ['back2', 0.05, 0.95, 3]],
};
