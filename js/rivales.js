/* TOUCHLINE — los entrenadores rivales, con memoria
 *
 * js/coach.js decide con qué salen; aquí está quiénes son y qué hay entre vosotros:
 *  - Manías. Cada uno tiene una conocida y otra que se descubre jugando contra él. No son adorno: cambian lo que hace
 *    en el partido y todas tienen su manera de aprovecharse.
 *  - Carácter (caliente, frío o vanidoso). No se sabe hasta que le dices algo antes de un partido y ves cómo responde.
 *  - Memoria. Balance contra ti, la última vez y a qué sueles jugar: cuantas más veces os veis, más te prepara.
 *  - Trato. De enemigos íntimos a respeto. Los enemigos suben lo que hay en juego; los que te respetan te cuentan cosas.
 *  - Carrera. Al que echan no desaparece: vuelve en otro banquillo, con su memoria. Y al que lo hace bien se lo llevan.
 *
 * Las manías y el carácter salen del nombre (siempre los mismos), así que solo se guarda lo vivido contigo.
 * Los efectos van sobre el plan y la mentalidad; los pocos que tocan la fuerza no pasan del 2 %.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { F, U } = TL;
  const P = () => TL.Plan;

  // d: lo que hace · use: cómo se aprovecha · sus: lo que notas la primera vez, sin estar aún seguro
  const MANIAS = {
    terco: { n: 'No se baja del burro', d: 'Sale con una idea y muere con ella, vaya como vaya el partido.', use: 'Mira a qué juega y cambia tú: no va a responder.', sus: 'Iba perdiendo y no movió nada. ¿Cabezonería o casualidad?' },
    panico: { n: 'Pierde los papeles', d: 'Si llega por detrás al descanso, se lanza a por todas mucho antes de tiempo.', use: 'Marca antes del descanso y ten gente rápida para la espalda.', sus: 'Salió del descanso a tumba abierta. Pronto para ir así.' },
    candado: { n: 'Marca y echa el candado', d: 'En cuanto se pone por delante, se mete atrás.', use: 'Si marca primero, abre el campo por las bandas.', sus: 'Marcaron y se metieron en su área enseguida.' },
    espejo: { n: 'Copia lo que ve', d: 'Sale a jugar como jugaste tú la última vez.', use: 'Piensa qué le gana a tu último plan y sal con eso.', sus: 'Jugaron clavado a como jugamos nosotros la semana pasada.', susF: 'Jugaron clavado a como jugamos nosotras la semana pasada.' },
    grande: { n: 'Se crece con los grandes', d: 'Contra equipos mejores que el suyo, su equipo corre el doble.', use: 'Si eres el favorito, sal con lo mejor: no es día de rotar.', sus: 'Para ser peores, corrieron como si les fuera la vida.' },
    fuera: { n: 'Fuera de casa se encoge', d: 'Lejos de su campo sale a no perder.', use: 'En tu casa, ábrele por fuera y ten paciencia.', sus: 'Vinieron a defender desde el primer minuto.' },
    lena: { n: 'Sus equipos pegan', d: 'Corta el juego a base de faltas.', use: 'Saldrán tarjetas: ten a mano a quien mejor lance las faltas.', sus: 'Muchas faltas, y todas donde duele.' },
    descanso: { n: 'Todo lo arregla en el descanso', d: 'En el vestuario cambia el plan para hacerte daño con lo que ha visto.', use: 'Cambia tú también al volver: habrá preparado lo de antes.', sus: 'Tras el descanso eran otro equipo.' },
    fijos: { n: 'No rota nunca', d: 'Repite once aunque lleguen sin piernas.', use: 'Hazles correr: al final no les quedan piernas.', sus: 'Sacó a gente que no se tenía en pie.' }
  };
  const IDS = Object.keys(MANIAS);
  const TEMPS = {
    caliente: { n: 'Sangre caliente', d: 'Salta a la mínima. Si le picas, sale a comerte y deja huecos, pero con el equipo enchufado.' },
    frio: { n: 'Hielo', d: 'Nada de lo que digas le mueve un pelo.' },
    vanidoso: { n: 'Le gusta gustarse', d: 'Con un elogio se confía y sale a lucirse. Si le picas, se encierra a estudiarte.' }
  };

  // Quien no se baja del burro no puede ser a la vez el que lo cambia todo
  const MUDA = ['panico', 'candado', 'descanso'];
  const clash = (a, b) => (a === 'terco' && MUDA.includes(b)) || (b === 'terco' && MUDA.includes(a));
  const h = (co, k) => F.hash(co.name + k) % 9973;
  /** La manía conocida, la que hay que descubrir y el carácter (siempre los mismos para el mismo entrenador). */
  function traits(co) {
    const a = h(co, 'mania') % IDS.length;
    let b = (a + 1 + h(co, 'oculta') % (IDS.length - 1)) % IDS.length;
    while (b === a || clash(IDS[a], IDS[b])) b = (b + 1) % IDS.length;
    return { pub: IDS[a], hid: IDS[b], temp: Object.keys(TEMPS)[h(co, 'temple') % 3] };
  }
  const has = (co, id) => { if (!co) return false; const t = traits(co); return t.pub === id || t.hid === id; };
  /** Lo vivido contigo. b: victorias, empates y derrotas tuyas · rel: trato (-100 a 100) · mem: tus planes contra él ·
   *  ev: veces que se le ha visto la manía oculta (2 = confirmada) · tk: se le conoce el carácter · tr: último truco. */
  const X = co => co.x || (co.x = { b: [0, 0, 0], rel: 0, mem: {}, ev: 0, tk: 0, tr: null, last: null });
  const met = co => (co && co.x ? co.x.b[0] + co.x.b[1] + co.x.b[2] : 0);
  const rel = co => (co && co.x ? co.x.rel : 0);
  const bump = (co, v) => { const x = X(co); x.rel = U.clamp(Math.round(x.rel + v), -100, 100); };
  const enemy = co => rel(co) <= -40 && met(co) >= 2;
  const friend = co => rel(co) >= 30;
  const relWord = co => (enemy(co) ? ['Enemigos íntimos', 'low'] : rel(co) <= -15 ? ['Hay cuentas pendientes', 'mid'] : friend(co) ? ['Os respetáis', 'ok'] : rel(co) >= 12 ? ['Buen trato', 'ok'] : met(co) ? ['Trato correcto', ''] : ['No os conocéis', '']);
  /** A qué juegas casi siempre contra él (con dos partidos o más, y si repites más de la mitad). */
  function habit(co) {
    const m = co && co.x && co.x.mem, n = met(co);
    if (!m || n < 2) return null;
    const [k, v] = Object.entries(m).sort((a, b) => b[1] - a[1])[0] || [];
    if (!k || v < 2 || v / n <= 0.5) return null;
    const [b, p, l] = k.split('/');
    return { b, p, l };
  }

  // ------------------------------------------------------------ Lo que le dices antes del partido
  function key(S) { const nm = TL.Intel && TL.Intel.next(S); return nm ? `${S.season}:${S.week}:${nm.opp}:${nm.cup ? 1 : 0}` : null; }
  const said = S => (S.riv && S.riv.key === key(S) ? S.riv : null);
  const SAY = {
    elogio: { n: 'Elogiarle', d: 'Buenas palabras ante los medios.' },
    pique: { n: 'Picarle', d: 'Una pulla con nombre y apellidos. Si luego pierdes, te la recordarán.' }
  };
  const REACT = {
    pique: { caliente: 'Responde a gritos en su rueda de prensa. Saldrá a comerte: su equipo, enchufado, y la espalda, libre.', frio: 'Se encoge de hombros. «Hablamos en el campo.» No ha servido de nada, y tus palabras están colgadas en su vestuario.', vanidoso: 'Ni contesta. Te cuentan que lleva dos noches viendo vídeos tuyos.' },
    elogio: { caliente: 'Te da las gracias y baja el tono. Será un partido más limpio.', frio: 'Da las gracias sin levantar la vista. No ha servido de nada.', vanidoso: 'Se le hincha el pecho. Quiere lucirse: saldrá a tocar y a que le vean.' }
  };
  function say(S, k) {
    const nm = TL.Intel && TL.Intel.next(S);
    if (!nm || !SAY[k] || said(S)) return null;
    const co = TL.Coach.of(S, nm.opp), x = X(co), t = traits(co).temp;
    const old = x.tr === k;   // el mismo truco dos veces seguidas no cuela
    S.riv = { key: key(S), k, dud: old, txt: old ? 'Ya se lo dijiste la última vez y te ve venir: esta vez no cuela.' : REACT[k][t] };
    if (!old) x.tk = 1;
    x.tr = k;
    bump(co, k === 'pique' ? -18 : old ? 2 : 12);
    return S.riv;
  }

  // ------------------------------------------------------------ En el partido
  const see = (M, i, id) => { (M.rivSeen || (M.rivSeen = [{}, {}]))[i][id] = 1; };
  /** Al empezar: las manías de salida y lo que le hayas dicho. Se llama con el plan y la mentalidad ya elegidos. */
  function start(M) {
    const S = M.S;
    if (S.mode === 'tour') return;
    [0, 1].forEach(i => {
      const t = M.teams[i], co = t.coach, u = M.teams[1 - i];
      if (t.isUser || !co || !t.plan) return;
      const ment = m => { t.mentality = t.baseMent = t.start.mentality = m; };
      const plan = o => { Object.assign(t.plan, o); };
      const lock = TL.Intel && TL.Intel.locked(S, t.club, u.club);   // si le has espiado, sale como te dijeron
      if (has(co, 'grande') && S.clubs[u.club].rep >= S.clubs[t.club].rep + 3) { t.day *= 1.018; see(M, i, 'grande'); }
      if (has(co, 'lena')) { t.foul = 1.3; see(M, i, 'lena'); }
      if (has(co, 'fijos') && t.onPitch.filter(o => M.P(o.pid).fit < 72).length >= 2) see(M, i, 'fijos');
      if (has(co, 'espejo') && u.isUser && S.tactics.last && P()) {
        const L = S.tactics.last;
        if (L.b !== 'mixto' || L.p !== 'media' || L.l !== 'media') { plan(L); see(M, i, 'espejo'); }
      }
      if (has(co, 'fuera') && i === 1 && !lock) { ment(0); plan({ p: 'espera', l: 'atras' }); see(M, i, 'fuera'); }
      const w = u.isUser ? said(S) : null;
      if (w && !w.dud) {
        const tp = traits(co).temp;
        if (w.k === 'pique') {
          if (tp === 'caliente') { if (!lock) ment(2); plan({ p: 'arriba', l: 'alta' }); t.day *= 1.01; t.foul = (t.foul || 1) * 1.25; }
          else t.day *= tp === 'frio' ? 1.006 : 1.012;
        } else if (tp === 'vanidoso') { plan({ b: 'toque', l: 'alta' }); if (!lock) ment(2); t.day *= 0.99; }
        else if (tp === 'caliente') t.foul = (t.foul || 1) * 0.75;
      }
      if (u.isUser && enemy(co)) t.day *= 1.006;   // estos partidos los juegan todos con el cuchillo entre los dientes
      t.basePlan = Object.assign({}, t.plan);
      t.start.plan = Object.assign({}, t.plan);
    });
    M._str = null;
  }
  /** Cada minuto. Devuelve true si la manía manda y el entrenador no hace lo que haría cualquiera. */
  function react(M, i) {
    const t = M.teams[i], co = t.coach;
    if (!co || M.S.mode === 'tour') return false;
    const d = M.score[i] - M.score[1 - i], m = M.min;
    if (has(co, 'terco')) { if (d < 0 && m >= 78) see(M, i, 'terco'); return true; }
    if (has(co, 'descanso') && m === 46 && !t.htPlan && P() && t.plan) {
      t.htPlan = true;
      const v = P().answer(M, i);
      if (v && P().change(M, i, 'b', v)) { t.basePlan.b = v; see(M, i, 'descanso'); }
    }
    if (has(co, 'panico') && d < 0 && m >= 46 && m < 60) { M.setMentality(i, 2, true); see(M, i, 'panico'); return true; }
    if (has(co, 'candado') && m < 84) {
      if (d > 0) { M.setMentality(i, 0, true); t.shut = true; see(M, i, 'candado'); return true; }
      if (t.shut) { t.shut = false; M.setMentality(i, t.baseMent, true); }
    }
    return false;
  }

  // ------------------------------------------------------------ Después del partido
  /** Apunta el partido en su memoria y en la tuya. Devuelve lo que va al repaso. */
  function after(M) {
    const S = M.S, ui = M.teams.findIndex(t => t.isUser);
    if (ui < 0 || S.mode === 'tour' || M._riv) return null;
    M._riv = true;
    const th = M.teams[1 - ui], me = M.teams[ui], co = th.coach;
    if (!co) return null;
    const x = X(co), tr = traits(co), g = M.score[ui], a = M.score[1 - ui], w = said(S);
    const wasEnemy = enemy(co), seen = (M.rivSeen && M.rivSeen[1 - ui]) || {};
    x.b[g > a ? 0 : g === a ? 1 : 2]++;
    x.last = { s: S.season, w: S.week, g, a };
    if (me.start.plan) { const k = [me.start.plan.b, me.start.plan.p, me.start.plan.l].join('/'); x.mem[k] = (x.mem[k] || 0) + 1; }
    const out = { name: co.name, sus: null, found: null, wasEnemy, now: null, said: w && !w.dud ? w.k : null };
    if (x.ev < 2 && seen[tr.hid]) { x.ev++; if (x.ev >= 2) out.found = tr.hid; else out.sus = tr.hid; }
    // El trato: las goleadas escuecen, los partidos igualados unen, y las rojas no ayudan
    bump(co, Math.abs(g - a) >= 3 ? -9 : g === a ? 4 : 1);
    if (!w) x.tr = null;   // un partido callado y el truco vuelve a valer
    if (M.stats.red[0] + M.stats.red[1] > 0) bump(co, -4);
    const NF = TL.News && TL.News.fx, mor = v => { if (NF && NF.teamMor) NF.teamMor(S, v); };
    if (w && w.k === 'pique' && g !== a) {
      mor(g > a ? 2 : -2);
      if (g < a) { S.board.conf = U.clamp(S.board.conf - 1.5, 0, 100); if (TL.Presion) TL.Presion.log(S, -1.5, `Picaste a ${co.name} y perdiste`); }
    }
    if (wasEnemy && g !== a) {
      mor(g > a ? 2 : -1.5);
      if (NF && NF.fans) NF.fans(S, g > a ? 0.006 : -0.004);
    }
    if (enemy(co) && !wasEnemy) {
      out.now = 'enemy';
      TL.News.add(S, 'club', `${S.manager} y ${co.name}, enemigos íntimos`, `Ya no se saludan. El próximo ${S.clubs[S.user].name} – ${S.clubs[th.club].name} promete.`, th.club, null, 'neu');
    }
    if (g < a && (wasEnemy || (w && w.k === 'pique'))) {
      TL.Game.mail(S, `Un mensaje de ${co.name}`, U.pick([
        `«Muy bonito lo de la rueda de prensa. ${a}-${g}. Guárdalo de recuerdo.»`,
        `«${a}-${g}. No hace falta que contestes.»`,
        `«He pedido que me enmarquen el marcador. ${a}-${g}. ¿Te mando una copia?»`]), 'news');
    }
    if (w) S.riv = null;
    return out;
  }
  /** Frases para el repaso del Profe. */
  function lines(S, r) {
    if (!r) return [];
    const out = [];
    if (r.found) out.push({ k: 'hind', t: `Ya van dos veces: a ${r.name} le conozco la manía. **${MANIAS[r.found].n}**. ${MANIAS[r.found].use}` });
    else if (r.sus) out.push({ k: 'sys', t: `Me quedo con un detalle de ${r.name}: ${lower((S.gender === 'F' && MANIAS[r.sus].susF) || MANIAS[r.sus].sus)} Si lo repite, lo apunto.` });
    if (r.now === 'enemy') out.push({ k: 'day', t: `Con ${r.name} ya no hay vuelta atrás: **sois enemigos íntimos**. Contra su equipo se jugará algo más que tres puntos.` });
    return out;
  }
  const lower = t => (t[0] === '¿' ? t : t[0].toLowerCase() + t.slice(1));

  // ------------------------------------------------------------ La vida de los banquillos
  const pool = S => S.coachPool || (S.coachPool = []);
  /** El que se queda sin equipo espera: vuelve en otro banquillo. */
  function release(S, co) {
    if (!co) return;
    const L = pool(S);
    if (!L.some(c => c.name === co.name)) L.unshift(Object.assign({}, co, { week: null, out: S.season }));
    // Caben 40: primero se olvidan los que nunca se han cruzado contigo
    while (L.length > 40) { let i = L.length - 1; for (let k = L.length - 1; k >= 0; k--) if (!met(L[k])) { i = k; break; } L.splice(i, 1); }
  }
  /** ¿Hay alguien en paro que le vaya a este club? Prefieren a los que ya conocen el banquillo (y tú a ellos). */
  function hire(S, clubId, avoidStyle, not) {
    const L = pool(S).filter(c => c.style !== avoidStyle && c.name !== not);
    if (!L.length || Math.random() > 0.65) return null;
    const co = U.weighted(L, c => 1 + Math.min(4, met(c)) * 1.5);
    S.coachPool = pool(S).filter(c => c !== co);
    delete co.out;
    co.since = S.season;
    return co;
  }
  function backNote(S, co) {
    if (!met(co)) return '';
    const [v, e, d] = co.x.b;
    return ` Ya se ha cruzado con ${S.manager}: ${v} ${v === 1 ? 'victoria' : 'victorias'}, ${e} ${e === 1 ? 'empate' : 'empates'} y ${d} ${d === 1 ? 'derrota' : 'derrotas'} contra su equipo.`;
  }
  /** Fin de temporada: a quien ha hecho mucho más de lo esperado en tu liga se lo lleva un club mayor. tab: la clasificación. */
  function summer(S, tab) {
    if (!S.coaches || S.mode === 'tour') return;
    const ids = tab.map(r => r.id), exp = ids.slice().sort((a, b) => S.clubs[b].rep - S.clubs[a].rep);
    let n = 0;
    const done = new Set();
    ids.forEach((id, pos) => {
      if (n >= 2 || id === S.user || done.has(id) || exp.indexOf(id) - pos < 4 || Math.random() > 0.55) return;
      const co = TL.Coach.of(S, id), from = S.clubs[id];
      const up = S.clubs.filter(c => c.id !== S.user && c.league === from.league && c.rep > from.rep + 1.5 && c.id !== id && !done.has(c.id) && ids.indexOf(c.id) > exp.indexOf(c.id));
      if (!co || !up.length) return;
      const to = U.pick(up), old = S.coaches[to.id];
      release(S, old);
      co.since = S.season + 1; co.week = null;
      S.coaches[to.id] = co;
      S.coaches[id] = hire(S, id, null, old && old.name) || TL.Coach.make(S, id);
      S.coaches[id].since = S.season + 1; S.coaches[id].week = null;
      n++; done.add(to.id); done.add(id);
      TL.News.add(S, 'club', `${to.name} ficha a ${co.name}`, `Acabó ${pos + 1}º con ${from.name} y da el salto. En su lugar llega ${S.coaches[id].name}.${backNote(S, co)}`, to.id, null, 'neu');
    });
  }
  /** Cada semana: quien te respeta puede contarte la manía del próximo rival. */
  function weekly(S) {
    if (S.mode === 'tour' || !S.coaches || S.over) return;
    const nm = TL.Intel && TL.Intel.next(S);
    if (!nm || Math.random() > 0.3) return;
    const co = TL.Coach.of(S, nm.opp);
    if (!co || X(co).ev >= 2) return;
    const pals = S.coaches.filter((c, id) => c && c !== co && id !== S.user && friend(c)).concat(pool(S).filter(friend));
    if (!pals.length) return;
    const pal = U.pick(pals), m = MANIAS[traits(co).hid];
    X(co).ev = 2;
    bump(pal, -8);   // los favores se gastan
    TL.Game.mail(S, `${pal.name} te echa un cable`, `«Juegas contra ${co.name}, ¿no? Te cuento una cosa y no te la he dicho yo. ${m.d} ${m.use} Me debes una.»`, 'news');
  }

  // ------------------------------------------------------------ Guardado
  const pack = co => (co.x || co.week != null ? { x: co.x, week: co.week } : 0);
  function unpack(co, e) { if (e) { if (e.x) co.x = e.x; if (e.week != null) co.week = e.week; } return co; }

  // ------------------------------------------------------------ Pantallas
  const esc = t => U.esc(t);
  const bal = co => { const [v, e, d] = X(co).b; return `${v} · ${e} · ${d}`; };
  /** Una línea para la tarjeta del partido. */
  function line(S, opp) {
    const co = TL.Coach.of(S, opp);
    if (!co) return '';
    const n = met(co), t = traits(co), r = relWord(co);
    const tail = n ? `<span class="feel ${r[1]}">${r[0]}</span> · contra tu equipo: ${bal(co)}` : `Dicen que… ${lower(MANIAS[t.pub].n)}`;
    return `<button class="nm-coach riv-line" data-act="riv-open" data-club="${opp}"><span class="grow">Banquillo rival: <b>${esc(co.name)}</b><small>${tail}</small></span>${TL.ic('eye')}<i aria-hidden="true">›</i></button>`;
  }
  /** La ficha de un entrenador. */
  /** La cara del entrenador: con el color de su club por debajo de la chaqueta. */
  function coFace(S, club, cls) {
    const co = TL.Coach.of(S, club), L = S.leagues[S.clubs[club].league], nat = (S.nations || []).find(n => n[0] === (L && L.country));
    return TL.Gente ? TL.Gente.face(TL.Gente.other({ name: co.name, code: nat && nat[1], shirt: TL.Cara.kit(S.clubs[club])[0].map(v => Math.round(v * 0.55)) }), cls) : '';
  }
  function html(S, club) {
    const co = TL.Coach.of(S, club), t = traits(co), x = X(co), n = met(co), r = relWord(co), hb = habit(co);
    const nm = TL.Intel && TL.Intel.next(S), isNext = nm && nm.opp === club, w = isNext ? said(S) : null;
    const man = (id, tag) => `<div class="riv-man"><small>${tag}</small><b>${MANIAS[id].n}</b><p>${MANIAS[id].d}</p><p class="riv-use">${TL.ic('bulb')}<span>${MANIAS[id].use}</span></p></div>`;
    const last = x.last ? `La última vez, ${x.last.g}-${x.last.a}${x.last.s === S.season ? ` en la jornada ${x.last.w + 1}` : ' hace alguna temporada'}.` : 'Nunca os habéis enfrentado.';
    return `<div class="riv">
      <div class="riv-id">${coFace(S, club, 'talk')}<p class="note">${esc(S.clubs[club].name)} · fama de técnico ${TL.Coach.styleOf(co).name}</p></div>
      <div class="riv-top"><div><small>Contra tu equipo</small><b class="num">${n ? bal(co) : '—'}</b>${n ? '<small>ganados · empatados · perdidos</small>' : ''}</div>
        <div><small>Trato</small><b class="feel ${r[1]}">${r[0]}</b></div></div>
      <p class="note">${last}${hb ? ` <b>Te tiene estudiado:</b> espera que juegues ${P().describe(hb)}.` : n >= 2 ? ' No sabe por dónde le vas a salir.' : ''}</p>
      ${man(t.pub, 'Lo que se dice')}
      ${x.ev >= 2 ? man(t.hid, 'Lo que has descubierto') : `<div class="riv-man off"><small>Otra manía</small><b>${x.ev ? 'Hay una sospecha' : 'Sin descubrir'}</b><p>${x.ev ? esc((S.gender === 'F' && MANIAS[t.hid].susF) || MANIAS[t.hid].sus) : 'Se descubre jugando contra su equipo. El Profe estará atento.'}</p></div>`}
      <div class="riv-man ${x.tk ? '' : 'off'}"><small>Carácter</small><b>${x.tk ? TEMPS[t.temp].n : 'Por ver'}</b><p>${x.tk ? TEMPS[t.temp].d : 'Dile algo antes del partido y verás cómo responde.'}</p></div>
      ${isNext ? `<div class="group-title">Antes del partido</div>${w ? `<p class="riv-res">${TL.ic('speech')}<span>${esc(w.txt)}</span></p>`
        : `<div class="riv-say">${Object.entries(SAY).map(([k, o]) => `<button class="btn" data-act="riv-say" data-k="${k}" data-club="${club}">${o.n}</button>`).join('')}</div>
        <p class="note">${x.tr ? `La última vez probaste a ${x.tr === 'pique' ? 'picarle' : 'elogiarle'}: dos veces seguidas no cuela. ` : ''}Una sola vez por partido. ${SAY.pique.d}</p>`}` : ''}
      <button class="btn ghost block mt" data-act="riv-list">Los banquillos de tu liga</button></div>`;
  }
  /** Todos los de tu liga, primero con quienes más historia tienes. */
  function listHtml(S) {
    const L = TL.World.userLeague(S).clubs.filter(id => id !== S.user).map(id => ({ id, co: TL.Coach.of(S, id) })).filter(o => o.co)
      .sort((a, b) => Math.abs(rel(b.co)) + met(b.co) * 3 - Math.abs(rel(a.co)) - met(a.co) * 3);
    return `<div class="riv-list">${L.map(({ id, co }) => { const r = relWord(co), t = traits(co);
      return `<button class="riv-row" data-act="riv-open" data-club="${id}">${TL.UI.crest(S.clubs[id], 'sm')}<span class="grow"><b>${esc(co.name)}</b><small>${MANIAS[t.pub].n}${X(co).ev >= 2 ? ' · ' + MANIAS[t.hid].n : ''}</small></span><span class="riv-r"><span class="feel ${r[1]}">${met(co) ? r[0] : '—'}</span>${met(co) ? `<small class="num">${bal(co)}</small>` : ''}</span></button>`; }).join('')}</div>`;
  }
  const UI = TL.UI, A = UI && UI.actions;
  if (A) {
    const open = club => { const S = TL.Game.S; UI.sheet(`<div class="riv-art${S.gender === 'F' ? ' f' : ''}" aria-hidden="true"></div>` + UI.sheetHead(esc(TL.Coach.of(S, club).name)) + html(S, club), { onClose: UI.onSheetClose }); };
    A['riv-open'] = el => open(+el.dataset.club);
    A['riv-list'] = () => UI.sheet(UI.sheetHead('Banquillos') + listHtml(TL.Game.S), { onClose: UI.onSheetClose });
    A['riv-say'] = el => { const S = TL.Game.S; const club = +el.dataset.club, ok = say(S, el.dataset.k); if (ok) TL.Game.save(); open(club);
      const co = TL.Coach.of(S, club); if (ok) UI.speakEl(document.querySelector('.sheet .riv-res span'), { seed: TL.Cara._hash(co.name) % 9973, fem: TL.Gente.femName(co.name) }, 250); };
  }

  TL.Rivales = { MANIAS, TEMPS, traits, has, X, met, rel, bump, enemy, friend, habit, said, say, start, react, after, lines, release, hire, backNote, summer, weekly, pack, unpack, line, html, listHtml };
})();
