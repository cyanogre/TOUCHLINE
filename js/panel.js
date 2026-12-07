/* TOUCHLINE — módulos del Panel (TOUCHLINE//OS).
 *
 * js/hud.js los coloca en el dock del Panel:
 * - Terminal: le preguntas al sistema con el teclado o con la voz («lesionados», «contratos», «¿me echan?»)
 *   y contesta con los datos de tu club y botones para ir donde toca.
 * - Caja negra: la confianza de la directiva jornada a jornada, qué la hundió y qué la salvó.
 * - Perfil de etapa: las próximas jornadas como un puerto de montaña, para saber cuándo rotar.
 * - Escáner de plantilla: cada puesto, cuántos tienes y cómo de buenos son frente a la liga.
 * - Constelación del vestuario: quién se lleva bien con quién, quién está de morros y quién manda.
 * - Reloj de contratos: quién acaba este verano y el siguiente.
 * - Multiverso: el resto de la liga jugado cientos de veces, para ver dónde sueles acabar.
 * - Espejo de la liga: tu club comparado con todos los de tu liga.
 * Todo en palabras: el Panel no da porcentajes antes de un partido.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const { U, World: W, UI } = TL;
  const F = TL.F;
  const esc = s => U.esc(String(s == null ? '' : s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gx = (S, m, f) => (S && S.gender === 'F' ? f : m);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:]/g, ' ').trim();
  const card = (title, code, body, cls) => `<section class="hud-card ${cls || ''}"><header><span>${esc(title)}</span><code>${esc(code)}</code></header>${body}</section>`;
  const ic = n => TL.ic(n);
  const short = (S, id) => { const c = S.clubs[id]; return c ? c.short || c.name : '—'; };
  const mor = p => (p.mor == null ? 70 : p.mor);
  const league = S => (S.mode === 'tour' || !S.fixtures ? null : W.userLeague(S));

  // Cálculos caros, una vez por jornada
  const memo = {};
  function cached(S, k, fn, salt) {
    const key = `${S.season}:${S.week}:${S.user}:${salt || ''}`;
    if (memo[k] && memo[k].key === key) return memo[k].v;
    const v = fn();
    memo[k] = { key, v };
    return v;
  }
  /** Fuerza de cada club de tu liga con su mejor once descansado. */
  function strengths(S) {
    return cached(S, 'str', () => {
      const L = league(S), out = {};
      if (!L) return out;
      for (const id of L.clubs) {
        const sq = W.squad(S, id).map(p => Object.assign({}, p, { fit: 100, inj: 0, sus: 0 }));
        out[id] = sq.length ? TL.Engine.bestFormation(sq).score / 11 : 50;
      }
      return out;
    });
  }

  // ------------------------------------------------------------ Perfil de etapa
  function upcoming(S, n) {
    const out = [];
    for (let w = S.week; S.fixtures && w < S.fixtures.length && out.length < n; w++) {
      const m = S.fixtures[w].find(x => x[0] === S.user || x[1] === S.user);
      if (m && m[2] < 0) out.push({ w, opp: m[0] === S.user ? m[1] : m[0], home: m[0] === S.user });
    }
    return out;
  }
  const CAT = [[1.3, 'Fuera de categoría', 'hc'], [0.55, 'Puerto de primera', 'c1'], [-0.1, 'Puerto de segunda', 'c2'], [-0.75, 'Repecho', 'c3'], [-99, 'Llano', 'c4']];
  const catOf = d => CAT.find(c => d >= c[0]);
  function stage(S) {
    const L = league(S);
    if (!L) return '';
    const up = upcoming(S, 6);
    if (!up.length) return card('Perfil de etapa', 'ROUTE.MAP', '<p class="hud-note">Ya no quedan jornadas de liga. Meta a la vista.</p>', 'span2');
    const str = strengths(S), me = str[S.user] || 60, vs = Object.values(str);
    const avg = vs.reduce((a, b) => a + b, 0) / vs.length, sd = Math.max(0.8, Math.sqrt(vs.reduce((a, b) => a + (b - avg) ** 2, 0) / vs.length));
    const T = TL.Season.table(S), pos = {};
    T.forEach((r, i) => { pos[r.id] = i; });
    const stg = up.map(f => {
      const top = pos[f.opp] != null && pos[f.opp] < 3 ? 0.35 : 0;
      const d = ((str[f.opp] || avg) - me) / sd + (f.home ? -0.3 : 0.3) + top;
      return Object.assign(f, { d, cat: catOf(d) });
    });
    // El perfil: una línea de montaña con un pico por partido
    const n = stg.length, Wd = 320, H = 96, base = 84;
    const y = d => base - clamp((d + 2) / 4.5, 0.05, 1) * 70;
    const xs = stg.map((_, i) => 20 + i * ((Wd - 40) / Math.max(1, n - 1)));
    let path = `M0 ${base} L${xs[0] - 18} ${base - 6}`;
    stg.forEach((s, i) => {
      const x = xs[i], yy = y(s.d);
      if (i) { const mx = (xs[i - 1] + x) / 2, my = Math.max(y(stg[i - 1].d), yy) + 14; path += ` Q${mx} ${Math.min(base - 4, my)} ${x} ${yy}`; } else path += ` L${x} ${yy}`;
    });
    path += ` L${Wd} ${base - 6} L${Wd} ${base} Z`;
    const peaks = stg.map((s, i) => `<g class="pe-pk ${s.cat[2]}" style="--i:${i}"><line x1="${xs[i]}" y1="${y(s.d)}" x2="${xs[i]}" y2="${base}"/><circle cx="${xs[i]}" cy="${y(s.d)}" r="4"/></g>`).join('');
    const svg = `<svg class="pe-svg" viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="peG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ef0ff" stop-opacity=".55"/><stop offset="1" stop-color="#3ef0ff" stop-opacity=".02"/></linearGradient></defs>
      <path class="pe-fill" d="${path}"/>${peaks}</svg>`;
    const cols = stg.map(s => `<div class="pe-c ${s.cat[2]}" title="Jornada ${s.w + 1}"><b>${esc(short(S, s.opp))}</b><small>${s.home ? 'Casa' : 'Fuera'}</small><em>${esc(s.cat[1])}</em></div>`).join('');
    const hard = stg.reduce((a, b) => (b.d > a.d ? b : a)), easy = stg.reduce((a, b) => (b.d < a.d ? b : a));
    const tips = [];
    if (hard.cat[2] === 'hc' || hard.cat[2] === 'c1') tips.push(`La subida dura es ${esc(S.clubs[hard.opp].name)} (jornada ${hard.w + 1}). Llega con los buenos frescos.`);
    if (easy !== hard && (easy.cat[2] === 'c4' || easy.cat[2] === 'c3')) tips.push(`Contra ${esc(S.clubs[easy.opp].name)} puedes rotar y dar minutos a los que no juegan.`);
    if (!tips.length) tips.push('Etapa sin grandes puertos ni descansos. Rota poco a poco.');
    return card('Perfil de etapa', 'ROUTE.MAP', `<div class="pe">${svg}<div class="pe-cols" style="--n:${n}">${cols}</div></div>
      <ul class="hud-say">${tips.map(t => `<li>${t}</li>`).join('')}</ul>`, 'span2 stage');
  }

  // ------------------------------------------------------------ Escáner de plantilla
  const GROUPS = [
    { k: 'gk', n: 'Portería', pos: ['GK'], need: 2 },
    { k: 'fb', n: 'Laterales', pos: ['RB', 'LB'], need: 3 },
    { k: 'cb', n: 'Centrales', pos: ['CB'], need: 3 },
    { k: 'cm', n: 'Mediocentros', pos: ['CDM', 'CM'], need: 3 },
    { k: 'am', n: 'Mediapuntas', pos: ['CAM'], need: 1 },
    { k: 'wg', n: 'Bandas', pos: ['RM', 'LM', 'RW', 'LW'], need: 3 },
    { k: 'st', n: 'Delanteros', pos: ['ST'], need: 2 }
  ];
  function depthData(S) {
    return cached(S, 'depth', () => {
      const L = league(S), mine = W.squad(S, S.user).filter(p => !(TL.Locker && TL.Locker.onLoan(S, p.id)));
      const ref = {};
      if (L) for (const g of GROUPS) {
        const best = L.clubs.filter(id => id !== S.user).map(id => Math.max(0, ...W.squad(S, id).filter(p => g.pos.includes(p.pos)).map(p => p.ovr)));
        ref[g.k] = best.length ? best.reduce((a, b) => a + b, 0) / best.length : 65;
      }
      return GROUPS.map(g => {
        const ps = mine.filter(p => g.pos.includes(p.pos)).sort((a, b) => b.ovr - a.ovr);
        const ok = ps.filter(p => !(p.inj > 0));
        const best = ps.length ? ps[0].ovr : 0, diff = best - (ref[g.k] || best);
        const q = !ps.length ? ['Vacío', 0] : diff >= 4 ? ['De lo mejor de la liga', 4] : diff >= 1 ? ['Por encima de la media', 3] : diff >= -2 ? ['Normal', 2] : diff >= -5 ? ['Flojo', 1] : ['Muy flojo', 0];
        const dp = !ok.length ? ['Nadie disponible', 0] : ok.length >= g.need ? ['Bien cubierto', 2] : ok.length === g.need - 1 ? ['Justo', 1] : ['Cojo', 0];
        // Para buscar en el mercado: la posición del grupo con menos gente
        const want = g.pos.slice().sort((a, b) => ps.filter(p => p.pos === a).length - ps.filter(p => p.pos === b).length)[0];
        return { g, ps, ok, q, dp, score: q[1] + dp[1] * 1.2, want };
      });
    });
  }
  function depth(S) {
    const D = depthData(S), worst = D.slice().sort((a, b) => a.score - b.score)[0];
    const rows = D.map(r => {
      const lvl = r.q[1] * 25;
      const names = r.ps.slice(0, 3).map(p => `${esc(p.short)}${p.inj > 0 ? ` ${ic('bandage')}` : ''}`).join(', ');
      return `<div class="ds-row ${r === worst && worst.score < 4 ? 'weak' : ''}"><div class="ds-h"><b>${esc(r.g.n)}</b><em class="q${r.q[1]}">${esc(r.q[0])}</em></div>
        <div class="ds-q"><i style="--w:${Math.max(4, lvl)}%"></i></div><div class="ds-dots">${Array.from({ length: Math.max(r.g.need, r.ps.length) }, (_, k) => `<span class="${k < r.ok.length ? 'on' : k < r.ps.length ? 'inj' : 'miss'}"></span>`).join('')}</div>
        <small>${esc(r.dp[0])}${names ? ' · ' + names : ''}</small></div>`;
    }).join('');
    const btn = worst && worst.score < 4 ? `<div class="ds-need"><span>Lo más flojo: <b>${esc(worst.g.n.toLowerCase())}</b>.</span><button class="hud-go" data-act="hud-market" data-pos="${worst.want}">Buscar ${esc(F.POS_ES[worst.want] || worst.want)} ›</button></div>` : '<p class="hud-note">Plantilla compensada. Ningún puesto pide refuerzo urgente.</p>';
    return card('Escáner de plantilla', 'DEPTH.SCAN', `<p class="hud-note">Cada puesto frente a los mejores de los demás clubes de tu liga. Los puntos son los que tienes: apagados, los lesionados; huecos, los que faltan.</p>${rows}${btn}`, 'span2 depth');
  }

  // ------------------------------------------------------------ Constelación del vestuario
  function graph(S) {
    const sq = W.squad(S, S.user).slice(0, 30), LK = TL.Locker;
    const n = sq.length;
    // Órbita: cuanto más confía en ti, más cerca del centro (que eres tú)
    const orbit = p => 0.3 + 0.62 * (1 - (clamp(LK ? LK.boss(S, p.id) : 0, -100, 100) + 100) / 200) * 1.25;
    const nodes = sq.map((p, i) => { const r = orbit(p); return { p, r, x: Math.cos(i / n * 6.283) * r, y: Math.sin(i / n * 6.283) * r, vx: 0, vy: 0, lead: LK && LK.hasTrait(S, p.id, 'leader') }; });
    const edges = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const r = LK ? LK.rel(S, sq[i].id, sq[j].id) : 0;
      if (r >= 15 || r <= -30) edges.push({ a: i, b: j, r });
    }
    // Disposición por fuerzas: los amigos se juntan, los que chocan se separan, cada uno en su órbita
    for (let it = 0; it < 160; it++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const A = nodes[i], B = nodes[j], dx = A.x - B.x, dy = A.y - B.y, d2 = dx * dx + dy * dy + 0.004, f = 0.006 / d2;
        A.vx += dx * f; A.vy += dy * f; B.vx -= dx * f; B.vy -= dy * f;
      }
      for (const e of edges) {
        const A = nodes[e.a], B = nodes[e.b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01;
        const want = e.r > 0 ? 0.22 : 1.2, k = (d - want) * (e.r > 0 ? 0.012 + 0.03 * clamp(e.r / 60, 0, 1) : 0.03);
        A.vx += dx / d * k; A.vy += dy / d * k; B.vx -= dx / d * k; B.vy -= dy / d * k;
      }
      for (const N of nodes) {
        const d = Math.hypot(N.x, N.y) || 0.01, k = (N.r - d) * 0.12;
        N.vx += N.x / d * k; N.vy += N.y / d * k;
        N.x += N.vx; N.y += N.vy; N.vx *= 0.55; N.vy *= 0.55;
      }
    }
    const mx = Math.max(1, ...nodes.map(N => Math.hypot(N.x, N.y)));
    nodes.forEach(N => { N.x /= mx; N.y /= mx; });
    return { nodes, edges };
  }
  const moodWord = (S, v) => (v >= 80 ? 'Feliz' : v >= 60 ? gx(S, 'Contento', 'Contenta') : v >= 45 ? 'Regular' : v >= 30 ? 'De morros' : gx(S, 'Quemado', 'Quemada'));
  function constellation(S) {
    const G = graph(S), LK = TL.Locker;
    const friends = G.edges.filter(e => e.r >= 45).length, fights = G.edges.filter(e => e.r <= -30).length;
    const sad = G.nodes.filter(N => mor(N.p) < 45).length, leads = G.nodes.filter(N => N.lead).length;
    const stat = (v, l) => `<div><b>${v}</b><small>${l}</small></div>`;
    return card('Constelación del vestuario', 'SOCIAL.GRAPH', `<div class="cs-box"><canvas class="cs-cv" role="img" aria-label="Mapa de relaciones del vestuario"></canvas></div>
      <p class="cs-cap" aria-live="polite">Tú estás en el centro: cuanto más cerca, más confía en ti. Las líneas unen a los que se juntan; las rojas, a los que chocan. Toca una estrella.</p>
      <div class="hud-grid4">${stat(friends, friends === 1 ? 'Amistad fuerte' : 'Amistades fuertes')}${stat(fights, fights === 1 ? 'Pique' : 'Piques')}${stat(sad, 'De morros')}${stat(leads, leads === 1 ? 'Líder' : 'Líderes')}</div>
      <div class="cs-key"><span class="k-ok">${gx(S, 'Contento', 'Contenta')}</span><span class="k-mid">Regular</span><span class="k-bad">De morros</span><span class="k-f">Amistad</span><span class="k-x">Pique</span></div>
      ${!friends && !fights ? '<p class="hud-note">Aún no hay amistades ni piques fuertes: de momento se juntan por paisanaje.</p>' : ''}
      ${LK ? '<button class="hud-go" data-act="tab" data-tab="squad">Ir al vestuario ›</button>' : ''}`, 'span2 cons');
  }
  function mountConstellation(S, root) {
    const cv = root.querySelector('.cs-cv');
    if (!cv) return;
    const G = graph(S), LK = TL.Locker, cap = root.querySelector('.cs-cap');
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 300, h = Math.min(320, Math.max(220, w * 0.72));
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = 26, P = N => [w / 2 + N.x * (w / 2 - pad), h / 2 + N.y * (h / 2 - pad)];
    const col = N => (mor(N.p) >= 60 ? '#86efac' : mor(N.p) >= 45 ? '#fde68a' : '#ff6b81');
    const rad = N => 3 + clamp((N.p.ovr - 55) / 30, 0, 1) * 5;
    let sel = -1;
    const reduce = UI.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const t0 = performance.now();
    function draw(now) {
      if (!document.body.contains(cv)) return;
      const t = (now - t0) / 1000;
      c.clearRect(0, 0, w, h);
      // Órbitas y el centro (tú)
      const R0 = Math.min(w / 2, h / 2) - pad;
      c.setLineDash([2, 5]); c.strokeStyle = 'rgba(62,240,255,.16)'; c.lineWidth = 1;
      for (const k of [0.33, 0.66, 1]) { c.beginPath(); c.ellipse(w / 2, h / 2, (w / 2 - pad) * k, (h / 2 - pad) * k, 0, 0, 6.283); c.stroke(); }
      c.setLineDash([]);
      const pulse = reduce ? 0 : (t * 0.6) % 1;
      c.strokeStyle = `rgba(184,245,61,${0.5 - pulse * 0.5})`; c.beginPath(); c.arc(w / 2, h / 2, 8 + pulse * R0 * 0.5, 0, 6.283); c.stroke();
      c.fillStyle = '#b8f53d'; c.shadowColor = '#b8f53d'; c.shadowBlur = 12; c.beginPath(); c.arc(w / 2, h / 2, 7, 0, 6.283); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#03070c'; c.font = '800 8px Barlow Condensed, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TÚ', w / 2, h / 2 + 0.5); c.textBaseline = 'alphabetic';
      for (const e of G.edges) {
        const [x1, y1] = P(G.nodes[e.a]), [x2, y2] = P(G.nodes[e.b]), on = sel === e.a || sel === e.b;
        c.setLineDash(e.r < 0 ? [4, 4] : []);
        c.strokeStyle = e.r < 0 ? `rgba(255,77,109,${on ? 0.95 : 0.55})` : e.r >= 45 ? `rgba(62,240,255,${on ? 0.95 : 0.6})` : `rgba(62,240,255,${on ? 0.45 : 0.1})`;
        c.lineWidth = on ? 2 : e.r >= 45 || e.r < 0 ? 1.4 : 0.7;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        if (!reduce && e.r >= 45) { const k = (t * 0.4 + e.a * 0.13) % 1; c.fillStyle = 'rgba(184,245,61,.8)'; c.beginPath(); c.arc(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 1.6, 0, 6.283); c.fill(); }
      }
      c.setLineDash([]);
      G.nodes.forEach((N, i) => {
        const [x, y] = P(N), r = rad(N), tw = reduce ? 0 : Math.sin(t * 2 + i) * 0.8;
        c.shadowColor = col(N); c.shadowBlur = i === sel ? 16 : 8;
        c.fillStyle = col(N); c.beginPath(); c.arc(x, y, r + tw * 0.4, 0, 6.283); c.fill(); c.shadowBlur = 0;
        if (N.lead) { c.strokeStyle = '#ffd23f'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r + 4, 0, 6.283); c.stroke(); }
        if (i === sel || mor(N.p) < 45 || N.lead || G.edges.some(e => (e.a === i || e.b === i) && Math.abs(e.r) >= 45)) {
          c.fillStyle = i === sel ? '#fff' : 'rgba(215,249,255,.75)'; c.font = `${i === sel ? 700 : 400} 10px ui-monospace, monospace`; c.textAlign = 'center';
          c.fillText(N.p.short.slice(0, 12), x, y - r - 5);
        }
      });
      if (!reduce) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', ev => {
      const b = cv.getBoundingClientRect(), mx = ev.clientX - b.left, my = ev.clientY - b.top;
      let best = -1, bd = 22 * 22;
      if ((w / 2 - mx) ** 2 + (h / 2 - my) ** 2 < 14 * 14) { sel = -1; cap.textContent = 'Tú, en el centro. Cuanto más cerca de ti está alguien, más confía en ti.'; if (reduce) draw(performance.now()); return; }
      G.nodes.forEach((N, i) => { const [x, y] = P(N), d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = i; } });
      sel = best;
      if (best < 0) { cap.textContent = 'Toca una estrella para ver quién es, cómo está y con quién se junta.'; } else {
        const N = G.nodes[best], fr = [], fo = [];
        const pals = [];
        G.edges.forEach(e => { if (e.a !== best && e.b !== best) return; const o = G.nodes[e.a === best ? e.b : e.a].p.short; if (e.r >= 45) fr.push(o); else if (e.r < 0) fo.push(o); else pals.push(o); });
        cap.innerHTML = `<b>${esc(N.p.name)}</b> · ${esc(moodWord(S, mor(N.p)))}${LK ? ` · contigo: ${esc(LK.bossLabel(LK.boss(S, N.p.id)).toLowerCase())}` : ''}${N.lead ? ' · líder del vestuario' : ''}
          ${fr.length ? `<br>Uña y carne con ${esc(fr.slice(0, 3).join(', '))}` : pals.length ? `<br>Se junta con ${esc(pals.slice(0, 3).join(', '))}` : ''}${fo.length ? `<br>No traga a ${esc(fo.slice(0, 3).join(', '))}` : ''}`;
      }
      if (reduce) draw(performance.now());
    });
  }

  // ------------------------------------------------------------ Reloj de contratos
  function contracts(S) {
    const sq = W.squad(S, S.user).concat(W.reserve ? W.reserve(S) : []).filter(p => p.contract <= S.season + 1 && !(TL.Locker && TL.Locker.onLoan(S, p.id)));
    const worth = p => (TL.Deleg && TL.Deleg.worth ? TL.Deleg.worth(S, p) : p.ovr >= 70);
    const row = p => `<div class="ct-row ${worth(p) ? 'keep' : ''}"><span class="ct-pos">${esc(F.POS_ES[p.pos] || p.pos)}</span><div class="grow"><b>${esc(p.short)}</b><small>${p.age} años${p.res ? ' · filial' : ''}</small></div><em>${worth(p) ? 'Merece la pena' : 'Puede irse'}</em></div>`;
    const now = sq.filter(p => p.contract <= S.season).sort((a, b) => b.ovr - a.ovr), next = sq.filter(p => p.contract === S.season + 1).sort((a, b) => b.ovr - a.ovr);
    const deleg = TL.Deleg && TL.Deleg.on(S, 'ren');
    const body = (now.length ? `<div class="ct-h bad">${ic('stopwatch')}Acaban este verano</div>${now.map(row).join('')}` : '')
      + (next.length ? `<div class="ct-h">${ic('calendar')}Acaban el verano que viene</div>${next.slice(0, 8).map(row).join('')}` : '')
      || '<p class="hud-note">Nadie acaba contrato pronto. La IA bosteza.</p>';
    return card('Reloj de contratos', 'CONTRACT.CLK', `${body}
      <p class="hud-note">${deleg ? 'Las renovaciones las lleva la secretaría técnica.' : 'Si se te pasa la fecha, se van gratis.'}</p>
      ${now.length || next.length ? '<button class="hud-go" data-act="renewals">Renovaciones ›</button>' : ''}`, 'span2 ctr');
  }

  // ------------------------------------------------------------ Multiverso
  const MV_N = 400;
  function multiverseData(S, salt) {
    return cached(S, 'mv', () => {
      const L = league(S);
      if (!L) return null;
      const ids = L.clubs, str = strengths(S), T = TL.Season.table(S), base = {};
      T.forEach(r => { base[r.id] = [r.pts, r.gf - r.gc]; });
      const rem = [];
      for (let w = S.week; w < S.fixtures.length; w++) for (const m of S.fixtures[w]) if (m[2] < 0) rem.push(m);
      const hist = new Array(ids.length).fill(0);
      for (let k = 0; k < MV_N; k++) {
        const pts = {}, gd = {};
        for (const id of ids) { pts[id] = base[id][0]; gd[id] = base[id][1]; }
        for (const [h, a] of rem) {
          const [hg, ag] = TL.Engine.quickScore(str[h] || 60, str[a] || 60);
          gd[h] += hg - ag; gd[a] += ag - hg;
          if (hg > ag) pts[h] += 3; else if (ag > hg) pts[a] += 3; else { pts[h]++; pts[a]++; }
        }
        let r = 1;
        for (const id of ids) if (id !== S.user && (pts[id] > pts[S.user] || (pts[id] === pts[S.user] && gd[id] > gd[S.user]))) r++;
        hist[r - 1]++;
      }
      return { hist, rem: rem.length, n: ids.length };
    }, salt);
  }
  const share = v => (v >= 0.9 ? 'en casi todos los universos' : v >= 0.65 ? 'en la mayoría de universos' : v >= 0.4 ? 'en unos universos sí y en otros no' : v >= 0.15 ? 'en pocos universos' : v > 0.01 ? 'en casi ningún universo' : 'en ningún universo');
  function multiverse(S) {
    const M = multiverseData(S, UI.mvSalt);
    if (!M) return '';
    if (!M.rem) return card('Multiverso', 'MULTIVERSE.SIM', '<p class="hud-note">La liga ya está jugada. Solo queda un universo: este.</p>', 'span2');
    const { hist, n } = M, mx = Math.max(...hist), tgt = (S.board && S.board.target) || n;
    const PI = TL.Season.promoInfo(S), rel = PI.relegate, pro = PI.promote;
    let acc = 0, lo = 1, hi = n;
    for (let i = 0; i < n; i++) { acc += hist[i]; if (acc / MV_N < 0.25) lo = i + 2; if (acc / MV_N >= 0.75) { hi = i + 1; break; } }
    lo = Math.min(lo, hi);
    const modeP = hist.indexOf(mx) + 1;
    const sum = (a, b) => hist.slice(a, b).reduce((x, y) => x + y, 0) / MV_N;
    const pOk = sum(0, tgt), pDown = rel ? sum(n - rel, n) : 0, pUp = pro ? sum(0, pro) : 0, pTitle = hist[0] / MV_N;
    const bars = hist.map((v, i) => {
      const zone = i < tgt ? 'ok' : rel && i >= n - rel ? 'down' : '';
      return `<div class="mv-b ${zone}" style="--h:${(v / mx * 100).toFixed(1)}%;--i:${i}"><i></i><span>${i === 0 || i === n - 1 || i + 1 === tgt || (i + 1) % 5 === 0 ? i + 1 : ''}</span></div>`;
    }).join('');
    const lines = [`<li>Lo que más se repite: <b>${modeP}º</b>. La mitad de las veces acabas ${lo === hi ? `${lo}º` : `entre ${lo}º y ${hi}º`}.</li>`, `<li>Objetivo (${esc((S.board.text || '').toLowerCase())}): lo cumples <b>${share(pOk)}</b>.</li>`];
    if (pro) lines.push(`<li>Ascenso: <b>${share(pUp)}</b>.</li>`);
    else if (pTitle > 0.01) lines.push(`<li>Campeón: <b>${share(pTitle)}</b>.</li>`);
    if (rel) lines.push(`<li>Descenso: <b>${share(pDown)}</b>.</li>`);
    return card('Multiverso', 'MULTIVERSE.SIM', `<p class="hud-note">${MV_N} universos paralelos jugando los ${M.rem} partidos que quedan de liga. Cada barra es un puesto final: cuanto más alta, más veces acabas ahí.</p>
      <div class="mv" style="--n:${n}">${bars}</div>
      <div class="mv-key"><span class="ok">Objetivo</span>${rel ? '<span class="down">Descenso</span>' : ''}</div>
      <ul class="hud-say">${lines.join('')}</ul>
      <p class="hud-note">Tus resultados mueven las barras. Los universos no saben de lesiones, de moral ni de tus charlas: tú sí.</p>
      <button class="hud-go" data-act="hud-mv">Abrir otros ${MV_N} universos ›</button>`, 'span2 mvc');
  }

  // ------------------------------------------------------------ Espejo de la liga
  function mirror(S) {
    const L = league(S);
    if (!L) return '';
    const ids = L.clubs, str = strengths(S), T = TL.Season.table(S), row = {};
    T.forEach(r => { row[r.id] = r; });
    const age = id => { const sq = W.squad(S, id); return sq.length ? sq.reduce((t, p) => t + p.age, 0) / sq.length : 26; };
    const bench = id => { const sq = W.squad(S, id).map(p => p.ovr).sort((a, b) => b - a).slice(11, 18); return sq.length ? sq.reduce((a, b) => a + b, 0) / sq.length : 0; };
    const M = [
      { n: 'Calidad del once', f: id => str[id] || 0 },
      { n: 'Banquillo', f: bench },
      { n: 'Juventud', f: id => -age(id) },
      { n: 'Gasto en sueldos', f: id => W.wageBill(S, id), neutral: true },
      { n: 'Dinero en caja', f: id => S.clubs[id].cash },
      { n: 'Fama', f: id => S.clubs[id].rep },
      { n: 'Gol', f: id => (row[id] ? row[id].gf : 0) },
      { n: 'Defensa', f: id => -(row[id] ? row[id].gc : 0) }
    ];
    const played = row[S.user] && row[S.user].pj > 0;
    const out = M.filter(m => played || (m.n !== 'Gol' && m.n !== 'Defensa')).map(m => {
      const vals = ids.map(id => ({ id, v: m.f(id) })).sort((a, b) => b.v - a.v), n = vals.length;
      const rank = vals.findIndex(x => x.id === S.user), q = n > 1 ? rank / (n - 1) : 0;
      const lo = vals[n - 1].v, hi = vals[0].v, span = hi - lo || 1;
      const word = m.neutral ? (q <= 0.15 ? 'De los que más gastan' : q >= 0.85 ? 'De los que menos gastan' : 'En la media')
        : rank === 0 ? 'El mejor de la liga' : q <= 0.25 ? 'Por arriba' : q < 0.75 ? 'En la media' : rank === n - 1 ? 'El peor de la liga' : 'Por abajo';
      const dots = vals.map(x => `<i class="${x.id === S.user ? 'me' : ''}" style="--x:${((x.v - lo) / span * 100).toFixed(1)}%"></i>`).join('');
      return `<div class="mr-row"><span>${esc(m.n)}</span><div class="mr-track">${dots}</div><em class="${m.neutral ? '' : q <= 0.25 ? 'up' : q >= 0.75 ? 'dn' : ''}">${esc(word)}</em></div>`;
    }).join('');
    return card('Espejo de la liga', 'LEAGUE.MIRROR', `<p class="hud-note">Tú, en verde; cada punto es un club de tu liga. A la derecha, lo mejor.</p>${out}`, 'span2 mirror');
  }

  // ------------------------------------------------------------ Caja negra de la directiva
  function blackbox(S) {
    const h = (S.hud || []).filter(x => x.s === S.season);
    const led = ((S.pz && S.pz.led) || []).filter(x => x.s === S.season);
    if (h.length < 2) return card('Caja negra', 'FLIGHT.REC', '<p class="hud-note">Graba la confianza de la directiva jornada a jornada. Juega un par de partidos y verás la curva.</p>', 'span2 bb');
    const Wd = 320, H = 110, n = h.length, X = i => 10 + i * ((Wd - 20) / Math.max(1, n - 1)), Y = v => 8 + (1 - v / 100) * (H - 16);
    const ult = TL.Presion ? TL.Presion.ULT_AT : 30;
    const pts = h.map((x, i) => `${X(i).toFixed(1)},${Y(x.conf).toFixed(1)}`).join(' ');
    const area = `M${X(0)} ${H} L${pts.split(' ').join(' L')} L${X(n - 1)} ${H} Z`;
    const why = x => { const e = led.filter(y => y.w === x.w).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)); return e.slice(0, 2).map(y => y.t).join(' · '); };
    const dots = h.map((x, i) => { const r = x.gf > x.ga ? 'v' : x.gf < x.ga ? 'd' : 'e';
      return `<circle class="bb-p ${r}" cx="${X(i).toFixed(1)}" cy="${Y(x.conf).toFixed(1)}" r="4.5" data-act="hud-bb" data-t="${esc(`Jornada ${x.w + 1} · ${x.gf}-${x.ga}${why(x) ? ' · ' + why(x) : ''}`)}" tabindex="0"/>`; }).join('');
    // Qué la hunde y qué la salva en lo que va de temporada
    const grp = {};
    for (const x of led) { const k = x.t.replace(/\d+º/g, '#').replace(/ ante .*/, ''); (grp[k] || (grp[k] = { t: x.t.replace(/ ante .*/, ''), d: 0, n: 0 })); grp[k].d += x.d; grp[k].n++; }
    const g = Object.values(grp), down = g.filter(x => x.d < -0.5).sort((a, b) => a.d - b.d).slice(0, 3), up = g.filter(x => x.d > 0.5).sort((a, b) => b.d - a.d).slice(0, 3);
    const mag = d => (Math.abs(d) >= 10 ? 'Mucho' : Math.abs(d) >= 4 ? 'Bastante' : 'Algo');
    const li = (x, cl) => `<li class="${cl}"><span>${esc(x.t)}${x.n > 1 ? ` <small>(${x.n} veces)</small>` : ''}</span><b>${mag(x.d)}</b></li>`;
    return card('Caja negra', 'FLIGHT.REC', `<div class="bb-chart"><svg viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none" aria-label="Confianza de la directiva esta temporada">
        <defs><linearGradient id="bbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ef0ff" stop-opacity=".35"/><stop offset="1" stop-color="#3ef0ff" stop-opacity="0"/></linearGradient></defs>
        <rect class="bb-danger" x="0" y="${Y(ult).toFixed(1)}" width="${Wd}" height="${(H - Y(ult)).toFixed(1)}"/>
        <line class="bb-ult" x1="0" x2="${Wd}" y1="${Y(ult).toFixed(1)}" y2="${Y(ult).toFixed(1)}"/>
        <path class="bb-area" d="${area}"/><polyline class="bb-line" points="${pts}"/>${dots}</svg><span class="bb-ultl">Zona de ultimátum</span></div>
      <p class="bb-cap" aria-live="polite">Toca un punto para ver qué pasó esa jornada.</p>
      <div class="bb-two"><div><div class="bb-h dn">Lo que te hunde</div><ul>${down.map(x => li(x, 'dn')).join('') || '<li><span>Nada de momento</span></li>'}</ul></div>
      <div><div class="bb-h up">Lo que te salva</div><ul>${up.map(x => li(x, 'up')).join('') || '<li><span>Nada de momento</span></li>'}</ul></div></div>`, 'span2 bb');
  }

  // ------------------------------------------------------------ Terminal: preguntar al sistema
  const SUG = ['¿Me echan?', 'Lesionados', 'Cansados', 'Contratos', 'Rival', '¿Qué fichar?', 'Dinero', 'Moral', 'Goleadores', 'Futuro'];
  const go = (tab, label, extra) => ({ tab, label, extra });
  function ask(S, q0) {
    const q = norm(q0), sq = W.squad(S, S.user), out = [], acts = [];
    const has = re => re.test(q);
    const list = (arr, f, max) => arr.slice(0, max || 6).map(f).join(', ') + (arr.length > (max || 6) ? ` y ${arr.length - (max || 6)} más` : '');
    if (!q) return { lines: ['Escribe algo. O pulsa el micro y habla, que para eso estamos en el futuro.'] };
    if (has(/^(hola|buenas|ey|hey|que pasa)/)) out.push(`Buenas, ${S.manager}. Aquí TOUCHLINE//OS, versión cuñado. Pregunta lo que quieras del club.`);
    else if (has(/quien eres|que eres|como funcionas/)) out.push('Soy el sistema del club. Funciono con un router de 2009 y la nevera del utillero. Sé todo lo que pasa aquí dentro.');
    else if (has(/chiste|broma|gracia/)) out.push(['¿Qué le dice un árbitro a otro? Nada: no se ven ni entre ellos.', 'Mi algoritmo predice que el VAR va a tardar. Acierto siempre.', 'El presidente me ha pedido que le calcule el sueldo ideal del míster. Me ha salido negativo.'][Math.floor(Math.random() * 3)]);
    else if (has(/ayuda|help|comando|que (puedes|sabes)|^\s*$/)) out.push(`Pregúntame por: ${gx(S, 'lesionados, cansados', 'lesionadas, cansadas')}, moral, contratos, rival, fichajes, dinero, la directiva, ${gx(S, 'goleadores', 'goleadoras')}, jóvenes, la tabla o el futuro. También vale con la voz.`);
    else if (has(/lesion|enfermer|rot[oa]s?\b|bajas?\b|tocad/)) {
      const inj = sq.filter(p => p.inj > 0).sort((a, b) => b.inj - a.inj);
      out.push(inj.length ? `En la enfermería: ${list(inj, p => `${p.short} (${p.inj === 1 ? 'vuelve la semana que viene' : `${p.inj} semanas`})`)}.` : gx(S, 'Nadie lesionado. Toca madera, que la IA no tiene.', 'Nadie lesionada. Toca madera, que la IA no tiene.'));
      const sus = sq.filter(p => p.sus > 0);
      if (sus.length) out.push(`${gx(S, "Sancionados", "Sancionadas")}: ${list(sus, p => p.short)}.`);
      if (inj.length) acts.push(go('tactics', 'Rehacer el once'));
    } else if (has(/cansad|fatiga|fisic|piernas|rotar|rotacion|fundid/)) {
      const t = sq.filter(p => !(p.inj > 0) && p.fit < 78).sort((a, b) => a.fit - b.fit);
      out.push(t.length ? `${gx(S, 'Van justos', 'Van justas')} de piernas: ${list(t, p => `${p.short} (${p.fit < 65 ? gx(S, 'fundido', 'fundida') : gx(S, 'cansado', 'cansada')})`)}. Si juegan, rinden menos y se rompen más.` : gx(S, 'Todos frescos. Puedes apretar.', 'Todas frescas. Puedes apretar.'));
      if (t.length) acts.push(go('tactics', 'Rotar en Tácticas'));
    } else if (has(/moral|triste|enfad|morros|animo|content[oa]|feliz|vestuario/)) {
      const bad = sq.filter(p => mor(p) < 45).sort((a, b) => mor(a) - mor(b)), good = sq.filter(p => mor(p) >= 80);
      out.push(bad.length ? `De morros: ${list(bad, p => p.short)}. Minutos, una charla o una barbacoa.` : 'Nadie de morros. El vestuario está tranquilo.');
      if (good.length) out.push(`${gx(S, 'Encantados', 'Encantadas')} de la vida: ${list(good, p => p.short, 4)}.`);
      acts.push(go('squad', 'Ir al vestuario'));
    } else if (has(/contrat|renov|acaba|libre|se va/)) {
      const ex = sq.filter(p => p.contract <= S.season).sort((a, b) => b.ovr - a.ovr), nx = sq.filter(p => p.contract === S.season + 1);
      out.push(ex.length ? `Acaban este verano: ${list(ex, p => p.short)}.` : 'Nadie acaba contrato este verano.');
      if (nx.length) out.push(`El verano que viene: ${list(nx, p => p.short, 4)}.`);
      if (ex.length || nx.length) acts.push({ act: 'renewals', label: 'Renovaciones' });
    } else if (has(/rival|proximo|siguiente|contra quien|quien toca/)) {
      const nx = TL.Intel && TL.Intel.next(S);
      if (!nx) out.push('No hay partido a la vista. Descansa.');
      else {
        const o = S.clubs[nx.opp], T = TL.Season.table(S), p = T.findIndex(r => r.id === nx.opp), r = T[p];
        const f5 = r ? r.form.slice(-5) : [], wv = f5.filter(x => x === 'V').length;
        out.push(`${nx.label}: ${o.name}, ${nx.home ? 'en casa' : 'fuera'}.${r && !nx.cup ? ` Van ${p + 1}º.` : ''}${f5.length ? ` De sus últimos ${f5.length} partidos ha ganado ${wv === 0 ? 'ninguno' : wv}.` : ''}`);
        acts.push({ dock: 'rival', label: 'Ver el informe' });
      }
    } else if (has(/fich|mercado|necesit|refuerz|comprar|falta/)) {
      const D = depthData(S).slice().sort((a, b) => a.score - b.score), w = D[0];
      out.push(w.score < 4 ? `Lo que más cojea: ${w.g.n.toLowerCase()} (${w.q[0].toLowerCase()}, ${w.dp[0].toLowerCase()}).` : 'No hay ningún puesto que pida refuerzo urgente.');
      if (D[1] && D[1].score < 3) out.push(`Después: ${D[1].g.n.toLowerCase()}.`);
      out.push(`Caja: ${U.money(S.clubs[S.user].cash)}.`);
      if (w.score < 4) acts.push({ act: 'hud-market', pos: w.want, label: `Buscar ${F.POS_ES[w.want] || w.want}` });
    } else if (has(/dinero|pasta|caja|finanz|presupuest|cuenta|banco|saldo|pobre|rico/)) {
      const Fn = TL.Hud && TL.Hud.finance ? TL.Hud.finance(S) : null;
      out.push(`En caja: ${U.money(S.clubs[S.user].cash)}.${Fn ? ` ${Fn.cash < 0 ? 'Estás en números rojos: la liga quita puntos si sigues así.' : Fn.weeks === Infinity ? 'Al ritmo de las últimas jornadas, entra más de lo que sale.' : `Al ritmo de las últimas jornadas, te llega para ${Fn.weeks} semanas.`}` : ''}`);
      acts.push(go('club', 'Ver el club'));
    } else if (has(/silla|despid|directiva|president|objetivo|\becha|ultimatum|puesto de trabajo/)) {
      const c = S.board.conf, ds = TL.Presion ? TL.Presion.dangers(S) : [];
      out.push(c >= 60 ? 'Tranquilo: la directiva está contenta contigo.' : c >= 40 ? 'De momento no. Pero el presidente ya mira la tabla con lupa.' : c >= 30 ? 'Estás cerca del ultimátum. Gana ya.' : 'Estás en la cuerda floja. Cada partido cuenta.');
      out.push(`Objetivo: ${(S.board.text || '—').toLowerCase()}.`);
      ds.forEach(d => out.push(`${d.t}. ${d.sub}`));
      const cs = TL.Presion ? TL.Presion.causes(S, 2) : [];
      if (cs.length) out.push(`Lo último que ha pesado: ${cs.map(x => x.t).join('; ')}.`);
      acts.push({ dock: 'ahora', label: 'Ver la caja negra' });
    } else if (has(/gol|pichichi|goleador|marca|asist/)) {
      const top = sq.map(p => ({ p, g: (S.stats[p.id] || [])[1] || 0, a: (S.stats[p.id] || [])[2] || 0 })).filter(x => x.g || x.a).sort((a, b) => b.g - a.g || b.a - a.a);
      out.push(top.length ? `${gx(S, 'Tus goleadores', 'Tus goleadoras')}: ${list(top, x => `${x.p.short} ${x.g}${x.a ? ` (+${x.a} asist.)` : ''}`, 5)}.` : 'Aún no ha marcado nadie. Alguien tendrá que estrenarse.');
    } else if (has(/joven|cantera|promesa|chaval|filial|futuro jugador|perla/)) {
      const y = sq.concat(W.reserve ? W.reserve(S) : []).filter(p => p.age <= 21 && p.pot >= p.ovr + 7).sort((a, b) => b.pot - a.pot);
      out.push(y.length ? `${gx(S, 'Los que pueden ser algo', 'Las que pueden ser algo')}: ${list(y, p => `${p.short} (${p.age})${p.res ? ' del filial' : ''}`, 5)}. Necesitan minutos.` : 'No hay ninguna perla a la vista. Toca ojear.');
    } else if (has(/tabla|clasific|posicion|como vamos|que puesto|lider/)) {
      const T = TL.Season.table(S), p = T.findIndex(r => r.id === S.user);
      if (p < 0) out.push('Ahora mismo no estás en una liga.');
      else { const me = T[p], tg = S.board.target || T.length, ref = T[Math.min(T.length, tg) - 1];
        out.push(`Vas ${p + 1}º con ${me.pts} puntos.`);
        if (p + 1 > tg && ref) out.push(`Para el objetivo te faltan ${ref.pts - me.pts > 0 ? `${ref.pts - me.pts} puntos` : 'unos goles'} con el ${tg}º.`);
        else out.push('Estás dentro del objetivo.');
        acts.push(go('league', 'Ver la tabla')); }
    } else if (has(/futuro|multiverso|acabar|final de temporada|donde acab|desciend|ascend|campeon/)) {
      out.push('He jugado el resto de la liga cientos de veces. Mira el multiverso.');
      acts.push({ dock: 'liga', label: 'Abrir el multiverso' });
    } else if (has(/supertecnic|tecnica|supertiro|superparada|superpase|superentrada|\balmas?\b|despert|album|anime|shonen|magia/)) {
      if (!TL.Tecnicas || !(TL.Events && TL.Events.fantasy(S))) out.push('En esta partida no hay supertécnicas: fútbol de toda la vida.');
      else {
        const T = TL.Tecnicas, who = c => TL.World.squad(S, c).map(p => [p, T.of(S, p)]).filter(x => x[1]).sort((a, b) => b[0].ovr - a[0].ovr);
        const mineT = who(S.user), nx = TL.Intel && TL.Intel.next(S), oppT = nx ? who(nx.opp) : [];
        out.push(mineT.length ? `Supertécnicas en tu plantilla: ${list(mineT, x => `${x[0].short} (${x[1].name})`, 4)}.` : `Nadie en tu plantilla tiene supertécnica. Hacen falta ${gx(S, 'jugadores muy buenos', 'jugadoras muy buenas')} en lo suyo o almas de leyenda.`);
        if (nx) out.push(oppT.length ? `${S.clubs[nx.opp].name} tiene: ${list(oppT, x => `${x[0].short} (${x[1].name})`, 3)}.` : `${S.clubs[nx.opp].name} no tiene supertécnicas. Partido de los de antes.`);
        out.push('Cada una sale pocas veces y cansa mucho. En el partido, con el botón Supertécnicas, eliges quién la saca.');
        acts.push(go('squad', 'Ir a las almas'));
      }
    } else if (has(/te quiero|gracias|crack|maquina|fiera/)) out.push('De nada. Si ganamos, quiero un aumento de RAM.');
    else if (has(/puta|mierda|joder|cabron|gilipollas/)) out.push('Tranquilo, que me pongo nervioso y se me calienta la nevera. Pregunta otra cosa.');
    else out.push(['No te he entendido. Y mira que he visto 9.000 partidos.', 'Eso no lo tengo en la base de datos. Prueba con «lesionados» o «contratos».', 'Error 404: pregunta no encontrada. Prueba con algo de fútbol.'][Math.floor(Math.random() * 3)]);
    return { lines: out, acts };
  }
  function terminal(S) {
    const chips = SUG.map(s => `<button class="ht-chip" data-act="ht-q" data-q="${esc(s)}">${esc(s)}</button>`).join('');
    return `<section class="hud-term"><div class="ht-head"><span>${ic('speech')}ORÁCULO</span><code>ASK.SH</code></div>
      <div class="ht-out" aria-live="polite"><p class="ht-a">&gt; Pregúntame lo que quieras del club. Con el teclado o con la voz.</p></div>
      <form class="ht-in" autocomplete="off"><span aria-hidden="true">&gt;</span><input type="text" name="q" placeholder="¿Quién está lesionado?" enterkeyhint="send" aria-label="Pregunta para el sistema">
        <button type="button" class="ht-mic" aria-label="Preguntar con la voz" hidden>${ic('mic')}</button><button type="submit" class="ht-send" aria-label="Preguntar">${ic('play')}</button></form>
      <div class="ht-chips">${chips}</div></section>`;
  }
  function answer(S, root, q, spoken) {
    const out = root.querySelector('.ht-out');
    if (!out) return;
    const r = ask(S, q);
    const acts = (r.acts || []).map(a => a.dock ? `<button class="hud-go" data-act="hud-dock" data-d="${a.dock}">${esc(a.label)} ›</button>`
      : a.act === 'hud-market' ? `<button class="hud-go" data-act="hud-market" data-pos="${a.pos}">${esc(a.label)} ›</button>`
      : a.act ? `<button class="hud-go" data-act="${a.act}">${esc(a.label)} ›</button>` : `<button class="hud-go" data-act="tab" data-tab="${a.tab}">${esc(a.label)} ›</button>`).join('');
    const box = document.createElement('div');
    box.className = 'ht-x';
    box.innerHTML = `<p class="ht-q">&gt; ${esc(q)}</p>${r.lines.map((l, i) => `<p class="ht-a" style="--d:${i * 0.35}s">${esc(l)}</p>`).join('')}${acts ? `<div class="ht-acts">${acts}</div>` : ''}`;
    out.appendChild(box);
    while (out.children.length > 4) out.removeChild(out.firstChild);
    out.scrollTop = out.scrollHeight;
    if (TL.SFX && TL.SFX.select) { try { TL.SFX.select(); } catch (e) { /* sin sonido */ } }
    if (spoken && window.speechSynthesis && r.lines[0]) {
      try { const u = new SpeechSynthesisUtterance(r.lines.slice(0, 2).join(' ')); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* sin voz */ }
    }
  }
  function mountTerminal(S, root) {
    const f = root.querySelector('.ht-in');
    if (!f) return;
    const inp = f.querySelector('input'), mic = f.querySelector('.ht-mic');
    f.addEventListener('submit', ev => { ev.preventDefault(); const q = inp.value.trim(); if (!q) return; answer(S, root, q); inp.value = ''; });
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR && mic) {
      mic.hidden = false;
      mic.addEventListener('click', () => {
        if (mic.classList.contains('rec')) return;
        let rec;
        try { rec = new SR(); } catch (e) { return; }
        rec.lang = 'es-ES'; rec.interimResults = false; rec.maxAlternatives = 1;
        mic.classList.add('rec'); inp.placeholder = 'Te escucho…';
        rec.onresult = e => { const t = e.results[0][0].transcript; answer(S, root, t, true); };
        rec.onerror = () => UI.toast('No te he oído bien. Prueba otra vez o escríbelo.');
        rec.onend = () => { mic.classList.remove('rec'); inp.placeholder = '¿Quién está lesionado?'; };
        try { rec.start(); } catch (e) { mic.classList.remove('rec'); }
      });
    }
  }

  // ------------------------------------------------------------ Dock
  const DOCK = [
    { k: 'ahora', n: 'Ahora', ic: 'bolt' },
    { k: 'rival', n: 'Rival', ic: 'binoculars' },
    { k: 'plantilla', n: 'Plantilla', ic: 'people' },
    { k: 'liga', n: 'Liga', ic: 'trophy' },
    { k: 'tu', n: 'Tú', ic: 'person' }
  ];
  function alerts(S) {
    const sq = W.squad(S, S.user), a = {};
    a.ahora = (TL.Presion && TL.Presion.dangers(S).length > 0) || S.board.conf < 35;
    a.plantilla = sq.some(p => mor(p) < 40) || (league(S) && depthData(S).some(r => r.dp[1] === 0));
    return a;
  }
  function dock(S, tab) {
    const al = alerts(S);
    return `<nav class="hud-dock" role="tablist" aria-label="Módulos del panel">${DOCK.map(d => `<button role="tab" aria-selected="${tab === d.k}" class="${tab === d.k ? 'on' : ''}" data-act="hud-dock" data-d="${d.k}">${ic(d.ic)}<span>${d.n}</span>${al[d.k] && tab !== d.k ? '<i class="hud-dot" aria-hidden="true"></i>' : ''}</button>`).join('')}</nav>`;
  }

  // ------------------------------------------------------------ Acciones
  const A = UI.actions;
  A['hud-dock'] = el => {
    UI.hudTab = el.dataset.d;
    if (TL.SFX && TL.SFX.select) { try { TL.SFX.select(); } catch (e) { /* nada */ } }
    if (UI.tab !== 'stats') { UI.tab = 'stats'; UI.render(false); return; }
    UI.refresh();
    const d = document.querySelector('.hud-dock');
    if (d && d.getBoundingClientRect().top < 0) d.scrollIntoView({ block: 'start' });
  };
  A['hud-rival'] = () => { UI.hudTab = 'rival'; UI.tab = 'stats'; if (TL.SFX && TL.SFX.tab) TL.SFX.tab(); UI.render(false); };
  A['hud-market'] = el => {
    if (UI.closeSheet) UI.closeSheet();
    UI.market.tab = 'search'; UI.market.f.pos = el.dataset.pos || ''; UI.market.f.sort = 'ovr'; UI.market.limit = 40;
    UI.tab = 'market'; UI.render(false);
  };
  A['hud-mv'] = () => { UI.mvSalt = (UI.mvSalt || 0) + 1; UI.refresh(); };
  A['hud-bb'] = el => { const cap = el.closest('.hud-card').querySelector('.bb-cap'); if (cap) cap.textContent = el.dataset.t; el.closest('svg').querySelectorAll('.bb-p.sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); };
  A['ht-q'] = el => { const root = el.closest('.hud'); if (root) answer(TL.Game.S, root, el.dataset.q); };

  function mount(S, root) {
    mountTerminal(S, root);
    mountConstellation(S, root);
  }

  TL.PanelX = { terminal, dock, stage, depth, constellation, contracts, multiverse, mirror, blackbox, mount, ask, strengths };
})();
