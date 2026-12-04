/* TOUCHLINE — efectos del balón sacados de su propio pixel art.
 *
 * Cada balón tiene su efecto según lo que dibuja (assets/balones.png; el tipo lo dice TL.Balls.fx):
 * la calabaza suelta murciélagos, el de agua salpica gotas, el de pintura deja manchas en el césped, el del
 * circuito suelta unos y ceros, el de corazones corazones, el de camuflaje hojas, el de vapor nubecillas y algún
 * engranaje, la cebra y el bastón de caramelo dejan rayas, los de cuadros una estela a cuadros, el de neón una
 * línea de luz, el glitch se descompone en rojo y cian… Los colores salen de los píxeles del propio balón, así
 * que cada uno salpica con los suyos. Los de colores de equipo dejan una estela de píxeles con sus dos colores.
 * Los efectos de siempre (fuego, hielo, rayo, galaxia, arcoíris, fantasma, tóxico, agujero negro) siguen en
 * js/pitch.js; aquí se les suman los momentos.
 *
 * Momentos (todos los balones): chut fuerte (destello y su efecto), gol (el balón suelta sus píxeles y su
 * efecto, una onda, un fogonazo corto y la cámara tiembla un poco), palo (chispas), parada y bote.
 * Todo va por debajo del balón: el balón se ve siempre. También en la repetición del gol.
 * Con «reducir movimiento» no tiembla la cámara ni hay fogonazo. Es solo dibujo: no cambia nada del partido.
 */
(function () {
  'use strict';
  const TL = window.TL;
  if (!TL || !TL.Pitch) return;
  const PP = TL.Pitch.prototype;
  const MAXP = 360;
  const R = (a, z) => a + Math.random() * (z - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Los efectos de siempre (los dibuja js/pitch.js)
  const OLD = new Set(['fuego', 'hielo', 'rayo', 'galaxia', 'arcoiris', 'fantasma', 'toxico', 'vacio']);

  // ------------------------------------------------------------ Paleta del balón (leída de su dibujo)
  const PAL = {};
  const hex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  const rgbOf = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = h => { const [r, g, b] = rgbOf(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const satOf = h => { const [r, g, b] = rgbOf(h); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
  const dist = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const lighten = (h, k) => { const [r, g, b] = rgbOf(h); return hex(Math.round(r + (255 - r) * k), Math.round(g + (255 - g) * k), Math.round(b + (255 - b) * k)); };
  function palette(i) {
    if (PAL[i]) return PAL[i];
    const img = TL.Balls && TL.Balls.img;
    if (!img || !img.complete || !img.naturalWidth) return null;
    const base = (TL.Balls && TL.Balls.color(i)) || '#ffffff';
    let px = [], cnt = {}, cv = null;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 32;
      const g = cv.getContext('2d');
      g.drawImage(img, (i % 8) * 32, Math.floor(i / 8) * 32, 32, 32, 0, 0, 32, 32);
      const d = g.getImageData(0, 0, 32, 32).data;
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
        const k = (y * 32 + x) * 4;
        if (d[k + 3] < 200) continue;
        const h = hex(d[k], d[k + 1], d[k + 2]);
        px.push([x, y, h]); cnt[h] = (cnt[h] || 0) + 1;
      }
    } catch (e) { px = []; cnt = {}; cv = null; }
    const cols = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    if (!cols.length) cols.push(base, lighten(base, 0.5));
    // Los colores con luz (los que se ven al salpicar); los muy oscuros son el contorno
    let light = cols.filter(h => lum(h) > 0.24 && cnt[h] >= 4).slice(0, 7);
    if (light.length < 2) light = light.concat([lighten(base, 0.35), lighten(base, 0.65)]);
    const top = cols.filter(h => cnt[h] >= 6).slice(0, 10);
    // El color que manda: el más vivo entre los que más se ven
    let main = (top.length ? top : cols).slice().sort((a, b) => (satOf(b) * 0.7 + lum(b) * 0.3) - (satOf(a) * 0.7 + lum(a) * 0.3))[0] || base;
    if (lum(main) < 0.2) main = lighten(main, 0.45);
    const bright = light.slice().sort((a, b) => lum(b) - lum(a));
    // Los dos colores del dibujo que más se distinguen (para rayas, cuadros y estelas de dos colores)
    const c1 = (top[0] || cols[0]);
    const c2 = (top.length > 1 ? top : cols).slice(0, 8).reduce((m, h) => (dist(h, c1) > dist(m, c1) ? h : m), c1);
    const pair = lum(c1) >= lum(c2) ? [c1, c2 === c1 ? lighten(c1, 0.6) : c2] : [c2, c1];
    const vivid = cols.filter(h => satOf(h) > 0.45 && lum(h) > 0.2 && cnt[h] >= 3).slice(0, 6);
    // Zonas del dibujo con chicha para los trozos (5 × 5 casi enteros)
    const solid = new Set(px.map(p => p[0] + ',' + p[1]));
    const chunks = [];
    for (let y = 2; y <= 25; y += 3) for (let x = 2; x <= 25; x += 3) {
      let n = 0; for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 5; xx++) if (solid.has((x + xx) + ',' + (y + yy))) n++;
      if (n >= 22) chunks.push([x, y]);
    }
    return (PAL[i] = { cv, px, cols, light, main, bright, pair, vivid: vivid.length ? vivid : light, chunks });
  }
  // Silueta del balón teñida (ecos y glitch)
  const SIL = {};
  function silhouette(i, col) {
    const k = i + col; if (SIL[k]) return SIL[k];
    const P = palette(i); if (!P || !P.cv) return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'); g.drawImage(P.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 32, 32);
    return (SIL[k] = cv);
  }

  // ------------------------------------------------------------ Dibujitos en píxeles
  const BM = {
    heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
    leaf: ['..xx', '.xxx', 'xxx.', 'x...'],
    petal: ['.x.', 'xxx', '.x.'],
    bat0: ['x.....x', 'xx.x.xx', '.xxxxx.', '...x...'],
    bat1: ['.......', '.xx.xx.', 'xxxxxxx', 'x..x..x'],
    b0: ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'],
    b1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
    drop: ['.x.', 'xxx', 'xxx', '.x.'],
    flake: ['..x..', 'x.x.x', '.xxx.', 'x.x.x', '..x..'],
    gear: ['.x.x.', 'xxxxx', 'xx.xx', 'xxxxx', '.x.x.'],
    tri0: ['x..', 'xx.', 'xxx'], tri1: ['..x', '.xx', 'xxx'], tri2: ['xxx', '.xx', '..x'], tri3: ['xxx', 'xx.', 'x..'],
    dot: ['.xx.', 'xxxx', 'xxxx', '.xx.']
  };
  const BMC = {};
  for (const k in BM) { const rows = BM[k], cells = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'x') cells.push([x, y]); })); BMC[k] = { w: rows[0].length, h: rows.length, cells }; }
  function bitmap(c, name, x, y, cell, flip) {
    const B = BMC[name]; if (!B) return;
    const ox = Math.round(x - B.w * cell / 2), oy = Math.round(y - B.h * cell / 2);
    for (const [cx, cy] of B.cells) c.fillRect(ox + (flip ? B.w - 1 - cx : cx) * cell, oy + cy * cell, cell, cell);
  }

  // ------------------------------------------------------------ Estado
  function st(P) {
    return P._bx || (P._bx = { parts: [], rings: [], stars: [], bolts: [], flashes: [], hist: [], hAcc: 0, emAcc: 0, ripAcc: 0, clock: 0, shake: null, lastT: null, net: null, post: null, z: 0, vz: 0, rpDone: null, rp: false, dt: 0 });
  }
  const ground = P => {
    const wx = P.st && P.st.weather;
    return wx === 'nieve' ? ['#ffffff', '#e8f1ff', '#cfdcf0'] : wx === 'lluvia' || wx === 'temporal' ? ['#d6e8ff', '#ffffff', '#9fc4ec'] : ['#7fb04a', '#a6cd62', '#5d8f35', '#c8b487'];
  };
  function add(B, q) { if (B.parts.length < MAXP) B.parts.push(q); }
  function base(b, o) {
    return Object.assign({ x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, g: 12, drag: 1.2, a: 0, life: 1, sz: 1, col: '#fff', k: 'px', bounce: 0.35, ph: R(0, 6.283) }, o);
  }

  // ------------------------------------------------------------ Lo que suelta cada balón
  /** Partícula que sale del balón: en ráfaga (al chutar o marcar) sale disparada; en marcha se queda atrás. */
  function emit(ctx, burst, o, vmin, vmax, up) {
    const b = ctx.b, a = R(0, 6.283), v = burst ? R(vmin, vmax) : R(0.15, 0.9);
    return base(b, Object.assign({
      x: b.x + R(-0.25, 0.25), y: b.y + R(-0.2, 0.2), z: b.z + R(0, 0.35),
      vx: Math.cos(a) * v - (burst ? 0 : ctx.vx * 0.05), vy: Math.sin(a) * v * 0.7 - (burst ? 0 : ctx.vy * 0.05),
      vz: burst ? R(up * 0.4, up) : R(0, up * 0.25)
    }, o));
  }
  const RAMP_EMBER = ['#ffe3a0', '#ffb04a', '#ff6a2a', '#c2361c', '#5a1a14'];
  const RAMP_LAVA = ['#fff2a0', '#ffd23f', '#ff8a1e', '#e0401a', '#6a1d14'];
  const SUNSET = ['#fcda2b', '#f99c30', '#fd8a32', '#fc6257', '#fe71c8', '#8a3ab9'];
  const EM = {
    glint: (c, bu) => emit(c, bu, { k: 'twinkle', col: pick(c.P.bright.slice(0, 3).concat('#ffffff')), g: 0, drag: 3, life: R(0.35, 0.75), sz: R(0.8, 1.2) }, 2, 6, 2.5),
    coin: (c, bu) => Math.random() < 0.5 ? EM.glint(c, bu) : emit(c, bu, { k: 'confetti', col: pick(['#ffd23f', '#f5b72a', '#fff2a8']), g: 9, drag: 2, life: R(0.8, 1.3), sz: R(1.1, 1.5) }, 3, 7, 6),
    dust: (c, bu) => Math.random() < 0.6 ? emit(c, bu, { k: 'puff', col: pick(c.P.light), al: 0.4, g: -0.4, drag: 2.5, life: R(0.5, 0.9), sz: R(0.9, 1.5) }, 1.5, 4, 1) : EM.grain(c, bu),
    grain: (c, bu) => emit(c, bu, { col: pick(c.P.light), g: 13, drag: 1.5, life: R(0.45, 0.9), sz: R(0.6, 0.9) }, 3, 8, 4.5),
    neon: (c, bu) => emit(c, bu, { col: pick([c.P.main, '#ffffff', lighten(c.P.main, 0.5)]), g: 0, drag: 5, life: R(0.2, 0.4), sz: R(0.7, 1) }, 4, 9, 2),
    leaf: (c, bu) => emit(c, bu, { k: 'bm', bm: 'leaf', flut: 1, col: pick(c.P.light), g: 1.4, drag: 2.6, life: R(1, 1.6), sz: 1 }, 2, 5, 4),
    petal: (c, bu) => emit(c, bu, { k: 'bm', bm: 'petal', flut: 1, col: pick(c.P.vivid.concat(c.P.light.slice(0, 2))), g: 1, drag: 2.6, life: R(1, 1.7), sz: 1 }, 2, 5, 4),
    heart: (c, bu) => emit(c, bu, { k: 'bm', bm: 'heart', sway: 1, col: pick([c.P.main, lighten(c.P.main, 0.3), c.P.main]), g: -1.4, drag: 2.2, life: R(0.9, 1.3), sz: 1 }, 1.5, 4.5, 2.5),
    bit: (c, bu) => emit(c, bu, { k: 'bm', bm: Math.random() < 0.5 ? 'b0' : 'b1', flick: 1, col: pick(c.P.light.slice(0, 3)), g: 0, drag: 3, life: R(0.5, 0.9), sz: 1 }, 2, 6, 2),
    lava: (c, bu) => emit(c, bu, { k: 'bm', bm: 'drop', ramp: RAMP_LAVA, g: 12, drag: 1, life: R(0.8, 1.2), sz: 0.8, land: 'smoke', bounce: 0 }, 2, 6, 5),
    ember: (c, bu) => Math.random() < 0.8 ? emit(c, bu, { k: 'flame', ramp: RAMP_EMBER, g: -1.6, drag: 2, life: R(0.4, 0.9), sz: R(0.6, 1) }, 1.5, 5, 3) : emit(c, bu, { k: 'puff', col: '#3a3030', al: 0.3, g: -1.2, drag: 2, life: R(0.6, 1), sz: R(0.8, 1.2) }, 1, 2, 1),
    drop: (c, bu) => emit(c, bu, { k: 'bm', bm: 'drop', col: pick([c.P.light[0], '#ffffff', c.P.main, c.P.light[1] || '#ffffff']), g: 12, drag: 1, life: R(0.6, 1.1), sz: 0.8, land: 'splash', bounce: 0 }, 2.5, 7, 5),
    gem: (c, bu) => Math.random() < 0.35 ? EM.glint(c, bu) : emit(c, bu, { k: 'bm', bm: 'tri' + Math.floor(R(0, 4)), spin: 1, col: pick(c.P.light), g: 10, drag: 1.5, life: R(0.6, 1.1), sz: 0.9 }, 2, 6, 4),
    glass: (c, bu) => emit(c, bu, { k: 'bm', bm: 'tri' + Math.floor(R(0, 4)), spin: 1, col: pick(c.P.vivid), g: 10, drag: 1.4, life: R(0.6, 1.1), sz: 0.9 }, 2, 6, 4),
    tile: (c, bu) => emit(c, bu, { col: pick(c.P.light.concat(c.P.cols.slice(0, 3))), g: bu ? 11 : 0, drag: bu ? 1.6 : 6, life: bu ? R(0.7, 1.1) : R(0.35, 0.6), sz: R(1.1, 1.6), bounce: 0.2 }, 2.5, 7, 4),
    tile2: (c, bu) => emit(c, bu, { col: pick(c.P.pair), g: 11, drag: 1.6, life: R(0.6, 1), sz: R(1, 1.4), bounce: 0.2 }, 2.5, 7, 4),
    dot: (c, bu) => emit(c, bu, { k: 'bm', bm: 'dot', col: pick(c.P.light), g: bu ? 9 : 0, drag: bu ? 1.6 : 8, life: bu ? R(0.6, 1) : R(0.4, 0.7), sz: 0.8 }, 2.5, 6, 4),
    confetti: (c, bu) => emit(c, bu, { k: 'confetti', col: pick(c.P.vivid.concat(c.P.light)), g: 6, drag: 2.4, life: R(0.8, 1.4), sz: R(0.9, 1.3) }, 2.5, 7, 5),
    bat: (c, bu) => Math.random() < (bu ? 0.55 : 0.75) ? emit(c, bu, { k: 'bm', bm: 'bat', flap: 1, col: pick(['#2a1238', '#1c1024', '#3d1f4f']), g: -0.8, drag: 0.6, life: R(1.1, 1.7), sz: 0.9 }, 2.5, 5, 2.5) : emit(c, bu, { k: 'flame', ramp: RAMP_EMBER, g: -1.4, drag: 2, life: R(0.4, 0.8), sz: 0.7 }, 1.5, 4, 2),
    snow: (c, bu) => emit(c, bu, { k: Math.random() < 0.4 ? 'bm' : 'px', bm: 'flake', sway: 1, col: pick(['#ffffff', '#ffffff', '#e8f1ff']), g: 0.9, drag: 2.2, life: R(1.1, 1.7), sz: R(0.6, 0.8) }, 1.5, 4.5, 3),
    steam: (c, bu) => bu && Math.random() < 0.25 ? emit(c, bu, { k: 'bm', bm: 'gear', spin: 1, col: pick(c.P.bright.slice(0, 2)), g: 11, drag: 1.4, life: R(0.7, 1.1), sz: 0.8 }, 2.5, 5, 4) : emit(c, bu, { k: 'puff', col: pick(['#eef2f4', '#cfd6da', '#ffffff']), al: 0.45, g: -1.3, drag: 2, life: R(0.6, 1.1), sz: R(0.8, 1.4) }, 1, 3, 1.5),
    wood: (c, bu) => emit(c, bu, { k: 'spark', col: pick(c.P.light), g: 14, drag: 1.5, life: R(0.45, 0.8) }, 3, 8, 4),
    rock: (c, bu) => Math.random() < 0.75 ? emit(c, bu, { col: pick(c.P.cols.slice(0, 6)), g: 18, drag: 1.2, life: R(0.7, 1.1), sz: R(1, 1.6), bounce: 0.25 }, 2.5, 7, 5) : emit(c, bu, { k: 'puff', col: pick(c.P.light), al: 0.35, g: -0.3, drag: 2.5, life: R(0.5, 0.8), sz: R(0.8, 1.3) }, 1, 3, 1),
    bubble: (c, bu) => emit(c, bu, { k: 'bubble', col: pick(c.P.light), g: -1, drag: 2, life: R(0.8, 1.4), sz: R(1.2, 2) }, 1.5, 4, 2),
    paint: (c, bu) => emit(c, bu, { col: pick(c.P.vivid), g: 14, drag: 1, life: R(0.7, 1.1), sz: R(0.8, 1.1), land: 'splat', bounce: 0 }, 2.5, 7, 4.5),
    slice: (c, bu) => emit(c, bu, { k: 'slice', col: pick(['#ff2a6d', '#05d9e8', '#ffffff', c.P.main]), g: 0, drag: 6, life: R(0.15, 0.35), w: R(1.5, 4), sz: 1 }, 1, 4, 1),
    bar: (c, bu) => emit(c, bu, { k: 'bar', col: pick(SUNSET), g: -1.2, drag: 2.5, life: R(0.5, 0.9), w: R(2, 4), sz: 1 }, 1, 3.5, 2)
  };
  // Cada tipo: estela (tr), lo que suelta (em) al moverse, cuánto (rate) y quieto o pegado al pie (idle, por segundo)
  const SPEC = {
    estela: { tr: 'pix', burst: 'tile2' },
    oro: { tr: 'pix', em: 'glint', idle: 3, rate: 0.4, burst: 'coin' },
    brillo: { tr: 'pix', em: 'glint', idle: 2, rate: 0.4 },
    polvo: { em: 'dust', rate: 0.8 },
    arena: { em: 'grain', rate: 1 },
    neon: { tr: 'neon', em: 'neon', rate: 0.4 },
    hojas: { em: 'leaf', idle: 0.8, rate: 0.55 },
    flores: { em: 'petal', idle: 1.2, rate: 0.6 },
    cuadros: { tr: 'checker', burst: 'tile2' },
    mosaico: { em: 'tile', rate: 0.7 },
    corazones: { em: 'heart', idle: 1.2, rate: 0.5 },
    espiral: { tr: 'helix', twist: 3, burst: 'tile2', orbit: 1 },
    tigre: { tr: 'stripes', burst: 'tile2', claw: 1 },
    rayas: { tr: 'stripes', burst: 'tile2' },
    roca: { em: 'rock', rate: 0.6 },
    circuito: { tr: 'pix', em: 'bit', idle: 1.5, rate: 0.5 },
    lava: { em: 'lava', idle: 1.5, rate: 0.6 },
    brasas: { em: 'ember', idle: 5, rate: 0.8 },
    agua: { em: 'drop', rate: 0.55 },
    joya: { tr: 'pix', em: 'gem', idle: 1.5, rate: 0.45 },
    vidriera: { em: 'glass', rate: 0.55 },
    lunares: { em: 'dot', rate: 0.45 },
    dual: { tr: 'helix', twist: 1, burst: 'tile2' },
    ondas: { ripple: 1, burst: 'tile2', rings: 1 },
    confeti: { em: 'confetti', rate: 0.5 },
    calabaza: { em: 'bat', idle: 0.5, rate: 0.25 },
    nieve: { em: 'snow', idle: 2, rate: 0.45 },
    glitch: { tr: 'glitch', burst: 'slice' },
    vapor: { em: 'steam', idle: 2, rate: 0.35 },
    madera: { em: 'wood', rate: 0.7 },
    burbujas: { em: 'bubble', idle: 0.8, rate: 0.4 },
    atardecer: { tr: 'scan', burst: 'bar' },
    pintura: { em: 'paint', rate: 0.45 }
  };

  // ------------------------------------------------------------ Lanzadores
  PP._bxCtx = function () {
    const P = palette(this._bxBI()); if (!P) return null;
    const B = st(this), H = B.hist, b = this.ball, h0 = H.length > 2 ? H[H.length - 3] : null;
    return { B, b, P, vx: h0 ? (b.x - h0[0]) / 0.05 : 0, vy: h0 ? (b.y - h0[1]) / 0.05 : 0 };
  };
  /** Ráfaga del efecto propio del balón (n partículas). */
  PP._bxBurst = function (fx, n) {
    const S = SPEC[fx], c = this._bxCtx(); if (!S || !c) return;
    const f = EM[S.burst || S.em] || EM.tile2;
    for (let j = 0; j < n; j++) add(c.B, f(c, true));
    if (S.rings) for (let q = 0; q < 4; q++) this._bxRing(0.5 + q * 0.06, 1.2 + q * 1.1 + n * 0.06, [c.P.pair[q % 2]], { delay: q * 0.06, dots: 1.6 });
    if (S.orbit) for (let j = 0; j < 18; j++) add(c.B, base(c.b, { k: 'orbit', cx: c.b.x, cy: c.b.y, r: 0.3, dr: R(2, 4) * (n / 24 + 0.4), ang: j / 18 * 6.283, w: 7, g: 0, life: R(0.5, 0.8), col: c.P.pair[j % 2] }));
    if (S.claw) for (let q = -1; q <= 1; q++) add(c.B, base(c.b, { k: 'slash', off: q, ang: -0.9, len: 2.2 + n * 0.04, g: 0, drag: 0, life: 0.45, col: c.P.main }));
    if (fx === 'glitch') this._bxFlash(0.08, 0.12);
  };
  /** Píxeles del balón que salen disparados (n), con su color de verdad y desde su sitio en el dibujo. */
  PP._bxSprite = function (n, sp, up) {
    const B = st(this), b = this.ball, P = palette(this._bxBI()); if (!P || !P.px.length) return;
    const br = this._bxBr(), k = br * 2.3 / 32 / this.s;   // metros por píxel del dibujo
    const step = Math.max(1, Math.floor(P.px.length / n));
    for (let j = Math.floor(Math.random() * step); j < P.px.length; j += step) {
      const [x, y, col] = P.px[j], ox = (x - 15.5) * k, oy = (y - 15.5) * k, d = Math.hypot(ox, oy) || 1, v = R(sp * 0.45, sp);
      add(B, base(b, { x: b.x + ox, y: b.y + oy, vx: ox / d * v + R(-1, 1), vy: oy / d * v * 0.7 + R(-1, 1), vz: R(up * 0.4, up), g: 13, life: R(0.7, 1.4), col }));
    }
  };
  /** Trozos del dibujo del balón (5 × 5 píxeles) que vuelan girando. */
  PP._bxChunks = function (n, sp, up) {
    const B = st(this), b = this.ball, P = palette(this._bxBI()); if (!P || !P.cv || !P.chunks.length) return;
    for (let j = 0; j < n; j++) {
      const [cx, cy] = pick(P.chunks), a = R(0, 6.283), v = R(sp * 0.4, sp);
      add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(up * 0.5, up), g: 14, life: R(0.7, 1.2), k: 'chunk', cx, cy, rot: Math.floor(R(0, 4)), spin: R(8, 18) * (Math.random() < 0.5 ? -1 : 1), sz: R(1.4, 1.9) }));
    }
  };
  /** Chispas en línea (palo, rayo): rápidas y cortas. */
  PP._bxSparks = function (n, sp, cols, dirx) {
    const B = st(this), b = this.ball;
    for (let j = 0; j < n; j++) {
      const a = dirx != null ? Math.atan2(R(-1, 1), -dirx) + R(-1.1, 1.1) : R(0, 6.283), v = R(sp * 0.5, sp);
      add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(0.5, 4), g: 16, drag: 2.6, life: R(0.25, 0.5), k: 'spark', col: pick(cols) }));
    }
  };
  PP._bxRing = function (dur, r1, cols, o) { const b = this.ball; st(this).rings.push(Object.assign({ x: b.x, y: b.y, z: b.z, t: 0, dur, r1, cols }, o || {})); };
  PP._bxStar = function (dur, size, cols) { const b = this.ball; st(this).stars.push({ x: b.x, y: b.y, z: b.z, t: 0, dur, size, cols }); };
  PP._bxFlash = function (dur, a) { if (!reduced()) st(this).flashes.push({ t: 0, dur, a }); };
  PP._bxShake = function (dur, amp) { if (!reduced()) { const B = st(this); if (!B.shake || B.shake.amp * (1 - B.shake.t / B.shake.dur) < amp) B.shake = { t: 0, dur, amp }; } };
  /** Desplazamiento de cámara del temblor (en metros, a saltos de píxel entero). */
  PP._bxShakeOff = function () {
    const B = this._bx, S = B && B.shake; if (!S || !this.s) return null;
    const k = 1 - S.t / S.dur; if (k <= 0) return null;
    const a = S.amp * k * k;
    return [Math.round(R(-a, a)) / this.s, Math.round(R(-a, a)) / this.s];
  };

  /** Lo propio de los efectos de siempre en los momentos (1 = gol, menos = chut). */
  PP._bxTheme = function (fx, pw) {
    const B = st(this), b = this.ball, P = palette(this._bxBI()) || { light: ['#ffffff'], main: '#ffffff', bright: ['#ffffff'] };
    const n = Math.round(32 * pw), L = P.light, M = P.main;
    switch (fx) {
      case 'fuego':
        for (let j = 0; j < n; j++) { const a = R(0, 6.283), v = R(0.5, 4) * (0.6 + pw); add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(2, 6) * pw + 1, g: -2.5, drag: 2, life: R(0.5, 1), k: 'flame', ramp: RAMP_LAVA, sz: R(1, 1.8) })); }
        break;
      case 'hielo':
        for (let j = 0; j < Math.round(n * 0.6); j++) { const a = R(0, 6.283), v = R(2, 7) * pw + 1; add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(2, 7) * pw + 1, g: 15, life: R(0.9, 1.5), k: 'xtal', col: pick(['#ffffff', '#c5f8fe', ...L]), sz: R(1, 1.4), bounce: 0 })); }
        break;
      case 'rayo': {
        if (pw >= 0.7) {
          const sx = b.x + R(-6, 6), pts = [], N = 9;
          for (let j = 0; j <= N; j++) { const u = j / N; pts.push([sx + (b.x - sx) * u + (j && j < N ? R(-1.6, 1.6) : 0), b.y - 34 * (1 - u) + (j && j < N ? R(-0.8, 0.8) : 0)]); }
          B.bolts.push({ pts, t: 0, dur: 0.38, col: M });
          this._bxFlash(0.22, 0.35);
        }
        this._bxSparks(Math.round(n * 0.7), 12 * (0.5 + pw), ['#ffffff', M, lighten(M, 0.5)]);
        break;
      }
      case 'galaxia':
        for (let j = 0; j < Math.round(n * 0.7); j++) { const a = R(0, 6.283), v = R(1, 5) * pw + 0.5; add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(0, 3) * pw, g: 1.5, drag: 1.6, life: R(0.9, 1.8), k: 'twinkle', col: pick(['#ffffff', '#ffffff', '#ffe9a8', ...L]), sz: R(1, 1.5) })); }
        break;
      case 'arcoiris':
        for (let q = 0; q < (pw >= 0.7 ? 6 : 3); q++) this._bxRing(0.5 + q * 0.06, (1.6 + q * 0.6) * (0.4 + pw * 0.6), [`hsl(${q * 60} 95% 62%)`], { delay: q * 0.05, dots: 1.6 });
        break;
      case 'fantasma':
        for (let j = 0; j < (pw >= 0.7 ? 5 : 2); j++) { const a = R(0, 6.283), v = R(0.8, 2.2); add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: R(1.5, 3), g: -0.6, drag: 1.2, life: R(1.1, 1.7), k: 'ghost', sz: R(0.6, 0.9) })); }
        break;
      case 'toxico':
        for (let j = 0; j < Math.round(n * 0.45); j++) { const a = R(0, 6.283), v = R(0.5, 3.5) * pw + 0.4; add(B, base(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: R(1, 3), g: -1.4, drag: 2, life: R(0.7, 1.4), k: 'bubble', col: pick(L.concat([M])), sz: R(1.4, 2.4) })); }
        break;
      case 'vacio':
        for (let j = 0; j < Math.round(n * 0.7); j++) { const a = R(0, 6.283), r = R(2, 4) * (0.5 + pw * 0.5); add(B, base(b, { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r * 0.7, z: b.z + R(0, 1.2), vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 2.1, g: 0, drag: 0, life: 0.32, col: pick(['#0b0614', '#2a1145', M]), sz: R(1, 1.4) })); }
        this._bxRing(0.6, 3 * pw + 1, ['#0b0614', '#0b0614', M], { delay: 0.28, dots: 2.5 });
        break;
      default:
    }
  };

  // ------------------------------------------------------------ Momentos
  /** Gol: el balón suelta sus píxeles y su efecto. Sin taparlo: todo sale hacia fuera y por debajo. */
  PP._bxGoal = function () {
    const P = palette(this._bxBI()), L = P ? P.bright : ['#ffffff'], fx = this._bxFxName(), M = (P && P.main) || '#ffffff';
    this._bxSprite(56, 11, 6);
    this._bxChunks(5, 8, 5);
    this._bxStar(0.28, 1.5, ['#ffffff', L[0] || '#ffffff', M]);
    this._bxRing(0.6, 6, [M, '#ffffff'], { dots: 1.6 });
    if (OLD.has(fx)) this._bxTheme(fx, 0.8); else this._bxBurst(fx, 24);
    this._bxFlash(0.12, 0.2);
    this._bxShake(0.35, Math.max(3, this.s * 0.3));
  };
  /** Palo: chispas y temblor corto. */
  PP._bxPost = function () {
    const b = this.ball, dirx = b.x > 52 ? 1 : -1;
    this._bxSparks(22, 16, ['#ffffff', '#fff2a8', '#ffd23f', '#ffffff'], dirx);
    this._bxSprite(14, 6, 4);
    this._bxStar(0.22, 1.2, ['#ffffff', '#fff2a8', '#ffd23f']);
    this._bxShake(0.2, Math.max(2, this.s * 0.18));
  };
  /** Parada o balón bloqueado. */
  PP._bxSave = function (small) {
    const P = palette(this._bxBI()) || { main: '#ffffff' }, fx = this._bxFxName();
    this._bxSprite(small ? 10 : 18, small ? 5 : 7, small ? 3 : 4);
    this._bxStar(0.2, small ? 0.8 : 1.1, ['#ffffff', '#ffffff', P.main]);
    if (!OLD.has(fx)) this._bxBurst(fx, small ? 4 : 8);
  };
  /** Chut fuerte (pw 0..1): destello y el efecto del balón. */
  PP._bxKick = function (pw) {
    const B = st(this), b = this.ball, P = palette(this._bxBI()), G = ground(this), fx = this._bxFxName();
    this._bxStar(0.18 + pw * 0.06, 0.8 + pw * 0.5, ['#ffffff', P ? P.bright[0] : '#ffffff', P ? P.main : '#ffffff']);
    this._bxSprite(6 + Math.round(pw * 8), 4 + pw * 4, 2 + pw * 2);
    if (b.z < 0.4) for (let j = 0; j < 5 + Math.round(pw * 5); j++) { const a = R(0, 6.283), v = R(1, 3.5); add(B, base(b, { z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: R(1.5, 4), g: 14, life: R(0.35, 0.7), col: pick(G), sz: R(0.8, 1.2) })); }
    if (OLD.has(fx)) this._bxTheme(fx, 0.3 + pw * 0.2); else this._bxBurst(fx, 5 + Math.round(pw * 7));
  };
  /** Bote al caer desde alto. */
  PP._bxBounce = function (vz) {
    const B = st(this), b = this.ball, G = ground(this), n = Math.min(8, Math.round(vz * 1.2));
    for (let j = 0; j < n; j++) { const a = R(0, 6.283), v = R(0.6, 2.2); add(B, base(b, { z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: R(0.8, 2.4), g: 12, life: R(0.3, 0.55), col: pick(G), sz: 0.8 })); }
  };

  PP._bxBI = function () { return TL.Balls ? TL.Balls.selected() : 0; };
  PP._bxFxName = function () {
    const SF = this.superFx && this.superFx.until > this.t ? this.superFx : null;
    return SF ? SF.fx : TL.Balls ? TL.Balls.fx(this._bxBI()) : 'estela';
  };
  PP._bxBr = function () { const s = this.s || 4; return Math.max(2.6, 0.62 * s) * (1 + this.ball.z * 0.07); };
  /** ¿Este efecto lo dibuja este módulo? (los de siempre los dibuja js/pitch.js) */
  PP._bxOwn = function (fx) { return !!SPEC[fx]; };

  // ------------------------------------------------------------ Ganchos
  // Chut: tras golpear, si el balón sale fuerte y raso (los disparos)
  const kick0 = PP._kick;
  PP._kick = function (tx, ty, o) {
    const b = this.ball, had = b.path;
    kick0.call(this, tx, ty, o);
    const p = b.path;
    if (this.instant || !p || p === had || this.replay) return;
    const v = Math.hypot(p.tx - p.fx, p.ty - p.fy) / Math.max(0.05, p.T);
    if (v >= 22 && p.h <= 1.6) { try { this._bxKick(Math.min(1, (v - 22) / 30)); } catch (e) { /* el dibujo nunca rompe el partido */ } }
  };
  // Parada y balón bloqueado: cuando se ve la jugada
  const rev0 = PP._reveal;
  PP._reveal = function (e) {
    const o = e && e._orig ? e._orig : e, fresh = !!o && !o._shown;
    rev0.call(this, e);
    if (!fresh || this.instant) return;
    try {
      if (o.type === 'save' || o.type === 'penmiss') this._bxSave(false);
      else if (o.type === 'miss' && o.miss === 'blocked') this._bxSave(true);
    } catch (er) { /* nada */ }
  };

  // ------------------------------------------------------------ Cada fotograma (debajo del balón)
  PP._bxUnder = function (X, Y, s, br, BI, fx) {
    const B = st(this), b = this.ball, c = this.cx, Rp = this.replay;
    // Tiempo del dibujo: en la repetición, el suyo (va a cámara lenta y se congela)
    const now = Rp ? Rp.t : this.t;
    let dtG = B.lastT == null ? 0 : now - B.lastT;
    if (!(dtG > 0)) dtG = 0; else if (dtG > 0.1) dtG = 0.05;
    if (B.rp !== !!Rp) { B.hist.length = 0; B.z = b.z; B.vz = 0; }   // entra o sale la repetición: otra jugada
    B.lastT = now; B.rp = !!Rp;
    // Los efectos van al ritmo real (y a cámara lenta si la hay), no al del partido acelerado
    const dt = B.dt = dtG / Math.pow(this.speed || 1, 0.62);
    B.clock += dt;
    if (!this.instant) {
      if (!Rp) {
        if (this.netShake && this.netShake !== B.net) { B.net = this.netShake; this._bxGoal(); }
        if (this.postShake && this.postShake !== B.post) { B.post = this.postShake; this._bxPost(); }
      } else if (!Rp.an && Rp.mark && B.rpDone !== Rp && now >= Rp.mark) { B.rpDone = Rp; this._bxGoal(); }
      if (dtG > 0) {
        if (b.z <= 0.02 && B.z > 0.05 && B.vz < -3 && b.owner == null) this._bxBounce(-B.vz);
        B.vz = (b.z - B.z) / dtG; B.z = b.z;
      }
    }
    // Velocidad del balón (cada 1/40 s de juego)
    const free = b.owner == null && !!(Rp || b.path || b.roll);
    B.hAcc += dtG;
    if (B.hAcc >= 0.025) { B.hAcc = 0; B.hist.push([b.x, b.y, b.z]); if (B.hist.length > 7) B.hist.shift(); }
    if (!free && B.hist.length > 1) B.hist.splice(0, B.hist.length - 1);
    const H = B.hist, h0 = H.length > 2 ? H[H.length - 3] : null, sp = free && h0 ? Math.hypot(b.x - h0[0], b.y - h0[1]) / 0.05 : 0;
    const P = palette(BI), S = SPEC[fx];
    // Lo que va soltando el balón
    if (S && P && dt > 0 && !this.instant) {
      const rate = (S.em ? (sp > 5 ? Math.min(30, sp * 1.5) * (S.rate || 1) : 0) + (S.idle || 0) : 0);
      B.emAcc += rate * dt;
      if (B.emAcc >= 1) {
        const ctx = { B, b, P, vx: h0 && free ? (b.x - h0[0]) / 0.05 : 0, vy: h0 && free ? (b.y - h0[1]) / 0.05 : 0 };
        while (B.emAcc >= 1) { B.emAcc -= 1; add(B, EM[S.em](ctx, false)); }
      }
      if (S.ripple && sp > 5) { B.ripAcc += dt; if (B.ripAcc > 0.12) { B.ripAcc = 0; this._bxRing(0.45, 1, [P.pair[Math.floor(B.clock * 8) % 2]], { dots: 2, ground: true }); } }
    }
    const u = Math.max(2, Math.round(br * 0.4));
    c.save(); c.imageSmoothingEnabled = false;
    // Estela propia
    if (S && S.tr && P && free && sp > 7 && H.length > 2) this._bxTrail(S, P, X, Y, s, br, u, sp, BI);
    // Partículas, ondas, destellos y rayo
    this._bxDraw(X, Y, s, br, u);
    c.restore();
    c.globalAlpha = 1;
  };

  /** Estelas en píxeles: de dos colores, a cuadros, a rayas, en hélice, de neón, de atardecer o glitch. */
  PP._bxTrail = function (S, P, X, Y, s, br, u, sp, BI) {
    const c = this.cx, b = this.ball, H = this._bx.hist, t = this._bx.clock;
    const k0 = Math.min(1, (sp - 7) / 12);
    const pts = [[X(b.x), Y(b.y) - b.z * s * 0.9]];
    for (let j = H.length - 2; j >= 0; j--) pts.push([X(H[j][0]), Y(H[j][1]) - H[j][2] * s * 0.9]);
    if (S.tr === 'glitch') {
      // El balón se descompone en rojo y cian, con franjas que saltan
      const bx = pts[0][0], by = pts[0][1], w = Math.round(br * 2.3), off = Math.round(u * R(1, 2.5));
      for (const [col, dx] of [['#ff2a6d', -off], ['#05d9e8', off]]) { const sil = silhouette(BI, col); if (sil) { c.globalAlpha = 0.55 * k0; c.drawImage(sil, Math.round(bx - w / 2) + dx, Math.round(by - w / 2), w, w); } }
      for (let q = 0; q < 3; q++) { const [x, y] = pick(pts); c.globalAlpha = 0.7 * k0; c.fillStyle = pick(['#ff2a6d', '#05d9e8', '#ffffff']); c.fillRect(Math.round(x + R(-br * 2, br)), Math.round(y + R(-br, br)), Math.round(br * R(1.5, 3.5)), u); }
      c.globalAlpha = 1;
      return;
    }
    if (S.tr === 'scan') {
      // Barras horizontales de atardecer, cada vez más estrechas
      for (let j = 1; j < pts.length; j++) {
        const [x, y] = pts[j], f = j / pts.length, w = Math.round(br * (3.2 - f * 2.2));
        c.globalAlpha = 0.85 * (1 - f) * k0; c.fillStyle = SUNSET[(j + Math.floor(t * 6)) % SUNSET.length];
        c.fillRect(Math.round(x - w / 2), Math.round(y - u / 2), w, u);
        c.fillRect(Math.round(x - w * 0.35), Math.round(y + u), Math.round(w * 0.7), Math.max(1, Math.round(u / 2)));
      }
      c.globalAlpha = 1;
      return;
    }
    // Recorre la estela desde detrás del balón hasta la cola, a pasos de un píxel gordo
    let total = 0; for (let j = 1; j < pts.length; j++) total += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
    if (total < u * 3) return;
    const pair = P.pair, d0 = br * 0.7;
    let seg = 1, segD = 0, i = 0;
    for (let d = d0; d < total; d += u, i++) {
      while (seg < pts.length - 1 && d > segD + Math.hypot(pts[seg][0] - pts[seg - 1][0], pts[seg][1] - pts[seg - 1][1])) { segD += Math.hypot(pts[seg][0] - pts[seg - 1][0], pts[seg][1] - pts[seg - 1][1]); seg++; }
      const [ax, ay] = pts[seg - 1], [bx, by] = pts[seg], L = Math.hypot(bx - ax, by - ay) || 1, e = Math.min(1, (d - segD) / L);
      const x = ax + (bx - ax) * e, y = ay + (by - ay) * e, nx = -(by - ay) / L, ny = (bx - ax) / L, f = (d - d0) / (total - d0);
      const cell = (j, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x + nx * j * u - u / 2), Math.round(y + ny * j * u - u / 2), u, u); };
      switch (S.tr) {
        case 'pix': {   // estela de píxeles con los dos colores del balón, que se deshace en la cola
          const hw = Math.max(0, Math.round((1 - f) * br * 0.75 / u));
          for (let j = -hw; j <= hw; j++) { if (f > 0.4 && ((i + j) & 1)) continue; cell(j, pair[(Math.abs(j) + (i >> 1)) & 1], 0.75 * (1 - f) * k0); }
          break;
        }
        case 'checker': {   // a cuadros, como una bandera de llegada
          const hw = f > 0.6 ? 1 : 2;
          for (let j = -hw; j < hw; j++) cell(j + 0.5, pair[(i + j) & 1], 0.85 * (1 - f * 0.8) * k0);
          break;
        }
        case 'stripes': {   // rayas de sus dos colores, de través
          const hw = Math.max(0, Math.round((1 - f * 0.6) * br * 0.8 / u));
          for (let j = -hw; j <= hw; j++) cell(j, pair[(i >> 1) & 1], 0.8 * (1 - f) * k0);
          break;
        }
        case 'helix': {   // dos hilos de sus colores que se enroscan
          const o = Math.sin(i * 0.45 * (S.twist || 1) - t * 12) * br * 0.9 / u;
          cell(o, pair[0], (1 - f) * k0); cell(-o, pair[1], (1 - f) * k0);
          break;
        }
        case 'neon': {   // línea de luz: blanca en el centro, de su color alrededor
          const fl = 0.85 + 0.15 * Math.sin(t * 40);
          cell(0, '#ffffff', (1 - f) * fl * k0); cell(-1, P.main, 0.9 * (1 - f) * fl * k0); cell(1, P.main, 0.9 * (1 - f) * fl * k0);
          if (!(i & 1)) { cell(-2, P.main, 0.25 * (1 - f) * k0); cell(2, P.main, 0.25 * (1 - f) * k0); }
          break;
        }
        default:
      }
    }
    c.globalAlpha = 1;
  };

  /** Partículas, ondas, destellos de impacto y rayo (debajo del balón). */
  PP._bxDraw = function (X, Y, s, br, u) {
    const B = this._bx, c = this.cx, dt = B.dt || 0, P = palette(this._bxBI()), img = P && P.cv;
    const toS = q => [X(q.x), Y(q.y) - q.z * s * 0.9];
    if (B.shake) { B.shake.t += dt; if (B.shake.t >= B.shake.dur) B.shake = null; }
    // Ondas de píxeles
    for (let i = B.rings.length - 1; i >= 0; i--) {
      const g = B.rings[i]; g.t += dt;
      const tt = g.t - (g.delay || 0); if (tt < 0) continue;
      const k = tt / g.dur; if (k >= 1) { B.rings.splice(i, 1); continue; }
      const e = 1 - (1 - k) * (1 - k), r = (0.3 + e * g.r1) * s, n = Math.max(10, Math.round(6.283 * r / (u * (g.dots || 1.5)))), cx = X(g.x), cy = Y(g.y) - (g.ground ? 0 : g.z * s * 0.9);
      c.globalAlpha = (1 - k) * 0.85;
      for (let j = 0; j < n; j++) {
        const a = j / n * 6.283; c.fillStyle = g.cols[j % g.cols.length];
        c.fillRect(Math.round(cx + Math.cos(a) * r - u / 2), Math.round(cy + Math.sin(a) * r * 0.62 - u / 2), u, u);
      }
    }
    // Partículas
    for (let i = B.parts.length - 1; i >= 0; i--) {
      const q = B.parts[i]; q.a += dt;
      if (q.a >= q.life) { B.parts.splice(i, 1); continue; }
      if (dt && q.k !== 'splat') {
        if (q.k === 'orbit') { q.ang += q.w * dt; q.r += q.dr * dt; q.x = q.cx + Math.cos(q.ang) * q.r; q.y = q.cy + Math.sin(q.ang) * q.r * 0.62; }
        else {
          q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt;
          const dr = Math.max(0, 1 - q.drag * dt); q.vx *= dr; q.vy *= dr;
          if (q.sway) q.x += Math.sin(q.a * 5 + q.ph) * dt * 0.8;
        }
        if (q.z < 0) {
          if (q.k === 'xtal' && !q.broke && q.vz < -2) {   // el cristal se rompe en cuatro al caer
            q.broke = 1; q.life = Math.min(q.life, q.a + 0.2);
            for (let j = 0; j < 4; j++) { const a = j * 1.571 + 0.785; add(B, { x: q.x, y: q.y, z: 0, vx: Math.cos(a) * 2, vy: Math.sin(a) * 1.4, vz: 1.5, g: 12, drag: 3, a: 0, life: 0.3, sz: 0.7, col: q.col, k: 'px', bounce: 0 }); }
          }
          if (q.land && !q.landed) {
            q.landed = 1;
            if (q.land === 'splat') {   // la pintura se queda en el césped un rato
              q.k = 'splat'; q.z = 0; q.a = 0; q.life = R(2, 3);
              q.mask = []; for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const d = Math.hypot(xx, yy * 1.3); if (d < 1.2 || (d < 2.6 && Math.random() < 0.55)) q.mask.push([xx, yy]); }
              continue;
            }
            if (q.land === 'splash') { for (let j = 0; j < 3; j++) add(B, base(q, { z: 0, vx: R(-1.5, 1.5), vy: R(-1, 1), vz: R(1, 2.2), g: 12, life: 0.3, col: '#ffffff', sz: 0.6, k: 'px', land: null })); q.life = q.a; }
            if (q.land === 'smoke') { add(B, base(q, { z: 0, k: 'puff', col: '#4a3a36', al: 0.35, vx: 0, vy: 0, vz: 0.8, g: -0.8, drag: 2, life: 0.6, sz: 0.9, land: null, ramp: null })); q.life = q.a; }
          }
          q.z = 0; q.vz = q.vz < -1.5 && q.bounce ? -q.vz * q.bounce : 0;
          if (!q.vz) { q.vx *= 0.7; q.vy *= 0.7; }
        }
      }
      if (q.a >= q.life) continue;
      const k = 1 - q.a / q.life, [px, py] = toS(q), z = Math.max(1, Math.round(u * q.sz));
      const x = Math.round(px - z / 2), y = Math.round(py - z / 2), cell = Math.max(1, Math.round(u * 0.75 * q.sz));
      c.globalAlpha = Math.min(1, k * 1.8);
      switch (q.k) {
        case 'chunk': {
          if (!img) break;
          q.rot += (q.spin || 0) * dt;
          const w = Math.round(u * 2.2 * q.sz * (0.6 + 0.4 * k)), rq = Math.floor(q.rot) & 3;   // gira a saltos de 90°
          c.save(); c.translate(Math.round(px), Math.round(py)); c.rotate(rq * 1.5708);
          c.drawImage(img, q.cx, q.cy, 5, 5, -w / 2, -w / 2, w, w); c.restore();
          break;
        }
        case 'spark': {
          c.fillStyle = q.col;
          const sx = q.vx * s * 0.03, sy = q.vy * s * 0.03 - q.vz * s * 0.027, m = Math.max(1, Math.round(Math.hypot(sx, sy) / u));
          for (let j = 0; j < Math.min(4, m); j++) c.fillRect(Math.round(px - sx * j / m), Math.round(py - sy * j / m), u, u);
          break;
        }
        case 'flame': {
          const ramp = q.ramp, ci = Math.min(ramp.length - 1, Math.floor((1 - k) * ramp.length));
          c.fillStyle = ramp[ci]; const zf = Math.max(1, Math.round(z * (0.5 + k * 0.7)));
          c.fillRect(Math.round(px - zf / 2), Math.round(py - zf / 2), zf, zf);
          break;
        }
        case 'xtal': {   // cruz de hielo con centro blanco
          c.fillStyle = q.col; const a = Math.max(1, Math.round(z * 0.6));
          c.fillRect(x - a, y, a, a); c.fillRect(x + a, y, a, a); c.fillRect(x, y - a, a, a); c.fillRect(x, y + a, a, a);
          c.fillStyle = '#ffffff'; c.fillRect(x, y, a, a);
          break;
        }
        case 'twinkle': {   // estrella de cuatro puntas que parpadea
          const on = Math.sin(q.a * 14 + q.ph) > -0.2; c.fillStyle = q.col;
          c.fillRect(x, y, z, z);
          if (on) { c.fillRect(x - z, y, z, z); c.fillRect(x + z, y, z, z); c.fillRect(x, y - z, z, z); c.fillRect(x, y + z, z, z); }
          break;
        }
        case 'confetti': {   // papelito que gira (cambia de ancho)
          const w = Math.max(1, Math.round(z * Math.abs(Math.cos(q.a * 9 + q.ph)) * 1.4)); c.fillStyle = q.col;
          c.fillRect(Math.round(px - w / 2), y, w, z);
          break;
        }
        case 'bubble': {   // burbuja de borde que revienta en cuatro gotas
          c.fillStyle = q.col; const rr = Math.max(2, Math.round(z * (0.8 + (1 - k) * 0.5)));
          if (k > 0.18) { c.fillRect(x - rr, y, u, u); c.fillRect(x + rr, y, u, u); c.fillRect(x, y - rr, u, u); c.fillRect(x, y + rr, u, u); c.fillRect(x - rr + u, y - rr + u, u, u); c.fillRect(x + rr - u, y - rr + u, u, u); c.fillRect(x - rr + u, y + rr - u, u, u); c.fillRect(x + rr - u, y + rr - u, u, u); c.fillStyle = '#ffffff'; c.fillRect(x - Math.round(rr / 2), y - Math.round(rr / 2), u, u); }
          else { const d = rr + Math.round((0.18 - k) * 30); c.fillRect(x - d, y - d, u, u); c.fillRect(x + d, y - d, u, u); c.fillRect(x - d, y + d, u, u); c.fillRect(x + d, y + d, u, u); }
          break;
        }
        case 'ghost': {   // el balón en fantasma que sube ondulando
          const sil = silhouette(this._bxBI(), '#e8fff0'); if (!sil) break;
          const w = Math.round(br * 2.3 * q.sz), wob = Math.round(Math.sin(q.a * 6 + q.ph) * u);
          c.globalAlpha = Math.min(0.5, k * 0.8); c.drawImage(sil, Math.round(px - w / 2) + wob, Math.round(py - w / 2), w, w);
          break;
        }
        case 'bm': {   // dibujito: hoja, pétalo, corazón, murciélago, gota, copo, engranaje, triángulo, 0 y 1
          if (q.flick && Math.sin(q.a * 30 + q.ph) < -0.5) break;
          let name = q.bm, flip = false;
          if (q.flap) name = Math.floor(q.a * 9 + q.ph) & 1 ? 'bat0' : 'bat1';
          if (q.flut) flip = !!(Math.floor(q.a * 5 + q.ph) & 1);
          if (q.spin && name.slice(0, 3) === 'tri') name = 'tri' + (Math.floor(q.a * 8 + q.ph) & 3);
          c.fillStyle = q.ramp ? q.ramp[Math.min(q.ramp.length - 1, Math.floor((1 - k) * q.ramp.length))] : q.col;
          bitmap(c, name, px, py, cell, flip);
          if (name === 'drop' && !q.ramp) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(px - cell / 2), Math.round(py - cell * 1.5), cell, cell); }
          break;
        }
        case 'puff': {   // nubecilla (polvo, vapor, humo) que crece y se deshace
          const rr = Math.max(u, Math.round(u * q.sz * (1 + (1 - k) * 1.6)));
          c.globalAlpha = (q.al || 0.4) * Math.min(1, k * 2); c.fillStyle = q.col;
          for (let yy = -rr; yy <= rr; yy += u) { const hw = Math.floor(Math.sqrt(Math.max(0, rr * rr - yy * yy)) / u) * u; c.fillRect(Math.round(px - hw), Math.round(py + yy), hw * 2 || u, u); }
          break;
        }
        case 'splat': {   // mancha de pintura en el césped
          c.globalAlpha = 0.85 * Math.min(1, k * 3); c.fillStyle = q.col;
          for (const [xx, yy] of q.mask) c.fillRect(Math.round(px + xx * u - u / 2), Math.round(py + yy * u - u / 2), u, u);
          break;
        }
        case 'slash': {   // zarpazo: tres arañazos que se dibujan de golpe
          const grow = Math.min(1, q.a / (q.life * 0.25)), L2 = q.len * s * grow, ca = Math.cos(q.ang), sa = Math.sin(q.ang);
          const ox = px + -sa * q.off * u * 2.5, oy = py + ca * q.off * u * 2.5, m = Math.max(1, Math.round(L2 / u));
          c.fillStyle = q.a < q.life * 0.3 ? '#ffffff' : q.col;
          for (let j = 0; j <= m; j++) { const tt = j / m - 0.5; c.fillRect(Math.round(ox + ca * tt * L2), Math.round(oy + sa * tt * L2), u, u); }
          break;
        }
        case 'bar': {   // barra de atardecer que sube
          const w = Math.round(u * 3 * q.w * (0.5 + 0.5 * k)); c.fillStyle = q.col;
          c.fillRect(Math.round(px - w / 2), y, w, u);
          break;
        }
        case 'slice': {   // franja glitch que salta de lado
          const w = Math.round(u * 3 * q.w); c.fillStyle = q.col;
          c.fillRect(Math.round(px - w / 2 + R(-u, u) * 2), y, w, u);
          break;
        }
        default: c.fillStyle = q.col; c.fillRect(x, y, z, z);
      }
    }
    // Destellos de impacto: estrella de píxeles en tres fotogramas, que empieza fuera del balón
    for (let i = B.stars.length - 1; i >= 0; i--) {
      const S = B.stars[i]; S.t += dt; const k = S.t / S.dur; if (k >= 1) { B.stars.splice(i, 1); continue; }
      const f = k < 0.34 ? 0 : k < 0.67 ? 1 : 2, x = Math.round(X(S.x)), y = Math.round(Y(S.y) - S.z * s * 0.9), w = u;
      const len = Math.round((f === 0 ? 3 : f === 1 ? 5 : 4) * S.size), gap = Math.max(2, Math.round(br / u));
      c.globalAlpha = f === 2 ? 0.55 : 0.95;
      for (let d = gap; d <= gap + len; d++) {
        const dd = d - gap;
        c.fillStyle = dd < len * 0.45 ? S.cols[0] : dd < len * 0.8 ? S.cols[1] : S.cols[2];
        c.fillRect(x - w / 2 + d * u, y - w / 2, w, w); c.fillRect(x - w / 2 - d * u, y - w / 2, w, w);
        c.fillRect(x - w / 2, y - w / 2 + d * u * 0.8, w, w); c.fillRect(x - w / 2, y - w / 2 - d * u * 0.8, w, w);
        if (dd <= len * 0.5) { const q = d * u * 0.7; c.fillRect(x - u / 2 + q, y - u / 2 + q * 0.8, u, u); c.fillRect(x - u / 2 - q, y - u / 2 + q * 0.8, u, u); c.fillRect(x - u / 2 + q, y - u / 2 - q * 0.8, u, u); c.fillRect(x - u / 2 - q, y - u / 2 - q * 0.8, u, u); }
      }
    }
    // Rayo que baja del cielo
    for (let i = B.bolts.length - 1; i >= 0; i--) {
      const Bo = B.bolts[i]; Bo.t += dt; const k = Bo.t / Bo.dur; if (k >= 1) { B.bolts.splice(i, 1); continue; }
      if (Math.floor(Bo.t * 30) % 3 === 2) continue;   // parpadea
      for (const [col, w] of [[Bo.col, u * 2], ['#ffffff', u]]) {
        c.fillStyle = col; c.globalAlpha = 1 - k * 0.6;
        for (let j = 1; j < Bo.pts.length; j++) {
          const [x0, y0] = Bo.pts[j - 1], [x1, y1] = Bo.pts[j], X0 = X(x0), Y0 = Y(y0), X1 = X(x1), Y1 = Y(y1), m = Math.max(1, Math.round(Math.hypot(X1 - X0, Y1 - Y0) / u));
          for (let q = 0; q <= m; q++) c.fillRect(Math.round(X0 + (X1 - X0) * q / m - w / 2), Math.round(Y0 + (Y1 - Y0) * q / m - w / 2), w, w);
        }
      }
    }
    c.globalAlpha = 1;
  };

  /** Encima de todo: solo el fogonazo del gol (muy corto). */
  PP._bxOver = function () {
    const B = this._bx; if (!B) return;
    const c = this.cx, dt = B.dt || 0;
    for (let i = B.flashes.length - 1; i >= 0; i--) {
      const F = B.flashes[i]; F.t += dt; const k = F.t / F.dur; if (k >= 1) { B.flashes.splice(i, 1); continue; }
      c.fillStyle = `rgb(255 255 255 / ${(F.a * (k < 0.5 ? 1 : 0.4)).toFixed(3)})`; c.fillRect(0, 0, this.w, this.h);
    }
  };
  /** Al cortar: fuera lo que quedaba en el aire. */
  PP._bxClear = function () { const B = this._bx; if (B) { B.parts.length = B.rings.length = B.stars.length = B.bolts.length = B.flashes.length = B.hist.length = 0; B.shake = null; } };
  TL.BallFX = { palette, SPEC };
})();
