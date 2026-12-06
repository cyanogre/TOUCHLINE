/* TOUCHLINE — las cloacas: la corrupción. Llega tarde (segunda temporada, js/unlock.js) y se paga cara.
 *
 * - La puerta: nadie entra solo. A partir de la jornada 8 de la segunda temporada, alguien intenta untarte (un agente,
 *   un constructor, un sobre sin remite: eventos de data/game/eventos-vida.js). Si te dejas, se abren las cloacas; si no,
 *   lo intenta otro más adelante (y si lo denuncias, tarda más).
 * - Favores (data/game/cloacas.js), por escalones: la picaresca (un jamón, una avería oportuna), los sobres, los de
 *   arriba (árbitros, comités) y las cloacas de verdad (partidos, apuestas, fondos). Cuestan dinero, suben la sospecha
 *   y a veces dejan un cabo suelto. Bajar no se compra a base de favores: cuando te conocen lo bastante (favores y
 *   contactos) y ha pasado un tiempo desde el último escalón, alguien te lo ofrece, y tú decides.
 * - Lo tapado (desde los eventos): queda enterrado y puede salir cualquier semana.
 * - Sospecha (0-100, en palabras): baja sola cada semana, más deprisa si te estás quieto.
 * - Expediente: con mucha sospecha o varios cabos sueltos, alguien abre una investigación. Tres semanas hasta el
 *   veredicto, y una sola jugada: abogados, cabeza de turco, la trituradora o confesar.
 * - Veredicto (según las pruebas): ninguna, archivado; una o dos, multa; tres o cuatro, multa y tres puntos;
 *   cinco o más, inhabilitación. Los resultados tapan a medias: ganando, el palco
 *   aprieta la mitad (y con un caso muy gordo, te protege); perdiendo, nadie te tapa.
 * La pestaña: una introducción la primera vez (el palco, lo que te ofrecen y lo que te juegas), la sospecha con lo que te
 *   puede pasar hoy (riesgo de expediente, cabos sueltos y el veredicto que saldría) y cada favor en una fila que abre su
 *   hoja: lo que ganas, lo que pagas y lo que arriesgas. Al hacerlo, la misma hoja cuenta lo que ha pasado.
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
  ART.terciopelo = Object.assign({}, ART.alterne, { tx: 100 });   // la misma sala; la miniatura, hacia el pasillo de los reservados

  const has = S => !TL.Unlock || TL.Unlock.has(S, 'cloacas');
  const on = S => !!(S && S.user != null && S.mode !== 'tour' && !S.fired && S.board && has(S));
  function st(S) {
    const z = S.clo || (S.clo = { heat: 0, cabos: [], n: 0, last: {}, inv: null, hist: [], past: [], seen: {}, intro: 0 });
    if (!z.seen) z.seen = {};
    if (z.lv == null) z.lv = legacyLv(z.n || 0);
    return z;
  }
  const abs = S => S.season * WEEKS + (S.week || 0);
  const fav = id => D().favores.find(f => f.id === id);
  /** El escalón de las partidas de antes (salía de los favores hechos). */
  function legacyLv(n) { let k = 1; for (const x of D().niveles) if (n >= x.desde) k = x.n; return k; }
  const lvl = S => (S.clo ? (S.clo.lv != null ? S.clo.lv : legacyLv(S.clo.n || 0)) : 1);
  const STEP_GAP = 6;                     // semanas como poco entre un escalón y la oferta del siguiente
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
    })[k] ?? m).replace(/(^|\s)([Dd])e el /g, '$1$2el ').replace(/(^|\s)([Aa]) el /g, '$1$2l ');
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

  // ------------------------------------------------------------ Historias (data/game/cloacas.js, C.historias)
  // Lo que no se compra: un favor (empieza) arranca una historia de eventos encadenados (data/game/eventos-vida.js) y,
  // si la sigues hasta el final, se abre otro favor (pide). z.tales[k]: { ev, at } en marcha · { fin, s } cerrada · { done } acabada.
  const STORY_BLOCK = 'Te lo tienen que ofrecer';
  const tales = S => st(S).tales || (st(S).tales = {});
  function startStory(S, k) {
    const H = (D().historias || {})[k], t = tales(S)[k];
    if (!H || (st(S).unl || {})[k] || (t && !t.fin) || (t && t.fin && t.s === S.season)) return;
    tales(S)[k] = { ev: H.empieza, at: abs(S) + 1 };
  }
  /** Desde los eventos: x = [historia, siguiente evento, semanas] o [historia, 'fin']. */
  function story(S, x) {
    if (!Array.isArray(x)) return;
    const T = tales(S);
    if (x[1] === 'fin') T[x[0]] = { fin: 1, s: S.season };
    else T[x[0]] = { ev: x[1], at: abs(S) + (x[2] || 1) };
  }
  /** Desde los eventos: se abre el favor de la historia k. Devuelve su nombre. */
  function unlockFav(S, k) {
    const z = st(S);
    (z.unl || (z.unl = {}))[k] = 1;
    tales(S)[k] = { done: 1 };
    profe(S, k);
    const f = D().favores.find(x => x.pide === k);
    return f ? f.n : '';
  }
  /** Cada semana: el paso que toca se encola en el calendario (y se vuelve a encolar si cambia la temporada). */
  function storyTick(S) {
    if (!TL.Events || !TL.Events.queue) return;
    const T = st(S).tales || {}, A = abs(S);
    for (const k in T) if (T[k].ev && A >= T[k].at) TL.Events.queue(S, T[k].ev, U.int(1, 3));
  }
  /** La pista de un favor que pide historia, según vaya. */
  function storyHint(S, f) {
    const H = (D().historias || {})[f.pide] || {}, t = (st(S).tales || {})[f.pide];
    return !t || (t.fin && t.s !== S.season) ? H.pista : t.ev ? H.curso : H.cerrada;
  }

  // ------------------------------------------------------------ Favores
  /** ¿Por qué no se puede ahora? (null si se puede) */
  function block(S, f) {
    const z = st(S);
    if (f.nivel > lvl(S)) return 'Te faltan contactos';
    if (f.pide && !(z.unl || {})[f.pide]) return STORY_BLOCK;
    if (f.cd === 0 && z.last[f.id] === S.season) return 'Una vez por temporada';
    if (f.cd && z.last[f.id] != null) { const left = z.last[f.id] + f.cd - abs(S); if (left > 0) return `Otra vez ${weeksTxt(left)}`; }
    if (f.need === 'match' && !nextMatch(S)) return 'No hay partido a la vista';
    if (f.need === 'home' && !(nextMatch(S) && nextMatch(S).home)) return 'El próximo no es en casa';
    if (f.need === 'sus' && !suspended(S)) return 'Nadie tuyo está sancionado';
    if (S.clubs[S.user].cash < costOf(S, f)) return 'No hay dinero. Ni en la caja B';
    return null;
  }
  /** Hace un favor. Devuelve { ok, msg, line (lo que ha pasado), step (si bajas de escalón), cabo, scandal }. */
  function doFavor(S, id) {
    const f = fav(id);
    if (!on(S) || !f) return { ok: false, msg: 'Eso no se puede hacer.' };
    const why = block(S, f);
    if (why) return { ok: false, msg: why + '.' };
    const z = st(S), c = S.clubs[S.user], cost = costOf(S, f), fx = f.fx || {}, nm = nextMatch(S), n0 = z.n;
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
    if (f.empieza) startStory(S, f.empieza);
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
    const line = fill(S, U.pick(f.ok), ex) + extra, step = known(S, n0);
    const msg = line + (scandal ? ' Pero alguien se ha ido de la lengua: ya sale en las noticias.' : cabo ? ' Has dejado un cabo suelto.' : '') + step;
    TL.Game.save();
    return { ok: true, msg, line, step: step.trim(), cabo, scandal };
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
    const z = st(S), B = z.bombs || (z.bombs = []), n0 = z.n;
    sev = sev || 1;
    B.push({ k, t: abs(S), sev });
    z.n++;
    z.heat = U.clamp(z.heat + 6 * sev, 0, 100);
    z.hist.unshift({ id: 'tapa:' + k, a: abs(S), s: S.season, w: S.week, cabo: false });
    if (z.hist.length > 12) z.hist.length = 12;
    signal(S, { chanchullero: sev });
    if (z.n === 1) profe(S, 'aviso');
    knownMail(S, n0);
  }
  /** Las buenas obras (y los buenos abogados) también enfrían. n > 0 baja la sospecha; n < 0 la sube. */
  function lavar(S, n) { const z = st(S); z.heat = U.clamp(z.heat - n, 0, 100); }
  /** Gente que conoces fuera del despacho: cuenta como favores hechos para abrir los siguientes. */
  function contactos(S, n) { const z = st(S), n0 = z.n; z.n += n; knownMail(S, n0); }
  /** Si con esto ya te conocen lo bastante para el siguiente escalón, te lo dicen: alguien llamará. */
  function known(S, n0) {
    const N = D().niveles.find(x => x.n === lvl(S) + 1), n = st(S).n;
    return N && n0 < N.desde && n >= N.desde ? 'Ya te conocen en ciertos sitios. Alguien te llamará.' : '';
  }
  function knownMail(S, n0) { const t = known(S, n0); if (t) mail(S, 'Te conocen más', t); }

  // ------------------------------------------------------------ La puerta y los escalones (eventos de data/game/eventos-vida.js)
  const DOOR = ['clo_unte_agente', 'clo_unte_comida', 'clo_unte_sobre'];
  /** Un suplente que no juega: el que le interesa al agente. */
  const bench = S => { const sq = W().squad(S, S.user).filter(p => p.inj <= 0 && !p.away && p.age <= 30).sort((a, b) => b.ovr - a.ovr); return sq.length > 14 ? U.pick(sq.slice(13)) : null; };
  /** Cada semana, con las cloacas cerradas: ¿toca que alguien intente untarte? */
  function knock(S) {
    if (!S || S.user == null || S.mode === 'tour' || S.fired || !S.board || !S.unlock || has(S) || !TL.Events || !TL.Events.queue) return;
    if (TL.Unlock && !TL.Unlock.has(S, 'eventos')) return;
    const sn = S.season - S.unlock.start + 1;
    if (sn < 2 || (sn === 2 && (S.week || 0) < 8)) return;   // como poco, en la jornada 8 de la segunda temporada
    const z = st(S), d = z.door || (z.door = { n: 0, next: 0 });
    if (d.in || abs(S) < d.next) return;
    let id = d.n < DOOR.length ? DOOR[d.n] : U.pick(DOOR), pid = null;
    if (id === 'clo_unte_agente') { const p = bench(S); if (p) pid = p.id; else id = 'clo_unte_comida'; }
    TL.Events.queue(S, id, U.int(1, 4), pid);
  }
  /** Desde los eventos: 'si' te dejas untar · 'no' lo devuelves · 'denuncia' lo denuncias. Devuelve la etiqueta. */
  function answerDoor(S, x) {
    const z = st(S), d = z.door || (z.door = { n: 0, next: 0 });
    if (x === 'si') {
      d.in = 1; z.lv = Math.max(1, z.lv || 1); z.lvAt = abs(S);
      if (TL.Unlock && TL.Unlock.grantEarly) TL.Unlock.grantEarly(S, 'cloacas');
      return 'Se abren las Cloacas (Club)';
    }
    d.n++;
    d.next = abs(S) + (x === 'denuncia' ? U.int(24, 32) : U.int(10, 14));
    return x === 'denuncia' ? 'Tardarán en volver a intentarlo' : 'Volverán a intentarlo';
  }
  /** Con las cloacas abiertas: si ya te conocen y ha pasado un tiempo, alguien te ofrece bajar un escalón. */
  function offerTick(S) {
    const z = st(S), N = D().niveles.find(x => x.n === lvl(S) + 1), A = abs(S);
    if (!N || z.n < N.desde || A < (z.lvAt || 0) + STEP_GAP || A < (z.offerAt || 0) || !TL.Events || !TL.Events.queue) return;
    TL.Events.queue(S, 'clo_baja_' + N.n, U.int(1, 4));
  }
  /** Desde los eventos: L > 0 aceptas bajar a ese escalón · 0 dices que no (te lo volverán a ofrecer). */
  function stepTo(S, L) {
    const z = st(S);
    if (!L) { z.offerAt = abs(S) + U.int(6, 10); return 'Te lo volverán a ofrecer'; }
    if (L <= lvl(S)) return '';
    z.lv = L; z.lvAt = abs(S);
    profe(S, 'n' + L);
    const N = D().niveles.find(x => x.n === L) || {};
    return `Se abre «${N.w}» en las Cloacas`;
  }
  /** En palabras: cuándo llega el siguiente escalón. */
  function nextTxt(S) {
    const z = st(S), N = D().niveles.find(x => x.n === lvl(S) + 1), A = abs(S);
    if (!N) return 'Más abajo no hay nada.';
    if (z.n < N.desde) return `${N.desde - z.n <= 2 ? 'Te falta poco' : 'Te falta bastante'} para que te conozcan en «${N.w}». Cada favor, y cada contacto, te acerca.`;
    if (A < (z.offerAt || 0)) return `Dijiste que no. Volverán a ofrecerte «${N.w}» más adelante.`;
    if (A < (z.lvAt || 0) + STEP_GAP) return `Ya te conocen. Alguien te ofrecerá «${N.w}» dentro de un tiempo: aquí no se baja de golpe.`;
    return `Ya te conocen. Alguien te ofrecerá «${N.w}» cualquier día: si te dejas, bajas.`;
  }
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
    knock(S);
    if (!S.clo || !on(S)) return;
    const z = st(S), A = abs(S);
    // Se enfría sola; más deprisa si llevas un tiempo quieto
    const busy = z.hist.some(h => A - h.a < 4);
    z.heat = Math.max(0, z.heat - (busy ? 2 : 4));
    z.cabos = z.cabos.filter(c => A - c.t < PRESCRIBE);
    bombs(S, A);
    if (!on(S)) return;   // lo que estalla puede costarte el puesto
    storyTick(S);
    offerTick(S);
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
  // Todo en palabras: cuánto sube la sospecha, cada cuánto queda un cabo suelto, el riesgo de expediente y el veredicto.
  const heatUp = c => (c <= 3 ? 'Sube poco' : c <= 10 ? 'Sube bastante' : c <= 20 ? 'Sube mucho' : 'Se dispara');
  const heatUpCls = c => (c <= 3 ? 'ok' : c <= 10 ? 'mid' : 'low');
  const trail = p => (p < 0.18 ? 'Rara vez' : p < 0.3 ? 'A veces' : p < 0.42 ? 'A menudo' : 'Muy a menudo');
  const trailCls = p => (p < 0.18 ? 'ok' : p < 0.3 ? 'mid' : 'low');
  /** La misma cuenta que weekly: lo que cuesta que alguien abra un expediente una semana cualquiera. */
  const invP = (h, n) => (h < 30 && n < 2 ? 0 : U.clamp((h - 30) / 200 + (n >= 2 ? 0.05 * n : 0), 0, 0.45));
  const invWord = p => (p <= 0 ? 'Ninguno por ahora' : p < 0.06 ? 'Bajo' : p < 0.15 ? 'Medio' : p < 0.3 ? 'Alto' : 'Muy alto');
  const invCls = p => (p <= 0 ? 'ok' : p < 0.15 ? 'mid' : 'low');
  const STEPS = ['Archivado', 'Multa', 'Tres puntos menos', 'Inhabilitación'];
  const stepOf = lv => (lv <= 0 ? 0 : lv <= 2 ? 1 : lv <= 4 ? 2 : 3);
  const invLv = i => i.cabos + 2 * i.obst - 2 * i.law;
  const favWord = (S, k) => { const F = S.gender === 'F'; return { chanchullo: F ? 'chanchullera' : 'chanchullero', juerguista: 'juerguista', ligon: F ? 'ligona' : 'ligón' }[k]; };
  /** El veredicto que saldría con estas pruebas, en una frase. */
  function outcome(S, lv) {
    const b = bill(S), k = stepOf(lv);
    if (k === 0) return 'Sin pruebas, se archiva y la sospecha baja.';
    if (k === 1) return `Multa de ${U.money(Math.round(b * (lv + 2)))} y la directiva se enfada.`;
    if (k === 2) return `Multa de ${U.money(Math.round(b * 5))}, tres puntos menos y la directiva, muy enfadada.`;
    return cover(S).f === 'good' && S.board.conf >= 45
      ? `Te salvan los resultados: seis puntos menos y una multa de ${U.money(Math.round(b * 8))}, pero sigues.`
      : 'Inhabilitación y despido: se acaba tu etapa en el club.';
  }
  /** La escalera del veredicto, con el escalón que toca marcado. */
  function ladder(S, lv, title) {
    const k = stepOf(lv);
    return `<div class="cl-ladder"><p class="cl-ladder-t">${esc(title)}<b>${lv > 0 ? `Pruebas: ${numF(lv)}` : 'Sin pruebas'}</b></p>
      <ol>${STEPS.map((s, i) => `<li class="s${i}${i === k ? ' on' : ''}"${i === k ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>
      <p class="cl-ladder-d">${esc(outcome(S, lv))}</p></div>`;
  }
  /** Una fila de la ficha: lo que es, cómo está (en color) y por qué. */
  const fact = (k, v, cls, sub) => `<div class="cl-fact"><span>${k}</span><b class="${cls || ''}">${esc(String(v).charAt(0).toUpperCase() + String(v).slice(1))}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const art = (id, cls) => { const a = ART[id]; return a ? `<span class="${cls} cl-art-${a.atlas}" style="--art-x:${a.x}%;--art-y:${a.y}%${a.tx != null ? `;--tx:${a.tx}%` : ''}" aria-hidden="true"><i></i></span>` : ''; };
  /** Cómo funciona, de un vistazo (en la introducción y, plegado, debajo de la sospecha). */
  const how = () => `<ol class="cl-how">
      <li>${TL.ic('sobre')}<p><b>Haces un favor.</b> Pagas sin factura y ganas algo: un partido más fácil, dinero, moral, contactos.</p></li>
      <li>${TL.ic('thermo')}<p><b>Sube la sospecha.</b> Baja sola cada semana, y más deprisa si te estás quieto.</p></li>
      <li>${TL.ic('huella')}<p><b>A veces queda un cabo suelto.</b> Es una prueba contra ti. Se olvida a las treinta semanas.</p></li>
      <li>${TL.ic('search')}<p><b>Alguien abre un expediente.</b> Pasa con mucha sospecha o con dos cabos sueltos. Tres semanas después llega el veredicto: cuantas más pruebas, peor. Antes puedes mover ficha una vez.</p></li>
    </ol>
    <p class="note cl-how-note">Los resultados te tapan a medias: ganando, el palco aprieta la mitad; perdiendo, nadie te tapa.</p>`;

  function welcome() {
    return `<section class="card span2 cl-welcome">
      <div class="cl-intro">${TL.Cine.scene('cloacas')}</div>
      <div class="cl-welcome-body">
        <h2>Ya estás dentro</h2>
        <p class="cl-lede">Te quedaste el sobre, y eso no se olvida. Esa misma noche te citan en un palco privado: vistas al campo, dos vasos sobre la mesa y alguien de la casa que no dice su cargo. «Cuando los puntos no lleguen, un favor a tiempo puede darte una jornada más».</p>
        <p class="cl-lede">Se empieza por poco: un jamón, unas entradas, una avería oportuna. Más abajo no se baja pagando: cuando te conozcan lo bastante, alguien vendrá a ofrecértelo.</p>
        <div class="cl-terms">
          <div class="cl-gain"><h3>${TL.ic('arrow-up')}Lo que te ofrecen</h3><ul>
            <li>Partidos más fáciles: el campo a tu manera, un detalle con el árbitro, un rival que se deja.</li>
            <li>El once exacto del rival antes de jugar.</li>
            <li>Dinero que no sale en ningún papel y una directiva más contenta.</li>
            <li>Moral en el vestuario, una prensa amable y sanciones que desaparecen.</li></ul></div>
          <div class="cl-lose"><h3>${TL.ic('arrow-down')}Lo que te juegas</h3><ul>
            <li>Cada favor se paga de la caja, sin factura, y sube la sospecha.</li>
            <li>Algunos dejan un cabo suelto: una prueba contra ti.</li>
            <li>Un expediente acaba en multa, en puntos menos o en inhabilitación y despido.</li>
            <li>Si sale en las noticias: la directiva, la afición y las marcas.</li></ul></div>
        </div>
        <h3 class="cl-h3">Cómo funciona</h3>
        <div class="cl-how-box">${how()}</div>
        <div class="btn-row mt"><button class="btn cl-go" data-act="clo-intro">Escuchar la oferta</button><button class="btn ghost" data-act="clo-leave">Levantarse</button></div>
      </div>
    </section>`;
  }

  /** La ficha de arriba: la sospecha y lo que te puede pasar, en palabras. */
  function situation(S) {
    const z = st(S), h = z.heat, n = z.cabos.length, A = abs(S), ic = TL.ic;
    const lit = h <= 0 ? 0 : D().calor.findIndex(x => h < x[0]) + 1;
    const segs = [0, 1, 2, 3, 4].map(i => `<i class="${i < lit ? 'on' : ''}"></i>`).join('');
    const p = invP(h, n), L = lvl(S), N = D().niveles.find(x => x.n === L + 1), cv = cover(S), B = (z.bombs || []).length;
    const oldest = n ? Math.max(1, PRESCRIBE - (A - Math.min(...z.cabos.map(c => c.t)))) : 0;
    const facts = [
      z.inv ? fact('Riesgo de expediente', 'Ya te investigan', 'low', `El veredicto llega ${weeksTxt(z.inv.left)}.`)
        : fact('Riesgo de expediente', invWord(p), invCls(p), p <= 0 ? 'Con poca sospecha y menos de dos cabos sueltos, nadie se mueve.' : 'Cualquier semana pueden abrirte uno. Cuanta más sospecha, antes.'),
      z.inv ? '' : fact('Cabos sueltos', n ? numM(n) : 'Ninguno', n >= 2 ? 'low' : n ? 'mid' : 'ok', n ? `Cada uno es una prueba. El más viejo se olvida ${oldest > 10 ? 'dentro de unos meses' : weeksTxt(oldest)}.` : 'No hay pruebas contra ti.'),
      B ? fact('Cosas tapadas', numF(B), 'low', 'Pueden salir cualquier semana, y antes cuanta más sospecha haya.') : '',
      fact('Tus resultados', cv.f === 'good' ? 'Te cubren' : cv.f === 'bad' ? 'Nadie te cubre' : 'Lo justo', cv.f === 'good' ? 'ok' : cv.f === 'bad' ? 'low' : 'mid',
        cv.f === 'good' ? 'Ganando, lo que salga dolerá la mitad en el palco.' : cv.f === 'bad' ? 'Perdiendo, lo que salga dolerá más.' : 'Ni te tapan ni te hunden.'),
      ...Object.keys(z.tales || {}).filter(k => z.tales[k].ev).map(k => fact('Una historia', ((D().historias || {})[k] || {}).n || 'En marcha', 'mid', esc(((D().historias || {})[k] || {}).curso || ''))),
      fact('Escalón', lvlInfo(S).w || '', '', esc(nextTxt(S)))
    ].join('');
    return `<section class="card span2 cl-meter">
      <div class="cl-top"><span class="cl-tic ${heatCls(h)}">${ic('thermo')}</span>
        <div class="grow"><span class="cl-k">Sospecha</span><b class="cl-w ${heatCls(h)}">${heatWord(h)}</b></div>
        <div class="cl-bar ${heatCls(h)}" aria-hidden="true">${segs}</div></div>
      <div class="cl-facts">${facts}</div>
      ${z.inv ? '' : ladder(S, n, 'Si te investigaran hoy')}
      <details class="cl-more"><summary>Cómo funciona</summary>${how()}<button class="btn sm ghost" data-act="clo-intro-again">Volver a ver la introducción</button></details>
    </section>`;
  }

  const priceOf = (S, f) => { const c = costOf(S, f); return c ? `Cuesta ${U.money(c)}` : 'Gratis'; };
  function favRow(S, f) {
    const z = st(S), why = block(S, f), k = z.inv ? 2 : 1, m = z.inv ? 1.5 : 1;
    const earned = f.fx.cash ? U.money(Math.round(bill(S) * f.fx.cash)) : '';
    return `<button class="cl-row${why && f.nivel <= lvl(S) ? ' off' : ''}" data-act="clo-fav" data-id="${f.id}">
      ${art(f.id, 'cl-thumb')}
      <span class="cl-row-main"><span class="cl-row-top"><b>${esc(fill(S, f.n))}</b><em>${esc(priceOf(S, f))}</em></span>
        <span class="cl-row-ef">${esc(fill(S, f.ef, { saldo: earned }))}</span>
        <span class="cl-chips"><span class="cl-chip ${heatUpCls(f.calor * k)}">Sospecha: ${heatUp(f.calor * k).toLowerCase()}</span><span class="cl-chip ${trailCls(f.cabo * m)}">Cabo suelto: ${trail(f.cabo * m).toLowerCase()}</span></span>
        ${why === STORY_BLOCK ? `<span class="cl-row-why">${TL.ic('lock')}${esc(storyHint(S, f))}</span>` : why && f.nivel <= lvl(S) ? `<span class="cl-row-why">Ahora no: ${esc(why.charAt(0).toLowerCase() + why.slice(1))}.</span>` : ''}</span>
    </button>`;
  }
  function respRow(S, r) {
    const cost = Math.round(bill(S) * (r.coste || 0));
    const price = r.id === 'confesar' ? `Multa de ${U.money(Math.round(bill(S) * CONFESSION_FINE))}` : cost ? `Cuesta ${U.money(cost)}` : 'Gratis';
    return `<button class="cl-row" data-act="clo-rsp" data-id="${r.id}">${art(r.id, 'cl-thumb')}
      <span class="cl-row-main"><span class="cl-row-top"><b>${esc(r.n)}</b><em>${esc(price)}</em></span><span class="cl-row-ef">${esc(r.ef)}</span></span></button>`;
  }

  function invCard(S) {
    const z = st(S), i = z.inv, Dx = D(), done = i.resp && Dx.resp.find(r => r.id === i.resp);
    return `<section class="card span2 cl-inv"><h2>${TL.ic('search')} Te investigan</h2>
      <p class="cl-inv-who">${esc(fill(S, '{quien_M}', { quien: i.quien }))} ha abierto expediente a ${esc(S.clubs[S.user].name)}. El veredicto llega ${weeksTxt(i.left)}.</p>
      ${ladder(S, invLv(i), 'Si el veredicto fuera hoy')}
      ${done ? `<p class="cl-done">${TL.ic('check')}<span>Ya has movido ficha: <b>${esc(done.n.toLowerCase())}</b>. Ahora toca esperar.</span></p>`
        : `<h3 class="cl-h3">Puedes mover ficha una vez</h3><div class="cl-list">${Dx.resp.map(r => respRow(S, r)).join('')}</div>`}
      <p class="note">Mientras dure, cada favor sube el doble la sospecha y sus cabos sueltos van directos al expediente.</p>
    </section>`;
  }

  function view(S) {
    const z = st(S), Dx = D(), L = lvl(S);
    if (!z.intro && !z.inv) { setTimeout(() => { const r = document.querySelector('.cl-welcome'); if (r && TL.Cine) TL.Cine.mountScene(r); }, 0); return `<div class="grid two cl">${welcome()}</div>`; }
    // Los escalones, de arriba abajo: los que ya conoces y, cerrado, el siguiente
    const groups = Dx.niveles.filter(t => t.n <= L + 1).map(t => {
      const fs = Dx.favores.filter(f => f.nivel === t.n);
      if (!fs.length) return '';
      if (t.n > L) {
        return `<section class="card span2 cl-g cl-next"><h2>${TL.ic('lock')} ${esc(t.w)}</h2>
          <p class="note">${esc(nextTxt(S))}</p>
          <div class="cl-soon">${fs.map(f => `<button class="cl-soon-i" data-act="clo-fav" data-id="${f.id}">${TL.ic(f.ic)}${esc(fill(S, f.n))}</button>`).join('')}</div></section>`;
      }
      return `<section class="card span2 cl-g"><h2>${TL.ic(t.ic)} ${esc(t.w)}</h2>${t.d ? `<p class="note">${esc(t.d)}</p>` : ''}<div class="cl-list cl-favs">${fs.map(f => favRow(S, f)).join('')}</div></section>`;
    }).join('');
    const hist = z.hist.length ? `<section class="card span2 cl-hist"><h2>Lo que has hecho</h2>${z.hist.slice(0, 6).map(x => {
      const f = fav(x.id) || tapaInfo(x.id), ago = S.season === x.s ? (S.week - x.w <= 0 ? 'Esta semana' : S.week - x.w === 1 ? 'La semana pasada' : `Hace ${numF(S.week - x.w)} semanas`) : 'La temporada pasada';
      return `<div class="why-row"><span>${f ? esc(f.n) : ''}${x.cabo ? ' <i class="cl-cabo">cabo suelto</i>' : ''}</span><b>${ago}</b></div>`; }).join('')}</section>` : '';
    return `<div class="grid two cl">${z.inv ? invCard(S) : ''}${situation(S)}${groups}${hist}</div>`;
  }

  // ------------------------------------------------------------ Las hojas: un favor, una jugada y lo que ha pasado
  const UIx = () => TL.UI;
  function favSheet(S, id) {
    const f = fav(id), z = st(S);
    if (!f) return;
    const why = block(S, f), locked = f.nivel > lvl(S), k = z.inv ? 2 : 1, m = z.inv ? 1.5 : 1, n = z.cabos.length;
    const h0 = z.heat, h1 = U.clamp(h0 + f.calor * k, 0, 100), cost = costOf(S, f);
    const earned = f.fx.cash ? U.money(Math.round(bill(S) * f.fx.cash)) : '';
    const N = D().niveles.find(x => x.n === lvl(S) + 1);
    const gain = [fill(S, f.ef, { saldo: earned })];
    if (N && !locked) gain.push(`Te conocen más: te acerca a «${N.w}».`);
    const pay = [cost ? `${U.money(cost)} de la caja, sin factura.` : 'No pones dinero.'];
    if (f.risk && !/^Si /.test(f.risk)) pay.push(f.risk);   // lo seguro va en «Pagas»; lo que puede pasar, en «Lo que arriesgas»
    const sk = ['chanchullo', 'juerguista', 'ligon'].find(x => (f.sig || {})[x]);
    if (sk) pay.push(`Más fama de ${favWord(S, sk)}: a la larga, ${sk === 'chanchullo' ? 'peor con la directiva, la prensa y las marcas' : sk === 'juerguista' ? 'cae bien en la grada y mal en el palco y en las marcas' : 'gusta en la grada y menos en el palco y en el vestuario'}.`);
    const lv1 = z.inv ? invLv(z.inv) + 1 : n + 1;
    const risks = [
      fact('Sospecha', heatUp(f.calor * k), heatUpCls(f.calor * k), heatWord(h1) !== heatWord(h0) ? `Pasarías de «${heatWord(h0)}» a «${heatWord(h1)}».` : `Seguirías en «${heatWord(h0)}».`),
      fact('Cabo suelto', trail(f.cabo * m), trailCls(f.cabo * m), `Si queda uno, ${z.inv ? 'va directo al expediente' : 'es una prueba más'}: con ${numF(lv1)}, el veredicto sería «${STEPS[stepOf(lv1)]}».`),
      z.inv ? fact('Expediente', 'Ya abierto', 'low', 'Todo cuenta el doble mientras dure.')
        : fact('Riesgo de expediente', invWord(invP(h1, n)), invCls(invP(h1, n)), invWord(invP(h1, n)) !== invWord(invP(h0, n)) ? `Ahora: ${invWord(invP(h0, n)).toLowerCase()}.` : 'No cambia.'),
      h1 > 45 ? fact('Escándalo', 'Posible', 'low', `Si queda un cabo suelto, puede salir en las noticias: la directiva se enfada${f.sp ? ' y se van marcas' : ''}.${f.risk && /^Si /.test(f.risk) ? ' ' + esc(f.risk) : ''}`)
        : fact('Escándalo', 'Improbable', 'ok', 'Con tan poca sospecha, nadie lo contaría.')
    ].join('');
    const cond = [f.need === 'match' ? 'Vale para el próximo partido.' : f.need === 'home' ? 'Solo para el próximo partido, y si es en casa.' : f.need === 'sus' ? 'Hace falta un jugador tuyo sancionado.' : '',
      f.cd === 0 ? 'Una vez por temporada.' : f.cd === 1 ? 'Se puede repetir cada semana.' : `Se puede repetir a las ${numF(f.cd)} semanas.`].filter(Boolean).join(' ');
    const act = locked ? `<p class="cl-why">${TL.ic('lock')}Aún no te conocen lo bastante para esto.</p>`
      : why === STORY_BLOCK ? `<p class="cl-why">${TL.ic('lock')}${esc(storyHint(S, f))}</p>`
      : why ? `<button class="btn cl-go" disabled>Hacerlo</button><p class="cl-why">Ahora no: ${esc(why.charAt(0).toLowerCase() + why.slice(1))}.</p>`
      : `<div class="btn-row"><button class="btn cl-go" data-act="clo-do" data-id="${f.id}">Hacerlo</button><button class="btn ghost" data-act="close-sheet">Mejor no</button></div>`;
    UIx().sheet(UIx().sheetHead(esc(fill(S, f.n))) + `<div class="cl-sheet">${art(f.id, 'cl-plate')}
      <p class="cl-story">${esc(fill(S, f.d))}</p>
      <div class="cl-terms"><div class="cl-gain"><h3>${TL.ic('arrow-up')}Ganas</h3><ul>${gain.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="cl-lose"><h3>${TL.ic('arrow-down')}Pagas</h3><ul>${pay.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <h3 class="cl-h3">Lo que arriesgas</h3><div class="cl-facts">${risks}</div>
      <p class="note cl-cond">${esc(cond)}</p>${act}</div>`);
  }
  function resultSheet(S, f, r, h0) {
    const z = st(S), h1 = z.heat;
    const rows = [
      fact('Sospecha', heatWord(h1), heatCls(h1), heatWord(h1) !== heatWord(h0) ? `Antes: «${heatWord(h0)}».` : 'Sigue igual.'),
      r.cabo ? fact('Cabo suelto', 'Has dejado uno', 'low', z.inv ? 'Va directo al expediente.' : `Ya tienes ${numM(z.cabos.length)}. Se olvida a las treinta semanas.`)
        : fact('Cabo suelto', 'Ninguno', 'ok', 'Esta vez no has dejado rastro.'),
      r.scandal ? fact('Escándalo', 'Sale en las noticias', 'low', 'La directiva se enfada y la sospecha se dispara.') : ''
    ].join('');
    UIx().sheet(UIx().sheetHead(esc(fill(S, f.n))) + `<div class="cl-sheet">${art(f.id, 'cl-plate')}
      <p class="cl-said">${esc(r.line)}</p><div class="cl-facts">${rows}</div>
      ${r.step ? `<p class="cl-step">${TL.ic('phone')}<span>${esc(r.step)}</span></p>` : ''}
      <button class="btn block mt" data-act="close-sheet">Volver</button></div>`);
  }
  /** Lo que haría cada jugada con el veredicto, antes de elegirla. */
  function respSheet(S, rid) {
    const z = st(S), i = z.inv, r = (D().resp || []).find(x => x.id === rid);
    if (!i || !r) return;
    const lv = invLv(i), c = S.clubs[S.user], cost = Math.round(bill(S) * (r.coste || 0));
    const sure = (t, v) => fact(t, STEPS[stepOf(v)], ['ok', 'mid', 'low', 'low'][stepOf(v)], esc(outcome(S, v)));
    const then = rid === 'abogados' ? sure('Así quedaría', lv - 2)
      : rid === 'turco' ? sure('Así quedaría', Math.max(0, i.cabos - 2) + 2 * i.obst - 2 * i.law)
      : rid === 'trituradora' ? sure('Si sale bien', 2 * i.obst - 2 * i.law) + sure('Si te pillan', i.cabos + 2 + 2 - 2 * i.law) + '<p class="note">Sale bien algo más de la mitad de las veces.</p>'
      : fact('Se cierra hoy', 'Confesado', 'mid', `Multa de ${esc(U.money(Math.round(bill(S) * CONFESSION_FINE)))}, la directiva se enfada y la sospecha vuelve a cero.`);
    const poor = rid === 'abogados' && cost > c.cash;
    const act = i.resp ? '<p class="cl-why">Ya has movido ficha en este expediente.</p>'
      : poor ? '<button class="btn cl-go" disabled>Elegir esto</button><p class="cl-why">No hay dinero para un bufete así.</p>'
      : `<div class="btn-row"><button class="btn cl-go" data-act="clo-resp" data-id="${r.id}">Elegir esto</button><button class="btn ghost" data-act="close-sheet">Mejor no</button></div>`;
    UIx().sheet(UIx().sheetHead(esc(r.n)) + `<div class="cl-sheet">${art(r.id, 'cl-plate')}
      <p class="cl-story">${esc(r.d)}</p>
      <div class="cl-terms"><div class="cl-gain"><h3>${TL.ic('arrow-up')}Ganas</h3><ul><li>${esc(r.ef)}</li></ul></div>
        <div class="cl-lose"><h3>${TL.ic('arrow-down')}Pagas</h3><ul>${cost ? `<li>${esc(U.money(cost))} de la caja.</li>` : ''}<li>${esc(r.risk)}</li></ul></div></div>
      <h3 class="cl-h3">El veredicto</h3><div class="cl-facts">${fact('Ahora mismo', STEPS[stepOf(lv)], ['ok', 'mid', 'low', 'low'][stepOf(lv)], esc(outcome(S, lv)))}${then}</div>
      <p class="note cl-cond">Solo puedes mover ficha una vez por expediente.</p>${act}</div>`);
  }

  const A = TL.UI && TL.UI.actions;
  if (A) {
    A['clo-intro'] = () => { const S = TL.Game.S; st(S).intro = 1; TL.Game.save(); TL.UI.refresh(); window.scrollTo(0, 0); };
    A['clo-intro-again'] = () => { const S = TL.Game.S; st(S).intro = 0; TL.UI.refresh(); window.scrollTo(0, 0); };
    A['clo-leave'] = () => { TL.UI.clubTab = 'summary'; TL.UI.render(false); TL.UI.toast('Te levantas y vuelves al campo. El número sigue en el cajón.'); };
    A['clo-fav'] = el => favSheet(TL.Game.S, el.dataset.id);
    A['clo-rsp'] = el => respSheet(TL.Game.S, el.dataset.id);
    A['clo-do'] = el => {
      const S = TL.Game.S, f = fav(el.dataset.id), h0 = st(S).heat, r = doFavor(S, el.dataset.id);
      if (!r.ok) { TL.UI.toast(r.msg); return; }
      if (TL.SFX && TL.SFX.click) TL.SFX.click();
      resultSheet(S, f, r, h0);
      TL.UI.refresh();
    };
    A['clo-resp'] = el => {
      const S = TL.Game.S, r = respond(S, el.dataset.id), x = (D().resp || []).find(y => y.id === el.dataset.id);
      TL.Game.save();
      if (!r.ok) { TL.UI.toast(r.msg); return; }
      const i = st(S).inv;
      UIx().sheet(UIx().sheetHead(esc(x ? x.n : 'Expediente')) + `<div class="cl-sheet">${x ? art(x.id, 'cl-plate') : ''}<p class="cl-said">${esc(r.msg)}</p>
        ${i ? ladder(S, invLv(i), 'Si el veredicto fuera hoy') : ''}<button class="btn block mt" data-act="close-sheet">Volver</button></div>`);
      TL.UI.refresh();
    };
    A['go-cloacas'] = () => { TL.UI.tab = 'club'; TL.UI.clubTab = 'cloacas'; TL.UI.render(false); };
  }

  TL.Cloacas = { on, st, view, doFavor, respond, weekly, newSeason, boost, street, dangers, notice, heatWord, block, tapar, lavar, contactos, lvl, story, unlockFav, answerDoor, stepTo, _verdict: verdict, _open: openInv, _boom: boom };
})();
