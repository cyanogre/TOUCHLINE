/* TOUCHLINE — tiendas del club por el mundo, con su mapa (mundo, continente y país).
 *
 * Cada ciudad del mapa (data/game/mapa.js) tiene población y poder adquisitivo. Lo que vende una tienda depende de:
 *  - el tamaño del mercado (población y bolsillo de la ciudad);
 *  - tu afición allí: en tu país, lo grande que es el club; fuera, su fama (y algo más en tu continente); en tu ciudad,
 *    los de siempre;
 *  - tus jugadores: una estrella japonesa vende camisetas en Tokio;
 *  - cómo va la afición (las rachas se notan en caja) y cuántas tiendas tienes ya en ese país (se quitan clientes).
 * Los costes son los del mundo real: metros, alquiler por metro según la ciudad (unos 100 euros al mes en Valencia,
 * 270 en Madrid, 500 en Londres, 900 en Nueva York), empleados, obras y traspaso. Una megastore en una gran ciudad
 * cuesta millones y tarda meses en abrir; en la ciudad de un gigante se paga sola, y en la otra punta del mundo, casi
 * nunca. Para probar un mercado está el quiosco. El estudio de mercado da una horquilla, no una cifra exacta.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, F } = TL;
  const W = () => TL.World;
  const MAP = () => window.TL_MAPA;

  // Los formatos, con números del mundo real: metros, empleados, cuánto se paga por metro (los locales pequeños pagan
  // más por metro, los grandes menos: rk), obras y montaje por metro, y traspaso (meses de alquiler para quedarse el
  // local en una calle buena). Una megastore en una gran ciudad son millones; en Nueva York o en Londres, bastantes.
  // Lo que vende: la gente que entra (reach: a un quiosco llega menos gente que a una megastore) hasta llenar el local
  // (dens: lo máximo que se vende por metro y año; un quiosco lleno vende más por metro).
  const FMT = [
    { k: 'kiosk', n: 'Quiosco', ic: '🛒', d: 'Un puesto en un centro comercial', m2: 25, staff: 2, rk: 1.6, obra: 3000, key: 0, reach: 0.35, dens: 30000, open: 3 },
    { k: 'shop', n: 'Tienda', ic: '🏪', d: 'Un local a pie de calle', m2: 200, staff: 8, rk: 1, obra: 2000, key: 6, reach: 0.7, dens: 20000, open: 8 },
    { k: 'mega', n: 'Megastore', ic: '🏬', d: 'Varias plantas en la mejor calle', m2: 1500, staff: 45, rk: 0.6, obra: 2500, key: 12, reach: 1, dens: 22000, open: 16 }
  ];
  const DEMAND = 214000;  // lo que gastaría a la semana en tiendas del club un mercado medio que te adora
  const WAGE = 32000;    // lo que cuesta al año un dependiente donde el poder adquisitivo es 1 (sueldo y seguros)
  const MARGIN = 0.45;   // lo que queda de cada venta después de pagar el producto
  const st = S => S.tiendas || (S.tiendas = { list: [], id: 1, home: null, tips: {} });
  const econ = S => (S.gender === 'F' ? 0.1 : 1);   // el fútbol femenino vende menos camisetas (los locales cuestan lo mismo)
  const iso = code => (!code ? '' : /^gb-/.test(code) ? 'GB' : code.toUpperCase());
  const leagueFlag = S => S.leagues[S.clubs[S.user].league].flag || '';
  const homeCC = S => iso(leagueFlag(S));
  // Banderas de las ciudades británicas (en el mapa, Reino Unido es un solo país)
  const GB_FLAG = { Glasgow: 'gb-sct', Edimburgo: 'gb-sct', Cardiff: 'gb-wls', Belfast: 'gb-nir' };
  const flagOf = c => (c[1] === 'GB' ? GB_FLAG[c[0]] || 'gb-eng' : c[1].toLowerCase());
  const cities = () => (MAP() ? MAP().cities : []);
  const cityOf = name => cities().find(c => c[0] === name) || null;
  const countryOf = cc => (MAP() && MAP().countries[cc]) || null;
  const contOf = cc => (countryOf(cc) || {}).c || '';

  // ------------------------------------------------------------ Cuánto tira el club en cada sitio
  let memo = { key: '', dom: 0.5, fame: 0 };
  function clubReach(S) {
    const key = `${S.season}:${S.week}:${S.user}`;
    if (memo.key === key) return memo;
    const c = S.clubs[S.user], cc = homeCC(S), me = c.stature != null ? c.stature : c.rep;
    const reps = [];
    for (const x of S.clubs) { const L = S.leagues[x.league]; if (L && iso(L.flag) === cc) reps.push(x.stature != null ? x.stature : x.rep); }
    const lo = Math.min(...reps), hi = Math.max(...reps);
    const dom = reps.length > 1 ? U.clamp((me - lo) / Math.max(1, hi - lo), 0, 1) : 0.5;
    const fame = U.clamp((me - 66) / 22 + 0.04 * Math.min(10, (S.titles || []).length), 0, 1.2);
    memo = { key, dom, fame };
    return memo;
  }
  /** Ciudad del club: la que marques (hasta entonces no hay tirón local). */
  function homeCity(S) { const T = st(S); return T.home && cityOf(T.home) ? cityOf(T.home) : null; }
  // Parecido entre palabras (para adivinar la ciudad por el nombre del club)
  const norm = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function sim(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }
  /** La ciudad que más se parece al nombre del club (o la más grande de su país). */
  function guessHome(S) {
    const cc = homeCC(S), lf = leagueFlag(S), words = norm(S.clubs[S.user].name).split(/[^a-z]+/).filter(w => w.length >= 4);
    const pool = cities().filter(c => c[1] === cc && (cc !== 'GB' || flagOf(c) === lf));
    let best = null, bs = 0.55;
    for (const c of pool) for (const w of words) { const v = sim(w, norm(c[0]).replace(/[^a-z]/g, '')); if (v > bs) { bs = v; best = c; } }
    return best || pool.sort((a, b) => b[4] - a[4])[0] || null;
  }
  const sameNation = (S, c) => (homeCC(S) === 'GB' ? c[1] === 'GB' && flagOf(c) === leagueFlag(S) : c[1] === homeCC(S));
  /** Tus jugadores de ese país (cuanto mejores, más camisetas). */
  function stars(S, cc) {
    const out = [];
    for (const p of W().squad(S, S.user)) { const n = S.nations[p.nat]; if (n && iso(n[1]) === cc) out.push(p); }
    return out.sort((a, b) => b.ovr - a.ovr);
  }
  function natBoost(S, cc) { return Math.min(0.9, U.sum(stars(S, cc), p => 0.06 + 0.25 * U.clamp((p.ovr - 62) / 25, 0, 1))); }
  /** Afición del club en una ciudad (0 a ~2). */
  function affinity(S, c) {
    const R = clubReach(S), home = homeCity(S), f2 = R.fame * R.fame;
    let a;
    if (home && c[0] === home[0]) a = (0.4 + 0.6 * R.dom + 0.6 * R.fame) * 1.3;   // tu ciudad: los de siempre, seas quien seas
    // En el resto de tu país, un club pequeño casi no tiene afición; un gigante, en todas partes (media España viste de blanco)
    else if (sameNation(S, c)) a = 0.02 + 0.35 * Math.pow(R.dom, 3) + 0.6 * f2;
    else if (c[1] === homeCC(S)) a = 0.5 * (0.02 + 0.35 * Math.pow(R.dom, 3) + 0.6 * f2);   // el resto del Reino Unido para un club británico
    // Fuera, solo la fama (y algo más en tu continente)
    else if (contOf(c[1]) === contOf(homeCC(S))) a = 0.02 + 0.45 * f2;
    else a = 0.01 + 0.3 * f2;
    if (c[1] !== homeCC(S)) a += natBoost(S, c[1]);   // una estrella de fuera vende en su país (en el tuyo, todos son de casa)
    const com = S.com, mom = com ? U.clamp(Math.sqrt(com.fans / com.fans0), 0.7, 1.4) : 1;
    const hype = TL.Sponsors && TL.Sponsors.shopK ? 1 + (TL.Sponsors.shopK(S) - 1) * 0.8 : 1;   // un equipo de moda vende en todas partes
    return Math.min(3, a * mom * hype);
  }
  const market = c => Math.pow(c[4], 0.55) * c[5];
  /** Alquiler de un local bueno, en euros por metro y mes: unos 100 en Valencia, 270 en Madrid, 500 en Londres, 900 en Nueva York. */
  const m2Rent = c => 87 * Math.pow(c[5], 1.8) * Math.pow(c[4], 0.55);
  /** Lo que cuesta cada semana: el alquiler y el personal. */
  function costs(c, f) {
    const F0 = FMT[f];
    return { rent: m2Rent(c) * F0.m2 * F0.rk * 12 / 52, staff: F0.staff * WAGE * Math.pow(c[5], 1.2) / 52 };
  }
  function rentOf(S, c, f) { const k = costs(c, f); return Math.round((k.rent + k.staff) / 10) * 10; }
  /** Cuántas tiendas tuyas hay ya en ese país (se quitan clientes entre ellas). */
  function cannibal(S, cc, except) { const n = st(S).list.filter(t => t !== except && cityOf(t.city) && cityOf(t.city)[1] === cc).length; return 1 / (1 + 0.3 * n); }
  /** Ventas semanales esperadas de un formato en una ciudad. */
  function salesOf(S, c, f, except) {
    const F0 = FMT[f], cap = F0.m2 * F0.dens / 52;
    const d = DEMAND * econ(S) * market(c) * affinity(S, c) * cannibal(S, c[1], except) * F0.reach;
    return cap * (1 - Math.exp(-d / cap));   // cuanto más lleno, más cuesta vender un poco más
  }
  /** Abrir: las obras y el montaje (más caros donde todo es más caro) y el traspaso del local. */
  function openCost(S, c, f) { const F0 = FMT[f]; return F.roundMoney(F0.obra * F0.m2 * Math.pow(c[5], 0.6) + F0.key * m2Rent(c) * F0.m2 * F0.rk); }
  /** Cerrar: romper el contrato (unos tres meses de alquiler) y despedir al personal (un mes). */
  function closeCost(S, t) { const c = cityOf(t.city); if (!c) return 0; const k = costs(c, t.f); return F.roundMoney(k.rent * 13 + k.staff * 4); }
  /** Ampliar: el formato nuevo, aprovechando algo de lo que ya había. */
  function upCost(S, t) {
    const c = cityOf(t.city);
    return c && t.f < FMT.length - 1 ? F.roundMoney(openCost(S, c, t.f + 1) - 0.3 * openCost(S, c, t.f)) : 0;
  }
  /** Estudio de mercado: horquilla de ventas y beneficio (nadie sabe del todo cómo irá un local). */
  /** Cuánto se tarda en recuperar lo invertido, en palabras. */
  function paybackTxt(w) { return w <= 10 ? 'en pocas semanas' : w <= 40 ? 'en una temporada' : w <= 90 ? 'en un par de temporadas' : w <= 200 ? 'en unas cuantas temporadas' : 'muy despacio'; }
  function study(S, c, f) {
    const s = salesOf(S, c, f), rent = rentOf(S, c, f);
    const mid = s * MARGIN - rent, cost = openCost(S, c, f);
    return { lo: s * 0.8, hi: s * 1.2, rent, pLo: s * 0.8 * MARGIN - rent, pHi: s * 1.2 * MARGIN - rent, cost, weeks: FMT[f].open, payback: mid > 0 ? Math.ceil(cost / mid) : null };
  }
  const storeAt = (S, name) => st(S).list.find(t => t.city === name) || null;

  // ------------------------------------------------------------ Abrir, ampliar y cerrar
  function open(S, name, f) {
    const c = cityOf(name), club = S.clubs[S.user];
    if (!c) return { ok: false, msg: 'Ciudad desconocida.' };
    if (storeAt(S, name)) return { ok: false, msg: 'Ya tienes tienda en esa ciudad.' };
    const cost = openCost(S, c, f);
    if (club.cash < cost) return { ok: false, msg: `Necesitas ${U.money(cost)} para abrirla.` };
    club.cash -= cost; S.fin.other = (S.fin.other || 0) + cost;
    const T = st(S);
    T.list.push({ id: T.id++, city: name, f, wait: FMT[f].open, luck: Math.round(U.rand(0.8, 1.2) * 100) / 100, hist: [], total: -cost, weeks: 0, lossW: 0, since: [S.season, S.week] });
    TL.News.add(S, 'club', `${club.name} abrirá ${FMT[f].n === 'Tienda' ? 'una tienda' : FMT[f].n === 'Quiosco' ? 'un quiosco' : 'una megastore'} en ${name}`, `El club sigue creciendo fuera del estadio: ${FMT[f].n.toLowerCase()} oficial en ${name} (${countryOf(c[1]) ? countryOf(c[1]).n : ''}) en ${FMT[f].open} semanas.`, S.user, null, 'pos');
    if (TL.Commerce) TL.Commerce.refreshBudget(S);
    return { ok: true, msg: `Obras en marcha: abre en ${FMT[f].open} semanas.` };
  }
  function upgrade(S, name) {
    const t = storeAt(S, name), club = S.clubs[S.user];
    if (!t || t.f >= FMT.length - 1) return { ok: false, msg: 'No se puede ampliar más.' };
    if (t.wait > 0) return { ok: false, msg: 'Espera a que terminen las obras.' };
    const cost = upCost(S, t);
    if (club.cash < cost) return { ok: false, msg: `Necesitas ${U.money(cost)}.` };
    club.cash -= cost; S.fin.other = (S.fin.other || 0) + cost; t.total -= cost;
    t.f++; t.wait = Math.ceil(FMT[t.f].open * 0.6);
    return { ok: true, msg: `Ampliación en marcha: ${FMT[t.f].n} en ${t.wait} semanas.` };
  }
  function close(S, name) {
    const t = storeAt(S, name), club = S.clubs[S.user];
    if (!t) return { ok: false, msg: 'No hay tienda ahí.' };
    const cost = closeCost(S, t);
    club.cash -= cost; S.fin.other = (S.fin.other || 0) + cost;
    st(S).list = st(S).list.filter(x => x !== t);
    if (TL.Commerce) TL.Commerce.refreshBudget(S);
    return { ok: true, msg: `Tienda de ${name} cerrada (indemnización: ${U.money(cost)}).` };
  }

  // ------------------------------------------------------------ Semana
  /** Lo que dejan las tiendas esta semana (ventas menos producto, alquiler y personal). Se suma en Comercio. */
  function weekly(S) {
    const T = S.tiendas;
    if (!T || !T.list.length || !MAP()) return 0;
    let sum = 0;
    for (const t of T.list) {
      const c = cityOf(t.city);
      if (!c) continue;
      if (t.wait > 0) {
        if (--t.wait === 0) TL.Game.mail(S, `${t.weeks ? 'Reabre' : 'Abre'} la tienda de ${t.city}`, `${FMT[t.f].ic} ${FMT[t.f].n} oficial del club en ${t.city}, ya abierta al público.`, 'good');
        continue;
      }
      const sales = salesOf(S, c, t.f, t) * t.luck * (1 + U.rand(-0.1, 0.1));
      const profit = Math.round(sales * MARGIN - rentOf(S, c, t.f));
      t.last = { sales: Math.round(sales), profit };
      t.hist.push(profit); if (t.hist.length > 10) t.hist.shift();
      t.total += profit; t.weeks++;
      t.lossW = profit < 0 ? (t.lossW || 0) + 1 : 0;
      if (t.lossW === 8) TL.Game.mail(S, `La tienda de ${t.city} pierde dinero`, `Lleva ocho semanas en rojo: el alquiler se come lo que vende. Puedes esperar a que tu afición crezca allí (fichajes de ese país, títulos) o cerrarla.`, 'club');
      sum += profit;
    }
    return sum;
  }
  /** Lo que se espera que dejen por semana (para la previsión del presupuesto). */
  function expected(S) {
    const T = S.tiendas;
    if (!T || !T.list.length || !MAP()) return 0;
    return U.sum(T.list.filter(t => t.wait <= 0), t => { const c = cityOf(t.city); return c ? salesOf(S, c, t.f, t) * t.luck * MARGIN - rentOf(S, c, t.f) : 0; });
  }
  /** Un fichaje de un país donde no tienes tienda: el club te lo hace saber (una vez por país). */
  function onSigning(S, p) {
    if (!MAP() || !p) return;
    const n = S.nations[p.nat], cc = n && iso(n[1]), T = st(S);
    if (!cc || cc === homeCC(S) || T.tips[cc] || p.ovr < S.clubs[S.user].rep + 1) return;
    const big = cities().filter(c => c[1] === cc).sort((a, b) => market(b) - market(a))[0];
    if (!big || T.list.some(t => cityOf(t.city) && cityOf(t.city)[1] === cc)) return;
    T.tips[cc] = 1;
    TL.Game.mail(S, `Camisetas de ${p.short} en ${big[0]}`, `El departamento comercial avisa: con ${p.name} en el equipo, en ${big[0]} empiezan a preguntar por la camiseta del club. Si abres una tienda allí (Club → Tiendas), venderá más mientras siga contigo.`, 'market');
  }

  // ------------------------------------------------------------ Mapa
  const UI = () => TL.UI;
  const esc = s => TL.U.esc ? TL.U.esc(s) : String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const fmtM = v => (v >= 1 ? `${String(Math.round(v * 10) / 10).replace('.', ',')} M` : `${Math.round(v * 1000)} mil`);
  const wealthWord = w => (w >= 1.2 ? 'muy alto' : w >= 0.9 ? 'alto' : w >= 0.6 ? 'medio' : w >= 0.4 ? 'bajo' : 'muy bajo');
  const fanWord = a => (a >= 1.4 ? 'muchísima' : a >= 0.8 ? 'mucha' : a >= 0.45 ? 'bastante' : a >= 0.2 ? 'poca' : 'casi nadie');
  const signed = v => `${v >= 0 ? '+' : '−'}${U.money(Math.abs(v))}`;
  let view = null;   // { lvl: 'world' | 'cont' | 'country', cont, cc, sel }
  let vb = null, anim = 0;
  const ensureMap = cb => {
    if (MAP()) return cb();
    const s = document.createElement('script'); s.src = 'data/game/mapa.js'; s.onload = cb;
    s.onerror = () => { const r = document.getElementById('td-root'); if (r) r.innerHTML = '<p class="note">No se ha podido cargar el mapa.</p>'; };
    document.head.appendChild(s);
  };
  /** Encuadre de un nivel, ajustado a la proporción del mapa en pantalla. */
  function boxFor(v, ratio) {
    const M = MAP();
    let b;
    if (v.lvl === 'world') b = [0, M.Y0, M.W, M.Y0 + M.H];
    else if (v.lvl === 'cont') b = M.conts[v.cont].b;
    else {
      const co = countryOf(v.cc);
      b = co && co.b ? co.b.slice() : null;
      // Las ciudades de islas cercanas (Sicilia, Mallorca…) entran en el encuadre; las de territorios lejanos, no
      if (b) { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, dg = Math.hypot(b[2] - b[0], b[3] - b[1]);
        for (const c of cities()) if (c[1] === v.cc && Math.hypot(c[2] - cx, c[3] - cy) < dg * 0.9) { b[0] = Math.min(b[0], c[2] - 2); b[1] = Math.min(b[1], c[3] - 2); b[2] = Math.max(b[2], c[2] + 2); b[3] = Math.max(b[3], c[3] + 2); } }
      if (!b) { const c = cities().find(x => x[1] === v.cc); b = c ? [c[2] - 8, c[3] - 6, c[2] + 8, c[3] + 6] : [0, M.Y0, M.W, M.Y0 + M.H]; }
    }
    let [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0;
    const pad = v.lvl === 'world' ? 0 : 0.08;
    x0 -= w * pad; x1 += w * pad; y0 -= h * pad; y1 += h * pad; w = x1 - x0; h = y1 - y0;
    if (w / h < ratio) { const nw = h * ratio; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ratio; y0 -= (nh - h) / 2; h = nh; }
    return [x0, y0, w, h];
  }
  function dotState(S, c) {
    const t = storeAt(S, c[0]);
    if (!t) return '';
    if (t.wait > 0) return 'work';
    const p = t.last ? t.last.profit : 0;
    return p > 0 ? 'win' : p < 0 ? 'lose' : 'flat';
  }
  function visibleCities(S, v) {
    const own = new Set(st(S).list.map(t => t.city));
    return cities().filter(c => v.lvl === 'world' || own.has(c[0]) || (v.lvl === 'cont' ? contOf(c[1]) === v.cont : c[1] === v.cc));
  }
  function drawDots(S) {
    const g = document.getElementById('td-dots');
    if (!g || !vb) return;
    const v = view, k = vb[2] / 1000, home = homeCity(S);
    const list = visibleCities(S, v);
    const label = c => v.lvl === 'country' || (v.lvl === 'cont' && (c[4] >= 9 || storeAt(S, c[0]) || v.sel === c[0])) || (v.lvl === 'world' && storeAt(S, c[0]));
    g.innerHTML = list.map(c => {
      const r = k * (4.2 + Math.sqrt(c[4]) * 1.3), s = dotState(S, c), isHome = home && c[0] === home[0], sel = v.sel === c[0];
      return `<g class="td-c ${s} ${isHome ? 'home' : ''} ${sel ? 'sel' : ''}" data-act="td-city" data-c="${esc(c[0])}" role="button" aria-label="${esc(c[0])}">
        <circle class="hit" cx="${c[2]}" cy="${c[3]}" r="${Math.max(r * 2.2, k * 11)}"/>${s || isHome ? `<circle class="ring" cx="${c[2]}" cy="${c[3]}" r="${r * 1.9}" stroke-width="${k * 1.4}"/>` : ''}
        <circle class="dot" cx="${c[2]}" cy="${c[3]}" r="${r}"/>${label(c) ? `<text x="${c[2] + r * 1.6}" y="${c[3] + r * 0.6}" font-size="${k * 13}">${esc(c[0])}</text>` : ''}</g>`;
    }).join('');
  }
  function setBox(target, instant) {
    const svg = document.getElementById('td-svg');
    if (!svg) return;
    cancelAnimationFrame(anim);
    const from = vb || target, t0 = performance.now(), dur = instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450;
    const step = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      vb = from.map((v, i) => v + (target[i] - v) * e);
      svg.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' '));
      if (k < 1) anim = requestAnimationFrame(step); else drawDots(TL.Game.S);
    };
    anim = requestAnimationFrame(step);
  }
  function mapHtml(S) {
    const M = MAP(), cc0 = homeCC(S);
    const land = Object.entries(M.countries).filter(([, c]) => c.d).map(([cc, c]) =>
      `<path d="${c.d}" data-act="td-country" data-cc="${cc}" class="${cc === cc0 ? 'mine' : ''}${view.lvl === 'country' && cc === view.cc ? ' on' : ''}"><title>${esc(c.n)}</title></path>`).join('');
    return `<svg id="td-svg" viewBox="0 ${M.Y0} ${M.W} ${M.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa de tiendas"><g class="td-land" transform="scale(.1)">${land}</g><g id="td-dots"></g></svg>`;
  }
  function crumbs() {
    const M = MAP(), v = view, co = countryOf(v.cc);
    const b = (lvl, txt, on, extra) => `<button class="${on ? 'on' : ''}" data-act="td-lvl" data-l="${lvl}" ${extra || ''}>${esc(txt)}</button>`;
    return `<div class="td-crumbs">${b('world', 'Mundo', v.lvl === 'world')}<i>›</i>${b('cont', M.conts[v.cont] ? M.conts[v.cont].n : 'Continente', v.lvl === 'cont')}<i>›</i>${b('country', co ? co.n : 'País', v.lvl === 'country')}</div>`;
  }
  function cityPanel(S) {
    const v = view, c = v.sel && cityOf(v.sel);
    if (!c) return `<p class="note td-hint">Toca una ciudad para ver su mercado. Toca un país para acercarte.</p>`;
    const t = storeAt(S, c[0]), co = countryOf(c[1]), a = affinity(S, c), home = homeCity(S), isHome = home && home[0] === c[0];
    const sts = c[1] !== homeCC(S) ? stars(S, c[1]).slice(0, 3) : [];   // en tu país, todos son de casa
    const head = `<div class="td-ch"><img class="flagi" src="assets/flags/${flagOf(c)}.svg" alt="" width="20" height="14" onerror="this.remove()"><b>${esc(c[0])}</b><span class="muted">${esc(co ? co.n : '')}${isHome ? ' · tu ciudad' : ''}</span></div>
      <div class="td-chips"><span>👥 ${fmtM(c[4])} de habitantes</span><span>💶 Poder adquisitivo ${wealthWord(c[5])}</span><span>📣 Afición del club: <b>${fanWord(a)}</b></span>${sts.length ? `<span>⭐ Tiran aquí: ${sts.map(p => esc(p.short)).join(', ')}</span>` : ''}</div>`;
    if (t) {
      const f = FMT[t.f], hist = t.hist.length ? `<div class="td-spark">${t.hist.map(p => { const mx = Math.max(1, ...t.hist.map(Math.abs)); return `<i class="${p >= 0 ? 'up' : 'dn'}" style="height:${Math.max(6, Math.round(Math.abs(p) / mx * 100))}%"></i>`; }).join('')}</div>` : '';
      const up = t.f < FMT.length - 1 && t.wait <= 0 ? `<button class="btn sm" data-act="td-up" data-c="${esc(c[0])}">Ampliar a ${FMT[t.f + 1].n} · ${U.money(upCost(S, t))}</button>` : '';
      return head + `<div class="td-store"><div class="row between"><b>${f.ic} ${f.n}</b><span class="${t.wait > 0 ? 'muted' : t.last && t.last.profit < 0 ? 'neg' : 'pos-ok'}">${t.wait > 0 ? `En obras: ${t.wait} semana${t.wait > 1 ? 's' : ''}` : t.last ? `${signed(t.last.profit)}/sem` : 'Recién abierta'}</span></div>
        ${t.last && t.wait <= 0 ? `<p class="note">La semana pasada vendió ${U.money(t.last.sales)}; alquiler ${U.money(costs(c, t.f).rent)} y personal ${U.money(costs(c, t.f).staff)}. En total lleva ${signed(t.total)} (con la apertura).</p>` : ''}${hist}
        <div class="btn-row">${up}<button class="btn sm ghost" data-act="td-close" data-c="${esc(c[0])}">Cerrar · ${U.money(closeCost(S, t))}</button></div></div>`;
    }
    const opts = FMT.map((f, i) => {
      const q = study(S, c, i), lose = q.pHi < 0, win = q.pLo > 0;
      const k = costs(c, i);
      return `<div class="td-opt ${lose ? 'lose' : win ? 'win' : ''}"><div class="row between"><b>${f.ic} ${f.n}</b><span class="muted">${U.money(q.cost)} · ${q.weeks} sem.</span></div>
        <p class="note td-what">${f.d}. El precio incluye ${f.key ? 'obras, montaje y traspaso del local' : 'obras y montaje'}.</p>
        <p class="note">Ventas previstas ${U.money(q.lo)}–${U.money(q.hi)}/sem · alquiler ${U.money(k.rent)} y personal ${U.money(k.staff)}/sem${q.payback ? ` · la inversión se recupera ${paybackTxt(q.payback)}` : ''}</p>
        <div class="row between"><span class="${lose ? 'neg' : win ? 'pos-ok' : 'warn-txt'}">Beneficio: ${signed(q.pLo)} a ${signed(q.pHi)}/sem</span><button class="btn sm ${win ? 'primary' : ''}" data-act="td-open" data-c="${esc(c[0])}" data-f="${i}">Abrir</button></div></div>`;
    }).join('');
    const setHome = sameNation(S, c) && !isHome ? `<button class="link td-home" data-act="td-home" data-c="${esc(c[0])}">Es la ciudad de mi club</button>` : '';
    return head + `<div class="group-title">Estudio de mercado</div>${opts}${setHome}`;
  }
  function storeList(S) {
    const L = st(S).list;
    if (!L.length) return '<p class="note">Aún no tienes tiendas fuera del estadio. La tienda del estadio y la online ya venden (es el merchandising de Comercial).</p>';
    return `<div class="td-list">${L.map(t => { const c = cityOf(t.city); return `<button class="td-row" data-act="td-go" data-c="${esc(t.city)}">
      ${c ? `<img class="flagi" src="assets/flags/${flagOf(c)}.svg" alt="" width="18" height="13" onerror="this.remove()">` : ''}<span class="grow"><b>${esc(t.city)}</b><small>${FMT[t.f].ic} ${FMT[t.f].n}</small></span>
      <span class="${t.wait > 0 ? 'muted' : t.last && t.last.profit < 0 ? 'neg' : 'pos-ok'}">${t.wait > 0 ? `obras ${t.wait} sem.` : t.last ? signed(t.last.profit) + '/sem' : '—'}</span></button>`; }).join('')}</div>`;
  }
  function render(S) {
    const root = document.getElementById('td-root');
    if (!root || !MAP()) return;
    if (!view || view.club !== S.user) { const h = homeCity(S) || guessHome(S); view = { club: S.user, lvl: 'country', cc: homeCC(S), cont: contOf(homeCC(S)) || 'EU', sel: h ? h[0] : null }; vb = null; }
    const g = !homeCity(S) && guessHome(S);
    const ask = g ? `<div class="td-ask"><b>¿De qué ciudad es tu club?</b> Las tiendas venden mucho más en casa.
      <div class="btn-row"><button class="btn sm primary" data-act="td-home" data-c="${esc(g[0])}">Es ${esc(g[0])}</button><span class="note">o toca otra ciudad de tu país y márcala.</span></div></div>` : '';
    const L = st(S).list, weekP = U.sum(L.filter(t => t.wait <= 0 && t.last), t => t.last.profit);
    root.innerHTML = `<section class="card span2 td-card"><div class="card-head"><h2>Tiendas por el mundo</h2><span class="muted">${L.length ? `${L.length} tienda${L.length > 1 ? 's' : ''} · ${signed(weekP)}/sem` : 'Elige dónde abrir'}</span></div>
        ${ask}${crumbs()}<div class="td-map">${mapHtml(S)}</div>
        <div class="td-legend"><span><i class="lg home"></i>Tu ciudad</span><span><i class="lg win"></i>Gana</span><span><i class="lg lose"></i>Pierde</span><span><i class="lg work"></i>En obras</span><span><i class="lg"></i>Ciudad libre</span></div>
        <div id="td-city">${cityPanel(S)}</div></section>
      <section class="card span2"><div class="card-head"><h2>Tus tiendas</h2></div>${storeList(S)}
        <p class="note mt">Venden más donde el club tiene afición: en tu país según lo grande que sea el club, fuera según su fama, y allí de donde son tus estrellas. Cada tienda paga alquiler y personal cada semana; varias en el mismo país se quitan clientes.</p></section>`;
    const box = root.querySelector('.td-map'), ratio = box.clientWidth / Math.max(1, box.clientHeight);
    const target = boxFor(view, ratio);
    if (!vb) vb = target;
    root.querySelector('#td-svg').setAttribute('viewBox', vb.join(' '));
    drawDots(S);
    setBox(target);
  }
  /** Pinta la pestaña (carga el mapa la primera vez). */
  function mount(S) { ensureMap(() => render(S)); }
  function refreshPanel(S) {
    const p = document.getElementById('td-city'); if (p) p.innerHTML = cityPanel(S);
    drawDots(S);
  }
  function go(S, v) {
    Object.assign(view, v);
    const root = document.getElementById('td-root'), box = root && root.querySelector('.td-map');
    if (!box) return;
    root.querySelector('.td-crumbs').outerHTML = crumbs();
    root.querySelectorAll('.td-land path').forEach(p => p.classList.toggle('on', view.lvl === 'country' && p.dataset.cc === view.cc));
    refreshPanel(S);
    setBox(boxFor(view, box.clientWidth / Math.max(1, box.clientHeight)));
  }

  // ------------------------------------------------------------ Acciones
  const A = TL.UI.actions;
  A['td-city'] = el => { const S = TL.Game.S, c = cityOf(el.dataset.c); if (!c) return; view.sel = c[0]; refreshPanel(S); const p = document.getElementById('td-city'); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  A['td-country'] = el => {
    const S = TL.Game.S, cc = el.dataset.cc, co = countryOf(cc);
    if (!co || !co.c) return;
    if (view.lvl === 'world') go(S, { lvl: 'cont', cont: co.c, cc });
    else go(S, { lvl: 'country', cont: co.c, cc });
  };
  A['td-lvl'] = el => { const S = TL.Game.S; go(S, { lvl: el.dataset.l }); };
  A['td-go'] = el => { const S = TL.Game.S, c = cityOf(el.dataset.c); if (!c) return; go(S, { lvl: 'country', cc: c[1], cont: contOf(c[1]) || view.cont, sel: c[0] }); };
  const after = r => { TL.UI.toast(r.msg, !r.ok); if (r.ok) { TL.SFX && TL.SFX.coin && TL.SFX.coin(); TL.Game.save(); } render(TL.Game.S); };
  A['td-open'] = el => after(open(TL.Game.S, el.dataset.c, +el.dataset.f));
  A['td-up'] = el => after(upgrade(TL.Game.S, el.dataset.c));
  A['td-close'] = el => { const S = TL.Game.S, t = storeAt(S, el.dataset.c); if (!t) return; (TL.UI.confirmBox || ((a, b, c, ok) => confirm(b) && ok()))('Cerrar la tienda', `¿Cerrar la tienda de ${el.dataset.c}? Rescindir el alquiler cuesta ${U.money(closeCost(S, t))}.`, 'Cerrar', () => after(close(S, el.dataset.c)), true); };
  A['td-home'] = el => { const S = TL.Game.S; st(S).home = el.dataset.c; TL.Game.save(); TL.UI.toast(`${el.dataset.c} es la ciudad del club.`); render(S); };

  TL.Tiendas = { FMT, costs, openCost, weekly, expected, onSigning, mount, open, upgrade, close, study, affinity, salesOf, rentOf, homeCity, cityOf, st, _guess: guessHome, reset: () => { view = null; vb = null; } };
})();
