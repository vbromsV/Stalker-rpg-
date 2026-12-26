// Everybody else: the people who live at the stations and have no errand for you.
import { S, B, R, G, U, E, A } from '../palette.js';
const L = (coat, ci, hat, hatc, skin, o) => ({ coat, ci, hat, hatc, skin, ...o });
// at = [x, y] standing or strolling about, way = a route walked back and forth, dir = facing, night = still up after ten
export const CROWD = {
  rybachya: {
    b_wash: { n: 'Washerwoman', look: L(A, 1, 'kerchief', U.concat(U[3]), 1, { skirt: 1 }), at: [15.4, 30.6], dir: 0, l: ['Everything dries in the end. Everything smells of fish in the end.', 'One sock short again. I do not blame the current.'] },
    b_boat: { n: 'Boatman', look: L(U.concat(U[3]), 1, 'cap', B, 2, { beard: S[4] }), at: [25.8, 34.8], dir: 3, l: ['Two rounds to the far jetty. Three if you want me to row back.', 'I had a tram once. Same work. Fewer eels.'] },
    b_gut: { n: 'Fish gutter', look: L(B, 2, 'bun', B, 0, { apron: 1 }), at: [44.4, 23.4], dir: 0, l: ['Look away if you like. The fish does not mind.', 'The blind ones have the best livers. Do not ask me why.'] },
    b_plank: { n: 'Carpenter', look: L(R, 1, 'ushanka', B, 1, { pack: 1 }), way: [[9, 15.6], [29, 15.6], [29, 19.4], [29, 15.6], [47.8, 15.6], [47.8, 19.6]], l: ['That board is new. That one is old. That one I would not stand on.', 'I nail it, the water loosens it. We respect each other.'] },
    b_kid1: { n: 'Boy with a jar', look: L(G, 2, 'cap', E, 0, { small: 1 }), way: [[13, 23.6], [13, 29.6], [10, 31], [13, 29.6]], l: ['There is a fish in here. It is very small. You have to believe in it.', 'I can swim. Nobody has seen it, but I can.'] },
    b_kid2: { n: 'Girl with a stick', look: L(E, 2, 'kerchief', A.concat(A), 0, { small: 1, skirt: 1 }), way: [[49.9, 23.8], [49.9, 29], [49.8, 31], [55, 31.4], [49.8, 31]], l: ['I am measuring. It is one stick deep. It was one stick yesterday too.', 'Vadim says there is a train down there with the lights on. I said wave to it.'] },
    b_old: { n: 'Old woman', look: L(S, 2, 'kerchief', S.slice(2), 2, { skirt: 1 }), at: [24.4, 22.8], dir: 0, l: ['My son went up to look at the river. It is still there, he said. That was the last thing.', 'Sit. The bench is dry on this side.'] },
    b_smoke: { n: 'Smoker', look: L(B, 3, 'hood', B, 1), at: [46.4, 36.4], dir: 2, l: ['Alder chips. Do not ask where I find alder.', 'Smoke gets into everything. It is the nicest thing that does.'] },
    b_net: { n: 'Net hauler', look: L(U.concat(U[3]), 0, 'balaclava', S, 1), at: [66.8, 33.6], dir: 2, l: ['Heavy. It is always a boot, but it is always heavy.', 'Quiet out here. That is why I took this end.'] },
    b_two: { n: 'Refugee', look: L(G, 1, 'hair', B, 1, { scarf: E[1] }), at: [53.6, 20.6], dir: 3, l: ['We came by boat. I did not know there was a way to come by boat.', 'I have slept on a jetty for a month. When I stand on stone it moves.'] },
    b_eel: { n: 'Eel seller', look: L(E, 1, 'cap', B, 2, { apron: 1, beard: S[3] }), at: [31.4, 19.4], dir: 0, l: ['Eels! Mostly eels!', 'It is dead. It is only stubborn.'] },
    b_mend: { n: 'Boat mender', look: L(S, 2, 'cap', S, 1, { apron: 1 }), at: [62.6, 34.2], dir: 2, l: ['Tar, cloth, tar. Then you pray, and then more tar.', 'Every boat here has been a door at some point.'] },
    b_sis: { n: 'Net girl', look: L(U.concat(U[3]), 2, 'kerchief', E, 0, { skirt: 1 }), at: [39.8, 34], dir: 0, l: ['Over, under, pull. Over, under, pull. Now I have lost count, thank you.', 'Glasha rings the bell. I would have rung it louder.'] },
    b_cust: { n: 'Customer', look: L(B, 1, 'ushanka', S, 1, { scarf: E[2] }), at: [45, 24], dir: 1, l: ['Is it fresh? Is it fish?', 'I walked from Rynochnaya for this. On boards.'] },
    b_carry: { n: 'Water carrier', look: L(G, 2, 'hood', G, 1, { pack: 1 }), way: [[64.8, 30.4], [64.8, 22.8], [58, 21.2], [51, 21.4]], l: ['Water everywhere, and I carry water. I have heard that joke.', 'Boiled twice. Three times for the children.'] },
    b_hut: { n: 'Man on his doorstep', look: L(R, 1, 'hair', B, 1), at: [13.8, 33.4], dir: 0, l: ['The house goes up and down with me. I sleep like a baby.', 'Mind the washing.'] },
    b_guard: { n: 'Watchman', look: L(S, 2, 'helmet', S, 1, { armor: 1 }), at: [6.6, 19.8], dir: 3, night: 1, l: ['Weapons down. Boots off if you sleep here.', 'If the marker goes over the red line you hear the bell. If you do not hear the bell, run anyway.'] },
  },
  market: {
    m_egg: { n: 'Woman with a sack', look: L(B, 3, 'kerchief', E, 1, { skirt: 1 }), way: [[11, 23.8], [27, 24.6], [27, 27.4], [42, 27.4]], l: ['Is that the price for one, or for all of them?', 'I only came for thread. That was on Tuesday.'] },
    m_man: { n: 'Trader', look: L(R, 2, 'ushanka', B, 2, { beard: B[2] }), at: [39.2, 22.6], dir: 0, l: ['Batteries. Nearly all of them have been licked, so you know they work.', 'Three rounds. For you, three rounds.'] },
    m_kid: { n: 'Pickpocket, retired', look: L(S, 3, 'cap', U, 0, { small: 1 }), way: [[24, 25.4], [36, 25.2], [36, 21.8], [24, 22]], l: ['I am nine. I have retired.', 'You should button that pocket. Professional advice.'] },
    m_play: { n: 'Accordion player', look: L(E, 1, 'cap', S, 1), at: [44.8, 25.2], dir: 0, l: ['It has eleven notes left. You would be surprised what you can do with eleven.', 'Any requests? No, not that one.'] },
    m_old: { n: 'Old soldier', look: L(G, 1, 'cap', G, 2, { beard: S[6] }), at: [29.4, 27.2], dir: 0, l: ['Truce, they say. I have been in three wars that were called that.', 'The left boot was a good boot.'] },
    m_two: { n: 'Wife', look: L(U.concat(U[3]), 1, 'bun', B, 1, { skirt: 1 }), at: [51.8, 22.4], dir: 3, l: ['He said he would be back before the soup was cold. I keep it on the stove.', 'If you hear anybody whistle in the east tunnel, ask his name.'] },
    m_porter: { n: 'Porter', look: L(B, 2, 'hood', B, 1, { pack: 1 }), way: [[10, 31.8], [40, 31.8], [54, 31.6]], l: ['Mind your back.', 'Salt goes east, screws go west. I go both ways and own neither.'] },
    m_monk: { n: 'Lamp seller', look: L(S, 1, 'hood', S, 2), at: [11.4, 23.4], dir: 0, l: ['Light. I sell light. It is a very old profession.', 'Buy one before you go. Everybody wishes that they had, afterwards.'] },
  },
  kuzn: {
    k_boy: { n: 'Apprentice', look: L(B, 2, 'cap', S, 0, { small: 1, apron: 1 }), way: [[24.6, 23.4], [31.4, 24.6], [44, 24.6]], l: ['I carry the hot ones. The others carry the heavy ones.', 'WHAT? Oh. I thought you said something.'] },
    k_grind: { n: 'Grinder', look: L(S, 2, 'balaclava', S, 1, { armor: 1 }), at: [16, 22.4], dir: 2, l: ['Everything has an edge. You only have to take the rest away.', 'Do not stand in the sparks. Or do. It is a free station.'] },
    k_cook: { n: 'Cook', look: L(A, 1, 'kerchief', R, 1, { apron: 1 }), at: [54, 24], dir: 0, l: ['Soup. There is iron in it. That is not a joke, I found a nut.', 'They eat with their gloves on.'] },
    k_old: { n: 'Deserter', look: L(G, 1, 'ushanka', G, 2, { beard: S[4] }), at: [12.6, 25.4], dir: 0, l: ['I was on the other side. It looked just like this one.', 'Nobody asks here. That is the whole point of here.'] },
    k_shift: { n: 'Night shift', look: L(U.concat(U[3]), 0, 'helmet', S, 1), way: [[52, 19.4], [36, 26.4], [20, 26.6]], night: 1, l: ['My shift ended. I do not know what to do with my hands.', 'Count the strokes on the way out. It gets you to the door.'] },
    k_wife: { n: 'Rivet sorter', look: L(R, 1, 'bun', B, 1, { skirt: 1, apron: 1 }), at: [26.4, 26.6], dir: 0, l: ['Long ones. Short ones. Ones that somebody has bitten.', 'I had a piano. Now I have rivets. It is the same fingers.'] },
    k_guard: { n: 'Sentry', look: L(R, 1, 'helmet', S, 1, { armor: 1 }), at: [56, 31.6], dir: 3, night: 1, l: ['Behind me there is nothing. I guard it.', 'If the wall knocks, I am supposed to write it down.'] },
  },
};
