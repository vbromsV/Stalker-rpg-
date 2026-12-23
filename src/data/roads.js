// The caravans: where they go, what can happen on the way, who you meet between the stations.
import { S, B, R, G, U, E, A } from '../palette.js';

// days = how long until they are back. risk = how often something goes wrong. pay = what one round becomes.
// need = caravans that must have come home first. ev = what the stretch you guard may hold. path = on the paper map.
export const ROUTES = {
  zav: { n: 'The Grey Road', via: ['Polynnaya', 'Zavodskaya'], icon: 'wire', days: 2, risk: 0.12, pay: 1.25, need: 0, th: 'dry', back: 'home', ev: ['rats', 'rubble', 'stranger', 'moths'], n0: 3, goods: [['scrap', 8], ['wood', 6], ['wire', 3]], path: [[98, 118], [46, 118], [20, 104]], d: 'Short and dull, says Marfa. She means it as praise.' },
  salt: { n: 'The Salt Road', via: ['Vesovaya', 'Khlebnaya'], icon: 'onion', days: 2, risk: 0.24, pay: 1.4, need: 0, th: 'amber', back: 'market', ev: ['toll', 'rats', 'stranger', 'rubble'], n0: 3, goods: [['tushonka', 2], ['s_onion', 4], ['s_potato', 3]], path: [[98, 118], [98, 86], [116, 56]], d: 'Everybody uses it. So do the people who live off everybody.' },
  fish: { n: 'The Fish Road', via: ['Sadovaya', 'Rybachya'], icon: 'smoked', days: 3, risk: 0.36, pay: 1.75, need: 1, th: 'blue', back: 'market', ev: ['gas', 'rats', 'blind', 'stranger', 'rubble'], n0: 4, goods: [['smoked', 4], ['glass', 4]], gift: 'm_net', path: [[98, 118], [122, 142], [160, 166]], d: 'Knee-deep in places. The porters tie their boots around their necks.' },
  iron: { n: 'The Iron Road', via: ['Khlebnaya', 'Kuznechnaya', 'Depo Vostok'], icon: 'rev', days: 4, risk: 0.48, pay: 2.1, need: 2, th: 'rust', back: 'market', ev: ['toll', 'rubble', 'blind', 'rats', 'toll'], n0: 4, goods: [['rev', 24], ['powder', 8], ['elec', 2]], gift: 'm_loco', path: [[98, 118], [98, 86], [116, 56], [74, 44], [46, 28]], d: 'Guns come this way, and so do the men who would rather not pay for them.' },
  green: { n: 'The Green Road', via: ['Pechatnaya', 'Mokhovaya', 'Botanicheskaya'], icon: 'glowcap', days: 5, risk: 0.6, pay: 2.6, need: 4, th: 'green', back: 'market', ev: ['moths', 'blind', 'gas', 'stranger', 'rats'], n0: 4, goods: [['glowcap', 6], ['wormwood', 4], ['s_glow', 6]], gift: 'm_orchid', path: [[98, 118], [146, 104], [136, 134], [170, 148], [204, 132], [204, 104], [232, 92], [258, 78]], d: 'They walk round the Silent Ring, never through it. It costs a day. Nobody has ever complained.' },
};
export const STAKES = [5, 10, 20, 30, 40], LIMIT = [10, 20, 30, 40]; // the most Marfa takes from you, by caravans that came home

export const NEWS = {
  bad: ['Raiders seen on the road today.', 'A caravan is late on that road.', 'Somebody has been breaking lamps there.'],
  good: ['The road is quiet today.', 'Guards from the next station are out walking.', 'The tunnel was cleared last week.'],
};
export const TALES = { // the morning they come back, or do not
  ok: ['is back, and everybody who left is with it.', 'is back. One cart squeaks. Otherwise there is nothing to tell.', 'is back a little before the morning bell.'],
  half: ['came back with one cart. The other is somewhere in the dark, and they did not go and look.', 'paid three tolls on the way, and only one of them was a real toll.', 'left half the load behind to get the wounded home.'],
  lost: ['has not come back. A lamp was found, still burning.', 'has not come back. Marfa has turned its chalk mark upside down.', 'has not come back. One porter has, and he does not say much.'],
};

// Freight for the handcar: absurd things that somebody, somewhere, has paid for.
export const FREIGHT = ['eleven sacks of salt', "a dentist's chair", 'six mirrors, wrapped in blankets', 'a crate marked DO NOT SHAKE', 'forty left boots', 'a church bell without a clapper', 'nine cages of very quiet hens', "somebody's grandmother's piano, in parts", 'two hundred candle ends', 'a crate of spectacles'];

// People you meet walking between the stations. Each one has a face, a pace and something on their mind.
export const WALKERS = {
  savely: { n: 'Savely the Salt Man', r: 'On his way from somewhere better', look: { coat: A.concat(S[8]), ci: 1, hat: 'ushanka', hatc: B, beard: S[6], skin: 2 }, shop: 1, cart: 1, with: ['porter1', 'porter2'] },
  post: { n: 'The Postman', r: 'Twenty-three years behind with the mail', look: { coat: U, ci: 2, hat: 'cap', hatc: U, scarf: R[3], pack: 1, beard: S[4], skin: 2 } },
  pilgrim: { n: 'Sleeper Counter', r: 'Do not make him lose count', look: { coat: S, ci: 1, hat: 'hood', hatc: S, hi: 2, beard: S[6], skin: 1 } },
  stalk: { n: 'Rook', r: 'Stalker, on the way up', look: { coat: G, ci: 1, hat: 'hood', hatc: S, hi: 3, armor: 1, pack: 1, mask: 1 }, with: ['stalk2'] },
  hurt: { n: 'Man with one boot', r: 'Sitting very still', look: { coat: B, ci: 3, hair: B[1], beard: B[1], skin: 1 }, still: 1 },
  family: { n: 'Agafya', r: 'With everything she owns', look: { coat: E, ci: 1, hat: 'kerchief', hatc: S.slice(3), skirt: 1, pack: 1, skin: 2 }, with: ['child'] },
  soldier: { n: 'Soldier', r: 'Buttoned to the neck', look: { coat: S, ci: 4, hat: 'cap', hatc: G.slice(1), skin: 1, pants: S[3] }, still: 1 },
};
export const CREW = {
  marfa: { n: 'Marfa Obozova', r: 'Runs the caravans', look: { coat: R, ci: 1, hat: 'ushanka', hatc: B, scarf: A[1], skirt: 1, skin: 3 } },
  ustinya: { n: 'Ustinya', r: 'Walks in front', look: { coat: B, ci: 4, hat: 'kerchief', hatc: R.slice(1), armor: 1, skin: 2 } },
  porter1: { n: 'Kuzma', r: 'Pulls', look: { coat: U, ci: 1, hat: 'cap', hatc: B, pack: 1, beard: B[2], skin: 2 } },
  porter2: { n: 'Pronya', r: 'Pushes', look: { coat: G, ci: 3, hat: 'ushanka', hatc: S, pack: 1, skin: 3 } },
  stalk2: { n: 'Rook\'s partner', r: 'Says nothing', look: { coat: S, ci: 2, hat: 'hood', hatc: G, hi: 2, armor: 1, pack: 1, mask: 1 } },
  child: { n: 'Child', r: 'Counting something', look: { coat: U, ci: 2, hat: 'kerchief', hatc: E, small: 1, skin: 3 } },
  stranger: { n: 'Somebody on the rails', r: '', look: { coat: S, ci: 3, hat: 'hood', hatc: B, hi: 2, skin: 1 } },
};
export const PORTER = ['Forty kilos. It was thirty when we left.', 'Do not lean on the cart.', 'I count lamps. We have three. Yesterday we had four.', 'If I fall over, take the boots.', 'My mother thinks I work in an office.'];
