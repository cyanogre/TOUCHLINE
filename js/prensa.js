/* TOUCHLINE — rueda de prensa tras el partido (minijuego): «te escuchan tres».
 *
 * Hablas para los periodistas, pero te escuchan tres: quien manda en el vestuario, el presidente y la grada. Antes de
 * salir, cada uno te pide una cosa (un encargo), y casi nunca se puede contentar a todos.
 *
 *   1. Cada pregunta trae varias respuestas escritas enteras. Eliges leyendo, no por un icono.
 *   2. Ves cómo les sienta y el periodista te aprieta: lo mantienes (cuenta entero), lo matizas (la mitad) o cortas
 *      (no cuenta, pero la sala se tensa). Cada tipo de periodista castiga una de las tres.
 *   3. Lo que mantienes tiene que casar con el acta del partido. Si no casa y el periodista comprueba, te pillan.
 *
 * La portada de mañana es lo más gordo que has mantenido; si no mantienes nada, la escriben ellos. Una estrella por cada
 * uno que se va contento. Las reglas completas y los números, en docs/PRENSA.md. Los textos, en data/game/prensa/.
 *
 * Las preguntas salen de lo que ha pasado de verdad: el resultado y cómo llegó, tus reclamaciones al árbitro, los
 * cambios, los penaltis fallados, las expulsiones, las lesiones… y lo que has hecho en el club estas semanas.
 * Las de postura (tu personalidad, la sociedad, tu vida privada) se contestan de una vez: ahí decides quién eres. */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, World: W, Game: G, UI } = TL;
  const esc = U.esc;
  const A = UI.actions;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const N_QUESTIONS = 3;   // las que aprietan; la de postura, si toca, va aparte
  const lv = (S, id) => (TL.Manager ? TL.Manager.lvl(S, id) : 0);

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
    const tactic = evs.some(e => e.type === 'tactic' && !e.orden && mine(e));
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
  /** Las preguntas de hoy: tres de las que aprietan, según lo que ha pasado (el resultado, primero), y a veces una más
   *  de postura (tu personalidad, la sociedad o tu vida privada), que se contesta de una vez. */
  function questions(c, plain) {
    const pool = QS.map(q => ({ q, w: q.w(c) })).filter(x => x.w > 0 && !(plain && isPostura(x.q)));
    const out = [];
    let post = null;
    while (pool.length && out.length < N_QUESTIONS) {
      const ws = pool.map(x => x.w * (0.75 + Math.random() * 0.5));
      let r = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      const q = pool.splice(k, 1)[0].q;
      if (isPostura(q)) post = post || q; else out.push(q);
    }
    out.sort((a, b) => (RESULT.includes(b.id) ? 1 : 0) - (RESULT.includes(a.id) ? 1 : 0));
    // Tu personalidad tiene su propia historia (el mote, sus capítulos) y a veces te preguntan de sociedad
    const PE = plain ? null : TL.Persona;
    if (PE) post = PE.pressQ(c.S, c) || post || PE.socQ(c.S);
    if (post) out.splice(Math.min(out.length, 1 + Math.floor(Math.random() * 2)), 0, post);
    return out;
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
    const calm = lv(S, 'pre1') * 0.08;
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
  /** Cómo sale la muletilla: ganando, bien; tras una derrota, a medias; tras una paliza o repetida, mal. */
  function muleQ(S, c) {
    if (muleAgain(S)) return 0;
    if (c.diff <= -3) return -1;
    return c.diff < 0 ? 1 : 2;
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
  // El sensacionalista vive de esto: coge un «sí, pero» y lo convierte en otra cosa. Aquí se escribe el titular.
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
  // ------------------------------------------------------------ Los tonos y los que te escuchan
  // Los siete tonos con los que se puede contestar (y la evasiva, que es cortar). aud: a quién suele gustar cada uno.
  const CATS = {
    hum: { n: 'Humilde', ic: '🙏', aud: { vest: 1, dir: 2, afi: 0, sala: 0 } },
    pro: { n: 'Protectora', ic: '🛡️', aud: { vest: 2, dir: -1, afi: 1, sala: 0 } },
    dur: { n: 'Exigente', ic: '🔨', aud: { vest: -2, dir: 2, afi: 1, sala: 1 } },
    pol: { n: 'Polémica', ic: '🔥', aud: { vest: 1, dir: -2, afi: 2, sala: 1 } },
    eva: { n: 'Evasiva', ic: '🤐', aud: { vest: 0, dir: 0, afi: -1, sala: -2 } },
    tec: { n: 'Técnica', ic: '🧠', aud: { vest: 1, dir: 1, afi: -1, sala: 1 } },
    amb: { n: 'Ambiciosa', ic: '🚀', aud: { vest: 1, dir: -1, afi: 2, sala: 0 } },
    hu: { n: 'Humor', ic: '😂', aud: { vest: 1, dir: -1, afi: 1, sala: 2 } }
  };
  const TONOS = ['hum', 'pro', 'dur', 'pol', 'tec', 'amb', 'hu'];
  const AUD = { vest: 'el vestuario', dir: 'la directiva', afi: 'la afición', sala: 'la prensa' };
  const OID = () => (window.TL_PRENSA_DB || {}).oidos || {};
  const EARS = ['vest', 'dir', 'afi'], EAR_WHO = { vest: 'capi', dir: 'evaristo', afi: 'rocio' };
  // Cómo lo oye cada uno según el día: [vestuario, directiva, afición], de -2 (fatal) a 2 (encantado)
  const OYE = {
    win: { hum: [0, 2, 0], pro: [2, 0, 1], dur: [-2, 1, -1], pol: [1, -2, 1], tec: [1, 1, 0], amb: [1, -1, 2], hu: [1, -1, 2] },
    draw: { hum: [0, 2, 0], pro: [2, -1, 0], dur: [-1, 1, 1], pol: [1, -2, 2], tec: [1, 1, -1], amb: [1, -1, 2], hu: [0, -1, 0] },
    loss: { hum: [0, 1, 2], pro: [2, -1, 0], dur: [-2, 2, 2], pol: [1, -2, 2], tec: [1, 1, -1], amb: [1, -1, 1], hu: [0, -1, -2] },
    thrash: { hum: [1, 1, 2], pro: [2, -1, -2], dur: [-2, 2, 2], pol: [1, -2, 0], tec: [1, 0, -2], amb: [1, -1, -1], hu: [-1, -2, -2] },
    gen: { hum: [0, 2, 0], pro: [2, 0, 0], dur: [-1, 1, 1], pol: [1, -2, 2], tec: [1, 1, -1], amb: [1, -1, 2], hu: [1, -1, 1] },
    pre: { hum: [0, 2, -1], pro: [2, 0, 0], dur: [-1, 1, 1], pol: [1, -2, 2], tec: [1, 1, -1], amb: [1, -1, 2], hu: [1, -1, 1] }
  };
  // Lo que aún no conoces está oculto: el tono de cada respuesta y el carácter de cada acompañante se aprenden
  // usándolos (la primera vez que contestas con un tono, o tras ir a la sala con alguien).
  const knownSt = S => S.pressKnown || (S.pressKnown = { cat: {}, pl: {} });
  const styleKnown = (S, cat) => !!knownSt(S).cat[cat];
  const persKnown = (S, pid) => !!knownSt(S).pl[pid] || !!(TL.Social && TL.Social.known && TL.Social.known(S, pid) >= 2);
  function learnStyle(S, cat) {
    if (!CATS[cat] || styleKnown(S, cat)) return null;
    knownSt(S).cat[cat] = true;
    const C = CATS[cat], up = [], dn = [];
    for (const k of EARS) { if (C.aud[k] > 0.4) up.push(AUD[k]); else if (C.aud[k] < -0.4) dn.push(AUD[k]); }
    const a = x => ('a ' + x).replace(/^a el /, 'al ');
    const list = (l, y) => (l.length > 1 ? l.slice(0, -1).join(', ') + ` ${y} ` + l[l.length - 1] : l[0]);
    return `Ya distingues una respuesta ${cat === 'hu' ? 'de humor' : C.n.toLowerCase()}${up.length ? `: suele gustar ${list(up.map(a), 'y')}` : ''}${dn.length ? `${up.length ? ';' : ':'} no tanto ${list(dn.map(a), 'ni')}` : ''}.`;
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
  // Lo que castiga cada tipo de periodista (sale junto a su nombre: cambia lo que conviene hacer cuando te aprieta)
  const REP_R = { serio: 'Comprueba los datos', local: 'Te deja hablar', sensa: 'Retuerce lo que matizas', rival: 'Comprueba los datos y, si cortas, dirá que huyes' };
  /** ¿Comprueba lo que dices? El serio, el del rival y cualquiera que venga a por ti (te guarda rencor). */
  const comprueba = rep => !!rep && (rep.t === 'serio' || rep.t === 'rival' || (rep.g || 0) >= 2);
  const mem = S => S.pressMem || (S.pressMem = {});
  // La repregunta según el tono de lo que has dicho (data/game/prensa/videoclub.js trae más: VC().insiste)
  const FOLLOW = {
    pol: '¿Está acusando directamente al árbitro?', dur: '¿Eso va por alguien en concreto?', amb: '¿Y si no lo consigue? ¿Se iría?',
    pro: '¿No es demasiado blando con los suyos?', hum: '¿No le preocupa parecer débil ante el vestuario?',
    tec: 'Eso suena a excusa de pizarra. ¿Y la actitud?', hu: '¿Le parece momento para bromas?' };
  // La de arriba habla del árbitro: si tu polémica iba de otra cosa, se pregunta así
  const FOLLOW_POL = ['Eso va a traer cola. ¿Lo mantiene?', '¿Es consciente de lo que acaba de decir?', 'Lo voy a publicar tal cual. ¿Seguro?'];
  // Si defiendes a todo el equipo y alguien la lió, la repregunta va directa a esa persona
  const FOLLOW_PRO = ['¿Todos? ¿También {malo}?', '¿Mete a {malo} en ese saco?', 'Entonces {malo} hizo un gran partido, ¿no?'];
  // Quien te acompaña: su carácter decide qué pasa si le pasas el micro cuando te aprietan (una vez por rueda de prensa)
  const PERS = {
    lider: { n: 'Líder', d: 'Si le pasas el micro, remata tu frase y nadie le discute. El vestuario lo agradece.' },
    profesional: { n: 'Profesional', d: 'Si le pasas el micro, remata tu frase sin que la pillen y calma la sala.' },
    bromista: { n: 'Bromista', d: 'Si le pasas el micro, cierra el tema con un chiste: tu frase no cuenta, pero la grada se ríe.' },
    bocazas: { n: 'Bocazas', d: 'Si le pasas el micro, lo grita más alto que tú. A la grada le encanta; al presidente, no.' },
    timido: { n: 'Tímido', d: 'Si la pregunta va de lo suyo, se gana a los tres. Si no, se queda en blanco.' }
  };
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

  // ------------------------------------------------------------ El acta: lo que de verdad pasó
  // Las preguntas del partido: ahí lo que dices se puede comprobar. En las del club casi todo son opiniones.
  const MATCH_Q = new Set(['win', 'draw', 'loss', 'thrash', 'lateLost', 'lateWin', 'comeback', 'bigMiss', 'clean', 'tactic', 'noSubs', 'subGoal', 'protest', 'coachRed', 'refNoProtest', 'red']);
  const REF_Q = new Set(['protest', 'coachRed', 'refNoProtest', 'red', 'loss', 'thrash', 'lateLost', 'draw']);
  const GRUPO_Q = new Set(['win', 'draw', 'loss', 'thrash', 'lateLost', 'lateWin', 'comeback', 'bigMiss', 'clean', 'tactic', 'noSubs']);   // preguntan por el equipo entero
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
  const shotsOf = c => { const s = c.m && c.m.stats && c.m.stats.shots; return Array.isArray(s) && s.every(Number.isFinite) ? [s[c.me], s[1 - c.me]] : null; };
  /** Los últimos resultados de liga, con el de hoy al final si ha sido de liga (esté ya sumado o no). */
  function serie(c) {
    const S = c.S, out = [], T = c.m && c.m.teams, me = S.user;
    for (let w = 0; w < Math.min(S.week + 1, S.fixtures.length); w++) for (const f of S.fixtures[w] || []) {
      if (f[2] < 0 || (f[0] !== me && f[1] !== me) || (T && !c.cup && f[0] === T[0].club && f[1] === T[1].club)) continue;
      const d = f[0] === me ? f[2] - f[3] : f[3] - f[2];
      out.push(d > 0 ? 'V' : d < 0 ? 'D' : 'E');
    }
    if (c.m) out.push(c.diff > 0 ? 'V' : c.diff < 0 ? 'D' : 'E');
    return out;
  }
  const NUM_W = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  /** La racha, en palabras, y si respalda a quien promete cosas. */
  function rachaDe(c) {
    const L = serie(c), last = L[L.length - 1];
    if (!L.length) return { t: 'Todo por empezar', q: 'todo por demostrar', ok: null };
    let n = 0; for (let i = L.length - 1; i >= 0 && L[i] === last; i--) n++;
    const l3 = L.slice(-3), w = l3.filter(x => x === 'V').length, d = l3.filter(x => x === 'D').length;
    const W = { V: ['una victoria', 'victorias seguidas'], E: ['un empate', 'empates seguidos'], D: ['una derrota encima', 'derrotas seguidas'] }[last];
    let sin = 0; for (let i = L.length - 1; i >= 0 && L[i] !== 'V'; i--) sin++;
    const q = n >= 2 ? `${NUM_W[n] || n} ${W[1]}` : sin >= 3 ? `${NUM_W[sin] || sin} partidos sin ganar`.replace(/^una /, 'un ')
      : L.length >= 3 && w ? `${NUM_W[w]} ${w === 1 ? 'victoria' : 'victorias'} en los tres últimos` : W[0];
    const ok = w >= 2 || (last === 'V' && L.length < 3) ? true : d >= 2 || last === 'D' || sin >= 3 ? false : null;
    return { t: q.charAt(0).toUpperCase() + q.slice(1), q, ok };
  }
  /** Los datos a la vista. Con ellos se sabe si lo que vas a decir se sostiene. */
  function acta(c) {
    const S = c.S, out = [], add = (k, ic, t, x) => out.push({ k, ic, t, x: x || '' }), nm = p => S.players[p].short;
    const r = rachaDe(c);
    if (c.pre) {
      const b = c.pre, F = c.flags || {};
      if (b.pm && b.po) add('tabla', 'chart', `Vais ${b.pm}.º y ${F.home ? 'vienen' : 'visitáis a'} ${F.home ? `los del ${b.po}.º puesto` : `los del ${b.po}.º`}`);
      else add('tabla', 'trophy', b.label || 'Copa');
      add('racha', 'fire', r.t, r.ok === true ? 'up' : r.ok === false ? 'dn' : '');
      if (F.revenge) add('ida', 'swords', 'La última vez os pasaron por encima', 'dn');
      return out;
    }
    add('marca', 'ball', c.diff > 0 ? `Ganado ${c.gf}-${c.ga}` : c.diff < 0 ? `Perdido ${c.gf}-${c.ga}` : `Empate ${c.gf}-${c.ga}`, c.diff > 0 ? 'up' : c.diff < 0 ? 'dn' : '');
    const sh = shotsOf(c); if (sh) add('tiros', 'target', `Tiros: ${sh[0]} por ${sh[1]}`, sh[0] >= sh[1] ? 'up' : 'dn');
    const e = errPid(c);
    add('malo', e == null ? 'check' : 'warn', e == null ? 'Nadie desentonó' : e === c.penMiss ? `Penalti fallado: ${nm(e)}` : e === c.og ? `Gol en propia: ${nm(e)}`
      : c.reds && e === c.reds[0] ? `Roja: ${nm(e)}` : `Mal día: ${nm(e)}`, e == null ? 'up' : 'dn');
    const n = (c.refMine || []).length;
    add('sinpol', 'whistle', n ? (n === 1 ? 'Un error arbitral en contra' : 'Errores arbitrales en contra') : 'Sin polémica arbitral', n ? 'dn' : '');
    add('racha', 'fire', r.t, r.ok === true ? 'up' : r.ok === false ? 'dn' : '');
    return out;
  }
  // Qué dato del acta mira quien comprueba, según lo que no casa
  const DATO_CHIP = { tiros: 'tiros', malo: 'malo', ganado: 'marca', perdido: 'marca', sinpol: 'sinpol', racha: 'racha' };
  /** ¿Se sostiene lo que dices con este tono? ok: true sí · false no (k: con qué dato te pillan) · null es una opinión. */
  function sostiene(cat, q, c) {
    const onM = !c.pre && MATCH_Q.has(q.id);
    if (cat === 'hum') return { ok: onM || c.pre ? true : null };
    if (cat === 'amb') return { ok: rachaDe(c).ok, k: 'racha' };
    if (cat === 'tec' && c.pre) return { ok: true };
    if (!onM) return { ok: null };
    if (cat === 'tec') { const s = shotsOf(c); return s ? { ok: s[0] >= s[1] || (c.tactic && c.diff >= 0), k: 'tiros' } : { ok: null }; }
    if (cat === 'pro') return GRUPO_Q.has(q.id) ? { ok: errPid(c) == null, k: 'malo' } : { ok: null };
    if (cat === 'dur') return { ok: c.diff <= 0 || errPid(c) != null, k: 'ganado' };
    if (cat === 'pol') return { ok: (c.refMine || []).length > 0, k: 'sinpol' };
    if (cat === 'hu') return { ok: c.diff >= 0, k: 'perdido' };
    return { ok: null };
  }

  // ------------------------------------------------------------ Las reglas (sin tocar nada: las usan la sala y el reparto)
  const sgn = (v, a, b) => (v == null ? 0 : v >= a ? 1 : v <= -b ? -1 : 0);
  /** Lo que mueve en cada uno una respuesta de este tono a esta pregunta: el tono según el día y lo que dice de verdad. */
  function valor(cat, q, c, fx) {
    const id = q.id, key = c.pre ? 'pre' : !MATCH_Q.has(id) ? 'gen' : c.diff <= -3 ? 'thrash' : c.diff < 0 ? 'loss' : c.diff === 0 ? 'draw' : 'win';
    const b = OYE[key][cat] || [0, 0, 0], f = fx || {}, S = c.S;
    const v = { vest: b[0] + sgn(f.team, 1.5, 1.5), dir: b[1] + sgn(f.board, 1.2, 1.2), afi: b[2] + sgn(f.fans, 0.005, 0.003) };
    if (cat === 'pol' && REF_Q.has(id) && (c.refMine || []).length) v.vest += 1;
    if (cat === 'dur' && lv(S, 'se_puno')) v.vest = Math.max(-1, v.vest);   // Tu sello: Puño de hierro
    if ((cat === 'hu' || cat === 'amb') && lv(S, 'se_show')) v.afi += 1;   // Tu sello: Showman
    for (const k of EARS) v[k] = U.clamp(v[k], -2, 2);
    return v;
  }
  /** Los tonos con los que se puede contestar a esta pregunta (con frase escrita) y lo que hace cada uno. */
  function tonosDe(q, c) {
    const S = c.S, raw = {}, CQ = (CAR().q || {})[q.id] || {}, PE = TL.Persona;
    try { q.o(c).filter(o => !o.need || lv(S, o.need[0]) >= o.need[1]).forEach((o, i) => { const k = catOf(o); if (k !== 'eva' && (!raw[k] || (o.need && !raw[k].o.need))) raw[k] = { o, i }; }); } catch (e) { /* sin respuestas de serie */ }
    let L = TONOS.filter(k => raw[k] || (CQ[k] && CQ[k].length));
    if (SERIO_Q.has(q.id)) L = L.filter(k => k !== 'hu');
    if (L.length < 3) L = L.concat(TONOS.filter(k => !L.includes(k) && !(k === 'hu' && SERIO_Q.has(q.id)))).slice(0, 4);
    return L.map(k => {
      const fx = raw[k] ? raw[k].o.fx : styleFx(k, q.id), pm = PE ? PE.costMod(S, k) : 0;
      let w = raw[k] ? 2 : 1;
      if (pm < 0) w *= 2.5; else if (pm > 0) w *= 0.4;   // se te ocurre lo que va contigo
      if (k === 'hu' && c.diff < 0 && !c.pre) w *= 0.25;
      if (k === 'pol' && !c.pre && MATCH_Q.has(q.id) && !(c.refMine || []).length) w *= 0.6;
      if ((k === 'hu' || k === 'amb') && lv(S, 'se_show')) w *= 1.8;
      if (k === 'dur' && lv(S, 'se_puno')) w *= 1.8;
      return Object.assign({ cat: k, i: raw[k] ? raw[k].i : -1, v: valor(k, q, c, fx), w }, sostiene(k, q, c));
    });
  }
  /** Lo que pasa si, apretado, lo mantienes (m), lo matizas (z) o cortas (c). sk: lo que te guardas de tus habilidades. */
  function mueve(o, how, rep, sk) {
    const r = { d: { vest: 0, dir: 0, afi: 0 }, t: 0, dice: false, pillado: false, torcido: false, firme: false, frio: false, libre: false, how };
    const chk = comprueba(rep);
    if (how === 'm') {
      if (chk && o.ok === false && sk && sk.frio) { r.frio = true; for (const k of EARS) r.d[k] = Math.trunc(o.v[k] / 2); return r; }   // Mente fría: rectificas a tiempo
      if (chk && o.ok === false) { r.pillado = true; r.t = 1; for (const k of EARS) r.d[k] = -1; return r; }
      for (const k of EARS) r.d[k] = o.v[k];
      r.dice = true;
      if (chk && o.ok === true) { r.firme = true; r.t = -1; }
    } else if (how === 'z') {
      for (const k of EARS) r.d[k] = Math.trunc(o.v[k] / 2);
      if (rep && rep.t === 'sensa') { r.torcido = true; r.d.dir -= 1; r.d.vest -= 1; }
    } else {
      if (sk && (sk.goma || sk.libre)) r.libre = true; else r.t = 1;
      if (rep && rep.t === 'rival') r.d.afi -= 1;
    }
    return r;
  }
  /** Lo que hace quien te acompaña si le pasas el micro. */
  function mueveMic(o, pers, rep, prota) {
    const r = { d: { vest: 0, dir: 0, afi: 0 }, t: 0, dice: false, pillado: false, torcido: false, firme: false, how: 'mic', pers };
    const todo = () => { for (const k of EARS) r.d[k] = o.v[k]; r.dice = true; };
    if (pers === 'timido') { if (prota) { for (const k of EARS) r.d[k] = 1; r.t = -1; r.dice = true; } else { r.t = 1; r.blanco = true; } return r; }
    if (pers === 'bromista') { r.d.afi = 1; r.t = rep && rep.t === 'serio' ? 0 : -1; return r; }
    todo();
    if (pers === 'lider') r.d.vest = Math.min(2, r.d.vest + 1);
    else if (pers === 'bocazas') { r.d.afi = Math.min(2, r.d.afi + 1); r.d.dir = Math.max(-2, r.d.dir - 1); }
    else r.t = -1;
    return r;
  }
  /** Cómo queda un encargo tras una respuesta: 0 pendiente · 1 cumplido · -1 roto. */
  function encargoTras(E, st, cat, r) {
    if (!E || st !== 0) return st;
    if (E.si) return r.dice && E.si.includes(cat) ? 1 : 0;
    if (E.no) return (r.dice || r.pillado) && E.no.includes(cat) ? -1 : 0;
    if (E.regla === 'corte') return r.how === 'c' ? -1 : 0;
    if (E.regla === 'pillado') return r.pillado ? -1 : 0;
    return 0;
  }
  // Los números del equilibrio: lo que pesa un encargo cumplido, uno de «no hagas» que has respetado, uno roto y uno que
  // has dejado sin hacer; desde cuánto alguien se va contento o enfadado; y la parte de las maneras de jugar que deja a
  // los tres contentos (es lo que busca el reparto: que se pueda, pero que haya que encontrarla)
  const PT = { bien: 2, guarda: 1, roto: -2, falta: -1, contento: 3, enfado: -2, meta: 0.004 };
  /** Cómo está de contento: lo que ha oído y su encargo (los de «no hagas» cuentan mientras no los rompas). */
  const animo = (m, E, st) => m + (st > 0 ? PT.bien : st < 0 ? PT.roto : !E ? 0 : E.si ? PT.falta : PT.guarda);

  // ------------------------------------------------------------ El reparto: qué te piden y qué se te ocurre contestar
  /** Un encargo por persona, según lo que ha pasado. Los del último día salen menos. */
  function sorteaEncargos(S, c) {
    const D = OID().encargos || {}, out = {}, last = S.prensaEnc || {};
    for (const k of EARS) {
      const L = (D[EAR_WHO[k]] || []).filter(e => (c.pre ? e.prev && (e.prev === 1 || when(c, e.cuando, PFLAGS)) : e.prev !== 2 && when(c, e.cuando)));
      const ws = L.map(e => (last[k] === e.id ? 0.15 : 1) * (e.id === 'c_arbi' ? 2 : 1));
      let r = Math.random() * ws.reduce((a, b) => a + b, 0), i = 0;
      for (; i < L.length - 1; i++) { r -= ws[i]; if (r <= 0) break; }
      out[k] = L[i] || null;
    }
    return out;
  }
  function muestra(P, n) {
    const L = P.slice(), out = [];
    while (L.length && out.length < n) {
      let r = Math.random() * L.reduce((a, x) => a + x.w, 0), i = 0;
      for (; i < L.length - 1; i++) { r -= L[i].w; if (r <= 0) break; }
      out.push(L.splice(i, 1)[0]);
    }
    return out;
  }
  /** De todas las maneras de jugar esta rueda de prensa, cuántas dejan contentos a los tres y a dos. */
  function cuenta(OP, E, tMax, sk) {
    const mult = OP.map((_, i) => OP.slice(i).reduce((a, q) => a * q.L.length * 3, 1)).concat(1);
    let tot = 0, tres = 0, dos = 0;
    const rec = (i, a, b, d, s1, s2, s3, t, s) => {
      if (t >= tMax) { tot += mult[i]; return; }
      if (i === OP.length) { const n = (animo(a, E.vest, s1) >= PT.contento) + (animo(b, E.dir, s2) >= PT.contento) + (animo(d, E.afi, s3) >= PT.contento); tot++; if (n === 3) tres++; if (n >= 2) dos++; return; }
      for (const o of OP[i].L) for (const h of ['m', 'z', 'c']) {
        const r = mueve(o, h, OP[i].rep, s);
        rec(i + 1, a + r.d.vest, b + r.d.dir, d + r.d.afi, encargoTras(E.vest, s1, o.cat, r), encargoTras(E.dir, s2, o.cat, r), encargoTras(E.afi, s3, o.cat, r),
          Math.max(0, t + r.t), r.frio || r.libre ? { frio: s.frio && !r.frio, libre: s.libre && !r.libre, goma: s.goma } : s);
      }
    };
    rec(0, 0, 0, 0, 0, 0, 0, 0, sk);
    return { tres: tres / (tot || 1), dos: dos / (tot || 1) };
  }
  /** ¿Hay una respuesta que gana a todas las demás en los tres? Entonces no hay nada que decidir. */
  const domina = L => L.some(a => L.every(b => a === b || EARS.every(k => a.v[k] >= b.v[k])));
  /** Reparte encargos y respuestas buscando que haya dilema: contentar a los tres se puede, pero pocas veces a la primera. */
  function reparte(S, c) {
    const n = 3 + (lv(S, 'pre1') >= 2 ? 1 : 0), P = R.qs.map((q, k) => (R.heads[k].postura ? null : tonosDe(q, c)));
    const sk = { frio: lv(S, 'pre4') >= 3, libre: lv(S, 'pre4') >= 2, goma: !!lv(S, 'se_goma') };
    let best = null;
    for (let i = 0; i < (best && best.cnt.tres ? 48 : 120); i++) {
      const E = sorteaEncargos(S, c), L = P.map(p => (p ? muestra(p, n) : null));
      const OP = L.map((x, k) => (x ? { L: x, rep: R.reps[k] } : null)).filter(Boolean);
      const cnt = cuenta(OP, E, R.tMax, sk), use = {};
      let sc = cnt.tres ? -Math.abs(Math.log(cnt.tres / PT.meta)) : -8 + 10 * cnt.dos;
      for (const o of OP) { if (domina(o.L)) sc -= 0.7; for (const x of o.L) use[x.cat] = (use[x.cat] || 0) + 1; }
      for (const k in use) if (use[k] > 2) sc -= 0.4;
      if (!OP.some(o => comprueba(o.rep) && o.L.some(x => x.ok === false))) sc -= 0.8;   // que mirar el acta sirva para algo
      if (!best || sc > best.sc) best = { sc, E, L, cnt };
      if (sc > -0.25) break;
    }
    return best;
  }
  const R = { c: null, qs: [], k: 0, log: {}, timers: [], raf: 0, onDone: null };
  // ---- Voces (animalés) y frases que se escriben: cada frase sale en un solo sitio, a su ritmo, con la voz de quien habla
  const FEM_REP = /^(Marta|Nerea|Lucía|Irene|Sonia|Vero|Ana|Laura|Carmen|Elena|Paula|Sara|Clara|Rosa|Eva|Julia|María|Raquel|Alba|Lola|Pepa|Mari|Carla|Dana)\b/;
  const seedOf = s => { let h = 7; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
  const isFemRep = rep => !!(rep && rep.fem) || FEM_REP.test((rep && rep.n) || '');
  const repVoice = rep => ({ seed: seedOf(rep && rep.n), fem: isFemRep(rep) });
  const plVoice = p => ({ pid: p ? p.id : 7, fem: !!(R.c && R.c.S.gender === 'F') });
  const $ = s => document.querySelector('#prensa ' + s);
  const el = id => document.getElementById(id);
  /** Escribe el texto letra a letra con la voz de quien habla y moviendo su boca. Tocar el panel lo termina de golpe. */
  function typeIn(el, text, who, done, face) {
    text = String(text || '');
    if (!el) { if (done) done(); return; }
    if (R.typingFin) R.typingFin();
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const B = TL.SFX && TL.SFX.babble && TL.SFX.on && TL.SFX.on() ? TL.SFX.babble : null;
    if (reduced || !text) { el.textContent = text; if (done) done(); return; }
    const voice = B ? B.typer(text, who) : null;
    const tok = {};
    let i = 0;
    const fin = () => { if (R.typing !== tok) return; R.typing = null; R.typingFin = null; el.textContent = text; el.classList.remove('typing'); if (face) face.stop(); if (done) done(); };
    R.typing = tok; R.typingFin = fin;
    el.textContent = ''; el.classList.add('typing');
    el.addEventListener('tl:fin', fin, { once: true });   // el Profe lo señala: se completa de golpe
    const tick = () => {
      if (R.typing !== tok) return;
      if (!el.isConnected) { R.typing = null; R.typingFin = null; return; }
      if (TL.Mentor && TL.Mentor.hold(tick)) return;   // mientras habla el Profe, la frase espera
      i++; el.textContent = text.slice(0, i);
      const ch = text[i - 1];
      if (voice) voice(i - 1);
      if (face) face.say(ch);
      if (i < text.length) R.timers.push(setTimeout(tick, /[.!?…]/.test(ch) ? 150 : /[,;:]/.test(ch) ? 80 : 20)); else fin();
    };
    tick();
  }
  /** Lo siguiente llega cuando tú quieras: botón al pie. */
  function waitNext(fn, label) {
    const as = $('.pr-as');
    if (!as) { fn(); return; }
    R.goNext = fn;
    as.insertAdjacentHTML('beforeend', `<button class="btn primary block pr-go" data-act="pr-go">${esc(label || 'Siguiente')}</button>`);
    const b = as.querySelector('.pr-go');
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  A['pr-go'] = () => { const f = R.goNext; R.goNext = null; if (R.typingFin) R.typingFin(); if (f) f(); };

  // ---- Las caras: todos los que hablan tienen la suya y mueven la boca al hablar
  const faceHtml = (who, cls) => (TL.Gente ? TL.Gente.face(who, cls) : '');
  const faceIn = s => { const f = $(s + ' .gf'); return f && f._face ? f._face : null; };
  const mountFaces = root => { if (UI.mountFaces) UI.mountFaces(root); };
  const REP_COL = { serio: [52, 60, 74], local: [70, 92, 62], sensa: [128, 44, 66], rival: [122, 84, 40] };
  const repWho = rep => (TL.Gente ? TL.Gente.other({ name: rep.n, g: isFemRep(rep) ? 'F' : 'M', shirt: REP_COL[rep.t] || [60, 64, 70] }) : '');
  /** Tu cara en la mesa: la que te hiciste con la cámara, si la tienes; si no, una que sale de tu nombre. */
  function meHtml(S) {
    if (S.face && TL.Face) return TL.Face.html(S.face, 'pr-myface');
    return TL.Gente ? faceHtml(TL.Gente.other({ name: S.manager || 'Míster', g: S.mgrG || 'M', shirt: [38, 46, 58] })) : '';
  }
  /** La boca de tu cara de cámara: dos dibujos, cerrada y abierta. */
  function myFace(S) {
    const cv = $('.pr-c canvas.pr-myface');
    if (!cv || !S.face) return faceIn('.pr-c');
    let op = false, n = 0;
    return { say: ch => { const o = /[aeiouáéíóú]/i.test(ch); if (n++ % 3 === 0 && o !== op) { op = o; TL.Face.draw(cv, S.face, op); } }, stop: () => { op = false; TL.Face.draw(cv, S.face, false); } };
  }

  function open(S, m, me, onDone) {
    affairMaybe(S);
    const c = context(S, m, me);
    if (m && m.cup) cobraPromesa(S, c.opp && c.opp.id, c.diff);
    stage(S, c, questions(c), onDone, null);
  }
  /** Monta la sala: la de después del partido o la previa (pre = el porqué del partido grande). */
  function stage(S, c, qs, onDone, pre) {
    R.c = c; R.qs = qs; R.k = 0; R.log = {}; R.onDone = onDone || null; R.pre = pre ? { big: pre, own: 0, riv: 0 } : null;
    R.muleUsed = false; R.over = false; R.sfHead = null; R.sfUsed = false; R.sfK = null; R.nuked = null; R.nickUsed = false; R.walk = false; R.ban = false;
    R.comp = null; R.mic = 0; R.micUsed = false; R.recalled = false; R.recuerdo = null; R.raroSeen = []; R.torcidos = 0; R.pillados = 0; R.promesa = null; R.cineNow = false;
    R.phase = 'antes'; R.o = null; R.sube = 0;
    for (const k in c.feed || {}) c.feed[k].asked = true;
    if (!R.qs.length) { if (onDone) onDone(); return; }
    // La sala: empieza tranquila y aguanta tres sustos (uno más con Don de gentes)
    R.t = 0; R.tMax = 3 + (lv(S, 'pre1') >= 1 ? 1 : 0);
    R.sk = { frio: lv(S, 'pre4') >= 3, libre: lv(S, 'pre4') >= 2, goma: !!lv(S, 'se_goma') };   // Mente fría y el sello Muro de goma
    R.otra = lv(S, 'pre5');
    R.heads = R.qs.map((q, k) => headFor(q, c, k)); R.hi = 0;
    R.reps = []; R.qs.forEach(() => R.reps.push(reporter(null, R.reps))); castFijo();
    if (lv(S, 'pre1') >= 3) R.reps.forEach(r => { r.g = 0; });   // Don de gentes: nadie te guarda rencor
    castComprueba(); castRaro();
    const d = reparte(S, c);
    R.deal = d;
    S.prensaEnc = {}; R.ears = {};
    for (const k of EARS) {
      const a = TL.Gente && TL.Gente.actor(S, EAR_WHO[k]), e = d.E[k];
      R.ears[k] = { k, who: EAR_WHO[k], n: a ? a.short : AUD[k], m: 0, st: 0, e };
      if (e) S.prensaEnc[k] = e.id;
    }
    candidates();
    const club = S.clubs[S.user], [c1, c2] = U.colorsOf(club);
    R.cols = [c1, c2];
    const jp = TL.Gente ? TL.Gente.other({ name: 'Prensa ' + club.name, g: seedOf(club.name) % 2 ? 'F' : 'M', shirt: [30, 36, 44] }) : '';
    const root = document.createElement('div');
    root.id = 'prensa'; root.className = 'prensa' + (pre ? ' previa' : ''); root.dataset.mundo = 'uva';
    root.innerHTML = `<div class="pr-iz"><div class="pr-stage" style="--c1:${c1};--c2:${c2}">
        <img class="pr-bg" src="assets/prensa/sala.webp" alt="">
        <canvas class="pr-wall"></canvas>
        <div class="pr-tv"><div class="pr-ad"></div></div>
        <div class="pr-p pr-l" title="Jefe de prensa">${faceHtml(jp)}</div>
        <div class="pr-p pr-c me" title="${esc(S.manager)}">${meHtml(S)}</div>
        <img class="pr-table" src="assets/prensa/mesa.webp" alt="">
        <canvas class="pr-light"></canvas>
        <div class="pr-crowd">${Array.from({ length: 9 }, (_, k) => `<i style="--h:${(k * 47) % 360};--x:${4 + k * 11.5}%;--s:${0.85 + ((k * 37) % 30) / 100}"></i>`).join('')}</div>
        <div class="pr-flash"></div>
        <div class="pr-live"><i></i>${pre ? 'PREVIA · EN DIRECTO' : 'EN DIRECTO'}</div>
        <div class="pr-temp" role="status"></div>
        ${(S.vcMemo && ((S.vcMemo.heme || []).length || (S.vcMemo.citas || []).length)) ? `<button class="pr-vit" data-act="pr-vit" title="Tu vitrina de prensa" aria-label="Tu vitrina de prensa">${TL.ic('trophy')}</button>` : ''}
        <button class="pr-help${!(TL.Mentor && TL.Mentor.on && TL.Mentor.on()) && !((S.prensaStats || {}).n) ? ' pulse' : ''}" data-act="pr-help" title="Cómo va la rueda de prensa" aria-label="Cómo va la rueda de prensa">${TL.ic('question')}</button>
      </div>
      <div class="pr-ears">${EARS.map(earHtml).join('')}</div><div class="pr-acta"></div></div>
      <div class="pr-panel"><div class="pr-q"></div><div class="pr-as"></div></div>`;
    document.body.appendChild(root);
    mountFaces(root);
    if (S.face && TL.Face) TL.Face.mount(root.querySelector('.pr-c'), S.face);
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
    earsPaint(); temp();
    pickCompanion();
  }

  // ---- Los tres que te escuchan: su cara, lo que te han pedido y cómo les va sentando
  function earHtml(k) {
    const E = R.ears[k];
    return `<div class="pe" data-ear="${k}"><span class="pe-f">${faceHtml(E.who, 'sm')}<i class="pe-m" aria-hidden="true"></i></span><b>${esc(E.n.replace(/^Don /, ''))}</b><em class="pe-w"></em><p class="pe-t"></p></div>`;
  }
  const animoDe = E => animo(E.m, E.e, E.st);
  const moodOf = n => (n >= PT.contento + 2 ? [n, 5, 'encantado'] : n >= PT.contento ? [n, 4, 'contento'] : n > PT.enfado ? [n, 3, 'a la espera'] : n >= PT.enfado - 1 ? [n, 2, 'molesto'] : [n, 1, 'furioso']);
  const moodW = (k, md) => (k === 'afi' || (k === 'vest' && R.c.S.gender === 'F') ? md[2].replace(/o$/, 'a') : md[2]);
  const encTxt = E => (E.e ? fill(gfill(E.e.t, R.c), { id: '' }, R.c) : 'Hoy no te pide nada.');
  /** Pone al día las caras. rx: { vest: 'lo que suelta' } mientras reaccionan; dir: hacia dónde va cada uno. */
  function earsPaint(rx, dir) {
    for (const k of EARS) {
      const E = R.ears[k], d = $(`.pe[data-ear="${k}"]`);
      if (!d) continue;
      const md = moodOf(animoDe(E)), v = dir ? dir[k] : 0;
      d.className = `pe m${md[1]}${E.st > 0 ? ' ok' : E.st < 0 ? ' ko' : ''}${v > 0 ? ' up' : v < 0 ? ' dn' : ''}`;
      d.querySelector('.pe-m').innerHTML = TL.ic('face-' + md[1]);
      d.querySelector('.pe-w').textContent = moodW(k, md);
      d.setAttribute('aria-label', `${E.n}, ${moodW(k, md)}. Te pide: ${encTxt(E)}${E.st > 0 ? '. Cumplido' : E.st < 0 ? '. Roto' : ''}`);
      const p = d.querySelector('.pe-t'), t = rx && rx[k];
      p.className = 'pe-t' + (t ? ' rx' : '');
      p.innerHTML = t ? esc(t) : `${E.st ? TL.ic(E.st > 0 ? 'check' : 'x') : ''}${esc(encTxt(E))}`;
    }
  }
  /** Lo que sueltan al oírte (sin cambiar aún nada: falta ver si lo mantienes). */
  function earsReact(d, sign) {
    const D = OID().reac || {}, rx = {};
    for (const k of EARS) {
      const n = d[k], L = n ? (D[EAR_WHO[k]] || {})[(n > 0 ? 'a' : 'b') + Math.min(2, Math.abs(n))] : null;
      if (L && L.length) rx[k] = fill(gfill(L[bagPick(R.c.S, `rx:${k}:${n}`, L.length)], R.c), { id: '' }, R.c);
    }
    earsPaint(rx, sign || d);
  }

  // ---- La temperatura de la sala
  const heat = () => (R.tMax ? 100 * R.t / R.tMax : 0);
  const TEMP = () => (R.t <= 0 ? 'Sala tranquila' : R.t >= R.tMax ? 'Sala en llamas' : R.t === R.tMax - 1 ? 'Sala al límite' : 'Sala tensa');
  function temp() {
    const b = $('.pr-temp'), st = $('.pr-stage');
    if (b) { b.innerHTML = `<span>${TEMP()}</span>${Array.from({ length: R.tMax }, (_, k) => `<i class="${k < R.t ? 'on' : ''}"></i>`).join('')}`; b.classList.toggle('hot', R.t >= R.tMax - 1); }
    if (st) st.classList.toggle('tense', R.t >= R.tMax - 1);
    musicMood();
  }
  function actaPaint(on) {
    const b = $('.pr-acta');
    if (!b) return;
    if (!on) { b.innerHTML = ''; return; }
    const L = acta(R.c);
    b.innerHTML = `<b>${R.pre ? 'La semana' : 'El acta'}</b>${L.map(x => `<span class="ac ${x.x}" data-k="${x.k}">${TL.ic(x.ic)}${esc(x.t)}</span>`).join('')}`;
  }

  // ---- Antes de empezar: lo que te piden y quién te acompaña
  function candidates() {
    const c = R.c, S = c.S, sq = W.squad(S, S.user).filter(p => !(p.inj > 0));
    const notes = (c.m && c.m.lastRatings) || {};
    const cand = [];
    const add = (p, why) => { if (p && !cand.some(x => x.p.id === p.id)) cand.push({ p, why }); };
    if (c.guest != null && !R.pre) add(S.players[c.guest], 'el mejor del partido');
    else add(sq.slice().sort((a, b) => b.ovr - a.ovr)[0], 'la estrella');
    const low = sq.filter(p => notes[p.id] != null).sort((a, b) => notes[a.id] - notes[b.id])[0];
    if (c.diff < 0 && low) add(low, 'tuvo un mal día');
    add(sq.slice().sort((a, b) => (b.age - a.age) || (b.ovr - a.ovr))[0], S.gender === 'F' ? 'la veterana' : 'el veterano');
    const top = lv(S, 'pre3') ? 4 : 3;   // «Rotación mediática»: alguien más donde elegir
    for (let i = 0; i < 9 && cand.length < top; i++) add(pick(sq), 'le apetecía venir');
    const H = S.pressComp || (S.pressComp = {}), now = S.season * 60 + S.week;
    const tired = p => { const h = H[p.id]; return h ? Math.max(0, h.n - Math.floor((now - h.last) / 2)) : 0; };
    R.cand = cand.slice(0, top).map(x => ({ ...x, pers: persOf(S, x.p), times: tired(x.p) }));
    R.candLim = 3 + lv(S, 'pre3');
    return R.cand;
  }
  function pickCompanion() {
    const c = R.c, S = c.S, lim = R.candLim, F = S.gender === 'F';
    const IL = (R.pre ? VC().introPre : VC().intro) || [];
    const hook = IL.length ? IL[bagPick(S, R.pre ? 'vc:introPre' : 'vc:intro', IL.length)] : 'Te juegas la portada de mañana.';
    $('.pr-q').innerHTML = `<small>${R.pre ? esc('Previa · ' + R.pre.big.label) : 'Antes de salir'}</small><b class="pr-ask">¿Quién te acompaña?</b><span class="pr-hook">${esc(hook)}</span>`;
    const as = $('.pr-as');
    as.innerHTML = R.cand.map((x, k) => {
      const no = x.times >= lim, kn = persKnown(S, x.p.id), P = persInfo(S, x.pers);
      const d = no ? `Se niega a volver: está ${F ? 'harta' : 'harto'} de micrófonos.` : x.times >= 1 + lv(S, 'pre3') ? `Ya ha venido mucho: saldrá ${F ? 'quemada' : 'quemado'}.` : kn ? P.d : 'Aún no sabes cómo se maneja ante los micros.';
      return `<button class="btn block pr-comp" data-act="pr-comp" data-k="${k}" ${no ? 'disabled' : ''}>${faceHtml(x.p.id, 'sm')}<span><b>${esc(x.p.short)}</b> <em>${esc(x.why)}${kn ? ` · ${esc(P.n)}` : ''}</em><small>${esc(d)}</small></span></button>`;
    }).join('') + `<button class="btn block ghost pr-comp solo" data-act="pr-comp" data-k="-1"><span><b>Voy ${S.mgrG === 'F' ? 'sola' : 'solo'}</b><small>Sin nadie a quien pasarle el micro, pero a la grada le gusta que des la cara.</small></span></button>`;
    mountFaces(as);
    first('acomp');
  }
  A['pr-comp'] = b => {
    if (R.phase !== 'antes') return;
    const k = +b.dataset.k, S = R.c.S;
    R.comp = k >= 0 ? R.cand[k] : null;
    if (TL.Persona && !R.comp) TL.Persona.signal(S, 'solo');
    if (R.comp) {
      const p = R.comp.p, d = document.createElement('div');
      d.className = 'pr-p pr-r'; d.title = p.name; d.innerHTML = faceHtml(p.id);
      $('.pr-stage').insertBefore(d, $('.pr-table'));
      mountFaces(d);
      R.c.guest = p.id;
      const H = S.pressComp || (S.pressComp = {});
      H[p.id] = { n: (R.comp.times || 0) + 1, last: S.season * 60 + S.week };
      if (R.comp.times >= 1 + lv(S, 'pre3')) R.comp.grumpy = true;
      R.mic = lv(S, 'se_familia') ? 2 : 1;   // Tu sello: Familia
    } else { R.ears.afi.m += 1; earsPaint(null, { afi: 1 }); }
    actaPaint(true);
    ask();
  };

  // ---- El Profe: la primera vez, cada paso cuando toca. El botón de la interrogación lo repite siempre
  function first(id) {
    const S = R.c.S;
    return TL.Unlock && TL.Unlock.first ? TL.Unlock.first(S, 'pr_' + id) : Promise.resolve();
  }
  A['pr-help'] = b => {
    if (!TL.Mentor || !el('prensa') || (TL.Mentor.active && TL.Mentor.active())) return;
    if (b && b.classList) b.classList.remove('pulse');
    const F = (TL.Unlock && TL.Unlock.FIRST) || {}, h = R.heads[R.hi];
    const L = R.over ? F.pr_fin : R.phase === 'antes' ? F.pr_acomp : R.phase === 'aprieta' ? F.pr_aprieta : h && h.postura ? F.pr_postura : F.pr_elige;
    TL.Mentor.say((L || []).map(l => (!l.sel || document.querySelector(l.sel) ? { ...l } : { ...l, sel: undefined })), { dim: true });
  };

  // ---- Los titulares: cada pregunta trae el suyo (data/game/prensa/portada.js)
  const TIT = () => ((window.TL_PRENSA_DB || {}).portada || {}).tit || {};
  const titKey = q => (/^rom/.test(q.id) ? 'rom' : /^aff/.test(q.id) ? 'aff' : q.id);
  /** ¿Pregunta de postura? Tu personalidad, la sociedad o tu vida privada: se contestan de una vez, sin que te aprieten. */
  const isPostura = q => !!(q && (q.persona || q.id === 'soc' || /^(rom|aff)\d/.test(q.id)));
  const pickT = (S, key, L) => (L && L.length ? L[L.length > 1 ? bagPick(S, 'tit:' + key, L.length) : 0] : '');
  function headFor(q, c, k) {
    const S = c.S, key = titKey(q), T = TIT()[key] || TIT().gen || { ellos: ['{yo}, en el punto de mira'], medias: ['{yo} pasa por la sala'], tuyo: ['{yo}: «{cita}»'] };
    const fl = t => fill(gfill(String(t || ''), c), q, c);
    return { id: q.id, postura: isPostura(q), k, ellos: fl(pickT(S, key + ':e', T.ellos)), medias: fl(pickT(S, key + ':m', T.medias)), tuyoT: pickT(S, key + ':t', T.tuyo) || '{yo}: «{cita}»',
      st: 0, hecha: false, cita: '', twist: null, pill: null, loud: 0 };
  }
  /** Tu frase, recortada para un titular: la primera frase, sin comillas y sin pasarse de largo. */
  function citaOf(t) {
    let s = String(t || '').replace(/^[^«]*«|»$/g, '').replace(/^«|»$/g, '').trim();
    const m = s.match(/^(.{12,}?[.!?…])(\s|$)/); if (m) s = m[1];
    if (s.length > 80) s = s.slice(0, 77).replace(/\s+\S*$/, '') + '…';
    return s.replace(/[.]$/, '');
  }
  /** El titular como sale: tuyo (con tu frase), a medias, el suyo, retorcido o el de cuando te pillan. */
  function headText(h) {
    const c = R.c;
    if (h.pill) return h.pill;
    if (h.st >= 2) return fill(gfill(h.tuyoT.replace(/\{cita\}/g, () => h.cita || '…'), c), { id: h.id }, c);
    return h.twist || (h.st === 1 ? h.medias || h.ellos : h.ellos);
  }
  // Lo gordo que es cada tono para una portada
  const RUIDO = { pol: 5, amb: 4, dur: 4, hu: 3, pro: 3, hum: 2.5, tec: 2 };
  // ---- Lo que dice quien te acompaña (data/game/prensa/testimonios.js), según la pregunta, lo que hizo y su carácter
  const TES = () => ((window.TL_PRENSA_DB || {}).testimonios || {});
  const TES_T = { win: 'win', comeback: 'win', clean: 'win', draw: 'draw', loss: 'loss', lateLost: 'loss', bigMiss: 'loss', thrash: 'thrash',
    protest: 'ref', coachRed: 'ref', refNoProtest: 'ref', tactic: 'tac', noSubs: 'tac', inj: 'inj', bolt: 'inj', crowd: 'crowd', fans: 'crowd',
    penMiss: 'penMiss', og: 'og', red: 'red', subGoal: 'subGoal', lateWin: 'lateWin', hat: 'hat', star: 'star', kid: 'kid', signing: 'signing',
    sale: 'club', staff: 'club', sponsorR: 'club', sponsor: 'club', campaign: 'club', next: 'club', board: 'club', season: 'club' };
  function testimony(q, C) {
    const c = R.c, p = C.p, topic = R.pre ? 'pre' : TES_T[q.id] || 'gen', D = TES().tes || {};
    const subj = R.pre ? null : pidOf(q.id, c), prota = subj != null && subj === p.id;
    const L = ((D[topic] || {})[prota ? 'prota' : 'testigo'] || {})[C.pers] || (((D.gen || {}).testigo || {})[C.pers]) || [];
    return { prota, topic, L, subj };
  }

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
  /** Tu frase con guiño, del mismo tono y con el mismo efecto. Más a menudo si pregunta uno del videoclub y si no
   *  tenías nada preparado; nunca en lo serio ni en las frases de tus habilidades. */
  function cineLine(cat, gen) {
    if (!cineOk(R.q)) return null;
    const cine = R.rep && R.rep.cine;
    if (Math.random() >= (gen ? (cine ? 0.6 : 0.25) : (cine ? 0.35 : 0.1))) return null;
    const c = R.c, D = (VC().di || {})[cat];
    if (!D) return null;
    const qid = R.pre ? null : R.q.id, onMatch = MATCH_Q.has(qid), onRef = REF_Q.has(qid);
    const res = R.pre ? 'pre' : !onMatch || c.diff == null ? null : c.diff > 0 ? 'win' : c.diff < 0 ? 'loss' : 'draw';
    const pool = (D.all || []).concat(res && D[res] ? D[res] : [], onRef && D.ref ? D.ref : []);
    if (!pool.length) return null;
    return fill(gfill(pool[bagPick(c.S, 'vc:di:' + cat + ':' + (res || 'x') + (onRef ? 'r' : ''), pool.length)], c), R.q, c);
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
    if (!h || !h.cita || h.postura || h.cita.length < 8) return;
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
  // ------------------------------------------------------------ Una pregunta: eliges, te aprietan y decides
  /** Que alguien de la fila compruebe los datos: si no, mirar el acta no serviría de nada. */
  function castComprueba() {
    const ks = R.qs.map((q, k) => k).filter(k => !R.heads[k].postura);
    if (!ks.length || ks.some(k => comprueba(R.reps[k]))) return;
    const free = ks.filter(k => !R.reps[k].fijo && !(R.reps[k].g >= 2)), used = R.reps.map(r => r.n), L = REPS.filter(r => r[2] === 'serio' && !used.includes(r[0]));
    if (!free.length || !L.length) return;
    const r = pick(L);
    R.reps[pick(free)] = { n: r[0], m: r[1], t: r[2], g: mem(R.c.S)[r[0]] || 0, cine: false, fem: false };
  }
  /** El rodeo del periodista (su chiste, su cita, su entradilla) por un lado y la pregunta de verdad por otro. */
  function parte(t) {
    const L = String(t).split(/(?<=[.!?…»])\s+(?=[¿¡«A-ZÁÉÍÓÚÑ0-9])/);
    let i = L.length;
    while (i > 0 && L[i - 1].includes('¿')) i--;
    const a = L.slice(0, i).join(' ');
    return i === L.length || a.length < 50 ? ['', t] : [a, L.slice(i).join(' ')];
  }
  /** Lo dice: primero el rodeo, en pequeño, y luego la pregunta. */
  function pregunta(t, rep, done) {
    const [a, q] = parte(t), pa = $('.pr-abre'), pq = $('.pr-qt'), f = () => faceIn('.pr-who');
    if (!pq) return;
    pa.textContent = ''; pq.textContent = '';
    if (!a) return typeIn(pq, q, repVoice(rep), done, f());
    typeIn(pa, a, repVoice(rep), () => typeIn(pq, q, repVoice(rep), done, f()), f());
  }
  const repHead = rep => `<small><b>${esc(rep.n)}</b> · ${esc(rep.m)}</small>`;
  const ruleHtml = rep => `<span class="pr-rule t-${rep.t}"><b>${esc(REP_T[rep.t].replace(/^./, m => m.toUpperCase()))}</b> ${esc(rep.g >= 2 && !/^Comprueba/.test(REP_R[rep.t]) ? REP_R[rep.t] + '. Viene a por ti: comprueba los datos' : REP_R[rep.t])}</span>`;
  function ask() {
    const c = R.c, S = c.S;
    if (R.walk) return end();
    const q = R.qs[R.k];
    if (!q) return end();
    const rep = R.reps[R.k], h = R.heads[R.k];
    R.hi = R.k; R.rep = rep; R.q = q; R.o = null; R.cineNow = false;
    let qtxt = qText(q, c);
    const pr = R.k === 0 ? promBack(S) : '', cb = pr || rep.fijo || h.postura ? '' : citaBack(c, q);
    if (pr) qtxt = pr + ' ' + qtxt;
    else if (rep.fijo && cineOk(q)) { const g = fijoLine(rep, c, q); if (g) qtxt = g + ' ' + qtxt; }
    else if (cb) qtxt = cb + ' ' + qtxt;
    else { const vq = cineQ(q, c, rep, qtxt); if (vq) qtxt = vq; }
    const nick = TL.Persona && !q.persona && TL.Persona.nickname(S);
    if (nick && !R.nickUsed && Math.random() < 0.3) { R.nickUsed = true; qtxt = `Míster —o «${nick}», como ya le llaman—: ${qtxt.charAt(0).toLowerCase()}${qtxt.slice(1)}`; }
    if (R.k === 0 && TL.SFX && TL.SFX.mic) TL.SFX.mic();   // empieza: toques al micrófono
    const open = options(S, q, c);
    open.forEach(o => { o.cat = catOf(o); });
    R.open = open;
    R.phase = h.postura ? 'postura' : 'elige';
    R.op = h.postura ? null : R.deal.L[R.k].map(o => dicho(o));
    earsPaint();
    const gif = q.id.startsWith('rom') || q.id.startsWith('aff') ? '<img class="pr-gif" src="assets/almas/gif/flechazo.gif" alt="">' : '';
    $('.pr-q').innerHTML = `<div class="pr-who">${faceHtml(repWho(rep))}<div>${repHead(rep)}${h.postura ? '' : ruleHtml(rep)}<span class="pr-n">${R.k + 1} de ${R.qs.length}</span></div></div>${gif}<p class="pr-abre"></p><p class="pr-qt"></p>`;
    mountFaces($('.pr-q'));
    const as = $('.pr-as'); as.innerHTML = '';
    hands(); flash();
    const go = () => pregunta(qtxt, rep, () => { if (R.raro && R.raroK === R.hi) showRaro(); if (h.postura) renderPostura(); else renderOps(); });
    if (R.k === 0 && R.pre && TL.Unlock && TL.Unlock.first) TL.Unlock.first(S, 'previa').then(go); else go();
    spont(q, h);
  }
  /** La frase de cada tono para esta pregunta, escrita entera: la preparada, la de carisma o una improvisada. */
  function dicho(o) {
    const src = o.i >= 0 ? R.open[o.i] : null;
    let t = src ? src.t : carLine(o.cat), a = src ? Object.assign({}, src) : {};
    if (!t) { t = genLine(o.cat); a.gen = true; }
    const vt = a.need || a.sig ? null : cineLine(o.cat, !src && a.gen); if (vt) { t = vt; a.cine = true; }
    return Object.assign({}, o, { t: String(t).replace(/^«|»$/g, ''), fx: src ? src.fx || {} : styleFx(o.cat, R.q.id), sig: a.sig, pre: src && src.pre ? src.pre : R.pre ? STYLE_PRE[o.cat] : undefined, cine: !!a.cine });
  }
  /** Si en el móvil no cabe todo, la sala cede un poco más de techo (y ya no lo recupera, para que nada baile). */
  function cabe() {
    const r = el('prensa'), n = r ? r.scrollHeight - r.clientHeight : 0;
    if (n > 1 && r.clientWidth <= 480 && (R.sube || 0) < 46) { R.sube = Math.min(46, Math.round($('.pr-stage').offsetHeight * 0.2), (R.sube || 0) + n); r.style.setProperty('--sube', R.sube + 'px'); }
  }
  const chip = o => `<button type="button" class="pr-chip ${o.cls || ''}" data-act="${o.act}" ${o.d ? `data-h="${o.d}"` : ''}>${TL.ic(o.ic)}<b>${esc(o.name)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`;
  const chips = L => (L.length ? `<div class="pr-chips">${L.join('')}</div>` : '');
  // El tono solo se nombra cuando ya lo conoces; antes, se lee
  const tono = cat => (styleKnown(R.c.S, cat) ? `<i class="pr-cat c-${cat}">${CATS[cat].ic} ${esc(CATS[cat].n)}</i>` : '');
  function renderOps() {
    const as = $('.pr-as'), S = R.c.S;
    if (!as) return;
    R.phase = 'elige';
    const L = [];
    if (R.otra > 0) L.push(chip({ act: 'pr-otra', ic: 'undo', name: 'Pensarlo mejor' }));
    if (!R.sfUsed && !R.nuked && R.t < R.tMax - 1 && Object.keys(SFDB()).length && ((S.prensaStats || {}).n || 0) >= 1) L.push(chip({ act: 'pr-sf', ic: 'megaphone', name: 'Sin filtro', cls: 'nuke' }));
    if (R.t >= R.tMax - 1 && !R.nuked && ((S.prensaStats || {}).n || 0) >= 1) L.push(chip({ act: 'pr-nuke', ic: 'bomb', name: 'Salida de tono', cls: 'nuke' }));
    as.innerHTML = R.op.map((o, k) => `<button type="button" class="btn block pr-a${R.op.length > 3 ? ' corta' : ''}" data-act="pr-di" data-k="${k}"><span>${esc(o.t)}</span>${tono(o.cat)}</button>`).join('') + chips(L);
    cabe();
    first('elige');
  }
  A['pr-otra'] = () => {
    if (R.phase !== 'elige' || !(R.otra > 0)) return;
    R.otra--;
    const P = tonosDe(R.q, R.c), had = R.op.map(o => o.cat), n = R.op.length;
    const L = muestra(P.filter(o => !had.includes(o.cat)), n);
    while (L.length < n) L.push(muestra(P.filter(o => !L.some(x => x.cat === o.cat)), 1)[0]);
    R.op = L.filter(Boolean).map(dicho);
    renderOps();
  };
  /** Lo que dices, en grande, mientras lo dices. */
  function meSay(t, done, cls) {
    const as = $('.pr-as');
    if (!as) { if (done) done(); return; }
    as.innerHTML = `<p class="pr-me ${cls || ''}"><b>Tú</b><span class="ps-t"></span></p>`;
    lightPulse(0.5, 0.25, 0.5, 0.35, 1400, [255, 236, 200]);
    bump('.pr-c', 'talk');
    typeIn(as.querySelector('.ps-t'), t, 'me', done, myFace(R.c.S));
  }
  const bump = (s, cls) => { const d = $(s); if (d) { d.classList.remove('talk', 'happy', 'sad', 'nod'); void d.offsetWidth; d.classList.add(cls); } };
  A['pr-di'] = b => {
    const o = R.op && R.op[+b.dataset.k];
    if (R.phase !== 'elige' || !o) return;
    R.phase = 'dice'; R.o = o; R.cineNow = o.cine;
    if (TL.SFX && TL.SFX.click) TL.SFX.click();
    R.learn = learnStyle(R.c.S, o.cat);
    meSay(o.t, () => {
      earsReact(o.v);
      const s = o.v.vest + o.v.dir + o.v.afi;
      react(rxMix(o.cat === 'hu' || o.cine ? 'funny' : s >= 2 ? 'good' : s <= -2 ? 'bad' : 'meh'), 2); burst(2);
      R.timers.push(setTimeout(() => aprietaYa(o), 350));
    });
  };
  /** El periodista insiste. Ahora ya sabes cómo ha sentado: ¿lo mantienes, lo matizas o cortas? */
  function aprietaYa(o) {
    const S = R.c.S, c = R.c, rep = R.rep, refQ = o.cat !== 'pol' || (!R.pre && REF_Q.has(R.q.id) && (R.q.id !== 'draw' || c.refMine.length));
    const IV = refQ ? (VC().insiste || {})[o.cat] || [] : [];
    const ep = o.cat === 'pro' && !R.pre && GRUPO_Q.has(R.q.id) ? errPid(c) : null;
    const fq = ep != null && Math.random() < 0.7 ? FOLLOW_PRO[bagPick(S, 'ins:pro2', FOLLOW_PRO.length)].replace(/\{malo\}/g, () => S.players[ep].short)
      : !refQ ? FOLLOW_POL[bagPick(S, 'ins:pol2', FOLLOW_POL.length)]
      : IV.length && cineOk(R.q) && Math.random() < 0.6 ? fill(gfill(IV[bagPick(S, 'vc:ins:' + o.cat, IV.length)], c), R.q, c) : FOLLOW[o.cat];
    const D = (OID().aprieta || {})[o.cat] || {}, ln = h => { const L = D[h] || ['…']; return fill(gfill(L[bagPick(S, `ap:${o.cat}:${h}`, L.length)], c), R.q, c); };
    R.ap = { m: ln('m'), z: ln('z'), c: ln('c') };
    const as = $('.pr-as');
    if (!as) return;
    as.innerHTML = `<p class="pr-me dim"><b>Tú</b><span>${esc(o.t)}</span></p>`;
    pregunta(fq, rep, () => {
      const last = R.t + 1 >= R.tMax, chk = comprueba(rep);
      const hint = { m: chk ? 'Cuenta entero. Comprueba los datos.' : 'Cuenta entero y puede ir a portada.', z: rep.t === 'sensa' ? 'Cuenta la mitad. Lo va a retorcer.' : 'Cuenta la mitad.',
        c: R.sk.goma ? 'No cuenta, y a ti te rebota.' : R.sk.libre ? 'No cuenta. Por una vez, no pasa nada.' : last ? 'No cuenta, y la sala estalla.' : rep.t === 'rival' ? 'No cuenta, la sala se tensa y dirá que huyes.' : 'No cuenta y la sala se tensa.' };
      const row = (h, ic, n) => `<button type="button" class="btn block pr-a pr-ap ${h}" data-act="pr-ap" data-h="${h}"><b>${TL.ic(ic)}${n} <small>${hint[h]}</small></b><span>${esc(R.ap[h])}</span></button>`;
      const L = [];
      if (R.mic > 0 && R.comp) L.push(chip({ act: 'pr-mic', ic: 'mic', name: 'Pasar el micro', sub: R.comp.p.short, cls: 'joker' }));
      if (!R.muleUsed) L.push(muleOf(S) ? chip({ act: 'pr-mule', ic: 'speech', name: 'Tu muletilla', cls: 'mule' }) : chip({ act: 'pr-mule-new', ic: 'speech', name: 'Inventar una muletilla', cls: 'mule' }));
      as.insertAdjacentHTML('beforeend', row('m', 'comillas', 'Mantenerlo') + row('z', 'scales', 'Matizar') + row('c', 'hand', 'Cortar') + chips(L));
      if (lv(S, 'pre4') >= 1 && o.k && o.ok != null) { const x = $(`.pr-acta .ac[data-k="${DATO_CHIP[o.k]}"]`); if (x) x.classList.add('luz'); }   // Mente fría: se te va la vista al dato que importa
      R.phase = 'aprieta';
      cabe();
      first('aprieta');
    });
  }
  A['pr-ap'] = b => {
    if (R.phase !== 'aprieta') return;
    const how = b.dataset.h, o = R.o, r = mueve(o, how, R.rep, R.sk);
    if (r.frio) R.sk.frio = false;
    if (r.libre) R.sk.libre = false;
    R.phase = 'dice';
    // Mente fría: ibas a mantener algo que no casa y rectificas a tiempo
    meSay(r.frio ? R.ap.z : R.ap[how], () => cierra(o, r));
  };
  const escala = (fx, k) => { const f = {}; for (const x of ['team', 'board', 'fans']) if (fx[x]) f[x] = fx[x] * k; if (fx.pl) f.pl = [fx.pl[0], fx.pl[1] * k]; if (k >= 1) { if (fx.fine) f.fine = fx.fine; if (fx.rival) { f.rival = fx.rival; f.rivalClub = fx.rivalClub; } } return f; };
  /** Se cierra la pregunta: caras, sala, efectos fuera y el titular de mañana. */
  function cierra(o, r, x) {
    x = x || {};
    const S = R.c.S, c = R.c, rep = R.rep, h = R.heads[R.hi], D = OID(), PE = TL.Persona, roto = {};
    if (R.pre && r.dice && c.S.clubs[R.c.opp.id] && o.pre) { R.pre.own += o.pre.own || 0; R.pre.riv += o.pre.rival || 0; }
    for (const k of EARS) {
      const E = R.ears[k], st = encargoTras(E.e, E.st, o.cat, r);
      if (st !== E.st) { roto[k] = st; E.st = st; }
      E.m += r.d[k];
    }
    R.t = U.clamp(R.t + r.t, 0, R.tMax);
    // Fuera de la sala: lo que mantienes, entero; lo que matizas, la mitad
    const fx = o.fx || {};
    if (r.dice) apply(S, escala(fx, 1), R.log); else if (r.how === 'z' || r.frio) apply(S, escala(fx, 0.5), R.log);
    // El titular
    h.hecha = true;
    const who = x.by;
    if (r.pillado) {
      R.pillados++;
      const dt = (D.datos || {})[o.k] || {}; h.pill = fill(gfill(pick(dt.h || ['{yo}, en evidencia']), c), R.q, c); h.st = 0; h.loud = 7;
    } else if (r.dice || x.cita) {
      h.st = 2; h.cita = citaOf(x.cita || o.t); h.loud = (x.loud || RUIDO[o.cat] || 2) + (rep.t === 'sensa' ? 1 : rep.t === 'local' ? -1 : 0) + Math.random() * 0.8;
      if (who) h.tuyoT = pick(['{quien}: «{cita}»', '{quien} se moja por {yo}: «{cita}»', '{quien} habla claro: «{cita}»']).replace(/\{quien\}/g, who);
      else noteCita(S, h, {});
    } else if (r.how === 'z' || r.frio) { h.st = 1; h.loud = 1; } else { h.st = 0; h.loud = 0.5; }
    if (r.torcido) torcer(h, o);
    // Tu promesa, para el próximo partido
    if (r.dice && o.cat === 'amb' && !who && c.next) R.promesa = { club: c.next.id, n: c.next.short || c.next.name, t: citaOf(o.t), s: S.season, w: S.week, hoy: !!R.pre };
    // La memoria del periodista y tu personalidad
    const M = mem(S); if (rep.n) M[rep.n] = U.clamp((M[rep.n] || 0) + (r.how === 'c' && !r.libre ? 1 : r.dice ? -1 : 0), -2, 3);
    if (PE && !who) { if (r.how === 'c') PE.signal(S, 'estilo:eva', 0.7); else if (r.how !== 'mule') { PE.signal(S, 'estilo:' + o.cat, r.how === 'z' ? 0.4 : 1); if (o.sig && r.how === 'm') PE.signal(S, o.sig); } }
    luego(r, roto, x);
  }
  /** Lo que se ve después: las caras, lo que dice el periodista y el siguiente paso. */
  function luego(r, roto, x) {
    x = x || {};
    const S = R.c.S, c = R.c, D = OID(), h = R.heads[R.hi], rep = R.rep, o = R.o || {}, as = $('.pr-as');
    if (!as) return;
    const rx = {};
    earsReact(r.d);
    for (const k in roto) rx[k] = fill(gfill(R.ears[k].e[roto[k] > 0 ? 'ok' : 'ko'], c), { id: '' }, c);
    if (Object.keys(rx).length) { for (const k in rx) { const p = $(`.pe[data-ear="${k}"] .pe-t`); p.className = 'pe-t rx'; p.textContent = rx[k]; } }
    temp();
    const bad = r.pillado || r.torcido || r.t > 0, sum = r.d.vest + r.d.dir + r.d.afi;
    bump('.pr-c', r.pillado ? 'sad' : sum >= 2 ? 'happy' : 'nod'); bump('.pr-l', bad ? 'sad' : 'nod');
    react(rxMix(r.pillado || r.torcido ? 'scoop' : r.how === 'mule' || x.risa ? 'funny' : r.dice ? 'good' : bad ? 'bad' : 'meh'), r.pillado ? 5 : 3); burst(r.pillado ? 9 : r.dice ? 5 : 2);
    if (r.pillado || r.torcido || r.dice) { if (TL.SFX && TL.SFX.cameras) TL.SFX.cameras(r.pillado ? 0.9 : 0.5); }
    const st = $('.pr-stage'); if (st) { st.classList.remove('murmur'); if (r.t > 0) { void st.offsetWidth; st.classList.add('murmur'); } }
    if (r.torcido && TL.SFX && TL.SFX.typewriter) TL.SFX.typewriter();
    if ((r.pillado || r.firme) && o.k) { const a = $(`.pr-acta .ac[data-k="${DATO_CHIP[o.k]}"]`); if (a) a.classList.add('luz'); }
    // Lo que se oye: el periodista (si tiene algo que decir) y, en una línea, qué ha pasado
    const say = x.react ? '' : r.pillado ? fill(gfill(pick(((D.datos || {})[o.k] || {}).l || ['Eso no es lo que pone aquí.']), c).replace(/\{tiros\}/g, () => (shotsOf(c) || [0])[0]).replace(/\{tirosR\}/g, () => (shotsOf(c) || [0, 0])[1])
      .replace(/\{malo\}/g, () => { const e = errPid(c); return e != null ? S.players[e].short : 'lo de hoy'; }).replace(/\{racha\}/g, () => rachaDe(c).q), R.q, c) : replicaFor(h, r);
    const gl = x.react || pick(D[r.torcido ? 'retuerce' : r.how === 'c' ? (rep.t === 'rival' ? 'huye' : 'corte') : r.how === 'z' || r.frio ? 'tibio' : r.firme ? 'firme' : 'compra'] || ['…']);
    const res = [];
    if (r.pillado) res.push(['bad', 'Te ha pillado. No convence a nadie y la sala se calienta.']);
    else if (r.frio) res.push(['ok', 'Mente fría: ibas a meterte en un lío y lo has matizado a tiempo.']);
    else if (r.torcido) res.push(h.twist ? ['bad', `Mañana sale retorcido: «${h.twist}».`] : ['ok', 'Intenta retorcerlo, le guiñas un ojo y se le olvida el titular.']);
    else if (r.blanco) res.push(['bad', `${R.comp.p.short} se queda en blanco. Tu frase no cuenta y la sala murmura.`]);
    else if (r.how === 'mic' && !r.dice) res.push(['', `${R.comp.p.short} cierra el tema con un chiste. Tu frase no cuenta.`]);
    else if (r.firme) res.push(['ok', 'Se sostiene: cuenta entero y la sala se calma.']);
    else if (r.how === 'm' || r.dice) res.push(['ok', 'Cuenta entero. Candidata a portada.']);
    else if (r.how === 'z') res.push(['', 'Cuenta la mitad. No abre ningún periódico.']);
    else if (r.how === 'c') res.push([r.libre ? '' : 'bad', r.libre ? 'Cortas con tanta calma que nadie protesta.' : 'No cuenta para nadie y la sala se tensa.']);
    if (r.dice && o.cat === 'amb' && R.promesa && R.promesa.t === h.cita) res.push(['gold', `Es una promesa: el ${R.promesa.n} te espera.`]);
    if (R.learn) { res.push(['learn', R.learn]); R.learn = null; }
    const fin = () => {
      as.insertAdjacentHTML('beforeend', `<ul class="pr-res">${res.map(x2 => `<li class="${x2[0]}">${esc(x2[1])}</li>`).join('')}</ul>`);
      sigue();
    };
    if (say) { as.insertAdjacentHTML('beforeend', '<p class="pr-rep"><span class="ps-t"></span></p>'); typeIn(as.lastElementChild.querySelector('.ps-t'), say, repVoice(rep), fin, faceIn('.pr-who')); }
    else { as.insertAdjacentHTML('beforeend', `<p class="pr-rep nar">${esc(gl)}</p>`); fin(); }
  }
  function sigue() {
    R.k = R.hi + 1; R.phase = 'sigue';
    if (R.walk || R.t >= R.tMax) { R.walk = true; waitNext(end, 'Te levantas y te vas'); return; }
    waitNext(R.k < R.qs.length ? ask : end, R.k < R.qs.length ? 'Siguiente pregunta' : 'Ver la portada');
  }
  /** El sensacionalista convierte tu «sí, pero» en otra cosa. */
  function torcer(h, o) {
    const S = R.c.S, club = S.clubs[S.user], t = twist(S, o, R.c), ps = R.torcidos++;
    if (lv(S, 'se_encanto') && Math.random() < 0.6) { h.twist = null; h.st = 1; R.log.twistOk = t; for (const k of ['dir', 'vest']) R.ears[k].m += 1; return; }   // Tu sello: Encanto
    h.twist = t; h.st = 0; h.loud = 6; R.log.twistBad = t;
    if (TL.News && !ps) TL.News.add(S, 'polemica', t, `${R.rep.m} saca de contexto unas palabras del técnico de ${club.name}. Las redes, divididas.`, club.id, null, 'neg');
    TL.News.fx.board(S, -0.8);
    const hot = R.twistHot && /físico|Espectacular/.test(t), pid = R.twistPid;
    if (crossG(S) && !S.romance && pid != null && S.players[pid] && S.players[pid].club === S.user && (hot ? Math.random() < 0.3 : Math.random() < 0.04))
      { S.romance = { pid, stage: 1, w: S.week, s: S.season, aff: 0 }; if (TL.Persona) TL.Persona.signal(S, 'flechazo'); }
  }
  /** Lo que dice el periodista cuando ya tiene lo suyo (o no). */
  function replicaFor(h, r) {
    const rep = R.rep, V = VC();
    if (!rep || h.postura || !cineOk(R.q) || r.how === 'mule' || r.torcido) return '';
    const key = h.st >= 2 ? 'tuyo' : h.st === 1 ? 'medias' : 'ellos';
    const own = rep.fijo && rep.fijo.replica && rep.fijo.replica[key];
    if (own && own.length && Math.random() < 0.75) return fill(gfill(own[bagPick(R.c.S, 'vc:rp:' + rep.n + ':' + key, own.length)], R.c), R.q, R.c);
    const L = (V.replica || {})[key];
    if (!L || !L.length || Math.random() >= (rep.fijo || rep.cine ? 0.6 : 0.4)) return '';
    return fill(gfill(L[bagPick(R.c.S, 'vc:rp:' + key, L.length)], R.c), R.q, R.c);
  }

  // ---- Las de postura: dices lo que piensas, de una vez. Ahí decides quién eres, y eso deja rastro
  function renderPostura() {
    const as = $('.pr-as');
    if (!as) return;
    R.phase = 'postura';
    as.innerHTML = R.open.map((o, k) => `<button type="button" class="btn block pr-a pr-post" data-act="pr-post" data-k="${k}"><span>${esc(o.t)}</span></button>`).join('');
    first('postura');
  }
  A['pr-post'] = b => {
    const o = R.open && R.open[+b.dataset.k], S = R.c.S, h = R.heads[R.hi], PE = TL.Persona;
    if (!o || R.phase !== 'postura') return;
    R.phase = 'dice'; R.o = null;
    if (o.arc) { o.arc(S); if (S._affRx) { o.react = S._affRx; delete S._affRx; } }
    const soc = R.q.id === 'soc', causa = soc && lv(S, 'se_causa');
    let fx = o.fx || {};
    if (causa && fx.fans > 0) fx = Object.assign({}, fx, { fans: fx.fans * 2 });   // Tu sello: La causa
    apply(S, fx, R.log);
    if (PE) { PE.signal(S, 'estilo:' + o.cat); if (o.sig) PE.signal(S, o.sig); }
    const d = { vest: sgn(fx.team, 0.4, 0.4), dir: sgn(fx.board, 0.3, 0.3), afi: sgn(fx.fans, 0.002, 0.001) };
    for (const k of EARS) R.ears[k].m += d[k];
    h.hecha = true; h.st = U.clamp(causa ? Math.max(1, o.g || 0) : o.g || 0, 0, 2); h.loud = 2 + h.st * 0.7 + Math.random(); h.cita = citaOf(o.t);
    meSay(String(o.t).replace(/^«|»$/g, ''), () => luego({ d, t: 0, how: 'post', dice: h.st > 0, firme: false }, {}, { react: o.react || pick(OID()[h.st ? 'compra' : 'tibio'] || ['…']) }));
  };

  // ---- Cuando te aprietan: pasar el micro o soltar la muletilla
  A['pr-mic'] = () => {
    if (R.phase !== 'aprieta' || !R.comp || !(R.mic > 0)) return;
    const S = R.c.S, o = R.o, C = R.comp, p = C.p, tm = testimony(R.q, C), r = mueveMic(o, C.pers, R.rep, tm.prota);
    R.mic--; R.micUsed = true; R.phase = 'dice';
    if (TL.Persona) TL.Persona.signal(S, { comodin: 1, ['comodin_' + C.pers]: 1 });
    R.learn = learnPers(S, C) || R.learn;
    const blank = ((TES().espontaneas || {}).timido || ['…'])[0];
    const raw = r.blanco ? blank : tm.L.length ? tm.L[bagPick(S, `tes:${tm.topic}:${tm.prota ? 'p' : 't'}:${C.pers}`, tm.L.length)] : 'Lo que ha dicho el míster. Punto.';
    const subj = tm.subj != null && S.players[tm.subj] ? S.players[tm.subj].short : p.short;
    const t = fill(gfill(raw, R.c), { id: R.q.id }, R.c).replace(/\{jug\}/g, subj);
    if (tm.prota && !r.blanco) apply(S, { pl: [p.id, 4] }, R.log);
    const as = $('.pr-as');
    as.innerHTML = `<p class="pr-me comp"><b>${esc(p.short)}</b><span class="ps-t"></span></p>`;
    bump('.pr-r', 'talk');
    typeIn(as.querySelector('.ps-t'), t, plVoice(p), () => cierra(o, r, { by: p.short, cita: r.dice ? t : '', loud: (RUIDO[o.cat] || 2) + (C.pers === 'bocazas' ? 1.5 : 0), risa: C.pers === 'bromista' }), faceIn('.pr-r'));
  };
  A['pr-mule'] = () => {
    if (R.phase !== 'aprieta' || R.muleUsed) return;
    const S = R.c.S, f = muleOf(S);
    if (!f) return A['pr-mule-new']();
    sueltaMule(S, f, false);
  };
  /** La muletilla cierra la pregunta sin que la sala se tense: la grada se ríe… si toca reírse. */
  function sueltaMule(S, f, nueva) {
    R.phase = 'dice'; R.muleUsed = true;
    const u = useMule(S, R.c), ok = nueva || u.g >= 1;
    if (TL.Persona) TL.Persona.signal(S, 'muletilla');
    const r = { d: { vest: 0, dir: 0, afi: ok ? 1 : -1 }, t: ok ? 0 : 1, how: 'mule', dice: false, pillado: false };
    meSay(f.t, () => cierra(R.o, r, { cita: ok ? f.t : '', loud: 3, react: u.react, risa: ok }), 'mule');
  }
  A['pr-mule-new'] = () => {
    if (R.phase !== 'aprieta') return;
    const opts = MULES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    $('.pr-as').innerHTML = '<p class="pr-note">Elige con cuidado: si cala, te acompañará siempre.</p>'
      + opts.map(m => `<button class="btn block pr-a mule" data-act="pr-mule-pick" data-id="${m.id}"><span>«${esc(m.t)}»</span></button>`).join('');
  };
  A['pr-mule-pick'] = b => {
    if (R.phase !== 'aprieta' || R.c.S.mule) return;
    const S = R.c.S;
    S.mule = { id: b.dataset.id, fame: 0, uses: 0 };
    sueltaMule(S, muleOf(S), true);
  };

  // ---- Lo bruto: sin filtro (una vez) y la salida de tono (con la sala al límite)
  const SFDB = () => (window.TL_PRENSA_DB || {}).sinfiltro || {};
  const SF_GOOD = ['Media sala se ríe; la otra media apunta. Con lo que está ganando, nadie se atreve a más.', 'Murmullos. Pero el equipo gana, y eso tapa mucho.'];
  const SF_BAD = ['Silencio helado. Con estos resultados, esto no se lo perdona nadie.', 'Alguien del club se lleva las manos a la cabeza al fondo de la sala.'];
  function sfLine(k) {
    const D = SFDB()[k], S = R.c.S, toHer = isFemRep(R.rep);
    const L = k === 'machista' ? (S.gender === 'F' ? D.f.concat(toHer ? D.a : []) : toHer ? D.a : D.m) : D.t;
    const t = L[L.length > 1 ? bagPick(S, `sf:${k}:${L.length}`, L.length) : 0];
    return t.replace(/\{rival\}/g, R.c.opp ? R.c.opp.name : 'rival');
  }
  const back = () => chips([chip({ act: 'pr-back', ic: 'undo', name: 'Mejor no', cls: 'back' })]);
  A['pr-back'] = () => { if (R.phase === 'elige') renderOps(); };
  A['pr-sf'] = () => {
    if (R.phase !== 'elige') return;
    const D = SFDB();
    R.sfK = U.shuffle(Object.keys(D)).slice(0, 3);
    $('.pr-as').innerHTML = '<p class="pr-note">Sin filtro. Va a portada seguro. El presidente lo va a sufrir, y quizá las marcas también.</p>'
      + R.sfK.map((k, i) => `<button type="button" class="btn block pr-a pr-bruto" data-act="pr-sf-go" data-k="${i}"><b>${TL.ic(D[k].ic)}${esc(D[k].l)}</b></button>`).join('') + back();
  };
  A['pr-sf-go'] = b => {
    const k = R.sfK && R.sfK[+b.dataset.k], D = k && SFDB()[k], S = R.c.S;
    if (!D || R.phase !== 'elige') return;
    R.phase = 'dice';
    const f = TL.Persona ? TL.Persona.form(S) : 'mid', fx = Object.assign({}, D.fx), t = sfLine(k);
    if (fx.board < 0 && TL.Persona) fx.board = TL.Persona.weigh(S, fx.board);   // ganando te lo perdonan; perdiendo, no
    const r = { d: { vest: 0, dir: -2, afi: f === 'good' ? 2 : f === 'bad' ? -1 : 1 }, t: 1, how: 'm', dice: true, pillado: false };
    R.o = { cat: D.cat, t, fx, sig: D.sig, v: r.d, pre: D.pre ? { own: 1, rival: D.pre.rival } : undefined };
    sinFiltro(S, k);
    const h = R.heads[R.hi]; h.tuyoT = pick(['{yo}, sin filtro: «{cita}»', '{yo} se suelta: «{cita}»', 'Lo nunca visto: {yo} suelta «{cita}»']);
    meSay(t, () => cierra(R.o, r, { cita: t, loud: 9, react: f === 'good' ? pick(SF_GOOD) : f === 'bad' ? pick(SF_BAD) : 'Nadie sabe si reírse. Todos lo han grabado.' }), 'bruto');
  };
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
  const NUKES = [
    { l: 'Contra el presidente', t: 'Pues ya que estamos: el presidente no tiene ni idea de fútbol. Ni de nada.', nuke: 'pres' },
    { l: 'Tirar el micro', t: 'Me levanto, tiro el micro y me voy. Que pregunten a la pared.', nuke: 'walk' },
    { l: 'Contra el árbitro', t: 'Ustedes y el árbitro van en el mismo autobús. Y yo sé quién conduce.', nuke: 'ref' }];
  A['pr-nuke'] = () => {
    if (R.phase !== 'elige') return;
    $('.pr-as').innerHTML = '<p class="pr-note">Se acaba la rueda de prensa. Y puede que algo más.</p>'
      + NUKES.map((n, i) => `<button type="button" class="btn block pr-a pr-bruto" data-act="pr-nuke-go" data-k="${i}"><b>${TL.ic('bomb')}${esc(n.l)}</b><span>${esc(n.t)}</span></button>`).join('') + back();
  };
  A['pr-nuke-go'] = b => {
    const n = NUKES[+b.dataset.k], S = R.c.S, N = TL.News.fx, club = S.clubs[S.user], h = R.heads[R.hi];
    if (!n || R.phase !== 'elige') return;
    R.phase = 'dice'; R.nuked = n.nuke; R.walk = true; R.o = null;
    if (n.nuke === 'pres') { N.board(S, -22); N.fans(S, 0.008); TL.News.add(S, 'polemica', `Bomba: ${S.manager} carga contra su presidente`, `«No tiene ni idea de fútbol. Ni de nada.» El técnico de ${club.name} incendia la sala de prensa.`, club.id, null, 'neg'); }
    if (n.nuke === 'walk') { N.board(S, -8); TL.News.add(S, 'polemica', `${S.manager} tira el micrófono y se va`, `Escena insólita en la sala de prensa de ${club.name}. El vídeo ya da la vuelta al mundo.`, club.id, null, 'neg'); }
    if (n.nuke === 'ref') { N.board(S, -10); const f = N.fineClub(S, S.user, 30000); R.log.fine = (R.log.fine || 0) + f; R.ban = true; TL.News.add(S, 'polemica', `Competición abre expediente a ${S.manager}`, 'Insinúa un complot entre la prensa y los árbitros. Le puede caer sanción.', club.id, null, 'neg'); }
    if (TL.Persona) { TL.Persona.signal(S, 'estilo:pol'); TL.Persona.signal(S, 'nuke:' + n.nuke); }
    R.t = R.tMax; h.hecha = true; h.st = 2; h.cita = citaOf(n.t); h.loud = 12;
    const d = { vest: 0, dir: -2, afi: n.nuke === 'pres' ? 1 : -1 };
    for (const k of EARS) R.ears[k].m += d[k] * (k === 'dir' ? 2 : 1);
    meSay(n.t, () => luego({ d, t: 1, how: 'nuke', dice: false }, {}, { react: 'Nadie respira. Luego, todos los flashes a la vez.' }), 'bruto');
  };

  // ---- Quien te acompaña, por su cuenta: el tímido se bloquea, el bocazas se arranca, el harto mira el reloj
  function globo(sel, text, who) {
    const d = $(sel), f = faceIn(sel);
    if (!d) return;
    const b = document.createElement('span'); b.className = 'pr-globo'; b.textContent = text;
    d.appendChild(b); bump(sel, 'talk');
    if (f) { let i = 0; const go = () => { if (!b.isConnected) return; if (i < text.length) { f.say(text[i++]); R.timers.push(setTimeout(go, 36)); } else f.stop(); }; go(); }
    R.timers.push(setTimeout(() => b.remove(), 1800 + text.length * 45));
  }
  function spont(q, h) {
    if (!R.comp || h.postura) return;
    const P = R.comp.pers, p = R.comp.p, E = TES().espontaneas || {}, VE = VC().esp || {}, c = R.c;
    const ln = k => (VE[k] && VE[k].length && Math.random() < 0.35 ? fill(gfill(pick(VE[k]), c), q, c) : pick(E[k] || ['…']));
    const say = (k, ms, fx) => R.timers.push(setTimeout(() => { if (!el('prensa')) return; globo('.pr-r', ln(k)); if (fx) apply(c.S, fx, R.log); }, ms));
    if (P === 'timido' && Math.random() < 0.18) say('timido', 900);
    else if (P === 'bocazas' && Math.random() < 0.22) say('bocazas', 1200, { fans: 0.002, board: -0.3 });
    else if (R.comp.grumpy && Math.random() < 0.3) say('harto', 1000, { team: -0.5 });
    else if ((p.mor == null ? 70 : p.mor) < 35 && Math.random() < 0.15) say('moral', 1500, { team: -0.5, board: -0.3 });
  }

  // ---- Las frases: la de carisma escrita para la pregunta y el tono, o una improvisada que case (data/game/prensa/)
  function genLine(cat) {
    const c = R.c, CB = (CAR().estilos || {})[cat], B = CB || ((window.TL_PRENSA_DB || {}).estilos || {})[cat] || {};
    const qid = R.pre ? null : R.q && R.q.id, onMatch = MATCH_Q.has(qid), onRef = REF_Q.has(qid);
    const res = !onMatch || c.diff == null ? null : c.diff > 0 ? 'win' : c.diff < 0 ? 'loss' : 'draw';
    let pool = (B.all || []).concat(onMatch && B.match ? B.match : [], res && B[res] ? B[res] : [], onRef && B.ref ? B.ref : []);
    if (!pool.length) pool = ['Prefiero no entrar ahí.'];
    const t = gfill(pool[bagPick(c.S, (CB ? 'car:' : 'est:') + cat + ':' + (qid && onMatch ? 'm' + (onRef ? 'r' : '') + (res || 'x') : 'g'), pool.length)], c);
    return t.replace(/\{rival\}/g, c.opp ? c.opp.name : 'rival').replace(/\{c\}/g, c.S.clubs[c.S.user].name);
  }
  function carLine(cat) {
    const q = R.q, L = ((CAR().q || {})[q.id] || {})[cat];
    if (!L || !L.length) return null;
    try {
      const t = fill(gfill(L[L.length > 1 ? bagPick(R.c.S, 'car:' + q.id + ':' + cat, L.length) : 0], R.c), q, R.c);
      return t.charAt(0).toUpperCase() + t.slice(1);
    } catch (e) { return null; }
  }
  // Lo que hace fuera de la sala una respuesta que la pregunta no traía preparada: lo propio de su tono, suave. En la
  // previa, además, cómo salen los tuyos (own) y si se pica el rival (rival). Polemizar del árbitro puede salir caro.
  const STYLE_FX = { hum: { board: 0.4 }, pro: { team: 1 }, dur: { team: -0.8, board: 0.4 }, pol: { fans: 0.003, board: -0.5 },
    tec: { board: 0.5 }, amb: { fans: 0.003 }, hu: { fans: 0.002 } };
  const STYLE_PRE = { hum: { own: 1, rival: -1 }, pro: { own: 2 }, dur: { own: 1 }, pol: { own: 1, rival: 2 }, tec: { own: 1 }, amb: { own: 1, rival: 2 }, hu: {} };
  function styleFx(cat, qid) {
    const fx = Object.assign({}, STYLE_FX[cat] || {});
    if (cat === 'pol' && REF_Q.has(qid)) fx.fine = [0.25, 4000];
    if (qid === 'inj' || qid === 'bolt') return cat === 'pro' || cat === 'hum' ? { team: 0.5 } : {};   // en lo serio no se gana ni se pierde
    return fx;
  }

  // ------------------------------------------------------------ Las promesas: lo que mantienes sobre el próximo partido
  // «Vamos a ir a por ellos» sale gratis hoy y se cobra el día del partido: la grada y Rocío se acuerdan.
  const PROM = () => OID().prom || {};
  const promFill = (S, t, P) => String(t || '').replace(/\{cita\}/g, () => P.cita).replace(/\{next\}/g, () => (S.clubs[P.club] || {}).name || 'rival').replace(/\{yo\}/g, () => S.manager).replace(/\{club\}/g, () => S.clubs[S.user].name);
  /** Se ha jugado contra ese rival: ¿cumpliste? diff = tus goles menos los suyos. Un empate ni cumple ni persigue. */
  function cobraPromesa(S, opp, diff) {
    const P = S.prensaProm, N = TL.News && TL.News.fx;
    if (!P || P.club !== opp || P.season !== S.season) return;
    delete S.prensaProm;
    if (!N || !diff) return;
    const ok = diff > 0, D = PROM();
    N.fans(S, ok ? 0.006 : -0.006);
    if (TL.Gente && TL.Gente.bump) TL.Gente.bump(S, 'rocio', ok ? 4 : -4);
    TL.News.add(S, ok ? 'club' : 'polemica', promFill(S, pick(D[ok ? 'bien' : 'mal'] || ['{yo} y su promesa']), P), promFill(S, D[ok ? 'bienT' : 'malT'], P), S.user, null, ok ? 'pos' : 'neg');
    S.prensaPromR = { cita: P.cita, ok, club: P.club, w: absWk(S) };
  }
  /** Cada jornada (js/season.js): si tocaba el rival de la promesa, se cobra; si han pasado tres semanas, se olvida. */
  function promesaSemana(S, results) {
    const P = S.prensaProm;
    if (!P) return;
    for (const r of results || []) if (r.h === S.user || r.a === S.user) { cobraPromesa(S, r.h === S.user ? r.a : r.h, r.h === S.user ? r.hg - r.ag : r.ag - r.hg); break; }
    if (S.prensaProm && (P.season !== S.season || S.week - P.week > 3)) delete S.prensaProm;
  }
  /** La primera pregunta de la siguiente rueda de prensa empieza por ahí. */
  function promBack(S) {
    const P = S.prensaPromR;
    if (!P) return '';
    delete S.prensaPromR;
    if (absWk(S) - P.w > 6) return '';
    return promFill(S, pick(PROM()[P.ok ? 'vuelveOk' : 'vuelveKo'] || ['']), P);
  }

  // ------------------------------------------------------------ El final: quién se va contento y la portada de mañana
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
  /** Lo que se lleva cada uno al salir: contento (1), ni fu ni fa (0) o enfadado (-1). Los encargos se cierran aquí. */
  function cierraOidos(S) {
    const N = TL.News.fx, out = {};
    for (const k of EARS) {
      const E = R.ears[k], n = animoDe(E), g = R.walk ? Math.min(0, n >= PT.contento ? 0 : n <= PT.enfado ? -1 : 0) : n >= PT.contento ? 1 : n <= PT.enfado ? -1 : 0;
      if (E.e && E.st === 0) E.fin = E.e.si ? -1 : 1; else E.fin = E.st;
      E.g = g; E.n0 = n; out[k] = g;
      const top = n >= PT.contento + 2 ? 1.4 : 1;
      if (g && k === 'vest') { N.teamMor(S, 1.5 * g * top); R.log.team = (R.log.team || 0) + 1.5 * g * top; }
      else if (g && k === 'dir') { const b0 = S.board.conf; N.board(S, 1.5 * g * top); if (TL.Presion) TL.Presion.log(S, S.board.conf - b0, 'Rueda de prensa'); R.log.board = (R.log.board || 0) + 1.5 * g * top; }
      else if (g && k === 'afi') { N.fans(S, 0.004 * g * top); R.log.fans = (R.log.fans || 0) + 0.004 * g * top; }
      if (TL.Gente && TL.Gente.bump && g) TL.Gente.bump(S, E.who, g * 2);
    }
    return out;
  }
  const prensaStats = S => S.prensaStats || (S.prensaStats = { n: 0, wins: 0, bestStreak: 0, twists: 0, twistOk: 0, rep: 50, skipped: 0 });
  function veredicto(S) {
    const club = S.clubs[S.user], N = TL.News.fx, ps = prensaStats(S), g = cierraOidos(S);
    const con = EARS.filter(k => g[k] > 0).length, mal = EARS.filter(k => g[k] < 0).length, tuyos = R.heads.filter(h => h.st >= 2 && !h.twist).length;
    const nom = L => L.map(k => R.ears[k].n).join(' y ');
    const base = { con, g };
    ps.n++; ps.racha = con >= 2 && !R.walk ? (ps.racha || 0) + 1 : 0; ps.bestStreak = Math.max(ps.bestStreak || 0, ps.racha);
    if (R.torcidos) { ps.twists++; if (R.log.twistOk) ps.twistOk++; }
    // A los periodistas les gusta quien se moja y no les miente
    ps.rep = U.clamp(ps.rep + tuyos * 2 - R.pillados * 3 - (R.walk ? 10 : 0) + (con === 3 ? 3 : 0), 0, 100);
    const fuera = { win: false, fired: true, title: 'Destituido', text: `${club.name} no aguanta más: la directiva te echa esta misma noche.` };
    if (R.walk) {
      N.board(S, R.nuked ? 0 : -5);
      if (fireCheck(S)) return Object.assign(fuera, base);
      TL.News.add(S, 'polemica', `${S.manager} abandona la rueda de prensa`, `El técnico de ${club.name} se levanta a mitad de las preguntas. La sala, en llamas.`, club.id, null, 'neg');
      return Object.assign(R.nuked ? { win: false, title: 'Te has levantado y te has ido', text: 'Mañana se hablará más de tu salida que del partido.' }
        : { win: false, title: 'Has perdido los papeles', text: 'La sala ha estallado y te has levantado. Mañana se hablará más de tu salida que del partido.' }, base);
    }
    if (mal && fireCheck(S)) return Object.assign(fuera, base);
    if (con >= 2) {
      ps.wins++;
      TL.News.add(S, 'club', `${S.manager}, sobresaliente ante los micrófonos`, `El técnico de ${club.name} se metió a la sala en el bolsillo ${R.pre ? 'en la previa del partido' : 'tras el partido'}.`, club.id, null, 'pos');
      const no = EARS.filter(k => g[k] <= 0);
      return Object.assign({ win: true, title: con === 3 ? 'Los tres, contentos' : 'Buena rueda de prensa', text: con === 3 ? 'No pasa casi nunca. Disfruta de la portada.' : `Se ${con > 1 ? 'van contentos' : 'va contento'} ${nom(EARS.filter(k => g[k] > 0))}. ${R.ears[no[0]].n}, no tanto.` }, base);
    }
    if (con === 1) return Object.assign({ win: false, mid: true, title: 'Sales airoso', text: `Solo se va con buena cara ${nom(EARS.filter(k => g[k] > 0))}.` }, base);
    if (mal >= 2) TL.News.add(S, 'polemica', `Rueda de prensa tensa de ${S.manager}`, `Las respuestas del técnico de ${club.name} no gustaron ni en la sala ni en el club.`, club.id, null, 'neg');
    return Object.assign({ win: false, title: 'No has contentado a nadie', text: mal ? `Y ${nom(EARS.filter(k => g[k] < 0))} ${mal > 1 ? 'se van' : 'se va'} con un buen enfado.` : 'Tres personas escuchando y ninguna se ha llevado nada.' }, base);
  }
  /** La portada: lo más gordo que has mantenido (o lo que te han pillado, o lo que han retorcido), y el resto en columnas. */
  function portada(S, v) {
    const H = R.heads.filter(h => h.hecha), L = (H.length ? H : R.heads.slice(0, 1)).slice().sort((a, b) => b.loud - a.loud), pt = L[0], rest = L.slice(1);
    const repOf = h => R.reps[h.k] || { m: 'Diario Deportivo' };
    const media = repOf(pt).m && !/^corresponsal/.test(repOf(pt).m) ? repOf(pt).m : 'Diario Deportivo';
    const d = TL.Events ? TL.Events.dateOf(S, TL.Events.st(S).d + 1) : new Date(), loc = TL.I18N ? TL.I18N.locale() : 'es-ES';
    const extra = R.sfHead ? [`<span class="dn">${esc(R.sfHead)}</span>`] : [], kick = kicker(v);
    const ds = d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
    const M = memo(S);
    M.heme.push({ s: S.season, wk: S.week, d: ds, m: media, k: kick, h: headText(pt), st: pt.st, v: R.walk ? 'papeles' : v.win ? 'gana' : v.mid ? 'airoso' : 'pierde',
      cols: rest.slice(0, 3).map(h => [headText(h), h.st]), rv: R.c.opp ? R.c.opp.name : '', pre: !!R.pre });
    if (M.heme.length > 40) M.heme.splice(Math.max(0, M.heme.findIndex(x => x.v !== 'gana' && x.v !== 'papeles')), 1);
    const why = pt.pill ? 'Te pillaron con el dato delante. Eso siempre abre periódico.' : pt.twist ? 'No es lo que dijiste. Es lo que vendía más.' : pt.st >= 2 ? 'Lo más sonado que has mantenido.' : 'No has mantenido nada, así que lo escriben ellos.';
    return `<div class="pr-paper ${v.win ? 'win' : 'lose'}"><div class="pp-mast">${esc(media)}</div>
      <div class="pp-date">${esc(d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div>
      <div class="pp-body"><i class="pp-photo">${meHtml(S)}</i><div>${kick ? `<em class="pp-kick">${esc(kick)}</em>` : ''}<h3 class="st${pt.st}">${esc(headText(pt))}</h3><p>${why}</p></div></div>
      ${rest.length || extra.length ? `<div class="pp-cols">${rest.map(h => `<span class="${h.st >= 2 ? 'up' : h.st === 0 ? 'dn' : ''}">${esc(headText(h))}</span>`).concat(extra).join('')}</div>` : ''}</div>`;
  }
  /** Lo que te dicen los tres al salir: su cara, su frase y qué ha pasado con lo que te pidieron. */
  function finOidos() {
    const D = OID().fin || {};
    return `<ul class="pr-fin">${EARS.map(k => {
      const E = R.ears[k], key = E.g > 0 ? 'bien' : E.g < 0 ? 'mal' : 'medio', L = (D[E.who] || {})[key] || ['…'], md = moodOf(E.n0);
      const t = fill(gfill(L[bagPick(R.c.S, `fin:${k}:${key}`, L.length)], R.c), { id: '' }, R.c);
      return `<li class="${key}">${faceHtml(E.who, 'sm')}<div><b>${esc(E.n)} <em>${TL.ic('face-' + md[1])}${esc(moodW(k, md))}</em></b><p>«${esc(t)}»</p>${E.e ? `<small class="${E.fin > 0 ? 'ok' : 'ko'}">${TL.ic(E.fin > 0 ? 'check' : 'x')}${esc(encTxt(E))}</small>` : ''}</div></li>`;
    }).join('')}</ul>`;
  }
  function end() {
    const S = R.c.S;
    if (R.over) return;
    R.over = true; R.phase = 'fin';
    const panel = document.querySelector('#prensa .pr-panel');
    const v = veredicto(S);
    const fame = muleSteps(S);
    // El que te acompaña sale desgastado: más si la sala ha acabado caliente o le has pasado el micro
    const hot = R.t >= R.tMax - 1;
    if (R.comp && S.players[R.comp.p.id]) {
      const p = S.players[R.comp.p.id], N = TL.News && TL.News.fx;
      const burn = Math.max(0, (R.comp.times || 0) - lv(S, 'pre3'));   // «Rotación mediática»: las primeras ruedas seguidas no cuentan
      const wear = Math.round((13 + R.heads.filter(h => h.hecha).length * 1.6 + (hot ? 7 : 0) + (R.micUsed ? 5 : 0) + (R.comp.pers === 'timido' ? 5 : 0)) * (1 + 0.6 * burn) * (lv(S, 'se_familia') ? 0.5 : 1));
      if (burn && N) N.mor(p, -3 * burn);
      p.fit = Math.max(35, (p.fit == null ? 100 : p.fit) - wear);
      if (hot && N) N.mor(p, -4);
      fame.push(wear >= 22 ? `${p.short} sale de la sala exprimido: le costará rendir en los próximos días.` : `${p.short} acaba cansado de tanto micrófono.`);
    }
    if (R.log.merch) fame.push(`Las camisetas con tu frase vuelan: +${U.money(R.log.merch)}.`);
    // «Estrella mediática»: si sales con dos contentos o más, una marca paga por la imagen
    if (v.con >= 2 && !R.walk && !S.fired && lv(S, 'ks_pre') && S.com && TL.Commerce) {
      const eur = TL.F.roundMoney(TL.Commerce.base(S) * 0.15);
      S.clubs[S.user].cash += eur; S.fin.imagen = (S.fin.imagen || 0) + eur;
      if (TL.Oficio) TL.Oficio.note(S, 'ks_pre', eur, `Una marca pagó ${U.money(eur)} por salir en la foto.`);
      fame.push(`Una marca paga ${U.money(eur)} por salir detrás de ti en la foto.`);
    }
    const lp = R.comp && learnPers(S, R.comp);
    if (lp) fame.push(lp);
    if (R.pre && !S.fired) fame.push(...preSettle(S, v));
    // La promesa queda apuntada (la última que hayas mantenido)
    if (R.promesa && !S.fired && !R.walk) {
      const P = R.promesa;
      S.prensaProm = { club: P.club, season: S.season, week: S.week, cita: P.t };
      fame.push(promFill(S, pick(PROM().hecha || ['']), S.prensaProm));
    }
    const rec = giveRecuerdo(S), memoLis = [];
    if (rec) memoLis.push(`<li class="pr-memo">${TL.ic('trophy')}<span><b>Para tu vitrina: ${esc(rec.o)}.</b> «${esc(rec.t)}»</span></li>`);
    for (const r of R.raroSeen || []) if (r.first) memoLis.push(`<li class="pr-memo">${TL.ic('sparkle')}<span><b>Rareza presenciada: ${esc(r.x.tit || r.x.id)}.</b> Ya está en tu vitrina.</span></li>`);
    const stars = R.walk ? 0 : v.con;
    el('prensa').classList.add('fin');
    panel.querySelector('.pr-q').innerHTML = `<small>Fin de la rueda de prensa</small><span class="pr-stars" role="img" aria-label="${stars} de 3 contentos">${[0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}">${TL.ic('star')}</i>`).join('')}</span>
      <span class="pr-v ${v.win ? 'win' : v.mid ? 'mid' : 'lose'}">${esc(v.title)}</span><span class="pr-vt">${esc(v.text)}</span>`;
    const as = panel.querySelector('.pr-as');
    as.innerHTML = finOidos() + portada(S, v) + `<ul class="pr-sum">${memoLis.join('')}${fame.filter(Boolean).map(x => `<li class="pr-fame">${esc(x)}</li>`).join('')}${summary(S, R.log).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <button class="btn primary block" data-act="pr-close">${v.fired ? 'Recoger tus cosas' : 'Salir de la sala'}</button>`;
    mountFaces(as);
    if (S.face && TL.Face) TL.Face.mount(as.querySelector('.pp-photo'), S.face);
    el('prensa').scrollTop = 0;
    burst(v.win ? 4 : 8);
    if (TL.SFX && TL.SFX.printing) TL.SFX.printing();   // sale la portada de mañana
    if (v.fired) { const st = document.querySelector('#prensa .pr-stage'); if (st) st.classList.add('fired'); }
    const hb = document.querySelector('#prensa .pr-help');   // la primera portada estrena la vitrina
    if (hb && !document.querySelector('#prensa .pr-vit')) hb.insertAdjacentHTML('beforebegin', `<button class="pr-vit" data-act="pr-vit" title="Tu vitrina de prensa" aria-label="Tu vitrina de prensa">${TL.ic('trophy')}</button>`);
    first('fin');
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
    R.timers.forEach(clearTimeout); R.timers = [];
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
    const own = U.clamp(P.own + (v.win ? 1 : 0) - (R.walk ? 2 : 0) - (R.t >= R.tMax - 1 ? 1 : 0), -4, 5), riv = U.clamp(P.riv, -2, 5);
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

  TL.Prensa = { MULES, STEPS, open, preview, bigMatch, offered, skip, canDelegate, promesaSemana, styleKnown, learnStyle, persKnown, CATS, vitrina: openVitrina, vitrinaCard,
    // Para las pruebas
    _catOf: catOf, _options: options, _questions: questions, _context: context, _preContext: preContext, _preQuestions: preQuestions, _R: R, _QS: QS, _qText: qText, _bagPick: bagPick, _memo: memo, _stage: stage, _muleQ: muleQ,
    _reglas: { tonosDe, valor, sostiene, mueve, mueveMic, encargoTras, animo, comprueba, acta, serie, rachaDe, sorteaEncargos, reparte, cuenta, EARS, TONOS, PT } };
})();
