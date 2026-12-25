// The city: a fixed plan of streets and houses. What lies in them, and what lives in them, changes from day to day.
import { M, W } from '../art/bake.js';

export const CITY = { w: 124, h: 100 };
// [x, y, w, h, which way it runs]. The outer two tiles are pavement.
export const STREETS = [[22, 4, 12, 93, 'v', 'Kirpichnaya Street'], [64, 4, 12, 93, 'v', 'Vokzalnaya Street'], [104, 4, 10, 93, 'v', 'Rechnaya Street'], [3, 22, 118, 10, 'h', 'Severny Lane'], [3, 54, 118, 13, 'h', 'Prospekt Truda'], [3, 84, 72, 9, 'h', 'Tikhy Lane']];
// Closed houses. st = what it is made of, H = how tall the front is in pixels, holes = [x, height, size], pits = holes in the roof.
export const HOUSES = [
  { x: 3, y: 7, w: 12, h: 15, st: 'panel', H: 92, ivy: 0.5, doors: [30, 128], balc: 1, holes: [[150, 58, 21]], pits: [[140, 40, 20]] }, { x: 16, y: 11, w: 6, h: 11, st: 'brick', H: 60, ivy: 0.75, doors: [48], holes: [], pits: [] },
  { x: 34, y: 7, w: 13, h: 15, st: 'stalin', H: 88, ivy: 0.42, doors: [104], holes: [[36, 62, 17]], pits: [], sign: 'GOSTINITSA  ROSSIYA', signAt: 52 },
  { x: 89, y: 6, w: 15, h: 16, st: 'panel', H: 94, ivy: 0.55, doors: [36, 176], balc: 3, holes: [[118, 66, 27], [206, 30, 13]], pits: [[110, 60, 30]] },
  { x: 114, y: 5, w: 10, h: 17, st: 'panel', H: 92, ivy: 0.6, doors: [40], balc: 2, holes: [], pits: [] }, { x: 114, y: 34, w: 10, h: 20, st: 'stalin', H: 84, ivy: 0.5, doors: [44], holes: [[84, 54, 16]], pits: [[70, 90, 24]] }, { x: 114, y: 70, w: 10, h: 14, st: 'brick', H: 64, ivy: 0.8, doors: [40], holes: [], pits: [] },
  { x: 15, y: 40, w: 7, h: 14, st: 'panel', H: 80, ivy: 0.6, doors: [56], balc: 2, holes: [], pits: [] }, { x: 95, y: 41, w: 9, h: 13, st: 'plaster', H: 62, ivy: 0.7, doors: [72], shop: '#6a2a25', holes: [], pits: [[60, 60, 18]], sign: 'KNIGI', signAt: 20 },
  { x: 34, y: 69, w: 13, h: 15, st: 'panel', H: 90, ivy: 0.48, doors: [40, 152], balc: 1, holes: [[94, 48, 24]], pits: [[96, 70, 26]] }, { x: 3, y: 69, w: 5, h: 15, st: 'brick', H: 58, ivy: 0.85, doors: [40], holes: [], pits: [] },
  { x: 3, y: 94, w: 14, h: 9, st: 'plaster', H: 60, ivy: 0.6, doors: [], holes: [], pits: [[120, 40, 18]] }, { x: 38, y: 94, w: 22, h: 9, st: 'panel', H: 60, ivy: 0.55, doors: [], holes: [], pits: [] },
];
// Houses you can walk into. gates = [tile along the front, width], back = a door on the other side, rooms = inner walls [x, y, w, h] from the corner.
export const OPEN = [
  { id: 'metro', x: 8, y: 68, w: 11, h: 9, st: 'stalin', H: 46, ivy: 0.34, gates: [[4, 3]], walls: [], mat: M.MARB, inner: W.CREAM, sign: 'METRO', lit: '#d4513d', n: 'Metro' },
  { id: 'apteka', x: 76, y: 12, w: 10, h: 10, st: 'plaster', H: 50, ivy: 0.5, shop: '#34506a', gates: [[4, 2]], back: [[7, 2]], walls: [], mat: M.TILE, inner: W.TEAL, sign: 'APTEKA No 4', n: 'Pharmacy', loot: ['medshelf', 'medshelf', 'counter', 'medshelf', 'desk'], foes: ['puffer', 'blind', 'ghoul'] },
  { id: 'univermag', x: 50, y: 9, w: 14, h: 13, st: 'stalin', H: 64, ivy: 0.42, shop: '#8b4335', gates: [[3, 2], [9, 2]], back: [[2, 2]], walls: [[7, 1, 1, 4]], mat: M.TILE, inner: W.CREAM, sign: 'UNIVERMAG', n: 'Department store', loot: ['rack2', 'rack2', 'counter', 'rack2', 'suitcase', 'shelf', 'crate2'], foes: ['blind', 'bandit', 'rat'] },
  { id: 'garage', x: 4, y: 32, w: 13, h: 8, st: 'brick', H: 38, ivy: 0.7, gates: [[2, 2], [8, 3]], walls: [[6, 1, 1, 5]], mat: M.CONC, inner: W.BRICK, sign: 'GARAZH', n: 'Garages', loot: ['metal', 'metal', 'scrap', 'metal'], foes: ['rat', 'bandit'] },
  { id: 'canteen', x: 3, y: 43, w: 11, h: 11, st: 'green', H: 50, ivy: 0.55, shop: '#9c7b38', gates: [[5, 2]], back: [[2, 2]], walls: [[1, 5, 5, 2]], mat: M.TILE, inner: W.TEAL, sign: 'STOLOVAYA', n: 'Canteen', loot: ['counter', 'fridge', 'fridge', 'shelf'], foes: ['rat', 'blind'] },
  { id: 'palace', x: 38, y: 32, w: 21, h: 14, st: 'stalin', H: 76, ivy: 0.46, gates: [[9, 3]], back: [[3, 2], [16, 2]], walls: [[6, 1, 1, 5], [6, 9, 1, 4], [14, 1, 1, 4], [14, 8, 1, 5]], mat: M.WOOD, inner: W.RED, sign: 'DOM KULTURY', holes: [[70, 50, 15]], pits: [[250, 40, 24]], n: 'House of Culture', loot: ['desk', 'suitcase', 'locker', 'desk', 'shelf', 'safe2', 'suitcase', 'locker'], foes: ['blind', 'bandit', 'puffer', 'moth', 'ghoul'] },
  { id: 'school', x: 77, y: 37, w: 17, h: 17, st: 'brick', H: 66, ivy: 0.6, gates: [[8, 2]], back: [[8, 2]], walls: [[1, 7, 3, 3], [7, 7, 2, 3], [14, 7, 2, 3], [6, 2, 1, 6], [11, 2, 1, 6], [6, 10, 1, 2]], mat: M.WOOD, inner: W.CREAM, sign: 'SHKOLA No 12', n: 'School', loot: ['desk', 'locker', 'desk', 'locker', 'shelf', 'suitcase', 'locker'], foes: ['blind', 'moth', 'rat', 'ghoul'] },
  { id: 'flats', x: 49, y: 71, w: 15, h: 13, st: 'plaster', H: 60, ivy: 0.66, gates: [[3, 2], [10, 2]], back: [[6, 2]], walls: [[7, 5, 1, 7], [1, 5, 3, 2], [11, 5, 3, 2]], mat: M.WOOD, inner: W.CREAM, sign: '', n: 'Flats', loot: ['fridge', 'telly', 'suitcase', 'fridge', 'locker', 'telly', 'suitcase'], foes: ['rat', 'blind', 'puffer', 'ghoul'] },
  { id: 'militia', x: 77, y: 69, w: 13, h: 11, st: 'plaster', H: 54, ivy: 0.62, gates: [[5, 2]], walls: [[8, 1, 1, 3], [8, 7, 1, 3]], mat: M.TILE, inner: W.TEAL, sign: 'MILITSIYA', n: 'Militia post', loot: ['ammobox', 'locker', 'desk', 'locker', 'metal'], foes: ['bandit', 'bandit'] },
];
// No roof, not many walls. [x, y, w, h]
export const RUINS = [[92, 69, 11, 10]];
export const COVERS = [{ id: 'yard', x: 48.4, y: 19.4, n: 'the yard behind the hotel' }, { id: 'river', x: 111.4, y: 50.6, n: 'Rechnaya Street' }, { id: 'park', x: 97.6, y: 90.5, n: 'the park' }];
export const COVER_COST = { scrap: 10, wood: 4 };
// What the sky does. wet = noise is drowned, far = how far things see you, amb = colour of the light.
export const WEATHER = {
  grey: { n: 'Overcast', w: 4, hush: 1, see: 1, amb: [1, 1, 1] }, rain: { n: 'Rain', w: 3, hush: 0.55, see: 0.85, amb: [0.8, 0.87, 0.95], d: 'Rain on the roofs. It covers your steps.' }, fog: { n: 'Patches of fog', w: 2.4, hush: 1, see: 1, amb: [0.95, 0.98, 0.97], d: 'Fog is settling here and there. Inside it they see less of you, and you see less of them.' }, ash: { n: 'Ash in the air', w: 1.4, hush: 1, see: 1, amb: [0.98, 0.9, 0.8], hot: 1.6, d: 'Ash is falling. The counter does not like it.' },
};
// Where fog likes to gather: [x, y, half width, half height, how often it is there]. Damp and low places mostly, never by the stairs home.
export const HOLLOWS = [[87, 88, 13, 8, 0.95], [109, 60, 9, 11, 0.8], [109, 86, 9, 9, 0.6], [51, 88, 13, 6, 0.65], [70, 80, 9, 9, 0.45], [40, 38, 9, 9, 0.5], [84, 34, 12, 6, 0.55], [70, 14, 10, 9, 0.5], [28, 12, 9, 8, 0.45], [98, 26, 11, 6, 0.45], [58, 47, 9, 6, 0.35], [92, 60, 11, 6, 0.35]];
export const FOGGY = { fog: 1, grey: 0.4, rain: 0.25, ash: 0 }; // how many of them are filled, in each kind of weather
export const FRONT = [[0, 'Still'], [45, 'Wind is rising'], [78, 'Get indoors soon'], [100, 'Black wind']];
// Something worth walking for. Two or three of these are out there every day.
export const LEADS = {
  convoy: { n: 'Smoke', d: 'Smoke. Something is burning that was not burning yesterday.', in: 'A crashed scavenger truck' }, beacon: { n: 'A red light', d: 'A red light is blinking. Somebody wanted something to be found.', in: 'A dropped beacon' },
  stalker: { n: 'Crows', d: 'Crows are circling over one spot. They have found somebody.', in: 'A stalker who did not make it back' }, cache: { n: 'An army safe', d: 'A scrap of paper on the pavilion wall: an address, and the word SAFE underlined twice.', in: 'An army safe' },
};
export const FOES7 = { dog: { hp: 34, v: 92, dmg: 10, xp: 14, r: 9, h: 10 }, boar: { hp: 170, v: 48, dmg: 30, xp: 46, r: 14, h: 18 }, kite: { hp: 60, v: 90, dmg: 24, xp: 34, r: 13, h: 14, fly: 1 }, bear: { hp: 620, v: 74, dmg: 46, xp: 220, r: 19, h: 30, boss: 'The Zoo Bear' } };
