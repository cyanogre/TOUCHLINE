/* TOUCHLINE — efectos del balón sacados de su propio pixel art.
 *
 * Cada balón tiene su efecto según lo que dibuja (assets/balones.png; el tipo lo dice TL.Balls.fx):
 * la calabaza suelta murciélagos, el de agua salpica gotas, el de pintura deja manchas en el césped, el del
 * circuito suelta unos y ceros, el de corazones corazones, el de camuflaje hojas, el de vapor nubecillas y algún
 * engranaje, la cebra y el bastón de caramelo dejan rayas, los de cuadros una estela a cuadros, el de neón una
 * línea de luz, el glitch se descompone en rojo y cian… Los colores salen de los píxeles del propio balón, así
 * que cada uno salpica con los suyos. Los de colores de equipo dejan un cometa de su color.
 * Los efectos de siempre (fuego, hielo, rayo, galaxia, arcoíris, fantasma, tóxico, agujero negro) también van en
 * píxeles: llamarada, rayo quebrado, franjas de arcoíris, cometa negro… En un supertiro mandan sus colores.
 *
 * Momentos (todos los balones): chut fuerte (destello y su efecto), gol (el balón suelta sus píxeles y su
 * efecto, una onda de choque, brillos, un fogonazo corto y la cámara tiembla un poco), palo (chispas), parada
 * y bote.
 * Vista previa: TL.BallFX.preview(lienzo, balón) lo enseña en bucle en la hoja de elegir balón.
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
  // Los efectos de siempre: en los momentos llevan además lo suyo (_bxTheme: el rayo cae del cielo, el arcoíris hace ondas…)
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
    // (el contorno oscuro no cuenta si hay otro color de verdad: el bastón de caramelo es rojo y blanco, no blanco y negro)
    const cand = (top.length > 1 ? top : cols).slice(0, 8), real = cand.filter(h => lum(h) > 0.25 && dist(h, c1) > 120);
    const c2 = (real.length ? real : cand).reduce((m, h) => (dist(h, c1) > dist(m, c1) ? h : m), c1);
    const pair = lum(c1) >= lum(c2) ? [c1, c2 === c1 ? lighten(c1, 0.6) : c2] : [c2, c1];
    const vivid = cols.filter(h => satOf(h) > 0.45 && lum(h) > 0.2 && cnt[h] >= 3).slice(0, 6);
    // Zonas del dibujo con chicha para los trozos (5 × 5 casi enteros)
    const solid = new Set(px.map(p => p[0] + ',' + p[1]));
    const chunks = [];
    for (let y = 2; y <= 25; y += 3) for (let x = 2; x <= 25; x += 3) {
      let n = 0; for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 5; xx++) if (solid.has((x + xx) + ',' + (y + yy))) n++;
      if (n >= 22) chunks.push([x, y]);
    }
    // Los píxeles que salpican: sin los muy oscuros (en el césped parecen tierra), salvo en los balones oscuros
    const pxl = px.filter(p => lum(p[2]) > 0.2);
    return (PAL[i] = { cv, px, pxl: pxl.length >= px.length * 0.3 ? pxl : px, cols, light, main, bright, pair, vivid: vivid.length ? vivid : light, chunks });
  }
  // Paleta de un supertiro: sus dos colores mandan mientras dura (el dibujo del balón sigue siendo el suyo)
  const SPAL = {};
  function superPal(a, b, P) {
    const k = a + (b || ''); if (SPAL[k]) return SPAL[k];
    b = b || lighten(a, 0.5);
    const light = [lighten(a, 0.2), lum(b) > 0.24 ? b : lighten(a, 0.55), lighten(a, 0.5), lighten(b, 0.3)];
    return (SPAL[k] = Object.assign({}, P || {}, { main: a, pair: lum(a) >= lum(b) ? [a, b] : [b, a], light, bright: light.slice().sort((x, y) => lum(y) - lum(x)), vivid: [a, lighten(a, 0.3)], cols: [a, b, lighten(a, 0.3)] }));
  }
  /** Disco de píxeles (halos y brillos), en filas de u. */
  function pdisc(c, cx, cy, r, u) {
    for (let yy = -r; yy <= r; yy += u) { const hw = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy)) / u) * u; if (hw) c.fillRect(Math.round(cx - hw), Math.round(cy + yy - u / 2), hw * 2, u); }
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
    // x: color; o: brillo (o los ojos del murciélago)
    heart: ['.x.x.', 'xoxxx', 'xxxxx', '.xxx.', '..x..'],
    leaf: ['..xxx', '.xxox', 'xxox.', 'xox..', 'x....'],
    petal: ['.x.', 'xox', '.x.'],
    bat0: ['x.....x', 'xx.x.xx', '.xoxox.', '...x...'],
    bat1: ['.......', '.xx.xx.', 'xxoxoxx', 'x..x..x'],
    b0: ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'],
    b1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
    drop: ['.x.', '.x.', 'xox', 'xxx', '.x.'],
    flake: ['..x..', 'x.x.x', '.xox.', 'x.x.x', '..x..'],
    gear: ['.x.x.', 'xxxxx', 'xo.xx', 'xxxxx', '.x.x.'],
    tri0: ['o..', 'xx.', 'xxx'], tri1: ['..o', '.xx', 'xxx'], tri2: ['xxo', '.xx', '..x'], tri3: ['oxx', 'xx.', 'x..'],
    dot: ['.xx.', 'xoxx', 'xxxx', '.xx.']
  };
  const BMC = {};
  for (const k in BM) { const rows = BM[k], cells = [], hi = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'x') cells.push([x, y]); else if (ch === 'o') hi.push([x, y]); })); BMC[k] = { w: rows[0].length, h: rows.length, cells, hi }; }
  const HI = {};
  const hiOf = col => HI[col] || (HI[col] = col && col[0] === '#' ? lighten(col, 0.6) : '#ffffff');
  /** Dibujito en píxeles: sombra oscura un píxel abajo a la derecha, el color y su brillo. */
  function bitmap(c, name, x, y, cell, flip, col, hi) {
    const B = BMC[name]; if (!B) return;
    const ox = Math.round(x - B.w * cell / 2), oy = Math.round(y - B.h * cell / 2), d = Math.max(1, cell >> 1);
    const X0 = cx => ox + (flip ? B.w - 1 - cx : cx) * cell;
    c.fillStyle = 'rgb(10 14 20 / 0.45)';
    for (const [cx, cy] of B.cells) c.fillRect(X0(cx) + d, oy + cy * cell + d, cell, cell);
    for (const [cx, cy] of B.hi) c.fillRect(X0(cx) + d, oy + cy * cell + d, cell, cell);
    c.fillStyle = col;
    for (const [cx, cy] of B.cells) c.fillRect(X0(cx), oy + cy * cell, cell, cell);
    c.fillStyle = hi || hiOf(col);
    for (const [cx, cy] of B.hi) c.fillRect(X0(cx), oy + cy * cell, cell, cell);
  }

  // ------------------------------------------------------------ Estado
  function st(P) {
    return P._bx || (P._bx = { parts: [], rings: [], stars: [], bolts: [], flashes: [], hist: [], hAcc: 0, emAcc: 0, ripAcc: 0, clock: 0, shake: null, lastT: null, net: null, post: null, z: 0, vz: 0, rpDone: null, rp: false, dt: 0 });
  }
  const ground = P => {
    const wx = P.st && P.st.weather;
    return wx === 'nieve' ? ['#ffffff', '#e8f1ff', '#cfdcf0'] : wx === 'lluvia' || wx === 'temporal' ? ['#d6e8ff', '#ffffff', '#9fc4ec'] : ['#7fb04a', '#a6cd62', '#5d8f35', '#c8b487'];
  };
  const NOSH = { splat: 1, puff: 1, slice: 1, bar: 1, slash: 1, ghost: 1 };       // sin sombra en el suelo
  const GLOWK = { flame: 1, twinkle: 1, spark: 1, slice: 1, bar: 1 };              // dan luz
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
  const FIRE = ['#fff6c8', '#ffe066', '#ffb02e', '#ff7a1a', '#e2431c', '#9a2716', '#4a1a14'];
  const RAINBOW = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#5ee05a', '#4ab4ff', '#9a6aff'];
  const EM = {
    glint: (c, bu) => emit(c, bu, { k: 'twinkle', col: pick(c.P.bright.slice(0, 3).concat('#ffffff')), g: 0, drag: 3, life: R(0.35, 0.75), sz: R(0.8, 1.2) }, 2, 6, 2.5),
    coin: (c, bu) => Math.random() < 0.5 ? EM.glint(c, bu) : emit(c, bu, { k: 'confetti', col: pick(['#ffd23f', '#f5b72a', '#fff2a8']), g: 9, drag: 2, life: R(0.8, 1.3), sz: R(1.1, 1.5) }, 3, 7, 6),
    dust: (c, bu) => Math.random() < 0.6 ? emit(c, bu, { k: 'puff', col: pick(c.P.light), al: 0.4, g: -0.4, drag: 2.5, life: R(0.5, 0.9), sz: R(0.9, 1.5) }, 1.5, 4, 1) : EM.grain(c, bu),
    grain: (c, bu) => emit(c, bu, { col: pick(c.P.light), g: 13, drag: 1.5, life: R(0.45, 0.9), sz: R(0.6, 0.9) }, 3, 8, 4.5),
    neon: (c, bu) => emit(c, bu, { glow: 1, col: pick([c.P.main, '#ffffff', lighten(c.P.main, 0.5)]), g: 0, drag: 5, life: R(0.2, 0.4), sz: R(0.7, 1) }, 4, 9, 2),
    leaf: (c, bu) => emit(c, bu, { k: 'bm', bm: 'leaf', flut: 1, col: pick(c.P.light), g: 1.4, drag: 2.6, life: R(1, 1.6), sz: 1 }, 2, 5, 4),
    petal: (c, bu) => emit(c, bu, { k: 'bm', bm: 'petal', flut: 1, col: pick(c.P.vivid.concat(c.P.light.slice(0, 2))), g: 1, drag: 2.6, life: R(1, 1.7), sz: 1 }, 2, 5, 4),
    heart: (c, bu) => emit(c, bu, { k: 'bm', bm: 'heart', sway: 1, col: pick([c.P.main, lighten(c.P.main, 0.3), c.P.main]), g: -1.4, drag: 2.2, life: R(0.9, 1.3), sz: 1 }, 1.5, 4.5, 2.5),
    bit: (c, bu) => emit(c, bu, { k: 'bm', bm: Math.random() < 0.5 ? 'b0' : 'b1', flick: 1, glow: 1, col: pick(c.P.light.slice(0, 3)), g: 0, drag: 3, life: R(0.5, 0.9), sz: 1 }, 2, 6, 2),
    lava: (c, bu) => emit(c, bu, { k: 'bm', bm: 'drop', glow: 1, ramp: RAMP_LAVA, g: 12, drag: 1, life: R(0.8, 1.2), sz: 0.8, land: 'smoke', bounce: 0 }, 2, 6, 5),
    ember: (c, bu) => Math.random() < 0.8 ? emit(c, bu, { k: 'flame', ramp: RAMP_EMBER, g: -1.6, drag: 2, life: R(0.4, 0.9), sz: R(0.6, 1) }, 1.5, 5, 3) : emit(c, bu, { k: 'puff', col: '#3a3030', al: 0.3, g: -1.2, drag: 2, life: R(0.6, 1), sz: R(0.8, 1.2) }, 1, 2, 1),
    drop: (c, bu) => emit(c, bu, { k: 'bm', bm: 'drop', col: pick([c.P.light[0], '#ffffff', c.P.main, c.P.light[1] || '#ffffff']), g: 12, drag: 1, life: R(0.6, 1.1), sz: 0.8, land: 'splash', bounce: 0 }, 2.5, 7, 5),
    gem: (c, bu) => Math.random() < 0.35 ? EM.glint(c, bu) : emit(c, bu, { k: 'bm', bm: 'tri' + Math.floor(R(0, 4)), spin: 1, col: pick(c.P.light), g: 10, drag: 1.5, life: R(0.6, 1.1), sz: 0.9 }, 2, 6, 4),
    glass: (c, bu) => emit(c, bu, { k: 'bm', bm: 'tri' + Math.floor(R(0, 4)), spin: 1, col: pick(c.P.vivid), g: 10, drag: 1.4, life: R(0.6, 1.1), sz: 0.9 }, 2, 6, 4),
    tile: (c, bu) => emit(c, bu, { col: pick(c.P.light.concat(c.P.cols.slice(0, 3))), g: bu ? 11 : 0, drag: bu ? 1.6 : 6, life: bu ? R(0.7, 1.1) : R(0.35, 0.6), sz: R(1.1, 1.6), bounce: 0.2 }, 2.5, 7, 4),
    tile2: (c, bu) => emit(c, bu, { col: pick(c.P.pair), g: 11, drag: 1.6, life: R(0.6, 1), sz: R(1, 1.4), bounce: 0.2 }, 2.5, 7, 4),
    dot: (c, bu) => emit(c, bu, { k: 'bm', bm: 'dot', col: pick(c.P.light), g: bu ? 9 : 0, drag: bu ? 1.6 : 8, life: bu ? R(0.6, 1) : R(0.4, 0.7), sz: 0.8 }, 2.5, 6, 4),
    confetti: (c, bu) => emit(c, bu, { k: 'confetti', col: pick(c.P.vivid.concat(c.P.light)), g: 6, drag: 2.4, life: R(0.8, 1.4), sz: R(0.9, 1.3) }, 2.5, 7, 5),
    bat: (c, bu) => Math.random() < (bu ? 0.55 : 0.75) ? emit(c, bu, { k: 'bm', bm: 'bat', flap: 1, hi: '#ffd23f', col: pick(['#2a1238', '#1c1024', '#3d1f4f']), g: -0.8, drag: 0.6, life: R(1.1, 1.7), sz: 0.9 }, 2.5, 5, 2.5) : emit(c, bu, { k: 'flame', ramp: RAMP_EMBER, g: -1.4, drag: 2, life: R(0.4, 0.8), sz: 0.7 }, 1.5, 4, 2),
    snow: (c, bu) => emit(c, bu, { k: Math.random() < 0.4 ? 'bm' : 'px', bm: 'flake', sway: 1, col: pick(['#ffffff', '#ffffff', '#e8f1ff']), g: 0.9, drag: 2.2, life: R(1.1, 1.7), sz: R(0.6, 0.8) }, 1.5, 4.5, 3),
    steam: (c, bu) => bu && Math.random() < 0.25 ? emit(c, bu, { k: 'bm', bm: 'gear', spin: 1, col: pick(c.P.bright.slice(0, 2)), g: 11, drag: 1.4, life: R(0.7, 1.1), sz: 0.8 }, 2.5, 5, 4) : emit(c, bu, { k: 'puff', col: pick(['#eef2f4', '#cfd6da', '#ffffff']), al: 0.45, g: -1.3, drag: 2, life: R(0.6, 1.1), sz: R(0.8, 1.4) }, 1, 3, 1.5),
    wood: (c, bu) => emit(c, bu, { k: 'spark', col: pick(c.P.light), g: 14, drag: 1.5, life: R(0.45, 0.8) }, 3, 8, 4),
    rock: (c, bu) => Math.random() < 0.75 ? emit(c, bu, { col: pick(c.P.cols.slice(0, 6)), g: 18, drag: 1.2, life: R(0.7, 1.1), sz: R(1, 1.6), bounce: 0.25 }, 2.5, 7, 5) : emit(c, bu, { k: 'puff', col: pick(c.P.light), al: 0.35, g: -0.3, drag: 2.5, life: R(0.5, 0.8), sz: R(0.8, 1.3) }, 1, 3, 1),
    bubble: (c, bu) => emit(c, bu, { k: 'bubble', col: pick(c.P.light), g: -1, drag: 2, life: R(0.8, 1.4), sz: R(1.2, 2) }, 1.5, 4, 2),
    paint: (c, bu) => emit(c, bu, { col: pick(c.P.vivid), g: 14, drag: 1, life: R(0.7, 1.1), sz: R(0.8, 1.1), land: 'splat', bounce: 0 }, 2.5, 7, 4.5),
    slice: (c, bu) => emit(c, bu, { k: 'slice', col: pick(['#ff2a6d', '#05d9e8', '#ffffff', c.P.main]), g: 0, drag: 6, life: R(0.15, 0.35), w: R(1.5, 4), sz: 1 }, 1, 4, 1),
    bar: (c, bu) => emit(c, bu, { k: 'bar', col: pick(SUNSET), g: -1.2, drag: 2.5, life: R(0.5, 0.9), w: R(2, 4), sz: 1 }, 1, 3.5, 2),
    // Los de siempre
    fire: (c, bu) => Math.random() < 0.86 ? emit(c, bu, { k: 'flame', ramp: FIRE, g: -3.2, drag: 2.4, life: R(0.3, 0.6), sz: R(0.8, 1.4) }, 2, 6.5, 3) : emit(c, bu, { k: 'puff', col: '#3a3030', al: 0.26, g: -1.6, drag: 2, life: R(0.5, 0.9), sz: R(0.8, 1.2) }, 1, 2, 1),
    ice: (c, bu) => Math.random() < 0.55 ? emit(c, bu, { k: 'xtal', col: pick(['#ffffff', lighten(c.P.main, 0.5), c.P.main]), g: 9, drag: 1.5, life: R(0.6, 1.1), sz: R(0.8, 1.1), bounce: 0 }, 2, 6, 4) : emit(c, bu, { k: 'twinkle', col: pick(['#ffffff', lighten(c.P.main, 0.6)]), g: 0, drag: 4, life: R(0.3, 0.6), sz: R(0.7, 1) }, 2, 5, 2),
    zap: (c, bu) => { const q = emit(c, bu, { k: 'spark', col: pick(['#ffffff', '#ffffff', c.P.main, lighten(c.P.main, 0.5)]), g: 0, drag: 5, life: R(0.1, 0.24) }, 5, 12, 1); if (!bu) { const a = R(0, 6.283), v = R(4, 9); q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v * 0.7; } return q; },
    star: (c, bu) => emit(c, bu, { k: 'twinkle', col: pick(['#ffffff', '#ffffff', '#ffe9a8', c.P.main, lighten(c.P.main, 0.5)]), g: bu ? 2 : 0, drag: bu ? 1.8 : 5, life: R(0.7, 1.3), sz: R(0.7, 1.2) }, 2, 6, 2.5),
    prism: (c, bu) => emit(c, bu, { k: 'twinkle', col: pick(RAINBOW), g: bu ? 3 : 0, drag: bu ? 1.8 : 4, life: R(0.5, 1), sz: R(0.7, 1.1) }, 2, 6, 3),
    wisp: (c, bu) => Math.random() < (bu ? 0.4 : 0.15) ? emit(c, bu, { k: 'ghost', g: -0.7, drag: 1.4, life: R(0.9, 1.4), sz: R(0.55, 0.8) }, 0.8, 2.2, 2) : emit(c, bu, { k: 'puff', col: pick(['#e8fff0', '#cfeee0', lighten(c.P.main, 0.6)]), al: 0.35, g: -0.9, drag: 2, life: R(0.5, 0.9), sz: R(0.7, 1.1) }, 1, 2.5, 1),
    tox: (c, bu) => Math.random() < 0.62 ? emit(c, bu, { k: 'bubble', col: pick(c.P.light.slice(0, 3).concat(c.P.main)), g: -1.2, drag: 2, life: R(0.7, 1.2), sz: R(1, 1.8) }, 1.5, 4, 2) : emit(c, bu, { k: 'bm', bm: 'drop', col: c.P.main, g: 12, drag: 1, life: R(0.6, 1), sz: 0.7, land: 'splat', bounce: 0 }, 2, 5, 3),
    void: c => { const b = c.b, a = R(0, 6.283), r = R(1.2, 2.4); return base(b, { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r * 0.62, z: b.z + R(0, 0.6), vx: -Math.cos(a) * r * 2.8, vy: -Math.sin(a) * r * 1.8, g: 0, drag: 0, life: 0.34, col: pick(['#0b0614', '#2a1145', c.P.main, lighten(c.P.main, 0.4)]), sz: R(0.8, 1.2) }); }
  };
  // Cada tipo: estela (tr), lo que suelta (em) al moverse, cuánto (rate) y quieto o pegado al pie (idle, por segundo)
  const SPEC = {
    estela: { tr: 'pix', burst: 'tile2' },
    oro: { tr: 'pix', em: 'glint', idle: 3, rate: 0.4, burst: 'coin' },
    brillo: { tr: 'pix', em: 'glint', idle: 2, rate: 0.4 },
    polvo: { em: 'dust', rate: 0.8 },
    arena: { em: 'grain', rate: 1 },
    neon: { tr: 'neon', em: 'neon', rate: 0.4, aura: 1 },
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
    lava: { em: 'lava', idle: 1.5, rate: 0.6, aura: '#ff8a1e' },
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
    pintura: { em: 'paint', rate: 0.45 },
    // Los de siempre, en píxeles (en los momentos llevan además lo suyo: el rayo cae del cielo, el arcoíris hace ondas…)
    fuego: { tr: 'fire', em: 'fire', idle: 7, rate: 1, aura: '#ff8a1e' },
    hielo: { tr: 'pix', em: 'ice', idle: 1.5, rate: 0.6, aura: 1 },
    rayo: { tr: 'zap', em: 'zap', idle: 4, rate: 0.5 },
    galaxia: { tr: 'pix', em: 'star', idle: 2.5, rate: 0.8, body: '#5a46b8', hot: '#e0d4ff' },
    arcoiris: { tr: 'rainbow', em: 'prism', idle: 1, rate: 0.35 },
    fantasma: { em: 'wisp', idle: 1.2, rate: 0.5 },
    toxico: { em: 'tox', idle: 1.5, rate: 0.6 },
    vacio: { tr: 'void', em: 'void', idle: 5, rate: 0.6, aura: 'dark', body: '#8a4cff' }
  };

  // ------------------------------------------------------------ Lanzadores
  PP._bxCtx = function () {
    const P = this._bxPal(); if (!P) return null;
    const B = st(this), H = B.hist, b = this.ball, h0 = H.length > 2 ? H[H.length - 3] : null;
    return { B, b, P, vx: h0 ? (b.x - h0[0]) / 0.05 : 0, vy: h0 ? (b.y - h0[1]) / 0.05 : 0 };
  };
  /** Ráfaga del efecto propio del balón (n partículas). */
  PP._bxBurst = function (fx, n) {
    const S = SPEC[fx], c = this._bxCtx(); if (!S || !c) return;
    const f = EM[S.burst || S.em] || EM.tile2, ring = Math.max(6, Math.round(n * 0.5)), a0 = R(0, 6.283);
    let v0 = 0, vz0 = 0;
    for (let j = 0; j < n; j++) {
      const q = f(c, true);
      if (j < ring) {   // corona: todos a la misma velocidad, repartidos en círculo
        if (!j) { v0 = Math.hypot(q.vx, q.vy / 0.7) * 1.1 + 1; vz0 = q.vz; }
        const a = a0 + j / ring * 6.283; q.vx = Math.cos(a) * v0; q.vy = Math.sin(a) * v0 * 0.7; q.vz = vz0;
      }
      add(c.B, q);
    }
    if (S.rings) for (let q = 0; q < 4; q++) this._bxRing(0.5 + q * 0.06, 1.2 + q * 1.1 + n * 0.06, [c.P.pair[q % 2]], { delay: q * 0.06, dots: 1.6 });
    if (S.orbit) for (let j = 0; j < 18; j++) add(c.B, base(c.b, { k: 'orbit', cx: c.b.x, cy: c.b.y, r: 0.3, dr: R(2, 4) * (n / 24 + 0.4), ang: j / 18 * 6.283, w: 7, g: 0, life: R(0.5, 0.8), col: c.P.pair[j % 2] }));
    if (S.claw) for (let q = -1; q <= 1; q++) add(c.B, base(c.b, { k: 'slash', off: q, ang: -0.9, len: 2.2 + n * 0.04, g: 0, drag: 0, life: 0.45, col: c.P.main }));
    if (fx === 'glitch') this._bxFlash(0.08, 0.12);
  };
  /** Píxeles del balón que salen disparados (n), con su color de verdad y desde su sitio en el dibujo. */
  PP._bxSprite = function (n, sp, up) {
    const B = st(this), b = this.ball, P = palette(this._bxBI()); if (!P || !P.pxl.length) return;
    const br = this._bxBr(), k = br * 2.3 / 32 / this.s, L = P.pxl;   // metros por píxel del dibujo
    const step = Math.max(1, Math.floor(L.length / n));
    for (let j = Math.floor(Math.random() * step); j < L.length; j += step) {
      const [x, y, col] = L[j], ox = (x - 15.5) * k, oy = (y - 15.5) * k, d = Math.hypot(ox, oy) || 1, v = R(sp * 0.45, sp);
      add(B, base(b, { x: b.x + ox, y: b.y + oy, vx: ox / d * v + R(-1, 1), vy: oy / d * v * 0.7 + R(-1, 1), vz: R(up * 0.4, up), g: 13, life: R(0.7, 1.4), col, hot: 1 }));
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
    const B = st(this), b = this.ball, P = this._bxPal() || { light: ['#ffffff'], main: '#ffffff', bright: ['#ffffff'] };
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
    const P = this._bxPal(), L = P ? P.bright : ['#ffffff'], fx = this._bxFxName(), Sp = SPEC[fx];
    const M = (Sp && Sp.body && !(this.superFx && this.superFx.until > this.t) && Sp.body) || (P && P.main) || '#ffffff';
    this._bxSprite(56, 11, 6);
    this._bxChunks(5, 8, 5);
    this._bxStar(0.26, 1.2, ['#ffffff', L[0] || '#ffffff', M]);
    this._bxRing(0.4, 3, ['#ffffff', M], { solid: 1 });
    this._bxRing(0.6, 4.4, [M, lighten(M, 0.4)], { solid: 1, delay: 0.08 });
    const B = st(this), b = this.ball;   // brillos que suben y caen despacio
    for (let j = 0; j < 12; j++) add(B, base(b, { k: 'twinkle', vx: R(-3.5, 3.5), vy: R(-2.2, 2.2), vz: R(3, 6.5), g: 6, drag: 1.4, life: R(1, 1.6), col: pick(['#ffffff', '#ffffff', L[0] || '#ffffff', L[1] || M]), sz: R(0.8, 1.2) }));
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
    const P = this._bxPal() || { main: '#ffffff' }, fx = this._bxFxName();
    this._bxSprite(small ? 10 : 18, small ? 5 : 7, small ? 3 : 4);
    this._bxStar(0.2, small ? 0.8 : 1.1, ['#ffffff', '#ffffff', P.main]);
    if (!OLD.has(fx)) this._bxBurst(fx, small ? 4 : 8);
  };
  /** Chut fuerte (pw 0..1): destello y el efecto del balón. */
  PP._bxKick = function (pw) {
    const B = st(this), b = this.ball, P = this._bxPal(), G = ground(this), fx = this._bxFxName();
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
  /** Colores del momento: los del balón, o los del supertiro mientras dura. */
  PP._bxPal = function () {
    const P = palette(this._bxBI()), SF = this.superFx && this.superFx.until > this.t ? this.superFx : null;
    return SF && SF.c ? superPal(SF.c, SF.c2, P) : P;
  };
  PP._bxFxName = function () {
    const SF = this.superFx && this.superFx.until > this.t ? this.superFx : null;
    return SF ? SF.fx : TL.Balls ? TL.Balls.fx(this._bxBI()) : 'estela';
  };
  PP._bxBr = function () { const s = this.s || 4; return Math.max(2.6, 0.62 * s) * (1 + this.ball.z * 0.07); };
  /** ¿Este efecto lo dibuja este módulo? (todos los de SPEC; lo que no esté, lo sigue dibujando js/pitch.js) */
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
    if (B.hAcc >= 0.025) { B.hAcc = 0; B.hist.push([b.x, b.y, b.z]); if (B.hist.length > 10) B.hist.shift(); }
    if (!free && B.hist.length > 1) B.hist.splice(0, B.hist.length - 1);
    const H = B.hist, h0 = H.length > 2 ? H[H.length - 3] : null, sp = free && h0 ? Math.hypot(b.x - h0[0], b.y - h0[1]) / 0.05 : 0;
    const P = this._bxPal(), S = SPEC[fx];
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
    const u = Math.max(2, Math.round(br * 0.28));
    c.save(); c.imageSmoothingEnabled = false;
    if (S && S.aura && P) {   // halo a escalones que late
      const hx = X(b.x), hy = Y(b.y) - b.z * s * 0.9, pu = 1 + Math.sin(B.clock * 6) * 0.08, dark = S.aura === 'dark';
      c.globalCompositeOperation = dark ? 'source-over' : 'lighter';
      c.fillStyle = dark ? '#0b0614' : typeof S.aura === 'string' && !(this.superFx && this.superFx.until > this.t) ? S.aura : P.main;
      c.globalAlpha = dark ? 0.18 : 0.07; pdisc(c, hx, hy, br * 1.95 * pu, u);
      c.globalAlpha = dark ? 0.24 : 0.11; pdisc(c, hx, hy, br * 1.5 * pu, u);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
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
    const own = !(this.superFx && this.superFx.until > this.t), body = (own && S.body) || P.main, hot = (own && S.hot) || lighten(body, 0.75);
    const pair = P.pair, d0 = br * 0.7, lines = (S.tr === 'pix' || S.tr === 'fire' || S.tr === 'void' || S.tr === 'zap') && k0 > 0.5;
    let seg = 1, segD = 0, i = 0, zo = 0, zd = 1;
    const blink = Math.floor(t * 30) % 5 === 4;
    for (let d = d0; d < total; d += u, i++) {
      while (seg < pts.length - 1 && d > segD + Math.hypot(pts[seg][0] - pts[seg - 1][0], pts[seg][1] - pts[seg - 1][1])) { segD += Math.hypot(pts[seg][0] - pts[seg - 1][0], pts[seg][1] - pts[seg - 1][1]); seg++; }
      const [ax, ay] = pts[seg - 1], [bx, by] = pts[seg], L = Math.hypot(bx - ax, by - ay) || 1, e = Math.min(1, (d - segD) / L);
      const x = ax + (bx - ax) * e, y = ay + (by - ay) * e, nx = -(by - ay) / L, ny = (bx - ax) / L, f = (d - d0) / (total - d0);
      const cell = (j, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x + nx * j * u - u / 2), Math.round(y + ny * j * u - u / 2), u, u); };
      switch (S.tr) {
        case 'pix': {   // cometa: centro casi blanco, cuerpo de su color, se afina y se deshace en píxeles sueltos
          const hw = Math.round(Math.pow(1 - f, 1.5) * br * 0.75 / u), a = (f > 0.7 ? 0.6 : 0.92) * k0;
          for (let j = -hw; j <= hw; j++) {
            if (f > 0.4 && ((i + j) & 1)) continue;
            if (f > 0.7 && Math.random() < 0.45) continue;
            const aj = Math.abs(j);
            cell(j, aj <= hw * 0.4 && f < 0.5 ? hot : body, hw && aj === hw ? a * 0.5 : a);
          }
          if (i % 3 === 0 && Math.random() < 0.4) cell((hw + 1 + Math.floor(R(0, 2))) * (Math.random() < 0.5 ? -1 : 1), Math.random() < 0.5 ? '#ffffff' : pair[1], 0.8 * k0);   // chispitas
          break;
        }
        case 'fire': {   // llamarada: blanca y amarilla junto al balón, naranja, roja y humo en la cola; los bordes parpadean y la cola sube
          const hw = Math.round(Math.pow(1 - f, 1.2) * br * 0.85 / u), rise = f * f * br * 0.9;
          for (let j = -hw; j <= hw; j++) {
            const aj = hw ? Math.abs(j) / hw : 0;
            if (aj > 0.6 && Math.random() < 0.35) continue;
            if (f > 0.55 && ((i + j) & 1)) continue;
            c.globalAlpha = (f > 0.75 ? 0.55 : 0.95) * k0; c.fillStyle = FIRE[Math.min(FIRE.length - 1, Math.floor((f * 0.85 + aj * 0.35) * FIRE.length))];
            c.fillRect(Math.round(x + nx * j * u - u / 2), Math.round(y + ny * j * u - u / 2 - rise), u, u);
          }
          break;
        }
        case 'zap': {   // rayo: línea quebrada que salta, blanca por dentro y de su color por fuera
          const h = Math.sin(i * 12.99 + Math.floor(t * 16) * 78.23) * 43758.5;
          if (h - Math.floor(h) < 0.4) zd = -zd;
          zo += zd; if (Math.abs(zo) >= 3) { zo = Math.sign(zo) * 3; zd = -zd; }
          const a = (blink ? 0.3 : 0.95) * (1 - f * 0.7) * k0;
          cell(zo - 2, body, a * 0.3); cell(zo + 2, body, a * 0.3); cell(zo - 1, body, a * 0.85); cell(zo + 1, body, a * 0.85); cell(zo, '#ffffff', a);
          break;
        }
        case 'rainbow': {   // seis franjas que ondean
          if (f > 0.6 && (i & 1)) break;
          const wv = Math.sin(i * 0.3 - t * 10) * 0.8, a = 0.9 * (1 - f * 0.9) * k0;
          for (let r = 0; r < RAINBOW.length; r++) cell(r - RAINBOW.length / 2 + 0.5 + wv, RAINBOW[r], a);
          break;
        }
        case 'void': {   // cometa negro con el borde de su color
          const hw = Math.round(Math.pow(1 - f, 1.3) * br * 0.8 / u), a = 0.9 * (1 - f * 0.6) * k0;
          for (let j = -hw; j <= hw; j++) { if (f > 0.5 && ((i + j) & 1)) continue; cell(j, hw && Math.abs(j) === hw ? body : '#0b0614', a); }
          break;
        }
        case 'checker': {   // bandera a cuadros que ondea
          const wv = Math.sin(i * 0.35 - t * 12) * 1.2, rows = f < 0.55 ? 2 : 1;
          for (let j = -rows; j < rows; j++) cell(j + 0.5 + wv, pair[(i + j + 64) & 1], 0.92 * (1 - f * 0.85) * k0);
          break;
        }
        case 'stripes': {   // dos cintas a rayas de sus dos colores, que ondean
          const amp = br * 0.7 * (1 - f * 0.5) / u, wv = Math.sin(i * 0.45 - t * 14) * 0.9, a = 0.92 * (1 - f) * k0, th = f < 0.25 ? 2 : 1, ph = (i >> 1) & 1;
          for (let q = 0; q < th; q++) { cell(amp + wv - q, pair[ph], a); cell(-amp + wv + q, pair[ph ^ 1], a); }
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
      if (lines && f > 0.06 && f < 0.6) {   // líneas de velocidad, finas, por fuera
        const o = br * 1.35, w = Math.max(1, u >> 1), hz = Math.abs(bx - ax) >= Math.abs(by - ay), rw = hz ? u : w, rh = hz ? w : u;
        c.globalAlpha = 0.3 * k0 * (1 - f); c.fillStyle = '#ffffff';
        c.fillRect(Math.round(x + nx * o - rw / 2), Math.round(y + ny * o - rh / 2), rw, rh); c.fillRect(Math.round(x - nx * o - rw / 2), Math.round(y - ny * o - rh / 2), rw, rh);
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
      const e = 1 - (1 - k) * (1 - k), r = (0.3 + e * g.r1) * s, cx = X(g.x), cy = Y(g.y) - (g.ground ? 0 : g.z * s * 0.9);
      const dot = (rr, j, n) => { const a = j / n * 6.283; c.fillRect(Math.round(cx + Math.cos(a) * rr - u / 2), Math.round(cy + Math.sin(a) * rr * 0.62 - u / 2), u, u); };
      if (g.solid) {   // onda de choque: borde de luz y su color por dentro; al final se rompe en trozos
        const n = Math.max(16, Math.round(6.283 * r / (u * 0.8)));
        c.globalAlpha = k < 0.5 ? 0.85 : 0.5;
        c.fillStyle = g.cols[0]; for (let j = 0; j < n; j++) if (k < 0.65 || (j % 4) < 2) dot(r, j, n);
        if (g.cols[1] && k < 0.45) { const r2 = r - u * 0.9, n2 = Math.max(12, Math.round(n * r2 / r)); c.fillStyle = g.cols[1]; for (let j = 0; j < n2; j++) dot(r2, j, n2); }
        continue;
      }
      const n = Math.max(10, Math.round(6.283 * r / (u * (g.dots || 1.5))));
      c.globalAlpha = (1 - k) * 0.85;
      for (let j = 0; j < n; j++) { c.fillStyle = g.cols[j % g.cols.length]; dot(r, j, n); }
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
      const k = 1 - q.a / q.life, [px, py] = toS(q);
      // Se apagan a saltos, como en los juegos de píxeles: enteros, luego más pequeños y medio transparentes
      const z = Math.max(1, Math.round(u * q.sz * (k < 0.3 ? 0.6 : 1)));
      const x = Math.round(px - z / 2), y = Math.round(py - z / 2), cell = Math.max(1, Math.round(u * 0.8 * q.sz));
      const al = k > 0.3 ? 1 : k > 0.12 ? 0.65 : 0.35;
      // Sombra en el césped de lo que va por el aire
      if (q.z > 0.15 && !q.glow && !NOSH[q.k]) {
        const w = Math.max(1, Math.round(z * (q.k === 'bm' ? 2.4 : 0.9)));
        c.globalAlpha = 0.22 * al; c.fillStyle = '#0a0e14'; c.fillRect(Math.round(px - w / 2), Math.round(Y(q.y) - w * 0.2), w, Math.max(1, Math.round(w * 0.4)));
      }
      // Lo que da luz brilla: suma su color y lleva un halo
      const glow = q.glow || GLOWK[q.k];
      if (glow) { const hz = z * 3; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.2 * al; c.fillStyle = q.ramp ? q.ramp[1] : q.col; c.fillRect(Math.round(px - hz / 2), Math.round(py - hz / 2), hz, hz); }
      c.globalAlpha = al;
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
          bitmap(c, name, px, py, cell, flip, q.ramp ? q.ramp[Math.min(q.ramp.length - 1, Math.floor((1 - k) * q.ramp.length))] : q.col, q.hi);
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
        default: c.fillStyle = q.hot && q.a < 0.06 ? '#ffffff' : q.col; c.fillRect(x, y, z, z);
      }
      if (glow) c.globalCompositeOperation = 'source-over';
    }
    // Destellos de impacto: estrella de píxeles en tres fotogramas, que empieza fuera del balón
    for (let i = B.stars.length - 1; i >= 0; i--) {
      const S = B.stars[i]; S.t += dt; const k = S.t / S.dur; if (k >= 1) { B.stars.splice(i, 1); continue; }
      const f = k < 0.34 ? 0 : k < 0.67 ? 1 : 2, x = Math.round(X(S.x)), y = Math.round(Y(S.y) - S.z * s * 0.9), w = u;
      const len = Math.round((f === 0 ? 2 : f === 1 ? 4 : 3) * S.size), gap = Math.max(2, Math.ceil(br * 1.25 / u));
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

  // ------------------------------------------------------------ Vista previa (al elegir balón)
  /**
   * Un trocito de césped con portería: el balón se conduce, se chuta y entra, con su efecto, en bucle.
   * cv: lienzo; i: balón. Devuelve { set(i) } para cambiar de balón sin rehacer nada. Se para solo al quitar el lienzo.
   */
  function preview(cv, i) {
    if (!cv || !cv.getContext) return null;
    const pv = Object.create(PP), c = cv.getContext('2d');
    Object.assign(pv, { cx: c, t: 0, speed: 1, instant: false, replay: null, st: {}, superFx: null, ball: { x: 0, y: 0, z: 0, owner: 1, path: null, roll: null, trail: [] } });
    pv.idx = i; pv._bxBI = function () { return this.idx; };
    let W = 0, H = 0, dpr = 1, s = 18, GX = 16, MY = 3.5, X0 = 2;
    // Medidas: el balón, grande; la portería, a la derecha; el chut sale de unos quince metros
    const fit = () => {
      const w = cv.clientWidth || 320, h = cv.clientHeight || 132, d = Math.min(3, window.devicePixelRatio || 1);
      if (w === W && h === H && d === dpr) return;
      W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      s = Math.max(12, Math.min(22, H / 7)); pv.s = s; pv.w = W; pv.h = H;
      GX = W / s * 0.7; MY = H / s / 2; X0 = Math.max(1.4, GX - 13);
    };
    let ph = 'idle', pt = 0, last = performance.now(), rot = 0, raf = 0, sx = 0, sy = 0, ty = 0, T = 0.7;
    const reset = () => { const b = pv.ball; ph = 'idle'; pt = 0; b.x = X0; b.y = MY + R(-0.5, 0.5); b.z = 0; b.owner = 1; b.path = null; b.trail = []; if (pv._bx) pv._bx.hist.length = 0; };
    const step = now => {
      if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
      fit();
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      pv.t += dt; pt += dt;
      const b = pv.ball, lx = b.x;
      if (ph === 'idle') {   // lo conduce un poco
        b.x = X0 + Math.min(1.8, pt * 1.6); b.y += Math.sin(pt * 7) * 0.004;
        if (pt > 1.1) { ph = 'shot'; pt = 0; sx = b.x; sy = b.y; ty = MY + R(-1.1, 1.1); T = Math.max(0.5, (GX + 0.7 - sx) / 22); b.owner = null; b.path = {}; pv._bxKick(0.85); }
      } else if (ph === 'shot') {   // disparo con algo de comba
        const u = Math.min(1, pt / T), e = 1 - (1 - u) * (1 - u);
        b.x = sx + (GX + 0.7 - sx) * u; b.y = sy + (ty - sy) * e + Math.sin(u * Math.PI) * 0.6; b.z = Math.sin(u * Math.PI) * 1.1 + u * 0.5;
        if (u >= 1) { ph = 'net'; pt = 0; b.path = null; pv._bxGoal(); }
      } else if (ph === 'net') { b.z = Math.max(0, b.z - dt * 1.5); if (pt > 1.6) reset(); }
      b.trail.push([b.x, b.y, b.z]); if (b.trail.length > 7) b.trail.shift();
      rot += (b.x - lx) * 1.4;
      // Césped a franjas, la línea y la portería (con el temblor del gol)
      const off = pv._bxShakeOff(), ox = off ? off[0] * s : 0, oy = off ? off[1] * s : 0;
      const X = x => x * s + ox, Y = y => y * s + oy;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      for (let k = -1; (k - 1) * 2 * s < W; k++) { c.fillStyle = k & 1 ? '#2f7a3c' : '#2a6e36'; c.fillRect(Math.floor(X(k * 2)), -4, Math.ceil(2 * s) + 1, H + 8); }
      const gx0 = Math.round(X(GX)), gx1 = Math.round(X(GX + 1.3)), gy0 = Math.round(Y(MY - 2.6)), gy1 = Math.round(Y(MY + 2.6));
      c.fillStyle = 'rgb(10 14 20 / 0.14)'; c.fillRect(gx0, -4, W, H + 8);   // fuera del campo
      c.fillStyle = 'rgb(255 255 255 / 0.7)'; c.fillRect(gx0, -4, 2, H + 8);
      c.fillStyle = 'rgb(10 14 20 / 0.18)'; c.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      const fx = TL.Balls ? TL.Balls.fx(pv.idx) : 'estela', col = TL.Balls ? TL.Balls.color(pv.idx) : '#ffffff';
      const br = pv._bxBr(), bx = X(b.x), by = Y(b.y) - b.z * s * 0.9;
      const tr = b.trail, fast = tr.length > 3 && Math.hypot(tr[tr.length - 1][0] - tr[0][0], tr[tr.length - 1][1] - tr[0][1]) > 1.6;
      c.fillStyle = 'rgb(0 0 0 / 0.3)'; c.beginPath(); c.ellipse(X(b.x) + b.z * 0.2 * s, Y(b.y) + br * 0.55, br * 0.9, br * 0.4, 0, 0, 6.283); c.fill();
      try {
        if (!pv._bxOwn(fx)) { pv._ballFx(fx, col, br, X, Y, s, fast); pv._ballParts(fx, X, Y, s, br, col); }
        pv._bxUnder(X, Y, s, br, pv.idx, fx);
      } catch (e) { /* la vista previa nunca rompe la hoja */ }
      c.globalAlpha = fx === 'fantasma' ? 0.75 : 1; c.globalCompositeOperation = 'source-over';
      if (TL.Balls) TL.Balls.draw(c, pv.idx, bx, by, br, rot);
      c.globalAlpha = 1;
      // La red, por delante del balón que entra; los palos, en blanco
      c.fillStyle = 'rgb(255 255 255 / 0.42)';
      for (let yy = gy0; yy <= gy1; yy += 4) c.fillRect(gx0, yy, gx1 - gx0, 1);
      for (let xx = gx0; xx <= gx1; xx += 4) c.fillRect(xx, gy0, 1, gy1 - gy0);
      c.fillStyle = '#ffffff'; c.fillRect(gx0 - 1, gy0 - 2, 4, 4); c.fillRect(gx0 - 1, gy1 - 2, 4, 4);
      c.fillStyle = 'rgb(255 255 255 / 0.85)'; c.fillRect(gx0, gy0 - 1, gx1 - gx0, 2); c.fillRect(gx0, gy1 - 1, gx1 - gx0, 2);
      pv._bxOver();
      raf = requestAnimationFrame(step);
    };
    fit(); reset();
    raf = requestAnimationFrame(step);
    return { set(j) { if (j === pv.idx) return; pv.idx = j; pv._bxClear(); pv.bparts = []; reset(); } };
  }

  TL.BallFX = { palette, SPEC, preview };
})();
