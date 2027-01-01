// Everybody else: the people who live at the stations and have no errand for you.
import { S, B, R, G, U, E, A } from '../palette.js';
import { hash2 } from '../util.js';
import { FOLK } from './bazaar.js';
import { FOLK as HARBOUR } from './harbour.js';
import { FOLK as SMITHS, HANDS, GRUNTS } from './forge.js';
import { SIDE } from './front.js';
import { CREW } from './green.js';
const L = (coat, ci, hat, hatc, skin, o) => ({ coat, ci, hat, hatc, skin, ...o });
// at = [x, y] standing or strolling about, way = a route walked back and forth, dir = facing, night = still up after ten
export const CROWD = {
  greenrun: CREW,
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
// Kuznechnaya: soot, aprons and few words, and three armies who are polite to each other
const smith = (n, i, at, dir, l, h, stays) => { const r = k => hash2(i + 140, k, 5), she = /oman|idow|ife|irl|other/.test(n), kid = /Boy|irl$|Apprentice/.test(n), way = Array.isArray(at[0]), hat = /armband/.test(n) ? 'ushanka' : /mask|Sentry/.test(n) ? 'helmet' : she ? ['kerchief', 'bun', 'hood'][r(1) * 3 | 0] : ['cap', 'ushanka', 'hair', 'balaclava', 'cap', 'helmet'][r(1) * 6 | 0];
  return { n, look: L([S, B, S, B, G, U.concat(U[3])][r(3) * 6 | 0], 1 + (r(6) * 1.4 | 0), hat, [S, B, G][r(4) * 3 | 0], r(5) * 4 | 0, { ...(she ? { skirt: 1 } : !kid && hat !== 'balaclava' && r(2) < 0.55 ? { beard: [S[5], B[1], B[2]][i % 3] } : {}), ...(kid ? { small: 1 } : {}), ...(/scarf/.test(n) ? { scarf: R[3] } : {}), ...(/mask/.test(n) ? { mask: 1, armor: 1, beard: 0 } : {}), ...(/orter|Loader|Newc/.test(n) ? { pack: 1 } : {}), ...(!kid && r(7) < 0.6 && !/armband|scarf|mask|leave|Newc/.test(n) ? { apron: 1 } : {}) }), ...(way ? { way: at } : { at, dir }), l, night: h === 'n', stays }; };
CROWD.kuzn = Object.fromEntries([...SMITHS.map(([id, n, at, dir, l, h], i) => ['k_' + id, smith(n, i, at, dir, l, h, ['hearth', 'order', 'slag'].includes(id))]), ...HANDS.map(([x, y, side], i) => ['kh_' + i, { ...smith(side ? { des: 'Deserter', fin: 'Finder', col: 'Column soldier' }[side] : ['Smith', 'Porter', 'Somebody\'s brother', 'Scrap sorter', 'Lodger'][i % 5], i + 50, [x, y], (hash2(i, 9, 2) * 4) | 0, [GRUNTS[i % GRUNTS.length], GRUNTS[(i * 7 + 3) % GRUNTS.length]], !side && i % 3 === 0 ? 'n' : ''), ...(side ? { look: SIDE[side].looks[i % SIDE[side].looks.length] } : {}) }])]);
