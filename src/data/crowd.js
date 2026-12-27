// Everybody else: the people who live at the stations and have no errand for you.
import { S, B, R, G, U, E, A } from '../palette.js';
import { hash2 } from '../util.js';
import { FOLK } from './bazaar.js';
import { FOLK as HARBOUR } from './harbour.js';
const L = (coat, ci, hat, hatc, skin, o) => ({ coat, ci, hat, hatc, skin, ...o });
// at = [x, y] standing or strolling about, way = a route walked back and forth, dir = facing, night = still up after ten
export const CROWD = {
  kuzn: {
    k_boy: { n: 'Apprentice', look: L(B, 2, 'cap', S, 0, { small: 1, apron: 1 }), way: [[24.6, 23.4], [31.4, 24.6], [44, 24.6]], l: ['I carry the hot ones. The others carry the heavy ones.', 'WHAT? Oh. I thought you said something.'] },
    k_grind: { n: 'Grinder', look: L(S, 2, 'balaclava', S, 1, { armor: 1 }), at: [16, 22.4], dir: 2, l: ['Everything has an edge. You only have to take the rest away.', 'Do not stand in the sparks. Or do. It is a free station.'] },
    k_cook: { n: 'Cook', look: L(A, 1, 'kerchief', R, 1, { apron: 1 }), at: [54, 24], dir: 0, l: ['Soup. There is iron in it. That is not a joke, I found a nut.', 'They eat with their gloves on.'] },
    k_old: { n: 'Deserter', look: L(G, 1, 'ushanka', G, 2, { beard: S[4] }), at: [12.6, 25.4], dir: 0, l: ['I was on the other side. It looked just like this one.', 'Nobody asks here. That is the whole point of here.'] },
    k_shift: { n: 'Night shift', look: L(U.concat(U[3]), 0, 'helmet', S, 1), way: [[49.6, 22.4], [36, 24.9], [21, 24.9]], night: 1, l: ['My shift ended. I do not know what to do with my hands.', 'Count the strokes on the way out. It gets you to the door.'] },
    k_wife: { n: 'Rivet sorter', look: L(R, 1, 'bun', B, 1, { skirt: 1, apron: 1 }), at: [26.4, 26.6], dir: 0, l: ['Long ones. Short ones. Ones that somebody has bitten.', 'I had a piano. Now I have rivets. It is the same fingers.'] },
    k_des: { n: 'Man with a white armband', look: L(G, 2, 'ushanka', G, 1, { beard: B[2] }), at: [50.6, 21.6], dir: 1, l: ['The one next to me shot at me on Tuesday. He says it was Wednesday.', 'I am only here for a spring.'] },
    k_fin: { n: 'Man with a red scarf', look: L(B, 2, 'cap', S, 0, { scarf: R[3] }), at: [55.4, 21.8], dir: 1, l: ['I found some money. It is good money. Do not ask.', 'Nice boots. I am only saying.'] },
    k_col: { n: 'Soldier in a mask', look: L(S, 1, 'helmet', S, 1, { mask: 1, armor: 1 }), at: [13.4, 20.8], dir: 1, l: ['Two hundred. Sign here. No. HERE.', 'I am not talking to those people. I am standing next to them.'] },
    k_sell: { n: 'Gun seller', look: L(U.concat(U[3]), 1, 'cap', S, 2, { beard: S[5], apron: 1 }), at: [15.4, 18], dir: 0, l: ['Used once. By somebody who missed.', 'It does not come with a story. Stories cost extra.'] },
    k_sell2: { n: 'Gun seller', look: L(E.concat(E[3]), 1, 'kerchief', A.concat(A), 0, { apron: 1, skirt: 1 }), at: [53.8, 18.6], dir: 0, l: ['Hold it. Heavy? That is how you know.', 'I sell to all three. That is what I call peace.'] },
    k_turn: { n: 'Turner', look: L(S, 3, 'hair', B, 1, { apron: 1, glasses: 1 }), at: [33.8, 25.4], dir: 3, l: ['Bring me parts. I do not ask who they are from.', 'A hundredth of a millimetre. That is how close I like people.'] },
    k_cart: { n: 'Porter', look: L(B, 1, 'hood', S, 1, { pack: 1 }), way: [[14, 26.8], [20, 24.9], [33.4, 23.2], [48.6, 22.6]], l: ['Three tolls. I paid three tolls to carry one barrel.', 'Mind your knees!'] },
    k_kid: { n: 'Cartridge girl', look: L(R, 2, 'bun', B, 0, { small: 1, skirt: 1 }), way: [[36.6, 22.4], [29.6, 23.2], [22, 25.4]], l: ['Forty-one. Forty-two. You made me lose count.', 'The one in the mask gave me a button.'] },
    k_drunk: { n: 'Man on leave', look: L(G, 1, 'hair', B, 2, { beard: B[1] }), at: [11.4, 24.9], dir: 3, night: 1, l: ['Tomorrow we shoot at each other again. Tonight he is paying.', 'I have a sister. Had. Have.'] },
    k_guard: { n: 'Sentry', look: L(R, 1, 'helmet', S, 1, { armor: 1 }), at: [56, 31.6], dir: 3, night: 1, l: ['Behind me there is nothing. I guard it.', 'If the wall knocks, I am supposed to write it down.'] },
  },
  home: { // lodgers: they rent a hole to sleep in, and bring their own bread. from = how many have to live here before they come
    h_salt: { n: 'Lodger', from: 1, look: L(B, 1, 'hood', B, 1, { pack: 1 }), way: [[20, 24.6], [33, 25.4], [47, 25.4]], l: ['Sixty centimetres wide. I have measured. I am sixty-two.', 'It is not a coffin. A coffin you do not pay for.'] },
    h_night: { n: 'Night worker', from: 3, look: L(S, 1, 'cap', S, 1), at: [37.4, 21.6], dir: 0, night: 1, l: ['She has the hole by day and I have it by night. We have never met. She leaves it tidy.', 'I dream in there that I am a letter.'] },
    h_mum: { n: 'Mother of two', from: 4, look: L(A, 1, 'kerchief', E, 1, { skirt: 1 }), at: [26.6, 24.8], dir: 0, l: ['Two in the bottom one, and me on top. When it rains upstairs we all hear it.', 'They sleep best with the lid on.'] },
    h_kid: { n: 'Boy', from: 4, look: L(U.concat(U[3]), 1, 'hair', B, 1, { small: 1 }), way: [[27.4, 25.4], [21, 22.8], [28.4, 21.8]], l: ['I have a door! It is this big!', 'If you knock three times, that is me.'] },
    h_old: { n: 'Old lodger', from: 6, look: L(G, 2, 'ushanka', G, 2, { beard: S[6] }), at: [20.6, 21.4], dir: 0, l: ['I had four rooms once, and I was never in three of them.', 'You get used to the ceiling. You get to know it.'] },
    h_dig: { n: 'Digger', from: 7, look: L(B, 2, 'helmet', S, 0, { beard: B[1] }), way: [[46, 25.4], [46, 30], [40, 31.6], [46, 30]], l: ['In, sleep, out, dig. In, sleep, out, dig.', 'Somebody has written "home" on the inside of my lid. It was not me.'] },
    h_pair: { n: 'Seamstress', from: 9, look: L(E, 2, 'bun', R, 1, { skirt: 1 }), at: [52.4, 23], dir: 3, l: ['We have two holes, side by side. We have made a small window between them.', 'Curtains. Everything is better with curtains.'] },
  },
};
// the market is full of people: each gets a coat and a hat out of the same big heap
CROWD.market = Object.fromEntries(FOLK.map(([id, n, at, dir, l, h], i) => { const r = k => hash2(i, k, 5), she = /oman|idow|ife|irl|Nyura/.test(n), kid = /Boy|Girl|Pickpocket/.test(n), hat = she ? ['kerchief', 'bun', 'hood'][r(1) * 3 | 0] : ['cap', 'hood', 'ushanka', 'hair', 'helmet', 'cap'][r(1) * 6 | 0], o = { hours: h };
  if (she) o.skirt = 1; else if (!kid && r(2) < 0.45) o.beard = [S[5], B[1], B[2]][i % 3]; const look = L([B, S, G, U.concat(U[3]), E, A][r(3) * 5.5 | 0], 1, hat, [S, B, G, R][r(4) * 3.3 | 0], r(5) * 3 | 0, { skirt: o.skirt, beard: o.beard, ...(kid ? { small: 1 } : {}), ...(/Loader|Porter|Travel|Newc/.test(n) ? { pack: 1 } : {}), ...(/cook|Butcher|apron/.test(n) ? { apron: 1 } : {}) });
  return ['mk_' + id, { n, look, ...(Array.isArray(at[0]) ? { way: at } : { at, dir }), l, eve: h === 'e', night: h === 'n' || id === 'tea', stays: dir === 0 && !h && !Array.isArray(at[0]) }]; }));
// Rybachya: the same heap of clothes, only wetter
CROWD.rybachya = Object.fromEntries(HARBOUR.map(([id, n, at, dir, l, h], i) => { const r = k => hash2(i + 70, k, 5), she = /oman|idow|ife|irl|Matryona/.test(n), kid = /Boy|Girl/.test(n), way = Array.isArray(at[0]), hat = she ? ['kerchief', 'bun', 'hood'][r(1) * 3 | 0] : ['cap', 'hood', 'ushanka', 'hair', 'balaclava', 'cap'][r(1) * 6 | 0];
  return ['b_' + id, { n, look: L([U.concat(U[3]), S, B, G, B, E][r(3) * 5.4 | 0], 1, hat, [S, B, G, R][r(4) * 3.3 | 0], r(5) * 3 | 0, { ...(she ? { skirt: 1 } : !kid && hat !== 'balaclava' && r(2) < 0.5 ? { beard: [S[5], B[1], B[2]][i % 3] } : {}), ...(kid ? { small: 1 } : {}), ...(/orter|Loader|Carpenter|Newc/.test(n) ? { pack: 1 } : {}), ...(/cook|apron|Smoker/.test(n) ? { apron: 1 } : {}) }), ...(way ? { way: at } : { at, dir }), l, eve: h === 'e', night: h === 'n', stays: ['scale', 'ferry', 'gut'].includes(id) }]; }));
