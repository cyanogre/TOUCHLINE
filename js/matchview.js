/* TOUCHLINE — partido en directo: velocidades x1–x16, saltos, pausas automáticas
 * en momentos clave, decisiones, charla del descanso, cambios y táctica. */
(function () {
  'use strict';
  const TL = window.TL;
  const { F, U, World: W, Game: G, UI, Engine: E } = TL;
  const esc = U.esc;
  const A = UI.actions;

  const SPEEDS = [1, 2, 4, 8, 16];
  const BASE_MS = 600; // x1 ≈ 54 s por partido
  const MV = { m: null, timer: null, paused: false, tab: 'feed', me: 0, htDone: false, finished: false, subOut: null, skip: null, prompt: null };

  const EV_ICON = {
    tech: TL.ic ? TL.ic('bolt') : '•', aviso: TL.ic ? TL.ic('stetho') : '•',
    goal: '⚽', tired: '🔋', save: '🧤', miss: '💨', yellow: '🟨', red: '🟥', inj: '🚑', sub: '🔁', ht: '⏸️', ft: '🏁', ko: '📣',
    foul: '⚠️', pen: '🎯', penmiss: '❌', fk: '🎯', var: '📺', disallowed: '🚫', refmiss: '😡', controversy: '⚖️',
    heated: '🤼', crowd: '📢', talk: '🗣️', tactic: '📋', corner: '🚩', offside: '🚩', late: '🔥', added: '⏱️', ifk: '🧤', retake: '🔁', fair: '🤝', protest: '📣', coachYellow: '🟨', coachRed: '🟥'
  };
  const PAUSE_LABEL = { goal: 'Goles', red: 'Expulsiones', inj: 'Lesiones (tuyas)', pen: 'Penaltis', var: 'VAR y polémicas', crowd: 'Incidentes en la grada', ht: 'Descanso (charla)' };

  function el(id) { return document.getElementById(id); }
  function crtOn() { try { return localStorage.getItem('touchline.crt') !== '0'; } catch (e) { return true; } }
  function settings() { return G.S.settings; }

  function open() {
    const S = G.S;
    UI.lineupWarning(S);
    const m = G.startMatch();
    if (!m) { A['play-quick'](); return; }
    Object.assign(MV, { m, paused: false, tab: 'feed', htDone: false, finished: false, summary: false, subOut: null, skip: null, prompt: null, shown: [0, 0], log: [], plays: {}, noteMin: [-99, -99], live: null, refCall: null, refAnnoy: 0, refAnnoyMin: 0, coachY: 0, talked: false, mySubs: [] });
    MV.me = m.teams[0].isUser ? 0 : 1;
    const [h, a] = m.teams.map(t => S.clubs[t.club]);
    const L = W.userLeague(S);
    const root = document.createElement('div');
    root.className = 'match';
    root.dataset.mundo = 'verde';
    TL.Gel.mundo('verde');
    // Los colores del duelo, desde tu lado: lo tuyo y lo del rival (la narración va teñida de quien tiene el balón)
    const [mi, su] = MV.me === 0 ? ['h', 'a'] : ['a', 'h'];
    root.style.cssText = `${UI.duelVars(h, a)};--mi:var(--${mi});--mi-ink:var(--${mi}-ink);--su:var(--${su});--su-ink:var(--${su}-ink)`;
    root.id = 'match';
    root.innerHTML = `
      <div class="mh">
        <div class="comp">${m.cup ? `${m.cup.cup.icon} ${esc(m.cup.label)}` : `${esc(L.name)} · J${S.week + 1}`} · Árbitro: ${esc(m.ref.name)} (${m.ref.label})</div>
        <div class="score">
          <div class="t">${UI.crest(h)}<b>${esc(h.name)}</b></div>
          <div><div class="res num" id="mv-score">0-0</div><div class="min" id="mv-min">0'</div></div>
          <div class="t">${UI.crest(a)}<b>${esc(a.name)}</b></div>
        </div>
        <div class="mprog"><i id="mv-prog" style="width:0%"></i></div>
      </div>
      <div class="narr-call" id="mv-call" aria-live="polite"><small id="mv-call-k">📻 En directo</small><p id="mv-call-t">Los equipos saltan al campo.</p></div>
      <div class="pitch-box"><span class="key-tag">Jugada clave</span><canvas id="pitch" aria-label="Vista del partido"></canvas>
        <div class="live-call" id="mv-live"><span class="lc-t">Los equipos saltan al campo.</span></div>
        <i class="pip-grip" aria-hidden="true"></i>
        <button class="pip-size" data-act="mv-pip-size" aria-label="Cambiar tamaño" title="Más grande / más pequeño">⇲</button>
        <button class="crt-btn" data-act="mv-crt" aria-label="Filtro CRT" title="Filtro de tele antigua (CRT)">📺</button>${testMode() ? `<button class="crt-btn wx-btn" data-act="mv-wx" title="Prueba: cambiar el tiempo">${TL.Weather.ICON[MV.m.weather || 'despejado']}</button>` : ''}
        <button class="cam-btn" data-act="mv-cam" aria-label="Cámara" title="Cámara: campo entero, TV o cerca"><span id="mv-cam-l">Cámara</span></button>
        <button class="pitch-toggle" data-act="mv-mini" aria-label="Minimizar o ampliar el campo" title="Minimizar / ampliar el campo"><span class="pt-min">Minimizar</span><span class="pt-max">⤢</span></button></div>
      <div class="mtabs"><div class="seg tabs" id="mv-tabs">
          <button class="on" data-act="mv-tab" data-k="feed">Narración</button>
          <button data-act="mv-tab" data-k="stats">Estadísticas</button>
          <button data-act="mv-tab" data-k="lineups">Alineaciones</button>
      </div></div>
      <div class="mbody" id="mv-body"><div id="mv-feed"></div></div>
      <div class="mfoot"><div class="inner"><div id="mv-prompt"></div><div id="mv-foot"></div></div></div>`;
    document.body.appendChild(root);
    document.body.style.overflow = 'hidden';
    for (const e of m.events) addEvent(e);
    MV.radio = new TL.Radio(m, S);
    MV.pitch = new TL.Pitch(el('pitch'), m, MV.me);
    MV.pitch.onCall = onCall;
    MV.pitch.zoom = settings().zoom || 1;
    MV.pitch.onZoom = z => { settings().zoom = z; camLabel(); };
    setTimeout(camLabel, 0);
    const cabe = () => { const m = el('match'); if (m && TL.Gel) TL.Gel.fit([...m.querySelectorAll('.score .t b')], 10); };
    cabe(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(cabe);
    root.classList.toggle('crt', crtOn());
    const hr = MV.pitch.st && MV.pitch.st.hour, wx = MV.m.weather; if (hr) { const c = root.querySelector('.mh .comp'); if (c) c.insertAdjacentText('beforeend', ' · ' + hr + (wx && TL.Weather && wx !== 'despejado' ? ' · ' + TL.Weather.ICON[wx] + ' ' + TL.Weather.NAMES[wx] : '')); }
    clearInterval(MV.ballTimer);
    MV.ballTimer = setInterval(markBall, 120);
    MV.pitch.speed = settings().speed || 1;
    setupPip();
    if (settings().mini) setMini(true);
    setNarr(narrOn());
    renderFoot();
    TL.SFX.startCrowd();
    TL.SFX.whistle(false);
    UI.Music.duck(true);
    // Primer partido: tutorial de controles (en pausa mientras se explica)
    if (!TL.Tutorial.done('match')) {
      pause('manual', null);
      setTimeout(() => { TL.Tutorial.start('match'); TL.Tutorial.onEnd(() => resume()); }, 400);
    } else schedule();
  }

  function addEvent(e, again) {
    if (!again) { MV.log.push({ kind: 'ev', e }); if (e.type === 'goal') MV.shown[e.team]++; if (TL.Gente) TL.Gente.live(e, MV); }
    const feed = el('mv-feed');
    if (!feed || !e.text) return;
    if (!again && e.type === 'sub' && e.crowd && !MV.skip && TL.SFX) {
      if (e.crowd === 'ovation') { TL.SFX.ovation(1.4); TL.SFX.applause(4, 0.6); }
      else if (e.crowd === 'applause' || e.crowd === 'away') TL.SFX.applause(e.crowd === 'away' ? 2 : 3, e.crowd === 'away' ? 0.3 : 0.45);
      else if (e.crowd === 'whistles') TL.SFX.whistles(5, 0.35);
    }
    const d = document.createElement('div');
    const big = e.type === 'ht' || e.type === 'ft' || e.type === 'ko';
    const hot = e.controversy || ['red', 'refmiss', 'heated', 'crowd', 'disallowed', 'coachRed'].includes(e.type);
    d.className = `ev ${e.type === 'goal' ? 'goal' : ''} ${hot ? 'hot' : ''} ${big ? 'big' : ''} side-${e.team === MV.me ? 0 : 1}`;
    const club = e.team >= 0 ? G.S.clubs[MV.m.teams[e.team].club] : null;
    d.innerHTML = `<span class="m">${e.min ? mm(e) + "'" : ''}</span><span class="i">${evIcon(e)}</span>
      <span class="x grow">${club ? `<b>${esc(club.code)}</b> · ` : ''}${e.text}</span>`;
    feed.prepend(d);
    trimFeed(feed);
    if (!again && (!big || e.type !== 'ko')) call(e);
  }
  function trimFeed(feed) { while (feed.children.length > 180) feed.lastElementChild.remove(); }

  // ------------------------------------------------------------ Radio: jugada a jugada (lo cuenta el propio campo)
  function onCall(c) {
    if (!MV.radio || MV.skip || !MV.m) return;
    if (narrOn() && !MV.showing) return;   // modo narrado: el campo oculto no se cuenta
    const r = MV.radio.feed(c);
    if (!r) return;
    liveCall(r.call, r.prio, r.team);
    if (r.note) addNote(r.note, r.team);
    if (r.seq) upsertPlay(r.seq);
  }
  /** La frase del directo, sobre el campo: cada acción se lee (las de poco interés esperan su turno o se saltan). */
  function liveCall(text, prio, team) {
    const L = MV.live || (MV.live = { t: 0, prio: 0, pend: null, timer: null });
    const now = performance.now(), gap = now - L.t;
    const wait = prio >= 3 ? 0 : prio >= 2 ? 350 : 750;
    if (gap < wait && prio <= L.prio) {
      L.pend = { text, prio, team };
      clearTimeout(L.timer);
      L.timer = setTimeout(() => { const p = L.pend; L.pend = null; if (p) showLive(p.text, p.team, p.prio); }, wait - gap);
      return;
    }
    showLive(text, team, prio);
  }
  function showLive(text, team, prio) {
    const box = el('mv-live');
    if (!box || !text) return;
    MV.live.t = performance.now(); MV.live.prio = prio;
    box.querySelector('.lc-t').textContent = text;
    box.className = `live-call side-${team === MV.me ? 0 : team < 0 ? 'n' : 1} ${prio >= 2 ? 'hot' : ''}`;
    void box.offsetWidth; box.classList.add('in');
  }
  /** Crónica de cada jugada en la narración: una entrada por posesión que crece mientras dura. */
  function upsertPlay(q) {
    let item = MV.plays[q.id];
    if (!item) { if (q.n < 2) return; item = MV.plays[q.id] = { kind: 'play', q }; MV.log.push(item); }
    item.q = q;
    const feed = el('mv-feed');
    if (!feed) return;
    const d = feed.querySelector(`[data-play="${q.id}"]`);
    if (d) d.querySelector('.pt').textContent = q.text;
    else { feed.prepend(playEl(q)); trimFeed(feed); }
  }
  function playEl(q) {
    const d = document.createElement('div');
    const club = G.S.clubs[MV.m.teams[q.team].club];
    d.className = `ev play side-${q.team === MV.me ? 0 : 1}`;
    d.dataset.play = q.id;
    d.innerHTML = `<span class="m">${q.min ? mm(q) + "'" : ''}</span><span class="i">📻</span><span class="x grow"><b>${esc(club.code || '')}</b> · <span class="pt"></span></span>`;
    d.querySelector('.pt').textContent = q.text;
    return d;
  }
  /** Apuntes tácticos (cómo defiende o presiona cada equipo), sin repetirlos cada minuto. */
  function addNote(text, team, again, min) {
    if (min == null) min = MV.m.min;
    if (!again) {
      if (team >= 0 && MV.m.min - MV.noteMin[team] < 4) return;
      if (team >= 0) MV.noteMin[team] = MV.m.min;
      MV.log.push({ kind: 'note', text, team, min });
    }
    const feed = el('mv-feed');
    if (!feed) return;
    const d = document.createElement('div');
    d.className = `ev note side-${team === MV.me ? 0 : 1}`;
    d.innerHTML = `<span class="m">${min ? min + "'" : ''}</span><span class="i">📋</span><span class="x grow"></span>`;
    d.querySelector('.x').textContent = text;
    feed.prepend(d);
    trimFeed(feed);
  }
  /** Un evento del motor se cuenta cuando se ve en el campo (el gol, cuando entra). */
  /** Modo fantasía: cuando el portador de un alma marca, para o se luce, el alma despierta (su GIF animado). */
  function soulPop(e) {
    const S = G.S, EV = TL.Events;
    if (!EV || !EV.fantasy(S) || MV.skip || e.pid == null || !EV.soulOf) return;
    const big = e.type === 'goal' || (e.type === 'tech' && e.awake) || (e.type === 'save' && Math.random() < 0.5) || (['tackle', 'chance', 'miss'].includes(e.type) && Math.random() < 0.15);
    if (!big) return;
    const so = EV.soulOf(S, e.pid);
    if (!so || !so.def) return;
    MV.soulSeen = MV.soulSeen || {};
    if (e.type !== 'goal' && !e.awake && MV.soulSeen[e.pid] >= 2) return;
    MV.soulSeen[e.pid] = (MV.soulSeen[e.pid] || 0) + 1;
    const p = S.players[e.pid], d = document.createElement('div');
    d.className = 'soul-pop'; d.style.setProperty('--c1', so.def.c || '#ffd23f');
    d.innerHTML = `<img src="assets/almas/gif/${so.k}.gif" alt="" onerror="this.remove()"><div><small>¡Despierta el alma!</small><b>${U.esc(so.def.name)}</b><span>${U.esc(p ? p.short : '')}</span></div>`;
    (el('match') || document.body).appendChild(d);
    setTimeout(() => d.classList.add('out'), 2200);
    setTimeout(() => d.remove(), 2600);
  }
  function revealEv(e) {
    if (!MV.m) return;
    addEvent(e);
    soulPop(e);
    refCall(e);
    if (MV.pitch && MV.pitch.boardMsg) MV.pitch.boardMsg(e);
    if (e.type === 'goal') { TL.FX.pop(el('mv-score')); crowdSongs([e]); }
    updateHead();
    if (MV.tab !== 'feed') renderTab();
    if (!MV.skip && !MV.paused && !MV.finished) { const r = pauseReason(e); if (r) pause(r, e); }
  }
  /** Los eventos de un minuto: lo que el campo escenifica se cuenta al verse; lo demás, ya. */
  function stepEvents(evs, instant) {
    const staged = MV.pitch && MV.pitch.onEv ? evs.filter(e => MV.pitch.stages(e)) : [];
    evs.forEach(e => { if (!staged.includes(e)) addEvent(e); });
    if (MV.pitch) MV.pitch.push(evs, instant);
    const av = evs.find(e => e.type === 'aviso' && e.team === MV.me);   // el fisio avisa: decides tú
    if (av && !MV.skip && !MV.paused) pause('aviso', av);
  }
  /** La frase del narrador, grande, arriba (como en la radio). */
  function call(e) {
    const t = el('mv-call-t'), k = el('mv-call-k');
    if (!t || !e.text) return;
    const club = e.team >= 0 ? G.S.clubs[MV.m.teams[e.team].club] : null;
    t.innerHTML = e.text;
    k.textContent = `${e.min ? mm(e) + "' · " : ''}${EV_ICON[e.type] || '📻'} ${club ? club.name : 'En directo'}`;
    if (MV.live || el('mv-live')) { MV.live = MV.live || { t: 0, prio: 0 }; showLive(t.textContent, e.team, 3); }
    const box = el('mv-call');
    box.className = `narr-call ${e.type === 'goal' ? 'goal' : ''} side-${e.team === MV.me ? 0 : e.team < 0 ? 'n' : 1}`;
    void box.offsetWidth; box.classList.add('in');
  }

  // ------------------------------------------------------------ Partido narrado: solo se ve la jugada clave
  // Por defecto, el partido entero en el campo; la retransmisión de jugadas clave se elige con el botón
  const narrOn = () => settings().narr === true;
  function setNarr(on) {
    const root = el('match');
    if (!root) return;
    root.classList.toggle('narr', on);
    root.classList.remove('narr-show');
    // Si se estaba viendo una jugada clave, se acaba ya y se cuenta lo que pasó (si no, esos sucesos se
    // quedarían sin apuntar y, si era el final del partido, este no terminaría nunca)
    const held = !on && MV.held;
    if (held && MV.pitch) MV.pitch.flush();
    if (MV.pitch && MV.showing) MV.pitch.speed = settings().speed || 1;
    MV.showing = false;
    if (MV.pitch) {
      if (on) { MV.pitch.flush(); MV.pitch.onEv = null; }
      else MV.pitch.onEv = revealEv;
    }
    if (held) reveal();
    requestAnimationFrame(() => MV.pitch && MV.pitch.resize());
  }
  /** ¿Merece la pena enseñar esta jugada en el campo? */
  function keyPlay(evs) {
    return evs.some(e => ['goal', 'pen', 'penmiss', 'disallowed', 'red'].includes(e.type) ||
      ((e.type === 'save' || e.type === 'miss') && (e.team === MV.me ? Math.random() < 0.25 : Math.random() < 0.15)));
  }
  /** Mientras se ve la jugada: suspense, sin destripar el final. */
  function tease(e) {
    const t = el('mv-call-t'), k = el('mv-call-k'), box = el('mv-call');
    if (!t) return;
    const club = e ? G.S.clubs[MV.m.teams[e.team].club] : null;
    k.textContent = `${mm({ min: MV.m.min, add: MV.m.extra })}' · ⚡ ${club ? club.name : ''}`;
    t.textContent = U.pick(club ? [`¡Atención, que llega ${club.name}!`, `¡Cuidado con ${club.name}…!`, `¡Se mete en el área ${club.name}!`] : ['¡Atención!']);
    box.className = `narr-call tense side-${e && e.team === MV.me ? 0 : 1} in`;
  }
  /** Al acabar la jugada clave: ahora sí, lo que ha pasado. */
  function reveal() {
    const evs = MV.held; MV.held = null;
    if (!evs) return;
    evs.forEach(addEvent);
    if (evs.some(e => e.type === 'goal')) TL.FX.pop(el('mv-score'));
    updateHead(); crowdSongs(evs);
    if (MV.tab !== 'feed') renderTab();
    finishStep(evs);
  }
  function showKey(on) {
    const root = el('match');
    if (!root || MV.showing === on) return;
    MV.showing = on;
    root.classList.toggle('narr-show', on);
    // La jugada clave se ve a ritmo de repetición, no a x16
    if (MV.pitch) MV.pitch.speed = on ? Math.min(settings().speed || 1, 2) : settings().speed || 1;
    if (on) requestAnimationFrame(() => MV.pitch && MV.pitch.resize());
  }

  /** Icono del suceso: los del reglamento (tipo de falta, propia puerta, descuento…) tienen el suyo. */
  function evIcon(e) {
    const FI = TL.FoulIcons;
    const k = e.og ? 'og' : e.type === 'dedic' ? e.kind : e.type === 'added' ? 'added' : e.type === 'retake' ? 'retake' : e.type === 'fair' ? 'fair' : e.type === 'ifk' ? e.kind : (e.type === 'foul' && e.adv) ? 'adv' : e.type === 'foul' ? e.kind : null;
    if (FI && k && FI.F[k]) return FI.svg(k, 18);
    return EV_ICON[e.type] || '•';
  }
  /** Minuto con descuento: 45+2, 90+4. */
  const mm = e => (e.add ? `${e.min}+${e.add}` : `${e.min}`);
  function updateHead() {
    const m = MV.m;
    el('mv-score').textContent = `${MV.shown[0]}-${MV.shown[1]}`;
    el('mv-min').textContent = m.done ? 'Final' : (m.min ? mm({ min: m.min, add: m.extra }) + "'" : "0'");
    el('mv-prog').style.width = Math.min(100, m.min / 90 * 100) + '%';
    el('mv-min').classList.toggle('added', !!m.extra);
  }

  /** La grada canta: más cuando su equipo gana o tras un gol; la afición visitante, menos y desde un lado. */
  function crowdSongs(evs) {
    const m = MV.m;
    if (!TL.SFX.on() || MV.skip || (MV.pitch && MV.pitch.speed > 4)) return;
    const goal = evs.find(e => e.type === 'goal');
    const pick = () => U.pick(['lolo', 'lolo', 'ohe', 'ale', 'clap']);
    if (goal) { MV.songAt = m.min + 1; MV.songAway = goal.team === 1; return; } // después de celebrar
    if (MV.songAt != null && m.min >= MV.songAt) { TL.SFX.chant(MV.songAway ? 'ale' : pick(), { away: MV.songAway, vol: 0.55 }); MV.songAt = null; return; }
    const lead = m.score[0] - m.score[1];
    const p = 0.035 + (lead > 0 ? 0.035 : 0) + (m.min >= 75 && lead > 0 ? 0.04 : 0);
    if (Math.random() < p) TL.SFX.chant(pick(), { vol: 0.45 });
    else if (Math.random() < 0.012 + (lead < 0 ? 0.015 : 0)) TL.SFX.chant('ale', { away: true, vol: 0.5 });
  }

  /** ¿Este evento merece detener el partido para que decidas? */
  function pauseReason(e) {
    const P = settings().pause;
    const mine = e.team === MV.me;
    if (e.type === 'goal' && P.goal) return mine ? 'goalFor' : 'goalAgainst';
    if (e.type === 'red' && P.red) return mine ? 'redMine' : 'redOpp';
    if (e.type === 'inj' && P.inj && mine) return 'injMine';
    if (e.type === 'aviso' && mine) return 'aviso';
    if (e.type === 'pen' && P.pen) return 'pen';
    if ((e.type === 'refmiss' || e.type === 'disallowed' || e.controversy) && P.var) return 'var';
    if ((e.type === 'crowd' || e.type === 'heated') && P.crowd) return 'crowd';
    return null;
  }

  function tick() {
    const m = MV.m;
    if (!m || MV.paused || m.done) return;
    // Mientras habla el Profe, el partido se queda quieto y sigue cuando acaba
    if (TL.Mentor && TL.Mentor.hold(() => { if (MV.m !== m) return; if (MV.pitch && !MV.paused) MV.pitch.hold = false; schedule(0); })) { if (MV.pitch) MV.pitch.hold = true; return; }
    const narr = narrOn();
    // Partido completo: motor en vivo. El campo decide lo que pasa y los minutos avanzan con el juego que se ve
    const live = !!(MV.pitch && !narr && !MV.skip && MV.pitch.onEv);
    m.live = live;
    m.userAway = !!MV.skip;   // al saltar, el asistente hace tus cambios (si los tienes en automático)
    if (MV.pitch) MV.pitch.live = live;
    // Relevo: el motor por minutos (salto, jugadas clave) devuelve el mando al campo
    if (live && !MV.wasLive && MV.pitch.liveResync) MV.pitch.liveResync();
    MV.wasLive = live;
    if (live) {
      if (MV.pitch.loading() || !MV.pitch.liveReady()) { schedule(40); return; }
      m.livePoss = MV.pitch.liveStep();
      const evs = m.step();
      stepEvents(evs, false);
      updateHead();
      if (!evs.some(e => e.type === 'goal')) crowdSongs(evs);
      if (MV.tab !== 'feed') renderTab();
      finishStep(evs);
      return;
    }
    // El reloj espera a que el campo termine de escenificar la jugada en curso
    if (MV.pitch && !MV.skip && MV.pitch.busy() && (!narr || MV.showing)) { schedule(70); return; }
    // Partido completo: cada minuto se ve un rato de juego antes de que avance el reloj
    if (MV.pitch && !MV.skip && !narr && !MV.pitch.ready()) { schedule(40); return; }
    // Narrado: acaba de terminar la jugada clave → el campo se esconde y sigue la radio
    if (narr && MV.showing) { showKey(false); reveal(); schedule(500); return; }
    const evs = m.step();
    const show = MV.pitch && narr && !MV.skip && keyPlay(evs);
    if (show) {
      // Primero se ve la jugada; el narrador y el marcador lo cuentan cuando termina
      MV.held = evs;
      const k = evs.find(e => e.team >= 0);
      tease(k);
      MV.pitch.flush(); showKey(true);
      MV.pitch.push(evs, false);
      if (MV.tab !== 'feed') renderTab();
      schedule(120);
      return;
    }
    stepEvents(evs, !!MV.skip || narr);
    if ((narr || MV.skip || !MV.pitch) && evs.some(e => e.type === 'goal')) { const sc = el('mv-score'); TL.FX.pop(sc); }
    updateHead();
    if (!evs.some(e => e.type === 'goal')) crowdSongs(evs);
    if (MV.tab !== 'feed') renderTab();
    finishStep(evs);
  }

  /** Descanso, final, saltos y pausas automáticas después de cada minuto. */
  function finishStep(evs) {
    const m = MV.m;
    if (m.htDone && !MV.htDone) {
      MV.htDone = true;
      const sk = MV.skip;
      MV.skip = null;
      // Si saltabas al descanso, o la pausa del descanso está activada, el partido se para aquí: los cambios son gratis
      // Si el salto iba más allá del descanso, no se para aquí (aunque tengas la pausa del descanso activada)
      if (sk ? (sk.type === 'event' || sk.min <= 45) : settings().pause.ht) { pause('ht', null); return; }
      m.teamTalk(MV.me, 'calm');
      MV.skip = sk;   // si el salto iba más allá del descanso, sigue
    }
    if (m.done) { onFinal(); return; }
    // Saltos: hasta el siguiente evento, el descanso, un minuto o el final
    if (MV.skip) {
      const hit = evs.map(e => [e, pauseReason(e)]).find(([, r]) => r);
      if (hit && (MV.skip.type === 'event' || hit[1] === 'aviso')) { MV.skip = null; pause(hit[1], hit[0]); return; }
      if (MV.skip.type === 'min' && m.min >= MV.skip.min) { MV.skip = null; MV.burst = 0; pause('skip', null); return; }
      // Al saltar, varios minutos de golpe (sin esperar al campo): el salto es casi instantáneo
      MV.burst = (MV.burst || 0) + 1;
      if (MV.burst < 12) { tick(); return; }
      MV.burst = 0;
      schedule(0);
      return;
    }
    const live = MV.pitch && MV.pitch.onEv && !narrOn();
    const hit = !live && evs.map(e => [e, pauseReason(e)]).find(([, r]) => r);
    if (hit) { pause(hit[1], hit[0]); return; }
    schedule();
  }

  document.addEventListener('visibilitychange', () => {
    if (!MV.m || MV.m.done) return;
    // Al salir de la app el partido se queda en pausa: al volver, tú decides cuándo seguir
    if (document.hidden) { if (!MV.paused && !MV.finished) { pause('manual', null); UI.toast('⏸ Partido en pausa mientras estabas fuera'); } }
  });
  function schedule(ms) {
    clearTimeout(MV.timer);
    if (MV.paused || !MV.m || MV.m.done) return;
    const speed = settings().speed || 1;
    MV.timer = setTimeout(tick, ms != null ? ms : BASE_MS / speed);
  }

  function pause(reason, ev) {
    MV.paused = true;
    if (MV.pitch) MV.pitch.hold = true;
    clearTimeout(MV.timer);
    MV.prompt = reason ? { reason, ev } : null;
    renderFoot();
  }

  function resume() {
    MV.paused = false;
    if (MV.pitch) MV.pitch.hold = false;
    MV.prompt = null;
    renderFoot();
    schedule();
  }

  function onFinal() {
    clearTimeout(MV.timer);
    MV.finished = true;
    if (TL.Persona && MV.m && MV.m.coachOff && !MV.persoRed) { MV.persoRed = true; TL.Persona.signal(G.S, 'roja_tecnico'); }
    if (TL.Balls && MV.me != null) { const nw = TL.Balls.addMatch(MV.m, MV.me); if (nw.length) setTimeout(() => UI.toast(`🏆 ¡Logro: ${nw[0].name}!${nw.length > 1 ? ` (+${nw.length - 1})` : ''} El Profe te lo cuenta al salir`), 1500); }
    const fin = () => {
      if (!MV.pitch || !MV.m) return;
      if (MV.pitch.busy()) { setTimeout(fin, 250); return; }
      MV.shown = MV.m.score.slice(); updateHead();
      setTimeout(() => MV.pitch && MV.pitch.end(), 700);
    };
    if (MV.pitch) fin(); else MV.shown = MV.m.score.slice();
    MV.prompt = null;
    updateHead();
    renderFoot();
  }

  // ------------------------------------------------------------ Decisiones en pausa
  function promptHtml() {
    const p = MV.prompt;
    if (!p) return '';
    const S = G.S, m = MV.m, t = m.teams[MV.me];
    const who = p.ev && p.ev.pid != null ? esc(S.players[p.ev.pid].short) : '';
    const diff = m.score[MV.me] - m.score[1 - MV.me];
    const btn = (act, label, extra, primary) => `<button class="btn sm ${primary ? 'primary' : ''}" data-act="${act}" ${extra || ''}>${label}</button>`;
    const cont = btn('mv-resume', '▶ Seguir', '', true);
    let title = '', body = '', acts = '';
    switch (p.reason) {
      case 'ht': {
        title = `Descanso · ${m.score[0]}-${m.score[1]}`;
        if (!t.talk && m.coachOff) m.teamTalk(MV.me, 'calm');   // desde la grada no hay charla: la da tu ayudante
        if (t.talk) {
          body = `${m.coachOff ? 'Estás en la grada: la charla la ha dado tu ayudante. ' : ''}Charla: ${E.TALKS[t.talk.kind].name}. ${t.talk.pct >= 1.5 ? 'El equipo sale enchufado.' : t.talk.pct >= 0 ? 'El mensaje cala a medias.' : (G.S.gender === 'F' ? 'A las jugadoras no les ha gustado.' : 'A los jugadores no les ha gustado.')}`;
          const solo = m.of && m.of.solo != null ? S.players[m.of.solo] : null;
          if (solo) body += ` Has hablado a solas con ${esc(solo.short)}.`;
          acts = btn('mv-resume', '▶ 2ª parte', '', true) + (m.of && m.of.uno && !m.coachOff ? btn('mv-solo', 'Palabra a solas') : '') + btn('mv-subs', 'Cambios') + btn('mv-tactic', 'Táctica');
        } else {
          body = diff > 0 ? 'Vas ganando. ¿Qué les dices en el vestuario?' : diff < 0 ? 'Vas perdiendo. Es momento de reaccionar.' : 'Empate al descanso. ¿Cómo motivas al equipo?';
          acts = Object.entries(E.TALKS).map(([k, v]) => { const h = TL.Oficio && TL.Oficio.talkHint(m, k); return btn('mv-talk', v.name + (h ? `<small class="talk-h feel ${h[1]}">${h[0]}</small>` : ''), `data-k="${k}"`); }).join('');
        }
        break;
      }
      case 'goalFor': title = `¡Gol de ${who}!`; body = diff > 0 ? '¿Proteges la ventaja?' : 'El equipo está vivo.'; acts = (diff > 0 ? btn('mv-ment', 'Defensiva', 'data-m="0"') : '') + btn('mv-subs', 'Cambios') + cont; break;
      case 'goalAgainst': title = `Gol del rival (${who})`; body = diff < 0 ? 'Toca arriesgar.' : 'Reorganiza al equipo.'; acts = btn('mv-ment', 'Ofensiva', 'data-m="2"') + btn('mv-tactic', 'Táctica') + btn('mv-subs', 'Cambios') + cont; break;
      case 'redMine': title = `Roja a ${who}`; body = 'Te quedas con uno menos. Reajusta el sistema.'; acts = btn('mv-tactic', 'Táctica') + btn('mv-subs', 'Cambios') + btn('mv-ment', 'Defensiva', 'data-m="0"') + cont; break;
      case 'redOpp': title = `Roja al rival (${who})`; body = 'Juegas con superioridad numérica.'; acts = btn('mv-ment', 'Ofensiva', 'data-m="2"') + cont; break;
      case 'injMine': {
        title = `Lesión: ${who}`;
        const still = p.ev && t.onPitch.some(o => o.pid === p.ev.pid);
        body = still ? (t.onPitch.some(o => o.hurt) ? 'Sigue en el campo mermado. Haz el cambio.' : 'Las asistencias le atienden.') : 'Ya lo has cambiado.';
        acts = (still ? btn('mv-subs', `Cambiar a ${who}`, `data-out="${p.ev.pid}"`, true) : '') + btn('mv-resume', 'Seguir');
        break;
      }
      case 'aviso': {
        const still = p.ev && t.onPitch.some(o => o.pid === p.ev.pid);
        title = still ? `Aviso del fisio: ${who}` : `${who}, a salvo`;
        body = still ? 'Si no sale en 5 minutos, se rompe.' : 'Ha salido a tiempo. No hay lesión.';
        acts = (still ? btn('mv-subs', `Cambiar a ${who}`, `data-out="${p.ev.pid}"`, true) + btn('mv-resume', 'Que aguante') : cont);
        break;
      }
      case 'pen': title = 'Penalti'; body = p.ev && p.ev.text ? p.ev.text : ''; acts = cont; break;
      case 'var': title = 'Polémica arbitral'; body = p.ev && p.ev.text ? p.ev.text : ''; acts = cont; break;
      case 'crowd': title = 'Partido detenido'; body = p.ev && p.ev.text ? p.ev.text : ''; acts = cont; break;
      default: title = 'Partido en pausa'; body = `Minuto ${m.min}.`; acts = btn('mv-subs', 'Cambios') + btn('mv-tactic', 'Táctica') + cont;
    }
    return `<div class="decision"><div class="dt">${title}</div>${body ? `<div class="db">${body}</div>` : ''}<div class="btn-row">${acts}</div></div>`;
  }

  function renderFoot() {
    const m = MV.m, t = m.teams[MV.me];
    const foot = el('mv-foot'), pr = el('mv-prompt');
    if (!foot) return;
    if (MV.finished) {
      pr.innerHTML = '';
      // Una vez visto el resumen, solo queda salir (la jornada ya se ha jugado). Al pitido final, la sala de prensa
      // ya se ofrece al lado del resumen, para que no pase desapercibida
      const press = !MV.summary && TL.Prensa && TL.Prensa.offered(G.S, m, MV.me);
      foot.innerHTML = MV.summary ? `<button class="btn primary block" data-act="mv-close">Continuar</button>`
        : press ? `<div class="pr-offer"><button class="btn block" data-act="mv-press-now">🎤 Rueda de prensa</button><button class="btn primary block" data-act="mv-done">Ver resumen</button></div>`
        : `<button class="btn primary block" data-act="mv-done">Ver resumen</button>`;
      MV.footAt = performance.now();
      return;
    }
    pr.innerHTML = promptHtml();
    // Lo que ya ofrece la tarjeta de la decisión no se repite abajo; «Saltar» va siempre con la velocidad
    const has = k => !!pr.querySelector(`[data-act="${k}"]`), ctl = [];
    if (!has('mv-resume')) ctl.push(`<button class="btn sm ${MV.paused ? 'primary' : ''}" data-act="${MV.paused ? 'mv-resume' : 'mv-pause'}">${MV.paused ? '▶ Seguir' : '⏸ Pausa'}</button>`);
    if (!has('mv-subs')) ctl.push(`<button class="btn sm" data-act="mv-subs">Cambios ${t.subs}/${t.maxSubs}${m.subWindows(MV.me) ? ` · ${m.subWindows(MV.me)}/${E.MAX_WINDOWS} paradas` : ''}</button>`);
    if (!has('mv-tactic')) ctl.push('<button class="btn sm" data-act="mv-tactic">Táctica</button>');
    const sp = settings().speed || 1;
    foot.innerHTML = (TL.Tecnicas ? TL.Tecnicas.footHtml(m) : '') + `
      <div class="row" style="gap:6px">
        <div class="seg grow" role="group" aria-label="Mentalidad">${UI.MENT.map((x, i) =>
          `<button class="${t.mentality === i ? 'on' : ''}" data-act="mv-ment" data-m="${i}">${x}</button>`).join('')}</div>
        ${ordersBtn(m)}
      </div>
      <div class="row" style="gap:6px">
        <div class="seg grow speeds" role="group" aria-label="Velocidad">${SPEEDS.map(v =>
          `<button class="${sp === v ? 'on' : ''}" data-act="mv-speed" data-v="${v}">x${v}</button>`).join('')}</div>
        <button class="icon-btn narr-btn" data-act="mv-narr" aria-label="${narrOn() ? 'Ver el partido entero' : 'Solo narración y jugadas clave'}" title="${narrOn() ? 'Ver el partido entero' : 'Solo narración y jugadas clave'}">${narrOn() ? '🎥' : '📻'}</button>
        <button class="icon-btn" data-act="mv-settings" aria-label="Pausas automáticas" title="Pausas automáticas">⚙</button>
        <button class="icon-btn go" data-act="mv-skipmenu" aria-label="Saltar" title="Saltar">⏭</button>
      </div>
      ${ctl.length ? `<div class="btn-row ctl">${ctl.join('')}</div>` : ''}`;
  }

  // ------------------------------------------------------------ Órdenes (lo que te dan tus habilidades, js/oficio.js)
  function ordersBtn(m) {
    const L = TL.Oficio ? TL.Oficio.orders(m) : [];
    if (!L.length) return '';
    const n = L.filter(x => !x.why).length, run = m.of && m.of.lock && m.min <= m.of.lock;
    return `<button class="btn sm of-btn ${run ? 'run' : n ? 'can' : ''}" data-act="mv-orders">${TL.ic(run ? 'lock' : 'megaphone')}${run ? `${m.of.lock - m.min + 1}'` : 'Órdenes'}${!run && n ? `<i>${n}</i>` : ''}</button>`;
  }
  A['mv-orders'] = () => {
    const was = MV.paused;
    if (!was) pause('manual', null);
    const L = TL.Oficio.orders(MV.m);
    UI.sheet(UI.sheetHead('Órdenes') + `<div class="of-acts">${L.map(x => `<div class="of-act">${TL.ic(x.ic)}<span class="grow"><b>${x.n}${x.max > 1 ? ` · ${x.left} de ${x.max}` : ''}</b><small>${x.d}</small>${x.why ? `<em>${x.why}</em>` : ''}</span>
      <button class="btn sm ${x.why ? '' : 'primary'}" data-act="mv-order" data-k="${x.k}" ${x.why ? 'disabled' : ''}>Ordenar</button></div>`).join('')}</div>`,
    { onClose: () => { if (!was) resume(); else renderFoot(); } });
  };
  A['mv-order'] = b => {
    const r = TL.Oficio.order(MV.m, b.dataset.k);
    if (!r.ok) { UI.toast(r.msg, true); return; }
    if (r.ev) addEvent(r.ev);
    UI.toast(r.msg);
    if (TL.SFX && TL.SFX.whistle && b.dataset.k !== 'ens') TL.SFX.whistle(false);
    UI.closeSheet();
    renderFoot();
  };
  A['mv-solo'] = () => {
    const m = MV.m, S = G.S, t = m.teams[MV.me];
    UI.sheet(UI.sheetHead('Palabra a solas') + `<p class="note">${S.gender === 'F' ? '¿A quién te llevas aparte? Jugará la segunda parte como si fuera otra: 6 puntos más de media.' : '¿A quién te llevas aparte? Jugará la segunda parte como si fuera otro: 6 puntos más de media.'}</p>` +
      t.onPitch.filter(o => o.slot !== 'GK').sort((a, b) => S.players[b.pid].ovr - S.players[a.pid].ovr).map(o => UI.playerRow(S, S.players[o.pid], { act: 'mv-solo-do', right: enBar(m.energy(o.pid), true), sub: F.POS_ES[o.slot] })).join(''), { onClose: () => renderFoot() });
  };
  A['mv-solo-do'] = b => { const r = TL.Oficio.alone(MV.m, +b.dataset.id); UI.toast(r.msg, !r.ok); UI.closeSheet(); renderFoot(); };

  // ------------------------------------------------------------ Pestañas
  function renderTab() {
    const body = el('mv-body');
    const m = MV.m, S = G.S;
    if (MV.tab === 'feed') return;
    if (MV.tab === 'stats') {
      const n = Math.max(1, m.min);
      const poss = [Math.round(m.stats.possSum[0] / n * 100)];
      poss.push(100 - poss[0]);
      const st = m.stats;
      const rows = [['Posesión', poss[0] + '%', poss[1] + '%', poss[0], poss[1]],
        ['Tiros', st.shots[0], st.shots[1]], ['A puerta', st.onT[0], st.onT[1]], ['Córners', st.corners[0], st.corners[1]],
        ['Faltas', st.fouls[0], st.fouls[1]], ['Fueras de juego', st.offsides[0], st.offsides[1]], ['Penaltis', st.pens[0], st.pens[1]],
        ['Amarillas', st.yel[0], st.yel[1]], ['Rojas', st.red[0], st.red[1]]];
      body.innerHTML = rows.map(([k, a, b, x, y]) => {
        const va = x != null ? x : +a, vb = y != null ? y : +b;
        const tot = va + vb || 1;
        return `<div class="mstat"><span>${a}</span><div><div class="lbl">${k}</div><div class="vs"><i style="width:${va / tot * 100}%"></i><i style="width:${vb / tot * 100}%"></i></div></div><span style="text-align:right">${b}</span></div>`;
      }).join('') + scorersHtml() + `<p class="note mt center">Árbitro: ${esc(m.ref.name)} · ${m.ref.label}${m.ref.var ? ' · con VAR' : ' · sin VAR'}</p>`;
    } else {
      body.innerHTML = `<div class="grid two">${m.teams.map((t, ti) => {
        const c = S.clubs[t.club];
        const on = t.onPitch.map(o => {
          const p = S.players[o.pid], r = m.pl[o.pid];
          // Los iconos van pegados al nombre: así la barra de energía y la media quedan siempre en columna
          const ic = (r.g ? `<span title="${r.g} gol${r.g > 1 ? 'es' : ''}">${'⚽'.repeat(r.g)}</span>` : '') + (r.a ? `<span class="faint" title="Asistencia">A</span>` : '') +
            (r.y ? '<span title="Amarilla">🟨</span>' : '') + (o.hurt ? '<span title="Tocado">🚑</span>' : '');
          return `<div class="row lu-row" data-pid="${o.pid}">${UI.posB(o.slot)}<span class="grow lu-name"><span class="ellipsis">${esc(p.short)}</span>${ic ? `<span class="lu-ic">${ic}</span>` : ''}</span>${enBar(m.energy(o.pid))}<b class="num lu-ovr">${p.ovr}</b></div>`;
        }).join('');
        const bench = t.bench.map(id => `<span class="faint">${esc(S.players[id].short)}</span>`).join(', ');
        return `<div class="card"><div class="row" style="margin-bottom:6px">${UI.crest(c, 'sm')}<b class="grow ellipsis">${esc(c.name)}</b>${kitSwatch(ti)}<span class="note">${t.formation} · ${UI.MENT[t.mentality]}</span></div>
          ${on}<p class="note mt">Banquillo: ${bench || '—'}</p></div>`;
      }).join('')}</div>
      <p class="note center lu-key">⚽ goles en el partido · A asistencia · 🟨 amarilla · 🚑 tocado · <i class="lu-en"><i style="width:60%"></i></i> energía · <i class="lu-ball"></i> lleva el balón ahora</p>`;
      markBall();
    }
  }

  /** Barra de energía de un jugador en el partido (verde → amarillo → rojo). */
  function enBar(en, big) {
    const v = Math.round(en), c = v >= 70 ? 'ok' : v >= 50 ? 'mid' : 'low';
    return `<i class="lu-en ${c}${big ? ' big' : ''}" title="Energía ${v} %"><i style="width:${v}%"></i></i>${big ? '' : `<small class="lu-pct ${c}">${v}%</small>`}`;
  }
  /** Muestra de la camiseta que lleva cada equipo en el campo (para reconocer los puntitos). */
  function kitSwatch(i) {
    const k = MV.pitch && MV.pitch.colors && MV.pitch.colors[i];
    if (!k) return '';
    const a = k.c1, b = k.c2;
    const bg = {
      s: `repeating-linear-gradient(90deg, ${a} 0 3px, ${b} 3px 6px)`, h: `repeating-linear-gradient(0deg, ${a} 0 3px, ${b} 3px 6px)`,
      v: `linear-gradient(90deg, ${a} 50%, ${b} 50%)`, c: `linear-gradient(90deg, ${a} 38%, ${b} 38% 62%, ${a} 62%)`,
      x: `linear-gradient(45deg, ${a} 38%, ${b} 38% 62%, ${a} 62%)`, k: `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%) 0 0 / 7px 7px`
    }[k.p] || a;
    return `<i class="kit-sw" style="background:${bg}${k.c3 ? ';border-color:' + k.c3 : ''}" title="Camiseta de hoy"></i>`;
  }
  /** Resalta en la alineación al jugador que lleva el balón en el campo. */
  function markBall() {
    const body = el('mv-body');
    if (!body || MV.tab !== 'lineups') return;
    const own = MV.pitch && MV.pitch.ball ? MV.pitch.ball.owner : null;
    if (own === MV.lastOwner && body.querySelector('.lu-row.onball')) return;
    MV.lastOwner = own;
    body.querySelectorAll('.lu-row').forEach(r => r.classList.toggle('onball', own != null && +r.dataset.pid === own));
  }

  // ------------------------------------------------------------ Resumen: lo que decidiste desde la banda
  /** Lo que pasó en un tramo del partido, con palabras. */
  function tramo(gf, ga) {
    if (!gf && !ga) return 'no se movió el marcador';
    if (!ga) return gf === 1 ? 'marcaste uno y no encajaste' : `marcaste ${gf} y no encajaste`;
    if (!gf) return ga === 1 ? 'encajaste uno' : `encajaste ${ga}`;
    return `${gf} a favor y ${ga} en contra`;
  }
  /** La charla, los cambios, el plan y las protestas del partido, cada cosa con lo que vino después. */
  function decisionsHtml() {
    const m = MV.m, S = G.S, me = MV.me, t = m.teams[me];
    const goals = m.events.filter(e => e.type === 'goal');
    const count = f => { let gf = 0, ga = 0; for (const e of goals) if (f(e)) { if (e.team === me) gf++; else ga++; } return [gf, ga]; };
    const notes = m.lastRatings || {};
    const name = id => esc(S.players[id] ? S.players[id].short : '');
    const items = [];
    let head = '';
    // La charla del descanso y la segunda parte
    if (t.talk) {
      const [gf2, ga2] = count(e => e.min >= 46);
      const mood = t.talk.pct >= 1.5 ? 'El equipo salió enchufado' : t.talk.pct >= 0 ? 'El mensaje caló a medias' : (G.S.gender === 'F' ? 'A las jugadoras no les gustó' : 'A los jugadores no les gustó');
      const who = MV.talked ? `Charla: ${esc(E.TALKS[t.talk.kind].name)}` : m.coachOff ? 'Charla de tu ayudante' : 'Sin charla: tu ayudante pidió tranquilidad';
      items.push({ min: 45, ic: 'speech', t: who, s: `${mood}. En la segunda parte, ${tramo(gf2, ga2)}.` });
      if (MV.talked && t.fire > 0 && gf2 > ga2) head = 'La charla del descanso se notó en la segunda parte.';
      else if (MV.talked && t.fire < 0 && ga2 > gf2) head = 'La charla no caló y la segunda parte se torció.';
    }
    // Cambios: quién entró y qué hizo
    for (const e of m.events) {
      if (e.type !== 'sub' || e.team !== me || e.pid == null) continue;
      const r = m.pl[e.pid] || {}, n = notes[e.pid];
      const did = [];
      if (r.g) did.push(r.g > 1 ? `marcó ${r.g}` : 'marcó');
      if (r.a) did.push(r.a > 1 ? `dio ${r.a} goles` : 'dio un gol');
      if (r.r) did.push('vio la roja');
      const word = n == null ? '' : n >= 7.5 ? 'partidazo' : n >= 6.8 ? 'cumplió de sobra' : n >= 6 ? 'cumplió' : 'no entró en el partido';
      const mine = MV.mySubs.includes(e.pid);
      const txt = (did.length ? did.join(' y ') : word ? word : '') + (mine ? '' : (did.length || word ? '. ' : '') + 'Lo hizo tu ayudante');
      items.push({ min: e.min, add: e.add, ic: 'sub', t: `Entra ${name(e.pid)} por ${name(e.pid2)}`, s: txt.charAt(0).toUpperCase() + txt.slice(1) + '.' });
      if (!head && mine && (r.g || r.a)) head = `${name(e.pid)} salió del banquillo y ${r.g ? 'marcó' : 'dio un gol'}.`;
    }
    // Sistema y mentalidad: cada cambio, con lo que pasó hasta el siguiente
    const steps = [];
    let pf = t.start.formation, pm = t.start.mentality;
    for (const [min, f, ment] of t.log) {
      const last = steps[steps.length - 1];
      const st = last && last.min === min ? last : { min, f0: pf, m0: pm };
      if (st !== last) steps.push(st);
      if (f) pf = f;
      pm = ment;
      st.f = pf; st.m = pm;
    }
    const real = steps.filter(x => x.f !== x.f0 || x.m !== x.m0);
    real.forEach((x, k) => {
      const to = k + 1 < real.length ? real[k + 1].min : 999;
      const [gf, ga] = count(e => e.min > x.min && e.min <= to);
      const what = [x.f !== x.f0 ? `pasas a ${x.f}` : '', x.m !== x.m0 ? `mentalidad ${UI.MENT[x.m].toLowerCase()}` : ''].filter(Boolean).join(' y ');
      items.push({ min: x.min, ic: 'clipboard', t: what.charAt(0).toUpperCase() + what.slice(1), s: `Desde ahí${k + 1 < real.length ? ' hasta el siguiente cambio' : ''}, ${tramo(gf, ga)}.` });
    });
    // Protestas al árbitro
    for (const p of m.protests || []) {
      items.push({ min: p.min, ic: 'megaphone', t: `Reclamas ${esc(p.what)}`, s: p.card === 'red' ? 'Te mandaron a la grada.' : p.card ? 'Te costó una amarilla.' : p.right ? 'Tenías razón: el árbitro tomó nota.' : 'No tenías razón: el cuarto árbitro te pidió calma.' });
    }
    items.sort((a, b) => a.min - b.min || (a.add || 0) - (b.add || 0));
    const mine = MV.talked || MV.mySubs.length || real.length || (m.protests || []).length;
    const none = items.length ? 'No tocaste nada desde la banda: lo que ves lo decidió tu ayudante.' : 'No tocaste nada desde la banda: el equipo jugó el partido tal como salió.';
    const body = (mine ? '' : `<p class="note mvb-none">${none}</p>`) +
      items.map(x => `<div class="mvb-row"><span class="num faint">${mm(x)}'</span><span class="mvb-ic">${TL.ic(x.ic)}</span><div class="grow"><b>${x.t}</b><small>${x.s}</small></div></div>`).join('');
    return `<div class="card mt mvb"><div class="group-title">Desde la banda</div>${head ? `<p class="mvb-head">${head}</p>` : ''}${body}</div>`;
  }

  function scorersHtml() {
    const m = MV.m, S = G.S;
    const goals = m.events.filter(e => e.type === 'goal');
    if (!goals.length) return '';
    return `<div class="card mt">${goals.map(e =>
      `<div class="sc-row"><span class="num faint">${mm(e)}'</span><span>${e.kind === 'pen' ? '🎯' : e.og ? '↩️' : '⚽'}</span>
       <b>${esc(S.players[e.pid].short)}</b>${e.og ? ' <span class="note">(p.p.)</span>' : ''}<span class="note">${esc(S.clubs[m.teams[e.team].club].code)}${e.kind === 'pen' ? ' · penalti' : e.kind === 'fk' ? ' · falta directa' : ''}${e.pid2 != null ? ' · asist. ' + esc(S.players[e.pid2].short) : ''}</span></div>`).join('')}</div>`;
  }

  A['mv-tab'] = b => {
    MV.tab = b.dataset.k;
    document.querySelectorAll('#mv-tabs button').forEach(x => x.classList.toggle('on', x === b));
    if (MV.tab === 'feed') {
      el('mv-body').innerHTML = '<div id="mv-feed"></div>';
      const feed = el('mv-feed');
      for (const it of MV.log.slice(-180)) {
        if (it.kind === 'ev') addEvent(it.e, true);
        else if (it.kind === 'play') feed.prepend(playEl(it.q));
        else addNote(it.text, it.team, true, it.min);
      }
    } else renderTab();
  };

  // ------------------------------------------------------------ Controles
  A['mv-ment'] = b => {
    MV.m.setMentality(MV.me, +b.dataset.m);
    UI.toast(`Mentalidad: ${UI.MENT[+b.dataset.m]}`);
    if (MV.prompt && MV.prompt.reason !== 'ht') { resume(); return; }
    renderFoot();
  };
  // ------------------------------------------------------------ Reclamar al árbitro
  // Tras una decisión en tu contra que se puede discutir, tu impresión (sin números: palabras y una barrita)
  // durante unos segundos y la opción de reclamar al cuarto árbitro. Tu impresión acierta más con «Ojo arbitral»,
  // pero nunca siempre. Reclamar no cambia la decisión (eso solo lo hace el VAR): si tenías razón, el árbitro te
  // «debe una» (algo más blando con los tuyos en la siguiente); si no, te la juegas a una amarilla por protestar.
  /** ¿Decisión en tu contra y discutible? Devuelve qué es y la probabilidad de que el árbitro acierte. */
  function judge(e, me) {
    const t = e.type, k = e.kind || '';
    if (t === 'foul' && e.team === me && (e.hard || k === 'hand')) return { p: 0.84, what: 'la falta' };
    if (t === 'yellow' && e.team === me) return { p: ['dive', 'distance', 'dissent', 'time'].includes(k) ? 0.92 : ['high', 'late', 'elbow'].includes(k) ? 0.85 : 0.7, what: 'la amarilla' };
    if (t === 'red' && e.team === me) return { p: e.second ? 0.72 : ({ high: 0.86, elbow: 0.85, late: 0.8, dogso: 0.8 }[k] || 0.66), what: 'la roja' };
    if (t === 'pen' && e.team !== me && e.team >= 0) return { p: k === 'dive' ? 0.12 : 0.78, what: 'el penalti' };
    if (t === 'refmiss' && e.team === me) return { p: 0.1, what: 'el penalti que no pita' };
    if (t === 'offside' && e.team === me) return { p: 0.9, what: 'el fuera de juego' };
    if (t === 'disallowed' && e.team === me) return { p: e.viaVar ? 0.95 : 0.75, what: 'el gol anulado' };
    return null;
  }
  const READS = [[0.78, 'Bien pitada', 4], [0.58, 'Parece justa', 3], [0.42, 'Dudosa', 2], [0.22, 'Yo no la pito', 1], [-1, '¡Se la ha inventado!', 0]];
  /** Lo que te parece desde el banquillo: entre lo probable y lo que ha pasado de verdad, con algo de ruido. */
  function perceive(p, truth) {
    const k = TL.Manager ? TL.Manager.lvl(G.S, 'arb1') : 0;
    if (k >= 3) return truth ? { v: 0.95, word: 'Bien pitada, seguro', lvl: 4 } : { v: 0.05, word: 'Ha fallado, seguro', lvl: 0 };   // te avisan desde el monitor
    const w = 0.3 + 0.2 * k, sd = 0.18 - 0.03 * k;
    const g = (Math.random() + Math.random() + Math.random() - 1.5) / 0.5 * sd;   // ruido casi normal
    const v = U.clamp(p + ((truth ? 0.95 : 0.05) - p) * w + g, 0, 1);
    const r = READS.find(x => v >= x[0]);
    return { v, word: r[1], lvl: r[2] };
  }
  function refCall(e) {
    const m = MV.m;
    if (!m || MV.skip || !m.live || m.coachOff || MV.finished) return;
    const J = judge(e, MV.me);
    if (!J) return;
    if (e._truth == null) e._truth = Math.random() < J.p;
    MV.refCall = { e, what: J.what, truth: e._truth, read: perceive(J.p, e._truth), done: false };
    renderRefCall();
    clearTimeout(MV.refTimer);
    MV.refTimer = setTimeout(() => { MV.refCall = null; renderRefCall(); }, 7500);
  }
  function renderRefCall() {
    const box = document.querySelector('#match .pitch-box');
    if (!box) return;
    let d = el('mv-ref');
    const R = MV.refCall;
    if (!R) { if (d) d.classList.remove('on'); return; }
    if (!d) { d = document.createElement('div'); d.id = 'mv-ref'; d.className = 'ref-call'; box.appendChild(d); }
    const segs = [0, 1, 2, 3, 4].map(q => `<i class="${q <= R.read.lvl ? 'on' : ''}"></i>`).join('');
    d.title = `Tu lectura de ${R.what}`;
    d.innerHTML = `<span class="rc-m lv${R.read.lvl}">${segs}</span><span class="rc-w lv${R.read.lvl}">${R.read.word}</span>` +
      (R.done ? '' : `<button class="btn sm" data-act="mv-protest">Reclamar</button>`);
    void d.offsetWidth; d.classList.add('on');
  }
  A['mv-protest'] = () => {
    const R = MV.refCall, m = MV.m, me = MV.me;
    if (!R || R.done || !m || m.coachOff) return;
    R.done = true;
    const dip = TL.Manager ? TL.Manager.lvl(G.S, 'arb2') : 0;
    // La paciencia del árbitro se recupera poco a poco
    MV.refAnnoy = Math.max(0, (MV.refAnnoy || 0) - Math.max(0, m.min - (MV.refAnnoyMin || 0)) / 15 * 0.5); MV.refAnnoyMin = m.min;
    let pc = (R.truth ? 0.28 : 0.07) + 0.12 * MV.refAnnoy;
    if (m.ref && m.ref.strict > 1.1) pc *= 1.2;
    // Los árbitros también leen la prensa: tu fama (la personalidad con mote) llega antes que tú a la banda
    const PE = TL.Persona, S = G.S;
    const fameBad = PE && PE.is(S, ['bocazas', 'lloron', 'conspiranoico', 'polemista'], 2);
    const fameGood = PE && PE.is(S, ['curante', 'leyenda'], 2);
    if (fameBad) pc *= 1.35; else if (fameGood) pc *= 0.75;
    pc = U.clamp(pc, 0.02, 0.75);
    // «Mano izquierda»: las primeras protestas de cada partido no cuestan tarjeta
    const nP = (m.protests || []).length, free = nP < (dip >= 2 ? 3 : dip);
    if (free) { pc = 0; if (TL.Oficio) TL.Oficio.note(S, 'arb2', 0, `Reclamaste ${R.what} sin que te costara tarjeta.`); }
    MV.refAnnoy += (R.truth ? 1.5 : 1) * (free ? 0.5 : 1) * (fameBad ? 1.3 : fameGood ? 0.8 : 1);
    // Tu entrenador sale a la banda a protestar
    const P = MV.pitch, c = P && P.coaches && P.coaches[me];
    if (c) { c.state = 'wave'; c.until = P.t + 2.4; c.goTo = { x: c.base, y: -0.4 }; setTimeout(() => { if (c) c.goTo = null; }, 2600); }
    let text, card = null;
    if (Math.random() < pc) {
      MV.coachY = (MV.coachY || 0) + 1;
      if (MV.coachY >= 2) {
        card = 'red'; m.coachOff = true; m.incidents.push({ type: 'coachRed', team: me, min: m.min });
        text = 'Segunda amarilla por protestar: el árbitro te manda a la grada. Los cambios y la charla, para tu ayudante.';
      } else { card = 'yellow'; text = `Amarilla para ti por protestar ${R.what}.`; }
    } else if (!R.truth) {
      m.owed = { team: me, until: m.min + 15 };
      if (TL.Manager && TL.Manager.lvl(S, 'ks_arb')) m.pocket = true;   // «Respeto arbitral»: la siguiente tarjeta, en el bolsillo
      text = `Reclamas ${R.what} en la banda. La grada se pone de tu parte y el árbitro toma nota.`;
    } else text = `Reclamas ${R.what}, pero el cuarto árbitro te pide calma.`;
    if (!card && fameBad && Math.random() < 0.5) text += ` El árbitro ni te mira: «${PE.nickname(S) || 'usted'}, otra vez no».`;
    if (!card && fameGood && Math.random() < 0.4) text += ' Viniendo de ti, el árbitro al menos escucha.';
    // Tu sello: Trinchera. Reclamar enciende la grada y el equipo aprieta unos minutos
    if (card !== 'red' && TL.Manager && TL.Manager.lvl(S, 'se_trinchera')) {
      const T = m.teams[me];
      if (!T.surge || T.surge.until < m.min + 8) T.surge = { until: m.min + 8, k: 1.03 };
      T.push = Math.max(T.push || 0, m.min + 8); m._str = null;
      text += ' La grada se viene arriba contigo y el equipo aprieta.';
    }
    (m.protests || (m.protests = [])).push({ min: m.min, what: R.what, right: !R.truth, card });   // para la rueda de prensa
    if (TL.Persona) TL.Persona.signal(G.S, R.truth ? { protesta: 1, protesta_mal: 1 } : 'protesta');
    if (card && P && P.ref) { P.ref.state = 'card'; P.ref.card = card; P.ref.until = P.t + 1.6; }
    addEvent({ min: m.min, add: m.extra, type: card === 'red' ? 'coachRed' : card ? 'coachYellow' : 'protest', team: me, text });
    clearTimeout(MV.refTimer);
    MV.refCall = null; renderRefCall();
  };

  A['mv-pause'] = () => pause('manual', null);
  A['mv-resume'] = () => {
    const m = MV.m;
    if (m.min === 45 && !m.teams[MV.me].talk) m.teamTalk(MV.me, 'calm');
    resume();
  };
  A['mv-speed'] = b => { settings().speed = +b.dataset.v; if (MV.pitch) MV.pitch.speed = +b.dataset.v; renderFoot(); schedule(); };
  A['mv-talk'] = b => {
    const r = MV.m.teamTalk(MV.me, b.dataset.k);
    if (r) MV.talked = true;
    const last = MV.m.events[MV.m.events.length - 1];
    if (last && last.type === 'talk') addEvent(last);
    if (r) UI.toast(r.mood.charAt(0).toUpperCase() + r.mood.slice(1));
    renderFoot();
  };

  /** Campo minimizado: ventana flotante que se arrastra y se pega al borde más cercano. */
  const PIP_W = [0.44, 0.66]; // ancho relativo al de la pantalla (pequeño / grande)
  function pipBox() { const r = el('match'); return r && r.querySelector('.pitch-box'); }
  function pipWidth() {
    const big = settings().pipBig ? 1 : 0;
    return Math.round(Math.min(innerWidth * PIP_W[big], big ? 420 : 270));
  }
  function placePip(x, y, snap) {
    const box = pipBox();
    if (!box) return;
    const w = pipWidth(), h = Math.round(w * 85 / 117);
    const m = 8, top0 = (el('match').querySelector('.mh') || { getBoundingClientRect: () => ({ bottom: 60 }) }).getBoundingClientRect().bottom;
    const foot = el('match').querySelector('.mfoot');
    const bottom = foot ? foot.getBoundingClientRect().top : innerHeight;
    if (x == null) { x = innerWidth - w - m; y = bottom - h - m; }
    if (snap) x = x + w / 2 < innerWidth / 2 ? m : innerWidth - w - m;
    x = Math.max(m, Math.min(innerWidth - w - m, x));
    y = Math.max(top0 + m, Math.min(Math.max(top0 + m, bottom - h - m), y));
    box.style.setProperty('--pw', w + 'px');
    box.style.setProperty('--px', x + 'px');
    box.style.setProperty('--py', y + 'px');
    settings().pip = { x: x / innerWidth, y: y / innerHeight };
  }
  function setMini(on) {
    const root = el('match');
    if (!root) return;
    root.classList.toggle('mini', on);
    if (on) {
      const p = settings().pip;
      placePip(p ? p.x * innerWidth : null, p ? p.y * innerHeight : null, true);
    }
    requestAnimationFrame(() => MV.pitch && MV.pitch.resize());
  }
  /** Arrastrar la ventana con el dedo o el ratón. */
  function setupPip() {
    const box = pipBox();
    if (!box) return;
    let drag = null;
    box.addEventListener('pointerdown', e => {
      if (!el('match').classList.contains('mini')) return;
      const r = box.getBoundingClientRect();
      drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false };
    });
    box.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
      if (!drag.moved) { try { box.setPointerCapture(e.pointerId); } catch (err) { /* nada */ } }
      drag.moved = true;
      box.classList.add('dragging');
      placePip(e.clientX - drag.dx, e.clientY - drag.dy, false);
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      box.classList.remove('dragging');
      if (drag.moved) {
        MV.pipDragged = true; // que el clic al soltar no cuente como pulsar un botón
        setTimeout(() => { MV.pipDragged = false; }, 60);
        const r = box.getBoundingClientRect();
        placePip(r.left, r.top, true);
      }
      drag = null;
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => {
      if (el('match') && TL.Gel) TL.Gel.fit([...el('match').querySelectorAll('.score .t b')], 10);
      if (el('match') && el('match').classList.contains('mini')) { const r = pipBox().getBoundingClientRect(); placePip(r.left, r.top, true); MV.pitch && MV.pitch.resize(); }
    });
  }
  A['mv-narr'] = () => { const on = !narrOn(); settings().narr = on; setNarr(on); renderFoot(); G.save(); UI.toast(on ? 'Partido narrado: verás las jugadas clave.' : 'Partido completo en el campo.'); };
  const CAMS = [[1, 'Campo entero'], [1.8, 'Cámara TV'], [2.6, 'Cerca']];
  function camLabel() { const l = el('mv-cam-l'); if (l && MV.pitch) { const z = MV.pitch.zoom || 1; l.textContent = z < 1.3 ? '🎥 Campo' : z < 2.2 ? '🎥 TV' : '🎥 Cerca'; } }
  A['mv-cam'] = () => {
    if (!MV.pitch || MV.pipDragged) return;
    const z = MV.pitch.zoom || 1, k = CAMS.findIndex(c => c[0] > z + 0.05);
    const nx = CAMS[k < 0 ? 0 : k];
    MV.pitch.setZoom(nx[0]); UI.toast(nx[1]);
  };
  // Prueba del tiempo (?test): alterna todos los tiempos en directo para verlos
  function testMode() { try { return /[?&](test|tiempo)\b/.test(location.search); } catch (e) { return false; } }
  A['mv-wx'] = b => {
    const T = TL.Weather.TYPES, cur = (MV.pitch && MV.pitch.st.weather) || 'despejado', nx = T[(T.indexOf(cur) + 1) % T.length];
    if (MV.pitch) MV.pitch.setWeather(nx);
    MV.m.weather = nx; MV.m.wfx = TL.Weather.fx(nx);
    if (b) b.textContent = TL.Weather.ICON[nx];
    UI.toast(`${TL.Weather.ICON[nx]} ${TL.Weather.NAMES[nx]}`);
  };
  A['mv-crt'] = () => { if (MV.pipDragged) return; const on = !crtOn(); try { localStorage.setItem('touchline.crt', on ? '1' : '0'); } catch (e) { /* nada */ } el('match').classList.toggle('crt', on); };
  A['mv-mini'] = () => { if (MV.pipDragged) return; const on = !el('match').classList.contains('mini'); settings().mini = on; setMini(on); };
  A['mv-pip-size'] = () => {
    if (MV.pipDragged) return;
    settings().pipBig = !settings().pipBig;
    const r = pipBox().getBoundingClientRect();
    placePip(r.left, r.top, true);
    requestAnimationFrame(() => MV.pitch && MV.pitch.resize());
  };

  A['mv-skipmenu'] = () => {
    const m = MV.m;
    pause(null, null);
    const opts = [['event', 'Hasta el próximo momento clave']];
    if (m.min < 45) opts.push(['ht', 'Hasta el descanso']);
    if (m.min < 60) opts.push(['60', 'Hasta el minuto 60']);
    if (m.min < 75) opts.push(['75', 'Hasta el minuto 75']);
    if (m.min < 85) opts.push(['85', 'Hasta el minuto 85']);
    opts.push(['end', 'Hasta el final (sin pausas)']);
    UI.sheet(UI.sheetHead('Saltar') + `<div class="col">${opts.map(([k, l]) =>
      `<button class="btn block" data-act="mv-skip" data-k="${k}">${l}</button>`).join('')}</div>
      <p class="note mt">El partido se simula al instante y se detiene en el punto elegido o en el primer momento clave (goles, rojas, lesiones, penaltis, VAR…) según tus pausas automáticas.</p>`,
    { onClose: () => { if (!MV.skip && !MV.finished) renderFoot(); } });
  };
  A['mv-skip'] = b => {
    const k = b.dataset.k, m = MV.m;
    UI.closeSheet();
    if (k === 'end') {
      clearTimeout(MV.timer);
      // Lo que queda se juega con el motor por minutos (sin campo): si se quedara en «en vivo», nadie tiraría
      m.live = false; m.livePoss = null; m.userAway = true; m.toEnd = true;
      if (MV.pitch) MV.pitch.live = false;
      MV.ffwd = true;   // a toda velocidad: nadie comenta jugadas que no has visto
      while (!m.done) {
        const evs = m.step();
        stepEvents(evs, true);
        if (m.htDone && !MV.htDone) { MV.htDone = true; m.teamTalk(MV.me, 'calm'); }
      }
      MV.htDone = true; MV.ffwd = false;
      onFinal();
      if (MV.tab !== 'feed') renderTab();
      return;
    }
    MV.skip = k === 'event' ? { type: 'event' } : { type: 'min', min: k === 'ht' ? 45 : +k };
    if (k === 'ht') MV.skip = { type: 'min', min: 45 };
    MV.paused = false; MV.prompt = null;
    if (MV.pitch) MV.pitch.hold = false;
    renderFoot();
    schedule(0);
  };

  A['mv-settings'] = () => {
    const wasPaused = MV.paused;
    pause(MV.prompt ? MV.prompt.reason : null, MV.prompt ? MV.prompt.ev : null);
    const P = settings().pause;
    UI.sheet(UI.sheetHead('Pausas automáticas') + `<p class="note">El partido se detiene en estos momentos para que puedas decidir.</p>
      ${Object.entries(PAUSE_LABEL).map(([k, l]) => `<label class="row between toggle"><span>${l}</span>
        <input type="checkbox" data-change="mv-pausecfg" data-k="${k}" ${P[k] ? 'checked' : ''}></label>`).join('')}`,
    { onClose: () => { if (!wasPaused) resume(); else renderFoot(); } });
  };
  UI.changes['mv-pausecfg'] = c => { settings().pause[c.dataset.k] = c.checked; G.save(); };

  // Táctica en pleno partido
  A['mv-tactic'] = () => {
    const wasPaused = MV.paused;
    if (!MV.paused) pause('manual', null);
    tacticSheet(wasPaused);
  };
  function tacticSheet(wasPaused) {
    const t = MV.m.teams[MV.me];
    const reorg = t.reorg && MV.m.min < t.reorg;
    UI.sheet(UI.sheetHead('Táctica') + `<div class="group-title">Sistema (${t.onPitch.length} en el campo)</div>
      <p class="note">${MV.m.atHalfTime() || MV.m.min === 0 ? 'En el descanso hay tiempo de explicarlo: cambiar de sistema no tiene coste.' : TL.Oficio && TL.Oficio.lv(MV.m.S, 'tac1') ? 'Con tu pizarra, cambiar de sistema en pleno juego no desordena al equipo.' : `Cambiar de sistema en pleno juego desordena al equipo unos ${E.REORG_MIN} minutos (rinde algo menos mientras se recoloca).`}${reorg ? ` <b>Ahora mismo se están recolocando (hasta el ${t.reorg}').</b>` : ''}</p>
      <div class="chips wrap" style="flex-wrap:wrap">${Object.keys(E.FORMATIONS).map(f =>
        `<button class="chip ${t.formation === f ? 'on' : ''}" data-act="mv-form" data-f="${f}">${f}</button>`).join('')}</div>
      <div class="group-title">Mentalidad</div>
      <div class="seg">${UI.MENT.map((x, i) => `<button class="${t.mentality === i ? 'on' : ''}" data-act="mv-ment2" data-m="${i}">${x}</button>`).join('')}</div>
      ${TL.Plan ? `<div class="group-title">Plan de juego</div><div class="pl-card">${TL.Plan.liveHtml(MV.m, MV.me)}</div>` : ''}
      <div class="group-title">En el campo</div>
      ${t.onPitch.map(o => { const p = G.S.players[o.pid]; return `<div class="row" style="padding:5px 0">${UI.posB(o.slot)}<span class="grow">${esc(p.name)}</span><span class="note">${TL.Feel.posFit(G.S, E.fit(p, o.slot)).word}</span></div>`; }).join('')}
      <button class="btn primary block mt" data-act="close-sheet">Listo</button>`,
    { onClose: () => { if (!wasPaused) resume(); else renderFoot(); } });
    MV.tacticWasPaused = wasPaused;
  }
  A['mv-form'] = b => {
    if (MV.m.changeFormation(MV.me, b.dataset.f)) {
      const last = MV.m.events[MV.m.events.length - 1];
      if (last && last.type === 'tactic') addEvent(last);
    }
    tacticSheet(MV.tacticWasPaused);
    if (MV.tab !== 'feed') renderTab();
  };
  A['mv-plan'] = b => { if (TL.Plan.change(MV.m, MV.me, b.dataset.k, b.dataset.v)) tacticSheet(MV.tacticWasPaused); };
  A['mv-ment2'] = b => { MV.m.setMentality(MV.me, +b.dataset.m); tacticSheet(MV.tacticWasPaused); };

  // Cambios
  A['mv-subs'] = b => {
    const wasPaused = MV.paused;
    if (!MV.paused) pause(MV.prompt ? MV.prompt.reason : 'manual', MV.prompt ? MV.prompt.ev : null);
    // Desde el aviso de lesión, el que sale es el lesionado (solo falta elegir quién entra)
    const out = b && b.dataset && b.dataset.out != null ? +b.dataset.out : null;
    MV.subOut = out != null && MV.m.teams[MV.me].onPitch.some(o => o.pid === out) ? out : null;
    MV.subWasPaused = wasPaused;
    subSheet();
  };
  function subSheet() {
    const m = MV.m, S = G.S, t = m.teams[MV.me];
    const done = () => { if (!MV.subWasPaused) resume(); else renderFoot(); };
    const left = t.maxSubs - t.subs, ht = m.atHalfTime(), wins = m.subWindows(MV.me), open = (t.wins || []).includes(m.min);
    const fem = S.gender === 'F';
    let html = UI.sheetHead(`Cambios (${left} restantes)`);
    // Como en el fútbol real: 5 cambios en 3 paradas como mucho (los del descanso no cuentan); el que sale ya no vuelve
    const rule = ht ? 'Descanso: estos cambios no gastan ninguna de tus 3 paradas.'
      : open ? `Esta parada ya está abierta: puedes hacer más cambios ahora sin gastar otra (${wins}/${E.MAX_WINDOWS} paradas usadas).`
        : `Paradas para cambios: ${wins}/${E.MAX_WINDOWS} usadas. Haz varios cambios a la vez para no gastarlas. Quien sale ya no puede volver.`;
    if (m.coachOff) html += '<div class="empty">Estás en la grada: los cambios los hace tu ayudante.</div>';
    else if (!left) html += '<div class="empty">Ya has hecho todos los cambios.</div>';
    else if (!m.canSubNow(MV.me)) html += `<div class="empty">Ya has usado tus ${E.MAX_WINDOWS} paradas para cambios.${m.min < 45 ? ' Podrás hacer los que te quedan en el descanso.' : ''}</div>`;
    else if (MV.subOut == null) {
      html += `<p class="note sub-rule">${rule}</p>`;
      html += `<p class="note">¿Quién sale? ${fem ? 'Las lesionadas y las más cansadas' : 'Los lesionados y los más cansados'}, primero.</p>` + t.onPitch.slice().sort((a, b) => (b.hurt ? 1 : 0) - (a.hurt ? 1 : 0) || m.energy(a.pid) - m.energy(b.pid)).map(o => {
        const p = S.players[o.pid], r = m.pl[o.pid];
        return UI.playerRow(S, p, { act: 'mv-sub-out', right: enBar(m.energy(o.pid), true), sub: `${F.POS_ES[o.slot]} · energía ${Math.round(m.energy(o.pid))} %${o.hurt ? ` · 🚑 ${fem ? 'lesionada' : 'lesionado'}` : ''}${r && r.y ? ` · 🟨 ${fem ? 'amonestada' : 'amonestado'}` : ''}` });
      }).join('');
    } else {
      const o = t.onPitch.find(x => x.pid === MV.subOut);
      html += `<p class="note">Sale ${esc(S.players[MV.subOut].short)} (${F.POS_ES[o.slot]})${o.hurt ? ` · 🚑 ${fem ? 'lesionada' : 'lesionado'}` : ''}. ¿Quién entra? <button class="btn sm ghost" data-act="mv-sub-other">Que salga ${fem ? 'otra' : 'otro'}</button></p>` +
        (t.bench.length ? t.bench.map(id => S.players[id]).sort((a, b) => E.eff(b, o.slot) - E.eff(a, o.slot)).map(p =>
          UI.playerRow(S, p, { act: 'mv-sub-in', right: enBar(p.fit, true), sub: `${TL.Feel.posFit(S, E.fit(p, o.slot)).word} · energía ${Math.round(p.fit)} %` })).join('')
          : '<div class="empty">No quedan suplentes.</div>');
    }
    UI.sheet(html, { onClose: done });
  }
  A['mv-sub-out'] = b => { MV.subOut = +b.dataset.id; subSheet(); };
  A['mv-sub-other'] = () => { MV.subOut = null; subSheet(); };
  A['mv-sub-in'] = b => {
    const m = MV.m;
    const ok = m.substitute(MV.me, MV.subOut, +b.dataset.id);
    if (ok) MV.mySubs.push(+b.dataset.id);
    const last = m.events[m.events.length - 1];
    if (ok && last && last.type === 'sub') addEvent(last);
    MV.subOut = null;
    if (MV.prompt && (MV.prompt.reason === 'injMine' || MV.prompt.reason === 'aviso')) MV.prompt = MV.prompt.reason === 'aviso' ? MV.prompt : { reason: 'manual' };
    UI.closeSheet();
    if (MV.tab !== 'feed') renderTab();
  };

  // ------------------------------------------------------------ Final
  A['mv-done'] = () => {
    const m = MV.m, S = G.S;
    if (!m || MV.summary) return;
    MV.summary = true;
    MV.shown = m.score.slice();
    G.completeRound(m);
    // En el resumen manda la lectura: fuera el campo y la radio
    const root = el('match'); if (root) root.classList.add('over');
    updateHead();
    const cp = m.cup;
    const res = cp ? [m.teams[0].club, m.teams[1].club, m.score[0], m.score[1]] : S.fixtures[S.week - 1].find(x => x[0] === S.user || x[1] === S.user);
    const t = m.teams[MV.me];
    const rated = Object.keys(m.pl).map(Number).filter(id => m.pl[id].team === MV.me);
    const notes = m.lastRatings || {};
    const rows = rated.map(id => [id, notes[id]]).sort((a, b) => (b[1] || 0) - (a[1] || 0));
    const mom = m.mom;
    const L = W.userLeague(S);
    const body = el('mv-body');
    const letter = UI.resultLetter(S, res);
    const inc = (m.incidents || []).length;
    if (letter === 'V') { TL.FX.confetti(); TL.SFX.ovation(1.2); }
    else if (letter === 'D') TL.SFX.groan();
    body.innerHTML = `<div class="card center" style="margin-bottom:12px"><div style="font-family:var(--font-c);font-weight:800;font-size:28px;color:${letter === 'V' ? 'var(--accent2)' : letter === 'D' ? 'var(--danger)' : 'var(--muted)'}">
        ${letter === 'V' ? 'Victoria' : letter === 'D' ? 'Derrota' : 'Empate'}</div>
        ${mom != null ? `<p class="note" style="margin:6px 0 0">MVP: <b>${esc(S.players[mom].name)}</b> (${esc(S.clubs[m.teams[m.pl[mom].team].club].name)})</p>` : ''}
        ${inc ? `<p class="note bad" style="margin:6px 0 0">El partido deja ${inc} incidente${inc > 1 ? 's' : ''}: revisa las noticias y el buzón.</p>` : ''}</div>
      ${scorersHtml()}
      ${decisionsHtml()}
      <div class="mt">${UI.reviewCard(S, 0)}</div>
      <div class="card mt" style="padding:8px 10px"><div class="group-title">Notas · ${esc(S.clubs[t.club].name)}</div>
        ${rows.map(([id, r]) => {
          const p = S.players[id], rec = m.pl[id];
          return `<div class="row" style="padding:6px 0;border-bottom:1px solid rgb(255 255 255 / .04)">${UI.posB(rec.slot)}<span class="grow ellipsis">${esc(p.name)}</span>
            ${rec.g ? '⚽'.repeat(rec.g) : ''}${rec.a ? '🅰️' : ''}${rec.y ? '🟨' : ''}${rec.r ? '🟥' : ''}${p.inj > 0 ? '🚑' : ''}
            <span class="rating ${r >= 7.5 ? 'hi' : r < 6 ? 'lo' : ''}">${r != null ? r.toFixed(1) : '—'}</span></div>`;
        }).join('')}</div>
      ${cp ? `<div class="card mt" style="padding:6px 10px"><div class="group-title">${cp.cup.icon} ${esc(cp.cup.name)} · ${esc(cp.round)}</div>
        ${(r => (r.group || r.league ? r.ties.filter(x => x.md === cp.md.leg) : r.ties))(cp.cup.rounds[cp.md.r]).map(x => UI.tieHtml(S, cp.cup, x, cp.cup.rounds[cp.md.r])).join('')}</div>`
        : `<div class="card mt" style="padding:6px 10px"><div class="group-title">${esc(L.name)} · Jornada ${S.week}</div>
        ${S.fixtures[S.week - 1].map(x => UI.fixtureHtml(S, x)).join('')}</div>`}`;
    UI.mountFaces(body);
    el('mv-prompt').innerHTML = '';
    // Rueda de prensa: tras los partidos que dan que hablar, siempre; si no, a veces
    const press = TL.Prensa && TL.Prensa.offered(S, m, MV.me);
    MV.press = press ? 'pending' : null;
    const deleg = press && TL.Prensa.canDelegate(S);
    // Con la prensa pendiente, lo que brilla es la sala (abajo, donde estaba «Ver resumen»); irse sin hablar queda discreto
    el('mv-foot').innerHTML = press ? `<p class="pr-wait">La sala de prensa te espera. Si te vas sin pasar, lo notarán.</p>
      <div class="pr-alt"><button class="btn ghost pr-leave" data-act="mv-close">Irte sin hablar</button>${deleg ? '<button class="btn ghost" data-act="mv-delegate">Mandar al portavoz</button>' : ''}</div>
      <button class="btn primary block" data-act="mv-press">🎤 Rueda de prensa</button>`
      : `<button class="btn primary block" data-act="mv-close">Continuar</button>`;
    // «Continuar» cae justo donde estaba «Ver resumen»: un doble toque no debe saltarse la prensa
    MV.footAt = performance.now();
    document.querySelectorAll('#mv-tabs button').forEach(x => { x.disabled = true; x.classList.remove('on'); });
  };
  const footContinue = (note = '') => { el('mv-foot').innerHTML = note + `<button class="btn primary block" data-act="mv-close">Continuar</button>`; MV.footAt = performance.now(); };
  A['mv-press'] = b => {
    if (!MV.m || !TL.Prensa) return;
    MV.press = 'done';
    footContinue();
    TL.Prensa.open(G.S, MV.m, MV.me, null);
  };
  // Desde el pitido final: primero se cierra la jornada (resumen) y se entra directamente en la sala
  A['mv-press-now'] = () => {
    if (!MV.m || !TL.Prensa) return;
    A['mv-done']();
    if (MV.press === 'pending') A['mv-press']();
  };
  A['mv-delegate'] = () => {
    if (!MV.m || !TL.Prensa) return;
    MV.press = 'done';
    footContinue(`<p class="pr-wait">${U.esc(TL.Prensa.skip(G.S, MV.m, MV.me))}</p>`);
  };
  A['mv-close'] = () => {
    if (MV.footAt && performance.now() - MV.footAt < 650) return;
    if (MV.press === 'pending' && TL.Prensa && MV.m) { MV.press = 'done'; UI.toast && UI.toast(TL.Prensa.skip(G.S, MV.m, MV.me)); }
    clearTimeout(MV.timer);
    clearInterval(MV.ballTimer);
    if (MV.pitch) { MV.pitch.destroy(); MV.pitch = null; }
    TL.SFX.stopCrowd();
    UI.Music.duck(false);
    const r = el('match');
    if (r) r.remove();
    document.body.style.overflow = '';
    MV.m = null;
    UI.tab = 'home';
    UI.render(false);
    UI.celebrate(G.S);
    if (TL.Balls) setTimeout(() => TL.Balls.explain(), 1800);
  };

  // Antes de los partidos grandes, la rueda de prensa previa (js/prensa.js); luego, al campo
  const withPreview = f => () => (TL.Prensa && TL.Prensa.preview ? TL.Prensa.preview(G.S, f) : f());
  A['play-live'] = () => (UI.advance ? UI.advance(withPreview(open)) : withPreview(open)());
  TL.MatchView = { open, MV, pause, resume, renderFoot, addEvent, _tick: () => tick(), _soulPop: soulPop };   // _tick: solo para las pruebas automáticas
})();
