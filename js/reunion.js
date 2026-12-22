/* TOUCHLINE — la reunión técnica de la semana
 *
 * Tu cuerpo técnico no es un botón: cada semana te trae propuestas con nombre, razones y su forma de decirlo.
 *  - Preparador físico: la intensidad del entrenamiento según el cansancio del once, las bajas y el calendario.
 *  - Entrenador técnico: lo que se trabaja (táctica si el once no se conoce, físico si llegan fundidos, juego si no).
 *  - Entrenador de juveniles: padrino o madrina para los jóvenes que no lo tienen (el veterano que mejor le va),
 *    y un plan a medida para quien más recorrido tiene.
 *  - Fisioterapeuta: quién del once llega tan justo que conviene sentarle (y con quién cubrirle).
 *  - Segundo entrenador: quién está de bajón y necesita una charla.
 * Cuanto mejor es (estrellas), más afina: con una o dos solo ve lo gordo y se equivoca más a menudo. Su carácter se
 * nota en cómo lo dice (el obseso siempre pide un poco más; la vieja escuela, físico). Sin nadie en el puesto, nadie
 * te avisa de eso. Aceptas («Hazlo»), lo dejas («Ahora no»: si sigue haciendo falta, vuelve la semana que viene) o lo
 * delegas: entrenamientos y padrinos se pueden dejar en sus manos (js/deleg.js) y te cuentan por qué en el buzón.
 * Estado: S.reu = { no: { clave: semana en que dijiste que no } }.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const esc = s => U.esc(String(s == null ? '' : s));
  const W = () => TL.World;
  const absW = S => S.season * 60 + S.week;
  const st = S => S.reu || (S.reu = { no: {} });
  const of = (S, r) => (TL.Staff ? TL.Staff.of(S, r) : null);
  const gx = (S, m, f) => (S.gender === 'F' ? f : m);
  const FEM = /^(Elena|Carmen|Lucía|Marta|Sara|Ana|Inés|Julia|Nuria|Paula)\b/;
  const sf = (S, s) => FEM.test(s.name || '') || (S.gender === 'F' && s.from != null);   // las exjugadoras que entran al cuerpo técnico
  const first = s => String(s.name || '').split(' ')[0];
  const ROLE = {
    physio: ['Fisioterapeuta', 'Fisioterapeuta', 'stetho'], fitness: ['Preparador físico', 'Preparadora física', 'dumbbell'],
    coach: ['Entrenador técnico', 'Entrenadora técnica', 'chart'], assistant: ['Segundo entrenador', 'Segunda entrenadora', 'clipboard'],
    gk: ['Entrenador de porteros', 'Entrenadora de porteros', 'glove'], youth: ['Entrenador de juveniles', 'Entrenadora de juveniles', 'sprout'],
    scout: ['Ojeador jefe', 'Ojeadora jefa', 'binoculars']
  };
  const roleName = (S, s, role) => ROLE[role][s && sf(S, s) ? 1 : 0];
  // Lo que se pierde sin nadie en el puesto (sale en la reunión, con un acceso a contratar)
  const MISS = {
    fitness: 'nadie te dice cómo entrenar según el cansancio y el calendario.',
    coach: 'nadie te dice qué trabajar para que el equipo se entienda o mejore.',
    youth: 'nadie busca padrino a los jóvenes ni te propone en quién invertir.',
    physio: 'nadie te avisa de quién llega tan justo que se puede romper.',
    assistant: 'nadie te avisa de quién está de bajón.'
  };
  const hash = t => { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
  const pickBy = (s, L) => L[hash(s.name + L[0]) % L.length];
  const names = (L, n) => { n = n || 3; const a = L.slice(0, n).map(p => p.short); return L.length > n ? a.join(', ') + ` y ${L.length - n} más` : a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a.join(''); };
  const zone = p => (p.pos === 'GK' ? 'gk' : /^(CB|LB|RB)$/.test(p.pos) ? 'def' : /^(ST|LW|RW)$/.test(p.pos) ? 'fwd' : 'mid');
  const ZONE = { gk: 'la portería', def: 'la defensa', mid: 'el centro del campo', fwd: 'el ataque' };
  const xiOf = S => ((S.tactics && S.tactics.slots) || []).map(id => S.players[id]).filter(p => p && p.club === S.user);
  const avail = p => p.inj <= 0 && p.sus <= 0 && !p.away;
  /** Cómo lo dice según su carácter: una coletilla delante (sin bajar la mayúscula si empieza por un nombre). */
  function voice(S, s, txt) {
    const pre = { conflictivo: 'Y no me lo discutas: ', mediatico: 'Te lo digo como se lo diría a la tele: ', leal: 'Con todo respeto, míster: ', vieja: 'Como toda la vida: ', innovador: 'Lo dicen los datos: ', obseso: 'Llevo toda la noche con esto: ', pupilo: 'Si me permites, míster: ' }[s.tr] || '';
    if (!pre) return txt;
    const name = W().squad(S, S.user).some(p => txt.startsWith(p.short));
    return pre + (name ? txt : txt.charAt(0).toLowerCase() + txt.slice(1));
  }
  // Lo que ya decidiste esta semana (aceptando o tocándolo tú): no te lo vuelven a proponer hasta la siguiente
  const decided = (S, k) => { (st(S).did = st(S).did || {})[k] = absW(S); };
  const didNow = (S, k) => !!(S.reu && S.reu.did && S.reu.did[k] === absW(S));

  // ------------------------------------------------------------ Las propuestas
  /** Preparador físico: la intensidad de esta semana. */
  function pIntensity(S) {
    const s = of(S, 'fitness'); if (!s || !TL.Train || didNow(S, 'i')) return null;
    const T = TL.Train.st(S), xi = xiOf(S), sq = W().squad(S, S.user);
    // Con poca calidad solo ve lo gordo: los que están fundidos de verdad
    const lim = s.q >= 3 ? 75 : 62, tired = xi.filter(p => avail(p) && p.fit < lim).sort((a, b) => a.fit - b.fit), hurt = sq.filter(p => p.inj > 0);
    const cp = TL.Cups && TL.Cups.pendingUser ? TL.Cups.pendingUser(S) : null, two = !!(cp && !cp.cup.promo);
    let rec = 1;
    const why = [];
    if (two) { rec = 0; why.push('Semana de dos partidos: entre uno y otro no se recupera nada.'); }
    if (tired.length >= 3) { rec = 0; why.push(`${tired.length} del once llegan ${gx(S, 'cansados', 'cansadas')}: ${names(tired)}.`); }
    if (hurt.length >= 3) { rec = 0; why.push(`${hurt.length} de baja: no podemos perder a nadie más entrenando.`); }
    if (rec === 1) {
      // Fuerte solo con el equipo entero y descansado, y con un motivo: la pretemporada, un once que no se entiende
      // o mucha gente joven por hacer. El obseso aprieta en cuanto puede.
      const young = sq.filter(p => p.age <= 23 && p.pot - p.ovr >= 5), calm = !tired.length && hurt.length <= 1;
      const r2 = S.week <= 4 ? 'Empieza la temporada: es ahora cuando se cogen las piernas para todo el año.'
        : T.coh < 50 ? 'El equipo aún no se entiende: entrenando fuerte se conjunta antes.'
          : young.length >= 6 && !hurt.length ? `${young.length} jóvenes con margen: es cuando más se nota.`
            : s.tr === 'obseso' ? '(Le pierde entrenar: en cuanto puede, pide más.)' : '';
      if (calm && r2) { rec = 2; why.push(r2, `${gx(S, 'Nadie cansado', 'Nadie cansada')} y casi sin bajas: hay margen para apretar.`); }
      else if (T.i === 2 && (tired.length || hurt.length >= 2)) why.push(hurt.length >= 2 ? `Ya hay ${hurt.length} de baja: entrenando fuerte, las lesiones se multiplican.` : `${names(tired)} ${tired.length > 1 ? 'empiezan' : 'empieza'} a llegar justo${tired.length > 1 ? 's' : ''}: hay que aflojar antes de que se rompa alguien.`);
      else if (T.i === 0) why.push('Ya están recuperados: seguir en suave es perder semanas de trabajo.');
    }
    if (rec === T.i || !why.length) return null;
    const N = TL.Train.INT[rec].n;
    const say = rec === 0 ? pickBy(s, [`Esta semana, suave. ${gx(S, 'Los', 'Las')} quiero ${gx(S, 'frescos, no muertos', 'frescas, no muertas')}.`, 'Bajamos el ritmo: un susto más y no llegamos.', `Suave. Que lleguen ${gx(S, 'enteros', 'enteras')} al partido.`])
      : rec === 2 ? pickBy(s, ['Ahora que podemos, toca apretar.', 'Fuerte esta semana: lo notaremos en primavera.', 'Hay piernas: vamos a por todas en los entrenamientos.'])
        : T.i === 2 ? pickBy(s, ['Aflojamos: ya hemos apretado bastante.', 'Semana normal. Si seguimos así, nos quedamos sin gente.'])
          : pickBy(s, ['Volvemos a lo normal: ya están bien.', 'Ni tanto ni tan poco: semana normal.']);
    return { k: 'int:' + rec, kind: 'ent', role: 'fitness', s, title: `Entrenar ${N.toLowerCase()} esta semana`, say: voice(S, s, say), why, go: `Entrenar ${N.toLowerCase()}`,
      do: S2 => { TL.Train.set(S2, 'i', rec); decided(S2, 'i'); return `Esta semana se entrena ${N.toLowerCase()}.`; } };
  }
  /** Entrenador técnico: lo que se trabaja. */
  function pFocus(S) {
    const s = of(S, 'coach'); if (!s || !TL.Train || didNow(S, 'f')) return null;
    const T = TL.Train.st(S), nw = TL.Train.newcomers(S), xi = xiOf(S), tired = xi.filter(p => avail(p) && p.fit < 75);
    let rec = 'juego';
    const why = [];
    if (T.coh < 50 || nw.length >= 3) { rec = 'tactica'; why.push(nw.length >= 2 ? `${nw.length} ${gx(S, 'recién llegados', 'recién llegadas')} aún no se conocen: ${names(nw)}.` : `Conjunción: «${TL.Train.cohWord(T.coh).toLowerCase()}». El once aún no se entiende.`); }
    else if (tired.length >= 4 || (s.tr === 'vieja' && tired.length >= 2)) { rec = 'fisico'; why.push(`${tired.length} del once llegan ${gx(S, 'justos', 'justas')} de fuerzas: que recuperen mejor de un partido a otro.`); }
    else why.push(`El equipo ya se entiende y llega bien: ahora, que mejoren ${gx(S, 'uno a uno', 'una a una')}.`);
    if (s.q <= 1 && rec === 'tactica' && nw.length < 3) return null;   // con una estrella no ve la conjunción
    if (rec === T.f) return null;
    const N = TL.Train.FOC[rec].n;
    const say = rec === 'tactica' ? pickBy(s, ['Pizarra y más pizarra: tienen que entenderse sin mirarse.', 'Esta semana, táctica. Que cada uno sepa dónde está el otro.'])
      : rec === 'fisico' ? pickBy(s, ['Físico. Sin piernas no hay fútbol.', 'Toca gimnasio: llegan con la lengua fuera.'])
        : pickBy(s, ['Balón, balón y balón. Que mejoren.', 'Esta semana, juego: técnica y remate.']);
    return { k: 'foc:' + rec, kind: 'ent', role: 'coach', s, title: `Trabajar ${N.toLowerCase()}`, say: voice(S, s, say), why, go: `Trabajar ${N.toLowerCase()}`,
      do: S2 => { TL.Train.set(S2, 'f', rec); decided(S2, 'f'); return `Esta semana se trabaja ${N.toLowerCase()}.`; } };
  }
  /** Juveniles (o, sin él, el segundo): padrino para un joven que no lo tiene. */
  function mentorFor(S, s, p) {
    const LK = TL.Locker, sq = W().squad(S, S.user);
    const vets = sq.filter(m => LK.canMentor(S, m) && LK.pupilsOf(S, m.id).length < 2);
    if (!vets.length) return null;
    const lead = m => LK.hasTrait(S, m.id, 'leader'), r = m => LK.rel(S, p.id, m.id) || 0;
    // Con buena gente mira todo (zona, galones, cómo se llevan); con poca, solo la zona y la edad
    const score = m => (zone(m) === zone(p) ? 30 : 0) + (s.q >= 3 ? (lead(m) ? 25 : 0) + Math.max(-40, Math.min(25, r(m) / 2)) + m.ovr / 10 : -m.age);
    const m = vets.slice().sort((a, b) => score(b) - score(a))[0];
    if (s.q >= 3 && r(m) <= -30) return null;
    return m;
  }
  function pMentor(S) {
    const s = of(S, 'youth') || of(S, 'assistant'), LK = TL.Locker;
    if (!s || !LK || !S.lk) return null;
    const L = LK.state(S), sq = W().squad(S, S.user);
    const pupils = sq.filter(p => LK.canBePupil(S, p) && L.mentor[p.id] == null && !LK.mentorLock(S, p.id)).sort((a, b) => (b.pot - b.ovr) - (a.pot - a.ovr));
    for (const p of pupils) {
      const m = mentorFor(S, s, p);
      if (!m) continue;
      const why = [`${p.short} tiene ${p.age} años y ${p.pot - p.ovr >= 8 ? 'mucho' : 'algo de'} margen: con ${gx(S, 'padrino', 'madrina')} crece más.`];
      if (zone(m) === zone(p)) why.push(`Juegan en ${ZONE[zone(p)]}: ${m.short} le puede enseñar el oficio.`);
      if (s.q >= 3 && LK.hasTrait(S, m.id, 'leader')) why.push(`${m.short} tiene galones en el vestuario.`);
      if (s.q >= 3 && (LK.rel(S, p.id, m.id) || 0) >= 30) why.push('Ya se llevan bien.');
      const role = gx(S, 'padrino', 'madrina');
      return { k: `pad:${p.id}:${m.id}`, kind: 'pad', role: of(S, 'youth') ? 'youth' : 'assistant', s, title: `${m.short}, ${role} de ${p.short}`, pid: p.id,
        say: voice(S, s, pickBy(s, [`A ${p.short} le vendría de lujo alguien como ${m.short} al lado.`, `${m.short} y ${p.short}: los veo juntos.`, `Dale ${gx(S, 'un padrino', 'una madrina')} a ${p.short}: yo pondría a ${m.short}.`])),
        why, go: `${m.short}, ${role}`, do: S2 => LK.setMentor(S2, p.id, m.id).msg };
    }
    return null;
  }
  /** Juveniles (o el técnico): un plan a medida para quien más recorrido tiene. */
  function pPlan(S) {
    const s = of(S, 'youth') || of(S, 'coach'), LK = TL.Locker;
    if (!s || s.q < 2 || !LK || !S.lk) return null;
    const c = W().squad(S, S.user).filter(p => p.age <= 23 && p.pot - p.ovr >= 8 && LK.planCheck(S, p).ok).sort((a, b) => (b.pot - b.ovr) - (a.pot - a.ovr))[0];
    if (!c) return null;
    const cost = LK.planCheck(S, c).cost;
    return { k: 'plan:' + c.id, kind: 'plan', role: of(S, 'youth') ? 'youth' : 'coach', s, title: `Plan a medida para ${c.short}`, pid: c.id,
      say: voice(S, s, pickBy(s, [`${c.short} tiene algo. Con un preparador para ${gx(S, 'él solo', 'ella sola')}, despega.`, `Si hay que invertir en ${gx(S, 'alguien', 'alguien')}, que sea en ${c.short}.`])),
      why: [`${c.age} años y ${c.pot - c.ovr >= 14 ? 'muchísimo' : 'mucho'} recorrido: es donde más se nota.`, `${LK.PLAN.weeks} jornadas con un preparador solo para ${gx(S, 'él', 'ella')}. Cuesta ${U.money(cost)}.`],
      go: `Pagar el plan (${U.money(cost)})`, do: S2 => LK.buyPlan(S2, c.id).msg };
  }
  /** Fisioterapeuta: quién del once llega tan justo que se puede romper (si el once no lo lleva tu segundo). */
  function pRest(S) {
    const s = of(S, 'physio');
    if (!s || (S.deleg && S.deleg.xi)) return null;
    const xi = xiOf(S), lim = s.q >= 3 ? 60 : 50;
    const p = xi.filter(x => avail(x) && x.pos !== 'GK' && x.fit < lim).sort((a, b) => a.fit - b.fit)[0];
    if (!p) return null;
    const slots = S.tactics.slots, inXi = new Set(slots);
    const sub = W().squad(S, S.user).filter(x => !inXi.has(x.id) && avail(x) && x.fit >= 75 && (s.q >= 3 ? zone(x) === zone(p) : true)).sort((a, b) => (zone(b) === zone(p)) - (zone(a) === zone(p)) || b.ovr - a.ovr)[0];
    if (!sub) return null;
    const word = TL.Feel ? TL.Feel.fit(S, p.fit).word.toLowerCase() : 'muy justo';
    return { k: `rest:${p.id}`, kind: 'rest', role: 'physio', s, title: `Que descanse ${p.short}`, pid: p.id,
      say: voice(S, s, pickBy(s, [`${p.short} está ${word}. Si juega, me ${gx(S, 'lo', 'la')} traes en camilla.`, `Yo a ${p.short} ${gx(S, 'le', 'la')} sentaba: tiene las piernas cargadas.`])),
      why: ['Con tan poca gasolina, el riesgo de lesión se dispara.', `Entraría ${sub.short}, que está ${gx(S, 'fresco', 'fresca')}${zone(sub) === zone(p) ? ' y juega en la misma zona' : ''}.`],
      go: `Sentar a ${p.short}`, do: S2 => { const i = S2.tactics.slots.indexOf(p.id); if (i < 0) return 'Ya no está en el once.'; S2.tactics.slots[i] = sub.id; return `${p.short} descansa: entra ${sub.short}.`; } };
  }
  /** Segundo entrenador: quién está de bajón. */
  function pTalk(S) {
    const s = of(S, 'assistant'); if (!s) return null;
    const p = W().squad(S, S.user).filter(x => (x.mor == null ? 70 : x.mor) < (s.q >= 3 ? 40 : 30)).sort((a, b) => a.mor - b.mor)[0];
    if (!p) return null;
    return { k: `talk:${p.id}`, kind: 'talk', role: 'assistant', s, title: `Hablar con ${p.short}`, pid: p.id, nav: `data-act="player" data-id="${p.id}"`,
      say: voice(S, s, pickBy(s, [`${p.short} anda de bajón. Una charla tuya vale más que diez mías.`, `Ojo con ${p.short}: está con la cabeza en otra parte.`])),
      why: ['Con la moral por los suelos rinde menos y contagia al resto.', `Desde su ficha puedes llamar${gx(S, 'le', 'la')} al despacho y hablar con ${gx(S, 'él', 'ella')}.`], go: 'Ver su ficha' };
  }
  const MAKERS = [pIntensity, pFocus, pRest, pMentor, pPlan, pTalk];
  /** Lo que el cuerpo técnico propone ahora (sin lo que ya dijiste que no esta semana, ni lo que ya lleva quien tiene delegado). */
  const open_ = S => !!S && S.mode !== 'tour' && !S.fired && S.user != null && !!TL.Staff && (!TL.Unlock || TL.Unlock.has(S, 'tecnicos'));
  function items(S) {
    if (!open_(S)) return [];
    const no = st(S).no, now = absW(S), D = S.deleg || {};
    const out = [];
    for (const f of MAKERS) {
      let it = null;
      try { it = f(S); } catch (e) { console.warn('reunión', e); }
      if (!it || (no[it.k] != null && no[it.k] >= now)) continue;
      if ((it.kind === 'ent' && D.ent) || (it.kind === 'pad' && D.pad)) continue;
      out.push(it);
    }
    return out;
  }
  const missing = S => Object.keys(MISS).filter(r => !of(S, r));

  // ------------------------------------------------------------ Delegado: lo hacen ellos y te lo cuentan
  function auto(S, only) {
    if (!open_(S)) return;
    const D = S.deleg || {}, G = TL.Game;
    if (D.ent && (!only || only === 'ent')) {
      const L = [pIntensity(S), pFocus(S)].filter(Boolean);
      if (L.length) {
        for (const it of L) it.do(S);
        G.mail(S, 'Entrenamiento: lo ha decidido tu cuerpo técnico', L.map(it => `${first(it.s)} (${roleName(S, it.s, it.role).toLowerCase()}): ${it.title.toLowerCase()}. ${it.why.join(' ')}`).join(' '), 'club');
      }
    }
    if (D.pad && (!only || only === 'pad')) {
      const done = [];
      for (let i = 0; i < 3; i++) { const it = pMentor(S); if (!it) break; const msg = it.do(S); if (!/ser[áa] /.test(msg)) break; done.push(it); }
      if (done.length) G.mail(S, `${gx(S, 'Padrinos', 'Madrinas')}: lo ha decidido ${first(done[0].s)}`, done.map(it => `${it.title}. ${it.why[0]}`).join(' '), 'club');
    }
  }

  // ------------------------------------------------------------ Interfaz
  const stars = q => `<span class="stars-q">${'★'.repeat(q)}<i>${'★'.repeat(5 - q)}</i></span>`;
  const who = (S, it) => (TL.Gente ? TL.Gente.face(TL.Gente.other({ name: it.s.name, g: sf(S, it.s) ? 'F' : 'M' }), 'sm') : `<span class="reu-ic">${TL.ic(ROLE[it.role][2])}</span>`);
  function card(S, it) {
    return `<div class="reu-it" data-k="${esc(it.k)}"><div class="reu-who">${who(S, it)}<span class="grow"><b>${esc(it.s.name)}</b><small>${esc(roleName(S, it.s, it.role))} ${stars(it.s.q)}</small></span></div>
      <h3 class="reu-t">${esc(it.title)}</h3><p class="reu-say">«${esc(it.say)}»</p>
      ${it.why.length ? `<ul class="reu-why">${it.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
      <div class="btn-row"><button class="btn sm primary" ${it.nav ? it.nav + ' data-reu="1"' : `data-act="reu-do" data-k="${esc(it.k)}"`}>${esc(it.go)}</button><button class="btn sm ghost" data-act="reu-no" data-k="${esc(it.k)}">Ahora no</button></div></div>`;
  }
  /** La reunión entera: propuestas y, debajo, lo que nadie te dice porque falta alguien. */
  function panel(S) {
    const L = items(S), miss = missing(S);
    const body = L.length ? L.map(it => card(S, it)).join('') : `<p class="note reu-none">${TL.Staff.state(S).length ? 'Esta semana no hay nada que proponerte: todo está en su sitio.' : 'Aún no tienes cuerpo técnico: contrata a alguien y te traerá propuestas cada semana.'}</p>`;
    const mi = miss.length ? `<div class="reu-miss">${miss.map(r => `<button class="reu-m" data-act="reu-hire" data-k="${r}"><span class="reu-ic">${TL.ic(ROLE[r][2])}</span><span class="grow"><b>Sin ${ROLE[r][0].toLowerCase()}</b><small>${esc(cap(MISS[r]))}</small></span><span class="go" aria-hidden="true">›</span></button>`).join('')}</div>` : '';
    return `<div class="reu-list">${body}</div>${mi}`;
  }
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  /** Las del entrenamiento, dentro de la tarjeta de Tácticas. */
  function inline(S) {
    const L = items(S).filter(it => it.kind === 'ent');
    return L.map(it => `<div class="reu-inl">${who(S, it)}<span class="grow"><small>${esc(first(it.s))} · ${esc(roleName(S, it.s, it.role).toLowerCase())}</small><b>«${esc(it.say)}»</b><em>${esc(it.why.join(' '))}</em></span>
      <button class="btn sm primary" data-act="reu-do" data-k="${esc(it.k)}">${esc(it.go)}</button></div>`).join('');
  }
  function open(S) {
    TL.UI.sheet(TL.UI.sheetHead('Reunión técnica') + `<p class="note">Lo que te propone tu cuerpo técnico esta semana. Cuanto mejor es, más afina. Lo que no quieras, vuelve la semana que viene si sigue haciendo falta.</p>
      <div class="reu-box">${panel(S)}</div>${TL.Deleg ? `<div class="group-title mt">Que lo lleven ellos</div>${TL.Deleg.one(S, 'ent')}${TL.Deleg.one(S, 'pad')}` : ''}`);
    if (TL.Unlock && TL.Unlock.first) TL.Unlock.first(S, 'reunion');
  }
  function repaint(S) {
    const box = document.querySelector('.sheet .reu-box');
    if (box) box.innerHTML = panel(S);
    TL.UI.refresh();
  }
  const A = TL.UI && TL.UI.actions;
  if (A) {
    A['reu-open'] = () => open(TL.Game.S);
    A['reu-do'] = el => {
      const S = TL.Game.S, it = items(S).find(x => x.k === el.dataset.k);
      if (!it || !it.do) return;
      const msg = it.do(S);
      TL.UI.toast(msg || 'Hecho.');
      if (TL.SFX && TL.SFX.success) TL.SFX.success();
      TL.Game.save();
      repaint(S);
    };
    A['reu-no'] = el => { const S = TL.Game.S; st(S).no[el.dataset.k] = absW(S); TL.Game.save(); repaint(S); };
    A['reu-hire'] = el => { const UI = TL.UI; UI.staffRole = el.dataset.k; UI.closeSheet && UI.closeSheet(); UI.tab = 'club'; UI.clubTab = 'staff'; UI.render(false); };
  }

  TL.Reunion = { items, panel, inline, open, auto, missing, repaint, decided, ROLE, roleName };
})();
