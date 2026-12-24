/* TOUCHLINE — patrocinios: marcas con carácter, negociación, condiciones, relación y la camiseta
 *
 * Cada espacio (camiseta, proveedor técnico, manga y nombre del estadio) lo quieren varias marcas. Cada una tiene su
 * logo, su carácter (sólida, por objetivos o arriesgada), una oferta y casi siempre una condición: un objetivo
 * deportivo, tus estrellas en sus anuncios, exclusividad de sector, una cláusula de imagen o primas por la copa.
 * - Firmas su oferta tal cual o negocias: pides más fijo, cambias la duración o intentas quitar la condición.
 *   Cada marca tiene un techo que no ves y una paciencia que sí (en palabras): si aprietas de más, se levanta.
 * - «Que pujen»: una vez por temporada en cada espacio, las marcas suben sus ofertas… y alguna se ofende y se va.
 * - Firmado, la marca tiene una relación contigo: sube con las victorias y con cumplir su condición, baja con las
 *   derrotas y los escándalos. Al acabar el contrato, si está contenta, te ofrece renovar.
 * La economía base (cuánto vale cada espacio) está en js/commerce.js.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U, F = TL.F;
  const esc = s => U.esc(String(s == null ? '' : s));
  const CM = () => TL.Commerce;
  const G = () => TL.Game;

  // ------------------------------------------------------------ Identidad de cada marca
  function hash(s) { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
  const SECTOR_HUE = { bank: 212, telco: 285, energy: 135, air: 195, auto: 4, tech: 250, kit: 22, crypto: 44, betting: 110, fashion: 322, kitRisky: 30 };
  function look(brand, sector) {
    const h = hash(brand), base = SECTOR_HUE[sector] != null ? SECTOR_HUE[sector] : h % 360;
    const hue = (base + (h % 40) - 20 + 360) % 360;
    const words = String(brand).replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean);
    const ini = (words.length > 1 ? words[0][0] + words[1][0] : String(brand).slice(0, 2)).toUpperCase();
    return { c: `hsl(${hue} 68% 50%)`, d: `hsl(${hue} 70% 22%)`, l: `hsl(${(hue + 30) % 360} 85% 90%)`, shape: ['round', 'square', 'shield', 'hex', 'pill'][(h >>> 5) % 5], ini };
  }
  /** Logo completo de la marca sobre su placa (o el icono y el nombre si faltara). */
  function plate(o, h) {
    const L = TL.Marcas && TL.Marcas.lockup(o.brand, { h: h || 44 });
    return L ? `<span class="spn-plate">${L}</span>` : `${logo(o, h || 42)}<b class="spn-pname">${esc(o.brand)}</b>`;
  }
  /** Logo de la marca (SVG). */
  function logo(o, size) {
    const MB = TL.Marcas && TL.Marcas.badge(o.brand, size || 40);
    if (MB) return MB.replace('class="brand-badge"', 'class="brand-badge spn-logo"');
    const L = look(o.brand, o.sector), s = size || 40;
    const sh = L.shape === 'round' ? '<circle cx="20" cy="20" r="18"/>'
      : L.shape === 'square' ? '<rect x="3" y="3" width="34" height="34" rx="8"/>'
      : L.shape === 'shield' ? '<path d="M20 2l16 6v11c0 10-7 16-16 19C11 35 4 29 4 19V8z"/>'
      : L.shape === 'hex' ? '<path d="M20 2l16 9v18l-16 9L4 29V11z"/>'
      : '<rect x="2" y="9" width="36" height="22" rx="11"/>';
    return `<svg class="spn-logo" viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><g fill="${L.c}" stroke="${L.l}" stroke-opacity=".35" stroke-width="1.2">${sh}</g>
      <text x="20" y="25.5" text-anchor="middle" fill="${L.l}" font-family="Archivo Estrecha, Archivo, sans-serif" font-weight="800" font-size="${L.ini.length > 1 ? 14 : 17}">${esc(L.ini)}</text></svg>`;
  }

  // ------------------------------------------------------------ Condiciones de los contratos
  const DEM = {
    none: { ic: '✅', n: 'Sin condiciones', prem: 0 },
    top: { ic: '🎯', n: 'Objetivo deportivo', prem: 0.06 },
    stars: { ic: '📺', n: 'Tus estrellas en sus anuncios', prem: 0.1 },
    excl: { ic: '🚫', n: 'Exclusividad de sector', prem: 0.06 },
    clean: { ic: '⚖️', n: 'Cláusula de imagen', prem: 0.08 },
    cup: { ic: '🏆', n: 'Primas de copa', prem: 0 }
  };
  const BY_STYLE = { safe: ['none', 'none', 'top', 'excl', 'clean'], perf: ['top', 'cup', 'stars', 'top'], risky: ['none', 'stars', 'excl'] };
  function demandText(S, o) {
    const d = o.dem || 'none';
    if (d === 'top') return `Quiere que acabes entre los ${o.top} primeros de la liga. Si no, rebaja el contrato o no renueva.`;
    if (d === 'stars') return 'Tus estrellas grabarán sus anuncios: algo de moral menos para ellas de vez en cuando.';
    if (d === 'excl') return `Ninguna otra marca de ${CM().SECTOR_NAME[o.sector].toLowerCase()} en el club.`;
    if (d === 'clean') return 'Si hay un escándalo gordo en el club, puede romper el contrato.';
    if (d === 'cup') return `Paga ${U.money(o.cupBonus)} por cada partido de copa que ganes.`;
    return 'Paga y no molesta.';
  }
  const CHAR = { safe: 'Sólida', perf: 'Por objetivos', risky: 'Arriesgada' };
  const nW = S => (S.fixtures && S.fixtures.length) || 38;
  /** Puesto que se espera del club (para el objetivo de las marcas). */
  function expectedPos(S) {
    const c = S.clubs[S.user], L = S.leagues[c.league], n = L.clubs.length;
    const better = L.clubs.filter(id => id !== S.user && S.clubs[id].rep > c.rep).length;
    return U.clamp(better + 1 + Math.round(n * 0.08), 1, n);
  }

  /** Completa una oferta recién creada (js/commerce.js → makeOffer): condición, carácter, techo y paciencia. */
  function decorate(S, o) {
    const pool = BY_STYLE[o.style] || ['none'];
    let dem = U.pick(pool);
    if (o.slot === 'kit' && dem === 'excl') dem = 'none';
    o.dem = dem;
    o.weekly = F.roundMoney(o.weekly * 0.95 * (1 + DEM[dem].prem));   // la negociación suele subir algo
    if (dem === 'top') o.top = expectedPos(S);
    if (dem === 'cup') o.cupBonus = F.roundMoney(o.weekly * U.rand(0.5, 0.7));
    o.len = o.style === 'safe' ? U.int(3, 4) : o.style === 'perf' ? 2 : U.int(1, 2);
    o.until = S.season + o.len;
    o.cap = Math.round((o.style === 'safe' ? U.rand(1.06, 1.16) : o.style === 'perf' ? U.rand(1.1, 1.2) : U.rand(1.04, 1.12)) * 100) / 100;
    o.pat = o.pat0 = o.style === 'safe' ? U.int(3, 4) : 3;
    o.id = (S.com && (S.com.offerId = (S.com.offerId || 0) + 1)) || U.int(1, 1e9);
    return o;
  }
  /** Partidas de antes: ofertas y contratos sin los datos nuevos. */
  function migrate(S) {
    const com = S.com;
    if (!com || com.spv === 2) return;
    for (const sl in com.offers) for (const o of com.offers[sl] || []) {
      if (o.dem == null) { o.dem = 'none'; o.len = Math.max(1, (o.until || S.season + 2) - S.season); o.cap = 1.1; o.pat = o.pat0 = 3; o.id = (com.offerId = (com.offerId || 0) + 1); }
    }
    for (const s of com.sponsors) { if (s.dem == null) s.dem = 'none'; if (s.rel == null) s.rel = 60; }
    com.spv = 2;
  }

  // ------------------------------------------------------------ Relación
  const REL = [[78, 'Encantados', 4], [60, 'Contentos', 3], [42, 'Tranquilos', 2], [24, 'Mosqueados', 1], [-1, 'Al borde de romper', 0]];
  const relOf = s => REL.find(r => (s.rel != null ? s.rel : 60) >= r[0]);
  const PAT = ['Se ha ido', 'A punto de levantarse', 'Con poca paciencia', 'Interesados', 'Muy interesados', 'Encantados de hablar'];
  const patWord = o => PAT[U.clamp(o.pat, 0, 5)];

  /** Cómo va la condición de un contrato firmado (en palabras). */
  function demandStatus(S, s) {
    if (s.dem === 'top') {
      const tab = TL.Season && TL.Season.table ? TL.Season.table(S) : null, pos = tab ? tab.findIndex(r => r.id === S.user) + 1 : 0;
      return S.week ? (pos && pos <= s.top ? `Objetivo top ${s.top}: vais ${pos}º, bien` : `Objetivo top ${s.top}: vais ${pos}º, les preocupa`) : `Objetivo: top ${s.top}`;
    }
    if (s.dem === 'cup') return `Primas de copa: ${U.money(s.cupBonus)} por victoria`;
    if (s.dem === 'none') return '';
    return DEM[s.dem].n;
  }

  // ------------------------------------------------------------ Firmar y negociar
  /** Firma con estas condiciones (o las suyas): mult sobre el fijo, temporadas y si se quita la condición. */
  function sign(S, slot, id, terms) {
    const com = S.com, list = com.offers[slot] || [], idx = list.findIndex(o => o.id === id);
    if (idx < 0) return { ok: false, msg: 'Esa oferta ya no está' };
    const o = list[idx];
    terms = terms || {};
    const mult = terms.mult || 1, drop = !!terms.drop && o.dem !== 'none', len = terms.len || o.len;
    const prem = DEM[o.dem].prem;
    o.weekly = F.roundMoney(o.weekly * mult * (drop ? 1 / (1 + prem) : 1));
    if (drop) { o.dem = 'none'; o.top = null; }
    o.until = S.season + len;
    o.rel = Math.round(U.clamp(72 - 120 * Math.max(0, mult - 1) - (drop ? 8 : 0) + (terms.renew ? 6 : 0), 35, 82));
    o.since = S.season;
    const r = CM().signSponsor(S, slot, idx);
    if (!r.ok) return r;
    if (o.dem === 'stars') starsFilming(S, 3);
    if (o.dem === 'excl') for (const sl in com.offers) com.offers[sl] = (com.offers[sl] || []).filter(x => x.sector !== o.sector);
    return r;
  }
  /** Lo que la marca acepta como mucho, según lo que pides. */
  function capFor(o, len, drop) {
    return o.cap - 0.03 * Math.abs(len - o.len) - (drop ? 0.03 : 0);   // sin la condición pagan menos de base y además les cuesta más
  }
  /** Tu propuesta: la marca acepta, contraoferta o se enfada (y puede irse). */
  function propose(S, slot, id, terms) {
    const list = S.com.offers[slot] || [], o = list.find(x => x.id === id);
    if (!o) return { gone: true };
    const cap = capFor(o, terms.len, terms.drop);
    if (terms.mult <= cap + 1e-9) return { ok: true, say: U.pick(['Trato hecho. Bienvenidos a la familia.', 'Nos parece justo. Firmamos.', 'Hecho. Que empiece a rodar el balón.']) };
    if (terms.mult <= cap + 0.08) {
      o.pat -= 1;
      if (o.pat <= 0) return walk(S, slot, o);
      const best = Math.floor(cap * 100) / 100;
      return { counter: best, say: U.pick([`No llegamos a tanto. Podemos ofrecer ${U.money(F.roundMoney(o.weekly * best))} a la semana.`, `Nuestro límite es ${U.money(F.roundMoney(o.weekly * best))} por semana.`]) };
    }
    o.pat -= 2;
    if (o.pat <= 0) return walk(S, slot, o);
    return { no: true, say: U.pick(['Eso no lo vamos a pagar.', 'Creo que no nos estamos entendiendo.', '¿Sabe cuánto vale su camiseta en el mercado? No tanto.']) };
  }
  function walk(S, slot, o) {
    S.com.offers[slot] = (S.com.offers[slot] || []).filter(x => x !== o);
    return { gone: true, say: `${o.brand} se levanta de la mesa.` };
  }
  /** «Que pujen»: suben las ofertas; alguna marca se ofende y se va. Una vez por temporada en cada espacio. */
  function auction(S, slot) {
    const com = S.com, list = com.offers[slot] || [];
    com.auct = com.auct || {};
    if (com.auct[slot] === S.season || list.length < 2) return { ok: false, msg: 'Ahora no se puede' };
    com.auct[slot] = S.season;
    const out = [];
    for (const o of list.slice()) {
      if (list.length > 1 && TL.Manager.lvl(S, 'neg2') < 3 && Math.random() < 0.28) {   // «Imagen pública» 3: nadie se levanta
        com.offers[slot] = com.offers[slot].filter(x => x !== o); out.push(`${o.brand} se retira`); continue; }
      o.weekly = F.roundMoney(o.weekly * U.rand(1.03, 1.11));
      o.pat = Math.max(1, o.pat - 1);
      out.push(`${o.brand} sube a ${U.money(o.weekly)}`);
    }
    return { ok: true, msg: out.join(' · ') };
  }
  /** Tus estrellas graban anuncios (condición «estrellas»). */
  function starsFilming(S, d) {
    const top = TL.World.squad(S, S.user).slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3);
    for (const p of top) p.mor = U.clamp((p.mor || 70) - d, 0, 100);
  }

  // ------------------------------------------------------------ Tirón comercial: cómo vas frente a lo que se esperaba
  // Lo que paga una marca no depende solo de la talla del club: depende de cómo vas AHORA frente a lo que se esperaba
  // en verano (el puesto que te tocaba por plantilla) y de la racha. Un club de media tabla que se mete arriba ganando
  // sin parar tiene a las marcas llamando a la puerta; uno que se hunde, las ve alejarse. Se mueve cada semana y se
  // calma en verano (lo que queda se nota en la talla del club, js/season.js).
  const TIRON = [[0.9, 'Disparado', 'top'], [0.45, 'Al alza', 'up'], [-0.25, 'Normal', 'mid'], [-0.6, 'A la baja', 'down'], [-99, 'Por los suelos', 'bad']];
  const absW = S => S.season * 60 + (S.week || 0);
  const WANT = { shirt: 'vuestra camiseta', kit: 'vestir al equipo', sleeve: 'vuestra manga', stadium: 'el nombre de vuestro estadio' };
  const TAKE = { shirt: 'la camiseta', kit: 'la equipación', sleeve: 'la manga', stadium: 'el nombre del estadio' };
  function tst(S) { const com = S.com; return com.tiron || (com.tiron = { v: 0, hot: {} }); }
  const tironV = S => (S && S.com && S.com.tiron ? S.com.tiron.v : 0);
  /** Cuánto pagan las marcas por el tirón (multiplica las ofertas). */
  const hypeK = S => { const v = tironV(S); return 1 + 0.7 * Math.max(0, v) - 0.3 * Math.max(0, -v); };
  /** Cuánto se nota en las ventas (camisetas, tienda del estadio y tiendas por el mundo). */
  const shopK = S => { const v = tironV(S); return 1 + 0.45 * Math.max(0, v) - 0.2 * Math.max(0, -v); };
  const tironOf = v => TIRON.find(x => v >= x[0]);
  /** Puesto esperado (el de verano, por plantilla) y cómo vas ahora. */
  function tironNow(S) {
    const tab = TL.Season && TL.Season.table ? TL.Season.table(S) : null;
    const i = tab ? tab.findIndex(r => r.id === S.user) : -1;
    if (i < 0) return { t: 0, pj: 0 };
    const row = tab[i], n = tab.length, pos = i + 1;
    let exp = S.board && S.board.rank;
    if (!exp) { const L = TL.World.userLeague(S); exp = L.clubs.slice().sort((a, b) => S.clubs[b].rep - S.clubs[a].rep).indexOf(S.user) + 1 || pos; }
    const last = row.form.slice(-5), wins = last.filter(x => x === 'V').length, losses = last.filter(x => x === 'D').length;
    const f = last.length ? (wins - losses) / last.length : 0;
    const gap = (exp - pos) / Math.max(4, n - 1);
    const t = U.clamp(2.4 * gap * Math.min(1, row.pj / 8) + 0.35 * f * Math.min(1, row.pj / 3), -1, 1.5);
    return { t, pos, exp, f, pj: row.pj, wins, losses, n: last.length };
  }
  /** La semana: el tirón se acerca a cómo vas; ganar a un grande da un empujón. Las ofertas sin firmar se ajustan. */
  function tironWeek(S, result, round) {
    const z = tst(S), now = tironNow(S);
    z.v = Math.round((z.v * 0.7 + now.t * 0.3) * 1000) / 1000;
    const m = (round || []).find(x => x[0] === S.user || x[1] === S.user);
    if (m && result === 'V') {
      const opp = S.clubs[m[0] === S.user ? m[1] : m[0]];
      if (opp && opp.rep >= S.clubs[S.user].rep + 4) { z.v = Math.min(1.5, z.v + 0.1); z.gk = { name: opp.name, s: S.season, w: S.week }; }
    }
    // Las ofertas que esperan suben o bajan con el tirón
    const k = hypeK(S);
    for (const sl in S.com.offers) for (const o of S.com.offers[sl] || []) {
      if (o.renew) continue;
      const k0 = o.hk || 1;
      if (Math.abs(k - k0) > 0.02) { o.weekly = F.roundMoney(o.weekly * k / k0); if (o.winBonus) o.winBonus = F.roundMoney(o.winBonus * k / k0); o.hk = k; }
    }
    // Ofertas jugosas que caducan
    const t = absW(S);
    for (const sl in z.hot) if (!z.hot[sl] || z.hot[sl].exp <= t || !CM().sponsor(S, sl)) delete z.hot[sl];
    for (const sl in S.com.offers) S.com.offers[sl] = (S.com.offers[sl] || []).filter(o => !o.hot || o.exp > t);
    hotOffer(S);
  }
  /** Con el tirón alto, una marca llama a tu puerta: para un hueco libre o para quitarle el sitio a la que tienes. */
  function hotOffer(S) {
    const z = tst(S), t = absW(S);
    if (z.v < 0.45 || (z.hotW != null && t - z.hotW < 6) || (S.week || 0) < 4) return;
    if (Math.random() > (z.v >= 0.9 ? 0.45 : 0.22)) return;
    const slots = ['shirt', 'shirt', 'sleeve', 'stadium', 'kit'].filter(sl => !z.hot[sl]);
    if (!slots.length) return;
    const slot = U.pick(slots), cur = CM().sponsor(S, slot);
    const o = CM().makeOne(S, slot, U.pick(['safe', 'safe', 'perf']));
    if (!o) return;
    o.weekly = F.roundMoney(o.weekly * U.rand(1.08, 1.2));
    if (o.winBonus) o.winBonus = F.roundMoney(o.winBonus * 1.1);
    o.hot = 1; o.exp = t + 4; o.pat = o.pat0 = 4;
    z.hotW = t;
    if (cur) {
      if (o.weekly < cur.weekly * 1.25) o.weekly = F.roundMoney(cur.weekly * U.rand(1.3, 1.5));
      z.hot[slot] = o;
      G().mail(S, `${o.brand} quiere ${WANT[slot]}`, `Con cómo va el equipo, ${o.brand} ofrece ${U.money(o.weekly)} a la semana y se hace cargo de romper el contrato con ${cur.brand}. Tienes cuatro semanas para contestar en Club, Comercial.`, 'good');
    } else {
      const list = S.com.offers[slot] || (S.com.offers[slot] = []);
      list.unshift(o);
      if (list.length > (TL.Manager.lvl(S, 'neg2') ? 4 : 3)) list.pop();
      G().mail(S, `${o.brand} llama a tu puerta`, `Con cómo va el equipo, quiere ${WANT[slot]}: ${U.money(o.weekly)} a la semana. La oferta dura cuatro semanas. La tienes en Club, Comercial.`, 'good');
    }
  }
  /** Contestar a la marca que quiere quitarle el sitio a la tuya: cambiar, que la tuya iguale o quedarte como estás. */
  function hotAnswer(S, slot, k) {
    const z = tst(S), o = z.hot[slot], cur = CM().sponsor(S, slot);
    if (!o || !cur) return { ok: false, msg: 'Esa oferta ya no está' };
    if (k === 'take') {
      delete z.hot[slot];
      CM().endSponsor(S, cur, null);
      o.hot = 0;
      S.com.offers[slot] = [o];
      const r = sign(S, slot, o.id, {});
      if (r.ok) {
        r.msg = `${o.brand} se queda con ${TAKE[slot]}. ${cur.brand} se va con su indemnización.`;
        if (TL.News) TL.News.add(S, 'club', `${o.brand} se lleva ${TAKE[slot]} de ${S.clubs[S.user].name}`, `El buen momento del equipo dispara su valor: ${o.brand} paga la ruptura con ${cur.brand} y mejora mucho el contrato.`, S.user, null, 'pos');
      }
      return r;
    }
    if (k === 'match') {
      if (o.tried) return { ok: false, msg: `${cur.brand} ya te ha dicho que no.` };
      o.tried = 1;
      const rel = cur.rel != null ? cur.rel : 60;
      if (rel >= 50 && Math.random() < 0.35 + rel / 200) {
        delete z.hot[slot];
        cur.weekly = F.roundMoney(o.weekly * U.rand(0.9, 0.97));
        cur.until = Math.max(cur.until, S.season + 1);
        cur.rel = Math.max(0, rel - 6);
        return { ok: true, msg: `${cur.brand} no quiere perderos: iguala casi todo. Ahora paga ${U.money(cur.weekly)} a la semana.` };
      }
      cur.rel = Math.max(0, rel - 4);
      return { ok: false, msg: `${cur.brand} no llega. La oferta de ${o.brand} sigue en pie.` };
    }
    delete z.hot[slot];
    cur.rel = Math.min(100, (cur.rel != null ? cur.rel : 60) + 8);
    return { ok: true, msg: `Te quedas con ${cur.brand}. Lo agradecen: la relación mejora.` };
  }
  /** El tirón en palabras, con el porqué y lo que supone. */
  function tironHtml(S) {
    const z = tst(S), T = tironOf(z.v), now = tironNow(S);
    let why;
    if (!S.week || now.pj < 3) why = 'Aún es pronto: las marcas esperan a ver cómo arrancáis.';
    else {
      const run = now.n >= 3 ? (now.wins >= now.n - 1 ? ', ganando casi todo' : now.losses >= now.n - 1 ? ', sin levantar cabeza' : now.wins > now.losses ? ', con buena racha' : now.losses > now.wins ? ', con mala racha' : '') : '';
      why = (now.pos === now.exp ? `Vais ${now.pos}º, lo que se esperaba` : `Se esperaba que fuerais ${now.exp}º y vais ${now.pos}º`) + run + '.';
      if (z.gk && z.gk.s === S.season && S.week - z.gk.w <= 4) why += ` Ganarle al ${z.gk.name} se ha notado.`;
    }
    const eff = { top: 'Las marcas pagan mucho más y llaman a tu puerta. Buen momento para firmar.', up: 'Las ofertas suben y alguna marca puede venir a buscarte.', mid: 'Pagan lo de siempre.', down: 'Las ofertas bajan y se vende menos.', bad: 'Las marcas se alejan: ofrecen bastante menos y se vende poco.' }[T[2]];
    return `<div class="spn-tiron t-${T[2]}"><div class="spn-tiron-h"><span>${TL.ic ? TL.ic(T[2] === 'top' || T[2] === 'up' ? 'fire' : 'chart') : ''} Tirón comercial</span><b>${T[1]}</b></div><p>${esc(why)} ${esc(eff)}</p></div>`;
  }
  /** La marca que quiere quitarle el sitio a la tuya (en el espacio ya firmado). */
  function hotHtml(S, slot, cur) {
    const o = tst(S).hot[slot];
    if (!o) return '';
    const left = Math.max(1, o.exp - absW(S));
    return `<div class="spn-hot"><div class="spn-hot-h">${plate(o, 34)}<span class="spn-char c-hot">Te busca</span></div>
      <p>Paga <b>${U.money(o.weekly)}/sem</b>${o.winBonus ? ` y ${U.money(o.winBonus)} por victoria` : ''}, ${o.len} temp. Se hace cargo de romper con ${esc(cur.brand)}. ${left <= 1 ? 'Contesta esta semana.' : `Contesta antes de ${left} semanas.`}</p>
      <div class="btn-row"><button class="btn sm primary" data-act="sp-hot" data-slot="${slot}" data-k="take">Cambiar a ${esc(o.brand)}</button>
        ${o.tried ? '' : `<button class="btn sm" data-act="sp-hot" data-slot="${slot}" data-k="match">Que ${esc(cur.brand)} iguale</button>`}
        <button class="btn sm ghost" data-act="sp-hot" data-slot="${slot}" data-k="no">Quedarte con ${esc(cur.brand)}</button></div></div>`;
  }

  // ------------------------------------------------------------ Semana, copa, fin de temporada y escándalos
  function weekly(S, result, round) {
    const com = S.com;
    if (!com) return;
    migrate(S);
    if (S.week) tironWeek(S, result, round);
    for (const s of com.sponsors) {
      s.rel = U.clamp((s.rel != null ? s.rel : 60) + (result === 'V' ? 1.1 : result === 'D' ? -1 : 0.2), 0, 100);
      if (s.dem === 'stars' && S.week % 6 === 3) starsFilming(S, 2);
    }
    // Las marcas que esperan recuperan paciencia y, si hay hueco, llega otra interesada
    for (const sl of Object.keys(CM().SLOTS)) {
      if (CM().sponsor(S, sl)) continue;
      const list = com.offers[sl] || (com.offers[sl] = []);
      if (S.week % 3 === 0) for (const o of list) o.pat = Math.min(o.pat0 || 3, o.pat + 1);
      if (list.length < 3 && Math.random() < 0.3) {
        const o = CM().makeOne(S, sl, U.pick(['safe', 'safe', 'perf', 'risky']));
        if (o && !list.some(x => x.brand === o.brand)) { list.push(o); G().mail(S, `${o.brand} quiere patrocinaros`, `Interesada en ${CM().SLOTS[sl].name.toLowerCase()}. La tienes en Club → Comercial.`, 'club'); }
      }
    }
  }
  /** Partido de copa ganado: primas de las marcas con esa condición. */
  function cupWin(S) {
    if (!S.com) return 0;
    let t = 0;
    for (const s of S.com.sponsors) if (s.dem === 'cup' && s.cupBonus) { t += s.cupBonus; s.rel = Math.min(100, (s.rel || 60) + 3); }
    const z = tst(S); z.v = Math.min(1.5, z.v + 0.04);   // las copas también se venden
    if (t) { S.clubs[S.user].cash += t; S.fin.sponsors = (S.fin.sponsors || 0) + t; }
    return t;
  }
  /** Al empezar la temporada nueva: balance con cada marca y renovaciones (antes de que acaben los contratos). */
  function seasonEnd(S) {
    const com = S.com;
    if (!com) return [];
    migrate(S);
    const h = S.history && S.history[0], pos = h && h.season === S.season - 1 ? h.pos : null;
    const ren = [];
    for (const s of com.sponsors) {
      if (pos != null) {
        if (s.dem === 'top') {
          if (pos <= s.top) { s.rel = Math.min(100, s.rel + 15); G().mail(S, `${s.brand}, encantada`, `Acabasteis ${pos}º y su objetivo era el top ${s.top}. La relación mejora.`, 'good'); }
          else {
            s.rel = Math.max(0, s.rel - 25);
            if (s.until > S.season) { s.weekly = F.roundMoney(s.weekly * 0.8); G().mail(S, `${s.brand} rebaja el contrato`, `Querían top ${s.top} y acabasteis ${pos}º. Rebajan un 20% lo que pagan.`, 'market'); }
          }
        } else s.rel = U.clamp(s.rel + (pos <= (S.board && S.board.target || 99) ? 5 : -5), 0, 100);
      }
      if (s.until <= S.season) {
        if (s.rel >= 50) {
          const o = Object.assign({}, s, { weekly: F.roundMoney(s.weekly * (1 + (s.rel - 50) / 250) * hypeK(S)), renew: true, pat: 4, pat0: 4, cap: 1.08, len: Math.max(2, s.until - (s.since || s.until - 2)), id: (com.offerId = (com.offerId || 0) + 1) });
          if (o.dem === 'top') o.top = expectedPos(S);
          ren.push(o);
          G().mail(S, `${s.brand} quiere renovar`, `El contrato de ${CM().SLOTS[s.slot].name.toLowerCase()} se acaba y están ${relOf(s)[1].toLowerCase()}: te ofrecen renovar. Lo tienes en Club → Comercial.`, 'good');
        } else G().mail(S, `${s.brand} no renovará`, `Se acaba el contrato de ${CM().SLOTS[s.slot].name.toLowerCase()} y la relación no da para más. Busca marca nueva en Club → Comercial.`, 'market');
      }
    }
    const z = tst(S); z.v = Math.round(z.v * 0.4 * 1000) / 1000; z.hot = {};   // en verano se calma: lo que queda está en la talla
    return ren;
  }
  function addRenewals(S, ren) {
    for (const o of ren) {
      if (CM().sponsor(S, o.slot)) continue;
      const list = S.com.offers[o.slot] || (S.com.offers[o.slot] = []);
      const i = list.findIndex(x => x.brand === o.brand);
      if (i >= 0) list.splice(i, 1);
      list.unshift(o);
      if (list.length > (TL.Manager.lvl(S, 'neg2') ? 4 : 3)) list.pop();
    }
  }
  /** Escándalo gordo en el club: todas las marcas se mosquean; las de cláusula de imagen pueden irse. */
  function scandal(S, severity) {
    const com = S.com;
    if (!com || !com.sponsors.length) return '';
    if (TL.Manager.lvl(S, 'br_danos')) { if (TL.Oficio) TL.Oficio.note(S, 'br_danos', 0, 'Hubo escándalo y ninguna marca movió un papel.'); return ''; }   // «Control de daños»
    const shield = CM().fx(S, 'shield'), crisis = TL.Manager.B(S).crisis, k = severity * (1 - shield) * crisis;
    let txt = '';
    for (const s of com.sponsors.slice()) {
      s.rel = Math.max(0, (s.rel || 60) - 14 * k);
      const pBreak = s.dem === 'clean' ? 0.55 * k : s.rel < 24 ? 0.25 * k : 0.06 * k;
      if (Math.random() < pBreak) {
        CM().endSponsor(S, s, `${s.brand} rescinde el contrato por daño a su imagen.`);
        TL.News.add(S, 'club', `${s.brand} rompe con ${S.clubs[S.user].name}`, 'El patrocinador alega daño reputacional tras la polémica.', S.user, null, 'neg');
        txt += ` ${s.brand} ha roto el contrato de patrocinio.`;
      } else if (s.dem === 'clean' && Math.random() < k) { s.weekly = F.roundMoney(s.weekly * 0.85); txt += ` ${s.brand} recorta su patrocinio.`; }
    }
    return txt;
  }

  // ------------------------------------------------------------ La camiseta
  const lum = hexc => { const m = /^#?([0-9a-f]{6})$/i.exec(hexc || ''); if (!m) return 0.5; const n = parseInt(m[1], 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  function kitColors(S) {
    const c = S.clubs[S.user];
    const K = c.kit || (window.TL_KITS && window.TL_KITS[c.name]);
    if (K && K[0]) return [K[0][0], K[0][1] || '#ffffff', K[0][2] || '', K[0][3] || K[0][1] || '#ffffff'];
    const cc = U.clubColors ? U.clubColors(c.name) : ['#2c7a4b', '#ffffff'];
    return [cc[0], cc[1], '', cc[1]];
  }
  function shirt(S) {
    const [c1, c2, pat, c3] = kitColors(S);
    const shirtS = CM().sponsor(S, 'shirt'), kitS = CM().sponsor(S, 'kit'), sleeve = CM().sponsor(S, 'sleeve');
    const body = 'M70 14Q100 32 130 14L166 26L197 64L173 88L158 74L158 198Q100 206 42 198L42 74L27 88L3 64L34 26Z';
    const P = {
      s: [0, 1, 2, 3, 4].map(k => `<rect x="${51 + k * 22}" y="0" width="11" height="210"/>`).join(''),
      h: [0, 1, 2, 3, 4].map(k => `<rect x="0" y="${48 + k * 32}" width="200" height="15"/>`).join(''),
      x: '<polygon points="40,36 70,36 168,200 138,200"/>',
      v: '<rect x="100" y="0" width="100" height="210"/>',
      c: '<rect x="88" y="0" width="24" height="210"/>',
      k: [0, 1, 2, 3, 4, 5].flatMap(i => [0, 1, 2, 3, 4, 5, 6].map(j => (i + j) % 2 ? `<rect x="${30 + i * 24}" y="${20 + j * 26}" width="24" height="26"/>` : '')).join('')
    }[pat] || '';
    const ink = lum(c1) > 0.6 ? '#141414' : '#ffffff', sh = ink === '#ffffff' ? '#000' : '#fff';
    const MK = TL.Marcas;
    /** Logo a una tinta, encajado en una caja (cx, cy centro; w, h máximos). */
    const fit = (brand, cx, cy, w, h) => {
      const r = MK && MK.monoBody(brand, ink, c1);
      if (!r) return null;
      const k = Math.min(w / r.w, h / r.h);
      return `<g transform="translate(${(cx - r.w * k / 2).toFixed(1)} ${(cy - r.h * k / 2).toFixed(1)}) scale(${k.toFixed(3)})">${r.body}</g>`;
    };
    const name = shirtS ? shirtS.brand.toUpperCase() : '';
    const fs = name ? Math.min(24, 128 / Math.max(4, name.length * 0.62)) : 0;
    const tl = Math.min(104, name.length * fs * 0.58);
    const mark = shirtS ? (fit(shirtS.brand, 100, 113, 100, 32) || `<text x="100" y="118" text-anchor="middle" font-family="Archivo Estrecha, Archivo, sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" fill="${ink}" textLength="${tl.toFixed(1)}" lengthAdjust="spacingAndGlyphs">${esc(name)}</text>`)
      : `<g class="spn-empty"><rect x="58" y="98" width="84" height="28" rx="6"/><text x="100" y="116" text-anchor="middle">TU MARCA AQUÍ</text></g>`;
    const maker = kitS ? (MK && MK.known(kitS.brand) ? `<g transform="translate(125 44) scale(.4)">${MK.markMono(kitS.brand, ink, c1)}</g>` : `<g transform="translate(124 44)"><g transform="scale(.42)">${logo(kitS, 40).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>`) : '';
    const slv = sleeve ? (MK && MK.known(sleeve.brand) ? `<g transform="translate(23 63) rotate(-51)">${fit(sleeve.brand, 0, 0, 30, 10)}</g>` : `<text transform="translate(25 60) rotate(-51)" text-anchor="middle" font-family="Archivo Estrecha, sans-serif" font-weight="800" font-size="7" fill="${ink}">${esc(sleeve.brand.toUpperCase())}</text>`) : '';
    const crest = `<g transform="translate(66 52)"><path d="M0 -9l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9v-6z" fill="${c2}" stroke="${ink}" stroke-opacity=".3"/></g>`;
    return `<svg class="spn-shirt-svg" viewBox="0 0 200 210" role="img" aria-label="Vuestra camiseta${shirtS ? ' con ' + esc(shirtS.brand) : ''}">
      <defs><clipPath id="spn-clip"><path d="${body}"/></clipPath><linearGradient id="spn-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
      <path d="${body}" fill="${c1}"/><g clip-path="url(#spn-clip)" fill="${c2}">${P}</g>
      <path d="${body}" fill="url(#spn-shade)"/>
      <path d="M70 14Q100 32 130 14Q100 44 70 14Z" fill="${c2}"/>
      <path d="M190 57L167 80M10 57L33 80" stroke="${c3}" stroke-width="6"/>
      ${crest}${maker}${mark}${slv}
      <path d="${body}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/></svg>`;
  }

  // ------------------------------------------------------------ Pantalla (Club → Comercial)
  const SHORT = { shirt: 'Camiseta', kit: 'Proveedor técnico', sleeve: 'Manga', stadium: 'Nombre del estadio' };
  const MINI = { shirt: 'Camiseta', kit: 'Proveedor', sleeve: 'Manga', stadium: 'Estadio' };
  const NEED = ['shirt', 'kit', 'sleeve'];
  /** Con «Imagen pública» 2 sabes hasta dónde puede subir cada marca. */
  function topHtml(S, o, terms) {
    if (TL.Manager.lvl(S, 'neg2') < 2 || !(o.cap > 0)) return '';
    const cap = capFor(o, terms ? terms.len : o.len, terms && terms.drop), v = F.roundMoney(o.weekly * Math.floor(cap * 100) / 100);
    return `<div class="spn-o-top2">${TL.ic('eye')}<span>${v > o.weekly ? `Puede llegar a <b>${U.money(v)}</b> a la semana` : 'No va a subir más'}</span></div>`;
  }
  function offerCard(S, slot, o) {
    const d = DEM[o.dem || 'none'];
    const prima = o.winBonus ? `${U.money(o.winBonus)}<small>/victoria</small>` : o.dem === 'cup' ? `${U.money(o.cupBonus)}<small>/copa</small>` : '—';
    return `<div class="spn-offer st-${o.style}${o.renew ? ' renew' : ''}">
      <div class="spn-o-top"><div class="grow spn-o-id">${plate(o, 46)}<small>${esc(CM().SECTOR_NAME[o.sector])}</small></div>
        <span class="spn-char c-${o.hot ? 'hot' : o.style}">${o.renew ? 'Quiere renovar' : o.hot ? 'Te busca' : CHAR[o.style]}</span></div>
      <div class="spn-o-terms"><div><small>Fijo</small><b>${U.money(o.weekly)}<small>/sem</small></b></div><div><small>Prima</small><b>${prima}</b></div><div><small>Duración</small><b>${o.len} temp.</b></div></div>
      <div class="spn-o-dem"><span>${d.ic}</span><span><b>${esc(d.n)}.</b> ${esc(demandText(S, o))}</span></div>
      ${topHtml(S, o)}${o.risk ? '<div class="spn-o-risk">⚠️ Puede quebrar y dejar de pagar. A parte de la afición no le gusta.</div>' : ''}
      <div class="spn-o-foot"><span class="spn-mood p-${U.clamp(o.pat, 0, 5)}">${esc(patWord(o))}</span>
        <button class="btn sm" data-act="sp-sign" data-slot="${slot}" data-id="${o.id}">Firmar</button>
        <button class="btn sm primary" data-act="sp-nego" data-slot="${slot}" data-id="${o.id}">Negociar</button></div></div>`;
  }
  function slotHtml(S, slot) {
    const cur = CM().sponsor(S, slot), def = CM().SLOTS[slot];
    if (cur) {
      const r = relOf(cur), ds = demandStatus(S, cur);
      return `<div class="spn-slot signed"><div class="spn-slot-head"><span class="spn-slot-name">${SHORT[slot]}</span><span class="tag ${cur.style === 'risky' ? 'exp' : 'new'}">Hasta ${cur.until}</span></div>
        <div class="spn-deal"><div class="grow spn-o-id">${plate(cur, 40)}<small>${esc(CM().SECTOR_NAME[cur.sector])} · ${CHAR[cur.style] || ''}</small></div>
          <div class="spn-pay num">${U.money(cur.weekly)}<small>/sem</small>${cur.winBonus ? `<small>+ ${U.money(cur.winBonus)}/victoria</small>` : ''}</div></div>
        <div class="spn-rel"><span class="rel-dot r-${r[2]}"></span><span>Relación: <b>${r[1]}</b>${ds ? ` · ${esc(ds)}` : ''}</span></div>${hotHtml(S, slot, cur)}</div>`;
    }
    const list = S.com.offers[slot] || [];
    const canAuct = list.length >= 2 && (S.com.auct || {})[slot] !== S.season;
    return `<div class="spn-slot free" id="spn-${slot}"><div class="spn-slot-head"><span class="spn-slot-name">${SHORT[slot]}</span><span class="tag exp">Libre</span>${NEED.includes(slot) && !S.week ? '<span class="tag warn">Antes de empezar</span>' : ''}</div>
      <p class="note">${list.length ? `${list.length === 1 ? 'Una marca quiere' : `${list.length} marcas quieren`} este espacio${slot === 'stadium' ? ' (el estadio llevará su nombre)' : ''}. Firma su oferta o negocia.` : 'Ahora mismo no hay marcas interesadas. Llegarán más en las próximas semanas.'}</p>
      <div class="spn-offers">${list.map(o => offerCard(S, slot, o)).join('')}</div>
      ${canAuct ? `<button class="btn sm ghost spn-auct" data-act="sp-auction" data-slot="${slot}">⚖️ Que pujen entre ellas</button>` : ''}</div>`;
  }
  function card(S) {
    migrate(S);
    const slots = Object.keys(CM().SLOTS);
    const signed = slots.filter(sl => CM().sponsor(S, sl)), weeklyT = U.sum(S.com.sponsors, s => s.weekly);
    const c = S.clubs[S.user];
    return `<section class="card span2 spn-card"><div class="card-head"><h2>Patrocinios</h2><span class="muted">${signed.length} de ${slots.length} · ${U.money(weeklyT)}/sem</span></div>
      ${tironHtml(S)}
      <div class="spn-hero"><div class="spn-shirt">${shirt(S)}</div>
        <div class="spn-side"><div class="spn-stadium"><small>Estadio</small><b>${esc(c.stadium || '—')}</b></div>
          <ul class="spn-mini">${slots.map(sl => { const s = CM().sponsor(S, sl); return `<li class="${s ? 'ok' : 'free'}"><span>${MINI[sl]}</span><b>${s ? esc(s.brand) : 'Libre'}</b></li>`; }).join('')}</ul></div></div>
      ${slots.map(sl => slotHtml(S, sl)).join('')}
      <p class="note mt">Las marcas sólidas pagan fijo y duran; las de objetivos pagan menos fijo y primas por ganar; las arriesgadas pagan más pero pueden quebrar. Al negociar, cada marca tiene un límite que no ves: si aprietas de más, se levanta de la mesa.</p></section>`;
  }

  // ------------------------------------------------------------ Hoja de negociación
  const UI = () => TL.UI;
  function negoHtml(S) {
    const N = UI().spn, list = S.com.offers[N.slot] || [], o = list.find(x => x.id === N.id);
    if (!o) return null;
    const d = DEM[o.dem || 'none'];
    const wk = F.roundMoney(o.weekly * N.mult * (N.drop ? 1 / (1 + d.prem) : 1));
    const total = wk * nW(S) * N.len;
    const pct = Math.round((N.mult - 1) * 100);
    return `<div class="sheet-head spn-n-head">${logo(o, 44)}<div class="grow"><h2>${esc(o.brand)}</h2><small class="muted">${esc(SHORT[N.slot])} · ${esc(CM().SECTOR_NAME[o.sector])}</small></div><button class="icon-btn" data-act="close-sheet" aria-label="Cerrar">${TL.ic ? TL.ic('x') : '×'}</button></div>
      <div class="spn-n-mood"><span>Su ánimo</span><b class="spn-mood p-${U.clamp(o.pat, 0, 5)}">${esc(patWord(o))}</b><span class="spn-pat">${Array.from({ length: o.pat0 || 3 }, (_, k) => `<i class="${k < o.pat ? 'on' : ''}"></i>`).join('')}</span></div>
      ${N.say ? `<div class="spn-n-say ${N.tone || ''}"><span>${logo(o, 26)}</span><p>«${esc(N.say)}»</p></div>` : ''}
      <div class="spn-n-offer"><small>Su oferta</small><b>${U.money(o.weekly)}/sem · ${o.len} temp.</b><small>${esc(d.n)}</small></div>${topHtml(S, o, N)}
      <div class="spn-n-row"><div class="grow"><b>Fijo por semana</b><small>${pct > 0 ? `Pides un ${pct}% más` : pct < 0 ? `Un ${-pct}% menos` : 'Lo que ofrecen'}</small></div>
        <div class="stepper"><button class="btn sm" data-act="sp-adj" data-k="mult" data-d="-0.05" aria-label="Menos">−</button><b class="num">${U.money(wk)}</b><button class="btn sm" data-act="sp-adj" data-k="mult" data-d="0.05" aria-label="Más">+</button></div></div>
      <div class="spn-n-row"><div class="grow"><b>Duración</b><small>${N.len === o.len ? 'La que prefieren' : `Prefieren ${o.len} temporada${o.len > 1 ? 's' : ''}`}</small></div>
        <div class="seg spn-len">${[1, 2, 3, 4].map(n => `<button class="${N.len === n ? 'on' : ''}" data-act="sp-adj" data-k="len" data-v="${n}">${n}</button>`).join('')}</div></div>
      ${o.dem && o.dem !== 'none' ? `<div class="spn-n-row"><div class="grow"><b>${d.ic} ${esc(d.n)}</b><small>${esc(demandText(S, o))}</small></div>
        <div class="seg spn-drop"><button class="${N.drop ? '' : 'on'}" data-act="sp-adj" data-k="drop" data-v="0">Aceptar</button><button class="${N.drop ? 'on' : ''}" data-act="sp-adj" data-k="drop" data-v="1">Quitarla</button></div></div>
        ${N.drop ? `<p class="note">Sin la condición pagan menos de base${d.prem ? '' : ''}, y les cuesta más decir que sí.</p>` : ''}` : ''}
      <div class="spn-n-sum"><span>Total del contrato</span><b class="num">${U.money(total)}</b></div>
      <div class="btn-row mt">${N.counter ? `<button class="btn" data-act="sp-counter">Aceptar ${U.money(F.roundMoney(o.weekly * N.counter))}</button>` : `<button class="btn" data-act="sp-sign" data-slot="${N.slot}" data-id="${o.id}">Firmar su oferta</button>`}
        <button class="btn primary" data-act="sp-prop">Proponer</button></div>`;
  }
  function openNego(S, slot, id) {
    const o = (S.com.offers[slot] || []).find(x => x.id === id);
    if (!o) return;
    UI().spn = { slot, id, mult: 1, len: o.len, drop: false, say: null, counter: null };
    redraw(S);
  }
  function redraw(S) {
    const h = negoHtml(S);
    if (!h) { UI().closeSheet && UI().closeSheet(); return; }
    UI().sheet(h, { keepScroll: true, onClose: () => { UI().spn = null; } });
  }
  function done(S, r, slot) {
    TL.UI.toast(r.msg, !r.ok);
    if (r.ok) { if (TL.SFX) { TL.SFX.coin && TL.SFX.coin(); TL.SFX.success && TL.SFX.success(); } if (TL.FX && TL.FX.confetti && slot === 'shirt') TL.FX.confetti(); }
    G().save();
    if (TL.UI.closeSheet) TL.UI.closeSheet();
    TL.UI.refresh();
    if (TL.Setup && TL.Setup.after) TL.Setup.after(S);
  }

  const A = TL.UI.actions;
  A['sp-sign'] = el => {
    const S = G().S, slot = el.dataset.slot, id = +el.dataset.id;
    done(S, sign(S, slot, id), slot);
  };
  A['sp-nego'] = el => openNego(G().S, el.dataset.slot, +el.dataset.id);
  A['sp-adj'] = el => {
    const S = G().S, N = UI().spn;
    if (!N) return;
    const k = el.dataset.k;
    if (k === 'mult') N.mult = Math.round(U.clamp(N.mult + +el.dataset.d, 0.8, 1.4) * 100) / 100;
    else if (k === 'len') N.len = +el.dataset.v;
    else if (k === 'drop') N.drop = el.dataset.v === '1';
    N.counter = null;
    redraw(S);
  };
  A['sp-prop'] = () => {
    const S = G().S, N = UI().spn;
    if (!N) return;
    const r = propose(S, N.slot, N.id, { mult: N.mult, len: N.len, drop: N.drop });
    if (r.gone) { TL.UI.toast(r.say || 'Se han ido', true); G().save(); TL.UI.closeSheet(); TL.UI.refresh(); return; }
    if (r.ok) { done(S, sign(S, N.slot, N.id, { mult: N.mult, len: N.len, drop: N.drop }), N.slot); return; }
    N.say = r.say; N.tone = r.counter ? 'mid' : 'bad'; N.counter = r.counter || null;
    if (TL.SFX && TL.SFX.error && r.no) TL.SFX.error();
    redraw(S);
  };
  A['sp-counter'] = () => {
    const S = G().S, N = UI().spn;
    if (!N || !N.counter) return;
    done(S, sign(S, N.slot, N.id, { mult: N.counter, len: N.len, drop: N.drop }), N.slot);
  };
  A['sp-auction'] = el => {
    const S = G().S, r = auction(S, el.dataset.slot);
    TL.UI.toast(r.msg, !r.ok);
    if (r.ok && TL.SFX && TL.SFX.coin) TL.SFX.coin();
    G().save(); TL.UI.refresh();
  };

  A['sp-hot'] = el => {
    const S = G().S, r = hotAnswer(S, el.dataset.slot, el.dataset.k);
    TL.UI.toast(r.msg, !r.ok);
    if (r.ok && el.dataset.k !== 'no' && TL.SFX) { TL.SFX.coin && TL.SFX.coin(); TL.SFX.success && TL.SFX.success(); }
    G().save(); TL.UI.refresh();
  };

  TL.Sponsors = { look, logo, decorate, migrate, sign, propose, auction, weekly, cupWin, seasonEnd, addRenewals, scandal, shirt, card, relOf, demandText, DEM, NEED, SHORT,
    hypeK, shopK, tironV, tironNow, tironOf, hotAnswer };
})();
