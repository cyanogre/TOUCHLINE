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
 *
 * Y una tienda no se abre y ya: hay que llevarla, y puede ir mal.
 *  - Género: cada mes llega el pedido. «Justo» se queda corto si de pronto se vende más (un título, un fichaje);
 *    «De sobra» cuesta almacén, y lo que sobra se malvende con la equipación nueva o cuando se va la estrella.
 *  - Estado: con las semanas la tienda se deja (escaparate viejo, gente sin formar) y vende menos. Ponerla al día
 *    cuesta dinero.
 *  - Problemas: butrones, cajas que no cuadran, camisetas falsas en la puerta, el casero, la plantilla quemada, un
 *    error de imprenta, averías, pintadas del rival... y alguna oportunidad. Cada uno pide una decisión; si no
 *    decides en tres semanas, pasa lo que suele pasar (casi nunca lo mejor).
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
  // ------------------------------------------------------------ Llevar la tienda
  const POL = [
    { n: 'Justo', d: 'Pides lo de siempre. Si un día se vende más (un título, un fichaje), te quedas sin camisetas.', cover: 4.2 },
    { n: 'Normal', d: 'Algo de margen para las buenas rachas.', cover: 5.5 },
    { n: 'De sobra', d: 'Nunca falta de nada, pero el almacén cuesta y lo que sobra se malvende con la equipación nueva.', cover: 8 }
  ];
  const HOLD = 0.004;   // almacén y dinero parado: por semana, sobre lo que costó el género
  const CYCLE = 4;      // cada cuántas semanas llega el pedido
  /** Pone al día las tiendas de partidas anteriores (sin género, estado ni problemas). */
  function normT(t) {
    if (t.care == null) t.care = 85;
    if (t.pol == null) t.pol = 1;
    if (t.rentK == null) t.rentK = 1;
    if (t.staffK == null) t.staffK = 1;
    if (t.cyc == null) t.cyc = 0;
    if (!t.mods) t.mods = [];   // efectos con fecha: { k, v (ventas ×), m (margen +), w (semanas) }
    if (!t.seen) t.seen = {};   // cuándo pasó cada problema (para que no se repita enseguida)
    return t;
  }
  const careK = t => 0.7 + 0.35 * U.clamp(t.care, 0, 100) / 100;
  const modK = t => (t.mods || []).reduce((k, m) => k * (m.v || 1), 1);
  const marginOf = t => MARGIN + (t.mods || []).reduce((k, m) => k + (m.m || 0), 0);
  /** Lo que se vendería esta semana sin sorpresas (ni rachas ni falta de género). */
  function demandOf(S, c, t) { return salesOf(S, c, t.f, t) * (t.luck || 1) * careK(t) * modK(t) * (t.boost || 1); }
  function target(S, c, t) { return POL[t.pol].cover * demandOf(S, c, t); }
  /** Lo que paga cada semana esa tienda (su alquiler y su gente, con lo que haya subido). */
  function storeCosts(c, t) { const k = costs(c, t.f); return { rent: k.rent * (t.rentK || 1), staff: k.staff * (t.staffK || 1) }; }
  const careWord = v => v >= 85 ? ['Impecable', 'ok'] : v >= 65 ? ['Cuidada', 'ok'] : v >= 45 ? ['Algo dejada', 'mid'] : v >= 25 ? ['Dejada', 'low'] : ['Hecha un desastre', 'low'];
  function stockWord(S, c, t) {
    const r = (t.stock || 0) / Math.max(1, demandOf(S, c, t));
    return r < 0.6 ? ['Casi vacía', 'low'] : r < 2 ? ['Justa de género', 'mid'] : r < 5 ? ['Bien surtida', 'ok'] : ['Llena hasta arriba', 'mid'];
  }
  const wk = S => S.season * 60 + S.week;
  function pay(S, t, v) {
    v = F.roundMoney(Math.max(0, v));
    if (!v) return 0;
    const club = S.clubs[S.user];
    club.cash -= v; S.fin.tiendas = (S.fin.tiendas || 0) - v; t.total -= v;   // cuenta como gasto de las tiendas
    return v;
  }
  /** Ponerla al día: escaparate nuevo, limpieza a fondo y formación (unas semanas de alquiler y personal). */
  const freshCost = (c, t) => { const k = storeCosts(c, t); return F.roundMoney(1.5 * (k.rent + k.staff)); };
  function refresh(S, name) {
    const t = storeAt(S, name), c = t && cityOf(t.city);
    if (!t || !c) return { ok: false, msg: 'No hay tienda ahí.' };
    normT(t);
    if (t.care >= 90) return { ok: false, msg: 'Está impecable: no hace falta.' };
    const cost = freshCost(c, t);
    if (S.clubs[S.user].cash < cost) return { ok: false, msg: `Necesitas ${U.money(cost)}.` };
    pay(S, t, cost); t.care = 100; t.careMail = 0;
    return { ok: true, msg: `La tienda de ${name}, al día: escaparate nuevo y la gente con ganas.` };
  }
  function setPol(S, name, k) {
    const t = storeAt(S, name);
    if (!t || !POL[k]) return { ok: false, msg: 'No hay tienda ahí.' };
    normT(t).pol = k;
    return { ok: true, msg: `Pedido «${POL[k].n}» desde el próximo mes.` };
  }

  // ------------------------------------------------------------ Lo que puede pasar (y lo que decides)
  const nameOf = (S, pid) => (S.players[pid] ? S.players[pid].short : 'la estrella');
  function topPlayers(S) { return W().squad(S, S.user).slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3); }
  /** Un nombre mal escrito en la imprenta: la b por la v, la k por la c, la y por la ll... */
  function misspell(n) {
    const R = [[/ll/i, 'y'], [/v/, 'b'], [/b/, 'v'], [/c([aou])/, 'k$1'], [/z/, 's'], [/s\b/, 'z'], [/h/, ''], [/i/, 'y']];
    for (const [re, to] of R) if (re.test(n)) { const m = n.replace(re, to); if (m !== n && m.length > 2) return m; }
    return n.length > 3 ? n[0] + n[2] + n[1] + n.slice(3) : n + 'h';
  }
  const rivalOf = S => {
    const L = S.leagues[S.clubs[S.user].league], me = S.clubs[S.user];
    const r = L.clubs.filter(id => id !== S.user).map(id => S.clubs[id]).sort((a, b) => Math.abs(a.rep - me.rep) - Math.abs(b.rep - me.rep))[0];
    return r ? r.name : 'un rival';
  };
  const dropMods = (t, k) => { t.mods = t.mods.filter(m => m.k !== k); };
  const INC = {
    robo: {
      s: 'butrón', ic: 'bricks', w: (S, t) => (t.sec ? 0.3 : t.robbed ? 2 : 1),
      mk: (S, c, t) => { const v = Math.min(t.stock || 0, demandOf(S, c, t) * U.rand(1.2, 2.5)); t.stock = Math.max(0, (t.stock || 0) - v); const x = { v: F.roundMoney(v * (1 - MARGIN)) }; pay(S, t, x.v); return x; },
      t: (S, t) => `Butrón en la tienda de ${t.city}`,
      d: (S, t, x) => `Entraron de madrugada por el local de al lado y se llevaron género por valor de ${U.money(x.v)}. La policía dice que la banda le suena.`,
      opts: [
        { n: (S, c, t) => `Alarma y persianas nuevas · ${U.money(F.roundMoney(1.2 * storeCosts(c, t).rent + 2000))}`, go: (S, c, t) => { pay(S, t, 1.2 * storeCosts(c, t).rent + 2000); t.sec = 1; t.robbed = 0; return 'Alarma puesta. Los cacos ya saben que ahí no.'; } },
        { n: () => 'Dar parte al seguro', go: (S, c, t, x) => { const back = F.roundMoney(x.v * 0.6); S.clubs[S.user].cash += back; S.fin.tiendas = (S.fin.tiendas || 0) + back; t.total += back; t.rentK *= 1.03; return `El seguro devuelve ${U.money(back)}, y sube la prima: el local cuesta algo más cada semana.`; } }
      ],
      def: (S, c, t) => { t.robbed = 1; return 'Nadie hace nada. Corre la voz de que esa tienda es fácil.'; },
      dh: 'nadie hace nada, y corre la voz de que es fácil'
    },
    caja: {
      s: 'la caja no cuadra', ic: 'coins', w: (S, t) => (t.weeks > 6 && !t.leak ? 0.8 : 0),
      mk: (S, c, t) => { const x = { p: Math.round(U.rand(0.04, 0.08) * 100) / 100, guilty: U.chance(0.55), wk: F.roundMoney(demandOf(S, c, t) * 0.06) }; t.leak = x.p; return x; },
      t: (S, t) => `La caja de ${t.city} no cuadra`,
      d: (S, t, x) => `Faltan unos ${U.money(x.wk)} cada semana. El encargado jura que es cosa del programa de la caja, que «hace cosas raras desde la actualización».`,
      opts: [
        { n: (S, c, t) => `Encargar una auditoría · ${U.money(F.roundMoney(0.8 * (storeCosts(c, t).rent + storeCosts(c, t).staff)))}`, go: (S, c, t, x) => { const k = storeCosts(c, t); pay(S, t, 0.8 * (k.rent + k.staff)); t.leak = 0; if (x.guilty) { t.care = Math.max(0, t.care - 10); return 'Era el encargado: billetes en los calcetines. Despedido, y la tienda anda revuelta unas semanas.'; } return 'Era el programa de la caja, que redondeaba a lo loco. Arreglado.'; } },
        { n: () => 'Despedir al encargado', go: (S, c, t, x) => { t.leak = 0; if (x.guilty) return 'Bien visto: era él. Se acabó el agujero.'; const k = storeCosts(c, t), v = pay(S, t, k.staff / FMT[t.f].staff * 12); t.care = Math.max(0, t.care - 15); return `No era él: era el programa. Te demanda por despido y gana (${U.money(v)}). La plantilla no lo olvida.`; } },
        { n: () => 'Creerle', go: (S, c, t, x) => { if (!x.guilty) { t.leak = 0; return 'Tenía razón: era el programa. Lo arreglan gratis.'; } t.leakW = 8; return 'Le crees. El agujero sigue.'; } }
      ],
      def: (S, c, t, x) => { if (!x.guilty) { t.leak = 0; return 'Al final era el programa de la caja: lo arreglan.'; } t.leakW = 8; return 'Nadie mira las cuentas y el agujero sigue.'; },
      dh: 'el agujero sigue'
    },
    falsas: {
      s: 'camisetas falsas en la puerta', ic: 'tag', w: (S, t, c) => (c[4] > 1.5 ? 1.1 : 0.7),
      mk: (S, c, t) => { dropMods(t, 'falsas'); t.mods.push({ k: 'falsas', v: 0.85, w: 4 }); return {}; },
      t: (S, t) => `Camisetas falsas a la puerta de ${t.city}`,
      d: () => 'Un puesto vende camisetas del club a quince euros. Son falsas, pero de lejos dan el pego, y te quitan clientes.',
      opts: [
        { n: (S, c, t) => `Denunciar · ${U.money(F.roundMoney(0.6 * storeCosts(c, t).rent + 3000))}`, go: (S, c, t) => { pay(S, t, 0.6 * storeCosts(c, t).rent + 3000); dropMods(t, 'falsas'); if (U.chance(0.7)) { t.mods.push({ k: 'falsas', v: 0.9, w: 3 }); return 'La policía levanta el puesto en unas semanas.'; } t.mods.push({ k: 'falsas', v: 0.85, w: 10 }); return 'Levantan el puesto... y al día siguiente hay otro dos portales más allá.'; } },
        { n: () => 'Sacar una camiseta básica más barata', go: (S, c, t) => { dropMods(t, 'falsas'); t.mods.push({ k: 'basica', v: 0.97, m: -0.08, w: 10 }); return 'Vendes más barato y aguantas, pero ganas menos con cada camiseta.'; } }
      ],
      def: (S, c, t) => { dropMods(t, 'falsas'); t.mods.push({ k: 'falsas', v: 0.78, w: 12 }); return 'El de las falsas ya tiene clientela fija.'; },
      dh: 'el puesto se queda y te quita clientes una temporada'
    },
    alquiler: {
      s: 'sube el alquiler', ic: 'house', w: (S, t) => (t.weeks >= 40 && (!t.seen.alquiler || wk(S) - t.seen.alquiler > 70) ? 0.9 : 0),
      mk: () => ({ up: U.pick([0.15, 0.2, 0.3]) }),
      t: (S, t) => `El casero de ${t.city} sube el alquiler`,
      d: (S, t, x, c) => `Dice que la calle se ha puesto de moda (y que el club tiene dinero). Quiere pasar de ${U.money(storeCosts(c, t).rent)} a ${U.money(storeCosts(c, t).rent * (1 + x.up))} a la semana.`,
      opts: [
        { n: () => 'Aceptar', go: (S, c, t, x) => { t.rentK *= 1 + x.up; return 'Firmado. Más alquiler cada semana.'; } },
        { n: () => 'Regatear', go: (S, c, t, x) => { if (U.chance(0.6)) { t.rentK *= 1 + x.up * 0.4; return 'Lo dejáis en algo razonable. Os dais la mano.'; } t.rentK *= 1 + x.up + 0.05; return 'Se ofende y lo sube todavía más. De momento, ahí seguís.'; } },
        { n: (S, c, t) => `Cambiar de local · ${U.money(F.roundMoney(0.3 * openCost(S, c, t.f)))}`, go: (S, c, t) => { pay(S, t, 0.3 * openCost(S, c, t.f)); t.shut = 3; t.care = 100; return 'Os mudáis a un local nuevo en la misma calle: tres semanas cerrados por la mudanza.'; } }
      ],
      def: (S, c, t, x) => { t.rentK *= 1 + x.up; return 'Sin respuesta, el casero da la subida por aceptada.'; },
      dh: 'la subida se da por aceptada'
    },
    plantilla: {
      s: 'plantilla quemada', ic: 'people', w: (S, t) => (t.f >= 1 ? (t.care < 70 ? 1.3 : 0.5) : 0.2),
      mk: () => ({}),
      t: (S, t) => `La plantilla de ${t.city} está quemada`,
      d: () => 'Turnos dobles, vacaciones que no llegan y dos bajas este mes. Se nota en la caja y en la cara de la gente.',
      opts: [
        { n: () => 'Contratar refuerzos', go: (S, c, t) => { t.staffK *= 1.25; t.boost = 1.03; t.care = Math.min(100, t.care + 20); return 'Entra gente nueva: más sueldos cada semana, y la tienda respira.'; } },
        { n: (S, c, t) => `Pagar una prima · ${U.money(F.roundMoney(2 * storeCosts(c, t).staff))}`, go: (S, c, t) => { pay(S, t, 2 * storeCosts(c, t).staff); t.care = Math.min(100, t.care + 15); return 'La prima anima a todos. Por un tiempo.'; } }
      ],
      def: (S, c, t) => {
        t.care = Math.max(0, t.care - 25);
        if (U.chance(0.35) && TL.News) { TL.News.add(S, 'club', `Los dependientes de la tienda del ${S.clubs[S.user].short || S.clubs[S.user].name} en ${t.city} denuncian sus condiciones`, 'Cuentan en redes los turnos y las horas sin cobrar. A la afición no le hace gracia.', S.user, null, 'neg'); if (TL.News.fx) TL.News.fx.fans(S, -0.002); return 'Nadie hace nada. Se quejan en redes y sale en las noticias.'; }
        return 'Nadie hace nada: dos se van y la tienda se resiente.';
      },
      dh: 'se va gente y la tienda se resiente'
    },
    imprenta: {
      s: 'error de imprenta', ic: 'shirt', w: S => (topPlayers(S).length ? 0.6 : 0),
      mk: (S, c, t) => { const p = topPlayers(S)[0]; return { pid: p.id, bad: misspell(p.short), v: F.roundMoney(demandOf(S, c, t) * 0.8 * (1 - MARGIN)) }; },
      t: (S, t) => `Error de imprenta en ${t.city}`,
      d: (S, t, x) => `Llega un pedido de camisetas de ${nameOf(S, x.pid)} con el nombre mal escrito: «${x.bad}». Son bastantes cajas.`,
      opts: [
        { n: () => 'Destruirlas', go: (S, c, t, x) => { pay(S, t, x.v); return 'A la trituradora. Ni rastro.'; } },
        { n: () => 'Venderlas como edición limitada', go: (S, c, t, x) => { if (U.chance(0.45)) { t.mods.push({ k: 'viral', v: 1.5, w: 3 }); return `Se hacen virales: la camiseta de «${x.bad}» es la de culto del año.`; } pay(S, t, x.v * 0.6); t.care = Math.max(0, t.care - 5); return 'Las redes se ríen un rato y luego nadie las compra.'; } }
      ],
      def: (S, c, t, x) => { pay(S, t, x.v * 1.1); return 'Se quedan en el almacén cogiendo polvo (y ocupando sitio).'; },
      dh: 'se quedan en el almacén y las pierdes'
    },
    firma: {
      s: 'piden una firma de autógrafos', ic: 'pen', w: (S, t) => (topPlayers(S).length ? 0.7 : 0),
      mk: (S, c, t) => { const loc = c[1] !== homeCC(S) ? stars(S, c[1])[0] : null, p = loc || topPlayers(S)[0]; return { pid: p.id, far: c[1] !== homeCC(S) }; },
      t: (S, t) => `Firma de autógrafos en ${t.city}`,
      d: (S, t, x) => `El encargado pide una tarde de firmas con ${nameOf(S, x.pid)}. Dice que llenaría la tienda.`,
      opts: [
        { n: (S, c, t, x) => `Mandar a ${nameOf(S, x.pid)}`, go: (S, c, t, x) => { const p = S.players[x.pid]; if (!p || p.club !== S.user) return 'Ya no está en el club. Otra vez será.'; t.mods.push({ k: 'firma', v: 1.45, w: 2 }); p.fit = Math.max(40, p.fit - (x.far ? 10 : 5)); return `Cola hasta la esquina. ${p.short} vuelve con la mano dormida${x.far ? ' y el viaje en las piernas' : ''}.`; } },
        { n: () => 'Ahora no', go: () => 'Otra vez será.' }
      ],
      def: () => 'Nadie contesta y la ocasión se pasa.',
      dh: 'la ocasión se pasa'
    },
    averia: {
      s: 'avería', ic: 'hammer', w: () => 0.8,
      mk: () => ({ what: U.pick(['el aire acondicionado', 'la persiana metálica', 'el sistema de cobro']) }),
      t: (S, t, x) => `Avería en ${t.city}: ${x.what}`,
      d: (S, t, x) => x.what === 'el aire acondicionado' ? 'Dentro se puede hacer pan. La gente entra, suda y se va.' : x.what === 'la persiana metálica' ? 'Se ha quedado a media altura: para entrar hay que agacharse.' : 'Solo se puede pagar en efectivo, y nadie lleva efectivo.',
      opts: [
        { n: (S, c, t) => `Arreglo urgente · ${U.money(F.roundMoney(0.5 * storeCosts(c, t).rent + 1500))}`, go: (S, c, t) => { pay(S, t, 0.5 * storeCosts(c, t).rent + 1500); return 'Arreglado en un día.'; } },
        { n: () => 'Esperar al técnico del seguro', go: (S, c, t) => { t.shut = 2; t.care = Math.max(0, t.care - 10); return 'Dos semanas esperando al técnico, con la tienda a medio gas.'; } }
      ],
      def: (S, c, t) => { t.shut = 2; t.care = Math.max(0, t.care - 10); return 'Nadie llama al técnico: dos semanas a medio gas.'; },
      dh: 'dos semanas a medio gas'
    },
    pintada: {
      s: 'pintadas en la fachada', ic: 'spray', w: (S, t, c) => (c[1] === homeCC(S) ? 0.6 : 0),
      mk: S => ({ riv: rivalOf(S) }),
      t: (S, t) => `Pintadas en la tienda de ${t.city}`,
      d: (S, t, x) => `Aficionados del ${x.riv} han llenado la fachada de pintadas. Algunas, con faltas de ortografía.`,
      opts: [
        { n: (S, c, t) => `Limpiar la fachada · ${U.money(F.roundMoney(0.3 * storeCosts(c, t).rent + 800))}`, go: (S, c, t) => { pay(S, t, 0.3 * storeCosts(c, t).rent + 800); return 'Como nueva.'; } },
        { n: (S, c, t) => `Un mural con la peña · ${U.money(F.roundMoney(storeCosts(c, t).rent + 3000))}`, go: (S, c, t) => { pay(S, t, storeCosts(c, t).rent + 3000); t.care = Math.min(100, t.care + 10); if (TL.News && TL.News.fx) TL.News.fx.fans(S, 0.002); return 'La peña pinta un mural del club encima. Ahora la gente se hace fotos en la puerta.'; } }
      ],
      def: (S, c, t) => { t.care = Math.max(0, t.care - 15); t.mods.push({ k: 'pintada', v: 0.92, w: 4 }); return 'Las pintadas siguen ahí y la tienda parece cerrada.'; },
      dh: 'las pintadas se quedan y espantan a la gente'
    }
  };
  /** Un problema nuevo en una tienda (como mucho uno por semana entre todas). */
  function maybeIncident(S, T) {
    const now = wk(S);
    const open = U.shuffle(T.list.slice());
    for (const t of open) {
      const c = cityOf(t.city);
      if (!c || t.inc || t.wait > 0 || t.weeks < 3) continue;
      if (Math.random() > 0.03 * (1 + Math.max(0, (60 - t.care) / 60))) continue;
      const cand = Object.keys(INC).filter(k => !t.seen[k] || now - t.seen[k] > 26).map(k => [k, INC[k].w(S, t, c)]).filter(x => x[1] > 0);
      if (!cand.length) continue;
      const k = U.weighted(cand, x => x[1])[0], D = INC[k];
      const x = D.mk(S, c, t);
      t.seen[k] = now;
      t.inc = { k, x, left: 3 };
      TL.Game.mail(S, D.t(S, t, x), `${D.d(S, t, x, c)} Decide en Club, Tiendas.`, 'club');
      return;
    }
  }
  /** Lo que decides ante un problema (o lo que pasa si no decides). */
  function decide(S, name, i) {
    const t = storeAt(S, name), c = t && cityOf(t.city);
    if (!t || !c || !t.inc) return { ok: false, msg: 'Ya no hay nada que decidir ahí.' };
    const D = INC[t.inc.k], o = D && D.opts[i];
    if (!o) return { ok: false, msg: 'Esa opción ya no está.' };
    const txt = o.go(S, c, t, t.inc.x);
    t.last2 = { t: D.t(S, t, t.inc.x), r: txt, w: wk(S) };
    t.inc = null;
    return { ok: true, msg: txt };
  }
  /** Las rachas y los golpes que afectan a todas las tiendas: la equipación nueva, la estrella que se va, un título. */
  function watch(S, T) {
    const open = T.list.filter(t => t.wait <= 0);
    let loss = 0;
    // Equipación nueva: lo que sobra de la anterior se malvende en el outlet
    if (T.season == null) T.season = S.season;
    if (S.season !== T.season) {
      T.season = S.season;
      const lines = [];
      for (const t of open) { const v = (t.stock || 0) * 0.3; if (v > 0) { loss += v; t.total -= v; lines.push(`${t.city} (${POL[t.pol].n.toLowerCase()})`); } t.cyc = CYCLE; }
      if (loss > 1000) TL.Game.mail(S, 'Equipación nueva: el outlet', `Lo que sobró de la equipación anterior se malvende en el outlet: pierdes ${U.money(loss)}. Pierde más quien pidió de sobra: ${lines.join(', ')}.`, 'club');
    }
    // La estrella que se va: sus camisetas se quedan en el almacén
    const top = topPlayers(S).map(p => p.id), was = T.top || top, share = [0.18, 0.1, 0.06];
    was.forEach((pid, r) => {
      const p = S.players[pid];
      if (!p || p.club === S.user || top.includes(pid)) return;
      let v = 0;
      for (const t of open) { const cut = (t.stock || 0) * share[r]; t.stock -= cut; const l = cut * 0.45; v += l; t.total -= l; }
      loss += v;
      if (v > 1000) TL.Game.mail(S, `Camisetas de ${p.short} en el almacén`, `Ya no juega aquí, y sus camisetas no las quiere nadie: pierdes ${U.money(v)} en las tiendas. Cuanto más género tenías, más te comes.`, 'club');
    });
    T.top = top;
    // Un título: todo el mundo quiere la camiseta (unas semanas)
    const n = (S.titles || []).length;
    if (T.titles == null) T.titles = n;
    if (n > T.titles) { T.titles = n; T.hype = { v: 1.8, w: 3, why: 'título' }; }
    return loss;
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
    T.list.push(normT({ id: T.id++, city: name, f, wait: FMT[f].open, luck: Math.round(U.rand(0.8, 1.2) * 100) / 100, hist: [], total: -cost, weeks: 0, lossW: 0, since: [S.season, S.week], care: 95, stock: null }));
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
  /** Lo que dejan las tiendas esta semana (ventas menos producto, alquiler, personal y almacén, y los golpes).
   *  Se suma en Comercio. */
  function weekly(S) {
    const T = S.tiendas;
    if (!T || !T.list.length || !MAP()) return 0;
    T.list.forEach(normT);
    let sum = -watch(S, T), sold = 0, lost = 0;
    const out = [];
    const hype = T.hype && T.hype.w > 0 ? T.hype.v : 1;
    for (const t of T.list) {
      const c = cityOf(t.city);
      if (!c) continue;
      if (t.wait > 0) {
        if (--t.wait === 0) { t.stock = Math.max(t.stock || 0, target(S, c, t)); t.cyc = 0; TL.Game.mail(S, `${t.weeks ? 'Reabre' : 'Abre'} la tienda de ${t.city}`, `${FMT[t.f].ic} ${FMT[t.f].n} oficial del club en ${t.city}, ya abierta al público.`, 'good'); }
        continue;
      }
      if (t.stock == null) t.stock = target(S, c, t);
      const k = storeCosts(c, t);
      let sales = 0, miss = 0;
      if (t.shut > 0) t.shut--;   // cerrada (avería, mudanza): no vende, pero paga
      else {
        const want = demandOf(S, c, t) * hype * (1 + U.rand(-0.15, 0.15));
        sales = Math.min(want, t.stock); miss = want - sales; t.stock -= sales;
        if (miss > 0.15 * want) t.care = Math.max(0, t.care - 1.5);   // estanterías vacías: la gente se va y no vuelve
      }
      if (++t.cyc >= CYCLE) { t.cyc = 0; t.stock = Math.max(t.stock, target(S, c, t)); }   // llega el pedido del mes
      const hold = t.stock * (1 - MARGIN) * HOLD;
      let leak = t.leak ? sales * t.leak : 0;
      if (t.leakW > 0 && --t.leakW === 0) {
        leak += sales * 2; t.leak = 0;
        TL.Game.mail(S, `El encargado de ${t.city} se ha esfumado`, 'Y se ha llevado la recaudación de dos semanas. Al menos, el agujero de la caja se acaba aquí.', 'club');
      }
      const profit = Math.round(sales * marginOf(t) - k.rent - k.staff - hold - leak);
      t.last = { sales: Math.round(sales), profit, miss: Math.round(miss) };
      t.hist.push(profit); if (t.hist.length > 10) t.hist.shift();
      t.total += profit; t.weeks++;
      t.lossW = profit < 0 ? (t.lossW || 0) + 1 : 0;
      if (t.lossW === 8) TL.Game.mail(S, `La tienda de ${t.city} pierde dinero`, `Lleva ocho semanas en rojo: el alquiler se come lo que vende. Mira cómo está (una tienda dejada vende menos), espera a que tu afición crezca allí (fichajes de ese país, títulos) o ciérrala.`, 'club');
      // Se deja sola: más deprisa si hay un problema sin resolver
      t.care = Math.max(0, t.care - (1.1 + (t.inc ? 0.9 : 0)));
      if (t.care < 45 && !t.careMail) { t.careMail = 1; TL.Game.mail(S, `La tienda de ${t.city}, algo dejada`, 'Escaparate de hace meses, probadores sin bombillas y gente sin formar: vende menos. Ponla al día en Club, Tiendas.', 'club'); }
      if (t.care > 60) t.careMail = 0;
      t.mods = t.mods.filter(m => --m.w > 0);
      if (t.inc && --t.inc.left <= 0) {
        const D = INC[t.inc.k], r = D.def(S, c, t, t.inc.x);
        TL.Game.mail(S, `${D.t(S, t, t.inc.x)}: nadie decidió`, r, 'club');
        t.last2 = { t: D.t(S, t, t.inc.x), r, w: wk(S) };
        t.inc = null;
      }
      sold += sales; lost += miss; if (miss > 0.08 * (sales + miss)) out.push(t.city);
      sum += profit;
    }
    // Sin género: se avisa como mucho una vez al mes, con lo que se ha escapado
    T.soldAcc = (T.soldAcc || 0) + sold; T.lostAcc = (T.lostAcc || 0) + lost; T.outC = [...new Set((T.outC || []).concat(out))];
    if ((T.accW = (T.accW || 0) + 1) >= 4) {
      if (T.lostAcc > 0.06 * (T.soldAcc + T.lostAcc) && T.lostAcc > 5000)
        TL.Game.mail(S, 'Tiendas sin camisetas', `${T.hype ? `Tras el ${T.hype.why}, ` : ''}En ${T.outC.slice(0, 4).join(', ')}${T.outC.length > 4 ? ' y otras' : ''} se acabó el género antes de que llegara el pedido: con más habrías vendido unos ${U.money(T.lostAcc)} más. Puedes pedir más en cada tienda.`, 'club');
      T.soldAcc = 0; T.lostAcc = 0; T.outC = []; T.accW = 0;
    }
    if (T.hype && --T.hype.w <= 0) T.hype = null;
    maybeIncident(S, T);
    return sum;
  }
  /** Lo que se espera que dejen por semana (para la previsión del presupuesto). */
  function expected(S) {
    const T = S.tiendas;
    if (!T || !T.list.length || !MAP()) return 0;
    return U.sum(T.list.filter(t => t.wait <= 0), t => { const c = cityOf(t.city); if (!c) return 0; normT(t); const k = storeCosts(c, t), d = demandOf(S, c, t); return d * marginOf(t) - k.rent - k.staff - POL[t.pol].cover * 0.6 * d * (1 - MARGIN) * HOLD; });
  }
  /** Un fichaje de un país donde no tienes tienda: el club te lo hace saber (una vez por país). */
  function onSigning(S, p) {
    if (!MAP() || !p) return;
    const n = S.nations[p.nat], cc = n && iso(n[1]), T = st(S);
    // Un fichaje sonado: unas semanas en que todo el mundo quiere su camiseta
    if (T.list.length && p.ovr >= S.clubs[S.user].rep + 4 && !(T.hype && T.hype.v > 1.3)) T.hype = { v: 1.3, w: 3, why: `fichaje de ${p.short}` };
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
  let wanted = null;   // la tienda que hay que abrir al entrar (desde un aviso)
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
    if (t) return head + storeCard(S, c, t);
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
  const MOD_TXT = { falsas: 'puesto de camisetas falsas en la puerta', basica: 'camiseta básica más barata (menos margen)', viral: 'la edición con errata, de culto', firma: 'cola por la firma de autógrafos', pintada: 'fachada con pintadas' };
  const weeksTxt = n => `${n} semana${n > 1 ? 's' : ''}`;
  /** Lo que tiene pendiente una tienda, en pocas palabras (para el aviso del Inicio). */
  function incTitle(S, t) { const D = t.inc && INC[t.inc.k]; return D ? D.s : ''; }
  function incBox(S, c, t) {
    const D = INC[t.inc.k], x = t.inc.x;
    return `<div class="td-inc" role="group" aria-label="Problema en la tienda"><div class="td-inc-h">${TL.ic(D.ic)}<b>${esc(D.t(S, t, x))}</b></div>
      <p>${esc(D.d(S, t, x, c))}</p>
      <div class="td-inc-o">${D.opts.map((o, i) => `<button class="btn sm${i ? ' ghost' : ''}" data-act="td-dec" data-c="${esc(t.city)}" data-i="${i}">${esc(o.n(S, c, t, x))}</button>`).join('')}</div>
      <p class="note">Si no decides en ${weeksTxt(t.inc.left)}, ${esc(D.dh)}.</p></div>`;
  }
  function storeCard(S, c, t) {
    normT(t);
    const f = FMT[t.f], k = storeCosts(c, t), open = t.wait <= 0;
    const hist = t.hist.length ? `<div class="td-spark" aria-hidden="true">${t.hist.map(p => { const mx = Math.max(1, ...t.hist.map(Math.abs)); return `<i class="${p >= 0 ? 'up' : 'dn'}" style="height:${Math.max(6, Math.round(Math.abs(p) / mx * 100))}%"></i>`; }).join('')}</div>` : '';
    const pill = (lbl, w) => `<span class="td-pill ${w[1]}"><small>${lbl}</small><b>${w[0]}</b></span>`;
    const state = open ? `<div class="td-state">${pill('Estado', careWord(t.care))}${t.stock != null ? pill('Género', stockWord(S, c, t)) : ''}${t.shut > 0 ? pill('Ahora', [`Cerrada ${weeksTxt(t.shut)}`, 'low']) : ''}</div>` : '';
    const pol = `<div class="td-pol"><small>Pedido de cada mes</small><div class="seg" role="radiogroup" aria-label="Pedido de cada mes">${POL.map((p, i) => `<button role="radio" aria-checked="${i === t.pol}" class="${i === t.pol ? 'on' : ''}" data-act="td-pol" data-c="${esc(t.city)}" data-k="${i}">${p.n}</button>`).join('')}</div><p class="note">${POL[t.pol].d}</p></div>`;
    const L = t.last;
    const res = L && open ? `<p class="note">La semana pasada vendió ${U.money(L.sales)}; alquiler ${U.money(k.rent)} y personal ${U.money(k.staff)}.${L.miss > 0.08 * (L.sales + L.miss) ? ` <span class="warn-txt">Se quedó sin camisetas: con más género habría vendido ${U.money(L.miss)} más.</span>` : ''} En total lleva ${signed(t.total)} (con la apertura).</p>` : '';
    const mods = (t.mods || []).filter(m => MOD_TXT[m.k]).map(m => MOD_TXT[m.k]);
    const now = mods.length ? `<p class="note">Ahora mismo: ${esc(mods.join('; '))}.</p>` : '';
    const last = t.last2 && wk(S) - t.last2.w <= 6 ? `<p class="note td-last"><b>${esc(t.last2.t)}.</b> ${esc(t.last2.r)}</p>` : '';
    const up = t.f < FMT.length - 1 && open ? `<button class="btn sm" data-act="td-up" data-c="${esc(t.city)}">Ampliar a ${FMT[t.f + 1].n} · ${U.money(upCost(S, t))}</button>` : '';
    const fresh = open && t.care < 90 ? `<button class="btn sm${t.care < 45 ? ' primary' : ''}" data-act="td-fresh" data-c="${esc(t.city)}">Ponerla al día · ${U.money(freshCost(c, t))}</button>` : '';
    return `<div class="td-store"><div class="row between"><b>${f.ic} ${f.n}</b><span class="${!open ? 'muted' : L && L.profit < 0 ? 'neg' : 'pos-ok'}">${!open ? `En obras: ${weeksTxt(t.wait)}` : L ? `${signed(L.profit)}/sem` : 'Recién abierta'}</span></div>
      ${t.inc ? incBox(S, c, t) : ''}${state}${res}${now}${last}${hist}${pol}
      <div class="btn-row">${fresh}${up}<button class="btn sm ghost" data-act="td-close" data-c="${esc(t.city)}">Cerrar · ${U.money(closeCost(S, t))}</button></div></div>`;
  }
  function storeList(S) {
    const L = st(S).list;
    if (!L.length) return '<p class="note">Aún no tienes tiendas fuera del estadio. La tienda del estadio y la online ya venden (es el merchandising de Comercial).</p>';
    return `<div class="td-list">${L.map(t => { const c = cityOf(t.city); return `<button class="td-row" data-act="td-go" data-c="${esc(t.city)}">
      ${c ? `<img class="flagi" src="assets/flags/${flagOf(c)}.svg" alt="" width="18" height="13" onerror="this.remove()">` : ''}<span class="grow"><b>${esc(t.city)}</b><small>${FMT[t.f].ic} ${FMT[t.f].n}${t.inc ? ' · <em class="td-due">Decidir</em>' : t.wait <= 0 && t.care < 45 ? ' · <em class="td-due soft">Dejada</em>' : ''}</small></span>
      <span class="${t.wait > 0 ? 'muted' : t.last && t.last.profit < 0 ? 'neg' : 'pos-ok'}">${t.wait > 0 ? `obras ${t.wait} sem.` : t.last ? signed(t.last.profit) + '/sem' : '—'}</span></button>`; }).join('')}</div>`;
  }
  function render(S) {
    const root = document.getElementById('td-root');
    if (!root || !MAP()) return;
    if (!view || view.club !== S.user) { const h = homeCity(S) || guessHome(S); view = { club: S.user, lvl: 'country', cc: homeCC(S), cont: contOf(homeCC(S)) || 'EU', sel: h ? h[0] : null }; vb = null; }
    if (wanted && cityOf(wanted)) { const c = cityOf(wanted); Object.assign(view, { lvl: 'country', cc: c[1], cont: contOf(c[1]) || view.cont, sel: c[0] }); vb = null; }
    const g = !homeCity(S) && guessHome(S);
    const ask = g ? `<div class="td-ask"><b>¿De qué ciudad es tu club?</b> Las tiendas venden mucho más en casa.
      <div class="btn-row"><button class="btn sm primary" data-act="td-home" data-c="${esc(g[0])}">Es ${esc(g[0])}</button><span class="note">o toca otra ciudad de tu país y márcala.</span></div></div>` : '';
    const L = st(S).list, weekP = U.sum(L.filter(t => t.wait <= 0 && t.last), t => t.last.profit);
    root.innerHTML = `<section class="card span2 td-card"><div class="card-head"><h2>Tiendas por el mundo</h2><span class="muted">${L.length ? `${L.length} tienda${L.length > 1 ? 's' : ''} · ${signed(weekP)}/sem` : 'Elige dónde abrir'}</span></div>
        ${ask}${crumbs()}<div class="td-map">${mapHtml(S)}</div>
        <div class="td-legend"><span><i class="lg home"></i>Tu ciudad</span><span><i class="lg win"></i>Gana</span><span><i class="lg lose"></i>Pierde</span><span><i class="lg work"></i>En obras</span><span><i class="lg"></i>Ciudad libre</span></div>
        <div id="td-city">${cityPanel(S)}</div></section>
      <section class="card span2"><div class="card-head"><h2>Tus tiendas</h2></div>${storeList(S)}
        <p class="note mt">Venden más donde el club tiene afición: en tu país según lo grande que sea el club, fuera según su fama, y allí de donde son tus estrellas. Cada tienda paga alquiler y personal cada semana; varias en el mismo país se quitan clientes.</p>
        <p class="note">Y hay que llevarlas: el pedido de cada mes (si te quedas corto, no vendes; si te pasas, se malvende con la equipación nueva o cuando se va la estrella), el estado de la tienda (con el tiempo se deja y vende menos) y los problemas que piden una decisión.</p></section>`;
    const box = root.querySelector('.td-map'), ratio = box.clientWidth / Math.max(1, box.clientHeight);
    const target = boxFor(view, ratio);
    if (!vb) vb = target;
    root.querySelector('#td-svg').setAttribute('viewBox', vb.join(' '));
    drawDots(S);
    setBox(target);
    if (wanted) { wanted = null; const p = document.getElementById('td-city'); if (p && p.scrollIntoView) setTimeout(() => p.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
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
  A['td-pol'] = el => { const S = TL.Game.S, r = setPol(S, el.dataset.c, +el.dataset.k); if (r.ok) TL.Game.save(); refreshPanel(S); };
  A['td-fresh'] = el => after(refresh(TL.Game.S, el.dataset.c));
  A['td-dec'] = el => { const S = TL.Game.S, r = decide(S, el.dataset.c, +el.dataset.i); if (r.ok) { TL.Game.save(); if (TL.UI.refreshTop) TL.UI.refreshTop(); } TL.UI.toast(r.msg, !r.ok); render(S); };
  A['td-home'] = el => { const S = TL.Game.S; st(S).home = el.dataset.c; TL.Game.save(); TL.UI.toast(`${el.dataset.c} es la ciudad del club.`); render(S); };

  TL.Tiendas = { FMT, POL, INC, costs, openCost, weekly, expected, onSigning, mount, open, upgrade, close, refresh, setPol, decide, incTitle, study, affinity, salesOf, rentOf, homeCity, cityOf, st,
    want: name => { wanted = name; }, _guess: guessHome, reset: () => { view = null; vb = null; } };
})();
