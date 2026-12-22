/* TOUCHLINE — calendario, clasificación, jornadas y fin de temporada */
(function () {
  'use strict';
  const TL = window.TL;
  const F = TL.F, U = TL.U, W = TL.World, E = TL.Engine;

  // ------------------------------------------------------------ Calendario
  function roundRobin(ids, double) {
    const t = U.shuffle(ids.slice());
    if (t.length % 2) t.push(-1);
    const n = t.length, rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const pairs = [];
      for (let i = 0; i < n / 2; i++) {
        const a = t[i], b = t[n - 1 - i];
        if (a === -1 || b === -1) continue;
        const swap = i === 0 ? r % 2 === 1 : i % 2 === 1;
        pairs.push(swap ? [b, a] : [a, b]);
      }
      rounds.push(pairs);
      t.splice(1, 0, t.pop());
    }
    if (double) {
      const second = rounds.map(r => r.map(([h, a]) => [a, h]));
      return rounds.concat(second);
    }
    return rounds;
  }

  function makeFixtures(S) {
    const L = W.userLeague(S);
    const rounds = roundRobin(L.clubs, L.clubs.length <= 24);
    // Cada partido: [local, visitante, goles local, goles visitante] (-1 = sin jugar)
    S.fixtures = rounds.map(r => r.map(([h, a]) => [h, a, -1, -1]));
  }

  function nextFixture(S) {
    const r = S.fixtures[S.week];
    if (!r) return null;
    return r.find(m => m[0] === S.user || m[1] === S.user) || null;
  }

  // ------------------------------------------------------------ Clasificación
  function table(S) {
    const L = W.userLeague(S);
    const rows = {};
    for (const id of L.clubs) rows[id] = { id, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, form: [] };
    for (const r of S.fixtures) {
      for (const [h, a, hg, ag] of r) {
        if (hg < 0 || !rows[h] || !rows[a]) continue;
        const H = rows[h], A = rows[a];
        H.pj++; A.pj++; H.gf += hg; H.gc += ag; A.gf += ag; A.gc += hg;
        if (hg > ag) { H.g++; A.p++; H.pts += 3; H.form.push('V'); A.form.push('D'); }
        else if (hg < ag) { A.g++; H.p++; A.pts += 3; H.form.push('D'); A.form.push('V'); }
        else { H.e++; A.e++; H.pts++; A.pts++; H.form.push('E'); A.form.push('E'); }
      }
    }
    // Puntos que quita la liga (impagos)
    if (TL.Presion) for (const id in rows) { const n = TL.Presion.penalty(S, +id); if (n) { rows[id].pts -= n; rows[id].pen = n; } }
    return Object.values(rows).sort((x, y) =>
      y.pts - x.pts || (y.gf - y.gc) - (x.gf - x.gc) || y.gf - x.gf || S.clubs[x.id].name.localeCompare(S.clubs[y.id].name));
  }

  function promoInfo(S) {
    const L = W.userLeague(S);
    const up = S.promotion.find(p => p[1] === L.id); // esta liga es la inferior
    const down = S.promotion.find(p => p[0] === L.id); // esta liga es la superior
    const fu = up ? promoFormat(S, up) : null, fd = down ? promoFormat(S, down) : null;
    const k = up ? up[2] : 0, n = L.clubs.length;
    return {
      promote: k, relegate: down ? down[2] : 0,
      // Ascenso directo y puestos de promoción (de arriba abajo), y el puesto que juega la de permanencia
      direct: fu === 'cuatro' ? k - 1 : k,
      po: fu === 'cuatro' ? [k, k + 3] : fu === 'cat' ? [k + 1, k + 1] : null,
      poDown: fd === 'cat' ? n - down[2] : 0
    };
  }

  // ------------------------------------------------------------ Promoción (eliminatorias al acabar la liga)
  /*
   * Dos formatos, según cuántos clubes cambian de división (k):
   *  - «A cuatro» (k ≥ 3): suben directos los k-1 primeros de abajo; del k al k+3 juegan semifinales y final por la
   *    última plaza (k contra k+3, k+1 contra k+2).
   *  - «Entre categorías» (k ≤ 2): el (n-k)º de arriba contra el (k+1)º de abajo; el que gana juega arriba.
   * Todo a ida y vuelta. La vuelta, en casa del mejor clasificado (entre categorías, el de arriba), y si empatan en el
   * global pasa ese mismo: sin prórroga ni penaltis, así antes de la vuelta se sabe qué le vale a cada uno.
   * Se juega al acabar la liga, como una copa más (id 'promo' en S.cups, en js/cups.js), para poder jugarla en directo.
   */
  function promoFormat(S, pr) {
    const [up, down, k] = pr;
    const nUp = S.leagues[up].clubs.length, nDown = S.leagues[down].clubs.length;
    if (k >= 3 && nDown >= k + 6) return 'cuatro';
    if (k >= 1 && k <= 2 && nUp >= k + 6 && nDown >= k + 6) return 'cat';
    return null;
  }
  /** ¿Se ve (y se juega partido a partido) desde tu liga? La de tu división y, entre categorías, también la de arriba. */
  function promoVisible(S, pr) {
    const L = W.userLeague(S);
    return pr[1] === L.id || (pr[0] === L.id && promoFormat(S, pr) === 'cat');
  }
  /** Al acabar la liga: se montan las promociones que se ven desde tu liga. */
  function promoStart(S) {
    if (!TL.Cups.promoStart) return;
    const L = W.userLeague(S), cache = { [L.id]: table(S).map(r => r.id) };
    const orders = id => cache[id] || (cache[id] = quickSeasonOrder(S, S.leagues[id]));
    TL.Cups.promoStart(S, S.promotion.filter(pr => promoFormat(S, pr) && promoVisible(S, pr)), orders);
  }
  /**
   * Quién gana la promoción de una pareja de ligas (o null: se asciende como siempre, por puestos).
   * La que se jugó en tu liga ya está en S.cups; las demás se juegan ahora, por fuerza.
   */
  function promoWinner(S, pr, orderUp, orderDown) {
    if (!promoFormat(S, pr) || !TL.Cups.promoStart) return null;
    const cup = (S.cups || []).find(c => c.promo && c.s === S.season && c.pair[0] === pr[0] && c.pair[1] === pr[1]);
    if (cup) { TL.Cups.promoFinish(S, cup); return cup.champ; }
    if (promoVisible(S, pr)) return null;   // partida guardada con la liga ya acabada antes de que hubiera promoción
    const tmp = TL.Cups.promoCup(S, pr, id => (id === pr[0] ? orderUp : orderDown), promoFormat(S, pr), true);
    TL.Cups.promoFinish(S, tmp);
    return tmp.champ;
  }

  // ------------------------------------------------------------ Objetivos
  function setObjective(S) {
    const L = W.userLeague(S);
    const ranked = L.clubs.slice().sort((a, b) => S.clubs[b].rep - S.clubs[a].rep);
    const r = ranked.indexOf(S.user) + 1, n = L.clubs.length;
    const { relegate, promote, po } = promoInfo(S);
    let target, text;
    if (r <= 2) { target = r === 1 ? 1 : 2; text = r === 1 ? 'Ganar la liga' : 'Pelear el título (top 2)'; }
    else if (promote && po && r <= Math.max(po[1], promote + 2)) { target = po[1]; text = `Pelear el ascenso (entrar en la promoción, top ${po[1]})`; }
    else if (promote && r <= promote + 2) { target = promote; text = `Lograr el ascenso (top ${promote})`; }
    else if (r <= Math.ceil(n / 3)) { target = Math.min(n, r + 1); text = `Terminar entre los ${target} primeros`; }
    else if (r <= Math.ceil(n * 0.66)) { target = Math.ceil(n * 0.6); text = `Mitad de tabla (top ${target})`; }
    else { target = n - Math.max(relegate, 2); text = relegate ? 'Evitar el descenso' : `No quedar en los ${n - target} últimos`; }
    S.board.target = target;
    S.board.text = text;
    S.board.rank = r;
  }

  // ------------------------------------------------------------ Directiva
  /**
   * Puntos que la directiva espera sacar en un partido, según la reputación de los dos clubes y el campo.
   * Calibrado con temporadas simuladas: un club saca de media 1,37 puntos por partido contra uno de su nivel
   * (1,45 en casa, 1,30 fuera) y unas décimas más o menos por cada punto de reputación de diferencia.
   */
  const BOARD_K = 1.5;   // confianza por punto por encima (o por debajo) de lo esperado
  function expPts(S, me, opp, home) {
    return U.clamp(1.37 + (home ? 0.08 : -0.08) + (S.clubs[me].rep - S.clubs[opp].rep) / 12, 0.45, 2.45);
  }

  // ------------------------------------------------------------ Jornada
  /**
   * Juega la jornada actual. userResult: resultado ya calculado del partido del
   * usuario (Match.finish()) o null para simularlo aquí.
   */
  function playRound(S, userResult) {
    if (S.mode === 'tour') return TL.Tour.round(S);
    // Las jornadas de copa de esta semana van antes (entre semana)
    TL.Cups.catchUp(S);
    const round = S.fixtures[S.week];
    const results = [];
    for (const m of round) {
      let res;
      if ((m[0] === S.user || m[1] === S.user) && userResult) res = userResult;
      else res = new E.Match(S, m[0], m[1]).simulate().finish();
      m[2] = res.hg; m[3] = res.ag;
      results.push(res);
    }
    const L = W.userLeague(S);
    const um = round.find(m => m[0] === S.user || m[1] === S.user);
    const letter = um ? (um[0] === S.user ? Math.sign(um[2] - um[3]) : Math.sign(um[3] - um[2])) : null;
    const resLetter = letter == null ? null : letter > 0 ? 'V' : letter < 0 ? 'D' : 'E';
    // Finanzas semanales: el usuario con su área comercial; la IA, modelo simple
    for (const cid of L.clubs) {
      if (cid === S.user) TL.Commerce.weekly(S, round, resLetter);
      else weeklyFinances(S, cid, round);
    }
    // Forma física y lesiones. El cansancio se acumula: quien juega todas las semanas no llega a
    // recuperarse del todo (hay que rotar); quien descansa recupera bastante más.
    const fb = TL.Manager.B(S), trRec = TL.Train ? TL.Train.recMult(S) : 1;
    const played = new Set(), injured = new Set();
    for (const r of results) for (const id in (r.slots || {})) played.add(+id);
    for (const p of S.players) {
      if (p.club < -1) continue;
      if (p.inj > 0) {
        if (p.club === S.user) injured.add(p.id);
        p.inj--;
      }
      if (p.fit < 100) {
        const rec = 6 + p.st[5] / 20 + (played.has(p.id) ? 0 : 6);
        p.fit = Math.min(100, p.fit + Math.round(p.club === S.user ? rec * (2 - fb.fatigue) * trRec : rec));
      }
    }
    if (TL.Oficio) TL.Oficio.afterRound(S, results);   // recuperación de los más cansados y quien ve una roja, paga
    // Directiva, experiencia y avisos propios
    if (um) {
      const mine = um[0] === S.user ? um[2] : um[3], opp = um[0] === S.user ? um[3] : um[2];
      const oppId = um[0] === S.user ? um[1] : um[0];
      const repGap = (S.clubs[oppId].rep - S.clubs[S.user].rep) / 4;
      // La directiva mide el resultado contra lo que esperaba de ese partido: quien saca lo que se espera de él
      // se queda como estaba; ganar al grande suma mucho y perder con el pequeño resta mucho.
      const pts = mine > opp ? 3 : mine === opp ? 1 : 0;
      let delta = BOARD_K * (pts - expPts(S, S.user, oppId, um[0] === S.user));
      if (delta < 0) delta *= fb.boardLoss;
      const conf0 = S.board.conf;
      S.board.conf = U.clamp(Math.round((S.board.conf + delta) * 10) / 10, 0, 100);
      if (TL.Presion) TL.Presion.log(S, S.board.conf - conf0, `${mine > opp ? 'Victoria' : mine < opp ? 'Derrota' : 'Empate'} ante ${S.clubs[oppId].short || S.clubs[oppId].name}`);
      { // Histórico para el panel de control
        const sq = W.squad(S, S.user), mor = sq.length ? sq.reduce((t, p) => t + (p.mor == null ? 70 : p.mor), 0) / sq.length : 70;
        (S.hud || (S.hud = [])).push({ w: S.week, s: S.season, conf: S.board.conf, fans: S.com ? S.com.fans : 0, mor: Math.round(mor), gf: mine, ga: opp });
        if (S.hud.length > 40) S.hud.shift();
        TL.Career.cvMatch(S, mine, opp, oppId);
        if (TL.Persona) TL.Persona.weekly(S, mine, opp);
        if (TL.Movil) TL.Movil.weekly(S);
      }
      TL.Manager.addXp(S, (mine > opp ? 25 : mine === opp ? 10 : 4) + mine + (opp === 0 ? 5 : 0) + Math.max(0, Math.round(repGap * 2)));
      for (const r of results) {
        for (const [pid, weeks] of r.injuries || []) {
          const p = S.players[pid];
          if (p.club === S.user) TL.Game.mail(S, 'Parte médico', `${p.name} estará de baja ${weeks} semana${weeks > 1 ? 's' : ''}.`, 'med');
        }
        for (const [pid, games, kind] of r.reds || []) {
          const p = S.players[pid];
          if (p.club === S.user && !['fight', 'confront', 'refAssault'].includes(kind)) {
            TL.Game.mail(S, 'Sanción', `${p.name} se perderá ${games} partido${games > 1 ? 's' : ''} por expulsión.`, 'med');
          }
        }
      }
    }
    // Repaso del Profe (solo a posteriori) y la vida de los banquillos rivales
    for (const r of results) if (r.review) TL.Coach.store(S, r.review);
    TL.Locker.afterRound(S, results, injured);
    if (TL.Train) TL.Train.week(S, results);   // conjunción, lesiones del entrenamiento y mejoras en el techo
    TL.Staff.weekly(S);
    if (TL.Staff.poach) TL.Staff.poach(S);
    if (TL.Academy && TL.Academy.playRound) TL.Academy.playRound(S);   // la jornada del filial, en su propia liga
    // Historial para las gráficas: saldo y posición jornada a jornada
    S.hist = S.hist || { cash: [], pos: [] };
    const tabNow = table(S);
    S.hist.cash.push([S.season, S.week, Math.round(S.clubs[S.user].cash)]);
    if (TL.Commerce.markWeek) TL.Commerce.markWeek(S, S.week);   // lo que ha entrado y salido en la jornada, por partidas
    S.hist.pos.push([S.season, S.week, tabNow.findIndex(r => r.id === S.user) + 1, tabNow.length]);
    for (const k of ['cash', 'pos']) if (S.hist[k].length > 160) S.hist[k].splice(0, S.hist[k].length - 160);
    S.week++;
    TL.Coach.weekly(S);
    if (TL.Rivales) TL.Rivales.weekly(S);
    TL.Locker.weekly(S);
    TL.Locker.windowStart(S);
    TL.News.afterRound(S, results);
    TL.News.morale(S, results, injured);
    TL.News.weekly(S);
    TL.Market.weekly(S);
    if (TL.Prensa) TL.Prensa.promesaSemana(S, results);   // lo que prometiste en la sala de prensa, si tocaba hoy
    if (TL.Gente) TL.Gente.weekly(S, results);   // quién se pasa por tu despacho esta semana
    if (TL.Deleg) TL.Deleg.weekly(S);   // lo que llevan por ti (renovaciones, patrocinios, cantera)
    if (TL.Tecnicas) TL.Tecnicas.weekly(S);   // modo fantasía: las almas suben de nivel
    // Avisos
    const total = S.fixtures.length;
    if (S.week === Math.floor(total / 2) - 1) {
      const exp = W.squad(S, S.user).concat(W.reserve(S)).filter(p => p.contract <= S.season + 1);
      if (exp.length) TL.Game.mail(S, 'Contratos que expiran',
        `${exp.length} ${S.gender === 'F' ? 'jugadora' + (exp.length > 1 ? 's' : '') : 'jugador' + (exp.length > 1 ? 'es' : '')} termina${exp.length > 1 ? 'n' : ''} contrato este verano: ` +
        exp.map(p => p.short).join(', ') + '. Renueva desde su ficha o se irán libres.', 'club');
    }
    if (S.week === Math.floor(total / 2)) TL.Game.mail(S, 'Mercado de invierno abierto', 'El mercado de fichajes abre durante 3 jornadas.', 'market');
    if (S.week === 4) TL.Game.mail(S, 'Mercado cerrado', 'El mercado de verano se ha cerrado. Reabrirá a mitad de temporada. Los agentes libres se pueden fichar en cualquier momento.', 'market');
    if (S.week >= total) { S.over = true; promoStart(S); }   // se acaba la liga: llega la promoción
    if (TL.Eco) TL.Eco.weekly(S, results);     // obras, plazos y primas (js/eco.js)
    if (TL.Oficio) TL.Oficio.weekly(S);   // lo que tus habilidades arreglan antes de que lo vea la directiva (js/oficio.js)
    if (TL.Cloacas) TL.Cloacas.weekly(S);   // la sospecha, los cabos sueltos y el expediente
    if (TL.Presion) TL.Presion.weekly(S, resLetter);   // objetivo, números rojos, motín, ultimátum
    if (S.board.conf <= 0 && !S.fired) {
      S.fired = true;
      TL.Career.cv(S); TL.Career.cvClose(S, 'fired');
      // Destituido con la liga en marcha: solo llaman clubes de tu liga que van mal
      if (!S.over) TL.Career.makeOffers(S, 'midseason');
    }
    S.results = results.map(r => [r.h, r.a, r.hg, r.ag]);
    return results;
  }

  function weeklyFinances(S, cid, round) {
    const c = S.clubs[cid];
    const wages = W.wageBill(S, cid);
    const commercial = c.revScale * W.revenueCurve(c.stature != null ? c.stature : c.rep);
    let tickets = 0;
    const m = round.find(m => m[0] === cid);
    if (m) {
      const L = S.leagues[c.league];
      const avgRep = U.sum(L.clubs, id => S.clubs[id].rep) / L.clubs.length;
      const opp = S.clubs[m[1]];
      const fill = U.clamp(0.72 + (c.rep - avgRep) * 0.02 + (opp.rep - avgRep) * 0.015 + U.rand(-0.05, 0.05), 0.35, 1);
      tickets = Math.round(c.capacity * fill * c.price);
    }
    c.cash += commercial + tickets - wages;
  }

  // ------------------------------------------------------------ Fin de temporada
  function quickSeasonOrder(S, league) {
    const ids = league.clubs.slice();
    const str = {};
    for (const id of ids) {
      const b = E.bestFormation(W.squad(S, id).map(p => ({ ...p, fit: 100, inj: 0, sus: 0 })));
      str[id] = b.score / 11;
    }
    const pts = Object.fromEntries(ids.map(id => [id, 0]));
    const gd = Object.fromEntries(ids.map(id => [id, 0]));
    for (const r of roundRobin(ids, ids.length <= 24)) {
      for (const [h, a] of r) {
        const [hg, ag] = E.quickScore(str[h], str[a]);
        gd[h] += hg - ag; gd[a] += ag - hg;
        if (hg > ag) pts[h] += 3; else if (ag > hg) pts[a] += 3; else { pts[h]++; pts[a]++; }
      }
    }
    return ids.sort((a, b) => pts[b] - pts[a] || gd[b] - gd[a]);
  }

  function endSeason(S) {
    const sum = { season: S.season, news: [] };
    const L = W.userLeague(S);
    const tab = table(S);
    const n = tab.length;
    const pos = tab.findIndex(r => r.id === S.user) + 1;
    sum.pos = pos; sum.n = n; sum.league = L.name; sum.champion = tab[0].id;
    sum.objective = S.board.text; sum.target = S.board.target;

    // Premios por posición
    tab.forEach((r, i) => {
      const c = S.clubs[r.id];
      const bill = W.wageBill(S, r.id);
      const prize = Math.round(bill * 52 * 0.15 * (1 - (i / Math.max(1, n - 1)) * 0.7));
      c.cash += prize;
      if (r.id === S.user) { S.fin.prizes += prize; sum.prize = prize; }
    });

    // Ascensos / descensos
    const moves = [], orders = {};
    // La otra liga de una promoción entre categorías ya tiene su orden (el que se usó para jugarla)
    for (const c of S.cups || []) if (c.promo && c.s === S.season && c.orders) for (const id in c.orders) orders[id] = c.orders[id];
    const orderOf = id => orders[id] || (orders[id] = id === L.id ? tab.map(r => r.id) : quickSeasonOrder(S, S.leagues[id]));
    // Orden final de cada liga: decide quién juega las copas continentales
    S.lastOrder = {};
    for (const l of S.leagues) if (l.playable && l.clubs.length) S.lastOrder[l.id] = orderOf(l.id);
    for (const pr of S.promotion) {
      const [up, down, k] = pr;
      const orderUp = orderOf(up), orderDown = orderOf(down);
      let relegated = orderUp.slice(-k), promoted = orderDown.slice(0, k);
      // Promoción: a cuatro, la última plaza de ascenso; entre categorías, si gana el de abajo, se cambian
      const win = promoWinner(S, pr, orderUp, orderDown);
      if (win != null && promoFormat(S, pr) === 'cuatro') promoted = orderDown.slice(0, k - 1).concat(win);
      else if (win != null && win === orderDown[k]) { relegated = relegated.concat(orderUp[orderUp.length - k - 1]); promoted = promoted.concat(win); }
      moves.push([relegated, up, down], [promoted, down, up]);
    }
    sum.promo = TL.Cups.promoSummary ? TL.Cups.promoSummary(S) : null;
    for (const [ids, from, to] of moves) {
      for (const id of ids) {
        S.leagues[from].clubs = S.leagues[from].clubs.filter(x => x !== id);
        S.leagues[to].clubs.push(id);
        S.clubs[id].league = to;
        if (id === S.user) sum.moved = from === to ? null : (S.promotion.some(p => p[0] === to && p[1] === from) ? 'up' : 'down');
      }
    }

    // Valoración de la directiva
    let delta = U.clamp((S.board.target - pos) * 3 + (pos <= S.board.target ? 10 : -8), -30, 30);
    if (sum.moved === 'up') delta += 20;
    if (sum.moved === 'down') delta -= 30;
    if (pos === 1) delta += 15;
    if (delta < 0) delta = Math.round(delta * TL.Manager.B(S).boardLoss);
    const conf0 = S.board.conf;
    S.board.conf = U.clamp(Math.round(S.board.conf + delta), 0, 100);
    if (TL.Presion) TL.Presion.log(S, S.board.conf - conf0, `Balance de la temporada: ${pos}º con el objetivo en ${S.board.target}º`);
    sum.conf = S.board.conf; sum.confDelta = delta;
    sum.xp = (pos <= S.board.target ? 150 : 40) + (pos === 1 ? 250 : 0) + (sum.moved === 'up' ? 200 : 0);
    TL.Manager.addXp(S, sum.xp);
    // Primera temporada: la directiva da una segunda oportunidad
    if (S.board.conf < 15 && !S.history.length) {
      S.board.conf = 20; sum.conf = 20; sum.lastChance = true;
    }

    // Pichichi de la liga (de los jugadores que jugaron en la liga del usuario)
    let top = null;
    for (const id in S.stats) if (!top || S.stats[id][1] > S.stats[top][1]) top = id;
    sum.topScorer = top != null ? [S.players[top].name, S.stats[top][1]] : null;
    let mine = null;
    for (const id in S.stats) {
      if (S.players[id].club !== S.user) continue;
      if (!mine || S.stats[id][1] > S.stats[mine][1]) mine = id;
    }
    sum.myTop = mine != null ? [S.players[mine].name, S.stats[mine][1]] : null;
    sum.finance = { ...S.fin };
    S.history.unshift({
      season: S.season, club: S.clubs[S.user].name, league: L.name, pos, n,
      top: sum.myTop ? sum.myTop[0] + ' (' + sum.myTop[1] + ')' : '—', moved: sum.moved || ''
    });
    TL.Cups.seasonEnd(S, sum);
    if (TL.Eco) TL.Eco.seasonEnd(S, sum);   // el plan del año: ¿se cumplió? (js/eco.js)
    if (TL.Rivales) TL.Rivales.summer(S, tab);   // el que ha sorprendido da el salto
    TL.Career.cv(S); TL.Career.cvSeason(S, sum);
    if (TL.Persona) { if (sum.pos === 1) TL.Persona.signal(S, 'titulo'); if (sum.moved === 'up') TL.Persona.signal(S, 'ascenso'); }

    if (S.board.conf < 15) { S.fired = true; sum.fired = true; TL.Career.cvClose(S, 'fired'); }
    // Reputación del mánager y ofertas de trabajo de otros clubes
    sum.repDelta = TL.Career.seasonRep(S, sum);
    sum.jobs = TL.Career.makeOffers(S, sum.fired ? 'fired' : 'season', sum);
    S.endDone = true;

    // Lo que aún no se había notado en el entrenamiento, antes de cerrar la temporada
    if (TL.Locker.trainDay) { const r = TL.Locker.trainDay(S); if (r) TL.Locker.mailTrain(S, r, 'Último entrenamiento de la temporada'); }
    // Los cedidos vuelven a su club antes de contratos y retiradas
    TL.Locker.endLoans(S);
    // Evolución, retiradas y contratos
    const userPlayers = new Set(W.squad(S, S.user).map(p => p.id));
    const retired = [], left = [];
    for (const p of S.players) {
      if (p.club < -1) continue;
      develop(S, p);
      const retireP = p.age >= 39 ? 1 : p.age >= 36 ? 0.5 : p.age >= 34 ? 0.22 : p.age >= 33 && p.ovr < 65 ? 0.15 : 0;
      if (Math.random() < retireP || (p.club === -1 && p.age >= 33 && Math.random() < 0.5)) {
        if (userPlayers.has(p.id)) { retired.push(p.name); TL.Locker.onRetire(S, p); }
        p.club = -2; p.listed = false;
        continue;
      }
      if (p.club >= 0 && p.contract <= S.season + 1) {
        if (p.club === S.user) {
          left.push(p.name);
          p.club = -1; p.contract = 0; p.listed = false;
        } else if (Math.random() < 0.78) {
          p.contract = S.season + 1 + U.int(1, p.age >= 31 ? 1 : 3);
          p.wage = F.wageFor(p.ovr, p.age, S.leagues[S.clubs[p.club].league].wealth, S.econ.wage);
        } else {
          p.club = -1; p.contract = 0; p.listed = false;
        }
      }
    }
    sum.retired = retired; sum.left = left;
    W.dirty(S);

    // Cantera
    // Tu club: los canteranos van al filial (js/academy.js); los de 23 suben al primer equipo
    sum.youth = [];
    if (TL.Academy && TL.Academy.on(S)) { sum.filial = TL.Academy.leagueEnd(S); sum.promoted = TL.Academy.promoteAged(S).map(p => p.name); sum.youth = TL.Academy.intake(S); sum.called = TL.Academy.fillFirst(S).map(p => p.name); }
    for (const c of S.clubs) {
      if (c.id === S.user && TL.Academy && TL.Academy.on(S)) continue;
      const sq = W.squad(S, c.id);
      const yb = TL.Manager.bonus(S, c.id);
      const k = (sq.length < 22 ? 4 : sq.length < 26 ? 3 : sq.length < 32 ? 2 : 0) + (sq.length < 34 ? yb.youthExtra : 0);
      const nats = sq.length ? sq.map(p => p.nat) : [0];
      for (let i = 0; i < k; i++) {
        const line = U.weighted([0, 1, 2, 3], l => [1, 3, 3, 2][l]);
        const pos = line === 0 ? 'GK' : U.pick(W.LINE_POS[line]);
        const ovr = U.clamp(c.rep - 20 + U.int(-6, 6), 40, 68);
        const p = W.makePlayer(S, {
          club: c.id, nat: U.pick(nats.slice(0, 12)), pos, age: U.int(16, 18), ovr,
          pot: Math.min(c.rep + 12 + yb.youthPot, ovr + U.int(8, 30) + yb.youthPot), contract: S.season + 1 + U.int(2, 3)
        });
        p.wage = F.wageFor(p.ovr, p.age, S.leagues[c.league].wealth, S.econ.wage);
        if (c.id === S.user) sum.youth.push(p.id);
      }
    }
    W.dirty(S);
    // El vestuario: líderes, y cada 5-10 temporadas, una joya con ADN de leyenda
    TL.Locker.seasonEnd(S);
    W.dirty(S);

    // Clubes de la IA: cubren huecos con agentes libres o, si no, jugadores generados
    W.maintainSquads(S, S.clubs.filter(c => c.id !== S.user).map(c => c.id));
    // Tu club: si el verano te deja sin plantilla para competir, la secretaría técnica tapa los huecos
    sum.filled = minSquad(S, userPlayers);

    // Los agentes libres que nadie ficha acaban dejando el fútbol profesional
    const free = S.players.filter(p => p.club === -1).sort((a, b) => b.ovr - a.ovr);
    free.forEach((p, i) => {
      if (i >= 500 || Math.random() < (p.age >= 31 ? 0.6 : 0.3)) { p.club = -2; p.listed = false; }
    });
    W.dirty(S);

    // Economía de la nueva temporada. La "talla" del club (de la que dependen TV y
    // patrocinios) cambia despacio: no se hunde porque se vayan jugadores un verano.
    for (const c of S.clubs) {
      if (c.stature == null) c.stature = c.rep;
      const finish = c.league === L.id ? tab.findIndex(r => r.id === c.id) : -1;
      const bonus = finish >= 0 ? (1 - finish / Math.max(1, n - 1) - 0.5) * 1.5 : 0;
      c.stature = Math.round((c.stature + (c.rep - c.stature) * 0.2 + bonus) * 10) / 10;
      if (c.id !== S.user) c.wageBudget = F.roundMoney(W.wageBill(S, c.id) * 1.12);
      if (c.id !== S.user && c.cash < 0) c.cash = Math.round(c.cash * 0.5);
    }
    sum.wageBudget = TL.Commerce.refreshBudget(S);
    return sum;
  }

  /**
   * Plantilla mínima para competir: con menos de 20 en el primer equipo (o sin el mínimo de una línea: 2 porteros,
   * 6 defensas, 6 medios y 3 delanteros), llegan agentes libres baratos con contrato de un año; si no hay ninguno
   * que sirva, chavales de la zona. Los que se acaban de ir (gone) no vuelven por la puerta de atrás.
   * Se cuenta en un correo. Devuelve los nombres.
   */
  const MIN_SQUAD = 20, MIN_LINE = [2, 6, 6, 3];
  function minSquad(S, gone) {
    const c = S.clubs[S.user], sq = W.squad(S, S.user);
    const count = [0, 0, 0, 0];
    for (const p of sq) count[F.LINE[p.pos]]++;
    const need = [];
    for (let l = 0; l < 4; l++) for (let i = count[l]; i < MIN_LINE[l]; i++) need.push(l);
    while (sq.length + need.length < MIN_SQUAD) need.push(U.weighted([1, 2, 3], l => [3, 3, 2][l - 1]));
    if (!need.length) return [];
    const wealth = S.leagues[c.league].wealth;
    const avg = sq.length ? U.sum(sq, p => p.ovr) / sq.length : c.rep - 5;
    const free = S.players.filter(p => p.club === -1 && !(gone && gone.has(p.id)) && p.age <= 31 && p.ovr >= avg - 9 && p.ovr <= avg + 1).sort((a, b) => b.ovr - a.ovr);
    const nats = sq.length ? sq.map(p => p.nat) : [0];
    const signed = [], kids = [];
    for (const line of need) {
      let p = free.find(f => f.club === -1 && F.LINE[f.pos] === line);
      if (p) signed.push(p);
      else {
        const pos = line === 0 ? 'GK' : U.pick(W.LINE_POS[line]);
        p = W.makePlayer(S, { club: S.user, nat: U.pick(nats.slice(0, 12)), pos, age: U.int(18, 20), ovr: avg - 7 + U.int(-3, 2) });
        kids.push(p);
      }
      p.club = S.user; p.contract = S.season + 2; p.listed = false; p.res = false; p.fit = 100;
      p.wage = F.roundMoney(F.wageFor(p.ovr, p.age, wealth, S.econ.wage) * 0.75);
      p.mor = U.int(64, 76);
    }
    W.dirty(S);
    const names = list => list.map(p => `${p.short} (${F.POS_ES[p.pos] || p.pos})`).join(', ');
    TL.Game.mail(S, 'Refuerzos para completar la plantilla',
      `Con las bajas del verano te quedabas con ${sq.length} ${S.gender === 'F' ? 'jugadoras' : 'jugadores'} en el primer equipo, pocos para una temporada entera. ` +
      'La secretaría técnica ha tapado los huecos con contratos baratos de un año. ' +
      (signed.length ? `Agentes libres: ${names(signed)}. ` : '') +
      (kids.length ? `${S.gender === 'F' ? 'Chavalas' : 'Chavales'} de la zona: ${names(kids)}. ` : '') +
      'Si fichas o renuevas a tiempo, no hará falta.', 'club');
    return signed.concat(kids).map(p => p.name);
  }

  function develop(S, p) {
    p.age++;
    const before = p.ovr;
    let d = 0;
    const apps = (S.stats[p.id] || [0])[0];
    const playBonus = apps >= 20 ? 1.15 : apps >= 8 ? 1 : 0.85;
    const grow = (p.club === S.user ? TL.Manager.B(S).youthGrowth : 1) * TL.Locker.growth(S, p);
    // Tus jugadores (y tus cedidos) ya han crecido semana a semana durante la temporada
    const weekly = TL.Locker.grows(S, p);
    if (p.age <= 23) d = weekly ? 0 : Math.round((p.pot - p.ovr) * U.rand(0.18, 0.45) * playBonus * grow);
    else if (p.age <= 27) d = weekly ? 0 : p.pot > p.ovr ? Math.round((p.pot - p.ovr) * U.rand(0.2, 0.6)) : U.int(-1, 1);
    else if (p.age <= 30) d = U.int(-2, 1);
    else if (p.age <= 32) d = U.int(-3, 0);
    else d = U.int(-5, -1);
    if (d < 0 && TL.Eco && TL.Eco.keepsShape(S, p)) d = 0;   // el gimnasio cuida a tus mejores veteranos
    p.ovr = U.clamp(p.ovr + d, 30, 95);
    // El potencial se ajusta: nunca por debajo de la media; con la edad converge
    if (p.age >= 27 && !(TL.Events && TL.Events.isLB(S, p.id) && p.ovr < p.pot)) p.pot = p.ovr;
    else p.pot = Math.max(p.ovr, p.pot + U.int(-2, 1));
    const delta = p.ovr - before;
    if (delta) p.st = p.st.map(v => U.clamp(v + delta, 15, 99));
    p.fit = 100; p.inj = 0; p.sus = 0;
    if (TL.Locker.grows(S, p)) TL.Locker.pushHist(S, p);
    TL.Locker.afterDevelop(S, p);
  }

  /** Arranca la temporada siguiente tras endSeason. */
  function newSeason(S) {
    if (TL.Staff && TL.Staff.newSeason) TL.Staff.newSeason(S);
    S.season++;
    S.week = 0;
    S.endDone = false;
    S.jobOffers = null;
    if (TL.Presion) TL.Presion.newSeason(S);
    if (TL.Cloacas) TL.Cloacas.newSeason(S);
    S.stats = {};
    S.neg = {};
    S.tlog = [];
    S.over = false;
    S.results = [];
    if (TL.Commerce && TL.Commerce.finCarry) TL.Commerce.finCarry(S);   // premios y lo del final, a la primera jornada
    S.fin = W.newFin();
    S.log = { crowd: {} };
    compactPlayers(S);
    W.dirty(S);
    if (TL.Train) TL.Train.newSeason(S);
    makeFixtures(S);
    setObjective(S);
    TL.Cups.newSeason(S);
    S.tactics.slots = E.autoLineup(W.squad(S, S.user), S.tactics.formation, false);
    TL.Commerce.newSeason(S);
    for (const p of W.squad(S, S.user)) if (p.mor == null) p.mor = 70;
    TL.Game.mail(S, `Temporada ${U.seasonLabel(S.season)}`,
      `Objetivo de la directiva: ${S.board.text}. Presupuesto salarial: ${U.money(S.clubs[S.user].wageBudget)}/sem. ` +
      'El mercado de verano está abierto hasta la jornada 3.', 'board');
    TL.Market.aiListings(S);
    if (TL.Events) TL.Events.newSeason(S);
    if (TL.Oficio) TL.Oficio.newSeason(S);
    if (TL.Eco) TL.Eco.newSeason(S);
  }

  /** Elimina del array a los jugadores generados ya retirados (y reasigna ids). */
  function compactPlayers(S) {
    const keep = S.players.filter(p => !(p.gen && p.club === -2));
    if (keep.length === S.players.length) return;
    const remap = new Map();
    keep.forEach((p, i) => { remap.set(p.id, i); p.id = i; });
    S.players = keep;
    S.tactics.slots = (S.tactics.slots || []).map(id => remap.has(id) ? remap.get(id) : -1);
    if (TL.Locker) TL.Locker.remap(S, remap);
    if (TL.Train) TL.Train.remap(S, remap);
    if (TL.Events) TL.Events.remap(S, remap);
    if (TL.Oficio) TL.Oficio.remap(S, remap);
    if (TL.Eco) TL.Eco.remap(S, remap);
    for (const n of S.news || []) n.pid = n.pid >= 0 && remap.has(n.pid) ? remap.get(n.pid) : -1;
    for (const m of S.inbox) if (m.data && m.data.pid != null) m.done = true;
  }

  TL.Season = { roundRobin, makeFixtures, nextFixture, table, promoInfo, promoFormat, promoStart, setObjective, playRound, endSeason, newSeason };
})();
