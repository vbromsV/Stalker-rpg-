// The city: a fixed plan of streets and houses. What lies in them, and what lives in them, changes from day to day.
import { M, W } from '../art/bake.js';

export const CITY = { w: 124, h: 100 };
// Streets bend. [x, y] points that are joined smoothly; v = it runs north and south. r = half the width of the asphalt, in tiles.
export const STREETS = [
  { id: 'avenue', n: 'Prospekt Truda', r: 3.2, pts: [[3, 61], [14, 60], [26, 63], [40, 67], [55, 66], [70, 61], [84, 59.4], [100, 62], [113, 61]] },
  { id: 'severny', n: 'Severny Lane', r: 2, pts: [[3, 27], [14, 24], [25, 27], [40, 23.4], [56, 26], [73, 27], [88, 22], [104, 25], [113, 23]] },
  { id: 'tikhy', n: 'Tikhy Lane', r: 1.9, pts: [[3, 88], [16, 90], [27, 86.4], [42, 88], [63, 86.4], [78, 90], [92, 88], [110, 91]] },
  { id: 'kirp', n: 'Kirpichnaya Street', v: 1, r: 2.2, pts: [[33, 5], [27, 18], [25, 30], [31, 40], [33, 52], [28, 63], [25, 74], [27, 86], [24, 97]] },
  { id: 'vokz', n: 'Vokzalnaya Street', v: 1, r: 2.4, pts: [[73, 5], [70, 14], [73, 28], [66, 38], [62, 50], [67, 62], [68, 74], [63, 86], [66, 97]] },
  { id: 'rech', n: 'Rechnaya Street', v: 1, r: 2.4, pts: [[104, 5], [106, 25], [103, 42], [106, 60], [104, 76], [107, 97]] },
];
export function along(s, t) { const p = s.pts, k = s.v ? 1 : 0; let i = 1; while (i < p.length - 1 && t > p[i][k]) i++; const a = p[i - 1], b = p[i], q = Math.max(0, Math.min(1, (t - a[k]) / (b[k] - a[k]))), e = q * q * (3 - 2 * q); return a[1 - k] + (b[1 - k] - a[1 - k]) * e; }
export const KERB = 1.5; // the pavement, in tiles
// How a house looks: w tiles wide, n storeys, st what it is made of. ok = nobody has shot at it. cut = [column, columns, from storey, to] torn open. fall = [side, width, depth] missing corner.
export const LOOKS = {
  ya: { w: 10, n: 5, st: 'panel', sd: 3, balc: 3, cut: [4, 2, 1, 4], home: [0, 3], door: 1, ivy: 0.3, ladder: 146, rub: [70, 90, 22] }, yb: { ok: 1, w: 9, n: 4, st: 'brick', sd: 8, arch: 2, live: [[4, 2]], ivy: 0.3, shack: 20 },
  yc: { w: 13, n: 5, st: 'stalin', sd: 11, shop: ['#4a2d28', '#5f5444'], sign: 'GOSTINITSA', balc: 4, fall: [1, 70, 70], cut: [5, 3, 1, 3], ivy: 0.3, rub: [110, 96, 26] }, yf: { ok: 1, w: 8, n: 5, st: 'panel', sd: 27, balc: 2, door: 1, ivy: 0.36, live: [[2, 1]] },
  yh: { ok: 1, w: 11, n: 4, st: 'plaster', sd: 35, arch: 3, balc: 4, ivy: 0.3, shack: 110, live: [[1, 2]] }, yn: { ok: 1, w: 14, n: 4, st: 'stalin', sd: 59, arch: 4, balc: 4, live: [[1, 2], [6, 1]], ivy: 0.3, shack: 150 },
  yt: { w: 8, n: 3, st: 'plaster', sd: 97, shop: ['#4a3a28', '#5a5347'], sign: 'KNIGI', ivy: 0.4, cut: [3, 2, 1, 2] }, yo: { ok: 1, w: 6, n: 3, st: 'stalin', sd: 63, door: 1, ivy: 0.34, balc: 3 },
  yr: { ok: 1, w: 9, n: 3, st: 'green', sd: 83, door: 3, shack: 30, ivy: 0.36, ladder: 120 }, yg: { ok: 1, w: 9, n: 3, st: 'plaster', sd: 31, ivy: 0.4, live: [[3, 1]], shack: 80 }, yj: { w: 13, n: 3, st: 'brick', sd: 43, door: 3, ivy: 0.45, fall: [0, 60, 40], shack: 130 }, yp: { ok: 1, w: 11, n: 3, st: 'stalin', sd: 71, balc: 3, ivy: 0.35, live: [[3, 1]] }, yq: { ok: 1, w: 12, n: 3, st: 'brick', sd: 89, ivy: 0.4, shack: 60 }, ys: { w: 10, n: 3, st: 'panel', sd: 47, balc: 3, ivy: 0.4, fall: [1, 60, 50] },
};
// Where they stand: [look, left edge, the street it follows, how far its foot is from the middle of that street]
export const ROWS = [['ya', 3.2, 'severny', -3.5], ['yb', 13.3, 'severny', -3.5], ['yc', 31, 'severny', -3.5], ['yf', 3, 'avenue', -4.8], ['yh', 11.2, 'avenue', -4.8], ['yt', 69.6, 'severny', 14.4], ['yo', 95.6, 'avenue', -4.8], ['yn', 31, 'tikhy', -3.4],
  ['yr', 3, 'tikhy', 12], ['yg', 12.2, 'tikhy', 12], ['yj', 29.6, 'tikhy', 12], ['yp', 42.8, 'tikhy', 12], ['ys', 71, 'tikhy', 12], ['yq', 81.4, 'tikhy', 12], ['yb', 94, 'tikhy', 13.6]];
export const FALLEN = [[57.6, 24.4, -0.27], [73, 19.6, -0.27]]; // the tower across Vokzalnaya: left edge, foot, slope
// Houses you can walk into. gates = [tile along the front, width], back = a door on the other side, walls = inner walls [x, y, w, h] from the corner. den = you can make it yours.
export const OPEN = [
  { id: 'metro', x: 8, y: 68, w: 12, h: 9, st: 'stalin', gates: [[4, 4]], walls: [], mat: M.MARB, inner: W.CREAM, pic: 'ymet', n: 'Metro' },
  { id: 'apteka', x: 45, y: 11, w: 11, h: 10, st: 'plaster', look: { ok: 1, n: 2, sd: 51, shop: ['#2f3a48', '#575548'], sign: 'APTEKA', ivy: 0.3 }, gates: [[4, 2]], back: [[7, 2]], walls: [], mat: M.TILE, inner: W.TEAL, n: 'Pharmacy', loot: ['medshelf', 'medshelf', 'counter', 'medshelf', 'desk'], foes: ['puffer', 'blind', 'ghoul'] },
  { id: 'garage', x: 4, y: 31, w: 13, h: 8, st: 'brick', look: { ok: 1, n: 2, sd: 19, sign: 'GARAZH', ivy: 0.4 }, gates: [[2, 2], [8, 3]], walls: [[6, 1, 1, 5]], mat: M.CONC, inner: W.BRICK, n: 'Garages', loot: ['metal', 'metal', 'scrap', 'metal'], foes: ['rat', 'bandit'] },
  { id: 'palace', x: 37, y: 31, w: 21, h: 14, st: 'stalin', look: { n: 4, sd: 21, sign: 'DOM KULTURY', signx: 40, cut: [10, 3, 1, 2], home: [1, 1], ivy: 0.24, balc: 5 }, gates: [[9, 3]], back: [[3, 2], [16, 2]], walls: [[6, 1, 1, 5], [6, 9, 1, 4], [14, 1, 1, 4], [14, 8, 1, 5]], mat: M.WOOD, inner: W.RED, n: 'House of Culture', loot: ['desk', 'suitcase', 'locker', 'desk', 'shelf', 'safe2', 'suitcase', 'locker'], foes: ['blind', 'bandit', 'puffer', 'moth', 'ghoul'] },
  { id: 'school', x: 68, y: 44, w: 17, h: 11, st: 'brick', look: { ok: 1, n: 3, sd: 43, sign: 'SHKOLA No 12', ivy: 0.36, live: [[1, 2]] }, gates: [[8, 2]], back: [[8, 2]], walls: [[5, 2, 1, 4], [11, 2, 1, 4], [5, 8, 1, 2]], mat: M.WOOD, inner: W.CREAM, n: 'School', loot: ['desk', 'locker', 'desk', 'locker', 'shelf', 'suitcase', 'locker'], foes: ['blind', 'moth', 'rat', 'ghoul'] },
  { id: 'flats', x: 46, y: 72, w: 14, h: 12, st: 'plaster', look: { n: 4, sd: 15, balc: 3, live: [[1, 3]], ivy: 0.32, cut: [4, 2, 1, 3] }, gates: [[2, 2], [10, 2]], back: [[6, 2]], walls: [[7, 5, 1, 6], [1, 5, 3, 2], [11, 5, 2, 2]], mat: M.WOOD, inner: W.CREAM, n: 'Flats', loot: ['fridge', 'telly', 'suitcase', 'fridge', 'locker', 'telly', 'suitcase'], foes: ['rat', 'blind', 'puffer', 'ghoul'] },
  { id: 'militia', x: 86, y: 8, w: 11, h: 10, st: 'plaster', look: { n: 3, sd: 67, sign: 'MILITSIYA', ivy: 0.36, fall: [1, 40, 34] }, gates: [[4, 2]], walls: [[7, 1, 1, 3], [7, 6, 1, 2]], mat: M.TILE, inner: W.TEAL, n: 'Militia post', loot: ['ammobox', 'locker', 'desk', 'locker', 'metal'], foes: ['bandit', 'bandit'] },
  { id: 'kirk', x: 88, y: 65, w: 9, h: 10, st: 'plaster', gates: [[3, 3]], walls: [], mat: M.MARB, inner: W.RED, pic: 'ykirk', n: 'The church', loot: ['suitcase', 'shelf'], foes: ['ghoul', 'moth'] },
  { id: 'lodge', den: 1, x: 18, y: 33, w: 8, h: 9, st: 'brick', look: { ok: 1, n: 2, sd: 23, ivy: 0.4 }, gates: [[3, 2]], walls: [], mat: M.WOOD, inner: W.CREAM, n: "The caretaker's lodge", loot: [] },
  { id: 'office', den: 1, x: 86, y: 46, w: 8, h: 9, st: 'green', look: { ok: 1, n: 2, sd: 73, sign: 'TAKSI', ivy: 0.34 }, gates: [[3, 2]], walls: [], mat: M.WOOD, inner: W.TEAL, n: 'The taxi office', loot: [] },
  { id: 'keeper', den: 1, x: 73, y: 77, w: 8, h: 9, st: 'plaster', look: { ok: 1, n: 2, sd: 91, ivy: 0.5 }, gates: [[3, 2]], walls: [], mat: M.WOOD, inner: W.CREAM, n: "The park keeper's house", loot: [] },
  { id: 'pump', den: 1, x: 93, y: 77, w: 8, h: 8, st: 'brick', look: { ok: 1, n: 2, sd: 99, ivy: 0.44 }, gates: [[3, 2]], walls: [], mat: M.CONC, inner: W.BRICK, n: 'The pump house', loot: [] },
];
// The arcade has walls but no roof any more. [x, y, w, h] of the floor.
export const ARCADE = [78, 31, 19, 11];
export const COVERS = [{ id: 'yard', x: 35.6, y: 28.8, n: 'the yard behind the House of Culture' }, { id: 'river', x: 109.6, y: 46.6, n: 'Rechnaya Street' }, { id: 'park', x: 84.4, y: 83.6, n: 'the park' }];
// Ground that is hot, and always was. The mask does not help there. a = how strong, r in tiles.
export const HOT = [
  { id: 'heli', x: 76, y: 69.6, r: 5.6, a: 3.4, n: "the liquidators' helicopter" }, { id: 'tower', x: 63, y: 26.4, r: 3.8, a: 2.2, n: 'the dust from the tower' }, { id: 'crater', x: 85, y: 60.4, r: 4.2, a: 1, n: 'the crater on the avenue' },
  { id: 'wash', x: 41, y: 8.4, r: 5, a: 3, n: 'the yard where they hosed down the trucks' }, { id: 'bank', x: 109, y: 82, r: 6, a: 3.8, n: 'the low bank' }, { id: 'hall', x: 91, y: 38, r: 3.4, a: 2, n: 'the end of the arcade' },
];
export const THROUGH = 0.5; // how much of it goes straight through a mask
export const WADE = 1.5; // standing in the river water
// Blocks that somebody owns. Who, is different from day to day. near = too close to the stairs for anything worse than dogs.
export const BLOCKS = [
  { id: 'yards', n: 'The courtyards', x: 13, y: 41, r: 10, near: 1 }, { id: 'hotel', n: 'The hotel', x: 36, y: 13, r: 11 }, { id: 'square', n: 'Ploshchad Truda', x: 47, y: 53, r: 10 }, { id: 'tower', n: 'The fallen tower', x: 70, y: 16, r: 11 },
  { id: 'arcade', n: 'The arcade', x: 88, y: 36, r: 11 }, { id: 'flats', n: 'The flats', x: 46, y: 80, r: 11 }, { id: 'park', n: 'The park', x: 84, y: 74, r: 13 }, { id: 'bank', n: 'The river bank', x: 107, y: 52, r: 12 }, { id: 'school', n: 'The school', x: 80, y: 56, r: 9 },
];
export const OWNERS = {
  dog: { n: 'Dogs', sign: 'ybones', d: 'Bones, cracked for the marrow and pushed into a heap. Dogs do that when they mean to stay.', w: 4 }, boar: { n: 'Boar', sign: 'ydig', d: 'The ground has been turned over as if by a plough. There are no ploughs. There are bristles.', w: 3 },
  bear: { n: 'The bear', sign: 'yclaw', d: 'Four lines in the bark, higher than you can reach. The sap has not dried.', w: 1.1 }, kite: { n: 'The bird', sign: 'yfeath', d: 'Feathers as long as your arm, and part of a dog. It feeds here. It looks down before it lands.', w: 2 },
  bandit: { n: 'People', sign: 'yrag', d: 'A red rag and tins on a string. Somebody wants to know when you come, and wants you to know that.', w: 1.8 }, none: { n: 'Nobody', sign: 'yclaw', d: 'Old scratches, with moss in them. Whoever owned this block has gone, and nobody has dared to take it over yet.', w: 1.6 },
};
// Meat on a hook. How many seconds it keeps them busy.
export const BAIT = { pork: 170, som: 170, pike: 120, tushonka: 110, eel: 90, carp: 80 };
export const HOOKS = [[27, 46.6], [60.2, 47], [73.4, 43.2], [100.6, 47], [63.4, 72.4], [86.6, 64.6], [48, 29.4], [100.6, 20.6]];
export const BARRELS = [[23, 66.6], [42.6, 50.2], [60, 30.4], [86, 43.6], [70, 86.6], [100, 65.6], [29.6, 13.6], [79.4, 36.4]];
export const DEN = { board: { wood: 8, scrap: 4 }, mend: { wood: 2 }, bed: { wood: 4, cloth: 6 }, stove: { scrap: 10, wire: 2 }, box: { wood: 6 }, rain: { scrap: 6, wire: 1 }, wash: 25, max: 4 };
// The way over the roofs. s = [x, y, w, h, stone, seed], down = where its ladder stands [on the roof] and [in the city].
export const ROOFS = [
  { id: 'a', n: 'The roofs over the avenue', s: [4, 26, 15, 11, 'plaster', 6], down: [6, 35.4], city: [25, 57.4] }, { id: 'b', n: 'The roof of the hotel', s: [16, 6, 14, 12, 'stalin', 3], down: [18, 9], city: [30, 21.2] },
  { id: 'c', n: 'The roof of the House of Culture', s: [25, 24, 15, 12, 'stalin', 8], down: [37.6, 34.4], city: [59.2, 45.4] }, { id: 'd', n: 'The side of the fallen tower', s: [38, 6, 15, 10, 'panel', 4], down: [40, 9], city: [57, 23.4] },
  { id: 'e', n: 'The roof of the school', s: [47, 23, 14, 11, 'brick', 2], down: [59, 32.4], city: [85.5, 56] }, { id: 'f', n: 'The roof over Tikhy Lane', s: [27, 42, 15, 10, 'panel', 9], down: [39.6, 50.4], city: [61.2, 84.4] },
];
export const SPANS = [{ id: 'ac', a: [19, 31.4], b: [25, 30.4] }, { id: 'ab', a: [16.6, 26], b: [18, 18] }, { id: 'bd', a: [30, 11.6], b: [38, 10.6] }, { id: 'cd', a: [38.6, 24], b: [42, 16] }, { id: 'ce', a: [40, 29.6], b: [47, 28.6] }, { id: 'cf', a: [32.4, 36], b: [33.4, 42] }, { id: 'de', a: [50.4, 16], b: [51.4, 23] }];
export const SPAN = { lay: { wood: 8, cloth: 4 }, mend: { wood: 2 }, max: 3 };
export const COVER_COST = { scrap: 10, wood: 4 };
// What the sky does. wet = noise is drowned, far = how far things see you, amb = colour of the light.
export const WEATHER = {
  grey: { n: 'Overcast', w: 4, hush: 1, see: 1, amb: [1, 1, 1] }, rain: { n: 'Rain', w: 3, hush: 0.55, see: 0.85, amb: [0.8, 0.87, 0.95], hot: 1.3, d: 'Rain on the roofs. It covers your steps, and it washes the dust down on you.' }, fog: { n: 'Patches of fog', w: 2.4, hush: 1, see: 1, amb: [0.95, 0.98, 0.97], d: 'Fog is settling here and there. Inside it they see less of you, and you see less of them.' }, ash: { n: 'Ash in the air', w: 1.4, hush: 1, see: 1, amb: [0.98, 0.9, 0.8], hot: 1.6, d: 'Ash is falling. The counter does not like it.' },
};
// Where fog likes to gather: [x, y, half width, half height, how often it is there]. Damp and low places mostly, never by the stairs home.
export const HOLLOWS = [[80, 74, 11, 7, 0.95], [112, 46, 8, 13, 0.8], [109, 82, 9, 9, 0.6], [44, 89, 12, 5, 0.6], [66, 80, 8, 8, 0.4], [14, 41, 10, 6, 0.5], [88, 35, 10, 7, 0.4], [71, 12, 9, 7, 0.5], [32, 12, 8, 8, 0.4], [101, 24, 9, 6, 0.45], [48, 54, 10, 6, 0.3], [94, 60, 10, 5, 0.35]];
export const FOGGY = { fog: 1, grey: 0.4, rain: 0.25, ash: 0 }; // how many of them are filled, in each kind of weather
export const FRONT = [[0, 'Still'], [45, 'Wind is rising'], [78, 'Get indoors soon'], [100, 'Black wind']];
// Something worth walking for. Two or three of these are out there every day.
export const LEADS = {
  convoy: { n: 'Smoke', d: 'Smoke. Something is burning that was not burning yesterday.', in: 'A crashed scavenger truck' }, beacon: { n: 'A red light', d: 'A red light is blinking. Somebody wanted something to be found.', in: 'A dropped beacon' },
  stalker: { n: 'Crows', d: 'Crows are circling over one spot. They have found somebody.', in: 'A stalker who did not make it back' }, cache: { n: 'An army safe', d: 'A scrap of paper on the pavilion wall: an address, and the word SAFE underlined twice.', in: 'An army safe' },
};
export const FOES7 = { dog: { hp: 34, v: 92, dmg: 10, xp: 14, r: 9, h: 10 }, boar: { hp: 170, v: 48, dmg: 30, xp: 46, r: 14, h: 18 }, kite: { hp: 60, v: 90, dmg: 24, xp: 34, r: 13, h: 14, fly: 1 }, bear: { hp: 620, v: 74, dmg: 46, xp: 220, r: 19, h: 30, boss: 'The Zoo Bear' } };
