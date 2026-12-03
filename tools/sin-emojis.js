#!/usr/bin/env node
/* TOUCHLINE — comprobación: ningún emoji se ve como emoji.
 *
 * En el juego no se usan emojis: todo son iconos SVG propios (js/icons.js). Los emojis que aún quedan en algunos textos
 * funcionan como un código que js/icons.js cambia por su icono al pintarse. Esta comprobación falla si:
 *  - aparece un emoji que no tiene su icono propio (se vería el del sistema), o
 *  - hay un emoji en el CSS (ahí no se puede cambiar por el icono).
 * Uso: node tools/sin-emojis.js   (con --todos, lista además cada emoji que queda en el código)
 */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// Signos tipográficos que no son emojis (flechas, estrellas y marcas de texto): se quedan como letra
const TEXTO = new Set(['→', '←', '↑', '↓', '↔', '✓', '✕', '✗', '★', '☆', '♥', '©', '✶', '↶', '↷', '➜', '⇲', '▶', '◌', '•', '…']);
const RE = /(\p{Extended_Pictographic}|\p{Regional_Indicator})(️|‍\p{Extended_Pictographic}️?)*/gu;
const src = fs.readFileSync(path.join(ROOT, 'js/icons.js'), 'utf8');
const block = src.slice(src.indexOf('const EMOJI = {'), src.indexOf('};', src.indexOf('const EMOJI = {')));
const mapped = new Set([...block.matchAll(/'([^']+)':/g)].map(m => m[1].replace(/️/g, '')));
const files = [];
const walk = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f), st = fs.statSync(p); if (st.isDirectory()) walk(p); else if (/\.(js|css|html)$/.test(f)) files.push(p); } };
['js', 'data', 'css'].forEach(d => walk(path.join(ROOT, d)));
files.push(path.join(ROOT, 'index.html'));
const fallos = [], todos = {};
for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (rel === 'js/icons.js' || rel === 'js/i18n.js') continue;   // el propio mapa y los rangos de una expresión regular
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    for (const m of l.matchAll(RE)) {
      const e = m[0].replace(/️/g, '');
      if (TEXTO.has(e)) continue;
      todos[e] = (todos[e] || 0) + 1;
      if (f.endsWith('.css')) fallos.push(`${rel}:${i + 1}  ${e}  emoji en el CSS: usa un SVG (fondo o máscara)`);
      else if (!mapped.has(e)) fallos.push(`${rel}:${i + 1}  ${e}  sin icono propio: dibújalo en js/icons.js (o usa uno que ya exista)`);
    }
  });
}
if (process.argv.includes('--todos')) console.log(Object.entries(todos).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${e} ×${n}`).join('  '));
if (fallos.length) { console.error(`${fallos.length} emoji(s) se verían como emoji:\n` + fallos.join('\n')); process.exit(1); }
console.log(`Bien: ningún emoji se ve como emoji (${Object.keys(todos).length} códigos distintos, todos con su icono SVG).`);
