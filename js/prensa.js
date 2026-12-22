/* TOUCHLINE — rueda de prensa tras el partido (minijuego).
 *
 * La sala (assets/prensa/sala.webp) con tres puntitos sentados: el jefe de prensa, tú y el mejor del partido
 * (o el capitán). La mesa (assets/prensa/mesa.webp) va delante y les tapa la mitad. En la pantalla pasan
 * los anuncios de los patrocinadores del club y la pared de cuadros se anima con los colores del club.
 *
 * Las preguntas salen de lo que ha pasado de verdad: el resultado y cómo llegó (remontada, gol al final, goleada),
 * tus reclamaciones al árbitro (si tenías razón, si te ganaste una tarjeta), la polémica que no reclamaste, los
 * cambios (el suplente que marcó, el banquillo que no moviste), el cambio de sistema, penaltis fallados, goles en
 * propia, ocasiones falladas, expulsiones, lesiones, la grada, el rayo… y lo que has hecho en el club estas
 * semanas (fichajes, ventas, técnicos, patrocinios, campañas).
 *
 * Minijuego: tres preguntas; cada respuesta es buena, regular o mala según lo que ha pasado (no se ve antes).
 * Hay que encadenar TRES buenas seguidas: si lo consigues, rueda de prensa redonda; si no, la sala se te va de las
 * manos. Las mejores respuestas dependen de tus habilidades de entrenador: sin ellas solo tienes las flojas (las
 * bloqueadas se ven, en gris, con lo que piden). «Don de gentes» perdona respuestas regulares y «Portavoz» te deja
 * mandar al jefe de prensa y saltártela sin consecuencias. */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, World: W, Game: G, UI } = TL;
  const esc = U.esc;
  const A = UI.actions;
  const MEDIA = ['Diario Deportivo', 'Radio Estadio', 'La Grada TV', 'El Balcón', 'Onda Fútbol', 'Mundo Gol', 'Pizarra FM', 'Al Larguero Digital'];
  const REPORTERS = ['Marta Ibarra', 'Luis Cardoso', 'Nerea Sanz', 'Pablo Ferrán', 'Lucía Mendo', 'Óscar Rial', 'Irene Valdés', 'Hugo Ledesma', 'Carla Brun', 'Dani Oteo'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const NEED_STREAK = 2, N_QUESTIONS = 3;   // tres preguntas (la de sociedad o tu personalidad, si toca, entra en lugar de una); dos buenas seguidas para convencer
  const lv = (S, id) => (TL.Manager ? TL.Manager.lvl(S, id) : 0);
  const skillName = id => (TL.Manager && TL.Manager.NODE[id] ? TL.Manager.NODE[id].name : id);

  // ------------------------------------------------------------ Lo que ha pasado
  function context(S, m, me) {
    const opp = 1 - me, oc = S.clubs[m.teams[opp].club];
    const gf = m.score[me], ga = m.score[opp], diff = gf - ga;
    const evs = m.events || [];
    const mine = e => e.team === me;
    const P = id => S.players[id];
    const reds = evs.filter(e => e.type === 'red' && mine(e)).map(e => e.pid).filter(p => p != null && P(p));
    const refMine = evs.filter(e => (e.type === 'refmiss' && mine(e)) || (e.type === 'pen' && !mine(e) && e.team >= 0) || (e.type === 'disallowed' && mine(e)));
    const protests = m.protests || [];
    const crowd = evs.find(e => e.type === 'crowd') || null;
    const inj = evs.filter(e => e.type === 'inj' && mine(e) && !e.bolt).map(e => e.pid).filter(p => p != null && P(p));
    const notes = m.lastRatings || {};
    let star = null, best = 7.4;
    for (const id in notes) if (m.pl[id] && m.pl[id].team === me && notes[id] > best) { best = notes[id]; star = +id; }
    // Goles en orden: remontada, gol decisivo o encajado al final, doblete/hat-trick, gol en propia
    let run = 0, worst = 0, lateWin = null, lateLost = false, og = null;
    const byP = {};
    for (const e of evs) if (e.type === 'goal') {
      run += e.team === me ? 1 : -1; worst = Math.min(worst, run);
      if (e.team === me && e.pid != null && !e.og) byP[e.pid] = (byP[e.pid] || 0) + 1;
      if (e.team !== me && e.og && e.pid != null && P(e.pid)) og = e.pid;
      if (e.min >= 85) { if (e.team === me && run === 1) lateWin = e.pid; if (e.team !== me && run <= 0) lateLost = true; }
    }
    let hat = null; for (const id in byP) if (byP[id] >= 2 && (!hat || byP[id] > byP[hat])) hat = +id;
    const subs = evs.filter(e => e.type === 'sub' && mine(e));
    const subScorer = subs.map(e => e.pid).find(pid => byP[pid]) || null;
    const noSubs = !subs.length && diff < 0;
    const tactic = evs.some(e => e.type === 'tactic' && mine(e));
    const penMiss = evs.filter(e => e.type === 'penmiss' && mine(e)).map(e => e.pid).find(p => p != null && P(p)) || null;
    const bigMiss = evs.filter(e => e.type === 'miss' && mine(e) && (e.xgv || 0) >= 0.3).length;
    const bolt = m.bolt && m.bolt.team === me && P(m.bolt.pid) ? m.bolt.pid : null;
    let kid = null;
    for (const id in notes) { const p = P(id); if (m.pl[id] && m.pl[id].team === me && p && p.age <= 21 && notes[id] >= 7 && +id !== star) { kid = +id; break; } }
    let guest = star;
    if (guest == null) { const pl = Object.keys(m.pl).map(Number).filter(id => m.pl[id].team === me && P(id)); guest = pl.sort((a, b) => (P(b).ovr || 0) - (P(a).ovr || 0))[0]; }
    let next = null;
    try { const fx = TL.Season.nextFixture(S); if (fx) next = S.clubs[fx[0] === S.user ? fx[1] : fx[0]]; } catch (e) { next = null; }
    // Lo que has hecho en el club estas semanas (solo lo reciente y que aún no se te ha preguntado)
    const feed = {};
    for (const f of (S.prensaFeed || []).slice().reverse()) {
      if (f.asked || f.season !== S.season || S.week - f.week > 3 || feed[f.kind]) continue;
      if ((f.kind === 'signing' || f.kind === 'sale') && !P(f.pid)) continue;
      feed[f.kind] = f;
    }
    return { S, m, me, opp: oc, gf, ga, diff, reds, refMine, protests, crowd, inj, star, hat, hatN: hat != null ? byP[hat] : 0, comeback: diff > 0 && worst <= -1,
      lateWin, lateLost, og, subs, subScorer, noSubs, tactic, penMiss, bigMiss, bolt, kid, guest, next, feed, clean: ga === 0, coachRed: !!m.coachOff, cup: !!m.cup };
  }

  // ------------------------------------------------------------ Preguntas
  // Las preguntas son datos (data/game/prensa/partido.js); aquí solo está el intérprete que las convierte en
  // preguntas de verdad: cuándo salen, con qué peso, qué texto y qué efectos según lo que ha pasado.
  // Opción ya resuelta: { t, g: 2 buena · 1 regular · 0 mala, need: [habilidad, nivel], cat, sig, fx: { team, pl: [pid, d], board, fans, fine: [p, €], rival, rivalClub } }
  const some = (a, f) => (a || []).some(f);
  const FLAGS = {
    win: c => c.diff > 0, draw: c => c.diff === 0, loss: c => c.diff < 0 && c.diff > -3, thrash: c => c.diff <= -3, lost: c => c.diff < 0,
    goleada: c => c.diff >= 3, ahead: c => c.diff >= 0, cup: c => c.cup,
    protests: c => c.protests.length > 0 && !c.coachRed, protestRight: c => some(c.protests, p => p.right) && !some(c.protests, p => !p.right),
    protestWrong: c => some(c.protests, p => !p.right), protestCard: c => some(c.protests, p => p.card),
    coachRed: c => c.coachRed, refMine: c => c.refMine.length > 0, refNoProtest: c => c.refMine.length > 0 && !c.protests.length,
    lateLost: c => c.lateLost, penMiss: c => c.penMiss != null, og: c => c.og != null, bigMissLoss: c => c.bigMiss >= 2 && c.diff <= 0,
    red: c => c.reds.length > 0, subGoal: c => c.subScorer != null, noSubs: c => c.noSubs, tactic: c => c.tactic,
    comeback: c => c.comeback, lateWin: c => c.lateWin != null, hat: c => c.hat != null, star: c => c.star != null && c.hat == null,
    kid: c => c.kid != null, clean: c => c.clean, cleanWin: c => c.clean && c.diff > 0, bolt: c => c.bolt != null,
    crowd: c => !!c.crowd, crowdParty: c => !!(c.crowd && c.crowd.party), inj: c => c.inj.length > 0,
    signing: c => !!c.feed.signing, signingPlayed: c => !!(c.feed.signing && c.m.pl[c.feed.signing.pid] && c.m.pl[c.feed.signing.pid].team === c.me),
    sale: c => !!c.feed.sale, staff: c => !!c.feed.staff, sponsorR: c => !!(c.feed.sponsor && c.feed.sponsor.risky),
    sponsor: c => !!(c.feed.sponsor && !c.feed.sponsor.risky), campaign: c => !!c.feed.campaign, next: c => !!c.next,
    boardLow: c => !!(c.S.board && c.S.board.conf < 40)
  };
  /** ¿Se cumple la situación? Una clave, '!clave' (negada) o una lista (todas). Las claves que no existen no se cumplen. */
  function when(c, cond, flags) {
    if (cond == null) return true;
    if (Array.isArray(cond)) return cond.every(k => when(c, k, flags));
    const neg = cond[0] === '!', k = neg ? cond.slice(1) : cond, f = (flags || FLAGS)[k];
    const v = f ? !!f(c) : false;
    return neg ? !v : v;
  }
  const pesoOf = (c, p, flags) => (typeof p === 'number' ? p : p && p.si ? (when(c, p.si, flags) ? p.n : p.no) : 1);
  // '@penMiss' → el jugador de esa situación; '@opp' / '@next' → el club
  function pidOf(ref, c) {
    const f = c.feed, k = String(ref).replace(/^@/, '');
    const m = { penMiss: c.penMiss, og: c.og, red: c.reds && c.reds[0], subGoal: c.subScorer, hat: c.hat, star: c.star, kid: c.kid, inj: c.inj && c.inj[0],
      bolt: c.bolt, signing: f && f.signing && f.signing.pid, sale: f && f.sale && f.sale.pid, lateWin: c.lateWin, guest: c.guest };
    return m[k];
  }
  function fxOf(fx, c) {
    if (!fx) return {};
    const out = Object.assign({}, fx);
    if (fx.pl) { const pid = typeof fx.pl[0] === 'string' ? pidOf(fx.pl[0], c) : fx.pl[0]; if (pid != null && c.S.players[pid]) out.pl = [pid, fx.pl[1]]; else delete out.pl; }
    if (fx.rival) out.rivalClub = fx.rivalClub === '@next' ? c.next : fx.rivalClub && typeof fx.rivalClub === 'object' ? fx.rivalClub : c.opp;
    if (fx.rival && !out.rivalClub) { delete out.rival; delete out.rivalClub; }
    return out;
  }
  /** Una pregunta de la base de datos convertida en pregunta jugable (mismo formato que los arcos en código). */
  function compile(d, flags) {
    return { id: d.id, data: d,
      w: c => (when(c, d.cuando, flags) ? pesoOf(c, d.peso, flags) : 0),
      q: c => fill(d.q, d, c),
      o: c => d.o.map(o => {
        const t = o.tsi ? (when(c, o.tsi, flags) ? o.t : o.tno) : o.t;
        const g = o.gsi ? (when(c, o.gsi[0], flags) ? o.gsi[1] : o.gsi[2]) : o.g;
        const fx = o.fxsi ? (when(c, o.fxsi[0], flags) ? o.fxsi[1] : o.fxsi[2]) : o.fx;
        const r = { t: fill(t, d, c), g: g == null ? 1 : g, fx: fxOf(fx, c) };
        if (o.need) r.need = o.need; if (o.cat) r.cat = o.cat; if (o.sig) r.sig = o.sig; if (o.pre) r.pre = o.pre;
        return r;
      }) };
  }
  const QS = ((window.TL_PRENSA_DB || {}).partido || []).map(d => compile(d));

  // ------------------------------------------------------------ La previa de los partidos grandes
  const ord = n => `${n}.º`;
  /** ¿Es un partido grande? Copa (eliminatoria, o liguilla contra alguien de tu nivel), top contra top,
   *  duelo directo en la tabla o recta final jugándote algo. Devuelve el porqué, o null. */
  function bigMatch(S) {
    if (!S || S.mode === 'tour' || S.over || S.fired) return null;
    const cp = TL.Cups && TL.Cups.pendingUser(S);
    if (cp) {
      const opp = cp.home === S.user ? cp.away : cp.home, oc = S.clubs[opp];
      if (!oc) return null;
      if (!cp.group) return { kind: 'cupKO', opp, home: cp.home === S.user, label: cp.label, ronda: cp.round };
      return oc.rep >= S.clubs[S.user].rep - 2 ? { kind: 'cup', opp, home: cp.home === S.user, label: cp.label, ronda: cp.round } : null;
    }
    const fx = TL.Season.nextFixture(S);
    if (!fx || S.week < 3) return null;
    const opp = fx[0] === S.user ? fx[1] : fx[0];
    const T = TL.Season.table(S), n = T.length;
    const pos = id => T.findIndex(r => r.id === id) + 1;
    const pm = pos(S.user), po = pos(opp), left = S.fixtures.length - S.week;
    const base = { opp, home: fx[0] === S.user, pm, po, n, left };
    if (left <= 5 && (pm <= 2 || pm > n - 4)) return Object.assign(base, { kind: 'end', label: `Recta final · quedan ${left} jornadas` });
    if (pm <= 4 && po <= 4 && S.week >= 5) return Object.assign(base, { kind: 'top', label: `${ord(pm)} contra ${ord(po)}` });
    if (Math.abs(pm - po) === 1 && S.week >= 7) return Object.assign(base, { kind: 'direct', label: `Duelo directo en la tabla (${ord(pm)} y ${ord(po)})` });
    if (left <= 5 && pm <= 4) return Object.assign(base, { kind: 'end', label: `Recta final · quedan ${left} jornadas` });
    return null;
  }
  /** Lo que se sabe antes del partido (mismo molde que context(), para reutilizar el minijuego). */
  function preContext(S, big) {
    const oc = S.clubs[big.opp], me = S.clubs[S.user];
    const best = id => W.squad(S, id).filter(p => !(p.inj > 0)).sort((a, b) => b.ovr - a.ovr)[0];
    const fig = best(big.opp), mine = best(S.user);
    const res = [];
    for (let w = 0; w < S.week; w++) for (const f of S.fixtures[w] || []) {
      if (f[2] < 0 || (f[0] !== S.user && f[1] !== S.user)) continue;
      const my = f[0] === S.user ? f[2] : f[3], th = f[0] === S.user ? f[3] : f[2];
      res.push({ opp: f[0] === S.user ? f[1] : f[0], d: my - th });
    }
    const last3 = res.slice(-3);
    const revenge = res.some(r => r.opp === big.opp && r.d <= -2);
    const c = { S, m: null, me: 0, opp: oc, next: oc, gf: 0, ga: 0, diff: 0, reds: [], refMine: [], protests: [], crowd: null, inj: [], star: null, hat: null, hatN: 0,
      comeback: false, lateWin: null, lateLost: false, og: null, subs: [], subScorer: null, noSubs: false, tactic: false, penMiss: null, bigMiss: 0, bolt: null, kid: null,
      guest: mine ? mine.id : null, feed: {}, clean: false, coachRed: false, cup: big.kind === 'cup' || big.kind === 'cupKO', pre: big,
      vars: { pos: ord(big.pm || 0), posr: ord(big.po || 0), figura: fig ? fig.short : 'su estrella', mi: mine ? mine.short : 'nuestro capitán', ronda: big.ronda || big.label || '', quedan: big.left || 0 },
      flags: { cupKO: big.kind === 'cupKO', cup: big.kind === 'cup' || big.kind === 'cupKO', league: big.kind !== 'cup' && big.kind !== 'cupKO', top: big.kind === 'top', direct: big.kind === 'direct',
        end: big.kind === 'end', title: big.kind === 'end' && big.pm <= 2, down: big.kind === 'end' && big.pm > big.n - 4,
        fav: oc.rep < me.rep - 3 || (big.pm && big.po && big.pm < big.po - 3), under: oc.rep > me.rep + 3 || (big.pm && big.po && big.pm > big.po + 3),
        home: big.home, away: !big.home, streakW: last3.length === 3 && last3.every(r => r.d > 0), streakL: last3.length >= 2 && last3.slice(-2).every(r => r.d < 0),
        boardLow: S.board && S.board.conf < 35, revenge: revenge } };
    return c;
  }
  const PFLAGS = new Proxy({}, { get: (_, k) => (c => !!(c.flags && c.flags[k])) });
  const PQS = ((window.TL_PRENSA_DB || {}).previa || []).map(d => compile(d, PFLAGS));
  const N_PRE = 3;
  function preQuestions(c) {
    const pool = PQS.map(q => ({ q, w: q.w(c) })).filter(x => x.w > 0), out = [];
    while (pool.length && out.length < N_PRE) {
      const ws = pool.map(x => x.w * (0.75 + Math.random() * 0.5));
      let r = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      out.push(pool.splice(k, 1)[0].q);
    }
    return out.sort((a, b) => b.w(c) - a.w(c));
  }

  const RESULT = ['win', 'draw', 'loss', 'thrash', 'bolt'];
  /** Las preguntas de hoy: lo que ha pasado según su peso, el resultado primero, y se completa hasta tres. */
  function questions(c, plain) {
    const pool = QS.map(q => ({ q, w: q.w(c) })).filter(x => x.w > 0 && !(plain && isPostura(x.q)));
    const out = [];
    while (pool.length && out.length < N_QUESTIONS) {
      const ws = pool.map(x => x.w * (0.75 + Math.random() * 0.5));
      let r = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      out.push(pool.splice(k, 1)[0].q);
    }
    out.sort((a, b) => (RESULT.includes(b.id) ? 1 : 0) - (RESULT.includes(a.id) ? 1 : 0));
    // Tu personalidad tiene su propia historia (el mote, sus capítulos) y a veces te preguntan de sociedad
    const PE = plain ? null : TL.Persona;
    if (PE) {
      const sq = PE.socQ(c.S); if (sq) out.splice(Math.min(out.length, 2 + Math.floor(Math.random() * 2)), 0, sq);
      const pq = PE.pressQ(c.S, c); if (pq) out.splice(Math.min(1, out.length), 0, pq);
    }
    return out.slice(0, N_QUESTIONS);
  }
  // Frases de base (data/game/prensa-frases-*.js): otras formas de preguntar y de responder cada cosa.
  const ES = () => !TL.I18N || TL.I18N.lang === 'es';
  // Las frases extra del banco y las coletillas solo existen en castellano: en otros idiomas, las básicas (traducidas)
  const BANK = () => (ES() ? window.TL_PRENSA || {} : {});
  const bankKey = (q, c) => (q.id === 'sponsor' && c.feed.sponsor && c.feed.sponsor.risky ? 'sponsorR' : q.id);
  function jugOf(id, c) {
    const f = c.feed;
    const m = { penMiss: c.penMiss, og: c.og, red: c.reds[0], subGoal: c.subScorer, hat: c.hat, star: c.star, kid: c.kid, inj: c.inj[0], bolt: c.bolt,
      signing: f.signing && f.signing.pid, sale: f.sale && f.sale.pid, lateWin: c.lateWin };
    const pid = m[id];
    return pid != null && c.S.players[pid] ? c.S.players[pid].short : 'él';
  }
  function fill(t, q, c) {
    const f = c.feed || {};
    return t.replace(/\{(\w+)\}/g, (_, k) => ({
      rival: c.opp.name, next: c.next ? c.next.name : 'próximo rival', gf: c.gf, ga: c.ga, jug: jugOf(q.id, c),
      staff: f.staff ? f.staff.name : 'el nuevo', brand: f.sponsor ? f.sponsor.brand : 'la marca', camp: f.campaign ? f.campaign.name : 'la campaña',
      hatTipo: c.hatN >= 3 ? 'Hat-trick' : 'Doblete', objetivo: String((c.S.board && c.S.board.text) || 'competir').toLowerCase(),
      tarjeta: some(c.protests, p => p.card) ? ', hasta ver una amarilla' : '', yo: c.S.manager, club: c.S.clubs[c.S.user].name,
      ...(c.vars || {})
    })[k] ?? _);
  }
  // Formas de preguntar: las del banco antiguo + data/game/prensa/formas-*.js. Cada pregunta tiene su bolsa y no
  // repite ninguna forma hasta haberlas usado todas (la bolsa se guarda en la partida).
  const FORMAS = () => (ES() ? (window.TL_PRENSA_DB || {}).formas || {} : {});
  function bagPick(S, key, n) {
    const B = S.prensaBag || (S.prensaBag = {});
    let b = B[key];
    if (!b || b.n !== n || !b.left || !b.left.length) {
      const idx = U.shuffle(Array.from({ length: n }, (_, i) => i));
      const last = b ? b.last : null;
      if (last != null && n > 1 && idx[idx.length - 1] === last) idx.unshift(idx.pop());   // al rellenar, nunca la misma que la última
      b = B[key] = { n, left: idx, last };
    }
    const k = b.left.pop();
    b.last = k;
    return k;
  }
  function qText(q, c) {
    const key = q.vkey || bankKey(q, c), b = BANK()[bankKey(q, c)];
    const pool = [null].concat((b && b.q) || [], FORMAS()[key] || []);
    const k = pool.length > 1 ? bagPick(c.S, key, pool.length) : 0;
    c._qb = k > 0;
    if (!k) return q.q(c);
    return q.vfill ? q.vfill(pool[k]) : fill(pool[k], q, c);
  }
  /**
   * Cada respuesta preparada sale de su saco: la frase de la pregunta, sus variantes del banco de siempre
   * (data/game/prensa-frases-*.js) y las de carisma de ese mismo estilo para esa misma pregunta
   * (data/game/prensa/carisma.js). Todas dicen lo mismo con distinta voz y tienen el mismo efecto. El carisma es
   * un toque más dentro de la base, no una capa que la pisa. No se repite ninguna hasta que han salido todas.
   */
  function bankVary(all, q, c) {
    const b = BANK()[bankKey(q, c)], CQ = (CAR().q || {})[q.id];
    all.forEach((o, k) => {
      if (o.need) return;   // las de las habilidades se quedan como están
      const cat = catOf(o), v = (b && b.o && b.o[k]) || [], L = (CQ && CQ[cat]) || [];
      // Si la pregunta sale con otra forma del banco, la respuesta de base (escrita para la forma de base) no entra
      const pool = (c._qb ? [] : [{ t: o.t }]).concat(v.map(t => ({ t: fill(t, q, c) })), L.map(t => ({ t: fill(gfill(t, c), q, c) })));
      if (!pool.length) return;
      o.t = pool[pool.length > 1 ? bagPick(c.S, 'ans:' + bankKey(q, c) + ':' + k, pool.length) : 0].t;
      o.cat = cat;
    });
  }
  // Carisma: solo en castellano. Los huecos que cambian en la partida femenina, antes que los demás
  const CAR = () => (ES() ? (window.TL_PRENSA_DB || {}).carisma || {} : {});
  // El videoclub: guiños a pelis y series de los 80, 90 y 2000 (data/game/prensa/videoclub.js)
  const VC = () => (ES() ? (window.TL_PRENSA_DB || {}).videoclub || {} : {});
  function gfill(t, c) {
    const F = !!(c && c.S && c.S.gender === 'F');
    const G = { chavales: F ? 'chavalas' : 'chavales', tios: F ? 'tías' : 'tíos', jugadores: F ? 'jugadoras' : 'jugadores', ellos: F ? 'ellas' : 'ellos',
      los: F ? 'las' : 'los', lo: F ? 'la' : 'lo', Lo: F ? 'La' : 'Lo', o: F ? 'a' : 'o', huevos: F ? 'ovarios' : 'huevos' };
    return t.replace(/\{(chavales|tios|jugadores|ellos|los|lo|Lo|o|huevos)\}/g, (_, k) => G[k]);
  }
  /** Las respuestas preparadas para esta pregunta (las de tus habilidades, si las tienes): cada carta que juegues usa
   *  la de su estilo; si no hay ninguna de ese estilo, improvisas (genLine). */
  function options(S, q, c) {
    const all = q.o(c);
    bankVary(all, q, c);
    const open = all.filter(o => !o.need || lv(S, o.need[0]) >= o.need[1]);
    return open;
  }

  // ------------------------------------------------------------ Giros de guion: el flechazo
  // Un titular retorcido sobre una jugadora (o un jugador) puede acabar, semanas después, en un culebrón: la prensa
  // destapa que le gustas, os pillan de croquetas… y si la cosa sale bien, desbloqueas un alma especial y un supertiro
  // (en el modo fantasía) o un subidón de verdad para ese jugador. O acabas en la friendzone, que también pasa.
  const ago = (S, r) => (S.season - r.s) * 52 + (S.week - r.w);
  // Solo entre entrenador y jugadoras o entre entrenadora y jugadores: si sois del mismo género, no hay culebrón
  // (y si había uno a medias de una partida antigua, se apaga).
  const crossG = S => (S.mgrG || 'M') !== (S.gender || 'M');
  const majo = S => (S.mgrG === 'F' ? 'una tía maja' : 'un tío majo');
  const romAt = (S, stage, gap) => { const r = S.romance; return crossG(S) && r && !r.done && r.stage === stage && S.players[r.pid] && ago(S, r) >= gap; };
  const rn = c => c.S.players[c.S.romance.pid].short;
  const romStep = (d, fx) => Object.assign({ arc: S => { const r = S.romance; r.aff = (r.aff || 0) + d; r.stage++; r.w = S.week; r.s = S.season; } }, fx ? { fx } : {});
  function romFinish(S) {
    const r = S.romance, p = S.players[r.pid], club = S.clubs[S.user];
    r.done = true; r.win = (r.aff || 0) >= 2;
    if (!r.win) { if (TL.News) TL.News.add(S, 'redes', `${p.short} manda a ${S.manager} a la friendzone`, `«Es como ${majo(S)} que me explica el fuera de juego», declara. Las redes, en shock.`, club.id, null, 'neg'); return; }
    p.mor = 100;
    let extra = '';
    if (TL.Events && TL.Events.fantasy(S)) {
      const catalog = TL.Events.DB().souls;
      const souls = Object.keys(catalog).filter(key => !catalog[key].hidden);
      const k = souls[Math.floor(Math.random() * souls.length)];
      const g = TL.Events.giveSoul(S, k);
      if (g && TL.Events.canEquip && TL.Events.canEquip(S, 'soul', g.u, p.id) !== false) { try { TL.Events.equip(S, 'soul', g.u, p.id); } catch (e) { /* va al inventario */ } }
      extra = ` Desbloqueas un alma especial y el «Disparo del Flechazo» para ${p.short}.`;
    } else {
      p.st[1] = Math.min(99, p.st[1] + 4); p.st[4] = Math.min(99, (p.st[4] || 60) + 3);
      extra = ` ${p.short} juega con una motivación que no se había visto nunca.`;
    }
    if (TL.News) TL.News.add(S, 'positivo', `Flechazo en el banquillo`, `${p.short} dedica su gol con un corazón hacia ${S.manager}. Medio país ya les ha puesto nombre de pareja.${extra}`, club.id, null, 'pos');
  }
  const ROM = [
    { id: 'rom1', w: c => (romAt(c.S, 1, 3) ? 9 : 0), q: c => `Después del lío con aquel titular, ¿ha hablado con ${rn(c)}?`, o: () => [
      Object.assign({ t: 'Le pedí perdón en persona. Se rio y me dijo que soy muy raro. Lo acepto.', g: 2 }, romStep(1, { team: 0.5 })),
      Object.assign({ t: 'No hay nada que hablar. Fue un bulo y punto.', g: 1 }, romStep(0)),
      Object.assign({ t: 'Hablamos por WhatsApp. Me dejó en visto dos días. Normal.', g: 1 }, romStep(1)),
      Object.assign({ t: 'Pregúntenle a quien escribió el titular, que parece que sabe más que yo.', g: 0 }, romStep(-1, { board: -0.5 }))] },
    { id: 'rom2', w: c => (romAt(c.S, 2, 4) ? 9 : 0), q: c => `Exclusiva: fuentes del vestuario dicen que a ${rn(c)}… le gusta usted. Dicen que dibuja corazones en la pizarra táctica.`, o: () => [
      Object.assign({ t: '😳 … Siguiente pregunta, por favor.', g: 1 }, romStep(1)),
      Object.assign({ t: 'Aquí somos profesionales. La pizarra es para flechas, no para corazones.', g: 2 }, romStep(0, { board: 0.5 })),
      Object.assign({ t: '¿Corazones? ¿De qué color? Pregunto por… cuestiones tácticas.', g: 1 }, romStep(2, { fans: 0.003 })),
      Object.assign({ t: 'Eso es mentira y ustedes lo saben.', g: 0 }, romStep(-1))] },
    { id: 'rom3', w: c => (romAt(c.S, 3, 5) ? 9 : 0), q: c => `Les han pillado a usted y a ${rn(c)} compartiendo croquetas en una tasca a las dos de la mañana. ¿Reunión táctica?`, o: () => [
      Object.assign({ t: 'Totalmente. Las croquetas eran los centrales. Hablábamos de la línea de cuatro.', g: 2 }, romStep(1)),
      Object.assign({ t: 'Mi vida privada es privada. Las croquetas, también.', g: 1 }, romStep(1)),
      Object.assign({ t: 'Me habéis pillado. Pero eran de jamón, y eso no lo voy a negar.', g: 1 }, romStep(2, { fans: 0.004 })),
      Object.assign({ t: 'Coincidencia. Tengo muchas croquetas en mi vida.', g: 0 }, romStep(-1))] },
    { id: 'rom4', w: c => (romAt(c.S, 4, 4) ? 9 : 0), q: c => (c.S.romance.aff >= 2 ? `${rn(c)} ha celebrado su último gol haciendo un corazón hacia el banquillo. ¿Algo que declarar?` : `${rn(c)} dice que usted es «como ${majo(c.S)} que le explica el fuera de juego». ¿Cómo lo encaja?`), o: c => (c.S.romance.aff >= 2 ? [
      { t: 'Que me ha dedicado un gol. Y yo le dedico la temporada.', g: 2, arc: romFinish, fx: { fans: 0.005 } },
      { t: 'Que el amor y el fútbol no se mezclan… pero hoy un poquito sí.', g: 2, arc: romFinish },
      { t: 'Sin comentarios. Pero que no pare de marcar.', g: 1, arc: romFinish }] : [
      { t: 'Con deportividad. El fuera de juego se lo seguiré explicando, que no lo pilla.', g: 2, arc: romFinish },
      { t: 'Friendzone confirmada. Lo superaré con una caña.', g: 1, arc: romFinish, fx: { fans: 0.003 } },
      { t: c.S.mgrG === 'F' ? 'Yo tampoco estaba interesada. Que conste.' : 'Yo tampoco estaba interesado. Que conste.', g: 0, arc: romFinish, fx: { team: -0.5 } }]) }
  ];
  QS.push(...ROM);
  RESULT.push('rom1', 'rom2', 'rom3', 'rom4');

  // ------------------------------------------------------------ Giros de guion: el lío a escondidas
  // Muy de vez en cuando, con un flechazo en marcha, otra persona del vestuario también se fija en ti. Nunca hay
  // botón de «aceptar»: es la prensa la que tira del hilo con rumores, y según cómo respondas se destapa o se apaga.
  // Si se destapa: triángulo en el vestuario, moral por los suelos y alguien pide salir. Vale para entrenador con
  // jugadora y para entrenadora con jugador (los textos no dan por hecho el género).
  function affairMaybe(S) {
    const r = S.romance;
    if (!crossG(S) || S.affair || !r || r.stage < 2 || (r.done && !r.win) || Math.random() > 0.18) return;
    const sq = W.squad(S, S.user).filter(p => p.id !== r.pid && p.age >= 20);
    if (!sq.length) return;
    S.affair = { pid: pick(sq).id, stage: 1, risk: 0.25, w: S.week, s: S.season };
  }
  const affAt = (S, stage, gap) => { const a = S.affair; return crossG(S) && a && !a.done && a.stage === stage && S.players[a.pid] && S.romance && S.players[S.romance.pid] && ago(S, a) >= gap; };
  const an = c => c.S.players[c.S.affair.pid].short;
  const affStep = (dr, fx) => Object.assign({ arc: S => { const a = S.affair; a.risk = Math.max(0, a.risk + dr); a.stage++; a.w = S.week; a.s = S.season; } }, fx ? { fx } : {});
  function affEnd(S, dr) {
    const a = S.affair, r = S.romance, club = S.clubs[S.user];
    const p = S.players[a.pid], q = r && S.players[r.pid];
    a.done = true;
    const calm = lv(S, 'pre1') * 0.08 + lv(S, 'dis3') * 0.05;
    if (Math.random() < Math.max(0.05, a.risk + dr - calm)) {
      a.exposed = true;
      if (TL.Persona) TL.Persona.signal(S, 'lio');
      const N = TL.News.fx;
      N.board(S, -3); N.fans(S, -0.006); N.teamMor(S, -2);
      if (p) { N.mor(p, -15); p.listed = true; }
      if (q) { N.mor(q, -18); if (r) { r.done = true; r.win = false; } }
      TL.News.add(S, 'polemica', `Triángulo en el vestuario del ${club.name}`, `Salen a la luz las fotos de ${S.manager} con ${p ? p.short : 'alguien de la plantilla'}. ${q ? q.short : 'El vestuario'} no se lo toma nada bien y ${p ? p.short : 'una de las partes'} pide salir del club.`, club.id, a.pid, 'neg');
      return 'Mañana estará en todas partes.';
    }
    TL.News.add(S, 'redes', 'El rumor se apaga', `Nadie consigue una sola foto. Lo del técnico del ${club.name} se queda en cotilleo de tertulia.`, club.id, null, 'pos');
    return 'El rumor se desinfla. Nadie se lo compra.';
  }
  const AFF = [
    { id: 'aff1', w: c => (affAt(c.S, 1, 2) ? 9 : 0), q: c => `Dicen que le han visto salir de un hotel con ${an(c)}, y no es ${rn(c)}. ¿Qué hay de cierto?`, o: () => [
      Object.assign({ t: 'Concentración del equipo. Hay hoteles y hay rumores, y yo solo conozco los primeros.', g: 2 }, affStep(-0.08)),
      Object.assign({ t: 'Era una reunión de nutrición. Muy… nutritiva.', g: 1 }, affStep(0.15, { fans: 0.002 })),
      Object.assign({ t: 'Mi vida privada es mía. Y punto.', g: 1 }, affStep(0.05)),
      Object.assign({ t: 'Ustedes ven cosas donde no las hay. Vayan al oculista.', g: 0 }, affStep(0.1, { board: -0.5 }))] },
    { id: 'aff2', w: c => (affAt(c.S, 2, 3) ? 9 : 0), q: c => `${rn(c)} y ${an(c)} no se hablan en los entrenamientos. ¿Hay mal rollo en el vestuario?`, o: () => [
      Object.assign({ t: 'Discusiones de fútbol: por dentro o por fuera. Lo arreglo yo.', g: 2 }, affStep(-0.06, { team: 0.3 })),
      Object.assign({ t: 'Cada uno tiene sus amistades. No hace falta irse de cañas con todo el mundo.', g: 1 }, affStep(0.04)),
      Object.assign({ t: 'Pregúntenselo directamente.', g: 0 }, affStep(0.15)),
      Object.assign({ t: 'Aquí se viene a competir. Lo de fuera se queda fuera.', g: 2, need: ['dis3', 1] }, affStep(-0.12))] },
    { id: 'aff3', w: c => (affAt(c.S, 3, 3) ? 9 : 0), q: c => `Última hora: un paparazzi asegura tener fotos suyas con ${an(c)}. ¿Algo que decir antes de que salgan?`, o: () => [
      { t: 'Que las publiquen. Saldré yo con cara de cansado y un café. Poco más.', g: 2, arc: S => { S._affRx = affEnd(S, -0.1); } },
      { t: 'Que se compren una cámara mejor.', g: 1, arc: S => { S._affRx = affEnd(S, 0.05); } },
      { t: 'Sin comentarios.', g: 1, arc: S => { S._affRx = affEnd(S, 0); } },
      { t: 'Hablaré con mis abogados esta misma noche.', g: 0, arc: S => { S._affRx = affEnd(S, 0.15); }, fx: { board: -0.5 } }] }
  ];
  QS.push(...AFF);
  RESULT.push('aff1', 'aff2', 'aff3');

  // ------------------------------------------------------------ Variedad
  // Cada pregunta tiene varias formas de preguntarse y cada respuesta varias formas de decirse (banco de frases y
  // carisma). Antes se les pegaban entradillas y coletillas al azar; quedaban frases sin sentido y se quitaron.

  // ------------------------------------------------------------ Efectos
  function apply(S, fx, log) {
    const N = TL.News && TL.News.fx;
    if (!fx || !N) return;
    if (fx.team) { N.teamMor(S, fx.team); log.team = (log.team || 0) + fx.team; }
    if (fx.pl && S.players[fx.pl[0]]) { N.mor(S.players[fx.pl[0]], fx.pl[1]); log.pl = log.pl || {}; log.pl[fx.pl[0]] = (log.pl[fx.pl[0]] || 0) + fx.pl[1]; }
    if (fx.board) { N.board(S, fx.board); log.board = (log.board || 0) + fx.board; }
    if (fx.fans) { N.fans(S, fx.fans); log.fans = (log.fans || 0) + fx.fans; }
    if (fx.rival && fx.rivalClub) { log.rival = true; S.prensaRival = { club: fx.rivalClub.id, season: S.season }; const co = TL.Rivales && TL.Coach.of(S, fx.rivalClub.id); if (co) TL.Rivales.bump(co, -8); }
    if (fx.fine && Math.random() < fx.fine[0]) { const f = N.fineClub(S, S.user, fx.fine[1] * (0.8 + Math.random() * 0.4)); log.fine = (log.fine || 0) + f; }
  }
  /** Final del minijuego: con dos buenas seguidas, redonda; si no, no has convencido o se te ha ido de las manos. */
  function verdict(S, st) {
    const club = S.clubs[S.user];
    const ps = S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 });
    ps.n++; ps.bestStreak = Math.max(ps.bestStreak, st.best);
    if (st.twisted) { ps.twists++; if (st.log.twistOk) ps.twistOk++; }
    const badN = st.marks.filter(x => x === 0).length;
    ps.rep = U.clamp(ps.rep + (st.best >= NEED_STREAK ? 6 : -2 - badN * 2), 0, 100);
    if (st.best >= NEED_STREAK) ps.wins++;
    if (st.best >= NEED_STREAK) {
      apply(S, { team: 1.5, board: 1.5, fans: 0.006 }, st.log);
      if (TL.News) TL.News.add(S, 'club', `${S.manager}, sobresaliente ante los micrófonos`, `El técnico de ${club.name} firmó una rueda de prensa impecable tras el partido.`, club.id, null, 'pos');
      return { win: true, title: 'Rueda de prensa redonda', text: 'Has tenido a la sala en la palma de la mano.' };
    }
    const bad = st.marks.filter(x => x === 0).length;
    apply(S, { board: -1 - bad * 0.5, fans: -0.002 * bad, team: bad >= 2 ? -1 : 0 }, st.log);
    if (bad >= 2 && TL.News) TL.News.add(S, 'polemica', `Rueda de prensa tensa de ${S.manager}`, `Las respuestas del técnico de ${club.name} no gustaron ni en la sala ni en el club.`, club.id, null, 'neg');
    return { win: false, title: bad >= 2 ? 'Se te ha ido de las manos' : 'No has convencido', text: bad >= 2 ? 'La sala se queda con tus peores frases.' : `Te ha faltado encadenar ${NEED_STREAK} buenas respuestas seguidas.` };
  }
  /** Lo que ha supuesto, en palabras. */
  function summary(S, log) {
    const out = [];
    if (log.team > 1) out.push('La plantilla agradece tus palabras.');
    else if (log.team < -1) out.push('En el vestuario no ha sentado bien lo que has dicho.');
    for (const id in log.pl || {}) {
      const p = S.players[id], d = log.pl[id];
      if (!p) continue;
      if (d >= 3) out.push(`${p.short} se siente valorado.`);
      else if (d <= -2) out.push(`${p.short} se ha quedado tocado.`);
    }
    if (log.board >= 1) out.push('La directiva valora tu actitud.');
    else if (log.board <= -0.8) out.push('A la directiva no le ha gustado.');
    if (log.fans > 0.004) out.push('La afición se queda con tu mensaje.');
    else if (log.fans < -0.002) out.push('A la afición no le ha gustado.');
    if (log.rival) out.push('Tus palabras llegarán al vestuario rival.');
    if (log.twistBad) out.push(`Mañana abrirán con «${log.twistBad}».`);
    if (log.twistOk) out.push('Intentaron retorcer tus palabras, pero no coló.');
    if (log.fine) out.push(`Competición abre expediente por tus declaraciones: multa de ${U.money(log.fine)}.`);
    if (log.spons) out.push(`Un patrocinador se distancia: dejas de ingresar ${U.money(log.spons)}.`);
    return out;
  }

  // ------------------------------------------------------------ Muletillas
  // Tu frase de la casa. La primera rueda de prensa puedes inventártela; luego, cada vez que la sueltas, se hace más
  // famosa (sobre todo si ganas). La fama desbloquea cosas: se hace viral, camisetas con la frase, un anuncio de
  // televisión, la grada te la canta… Pero si la repites después de una paliza, te convierten en meme.
  const MULES = [
    { id: 'bocata', t: 'Aquí se viene llorado de casa.', shirt: 'VENIR LLORADO' },
    { id: 'sudar', t: 'El que no sude la camiseta, que se la quite y se vaya a casa.', shirt: 'SÚDALA O VETE' },
    { id: 'carrerilla', t: 'Ni un paso atrás. Ni para coger impulso.', shirt: 'NI UN PASO ATRÁS' },
    { id: 'memoria', t: 'Yo no olvido. Tengo los clips guardados.', shirt: 'TENGO LOS CLIPS' },
    { id: 'abuela', t: 'Esto lo gana mi abuela en zapatillas de andar por casa.', shirt: 'EN ZAPATILLAS DE CASA' },
    { id: 'cafe', t: 'Mañana, café solo, cara de perro y a currar.', shirt: 'CARA DE PERRO' },
    { id: 'tortilla', t: 'La tortilla, con cebolla. Y el fútbol, con mala leche.', shirt: 'CON MALA LECHE' },
    { id: 'aura', t: 'Este equipo tiene un aura que te cagas.', shirt: 'AURA QUE TE CAGAS' },
    { id: 'pancho', t: 'A llorar a la llorería.', shirt: 'A LLORAR A LA LLORERÍA' },
    { id: 'cana', t: 'Se gana, se celebra y el lunes, a currar como cabrones.', shirt: 'COMO CABRONES' },
    { id: 'lobos', t: 'Aquí no venimos a hacer amigos. Venimos a quitar puntos.', shirt: 'A QUITAR PUNTOS' }
  ];
  const STEPS = [
    { at: 3, id: 'viral', title: f => `«${f}» se hace viral`, text: 'Tu frase es trend en TikTok. Hasta los críos la dicen en el patio y alguien ya la ha remezclado con reguetón.', fx: S => TL.News.fx.fans(S, 0.006) },
    { at: 6, id: 'shirts', title: () => 'Camisetas con tu frase', text: 'La tienda del club agota una camiseta con tu muletilla.', fx: S => { S.clubs[S.user].cash += 60000; } },
    { at: 10, id: 'ad', title: () => 'Te llaman para un anuncio', text: 'Una marca de patatas fritas te ficha para un anuncio. Tu cara de póker en el plató ya es un meme, pero pagan bien.', fx: S => { S.clubs[S.user].cash += 180000; TL.News.fx.board(S, 1); } },
    { at: 15, id: 'chant', title: () => 'La grada canta tu frase', text: 'El fondo ya tiene cántico nuevo. El vestuario lo sabe y se viene arriba.', fx: S => { TL.News.fx.fans(S, 0.008); TL.News.fx.teamMor(S, 2); } }
  ];
  const muleOf = S => S.mule && MULES.find(x => x.id === S.mule.id);
  /** ¿La soltaste en la rueda de prensa anterior? Entonces ya se la saben. */
  const muleAgain = S => !!(S.mule && S.mule.lastN != null && S.mule.lastN === ((S.prensaStats && S.prensaStats.n) || 0) - 1);
  /** Cómo sale la muletilla: con cualquiera, bien; tras una derrota, a medias; tras una paliza o repetida, mal. */
  function muleQ(S, c) {
    if (muleAgain(S)) return 0;
    if (c.diff <= -3) return -1;
    return c.diff < 0 ? 1 : 2;
  }
  function muleRule(S, c) {
    if (muleAgain(S)) return 'La soltaste en la última rueda de prensa: ya se la saben y no hará nada. Mejor guárdala para otro día.';
    if (c.diff <= -3) return 'Tras una paliza no cuela: te quita aplomo y acabará en meme.';
    if (c.diff < 0) return 'Vale con cualquier periodista, pero tras una derrota cala a medias: la sala cede un poco.';
    return 'Vale con cualquier periodista: la sala cede.';
  }
  /** La sueltas en esta pregunta: lo que pasa depende de cómo ha ido el partido (y de si la repites). */
  function useMule(S, c) {
    const mu = S.mule, f = muleOf(S), f0 = mu.fame || 0, g = muleQ(S, c);
    mu.uses = (mu.uses || 0) + 1; mu.lastN = (S.prensaStats && S.prensaStats.n) || 0;
    let react;
    if (g === 0) { mu.fame += 0.2; react = 'Otra vez la misma frase. La sala ya se la sabe: nadie se ríe.'; }
    else if (c.diff > 0) { mu.fame += 1.5; react = 'La sala se ríe. Alguien ya lo está subiendo a TikTok.'; }
    else if (c.diff === 0) { mu.fame += 1; react = 'Sonrisas en la sala.'; }
    else if (c.diff <= -3) { mu.fame += 0.5; mu.meme = (mu.meme || 0) + 1; react = 'Silencio incómodo. Cringe máximo: eso acaba en meme.'; }
    else { mu.fame += 0.5; react = 'Alguna risa nerviosa.'; }
    if (lv(S, 'se_show')) mu.fame += mu.fame - f0;   // Tu sello: Showman
    if (mu.merch && c.diff > 0) { const k = Math.round(4000 + Math.random() * 6000); S.clubs[S.user].cash += k; R.log.merch = (R.log.merch || 0) + k; }
    if (mu.meme === 2 && !mu.memed && TL.News) { mu.memed = true; TL.News.add(S, 'polemica', `«${f.t}», el meme de la jornada`, `Las redes se ceban con la frase de ${S.manager} tras la derrota.`, S.user, null, 'neg'); TL.News.fx.board(S, -1); }
    return { g, react };
  }
  function muleSteps(S) {
    const mu = S.mule, f = muleOf(S), out = [];
    if (!mu || !f) return out;
    mu.got = mu.got || [];
    for (const st of STEPS) if (mu.fame >= st.at && !mu.got.includes(st.id)) {
      mu.got.push(st.id); if (st.id === 'shirts') mu.merch = true;
      st.fx(S);
      if (TL.News) TL.News.add(S, 'club', st.title(f.t), st.text, S.user, null, 'pos');
      out.push(`${st.title(f.t)}. ${st.text}`);
    }
    return out;
  }

  // ------------------------------------------------------------ Titulares retorcidos
  // De vez en cuando (no siempre) un medio sensacionalista coge una respuesta normal y la retuerce hasta hacerla
  // parecer otra cosa. Te repregunta con el titular ya escrito y tienes que apagar el fuego… o echarle gasolina.
  const TABLOIDS = ['El Chismoso', 'Titular Fácil', 'ClickGol', 'La Lupa Rosa', 'Al Rojo Deportivo'];
  const SLY = ['Bruno Rapiña', 'Sonia Morbo', 'Ramón Cebo', 'Vero Trending'];
  function twist(S, a, c) {
    const co = S.manager, t = a.t.toLowerCase(), F = S.gender === 'F';
    const pid = a.fx && a.fx.pl && S.players[a.fx.pl[0]] ? a.fx.pl[0] : (c.star != null ? c.star : c.guest);
    const nm = pid != null && S.players[pid] ? S.players[pid].short : 'una futbolista';
    const out = [];
    if (F && pid != null && /(físic|fuerte|forma|cuerpo|espectacular|zurda|pulm|hambre|valorad|talento|diferente)/.test(t + ' ' + (a.fx && a.fx.pl ? 'valorad' : '')))
      out.push(`${co}, en el punto de mira por sus comentarios sobre el físico de ${nm}`, `«¿Espectacular?»: la frase de ${co} sobre ${nm} que incomoda al vestuario`);
    R.twistPid = pid; R.twistHot = F && pid != null && out.length >= 2;
    if (a.fx && a.fx.pl && a.fx.pl[1] > 0) out.push(`${co} desprecia al resto: «aquí solo hay ${F ? 'una' : 'uno'}»`);
    if (a.fx && a.fx.pl && a.fx.pl[1] < 0) out.push(`${co} humilla a ${nm} delante de toda España`);
    if (/(culpa|mía|mio|asumo|perdón|disculpa|equivoqu)/.test(t)) out.push(`${co} entona el mea culpa: ¿preparando la despedida?`);
    if (/(caf|cena|bocadillo|tortilla|patatas|desayun)/.test(t)) out.push(`${co} reconoce que el equipo funciona «a base de café» y Sanidad toma nota`);
    if (/(respeto|gran equipo|mérito)/.test(t)) out.push(`${co} se arrodilla ante el ${c.opp.name}`);
    if (/(árbitro|colegiado|amarillo|repetición)/.test(t)) out.push(`${co} insinúa un complot arbitral contra su club`);
    if (/(afición|grada|gente|casa)/.test(t)) out.push(`${co} pone deberes a su propia afición`);
    if (/(club|directiva|presidente|arriba|dinero)/.test(t)) out.push(`Guerra abierta: ${co} lanza un mensaje a la directiva`);
    out.push(`${co} deja caer que el vestuario está roto`, `Lectura entre líneas: ${co} ya mira a otro banquillo`);
    const spec = out.slice(0, -2);
    return pick(spec.length && Math.random() < 0.85 ? spec : out.slice(-2));
  }
  /** El sensacionalista retuerce lo que has dicho: el titular baja un paso y lo contestas con una carta (sin coste de
   *  remate). Si lo vuelves a subir, no cuela; si no, mañana sale retorcido. */
  function showTwist(a) {
    const S = R.c.S, h = head(), tw = twist(S, a || { t: '', fx: {} }, R.c);
    R.twisted = tw;
    if (h) { R.twistFrom = h.st; h.st = Math.max(0, h.st - 1); h.twist = tw; h.worse = false; h.plays = 0; }
    const panel = document.querySelector('#prensa .pr-panel');
    panel.querySelector('.pr-q').innerHTML = `<small>${esc(pick(SLY))} · ${esc(pick(TABLOIDS))} <span class="pr-n">repregunta</span></small>${taste('sensa')}`
      + (h ? headHtml(h) : `<span class="pr-head">${esc(tw)}</span>`) + ' <span class="pr-qt"></span>';
    const calm = lv(S, 'pre1') >= 1 || lv(S, 'dis3') >= 1;
    const opts = [
      { t: 'Lo tienen grabado. Pongan la frase entera y que la gente juzgue.', cat: 'tec', g: calm ? 2 : 1, fx: { board: 0.3 } },
      { t: 'Ustedes no hacen periodismo, hacen ficción. Y mala.', cat: 'pol', g: 1, fx: { fans: 0.004, board: -0.8 } },
      { t: 'Si quieren, también les firmo la portada.', cat: 'hu', g: 0, fx: { fans: 0.002 } }
    ];
    // Con Portavoz, la carta Humilde se convierte en llamar a su director
    if (lv(S, 'pre2') >= 1) opts.push({ t: 'Mi jefe de prensa hablará con su director esta misma noche.', cat: 'hum', g: 2, fx: { board: 0.5 }, need: ['pre2', 1] });
    // El titular se contesta con tu mano, como el resto: la frase sale del estilo de la carta que juegues
    R.lines = opts; R.inFollow = true; R.inTwist = true; R.remate = false;
    R.rep = { n: pick(SLY), m: pick(TABLOIDS), t: 'sensa', g: 0 };
    R.cur = playable(S); R.sel = null;
    meter();
    renderHand();
    const stage = document.querySelector('#prensa .pr-stage');
    if (stage) { stage.classList.remove('murmur'); void stage.offsetWidth; stage.classList.add('murmur'); }
    burst(9); react(RX.scoop, 4);
    if (TL.SFX && TL.SFX.typewriter) TL.SFX.typewriter();   // el titular ya se está escribiendo
    typeIn(panel.querySelector('.pr-qt'), 'Así titularemos mañana. ¿Algo que añadir?', repVoice(R.rep), () => { if (R.cur) startClock(); });
  }
  /** ¿Cuela el titular retorcido? No, si con tu respuesta lo has vuelto a subir (o, con Encanto, a veces aunque no). */
  function settleTwist(S, a, ok) {
    const club = S.clubs[S.user];
    if (!ok && lv(S, 'se_encanto') && Math.random() < 0.35) { R.log.twistOk = R.twisted; const h = head(); if (h) { h.st = R.twistFrom; h.twist = null; } return 'Les guiñas un ojo y el titular se desinfla. Hasta el periodista se sonroja.'; }   // Tu sello: Encanto
    if (ok) { R.log.twistOk = R.twisted; const h = head(); if (h && h.st >= R.twistFrom) h.twist = null; return 'El titular retorcido se desinfla. Nadie se lo compra.'; }
    if (TL.News) TL.News.add(S, 'polemica', R.twisted, `${pick(TABLOIDS)} saca de contexto unas palabras del técnico de ${club.name}. Las redes, divididas.`, club.id, null, 'neg');
    TL.News.fx.board(S, -0.8); TL.News.fx.fans(S, -0.002);
    R.log.twistBad = R.twisted;
    const hot = R.twistHot && /físico|Espectacular/.test(R.twisted);
    if (crossG(S) && !S.romance && R.twistPid != null && S.players[R.twistPid] && S.players[R.twistPid].club === S.user && (hot ? Math.random() < 0.3 : Math.random() < 0.04))
      { S.romance = { pid: R.twistPid, stage: 1, w: S.week, s: S.season, aff: 0 }; if (TL.Persona) TL.Persona.signal(S, 'flechazo'); }
    return 'Mañana estará en todas partes.';
  }

  // ------------------------------------------------------------ Escena y minijuego: la portada
  // Cada pregunta trae un titular que el periodista ya tiene en la cabeza (data/game/prensa/portada.js). Contestas con
  // una carta de tu mano y el titular se mueve: de ellos, a medias, tuyo. Una carta de tono sola lo deja a medias; para
  // que sea tuyo hace falta una carta de tema que encaje, el testimonio de quien lo vivió o rematar con otra carta
  // (cuesta una ficha de aplomo; la muletilla remata gratis). Dos titulares tuyos y te has ganado a la sala; sin fichas,
  // pierdes los papeles. Cada titular lo lee alguien: el vestuario, la directiva, la afición o un jugador. Las
  // preguntas de postura (tu personalidad, la sociedad, tu vida privada) se contestan tal cual, sin cartas: ahí
  // decides quién eres. Antes de empezar eliges quién te acompaña. Ver docs/PRENSA.md.
  // Los estilos de las cartas de tono. aud: a quién suele gustar cada estilo (lo cuenta la primera vez que lo usas).
  const CATS = {
    hum: { n: 'Humilde', ic: '🙏', aud: { vest: 1, dir: 2, afi: 0, sala: 0 } },
    pro: { n: 'Protectora', ic: '🛡️', aud: { vest: 2, dir: -1, afi: 1, sala: 0 } },
    dur: { n: 'Exigente', ic: '🔨', aud: { vest: -2, dir: 2, afi: 1, sala: 1 } },
    pol: { n: 'Polémica', ic: '🔥', aud: { vest: 1, dir: -2, afi: 2, sala: 1 } },
    eva: { n: 'Evasiva', ic: '🤐', aud: { vest: 0, dir: 0, afi: -1, sala: -2 } },
    tec: { n: 'Técnica', ic: '🧠', aud: { vest: 1, dir: 1, afi: 0, sala: 1 } },
    amb: { n: 'Ambiciosa', ic: '🚀', aud: { vest: 1, dir: -1, afi: 2, sala: 0 } },
    hu: { n: 'Humor', ic: '😂', aud: { vest: 1, dir: 0, afi: 1, sala: 2 } }
  };
  const HAND_CATS = ['hum', 'pro', 'dur', 'pol', 'tec', 'amb', 'hu'];
  const AUD = { vest: 'el vestuario', dir: 'la directiva', afi: 'la afición', sala: 'la prensa' };
  // Tus fichas de aplomo (más una con Don de gentes y otra si vas sin acompañante), las cartas de la mano y cuántas de tema
  const APLOMO = 3, HAND = 4, MAX_TEMA = 2;
  const ST_W = ['de ellos', 'a medias', 'tuyo'];
  // Por qué tienes cada carta de tono: la mano sale del partido (y de tu forma de ser)
  const WHY_T = { always: 'Siempre la tienes', win: 'Por la victoria', draw: 'Por el empate', loss: 'Por la derrota', ref: 'Por el árbitro',
    big: 'Por ser un partido grande', pique: 'Hay pique con el rival', nat: 'Va con tu forma de ser', sello: 'Tu sello' };
  // Lo que aún no conoces está oculto: el estilo de cada respuesta y el carácter de cada acompañante se aprenden
  // usándolos (la primera vez que contestas con un estilo, o tras ir a la sala con alguien).
  const knownSt = S => S.pressKnown || (S.pressKnown = { cat: {}, pl: {} });
  const styleKnown = (S, cat) => !!knownSt(S).cat[cat];
  const persKnown = (S, pid) => !!knownSt(S).pl[pid] || !!(TL.Social && TL.Social.known && TL.Social.known(S, pid) >= 2);
  function learnStyle(S, cat) {
    if (!CATS[cat] || styleKnown(S, cat)) return null;
    knownSt(S).cat[cat] = true;
    const C = CATS[cat], up = [], dn = [];
    for (const k in C.aud) { if (C.aud[k] > 0.4) up.push(AUD[k]); else if (C.aud[k] < -0.4) dn.push(AUD[k]); }
    const a = x => ('a ' + x).replace(/^a el /, 'al ');
    const list = (l, y) => (l.length > 1 ? l.slice(0, -1).join(', ') + ` ${y} ` + l[l.length - 1] : l[0]);
    return `Descubres el estilo ${C.ic} ${C.n}${up.length ? `: gusta ${list(up.map(a), 'y')}` : ''}${dn.length ? `${up.length ? ';' : ':'} no gusta ${list(dn.map(a), 'ni')}` : ''}.`;
  }
  function learnPers(S, comp) {
    if (!comp || knownSt(S).pl[comp.p.id]) return null;
    knownSt(S).pl[comp.p.id] = comp.pers;
    return `Ahora sabes que ${comp.p.short} es ${persInfo(S, comp.pers).n.toLowerCase()} ante la prensa.`;
  }
  function catOf(o) {
    if (o.cat) return o.cat;
    const fx = o.fx || {}, t = (o.t || '').toLowerCase();
    if (o.need) return /^tac|^can|^fis|^neg/.test(o.need[0]) ? 'tec' : /^mot/.test(o.need[0]) ? 'pro' : 'hum';
    if (fx.fine || fx.rival || /árbitro|robad|colegiado|amarillo|vergüenza|escándalo/.test(t)) return 'pol';
    if ((fx.pl && fx.pl[1] < 0) || (fx.team || 0) < -0.4) return 'dur';
    if (/jaja|bocadillo|croqueta|caña|tiktok|abuela|netflix|wallapop|ryanair|spotify|speedrun|unboxing/.test(t)) return 'hu';
    if (fx.pl && fx.pl[1] > 0) return 'pro';
    if (o.g === 1 && !Object.keys(fx).length) return 'eva';
    if (/siguiente|no voy a|prefiero no|sin comentarios|no tengo nada|no entro/.test(t)) return 'eva';
    if (fx.fans && !(fx.board > 0)) return 'amb';
    if ((fx.board || 0) > 0) return /pizarra|detall|sistema|líneas|presión|transicion|plan/.test(t) ? 'tec' : 'hum';
    if ((fx.team || 0) > 0) return 'pro';
    return 'eva';
  }
  // Periodistas: tipo (qué les gusta) y memoria entre ruedas de prensa
  const REPS = [
    ['Marta Ibarra', 'Diario Deportivo', 'serio'], ['Luis Cardoso', 'Radio Estadio', 'local'], ['Nerea Sanz', 'La Grada TV', 'local'],
    ['Pablo Ferrán', 'El Balcón', 'serio'], ['Lucía Mendo', 'Mundo Gol', 'serio'], ['Óscar Rial', 'Pizarra FM', 'serio'],
    ['Irene Valdés', 'Onda Fútbol', 'local'], ['Bruno Rapiña', 'El Chismoso', 'sensa'], ['Sonia Morbo', 'ClickGol', 'sensa'],
    ['Ramón Cebo', 'Titular Fácil', 'sensa'], ['Vero Trending', 'La Lupa Rosa', 'sensa'], ['Hugo Ledesma', 'Al Larguero Digital', 'rival']
  ];
  const REP_T = { serio: 'serio', local: 'de la casa', sensa: 'sensacionalista', rival: 'del rival' };
  // Cada tipo de periodista: dos estilos que le encantan (2) y dos que no soporta (−1); lo demás le da igual (0)
  const PREF = {
    serio: { hum: 2, pro: 0, dur: 0, pol: -1, eva: 0, tec: 2, amb: 0, hu: -1 },
    local: { hum: 0, pro: 2, dur: -1, pol: 0, eva: 0, tec: -1, amb: 2, hu: 0 },
    sensa: { hum: -1, pro: 0, dur: 0, pol: 2, eva: -1, tec: 0, amb: 0, hu: 2 },
    rival: { hum: 2, pro: -1, dur: 2, pol: 0, eva: 0, tec: 0, amb: -1, hu: 0 }
  };
  const mem = S => S.pressMem || (S.pressMem = {});
  // Repreguntas según el estilo de tu respuesta
  const FOLLOW = {
    eva: ['Insisto, míster: ¿no va a contestar a la pregunta?', [
      { t: 'Vale, se lo digo: no estuvimos finos y lo sabemos.', cat: 'hum', g: 2, fx: { board: 0.3 } },
      { t: 'Ya he contestado. Siguiente, por favor.', cat: 'eva', g: 0 },
      { t: 'Le contesto con datos: perdimos los duelos y eso no se negocia.', cat: 'tec', g: 2 }]],
    pol: ['¿Está acusando directamente al árbitro?', [
      { t: 'Digo lo que ha visto todo el estadio. Y lo mantengo.', cat: 'pol', g: 1, fx: { fine: [0.45, 5000], fans: 0.003 } },
      { t: 'No acuso a nadie. Pido que se revise y ya está.', cat: 'hum', g: 2, fx: { board: 0.4 } },
      { t: 'Le acuso de tener un mal día. Como todos alguna vez.', cat: 'hu', g: 1 }]],
    dur: ['¿Está diciendo que alguno no tiene nivel para este equipo?', [
      { t: 'Digo que aquí se exige. El que no lo entienda, lo entenderá.', cat: 'dur', g: 1, fx: { team: -1 } },
      { t: 'No. Digo que todos podemos dar más, empezando por mí.', tF: 'No. Digo que el equipo puede dar más, empezando por mí.', cat: 'hum', g: 2, fx: { team: 0.5 } },
      { t: 'Lo que pasa en el vestuario se queda en el vestuario.', cat: 'eva', g: 1 }]],
    amb: ['¿Y si no lo consigue? ¿Se iría?', [
      { t: 'Si no lo consigo, que me lo digan. Pero lo vamos a conseguir.', cat: 'amb', g: 1, fx: { fans: 0.003 } },
      { t: 'Me iría con la cabeza alta y el trabajo hecho.', cat: 'hum', g: 2, fx: { board: 0.4 } },
      { t: 'Eso es una pregunta para mayo. Estamos en otro mes.', cat: 'hu', g: 1 }]],
    pro: ['¿Aunque haya fallado? ¿No es demasiado blando con los suyos?', [
      { t: 'Blando no. Justo. Al que se equivoca, se le corrige dentro.', cat: 'tec', g: 2, fx: { board: 0.3 } },
      { t: 'Con los míos, siempre. Que se metan conmigo, no con ellos.', tF: 'Con las mías, siempre. Que se metan conmigo, no con ellas.', cat: 'pro', g: 1, fx: { team: 0.8, board: -0.3 } },
      { t: 'Si quiere un sargento, hay películas muy buenas.', cat: 'hu', g: 1 }]],
    hum: ['¿No le preocupa parecer débil ante el vestuario?', [
      { t: 'Reconocer errores es de fuertes. Débil es esconderse.', cat: 'hum', g: 2, fx: { team: 0.4 } },
      { t: 'Débil no. Y el domingo lo verán.', cat: 'amb', g: 1, fx: { fans: 0.002 } },
      { t: 'Prefiero no seguir por ahí.', cat: 'eva', g: 0 }]],
    tec: ['Eso suena a excusa de pizarra. ¿Y la actitud?', [
      { t: 'La actitud ha sido buena. El problema estaba donde le digo.', cat: 'tec', g: 2 },
      { t: 'Ahí tiene razón: hubo jugadores que no estuvieron.', tF: 'Ahí tiene razón: hubo jugadoras que no estuvieron.', cat: 'dur', g: 1, fx: { team: -1 } },
      { t: 'La actitud se entrena. Y la vamos a entrenar.', cat: 'hum', g: 2, fx: { board: 0.3 } }]],
    hu: ['¿Le parece momento para bromas?', [
      { t: 'Tiene razón. Perdonen. Hoy no tocaba.', cat: 'hum', g: 2, fx: { board: 0.3 } },
      { t: 'Si no me río, lloro. Y llorar sale caro.', cat: 'hu', g: 1, fx: { fans: 0.002 } },
      { t: 'Siguiente pregunta.', cat: 'eva', g: 0 }]]
  };
  // Acompañantes: su forma de ser decide a quién convence cuando le pasas la pregunta (el comodín)
  const PERS = {
    lider: { n: 'Líder', d: 'Testimonio: convence a serios, a los de la casa y a los del rival; al sensacionalista, a medias. Si sale bien, te devuelve una ficha de aplomo.' },
    profesional: { n: 'Profesional', d: 'Testimonio: convence a serios y a los del rival; a los de la casa, a medias; al sensacionalista, nada.' },
    bromista: { n: 'Bromista', d: 'Testimonio: con un chiste se mete en el bolsillo a los de la casa y a los sensacionalistas. A los serios les sienta mal.' },
    bocazas: { n: 'Bocazas', d: 'Testimonio: encanta a los sensacionalistas y a los de la casa, y sube la afición. A serios y del rival les sienta mal. Y a veces se arranca solo.' },
    timido: { n: 'Tímido', d: 'Solo habla si el tema es suyo, y entonces llega: a los serios les encanta. Si no, se bloquea.' }
  };
  // Cómo le sienta el testimonio de cada carácter a cada tipo de periodista (2 le encanta · 1 le vale · 0 le da igual · −1 no lo soporta)
  const JOKER = { lider: { serio: 2, local: 2, rival: 2, sensa: 1 }, profesional: { serio: 2, rival: 2, local: 1, sensa: 0 },
    bromista: { local: 2, sensa: 2, rival: 1, serio: -1 }, bocazas: { sensa: 2, local: 2, serio: -1, rival: -1 } };
  function persInfo(S, kind) {
    if (kind === 'timido' && S.gender === 'F') return { n: 'Tímida', d: PERS.timido.d };
    return PERS[kind];
  }
  function persOf(S, p) {
    const pr = TL.Social && TL.Social.profile ? (() => { try { return TL.Social.profile(S, p); } catch (e) { return null; } })() : null;
    const tx = JSON.stringify(pr || {}).toLowerCase();
    if (/líder|lider|capit/.test(tx)) return 'lider';
    if (/bromist|payas|gracios/.test(tx)) return 'bromista';
    if (/tímid|timid|introvert/.test(tx)) return 'timido';
    if (/ego|bocaz|polém|conflict/.test(tx)) return 'bocazas';
    return ['lider', 'profesional', 'bromista', 'bocazas', 'timido'][(p.id * 7 + (p.age || 0)) % 5];
  }

  /** El jugador que te acompaña lleva la primera equipación del club (oficial si la conocemos). */
  function kitCss(club) {
    const K = club.kit || (window.TL_KITS && window.TL_KITS[club.name]);
    const c1 = K ? K[0][0] : club.c1 || '#888', c2 = K ? (K[0][1] || K[0][0]) : (club.c2 && club.c2 !== '#111' ? club.c2 : club.c1), p = K ? K[0][2] || '' : '';
    const c3 = K && K[0][3];
    if (c1 === c2 || !p) return { bg: c1, ring: c3 || (c2 === c1 ? 'rgba(255,255,255,.85)' : c2) };
    const bg = {
      s: `repeating-linear-gradient(90deg, ${c1} 0 14%, ${c2} 14% 28%)`,
      h: `repeating-linear-gradient(0deg, ${c1} 0 16%, ${c2} 16% 32%)`,
      c: `linear-gradient(90deg, ${c1} 39%, ${c2} 39% 61%, ${c1} 61%)`,
      v: `linear-gradient(90deg, ${c1} 50%, ${c2} 50%)`,
      x: `linear-gradient(135deg, ${c1} 38%, ${c2} 38% 62%, ${c1} 62%)`,
      k: `conic-gradient(${c1} 25%, ${c2} 0 50%, ${c1} 0 75%, ${c2} 0) 0 0 / 50% 50%`
    }[p] || c1;
    return { bg, ring: c3 || c2 };
  }
  const R = { c: null, qs: [], k: 0, log: {}, timers: [], raf: 0, onDone: null };
  // ---- Voces (animalés) y frases que se escriben: cada frase sale en un solo sitio, a su ritmo, con la voz de quien habla
  const FEM_REP = /^(Marta|Nerea|Lucía|Irene|Sonia|Vero|Ana|Laura|Carmen|Elena|Paula|Sara|Clara|Rosa|Eva|Julia|María|Raquel|Alba|Lola|Pepa|Mari|Carla|Dana)\b/;
  const seedOf = s => { let h = 7; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
  const repVoice = rep => ({ seed: seedOf(rep && rep.n), fem: !!(rep && rep.fem) || FEM_REP.test((rep && rep.n) || '') });
  const plVoice = p => ({ pid: p ? p.id : 7, fem: !!(R.c && R.c.S.gender === 'F') });
  /** Escribe el texto letra a letra con la voz de quien habla. Tocar el panel lo termina de golpe. done() al acabar. */
  function typeIn(el, text, who, done) {
    text = String(text || '');
    if (!el) { if (done) done(); return; }
    if (R.typingFin) R.typingFin();
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const B = TL.SFX && TL.SFX.babble && TL.SFX.on && TL.SFX.on() ? TL.SFX.babble : null;
    if (reduced || !text) { el.textContent = text; if (done) done(); return; }
    const voice = B ? B.typer(text, who) : null;
    const tok = {};
    let i = 0;
    const fin = () => { if (R.typing !== tok) return; R.typing = null; R.typingFin = null; el.textContent = text; el.classList.remove('typing'); if (done) done(); };
    R.typing = tok; R.typingFin = fin;
    el.textContent = ''; el.classList.add('typing');
    el.addEventListener('tl:fin', fin, { once: true });   // el Profe lo señala: se completa de golpe
    const tick = () => {
      if (R.typing !== tok) return;
      if (!el.isConnected) { R.typing = null; R.typingFin = null; return; }
      if (TL.Mentor && TL.Mentor.hold(tick)) return;   // mientras habla el Profe, la frase espera
      i++; el.textContent = text.slice(0, i);
      if (voice) voice(i - 1);
      const ch = text[i - 1];
      if (i < text.length) R.timers.push(setTimeout(tick, /[.!?…]/.test(ch) ? 150 : /[,;:]/.test(ch) ? 80 : 20)); else fin();
    };
    tick();
  }
  /** Lo siguiente (otra pregunta, el titular, el final) llega cuando tú quieras: botón al pie de lo que se ha dicho. */
  function waitNext(fn, label) {
    const q = document.querySelector('#prensa .pr-q');
    if (!q) { fn(); return; }
    R.goNext = fn;
    q.insertAdjacentHTML('beforeend', `<button class="btn primary block pr-go" data-act="pr-go">${esc(label || 'Siguiente')} ▸</button>`);
    const b = q.querySelector('.pr-go');
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function el(id) { return document.getElementById(id); }
  const timerOn = () => { try { return localStorage.getItem('touchline.prTimer') !== '0'; } catch (e) { return true; } };

  function open(S, m, me, onDone) {
    affairMaybe(S);
    const c = context(S, m, me), demo = demoDue(S);   // la primera te la dicta el Profe (sin preguntas de postura: esas son tuyas)
    stage(S, c, questions(c, demo), onDone, null, demo);
  }
  /** Monta la sala: la de después del partido o la previa (pre = el porqué del partido grande). */
  function stage(S, c, qs, onDone, pre, demo) {
    R.demo = demo && !pre ? { plan: null, i: 0, auto: false } : null;
    R.c = c; R.qs = qs; R.k = 0; R.log = {}; R.onDone = onDone || null; R.pre = pre ? { big: pre, own: 0, riv: 0 } : null;
    R.muleUsed = false; R.twisted = null; R.inTwist = false; R.twistAnswered = false; R.remate = false; R.over = false; R.lastA = null; R.sfHead = null;
    R.uses = {}; R.dirty = false;
    R.apl0 = R.apl = APLOMO + (lv(S, 'pre1') >= 1 ? 1 : 0); R.sel = null; R.hit = null;
    R.nuked = null; R.nickUsed = false; R.ban = false; R.goodN = 0; R.badN = 0; R.walk = false; R.joker = 1; R.jokerUsed = false; R.comp = null; R.sfUsed = false; R.sfK = null;
    for (const k in c.feed || {}) c.feed[k].asked = true;
    // Los titulares que te juegas: uno por pregunta. La Portada, el del resultado (o el primero que no sea de postura)
    R.heads = R.qs.map((q, k) => headFor(q, c, k)); R.hi = 0;
    const pk = R.heads.findIndex(h => !h.postura);
    if (R.heads.length) R.heads[pk >= 0 ? pk : 0].portada = true;
    // Tu mano para toda la rueda de prensa y la fila de periodistas (ves quién pregunta después)
    R.hand = deal(S, c); R.reps = []; R.qs.forEach(() => R.reps.push(reporter(null, R.reps))); castFijo(); castRaro(); R.recalled = false; R.recuerdo = null; R.raroSeen = []; R.lines = []; R.inFollow = false;
    R.postG = R.qs.map((q, k) => { if (!R.heads[k].postura) return 0; try { const g = Math.max(0, ...(q.o(c) || []).filter(o => !o.need || lv(S, o.need[0]) >= o.need[1]).map(o => o.g || 0)); return Math.min(2, g); } catch (e) { return 2; } });
    R.cand = null; if (R.qs.length) { candidates(); ensureSolvable(); }
    if (!R.qs.length) { if (onDone) onDone(); return; }
    const club = S.clubs[S.user], [c1, c2] = U.colorsOf(club);
    R.cols = [c1, c2];
    const root = document.createElement('div');
    root.id = 'prensa'; root.className = 'prensa' + (pre ? ' previa' : '') + (R.demo ? ' demo' : '');
    root.innerHTML = `<div class="pr-stage" style="--c1:${c1};--c2:${c2}">
        <img class="pr-bg" src="assets/prensa/sala.webp" alt="">
        <canvas class="pr-wall"></canvas>
        <div class="pr-tv"><div class="pr-ad"></div></div>
        <div class="pr-dot pr-l" title="Jefe de prensa"><i></i><b>Prensa</b></div>
        <div class="pr-dot pr-c me" title="${esc(S.manager)}"><i></i><b>Tú</b></div>
        <img class="pr-table" src="assets/prensa/mesa.webp" alt="">
        <canvas class="pr-light"></canvas>
        <div class="pr-crowd">${Array.from({ length: 9 }, (_, k) => `<i style="--h:${(k * 47) % 360};--x:${4 + k * 11.5}%;--s:${0.85 + ((k * 37) % 30) / 100}"></i>`).join('')}</div>
        <div class="pr-say"></div>
        <div class="pr-flash"></div>
        <div class="pr-live"><i></i>${pre ? 'PREVIA · EN DIRECTO' : 'EN DIRECTO'}</div>
        ${R.demo ? `<div class="pr-demo">${TL.ic('clipboard')}<span>Te la dicta el Profe</span></div>` : ''}
        ${(S.vcMemo && ((S.vcMemo.heme || []).length || (S.vcMemo.citas || []).length)) ? `<button class="pr-vit" data-act="pr-vit" title="Tu vitrina de prensa" aria-label="Tu vitrina de prensa">${TL.ic('trophy')}</button>` : ''}
        <button class="pr-help${!(TL.Mentor && TL.Mentor.on && TL.Mentor.on()) && !((S.prensaStats || {}).n) ? ' pulse' : ''}" data-act="pr-help" title="Cómo va la rueda de prensa" aria-label="Cómo va la rueda de prensa">${TL.ic('question')}</button>
      </div>
      <div class="pr-panel"><div class="pr-meter"></div><div class="pr-q"></div><div class="pr-as"></div></div>`;
    document.body.appendChild(root);
    requestAnimationFrame(() => root.classList.add('on'));
    if (TL.SFX && TL.SFX.cameras) R.timers.push(setTimeout(() => TL.SFX.cameras(0.8), 250));   // entras: flashes y murmullo
    if (TL.SFX && TL.SFX.babble && TL.SFX.babble.load) TL.SFX.babble.load();   // la voz (animalés), antes de la primera pregunta
    R.typing = null; R.typingFin = null; R.goNext = null;
    root.querySelector('.pr-panel').addEventListener('click', e => { if (R.typingFin && !e.target.closest('button')) R.typingFin(); });
    // Música propia de la sala (assets/music/prensa, prensa-previa y, si se calienta, prensa-tensa)
    const M = UI.Music;
    R.music = pre ? 'prensa-previa' : 'prensa'; R.musicNow = null; R.ducked = !!(M && M.vol < 1);
    if (M) { M.duck(false); musicMood(); }
    startFx(root, c1, c2, club);
    lightInit(root);
    requestAnimationFrame(() => fitTv(root));
    R.timers.push(setTimeout(ambient, 900));
    window.addEventListener('resize', () => { const r = document.getElementById('prensa'); if (r) fitTv(r); });
    pickCompanion();
  }

  // ---- Antes de empezar: ¿quién te acompaña?
  /** Quién puede acompañarte (se decide al montar la sala: el reparto comprueba que con alguno, o yendo solo, hay manera). */
  function candidates() {
    const c = R.c, S = c.S, sq = W.squad(S, S.user).filter(p => !(p.inj > 0));
    const notes = (c.m && c.m.lastRatings) || {};
    const cand = [];
    const add = (p, why) => { if (p && !cand.some(x => x.p.id === p.id)) cand.push({ p, why }); };
    if (c.guest != null && !R.pre) add(S.players[c.guest], 'Mejor del partido');
    add(sq.slice().sort((a, b) => (b.age - a.age) || (b.ovr - a.ovr))[0], 'Capitán');
    add(sq.slice().sort((a, b) => b.ovr - a.ovr)[0], 'Estrella');
    add(sq.filter(p => notes[p.id] != null).sort((a, b) => notes[a.id] - notes[b.id])[0], 'Ha tenido un mal día');
    add(pick(sq), 'Le apetecía venir');
    const H = S.pressComp || (S.pressComp = {}), now = S.season * 60 + S.week;
    const tired = p => { const h = H[p.id]; return h ? Math.max(0, h.n - Math.floor((now - h.last) / 2)) : 0; };
    R.cand = cand.slice(0, 4).map(x => ({ ...x, pers: persOf(S, x.p), times: tired(x.p) }));
    R.candLim = 3 + lv(S, 'pre3');
    return R.cand;
  }
  function pickCompanion() {
    const c = R.c, S = c.S;
    if (!R.cand) candidates();
    const lim = R.candLim;
    const panel = document.querySelector('#prensa .pr-panel');
    panel.querySelector('.pr-meter').innerHTML = '';
    // Nada de reglas aquí: una línea de gancho. Cómo se juega lo cuenta el Profe (y el botón de la interrogación)
    const IL = (R.pre ? VC().introPre : VC().intro) || [];
    const hook = IL.length ? IL[bagPick(S, R.pre ? 'vc:introPre' : 'vc:intro', IL.length)] : 'Te juegas la portada de mañana.';
    panel.querySelector('.pr-q').innerHTML = `<small>${R.pre ? esc('Previa · ' + R.pre.big.label) : 'Antes de salir'}</small>¿Quién te acompaña en la sala?
      <span class="pr-hook">${esc(hook)}</span>`;
    panel.querySelector('.pr-as').innerHTML = R.cand.map((x, k) => { const no = x.times >= lim, kn = persKnown(S, x.p.id), pers = persInfo(S, x.pers); return `<button class="btn block pr-a pr-comp ${no ? 'tired' : ''}" data-act="pr-comp" data-k="${k}" ${no ? 'disabled' : ''}>
        <span><b>${esc(x.p.short)}</b> · ${esc(x.why)} · <i class="pr-pers ${kn ? '' : 'unk'}">${kn ? esc(pers.n) : 'carácter por descubrir'}</i></span><small>${esc(no ? `Se niega a volver: está ${S.gender === 'F' ? 'harta' : 'harto'} de micrófonos.` : x.times >= lim - 1 ? `Ya ha venido mucho: saldrá ${S.gender === 'F' ? 'quemada' : 'quemado'} y de mal humor.` : x.times >= 1 ? 'Repite: se desgastará más que la última vez.' : kn ? pers.d : 'Aún no sabes cómo se maneja ante los micros: su testimonio será una apuesta.')}</small></button>`; }).join('')
      + `<button class="btn block ghost pr-a" data-act="pr-comp" data-k="-1">Voy ${S.mgrG === 'F' ? 'sola' : 'solo'}<small>Sin testimonio, pero con una ficha más de aplomo.</small></button>`;
    if (R.demo && demoStart()) return;
    const ms = TL.Mentor && TL.Mentor.on && TL.Mentor.on() && TL.Mentor.state ? TL.Mentor.state(S) : null;
    if (ms && !(ms.seen && ms.seen['first:prensa']) && TL.Unlock && TL.Unlock.first) TL.Unlock.first(S, 'acomp');
  }
  A['pr-comp'] = b => {
    if (R.demo && !R.demo.auto) return;   // la elige el Profe
    const k = +b.dataset.k, S = R.c.S;
    R.comp = k >= 0 ? R.cand[k] : null;
    if (TL.Persona && !R.comp && !R.demo) TL.Persona.signal(S, 'solo');
    if (R.comp) {
      const st = document.querySelector('#prensa .pr-stage');
      const kc = kitCss(S.clubs[S.user]);
      st.insertAdjacentHTML('beforeend', `<div class="pr-dot pr-r" title="${esc(R.comp.p.name)}"><i style="background:${kc.bg};box-shadow:0 0 0 3px ${kc.ring}, 0 4px 10px rgb(0 0 0 / .45)"></i><b>${esc(R.comp.p.short)}</b></div>`);
      const tb = st.querySelector('.pr-table'); if (tb) st.appendChild(tb); const lt = st.querySelector('.pr-light'); if (lt) st.appendChild(lt);
      const cw = st.querySelector('.pr-crowd'); if (cw) st.appendChild(cw); const sy = st.querySelector('.pr-say'); if (sy) st.appendChild(sy);
      R.c.guest = R.comp.p.id;
      const H = S.pressComp || (S.pressComp = {}), h = H[R.comp.p.id] || { n: 0, last: 0 };
      H[R.comp.p.id] = { n: (R.comp.times || 0) + 1, last: S.season * 60 + S.week };
      if (R.comp.times >= 2 + lv(S, 'pre3') - 1) R.comp.grumpy = true;
      if (lv(S, 'se_familia')) R.joker = 2;   // Tu sello: Familia
    } else { R.joker = 0; R.apl++; R.apl0++; }   // solo: sin testimonio, pero con una ficha más
    ask();
  };

  // ---- La primera rueda de prensa te la dicta el Profe: juega él, jugada a jugada, y te cuenta por qué (un pleno)
  /** ¿Toca que el Profe te dicte esta? La primera de después de un partido, si el Profe está encendido. */
  function demoDue(S) {
    if (!S || S.mode === 'tour' || !TL.Mentor || !TL.Mentor.on || !TL.Mentor.on() || !TL.Mentor.state || (S.prensaStats || {}).n) return false;
    const ms = TL.Mentor.state(S);
    return !(ms.seen && ms.seen.prDemo);
  }
  /** Lo que toca el Profe (tus toques no cuentan mientras dicta). */
  function demoAct(fn) { if (!R.demo) return; R.demo.auto = true; try { fn(); } finally { if (R.demo) R.demo.auto = false; } }
  const demoSay = lines => TL.Mentor.say(lines, { dim: true });
  const ORD = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta'];
  const repName = rep => (rep && rep.n ? rep.n.split(' ')[0] : 'el periodista');
  const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
  const sameMove = (e, m) => e.kind === m.kind && (e.kind === 'card' ? e.cat === m.cat : e.kind === 'tema' ? e.key === m.key : true);
  const pickSel = k => `#prensa .pr-as [data-act="pr-pick"][data-k="${k}"]:not(.pr-tip-go)`;
  /** Elige con quién ir (o ir solo) según la jugada que tiene pensada, y lo cuenta. false si no hay manera (juegas tú). */
  function demoStart() {
    const S = R.c.S, ms = TL.Mentor.state(S);
    ms.seen = ms.seen || {}; ms.seen.prDemo = true; ms.seen['first:prensa'] = true; ms.seen['first:acomp'] = true;
    let best = null;
    for (const x of freeCands().concat([null])) {
      const p = demoPlan(setupOpts(x));
      if (!p) continue;
      const sc = p.sc + (x ? 1 : 0);
      if (!best || sc > best.sc) best = { x, path: p.path, sc };
    }
    if (!best) { R.demo = null; const r = el('prensa'); if (r) { r.classList.remove('demo'); const d = r.querySelector('.pr-demo'); if (d) d.remove(); } return false; }
    R.demo.plan = best.path; R.demo.i = 0;
    const x = best.x, k = x ? R.cand.indexOf(x) : -1, sel = `#prensa [data-act="pr-comp"][data-k="${k}"]`;
    let why;
    if (x) {
      const tes = R.heads.map(h => testimony(h, x)), uses = best.path.some(m => m.e.kind === 'joker');
      why = `Me llevo a **${x.p.short}**: ${tes.some(t => t.ok && t.prota) ? 'de lo suyo habla con ganas' : tes.some(t => t.ok && t.link) ? 'ha jugado hoy y lo ha vivido' : 'sabe estar'}${uses ? ', y su **testimonio** nos hará tuyo un titular.' : '.'}`;
    } else why = `Hoy vas ${S.mgrG === 'F' ? 'sola' : 'solo'}: sin testimonio, pero con una **ficha de aplomo** más. Hoy compensa.`;
    demoSay([
      { text: 'Tu primera rueda de prensa, míster. Esta te la **dicto yo**: tú mira, que te enseño a sacar el **pleno**, las tres estrellas.', emo: 'laugh' },
      { sel, text: why, emo: 'thinking' }]).then(() => {
      const b = document.querySelector(sel); if (b) b.classList.add('sel');
      R.timers.push(setTimeout(() => demoAct(() => { const bb = document.querySelector(sel); if (bb) A['pr-comp'](bb); }), 650));
    });
    return true;
  }
  /** La mano está lista para contestar: corre el reloj o, si te la dicta el Profe, juega él. */
  function ready() { if (R.demo) demoMove(); else startClock(); }
  /** Por qué juega lo que juega, en una línea. */
  function demoWhy(e, r) {
    const rep = R.rep, who = repName(rep), h = head(), to = Math.min(2, (h ? h.st : 0) + r.steps);
    const res = to >= 2 ? '**tuyo**' : '**a medias**', like = `a ${who} ${tasteW(r.v)}`, cost = r.cost ? ' Cuesta una ficha, pero la vale.' : '';
    const pre = R.remate ? `${who} insiste. ` : `Pregunta ${who}, ${rep ? REP_T[rep.t] : 'de la sala'}. `;
    if (e.kind === 'card') return `${pre}${cap1(tasteW(r.v))} **${CATS[e.cat].n}**: con eso, el titular queda ${res}.${cost}`;
    if (e.kind === 'tema') { const T = TEMAS[e.key]; return r.fit ? `${pre}**${T.n}** encaja con este titular y ${like}: queda ${res}.${cost}` : `${pre}**${T.n}**: ${like}. El titular queda ${res}.${cost}`; }
    if (e.kind === 'joker') return `${pre}Que hable **${R.comp.p.short}**: ${testimony(h).prota ? 'es su tema' : 'estaba en el campo'} y ${like}. Titular ${res}.${cost}`;
    if (e.kind === 'mule') return `${pre}Remato con tu **muletilla**: es gratis. Titular ${res}.`;
    if (e.kind === 'mulenew') return `${pre}Para rematar gratis, una **frase propia**. Esa elígela tú: será tu muletilla para siempre.`;
    if (e.kind === 'leave') return R.k >= R.qs.length ? `${pre}Lo dejo **a medias**: con dos tuyos y ninguno de ellos ya está el pleno. No gasto más.` : `${pre}Lo dejo **a medias**: lo que me queda me hace falta después.`;
    return `${pre}Aquí, **evasiva**: no pierdo nada.`;
  }
  /** Juega la siguiente jugada de su plan: la explica, la levanta (se ve lo que hará) y la contesta. */
  function demoMove() {
    const D = R.demo;
    if (!D || !R.cur || D.busy) return;
    while (D.plan[D.i] && (D.plan[D.i].k < R.hi || (D.plan[D.i].k === R.hi && D.plan[D.i].rem && !R.remate))) D.i++;
    const st = D.plan[D.i];
    let k = -1;
    if (st && st.k === R.hi && st.rem === R.remate) { k = R.cur.findIndex(e => sameMove(e, st.e)); if (k >= 0) D.i++; }
    if (k < 0 && R.remate) k = R.cur.findIndex(e => e.kind === 'leave');
    if (k < 0) {   // fuera de guion: lo que más mueva sin que moleste (y nada sucio)
      let bs = -1;
      R.cur.forEach((e, j) => { if (!['card', 'tema', 'joker', 'mule'].includes(e.kind) || (e.kind === 'tema' && TEMAS[e.key].sucia)) return; const r = effectOf(e); if (!r.hate && r.steps > bs) { bs = r.steps; k = j; } });
      if (k < 0) k = R.cur.findIndex(e => e.kind === 'eva' || e.kind === 'leave');
    }
    if (k < 0) return;
    const e = R.cur[k], r = effectOf(e), lines = [];
    if (!D.intro) {
      D.intro = true;
      lines.push({ sel: '#prensa .pr-heads', text: 'Arriba, los **titulares** de mañana. El pleno: la **Portada** y otro **tuyos**, ninguno **de ellos** y nada sucio.', emo: 'thinking' },
        { sel: '#prensa .pr-apl', text: 'Tus **fichas de aplomo**: rematar cuesta una y lo que no soporta el periodista, otra. Sin fichas, te levantas.', emo: 'neutral' },
        { sel: '#prensa .pr-heads', text: 'Junto a cada titular, lo que le encanta a quien lo pregunta. Antes de gastar nada, **miro la fila entera**.', emo: 'thinking' },
        { sel: '#prensa .pr-tip-hint', text: 'Cada titular, **dos respuestas**: contestas y, si aún no es tuyo, **rematas** o lo dejas. Siempre igual, así se puede planear.', emo: 'neutral' });
    }
    if (!R.remate && R.rep && R.rep.t === 'sensa' && !D.sensaSaid) {
      D.sensaSaid = true;
      lines.push({ sel: '#prensa .pr-q small', text: 'Ojo con el **sensacionalista**: lo que le dejes **a medias**, lo retuerce con una **exclusiva**. Hoy no se atreve conmigo.', emo: 'worried' });
    }
    if (R.remate && !D.remSaid && e.kind !== 'leave') {
      D.remSaid = true;
      lines.push({ sel: '#prensa .pr-heads', text: 'Cada respuesta sube un paso. Para que sea **tuyo** hay que rematar con algo que imprimir: un **tema** que encaje, el **testimonio** o la **muletilla**. El tono no llega.', emo: 'thinking' });
    }
    lines.push({ sel: pickSel(k), text: demoWhy(e, r), emo: r.steps >= 1 && Math.min(2, head().st + r.steps) >= 2 ? 'happy' : 'neutral' });
    // Lo que le gusta y no juega ahora: lo guarda para otro titular que lo necesita más
    if (!R.remate) {
      const later = D.plan.slice(D.i).filter(m => m.k > R.hi);
      const kept = R.cur.find((x, j) => j !== k && (x.kind === 'card' || x.kind === 'tema') && (q => !q.hate && q.steps >= 1 && q.v >= 2)(effectOf(x)) && later.some(m => sameMove(x, m.e)));
      if (kept) {
        const m = later.find(m2 => sameMove(kept, m2.e)), nm = kept.kind === 'tema' ? TEMAS[kept.key].n : CATS[kept.cat].n;
        lines.push({ sel: pickSel(R.cur.indexOf(kept)), text: `**${nm}** también le gusta, pero la guardo: en la ${ORD[m.k] || 'siguiente'} pregunta hará más falta.`, emo: 'thinking' });
      }
      // La carta sucia que serviría: una vez, por qué no se juega
      const dj = D.dirtySaid ? -1 : R.cur.findIndex(x => x.kind === 'tema' && TEMAS[x.key].sucia && (q => !q.hate && q.steps >= 1)(effectOf(x)));
      if (dj >= 0) { D.dirtySaid = true; lines.push({ sel: pickSel(dj), text: `**${TEMAS[R.cur[dj].key].n}** también serviría, pero es una carta **sucia**: adiós a la tercera estrella, y alguien lo paga.`, emo: 'worried' }); }
    }
    D.busy = true;
    demoSay(lines).then(() => {
      if (R.demo !== D || !R.cur) { D.busy = false; return; }
      demoAct(() => select(k));
      R.timers.push(setTimeout(() => { D.busy = false; if (R.demo === D && R.cur && R.cur[k] === e) demoAct(() => A['pr-pick']({ dataset: { k: String(k), go: '1' } })); }, 1300));
    });
  }
  /** Al final: el pleno y lo que tienes que llevarte. Desde la próxima, contestas tú. */
  function demoEnd(pleno) {
    R.demo = null;
    const r = el('prensa'); if (r) { r.classList.remove('demo'); const d = r.querySelector('.pr-demo'); if (d) d.remove(); }
    R.timers.push(setTimeout(() => {
      if (!el('prensa')) return;
      demoSay([
        { sel: '#prensa .pr-stars', text: pleno ? '**Pleno**: tres estrellas. La Portada y otro tuyos, ninguno de ellos y nada sucio.' : 'Esta vez no ha salido el pleno. Hasta al Profe le pasa.', emo: pleno ? 'proud' : 'sad' },
        { text: 'El truco: **mirar la fila entera** antes de gastar y guardar lo que **encaja** para el titular que lo necesita.', emo: 'thinking' },
        { sel: '#prensa .pr-help', text: 'Desde la próxima contestas tú, míster. Si se te olvida algo, toca la **interrogación**.', emo: 'laugh' }]);
    }, 900));
  }

  // ---- La ayuda: el Profe te lo repasa cuando quieras (aunque lo tengas apagado), según dónde estés
  const HELP = {
    acomp: S => [
      { sel: '#prensa .pr-as', text: 'Antes de salir, elige quién te acompaña. Su **testimonio** puede hacer tuyo un titular… si sabe hablar.', emo: 'thinking' },
      { text: `Si vas ${S.mgrG === 'F' ? 'sola' : 'solo'}, ganas una **ficha de aplomo**. Y no saques siempre al mismo, que se quema de micrófonos.`, emo: 'neutral' },
      { text: 'Ahí fuera te juegas **la portada de mañana**: cada pregunta es un titular. La Portada y otro más, y la sala es tuya.', emo: 'laugh' },
      { text: 'Las tres estrellas siempre se pueden sacar. Casi nunca con lo primero que se te ocurre: **mira arriba qué le gusta a quien pregunta cada titular** y guarda lo bueno para cuando haga falta.', emo: 'thinking' }],
    postura: [
      { sel: '#prensa .pr-as', text: 'Esta va de ti, no del partido. Aquí no hay cartas: dices lo que piensas, y eso te va haciendo como eres.', emo: 'thinking' }],
    chips: [
      { sel: '#prensa .pr-chips', text: 'Abajo, los ases: **rematar** un titular a medias, la **evasiva**, ir **sin filtro**… Lo bruto gana titulares, pero lo pagas fuera.', emo: 'worried' }],
    fin: [
      { sel: '#prensa .pr-paper', text: 'Esta es **la portada de mañana**: en grande, la Portada; debajo, las columnas. Lo tuyo sale en verde; lo suyo, en rojo.', emo: 'neutral' },
      { text: 'Lo que has dicho ya corre por el vestuario, la directiva y la grada. Mañana se nota.', emo: 'thinking' }]
  };
  function helpLines() {
    const S = R.c.S, F = (TL.Unlock && TL.Unlock.FIRST) || {}, h = head();
    const fit = l => (!l.sel || document.querySelector(l.sel) ? { ...l } : { ...l, sel: undefined });
    let L;
    if (R.over) L = HELP.fin;
    else if (R.k === 0) L = HELP.acomp(S);
    else if (h && h.postura) L = HELP.postura;
    else L = (F.prensa || []).filter(l => !/pr-help/.test(l.sel || '')).concat(HELP.chips);
    if (R.pre && !R.over) L = (F.previa || []).slice(0, 1).concat(L);
    return L.map(fit);
  }
  A['pr-help'] = b => {
    if (!TL.Mentor || !document.getElementById('prensa') || (TL.Mentor.active && TL.Mentor.active())) return;
    if (b && b.classList) b.classList.remove('pulse');
    TL.Mentor.say(helpLines(), { dim: true });
  };

  // ---- Marcadores: tus fichas de aplomo y los titulares que te juegas (el de la Portada y las columnas).
  /** Lo tensa que está la sala para la música y el ambiente (0 tranquila, 100 al límite): sale de tu aplomo. */
  const heat = () => (R.apl0 ? 100 * (1 - R.apl / R.apl0) : 0);
  const aplWord = () => (R.apl >= R.apl0 ? 'entero' : R.apl <= 0 ? 'por los suelos' : R.apl === 1 ? 'al límite' : 'tocado');
  const segs = (n, max, cls) => `<span class="pr-seg ${cls}" aria-hidden="true">${Array.from({ length: max }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const head = () => R.heads[R.hi] || null;
  function meter() {
    const el0 = document.querySelector('#prensa .pr-meter');
    if (!el0) return;
    musicMood();
    // En cada titular, lo que le encanta a quien lo pregunta: se ve la fila entera y se puede planear
    const lvOf = k => { const r = R.reps && R.reps[k], h = R.heads[k]; return r && h && !h.postura && PREF[r.t] ? r : null; };
    const hs = (R.heads || []).map((h, k) => { const r = lvOf(k); return `<span class="ph st${h.st} ${k === R.hi && !R.over ? 'cur' : ''} ${h.portada ? 'portada' : ''}" title="${esc(h.portada ? 'Portada' : 'Columna')}: ${esc(ST_W[h.st])}${r ? `. Lo pregunta alguien ${esc(REP_T[r.t])}: le encanta ${loves(r.t).map(x => CATS[x].n).join(' y ')}` : ''}"><b>${h.portada ? 'Portada' : 'Columna'}${r ? `<i class="ph-lv" aria-hidden="true">${icons(loves(r.t))}</i>` : ''}</b><em>${esc(ST_W[h.st])}</em></span>`; }).join('');
    el0.innerHTML = `<div class="pr-bars">
      <label class="pr-apl" title="Tus fichas de aplomo: rematar cuesta una y lo que el periodista no soporta, otra. Sin fichas, pierdes los papeles"><span>Aplomo <em>${aplWord()}</em></span>${segs(Math.max(0, R.apl), R.apl0, 'ap')}</label>
      <div class="pr-heads" aria-label="Los titulares de mañana">${hs}</div>
      <button class="pr-tmr ${timerOn() ? 'on' : ''}" data-act="pr-tmr" title="Tiempo para responder" aria-label="Tiempo para responder">${TL.ic('stopwatch')}</button></div>`;
    const st = document.querySelector('#prensa .pr-stage');
    if (st) st.classList.toggle('tense', R.apl <= 1);
  }
  A['pr-tmr'] = () => { try { localStorage.setItem('touchline.prTimer', timerOn() ? '0' : '1'); } catch (e) { /* nada */ } meter(); if (!timerOn()) stopClock(); };
  function stopClock() { clearInterval(R.clock); R.clock = 0; const b = document.querySelector('#prensa .pr-clock'); if (b) b.remove(); }
  function startClock() {
    stopClock();
    if (!timerOn() || R.demo) return;
    const total = 14000 + 2000 * lv(R.c.S, 'pre1');
    let used = 0, last = performance.now();
    const q = document.querySelector('#prensa .pr-q');
    if (q) q.insertAdjacentHTML('beforeend', '<span class="pr-clock"><i></i></span>');
    R.clock = setInterval(() => {
      // El reloj no corre mientras habla el Profe
      const now = performance.now(); if (!(TL.Mentor && TL.Mentor.active())) used += now - last; last = now;
      const k = used / total, bar = document.querySelector('#prensa .pr-clock i');
      if (bar) bar.style.width = Math.max(0, 100 - k * 100) + '%';
      if (k >= 1) { stopClock(); if (R.cur) { if (R.remate) A['pr-leave'](); else answer({ t: '…', cat: 'eva', g: 0, silence: true, fx: {} }); } }
    }, 100);
  }

  // ---- Los titulares: cada pregunta trae el suyo (data/game/prensa/portada.js)
  const TIT = () => ((window.TL_PRENSA_DB || {}).portada || {}).tit || {};
  const titKey = q => (/^rom/.test(q.id) ? 'rom' : /^aff/.test(q.id) ? 'aff' : q.id);
  /** ¿Pregunta de postura? Tu personalidad, la sociedad o tu vida privada: se contestan tal cual, sin cartas. */
  const isPostura = q => !!(q && (q.persona || q.id === 'soc' || /^(rom|aff)\d/.test(q.id)));
  const pickT = (S, key, L) => (L && L.length ? L[L.length > 1 ? bagPick(S, 'tit:' + key, L.length) : 0] : '');
  function headFor(q, c, k) {
    const S = c.S, key = titKey(q), T = TIT()[key] || TIT().gen || { lee: 'afi', tema: 'gen', ellos: ['{yo}, en el punto de mira'], medias: ['{yo} pasa por la sala'], tuyo: ['{yo}: «{cita}»'] };
    const fl = t => fill(gfill(String(t || ''), c), q, c);
    const lee = String(T.lee || 'afi');
    const pid = lee[0] === '@' ? pidOf(lee, c) : null;
    return { id: q.id, key, tema: isPostura(q) ? 'postura' : T.tema || 'gen', postura: isPostura(q), k,
      lee: pid != null && S.players[pid] ? '@' : lee[0] === '@' ? 'vest' : lee, pid: pid != null && S.players[pid] ? pid : null,
      ellos: fl(pickT(S, key + ':e', T.ellos)), medias: fl(pickT(S, key + ':m', T.medias)), tuyoT: pickT(S, key + ':t', T.tuyo) || '{yo}: «{cita}»',
      st: 0, plays: 0, portada: false, cita: '', worse: false, twist: null };
  }
  /** Tu frase, recortada para un titular: la primera frase, sin comillas y sin pasarse de largo. */
  function citaOf(t) {
    let s = String(t || '').replace(/^[^«]*«|»$/g, '').replace(/^«|»$/g, '').trim();
    const m = s.match(/^(.{12,}?[.!?…])(\s|$)/); if (m) s = m[1];
    if (s.length > 80) s = s.slice(0, 77).replace(/\s+\S*$/, '') + '…';
    return s.replace(/[.]$/, '');
  }
  /** El titular como sale ahora mismo. */
  function headText(h) {
    const c = R.c, S = c.S;
    if (h.st >= 2) return fill(gfill(h.tuyoT.replace(/\{cita\}/g, h.cita || '…'), c), { id: h.id }, c);
    const t = h.twist || (h.st === 1 ? h.medias || h.ellos : h.ellos);   // retorcido, sale retorcido
    return h.worse && h.st === 0 ? `${t}. Y ${S.manager} echa leña al fuego` : t;
  }
  const leeName = h => (h.lee === '@' && R.c.S.players[h.pid] ? R.c.S.players[h.pid].short : AUD[h.lee] || 'la afición');

  // ---- La mano: cuatro cartas que salen del partido. Las de tono (siempre Humilde y Técnica; tras ganar, Ambiciosa y
  // Humor; tras perder o empatar, Exigente y Protectora; con polémica arbitral, Polémica; y lo que va con tu forma de
  // ser) y las de tema (solo si pasó algo: dar la cara, señalar, los datos, el árbitro…). Cada carta se juega una vez;
  // la de tu estilo natural trae dos. La Evasiva no se gasta, pero nunca mueve un titular.
  const satOf = cat => ((R.c && R.c.S.pressStyle) || {})[cat] || 0;
  /** ¿Llega muy vista por usarla mucho en las últimas ruedas de prensa? Lo tuyo de verdad (tu estilo natural) nunca cansa. */
  function staleOf(S, cat) {
    if (TL.Persona && TL.Persona.costMod(S, cat) < 0) return 0;
    const L = lv(S, 'pre4'), s = satOf(cat) - (L >= 1 ? 1 : 0) - (L >= 3 ? 1 : 0);
    return s >= 5 ? 2 : s >= 3 ? 1 : 0;
  }
  // Las cartas de tema: solo salen si pasó algo, valen una vez y encajan con ciertos titulares (fit). t: cómo le sienta
  // a cada tipo de periodista (2 le encanta · 1 le vale · 0 le da igual · −1 no lo soporta). Las sucias ganan
  // titulares, pero quitan la estrella de ganar limpio y alguien lo paga.
  const TEMAS = {
    cara: { n: 'Dar la cara', ic: 'hand', fit: ['err', 'loss', 'thrash', 'tac'], t: { serio: 2, rival: 2, local: 1, sensa: -1 }, sig: { 'estilo:hum': 1, 'estilo:pro': 0.5 },
      d: 'Asumes tú la culpa.', cost: 'La directiva lo nota un poco: la culpa te la quedas tú.' },
    senal: { n: 'Señalar', ic: 'target', fit: ['err', 'loss', 'thrash'], t: { sensa: 2, local: 1, rival: 0, serio: -1 }, sucia: true, sig: { 'estilo:dur': 1.5 },
      d: 'Le echas la culpa a alguien con nombre.', cost: 'Lo va a leer: su moral cae mucho y el vestuario lo nota.' },
    datos: { n: 'Los datos', ic: 'chart', fit: ['win', 'draw', 'loss', 'err', 'tac'], t: { serio: 2, local: 1, rival: 0, sensa: -1 }, sig: { 'estilo:tec': 1 },
      d: 'Los números del partido te dan la razón.' },
    arbi: { n: 'El árbitro', ic: 'whistle', fit: ['ref', 'loss', 'draw', 'err'], t: { sensa: 2, local: 1, serio: -1, rival: -1 }, sucia: true, sig: { 'estilo:pol': 1, protesta: 1 },
      d: 'Cargas contra el arbitraje.', cost: 'Competición escucha: puede caer multa.' },
    alto: { n: 'Poner en alto', ic: 'star', fit: ['fig', 'win', 'club'], t: { local: 2, serio: 1, sensa: 0, rival: 0 }, sig: { 'estilo:pro': 1 },
      d: 'Hablas bien de alguien que se lo ha ganado.' },
    domi: { n: 'Mirar al domingo', ic: 'calendar', fit: ['win', 'draw', 'club', 'crowd'], t: { local: 2, sensa: 1, serio: 0, rival: -1 }, sig: { 'estilo:amb': 1 },
      d: 'Cambias de tema hacia el próximo partido.' },
    racha: { n: 'La racha', ic: 'fire', fit: ['pre'], t: { serio: 2, local: 1, rival: 0, sensa: 0 }, pre: { own: 1 }, sig: { 'estilo:tec': 1 },
      d: 'Los últimos partidos te respaldan.' },
    pique: { n: 'El pique', ic: 'swords', fit: ['pre'], t: { sensa: 2, local: 2, serio: -1, rival: -1 }, sucia: true, pre: { own: 1, rival: 2 }, sig: { 'estilo:pol': 1 },
      d: 'Le buscas las cosquillas al rival.', cost: 'El rival lo colgará en su vestuario: saldrá a morder.' },
    respeto: { n: 'Respeto al rival', ic: 'clap', fit: ['pre'], t: { serio: 2, rival: 2, local: 0, sensa: -1 }, pre: { own: 1, rival: -1 }, sig: { 'estilo:hum': 1 },
      d: 'Elogias al rival: nadie se pica.' },
    grada: { n: 'La grada', ic: 'stadium', fit: ['pre'], t: { local: 2, sensa: 1, serio: 0, rival: -1 }, pre: { own: 2 }, sig: { 'estilo:amb': 1 },
      d: 'Llamas a tu gente.' }
  };
  /** El que la lió (penalti, gol en propia, roja) o, tras perder, el que peor nota sacó. */
  function errPid(c) {
    const p = c.penMiss != null ? c.penMiss : c.og != null ? c.og : c.reds && c.reds[0] != null ? c.reds[0] : null;
    if (p != null) return p;
    if (c.diff < 0 && c.m && c.m.lastRatings) {
      const notes = c.m.lastRatings, ids = Object.keys(notes).filter(id => c.m.pl[id] && c.m.pl[id].team === c.me && c.S.players[id] && notes[id] < 6);
      ids.sort((a, b) => notes[a] - notes[b]);
      return ids.length ? +ids[0] : null;
    }
    return null;
  }
  const figPid = c => [c.hat, c.kid, c.subScorer, c.lateWin, c.star].find(p => p != null && c.S.players[p]);
  const shotsOf = c => { const s = c.m && c.m.stats && c.m.stats.shots; return Array.isArray(s) && s.every(Number.isFinite) ? [s[c.me], s[1 - c.me]] : null; };
  /** Las cartas de tema que te da el partido (o la semana, en la previa), cada una con su porqué y su protagonista. */
  function temasFor(S, c) {
    const out = [], nm = p => (p != null && S.players[p] ? S.players[p].short : null), F = c.flags || {};
    const add = (key, why, pid) => out.push({ kind: 'tema', key, why, pid: pid != null ? pid : null });
    if (R.pre) {
      if (F.streakW || F.fav) add('racha', F.streakW ? 'Llegas en racha' : 'Llegas como favorito');
      if (F.revenge || F.top || F.direct) add('pique', F.revenge ? 'Hay cuentas pendientes' : 'Hay pique con el rival');
      if (F.under || F.cupKO) add('respeto', F.under ? 'El rival impone' : 'Eliminatoria: no hay mañana');
      if (F.home) add('grada', 'Juegas en casa');
      return U.shuffle(out);
    }
    const ep = errPid(c), fp = figPid(c), sh = shotsOf(c);
    const errWhy = ep == null ? null : ep === c.penMiss ? `Por el penalti de ${nm(ep)}` : ep === c.og ? `Por el gol en propia de ${nm(ep)}` : c.reds && ep === c.reds[0] ? `Por la roja de ${nm(ep)}` : `${nm(ep)} tuvo un mal día`;
    if (c.diff < 0 || ep != null || c.noSubs || c.lateLost) add('cara', c.diff < 0 ? 'Por la derrota' : ep != null ? errWhy : 'Por cómo acabó', ep);
    if (ep != null) add('senal', errWhy, ep);
    if ((sh && (sh[0] >= sh[1] + 3 || (c.diff <= 0 && sh[0] > sh[1]))) || c.tactic) add('datos', sh && sh[0] > sh[1] ? 'Tiraste más que ellos' : 'Por el cambio de dibujo');
    if ((c.refMine && c.refMine.length) || (c.protests && c.protests.length) || c.coachRed || (c.reds && c.reds.length && c.diff <= 0)) add('arbi', 'Por el árbitro');
    if (fp != null) add('alto', `Por el partido de ${nm(fp)}`, fp);
    if (c.next && c.diff >= 0) add('domi', `Viene el ${c.next.name}`);
    // Lo más llamativo primero: lo del jugador, luego el resto
    const ord = { senal: 0, cara: 1, alto: 2, arbi: 3, datos: 4, domi: 5 };
    return U.shuffle(out).sort((a, b) => ord[a.key] - ord[b.key] + (Math.random() - 0.5) * 2.2);
  }
  /** Reparte la mano según lo que ha pasado: hasta dos cartas de tema y el resto, de tono. Cada carta sabe por qué la tienes. */
  function deal(S, c) {
    const got = [], add = (cat, why, pr) => { if (!got.some(h => h.cat === cat)) got.push({ cat, why, pr }); };
    if (lv(S, 'se_show')) add('hu', 'sello', 0);
    if (lv(S, 'se_puno')) add('dur', 'sello', 0);
    if (R.pre) { add('amb', 'big', 1); add('pro', 'big', 1); if (c.flags && (c.flags.revenge || c.flags.top || c.flags.direct)) add('pol', 'pique', 2); }
    else {
      if (c.diff > 0) { add('amb', 'win', 1); add('hu', 'win', 1); }
      else if (c.diff < 0) { add('dur', 'loss', 1); add('pro', 'loss', 1); }
      else { add('pro', 'draw', 1); add('dur', 'draw', 1); }
      if ((c.refMine && c.refMine.length) || (c.protests && c.protests.length) || (c.reds && c.reds.length) || c.coachRed) add('pol', 'ref', 2);
    }
    if (TL.Persona) { const nat = HAND_CATS.filter(k => TL.Persona.costMod(S, k) < 0); if (nat.length) add(nat[0], 'nat', 1); }
    add('hum', 'always', 3); add('tec', 'always', 3);
    const size = HAND + (lv(S, 'pre1') >= 2 ? 1 : 0);   // Don de gentes: una carta más
    const temas = temasFor(S, c).slice(0, MAX_TEMA);
    const tones = got.sort((a, b) => a.pr - b.pr).slice(0, Math.max(1, size - temas.length));
    const toneCards = HAND_CATS.filter(k => tones.some(h => h.cat === k)).map(cat => {   // siempre en el mismo orden: se aprende dónde está cada una
      const why = tones.find(h => h.cat === cat).why, pm = TL.Persona ? TL.Persona.costMod(S, cat) : 0;
      const n = pm < 0 ? 2 : 1;   // lo tuyo de verdad: dos copias
      return { kind: 'tone', cat, why, max: n, pips: n, stale: !!staleOf(S, cat), anti: pm > 0, nat: pm < 0 };
    });
    return temas.map(t => Object.assign(t, { max: 1, pips: 1 })).concat(toneCards);
  }
  const NUKE_L = { pres: 'Contra el presidente', walk: 'Tirar el micro', ref: 'Contra el árbitro' };
  const NUKES = [
    { t: 'Pues ya que estamos: el presidente no tiene ni idea de fútbol. Ni de nada.', cat: 'pol', g: 0, nuke: 'pres', fx: {} },
    { t: 'Me levanto, tiro el micro y me voy. Que pregunten a la pared.', cat: 'pol', g: 0, nuke: 'walk', fx: {} },
    { t: 'Ustedes y el árbitro van en el mismo autobús. Y yo sé quién conduce.', cat: 'pol', g: 0, nuke: 'ref', fx: {} }];
  // Lo que le encanta y lo que no soporta a cada tipo de periodista (sale en la pregunta)
  const loves = t => Object.keys(PREF[t] || PREF.serio).filter(k => PREF[t][k] >= 2);
  const hates = t => Object.keys(PREF[t] || PREF.serio).filter(k => PREF[t][k] < 0);
  const icons = ks => ks.map(k => `<i title="${esc(CATS[k].n)}">${CATS[k].ic}</i>`).join('');
  function taste(t) {
    return `<span class="pr-taste"><b class="lv">♥</b> ${icons(loves(t))} <b class="ht">✕</b> ${icons(hates(t))}</span>`;
  }
  const pipsHtml = (p, max) => `<span class="pc-pips" aria-hidden="true">${'●'.repeat(p)}<s>${'●'.repeat(Math.max(0, max - p))}</s></span>`;
  function card(o) {
    const lab = o.aria || [o.name, o.sub, o.flag].filter(Boolean).join(', ');
    return `<button type="button" class="pr-card ${o.cls || ''}" data-act="${o.act}" ${o.k != null ? `data-k="${o.k}"` : ''} ${o.off ? 'disabled' : ''} aria-label="${esc(lab)}">
      <span class="pc-face">
      ${o.flag ? `<i class="pc-flag">${esc(o.flag)}</i>` : ''}<span class="pc-ic" aria-hidden="true">${o.ic}</span><b class="pc-n">${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${o.pips != null && o.max > 1 ? pipsHtml(o.pips, o.max) : ''}</span></button>`;
  }
  /** Los recursos de un solo uso (y la Evasiva, que no se gasta): fichas pequeñas debajo de la mano. */
  function chip(o) {
    return `<button type="button" class="pr-chip ${o.cls || ''}" data-act="${o.act}" ${o.k != null ? `data-k="${o.k}"` : ''} aria-label="${esc(o.aria || o.name)}"><span aria-hidden="true">${o.ic}</span><b>${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`;
  }
  /** Lo que puedes jugar ahora. Primera respuesta: tus cartas, la Evasiva, el testimonio, sin filtro y, con el aplomo al
   *  límite, la salida de tono. Remate: otra carta o el testimonio (una ficha), la muletilla (gratis) o dejarlo así. */
  function playable(S) {
    const cur = [], rem = R.remate, h = head();
    const canPay = !rem || R.apl > 1;   // rematar cuesta una ficha: con la última, no
    if (canPay) for (const c of R.hand) if (c.pips > 0) cur.push(c.kind === 'tema' ? { kind: 'tema', h: c, key: c.key } : { kind: 'card', h: c, cat: c.cat });
    if (!rem) cur.push({ kind: 'eva', cat: 'eva' });
    if (canPay && R.joker && R.comp && testimony(h).ok) cur.push({ kind: 'joker' });
    if (rem && !R.muleUsed && muleOf(S)) cur.push({ kind: 'mule', cat: 'hu' });
    if (rem && !S.mule && !R.muleUsed) cur.push({ kind: 'mulenew' });
    if (!rem && !R.sfUsed && !R.nuked && !R.inTwist && R.apl > 2 && Object.keys(SFDB()).length) cur.push({ kind: 'sf' });
    if (!rem && R.apl <= 1 && !R.nuked) cur.push({ kind: 'nuke' });
    if (rem) cur.push({ kind: 'leave' });
    return cur;
  }
  /** El testimonio de quien te acompaña para este titular: si puede hablar, si es el protagonista y si estaba allí. */
  const TES = () => ((window.TL_PRENSA_DB || {}).testimonios || {});
  const TES_T = { win: 'win', comeback: 'win', clean: 'win', draw: 'draw', loss: 'loss', lateLost: 'loss', bigMiss: 'loss', thrash: 'thrash',
    protest: 'ref', coachRed: 'ref', refNoProtest: 'ref', tactic: 'tac', noSubs: 'tac', inj: 'inj', bolt: 'inj', crowd: 'crowd', fans: 'crowd',
    penMiss: 'penMiss', og: 'og', red: 'red', subGoal: 'subGoal', lateWin: 'lateWin', hat: 'hat', star: 'star', kid: 'kid', signing: 'signing',
    sale: 'club', staff: 'club', sponsorR: 'club', sponsor: 'club', campaign: 'club', next: 'club', board: 'club', season: 'club' };
  function testimony(h, comp) {
    const no = { ok: false }, C = comp || R.comp;
    if (!h || h.postura || !C || R.inTwist) return no;
    const c = R.c, p = C.p, topic = R.pre ? 'pre' : TES_T[h.id] || 'gen', D = TES().tes || {};
    const subj = R.pre ? null : pidOf(h.id, c), prota = subj != null && subj === p.id;
    const played = !!(R.pre || (c.m && c.m.pl && c.m.pl[p.id] && c.m.pl[p.id].team === c.me));
    if (C.pers === 'timido' && !prota) return no;   // el tímido solo habla de lo suyo
    const L = ((D[topic] || {})[prota ? 'prota' : 'testigo'] || {})[C.pers] || (((D.gen || {}).testigo || {})[C.pers]);
    if (!L || !L.length) return no;
    return { ok: true, prota, link: prota || played, topic, L, subj };
  }
  /** Cómo le sienta a este periodista (2 le encanta · 1 le vale · 0 le da igual · −1 no lo soporta). */
  const grudgeOf = () => (R.rep && R.rep.g >= 2 ? 1 : 0);
  const TIMIDO = { serio: 2, rival: 1, local: 1, sensa: -1 };
  /** Lo que hará una jugada: pasos que mueve el titular, fichas de aplomo que cuesta y cómo le sienta (v). */
  function effectOf(e) {
    const h = head();
    return effCore(e, { t: R.rep ? R.rep.t : 'serio', g: grudgeOf(), st0: h ? h.st : 0, rem: R.remate, tema: h ? h.tema : null,
      pers: R.comp ? R.comp.pers : null, tm: e.kind === 'joker' ? testimony(h) : null, mq: e.kind === 'mule' ? muleQ(R.c.S, R.c) : 0 });
  }
  /** Las reglas de cada jugada, sin tocar nada: las usa la sala y quien comprueba que la rueda tiene solución.
   *  x: tipo de periodista (t), si viene a por ti (g), cómo está el titular (st0), si es remate (rem), su tema,
   *  el carácter de quien te acompaña (pers), su testimonio (tm) y cómo sale la muletilla (mq). */
  function effCore(e, x) {
    const t = x.t, g = x.g, cost = x.rem && e.kind !== 'mule' && e.kind !== 'mulenew' && e.kind !== 'leave' ? 1 : 0;
    const out = (steps, apl, v, y) => Object.assign({ steps, apl: apl + cost, hate: apl > 0, v, cost }, y || {});
    // El tono (y lo que no viene a cuento) solo lleva hasta «a medias»: para que sea tuyo hace falta algo que imprimir
    const st0 = x.st0, upTo1 = n => { const capped = n > 0 && st0 >= 1; return [capped ? 0 : Math.min(n, 1 - st0), capped]; };
    if (e.kind === 'card' || e.kind === 'eva') {
      const v = (PREF[t][e.cat] || 0) - g;
      if (e.kind === 'eva') return out(0, v <= -1 ? 1 : 0, v, { eva: true });
      if (v <= -1) return out(0, v <= -2 ? 2 : 1, v, { anti: e.h.anti });
      const [n, capped] = upTo1(Math.max(0, (v >= 2 ? 1 : 0) - (e.h.stale ? 1 : 0)));
      return out(n, e.h.anti ? 1 : 0, v, { hate: false, anti: e.h.anti, stale: e.h.stale, antiCost: e.h.anti, capped, tone: true });
    }
    if (e.kind === 'tema') {
      const T = TEMAS[e.key], v = (T.t[t] || 0) - g, fit = !!x.tema && T.fit.includes(x.tema);
      if (v <= -1) return out(0, 1, v, { fit });
      if (fit) return out(1, 0, v, { fit, sust: true });   // lo que encaja da titular: un paso, también hasta «tuyo»
      const [n, capped] = upTo1(v >= 2 ? 1 : 0);
      return out(n, 0, v, { fit, capped });
    }
    if (e.kind === 'joker') {
      const tm = x.tm || {}, base = x.pers === 'timido' ? TIMIDO : JOKER[x.pers] || {}, v = (base[t] || 0) - g;
      if (v <= -1) return out(0, 1, v, { prota: tm.prota, link: tm.link });
      // Quien lo vivió da titular (el protagonista, aunque al periodista le dé igual; un testigo, si le gusta). Si no jugó, como un tono.
      if (tm.prota) return out(1, 0, v, { prota: true, link: true, sust: true });
      if (tm.link) return out(v >= 1 ? 1 : 0, 0, v, { link: true, sust: v >= 1 });
      const [n, capped] = upTo1(v >= 2 ? 1 : 0);
      return out(n, 0, v, { capped });
    }
    if (e.kind === 'mule' || e.kind === 'mulenew') {
      const q = e.kind === 'mulenew' ? 2 : x.mq;
      return out(q >= 1 ? 1 : 0, q < 0 ? 1 : 0, q, { mule: true });
    }
    if (e.kind === 'leave') return out(0, 0, 0, { leave: true });
    return out(0, 0, 0);
  }
  // ---- ¿Tiene solución? Jugando bien, ¿aún se pueden sacar las tres estrellas (la Portada y otro titular tuyos, ninguno
  // de ellos y sin juego sucio)? Mismas reglas que la sala (effCore). Lo usa el reparto: la fila de periodistas siempre
  // deja una manera de conseguirlo (con alguno de los que pueden acompañarte, o yendo solo) y casi nunca es la obvia.
  // Y la exclusiva del sensacionalista: no salta si te dejaría sin ninguna.
  /** Las piezas para recorrer una rueda de prensa sin tocar nada: las mismas reglas que la sala (effCore). */
  function walker(o) {
    const H = o.heads, n = H.length, pk = Math.max(0, H.findIndex(h => !h.postura)), need = Math.min(2, n);
    const done = st => st[pk] >= 2 && st.filter(x => x >= 2).length >= need && st.every(x => x >= 1);
    const fx = (s, e, k, rem, rep) => effCore(e, { t: rep.t, g: rep.g >= 2 ? 1 : 0, st0: s.st[k], rem, tema: H[k].tema, pers: o.pers, tm: o.tes && o.tes[k], mq: o.mq });
    const moves = (s, k, rem, tw, dirty) => {
      const L = [], canPay = !rem || s.apl > 1;
      if (canPay) s.hand.forEach((c, i) => { if (c.pips > 0 && (dirty || !(c.kind === 'tema' && TEMAS[c.key].sucia))) L.push(c.kind === 'tema' ? { kind: 'tema', key: c.key, i } : { kind: 'card', cat: c.cat, h: c, i }); });
      if (!rem) L.push({ kind: 'eva', cat: 'eva' });
      if (canPay && !tw && s.joker > 0 && o.tes && o.tes[k] && o.tes[k].ok) L.push({ kind: 'joker' });
      if (rem && !s.muleUsed && o.mk) L.push({ kind: o.mk });
      if (rem) L.push({ kind: 'leave' });
      return L;
    };
    const play = (s, e, k, rem, rep) => {
      const r = fx(s, e, k, rem, rep), z = { st: s.st.slice(), hand: s.hand, apl: Math.max(0, s.apl - r.apl), apl0: s.apl0, joker: s.joker, muleUsed: s.muleUsed };
      if (e.i != null) { z.hand = s.hand.map(c => ({ ...c })); z.hand[e.i].pips--; }
      if (e.kind === 'joker') { z.joker--; if (o.pers === 'lider' && r.v >= 1 && z.apl < z.apl0 && !rem) z.apl++; }
      if (e.kind === 'mule' || e.kind === 'mulenew') z.muleUsed = true;
      z.st[k] = Math.min(2, z.st[k] + r.steps);
      return z;
    };
    // Cada titular tiene dos respuestas: si tras la primera no es tuyo, el periodista siempre insiste (y puedes dejarlo así)
    const insists = (a, k) => a.st[k] < 2;
    const postura = (s, k) => { const z = { ...s, st: s.st.slice() }; z.st[k] = o.postG ? o.postG[k] : 2; return z; };
    const s0 = () => ({ st: o.st.slice(), hand: o.hand.map(c => ({ ...c })), apl: o.apl, apl0: o.apl0, joker: o.joker, muleUsed: !!o.muleUsed });
    const repOf = k => o.reps[k] || { t: 'serio', g: 0 };
    return { H, n, done, fx, moves, play, insists, postura, s0, repOf };
  }
  function solvable(o) {
    const { H, n, done, fx, moves, play, insists, postura, s0: start, repOf } = walker(o);
    const go = (s, k) => {
      if (k >= n) return done(s.st);
      const rep = repOf(k);
      if (H[k].postura) return go(postura(s, k), k + 1);
      for (const e of moves(s, k, false)) {
        const a = play(s, e, k, false, rep);
        if (a.apl <= 0) continue;
        const rems = e.kind !== 'eva' && insists(a, k, rep) ? moves(a, k, true) : null;
        if (!rems) { if (go(a, k + 1)) return true; continue; }
        for (const m of rems) { const b = play(a, m, k, true, rep); if (b.apl > 0 && go(b, k + 1)) return true; }
      }
      return false;
    };
    const s0 = start();
    if (o.twist == null) return go(s0, o.from || 0);
    // La exclusiva: el titular baja un paso y se lo contestas al sensacionalista (sin remate y sin testimonio)
    const j = o.twist; s0.st[j] = Math.max(0, s0.st[j] - 1);
    for (const e of moves(s0, j, false, true)) { const a = play(s0, e, j, false, { t: 'sensa', g: 0 }); if (a.apl > 0 && go(a, o.from)) return true; }
    return false;
  }
  /** La rueda de prensa que te dicta el Profe: la mejor manera de sacar las tres estrellas, jugada a jugada. Solo lo que
   *  mueve el titular, nada sucio y, si se puede, sin inventarte la muletilla (esa la eliges tú). Mejor si enseña el
   *  testimonio y el remate. Devuelve { path, sc } o null. */
  function demoPlan(o) {
    const { H, n, done, fx, moves, play, insists, postura, s0, repOf } = walker(o);
    const worth = m => (m.e.kind === 'joker' ? 3 : m.e.kind === 'mulenew' ? -6 : m.e.kind === 'mule' ? 1 : 0) + (m.rem && m.e.kind !== 'leave' ? 1 : 0);
    let best = null, nodes = 0;
    const ok = r => !r.hate && r.steps >= 1;
    const go = (s, k, path) => {
      if (++nodes > 80000) return;
      if (k >= n) { if (done(s.st)) { const sc = path.reduce((a, m) => a + worth(m), 0) + s.apl * 0.5; if (!best || sc > best.sc) best = { sc, path: path.slice() }; } return; }
      const rep = repOf(k);
      if (H[k].postura) return go(postura(s, k), k + 1, path);
      for (const e of moves(s, k, false)) {
        if (e.kind === 'eva' || !ok(fx(s, e, k, false, rep))) continue;
        const a = play(s, e, k, false, rep);
        if (a.apl <= 0) continue;
        path.push({ k, e, rem: false });
        if (!insists(a, k, rep)) go(a, k + 1, path);
        else for (const m of moves(a, k, true)) {
          if (m.kind !== 'leave' && !ok(fx(a, m, k, true, rep))) continue;
          const b = play(a, m, k, true, rep);
          if (b.apl <= 0) continue;
          path.push({ k, e: m, rem: true }); go(b, k + 1, path); path.pop();
        }
        path.pop();
      }
    };
    go(s0(), 0, []);
    return best;
  }
  /** Lo que haría quien juega sin pensar: lo que le encanta a quien pregunta (y la muletilla para rematar), con el primero
   *  que se ofrece a acompañarle. Si así ya salen las tres estrellas, la rueda es demasiado fácil. */
  function obvious(o) {
    const H = o.heads, s = { st: o.st.slice(), hand: o.hand.map(c => ({ ...c })), apl: o.apl, joker: o.joker, muleUsed: false };
    const fx = (e, k, rem) => effCore(e, { t: o.reps[k].t, g: o.reps[k].g >= 2 ? 1 : 0, st0: s.st[k], rem, tema: H[k].tema, pers: o.pers, tm: o.tes && o.tes[k], mq: o.mq });
    const clean = e => !(e.kind === 'tema' && TEMAS[e.key].sucia);
    const opts = (k, rem) => {
      const L = [];
      if (!rem || s.apl > 1) s.hand.forEach((c, i) => { if (c.pips > 0) L.push(c.kind === 'tema' ? { kind: 'tema', key: c.key, i } : { kind: 'card', cat: c.cat, h: c, i }); });
      if (s.joker > 0 && (!rem || s.apl > 1) && o.tes && o.tes[k] && o.tes[k].ok) L.push({ kind: 'joker' });
      return L;
    };
    const use = (e, k, rem) => { const r = fx(e, k, rem); s.apl -= r.apl; s.st[k] = Math.min(2, s.st[k] + r.steps); if (e.i != null) s.hand[e.i].pips--; if (e.kind === 'joker') s.joker--; if (e.kind === o.mk) s.muleUsed = true; return r; };
    for (let k = 0; k < H.length; k++) {
      if (H[k].postura) { s.st[k] = o.postG ? o.postG[k] : 2; continue; }
      const L = opts(k, false).filter(e => clean(e) && (r => r.steps >= 1 && !r.hate)(fx(e, k, false)));
      L.sort((a, b) => (a.kind === 'card' ? 0 : 1) - (b.kind === 'card' ? 0 : 1));
      if (!L.length) continue;   // la Evasiva
      use(L[0], k, false);
      if (s.apl <= 0) return false;
      if (s.st[k] < 2) {
        const m = !s.muleUsed && o.mk && fx({ kind: o.mk }, k, true).steps >= 1 ? { kind: o.mk } : opts(k, true).find(e => clean(e) && (r => r.steps >= 1 && !r.hate)(fx(e, k, true)));
        if (m) use(m, k, true);
        if (s.apl <= 0) return false;
      }
    }
    const pk = Math.max(0, H.findIndex(h => !h.postura));
    return s.st[pk] >= 2 && s.st.filter(x => x >= 2).length >= Math.min(2, H.length) && s.st.every(x => x >= 1);
  }
  /** Lo que hace falta para buscar la solución al montar la sala, con quien te acompañe (o yendo solo, x = null). */
  function setupOpts(x) {
    const S = R.c.S, solo = !x;
    return { heads: R.heads, reps: R.reps, hand: R.hand, st: R.heads.map(() => 0), postG: R.postG, from: 0, muleUsed: false,
      mk: muleOf(S) ? 'mule' : !S.mule ? 'mulenew' : null, mq: muleQ(S, R.c),
      apl: R.apl + (solo ? 1 : 0), apl0: R.apl0 + (solo ? 1 : 0), joker: solo ? 0 : lv(S, 'se_familia') ? 2 : 1,
      pers: solo ? null : x.pers, tes: solo ? null : R.heads.map(h => testimony(h, x)) };
  }
  const freeCands = () => (R.cand || []).filter(x => x.times < (R.candLim || 3));
  const anyWay = () => [null].concat(freeCands()).some(x => solvable(setupOpts(x)));
  /** La fila de periodistas: que haya manera de llevarte las tres estrellas y que no sea la obvia. Se cambia a quien
   *  pregunta (nunca a un fijo ni a quien viene a por ti); si aun así no hay manera, entran las que siempre tienes. */
  function ensureSolvable() {
    const S = R.c.S, fixed = k => !!R.reps[k].fijo || (R.reps[k].g || 0) >= 2 || R.heads[k].postura;
    R.unsolved = false;
    const easy = () => obvious(setupOpts(freeCands()[0] || null));
    if (anyWay() && !easy()) return;
    let ks = R.reps.map((r, k) => k).filter(k => !fixed(k));
    let ok = anyWay() ? R.reps.slice() : null;
    for (let i = 0; i < 25 && ks.length; i++) {
      for (const k of ks) R.reps[k] = reporter(null, R.reps.filter((_, j) => j !== k));
      if (!anyWay()) continue;
      if (!easy()) return;
      if (!ok) ok = R.reps.slice();
    }
    if (ok) { R.reps = ok; return; }
    // Por tipos, todas las combinaciones (y, si hace falta, también donde iba un fijo o quien viene a por ti)
    const T = Object.keys(PREF), orig = R.reps.slice();
    const byTypes = () => {
      for (const all of [false, true]) {
        const kk = all ? R.reps.map((r, k) => k).filter(k => !R.heads[k].postura) : ks;
        let combos = [[]];
        for (let i = 0; i < kk.length; i++) combos = combos.flatMap(c => T.map(t => c.concat(t)));
        for (const cb of U.shuffle(combos)) {
          R.reps = orig.slice();
          let fine = true;
          kk.forEach((k, i) => { const r = repTyped(cb[i], R.reps.filter((_, j) => j !== k)); if (r) R.reps[k] = r; else fine = false; });
          if (fine && anyWay()) return true;
        }
      }
      R.reps = orig.slice();
      return false;
    };
    if (byTypes()) return;
    // Último recurso (tras una paliza, con la carta sucia ocupando sitio): una carta limpia más de las que podían salir,
    // o «mirar al domingo» si hay próximo partido; y si ni así, una de tono de las que te tocan por el resultado
    const c = R.c, has = k => R.hand.some(h => h.kind === 'tema' && h.key === k);
    // Antes que tocar la mano: alguien más (que haya jugado, si es después del partido) se ofrece a acompañarte
    const c0 = R.cand, now = S.season * 60 + S.week, PC = S.pressComp || {};
    const tired = p => { const h = PC[p.id]; return h ? Math.max(0, h.n - Math.floor((now - h.last) / 2)) : 0; };
    const fresh = U.shuffle(W.squad(S, S.user).filter(p => !(p.inj > 0) && !c0.some(x => x.p.id === p.id) && (R.pre || (c.m && c.m.pl && c.m.pl[p.id] && c.m.pl[p.id].team === c.me)))).slice(0, 6);
    for (const p of fresh) {
      const x = { p, why: 'Le apetecía venir', pers: persOf(S, p), times: tired(p) };
      R.cand = c0.length < 4 ? c0.concat(x) : c0.slice(0, 3).concat(x);
      if (anyWay() || byTypes()) return;
    }
    R.cand = c0;
    const extra =temasFor(S, c).filter(t => !TEMAS[t.key].sucia && !has(t.key));
    if (!R.pre && c.next && !has('domi') && !extra.some(t => t.key === 'domi')) extra.push({ kind: 'tema', key: 'domi', why: `Viene el ${c.next.name}`, pid: null });
    for (const t of extra) {
      const keep = R.hand;
      R.hand = keep.filter(h => h.kind === 'tema').concat(Object.assign(t, { max: 1, pips: 1 }), keep.filter(h => h.kind !== 'tema'));
      if (anyWay() || byTypes()) return;
      R.hand = keep;
    }
    const why = R.pre ? { pro: 'big', amb: 'big' } : c.diff > 0 ? { amb: 'win', hu: 'win' } : c.diff < 0 ? { pro: 'loss', dur: 'loss' } : { pro: 'draw', dur: 'draw' };
    Object.assign(why, { hum: 'always', tec: 'always' });
    for (const cat in why) {
      if (R.hand.some(h => h.kind === 'tone' && h.cat === cat)) continue;
      const keep = R.hand, card = { kind: 'tone', cat, why: why[cat], max: 1, pips: 1, stale: !!staleOf(S, cat), anti: !!(TL.Persona && TL.Persona.costMod(S, cat) > 0), nat: false };
      R.hand = keep.filter(h => h.kind === 'tema').concat(HAND_CATS.map(k => keep.concat(card).find(h => h.kind === 'tone' && h.cat === k)).filter(Boolean));
      if (anyWay() || byTypes()) return;
      R.hand = keep;
    }
    R.unsolved = true;
  }
  /** Un periodista de un tipo dado (de la lista de siempre o del videoclub) que no esté ya en la sala. */
  function repTyped(t, used) {
    const M = mem(R.c.S), seen = new Set(used.map(x => x.n));
    const L = REPS.filter(r => r[2] === t && !seen.has(r[0])).concat((VC().reps || []).filter(r => r[2] === t && !seen.has(r[0])).map(r => [r[0], r[1], r[2], r[3], 1]));
    if (!L.length) return null;
    const r = pick(L);
    return { n: r[0], m: r[2] === 'rival' ? `corresponsal del ${R.c.opp.name}` : r[1], t: r[2], g: M[r[0]] || 0, cine: !!r[4], fem: r[3] === 'F' };
  }
  /** Cómo está la rueda ahora mismo, para la exclusiva. */
  function nowOpts() {
    const S = R.c.S;
    return { heads: R.heads, reps: R.reps, hand: R.hand, st: R.heads.map(h => h.st), postG: R.postG, from: R.k, muleUsed: !!R.muleUsed,
      mk: muleOf(S) ? 'mule' : !S.mule ? 'mulenew' : null, mq: muleQ(S, R.c), apl: R.apl, apl0: R.apl0, joker: R.comp ? R.joker : 0,
      pers: R.comp ? R.comp.pers : null, tes: R.comp ? R.heads.map(h => testimony(h)) : null };
  }
  /** La exclusiva no salta si te dejaría sin manera de sacar las tres estrellas cuando aún la había. */
  function twistFair() {
    if (R.dirty || R.walk) return true;
    const o = nowOpts();
    return !solvable(o) || solvable(Object.assign({}, o, { twist: R.hi }));
  }
  const tasteW = v => (v >= 2 ? 'le encanta' : v === 1 ? 'le vale' : v === 0 ? 'le da igual' : 'no lo soporta');
  /** Lo que pasará, en palabras. */
  function outcomeText(r, who) {
    const h = head(), from = h ? h.st : 0, to = Math.min(2, from + r.steps), out = [];
    if (r.leave) return 'El titular se queda como está y pasas a la siguiente pregunta.';
    if (r.eva) out.push(r.hate ? `${who.charAt(0).toUpperCase() + who.slice(1)} no lo soporta: pierdes una ficha de aplomo y el titular no se mueve.` : 'Sales del paso: no pierdes nada, pero el titular se queda como está y se cierra, sin remate.');
    else if (r.hate) out.push(`A ${who} no le gusta nada: pierdes ${r.apl - r.cost >= 2 ? 'dos fichas' : 'una ficha'} de aplomo y el titular no se mueve.`);
    else {
      out.push(`A ${who} ${r.mule ? 'le hará gracia' : tasteW(r.v)}${r.fit === true ? ' y encaja con este titular' : r.fit === false ? ', pero no encaja con este titular' : ''}.`);
      out.push(r.capped ? 'Pero con eso solo no lo hace tuyo: hace falta algo que imprimir (una carta de tema que encaje, el testimonio de quien lo vivió o la muletilla).'
        : r.steps <= 0 ? (r.stale ? 'Muy vista: la sala ya se la sabe y no mueve el titular.' : 'No mueve el titular.') : to >= 2 ? 'El titular será tuyo.'
        : r.tone || (!r.sust && !r.mule) ? 'Lo dejas a medias. Para hacerlo tuyo, remata con algo que imprimir: una carta de tema que encaje, el testimonio o la muletilla.' : 'Lo dejas a medias.');
      if (r.stale && r.steps > 0) out.push('Está muy vista: mueve un paso menos.');
    }
    if (r.antiCost) out.push('No va contigo: decirlo te cuesta una ficha de aplomo.');
    if (r.cost) out.push('Rematar te cuesta una ficha de aplomo.');
    return out.join(' ');
  }
  function specialChip(e, k) {
    const r = effectOf(e), ts = r.hate ? 'hate' : r.steps >= 1 ? 'love' : '';
    if (e.kind === 'eva') return chip({ act: 'pr-pick', k, ic: TL.ic('f-zip'), name: 'Evasiva', sub: 'no se gasta', cls: `c-eva ${ts}`, aria: `Evasiva, no se gasta${ts === 'hate' ? ', no lo soporta' : ''}` });
    if (e.kind === 'mule') return chip({ act: 'pr-pick', k, ic: TL.ic('speech'), name: 'Muletilla', sub: 'remata gratis', cls: `mule ${ts}`, aria: 'Tu muletilla: remata gratis, un uso' });
    if (e.kind === 'mulenew') return chip({ act: 'pr-pick', k, ic: TL.ic('pen'), name: 'Frase propia', sub: 'remata gratis', cls: `mule ${ts}`, aria: 'Inventa tu muletilla y remata gratis' });
    if (e.kind === 'joker') return chip({ act: 'pr-pick', k, ic: TL.ic('mic'), name: 'Testimonio', sub: R.comp.p.short, cls: `joker ${ts}`, aria: `Testimonio: que hable ${R.comp.p.short}` });
    if (e.kind === 'sf') return chip({ act: 'pr-pick', k, ic: TL.ic('megaphone'), name: 'Sin filtro', sub: 'dos fichas', cls: 'nuke sf', aria: 'Sin filtro: decir lo que nadie diría. Cuesta dos fichas de aplomo' });
    if (e.kind === 'nuke') return chip({ act: 'pr-pick', k, ic: TL.ic('bomb'), name: 'Salida de tono', sub: 'liarla', cls: 'nuke' });
    if (e.kind === 'leave') return chip({ act: 'pr-pick', k, ic: TL.ic('skip'), name: 'Dejarlo así', sub: 'siguiente', cls: 'back' });
    return '';
  }
  /** La explicación de la carta elegida: por qué la tienes, qué hará con este titular y qué cuesta. */
  function tipHtml(e, k) {
    const S = R.c.S, rt = R.rep ? R.rep.t : 'serio', who = R.rep ? `${R.rep.n.split(' ')[0]} (${REP_T[rt]})` : 'la sala', r = effectOf(e);
    let title = '', ic = '', lines = [], go = R.remate ? 'Rematar' : 'Contestar';
    if (e.kind === 'card' || e.kind === 'eva') {
      const C = CATS[e.cat]; title = C.n; ic = C.ic;
      if (e.kind === 'card') lines.push(`${WHY_T[e.h.why] || e.h.why}${e.h.nat ? '. Va con tu forma de ser: tienes dos' : ''}.`);
      lines.push(outcomeText(r, who));
    } else if (e.kind === 'tema') {
      const T = TEMAS[e.key]; title = T.n; ic = TL.ic(T.ic);
      lines.push(`${e.h.why}. ${T.d}`);
      lines.push(outcomeText(r, who));
      if (T.cost) lines.push(T.cost);
    } else if (e.kind === 'joker') {
      const p = R.comp.p, kn = persKnown(S, p.id), pi = persInfo(S, R.comp.pers);
      title = `Testimonio: ${p.short}`; ic = TL.ic('mic'); go = `Que hable ${p.short}`;
      lines.push(r.prota ? `Habla de algo suyo: ${S.gender === 'F' ? 'es la protagonista' : 'es el protagonista'}.` : r.link ? 'Estaba en el campo: habla como testigo.' : 'No jugó: como mucho deja el titular a medias.');
      lines.push(kn ? `${pi.n}. ${outcomeText(r, who)}` : `Aún no sabes cómo se maneja ante los micros: es una apuesta.${r.cost ? ' Rematar te cuesta una ficha de aplomo.' : ''}`);
      if (r.prota) lines.push('Si sale mal, el golpe se lo lleva su moral.');
      lines.push(`${R.joker > 1 ? 'Te quedan dos.' : 'Una vez por rueda de prensa.'} Sale más ${S.gender === 'F' ? 'cansada' : 'cansado'} de la sala.`);
    } else if (e.kind === 'mule' || e.kind === 'mulenew') {
      const f = muleOf(S);
      title = e.kind === 'mule' ? 'Tu muletilla' : 'Frase propia'; ic = TL.ic(e.kind === 'mule' ? 'speech' : 'pen');
      if (e.kind === 'mule') lines.push(`«${f.t}»`); else { lines.push('Aún no tienes muletilla: eliges una frase y, desde hoy, será la tuya.'); go = 'Elegir la frase'; }
      lines.push(e.kind === 'mule' ? muleRule(S, R.c) : 'Remata gratis: el titular avanza un paso.');
      lines.push('Una vez por rueda de prensa. Si cala, se hace famosa: redes, camisetas, un anuncio, la grada la canta.');
    } else if (e.kind === 'sf') {
      title = 'Sin filtro'; ic = TL.ic('megaphone'); go = 'Elegir qué decir';
      lines.push('Dices lo que nadie diría. El titular es tuyo con cualquier periodista, pero te cuesta dos fichas de aplomo.');
      lines.push(`Y mañana sale otro titular sobre ti: la directiva, alguna multa o un patrocinador que se va. ${TL.Persona && TL.Persona.form(S) === 'good' ? 'Vas ganando: te lo perdonarán más.' : TL.Persona && TL.Persona.form(S) === 'bad' ? 'Con estos resultados, te lo cobrarán caro.' : ''} Una vez.`);
    } else if (e.kind === 'nuke') {
      title = 'Salida de tono'; ic = TL.ic('bomb'); go = 'Liarla';
      lines.push('Estás al límite. Revientas y se acaba la rueda de prensa.');
      lines.push('Consecuencias graves: la directiva no lo olvida y te puede costar el puesto.');
    } else if (e.kind === 'leave') {
      title = 'Dejarlo así'; ic = TL.ic('skip'); go = 'Dejarlo así';
      lines.push(outcomeText(r, who));
    }
    return `<div class="pr-tip-h"><span class="pr-tip-ic" aria-hidden="true">${ic}</span><b>${esc(title)}</b></div>${lines.filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')}
      <button class="btn primary block pr-tip-go" data-act="pr-pick" data-k="${k}" data-go="1">${esc(go)}</button>`;
  }
  /** Una carta de tono o de tema: icono, nombre, por qué la tienes (si es de tema) y si gusta o no a quien pregunta. */
  function handCard(e, k) {
    const r = effectOf(e), ts = r.hate ? 'hate' : r.steps >= 1 ? 'love' : '';
    if (e.kind === 'tema') {
      const T = TEMAS[e.key], sub = e.h.pid != null && R.c.S.players[e.h.pid] ? R.c.S.players[e.h.pid].short : '';
      return card({ act: 'pr-pick', k, ic: TL.ic(T.ic), name: T.n, sub, flag: r.fit ? 'Encaja' : '', cls: `tema ${ts}${r.fit ? ' encaja' : ''}`,
        aria: [T.n, sub, tasteW(r.v), r.fit ? 'encaja con el titular' : ''].filter(Boolean).join(', ') });
    }
    const C = CATS[e.cat], fl = e.h.stale ? 'Muy vista' : e.h.anti ? 'No va contigo' : '';
    return card({ act: 'pr-pick', k, ic: C.ic, name: C.n, flag: fl, pips: e.h.pips, max: e.h.max, cls: `c-${e.cat} ${ts}${fl ? ' worn' : ''}`,
      aria: [C.n, tasteW(r.v), fl].filter(Boolean).join(', ') });
  }
  function renderHand() {
    const as = document.querySelector('#prensa .pr-as');
    if (!as) return;
    R.sel = null;
    const cards = [], chips = [];
    R.cur.forEach((e, k) => { if (e.kind === 'card' || e.kind === 'tema') cards.push(handCard(e, k)); else chips.push(specialChip(e, k)); });
    const moves = R.remate && R.cur.some(e => e.kind !== 'leave' && effectOf(e).steps >= 1);
    const turn = R.inTwist ? 'Exclusiva: una sola respuesta' : R.remate ? 'Remate: respuesta 2 de 2' : 'Respuesta 1 de 2';
    const hint = R.inTwist ? 'Sin remate ni testimonio: lo que contestes, se queda.'
      : R.remate ? (!moves ? 'Nada de lo que te queda lo mueve: déjalo así.' : R.apl > 1 ? 'Para hacerlo tuyo hace falta algo que imprimir: una carta de tema que encaje, el testimonio o la muletilla (gratis). Rematar con carta cuesta una ficha. O déjalo así.' : 'Te queda una ficha: no puedes rematar con cartas. La muletilla sí, gratis.')
      : 'Si no queda tuyo, tendrás un remate. La evasiva lo cierra sin moverlo. Toca una carta para ver qué hará; tócala otra vez para contestar.';
    as.innerHTML = `<div class="pr-tip"><p class="pr-tip-hint"><b class="pr-turn">${esc(turn)}</b> ${esc(hint)}</p></div>` + (cards.length ? hand(cards.join('')) : '') + `<div class="pr-chips">${chips.join('')}</div>`;
  }
  /** Primer toque: se levanta la carta y se explica. Segundo toque (o el botón): se juega. */
  function select(k) {
    R.sel = k;
    document.querySelectorAll('#prensa .pr-as .sel').forEach(x => x.classList.remove('sel'));
    const b = document.querySelector(`#prensa .pr-as [data-act="pr-pick"][data-k="${k}"]:not(.pr-tip-go)`);
    if (b) b.classList.add('sel');
    const t = document.querySelector('#prensa .pr-tip');
    if (t) { t.innerHTML = tipHtml(R.cur[k], k); t.classList.add('on'); }
    if (TL.SFX && TL.SFX.click) TL.SFX.click();
  }
  A['pr-pick'] = b => {
    if (R.demo && !R.demo.auto) return;   // mientras dicta el Profe, juega él
    const k = +b.dataset.k, e = R.cur && R.cur[k];
    if (!e) return;
    if (R.sel !== k && !b.dataset.go) return select(k);
    const btn = document.querySelector(`#prensa .pr-as [data-act="pr-pick"][data-k="${k}"]:not(.pr-tip-go)`);
    const tip = document.querySelector('#prensa .pr-tip'); if (tip) tip.classList.remove('on');
    if (e.kind === 'card' || e.kind === 'eva' || e.kind === 'mule' || e.kind === 'tema') { if (btn) btn.classList.add('played'); if (tip) tip.innerHTML = ''; return answer(lineFor(e)); }
    if (e.kind === 'mulenew') return A['pr-mule-new']();
    if (e.kind === 'joker') { if (tip) tip.innerHTML = ''; return A['pr-joker'](); }
    if (e.kind === 'sf') return A['pr-sf']();
    if (e.kind === 'nuke') return A['pr-nuke']();
    if (e.kind === 'leave') return A['pr-leave']();
  };
  /** Dejar el titular como está (en el remate) y pasar a la siguiente. */
  A['pr-leave'] = () => {
    if (!R.cur) return;
    R.cur = null; stopClock(); spend();
    closeHead();
  };
  /** La mano en abanico. */
  function hand(html) {
    const n = (html.match(/class="pr-card/g) || []).length;
    R.timers.push(setTimeout(fan, 0));
    return `<div class="pr-hand" style="--n:${n}">${html}</div>`;
  }
  /** Abanico: cada carta un poco girada y en arco; si no caben, se montan unas sobre otras (como en la mano). */
  function fan() {
    const h = document.querySelector('#prensa .pr-hand'); if (!h) return;
    const cs = Array.from(h.querySelectorAll('.pr-card')), n = cs.length; if (!n) return;
    const avail = h.clientWidth - 30, w = Math.max(66, Math.min(98, avail / Math.min(n, 5) - 6));
    const ov = n > 1 ? Math.max(-8, (n * w - avail) / (n - 1)) : 0;
    h.style.setProperty('--w', w + 'px'); h.style.setProperty('--ov', ov + 'px');
    cs.forEach((c, i) => { const d = i - (n - 1) / 2; c.style.setProperty('--r', (d * 3) + 'deg'); c.style.setProperty('--y', (d * d * 2.6) + 'px'); c.style.zIndex = i + 1; });
  }
  addEventListener('resize', () => fan());
  /** Quién pregunta: un periodista con carácter y memoria (si le dejaste mal, viene a por ti). */
  function reporter(forced, used) {
    if (forced) return forced;
    const S = R.c.S, M = mem(S), seen = new Set((used || []).map(x => x.n));
    const ok = r => !seen.has(r[0]) && (r[2] !== 'rival' || Math.random() < 0.5);
    const base = REPS.filter(ok), cine = (VC().reps || []).map(r => [r[0], r[1], r[2], r[3], 1]).filter(ok);
    const grudgers = base.concat(cine).filter(r => (M[r[0]] || 0) >= 2);
    // Los del videoclub (homenajes a pelis y series) salen a veces: preguntan lo mismo, pero con guiño
    const r = grudgers.length && Math.random() < 0.45 ? pick(grudgers) : cine.length && (Math.random() < 0.3 || !base.length) ? pick(cine) : pick(base.length ? base : REPS);
    return { n: r[0], m: r[2] === 'rival' ? `corresponsal del ${R.c.opp.name}` : r[1], t: r[2], g: M[r[0]] || 0, cine: !!r[4], fem: r[3] === 'F' };
  }
  // ---- El videoclub: la pregunta con guiño, tus frases con guiño, la sala y la portada
  // En lo serio (una lesión grave, un gol en propia) y en las de postura no hay bromas.
  const SERIO_Q = new Set(['bolt', 'inj', 'og']);
  const cineOk = q => !!(q && !SERIO_Q.has(q.id) && !isPostura(q));
  const resOf = c => (R.pre ? 'pre' : c.diff == null ? null : c.diff > 0 ? 'win' : c.diff < 0 ? 'loss' : 'draw');
  /** La pregunta contada con un guiño (si pregunta uno del videoclub) o con una entradilla delante. */
  function cineQ(q, c, rep, qtxt) {
    const V = VC();
    if (!V.q || !cineOk(q)) return null;
    const key = bankKey(q, c), L = V.q[key] || V.q[q.id];
    if (rep.cine && L && L.length && Math.random() < 0.8) return fill(gfill(L[L.length > 1 ? bagPick(c.S, 'vc:q:' + key, L.length) : 0], c), q, c);
    if (!rep.cine && Math.random() >= 0.12) return null;
    const A0 = V.abre || {}, res = resOf(c), pool = (A0.gen || []).concat(res && A0[res] ? A0[res] : []);
    return pool.length ? pool[bagPick(c.S, 'vc:abre:' + (res || 'x'), pool.length)] + ' ' + qtxt : null;
  }
  /** Tu frase con guiño, del mismo estilo y con el mismo efecto. Más a menudo si pregunta uno del videoclub y si no
   *  tenías nada preparado; nunca en lo serio, en la repregunta ni en las frases de tus habilidades. */
  function cineLine(e, a, gen) {
    if ((e.kind !== 'card' && e.kind !== 'eva') || a.need || a.sig || R.inFollow || !cineOk(R.q)) return null;
    const cine = R.rep && R.rep.cine;
    if (Math.random() >= (gen ? (cine ? 0.6 : 0.25) : (cine ? 0.35 : 0.1))) return null;
    const c = R.c, D = (VC().di || {})[e.cat];
    if (!D) return null;
    const qid = R.pre ? null : R.q.id, onMatch = MATCH_Q.has(qid), onRef = REF_Q.has(qid);
    const res = R.pre ? 'pre' : !onMatch || c.diff == null ? null : c.diff > 0 ? 'win' : c.diff < 0 ? 'loss' : 'draw';
    const pool = (D.all || []).concat(res && D[res] ? D[res] : [], onRef && D.ref ? D.ref : []);
    if (!pool.length) return null;
    return fill(gfill(pool[bagPick(c.S, 'vc:di:' + e.cat + ':' + (res || 'x') + (onRef ? 'r' : ''), pool.length)], c), R.q, c);
  }
  /** Lo que suelta la sala: a veces, con guiño (casi siempre, si tu frase lo llevaba). */
  function rxMix(k) {
    const v = (VC().rx || {})[k] || [];
    if (!v.length) return RX[k];
    return R.cineNow ? v.concat(v, RX[k]) : Math.random() < 0.5 ? RX[k].concat(pick(v)) : RX[k];
  }
  // ---- Los fijos: periodistas que vuelven de vez en cuando. Cada vez que preguntan, su historia avanza un paso
  // (data/game/prensa/comedia-fijos.js: gag en orden, luego sueltas cuando se acaba, y sus propias réplicas).
  const fijoSeen = S => S.vcFijo || (S.vcFijo = {});
  function fijoRep(F) {
    const o = R.c.opp;
    return { n: F.n, m: F.t === 'rival' ? `corresponsal del ${o ? o.name : 'rival'}` : F.m, t: F.t, g: mem(R.c.S)[F.n] || 0, fem: !!F.f, fijo: F };
  }
  /** Uno de los fijos entra en la fila (no en lo serio ni en las de postura): mejor uno que tenga la historia a medias. */
  function castFijo() {
    const S = R.c.S, L = (VC().fijos || []).filter(F => F && F.n && F.gag && F.gag.length && !R.reps.some(r => r.n === F.n));
    const slots = R.qs.map((q, k) => k).filter(k => cineOk(R.qs[k]) && !R.reps[k].fijo);
    if (!L.length || !slots.length || Math.random() >= 0.4) return;
    const seen = fijoSeen(S), mid = L.filter(F => (seen[F.n] || 0) > 0 && (seen[F.n] || 0) < F.gag.length);
    const F = mid.length && Math.random() < 0.6 ? pick(mid) : pick(L);
    R.reps[pick(slots)] = fijoRep(F);
  }
  /** Su línea de esta vez: el siguiente paso de su historia (o una suelta, si ya la contó entera). */
  function fijoLine(rep, c, q) {
    const F = rep.fijo, seen = fijoSeen(c.S), n = seen[F.n] || 0;
    seen[F.n] = n + 1;
    if (n === F.gag.length - 1) R.recuerdo = F.n;
    const t = n < F.gag.length ? F.gag[n] : (F.luego && F.luego.length ? F.luego[bagPick(c.S, 'vc:fijo:' + F.n, F.luego.length)] : '');
    return t ? fill(gfill(t, c), q, c) : '';
  }
  /** Lo que dice el periodista cuando ya sabe cómo queda su titular. */
  function replicaFor(h) {
    const rep = R.rep, V = VC();
    if (!rep || !h || h.postura || !cineOk(R.q) || R.walk) return '';
    const key = R.hit && R.hit.aplT ? 'mal' : h.st >= 2 ? 'tuyo' : h.st === 1 ? 'medias' : 'ellos';
    const own = rep.fijo && rep.fijo.replica && rep.fijo.replica[key];
    if (own && own.length && Math.random() < 0.75) return fill(gfill(own[bagPick(R.c.S, 'vc:rp:' + rep.n + ':' + key, own.length)], R.c), R.q, R.c);
    const L = (V.replica || {})[key];
    if (!L || !L.length || Math.random() >= (rep.fijo || rep.cine ? 0.6 : 0.4)) return '';
    return fill(gfill(L[bagPick(R.c.S, 'vc:rp:' + key, L.length)], R.c), R.q, R.c);
  }
  // ---- Lo memorable (data/game/prensa/comedia-memorables.js): la prensa se acuerda de tus frases y te las devuelve,
  // pasan rarezas en la sala que vas coleccionando, los fijos te dejan un recuerdo al acabar su historia y tus
  // portadas se guardan en la hemeroteca. Todo se ve en la vitrina.
  const MEMO = () => VC().memo || {};
  const absWk = S => S.season * 60 + S.week;
  const memo = S => { const m = S.vcMemo || (S.vcMemo = {}); m.citas = m.citas || []; m.heme = m.heme || []; m.vit = m.vit || {}; m.raro = m.raro || {}; return m; };
  /** Cuánto hace, dicho como lo diría un periodista. */
  function haceTxt(S, w) {
    const ds = S.season - Math.floor(w / 60), d = absWk(S) - w;
    if (ds >= 2) return 'hace un par de temporadas';
    if (ds === 1) return 'la temporada pasada';
    return d <= 1 ? 'la semana pasada' : d === 2 ? 'hace dos semanas' : d === 3 ? 'hace tres semanas' : d <= 7 ? 'hace un mes' : d <= 16 ? 'hace un par de meses' : 'hace media temporada';
  }
  /** Apunta tu frase si te ha ganado un titular (las de quien te acompaña no son tuyas). */
  function noteCita(S, h, a) {
    if (!h || !h.cita || a.by || h.postura || h.cita.length < 8) return;
    const M = memo(S);
    if (M.citas.some(x => x.t === h.cita)) return;
    M.citas.push({ t: h.cita, w: absWk(S), sf: !!a.sf, n: 0, m: (R.rep && R.rep.m) || '' });
    if (M.citas.length > 24) M.citas.splice(M.citas.findIndex(x => !x.n) >= 0 ? M.citas.findIndex(x => !x.n) : 0, 1);
  }
  /** A veces te sacan una frase tuya de hace tiempo, delante de la pregunta de hoy. */
  function citaBack(c, q) {
    const S = c.S, M = memo(S), T = MEMO().cita || {};
    if (R.recalled || !cineOk(q) || Math.random() >= 0.18) return '';
    const L = M.citas.filter(x => absWk(S) - x.w >= 2 && x.n < 3);
    if (!L.length) return '';
    const x = L.sort((a, b) => a.n - b.n || a.w - b.w)[Math.floor(Math.random() * Math.min(3, L.length))];
    const P = (x.sf && T.sf && T.sf.length ? T.sf : T.tuyo) || [];
    if (!P.length) return '';
    R.recalled = true; x.n++;
    const t = fill(gfill(P[bagPick(S, 'vc:cita:' + (x.sf ? 'sf' : 't'), P.length)], c), q, c).replace(/\{frase\}/g, () => x.t.replace(/\s*\.$/, '')).replace(/\{hace\}/g, () => haceTxt(S, x.w));   // sin el punto final dentro de las comillas
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  /** Las rarezas: muy de vez en cuando pasa algo en la sala. Cada una, como mucho una vez por temporada. */
  function castRaro() {
    const S = R.c.S, L = MEMO().raros || [], M = memo(S);
    R.raro = null; R.raroK = -1;
    if (!L.length || Math.random() >= 0.08) return;
    const fresh = L.filter(x => x && x.id && M.raro[x.id] == null), pool = (fresh.length ? fresh : L).filter(x => !M.raro[x.id] || M.raro[x.id].s !== S.season);
    const ks = R.qs.map((q, k) => k).filter(k => cineOk(R.qs[k]));
    if (!pool.length || !ks.length) return;
    R.raro = pick(pool); R.raroK = pick(ks);
  }
  const RARO_FX = ['apagon', 'paloma', 'acople', 'movil', 'vhs', 'niebla'];
  function showRaro() {
    const x = R.raro, S = R.c.S, M = memo(S);
    R.raro = null;
    if (!x || !document.getElementById('prensa')) return;
    const first = M.raro[x.id] == null;
    M.raro[x.id] = { s: S.season, w: S.week, n: ((M.raro[x.id] || {}).n || 0) + 1 };
    R.raroSeen = (R.raroSeen || []).concat({ x, first });
    const st = document.querySelector('#prensa .pr-stage'), fx = RARO_FX.includes(x.fx) ? x.fx : '';
    if (st && fx) {
      if (fx === 'paloma') st.insertAdjacentHTML('beforeend', '<svg class="pr-bird" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 14c6-1 10-6 14-6 3 0 4 2 6 2 4 0 7-6 16-8-4 4-7 9-12 11-2 1-4 1-5 3-1 3-4 5-8 5-3 0-5-2-6-4-2 0-3-1-5-3z" fill="currentColor"/></svg>');
      if (fx === 'movil') { const w = pick(Array.from(st.querySelectorAll('.pr-crowd i'))); if (w) w.insertAdjacentHTML('beforeend', `<span class="pr-ring">${TL.ic('phone-call')}</span>`); }
      st.classList.add('raro', 'raro-' + fx);
      R.timers.push(setTimeout(() => { st.classList.remove('raro', 'raro-' + fx); st.querySelectorAll('.pr-bird, .pr-ring').forEach(n => n.remove()); }, 5200));
    }
    if (fx === 'acople' && TL.SFX && TL.SFX.mic) TL.SFX.mic();
    const q = document.querySelector('#prensa .pr-q');
    if (q && x.t) q.insertAdjacentHTML('beforeend', `<p class="pr-raro"><b>${first ? 'Rareza' : 'Otra vez'}</b> ${esc(fill(gfill(x.t, R.c), R.q || { id: '' }, R.c))}</p>`);
    if (x.rx && x.rx.length) react(x.rx, 4);
    burst(3);
  }
  /** El recuerdo que te deja un fijo el día que termina su historia (se lo das a la vitrina al salir). */
  function giveRecuerdo(S) {
    const n = R.recuerdo, D = n && (MEMO().recuerdos || {})[n], M = memo(S);
    R.recuerdo = null;
    if (!D || M.vit[n]) return null;
    M.vit[n] = { s: S.season, w: S.week };
    return D;
  }
  // ---- La vitrina: tu hemeroteca (las mejores portadas y la que nadie olvida), tus frases célebres, los recuerdos de
  // los fijos y las rarezas que has presenciado. Se abre desde la sala y desde Club > Mánager.
  function vitrinaHtml(S) {
    const M = memo(S), MM = MEMO(), RC = MM.recuerdos || {}, RA = (MM.raros || []).filter(x => x && x.id);
    const when = x => `${esc(x.d || '')}${x.rv ? ` · ${x.pre ? 'previa ante el' : 'ante el'} ${esc(x.rv)}` : ''}`;
    const paper = (x, cls) => `<article class="vt-paper v-${x.v} ${cls || ''}"><div class="vt-mast">${esc(x.m || 'Diario Deportivo')}</div><div class="vt-date">${when(x)}</div>`
      + `${x.k ? `<em class="vt-kick">${esc(x.k)}</em>` : ''}<b class="vt-head st${x.st}">${esc(x.h)}</b></article>`;
    const won = M.heme.filter(x => x.v === 'gana'), last = M.heme.filter(x => x.v === 'papeles').slice(-1)[0];
    const show = (won.length ? won : M.heme.filter(x => x !== last)).slice(-6).reverse();
    const heme = !M.heme.length ? '<p class="vt-empty">Aún no hay portadas. Sal a la sala y empieza tu hemeroteca.</p>'
      : (show.length ? `<div class="vt-papers">${show.map(x => paper(x)).join('')}</div>` : '')
        + (last ? `<h4 class="vt-sub">La que nadie olvida</h4><div class="vt-papers one">${paper(last, 'worst')}</div>` : '');
    const top = M.citas.slice().sort((a, b) => b.n - a.n || b.w - a.w).slice(0, 6);
    const citas = !top.length ? '<p class="vt-empty">Gánate un titular con tu frase y la prensa no la olvidará.</p>'
      : `<ul class="vt-quotes">${top.map(x => `<li><q>${esc(x.t)}</q><small>${x.sf ? 'Sin filtro' : 'Titular tuyo'} ${esc(haceTxt(S, x.w))}${x.n ? ` · te la han recordado ${x.n === 1 ? 'una vez' : x.n + ' veces'}` : ''}</small></li>`).join('')}</ul>`;
    const rk = Object.keys(RC), got = rk.filter(n => M.vit[n]).length;
    const left = rk.length - got;
    const recs = !rk.length ? '' : `<h3 class="vt-h">${TL.ic('trophy')} Recuerdos <span>${got} de ${rk.length}</span></h3>`
      + (got ? `<div class="vt-recs">${rk.filter(n => M.vit[n]).map(n => `<div class="vt-rec on"><b>${esc(RC[n].o)}</b><p>${esc(RC[n].d)}</p><small>Regalo de ${esc(n)}</small></div>`).join('')}</div>` : '')
      + (left ? `<p class="vt-empty">${got ? `Faltan ${left === 1 ? 'uno' : left}.` : 'Aún ninguno.'} Hay caras en la sala que vuelven cada semana con su historia a cuestas; el día que la terminan, te dejan algo.</p>` : '');
    const seenR = RA.filter(x => M.raro[x.id] != null).length;
    const raros = !RA.length ? '' : `<h3 class="vt-h">${TL.ic('sparkle')} Rarezas presenciadas <span>${seenR} de ${RA.length}</span></h3><ul class="vt-raros">${RA.map(x => M.raro[x.id] != null
      ? `<li class="on">${esc(x.tit || x.id)}</li>` : '<li>???</li>').join('')}</ul>`;
    return `<div class="vitrina"><h3 class="vt-h">${TL.ic('news')} Hemeroteca <span>${M.heme.length} ${M.heme.length === 1 ? 'portada' : 'portadas'}</span></h3>${heme}
      <h3 class="vt-h">${TL.ic('speech')} Frases célebres <span>${M.citas.length}</span></h3>${citas}${recs}${raros}</div>`;
  }
  function openVitrina(S) {
    if (!S || !UI.sheet) return;
    const sh = UI.sheet(UI.sheetHead('Tu vitrina de prensa') + vitrinaHtml(S));
    const back = sh && sh.closest('.sheet-back');
    if (back && document.getElementById('prensa')) back.style.zIndex = 95;   // por encima de la sala
  }
  A['pr-vit'] = () => openVitrina(R.c ? R.c.S : G.S);
  /** La tarjeta de la vitrina para Club > Mánager (nada si aún no has pisado la sala). */
  function vitrinaCard(S) {
    const M = S.vcMemo, MM = MEMO();
    if (!M || !((S.prensaStats || {}).n)) return '';
    const rk = Object.keys(MM.recuerdos || {}), RA = (MM.raros || []).filter(x => x && x.id), nh = (M.heme || []).length, nc = (M.citas || []).length;
    const bits = [nh === 1 ? 'una portada' : `${nh} portadas`, nc === 1 ? 'una frase célebre' : `${nc} frases célebres`];
    if (rk.length) bits.push(`${rk.filter(n => (M.vit || {})[n]).length} de ${rk.length} recuerdos`);
    if (RA.length) bits.push(`${RA.filter(x => (M.raro || {})[x.id] != null).length} de ${RA.length} rarezas`);
    return `<section class="card vt-card"><div class="card-head"><h2>${TL.ic('trophy')} Vitrina de prensa</h2></div>
      <p class="muted">${bits.join(' · ')}</p>
      <button class="btn" data-act="pr-vit">Abrir la vitrina</button></section>`;
  }
  /** El antetítulo de la portada de mañana, según cómo te ha ido en la sala. */
  function kicker(v) {
    const P = VC().portada || {}, key = R.walk ? 'papeles' : v.win ? 'gana' : v.mid ? 'airoso' : 'pierde', L = P[key] || [];
    return L.length ? L[bagPick(R.c.S, 'vc:kick:' + key, L.length)] : '';
  }
  /** El titular de la pregunta, a la vista (y quién lo va a leer). */
  function headHtml(h) {
    return `<span class="pr-head st${h.st}">${h.portada ? '<i>Portada</i>' : '<i>Columna</i>'}«${esc(headText(h))}»</span><span class="pr-lee">Lo lee ${esc(leeName(h))}</span>`;
  }
  function ask() {
    const c = R.c, S = c.S;
    const panel = document.querySelector('#prensa .pr-panel');
    if (R.walk) return end();
    const q = R.qs[R.k];
    if (!q) return end();
    const rep = R.reps[R.k] || reporter();
    R.hi = R.k; R.remate = false; R.inFollow = false;
    const h = head();
    let qtxt = qText(q, c);
    R.cineNow = false;
    const cb = rep.fijo ? '' : citaBack(c, q);
    if (rep.fijo && cineOk(q)) { const g = fijoLine(rep, c, q); if (g) qtxt = g + ' ' + qtxt; }
    else if (cb) qtxt = cb + ' ' + qtxt;
    else { const vq = cineQ(q, c, rep, qtxt); if (vq) qtxt = vq; }
    const raroNow = R.raro && R.raroK === R.k;
    const nick = TL.Persona && !q.persona && TL.Persona.nickname(S);
    if (nick && !R.nickUsed && Math.random() < 0.3) R.nickUsed = true, qtxt = `Míster —o «${nick}», como ya le llaman—: ${qtxt.charAt(0).toLowerCase()}${qtxt.slice(1)}`;
    const opts = options(S, q, c);
    const tag = `${R.k + 1}/${R.qs.length}`;
    if (R.k === 0 && TL.SFX && TL.SFX.mic) TL.SFX.mic();   // empieza: toques al micrófono
    R.k++;
    opts.forEach(o => { o.cat = catOf(o); });
    R.rep = rep; R.q = q; R.lines = opts;
    R.cur = h.postura ? null : playable(S);
    meter();
    // Quién viene después: para decidir si gastas ya tu mejor carta o la guardas
    const nx = R.k < R.qs.length ? R.reps[R.k] : null;
    panel.querySelector('.pr-q').innerHTML = `<small>${esc(rep.n)} · ${esc(rep.m)} <i class="pr-rt t-${rep.t}">${esc(REP_T[rep.t])}</i>${rep.g >= 2 ? ` <i class="pr-grudge">${TL.ic('target')} viene a por ti</i>` : ''}${rep.t === 'sensa' && !R.twisted && !R.demo && !h.postura ? ` <i class="pr-grudge pr-scoop" title="Si le dejas el titular a medias, lo retuerce: el titular baja y contestas otra vez (una vez por rueda)">${TL.ic('news')} si queda a medias, exclusiva</i>` : ''} <span class="pr-n">${esc(tag)}</span></small>${taste(rep.t)}`
      + headHtml(h) + `${(q.id.startsWith('rom') || q.id.startsWith('aff')) ? '<img class="pr-gif" src="assets/almas/gif/flechazo.gif" alt="">' : ''}<span class="pr-qt"></span>`
      + (nx ? `<span class="pr-next">Después: ${esc(REP_T[nx.t])} <b class="lv">♥</b>${icons(loves(nx.t))}</span>` : '');
    hands();
    if (h.postura) renderPostura(); else renderHand();
    flash();
    const say = () => typeIn(panel.querySelector('.pr-qt'), qtxt, repVoice(rep), () => { if (raroNow) showRaro(); if (R.cur) ready(); });
    // El tímido: a veces le preguntan a él y se bloquea. El bocazas: a veces se arranca solo. Y el harto, y el que está mal.
    const spont = () => { if (!R.comp || h.postura) return;
      const P = R.comp.pers, p = R.comp.p, E = TES().espontaneas || {}, VE = VC().esp || {};
      const ln = k => (VE[k] && VE[k].length && Math.random() < 0.35 ? fill(gfill(pick(VE[k]), c), q, c) : pick(E[k] || ['…']));
      if (P === 'timido' && Math.random() < 0.18) R.timers.push(setTimeout(() => companionLine(`${p.short}: «${ln('timido')}»`, {}), 900));
      if (P === 'bocazas' && Math.random() < 0.18) R.timers.push(setTimeout(() => companionLine(`${p.short}, sin que nadie le pregunte: «${ln('bocazas')}»`, { fans: 0.002, board: -0.3 }), 1200));
      if (R.comp.grumpy && Math.random() < 0.3) R.timers.push(setTimeout(() => companionLine(`${p.short}, mirando el reloj: «${ln('harto')}»`, { team: -0.5 }), 1000));
      if ((p.mor == null ? 70 : p.mor) < 35 && Math.random() < 0.1) R.timers.push(setTimeout(() => companionLine(`${p.short} resopla en el micro: «${ln('moral')}»`, { team: -0.5, board: -0.3 }), 1500));
    };
    // La primera rueda de prensa (y la primera previa), el Profe te la explica antes de la primera pregunta
    if (R.k === 1 && TL.Unlock && TL.Unlock.first) TL.Unlock.first(S, R.pre ? 'previa' : 'prensa').then(() => { say(); spont(); }); else { say(); spont(); }
  }
  /** Preguntas de postura (tu personalidad, la sociedad, tu vida privada): eliges lo que dices tal cual. Sin cartas
   *  y sin gastar nada: aquí decides quién eres, y eso deja rastro. */
  function renderPostura() {
    const as = document.querySelector('#prensa .pr-as');
    if (!as) return;
    R.cur = R.lines.map((o, k) => ({ kind: 'post', o, k }));
    as.innerHTML = `<div class="pr-tip"><p class="pr-tip-hint">Aquí no hay cartas: dices lo que piensas. El titular sale según lo que digas.</p></div>`
      + R.lines.map((o, k) => { const C = CATS[o.cat] || CATS.eva; return `<button type="button" class="btn block pr-a pr-post c-${o.cat}" data-act="pr-post" data-k="${k}"><span class="pp-ic" aria-hidden="true">${C.ic}</span><span>${esc(o.t)}</span></button>`; }).join('');
  }
  A['pr-post'] = b => {
    const o = R.lines && R.lines[+b.dataset.k];
    if (!o || !R.cur) return;
    b.classList.add('played');
    answer(Object.assign({}, o, { postura: true }));
  };
  function companionLine(text, fx, done) {
    const lp = R.comp && R.c && /conteste el míster|sin que nadie le pregunte|me lo pregunta|«…»/.test(text) ? learnPers(R.c.S, R.comp) : null;
    if (lp) R.timers.push(setTimeout(() => { const q = document.querySelector('#prensa .pr-q'); if (q) q.insertAdjacentHTML('beforeend', `<em class="pr-learn">${TL.ic('bulb')} ${esc(lp)}</em>`); }, 600));
    if (!document.getElementById('prensa')) return;
    const q = document.querySelector('#prensa .pr-q');
    let line = null;
    if (q) { q.insertAdjacentHTML('beforeend', `<p class="pr-said comp"><span class="ps-ic" aria-hidden="true">${TL.ic('speech')}</span><span class="ps-t"></span></p>`); line = q.lastElementChild; typeIn(line.querySelector('.ps-t'), text, plVoice(R.comp && R.comp.p), () => { if (done) done(line); }); }
    else if (done) done(null);
    const g = document.querySelector('#prensa .pr-r'); if (g) { g.classList.remove('talk'); void g.offsetWidth; g.classList.add('talk'); }
    if (fx && Object.keys(fx).length) { apply(R.c.S, fx, R.log); if ((fx.board || 0) < 0 || (fx.team || 0) < 0) { burst(5); react(RX.bad, 2); } else react(RX.good, 2); }
    meter();
  }
  /** Juega la mano: tapa todo lo demás y deja a la vista la carta elegida. */
  function spend() {
    document.querySelectorAll('#prensa .pr-card, #prensa .pr-chip, #prensa .pr-post').forEach(x => { x.disabled = true; });
    const hd = document.querySelector('#prensa .pr-hand'); if (hd) hd.classList.add('spent');
    const ch = document.querySelector('#prensa .pr-chips'); if (ch) ch.classList.add('spent');
    const nx = document.querySelector('#prensa .pr-next'); if (nx) nx.remove();
  }
  /** El testimonio: habla quien te acompaña, del tema del titular, según lo que hizo y según cómo es. */
  A['pr-joker'] = () => {
    if (!R.cur || !R.joker || !R.comp) return;
    const h = head(), tm = testimony(h);
    if (!tm.ok) return;
    const S = R.c.S, P = R.comp.pers, p = R.comp.p, r = effectOf({ kind: 'joker' });
    R.joker--; R.jokerUsed = true; stopClock();
    R.cur = null;
    spend();
    if (TL.Persona && !R.demo) TL.Persona.signal(S, { comodin: 1, ['comodin_' + P]: 1 });
    const lpj = learnPers(S, R.comp);
    if (lpj) R.timers.push(setTimeout(() => { const q = document.querySelector('#prensa .pr-q'); if (q) q.insertAdjacentHTML('beforeend', `<em class="pr-learn">${TL.ic('bulb')} ${esc(lpj)}</em>`); }, 700));
    const subj = tm.subj != null && S.players[tm.subj] ? S.players[tm.subj].short : p.short;
    const raw = tm.L[tm.L.length > 1 ? bagPick(S, `tes:${tm.topic}:${tm.prota ? 'p' : 't'}:${P}`, tm.L.length) : 0];
    const t = fill(gfill(raw, R.c), { id: h.id }, R.c).replace(/\{jug\}/g, subj);
    const fx = {};
    if (tm.prota) fx.pl = [p.id, r.hate ? -6 : r.steps >= 2 ? 4 : 0];   // si sale mal, el golpe se lo lleva quien habló de lo suyo
    if (P === 'lider' && !r.hate) fx.team = 0.5;
    if (P === 'bocazas') { fx.fans = 0.002; fx.board = -0.3; }
    apply(S, fx, R.log);
    resolve({ t, by: p.short }, r);
    if (P === 'lider' && r.v >= 1 && R.apl < R.apl0 && !R.remate) { R.apl++; R.hit.back = 1; }   // el líder te da aire
    meter();
    reactTo(r);
    companionLine(`${p.short}: «${t}»`, null, line => {
      if (line) { line.querySelector('.ps-ic').innerHTML = TL.ic('mic'); line.insertAdjacentHTML('beforeend', howHtml()); }
      afterAnswer({ cat: 'joker', joker: true, t });
    });
  };
  A['pr-mule-new'] = () => {
    if (!R.cur) return;
    stopClock();
    const opts = MULES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    document.querySelector('#prensa .pr-as').innerHTML = '<p class="muted small" style="margin:0 0 6px">Elige con cuidado: si cala, te acompañará siempre.</p>'
      + opts.map(m => `<button class="btn block pr-a mule" data-act="pr-mule-pick" data-id="${m.id}">«${esc(m.t)}»</button>`).join('')
      + `<div class="pr-chips">${chip({ act: 'pr-nuke-back', ic: TL.ic('undo'), name: 'Mejor no', cls: 'back' })}</div>`;
  };
  A['pr-mule-pick'] = b => {
    const S = R.c.S, as = document.querySelector('#prensa .pr-as');
    if (!R.cur) return;
    if (as) as.innerHTML = '';   // elegida: fuera la lista
    S.mule = { id: b.dataset.id, fame: 0, uses: 0 };
    answer({ t: '«' + muleOf(S).t + '»', cat: 'hu', g: 1, mule: true, muleNew: true, fx: {}, entry: { kind: 'mulenew' } });
  };
  // La salida de tono: con el aplomo por los suelos, una ficha abre tres maneras de liarla (y que te echen)
  A['pr-nuke'] = () => {
    if (!R.cur) return;
    const as = document.querySelector('#prensa .pr-as');
    as.innerHTML = hand(NUKES.map((n, k) => card({ act: 'pr-nuke-go', k, ic: TL.ic('bomb'), name: 'Salida de tono', sub: NUKE_L[n.nuke], cls: 'nuke' })).join(''))
      + `<div class="pr-chips">${chip({ act: 'pr-nuke-back', ic: TL.ic('undo'), name: 'Mejor no', cls: 'back' })}</div>`;
  };
  A['pr-nuke-back'] = () => { if (!R.cur) return; renderHand(); if (!R.clock) startClock(); };
  // Sin filtro: una vez por rueda de prensa, decir lo que nadie diría (data/game/prensa/imagen.js). El titular es tuyo
  // con cualquiera, pero cuesta dos fichas y se paga fuera (directiva, multas, patrocinadores); si vas ganando, te lo
  // perdonan bastante más. Alimenta tu personalidad: copas, machirulo, bocazas…
  const SFDB = () => (window.TL_PRENSA_DB || {}).sinfiltro || {};
  const F_REP = new Set(['Marta Ibarra', 'Nerea Sanz', 'Lucía Mendo', 'Irene Valdés', 'Sonia Morbo', 'Vero Trending', 'Carla Brun']);
  const SF_GOOD = ['Media sala se ríe; la otra media apunta. Con lo que está ganando, nadie se atreve a más.', 'Murmullos. Pero el equipo gana, y eso tapa mucho.'];
  const SF_BAD = ['Silencio helado. Con estos resultados, esto no se lo perdona nadie.', 'Alguien del club se lleva las manos a la cabeza al fondo de la sala.'];
  function sfLine(k) {
    const D = SFDB()[k], S = R.c.S, toHer = R.rep && (F_REP.has(R.rep.n) || !!R.rep.fem || FEM_REP.test(R.rep.n || ''));
    const L = k === 'machista' ? (S.gender === 'F' ? D.f.concat(toHer ? D.a : []) : toHer ? D.a : D.m) : D.t;
    const t = L[L.length > 1 ? bagPick(S, `sf:${k}:${L.length}`, L.length) : 0];
    return t.replace(/\{rival\}/g, R.c.opp ? R.c.opp.name : 'rival');
  }
  A['pr-sf'] = () => {
    if (!R.cur) return;
    const as = document.querySelector('#prensa .pr-as'), D = SFDB();
    R.sfK = U.shuffle(Object.keys(D)).slice(0, 3);
    as.innerHTML = hand(R.sfK.map((k, i) => card({ act: 'pr-sf-go', k: i, ic: TL.ic(D[k].ic), name: 'Sin filtro', sub: D[k].l, cls: 'nuke sf' })).join(''))
      + `<div class="pr-chips">${chip({ act: 'pr-nuke-back', ic: TL.ic('undo'), name: 'Mejor no', cls: 'back' })}</div>`;
  };
  A['pr-sf-go'] = b => {
    const k = R.sfK && R.sfK[+b.dataset.k], D = k && SFDB()[k];
    if (!D || !R.cur) return;
    b.classList.add('played');
    const S = R.c.S, f = TL.Persona ? TL.Persona.form(S) : 'mid', fx = Object.assign({}, D.fx);
    if (fx.board < 0 && TL.Persona) fx.board = TL.Persona.weigh(S, fx.board);   // ganando te lo perdonan; perdiendo, no
    answer({ t: sfLine(k), cat: D.cat, g: 0, sf: k, fx, sig: D.sig, pre: D.pre ? { own: 1, rival: D.pre.rival } : undefined,
      react: f === 'good' ? pick(SF_GOOD) : f === 'bad' ? pick(SF_BAD) : null });
  };
  /** Lo que pasa fuera de la sala tras un «Sin filtro»: la noticia, la temperatura y, a veces, un patrocinador que se va. */
  function sinFiltro(S, k) {
    const D = SFDB()[k], club = S.clubs[S.user], f = TL.Persona ? TL.Persona.form(S) : 'mid';
    R.sfUsed = true;
    if (TL.Persona) TL.Persona.st(S).sf += 1;
    const fl = t => t.replace(/\{yo\}/g, S.manager).replace(/\{club\}/g, club.name).replace(/\{rival\}/g, R.c.opp ? R.c.opp.name : 'rival');
    TL.News.add(S, 'polemica', fl(D.n[0]), fl(D.n[1]), club.id, null, 'neg');
    R.sfHead = fl(D.n[0]);
    const sp = (D.sp || 0) * (f === 'good' ? 0.5 : f === 'bad' ? 1.4 : 1);
    if (sp && Math.random() < sp) {
      const loss = Math.round(Math.max(8000, club.cash * 0.006) / 1000) * 1000;
      club.cash -= loss; R.log.spons = (R.log.spons || 0) + loss;
      TL.News.add(S, 'mercado', 'Un patrocinador se distancia', `Una marca asociada a ${club.name} congela su campaña tras las palabras del entrenador.`, S.user, null, 'neg');
    }
  }
  A['pr-nuke-go'] = b => { const n = NUKES[+b.dataset.k]; if (!n || !R.cur) return; b.classList.add('played'); answer({ ...n }); };
  A['pr-answer'] = b => { b.dataset.go = '1'; A['pr-pick'](b); };
  // Si la pregunta no trae una respuesta preparada del estilo que juegas, improvisas una (data/game/prensa/estilos.js)
  // Las frases improvisadas tienen que casar con la pregunta: las del partido (y el resultado) solo cuando te preguntan
  // por el partido, y las del árbitro solo cuando la pregunta va de eso o de una derrota. Las demás valen para todo.
  const MATCH_Q = new Set(['win', 'draw', 'loss', 'thrash', 'lateLost', 'lateWin', 'comeback', 'bigMiss', 'clean', 'tactic', 'noSubs', 'subGoal', 'protest', 'coachRed', 'refNoProtest', 'red']);
  const REF_Q = new Set(['protest', 'coachRed', 'refNoProtest', 'red', 'loss', 'thrash', 'lateLost', 'draw']);
  function genLine(cat) {
    const c = R.c, CB = (CAR().estilos || {})[cat], B = CB || ((window.TL_PRENSA_DB || {}).estilos || {})[cat] || {};
    const qid = R.inFollow || R.pre ? null : R.q && R.q.id, onMatch = MATCH_Q.has(qid), onRef = REF_Q.has(qid);
    const res = !onMatch || c.diff == null ? null : c.diff > 0 ? 'win' : c.diff < 0 ? 'loss' : 'draw';
    let pool = (B.all || []).concat(onMatch && B.match ? B.match : [], res && B[res] ? B[res] : [], onRef && B.ref ? B.ref : []);
    if (!pool.length) pool = ((CAR().estilos || {}).eva || {}).all || ['Prefiero no entrar ahí.'];
    const t = gfill(pool[bagPick(c.S, (CB ? 'car:' : 'est:') + cat + ':' + (qid && onMatch ? 'm' + (onRef ? 'r' : '') + (res || 'x') : 'g'), pool.length)], c);
    return t.replace(/\{rival\}/g, c.opp ? c.opp.name : 'rival').replace(/\{c\}/g, c.S.clubs[c.S.user].name);
  }
  /** La frase con carisma escrita para esta pregunta y este estilo, si la hay (aunque la pregunta no la traiga de serie). */
  function carLine(cat) {
    const q = !R.inFollow && R.q, CQ = q && (CAR().q || {})[q.id], L = CQ && CQ[cat];
    if (!L || !L.length) return null;
    try {
      const t = fill(gfill(L[L.length > 1 ? bagPick(R.c.S, 'car:' + q.id + ':' + cat, L.length) : 0], R.c), q, R.c);
      return t.charAt(0).toUpperCase() + t.slice(1);
    } catch (e) { return null; }
  }
  // Lo que hace una respuesta que la pregunta no traía preparada: lo propio de su estilo, suave. En la previa, además,
  // cómo salen los tuyos (own) y si se pica el rival (rival). Polemizar del árbitro puede salir caro.
  const STYLE_FX = { hum: { board: 0.4 }, pro: { team: 1 }, dur: { team: -0.8, board: 0.4 }, pol: { fans: 0.003, board: -0.5 },
    tec: { board: 0.5 }, amb: { fans: 0.003 }, hu: { fans: 0.002 }, eva: {} };
  const STYLE_PRE = { hum: { own: 1 }, pro: { own: 2 }, dur: { own: 1 }, pol: { own: 1, rival: 2 }, tec: { own: 1 }, amb: { own: 1, rival: 2 }, hu: {}, eva: {} };
  function styleFx(cat) {
    const fx = Object.assign({}, STYLE_FX[cat] || {}), qid = R.q && R.q.id;
    if (cat === 'pol' && REF_Q.has(qid)) fx.fine = [0.25, 4000];
    if (qid === 'inj' || qid === 'bolt') return cat === 'pro' || cat === 'hum' ? { team: 0.5 } : {};   // en lo serio no se gana ni se pierde
    return fx;
  }
  // Lo que dices con una carta de tema (data/game/prensa/portada.js) y lo que pasa fuera de la sala
  const TEMA_GRP = { win: ['win', 'gen'], draw: ['res', 'gen'], loss: ['loss', 'res', 'gen'], thrash: ['thrash', 'loss', 'gen'], err: ['err', 'loss', 'gen'], ref: ['ref', 'gen'],
    tac: ['tac', 'gen'], fig: ['fig', 'win', 'gen'], club: ['gen'], crowd: ['gen'], inj: ['gen'], pre: ['pre', 'gen'], gen: ['gen'] };
  function temaLine(e) {
    const c = R.c, S = c.S, h = head(), T = (((window.TL_PRENSA_DB || {}).portada || {}).cartas || {})[e.key] || {};
    const grp = (TEMA_GRP[h ? h.tema : 'gen'] || ['gen']).concat(e.key === 'datos' ? ['res'] : []);
    let L = null, gk = 'gen';
    for (const g of grp) if (T[g] && T[g].length) { L = T[g]; gk = g; break; }
    if (!L) { const k0 = Object.keys(T)[0]; L = (k0 && T[k0]) || ['…']; gk = k0 || 'x'; }
    const pid = h && h.lee === '@' && (e.key === 'cara' || e.key === 'senal' || e.key === 'alto') ? h.pid : e.h.pid;
    const nm = pid != null && S.players[pid] ? S.players[pid].short : 'el equipo', sh = shotsOf(c) || [0, 0];
    const raw = L[L.length > 1 ? bagPick(S, `tema:${e.key}:${gk}`, L.length) : 0];
    const t = fill(gfill(raw.replace(/\{jug\}/g, nm).replace(/\{tiros\}/g, sh[0]).replace(/\{tirosR\}/g, sh[1]), c), { id: h ? h.id : 'gen' }, c);
    // Lo que pasa fuera de la sala
    const fx = {};
    if (e.key === 'cara') { fx.board = -0.4; fx.team = 0.8; if (pid != null) fx.pl = [pid, 5]; }
    if (e.key === 'senal' && pid != null) { fx.pl = [pid, R.comp && R.comp.p.id === pid ? -14 : -8]; fx.team = R.comp && R.comp.p.id === pid ? -2 : -1; }
    if (e.key === 'datos') fx.board = 0.3;
    if (e.key === 'arbi') { fx.fans = 0.003; fx.fine = [0.35, 5000]; }
    if (e.key === 'alto' && pid != null) { fx.pl = [pid, 6]; fx.team = 0.3; }
    if (e.key === 'domi') fx.fans = 0.003;
    const T0 = TEMAS[e.key];
    return { t: t.charAt(0).toUpperCase() + t.slice(1), cat: null, tema: e.key, g: 1, fx, sig: T0.sig, pre: R.pre && T0.pre ? T0.pre : undefined, sucia: !!T0.sucia, entry: e };
  }
  /** La frase de la carta: la respuesta preparada de ese estilo si la pregunta la trae; si no, una improvisada. */
  function lineFor(e) {
    const S = R.c.S;
    if (e.kind === 'mule') return { t: '«' + muleOf(S).t + '»', cat: 'hu', g: 1, mule: true, fx: {}, entry: e };
    if (e.kind === 'tema') return temaLine(e);
    const L = (R.lines || []).filter(o => o.cat === e.cat);
    let a;
    const cl = L.length ? null : carLine(e.cat);
    if (L.length) { const sk = L.filter(o => o.need); a = { ...(sk.length ? pick(sk) : pick(L)) }; }
    else if (cl) a = { t: cl, g: 1, fx: styleFx(e.cat), pre: R.pre ? STYLE_PRE[e.cat] : undefined };
    else a = { t: genLine(e.cat), g: 1, fx: {}, gen: true };
    a.cat = e.cat; a.entry = e;
    const vt = cineLine(e, a, !L.length && !cl); if (vt) { a.t = vt; a.cine = true; }
    return a;
  }
  /** Lo que ha hecho la respuesta, en palabras: cómo queda el titular y lo que te ha costado. */
  function fxText() {
    const h = R.hit || {}, out = [];
    if (h.to > h.from) out.push(h.to >= 2 ? 'el titular es tuyo' : 'titular a medias');
    else if (h.post) out.push(h.to >= 2 ? 'el titular es tuyo' : h.to === 1 ? 'titular a medias' : 'el titular es suyo');
    else out.push('el titular no se mueve');
    if (h.apl) out.push(h.apl >= 2 ? 'pierdes dos fichas' : 'pierdes una ficha');
    if (h.back) out.push('te devuelve una ficha');
    return out.join(' · ');
  }
  const HOW = h => (h.to >= 2 && (h.to > h.from || h.post) ? ['¡Tuyo!', 'top'] : h.to > h.from || (h.post && h.to === 1) ? ['A medias', 'ok'] : h.aplT ? ['Mal', 'bad'] : ['Nada', 'meh']);
  const howHtml = () => { const h = HOW(R.hit || {}); return `<b class="ps-how ${h[1]}">${h[0]}</b><small class="ps-fx">${esc(fxText())}</small>`; };
  function said(a, done) {
    const q = document.querySelector('#prensa .pr-q'); if (!q) { if (done) done(); return; }
    const C = CATS[a.cat] || CATS.eva;
    const t = String(a.t || '…').replace(/^«|»$/g, '');
    const nx = q.querySelector('.pr-next'); if (nx) nx.remove();
    const ic = a.nuke ? TL.ic('bomb') : a.sf ? TL.ic('megaphone') : a.silence ? TL.ic('f-zip') : a.mule ? TL.ic('speech') : a.tema ? TL.ic(TEMAS[a.tema].ic) : C.ic;
    q.insertAdjacentHTML('beforeend', `<p class="pr-said"><span class="ps-ic" aria-hidden="true">${ic}</span><span class="ps-t"></span></p>`);
    const p = q.lastElementChild;
    typeIn(p.querySelector('.ps-t'), `«${t}»`, 'me', () => {
      if (!a.nuke) p.insertAdjacentHTML('beforeend', howHtml());
      if (done) done();
    });
  }
  /** Mueve el titular y cobra las fichas. Queda en la memoria del periodista. */
  function resolve(a, r) {
    const S = R.c.S, rep = R.rep, h = head();
    const from = h ? h.st : 0;
    R.apl = Math.max(0, R.apl - (r.apl || 0));
    if (h) {
      if (r.post != null) h.st = r.post; else h.st = Math.min(2, h.st + (r.steps || 0));
      if (r.hate && h.st === 0) h.worse = true;
      h.plays++;
      if (h.st >= 2 && (from < 2 || r.post != null)) {
        h.cita = citaOf(a.t);
        noteCita(S, h, a);
        if (a.by) h.tuyoT = pick(['{quien}: «{cita}»', '{quien} se moja por {yo}: «{cita}»', '{quien} habla claro: «{cita}»']).replace(/\{quien\}/g, a.by);
        else if (a.sf) h.tuyoT = pick(['{yo}, sin filtro: «{cita}»', '{yo} se suelta: «{cita}»', 'Lo nunca visto: {yo} suelta «{cita}»']);
      }
    }
    R.hit = { from, to: h ? h.st : 0, apl: r.apl || 0, aplT: !!r.hate, post: r.post != null };
    if (rep && rep.n && !r.mule && !r.leave) { const M = mem(S); M[rep.n] = U.clamp((M[rep.n] || 0) + (r.hate ? 1 : r.v >= 2 ? -1 : 0), -2, 3); }
    if (r.hate) R.badN++; else if (R.hit.to > from) R.goodN++;
  }
  /** En escena: caras, flashes y murmullo según cómo ha sentado. */
  function reactTo(r) {
    const me = document.querySelector('#prensa .pr-c'), good = !r.hate && (R.hit.to > R.hit.from || (R.hit.post && R.hit.to >= 1));
    if (me) { me.classList.remove('talk', 'happy', 'sad'); void me.offsetWidth; me.classList.add('talk', good ? 'happy' : r.hate ? 'sad' : 'talk'); }
    lightPulse(0.5, 0.25, 0.5, 0.35, 1400, [255, 236, 200]);
    const l = document.querySelector('#prensa .pr-l');
    if (l) { const k = r.hate ? 'sad' : 'nod'; l.classList.remove('nod', 'sad'); void l.offsetWidth; l.classList.add(k); }
    if (R.hit.to >= 2 && good) { burst(4); react(rxMix(r.mule || R.cineNow ? 'funny' : 'good'), 3); }
    else if (good) react(rxMix('good'), 2);
    else if (!r.hate) react(rxMix('meh'), 1);
    else { burst(r.apl >= 2 ? 9 : 6); react(rxMix('bad'), r.apl >= 2 ? 5 : 3); }
    if ((R.hit.to >= 2 && good) || r.apl >= 2) { if (TL.SFX && TL.SFX.cameras) TL.SFX.cameras(r.hate ? 0.9 : 0.6); }
    const stage = document.querySelector('#prensa .pr-stage');
    if (stage) { stage.classList.remove('murmur'); if (r.hate) { void stage.offsetWidth; stage.classList.add('murmur'); } }
  }
  function answer(a) {
    const S = R.c.S, h = head();
    R.cur = null; stopClock();
    R.cineNow = !!a.cine;
    const e = a.entry || {};
    if (a.arc) { a.arc(S); if (S._affRx) { a.react = S._affRx; delete S._affRx; } }
    if (a.nuke) {
      R.nuked = a.nuke; const N = TL.News.fx, club = S.clubs[S.user];
      if (a.nuke === 'pres') { N.board(S, -22); N.fans(S, 0.008); TL.News.add(S, 'polemica', `Bomba: ${S.manager} carga contra su presidente`, `«No tiene ni idea de fútbol. Ni de nada.» El técnico de ${club.name} incendia la sala de prensa.`, club.id, null, 'neg'); }
      if (a.nuke === 'walk') { N.board(S, -8); TL.News.add(S, 'polemica', `${S.manager} tira el micrófono y se va`, `Escena insólita en la sala de prensa de ${club.name}. El vídeo ya da la vuelta al mundo.`, club.id, null, 'neg'); }
      if (a.nuke === 'ref') { N.board(S, -10); const f = N.fineClub(S, S.user, 30000); R.log.fine = (R.log.fine || 0) + f; R.ban = true; TL.News.add(S, 'polemica', `Competición abre expediente a ${S.manager}`, `Insinúa un complot entre la prensa y los árbitros. Le puede caer sanción.`, club.id, null, 'neg'); }
      R.apl = 0; R.walk = true; R.dirty = true;
    }
    if (a.sf) { sinFiltro(S, a.sf); R.dirty = true; }
    if (a.mule) { R.muleUsed = true; const u = useMule(S, R.c); a.react = u.react; }
    if (a.sucia) R.dirty = true;
    const cat = a.cat || (a.tema ? null : 'eva'), soc = R.q && R.q.id === 'soc';
    if (cat && !a.silence) learnStyle(S, cat);   // las cartas ya enseñan el estilo: solo queda apuntado (para Garrido)
    let fx = a.fx || {};
    // Tu sello: Puño de hierro (exigir duele la mitad) · La causa (la sociedad suma el doble de afición)
    if ((cat === 'dur' || a.tema === 'senal') && lv(S, 'se_puno')) { fx = Object.assign({}, fx); if (fx.team < 0) fx.team /= 2; if (fx.pl && fx.pl[1] < 0) fx.pl = [fx.pl[0], fx.pl[1] / 2]; }
    if (soc && lv(S, 'se_causa') && fx.fans > 0) fx = Object.assign({}, fx, { fans: fx.fans * 2 });
    apply(S, fx, R.log);
    if (R.pre && a.pre) { R.pre.own += a.pre.own || 0; R.pre.riv += a.pre.rival || 0; }
    // Lo que dices va dejando rastro en tu personalidad (oculta): ser de una manera u otra depende de ti
    const PE = R.demo ? null : TL.Persona;   // lo que te dicta el Profe no te hace como eres
    if (PE) {
      if (a.silence) PE.signal(S, 'silencio', a.blank ? 0.3 : 1);   // quedarse sin fuerzas no es timidez; callarse a propósito, sí
      else { if (cat) PE.signal(S, 'estilo:' + cat); if (a.nuke) PE.signal(S, 'nuke:' + a.nuke); if (a.sig) PE.signal(S, a.sig); if (a.mule) PE.signal(S, 'muletilla'); }
      if (R.inTwist) { PE.signal(S, cat === 'pol' ? 'twist_echa' : cat === 'tec' ? 'twist_desmonta' : 'estilo:' + (cat || 'hum'), 0.5); }
    }
    if (cat && !a.silence && !a.postura && e.kind === 'card' && !R.demo) R.uses[cat] = (R.uses[cat] || 0) + 1;
    if (e.h && e.h.pips > 0) e.h.pips--;
    // Cómo sale: lo dice effectOf (lo mismo que enseñaba la carta). Las de postura, según lo que has dicho.
    let r;
    if (a.postura) r = { steps: 0, apl: 0, hate: false, v: a.g, post: a.g >= 2 ? 2 : a.g === 1 ? 1 : 0 };
    else if (a.silence) r = { steps: 0, apl: 1, hate: true, v: -1 };
    else if (a.nuke) r = { steps: 0, apl: 0, hate: true, v: -2 };
    else if (a.sf) r = { steps: 2, apl: 2, hate: false, v: 2 };
    else if (a.mule) r = effectOf(a.muleNew ? { kind: 'mulenew' } : { kind: 'mule' });
    else r = effectOf(e.kind ? e : { kind: 'eva', cat: 'eva' });
    if (a.sf) { R.apl = Math.max(0, R.apl - 2); r = Object.assign({}, r, { apl: 0 }); R.hitSf = 1; }
    if (soc && lv(S, 'se_causa')) r = Object.assign({}, r, { post: Math.max(1, r.post || 0) });
    if (e.kind === 'card' && e.h.stale && !a.react && Math.random() < 0.5) a.react = pick(['«¡Siempre dice lo mismo!», se oye al fondo.', 'La sala bosteza: esa ya se la sabían.', 'Alguien hace como que ronca. Ese discurso está muy visto.']);
    resolve(a, r);
    if (a.sf) R.hit.apl = 2;
    if (!a.silence) R.lastA = a;
    if (R.inTwist) { R.inTwist = false; R.twistAnswered = true; a.react = settleTwist(S, a, !!h && h.st >= R.twistFrom); }
    reactTo(r);
    meter();
    spend();
    if (TL.SFX && TL.SFX.click) TL.SFX.click();
    said(a, () => {
      if (a.react) { const q = document.querySelector('#prensa .pr-q'); if (q) q.insertAdjacentHTML('beforeend', `<em class="pr-react">${esc(a.react)}</em>`); }
      afterAnswer(a);
    });
  }
  /** Tras cada respuesta: sin aplomo, fuera; si el titular puede mejorar, el periodista insiste y puedes rematar; si no,
   *  se cierra (a veces el sensacionalista lo retuerce) y viene la siguiente pregunta. */
  function afterAnswer(a) {
    if (R.walk || R.apl <= 0) { R.walk = true; R.over = true; meter(); waitNext(end, 'Salir de la sala'); return; }
    const h = head();
    if (R.twistAnswered) { R.twistAnswered = false; return closeHead(true); }
    // La regla fija: dos respuestas por titular. Si tras la primera no es tuyo, el periodista insiste siempre
    // (salvo la evasiva, que lo cierra, y el sin filtro, que ya lo hace tuyo)
    const canRemate = h && !h.postura && !a.postura && !a.sf && !a.silence && !a.leave && h.st < 2 && h.plays < 2 && !(a.cat === 'eva' && !a.tema);
    if (canRemate) { R.timers.push(setTimeout(() => startRemate(a), 450)); return; }
    closeHead();
  }
  /** El periodista insiste: puedes rematar el titular con otra carta (una ficha), con la muletilla (gratis) o dejarlo. */
  function startRemate(a) {
    const S = R.c.S, fk = FOLLOW[a.cat] ? a.cat : a.tema ? (a.tema === 'senal' ? 'dur' : a.tema === 'arbi' ? 'pol' : a.tema === 'cara' ? 'hum' : 'tec') : 'eva';
    const F = FOLLOW[fk] || FOLLOW.eva, IV = (VC().insiste || {})[FOLLOW[fk] ? fk : 'eva'] || [];
    const fq = IV.length && cineOk(R.q) && Math.random() < 0.6 ? fill(gfill(IV[bagPick(S, 'vc:ins:' + fk, IV.length)], R.c), R.q, R.c) : F[0];
    R.remate = true; R.inFollow = true;
    R.lines = F[1].map(o => ({ ...o, t: (S.gender === 'F' && o.tF) || o.t }));
    R.cur = playable(S);
    const q = document.querySelector('#prensa .pr-q');
    if (q) {
      q.querySelectorAll('.pr-go').forEach(b => b.remove());
      q.insertAdjacentHTML('beforeend', `<p class="pr-said rep"><span class="ps-ic" aria-hidden="true">${TL.ic('mic')}</span><span class="ps-t"></span></p>`);
      const h = q.querySelector('.pr-head'); if (h) h.outerHTML = headHtml(head()).replace(/<span class="pr-lee">.*<\/span>$/, '');
      typeIn(q.lastElementChild.querySelector('.ps-t'), fq, repVoice(R.rep), () => { if (R.cur) ready(); });
    }
    meter();
    renderHand();
  }
  /** Se cierra el titular de esta pregunta. A veces, el sensacionalista lo retuerce antes de imprimirlo. */
  function closeHead(noTwist) {
    const h = head();
    R.remate = false; R.inFollow = false;
    if (h) { h.closed = true; const hd = document.querySelector('#prensa .pr-q .pr-head'); if (hd) hd.outerHTML = headHtml(h).replace(/<span class="pr-lee">.*<\/span>$/, ''); }
    meter();
    const go = () => {
      if (!noTwist && !R.demo && !R.twisted && h && !h.postura && h.st === 1 && R.rep && R.rep.t === 'sensa' && twistFair()) { waitNext(() => showTwist(R.lastA), 'Siguiente'); return; }
      waitNext(R.k < R.qs.length ? ask : end, R.k < R.qs.length ? 'Siguiente pregunta' : 'Ver la portada');
    };
    const rp = noTwist ? '' : replicaFor(h), q = rp && document.querySelector('#prensa .pr-q');
    if (!q) return go();
    q.insertAdjacentHTML('beforeend', `<p class="pr-said rep replica"><span class="ps-ic" aria-hidden="true">${TL.ic('mic')}</span><span class="ps-t"></span></p>`);
    const ln = q.lastElementChild;
    if (ln.scrollIntoView) ln.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    typeIn(ln.querySelector('.ps-t'), rp, repVoice(R.rep), go);
  }
  A['pr-go'] = () => { const f = R.goNext; R.goNext = null; if (R.typingFin) R.typingFin(); if (f) f(); };

  // ---- Final: veredicto según los titulares, y la portada de mañana
  /** ¿Te echan por la rueda de prensa? Si la directiva cae muy abajo (o has cargado contra el presidente), sí. */
  function fireCheck(S) {
    const conf = S.board.conf;
    const fire = conf <= 12 || (R.nuked === 'pres' && conf < 45 && Math.random() < 0.7);
    if (!fire || S.fired) return false;
    const club = S.clubs[S.user];
    S.fired = true;
    if (TL.Persona) TL.Persona.milestone(S, 'despido');
    if (TL.Career) { TL.Career.cv(S); TL.Career.cvClose(S, 'fired'); if (!S.over) TL.Career.makeOffers(S, 'midseason'); }
    TL.News.add(S, 'polemica', `${club.name} destituye a ${S.manager}`, 'La rueda de prensa fue la gota que colmó el vaso. El club anuncia el cese del técnico.', club.id, null, 'neg');
    return true;
  }
  /** Lo que hace cada titular al salir publicado: lo lee quien lo lee. La Portada pesa más. */
  function settleHeads(S) {
    const N = TL.News.fx, W = { 2: 1, 1: 0.25, 0: -1 };
    for (const h of R.heads) {
      if (h.plays === 0 && R.walk && h.k >= R.k) continue;   // las que no llegaron a hacerse
      let w = W[h.st] * (h.portada ? 1.5 : 1);
      if (h.st === 0 && h.worse) w *= 1.5;
      if (h.lee === 'vest') { N.teamMor(S, 1.2 * w); R.log.team = (R.log.team || 0) + 1.2 * w; }
      else if (h.lee === 'dir') { const b0 = S.board.conf; N.board(S, 1.5 * w); if (TL.Presion) TL.Presion.log(S, S.board.conf - b0, 'Rueda de prensa'); R.log.board = (R.log.board || 0) + 1.5 * w; }
      else if (h.lee === 'afi') { N.fans(S, 0.004 * w); R.log.fans = (R.log.fans || 0) + 0.004 * w; }
      else if (h.lee === '@' && S.players[h.pid]) { N.mor(S.players[h.pid], 6 * w); R.log.pl = R.log.pl || {}; R.log.pl[h.pid] = (R.log.pl[h.pid] || 0) + 6 * w; }
    }
  }
  function verdict2(S) {
    const club = S.clubs[S.user], N = TL.News.fx;
    const ps = S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 });
    const n = R.heads.length, need = Math.min(2, n), tuyos = R.heads.filter(h => h.st >= 2).length, suyos = R.heads.filter(h => h.st === 0 && h.plays).length;
    const pt = R.heads.find(h => h.portada) || R.heads[0];
    ps.n++; ps.bestStreak = Math.max(ps.bestStreak, tuyos);
    if (R.twisted) { ps.twists++; if (R.log.twistOk) ps.twistOk++; }
    settleHeads(S);
    ps.rep = U.clamp(ps.rep + tuyos * 2 - suyos * 2 - (R.walk ? 10 : 0), 0, 100);
    if (R.walk) {
      N.board(S, R.nuked ? 0 : -5);
      if (R.badN >= 3) N.board(S, -3);
      if (fireCheck(S)) return { win: false, fired: true, title: 'Destituido', text: `${club.name} no aguanta más: la directiva te echa esta misma noche.` };
      TL.News.add(S, 'polemica', `${S.manager} abandona la rueda de prensa`, `El técnico de ${club.name} se levanta a mitad de las preguntas. La sala, en llamas.`, club.id, null, 'neg');
      return R.nuked ? { win: false, title: 'Te has levantado y te has ido', text: 'Mañana se hablará más de tu salida que del partido.' }
        : { win: false, title: 'Has perdido los papeles', text: 'Te has quedado sin fichas de aplomo y te has levantado a mitad de las preguntas. Mañana se hablará más de tu salida que del partido.' };
    }
    const ptT = pt.st >= 2 ? 'La Portada es tuya.' : pt.st === 1 ? 'La Portada sale a medias.' : 'La Portada es suya.';
    // Te ganas a la sala con la Portada tuya y otro titular más; sales airoso si arañas algo sin perder la Portada (o con dos tuyos)
    if (pt.st >= 2 && tuyos >= need) {
      ps.wins++;
      TL.News.add(S, 'club', `${S.manager}, sobresaliente ante los micrófonos`, `El técnico de ${club.name} se metió a la sala en el bolsillo ${R.pre ? 'en la previa del partido' : 'tras el partido'}.`, club.id, null, 'pos');
      return { win: true, title: 'Te has ganado a la sala', text: tuyos === n ? 'Todos los titulares de mañana son tuyos.' : 'La Portada es tuya y no es lo único que te llevas.' };
    }
    if ((tuyos >= 1 && pt.st >= 1) || tuyos >= 2) return { win: false, mid: true, title: 'Sales airoso', text: `Algo has arañado, pero no todo. ${ptT}` };
    if (R.apl <= 1 && fireCheck(S)) return { win: false, fired: true, title: 'Destituido', text: `${club.name} no aguanta más: la directiva te echa esta misma noche.` };
    if (R.apl <= 1) TL.News.add(S, 'polemica', `Rueda de prensa tensa de ${S.manager}`, `Las respuestas del técnico de ${club.name} no gustaron ni en la sala ni en el club.`, club.id, null, 'neg');
    return { win: false, title: 'La sala gana', text: `Mañana escriben lo que traían pensado. ${ptT}` };
  }
  /** La portada de mañana: el titular de la Portada en grande y los otros como columnas, cada uno como ha quedado. */
  function portada(S, v) {
    const pt = R.heads.find(h => h.portada) || R.heads[0], rest = R.heads.filter(h => h !== pt);
    const repOf = h => R.reps[h.k] || { m: 'Diario Deportivo' };
    const media = repOf(pt).m && !/^corresponsal/.test(repOf(pt).m) ? repOf(pt).m : 'Diario Deportivo';
    const d = TL.Events ? TL.Events.dateOf(S, TL.Events.st(S).d + 1) : new Date();
    const extra = R.sfHead ? [`<span class="dn">${esc(R.sfHead)}</span>`] : [], kick = kicker(v);
    const ds = d.toLocaleDateString(TL.I18N ? TL.I18N.locale() : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    const M = memo(S);
    M.heme.push({ s: S.season, wk: S.week, d: ds, m: media, k: kick, h: headText(pt), st: pt.st, v: R.walk ? 'papeles' : v.win ? 'gana' : v.mid ? 'airoso' : 'pierde',
      cols: rest.slice(0, 3).map(h => [headText(h), h.st]), rv: R.c.opp ? R.c.opp.name : '', pre: !!R.pre });
    if (M.heme.length > 40) M.heme.splice(M.heme.findIndex(x => x.v !== 'gana' && x.v !== 'papeles') >= 0 ? M.heme.findIndex(x => x.v !== 'gana' && x.v !== 'papeles') : 0, 1);
    return `<div class="pr-paper ${v.win ? 'win' : 'lose'}"><div class="pp-mast">${esc(media)}</div>
      <div class="pp-date">${esc(d.toLocaleDateString(TL.I18N ? TL.I18N.locale() : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div>
      <div class="pp-body"><i class="pp-photo" style="--c:${R.cols[0]}"></i><div>${kick ? `<em class="pp-kick">${esc(kick)}</em>` : ''}<h3 class="st${pt.st}">${esc(headText(pt))}</h3><p>Lo lee ${esc(leeName(pt))} · ${esc(ST_W[pt.st])}.</p></div></div>
      <div class="pp-cols">${rest.map(h => `<span class="${h.st >= 2 ? 'up' : h.st === 0 ? 'dn' : ''}">${esc(headText(h))}</span>`).concat(extra).join('')}</div></div>`;
  }
  function end() {
    const S = R.c.S;
    stopClock();
    R.over = true;
    const panel = document.querySelector('#prensa .pr-panel');
    const v = verdict2(S);
    const fame = muleSteps(S);
    // La prensa se acuerda de tus estilos de siempre (se olvida poco a poco, antes con Discurso renovado)
    const PS = S.pressStyle || (S.pressStyle = {});
    for (const k in PS) PS[k] = Math.max(0, Math.min(PS[k], 8) * (0.5 - 0.1 * lv(S, 'pre5')));
    for (const k in R.uses) PS[k] = (PS[k] || 0) + R.uses[k];
    // El que te acompaña sale desgastado: cuanto más larga y caliente la sala, más (y si le hiciste hablar, más aún)
    if (R.comp && S.players[R.comp.p.id]) {
      const p = S.players[R.comp.p.id];
      const n = R.goodN + R.badN + 3;
      const wear = Math.round((8 + n * 1.6 + (R.apl <= 1 ? 8 : 0) + (R.jokerUsed ? 5 : 0) + (R.comp.pers === 'timido' ? 5 : 0)) * (1 + 0.6 * (R.comp.times || 0)) * (1 - 0.15 * lv(S, 'pre3')) * (lv(S, 'se_familia') ? 0.5 : 1));
      if (R.comp.times >= 1 && TL.News && TL.News.fx) TL.News.fx.mor(p, -Math.round(3 * R.comp.times * (1 - 0.25 * lv(S, 'pre3'))));
      p.fit = Math.max(35, (p.fit == null ? 100 : p.fit) - wear);
      if (R.apl <= 1 && TL.News && TL.News.fx) TL.News.fx.mor(p, -4);
      fame.push(wear >= 22 ? `${p.short} sale de la sala exprimido: le costará rendir en los próximos días.` : `${p.short} acaba cansado de tanto micrófono.`);
    }
    if (R.log.merch) fame.push(`Las camisetas con tu frase vuelan: +${U.money(R.log.merch)}.`);
    const lp = R.comp && learnPers(S, R.comp);
    if (lp) fame.push(lp);
    if (R.pre && !S.fired) fame.push(...preSettle(S, v));
    const rec = giveRecuerdo(S), memoLis = [];
    if (rec) memoLis.push(`<li class="pr-memo">${TL.ic('trophy')}<span><b>Para tu vitrina: ${esc(rec.o)}.</b> «${esc(rec.t)}»</span></li>`);
    for (const r of R.raroSeen || []) if (r.first) memoLis.push(`<li class="pr-memo">${TL.ic('sparkle')}<span><b>Rareza presenciada: ${esc(r.x.tit || r.x.id)}.</b> Ya está en tu vitrina.</span></li>`);
    meter();
    const starOk = R.walk ? [false, false, false] : [!!v.win, R.heads.every(h => h.st >= 1), !R.dirty];
    const stars = starOk.filter(Boolean).length;
    const starTip = ['Te ganas a la sala', 'Ningún titular de ellos', 'Sin juego sucio'];
    if (stars === 3 && S.prensaStats) S.prensaStats.rep = Math.min(100, (S.prensaStats.rep || 50) + 3);
    panel.querySelector('.pr-q').innerHTML = `<small>Fin de la rueda de prensa</small><span class="pr-stars" aria-label="${stars} de 3 estrellas">${[0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}">★</i>`).join('')}</span>
      <span class="pr-v ${v.win ? 'win' : v.mid ? 'mid' : 'lose'}">${esc(v.title)}</span> ${esc(v.text)}
      <span class="pr-star-why">${starTip.map((t, k) => `${starOk[k] ? '★' : '☆'} ${t}`).join(' · ')}</span>`;
    panel.querySelector('.pr-as').innerHTML = portada(S, v) + `<ul class="pr-sum">${memoLis.join('')}${fame.map(x => `<li class="pr-fame">${esc(x)}</li>`).join('')}${summary(S, R.log).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <button class="btn primary block" data-act="pr-close">${v.fired ? 'Recoger tus cosas' : 'Salir de la sala'}</button>`;
    burst(v.win ? 4 : 8);
    if (TL.SFX && TL.SFX.printing) TL.SFX.printing();   // sale la portada de mañana
    if (v.fired) { const st = document.querySelector('#prensa .pr-stage'); if (st) st.classList.add('fired'); }
    const hb = document.querySelector('#prensa .pr-help');   // la primera portada estrena la vitrina
    if (hb && !document.querySelector('#prensa .pr-vit')) hb.insertAdjacentHTML('beforebegin', `<button class="pr-vit" data-act="pr-vit" title="Tu vitrina de prensa" aria-label="Tu vitrina de prensa">${TL.ic('trophy')}</button>`);
    if (R.demo) demoEnd(stars === 3);
    G.save();
  }
  /** La música sigue a la sala: si se calienta, suena la tensa; cuando se enfría, vuelve la de siempre. */
  function musicMood() {
    const M = UI.Music;
    if (!M || !R.music) return;
    const want = heat() >= 60 ? 'prensa-tensa' : heat() < 40 || !R.musicNow ? R.music : R.musicNow;
    if (want === R.musicNow) return;
    R.musicNow = want;
    M.scene(want, want === 'prensa-tensa' ? R.music : 'prensa');
  }
  A['pr-close'] = () => {
    R.timers.forEach(clearTimeout); R.timers = []; stopClock();
    if (UI.Music && R.music) { R.music = null; R.musicNow = null; UI.Music.unscene(); if (R.ducked && document.getElementById('match')) UI.Music.duck(true); }
    cancelAnimationFrame(R.raf);
    const root = el('prensa'); if (root) root.remove();
    const cb = R.onDone; R.onDone = null;
    if (cb) cb();
    if (R.c && R.c.S.fired) { G.save(); UI.closeSheet && UI.closeSheet(); if (document.getElementById('match') && A['mv-close']) A['mv-close'](); else UI.render(false); }
  };

  /** Deforma el anuncio para que case con las esquinas reales de la pantalla (máscara): el lado izquierdo es más alto. */
  function fitTv(root) {
    const tv = root.querySelector('.pr-tv'), ad = root.querySelector('.pr-ad');
    if (!tv || !ad) return;
    const w = tv.clientWidth, h = tv.clientHeight;
    if (!w || !h) return;
    // Esquinas destino (px dentro de la caja): arriba-izq, arriba-der, abajo-der, abajo-izq
    const D = [[0, 0], [w, 0.071 * h], [w, 0.976 * h], [0, h]];
    const S0 = [[0, 0], [w, 0], [w, h], [0, h]];
    // Homografía S0 → D (8 incógnitas)
    const A0 = [], B0 = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = S0[i], [u, v] = D[i];
      A0.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B0.push(u);
      A0.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B0.push(v);
    }
    const n = 8, M = A0.map((r, i) => r.concat(B0[i]));
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      [M[c], M[piv]] = [M[piv], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const H = M.map((r, i) => r[n] / r[i]);
    const [a, b, c, d, e, f, g, hh] = H;
    ad.style.transformOrigin = '0 0';
    ad.style.transform = `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
  }
  /** Luz con relieve: los flashes de las cámaras (y el foco cuando hablas) iluminan la sala según su mapa de normales. */
  const LIT = { img: null, nrm: null, cv: null, g: null, out: null, lights: [], raf: 0 };
  function lightInit(root) {
    const cv = root.querySelector('.pr-light');
    if (!cv) return;
    LIT.cv = cv; LIT.g = cv.getContext('2d'); LIT.lights = [];
    const W0 = 344, H0 = 192; cv.width = W0; cv.height = H0;
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = W0; c.height = H0;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, W0, H0);
      const d = g.getImageData(0, 0, W0, H0).data, n = new Float32Array(W0 * H0 * 3);
      for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { n[j] = d[i] / 127.5 - 1; n[j + 1] = -(d[i + 1] / 127.5 - 1); n[j + 2] = d[i + 2] / 127.5 - 1; }
      LIT.nrm = n; LIT.out = LIT.g.createImageData(W0, H0);
    };
    im.src = 'assets/prensa/normales.webp';
  }
  /** x, y en 0..1 de la sala; z: lo cerca que está la luz; str: fuerza; ms: lo que dura. */
  function lightPulse(x, y, z, str, ms, col) {
    LIT.lights.push({ x, y, z, str, ms, t0: performance.now(), col: col || [255, 255, 255] });
    if (!LIT.raf) LIT.raf = requestAnimationFrame(lightFrame);
  }
  function lightFrame(now) {
    LIT.raf = 0;
    if (!LIT.cv || !document.body.contains(LIT.cv)) { LIT.lights = []; return; }
    LIT.lights = LIT.lights.filter(l => now - l.t0 < l.ms);
    const g = LIT.g, W0 = LIT.cv.width, H0 = LIT.cv.height;
    if (!LIT.nrm || !LIT.lights.length) { g.clearRect(0, 0, W0, H0); if (LIT.lights.length) LIT.raf = requestAnimationFrame(lightFrame); return; }
    const n = LIT.nrm, o = LIT.out.data;
    const Ls = LIT.lights.map(l => { const k = (now - l.t0) / l.ms; return { x: l.x * W0, y: l.y * H0, z: l.z * W0, a: l.str * (k < 0.15 ? k / 0.15 : Math.pow(1 - (k - 0.15) / 0.85, 2)), c: l.col }; });
    for (let y = 0, i = 0, j = 0; y < H0; y++) for (let x = 0; x < W0; x++, i += 4, j += 3) {
      let r = 0, gg = 0, b = 0;
      for (const L of Ls) {
        let dx = L.x - x, dy = L.y - y, dz = L.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz); dx /= dist; dy /= dist; dz /= dist;
        const lam = n[j] * dx + n[j + 1] * -dy + n[j + 2] * dz;
        if (lam <= 0) continue;
        const v = lam * L.a * Math.min(1, (W0 * 0.55) / dist);
        r += v * L.c[0]; gg += v * L.c[1]; b += v * L.c[2];
      }
      o[i] = r; o[i + 1] = gg; o[i + 2] = b; o[i + 3] = Math.min(255, Math.max(r, gg, b));
    }
    g.putImageData(LIT.out, 0, 0);
    LIT.raf = requestAnimationFrame(lightFrame);
  }

  // ------------------------------------------------------------ Ambiente: periodistas, flashes y reacciones
  let AC = null;
  /** Clic de obturador (sintetizado, muy corto). */
  function shutter(vol) {
    if (!TL.SFX || !TL.SFX.on || !TL.SFX.on()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const n = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.05), AC.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) * (i < d.length * 0.3 || i > d.length * 0.55 ? 1 : 0.2);
      const src = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = (vol || 0.25) * (0.7 + Math.random() * 0.6);
      src.buffer = n; src.connect(f); f.connect(g); g.connect(AC.destination); src.start();
    } catch (e) { /* sin audio */ }
  }
  /** Un flash suelto: cámara de un lateral o móvil de un periodista de la primera fila. */
  function oneFlash(big) {
    const st = document.querySelector('#prensa .pr-stage');
    if (!st) return;
    const f = document.createElement('i');
    const side = Math.random() < 0.65;
    const lx = side ? (Math.random() < 0.5 ? 2 + Math.random() * 14 : 84 + Math.random() * 14) : 8 + Math.random() * 84;
    const ly = side ? 62 + Math.random() * 12 : 86 + Math.random() * 10;
    f.className = 'pr-fl' + (side ? '' : ' sm');
    f.style.left = lx + '%'; f.style.top = ly + '%';
    st.appendChild(f);
    setTimeout(() => f.remove(), 420);
    lightPulse((lx + 2) / 100, ly / 100, side ? 0.3 : 0.45, side ? (big ? 1.7 : 1.3) : 0.6, side ? 420 : 300);
    shutter(side ? 0.28 : 0.15);
  }
  /** Ráfaga de fotos: n flashes muy seguidos (las grandes frases y las meteduras de pata). */
  function burst(n) { for (let k = 0; k < n; k++) R.timers.push(setTimeout(() => oneFlash(k % 3 === 0), k * (70 + Math.random() * 90))); }
  /** Reacción de la sala: un bocadillo que sube desde un periodista de la primera fila. */
  function react(list, n) {
    const row = document.querySelectorAll('#prensa .pr-crowd i');
    if (!row.length) return;
    for (let k = 0; k < (n || 1); k++) R.timers.push(setTimeout(() => {
      const h = row[Math.floor(Math.random() * row.length)];
      const b = document.createElement('span');
      b.className = 'pr-rx'; b.textContent = TL.t ? TL.t(pick(list)) : pick(list);
      h.appendChild(b); h.classList.remove('bob'); void h.offsetWidth; h.classList.add('bob');
      setTimeout(() => b.remove(), 1700);
    }, k * 220 + Math.random() * 150));
  }
  /** Manos arriba al empezar cada pregunta; elige a uno. */
  function hands() {
    const row = Array.from(document.querySelectorAll('#prensa .pr-crowd i'));
    row.forEach(h => h.classList.toggle('hand', Math.random() < 0.55));
    R.timers.push(setTimeout(() => { row.forEach(h => h.classList.remove('hand')); const w = pick(row); if (w) { w.classList.add('hand', 'pick'); R.timers.push(setTimeout(() => w.classList.remove('hand', 'pick'), 1400)); } }, 700));
  }
  const RX = {
    good: ['👏', '📸', '¡Titular!', '🔥', 'Bien dicho', '✍️', '¡Eso es!'],
    meh: ['Hmm…', '📝', '…', '🤔', 'Ya…', '¿Y ya?'],
    bad: ['¡Uuuh!', '¿Perdón?', '😱', '¡Polémica!', '📸📸', 'Murmullos…', '¡Toma ya!', '🫢'],
    funny: ['JAJAJA', '😂', '¡Viral!', '🤣', 'Clip', 'jajaja'],
    scoop: ['¡Exclusiva!', '📸📸📸', '🔥', '¡Bombazo!', '😳']
  };
  function ambient() {
    if (!document.getElementById('prensa')) return;
    oneFlash(false);
    if (Math.random() < 0.35) R.timers.push(setTimeout(() => oneFlash(false), 140));
    if (Math.random() < 0.12) react(['📝', '📸', '✍️', '🎙️', '…'], 1);
    R.timers.push(setTimeout(ambient, 1100 + Math.random() * 2600));
  }

  /** Flashes de las cámaras al preguntar. */
  function flash() {
    const f = document.querySelector('#prensa .pr-flash');
    if (!f) return;
    for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
      R.timers.push(setTimeout(() => {
        const lx = Math.random() < 0.5 ? 2 + Math.random() * 14 : 84 + Math.random() * 14;
        f.style.left = lx + '%';
        f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
        lightPulse((lx + 7) / 100, 0.8, 0.3, 1.5, 420);
      }, k * 260 + Math.random() * 200));
    }
  }

  /** Pared de cuadros que se anima con los colores del club, y anuncios en la pantalla. */
  function startFx(root, c1, c2, club) {
    const cv = root.querySelector('.pr-wall'), g = cv.getContext('2d');
    const COLS = 12, ROWS = 9;
    const pal = [c1, c2, '#ffffff', c1];
    const modes = ['ola', 'escudo', 'chispas', 'barrido'];
    let mode = 0, t0 = performance.now();
    const fit = () => { const r = cv.getBoundingClientRect(); cv.width = Math.max(1, Math.round(r.width * (window.devicePixelRatio || 1))); cv.height = Math.max(1, Math.round(r.height * (window.devicePixelRatio || 1))); };
    fit();
    const loop = now => {
      if (!document.getElementById('prensa')) return;
      const t = (now - t0) / 1000;
      if (t > 7) { t0 = now; mode = (mode + 1) % modes.length; }
      if (cv.width < 4) fit();
      const W0 = cv.width, H0 = cv.height, cw = W0 / COLS, ch = H0 / ROWS;
      g.clearRect(0, 0, W0, H0);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        let a = 0, col = pal[(x + y) % pal.length];
        const m = modes[mode];
        if (m === 'ola') a = 0.5 + 0.5 * Math.sin(t * 3 - x * 0.6 - y * 0.35);
        else if (m === 'barrido') a = Math.max(0, 1 - Math.abs(((t * 4) % (COLS + 4)) - 2 - x) / 2);
        else if (m === 'chispas') a = (Math.sin(x * 12.9 + y * 78.2 + Math.floor(t * 3) * 37.7) * 43758.5 % 1 + 1) % 1 > 0.82 ? 1 : 0;
        else { const dx = x - 5.5, dy = y - 4, d = Math.sqrt(dx * dx + dy * dy); a = d < 2.2 + Math.sin(t * 2) * 0.6 ? 1 : 0; col = d < 1.4 ? '#ffffff' : c1; }
        if (a <= 0.02) continue;
        g.globalAlpha = a * 0.55;
        g.fillStyle = col;
        g.fillRect(x * cw + cw * 0.06, y * ch + ch * 0.08, cw * 0.88, ch * 0.84);
      }
      g.globalAlpha = 1;
      R.raf = requestAnimationFrame(loop);
    };
    R.raf = requestAnimationFrame(loop);
    // Anuncios: los patrocinadores que tiene el club (el principal sale el doble), con su logo y un eslogan de su
    // sector; cada cuatro, el propio club. Si falta el patrocinador principal, la pantalla vende el hueco.
    const ad = root.querySelector('.pr-ad');
    const S = (R.c && R.c.S) || G.S, SP = TL.Sponsors, MK = TL.Marcas;
    const ORDER = ['shirt', 'kit', 'sleeve', 'stadium'];
    const mine = ((S && S.com && S.com.sponsors) || []).slice().sort((x, y) => ORDER.indexOf(x.slot) - ORDER.indexOf(y.slot));
    const reel = [];
    for (const o of mine) { reel.push(o); if (o.slot === 'shirt') reel.push(o); }
    if (!mine.some(o => o.slot === 'shirt')) reel.push(null);   // hueco libre
    const nm = club.short || club.name;
    const SLOGAN = {
      bank: ['Tu dinero, en buenas manos', `Banco oficial del ${nm}`], telco: ['Cobertura hasta en el córner', `Conectados con el ${nm}`],
      energy: ['Energía para ganar', `La energía del ${nm}`], air: [`Volamos con el ${nm}`, 'Próximo destino: la final'],
      auto: [`Coche oficial del ${nm}`, 'Arranca como un contraataque'], tech: ['Tecnología de campeones', `Socio tecnológico del ${nm}`],
      kit: ['Viste la pasión', `La nueva equipación del ${nm}, ya a la venta`], kitRisky: ['Nueva equipación, ya a la venta', 'Hecha para sudarla'],
      crypto: ['El futuro es ahora', 'Invertir conlleva riesgos'], betting: ['Juega con responsabilidad. +18', 'Apuesta con cabeza. +18'],
      fashion: ['Estilo de campeones', `La moda del ${nm}`]
    };
    const show = o => {
      if (o === 'club') { ad.style.background = c1; ad.style.color = c2; ad.innerHTML = `<b>${esc(club.name)}</b><span>Juntos, siempre</span>`; return; }
      if (!o) { ad.style.background = '#0d1117'; ad.style.color = '#e8efe9'; ad.innerHTML = '<b>Tu marca aquí</b><span>Espacio libre para el patrocinador principal</span>'; return; }
      const b = MK && MK.B[o.brand], lock = MK && MK.lockup(o.brand, { h: 40 });
      const slogan = esc(pick(SLOGAN[o.sector] || ['Socio oficial']));
      if (b && lock) { ad.style.background = b.plate || '#ffffff'; ad.style.color = b.c; ad.innerHTML = `${lock}<span>${slogan}</span>`; return; }
      const L = SP && SP.look ? SP.look(o.brand, o.sector) : { d: '#1d3557', l: '#e8efe9' };
      ad.style.background = L.d; ad.style.color = L.l;
      ad.innerHTML = `${SP && SP.logo ? SP.logo(o, 40) : ''}<b class="pr-ad-n">${esc(o.brand)}</b><span>${slogan}</span>`;
    };
    let n = 0, k = 0;
    const next = () => {
      if (!document.getElementById('prensa')) return;
      n++;
      show(n % 4 === 0 || !reel.length ? 'club' : reel[k++ % reel.length]);
      ad.classList.remove('in'); void ad.offsetWidth; ad.classList.add('in');
      R.timers.push(setTimeout(next, 3200));
    };
    next();
  }

  /** ¿Da que hablar? La sala solo se llena cuando el partido tiene historia (más o menos uno de cada dos): copa,
   *  goleada, polémica con los tuyos, gol al final que cambia el resultado, un grande enfrente, una racha, el estreno
   *  o el cierre de la liga. Tras los partidos sin más no hay rueda de prensa, y no pasa nada. La primera, en cuanto
   *  el Profe la presenta (js/unlock.js). */
  function notable(S, m, me) {
    if (!m || !m.teams || !m.score || me == null) return true;
    if (m.cup) return true;
    const opp = 1 - me, diff = m.score[me] - m.score[opp], evs = m.events || [];
    if (Math.abs(diff) >= 3) return true;
    // Polémica con los tuyos: una roja, un error arbitral o un gol anulado
    if (evs.some(e => (e.type === 'red' || e.type === 'refmiss' || e.type === 'disallowed') && e.team === me)) return true;
    // Gol al final que cambia el resultado: el empate o el que gana el partido (no el de la honrilla)
    if (Math.abs(diff) <= 1 && evs.some(e => e.type === 'goal' && e.min >= 85 && (diff === 0 || (e.team === me) === (diff > 0)))) return true;
    const n = S.fixtures.length;
    // El estreno y el cierre de la liga (la jornada ya puede estar sumada)
    const r0 = S.fixtures.findIndex(f => f.some(x => x[0] === m.teams[0].club && x[1] === m.teams[1].club));
    if (r0 === 0 || r0 === n - 1) return true;
    const oid = m.teams[opp].club, oc = S.clubs[oid], uc = S.clubs[S.user];
    try { const tab = TL.Season.table(S); if (tab.findIndex(r => r.id === oid) < 3 && tab.some(r => r.pj > 3)) return true; } catch (e) { /* sin tabla */ }
    if (oc && uc && oc.rep >= uc.rep + 8) return true;
    // Racha: se pregunta al llegar a tres seguidas, a cinco y a ocho (no en cada jornada de la racha)
    const res = diff > 0 ? 'V' : diff < 0 ? 'D' : 'E';
    if (res === 'E') return false;
    let L = 1;
    for (let r = Math.min(S.week, n) - 1; r >= 0 && L < 9; r--) {
      const f = S.fixtures[r].find(x => x[0] === S.user || x[1] === S.user);
      if (!f || f[2] < 0 || (f[0] === m.teams[0].club && f[1] === m.teams[1].club)) continue;
      const a = f[0] === S.user ? f[2] : f[3], b = f[0] === S.user ? f[3] : f[2];
      if ((a > b ? 'V' : a < b ? 'D' : 'E') !== res) break;
      L++;
    }
    return L === 3 || L === 5 || L === 8;
  }
  function offered(S, m, me) {
    S = S || G.S;
    if (S && S.mode !== 'tour' && TL.Deleg && TL.Deleg.on(S, 'pre')) return false;   // la lleva el jefe de prensa
    if (!TL.Unlock || TL.Unlock.has(S, 'prensa')) return S.mode === 'tour' || !m || notable(S, m, me);
    if (S && S.mode !== 'tour' && TL.Unlock.pending && TL.Unlock.pending(S, 'prensa')) {
      TL.Unlock.grantEarly(S, 'prensa');
      // El Profe la presenta ya, sobre el resultado, señalando el botón de la sala
      setTimeout(() => { if (TL.Game.S === S) TL.Unlock.check(S); }, 900);
      return true;
    }
    return false;
  }

  /** No ir: con «Portavoz» va el jefe de prensa y no pasa nada; si no, a la directiva y a la prensa no les gusta. */
  function skip(S, m, me, pre) {
    const club = S.clubs[S.user];
    const ps = S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 });
    ps.skipped++;
    if (lv(S, 'pre2') >= 1) return 'El jefe de prensa atiende a los medios por ti.';
    if (TL.Persona) TL.Persona.signal(S, 'plantar');
    ps.rep = Math.max(0, ps.rep - 5);
    const N = TL.News && TL.News.fx;
    if (N) { N.board(S, -1.2); N.fans(S, -0.002); }
    if (TL.News) TL.News.add(S, 'polemica', `${S.manager} plantó a la prensa`, `El técnico de ${club.name} no compareció ${pre ? 'en la previa del partido' : 'tras el partido'}.`, club.id, null, 'neg');
    return 'No te has presentado. A la directiva no le ha gustado.';
  }
  const canDelegate = S => lv(S, 'pre2') >= 1;

  // ------------------------------------------------------------ La previa: invitación, sala y lo que te llevas al campo
  /** Lo que dijiste en la previa, al partido: los tuyos (enchufados o con dudas) y el rival (picado o confiado). */
  function preSettle(S, v) {
    const P = R.pre, oc = S.clubs[P.big.opp];
    const own = U.clamp(P.own + (v.win ? 1 : 0) - (R.walk ? 2 : 0) - (R.apl <= 1 ? 1 : 0), -4, 5), riv = U.clamp(P.riv, -2, 5);
    S.prensaPre = { club: P.big.opp, own: 1 + 0.005 * own, rival: 1 + 0.006 * riv, season: S.season, week: S.week };
    const out = [own >= 3 ? 'Tu vestuario sale de la sala con el cuchillo entre los dientes.' : own >= 1 ? 'Los tuyos se van al partido con buenas sensaciones.'
      : own <= -1 ? 'Tus palabras siembran dudas en tu propio vestuario.' : 'Nada de lo que has dicho va a cambiar mucho el partido.'];
    if (riv >= 3) out.push(`En el vestuario del ${oc.name} ya han colgado tus frases en la pizarra. Saldrán a morder.`);
    else if (riv >= 1) out.push(`Al ${oc.name} no le ha hecho ninguna gracia lo que has dicho.`);
    else if (riv < 0) out.push(`El ${oc.name} se cree tu papel de humilde: saldrá confiado.`);
    return out;
  }
  /** Antes de jugar: si es un partido grande, te esperan en la sala (una vez por jornada). Luego, then(). */
  function preview(S, then) {
    const big = bigMatch(S), key = S.season * 1000 + S.week;
    if (TL.Unlock && !TL.Unlock.has(S, 'previa')) return then();
    if (TL.Deleg && TL.Deleg.on(S, 'pre')) return then();
    if (!big || S.prensaPreDone === key || !PQS.length || document.getElementById('prensa')) return then();
    S.prensaPreDone = key;
    const club = S.clubs[S.user], oc = S.clubs[big.opp], [c1, c2] = U.colorsOf(club);
    R.inv = { S, big, then };
    const box = document.createElement('div');
    box.id = 'prensa-inv'; box.className = 'pv-inv';
    box.innerHTML = `<div class="pv-card" style="--c1:${c1};--c2:${c2}">
        <div class="pv-tag"><i></i>Rueda de prensa previa</div>
        <h3>${esc(big.label)}</h3>
        <div class="pv-vs"><b>${esc(club.short || club.name)}</b><em>vs</em><b>${esc(oc.short || oc.name)}</b></div>
        <p class="note">Partido grande: la sala está llena y lo que digas hoy se lo llevan los dos vestuarios al campo.</p>
        <button class="btn primary block" data-act="pv-go">🎙️ Salir a la sala</button>
        ${canDelegate(S) ? '<button class="btn block ghost" data-act="pv-delegate">Mandar al portavoz</button>' : ''}
        <button class="btn block ghost pv-skip" data-act="pv-skip">Plantar a la prensa<small>${canDelegate(S) ? '' : 'A la directiva no le gustará'}</small></button>
      </div>`;
    document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add('on'));
  }
  function invDone(go) {
    const iv = R.inv; R.inv = null;
    const box = el('prensa-inv'); if (box) box.remove();
    if (iv && go) go(iv);
  }
  A['pv-go'] = () => invDone(iv => {
    const S = iv.S, c = preContext(S, iv.big), qs = preQuestions(c);
    if (!qs.length) return iv.then();
    stage(S, c, qs, () => { G.save(); if (!S.fired && !S.over) iv.then(); }, iv.big);
  });
  A['pv-delegate'] = () => invDone(iv => { UI.toast('El jefe de prensa atiende la previa por ti.'); iv.then(); });
  A['pv-skip'] = () => invDone(iv => {
    const S = iv.S, msg = skip(S, null, null, true);
    UI.toast(msg, !canDelegate(S));
    iv.then();
  });

  TL.Prensa = { MULES, STEPS, open, preview, bigMatch, offered, skip, canDelegate, _catOf: catOf, _options: options, _verdict: verdict, _questions: questions, _context: context,
    styleKnown, learnStyle, persKnown, CATS,
    _preContext: preContext, _preQuestions: preQuestions, _R: R, _lineFor: lineFor, _QS: QS, _meter: () => meter(), _qText: qText, _bagPick: bagPick, vitrina: openVitrina, vitrinaCard, _memo: memo,
    _stage: stage, _testimony: testimony, _muleQ: muleQ, _solvable: solvable, _anyWay: () => anyWay(), _obvious: () => obvious(setupOpts(freeCands()[0] || null)) };
})();
