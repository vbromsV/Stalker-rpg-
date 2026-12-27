import { G, update, enter, persist } from './game.js';
import { initRender, follow, view } from './render.js';
import { initInput, readInput, endFrame, input } from './input.js';
import { startAudio, tickAudio } from './audio.js';
import { draw } from './draw.js';
import { newState } from './state.js';
import { UI } from './ui.js';
import * as HM from './home.js';
import * as PLC from './places.js';
import { listens } from './repute.js';
import * as LO from './lore.js';

PLC.also(HM.extend); LO.also(HM.extend); // who asks for what, and who has heard about you
listens('amber', ['gleb', 'faina', 'seed', 'osip', 'crowd1', 'guard', 'marfa', 'arkady', 'lukerya', 'cap_bar', 'cap_soup', 'cap_gear']); listens('blue', ['b_wash', 'b_boat', 'b_gut', 'lavr', 'nonna', 'vadim', 'glasha', 'fish1', 'fish2']); listens('rust', ['bronya', 'zhanna', 'rust1', 'rust2', 'rust3', 'kolun']);
const cv = document.getElementById('game');
initRender(cv); G.p = { x: 0, y: 0, dir: 0, aim: 1.57, fr: 0, cd: 0, inv: 0, hit: 0, kick: 0, reload: 0, kx: 0, ky: 0 };
initInput(cv, startAudio); G.ui = UI; UI.init();
cv.addEventListener('wheel', e => { G.wheel = Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
G.S = newState(''); G.S.flags.home = 1; enter('home', 'start'); G.fade = 1; G.fadeTo = 0; UI.title();
addEventListener('visibilitychange', () => { if (document.hidden) persist(); }); addEventListener('pagehide', persist);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; readInput(); G.mouseX = input.mouse.x + view.cx; G.mouseY = input.mouse.y + view.cy;
  UI.keys(); update(dt); const p = G.p, look = input.touch || G.map.safe ? 0 : 0.12;
  if (G.title) follow(430 + Math.sin(G.time * 0.06) * 190, 330, G.world.w, G.world.h); else follow(p.x + (G.mouseX - p.x) * look, p.y - 10 + (G.mouseY - p.y) * look, G.world.w, G.world.h, G.shake);
  draw(); UI.hud(dt); tickAudio(dt, G.title || G.paused ? 0 : G.radNow, G.time); endFrame();
}
requestAnimationFrame(frame); window.__G = G; window.__view = view;
