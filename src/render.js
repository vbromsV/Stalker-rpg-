// Camera, light and shadow. The scene is drawn flat, light is drawn separately, and a small
// graphics-card program multiplies them together in visible steps so light also looks like pixel art.
import { T, clamp, nz, NOISE } from './util.js';
import { canvas } from './art/kit.js';
import { rgb } from './palette.js';

export const view = { w: 420, h: 240, scale: 3, cx: 0, cy: 0 };
let out, gl, prog, tex, U = {}, fb;
export let scene, sx, lights, lx, glow, gx;

const FRAG = `precision mediump float; varying vec2 v; uniform sampler2D S,L,E; uniform vec2 res,cam; uniform float time,rad,hurt,dark;
float b2(vec2 a){ a=floor(a); return fract(a.x*.5+a.y*a.y*.75); }
float b4(vec2 a){ return b2(a*.5)*.25+b2(a); }
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 px=floor(v*res); vec4 s=texture2D(S,v); vec3 l=texture2D(L,v).rgb; vec3 e=texture2D(E,v).rgb;
 float m=max(l.r,max(l.g,l.b))+.0001; float q=(floor(m*11.+b4(px+cam)*.85))/11.; q=mix(m,q,.8); l*=q/m;
 vec3 c=s.rgb*l*2.05; float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g)*vec3(.86,.97,1.1),c,.72+.28*smoothstep(.02,.35,q));
 c+=max(l-.34,0.)*.085; c+=e;
 float n=h(px+floor(time*14.)); c+=(n-.5)*.022; if(rad>0.){ float k=step(1.-rad*.0022,h(px*1.7+floor(time*20.))); c+=k*vec3(.34,.4,.28); }
 vec2 d=v-.5; d.x*=res.x/res.y*.62; float vg=smoothstep(.36,.86,length(d)); c*=1.-vg*.5; c=mix(c,vec3(.42,.05,.06),vg*hurt); c*=1.-dark;
 gl_FragColor=vec4(c,1.); }`;

export function initRender(el) {
  out = el; [scene, sx] = canvas(8, 8); [lights, lx] = canvas(8, 8); [glow, gx] = canvas(8, 8);
  gl = el.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    tex = ['S', 'L', 'E'].map((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(gl.getUniformLocation(prog, n), i); return t; });
    for (const n of ['res', 'cam', 'time', 'rad', 'hurt', 'dark']) U[n] = gl.getUniformLocation(prog, n);
  } else fb = el.getContext('2d');
  resize(); addEventListener('resize', resize);
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, W = Math.max(1, innerWidth * dpr), H = Math.max(1, innerHeight * dpr);
  view.scale = Math.max(1, Math.round(Math.sqrt((W * H) / (426 * 244)))); view.w = Math.ceil(W / view.scale); view.h = Math.ceil(H / view.scale);
  for (const c of [out, scene, lights, glow]) { c.width = view.w; c.height = view.h; }
  out.style.width = (view.w * view.scale) / dpr + 'px'; out.style.height = (view.h * view.scale) / dpr + 'px'; sx.imageSmoothingEnabled = gx.imageSmoothingEnabled = false;
  if (gl) gl.viewport(0, 0, view.w, view.h);
}
export function follow(x, y, mw, mh, shake = 0) {
  view.cx = mw <= view.w ? (mw - view.w) / 2 : clamp(x - view.w / 2, 0, mw - view.w); view.cy = mh <= view.h ? (mh - view.h) / 2 : clamp(y - view.h / 2, 0, mh - view.h);
  if (shake) { view.cx += (Math.random() - 0.5) * shake; view.cy += (Math.random() - 0.5) * shake; } view.cx = Math.round(view.cx); view.cy = Math.round(view.cy);
}
export function beginLight(amb) { gx.clearRect(0, 0, view.w, view.h); lx.globalCompositeOperation = 'source-over'; lx.fillStyle = `rgb(${amb.map(v => Math.round(clamp(v, 0, 1) * 255)).join()})`; lx.fillRect(0, 0, view.w, view.h); lx.globalCompositeOperation = 'lighter'; }

// Follow rays outwards until they meet a wall or a pillar. The result is the lit shape.
export function cast(world, x, y, r, a0 = 0, a1 = Math.PI * 2, n = 72) {
  const pts = new Float32Array(n * 2 + 2), occ = world.occ, w = world.w, h = world.h;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, dx = Math.cos(a), dy = Math.sin(a); let d = 5;
    for (; d < r; d += 3) { const px = (x + dx * d) | 0, py = (y + dy * d) | 0; if (px < 0 || py < 0 || px >= w || py >= h || occ[py * w + px]) { d += 4; break; } }
    pts[i * 2] = x + dx * Math.min(d, r); pts[i * 2 + 1] = y + dy * Math.min(d, r);
  }
  return pts;
}
export function drawLight(x, y, r, col, k, pts, apex) {
  const X = x - view.cx, Y = y - view.cy; if (X < -r || Y < -r || X > view.w + r || Y > view.h + r || k <= 0) return;
  const [a, b, c] = rgb(col), g = lx.createRadialGradient(X, Y, 0, X, Y, r), s = v => `rgba(${a},${b},${c},${clamp(v * k, 0, 1)})`;
  g.addColorStop(0, s(0.95)); g.addColorStop(0.25, s(0.66)); g.addColorStop(0.55, s(0.28)); g.addColorStop(0.8, s(0.08)); g.addColorStop(1, s(0)); lx.fillStyle = g;
  if (!pts) { lx.fillRect(X - r, Y - r, r * 2, r * 2); return; }
  lx.beginPath(); if (apex) lx.moveTo(X, Y); for (let i = 0; i < pts.length; i += 2) lx[i || apex ? 'lineTo' : 'moveTo'](pts[i] - view.cx, pts[i + 1] - view.cy); lx.closePath(); lx.fill();
}
export function present({ time = 0, rad = 0, hurt = 0, dark = 0 }) {
  if (!gl) { fb.globalCompositeOperation = 'source-over'; fb.drawImage(scene, 0, 0); fb.globalCompositeOperation = 'multiply'; fb.drawImage(lights, 0, 0); fb.globalCompositeOperation = 'lighter'; fb.drawImage(out, 0, 0); fb.globalCompositeOperation = 'lighter'; fb.drawImage(glow, 0, 0); fb.globalCompositeOperation = 'source-over'; if (dark) { fb.fillStyle = `rgba(0,0,0,${dark})`; fb.fillRect(0, 0, view.w, view.h); } return; }
  [scene, lights, glow].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); });
  gl.uniform2f(U.res, view.w, view.h); gl.uniform2f(U.cam, view.cx, view.cy); gl.uniform1f(U.time, time % 100); gl.uniform1f(U.rad, rad); gl.uniform1f(U.hurt, hurt); gl.uniform1f(U.dark, dark); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
