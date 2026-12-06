/* TOUCHLINE — las cloacas: la corrupción. Llega tarde (segunda temporada, js/unlock.js) y se paga cara.
 *
 * - Favores (data/game/cloacas.js), por escalones: la picaresca (un jamón, una avería oportuna), los sobres, los de
 *   arriba (árbitros, comités) y las cloacas de verdad (partidos, apuestas, fondos). Cuestan dinero, suben la sospecha
 *   y a veces dejan un cabo suelto. Cada favor (y cada contacto) te baja un poco más: se entra poco a poco.
 * - Lo tapado (desde los eventos): queda enterrado y puede salir cualquier semana.
 * - Sospecha (0-100, en palabras): baja sola cada semana, más deprisa si te estás quieto.
 * - Expediente: con mucha sospecha o varios cabos sueltos, alguien abre una investigación. Tres semanas hasta el
 *   veredicto, y una sola jugada: abogados, cabeza de turco, la trituradora o confesar.
 * - Veredicto (según las pruebas): ninguna, archivado; una o dos, multa; tres o cuatro, multa y tres puntos;
 *   cinco o más, inhabilitación. Los resultados tapan a medias: ganando, el palco
 *   aprieta la mitad (y con un caso muy gordo, te protege); perdiendo, nadie te tapa.
 * Todo en palabras: sin porcentajes. */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const W = () => TL.World;
  const D = () => window.TL_CLOACAS || { favores: [], resp: [], niveles: [], calor: [] };
  const esc = s => U.esc(String(s == null ? '' : s));
  const WEEKS = 60;                       // semanas por temporada para el reloj interno (sobra)
  const PRESCRIBE = 30;                   // un cabo suelto se olvida a las 30 semanas
  const INV_WEEKS = 3;                    // del expediente al veredicto
  const CONFESSION_FINE = 3;              // semanas de masa salarial
  const BOMB_LIFE = 80;                   // lo tapado deja de poder salir a las 80 semanas
  // Cuadrantes de los atlas de arriba abajo y de izquierda a derecha.
  const ART = Object.fromEntries([
    ['contactos', ['casa', 'jamon', 'concejal', 'famoso']],
    ['sobres', ['topo', 'periodista', 'negro', 'fiesta']],
    ['palcos', ['cuentas', 'arbitro', 'comite', 'alterne']],
    ['grandes-tratos', ['pacto', 'pelotazo', 'fondo', 'apuestas']],
    ['expediente', ['abogados', 'turco', 'trituradora', 'confesar']]
  ].flatMap(([atlas, ids]) => ids.map((id, i) => [id, {
    atlas, x: (i % 2) * 100, y: (i >> 1) * 100
  }])));

  const has = S => !TL.Unlock || TL.Unlock.has(S, 'cloacas');
  const on = S => !!(S && S.user != null && S.mode !== 'tour' && !S.fired && S.board && has(S));
  function st(S) {
    const z = S.clo || (S.clo = { heat: 0, cabos: [], n: 0, last: {}, inv: null, hist: [], past: [], seen: {} });
    if (!z.seen) z.seen = {};
    return z;
  }
  const abs = S => S.season * WEEKS + (S.week || 0);
  const fav = id => D().favores.find(f => f.id === id);
  const lvl = S => { const n = S.clo ? S.clo.n : 0, L = D().niveles; let k = 1; for (const x of L) if (n >= x.desde) k = x.n; return k; };
  const lvlInfo = S => D().niveles.find(x => x.n === lvl(S)) || {};
  const heatWord = h => (D().calor.find(x => h < x[0]) || [0, 'Te tienen cercado'])[1];
  const heatCls = h => (h < 15 ? 'ok' : h < 55 ? 'mid' : 'low');
  const NUM_M = ['ninguno', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  const NUM_F = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  const numM = n => NUM_M[n] || 'muchos', numF = n => NUM_F[n] || 'muchas';
  const weeksTxt = n => (n <= 1 ? 'la semana que viene' : `en ${numF(n)} semanas`);
  const riskWord = f => (f.cabo < 0.22 ? 'Bajo' : f.cabo < 0.36 ? 'Medio' : f.cabo < 0.5 ? 'Alto' : 'Muy alto');
  const bill = S => W().wageBill(S, S.user);
  const costOf = (S, f) => Math.round(bill(S) * (f.coste || 0));
  const nextMatch = S => (TL.Intel ? TL.Intel.next(S) : null);
  const keyOf = (S, opp) => `${S.season}:${S.week}:${opp}`;
  /** El sancionado de tu plantilla que más falta te hace. */
  const suspended = S => W().squad(S, S.user).filter(p => p.sus > 0).sort((a, b) => b.ovr - a.ovr)[0] || null;

  function fill(S, t, ex) {
    const nm = nextMatch(S), x = ex || {};
    return String(t || '').replace(/\{(\w+)\}/g, (m, k) => ({
      rival: x.rival || (nm ? S.clubs[nm.opp].name : 'el rival'), club: S.clubs[S.user].name, yo: S.manager || 'el míster',
      pres: 'El presidente', jug: x.jug || (suspended(S) ? suspended(S).short : 'un jugador tuyo'), saldo: x.saldo || '',
      quien: x.quien || '', o: S.gender === 'F' ? 'a' : 'o', quien_M: x.quien ? x.quien.charAt(0).toUpperCase() + x.quien.slice(1) : ''
    })[k] ?? m).replace(/\b([Dd])e el /g, '$1el ').replace(/\b([Aa]) el /g, '$1l ');
  }
  /** La directiva, apuntado en su hoja (y en la jornada que toca). */
  function board(S, d, t, w) {
    if (TL.Presion) TL.Presion.board(S, d, t, d > 0 ? 'up' : null, w);
    else S.board.conf = U.clamp(S.board.conf + d, 0, 100);
  }
  function fine(S, amt) {
    amt = Math.round(amt);
    S.clubs[S.user].cash -= amt;
    if (S.fin) S.fin.fines = (S.fin.fines || 0) + amt;
    return amt;
  }
  const signal = (S, sig) => { if (sig && TL.Persona) TL.Persona.signal(S, sig); };
  const news = (S, pair, ex, tone, cat) => { if (TL.News && pair) TL.News.add(S, cat || 'polemica', fill(S, pair[0], ex), fill(S, pair[1], ex), S.user, null, tone || 'neg'); };
  const mail = (S, t, b) => TL.Game.mail(S, t, b, 'board');
  /** Lo que tapan los resultados: ganando, la mitad; perdiendo, un poco más. */
  function cover(S) {
    const f = TL.Persona ? TL.Persona.form(S) : 'mid';
    return f === 'good' ? { k: 0.5, t: ' Ganas, y en el palco miran hacia otro lado.', f } : f === 'bad' ? { k: 1.5, t: ' Sin resultados, nadie te tapa.', f } : { k: 1, t: '', f };
  }
  function profe(S, key) {
    const z = st(S);
    if (z.seen[key] || !TL.Mentor || !TL.Mentor.on || !TL.Mentor.on()) return;
    z.seen[key] = 1;
    const t = (D().profe || {})[key];
    if (t) setTimeout(() => TL.Mentor.say([{ text: t, emo: 'worried' }], { dim: true }), 500);
  }

  // ------------------------------------------------------------ Favores
  /** ¿Por qué no se puede ahora? (null si se puede) */
  function block(S, f) {
    const z = st(S);
    if (f.nivel > lvl(S)) return 'Te faltan contactos';
    if (f.cd === 0 && z.last[f.id] === S.season) return 'Una vez por temporada';
    if (f.cd && z.last[f.id] != null) { const left = z.last[f.id] + f.cd - abs(S); if (left > 0) return `Otra vez ${weeksTxt(left)}`; }
    if (f.need === 'match' && !nextMatch(S)) return 'No hay partido a la vista';
    if (f.need === 'home' && !(nextMatch(S) && nextMatch(S).home)) return 'El próximo no es en casa';
    if (f.need === 'sus' && !suspended(S)) return 'Nadie tuyo está sancionado';
    if (S.clubs[S.user].cash < costOf(S, f)) return 'No hay dinero. Ni en la caja B';
    return null;
  }
  /** Hace un favor. Devuelve { ok, msg, cabo, scandal }. */
  function doFavor(S, id) {
    const f = fav(id);
    if (!on(S) || !f) return { ok: false, msg: 'Eso no se puede hacer.' };
    const why = block(S, f);
    if (why) return { ok: false, msg: why + '.' };
    const z = st(S), c = S.clubs[S.user], cost = costOf(S, f), fx = f.fx || {}, nm = nextMatch(S), L0 = lvl(S);
    const ex = { rival: nm ? S.clubs[nm.opp].name : null, jug: suspended(S) ? suspended(S).short : null };
    c.cash -= cost;
    if (S.fin && cost) S.fin.negro = (S.fin.negro || 0) + cost;   // «Sin factura», en las cuentas del club
    z.n++;
    z.last[f.id] = f.cd === 0 ? S.season : abs(S);
    const twice = z.inv ? 2 : 1;   // con un expediente abierto, todo cuenta el doble
    z.heat = U.clamp(z.heat + f.calor * twice, 0, 100);
    let extra = '';
    // Lo que te da
    if ((fx.ownK || fx.rivalK) && nm) {
      const key = keyOf(S, nm.opp), x = z.next && z.next.key === key ? z.next : (z.next = { key, own: 1, rival: 1 });
      if (fx.ownK) x.own *= fx.ownK;
      if (fx.rivalK) x.rival *= fx.rivalK;
    }
    if (fx.lock && nm && TL.Intel && TL.Coach) {
      const I = S.intel || (S.intel = {}), b = TL.Coach.lineup(S, nm.opp, S.user), d = c.rep - S.clubs[nm.opp].rep;
      I.lock = { key: keyOf(S, nm.opp), formation: b.formation, ids: b.ids.slice(), mentality: TL.Coach.mentality(S, nm.opp, -d / 2, !nm.home), topo: 1 };
      I.rep = null; I.plan = null;
      extra = ` Saldrán con ${b.formation} y mentalidad ${TL.Intel.MENT[I.lock.mentality]}. Lo tienes en el Panel.`;
    }
    if (fx.sala) { const ps = S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 }); ps.rep = U.clamp(ps.rep + fx.sala, 0, 100); }
    if (fx.board) board(S, fx.board, f.bt || 'Unas cuentas preciosas');
    if (fx.teamMor && TL.News && TL.News.fx) TL.News.fx.teamMor(S, fx.teamMor);
    if (fx.teamFit) for (const p of W().squad(S, S.user)) p.fit = U.clamp(p.fit + fx.teamFit, 30, 100);
    if (fx.fans && TL.News && TL.News.fx) TL.News.fx.fans(S, fx.fans);
    if (fx.tiron && S.com) { const t = S.com.tiron || (S.com.tiron = { v: 0, hot: {} }); t.v = U.clamp(t.v + fx.tiron, -1, 1.5); }
    if (fx.contactos) z.n += fx.contactos - 1;   // el favor ya cuenta uno
    if (fx.cash) { const v = Math.round(bill(S) * fx.cash), k = f.fin || 'terrenos'; c.cash += v; if (S.fin) S.fin[k] = (S.fin[k] || 0) + v; extra = ` Entran ${U.money(v)} en caja.`; }
    if (fx.unsus) { const p = suspended(S); if (p) p.sus = 0; }
    signal(S, f.sig);
    // Lo que puede dejar: un cabo suelto (y, con la sospecha alta, un escándalo)
    const cabo = Math.random() < Math.min(0.9, f.cabo * (z.inv ? 1.5 : 1));
    let scandal = false;
    if (cabo) {
      if (z.inv) z.inv.cabos++; else z.cabos.push({ id: f.id, t: abs(S) });
      scandal = Math.random() < Math.max(0, (z.heat - 45) / 110);
      if (scandal) {
        z.heat = U.clamp(z.heat + 8, 0, 100);
        news(S, (D().pillado || {})[f.id], ex);
        board(S, -2 * cover(S).k, 'Escándalo: ' + f.n.toLowerCase());
        signal(S, { polemista: 0.5 });
        // Lo de la noche espanta a las marcas más que unas cuentas raras
        if (f.sp && TL.Sponsors) extra += TL.Sponsors.scandal(S, f.sp * 0.6);
      }
    }
    z.hist.unshift({ id: f.id, a: abs(S), s: S.season, w: S.week, cabo });
    if (z.hist.length > 12) z.hist.length = 12;
    if (z.n === 1) profe(S, 'aviso');
    else if (z.heat >= 75) profe(S, 'hondo');
    const msg = fill(S, U.pick(f.ok), ex) + extra + (scandal ? ' Pero alguien se ha ido de la lengua: ya sale en las noticias.' : cabo ? ' Has dejado un cabo suelto.' : '') + stepDown(S, L0);
    TL.Game.save();
    return { ok: true, msg, cabo, scandal };
  }

  // ------------------------------------------------------------ El expediente
  function openInv(S) {
    const z = st(S), Dx = D(), quien = U.pick(Dx.quien);
    z.inv = { s: S.season, w: S.week, left: INV_WEEKS, cabos: z.cabos.length, resp: null, obst: 0, law: 0, quien };
    z.cabos = [];
    z.heat = U.clamp(z.heat + 10, 0, 100);
    news(S, U.pick(Dx.abre), { quien }, 'neg', 'club');
    mail(S, 'Te investigan', `${fill(S, '{quien_M}', { quien })} ha abierto expediente a ${S.clubs[S.user].name}. Pruebas en tu contra: ${numF(z.inv.cabos)}. El veredicto llega en ${numF(INV_WEEKS)} semanas, y antes puedes mover ficha una vez: entra en Club, Cloacas.`);
    signal(S, { chanchullo: 1 });
  }
  /** Una jugada por expediente. Devuelve { ok, msg }. */
  function respond(S, rid) {
    const z = st(S), inv = z.inv, r = (D().resp || []).find(x => x.id === rid), T = D().respOk || {};
    if (!on(S) || !inv || !r) return { ok: false, msg: 'No hay nada que hacer.' };
    if (inv.resp) return { ok: false, msg: 'Ya has movido ficha.' };
    const c = S.clubs[S.user];
    if (rid === 'abogados') {
      const cost = Math.round(bill(S) * r.coste);
      if (c.cash < cost) return { ok: false, msg: 'No hay dinero para un bufete así.' };
      c.cash -= cost; if (S.fin) S.fin.other = (S.fin.other || 0) + cost; inv.law = 1; inv.resp = rid;
      return { ok: true, msg: T.abogados };
    }
    if (rid === 'turco') {
      inv.cabos = Math.max(0, inv.cabos - 2); inv.resp = rid;
      if (TL.News && TL.News.fx) TL.News.fx.teamMor(S, -3);
      board(S, -2, 'Cabeza de turco: el director financiero');
      signal(S, { despota: 1, chanchullo: 1 });
      news(S, ['Dimite el director financiero de {club}', '«Motivos personales», dice el comunicado. En el club nadie le mira a los ojos al entrenador.'], null, 'neu', 'club');
      return { ok: true, msg: T.turco };
    }
    if (rid === 'trituradora') {
      inv.resp = rid;
      if (Math.random() < 0.55) { inv.cabos = 0; return { ok: true, msg: T.trituradoraOk }; }
      inv.cabos += 2; inv.obst = 1;
      z.heat = U.clamp(z.heat + 15, 0, 100);
      news(S, ['Pillados con la trituradora en {club}', 'La policía encuentra a medio club triturando papeles a las tres de la mañana. Lo llaman «obstrucción».']);
      signal(S, { chanchullo: 1, polemista: 0.5 });
      return { ok: true, msg: T.trituradoraKo };
    }
    if (rid === 'confesar') {
      const amt = fine(S, bill(S) * CONFESSION_FINE);
      board(S, -3 * cover(S).k, 'Confiesas: corrupción en el club');
      close(S, 'confesado', amt);
      z.heat = 0; z.cabos = [];
      signal(S, { chanchullero: -4, curante: 1 });
      return { ok: true, msg: `${T.confesar} Multa: ${U.money(amt)}.` };
    }
    return { ok: false, msg: 'Eso no se puede hacer.' };
  }
  /** Cierra el expediente con su noticia y su carta. */
  function close(S, v, amt, extra) {
    const z = st(S), V = (D().veredicto || {})[v], inv = z.inv;
    z.past.unshift({ s: S.season, w: S.week, v });
    if (z.past.length > 8) z.past.length = 8;
    z.inv = null;
    if (V) {
      news(S, V, { quien: inv && inv.quien }, v === 'archivado' ? 'neu' : 'neg', v === 'archivado' ? 'club' : 'polemica');
      const ex = { quien: inv && inv.quien };
      mail(S, fill(S, V[0], ex), fill(S, V[1], ex) + (amt ? ` Multa: ${U.money(amt)}.` : '') + (extra || ''));
    }
  }
  /** El veredicto, cuando se acaba el plazo. */
  function verdict(S) {
    const z = st(S), inv = z.inv, cv = cover(S), w = S.week - 1;
    const lv = inv.cabos + 2 * inv.obst - 2 * inv.law;   // abogados: dos escalones menos; pillado triturando: dos más
    if (lv <= 0) {
      z.heat = Math.max(0, z.heat - 25);
      board(S, 1, 'Caso archivado', w);
      signal(S, { chulo: 0.5 });
      return close(S, 'archivado');
    }
    if (lv <= 2) {
      const amt = fine(S, bill(S) * (lv + 2));
      z.heat = Math.max(0, z.heat - 15);
      board(S, -4 * cv.k, 'Multa por irregularidades', w);
      return close(S, 'multa', amt, cv.t);
    }
    if (lv <= 4) {
      const amt = fine(S, bill(S) * 5);
      z.heat = Math.max(0, z.heat - 20);
      if (TL.Presion) TL.Presion.sanction(S, S.user, 3);
      board(S, -8 * cv.k, 'Sanción por corrupción: tres puntos menos', w);
      if (TL.News && TL.News.fx) TL.News.fx.fans(S, -0.01);
      return close(S, 'puntos', amt, cv.t);
    }
    // Un caso muy gordo: si ganas y el palco aún te quiere, te protege; si no, a la calle
    const amt = fine(S, bill(S) * 8);
    if (cv.f === 'good' && S.board.conf >= 45) {
      z.heat = 40;
      if (TL.Presion) TL.Presion.sanction(S, S.user, 6);
      board(S, -12, 'Caso gordo: seis puntos menos', w);
      signal(S, { chanchullero: 2 });
      return close(S, 'protegido', amt);
    }
    close(S, 'fuera', amt);
    z.heat = 0; z.cabos = [];
    if (TL.Presion) TL.Presion.fire(S, 'Te inhabilitan por corrupción y el club, sin resultados que te protejan, te despide.');
  }

  // ------------------------------------------------------------ Lo que se tapa (desde los eventos: js/events.js, data/game/eventos-vida.js)
  /** Tapar algo (un positivo, una denuncia, unas fotos) no lo borra: lo deja enterrado, y puede salir. sev: 1 o 2. */
  function tapar(S, k, sev) {
    const z = st(S), B = z.bombs || (z.bombs = []), L0 = lvl(S);
    sev = sev || 1;
    B.push({ k, t: abs(S), sev });
    z.n++;
    z.heat = U.clamp(z.heat + 6 * sev, 0, 100);
    z.hist.unshift({ id: 'tapa:' + k, a: abs(S), s: S.season, w: S.week, cabo: false });
    if (z.hist.length > 12) z.hist.length = 12;
    signal(S, { chanchullero: sev });
    if (z.n === 1) profe(S, 'aviso');
    stepMail(S, L0);
  }
  /** Las buenas obras (y los buenos abogados) también enfrían. n > 0 baja la sospecha; n < 0 la sube. */
  function lavar(S, n) { const z = st(S); z.heat = U.clamp(z.heat - n, 0, 100); }
  /** Gente que conoces fuera del despacho: cuenta como favores hechos para abrir los siguientes. */
  function contactos(S, n) { const L0 = lvl(S); st(S).n += n; stepMail(S, L0); }
  /** Si con esto has bajado un escalón, te lo dicen (y el Profe también). */
  function stepDown(S, L0) {
    const L = lvl(S);
    if (L <= L0) return '';
    if (L > 1) profe(S, 'n' + L);
    const N = D().niveles.find(x => x.n === L) || {};
    return ' ' + ((D().subes || {})[L] || `Se abre «${N.w}».`);
  }
  function stepMail(S, L0) { const t = stepDown(S, L0); if (t) mail(S, 'Te conocen más', t.trim()); }
  const tapaInfo = id => { const k = String(id).slice(5), T = (D().estalla || {})[k]; return T ? { n: T.n } : null; };
  /** Cada semana, lo enterrado puede salir. Cuanta más sospecha, más gente escarbando. Se olvida a los dos años. */
  function bombs(S, A) {
    const z = st(S);
    if (!z.bombs || !z.bombs.length) return;
    z.bombs = z.bombs.filter(b => A - b.t < BOMB_LIFE);
    for (const b of z.bombs) {
      if (A - b.t < 2) continue;
      const p = (0.008 + z.heat / 6000) * (0.8 + 0.2 * b.sev);   // con sospecha media, sale una de cada dos
      if (Math.random() < p) { z.bombs = z.bombs.filter(x => x !== b); return boom(S, b); }
    }
  }
  function boom(S, b) {
    const z = st(S), cv = cover(S), Dx = D(), T = (Dx.estalla || {})[b.k] || (Dx.estalla || {}).otro;
    if (!T) return;
    news(S, T.news, null, 'neg', 'polemica');
    board(S, -5 * b.sev * cv.k, 'Sale a la luz: ' + T.n.toLowerCase());
    if (TL.News && TL.News.fx) TL.News.fx.fans(S, -0.004 * b.sev);
    if (S.prensaStats) S.prensaStats.rep = U.clamp((S.prensaStats.rep || 50) - 4 * b.sev, 0, 100);
    const sp = TL.Sponsors ? TL.Sponsors.scandal(S, 0.6 * b.sev) : '';
    z.heat = U.clamp(z.heat + 10 * b.sev, 0, 100);
    if (z.inv) z.inv.cabos++; else z.cabos.push({ id: 'tapa:' + b.k, t: abs(S) });
    mail(S, 'Sale lo que tapaste', fill(S, T.mail) + cv.t + sp);
    signal(S, { polemista: 0.5, chanchullero: 1 });
    if (b.sev >= 2 && !z.inv) openInv(S);
  }

  // ------------------------------------------------------------ Cada semana (después de la jornada de liga)
  function weekly(S) {
    if (!S.clo || !on(S)) return;
    const z = st(S), A = abs(S);
    // Se enfría sola; más deprisa si llevas un tiempo quieto
    const busy = z.hist.some(h => A - h.a < 4);
    z.heat = Math.max(0, z.heat - (busy ? 2 : 4));
    z.cabos = z.cabos.filter(c => A - c.t < PRESCRIBE);
    bombs(S, A);
    if (!on(S)) return;   // lo que estalla puede costarte el puesto
    if (z.next && (!nextMatch(S) || z.next.key !== keyOf(S, nextMatch(S).opp))) z.next = null;
    if (z.inv) { z.inv.left--; if (z.inv.left <= 0) verdict(S); return; }
    const n = z.cabos.length;
    if (z.heat < 30 && n < 2) return;
    const p = U.clamp((z.heat - 30) / 200 + (n >= 2 ? 0.05 * n : 0), 0, 0.45);
    if (Math.random() < p) openInv(S);
  }
  function newSeason(S) { if (S.clo) S.clo.next = null; }

  /** Lo que esto pesa en el partido (desde prensaBoost en js/engine.js). */
  function boost(S, clubId, isUser, oppId) {
    const z = S && S.clo;
    if (!z || !z.next || S.mode === 'tour' || S.user == null) return 1;
    const nm = nextMatch(S);
    if (!nm || z.next.key !== keyOf(S, nm.opp)) return 1;
    if (isUser && oppId === nm.opp) return z.next.own || 1;
    if (clubId === nm.opp && oppId === S.user) return z.next.rival || 1;
    return 1;
  }

  // ------------------------------------------------------------ Lo que se ve fuera
  /** La calle (Panel → Cómo te ven): con un expediente o mucha sospecha, eso es lo que se ve. */
  function street(S) {
    const z = S && S.clo;
    if (!z) return null;
    if (z.inv) return { w: 'Bajo sospecha', cls: 'low' };
    if (z.heat >= 55) return { w: 'Huele a sobre', cls: 'low' };
    return null;
  }
  /** Peligros para «Antes de jugar» y la hoja de la directiva. */
  function dangers(S) {
    const z = S && S.clo;
    if (!z || !z.inv || !on(S)) return [];
    const i = z.inv;
    return [{ ic: 'search', t: 'Te investigan', sub: `Veredicto ${weeksTxt(i.left)}. Pruebas en tu contra: ${numF(i.cabos + i.obst)}.${i.resp ? '' : ' Aún puedes mover ficha.'}`, act: 'data-act="go-cloacas"' }];
  }
  /** Para la fila de avisos: un expediente sin respuesta. */
  function notice(S) {
    const z = S && S.clo;
    return z && z.inv && !z.inv.resp && on(S) ? { id: `inv${z.inv.s}-${z.inv.w}` } : null;
  }

  // ------------------------------------------------------------ La pestaña (Club → Cloacas)
  function dealCard(S, deal, benefit, tags, action, risk = '') {
    const art = ART[deal.id];
    return `<article class="cl-deal">
      ${art ? `<div class="cl-deal-art cl-art-${art.atlas}" aria-hidden="true" style="--art-x:${art.x}%;--art-y:${art.y}%"></div>` : ''}
      <div class="cl-deal-body">
        <h3>${TL.ic(deal.ic)}${esc(fill(S, deal.n))}</h3>
        <p class="cl-story">${esc(fill(S, deal.d))}</p>
        <dl class="cl-effects">
          <div><dt>Beneficio</dt><dd>${esc(benefit)}</dd></div>
          ${risk ? `<div class="cl-risk"><dt>Contrapartida</dt><dd>${esc(risk)}</dd></div>` : ''}
        </dl>
        ${tags || action ? `<div class="cl-foot">${tags}${action}</div>` : ''}
      </div>
    </article>`;
  }

  function view(S) {
    const z = st(S), h = z.heat, c = S.clubs[S.user], Dx = D(), ic = TL.ic;
    const intro = `<details class="card span2 cl-intro"${!z.n && !z.inv && !z.hist.length ? ' open' : ''}>
      <summary>
        <span class="cl-intro-art" aria-hidden="true"><img src="assets/carrera/cloacas.webp" width="1160" height="653" alt="" decoding="async"></span>
        <span class="cl-intro-title">El sobre sin remite</span>
      </summary>
      <div class="cl-intro-text">
        <p>Llamas al número del sobre que dejaron en tu despacho. Te citan en un palco privado, con vistas al campo y dos vasos sobre la mesa. Quien te espera es de la directiva. «Cuando te juegues el puesto y los puntos no lleguen, un favor a tiempo puede darte una jornada más».</p>
        <p>Puedes levantarte y volver al campo. Si aceptas, cada favor te abre puertas y puede dejar un cabo suelto.</p>
      </div>
    </details>`;
    const lit = h <= 0 ? 0 : D().calor.findIndex(x => h < x[0]) + 1;
    const segs = [0, 1, 2, 3, 4].map(i => `<i class="${i < lit ? 'on' : ''}"></i>`).join('');
    const buried = (z.bombs || []).length ? `<p class="cl-buried">${ic('bomb')}<span>Cosas tapadas: <b>${numF(z.bombs.length)}</b>. Pueden salir cualquier semana, y antes cuanta más sospecha haya.</span></p>` : '';
    const meter = `<div class="card span2 cl-meter">
      <div class="cl-top"><span class="cl-tic ${heatCls(h)}">${ic('thermo')}</span>
        <div class="grow"><small>Sospecha</small><b class="cl-w ${heatCls(h)}">${heatWord(h)}</b></div>
        <div class="cl-bar ${heatCls(h)}" aria-hidden="true">${segs}</div></div>
      <div class="cl-facts"><span>Estás en <b>${esc(lvlInfo(S).w || '')}</b></span><span>Cabos sueltos <b>${numM(z.cabos.length)}</b></span><span>Caja <b>${U.money(c.cash)}</b></span></div>${buried}
      <p class="note">Lo que pasa aquí no sale en ningún informe. Hasta que sale. La sospecha baja sola si te estás quieto, y los cabos sueltos se olvidan con el tiempo.</p>
    </div>`;
    let inv = '';
    if (z.inv) {
      const i = z.inv;
      const responseCard = r => {
        const cost = Math.round(bill(S) * (r.coste || 0)), poor = cost > c.cash && cost > 0;
        const price = r.id === 'confesar' ? `Multa: ${U.money(Math.round(bill(S) * CONFESSION_FINE))}` : cost ? `Coste: ${U.money(cost)}` : 'Sin coste directo';
        const status = i.resp ? '' : poor ? '<span class="cl-why">No hay dinero para un bufete así.</span>'
          : `<button class="btn sm" data-act="clo-resp" data-id="${r.id}">Elegir respuesta</button>`;
        return dealCard(S, r, r.ef, `<span class="cl-tags"><span>${esc(price)}</span></span>`, status, r.risk);
      };
      const selected = Dx.resp.find(r => r.id === i.resp);
      const resp = i.resp ? `<p class="cl-done">${ic('check')}<span>Ya has movido ficha. Ahora toca esperar.</span></p>
        ${selected ? `<div class="cl-deals">${responseCard(selected)}</div>` : ''}`
        : `<div class="cl-deals">${Dx.resp.map(responseCard).join('')}</div>`;
      inv = `<div class="card span2 cl-inv"><h2>${ic('search')} Expediente abierto</h2>
        <p>Te investiga ${esc(i.quien)}. Veredicto ${weeksTxt(i.left)}. Pruebas en tu contra: <b>${numF(i.cabos + i.obst)}</b>.</p>${resp}</div>`;
    }
    const L = lvl(S);
    const favCard = f => {
      const why = block(S, f), cost = costOf(S, f);
      const btn = why ? `<span class="cl-why">${esc(why)}</span>` : `<button class="btn sm" data-act="clo-do" data-id="${f.id}">Hacerlo</button>`;
      const earned = f.fx.cash ? U.money(Math.round(bill(S) * f.fx.cash)) : '';
      return dealCard(S, f, fill(S, f.ef, { saldo: earned }),
        `<span class="cl-tags"><span>Riesgo: ${riskWord(f)}</span><span>${cost ? `Coste: ${U.money(cost)}` : 'Gratis'}</span></span>`, btn, f.risk);
    };
    // Los escalones, de arriba abajo: los que ya conoces y, cerrado, el siguiente
    const groups = Dx.niveles.filter(t => t.n <= L + 1).map(t => {
      const fs = Dx.favores.filter(f => f.nivel === t.n);
      if (!fs.length) return '';
      if (t.n > L) {
        const left = t.desde - z.n;
        return `<div class="card span2 cl-g cl-next"><h2>${ic('lock')} ${esc(t.w)}</h2>
          <p class="note">${left <= 2 ? 'Te falta poco' : 'Te falta bastante'}: aún no te conocen lo bastante. Cada favor, y cada contacto, te acerca.</p>
          <details class="cl-preview"><summary>Ver los favores del siguiente escalón</summary><div class="cl-deals">${fs.map(favCard).join('')}</div></details></div>`;
      }
      return `<div class="card span2 cl-g"><h2>${ic(t.ic)} ${esc(t.w)}</h2>${t.d ? `<p class="note">${esc(t.d)}</p>` : ''}<div class="cl-deals cl-favs">${fs.map(favCard).join('')}</div></div>`;
    }).join('');
    const hist = z.hist.length ? `<div class="card span2 cl-hist"><h2>Lo que has hecho</h2>${z.hist.slice(0, 6).map(x => {
      const f = fav(x.id) || tapaInfo(x.id), ago = S.season === x.s ? (S.week - x.w <= 0 ? 'Esta semana' : S.week - x.w === 1 ? 'La semana pasada' : `Hace ${numF(S.week - x.w)} semanas`) : 'La temporada pasada';
      return `<div class="why-row"><span>${f ? esc(f.n) : ''}${x.cabo ? ' <i class="cl-cabo">cabo suelto</i>' : ''}</span><b>${ago}</b></div>`; }).join('')}</div>` : '';
    return `<div class="grid two cl">${z.inv ? meter + inv + intro : intro + meter}${groups}${hist}</div>`;
  }

  const A = TL.UI && TL.UI.actions;
  if (A) {
    A['clo-do'] = el => {
      const S = TL.Game.S, r = doFavor(S, el.dataset.id);
      TL.UI.toast(r.msg);
      if (r.ok && TL.SFX && TL.SFX.click) TL.SFX.click();
      TL.UI.refresh();
    };
    A['clo-resp'] = el => {
      const S = TL.Game.S, r = respond(S, el.dataset.id);
      TL.UI.toast(r.msg);
      TL.Game.save();
      TL.UI.refresh();
    };
    A['go-cloacas'] = () => { TL.UI.tab = 'club'; TL.UI.clubTab = 'cloacas'; TL.UI.render(false); };
  }

  TL.Cloacas = { on, st, view, doFavor, respond, weekly, newSeason, boost, street, dangers, notice, heatWord, block, tapar, lavar, contactos, lvl, _verdict: verdict, _open: openInv, _boom: boom };
})();
