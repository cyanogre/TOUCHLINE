/* TOUCHLINE — el entrenamiento de la semana y la conjunción del equipo
 *
 * Mejorar un club no es solo fichar: también es cómo entrena y cuánto se entiende.
 *
 * Entrenamiento (lo eliges en Tácticas):
 *  - Intensidad. Suave: llegan más frescos y apenas hay lesiones, pero mejoran menos (resultados ahora). Fuerte:
 *    mejoran más (también los que ya están en su techo, poco a poco) y el equipo se conjunta antes; a cambio llegan
 *    más cansados y hay más lesiones en los entrenamientos (invertir en el futuro).
 *  - Lo que se trabaja. Juego: los jugadores mejoran algo más. Táctica: el equipo se conjunta antes. Físico: recuperan
 *    mejor.
 *
 * Conjunción: un once que repite, con el mismo sistema, se entiende de memoria y rinde más. Entre un equipo recién
 * hecho y uno que se entiende de memoria hay unos 0,2 goles por partido. Cambiar medio equipo de una semana a otra,
 * cambiar de sistema o meter muchos fichajes a la vez la baja unas semanas, hasta que los nuevos se conocen. Los
 * rivales tienen la de un equipo normal.
 *
 * Mejorar en el techo: los jugadores hechos (desde los 23) que ya no tienen margen pueden sacar algo más con buenos
 * partidos y entrenando fuerte (con un buen entrenador, más). Como mucho, tres puntos en toda su carrera.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { U } = TL;
  const W = () => TL.World;

  // gain / risk: lo que ganas y lo que arriesgas con cada intensidad, en palabras (sale en la tarjeta de Tácticas)
  const INT = [
    { n: 'Suave',
      gain: 'Llegan más frescos a cada partido y casi nadie se lesiona entrenando. Va bien con partidos seguidos o muchos tocados.',
      gainF: 'Llegan más frescas a cada partido y casi nadie se lesiona entrenando. Va bien con partidos seguidos o muchas tocadas.',
      risk: 'Los jóvenes crecen más despacio, los ya formados no sacan nada por encima de su techo y el equipo no se conjunta antes.',
      riskF: 'Las jóvenes crecen más despacio, las ya formadas no sacan nada por encima de su techo y el equipo no se conjunta antes.',
      rec: 1.08, grow: 0.75, inj: 0.35, coh: 0, late: 0 },
    { n: 'Normal',
      gain: 'Los jóvenes crecen a su ritmo y los ya formados que juegan bien pueden sacar algo más de su techo.',
      gainF: 'Las jóvenes crecen a su ritmo y las ya formadas que juegan bien pueden sacar algo más de su techo.',
      risk: 'Poca cosa: la forma se recupera como siempre y alguna lesión suelta, corta, en los entrenamientos.',
      rec: 1, grow: 1, inj: 1, coh: 0, late: 0.45 },
    { n: 'Fuerte',
      gain: 'Los jóvenes mejoran bastante más, los ya formados sacan más por encima de su techo y el equipo se conjunta antes. Se nota sobre todo la temporada que viene.',
      gainF: 'Las jóvenes mejoran bastante más, las ya formadas sacan más por encima de su techo y el equipo se conjunta antes. Se nota sobre todo la temporada que viene.',
      risk: 'Llegan algo más cansados a cada partido y hay muchas más lesiones en los entrenamientos, que además duran más: hasta un mes.',
      riskF: 'Llegan algo más cansadas a cada partido y hay muchas más lesiones en los entrenamientos, que además duran más: hasta un mes.',
      rec: 0.9, grow: 1.3, inj: 2.6, coh: 0.6, late: 1 }
  ];
  const FOC = {
    juego: { n: 'Juego', d: 'Técnica y remate: los jugadores mejoran algo más.', dF: 'Técnica y remate: las jugadoras mejoran algo más.', grow: 1.12, rec: 1, coh: 0 },
    tactica: { n: 'Táctica', d: 'Movimientos y sistema: el equipo se conjunta antes.', grow: 1, rec: 1, coh: 1 },
    fisico: { n: 'Físico', d: 'Resistencia: recuperan mejor de un partido a otro.', grow: 1, rec: 1.06, coh: 0 }
  };
  const BASE = 60;        // la conjunción de un equipo normal (la de los rivales)
  const K = 0.0009;       // cuánto pesa en el partido cada punto de conjunción por encima o por debajo
  const NEW_W = 5;        // semanas que tarda un fichaje en conocer a sus compañeros
  const LATE_MAX = 3;     // lo que puede sacar como mucho un jugador hecho por encima de su techo

  const abs = S => S.season * 60 + S.week;
  function st(S) {
    const T = S.tr || (S.tr = { i: 1, f: 'juego', coh: BASE, xi: [], form: null, known: null, late: {}, gain: {} });
    if (!T.known) { T.known = {}; for (const p of W().squad(S, S.user)) T.known[p.id] = 0; }   // los que ya estaban se conocen
    else for (const p of W().squad(S, S.user)) if (T.known[p.id] == null) T.known[p.id] = abs(S);   // fichajes, cedidos, canteranos que suben
    return T;
  }
  const recMult = S => { const T = st(S); return INT[T.i].rec * FOC[T.f].rec; };
  const growMult = S => { const T = st(S); return INT[T.i].grow * FOC[T.f].grow; };
  /** Lo que la conjunción suma o resta a tu equipo en el partido. */
  const cohMult = S => (S.tr ? 1 + (S.tr.coh - BASE) * K : 1);
  const cohWord = v => (v >= 88 ? 'De memoria' : v >= 72 ? 'Engrasado' : v >= 52 ? 'Se entienden' : v >= 36 ? 'Se están conociendo' : 'Cada uno a lo suyo');
  const cohTone = v => (v >= 52 ? '' : v >= 36 ? 'warn' : 'bad');

  /** Tras cada jornada: conjunción, lesiones de entrenamiento y lo que sacan los jugadores hechos. */
  function week(S, results) {
    if (S.mode === 'tour') return;
    const T = st(S), now = abs(S);
    const mine = (results || []).find(r => r.h === S.user || r.a === S.user);
    const sq = W().squad(S, S.user);
    if (mine && TL.Plan) TL.Plan.week(S, INT[T.i].coh + FOC[T.f].coh);   // el plan de juego se ensaya jugándolo
    if (mine && mine.starters) {
      const xi = mine.starters.filter(id => S.players[id] && S.players[id].club === S.user);
      const form = S.lastForm && S.lastForm[S.user];
      let d = 0;
      if (T.xi.length) {
        const ov = xi.filter(id => T.xi.includes(id)).length;
        d += ov >= 10 ? 1.2 : ov >= 9 ? 0.9 : ov >= 7 ? 0.3 : ov >= 5 ? -0.8 : -2;
      }
      // Estrenar sistema desordena… salvo con «Pizarra» 2
      if (T.form) d += form === T.form ? 0.3 : TL.Manager.lvl(S, 'tac1') >= 2 ? 0 : -2;
      d += INT[T.i].coh + FOC[T.f].coh;
      if (d > 0) d *= U.clamp((100 - T.coh) / 40, 0.1, 1);   // cuanto mejor se entienden, más cuesta subir
      const nw = TL.Eco ? TL.Eco.adapt(S, NEW_W) : NEW_W;   // con campos nuevos, antes (js/eco.js)
      for (const id of xi) if (T.known[id] && now - T.known[id] < nw) d -= 0.9;   // un nuevo en el once
      T.coh = U.clamp(T.coh + d, TL.Eco ? TL.Eco.cohFloor(S) : 15, 100);
      T.xi = xi; T.form = form;
      lateGrowth(S, T, mine);
    }
    // Lesiones en los entrenamientos (más cuanto más fuerte se entrena)
    const pInj = 0.0015 * INT[T.i].inj;
    for (const p of sq) {
      if (p.inj > 0 || Math.random() >= pInj) continue;
      const w = TL.Oficio ? TL.Oficio.weeks(S, p, U.int(1, T.i === 2 ? 4 : 2)) : U.int(1, T.i === 2 ? 4 : 2);
      p.inj = w;
      TL.Game.mail(S, 'Parte médico', `${p.name} se ha lesionado en el entrenamiento: ${w} semana${w > 1 ? 's' : ''} de baja.${T.i === 2 ? ' Se está entrenando muy fuerte.' : ''}`, 'med');
    }
  }
  /** Los que ya están en su techo también mejoran, poco, con buenos partidos y entrenando fuerte. */
  function lateGrowth(S, T, mine) {
    const rate = INT[T.i].late;
    if (!rate) return;
    const coach = TL.Staff && TL.Staff.lv ? 1 + 0.08 * TL.Staff.lv(S, 'coach') : 1;
    const LK = TL.Locker, L = LK && LK.state ? LK.state(S) : null;
    for (const id in mine.ratings || {}) {
      const p = S.players[id], r = mine.ratings[id];
      if (!p || p.club !== S.user || p.age < 23 || p.age > 31 || p.pot - p.ovr > 1 || (T.gain[id] || 0) >= LATE_MAX) continue;
      const rf = r >= 7.5 ? 1.5 : r >= 7 ? 1.2 : r >= 6.5 ? 1 : r >= 6 ? 0.5 : 0;
      const af = p.age <= 27 ? 1 : p.age <= 29 ? 0.7 : 0.4;
      const plan = LK && LK.planMult ? LK.planMult(S, p) : 1;   // con plan a medida también se saca algo más
      T.late[id] = (T.late[id] || 0) + 0.05 * rate * rf * af * coach * FOC[T.f].grow * plan;
      if (T.late[id] < 1) continue;
      T.late[id] -= 1;
      T.gain[id] = (T.gain[id] || 0) + 1;
      if (LK && LK.upLater && L) LK.upLater(S, p);   // se nota el miércoles, en el entrenamiento
      else { p.ovr++; p.pot = Math.max(p.pot, p.ovr); }
    }
  }
  /** Verano: unos se van de vacaciones, otros se van del club; la conjunción baja algo. */
  function newSeason(S) {
    if (!S.tr) return;
    const T = S.tr;
    T.coh = BASE + (T.coh - BASE) * 0.6;
    T.xi = []; T.form = null;
    const ids = new Set(W().squad(S, S.user).map(p => p.id));
    for (const id in T.known) if (!ids.has(+id)) delete T.known[id];
    for (const id in T.late) if (!ids.has(+id)) delete T.late[id];
  }
  /** Club nuevo: la plantilla se conoce, pero no a ti ni a tu sistema. */
  function newClub(S) {
    const keep = S.tr ? { i: S.tr.i, f: S.tr.f } : {};
    S.tr = null;
    const T = st(S);
    Object.assign(T, keep, { coh: 45 });
  }
  /** Los ids cambian al compactar la lista de jugadores cada verano. */
  function remap(S, map) {
    const T = S.tr;
    if (!T) return;
    const by = o => { const out = {}; for (const k in o) { if (map.has(+k)) out[map.get(+k)] = o[k]; } return out; };
    T.known = by(T.known || {}); T.late = by(T.late || {}); T.gain = by(T.gain || {});
    T.xi = (T.xi || []).filter(id => map.has(id)).map(id => map.get(id));
  }
  function set(S, k, v) {
    const T = st(S);
    if (k === 'i' && INT[v]) T.i = v;
    else if (k === 'f' && FOC[v]) T.f = v;
  }
  /** Cuántos del once aún no se conocen con el resto. */
  function newcomers(S) {
    const T = st(S), now = abs(S);
    return W().squad(S, S.user).filter(p => T.known[p.id] && now - T.known[p.id] < NEW_W);
  }

  // ------------------------------------------------------------ Tarjeta (Tácticas)
  function card(S) {
    if (S.mode === 'tour') return '';
    const T = st(S), esc = U.esc, nw = newcomers(S);
    const seg = (k, list, cur) => `<div class="seg" role="radiogroup">${list.map(([v, n]) => `<button role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="tr-set" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
    const pct = Math.round(T.coh);
    const description = option => esc((S.gender === 'F' && option.dF) || option.d);
    return `<div class="card tr-card"><h2 style="margin-bottom:10px">Entrenamiento</h2>${TL.Reunion ? TL.Reunion.inline(S) : ''}
      <div class="tr-lbl">Intensidad</div>${seg('i', INT.map((x, i) => [i, x.n]), T.i)}
      <p class="note"><b>Ganas:</b> ${esc((S.gender === 'F' && INT[T.i].gainF) || INT[T.i].gain)}</p><p class="note"><b>Arriesgas:</b> ${esc((S.gender === 'F' && INT[T.i].riskF) || INT[T.i].risk)}</p>
      <div class="tr-lbl">Lo que se trabaja</div>${seg('f', Object.keys(FOC).map(k => [k, FOC[k].n]), T.f)}<p class="note">${description(FOC[T.f])}</p>
      <div class="tr-coh"><div class="row between"><span>Conjunción</span><b>${cohWord(T.coh)}</b></div>
        <div class="bar ${cohTone(T.coh)}" role="img" aria-label="Conjunción: ${cohWord(T.coh)}"><i style="width:${pct}%"></i></div>
        <p class="note">Un once que repite y con el mismo sistema se entiende de memoria y rinde más. Muchos cambios o muchos fichajes a la vez la bajan.${nw.length ? ` Aún se están adaptando: ${nw.slice(0, 4).map(p => esc(p.short)).join(', ')}${nw.length > 4 ? '…' : ''}.` : ''}</p></div>${TL.Deleg ? TL.Deleg.one(S, 'ent') : ''}</div>`;
  }
  const A = TL.UI && TL.UI.actions;
  if (A) A['tr-set'] = el => {
    const S = TL.Game.S, k = el.dataset.k, v = k === 'i' ? +el.dataset.v : el.dataset.v;
    set(S, k, v);
    if (TL.Reunion) TL.Reunion.decided(S, k);   // lo has decidido tú: esta semana no te lo vuelven a proponer
    TL.Game.save();
    TL.UI.refresh();
  };

  TL.Train = { INT, FOC, BASE, st, recMult, growMult, cohMult, cohWord, week, newSeason, newClub, remap, set, newcomers, card };
})();
