// The whole game is painted with these colours only. That is what keeps the pixel art consistent.
export const INK = '#0a0c11';
export const S = ['#12161e', '#1b212b', '#29313d', '#3a4452', '#525e6b', '#707c84', '#939e9f', '#bcc3ba', '#e2e4d4']; // slate, concrete
export const B = ['#17110f', '#271b17', '#3d2b22', '#584032', '#7a5b45', '#a07d5e', '#c9a980']; // earth, wood, leather
export const R = ['#2c130f', '#4f2218', '#7c351f', '#ab5427', '#d48536', '#efb85a', '#ffe7a6']; // rust to amber light
export const G = ['#121b18', '#1e2f27', '#30493a', '#4a6a48', '#73935c', '#a9bc7c']; // mould, plants
export const C = ['#0c1a20', '#133038', '#1d4d53', '#2f7672', '#58b096', '#a4e6c4']; // water, glowcaps
export const U = ['#161c33', '#26335a', '#3f568c', '#7391bd']; // cloth blue
export const E = ['#2f0f16', '#5e1a21', '#9c2b2b', '#d4513d']; // blood, warning
export const K = ['#533428', '#865743', '#ba8765', '#e3b893']; // skin
export const A = ['#8a7048', '#b99f6d', '#dac99a']; // paper, bone
export const X = ['#5f8f34', '#a5d852', '#e2f98a']; // radiation

const cache = new Map();
export function rgb(hex) {
  let v = cache.get(hex);
  if (!v) { const n = parseInt(hex.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; cache.set(hex, v); }
  return v;
}
