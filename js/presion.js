/* TOUCHLINE — la presión: lo que te resta y cómo se pierde
 *
 * - Registro (S.pz.led): cada cambio en la confianza de la directiva queda apuntado con su porqué
 *   (resultado, objetivo, números rojos, motín, decisiones, prensa…). Directiva lo enseña al tocarla,
 *   y el resultado de cada jornada dice en una línea lo que has ganado o perdido.
 * - Objetivo: desde un tercio de la liga (nunca antes de la jornada 6), ir tres o más puestos por detrás de lo que
 *   pide la directiva resta cada semana (más cuanto más lejos).
 * - Ultimátum: con la confianza por debajo de 30, la directiva te da 4 partidos para sumar unos puntos
 *   (según los rivales que vienen). Si llegas, respira. Si no, te echan. Así se pierde.
 * - Números rojos: con la caja en negativo, la directiva se impacienta cada semana. A las 4 semanas
 *   seguidas, la liga te quita 3 puntos y la plantilla cobra tarde.
 * - Motín: con el vestuario roto 3 semanas seguidas, los capitanes se plantan en el despacho del presidente.
 * - Pañolada: con la afición en contra 3 semanas seguidas, pañuelos blancos en la grada.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const G = () => TL.Game;
  const W = () => TL.World;

  const ULT_AT = 30;          // por debajo, ultimátum
  const ULT_N = 4;            // partidos del ultimátum
  const RED_WEEKS = 4;        // semanas en rojo antes de la sanción
  const RED_PTS = 3;          // puntos que quita la liga
  const MUTINY_AT = 35, FANS_AT = 28, STREAK = 3;

  const on = S => !!(S && S.user != null && S.mode !== 'tour' && S.board);
  function st(S) {
    const z = S.pz || (S.pz = {});
    if (!z.led) z.led = [];
    if (z.conf == null) z.conf = S.board.conf;
    if (z.logged == null) z.logged = 0;
    return z;
  }
  const round1 = v => Math.round(v * 10) / 10;

  /** Apunta un cambio de confianza (ya aplicado) con su porqué. */
  function log(S, d, t, tone, w) {
    if (!on(S) || !d || Math.abs(d) < 0.05) return;
    const fresh = !S.pz || S.pz.conf == null, z = st(S);
    if (fresh) z.conf = S.board.conf - d;   // el cambio ya está aplicado: el punto de partida es de antes
    z.led.unshift({ s: S.season, w: w != null ? w : S.week, d: round1(d), t, tone: tone || null });
    if (z.led.length > 40) z.led.length = 40;
    z.logged += d;
  }
  /** Cambia la confianza y lo apunta. */
  function board(S, d, t, tone, w) {
    const before = S.board.conf;
    S.board.conf = U.clamp(round1(before + d), 0, 100);
    log(S, S.board.conf - before, t, tone, w);
  }

  // ------------------------------------------------------------ Puntos de sanción
  function penalty(S, id) { const P = S.ptsPen; return P && P.s === S.season ? (P.c[id] || 0) : 0; }
  function sanction(S, id, n) {
    if (!S.ptsPen || S.ptsPen.s !== S.season) S.ptsPen = { s: S.season, c: {} };
    S.ptsPen.c[id] = (S.ptsPen.c[id] || 0) + n;
  }

  // ------------------------------------------------------------ Ultimátum
  /** Próximos partidos de liga del usuario (desde la jornada actual). */
  function nextOpp(S, n) {
    const out = [];
    for (let r = S.week; r < S.fixtures.length && out.length < n; r++) {
      const m = S.fixtures[r].find(x => x[0] === S.user || x[1] === S.user);
      if (m) out.push(m[0] === S.user ? m[1] : m[0]);
    }
    return out;
  }
  function ultStart(S) {
    const z = st(S), opp = nextOpp(S, ULT_N), OF = TL.Oficio;
    if (opp.length < ULT_N) return;
    if (OF && OF.use(S, 'aura', 0, 'El presidente iba a darte un ultimátum y se lo pensó mejor.')) {   // Tu sello: Aura de leyenda
      z.ultEnd = S.week; z.ultS = S.season;
      G().mail(S, 'El presidente se lo piensa', 'Había una carta en su mesa con tu nombre y un número de partidos. Miró la foto del pasillo, la de aquella final, y la guardó en un cajón. Hoy no.', 'board');
      return;
    }
    const me = S.clubs[S.user].rep;
    const exp = opp.reduce((t, id) => t + U.clamp(1.35 + (me - S.clubs[id].rep) / 14, 0.5, 2.4), 0);
    // Si la gente te quiere, el presidente no se atreve a pedir tanto: un punto menos
    const loved = TL.Persona && TL.Persona.beloved(S);
    const need = U.clamp(Math.round(exp) - (loved ? 1 : 0), loved ? 2 : 3, 8);
    // «Líder del vestuario»: un partido más para llegar a los mismos puntos
    const n1 = ULT_N + (OF && OF.lv(S, 'mot3') >= 2 && nextOpp(S, ULT_N + 1).length > ULT_N ? 1 : 0);
    if (n1 > ULT_N) OF.note(S, 'mot3', 0, 'El ultimátum llegó con un partido más de margen.');
    z.ult = { s: S.season, w: S.week, n: n1, left: n1, need, got: 0, loved: !!loved };
    const c = S.clubs[S.user];
    G().mail(S, 'Ultimátum de la directiva', `El presidente te cita en su despacho y no te ofrece ni café. Tienes ${n1} partidos para sumar ${need} puntos. Si no llegas, te vas a la calle.${loved ? ' La grada está contigo y el presidente lo sabe: por eso te pide un punto menos.' : ''}`, 'board');
    if (TL.News) TL.News.add(S, 'polemica', `${S.manager}, en la cuerda floja`, `La directiva de ${c.name} da un ultimátum a su ${S.gender === 'F' ? 'entrenadora' : 'entrenador'}: ${need} puntos en ${n1} partidos o se busca a otro.`, S.user, null, 'neg');
  }
  function ultStep(S, pts) {
    const z = st(S), u = z.ult;
    if (!u || u.s !== S.season) { z.ult = null; return; }
    u.got += pts; u.left--;
    if (u.got >= u.need) {
      z.ult = null; z.ultEnd = S.week; z.ultS = S.season;
      board(S, 12, 'Ultimátum superado', 'up', S.week - 1);
      G().mail(S, 'La directiva respira', `Has sumado ${u.got} puntos. El presidente vuelve a saludarte por el pasillo. De momento.`, 'board');
      return;
    }
    if (u.left <= 0 || u.got + 3 * u.left < u.need) fire(S, `No sumaste ${u.need} puntos en ${u.n} partidos: la directiva cumple su palabra.`);
  }
  /** Te echan a mitad de temporada. */
  function fire(S, why) {
    if (S.fired) return;
    const z = st(S);
    z.ult = null;
    S.fired = true;
    S.firedWhy = why;
    TL.Career.cv(S); TL.Career.cvClose(S, 'fired');
    if (!S.over) TL.Career.makeOffers(S, 'midseason');
    if (TL.News) TL.News.add(S, 'club', `${S.clubs[S.user].name} destituye a ${S.manager}`, why, S.user, null, 'neg');
  }

  // ------------------------------------------------------------ Cada semana (después de la jornada de liga)
  function weekly(S, res) {
    if (!on(S) || S.fired) return;
    const z = st(S), wk = S.week - 1;   // la jornada que se acaba de jugar
    const B = (d, t, tone) => board(S, d, t, tone, wk);
    // Lo que cambió sin apuntar (redes, móvil, decisiones sueltas…)
    const rest = S.board.conf - z.conf - z.logged;
    if (Math.abs(rest) >= 0.8) { z.led.unshift({ s: S.season, w: S.week - 1, d: round1(rest), t: 'Prensa, redes y otras cosas' }); z.led.length = Math.min(z.led.length, 40); }
    z.logged = 0;
    const n = S.fixtures.length, tab = TL.Season.table(S), pos = tab.findIndex(r => r.id === S.user) + 1, target = S.board.target || Math.ceil(tab.length / 2);
    // Objetivo: ir muy por detrás resta cada semana
    // (si la afición y el vestuario te quieren, la directiva aprieta la mitad: el cariño compra tiempo)
    const loved = TL.Persona && TL.Persona.beloved(S);
    // Al principio la tabla aún baila: cuenta desde un tercio de la liga y con tres puestos o más de distancia
    const gap = pos - target;
    if (S.week >= Math.max(6, Math.ceil(n / 3)) && gap >= 3) B(-Math.min(1.5, 0.3 * (gap - 2)) * TL.Manager.B(S).boardLoss * (loved ? 0.5 : 1), `Vas ${pos}º y el objetivo es ${target}º${loved ? ' (la afición te arropa)' : ''}`);
    // Números rojos
    const c = S.clubs[S.user];
    if (c.cash < 0) {
      z.red = (z.red || 0) + 1;
      B(-1.5 * TL.Manager.B(S).boardLoss, 'Números rojos');
      if (z.red % RED_WEEKS === 0) {
        sanction(S, S.user, RED_PTS);
        for (const p of W().squad(S, S.user)) p.mor = U.clamp((p.mor == null ? 70 : p.mor) - 6, 0, 100);
        B(-6, `La liga te quita ${RED_PTS} puntos por impagos`);
        G().mail(S, `Sanción: −${RED_PTS} puntos`, `Llevas ${z.red} semanas en números rojos. La liga te quita ${RED_PTS} puntos y la plantilla cobra tarde (moral por los suelos). Vende, pide un préstamo o recorta sueldos.`, 'board');
        if (TL.News) TL.News.add(S, 'club', `La liga sanciona a ${c.name}`, `${RED_PTS} puntos menos por impagos. En el vestuario hay quien ya pregunta por el convenio.`, S.user, null, 'neg');
      } else if (z.red === 1) {
        G().mail(S, 'Números rojos', `La caja está en negativo. Cada semana así, la directiva se impacienta, y a las ${RED_WEEKS} semanas la liga te quita ${RED_PTS} puntos.`, 'board');
      }
    } else z.red = 0;
    // Vestuario roto: motín
    const mood = TL.Hud ? TL.Hud.squadMood(S) : 60;
    z.mut = mood < MUTINY_AT ? (z.mut || 0) + 1 : 0;
    if (z.mut >= STREAK && TL.Oficio && TL.Oficio.use(S, 'motin', 0, 'Los capitanes vinieron a verte a ti y no al presidente.')) {
      z.mut = 0;
      G().mail(S, 'Los capitanes quieren hablar', 'Han venido a tu despacho y no al del presidente. El vestuario está roto y te lo dicen a la cara, por respeto. La próxima vez irán arriba.', 'board');
    }
    if (z.mut >= STREAK) {
      z.mut = 0;
      B(-6, 'Motín: los capitanes van al presidente');
      G().mail(S, 'Motín en el vestuario', 'Los capitanes se han plantado en el despacho del presidente. No han pedido tu cabeza… todavía. Habla con ellos, dales minutos o gana algo.', 'board');
      if (TL.News) TL.News.add(S, 'polemica', `Motín en ${c.name}`, 'Los capitanes, reunidos con el presidente a puerta cerrada. Se oyeron gritos y un portazo que tiró un cuadro del fundador.', S.user, null, 'neg');
    }
    // Afición en contra: pañolada
    const fans = TL.Hud ? TL.Hud.fansOpinion(S) : 50;
    z.pan = fans < FANS_AT ? (z.pan || 0) + 1 : 0;
    if (z.pan >= STREAK) {
      z.pan = 0;
      B(-4, 'Pañolada en la grada');
      if (S.com) S.com.fans = Math.round(S.com.fans * 0.99);
      if (TL.News) TL.News.add(S, 'polemica', `Pañolada en el estadio de ${c.name}`, 'Pañuelos blancos y un señor de la tribuna que se quitó la boina para tirarla al campo. La boina no volvió.', S.user, null, 'neg');
    }
    // Ultimátum: avanza con cada partido de liga; empieza si la confianza cae por debajo del límite
    if (z.ult) { if (res) ultStep(S, res === 'V' ? 3 : res === 'E' ? 1 : 0); }
    else if (!S.fired && S.board.conf < ULT_AT && S.week >= 3 && n - S.week >= ULT_N && !(z.ultS === S.season && S.week - z.ultEnd < 6)) ultStart(S);
    if (!S.fired && S.board.conf <= 0) fire(S, 'La directiva ha perdido toda la confianza en tu proyecto.');
    z.conf = S.board.conf; z.logged = 0;
  }
  function newSeason(S) {
    if (!S.pz) return;
    S.pz.ult = null; S.pz.mut = 0; S.pz.pan = 0;
    S.pz.conf = S.board.conf; S.pz.logged = 0;
  }

  // ------------------------------------------------------------ Lo que se enseña
  const fmt = d => (d > 0 ? '+' : '−') + String(Math.abs(round1(d))).replace('.', ',');
  /** Lo apuntado en la jornada que se acaba de jugar (w = semana del partido). */
  function ofWeek(S, w) { return S.pz ? S.pz.led.filter(x => x.s === S.season && x.w === w) : []; }
  /** Una línea con lo que te ha dado o quitado la jornada, para la hoja del resultado. */
  function strip(S, w) {
    if (!on(S)) return '';
    const L = ofWeek(S, w), u = S.pz && S.pz.ult;
    const chips = L.map(x => `<span class="ev-chip ${x.d > 0 ? 'up' : 'down'}">Directiva ${fmt(x.d)} · ${U.esc(x.t)}</span>`).join('');
    const ult = u ? `<p class="pz-ult">${TL.ic('siren')}<span>Ultimátum: llevas <b>${u.got}</b> de <b>${u.need}</b> puntos. Quedan ${u.left} ${u.left === 1 ? 'partido' : 'partidos'}.</span></p>` : '';
    return chips || ult ? `<div class="pz-strip">${chips ? `<div class="ev-chips">${chips}</div>` : ''}${ult}</div>` : '';
  }
  /** Peligros activos, del más grave al menos, para «Antes de jugar» y la hoja de Directiva. */
  function dangers(S) {
    if (!on(S) || S.fired) return [];
    const z = S.pz || {}, out = [];
    if (z.ult) out.push({ ic: 'siren', t: `Ultimátum: ${z.ult.got} de ${z.ult.need} puntos`, sub: `Quedan ${z.ult.left} ${z.ult.left === 1 ? 'partido' : 'partidos'}. Si no llegas, te echan.` });
    else if (S.board.conf < ULT_AT + 8 && S.week >= 2) out.push({ ic: 'warn', t: 'La directiva está a punto de darte un ultimátum', sub: `Por debajo de ${ULT_AT} de confianza, te dará ${ULT_N} partidos para salvarte.` });
    // Antes de llegar: al ritmo de ahora, la temporada acaba en rojo
    if (!z.red && S.clubs[S.user].cash >= 0 && TL.Commerce && TL.Commerce.seasonEnd && S.com && !S.over) {
      const end = TL.Commerce.seasonEnd(S);
      if (end < 0) out.push({ ic: 'euro', t: 'Vas camino de los números rojos', sub: `Acabarías la temporada con ${U.money(end)}.`, act: 'data-act="money"' });
    }
    if (z.red) out.push({ ic: 'euro', t: `Números rojos: semana ${z.red}`, sub: `A la semana ${Math.ceil(z.red / RED_WEEKS) * RED_WEEKS === z.red ? z.red + RED_WEEKS : Math.ceil(z.red / RED_WEEKS) * RED_WEEKS}, la liga te quita ${RED_PTS} puntos.` });
    if (TL.Cloacas) out.push(...TL.Cloacas.dangers(S));
    if (z.mut) out.push({ ic: 'people', t: 'El vestuario está roto', sub: `${STREAK - z.mut === 1 ? 'Una semana más' : `${STREAK - z.mut} semanas más`} así y habrá motín.` });
    return out;
  }
  /** Las últimas causas, para la hoja de Directiva. */
  function causes(S, n) {
    if (!S.pz) return [];
    const out = [];
    for (const x of S.pz.led.slice(0, 16)) {
      const k = x.t.replace(/\d+º/g, '#');   // «Vas 18º…» y «Vas 19º…» cuentan como lo mismo
      const g = out.find(y => y.k === k);
      if (g) { g.d = round1(g.d + x.d); g.n++; } else out.push({ k, t: x.t, d: x.d, n: 1 });
    }
    return out.filter(x => Math.abs(x.d) >= 0.1).slice(0, n || 6).map(x => ({ t: x.n > 1 ? `${x.t} (×${x.n})` : x.t, d: x.d }));
  }

  TL.Presion = { ULT_AT, ULT_N, log, board, penalty, sanction, weekly, newSeason, strip, dangers, causes, fire, fmt };
})();
