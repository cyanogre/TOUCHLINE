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
 * Las preguntas y sus variantes se reparten según lo que haya pasado. Cada carta muestra la frase del banco,
 * la compostura que consume y sus efectos. La portada recoge el titular de mayor prioridad, con el posible
 * remate del mánager. El comodín solo aparece si quien te acompaña puede aportar un testimonio concreto. */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, World: W, Game: G, UI } = TL;
  const esc = U.esc;
  const A = UI.actions;
  const MEDIA = ['Diario Deportivo', 'Radio Estadio', 'La Grada TV', 'El Balcón', 'Onda Fútbol', 'Mundo Gol', 'Pizarra FM', 'Al Larguero Digital'];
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
  function questions(c) {
    const pool = QS.map(q => ({ q, w: q.w(c) })).filter(x => x.w > 0);
    const out = [];
    while (pool.length && out.length < N_QUESTIONS) {
      const ws = pool.map(x => x.w * (0.75 + Math.random() * 0.5));
      let r = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      out.push(pool.splice(k, 1)[0].q);
    }
    const story = pool.find(x => x.q.id.startsWith('aff'))?.q || pool.find(x => PRIVATE_Q(x.q))?.q;
    if (story && !out.some(PRIVATE_Q)) out.splice(Math.min(1, out.length), 0, story);
    out.sort((a, b) => (RESULT.includes(b.id) ? 1 : 0) - (RESULT.includes(a.id) ? 1 : 0));
    // Tu personalidad tiene su propia historia (el mote, sus capítulos) y a veces te preguntan de sociedad
    const PE = TL.Persona;
    if (PE) {
      const pq = PE.pressQ(c.S, c);
      if (pq) out.splice(Math.min(1 + Number(out.some(PRIVATE_Q)), out.length), 0, pq);
      if (out.filter(PRIVATE_Q).length + Number(!!pq) < N_QUESTIONS - 1) {
        const sq = PE.socQ(c.S);
        if (sq) out.splice(Math.min(out.length, 2), 0, sq);
      }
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
  const crossG = S => (S.mgrG || 'M') !== (S.gender || 'M');
  const romancePlayer = (S, pid) => {
    const p = S.players[pid];
    return p && p.club === S.user && p.age >= 20 ? p : null;
  };
  const majo = S => S.mgrG === 'F' ? 'una tía maja' : 'un tío majo';
  const rn = c => c.S.players[c.S.romance.pid].short;
  const romAt = (S, stage, gap) => {
    const r = S.romance;
    return crossG(S) && r && !r.done && r.stage === stage && romancePlayer(S, r.pid) && ago(S, r) >= gap;
  };
  const stamp = (S, state, stage) => Object.assign(state, { stage, w: S.week, s: S.season });
  const romStep = (d, fx) => ({
    arcHint: d > 0 ? 'Acerca posturas en privado' : d < 0 ? 'Deteriora la relación' : 'Mantiene la distancia',
    arc: S => { const r = S.romance; r.aff = (r.aff || 0) + d; stamp(S, r, r.stage + 1); }, fx: fx || {}
  });
  function endRomance(S) {
    const r = S.romance;
    r.done = true; r.win = false; r.committed = false;
    if (r.linked && S.me?.partner?.pressPid === r.pid) {
      S.me.partner = null;
      delete S.me.chats.partner;
    }
  }
  const romStop = S => { endRomance(S); S.romance.declined = true; stamp(S, S.romance, S.romance.stage); };
  function romanceMaybe(c) {
    const S = c.S, pid = c.star ?? c.guest;
    const r = S.romance;
    if (r && (!romancePlayer(S, r.pid) || (r.linked && S.me?.partner?.pressPid !== r.pid))) endRomance(S);
    if (r && (!r.done || r.win || ago(S, r) < 12)) return;
    if (S.week < 2 || !crossG(S) || !romancePlayer(S, pid)) return;
    if (c.star == null && c.lateWin == null) return;
    if (Math.random() < 0.2) {
      S.romance = { pid, stage: 0, w: S.week, s: S.season, aff: 0 };
      delete S.affair;
    }
  }
  function linkPartner(S, p) {
    const m = TL.Movil && TL.Movil.me(S);
    if (!m) return;
    if (m.partner && m.partner.pressPid !== p.id) {
      TL.Game.mail(S, 'La conversación que faltaba', `Cerraste tu relación con ${m.partner.name} antes de empezar con ${p.short}.`, 'med');
    }
    m.partner = { name: p.short, love: 75, pressPid: p.id };
    m.chats.partner = [];
    S.romance.linked = true;
  }
  function romFinish(S) {
    const r = S.romance, p = S.players[r.pid], club = S.clubs[S.user];
    r.done = true; r.win = (r.aff || 0) >= 2; r.committed = r.win;
    if (r.win) TL.Persona?.signal(S, 'flechazo');
    if (!r.win) { if (TL.News) TL.News.add(S, 'redes', `${p.short} manda a ${S.manager} a la friendzone`, `«Es como ${majo(S)} que me explica el fuera de juego», declara. Las redes, en shock.`, club.id, null, 'neg'); return; }
    linkPartner(S, p);
    p.mor = 100;
    let extra = '';
    if (TL.Events && TL.Events.fantasy(S)) {
      const catalog = TL.Events.DB().souls;
      const souls = Object.keys(catalog).filter(key => !catalog[key].hidden);
      const k = souls[Math.floor(Math.random() * souls.length)];
      const g = TL.Events.giveSoul(S, k);
      if (g && TL.Events.canEquip && TL.Events.canEquip(S, 'soul', g.u, p.id) !== false) { try { TL.Events.equip(S, 'soul', g.u, p.id); } catch (e) { /* va al inventario */ } }
      extra = ` Desbloqueas el «Disparo del Flechazo» para ${p.short}.`;
    } else {
      p.st[1] = Math.min(99, p.st[1] + 4); p.st[4] = Math.min(99, (p.st[4] || 60) + 3);
      extra = ` ${p.short} juega con una motivación que no se había visto nunca.`;
    }
    if (r.private) {
      TL.Game.mail(S, 'Un acuerdo entre vosotros', `${p.short} y tú preferís mantener la relación en privado.${extra}`, 'good');
      return;
    }
    if (TL.News) TL.News.add(S, 'positivo', `Flechazo en el banquillo`, `${p.short} dedica su gol con un corazón hacia ${S.manager}. Medio país ya les ha puesto nombre de pareja.${extra}`, club.id, null, 'pos');
  }
  const ROM = [
    { id: 'rom0', w: c => romAt(c.S, 0, 0) ? 9 : 0,
      q: c => `Después del partido, ${rn(c)} dijo que le gustaría invitarle a un café fuera del club. ¿Qué le ha contestado?`,
      o: () => [
        { t: 'Que sí. Y que me lo vuelva a preguntar cuando no haya cámaras.', cat: 'pro', g: 2, ...romStep(1), sig: { ligon: 2 } },
        { t: 'Primero quiero hablar con calma de lo que queremos los dos, en privado.', cat: 'hum', g: 2, ...romStep(0) },
        { t: 'Agradezco la invitación. Prefiero que nuestra relación siga siendo profesional.', cat: 'pro', g: 2, arcHint: 'Cierras la ruta romántica', arc: romStop,
          head: 'El banquillo fija un límite profesional', fx: { team: 1, board: 0.5 } }
      ] },
    { id: 'rom1', w: c => (romAt(c.S, 1, 3) ? 9 : 0), q: c => `Después del lío con aquel titular, ¿ha hablado con ${rn(c)}?`, o: () => [
      Object.assign({ t: 'Le pedí perdón en persona. Se rio y me dijo que soy muy raro. Lo acepto.', g: 2 }, romStep(1, { team: 0.5 })),
      { t: 'Lo hablamos. Me pidió dejarlo ahí y voy a respetarlo.', cat: 'pro', g: 2, arcHint: 'Cierras la ruta romántica', arc: romStop,
        head: 'El banquillo respeta el límite de la otra persona', fx: { team: 0.5 } },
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
      { t: 'Hemos decidido estar juntos. Lo cuento porque lo hemos hablado y los dos queremos.', cat: 'pro', g: 2, arcHint: c.S.me?.partner ? 'Cierras tu relación anterior y haces oficial la nueva' : 'Hacéis oficial la relación', arc: romFinish, fx: { fans: 0.005 },
        head: 'La pareja confirma su relación' },
      { t: 'Hemos hablado y estamos bien. Lo que pase entre nosotros se queda en privado.', cat: 'pro', g: 2, arcHint: c.S.me?.partner ? 'Cierras tu relación anterior e iniciáis la nueva en privado' : 'Iniciáis la relación en privado',
        arc: S => { S.romance.private = true; romFinish(S); }, head: 'La sala se queda sin detalles de la relación' },
      { t: 'Hemos decidido dejarlo antes de que esto interfiera con el trabajo.', cat: 'hum', g: 2, arcHint: 'Cierras la ruta sin reproches', arc: romStop,
        head: 'El banquillo da por cerrada la historia' }] : [
      { t: 'Con deportividad. El fuera de juego se lo seguiré explicando, que no lo pilla.', g: 2, arc: romFinish },
      { t: 'Friendzone confirmada. Lo superaré con una caña.', g: 1, arc: romFinish, fx: { fans: 0.003 } },
      { t: c.S.mgrG === 'F' ? 'Yo tampoco estaba interesada. Que conste.' : 'Yo tampoco estaba interesado. Que conste.', g: 0, arc: romFinish, fx: { team: -0.5 } }]) }
  ];
  QS.push(...ROM);
  RESULT.push('rom0', 'rom1', 'rom2', 'rom3', 'rom4');

  // ------------------------------------------------------------ Giros de guion: el lío a escondidas
  // Muy de vez en cuando, con un flechazo en marcha, otra persona del vestuario también se fija en ti. Nunca hay
  // botón de «aceptar»: es la prensa la que tira del hilo con rumores, y según cómo respondas se destapa o se apaga.
  // Si se destapa: triángulo en el vestuario, moral por los suelos y alguien pide salir. Vale para entrenador con
  // jugadora y para entrenadora con jugador (los textos no dan por hecho el género).
  function affairMaybe(S) {
    const r = S.romance;
    if (!crossG(S) || S.affair || !r?.win || !romancePlayer(S, r.pid) || Math.random() > 0.18) return;
    const sq = W.squad(S, S.user).filter(p => p.id !== r.pid && p.age >= 20);
    if (!sq.length) return;
    S.affair = { pid: pick(sq).id, stage: 0, risk: 0, w: S.week, s: S.season };
  }
  const affAt = (S, stage, gap) => { const a = S.affair; return crossG(S) && a && !a.done && a.stage === stage && romancePlayer(S, a.pid) && S.romance && romancePlayer(S, S.romance.pid) && ago(S, a) >= gap; };
  const an = c => c.S.players[c.S.affair.pid].short;
  const affairRisk = (S, dr) => U.clamp(S.affair.risk + dr - lv(S, 'pre1') * 0.08 - lv(S, 'dis3') * 0.05, 0.05, 0.95);
  const affStep = (dr, fx) => ({
    arcHint: dr < 0 ? 'Baja el riesgo de filtración' : 'Sube el riesgo de filtración',
    arc: S => { const a = S.affair; a.risk = U.clamp(a.risk + dr, 0, 1); stamp(S, a, a.stage + 1); }, fx: fx || {}
  });
  function affairBreak(S) {
    const a = S.affair, r = S.romance, q = romancePlayer(S, r.pid);
    a.done = true; a.confessed = true; endRomance(S);
    if (q) {
      TL.News.fx.mor(q, -12);
      TL.Locker?.bossAdd(S, q.id, -10);
    }
    TL.Persona?.signal(S, { ligon: -2, curante: 2 });
    TL.Game.mail(S, 'Una conversación pendiente', 'Le contaste a tu pareja lo ocurrido antes de que saliera en prensa. La relación termina y el vestuario se entera por vuestra parte.', 'med');
    return 'La relación termina antes de que se publique la exclusiva.';
  }
  function affEnd(S, dr) {
    const a = S.affair, r = S.romance, club = S.clubs[S.user];
    const p = S.players[a.pid], q = r && S.players[r.pid];
    a.done = true;
    if (Math.random() < affairRisk(S, dr)) {
      a.exposed = true;
      if (TL.Persona) TL.Persona.signal(S, 'lio');
      const N = TL.News.fx;
      N.board(S, -3); N.fans(S, -0.006); N.teamMor(S, -2);
      if (p) { N.mor(p, -15); p.listed = true; }
      if (q) N.mor(q, -18);
      if (r) endRomance(S);
      TL.News.add(S, 'polemica', `Triángulo en el vestuario del ${club.name}`, `Salen a la luz las fotos de ${S.manager} con ${p ? p.short : 'alguien de la plantilla'}. ${q ? q.short : 'El vestuario'} no se lo toma nada bien y ${p ? p.short : 'una de las partes'} pide salir del club.`, club.id, a.pid, 'neg');
      return 'Mañana estará en todas partes.';
    }
    TL.News.add(S, 'redes', 'El rumor se apaga', `Nadie consigue una sola foto. Lo del técnico del ${club.name} se queda en cotilleo de tertulia.`, club.id, null, 'pos');
    return 'El rumor se desinfla. Nadie se lo compra.';
  }
  const AFF = [
    { id: 'aff0', w: c => affAt(c.S, 0, 0) ? 9 : 0,
      q: c => `${an(c)} le ha invitado a salir a solas. La prensa pregunta si su relación con ${rn(c)} sigue adelante.`,
      o: () => [
        { t: 'Sigue adelante. Rechacé la invitación y lo hablé con mi pareja.', cat: 'pro', g: 2, arcHint: 'Cierras el rumor; mantienes tu relación',
          head: 'La prensa se queda sin historia', arc: S => { S.affair.done = true; S.affair.declined = true; }, fx: { team: 1 } },
        { t: 'Mi vida privada queda fuera de esta sala.', cat: 'eva', g: 1, arcHint: 'Aceptas la cita en secreto; riesgo inicial 30 %',
          arc: S => {
            S.affair.risk = 0.3; S.affair.accepted = true; stamp(S, S.affair, 1);
            if (S.me?.partner?.pressPid === S.romance.pid) S.me.partner.love = Math.max(0, S.me.partner.love - 8);
            TL.Persona?.signal(S, 'lio');
          } },
        { t: 'La relación ha terminado. Si quedo con alguien, será cuando lo hayamos hablado en privado.', cat: 'hum', g: 2, arcHint: 'Terminas la relación antes de empezar otra',
          head: 'La relación termina sin una exclusiva de infidelidad', arc: S => {
            S.affair.done = true; endRomance(S);
            TL.Game.mail(S, 'Hablasteis antes de la rueda', 'La relación termina antes de que ninguno de los dos empiece otra.', 'med');
          } }
      ] },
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
    { id: 'aff3', w: c => (affAt(c.S, 3, 3) ? 9 : 0), q: c => `Un paparazzi asegura tener fotos suyas con ${an(c)}. ¿Algo que decir antes de que salgan?`,
      o: c => [
        { t: 'He hablado con mi pareja antes de salir aquí. Le he contado la verdad.', cat: 'hum', g: 2, arc: affairBreak,
          arcHint: 'Ruptura segura; evitas la filtración', head: 'El banquillo se adelanta a la exclusiva', fx: { board: -1 } },
        ...[
          ['Son imágenes de una salida. Pido que se respete la privacidad de todos.', 'pro', 2, -0.1],
          ['Sin comentarios.', 'eva', 1, 0],
          ['Hablaré con mis abogados esta misma noche.', 'pol', 0, 0.15]
        ].map(([t, cat, g, dr]) => ({ t, cat, g, affFinal: true, arc: S => affEnd(S, dr),
          arcHint: `Riesgo de filtración ${Math.round(affairRisk(c.S, dr) * 100)} %`, fx: cat === 'pol' ? { board: -0.5 } : {} }))
      ] }
  ];
  QS.push(...AFF);
  RESULT.push('aff0', 'aff1', 'aff2', 'aff3');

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
    if (fx.rival && fx.rivalClub) { log.rival = true; S.prensaRival = { club: fx.rivalClub.id, season: S.season }; }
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
  /** La sueltas en esta pregunta: lo que pasa depende de cómo ha ido el partido. */
  function useMule(S, c) {
    const mu = S.mule, f = muleOf(S), f0 = mu.fame || 0;
    mu.uses = (mu.uses || 0) + 1;
    let g, react;
    if (c.diff > 0) { mu.fame += 1.5; g = 2; react = 'La sala se ríe. Alguien ya lo está subiendo a TikTok.'; }
    else if (c.diff === 0) { mu.fame += 1; g = 1; react = 'Sonrisas en la sala.'; }
    else if (c.diff <= -3) { mu.fame += 0.5; mu.meme = (mu.meme || 0) + 1; g = 0; react = 'Silencio incómodo. Cringe máximo: eso acaba en meme.'; }
    else { mu.fame += 0.5; g = 1; react = 'Alguna risa nerviosa.'; }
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
  function showTwist(a) {
    const S = R.c.S, head = twist(S, a, R.c);
    R.twisted = head;
    const panel = document.querySelector('#prensa .pr-panel');
    panel.querySelector('.pr-q').innerHTML = `<small>${esc(pick(SLY))} · ${esc(pick(TABLOIDS))} <span class="pr-n">repregunta</span></small>`
      + `<span class="pr-head">${esc(head)}</span> <span class="pr-qt"></span>`;
    const calm = lv(S, 'pre1') >= 1 || lv(S, 'dis3') >= 1;
    const opts = [
      { t: 'Lo tienen grabado. Pongan la frase entera y que la gente juzgue.', cat: 'tec', g: calm ? 2 : 1, kill: calm ? 0.8 : 0.45, fx: { board: 0.3 } },
      { t: 'Ustedes no hacen periodismo, hacen ficción. Y mala.', cat: 'pol', g: 1, kill: 0.25, fx: { fans: 0.004, board: -0.8 } },
      { t: 'Si quieren, también les firmo la portada.', cat: 'hu', g: 0, kill: 0.1, fx: { fans: 0.002 } }
    ];
    // Con Portavoz, la carta Humilde se convierte en llamar a su director (y el titular muere seguro)
    if (lv(S, 'pre2') >= 1) opts.push({ t: 'Mi jefe de prensa hablará con su director esta misma noche.', cat: 'hum', g: 2, kill: 1, fx: { board: 0.5 }, need: ['pre2', 1] });
    // El titular se contesta con tu mano, como el resto: la frase sale del estilo de la carta que juegues
    R.lines = opts; R.inFollow = true; R.q = null;
    R.issue = { id: 'twist', index: 'twist:' + R.k, label: 'Titular retorcido', attack: head, priority: 3, public: 'dir' };
    R.rep = { n: pick(SLY), m: pick(TABLOIDS), t: 'sensa', g: 0 };
    R.cur = playable(S);
    meter();
    renderHand();
    const stage = document.querySelector('#prensa .pr-stage');
    if (stage) { stage.classList.remove('murmur'); void stage.offsetWidth; stage.classList.add('murmur'); }
    burst(9); react(RX.scoop, 4);
    if (TL.SFX && TL.SFX.typewriter) TL.SFX.typewriter();   // el titular ya se está escribiendo
    R.temp += 8; meter();
    typeIn(panel.querySelector('.pr-qt'), 'Así titularemos mañana. ¿Algo que añadir?', repVoice(R.rep), () => { if (R.cur) startClock(); });
  }
  function settleTwist(S, a) {
    const club = S.clubs[S.user];
    const kill = Math.min(1, (a.kill || 0) + (lv(S, 'se_encanto') ? 0.35 : 0));   // Tu sello: Encanto
    if (Math.random() < kill) { R.log.twistOk = R.twisted; return lv(S, 'se_encanto') && Math.random() < 0.5 ? 'Les guiñas un ojo y el titular se desinfla. Hasta el periodista se sonroja.' : 'El titular se desinfla. Nadie se lo compra.'; }
    if (TL.News) TL.News.add(S, 'polemica', R.twisted, `${pick(TABLOIDS)} saca de contexto unas palabras del técnico de ${club.name}. Las redes, divididas.`, club.id, null, 'neg');
    TL.News.fx.board(S, -0.8); TL.News.fx.fans(S, -0.002);
    R.log.twistBad = R.twisted;
    const hot = R.twistHot && /físico|Espectacular/.test(R.twisted);
    if (crossG(S) && !S.romance && R.twistPid != null && romancePlayer(S, R.twistPid) && (hot ? Math.random() < 0.3 : Math.random() < 0.04))
      { S.romance = { pid: R.twistPid, stage: 0, w: S.week, s: S.season, aff: 0 }; if (TL.Persona) TL.Persona.signal(S, 'flechazo'); }
    return 'Mañana estará en todas partes.';
  }

  // La agenda anticipa la pregunta, el posible titular y a quién le afecta.
  const PRESS_TOPICS = {
    win: ['Victoria', 'La prensa pone todo el mérito en el resultado', 'afi', 1],
    draw: ['Empate', 'El equipo se conforma con un punto', 'afi', 2],
    loss: ['Derrota', 'El planteamiento del banquillo, bajo sospecha', 'dir', 2],
    thrash: ['Goleada en contra', 'La directiva mira al banquillo tras la goleada', 'dir', 3],
    lateLost: ['Gol encajado al final', 'El equipo se desconecta en el tramo final', 'afi', 2],
    penMiss: ['Penalti fallado', '{p}, bajo el foco por el penalti', 'vest', 3],
    og: ['Gol en propia puerta', '{p}, bajo el foco por el gol en propia puerta', 'vest', 3],
    red: ['Expulsión', 'Se cuestiona la disciplina de {p}', 'vest', 3],
    bigMiss: ['Ocasiones falladas', 'El ataque carga con el peso del resultado', 'vest', 2],
    subGoal: ['Gol desde el banquillo', 'El banquillo acapara el mérito del cambio', 'vest', 1],
    noSubs: ['Cambios', 'El banquillo se quedó sin respuestas', 'dir', 2],
    tactic: ['Pizarra', 'Se discute el cambio de sistema', 'dir', 2],
    comeback: ['Remontada', 'Se cuestiona el arranque pese a la remontada', 'afi', 1],
    lateWin: ['Gol decisivo', 'La victoria se atribuye al gol del final', 'afi', 1],
    hat: ['Figura del partido', '{p} se lleva todos los focos', 'vest', 1],
    star: ['Figura del partido', '{p} se lleva todos los focos', 'vest', 1],
    kid: ['Cantera', 'El club ya pone el foco en {p}', 'vest', 1],
    clean: ['Portería a cero', 'La portería a cero marca el debate', 'afi', 1],
    protest: ['Arbitraje', 'Las protestas eclipsan al partido', 'dir', 2],
    coachRed: ['Expulsión en el banquillo', 'El banquillo pierde los papeles', 'dir', 3],
    refNoProtest: ['Arbitraje', 'La polémica arbitral queda sin respuesta', 'afi', 2],
    bolt: ['Incidente grave', 'El estadio, pendiente del parte médico', 'vest', 3],
    inj: ['Parte médico', 'Inquietud por el estado de {p}', 'vest', 3],
    crowd: ['Grada', 'Lo ocurrido en la grada marca la agenda', 'afi', 2],
    signing: ['Fichaje', 'Todas las miradas sobre {p}', 'vest', 2],
    sale: ['Salida', 'La venta de {p} abre el debate', 'dir', 2],
    staff: ['Cuerpo técnico', 'El nuevo cuerpo técnico, a examen', 'dir', 2],
    sponsor: ['Patrocinio', 'El acuerdo comercial abre el debate', 'dir', 1],
    sponsorR: ['Patrocinio polémico', 'La imagen del club, en entredicho por el acuerdo', 'dir', 3],
    campaign: ['Campaña', 'La campaña del club divide opiniones', 'afi', 2],
    next: ['Próximo partido', 'La presión sube antes de la próxima jornada', 'afi', 2],
    board: ['Directiva', 'La directiva exige respuestas', 'dir', 3],
    season: ['Balance', 'El proyecto, a examen', 'dir', 2],
    fans: ['Afición', 'La grada espera una respuesta', 'afi', 2],
    soc: ['Debate público', 'Se espera un posicionamiento del banquillo', 'afi', 2]
  };
  const BLAME_TOPICS = new Set(['loss', 'thrash', 'lateLost', 'penMiss', 'og', 'red', 'bigMiss']);
  const RESULT_TOPICS = new Set(['win', 'draw', 'loss', 'thrash', 'lateLost', 'comeback', 'lateWin', 'bigMiss']);
  const PRIVATE_Q = q => !!(q && /^(rom|aff)\d+$/.test(q.id));
  const SERIOUS_Q = q => !!(q && (q.id === 'inj' || q.id === 'bolt'));
  const playerFor = (q, c) => q && c.S.players[pidOf(q.id, c)];
  function issueFor(q, c) {
    const id = q.id;
    const d = PRESS_TOPICS[id] || (PRIVATE_Q(q) ? (id.startsWith('rom')
      ? ['Vida privada', 'Las cámaras apuntan a la vida privada del banquillo', 'vest', 2]
      : ['Rumores de infidelidad', 'La prensa investiga una relación secreta', 'vest', 3])
      : q.persona ? ['Tu imagen pública', 'El técnico, a examen por sus propias palabras', 'dir', 2]
      : ['La previa', c.pre ? `La presión del ${c.pre.label.toLowerCase()} llega a la sala` : 'El debate del club sigue abierto', 'afi', 2]);
    return { id, label: d[0], attack: d[1].replace('{p}', playerFor(q, c)?.short || 'La plantilla'), public: d[2], priority: d[3] };
  }
  function evidenceFor(q, c) {
    const s = c.m && c.m.stats;
    if (q && RESULT_TOPICS.has(q.id) && s && Array.isArray(s.shots) && s.shots.every(Number.isFinite)) {
      return `El partido acabó ${c.gf}–${c.ga}, con ${s.shots[c.me]} remates nuestros y ${s.shots[1 - c.me]} del rival. Revisaremos cómo llegamos a esas cifras.`;
    }
    if (q?.id === 'tactic' && c.tactic) return 'El cambio de sistema está en el vídeo del partido. Revisaremos qué cambió en el campo antes de sacar conclusiones.';
    if (q?.id === 'noSubs' && c.noSubs) return 'El acta refleja que no hice cambios. La decisión fue mía y revisaré cómo afectó al tramo final.';
    return null;
  }
  function witnessFor(p, q, c) {
    if (!p || !q || PRIVATE_Q(q) || SERIOUS_Q(q)) return null;
    const subject = playerFor(q, c), played = c.m?.pl[p.id]?.team === c.me && c.m.pl[p.id].off > c.m.pl[p.id].on;
    const captain = p.id === R.captain?.id;
    const direct = {
      penMiss: 'La decisión de tirar fue mía. Elegí el lado y fallé. Lo seguiré entrenando.',
      og: 'Ese balón lo desvié yo intentando cortarlo. Yo sé lo que vi en esa jugada.',
      red: 'La acción de la expulsión fue mía. Dejé al equipo con una menos.',
      subGoal: 'Antes de entrar me pidieron llegar al área. Ahí encontré el gol.',
      lateWin: 'En el último gol me quedé cerca del área porque todavía quedaba una ocasión.',
      hat: 'En mis goles hubo gente arrastrando marcas. El mérito también es suyo.',
      star: 'De lo que se habla en las repeticiones, la mitad empezó con un pase de alguien más.',
      kid: 'Hoy me tocó dar el paso desde la cantera. En el campo me ayudaron a encontrar mi sitio.',
      signing: 'Mi adaptación al club la estoy viviendo yo. Prefiero contar cómo me está yendo antes de que hablen por mí.'
    };
    if (subject?.id === p.id && direct[q.id]) return {
      t: q.id === 'red' && c.S.gender !== 'F' ? direct.red.replace('una menos', 'uno menos') : direct[q.id],
      head: `${p.short} explica su jugada en primera persona`, fx: { team: 1, pl: [p.id, 2] }
    };
    if (q.id === 'clean' && played && p.pos === 'GK') return {
      t: 'Desde mi portería veía cómo se cerraba el área. La portería a cero empezó con las ayudas, mucho antes de la parada.',
      head: `${p.short} explica la portería a cero`, fx: { team: 2, fans: 0.002 }
    };
    if (q.id === 'lateLost' && played && p.pos === 'GK' && c.m.pl[p.id].off >= 85) return {
      t: 'En el gol del final vi llegar el balón a mi espalda. Esa jugada la tenemos que revisar con calma.',
      head: `${p.short} explica el gol encajado al final`, fx: { team: 2, board: 0.8 }
    };
    if (RESULT_TOPICS.has(q.id) && played && captain) return {
      t: c.diff < 0 ? 'He estado en el campo y he hablado en el vestuario. La derrota es responsabilidad del equipo entero.' : 'Desde el campo vi lo que costó sostener el partido. El mérito es de todo el equipo.',
      head: 'El vestuario da su versión del partido', fx: { team: 2, board: 0.6 }
    };
    return null;
  }
  function prepareAgenda(c, qs) {
    return qs.map((q, index) => ({ ...issueFor(q, c), index }));
  }

  function planAnswer(a) {
    const q = R.q, S = R.c.S, cat = a.cat, issue = R.issue;
    const fx = { ...(a.fx || {}) };
    const plan = { ...a, fx, cost: 0, priority: issue.priority, head: issue.attack, closed: false, score: a.g == null ? 0 : a.g - 1 };
    if (a.silence) return { ...plan, score: -2 };
    if (cat !== 'eva' && !a.arc && !a.sf && !Object.keys(fx).length) Object.assign(fx, styleFx(cat));
    if (cat === 'dur' && lv(S, 'se_puno')) {
      if (fx.team < 0) fx.team /= 2;
      if (fx.pl && fx.pl[1] < 0) fx.pl = [fx.pl[0], fx.pl[1] / 2];
    }
    if (q?.id === 'soc' && lv(S, 'se_causa') && fx.fans > 0) fx.fans *= 2;
    if (a.move === 'witness' || a.move === 'blame' || a.move === 'evidence' || a.move === 'take') {
      return { ...plan, head: a.head, cost: a.cost || 0, closed: true, score: a.g - 1 };
    }
    if (a.kill != null) {
      const chance = Math.min(1, a.kill + (lv(S, 'se_encanto') ? 0.35 : 0));
      return { ...plan, head: 'La sala pide escuchar las palabras completas', closed: chance > 0, chance, cost: a.cat === 'tec' ? 1 : 0 };
    }
    if (a.sf || a.nuke) {
      return { ...plan, head: a.head || 'Las declaraciones del banquillo incendian la sala', priority: issue.priority + 1,
        score: a.move === 'bar' ? 0 : -1 };
    }
    if (cat === 'eva' && !a.arc) return { ...plan, score: lv(S, 'se_goma') ? 0 : -1, cost: -1 };
    if (cat === 'tec' && !a.arc && !SERIOUS_Q(q)) plan.cost = lv(S, 'pre4') >= 3 ? 1 : 2;
    else if (['amb', 'dur'].includes(cat) && !a.arc) plan.cost = cat === 'amb' && lv(S, 'se_show') ? 0 : 1;
    if (['pro', 'hum'].includes(cat) && a.g >= 1 && !a.arc) plan.score = Math.max(0, plan.score);
    if (a.g >= 2 && cat !== 'eva') plan.closed = true;
    if (plan.closed) plan.head = '«' + a.t + '»';
    if (a.arc) {
      plan.head = a.head || issue.attack;
      if (plan.head !== issue.attack) plan.closed = true;
    }
    return plan;
  }

  // ------------------------------------------------------------ Escena y minijuego
  // Escena, audio y animaciones de la rueda de prensa.
  // contestar y la sala se calienta. Antes de empezar eliges quién te acompaña: según su forma de ser, te salva una
  // pregunta… o te la lía. Al día siguiente, la portada.
  // Cada estilo sube mucho (2), algo (1) o baja (−1, −2) a cada público. En la carta solo se ve lo que hace al objetivo.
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
  const AUD = { vest: 'el vestuario', dir: 'la directiva', afi: 'la afición', sala: 'la prensa' };
  const GOAL = 5;   // lo que necesita el público objetivo para dar la rueda de prensa por buena (unas tres jugadas buenas)
  const AUD_T = { vest: 'Vestuario', dir: 'Directiva', afi: 'Afición', sala: 'Prensa' };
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
  // Acompañantes: su forma de ser decide si te salvan o te la lían
  const PERS = {
    lider: { n: 'Líder', d: 'Comodín: contesta por ti una pregunta y calma la sala.' },
    profesional: { n: 'Profesional', d: 'Comodín: se queda una pregunta y responde sin sorpresas.' },
    bromista: { n: 'Bromista', d: 'Comodín: un chiste que destensa la sala (a la prensa seria no le hace gracia).' },
    bocazas: { n: 'Bocazas', d: 'Puede soltar lo que no debe en cualquier momento. Comodín: una frase que levanta a la grada.' },
    timido: { n: 'Tímido', d: 'No ayuda. Si le preguntan a él, se bloquea.' }
  };
  const persInfo = (S, kind) => kind === 'timido' && S.gender === 'F' ? { n: 'Tímida' } : PERS[kind];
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
  const FEM_REP = /^(Marta|Nerea|Lucía|Irene|Sonia|Vero|Ana|Laura|Carmen|Elena|Paula|Sara|Clara|Rosa|Eva|Julia|María|Raquel|Alba|Lola|Pepa|Mari)\b/;
  const seedOf = s => { let h = 7; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
  const repVoice = rep => ({ seed: seedOf(rep && rep.n), fem: FEM_REP.test((rep && rep.n) || '') });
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
    const q = document.querySelector('#prensa .pr-as');
    if (!q) { fn(); return; }
    R.goNext = fn;
    q.insertAdjacentHTML('beforeend', `<button class="btn primary block pr-go" data-act="pr-go">${esc(label || 'Siguiente')} ▸</button>`);
    const b = q.querySelector('.pr-go');
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function el(id) { return document.getElementById(id); }
  const timerOn = () => { try { return localStorage.getItem('touchline.prTimer') !== '0'; } catch (e) { return true; } };

  function open(S, m, me, onDone) {
    const c = context(S, m, me);
    romanceMaybe(c);
    affairMaybe(S);
    stage(S, c, questions(c), onDone, null);
  }
  /** Monta la sala: la de después del partido o la previa (pre = el porqué del partido grande). */
  function stage(S, c, qs, onDone, pre) {
    R.c = c; R.qs = qs; R.k = 0; R.log = {}; R.onDone = onDone || null; R.pre = pre ? { big: pre, own: 0, riv: 0 } : null;
    R.muleUsed = false; R.twisted = null; R.inTwist = false; R.fu = 0; R.follow = null;
    // La sala empieza más caliente si has perdido (y algo si has empatado)
    R.temp = pre || c.diff == null ? 30 : c.diff > 0 ? 25 : c.diff === 0 ? 40 : 55; R.aud = { vest: 0, dir: 0, afi: 0, sala: 0 };
    R.bigForce = null; R.nuked = null; R.nickUsed = false; R.ban = false; R.best = 0; R.streak = 0; R.goodN = 0; R.badN = 0; R.walk = false; R.joker = 1; R.jokerUsed = false; R.comp = null; R.sfUsed = false; R.sfCards = null;
    // Lo que más necesitas esta semana: lo que peor está
    const conf = S.board.conf, fan = TL.Hud ? TL.Hud.fansOpinion(S) : 50, mood = TL.Hud ? TL.Hud.squadMood(S) : 60;
    const weakest = conf <= fan && conf <= mood ? 'dir' : fan <= mood ? 'afi' : 'vest';
    const urgent = qs.map(q => issueFor(q, c)).find(x => x.priority === 3);
    R.prio = conf < 35 ? 'dir' : urgent ? urgent.public : weakest;
    for (const k in c.feed || {}) c.feed[k].asked = true;
    // Compostura compartida y agenda completa antes de salir a la sala.
    R.maxEnergy = 3 + (lv(S, 'pre1') >= 2 ? 1 : 0) + (lv(S, 'pre4') >= 2 ? 1 : 0);
    R.energy = R.maxEnergy;
    R.temp = Math.max(0, R.temp - 4 * Number(lv(S, 'pre4') >= 1));
    R.agenda = prepareAgenda(c, qs);
    R.headlines = {}; R.headSerial = 0; R.issue = null; R.lastHeadline = null;
    R.reps = R.qs.map(() => reporter()); R.lines = []; R.inFollow = false;
    if (!R.qs.length) { if (onDone) onDone(); return; }
    const club = S.clubs[S.user], [c1, c2] = U.colorsOf(club);
    R.cols = [c1, c2];
    const root = document.createElement('div');
    root.id = 'prensa'; root.className = 'prensa' + (pre ? ' previa' : '');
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
  function pickCompanion() {
    const c = R.c, S = c.S, sq = W.squad(S, S.user).filter(p => !(p.inj > 0));
    const notes = (c.m && c.m.lastRatings) || {};
    const cand = [];
    R.captain = sq.slice().sort((a, b) => Number(!!TL.Locker?.hasTrait(S, b.id, 'leader')) - Number(!!TL.Locker?.hasTrait(S, a.id, 'leader')) || b.age - a.age || b.ovr - a.ovr)[0];
    const add = (p, why) => { if (p && !cand.some(x => x.p.id === p.id)) cand.push({ p, why }); };
    for (const q of R.qs) {
      const p = playerFor(q, c);
      if (p && sq.includes(p) && witnessFor(p, q, c)) add(p, 'Testimonio directo');
      if (q.id === 'clean' || q.id === 'lateLost') add(sq.find(p => p.pos === 'GK' && witnessFor(p, q, c)), 'Vio la jugada desde la portería');
    }
    add(R.captain, S.gender === 'F' ? 'Capitana' : 'Capitán');
    if (c.guest != null && !R.pre) add(sq.find(p => p.id === c.guest), 'Figura del partido');
    add(sq.slice().sort((a, b) => b.ovr - a.ovr)[0], 'Estrella');
    add(sq.filter(p => notes[p.id] != null).sort((a, b) => notes[a.id] - notes[b.id])[0], 'Ha tenido un mal día');
    add(pick(sq), 'Le apetecía venir');
    const H = S.pressComp || (S.pressComp = {}), now = S.season * 60 + S.week;
    const tired = p => { const h = H[p.id]; return h ? Math.max(0, h.n - Math.floor((now - h.last) / 2)) : 0; };
    R.cand = cand.slice(0, 4).map(x => ({ ...x, pers: persOf(S, x.p), times: tired(x.p) }));
    const lim = 3 + lv(S, 'pre3');
    const panel = document.querySelector('#prensa .pr-panel');
    panel.querySelector('.pr-meter').innerHTML = '';
    panel.querySelector('.pr-q').innerHTML = `<small>${R.pre ? esc('Previa · ' + R.pre.big.label) : 'Antes de salir'}</small>¿Quién te acompaña en la sala?
      <span class="pr-prio">Hoy te conviene cuidar a <b>${esc(AUD[R.prio])}</b>.</span>
      <span class="pr-rules"><b>Agenda</b><span>${R.agenda.map(x => esc(x.label)).join(' · ')}</span><span>Entras con ${R.energy} de compostura. Reserva el comodín para una pregunta que pueda contestar quien venga contigo.</span></span>`;
    panel.querySelector('.pr-as').innerHTML = R.cand.map((x, k) => {
      const no = x.times >= lim;
      const topics = R.qs.filter(q => witnessFor(x.p, q, c)).map(q => issueFor(q, c).label);
      const uses = topics.length ? `Puede responder sobre ${topics.join(' y ')}` : 'Sin testimonio para la agenda de hoy';
      return `<button class="btn block pr-a pr-comp ${no ? 'tired' : ''}" data-act="pr-comp" data-k="${k}" ${no ? 'disabled' : ''}>
        <span><b>${esc(x.p.short)}</b> · ${esc(x.why)}</span><small>${esc(no ? 'Ha agotado sus apariciones recientes.' : uses + (x.times ? ' · Repite rueda de prensa' : ''))}</small></button>`;
    }).join('')
      + '<button class="btn block ghost pr-a" data-act="pr-comp" data-k="-1">Voy solo</button>';
  }
  A['pr-comp'] = b => {
    const k = +b.dataset.k, S = R.c.S;
    R.comp = k >= 0 ? R.cand[k] : null;
    if (TL.Persona && !R.comp) TL.Persona.signal(S, 'solo');
    if (R.comp) {
      const st = document.querySelector('#prensa .pr-stage');
      const kc = kitCss(S.clubs[S.user]);
      st.insertAdjacentHTML('beforeend', `<div class="pr-dot pr-r" title="${esc(R.comp.p.name)}"><i style="background:${kc.bg};box-shadow:0 0 0 3px ${kc.ring}, 0 4px 10px rgb(0 0 0 / .45)"></i><b>${esc(R.comp.p.short)}</b></div>`);
      const tb = st.querySelector('.pr-table'); if (tb) st.appendChild(tb); const lt = st.querySelector('.pr-light'); if (lt) st.appendChild(lt);
      const cw = st.querySelector('.pr-crowd'); if (cw) st.appendChild(cw); const sy = st.querySelector('.pr-say'); if (sy) st.appendChild(sy);
      R.c.guest = R.comp.p.id;
      const H = S.pressComp || (S.pressComp = {}), h = H[R.comp.p.id] || { n: 0, last: 0 };
      H[R.comp.p.id] = { n: (R.comp.times || 0) + 1, last: S.season * 60 + S.week };
        if (lv(S, 'se_familia')) R.joker = 2;   // Tu sello: Familia
    } else R.joker = 0;
    ask();
  };

  // ---- Marcadores: solo lo justo. El objetivo de la semana, la temperatura de la sala y si vas en racha.
  function meter() {
    const el0 = document.querySelector('#prensa .pr-meter');
    if (!el0) return;
    musicMood();
    const tp = Math.min(100, Math.round(R.temp));
    el0.innerHTML = `<div class="pr-bars">
      <label><span>Compostura <b>${R.energy}/${R.maxEnergy}</b></span><span class="pr-bar gl"><i style="width:${Math.round(R.energy * 100 / R.maxEnergy)}%"></i></span></label>
      <label><span>${esc(AUD_T[R.prio])} <b>${R.aud[R.prio] > 0 ? '+' : ''}${Math.round(R.aud[R.prio] * 10) / 10}</b></span></label>
      <label><span>🌡️ Sala</span><span class="pr-bar tp ${tp >= 70 ? 'hot' : ''}"><i style="width:${tp}%"></i></span></label>
      ${R.streak >= 2 ? '<span class="pr-streak" title="En racha: lo bueno cuenta más">🔥</span>' : ''}
      <button class="pr-tmr ${timerOn() ? 'on' : ''}" data-act="pr-tmr" title="Tiempo para responder" aria-label="Tiempo para responder">⏱</button></div>`;
    const st = document.querySelector('#prensa .pr-stage');
    if (st) st.classList.toggle('tense', tp >= 70);
  }
  A['pr-tmr'] = () => { try { localStorage.setItem('touchline.prTimer', timerOn() ? '0' : '1'); } catch (e) { /* nada */ } meter(); if (!timerOn()) stopClock(); };
  function stopClock() { clearInterval(R.clock); R.clock = 0; const b = document.querySelector('#prensa .pr-clock'); if (b) b.remove(); }
  function startClock() {
    stopClock();
    if (!timerOn() || R.cur?.some(a => a.arc)) return;
    const total = 24000 + 3000 * lv(R.c.S, 'pre1');
    let used = 0, last = performance.now();
    const q = document.querySelector('#prensa .pr-q');
    if (q) q.insertAdjacentHTML('beforeend', '<span class="pr-clock"><i></i></span>');
    R.clock = setInterval(() => {
      // El reloj no corre mientras habla el Profe
      const now = performance.now(); if (!(TL.Mentor && TL.Mentor.active())) used += now - last; last = now;
      const k = used / total, bar = document.querySelector('#prensa .pr-clock i');
      if (bar) bar.style.width = Math.max(0, 100 - k * 100) + '%';
      if (k >= 1) {
        stopClock();
        if (R.cur) answer(planAnswer({ t: '…', cat: 'eva', g: 0, silence: true, fx: {} }));
      }
    }, 100);
  }

  const NUKE_L = { pres: 'Contra el presidente', walk: 'Tirar el micro', ref: 'Contra el árbitro' };
  const NUKES = [
    { t: 'Pues ya que estamos: el presidente no tiene ni idea de fútbol. Ni de nada.', cat: 'pol', g: 0, nuke: 'pres', fx: {} },
    { t: 'Me levanto, tiro el micro y me voy. Que pregunten a la pared.', cat: 'pol', g: 0, nuke: 'walk', fx: {} },
    { t: 'Ustedes y el árbitro van en el mismo autobús. Y yo sé quién conduce.', cat: 'pol', g: 0, nuke: 'ref', fx: {} }];
  // Los cuatro públicos, con su icono. La carta solo dice qué hace a tu objetivo de la semana.
  const AUD_IC = { vest: '👕', dir: '💼', afi: '📣', sala: '🎙️' };
  function card(o) {
    const lab = o.aria || [o.name, o.sub, o.flag].filter(Boolean).join(', ');
    return `<button type="button" class="pr-card ${o.cls || ''}" data-act="${o.act}" ${o.k != null ? `data-k="${o.k}"` : ''} ${o.off ? 'disabled' : ''} aria-label="${esc(lab)}">
      <span class="pc-face">
      ${o.flag ? `<i class="pc-flag">${esc(o.flag)}</i>` : ''}<span class="pc-ic" aria-hidden="true">${o.ic}</span><b class="pc-n">${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`;
  }
  function chip(o) {
    return `<button type="button" class="pr-chip ${o.cls || ''}" data-act="${o.act}" ${o.k != null ? `data-k="${o.k}"` : ''} aria-label="${esc(o.aria || o.name)}"><span aria-hidden="true">${o.ic}</span><b>${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`;
  }
  function playable(S) {
    const q = R.q, c = R.c, subject = playerFor(q, c);
    const lines = R.lines.map(a => ({ ...a, cat: a.cat || catOf(a) }));
    const script = lines.some(a => a.arc);
    if (!script && !R.inTwist) {
      if (q && !SERIOUS_Q(q) && ES()) {
        const used = new Set(lines.map(a => a.cat));
        const bank = (CAR().q || {})[q.id] || {};
        const extra = ['hum', 'pro', 'dur', 'pol', 'tec', 'amb', 'hu'].filter(cat => !used.has(cat));
        if (extra.length) {
          const tagged = extra.filter(cat => bank[cat]?.length);
          const pool = (!R.inFollow && R.k % 2) && tagged.length ? tagged : extra;
          const n = Math.min(1 + lv(S, 'pre5'), pool.length);
          for (const cat of U.shuffle(pool.slice()).slice(0, n)) {
            lines.push({ t: (pool === tagged ? carLine(cat) : genLine(cat)) || genLine(cat), cat, g: 1, fx: styleFx(cat), pre: R.pre ? STYLE_PRE[cat] : undefined });
          }
        }
      }
      const evidence = evidenceFor(q, c);
      if (evidence) lines.push({ t: evidence, cat: 'tec', move: 'evidence', g: 2, cost: lv(S, 'pre4') >= 3 ? 1 : 2,
        head: 'El cuerpo técnico pone los datos del partido sobre la mesa', fx: { board: 1, fans: 0.002 } });
      if (q && BLAME_TOPICS.has(q.id)) {
        lines.push({ t: 'El plan estaba claro. Si quieren respuestas, hoy se las tiene que dar la plantilla.', cat: 'dur',
          move: 'blame', g: 0, cost: 0, head: 'El banquillo responsabiliza a la plantilla', fx: { board: 2, team: -4 }, sig: { despota: 3 } });
        lines.push({ t: 'La responsabilidad es mía. Si quieren señalar a alguien, señálenme a mí.', cat: 'hum',
          move: 'take', g: 2, cost: -1, head: 'El banquillo asume la responsabilidad', fx: { board: -1.5, team: 3 }, sig: { padre: 2, despota: -1 } });
        if (subject) lines.push({ t: `En esa jugada quien tomó la decisión fue ${subject.short}. Ahí perdimos el control.`, cat: 'dur',
          move: 'blame', target: subject.id, g: 0, cost: 0, head: `El banquillo señala a ${subject.short}`, fx: { board: 2.5, team: -2, pl: [subject.id, -8] }, sig: { despota: 4 } });
      }
      if (!lines.some(a => a.cat === 'eva')) lines.push({ t: 'Prefiero dejar esa pregunta sin respuesta.', cat: 'eva', g: 1, fx: {} });
    }
    const witness = R.joker && R.comp && !script && !R.inTwist && witnessFor(R.comp.p, q, c);
    if (witness) lines.push({ ...witness, cat: 'pro', move: 'witness', g: 2, cost: 0 });
    return lines.map(planAnswer);
  }

  function effectsText(a) {
    const S = R.c.S, f = a.fx || {};
    const number = n => new Intl.NumberFormat('es', { maximumFractionDigits: 2, signDisplay: 'always' }).format(n);
    const effects = [];
    if (f.board) effects.push(`Directiva ${number(f.board)}`);
    if (f.team) effects.push(`Vestuario ${number(f.team)}`);
    if (f.pl) effects.push(`${S.players[f.pl[0]]?.short || 'Moral'} ${number(f.pl[1])}`);
    if (f.fans) effects.push(`Afición ${number(f.fans * 100)} %`);
    if (f.fine) effects.push(`Multa ${Math.round(f.fine[0] * 100)} %`);
    if (a.pre?.own) effects.push(`Motivación propia ${number(a.pre.own)}`);
    if (a.pre?.rival || f.rival) effects.push('Motiva al rival');
    if (a.arcHint) effects.push(a.arcHint);
    if (a.move === 'witness' && R.comp.times > 1) effects.push('Acusa el desgaste de repetir');
    if (a.sf && SFDB()[a.sf].sp) effects.push('Riesgo para patrocinadores');
    if (a.chance != null) effects.push(`Rebatir ${Math.round(a.chance * 100)} %`);
    return effects.join(' · ');
  }
  function answerCard(a, k, action = 'pr-answer') {
    const label = { blame: 'Echar la culpa', take: 'Dar la cara', evidence: 'Tirar de datos', witness: 'Comodín' }[a.move] || a.sfLabel || CATS[a.cat].n;
    const cost = a.cost > 0 ? `Gasta ${a.cost}` : a.cost < 0 ? `Recupera ${-a.cost}` : 'Sin coste';
    const fx = effectsText(a);
    const head = a.sf ? a.head : a.closed ? (a.head === '«' + a.t + '»' ? 'Tu frase desplaza el titular' : a.head) : 'Sigue el titular del periodista';
    const off = a.cost > R.energy;
    return `<button type="button" class="pr-response c-${a.cat}${off ? ' unaffordable' : ''}" data-act="${action}" data-k="${k}" ${off ? 'disabled' : ''}>
      <span class="pr-response-top"><b>${a.move === 'witness' ? esc(label + ' · ' + R.comp.p.short) : esc(label)}</b><span>${esc(cost)}${off ? ' · Te falta compostura' : ''}</span></span>
      <span class="pr-response-quote">«${esc(a.t)}»</span><small>${esc(head)}${fx ? ' · ' + esc(fx) : ''}</small></button>`;
  }
  function renderHand() {
    const as = document.querySelector('#prensa .pr-as');
    if (!as || !R.cur) return;
    const q = R.q, chips = [];
    if (R.temp >= 70 && !R.nuked && !R.cur.some(a => a.arc)) chips.push(chip({ act: 'pr-nuke', ic: TL.ic('megaphone'), name: 'Salida de tono', sub: 'Riesgo alto', cls: 'nuke' }));
    if (!R.sfUsed && !R.nuked && !R.inTwist && !R.inFollow && !SERIOUS_Q(q) && !PRIVATE_Q(q) && !R.cur.some(a => a.arc)) {
      chips.push(chip({ act: 'pr-sf', ic: TL.ic('megaphone'), name: 'Sin filtro', sub: 'Cuñao, basto y polémicas', cls: 'nuke sf' }));
    }
    as.innerHTML = `<div class="pr-responses">${R.cur.map((a, k) => answerCard(a, k)).join('')}</div><div class="pr-chips">${chips.join('')}</div>`;
  }
  const mainHeadline = () => Object.values(R.headlines).sort((a, b) => b.priority - a.priority || b.serial - a.serial)[0];
  function writeHeadline(a, score) {
    const issue = R.issue;
    const t = a.head || issue.attack;
    const risky = a.sf || a.nuke || a.move === 'rough' || a.move === 'bar';
    const priority = a.priority ?? issue.priority;
    const candidate = { t, rep: R.rep, score, closed: a.closed && !risky, priority, serial: ++R.headSerial };
    R.headlines[issue.index] = candidate;
    return candidate;
  }
  function headlineStrip() {
    const pending = R.agenda.slice(R.k);
    const main = mainHeadline();
    return `<div class="pr-headlines"><div><span>Titular en juego</span><b>${esc(R.issue.attack)}</b></div>
      ${main ? `<div><span>Portada provisional</span><b>${esc(main.t)}</b></div>` : ''}
      ${pending.length ? `<div><span>Después</span><b>${pending.map(x => esc(x.label)).join(' · ')}</b></div>` : ''}</div>`;
  }
  function refreshHeadlines() {
    const old = document.querySelector('#prensa .pr-headlines');
    if (old) old.outerHTML = headlineStrip();
  }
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
  function reporter(forced) {
    if (forced) return forced;
    const S = R.c.S;
    const pool = REPS.filter(r => r[2] !== 'rival' || Math.random() < 0.5);
    const grudgers = pool.filter(r => (mem(S)[r[0]] || 0) >= 2);
    const r = grudgers.length && Math.random() < 0.45 ? pick(grudgers) : pick(pool);
    return { n: r[0], m: r[2] === 'rival' ? `corresponsal del ${R.c.opp.name}` : r[1], t: r[2], g: mem(S)[r[0]] || 0 };
  }
  function ask() {
    const c = R.c, S = c.S;
    const panel = document.querySelector('#prensa .pr-panel');
    if (R.walk) return end();
    // Repregunta pendiente
    let q, rep, opts, qtxt, tag = '';
    R.inFollow = false;
    if (R.follow) {
      rep = R.follow.rep; const F = FOLLOW[R.follow.cat];
      qtxt = F[0]; opts = F[1].map(o => ({ ...o, t: (S.gender === 'F' && o.tF) || o.t })); tag = 'repregunta';
      R.follow = null; R.fu++; R.inFollow = true;
      const h = pick(Array.from(document.querySelectorAll('#prensa .pr-crowd i')));
      if (h) { h.classList.add('mic'); R.timers.push(setTimeout(() => h.classList.remove('mic'), 2400)); }
    } else {
      q = R.qs[R.k];
      if (!q) return end();
      rep = R.reps[R.k] || reporter();
      qtxt = qText(q, c);
      const nick = TL.Persona && !q.persona && TL.Persona.nickname(S);
      if (nick && !R.nickUsed && Math.random() < 0.3) R.nickUsed = true, qtxt = `Míster —o «${nick}», como ya le llaman—: ${qtxt.charAt(0).toLowerCase()}${qtxt.slice(1)}`;
      opts = options(S, q, c);
      tag = `${R.k + 1}/${R.qs.length}`;
      if (R.k === 0 && TL.SFX && TL.SFX.mic) TL.SFX.mic();   // empieza: toques al micrófono
      R.k++;
    }
    opts.forEach(o => { o.cat = catOf(o); });
    R.rep = rep; R.q = q || null; R.lines = opts; R.sfCards = null;
    R.issue = R.agenda[R.k - 1];
    R.cur = playable(S);
    meter();
    panel.querySelector('.pr-q').innerHTML = `<small>${esc(rep.n)} · ${esc(rep.m)} <i class="pr-rt t-${rep.t}">${esc(REP_T[rep.t])}</i> <span class="pr-n">${esc(tag)}</span></small>`
      + '<span class="pr-qt"></span>' + headlineStrip();
    hands();
    renderHand();
    flash();
    const say = () => typeIn(panel.querySelector('.pr-qt'), qtxt, repVoice(rep), () => { if (R.cur) startClock(); });
    if (R.k === 1 && !R.inFollow && TL.Unlock && TL.Unlock.first) TL.Unlock.first(S, R.pre ? 'previa' : 'prensa').then(say); else say();
  }
  /** Juega la mano: tapa todo lo demás y deja a la vista la carta elegida. */
  function spend() {
    document.querySelectorAll('#prensa .pr-response, #prensa .pr-card, #prensa .pr-chip').forEach(x => { x.disabled = true; });
    const hd = document.querySelector('#prensa .pr-hand'); if (hd) hd.classList.add('spent');
    const ch = document.querySelector('#prensa .pr-chips'); if (ch) ch.classList.add('spent');
    const nx = document.querySelector('#prensa .pr-next'); if (nx) nx.remove();
  }
  function offerMule() {
    if (!R.lastHeadline?.closed || R.muleUsed || R.inTwist || SERIOUS_Q(R.q) || PRIVATE_Q(R.q)) return;
    const as = document.querySelector('#prensa .pr-as');
    as?.insertAdjacentHTML('beforeend', `<div class="pr-remate">${chip({ act: 'pr-remate', ic: TL.ic('megaphone'), name: 'Rematar con tu muletilla',
      sub: muleOf(R.c.S)?.t || 'Escoge tu frase', cls: 'mule' })}</div>`);
  }
  function playMule() {
    const S = R.c.S, m = muleOf(S);
    if (R.muleUsed || !m || !R.lastHeadline?.closed) return;
    R.muleUsed = true;
    const u = useMule(S, R.c);
    R.lastHeadline.priority += 1.25;
    R.lastHeadline.quote = m.t;
    TL.Persona?.signal(S, 'muletilla');
    const fx = R.c.diff > 0 ? 0.003 : R.c.diff <= -3 ? -0.003 : 0.001;
    apply(S, { fans: fx }, R.log);
    R.aud.afi += fx * 200;
    document.querySelector('.pr-remate')?.remove();
    document.querySelector('#prensa .pr-q')?.insertAdjacentHTML('beforeend', `<em class="pr-react">${esc('«' + m.t + '» · ' + u.react)}</em>`);
    refreshHeadlines(); meter();
  }
  A['pr-remate'] = () => {
    if (R.muleUsed || !R.lastHeadline?.closed) return;
    if (muleOf(R.c.S)) { playMule(); return; }
    const opts = U.shuffle(MULES.slice()).slice(0, 3);
    const row = document.querySelector('#prensa .pr-remate');
    if (row) row.innerHTML = opts.map(m => `<button class="btn block ghost" data-act="pr-mule-pick" data-id="${m.id}">«${esc(m.t)}»</button>`).join('');
  };
  A['pr-mule-pick'] = b => {
    if (R.muleUsed || !R.lastHeadline?.closed || !MULES.some(m => m.id === b.dataset.id)) return;
    R.c.S.mule = { id: b.dataset.id, fame: 0, uses: 0 };
    playMule();
  };
  // La salida de tono: con la sala ardiendo, una ficha abre tres maneras de liarla (y que te echen)
  A['pr-nuke'] = () => {
    if (!R.cur) return;
    const as = document.querySelector('#prensa .pr-as');
    as.innerHTML = hand(NUKES.map((n, k) => card({ act: 'pr-nuke-go', k, ic: '💣', name: 'Salida de tono', sub: NUKE_L[n.nuke], cls: 'nuke' })).join(''))
      + `<div class="pr-chips">${chip({ act: 'pr-nuke-back', ic: '↩️', name: 'Mejor no', cls: 'back' })}</div>`;
  };
  A['pr-nuke-back'] = () => { if (R.cur) renderHand(); };
  // Sin filtro: una vez por rueda de prensa, decir lo que nadie diría (data/game/prensa/imagen.js). A los
  // sensacionalistas les encanta; al resto, no. Se paga (directiva, multas, patrocinadores), pero si vas ganando
  // te lo perdonan bastante más. Alimenta tu personalidad: copas, machirulo, bocazas…
  const SFDB = () => (window.TL_PRENSA_DB || {}).sinfiltro || {};
  const F_REP = new Set(['Marta Ibarra', 'Nerea Sanz', 'Lucía Mendo', 'Irene Valdés', 'Sonia Morbo', 'Vero Trending', 'Carla Brun']);
  function sfLine(k) {
    const D = SFDB()[k], S = R.c.S, toHer = R.rep && F_REP.has(R.rep.n);
    const L = k === 'machista' ? (S.gender === 'F' ? D.f.concat(toHer ? D.a : []) : toHer ? D.a : D.m) : D.t;
    const t = L[L.length > 1 ? bagPick(S, `sf:${k}:${L.length}`, L.length) : 0];
    return t.replace(/\{rival\}/g, R.c.opp ? R.c.opp.name : 'rival');
  }
  A['pr-sf'] = () => {
    if (!R.cur || R.sfUsed || R.inTwist || R.cur.some(a => a.arc)) return;
    const as = document.querySelector('#prensa .pr-as'), D = SFDB(), S = R.c.S;
    const keys = ['machista', 'cunao', 'basto'];
    if (REF_Q.has(R.q?.id)) keys.push('arbitro');
    if (R.q?.id === 'board') keys.push('palco');
    if (R.pre || R.q?.id === 'next') keys.push('rival');
    if (R.q?.id === 'win') keys.push('copas');
    if (!R.sfCards) R.sfCards = keys.filter(k => D[k]).map(k => {
      const fx = { ...D[k].fx };
      if (fx.board < 0 && TL.Persona) fx.board = TL.Persona.weigh(S, fx.board);
      return planAnswer({ t: sfLine(k), cat: D[k].cat, g: 0, sf: k, sfLabel: D[k].l, fx, sig: D[k].sig,
        move: k === 'cunao' ? 'bar' : k === 'basto' ? 'rough' : undefined,
        head: D[k].n[0].replace('{yo}', S.manager).replace('{rival}', R.c.opp.name),
        pre: D[k].pre ? { own: 1, rival: D[k].pre.rival } : undefined });
    });
    as.innerHTML = `<div class="pr-responses">${R.sfCards.map((a, k) => answerCard(a, k, 'pr-sf-go')).join('')}</div>
      <div class="pr-chips">${chip({ act: 'pr-nuke-back', ic: TL.ic('undo'), name: 'Volver a las respuestas', cls: 'back' })}</div>`;
  };
  A['pr-sf-go'] = b => {
    const a = R.sfCards?.[+b.dataset.k];
    if (!R.cur || !a || R.sfUsed) return;
    b.classList.add('played');
    answer(a);
  };
  /** Lo que pasa fuera de la sala tras un «Sin filtro»: la noticia, la temperatura y, a veces, un patrocinador que se va. */
  function sinFiltro(S, k) {
    const D = SFDB()[k], club = S.clubs[S.user], f = TL.Persona ? TL.Persona.form(S) : 'mid';
    R.sfUsed = true; R.temp += 12;
    if (TL.Persona) TL.Persona.st(S).sf += 1;
    const fl = t => t.replace(/\{yo\}/g, S.manager).replace(/\{club\}/g, club.name).replace(/\{rival\}/g, R.c.opp ? R.c.opp.name : 'rival');
    TL.News.add(S, 'polemica', fl(D.n[0]), fl(D.n[1]), club.id, null, 'neg');
    const sp = (D.sp || 0) * (f === 'good' ? 0.5 : f === 'bad' ? 1.4 : 1);
    if (sp && Math.random() < sp) {
      const loss = Math.round(Math.max(8000, club.cash * 0.006) / 1000) * 1000;
      club.cash -= loss; R.log.spons = (R.log.spons || 0) + loss;
      TL.News.add(S, 'mercado', 'Un patrocinador se distancia', `Una marca asociada a ${club.name} congela su campaña tras las palabras del entrenador.`, S.user, null, 'neg');
    }
  }
  A['pr-nuke-go'] = b => { const n = NUKES[+b.dataset.k]; if (!n || !R.cur) return; b.classList.add('played'); answer({ ...n }); };
  A['pr-answer'] = b => {
    const a = R.cur && R.cur[+b.dataset.k];
    if (!a || a.cost > R.energy) return;
    b.classList.add('played');
    answer(a);
  };
  // Si la pregunta no trae una respuesta preparada del estilo que juegas, improvisas una (data/game/prensa/estilos.js)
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
  /** Lo que acabas de decir, a la vista: debajo de la pregunta (además del bocadillo de la sala). */
  const HOW = s => (s >= 2 ? ['¡Redonda!', 'top'] : s === 1 ? ['Bien', 'ok'] : s === 0 ? ['Regular', 'meh'] : s === -1 ? ['Mal', 'bad'] : ['Desastre', 'bad']);
  function said(a, score, done) {
    const q = document.querySelector('#prensa .pr-q'); if (!q) { if (done) done(); return; }
    const how = score == null ? null : HOW(score);
    const C = CATS[a.cat] || CATS.eva, kn = true;
    const t = String(a.t || '…').replace(/^«|»$/g, '');
    const nx = q.querySelector('.pr-next'); if (nx) nx.remove();
    q.insertAdjacentHTML('beforeend', `<p class="pr-said"><span class="ps-ic" aria-hidden="true">${a.nuke ? '💣' : a.sf ? TL.ic('megaphone') : a.silence ? '🤐' : kn ? C.ic : '🎤'}</span><span class="ps-t"></span></p>`);
    const p = q.lastElementChild;
    typeIn(p.querySelector('.ps-t'), `«${t}»`, a.move === 'witness' ? plVoice(R.comp.p) : 'me', () => {
      if (how) p.insertAdjacentHTML('beforeend', `<b class="ps-how ${how[1]}">${how[0]}${R.streak >= NEED_STREAK && score >= 1 ? ' · 🔥 racha' : ''}</b>`);
      if (done) done();
    });
  }
  /** Cómo le sienta a la sala: sube o baja la temperatura y queda en la memoria del periodista. */
  function reaction(score) {
    const S = R.c.S, rep = R.rep;
    R.temp += score >= 2 ? -8 : score === 1 ? -5 : score === 0 ? 2 : score === -1 ? 10 : 18;
    R.temp = Math.max(0, R.temp);
    if (rep && rep.n) { const M = mem(S); M[rep.n] = U.clamp((M[rep.n] || 0) + (score < 0 ? 1 : score >= 2 ? -1 : 0), -2, 3); }
    if (score >= 1) { R.goodN++; R.streak++; R.best = Math.max(R.best, R.streak); } else { R.badN += score < 0 ? 1 : 0; R.streak = 0; }

  }
  function answer(a) {
    const S = R.c.S, rep = R.rep;
    if (a.cost > R.energy) return;
    R.cur = null; stopClock();
    R.energy = U.clamp(R.energy - (a.cost || 0), 0, R.maxEnergy);
    if (R.inTwist) {
      R.inTwist = false; R.inTwistDone = true;
      a.react = settleTwist(S, a);
      a.closed = !!R.log.twistOk;
      if (!a.closed) a.head = R.issue.attack;
    }
    if (a.arc) {
      const result = a.arc(S);
      if (typeof result === 'string') a.react = result;
      if (S._affRx) { a.react = S._affRx; delete S._affRx; }
      if (a.affFinal) {
        a.closed = !S.affair.exposed;
        a.head = S.affair.exposed ? 'Salen a la luz las pruebas de la relación secreta' : 'El rumor se queda sin pruebas';
      }
    }
    if (a.move === 'witness') {
      R.joker--; R.jokerUsed = true;
      TL.Persona?.signal(S, { comodin: 1, ['comodin_' + R.comp.pers]: 1 });
      learnPers(S, R.comp);
    }
    if (a.move === 'blame' && a.target != null) {
      const target = S.players[a.target];
      TL.Locker?.bossAdd(S, a.target, -8);
      if (target) TL.Social?.remember(S, target, 'prensa', -3, 5, 'Te señaló en la rueda de prensa');
    }
    if (a.nuke) {
      R.nuked = a.nuke; R.bigForce = { score: -3, t: a.t, rep: R.rep }; const N = TL.News.fx, club = S.clubs[S.user];
      if (a.nuke === 'pres') { N.board(S, -22); N.fans(S, 0.008); TL.News.add(S, 'polemica', `Bomba: ${S.manager} carga contra su presidente`, `«No tiene ni idea de fútbol. Ni de nada.» El técnico de ${club.name} incendia la sala de prensa.`, club.id, null, 'neg'); }
      if (a.nuke === 'walk') { N.board(S, -8); TL.News.add(S, 'polemica', `${S.manager} tira el micrófono y se va`, `Escena insólita en la sala de prensa de ${club.name}. El vídeo ya da la vuelta al mundo.`, club.id, null, 'neg'); }
      if (a.nuke === 'ref') { N.board(S, -10); const f = N.fineClub(S, S.user, 30000); R.log.fine = (R.log.fine || 0) + f; R.ban = true; TL.News.add(S, 'polemica', `Competición abre expediente a ${S.manager}`, `Insinúa un complot entre la prensa y los árbitros. Le puede caer sanción.`, club.id, null, 'neg'); }
      R.temp = 100; R.walk = true;
    }
    if (a.sf) sinFiltro(S, a.sf);
    const cat = a.cat || 'eva';
    if (!a.silence) learnStyle(S, cat);
    const fx = a.fx || {};
    apply(S, fx, R.log);
    if (R.pre && a.pre) { R.pre.own += a.pre.own || 0; R.pre.riv += a.pre.rival || 0; }
    const PE = TL.Persona;
    if (PE) {
      if (a.silence) PE.signal(S, 'silencio');
      else {
        if (a.move !== 'witness') PE.signal(S, 'estilo:' + cat);
        if (a.nuke) PE.signal(S, 'nuke:' + a.nuke);
        if (a.sig) PE.signal(S, a.sig);
        if (['cunao', 'basto', 'machista'].includes(a.sf)) PE.speech(S, a.sf);
        else if (['blame', 'take'].includes(a.move)) PE.speech(S, a.move);
      }
      if (R.inTwistDone) { PE.signal(S, a.closed ? 'twist_desmonta' : 'twist_echa'); R.inTwistDone = false; }
    }
    let score = a.score ?? (a.g == null ? -1 : a.g - 1);
    if (a.move === 'witness' && R.comp.times > 1) score = Math.max(0, score - 1);
    if (a.nuke) score = -3;
    R.aud.dir += fx.board || 0;
    R.aud.vest += (fx.team || 0) + (fx.pl ? fx.pl[1] / 3 : 0);
    R.aud.afi += (fx.fans || 0) * 200;
    R.aud.sala += score;
    reaction(score);
    R.lastHeadline = writeHeadline(a, score);
    refreshHeadlines();
    // En escena
    const me = document.querySelector(a.move === 'witness' ? '#prensa .pr-r' : '#prensa .pr-c');
    if (me) { me.classList.remove('talk', 'happy', 'sad'); void me.offsetWidth; me.classList.add('talk', score >= 1 ? 'happy' : score < 0 ? 'sad' : 'talk'); }
    lightPulse(0.5, 0.25, 0.5, 0.35, 1400, [255, 236, 200]);
    const gg = document.querySelector('#prensa .pr-r');
    if (gg && a.fx && a.fx.pl && a.fx.pl[0] === R.c.guest) { const k = a.fx.pl[1] > 0 ? 'happy' : 'sad'; gg.classList.remove('happy', 'sad'); void gg.offsetWidth; gg.classList.add(k); }
    const l = document.querySelector('#prensa .pr-l');
    if (l) { const k = score < 0 ? 'sad' : 'nod'; l.classList.remove('nod', 'sad'); void l.offsetWidth; l.classList.add(k); }
    if (cat === 'hu' && score >= 1) { burst(4); react(RX.funny, 3); }
    else if (score >= 2) { burst(3); react(RX.good, 2); }
    else if (score >= 0) react(RX.meh, 1);
    else { burst(score <= -2 ? 9 : 6); react(RX.bad, score <= -2 ? 5 : 3); }
    if ((score >= 2 || score <= -2) && TL.SFX && TL.SFX.cameras) TL.SFX.cameras(score <= -2 ? 0.9 : 0.6);
    const stage = document.querySelector('#prensa .pr-stage');
    if (stage) { stage.classList.remove('murmur'); if (score < 0) { void stage.offsetWidth; stage.classList.add('murmur'); } }
    meter();
    spend();
    if (TL.SFX && TL.SFX.click) TL.SFX.click();
    said(a, score, () => {
      if (a.react) { const q = document.querySelector('#prensa .pr-q'); if (q) q.insertAdjacentHTML('beforeend', `<em class="pr-react">${esc(a.react)}</em>`); }
      // La sala se desborda: te levantas y te vas (o te echan)
      if (R.temp >= 100) { R.walk = true; waitNext(end, 'Salir de la sala'); return; }
      offerMule();
      // Una respuesta polémica deja abierta una repregunta del sensacionalista; las historias propias siguen su guion.
      const canFollow = !a.arc && !a.react && !a.silence && !R.inFollow && R.k < R.qs.length;
      if (canFollow && !R.twisted && cat === 'pol' && rep?.t === 'sensa' && !a.sf) {
        waitNext(() => { R.inTwist = true; showTwist(a); }, 'Responder al titular retorcido');
        return;
      }
      if (canFollow && R.fu < 1 && cat === 'eva' && R.temp >= 60) R.follow = { cat, rep };
      waitNext(ask, R.follow ? 'Siguiente' : R.k < R.qs.length ? 'Siguiente pregunta' : 'Terminar la rueda de prensa');
    });
  }
  A['pr-go'] = () => { const f = R.goNext; R.goNext = null; if (R.typingFin) R.typingFin(); if (f) f(); };

  // ---- Final: veredicto según a quién necesitabas contentar, y la portada de mañana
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
  function verdict2(S) {
    const club = S.clubs[S.user], N = TL.News.fx;
    const ps = S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 });
    ps.n++; ps.bestStreak = Math.max(ps.bestStreak, R.best);
    if (R.twisted) { ps.twists++; if (R.log.twistOk) ps.twistOk++; }
    const A0 = R.aud, head = mainHeadline();
    ps.rep = U.clamp(ps.rep + U.clamp(A0.sala, -6, 8) * 1.5 - (R.walk ? 10 : 0), 0, 100);
    if (R.log.board && TL.Presion) TL.Presion.log(S, R.log.board, 'Rueda de prensa');
    if (head) {
      S.pressHeadline = { t: head.t, quote: head.quote, s: S.season, w: S.week };
      TL.News.add(S, 'club', head.t, head.quote ? `La frase de portada fue «${head.quote}».` : `Portada de la rueda de prensa de ${club.name}.`,
        club.id, null, head.closed ? 'pos' : 'neu');
    }
    if (R.walk) {
      N.board(S, R.nuked ? 0 : -5);
      if (R.badN >= 3) N.board(S, -3);
      if (fireCheck(S)) return { win: false, fired: true, title: 'Destituido', text: `${club.name} no aguanta más: la directiva te echa esta misma noche.` };
      TL.News.add(S, 'polemica', `${S.manager} abandona la rueda de prensa`, `El técnico de ${club.name} se levanta a mitad de las preguntas. La sala, en llamas.`, club.id, null, 'neg');
      return { win: false, title: 'Te has levantado y te has ido', text: 'La sala estaba al rojo vivo. Mañana se hablará más de tu salida que del partido.' };
    }
    const ok = !!head?.closed && A0[R.prio] > 0 && R.temp < 70;
    if (ok) {
      ps.wins++;
      return { win: true, title: 'Controlaste la portada', text: `Tu versión llegó a portada y saliste con el apoyo de ${AUD[R.prio]}.` };
    }
    if (R.temp >= 70 && fireCheck(S)) return { win: false, fired: true, title: 'Destituido', text: `${club.name} no aguanta más: la directiva te echa esta misma noche.` };
    if (R.temp >= 70) TL.News.add(S, 'polemica', `Rueda de prensa tensa de ${S.manager}`, `Las respuestas del técnico de ${club.name} no gustaron ni en la sala ni en el club.`, club.id, null, 'neg');
    return { win: false, title: R.temp >= 70 ? 'Se te ha ido de las manos' : head?.closed ? 'Cambiaste el titular' : 'El periodista se queda con la portada',
      text: R.temp >= 70 ? 'La sala ha acabado demasiado caliente.' : A0[R.prio] <= 0 ? `Esta semana necesitabas a ${AUD[R.prio]}.` : 'La historia principal sigue siendo la del periodista.' };
  }
  function portada(S, v) {
    const big = R.bigForce || mainHeadline() || { t: R.issue.attack, rep: R.rep };
    const media = big.rep?.m || 'Diario Deportivo';
    const d = TL.Events ? TL.Events.dateOf(S, TL.Events.st(S).d + 1) : new Date();
    const line = k => `${AUD_T[k]}: ${R.aud[k] > 0.4 ? 'a favor' : R.aud[k] < -0.4 ? 'en contra' : 'indiferente'}`;
    return `<div class="pr-paper ${v.win ? 'win' : 'lose'}"><div class="pp-mast">${esc(media)}</div>
      <div class="pp-date">${esc(d.toLocaleDateString(TL.I18N ? TL.I18N.locale() : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div>
      <div class="pp-body"><i class="pp-photo" style="--c:${R.cols[0]}"></i><div><h3>${esc(big.t)}</h3><p>${big.quote ? esc('«' + big.quote + '»') : esc(S.manager) + (R.pre ? ' en la previa del partido.' : ' tras el partido.')}</p></div></div>
      <div class="pp-cols">${['vest', 'dir', 'afi', 'sala'].map(k => `<span class="${R.aud[k] > 0.4 ? 'up' : R.aud[k] < -0.4 ? 'dn' : ''}">${esc(line(k))}</span>`).join('')}</div></div>`;
  }
  function end() {
    const S = R.c.S;
    stopClock();
    const panel = document.querySelector('#prensa .pr-panel');
    const v = verdict2(S);
    const fame = muleSteps(S);
    if (R.comp && S.players[R.comp.p.id]) {
      const p = S.players[R.comp.p.id];
      const n = R.goodN + R.badN + R.fu + 3;
      const wear = Math.round((8 + n * 1.6 + (R.temp >= 70 ? 8 : 0) + (R.jokerUsed ? 5 : 0) + (R.comp.pers === 'timido' ? 5 : 0)) * (1 + 0.6 * (R.comp.times || 0)) * (1 - 0.15 * lv(S, 'pre3')) * (lv(S, 'se_familia') ? 0.5 : 1));
      if (R.comp.times >= 1 && TL.News && TL.News.fx) TL.News.fx.mor(p, -Math.round(3 * R.comp.times * (1 - 0.25 * lv(S, 'pre3'))));
      p.fit = Math.max(35, (p.fit == null ? 100 : p.fit) - wear);
      if (R.temp >= 70 && TL.News && TL.News.fx) TL.News.fx.mor(p, -4);
      fame.push(wear >= 22 ? `${p.short} sale de la sala exprimido: le costará rendir en los próximos días.` : `${p.short} acaba cansado de tanto micrófono.`);
    }
    if (R.log.merch) fame.push(`Las camisetas con tu frase vuelan: +${U.money(R.log.merch)}.`);
    const lp = R.comp && learnPers(S, R.comp);
    if (lp) fame.push('💡 ' + lp);
    if (R.pre && !S.fired) fame.push(...preSettle(S, v));
    meter();
    const marks = [!!mainHeadline()?.closed, R.aud[R.prio] > 0, R.temp < 70];
    const stars = R.walk ? 0 : marks.filter(Boolean).length;
    const starTip = ['Titular bajo control', 'Apoyo del público objetivo', 'Sala sin desbordarse'];
    if (stars === 3 && S.prensaStats) S.prensaStats.rep = Math.min(100, (S.prensaStats.rep || 50) + 3);
    panel.querySelector('.pr-q').innerHTML = `<small>Fin de la rueda de prensa</small><span class="pr-stars" aria-label="${stars} de 3 estrellas">${[0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}">★</i>`).join('')}</span>
      <span class="pr-v ${v.win ? 'win' : 'lose'}">${esc(v.title)}</span> ${esc(v.text)}
      <span class="pr-star-why">${starTip.map((t, k) => `${marks[k] && !R.walk ? '★' : '☆'} ${t}`).join(' · ')}</span>`;
    panel.querySelector('.pr-as').innerHTML = portada(S, v) + `<ul class="pr-sum">${fame.map(x => `<li class="pr-fame">${esc(x)}</li>`).join('')}${summary(S, R.log).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <button class="btn primary block" data-act="pr-close">${v.fired ? 'Recoger tus cosas' : 'Salir de la sala'}</button>`;
    burst(v.win ? 4 : 8);
    if (TL.SFX && TL.SFX.printing) TL.SFX.printing();   // sale la portada de mañana
    if (v.fired) { const st = document.querySelector('#prensa .pr-stage'); if (st) st.classList.add('fired'); }
    G.save();
  }
  /** La música sigue a la sala: si se calienta, suena la tensa; cuando se enfría, vuelve la de siempre. */
  function musicMood() {
    const M = UI.Music;
    if (!M || !R.music) return;
    const want = R.temp >= 70 ? 'prensa-tensa' : R.temp < 50 || !R.musicNow ? R.music : R.musicNow;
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
    const own = U.clamp(P.own + (v.win ? 1 : 0) - (R.walk ? 2 : 0) - (R.temp >= 70 ? 1 : 0), -4, 5), riv = U.clamp(P.riv, -2, 5);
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
    _preContext: preContext, _preQuestions: preQuestions, _R: R, _QS: QS, _meter: () => meter(), _qText: qText, _bagPick: bagPick };
})();
