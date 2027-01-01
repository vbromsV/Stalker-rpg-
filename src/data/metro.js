// The lines you can learn by heart: what they are called, what shifts from time to time, and what you can change for good.
import { NOOK } from './green.js';
export const SHIFT = 3; // days between one state of things and the next
export const LINE = {
  rustrun: {
    quest: 'front', places: [
      ['range', 'The Shooting Range', 18, 31, 21, 8, 'The figures at the far end have been given names. Somebody has crossed them out again, one at a time.'],
      ['toll', 'The Toll', 57, 11, 16, 14, 'A tin with a slit in the lid, and a machine gun, in case you do not feel charitable.'],
      ['hall', 'Workshop 6', 82, 22, 13, 7, 'They used to mend trains here. Now they mend the holes in each other.'],
      ['nest', "The Finders' Nest", 73, 34, 25, 11, 'Everything in here belonged to somebody. There is a shelf only for shoes.'],
      ['noman', "No Man's Land", 117, 12, 16, 12, 'Fourteen steps wide. They have been fighting over it since the spring.'],
      ['train', 'Zapasnaya', 111, 33, 31, 13, 'An armoured train with washing on it. It will never go anywhere, and that is the point.'],
      ['depot', 'The Arms Depot', 149, 11, 17, 18, 'Every crate has a number, and every number is in a book, and the book is about you now.'],
      ['staff', "The Colonel's Office", 161, 33, 18, 10, 'The cup is still warm. They refill it every morning. He has been dead for two years.'],
      ['gate', 'The Iron Gate', 188, 11, 13, 14, 'Behind it somebody is hammering, and nobody is shooting. You had forgotten what that sounds like.'],
      ['cable', 'The Cable Passage', 64, 4, 40, 3, 'You can hear them through the floor. One of them is singing. He has a nice voice.'],
    ],
    fixes: {
      cable: { n: 'A choked passage', d: 'Cable, silt and somebody\'s barricade from the other side. Behind it the passage goes on, right over the heads of the Column, and comes down behind the Iron Gate.', b: 'Shore it up and dig', cost: { wood: 6, scrap: 4 }, done: 'You are through. Now there is a way past all of them.' },
      cave: { n: 'A cave-in', d: 'The Deserters brought down the roof here on the day they left. On the other side is the office they left.', b: 'Shore it up and dig', cost: { wood: 8, scrap: 4 }, done: 'The stones give way. The train and the staff have not been neighbours for a long time.' },
      cave2: { n: 'A cave-in', d: 'Something rings on the other side, slowly, as if somebody were hitting a rail. That is Kuznechnaya.', b: 'Shore it up and dig', cost: { wood: 8, scrap: 4 }, done: 'You are through. This comes out on the south track at Kuznechnaya.' },
    },
    camp: { cost: { wood: 5, cloth: 2, scrap: 3 } },
    guests: { range: [['ghouls', 3], ['none', 3], ['blind', 2], ['rats', 2]], wire: [['none', 4], ['moths', 2], ['rats', 2], ['shade', 1]], wireE: [['none', 3], ['ghouls', 2], ['blind', 2], ['echo', 1]], back: [['none', 4], ['scav', 2], ['rats', 3]] },
  },
  bluerun: {
    quest: 'tide', places: [
      ['wet', 'The Wet Tunnel', 5, 15, 40, 8, 'The rails run on boards now. Under the boards there is another set of rails.'],
      ['dry', 'The Drying Room', 23, 5, 12, 6, 'Hooks in the ceiling. Something has been hung up to dry here, and has been taken down again.'],
      ['siding', 'The Drowned Siding', 38, 30, 10, 6, 'A comb on the bank. Nobody has stepped on it.'],
      ['sadov', 'Sadovaya', 50, 10, 15, 5, 'The door is warm if you put your hand on it.'],
      ['kolo', 'Kolodeznaya', 76, 21, 26, 9, 'It is not on the map. Somebody asked them to leave it out, and they did.'],
      ['gallery', 'The Boat Gallery', 78, 3, 22, 4, 'Dry, high, and full of oars. They meant to come back.'],
      ['grave', 'The Train Grave', 111, 22, 26, 12, 'Three trains. They drove them in here themselves, so that nobody else should have them.'],
      ['cabin', 'The Signal Cabin', 128, 4, 10, 6, 'All signals at danger. All of them, since the first evening.'],
      ['cellar', 'The Cellar', 10, 44, 80, 8, 'There is a tide mark on the wall, higher than your head.'],
      ['sluice', 'The Sluice', 108, 43, 22, 9, 'So somebody is doing it. Or was, and the wheel has only gone on.'],
    ],
    fixes: {
      sluice: { n: 'The sluice', d: 'The wheel turns by itself, a little at a time: two days up, two days down. The chain has rusted off the brake.\n\nWith a new brake you could decide for yourself how high the water stands on the Blue Line.', b: 'Make a new brake', cost: { scrap: 8, wire: 3, fuel: 1 }, remake: 1, done: 'The wheel stops. It has not done that since the war. Now it does what you say.' },
      cave: { n: 'A choked passage', d: 'Silt and stones, as hard as brick. Behind it lies the cellar under Kolodeznaya, when the cellar is not a lake.', b: 'Shore it up and dig', cost: { wood: 6, scrap: 4 }, done: 'Cold air. Now the cellar and the sluice are one walk.' },
      cave2: { n: 'A cave-in', d: 'You can hear a bell on the other side, very faintly, and somebody quarrelling about a net.', b: 'Shore it up and dig', cost: { wood: 8, scrap: 4 }, done: 'You are through. This comes up at the back jetty in Rybachya.' },
    },
    camp: { cost: { wood: 5, cloth: 2, scrap: 3 } },
    guests: { dry: [['rats', 4], ['none', 3], ['ghouls', 2]], siding: [['blind', 3], ['rats', 3], ['moths', 2]], deckw: [['none', 5], ['rats', 3], ['one', 2]], kolo: [['gang', 3], ['ghouls', 3], ['scav', 2], ['none', 2]], grave: [['ghouls', 3], ['one', 3], ['rats', 2]], cabin: [['one', 3], ['blind', 2], ['moths', 2], ['echo', 1]], gallery: [['none', 4], ['rats', 3], ['shade', 2]], sluice: [['gang', 3], ['blind', 3], ['brood', 2]], cellar: [['ghouls', 4], ['blind', 3], ['scav', 2]] },
  },
  greenrun: {
    quest: 'green', flag: { mokh: 'e1' },
    places: [ // id, name, x, y, w, h in tiles, and what you think when you first stand there
      ['low', 'The Low Tunnel', 20, 27, 24, 8, 'Water has been coming through the same crack for twenty-three years. It has had time to be thorough.'],
      ['shelter', 'Shelter No. 9', 22, 5, 31, 9, 'A bent tunnel full of beds. Forty blankets, folded.'],
      ['registry', 'The Registry', 43, 7, 10, 7, 'Every name in the shelter, and beside each of them the same small cross.'],
      ['mokh', 'Mokhovaya', 66, 20, 36, 13, 'A whole station, and nobody in it. The clock is still arguing with itself.'],
      ['fan', 'The Fan Hall', 84, 5, 11, 9, 'The blades turn a quarter, and then they turn back. Something breathes up there.'],
      ['drain', 'The Long Drain', 18, 44, 54, 12, 'The city used to pour itself out through here.'],
      ['pump', 'Pump Room 7', 74, 44, 9, 8, 'Two pumps. One of them is only pretending to be broken.'],
      ['hollow', 'The Hollow', 97, 49, 13, 13, 'So this is where it comes from. It is smaller than you thought, and it has been listening.'],
      ['lab', 'The Seed Institute', 32, 61, 32, 9, 'They saved the seeds first, and then each other, and there was not enough room.'],
      ['siding', 'The Siding', 100, 32, 14, 8, 'A train parked for the night, some night.'],
    ],
    fixes: { // done once, and it stays done
      cave: { n: 'A cave-in', d: 'Behind the stones you can hear running water. With timber to hold up the roof there would be a short way down to the drain.', b: 'Shore it up and dig', cost: { wood: 8, scrap: 4 }, done: 'The stones give way. Cold air, and a slope down to the drain.' },
      cave2: { n: 'A choked passage', d: 'Soil and roots, packed tight. There is a tiled floor on the other side, and it runs a long way.', b: 'Shore it up and dig', cost: { wood: 6, scrap: 4 }, done: 'You are through. Now there is a way round.' },
      pump: { n: 'Pump No. 2', d: 'The impeller is whole. The motor wants fuel, and somebody has eaten the wiring.\n\nIf it runs, the water in the Long Drain will sink, and stay sunk.', remake: 1, b: 'Mend it and start it', cost: { fuel: 1, wire: 3, elec: 1 }, done: 'It coughs up a boot, and then it runs. Far off, the water starts to go down.' },
      fuse: { n: 'The switchboard', d: 'MOKHOVAYA, LIGHTING. Matvei\'s cable passes through here as well, and it is live. Four fuses are missing.', remake: 1, b: 'Bridge the fuses', cost: { wire: 4, elec: 2 }, done: 'One lamp. Then all of them, down the whole platform, for the first time in twenty-three years.' },
    },
    plan: 2, nooks: NOOK, camp: { cost: { wood: 5, cloth: 2, scrap: 3 }, spots: { c1: 'the way in', c2: 'Mokhovaya', c3: 'the pump room' } },
    // who may have moved in. [who, weight]
    guests: { low: [['rats', 4], ['none', 3], ['ghouls', 2], ['moths', 1]], shelter: [['ghouls', 4], ['blind', 2], ['gang', 2], ['none', 1]], mokh: [['ghouls', 3], ['gang', 3], ['scav', 2], ['rats', 2]], drain: [['blind', 4], ['rats', 3], ['echo', 1]], lab: [['hosts', 4], ['blind', 2], ['shade', 2]], hollow: [['hosts', 5], ['moths', 2]], siding: [['gang', 3], ['ghouls', 3], ['echo', 2]], fan: [['moths', 4], ['rats', 2], ['brood', 2]] },
  },
};
export const GUESTS = { none: [], one: ['bandit'], rats: ['rat', 'rat', 'rat', 'rat'], ghouls: ['ghoul', 'ghoul', 'ghoul'], moths: ['moth', 'moth', 'moth'], blind: ['blind', 'blind'], gang: ['bandit', 'bandit', 'bandit'], scav: ['scav'], echo: ['echo'], shade: ['shade'], brood: ['brood', 'rat', 'rat'], hosts: ['host', 'host', 'ghoul'] };
export const LOOT8 = {
  silt: [['scrap', 0.6, 1, 4], ['wire', 0.4, 1, 3], ['glass', 0.35, 1, 3], ['caps', 0.5, 4, 14], ['round', 0.4, 1, 4], ['elec', 0.2, 1, 2], ['wetboot', 0.25, 1, 1], ['medal', 0.08, 1, 1], ['rev', 0.3, 2, 6], ['clock', 0.05, 1, 1]],
  galley: [['rope', 0.35, 1, 1], ['smoked', 0.5, 1, 3], ['tushonka', 0.5, 1, 2], ['fuel', 0.35, 1, 1], ['cloth', 0.6, 1, 4], ['round', 0.7, 2, 6], ['bandage', 0.4, 1, 2], ['spirit', 0.3, 1, 1]],
  sRelay: [['wire', 0.9, 2, 5], ['elec', 0.6, 1, 2], ['scrap', 0.6, 1, 3]],
  sBatt: [['chem', 0.9, 2, 4], ['scrap', 0.7, 2, 5], ['elec', 0.3, 1, 1]],
  seedbox: [['s_onion', 0.5, 2, 5], ['s_potato', 0.5, 2, 5], ['s_beet', 0.5, 2, 5], ['s_worm', 0.4, 1, 3], ['s_tomato', 0.2, 1, 3], ['s_glow', 0.4, 2, 4]],
  labshelf: [['chem', 0.8, 1, 4], ['glass', 0.6, 1, 3], ['bandage', 0.4, 1, 2], ['filter', 0.35, 1, 1], ['spirit', 0.3, 1, 1], ['elec', 0.35, 1, 2]],
  vault: [['s_tomato', 1, 3, 6], ['s_beet', 0.7, 4, 8], ['s_worm', 0.7, 3, 5], ['medkit', 0.5, 1, 1], ['chem', 1, 3, 6], ['wtea', 0.6, 1, 2], ['bigfilter', 0.4, 1, 1], ['round', 0.8, 3, 7]],
  fridge9: [['tushonka', 0.6, 1, 2], ['onion', 0.4, 1, 3], ['potato', 0.4, 1, 3], ['bottle', 0.5, 1, 2], ['spirit', 0.25, 1, 1]],
};
