/* TOUCHLINE — el tacto y el color del club (docs/INTERFAZ.md)
 *
 * El aspecto está en css/identidad.css. Aquí va lo que el CSS no puede hacer solo:
 *  - sacar del color del club el botón que manda, la luz del fondo y el tono de los grises,
 *  - devolver el botón a su sitio cuando el clic repinta la pantalla y ya es otro,
 *  - la marca que se desliza de una pestaña a otra,
 *  - el relleno de los deslizadores. */
(function () {
  'use strict';
  const TL = (window.TL = window.TL || {});
  const html = document.documentElement;
  const still = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const canAnim = () => !still.matches && !!Element.prototype.animate;
  // Las mismas curvas que --spring y --spring-s
  const spring = ['cubic-bezier(.2, 1.25, .4, 1)', 'cubic-bezier(.2, 1, .3, 1)'];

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
    return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
  }

  // ------------------------------------------------------------ El club viste el juego
  let key0 = '';
  /** Del color del club salen el botón que manda (--cta), la luz del fondo (--luz) y una pizca de tono en los grises. */
  function clubWorld(colors) {
    const key = (colors || []).join();
    if (key === key0) return;
    key0 = key;
    const L = (colors || []).map(hueOf), vivo = L.find(x => x.C > 0.06 && x.L > 0.2), st = html.style, H = vivo ? vivo.h : 262;
    const set = (k, v) => st.setProperty('--' + k, v);
    // Lo bastante claro para verse sobre el grafito y lo bastante vivo para mandar. Un club sin color (blanco y negro) manda en blanco
    const l = vivo ? Math.min(0.86, Math.max(0.52, vivo.L)) : 0.95;
    set('cta', vivo ? hex(l, Math.min(0.23, Math.max(0.15, vivo.C * 1.5)), H) : '#f1f2f4');
    set('cta-ink', l > 0.63 ? '#0d0f13' : '#ffffff');
    const oro = vivo && H > 62 && H < 118;   // el amarillo oscurecido se vuelve verdoso: menos y más cálido
    set('luz', vivo ? hex(oro ? 0.31 : 0.35, oro ? 0.05 : Math.min(0.14, vivo.C), oro ? 80 : H) : '#363b45');
    const c = vivo ? 0.007 : 0.005;
    for (const [k, li, m] of [['ground', 0.17, 1], ['surface', 0.225, 1.1], ['surface2', 0.285, 1.2], ['bg2', 0.195, 1], ['abyss', 0.13, 0.8], ['line', 0.35, 1.3], ['mid', 0.35, 1.3], ['m-s', 0.775, 1.2], ['f-s', 0.71, 1.2], ['m-g', 0.85, 1]]) set(k, hex(li, c * m, H));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(html).getPropertyValue('--club').trim() || '#0e1014';
  }

  // ------------------------------------------------------------ Rebote
  const GEL = '.btn, .chip, .icon-btn, .ntc, .res, .pick, .seg button, .nav button, .cash, [data-gel]';
  /** Un toque en una pieza (también para lo que llega solo: un gol, un premio). */
  function wobble(el, k) {
    if (!el || !canAnim()) return;
    const n = k || 1;
    el.animate([{ scale: String(1 - 0.035 * n) }, { scale: '1' }], { duration: 320, easing: spring[0] });
  }
  const keyOf = el => el.dataset.act + '|' + JSON.stringify(Object.assign({}, el.dataset)) + '|' + (el.dataset.k == null ? el.textContent.trim().slice(0, 24) : '');
  const BAG = '.seg, .nav, .chips';
  /** Dónde está ahora la marca de un grupo de opciones. */
  function thumbOf(bag) { const on = bag && bag.querySelector(':scope > .on'); return on ? on.getBoundingClientRect() : null; }
  /** La marca se desliza desde donde estaba. */
  function travel(on, from) {
    const to = on.getBoundingClientRect(), nav = !!on.closest('.nav'), dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2;
    if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
    const kx = nav ? 1 : from.width / to.width;
    try {
      on.animate([{ translate: `${dx}px ${dy}px`, scale: `${kx} 1` }, { translate: '0 0', scale: '1 1' }], { duration: 300, easing: spring[1], pseudoElement: '::before' });
    } catch (e) { /* un navegador que no anima ::before: la marca aparece en su sitio y ya está */ }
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

  // ------------------------------------------------------------ Deslizadores
  const fill = r => { const a = +r.min || 0, b = r.max === '' ? 100 : +r.max; r.style.setProperty('--v', b > a ? ((+r.value - a) / (b - a) * 100).toFixed(1) + '%' : '50%'); };
  document.addEventListener('input', ev => { const r = ev.target; if (r.matches && r.matches('input[type="range"]')) fill(r); }, true);
  const scan = n => { if (n.nodeType !== 1) return; if (n.matches('input[type="range"]')) fill(n); n.querySelectorAll('input[type="range"]').forEach(fill); };
  if (window.MutationObserver) new MutationObserver(L => { for (const m of L) m.addedNodes.forEach(scan); }).observe(html, { childList: true, subtree: true });

  /** Encoge la letra de cada elemento hasta que su palabra más larga quepa entera. */
  function fit(els, min) {
    els.forEach(e => { e.style.fontSize = ''; let px = parseFloat(getComputedStyle(e).fontSize); while (px > (min || 10) && e.scrollWidth > e.clientWidth) e.style.fontSize = (px -= 0.5) + 'px'; });
  }
  TL.Gel = { clubWorld, wobble, fit, hex, hueOf, fill, spring };
})();
