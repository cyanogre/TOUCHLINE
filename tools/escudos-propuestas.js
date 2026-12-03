#!/usr/bin/env node
/*
 * TOUCHLINE — escudos redibujados a partir de los originales (prueba con la liga española).
 * Mismo estilo que los escudos propios (assets/escudos/propios): minimalistas, contorno oscuro grueso, ribete dorado,
 * colores planos y una banda grande con el nombre del juego. De cada original se queda su composición, sus colores
 * y sus elementos, simplificados. Escribe un SVG por club en assets/escudos/propuestas/.
 * Uso: node tools/escudos-propuestas.js
 * La letra de las bandas (Anton, tools/fuentes/) va dentro de cada SVG: al convertirlos en imagen no hay fuentes web.
 */
'use strict';
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'escudos', 'propuestas');
const ANTON = fs.readFileSync(path.join(__dirname, 'fuentes', 'anton-latin-400.woff2')).toString('base64');
const K = '#14161d';            // contorno
const GOLD = '#f3b61f', GOLD_D = '#b9800f', GOLD_L = '#ffd95c';
const SW = 5;                   // grosor del contorno

const head = id => `<defs><style>@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${ANTON}) format('woff2')}</style>
  <linearGradient id="${id}gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
  <linearGradient id="${id}gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD_L}"/><stop offset=".55" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient></defs>`;
/** Ribete dorado: contorno oscuro fuera, oro, y filete oscuro dentro. */
const rim = (id, d, w = 11) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 2 * SW}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#${id}gd)" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
/** Banda con el nombre: recta con un poco de arco, extremos plegados. */
function band(id, y, text, o = {}) {
  const w = o.w || 184, h = o.h || 34, x0 = 100 - w / 2, x1 = 100 + w / 2, sag = o.sag == null ? 6 : o.sag;
  const fill = o.fill || `url(#${id}gd)`, ink = o.ink || K, fold = o.fold || GOLD_D;
  const ends = `<path d="M${x0 + 10} ${y + 8} L${x0 - 14} ${y + 10} L${x0 - 4} ${y + h / 2 + 8} L${x0 - 14} ${y + h + 6} L${x0 + 10} ${y + h + 4}Z" fill="${fold}" stroke="${K}" stroke-width="${SW - 1}" stroke-linejoin="round"/>
    <path d="M${x1 - 10} ${y + 8} L${x1 + 14} ${y + 10} L${x1 + 4} ${y + h / 2 + 8} L${x1 + 14} ${y + h + 6} L${x1 - 10} ${y + h + 4}Z" fill="${fold}" stroke="${K}" stroke-width="${SW - 1}" stroke-linejoin="round"/>`;
  const body = `<path d="M${x0} ${y} Q100 ${y + sag} ${x1} ${y} V${y + h} Q100 ${y + h + sag} ${x0} ${y + h} Z" fill="${fill}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  const fs_ = o.fs || 25, tl = Math.min(w - 26, text.length * fs_ * 0.48);
  const tp = `<path id="${id}bt" d="M${x0 + 12} ${y + h / 2 + fs_ * 0.36} Q100 ${y + h / 2 + fs_ * 0.36 + sag} ${x1 - 12} ${y + h / 2 + fs_ * 0.36}" fill="none"/>`;
  return `${ends}${body}${tp}<text font-family="Anton" font-size="${fs_}" fill="${ink}" text-anchor="middle" letter-spacing="${o.ls == null ? 0.6 : o.ls}"><textPath href="#${id}bt" startOffset="50%" textLength="${tl.toFixed(0)}" lengthAdjust="spacingAndGlyphs">${text}</textPath></text>`;
}
/** Balón sencillo (como los de los escudos propios). */
const ball = (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 20})"><circle r="20" fill="${GOLD}" stroke="${K}" stroke-width="4"/><path d="M-20 -3 Q0 3 20 -3M-14 12 Q0 16 14 12M-5 -20 Q-11 0 -5 20M7 -20 Q13 0 7 20" fill="none" stroke="${K}" stroke-width="2.6"/><path d="M-11 -12 Q-5 -16 2 -15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></g>`;
/** Corona sencilla de tres puntas, con cruz o bola y una piedra. */
function crown(cx, y, w, o = {}) {
  const s = w / 80;
  return `<g transform="translate(${cx - w / 2} ${y}) scale(${s})" stroke="${K}" stroke-width="${SW / s * 0.8}" stroke-linejoin="round">
    <path d="M6 44 L2 14 L22 28 L40 6 L58 28 L78 14 L74 44 Z" fill="${GOLD}"/>
    <rect x="4" y="42" width="72" height="12" rx="3" fill="${GOLD_D}"/>
    <circle cx="40" cy="48" r="4.2" fill="${o.gem || '#d3132f'}" stroke-width="${SW / s * 0.5}"/>
    ${o.cross ? `<path d="M40 -8 V8 M33 -1 H47" stroke-width="${SW / s * 0.9}" stroke-linecap="round"/><path d="M40 -8 V8 M33 -1 H47" stroke="${GOLD}" stroke-width="${SW / s * 0.4}" stroke-linecap="round"/>` : `<circle cx="40" cy="4" r="5" fill="${GOLD}" stroke-width="${SW / s * 0.6}"/>`}</g>`;
}
const svg = (id, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="200" height="220">${head(id)}${body}</svg>`;

const E = {};

// Sebilra FC ← Sevilla FC: contorno con pico en el centro; arriba, a la izquierda tres figuras con aureola y a la
// derecha el monograma rojo; abajo franjas rojiblancas; balón en el centro; banda con el nombre en medio
E.C0482 = () => { const id = 'seb', d = 'M18 40 Q62 36 100 16 Q138 36 182 40 L180 116 C176 166 140 194 100 210 C60 194 24 166 20 116 Z';
  const fig = (x, big) => `<g transform="translate(${x} ${big ? 70 : 74})"><circle cx="0" cy="-16" r="${big ? 8 : 7}" fill="none" stroke="${GOLD}" stroke-width="3"/><circle cx="0" cy="-15" r="${big ? 5.5 : 5}" fill="${GOLD}" stroke="${K}" stroke-width="2"/><path d="M-9 ${big ? 22 : 18} L-7 -6 Q0 -10 7 -6 L9 ${big ? 22 : 18} Z" fill="${GOLD}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
  return svg(id, `<clipPath id="${id}c"><path d="${d}"/></clipPath>
    <g clip-path="url(#${id}c)"><rect width="200" height="220" fill="#fff"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${34 + i * 28}" y="104" width="15" height="120" fill="#d3132f"/>`).join('')}
      <path d="M100 30 V104 M0 104 H200" stroke="${K}" stroke-width="${SW}"/>
      ${fig(44)}${fig(60, true)}${fig(76)}
      <path d="M150 50 Q132 48 132 62 Q132 74 150 76 Q166 78 164 92 Q162 104 140 100" fill="none" stroke="#d3132f" stroke-width="7" stroke-linecap="round"/>
      <path d="M124 46 V100 M124 46 H140" fill="none" stroke="#d3132f" stroke-width="5" stroke-linecap="round"/>
    </g><path d="${d}" fill="url(#${id}gl)"/>${rim(id, d)}${band(id, 88, 'SEBILRA F.C.')}${ball(100, 150, 17)}`); };

// Velraleal CF ← Villarreal CF: círculo azul marino; rombo amarillo con franjas rojas; la C, la V y la F negras;
// corona con piedras; banda con el nombre abajo
E.C0484 = () => { const id = 'vel', loz = 'M100 50 L170 126 L100 204 L30 126 Z';
  const ink = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 4}" stroke-linecap="square"/><path d="${d}" fill="none" stroke="#111" stroke-width="${w}" stroke-linecap="square"/>`;
  return svg(id, `<circle cx="100" cy="126" r="76" fill="#1d3f8f"/><circle cx="100" cy="126" r="76" fill="url(#${id}gl)"/>
    <circle cx="100" cy="126" r="76" fill="none" stroke="${K}" stroke-width="${11 + 2 * SW}"/><circle cx="100" cy="126" r="76" fill="none" stroke="url(#${id}gd)" stroke-width="11"/><circle cx="100" cy="126" r="70" fill="none" stroke="${K}" stroke-width="2.2"/>
    <clipPath id="${id}c"><path d="${loz}"/></clipPath><path d="${loz}" fill="#ffd400"/>
    <g clip-path="url(#${id}c)">${[0, 1, 2, 3].map(i => `<rect x="${55 + i * 25}" y="40" width="12" height="180" fill="#d3132f"/>`).join('')}</g>
    <path d="${loz}" fill="none" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>
    ${ink('M66 113 A16 16 0 1 0 66 139', 9)}${ink('M136 110 V146 M136 110 H150 M136 126 H146', 8)}
    <path d="M74 82 H94 L100 114 L106 82 H126 L106 172 H94 Z" fill="#111" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>
    ${crown(100, 8, 92)}${band(id, 176, 'VELRALEAL C.F.', { fill: '#1d3f8f', ink: '#ffd400', fold: '#122a63' })}`); };

/** Silueta: el contorno oscuro rodea la forma entera, sin líneas por dentro. */
const sil = (shapes, fill, w = SW) => `<g fill="${K}" stroke="${K}" stroke-width="${2 * w}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;

// Cerda ← RC Celta: cruz de Santiago roja (flores en los brazos y punta de espada larga); escudito celeste con corona
// y la «C» de bandas blancas; banda con el nombre cruzando la espada
E.C0468 = () => { const id = 'cer';
  const flor = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle cx="0" cy="-10" r="9"/><circle cx="-10" cy="-1" r="7.5"/><circle cx="10" cy="-1" r="7.5"/></g>`;
  const cx = 'M91 20 H109 V80 H176 V98 H109 V150 L106 196 L100 216 L94 196 L91 150 V98 H24 V80 H91 Z';
  const sh = 'M64 56 H136 V96 C136 118 120 130 100 138 C80 130 64 118 64 96 Z';
  return svg(id, `${sil(`${flor(100, 20, 0)}${flor(24, 89, -90)}${flor(176, 89, 90)}<path d="${cx}"/>`, '#dd2347')}<path d="${cx}" fill="url(#${id}gl)"/>
    <path d="${sh}" fill="#8fd0f2"/>
    <path d="M114.1 79.1 A22 22 0 1 0 114.1 108.9" fill="none" stroke="#fff" stroke-width="8"/>
    <path d="M107.1 85.6 A11 11 0 1 0 107.1 102.4" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="${sh}" fill="url(#${id}gl)"/>${rim(id, sh, 8)}
    ${crown(100, 22, 50)}${band(id, 140, 'R.C. CERDA', { w: 150, h: 30, fs: 23 })}`); };

// Rayu Varecamu ← Rayo Vallecano: escudo apaisado blanco con ribete dorado; armas de Vallecas a la izquierda; rayo
// rojo en diagonal; las iniciales R, V y M a la derecha; banda con el nombre abajo
E.C0478 = () => { const id = 'ray', d = 'M16 46 C16 32 28 26 42 26 H158 C172 26 184 32 184 46 V108 C184 148 148 176 100 198 C52 176 16 148 16 108 Z';
  const T = (x, y, s, t) => `<text x="${x}" y="${y}" font-family="Anton" font-size="${s}" fill="${K}" text-anchor="middle">${t}</text>`;
  return svg(id, `<path d="${d}" fill="#fff"/>
    <g transform="translate(56 110)"><path d="M-30 -20 Q-38 8 -14 30 M30 -20 Q38 8 14 30" fill="none" stroke="#2f8f3a" stroke-width="7" stroke-linecap="round"/>
      <rect x="-18" y="-18" width="36" height="38" rx="3" fill="#d3132f" stroke="${K}" stroke-width="${SW - 1}"/>
      <path d="M-10 12 L10 -10 M10 12 L-10 -10" stroke="${K}" stroke-width="4.4" stroke-linecap="round"/></g>
    ${crown(56, 62, 34, { cross: true })}
    <path d="M132 28 L146 32 L112 98 L128 104 L56 190 L46 184 L92 110 L76 104 Z" fill="#e30613" stroke="${K}" stroke-width="${SW - 1}" stroke-linejoin="round"/>
    ${T(158, 84, 40, 'R')}${T(160, 124, 36, 'V')}${T(138, 156, 32, 'M')}
    <path d="${d}" fill="url(#${id}gl)"/>${rim(id, d)}${band(id, 162, 'RAYU VARECAMU', { fs: 23 })}`); };

// CA Osazuma ← CA Osasuna: corona; escudo partido en rojo y azul marino; óvalo blanco rodeado por una cadena con el
// león andando hacia la izquierda; las letras C y A; banda con el nombre abajo
E.C0467 = () => { const id = 'osa', d = 'M22 56 H178 V120 C178 166 142 194 100 210 C58 194 22 166 22 120 Z';
  const ov = 'M100 92 C122 92 130 108 130 128 C130 150 118 162 100 168 C82 162 70 150 70 128 C70 108 78 92 100 92 Z';
  const chain = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, a = 36, b = 44;
    const x = (100 + a * Math.sin(t)).toFixed(1), y = (130 - b * Math.cos(t)).toFixed(1), r = (Math.atan2(b * Math.sin(t), a * Math.cos(t)) * 180 / Math.PI).toFixed(0);
    chain.push(i % 2 ? `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-4.5 0 H4.5" stroke="${K}" stroke-width="5.6" stroke-linecap="round"/><path d="M-4.5 0 H4.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`
      : `<g transform="translate(${x} ${y}) rotate(${r})" fill="none"><ellipse rx="6.5" ry="3.6" stroke="${K}" stroke-width="5.2"/><ellipse rx="6.5" ry="3.6" stroke="#fff" stroke-width="2.4"/></g>`); }
  let mane = ''; for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, r = i % 2 ? 9 : 13.5; mane += `${(14 + r * Math.cos(t)).toFixed(1)},${(14 + r * Math.sin(t)).toFixed(1)} `; }
  const lion = `<polygon points="${mane}"/><path d="M6 10 L-3 15 L1 21 L10 21 Z"/><rect x="18" y="12" width="34" height="14" rx="6"/>
    <rect x="16" y="20" width="7" height="20" rx="2"/><rect x="25" y="22" width="5" height="17" rx="2"/><rect x="40" y="22" width="5" height="17" rx="2"/><rect x="47" y="20" width="7" height="20" rx="2"/><circle cx="60" cy="2" r="4.5"/>`;
  const tail = 'M51 16 Q62 14 60 3';
  const L = (x, y, t) => `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#fff" stroke-width="3.4"/><text x="${x}" y="${y + 8.5}" font-family="Anton" font-size="24" fill="#fff" text-anchor="middle">${t}</text>`;
  return svg(id, `<clipPath id="${id}c"><path d="${d}"/></clipPath>
    <g clip-path="url(#${id}c)"><rect width="200" height="220" fill="#16285a"/><path d="M0 40 H128 L46 220 H0 Z" fill="#d3132f"/></g>
    <path d="${ov}" fill="#fff" stroke="${K}" stroke-width="${SW - 1}"/>${chain.join('')}
    <g transform="translate(75 112) scale(.8)"><path d="${tail}" fill="none" stroke="${K}" stroke-width="8.4" stroke-linecap="round"/>${sil(lion, GOLD, 2.6)}<path d="${tail}" fill="none" stroke="${GOLD}" stroke-width="3.2" stroke-linecap="round"/><circle cx="7" cy="13" r="1.8" fill="${K}"/></g>
    ${L(48, 100, 'C')}${L(152, 100, 'A')}
    <path d="${d}" fill="url(#${id}gl)"/>${rim(id, d)}
    ${crown(100, 4, 96, { cross: true })}${band(id, 176, 'C.A. OSAZUMA', { fill: '#16285a', ink: GOLD, fold: '#0c1838' })}`); };

fs.mkdirSync(OUT, { recursive: true });
for (const [cid, f] of Object.entries(E)) { fs.writeFileSync(path.join(OUT, cid + '.svg'), f()); console.log('escrito', cid); }
