// Builds one level of the Deep out of a number. Same number, same level, so a saved game finds its way back.
import { T, rng } from './util.js';
import { M, W, stain, scrawl, cable } from './art/bake.js';
import { B, C, E, S, X } from './palette.js';
import { Map0 } from './maps.js';
import { THEMES, TWISTS } from './data/deep.js';

const COLS = 4, ROWS = 3, CW = 19, CH = 17, SAID = ['TURN BACK', 'ONE MORE ROOM', 'I COUNTED WRONG', 'IT COUNTS STEPS', 'LAMP OFF. WAIT.', 'NOT THIS DOOR', 'SASHA WENT LEFT', 'UP IS THE OTHER WAY', '11 DAYS', 'DO NOT DRILL'];
export function deep(state) {
  const r = state?.run || { seed: 1, depth: 1, theme: 'dry', twist: 'plain' }, th = THEMES[r.theme], tw = TWISTS[r.twist], d = r.depth, m = new Map0('deep', COLS * CW + 4, ROWS * CH + 6, 5000 + r.seed), rnd = m.rnd, pick = a => a[(rnd() * a.length) | 0], int = (a, b) => a + ((rnd() * (b - a + 1)) | 0);
  Object.assign(m, { name: `${pick(th.n)}`, sub: `Depth ${d}${tw.n ? '. ' + tw.n + '.' : ''}`, amb: th.amb, tone: 'deep', key: 'deep' + r.seed + '_' + d, far: 70, slow: 0.5, air: Math.max(0, d - 2) * 0.11 + (tw.air || 0) + (th.hot ? 0.06 : 0) });
  m.style(0, 0, m.w, m.h, W.ROCK);
  // Which rooms there are, and which hang together.
  const n = Math.min(COLS * ROWS, 7 + Math.min(3, d >> 1) + int(0, 1)), cells = new Map(), edges = [], at = (x, y) => cells.get(x + y * COLS); let cx = int(0, COLS - 1), cy = int(0, ROWS - 1); const add = (x, y, from) => { const c = { x, y, from, l: from ? from.l + 1 : 0, kids: 0 }; cells.set(x + y * COLS, c); if (from) { from.kids++; edges.push([from, c]); } return c; };
  const start = add(cx, cy); while (cells.size < n) { const c = pick([...cells.values()].filter(q => q !== start || !q.kids || rnd() < 0.1)), [a, b] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c.x + a, y = c.y + b; if (x < 0 || y < 0 || x >= COLS || y >= ROWS || at(x, y)) continue; add(x, y, c); }
  for (const c of cells.values()) for (const [a, b] of [[1, 0], [0, 1]]) { const o = at(c.x + a, c.y + b); if (o && c !== start && o !== start && !edges.some(e => e.includes(c) && e.includes(o)) && rnd() < 0.34) edges.push([c, o]); }
  const all = [...cells.values()]; for (const c of all) { c.w = int(9, 13); c.h = int(6, 9); c.x0 = 3 + c.x * CW + int(0, CW - 5 - c.w); c.y0 = 6 + c.y * CH + int(0, CH - 8 - c.h); c.cx = c.x0 + c.w / 2; c.cy = c.y0 + c.h / 2; c.up = 0; }
  // Corridors first, rooms on top.
  for (const [a, b] of edges) { const side = a.y === b.y, mx = (a.cx + b.cx) / 2, my = (a.cy + b.cy) / 2, pts = side ? [[a.cx, a.cy], [mx, a.cy], [mx, b.cy], [b.cx, b.cy]] : [[a.cx, a.cy], [a.cx, my], [b.cx, my], [b.cx, b.cy]]; if (!side) { const lo = a.y > b.y ? a : b; lo.up = 1; } if (th.cave) m.path(pts, 1.9, th.mat2); else for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], x = Math.round(Math.min(p[0], q[0])) - 1, y = Math.round(Math.min(p[1], q[1])) - 1; m.floor(x, y, Math.round(Math.abs(q[0] - p[0])) + 3, Math.round(Math.abs(q[1] - p[1])) + 3, th.mat); m.style(x - 1, y - 4, Math.round(Math.abs(q[0] - p[0])) + 5, 5, th.wall); } }
  for (const c of all) { if (th.cave) { m.blob(c.cx, c.cy, c.w / 2 + 0.8, c.h / 2 + 0.9, th.mat); if (rnd() < 0.6) m.blob(c.cx + (rnd() - 0.5) * 4, c.cy, c.w / 3, c.h / 3, th.mat2, 1); } else { m.floor(c.x0, c.y0, c.w, c.h, th.mat); m.style(c.x0 - 2, c.y0 - 5, c.w + 4, 5, rnd() < 0.4 ? th.wall2 : th.wall); if (rnd() < 0.45) m.paint(c.x0 + 2, c.y0 + 2, c.w - 4, c.h - 4, th.mat2); } if (th.pool && c !== start && rnd() < 0.5) m.blob(c.cx + (rnd() - 0.5) * 4, c.cy + (rnd() - 0.5) * 2, 2 + rnd() * 2.6, 1.4 + rnd() * 1.3, th.pool, 1); }
  // Where things may stand: along the far wall, or out on the floor.
  for (const c of all) { c.wall = []; for (let x = c.x0 + 1.6; x < c.x0 + c.w - 1; x += 2.6) if (!(Math.abs(x - c.cx) < 2.7) && !(th.cave && Math.abs(x - c.cx) > c.w * 0.32)) c.wall.push([x, c.y0 + (th.cave ? 1.7 : 1.1)]); c.used = []; }
  const wallAt = c => { const i = (rnd() * c.wall.length) | 0, q = c.wall.splice(i, 1)[0]; if (q) c.used.push(q); return q; };
  const floorAt = (c, gap = 2.4) => { for (let k = 0; k < 40; k++) { const x = c.x0 + 1.6 + rnd() * (c.w - 3.2), y = c.y0 + 2.6 + rnd() * (c.h - 3.8); if (Math.abs(x - c.cx) < 1.3 || Math.abs(y - c.cy) < 1.1 || c.used.some(q => Math.hypot(q[0] - x, q[1] - y) < gap) || (th.cave && Math.hypot((x - c.cx) / c.w, (y - c.cy) / c.h) > 0.4)) continue; c.used.push([x, y]); return [x, y]; } return null; };
  let id = 0; const put = (p, q, o = {}) => q && m.put(p, q[0], q[1], { id: 'd' + id++, ...o });
  // What each room is for. The ways down lie furthest off, and the way up is always where you came in, so that you can remember it.
  const rest = all.filter(c => c !== start).sort((a, b) => b.l - a.l || a.kids - b.kids), take = f => { const i = Math.max(0, rest.findIndex(f || (() => 1))); return rest.splice(i, 1)[0]; }, down1 = take(), down2 = take(c => !c.kids), camp = take(() => rnd() < 0.4), jobs = [];
  if (tw.hold || rnd() < 0.55) jobs.push('hold'); if (rnd() < 0.5) jobs.push('lock'); if (rnd() < 0.24 + (d % 3 === 0 ? 0.3 : 0)) jobs.push('trade'); const mid = c => [c.cx, c.cy + 0.6];
  m.spawn.in = [start.cx, start.cy + 1.7]; m.rooms = all.map(c => [c.cx, c.cy]);
  for (const [c, k] of [[down1, 0], [down2, 1]]) { c.used.push(mid(c)); m.put('pit', c.cx, c.cy + 0.9, { id: 'down' + k, k }); } start.used.push([start.cx, start.cy - 0.5], mid(start), [start.cx, start.cy + 1.7]); m.put('rungs', start.cx, start.cy - 0.5, { id: 'up' }); camp.used.push(mid(camp)); m.put('camp', camp.cx, camp.cy + 0.6, { id: 'camp' });
  for (const j of jobs) { const c = rest.length > 1 ? take(() => rnd() < 0.5) : rest[0]; if (!c || c.job) continue; c.job = j; c.used.push(mid(c)); if (j === 'trade') { m.npc('kesha', c.cx, c.cy, { dir: 0 }); put('fire', [c.cx - 2.4, c.cy + 0.6]); c.safe = 1; } else m.put(j === 'hold' ? 'strongbox' : 'lockbox', c.cx, c.cy + 0.6, { id: j }); }
  if (r.bag) { const c = pick(all.filter(q => q !== start)); put('sack', floorAt(c, 1.6) || [c.cx + 1.6, c.cy + 1.6], { id: 'bag' }); }
  // Fill the rooms.
  const lamps = tw === TWISTS.dark ? 0 : 1, kinds = th.foes.filter(k => !(k[2] > d)), sum = kinds.reduce((q, k) => q + k[1], 0), kind = () => { let k = rnd() * sum; for (const [f, w] of kinds) if ((k -= w) < 0) return f; return kinds[0][0]; }, cost = { rat: 1, moth: 1.1, puffer: 1.6, pod: 1.6, blind: 2.6, bandit: 2.3, ghoul: 2, scav: 1.6, echo: 2.6, shade: 2.8, brood: 5 }; let keeper = jobs.includes('lock');
  for (const c of all) {
    const far = c.l; if (lamps && rnd() < 0.72) { const l = pick(th.lamp); l === 'glows' ? put('glows', floorAt(c)) : m.put(l, c.x0 + (rnd() < 0.5 ? 2 : c.w - 2), c.y0 + 0.9 + (l === 'lamp' ? 1 : 0), { flick: rnd() < 0.4 ? 1 : 0 }); }
    if (c !== start && !c.safe) { let k = Math.round((1.3 + rnd() * 1.2) * (c.kids ? 1 : 1.4)); while (k--) { const p = pick(th.loot), wallish = !['corpse', 'suitcase', 'ammobox'].includes(p); put(p, wallish ? wallAt(c) : floorAt(c), { loot: p }); } if (rnd() < 0.5) put(rnd() < 0.6 ? 'scrap' : 'rubble', floorAt(c)); }
    if (rnd() < 0.8) put(pick(th.deco), floorAt(c, 3), { deco: 1 }); if (rnd() < (th.boom || 0.5) * 0.3 && c !== start) put('boomer', floorAt(c, 2)); if (th.hot && c !== start && rnd() < 0.4) m.rad(c.cx + (rnd() - 0.5) * 5, c.cy, 3 + rnd() * 2.4, 1 + d * 0.22);
    if (c !== start && !c.safe) { let b = (1.7 + d * 0.42 + rnd() * 1.6) * (tw.foes || 1) * (c.job ? 1.3 : 1); while (b > 0.6) { const k = kind(); b -= cost[k]; const x = c.x0 + 1.5 + rnd() * (c.w - 3), y = c.y0 + 1.8 + rnd() * (c.h - 2.6); m.foe(k, th.cave ? c.cx + (x - c.cx) * 0.7 : x, th.cave ? c.cy + (y - c.cy) * 0.7 : y, { sleep: k === 'blind' && rnd() < 0.6 ? 1 : 0 }); } }
    if (rnd() < 0.5) m.dec(stain(c.cx * T, (c.cy + 1) * T, 12 + rnd() * 16, pick([B[0], E[0], S[1], th.hot ? X[0] : C[1]]), 0.4, id)); if (!th.cave && rnd() < 0.34) m.dec(scrawl((c.x0 + 1) * T, c.y0 * T, pick(SAID), rnd() < 0.5 ? S[6] : E[2])); if (!th.cave && rnd() < 0.4) m.dec(cable(c.x0 * T, (c.y0 + 0.2) * T, (c.x0 + c.w) * T, (c.y0 + 0.4) * T));
  }
  // The marked ones. One of them carries the key, if there is anything to open.
  const marks = ['old', 'quick', 'hot', 'plated', 'full'], able = m.foes.filter(f => !['pod', 'moth', 'echo', 'shade', 'scav'].includes(f.kind)); let k = keeper ? 1 : 0; for (let i = 0; i < 2; i++) if (rnd() < 0.12 + d * 0.09) k++; while (k-- > 0 && able.length) { const f = able.splice((rnd() * able.length) | 0, 1)[0]; f.mark = pick(marks); f.sleep = 0; if (keeper) { f.key = 1; keeper = false; } } m.locked = jobs.includes('lock') && m.foes.some(f => f.key); if (!m.locked) m.props = m.props.filter(q => q.id !== 'lock');
  return m;
}
