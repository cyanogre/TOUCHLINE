/* TOUCHLINE — la economía que se toca: decisiones con nombre, precio y resultado
 *
 *  - El plan del año: con cuánto dinero sale la directiva y qué pide a cambio (mercado de verano, desde la segunda temporada).
 *  - Fichar a plazos: pagas una parte ahora y el resto los próximos veranos, con un recargo.
 *  - Ciudad deportiva: cinco obras con tres niveles. Cada una hace una cosa concreta.
 *  - Prima por ganar: prometes dinero antes de un partido; solo se paga si ganas.
 *  - Lo que viene: qué se cobra y qué se paga, y cuándo.
 *
 * El dinero se mide en semanas de sueldos del club (ref): así cuesta lo mismo, en proporción, a un grande que a un pequeño.
 * S.eco = { w0, plan, deu: [{n, amt, s}], ob: {id: nivel}, obra: {k, left, of}, prima, primaL, cl, conc, gang, keep }
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, F } = TL;
  const W = () => TL.World, UI = () => TL.UI, G = () => TL.Game, CM = () => TL.Commerce, M = () => TL.Market;
  const esc = U.esc, ic = n => TL.ic(n);
  const gx = (S, m, f) => (S.gender === 'F' ? f : m);
  const on = S => !!(S && S.user != null && S.mode !== 'tour' && S.clubs && S.clubs[S.user]);
  const has = (S, id) => !TL.Unlock || TL.Unlock.has(S, id);
  const absW = S => S.season * 60 + S.week;
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  function st(S) {
    const E = S.eco || (S.eco = {});
    if (!E.ob) E.ob = {};
    if (!E.deu) E.deu = [];
    if (!E.w0) E.w0 = Math.round(W().wageBill(S, S.user));
    return E;
  }
  /** Una semana de sueldos: la vara de medir. Vaciar la plantilla no abarata las obras. */
  const ref = S => Math.max(1000, W().wageBill(S, S.user), st(S).w0);
  const R = (S, weeks) => F.roundMoney(ref(S) * weeks);
  const fin = (S, k, v) => { S.fin[k] = (S.fin[k] || 0) + v; };
  function move(S, k, v) { S.clubs[S.user].cash += v; fin(S, k, Math.abs(v)); }
  const conf = (S, d, t) => { const a = S.board.conf; S.board.conf = U.clamp(Math.round((a + d) * 10) / 10, 0, 100); if (TL.Presion) TL.Presion.log(S, S.board.conf - a, t); };

  // ------------------------------------------------------------ El plan del año
  const PUT = 8, SAVE = 4;   // semanas de sueldos que pone la directiva: para ir a por todas y de premio por ahorrar
  const planOpen = S => on(S) && has(S, 'planes') && !S.over && S.week <= 3 && !(st(S).plan && st(S).plan.s === S.season);
  const lastSafe = S => { const L = W().userLeague(S), r = TL.Season.promoInfo ? TL.Season.promoInfo(S).relegate : 0; return Math.max(1, L.clubs.length - Math.max(r || 0, 2)); };
  const placeTxt = t => (t === 1 ? 'Ganar la liga' : `Terminar entre los ${t} primeros`);
  /** Las tres propuestas, con sus números. */
  function planes(S) {
    const t0 = S.board.target, up = Math.max(1, t0 - 2), dn = Math.max(t0, Math.min(lastSafe(S), t0 + 2));
    // Ahorrar es acabar mejor de lo que apunta el ritmo de ahora. Y si ya te piden la liga, ir a por todas es querer también la copa
    const pace = CM().seasonEnd(S), goal = F.roundMoney(Math.max(pace + ref(S) * 3, ref(S) * 2)), cup = t0 === 1 && TL.Cups && TL.Cups.myCup(S) ? 1 : 0, put = R(S, t0 === 1 && !cup ? PUT / 2 : PUT);
    return {
      todo: { ic: 'rocket', n: 'A por todas', eur: put, t: up, cup, si: `La directiva pone ${U.money(put)} ahora para fichar.`, pide: cup ? 'Ganar la liga y jugar la final de copa.' : `${placeTxt(up)}.`, mal: 'Si no llegas, ese dinero sale de la caja el verano que viene y la confianza baja mucho.' },
      normal: { ic: 'scales', n: 'Como hasta ahora', eur: 0, t: t0, si: 'Ni un euro más, ni un euro menos.', pide: `${S.board.text}.`, mal: 'Lo de siempre.' },
      ahorro: { ic: 'lock', n: 'Apretarse el cinturón', eur: R(S, SAVE), t: dn, goal, si: `Si acabas la temporada con ${U.money(goal)} en caja, la directiva añade ${U.money(R(S, SAVE))}. Al ritmo de ahora acabarías con ${U.money(pace)}.`, pide: `${dn === t0 ? S.board.text : placeTxt(dn)}, y guardar ese dinero.`, mal: 'Si te lo gastas, la confianza baja.' }
    };
  }
  function choose(S, k) {
    if (!planOpen(S)) return { ok: false, msg: 'Eso se decide en el mercado de verano.' };
    const P = planes(S)[k];
    if (!P) return { ok: false, msg: 'Opción no válida.' };
    const E = st(S);
    E.plan = { k, s: S.season, eur: P.eur, t: P.t, goal: P.goal || 0, cup: P.cup || 0 };
    if (P.cup) S.board.text = 'Ganar la liga y jugar la final de copa';
    else if (P.t !== S.board.target) { S.board.target = P.t; S.board.text = placeTxt(P.t); }
    if (k === 'todo') move(S, 'junta', P.eur);
    CM().refreshBudget(S);
    for (const m of S.inbox) if (m.data && m.data.ev === 'planAno' && !m.done) { m.done = true; m.res = `${P.n} · ${P.si}`; }
    return { ok: true, msg: k === 'todo' ? `La directiva pone ${U.money(P.eur)}. Objetivo: ${S.board.text.toLowerCase()}.` : k === 'ahorro' ? `Hecho. Objetivo: ${S.board.text.toLowerCase()} y ${U.money(P.goal)} en caja en mayo.` : 'Todo sigue como estaba.' };
  }
  function planMail(S) {
    if (!planOpen(S) || st(S).pm === S.season) return;
    st(S).pm = S.season;
    const P = planes(S);
    G().mail(S, 'El plan del año', `La directiva quiere saber a qué jugamos esta temporada. ` +
      `${P.todo.n}: ${P.todo.si} Pide ${P.todo.pide.charAt(0).toLowerCase() + P.todo.pide.slice(1)} ${P.todo.mal} ` +
      `${P.ahorro.n}: ${P.ahorro.si} Pide ${P.ahorro.pide.charAt(0).toLowerCase() + P.ahorro.pide.slice(1)} Tienes hasta que cierre el mercado; si no dices nada, todo sigue igual.`,
    'decision', { ev: 'planAno', opts: Object.keys(P).map(k => [k, P[k].n]) });
  }
  /** Al acabar la liga, con los premios ya cobrados: ¿se cumplió? */
  function seasonEnd(S, sum) {
    if (!on(S)) return;
    const E = st(S), P = E.plan;
    // El gimnasio: tus mejores veteranos no pierden media este verano
    const g = lvl(S, 'gym');
    E.keep = g ? W().squad(S, S.user).filter(p => p.age >= 29).sort((a, b) => b.ovr - a.ovr).slice(0, g).map(p => p.id) : [];
    if (E.keep.length) G().mail(S, 'El gimnasio se nota', `${list(E.keep.map(id => S.players[id].name))} ${E.keep.length > 1 ? 'pasan' : 'pasa'} el verano entre máquinas: la edad no les quita ni un punto de media.`.replace('no les', E.keep.length > 1 ? 'no les' : 'no le'), 'good');
    if (!P || P.s !== S.season || P.k === 'normal') return;
    const c = S.clubs[S.user];
    if (P.k === 'todo') {
      const ok = sum.pos <= P.t && (!P.cup || !!(sum.cup && /^(Campeón|Subcampeón)$/.test(sum.cup.reached)));
      if (ok) conf(S, 8, 'Fuiste a por todas y cumpliste');
      else { conf(S, -8, 'Fuiste a por todas y no llegaste'); E.deu.push({ n: 'Devolver a la directiva lo que puso', amt: P.eur, s: S.season + 1 }); }
      sum.eco = ok ? `Fuiste a por todas y salió bien: los ${U.money(P.eur)} de la directiva se quedan en el club.` : `Fuiste a por todas y no llegaste: la directiva se cobra sus ${U.money(P.eur)} este verano.`;
    } else {
      const ok = c.cash >= P.goal;
      if (ok) { move(S, 'junta', P.eur); conf(S, 6, 'Te apretaste el cinturón y cumpliste'); } else conf(S, -6, 'Dijiste que ibas a ahorrar y te lo gastaste');
      sum.eco = ok ? `Prometiste ${U.money(P.goal)} en caja y hay ${U.money(c.cash - P.eur)}: la directiva añade ${U.money(P.eur)}.` : `Prometiste ${U.money(P.goal)} en caja y hay ${U.money(c.cash)}. La directiva toma nota.`;
    }
    G().mail(S, 'El plan del año', sum.eco, 'board');
  }

  // ------------------------------------------------------------ Fichar a plazos
  const PLZ = { 1: 0, 2: 0.05, 3: 0.1 }, MAX_DEU = 30;
  const owed = S => (S.eco && S.eco.deu ? U.sum(S.eco.deu, d => d.amt) : 0);
  /** Las formas de pagar un traspaso: { n, now, later: [importe por verano], total }. */
  function plazos(S, fee) {
    return [1, 2, 3].map(n => {
      const total = F.roundMoney(fee * (1 + PLZ[n])), now = n === 1 ? fee : F.roundMoney(fee / n), later = [];
      for (let i = 1; i < n; i++) later.push(i === n - 1 ? total - now - U.sum(later) : F.roundMoney((total - now) / (n - 1)));
      return { n, now, later, total };
    });
  }
  const canPlazos = S => on(S) && has(S, 'presupuestos');
  /** ¿Te fían? '' si sí; si no, por qué. */
  function fia(S, q) { return q.n > 1 && owed(S) + U.sum(q.later) > R(S, MAX_DEU) ? (owed(S) ? `Ya debes ${U.money(owed(S))} en plazos: por este quieren cobrar de una vez.` : 'Es demasiado dinero para que te lo fíen: lo quieren todo ahora.') : ''; }
  function deuda(S, name, q) { q.later.forEach((amt, i) => st(S).deu.push({ n: `Plazo de ${name}`, amt, s: S.season + 1 + i })); }
  function plazosHtml(S, n) {
    if (!canPlazos(S) || !(n.fee > 0)) return '';
    const Q = plazos(S, n.fee), cur = Q[(n.pl || 1) - 1];
    return `<div class="group-title">Cómo lo pagas</div><div class="seg" role="radiogroup" aria-label="Cómo lo pagas">${Q.map(q => `<button role="radio" aria-checked="${q.n === cur.n}" class="${q.n === cur.n ? 'on' : ''}" data-act="eco-pl" data-n="${q.n}">${q.n === 1 ? 'De una vez' : `En ${q.n} pagos`}</button>`).join('')}</div>
      <p class="note">${cur.n === 1 ? `${U.money(cur.now)} ahora y te olvidas.` : `${U.money(cur.now)} ahora y ${cur.later.map((v, i) => `${U.money(v)} ${i ? 'el siguiente' : 'el verano que viene'}`).join(' y ')}. Acabas pagando ${U.money(cur.total - n.fee)} más.`}</p>`;
  }

  // ------------------------------------------------------------ Ciudad deportiva
  const COST = [5, 10, 18], WEEKS = [5, 8, 12], KEEP = 0.005;   // precio (semanas de sueldos), duración y mantenimiento por nivel
  const OB = {
    clin: { n: 'Clínica', ic: 'med', d: 'Que una lesión no te arruine el mes.', niv: ['Cámara hiperbárica: cada 8 jornadas le quitas 2 semanas de baja a quien elijas.', 'Cada 5 jornadas.', 'Cada 3 jornadas.'], donde: 'En la ficha de quien esté de baja.' },
    gym: { n: 'Gimnasio', ic: 'dumbbell', d: 'Que la edad pese menos.', niv: ['{Tu mejor veterano|Tu mejor veterana}, de 30 años o más, no pierde ni un punto de media en verano.', '{Los dos mejores|Las dos mejores}.', '{Los tres mejores|Las tres mejores}.'] },
    resi: { n: 'Residencia de la cantera', ic: 'house', d: 'Más chavales, y mejor cuidados.', niv: ['{Un canterano|Una canterana} más cada verano.', 'En el filial crecen hasta el 88 % de su techo. Lo normal es el 80 %.', '{Otro canterano|Otra canterana} más cada verano.'] },
    camp: { n: 'Campos de entrenamiento', ic: 'puzzle', d: 'Que el equipo se conozca antes.', niv: ['Los fichajes tardan la mitad en entenderse con el resto: 3 semanas, no 5.', 'Pase lo que pase, la conjunción no baja de «Se entienden».', 'Concentración: una vez por temporada, toda la plantilla se pone al 100 % antes de un partido.'] },
    ojeo: { n: 'Red de ojeadores', ic: 'binoculars', d: 'Gente que mejora tu once, más barata.', niv: ['En cada mercado te traen un chollo: mejora tu once, quiere venir y cuesta un 25 % menos de lo que vale.', 'Dos chollos por mercado.', 'Tres chollos por mercado.'], donde: 'En Mercado.' }
  };
  const lvl = (S, k) => (S && S.eco && S.eco.ob && S.mode !== 'tour' ? S.eco.ob[k] || 0 : 0);
  /** Lo que cuesta cada semana tener lo que has construido. */
  const upkeep = S => { let n = 0; if (S.eco && S.eco.ob) for (const k in S.eco.ob) n += S.eco.ob[k]; return n ? Math.round(ref(S) * KEEP * n) : 0; };
  function quote(S, k) { const l = lvl(S, k); return l >= 3 ? null : { l: l + 1, cost: R(S, COST[l]), weeks: WEEKS[l], up: Math.round(ref(S) * KEEP) }; }
  function build(S, k) {
    const E = st(S), q = OB[k] && quote(S, k), c = S.clubs[S.user];
    if (!q) return { ok: false, msg: 'Ya está al máximo.' };
    if (E.obra) return { ok: false, msg: `Hay obras en ${OB[E.obra.k].n.toLowerCase()}. De una en una.` };
    if (c.cash < q.cost) return { ok: false, msg: `Necesitas ${U.money(q.cost)}.` };
    move(S, 'ciudad', -q.cost);
    E.obra = { k, left: q.weeks, of: q.weeks };
    if (TL.News) TL.News.add(S, 'club', `${c.name} se mete en obras`, `${OB[k].n}: ${U.money(q.cost)} y ${q.weeks} semanas de grúas. El vecino del primero ya ha preguntado a qué hora empiezan.`, S.user);
    return { ok: true, msg: `Obras en marcha: ${q.weeks} semanas.` };
  }
  // Lo que hace cada una
  const resCap = (S, cap) => (S && lvl(S, 'resi') >= 2 ? 0.88 : cap);
  const youthExtra = S => (lvl(S, 'resi') >= 1 ? 1 : 0) + (lvl(S, 'resi') >= 3 ? 1 : 0);
  const keepsShape = (S, p) => !!(p.club === S.user && S.eco && S.eco.keep && S.eco.keep.includes(p.id));
  const adapt = (S, w) => (lvl(S, 'camp') >= 1 ? Math.ceil(w / 2) : w);
  const cohFloor = S => (lvl(S, 'camp') >= 2 ? 52 : 15);
  const CL = [0, 8, 5, 3];
  /** Jornadas que faltan para volver a usar la cámara (0 = lista). */
  function clinWait(S) { const l = lvl(S, 'clin'), E = st(S); return !l ? 99 : E.cl == null || absW(S) < E.cl ? 0 : Math.max(0, CL[l] - (absW(S) - E.cl)); }
  function chamber(S, p) {
    if (!p || p.club !== S.user || !(p.inj > 0)) return { ok: false, msg: 'No está de baja.' };
    if (clinWait(S)) return { ok: false, msg: `La cámara está ocupada: ${pl(clinWait(S), 'jornada', 'jornadas')} más.` };
    st(S).cl = absW(S);
    const was = p.inj; p.inj = Math.max(0, p.inj - 2);
    return { ok: true, msg: p.inj ? `${p.short}: ${pl(p.inj, 'semana', 'semanas')} de baja, no ${was}.` : `${p.short} ya puede jugar.` };
  }
  const concLeft = S => lvl(S, 'camp') >= 3 && st(S).conc !== S.season;
  function concentrar(S) {
    if (!concLeft(S)) return { ok: false, msg: 'Una vez por temporada.' };
    st(S).conc = S.season;
    for (const p of W().squad(S, S.user)) p.fit = 100;
    return { ok: true, msg: gx(S, 'Dos días en un hotel sin móviles: todos al 100 %.', 'Dos días en un hotel sin móviles: todas al 100 %.') };
  }
  // Los chollos de los ojeadores
  const winKey = S => (M().windowOpen(S) && !S.over ? S.season + (S.week <= 3 ? 'v' : 'i') : null);
  function gangas(S, quiet) {
    const n = on(S) ? lvl(S, 'ojeo') : 0, key = n ? winKey(S) : null, E = S.eco;
    if (!key) return [];
    if (!E.gang || E.gang.key !== key || E.gang.n < n) {
      const old = E.gang && E.gang.key === key ? E.gang.ids : [];
      E.gang = { key, n, ids: old.concat(seek(S, n - old.length, old)) };
      if (E.gang.ids.length > old.length && !quiet) G().mail(S, 'Tus ojeadores han encontrado algo', `${E.gang.ids.slice(old.length).map(([id, fee]) => { const p = S.players[id]; return `${p.name} (${F.POS_ES[p.pos].toLowerCase()}, ${p.age} años, ${S.clubs[p.club].name}) por ${U.money(fee)}`; }).join('; ')}. Quieren venir y sus clubes no saben lo que tienen. Está en Mercado, hasta que cierre.`, 'market');
    }
    return E.gang.ids.filter(([id]) => S.players[id] && S.players[id].club >= 0 && S.players[id].club !== S.user);
  }
  function seek(S, n, old) {
    if (n <= 0) return [];
    const mine = W().squad(S, S.user), top = [1, 4, 3, 3].map((k, l) => { const a = mine.filter(p => F.LINE[p.pos] === l).map(p => p.ovr).sort((x, y) => y - x); return a[k - 1] || 0; });
    const size = {}; for (const p of S.players) if (p.club >= 0 && !p.res) size[p.club] = (size[p.club] || 0) + 1;
    const tb = Math.max(CM().transferBudget(S), 0), bad = new Set(old.map(x => x[0]));
    const L = [];
    for (const p of S.players) {
      if (p.club < 0 || p.club === S.user || p.res || p.age > 31 || p.inj > 4 || bad.has(p.id) || size[p.club] <= 18) continue;
      const up = p.ovr - top[F.LINE[p.pos]];
      if (up < 0 || up > 8 || !M().willing(S, p, S.user).ok || TL.Locker.onLoan(S, p.id)) continue;
      const fee = F.roundMoney(W().value(S, p) * 0.75);
      L.push({ id: p.id, up, fee, ok: fee <= tb * 0.8 });
    }
    const can = L.filter(x => x.ok), pool = (can.length >= n ? can : L.sort((a, b) => a.fee - b.fee).slice(0, 12)).sort((a, b) => b.up - a.up).slice(0, 24);
    const out = [], lines = new Set();
    for (const x of U.shuffle(pool)) { const l = F.LINE[S.players[x.id].pos]; if (out.length < n && !lines.has(l)) { lines.add(l); out.push([x.id, x.fee]); } }
    for (const x of pool) if (out.length < n && !out.some(o => o[0] === x.id)) out.push([x.id, x.fee]);
    return out;
  }
  /** Lo que pide su club si te lo han encontrado tus ojeadores (0 si no). */
  function gangFee(S, p) { const g = S.eco && S.eco.gang; if (!g || g.key !== winKey(S)) return 0; const x = g.ids.find(y => y[0] === p.id); return x ? x[1] : 0; }
  function gangHtml(S) {
    const L = gangas(S, true);
    if (!L.length) return '';
    return `<div class="card eco-gang" style="margin-bottom:12px"><div class="card-head"><h2>Lo que traen tus ojeadores</h2></div>${L.map(([id, fee]) => { const p = S.players[id]; return UI().playerRow(S, p, { sub: `<b>${U.money(fee)}</b> <s>${U.money(W().value(S, p))}</s> · ${p.age} años · ${esc(S.clubs[p.club].name)}` }); }).join('')}</div>`;
  }

  /** La pestaña de Club. */
  function view(S) {
    const E = st(S), O = E.obra, up = upkeep(S), tx = TL.Manager.tx;
    const card = k => {
      const D = OB[k], l = lvl(S, k), q = quote(S, k), here = O && O.k === k;
      const rows = D.niv.map((t, i) => `<li class="${i < l ? 'own' : i === l ? 'next' : ''}"><i>${i < l ? ic('check') : i + 1}</i><span>${tx(S, t)}</span></li>`).join('');
      const extra = k === 'clin' && l ? `<p class="note">${clinWait(S) ? `La cámara estará libre dentro de ${pl(clinWait(S), 'jornada', 'jornadas')}.` : 'La cámara está libre: úsala desde la ficha de quien esté de baja.'}</p>`
        : k === 'camp' && l >= 3 ? `<button class="btn sm block" data-act="eco-conc" ${concLeft(S) ? '' : 'disabled'}>${concLeft(S) ? 'Concentrar al equipo' : 'La concentración ya está hecha este año'}</button>` : '';
      return `<section class="card ob-card ${l ? 'has' : ''}"><div class="ob-h"><span class="ob-ic">${ic(D.ic)}</span><div class="grow"><h2>${D.n}</h2><small>${D.d}</small></div><span class="ob-lv" aria-label="Nivel ${l} de 3">${[0, 1, 2].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span></div>
        <ol class="niv">${rows}</ol>${extra}
        ${here ? `<div class="ob-work"><span>${ic('grua')} En obras: ${O.left === 1 ? 'falta 1 semana' : `faltan ${O.left} semanas`}</span><div class="bar"><i style="width:${Math.round((O.of - O.left) / O.of * 100)}%"></i></div></div>`
          : q ? `<button class="btn ${O || S.clubs[S.user].cash < q.cost ? '' : 'primary'} block" data-act="eco-build" data-k="${k}" ${O || S.clubs[S.user].cash < q.cost ? 'disabled' : ''}>${l ? 'Mejorar' : 'Construir'} · ${U.money(q.cost)} · ${q.weeks} semanas</button><p class="note">Después, ${U.money(q.up)} más cada semana para mantenerla.${O ? ' Ahora hay otra obra en marcha: de una en una.' : ''}</p>` : '<p class="note ok">Al máximo.</p>'}</section>`;
    };
    return `<div class="card" style="margin-bottom:12px"><p style="margin:0">Aquí se queda lo que no se lleva ningún fichaje. Pagas la obra al empezar, y luego algo cada semana para mantenerla.</p>
      <div class="info mt"><div><div class="k">En caja</div><div class="v">${U.money(S.clubs[S.user].cash)}</div></div><div><div class="k">Mantenimiento</div><div class="v">${up ? `${U.money(up)}/sem` : 'Nada'}</div></div><div><div class="k">Obras</div><div class="v">${O ? OB[O.k].n : 'Ninguna'}</div></div></div></div>
      <div class="grid two">${Object.keys(OB).map(card).join('')}</div>`;
  }

  // ------------------------------------------------------------ Prima por ganar
  const PRIMA = 0.4, PRIMA_W = 4, PRIMA_MIN = 30;
  const nextKey = S => { const n = TL.Intel && TL.Intel.next(S); return n ? `${S.season}:${S.week}:${n.opp}:${n.cup ? 'c' : 'l'}` : null; };
  const primaOn = S => !!(S.eco && S.eco.prima && S.eco.prima.k === nextKey(S));
  const primaWait = S => { const L = st(S).primaL; return L == null || absW(S) < L ? 0 : Math.max(0, PRIMA_W - (absW(S) - L)); };
  function prima(S) {
    const E = st(S), k = nextKey(S);
    if (!k) return { ok: false, msg: 'No hay partido a la vista.' };
    if (primaOn(S)) { E.prima = null; return { ok: true, off: true, msg: 'Prima retirada. Hacen como que no la habían visto.' }; }
    if (primaWait(S)) return { ok: false, msg: `Todavía les dura la última: ${pl(primaWait(S), 'jornada', 'jornadas')} más.` };
    const amt = R(S, PRIMA);
    if (S.clubs[S.user].cash < amt) return { ok: false, msg: `Necesitas tener ${U.money(amt)} en caja.` };
    E.prima = { k, amt };
    return { ok: true, msg: `Prima prometida: ${U.money(amt)} si ganáis.` };
  }
  function primaCard(S) {
    if (!on(S) || !has(S, 'prima') || S.over || !nextKey(S)) return '';
    const is = primaOn(S), w = primaWait(S), amt = is ? S.eco.prima.amt : R(S, PRIMA), poor = S.clubs[S.user].cash < amt;
    return `<div class="card"><div class="of-act bare">${ic('coins')}<span class="grow"><b>${is ? `Prima prometida: ${U.money(amt)}` : `Prima por ganar: ${U.money(amt)}`}</b><small>${is ? 'Saldrán a morder. Si no ganáis, no la pagas.' : w ? `Todavía les dura la última. Dentro de ${pl(w, 'jornada', 'jornadas')}, otra.` : `El equipo aprieta la primera media hora. Solo la pagas si ganáis. Una cada ${PRIMA_W} jornadas.`}</small></span>
      <button class="btn sm ${is || w || poor ? '' : 'primary'}" data-act="eco-prima" ${!is && (w || poor) ? 'disabled' : ''}>${is ? 'Retirar' : 'Prometer'}</button></div></div>`;
  }
  /** Al crear el partido: si hay prima, salen a por él. */
  function start(m) {
    const S = m.S, t = m.teams.find(x => x.isUser), P = S.eco && S.eco.prima;
    if (!on(S) || !t || !P) return;
    if (P.k !== nextKey(S)) { S.eco.prima = null; return; }
    m.prima = P.amt; t.surge = { until: PRIMA_MIN, k: 1.07 }; t.push = PRIMA_MIN;
  }
  function finish(m) {
    const S = m.S;
    if (!m.prima) return;
    const E = st(S), i = m.teams.findIndex(x => x.isUser), won = m.score[i] > m.score[1 - i], amt = m.prima;
    m.prima = 0; E.prima = null; E.primaL = absW(S);
    if (!won) { G().mail(S, 'Sin victoria no hay prima', `Prometiste ${U.money(amt)} por ganar. No se ganó, así que se quedan en la caja. Nadie ha dicho nada, pero hay caras.`, 'club'); return; }
    move(S, 'primas', -amt);
    for (const id in m.pl) if (m.pl[id].team === i && S.players[id]) S.players[id].mor = U.clamp((S.players[id].mor == null ? 70 : S.players[id].mor) + 3, 0, 100);
    G().mail(S, 'Prima pagada', `Ganasteis y has cumplido: ${U.money(amt)} a repartir. ${gx(S, 'Uno ya ha mirado', 'Una ya ha mirado')} coches por internet en el autobús.`, 'good');
  }

  // ------------------------------------------------------------ Lo que viene
  /** Cobros y pagos que ya se saben: [icono, qué, cuándo, importe (con signo) o null]. */
  function viene(S) {
    const E = st(S), com = S.com, out = [], n = S.fixtures ? S.fixtures.length : 38;
    if (!com) return out;
    const inW = w => (w <= 1 ? 'esta jornada' : `dentro de ${w} jornadas`);
    if (E.obra) out.push([E.obra.left, 'grua', `${OB[E.obra.k].n}: acaba la obra`, inW(E.obra.left), null]);
    if (com.expansion) out.push([com.expansion.weeksLeft, 'stadium', `Grada nueva: ${U.num(com.expansion.seats)} asientos más`, inW(com.expansion.weeksLeft), null]);
    if (com.vipWork) out.push([com.vipWork.weeksLeft, 'stadium', 'Palcos nuevos', inW(com.vipWork.weeksLeft), null]);
    for (const k of com.campaigns) { const D = CM().CAMPAIGNS.find(x => x.id === k.id); if (D) out.push([k.weeksLeft, 'megaphone', `Acaba: ${D.name}`, inW(k.weeksLeft), null]); }
    for (const l of com.loans) out.push([l.weeksLeft, 'bank', `Préstamo de ${U.money(l.principal)}: último pago`, inW(l.weeksLeft), -l.balance]);
    if (!S.over) {
      const P = E.plan && E.plan.s === S.season ? E.plan : null;
      out.push([n - S.week, 'trophy', 'Premio de la liga', 'al acabar la liga', CM().prizeNow(S)]);
      if (P && P.k === 'ahorro') out.push([n - S.week, 'lock', `Premio de la directiva si hay ${U.money(P.goal)} en caja`, 'al acabar la liga', P.eur]);
      if (P && P.k === 'todo') out.push([200, 'rocket', `Devolver lo que puso la directiva, si no acabas entre los ${P.t} primeros`.replace('entre los 1 primeros', P.cup ? 'con liga y final de copa' : 'en lo más alto'), 'el próximo verano', -P.eur]);
    }
    out.push([199, 'people', 'Carnés de socio', S.over ? 'este verano' : 'el próximo verano', CM().sociosTarget(S) * CM().carnet(S)]);
    for (const d of E.deu) out.push([200 + (d.s - S.season) * 10, 'tag', d.n, d.s <= S.season + 1 ? 'el próximo verano' : `en el verano de ${d.s}`, -d.amt]);
    return out.sort((a, b) => a[0] - b[0]);
  }
  const sgn = v => (v >= 0 ? '+' : '−') + U.money(Math.abs(v));
  function vieneHtml(S) {
    return `<h3 class="why-h">Lo que viene</h3>${viene(S).map(x => `<div class="why-row viene">${ic(x[1])}<span>${esc(x[2])}<small>${x[3]}</small></span>${x[4] == null ? '' : `<b class="${x[4] >= 0 ? 'up' : 'dn'}">${sgn(x[4])}</b>`}</div>`).join('')}`;
  }
  /** Lo que puedes hacer con el dinero ahora mismo (en la hoja de Dinero). */
  function actsHtml(S) {
    const L = [], OF = TL.Oficio;
    if (planOpen(S)) L.push(`<div class="of-act">${ic('rocket')}<span class="grow"><b>El plan del año</b><small>Decide con la directiva con cuánto dinero sales. Hasta que cierre el mercado.</small></span><button class="btn sm primary" data-act="eco-planes">Decidir</button></div>`);
    if (OF && OF.max(S, 'extra')) { const n = OF.left(S, 'extra'), low = S.board.conf < 50; L.push(`<div class="of-act">${ic('briefcase')}<span class="grow"><b>Pedirle un extra al presidente</b><small>${!n ? 'Ya se lo pediste esta temporada.' : low ? 'Con la confianza que te tiene ahora, no te abre ni la puerta.' : `Pone ${U.money(OF.extraAmount(S))} para fichar.`}</small></span><button class="btn sm ${n && !low ? 'primary' : ''}" data-act="of-extra" ${n && !low ? '' : 'disabled'}>Pedir</button></div>`); }
    return L.length ? `<div class="of-acts">${L.join('')}</div>` : '';
  }
  function planesHtml(S) {
    const P = planes(S);
    return `<p class="note">Solo se elige una vez, y cuenta para toda la temporada.</p><div class="col">${Object.keys(P).map(k => { const x = P[k]; return `<div class="card plan-op"><div class="ob-h"><span class="ob-ic">${ic(x.ic)}</span><h2 class="grow">${x.n}</h2></div><p>${x.si}</p><p class="note"><b>Te piden:</b> ${esc(x.pide)}</p>${k === 'normal' ? '' : `<p class="note"><b>Si sale mal:</b> ${x.mal}</p>`}<button class="btn sm block ${k === 'normal' ? '' : 'primary'}" data-act="eco-plan" data-k="${k}">${x.n}</button></div>`; }).join('')}</div>`;
  }
  /** Una línea con el plan en marcha, para la tarjeta de la directiva. */
  function planLine(S) {
    if (!on(S)) return '';
    const P = S.eco && S.eco.plan;
    if (planOpen(S)) return `<button class="btn sm primary block mt" data-act="eco-planes">Elegir el plan del año</button>`;
    if (!P || P.s !== S.season || P.k === 'normal') return '';
    const cash = S.clubs[S.user].cash;
    return `<p class="note">${P.k === 'todo' ? `Vais a por todas: la directiva puso ${U.money(P.eur)}. Si no llegas, se los cobra en verano.` : `Prometiste acabar con ${U.money(P.goal)} en caja. Ahora hay ${U.money(cash)}${cash >= P.goal ? '' : `: faltan ${U.money(P.goal - cash)}`}.`}</p>`;
  }

  // ------------------------------------------------------------ Las semanas y los veranos
  const list = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0] || '');
  function weekly(S) {
    if (!on(S)) return;
    const E = st(S);
    if (E.obra && --E.obra.left <= 0) {
      const k = E.obra.k, l = (E.ob[k] || 0) + 1;
      E.ob[k] = l; E.obra = null;
      G().mail(S, `${OB[k].n}: obra terminada`, `${TL.Manager.tx(S, OB[k].niv[l - 1])} El alcalde cortó la cinta a la tercera.`, 'good');
      if (k === 'ojeo') gangas(S);
    }
    if (E.gang ? E.gang.key !== winKey(S) : lvl(S, 'ojeo')) gangas(S);
    planMail(S);
    if (S.week > 3) for (const m of S.inbox) if (m.data && m.data.ev === 'planAno' && !m.done) { m.done = true; m.res = 'El mercado cerró sin respuesta: todo sigue como estaba.'; }
  }
  function newSeason(S) {
    if (!on(S)) return;
    const E = st(S);
    E.w0 = Math.round(Math.max(W().wageBill(S, S.user), E.w0 * 0.85));
    E.plan = null; E.keep = []; E.prima = null; E.gang = null;
    const due = E.deu.filter(d => d.s <= S.season);
    if (due.length) {
      const t = U.sum(due, d => d.amt);
      E.deu = E.deu.filter(d => d.s > S.season);
      move(S, 'plazos', -t);
      CM().refreshBudget(S);
      G().mail(S, 'Llegan los plazos', `${due.map(d => `${d.n}: ${U.money(d.amt)}`).join('. ')}. En total, ${U.money(t)} que salen de la caja.${E.deu.length ? ` Para más adelante quedan ${U.money(owed(S))}.` : ''}`, 'club');
    }
    planMail(S);
    gangas(S);
  }
  function newClub(S) { S.eco = null; }   // las obras y las deudas se quedan en el club que dejas
  function remap(S) { const E = S.eco; if (!E) return; E.keep = []; E.gang = null; }

  /** En la ficha de quien está de baja: la cámara hiperbárica. */
  function playerBox(S, p) {
    if (!on(S) || !lvl(S, 'clin') || p.club !== S.user || !(p.inj > 0)) return '';
    const w = clinWait(S);
    return `<div class="of-act">${ic('med')}<span class="grow"><b>Cámara hiperbárica</b><small>${w ? `Libre dentro de ${pl(w, 'jornada', 'jornadas')}.` : p.inj <= 2 ? 'Queda sin baja: puede jugar ya.' : `De ${p.inj} semanas de baja a ${p.inj - 2}.`}</small></span><button class="btn sm ${w ? '' : 'primary'}" data-act="eco-cam" data-id="${p.id}" ${w ? 'disabled' : ''}>Usar</button></div>`;
  }

  // ------------------------------------------------------------ Botones
  if (TL.News && TL.News.EV) {
    const op = (k, n) => [k, n, S => choose(S, k).msg];
    TL.News.EV.planAno = { opts: [op('todo', 'A por todas'), op('normal', 'Como hasta ahora'), op('ahorro', 'Apretarse el cinturón')] };
  }
  const A = TL.UI && TL.UI.actions;
  if (A) {
    const end = (r, snd) => { UI().toast(r.msg, !r.ok); if (r.ok) { if (TL.SFX && snd && TL.SFX[snd]) TL.SFX[snd](); G().save(); UI().refresh(); } return r.ok; };
    A['eco-pl'] = el => { const n = UI().nego; if (!n) return; n.pl = +el.dataset.n; UI().openPlayer(n.pid); };
    A['eco-build'] = el => {
      const S = G().S, k = el.dataset.k, q = quote(S, k);
      if (!q) return;
      UI().confirmBox(OB[k].n, `Pagas ${U.money(q.cost)} ahora. Estará en ${q.weeks} semanas y luego costará ${U.money(q.up)} más cada semana. ${TL.Manager.tx(S, OB[k].niv[q.l - 1])}`, 'Empezar la obra', () => end(build(S, k), 'coin'));
    };
    A['eco-conc'] = () => end(concentrar(G().S), 'success');
    A['eco-cam'] = el => { const S = G().S; if (end(chamber(S, S.players[+el.dataset.id]), 'success')) UI().openPlayer(+el.dataset.id); };
    A['eco-prima'] = () => end(prima(G().S), 'coin');
    A['eco-planes'] = () => UI().sheet(UI().sheetHead('El plan del año') + planesHtml(G().S));
    A['eco-plan'] = el => { if (end(choose(G().S, el.dataset.k), 'coin')) UI().closeSheet(); };
  }

  TL.Eco = {
    st, ref, planes, planOpen, planMail, choose, seasonEnd, planLine, plazos, fia, deuda, owed, plazosHtml, canPlazos, OB, lvl, upkeep, quote, build, view,
    resCap, youthExtra, keepsShape, adapt, cohFloor, clinWait, chamber, concentrar, gangas, gangFee, gangHtml, prima, primaCard, start, finish, viene, vieneHtml, actsHtml,
    weekly, newSeason, newClub, remap, playerBox
  };
})();
