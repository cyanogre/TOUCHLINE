/* TOUCHLINE — anuncios de tele rodados con el motor de los dioramas (js/diorama.js)
 *
 * No es el diorama isométrico de siempre: es la misma técnica de pixel art usada como un rodaje.
 *  - Cámara: cada plano vuelve a dibujar la escena a su escala (un primer plano tiene más detalle, no píxeles más
 *    gordos) y encuadra donde quiere; travellings y panorámicas en píxeles enteros, cámara al hombro.
 *  - Escenografía sin bordes: el campo, las vallas de leds y la grada llenan el cuadro, de noche y con focos.
 *  - Dirección de foto: desenfoque por profundidad (con su cambio de foco), etalonaje por plano (noche fría,
 *    verde azulado y naranja, cálido), viñeta, grano, destellos anamórficos, aberración en el impacto.
 *  - Montaje: cortes secos, cámara lenta en el disparo, fogonazo, fundido a negro y plano de producto con la marca.
 *  - Sonido: hecho en el momento con Web Audio (latido, golpe, rugido de la grada, golpe final).
 * Uso: TL.Anuncio.play({ brand: 'Volt Athletic', club: { name, kit: [['#c8102e', '#ffffff', 1]] }, F: false }).
 */
(function () {
  'use strict';
  const TL = (window.TL = window.TL || {});
  const D = () => TL.Diorama;
  const FW = 384, FH = 160, FPS = 12;          // el fotograma: 2,4:1, como el cine
  const R2 = Math.SQRT2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [200, 200, 200]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ------------------------------------------------------------ El campo, de lado
  // Coordenadas del campo: a = hacia la portería (a la izquierda del cuadro), b = hacia la cámara. Así el disparo
  // cruza el cuadro en horizontal, como en una retransmisión, y el plano se lee de un vistazo.
  const xy = (a, b) => [(b - a) / R2, (a + b) / R2];
  const yawA = 3 * Math.PI / 4;                // mirando a la portería
  const GOAL = 5, SPOT = [1.6, 0], STR = [.35, .3], GKP = [4.8, 0];
  let made = false, BR = [250, 204, 21], BRA = [17, 17, 17], now = null;   // now: el plano que se está rodando (para las luces)   // colores de la marca (los pinta el suelo al hornear)

  function slab(K, a0, b0, a1, b1, z0, z1, c, faces) {
    // Un bloque alineado con el campo (no con el mundo): se pinta punto a punto con su luz por cara
    const top = K.rgb(...c), front = K.rgb(c[0] * .72, c[1] * .72, c[2] * .76);
    const st = Math.min(.05, .42 / (slab.S || 10));
    const P = (a, b, z, col) => { const p = xy(a, b); K.plot(p[0], p[1], z, col); };
    if (faces !== 'front') for (let a = a0; a <= a1; a += st) for (let b = b0; b <= b1; b += st) P(a, b, z1, top);
    if (faces !== 'top') for (let a = a0; a <= a1; a += st) for (let z = z0; z <= z1; z += st) P(a, b1, z, front);
    // las caras de los lados (a constante) se ven de canto desde esta cámara: no hace falta pintarlas
  }
  function ballAt(K, x, y, z, r) {
    K.sphere(x, y, z, r, [238, 238, 232], 'gloss');
    // los pentágonos: puntos oscuros sobre la piel del balón (la profundidad tapa los de detrás)
    const dirs = [[0, 0, 1], [0, 0, -1], [.89, 0, .45], [.28, .85, .45], [-.72, .53, .45], [-.72, -.53, .45], [.28, -.85, .45], [.72, .53, -.45], [-.28, .85, -.45], [-.89, 0, -.45], [-.28, -.85, -.45], [.72, -.53, -.45]];
    const dark = K.rgb(34, 34, 40), n = Math.max(6, Math.round(r * (slab.S || 10) * 2.2));
    for (const d of dirs) for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const u = i / n * .32, v = j / n * .32;
      if (u * u + v * v > .1) continue;
      // dos ejes perpendiculares a d
      const ax = Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1];
      const e1 = [d[1] * ax[2] - d[2] * ax[1], d[2] * ax[0] - d[0] * ax[2], d[0] * ax[1] - d[1] * ax[0]], l1 = Math.hypot(...e1);
      const e1n = e1.map(q => q / l1), e2 = [d[1] * e1n[2] - d[2] * e1n[1], d[2] * e1n[0] - d[0] * e1n[2], d[0] * e1n[1] - d[1] * e1n[0]];
      const q = [d[0] + e1n[0] * u + e2[0] * v, d[1] + e1n[1] * u + e2[1] * v, d[2] + e1n[2] * u + e2[2] * v], ql = Math.hypot(...q);
      K.plot(x + q[0] / ql * r * 1.02, y + q[1] / ql * r * 1.02, z + q[2] / ql * r * 1.02, dark);
    }
  }
  /** La bota del anuncio: suela fina, empeine del color de la marca que se afila hacia la puntera, rayo, cordones y tacos. */
  function boot(K, x, y, z, yaw, c, c2, k) {
    const fx = Math.cos(yaw), fy = Math.sin(yaw), sx = -fy, sy = fx;
    const P = (a, b, h) => [x + (fx * a + sx * b) * k, y + (fy * a + sy * b) * k, z + h * k];
    const dark = [22, 22, 26], white = [240, 240, 236], C = () => c, C2 = () => c2;
    K.capsule(P(-.44, 0, .05), P(.5, 0, .035), .1 * k, .055 * k, () => dark, 'solid');
    K.capsule(P(-.38, 0, .17), P(-.12, 0, .17), .14 * k, .135 * k, C, 'gloss');
    K.capsule(P(-.12, 0, .17), P(.22, 0, .12), .135 * k, .1 * k, C, 'gloss');
    K.capsule(P(.22, 0, .12), P(.48, 0, .07), .1 * k, .05 * k, C, 'gloss');
    K.capsule(P(-.38, 0, .22), P(-.34, 0, .36), .125 * k, .105 * k, C, 'gloss');
    K.capsule(P(-.33, 0, .37), P(-.31, 0, .4), .1 * k, .085 * k, () => dark, 'solid');
    for (const s of [-1, 1]) {   // el rayo de la marca: sube del talón, baja y vuelve a subir hacia la puntera
      K.capsule(P(-.32, s * .128, .09), P(-.06, s * .135, .25), .026 * k, .024 * k, C2, 'solid');
      K.capsule(P(-.06, s * .135, .25), P(.02, s * .13, .11), .024 * k, .022 * k, C2, 'solid');
      K.capsule(P(.02, s * .125, .11), P(.3, s * .085, .16), .022 * k, .016 * k, C2, 'solid');
    }
    for (const a of [-.15, -.05, .05, .15]) { const h = .305 - (a + .15) * .22; K.capsule(P(a, -.06, h), P(a, .06, h), .019 * k, .019 * k, () => white, 'solid'); }
    for (const a of [-.36, -.22, .1, .24, .38]) for (const b of [-.055, .055]) K.sphere(...P(a, b, -.025), .032 * k, [196, 196, 202], 'gloss');
  }
  /** La cabeza de una figura (la misma cuenta que el motor) y una cara para los primeros planos: ojos y cejas. */
  function headOf(p) {
    const pose = p.pose || {}, k = pose.scale || 1, base = pose.z || 0, crouch = pose.crouch || 0, lean = pose.lean || 0;
    const shA = -crouch * .15 + Math.sin(lean) * .95, shZ = 1.28 - crouch * .4 + Math.cos(lean) * .95, a = shA + Math.sin(lean) * .32;
    return [p.x + Math.cos(p.yaw) * a * k, p.y + Math.sin(p.yaw) * a * k, (shZ + .36) * k + base];
  }
  function face(K, p, cam) {
    const h = headOf(p), r = .24 * ((p.pose && p.pose.scale) || 1) * 1.015, st = .45 / cam / r;
    const eye = K.rgb(26, 20, 18), brow = K.rgb(...p.pal.hair.map(v => v * .6)), lip = K.rgb(...p.pal.skin.map(v => v * .62));
    const dot = (A, E, col) => { const c = Math.cos(E); K.plot(h[0] + Math.cos(p.yaw + A) * c * r, h[1] + Math.sin(p.yaw + A) * c * r, h[2] + Math.sin(E) * r, col); };
    for (const s of [-1, 1]) {
      for (let a = -.06; a <= .06; a += st) for (let e = -.09; e <= .07; e += st) dot(s * .36 + a, .03 + e, eye);
      for (let a = -.17; a <= .17; a += st) for (let e = 0; e <= .05; e += st) dot(s * .38 + a, .27 + s * a * .45 + e, brow);   // el ceño, fruncido
    }
    for (let a = -.13; a <= .13; a += st) for (let e = 0; e <= .03; e += st) dot(a, -.33 + e, lip);
  }

  function defineScenes() {
    if (made || !D() || !D().define) return;
    made = true;
    // ---- Estadio de noche: campo con sus líneas, portería, moquetas de la marca, vallas de leds y dos gradas llenas
    const END = GOAL + 5.4;   // donde empieza la grada de fondo, detrás de la portería
    D().define('spot', K => ({
      rx: 80, ry: 80, shadowK: .55, night: true,
      surface(x, y, ix, iy) {
        const a = (y - x) / R2, b = (x + y) / R2;
        if (b < -17.6) return 0;   // por encima de la grada: cielo
        if (b < -9.1) return K.flatAt(x, y, ix, iy, [[34, 38, 46], [40, 44, 52], [46, 50, 58]], 1.4);
        if (a > END - .9) return K.flatAt(x, y, ix, iy, [[86, 44, 40], [92, 48, 44], [80, 40, 38]], 1.2);   // la pista, de tartán
        // las moquetas 3D de la marca, tumbadas a los lados de la portería: franjas con letras de bloque
        const ca = a - GOAL - 1.1, cb = Math.abs(b) - 3.1;
        if (ca > 0 && ca < 1.5 && cb > 0 && cb < 4.2) {
          const row = Math.floor(ca / .3), col = Math.floor(cb / .3);
          const letter = row >= 1 && row <= 3 && (col % 3 !== 2) && K.hash(col, row + 7) > .28;
          return K.rgb(...(letter ? BRA : BR).map(v => v * (.92 + K.hash(ix, iy) * .08)));
        }
        const L = (v, w) => Math.abs(v) < (w || .055);
        const line = L(a - GOAL) || (L(a - 3.2) && Math.abs(b) < 3) || (Math.abs(b) - 3 < .055 && Math.abs(b) - 3 > -.055 && a > 3.2 && a < GOAL)
          || (L(a + .6) && Math.abs(b) < 6.4) || (Math.abs(Math.abs(b) - 6.4) < .055 && a > -.6 && a < GOAL) || Math.hypot(a - SPOT[0], b - SPOT[1]) < .11;
        if (line && K.hash(ix, iy) > .08) return K.rgb(232, 236, 228);
        const band = Math.floor((a + 40) / 1.7) % 2, v = K.noise(x * 1.1, y * 1.1) * .5 + (K.hash(ix, iy) - .5) * .28;
        return K.rgb(...(band ? [[70, 134, 66], [78, 144, 72]] : [[60, 118, 56], [66, 126, 60]])[v > .3 ? 1 : 0]);
      },
      bake(o) {
        slab.S = o.cam;
        const W2 = [238, 240, 234];
        // portería (de lado: un poste cerca de cámara y otro lejos) con su red
        const post = (b) => { const p0 = xy(GOAL, b); K.capsule([p0[0], p0[1], 0], [p0[0], p0[1], 2.1], .07, .07, () => W2, 'solid'); };
        post(-2.3); post(2.3);
        { const p0 = xy(GOAL, -2.3), p1 = xy(GOAL, 2.3); K.capsule([p0[0], p0[1], 2.1], [p1[0], p1[1], 2.1], .07, .07, () => W2, 'solid'); }
        for (let b = -2.3; b <= 2.31; b += .26) for (let z = .1; z < 2.1; z += .26) { const d = .3 + (2.1 - z) * .45, p = xy(GOAL + d, b); K.plot(p[0], p[1], z, K.rgb(214, 218, 212)); }
        for (let b = -2.3; b <= 2.31; b += .26) { const p0 = xy(GOAL, b), p1 = xy(GOAL + 1.25, b); K.capsule([p0[0], p0[1], 2.1], [p1[0], p1[1], 0], .016, .016, () => [206, 210, 204], 'solid'); }
        for (let a = GOAL; a <= GOAL + 1.25; a += .26) for (const b of [-2.3, 2.3]) { const p = xy(a, b), z = 2.1 * (1 - (a - GOAL) / 1.25); for (let zz = 0; zz < z; zz += .26) K.plot(p[0], p[1], zz, K.rgb(206, 210, 204)); }
        if (o.cam >= 30) return;   // en los planos cortos no se ve la grada: no se hornea
        const fan = (a, b, z, h) => {
          const c = h < .55 ? o.kit[0] : h < .8 ? o.kit[1] : [[40, 40, 46], [200, 190, 170], [120, 60, 50]][(h * 30 | 0) % 3], p = xy(a, b);
          K.sphere(p[0], p[1], z + .28, .19, c, 'solid'); K.sphere(p[0], p[1], z + .58, .13, [[222, 172, 136], [168, 118, 86], [122, 84, 62]][(h * 7 | 0) % 3], 'solid');
        };
        // valla de leds (se encienden en emissive) y grada lateral escalonada con gente
        slab(K, -40, -9.45, END - .9, -9.25, 0, .6, [26, 26, 30], 'front');
        for (let s = 0; s < 8; s++) {
          const b1 = -10.2 - s * .9, z = .45 + s * .5;
          slab(K, -40, b1 - .9, END + 8, b1, 0, z, [70, 72, 80]);
          for (let a = -30; a < END + 8; a += .46) {
            if (K.hash(a * 3 | 0, s) < .12) continue;
            if (o.beat === 'grada' && s < 4 && Math.abs(a) < 13) continue;   // ahí van los hinchas de cuerpo entero
            const h = K.hash(a * 7 | 0, s * 13);
            fan(a + (h - .5) * .2, b1 - .45, z, h);
          }
        }
        // grada de fondo, detrás de la portería: los escalones suben hacia la izquierda del cuadro
        for (let s = 0; s < 14; s++) {
          const a0 = END + s * .9, z = .45 + s * .5;
          slab(K, a0, -9.2, a0 + .9, 24, 0, z, [66, 68, 76], 'top');
          for (let b = -9; b < 24; b += .46) {
            if (K.hash(s * 11, b * 3 | 0) < .12) continue;
            const h = K.hash(s * 5 + 3, b * 7 | 0);
            fan(a0 + .45 + (h - .5) * .2, b, z, h);
          }
        }
      },
      people(o, t) {
        const at = (a, b, yaw, p, pose) => { const q = xy(a, b); return { x: q[0], y: q[1], yaw, pal: p, pose: pose || {} }; };
        const L = [], B = o.beat;
        const gkSway = Math.sin(t * 1.7) * .45, gk = (pose, b, yaw) => at(GKP[0], b == null ? GKP[1] + gkSway : b, yaw == null ? -Math.PI / 4 : yaw, o.gk, pose);
        // los demás, fuera del área y detrás del balón, como manda el reglamento; celebran cuando entra
        const line = (cheer) => {
          const pos = [[-1.5, -5.6, 0], [-2.1, -4.3, 1], [-1.4, -2.9, 0], [-2.2, 2.7, 1], [-1.5, 4.0, 0], [-2.0, 5.4, 1]];
          pos.forEach(([a, b, riv], k) => {
            const p = riv ? o.riv : o.mates[k % o.mates.length], up = cheer && !riv;
            L.push(at(a, b, yawA + (K0(k, 3) - .5) * .4, p, up ? { z: Math.abs(Math.sin(t * 7 + k)) * .18, armR: 2.8, armL: 2.6, stance: .3 } : { stance: .22, armR: .15 + (riv ? .3 : 0), armL: riv ? .3 : .1, lean: .05 }));
          });
          L.push(at(-.9, 7.0, yawA, o.ref, { stance: .2, armR: .1 }));
        };
        if (B === 'wait' || B === 'gk') {
          L.push(at(STR[0], STR[1], yawA + (B === 'wait' && o.cam > 20 ? -.9 : 0), o.pal, { stance: .22, lean: .06 + Math.sin(t * 2.4) * .04, armR: -.15, armL: .2 }));
          L.push(gk({ crouch: B === 'gk' ? .55 : .4, armR: 1.2 + Math.sin(t * 3) * .15, armL: 1.1, stance: .35 }));
          if (o.cam < 20) line(false);
        } else if (B === 'kick') {
          const run = clamp(t / .72, 0, 1), x0 = [-1.2, 1.1], x1 = [SPOT[0] - .55, SPOT[1] + .25];
          const a = t < .72 ? lerp(x0[0], x1[0], run) : lerp(x1[0], x1[0] + .5, clamp((t - .72) / .8, 0, 1)), b = t < .72 ? lerp(x0[1], x1[1], run) : x1[1];
          const pose = t < .72 ? { stance: Math.sin(t * 17) * .55, armR: Math.sin(t * 17) * .9, armL: -Math.sin(t * 17) * .9, lean: .2 }
            : t < .9 ? { stance: .8, armR: -.7, armL: 1.5, lean: .3 } : { stance: .45, armR: .4, armL: 1.0, lean: .15 };
          L.push(at(a, b, yawA, o.pal, pose));
          const dv = clamp((t - .8) / .35, 0, 1);
          if (t < .8) L.push(gk({ crouch: .45, armR: 1.2, armL: 1.1, stance: .35 }));
          else L.push(gk({ crouch: .2, lean: 1.45 * ease(dv), z: Math.sin(dv * Math.PI) * .45 - dv * .35, armR: 2.8, armL: 2.6, stance: .5 }, GKP[1] + 2.1 * ease(dv), Math.PI / 4));
          line(t > 1.2);
        } else if (B === 'celebra') {
          const j = Math.abs(Math.sin(t * 6.5)) * .22;
          L.push(at(3.0, .9, Math.PI / 4, o.pal, { z: j, stance: .3, armR: 2.95 + Math.sin(t * 9) * .12, armL: 2.85 + Math.cos(t * 9) * .12 }));
          const k = clamp(t / 1.6, 0, 1);
          L.push(at(lerp(-.5, 2.0, k), lerp(-1.6, -.2, k), Math.PI / 4 - .5, o.mates[0], { stance: Math.sin(t * 15) * .5 * (1 - k), armR: 2.6, armL: 2.2 }));
          L.push(at(lerp(-1.4, 1.6, k), lerp(2.4, 2.0, k), Math.PI / 4 + .3, o.mates[1], { stance: Math.sin(t * 15 + 1) * .5 * (1 - k), armR: 2.4, armL: 2.7 }));
        } else if (B === 'grada') {
          for (let s = 0; s < 4; s++) for (let k = 0; k < 13; k++) {
            const h = K0(k, s), a = -12 + k * 1.95 + (s % 2) * .95 + (h - .5) * .5, b = -10.65 - s * .9, up = Math.sin(t * 7 + k * 1.3 + s) > -.2;
            const scarf = h < .34;
            L.push(at(a, b, Math.PI / 4 + (h - .5) * .5, o.fans[(k + s) % o.fans.length], scarf
              ? { z: .45 + s * .5 + (up ? .08 : 0), armR: 2.75, armL: 2.75, stance: .15, scarf: true }
              : { z: .45 + s * .5 + (up ? .1 : 0), armR: up ? 2.9 : 2.0, armL: up ? 2.7 : 1.6, stance: .15 }));
          }
        }
        return L;
      },
      // las bufandas, tendidas entre las dos manos, con los colores del club
      hold(o, hands, people) {
        people.forEach((p, i) => {
          if (!p.pose.scarf) return;
          const A = hands[i], B = A.l, n = 7;
          for (let k = 0; k < n; k++) {
            const u0 = k / n, u1 = (k + 1) / n, P = u => [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u) + Math.sin(u * Math.PI) * .12];
            K.capsule(P(u0), P(u1), .085, .085, () => (k % 2 ? o.kit[1] : o.kit[0]), 'solid');
          }
        });
      },
      // en los primeros planos, la cara: ojos y ceño
      dyn(o, t) {
        now = o;
        if (o.cam < 30 || o.beat !== 'wait') return;
        const q = xy(STR[0], STR[1]);
        face(K, { x: q[0], y: q[1], yaw: yawA - .9, pal: o.pal, pose: { stance: .22, lean: .06 + Math.sin(t * 2.4) * .04 } }, o.cam);
      },
      ball(o, t) {
        const rest = [...xy(SPOT[0], SPOT[1]), .26];
        if (o.beat !== 'kick' || t < .78) return o.beat === 'celebra' || o.beat === 'grada' ? [...xy(GOAL + .9, -1.4), .26] : rest;
        const f = clamp((t - .78) / .34, 0, 1), g = clamp((t - 1.12) / .4, 0, 1), top = [...xy(GOAL + .35, -1.55), 1.75], end = [...xy(GOAL + .95, -1.45), .26];
        if (f < 1) return [lerp(rest[0], top[0], f), lerp(rest[1], top[1], f), lerp(.26, top[2], f) + Math.sin(f * Math.PI) * .5];
        return [lerp(top[0], end[0], g), lerp(top[1], end[1], g), lerp(top[2], end[2], g * g)];
      },
      lights: () => {
        // en los planos cortos, un foco solo para el protagonista: el fondo se va a la penumbra
        // (el foco se apunta a la altura que interesa: se corre hacia el fondo lo que sube en pantalla)
        if (now && now.spot) {
          const [a, b, z, r] = now.spot, p = xy(a, b - z * Math.sqrt(3)), rim = xy(a + 1.5, b - 4);
          return [{ x: p[0], y: p[1], r, k: 1.12, up: 1.1 }, { x: rim[0], y: rim[1], r: r * 1.1, k: .42, col: 3 }];
        }
        const c = xy(2.2, 0), g = xy(GOAL, 0), s = xy(0, -12), e = xy(END + 3, 0), r = xy(-8, 0);
        return [{ x: c[0], y: c[1], r: 10.5, k: 1.05 }, { x: g[0], y: g[1], r: 5.5, k: .9 }, { x: r[0], y: r[1], r: 9, k: .8 },
          { x: s[0], y: s[1], r: 8, k: .55, col: 3 }, { x: e[0], y: e[1], r: 7, k: .5, col: 3 }];
      },
      emissive(t, o) {
        if (o.cam >= 30) return;
        // la valla de leds: el color de la marca corriendo, con su nombre en bloques
        const bc = o.brandC, dk = K.rgb(bc[0] * .25, bc[1] * .25, bc[2] * .25), lit = K.rgb(...bc), wh = K.rgb(250, 250, 244), st = Math.min(.06, .5 / o.cam);
        for (let a = -30; a < END - .9; a += st) {
          const ph = ((a * 1.6 + t * 9) % 8 + 8) % 8;
          for (let z = .06; z < .56; z += st) { const p = xy(a, -9.24); K.plot(p[0], p[1], z, ph < 5 ? (ph > .6 && ph < 4.4 && z > .22 && z < .4 && (Math.floor(ph * 3) % 2) ? wh : lit) : dk); }
        }
        // flashes de los móviles en las dos gradas
        const f = Math.floor(t * 9);
        for (let k = 0; k < 18; k++) { if (K.hash(k, f) < .8) continue; const a = -20 + K.hash(k, 3) * 40, s = K.hash(k, 5) * 7 | 0, p = xy(a, -10.65 - s * .9); K.sphere(p[0], p[1], .45 + s * .5 + .9, .12, [255, 255, 250], 'gloss'); }
        for (let k = 0; k < 10; k++) { if (K.hash(k + 40, f) < .8) continue; const s = K.hash(k, 9) * 8 | 0, p = xy(END + s * .9 + .45, -8 + K.hash(k, 11) * 30); K.sphere(p[0], p[1], .45 + s * .5 + .9, .12, [255, 255, 250], 'gloss'); }
      }
    }));
    // ---- Plano de producto: peana negra con el filo encendido, la bota que gira despacio y el balón
    D().define('spot_prod', K => ({
      rx: 80, ry: 80, shadowK: .4, night: true,
      surface(x, y, ix, iy) { const r = Math.hypot(x, y), v = clamp(1 - r / 9, 0, 1); return K.rgb(10 + v * 16, 10 + v * 16, 14 + v * 22); },
      bake(o) {
        slab.S = o.cam;
        K.box(-1.5, -1.5, 0, 1.5, 1.5, .55, [42, 42, 50], 3);
        ballAt(K, .85, -.85, .55 + .34, .34);
      },
      people: () => [],
      dyn(o, t) {
        const yaw = -Math.PI / 4 + .2 + t * .16;
        boot(K, -.3, .2, .58, yaw, o.brandC, o.brandA, 1.75);
        K.castShadow(-.3, .2, .58, .7, 1, 0);
      },
      lights: () => [{ x: 0, y: 0, r: 3.4, k: 1.1 }, { x: -2.2, y: -1.4, r: 2.6, k: .5, col: 1 }],
      emissive(t, o) {
        // el filo de la peana, encendido con el color de la marca
        const c = K.rgb(...o.brandC), st = .4 / o.cam;
        for (let u = -1.5; u <= 1.5; u += st) for (const z of [.5, .5 + st]) { K.plot(1.505, u, z, c); K.plot(u, 1.505, z, c); }
      }
    }));
  }

  const K0 = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ------------------------------------------------------------ El guion: planos, cámara, foco y color
  const GRADE = {
    noche: { s: [18, 40, 92], sa: .38, h: [255, 222, 176], ha: .12, c: 1.16, sat: .82, lift: 3 },
    teal: { s: [8, 74, 92], sa: .42, h: [255, 176, 96], ha: .26, c: 1.22, sat: 1.06, lift: 0 },
    calido: { s: [64, 28, 66], sa: .26, h: [255, 204, 128], ha: .3, c: 1.12, sat: 1.16, lift: 2 },
    pack: { s: [12, 12, 22], sa: .2, h: [255, 242, 214], ha: .1, c: 1.25, sat: 1.1, lift: 0 }
  };
  const HEAD = (a, b, z) => [...xy(a, b), z];
  const SHOTS = [
    { id: 'general', dur: 2.6, scene: 'spot', beat: 'wait', s: 9, at: HEAD(1.6, -.5, .6), pan: [-44, 0], grade: 'noche', vig: .45,
      supers: [{ t: 'Minuto 93', cls: 'ad-tc', from: .4, to: 2.5 }, { t: 'Penalti', cls: 'ad-tc2', from: 1.1, to: 2.5 }] },
    { id: 'primer', dur: 1.9, scene: 'spot', beat: 'wait', s: 76, at: HEAD(STR[0], STR[1], 2.3), cx: FW * .6, pan: [0, 6], shake: 1, spot: [STR[0], STR[1], 2.1, 2.3], grade: 'teal', vig: .6, dof: { at: HEAD(STR[0], STR[1], 2.5), k: 1.5, tol: .45, lat: 1.2, w: .9 }, bokeh: 9 },
    { id: 'botas', dur: 1.3, scene: 'spot', beat: 'wait', s: 72, at: HEAD(STR[0] + .45, STR[1] - .1, .25), pan: [0, -12], spot: [STR[0] + .6, STR[1], .2, 2.6], grade: 'teal', vig: .5, dof: { at: HEAD(STR[0], STR[1], .12), from: HEAD(SPOT[0], SPOT[1], .26), k: 2, tol: .2, lat: 2.5, w: .4 } },
    { id: 'portero', dur: 1.3, scene: 'spot', beat: 'gk', s: 40, at: HEAD(GKP[0], GKP[1], 1.5), cx: FW * .36, shake: 1, spot: [GKP[0], GKP[1], 1.4, 2.6], grade: 'teal', vig: .55, dof: { at: HEAD(GKP[0], GKP[1], 1.4), k: 1.3, tol: .55, lat: 1.2, w: 1.3 }, whip: true },
    { id: 'disparo', dur: 2.3, scene: 'spot', beat: 'kick', s: 15, at: HEAD(2.2, 0, .9), pan: [-30, 0], grade: 'teal', vig: .4, ramp: true, hit: .78, goal: 1.1 },
    { id: 'grada', dur: 1.3, scene: 'spot', beat: 'grada', s: 19, at: HEAD(.2, -11.6, 2.3), shake: 2, grade: 'calido', vig: .5, dof: { at: HEAD(0, -11.1, 1.6), k: 1.1, tol: .9 }, flashIn: true },
    { id: 'celebra', dur: 2.3, scene: 'spot', beat: 'celebra', s: 24, at: HEAD(3.0, .9, 1.9), pan: [0, 10], grade: 'calido', vig: .5, flare: [.18, .1], dof: { at: HEAD(3.0, .9, 1.8), k: 1.2, tol: .8 } },
    { id: 'producto', dur: 3.8, scene: 'spot_prod', beat: '', s: 62, at: [0, 0, .95], cx: FW * .3, pan: [26, 0], grade: 'pack', vig: .6, fadeIn: true, pack: true }
  ];

  // ------------------------------------------------------------ Rodaje (se hornean todos los planos antes de empezar)
  function castFor(opts) {
    const S = { gender: opts.F ? 'F' : 'M', mgrG: 'M', user: 1, clubs: { 1: { name: opts.club.name, kit: opts.club.kit } } };
    const base = D().cast('aficion', { S, scene: ['campo', ''], pid: opts.pid || 9 }).o;
    const b = (TL.Marcas && TL.Marcas.B && TL.Marcas.B[opts.brand]) || { c: '#facc15', a: '#111111' };
    const bc = hex(b.c), ba = hex(b.a === '#111111' && bc[0] + bc[1] + bc[2] < 120 ? '#ffffff' : b.a);
    base.brandC = bc[0] + bc[1] + bc[2] < 90 ? [236, 236, 230] : bc; base.brandA = ba;
    base.pal = Object.assign({}, base.pal, { shoe: base.brandC });
    base.gk = { shirt: [96, 226, 120], stripe: [96, 226, 120], legs: [26, 28, 32], hair: [30, 26, 22], skin: [198, 146, 110], long: !!opts.F };
    base.ref = { shirt: [24, 24, 28], stripe: [24, 24, 28], legs: [24, 24, 28], hair: [40, 30, 24], skin: [222, 172, 136], long: false };
    // el rival viste lo contrario que tu club: claro si tu camiseta es oscura y al revés
    const k0 = base.kit[0], light = k0[0] * .3 + k0[1] * .59 + k0[2] * .11 > 140;
    base.riv = Object.assign({}, base.mates[0], light ? { shirt: [30, 44, 104], stripe: [30, 44, 104], legs: [22, 26, 52] } : { shirt: [236, 236, 240], stripe: [236, 236, 240], legs: [236, 236, 240] });
    return base;
  }
  async function shootAll(opts, onStep) {
    defineScenes();
    const base = castFor(opts), takes = [];
    BR = base.brandC; BRA = base.brandA;
    for (let i = 0; i < SHOTS.length; i++) {
      const sh = SHOTS[i], pw = Math.abs((sh.pan || [0, 0])[0]), ph = Math.abs((sh.pan || [0, 0])[1]), M = 4;   // margen para el temblor y el desenfoque
      const o = Object.assign({}, base, { beat: sh.beat, cam: sh.s, night: false, spot: sh.spot || null });
      const w = FW + pw + M * 2, h = FH + ph + M * 2;
      const cx = (sh.cx == null ? FW / 2 : sh.cx) + M + (sh.pan && sh.pan[0] < 0 ? pw : 0), cy = FH / 2 + M + (sh.pan && sh.pan[1] < 0 ? ph : 0);
      const tk = D().shoot(sh.scene, o, { w, h, s: sh.s, at: sh.at, cx, cy });
      tk.M = M; tk.sh = sh;
      takes.push(tk);
      if (onStep) onStep(i + 1, SHOTS.length);
      await new Promise(r => setTimeout(r, 0));
    }
    return takes;
  }

  // ------------------------------------------------------------ Postproducción de cada fotograma
  const out = new ImageData(FW, FH);
  const o32 = new Uint32Array(out.data.buffer);
  const RW = FW + 8, RH = FH + 8, R = new Float32Array(RW * RH), G = new Float32Array(RW * RH), B = new Float32Array(RW * RH), Z = new Float32Array(RW * RH);
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const hash3 = (x, y, f) => { let h = (x * 374761393 + y * 668265263 + f * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function develop(st, tk, t, frameN, fx) {
    const sh = tk.sh, M = tk.M, pan = sh.pan || [0, 0], p = ease(clamp(t / sh.dur, 0, 1));
    let ox = M + (pan[0] < 0 ? Math.abs(pan[0]) : 0) + Math.round(pan[0] * p), oy = M + (pan[1] < 0 ? Math.abs(pan[1]) : 0) + Math.round(pan[1] * p);
    const shk = (sh.shake || 0) + (fx.shake || 0);
    if (shk) { ox += Math.round((hash3(frameN, 1, 7) - .5) * 2 * shk); oy += Math.round((hash3(frameN, 2, 7) - .5) * 2 * shk); }
    ox -= 4; oy -= 4;
    const { pix, zb, W } = st;
    // 1) recorte con margen; lo transparente es el cielo de la noche (o el negro del estudio)
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const sx = clamp(ox + x, 0, st.W - 1), sy = clamp(oy + y, 0, st.H - 1), i = sy * W + sx, j = y * RW + x, c = pix[i];
      if ((c >>> 24) === 0) { const k = y / RH; R[j] = lerp(4, 14, k); G[j] = lerp(6, 20, k); B[j] = lerp(16, 38, k); Z[j] = -1e9; continue; }
      R[j] = c & 255; G[j] = c >> 8 & 255; B[j] = c >> 16 & 255; Z[j] = zb[i];
    }
    // 2) foco: lo que está a otra profundidad se desenfoca (y el foco puede viajar de un punto a otro)
    // en isométrica la profundidad solo crece hacia la cámara: lo que está al lado del sujeto se desenfoca por la distancia en pantalla
    let fd = null, fx0 = 0;
    const sx0 = ox + 4, S = tk.S;
    if (sh.dof) {
      const w1 = D().where(...sh.dof.at);
      if (sh.dof.from) { const w0 = D().where(...sh.dof.from), k = ease(clamp((t - .25) / .7, 0, 1)); fd = lerp(w0.d, w1.d, k); fx0 = lerp(w0.x, w1.x, k); }
      else { fd = w1.d; fx0 = w1.x; }
    }
    const lat = sh.dof && sh.dof.lat || 0, lw = sh.dof && sh.dof.w || 1;
    const grade = GRADE[sh.grade] || GRADE.noche, fade = fx.fade == null ? 1 : fx.fade;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const j = (y + 4) * RW + x + 4;
      let r, g, b;
      if (fd != null) {
        const z = Z[j], side = lat ? lat * Math.max(0, Math.abs(sx0 + x - fx0) / S - lw) : 0;
        const rad = z < -1e8 ? 3 : clamp(Math.round((Math.abs(z - fd) + side - sh.dof.tol) * sh.dof.k), 0, 3);
        if (rad) {
          let sr = 0, sg = 0, sb = 0, n = 0;
          for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { const q = j + dy * RW + dx; sr += R[q]; sg += G[q]; sb += B[q]; n++; }
          r = sr / n; g = sg / n; b = sb / n;
        } else { r = R[j]; g = G[j]; b = B[j]; }
      } else { r = R[j]; g = G[j]; b = B[j]; }
      // aberración cromática en el impacto
      if (fx.ab) { r = R[j - fx.ab] != null ? R[j - fx.ab] : r; b = B[j + fx.ab] != null ? B[j + fx.ab] : b; }
      // 3) color: contraste, sombras teñidas, luces teñidas, saturación
      let rr = r / 255, gg = g / 255, bb = b / 255;
      rr = (rr - .5) * grade.c + .5; gg = (gg - .5) * grade.c + .5; bb = (bb - .5) * grade.c + .5;
      const l = clamp(.3 * rr + .59 * gg + .11 * bb, 0, 1), ks = (1 - l) * (1 - l) * grade.sa, kh = l * l * grade.ha;
      rr = rr * (1 - ks - kh) + grade.s[0] / 255 * ks + grade.h[0] / 255 * kh;
      gg = gg * (1 - ks - kh) + grade.s[1] / 255 * ks + grade.h[1] / 255 * kh;
      bb = bb * (1 - ks - kh) + grade.s[2] / 255 * ks + grade.h[2] / 255 * kh;
      const l2 = .3 * rr + .59 * gg + .11 * bb;
      rr = l2 + (rr - l2) * grade.sat; gg = l2 + (gg - l2) * grade.sat; bb = l2 + (bb - l2) * grade.sat;
      // 4) viñeta tramada, destello anamórfico, grano
      const vx = x / FW - .5, vy = y / FH - .5, vg = 1 - (sh.vig || 0) * (vx * vx * 1.3 + vy * vy * 2.4) * 1.6 + BY[(y & 3) * 4 + (x & 3)] * .05;
      rr *= vg; gg *= vg; bb *= vg;
      if (sh.flare) {
        const fx0 = sh.flare[0] * FW + Math.sin(t * 1.3) * 6, fy0 = sh.flare[1] * FH, dyy = Math.abs(y - fy0), dxx = Math.abs(x - fx0);
        const streak = Math.exp(-dyy * .9) * Math.max(0, 1 - dxx / 260) * .55, core = Math.exp(-(dxx * dxx + dyy * dyy * 4) / 60) * .9;
        rr += (streak * .45 + core) * .9; gg += (streak * .75 + core) * .92; bb += (streak + core * .9);
      }
      // bokeh: discos de luz muy suaves en lo que está lejos del foco
      if (sh.bokeh && fd != null) {
        const z = Z[(y + 4) * RW + x + 4];
        if (z < -1e8 || Math.abs(z - fd) > 1.6) for (let k = 0; k < sh.bokeh; k++) {
          const bx = (hash3(k, 1, 3) * FW * 1.2 - FW * .1) - (ox - 4) * .6, by = hash3(k, 2, 3) * FH * .55, br = 6 + hash3(k, 3, 3) * 9, dd = Math.hypot(x - bx, y - by);
          if (dd < br) { const e = (dd > br - 1.2 ? .14 : .08) * (k % 3 === 0 ? 1 : .65), c = [255, 226, 176]; rr += c[0] / 255 * e; gg += c[1] / 255 * e; bb += c[2] / 255 * e; }
        }
      }
      const gr = (hash3(x, y, frameN) - .5) * .05;
      rr += gr + grade.lift / 255; gg += gr + grade.lift / 255; bb += gr + grade.lift / 255;
      if (fx.flash) { rr = lerp(rr, 1, fx.flash); gg = lerp(gg, .99, fx.flash); bb = lerp(bb, .95, fx.flash); }
      rr *= fade; gg *= fade; bb *= fade;
      o32[y * FW + x] = (255 << 24 | clamp(bb * 255, 0, 255) << 16 | clamp(gg * 255, 0, 255) << 8 | clamp(rr * 255, 0, 255)) >>> 0;
    }
    // barrido (whip pan) al final del plano: el cuadro se arrastra en horizontal
    if (fx.whip) {
      const n = Math.round(fx.whip * 24);
      for (let y = 0; y < FH; y++) { const row = y * FW; let ar = 0, ag = 0, ab = 0; const acc = [];
        for (let x = 0; x < FW; x++) { const c = o32[row + x]; acc.push(c); }
        for (let x = 0; x < FW; x++) { ar = 0; ag = 0; ab = 0; for (let k = 0; k < n; k++) { const c = acc[Math.min(FW - 1, x + k)]; ar += c & 255; ag += c >> 8 & 255; ab += c >> 16 & 255; } o32[row + x] = (255 << 24 | (ab / n) << 16 | (ag / n) << 8 | (ar / n)) >>> 0; }
      }
    }
    return out;
  }

  // ------------------------------------------------------------ Tiempo: cámara lenta, impacto, fogonazos y fundidos
  function timing(sh, t) {
    const fx = {};
    let tt = t;
    if (sh.ramp) {
      // cámara lenta desde justo antes del golpeo hasta que el balón entra; luego, tiempo real
      const a = sh.hit - .08, b = sh.goal + .1, slow = .45;
      tt = t < a ? t : t < a + (b - a) / slow ? a + (t - a) * slow : b + (t - a - (b - a) / slow);
      const sinceHit = tt - sh.hit;
      if (sinceHit > 0 && sinceHit < .06) { fx.flash = .28; fx.ab = 2; fx.shake = 2; }
      if (tt > sh.goal && tt < sh.goal + .25) { fx.shake = 3; fx.ab = 1; }
    }
    if (sh.whip && t > sh.dur - .25) fx.whip = (t - (sh.dur - .25)) / .25;
    if (sh.flashIn && t < .12) fx.flash = 1 - t / .12;
    if (sh.fadeIn) fx.fade = clamp(t / .5, 0, 1);
    if (sh.pack && t > sh.dur - .5) fx.fade = clamp((sh.dur - t) / .5, 0, 1);
    return { tt, fx };
  }

  // ------------------------------------------------------------ Sonido (Web Audio, sin archivos)
  function audio() {
    let ac = null;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination);
    const noiseBuf = (() => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
    const env = (g, t0, a, d, peak) => { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); };
    const S = {
      ac,
      thump(t0, f, peak) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f || 60, t0); o.frequency.exponentialRampToValueAtTime(32, t0 + .25); env(g, t0, .01, .28, peak || .9); o.connect(g).connect(master); o.start(t0); o.stop(t0 + .35); },
      noise(t0, dur, f0, f1, peak, q) { const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; bp.type = 'bandpass'; bp.Q.value = q || 1.2; bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(bp).connect(g).connect(master); s.start(t0); s.stop(t0 + dur + .05); },
      pad(t0, dur, notes, peak) { for (const n of notes) { const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = n; lp.type = 'lowpass'; lp.frequency.value = 700; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + dur * .4); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(lp).connect(g).connect(master); o.start(t0); o.stop(t0 + dur + .05); } },
      stab(t0, notes) { for (const n of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = n; env(g, t0, .01, 1.6, .22); o.connect(g).connect(master); o.start(t0); o.stop(t0 + 1.8); } }
    };
    return S;
  }
  function score(A, starts) {
    if (!A) return;
    const t0 = A.ac.currentTime + .05, at = i => t0 + starts[i];
    A.noise(t0, 2.6, 300, 500, .05, .6);                                  // murmullo del estadio
    A.pad(t0, 9.5, [55, 82.4, 110.2], .05);                                // tensión
    for (let k = 0; k < 6; k++) { A.thump(at(1) + k * .62, 58, .7); A.thump(at(1) + k * .62 + .16, 52, .45); }   // latido
    A.noise(at(3) + SHOTS[3].dur - .3, .35, 400, 4000, .25, .8);           // barrido
    const kick = at(4) + SHOTS[4].hit;
    A.thump(kick, 120, 1); A.noise(kick, .25, 1800, 600, .35, 2);          // golpeo
    A.noise(at(4) + 2.0, 3.6, 500, 900, .4, .5);                           // rugido de la grada
    A.thump(at(5), 70, .8);
    A.noise(at(7) - .6, .6, 300, 6000, .18, .7);                           // platillo al revés
    A.stab(at(7), [220, 277.2, 329.6, 440]); A.thump(at(7), 55, 1);        // golpe final
  }

  // ------------------------------------------------------------ Reproductor
  let css = false;
  function style() {
    if (css) return; css = true;
    const st = document.createElement('style');
    st.textContent = `
.ad-stage{position:fixed;inset:0;z-index:9000;background:#000;display:grid;place-items:center;font-family:'Bebas Neue',Impact,system-ui,sans-serif}
.ad-film{position:relative;line-height:0}
.ad-film canvas{image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.ad-sup{position:absolute;color:#f4f1ea;letter-spacing:.14em;text-transform:uppercase;line-height:1;opacity:0;transition:opacity .25s linear;text-shadow:0 1px 0 rgb(0 0 0 / .6)}
.ad-sup.on{opacity:1}
.ad-tc{left:4%;bottom:9%;font-size:clamp(14px,3.4vw,28px)}
.ad-tc2{left:4%;bottom:calc(9% + clamp(18px,4.2vw,34px));font-size:clamp(10px,2vw,16px);color:#facc15;letter-spacing:.3em}
.ad-pack{position:absolute;right:5%;top:50%;transform:translateY(-50%);text-align:right;opacity:0;transition:opacity .5s ease}
.ad-pack.on{opacity:1}
.ad-pack .brand-lockup{height:clamp(26px,7vw,56px);width:auto;display:block;margin-left:auto}
.ad-pack b{display:block;margin-top:.5em;font-weight:400;font-size:clamp(14px,3.6vw,30px);letter-spacing:.06em;color:#f4f1ea}
.ad-pack small{display:block;margin-top:.4em;font-family:system-ui,sans-serif;font-size:clamp(9px,1.7vw,12px);letter-spacing:.12em;text-transform:uppercase;color:#a8a29e;line-height:1.3}
.ad-ui{position:absolute;right:12px;top:12px;display:flex;gap:8px}
.ad-ui button{font:600 13px system-ui,sans-serif;color:#e7e5e4;background:rgb(255 255 255 / .08);border:1px solid rgb(255 255 255 / .18);border-radius:999px;padding:7px 14px;cursor:pointer}
.ad-ui button:focus-visible{outline:2px solid #facc15;outline-offset:2px}
.ad-load{position:absolute;color:#a8a29e;font:500 13px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.ad-tv{position:absolute;left:12px;top:14px;color:#78716c;font:600 11px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase}
.ad-rot{position:absolute;left:0;right:0;bottom:22px;text-align:center;color:#78716c;font:500 12px system-ui,sans-serif;letter-spacing:.06em;display:none}
@media (orientation:portrait){.ad-rot{display:block}}`;
    document.head.appendChild(st);
  }
  /** Rueda y emite el anuncio. Devuelve una promesa que se resuelve al acabar o al cerrarlo. */
  async function play(opts) {
    opts = Object.assign({ brand: 'Volt Athletic', club: { name: 'Club', kit: [['#c8102e', '#ffffff', 1]] }, F: false, sound: true }, opts || {});
    style();
    const stage = document.createElement('div');
    stage.className = 'ad-stage';
    stage.innerHTML = `<div class="ad-tv">Pausa publicitaria</div><div class="ad-load">Rodando… 0/${SHOTS.length}</div><div class="ad-ui"><button data-ad="close">Cerrar</button></div><div class="ad-rot">Gira el móvil para verlo en grande</div>`;
    document.body.appendChild(stage);
    let closed = false, raf = 0, A = null;
    const finish = () => new Promise(res => { stage._res = res; });
    const done = finish();
    const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); if (A && A.ac) A.ac.close().catch(() => {}); D().done(); stage.remove(); stage._res && stage._res(); };
    stage.addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; if (b.dataset.ad === 'close') close(); if (b.dataset.ad === 'again') { close(); play(opts); } });
    const onKey = e => { if (e.key === 'Escape') { close(); removeEventListener('keydown', onKey); } };
    addEventListener('keydown', onKey);
    if (opts.sound) A = audio();
    const load = stage.querySelector('.ad-load');
    const takes = await shootAll(opts, (i, n) => { load.textContent = `Rodando… ${i}/${n}`; });
    if (closed) return done;
    load.remove();
    // el fotograma, escalado en enteros si cabe (píxel limpio) y si no, al ancho
    const film = document.createElement('div'); film.className = 'ad-film';
    const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH;
    const dpr = window.devicePixelRatio || 1, availW = Math.min(innerWidth - 24, 1400), availH = innerHeight - 80;
    let sc = Math.floor(Math.min(availW / FW, availH / FH) * dpr) / dpr;
    if (sc < 1) sc = Math.min(availW / FW, availH / FH);
    cv.style.width = FW * sc + 'px'; cv.style.height = FH * sc + 'px';
    film.appendChild(cv);
    const club = opts.club.name;
    const lock = TL.Marcas && TL.Marcas.lockup ? TL.Marcas.lockup(opts.brand, { h: 56 }) : `<b>${esc(opts.brand)}</b>`;
    film.insertAdjacentHTML('beforeend', SHOTS.map((s, i) => (s.supers || []).map((u, k) => `<div class="ad-sup ${u.cls}" data-s="${i}" data-k="${k}">${esc(u.t)}</div>`).join('')).join('')
      + `<div class="ad-pack">${lock}<b>Hasta el último segundo.</b><small>Patrocinador oficial<br>${esc(club)}</small></div>`);
    stage.appendChild(film);
    const ctx = cv.getContext('2d');
    const starts = []; let acc = 0; for (const s of SHOTS) { starts.push(acc); acc += s.dur; }
    const total = acc;
    score(A, starts);
    const sups = [...film.querySelectorAll('.ad-sup')], pack = film.querySelector('.ad-pack');
    const t0 = performance.now(); let last = -1;
    const tick = () => {
      if (closed) return;
      const el = (performance.now() - t0) / 1000, f = Math.floor(el * FPS);
      if (el >= total) {
        stage.querySelector('.ad-ui').innerHTML = '<button data-ad="again">Otra vez</button><button data-ad="close">Cerrar</button>';
        return;
      }
      if (f !== last) {
        last = f;
        const tf = f / FPS;
        let i = 0; while (i < SHOTS.length - 1 && tf >= starts[i + 1]) i++;
        const sh = SHOTS[i], tk = takes[i], t = tf - starts[i], { tt, fx } = timing(sh, t);
        D().use(tk);
        const st = D().still(tt);
        ctx.putImageData(develop(st, tk, tt, f, fx), 0, 0);
        for (const s of sups) { const u = SHOTS[+s.dataset.s].supers[+s.dataset.k]; s.classList.toggle('on', +s.dataset.s === i && t >= u.from && t <= u.to); }
        pack.classList.toggle('on', !!sh.pack && t > .9 && t < sh.dur - .35);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return done;
  }

  TL.Anuncio = { play, SHOTS, FW, FH, FPS, shootAll, develop, timing };
})();
