/* TOUCHLINE — dioramas de pixel art para decorar los eventos.
 *
 * El motor de render es el de Pixel Plays (https://github.com/amirmushichge/pixel-plays), copiado en un cierre propio
 * para que no ensucie el ámbito global y dibuje en un lienzo fuera de pantalla. Sin imágenes: todo se rasteriza a
 * 360×280 con su luz, sus sombras y su tramado. El fondo es transparente (flota sobre la hoja del evento, sin papel
 * blanco). Encima van las escenas del juego: vestuario, casa, calle de noche, sala de prensa, despacho y campo.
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
const W = 360, H = 280, S = 10;
const SIN = 0.5, COS = Math.sqrt(3) / 2, R2 = Math.SQRT2;
const OX = W / 2, OY = H / 2 + (SCENE.originY || 0);
const SHADOW_X = SCENE.shadowX == null ? 1.3 : SCENE.shadowX, SHADOW_Y = SCENE.shadowY == null ? -.12 : SCENE.shadowY;
const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const image = ctx.createImageData(W, H);
const pix = new Uint32Array(image.data.buffer);
const zb = new Float32Array(W * H);
const bakedPix = new Uint32Array(W * H);
const bakedZ = new Float32Array(W * H);
const ground = new Uint8Array(W * H);
const shadowMask = new Uint8Array(W * H);
const groundZ = new Float32Array(W * H);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const COOL = [46, 38, 84], WARM = [255, 232, 180];
const SHOE = [226, 222, 212], BARK = [92, 74, 60];
const GRASS = [[34, 62, 50], [52, 88, 52], [82, 118, 54], [124, 146, 62], [168, 172, 76]];
const GRADIENT_Y = COS / (S * SIN), EDGE = .28;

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
  const step = .045, longX = x1 - x0 >= y1 - y0;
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
const kinds = new Uint8Array(W * H);
/* ---------- wind ---------- */
const WIND_FPS = 8; // stepped on purpose: the sway should feel hand-animated, not simulated
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tufts = [], leaves = [];
const staticShadow = new Uint8Array(W * H);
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
  add(footB, P(-stance * 1.2 + .16, .2, .08), .1, .09, () => SHOE);
  add(footF, P(stance * 2 + .16, -.2, .08), .1, .09, () => SHOE);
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
  const pristine = new Uint32Array(W * H), pristineZ = new Float32Array(W * H);
  const lightBuf = new Float32Array(W * H), lightCol = new Uint8Array(W * H);
  const LIGHT_TINT = [[1.08, .96, .78], [.84, 1.0, 1.25], [1.2, .9, .62], [.8, 1.05, 1.2], [1.05, .82, 1.25]];
  const CLEAR = 0; // fondo transparente: el diorama flota sobre la hoja

  function resetEngine() {
    zb.fill(-1e9); pix.fill(CLEAR); ground.fill(0); kinds.fill(0); shadowMask.fill(0); staticShadow.fill(0);
    tufts.length = 0; leaves.length = 0; pendingShadows.length = 0;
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
    },
    people(o) { return [at(-1.4, .6, -.3, o.pal, { armR: .3, armL: .2 }), at(1.6, 1.4, 2.6, o.me, { armR: .5 })]; }
  };

  // ---- Casa: salón de noche con sofá, tele encendida, lámpara y ventana
  SC.casa = {
    rx: 7.2, ry: 7.2, night: true, shadowK: .3,
    surface: (x, y, ix, iy) => planksAt(x, y, ix, iy, [[150, 104, 70], [160, 112, 76], [170, 120, 82]]),
    bake() {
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
    },
    people(o) { return [at(-2.6, 1.6, -.9, o.pal, { armR: .3, armL: .1 }), at(.6, 2.4, -2.2, o.me, { armR: .4 })]; },
    lights: t => [{ x: .1, y: -4.2, r: 3.6 + Math.sin(t * 9) * .15, k: .95, col: 1 }, { x: 3.4, y: -3.8, r: 3.2, k: .95 }, { x: -4.6, y: 3.7, r: 2.2, k: .5, col: 1 }],
    emissive(t) {
      const flick = Math.sin(t * 7) > .7 ? [150, 200, 255] : [120, 180, 240];
      box(-1.1, -4.78, .8, 1.3, -4.74, 2.1, flick, 20);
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
      if (rough > .9) return grassAt(x, y, ix, iy, i);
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
    },
    people(o, t) {
      const L = [at(-2.2, .4, Math.PI, o.pal, { stance: .35 + Math.sin(t * 3) * .1, armR: -.3, armL: .5 }), at(1.8, 4.0, -2.4, o.me, { armR: .8 + Math.sin(t * 2) * .1 })];
      if (o.mode === 'fans') for (let k = 0; k < 6; k++) L.push(at(-5 + k * 2, 6.2, -Math.PI / 2 - .3, o.fans[k % o.fans.length], { armR: Math.sin(t * 6 + k) > 0 ? 2.8 : 1.8, armL: Math.sin(t * 6 + k + 1) > 0 ? 2.8 : 1.6 }));
      if (o.mode === 'match') for (let k = 0; k < 3; k++) L.push(at(-.5 + k * 1.4, -2.4 + (k % 2) * 1.6, Math.PI - .3, o.mates[k], { stance: .3, armR: .2 }));
      return L;
    },
    ball: (o, t) => [-3.0 + Math.sin(t * 3) * .15, .5, .26 + Math.abs(Math.sin(t * 6)) * .35],
    lights: t => [{ x: -2.2, y: .4, r: 3.4, k: 1.0, col: 4 }, { x: 1.8, y: 4.0, r: 2.2, k: .7, col: 4 }],
    emissive: () => {}
  };

  // Qué escena va con cada categoría de evento
  const BY_CAT = { vestuario: 'vestuario', rol: 'vestuario', perk: 'vestuario', personal: 'casa', ocio: 'casa', positivo: 'casa',
    escandalo: 'calle', redes: 'calle', sucesos: 'calle', tribunales: 'calle', dopaje: 'calle', prensa: 'prensa', arbitraje: 'prensa',
    club: 'despacho', mercado: 'despacho', aficion: 'campo', especial: 'campo', leyenda: 'campo', fantasia: 'campo', limit: 'campo' };

  // ================================================================= Montaje en la página
  let cur = null;   // { key, sc, o, bb, cv, timer, t0 }
  function bake(key, o) {
    const sc = SC[key];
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
  function render(t) {
    const { sc, o } = cur, night = sc.night || o.night;
    pix.set(pristine); zb.set(pristineZ);
    pendingShadows.length = 0;
    const people = sc.people(o, t);
    for (const p of people) person(p);
    if (sc.ball) { const b = sc.ball(o, t); sphere(b[0], b[1], b[2], .26, [240, 240, 236], 'gloss'); castShadow(b[0], b[1], 0, .22, 2, 0); }
    const windT = STILL ? 0 : Math.floor(t * WIND_FPS) / WIND_FPS;
    drawLeaves(windT); drawTufts(windT);
    shortShadows(night ? .3 : sc.shadowK);
    applyShadows(pristineZ); shadeEdges();
    if (night) { nightPass(sc.lights ? sc.lights(t) : [], o.night ? [.3, .3, .55] : null); if (sc.emissive) sc.emissive(t); }
    if (o.magic) sparkles(t, 26, [-6, -5, 6, 5], o.magic);
    if (sc.flashEvery && !STILL) { const ph = t % sc.flashEvery; if (ph < .35) flashPass(1 - ph / .35, sc.flashAt(people)); }
    ctx.putImageData(image, 0, 0);
    const { cv, bb } = cur, c2 = cv.getContext('2d');
    c2.clearRect(0, 0, cv.width, cv.height);
    c2.drawImage(canvas, bb.x0, bb.y0, cv.width, cv.height, 0, 0, cv.width, cv.height);
  }
  /** Pinta la escena de un evento en el lienzo `cv` (y la anima a 8 imágenes por segundo mientras esté en la página). */
  function mount(cv, cat, ctxEv) {
    if (!cv) return;
    stop();
    const S = ctxEv.S, club = S && S.clubs ? S.clubs[S.user] : null, kit = kitOf(club), F = S && S.gender === 'F';
    const key = BY_CAT[cat] || 'campo';
    const o = {
      kit, me: managerPal(S), pal: playerPal(S, ctxEv.pid, club), date: casualPal((ctxEv.pid || 3) + 11, !(S && S.mgrG === 'F')),
      pap: pal([128, 116, 92], null, [52, 50, 48], [36, 34, 32], SKINS[0], false), boss: pal([30, 30, 36], null, [28, 28, 34], [150, 150, 150], SKINS[0], false),
      rep1: casualPal(5, true), rep2: casualPal(8, false), rep3: casualPal(13, true),
      fans: [0, 1, 2, 3].map(k => pal(kit[0], kit[1], [44, 50, 70], HAIRS[k], SKINS[k], F && k % 2 === 0)),
      mates: [1, 2, 3].map(k => playerPal(S, (ctxEv.pid || 1) * 31 + k, club)),
      mode: cat === 'aficion' ? 'fans' : cat === 'especial' ? 'match' : '',
      night: cat === 'leyenda' || cat === 'fantasia' || cat === 'limit', magic: null
    };
    if (o.night) o.magic = cat === 'limit' ? rgb(255, 214, 10) : rgb(190, 150, 255);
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

  window.TL = window.TL || {};
  TL.Diorama = { mount, stop, scenes: Object.keys(SC), sceneFor: cat => BY_CAT[cat] || 'campo' };
})();
