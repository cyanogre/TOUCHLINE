/* TOUCHLINE — la gente del club: para que no solo hable el Profe.
 *
 * Seis personas (y tu capitán o capitana) con cara, voz y vida propia: Vera la utillera, don Evaristo el presidente, Noa
 * la analista, Anselmo el jardinero, Samu el fisio y Rocío la de la peña. Los textos están en data/game/gente.js.
 * - Visita de la semana: tras cada jornada, alguien se pasa por tu despacho. Se queda en Inicio, sin taparte nada; si le
 *   contestas, habláis. Reacciona a lo que ha pasado de verdad, o te cuenta un capítulo de su historia.
 * - Trato: sube o baja con lo que les dices. Con confianza (60 o más), cada uno te hace un favor por temporada.
 * - Recuerdos: lo que decides en sus historias se queda, y las historias se cruzan entre ellos.
 * - Pasarte a verles: una vez por semana eres tú quien va.
 * - En directo: una frase desde la grada o el banquillo en los momentos grandes del partido. No para nada.
 * También ponen voz a parte de los avisos que antes daba siempre el Profe (js/mentor.js, ROUTE).
 * Estado: S.gente = { af, ch (capítulo), mem, log (cuándo salió cada escena), v (visita), last, st, go, fav }. */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U, esc = U.esc;
  const D = () => window.TL_GENTE;
  const IDS = ['paca', 'evaristo', 'noa', 'anselmo', 'samu', 'rocio'];
  const absW = S => S.season * 100 + S.week;
  const on = () => { try { return localStorage.getItem('touchline.gente') !== '0'; } catch (e) { return true; } };
  function setOn(v) { try { localStorage.setItem('touchline.gente', v ? '1' : '0'); } catch (e) { /* nada */ } }
  function st(S) {
    const g = S.gente || (S.gente = {});
    for (const k of ['af', 'ch', 'mem', 'log', 'fav']) g[k] = g[k] || {};
    return g;
  }
  const af = (S, id) => { const v = st(S).af[id]; return v == null ? 10 : v; };
  const bump = (S, id, n) => { if (IDS.includes(id)) st(S).af[id] = U.clamp(af(S, id) + n, 0, 100); };
  const trato = v => D().trato.filter(x => v >= x[0]).pop()[1];

  // ------------------------------------------------------------ Quién habla
  /** Quien manda en el vestuario: con dotes de líder si lo hay; si no, veteranía y nivel. */
  function captain(S) {
    const sq = TL.World.squad(S, S.user), lead = p => (TL.Locker && S.lk && TL.Locker.hasTrait(S, p.id, 'leader') ? 40 : 0);
    return sq.slice().sort((a, b) => (lead(b) + b.age * 1.5 + b.ovr) - (lead(a) + a.age * 1.5 + a.ovr))[0] || null;
  }
  // Las dos hojas del Profe comparten cuatro posturas. Aquí caben juntas en 32 celdas.
  const TALK = { closed: [0,1,2,3], small: [4,5,6,7], open: [8,9,10,11], turn: [12,13],
    smallBlink: [14,15,16,17], openBlink: [18,19,20,21] };
  const IDLE = { base: TALK.closed, half: [22,23,24,25], blink: [26,27,28,29], turn: [30,31] };
  const animated = new WeakMap();
  function wrap(source, id) {
    let cv = animated.get(source);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 256;
      cv._head = source._head;
      animated.set(source, cv);
      const build = () => {
        const x = cv.getContext('2d');
        const split = source._split || (id === 'rocio' ? 27 : 29);
        // Copiar siempre a escala 1:1, con el mismo desplazamiento en ojos y boca.
        function copy(dst, src, dy, top = 0, bottom = 64) {
          const h = Math.min(bottom, 64 - dy) - top;
          x.drawImage(source, src % 8 * 64, (src >> 3) * 64 + top, 64, h,
            dst % 8 * 64, (dst >> 3) * 64 + top + dy, 64, h);
        }
        for (let p = 0; p < 4; p++) {
          const base = p === 1 || p === 2 ? 4 : 0, dy = p < 2 ? 1 : 0;
          for (const [j, g] of ['closed', 'small', 'open'].entries()) {
            copy(TALK[g][p], base + j, dy);
            const dst = j ? TALK[g + 'Blink'][p] : IDLE.blink[p];
            copy(dst, base + 3, dy, 0, split);
            copy(dst, base + j, dy, split);
          }
          copy(IDLE.half[p], base, dy);
          x.globalAlpha = 0.55;
          copy(IDLE.half[p], base + 3, dy, split - 11, split);
          x.globalAlpha = 1;
        }
        for (let i = 0; i < 2; i++) {
          copy(IDLE.turn[i], 8 + i, 0);
          copy(TALK.turn[i], 10 + i, 0);
        }
        cv._ok = 1;
      };
      if (source.getContext) TL.Cara.ready(build);
      else if (source.complete && source.naturalWidth) build();
      else source.addEventListener('load', build, { once: true });
    }
    return { cv, id, talkMap: TALK, idleMap: IDLE };
  }
  const imgs = {};
  function image(id) {
    if (!imgs[id]) { imgs[id] = new Image(); imgs[id].src = ((window.TL_CARAS || {}).reparto || {})[id] || ''; }
    return imgs[id];
  }
  const sheetOf = (S, id) => wrap(image(id), id);
  const playerSheet = (S, p) => wrap(TL.Cara.strip(TL.Cara.player(S, p)), 'p' + p.id);
  /** Nombre, papel, voz y dibujo de quien habla (para la caja de diálogo). null: el Profe. */
  function actor(S, id) {
    if (!id || id === 'profe') return null;
    if (id === 'capi' || typeof id === 'number') {
      const p = id === 'capi' ? captain(S) : S.players[id];
      if (!p) return null;
      const f = S.gender === 'F', h = TL.Cara._hash(p.name);
      return { id: 'p' + p.id, short: p.short, role: id === 'capi' ? (f ? 'Tu capitana' : 'Tu capitán') : 'Tu plantilla', pitch: (f ? 760 : 430) + h % 190, rate: 1, sheet: playerSheet(S, p) };
    }
    const c = D().cast[id];
    return c ? { id, short: c.s, role: c.role, pitch: c.pitch, rate: c.rate, sheet: sheetOf(S, id) } : null;
  }
  /** Entrenadores rivales y técnicos: cara fija según su nombre. o: { name, g, code, age, shirt } */
  const others = [];
  function other(o) {
    const d = TL.Cara.person({ key: o.name, g: o.g || (femName(o.name) ? 'F' : 'M'), code: o.code || 'es', age: o.age || 34 + TL.Cara._hash(o.name) % 28, shirt: o.shirt });
    let i = others.findIndex(x => x.k === o.name); if (i < 0) { i = others.length; others.push({ k: o.name }); }
    others[i].d = d;
    return 'x' + i;
  }
  let FEM = null;
  function femName(n) {
    if (!FEM) { FEM = new Set(); const N = TL.World.NAMES || {}; for (const k in N) for (const x of N[k].f || []) FEM.add(x); for (const x of ['Elena', 'Carmen', 'Inés', 'Nuria']) FEM.add(x); }
    return FEM.has(String(n || '').split(' ')[0]);
  }
  /** El dibujo que pide un hueco (atributo data-who). */
  function sheetFor(S, who) {
    if (/^x\d+$/.test(who)) { const o = others[+who.slice(1)]; return o ? wrap(TL.Cara.strip(o.d), who) : null; }
    const a = actor(S, /^\d+$/.test(who) ? +who : who);
    return a ? a.sheet : null;
  }
  /** Hueco para una cara animada. who: personaje, 'capi', id de jugador o lo que devuelve other(). */
  const face = (who, cls) => `<span class="gf ${cls || ''}" data-face="${/\b(xs|sm)\b/.test(cls || '') ? 'head' : '1'}" data-fit="1" data-who="${who}" aria-hidden="true"></span>`;

  // ------------------------------------------------------------ Lo que ha pasado esta semana
  function context(S, results, injured) {
    const g = st(S), W = TL.World, sq = W.squad(S, S.user), r = (results || []).find(x => x.h === S.user || x.a === S.user);
    const mo = p => (p.mor == null ? 70 : p.mor);
    const seq = TL.Mentor.results(S), run = k => { let n = 0; for (let i = seq.length - 1; i >= 0 && seq[i] === k; i--) n++; return n; };
    const c = { week: S.week, left: S.fixtures.length - S.week, w: run('V'), l: run('D'), cash: S.clubs[S.user].cash, mem: g.mem, t: { club: S.clubs[S.user].name } };
    c.t.left = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][c.left] || String(c.left);
    if (r) {
      c.home = r.h === S.user; c.gf = c.home ? r.hg : r.ag; c.ga = c.home ? r.ag : r.hg; c.r = c.gf > c.ga ? 'V' : c.gf < c.ga ? 'D' : 'E';
      const best = (r.scorers || []).map(id => S.players[id]).filter(p => p && p.club === S.user);
      if (best.length) { c.scorer = U.pick(best).id; c.t.gol = S.players[c.scorer].short; }
      const opp = S.clubs[c.home ? r.a : r.h]; c.t.rival = opp.short || opp.name; c.t.gf = c.gf; c.t.gc = c.ga;
      const then = Object.create(S, { week: { value: S.week - 1 } });   // el tiempo del partido que acaba de jugarse
      const wx = TL.Weather ? TL.Weather.forMatch(then, S.clubs[r.h], r.h * 7919 + r.a * 104729) : '';
      c.rain = c.home && /lluvia|temporal/.test(String(wx));
    }
    const one = (k, key, list) => { if (list.length) { c[k] = U.pick(list).id; c.t[key] = S.players[c[k]].short; } };
    one('hurt', 'herido', sq.filter(p => p.inj > 1));
    one('tired', 'cansado', sq.filter(p => p.inj <= 0 && p.fit < 68).sort((a, b) => a.fit - b.fit).slice(0, 2));
    one('young', 'joven', sq.filter(p => p.age <= 20));
    one('sad', 'triste', sq.filter(p => mo(p) < 45).sort((a, b) => mo(a) - mo(b)).slice(0, 2));
    const nx = TL.Intel && TL.Intel.next ? TL.Intel.next(S) : null;
    c.t.prox = nx && nx.opp != null && S.clubs[nx.opp] ? S.clubs[nx.opp].short || S.clubs[nx.opp].name : 'el próximo rival';
    if (S.week > 4) { const pos = TL.Season.table(S).findIndex(x => x.id === S.user) + 1; c.t.pos = pos; c.ahead = pos <= Math.max(1, S.board.target - 1); }
    return c;
  }
  const fill = (S, t, k) => String(t).replace(/\{(\w+)\}/g, (m, x) => (k && k[x] != null ? k[x] : m))
    .replace(/\[\[(.*?)\|(.*?)\]\]/g, (m, a, b) => (S.gender === 'F' ? b : a)).replace(/<<(.*?)\|(.*?)>>/g, (m, a, b) => (S.mgrG === 'F' ? b : a));

  // ------------------------------------------------------------ Quién viene esta semana
  /** Las líneas de una visita. Una línea puede ser una función de lo que recuerdan de ti: si no devuelve nada, no se dice. */
  const linesOf = (S, list) => { const m = st(S).mem; return list.map(l => (typeof l === 'function' ? l(m) : l)).filter(Boolean); };
  const sceneOf = v => (v.st ? D().stories[v.who].find(x => x.id === v.id) : D().scenes.find(x => x.id === v.id));
  function chapter(S, id) {
    const g = st(S), ch = D().stories[id][g.ch[id] || 0], now = absW(S);
    if (!ch || af(S, id) < ch.af || (ch.need && !g.mem[ch.need])) return null;
    if (g.log['h_' + id] != null && now - g.log['h_' + id] < 5) return null;
    return ch;
  }
  function pickScene(S, c, only) {
    const g = st(S), now = absW(S);
    // Primero se presentan (su primer capítulo); después ya se dejan caer
    const L = D().scenes.filter(x => (only || x.who === 'capi' || g.ch[x.who]) && (!only || x.who === only) && (g.log[x.id] == null || (!x.once && now - g.log[x.id] > (x.when ? 26 : 70))) && (!x.after || (g.log[x.after[0]] != null && now - g.log[x.after[0]] >= x.after[1])) && !(/\{triste\}/.test(x.lines.join()) && !c.sad))
      .filter(x => { try { return !x.when || x.when(c); } catch (e) { return false; } });
    if (!L.length) return null;
    return L[U.weighted(L.map((_, i) => i), i => (L[i].after ? 10 : L[i].once ? 6 : L[i].when ? 3 : 1) * (L[i].who === g.last ? 0.2 : 1))];
  }
  function weekly(S, results, injured) {
    if (S.mode === 'tour' || S.fired || !D() || !on()) return;
    const g = st(S), now = absW(S), old = g.v;
    // Si no contestaste a quien esperaba respuesta, lo nota
    if (old && !old.done && !old.st && (sceneOf(old) || {}).ch) bump(S, old.who, -1);
    g.v = null;
    if (S.over) return;
    const c = context(S, results, injured);
    const due = IDS.filter(id => id !== g.last && chapter(S, id));
    const sc = pickScene(S, c), fresh = due.filter(id => !g.ch[id]);
    const intro = fresh.length && (g.st == null || now - g.st >= 2);   // al principio se van presentando, sin agobiar
    let v = null;
    if (due.length && (!sc || intro || ((g.st == null || now - g.st >= 3) && Math.random() < 0.6))) {
      const who = intro && g.st == null && fresh.includes('paca') ? 'paca' : U.pick(intro ? fresh : due);   // la primera cara amiga, la utillera
      v = { who, id: chapter(S, who).id, st: 1 }; g.st = now;
    } else if (sc) { v = { who: sc.who, id: sc.id }; g.log[sc.id] = now; }
    if (!v) return;
    v.t = c.t; v.p = { hurt: c.hurt, tired: c.tired, young: c.young, sad: c.sad };
    if (v.who === 'capi') { const p = captain(S); if (!p) return; v.pid = p.id; }
    g.v = v; g.last = v.who;
  }

  // ------------------------------------------------------------ Hablar
  const norm = (S, v, l) => (Array.isArray(l) ? { who: who(v, l[0]), text: fill(S, l[1], v.t), emo: l[2] } : { who: who(v, v.who), text: fill(S, l, v.t) });
  const who = (v, id) => (id === 'capi' && v.pid != null ? v.pid : id);
  const word = (n, a, b) => (Math.abs(n) >= b ? 'bastante' : Math.abs(n) >= a ? 'algo' : 'un poco');
  /** Aplica lo que has dicho y devuelve en palabras lo que ha cambiado. */
  function apply(S, v, fx) {
    const N = TL.News.fx, out = [], p = v.p || {};
    if (fx.af) { bump(S, v.who, fx.af); if (v.pid != null) N.mor(S.players[v.pid], fx.af); }
    for (const k in fx.otros || {}) bump(S, k, fx.otros[k]);
    if (fx.mor) { N.teamMor(S, fx.mor); out.push(`Vestuario: sube ${word(fx.mor, 1, 2)}`); }
    if (fx.fans) { N.fans(S, fx.fans); out.push(`Afición: ${fx.fans > 0 ? 'sube' : 'baja'} ${word(fx.fans, 0.004, 0.008)}`); }
    if (fx.board) { N.board(S, fx.board); out.push(`Directiva: sube ${word(fx.board, 2, 4)}`); }
    if (fx.cash) { S.clubs[S.user].cash += fx.cash; out.push(`${fx.cash > 0 ? 'Ingresas' : 'Pagas'} ${U.money(Math.abs(fx.cash))}`); }
    if (fx.fit) for (const q of TL.World.squad(S, S.user)) q.fit = Math.min(100, q.fit + fx.fit);
    if (fx.rest && p.tired != null) S.players[p.tired].fit = Math.min(100, S.players[p.tired].fit + fx.rest);
    if (fx.sad && p.sad != null) { N.mor(S.players[p.sad], fx.sad); out.push(`${S.players[p.sad].short} se anima`); }
    if (fx.young && p.young != null) { N.mor(S.players[p.young], fx.young); out.push(`${S.players[p.young].short} se anima`); }
    if (fx.mem) st(S).mem[fx.mem[0]] = fx.mem[1];
    if (!out.length && fx.af) { const n = nameOf(S, v); out.push(fx.af > 0 ? `${n} lo recordará` : `A ${n} no le ha gustado`); }
    return out.join(' · ');
  }
  const nameOf = (S, v) => (v.pid != null ? S.players[v.pid].short : D().cast[v.who].s);
  function close(S, v, fx) {
    const g = st(S);
    v.done = 1;
    if (v.st) { g.ch[v.who] = (g.ch[v.who] || 0) + 1; g.log['h_' + v.who] = absW(S); }
    v.fx = fx ? apply(S, v, fx) : '';
  }
  /** Abre la conversación con quien ha venido. */
  function talk(S, v) {
    const sc = sceneOf(v);
    if (!sc) return Promise.resolve();
    const lines = linesOf(S, sc.lines).map(l => norm(S, v, l));
    if (sc.ch && !v.done) {
      const say = l0 => { const l = Array.isArray(l0) ? linesOf(S, l0) : l0; return (Array.isArray(l) && Array.isArray(l[0]) ? l : Array.isArray(l) && typeof l[1] === 'string' && (D().cast[l[0]] || l[0] === 'capi' || l[0] === 'profe') ? [l] : [].concat(l)).map(x => norm(S, v, x)); };
      lines[lines.length - 1].choices = sc.ch.map(([label, reply, fx]) => ({ label: fill(S, label, v.t), value: label, reply: say(reply), fx: S2 => close(S2, v, fx || {}) }));
    }
    return TL.Mentor.say(lines, { dim: true, who: who(v, v.who) }).then(() => {
      if (!sc.ch && !v.done) { bump(S, v.who, 1); close(S, v, null); }
      TL.Game.save();
      const home = TL.UI.tab === 'home' && !document.getElementById('match'), shown = home && st(S).v === v;   // en Inicio ya se lee en su tarjeta
      if (v.fx && !shown) TL.UI.toast(v.fx);
      if (home) TL.UI.refresh();
    });
  }

  // ------------------------------------------------------------ Favores: uno por temporada, con confianza
  const FAV = {
    paca: { t: 'Que hable con el vestuario', d: 'Una vuelta con el cesto de la ropa y la gente se anima.', do: S => { TL.News.fx.teamMor(S, 4); return 'Ha entrado con el cesto vacío y ha salido con el vestuario riéndose. Sube el ánimo de la plantilla.'; } },
    evaristo: { t: 'Que dé la cara por ti', d: 'Una comida larga con los del consejo.', do: S => { TL.News.fx.board(S, 7); return 'Tres horas de sobremesa y dos jamones. El consejo te mira con otros ojos.'; } },
    noa: { t: 'Que destripe al próximo rival', d: 'Descubre la manía oculta de su entrenador.', can: S => { const n = TL.Intel && TL.Intel.next(S), co = n && TL.Coach.of(S, n.opp); return !!(co && TL.Rivales && TL.Rivales.X(co).ev < 2); }, no: 'Ya lo sabes todo de tu próximo rival.',
      do: S => { const co = TL.Coach.of(S, TL.Intel.next(S).opp); TL.Rivales.X(co).ev = 2; return `Dos noches sin dormir y un gráfico precioso. Ya conoces la otra manía de ${co.name}: mírala en su ficha.`; } },
    anselmo: { t: 'Que ablande el campo de entrenar', d: 'Más mullido: la plantilla recupera piernas.', do: S => { for (const p of TL.World.squad(S, S.user)) p.fit = Math.min(100, p.fit + 7); return 'Ha regado de madrugada, con linterna. La plantilla llega más fresca.'; } },
    samu: { t: 'Que se quede hasta tarde', d: 'Acorta una semana la baja más larga.', can: S => TL.World.squad(S, S.user).some(p => p.inj > 1), no: 'No hay nadie con una baja larga.',
      do: S => { const p = TL.World.squad(S, S.user).filter(q => q.inj > 1).sort((a, b) => b.inj - a.inj)[0]; p.inj--; return `Cuatro horas de camilla y once chistes. ${p.short} volverá una semana antes.`; } },
    rocio: { t: 'Que mueva a la peña', d: 'Pancartas, bufandas y ruido: crece la afición.', do: S => { TL.News.fx.fans(S, 0.012); return 'Ha empapelado media ciudad. La otra media la empapela mañana. Crece la afición.'; } }
  };
  const favUsed = (S, id) => st(S).fav[id] === S.season;

  // ------------------------------------------------------------ Inicio y la hoja de la gente
  const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  function card(S) {
    if (S.mode === 'tour' || !D() || !on()) return '';
    const g = st(S), v = g.v, sc = v && sceneOf(v);
    const row = `<button class="gente-row" data-act="gente" aria-label="La gente del club">${IDS.map(id => face(id, 'xs' + (v && v.who === id ? ' on' : ''))).join('')}<span class="grow"></span><span>La gente del club</span><i aria-hidden="true">›</i></button>`;
    if (!sc) return `<section class="card gente span2 solo">${row}</section>`;
    const a = actor(S, who(v, v.who)), l = norm(S, v, sc.lines[0]);
    const btn = v.done ? '' : `<button class="btn sm primary" data-act="gente-talk">${sc.ch ? 'Contestar' : sc.lines.length > 1 ? 'Escuchar' : 'Vale'}</button>`;
    return `<section class="card gente span2${v.done ? ' done' : ''}"><div class="gente-top">${face(who(v, v.who), 'talk')}<div class="grow">
      <small><b>${esc(a.short)}</b> ${esc(a.role)}</small><p class="gente-say" ${v.seen || v.done ? '' : 'data-gente-say="1"'}>${md(l.text)}</p>
      ${v.done && v.fx ? `<span class="gente-fx">${esc(v.fx)}</span>` : btn}</div></div>${row}</section>`;
  }
  /** La primera vez que ves a quien ha venido, lo dice en voz alta. */
  function mount(root) {
    const el = root && root.querySelector('[data-gente-say]'), S = TL.Game.S;
    if (!el || !S || !st(S).v || !el.isConnected) return;
    // Si hay algo encima (la prensa, un evento, el Profe…), espera a que se quite
    if (TL.Mentor.active() || document.querySelector('.sheet-back, #match, #prensa, #splash, .cine')) { setTimeout(() => mount(root), 700); return; }
    const v = st(S).v, a = actor(S, who(v, v.who)), box = el.closest('.gente').querySelector('.gf.talk');
    v.seen = 1; el.removeAttribute('data-gente-say');
    utter(el, a, box && box._face);
  }
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Escribe un texto letra a letra con la voz y la boca de quien lo dice. */
  function utter(el, a, f) {
    const html = el.innerHTML, text = el.textContent;
    if (calm() || !text) return;
    el.style.minHeight = el.offsetHeight + 'px';
    el.textContent = ''; let i = 0, end = false;
    const fin = () => { if (end) return; end = true; el.innerHTML = html; el.style.minHeight = ''; if (f) f.stop(); };
    el.addEventListener('click', fin, { once: true }); el.addEventListener('tl:fin', fin, { once: true });
    const tick = () => {
      if (end || !el.isConnected) return;
      if (TL.Mentor.hold(tick)) { if (f) f.stop(); return; }
      const ch = text[i++];
      el.textContent = text.slice(0, i);
      if (f) f.say(ch);
      if (TL.SFX && TL.SFX.voice) TL.SFX.voice(ch, { pitch: a.pitch, rate: a.rate });
      if (i >= text.length) fin(); else setTimeout(tick, /[.!?…]/.test(ch) ? 200 : /[,;:]/.test(ch) ? 110 : 27);
    };
    setTimeout(tick, 350);
  }
  function open(S) {
    const g = st(S), went = g.go === absW(S);
    const L = IDS.map(id => {
      const c = D().cast[id], v = af(S, id), F0 = FAV[id], used = favUsed(S, id), can = !F0.can || F0.can(S);
      const mem = Object.keys(D().de).filter(k => D().de[k] === id && g.mem[k] != null).map(k => (D().recuerdos[k] || {})[g.mem[k]]).filter(Boolean);
      const fav = v < 60 ? '' : used ? '<p class="note gp-fav">Este año ya te ha hecho su favor.</p>'
        : `<button class="btn sm gp-fav" data-act="gente-fav" data-k="${id}" ${can ? '' : 'disabled'}>${esc(F0.t)}</button><p class="note">${esc(can ? F0.d : F0.no)}</p>`;
      return `<article class="gp"><div class="gp-top">${face(id, 'talk')}<div class="grow"><h3>${esc(c.n)}</h3><small>${esc(c.role)}</small><span class="gp-tr"><i><b style="width:${v}%"></b></i>${esc(trato(v))}</span></div>
        <button class="btn sm ghost" data-act="gente-go" data-k="${id}" ${went ? 'disabled' : ''}>${['paca', 'noa', 'rocio'].includes(id) ? 'Ir a verla' : 'Ir a verlo'}</button></div>
        <p>${esc(c.bio)}</p>${mem.length ? `<ul class="gp-mem">${mem.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}${fav}</article>`;
    }).join('');
    TL.UI.sheet(TL.UI.sheetHead('La gente del club') + `<p class="note">${went ? 'Esta semana ya te has pasado a ver a alguien.' : 'Una vez por semana puedes pasarte a ver a alguien. Cuando hay confianza, también te hacen favores.'}</p><div class="gp-list">${L}</div>`);
  }
  function go(S, id) {
    const g = st(S);
    if (g.go === absW(S)) return;
    g.go = absW(S);
    TL.UI.closeSheet();
    const c = context(S), ch = chapter(S, id), sc = ch ? null : pickScene(S, { ...c, r: null, home: null }, id);
    if (ch || sc) {
      const v = { who: id, id: (ch || sc).id, st: ch ? 1 : 0, t: c.t, p: { hurt: c.hurt, tired: c.tired, young: c.young, sad: c.sad } };
      if (!ch) g.log[sc.id] = absW(S);
      bump(S, id, 2); talk(S, v);
      return;
    }
    bump(S, id, 3);
    TL.Mentor.say([{ text: fill(S, U.pick(D().hola[id]), c.t) }], { dim: true, who: id }).then(() => { TL.Game.save(); TL.UI.refresh(); });
  }

  // ------------------------------------------------------------ En directo
  let said = { m: -99, k: '' }, hideT = 0;
  function live(e, MV) {
    if (!on() || !D() || !MV || !MV.m || ((MV.skip || MV.ffwd) && e.type !== 'ft')) return;
    const S = TL.Game.S, me = MV.me, mine = e.team === me, min = e.min || 0, sc = MV.shown || MV.m.score, diff = sc[me] - sc[1 - me];
    let k = null;
    if (e.type === 'ko') { said = { m: -99, k: '' }; return; }
    if (e.type === 'goal') k = mine ? (min >= 86 && diff <= 1 && diff >= 0 ? 'late' : 'gf') : diff <= -2 ? 'ga2' : 'ga';
    else if (e.type === 'ft') k = diff > 0 ? 'win' : diff < 0 ? 'lose' : 'draw';
    else if (e.type === 'red' && mine) k = 'red';
    else if (e.type === 'inj' && mine) k = 'inj';
    else if (e.type === 'pen') k = 'pen';
    else if (e.type === 'save' && mine && Math.random() < 0.3) k = 'save';
    else if (e.type === 'miss' && mine && Math.random() < 0.25) k = 'miss';
    if (!k || (min - said.m < 6 && !['gf', 'ga', 'ga2', 'late', 'win', 'lose', 'draw'].includes(k))) return;
    const L = D().live[k].filter(x => x[1] !== said.t && x[0] !== said.w), pick = U.pick(L.length ? L : D().live[k]);
    const p = e.pid != null ? S.players[e.pid] : null;
    if (/\{gol\}/.test(pick[1]) && !p) return;
    said = { m: min, k, t: pick[1], w: pick[0] };
    setTimeout(() => pop(S, pick[0], fill(S, pick[1], { gol: p && p.short })), k === 'gf' || k === 'late' ? 900 : 500);
  }
  /** Bocadillo con cara sobre el partido: se va solo. */
  function pop(S, id, text) {
    const box = document.querySelector('#match .pitch-box'), wide = box && box.offsetParent && box.offsetWidth > 300, host = wide ? box : document.getElementById('match');
    if (!host) return;
    let el = document.getElementById('gv');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'gv'; el.className = 'gv' + (wide ? '' : ' low'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${face(id, 'talk')}<p><b>${esc(D().cast[id].s)}</b><span>${esc(text)}</span></p>`;
    host.appendChild(el);
    TL.UI.mountFaces(el);
    const f = el.querySelector('.gf')._face;
    // Mueve la boca lo que tarda en leerse; sin voz, que ya habla la grada
    let i = 0; const go = () => { if (!el.isConnected) return; if (i < text.length) { f.say(text[i++]); setTimeout(go, 34); } else f.stop(); };
    if (f && !calm()) go();
    requestAnimationFrame(() => el.classList.add('in'));
    clearTimeout(hideT);
    hideT = setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 260); }, 2600 + text.length * 38);
  }

  const A = TL.UI && TL.UI.actions;
  if (A) {
    A.gente = () => open(TL.Game.S);
    A['gente-talk'] = () => {
      const S = TL.Game.S, v = st(S).v, sc = v && sceneOf(v);
      if (!sc) return;
      if (!sc.ch && linesOf(S, sc.lines).length === 1) { bump(S, v.who, 1); close(S, v, null); TL.Game.save(); TL.UI.refresh(); return; }
      talk(S, v);
    };
    A['gente-go'] = el => go(TL.Game.S, el.dataset.k);
    A['gente-fav'] = el => {
      const S = TL.Game.S, id = el.dataset.k;
      if (af(S, id) < 60 || favUsed(S, id)) return;
      st(S).fav[id] = S.season;
      const msg = FAV[id].do(S);
      TL.Game.save(); TL.UI.toast(msg); if (TL.SFX) TL.SFX.success();
      open(S);
    };
    A['opt-gente'] = () => { setOn(!on()); TL.UI.refresh(); };
  }
  IDS.forEach(image);

  TL.Gente = { IDS, other, femName, sheetFor, on, setOn, st, af, bump, trato, captain, actor, sheetOf, playerSheet, face, context, weekly, talk, card, mount, utter, open, go, live, pop, FAV, fill, _apply: apply, _pick: pickScene, _chapter: chapter, _lines: linesOf };
})();
