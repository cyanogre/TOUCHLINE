/* TOUCHLINE — área comercial del club del usuario: afición, patrocinios,
 * marketing, entradas, préstamos y ampliación del estadio. */
(function () {
  'use strict';
  const TL = window.TL;
  const F = TL.F, U = TL.U, W = TL.World;

  // ------------------------------------------------------------ Patrocinadores ficticios
  // Cada marca tiene un perfil fijo: las sólidas nunca aparecen como "riesgo de impago"
  // y las arriesgadas nunca como "estables" (listas disjuntas).
  const BRANDS = {
    bank: ['Banco Atlas', 'Nordia Bank', 'Caja Meridiana', 'Fidelis Banca', 'Crédito Austral'],
    telco: ['Voxa', 'Telinka', 'Onda Móvil', 'Fibrix'],
    energy: ['Solaris Energía', 'Ventum', 'Hidra Power', 'Ecovolt'],
    air: ['Aerolínea Polar', 'SkyNomad', 'Azul Airways', 'Fly Meridian'],
    auto: ['Kaizen Motors', 'Valdor', 'Rinaldi Auto', 'Torque EV'],
    tech: ['Nexo Tech', 'Quanta', 'Pixelia', 'Orbis Cloud'],
    kit: ['Strider', 'Kaze Sport', 'Volt Athletic', 'Ardent', 'Lince Sportswear'],
    // Solo como patrocinador arriesgado
    crypto: ['BitNova', 'Coinly', 'HODLX Exchange', 'MoonChain'],
    betting: ['BetMundo', 'ApuestaYa', 'GoalOdds'],
    fashion: ['Moda Pronto', 'Urban Thread'],
    kitRisky: ['Fénix Sport', 'Zenit Kits']
  };
  const SECTOR_NAME = {
    bank: 'Banca', telco: 'Telecomunicaciones', energy: 'Energía', air: 'Aerolínea', auto: 'Automoción',
    tech: 'Tecnología', kit: 'Material deportivo', crypto: 'Criptomonedas', betting: 'Casa de apuestas', fashion: 'Moda rápida',
    kitRisky: 'Material deportivo (start-up)'
  };
  const SLOTS = {
    shirt: { name: 'Patrocinador principal (camiseta)', share: 0.18, sectors: ['bank', 'telco', 'energy', 'air', 'tech'] },
    kit: { name: 'Proveedor técnico', share: 0.09, sectors: ['kit'] },
    stadium: { name: 'Naming del estadio', share: 0.08, sectors: ['bank', 'telco', 'energy', 'auto', 'tech', 'air'] },
    sleeve: { name: 'Manga y secundarios', share: 0.05, sectors: ['auto', 'tech', 'telco', 'energy'] }
  };
  // Las casas de apuestas no pueden patrocinar camisetas en España (2021) ni en Italia (2018)
  const BETTING_BANNED = ['España', 'Italia'];

  // Lo que da cada una en TU club (gente, euros) lo calcula campaignEst: aquí solo va lo que hace. once: una por temporada.
  const CAMPAIGNS = [
    { id: 'kit', name: 'Camiseta nueva', ic: 'shirt', cost: 1.1, weeks: 10, once: true, desc: 'Da dinero. Se vende más cuando el equipo gana: lánzala en buena racha. Una por temporada.', fx: { merch: 0.75 } },
    { id: 'social', name: 'Contratar a quien lleva las redes', ic: 'phone', cost: 0.5, weeks: 8, desc: 'Trae gente nueva, y la gente se queda cuando acaba.', fx: { fans: 0.006, merch: 0.10 } },
    { id: 'stars', name: 'Anuncio con las estrellas', ic: 'star', cost: 0.7, weeks: 6, desc: 'Camisetas y gente nueva a la vez. A cambio, a tus cuatro mejores les baja la moral por tanto rodaje.', fx: { merch: 0.6, fans: 0.006 } },
    { id: 'season', name: 'Media temporada de abono', ic: 'people', cost: 0.9, weeks: 99, once: true, desc: 'Socios nuevos que pagan ahora lo que queda de temporada, y más gente en las taquillas hasta el final. Cuanto antes, mejor.', fx: { att: 0.08 } },
    { id: 'community', name: 'Colegios y hospitales', ic: 'heart', cost: 0.4, weeks: 12, desc: 'La directiva lo agradece (+4 de confianza) y, mientras dura, un escándalo hace la mitad de daño.', fx: { fans: 0.0015, shield: 0.5 } },
    { id: 'tour', name: 'Gira de verano', ic: 'plane', cost: 0, weeks: 0, preseason: true, desc: 'Dinero ahora. A cambio, la plantilla empieza la liga con las piernas cargadas: 12 puntos menos de forma.' }
  ];

  // ------------------------------------------------------------ Entradas
  // El precio medio sube con la categoría (lo rica que es la liga) y con la talla del club dentro de su liga, y cada
  // partido en casa cuesta según el rival: contra los grandes, más; contra los pequeños, menos.
  function leagueMedian(S, L) { const r = L.clubs.map(id => S.clubs[id].rep).sort((a, b) => a - b); return r.length ? r[Math.floor(r.length / 2)] : 70; }
  /** Precio medio de la entrada del club del usuario (sin tu ajuste de precio). */
  function avgPrice(S) {
    const c = S.clubs[S.user], L = S.leagues[c.league], fem = S.gender === 'F';
    const cat = fem ? 2 + 5 * L.wealth : 5 + 10 * L.wealth;
    const rel = U.clamp(Math.pow(1.045, (c.stature != null ? c.stature : c.rep) - leagueMedian(S, L)), 0.75, 1.7);
    return Math.round(U.clamp(cat * rel, fem ? 3 : 6, fem ? 40 : 120));
  }
  /** Lo que cuesta la entrada contra un rival concreto. */
  function rivalFactor(S, opp) { const L = S.leagues[S.clubs[S.user].league]; return U.clamp(1 + 0.04 * (opp.rep - leagueMedian(S, L)), 0.8, 1.5); }
  function matchPrice(S, opp) { return Math.round(avgPrice(S) * (opp ? rivalFactor(S, opp) : 1) * (S.com ? S.com.ticketMult : 1)); }
  /** El próximo partido de liga en casa (para enseñar su precio). */
  function nextHome(S) {
    for (let w = S.week; w < (S.fixtures || []).length; w++) { const m = (S.fixtures[w] || []).find(f => f[0] === S.user); if (m) return S.clubs[m[1]]; }
    return null;
  }
  const homeShare = S => 0.5;   // la mitad de las jornadas se juegan en casa
  /** Puesto esperado en la liga según la talla del club (0 = el primero, 1 = el último). */
  function rankShare(S) {
    const c = S.clubs[S.user], L = S.leagues[c.league], n = L.clubs.length;
    return n > 1 ? L.clubs.filter(id => S.clubs[id].rep > c.rep).length / (n - 1) : 0.5;
  }
  /** Premio medio por semana: el de fin de temporada (según el puesto esperado) repartido en las semanas de liga. */
  function prizeWeekly(S) { const n = S.fixtures ? S.fixtures.length : 38; return W.wageBill(S, S.user) * 52 * 0.15 * (1 - rankShare(S) * 0.7) / Math.max(1, n); }

  // ------------------------------------------------------------ Día de partido: socios, entradas sueltas, palcos y bar
  // Los socios pagan el carné en verano (dinero seguro aunque vayas mal) y ocupan buena parte del estadio; el resto se
  // vende partido a partido, y ahí sí cuenta el rival. Los palcos y el bar suman cada partido en casa.
  const nWeeks = S => (S.fixtures && S.fixtures.length) || 38;
  const homeGames = S => Math.max(1, Math.round(nWeeks(S) / 2));
  /** Precio del carné de socio (los partidos de liga en casa con descuento) y tu ajuste sobre él. */
  function carnetBase(S) { return Math.round(avgPrice(S) * homeGames(S) * 0.6); }
  function carnet(S, mult) { return Math.round(carnetBase(S) * (mult != null ? mult : (S.com && S.com.carne) || 1)); }
  /** Cuántos querrían ser socios con un precio del carné (la afición, el aforo y la campaña de abonados). */
  function sociosTarget(S, mult) {
    const c = S.clubs[S.user], com = S.com, m = mult != null ? mult : (com && com.carne) || 1;
    const fans = com ? com.fans : c.capacity * 1.2;
    const el = U.clamp(Math.pow(m, -1.4), 0.35, 1.6), camp = com ? 1 + fx(S, 'att') * 1.2 : 1;
    return Math.round(Math.min(c.capacity * 0.8, fans * 0.33 * el * camp) / 10) * 10;
  }
  const sociosNow = S => (S.com && S.com.socios != null ? S.com.socios : sociosTarget(S));
  const VIP_LV = [1, 1.6, 2.3];
  const vipSeats = S => Math.max(20, Math.round(S.clubs[S.user].capacity * 0.012 * VIP_LV[(S.com && S.com.vip) || 0]));
  /** Lo que deja un partido en casa (k = tirón de la competición: copa, Europa). */
  function matchday(S, opp, k) {
    const c = S.clubs[S.user], L = S.leagues[c.league], com = S.com, f = k || 1;
    const avgRep = U.sum(L.clubs, id => S.clubs[id].rep) / L.clubs.length, oppRep = opp ? opp.rep : avgRep, sc = sociosNow(S);
    let fill = 0.55 + (c.rep - avgRep) * 0.02 + (oppRep - avgRep) * 0.012 + (f - 1) * 0.25;
    if (com) fill += Math.log(com.fans / com.fans0) * 0.6 + fx(S, 'att') - (com.ticketMult - 1) * 0.45;
    fill = U.clamp(fill, 0.08, 1);
    const loose = Math.max(0, c.capacity - sc) * fill, att = Math.min(c.capacity, sc * 0.88 + loose);
    const price = avgPrice(S) * (opp ? rivalFactor(S, opp) : 1) * (com ? com.ticketMult : 1) * f;
    const vipOcc = U.clamp(0.6 + (oppRep - avgRep) * 0.02 + (f - 1) * 0.3, 0.3, 1);
    return { att, socios: sc, loose, price, tickets: loose * price, vip: vipSeats(S) * vipOcc * avgPrice(S) * 7 * f, bar: att * avgPrice(S) * 0.15 };
  }
  /** Tour del estadio y museo: visitas cada semana, más con cada título ganado con el club. */
  function titles(S) { const c = S.clubs[S.user]; return (S.history || []).filter(h => h.club === c.name && h.pos === 1).length; }
  function tourWeekly(S) {
    const c = S.clubs[S.user], L = S.leagues[c.league], fans = S.com ? S.com.fans : c.capacity;
    return fans * 0.004 * (1 + 0.1 * Math.min(10, titles(S))) * (5 + 10 * L.wealth) * (S.gender === 'F' ? 0.5 : 1);
  }
  /** La tele reparte una parte fija y otra según el puesto (de media, lo mismo): arriba cobras más. */
  function tvShare(S) {
    const n = S.leagues[S.clubs[S.user].league].clubs.length;
    let r = rankShare(S);
    try { const T = TL.Season.table(S); if (T.some(x => x.pj > 0)) r = T.findIndex(x => x.id === S.user) / Math.max(1, n - 1); } catch (e) { /* sin tabla todavía */ }
    return 0.75 + 0.5 * (1 - r);
  }
  /** Lo que se espera ingresar cada semana con el estadio: socios, partidos en casa y visitas. */
  function stadiumWeekly(S) {
    const d = matchday(S, null, 1);
    return { socios: sociosNow(S) * carnet(S) / nWeeks(S), tickets: d.tickets * homeShare(S), vip: d.vip * homeShare(S), bar: d.bar * homeShare(S), museo: tourWeekly(S) };
  }
  /** Campaña de abonados: renuevan unos, se dan de alta otros y pagan el carné (frac: parte de temporada que queda). */
  function sociosCampaign(S, frac) {
    const com = S.com, c = S.clubs[S.user], prev = com.socios;
    const target = sociosTarget(S);
    com.socios = prev == null ? target : Math.round((prev * 0.35 + target * 0.65) / 10) * 10;
    const price = carnet(S), income = Math.round(com.socios * price * (frac == null ? 1 : frac));
    c.cash += income; S.fin.socios = (S.fin.socios || 0) + income;
    com.sociosPaid = S.season; com.carnetPaid = price;
    return { socios: com.socios, prev, income, price };
  }
  /** Taquilla de un partido de copa o de Europa en casa (los socios entran; el resto paga más cuanto más grande el torneo). */
  function cupGate(S, cup, oppId) {
    if (!S.com || S.user == null) return 0;
    const C = TL.Cups && TL.Cups.COMPS && TL.Cups.COMPS[cup.id], k = C ? [1.6, 1.6, 1.3, 1.15][C.tier] || 1.2 : 0.85;
    const d = matchday(S, S.clubs[oppId], k), c = S.clubs[S.user];
    const t = Math.round(d.tickets), v = Math.round(d.vip), b = Math.round(d.bar);
    c.cash += t + v + b;
    S.fin.tickets = (S.fin.tickets || 0) + t; S.fin.vip = (S.fin.vip || 0) + v; S.fin.bar = (S.fin.bar || 0) + b;
    S.lastAttendance = Math.round(d.att);
    return t + v + b;
  }
  /** Mejorar la zona VIP: más palcos (y más ingresos cada partido en casa). */
  function vipQuote(S) {
    const lv = (S.com && S.com.vip) || 0;
    if (lv >= VIP_LV.length - 1) return null;
    const seats = Math.round(S.clubs[S.user].capacity * 0.012 * (VIP_LV[lv + 1] - VIP_LV[lv]));
    return { lv: lv + 1, seats, cost: F.roundMoney(seats * avgPrice(S) * 7 * 0.7 * homeGames(S) * 1.6), weeks: 6 };
  }
  function upgradeVip(S) {
    const q = vipQuote(S), c = S.clubs[S.user];
    if (!q) return { ok: false, msg: 'La zona VIP ya está al máximo.' };
    if (S.com.vipWork) return { ok: false, msg: 'Las obras de los palcos ya están en marcha.' };
    if (c.cash < q.cost) return { ok: false, msg: `Necesitas ${U.money(q.cost)}.` };
    c.cash -= q.cost; S.fin.other = (S.fin.other || 0) + q.cost;
    S.com.vipWork = { lv: q.lv, weeksLeft: q.weeks };
    return { ok: true, msg: `Obras de los palcos en marcha: ${q.weeks} semanas.` };
  }
  /** Carné de socio: el precio se aplica en la próxima campaña de abonados. */
  function setCarne(S, mult) { S.com.carne = U.clamp(Math.round(mult * 20) / 20, 0.6, 1.6); return S.com.carne; }

  // ------------------------------------------------------------ Estado
  /** Ingreso comercial de referencia: depende de la talla del club (estable), no de la media del momento.
   *  El factor k reparte los ingresos para que un club que no ficha cuadre sus cuentas con un pequeño margen: los
   *  clubes pequeños con un estadio grande viven más de la taquilla; los grandes, de la tele y los patrocinios. */
  function rawBase(S) {
    const c = S.clubs[S.user];
    return c.revScale * W.revenueCurve(c.stature != null ? c.stature : c.rep);
  }
  function econK(S) {
    const c = S.clubs[S.user], com = S.com;
    if (com && com.k != null && com.kClub === c.id && com.kv === 2) return com.k;
    const Wb = W.wageBill(S, S.user), raw = rawBase(S), st = stadiumWeekly(S);
    const day = st.socios + st.tickets + st.vip + st.bar + st.museo;
    const k = raw > 0 ? U.clamp((1.09 * Wb - day - prizeWeekly(S)) / (0.92 * raw), 0.35, 1.3) : 1;
    if (com) { com.k = Math.round(k * 1000) / 1000; com.kClub = c.id; com.kv = 2; }
    return k;
  }
  function base(S) { return rawBase(S) * econK(S); }
  /** Las camisetas se venden más (o menos) según el tirón del equipo (js/sponsors.js). */
  const shopHype = S => (TL.Sponsors && TL.Sponsors.shopK ? TL.Sponsors.shopK(S) : 1);

  function init(S) {
    if (S.com) {
      if (TL.Sponsors) TL.Sponsors.migrate(S);
      // Partidas de antes de los socios: campaña de abonados con lo que queda de temporada
      if (S.com.sociosPaid == null && S.fixtures) {
        const left = Math.max(0, nWeeks(S) - S.week) / nWeeks(S), r = sociosCampaign(S, left);
        TL.Game.mail(S, 'Campaña de abonados', `El club tiene ${U.num(r.socios)} socios. ${left < 1 ? 'Por lo que queda de temporada, el carné' : `El carné, a ${U.money(r.price)},`} deja ${U.money(r.income)}. Puedes cambiar su precio en Club → Comercial (se aplica la próxima temporada).`, 'club');
      }
      return S.com;
    }
    const c = S.clubs[S.user];
    const C = base(S);
    const fans = Math.round(c.capacity * (1.1 + Math.max(0, c.rep - 60) / 18) * U.rand(0.9, 1.1) / 10) * 10;
    S.com = {
      fans, fans0: fans, merchPerFan: (C * 0.2) / fans, ticketMult: 1, k: econK(S), kClub: c.id,
      sponsors: [], offers: {}, campaigns: [], tour: -1, loans: [], expansion: null, closure: 0, loanId: 1
    };
    // Los cuatro espacios empiezan libres: en la pretemporada firmas camiseta y proveedor (js/setup.js)
    S.com.spv = 2;
    for (const sl of Object.keys(SLOTS)) S.com.offers[sl] = offersFor(S, sl);
    S.com.carne = 1; S.com.vip = 0;
    if (S.fixtures) sociosCampaign(S, Math.max(0, nWeeks(S) - (S.week || 0)) / nWeeks(S));
    return S.com;
  }

  function country(S) { return S.leagues[S.clubs[S.user].league].country; }

  function makeOffer(S, slot, style, until) {
    const C = base(S);
    const b = TL.Manager.B(S);
    const def = SLOTS[slot];
    let sectors = def.sectors.slice();
    if (style === 'risky') sectors = slot === 'kit' ? ['kitRisky'] : (BETTING_BANNED.includes(country(S)) ? ['crypto', 'fashion'] : ['crypto', 'betting', 'fashion']);
    const veto = S.com ? S.com.sponsors.filter(x => x.dem === 'excl').map(x => x.sector) : [];
    if (veto.length && sectors.some(x => !veto.includes(x))) sectors = sectors.filter(x => !veto.includes(x));
    // No repetir marcas ya firmadas u ofrecidas
    const used = new Set((S.com ? S.com.sponsors.map(x => x.brand).concat(Object.values(S.com.offers).flat().map(x => x.brand)) : [])
      .concat(makeOffer._batch || []));
    const pool = [];
    for (const sec of sectors) for (const b of BRANDS[sec]) if (!used.has(b)) pool.push([sec, b]);
    const [sector, brand] = pool.length ? U.pick(pool) : [sectors[0], U.pick(BRANDS[sectors[0]])];
    if (makeOffer._batch) makeOffer._batch.push(brand);
    const hk = TL.Sponsors && TL.Sponsors.hypeK ? TL.Sponsors.hypeK(S) : 1;   // cómo vas frente a lo esperado
    const k = C * def.share * b.sponsor * hk;
    const o = { slot, brand, sector, style, until: until || S.season + U.int(1, 3), weekly: 0, winBonus: 0, risk: 0, hk };
    if (style === 'safe') { o.weekly = F.roundMoney(k * U.rand(0.92, 1.05)); o.until = until || S.season + 3; }
    else if (style === 'perf') { o.weekly = F.roundMoney(k * 0.7); o.winBonus = F.roundMoney(k * U.rand(0.7, 0.85)); o.until = until || S.season + 2; }
    else { o.weekly = F.roundMoney(k * U.rand(1.3, 1.5)); o.risk = sector === 'betting' ? 0.06 : 0.15; o.until = until || S.season + 2; }
    if (TL.Sponsors && !until) TL.Sponsors.decorate(S, o);   // condición, carácter, techo y paciencia (js/sponsors.js)
    return o;
  }
  /** Una marca nueva interesada (fuera de la tanda de ofertas). */
  function makeOne(S, slot, style) { return makeOffer(S, slot, style); }

  function offersFor(S, slot) {
    makeOffer._batch = [];
    // «Imagen pública»: una marca más en la mesa. «Sin complejos»: una menos
    const kinds = ['safe', 'perf', 'risky'];
    if (TL.Manager.lvl(S, 'neg2')) kinds.splice(1, 0, U.pick(['safe', 'perf']));
    if (TL.Manager.lvl(S, 'se_sincomplejos')) kinds.shift();
    const out = kinds.map(st => makeOffer(S, slot, st));
    makeOffer._batch = null;
    return out;
  }

  function sponsor(S, slot) { return S.com.sponsors.find(s => s.slot === slot) || null; }

  function signSponsor(S, slot, idx) {
    const o = (S.com.offers[slot] || [])[idx];
    if (!o) return { ok: false, msg: 'Oferta no disponible' };
    if (sponsor(S, slot)) return { ok: false, msg: 'Ese espacio ya tiene patrocinador' };
    S.com.sponsors.push(o);
    delete S.com.offers[slot];
    (S.prensaFeed || (S.prensaFeed = [])).push({ kind: 'sponsor', week: S.week, season: S.season, brand: o.brand, risky: o.style === 'risky', sector: o.sector, slot }); if (S.prensaFeed.length > 8) S.prensaFeed.shift();   // para la rueda de prensa
    if (o.style === 'risky') S.com.fans = Math.round(S.com.fans * (o.sector === 'betting' ? 0.985 : 0.99));
    if (o.style === 'risky' && TL.Persona) TL.Persona.signal(S, 'sponsor_riesgo');
    if (slot === 'stadium') {
      const c = S.clubs[S.user];
      S.com.oldStadium = c.stadium;
      c.stadium = `${o.brand} ${U.pick(['Arena', 'Stadium', 'Park'])}`;
    }
    TL.News.add(S, 'club', `${S.clubs[S.user].name} firma con ${o.brand}`,
      `${SLOTS[slot].name}: ${U.money(o.weekly)}/sem${o.winBonus ? ` + ${U.money(o.winBonus)} por victoria` : ''} hasta ${o.until}.`, S.user);
    return { ok: true, msg: `Contrato firmado con ${o.brand}` };
  }

  function endSponsor(S, s, reason) {
    S.com.sponsors = S.com.sponsors.filter(x => x !== s);
    if (s.slot === 'stadium' && S.com.oldStadium) { S.clubs[S.user].stadium = S.com.oldStadium; S.com.oldStadium = null; }
    S.com.offers[s.slot] = offersFor(S, s.slot);
    if (reason) TL.Game.mail(S, `Fin del patrocinio de ${s.brand}`, reason + ' Tienes nuevas ofertas en Club → Comercial.', 'market');
  }

  // ------------------------------------------------------------ Marketing
  function campaignCost(S, c) { return F.roundMoney(base(S) * c.cost); }
  const freeCamp = S => !!(TL.Oficio && TL.Oficio.left(S, 'rrpp'));   // «Relaciones públicas»: la primera de cada temporada
  /** Lo que se vende cada semana en camisetas y tienda, sin campañas. */
  const shopWeek = S => S.com.fans * S.com.merchPerFan * shopHype(S);
  /** Socios que se apuntan a mitad de temporada y lo que pagan. */
  function lateMembers(S) {
    const n = Math.max(0, Math.min(Math.round(S.clubs[S.user].capacity * 0.8) - sociosNow(S), Math.round(sociosTarget(S) * 0.08 / 10) * 10));
    return { n, eur: Math.round(n * carnet(S) * Math.max(0, nWeeks(S) - S.week) / nWeeks(S)) };
  }
  /** Gente y dinero de más en las taquillas de un partido en casa por una campaña (d: matchday). */
  function gateExtra(S, d, k) {
    const room = Math.max(0, S.clubs[S.user].capacity - d.socios), fill = room ? d.loose / room : 1;
    const ppl = room * Math.min(k, Math.max(0, 1 - fill + k));
    return { ppl, eur: ppl * (d.price + avgPrice(S) * 0.15) };
  }
  /** Lo que daría una campaña en tu club, en gente y en euros: { eur, fans, socios, gate, weeks }. */
  function campaignEst(S, def) {
    init(S);
    if (def.preseason) return { eur: tourIncome(S), fans: Math.round(S.com.fans * 0.02), weeks: 0 };
    const w = def.weeks === 99 ? Math.max(0, nWeeks(S) - S.week) : def.weeks, f = def.fx, o = { eur: 0, fans: 0, weeks: w };
    if (f.fans) o.fans = Math.round(S.com.fans * (Math.pow(1 + f.fans, w) - 1));
    if (f.merch) o.eur += shopWeek(S) * f.merch * w;
    if (f.att) { const L = lateMembers(S), g = gateExtra(S, matchday(S, null, 1), f.att); o.socios = L.n; o.gate = Math.round(g.ppl); o.eur += L.eur + g.eur * w / 2; }
    o.eur = o.eur < 500 ? 0 : F.roundMoney(o.eur);
    return o;
  }
  /** Lo que valen mil aficionados más: socios nuevos (si queda sitio) y euros al año. */
  function fansWorth(S) {
    const com = init(S), n = nWeeks(S), room = sociosTarget(S) < S.clubs[S.user].capacity * 0.8 - 10;
    const soc = room ? Math.round(330 / 10) * 10 : 0;
    return { socios: soc, eur: F.roundMoney(1000 * (com.merchPerFan * n + tourWeekly(S) / com.fans * n) + soc * carnet(S)) };
  }
  const tourIncome = S => F.roundMoney(base(S) * 2.2 * TL.Manager.B(S).marketing * (0.8 + Math.max(0, S.clubs[S.user].rep - 65) / 25));

  function launch(S, id) {
    const def = CAMPAIGNS.find(c => c.id === id);
    if (!def) return { ok: false, msg: 'Campaña desconocida' };
    const club = S.clubs[S.user];
    if (def.preseason) {
      if (S.week > 0) return { ok: false, msg: 'La gira solo se puede hacer en pretemporada.' };
      if (S.com.tour === S.season) return { ok: false, msg: 'Ya has hecho la gira este verano.' };
      const income = tourIncome(S);
      club.cash += income;
      S.fin.tour = (S.fin.tour || 0) + income;
      S.com.fans = Math.round(S.com.fans * 1.02);
      S.com.tour = S.season;
      for (const p of W.squad(S, S.user)) {
        p.fit = Math.max(60, p.fit - 12);
        if (Math.random() < 0.03) p.inj = Math.max(p.inj, U.int(1, 3));
      }
      TL.News.add(S, 'club', `${club.name} completa su gira de pretemporada`, `El club ingresa ${U.money(income)} y gana seguidores, aunque la plantilla llega cansada al inicio de liga.`, S.user);
      return { ok: true, msg: `Gira completada: +${U.money(income)}` };
    }
    if (S.com.campaigns.some(c => c.id === id)) return { ok: false, msg: 'Esa campaña ya está en marcha.' };
    if (def.once && (S.com.camp1 || {})[id] === S.season) return { ok: false, msg: 'Esa solo se hace una vez por temporada.' };
    const free = freeCamp(S), full = campaignCost(S, def), cost = free ? 0 : full;
    if (club.cash < cost) return { ok: false, msg: 'No tienes saldo suficiente.' };
    if (free) TL.Oficio.use(S, 'rrpp', full, `«${def.name}» te salió gratis: ${U.money(full)} que no pagaste.`);
    if (def.once) (S.com.camp1 || (S.com.camp1 = {}))[id] = S.season;
    club.cash -= cost;
    S.fin.marketing = (S.fin.marketing || 0) + cost;
    S.com.campaigns.push({ id, weeksLeft: def.weeks === 99 ? S.fixtures.length - S.week : def.weeks, cost, eur: 0, fans: 0, ppl: 0 });
    (S.prensaFeed || (S.prensaFeed = [])).push({ kind: 'campaign', week: S.week, season: S.season, id, name: def.name }); if (S.prensaFeed.length > 8) S.prensaFeed.shift();   // para la rueda de prensa
    if (id === 'community') S.board.conf = U.clamp(S.board.conf + 4, 0, 100);
    if (id === 'season') {   // socios nuevos a mitad de temporada: pagan la parte que queda
      const L = lateMembers(S), nuevos = L.n, pay = L.eur, K = S.com.campaigns[S.com.campaigns.length - 1];
      S.com.socios = sociosNow(S) + nuevos; club.cash += pay; S.fin.socios = (S.fin.socios || 0) + pay;
      K.eur += pay; K.soc = nuevos;
      return { ok: true, msg: nuevos ? `${U.num(nuevos)} socios nuevos: ${U.money(pay)} ahora mismo.` : 'Campaña en marcha: no caben más socios, pero vendrá más gente a las taquillas.' };
    }
    if (id === 'stars') {
      W.squad(S, S.user).sort((a, b) => b.ovr - a.ovr).slice(0, 4).forEach(p => { p.mor = U.clamp((p.mor || 70) - 4, 0, 100); });
    }
    if (TL.Persona) TL.Persona.signal(S, 'campana');
    return { ok: true, msg: cost ? `Campaña en marcha: ${U.money(cost)}` : 'Campaña en marcha. Esta te sale gratis' };
  }

  /** Cada semana, lo que ha dejado cada campaña; al acabar, las cuentas claras. */
  function tallyCampaigns(S, shop, d) {
    const com = S.com;
    for (const k of com.campaigns) {
      const def = CAMPAIGNS.find(x => x.id === k.id);
      if (!def || k.cost == null) continue;   // las de partidas antiguas acaban como siempre
      if (def.fx.merch) k.eur += shop * def.fx.merch;
      if (def.fx.fans) k.fans += com.fans * def.fx.fans;
      if (def.fx.att && d) { const g = gateExtra(S, d, def.fx.att); k.eur += g.eur; k.ppl += g.ppl; }
      if (k.weeksLeft > 1) continue;
      const got = [], eur = Math.round(k.eur), fans = Math.round(k.fans);
      if (eur >= 500) got.push(`${U.money(eur)} de más`);
      if (k.soc) got.push(`${U.num(k.soc)} socios nuevos`);
      if (fans) got.push(`${U.num(fans)} aficionados nuevos`);
      const end = !k.cost ? 'Y no te costó nada.' : eur >= k.cost ? `Costó ${U.money(k.cost)}: has ganado ${U.money(eur - k.cost)}.` : fans ? `Costó ${U.money(k.cost)}. No se ha pagado sola, pero esa gente se queda.` : `Costó ${U.money(k.cost)}: has perdido ${U.money(k.cost - eur)}.`;
      TL.Game.mail(S, `Acaba la campaña: ${def.name}`, `${got.length ? 'Ha dejado ' + (got.length > 1 ? got.slice(0, -1).join(', ') + ' y ' + got[got.length - 1] : got[0]) + '.' : 'No ha dejado gran cosa.'} ${end}`, eur >= k.cost || fans ? 'good' : 'club');
    }
  }

  function fx(S, key) {
    const mk = TL.Manager.B(S).marketing;
    let v = 0;
    for (const c of S.com.campaigns) {
      const def = CAMPAIGNS.find(d => d.id === c.id);
      if (def && def.fx[key]) v += def.fx[key] * mk;
    }
    return v;
  }

  // ------------------------------------------------------------ Préstamos
  function maxDebt(S) { return F.roundMoney(base(S) * 30); }
  function debt(S) { return U.sum(S.com.loans, l => l.balance); }

  function loanRate(S, extra) {
    if (TL.Manager.lvl(S, 'neg3') >= 2) return 0;   // «Mano con la directiva» 2: el club avala
    const ratio = (debt(S) + (extra || 0)) / Math.max(1, maxDebt(S));
    const c = S.clubs[S.user];
    const r = 0.045 + 0.08 * ratio + (c.cash < 0 ? 0.03 : 0) + TL.Manager.B(S).loanRate;
    return Math.round(Math.max(0.02, r) * 1000) / 1000;
  }

  /** Condiciones de un préstamo: importe y duración en temporadas. */
  function loanQuote(S, amount, seasons) {
    const rate = loanRate(S, amount);
    const weeks = Math.max(1, Math.round(seasons * (S.fixtures ? S.fixtures.length : 38)));
    const total = amount * (1 + rate * seasons);
    return { amount, seasons, rate, weeks, weekly: Math.ceil(total / weeks), total: Math.round(total) };
  }

  function takeLoan(S, amount, seasons) {
    if (amount <= 0) return { ok: false, msg: 'Importe no válido' };
    if (debt(S) + amount > maxDebt(S)) return { ok: false, msg: `El banco no presta más de ${U.money(maxDebt(S) - debt(S))}.` };
    const q = loanQuote(S, amount, seasons);
    S.com.loans.push({ id: S.com.loanId++, principal: amount, balance: q.total, weekly: q.weekly, weeksLeft: q.weeks, rate: q.rate, season: S.season });
    if (!q.rate && TL.Oficio) { const r = 0.045 + 0.08 * debt(S) / Math.max(1, maxDebt(S)), sv = amount * r * seasons; TL.Oficio.note(S, 'neg3', sv, `Un préstamo de ${U.money(amount)} sin intereses.`); }
    S.clubs[S.user].cash += amount;
    if (debt(S) > maxDebt(S) * 0.6) S.board.conf = U.clamp(S.board.conf - 3, 0, 100);
    TL.Game.mail(S, 'Préstamo concedido', `Recibes ${U.money(amount)} ${q.rate ? `y devuelves ${U.money(q.total)}` : 'y devuelves lo mismo, sin intereses'}: ${U.money(q.weekly)} cada semana durante ${q.weeks} semanas.`, 'club');
    return { ok: true, msg: `Préstamo de ${U.money(amount)} concedido` };
  }

  function repayLoan(S, id) {
    const l = S.com.loans.find(x => x.id === id);
    if (!l) return { ok: false, msg: 'Préstamo no encontrado' };
    const due = Math.round(l.balance * 0.97); // descuento por amortización anticipada de intereses
    const c = S.clubs[S.user];
    if (c.cash < due) return { ok: false, msg: `Necesitas ${U.money(due)} para cancelarlo.` };
    c.cash -= due;
    S.fin.loans = (S.fin.loans || 0) + due;
    S.com.loans = S.com.loans.filter(x => x !== l);
    return { ok: true, msg: `Préstamo cancelado (${U.money(due)})` };
  }

  // ------------------------------------------------------------ Estadio
  function seatCost(S) {
    const w = S.leagues[S.clubs[S.user].league].wealth;
    return S.gender === 'F' ? 300 : Math.round(1300 * Math.sqrt(w));
  }
  function expansionOptions(S) {
    const c = S.clubs[S.user];
    return [[0.05, 10], [0.1, 16], [0.2, 26]].map(([pct, weeks]) => {
      const seats = Math.max(200, Math.round(c.capacity * pct / 100) * 100);
      return { seats, weeks, cost: F.roundMoney(seats * seatCost(S)) };
    }).filter((o, i, a) => c.capacity + o.seats <= 110000 && a.findIndex(x => x.seats === o.seats) === i);
  }
  /** Lo que dejan al año los partidos en casa y los carnés con este aforo y estos palcos. */
  function stadiumYear(S, seats, vip) {
    const c = S.clubs[S.user], com = init(S), cap = c.capacity, v = com.vip, so = com.socios;
    c.capacity = cap + (seats || 0); if (vip != null) com.vip = vip;
    com.socios = sociosTarget(S);
    const d = matchday(S, null, 1), r = { eur: homeGames(S) * (d.tickets + d.vip + d.bar) + com.socios * carnet(S), ppl: d.att };
    c.capacity = cap; com.vip = v; com.socios = so;
    return r;
  }
  /** ¿Sale a cuenta? Gente y euros de más por temporada, y en cuántas se paga. */
  function worksGain(S, seats, vip, cost) {
    const a = stadiumYear(S), b = stadiumYear(S, seats, vip), eur = F.roundMoney(Math.max(0, b.eur - a.eur)), yrs = eur > 0 ? cost / eur : 99;
    return { ppl: Math.round(b.ppl - a.ppl), eur, yrs, txt: yrs <= 1 ? 'Se paga en una temporada.' : yrs <= 12 ? `Se paga en ${Math.ceil(yrs)} temporadas.` : 'Tardará muchísimo en pagarse: te falta afición para llenarlo.' };
  }
  function expand(S, idx) {
    if (S.com.expansion) return { ok: false, msg: 'Ya hay una ampliación en obras.' };
    const o = expansionOptions(S)[idx];
    if (!o) return { ok: false, msg: 'Opción no disponible' };
    const c = S.clubs[S.user];
    if (c.cash < o.cost) return { ok: false, msg: 'No tienes saldo suficiente (puedes pedir un préstamo).' };
    c.cash -= o.cost;
    S.fin.other = (S.fin.other || 0) + o.cost;
    S.com.expansion = { seats: o.seats, weeksLeft: o.weeks };
    TL.News.add(S, 'club', `${c.name} amplía su estadio`, `Obras para ${U.num(o.seats)} nuevas localidades (${U.money(o.cost)}). Estarán listas en ${o.weeks} semanas.`, S.user);
    return { ok: true, msg: 'Obras iniciadas' };
  }

  // ------------------------------------------------------------ Presupuestos
  // Modelo: el saldo es el dinero del club. La directiva fija un presupuesto salarial
  // según los ingresos recurrentes y los ahorros; el mánager puede ampliarlo
  // reservando parte del dinero de fichajes ("ampliación salarial").
  function weeksLeft(S) { const n = S.fixtures ? S.fixtures.length : 38; return Math.max(1, n - S.week); }

  function boardWageBudget(S) {
    const c = S.clubs[S.user];
    const n = S.fixtures ? S.fixtures.length : 38;
    const e = estimate(S);
    const recurring = incomeOf(e) - e.loans - e.staff - e.obras;
    const savings = Math.max(0, c.cash) / (n * 4);   // gastar ahorros: repartidos en cuatro temporadas
    return Math.round(Math.max(0, recurring * TL.Manager.B(S).wageBudget + savings) / 1000) * 1000;
  }
  function wageBudget(S) { return boardWageBudget(S) + (S.wageShift || 0); }
  /** Dinero para traspasos: lo que puedes gastar sin acabar la temporada en rojo (el saldo, menos lo reservado para la
   *  ampliación salarial y menos lo que la temporada aún se va a comer si las semanas salen negativas). */
  function transferBudget(S) {
    const c = S.clubs[S.user], short = S.com && S.fixtures ? Math.max(0, c.cash - seasonEnd(S)) : 0;
    return Math.round(c.cash - (S.wageShift || 0) * weeksLeft(S) - short);
  }
  function refreshBudget(S) { const c = S.clubs[S.user]; c.wageBudget = wageBudget(S); return c.wageBudget; }

  /** Ampliación salarial semanal a costa del presupuesto de fichajes. */
  function setWageShift(S, weekly) {
    weekly = Math.max(0, Math.round((weekly || 0) / 1000) * 1000);
    if (weekly) {
      const need = weekly * weeksLeft(S);
      if (need > S.clubs[S.user].cash) return { ok: false, msg: `Necesitas ${U.money(need)} libres para cubrirla hasta final de temporada.` };
    }
    S.wageShift = weekly;
    refreshBudget(S);
    return { ok: true, msg: weekly ? `Presupuesto salarial ampliado ${U.money(weekly)}/sem (reservas ${U.money(weekly * weeksLeft(S))} del dinero de fichajes)` : 'Ampliación salarial retirada' };
  }

  // ------------------------------------------------------------ Semana
  /** Ingresos y gastos semanales del club del usuario. */
  function weekly(S, round, result) {
    const com = init(S);
    const c = S.clubs[S.user];
    const C = base(S);
    const L = S.leagues[c.league];
    const wages = W.wageBill(S, S.user);
    const tv = C * 0.45 * tvShare(S);
    let spons = 0;
    for (const s of com.sponsors) spons += s.weekly + (result === 'V' ? s.winBonus : 0);
    const top = W.squad(S, S.user).reduce((m, p) => Math.max(m, p.ovr), 0);
    const merch = com.fans * com.merchPerFan * (1 + Math.max(0, top - c.rep) / 40) * (1 + fx(S, 'merch')) * shopHype(S);
    let tickets = 0, vip = 0, bar = 0, home = null;
    const m = round.find(m => m[0] === S.user);
    if (m) {
      // Contra un rival grande la entrada es más cara pero viene más gente; tu ajuste de precio sí espanta
      const opp = S.clubs[m[1]], d = home = matchday(S, opp, 1);
      let r = 1 + U.rand(-0.06, 0.06);
      if (com.closure > 0) { r *= 0.5; com.closure--; }
      tickets = Math.round(d.tickets * r); vip = Math.round(d.vip * r); bar = Math.round(d.bar * r);
      S.lastAttendance = Math.round(d.att * r); S.lastPrice = Math.round(d.price);
    }
    const museo = Math.round(tourWeekly(S) * (1 + U.rand(-0.1, 0.1)));
    const shops = TL.Tiendas ? TL.Tiendas.weekly(S) : 0;   // lo que dejan las tiendas por el mundo, ya con alquileres
    let loans = 0;
    for (const l of com.loans) {
      const pay = Math.min(l.weekly, l.balance);
      l.balance -= pay; l.weeksLeft--; loans += pay;
    }
    com.loans = com.loans.filter(l => l.balance > 0 && l.weeksLeft > 0);
    const staff = TL.Staff ? TL.Staff.weeklyCost(S) : 0;
    const obras = TL.Eco ? TL.Eco.upkeep(S) : 0;   // tener lo que has construido también cuesta (js/eco.js)
    c.cash += tv + spons + merch + tickets + vip + bar + museo + shops - wages - loans - staff - obras;
    if (obras) S.fin.ciudad = (S.fin.ciudad || 0) + obras;
    S.fin.staff = (S.fin.staff || 0) + staff;
    Object.assign(S.fin, {
      tv: (S.fin.tv || 0) + tv, sponsors: (S.fin.sponsors || 0) + spons, merch: (S.fin.merch || 0) + merch,
      tickets: (S.fin.tickets || 0) + tickets, wages: (S.fin.wages || 0) + wages, loans: (S.fin.loans || 0) + loans,
      vip: (S.fin.vip || 0) + vip, bar: (S.fin.bar || 0) + bar, museo: (S.fin.museo || 0) + museo, tiendas: (S.fin.tiendas || 0) + shops
    });
    // Afición
    let g = result === 'V' ? 0.0035 : result === 'E' ? 0.0005 : result === 'D' ? -0.0025 : 0;
    g += fx(S, 'fans');
    if (com.ticketMult > 1.3) g -= 0.001;
    com.fans = Math.max(Math.round(c.capacity * 0.5), Math.round(com.fans * (1 + g)));
    // Campañas y obras
    tallyCampaigns(S, com.fans * com.merchPerFan * (1 + Math.max(0, top - c.rep) / 40) * shopHype(S), home);
    for (const k of com.campaigns) k.weeksLeft--;
    com.campaigns = com.campaigns.filter(k => k.weeksLeft > 0);
    if (com.vipWork && --com.vipWork.weeksLeft <= 0) {
      com.vip = com.vipWork.lv; com.vipWork = null;
      TL.Game.mail(S, 'Palcos nuevos', `La zona VIP ya tiene ${U.num(vipSeats(S))} plazas. Más ingresos cada partido en casa.`, 'club');
    }
    if (com.expansion && --com.expansion.weeksLeft <= 0) {
      c.capacity += com.expansion.seats;
      TL.Game.mail(S, 'Ampliación terminada', `El estadio ya tiene ${U.num(c.capacity)} localidades.`, 'club');
      com.expansion = null;
    }
    // Patrocinadores de riesgo que quiebran
    for (const s of com.sponsors.slice()) {
      if (s.risk && Math.random() < s.risk / (S.fixtures.length || 38)) {
        TL.News.add(S, 'club', `${s.brand} deja de pagar a ${c.name}`, `La empresa (${SECTOR_NAME[s.sector].toLowerCase()}) entra en concurso de acreedores y rompe el contrato de patrocinio.`, S.user, null, 'neg');
        endSponsor(S, s, `${s.brand} ha quebrado y deja de pagar.`);
      }
    }
    // Deuda: la directiva se impacienta si el saldo es negativo (js/presion.js: números rojos y sanción)
    // Si la ampliación salarial ya no se puede cubrir, se reduce
    if (S.wageShift && S.wageShift * weeksLeft(S) > Math.max(0, c.cash)) S.wageShift = F.roundMoney(Math.max(0, c.cash) / weeksLeft(S));
    if (TL.Sponsors) TL.Sponsors.weekly(S, result, round);
    refreshBudget(S);
    return { tv, spons, merch, tickets, vip, bar, museo, shops, wages, loans };
  }

  /** Cambios de temporada: caducan patrocinios y se generan ofertas. */
  function newSeason(S) {
    const com = init(S);
    const ren = TL.Sponsors ? TL.Sponsors.seasonEnd(S) : [];
    for (const s of com.sponsors.slice()) {
      if (s.until <= S.season) endSponsor(S, s, TL.Sponsors ? '' : `El contrato con ${s.brand} ha terminado.`);   // js/sponsors.js ya avisa (renueva o no)
    }
    // Ofertas nuevas cada temporada (las viejas tendrían fechas pasadas); las marcas contentas, primero, para renovar
    for (const sl of Object.keys(SLOTS)) if (!sponsor(S, sl)) { delete com.offers[sl]; com.offers[sl] = offersFor(S, sl); }
    if (TL.Sponsors) TL.Sponsors.addRenewals(S, ren);
    if (S.wageShift && S.wageShift * weeksLeft(S) > Math.max(0, S.clubs[S.user].cash)) S.wageShift = F.roundMoney(Math.max(0, S.clubs[S.user].cash) / weeksLeft(S));
    refreshBudget(S);
    com.campaigns = com.campaigns.filter(k => CAMPAIGNS.find(d => d.id === k.id).weeks !== 99);
    com.fans0 = Math.max(com.fans0, Math.round(com.fans * 0.9));
    // Campaña de abonados del verano: el dinero de los carnés entra de golpe
    const r = sociosCampaign(S, 1), d = r.prev == null ? 0 : r.socios - r.prev;
    TL.Game.mail(S, 'Campaña de abonados', `${U.num(r.socios)} socios esta temporada (${d >= 0 ? '+' : ''}${U.num(d)}). Carné a ${U.money(r.price)}: entran ${U.money(r.income)}.`, d >= 0 ? 'good' : 'club');
    refreshBudget(S);
  }

  /** Ingresos semanales estimados (para la UI). */
  function estimate(S) {
    const com = init(S);
    const c = S.clubs[S.user];
    const C = base(S);
    const spons = U.sum(com.sponsors, s => s.weekly);
    const merch = com.fans * com.merchPerFan * (1 + fx(S, 'merch')) * shopHype(S);
    const st = stadiumWeekly(S), shops = TL.Tiendas ? TL.Tiendas.expected(S) : 0;
    return { tv: C * 0.45 * tvShare(S), spons, merch, tickets: st.tickets, socios: st.socios, vip: st.vip, bar: st.bar, museo: st.museo, shops,
      prize: prizeWeekly(S), loans: U.sum(com.loans, l => l.weekly), wages: W.wageBill(S, S.user), staff: TL.Staff ? TL.Staff.weeklyCost(S) : 0, obras: TL.Eco ? TL.Eco.upkeep(S) : 0 };
  }
  const incomeOf = e => e.tv + e.spons + e.merch + e.tickets + e.socios + e.vip + e.bar + e.museo + e.shops + e.prize;
  /** Lo que ganas o pierdes por semana con lo que hay ahora (ingresos medios menos sueldos, cuerpo técnico y préstamos). */
  function projection(S) { const e = estimate(S); return Math.round(incomeOf(e) - e.wages - e.staff - e.loans - e.obras); }

  // ------------------------------------------------------------ El dinero, contado claro
  // Los carnés se cobran de golpe en verano y los premios al acabar la liga. Por eso, durante la temporada, casi todas
  // las semanas la caja baja aunque las cuentas cuadren. Aquí se separa lo que entra y sale cada semana de lo que llega
  // de golpe, y se dice con qué caja acabarás la temporada al ritmo de ahora.
  /** Lo que entra y sale de verdad cada semana (de media): sin los carnés del verano ni los premios del final. */
  function weeklyFlow(S) {
    const e = estimate(S);
    return Math.round(e.tv + e.spons + e.merch + e.tickets + e.vip + e.bar + e.museo + e.shops - e.wages - e.staff - e.loans - e.obras);
  }
  /** El premio de liga que te toca al acabar, según el puesto de ahora (o el esperado, si aún no se ha jugado). */
  function prizeNow(S) {
    const n = S.leagues[S.clubs[S.user].league].clubs.length;
    let i = Math.round(rankShare(S) * (n - 1));
    try { const T = TL.Season.table(S); if (T.some(x => x.pj > 0)) i = T.findIndex(x => x.id === S.user); } catch (e) { /* sin tabla */ }
    return Math.round(W.wageBill(S, S.user) * 52 * 0.15 * (1 - (i / Math.max(1, n - 1)) * 0.7));
  }
  const weeksToGo = S => (S.over || !S.fixtures ? 0 : Math.max(0, S.fixtures.length - S.week));
  /** Con qué caja acabarías la temporada al ritmo de ahora. extra: sueldo semanal de más; pay: un pago ahora (traspaso). */
  function seasonEnd(S, extra, pay) {
    const c = S.clubs[S.user];
    return Math.round(c.cash - (pay || 0) + (weeklyFlow(S) - (extra || 0)) * weeksToGo(S) + (S.over ? 0 : prizeNow(S)));
  }
  /** Patrocinios sin firmar: lo que dejaría cada semana la mejor oferta de cada hueco libre. */
  function missedSponsors(S) {
    const com = init(S), out = [];
    for (const sl of Object.keys(SLOTS)) {
      if (sponsor(S, sl)) continue;
      const best = (com.offers[sl] || []).reduce((m, o) => (o && o.weekly > (m ? m.weekly : 0) ? o : m), null);
      if (best) out.push({ slot: sl, name: SLOTS[sl].name, weekly: best.weekly });
    }
    return out;
  }
  /** Cómo va el dinero, en palabras. */
  function moneyWord(S) {
    const c = S.clubs[S.user], end = seasonEnd(S);
    if (c.cash < 0) return { w: 'En números rojos', cls: 'low', end };
    if (end < 0) return { w: 'Camino del rojo', cls: 'low', end };
    if (end >= c.cash * 1.05 + 1) return { w: 'Gana dinero', cls: 'ok', end };
    if (end >= c.cash * 0.93) return { w: 'Cuadra', cls: 'ok', end };
    return { w: 'Tira de ahorros', cls: 'mid', end };
  }
  // Lo que se movió en cada jornada, por partidas (lo que se apunta en S.fin)
  const FIN = {
    socios: 'Carnés de socio', tickets: 'Taquilla', vip: 'Palcos', bar: 'Bar', tv: 'Tele', sponsors: 'Patrocinios', merch: 'Camisetas y tienda',
    museo: 'Tour y museo', tiendas: 'Tiendas por el mundo', tour: 'Gira de pretemporada', prizes: 'Premios', sales: 'Ventas de jugadores',
    formacion: 'Derechos de formación', terrenos: 'Venta de terrenos', fondo: 'Dinero de un fondo', raro: 'Ingresos sin explicar', wages: 'Sueldos', staff: 'Cuerpo técnico', buys: 'Fichajes',
    loans: 'Préstamos', marketing: 'Marketing', fines: 'Multas', other: 'Obras y rescisiones', negro: 'Sin factura',
    junta: 'Dinero de la directiva', internas: 'Multas internas', imagen: 'Tu imagen en la prensa', plazos: 'Plazos de fichajes', ciudad: 'Ciudad deportiva', primas: 'Primas por ganar'
  };
  const OUT = new Set(['wages', 'staff', 'buys', 'loans', 'marketing', 'fines', 'other', 'negro', 'plazos', 'ciudad', 'primas']);
  /** Al acabar cada jornada: lo que ha entrado y salido desde la anterior, partida a partida. */
  function markWeek(S, w) {
    if (S.user == null || !S.fin) return;
    const cash = S.clubs[S.user].cash, P = S.finSnap;
    const cur = { s: S.season, cash, fin: Object.assign({}, S.fin) };
    if (P && P.club === S.user) {
      const d = Object.assign({}, P.carry || {});
      for (const k in S.fin) { const v = (S.fin[k] || 0) - ((P.fin || {})[k] || 0); if (v) d[k] = (d[k] || 0) + v; }
      const lines = [];
      let known = 0;
      for (const k in d) { if (!FIN[k] || Math.abs(d[k]) < 500) continue; const v = OUT.has(k) ? -d[k] : d[k]; lines.push({ k, t: FIN[k], v: Math.round(v) }); known += v; }
      const total = Math.round(cash - P.cash), rest = total - known;
      if (Math.abs(rest) >= Math.max(5000, Math.abs(total) * 0.02)) lines.push({ k: 'rest', t: 'Otras cosas', v: Math.round(rest) });
      lines.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
      S.finWeek = { s: S.season, w, total, lines, summer: !!(P.carry && Object.keys(P.carry).length) };
    }
    cur.club = S.user;
    S.finSnap = cur;
  }
  /** Antes de empezar la contabilidad de una temporada nueva: lo que quedó sin contar pasa a la primera jornada. */
  function finCarry(S) {
    const P = S.finSnap;
    if (!P || !S.fin) return;
    const d = P.carry || {};
    for (const k in S.fin) { const v = (S.fin[k] || 0) - ((P.fin || {})[k] || 0); if (v) d[k] = (d[k] || 0) + v; }
    P.carry = d; P.fin = {};
  }

  TL.Commerce = {
    weeklyFlow, prizeNow, seasonEnd, missedSponsors, moneyWord, markWeek, finCarry, FIN,
    SLOTS, CAMPAIGNS, SECTOR_NAME, init, base, sponsor, signSponsor, endSponsor, offersFor, makeOne, campaignCost, campaignEst, freeCamp, fansWorth, worksGain, launch, fx,
    maxDebt, debt, loanRate, loanQuote, takeLoan, repayLoan, expansionOptions, expand, weekly, newSeason, estimate,
    weeksLeft, boardWageBudget, wageBudget, transferBudget, refreshBudget, setWageShift, avgPrice, matchPrice, rivalFactor, nextHome, projection,
    carnet, carnetBase, sociosTarget, sociosNow, setCarne, matchday, vipSeats, vipQuote, upgradeVip, tourWeekly, tvShare, cupGate, titles, country: c => country(c)
  };
})();
