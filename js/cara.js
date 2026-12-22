/* TOUCHLINE — los rostros: cada persona del juego tiene cara, y siempre es la misma.
 *
 * No hay miles de dibujos guardados: hay 24 peinados y 24 caras por género (data/game/caras.js), dibujados con códigos
 * en lugar de colores. Aquí se combinan (el peinado encima, los rasgos debajo) y se pintan con la piel, el pelo y la
 * camiseta de cada cual. El nombre decide los rasgos; el país, lo más frecuente en piel y pelo; la edad, las canas, las
 * entradas y la barba. Cada pocas temporadas alguno cambia de peinado, como en la vida.
 * Un retrato mide 64×64, como el del Profe, y sabe hablar y parpadear: strip() da los cuatro gestos.
 * Las mismas piel y melena se usan en los muñecos del campo y de los dioramas. Cómo añadir caras: docs/CARAS.md. */
(function () {
  'use strict';
  const TL = window.TL;
  const N = 64, HEAD = { x: 12, y: 4, w: 40, h: 40 };
  const LINE = [14, 12, 16], WHITE = [244, 241, 234], MOUTH = [94, 32, 34], TEETH = [240, 234, 224];
  const rgb = h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
  const ramp = s => s.split(' ').map(rgb);

  // Piel: luz, base, sombra, sombra honda, línea
  const SKINS = ['fde0cb f6cdb2 dfa98c b97c62 7a4a3b', 'f9cfae efb892 d3946e a96a4a 6b3d2b', 'eebd92 dfa578 bf8055 935a38 5a3322',
    'd9a272 c68a5a a36c41 7a4c2c 4a2c1b', 'b98153 a36b41 83512f 5f3820 3a2114', '8f5c3c 7a4a2e 5f3721 432615 2a170d', '6a432e 563323 412519 2d1910 1b0e09'].map(ramp);
  // Pelo: brillo, claro, medio, oscuro
  const HAIRS = {
    negro: '4a4650 33303a 211f27 14121a', moreno: '6b4a35 4e3425 38241a 24160f', castano: '8d6243 6e4a31 523522 372315', trigo: 'c39a5c a17b43 7c5c30 563f20',
    rubio: 'ecd08a d2ae62 a98643 775b2c', rojo: 'd98048 b85c2c 8e421d 5f2a12', gris: 'c9c8c6 a5a4a4 7e7d80 57565a', blanco: 'f0eeea d3d0cc a9a6a4 777476',
    platino: 'fbf2d2 e8d9ac c4aa7c 8b774b'
  };
  for (const k in HAIRS) HAIRS[k] = ramp(HAIRS[k]);
  const IRIS = ['2b1a12', '4a2c1a', '7d5427', '4c6b3a', '3a6c96', '5c6d74'].map(rgb);   // casi negro, castaño, miel, verde, azul, gris
  // Qué es más frecuente en cada zona (pesos de las siete pieles y de los tonos de pelo). En todas hay de todo.
  const ZONES = {
    norte: { s: [34, 36, 10, 4, 5, 7, 4], h: { rubio: 24, trigo: 26, castano: 28, moreno: 14, rojo: 6, negro: 4 }, c: 'is no se fi dk fo ee lv lt' },
    islas: { s: [30, 34, 8, 4, 8, 10, 6], h: { castano: 32, trigo: 18, moreno: 22, rojo: 10, rubio: 10, negro: 8 }, c: 'gb-eng gb-sct gb-wls gb-nir ie gi' },
    centro: { s: [22, 38, 14, 6, 6, 9, 5], h: { castano: 32, moreno: 26, trigo: 20, rubio: 12, negro: 8, rojo: 3 }, c: 'de at ch nl be lu li cz pl sk hu ca au nz' },
    este: { s: [26, 44, 22, 4, 1, 2, 1], h: { castano: 34, moreno: 30, trigo: 18, rubio: 10, negro: 8 }, c: 'ru ua by md ro bg rs hr si ba me mk al xk ge kz' },
    sur: { s: [6, 34, 38, 10, 4, 5, 3], h: { moreno: 42, castano: 26, negro: 22, trigo: 6, rubio: 2, rojo: 1 }, c: 'es pt it gr mt cy ad il' },
    francia: { s: [12, 24, 14, 10, 14, 17, 9], h: { negro: 40, moreno: 30, castano: 20, trigo: 8, rubio: 3 }, c: 'fr us' },
    magreb: { s: [1, 12, 34, 34, 14, 4, 1], h: { negro: 58, moreno: 36, castano: 6 }, c: 'ma dz tn ly eg tr sy lb iq ir jo ps sa ae qa om ye am az af pk uz' },
    africa: { s: [0, 1, 2, 5, 18, 42, 32], h: { negro: 92, moreno: 8 }, c: 'ao bj bf bi cm cf td km cg cd ci er gq ga gm gh gn gw ke lr mg mw ml mr mu mz na ne ng rw sn sl so st tz tg ug zm zw' },
    caribe: { s: [0, 3, 6, 14, 28, 32, 17], h: { negro: 86, moreno: 14 }, c: 'ag bb bm cw do gd gy ht jm kn lc ms sr tt cv nc cu vu za' },
    andes: { s: [1, 10, 28, 38, 14, 6, 3], h: { negro: 66, moreno: 30, castano: 4 }, c: 'bo co cr ec gt hn mx pa pe pr sv ve ph id' },
    plata: { s: [8, 36, 36, 14, 3, 2, 1], h: { moreno: 42, castano: 26, negro: 22, trigo: 8, rubio: 2 }, c: 'ar uy cl py' },
    brasil: { s: [4, 18, 22, 20, 18, 12, 6], h: { negro: 52, moreno: 34, castano: 10, trigo: 4 }, c: 'br' },
    asia: { s: [14, 52, 26, 7, 1, 0, 0], h: { negro: 86, moreno: 12, castano: 2 }, c: 'jp kr kp cn tw hk th bd' },
    india: { s: [0, 2, 14, 34, 34, 13, 3], h: { negro: 94, moreno: 6 }, c: 'in lk' }
  };
  const ZONE = {};
  for (const z in ZONES) ZONES[z].c.split(' ').forEach(c => { ZONE[c] = ZONES[z]; });

  // Peinados (el orden es el de la lámina): r rizo muy cerrado, l liso u ondulado, n de cualquiera. El número es lo que se ve.
  const CUTS = {
    M: [['n', 9], ['r', 14], ['n', 7], ['r', 5], ['r', 4], ['r', 6], ['l', 3], ['l', 11], ['l', 8], ['l', 3], ['l', 7], ['old', 0], ['x', 0], ['r', 9], ['l', 6], ['n', 13], ['n', 9], ['r', 6], ['old', 0], ['r', 10], ['l', 10], ['l', 5], ['bald', 4], ['l', 9]],
    F: [['n', 13], ['n', 10], ['l', 6], ['n', 7], ['n', 9], ['n', 7], ['l', 7], ['r', 7], ['r', 8], ['r', 6], ['r', 5], ['l', 4], ['n', 2], ['l', 3], ['l', 5], ['l', 3], ['l', 6], ['l', 7], ['n', 6], ['l', 6], ['l', 6], ['r', 5], ['n', 5], ['l', 2]]
  };
  const LONG = { M: [4, 5, 9], F: [0, 1, 2, 5, 6, 14, 15, 16, 17, 18, 19, 20, 21, 23] };
  const BEARD = [16, 17, 18, 19, 20, 21, 22, 23], FULL = [19, 20, 23], AGED = [6];

  // ------------------------------------------------------------ Azar que siempre da lo mismo
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; }
  const rnd = (key, salt) => hash(salt + '·' + key) / 4294967296;
  function weigh(list, r) {
    const tot = list.reduce((a, x) => a + x[1], 0);
    let k = r * tot;
    for (const x of list) { k -= x[1]; if (k < 0) return x[0]; }
    return list[list.length - 1][0];
  }

  /** Rasgos de alguien. o: { key (nombre), g, code (país), age, year } */
  function traits(o) {
    const g = o.g === 'F' ? 'F' : 'M', z = ZONE[o.code] || ZONES.sur, k = o.key, age = o.age || 25;
    const skin = weigh(z.s.map((w, i) => [i, w]), rnd(k, 'piel'));
    let hair = weigh(Object.entries(skin >= 4 ? { negro: 88, moreno: 12 } : skin === 3 ? { negro: 58, moreno: 36, castano: 6 } : z.h), rnd(k, 'pelo'));
    // El peinado dura unos años
    const era = Math.floor(((o.year || 0) + hash(k) % 4) / 4);
    const curly = skin >= 4 ? 0.8 : skin === 3 ? 0.24 : 0.02;
    const want = rnd(k, 'rizo') < curly ? 'r' : 'l';
    let cut = weigh(CUTS[g].map((c, i) => [i, c[0] === want ? c[1] : c[0] === 'n' ? c[1] * 0.55 : c[0] === 'bald' ? (age >= 30 ? c[1] * 2.4 : c[1] * 0.5) : 0]).filter(c => c[1]), rnd(k, 'corte' + era));
    // Con los años, entradas
    if (g === 'M' && rnd(k, 'entradas') < (age - 29) * 0.045) cut = age > 36 ? (rnd(k, 'calvo') < 0.4 ? 22 : 11) : 18;
    const light = hair === 'rubio' || hair === 'rojo' || hair === 'trigo';
    const iris = weigh((skin >= 4 ? [60, 36, 4, 0, 0, 0] : light ? [2, 20, 16, 20, 32, 10] : hair === 'castano' ? [8, 44, 18, 14, 12, 4] : [30, 50, 12, 5, 2, 1]).map((w, i) => [i, w]), rnd(k, 'iris'));
    let dye = hair;
    if (age < 33 && rnd(k, 'tinte' + era) < 0.035) dye = 'platino';
    const grey = (age - 41) * 0.05;
    if (rnd(k, 'canas') < grey) hair = dye = age > 60 && rnd(k, 'blanco') < 0.5 ? 'blanco' : 'gris';
    // Los rasgos no cambian nunca; la barba, según la edad
    let face = Math.floor(rnd(k, 'cara') * 24);
    if (g === 'M') {
      if (age < 21 && BEARD.includes(face)) face = Math.floor(rnd(k, 'lampiño') * 16);
      else if (age < 24 && FULL.includes(face)) face = 16;
      if (age > 48 && rnd(k, 'arrugas') < 0.45) face = 6;
    }
    if (AGED.includes(face) && age < 33) face = 13;
    return { g, skin, hair, dye, iris, cut, face, long: LONG[g].includes(cut) };
  }

  // ------------------------------------------------------------ Quién es quién
  const mul = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
  const lift = (c, k) => c.map(v => Math.round(v + (255 - v) * k));
  function hex(h) {
    const m = /^#?([0-9a-f]{6})$/i.exec(h || ''), q = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(h || ''), l = /^hsl\((\d+)\s+(\d+)%\s+(\d+)%/.exec(h || '');
    if (m) return rgb(m[1]);
    if (q) return rgb(q[1] + q[1] + q[2] + q[2] + q[3] + q[3]);
    if (!l) return [110, 118, 116];
    const H = l[1] / 30, s = l[2] / 100, L = l[3] / 100, a = s * Math.min(L, 1 - L);
    return [0, 8, 4].map(n => { const k = (n + H) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); });
  }
  const code = (S, p) => (S.nations && S.nations[p.nat] ? S.nations[p.nat][1] : 'es');
  /** Colores de la camiseta de un club: [principal, segundo color si va a rayas]. */
  function kit(club) {
    const K = club && (club.kit || (window.TL_KITS && window.TL_KITS[club.name]));
    if (K && K[0]) return [hex(K[0][0]), K[0][2] ? hex(K[0][1]) : null];
    return [club ? hex(TL.U.clubColors(club.name)[0]) : [104, 112, 110], null];
  }
  const memo = new Map();
  function player(S, p) {
    const year = S.season || 0, id = `${S.gender}|${p.name}|${p.age}|${year}|${p.club}`;
    let d = memo.get(id);
    if (!d) {
      const [a, b] = kit(p.club >= 0 ? S.clubs[p.club] : null);
      d = { ...traits({ key: p.name, g: S.gender, code: code(S, p), age: p.age, year }), shirt: a, stripe: b };
      if (memo.size > 1500) memo.clear();
      memo.set(id, d);
    }
    return d;
  }
  /** Alguien que no juega (técnicos, entrenadores rivales): ropa de calle oscura con un toque del club. */
  function person(o) { return { ...traits(o), shirt: o.shirt || [38, 46, 58], stripe: null }; }

  // ------------------------------------------------------------ Dibujo
  const atlas = {};
  let left = 0;
  const waiting = [];
  function load(g) {
    const src = window.TL_CARAS && window.TL_CARAS[g];
    if (!src) return;
    left++;
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
      const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, im.width, im.height).data, a = new Uint8Array(im.width * im.height);
      for (let i = 0; i < a.length; i++) a[i] = Math.round(d[i * 4] / 17);
      atlas[g] = { a, w: im.width, brow: src.brow, marks: src.marks };
      if (!--left) { waiting.splice(0).forEach(f => f()); paint(document); }
    };
    im.src = src.png;
  }
  const ready = f => { if (left) waiting.push(f); else f(); };
  const at = (A, cell, x, y) => A.a[(Math.floor(cell / 8) * N + y) * A.w + cell % 8 * N + x];

  /** Pinta a alguien. gesture: 'closed', 'small', 'open' o 'blink'. */
  function draw(x, d, gesture, ox) {
    const A = atlas[d.g];
    if (!A) return;
    const im = x.createImageData(N, N), o = im.data;
    const sk = SKINS[d.skin], hr = HAIRS[d.dye], br = HAIRS[d.hair], S1 = [lift(d.shirt, 0.16), d.shirt, mul(d.shirt, 0.66)], S2 = d.stripe && [lift(d.stripe, 0.1), d.stripe, mul(d.stripe, 0.7)];
    const stub = i => sk[1].map((v, k) => Math.round(v * (1 - i) + hr[2][k] * i));
    const put = (px, py, c) => { const i = (py * N + px) * 4; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; };
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const h = at(A, d.cut, px, py), f = at(A, 24 + d.face, px, py), brow = h > 1 && h < 7 && py < A.brow && py > A.brow - 6 && f > 6 && f < 11, top = !brow && (py < A.brow || h);
      const c = top ? h : f;
      if (!c) continue;
      put(px, py, c === 1 ? LINE : c < 7 ? sk[c - 2] : c < 11 ? (top ? hr : br)[c - 7] : c < 14 ? (S2 && (px + 2) % 12 < 6 ? S2 : S1)[c - 11] : c === 14 ? WHITE : stub(top ? 0.55 : 0.38));
    }
    const m = A.marks[d.face];
    // El color de los ojos, en la fila de abajo de la pupila
    for (const e of m.o) for (let px = e[0]; px <= e[2]; px++) { const py = e[1] + (e[3] > e[1] ? 1 : 0); if (at(A, 24 + d.face, px, py) === 1 && !at(A, d.cut, px, py)) put(px, py, IRIS[d.iris]); }
    if (gesture === 'blink') {
      for (const e of m.o) for (let py = e[1] - 1; py <= e[3]; py++) for (let px = e[0] - 1; px <= e[2] + 1; px++) {
        const f = at(A, 24 + d.face, px, py);
        if (at(A, d.cut, px, py) || (f > 6 && f < 11)) continue;
        const lash = py === e[3] && px >= e[0] && px <= e[2];
        put(px, py, lash ? LINE : py === e[3] - 1 ? sk[2] : sk[1]);
      }
    } else if (gesture === 'small' || gesture === 'open') {
      const [a, b, y] = m.b, mid = Math.round((a + b) / 2), r = Math.max(3, Math.min(5, Math.round((b - a) / 2) - 1)), H = gesture === 'open' ? 4 : 2;
      for (let k = 0; k <= H; k++) for (let px = mid - r; px <= mid + r; px++) {
        const edge = k === H || px === mid - r || px === mid + r;
        if (k === H && (px === mid - r || px === mid + r)) continue;
        put(px, y + k, edge || k === 0 ? LINE : k === 1 ? TEETH : MOUTH);
      }
    }
    x.putImageData(im, ox || 0, 0);
  }
  const keyOf = d => [d.g, d.skin, d.hair, d.dye, d.iris, d.cut, d.face, d.shirt.join('.'), d.stripe ? d.stripe.join('.') : ''].join('_');
  const urls = new Map(), strips = new Map(), known = new Map();
  function url(d, head) {
    const k = keyOf(d) + (head ? 'h' : '');
    let u = urls.get(k);
    if (!u) {
      const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
      cv.width = cv.height = N; draw(x, d, 'closed');
      if (head) { const c2 = document.createElement('canvas'); c2.width = HEAD.w; c2.height = HEAD.h; c2.getContext('2d').drawImage(cv, -HEAD.x, -HEAD.y); u = c2.toDataURL(); } else u = cv.toDataURL();
      if (urls.size > 900) urls.clear();
      urls.set(k, u);
    }
    return u;
  }
  /** Tira con los cuatro gestos (cerrada, entreabierta, abierta, parpadeo), para que hable. */
  function strip(d) {
    const k = keyOf(d);
    let cv = strips.get(k);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = N * 4; cv.height = N;
      const x = cv.getContext('2d', { willReadFrequently: true });
      const go = () => { ['closed', 'small', 'open', 'blink'].forEach((g, i) => draw(x, d, g, i * N)); cv._ok = 1; };
      ready(go);
      if (strips.size > 60) strips.clear();
      strips.set(k, cv);
    }
    return cv;
  }
  /** Marcado de una cara. o: { head: solo la cabeza, 40×40 } */
  function html(d, cls, o) {
    if (!d || !window.TL_CARAS) return '';
    const head = !!(o && o.head), n = head ? HEAD.w : N;
    if (atlas[d.g]) return `<img class="cara ${head ? 'head ' : ''}${cls || ''}" src="${url(d, head)}" width="${n}" height="${n}" alt="" aria-hidden="true">`;
    const k = keyOf(d); known.set(k, d);
    return `<img class="cara ${head ? 'head ' : ''}${cls || ''}" data-cara="${k}" width="${n}" height="${n}" alt="" aria-hidden="true">`;
  }
  function paint(root) {
    root.querySelectorAll('img[data-cara]').forEach(el => { const d = known.get(el.dataset.cara); if (d) { el.src = url(d, el.classList.contains('head')); el.removeAttribute('data-cara'); } });
  }

  load('M'); load('F');
  TL.Cara = { traits, player, person, html, strip, url, draw, ready, kit, SKINS, HAIRS, code, _hash: hash };
})();
