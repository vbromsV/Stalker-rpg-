// What a weapon can learn. Everything here is data; the rules are in src/memory.js.
export const POINTS = { rat: 1, moth: 1, blind: 3, bandit: 3, vod: 25, kik: 6, rus: 18, lesh: 22, wolf: 20, puffer: 1, pod: 1, obkhod: 14, ghoul: 3, brood: 14, scav: 5, echo: 6, shade: 7 };
export const STAGES = [12, 40, 100]; // a name, a temper, a legend

// The first thing a weapon learns comes from how you used it. w = how much one such kill counts towards it.
export const DEEDS = {
  vod: { w: 40, names: ["Old Man's Tooth", 'Low Tide'], q: 'water', t: n => 'It was there when the Old Man of the Water went under.' },
  lesh: { w: 36, names: ['Bread and Salt', 'The Woodcutter'], q: 'dark', t: n => 'It killed a wood, in the dark, with the lamp out.' },
  wolf: { w: 34, names: ['Past Six', 'The Red Scarf'], q: 'low', t: n => 'It stopped the wolf at km 14. Somebody had knitted that scarf.' },
  rus: { w: 32, names: ['Parsley', 'Say Nothing'], q: 'water', t: n => 'It ended a song at km 11.' },
  kik: { w: 12, names: ['The Shuttle', 'Loose Thread'], q: 'dark', t: n => 'It killed something in the pipes that weighed nothing.' },
  gold: { w: 4, names: ['Goldtooth', 'The Banker', 'Small Fortune'], q: 'gold', t: n => `${n} killed with clean rounds. Somebody could have eaten for a month.` },
  low: { w: 4, names: ['Not Yet', 'One More Day', 'The Argument'], q: 'low', t: n => `${n} killed when you could hardly stand.` },
  dark: { w: 3, names: ['Whisper', 'Good Evening', 'Nobody'], q: 'dark', t: n => `${n} never knew you were there.` },
  bandit: { w: 3, names: ['Toll Paid', 'The Receipt', 'Kind Regards'], q: 'bandit', t: n => `${n} ${n === 1 ? 'man' : 'men'}. It remembers their boots.` },
  blind: { w: 3, names: ['Hush', 'Lullaby', 'Good Night'], q: 'blind', t: n => `${n} of the blind ones. They heard it coming, but only once.` },
  moth: { w: 1.4, names: ['Candle', 'Dustpan', 'Closing Time'], q: 'moth', t: n => `${n} ${n === 1 ? 'moth' : 'moths'}. There is still dust in it.` },
  rat: { w: 1, names: ['Ratcatcher', 'Auntie', 'The Broom'], q: 'rat', t: n => `${n} ${n === 1 ? 'rat' : 'rats'}. Nobody will write a song about that.` },
};
// good = it helps, bad = it does not. Every weapon gets one gift first and one temper later, and the temper always has two sides.
export const QUIRKS = {
  water: { n: 'Knows the water', d: '35% more damage while you stand in water.' },
  gold: { n: 'Expensive taste', d: 'One clean round in four is not used up.' },
  low: { n: 'Stubborn', d: '50% more damage when you have less than a third of your health.' },
  dark: { n: 'Soft-spoken', d: 'Makes a fifth less noise, and hits 30% harder when nobody has seen you.' },
  bandit: { n: 'Holds a grudge', d: '25% more damage to people.' },
  blind: { n: 'Hates the quiet', d: '30% more damage to the blind ones.' },
  moth: { n: 'Dusty', d: '60% more damage to moths.' },
  rat: { n: 'House-proud', d: '50% more damage to rats.' },
  left: { n: 'Pulls left', d: 'It pulls to the left, and hits 14% harder. You get used to it.', gun: 1, mod: { dmg: 1.14 } },
  cold: { n: 'Goes cold', d: 'It turns cold in your hand when a blind one is near. It reloads and swings a little slower.', mod: { reload: 1.12, rate: 1.05 } },
  damp: { n: 'Hates damp', d: 'Jams now and then when you stand in water. On dry ground it is 12% quicker.', gun: 1, mod: { rate: 0.88 } },
  loud: { n: 'Clears its throat', d: '35% louder, 14% more damage.', gun: 1, mod: { noise: 1.35, dmg: 1.14 } },
  hungry: { n: 'Slow to wake', d: '15% weaker until its first kill of the day. After that 15% stronger.' },
  sulks: { n: 'Sulks', d: 'Left alone for three days, it hits 20% softer until it has made up with you. Otherwise 10% harder.' },
  heavy: { n: 'Heavy', d: '20% more damage, a little slower.', melee: 1, mod: { dmg: 1.2, rate: 1.12 } },
};
export const TEMPERS = ['left', 'cold', 'damp', 'loud', 'hungry', 'sulks', 'heavy'];
export const LEGEND = { n: 'People have heard of it', d: '12% more damage. Now and then a bandit recognises it, and stops to think.', mod: { dmg: 1.12 } };
