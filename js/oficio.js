/* TOUCHLINE — el oficio: lo que hace de verdad cada habilidad del mánager
 *
 * El árbol (js/manager.js) dice qué te da cada nivel; aquí se hace. Tres clases de cosas:
 *   - Órdenes: botones en el partido (jugada ensayada, candado, grito, arreón, palabra a solas) y fuera de él
 *     (puerta cerrada, recurrir, infiltrar, proyecto, regatear, colocar, pedir dinero…).
 *   - Datos: a qué juega el rival, quién pita, lo mínimo que acepta un club, hasta dónde llega una marca.
 *   - Garantías: cosas que ya no pasan (la primera multa, el primer escándalo, el motín…).
 * Todo lleva su cuenta: cuántas te quedan y lo que te ha dado (se lee en la tarjeta de cada habilidad).
 *
 * S.of = { u: {acto: [clave, veces]}, log: {habilidad: {n, eur, t, s, w}}, proy: [ids], linea, inf: {id: semanas}, rp, ref }
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U, F = TL.F;
  const W = () => TL.World, UI = () => TL.UI, G = () => TL.Game;
  const lv = (S, id) => (S && S.mgr && TL.Manager ? TL.Manager.lvl(S, id) : 0);
  const gx = (S, m, f) => (S.gender === 'F' ? f : m);
  const on = S => !!(S && S.user != null && S.mode !== 'tour');
  const cash = (S, d) => { S.clubs[S.user].cash += d; };

  function st(S) {
    const o = S.of || (S.of = {});
    if (!o.u) o.u = {};
    if (!o.log) o.log = {};
    if (!o.proy) o.proy = [];
    if (!o.inf) o.inf = {};
    return o;
  }

  // ------------------------------------------------------------ Usos
  const mid = S => Math.floor((S.fixtures ? S.fixtures.length : 38) / 2);
  const PER = {
    s: S => 's' + S.season,                                             // una temporada
    v: S => 'v' + S.season + (S.over || S.week < mid(S) ? (S.over ? 'z' : 'v') : 'i')   // un mercado (verano o invierno)
  };
  // acto: [habilidad, nivel desde el que se tiene, periodo, cuántas veces (según el nivel)]
  const ACT = {
    puerta: ['mot2', 2, 'c4', () => 1], capitan: ['mot2', 3, 's', () => 1], motin: ['mot3', 3, 's', () => 1],
    fisio: ['fis2', 1, 's', l => l * 2], regateo: ['neg1', 2, 'v', () => 1], extra: ['neg3', 1, 's', () => 1], rojo: ['neg3', 3, 's', () => 1],
    tiburon: ['ks_neg', 1, 'v', () => 1], recurso: ['dis1', 1, 's', l => l], escandalo: ['dis2', 1, 's', l => l], multa: ['dis3', 1, 's', l => l],
    rrpp: ['br_rrpp', 1, 's', () => 1], aura: ['se_aura', 1, 's', () => 1], escaparate: ['br_escaparate', 1, 'v', () => 1]
  };
  const absW = S => S.season * 60 + S.week;
  const maxOf = (S, k) => { const a = ACT[k], l = lv(S, a[0]); return l >= a[1] ? a[3](l) : 0; };
  /** Cuántas veces puedes usar todavía este acto. */
  function left(S, k) {
    const m = maxOf(S, k);
    if (!m) return 0;
    const u = st(S).u[k], a = ACT[k];
    if (!u) return m;
    if (a[2] === 'c4') return absW(S) - u[0] >= 4 || absW(S) < u[0] ? m : 0;
    return u[0] === PER[a[2]](S) ? Math.max(0, m - u[1]) : m;
  }
  /** Gasta un uso y lo apunta. eur: dinero ganado o ahorrado; t: qué ha pasado. */
  function use(S, k, eur, t) {
    if (!left(S, k)) return false;
    const a = ACT[k], o = st(S), key = a[2] === 'c4' ? absW(S) : PER[a[2]](S), u = o.u[k];
    o.u[k] = a[2] === 'c4' || !u || u[0] !== key ? [key, 1] : [key, u[1] + 1];
    note(S, a[0], eur, t);
    return true;
  }
  /** Apunta lo que te ha dado una habilidad. */
  function note(S, sk, eur, t) {
    if (!S || S.user == null) return;
    const L = st(S).log, x = L[sk] || (L[sk] = { n: 0, eur: 0 });
    x.n++; x.eur += Math.round(eur || 0);
    if (t) { x.t = t; x.s = S.season; x.w = S.week; }
  }
  const PER_T = { s: 'esta temporada', v: 'en este mercado', c4: '' };
  /** Para la tarjeta del árbol: lo que queda por usar y lo que te ha dado. */
  function status(S, sk) {
    const out = [];
    for (const k in ACT) {
      if (ACT[k][0] !== sk || !maxOf(S, k)) continue;
      const m = maxOf(S, k), l = left(S, k), nm = { puerta: 'Puerta cerrada', capitan: 'El capitán media', motin: 'Aviso de los capitanes', fisio: 'Avisos del fisio', regateo: 'Regateo', extra: 'Extra del presidente', rojo: 'Rescate del presidente',
        tiburon: 'Colocar a alguien', recurso: 'Recursos', escandalo: 'Escándalos tapados', multa: 'Multas sin pagar', rrpp: 'Campaña gratis', aura: 'Ultimátum evitado', escaparate: 'Llamada de un club' }[k];
      out.push(ACT[k][2] === 'c4' ? `${nm}: ${l ? 'disponible' : `dentro de ${4 - (absW(S) - st(S).u[k][0])} jornadas`}` : `${nm}: ${l ? `te ${l === 1 ? 'queda' : 'quedan'} ${l} de ${m}` : m === 1 ? 'ya gastado' : 'ya gastados'} ${PER_T[ACT[k][2]]}`);
    }
    return out;
  }
  const given = (S, sk) => (S.of && S.of.log && S.of.log[sk]) || null;

  // ------------------------------------------------------------ Órdenes en el partido
  const me = m => (m.of ? m.of.i : -1);
  /** ¿Manda tu ayudante? En los resultados rápidos y al saltar hasta el final; si solo saltas unos minutos, tus órdenes son tuyas. */
  const away = m => !m.detail || !!m.toEnd;
  /** Al crear el partido: lo que llevas en el bolsillo. */
  function start(m) {
    const S = m.S, i = m.teams.findIndex(t => t.isUser);
    if (i < 0 || !S.mgr) return;
    m.of = {
      i, ens: (lv(S, 'tac1') >= 3 ? 1 : 0) + (lv(S, 'ks_tac') ? 1 : 0), can: [0, 1, 1, 2][lv(S, 'tac3')] || 0, dur: lv(S, 'tac3') >= 2 ? 12 : 8,
      gri: lv(S, 'mot1') >= 3 ? 1 : 0, uno: lv(S, 'mot1') >= 2 ? 1 : 0, arr: lv(S, 'br_presion') ? 1 : 0, perd: lv(S, 'arb3') >= 2 ? 1 : 0,
      gan: !!lv(S, 'br_ganadora'), car: !!lv(S, 'br_caracter')
    };
    m.of.max = { ens: m.of.ens, can: m.of.can, gri: m.of.gri, arr: m.of.arr };
  }
  const DEFS = {
    ens: { sk: 'tac1', ic: 'clipboard', n: 'Jugada ensayada', d: () => 'El siguiente córner a favor sale como en el entrenamiento: una de cada cinco acaba en gol.' },
    can: { sk: 'tac3', ic: 'lock', n: 'Echar el candado', d: m => `${m.of.dur} minutos sin que te puedan marcar, salvo de penalti. A cambio, los tuyos no atacan.` },
    gri: { sk: 'mot1', ic: 'megaphone', n: 'Grito desde la banda', d: () => 'El equipo aprieta 10 minutos como recién salido del vestuario.' },
    arr: { sk: 'br_presion', ic: 'fire', n: 'Último arreón', d: () => 'A apretar arriba hasta el final, y sin cansarse.' }
  };
  /** Por qué no se puede dar ahora una orden ('' si se puede). */
  function whyNot(m, k) {
    const o = m.of, t = m.teams[o.i];
    if (m.done) return 'El partido ha terminado.';
    if (m.coachOff) return 'Estás en la grada: desde ahí no te oye nadie.';
    if (!o[k]) return 'Ya la has gastado.';
    if (k === 'ens' && o.ensOn) return 'Preparada: saldrá en el próximo córner.';
    if (k === 'can' && locked(m, o.i)) return 'El candado ya está echado.';
    if (k === 'gri' && (m.min < 46 || m.atHalfTime())) return 'En la segunda parte.';
    if (k === 'arr' && m.min < 75) return 'Desde el minuto 75.';
    if ((k === 'gri' || k === 'arr') && sitting(m, o.i)) return 'Con el candado echado nadie sube.';
    if ((k === 'gri' || k === 'arr') && t.surge && m.min <= t.surge.until) return 'Ya están apretando.';
    return '';
  }
  function orders(m) {
    if (!m.of) return [];
    return Object.keys(DEFS).filter(k => m.of.max[k]).map(k => ({ k, ic: DEFS[k].ic, n: DEFS[k].n, d: DEFS[k].d(m), left: m.of[k], max: m.of.max[k], why: whyNot(m, k) }));
  }
  /** Da la orden. Devuelve { ok, msg, ev }. */
  function order(m, k, auto) {
    if (!m.of || !DEFS[k] || (!auto && whyNot(m, k)) || !m.of[k]) return { ok: false, msg: whyNot(m, k) };
    const S = m.S, o = m.of, t = m.teams[o.i];
    o[k]--;
    let txt = '';
    if (k === 'ens') { o.ensOn = true; txt = 'Te levantas del banquillo y te tocas la nariz dos veces: la jugada del martes, en el próximo córner.'; }
    else if (k === 'can') {
      o.lock = m.min + o.dur; o.ment = t.mentality; o.cn = (o.cn || 0) + 1;
      t.mentality = 0; t.surge = null; t.push = 0; m._str = null;
      txt = `Echas el candado: ${o.dur} minutos con todo el mundo detrás del balón.`;
      o.lockGA = m.score[1 - o.i]; o.lockSh = m.stats.shots[1 - o.i];
    } else if (k === 'gri') { t.surge = { until: m.min + 10, k: 1.07 }; t.push = m.min + 10; m._str = null; txt = 'Pegas un grito que se oye hasta en el aparcamiento. El equipo despierta.'; note(S, 'mot1', 0, 'Despertaste al equipo con un grito desde la banda.'); }
    else if (k === 'arr') { t.surge = { until: 99, k: 1.07 }; t.push = 99; t.noTire = 99; m._str = null; txt = 'Último arreón: todos arriba, que para descansar ya está el lunes.'; note(S, 'br_presion', 0, 'Último arreón: el equipo acabó apretando.'); }
    const ev = m._ev('tactic', o.i, null, null, m.detail ? txt : '', { orden: k });
    return { ok: true, msg: { ens: 'Jugada preparada para el próximo córner', can: `Candado echado: ${o.dur} minutos`, gri: 'El equipo despierta', arr: 'A por ellos hasta el final' }[k], ev };
  }
  /** ¿Tiene el equipo i la portería cerrada ahora mismo? */
  function locked(m, i) { const o = m.of; return !!(o && o.i === i && ((o.lock && m.min <= o.lock) || (o.lock5 && m.min <= o.lock5))); }
  /** Con el candado echado, los tuyos no atacan. */
  const sitting = (m, i) => !!(m.of && m.of.i === i && m.of.lock && m.min <= m.of.lock);
  /** Cada minuto: se acaba lo que tenía hora y, en los resultados rápidos, tu ayudante da las órdenes por ti. */
  function tick(m) {
    const o = m.of;
    if (!o) return;
    const S = m.S, t = m.teams[o.i], d = m.score[o.i] - m.score[1 - o.i];
    if (o.lock && m.min > o.lock) {
      const sh = m.stats.shots[1 - o.i] - o.lockSh;
      note(S, 'tac3', 0, sh > 0 ? `Candado: ${sh === 1 ? 'un tiro del rival que no entró' : `${sh} tiros del rival y ninguno entró`}.` : 'Candado: el rival ni tiró.');
      o.lock = null; if (t.mentality === 0 && o.ment != null) t.mentality = o.ment;
      m._str = null;
      if (m.detail) m._ev('tactic', o.i, null, null, 'Se abre el candado: el equipo vuelve a jugar con normalidad.', { orden: 'fin' });
    }
    if (o.aviso && m.min >= o.aviso.until) avisoFin(m);
    if (o.aviso && !t.onPitch.some(x => x.pid === o.aviso.pid)) avisoFin(m);
    if (!away(m) || m.coachOff) return;   // lo ves en directo: mandas tú
    if (o.ens && !o.ensOn && (m.min === 25 || m.min === 60)) order(m, 'ens', true);
    if (o.gri && m.min === 60 && d <= 0) order(m, 'gri', true);
    if (o.arr && m.min >= 76 && d <= 0 && !sitting(m, o.i)) order(m, 'arr', true);
    if (o.can && !locked(m, o.i) && d === 1 && (m.min === 90 - o.dur || (o.can > 1 && m.min === 90 - 2 * o.dur - 1))) order(m, 'can', true);
  }
  /** Córner a favor con la jugada preparada: se gasta y devuelve lo que vale la ocasión. */
  function rehearsed(m, i) {
    const o = m.of;
    if (!o || o.i !== i || !o.ensOn) return 0;
    o.ensOn = false; o.ensN = (o.ensN || 0) + 1;
    return 0.2;
  }
  const rehearsing = (m, i) => !!(m.of && m.of.i === i && m.of.ensOn);
  function rehearsedDone(m, i, goal, p) {
    note(m.S, 'tac1', 0, goal ? `Gol de ${p.short} con la jugada ensayada.` : `La jugada ensayada acabó en remate de ${p.short}.`);
  }
  /** Después de marcar: con «Mentalidad ganadora», cinco minutos sin sustos. */
  function scored(m, i) {
    const o = m.of;
    if (o && o.gan && o.i === i) { o.lock5 = m.min + 5; note(m.S, 'br_ganadora', 0, 'Marcasteis y el rival no pudo contestar en 5 minutos.'); }
  }
  /** Te expulsan a alguien: con «Carácter», 15 minutos como si no faltara nadie. */
  function sentOff(m, i) {
    const o = m.of;
    if (!o || o.i !== i || !o.car) return;
    const t = m.teams[i];
    t.full = m.min + 15; t.push = Math.max(t.push || 0, m.min + 15); m._str = null;
    note(m.S, 'br_caracter', 0, 'Con uno menos, 15 minutos como si no faltara nadie.');
    if (m.detail) m._ev('tactic', i, null, null, 'El equipo se conjura: durante un rato no se va a notar que falta alguien.', { orden: 'car' });
  }
  /** ¿Perdona el árbitro esta tarjeta? why: 'segunda' (la segunda amarilla) u otra. */
  function forgive(m, i, p, second) {
    const o = m.of;
    if (!o || o.i !== i) return false;
    const S = m.S;
    if (m.pocket) {
      m.pocket = false;
      note(S, 'ks_arb', 0, `El árbitro se guardó una tarjeta para ${p.short}.`);
      if (m.detail) m._ev('tactic', i, p.id, null, `El árbitro se lleva la mano al bolsillo, mira a ${p.short}… y la deja dentro. Te la debía.`, { orden: 'perdon' });
      return true;
    }
    if (second && o.perd > 0) {
      o.perd--;
      note(S, 'arb3', 0, `${p.short} se libró de la segunda amarilla.`);
      if (m.detail) m._ev('tactic', i, p.id, null, `Era la segunda de ${p.short} y todo el estadio lo sabe. El árbitro le echa la charla y sigue el juego.`, { orden: 'perdon' });
      return true;
    }
    return false;
  }

  // ---- El fisio avisa
  /** Se iba a lesionar alguien de los tuyos: ¿lo ve venir el fisio? Devuelve true si se encarga. */
  function warn(m, i, pid) {
    const o = m.of, S = m.S;
    if (!o || o.i !== i || o.aviso || !on(S) || !left(S, 'fisio')) return false;
    const t = m.teams[i], p = m.P(pid);
    if (t.subs >= t.maxSubs || !t.bench.length) return false;   // sin cambios, no hay nada que hacer
    if (away(m) || m.coachOff) {   // resultado rápido (o estás en la grada): el cambio se hace solo
      const x = t.onPitch.find(q => q.pid === pid);
      if (!x || !m._bestSub(i, x)) return false;
      use(S, 'fisio', 0, `${p.short} salió a tiempo: no hubo lesión.`);
      return true;
    }
    if (!m.canSubNow(i)) return false;
    o.aviso = { pid, until: m.min + 5 };
    m._ev('aviso', i, pid, null, `El fisio te hace gestos: ${p.short} se ha tocado el muslo. Si no sale en 5 minutos, se rompe.`);
    return true;
  }
  function avisoFin(m) {
    const o = m.of, a = o.aviso, t = m.teams[o.i], p = m.P(a.pid);
    o.aviso = null;
    if (t.onPitch.some(x => x.pid === a.pid)) { m._hurt(o.i, a.pid, `El fisio lo había dicho: ${p.short} se echa la mano al muslo y se sienta en el césped.`); return; }
    if (m.pl[a.pid] && !m.pl[a.pid].r) use(m.S, 'fisio', 0, `${p.short} salió a tiempo: no hubo lesión.`);
  }

  // ---- Palabra a solas (en el descanso)
  function alone(m, pid) {
    const o = m.of;
    if (!o || !o.uno || !m.atHalfTime() || !m.teams[o.i].onPitch.some(x => x.pid === pid)) return { ok: false, msg: 'Solo en el descanso.' };
    o.uno = 0; o.solo = pid; m._str = null;
    const p = m.P(pid);
    note(m.S, 'mot1', 0, `Hablaste a solas con ${p.short} en el descanso.`);
    return { ok: true, msg: `${p.short} sale del vestuario ${gx(m.S, 'convencido', 'convencida')}.` };
  }
  /** Puntos de media de más que tiene ahora mismo este jugador. */
  const up = (m, pid) => (m.of && m.of.solo === pid && m.min >= 45 ? 6 : 0);
  /** Resultado rápido: en el descanso, tu ayudante elige a quién. */
  function half(m) {
    const o = m.of;
    if (!o || !o.uno || !away(m) || m.coachOff) return;
    const b = m.teams[o.i].onPitch.filter(x => F.LINE[x.slot] >= 2).sort((a, c) => m.P(c.pid).ovr - m.P(a.pid).ovr)[0];
    if (b) { o.uno = 0; o.solo = b.pid; m._str = null; }
  }
  /** Cómo va a sentar cada charla (con «Charla de vestuario»): palabra y tono. */
  function talkHint(m, kind) {
    const S = m.S;
    if (!lv(S, 'mot1')) return null;
    const i = me(m), v = m.talkPct(i, kind);
    return v >= 1.5 ? ['Les va a encender', 'ok'] : v >= 0.5 ? ['Calará a medias', 'mid'] : v >= 0 ? ['Ni fu ni fa', 'mid'] : ['Les va a sentar mal', 'low'];
  }

  // ------------------------------------------------------------ Antes del partido: a qué juega el rival y quién pita
  function nextKey(S) { const n = TL.Intel && TL.Intel.next(S); return n ? { n, key: `${S.season}:${S.week}:${n.opp}:${n.cup ? 'c' : 'l'}` } : null; }
  /** El plan con el que saldrá tu próximo rival (ya decidido: es el que jugará). */
  function rivalPlan(S) {
    if (!on(S) || !TL.Plan || !TL.Intel) return null;
    const K = nextKey(S), o = st(S);
    if (!K) return null;
    if (o.rp && o.rp.key === K.key) return o.rp;
    const R = TL.Intel.report(S), E = TL.Engine;
    if (!R || !E.FORMATIONS[R.formation]) return null;
    const rep = S.intel.rep, sl = E.FORMATIONS[rep.formation];
    const xi = rep.ids.map((id, k) => ({ p: S.players[id], slot: sl[k][0] })).filter(x => x.p);
    const a = TL.Plan.traits(S, xi, rep.formation), co = TL.Coach.of(S, K.n.opp);
    o.rp = { key: K.key, opp: K.n.opp, plan: co ? TL.Plan.aiPlan(co, a, TL.Plan.seenBy(S, co, TL.Plan.myTraits(S))) : Object.assign({}, TL.Plan.DEF), a };
    return o.rp;
  }
  /** Lo que ya sabías de este rival, para que salga a jugar exactamente a eso. */
  function plannedFor(S, club) {
    if (!on(S) || lv(S, 'tac2') < 2) return null;
    const K = nextKey(S);
    if (!K || K.n.opp !== club) return null;
    const r = rivalPlan(S);
    return r && r.opp === club ? Object.assign({}, r.plan) : null;
  }
  /** El árbitro del próximo partido (con «Manías del árbitro»). */
  function refNext(S, homeId) {
    if (!on(S) || lv(S, 'arb3') < 1) return null;
    const K = nextKey(S), o = st(S);
    if (!K) return null;
    const home = K.n.home ? S.user : K.n.opp;
    if (homeId != null && homeId !== home) return null;
    if (!o.ref || o.ref.key !== K.key) o.ref = { key: K.key, r: TL.Engine.refereeFor(S, home) };
    return o.ref.r;
  }
  const REF_T = { 'muy estricto': 'Saca tarjetas hasta por respirar: ojo con quien ya vea una.', estricto: 'Pita mucho y perdona poco.', normal: 'Ni duro ni blando.', permisivo: 'Deja jugar: se puede meter la pierna.' };
  /** Tarjeta para Tácticas: a qué juega el rival y quién pita. */
  function previa(S) {
    if (!on(S) || S.over) return '';
    const t2 = lv(S, 'tac2'), rows = [];
    if (t2 >= 2) {
      const r = rivalPlan(S);
      if (r) {
        const ans = t2 >= 3 ? TL.Plan.advice(S, r) : null;
        rows.push(`<div class="of-pv">${TL.ic('bulb')}<span><b>${U.esc(S.clubs[r.opp].name)} va a jugar ${U.esc(TL.Plan.describe(r.plan))}</b><small>${ans ? U.esc(ans) : 'Te lo han contado. Prepara el partido con eso.'}</small></span></div>`);
      }
    }
    const rf = refNext(S);
    if (rf) rows.push(`<div class="of-pv">${TL.ic('whistle')}<span><b>Pita ${U.esc(rf.name)}: ${rf.label}</b><small>${REF_T[rf.label] || ''}</small></span></div>`);
    return rows.length ? `<div class="card of-previa"><h2 style="margin-bottom:8px">Lo que ya sabes</h2>${rows.join('')}</div>` : '';
  }

  // ------------------------------------------------------------ Con la plantilla
  const mine = (S, p) => p && p.club === S.user;
  const maxProy = S => lv(S, 'can2');
  const isProy = (S, id) => !!(S.of && S.of.proy && S.of.proy.slice(0, maxProy(S)).includes(id));
  /** Lo que crece de más un joven que llevas tú. */
  const growK = (S, p) => (p.age <= 23 && isProy(S, p.id) ? 2 : 1);
  function toggleProy(S, p) {
    const o = st(S);
    o.proy = o.proy.filter(id => mine(S, S.players[id]) && S.players[id].age <= 23);
    if (o.proy.includes(p.id)) { o.proy = o.proy.filter(id => id !== p.id); return { ok: true, msg: `${p.short} ya no es tu proyecto.` }; }
    if (p.age > 23) return { ok: false, msg: 'Solo con 23 años o menos.' };
    if (o.proy.length >= maxProy(S)) return { ok: false, msg: maxProy(S) === 1 ? `Ya llevas a ${S.players[o.proy[0]].short}. Suéltalo antes.` : 'Ya llevas todos los proyectos que puedes.' };
    o.proy.push(p.id);
    note(S, 'can2', 0, `${p.short} entrena contigo.`);
    return { ok: true, msg: `${p.short} es tu proyecto: crecerá el doble de rápido.` };
  }
  /** Puerta cerrada: sale contento, seguro. */
  function puerta(S, p) {
    if ((p.mor == null ? 70 : p.mor) >= 60) return { ok: false, msg: `${p.short} no está a disgusto.` };
    if (!use(S, 'puerta', 0, `${p.short} entró descontento y salió con otra cara.`.replace('descontento', gx(S, 'descontento', 'descontenta')))) return { ok: false, msg: 'Todavía es pronto para otra.' };
    p.mor = 76;
    if (S.pz) S.pz.mut = 0;
    return { ok: true, msg: `${p.short} sale de tu despacho ${gx(S, 'contento', 'contenta')}.` };
  }
  /** Recurrir una sanción. */
  function recurso(S, p) {
    if (!(p.sus > 0)) return { ok: false, msg: 'No tiene sanción.' };
    const n = p.sus, to = n <= 4 ? 0 : Math.floor(n / 2);
    if (!use(S, 'recurso', 0, `${p.short}: ${n - to} ${n - to === 1 ? 'partido' : 'partidos'} menos de sanción.`)) return { ok: false, msg: 'Ya no te quedan recursos esta temporada.' };
    p.sus = to;
    if (TL.News) TL.News.add(S, 'club', `El comité da la razón a ${S.clubs[S.user].name}`, `${p.name} ${to ? `cumplirá ${to} partidos en vez de ${n}` : 'queda libre de sanción y puede jugar'}.`, S.user, p.id, 'pos');
    return { ok: true, msg: to ? `${p.short}: la sanción baja de ${n} a ${to} partidos.` : `${p.short} puede jugar.` };
  }
  /** Infiltrar: juega el próximo partido aunque esté de baja. */
  function infiltrar(S, p) {
    if (!lv(S, 'ks_fis') || !(p.inj === 1 || p.inj === 2)) return { ok: false, msg: 'Solo con una o dos semanas de baja.' };
    st(S).inf[p.id] = p.inj; p.inj = 0;
    note(S, 'ks_fis', 0, `${p.short} se infiltró para poder jugar.`);
    return { ok: true, msg: `${p.short} puede jugar el próximo partido.` };
  }
  /** Al acabar un partido: qué ha sido de los infiltrados. */
  function finish(m) {
    const S = m.S, o = S.of, inf = o && o.inf;
    if (m.of && m.of.lock) m.of.lock = null;
    if (!inf || !Object.keys(inf).length || !m.of) return;
    for (const id in inf) {
      const p = S.players[id], w = inf[id];
      delete inf[id];
      if (!mine(S, p) || p.inj > 0) continue;
      if (!m.pl[id]) { p.inj = w; continue; }   // no ha jugado: sigue de baja, como estaba
      if (Math.random() < 0.25) {
        p.inj = w + 3;
        G().mail(S, 'Recaída', `${p.name} jugó ${gx(S, 'infiltrado', 'infiltrada')} y ha recaído: ${p.inj} semanas de baja. Era un riesgo y ha salido cruz.`, 'med');
      } else G().mail(S, 'La infiltración sale bien', `${p.name} aguantó el partido y las pruebas salen limpias. Ya no está de baja.`, 'good');
    }
  }
  /** Colocar: una venta por encima de su valor, en el acto. */
  function tiburon(S, p) {
    const M = TL.Market;
    if (!M.windowOpen(S)) return { ok: false, msg: 'El mercado está cerrado.' };
    if (!left(S, 'tiburon')) return { ok: false, msg: 'Ya lo has hecho en este mercado.' };
    const v = W().value(S, p), fee = F.roundMoney(v * 1.3), r = M.quickSell(S, p, fee);
    if (r.ok) use(S, 'tiburon', fee - v, `${p.short}, vendido por ${U.money(fee)}: ${U.money(fee - v)} más de lo que vale.`);
    return r;
  }

  /** Semanas de baja de alguien de los tuyos, con «Fisioterapia» y «Cuidar a los chavales» (también fuera de los partidos). */
  function weeks(S, p, w) {
    if (!on(S) || !(w > 0) || !p || p.club !== S.user) return w;
    let r = Math.max(1, w - lv(S, 'fis3'));
    if (lv(S, 'br_chavales') && p.age <= 21) r = Math.min(r, 3);
    if (r < w) note(S, lv(S, 'fis3') ? 'fis3' : 'br_chavales', 0, `${p.short} volverá en ${r} ${r === 1 ? 'semana' : 'semanas'}, no en ${w}.`);
    return r;
  }

  /** Lo que puedes hacer con alguien de tu plantilla, en su ficha. */
  function playerBox(S, p) {
    if (!on(S) || !mine(S, p)) return '';
    const L = [], b = (act, ic, t, sub, label, off) => L.push(`<div class="of-act">${TL.ic(ic)}<span class="grow"><b>${t}</b><small>${sub}</small></span><button class="btn sm ${off ? '' : 'primary'}" data-act="of-p" data-k="${act}" data-id="${p.id}" ${off ? 'disabled' : ''}>${label}</button></div>`);
    if (p.sus > 0 && maxOf(S, 'recurso')) { const n = left(S, 'recurso'); b('recurso', 'scales', 'Recurrir la sanción', n ? `${p.sus <= 4 ? 'Queda libre para jugar.' : `Baja de ${p.sus} a ${Math.floor(p.sus / 2)} partidos.`} Te ${n === 1 ? 'queda 1 recurso' : `quedan ${n} recursos`}.` : 'Ya no te quedan recursos esta temporada.', 'Recurrir', !n); }
    if ((p.inj === 1 || p.inj === 2) && lv(S, 'ks_fis')) b('infiltrar', 'med', 'Infiltrar', 'Juega el próximo partido. Una de cada cuatro veces, recae: tres semanas más.', 'Infiltrar');
    if (S.of && S.of.inf && S.of.inf[p.id]) L.push(`<div class="of-act">${TL.ic('med')}<span class="grow"><b>${gx(S, 'Infiltrado', 'Infiltrada')}</b><small>Puede jugar el próximo partido.</small></span></div>`);
    if (maxOf(S, 'puerta') && (p.mor == null ? 70 : p.mor) < 60) { const n = left(S, 'puerta'); b('puerta', 'speech', 'Hablar a puerta cerrada', n ? `Sale ${gx(S, 'contento', 'contenta')}. Seguro.` : status(S, 'mot2').find(x => /^Puerta/.test(x)) || '', 'Llamar', !n); }
    if (maxProy(S) && p.age <= 23) { const is = isProy(S, p.id), n = st(S).proy.filter(id => mine(S, S.players[id])).length; b('proy', 'sprout', is ? 'Es tu proyecto' : 'Hacerlo tu proyecto'.replace('Hacerlo', gx(S, 'Hacerlo', 'Hacerla')), is ? 'Crece el doble de rápido.' : `Crecerá el doble de rápido. Llevas ${n} de ${maxProy(S)}.`, is ? 'Soltar' : 'Elegir'); }
    if (maxOf(S, 'tiburon') && !p.res && TL.Market.windowOpen(S) && !TL.Market.justArrived(S, p) && !(TL.Locker && TL.Locker.onLoan(S, p.id))) { const n = left(S, 'tiburon'), fee = F.roundMoney(W().value(S, p) * 1.3); b('tiburon', 'briefcase', 'Colocar en otro club', n ? `Un club paga ${U.money(fee)}, un 30 % más de lo que vale. Una vez por mercado.` : 'Ya lo has hecho en este mercado.', 'Vender', !n); }
    if (TL.Eco) { const e = TL.Eco.playerBox(S, p); if (e) L.push(e); }
    return L.length ? `<div class="group-title">Lo que puedes hacer</div><div class="of-acts">${L.join('')}</div>` : '';
  }

  // ------------------------------------------------------------ Cada jornada
  /** Tras la jornada (con la forma física ya recuperada). */
  function afterRound(S, results) {
    if (!on(S)) return;
    const sq = W().squad(S, S.user);
    // Recuperación: los titulares más cansados, al 100 %
    const n = lv(S, 'fis1') * 2;
    if (n) {
      const xi = new Set((S.tactics.slots || []).filter(id => id >= 0));
      const L = sq.filter(p => xi.has(p.id) && !(p.inj > 0) && p.fit < 100).sort((a, b) => a.fit - b.fit).slice(0, n);
      for (const p of L) p.fit = 100;
      if (L.length) note(S, 'fis1', 0, `${L.slice(0, 3).map(p => p.short).join(', ')}${L.length > 3 ? '…' : ''}, al 100 %.`);
    }
    // Tolerancia cero: quien ve una roja, paga
    if (lv(S, 'ks_dis')) for (const r of results) for (const [pid] of r.reds || []) if (mine(S, S.players[pid])) payBack(S, S.players[pid], 'la expulsión');
  }
  function payBack(S, p, why) {
    const v = Math.round(p.wage * 2);
    cash(S, v); S.fin.internas = (S.fin.internas || 0) + v;
    note(S, 'ks_dis', v, `${p.short} devolvió ${U.money(v)} por ${why}.`);
  }
  /** Con todo ya contado (moral, dinero…), antes de que la directiva haga balance. */
  function weekly(S) {
    if (!on(S)) return;
    floor(S);
    const c = S.clubs[S.user];
    if (c.cash < 0 && left(S, 'rojo')) {
      const v = Math.round(-c.cash);
      use(S, 'rojo', v, `El presidente puso ${U.money(v)} para tapar el agujero.`);
      c.cash = 0; S.fin.junta = (S.fin.junta || 0) + v;
      G().mail(S, 'El presidente saca la cartera', `La caja se había quedado en rojo y el presidente ha puesto ${U.money(v)} de su bolsillo. Una vez por temporada. Dos ya sería vicio.`, 'board');
    }
    escaparate(S);
  }
  /** Vestuario de hierro: nadie por debajo de «Normal». */
  function floor(S) {
    if (!lv(S, 'ks_mot')) return;
    let n = 0;
    for (const p of W().squad(S, S.user)) if (p.mor != null && p.mor < 50) { p.mor = 50; n++; }
    if (n) note(S, 'ks_mot', 0, `${n === 1 ? gx(S, 'Un jugador', 'Una jugadora') : `${n} ${gx(S, 'jugadores', 'jugadoras')}`} no ${n === 1 ? 'bajó' : 'bajaron'} de «Normal».`);
  }
  /** Escaparate: en cada mercado, un club llama por un joven. */
  function escaparate(S) {
    if (!left(S, 'escaparate') || !TL.Market.windowOpen(S)) return;
    const M = TL.Market, L = W().squad(S, S.user).concat(W().reserve(S)).filter(p => p.age <= 23 && !M.justArrived(S, p) && !TL.Locker.onLoan(S, p.id)).sort((a, b) => W().value(S, b) - W().value(S, a)).slice(0, 5);
    for (const p of U.shuffle(L)) {
      const v = W().value(S, p), fee = F.roundMoney(v * 1.4), B = M.buyersFor(S, p, fee, true);
      if (!B.length) continue;
      const b = U.pick(B);
      use(S, 'escaparate', 0, `${b.name} ofreció ${U.money(fee)} por ${p.short}.`);
      S._newOffers = (S._newOffers || 0) + 1;
      G().mail(S, `Oferta por ${p.short}`, `${b.name} ha visto a ${p.name} en tu escaparate y ofrece ${U.money(fee)}, un 40 % más de lo que vale (${U.money(v)}).`, 'offer', { pid: p.id, club: b.id, amount: fee, exp: S.week + 1 });
      return;
    }
  }
  /** ¿Se queda en casa este escándalo? */
  function hush(S, title, pid) {
    if (!on(S) || !use(S, 'escandalo', 0, title)) return false;
    G().mail(S, 'Se queda en casa', `«${title}». Eso es lo que iba a salir mañana. Has hecho dos llamadas y no va a salir nada.`, 'good', pid != null ? { pid } : undefined);
    return true;
  }
  /** ¿Lo arregla el capitán? */
  function captain(S, title) {
    if (!on(S) || !use(S, 'capitan', 0, title)) return false;
    G().mail(S, gx(S, 'El capitán lo ha arreglado', 'La capitana lo ha arreglado'), `«${title}». ${gx(S, 'El capitán', 'La capitana')} los ha metido en el cuarto de las botas y han salido dándose la mano. Tú no te habrías enterado.`.replace('los ha', gx(S, 'los ha', 'las ha')), 'good');
    return true;
  }
  /** Una multa: ¿la paga el club? */
  function fineFree(S, amount) {
    if (!on(S) || !(amount > 0) || !use(S, 'multa', amount, `Una multa de ${U.money(amount)} que no pagaste.`)) return false;
    G().mail(S, 'Multa anulada', `Los abogados del club han encontrado una fecha mal puesta en el expediente. La multa de ${U.money(amount)} no se paga.`, 'good');
    return true;
  }
  /** El extra del presidente. */
  function extraAmount(S) { return F.roundMoney(W().wageBill(S, S.user) * 4); }
  function extra(S) {
    if (!left(S, 'extra')) return { ok: false, msg: 'Ya se lo pediste esta temporada.' };
    if (S.board.conf < 50) return { ok: false, msg: 'Con la confianza que te tiene ahora, no te abre ni la puerta.' };
    const v = extraAmount(S);
    use(S, 'extra', v, `El presidente puso ${U.money(v)} para fichar.`);
    cash(S, v); S.fin.junta = (S.fin.junta || 0) + v;
    TL.Commerce.refreshBudget(S);
    return { ok: true, msg: `El presidente pone ${U.money(v)}.` };
  }

  // ------------------------------------------------------------ Verano y cambios de lista
  function newSeason(S) {
    const o = S.of;
    if (!o) return;
    o.inf = {};
    o.proy = (o.proy || []).filter(id => mine(S, S.players[id]) && S.players[id].age <= 23);
  }
  function newClub(S) { if (S.of) { S.of.proy = []; S.of.inf = {}; S.of.rp = null; S.of.ref = null; } }
  function remap(S, map) {
    const o = S.of;
    if (!o) return;
    o.proy = (o.proy || []).filter(id => map.has(id)).map(id => map.get(id));
    const inf = {}; for (const id in o.inf || {}) if (map.has(+id)) inf[map.get(+id)] = o.inf[id];
    o.inf = inf;
    o.rp = null; o.ref = null;
  }

  // ------------------------------------------------------------ Botones
  const A = TL.UI && TL.UI.actions;
  if (A) {
    const DO = { recurso, infiltrar, puerta, proy: toggleProy };
    A['of-p'] = el => {
      const S = G().S, p = S.players[+el.dataset.id], k = el.dataset.k, ui = UI();
      const end = r => { ui.toast(r.msg, !r.ok); if (r.ok) { if (TL.SFX && TL.SFX.success) TL.SFX.success(); G().save(); ui.refresh(); } };
      if (k === 'tiburon') {
        const fee = F.roundMoney(W().value(S, p) * 1.3);
        ui.confirmBox(`Vender a ${p.short}`, `Un club paga ${U.money(fee)} ahora mismo. No hay vuelta atrás.`, 'Vender', () => { const r = tiburon(S, p); end(r); if (r.ok) ui.closeSheet(); });
        return;
      }
      if (!DO[k]) return;
      const r = DO[k](S, p);
      end(r);
      if (r.ok) ui.openPlayer(p.id);
    };
    A['of-extra'] = () => { const S = G().S, r = extra(S); UI().toast(r.msg, !r.ok); if (r.ok) { if (TL.SFX) TL.SFX.coin(); G().save(); UI().refresh(); A.money(); } };
    A['of-linea'] = el => { const S = G().S, v = +el.dataset.v; st(S).linea = st(S).linea === v ? null : v; G().save(); UI().refresh(); };
    A['of-redo'] = () => {
      const S = G().S;
      UI().confirmBox('Repartir los puntos de nuevo', `El árbol ha cambiado: ahora cada habilidad hace algo concreto. Recuperas ${TL.Manager.spent(S)} puntos y eliges otra vez. Solo se puede una vez.`, 'Repartir', () => { const r = TL.Manager.redo(S); UI().toast(r.msg, !r.ok); G().save(); if (TL.SkillTree) TL.SkillTree.reset(); UI().refresh(); });
    };
  }

  TL.Oficio = {
    lv, st, left, max: maxOf, use, note, status, given,
    start, orders, order, locked, sitting, tick, rehearsed, rehearsing, rehearsedDone, scored, sentOff, forgive, warn, alone, up, half, talkHint,
    rivalPlan, plannedFor, refNext, previa, isProy, growK, weeks, playerBox, finish, afterRound, weekly, floor, hush, captain, fineFree, payBack, extra, extraAmount, newSeason, newClub, remap
  };
})();
