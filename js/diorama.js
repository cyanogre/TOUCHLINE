/* TOUCHLINE — dioramas de pixel art para decorar los eventos.
 *
 * El motor de render es el de Pixel Plays (https://github.com/amirmushichge/pixel-plays), copiado en un cierre propio
 * para que no ensucie el ámbito global y dibuje en un lienzo fuera de pantalla. Sin imágenes: todo se rasteriza a
 * 360×280 con su luz, sus sombras y su tramado. El fondo es transparente (flota sobre la hoja del evento, sin papel
 * blanco). Encima van las escenas del juego, elegidas por lo que cuenta cada evento (BY_ID) o, si no, por su categoría.
 *
 * MIT License · Copyright (c) 2026 Amir Mushich (motor de render)
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 * rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
 * persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
 * Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 * WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 * OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
(function () {
  // ================================================================= Motor de Pixel Plays (MIT)
'use strict';
// Shared pixel renderer for every game: orthographic camera, depth buffer, ramps, shadows, edges and wind.
// A game sets window.PP_SCENE before loading this file, then draws through these globals.
const SCENE = { originY: 14 };
// TOUCHLINE: el tamaño del lienzo, la escala y el centro son variables para poder rodar planos (js/anuncio.js);
// por defecto, el encuadre de siempre (360×280, 10 píxeles por unidad)
let W = 360, H = 280, S = 10;
const SIN = 0.5, COS = Math.sqrt(3) / 2, R2 = Math.SQRT2;
let OX = W / 2, OY = H / 2 + (SCENE.originY || 0);
const SHADOW_X = SCENE.shadowX == null ? 1.3 : SCENE.shadowX, SHADOW_Y = SCENE.shadowY == null ? -.12 : SCENE.shadowY;
const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
let image = ctx.createImageData(W, H);
let pix = new Uint32Array(image.data.buffer);
let zb = new Float32Array(W * H);
let ground = new Uint8Array(W * H);
let shadowMask = new Uint8Array(W * H);
let groundZ = new Float32Array(W * H);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const COOL = [46, 38, 84], WARM = [255, 232, 180];
const SHOE = [226, 222, 212], BARK = [92, 74, 60];
const GRASS = [[34, 62, 50], [52, 88, 52], [82, 118, 54], [124, 146, 62], [168, 172, 76]];
let GRADIENT_Y = COS / (S * SIN);
const EDGE = .28;

const rgb = (r, g, b) => (255 << 24 | Math.min(255, b | 0) << 16 | Math.min(255, g | 0) << 8 | Math.min(255, r | 0)) >>> 0;
// hue-shifted ramp: shadows drift to violet, lights drift to warm yellow
const ramps = new WeakMap();
function rampOf(c) {
  let ramp = ramps.get(c);
  if (ramp) return ramp;
  const mix = (m, tint, k) => rgb(lerp(c[0] * m, tint[0], k), lerp(c[1] * m, tint[1], k), lerp(c[2] * m, tint[2], k));
  ramp = [mix(.4, COOL, .34), mix(.62, COOL, .18), mix(.84, COOL, .05), mix(1, WARM, 0), mix(1.1, WARM, .22)];
  ramps.set(c, ramp);
  return ramp;
}
const bayerAt = (ix, iy) => BAYER[(iy & 3) * 4 + (ix & 3)];
function tint(i, r, g, b) {
  const c = pix[i];
  pix[i] = rgb((c & 255) * r, (c >> 8 & 255) * g, (c >> 16 & 255) * b);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), fx), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy);
}
function project(x, y, z) {
  const u = (x - y) / R2, v = (x + y) / R2;
  return { sx: OX + u * S, sy: OY + (v * SIN - z * COS) * S, d: v * COS + z * SIN };
}
function unproject(sx, sy) {
  const u = (sx - OX) / S, v = (sy - OY) / (S * SIN);
  return { x: (u + v) / R2, y: (v - u) / R2 };
}

let capture = null; // when set, sphere() records pixels instead of drawing them
function sphere(x, y, z, r, c, mode) {
  const ramp = rampOf(c);
  const p = project(x, y, z), rp = Math.max(r * S, .75);
  const y0 = Math.max(0, Math.floor(p.sy - rp)), y1 = Math.min(H - 1, Math.ceil(p.sy + rp));
  const x0 = Math.max(0, Math.floor(p.sx - rp)), x1 = Math.min(W - 1, Math.ceil(p.sx + rp));
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rp, dy = (iy + .5 - p.sy) / rp, nn = dx * dx + dy * dy;
    if (nn > 1) continue;
    const nz = Math.sqrt(1 - nn), d = p.d + r * nz, i = iy * W + ix;
    if (d <= zb[i]) continue;
    let l = clamp(-.55 * dx - .6 * dy + .58 * nz, 0, 1);
    if (mode === 'rough') l += (hash(ix, iy) - .5) * .55;
    if (dy > .35) l = Math.max(l, .12 + dy * .24); // warm light bouncing off the ground
    if (capture) {
      capture.push(ix, iy, d, ramp[clamp(Math.floor(l * 4.4 + .2 + (bayerAt(ix, iy) - .5) * .7), 0, 4)]);
      continue;
    }
    zb[i] = d;
    if (mode === 'gloss' && l > .9) { pix[i] = rgb(255, 250, 232); continue; }
    // figures get flat bands with no dither, so they read as sharp shapes against the textured ground
    if (mode === 'solid') { pix[i] = ramp[clamp(Math.floor(l * 4.4 + .2), 1, 4)]; continue; }
    pix[i] = ramp[clamp(Math.floor(l * 4.4 + .2 + (bayerAt(ix, iy) - .5) * .7), 0, 4)];
  }
}
function capsule(a, b, r0, r1, colorOf, mode) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(1, Math.ceil(len / (Math.min(r0, r1) * .45)));
  for (let k = 0; k <= n; k++) {
    const t = k / n, z = lerp(a[2], b[2], t);
    sphere(lerp(a[0], b[0], t), lerp(a[1], b[1], t), z, lerp(r0, r1, t), colorOf(z), mode);
  }
}
function box(x0, y0, z0, x1, y1, z1, c, seed = 0) {
  const ramp = rampOf(c);
  const paint = (x, y, z, base, grain) => {
    const p = project(x, y, z), ix = p.sx | 0, iy = p.sy | 0;
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    const i = iy * W + ix;
    if (p.d <= zb[i]) return;
    zb[i] = p.d;
    pix[i] = ramp[clamp(Math.floor(base + (grain - .5) * 1.3 + (bayerAt(ix, iy) - .5) * .5), 0, 4)];
  };
  const step = Math.min(.045, .45 / S), longX = x1 - x0 >= y1 - y0;   // más cerca, más muestras: sin huecos
  for (let a = x0; a <= x1; a += step) for (let b = y0; b <= y1; b += step) {
    paint(a, b, z1, 3.4, longX ? noise(a * .8 + seed, b * 9) : noise(a * 9, b * .8 + seed));
  }
  for (let a = x0; a <= x1; a += step) for (let b = z0; b <= z1; b += step) paint(a, y1, b, 2.3, noise(a * .8 + seed, b * 9));
  for (let a = y0; a <= y1; a += step) for (let b = z0; b <= z1; b += step) paint(x1, a, b, 1.2, noise(a * .8 + seed, b * 9));
}
function castShadow(x, y, z, r, strength = 1, dither = .4) {
  const p = project(x + SHADOW_X * z, y + SHADOW_Y * z, 0);
  const rx = r * S * 1.05, ry = rx * SIN + 1;
  const y0 = Math.max(0, Math.floor(p.sy - ry)), y1 = Math.min(H - 1, Math.ceil(p.sy + ry));
  const x0 = Math.max(0, Math.floor(p.sx - rx)), x1 = Math.min(W - 1, Math.ceil(p.sx + rx));
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / ry;
    if (dx * dx + dy * dy + (bayerAt(ix, iy) - .5) * dither > 1) continue;
    const i = iy * W + ix;
    if (shadowMask[i] < strength) shadowMask[i] = strength;
  }
}
function applyShadows(refZ) {
  for (let i = 0; i < pix.length; i++) {
    const s = shadowMask[i];
    if (!s) continue;
    shadowMask[i] = 0;
    if (!ground[i] || zb[i] !== refZ[i]) continue;
    if (s === 1) tint(i, .54, .52, .72);
    else tint(i, .36, .34, .56);
  }
}
// pixel-art edges from the depth buffer. The ground is never touched, so nothing halos around a figure:
// an object darkens its own silhouette against the ground, and gets a warm rim only over another object
function shadeEdges() {
  for (let iy = 1; iy < H - 1; iy++) for (let ix = 1; ix < W - 1; ix++) {
    const i = iy * W + ix, d = zb[i];
    if (d < -1e8 || d === groundZ[i]) continue;
    const a = i - W, b = i + W, c = i - 1, e = i + 1;
    if (zb[a] === groundZ[a] || zb[b] === groundZ[b] || zb[c] === groundZ[c] || zb[e] === groundZ[e]) {
      tint(i, .68, .66, .76);
    } else if (d - zb[a] - GRADIENT_Y > EDGE || d - zb[c] > EDGE) {
      const p = pix[i];
      pix[i] = rgb(lerp(p & 255, WARM[0], .3), lerp(p >> 8 & 255, WARM[1], .3), lerp(p >> 16 & 255, WARM[2], .22));
    } else if (zb[e] - d > EDGE || zb[b] - GRADIENT_Y - d > EDGE) {
      tint(i, .74, .72, .82);
    }
  }
}

const KIND_NONE = 0, KIND_GRASS = 3;
let kinds = new Uint8Array(W * H);
/* ---------- wind ---------- */
const WIND_FPS = 8; // stepped on purpose: the sway should feel hand-animated, not simulated
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tufts = [], leaves = [];
let staticShadow = new Uint8Array(W * H);
const tuftLit = GRASS.map(c => rgb(...c)), tuftDark = GRASS.map(c => rgb(c[0] * .54, c[1] * .52, c[2] * .72));
function growGrass() {
  for (let iy = 3; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
    const i = iy * W + ix;
    if (kinds[i] !== KIND_GRASS || hash(ix * 3, iy * 5) > .17) continue;
    const height = 1 + (hash(ix, iy * 2) * 3 | 0);
    tufts.push({
      ix, iy, i, height, base: Math.round(noise(ix * .09, iy * .18) * 2.2),
      phase: ix * .11 + iy * .19 + hash(ix, iy) * .9,
      bloom: hash(ix * 7, iy) < .022 ? rgb(...(hash(ix, iy) > .5 ? [250, 246, 226] : [240, 200, 84])) : 0,
    });
  }
}
function drawTufts(t) {
  for (const tuft of tufts) {
    const gust = Math.sin(t * .8 + tuft.phase) + .5 * Math.sin(t * 2.1 + tuft.phase * 2.3);
    const colors = staticShadow[tuft.i] ? tuftDark : tuftLit;
    for (let k = 1; k <= tuft.height; k++) {
      const jx = tuft.ix + Math.round(gust * .95 * k / 3), jy = tuft.iy - k;
      if (jx < 0 || jx >= W) continue;
      const j = jy * W + jx;
      if ((kinds[j] !== KIND_GRASS && kinds[j] !== KIND_NONE) || zb[j] !== groundZ[j]) continue;
      pix[j] = tuft.bloom && k === tuft.height ? tuft.bloom : colors[clamp(tuft.base + k + (gust > 1 ? 1 : 0), 1, 4)];
    }
  }
}
function drawLeaves(t) {
  for (const leaf of leaves) {
    const reach = clamp((leaf.z - 2.5) / 3, .3, 1);
    const swayX = (Math.sin(t * .9 + leaf.x * .5 + leaf.z * .7) + .55 * Math.sin(t * 2.3 + leaf.k * 1.7)) * reach;
    const dx = Math.round(swayX * .9), dy = Math.round(Math.sin(t * 1.3 + leaf.y + leaf.k) * reach * .45);
    const px = leaf.pixels;
    for (let n = 0; n < px.length; n += 4) {
      const ix = px[n] + dx, iy = px[n + 1] + dy;
      if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
      const i = iy * W + ix;
      if (px[n + 2] <= zb[i]) continue;
      zb[i] = px[n + 2];
      pix[i] = px[n + 3];
    }
    if (leaf.k % 2 === 0) castShadow(leaf.x + swayX * .12, leaf.y, leaf.z, leaf.r);
  }
}
function bakeOcclusion() {
  const offsets = [];
  for (const r of [2, 4]) for (let k = 0; k < 8; k++) {
    offsets.push([Math.round(Math.cos(k * Math.PI / 4) * r), Math.round(Math.sin(k * Math.PI / 4) * r * .7)]);
  }
  for (let iy = 4; iy < H - 4; iy++) for (let ix = 4; ix < W - 4; ix++) {
    const i = iy * W + ix;
    if (!ground[i] || zb[i] !== groundZ[i]) continue;
    let hits = 0;
    for (const [ox, oy] of offsets) {
      const j = (iy + oy) * W + ix + ox;
      if (zb[j] !== groundZ[j]) hits++;
    }
    if (!hits) continue;
    if (hits >= 8) tint(i, .56, .54, .72);
    else if (hits / 8 > bayerAt(ix, iy)) tint(i, .74, .72, .84);
  }
}
function plot(x, y, z, color) {
  const p = project(x, y, z), ix = p.sx | 0, iy = p.sy | 0;
  if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
  const i = iy * W + ix;
  if (p.d <= zb[i]) return;
  zb[i] = p.d;
  pix[i] = color;
}
// a gnarled trunk, then a dark core under silver-green leaf clusters that sway in drawLeaves
const CROWN = [[.1, 0, 3.7, 1.6], [-1.4, -.7, 3.3, 1.2], [1.6, .7, 3.4, 1.25], [-.6, 1.1, 3.9, 1.1], [.9, -1.1, 4, 1.1], [.2, .1, 4.9, 1.05]];
const LEAF_DEEP = [58, 84, 62], LEAF_MID = [100, 126, 78], LEAF_SILVER = [146, 162, 112];
function growTree(x, y, scale = 1, count = 420, seed = 0) {
  const bark = () => BARK;
  capsule([x, y, 0], [x + .3 * scale, y + .1 * scale, 2.2 * scale], .36 * scale, .22 * scale, bark, 'rough');
  capsule([x + .3 * scale, y + .1 * scale, 2.2 * scale], [x - .8 * scale, y - .4 * scale, 3.3 * scale], .2 * scale, .13 * scale, bark, 'rough');
  capsule([x + .3 * scale, y + .1 * scale, 2.2 * scale], [x + 1.2 * scale, y + .4 * scale, 3.4 * scale], .2 * scale, .13 * scale, bark, 'rough');
  for (let n = 0; n < count; n++) {
    const k = n + seed, [cx, cy, cz, spread] = CROWN[n % CROWN.length];
    const a = hash(k, 7) * 6.283, tilt = hash(k, 8) * 2 - 1, d = Math.cbrt(hash(k, 9)) * spread, flat = Math.sqrt(1 - tilt * tilt);
    const rx = cx + Math.cos(a) * flat * d, ry = cy + Math.sin(a) * flat * d, rz = cz + tilt * d * .8;
    const tone = hash(k, 10) + (rz - 4.2) * .22 + (d / spread - .5) * .3;
    const leaf = tone > .72 ? LEAF_SILVER : tone > .3 ? LEAF_MID : LEAF_DEEP;
    capture = [];
    sphere(x + rx * scale, y + ry * scale, rz * scale, (.2 + hash(k, 11) * .22) * scale, leaf, 'rough');
    leaves.push({ x: x + rx * scale, y: y + ry * scale, z: rz * scale, k, r: .42 * scale, pixels: capture });
    capture = null;
  }
}
function figure(px, py, yaw, pose, palette, addBone) {
  const fx = Math.cos(yaw), fy = Math.sin(yaw), sx = -fy, sy = fx, base = pose.z || 0, k = pose.scale || 1;
  const P = (a, b, c) => [px + (fx * a + sx * b) * k, py + (fy * a + sy * b) * k, c * k + base];
  const add = (a, b, r0, r1, f) => addBone(a, b, r0 * k, r1 * k, f);
  const t = palette;
  const shirt = z => (Math.floor(z * 3.2) % 2 ? t.shirt : t.stripe); // about 3px bands: thinner ones read as noise
  const legs = () => t.legs, skin = () => t.skin;
  const crouch = pose.crouch || 0, lean = pose.lean || 0;
  const hipZ = 1.28 - crouch * .4;
  const hipA = -crouch * .15;
  const shA = hipA + Math.sin(lean) * .95, shZ = hipZ + Math.cos(lean) * .95;
  const neck = P(shA, 0, shZ + .08), head = P(shA + Math.sin(lean) * .32, 0, shZ + .36);
  const stance = pose.stance == null ? .2 : pose.stance;
  const footB = P(-stance * 1.2, .2, .12), footF = P(stance * 2, -.2, .12);
  const kneeB = P(-stance * .4 + crouch * .12, .22, .68 - crouch * .1);
  const kneeF = P(stance * 1.2 + crouch * .34, -.22, .72 - crouch * .08);
  const hipB = P(hipA, .15, hipZ), hipF = P(hipA, -.15, hipZ);
  add(hipB, kneeB, .17, .13, legs); add(kneeB, footB, .13, .1, legs);
  add(hipF, kneeF, .17, .13, legs); add(kneeF, footF, .13, .1, legs);
  const shoe = () => t.shoe || SHOE;   // TOUCHLINE: botas de color (anuncios)
  add(footB, P(-stance * 1.2 + .16, .2, .08), .1, .09, shoe);
  add(footF, P(stance * 2 + .16, -.2, .08), .1, .09, shoe);
  add(P(hipA, 0, hipZ), neck, .3, .32, shirt);
  add(neck, head, .11, .12, skin);
  sphere2(add, head, .24, t.skin);
  sphere2(add, [head[0] - fx * .06, head[1] - fy * .06, head[2] + .08], .205, t.hair);
  const shR = P(shA, .36, shZ - .03), shL = P(shA, -.36, shZ - .03);
  const armR = pose.armR == null ? 0 : pose.armR, armL = pose.armL == null ? .08 : pose.armL;
  const elbowR = P(shA + Math.sin(armR) * .46, .4, shZ - .03 - Math.cos(armR) * .46);
  const handR = P(shA + Math.sin(armR + .18) * .95, .42, shZ - .03 - Math.cos(armR + .18) * .95);
  const elbowL = P(shA + Math.sin(armL) * .46, -.42, shZ - .03 - Math.cos(armL) * .46);
  const handL = P(shA + Math.sin(armL + .2) * .9, -.43, shZ - .03 - Math.cos(armL + .2) * .9);
  add(shR, elbowR, .12, .1, shirt); add(elbowR, handR, .09, .08, skin);
  add(shL, elbowL, .12, .1, shirt); add(elbowL, handL, .09, .08, skin);
  handR.l = handL;
  return handR;
}
function sphere2(add, c, r, color) { add(c, c, r, r, () => color); }
const dynamicAdd = (a, b, r0, r1, f) => { capsule(a, b, r0, r1, f, 'solid'); pendingShadows.push(a, r0, b, r1); };
const pendingShadows = [];
function flushShadows() {
  for (let i = 0; i < pendingShadows.length; i += 4) {
    const a = pendingShadows[i], ra = pendingShadows[i + 1], c = pendingShadows[i + 2];
    const n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / .25));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      castShadow(lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t), ra * .9, 1, 0);
    }
    if (a[2] < .25) castShadow(a[0], a[1], 0, .2, 2, 0); // contact under the feet
  }
}
function drawDots(points, color) {
  for (const [sx, sy] of points) {
    const ix = sx | 0, iy = sy | 0;
    if (ix >= 0 && iy >= 0 && ix < W && iy < H) pix[iy * W + ix] = color;
  }
}
const ARROW = [
  '....ooooo....',
  '....oXXXo....',
  '....oXXXo....',
  '....oXXXo....',
  'oooooXXXooooo',
  'oXXXXXXXXXXXo',
  '.oXXXXXXXXXo.',
  '..oXXXXXXXo..',
  '...oXXXXXo...',
  '....oXXXo....',
  '.....oXo.....',
  '......o......',
];
const INK = rgb(28, 27, 25), SIGNAL = rgb(255, 214, 10), PAPER = rgb(255, 255, 255);
// signals get a white halo, so they separate from whatever busy detail sits behind them
function haloDots(points) {
  const halo = [];
  for (const [x, y] of points) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) halo.push([x + dx, y + dy]);
  drawDots(halo, PAPER);
}
// a bobbing arrow whose tip points at (sx, sy)
function drawArrow(sx, sy, time) {
  const bob = STILL ? 0 : Math.floor(time * 3) % 2 * 2;
  const left = Math.round(sx) - 6, top = Math.round(sy) - ARROW.length - bob;
  const ink = [], fill = [];
  ARROW.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === 'o') ink.push([left + x, top + y]);
    if (cell === 'X') fill.push([left + x, top + y]);
  }));
  haloDots(ink);
  drawDots(ink, INK);
  drawDots(fill, SIGNAL);
}
function fit() {
  const dpr = window.devicePixelRatio || 1;
  const fitScale = Math.min(innerWidth / W, (innerHeight - 40) / H);
  const scale = Math.max(1, Math.floor(fitScale * dpr)) / dpr;
  canvas.style.width = W * scale + 'px';
  canvas.style.height = H * scale + 'px';
}

  // ================================================================= Piezas de TOUCHLINE
  let pristine = new Uint32Array(W * H), pristineZ = new Float32Array(W * H);
  let lightBuf = new Float32Array(W * H), lightCol = new Uint8Array(W * H);
  /** La cámara: tamaño del lienzo (w×h), píxeles por unidad (s) y dónde cae el origen del mundo (ox, oy). */
  function view(w, h, s, ox, oy, fresh) {
    if (fresh || w !== W || h !== H) {
      W = w; H = h; canvas.width = W; canvas.height = H;
      image = ctx.createImageData(W, H); pix = new Uint32Array(image.data.buffer);
      zb = new Float32Array(W * H); ground = new Uint8Array(W * H); shadowMask = new Uint8Array(W * H); groundZ = new Float32Array(W * H);
      kinds = new Uint8Array(W * H); staticShadow = new Uint8Array(W * H);
      pristine = new Uint32Array(W * H); pristineZ = new Float32Array(W * H); lightBuf = new Float32Array(W * H); lightCol = new Uint8Array(W * H);
    }
    S = s; OX = ox; OY = oy; GRADIENT_Y = COS / (S * SIN);
  }
  const viewDefault = () => view(360, 280, 10, 180, 140 + SCENE.originY);
  const LIGHT_TINT = [[1.08, .96, .78], [.84, 1.0, 1.25], [1.2, .9, .62], [.8, 1.05, 1.2], [1.05, .82, 1.25]];
  const CLEAR = 0; // fondo transparente: el diorama flota sobre la hoja

  function resetEngine() {
    zb.fill(-1e9); pix.fill(CLEAR); ground.fill(0); kinds.fill(0); shadowMask.fill(0); staticShadow.fill(0);
    tufts = []; leaves = []; pendingShadows.length = 0;
  }
  function bakeGround(rx, ry, surface) {
    for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
      const g = unproject(ix + .5, iy + .5), i = iy * W + ix;
      const edge = Math.pow(Math.pow(Math.abs(g.x) / rx, 4) + Math.pow(Math.abs(g.y) / ry, 4), .25);
      const rough = edge + (noise(g.x * 1.3, g.y * 1.3) - .5) * .13;
      if (rough > 1.04) continue;
      if (rough > .93 && hash(ix, iy) < (rough - .93) / .11) continue;
      const c = surface(g.x, g.y, ix, iy, i, rough);
      if (!c) continue;
      pix[i] = c; ground[i] = 1; zb[i] = (g.x + g.y) / R2 * COS;
    }
    growGrass();
    groundZ.set(zb);
  }
  function grassAt(x, y, ix, iy, i) {
    kinds[i] = KIND_GRASS;
    const t = noise(x * .9, y * .9) * 1.15 + (hash(ix, iy) - .5) * .55 - .08;
    return rgb(...GRASS[clamp(Math.floor(t * 4.2), 0, 3)]);
  }
  function tileAt(x, y, ix, iy, tones, size, grout) {
    const fx = x / size - Math.floor(x / size), fy = y / size - Math.floor(y / size);
    if (Math.min(fx, 1 - fx, fy, 1 - fy) * size < .06 && hash(ix, iy) > .15) return rgb(...grout);
    const v = .5 + (noise(x * .7, y * .9) - .5) * .7 + (hash(Math.floor(x / size), Math.floor(y / size) + 31) - .5) * .45;
    return rgb(...tones[clamp(Math.floor(v * tones.length + (bayerAt(ix, iy) - .5) * .6), 0, tones.length - 1)]);
  }
  function planksAt(x, y, ix, iy, tones) {
    const row = Math.floor(y / .7), off = hash(row, 3) * 3, fx = (x + off) / 2.4 - Math.floor((x + off) / 2.4), fy = y / .7 - row;
    if ((fy < .07 || fx < .03) && hash(ix, iy) > .2) return rgb(tones[0][0] * .8, tones[0][1] * .8, tones[0][2] * .8);
    const v = .5 + (noise(x * 2.5, y * .5) - .5) * .6 + (hash(row, Math.floor((x + off) / 2.4)) - .5) * .5;
    return rgb(...tones[clamp(Math.floor(v * tones.length + (bayerAt(ix, iy) - .5) * .6), 0, tones.length - 1)]);
  }
  function flatAt(x, y, ix, iy, tones, scale = .8) {
    const v = .5 + (noise(x * scale, y * scale) - .5) * .8 + (hash(ix, iy) - .5) * .3;
    return rgb(...tones[clamp(Math.floor(v * tones.length + (bayerAt(ix, iy) - .5) * .6), 0, tones.length - 1)]);
  }
  function shortShadows(k) {
    for (let i = 0; i < pendingShadows.length; i += 4) {
      const a = pendingShadows[i], ra = pendingShadows[i + 1], c = pendingShadows[i + 2];
      const n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / .25));
      for (let s = 0; s <= n; s++) { const t = s / n; castShadow(lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t) * k, ra * .9, 1, 0); }
      if (a[2] < .25) castShadow(a[0], a[1], 0, .2, 2, 0);
    }
    pendingShadows.length = 0;
  }
  function propShadow(x0, y0, x1, y1, z, k) { for (let x = x0; x <= x1 + 1e-6; x += .3) for (let y = y0; y <= y1 + 1e-6; y += .3) castShadow(x, y, z * k, .32); }
  function bush(x0, y0, x1, y1, hgt, seed, flowers) {
    box(x0, y0, 0, x1, y1, hgt * .45, [74, 58, 44], seed);
    for (let x = x0 + .2; x <= x1 - .1; x += .42) for (let y = y0 + .2; y <= y1 - .1; y += .42) {
      const k = (x * 7 + y * 13 + seed) | 0, zz = hgt * (.55 + hash(k, 3) * .35);
      const c = flowers && hash(k, 9) > .78 ? (hash(k, 5) > .5 ? [214, 56, 66] : [240, 236, 224]) : (hash(k, 4) > .5 ? [62, 104, 64] : [84, 126, 70]);
      sphere(x + (hash(k, 1) - .5) * .2, y + (hash(k, 2) - .5) * .2, zz, .32 + hash(k, 6) * .12, c, 'rough');
    }
    propShadow(x0, y0, x1, y1, hgt * .8, .35);
  }
  const plant = (x, y, s) => { box(x - .25 * s, y - .25 * s, 0, x + .25 * s, y + .25 * s, .45 * s, [150, 92, 60], 3); for (let k = 0; k < 9; k++) sphere(x + (hash(k, 1) - .5) * .5 * s, y + (hash(k, 2) - .5) * .5 * s, (.7 + hash(k, 3) * .6) * s, .22 * s, hash(k, 4) > .5 ? [62, 110, 64] : [86, 134, 72], 'rough'); };

  // ---- personas
  const SKINS = [[222, 172, 136], [198, 146, 110], [168, 118, 86], [122, 84, 62]];
  const HAIRS = [[40, 30, 24], [92, 58, 34], [20, 18, 18], [180, 140, 80], [120, 70, 40], [60, 44, 34]];
  const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [120, 120, 120]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function pal(shirt, stripe, legs, hair, skin, long) { return { shirt, stripe: stripe || shirt, legs, hair, skin, long }; }
  function kitOf(club) {
    const K = club && (club.kit || (window.TL_KITS && window.TL_KITS[club.name]));
    if (K && K[0]) return [hex(K[0][0]), hex(K[0][1] || K[0][0]), !!K[0][2]];
    const cc = club && TL.Util && TL.Util.clubColors ? TL.Util.clubColors(club.name) : ['#2c7a4b', '#e8e8e0'];
    return [hex(cc[0]), hex(cc[1]), true];
  }
  /** Un jugador de tu club (por su id: piel, pelo y coleta siempre iguales). */
  function playerPal(S, pid, club) {
    const k = kitOf(club), h = (pid || 7) * 2654435761 >>> 0, F = S && S.gender === 'F';
    const p = S && pid != null && S.players[pid];
    if (p && TL.Cara) { const d = TL.Cara.player(S, p); return pal(k[0], k[2] ? k[1] : k[0], [34, 40, 44], TL.Cara.HAIRS[d.dye][1], TL.Cara.SKINS[d.skin][1], d.long); }   // como en su cara
    return pal(k[0], k[2] ? k[1] : k[0], [34, 40, 44], HAIRS[h % HAIRS.length], SKINS[(h >>> 5) % 4], F && (h >>> 9) % 10 < 7);
  }
  const managerPal = S => pal([40, 48, 70], null, [30, 34, 46], [52, 38, 28], SKINS[0], S && S.mgrG === 'F');
  const casualPal = (seed, F) => { const h = seed * 2246822519 >>> 0; return pal([[206, 72, 80], [70, 110, 170], [222, 178, 70], [90, 150, 110], [150, 90, 160]][h % 5], null, [54, 66, 98], HAIRS[(h >>> 3) % HAIRS.length], SKINS[(h >>> 7) % 4], F && (h >>> 11) % 10 < 7); };
  function headPos(o) {
    const pose = o.pose || {}, k = pose.scale || 1, base = pose.z || 0, crouch = pose.crouch || 0, lean = pose.lean || 0;
    const shA = -crouch * .15 + Math.sin(lean) * .95, shZ = 1.28 - crouch * .4 + Math.cos(lean) * .95;
    const a = shA + Math.sin(lean) * .32, fx = Math.cos(o.yaw), fy = Math.sin(o.yaw);
    return [o.x + fx * a * k, o.y + fy * a * k, (shZ + .36) * k + base];
  }
  function person(o) {
    const hand = figure(o.x, o.y, o.yaw, o.pose || {}, o.pal, dynamicAdd);
    if (o.pal.long) {
      const h = headPos(o), fx = Math.cos(o.yaw), fy = Math.sin(o.yaw), hair = () => o.pal.hair;
      dynamicAdd([h[0] - fx * .2, h[1] - fy * .2, h[2] + .04], [h[0] - fx * .36, h[1] - fy * .36, h[2] - .48], .11, .07, hair);
    }
    return hand;
  }
  const at = (x, y, yaw, p, pose) => ({ x, y, yaw, pal: p, pose: pose || {} });

  // ---- noche: todo se enfría y solo brillan los focos (en 4 niveles tramados)
  function pointLight(l) {
    const p = project(l.x, l.y, 0), rx = l.r * S, rd = l.r * S * SIN, ru = l.r * S * (l.up == null ? .9 : l.up);
    const x0 = Math.max(0, Math.floor(p.sx - rx)), x1 = Math.min(W - 1, Math.ceil(p.sx + rx));
    const y0 = Math.max(0, Math.floor(p.sy - ru)), y1 = Math.min(H - 1, Math.ceil(p.sy + rd));
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / (iy < p.sy ? ru : rd), v = (1 - dx * dx - dy * dy) * l.k, i = iy * W + ix;
      if (v > lightBuf[i]) { lightBuf[i] = v; lightCol[i] = l.col || 0; }
    }
  }
  function nightPass(lights, amb) {
    lightBuf.fill(0);
    for (const l of lights) pointLight(l);
    const a = amb || [.36, .4, .6];
    for (let i = 0; i < W * H; i++) {
      if (zb[i] < -1e8) continue;
      const ix = i % W, iy = (i / W) | 0;
      const lv = clamp(Math.floor(lightBuf[i] * 3.2 + (bayerAt(ix, iy) - .5) * .9), 0, 3) / 3;
      const c = pix[i], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, tt = LIGHT_TINT[lightCol[i]];
      pix[i] = rgb(lerp(r * a[0] + 8, r * tt[0], lv), lerp(g * a[1] + 10, g * tt[1], lv), lerp(b * a[2] + 26, b * tt[2], lv));
    }
  }
  function flashPass(f, at3) {
    if (f <= 0) return;
    for (let i = 0; i < W * H; i++) { if (zb[i] < -1e8) continue; const c = pix[i]; pix[i] = rgb(lerp(c & 255, 255, f * .7), lerp(c >> 8 & 255, 252, f * .7), lerp(c >> 16 & 255, 236, f * .7)); }
    if (at3) { const p = project(...at3), rays = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let r = 2; r < 2 + f * 8; r++) rays.push([p.sx + Math.cos(a) * r, p.sy + Math.sin(a) * r * .8]); } drawDots(rays, SIGNAL); }
  }
  // chispas (leyenda, fantasía, limit break): puntos de luz que suben y titilan
  function sparkles(t, n, area, col) {
    const dots = [];
    for (let k = 0; k < n; k++) {
      const ph = (t * .25 + hash(k, 1)) % 1, x = area[0] + hash(k, 2) * (area[2] - area[0]), y = area[1] + hash(k, 3) * (area[3] - area[1]);
      const p = project(x, y, ph * 3.2);
      if (Math.sin(t * 6 + k) > -.3) dots.push([p.sx, p.sy]);
    }
    drawDots(dots, col);
  }

  // ================================================================= Escenas
  // Cada escena: rx, ry (la isla), noche o día, sombras, suelo, lo fijo (bake), las personas (draw), luces y lo que brilla.
  const SC = {};

  // ---- Vestuario: taquillas, banco, pizarra con ruedas
  SC.vestuario = {
    rx: 7.4, ry: 7.4, shadowK: .45,
    surface: (x, y, ix, iy) => tileAt(x, y, ix, iy, [[84, 98, 94], [90, 104, 100], [96, 110, 106]], 1.5, [70, 82, 78]),
    bake(o) {
      const kit = o.kit[0];
      box(-5.8, -5.6, 0, 5.4, -5.2, 3.4, [182, 194, 186], 1);
      box(-5.8, -5.6, 0, -5.4, 5.4, 3.4, [170, 182, 174], 2);
      box(-5.4, -5.23, 1.05, 5.4, -5.18, 1.3, kit, 3);
      box(2.8, -5.24, 0, 4.0, -5.16, 2.4, [96, 74, 56], 4);
      for (let k = 0, y = -4.8; y < 4.6; y += 1.0, k++) {
        box(-5.4, y, 0, -4.85, y + .92, 2.6, k % 2 ? kit.map(v => v * .88) : kit, 10 + k);
        box(-4.86, y + .42, 1.8, -4.83, y + .5, 2.3, [24, 34, 30], 30 + k);
      }
      box(-3.9, -3.2, .44, -3.2, 3.2, .58, [156, 112, 66], 5);
      for (const y of [-2.9, 0, 2.8]) box(-3.8, y, 0, -3.3, y + .2, .44, [70, 66, 62], 6);
      propShadow(-3.9, -3.2, -3.2, 3.2, .5, .45);
      // pizarra con ruedas, de cara
      const ex = 1.2, ey = -3.0, RT = Math.SQRT1_2;
      for (const sx of [-1.3, 1.3]) { const lx = ex + sx * RT, ly = ey - sx * RT; capsule([lx, ly, .12], [lx, ly, .9], .06, .06, () => [74, 78, 86], 'solid'); }
      for (let sx = -1.6; sx <= 1.6; sx += .03) for (let z = .9; z <= 2.7; z += .03) {
        const fr = Math.abs(sx) > 1.52 || z < .98 || z > 2.62;
        plot(ex + sx * RT, ey - sx * RT, z, fr ? rgb(70, 74, 82) : rgb(238, 240, 234));
      }
      for (const [sx, z] of [[-1, 1.3], [-1, 1.9], [-.3, 1.2], [-.3, 1.7], [-.3, 2.2], [.5, 1.5], [.5, 2.1], [1.1, 1.8]]) for (let a = 0; a < 6.3; a += .35) plot(ex + (sx + Math.cos(a) * .11) * RT + .02, ey - (sx + Math.cos(a) * .11) * RT + .02, z + Math.sin(a) * .11, rgb(40, 70, 150));
      sphere(2.4, 2.2, .3, .3, [240, 240, 236], 'gloss');
      box(-2.8, 2.6, 0, -1.9, 3.2, .5, [36, 44, 70], 12);
      if (o.v === 'camara') { for (const [a, b] of [[-.25, 0], [.25, .1], [0, -.25]]) capsule([3.4 + a, 2.6 + b, 0], [3.4, 2.6, 1.5], .03, .03, () => DARK, 'solid'); box(3.1, 2.3, 1.5, 3.7, 2.9, 1.95, [30, 30, 34], 13); capsule([3.0, 2.4, 1.75], [2.6, 2.0, 1.75], .1, .1, () => [30, 30, 34], 'solid'); }
      if (o.v === 'altavoz') { box(-3.8, -1.0, .58, -3.3, .2, 1.1, [30, 30, 34], 14); for (const y of [-.7, -.1]) sphere(-3.28, y, .84, .2, [80, 80, 86], 'solid'); }
      if (o.v === 'calcetines') { capsule([-4.6, -3.0, 2.2], [-4.6, 3.0, 2.2], .02, .02, () => [220, 220, 220], 'solid'); for (let y = -2.6; y < 2.8; y += .8) capsule([-4.6, y, 2.15], [-4.6, y + .1, 1.6], .07, .08, () => (y * 3 | 0) % 2 ? [250, 210, 60] : [220, 60, 160], 'solid'); }
    },
    people(o, t) {
      if (o.v === 'bronca') return [at(-.6, .4, 0, o.pal, { armR: 2.2 + Math.sin(t * 6) * .3, armL: 1.2, lean: .2 }), at(.8, .4, Math.PI, o.pal2, { armR: 1.4, armL: 2.0 + Math.sin(t * 6 + 1) * .3, lean: .2 }), at(1.8, 2.4, -2.4, o.me, { armR: 2.4 })];
      if (o.v === 'altavoz') return [at(-1.4, .6, -.3, o.pal, { armR: (t * 4 | 0) % 2 ? 2.8 : 1.6, armL: (t * 4 | 0) % 2 ? 1.6 : 2.8 }), at(.2, -.8, 2.0, o.pal2, { armR: (t * 4 | 0) % 2 ? 1.6 : 2.8 }), at(1.6, 1.4, 2.6, o.me, { armR: .5 })];
      if (o.v === 'camara') return [at(-1.4, .6, Math.PI / 4, o.pal, { armR: 1.2 + Math.sin(t * 3) * .3, armL: .2 }), at(3.2, 3.2, -2.4, o.pap, { armR: 1.4, armL: 1.4 }), at(1.0, -1.6, 2.6, o.me, { armR: .5 })];
      return [at(-1.4, .6, -.3, o.pal, { armR: .3, armL: .2 }), at(1.6, 1.4, 2.6, o.me, { armR: .5 })];
    },
    lights: t => [{ x: -1.0, y: -.6, r: 4.0, k: .7, col: 4 }, { x: 1.2, y: -3.0, r: 2.4, k: .6, col: 4 }]
  };

  // ---- Casa: salón de noche con sofá, tele encendida, lámpara y ventana
  SC.casa = {
    rx: 7.2, ry: 7.2, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => planksAt(x, y, ix, iy, [[150, 104, 70], [160, 112, 76], [170, 120, 82]]),
    bake(o) {
      box(-5.6, -5.4, 0, 5.2, -5.0, 3.2, [206, 194, 172], 1);
      box(-5.6, -5.4, 0, -5.2, 5.2, 3.2, [196, 184, 162], 2);
      box(-5.6, -5.05, 0, 5.2, -5.0, .3, [120, 84, 58], 3);
      // alfombra
      box(-3.0, -2.2, 0, 1.6, 1.8, .02, [150, 60, 64], 4);
      // sofá contra la pared izquierda
      box(-5.2, -2.0, 0, -4.0, 2.0, .7, [70, 96, 130], 5); box(-5.2, -2.0, .7, -4.7, 2.0, 1.5, [64, 88, 120], 6);
      box(-5.2, -2.4, 0, -4.0, -2.0, 1.0, [64, 88, 120], 7); box(-5.2, 2.0, 0, -4.0, 2.4, 1.0, [64, 88, 120], 8);
      propShadow(-5.2, -2.4, -4.0, 2.4, .8, .3);
      // mueble de la tele en la pared del fondo
      box(-1.6, -5.0, 0, 1.8, -4.4, .7, [110, 78, 54], 9);
      box(-1.2, -4.9, .7, 1.4, -4.8, 2.2, [24, 26, 32], 10);
      // mesa baja y lámpara de pie
      box(-2.4, -.6, 0, -1.2, .6, .45, [120, 84, 58], 11);
      capsule([3.6, -4.2, 0], [3.6, -4.2, 2.6], .06, .05, () => [60, 58, 56], 'solid');
      plant(3.8, 3.2, 1.2);
      // ventana de la pared izquierda
      box(-5.22, 2.8, 1.1, -5.18, 4.6, 2.6, [40, 56, 96], 12);
      if (o.v === 'tarta') { capsule([-1.8, 0, .45], [-1.8, 0, .8], .4, .4, () => [250, 232, 220], 'rough'); for (const [c, x, y] of [[[230, 70, 80], -3.6, -3.2], [[80, 150, 240], -3.0, -3.8], [[250, 210, 70], 2.4, -3.6]]) balloon(x, y, 2.6, c); }
      if (o.v === 'cajas' || o.v === 'mueble') for (const [x, y, z, w] of [[1.6, 1.6, 0, .9], [2.6, 1.6, 0, .8], [2.0, 1.7, .9, .7], [3.4, -1.0, 0, 1.0]]) box(x, y, z, x + w, y + w * .8, z + w * .9, [196, 154, 104], 70 + x * 9 | 0);
      if (o.v === 'mueble') { for (let k = 0; k < 4; k++) box(-.4 + k * .1, 1.0 + k * .5, .02 + k * .04, 1.8, 1.3 + k * .5, .06 + k * .04, [214, 186, 140], 80 + k); }
      if (o.v === 'vela') box(-2.2, -.2, .45, -1.4, .3, .5, [236, 232, 222], 13);
    },
    people(o, t) {
      if (o.v === 'mueble') return [at(.8, 2.2, -2.2, o.plc, { crouch: 1, armR: 1.2, armL: .2, lean: .3 }), at(-1.0, 3.4, -.9, o.me, { armR: 1.8 + Math.sin(t * 3) * .2 })];
      if (o.v === 'tarta') return [at(-2.6, 1.6, -.9, o.plc, { armR: 2.6, armL: 2.4 }), at(-.4, 1.8, -2.4, o.date, { armR: 1.6 }), at(.6, 2.6, -2.2, o.me, { armR: 2.2 + Math.sin(t * 4) * .3 })];
      if (o.v === 'vela' || o.v === 'cajas') return [at(-4.6, 0, 0, o.plc, { crouch: 1, armR: .8, armL: .8, lean: .45 }), at(-2.4, 1.6, Math.PI - .3, o.me, { armR: .7 })];
      return [at(-2.6, 1.6, -.9, o.plc, { armR: .3, armL: .1 }), at(.6, 2.4, -2.2, o.me, { armR: .4 })];
    },
    lights: t => [{ x: .1, y: -4.2, r: 3.6 + Math.sin(t * 9) * .15, k: .95, col: 1 }, { x: 3.4, y: -3.8, r: 3.2, k: .95 }, { x: -4.6, y: 3.7, r: 2.2, k: .5, col: 1 }, { x: -1.8, y: 0, r: 2.0, k: .8, col: 2 }],
    emissive(t, o) {
      const flick = Math.sin(t * 7) > .7 ? [150, 200, 255] : [120, 180, 240];
      if (o.v === 'tarta') for (let k = 0; k < 3; k++) plot(-2.0 + k * .2, 0, .9 + (Math.sin(t * 9 + k) > 0 ? .06 : 0), rgb(255, 220, 120));
      if (o.v === 'vela') { capsule([-1.8, .05, .5], [-1.8, .05, .8], .07, .07, () => [250, 246, 230], 'solid'); plot(-1.8, .05, .9 + (Math.sin(t * 11) > 0 ? .04 : 0), rgb(255, 210, 110)); }
      if (o.v !== 'vela') box(-1.1, -4.78, .8, 1.3, -4.74, 2.1, flick, 20);
      sphere(3.6, -4.2, 2.75, .26, [255, 226, 160], 'gloss');
      box(-5.18, 2.9, 1.2, -5.15, 4.5, 2.5, [70, 96, 150], 21);
    }
  };

  // ---- Calle de noche: terraza, farola, verbena y un fotógrafo que dispara
  SC.calle = {
    rx: 7.8, ry: 7.2, night: true, shadowK: .3, flashEvery: 3.6,
    surface(x, y, ix, iy, i, rough) {
      if (rough > .87) return grassAt(x, y, ix, iy, i);
      if (y < 2.2) return tileAt(x, y, ix, iy, [[170, 92, 64], [178, 99, 69], [186, 106, 74]], 1.3, [140, 82, 60]);
      if (y < 2.6) return flatAt(x, y, ix, iy, [[178, 174, 164], [188, 184, 174]]);
      if (Math.abs(y - 5.0) < .07 && ((x + 40) % 2) < 1.1) return rgb(226, 220, 196);
      return flatAt(x, y, ix, iy, [[62, 64, 72], [68, 70, 78], [74, 76, 84]], 1.6);
    },
    bake() {
      box(-6.4, -5.4, 0, 5.4, -5.0, 3.2, [222, 206, 176], 1);
      box(-6.8, -5.4, 0, -6.4, 2.2, 3.2, [210, 194, 164], 2);
      box(-3.6, -5.03, 0, -2.4, -4.96, 2.2, [70, 46, 34], 4);
      for (let k = 0, x = -4.0; x < 2.2; x += .55, k++) box(x, -5.0, 2.45, Math.min(x + .55, 2.2), -4.2, 2.6, k % 2 ? [236, 230, 214] : [196, 52, 48], 9 + k);
      capsule([.8, -1.8, 0], [.8, -1.8, 1.0], .38, .38, () => [118, 80, 52], 'rough');
      box(.3, -2.3, 1.0, 1.3, -1.3, 1.07, [96, 64, 42], 8);
      box(.55, -2.05, 1.07, 1.05, -1.55, 1.1, [238, 234, 224], 9);
      bush(1.6, 1.6, 5.6, 2.2, 1.0, 11, true);
      capsule([5.0, 3.0, 0], [5.0, 3.0, 3.3], .08, .07, () => [42, 46, 52], 'solid');
      capsule([5.0, 3.0, 3.3], [4.6, 2.6, 3.4], .06, .06, () => [42, 46, 52], 'solid');
    },
    people(o, t) {
      const pap = at(3.4, 3.4, Math.atan2(-1.8 - 3.4, .8 - 3.4), o.pap, { crouch: (t % 3.6) > 2.6 ? .3 : .9, armR: 1.4 });
      return [at(.1, -1.1, -Math.PI / 4, o.pal, { armR: .3 }), at(1.5, -2.5, 3 * Math.PI / 4, o.date, { armL: .2, armR: .25 }), pap];
    },
    flashAt: o => { const h = headPos(o[2]); return [h[0] + .2, h[1] - .3, h[2]]; },
    lights: t => [{ x: -.6, y: -4.4, r: 3.2, k: .9 }, { x: -3.0, y: -4.6, r: 2.0, k: .8 }, { x: 4.6, y: 2.4, r: 4.0, k: 1.05 }, { x: 1.0, y: -1.6, r: 1.8 + Math.sin(t * 13) * .08, k: .9, col: 2 }],
    emissive(t) {
      box(-1.8, -4.98, 1.0, .8, -4.94, 2.1, [255, 210, 140], 20);
      box(-3.45, -4.95, .05, -2.55, -4.92, 2.1, [255, 196, 120], 21);
      sphere(4.6, 2.6, 3.28, .2, [255, 236, 180], 'gloss');
      const A = [-2.6, -4.9, 2.9], B = [5.0, 3.0, 3.1];
      for (let k = 1; k < 18; k++) { const s = k / 18; sphere(lerp(A[0], B[0], s), lerp(A[1], B[1], s), lerp(A[2], B[2], s) - Math.sin(s * Math.PI) * .8, .07, [[255, 214, 120], [255, 120, 100], [150, 230, 140]][k % 3], 'solid'); }
    }
  };

  // ---- Sala de prensa: photocall con los colores del club, mesa con micros y periodistas con cámaras
  SC.prensa = {
    rx: 7.2, ry: 7.2, shadowK: .4,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[70, 74, 86], [76, 80, 92], [82, 86, 98]], 1.2),
    bake(o) {
      const [c1, c2] = o.kit;
      box(-5.6, -5.4, 0, 5.2, -5.0, 3.4, [60, 64, 76], 1);
      box(-5.6, -5.4, 0, -5.2, 5.2, 3.4, [56, 60, 72], 2);
      // photocall: cuadros con los colores del club
      for (let x = -4.6, k = 0; x < 4.4; x += .9, k++) for (let z = .4, j = 0; z < 3.2; z += .7, j++) box(x, -5.04, z, x + .86, -4.98, z + .66, (k + j) % 3 === 0 ? [236, 236, 228] : (k + j) % 2 ? c1 : c2, 40 + k * 7 + j);
      // mesa larga y micros
      box(-3.4, -3.8, .9, 3.0, -2.8, 1.02, [36, 52, 96], 5);
      box(-3.4, -2.86, 0, 3.0, -2.8, .9, [30, 44, 84], 6);
      for (const x of [-2.0, .0, 2.0]) { capsule([x, -3.0, 1.02], [x + .1, -2.7, 1.5], .03, .03, () => [30, 30, 34], 'solid'); sphere(x + .12, -2.66, 1.55, .07, [40, 40, 44], 'solid'); }
      for (const x of [-2.6, 2.6]) capsule([x, -3.2, 1.02], [x, -3.2, 1.3], .07, .07, () => [200, 230, 255], 'gloss');
      if (o.v === 'botellas') for (const x of [-1.4, -1.1, .6, .9]) capsule([x, -3.3, 1.02], [x, -3.3, 1.42], .08, .06, () => (x < 0 ? [70, 30, 26] : [60, 120, 70]), 'gloss');
      // trípodes con cámara al fondo de la sala
      for (const [x, y] of [[-4.4, 3.6], [4.0, 3.8]]) { capsule([x, y, 0], [x, y, 1.6], .04, .04, () => [40, 40, 44], 'solid'); box(x - .25, y - .2, 1.6, x + .25, y + .2, 1.95, [30, 30, 34], 7); }
    },
    people(o) {
      return [at(-1.0, -3.4, Math.PI / 4, o.me, { armR: .4 }), at(1.0, -3.4, Math.PI / 4, o.pal, { armR: .2 }),
        at(-2.2, 1.6, -2.4, o.rep1, { armR: 1.4 }), at(.4, 2.4, -2.2, o.rep2, { armR: 1.2, armL: 1.2 }), at(2.4, 1.2, -2.0, o.rep3, { armR: 2.6 })];
    }
  };

  // ---- Despacho: mesa grande, sillón, vitrina con trofeos, ventana y el presidente
  SC.despacho = {
    rx: 7.2, ry: 7.2, shadowK: .45,
    surface: (x, y, ix, iy) => planksAt(x, y, ix, iy, [[124, 84, 58], [134, 92, 64], [144, 100, 70]]),
    bake(o) {
      box(-5.6, -5.4, 0, 5.2, -5.0, 3.4, [196, 184, 160], 1);
      box(-5.6, -5.4, 0, -5.2, 5.2, 3.4, [186, 174, 150], 2);
      box(-5.6, -5.05, 2.6, 5.2, -5.0, 2.75, o.kit[0], 3);
      box(-3.0, -1.6, 0, 3.0, 1.2, .02, [120, 40, 44], 4);
      // vitrina de trofeos
      box(-5.2, -4.6, 0, -4.4, -.6, 2.8, [96, 64, 42], 5);
      for (const z of [.9, 1.8]) box(-4.45, -4.5, z - .05, -4.38, -.7, z, [120, 84, 58], 6);
      for (const [y, z] of [[-4.0, .95], [-2.6, .95], [-1.4, .95], [-3.4, 1.85], [-2.0, 1.85]]) { capsule([-4.8, y, z], [-4.8, y, z + .35], .1, .16, () => [226, 186, 70], 'gloss'); }
      // mesa y sillón
      box(-1.6, -3.4, .9, 2.2, -2.0, 1.0, [104, 66, 42], 7);
      box(-1.5, -2.1, 0, 2.1, -2.0, .9, [90, 58, 38], 8);
      box(-.3, -4.4, 0, .9, -3.6, .6, [40, 30, 28], 9); box(-.3, -4.5, .6, .9, -4.3, 1.8, [40, 30, 28], 10);
      box(.6, -3.0, 1.0, 1.1, -2.6, 1.05, [236, 232, 220], 11);
      plant(4.2, -4.2, 1.1);
      box(3.2, -5.02, 1.0, 4.8, -4.98, 2.4, [150, 200, 230], 12);
    },
    people(o) { return [at(.3, -3.7, Math.PI / 4 + .3, o.boss, { armR: .9, armL: .2 }), at(.8, -.4, -2.2, o.me, { armR: .3 }), at(-1.2, .2, -1.8, o.pal, { armR: .1 })]; }
  };

  // ---- Campo: césped segado, portería, conos y balón (afición detrás de la valla; de noche con chispas para lo mágico)
  SC.campo = {
    rx: 8.2, ry: 7.4, shadowK: 1,
    surface(x, y, ix, iy, i, rough) {
      if (BV === 'nieve') return rgb(...(hash(ix, iy) > .85 ? [214, 222, 236] : noise(x, y) > .55 ? [236, 240, 246] : [246, 248, 252]));
      if (BV === 'tierra' || BV === 'plaza') { if (BV === 'plaza') return tileAt(x, y, ix, iy, [[168, 160, 150], [178, 170, 160], [188, 180, 170]], .6, [140, 134, 126]); return flatAt(x, y, ix, iy, [[150, 110, 74], [160, 118, 80], [170, 126, 86]], 1.2); }
      if (rough > .9) return grassAt(x, y, ix, iy, i);
      if (BV === 'cesped' && noise(x * .7 + 3, y * .7) > .62) return flatAt(x, y, ix, iy, [[110, 80, 56], [122, 90, 62]], 2);
      if (Math.abs(y - 4.6) < .07 && x > -6 && x < 6) return rgb(236, 238, 230);
      if (Math.abs(x - 3.2) < .06 && y < 4.6) return rgb(236, 238, 230);
      const band = Math.floor((x + 20) / 1.6) % 2, v = noise(x * 1.2, y * 1.2) * .5 + (hash(ix, iy) - .5) * .25;
      return rgb(...(band ? [[74, 132, 64], [80, 140, 68]] : [[66, 120, 58], [72, 128, 62]])[v > .3 ? 1 : 0]);
    },
    bake(o) {
      // portería
      const w = [236, 238, 232];
      capsule([-5.0, -2.2, 0], [-5.0, -2.2, 2.0], .07, .07, () => w, 'solid');
      capsule([-5.0, 2.2, 0], [-5.0, 2.2, 2.0], .07, .07, () => w, 'solid');
      capsule([-5.0, -2.2, 2.0], [-5.0, 2.2, 2.0], .07, .07, () => w, 'solid');
      for (let y = -2.1; y < 2.2; y += .3) for (let z = .2; z < 2; z += .3) plot(-5.6 + z * .12, y, z, rgb(220, 224, 218));
      for (let y = -2.2; y <= 2.2; y += .3) capsule([-5.0, y, 2.0], [-5.8, y, 0], .015, .015, () => [210, 214, 208], 'solid');
      for (const [x, y] of [[0, -3], [1, -1.8], [2, -3], [.5, 2.4], [1.6, 3.2]]) capsule([x, y, 0], [x, y, .32], .14, .03, () => [240, 120, 40], 'solid');
      // valla y banquillo
      for (let x = -6.2; x < 6.4; x += .8) capsule([x, 5.4, 0], [x, 5.4, .9], .04, .04, () => [200, 204, 210], 'solid');
      box(-6.2, 5.38, .8, 6.4, 5.42, .88, o.kit[0], 30);
      if (o.v === 'evasion') { for (let y = -6; y < 4; y += .5) capsule([-6.0, y, 0], [-6.0, y, 3.2], .03, .03, () => [150, 156, 160], 'solid'); for (const z of [1, 2, 3.1]) capsule([-6.0, -6, z], [-6.0, 4, z], .02, .02, () => [170, 176, 180], 'solid'); box(4.4, -5.4, 0, 5.4, -4.4, 3.6, [120, 110, 100], 31); box(4.2, -5.6, 3.6, 5.6, -4.2, 3.8, [90, 80, 74], 32); }
      if (o.v === 'huelga') { capsule([-1.0, -.8, .6], [-1.0, -.8, 1.6], .03, .03, () => [120, 84, 58], 'solid'); capsule([1.6, 1.8, .6], [1.6, 1.8, 1.6], .03, .03, () => [120, 84, 58], 'solid'); for (let s2 = 0; s2 <= 1; s2 += .03) for (let z = 1.0; z < 1.6; z += .04) plot(-1.0 + 2.6 * s2, -.8 + 2.6 * s2, z, (s2 * 20 | 0) % 4 === 0 && z > 1.2 && z < 1.4 ? rgb(30, 30, 30) : rgb(246, 244, 236)); }
      if (o.v === 'plaza') { capsule([4.0, -3.6, 0], [4.0, -3.6, 3.0], .07, .06, () => [40, 44, 50], 'solid'); sphere(4.0, -3.6, 3.1, .22, [250, 240, 200], 'gloss'); bush(-6.0, 2.6, -4.6, 4.6, 1.0, 13, true); }
    },
    people(o, t) {
      const L = [at(-2.2, .4, Math.PI, o.pal, { stance: .35 + Math.sin(t * 3) * .1, armR: -.3, armL: .5 }), at(1.8, 4.0, -2.4, o.me, { armR: .8 + Math.sin(t * 2) * .1 })];
      if (o.mode === 'fans') for (let k = 0; k < 6; k++) L.push(at(-5 + k * 2, 6.2, -Math.PI / 2 - .3, o.fans[k % o.fans.length], { armR: Math.sin(t * 6 + k) > 0 ? 2.8 : 1.8, armL: Math.sin(t * 6 + k + 1) > 0 ? 2.8 : 1.6 }));
      if (o.mode === 'match') for (let k = 0; k < 3; k++) L.push(at(-.5 + k * 1.4, -2.4 + (k % 2) * 1.6, Math.PI - .3, o.mates[k], { stance: .3, armR: .2 }));
      if (o.v === 'ninas') for (let k = 0; k < 4; k++) L.push(at(-.6 + k * .9, -1.2 + (k % 2) * .8, Math.PI + .5, o.kids[k], { scale: .62, armR: Math.sin(t * 6 + k) > 0 ? 2.6 : 1.4, armL: .4 }));
      if (o.v === 'huelga') { L.length = 0; L.push(at(-1.0, -.8, Math.PI / 4, o.pal, { crouch: 1, z: -.35, armR: 1.7, armL: .6 }), at(1.6, 1.8, Math.PI / 4, o.pal2, { crouch: 1, z: -.35, armL: 1.7, armR: .6 }), at(.4, .2, Math.PI / 4, o.mates[0], { crouch: 1, z: -.35, armR: .4 }), at(3.4, 3.8, -2.4, o.me, { armR: 1.6 })); }
      if (o.v === 'invasor') { const x = -5 + (t * 2.2) % 10; L.push(at(x, 1.6, 0, o.date, { stance: .5 + Math.sin(t * 12) * .25, armR: 2.6, armL: 2.6 }), at(x - 2.2, 2.0, 0, o.cop, { stance: .5 + Math.sin(t * 12 + 1) * .25, armR: 1.4, armL: 1.0 })); }
      if (o.v === 'movil') L.push(at(.4, 1.8, Math.PI + .6, o.streamer, { armR: 1.5, armL: .4 }));
      return L;
    },
    hold(o, hands, people) { if (o.v === 'movil') { const h = hands[hands.length - 1]; box(h[0] - .06, h[1] - .06, h[2], h[0] + .06, h[1] + .06, h[2] + .22, [30, 30, 34], 0); for (let a = 0; a < 6.3; a += .3) plot(h[0] + .2 + Math.cos(a) * .25 * .7, h[1] + .2 - Math.cos(a) * .25 * .7, h[2] + .35 + Math.sin(a) * .25, rgb(255, 250, 230)); } },
    dyn(o, t) {
      if (o.v === 'perro') { const a = t * 1.6, x = -1 + Math.cos(a) * 2.2, y = 1 + Math.sin(a) * 1.6, d = a + Math.PI / 2, fx = Math.cos(d), fy = Math.sin(d), hop = Math.abs(Math.sin(t * 12)) * .12;
        capsule([x - fx * .35, y - fy * .35, .5 + hop], [x + fx * .35, y + fy * .35, .5 + hop], .2, .2, () => [170, 120, 70], 'solid'); sphere(x + fx * .6, y + fy * .6, .75 + hop, .17, [170, 120, 70], 'solid');
        for (const s of [-.25, .25]) capsule([x + fx * s, y + fy * s, .4 + hop], [x + fx * s, y + fy * s, .05], .05, .05, () => [150, 104, 60], 'solid'); castShadow(x, y, 0, .35, 2, 0); }
      if (o.v === 'fantasmas') for (let k = 0; k < 3; k++) { const x = -3 + k * 2.6 + Math.sin(t + k) * .4, y = -1 + Math.cos(t * .8 + k) * .8, z = 1.4 + Math.sin(t * 2 + k) * .2; capsule([x, y, z + .6], [x, y, z - .3], .32, .42, () => [226, 230, 250], 'solid'); }
    },
    ball: (o, t) => [-3.0 + Math.sin(t * 3) * .15, .5, .26 + Math.abs(Math.sin(t * 6)) * .35],
    lights: t => [{ x: -2.2, y: .4, r: 3.4, k: 1.0, col: 4 }, { x: 1.8, y: 4.0, r: 2.2, k: .7, col: 4 }],
    emissive: () => {}
  };

  // ================================================================= Piezas para las escenas por evento
  const WHITE = [240, 240, 234], STEEL = [150, 158, 166], DARK = [40, 40, 46];
  /** Dos paredes al fondo (la del fondo y la de la izquierda), con zócalo si se pide. */
  function room(c1, c2, h, skirt) {
    box(-5.6, -5.4, 0, 5.2, -5.0, h, c1, 1); box(-5.6, -5.4, 0, -5.2, 5.2, h, c2, 2);
    if (skirt) { box(-5.2, -5.05, 0, 5.2, -5.0, .3, skirt, 3); box(-5.22, -5.0, 0, -5.17, 5.2, .3, skirt, 4); }
  }
  const winBack = (x0, x1, z0, z1, glass, frame) => { box(x0 - .1, -5.03, z0 - .1, x1 + .1, -4.99, z1 + .1, frame || [236, 232, 222], 50); box(x0, -4.99, z0, x1, -4.97, z1, glass, 51); };
  const winLeft = (y0, y1, z0, z1, glass, frame) => { box(-5.23, y0 - .1, z0 - .1, -5.19, y1 + .1, z1 + .1, frame || [236, 232, 222], 52); box(-5.19, y0, z0, -5.17, y1, z1, glass, 53); };
  function legs4(x0, y0, x1, y1, h, c, t = .1) { for (const [x, y] of [[x0, y0], [x1 - t, y0], [x0, y1 - t], [x1 - t, y1 - t]]) box(x, y, 0, x + t, y + t, h, c, 7); }
  function table(x0, y0, x1, y1, h, top, leg) { box(x0, y0, h - .1, x1, y1, h, top, 5); legs4(x0 + .1, y0 + .1, x1 - .1, y1 - .1, h - .1, leg || top.map(v => v * .7)); propShadow(x0, y0, x1, y1, h, .35); }
  /** Silla: respaldo en el lado −x ('x', se sienta mirando a +x) o −y ('y'). */
  function chair(x, y, c, back) {
    box(x - .3, y - .3, .62, x + .3, y + .3, .72, c, 8); legs4(x - .28, y - .28, x + .28, y + .28, .62, c.map(v => v * .6), .07);
    if (back === 'x') box(x - .34, y - .3, .72, x - .26, y + .3, 1.45, c, 9); else if (back === 'y') box(x - .3, y - .34, .72, x + .3, y - .26, 1.45, c, 9);
  }
  /** Cama con la cabecera contra la pared izquierda (x0). */
  function bed(x0, y0, x1, y1, frame, blanket) {
    box(x0, y0, 0, x1, y1, .42, frame, 11); box(x0 - .12, y0, 0, x0, y1, 1.15, frame, 12);
    box(x0 + .02, y0 + .04, .42, x1 - .02, y1 - .04, .6, WHITE, 13);
    box(x0 + .1, y0 + .25, .6, x0 + .7, y1 - .25, .78, [250, 250, 246], 14);
    if (blanket) box(x0 + .9, y0 + .02, .6, x1, y1 - .02, .72, blanket, 15);
    propShadow(x0, y0, x1, y1, .6, .35);
  }
  /** Alguien tumbado en la cama: solo asoma la cabeza sobre la almohada y el bulto bajo la manta. */
  function lying(x, y, p) { sphere(x, y, .98, .26, p.skin, 'solid'); sphere(x - .08, y, 1.06, .22, p.hair, 'solid'); capsule([x + .9, y, .78], [x + 2.2, y, .76], .3, .26, () => p.shirt, 'rough'); }
  const balloon = (x, y, z, c) => { capsule([x, y, z - 1.6], [x, y, z - .3], .015, .015, () => [230, 230, 230], 'solid'); sphere(x, y, z, .32, c, 'gloss'); };
  function screenOn(x0, y0, z0, x1, y1, z1, c) { box(x0, y0, z0, x1, y1, z1, c, 60); }
  function plantTall(x, y) { box(x - .3, y - .3, 0, x + .3, y + .3, .6, [170, 110, 70], 3); for (let k = 0; k < 14; k++) sphere(x + (hash(k, 1) - .5) * .7, y + (hash(k, 2) - .5) * .7, .9 + hash(k, 3) * 1.3, .26, hash(k, 4) > .5 ? [62, 110, 64] : [86, 134, 72], 'rough'); }
  function palm(x, y, h, seed) {
    const top = [x + .5, y + .3, h];
    capsule([x, y, 0], top, .2, .14, () => [150, 112, 70], 'rough');
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + seed; for (let s = 0; s < 1; s += .14) sphere(top[0] + Math.cos(a) * s * 1.6, top[1] + Math.sin(a) * s * 1.6, top[2] - s * s * 1.1, .2 - s * .08, s < .5 ? [64, 120, 58] : [92, 150, 66], 'rough'); }
  }
  /** Coche: carrocería, cabina con cristales y ruedas. Mira hacia +x. */
  function car(x, y, c, cab) {
    for (const [dx, dy] of [[-.9, -.72], [.9, -.72], [-.9, .72], [.9, .72]]) sphere(x + dx, y + dy, .3, .3, [26, 26, 30], 'solid');
    box(x - 1.5, y - .75, .25, x + 1.5, y + .75, .85, c, 70);
    box(x - .8, y - .65, .85, x + .7, y + .65, 1.35, cab || [70, 96, 140], 71);
    box(x - .75, y - .6, 1.35, x + .65, y + .6, 1.38, c, 72);
    propShadow(x - 1.5, y - .75, x + 1.5, y + .75, .9, .45);
  }
  const seatRow = (x0, x1, y, z, c) => { for (let x = x0; x <= x1; x += .7) box(x, y, z, x + .55, y + .5, z + .3, c, 80 + x * 3 | 0); };

  // ---- Hospital: habitación con cama, monitor, gotero y ventana (cuna, ecografía, globos o un enfermo)
  SC.hospital = {
    rx: 7.2, ry: 7.2, shadowK: .4,
    surface: (x, y, ix, iy) => tileAt(x, y, ix, iy, [[206, 214, 212], [212, 220, 218], [218, 226, 224]], 1.4, [184, 192, 190]),
    bake(o) {
      room([196, 222, 214], [186, 212, 204], 3.3, [140, 168, 160]);
      winBack(.6, 3.4, 1.2, 2.7, [170, 214, 240]);
      bed(-5.0, -3.4, -2.3, -1.6, STEEL, o.v === 'globos' ? [250, 190, 90] : [150, 190, 220]);
      // monitor y gotero
      capsule([-4.6, -4.4, 0], [-4.6, -4.4, 1.6], .05, .05, () => STEEL, 'solid'); box(-4.95, -4.7, 1.6, -4.25, -4.6, 2.2, DARK, 61);
      screenOn(-4.9, -4.6, 1.65, -4.3, -4.58, 2.15, [40, 70, 56]);
      for (let k = 0; k < 10; k++) plot(-4.85 + k * .055, -4.57, 1.9 + (k === 4 ? .18 : k === 5 ? -.12 : 0), rgb(110, 255, 150));
      capsule([-1.9, -4.2, 0], [-1.9, -4.2, 2.3], .04, .04, () => STEEL, 'solid'); capsule([-1.9, -4.2, 2.1], [-1.9, -4.2, 1.7], .13, .1, () => [210, 230, 240], 'gloss');
      chair(-1.4, -.2, [110, 150, 170], 'x');
      if (o.v === 'cuna') { box(-.8, -4.4, 0, .6, -3.4, .9, [236, 226, 206], 30); for (let x = -.7; x < .6; x += .2) capsule([x, -3.42, .3], [x, -3.42, 1.25], .03, .03, () => [236, 226, 206], 'solid'); box(-.75, -4.35, .75, .55, -3.45, .85, [190, 220, 250], 31); }
      if (o.v === 'eco') { box(-1.3, -4.5, 0, -.3, -3.8, 1.0, [220, 224, 228], 32); box(-1.2, -4.4, 1.0, -.4, -4.3, 1.7, DARK, 33); screenOn(-1.15, -4.29, 1.05, -.45, -4.27, 1.65, [30, 30, 34]); for (let a = 0; a < 6.3; a += .3) plot(-.8 + Math.cos(a) * .18, -4.26, 1.35 + Math.sin(a) * .14, rgb(220, 220, 220)); }
      if (o.v === 'globos') { balloon(-2.0, -1.0, 2.4, [230, 70, 80]); balloon(-2.4, -.6, 2.7, [70, 140, 230]); balloon(-1.7, -.4, 2.2, [250, 210, 70]); plant(3.8, -4.0, 1); }
      if (o.v === 'cama' || o.v === 'globos' || o.v === 'cuna' || o.v === 'enfermo') lying(-4.55, -2.5, o.v === 'globos' ? o.kid : o.v === 'cama' ? o.old : o.v === 'enfermo' ? o.plc : o.date);
      if (o.v === 'eco') lying(-4.55, -2.5, o.plc);
    },
    people(o, t) {
      if (o.v === 'cuna') return [at(.2, -1.6, Math.PI / 4 + .3, o.plc, { armR: 1.1, armL: 1.1, lean: .1 }), at(2.2, .6, -2.4, o.me, { armR: 2.4 + Math.sin(t * 4) * .3 })];
      if (o.v === 'eco') return [at(-.2, -3.0, Math.PI + .5, o.doc, { armR: 1.2 }), at(1.8, .4, -2.4, o.me, { armR: .2 })];
      if (o.v === 'globos') return [at(-1.0, -1.0, -2.6, o.plc, { armR: 1.3 + Math.sin(t * 4) * .3, armL: .3 }), at(1.4, .6, -2.3, o.me, { armR: .3 })];
      if (o.v === 'enfermo') return [at(-1.2, -.6, -2.6, o.doc, { armR: 1.1 }), at(1.6, .8, -2.3, o.me, { armR: .3 })];
      return [at(-1.4, -.2, -2.2, o.plc, { crouch: 1, armR: .9, armL: .5 }), at(1.4, 1.0, -2.4, o.me, { armR: .3 })];
    },
    hold(o, hands) {
      if (o.v !== 'cuna' || !hands[0] || !hands[0].l) return;
      const a = hands[0], b = hands[0].l, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + .12];
      capsule([m[0] - (b[0] - a[0]) * .7, m[1] - (b[1] - a[1]) * .7, m[2]], [m[0] + (b[0] - a[0]) * .7, m[1] + (b[1] - a[1]) * .7, m[2]], .2, .17, () => [180, 214, 246], 'solid');
      sphere(m[0] + (b[0] - a[0]) * .75, m[1] + (b[1] - a[1]) * .75, m[2] + .08, .13, [240, 200, 170], 'solid');
    }
  };

  // ---- Habitación de streaming: dos pantallas, tira de LED, silla gamer, aro de luz y micro (también la consola y el móvil)
  SC.stream = {
    rx: 6.8, ry: 6.8, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[60, 58, 74], [66, 64, 80], [72, 70, 86]], 1.4),
    bake(o) {
      room([58, 56, 86], [52, 50, 78], 3.2);
      table(-4.9, -4.6, -.2, -3.5, 1.1, [34, 34, 40]);
      for (const x of [-4.3, -2.3]) { box(x, -4.45, 1.1, x + 1.7, -4.35, 2.2, [20, 20, 24], 62); box(x + .75, -4.45, 1.1, x + .95, -4.25, 1.3, [20, 20, 24], 63); }
      box(-1.1, -4.2, 1.1, -.6, -3.7, 1.14, [30, 30, 34], 64);
      capsule([-.6, -3.6, 1.1], [-.9, -3.3, 1.9], .03, .03, () => [30, 30, 34], 'solid'); capsule([-.9, -3.3, 1.9], [-1.2, -3.0, 1.7], .1, .1, () => [36, 36, 40], 'solid');
      // silla gamer
      box(-2.9, -2.6, .55, -1.9, -1.6, .75, [170, 40, 60], 65); box(-2.9, -2.65, .75, -1.9, -2.45, 2.0, [170, 40, 60], 66); capsule([-2.4, -2.1, 0], [-2.4, -2.1, .55], .07, .07, () => [30, 30, 34], 'solid');
      // estantería con figuras
      box(-5.2, 1.0, 0, -4.8, 3.6, 2.6, [44, 42, 56], 67); for (let y = 1.2; y < 3.4; y += .45) sphere(-4.95, y, 1.9 + hash(y * 9 | 0, 3) * .2, .16, [[230, 80, 90], [80, 200, 230], [250, 210, 70]][(y * 7 | 0) % 3], 'gloss');
      // aro de luz
      capsule([1.2, -2.6, 0], [1.2, -2.6, 1.8], .04, .04, () => [30, 30, 34], 'solid');
      if (o.v === 'consola') { box(-1.0, 1.4, 0, 1.4, 2.6, .5, [90, 64, 46], 68); box(-.6, 1.9, .5, 1.0, 2.0, 1.6, [16, 16, 18], 69); }
    },
    people(o, t) {
      if (o.v === 'ivai') return [at(-2.4, -2.0, -Math.PI / 2 - .5, o.streamer, { crouch: 1, armR: 1.3, armL: 1.2 }), at(-.4, -1.6, Math.PI * 1.15, o.plc, { armR: 2.4 + Math.sin(t * 5) * .3 })];
      if (o.v === 'hack') return [at(-1.0, -1.6, -2.0, o.plc, { armR: 2.9, armL: 2.9 }), at(2.0, .6, -2.4, o.me, { armR: .5 })];
      if (o.v === 'movil') return [at(-.2, 0, Math.PI / 4, o.plc, { armR: 1.4, lean: .15 })];
      if (o.v === 'consola') return [at(.2, 4.0, -Math.PI / 2, o.plc, { crouch: 1, armR: 1.2, armL: 1.2 })];
      return [at(-2.4, -2.0, -Math.PI / 2 - .5, o.plc, { crouch: 1, armR: 1.3, armL: 1.2 })];
    },
    lights: t => [{ x: -2.6, y: -3.4, r: 4.4, k: 1.15, col: 1 }, { x: 1.2, y: -2.0, r: 3.4, k: 1.0 }, { x: -3.6, y: 2.6, r: 3.0, k: .8, col: 4 }, { x: 1.0, y: 2.6, r: 3.0, k: .7, col: 3 }],
    emissive(t, o) {
      const red = o.v === 'hack' && Math.sin(t * 8) > -.2, scr = red ? [255, 70, 70] : o.v === 'movil' ? [120, 170, 255] : [120, 200, 255];
      if (o.v !== 'consola') for (const x of [-4.2, -2.2]) box(x, -4.34, 1.2, x + 1.5, -4.32, 2.1, x < -3 ? scr : red ? [255, 110, 90] : [255, 120, 220], 90);
      else box(-.5, 1.88, .6, .9, 1.9, 1.5, Math.sin(t * 6) > .5 ? [150, 255, 170] : [110, 220, 255], 90);
      const hue = t * .6;
      for (let x = -5.1; x < 5.1; x += .18) { const k = (x * .25 + hue) % 1; plot(x, -4.98, 3.05, rgb(...(k < .33 ? [255, 70, 200] : k < .66 ? [80, 200, 255] : [140, 90, 255]))); }
      for (let a = 0; a < 6.3; a += .12) sphere(1.2 + Math.cos(a) * .45 * .7, -2.6 - Math.cos(a) * .45 * .7, 2.2 + Math.sin(a) * .45, .05, [255, 250, 236], 'gloss');
      if (o.v === 'movil') { const h = headPos(cur.people[0]); box(h[0] + .2, h[1] + .2, h[2] - .5, h[0] + .32, h[1] + .32, h[2] - .25, [170, 210, 255], 91); }
      box(-4.4, 3.9, 1.6, -4.0, 3.94, 2.4, [255, 90, 190], 92);
    }
  };

  // ---- Boda al aire libre: arco de flores, pasillo blanco, sillas con invitados y pétalos
  SC.boda = {
    rx: 7.6, ry: 7.4, shadowK: .8,
    surface(x, y, ix, iy, i) { if (Math.abs(x - y) < 1.0 && x + y > -6 && x + y < 5.4) return flatAt(x, y, ix, iy, [[238, 234, 226], [244, 240, 232]], 2); return grassAt(x, y, ix, iy, i); },
    bake(o) {
      const A = [-3.4, -3.4];
      for (const s of [-1, 1]) { const bx = A[0] + s * 1.1, by = A[1] - s * 1.1; capsule([bx, by, 0], [bx, by, 2.4], .08, .08, () => [236, 232, 222], 'solid'); }
      for (let a = 0; a <= Math.PI; a += .1) { const s = Math.cos(a), bx = A[0] + s * 1.1, by = A[1] - s * 1.1, z = 2.4 + Math.sin(a) * .9; sphere(bx, by, z, .2, hash(a * 30 | 0, 2) > .6 ? [236, 120, 150] : hash(a * 30 | 0, 3) > .5 ? [250, 248, 240] : [96, 140, 80], 'rough'); }
      for (const [x, y] of [[0, 2.4], [1.2, 1.2], [2.4, 0]]) for (const s of [-1, 1]) { const cx = x + s * 1.7, cy = y + s * 1.7; box(cx - .3, cy - .3, .45, cx + .3, cy + .3, .55, WHITE, 20); box(cx - .3, cy + .2, .55, cx + .3, cy + .3, 1.2, WHITE, 21); }
      bush(-6.0, -1.0, -5.2, 3.0, 1.2, 5, true); bush(-1.0, -6.0, 3.0, -5.2, 1.2, 9, true);
      growTree(4.6, -4.2, .8, 260, 3);
    },
    people(o, t) {
      const L = [at(-3.0, -3.8, Math.PI / 4, o.groom, { armR: .3, armL: .5 }), at(-3.8, -3.0, Math.PI / 4, o.bride, { armR: .5, armL: .3 })];
      const g = [o.rep1, o.rep2, o.me, o.rep3];
      [[0, 2.4, 1], [1.2, 1.2, -1], [2.4, 0, 1], [0, 2.4, -1]].forEach(([x, y, s], k) => L.push(at(x + s * 1.7 + .05, y + s * 1.7 + .05, -3 * Math.PI / 4, g[k], { crouch: 1, z: -.32, armR: k === 2 ? 1.0 + Math.sin(t * 3) * .2 : .4 })));
      return L;
    },
    petals: [236, 140, 170]
  };

  // ---- Velada de boxeo: cuadrilátero con cuerdas, esquinas, focos y público a oscuras
  SC.ring = {
    rx: 7.6, ry: 7.6, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[44, 42, 52], [50, 48, 58]], 1.6),
    bake(o) {
      box(-3.4, -3.4, 0, 3.4, 3.4, .8, [30, 30, 40], 1); box(-3.2, -3.2, .8, 3.2, 3.2, .9, [70, 110, 190], 2);
      const cs = [[-3.1, -3.1, [210, 50, 50]], [3.1, -3.1, [236, 236, 236]], [3.1, 3.1, [50, 90, 210]], [-3.1, 3.1, [236, 236, 236]]];
      for (const [x, y, c] of cs) capsule([x, y, .9], [x, y, 2.5], .1, .1, () => c, 'solid');
      for (const z of [1.4, 1.85, 2.3]) for (let k = 0; k < 4; k++) { const a = cs[k], b = cs[(k + 1) % 4]; capsule([a[0], a[1], z], [b[0], b[1], z], .035, .035, () => k % 2 ? [220, 60, 60] : [240, 240, 240], 'solid'); }
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = 5.4 + hash(k, 1) * .6; sphere(Math.cos(a) * r, Math.sin(a) * r, 1.4, .3, [60 + hash(k, 2) * 60, 50, 70], 'solid'); }
    },
    people(o, t) {
      const ph = Math.sin(t * 5);
      return [at(-1.0, -.6, Math.PI / 4 - .4, o.boxer, { z: .9, stance: .4, armR: 1.4 + ph * .4, armL: 1.2 - ph * .3 }), at(1.0, .8, Math.PI + Math.PI / 4 - .4, o.boxer2, { z: .9, stance: .4, armR: 1.3 - ph * .3, armL: 1.4 + ph * .3 }),
        at(3.0, -4.4, 2.3, o.me, { armR: 2.5 + ph * .2 })];
    },
    hold(o, hands, people) { hands.forEach((h, k) => { if (k > 1 || !h) return; const c = k ? [50, 90, 210] : [210, 50, 50]; sphere(h[0], h[1], h[2], .16, c, 'solid'); if (h.l) sphere(h.l[0], h.l[1], h.l[2], .16, c, 'solid'); }); },
    lights: t => [{ x: 0, y: 0, r: 4.6, k: 1.1 }, { x: -3.0, y: -3.0, r: 1.8, k: .7, col: 2 }, { x: 3.0, y: 3.0, r: 1.8, k: .7, col: 3 }],
    emissive(t) { for (const [x, y] of [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]]) sphere(x, y, 2.55, .12, [255, 244, 210], 'gloss'); }
  };

  // ---- La grada: gradas escalonadas con asientos del club, afición y pancarta, y el campo delante
  SC.grada = {
    rx: 7.6, ry: 7.4, shadowK: .5,
    surface(x, y, ix, iy, i, rough) { if (x + y > 2.6 || rough > .9) return grassAt(x, y, ix, iy, i); return flatAt(x, y, ix, iy, [[150, 150, 156], [160, 160, 166]], 1.4); },
    bake(o) {
      const k0 = o.kit[0], k1 = o.kit[1];
      for (let s = 0; s < 4; s++) {
        const d = s * 1.1, z = s * .55;
        box(-5.6 + 0, -5.6, 0, 5.6 - d, -2.0 - d + 2.4, z + .55, [176, 176, 182], 10 + s);
        for (let x = -5.2; x < 5.2 - d; x += .7) box(x, -2.1 - d + 2.1, z + .55, x + .5, -1.7 - d + 2.1, z + .8, (x * 1.4 | 0) % 2 ? k0 : k1, 20 + s);
      }
      box(-5.6, 1.15, 0, 5.6, 1.25, .9, [200, 204, 210], 30);
      if (o.v === 'pancarta') { box(-3.6, 1.26, .1, 2.0, 1.3, .9, [240, 236, 226], 31); for (let x = -3.3; x < 1.8; x += .22) if (hash(x * 9 | 0, 4) > .35) box(x, 1.3, .35, x + .14, 1.32, .65, [180, 30, 30], 32); }
      else box(-3.6, 1.26, .1, 2.0, 1.3, .9, k0, 31);
      if (o.v === 'ultras') for (const x of [-3.0, .4]) capsule([x, -.3, 1.4], [x, -.3, 2.0], .05, .05, () => [60, 60, 60], 'solid');
    },
    people(o, t) {
      const L = [];
      for (let s = 0; s < 3; s++) for (let k = 0; k < 5; k++) {
        const x = -4.6 + k * 1.8 + s * .5, y = 1.1 - s * 1.1 - 1.2, up = o.v === 'pancarta' ? Math.sin(t * 7 + k) > 0 : Math.sin(t * 5 + k + s) > 0;
        L.push(at(x, y + .2, Math.PI / 4, o.fans[(k + s) % o.fans.length], { z: s * .55 + .55, armR: up ? 2.8 : 1.8, armL: up ? 2.6 : 1.4 }));
      }
      if (o.v === 'abuela') L.push(at(.9, .3, Math.PI / 4, o.old, { z: .55, scale: .85, armR: 2.6 + Math.sin(t * 4) * .3 }));
      L.push(at(2.6, 3.6, -3 * Math.PI / 4, o.pal, { armR: 2.6 + Math.sin(t * 4) * .3, armL: .3 }));
      return L;
    },
    dyn(o, t) {
      if (o.v !== 'ultras') return;
      for (const x of [-3.0, .4]) { sphere(x, -.3, 2.05, .14, (t * 9 | 0) % 2 ? [255, 90, 40] : [255, 170, 60], 'gloss'); for (let k = 0; k < 5; k++) { const ph = (t * .4 + k / 5) % 1; sphere(x + ph * 1.2, -.3 - ph * .6, 2.2 + ph * 2.0, .2 + ph * .45, [200 - ph * 30, 60 + ph * 120, 60 + ph * 120], 'rough'); } }
    }
  };

  // ---- Discoteca: pista de baldosas de colores, cabina del DJ, bola de espejos y barra
  SC.disco = {
    rx: 7.0, ry: 7.0, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[34, 30, 44], [40, 36, 50]], 1.4),
    bake(o) {
      room([40, 34, 60], [36, 30, 54], 3.4);
      box(-4.9, -4.8, 0, -1.6, -3.9, 1.2, [24, 22, 30], 40); box(-4.6, -4.6, 1.2, -3.6, -4.0, 1.3, [50, 50, 56], 41); box(-3.2, -4.6, 1.2, -2.2, -4.0, 1.3, [50, 50, 56], 42);
      box(-5.1, -1.0, 0, -4.2, 4.0, 1.2, [70, 40, 50], 43); for (let y = -.8; y < 3.8; y += .3) capsule([-5.0, y, 1.6], [-5.0, y, 2.1], .06, .05, () => [[80, 160, 90], [170, 120, 60], [200, 200, 220]][((y + 1) * 5 | 0) % 3], 'gloss');
      box(-5.2, -1.0, 1.4, -4.9, 4.0, 1.45, [90, 60, 50], 44);
      if (o.v === 'tarta') { table(2.6, -3.4, 4.0, -2.4, 1.0, [236, 236, 232]); capsule([3.3, -2.9, 1.0], [3.3, -2.9, 1.35], .38, .38, () => [250, 230, 220], 'rough'); for (const c of [[230, 70, 80], [80, 150, 240], [250, 210, 70]]) balloon(2.0 + hash(c[0], 1) * 2.4, -4.2 + hash(c[1], 2), 2.8, c); }
    },
    people(o, t) {
      const b = k => (Math.floor(t * 4 + k) % 2 ? 2.8 : 1.6);
      return [at(.0, .2, Math.PI / 4, o.plc, { armR: b(0), armL: b(1), stance: .3 }), at(1.6, -1.4, 2.4, o.date, { armR: b(1), armL: b(0) }), at(-1.6, 1.6, -.6, o.rep2, { armR: b(2), armL: 2.2 }),
        at(-3.4, -4.3, Math.PI / 4, o.dj, { armR: 1.2 + Math.sin(t * 8) * .2, armL: 1.3 }), at(2.4, 2.6, -2.4, o.rep3, { armR: 1.5 })];
    },
    lights: t => [{ x: 0, y: 0, r: 4.4, k: 1.1, col: Math.floor(t * 2) % 2 ? 4 : 3 }, { x: -3.4, y: -4.0, r: 3.0, k: 1.0, col: 1 }, { x: -4.6, y: 1.6, r: 3.0, k: .8, col: 2 }, { x: 2.8, y: -2.8, r: 2.6, k: .7, col: 2 }],
    emissive(t, o) {
      const C = [[255, 70, 180], [80, 200, 255], [255, 220, 80], [140, 90, 255]];
      for (let x = -2.4; x < 2.4; x += .8) for (let y = -2.4; y < 2.4; y += .8) { const k = (Math.floor(x + 3) + Math.floor(y + 3) + Math.floor(t * 3)) % 4; if ((Math.floor(x + 3) + Math.floor(y + 3)) % 2) box(x + .04, y + .04, 0, x + .76, y + .76, .02, C[k], 93); }
      sphere(0, 0, 3.4, .4, [220, 224, 236], 'gloss');
      for (let k = 0; k < 4; k++) plot(-4.6 + k * .3, -3.95, 1.25, rgb(...C[(k + Math.floor(t * 6)) % 4]));
      if (o.v === 'video') { const p = cur.people[4], h = headPos(p); box(h[0] - .45, h[1] - .45, h[2] - .1, h[0] - .32, h[1] - .32, h[2] + .15, [200, 230, 255], 94); }
      if (o.v === 'tarta') for (let k = 0; k < 3; k++) plot(3.15 + k * .15, -2.9, 1.45 + (Math.sin(t * 9 + k) > 0 ? .05 : 0), rgb(255, 220, 120));
    },
    sparkle: [255, 255, 255]
  };

  // ---- Carretera: asfalto con líneas, acera, coche; de noche con el radar que dispara, de día la autoescuela o el autobús
  SC.carretera = {
    rx: 7.8, ry: 7.2, shadowK: .6,
    surface(x, y, ix, iy, i, rough) {
      if (rough > .88) return grassAt(x, y, ix, iy, i);
      if (y < -2.6) return tileAt(x, y, ix, iy, [[196, 192, 182], [204, 200, 190]], 1.2, [170, 166, 158]);
      if (Math.abs(y - 1.0) < .07 && ((x + 40) % 2) < 1.1) return rgb(236, 232, 210);
      return flatAt(x, y, ix, iy, [[70, 72, 80], [76, 78, 86], [82, 84, 92]], 1.6);
    },
    bake(o) {
      box(-6.4, -5.6, 0, 5.4, -5.2, 2.8, [210, 196, 172], 1);
      for (const x of [-4.0, -1.0, 2.0]) winBack2(x);
      if (o.v === 'radar') { capsule([3.6, -3.4, 0], [3.6, -3.4, 2.2], .07, .07, () => [90, 94, 100], 'solid'); box(3.3, -3.6, 2.2, 3.9, -3.2, 2.8, [60, 62, 70], 75); }
      if (o.v === 'autoescuela') for (const [x, y] of [[-3.4, 2.4], [-1.4, 2.4], [.6, 2.4], [2.6, 2.4]]) capsule([x, y, 0], [x, y, .5], .18, .04, () => [240, 120, 40], 'solid');
      if (o.v === 'bus') { box(-5.0, -.6, .3, 1.6, 1.5, 2.6, o.kit[0], 76); for (let x = -4.7; x < 1.0; x += .9) box(x, 1.5, 1.5, x + .7, 1.54, 2.25, [60, 84, 120], 77); box(1.6, -.4, 1.3, 1.64, 1.3, 2.3, [60, 84, 120], 81); box(-5.0, -.6, 2.6, 1.6, 1.5, 2.7, o.kit[1], 78); for (const x of [-4.2, .8]) for (const y of [-.6, 1.5]) sphere(x, y, .35, .35, [26, 26, 30], 'solid'); propShadow(-5.0, -.6, 1.6, 1.5, 2.6, .4); }
      else car(-.4, .1, o.v === 'autoescuela' ? [236, 236, 236] : [200, 40, 50]);
      if (o.v === 'autoescuela') { box(-.6, -.2, 1.38, -.1, .4, 1.8, [40, 90, 200], 79); box(-.45, -.21, 1.45, -.25, -.19, 1.7, WHITE, 80); }
    },
    people(o, t) {
      if (o.v === 'bus') return [at(3.2 + Math.sin(t * 6) * .1, 1.0, Math.PI, o.plc, { stance: .5 + Math.sin(t * 9) * .2, armR: 1.2 + Math.sin(t * 9) * .6, armL: 1.0 - Math.sin(t * 9) * .6 })];
      if (o.v === 'autoescuela') return [at(1.6, 2.0, -2.6, o.plc, { armR: .2, armL: .3 }), at(2.6, 1.0, -2.8, o.inst, { armR: 1.4 })];
      if (o.v === 'radar') return [at(2.2, 2.4, -2.4, o.cop, { armR: 2.2 }), at(1.2, 1.6, -.6, o.plc, { armR: .3 })];
      return [at(1.6, 1.8, -2.4, o.plc, { armR: .3 }), at(2.8, 2.6, -2.6, o.me, { armR: .9 })];
    },
    nightFor: o => o.v === 'radar',
    lights: t => [{ x: -.4, y: .1, r: 2.6, k: .8 }, { x: 3.6, y: -3.0, r: 2.0, k: .8, col: 1 }, { x: 2.0, y: 2.2, r: 2.4, k: .8, col: (t * 4 | 0) % 2 ? 3 : 4 }],
    emissive(t, o) { for (const s of [-.5, .5]) sphere(1.1, .1 + s, .6, .12, [255, 250, 220], 'gloss'); if (o.v === 'radar') sphere(3.6, -3.18, 2.5, .12, (t * 3 | 0) % 2 ? [255, 60, 60] : [80, 80, 90], 'gloss'); },
    flashEvery: o => (o.v === 'radar' ? 3.2 : 0),
    flashAt: () => [3.6, -3.2, 2.5]
  };
  function winBack2(x) { box(x, -5.22, .9, x + 1.6, -5.18, 2.2, [120, 160, 200], 55); box(x - .1, -5.2, .8, x + 1.7, -5.0, .9, [236, 232, 222], 56); }

  // ---- Restaurante: mesas con mantel, barra con pase de cocina y lámparas (también la peña con bufandas)
  SC.restaurante = {
    rx: 7.2, ry: 7.2, shadowK: .4,
    surface: (x, y, ix, iy) => (((Math.floor(x / .9) + Math.floor(y / .9)) % 2) ? rgb(206, 196, 180) : rgb(150, 70, 60)),
    bake(o) {
      room([224, 206, 176], [214, 196, 166], 3.2, [120, 84, 58]);
      box(-5.2, -4.8, 0, -.6, -3.8, 1.2, o.v === 'peña' ? [120, 80, 50] : [176, 182, 188], 40); box(-5.2, -4.85, 1.2, -.6, -3.75, 1.3, o.v === 'peña' ? [90, 60, 40] : [210, 214, 218], 41);
      if (o.v === 'peña') { for (let x = -4.6; x < 4.2; x += 1.3) { box(x, -4.98, 1.9, x + 1.0, -4.94, 2.3, o.kit[0], 42); box(x + .3, -4.98, 1.9, x + .7, -4.94, 2.3, o.kit[1], 43); } for (let y = -.6; y < 4; y += 1.4) box(-5.17, y, 1.6, -5.13, y + 1.0, 2.6, [236, 232, 222], 44); }
      else { box(-4.6, -4.99, 1.5, -1.0, -4.95, 2.6, [60, 60, 64], 45); winLeft(-.4, 2.6, 1.0, 2.4, [180, 214, 236]); }
      const cloth = o.v === 'peña' ? [236, 236, 230] : [236, 236, 230];
      for (const [x, y] of [[.6, -1.6], [2.6, .6], [.2, 2.4]]) { table(x - .7, y - .7, x + .7, y + .7, 1.05, cloth, [90, 64, 46]); sphere(x, y, 1.15, .1, [200, 60, 60], 'gloss'); chair(x - 1.1, y, [110, 76, 52], 'x'); chair(x + 1.1, y, [110, 76, 52]); }
      plant(4.0, -4.0, 1.1);
    },
    people(o, t) {
      if (o.v === 'cocina') return [at(-2.6, -3.2, Math.PI / 4, o.chef, { armR: 1.2 + Math.sin(t * 4) * .3, armL: .6 }), at(-1.0, -1.6, -2.4, o.me, { armR: .9 })];
      if (o.v === 'peña') return [at(-2.0, -3.2, Math.PI / 4, o.fans[0], { armR: 2.6 }), at(-.6, -3.1, Math.PI / 4 + .3, o.fans[1], { armR: 1.6 }), at(1.4, .4, -2.2, o.pal, { armR: 2.4 + Math.sin(t * 4) * .3 })];
      return [at(-2.6, -3.2, Math.PI / 4, o.chef, { armR: 1.0 }), at(-.4, -.6, Math.PI / 4, o.plc, { armR: 2.2 + Math.sin(t * 3) * .2, armL: .4 }), at(2.6, 1.8, -2.4, o.me, { crouch: 1, armR: .9 })];
    },
    hold(o, hands) { const h = hands[0]; if (h && o.v !== 'peña') { capsule([h[0], h[1], h[2] + .05], [h[0], h[1], h[2] + .2], .02, .02, () => STEEL, 'solid'); } }
  };

  // ---- Estudio de grabación: paneles de espuma, micro con antipop, mesa de mezclas y altavoces
  SC.estudio = {
    rx: 6.8, ry: 6.8, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => planksAt(x, y, ix, iy, [[96, 72, 56], [104, 78, 60], [112, 84, 64]]),
    bake(o) {
      room([60, 62, 72], [54, 56, 66], 3.2);
      for (let x = -5.0; x < 5.0; x += .6) for (let z = .5; z < 3.0; z += .6) box(x, -5.0, z, x + .5, -4.9, z + .5, ((x + z) * 2 | 0) % 2 ? [74, 76, 88] : [64, 66, 78], 46);
      for (let y = -4.6; y < 4.6; y += .6) for (let z = .5; z < 3.0; z += .6) box(-5.2, y, z, -5.1, y + .5, z + .5, ((y + z) * 2 | 0) % 2 ? [84, 70, 96] : [74, 60, 86], 47);
      table(1.4, -4.6, 4.6, -3.4, 1.0, [40, 40, 46]); box(1.6, -4.5, 1.0, 4.4, -3.6, 1.1, [56, 56, 62], 48);
      for (const x of [1.0, 4.8]) { box(x - .3, -4.7, 0, x + .3, -4.2, 1.6, [30, 30, 34], 49); sphere(x, -4.18, 1.1, .2, [80, 80, 86], 'solid'); }
      capsule([-1.8, -1.6, 0], [-1.8, -1.6, 1.9], .04, .04, () => [40, 40, 44], 'solid'); sphere(-1.8, -1.45, 2.0, .12, [60, 60, 66], 'gloss');
      for (let a = 0; a < 6.3; a += .25) plot(-1.8 + Math.cos(a) * .18, -1.25, 2.0 + Math.sin(a) * .18, rgb(30, 30, 34));
    },
    people(o, t) { return [at(-1.8, -.8, -Math.PI / 2, o.plc, { armR: 2.0 + Math.sin(t * 4) * .3, armL: .9, lean: .1 }), at(3.0, -2.6, -Math.PI / 2 - .2, o.prod, { crouch: 1, armR: 1.3, armL: 1.3 })]; },
    lights: t => [{ x: -1.8, y: -1.2, r: 3.6, k: 1.15, col: 2 }, { x: 3.0, y: -3.4, r: 3.4, k: 1.0, col: 3 }, { x: -3.6, y: -3.6, r: 3.6, k: .8, col: 4 }, { x: 1.0, y: 2.0, r: 3.2, k: .6 }],
    emissive(t) { for (let x = 1.7; x < 4.3; x += .14) plot(x, -3.62, 1.14 + (Math.sin(t * 9 + x * 5) > .3 ? .08 : 0), rgb(...(x > 3.6 ? [255, 90, 80] : [110, 255, 150]))); box(-2.4, -4.88, 2.4, -.4, -4.86, 2.8, (t * 2 | 0) % 2 ? [255, 60, 60] : [120, 30, 30], 95); }
  };

  // ---- Estudio de casa: mesa con libros y flexo, pizarra, estantería y bola del mundo
  SC.aula = {
    rx: 7.0, ry: 7.0, shadowK: .45,
    surface: (x, y, ix, iy) => planksAt(x, y, ix, iy, [[176, 136, 96], [184, 142, 100], [192, 148, 104]]),
    bake(o) {
      room([226, 218, 196], [216, 208, 186], 3.2, [150, 110, 76]);
      box(-3.6, -5.0, 1.0, 1.6, -4.92, 2.8, [52, 82, 64], 41); box(-3.7, -4.98, .95, 1.7, -4.9, 1.0, [150, 110, 76], 42);
      for (let k = 0; k < 18; k++) plot(-3.2 + hash(k, 1) * 4.4, -4.9, 1.3 + hash(k, 2) * 1.2, rgb(236, 236, 226));
      for (let x = -3.0; x < 1.0; x += .08) plot(x, -4.9, 2.4 + Math.sin(x * 3) * .1, rgb(236, 236, 226));
      box(-5.2, .4, 0, -4.6, 4.2, 2.8, [130, 92, 62], 43);
      for (let z = .3; z < 2.7; z += .6) for (let y = .5; y < 4.1; y += .16) box(-4.9, y, z, -4.62, y + .12, z + .4 + hash(y * 30 | 0, z * 9 | 0) * .1, [[180, 60, 60], [60, 100, 170], [220, 180, 80], [80, 140, 90]][(y * 13 | 0) % 4], 44);
      table(-2.6, -2.4, .6, -1.2, 1.1, [150, 104, 70]);
      for (let k = 0; k < 4; k++) box(-2.2 + k * .05, -2.1, 1.1 + k * .12, -1.4 + k * .05, -1.6, 1.22 + k * .12, [[200, 60, 60], [60, 110, 180], [230, 200, 90], [240, 240, 236]][k], 45);
      capsule([.2, -2.2, 1.1], [.0, -2.0, 1.8], .03, .03, () => [40, 40, 44], 'solid'); sphere(-.1, -1.9, 1.8, .14, [40, 40, 44], 'solid');
      chair(-1.0, -.4, [120, 84, 58], 'y');
      capsule([3.6, -3.8, 0], [3.6, -3.8, 1.0], .05, .05, () => [120, 84, 58], 'solid'); sphere(3.6, -3.8, 1.3, .34, [70, 130, 200], 'rough');
      if (o.v === 'idioma') for (const [x, c] of [[-2.8, [200, 40, 40]], [-1.6, [240, 200, 40]], [-.4, [40, 80, 180]]]) box(x, -4.92, 2.95, x + .8, -4.9, 3.15, c, 46);
    },
    people(o, t) { return [at(-1.0, -.6, -Math.PI / 2, o.plc, { crouch: 1, armR: 1.4 + Math.sin(t * 2) * .1, armL: 1.2, lean: .25 })]; }
  };

  // ---- Playa: arena, mar, palmeras, tumbona y sombrilla (y un yate si hay dinero de por medio)
  SC.playa = {
    rx: 7.8, ry: 7.4, shadowK: .8,
    surface(x, y, ix, iy, i, rough) {
      if (x + y < -3.2) { const w = noise(x * .8 + y, y * 1.4) > .62 ? [120, 190, 220] : [70, 150, 200]; return rgb(...(x + y > -3.8 && hash(ix, iy) > .3 ? [236, 244, 248] : w)); }
      return flatAt(x, y, ix, iy, [[232, 212, 160], [238, 218, 166], [244, 226, 174]], 1.2);
    },
    bake(o) {
      palm(-3.0, 1.8, 3.6, .3); palm(2.4, -2.6, 3.2, 1.1); palm(5.0, -.6, 3.0, 2.0);
      box(-.6, .4, .3, 1.6, 1.2, .42, [240, 240, 236], 20); box(-.6, .4, .42, -.1, 1.2, 1.0, [240, 240, 236], 21);
      capsule([2.2, 1.6, 0], [2.2, 1.6, 2.4], .04, .04, () => [236, 236, 236], 'solid');
      for (let r = 0; r < 1.4; r += .12) for (let a = 0; a < 6.3; a += .5 / (r + .3)) sphere(2.2 + Math.cos(a) * r, 1.6 + Math.sin(a) * r, 2.5 - r * .35, .12, (a * 1.3 | 0) % 2 ? [230, 70, 70] : [246, 244, 236], 'solid');
      if (o.v === 'lujo') { box(-6.2, -3.6, .1, -3.4, -2.6, .7, [246, 246, 246], 22); box(-5.6, -3.4, .7, -4.2, -2.8, 1.2, [236, 236, 236], 23); box(-5.5, -3.42, .8, -4.3, -3.38, 1.1, [60, 90, 130], 24); }
      box(1.8, .5, 0, 2.3, 1.0, .5, [236, 120, 60], 25);
    },
    people(o, t) { return [at(.2, .8, Math.PI / 4, o.plc, { crouch: .9, z: .0, armR: 2.6, armL: .5, lean: -.25 }), at(1.4, 3.2, -2.4, o.date, { armR: 1.0 + Math.sin(t * 3) * .2 })]; }
  };

  // ---- Museo: vitrinas iluminadas con reliquias, cordones y cuadros
  SC.museo = {
    rx: 7.0, ry: 7.0, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => tileAt(x, y, ix, iy, [[150, 130, 110], [158, 138, 116], [166, 146, 122]], 1.6, [126, 108, 90]),
    bake(o) {
      room([120, 40, 46], [110, 36, 42], 3.4, [70, 26, 30]);
      for (const x of [-4.0, -1.4, 1.2]) { box(x, -5.0, 1.2, x + 1.6, -4.94, 2.6, [200, 170, 90], 48); box(x + .1, -4.95, 1.3, x + 1.5, -4.92, 2.5, [[90, 120, 80], [70, 90, 140], [150, 110, 80]][(x + 5 | 0) % 3], 49); }
      for (const [x, y] of [[-2.6, -2.2], [.4, -1.6], [-1.6, 1.2]]) { box(x - .45, y - .45, 0, x + .45, y + .45, 1.1, [236, 232, 222], 50); for (const [a, b] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) capsule([x + a, y + b, 1.1], [x + a, y + b, 2.0], .02, .02, () => [220, 230, 236], 'gloss'); box(x - .42, y - .42, 2.0, x + .42, y + .42, 2.04, [220, 230, 236], 51); }
      for (let x = -4.0; x < 3.0; x += 1.4) { capsule([x, 3.0, 0], [x, 3.0, 1.0], .05, .05, () => [200, 170, 90], 'solid'); if (x < 2.0) capsule([x, 3.0, .9], [x + 1.4, 3.0, .9], .05, .05, () => [170, 30, 40], 'solid'); }
    },
    people(o, t) { return [at(1.6, 1.4, -2.4, o.me, { armR: .9 }), at(2.6, -.4, -2.7, o.boss, { armR: 1.3 + Math.sin(t * 2) * .2 })]; },
    lights: t => [{ x: -2.6, y: -2.2, r: 2.6, k: 1.1, col: 2 }, { x: .4, y: -1.6, r: 2.6, k: 1.1, col: 2 }, { x: -1.6, y: 1.2, r: 2.6, k: 1.1 }, { x: 2.0, y: .6, r: 3.4, k: .8 }, { x: -2.0, y: -4.6, r: 3.6, k: .7, col: 2 }],
    emissive(t, o) {
      const g = .5 + Math.sin(t * 3) * .5;
      capsule([-2.6, -2.2, 1.2], [-2.6, -2.2, 1.6], .1, .16, () => [255, 214, 90], 'gloss');
      sphere(.4, -1.6, 1.35, .24, o.v === 'alma' ? [190 + g * 60, 150, 255] : [240, 236, 226], 'gloss');
      box(-1.9, .95, 1.1, -1.3, 1.45, 1.35, [60, 40, 30], 96);
    }
  };

  // ---- Plató: tertulia de tele, sesión de fotos o gala con trofeo
  SC.plato = {
    rx: 7.2, ry: 7.2, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[44, 46, 58], [50, 52, 64]], 1.4),
    bake(o) {
      if (o.v === 'foto') {
        for (let s = 0; s < 1; s += .05) box(-4.6, -5.0 + s * 2.2, 0, 2.6, -4.9 + s * 2.2, 3.0 * (1 - s) + .02, o.photo || [236, 236, 232], 52);
        for (const [x, y] of [[-4.0, 0], [3.4, -2.4]]) { capsule([x, y, 0], [x, y, 2.2], .04, .04, () => [40, 40, 44], 'solid'); box(x - .5, y - .5, 2.2, x + .5, y + .5, 2.9, [236, 236, 236], 53); }
        capsule([2.0, 2.4, 0], [2.0, 2.4, 1.4], .04, .04, () => [40, 40, 44], 'solid');
        return;
      }
      if (o.v === 'gala') {
        box(-4.6, -4.6, 0, 2.6, -1.2, .6, [70, 40, 90], 54); box(-4.6, -1.3, 0, 2.6, -1.2, .6, [200, 170, 90], 55);
        box(-1.6, -3.2, .6, -.4, -2.2, 1.6, [30, 30, 34], 56); box(-1.7, -3.3, 1.6, -.3, -2.1, 1.7, [200, 170, 90], 57);
        for (let x = -4.4; x < 2.6; x += .9) capsule([x, -4.8, 0], [x, -4.8, 3.2], .1, .1, () => [60, 40, 80], 'solid');
        return;
      }
      room([40, 44, 70], [36, 40, 64], 3.4);
      box(-1.8, -3.0, 0, .6, -1.8, .9, [200, 60, 70], 57); box(-1.6, -2.9, .9, .4, -1.9, 1.0, [236, 236, 236], 58);
      box(1.0, -3.4, .4, 2.0, -2.4, .7, [70, 90, 150], 59); box(1.0, -3.5, .7, 2.0, -3.3, 1.5, [70, 90, 150], 60);
      for (const [x, y] of [[3.0, 2.4], [-3.4, 2.8]]) { capsule([x, y, 0], [x, y, 1.4], .05, .05, () => [40, 40, 44], 'solid'); box(x - .3, y - .25, 1.4, x + .3, y + .25, 1.85, [30, 30, 34], 61); }
    },
    people(o, t) {
      if (o.v === 'foto') return [at(-1.0, -2.6, Math.PI / 4, o.pal, { armR: 2.2 + Math.sin(t * .7) * .3, armL: .6 }), at(2.0, 1.8, -2.4, o.pap, { crouch: .5, armR: 1.5 })];
      if (o.v === 'gala') return [at(-1.0, -2.0, Math.PI / 4, o.pal, { z: .6, armR: 2.7, armL: 2.6 }), at(.8, -2.6, Math.PI / 4 + .4, o.boss, { z: .6, armR: 1.0 }), at(1.6, 1.6, -2.4, o.me, { armR: 2.2 + Math.sin(t * 6) * .3 })];
      return [at(-.6, -2.4, Math.PI / 4, o.host, { crouch: 1, armR: 1.2 }), at(1.5, -2.9, Math.PI / 2 + .6, o.plc, { crouch: 1, armR: 1.4 + Math.sin(t * 3) * .4, armL: .6 })];
    },
    hold(o, hands) { if (o.v === 'gala' && hands[0]) { const h = hands[0]; capsule([h[0], h[1], h[2] + .1], [h[0], h[1], h[2] + .55], .12, .2, () => [240, 200, 70], 'gloss'); } },
    lights: t => [{ x: -.6, y: -2.4, r: 4.4, k: 1.15 }, { x: 1.6, y: -2.8, r: 3.0, k: 1.0, col: 2 }, { x: 2.0, y: 1.8, r: 3.0, k: .8 }, { x: -3.4, y: -3.6, r: 3.0, k: .7, col: 3 }],
    emissive(t, o) {
      if (!o.v || o.v === 'tv') { for (const x of [-4.4, -2.4, -.4]) box(x, -4.98, 1.4, x + 1.7, -4.96, 2.6, (t * 1.5 + x | 0) % 2 ? [90, 160, 255] : [255, 120, 200], 97); box(-5.18, -3.6, 1.6, -5.16, -1.0, 2.4, [255, 210, 90], 98); }
      if (o.v === 'foto') for (const [x, y] of [[-4.0, 0], [3.4, -2.4]]) box(x - .45, y + .5, 2.25, x + .45, y + .52, 2.85, [255, 252, 240], 99);
    },
    flashEvery: o => (o.v === 'foto' ? 2.2 : 0),
    flashAt: people => { const h = headPos(people[1]); return [h[0] - .3, h[1] - .3, h[2]]; },
    sparkle: o => (o.v === 'gala' ? [255, 214, 10] : null)
  };

  // ---- Gimnasio: suelo de goma, cinta, mancuernas, camilla del fisio
  SC.gimnasio = {
    rx: 7.0, ry: 7.0, shadowK: .45,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[60, 64, 70], [66, 70, 76], [72, 76, 82]], 1.8),
    bake(o) {
      room([200, 206, 210], [190, 196, 200], 3.2, [80, 84, 90]);
      for (let x = -4.6; x < 4.6; x += 1.5) box(x, -4.98, .8, x + 1.2, -4.95, 2.6, [190, 220, 236], 47);
      box(-4.9, -3.4, 0, -3.1, -2.4, .3, [40, 40, 44], 48); box(-4.9, -3.4, .3, -3.1, -2.4, .34, [30, 30, 34], 49); capsule([-3.2, -3.3, .3], [-3.0, -3.3, 1.4], .04, .04, () => STEEL, 'solid'); capsule([-3.2, -2.5, .3], [-3.0, -2.5, 1.4], .04, .04, () => STEEL, 'solid'); box(-3.1, -3.4, 1.3, -2.9, -2.4, 1.45, [40, 40, 44], 50);
      box(-5.0, .2, 0, -4.6, 3.6, 1.2, [40, 40, 44], 51); for (let y = .5; y < 3.4; y += .5) for (const z of [.5, 1.0]) capsule([-4.8, y - .12, z], [-4.8, y + .12, z], .1, .1, () => [30, 30, 34], 'solid');
      box(.2, -1.2, .7, 2.8, -.4, .9, [60, 110, 170], 52); legs4(.3, -1.1, 2.7, -.5, .7, STEEL, .08);
      sphere(3.6, 2.6, .5, .5, [60, 160, 200], 'gloss');
    },
    people(o, t) {
      const run = Math.sin(t * 10);
      if (o.v === 'fisio') return [at(1.5, -.8, 0, o.pal, { z: .55, crouch: 1, armR: .3, armL: .3, stance: .1 + run * .2 }), at(1.8, .6, -Math.PI / 2 - .3, o.doc, { armR: 1.4, armL: 1.3 })];
      return [at(-4.0, -2.9, 0, o.pal, { z: .34, stance: .3 + run * .25, armR: .8 + run * .5, armL: .8 - run * .5 }), at(1.5, -.8, Math.PI / 4, o.pal2, { z: .9, crouch: 1, armR: .4 }), at(.6, 1.4, -2.4, o.doc, { armR: .9 })];
    }
  };

  // ---- Aeropuerto: fila de asientos, panel de salidas, ventanal con el avión y la maleta
  SC.aeropuerto = {
    rx: 7.4, ry: 7.2, shadowK: .4,
    surface: (x, y, ix, iy) => tileAt(x, y, ix, iy, [[206, 206, 200], [214, 214, 208], [222, 222, 216]], 1.8, [186, 186, 180]),
    bake(o) {
      room([210, 214, 220], [200, 204, 210], 3.6, [120, 124, 130]);
      box(-4.8, -5.0, .4, 4.8, -4.96, 3.2, [150, 196, 230], 47);
      for (let x = -4.8; x < 4.8; x += 1.6) box(x, -4.96, .4, x + .08, -4.92, 3.2, [120, 124, 130], 48);
      box(-2.6, -4.9, .9, 3.4, -4.6, 1.5, [246, 246, 246], 49); box(2.6, -4.9, 1.4, 3.6, -4.7, 2.4, [246, 246, 246], 50); box(-.6, -4.7, .9, 1.4, -4.3, 1.1, [236, 236, 236], 51);
      box(-5.18, -2.0, 1.8, -5.12, 1.6, 2.9, [24, 26, 30], 52); for (let k = 0; k < 4; k++) for (let y = -1.8; y < 1.4; y += .16) if (hash(k, y * 20 | 0) > .25) plot(-5.11, y, 2.6 - k * .22, rgb(255, 200, 60));
      seatRow(-2.6, 2.4, -1.4, .5, [70, 100, 160]); legs4(-2.6, -1.4, 2.9, -.9, .5, STEEL, .06);
      box(-.3, .2, 0, .4, .6, 1.0, o.kit[0], 53); capsule([0, .4, 1.0], [0, .4, 1.4], .03, .03, () => DARK, 'solid');
    },
    people(o, t) { return [at(-1.0, -1.15, Math.PI / 4, o.plc, { crouch: 1, z: -.15, armR: .6, armL: .4, lean: .3 }), at(2.4, 1.6, -2.6, o.me, { armR: 1.0 })]; }
  };

  // ---- Habitación de hotel de noche: dos camas, mesilla con lámpara y una mesa con cartas y fichas
  SC.hotel = {
    rx: 7.0, ry: 7.0, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => flatAt(x, y, ix, iy, [[120, 96, 110], [128, 102, 116], [136, 108, 122]], 1.3),
    bake(o) {
      room([200, 186, 160], [190, 176, 150], 3.2, [110, 80, 60]);
      bed(-5.0, -4.6, -2.6, -3.0, [110, 80, 60], [180, 60, 70]); bed(-5.0, -1.6, -2.6, 0, [110, 80, 60], [180, 60, 70]);
      box(-5.0, -2.8, 0, -4.4, -1.9, .7, [110, 80, 60], 40);
      winBack(.4, 3.4, 1.0, 2.6, [30, 40, 70]);
      if (o.v === 'timba') { table(.4, .4, 2.6, 2.6, 1.0, [40, 110, 70], [70, 50, 40]); for (let k = 0; k < 9; k++) box(.8 + hash(k, 1) * 1.4, .8 + hash(k, 2) * 1.4, 1.0, .95 + hash(k, 1) * 1.4, .9 + hash(k, 2) * 1.4, 1.03, k % 3 ? WHITE : [200, 40, 40], 41 + k); }
      if (o.v === 'enfermo') { lying(-4.6, -3.8, o.plc); box(-2.2, -3.2, 0, -1.8, -2.8, .4, [120, 160, 200], 42); }
    },
    people(o, t) {
      if (o.v === 'timba') return [at(.0, 1.5, 0, o.pal, { crouch: 1, armR: 1.4 + Math.sin(t * 3) * .1, armL: 1.3 }), at(3.0, 1.5, Math.PI, o.pal2, { crouch: 1, armR: 1.4, armL: 1.3 }), at(1.5, 3.1, -Math.PI / 2, o.pal3, { crouch: 1, armR: 1.5 + Math.sin(t * 5) * .2 }), at(-.6, 3.6, -.6, o.me, { armR: 1.0 })];
      return [at(.6, -1.6, -2.6, o.me, { armR: .8 }), at(-1.2, -2.6, -2.0, o.doc, { armR: 1.2 })];
    },
    lights: t => [{ x: -4.7, y: -2.3, r: 2.4, k: 1.0, col: 2 }, { x: 1.5, y: 1.5, r: 2.8, k: .95 }],
    emissive(t) { sphere(-4.7, -2.3, 1.1, .22, [255, 220, 150], 'gloss'); for (let k = 0; k < 14; k++) plot(.6 + hash(k, 5) * 2.6, -4.96, 1.2 + hash(k, 6) * 1.2, rgb(255, 230, 140)); }
  };

  // ---- Banquillo: el banco con techo, el campo delante y el míster en la banda
  SC.banquillo = {
    rx: 7.6, ry: 7.2, shadowK: .8,
    surface(x, y, ix, iy, i, rough) {
      if (rough > .9) return grassAt(x, y, ix, iy, i);
      if (Math.abs(x + y - 1.2) < .05) return rgb(236, 238, 230);
      const band = Math.floor((x + 20) / 1.6) % 2, v = noise(x * 1.2, y * 1.2) * .5 + (hash(ix, iy) - .5) * .25;
      return rgb(...(band ? [[74, 132, 64], [80, 140, 68]] : [[66, 120, 58], [72, 128, 62]])[v > .3 ? 1 : 0]);
    },
    bake(o) {
      box(-5.2, -4.6, 0, 2.8, -3.0, .3, [150, 150, 156], 30);
      for (let x = -4.9; x < 2.5; x += .7) { box(x, -4.2, .3, x + .55, -3.6, .75, o.kit[0], 31); box(x, -4.3, .75, x + .55, -4.1, 1.5, o.kit[0], 32); }
      box(-5.3, -4.8, 2.4, 2.9, -2.8, 2.5, [200, 220, 236], 33); box(-5.3, -4.8, 0, -5.2, -2.8, 2.4, [200, 220, 236], 34);
      box(-5.3, -4.85, 0, 2.9, -4.75, 2.4, [180, 200, 220], 36);
      for (const [x, y] of [[3.4, 1.6], [4.4, 2.6]]) capsule([x, y, 0], [x, y, .3], .14, .03, () => [240, 120, 40], 'solid');
    },
    people(o, t) { return [at(-1.4, -3.9, Math.PI / 4, o.pal, { crouch: 1, z: -.1, armR: .7, armL: .7, lean: .35 }), at(-3.0, -3.9, Math.PI / 4, o.pal2, { crouch: 1, z: -.1, armR: .3 }), at(1.6, 1.0, -.4, o.me, { armR: 1.6 + Math.sin(t * 2) * .4 })]; },
    ball: (o, t) => [4.0 + Math.sin(t * 2) * .2, -.6, .26]
  };

  // Qué escena va con cada categoría de evento
  const BY_CAT = { vestuario: 'vestuario', rol: 'vestuario', perk: 'vestuario', personal: 'casa', ocio: 'casa', positivo: 'casa',
    escandalo: 'calle', redes: 'calle', sucesos: 'calle', tribunales: 'calle', dopaje: 'calle', prensa: 'prensa', arbitraje: 'prensa',
    club: 'despacho', mercado: 'despacho', aficion: 'campo', especial: 'campo', leyenda: 'campo', fantasia: 'campo', limit: 'campo' };

  // Qué escena (y qué variante) va con cada evento concreto: lo que cuenta el evento manda sobre su categoría
  const BY_ID = {
    hijo: ['hospital', 'cuna'], f_embarazo: ['hospital', 'eco'], familiar_enfermo: ['hospital', 'cama'], hospital_ninos: ['hospital', 'globos'], nino: ['hospital', 'globos'],
    gripe: ['hospital', 'enfermo'], intoxicacion: ['hotel', 'enfermo'], duelo: ['casa', 'vela'], casa: ['casa', 'cajas'], mueble: ['casa', 'mueble'], cumple: ['casa', 'tarta'],
    c_streamer: ['stream', 'ivai'], videojuegos: ['stream', 'consola'], c_hackeo: ['stream', 'hack'], like: ['stream', 'movil'], f_redes: ['stream', 'movil'],
    boda: ['boda', ''], c_velada: ['ring', ''],
    f_estadio: ['grada', ''], pancarta: ['grada', 'pancarta'], ultras: ['grada', 'ultras'], abuela: ['grada', 'abuela'], gesto_grada: ['grada', 'pancarta'], canteranos: ['grada', ''],
    discoteca: ['disco', 'video'], c_cumple: ['disco', 'tarta'],
    radar: ['carretera', 'radar'], carnet: ['carretera', 'autoescuela'], autobus: ['carretera', 'bus'],
    restaurante: ['restaurante', ''], cocinero: ['restaurante', 'cocina'], peña: ['restaurante', 'peña'],
    cancion: ['estudio', ''], c_cancion: ['estudio', ''],
    estudios: ['aula', ''], f_estudios: ['aula', ''], rueda_idioma: ['aula', 'idioma'],
    c_miami: ['playa', ''], c_saudi: ['playa', 'lujo'], morrina: ['aeropuerto', ''],
    objeto_museo: ['museo', ''], reliquias: ['museo', 'alma'],
    programa_ego: ['plato', 'tv'], programa_vuelta: ['plato', 'tv'], critica_mister: ['plato', 'tv'], documental: ['vestuario', 'camara'], entrevista_buena: ['plato', 'foto'], anuncio_rival: ['plato', 'foto'],
    c_balon: ['plato', 'gala'], c_beso: ['plato', 'gala'], idolo: ['plato', 'gala'],
    f_rodilla: ['gimnasio', 'fisio'], f_ciclo: ['gimnasio', ''], apuesta_cartas: ['hotel', 'timba'], rol: ['banquillo', ''],
    musica: ['vestuario', 'altavoz'], calcetines: ['vestuario', 'calcetines'], bronca: ['vestuario', 'bronca'], critica_grupo: ['vestuario', 'bronca'], patrocinador_pelo: ['vestuario', 'tinte'],
    vestuario_encantado: ['vestuario', 'fantasma'], f_blanco: ['vestuario', ''], c_botellas: ['prensa', 'botellas'],
    mascota: ['campo', 'perro'], invasion_entreno: ['campo', 'invasor'], cesped: ['campo', 'cesped'], f_referente: ['campo', 'ninas'], f_huelga: ['campo', 'huelga'], influencer: ['campo', 'movil'],
    pe_nieve: ['campo', 'nieve'], pe_evasion: ['campo', 'evasion'], pe_fantasmas: ['campo', 'fantasmas'], pe_calle: ['campo', 'plaza'], anciano: ['campo', 'tierra'],
    c_superliga: ['despacho', ''], c_cripto: ['despacho', ''], c_culebron: ['despacho', ''], presidente_fichaje: ['despacho', ''], filtracion_sueldo: ['despacho', ''], alcalde: ['prensa', '']
  };
  const sceneFor = (cat, id) => BY_ID[id] || [BY_CAT[cat] || 'campo', ''];

  // ================================================================= Montaje en la página
  let cur = null;   // { key, sc, o, bb, cv, timer, t0 }
  let BV = '';   // variante de la escena que se está horneando (la usa el suelo de algunas escenas)
  function bake(key, o) {
    const sc = SC[key];
    BV = o.v || '';
    resetEngine();
    bakeGround(sc.rx, sc.ry, sc.surface);
    sc.bake(o);
    shortShadows(sc.shadowK);
    bakeOcclusion(); staticShadow.set(shadowMask); applyShadows(groundZ);
    pristine.set(pix); pristineZ.set(zb);
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) if (pristineZ[iy * W + ix] > -1e8) { if (ix < x0) x0 = ix; if (ix > x1) x1 = ix; if (iy < y0) y0 = iy; if (iy > y1) y1 = iy; }
    return { x0: Math.max(0, x0 - 3), y0: Math.max(0, y0 - 6), x1: Math.min(W, x1 + 4), y1: Math.min(H, y1 + 3) };
  }
  /** Dibuja la escena en curso en el instante t (en pix y zb, sin pasarla a ningún lienzo). */
  function frame(t) {
    const { sc, o } = cur, night = sc.night || o.night || (sc.nightFor && sc.nightFor(o));
    pix.set(pristine); zb.set(pristineZ);
    pendingShadows.length = 0;
    const people = sc.people(o, t);
    cur.people = people;
    const hands = people.map(p => person(p));
    if (sc.hold) sc.hold(o, hands, people);
    if (sc.dyn) sc.dyn(o, t);
    if (sc.ball) { const b = sc.ball(o, t); sphere(b[0], b[1], b[2], .26, [240, 240, 236], 'gloss'); castShadow(b[0], b[1], 0, .22, 2, 0); }
    const windT = STILL ? 0 : Math.floor(t * WIND_FPS) / WIND_FPS;
    drawLeaves(windT); drawTufts(windT);
    shortShadows(night ? .3 : sc.shadowK);
    applyShadows(pristineZ); shadeEdges();
    if (night) { nightPass(sc.lights ? sc.lights(t) : [], o.night ? [.3, .3, .55] : null); if (sc.emissive) sc.emissive(t, o); }
    if (o.magic) sparkles(t, 26, [-6, -5, 6, 5], o.magic);
    const sp = typeof sc.sparkle === 'function' ? sc.sparkle(o) : sc.sparkle || sc.petals;
    if (sp) sparkles(t, 22, [-5, -5, 5, 5], rgb(...sp));
    if (o.v === 'nieve') sparkles(-t, 40, [-7, -6, 7, 6], rgb(255, 255, 255));
    const fe = typeof sc.flashEvery === 'function' ? sc.flashEvery(o) : sc.flashEvery;
    if (fe && !STILL) { const ph = (t + fe - 1.2) % fe; if (ph < .35) flashPass(1 - ph / .35, sc.flashAt(people, o)); }
  }
  function render(t) {
    frame(t);
    ctx.putImageData(image, 0, 0);
    const { cv, bb } = cur, c2 = cv.getContext('2d');
    c2.clearRect(0, 0, cv.width, cv.height);
    c2.drawImage(canvas, bb.x0, bb.y0, cv.width, cv.height, 0, 0, cv.width, cv.height);
  }
  /** El reparto y el vestuario de una escena (colores del club, jugador, míster...). Devuelve { key, o }. */
  function cast(cat, ctxEv) {
    const S = ctxEv.S, club = S && S.clubs ? S.clubs[S.user] : null, kit = kitOf(club), F = S && S.gender === 'F', mgrF = !!(S && S.mgrG === 'F');
    const [key, v] = ctxEv.scene || sceneFor(cat, ctxEv.id);
    const pl = playerPal(S, ctxEv.pid, club);
    // Fuera del campo, el jugador va de calle (camiseta del color del club) y con traje o vestido en la boda
    const plc = pal(kit[0], kit[0], [54, 66, 98], pl.hair, pl.skin, pl.long);
    const suit = (hair, skin, long) => pal([38, 40, 54], null, [34, 36, 48], hair, skin, long);
    const dress = (hair, skin) => pal([246, 244, 238], null, [246, 244, 238], hair, skin, true);
    const partner = casualPal((ctxEv.pid || 3) + 11, !F);
    const o = {
      kit, v, me: managerPal(S), pal: pl, plc, date: casualPal((ctxEv.pid || 3) + 11, !mgrF),
      pal2: playerPal(S, (ctxEv.pid || 1) * 17 + 5, club), pal3: playerPal(S, (ctxEv.pid || 1) * 23 + 9, club),
      pap: pal([128, 116, 92], null, [52, 50, 48], [36, 34, 32], SKINS[0], false), boss: pal([30, 30, 36], null, [28, 28, 34], [150, 150, 150], SKINS[0], false),
      rep1: casualPal(5, true), rep2: casualPal(8, false), rep3: casualPal(13, true),
      fans: [0, 1, 2, 3].map(k => pal(kit[0], kit[1], [44, 50, 70], HAIRS[k], SKINS[k], F && k % 2 === 0)),
      mates: [1, 2, 3].map(k => playerPal(S, (ctxEv.pid || 1) * 31 + k, club)),
      kids: [0, 1, 2, 3].map(k => pal(kit[0], kit[1], [40, 46, 60], HAIRS[(k + 2) % HAIRS.length], SKINS[k], F || k % 2 === 0)),
      doc: pal([236, 238, 236], null, [96, 150, 176], HAIRS[1], SKINS[1], true), old: pal([150, 120, 160], null, [70, 64, 80], [206, 206, 200], SKINS[0], true),
      kid: casualPal(21, F), chef: pal([246, 246, 242], null, [40, 40, 44], HAIRS[2], SKINS[2], false), prod: pal([60, 60, 70], null, [40, 40, 50], HAIRS[0], SKINS[3], false),
      host: pal([180, 40, 60], null, [30, 30, 40], HAIRS[3], SKINS[1], true), streamer: pal([120, 70, 190], null, [40, 40, 60], [24, 22, 22], SKINS[1], false),
      dj: pal([30, 30, 36], null, [30, 30, 36], HAIRS[4], SKINS[2], false), cop: pal([230, 220, 60], null, [40, 50, 80], HAIRS[0], SKINS[1], false), inst: pal([200, 200, 196], null, [60, 60, 70], [150, 150, 150], SKINS[0], false),
      boxer: pal(pl.skin, pl.skin, [200, 40, 50], pl.hair, pl.skin, pl.long), boxer2: pal(SKINS[2], SKINS[2], [40, 80, 200], HAIRS[2], SKINS[2], false),
      groom: F ? suit(partner.hair, partner.skin, false) : suit(pl.hair, pl.skin, false), bride: F ? dress(pl.hair, pl.skin) : dress(partner.hair, partner.skin),
      photo: v === 'foto' && ctxEv.id === 'anuncio_rival' ? [200, 60, 60] : null,
      mode: cat === 'aficion' && key === 'campo' ? 'fans' : cat === 'especial' && !v ? 'match' : '',
      night: cat === 'leyenda' || cat === 'fantasia' || cat === 'limit' || v === 'fantasma' || v === 'fantasmas', magic: null
    };
    if (v === 'tinte') o.pal = Object.assign({}, pl, { hair: [80, 230, 140] });
    if (o.night) o.magic = cat === 'limit' ? rgb(255, 214, 10) : rgb(190, 150, 255);
    return { key, o };
  }
  /** Pinta la escena de un evento en el lienzo `cv` (y la anima a 8 imágenes por segundo mientras esté en la página). */
  function mount(cv, cat, ctxEv) {
    if (!cv) return;
    stop();
    const { key, o } = cast(cat, ctxEv);
    viewDefault();
    const bb = bake(key, o);
    const bw = bb.x1 - bb.x0, bh = bb.y1 - bb.y0;
    cv.width = bw; cv.height = bh;
    const dpr = window.devicePixelRatio || 1, avail = (cv.parentElement && cv.parentElement.clientWidth) || 320;
    const scale = Math.max(1, Math.floor(Math.min(avail / bw, 190 / bh) * dpr)) / dpr;
    cv.style.width = bw * scale + 'px'; cv.style.height = bh * scale + 'px';
    cur = { key, sc: SC[key], o, bb, cv, t0: performance.now() };
    const tick = () => { if (!cur || !cur.cv.isConnected) return stop(); render((performance.now() - cur.t0) / 1000); };
    tick();
    if (!STILL) cur.timer = setInterval(tick, 125);
  }
  function stop() { if (cur && cur.timer) clearInterval(cur.timer); cur = null; }

  // ================================================================= Rodaje (anuncios: js/anuncio.js)
  // Un plano es la misma escena vista con otra cámara: más cerca se vuelve a dibujar con más detalle (no se amplían
  // los píxeles), y el encuadre pone donde se quiera el punto del mundo que se elija.
  const toScreen = (x, y, z) => { const u = (x - y) / R2, v = (x + y) / R2; return [u * S, (v * SIN - z * COS) * S]; };
  /** Prepara un plano: escena `key` con el reparto `o`, lienzo w×h, s píxeles por unidad y el punto [x, y, z] en (cx, cy). */
  function shoot(key, o, cam) {
    stop();
    const s0 = cam.s || 10, f = cam.at || [0, 0, 1], u = (f[0] - f[1]) / R2, v = (f[0] + f[1]) / R2;
    const cx = cam.cx == null ? cam.w / 2 : cam.cx, cy = cam.cy == null ? cam.h / 2 : cam.cy;
    view(cam.w, cam.h, s0, Math.round(cx - u * s0), Math.round(cy - (v * SIN - f[2] * COS) * s0), true);
    bake(key, o);
    cur = { key, sc: SC[key], o, film: true };
    // La toma se queda con sus lienzos: se pueden preparar varias y saltar de una a otra sin volver a hornearlas
    return { key, o, W, H, S, OX, OY, image, pix, zb, ground, shadowMask, groundZ, kinds, staticShadow, pristine, pristineZ, lightBuf, lightCol, tufts, leaves };
  }
  /** Vuelve a una toma ya preparada con shoot(). */
  function use(k) {
    ({ W, H, S, OX, OY, image, pix, zb, ground, shadowMask, groundZ, kinds, staticShadow, pristine, pristineZ, lightBuf, lightCol, tufts, leaves } = k);
    GRADIENT_Y = COS / (S * SIN); canvas.width = W; canvas.height = H;
    cur = { key: k.key, sc: SC[k.key], o: k.o, film: true };
  }
  // Escenas de fuera (anuncios): reciben las piezas del motor para construirse
  const KIT = { box, sphere, capsule, plot, castShadow, propShadow, at, pal, kitOf, playerPal, grassAt, tileAt, flatAt, planksAt, hash, noise, rgb, clamp, lerp, bush, SKINS, HAIRS };
  function define(key, make) { SC[key] = make(KIT); }
  /** Una imagen del plano en el instante t: { pix, zb, W, H } (zb: profundidad, mayor = más cerca). */
  function still(t) { frame(t); return { pix, zb, W, H }; }
  /** Dónde cae en pantalla un punto del mundo y a qué profundidad (para enfocar, poner destellos o rótulos). */
  function where(x, y, z) { const p = project(x, y, z); return { x: p.sx, y: p.sy, d: p.d }; }
  /** Quién sale en la escena en el instante t (posición y pose), y dónde tiene la cabeza cada uno. */
  function crew(t) { return (cur && cur.sc.people(cur.o, t) || []).map(p => ({ x: p.x, y: p.y, head: headPos(p) })); }
  function done() { cur = null; viewDefault(); }

  window.TL = window.TL || {};
  TL.Diorama = { mount, stop, scenes: Object.keys(SC), sceneFor, byId: BY_ID, cast, shoot, use, still, where, crew, done, define, rgb, toScreen };
})();
