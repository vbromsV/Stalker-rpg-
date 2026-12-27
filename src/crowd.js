// The people in the background: who is up, who walks where, and what they say to nobody in particular.
import { T, dist, pick, range, rng } from './util.js';
import { CROWD } from './data/crowd.js';
import { PEOPLE } from './data/people.js';
import { LOOKS } from './maps.js';
import { G, bark } from './game.js';
const L = { t: 5 };
for (const m in CROWD) for (const id in CROWD[m]) { const c = CROWD[m][id]; LOOKS[id] = c.look; PEOPLE[id] = { n: c.n, r: '', talk: () => ({ t: pick(c.l), o: [['Leave', null]] }) }; }
export function arrive(id) {
  L.t = 3; if (!CROWD[id]) return; const s = G.S, rnd = rng(s.day * 97 + id.length * 13 + 5), late = s.min >= 1320 || s.min < 330;
  for (const k in CROWD[id]) { const c = CROWD[id][k], off = rnd() < 0.14 && !c.stays && !c.eve, p = c.way ? c.way[0] : c.at; if (off || (c.eve && s.min < 1070) || G.npcs.some(n => n.id === k) || (late && !c.night) || (c.from && (s.h.folk.length < c.from || G.raid))) continue; G.npcs.push({ id: k, x: p[0] * T, y: p[1] * T, ax: p[0] * T, ay: p[1] * T, dir: c.dir, face: c.dir ?? 0, fr: 0, t: range(0, 4), way: c.way, leg: 0, roam: 0 }); }
}
export function tick(dt) {
  if (!CROWD[G.map?.id]) return; for (const n of G.npcs) if (n.way && !n.path && !n.go && (n.w = (n.w ?? range(0, 3)) - dt) <= 0) { n.w = range(2, 9); n.leg ^= 1; const w = n.way.map(([x, y]) => [x * T, y * T]); n.path = n.leg ? w.slice(1) : w.reverse().slice(1); }
  L.t -= dt; if (L.t > 0 || G.ui.isOpen()) return; L.t = range(6, 12); const near = G.npcs.filter(n => CROWD[G.map.id][n.id] && !(n.bt > 0) && dist(n.x, n.y, G.p.x, G.p.y) < 170 && dist(n.x, n.y, G.p.x, G.p.y) > 30); if (near.length) { const n = pick(near), l = CROWD[G.map.id][n.id].l.filter(t => t.length < 60); if (l.length) bark(n, pick(l), 3.6); }
}
