// The lines you can learn by heart: what they are called, what shifts from time to time, and what you can change for good.
export const SHIFT = 3; // days between one state of things and the next
export const LINE = {
  greenrun: {
    places: [ // id, name, x, y, w, h in tiles, and what you think when you first stand there
      ['low', 'The Low Tunnel', 14, 17, 26, 10, 'Water has been coming through the same crack for twenty-three years. It has had time to be thorough.'],
      ['shelter', 'Shelter No. 9', 22, 4, 16, 9, 'Bunks for forty. Forty blankets, folded.'],
      ['registry', 'The Registry', 42, 4, 10, 8, 'Every name in the shelter, and beside each of them the same small cross.'],
      ['mokh', 'Mokhovaya', 65, 18, 38, 17, 'A whole station, and nobody in it. The clock is still arguing with itself.'],
      ['fan', 'The Fan Hall', 84, 2, 14, 9, 'The blades turn a quarter, and then they turn back. Something breathes up there.'],
      ['drain', 'The Long Drain', 8, 44, 60, 9, 'The city used to pour itself out through here.'],
      ['pump', 'Pump Room 7', 74, 42, 12, 9, 'Two pumps. One of them is only pretending to be broken.'],
      ['hollow', 'The Hollow', 91, 47, 18, 12, 'So this is where it comes from. It is smaller than you thought, and it has been listening.'],
      ['lab', 'The Seed Institute', 30, 57, 26, 12, 'They saved the seeds first, and then each other, and there was not enough room.'],
      ['siding', 'The Siding', 105, 31, 14, 13, 'A train parked for the night, some night.'],
    ],
    fixes: { // done once, and it stays done
      cave: { n: 'A cave-in', d: 'Behind the stones you can hear running water. With timber to hold up the roof there would be a short way down to the drain.', b: 'Shore it up and dig', cost: { wood: 8, scrap: 4 }, done: 'The stones give way. Cold air, and a slope down to the drain.' },
      cave2: { n: 'A choked passage', d: 'Soil and roots, packed tight. There is a tiled floor on the other side, and it runs a long way.', b: 'Shore it up and dig', cost: { wood: 6, scrap: 4 }, done: 'You are through. Now there is a way round.' },
      pump: { n: 'Pump No. 2', d: 'The impeller is whole. The motor wants fuel, and somebody has eaten the wiring.\n\nIf it runs, the water in the Long Drain will sink, and stay sunk.', b: 'Mend it and start it', cost: { fuel: 1, wire: 3, elec: 1 }, done: 'It coughs up a boot, and then it runs. Far off, the water starts to go down.' },
      fuse: { n: 'The switchboard', d: 'MOKHOVAYA, LIGHTING. Matvei\'s cable passes through here as well, and it is live. Four fuses are missing.', b: 'Bridge the fuses', cost: { wire: 4, elec: 2 }, done: 'One lamp. Then all of them, down the whole platform, for the first time in twenty-three years.' },
    },
    camp: { cost: { wood: 5, cloth: 2, scrap: 3 }, spots: { c1: 'the Low Tunnel', c2: 'Mokhovaya', c3: 'the pump room' } },
    // who may have moved in. [who, weight]
    guests: { low: [['rats', 4], ['none', 3], ['ghouls', 2], ['moths', 1]], shelter: [['ghouls', 4], ['blind', 2], ['gang', 2], ['none', 1]], mokh: [['ghouls', 3], ['gang', 3], ['scav', 2], ['rats', 2]], drain: [['blind', 4], ['rats', 3], ['echo', 1]], lab: [['hosts', 4], ['blind', 2], ['shade', 2]], hollow: [['hosts', 5], ['moths', 2]], siding: [['gang', 3], ['ghouls', 3], ['echo', 2]], fan: [['moths', 4], ['rats', 2], ['brood', 2]] },
  },
};
export const GUESTS = { none: [], rats: ['rat', 'rat', 'rat', 'rat'], ghouls: ['ghoul', 'ghoul', 'ghoul'], moths: ['moth', 'moth', 'moth'], blind: ['blind', 'blind'], gang: ['bandit', 'bandit', 'bandit'], scav: ['scav'], echo: ['echo'], shade: ['shade'], brood: ['brood', 'rat', 'rat'], hosts: ['host', 'host', 'ghoul'] };
export const LOOT8 = {
  seedbox: [['s_onion', 0.5, 2, 5], ['s_potato', 0.5, 2, 5], ['s_beet', 0.5, 2, 5], ['s_worm', 0.4, 1, 3], ['s_tomato', 0.2, 1, 3], ['s_glow', 0.4, 2, 4]],
  labshelf: [['chem', 0.8, 1, 4], ['glass', 0.6, 1, 3], ['bandage', 0.4, 1, 2], ['filter', 0.35, 1, 1], ['spirit', 0.3, 1, 1], ['elec', 0.35, 1, 2]],
  vault: [['s_tomato', 1, 3, 6], ['s_beet', 0.7, 4, 8], ['s_worm', 0.7, 3, 5], ['medkit', 0.5, 1, 1], ['chem', 1, 3, 6], ['wtea', 0.6, 1, 2], ['bigfilter', 0.4, 1, 1], ['round', 0.8, 3, 7]],
  fridge9: [['tushonka', 0.6, 1, 2], ['onion', 0.4, 1, 3], ['potato', 0.4, 1, 3], ['bottle', 0.5, 1, 2], ['spirit', 0.25, 1, 1]],
};
