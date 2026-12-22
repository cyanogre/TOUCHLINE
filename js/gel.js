/* TOUCHLINE — gelatina: el color de cada sitio y el muelle de todo lo que se toca (docs/INTERFAZ.md)
 *
 * El aspecto está en css/identidad.css. Aquí va lo que el CSS no puede hacer solo:
 *  - el mundo de color de cada pantalla (el del club sale de su propio color),
 *  - el rebote cuando el clic repinta la pantalla y el botón que se tocó ya es otro,
 *  - la gominola que viaja de una pestaña a otra,
 *  - el tubo de los deslizadores. */
(function () {
  'use strict';
  const TL = (window.TL = window.TL || {});
  const html = document.documentElement;
  const still = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const canAnim = () => !still.matches && !!Element.prototype.animate;
  // Muelles (los mismos que --spring y --spring-s). Sin linear(), una curva que se pasa y vuelve
  const spring = (() => {
    const l = 'linear(0, 0.245, 0.75, 1.193, 1.392, 1.342, 1.153, 0.96, 0.853, 0.851, 0.917, 0.999, 1.052, 1.063, 1.041, 1.008, 0.983, 0.974, 0.98, 0.993, 1.005, 1.01, 1)';
    const s = 'linear(0, 0.154, 0.481, 0.815, 1.059, 1.183, 1.202, 1.157, 1.086, 1.021, 0.978, 0.959, 0.96, 0.972, 0.986, 0.999, 1.006, 1.009, 1)';
    return window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)') ? [l, s] : ['cubic-bezier(.3, 1.9, .5, 1)', 'cubic-bezier(.3, 1.5, .5, 1)'];
  })();

  // ------------------------------------------------------------ Color (OKLCH: misma luz para todos los tonos)
  const f = x => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  const g = x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  function rgbOf(L, C, h) {
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  /** El color pedido, con toda la viveza que quepa en la pantalla. */
  function hex(L, C, h) {
    let c = rgbOf(L, C, h);
    while (C > 0 && c.some(x => x < -0.0005 || x > 1.0005)) { C -= 0.004; c = rgbOf(L, C, h); }
    return '#' + c.map(x => Math.round(255 * Math.min(1, Math.max(0, f(Math.max(0, x))))).toString(16).padStart(2, '0')).join('');
  }
  function hueOf(col) {
    const n = parseInt(String(col).replace('#', ''), 16), [r, gg, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => g(v / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * gg + 0.0514459945 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * gg + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * gg + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
  }

  // ------------------------------------------------------------ Mundos
  const MUNDO = { home: 'azul', stats: 'azul', squad: 'fresa', tactics: 'verde', league: 'uva', market: 'naranja', club: 'club' };
  const CLUB = ['ground', 'ground-l', 'surface', 'surface2', 'bg2', 'abyss', 'line', 'mid', 'm-s', 'f-s', 'pop', 'pop-l', 'm-g'];
  let clubVars = null, clubKey = '';
  /** El mundo del club: el tono de su camiseta, con la luz de los demás mundos. Sin color (blanco, negro), el turquesa de serie. */
  function clubWorld(colors) {
    const key = (colors || []).join();
    if (key === clubKey) return;
    clubKey = key; clubVars = null;
    // Los amarillos se vuelven barro al oscurecerlos: con ellos manda el segundo color, o el turquesa
    const c = (colors || []).map(hueOf).find(x => x.C > 0.06 && (x.h < 62 || x.h > 118)), st = html.style;
    for (const [k, L, C] of [['--club-nc', 0.8, 0.13], ['--club-nd', 0.4, 0.14]]) c ? st.setProperty(k, hex(L, C, c.h)) : st.removeProperty(k);
    if (!c) return;
    const H = c.h;
    clubVars = {
      ground: hex(0.55, 0.22, H), 'ground-l': hex(0.64, 0.22, H), surface: hex(0.33, 0.17, H), surface2: hex(0.42, 0.19, H), bg2: hex(0.255, 0.13, H), abyss: hex(0.175, 0.09, H),
      line: hex(0.52, 0.17, H), mid: hex(0.6, 0.24, H), 'm-s': hex(0.87, 0.06, H), 'f-s': hex(0.79, 0.08, H), pop: hex(0.87, 0.12, H), 'pop-l': hex(0.95, 0.06, H), 'm-g': hex(0.97, 0.03, H)
    };
  }
  /** Pone el color de una pantalla: el de una pestaña ('squad') o uno por su nombre ('uva'). */
  function mundo(k) {
    // Con un partido en marcha, todo lo que se abra encima también es verde césped
    const m = document.getElementById('match') ? 'verde' : MUNDO[k] || k, own = m === 'club' && clubVars;
    html.dataset.mundo = m === 'club' ? 'turquesa' : m;
    for (const v of CLUB) own ? html.style.setProperty('--' + v, clubVars[v]) : html.style.removeProperty('--' + v);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(html).getPropertyValue('--ground').trim() || '#264ff5';
  }

  // ------------------------------------------------------------ Rebote
  const GEL = '.btn, .chip, .icon-btn, .ntc, .res, .pick, .seg button, .nav button, .cash, [data-gel]';
  /** Un temblor de gelatina en una pieza (también para lo que llega solo: un gol, un premio). */
  function wobble(el, k) {
    if (!el || !canAnim()) return;
    const n = k || 1;
    el.animate([{ scale: `${1 + 0.05 * n} ${1 - 0.14 * n}` }, { scale: '1 1' }], { duration: 700, easing: spring[0] });
  }
  const keyOf = el => el.dataset.act + '|' + JSON.stringify(Object.assign({}, el.dataset)) + '|' + (el.dataset.k == null ? el.textContent.trim().slice(0, 24) : '');
  const BAG = '.seg, .nav, .chips';
  /** Dónde está ahora la gominola de un grupo de opciones. */
  function thumbOf(bag) { const on = bag && bag.querySelector(':scope > .on'); return on ? on.getBoundingClientRect() : null; }
  /** La gominola viaja: sale de donde estaba, se estira por el camino y llega rebotando. */
  function travel(on, from) {
    const to = on.getBoundingClientRect(), dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2;
    if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
    const nav = !!on.closest('.nav'), kx = nav ? 1 : from.width / to.width, far = Math.min(0.5, Math.hypot(dx, dy) / 500), hor = Math.abs(dx) >= Math.abs(dy);
    try {
      on.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 620, easing: spring[1], pseudoElement: '::before' });
      on.animate([{ scale: `${kx} 1` }, { scale: hor ? `${1.12 + far} ${0.82 - far * 0.3}` : `${0.82 - far * 0.3} ${1.12 + far}`, offset: 0.2 }, { scale: '0.94 1.08', offset: 0.46 }, { scale: '1.03 0.97', offset: 0.7 }, { scale: '1 1' }],
        { duration: 620, easing: 'ease-in-out', pseudoElement: '::before' });
    } catch (e) { /* un navegador que no anima ::before: la gominola aparece en su sitio y ya está */ }
  }
  document.addEventListener('click', ev => {
    const el = ev.target.closest && ev.target.closest('[data-act]');
    if (!el || el.disabled || !canAnim()) return;
    const bag = el.closest(BAG), from = thumbOf(bag), gel = el.closest(GEL), key = keyOf(el), act = el.dataset.act;
    if (!bag && !gel) return;
    // El juego responde al clic en el mismo instante; un tick después, la pantalla ya está repintada
    setTimeout(() => {
      let now = el;
      if (!el.isConnected) {
        now = Array.from(document.querySelectorAll(`[data-act="${CSS.escape(act)}"]`)).find(b => keyOf(b) === key);
        if (now && gel && !bag) wobble(now.closest(GEL) || now);
      }
      const nbag = bag && now && now.closest(BAG), on = nbag && nbag.querySelector(':scope > .on');
      if (on && from) travel(on, from);
    }, 0);
  }, true);
  /* Al apretar, el botón se vence hacia el dedo */
  document.addEventListener('pointerdown', ev => {
    const b = ev.target.closest && ev.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5;
    b.style.setProperty('--tilt', (x * Math.min(5, 460 / r.width)).toFixed(2) + 'deg');
  }, { capture: true, passive: true });

  // ------------------------------------------------------------ Deslizadores
  const fill = r => { const a = +r.min || 0, b = r.max === '' ? 100 : +r.max; r.style.setProperty('--v', b > a ? ((+r.value - a) / (b - a) * 100).toFixed(1) + '%' : '50%'); };
  let lastX = null, rest = 0;
  document.addEventListener('input', ev => {
    const r = ev.target;
    if (!r.matches || !r.matches('input[type="range"]')) return;
    fill(r);
    if (still.matches) return;
    const x = +r.style.getPropertyValue('--v').replace('%', ''), v = lastX == null ? 0 : Math.min(0.42, Math.abs(x - lastX) / 14);
    lastX = x;
    r.style.setProperty('--sx', (1 + v).toFixed(2)); r.style.setProperty('--sy', (1 - v * 0.6).toFixed(2));
    clearTimeout(rest);
    rest = setTimeout(() => { r.style.setProperty('--sx', '1'); r.style.setProperty('--sy', '1'); lastX = null; }, 70);
  }, true);
  const scan = n => { if (n.nodeType !== 1) return; if (n.matches('input[type="range"]')) fill(n); n.querySelectorAll('input[type="range"]').forEach(fill); };
  if (window.MutationObserver) new MutationObserver(L => { for (const m of L) m.addedNodes.forEach(scan); }).observe(html, { childList: true, subtree: true });

  /** Encoge la letra de cada elemento hasta que su palabra más larga quepa entera. */
  function fit(els, min) {
    els.forEach(e => { e.style.fontSize = ''; let px = parseFloat(getComputedStyle(e).fontSize); while (px > (min || 10) && e.scrollWidth > e.clientWidth) e.style.fontSize = (px -= 0.5) + 'px'; });
  }
  TL.Gel = { mundo, clubWorld, wobble, fit, hex, hueOf, fill, spring, MUNDO };
})();
