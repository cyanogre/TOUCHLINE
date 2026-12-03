/* TOUCHLINE — identidad visual de las marcas patrocinadoras (ficticias)
 *
 * Cada marca tiene su símbolo dibujado a mano, sus colores, su tipografía y su composición, para que parezca una marca
 * de verdad y no se parezca a ninguna otra. Tres maneras de pintarla:
 * - lockup(marca): el logo completo (símbolo + nombre) sobre su placa, a todo color.
 * - badge(marca, px): el icono (símbolo dentro de su forma), para huecos pequeños.
 * - mono(marca, tinta, fondo): el logo a una tinta, como se estampa en la camiseta.
 * Las tipografías vienen de Google Fonts y solo se piden las letras que usa cada marca (fonts()). Sin conexión se ven
 * con una fuente parecida del sistema. Los anchos de los textos están medidos con la fuente real (WID, abajo).
 */
(function () {
  'use strict';
  const TL = window.TL;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // ------------------------------------------------------------ Tipografías
  const FONTS = {
    play: { fam: 'Playfair Display', q: 'Playfair+Display:ital,wght@0,800;1,700', gen: 'Georgia, serif' },
    dms: { fam: 'DM Serif Display', q: 'DM+Serif+Display:ital@0;1', gen: 'Georgia, serif' },
    cin: { fam: 'Cinzel', q: 'Cinzel:wght@700', gen: 'Georgia, serif' },
    grot: { fam: 'Space Grotesk', q: 'Space+Grotesk:wght@500;700', gen: 'system-ui, sans-serif' },
    bebas: { fam: 'Bebas Neue', q: 'Bebas+Neue', gen: 'Impact, sans-serif' },
    fred: { fam: 'Fredoka', q: 'Fredoka:wght@600', gen: 'system-ui, sans-serif' },
    right: { fam: 'Righteous', q: 'Righteous', gen: 'system-ui, sans-serif' },
    comf: { fam: 'Comfortaa', q: 'Comfortaa:wght@700', gen: 'system-ui, sans-serif' },
    mich: { fam: 'Michroma', q: 'Michroma', gen: 'system-ui, sans-serif' },
    arch: { fam: 'Archivo Black', q: 'Archivo+Black', gen: '"Arial Black", sans-serif' },
    russo: { fam: 'Russo One', q: 'Russo+One', gen: 'system-ui, sans-serif' },
    orb: { fam: 'Orbitron', q: 'Orbitron:wght@800', gen: 'system-ui, sans-serif' },
    pac: { fam: 'Pacifico', q: 'Pacifico', gen: 'cursive' },
    pix: { fam: 'Press Start 2P', q: 'Press+Start+2P', gen: 'monospace' },
    syne: { fam: 'Syne', q: 'Syne:wght@800', gen: 'system-ui, sans-serif' }
  };
  const famOf = k => `'${FONTS[k].fam}', ${FONTS[k].gen}`;
  /** Atributos de un texto de marca: familia, grosor y cursiva. */
  function fontAttrs(k, it, w) {
    const wt = w || (k === 'grot' ? 700 : k === 'play' ? (it ? 700 : 800) : k === 'cin' ? 700 : k === 'fred' ? 600 : k === 'comf' ? 700 : k === 'orb' ? 800 : k === 'syne' ? 800 : 400);
    return `font-family="${esc(famOf(k))}" font-weight="${wt}"${it ? ' font-style="italic"' : ''}`;
  }

  // ------------------------------------------------------------ Geometría auxiliar
  const f1 = n => Math.round(n * 10) / 10;
  function star(cx, cy, r, ri, n, rot) {
    const p = [];
    for (let i = 0; i < n * 2; i++) { const a = (rot || -90) * Math.PI / 180 + i * Math.PI / n, rr = i % 2 ? ri : r; p.push(`${f1(cx + rr * Math.cos(a))},${f1(cy + rr * Math.sin(a))}`); }
    return 'M' + p.join('L') + 'Z';
  }
  function gear(cx, cy, ro, ri, n) {
    const p = [], st = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) {
      const a = i * st;
      [[ri, -0.5], [ro, -0.28], [ro, 0.28], [ri, 0.5]].forEach(([r, k]) => p.push(`${f1(cx + r * Math.cos(a + k * st))},${f1(cy + r * Math.sin(a + k * st))}`));
    }
    return 'M' + p.join('L') + 'Z';
  }
  const blade = (c, ang) => `<path d="M20 15 C18.4 11 18.6 6 20 1.5 C21.4 6 21.6 11 20 15 Z" fill="${c}" transform="rotate(${ang} 20 15)"/>`;
  const PIX = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#a855f7'];
  function pixelP(mono) {
    const rows = ['XXX.', 'X..X', 'XXX.', 'X...', 'X...'];
    let out = '', k = 0;
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') out += `<rect x="${7 + x * 7}" y="${2.5 + y * 7}" width="6.2" height="6.2" rx="1" fill="${mono || PIX[k++ % PIX.length]}"/>`; }));
    return out;
  }

  // ------------------------------------------------------------ Las marcas
  // c: color principal · a: acento · k: color de los huecos (por defecto, el de la placa) · plate: placa (blanca si no)
  // lay: 'h' (símbolo + nombre) · 'hr' (nombre en dos colores) · 'h2a' / 'h2b' (rótulo pequeño encima / debajo) ·
  //      'oval' (nombre dentro de un óvalo) · 'tag' (nombre en una etiqueta inclinada) · 'chip' (nombre + etiqueta)
  // t1/f1 (texto y fuente principales), t2/f2 (secundario), it (cursiva), ls (espaciado entre letras, en em)
  // badge: forma del icono ('ci' círculo, 'sq' cuadrado, 'hex', 'sh' escudo) · bg/fg/a2: colores del icono
  // m(c, a, k): el símbolo, en una caja de 40 × 40
  const B = {
    // ---- Banca
    'Banco Atlas': { c: '#12305c', a: '#c9a227', lay: 'h2a', t1: 'ATLAS', f1: 'play', t2: 'BANCO', f2: 'grot', ls2: 0.42, badge: 'ci', bg: '#12305c', fg: '#f1f5f9', a2: '#e3b341',
      m: (c, a) => `<circle cx="20" cy="18" r="14.5" fill="none" stroke="${c}" stroke-width="3"/><ellipse cx="20" cy="18" rx="6" ry="14.5" fill="none" stroke="${c}" stroke-width="2.3"/><path d="M6.5 13.5h27M6.5 22.5h27" stroke="${c}" stroke-width="2.3"/><path d="M7 33.5Q20 40 33 33.5" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>` },
    'Nordia Bank': { c: '#0f766e', a: '#5eead4', lay: 'hr', t1: 'nordia', f1: 'grot', t2: 'bank', f2: 'grot', w2: 500, c2: '#64748b', badge: 'sq', bg: '#0f766e', fg: '#ffffff', a2: '#99f6e4',
      m: (c, a, k) => `<path d="M20 1.5L24.2 15.8L38.5 20L24.2 24.2L20 38.5L15.8 24.2L1.5 20L15.8 15.8Z" fill="${c}"/><path d="M20 1.5L24.2 15.8L20 20Z" fill="${a}"/><circle cx="20" cy="20" r="2.6" fill="${k}"/>` },
    'Caja Meridiana': { c: '#c2410c', a: '#f59e0b', lay: 'h2a', t1: 'Meridiana', f1: 'dms', t2: 'CAJA', f2: 'grot', ls2: 0.5, c2: '#9a3412', badge: 'ci', bg: '#c2410c', fg: '#ffffff', a2: '#fcd34d',
      m: (c, a) => `<path d="M6 25A14 14 0 0 1 34 25Z" fill="${a}"/><path d="M3 29.5h34M7.5 34.5h25M12.5 39h15" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` },
    'Fidelis Banca': { c: '#7f1d1d', a: '#c08552', lay: 'h2b', t1: 'FIDELIS', f1: 'cin', ls1: 0.08, t2: 'BANCA PRIVADA', f2: 'grot', ls2: 0.32, c2: '#a16207', badge: 'sq', bg: '#7f1d1d', fg: '#e9c58f', a2: '#fff4dc',
      m: (c, a, k) => `<path d="M20 2L35 7.5V19C35 29 28.5 35 20 38.5C11.5 35 5 29 5 19V7.5Z" fill="${c}"/><path d="M9 10.2L20 6.3L31 10.2" fill="none" stroke="${a}" stroke-width="1.8"/><circle cx="20" cy="18" r="4.4" fill="${k}"/><path d="M17.9 20.5h4.2l1.5 8.5h-7.2Z" fill="${k}"/>` },
    'Crédito Austral': { c: '#1e3a8a', a: '#fbbf24', lay: 'h2a', t1: 'AUSTRAL', f1: 'bebas', ls1: 0.12, t2: 'CRÉDITO', f2: 'grot', ls2: 0.45, c2: '#b45309', badge: 'sq', bg: '#1e3a8a', fg: '#1e3a8a', a2: '#fbbf24', k: '#ffffff', square: true,
      m: (c, a, k) => `<rect x="1.5" y="1.5" width="37" height="37" rx="9" fill="${c}"/><path d="${star(20, 8.5, 3.8, 1.6, 5)}${star(20, 31.5, 4.4, 1.8, 5)}${star(10.5, 19.5, 3.5, 1.4, 5)}${star(29, 17, 3.2, 1.3, 5)}${star(25, 25.5, 2, 0.85, 5)}" fill="${k}"/>` },
    // ---- Telecomunicaciones
    'Voxa': { c: '#db2777', a: '#7c3aed', lay: 'h', t1: 'voxa', f1: 'fred', badge: 'ci', bg: '#db2777', fg: '#ffffff', a2: '#fbcfe8',
      m: (c, a) => `<path d="M3 7L20 35L37 7" fill="none" stroke="${c}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 7L20 23.5L29.5 7" fill="none" stroke="${a}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="9" r="3" fill="${c}"/>` },
    'Telinka': { c: '#ea580c', a: '#1f2937', lay: 'h', t1: 'telinka', f1: 'right', tc: '#1f2937', badge: 'sq', bg: '#ea580c', fg: '#ffffff', a2: '#1f2937',
      m: (c, a) => `<rect x="2.5" y="11" width="22" height="15" rx="7.5" fill="none" stroke="${c}" stroke-width="4.6"/><rect x="15.5" y="14" width="22" height="15" rx="7.5" fill="none" stroke="${a}" stroke-width="4.6"/><path d="M15.5 21.5v-3" stroke="${c}" stroke-width="4.6"/>` },
    'Onda Móvil': { c: '#0891b2', a: '#0c4a6e', lay: 'hr', t1: 'onda', f1: 'comf', tc: '#0c4a6e', t2: 'móvil', f2: 'comf', c2: '#0891b2', badge: 'ci', bg: '#0891b2', fg: '#ffffff', a2: '#0891b2', bare: true,
      m: (c, a, k) => `<circle cx="20" cy="20" r="18.5" fill="${c}"/><path d="M4.5 22C9.5 13.5 14.5 13.5 20 22S30.5 30.5 35.5 22" fill="none" stroke="${k}" stroke-width="4.2" stroke-linecap="round"/><path d="M8 29.5C12 25 15.5 25.5 19 29" fill="none" stroke="${k}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` },
    'Fibrix': { c: '#22c55e', a: '#86efac', plate: '#0b0f0c', lay: 'h', t1: 'FIBRIX', f1: 'mich', ls1: 0.06, tc: '#f8fafc', badge: 'sq', bg: '#0b0f0c', fg: '#22c55e', a2: '#86efac',
      m: (c, a) => `<path d="M3 5L29 20M3 12.5L29 20M3 20H29M3 27.5L29 20M3 35L29 20" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="20" r="6" fill="${a}"/><circle cx="32" cy="20" r="2.6" fill="${c}"/>` },
    // ---- Energía
    'Solaris Energía': { c: '#f59e0b', a: '#ea580c', lay: 'h2b', t1: 'solaris', f1: 'arch', tc: '#c2410c', t2: 'ENERGÍA', f2: 'grot', ls2: 0.5, c2: '#d97706', badge: 'ci', bg: '#ea580c', fg: '#fde68a', a2: '#fff7ed',
      m: (c, a) => `<path d="M8 29A12 12 0 0 1 32 29Z" fill="${c}"/>${[180, 150, 120, 90, 60, 30, 0].map(d => { const r = d * Math.PI / 180; return `<path d="M${f1(20 + 15 * Math.cos(r))} ${f1(29 - 15 * Math.sin(r))}L${f1(20 + 19.5 * Math.cos(r))} ${f1(29 - 19.5 * Math.sin(r))}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; }).join('')}<path d="M2.5 33.5h35" stroke="${a}" stroke-width="3.6" stroke-linecap="round"/>` },
    'Ventum': { c: '#16a34a', a: '#14532d', lay: 'h', t1: 'VENTUM', f1: 'bebas', ls1: 0.22, tc: '#14532d', badge: 'sq', bg: '#16a34a', fg: '#ffffff', a2: '#dcfce7',
      m: (c, a) => `<path d="M19 15h2l1.6 23h-5.2Z" fill="${a}"/>${blade(c, 0)}${blade(c, 120)}${blade(c, 240)}<circle cx="20" cy="15" r="2.8" fill="${a}"/>` },
    'Hidra Power': { c: '#2563eb', a: '#06b6d4', lay: 'h2b', t1: 'HIDRA', f1: 'russo', it: 1, tc: '#1d4ed8', t2: 'POWER', f2: 'russo', ls2: 0.55, c2: '#0891b2', badge: 'ci', bg: '#2563eb', fg: '#ffffff', a2: '#a5f3fc',
      m: (c, a, k) => `<path d="M20 1.5S6.5 16.5 6.5 25A13.5 13.5 0 0 0 33.5 25C33.5 16.5 20 1.5 20 1.5Z" fill="${c}"/><path d="M22.5 12L13.5 26H20L16.8 35.5L27.5 21H21Z" fill="${k}"/>` },
    'Ecovolt': { c: '#65a30d', a: '#365314', lay: 'h', t1: 'ecovolt', f1: 'comf', tc: '#365314', badge: 'sh', bg: '#365314', fg: '#a3e635', a2: '#ecfccb',
      m: (c, a, k) => `<path d="M5 35C5 14 17.5 4 37 3.5C37 23 26.5 35 5 35Z" fill="${c}"/><path d="M5 35L22 18" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="M23 9.5L15 22H20.5L17 31L28 17H22.2Z" fill="${k}"/>` },
    // ---- Aerolíneas
    'Aerolínea Polar': { c: '#0c4a6e', a: '#38bdf8', lay: 'h2a', t1: 'POLAR', f1: 'grot', ls1: 0.3, t2: 'AEROLÍNEA', f2: 'grot', w2: 500, ls2: 0.38, c2: '#0284c7', badge: 'ci', bg: '#0c4a6e', fg: '#e0f2fe', a2: '#38bdf8', bare: true,
      m: (c, a, k) => `<circle cx="20" cy="20" r="18.5" fill="${a}"/>${[0, 60, 120].map(d => `<g transform="rotate(${d} 20 20)"><path d="M20 5V35" stroke="${k}" stroke-width="2.8" stroke-linecap="round"/><path d="M16.5 8.5L20 11.5L23.5 8.5M16.5 31.5L20 28.5L23.5 31.5" fill="none" stroke="${k}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}<circle cx="20" cy="20" r="3" fill="${c}"/>` },
    'SkyNomad': { c: '#0284c7', a: '#f97316', lay: 'hr', t1: 'Sky', f1: 'fred', tc: '#f97316', t2: 'Nomad', f2: 'fred', c2: '#0369a1', badge: 'sq', bg: '#0284c7', fg: '#ffffff', a2: '#fdba74',
      m: (c, a) => `<path d="M3 33C11 33 12.5 12 21.5 12C28 12 28.5 22 22 22C15.5 22 17 9 30 7" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/><path d="M28.5 2.5L38.5 5.5L30 11.5L30.8 7Z" fill="${a}"/>` },
    'Azul Airways': { c: '#1d4ed8', a: '#60a5fa', lay: 'h2b', t1: 'AZUL', f1: 'arch', it: 1, t2: 'AIRWAYS', f2: 'grot', ls2: 0.62, c2: '#1e3a8a', badge: 'sq', bg: '#1d4ed8', fg: '#ffffff', a2: '#93c5fd',
      m: (c, a) => `<path d="M2 31L15 9H24L11 31Z" fill="${c}"/><path d="M14 31L27 9H33.5L20.5 31Z" fill="${a}"/><path d="M24.5 31L37.5 9H40L27 31Z" fill="${c}" opacity=".6"/>` },
    'Fly Meridian': { c: '#172554', a: '#dc2626', lay: 'hr', t1: 'Fly', f1: 'dms', it: 1, tc: '#dc2626', t2: 'Meridian', f2: 'dms', c2: '#172554', badge: 'ci', bg: '#172554', fg: '#ffffff', a2: '#f87171',
      m: (c, a) => `<circle cx="19" cy="21" r="15.5" fill="none" stroke="${c}" stroke-width="2.8"/><path d="M19 5.5C10.5 13 10.5 29 19 36.5M3.5 21H34.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M5 32C12.5 16 26 9 36.5 9.5" fill="none" stroke="${a}" stroke-width="3" stroke-linecap="round"/><circle cx="36.5" cy="9.5" r="2.8" fill="${a}"/>` },
    // ---- Automoción
    'Kaizen Motors': { c: '#dc2626', a: '#111827', lay: 'h2b', t1: 'KAIZEN', f1: 'russo', ls1: 0.08, tc: '#111827', t2: 'MOTORS', f2: 'grot', ls2: 0.6, c2: '#dc2626', badge: 'sq', bg: '#111827', fg: '#f87171', a2: '#ffffff',
      m: (c, a) => `<path d="M32.5 10.5A15.5 15.5 0 1 0 34.5 27" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M15 11V29M15 20.5L25 11M17.5 19L26 29" stroke="${a}" stroke-width="3.8" fill="none"/>` },
    'Valdor': { c: '#111111', a: '#9ca3af', lay: 'h', t1: 'VALDOR', f1: 'cin', ls1: 0.28, badge: 'sh', bg: '#18181b', fg: '#e4e4e7', a2: '#a1a1aa',
      m: (c, a) => `<path d="M20 2.5L35 8.5V20.5C35 30 28 35.5 20 38.5C12 35.5 5 30 5 20.5V8.5Z" fill="none" stroke="${a}" stroke-width="2.2"/><path d="M11 12L20 30.5L29 12" fill="none" stroke="${c}" stroke-width="4.6"/><path d="M15 12H25" stroke="${a}" stroke-width="1.6"/>` },
    'Rinaldi Auto': { c: '#b91c1c', a: '#fef3c7', lay: 'oval', t1: 'Rinaldi', f1: 'pac', badge: 'ci', bg: '#b91c1c', fg: '#fef3c7', a2: '#b91c1c', bare: true,
      m: (c, a) => `<ellipse cx="20" cy="20" rx="18.5" ry="14" fill="${c}"/><ellipse cx="20" cy="20" rx="15.5" ry="11" fill="none" stroke="${a}" stroke-width="1.4"/><text x="20.5" y="26.5" text-anchor="middle" font-size="17" fill="${a}" ${fontAttrs('pac')}>R</text>` },
    'Torque EV': { c: '#1f2937', a: '#84cc16', lay: 'chip', t1: 'TORQUE', f1: 'orb', ls1: 0.06, t2: 'EV', f2: 'orb', badge: 'ci', bg: '#1f2937', fg: '#84cc16', a2: '#1f2937',
      m: (c, a, k) => `<path d="${gear(20, 20, 18.5, 14.5, 9)}" fill="${c}"/><circle cx="20" cy="20" r="9.5" fill="${k}"/><path d="M21.5 12.5L15 21.5H19.5L17.5 27.5L25 18.5H20.5Z" fill="${a}"/>` },
    // ---- Tecnología
    'Nexo Tech': { c: '#7c3aed', a: '#a78bfa', lay: 'hr', t1: 'nexo', f1: 'grot', t2: 'tech', f2: 'grot', w2: 500, c2: '#a78bfa', badge: 'hex', bg: '#7c3aed', fg: '#ffffff', a2: '#ddd6fe',
      m: (c, a) => `<path d="M9.5 29L20 9.5L31 27Z" fill="none" stroke="${a}" stroke-width="2.6"/><circle cx="9.5" cy="29" r="6.3" fill="${c}"/><circle cx="20" cy="9.5" r="6.3" fill="${c}"/><circle cx="31" cy="27" r="6.3" fill="${c}"/>` },
    'Quanta': { c: '#4338ca', a: '#ec4899', lay: 'h', t1: 'QUANTA', f1: 'orb', ls1: 0.1, badge: 'sq', bg: '#1e1b4b', fg: '#ffffff', a2: '#f472b6',
      m: (c, a) => `<circle cx="18.5" cy="18.5" r="12.5" fill="none" stroke="${c}" stroke-width="4.6"/><path d="M24 24L35 35" stroke="${c}" stroke-width="5" stroke-linecap="round"/><ellipse cx="18.5" cy="18.5" rx="17.5" ry="5.6" fill="none" stroke="${a}" stroke-width="2.2" transform="rotate(-32 18.5 18.5)"/><circle cx="33" cy="9.5" r="2.3" fill="${a}"/>` },
    'Pixelia': { c: '#0f172a', a: '#f43f5e', lay: 'h', t1: 'PIXELIA', f1: 'pix', s1: 0.62, badge: 'sq', bg: '#0f172a', fg: '#ffffff', a2: '#f43f5e', multi: true,
      m: (c, a, k, mono) => pixelP(mono ? c : null) },
    'Orbis Cloud': { c: '#0284c7', a: '#f97316', lay: 'h2b', t1: 'orbis', f1: 'comf', t2: 'CLOUD', f2: 'grot', ls2: 0.7, c2: '#f97316', badge: 'ci', bg: '#0284c7', fg: '#ffffff', a2: '#fdba74',
      m: (c, a) => `<path d="M11 30.5H29.5A7 7 0 0 0 28.5 16.6A9.3 9.3 0 0 0 11.2 17.3A6.6 6.6 0 0 0 11 30.5Z" fill="${c}"/><ellipse cx="20" cy="22" rx="18.5" ry="6.2" fill="none" stroke="${a}" stroke-width="2.4" transform="rotate(-16 20 22)"/>` },
    // ---- Material deportivo
    'Strider': { c: '#111111', a: '#e11d48', lay: 'h', t1: 'STRIDER', f1: 'arch', it: 1, ls1: 0.02, badge: 'sq', bg: '#111111', fg: '#ffffff', a2: '#fb7185',
      m: (c, a) => `<path d="M35 5H15L7 19.5H23.5L19.5 28H3.5L1.5 34H25L33 19.5H16.5L20.5 11H32.5Z" fill="${c}"/><path d="M28 34H38.5L36.5 29H30Z" fill="${a}"/>` },
    'Kaze Sport': { c: '#0d9488', a: '#134e4a', lay: 'h2b', t1: 'KAZE', f1: 'bebas', ls1: 0.2, t2: 'SPORT', f2: 'grot', ls2: 0.75, c2: '#134e4a', badge: 'ci', bg: '#0d9488', fg: '#ffffff', a2: '#ccfbf1',
      m: (c, a) => `<path d="M3 12.5H25A5 5 0 1 0 20 7.5" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><path d="M3 21H31A5 5 0 1 1 26 26" fill="none" stroke="${a}" stroke-width="3.6" stroke-linecap="round"/><path d="M8 29.5H19" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>` },
    'Volt Athletic': { c: '#facc15', a: '#111111', k: '#111111', lay: 'h2b', t1: 'VOLT', f1: 'russo', it: 1, tc: '#111111', t2: 'ATHLETIC', f2: 'grot', ls2: 0.42, c2: '#a16207', badge: 'sq', bg: '#111111', fg: '#facc15', a2: '#111111',
      m: (c, a, k) => `<path d="M20 1L39 20L20 39L1 20Z" fill="${c}"/><path d="M23.5 7.5L12 22H19L16 32.5L28 17H21Z" fill="${k}"/>` },
    'Ardent': { c: '#be123c', a: '#fb923c', lay: 'h', sz: 0.8, t1: 'ARDENT', f1: 'syne', ls1: 0.1, badge: 'sq', bg: '#be123c', fg: '#ffffff', a2: '#fdba74',
      m: (c, a) => `<path d="M20 3L38 36H2Z" fill="none" stroke="${c}" stroke-width="3.6" stroke-linejoin="round"/><path d="M20 12.5C25.5 18.5 27.5 23 24 29.5C23 25.5 21.2 24.2 20 22.2C18.8 26.2 16 27.2 16 31.5C11.8 26 14 19 20 12.5Z" fill="${a}"/>` },
    'Lince Sportswear': { c: '#d97706', a: '#1c1917', lay: 'h2b', t1: 'LINCE', f1: 'bebas', ls1: 0.14, tc: '#1c1917', t2: 'SPORTSWEAR', f2: 'grot', ls2: 0.3, c2: '#b45309', badge: 'hex', bg: '#1c1917', fg: '#f59e0b', a2: '#fafaf9',
      m: (c, a, k) => `<path d="M5.5 2.5L14.5 14L7.5 17.5ZM34.5 2.5L25.5 14L32.5 17.5Z" fill="${a}"/><path d="M8 15.5L20 11.5L32 15.5L34.5 26L20 37.5L5.5 26Z" fill="${c}"/><path d="M11.5 22L18 24.2L12.8 26.6ZM28.5 22L22 24.2L27.2 26.6Z" fill="${k}"/><path d="M17.8 29.5H22.2L20 32.5Z" fill="${a}"/>` },
    // ---- Criptomonedas
    'BitNova': { c: '#f97316', a: '#fbbf24', k: '#7c2d12', lay: 'hr', t1: 'Bit', f1: 'grot', tc: '#ea580c', t2: 'Nova', f2: 'grot', c2: '#7c2d12', badge: 'ci', bg: '#1c1917', fg: '#f97316', a2: '#fbbf24',
      m: (c, a, k) => `<path d="${star(20, 20, 19, 12.5, 8, -90)}" fill="${c}"/><circle cx="20" cy="20" r="10" fill="${a}"/><text x="20.3" y="25.5" text-anchor="middle" font-size="14" fill="${k === a ? c : k}" ${fontAttrs('orb')}>B</text>` },
    'Coinly': { c: '#10b981', a: '#065f46', lay: 'h', t1: 'coinly', f1: 'fred', tc: '#065f46', badge: 'sq', bg: '#10b981', fg: '#ffffff', a2: '#064e3b',
      m: (c, a, k) => `<path d="M3.5 30.5H21M3.5 36H25" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/><circle cx="25" cy="15" r="12.5" fill="${c}"/><circle cx="25" cy="15" r="8" fill="none" stroke="${k}" stroke-width="2.4"/><path d="M27.8 11.8A4.4 4.4 0 1 0 27.8 18.2" fill="none" stroke="${k}" stroke-width="2.4" stroke-linecap="round"/>` },
    'HODLX Exchange': { c: '#a3e635', a: '#ffffff', plate: '#09090b', lay: 'h2b', t1: 'HODLX', f1: 'orb', ls1: 0.08, tc: '#ffffff', t2: 'EXCHANGE', f2: 'grot', ls2: 0.5, c2: '#a3e635', badge: 'sq', bg: '#09090b', fg: '#a3e635', a2: '#ffffff',
      m: (c, a) => `<path d="M6 34L34 6M21.5 6H34V18.5" fill="none" stroke="${c}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 6L15.5 15.5M24.5 24.5L34 34" stroke="${a}" stroke-width="4.8" stroke-linecap="round"/>` },
    'MoonChain': { c: '#6d28d9', a: '#a78bfa', lay: 'hr', t1: 'Moon', f1: 'right', t2: 'Chain', f2: 'right', c2: '#a78bfa', badge: 'ci', bg: '#1e1b4b', fg: '#ddd6fe', a2: '#a78bfa',
      m: (c, a) => `<path d="M24.5 3A17 17 0 1 0 37 28.5A13.5 13.5 0 1 1 24.5 3Z" fill="${c}"/><circle cx="29.5" cy="10.5" r="3.4" fill="none" stroke="${a}" stroke-width="2.2"/><circle cx="34.5" cy="15.5" r="3.4" fill="none" stroke="${a}" stroke-width="2.2"/>` },
    // ---- Casas de apuestas
    'BetMundo': { c: '#dc2626', a: '#facc15', lay: 'hr', t1: 'Bet', f1: 'russo', t2: 'Mundo', f2: 'russo', c2: '#111111', badge: 'ci', bg: '#facc15', fg: '#dc2626', a2: '#111111', bare: true,
      m: (c, a, k) => `<circle cx="20" cy="20" r="18" fill="${c}"/><path d="M20 2C11.5 9.5 11.5 30.5 20 38M20 2C28.5 9.5 28.5 30.5 20 38M2 20H38" fill="none" stroke="${k}" stroke-width="2.2"/><circle cx="20" cy="20" r="5.5" fill="${a}"/>` },
    'ApuestaYa': { c: '#111111', a: '#facc15', lay: 'tag', t1: 'ApuestaYa!', f1: 'arch', it: 1, badge: 'sq', bg: '#111111', fg: '#facc15', a2: '#111111',
      m: (c, a, k) => `<path d="M2 9.5H38V16A4 4 0 0 0 38 24V30.5H2V24A4 4 0 0 0 2 16Z" fill="${a}"/><path d="M12.5 20L18 25.5L28.5 14.5" fill="none" stroke="${c}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 11V29" stroke="${c}" stroke-width="1.4" stroke-dasharray="2 2"/>` },
    'GoalOdds': { c: '#15803d', a: '#111827', lay: 'hr', t1: 'GOAL', f1: 'bebas', ls1: 0.08, t2: 'ODDS', f2: 'bebas', ls2: 0.08, c2: '#111827', badge: 'sq', bg: '#15803d', fg: '#ffffff', a2: '#bbf7d0',
      m: (c, a, k) => `<path d="M8.5 11V32M14 11V32M19.5 11V32M25 11V32M30.5 11V32M4 17.5H36M4 24H36" stroke="${c}" stroke-width="1.1" opacity=".55"/><path d="M4 33V10H36V33" fill="none" stroke="${c}" stroke-width="3.6" stroke-linejoin="round"/><circle cx="27" cy="28.5" r="5.5" fill="${a}"/><circle cx="27" cy="28.5" r="2" fill="${k}"/>` },
    // ---- Moda rápida
    'Moda Pronto': { c: '#111111', a: '#ec4899', lay: 'h2b', t1: 'Moda', f1: 'play', it: 1, t2: 'PRONTO', f2: 'grot', w2: 500, ls2: 0.9, c2: '#ec4899', badge: 'ci', bg: '#fce7f3', fg: '#111111', a2: '#ec4899',
      m: (c, a) => `<path d="M20 13.5A4.5 4.5 0 1 1 24.5 9" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 13.5L3 29.5H37Z" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="35" r="2.8" fill="${a}"/>` },
    'Urban Thread': { c: '#374151', a: '#f97316', lay: 'hr', sz: 0.74, gap: 5, t1: 'urban', f1: 'syne', t2: 'thread', f2: 'syne', c2: '#f97316', badge: 'sq', bg: '#111827', fg: '#e5e7eb', a2: '#fb923c',
      m: (c, a, k) => `<path d="M7 35L32 5.5" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="29.8" cy="8.2" rx="1.4" ry="3" transform="rotate(40 29.8 8.2)" fill="${k}"/><path d="M30.5 9C41 18.5 4.5 19.5 11 30C15 36.5 26.5 31 24 24" fill="none" stroke="${a}" stroke-width="2.6" stroke-linecap="round"/>` },
    // ---- Material deportivo (start-ups)
    'Fénix Sport': { c: '#ea580c', a: '#b91c1c', lay: 'h', t1: 'FÉNIX', f1: 'russo', it: 1, ls1: 0.08, tc: '#c2410c', badge: 'ci', bg: '#7c2d12', fg: '#fb923c', a2: '#fde047',
      m: (c, a) => `<path d="M20 37C16 28.5 8 26 1.5 13.5C9.5 17.5 13.5 18 16.8 22C13.8 14 14 8 20 1.5C26 8 26.2 14 23.2 22C26.5 18 30.5 17.5 38.5 13.5C32 26 24 28.5 20 37Z" fill="${c}"/><path d="M20 31C18 26.5 18 22.5 20 16.5C22 22.5 22 26.5 20 31Z" fill="${a}"/>` },
    'Zenit Kits': { c: '#0f766e', a: '#0f172a', lay: 'h2b', t1: 'ZENIT', f1: 'mich', ls1: 0.08, tc: '#0f172a', t2: 'KITS', f2: 'grot', ls2: 1, c2: '#0f766e', badge: 'hex', bg: '#0f172a', fg: '#2dd4bf', a2: '#ffffff',
      m: (c, a, k) => `<path d="M1.5 36.5L15.5 12L22 22.5L27 16L38.5 36.5Z" fill="${c}"/><path d="M15.5 12L12.2 17.8H18.8Z" fill="${k}"/><circle cx="27" cy="5.5" r="3.4" fill="${a}"/>` }
  };

  // Anchos medidos con la fuente real, a tamaño 100 (texto principal, secundario). Se rellenan abajo (WID).
  const WID = {
    "Banco Atlas": [318.5, 538.2],
    "Nordia Bank": [308.8, 238.4],
    "Caja Meridiana": [445.3, 447.6],
    "Fidelis Banca": [455.5, 1163.4],
    "Crédito Austral": [352.5, 714.6],
    "Voxa": [213.2],
    "Telinka": [312.8],
    "Onda Móvil": [273.5, 273.3],
    "Fibrix": [487.9],
    "Solaris Energía": [286.7, 747],
    "Ventum": [379.6],
    "Hidra Power": [330, 652.3],
    "Ecovolt": [375.1],
    "Aerolínea Polar": [458.8, 857.2],
    "SkyNomad": [156.9, 317.3],
    "Azul Airways": [239.3, 852.2],
    "Fly Meridian": [130.7, 394.1],
    "Kaizen Motors": [426.1, 760.4],
    "Valdor": [606.7],
    "Rinaldi Auto": [314.5],
    "Torque EV": [525, 176.9],
    "Nexo Tech": [233.3, 223.1],
    "Quanta": [557.5],
    "Pixelia": [700],
    "Orbis Cloud": [270.9, 667.6],
    "Strider": [397.8],
    "Kaze Sport": [234.4, 684.4],
    "Volt Athletic": [253.5, 776.6],
    "Ardent": [783.4],
    "Lince Sportswear": [240.9, 940.6],
    "BitNova": [138.6, 238.2],
    "Coinly": [267.9],
    "HODLX Exchange": [450.4, 899.4],
    "MoonChain": [253.4, 260.8],
    "BetMundo": [175, 343],
    "ApuestaYa": [490.8],
    "GoalOdds": [185.4, 190.4],
    "Moda Pronto": [257.3, 920.7],
    "Urban Thread": [472, 535.4],
    "Fénix Sport": [347],
    "Zenit Kits": [462.4, 607.2]
  };
  const SIZE = { h: [25], hr: [25, 25], h2a: [23, 9.5], h2b: [23, 9.5], oval: [24], tag: [21], chip: [20, 13] };
  /** Ancho de un texto de la marca a un tamaño (medido si se puede; si no, estimado). */
  function tw(name, i, size) {
    const w = WID[name] && WID[name][i];
    if (w) return w * size / 100;
    const b = B[name], t = i ? b.t2 : b.t1, k = i ? b.f2 : b.f1;
    const per = { bebas: 0.42, mich: 0.95, orb: 0.82, pix: 1, cin: 0.78, arch: 0.75, russo: 0.68, pac: 0.6 }[k] || 0.58;
    return t.length * size * (per + ((i ? b.ls2 : b.ls1) || 0));
  }

  // ------------------------------------------------------------ Dibujar
  function txt(x, y, size, s, k, color, ls, it, w, wd, anchor) {
    const L = ls ? ` letter-spacing="${f1(ls * size)}"` : '';
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(size)}" fill="${color}"${L} ${fontAttrs(k, it, w)} textLength="${f1(wd)}" lengthAdjust="spacingAndGlyphs"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
  }
  /**
   * Composición (sin placa): devuelve { w, h, body }. col: colores { c, a, k, t1, t2 } (todo a una tinta en la camiseta).
   */
  function compose(name, col, mono) {
    const b = B[name];
    const S = (SIZE[b.lay] || SIZE.h).map(v => v * (b.sz || 1)), x0 = 47;
    const mid = sz => 20 + sz * 0.35;   // línea base para que el texto quede centrado con el símbolo
    const mark = `<g>${b.m(col.c, col.a, col.k, mono)}</g>`;
    const w1 = tw(name, 0, S[0] * (b.s1 || 1)), w2 = b.t2 ? tw(name, 1, S[1] || S[0]) : 0;
    let body = '', W = 0;
    if (b.lay === 'h') {
      body = mark + txt(x0, mid(S[0] * (b.s1 || 1)), S[0] * (b.s1 || 1), b.t1, b.f1, col.t1, b.ls1, b.it, b.w1, w1);
      W = x0 + w1;
    } else if (b.lay === 'hr') {
      body = mark + txt(x0, mid(S[0]), S[0], b.t1, b.f1, col.t1, b.ls1, b.it, b.w1, w1) + txt(x0 + w1 + (b.gap || 1.5), mid(S[0]), S[1], b.t2, b.f2, col.t2, b.ls2, b.it2, b.w2, w2);
      W = x0 + w1 + (b.gap || 1.5) + w2;
    } else if (b.lay === 'h2a') {
      body = mark + txt(x0 + 1, 12.5, S[1], b.t2, b.f2, col.t2, b.ls2, 0, b.w2, w2) + txt(x0, 35, S[0], b.t1, b.f1, col.t1, b.ls1, b.it, b.w1, w1);
      W = x0 + Math.max(w1, w2 + 1);
    } else if (b.lay === 'h2b') {
      body = mark + txt(x0, 23.5, S[0], b.t1, b.f1, col.t1, b.ls1, b.it, b.w1, w1) + txt(x0 + 1, 36, S[1], b.t2, b.f2, col.t2, b.ls2, 0, b.w2, w2);
      W = x0 + Math.max(w1, w2 + 1);
    } else if (b.lay === 'oval') {
      const ow = w1 + 30;
      body = `<ellipse cx="${f1(ow / 2)}" cy="20" rx="${f1(ow / 2)}" ry="18.5" fill="${col.c}"/><ellipse cx="${f1(ow / 2)}" cy="20" rx="${f1(ow / 2 - 3.5)}" ry="15" fill="none" stroke="${col.k}" stroke-width="1.4"/>`
        + txt(ow / 2, 28, S[0], b.t1, b.f1, col.k, b.ls1, b.it, b.w1, w1, 'middle');
      W = ow;
    } else if (b.lay === 'tag') {
      const tw1 = w1 + 22;
      body = mark + `<path d="M${x0 + 6} 6H${f1(x0 + tw1 + 6)}L${f1(x0 + tw1 - 2)} 34H${x0 - 2}Z" fill="${col.a}"/>` + txt(x0 + 9, 27.5, S[0], b.t1, b.f1, mono ? col.k : col.c, b.ls1, b.it, b.w1, w1);
      W = x0 + tw1 + 6;
    } else if (b.lay === 'chip') {
      body = mark + txt(x0, 27.5, S[0], b.t1, b.f1, col.t1, b.ls1, b.it, b.w1, w1)
        + `<rect x="${f1(x0 + w1 + 5)}" y="11" width="${f1(w2 + 10)}" height="18" rx="4" fill="${col.a}"/>` + txt(x0 + w1 + 10, 25, S[1], b.t2, b.f2, mono ? col.k : col.c, 0, 0, b.w2, w2);
      W = x0 + w1 + 15 + w2;
    }
    return { w: Math.ceil(W + 1), h: 40, body };
  }
  const known = name => !!B[name];
  /** Logo a todo color sobre su placa (blanca o de la marca). */
  function lockup(name, o) {
    const b = B[name];
    if (!b) return null;
    o = o || {};
    fonts();
    const plate = b.plate || '#ffffff';
    const col = { c: b.c, a: b.a, k: b.k || plate, t1: b.tc || b.c, t2: b.c2 || b.a };
    const r = compose(name, col, false), pad = 9;
    const W = r.w + pad * 2, H = r.h + pad * 2;
    return `<svg class="brand-lockup" viewBox="0 0 ${W} ${H}" height="${o.h || 44}" role="img" aria-label="${esc(name)}"><rect width="${W}" height="${H}" rx="9" fill="${plate}"/><g transform="translate(${pad} ${pad})">${r.body}</g></svg>`;
  }
  /** A una tinta (camiseta): tinta = color del estampado; fondo = color de la tela (para los huecos). */
  function monoBody(name, ink, cloth) {
    const b = B[name];
    if (!b) return null;
    const col = { c: ink, a: ink, k: cloth, t1: ink, t2: ink };
    return compose(name, col, true);
  }
  function markMono(name, ink, cloth) { const b = B[name]; return b ? b.m(ink, ink, cloth, true) : ''; }
  /** El icono: el símbolo dentro de su forma. */
  function badge(name, px) {
    const b = B[name];
    if (!b) return null;
    fonts();
    const s = px || 40, bg = b.bg || b.c;
    const shape = b.badge === 'ci' ? `<circle cx="20" cy="20" r="19.5" fill="${bg}"/>`
      : b.badge === 'hex' ? `<path d="M20 .5L37 10.2V29.8L20 39.5L3 29.8V10.2Z" fill="${bg}"/>`
      : b.badge === 'sh' ? `<path d="M20 .5L37.5 6.5V19.5C37.5 30.5 29.5 36.5 20 39.5C10.5 36.5 2.5 30.5 2.5 19.5V6.5Z" fill="${bg}"/>`
      : `<rect x=".5" y=".5" width="39" height="39" rx="10" fill="${bg}"/>`;
    // Los símbolos que ya son una forma llena (círculo, óvalo, cuadrado) van más grandes y sin margen extra
    const k = b.bare || b.square ? 0.86 : 0.66, off = (40 - 40 * k) / 2;
    const inner = b.multi ? b.m(b.fg, b.a2, bg, false) : b.m(b.square ? bg : b.fg, b.a2 || b.a, b.square ? b.a2 || '#fff' : bg, false);
    return `<svg class="brand-badge" viewBox="0 0 40 40" width="${s}" height="${s}" role="img" aria-label="${esc(name)}">${b.square ? '' : shape}<g transform="translate(${f1(off)} ${f1(off)}) scale(${k})">${inner}</g></svg>`;
  }

  // ------------------------------------------------------------ Fuentes (solo las letras que hacen falta)
  let fontsOn = false;
  function fonts() {
    if (fontsOn || typeof document === 'undefined') return;
    fontsOn = true;
    const need = {};
    const add = (k, s) => { if (!k || !s) return; need[k] = (need[k] || '') + s; };
    for (const n in B) { const b = B[n]; add(b.f1, b.t1); add(b.f2, b.t2); }
    add('pac', 'R'); add('orb', 'B');
    for (const k in need) {
      const chars = [...new Set(need[k])].join('');
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = `https://fonts.googleapis.com/css2?family=${FONTS[k].q}&text=${encodeURIComponent(chars)}&display=swap`;
      document.head.appendChild(l);
    }
  }

  TL.Marcas = { B, FONTS, WID, known, lockup, badge, monoBody, markMono, fonts, compose };
})();
