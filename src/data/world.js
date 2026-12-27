// The Metro as drawn on the old paper map. Station names and lines are our own.
// k: 1 = printed on the map from the start, 0 = that part of the paper is torn and must be discovered.
export const LINES = {
  grey: { n: 'Grey Line', c: '#7d8587', d: 'Forgotten. Few people, few monsters. This is home.' },
  amber: { n: 'Amber Line', c: '#c98a35', d: 'The trade road. Crowded, guarded, expensive.' },
  blue: { n: 'Blue Line', c: '#41618f', d: 'Flooded. They fish there, and something fishes back.' },
  green: { n: 'Green Line', c: '#56783f', d: 'Damp and abandoned. What grows here is pale, and does not like lamps.' },
  rust: { n: 'Rust Line', c: '#9a3b2b', d: 'Depots and warlords. Weapons are made here.' },
  violet: { n: 'Violet Line', c: '#7a4f86', d: 'Shallow and irradiated. The stalkers go up from here.' },
  ring: { n: 'The Silent Ring', c: '#5b4a3c', d: 'Nobody goes in. At night somebody reads out the stations.' },
};
export const STATIONS = [
  { id: 'home', n: 'Polynnaya', l: 'grey', x: 46, y: 118, k: 1, real: 1 },
  { id: 'market', n: 'Rynochnaya', l: 'amber', x: 98, y: 118, k: 1, real: 1, l2: 'grey' },
  { id: 'tikhaya', n: 'Tikhaya', l: 'grey', x: 74, y: 152, k: 0, real: 1 },
  { id: 'g3', n: 'Zavodskaya', l: 'grey', x: 20, y: 104, k: 1 },
  { id: 'g4', n: 'Pechatnaya', l: 'grey', x: 146, y: 104, k: 1, ring: 1 },
  { id: 'a1', n: 'Vesovaya', l: 'amber', x: 98, y: 86, k: 1 },
  { id: 'a2', n: 'Khlebnaya', l: 'amber', x: 116, y: 56, k: 1 },
  { id: 'capital', n: 'Monetny Dvor', l: 'amber', x: 116, y: 26, k: 1, real: 1 },
  { id: 'a4', n: 'Sadovaya', l: 'amber', x: 122, y: 142, k: 1 },
  { id: 'rybachya', n: 'Rybachya', l: 'blue', x: 160, y: 166, k: 1, real: 1 },
  { id: 'b2', n: 'Nizhnyaya', l: 'blue', x: 192, y: 158, k: 1 },
  { id: 'b3', n: 'Omut', l: 'blue', x: 226, y: 160, k: 0 },
  { id: 'v1', n: 'Orlovskaya', l: 'violet', x: 206, y: 24, k: 1 },
  { id: 'v2', n: 'Kupolnaya', l: 'violet', x: 190, y: 50, k: 1 },
  { id: 'v3', n: 'Observatoriya', l: 'violet', x: 230, y: 12, k: 0 },
  { id: 'e1', n: 'Mokhovaya', l: 'green', x: 232, y: 92, k: 1, real: 1 },
  { id: 'e2', n: 'Botanicheskaya', l: 'green', x: 258, y: 78, k: 1 },
  { id: 'e3', n: 'Koren', l: 'green', x: 276, y: 104, k: 0 },
  { id: 'kuzn', n: 'Kuznechnaya', l: 'rust', x: 74, y: 44, k: 1, real: 1 },
  { id: 'r2', n: 'Depo Vostok', l: 'rust', x: 46, y: 28, k: 1 },
  { id: 'r3', n: 'Volchya Yama', l: 'rust', x: 22, y: 52, k: 0 },
  { id: 'z', n: 'Zarya', l: 'ring', x: 166, y: 96, k: -1 },
];
export const TRACKS = [
  ['grey', [[8, 98], [20, 104], [46, 118], [98, 118], [146, 104]]],
  ['amber', [[116, 14], [116, 26], [116, 56], [98, 86], [98, 118], [122, 142], [160, 166]]],
  ['blue', [[122, 142], [160, 166], [192, 158], [226, 160], [262, 172]]],
  ['green', [[204, 104], [232, 92], [258, 78], [276, 104], [284, 130]]],
  ['rust', [[116, 56], [74, 44], [46, 28], [22, 52], [10, 70]]],
  ['violet', [[178, 70], [190, 50], [206, 24], [230, 12]]],
];
export const RING = { x: 170, y: 104, rx: 38, ry: 36 };
// Unmarked passages, drawn in pencil once you have walked them.
export const PENCIL = [{ flag: 'greenrun', pts: [[98, 118], [130, 150], [180, 150], [214, 124], [232, 92]] }, { flag: 'ducts', pts: [[70, 118], [66, 128], [78, 136], [72, 144], [74, 152]] }, { flag: 'wood', pts: [[92, 118], [88, 111], [94, 105], [88, 98]] }];
