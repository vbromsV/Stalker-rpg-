// The life that goes on without you: who eats whom, who comes to the dead, who has moved in since last time, and the five that are not animals any more.
import { T, angDiff, clamp, dist, irange, pick, range, rng } from './util.js';
import { CALLS, CARRION, EATS, FIRST, FOES8, LEFT, LODGERS, MUTTER, WHY } from './data/wild.js';
import { G, bark, burst, chaseDir, drop, flash, free, hurt, mapState, maul, noise, sees, spawnFoe } from './game.js';
import { spray } from './gore.js';
import { sfx } from './audio.js';
import { puff } from './metro.js';
import { foes, hostile } from './front.js';

const S = () => G.S, SMOKE = ['#0a0d16', '#121724', '#29313d'], L = { bodies: [], heard: [] };
export const mine = f => !!FOES8[f.kind];
const toP = f => Math.atan2(G.p.y - f.y, G.p.x - f.x);
const lit = (f, r = 135) => !!S().flash && dist(f.x, f.y, G.p.x, G.p.y) < r && Math.abs(angDiff(toP(f) + Math.PI, G.p.aim)) < 0.42 && sees(G.p.x, G.p.y - 3, f.x, f.y - 3);
function meet(k) { const s = S(), m = (s.met8 ||= {}); if (m[k]) return; m[k] = 1; G.toast(FIRST[k]); }
const bite = (f, reach, kb, k = 1) => { const p = G.p; if (dist(f.x, f.y, p.x, p.y) >= reach) return false; hurt(f.dmg * k * range(0.85, 1.15), toP(f), kb, WHY[f.kind]); return true; };
export const said = t => { if (!t || t.length > 34 || L.heard.includes(t)) return; L.heard.push(t); if (L.heard.length > 8) L.heard.shift(); }; // the Echo remembers

// ---------- who lives here now ----------
export function arrive(id) {
  L.bodies = []; const s = S(), list = LODGERS[id], m = G.map; if (!list || G.trek) return; const ms = mapState(id); let w = ms.wild; const mother = w?.l.find(q => q.k === 'brood');
  if (!w || s.day - w.day >= 3 + (mother ? 2 : 0)) {
    const rnd = rng(s.day * 131 + id.length * 977 + id.charCodeAt(0)), can = list.filter(q => s.day >= q[2]), spots = m.foes.filter(f => f.kind !== 'vod' && Object.values(m.spawn).every(([x, y]) => dist(f.x, f.y, x * T, y * T) > 230)); w = ms.wild = { day: s.day, l: mother ? [mother] : [] };
    for (let i = 0; can.length && spots.length && i < 2; i++) {
      let r = rnd() * can.reduce((a, q) => a + q[1], 0); const k = can.find(q => (r -= q[1]) < 0)?.[0] || can[0][0]; if (w.l.some(q => q.k === k)) continue; const at = spots.splice((rnd() * spots.length) | 0, 1)[0], n = k === 'ghoul' ? 2 + ((rnd() * 2) | 0) : 1;
      for (let j = 0; j < n; j++) w.l.push({ k, x: at.x + j * 13 - 10, y: at.y + (j & 1) * 9, d: s.day });
    }
  }
  for (const q of w.l) { const f = spawnFoe(q.k, q.x, q.y); f.w = q; f.hx = f.x; f.hy = f.y; if (q.k === 'brood') for (let i = 0, n = 2 + Math.min(5, s.day - q.d); i < n; i++) spawnFoe('rat', q.x + range(-26, 26), q.y + range(-12, 12), { sum: 1 }); } // every day she is left alone there are more
}
export function born(f) { if (f.kind === 'echo') f.coat = irange(0, 3); if (f.kind === 'ghoul') f.pose = 'stand'; if (f.kind === 'scav') f.eat = 0; }

// ---------- hits and deaths ----------
export function struck(f, dmg, kb) { // 0 = nothing happened
  if (f.kind === 'shade') { if (!f.lit && kb && !(f.burn > 0)) f.lit = lit(f); if (!f.lit && kb) { burst(f.x, f.y, 16, 7, SMOKE, 60); if (!f.told) { f.told = 1; G.toast('It goes straight through. Put the light on it.'); } return 0; } }
  if (f.kind === 'ghoul') wake(f, 90); if (f.kind === 'scav') f.mad = 1; if (f.kind === 'echo') open(f); if (f.kind === 'brood') { f.st = 'hunt'; if (!f.called && f.hp - dmg < f.max * 0.55) { f.called = 1; f.wail = 1; } } return dmg;
}
export function falls(f, kb) { // a ghoul does not always stay down
  if (f.kind !== 'ghoul' || f.rose || f.burn > 0 || kb >= 165 || f.hp < -f.max * 0.6 || Math.random() > 0.6) return false;
  f.rose = 1; f.st = 'down'; f.pose = 'down'; f.hp = 10; f.h = 6; f.t = range(3.5, 5.5); f.wind = f.burst = 0; spray(f.x, f.y, 8, 24, range(0, 6.28)); sfx.gore(); if (!S().met8?.rise) { (S().met8 ||= {}).rise = 1; G.toast('It is not dead yet. Make sure.'); } return true;
}
export function died(f) {
  if (f.host) puff(f.x, f.y); if (f.w) { const l = mapState(G.map.id).wild?.l, i = l ? l.indexOf(f.w) : -1; if (i >= 0) l.splice(i, 1); }
  if (!['moth', 'vod', 'rus', 'lesh', 'shade', 'pod', 'puffer', 'kik'].includes(f.kind)) { L.bodies.push({ x: f.x, y: f.y, m: 2 + f.r * 0.35 }); if (L.bodies.length > 14) L.bodies.shift(); }
  if (f.kind === 'brood') { sfx.scream(); G.toast('She is dead. The small ones have lost their courage.'); for (const o of G.foes) if (o.kind === 'rat') o.fear = range(6, 10); } if (f.kind === 'shade') burst(f.x, f.y, 14, 30, SMOKE, 80);
}
const wake = (f, r) => { for (const o of G.foes) if (o.kind === 'ghoul' && o.st === 'idle' && dist(o.x, o.y, f.x, f.y) < r) { o.st = 'hunt'; o.t = 7; o.lag = range(0, 0.5); } };
export function heard(x, y, r) { for (const f of G.foes) if (f.kind === 'ghoul' && f.st === 'idle' && dist(x, y, f.x, f.y) < r * 0.6) { sfx.ghoul(); wake(f, 60); f.st = 'hunt'; f.t = 7; } }

// ---------- the food chain ----------
const apart = f => f.peace || f.raid || f.toll || f.at || G.trek || G.raid || G.map.safe;
const fair = q => !q.hidden && !q.peace && !(q.boss && q.kind !== 'bear') && G.foes.includes(q) && q.st !== 'down';
export function hunts(f, dt, go) { // true = it has something better to do than you
  if (f.kind === 'rat' && f.fear > 0) { f.fear -= dt; f.st = 'idle'; go(toP(f) + Math.PI + Math.sin(G.time * 3 + f.hx) * 0.5, 100); return true; }
  if (apart(f) || f.st === 'sleep' || f.st === 'down' || f.wind > 0 || f.leap > 0 || f.back > 0 || f.rec > 0 || f.fear > 0 || f.stun > 0 || f.run > 0 || (f.kind === 'bear' && f.st !== 'hunt')) { f.q = null; return false; }
  const l = EATS[f.kind], pd = dist(f.x, f.y, G.p.x, G.p.y); f.qt = (f.qt ?? Math.random() * 0.4) - dt;
  if (l && f.qt <= 0) { f.qt = 0.4; const far = f.side ? (f.mg ? 220 : 170) : f.kind === 'blind' ? (f.st === 'hunt' ? 50 : 26) : 118; let b = null, bd = far; for (const o of G.foes) if (o !== f && (l.includes(o.kind) || o.q === f || foes(f, o)) && !(o.kind === 'bandit' && f.kind === 'bandit' && !foes(f, o)) && fair(o)) { const d = dist(f.x, f.y, o.x, o.y); if (d < bd && sees(f.x, f.y - 3, o.x, o.y - 3)) { bd = d; b = o; } } f.q = b; }
  if (f.q && fair(f.q)) {
    const q = f.q, d = dist(f.x, f.y, q.x, q.y), a = Math.atan2(q.y - f.y, q.x - f.x); if (pd < d * 0.8 && f.st === 'hunt' && !(f.side && !hostile(f))) { f.q = null; return false; } f.hx = f.x; f.hy = f.y;
    if (f.kind === 'bandit') { const c = Math.cos(a); f.dir = Math.abs(c) > 0.67 ? (c > 0 ? 2 : 3) : Math.sin(a) > 0 ? 0 : 1; f.aim = a; f.aimT = 0; if (d > 100) go(a, f.v); else if (d < 40) go(a + Math.PI, f.v * 0.8); if (f.cd <= 0) { f.cd = f.gun === 'truba' ? range(1.5, 2.3) : range(0.8, 1.6); const n = f.gun === 'truba' ? 5 : 1; for (let i = 0; i < n; i++) { const b = a + range(-1, 1) * (n > 1 ? 0.2 : 0.1); G.shots.push({ x: f.x + Math.cos(b) * 9, y: f.y + Math.sin(b) * 6, a: b, v: 290, dmg: n > 1 ? 7 : f.dmg * 1.4, life: n > 1 ? 0.4 : 0.9, wild: f }); } flash(f.x + Math.cos(a) * 12, f.y + Math.sin(a) * 8, 90, '#efb85a', 0.9, 0.08); n > 1 ? sfx.boom() : sfx.shot(); noise(f.x, f.y, 180); } return true; }
    f.pose = ['dog', 'boar', 'ghoul', 'brood'].includes(f.kind) ? 'run' : 'walk'; if (d > f.r + q.r + 2) go(a, f.v); else if (f.cd <= 0) { f.cd = range(0.7, 1.1); maul(q, f.dmg * range(0.9, 1.3), a, f); sfx.hit(); } return true;
  }
  f.q = null; return feeds(f, dt, go, pd);
}
function feeds(f, dt, go, pd) { // the dead do not lie alone for long
  if (!CARRION.includes(f.kind) || !L.bodies.length || (f.kind !== 'scav' && (f.st !== 'idle' || pd < 78)) || (f.kind === 'scav' && (bold(f) || pd < 62))) { f.on = null; return false; }
  let b = f.on; if (!b || b.m <= 0) { b = null; let bd = f.kind === 'scav' ? 420 : 210; for (const o of L.bodies) { const d = dist(o.x, o.y, f.x, f.y); if (o.m > 0 && d < bd && (d < 24 || sees(f.x, f.y - 3, o.x, o.y - 3) || f.kind === 'scav')) { bd = d; b = o; } } f.on = b; } if (!b) return false;
  if (dist(f.x, f.y, b.x, b.y) > f.r + 5) { f.pose = 'walk'; const a = Math.atan2(b.y - f.y, b.x - f.x); f.stuck = go(a, f.kind === 'scav' ? 52 : 44) ? 0 : (f.stuck || 0) + dt; if (f.stuck > 2) { f.stuck = 0; b.m = 0; } return true; }
  if (f.kind !== 'rat' && f.kind !== 'dog') f.pose = 'eat'; f.fr += dt * 3; b.m -= dt * (f.kind === 'scav' ? 0.9 : 0.35); f.hp = Math.min(f.max, f.hp + dt * 5); if (Math.random() < dt * 5) spray(b.x, b.y, 4, 2, range(0, 6.28), undefined, 45);
  if (b.m <= 0) { f.on = null; f.pose = 'walk'; if (f.kind === 'scav') { f.fed = (f.fed || 0) + 1; const [id, a, c] = pick(LEFT); drop(id, irange(a, c), f.x, f.y); if (Math.random() < 0.3) drop('round', 1, f.x, f.y); } } return true;
}
export function stray(b) { // a shot that was not meant for you
  if (!b.wild) return false; for (const f of G.foes) if (f !== b.wild && (f.kind !== 'bandit' || foes(b.wild, f)) && !f.hidden && !f.peace && !(f.boss && f.kind !== 'bear') && Math.abs(b.x - f.x) < f.r && Math.abs(b.y - 9 - (f.y - f.h * 0.6)) < f.r + 4) { maul(f, b.dmg, b.a, b.wild); return true; } return false;
}

// ---------- how they think ----------
const bold = f => f.mad || S().hp < 45;
const open = f => { if (f.st === 'hunt') return; f.st = 'hunt'; f.wind = 0.45; f.t = 0; sfx.scream(); G.shake = Math.max(G.shake, 3); meet('echo'); };
export function think(f, dt, d, go, wander) {
  const p = G.p, a = toP(f), see = () => sees(f.x, f.y - 3, p.x, p.y - 3);
  if (f.kind === 'ghoul') { // stands and waits for a train. Light in the face or a loud noise wakes it, and it wakes the others
    if (f.st === 'down') { f.fr += dt * (f.t < 1.2 ? 9 : 1.2); if (f.t <= 0) { f.st = 'hunt'; f.h = 15; f.hp = f.max * 0.45; f.t = 8; f.pose = 'run'; sfx.ghoul(); burst(f.x, f.y, 4, 8, ['#5e1a21', '#2f0f16'], 50); } return; }
    if (f.st !== 'hunt') { f.pose = 'stand'; if (d < 150 && see()) meet('ghoul'); if (Math.random() < dt * 0.09 && d < 170) bark(f, pick(MUTTER), 2.8); f.glow = lit(f, 120) ? (f.glow || 0) + dt : Math.max(0, (f.glow || 0) - dt); if (f.glow > 1.1 || (d < 26 && !p.sneak) || d < 14) { sfx.ghoul(); wake(f, 80); f.st = 'hunt'; f.t = 7; } return; }
    if (f.lag > 0) { f.lag -= dt; return; } if (see()) f.t = 6; if (f.t <= 0 || d > 300) { f.st = 'idle'; f.glow = 0; f.hx = f.x; f.hy = f.y; bark(f, pick(MUTTER), 2.8); return; }
    if (f.wind > 0) { f.wind -= dt; f.pose = 'attack'; if (f.wind <= 0) { bite(f, 25, 90); sfx.swing(); f.cd = 0.8; f.rec = 0.35; } return; } if (f.rec > 0) { f.rec -= dt; return; } if (d < 21 && f.cd <= 0) { f.wind = 0.28; f.face = p.x > f.x ? 1 : -1; return; }
    f.gait = (f.gait ?? range(0, 2)) + dt; const fast = f.gait % 2.3 < 1.5; f.pose = fast ? 'run' : 'walk'; go(chaseDir(f, p.x, p.y) + Math.sin(G.time * 4 + f.hx) * 0.25, f.v * (fast ? 1.2 : 0.35)); return; // runs, and then has to breathe
  }
  if (f.kind === 'brood') { // slow to turn, and never alone
    if (f.wail) { f.wail = 0; sfx.scream(); G.shake = 4; noise(f.x, f.y, 150); for (let i = 0; i < 4; i++) { const r = spawnFoe('rat', f.x + range(-24, 24), f.y + range(-12, 12), { sum: 1 }); r.st = 'hunt'; } for (const o of G.foes) if (o.kind === 'rat') { o.st = 'hunt'; o.fear = 0; } }
    if (f.st !== 'hunt') { f.pose = 'walk'; wander(18); if (d < 105 && see()) { f.st = 'hunt'; meet('brood'); sfx.rat(); sfx.blind(); } return; } if (d > 330) { f.st = 'idle'; f.hx = f.x; f.hy = f.y; return; }
    if (f.run > 0) { f.run -= dt; f.pose = 'run'; if (!go(f.la, 172)) { f.run = 0; f.rec = 1.1; G.shake = Math.max(G.shake, 3); sfx.clang(); } else if (!f.bit && bite(f, 25, 220)) f.bit = 1; if (f.run <= 0) f.rec ||= 0.8; return; } if (f.rec > 0) { f.rec -= dt; f.pose = 'walk'; return; }
    if (f.wind > 0) { f.wind -= dt; f.pose = 'eat'; f.fr += dt * 10; if (f.wind <= 0) { f.run = 0.85; f.bit = 0; f.la = a; } return; } if (d < 130 && d > 34 && f.cd <= 0 && see()) { f.wind = 0.55; f.cd = 3.4; f.face = p.x > f.x ? 1 : -1; sfx.rat(); return; }
    f.pose = 'walk'; if (d < 29) { if ((f.snap = (f.snap || 0) - dt) <= 0) { f.snap = 1; bite(f, 30, 120, 0.7); } return; } go(chaseDir(f, p.x, p.y), f.v); return;
  }
  if (f.kind === 'scav') { // keeps its distance, until you look like work
    if (d < 170 && see()) meet('scav'); if (!bold(f)) { f.st = 'idle'; if (d < 75) { f.pose = 'walk'; go(a + Math.PI, 92); } else if (d < 260 && d > 150 && see()) { f.pose = 'walk'; go(a, 34); } else if (d > 260) { f.pose = 'walk'; wander(24); } else f.pose = 'walk'; f.face = Math.abs(p.x - f.x) > 4 && d >= 75 ? (p.x > f.x ? 1 : -1) : f.face; return; }
    if (d > 340) { f.st = 'idle'; if (f.mad && f.hp >= f.max) f.mad = 0; wander(24); return; } if (f.st !== 'hunt') { f.st = 'hunt'; if (d < 220) sfx.blind(); } if (f.wind > 0) { f.wind -= dt; f.pose = 'attack'; if (f.wind <= 0) { bite(f, 34, 140); sfx.swing(); f.rec = 0.5; } return; } if (f.rec > 0) { f.rec -= dt; go(a + Math.PI, 60); return; } f.pose = 'walk'; if (d < 30) { f.wind = 0.34; f.face = p.x > f.x ? 1 : -1; return; } go(chaseDir(f, p.x, p.y), f.v); return;
  }
  if (f.kind === 'echo') { // somebody with their back to you, saying something you have heard before
    if (f.st !== 'hunt') { if (d < 230 && f.t <= 0) { f.t = range(4, 7.5); bark(f, pick(L.heard.length ? [...L.heard, ...CALLS] : CALLS), 3); sfx.whisper(); } f.glow = lit(f, 105) ? (f.glow || 0) + dt : 0; if (d < 42 || f.glow > 1.6) open(f); return; }
    if (f.wind > 0) { f.wind -= dt; f.pose = 'attack'; if (f.wind <= 0 && f.near) { bite(f, 32, 150); f.near = 0; f.cd = 0.7; sfx.swing(); } return; } f.pose = 'walk'; f.lost = !S().flash && d > 60 ? (f.lost || 0) + dt : 0; if (f.lost > 2.4 || d > 340) { f.st = 'idle'; f.lost = 0; f.glow = 0; f.t = 2; f.hx = f.x; f.hy = f.y; return; } // without your lamp it has only its ears
    if (d < 27 && f.cd <= 0) { f.near = 1; f.wind = 0.26; f.face = p.x > f.x ? 1 : -1; return; } go(chaseDir(f, p.x, p.y) + Math.sin(G.time * 7 + f.hx) * 0.5, f.v * (d < 24 ? 0.2 : 1)); return;
  }
  // The Standing Man. Moves when you do not have the light on him.
  f.lit = f.burn > 0 || lit(f, 165); if (d > 300) { f.st = 'idle'; return; } if (f.lit) { meet('shade'); f.st = 'still'; f.glow = (f.glow || 0) + dt; if (Math.random() < dt * 8 * f.glow) burst(f.x, f.y, range(4, 36), 1, SMOKE, 20, -20); if (f.glow > 3.2) gone(f); return; }
  f.glow = Math.max(0, (f.glow || 0) - dt * 0.4); if (!S().flash && d > 34) { f.st = 'idle'; return; } f.st = 'hunt'; f.fr += dt * 2; if (Math.random() < dt * 0.4 && d < 130) sfx.whisper(); if (d < 17) { if (f.cd <= 0) { f.cd = 1.5; if (bite(f, 20, 60)) { S().en = Math.max(0, S().en - 10); gone(f); } } return; } go(chaseDir(f, p.x, p.y), f.v);
}
function gone(f) { // and then he stands somewhere else
  burst(f.x, f.y, 14, 22, SMOKE, 70); sfx.whisper(); f.glow = 0; f.lit = false; const p = G.p; for (let i = 0; i < 60; i++) { const a = p.aim + Math.PI + range(-1.3, 1.3), r = range(95, 170), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (x > 16 && y > 32 && x < G.world.w - 16 && y < G.world.h - 16 && free(x, y, 6) && sees(p.x, p.y - 3, x, y - 3)) { f.x = x; f.y = y; f.hx = x; f.hy = y; return; } }
}
