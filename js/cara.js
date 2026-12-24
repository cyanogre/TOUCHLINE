/* TOUCHLINE — los rostros: cada persona del juego tiene cara, y siempre es la misma.
 *
 * No hay miles de dibujos guardados: hay 24 peinados y 24 caras por género (data/game/caras.js), dibujados con códigos
 * en lugar de colores. Aquí se combinan (el peinado encima, los rasgos debajo) y se pintan con la piel, el pelo y la
 * camiseta de cada cual. El nombre decide los rasgos; el país, lo más frecuente en piel y pelo; la edad, las canas, las
 * entradas y la barba. Cada pocas temporadas alguno cambia de peinado, como en la vida.
 * Un retrato mide 64×64, como el del Profe, y sabe hablar y parpadear: strip() incluye dos posturas y miradas laterales.
 * Las mismas piel y melena se usan en los muñecos del campo y de los dioramas. Cómo añadir caras: docs/CARAS.md. */
(function () {
  'use strict';
  const TL = window.TL;
  // Incluir la coronilla y la barbilla en los iconos de ambos equipos.
  const N = 64, HEAD = { w: 40, h: 40 }, CROP = { x: 6, y: 0, w: 52, h: 52 };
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

  // Pesos artísticos, no datos demográficos. Los 24 retratos se pueden combinar en cualquier país.
  // Los índices de ambas láminas se corresponden salvo por las barbas de la masculina.
  const pools = {
    norte: [0,1,2,4,5,21], islas: [0,2,3,4,15,22], centro: [0,1,2,3,4,5],
    este: [0,1,2,3,4,8], sur: [2,3,4,5,9,10,11,21],
    magreb: [3,4,5,9,10,11,14,17], africa: [12,13,14,15,16,17],
    caribe: [12,13,14,15,16,17,18,19], andes: [3,8,15,16,17,18,19,20],
    plata: [1,3,4,5,15,18,19,20], brasil: [3,4,12,13,14,15,16,17,18,19,20],
    asia: [6,7,8,19,20], india: [9,10,11,13,14,17]
  };
  for (const [region, ids] of Object.entries(pools)) ZONES[region].faces = ids;
  const countryFaces = {
    co: [3,4,12,13,15,16,17,18,19,20], jp: [6,7,8,19], kr: [6,7,8,20],
    cn: [6,7,8,19,20], mx: [3,4,10,15,18,19,20], pe: [8,15,17,18,19,20],
    ph: [6,7,8,10,18,19,20], id: [6,7,8,9,10,19,20], bd: pools.india
  };

  function faceIndex(g, country, key, age) {
    const local = countryFaces[country] || ZONE[country]?.faces;
    // Mantener la cara al cumplir años salvo cuando se desbloquea su propia barba o edad.
    const weights = Array.from({ length: 24 }, (_, i) => {
      const w = local?.includes(i) ? 8 : 1;
      return [i, g === 'M' && BEARD.includes(i) ? 1.5 : w];
    });
    const face = weigh(weights, rnd(key, 'cara'));
    if (g !== 'M') return face;
    if (age >= 48 && rnd(key, 'arrugas') < 0.45) return 6;
    if ((face === 6 && age < 45) || (BEARD.includes(face) && age < 21) || (FULL.includes(face) && age < 24)) {
      return weigh(weights.filter(([i]) => i !== 6 && !BEARD.includes(i)), rnd(key, 'joven'));
    }
    return face;
  }

  // Peinados (el orden es el de la lámina): r rizo muy cerrado, l liso u ondulado, n de cualquiera. El número es lo que se ve.
  const CUTS = {
    M: [['n', 9], ['r', 14], ['n', 7], ['r', 5], ['r', 4], ['r', 6], ['l', 3], ['l', 11], ['l', 8], ['l', 3], ['l', 7], ['old', 0], ['x', 0], ['r', 9], ['l', 6], ['n', 13], ['n', 9], ['r', 6], ['old', 0], ['r', 10], ['l', 10], ['l', 5], ['bald', 4], ['l', 9]],
    F: [['n', 13], ['n', 10], ['l', 6], ['n', 7], ['n', 9], ['n', 7], ['l', 7], ['r', 7], ['r', 8], ['r', 6], ['r', 5], ['l', 4], ['n', 2], ['l', 3], ['l', 5], ['l', 3], ['l', 6], ['l', 7], ['n', 6], ['l', 6], ['l', 6], ['r', 5], ['n', 5], ['l', 2]]
  };
  const LONG = { M: [4, 5, 9], F: [0, 1, 2, 5, 6, 14, 15, 16, 17, 18, 19, 20, 21, 23] };
  const BEARD = [16, 17, 18, 19, 20, 21, 22, 23], FULL = [19, 20, 23];

  // ------------------------------------------------------------ Azar que siempre da lo mismo
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; }
  const rnd = (key, salt) => hash(salt + '·' + key) / 4294967296;
  function weigh(list, r) {
    const tot = list.reduce((a, x) => a + x[1], 0);
    let k = r * tot;
    for (const x of list) { k -= x[1]; if (k < 0) return x[0]; }
    return list[list.length - 1][0];
  }

  /** Rasgos de alguien. o: { key (nombre), id opcional, g, code (país), age, year } */
  function traits(o) {
    const g = o.g === 'F' ? 'F' : 'M', country = String(o.code || '').toLowerCase(), z = ZONE[country] || ZONES.sur, k = o.key, age = o.age || 25;
    const skin = weigh(z.s.map((w, i) => [i, w]), rnd(k, 'piel'));
    let hair = weigh(Object.entries(skin >= 4 ? { negro: 88, moreno: 12 } : skin === 3 ? { negro: 58, moreno: 36, castano: 6 } : z.h), rnd(k, 'pelo'));
    // El peinado dura unos años
    const era = Math.floor(((o.year || 0) + hash(k) % 4) / 4);
    const curly = skin >= 4 ? 0.75 : skin === 3 ? 0.28 : 0.07;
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
    const face = faceIndex(g, country, o.id == null ? k : k + '|' + o.id, age);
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
    const year = S.season || 0, id = `${S.gender}|${p.id}|${code(S, p)}|${p.name}|${p.age}|${year}|${p.club}`;
    let d = memo.get(id);
    if (!d) {
      const [a, b] = kit(p.club >= 0 ? S.clubs[p.club] : null);
      d = { ...traits({ key: p.name, id: p.id, g: S.gender, code: code(S, p), age: p.age, year }), shirt: a, stripe: b };
      if (memo.size > 1500) memo.clear();
      memo.set(id, d);
    }
    return d;
  }
  /** Alguien que no juega (técnicos, entrenadores rivales): ropa de calle oscura con un toque del club. */
  function person(o) { return { ...traits(o), shirt: o.shirt || [38, 46, 58], stripe: null }; }

  // ------------------------------------------------------------ Dibujo
  // Se pinta a 128 y al final se hace la media de cada cuatro píxeles: 64×64, con todos los matices del original.
  const D = 128, LN = 1, SK = 2, WM = 3, HR = 4, SH = 5, WH = 6, BA = 7, EY = 8, IR = 9, ST = 10;   // qué es cada píxel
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
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4];
      atlas[g] = { a, w: im.width, brow: src.brow, marks: src.marks };
      if (!--left) { waiting.splice(0).forEach(f => f()); paint(document); }
    };
    im.src = src.png;
  }
  const ready = f => { if (left) waiting.push(f); else f(); };

  // De 5 (piel), 4 (pelo) o 1 color (tela) a los 12 tonos de luz de las láminas: de 0, el brillo, a 11, la sombra más honda
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const spread = (r, at) => at.map(v => { const i = Math.min(r.length - 2, Math.floor(v)); return mix(r[i], r[i + 1], v - i); });
  const tones = {};
  const skinTones = i => tones[i] || (tones[i] = (() => {
    const s = SKINS[i], t = spread(s, [0, 0.2, 0.6, 1, 1.35, 1.75, 2.15, 2.5, 2.9, 3.25, 3.6, 4]);
    t[0] = mix(s[0], [255, 238, 210], i < 4 ? 0.34 : 0.2);
    return { t, warm: t.map((c, k) => mix(c, i < 4 ? [206, 74, 66] : [138, 38, 34], k < 5 ? 0.17 : 0.24)), line: mix(s[4], LINE, 0.55) };
  })());
  const hairTones = k => tones[k] || (tones[k] = (() => {
    const h = HAIRS[k], t = spread(h, [0, 0, 0.35, 0.7, 1, 1.35, 1.7, 2.05, 2.4, 2.7, 3, 3]);
    t[0] = lift(h[0], lum(h[0]) < 90 ? 0.2 : 0.3); t[11] = mul(h[3], 0.7);
    return { t, line: mix(mul(h[3], 0.6), LINE, 0.4) };
  })());
  const cloth = c => { const dark = lum(c) < 60; return { t: [0.34, 0.24, 0.12, 0, 0.9, 0.81, 0.72, 0.63, 0.54, 0.46, 0.38, 0.32].map((k, i) => (i < 4 ? lift(c, dark ? k * 0.7 : k) : mul(c, k))), line: mix(mul(c, 0.25), LINE, 0.4) }; };

  const RGB = new Uint8Array(D * D * 3), ON = new Uint8Array(D * D), MAT = new Uint8Array(D * D);
  /** Pinta a alguien en 64×64. gesture: 'closed', 'small', 'open' o 'blink'. */
  function draw(x, d, gesture, ox, oy = 0, gaze = 0, inhale = false) {
    const A = atlas[d.g];
    if (!A) return;
    const col = (cell, px, py) => A.a[(Math.floor(cell / 8) * D + py) * A.w + cell % 8 * D + px];
    const sk = skinTones(d.skin), hr = hairTones(d.dye), br = hairTones(d.hair), S1 = cloth(d.shirt), S2 = d.stripe && cloth(d.stripe), band = cloth(lum(HAIRS[d.dye][1]) > 120 ? (lum(d.shirt) > 150 ? [58, 66, 84] : d.shirt) : [238, 236, 230]);   // la diadema, que se distinga del pelo
    const m = A.marks[d.face], fc = 24 + d.face;
    const put = (px, py, c) => { const i = py * D + px, j = i * 3; RGB[j] = c[0]; RGB[j + 1] = c[1]; RGB[j + 2] = c[2]; ON[i] = 1; };
    const isSkin = v => v === SK || v === WM;
    // 1. Qué hay en cada sitio: el peinado encima, los rasgos debajo
    const val = new Uint8Array(D * D);
    for (let py = 0; py < D; py++) for (let px = 0; px < D; px++) {
      const h = col(d.cut, px, py), f = col(fc, px, py), hm = h >> 4, fm = f >> 4;
      const brow = hm >= SK && hm !== HR && hm !== BA && hm !== ST && py < A.brow && (isSkin(fm) || fm === HR);   // la frente, las cejas y las arrugas son de la cara
      const top = !brow && (py < A.brow || h);
      const i = py * D + px, v = top ? h : f;
      val[i] = v; MAT[i] = (v >> 4) + (top ? 16 : 0); ON[i] = 0;
    }
    const mat = (px, py) => (px < 0 || py < 0 || px >= D || py >= D ? 0 : MAT[py * D + px] & 15), over = (px, py) => py >= 0 && px >= 0 && px < D && MAT[py * D + px] >= 16 && ((MAT[py * D + px] & 15) === HR || (MAT[py * D + px] & 15) === BA);
    // 2. Color, con la sombra que el pelo echa sobre la piel y la camiseta
    for (let py = 0; py < D; py++) for (let px = 0; px < D; px++) {
      const i = py * D + px, k = MAT[i] & 15, top = MAT[i] >= 16;
      if (!k) {
        // Extiende el contorno hacia fuera sin tapar rasgos ni mechones.
        if (mat(px - 1, py) || mat(px + 1, py) || mat(px, py - 1) || mat(px, py + 1)) put(px, py, LINE);
        continue;
      }
      let t = Math.max(0, Math.min(11, (val[i] & 15) - 2)), c;
      if (k === SK || k === WM || k === SH) {
        // Luz alta desde la izquierda. La sombra sigue el pómulo y la curva de la mandíbula.
        if (k !== SH && py >= 32 && py < 100) {
          const side = px + Math.max(0, py - 74) * 0.62;
          const shade = side >= 87 ? 3 : side >= 80 ? 2 : side >= 73 ? 1 : 0;
          if (t >= 3 && t < 9) t = Math.min(9, t + shade);
          if (px < 59 && px > 40 && t >= 2 && t <= 4 && py < 81) t--;
        }
        let n = 0;
        for (let q = 1; q <= 5 && !n; q++) if (over(px, py - q) || over(px - (q >> 1), py - q)) n = q < 3 ? 4 : q < 5 ? 2 : 1;
        if (!n && over(px - 2, py)) n = 2;
        if (n && !top) t = Math.min(10, Math.max(t, 3) + n);
      }
      if (k === SK) c = sk.t[t]; else if (k === WM) c = sk.warm[t];
      else if (k === HR) c = (top ? hr : br).t[t];
      else if (k === SH) c = (S2 && (px + 4) % 24 < 12 ? S2 : S1).t[t];
      else if (k === WH) c = WHITE; else if (k === BA) c = band.t[t]; else if (k === EY) c = LINE;
      else if (k === IR) c = mix(IRIS[d.iris], LINE, t > 5 ? 0.45 : 0);
      else if (k === ST) c = mix(sk.t[Math.min(11, t)], (top ? hr : br).t[6], top ? 0.6 : 0.42);
      else {                                                  // trazo: negro por fuera; por dentro, el color de lo que separa
        let out = 0, s = 0, h = 0, w = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const q = mat(px + dx, Math.min(D - 1, py + dy)); if (!q) out++; else if (isSkin(q)) s++; else if (q === HR) h++; else if (q !== LN) w++; }
        c = out ? LINE : s >= h && s >= w ? sk.line : h >= w ? hr.line : S1.line;
      }
      put(px, py, c);
    }
    // 3. Gestos
    // Desplazar la mirada dentro del ojo, conservando el contorno y las pestañas.
    if (gaze) {
      for (const [l, t, r, b] of m.o) {
        for (let y = t + 3; y < b; y++) {
          for (let px = gaze > 0 ? r : l; px >= l && px <= r; px -= gaze) {
            const from = px - gaze * 2;
            if (![WH, EY, IR].includes(mat(px, y)) || ![WH, EY, IR].includes(mat(from, y))) continue;
            const i = (y * D + from) * 3;
            put(px, y, RGB.subarray(i, i + 3));
          }
        }
      }
    }
    if (gesture === 'blink') {
      for (const e of m.o) {
        const cx = (e[0] + e[2]) / 2, rx = (e[2] - e[0]) / 2 + 0.5, yb = Math.max(e[3] - 1, e[1] + 4);
        // La pestaña se extiende más allá del blanco del ojo.
        for (let py = e[1] - 2; py <= yb + 3; py++) for (let px = e[0] - 3; px <= e[2] + 3; px++) {
          if (over(px, py) || !mat(px, py) || mat(px, py) === HR) continue;
          const u = (px - cx) / (rx + 2), lid = yb - 2 - 3 * u * u;
          const shade = (px >= 75 ? 1 : 0) + (py <= e[1] ? 6 : py < lid ? 4 : 3);
          put(px, py, Math.abs(u) <= 1 && Math.abs(py - lid) < 1.4 ? sk.line : sk.t[shade]);
        }
      }
    } else if (gesture === 'small' || gesture === 'open') {
      const [a, b, y] = m.b, mid = (a + b) / 2, big = gesture === 'open', H = big ? 10 : 5, R = Math.max(6.5, Math.min(big ? 9 : 8, (b - a) / 2 - 1));
      for (let py = y - 2; py <= y + 3; py++) for (let px = a - 1; px <= b + 1; px++) if (mat(px, py) === LN && Math.abs(px - mid) < R + 3) put(px, py, sk.t[4]);
      for (let k = -1; k <= H + 2; k++) for (let px = Math.floor(mid - R - 1); px <= mid + R + 1; px++) {
        const u = (px - mid) / (R + 1), v = (k - H * 0.3) / (H * (k < H * 0.3 ? 0.62 : 0.86)), r = u * u + v * v, py = y + k;
        if (r > 1.0) { if (k > H * 0.6 && r < 1.42 && Math.abs(u) < 0.72 && mat(px, py) !== HR) put(px, py, sk.warm[5]); continue; }   // labio de abajo
        const tongue = big && (u * u) / 0.42 + ((k - H) / (H * 0.42)) ** 2 < 1;
        put(px, py, r > 0.74 ? sk.line : k <= (big ? 2 : 1) ? TEETH : tongue ? [186, 82, 76] : MOUTH);
      }
    }
    // 4. A la mitad: la media de cada cuatro
    const im = x.createImageData(N, N), o = im.data;
    const offset = inhale ? 1 : 0;  // medio píxel de pantalla, muestreado en la lámina original
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let q = 0; q < 4; q++) { const i = Math.min(D - 1, py * 2 + (q >> 1) + offset) * D + Math.min(D - 1, px * 2 + (q & 1) + offset); if (ON[i]) { r += RGB[i * 3]; g += RGB[i * 3 + 1]; b += RGB[i * 3 + 2]; n++; } }
      if (n) { const i = (py * N + px) * 4; o[i] = r / n; o[i + 1] = g / n; o[i + 2] = b / n; o[i + 3] = n * 63.75; }
    }
    x.putImageData(im, ox || 0, oy);
  }
  const keyOf = d => [d.g, d.skin, d.hair, d.dye, d.iris, d.cut, d.face, d.shirt.join('.'), d.stripe ? d.stripe.join('.') : ''].join('_');
  const urls = new Map(), strips = new Map(), known = new Map();
  function url(d, head) {
    const k = keyOf(d) + (head ? 'h' : '');
    let u = urls.get(k);
    if (!u) {
      const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
      cv.width = cv.height = N; draw(x, d, 'closed');
      if (head) {
        const c2 = document.createElement('canvas'), src = CROP;
        c2.width = HEAD.w; c2.height = HEAD.h;
        c2.getContext('2d').drawImage(cv, src.x, src.y, src.w, src.h, 0, 0, HEAD.w, HEAD.h);
        u = c2.toDataURL();
      } else u = cv.toDataURL();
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
      cv = document.createElement('canvas'); cv.width = N * 8; cv.height = N * 2;
      cv._head = CROP;
      const x = cv.getContext('2d', { willReadFrequently: true });
      const go = () => {
        cv._split = 38;
        for (const [i, g] of ['closed', 'small', 'open', 'blink'].entries()) {
          draw(x, d, g, i * N);
          draw(x, d, g, (4 + i) * N, 0, 0, true);
          draw(x, d, i < 2 ? 'closed' : 'small', i * N, N, i % 2 ? 1 : -1);
        }
        cv._ok = 1;
      };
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
