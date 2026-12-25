// The Deep: everything a trip down is made of. Nothing here is a story. It is a box of parts that never lands the same way twice.
import { M, W } from '../art/bake.js';
import { B, G, U, S } from '../palette.js';

// What a level can be. foes = [kind, how common], loot = what stands along the walls, deco = what only stands there.
export const THEMES = {
  dry: { n: ['Service Level', 'Cable Gallery', 'Pump Stairs', 'Lower Passage'], hint: 'Dry air, old dust. Something small runs off when you open the door.', wall: W.LINING, wall2: W.BRICK, mat: M.CONC, mat2: M.GRATE, amb: [0.185, 0.2, 0.25], lamp: ['redlamp', 'tube'], foes: [['rat', 5], ['blind', 3], ['puffer', 1], ['moth', 1], ['ghoul', 2, 2], ['scav', 0.7, 2], ['echo', 0.6, 3], ['brood', 0.4, 4]], loot: ['locker', 'shelf', 'suitcase', 'desk'], deco: ['barrel', 'pipes', 'reel', 'table'] },
  flood: { n: ['Drowned Works', 'Sump', 'Sluice Hall', 'The Lower Water'], hint: 'You can hear water. Your steps will be loud, and theirs will not.', wall: W.TEAL, wall2: W.LINING, mat: M.CONC, mat2: M.TILE, pool: M.WATER, amb: [0.17, 0.205, 0.245], lamp: ['tube', 'lamp'], foes: [['rat', 3], ['blind', 4], ['pod', 2], ['ghoul', 2, 2], ['echo', 0.8, 3]], loot: ['locker', 'suitcase', 'corpse', 'shelf'], deco: ['barrel', 'pipes', 'boat'] },
  depot: { n: ['Depot', 'Freight Hold', 'Arsenal', 'Repair Hall'], hint: 'Gun oil and cigarette smoke. Somebody lives down there.', wall: W.METAL, wall2: W.BRICK, mat: M.CONC, mat2: M.GRATE, amb: [0.2, 0.19, 0.24], lamp: ['bulb', 'redlamp'], foes: [['bandit', 6], ['rat', 2], ['blind', 1], ['ghoul', 2, 2], ['scav', 0.6, 2]], loot: ['ammobox', 'locker', 'ammobox', 'corpse'], deco: ['sandbags', 'boomer', 'reel', 'casings', 'bunk'], boom: 2 },
  growth: { n: ['The Growth', 'Spore Vault', 'Soft Rooms', 'Root Cellar'], hint: 'Warm and sweet. The door handle is damp.', wall: W.ROCK, wall2: W.ROCK, mat: M.MOSS, mat2: M.DIRT, pool: M.SLUDGE, cave: 1, amb: [0.176, 0.212, 0.222], lamp: ['glows'], foes: [['pod', 4], ['moth', 4], ['puffer', 3], ['blind', 1]], loot: ['corpse', 'suitcase', 'shelf'], deco: ['bigcap', 'redcap', 'bluecap', 'puffs', 'worms'] },
  ward: { n: ['Sealed Ward', 'Laboratory', 'Clean Room', 'Observation'], hint: 'White tiles behind the door. The counter clicks once, and then again.', wall: W.CREAM, wall2: W.TEAL, mat: M.TILE, mat2: M.CONC, amb: [0.195, 0.205, 0.24], lamp: ['tube', 'tube'], foes: [['blind', 5], ['puffer', 3], ['moth', 1], ['ghoul', 3, 2], ['shade', 1, 3]], loot: ['desk', 'medshelf', 'desk', 'locker'], deco: ['cot', 'radbarrel', 'table'], hot: 1, rich: 1.25 },
};

// What waits behind a door besides the theme. Every one of them gives something and takes something.
export const TWISTS = {
  plain: { n: '', d: '', w: 4 },
  dark: { n: 'No lamps', d: 'Not one lamp is lit down there. Half as much again to find.', w: 2, find: 1.5 },
  air: { n: 'Bad air', d: 'The air is bad and eats your filters. Twice as many pre-war parts.', w: 2, from: 2, air: 0.35, core: 2 },
  crowd: { n: 'Crowded', d: 'A lot of feet moving. More of everything that can bleed, and they carry more.', w: 2, foes: 1.6, drop: 1.6 },
  restless: { n: 'Restless', d: 'It is already half awake. There is a strongbox, for certain.', w: 2, heat: 1.7, hold: 1, find: 1.2 },
  calm: { n: 'Quiet', d: 'So quiet that you hear your own watch. Less to find, and less that finds you.', w: 1.4, heat: 0.5, foes: 0.7, find: 0.7 },
};

// How awake the dark is. It never goes back down while you stay.
export const STAGES = [[0, 'Asleep'], [30, 'Stirring'], [60, 'Awake'], [100, 'Hunting you']];

// Habits: chosen by a cold camp fire, one of three. They last until you are back in the light, and they stack.
export const HABITS = {
  hard: { n: 'Hit Harder', d: '20% more damage.', dmg: 1.2 },
  soft: { n: 'Soft Hands', d: 'Everything you do is 35% quieter. The dark wakes slower.', hush: 0.65 },
  lungs: { n: 'Shallow Breaths', d: 'Filters last twice as long.', air: 0.5 },
  magpie: { n: 'Magpie', d: '30% more to find in every box and pocket.', find: 1.3 },
  thick: { n: 'Thick Skin', d: 'You take 18% less damage.', take: 0.82 },
  blood: { n: 'Warm Hands', d: 'Every kill gives back 4 health.', leech: 4 },
  quick: { n: 'Light Feet', d: 'You move 12% faster.', speed: 1.12 },
  drill: { n: 'Drill', d: 'You reload 30% faster.', reload: 0.7 },
  spark: { n: 'Bad Gas', d: 'One in four of those you kill blows up. Keep your distance.', burst: 0.25 },
  hunter: { n: 'Big Game', d: '40% more damage to the marked ones, and they drop twice as much.', big: 1.4, bigdrop: 2 },
  glass: { n: 'Nothing to Lose', d: '55% more damage. You take 30% more.', dmg: 1.55, take: 1.3, bold: 1 },
  greed: { n: 'One More Box', d: '70% more to find. The dark wakes almost twice as fast.', find: 1.7, heat: 1.8, bold: 1 },
  deepcalm: { n: 'Second Wind', d: 'Going down a level gives back a third of your health.', rest: 0.34 },
};

// The marked ones: an ordinary creature with one thing wrong with it.
export const MARKS = {
  old: { n: 'Old', hp: 2.5, dmg: 1.25, c: '#c9b48c' },
  quick: { n: 'Quick', hp: 1.2, v: 1.4, c: '#7fb7d8' },
  hot: { n: 'Glowing', hp: 1.6, rad: 2.4, c: '#a5d852' },
  plated: { n: 'Plated', hp: 1.3, armor: 0.45, c: '#9da89f', t: 'Bullets slide off. Fire and blows do not.' },
  full: { n: 'Swollen', hp: 1.5, boom: 1, c: '#d4513d' },
};

// What a weapon from down there can be better at. lo/hi = how much, k = which number it changes. The rest are tricks.
export const TRAITS = {
  bore: { n: 'Hard-hitting', k: 'dmg', lo: 1.1, hi: 1.35, d: v => `${pc(v)} more damage` },
  slick: { n: 'Slick', k: 'rate', lo: 0.9, hi: 0.72, d: v => `Fires ${pc(1 / v)} faster` },
  tidy: { n: 'Well-oiled', k: 'reload', lo: 0.85, hi: 0.6, gun: 1, d: v => `Reloads ${pc(1 / v)} faster` },
  true: { n: 'True', k: 'spread', lo: 0.75, hi: 0.45, gun: 1, d: v => `${pc(2 - v)} tighter spread` },
  deep: { n: 'Deep-chambered', k: 'mag', lo: 1.2, hi: 1.7, gun: 1, d: v => `${pc(v)} larger magazine` },
  hush: { n: 'Muffled', k: 'noise', lo: 0.7, hi: 0.35, gun: 1, d: v => `${pc(2 - v)} quieter` },
  long: { n: 'Long', k: 'reach', lo: 1.12, hi: 1.35, melee: 1, d: v => `${pc(v)} longer reach` },
  fire: { n: 'Burning', lo: 0.16, hi: 0.4, d: v => `${pp(v)} chance to set what it hits on fire` },
  lucky: { n: 'Lucky', lo: 0.06, hi: 0.18, d: v => `${pp(v)} chance to do triple damage` },
  thirsty: { n: 'Thirsty', lo: 2, hi: 6, d: v => `Every kill gives ${Math.round(v)} health` },
  burst: { n: 'Bursting', lo: 0.14, hi: 0.34, d: v => `${pp(v)} chance that what it kills blows up` },
  pierce: { n: 'Piercing', lo: 1, hi: 2.9, gun: 1, d: v => `Goes through ${Math.floor(v)} ${v < 2 ? 'body' : 'bodies'} and into the next` },
  greedy: { n: 'Greedy', lo: 3, hi: 11, d: v => `Everything it kills drops up to ${Math.round(v)} caps` },
};
const pc = v => Math.round((v - 1) * 100) + '%', pp = v => Math.round(v * 100) + '%';
export const QUALITY = ['', 'Sound', 'Fine', 'Rare', 'Legendary'];
export const BASES = [['pipe', 0], ['spike', 0], ['nagan', 0], ['truba', 0], ['kosar', 2], ['obrez', 2], ['tarakan', 3], ['vint', 4]]; // [weapon, from which depth]
export const KESHA = { n: 'Uncle Kesha', r: 'Open for business, for some reason', look: { coat: B, ci: 3, hat: 'hood', hatc: G, hi: 2, beard: S[5], pack: 1, pants: U[1], skin: 1 } };
export const FOLK = { kesha: KESHA };
export const FOES6 = { puffer: { hp: 17, v: 66, dmg: 26, xp: 12, r: 9, h: 10 }, pod: { hp: 34, v: 0, dmg: 9, xp: 14, r: 9, h: 16 }, obkhod: { hp: 420, v: 46, dmg: 38, xp: 140, r: 10, h: 26 } };
