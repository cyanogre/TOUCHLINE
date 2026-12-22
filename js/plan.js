/* TOUCHLINE — el plan de juego
 *
 * El sistema dice dónde se coloca cada uno; el plan, a qué juega el equipo. Son tres decisiones:
 *  - Con el balón: tocar, por bandas, en largo o según venga.
 *  - Sin el balón: esperar, medio campo o arriba.
 *  - La defensa: atrás, en su sitio o adelantada.
 *
 * Ninguna es mejor que las demás. Lo que da cada una depende de tres cosas:
 *  - De quién tienes. Cuentan los atributos y no la media: un delantero rápido vale más con espacio a la espalda, y
 *    tocar con quien no sabe pasar regala balones. Se mira lo que destaca cada uno para su nivel, porque el nivel ya
 *    cuenta en la fuerza del equipo.
 *  - De lo que haga el rival. Su entrenador también tiene plan (según su estilo y su plantilla) y mira lo último que
 *    hiciste tú: si repites siempre lo mismo, te prepara el partido.
 *  - Del rodaje: lo que se ensaya y se juega sale mejor. Cambiar cada semana es adaptarse, pero nada sale redondo.
 *
 * Antes del partido solo se sabe lo que sabría un mánager: si el plan le va a tu plantilla. Lo que hizo el rival lo
 * cuenta el Profe en el repaso. Las partidas sin plan guardado juegan con el de siempre (todo en el medio: no suma ni resta).
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { F, U } = TL;
  const W = () => TL.World, E = () => TL.Engine;

  const OPT = {
    b: {
      n: 'Con el balón',
      o: {
        mixto: { n: 'Según venga', gain: 'Cada uno decide. No depende de tener un tipo de jugador.', gainF: 'Cada una decide. No depende de tener un tipo de jugadora.', risk: 'No le haces daño al rival en nada concreto.' },
        toque: { n: 'Tocar', gain: 'Más balón. Con buenos pasadores se salta la presión del rival.', gainF: 'Más balón. Con buenas pasadoras se salta la presión del rival.', risk: 'Contra un equipo encerrado cuesta encontrar huecos. Y si no hay pie, la presión os come.' },
        bandas: { n: 'Por bandas', gain: 'Abre a los equipos que se encierran. Pide gente rápida y con regate fuera, y un sistema que la tenga.', risk: 'Con un sistema estrecho no llega nadie al centro, y se pierde algo de balón.' },
        directo: { n: 'En largo', gain: 'Castiga a las defensas adelantadas si arriba hay velocidad o cuerpo, y se salta la presión.', risk: 'Regalas el balón. Contra una defensa metida atrás no hay espacio que atacar.' }
      }
    },
    p: {
      n: 'Sin el balón',
      o: {
        espera: { n: 'Esperar', gain: 'Cerráis los huecos y ahorráis piernas. En largo, sale la contra.', risk: 'Le das el balón al rival y robáis lejos de su portería.' },
        media: { n: 'Medio campo', gain: 'Ni mucho desgaste ni mucho riesgo.', risk: 'Al que toca bien le dejas pensar.' },
        arriba: { n: 'Arriba', gain: 'Ahoga al que quiere salir tocando y roba cerca del área.', risk: 'Cansa mucho y trae más faltas. Si juegan en largo, os saltan. Sin piernas, no sirve.' }
      }
    },
    l: {
      n: 'La defensa',
      o: {
        atras: { n: 'Atrás', gain: 'No hay espalda que atacar: tranquiliza si tus defensas son lentos.', gainF: 'No hay espalda que atacar: tranquiliza si tus defensas son lentas.', risk: 'El equipo se hunde, y las bandas del rival llegan.' },
        media: { n: 'En su sitio', gain: 'Equilibrada.', risk: 'Nada que el rival no espere.' },
        alta: { n: 'Adelantada', gain: 'El equipo juega junto y en campo rival. Va de la mano de presionar arriba.', risk: 'Deja la espalda libre: con defensas lentos o sin presionar, es un regalo.', riskF: 'Deja la espalda libre: con defensas lentas o sin presionar, es un regalo.' }
      }
    }
  };
  const DEF = { b: 'mixto', p: 'media', l: 'media' };
  const KEYS = ['b', 'p', 'l'];
  const ROD0 = 35;       // rodaje de lo que nunca se ha ensayado
  const AI_ROD = 75;     // el de los rivales con lo suyo

  const clean = P => { const o = {}; for (const k of KEYS) o[k] = P && OPT[k].o[P[k]] ? P[k] : DEF[k]; return o; };
  /** El plan del mánager (el de siempre si la partida aún no tiene). */
  const get = S => clean(S.tactics && S.tactics.plan);
  function rodOf(S, v) { const r = S.tactics && S.tactics.rod; return r && r[v] != null ? r[v] : ROD0; }
  const isNeutral = v => v === 'mixto' || v === 'media';

  // ------------------------------------------------------------ Cómo es cada equipo (lo que destaca para su nivel)
  const refs = {};
  /** Lo normal en cada puesto y a cada nivel (recta de cada atributo según la media). Se saca una vez de la base de datos. */
  function ref(S) {
    const key = (S.db || 'legacy') + S.gender;
    if (refs[key]) return refs[key];
    const acc = {};
    for (const p of S.players) {
      if (!p.st || p.gen) continue;
      const a = acc[p.pos] || (acc[p.pos] = { n: 0, x: 0, xx: 0, y: [0, 0, 0, 0, 0, 0], xy: [0, 0, 0, 0, 0, 0] });
      a.n++; a.x += p.ovr; a.xx += p.ovr * p.ovr;
      for (let k = 0; k < 6; k++) { a.y[k] += p.st[k]; a.xy[k] += p.st[k] * p.ovr; }
    }
    const out = {};
    for (const pos in acc) {
      const a = acc[pos], den = a.n * a.xx - a.x * a.x;
      out[pos] = a.y.map((y, k) => { const m = den ? (a.n * a.xy[k] - a.x * y) / den : 1; return [(y - m * a.x) / a.n, m]; });
    }
    return (refs[key] = out);
  }
  const z = v => U.clamp(v, -1.6, 1.6);

  /** Virtudes del once, en desviaciones: 0 = lo normal, 1 = claramente por encima. xi: [{p, slot, en}]. */
  function traits(S, xi, formation) {
    const R = ref(S);
    const d = (o, k) => { const r = (R[o.p.pos] || [])[k] || [0, 1]; return o.p.st[k] - r[0] - r[1] * o.p.ovr; };
    const mean = (sel, ks) => {
      const l = xi.filter(o => o.slot !== 'GK' && o.p.pos !== 'GK' && sel(o.slot));
      return l.length ? U.sum(l, o => U.sum(ks, k => d(o, k)) / ks.length) / l.length : null;
    };
    const is = (...a) => s => a.includes(s);
    const line = n => s => F.LINE[s] === n;
    const sh = TL.Coach.shape(formation);
    const en = xi.length ? U.sum(xi, o => (o.en == null ? o.p.fit : o.en)) / xi.length : 100;
    const wide = mean(is('RB', 'LB', 'RM', 'LM', 'RW', 'LW'), [0, 3]);
    const n = (v, s) => (v == null ? 0 : v / s);
    return {
      vel: z(n(mean(s => line(3)(s) || s === 'RM' || s === 'LM', [0]), 5)),       // velocidad arriba
      espalda: z(n(mean(line(1), [0]), 5)),                                       // velocidad atrás
      pie: z(n(mean(s => line(2)(s) || s === 'CB', [2, 3]), 3)),                  // toque en el medio y en la salida
      cuerpo: z(n(mean(is('ST'), [5]), 6)),                                       // delantero que aguanta el balón largo
      banda: z((wide == null ? -0.6 : wide / 3.5) + (sh.width + sh.fb * 0.25 - 1.7) * 0.7),   // gente abierta, y buena
      fuelle: z(n(mean(() => true, [0, 5]), 2.6) - Math.max(0, 78 - en) / 14)     // piernas para apretar
    };
  }

  // ------------------------------------------------------------ El choque de planes
  /**
   * Lo que el plan A le hace al partido contra el plan B. a, b: virtudes de cada equipo. rod: rodaje de A (0-100).
   * att: a tu ataque · opp: al ataque del rival · mid: a la posesión (puntos de fuerza, como el choque de sistemas).
   * why: lo que más ha pesado, para el repaso.
   */
  function effect(A, a, B, b, rod) {
    const why = [];
    let att = 0, opp = 0, mid = 0;
    const r = v => (typeof rod === 'function' ? 0.55 + 0.45 * rod(v) / 100 : 0.55 + 0.45 * (rod == null ? AI_ROD : rod) / 100);
    // Lo que sale bien depende del rodaje; lo que sale mal, sale mal igual
    const add = (side, v, opt, k) => {
      if ((side === 'att' ? v : -v) > 0) v *= r(opt);
      if (side === 'att') att += v; else opp += v;
      if (k && Math.abs(v) >= 0.35) why.push({ k, v: side === 'att' ? v : -v });
    };
    // Con el balón
    if (A.b === 'toque') {
      mid += 1.2 + 0.8 * a.pie;
      add('att', 0.2 + 0.7 * a.pie, 'toque', a.pie < 0 ? 'pie-' : 'pie');
      if (B.p === 'arriba') add('att', 1.3 * a.pie + 0.2 - 0.5 * b.fuelle, 'toque', 'salida');
      if (B.p === 'espera') add('att', -0.8, 'toque', 'muro');
    } else if (A.b === 'bandas') {
      mid -= 0.4;
      add('att', 1.1 * a.banda, 'bandas', a.banda < 0 ? 'banda-' : 'banda');
      if (B.l === 'atras' || B.p === 'espera') add('att', 0.9, 'bandas', 'abrir');
      if (B.b === 'bandas') add('opp', 0.4, 'bandas', null);
    } else if (A.b === 'directo') {
      mid -= 1.6;
      add('att', 0.5 * a.cuerpo + 0.1, 'directo', a.cuerpo < 0 ? null : 'cuerpo');
      if (B.l === 'alta') add('att', 0.6 + 1.1 * (a.vel - b.espalda * 0.8), 'directo', 'espalda');
      else if (B.l === 'media') add('att', 0.4 * (a.vel - b.espalda * 0.6), 'directo', null);
      else add('att', -0.9, 'directo', 'sinhueco');
      if (B.p === 'arriba') add('att', 0.7, 'directo', 'saltar');
    } else att += 0.3;   // según venga: cada uno hace lo suyo
    // Sin el balón
    if (A.p === 'arriba') {
      mid += 0.6;
      const k = B.b === 'toque' ? 1.2 : B.b === 'directo' ? 0.2 : 0.7;
      add('att', 0.3 + 0.35 * a.fuelle, 'arriba', null);
      add('opp', -k * (0.55 + 0.8 * a.fuelle), 'arriba', a.fuelle < -0.6 ? 'fuelle-' : 'presion');
    } else if (A.p === 'espera') {
      mid -= 1.2;
      add('opp', B.b === 'bandas' ? -0.2 : B.b === 'toque' ? -0.75 : -0.5, 'espera', B.b === 'toque' ? 'muroBien' : null);
      add('att', A.b === 'directo' ? 0.05 + 0.45 * a.vel : -0.6, 'espera', A.b === 'directo' && a.vel > 0 ? 'contra' : null);
    }
    // La defensa
    if (A.l === 'alta') {
      mid += 0.8;
      add('att', 0.5, 'alta', null);
      add('opp', 0.35 - 0.6 * a.espalda + (B.b === 'directo' ? 0 : 0.3 * b.vel), 'alta', a.espalda < -0.4 ? 'lentos' : null);
      if (A.p === 'espera') add('opp', 1.1, 'alta', 'altasola');
      if (A.p === 'arriba') add('opp', -0.4, 'alta', null);
    } else if (A.l === 'atras') {
      mid -= 0.7;
      add('att', -0.45, 'atras', null);
      add('opp', B.b === 'bandas' ? 0.1 : -0.5 + 0.25 * a.espalda - 0.2 * b.vel, 'atras', a.espalda < -0.4 ? 'resguardo' : null);
      if (A.p === 'arriba') add('opp', 1.0, 'atras', 'partido');
    }
    return { att: U.clamp(att, -4, 4), opp: U.clamp(opp, -4, 4), mid: U.clamp(mid, -4, 4), why };
  }
  /** Diferencia que hace A frente a B, contando también lo que B le hace a A. */
  function net(A, a, B, b, rodA, rodB) {
    const x = effect(A, a, B, b, rodA), y = effect(B, b, A, a, rodB);
    return x.att + y.opp - (y.att + x.opp) + (x.mid - y.mid) * 0.15;
  }
  const ALL = [];
  for (const b in OPT.b.o) for (const p in OPT.p.o) for (const l in OPT.l.o) ALL.push({ b, p, l });

  /** Lo que cansa y las faltas que trae. */
  const tireK = P => (P ? { espera: 0.94, media: 1, arriba: 1.1 }[P.p] || 1 : 1);
  const foulK = P => (P ? { espera: 0.95, media: 1, arriba: 1.12 }[P.p] || 1 : 1);

  // ------------------------------------------------------------ El entrenador rival
  // Lo que le pide el cuerpo a cada estilo (js/coach.js)
  const TASTE = {
    ofensivo: { toque: 0.5, bandas: 0.9, directo: -0.3, arriba: 0.9, espera: -1.2, alta: 0.7, atras: -1 },
    equilibrado: { toque: 0.1, bandas: 0.3, directo: 0, arriba: 0, espera: -0.1, alta: -0.1, atras: -0.1, mixto: 0.4, media: 0.3 },
    defensivo: { toque: -0.7, bandas: 0.2, directo: 0.8, arriba: -1.2, espera: 1.1, alta: -1.3, atras: 1.1 },
    contra: { toque: -1, bandas: 0.2, directo: 1.6, arriba: -0.6, espera: 1, alta: -0.8, atras: 0.4 },
    posesion: { toque: 1.8, bandas: 0.1, directo: -1.2, arriba: 0.8, espera: -1, alta: 0.8, atras: -0.8 }
  };
  /** Plan que elige un entrenador de la IA. seen: el último plan tuyo que ha visto (y tus virtudes), si juega contra ti. */
  function aiPlan(co, a, seen) {
    const st = TL.Coach.styleOf(co), T = TASTE[st.id] || TASTE.equilibrado;
    const N = { vel: 0, espalda: 0, pie: 0, cuerpo: 0, banda: 0, fuelle: 0 };
    let best = null;
    for (const P of ALL) {
      let v = (T[P.b] || 0) + (P.p === 'media' && !T.media ? 0 : T[P.p] || 0) + (T[P.l] || 0);
      v += 0.7 * net(P, a, DEF, N);                                     // lo que le va a su plantilla
      if (seen) v += co.flex * 0.8 * (seen.k || 1) * net(P, a, seen.plan, seen.traits);  // y lo que te hace daño, si repites
      v += U.rand(-1, 1) * (1.4 - co.prep);
      if (!best || v > best.v) best = { v, P };
    }
    return Object.assign({}, best.P);
  }

  // ------------------------------------------------------------ En el partido
  const xiOf = (M, i) => M.teams[i].onPitch.map(o => ({ p: M.P(o.pid), slot: o.slot, en: M.pl[o.pid] && M.pl[o.pid].en }));
  /** Lo que este entrenador sabe de ti: tu último plan o, si ya os habéis cruzado, a qué sueles jugar contra él (y te prepara más). */
  function seenBy(S, co, tr) {
    if (TL.Manager.lvl(S, 'ks_tac')) return null;   // «Genio de la pizarra»: nadie sabe por dónde vas a salir
    const RV = TL.Rivales, seen = (RV ? RV.habit(co) : null) || S.tactics.last;
    return seen ? { plan: clean(seen), traits: tr, k: 1 + 0.2 * Math.min(4, RV ? RV.met(co) : 0) } : null;
  }
  /** Al empezar: el tuyo y el de cada entrenador rival. */
  function setup(M) {
    const S = M.S, tr = [0, 1].map(i => traits(S, xiOf(M, i), M.teams[i].formation));
    [0, 1].forEach(i => {
      const t = M.teams[i];
      if (t.isUser) t.plan = get(S);
      else {
        const u = M.teams[1 - i];
        // Si ya te han contado a qué van a jugar («Lectura del partido»), juegan a eso
        t.plan = (u.isUser && TL.Oficio && TL.Oficio.plannedFor(S, t.club)) ||
          (t.coach ? aiPlan(t.coach, tr[i], u.isUser ? seenBy(S, t.coach, tr[1 - i]) : null) : Object.assign({}, DEF));
      }
      t.basePlan = Object.assign({}, t.plan);
      t.start.plan = Object.assign({}, t.plan);
    });
  }
  /** Lo que el choque de planes le suma al equipo i ahora mismo. */
  function match(M, i) {
    const me = M.teams[i], th = M.teams[1 - i];
    if (!me.plan || !th.plan || !me.onPitch.length || !th.onPitch.length) return { att: 0, def: 0, mid: 0, why: [], against: [] };
    const a = traits(M.S, xiOf(M, i), me.formation), b = traits(M.S, xiOf(M, 1 - i), th.formation);
    const rod = t => (t.isUser ? v => rodOf(M.S, v) : AI_ROD);
    const x = effect(me.plan, a, th.plan, b, rod(me)), y = effect(th.plan, b, me.plan, a, rod(th));
    return { att: x.att, def: -x.opp, mid: x.mid, why: x.why, against: y.why };
  }
  /** Cambiar el plan en pleno partido (tuyo o del rival). */
  function change(M, i, k, v) {
    const t = M.teams[i];
    if (!t.plan || !OPT[k] || !OPT[k].o[v] || t.plan[k] === v) return false;
    t.plan[k] = v;
    M._str = null;
    if (t.isUser) t.planLog = (t.planLog || []).concat([[M.min, k, v]]);
    return true;
  }
  /** La mejor manera de atacar lo que está haciendo el otro ahora mismo (para quien lo arregla todo en el descanso). */
  function answer(M, i) {
    const me = M.teams[i], th = M.teams[1 - i];
    const a = traits(M.S, xiOf(M, i), me.formation), b = traits(M.S, xiOf(M, 1 - i), th.formation);
    return Object.keys(OPT.b.o).map(v => [v, net(Object.assign({}, me.plan, { b: v }), a, th.plan, b)]).sort((x, y) => y[1] - x[1])[0][0];
  }
  /** El entrenador rival mueve también el plan al cambiar de idea: a por el partido o a guardar la ropa. */
  function react(M, i) {
    const t = M.teams[i];
    if (!t.plan || !M.min) return;
    const P = t.mentality === t.baseMent && !t.desperate ? t.basePlan
      : t.mentality === 2 ? { b: t.desperate ? 'directo' : t.basePlan.b, p: 'arriba', l: 'alta' }
        : t.mentality === 0 ? { b: t.basePlan.b === 'toque' ? 'toque' : 'directo', p: 'espera', l: 'atras' } : t.basePlan;
    for (const k of KEYS) change(M, i, k, P[k]);
  }
  /** Peso de cada tipo de ocasión según el plan (la narración y el campo la cuentan así). */
  function originK(M, i, origin) {
    const P = M.teams[i].plan;
    if (!P) return 1;
    const T = { bandas: { cross: 1.6, corner: 1.2, open: 0.8 }, directo: { counter: 1.7, open: 0.8, long: 1.1 }, toque: { open: 1.3, cross: 0.85, counter: 0.7 } }[P.b];
    return ((T && T[origin]) || 1) * (origin === 'counter' && P.p === 'espera' ? 1.3 : 1);
  }

  // ------------------------------------------------------------ Rodaje
  /** Tras cada partido: lo que se ha jugado se aprende; lo que no se toca, se olvida despacio. */
  function week(S, coh) {
    const T = S.tactics, P = get(S), r = T.rod || (T.rod = {});
    const used = new Set(KEYS.map(k => P[k]).filter(v => !isNeutral(v)));
    for (const v of Object.keys(r)) if (!used.has(v)) r[v] = Math.max(ROD0, r[v] - 1.5);
    for (const v of used) { const x = r[v] == null ? ROD0 : r[v]; r[v] = Math.round(Math.min(100, x + (6 + 4 * (coh || 0)) * U.clamp((110 - x) / 60, 0.2, 1)) * 10) / 10; }
  }
  /** Lo último que te han visto hacer. */
  function played(S, M) { const t = M.teams.find(x => x.isUser); if (t && t.start.plan) S.tactics.last = Object.assign({}, t.start.plan); }
  const rodWord = v => (v >= 85 ? 'De memoria' : v >= 65 ? 'Ensayado' : v >= 48 ? 'A medias' : 'Sin ensayar');

  // ------------------------------------------------------------ ¿Le va a tu plantilla?
  function fitV(P, k, a) {
    const v = P[k];
    return v === 'toque' ? a.pie : v === 'bandas' ? a.banda : v === 'directo' ? Math.max(a.cuerpo, a.vel) - 0.2 : v === 'arriba' ? a.fuelle
      : v === 'alta' ? a.espalda : v === 'atras' ? 0.2 - a.espalda * 0.5 : null;
  }
  const FITW = {
    toque: ['Tenéis pie para esto.', 'Se puede hacer, sin lujos.', 'En el medio falta pie: se perderán balones.'],
    bandas: ['Tenéis bandas para hacer daño.', 'Las bandas cumplen.', 'Con este sistema y esta gente, por fuera hay poco.'],
    directo: ['Arriba hay velocidad o cuerpo para esto.', 'Arriba cumplen, sin más.', 'Arriba no hay ni velocidad ni cuerpo para el balón largo.'],
    arriba: ['Hay piernas para apretar.', 'Aguantarán un rato.', 'No hay piernas para apretar todo el partido.'],
    alta: ['Atrás son rápidos: pueden correr hacia su portería.', 'Atrás van justos si les ganan la espalda.', 'Atrás son lentos: les ganarán la espalda.'],
    atras: ['Protege a una defensa lenta.', 'Sirve, aunque atrás sabrían correr.', 'Vuestra defensa es rápida: así no se aprovecha.']
  };
  const FITW_F = { alta: ['Atrás son rápidas: pueden correr hacia su portería.', FITW.alta[1], 'Atrás son lentas: les ganarán la espalda.'] };
  function fitLine(S, k, v, a) {
    const x = fitV({ [k]: v }, k, a);
    if (x == null) return null;
    const j = x > 0.4 ? 0 : x > -0.4 ? 1 : 2;
    return { t: ((S.gender === 'F' && FITW_F[v]) || FITW[v])[j], cls: ['ok', 'mid', 'low'][j] };
  }
  /** Avisos de un plan que se contradice. */
  function clashNote(P) {
    if (P.l === 'alta' && P.p === 'espera') return 'Defensa adelantada y nadie aprieta: el rival tendrá tiempo de lanzar a la espalda.';
    if (P.l === 'atras' && P.p === 'arriba') return 'Unos aprietan arriba y otros se quedan atrás: el equipo se parte por la mitad.';
    return '';
  }

  function myTraits(S) {
    const lu = E().userLineup(S), sl = E().FORMATIONS[lu.formation];
    return traits(S, lu.ids.map((id, i) => ({ p: S.players[id], slot: sl[i][0] })).filter(o => o.p), lu.formation);
  }
  const seg = (P, k, act) => `<div class="seg" role="radiogroup" aria-label="${OPT[k].n}">${Object.entries(OPT[k].o).map(([v, o]) =>
    `<button role="radio" aria-checked="${P[k] === v}" class="${P[k] === v ? 'on' : ''}" data-act="${act}" data-k="${k}" data-v="${v}">${o.n}</button>`).join('')}</div>`;
  /** Las tres decisiones, con lo que se gana, lo que se arriesga y si le va a la plantilla. */
  function rows(S, P, a, act) {
    const g = (o, k) => U.esc((S.gender === 'F' && o[k + 'F']) || o[k]);
    return KEYS.map(k => {
      const v = P[k], o = OPT[k].o[v], f = fitLine(S, k, v, a);
      return `<div class="tr-lbl">${OPT[k].n}</div>${seg(P, k, act)}
        <p class="note"><b>Ganas:</b> ${g(o, 'gain')}</p><p class="note"><b>Arriesgas:</b> ${g(o, 'risk')}</p>
        ${f ? `<p class="pl-fit"><span class="feel ${f.cls}">${f.t}</span><span class="pl-rod">${TL.ic('clipboard')}${rodWord(rodOf(S, v))}</span></p>` : ''}`;
    }).join('') + (clashNote(P) ? `<p class="pl-warn">${TL.ic('warn')}<span>${clashNote(P)}</span></p>` : '');
  }
  function card(S) {
    return `<div class="card pl-card"><h2 style="margin-bottom:4px">Plan de juego</h2>
      <p class="note">Lo que se repite sale mejor, pero los rivales miran tu último partido.</p>${rows(S, get(S), myTraits(S), 'plan-set')}</div>`;
  }
  /** El cambio que más daño le haría a ese plan rival (r: { plan, a }), con lo que se gana, en palabras. */
  function advice(S, r, mine, myTr) {
    const P = mine || get(S), a = myTr || myTraits(S), rod = v => rodOf(S, v), now = net(P, a, r.plan, r.a, rod, AI_ROD);
    let best = null;
    for (const k of KEYS) for (const v in OPT[k].o) {
      if (P[k] === v) continue;
      const x = net(Object.assign({}, P, { [k]: v }), a, r.plan, r.a, rod, AI_ROD) - now;
      if (!best || x > best.x) best = { x, k, v };
    }
    if (!best || best.x < 0.4) return 'Con el plan que llevas les haces todo el daño posible: no toques nada.';
    const o = OPT[best.k].o[best.v];
    return `Lo que más daño les haría: ${OPT[best.k].n.toLowerCase()}, «${o.n}». ${(S.gender === 'F' && o.gainF) || o.gain}`;
  }
  /** Durante el partido: a qué juegan ellos (con «Lectura del partido»; el primer nivel necesita un cuarto de hora). */
  function rivalHtml(M, i) {
    const S = M.S, l = TL.Oficio ? TL.Oficio.lv(S, 'tac2') : 0, t = M.teams[1 - i];
    if (!l || !t.plan) return '';
    if (l < 2 && M.min < 15) return `<p class="pl-warn info">${TL.ic('eye')}<span>Todavía los estás midiendo. En el minuto 15 sabrás a qué juegan.</span></p>`;
    const r = { plan: t.plan, a: traits(S, xiOf(M, 1 - i), t.formation) };
    return `<p class="pl-warn info">${TL.ic('eye')}<span><b>${U.esc(S.clubs[t.club].name)} juega ${describe(t.plan)}.</b>${l >= 3 ? ' ' + advice(S, r, M.teams[i].plan, traits(S, xiOf(M, i), M.teams[i].formation)) : ''}</span></p>`;
  }
  /** En pleno partido (hoja de Táctica). */
  function liveHtml(M, i) { return rivalHtml(M, i) + rows(M.S, M.teams[i].plan || DEF, traits(M.S, xiOf(M, i), M.teams[i].formation), 'mv-plan'); }

  function set(S, k, v) {
    if (!OPT[k] || !OPT[k].o[v]) return;
    S.tactics.plan = Object.assign(get(S), { [k]: v });
  }
  const A = TL.UI && TL.UI.actions;
  if (A) A['plan-set'] = el => { set(TL.Game.S, el.dataset.k, el.dataset.v); TL.Game.save(); TL.UI.refresh(); };

  // ------------------------------------------------------------ El repaso (siempre después del partido)
  const NAME = P => KEYS.map(k => ({
    mixto: '', toque: 'tocando', bandas: 'por bandas', directo: 'en largo', espera: 'esperando atrás', arriba: 'apretando arriba',
    atras: 'con la defensa metida', alta: 'con la defensa adelantada', media: ''
  }[P[k]])).filter(Boolean);
  const describe = P => { const n = NAME(P); return !n.length ? 'sin un plan marcado' : n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0]; };
  // Lo que te salió (bien, mal) y lo que les salió a ellos (te hizo daño, no les salió)
  const WHY = {
    pie: ['Vuestro **toque en el medio** marcó diferencias.', '', 'Tienen **buen pie** en el medio y se notó.', ''],
    'pie-': ['', 'Quisimos tocar **sin tener pie** para ello: se perdieron balones tontos.', '', 'Quisieron tocar sin tener pie: ahí les robábamos.'],
    salida: ['Nos apretaron arriba y **salimos tocando**: les rompimos la presión.', 'Nos apretaron arriba y **no supimos salir tocando**.', 'Les apretamos y **salieron tocando**: corrimos para nada.', 'Les apretamos y no supieron salir tocando.'],
    muro: ['', 'Tocar contra un equipo **encerrado** es chocar con un muro: hacía falta abrir el campo.', '', 'Tocaban y tocaban, pero no encontraban hueco.'],
    banda: ['Por **las bandas** les hicimos daño.', '', 'Sus **bandas** nos hicieron daño.', ''],
    'banda-': ['', 'Buscamos las **bandas** sin tener gente para ello.', '', 'Lo intentaron por fuera, sin gente para ello.'],
    abrir: ['Se encerraron, y **abrir el campo** era la llave.', '', 'Nos encerramos y nos **abrieron por fuera**.', ''],
    cuerpo: ['El balón largo tenía **quien lo peleara** arriba.', '', 'Su balón largo tenía quien lo bajara.', ''],
    espalda: ['Su defensa estaba **adelantada** y les ganamos la espalda.', 'Buscamos la espalda de su defensa, pero **corrían más que nosotros**.', 'Nuestra defensa **adelantada** les regaló la espalda.', 'Buscaron nuestra espalda, pero atrás corrimos más.'],
    sinhueco: ['', 'Jugamos en largo contra una defensa **metida atrás**: no había espacio que atacar.', '', 'Jugaron en largo y no les dejamos espacio.'],
    saltar: ['Con el balón largo nos **saltamos su presión**.', '', 'Se **saltaron nuestra presión** con balones largos.', ''],
    presion: ['La **presión arriba** no les dejó jugar.', '', 'Su **presión arriba** no nos dejó jugar.', ''],
    'fuelle-': ['', 'Presionamos arriba **sin piernas** para hacerlo: llegábamos tarde.', '', 'Quisieron presionar sin piernas.'],
    muroBien: ['Les dejamos el balón y **no supieron qué hacer** con él.', '', 'Nos dejaron el balón y no supimos qué hacer con él.', ''],
    contra: ['Esperar y **salir a la contra** funcionó.', '', 'Nos esperaron y nos **mataron a la contra**.', ''],
    lentos: ['', 'Defensa adelantada con **gente lenta** atrás: sufrimos cada balón a la espalda.', '', 'Adelantaron una defensa lenta: ahí había negocio.'],
    altasola: ['', 'Adelantamos la defensa **sin apretar** al que tenía el balón: así te la cuelan.', '', 'Adelantaron la defensa sin apretar: ahí estaba el hueco.'],
    partido: ['', 'Unos presionaban y otros esperaban: **el equipo se partió**.', '', 'Su equipo estaba partido en dos.'],
    resguardo: ['Meter atrás a una defensa lenta **la protegió**.', '', '', '']
  };
  /** Datos para el repaso, con lo que ya se sabe al acabar. */
  function review(M, i) {
    const me = M.teams[i], th = M.teams[1 - i], S = M.S;
    if (!me.start.plan || !th.start.plan) return null;
    const xi = t => t.start.ids.map((id, k) => ({ p: S.players[id], slot: E().FORMATIONS[t.start.formation][k][0], en: 92 })).filter(o => o.p);
    const a = traits(S, xi(me), me.start.formation), b = traits(S, xi(th), th.start.formation);
    const rod = v => rodOf(S, v), A = me.start.plan, B = th.start.plan;
    const x = effect(A, a, B, b, rod), y = effect(B, b, A, a, AI_ROD);
    let best = null;
    for (const P of ALL) { const v = net(P, a, B, b, rod, AI_ROD); if (!best || v > best.v) best = { v, P }; }
    const now = net(A, a, B, b, rod, AI_ROD);
    const why = x.why.map(w => [w.k, w.v, 0]).concat(y.why.map(w => [w.k, w.v, 1])).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 3)
      .map(w => [w[0], Math.round(w[1] * 10) / 10, w[2]]);
    return { me: A, them: B, why, best: best.v > now + 1 ? best.P : null, d: [x.att + y.opp, x.mid, y.att + x.opp, y.mid].map(v => Math.round(v * 100) / 100) };
  }
  /** Frases del repaso. */
  function lines(S, R) {
    if (!R) return [];
    const out = [{ k: 'sys', t: `Ellos jugaron **${describe(R.them)}**; nosotros, **${describe(R.me)}**.` }];
    if (S.gender === 'F') out[0].t = `Ellas jugaron **${describe(R.them)}**; nosotras, **${describe(R.me)}**.`;
    for (const [k, v, side] of R.why) { const t = WHY[k] && WHY[k][side * 2 + (v > 0 ? 0 : 1)]; if (t) out.push({ k: 'edge', t: S.gender === 'F' ? t.replace('que nosotros', 'que nosotras') : t }); }
    if (R.best) out.push({ k: 'hind', t: `Visto lo visto, con esta gente nos habría ido mejor jugar **${describe(R.best)}**. Pero ojo: si lo repites, lo verán venir.` });
    return out;
  }

  TL.Plan = { OPT, DEF, KEYS, ALL, get, set, traits, myTraits, effect, net, aiPlan, setup, match, answer, change, react, tireK, foulK, originK, week, played, rodOf, rodWord,
    seenBy, advice, card, liveHtml, clashNote, describe, review, lines };
})();
