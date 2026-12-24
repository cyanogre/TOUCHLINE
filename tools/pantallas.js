#!/usr/bin/env node
/* TOUCHLINE — comprobación: la interfaz cabe y se puede tocar en todos los tamaños de pantalla.
 *
 * Abre el juego de verdad en un navegador, recorre sus pantallas en doce tamaños (del móvil más pequeño al monitor
 * grande, y el móvil tumbado) y avisa de:
 *  - desborde    la página o una hoja se puede desplazar de lado
 *  - fuera       algo que se toca queda fuera de la pantalla por un lado
 *  - cortado     el texto de un botón no cabe en su botón
 *  - pequeño     algo que se toca mide menos de 32 px de alto o de ancho (24 px si va dentro de un texto o una tabla)
 *  - tapado      la barra de abajo tapa el final de la página
 *  - contraste   un texto se lee mal sobre su fondo (menos de 4,5 : 1; 3 : 1 si es grande)
 * Uso: node tools/pantallas.js [--tam=360x640,1280x800] [--ver=home,ficha | menus | sala] [--genero=F] [--fotos=carpeta] [--a-la-vez=3] [--tiempos] [--url=http://…]
 * Necesita Playwright (npm i -D playwright). Sin --url sirve el juego él mismo.
 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const TAM = arg('tam', '320x568,360x640,390x844,412x915,430x932,768x1024,844x390,1024x768,1280x800,1440x900,1920x1080,2560x1440').split(',').map(t => t.split('x').map(Number));
const SALA = ['partido', 'ordenes', 'pausa', 'cifras', 'prensa', 'pregunta', 'aprieta'];   // lo que mueve el campo o la sala: tarda más
const FOTOS = arg('fotos', ''), GENERO = arg('genero', 'M'), VER = arg('ver', '').split(',').filter(Boolean);

/* Cada pantalla: cómo se llega. Se ejecuta dentro de la página; T(pestaña) la abre desde cero. */
const PANTALLAS = {
  home: () => T('home'), squad: () => T('squad'), tactics: () => T('tactics'), league: () => T('league'), market: () => T('market'),
  resumen: () => T('club', 'summary'), tecnicos: () => T('club', 'staff'), comercial: () => T('club', 'commercial'), ciudad: () => T('club', 'ciudad'),
  tiendas: () => T('club', 'tiendas'), manager: () => T('club', 'manager'), cloacas: () => T('club', 'cloacas'),
  ficha: () => { T('squad'); A.player({ dataset: { id: mio(4) } }); }, rival: () => { T('market'); A.player({ dataset: { id: otro() } }); },
  despacho: () => { T('squad'); A['lk-meet']({ dataset: { id: mio(6) } }); }, dinero: () => { T('home'); A.money(); },
  gente: () => { T('home'); A.gente(); }, buzon: () => { T('home'); A.inbox(); }, noticias: () => { T('home'); A.news && A.news(); },
  confirma: () => { T('home'); TL.UI.confirmBox('Vas a despedir a tu entrenador de porteros', 'Le quedan dos temporadas: cuesta lo que le queda de contrato. ¿Seguro?', 'Despedir', () => {}); },
  delegar: () => { T('home'); pulsa('deleg'); }, escuela: () => { T('home'); pulsa('school'); }, entreno: () => { T('home'); pulsa('lk-plan', { id: mio(4) }); }, estado: () => { T('home'); pulsa('res-why', { k: 'directiva' }); },
  jornadas: () => { T('league'); document.querySelectorAll('#view .seg button')[1].click(); }, copas: () => { T('league'); document.querySelectorAll('#view .seg button')[3].click(); },
  oferta: () => { T('market'); A.player({ dataset: { id: otro() } }); const b = document.querySelector('.sheet [data-act="bid"], .sheet [data-act="offer"], .sheet .btn.primary'); if (b) b.click(); },
  suceso: () => { T('home'); const n = document.querySelector('#view .nmb, #view [data-act="ev-open"]'); if (n) n.click(); },
  profe: () => { T('home'); TL.Mentor.say = SAY; TL.Mentor.say([{ text: 'Míster, esto se ve igual de bien en un **reloj** que en la pared del salón. O eso me han prometido.' }]); },
  panel: async () => { const v = document.querySelector('.vn-skip'); if (v) v.click(); T('stats'); await espera(600); const b = [...document.querySelectorAll('button')].find(x => /Saltar historia/.test(x.innerText)); if (b) b.click(); await espera(600); },
  partido: async () => { T('home'); while (TL.Cups.pendingUser(TL.Game.S)) TL.Game.quickCup(); TL.MatchView.open(); await espera(1200); document.querySelectorAll('.sheet-back .btn.primary').forEach(b => b.click()); await espera(300); pulsa('mv-resume'); await espera(2500); },
  ordenes: async () => { pulsa('mv-orders'); await espera(200); }, pausa: async () => { TL.UI.closeSheet(); pulsa('mv-pause'); await espera(400); }, cifras: async () => { document.querySelectorAll('.mtabs .seg button')[1].click(); await espera(200); },
  prensa: async () => { TL.UI.closeSheet(); quitaPartido(); const S = TL.Game.S, m = TL.Game.startMatch(); m.simulate(); const f = S.fixtures[S.week].find(x => x[0] === S.user || x[1] === S.user); TL.Game.completeRound(m); TL.Prensa.open(S, m, f[0] === S.user ? 0 : 1, () => {}); await espera(700); },
  pregunta: async () => { const b = document.querySelector('[data-act="pr-comp"]'); if (b) b.click(); await espera(500); const R = TL.Prensa._R; if (R.typingFin) R.typingFin(); await espera(500); },
  aprieta: async () => { const b = document.querySelector('[data-act="pr-di"]'); if (b) b.click(); await espera(500); const R = TL.Prensa._R; if (R.typingFin) R.typingFin(); await espera(500); },
  portada: () => espera(500),   // antes se recarga la página: así se ve también con partida guardada
  nueva: async () => { pulsa('new-game'); await espera(900); }, nueva2: async () => { document.querySelector('[data-act="wz-gender"]').click(); await espera(1500); },
  nueva3: async () => { document.querySelector('[data-act="wz-league"]').click(); await espera(500); }, nueva4: async () => { document.querySelector('[data-act="wz-club"]').click(); await espera(500); },
};

/* Dentro de la página: lo que necesitan las pantallas de arriba. */
function prepara(genero) {
  window.SAY = TL.Mentor.say; TL.Mentor.say = () => Promise.resolve(); TL.Mentor.on = () => false;
  TL.Unlock.has = () => true; TL.Unlock.first = () => Promise.resolve(); TL.Unlock.check = () => false;
  document.querySelectorAll('#splash').forEach(e => e.remove());
  const S = TL.Game.S; window.A = TL.UI.actions; window.espera = ms => new Promise(r => setTimeout(r, ms));
  window.pulsa = (k, d) => A[k]({ dataset: d || {}, closest() { return null; }, classList: { contains() {} } }, {});
  if (!S) return;   // en la portada no hay partida
  S.unlock.start = S.season - 1; S.mgr.points = 3; S.mgr.level = 9; Object.assign(S.mgr.skills, { tac1: 2, mot1: 2, fis1: 1 }); if (S.setup) S.setup.on = false;
  for (let i = 0; i < 3; i++) { while (TL.Cups.pendingUser(S)) TL.Game.quickCup(); TL.Game.completeRound(null); }
  if (TL.Gente) TL.Gente.IDS.forEach(i => { S.gente.af[i] = 60; });
  window.mio = n => TL.World.squad(TL.Game.S, S.user)[n].id;
  window.otro = () => Object.values(S.players).find(x => x.club >= 0 && x.club !== S.user && x.ovr > 74 && x.ovr < 80).id;
  window.T = (t, sub) => { TL.UI.closeSheet(); TL.UI.tab = t; if (sub) TL.UI.clubTab = sub; TL.UI.render(); scrollTo(0, 0); };
  window.quitaPartido = () => { const m = document.getElementById('match'); if (m) { TL.MatchView.pause(); m.remove(); } };
}

/* Dentro de la página: mide lo que hay a la vista y devuelve los fallos. */
function mide() {
  const W = innerWidth, out = [], seen = new Set();
  const di = e => { const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''; return e.tagName.toLowerCase() + (c ? '.' + c : '') + ' «' + (e.innerText || e.getAttribute('aria-label') || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '»'; };
  const say = (k, e, x) => { const c = typeof e.className === 'string' ? e.className.replace(/\b(on|off|sel)\b/g, '').trim() : ''; const key = k + e.tagName + c; if (seen.has(key)) return; seen.add(key); out.push(`${k}  ${di(e)}  ${x}`); };
  // La capa de arriba: lo que hay debajo no se mide
  const top = ['.vn.show', '.sheet', '#prensa', '#match'].map(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop()).find(Boolean) || document.body;
  if (top === document.body && document.documentElement.scrollWidth > W) out.push(`desborde  la página se sale ${document.documentElement.scrollWidth - W} px`);
  if (top !== document.body && top.scrollWidth > top.clientWidth + 1) out.push(`desborde  ${di(top)} se sale ${top.scrollWidth - top.clientWidth} px`);
  const vis = e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.opacity !== '0' && e.getClientRects().length; };
  const corre = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(s.overflowX) && p !== document.body && p !== document.documentElement) return true; } return false; };
  for (const e of top.querySelectorAll('button, a[href], select, input, [data-act]')) {
    if (!vis(e) || e.closest('svg, .hud, .vn-hole')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    if ((r.right > W + 1.5 || r.left < -1.5) && !corre(e)) say('fuera', e, `de ${Math.round(r.left)} a ${Math.round(r.right)} en ${W}`);
    const min = e.closest('p, .note, td, .psub') ? 24 : 32;
    if (Math.min(r.width, r.height) < min - 0.5) say('pequeño', e, `${Math.round(r.width)} × ${Math.round(r.height)}`);
    if (e.matches('.btn, .chip, .seg button, .nav button, .icon-btn') && (e.scrollWidth > e.clientWidth + 2)) say('cortado', e, `le faltan ${e.scrollWidth - e.clientWidth} px`);
  }
  const nav = document.querySelector('.nav');
  if (top === document.body && nav && vis(nav) && getComputedStyle(nav).position === 'fixed' && innerWidth < 900) {
    const y = scrollY; scrollTo(0, 1e7); const v = document.querySelector('#view, .content'), last = v && [...v.children].filter(vis).pop();
    if (last && nav.getBoundingClientRect().width > nav.getBoundingClientRect().height && last.getBoundingClientRect().bottom > nav.getBoundingClientRect().top + 1) out.push(`tapado  la barra de abajo tapa ${Math.round(last.getBoundingClientRect().bottom - nav.getBoundingClientRect().top)} px del final`);
    scrollTo(0, y);
  }
  /* Contraste: el color de la letra contra el fondo liso que tiene detrás. Los degradados cuentan con su color más parecido a la letra. */
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
  const memo = {}, rgb = c => memo[c] || (cv.clearRect(0, 0, 1, 1), cv.fillStyle = '#000', cv.fillStyle = c, cv.fillRect(0, 0, 1, 1), memo[c] = [...cv.getImageData(0, 0, 1, 1).data]);
  const mix = (a, b) => { const k = a[3] / 255; return [0, 1, 2].map(i => a[i] * k + b[i] * (1 - k)).concat(255); };
  const lum = c => { const f = [0, 1, 2].map(i => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const tw = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || !e || !vis(e) || e.closest('svg, canvas, .hud, :disabled, .off, .locked, [aria-disabled="true"], .paper, .pr-paper, .pr-stage')) continue;
    const s = getComputedStyle(e); if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || s.backgroundClip === 'text') continue;
    let bg = null, capas = [], raro = !!e.closest('.sp-info');   // letra sobre una foto: se mira a ojo
    for (let p = e; p; p = p.parentElement) {
      const q = getComputedStyle(p), pb = getComputedStyle(p, '::before');
      if (/url\(/.test(q.backgroundImage) || p.tagName === 'IMG' || (/absolute/.test(pb.position) && pb.content !== 'none' && pb.backgroundImage !== 'none' && p.closest('.seg, .chips, .chip'))) { raro = true; break; }
      if (q.backgroundImage !== 'none' && /linear-gradient/.test(q.backgroundImage) && !/repeating/.test(q.backgroundImage)) { raro = true; break; }
      // La marca de lo elegido va en ::before y hace de fondo
      if (/absolute/.test(pb.position) && pb.content !== 'none' && p.closest('.seg, .chips, .chip') && rgb(pb.backgroundColor)[3] === 255) { bg = rgb(pb.backgroundColor); capas.push(bg); break; }
      const c = rgb(q.backgroundColor); if (c[3] > 0) { capas.push(c); if (c[3] === 255) { bg = c; break; } }
    }
    if (raro || !bg) continue;
    let base = bg; for (let i = capas.length - 2; i >= 0; i--) base = mix(capas[i], base);
    const ink = mix(rgb(s.color), base), px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) || (px >= 18.66 && /Titular/.test(s.fontFamily)), c = cr(ink, base);
    if (c < (big ? 3 : 4.5) - 0.05) say('contraste', e, `${c.toFixed(1)} : 1  ${s.color} sobre ${base.slice(0, 3).join(',')}`);
  }
  return out;
}

const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const sirve = () => new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => res(s)); });

(async () => {
  const srv = arg('url', '') ? null : await sirve(), url = arg('url', '') || `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); let fallos = 0, vistas = 0; const juntos = new Map();
  const informe = () => {
    for (const [k, t] of juntos) { const [ver, l] = k.split('|'); console.log(`${ver}: ${l}   [${t.join(' ')}]`); }
    console.log(fallos ? `${juntos.size} avisos distintos en ${vistas} pantallas.` : `Bien: ${vistas} pantallas, sin avisos.`);
    process.exit(fallos ? 1 : 0);
  };
  process.on('SIGTERM', () => { console.log('Cortado a medias:'); informe(); });
  if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
  const recorre = async ([w, h]) => {
    const tocar = w < 1024, c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: tocar ? 2 : 1, isMobile: tocar, hasTouch: tocar, locale: 'es-ES', serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage();
    await p.route('**/*.mp3', r => r.abort()); await p.addInitScript(() => localStorage.setItem('touchline.preload', '1'));
    const say = (ver, l) => { fallos++; if (!juntos.has(ver + '|' + l)) juntos.set(ver + '|' + l, []); juntos.get(ver + '|' + l).push(`${w}×${h}`); };
    let cual = 'arranque'; p.on('pageerror', e => say(cual, 'error  ' + e.message));
    await p.goto(url);
    await p.evaluate(async g => { const d = await TL.Game.careerData(g, TL.World.PYR), n = TL.Game.preview(d).counts; TL.Game.newGame(d, d.clubs.findIndex((x, i) => n[i] > 20), 'Prueba', { g: 'M' }); }, GENERO);
    await p.evaluate(prepara, GENERO);
    for (const [k, f] of Object.entries(PANTALLAS)) {
      if (VER.length && !VER.includes(k) && !(VER.includes('menus') && !SALA.includes(k)) && !(VER.includes('sala') && SALA.includes(k))) continue;
      cual = k; vistas++; const t0 = Date.now();
      if (k === 'portada') { await p.goto(url); await p.evaluate(prepara, GENERO); }
      try { await p.evaluate(`(${f})()`); await p.waitForTimeout(260); for (const l of await p.evaluate(mide)) say(k, l); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `${k}_${w}x${h}.png`), scale: 'css' }); } catch (e) { say(k, 'error  ' + e.message.split('\n')[0]); }
      if (process.argv.includes('--tiempos')) console.log(`${w}×${h} ${k} ${Date.now() - t0} ms`);
    }
    await c.close();
  };
  // Varios tamaños a la vez
  const cola = TAM.slice(); await Promise.all(Array.from({ length: +arg('a-la-vez', 3) }, async () => { while (cola.length) await recorre(cola.shift()); }));
  await b.close(); if (srv) srv.close();
  informe();
})();
