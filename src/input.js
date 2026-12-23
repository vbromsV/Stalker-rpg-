// Keyboard, mouse and touch, all turned into the same few intentions.
export const input = { mx: 0, my: 0, ax: 0, ay: 0, mouse: { x: 0, y: 0, in: false, down: false }, touch: false, keys: new Set(), pressed: new Set(), use: false, usePressed: false, stick: null };
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
export function initInput(cv, onAny) {
  addEventListener('keydown', e => { if (e.repeat) return; if (/^(Arrow|Tab|Space)/.test(e.code) && !document.body.classList.contains('open')) e.preventDefault(); input.keys.add(e.code); input.pressed.add(e.code); input.touch = false; onAny(); });
  addEventListener('keyup', e => input.keys.delete(e.code));
  addEventListener('blur', () => { input.keys.clear(); input.mouse.down = false; input.use = false; });
  const pos = e => { const r = cv.getBoundingClientRect(); input.mouse.x = ((e.clientX - r.left) / r.width) * cv.width; input.mouse.y = ((e.clientY - r.top) / r.height) * cv.height; };
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pos(e); input.mouse.in = true; } });
  cv.addEventListener('pointerdown', e => { onAny(); if (e.pointerType !== 'mouse') { input.touch = true; document.body.classList.add('touch'); return; } input.touch = false; document.body.classList.remove('touch'); pos(e); input.mouse.in = true; if (e.button === 0) { input.mouse.down = true; input.usePressed = true; } else if (e.button === 2) input.pressed.add('KeyE'); });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0) input.mouse.down = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // Touch stick: put a thumb anywhere on the left side.
  const pad = document.getElementById('pad'), base = document.getElementById('stick'), nub = base.firstElementChild; let id = null, ox = 0, oy = 0;
  pad.addEventListener('pointerdown', e => { onAny(); input.touch = true; id = e.pointerId; ox = e.clientX; oy = e.clientY; const r = pad.getBoundingClientRect(); base.style.cssText = `display:block;left:${ox - r.left}px;top:${oy - r.top}px`; nub.style.transform = ''; pad.setPointerCapture(id); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; } nub.style.transform = `translate(${dx}px,${dy}px)`; input.stick = d < 8 ? null : { x: dx / m, y: dy / m }; });
  const end = e => { if (e.pointerId !== id) return; id = null; input.stick = null; base.style.display = 'none'; }; pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  if (matchMedia('(pointer: coarse)').matches) { input.touch = true; document.body.classList.add('touch'); }
  const act = document.getElementById('b-use'); act.addEventListener('pointerdown', e => { onAny(); input.touch = true; input.use = true; input.usePressed = true; act.setPointerCapture(e.pointerId); e.preventDefault(); }); for (const k of ['pointerup', 'pointercancel']) act.addEventListener(k, () => (input.use = false));
  for (const b of document.querySelectorAll('[data-key]')) b.addEventListener('pointerdown', e => { onAny(); input.pressed.add(b.dataset.key); e.preventDefault(); });
}
export function readInput() {
  let x = 0, y = 0; for (const k in MOVE) if (input.keys.has(k)) { x += MOVE[k][0]; y += MOVE[k][1]; }
  if (input.stick) { x = input.stick.x; y = input.stick.y; }
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } input.mx = x; input.my = y;
}
export const hit = k => input.pressed.has(k);
export function endFrame() { input.pressed.clear(); input.usePressed = false; }
