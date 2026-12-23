// Opens the game in a real browser, stops its clock and gives the tests a few handy moves.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const need = createRequire(import.meta.url); let pw; try { pw = need('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export async function open() {
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(r => srv.listen(0, r));
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }), errors = []; p.setDefaultTimeout(5000); p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); let bad = 0;
const ok = (n, v, info = '') => { if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${n}${v ? '' : ' ' + JSON.stringify(info)}`); };
await p.goto(`http://localhost:${srv.address().port}/`); await p.click('text=New game'); await p.click('[data-trait=garden]');
await p.evaluate(async () => { // stop the clock: the test moves time forward itself
  window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 120)); const g = await import('/src/game.js'), st = await import('/src/state.js'), { input } = await import('/src/input.js'), { ITEMS } = await import('/src/data/items.js'); const G = window.__G; G.S.flags.quiet = 0;
  const step = (s, f) => { for (let t = 0; t < s; t += 1 / 60) { g.update(1 / 60); input.pressed.clear(); input.usePressed = false; if (f && f()) return true; } return false; };
  const slotOf = id => G.S.inv.findIndex(i => i && i.id === id), hold = id => { let i = slotOf(id); if (i > 8) { const s = G.S.inv; [s[8], s[i]] = [s[i], s[8]]; i = 8; } G.S.hot = i; };
  const use = () => { input.usePressed = true; g.update(1 / 60); input.usePressed = false; step(0.8); }, press = k => { input.pressed.add(k); g.update(1 / 60); input.pressed.clear(); };
  const pick = i => document.querySelector(`#panel [data-opt="${i}"]`).click(), shut = () => { for (let i = 0; i < 4 && G.ui.isOpen(); i++) G.ui.close(); };
  const talk = (id, ...a) => { shut(); G.ui.talk(id); const text = document.querySelector('.words')?.textContent; for (const i of a) pick(i); shut(); return text; };
  const night = () => { shut(); g.sleep(); step(2); document.querySelector('#panel [data-do=close]').click(); step(1.5); };
  const reach = (from, x, y, r) => { // can you walk there?
    const m = G.map, seen = new Uint8Array(m.w * m.h * 4), W = m.w * 2, q = [(Math.floor(from[1] / 8)) * W + Math.floor(from[0] / 8)]; seen[q[0]] = 1; for (let h = 0; h < q.length; h++) { const i = q[h], a = (i % W) * 8 + 4, c = Math.floor(i / W) * 8 + 4; if (Math.hypot(a - x, c - y) < r) return true; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i + u + v * W; if (k < 0 || k >= seen.length || seen[k] || !g.free(a + u * 8, c + v * 8, 3)) continue; seen[k] = 1; q.push(k); } } return false; };
  window.T = { G, g, st, input, ITEMS, step, hold, use, press, talk, night, reach, shut, slotOf };
});
const run = async (n, f, a) => { try { const r = await p.evaluate(f, a); ok(n, r === true, r); } catch (e) { ok(n, false, e.message.split('\n')[0]); } };
return { p, ok, run, done: async () => { ok('no errors in the browser', !errors.length, errors.slice(0, 4)); await b.close(); srv.close(); console.log(bad ? `${bad} failed` : 'All good'); process.exit(bad ? 1 : 0); } };
}
