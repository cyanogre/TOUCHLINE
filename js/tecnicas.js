/* TOUCHLINE — supertécnicas del modo fantasía (fútbol de anime, con los pies en el suelo).
 *
 * El modo fantasía es fútbol shonen: poderes exagerados pero de fútbol, y con límite. Nada de magia ni de maná.
 * 1. Supertécnicas por puesto: el remate (los supertiros de js/special.js), la parada de quien está en la portería,
 *    la entrada del defensa y el pase del centrocampista. Las tiene quien es muy bueno en lo suyo o lleva un alma
 *    de su línea. Siempre la misma para cada jugador.
 * 2. Límite: pocas veces por partido (una; dos o tres con el alma despierta) y cada una cansa mucho. Sacarla sin
 *    piernas puede romper al jugador.
 * 3. Duelos: supertiro contra parada, delantero contra entrada. Gana quien tiene más alma, con algo de suerte.
 * 4. Desde la banda: en el partido le gritas a uno de los tuyos que la saque en la siguiente jugada que pueda.
 *    El banquillo rival hace lo mismo cuando le aprieta el marcador.
 * 5. Despertar: si vas perdiendo en el último tramo, el alma de tu jugador más curtido se enciende: un uso más y aire.
 * 6. Las almas suben de nivel con lo que hace quien las lleva (Latente, Despierta, Desatada) y el álbum enseña las
 *    que te faltan y quién las lleva en otros clubes.
 * El motor llama a shot() y after() en cada remate y a tick() cada minuto (js/engine.js).
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, UI } = TL;
  const F = TL.F;
  const EVS = () => TL.Events;
  const DB = () => (TL.Events ? TL.Events.DB() : { souls: {}, items: {} });
  const esc = s => U.esc(String(s == null ? '' : s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fan = S => !!(TL.Events && TL.Events.fantasy && TL.Events.fantasy(S));
  const ic = n => TL.ic(n);

  // ------------------------------------------------------------ Catálogo
  const PARADAS = [
    { id: 'pulpo', name: 'Parada del Pulpo', c: '#ff8a3d', c2: '#ffe3c2', desc: 'Parece que tiene ocho brazos: llega a todo lo que va a puerta.' },
    { id: 'muelle', name: 'Salto del Muelle', c: '#3ef0ff', c2: '#e6fdff', desc: 'Sale del suelo como un muelle y la saca de la escuadra.' },
    { id: 'cerrojo', name: 'Cerrojo', c: '#9aa4b2', c2: '#ffffff', desc: 'Cierra el ángulo antes de que el delantero levante la cabeza.' },
    { id: 'mirada', name: 'Mirada que Hipnotiza', c: '#b48cff', c2: '#f0e6ff', desc: 'Mira a los ojos al que tira y el balón acaba justo donde quería.' },
    { id: 'felino', name: 'Reflejo Felino', c: '#ffd23f', c2: '#3a2a10', desc: 'Para, se levanta como un gato y para el rechace. Y el siguiente.' }
  ];
  const ENTRADAS = [
    { id: 'guillotina', name: 'Barrida Guillotina', c: '#ff4d4d', c2: '#ffd6d6', desc: 'Una barrida de lejos, a ras de césped: se lleva el balón y nada más.' },
    { id: 'sombra', name: 'Marca en la Sombra', c: '#7c8796', c2: '#e5e7eb', desc: 'Aparece de la nada justo cuando el delantero va a rematar.' },
    { id: 'muro', name: 'Muro Humano', c: '#c08457', c2: '#fde7cf', desc: 'Se planta delante del tiro sin miedo a nada.' },
    { id: 'lapa', name: 'Lapa', c: '#22c55e', c2: '#dcfce7', desc: 'Pegada al delantero como una lapa: no le deja ni girarse.' }
  ];
  const PASES = [
    { id: 'aguja', name: 'Pase Aguja', c: '#b8f53d', c2: '#f4ffe0', desc: 'Pasa entre cinco piernas y deja solo al delantero.' },
    { id: 'teledirigido', name: 'Pase Teledirigido', c: '#4fb4ff', c2: '#e8f6ff', desc: 'Lo pone a cuarenta metros en la bota del compañero, con lazo.' },
    { id: 'reloj', name: 'Pausa del Reloj', c: '#ffd23f', c2: '#fff6cc', desc: 'Pisa el balón, el tiempo se para y elige el hueco que nadie ve.' },
    { id: 'pared', name: 'Pared Relámpago', c: '#e879f9', c2: '#fae8ff', desc: 'Una pared tan rápida que la defensa se queda mirando.' }
  ];
  const KIND = {
    tiro: { n: 'Supertiro', ic: 'bolt', cost: 10 },
    parada: { n: 'Superparada', ic: 'glove', cost: 8 },
    entrada: { n: 'Superentrada', ic: 'boot', cost: 8 },
    pase: { n: 'Superpase', ic: 'assist', cost: 7 }
  };
  const ALLT = {}; [PARADAS, ENTRADAS, PASES].forEach(a => a.forEach(t => { ALLT[t.id] = t; }));
  const FUNDIDO = 35;          // por debajo de esta energía, forzarla puede romperle
  const ORDER_MIN = 8;         // la orden desde la banda dura estos minutos

  // ------------------------------------------------------------ Niveles del alma
  const LV = [{ n: 'Latente', at: 0, k: 1.15 }, { n: 'Despierta', at: 10, k: 1.35 }, { n: 'Desatada', at: 28, k: 1.6 }];
  const lvOf = x => (x && x.eco >= LV[2].at ? 3 : x && x.eco >= LV[1].at ? 2 : 1);
  /** Nivel del alma que lleva un jugador: 0 si no lleva; las de otros clubes cuentan como Latente. */
  function soulLv(S, pid) {
    const so = EVS() && EVS().soulOf ? EVS().soulOf(S, pid) : null;
    if (!so || !so.def) return 0;
    return so.u != null ? lvOf(so) : 1;
  }
  /** El alma también empuja más su efecto de siempre cuanto más nivel tiene (events.js lo usa). */
  function soulMult(S, so) {
    if (!fan(S) || !so || so.u == null) return 1;
    return [1, 1.15, 1.35][lvOf(so) - 1];
  }
  /** Multiplica la parte que empuja de un efecto (1,2 → 1,3 con m = 1,5). */
  function amp(eff, m) {
    const out = {};
    for (const k in eff) {
      const v = eff[k];
      if (typeof v === 'boolean') out[k] = v;
      else if (['mid', 'att', 'def'].includes(k)) out[k] = v * m;
      else out[k] = Math.max(0.05, 1 + (v - 1) * m);
    }
    return out;
  }
  /** Cada semana el alma gana eco con lo que hace quien la lleva: partidos, goles y asistencias. */
  function ecoWeek(S) {
    const E = S.ev;
    if (!E || !E.souls) return;
    for (const x of E.souls) {
      if (x.pid == null) { x.b = null; continue; }
      const st = S.stats[x.pid] || [], cur = [st[0] || 0, st[1] || 0, st[2] || 0];
      if (!x.b || x.bp !== x.pid || cur[0] < x.b[0]) { x.b = cur; x.bp = x.pid; continue; }
      const d = cur.map((v, i) => v - x.b[i]), p = S.players[x.pid];
      const gain = d[0] * (p && p.pos === 'GK' ? 2 : 1) + d[1] * 3 + d[2] * 2;
      x.b = cur;
      if (!gain) continue;
      const lv0 = lvOf(x);
      x.eco = (x.eco || 0) + gain;
      const lv = lvOf(x), def = DB().souls[x.k];
      if (lv > lv0 && def && TL.Game) {
        TL.Game.mail(S, `${def.name}: ${LV[lv - 1].n.toLowerCase()}`, `Con lo que está haciendo ${p ? p.short : 'quien la lleva'}, el alma ha subido de nivel. ${lv === 3 ? 'Está desatada: su supertécnica pega más que nunca y la puede sacar tres veces por partido.' : 'Su supertécnica pega más y la puede sacar dos veces por partido.'}`, 'good');
      }
    }
  }
  function lvBadge(x) {
    if (!x) return '';
    const lv = lvOf(x), nx = LV[lv], pct = nx ? clamp(((x.eco || 0) - LV[lv - 1].at) / (nx.at - LV[lv - 1].at) * 100, 0, 100) : 100;
    return `<span class="mg-lv l${lv}"><b>${'I'.repeat(lv)}</b>${esc(LV[lv - 1].n)}<i style="--w:${pct.toFixed(0)}%"></i></span>`;
  }

  // ------------------------------------------------------------ Quién tiene qué
  const hashId = id => (id * 2654435761) >>> 0;
  /** Supertécnica de un jugador (o null): { kind, id, name, desc, c, c2, ... }. Siempre la misma. */
  function of(S, p) {
    if (!p || !fan(S)) return null;
    const so = EVS().soulOf ? EVS().soulOf(S, p.id) : null, sl = so && so.def ? so.def.line || [] : [];
    const st = p.st || [], line = F && F.LINE ? F.LINE[p.pos] : p.pos === 'ST' ? 3 : 2, h = hashId(p.id);
    if (p.pos === 'GK') return (p.ovr >= 78 || sl.includes(0)) ? Object.assign({ kind: 'parada' }, PARADAS[h % PARADAS.length]) : null;
    if (line === 1 && ((st[4] || 0) >= 78 || sl.includes(1))) return Object.assign({ kind: 'entrada' }, ENTRADAS[h % ENTRADAS.length]);
    if (line === 2 && (st[2] || 0) >= (st[1] || 0) && ((st[2] || 0) >= 80 || sl.includes(2))) return Object.assign({ kind: 'pase' }, PASES[h % PASES.length]);
    const sp = TL.Special && TL.Special.of(S, p);
    return sp ? Object.assign({ kind: 'tiro' }, sp) : null;
  }
  /** Veces por partido: una; dos con alma; tres con el alma desatada. */
  const usesFor = lv => (lv >= 3 ? 3 : lv >= 1 ? 2 : 1);

  // ------------------------------------------------------------ En el partido
  function st(m) {
    return m.tec || (m.tec = { used: {}, ord: [], awake: [null, null], ai: 0, of: {}, hurt: [], extra: {} });
  }
  function techOf(m, pid) {
    const g = st(m);
    if (!(pid in g.of)) g.of[pid] = of(m.S, m.P(pid));
    return g.of[pid];
  }
  const maxUses = (m, pid) => usesFor(soulLv(m.S, pid)) + (st(m).extra[pid] || 0);
  const left = (m, pid) => maxUses(m, pid) - (st(m).used[pid] || 0);
  const onPitch = (m, team, pid) => m.teams[team].onPitch.find(o => o.pid === pid && !o.hurt);
  /** Fuerza de la técnica: el nivel del alma y si ha despertado en este partido. */
  function power(m, pid) {
    const lv = soulLv(m.S, pid), g = st(m);
    return (lv ? LV[lv - 1].k : 1) + (g.awake.includes(pid) ? 0.3 : 0);
  }
  function ready(m, team, pid, kind) {
    const t = techOf(m, pid);
    return t && (!kind || t.kind === kind) && onPitch(m, team, pid) && left(m, pid) > 0 ? t : null;
  }
  const ordered = (m, team, pid) => st(m).ord.find(o => o.team === team && o.pid === pid && o.until >= m.min);
  const energy = (m, pid) => { const r = m.pl[pid]; return r && r.en != null ? r.en : (m.energy ? m.energy(pid) : 80); };

  function spend(m, team, pid, t, ord) {
    const g = st(m), r = m.pl[pid], en0 = energy(m, pid);
    g.used[pid] = (g.used[pid] || 0) + 1;
    if (r) r.en = Math.max(15, en0 - KIND[t.kind].cost);
    m._str = null;
    // Si la ha preparado porque se lo has gritado, sale con más rabia
    const u = { team, pid, t, L: power(m, pid) + (ord ? 0.2 : 0), ord, tired: en0 < FUNDIDO };
    if (u.tired && Math.random() < 0.18) g.hurt.push(u);
    return u;
  }
  function tryUse(m, team, pid, kind, chance) {
    const t = ready(m, team, pid, kind);
    if (!t) return null;
    const o = ordered(m, team, pid);
    if (!o && Math.random() >= chance) return null;
    if (o) st(m).ord = st(m).ord.filter(x => x !== o);
    return spend(m, team, pid, t, !!o);
  }
  function tryTeam(m, team, kind, chance, skip) {
    const ps = m.teams[team].onPitch.map(o => o.pid).filter(pid => pid !== skip && ready(m, team, pid, kind));
    if (!ps.length) return null;
    const o = ps.find(pid => ordered(m, team, pid));
    if (o != null) return tryUse(m, team, o, kind, 1);
    for (const pid of ps) { const u = tryUse(m, team, pid, kind, chance); if (u) return u; }
    return null;
  }

  /**
   * Antes de resolver un remate: quién saca su supertécnica. Devuelve { k (multiplica la probabilidad de gol),
   * sp (supertiro), block (la entrada gana y no hay remate), list (todas las que han salido) }.
   * o: { noSp (de cabeza o falta directa), noBlock (falta directa) }
   */
  function shot(m, i, shooter, gk, o) {
    const out = { k: 1, sp: null, block: null, list: [] };
    if (!fan(m.S) || !shooter) return out;
    o = o || {};
    // 1. La entrada del defensa: si gana, no hay remate
    if (!o.noBlock) {
      const d = tryTeam(m, 1 - i, 'entrada', 0.05);
      if (d) {
        const dri = (shooter.st && shooter.st[3]) || 70;
        d.win = Math.random() < clamp(0.3 + 0.2 * d.L - (dri - 70) / 200, 0.25, 0.75);
        out.list.push(d);
        if (d.win) { out.block = d; return out; }
      }
    }
    // 2. El pase del centrocampista: deja al que remata mucho mejor
    const pa = tryTeam(m, i, 'pase', 0.06, shooter.id);
    if (pa) { out.k *= 1 + 0.45 * pa.L; out.pass = pa; out.list.push(pa); }
    // 3. El supertiro
    if (!o.noSp) {
      const ch = clamp(0.05 + (((shooter.st && shooter.st[1]) || 70) - 74) * 0.006, 0.04, 0.12);
      const ts = tryUse(m, i, shooter.id, 'tiro', ch);
      if (ts) { out.k *= 1 + 0.8 * ts.L; out.sp = TL.Special ? TL.Special.get(ts.t.id) : null; out.shot = ts; out.list.push(ts); }
    }
    // 4. La parada: casi siempre responde a un supertiro o a un superpase (duelo)
    if (gk) {
      const gt = tryUse(m, 1 - i, gk.id, 'parada', out.shot || out.pass ? 0.5 : 0.05);
      if (gt) { out.k /= 1 + 0.9 * gt.L; out.save = gt; out.list.push(gt); }
    }
    return out;
  }

  const name = (m, pid) => { const p = m.P(pid); return p ? p.short : ''; };
  const tagOf = u => ({ k: u.t.kind, id: u.t.id, n: u.t.name, pid: u.pid, team: u.team, c: u.t.c, c2: u.t.c2, win: u.win });
  /** Narración de un remate con supertécnicas (e.tech): lo que han sacado y quién gana. */
  function text(m, e, base) {
    const T = e.tech || [];
    const by = k => T.find(x => x.k === k);
    const en = by('entrada'), pa = by('pase'), ti = by('tiro'), pr = by('parada');
    const sh = name(m, e.pid), gk = pr ? name(m, pr.pid) : '';
    if (en && en.win) return `¡${en.n}! ${name(m, en.pid)} se lleva el balón limpio antes de que ${sh} remate.`;
    let pre = '';
    if (en) pre += `${name(m, en.pid)} intenta su ${en.n}, pero ${sh} se le escapa. `;
    if (pa) pre += `¡${pa.n} de ${name(m, pa.pid)}! `;
    const goal = e.type === 'goal', save = e.type === 'save';
    if (ti && pr) return pre + `¡Choque de supertécnicas: ${ti.n} contra ${pr.n}! ` + (goal ? `Gana ${sh}: ¡gol!` : save ? `Gana ${gk}: ¡la para!` : 'Nadie gana: el balón se va fuera.');
    if (ti) pre += `¡${ti.n} de ${sh}! `;
    if (pr) {
      pre += `¡${pr.n} de ${gk}! `;
      if (goal) return pre + `No le sirve: ${base || 'gol.'}`;
      if (!save) return pre + `${sh} no encuentra hueco y la manda fuera.`;
    }
    const tail = base || (goal ? '¡Gol!' : save ? (pr ? 'Llega a todo.' : `La para ${name(m, e.pid2)}.`) : e.type === 'disallowed' ? 'Pero no vale.' : 'Se marcha fuera.');
    return pre + tail;
  }
  /** Después del remate: apunta en el suceso lo que ha salido y rompe a quien la forzó sin piernas. */
  function after(m, out, evs) {
    if (!out) return;
    if (out.list.length) {
      const e = (evs || []).find(x => x && ['goal', 'save', 'miss', 'disallowed'].includes(x.type));
      if (e && !e.og) {
        e.tech = out.list.map(tagOf);
        if (e.re) e.re.tk = out.k;
        if (m.detail) e.text = text(m, e, e.text);
        if (out.list.some(u => u.team === meOf(m)) && m.S.ev) m.S.ev.tqSeen = 1;
      }
    }
    hurtNow(m);
  }
  function hurtNow(m) {
    const g = m.tec;
    if (!g || !g.hurt.length) return;
    const list = g.hurt.splice(0);
    for (const u of list) {
      if (!onPitch(m, u.team, u.pid) || !m._hurt) continue;
      m._hurt(u.team, u.pid, m.detail ? `${name(m, u.pid)} fuerza su ${u.t.name} sin piernas y se rompe. Se va al suelo agarrándose el muslo.` : '');
    }
  }
  /** El remate bloqueado por una superentrada (el motor lo cuenta como tiro bloqueado). */
  function blockText(m, out, shooterId) {
    const e = { tech: out.list.map(tagOf), pid: shooterId, type: 'miss' };
    return m.detail ? text(m, e, '') : '';
  }
  const meOf = m => m.teams.findIndex(t => t.isUser);

  /** Cada minuto: despertar del alma, órdenes del banquillo rival y lesiones pendientes. */
  function tick(m) {
    if (!fan(m.S) || m.extra) return;   // una vez por minuto (no en cada minuto de descuento)
    const g = st(m);
    g.ord = g.ord.filter(o => o.until >= m.min);
    for (const i of [0, 1]) {
      if (g.awake[i] != null || m.min < 62 || m.score[i] >= m.score[1 - i] || Math.random() > 0.12) continue;
      // El alma más curtida del equipo que pierde se enciende (una vez por partido)
      let best = null, bl = 0;
      for (const o of m.teams[i].onPitch) { if (o.hurt) continue; const l = soulLv(m.S, o.pid); if (l > bl) { bl = l; best = o.pid; } }
      if (best == null) { g.awake[i] = -1; continue; }
      g.awake[i] = best;
      g.extra[best] = (g.extra[best] || 0) + 1;
      const r = m.pl[best]; if (r && r.en != null) r.en = Math.min(100, r.en + 15);
      m._str = null;
      if (m.detail) {
        const so = EVS().soulOf(m.S, best), t = techOf(m, best);
        m._ev('tech', i, best, null, `¡Se le enciende el alma a ${name(m, best)}! ${so && so.def ? so.def.name + ' despierta: ' : ''}${t ? `puede sacar otra vez su ${t.name} y recupera aire.` : 'recupera aire y vuelve a correr como al principio.'}`, { awake: true });
      }
    }
    // El banquillo rival también grita (solo en los partidos que ves)
    const me = meOf(m);
    if (m.detail && me >= 0 && g.ai < 2) aiOrder(m, 1 - me);
    hurtNow(m);
    paint(m);
  }
  function aiOrder(m, i) {
    const g = st(m), d = m.score[i] - m.score[1 - i];
    let kinds = null;
    if (d < 0 && m.min >= 55) kinds = ['tiro', 'pase'];
    else if (d === 0 && m.min >= 75) kinds = ['tiro', 'pase', 'parada'];
    else if (d > 0 && m.min >= 70) kinds = ['parada', 'entrada'];
    if (!kinds || Math.random() > 0.06) return;
    const cand = m.teams[i].onPitch.map(o => o.pid).filter(pid => { const t = ready(m, i, pid); return t && kinds.includes(t.kind) && !ordered(m, i, pid) && energy(m, pid) >= FUNDIDO; });
    if (!cand.length) return;
    const pid = cand[Math.floor(Math.random() * cand.length)], t = techOf(m, pid);
    g.ord.push({ team: i, pid, until: m.min + ORDER_MIN });
    g.ai++;
    const club = m.S.clubs[m.teams[i].club];
    m._ev('tech', i, pid, null, `El banquillo de ${club.short || club.name} grita algo: ${name(m, pid)} prepara su ${t.name}.`, { order: true });
  }

  /** Quién remata (simulación): si a un rematador le han gritado que la saque, sus compañeros le buscan. */
  function shooterW(m, i, pid) {
    if (!m.tec || !m.tec.ord.length) return 1;
    const o = ordered(m, i, pid), t = o && techOf(m, pid);
    return t && t.kind === 'tiro' && left(m, pid) > 0 ? 4 : 1;
  }
  /** Orden desde la banda: el jugador saca su supertécnica en la siguiente jugada que pueda. */
  function order(m, pid) {
    const me = meOf(m);
    if (me < 0) return { err: 'No es tu partido.' };
    const t = ready(m, me, pid);
    if (!t) return { err: left(m, pid) <= 0 ? 'Ya no le quedan.' : 'No está en el campo.' };
    if (ordered(m, me, pid)) return { err: 'Ya lo tiene en la cabeza.' };
    st(m).ord.push({ team: me, pid, until: m.min + ORDER_MIN });
    const tired = energy(m, pid) < FUNDIDO;
    const e = m._ev('tech', me, pid, null, `Gritas desde la banda: «¡${name(m, pid)}, sácala!». Prepara su ${t.name}.${tired ? ' Va sin piernas.' : ''}`, { order: true });
    return { e };
  }

  // ------------------------------------------------------------ Interfaz del partido
  const legsWord = en => (en >= 60 ? 'Piernas enteras' : en >= FUNDIDO ? 'Piernas justas' : 'Sin piernas: puede romperse');
  function mine(m) {
    const me = meOf(m);
    if (me < 0) return [];
    return m.teams[me].onPitch.filter(o => !o.hurt && techOf(m, o.pid)).map(o => ({ pid: o.pid, t: techOf(m, o.pid), left: left(m, o.pid), max: maxUses(m, o.pid), en: energy(m, o.pid), ord: !!ordered(m, me, o.pid) }));
  }
  function footHtml(m) {
    if (!m || !fan(m.S) || meOf(m) < 0) return '';
    const L = mine(m), n = L.filter(x => x.left > 0).length, o = L.find(x => x.ord);
    const hint = !m.S.ev.tqHint && n > 0;
    return `<div class="tq-row"><span class="tq-st">${o ? `${ic(KIND[o.t.kind].ic)}<span><b>${esc(name(m, o.pid))}</b> prepara su ${esc(o.t.name)}</span>` : n ? `<span>${n === 1 ? 'Uno de los tuyos tiene' : `${n} de los tuyos tienen`} supertécnica</span>` : '<span>Sin supertécnicas en el campo</span>'}</span>
      <button class="btn sm tq-btn ${hint ? 'hint' : ''}" data-act="mv-tec">${ic('megaphone')}Supertécnicas</button></div>`;
  }
  function paint(m) {
    if (typeof document === 'undefined') return;
    const row = document.querySelector('#match .tq-row');
    if (!row) return;
    const h = footHtml(m);
    if (!h) return;
    const tmp = document.createElement('div'); tmp.innerHTML = h;
    const st0 = tmp.querySelector('.tq-st'), cur = row.querySelector('.tq-st');
    if (st0 && cur && cur.innerHTML !== st0.innerHTML) cur.innerHTML = st0.innerHTML;
  }
  function dots(n, max) { let s = ''; for (let k = 0; k < max; k++) s += `<i class="${k < n ? 'on' : ''}"></i>`; return `<span class="tq-dots" aria-label="Le quedan ${n} de ${max}">${s}</span>`; }
  function sheet(wasPaused) {
    const MV = TL.MatchView.MV, m = MV.m, S = m.S, me = meOf(m);
    const L = mine(m);
    const rows = L.map(x => {
      const k = KIND[x.t.kind], why = x.left <= 0 ? 'Ya la ha sacado todas las veces que podía.' : x.ord ? 'Preparado: la saca en la siguiente jugada.' : '';
      return `<div class="tq-it" style="--c:${x.t.c}"><span class="tq-ic">${ic(k.ic)}</span><span class="grow"><b>${esc(name(m, x.pid))} · ${esc(x.t.name)}</b><small>${esc(k.n)}. ${esc(x.t.desc)}</small>
        <span class="tq-meta">${dots(x.left, x.max)}<em class="${x.en < FUNDIDO ? 'bad' : ''}">${legsWord(x.en)}</em></span></span>
        ${why ? `<span class="tq-why">${esc(why)}</span>` : `<button class="btn sm primary" data-act="mv-tec-go" data-pid="${x.pid}">¡Sácala!</button>`}</div>`;
    }).join('');
    const opp = m.teams[1 - me].onPitch.filter(o => !o.hurt && techOf(m, o.pid)).map(o => { const t = techOf(m, o.pid); return `<span class="tq-op" style="--c:${t.c}">${ic(KIND[t.kind].ic)}${esc(name(m, o.pid))} · ${esc(t.name)}${left(m, o.pid) <= 0 ? ' (gastada)' : ''}</span>`; }).join('');
    UI.sheet(UI.sheetHead('Supertécnicas') + `<p class="note">Grita a uno de los tuyos y la saca en la siguiente jugada que pueda. Cada una cansa mucho y solo sale unas pocas veces por partido (más con el alma despierta). Sin piernas, puede romperse.</p>
      ${rows ? `<div class="tq-list">${rows}</div>` : '<p class="note">Ninguno de los tuyos en el campo tiene supertécnica. La tienen los muy buenos en lo suyo y quienes llevan un alma de su línea.</p>'}
      ${opp ? `<div class="group-title">Las del rival</div><div class="tq-ops">${opp}</div>` : ''}`,
    { onClose: () => { if (!wasPaused) TL.MatchView.resume(); else TL.MatchView.renderFoot(); } });
  }

  // ------------------------------------------------------------ Álbum de almas
  function album(S) {
    const E = S.ev;
    E.grim = E.grim || {};
    for (const x of E.souls || []) if (!E.grim[x.k]) E.grim[x.k] = [S.season, S.week];
    return E.grim;
  }
  const ALL = () => Object.keys(DB().souls).filter(k => !DB().souls[k].hidden);
  const found = S => Object.keys(album(S)).filter(k => DB().souls[k]).length;
  /** Quién lleva cada alma en otros clubes (para saber a quién fichar). */
  function holders(S) {
    const out = {}, rs = (S.ev && S.ev.rivalSouls) || {};
    for (const pid in rs) { const p = S.players[pid]; if (p && p.club >= 0 && p.club !== S.user) (out[rs[pid]] || (out[rs[pid]] = [])).push(p); }
    for (const k in out) out[k].sort((a, b) => b.ovr - a.ovr);
    return out;
  }
  function albumCard(S) {
    if (!fan(S)) return '';
    const G = album(S), all = ALL().concat(Object.keys(DB().souls).filter(k => DB().souls[k].hidden && G[k]));
    const n = found(S), H = holders(S);
    const LINES = ['Porteros', 'Defensas', 'Medios', 'Delanteros'];
    // Primero las que tienes, luego las que lleva alguien (se pueden fichar) y al final las que nadie lleva
    const rank = k => (G[k] ? 0 : H[k] && H[k][0] ? 1 : 2);
    const order = all.slice().sort((x, y) => rank(x) - rank(y));
    const cell = k => {
      const d = DB().souls[k], have = !!G[k], h = H[k] && H[k][0];
      if (have) return `<div class="gr-c on" style="--c1:${d.c || '#ffd23f'}" title="${esc(d.name)}">${UI.soulArt ? UI.soulArt(k, d.icon) : ''}<b>${esc(d.name.replace(/^El alma (del|de la|de) /, ''))}</b></div>`;
      return `<div class="gr-c" title="Sin descubrir"><span class="gr-q">?</span><b>${esc((d.line || []).map(l => LINES[l]).join(' · ') || 'Cualquier puesto')}</b>${h ? `<small>La lleva ${esc(h.short)} (${esc(S.clubs[h.club].short || S.clubs[h.club].name)})</small>` : ''}</div>`;
    };
    const FIRST = 9, head = order.slice(0, FIRST).map(cell).join(''), rest = order.slice(FIRST);
    const more = rest.length ? `<details class="gr-more"><summary>Ver ${rest.length} más</summary><div class="gr-grid">${rest.map(cell).join('')}</div></details>` : '';
    return `<section class="card gr-card"><div class="card-head"><h2>${ic('book')}Álbum de almas</h2><span class="gr-n">${n} de ${ALL().length}</span></div>
      <div class="gr-prog"><i style="--w:${(n / ALL().length * 100).toFixed(1)}%"></i></div>
      <p class="note">Cada alma da a quien la lleva una supertécnica de su línea, y sube de nivel con lo que hace: Latente, Despierta y Desatada. Las que no tienes salen en sombra; si la lleva alguien de otro club, fichándole te la quedas.</p>
      <div class="gr-grid">${head}</div>${more}</section>`;
  }

  // ------------------------------------------------------------ Semana
  function weekly(S) {
    if (!fan(S)) return;
    try { ecoWeek(S); album(S); } catch (e) { console.warn('tecnicas', e); }
    if (S.lk) S.lk._fx = null;   // el nivel de las almas cambia sus efectos
  }

  // ------------------------------------------------------------ Acciones
  const A = UI.actions;
  A['mv-tec'] = () => {
    const MV = TL.MatchView && TL.MatchView.MV;
    if (!MV || !MV.m) return;
    const was = MV.paused;
    if (!was) TL.MatchView.pause('manual', null);
    sheet(was);
  };
  A['mv-tec-go'] = b => {
    const MV = TL.MatchView.MV, m = MV.m;
    const r = order(m, +b.dataset.pid);
    if (r.err) { UI.toast(r.err, true); return; }
    m.S.ev.tqHint = 1;
    if (r.e) TL.MatchView.addEvent(r.e);
    if (TL.SFX) { try { (TL.SFX.whistle || TL.SFX.select || (() => {}))(); } catch (e) { /* sin sonido */ } }
    UI.closeSheet();
  };

  /** Texto para la ficha del jugador. */
  function cardHtml(S, p) {
    const t = of(S, p);
    if (!t) return '';
    const k = KIND[t.kind], lv = soulLv(S, p.id), n = usesFor(lv);
    return `<div class="gear-it soul on" style="--c1:${t.c}"><span class="gi-ic">${ic(k.ic)}</span><span class="grow"><b>${esc(k.n)}: ${esc(t.name)}</b><small>${esc(t.desc)}</small><small>En un partido, ${n === 1 ? 'una vez' : n === 2 ? 'dos veces' : 'tres veces'}${lv < 3 ? ' (más con el alma despierta)' : ''}. Cansa mucho.</small></span></div>`;
  }

  TL.Tecnicas = { KIND, PARADAS, ENTRADAS, PASES, get: id => ALLT[id] || (TL.Special && TL.Special.get(id)) || null, LV, lvOf, lvBadge, soulMult, amp, of, usesFor, shot, shooterW, after, blockText, tick, order, footHtml, albumCard, album, found, holders, weekly, cardHtml, text };
})();
