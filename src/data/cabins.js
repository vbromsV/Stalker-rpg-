// What people do for you in their cabins, once a day. lv 1, 2, 3 = how far the cabin has been built out.
export const COST = { 2: { wood: 8, scrap: 6, cloth: 2 }, 3: { wood: 14, scrap: 10, glass: 3, wire: 3 } };
export const LOOK = {
  garden: ['Two shelves of pots, and one of them is somebody\'s boot.', 'He has a watering can on a string now, and talks to it.', 'It smells like rain in here. Nobody knows how he does it.'],
  cook: ['Three pans on a pipe. The smallest is for guests.', 'There is a shelf for salt, and there is salt on it.', 'People find reasons to walk past at noon.'],
  mech: ['Everything hangs on a nail, and every nail has a number.', 'A second shelf. It is already full of things that nearly work.', 'He has built a machine that tidies. It does not work yet.'],
  guard: ['Four rifles and one chair. She sits with her back to the wall.', 'She has drawn the tunnel on the floor, in chalk, to scale.', 'There is a cushion on the chair. Nobody has dared to mention it.'],
  medic: ['A bed, a cross and a cupboard with a lock.', 'The cupboard has things in it now.', 'White sheets. Really white. People come in only to look.'],
  scav: ['A heap. It is his bed too.', 'Two heaps. One of them is sorted.', 'A museum, he says. Five caps to look. For you, four.'],
  music: ['A guitar with five strings, and an accordion with a cough.', 'Six strings. He cried when he found the sixth.', 'There is a small stage in front. It is a door on two bricks.'],
  tailor: ['Rolls of cloth, by colour. The colours are grey, grey and brown.', 'She has found a real iron. It is the heaviest thing in the station.', 'A mirror. People stand a little straighter when they leave.'],
  chem: ['Do not touch the green one.', 'He has written DO NOT DRINK on most of it. Not on all of it.', 'It hums and drips and he has stopped apologising for the smell.'],
  teach: ['A blackboard, and books with other people\'s names in them.', 'More chairs. More questions.', 'The map of a country hangs on the wall. He lets the children colour it in.'],
  trade: ['Shelves, a pair of scales, and a smile.', 'New scales. The old ones were kind to her.', 'Even the caravans stop here first.'],
  guard2: ['A bed, a target and a radio that is switched off.', 'He has hung a curtain up. He sleeps with it open.', 'A picture of a lake. He has not said which lake.'],
};
export const SEEDS = [[['s_pale', 3], ['s_potato', 2], ['s_onion', 2]], [['s_glow', 2], ['s_beet', 3]], [['s_worm', 2], ['s_tomato', 1]]];
export const MEALS = ['bakedpot', 'stew', 'borscht'];
export const FINDS = [[['scrap', 6], ['wood', 6], ['cloth', 5]], [['wire', 5], ['glass', 5], ['chem', 4]], [['elec', 3], ['gunpart', 2]]];
// [button, what it takes, what you get]
export const MAKE = {
  mech: [[{ scrap: 6 }, ['wire', 4]], [{ scrap: 8 }, ['elec', 2]], [{ scrap: 10 }, ['gunpart', 2]]],
  tailor: [[{ cloth: 3 }, ['bandage', 2]], [{ cloth: 4 }, ['bandage', 4]], [{ cloth: 5, chem: 1 }, ['medkit', 1]]],
  chem: [[{ chem: 2 }, ['filter', 1]], [{ chem: 1, scrap: 2 }, ['powder', 8]], [{ chem: 3, bottle: 1 }, ['fuel', 1]]],
};
export const DONE = { garden: 'He wraps them in newspaper from another century.', cook: 'Eat it here, she says. Then she sees your face, and wraps it up.', mech: 'He gives it to you, and then takes it back, and tightens something.', tailor: 'She bites the thread off and looks past you, already at the next one.', chem: 'Hold it away from your eyes. No. Further.', scav: 'He writes it on his hand. By the morning, he says.', guard: 'You shoot until your shoulder aches. You will hit harder for a while.', guard2: 'He puts it in your hand and closes your fingers round it.', medic: 'Breathe in. Out. There. You are nearly a person.', music: 'By the third verse people are standing outside. By the fifth, inside.', teach: 'You came for a word and stayed for a chapter.', trade: '' };
// Sounds from behind a shut door
export const NIGHTS = ['Z z z', 'z Z z', '...', 'Z z', 'hm', 'zzz'], DAYS = ['(a cough)', '(a page turns)', '(knock, knock)', '(someone hums)', '(a spoon)'];
export const START = [['s_pale', 6], ['wood', 6], ['bandage', 1], ['tea', 2]]; // in the first crate, whether you have opened it or not
