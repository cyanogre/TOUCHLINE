/* TOUCHLINE — árbol de habilidades del mánager en forma de grafo (Club → Mánager)
 *
 * En el centro estás tú. Lo que ya sabes brilla, lo que tienes al alcance se ve con su nombre y lo que viene después
 * se intuye en la niebla: al aprender un nodo se despliegan sus vecinos. Se arrastra para moverse y se pellizca
 * (o se usa la rueda / los botones) para acercar. La lógica de las habilidades está en js/manager.js.
 */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;
  const esc = s => U.esc(String(s == null ? '' : s));
  const MG = () => TL.Manager;

  const R = { root: 34, ks: 27, n: 22, br: 18, orbit: 17, fog: 5 };
  const ORBIT_R = 68, LIMIT = 470, MINW = 240, MAXW = 980;
  // Vista: viewBox actual, nodo elegido y lo que se acaba de desplegar (para animarlo)
  const st = { vb: null, sel: null, fresh: null, burst: null, club: null };

  // ------------------------------------------------------------ Geometría
  /** Las de «Tu sello» que se ven, repartidas en la órbita pequeña (o un hueco con interrogación si no hay ninguna). */
  function orbit(S) {
    const M = MG(), out = [];
    const list = M.BR.sel.nodes.map(n => n.id).filter(id => M.view(S, id));
    list.forEach((id, k) => { const a = (22.5 + 45 * k) * Math.PI / 180; out.push([id, [ORBIT_R * Math.sin(a), -ORBIT_R * Math.cos(a)]]); });
    if (!list.length) out.push(['sel?', [ORBIT_R * Math.sin(Math.PI / 8), -ORBIT_R * Math.cos(Math.PI / 8)]]);
    return out;
  }
  function nodes(S) {
    const M = MG(), out = [];
    for (const id in M.NODE) {
      const n = M.NODE[id];
      if (id === 'root' || n.orbit) continue;
      const v = M.view(S, id);
      if (v) out.push({ id, n, v, xy: n.xy });
    }
    for (const [id, xy] of orbit(S)) out.push(id === 'sel?' ? { id, n: null, v: 'fog', xy, orbit: true, ph: true } : { id, n: M.NODE[id], v: M.view(S, id), xy, orbit: true });
    return out;
  }
  const kind = x => !x.n ? 'orbit' : x.n.ks ? 'ks' : x.n.branch === 'br' ? 'br' : x.orbit ? 'orbit' : 'n';
  const color = n => { const M = MG(); if (!n) return '#ff7ab6'; if (n.branch === 'br') return '#e8e8e0'; return (M.BR[n.branch] || {}).col || '#b8f53d'; };
  /** Las dos ramas que une un puente (para su degradado). */
  function bridgeCols(n) {
    const M = MG(), a = n.links.map(x => M.NODE[x]).filter(Boolean);
    return a.length >= 2 ? [color(a[0]), color(a[1])] : ['#e8e8e0', '#e8e8e0'];
  }
  function label(name) {
    if (name.length <= 13) return [name];
    const mid = name.length / 2;
    let best = -1;
    for (let i = 0; i < name.length; i++) if (name[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return best < 0 ? [name] : [name.slice(0, best), name.slice(best + 1)];
  }
  const hex = (r, pts) => Array.from({ length: pts }, (_, k) => { const a = Math.PI / 6 + k * 2 * Math.PI / pts; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' ');

  // ------------------------------------------------------------ Pintar
  function nodeSvg(S, x) {
    const M = MG(), n = x.n, k = kind(x), v = x.v, c = color(n);
    const fresh = st.fresh && st.fresh.has(x.id) ? ' sk-new' : '';
    const burst = st.burst === x.id ? ' sk-burst' : '';
    const sel = st.sel === x.id ? ' sel' : '';
    const pos = `transform="translate(${x.xy[0].toFixed(1)} ${x.xy[1].toFixed(1)})"`;
    if (v === 'fog') {
      return `<g class="sk-n st-fog${fresh}${sel}" data-sk="${x.id}" ${pos}><circle class="hit" r="16"/><circle class="dot" r="${x.ph ? 9 : R.fog}"/>${x.ph ? '<text class="q" y="4">?</text>' : ''}</g>`;
    }
    const raw = M.raw(S, x.id), l = M.lvl(S, x.id), can = M.can(S, x.id);
    const asleep = raw && !l, r = R[k];
    const shape = k === 'ks' ? `<polygon class="body" points="${hex(r, 6)}"/>`
      : k === 'br' ? `<rect class="body" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="5" transform="rotate(45)"/>`
      : `<circle class="body" r="${r}"/>`;
    // Gelatina: el canto por debajo, la luz por dentro y el brillo de arriba
    const low = shape.replace('class="body"', 'class="low"'), luz = shape.replace('class="body"', 'class="luz"');
    const bri = `<ellipse class="bri" cx="${(-r * 0.2).toFixed(1)}" cy="${(-r * 0.62).toFixed(1)}" rx="${(r * 0.46).toFixed(1)}" ry="${(r * 0.17).toFixed(1)}" transform="rotate(-14)"/>`;
    const ring = k === 'ks' ? `<polygon class="ring" points="${hex(r + 5, 6)}"/>` : k === 'br' ? '' : `<circle class="ring" r="${r + 5}"/>`;
    const icn = n.branch === 'br' ? 'puzzle' : (M.BR[n.branch] || {}).ic || 'star';
    const is = k === 'ks' ? 24 : k === 'orbit' ? 16 : 19;
    let pips = '';
    if (n.max > 1) {
      const gap = 8, x0 = -(n.max - 1) * gap / 2;
      pips = `<g class="pips" transform="translate(0 ${-(r + 9)})">${Array.from({ length: n.max }, (_, i) => `<circle cx="${x0 + i * gap}" r="2.6" class="${i < raw ? (asleep ? 'off' : 'on') : ''}"/>`).join('')}</g>`;
    }
    const lines = label(n.name);
    const lbl = `<text class="lbl" y="${r + 15}">${lines.map((t, i) => `<tspan x="0" dy="${i ? 12 : 0}">${esc(t)}</tspan>`).join('')}</text>`;
    const cls = ['sk-n', `st-${v}`, `k-${k}`, can.ok ? 'can' : '', asleep ? 'asleep' : '', can.closed ? 'closed' : '', raw >= n.max ? 'max' : ''].join(' ');
    const grad = k === 'br' ? ` style="--c:${c};--c1:${bridgeCols(n)[0]};--c2:${bridgeCols(n)[1]}"` : ` style="--c:${c}"`;
    return `<g class="${cls}${fresh}${burst}${sel}" data-sk="${x.id}" ${pos}${grad}><circle class="hit" r="${r + 10}"/>${ring}<g transform="translate(0 3.5)">${low}</g>${shape}${luz}${bri}
      <use href="#i-${icn}" x="${-is / 2}" y="${-is / 2}" width="${is}" height="${is}" class="icn"/>${pips}${lbl}${burst ? `<circle class="boom" r="${r}"/>` : ''}</g>`;
  }
  function edgesSvg(S, list) {
    const M = MG(), at = {}, seen = new Set(), out = [];
    for (const x of list) at[x.id] = x;
    at.root = { id: 'root', v: 'own', xy: [0, 0] };
    for (const x of list.concat([at.root])) {
      const links = x.id === 'root' ? M.NODE.root.links : x.n ? x.n.links : ['root'];
      for (const y of links) {
        const o = at[y];
        if (!o) continue;
        const key = x.id < y ? x.id + '|' + y : y + '|' + x.id;
        if (seen.has(key)) continue;
        seen.add(key);
        const a = x.xy, b = o.xy, vs = [x.v, o.v];
        const cls = vs.includes('fog') ? 'fog' : vs[0] === 'own' && vs[1] === 'own' ? 'lit' : 'path';
        const n = x.id === 'root' ? o.n : o.id === 'root' ? x.n : (x.v === 'own' ? o.n : x.n);
        const fresh = st.fresh && (st.fresh.has(x.id) || st.fresh.has(y)) ? ' sk-new' : '';
        const len = Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(0);
        out.push(`<line class="sk-e ${cls}${fresh}" style="--c:${color(n)};--len:${len}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`);
      }
    }
    return out.join('');
  }
  function rootSvg(S) {
    const m = S.mgr, need = MG().xpToNext(m.level), f = Math.min(1, m.xp / need);
    const r = R.root + 6, C = 2 * Math.PI * r;
    return `<g class="sk-root${st.sel === 'root' ? ' sel' : ''}" data-sk="root"><circle class="hit" r="${R.root + 10}"/>
      <circle class="halo" r="${R.root + 16}"/><circle class="track" r="${r}"/>
      <circle class="xp" r="${r}" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90)"/>
      <circle class="body" r="${R.root}"/><circle class="luz" r="${R.root}"/><ellipse class="bri" cx="-6" cy="${-R.root * 0.7}" rx="${R.root * 0.42}" ry="${R.root * 0.13}" transform="rotate(-12)"/><text class="lv" y="6">${m.level}</text><text class="tu" y="${R.root - 9}">nivel</text></g>`;
  }
  function svg(S) {
    const list = nodes(S);
    const rings = [120, 215, 305].map(r => `<circle r="${r}"/>`).join('');
    const axes = MG().TREE.filter(b => b.ang != null).map(b => `<text class="ax" style="--c:${b.col}" transform="rotate(${b.ang}) translate(0 -${b.id === 'pre' ? 425 : 352}) rotate(${-b.ang})" y="4">${esc(b.name)}</text>`).join('');
    return `<svg id="sk-svg" viewBox="${(st.vb || start(S)).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Árbol de habilidades">
      <defs><radialGradient id="sk-bg" cx="0" cy="0" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--mid)"/><stop offset=".5" style="stop-color:var(--surface2)"/><stop offset="1" style="stop-color:var(--bg2)"/></radialGradient>
        <radialGradient id="sk-luz" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <circle r="520" fill="url(#sk-bg)"/><g class="sk-rings">${rings}</g><g class="sk-axes">${axes}</g>
      <g class="sk-edges">${edgesSvg(S, list)}</g>${rootSvg(S)}<g class="sk-nodes">${list.map(x => nodeSvg(S, x)).join('')}</g></svg>`;
  }

  // ------------------------------------------------------------ Panel de detalle
  /** Los niveles de una habilidad: lo que ya haces y lo que harías. */
  function nivHtml(S, n, raw) {
    const M = MG();
    if (!n.niv || !n.niv.length) return '';
    if (n.max === 1) return `<p class="sk-what">${M.tx(S, n.niv[0])}</p>`;
    return `<ol class="niv">${n.niv.map((t, i) => `<li class="${i < raw ? 'own' : i === raw ? 'next' : ''}"><i>${i < raw ? TL.ic('check') : i + 1}</i><span>${M.tx(S, t)}</span></li>`).join('')}</ol>`;
  }
  /** Lo que queda por usar y lo que te ha dado hasta hoy. */
  function usoHtml(S, id, raw) {
    const OF = TL.Oficio;
    if (!OF || !raw) return '';
    const L = OF.status(S, id), g = OF.given(S, id);
    return (L.length ? `<p class="sk-left">${L.map(esc).join('<br>')}</p>` : '') +
      (g ? `<p class="sk-gave"><b>${g.n === 1 ? 'Te ha servido una vez' : `Te ha servido ${g.n} veces`}${g.eur > 0 ? `: ${TL.U.money(g.eur)}` : ''}.</b>${g.t ? ` La última: ${esc(g.t)}` : ''}</p>` : '');
  }
  function panel(S) {
    const M = MG(), m = S.mgr, id = st.sel;
    if (!id || id === 'root') {
      const owned = Object.keys(m.skills).filter(k => m.skills[k] > 0).length;
      return `<div class="sk-p-row"><div class="grow"><b>${esc(S.manager)}</b><small>Nivel ${m.level} · ${owned ? `${owned} habilidad${owned > 1 ? 'es' : ''} aprendida${owned > 1 ? 's' : ''}` : 'aún sin habilidades'}</small></div>
        ${m.points ? `<span class="sk-pts">${m.points} punto${m.points > 1 ? 's' : ''}</span>` : ''}</div>
        ${m.redo && M.spent(S) ? `<p class="note">El árbol ha cambiado: ahora cada habilidad hace una cosa concreta. Puedes repartir tus puntos otra vez.</p><button class="btn sm primary block" data-act="of-redo">Repartir los puntos de nuevo</button>` : ''}
        <p class="note">${m.points ? 'Toca un nodo que brille para aprenderlo. Al aprender, se despliegan sus vecinos.' : 'Ganas puntos al subir de nivel: con cada partido, y más con victorias, objetivos y títulos.'}</p>`;
    }
    if (id === 'sel?') return `${close()}<div class="sk-p-row"><div class="grow"><b>Tu sello</b><small>Habilidades secretas</small></div></div>
      <p class="note">Hay habilidades que solo existen para quien eres de verdad. Aparecen aquí, cerca de ti, cuando la prensa ya te ha puesto mote.</p>`;
    const n = M.NODE[id], v = M.view(S, id);
    if (!n || !v) { st.sel = null; return panel(S); }
    if (v === 'fog') return `${close()}<div class="sk-p-row"><div class="grow"><b>???</b><small>Sin descubrir</small></div></div>
      <p class="note">Aprende algo a su lado para descubrir qué es.</p>`;
    const raw = M.raw(S, id), l = M.lvl(S, id), can = M.can(S, id);
    const br = M.BR[n.branch];
    const where = n.branch === 'br' ? `Puente · ${n.links.map(x => M.BR[M.NODE[x].branch].name).join(' ↔ ')}` : n.ks ? `Maestría · ${br.name}` : br.name;
    const pips = n.max > 1 ? `<span class="pips">${Array.from({ length: n.max }, (_, k) => `<i class="${k < raw ? (raw && !l ? 'off' : 'on') : ''}"></i>`).join('')}</span>` : raw ? '<span class="tag new">Aprendida</span>' : '';
    const cost = !can.ok ? '' : n.cost > 1 ? `Cuesta ${n.cost} puntos` : 'Cuesta 1 punto';
    const why = can.ok ? cost : can.hidden ? '' : can.reason;
    const btn = raw >= n.max ? '' : `<button class="btn sm ${can.ok ? 'primary' : ''}" data-act="skill" data-id="${id}" ${can.ok ? '' : 'disabled'}>${raw ? 'Mejorar' : 'Aprender'}</button>`;
    return `${close()}<div class="sk-p-row" style="--c:${color(n)}"><span class="sk-p-ic">${TL.ic ? TL.ic(n.branch === 'br' ? 'puzzle' : br.ic) : ''}</span>
      <div class="grow"><b>${esc(n.name)}</b><small>${esc(where)}</small></div>${pips}</div>
      <p class="sk-desc">${esc(M.tx(S, n.desc))}</p>
      ${nivHtml(S, n, raw)}${n.donde && !n.hidden ? `<p class="sk-donde">${TL.ic('pin')}<span>${esc(M.tx(S, n.donde))}</span></p>` : ''}${usoHtml(S, id, M.lvl(S, id))}
      ${n.pista && !raw ? `<p class="note">${esc(n.pista)}</p>` : ''}
      <div class="sk-p-row sk-p-foot"><span class="note grow ${can.closed ? 'closed-why' : ''}">${esc(why || '')}</span>${btn}</div>`;
  }
  const close = () => '<button class="sk-x" data-skx aria-label="Cerrar">×</button>';

  /** Lista accesible (y para quien prefiera leer): lo que se ve del grafo. */
  function listHtml(S) {
    const M = MG();
    const rows = nodes(S).filter(x => x.n && x.v !== 'fog').sort((a, b) => (a.v === 'own' ? 0 : 1) - (b.v === 'own' ? 0 : 1)).map(x => {
      const n = x.n, raw = M.raw(S, x.id), can = M.can(S, x.id);
      return `<li><span class="grow"><b>${esc(n.name)}</b> <small class="muted">${raw ? `nivel ${raw}/${n.max}` : 'por aprender'}</small><br><small>${esc(M.tx(S, n.desc))}</small>${nivHtml(S, n, raw)}</span>
        ${raw >= n.max ? '' : `<button class="btn sm ${can.ok ? 'primary' : ''}" data-act="skill" data-id="${x.id}" ${can.ok ? '' : 'disabled'}>${raw ? 'Mejorar' : 'Aprender'}</button>`}</li>`;
    }).join('');
    return `<details class="sk-list"><summary>Ver como lista</summary><ul>${rows}</ul></details>`;
  }

  /** Lo que devuelve la pestaña Club → Mánager. */
  function html(S) {
    const m = S.mgr, need = MG().xpToNext(m.level);
    return `<section class="card sk-card">
      <div class="sk-head"><div class="mgr-badge num">${m.level}</div>
        <div class="grow"><div class="sk-name">${esc(S.manager)}</div>
          <div class="note">Nivel ${m.level} · ${m.xp}/${need} XP</div><div class="bar" style="margin-top:6px"><i style="width:${m.xp / need * 100}%"></i></div></div>
        <div class="sk-pts-big ${m.points ? 'on' : ''}"><b class="num">${m.points}</b><small>punto${m.points === 1 ? '' : 's'}</small></div></div>
      <div id="sk-slot"><div class="sk-stage${st.full ? ' full' : ''}" id="sk-stage">${svg(S)}
        <div class="sk-tools"><button data-skz="full" class="sk-full" aria-label="${st.full ? 'Salir de pantalla completa' : 'Pantalla completa'}">${st.full ? '✕' : '⛶'}</button><button data-skz="in" aria-label="Acercar">+</button><button data-skz="out" aria-label="Alejar">−</button><button data-skz="fit" aria-label="Ver todo">⤢</button></div>
        <span class="sk-hint">Desliza de lado · ⛶ en grande</span>
        <div class="sk-panel" id="sk-panel">${panel(S)}</div></div></div>
      <div class="sk-legend"><span><i class="lg own"></i>Aprendida</span><span><i class="lg open"></i>A tu alcance</span><span><i class="lg fog"></i>Por descubrir</span><span><i class="lg ks"></i>Maestría · 2 puntos</span><span><i class="lg br"></i>Puente entre ramas</span></div>
      ${listHtml(S)}
      <p class="note mt">Ganas experiencia con cada partido (más con victorias y contra rivales mejores) y al cumplir objetivos, ganar títulos o ascender.</p></section>`;
  }

  // ------------------------------------------------------------ Vista: moverse y acercar
  function start(S) {
    if (st.vb && st.club === S.user) return st.vb;
    st.club = S.user;
    const box = document.getElementById('sk-stage'), ratio = box ? box.clientWidth / Math.max(1, box.clientHeight) : 0.8;
    const h = 560, w = Math.max(h * ratio, 420);
    st.vb = [-w / 2, -h / 2, w, h * Math.max(1, w / (h * ratio)) ];
    return st.vb;
  }
  /** Encuadra lo que se ve, dejando abajo el hueco del panel. */
  function fitBox(S) {
    let x0 = -70, y0 = -70, x1 = 70, y1 = 70;
    for (const x of nodes(S)) { x0 = Math.min(x0, x.xy[0] - 52); x1 = Math.max(x1, x.xy[0] + 52); y0 = Math.min(y0, x.xy[1] - 42); y1 = Math.max(y1, x.xy[1] + 52); }
    const stage = document.getElementById('sk-stage'), pan = document.getElementById('sk-panel');
    const H = stage.clientHeight, W = stage.clientWidth, free = Math.max(0.45, 1 - ((pan ? pan.offsetHeight + 16 : 0) / Math.max(1, H)));
    // Caja de contenido dentro del hueco libre (arriba del panel)
    let w = x1 - x0, h = y1 - y0;
    const ratio = W / (H * free);
    if (w / h > ratio) h = w / ratio; else w = h * ratio;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const fullH = h / free;
    return [cx - w / 2, cy - h / 2, w, fullH];
  }
  let anim = 0;
  function apply(svgEl) { if (svgEl) svgEl.setAttribute('viewBox', st.vb.map(v => v.toFixed(1)).join(' ')); }
  function clampVb(vb) {
    const ratio = vb[2] / vb[3];
    let w = U.clamp(vb[2], MINW, MAXW), h = w / ratio;
    const cx = U.clamp(vb[0] + vb[2] / 2, -LIMIT + 60, LIMIT - 60), cy = U.clamp(vb[1] + vb[3] / 2, -LIMIT + 60, LIMIT - 60);
    return [cx - w / 2, cy - h / 2, w, h];
  }
  function tween(target) {
    const el = document.getElementById('sk-svg');
    if (!el) return;
    cancelAnimationFrame(anim);
    const from = st.vb.slice(), t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380;
    target = clampVb(target);
    const step = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      st.vb = from.map((v, i) => v + (target[i] - v) * e);
      apply(el);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function zoom(f, cx, cy) {
    const vb = st.vb;
    if (cx == null) { cx = vb[0] + vb[2] / 2; cy = vb[1] + vb[3] / 2; }
    const w = vb[2] * f, h = vb[3] * f;
    return [cx - (cx - vb[0]) * f, cy - (cy - vb[1]) * f, w, h];
  }

  function select(S, id) {
    st.sel = id;
    const p = document.getElementById('sk-panel');
    if (p) p.innerHTML = panel(S);
    document.querySelectorAll('#sk-svg .sel').forEach(g => g.classList.remove('sel'));
    const g = id && document.querySelector(`#sk-svg [data-sk="${CSS.escape(id)}"]`);
    if (g) g.classList.add('sel');
    if (TL.SFX && TL.SFX.click && id) TL.SFX.click();
  }

  /** En grande: el grafo ocupa toda la pantalla y se mueve con un dedo; en la página, deja hacer scroll. */
  function setFull(S, on) {
    st.full = !!on;
    const stage = document.getElementById('sk-stage');
    document.body.classList.toggle('sk-lock', st.full);
    if (!stage) return;
    stage.classList.toggle('full', st.full);
    // En grande se saca al cuerpo de la página (así nada de la tarjeta le hace sombra); al salir, vuelve a su hueco
    const slot = document.getElementById('sk-slot');
    if (st.full && stage.parentNode !== document.body) document.body.appendChild(stage);
    else if (!st.full && slot && stage.parentNode !== slot) slot.appendChild(stage);
    const b = stage.querySelector('.sk-full');
    if (b) { b.textContent = st.full ? '✕' : '⛶'; b.setAttribute('aria-label', st.full ? 'Salir de pantalla completa' : 'Pantalla completa'); }
    requestAnimationFrame(() => { st.vb = clampVb(fitBox(S)); apply(document.getElementById('sk-svg')); });
  }
  function mount(S) {
    const stage = document.getElementById('sk-stage'), el = document.getElementById('sk-svg');
    if (!stage || !el) { st.full = false; document.body.classList.remove('sk-lock'); return; }
    document.body.classList.toggle('sk-lock', !!st.full);
    if (st.full && stage.parentNode !== document.body) document.body.appendChild(stage);
    // Ajusta la proporción al hueco real (la primera vez, encuadra lo que se ve)
    const ratio = stage.clientWidth / Math.max(1, stage.clientHeight);
    if (!st.fit || st.club !== S.user) {
      st.club = S.user; st.fit = true; st.vb = fitBox(S);
      // Al abrir, que se lea: si lo visible ya es muy grande, encuadre centrado en ti (⤢ enseña todo)
      const maxW = Math.max(420, stage.clientWidth * 1.25);
      if (st.vb[2] > maxW) { const k = maxW / st.vb[2], w = maxW, h = st.vb[3] * k; st.vb = [-w / 2, -h * 0.42, w, h]; }
    }
    else { const cx = st.vb[0] + st.vb[2] / 2, cy = st.vb[1] + st.vb[3] / 2, w = st.vb[2], h = w / ratio; st.vb = [cx - w / 2, cy - h / 2, w, h]; }
    st.vb = clampVb(st.vb);
    apply(el);
    // Lo recién desplegado: se anima una vez
    if (st.fresh || st.burst) setTimeout(() => { st.fresh = null; st.burst = null; }, 50);

    const ptr = new Map();
    let drag = null, moved = 0;
    const toSvg = (px, py) => { const r = el.getBoundingClientRect(), k = st.vb[2] / r.width; return [st.vb[0] + (px - r.left) * k, st.vb[1] + (py - r.top) * k]; };
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId);
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      cancelAnimationFrame(anim);
      moved = 0;
      if (ptr.size === 1) drag = { x: e.clientX, y: e.clientY, vb: st.vb.slice(), target: e.target };
      else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: st.vb.slice(), c: toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; moved = 99; }
    });
    el.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId) || !drag) return;
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      const r = el.getBoundingClientRect(), k = drag.vb[2] / r.width;
      if (drag.pinch && ptr.size >= 2) {
        const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const f = U.clamp(drag.pinch / Math.max(20, d), MINW / drag.vb[2], MAXW / drag.vb[2]);
        const c = drag.c, vb = drag.vb;
        st.vb = clampVb([c[0] - (c[0] - vb[0]) * f, c[1] - (c[1] - vb[1]) * f, vb[2] * f, vb[3] * f]);
      } else if (!drag.pinch) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved < 6) return;
        st.vb = clampVb([drag.vb[0] - dx * k, drag.vb[1] - dy * k, drag.vb[2], drag.vb[3]]);
      }
      apply(el);
    });
    const end = e => {
      if (!ptr.has(e.pointerId)) return;
      ptr.delete(e.pointerId);
      if (drag && !drag.pinch && moved < 6) {
        const g = drag.target && drag.target.closest && drag.target.closest('[data-sk]');
        const id = g ? g.dataset.sk : null;
        select(TL.Game.S, id);
        if (id && id !== 'root') {   // centra un poco el nodo elegido si queda tapado por el panel
          const n = nodes(TL.Game.S).find(x => x.id === id);
          if (n) { const vb = st.vb, yLim = vb[1] + vb[3] * 0.55; if (n.xy[1] > yLim || n.xy[0] < vb[0] + 30 || n.xy[0] > vb[0] + vb[2] - 30) tween([n.xy[0] - vb[2] / 2, n.xy[1] - vb[3] * 0.35, vb[2], vb[3]]); }
        }
      }
      if (ptr.size === 0) drag = null;
      else if (ptr.size === 1) { const [p] = [...ptr.values()]; drag = { x: p[0], y: p[1], vb: st.vb.slice() }; moved = 99; }
    };
    el.addEventListener('pointerup', end);
    // El navegador se queda el gesto (scroll de la página): ni se mueve ni se elige nada
    el.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); if (!ptr.size) drag = null; });
    el.addEventListener('wheel', e => {
      if (!st.full && !e.ctrlKey) return;   // en la página, la rueda baja la página (Ctrl o pellizco del trackpad: zoom)
      e.preventDefault();
      const c = toSvg(e.clientX, e.clientY), f = Math.exp(e.deltaY * 0.0015);
      st.vb = clampVb(zoom(U.clamp(f, MINW / st.vb[2], MAXW / st.vb[2]), c[0], c[1]));
      apply(el);
    }, { passive: false });
    stage.querySelectorAll('[data-skz]').forEach(b => b.addEventListener('click', () => {
      const z = b.dataset.skz;
      if (z === 'full') { setFull(TL.Game.S, !st.full); return; }
      tween(z === 'fit' ? fitBox(TL.Game.S) : zoom(z === 'in' ? 0.75 : 1.33));
    }));
    stage.addEventListener('click', e => { if (e.target.closest('[data-skx]')) select(TL.Game.S, null); });
  }

  /** Aprende (o mejora) y deja preparado el despliegue de lo nuevo. */
  function learn(S, id) {
    const M = MG();
    const before = new Set(nodes(S).filter(x => x.v !== 'fog').map(x => x.id)), fogBefore = new Set(nodes(S).filter(x => x.v === 'fog').map(x => x.id));
    const r = M.buy(S, id);
    if (!r.ok) return r;
    const now = nodes(S);
    st.fresh = new Set(now.filter(x => (x.v !== 'fog' && !before.has(x.id)) || (x.v === 'fog' && !fogBefore.has(x.id))).map(x => x.id));
    st.burst = id;
    st.sel = id;
    r.revealed = now.filter(x => x.v === 'open' && !before.has(x.id)).map(x => x.n.name);
    return r;
  }

  /** ¿Hay algo a tu alcance que puedas pagar? (para avisar de puntos sin gastar) */
  function canSpend(S) { const M = MG(); return Object.keys(M.NODE).some(id => id !== 'root' && M.can(S, id).ok); }

  function reset() { st.vb = null; st.sel = null; st.fit = false; st.club = null; st.full = false; document.body.classList.remove('sk-lock'); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && st.full && TL.Game && TL.Game.S) setFull(TL.Game.S, false); });

  TL.SkillTree = { html, mount, learn, canSpend, reset, _st: st };
})();
