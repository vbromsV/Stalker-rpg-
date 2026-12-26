// Kuznechnaya, at the end of the Rust Line.
import { T } from './util.js';
import { M, W, sign, poster, mosaic, stain, scrawl, cable } from './art/bake.js';
import { S, B, R, G, U, E, C, X } from './palette.js';
import { Map0 } from './maps.js';
import { calm, haz } from './art/props11.js';

export function kuzn(state) { // the whole station is one workshop, and the only place on the line where nobody may shoot
  const m = new Map0('kuzn', 68, 46, 909), back = state?.metro?.rustrun?.open?.cave2;
  Object.assign(m, { name: 'Kuznechnaya', sub: 'Rust Line. The forge.', safe: 1, amb: [0.2, 0.182, 0.212], tone: 'forge', key: 'kuzn' + (back ? 'b' : ''), spawn: { west: [4, 31.4], south: [4, 39.4] } });
  m.floor(0, 28, 62, 5, M.GRAV).floor(6, 16, 55, 12, M.CONC); m.paint(24, 17, 21, 8, M.GRATE); m.style(0, 11, 68, 5, W.METAL).style(0, 33, 68, 4, W.METAL).style(0, 24, 6, 4, W.LINING).style(60, 11, 5, 22, W.METAL); m.open = (a, b) => a < 2 && ((b >= 28 && b < 33) || (back && b >= 38 && b < 41)); if (back) m.floor(0, 38, 23, 3, M.CONC).style(0, 34, 22, 4, W.BRICK);
  // the gunsmith's corner, up a short passage
  m.floor(8, 4, 16, 7, M.WOOD).floor(14, 10, 4, 7, M.CONC); m.style(6, 0, 20, 4, W.BRICK).style(6, 11, 8, 5, W.METAL);
  // the armoury and the guard room
  m.floor(44, 4, 15, 7, M.CONC).floor(50, 10, 4, 7, M.CONC); m.style(42, 0, 19, 4, W.RED);
  // slag heaps south
  m.floor(22, 36, 24, 6, M.DIRT).floor(32, 32, 4, 5, M.GRAV); m.style(20, 33, 28, 3, W.BRICK);
  m.rails.push({ y: 30.4 * T, x0: 0, x1: 58 * T }); m.track = [[0, 30.4 * T], [54 * T, 30.4 * T]]; m.carAt = { west: 3.2 };
  m.put('forge', 27.4, 18.6).put('hammer', 34.5, 19.2, { id: 'bighammer' }).put('forge', 41.6, 18.6).put('anvil', 28.6, 21.6).put('anvil', 40, 21.6).put('anvil', 34.4, 23.8).put('casings', 23.4, 22.6).put('casings', 46.4, 24.6).put('barrel', 45.6, 18).put('barrel', 24, 18.4);
  for (const x of [10, 19, 49, 57]) m.put('column', x, 19.8); for (const x of [11.6, 20.6]) m.put('columnB', x, 26); for (const x of [14.4, 53]) m.put('bulb', x, 22.8); m.put('redlamp', 6.8, 24.4).put('lamp', 21, 27).put('lamp', 48, 27.2).put('redlamp', 58.6, 29.6);
  m.put('wagon', 50.4, 29.1).put('sboard', 37, 27).put('flagpole', 44, 27.2).put('collapse', 60, 32.6).put('collapse', 60.4, 30.6).put('turnstile', 8.4, 28.4).put('sandbags', 8.6, 27.4).put('sandbags', 11.6, 33);
  m.put('vice', 11, 6.8).put('gunrack', 16.6, 5.4).put('workbench', 21, 6.4).put('table', 21.4, 10).put('bulb', 13, 8.6).put('bulb', 19.6, 8.6).put('stove', 9.4, 10.2);
  m.put('gunrack', 47, 5.4).put('gunrack', 52, 5.4).put('ammobox', 56, 5.8, { deco: 1 }).put('ammobox', 57.6, 6.8, { deco: 1 }).put('stall', 48.4, 9.4).put('bulb', 46.4, 10).put('tube', 54.6, 6.4).put('casings', 56.6, 9.8);
  m.put('scrap', 25, 39, { id: 's1' }).put('scrap', 29, 40.6, { id: 's2' }).put('scrap', 39, 39, { id: 's3' }).put('scrap', 43, 40.8, { id: 's4' }).put('redlamp', 34, 37.6).put('fire', 36, 40.4);
  m.npc('bronya', 40.4, 26.4, { dir: 0 }).npc('ignat', 13.6, 7.6, { dir: 0 }).npc('zhanna', 48.4, 8.2, { dir: 0 }).npc('rust1', 30.4, 22.2, { dir: 0 }).npc('rust2', 43, 20.4, { dir: 1 }).npc('rust3', 9.6, 31.8, { dir: 3 }).npc('lyova', 22.4, 24.4);
  // the arms market: anybody's money, nobody's flag
  m.put('gunstall', 15.4, 19.6).put('gunstall', 53.6, 20.4).put('lathe', 30.6, 26.6, { id: 'lathe' }).put('front11', 21.8, 17.6, { id: 'frontboard' }).put('crate', 57.6, 18.6, { deco: 1 }).put('arms11', 57.4, 25.6, { deco: 1 }).put('table', 10.4, 24.2).put('ammobox', 18.6, 20.8, { deco: 1 });
  m.npc('inna', 22.6, 19, { dir: 0 });
  m.exit(0, 28, 1.2, 5, 'rustrun', 'east', 'the tunnel'); if (back) m.exit(0, 38, 1.2, 3, 'rustrun', 'south', 'the back door');
  m.dec(calm, haz(24 * T, 25 * T, 330), scrawl(46.4 * T, 16 * T, 'NO FLAGS IN HERE', S[6]), sign(29, 16 * T, 'KUZNECHNAYA', S[2]), sign(46, 33 * T, 'KUZNECHNAYA', S[2]), poster(56 * T, 16 * T, 0), poster(11 * T, 16 * T, 2), poster(9.4 * T, 4 * T, 1), scrawl(37 * T, 33 * T, 'IT STRIKES. WE STAND.'), scrawl(54 * T, 4 * T, 'COUNT', S[6]), stain(28 * T, 21 * T, 24, B[0], 0.55), stain(41 * T, 22 * T, 24, B[0], 0.5, 3), stain(34 * T, 39 * T, 26, B[0], 0.5, 5), cable(24 * T, 16.2 * T, 45 * T, 16.4 * T), cable(12 * T, 33.2 * T, 26 * T, 33.3 * T));
  return m;
}
