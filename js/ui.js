/* TOUCHLINE — interfaz: shell, vistas, fichas y asistente de nueva partida */
(function () {
  'use strict';
  const TL = window.TL;
  const { F, U, World: W, Engine: E, Season: SE, Market: M, Game: G } = TL;
  const esc = U.esc;

  // ------------------------------------------------------------ Iconos
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    squad: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    tactics: '<rect x="3" y="2" width="18" height="20" rx="2"/><path d="M3 12h18"/><circle cx="12" cy="12" r="3"/><path d="M8 2v4h8V2M8 22v-4h8v4"/>',
    league: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    market: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
    stats: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/><circle cx="19" cy="8" r="1.5"/>',
    club: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-5h6v5"/>',
    musicOn: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    musicOff: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M2 2l20 20"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    exit: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/>'
  };
  function icon(n) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
  }

  const TABS = [
    ['home', 'Inicio'], ['squad', 'Plantilla'], ['tactics', 'Tácticas'],
    ['league', 'Liga'], ['market', 'Mercado'], ['club', 'Club']
  ];

  // ------------------------------------------------------------ Estado de la UI
  const UI = {
    tab: 'home',
    squadSort: 'pos',
    gearFilters: { state: '', line: '' },
    league: { tab: 'table', round: null },
    market: { tab: 'search', f: { q: '', pos: '', minOvr: '', maxAge: '', maxValue: '', league: '', sort: 'ovr', soul: '', come: '1' }, limit: 40 },
    nego: null,
    wz: null,
    actions: {},
    changes: {}
  };
  const A = UI.actions, C = UI.changes;
  const app = () => document.getElementById('app');

  // ------------------------------------------------------------ Componentes
  /** Escudo: el real si existe (CDN) y, si no carga, el generado con iniciales. */
  const CREST_OK = new Set();
  // Escudos de la base nueva: una imagen en cuadrícula (spritesheet) por género, assets/escudos/escudos-M.png y -F.png.
  // data/game/escudos.js dice en qué casilla está cada club; la imagen puede tener cualquier resolución
  // mientras conserve la cuadrícula (la posición va en porcentajes).
  const crestGender = () => (G.S && G.S.gender) || (UI.wz && UI.wz.gender) || 'M';
  const ATLAS_IDX = {};
  function atlasCell(g, id) {
    const A = window.TL_CREST_ATLAS && window.TL_CREST_ATLAS[g];
    if (!A) return null;
    const idx = ATLAS_IDX[g] || (ATLAS_IDX[g] = new Map(A.ids.map((x, i) => [x, i])));
    const i = idx.get(id);
    if (i == null) return null;
    const col = i % A.cols, row = Math.floor(i / A.cols);
    return `background-image:url(assets/escudos/escudos-${g}.png);background-size:${A.cols * 100}% ${A.rows * 100}%;` +
      `background-position:${A.cols > 1 ? (col / (A.cols - 1)) * 100 : 0}% ${A.rows > 1 ? (row / (A.rows - 1)) * 100 : 0}%`;
  }
  function crest(c, cls) {
    if (c.crest) {
      const bg = atlasCell(crestGender(), c.crest);
      if (bg) return `<span class="crest img ${cls || ''}" style="${bg}" aria-hidden="true"></span>`;
    }
    const known = c.logo && CREST_OK.has(c.logo);
    const img = c.logo ? `<img src="${esc(c.logo)}" alt="" ${known ? '' : 'loading="lazy"'} decoding="async" onload="TL.UI.crestOk(this)" onerror="this.remove()">` : '';
    return `<span class="crest ${cls || ''} ${known ? 'ok ready' : ''}" style="--c1:${c.c1};--c2:${c.c2}" aria-hidden="true"><b>${esc(c.code)}</b>${img}</span>`;
  }
  UI.crestOk = img => { CREST_OK.add(img.getAttribute('src')); img.parentNode && img.parentNode.classList.add('ok'); };
  const crestByName = {};
  function crestFor(name, cls, gender) {
    const g = gender || (UI.wz && UI.wz.gender) || 'M';
    const D = window.TL_DATA && window.TL_DATA[g];
    if (D && D.db) {
      // Base nueva: el escudo y los colores vienen en los datos del club
      const map = crestByName[g] || (crestByName[g] = new Map(D.clubs.map(c => [c[0], c])));
      const c = map.get(name);
      if (c) return crest({ c1: c[2], c2: c[3], code: c[5] || U.clubCode(name), crest: c[4] }, cls);
    }
    const [c1, c2] = U.clubColors(name);
    return crest({ c1, c2, code: U.clubCode(name), logo: U.crestUrl(gender || (UI.wz && UI.wz.gender) || 'M', name) }, cls);
  }
  // ------------------------------------------------------------ El juego viste los colores de tu club
  /** [r, g, b] de un color «#rrggbb» o «hsl(h s% l%)» (los de los clubes). */
  function rgbOf(c) {
    const x = /^#?([0-9a-f]{6})$/i.exec(c || '') || (/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c || ''));
    if (x) { const h = x[2] ? x[1] + x[1] + x[2] + x[2] + x[3] + x[3] : x[1], n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = /hsl\(([\d.]+)[ ,]+([\d.]+)%[ ,]+([\d.]+)%/.exec(c || '');
    if (!m) return [60, 72, 68];
    const H = +m[1], s = m[2] / 100, l = m[3] / 100, a = s * Math.min(l, 1 - l);
    return [0, 8, 4].map(n => { const k = (n + H / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); });
  }
  const lum = c => c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const mixC = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = c => `rgb(${c.join(' ')})`;
  const inkOn = c => (lum(c) > 0.179 ? '#000000' : '#ffffff');   // la tinta que se lee encima
  /** El color con el que se reconoce al club sobre fondo oscuro: el primero, salvo que sea casi negro. */
  function clubTone(c) {
    const [a, b] = U.colorsOf(c).map(rgbOf);
    if (lum(a) >= 0.02) return [a, b];
    return lum(b) >= 0.03 && lum(b) < 0.75 ? [b, a] : [mixC(a, [255, 255, 255], 0.16), b];
  }
  /** Los colores de un duelo: si se parecen demasiado, el visitante juega con el segundo. */
  function duelVars(h, a) {
    const far = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
    const [h1] = clubTone(h), [a1, a2] = clubTone(a);
    const v = far(h1, a1) > 90 ? a1 : far(h1, a2) > 90 && lum(a2) >= 0.02 ? a2 : mixC(a1, lum(a1) > 0.3 ? [0, 0, 0] : [255, 255, 255], 0.5);
    return `--h:${css(h1)};--h-ink:${inkOn(h1)};--a:${css(v)};--a-ink:${inkOn(v)}`;
  }
  function dress(c) {
    const [a, b] = clubTone(c), st = document.documentElement.style;
    let lt = a; for (let i = 0; i < 8 && lum(lt) < 0.24; i++) lt = mixC(lt, [255, 255, 255], 0.18);
    st.setProperty('--club', css(a)); st.setProperty('--club-ink', inkOn(a)); st.setProperty('--club2', css(b)); st.setProperty('--club-lt', css(lt));
    TL.Gel.clubWorld(U.colorsOf(c));
  }
  UI.duelVars = duelVars;
  function posB(pos) { return `<span class="pos l${F.LINE[pos]}">${F.POS_ES[pos]}</span>`; }
  function ovrCls(v) { return v >= 85 ? 't1' : v >= 75 ? 't2' : v >= 65 ? 't3' : 't4'; }
  function ovrB(v) { return `<span class="ovr ${ovrCls(v)}">${v}</span>`; }
  function fitB(f) { return `<span class="fit ${f < 60 ? 'low' : f < 80 ? 'mid' : ''}" title="Forma física ${Math.round(f)} %"><i style="width:${f}%"></i></span>`; }
  /** Solo el porcentaje de forma, con su color (para filas estrechas). */
  function fitN(f) { return `<span class="fitn ${f < 60 ? 'low' : f < 80 ? 'mid' : ''}" title="Forma física">${Math.round(f)} %</span>`; }
  /** Barra de forma con su porcentaje (se gestiona mejor con el número a la vista). */
  function fitW(S, f) { const w = TL.Feel.fit(S, f); return `${fitB(f)} <span class="feel ${w.cls}" title="${w.word}">${Math.round(f)} %</span>`; }
  /** Horquilla de potencial («78–85»), o la cifra si ya no hay duda. */
  function potTxt(S, p) { return TL.Feel.potential(S, p).txt; }
  function flagImg(code, title) {
    return code ? `<img class="flagi" src="assets/flags/${code}.svg" alt="${esc(title || '')}" title="${esc(title || '')}" loading="lazy" width="18" height="13">` : '';
  }
  function flag(S, p) { const n = S.nations[p.nat]; return n ? flagImg(n[1], n[0]) : ''; }
  function stars(rep, max) {
    const n = U.clamp(Math.round((rep - 57) / 5), 1, max || 5);
    return `<span class="stars" aria-label="${n} estrellas">${'★'.repeat(n)}<span class="faint">${'★'.repeat((max || 5) - n)}</span></span>`;
  }
  function starsN(n) { return `<span class="stars">${'★'.repeat(n)}<span class="faint">${'★'.repeat(5 - n)}</span></span>`; }
  function formHtml(arr) { return `<span class="form">${arr.slice(-5).map(r => `<i class="${r}">${r}</i>`).join('')}</span>`; }
  function clubName(S, id) { return id === -1 ? 'Agente libre' : id === -2 ? 'Retirado' : S.clubs[id].name; }

  function playerTags(S, p) {
    const t = [];
    if (p.inj > 0) t.push(`<span class="tag inj">LES ${p.inj}s</span>`);
    if (p.sus > 0) t.push('<span class="tag sus">SANC</span>');
    if (p.away) t.push('<span class="tag inj" title="Fuera unos días">FUERA</span>');
    if (p.res && p.club === S.user) t.push(TL.Academy.atCap(p) ? `<span class="tag res cap" title="Ha llegado a su techo en el filial">FILIAL · TOPE</span>` : '<span class="tag res">FILIAL</span>');
    if (p.listed) t.push('<span class="tag list">EN VENTA</span>');
    else if (p.sale) t.push(`<span class="tag list" title="${esc(TL.Market.SALE[p.sale.r].t)}">EN VENTA −${Math.round(p.sale.d * 100)}%</span>`);
    if (p.club === S.user && p.contract <= S.season + 1) t.push(`<span class="tag exp">FIN ${p.contract}</span>`);
    const LK = TL.Locker;
    if (LK && S.lk) {
      // Minutos prometidos: siempre a la vista, para poder cumplir
      const pm = LK.promiseOf && p.club === S.user ? LK.promiseOf(S, p.id) : null;
      if (pm) t.push(`<span class="tag prom${pm.tight ? ' tight' : ''}" title="Le prometiste minutos. ${esc(LK.promiseTxt(S, p.id))}">${TL.ic('stopwatch')}${pm.paused ? 'EN PAUSA' : pm.tight ? 'TIENE QUE JUGAR' : 'MINUTOS'}</span>`);
      const l = LK.loanOf(S, p.id);
      if (l) t.push(`<span class="tag loan">${S.gender === 'F' ? (l.to === S.user ? 'CEDIDA' : 'CEDIDA FUERA') : (l.to === S.user ? 'CEDIDO' : 'CEDIDO FUERA')}</span>`);
      const g = S.lk.gems[p.id];
      if (g && p.club === S.user) t.push(`<span class="tag gem" title="Talento oculto">✨${g.stage >= 2 ? ' ADN' : ''}</span>`);
      if (p.club === S.user && LK.planLeft && LK.planLeft(S, p.id)) t.push(`<span class="tag plan" title="Plan a medida: le quedan ${LK.planLeft(S, p.id)} jornadas">${TL.ic('dumbbell')}PLAN</span>`);
      const tr = LK.traits(S, p.id);
      if (tr.length) t.push(`<span class="trait-ic" title="${esc(tr.map(k => LK.traitInfo(S, k).name).join(' · '))}">${tr.map(k => LK.TRAITS[k].icon).join('')}</span>`);
      const so = TL.Events?.soulOf(S, p.id);
      if (so && so.def) t.push(`<span class="tag soul" style="--c1:${so.def.c}" title="${esc(so.def.name)}">${soulArt(so.k, so.def.icon)}</span>`);
      const spx = TL.Tecnicas ? TL.Tecnicas.of(S, p) : TL.Special && TL.Special.of(S, p);
      if (spx) t.push(`<span class="tag soul" style="--c1:${spx.c}" title="${esc((TL.Tecnicas && spx.kind ? TL.Tecnicas.KIND[spx.kind].n : 'Supertiro') + ': ' + spx.name)}">${TL.ic(TL.Tecnicas && spx.kind ? TL.Tecnicas.KIND[spx.kind].ic : 'bolt')}</span>`);
      // Confianza tras un momento en el despacho: subidón o bajón de unas jornadas
      const cf = TL.Social && p.club === S.user ? TL.Social.conf(S, p.id) : null;
      if (cf) t.push(`<span class="tag cf ${cf.mult > 1 ? 'up' : 'down'}" title="${cf.mult > 1 ? 'Subidón' : 'Bajón'}">${cf.mult > 1 ? '🔥' : '🌧️'}</span>`);
    }
    // «Ojeadores juveniles» (Club → Mánager): un brote marca a los jóvenes con mucho recorrido (según tu cuerpo técnico)
    if (p.club >= -1 && TL.Feel.eyeOn && TL.Feel.eyeOn(S) && p.age <= 23 && TL.Feel.room(S, p).big) t.push(`<span class="tag sprout" title="Mucho recorrido">${TL.ic('sprout')}</span>`);
    return t.join('');
  }

  /** Un decimal, con coma (como se escribe en castellano). */
  const d1 = v => (+v).toFixed(1).replace('.', ',');
  /** La cabeza de un jugador, para listas. */
  const pface = (S, p) => (TL.Cara ? TL.Cara.html(TL.Cara.player(S, p), 'row', { head: true }) : '');
  /** Su cara animada (parpadea y habla si el texto lleva su voz). */
  const pgf = (p, cls) => (TL.Gente ? TL.Gente.face(p.id, cls) : '');
  function playerRow(S, p, o) {
    o = o || {};
    const sub = o.sub != null ? o.sub : `${flag(S, p)} ${p.age} años · ${U.money(W.value(S, p))}`;
    return `<button class="prow ${o.cls || ''}" data-act="${o.act || 'player'}" data-id="${p.id}"${o.attrs || ''}>
      ${posB(p.pos)}${pface(S, p)}
      <span class="pmain"><span class="pname">${esc(p.name)}${o.nameTag || ''}${o.tags === false ? '' : playerTags(S, p)}</span><span class="psub">${sub}</span></span>
      ${o.cols ? `<span class="pcols">${o.cols}</span>` : ''}
      ${o.right || ''}
      ${ovrB(p.ovr)}
    </button>`;
  }

  function toast(msg, bad) {
    if (!msg) return;   // sin texto no hay aviso
    if (bad && TL.SFX) TL.SFX.error();
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'show' + (bad ? ' bad' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.className = ''; }, 2600);
  }

  // ------------------------------------------------------------ Hojas modales
  function sheet(html, opts) {
    opts = opts || {};
    const root = document.getElementById('sheet-root');
    let back = root.querySelector('.sheet-back');
    const keep = back && opts.keepScroll ? back.querySelector('.sheet').scrollTop : 0;
    if (!back) {
      back = document.createElement('div');
      back.className = 'sheet-back';
      back.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"></div>';
      back.addEventListener('click', e => { if (e.target === back) closeSheet(); });
      root.appendChild(back);
    }
    const sh = back.querySelector('.sheet');
    sh.innerHTML = `<div class="grab"></div>${html}`;
    sh.scrollTop = keep;
    mountFaces(sh);
    UI.onSheetClose = opts.onClose || null;
    return sh;
  }
  function closeSheet() {
    const root = document.getElementById('sheet-root');
    root.innerHTML = '';
    UI.nego = null;
    const cb = UI.onSheetClose;
    UI.onSheetClose = null;
    if (cb) cb();
  }
  function sheetHead(title, extra) {
    return `<div class="sheet-head"><h2>${title}</h2>${extra || ''}<button class="icon-btn" data-act="close-sheet" aria-label="Cerrar">${icon('close')}</button></div>`;
  }
  function confirmBox(title, text, okLabel, onOk, danger) {
    sheet(`${sheetHead(esc(title))}<p class="muted">${text}</p>
      <div class="btn-row mt"><button class="btn" data-act="close-sheet">Cancelar</button>
      <button class="btn ${danger ? 'danger' : 'primary'}" data-act="confirm-ok">${esc(okLabel)}</button></div>`);
    UI.confirmOk = onOk;
  }
  A['confirm-ok'] = () => { const f = UI.confirmOk; UI.confirmOk = null; closeSheet(); if (f) f(); };
  A['close-sheet'] = () => closeSheet();

  // ------------------------------------------------------------ Música
  // Banda sonora en assets/music: el tema del juego (carpeta tema/: cada vez que juegas suena uno distinto) y una carpeta por momento
  // de la carrera, con pistas numeradas 1.mp3, 2.mp3… Si la carpeta de un momento está vacía, sigue
  // sonando lo que suena, sin cortes ni reinicios.
  const MUSIC_DIR = 'assets/music/';
  let THEME = MUSIC_DIR + 'tema/1.mp3';
  /** El tema de esta sesión: uno de la carpeta tema/ distinto del de la última vez (se recuerda). */
  let themeReady = null;
  function chooseTheme() {
    if (themeReady) return themeReady;
    themeReady = Music.bank('tema').then(list => {
      if (!list || !list.length) return THEME;
      let last = null; try { last = localStorage.getItem('touchline.tema'); } catch (e) { /* nada */ }
      const opts = list.length > 1 ? list.filter(u => u !== last) : list;
      THEME = opts[Math.floor(Math.random() * opts.length)];
      try { localStorage.setItem('touchline.tema', THEME); } catch (e) { /* nada */ }
      const a = document.getElementById('bgm');
      if (a && a.paused && Music.cur !== THEME && (Music.ctx === 'tema')) { a.src = THEME; Music.cur = THEME; }
      return THEME;
    });
    return themeReady;
  }
  const Music = {
    base: 0.32,
    cur: THEME,            // pista que suena ahora
    ctx: 'tema',           // momento actual de la carrera
    banks: {},             // carpeta → [urls] (null mientras se comprueba)
    vol: 1,                // atenuación (partido en directo)
    on() { try { return localStorage.getItem('touchline.music') !== '0'; } catch (e) { return true; } },
    el() { return document.getElementById('bgm'); },
    start() {
      const a = Music.el();
      if (!a || !Music.on()) return;
      if (!themeReady || Music._themeWait) { if (!Music._themeWait) { Music._themeWait = true; chooseTheme().then(() => { Music._themeWait = false; Music.start(); }); } return; }
      if (!a._wired) {
        a._wired = true;
        // Al acabar una pista de un momento: otra del mismo momento (sin repetir) o el tema del juego
        a.addEventListener('ended', () => Music.next());
      }
      if (!a.paused) return;
      a.volume = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => { /* bloqueado hasta interacción */ });
      Music.fade(Music.base * Music.vol);
      if (G.S) Music.mood(G.S);
    },
    fade(to, ms, done) {
      const a = Music.el(); if (!a) return;
      clearInterval(Music._f);
      const from = a.volume, steps = 20, dt = (ms || 1200) / steps;
      let k = 0;
      Music._f = setInterval(() => {
        k++; a.volume = Math.max(0, Math.min(1, from + (to - from) * k / steps));
        if (k >= steps) { clearInterval(Music._f); if (done) done(); }
      }, dt);
    },
    duck(on) { Music.vol = on ? 0.31 : 1; if (Music.on()) Music.fade(Music.base * Music.vol, 800); },
    /** ¿Qué momento vive la carrera? (el peligro manda sobre la racha, y la racha sobre la fase) */
    context(S) {
      if (!S || S.user == null || S.mode === 'tour') return 'tema';
      if (S.over) return 'fin-de-temporada';
      const SE = TL.Season, tab = SE.table(S), n = tab.length, pos = tab.findIndex(r => r.id === S.user) + 1;
      const { relegate } = SE.promoInfo(S);
      // Últimos resultados en liga (V/E/D)
      const res = [];
      for (let r = 0; r < S.week && r < S.fixtures.length; r++) {
        const m = S.fixtures[r].find(x => x[0] === S.user || x[1] === S.user);
        if (m && m[2] >= 0) { const g = m[0] === S.user ? m[2] - m[3] : m[3] - m[2]; res.push(g > 0 ? 1 : g < 0 ? -1 : 0); }
      }
      let wins = 0; for (let i = res.length - 1; i >= 0 && res[i] > 0; i--) wins++;
      const left = S.fixtures.length - S.week;
      const danger = S.board.conf < 28 || (relegate && S.week >= 8 && pos > n - relegate);
      if (danger) return 'peligro';
      if (wins >= 3) return 'racha';
      if (S.week < 4) return 'pretemporada';
      if (left <= 8) return 'recta-final';
      return 'temporada';
    },
    /** Pistas de una carpeta: 1.mp3, 2.mp3… seguidas (se comprueba una vez por sesión). */
    bank(dir) {
      if (Music.banks[dir] !== undefined) return Promise.resolve(Music.banks[dir]);
      Music.banks[dir] = null;
      const list = [];
      const probe = i => fetch(MUSIC_DIR + dir + '/' + i + '.mp3', { method: 'HEAD', cache: 'no-cache' })
        .then(r => { if (r.ok && i <= 12) { list.push(MUSIC_DIR + dir + '/' + i + '.mp3'); return probe(i + 1); } return list; })
        .catch(() => list);
      return probe(1).then(l => (Music.banks[dir] = l));
    },
    /** Cambia de pista con un fundido (salida y entrada), sin cortes. */
    play(url, loop) {
      const a = Music.el(); if (!a) return;
      if (Music.cur === url) { a.loop = loop; return; }
      Music.cur = url;
      const go = () => {
        a.src = url; a.loop = loop; a.volume = 0;
        if (Music.on()) { const p = a.play(); if (p && p.catch) p.catch(() => {}); Music.fade(Music.base * Music.vol, 1600); }
      };
      if (a.paused || !Music.on()) go(); else Music.fade(0, 1400, go);
    },
    /** Llamado al pintar la pantalla: si cambia el momento y su carpeta tiene música, suena esa. */
    mood(S) {
      if (Music.sc) return;   // una escena con música propia (la sala de prensa) manda hasta que se cierra
      const ctx = Music.context(S);
      if (ctx === Music.ctx) return;
      Music.ctx = ctx;
      if (ctx === 'tema') {
        // Menús: vuelve el tema del juego solo si lo que suena es música de un momento ya pasado
        if (Music.cur !== THEME) Music.play(THEME, true);
        return;
      }
      Music.bank(ctx).then(list => {
        if (Music.ctx !== ctx || !list || !list.length) return; // carpeta vacía: sigue lo que suena
        if (list.includes(Music.cur)) return;
        Music.play(Music.pick(list), list.length === 1);
      });
    },
    pick(list) {
      const opts = list.length > 1 ? list.filter(u => u !== Music.cur) : list;
      return opts[Math.floor(Math.random() * opts.length)];
    },
    /** Escena con su propia carpeta (assets/music/prensa, prensa-tensa, prensa-previa…). Si está vacía, prueba la
     *  de reserva; si tampoco hay nada, sigue sonando lo que había. */
    scene(dir, fallback) {
      Music.sc = dir;
      Music.bank(dir).then(list => {
        if (Music.sc !== dir) return;
        if (!list || !list.length) { if (fallback && fallback !== dir) Music.scene(fallback); return; }
        if (list.includes(Music.cur)) { Music.el() && (Music.el().loop = list.length === 1); return; }
        Music.play(Music.pick(list), list.length === 1);
      });
    },
    /** Se acaba la escena: vuelve la música del momento de la carrera (o el tema del juego). */
    unscene() {
      if (!Music.sc) return;
      const was = Music.banks[Music.sc] || [];
      Music.sc = null; Music.ctx = null;
      const ctx = Music.context(G.S);
      Music.ctx = ctx;
      if (ctx === 'tema') { Music.play(THEME, true); return; }
      Music.bank(ctx).then(list => {
        if (Music.sc || Music.ctx !== ctx) return;
        if (list && list.length) { if (!list.includes(Music.cur)) Music.play(Music.pick(list), list.length === 1); }
        else if (was.includes(Music.cur)) Music.play(THEME, true);
      });
    },
    next() {
      const list = Music.banks[Music.sc || Music.ctx];
      if (list && list.length) Music.play(Music.pick(list), list.length === 1);
      else Music.play(THEME, true);
    },
    toggle() {
      const on = !Music.on();
      try { localStorage.setItem('touchline.music', on ? '1' : '0'); } catch (e) { /* nada */ }
      if (on) Music.start(); else Music.el().pause();
      document.querySelectorAll('[data-act="music"]').forEach(b => { b.innerHTML = icon(on ? 'musicOn' : 'musicOff'); });
      toast(on ? 'Música activada' : 'Música desactivada');
    }
  };
  A.music = () => Music.toggle();
  // Salir al menú principal (la partida ya está guardada; el torneo no se guarda)
  A.exit = () => {
    const tour = G.S && G.S.mode === 'tour';
    sheet(sheetHead('Salir al menú') + `<p>${tour ? 'El modo torneo no se guarda: si sales, se acaba este torneo.' : 'Tu partida queda guardada: podrás seguir donde lo dejaste con «Continuar».'}</p>
      <div class="btn-row mt"><button class="btn" data-act="close-sheet">Cancelar</button><button class="btn primary" data-act="exit-ok">Salir</button></div>`);
  };
  A['exit-ok'] = () => {
    closeSheet();
    if (G.S && G.S.mode === 'tour') { A['tour-exit'](); return; }
    G.save();
    G.S = null; UI.tab = 'home';
    renderTitle();
  };
  A['opt-music'] = () => { Music.toggle(); UI.refresh(); };
  // Balón del partido: arriba, el efecto en acción (js/ballfx.js); abajo, los 64 balones
  const ballCap = i => {
    const B = TL.Balls, a = B.ach(i);
    if (!B.unlocked(i)) return `${TL.ic ? TL.ic('lock') : ''}<div><b>${esc(B.fxName(i))}</b><span>Bloqueado. Logro «${esc(a.name)}»: ${esc(a.how)}</span></div>`;
    return `<div><b>${esc(B.fxName(i))}</b><span>${i === B.selected() ? 'El que llevas' : 'Disponible'}${a ? ' · logro «' + esc(a.name) + '»' : ' · de serie'}</span></div>`;
  };
  const ballShow = i => {
    const B = TL.Balls, sel = B.selected();
    document.querySelectorAll('.ball-cell').forEach(el => { const j = +el.dataset.i; el.classList.toggle('on', j === sel); el.classList.toggle('peek', j === i && j !== sel); el.setAttribute('aria-pressed', j === sel); });
    const cap = document.getElementById('ball-cap'); if (cap) cap.innerHTML = ballCap(i);
    if (UI.ballPrev) UI.ballPrev.set(i);
  };
  A['opt-balls'] = () => {
    const B = TL.Balls, sel = B.selected();
    const cells = Array.from({ length: B.count }, (_, i) => {
      const ok = B.unlocked(i);
      return `<button class="ball-cell ${i === sel ? 'on' : ''} ${ok ? '' : 'locked'}" data-act="${ok ? 'ball-pick' : 'ball-info'}" data-i="${i}" aria-pressed="${i === sel}" title="${esc(B.fxName(i))}${B.ach(i) ? ' · ' + esc(B.ach(i).name) : ''}">
        <span style="background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 7 * 100}%"></span>${ok ? '' : '<i class="lk">🔒</i>'}</button>`;
    }).join('');
    const achList = `<div class="card mt">${Array.from({ length: B.count }, (_, i) => B.ach(i) && { i, a: B.ach(i), ok: B.unlocked(i) }).filter(Boolean).map(r => `<div class="ach-row"><span>${r.ok ? '🏆' : '🔒'}</span><div><b>${esc(r.a.name)}</b><span class="note">${esc(r.a.how)}</span></div></div>`).join('')}</div>`;
    const prev = TL.BallFX && TL.BallFX.preview ? `<div class="ball-prev"><canvas aria-hidden="true"></canvas><div class="ball-cap" id="ball-cap" aria-live="polite">${ballCap(sel)}</div></div>` : '';
    const sh = UI.sheet(UI.sheetHead('Balón del partido') + prev + `<p class="note">Cada <b>logro</b> en los partidos en directo desbloquea un balón (${B.total()}/64), y cada balón tiene su efecto, sacado de su dibujo. Toca uno para verlo en acción; si está bloqueado, te dice qué logro pide.</p><div class="ball-grid">${cells}</div>${achList}`);
    const cv = sh && sh.querySelector('.ball-prev canvas');
    UI.ballPrev = cv ? TL.BallFX.preview(cv, sel) : null;
  };
  A['ball-info'] = b => { const i = +b.dataset.i; if (document.getElementById('ball-cap')) ballShow(i); else { const a = TL.Balls.ach(i); if (a) UI.toast(`${a.name}: ${a.how}`); } };
  A['ball-pick'] = b => { TL.Balls.select(+b.dataset.i); ballShow(+b.dataset.i); };
  A['opt-crt'] = () => { try { localStorage.setItem('touchline.crt', localStorage.getItem('touchline.crt') !== '0' ? '0' : '1'); } catch (e) { /* nada */ } UI.refresh(); };
  A['opt-campo'] = () => { try { localStorage.setItem('touchline.campo', localStorage.getItem('touchline.campo') !== '0' ? '0' : '1'); } catch (e) { /* nada */ } UI.toast('Se aplicará al recargar la página'); UI.refresh(); };
  A['opt-sfx'] = () => { TL.SFX.setOn(!TL.SFX.on()); TL.SFX.toggle(TL.SFX.on()); UI.refresh(); };
  A['opt-gente'] = () => { TL.Gente.setOn(!TL.Gente.on()); UI.refresh(); };
  A['opt-mentor'] = () => { TL.Mentor.setOn(!TL.Mentor.on()); UI.refresh(); };
  UI.Music = Music;

  // ------------------------------------------------------------ Shell
  function renderShell() {
    app().innerHTML = `<div class="shell">
      <header class="topbar" id="topbar"></header>
      <main class="content" id="view"></main>
      <nav class="nav" id="nav" aria-label="Secciones"></nav>
    </div>`;
  }

  function renderTop(S) {
    const c = S.clubs[S.user];
    dress(c);
    if (S.mode === 'tour') {
      const cup = S.cups[0];
      document.getElementById('topbar').innerHTML = `${crest(c)}
        <div class="grow"><div class="club-name ellipsis">${esc(c.name)}</div><div class="club-sub ellipsis">${cup.icon} ${esc(cup.name)} · ${esc(TL.Tour.stage(S))}</div></div>
        <button class="icon-btn help-btn" data-act="help" aria-label="Ayuda del Profe" title="Ayuda del Profe">?</button>
        <button class="icon-btn mus-btn" data-act="music" aria-label="Música">${icon(Music.on() ? 'musicOn' : 'musicOff')}</button>
      <button class="icon-btn" data-act="exit" aria-label="Salir al menú" title="Salir al menú">${icon('exit')}</button>`;
    } else {
    const L = W.userLeague(S);
    const d = U.dateOf(S.season, S.week).toLocaleDateString((TL.I18N ? TL.I18N.locale() : 'es-ES'), { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const wk = S.over ? (TL.Cups.pendingUser(S) ? 'Promoción' : 'Fin de temporada') : `J${Math.min(S.week + 1, S.fixtures.length)} · ${d}`;
    document.getElementById('topbar').innerHTML = `
      ${crest(c)}
      <div class="grow"><div class="club-name ellipsis">${esc(c.name)}</div><div class="club-sub ellipsis">${U.seasonLabel(S.season)} · ${wk}<span class="cs-lg"> · ${esc(L.name)}</span></div></div>
      <button class="cash ${c.cash < 0 ? 'neg' : ''} ${UI.lastCash != null && UI.lastCash !== Math.round(c.cash) ? (c.cash > UI.lastCash ? 'up pop' : 'down pop') : ''}" data-act="money" aria-label="Dinero del club: ${U.money(c.cash)}. Ver de dónde entra y por dónde se va">${U.money(c.cash)}<small>Saldo</small></button>
      <button class="icon-btn help-btn" data-act="help" aria-label="Ayuda del Profe" title="Ayuda del Profe">?</button>
      <button class="icon-btn mus-btn" data-act="music" aria-label="Música">${icon(Music.on() ? 'musicOn' : 'musicOff')}</button>
      <button class="icon-btn" data-act="exit" aria-label="Salir al menú" title="Salir al menú">${icon('exit')}</button>`;
    UI.lastCash = Math.round(c.cash);
    TL.Commerce.refreshBudget(S);
    }
    // La insignia de Inicio cuenta lo que te espera (decisiones y charlas), no los mensajes sin leer
    // (solo lo nuevo: lo que ya has abierto no vuelve a contar)
    const unread = fresh(S, 'dec', openDecisions(S).map(m => 'm' + m.id)) + fresh(S, 'mom', TL.Social && S.lk ? TL.Social.active(S).map(m => 'k' + m.id) : []);
    const offers = fresh(S, 'off', openOffers(S).map(m => 'm' + m.id));
    const nwN = S.mode !== 'tour' && TL.Locker && TL.Locker.newOnes ? TL.Locker.newOnes(S).size : 0;
    const tabs = S.mode === 'tour' ? [['home', 'Inicio'], ['squad', 'Plantilla'], ['tactics', 'Tácticas'], ['league', 'Torneo']] : TABS;
    if (S.mode === 'tour' && !tabs.some(t => t[0] === UI.tab)) UI.tab = 'home';
    document.getElementById('nav').innerHTML = tabs.map(([k, label]) =>
      `<button class="${UI.tab === k || (UI.tab === 'stats' && k === 'home') ? 'on' : ''}" data-act="tab" data-tab="${k}" aria-current="${UI.tab === k ? 'page' : 'false'}">
        ${icon(k)}<span>${label}</span>${k === 'home' && unread ? `<span class="badge">${unread > 9 ? '9+' : unread}</span>` : ''}${k === 'market' && offers ? `<span class="badge">${offers}</span>` : ''}${(TL.Unlock && TL.Unlock.isFresh(S, k)) || (k === 'squad' && nwN) ? `<i class="new-dot nav-dot" aria-label="${k === 'squad' && nwN ? 'recién llegados' : 'nuevo'}"></i>` : ''}</button>`).join('');
  }

  // ------------------------------------------------------------ Progresión (js/unlock.js)
  const has = (S, id) => !TL.Unlock || TL.Unlock.has(S, id);
  /** Sub-pestañas con progresión: lo bloqueado sale con candado (al tocarlo dice cuándo llega); lo nuevo, con punto. */
  function segItems(S, items, cur, act, tab) {
    return items.map(([k, l, f, extra]) => {
      if (f && !has(S, f)) return `<button class="locked" data-act="locked" data-id="${f}" aria-label="${esc(l)}: aún bloqueado">🔒 ${l}</button>`;
      const fresh = TL.Unlock && TL.Unlock.isFresh(S, tab, k);
      return `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-k="${k}">${l}${extra || ''}${fresh ? '<i class="new-dot" aria-label="nuevo"></i>' : ''}</button>`;
    }).join('');
  }
  const okTab = (S, items, cur, def) => { const it = items.find(x => x[0] === cur); return it && (!it[2] || has(S, it[2])) ? cur : def; };

  const VIEWS = {};
  UI.VIEWS = VIEWS;
  UI.VIEWS = VIEWS;
  // ---- Lo ya visto: el número de un aviso se va al abrirlo y solo vuelve si llega algo nuevo
  const NOW = {};   // lo que enseña ahora cada aviso (ids, o una cantidad), para apuntarlo como visto al abrirlo
  /** Cuántas cosas nuevas hay desde la última vez que lo abriste. now: lista de ids, o un número (puntos, almas…). */
  function fresh(S, key, now) {
    const V = S.ntcSeen || (S.ntcSeen = {});
    NOW[key] = now;
    if (typeof now === 'number') {
      if (typeof V[key] !== 'number') V[key] = 0;
      if (now < V[key]) V[key] = now;   // si has gastado o resuelto algo, lo visto baja contigo
      return now > V[key] ? now : 0;
    }
    const seen = Array.isArray(V[key]) ? V[key] : [], keep = seen.filter(x => now.includes(x));
    if (keep.length !== seen.length) V[key] = keep;   // lo que ya no está, se olvida
    return now.filter(x => !keep.includes(x)).length;
  }
  function markSeen(keys) {
    const S = G.S; if (!S) return;
    const V = S.ntcSeen || (S.ntcSeen = {});
    for (const k of keys) {
      const n = NOW[k];
      if (n == null) continue;
      V[k] = typeof n === 'number' ? n : Array.from(new Set((Array.isArray(V[k]) ? V[k] : []).concat(n)));
      // Fuera el número ya, sin esperar a que se vuelva a pintar la pantalla (la hoja se abre encima)
      document.querySelectorAll(`.ntc[data-ntc="${k}"]`).forEach(b => { const i = b.querySelector('.ntc-n'); if (i) i.remove(); if (k === 'mail') b.classList.add('quiet'); });
    }
  }
  // Qué cuenta como «haberlo visto»: tocar el aviso o entrar donde está
  const SEEN_BY = [
    ['.ntc[data-ntc]', b => b.dataset.ntc.split(' ')],
    ['[data-act="inbox"]', () => ['mail', 'dec', 'off']],
    ['[data-act="msg-open"]', () => ['dec', 'off']],
    ['[data-act="tab"][data-tab="squad"]', () => ['mom']],
    ['[data-act="tab"][data-tab="market"]', () => ['off']],
    ['[data-act="go-manager"]', () => ['pts']],
    ['[data-act="school"]', () => ['school']],
    ['[data-act="go-cloacas"], [data-act="club-tab"][data-k="cloacas"]', () => ['clo']]
  ];
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    for (const [sel, keys] of SEEN_BY) { const b = e.target.closest(sel); if (b) markSeen(keys(b)); }
  }, true);
  function render(keepScroll) {
    const S = G.S;
    if (!S) return renderTitle();
    if (S.fired) return renderFired();
    if (!document.getElementById('view')) renderShell();
    const y = window.scrollY;
    renderTop(S);
    const view = document.getElementById('view');
    view.classList.toggle('enter', !keepScroll);
    TL.Gel.mundo(UI.tab);   // cada pestaña, de su color
    if (UI.tab === 'stats' && !has(S, 'panel')) UI.tab = 'home';   // el panel llega con la progresión
    if (UI.tab === 'stats' && TL.Unlock) TL.Unlock.seen(S, 'stats');
    document.body.classList.remove('sk-lock');   // el árbol en pantalla completa vuelve a ponerlo si sigue abierto
    document.querySelectorAll('body > .sk-stage').forEach(n => n.remove());
    view.innerHTML = VIEWS[UI.tab](S);
    if (VIEWS[UI.tab + 'After']) VIEWS[UI.tab + 'After'](S);
    mountFaces(view);
    if (UI.tab === 'home' && TL.Gente) TL.Gente.mount(view);
    window.scrollTo(0, keepScroll ? y : 0);
    Music.mood(S);
  }
  UI.render = render;
  // Filas que se desplazan de lado (chips, pestañas): una sombra avisa de que hay más a la derecha o a la izquierda
  function markScrollers(root) {
    (root || document).querySelectorAll('.chips, .seg').forEach(el => {
      const more = el.scrollWidth > el.clientWidth + 4;
      el.classList.toggle('more', more);
      if (!more) return;
      // La pestaña activa siempre a la vista (si quedaba fuera, la fila se desplaza hasta ella)
      const on = el.querySelector('button.on');
      if (on && !el._seen) { const r = el.getBoundingClientRect(), b = on.getBoundingClientRect(); if (b.right > r.right - 8 || b.left < r.left + 8) el.scrollLeft += b.left - r.left - (r.width - b.width) / 2; }
      el.classList.toggle('at-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
      el.classList.toggle('at-start', el.scrollLeft <= 4);
      if (!el._mk) { el._mk = 1; el.addEventListener('scroll', () => { el.classList.toggle('at-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); el.classList.toggle('at-start', el.scrollLeft <= 4); }, { passive: true }); }
    });
  }
  UI.markScrollers = markScrollers;
  let mkT = 0;
  new MutationObserver(() => { clearTimeout(mkT); mkT = setTimeout(() => markScrollers(), 60); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', () => markScrollers());
  UI.refresh = () => render(true);
  A.tab = el => { UI.tab = el.dataset.tab; TL.SFX && TL.SFX.tab(); render(false); };
  A['face-edit'] = () => {
    const S = G.S;
    TL.Face.open({ g: S.mgrG || (S.face && S.face.g) || 'M', face: S.face, onSave: face => { S.face = face; S.mgrG = face.g; G.save(); toast('Tu cara está lista: la verás en las charlas.'); UI.refresh(); } });
  };
  A['go-loans'] = () => { closeSheet(); UI.tab = 'market'; UI.market.tab = 'loans'; UI.market.limit = 40; render(false); };

  function pageTitle(t, sub, right) {
    const S = G.S, c = S && S.clubs && S.clubs[S.user];
    return `<div class="page-title">${c ? `<span class="pt-crest">${crest(c)}</span>` : ''}<div><h1>${t}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${right || ''}</div>`;
  }

  // ------------------------------------------------------------ Inicio
  function userMatches(S) {
    const out = [];
    for (let r = 0; r < S.week && r < S.fixtures.length; r++) {
      const m = S.fixtures[r].find(m => m[0] === S.user || m[1] === S.user);
      if (m && m[2] >= 0) out.push(m);
    }
    return out;
  }
  function resultLetter(S, m) {
    const mine = m[0] === S.user ? m[2] : m[3], opp = m[0] === S.user ? m[3] : m[2];
    return mine > opp ? 'V' : mine < opp ? 'D' : 'E';
  }

  function isScoutingMessage(m) {
    return m.data?.ev === 'lk_scout' ||
      (m.kind === 'good' && /^En la cantera hay (un chaval distinto|una chavala distinta)$/.test(m.title));
  }

  function msgHtml(S, m, detail) {
    const ic = { board: '🏛️', market: '💼', offer: '📩', news: '📰', med: '🏥', club: '📋', decision: '⚖️', good: '⭐' }[m.kind] || '✉️';
    let actions = '';
    if (m.kind === 'decision' && !m.done && m.data && m.data.opts) {
      actions = `<div class="btn-row">${m.data.opts.map(([k, label], i) =>
        `<button class="btn sm ${i === 0 ? 'primary' : ''}" data-act="decide" data-id="${m.id}" data-k="${k}">${esc(label)}</button>`).join('')}
        ${m.data.pid != null ? `<button class="btn sm ghost" data-act="player" data-id="${m.data.pid}">Ficha</button>` : ''}</div>`;
    }
    if (m.kind === 'offer' && !m.done) {
      actions = `<div class="btn-row"><button class="btn sm primary" data-act="offer-accept" data-id="${m.id}">Aceptar</button>
        <button class="btn sm" data-act="offer-reject" data-id="${m.id}">Rechazar</button>
        <button class="btn sm ghost" data-act="player" data-id="${m.data.pid}">Ver ficha</button></div>`;
    }
    if (!detail && isScoutingMessage(m)) {
      actions += `<div class="btn-row"><button class="btn sm" data-act="msg-open" data-inbox data-id="${m.id}">Ver informe</button></div>`;
    }
    return `<div class="msg ${m.read ? '' : 'unread'}"><div class="ic">${ic}</div><div class="grow">
      <div class="t">${esc(m.title)}</div><div class="b">${esc(m.body)}</div>
      <div class="d">${U.seasonLabel(m.s)} · Semana ${m.w}${m.res ? ' · ' + esc(m.res) : ''}</div>${actions}</div></div>`;
  }


  // ------------------------------------------------------------ Calendario por días y eventos
  /** Día de la semana corto («mar»), en el idioma del juego. */
  const wday = (S, d) => TL.Events.dateOf(S, d).toLocaleDateString(TL.I18N ? TL.I18N.locale() : 'es-ES', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
  /** Tira de días desde el último partido hasta el próximo. */
  function calHtml(S) {
    const EV = TL.Events;
    if (!EV || S.mode === 'tour' || S.over || S.fired) return '';
    const md = EV.matchDay(S);
    if (md == null) return '';
    const E = EV.st(S), today = E.d;
    let start = Math.min(E.m0, today);
    if (md - start > 7) start = md - 7;
    const evDays = new Map(E.log.filter(l => l.s === S.season && l.d >= start).map(l => [l.d, l]));
    const cells = [];
    for (let d = start; d <= md; d++) {
      const dt = EV.dateOf(S, d), ev = evDays.get(d) || (E.pend && E.pend.d === d ? E.pend : null);
      const cls = ['cal-d', d < today ? 'past' : '', d === today ? 'today' : '', d === md ? 'mday' : '', ev ? 'ev' : ''].filter(Boolean).join(' ');
      const wed = dt.getUTCDay() === 3 && d !== md && !ev;   // miércoles: entrenamiento (si alguien mejora, sale el parte)
      cells.push(`<div class="${cls}${wed ? ' wed' : ''}"${ev && ev.t ? ` title="${esc(ev.t)}"` : wed ? ' title="Entrenamiento: se ve quién mejora"' : ''}><span class="wd">${esc(wday(S, d))}</span><b>${dt.getUTCDate()}</b><i>${d === md ? '⚽' : ev ? '⚡' : d === E.m0 && d >= 0 && d < md ? '✓' : wed ? TL.ic('dumbbell') : ''}</i></div>`);
    }
    const left = md - today;
    const note = E.pend ? `<button class="cal-pend" data-act="ev-open">⚡ <b>Asunto pendiente:</b> ${esc((EV.view(S, E.pend) || {}).title || '')}</button>`
      : `<div class="cal-note"><span>${left > 1 ? `Faltan ${left} días para el partido` : left === 1 ? 'Mañana hay partido' : '<b>Hoy hay partido</b>'}</span>${S.ev && S.ev.fan ? ' · <span class="fan-on">✨ Fantasía</span>' : ''}</div>`;
    return `<div class="cal" id="cal-strip"><div class="cal-days" style="--n:${md - start + 1}">${cells.join('')}</div>${note}</div>`;
  }
  UI.calHtml = calHtml;
  const calRefresh = S => { const box = document.getElementById('cal-strip'); if (box) box.outerHTML = calHtml(S); };

  /** Avanza el calendario día a día hasta el partido; si pasa algo, se para y lo enseña. then(): jugar. */
  UI.advance = async function (then) {
    const S = G.S, EV = TL.Events;
    if (TL.Setup && TL.Setup.blocking(S)) { TL.Setup.nudge(S); return; }   // pretemporada guiada: antes, el club listo
    if (!EV || !S || S.mode === 'tour' || S.over || S.fired) return then();
    if (UI.advancing) return;
    if (EV.st(S).pend) { UI.afterEv = then; openEvent(S); return; }
    UI.advancing = true;
    document.body.classList.add('advancing');
    const quick = UI.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    let ev = null;
    try {
      for (let guard = 0; guard < 30; guard++) {
        while (TL.Mentor && TL.Mentor.active()) await new Promise(ok => TL.Mentor.hold(ok));   // el calendario espera al Profe
        const r = EV.step(S);
        if (r.pend) { ev = r.pend; break; }
        calRefresh(S);
        if (r.wed) { G.save(); await trainSheet(S, r.wed); }
        if (r.ev) { ev = r.ev; break; }
        if (r.ready) break;
        TL.SFX && TL.SFX.select && TL.SFX.select();
        if (!quick) await TL.Cine.sleep(170);
      }
    } finally { UI.advancing = false; document.body.classList.remove('advancing'); }
    G.save();
    if (ev) { await showEvent(S, ev, then); return; }
    then();
  };

  /** El parte del miércoles: quién ha mejorado en el entrenamiento y en qué. Se resuelve al cerrarlo. */
  const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
  function trainHtml(S, r, again) {
    const LK = TL.Locker, P = id => S.players[id];
    const names = list => list.map(id => P(id)).filter(Boolean).map(p => esc(p.short));
    const and = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || '');
    const rows = r.ups.map(u => {
      const p = P(u.pid);
      if (!p) return '';
      const n = p.pos === 'GK' ? LK.ST_NAME_GK : LK.ST_NAME;
      const chips = u.d.map((v, i) => [v, n[i]]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(([v, k]) => `<span class="tw-st">${esc(k)} <b>+${v}</b></span>`).join('');
      return `<div class="tw-row">${posB(p.pos)}<span class="grow tw-who"><b>${esc(p.short)}</b><span class="tw-sts">${chips || '<span class="note">Da un paso adelante</span>'}</span></span>${u.o1 > u.o0 ? `<span class="tw-ovr"><s>${u.o0}</s><i aria-hidden="true">→</i></span>` : ''}${ovrB(u.o1 > u.o0 ? u.o1 : p.ovr)}</div>`;
    }).join('');
    const ended = names(r.ended || []), down = names(r.down || []);
    const day = TL.Events ? TL.Events.dateOf(S, TL.Events.st(S).d) : null;
    return `${sheetHead(`${TL.ic('dumbbell')} Entrenamiento del miércoles`)}
      <p class="note tw-date">${again ? 'El último parte' : day ? esc(capFirst(day.toLocaleDateString(TL.I18N ? TL.I18N.locale() : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }))) : ''}</p>
      ${rows ? `<p class="tw-lead">${r.ups.length === 1 ? 'Hoy se ha notado en uno de los tuyos:' : `Hoy se ha notado en ${r.ups.length} de los tuyos:`}</p><div class="tw-list">${rows}</div>` : ''}
      ${down.length ? `<p class="note tw-down">${TL.ic('warn')} <span>Se están estancando por falta de minutos y moral: ${and(down)}.</span></p>` : ''}
      ${ended.length ? `<p class="note">${TL.ic('clipboard')} <span>Termina el plan a medida de ${and(ended)}.</span></p>` : ''}
      <p class="note tw-why">Crecen con minutos, buenas notas, moral, ${fem(S) ? 'madrina' : 'padrino'} y plan a medida. Cuanto más margen les queda, más se nota.</p>
      <button class="btn primary block mt" data-act="close-sheet">${again ? 'Cerrar' : 'Seguir'}</button>`;
  }
  function trainSheet(S, r) {
    if (!r || (!r.ups.length && !(r.down || []).length && !(r.ended || []).length)) return Promise.resolve();
    if (TL.SFX && TL.SFX.success && r.ups.length) TL.SFX.success();
    return new Promise(ok => sheet(`<div class="tw-sheet">${trainHtml(S, r)}</div>`, { onClose: () => { if (UI.tab === 'home' || UI.tab === 'squad') render(false); ok(); } }));
  }
  UI.trainSheet = trainSheet;
  A['wed-open'] = () => { const S = G.S, r = S.lk && S.lk.lastWed; if (r) sheet(`<div class="tw-sheet">${trainHtml(S, r, true)}</div>`); };

  /** ¡Bum! (o la cinemática del limit break) y la hoja del evento. */
  async function showEvent(S, inst, then) {
    UI.afterEv = then || null;
    const v = TL.Events.view(S, inst);
    if (!v) return;
    if (inst.id === 'limit_break' && inst.lb) {
      const p = S.players[inst.pid], c = S.clubs[S.user];
      await TL.Cine.limitBreak({ name: p.name, num: (S.tactics.slots || []).indexOf(p.id) + 1 || '', from: inst.lb.from, to: inst.lb.to, o0: inst.lb.o0, o1: inst.lb.o1, col: c.c1 || '#2b6cff', ink: '#ffffff' });
    } else await TL.Cine.boom({ tone: v.tone, label: v.catName, icon: v.icon });
    if ((v.cat === 'prensa' || v.cat === 'escandalo') && TL.SFX && TL.SFX.paper) TL.SFX.paper({ delay: 0.05 });   // sale en los periódicos
    if (UI.tab === 'home') render(false);
    openEvent(S);
  }
  UI.showEvent = showEvent;

  /** Chips de jugador en la cabecera de un evento. */
  const evWho = (S, id) => { const p = id != null ? S.players[id] : null; return p ? `<button class="ev-who" data-act="player" data-id="${p.id}">${pgf(p, id === UI._evTalk ? 'sm talk' : 'sm')}${posB(p.pos)}<span>${esc(p.short)}</span>${ovrB(p.ovr)}</button>` : ''; };
  function openEvent(S) {
    const EV = TL.Events, inst = EV.st(S).pend;
    if (!inst) return;
    const v = EV.view(S, inst);
    if (!v) { EV.st(S).pend = null; return; }
    UI._evTalk = v.pid;
    const chips = v.chips.map(([t, g]) => `<span class="ev-chip ${g > 0 ? 'up' : g < 0 ? 'down' : ''}">${esc(t)}</span>`).join('');
    const lb = v.lb ? `<div class="ev-lb"><b>Potencial ${v.lb.from} ➜ ${v.lb.to}</b><span>Media ${v.lb.o0} ➜ ${v.lb.o1}</span><span>Ahora crecerá a toda velocidad.</span></div>` : '';
    sheet(`<div class="ev-sheet cat-${v.cat} tone-${v.tone}">
      <div class="ev-top"><span class="ev-cat">${v.icon} <span>${esc(v.catName)}</span></span><span class="ev-date">${esc(U.fmtDate(v.date))}</span><button class="icon-btn" data-act="close-sheet" aria-label="Cerrar">${icon('close')}</button></div>
      ${TL.Diorama ? '<div class="ev-art" aria-hidden="true"><canvas></canvas></div>' : ''}
      <h2 class="ev-title">${esc(v.title)}</h2>
      ${v.pid != null || v.qid != null ? `<div class="ev-whos">${evWho(S, v.pid)}${evWho(S, v.qid)}</div>` : ''}
      <p class="ev-body">${esc(v.body)}</p>${lb}
      ${chips ? `<div class="ev-chips">${chips}</div>` : ''}
      <div class="col mt ev-opts">${v.opts.map(o => `<button class="btn block office-opt ev-opt" data-act="ev-do" data-k="${o.k}"><b>${esc(o.l)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</button>`).join('')}</div>
    </div>`, { onClose: () => { if (UI.tab === 'home') render(false); } });
    // El primero lo explica el Profe, pero cuando el evento ya se ha contado entero: nunca a la vez
    const evBody = document.querySelector('.sheet .ev-body');
    speakEl(evBody, v.pid != null ? { pid: v.pid, fem: S.gender === 'F' } : null, 450, () => {
      if (TL.Unlock && TL.Unlock.first) setTimeout(() => { if (evBody.isConnected) TL.Unlock.first(S, 'eventos'); }, 600);
    });
    // Decoración: un diorama de pixel art de lo que cuenta el evento (paritorio, streaming, boda, carretera…); si no hay uno propio, el de su categoría
    UI.evArt = { cat: v.cat, pid: v.pid, id: v.id };
    if (TL.Diorama) { try { TL.Diorama.mount(document.querySelector('.sheet .ev-art canvas'), v.cat, { S, pid: v.pid, id: v.id }); } catch (e) { const a = document.querySelector('.sheet .ev-art'); if (a) a.remove(); } }
  }
  UI.openEvent = openEvent;
  A['ev-open'] = () => openEvent(G.S);

  A['ev-do'] = el => {
    const S = G.S, EV = TL.Events;
    if (!EV.st(S).pend) { closeSheet(); return; }
    const said = (el.querySelector('b') || {}).textContent || '';
    const r = EV.resolve(S, +el.dataset.k);
    G.save();
    calRefresh(S);
    showResult(S, r, said);
  };
  A['ev-continue'] = () => { const then = UI.afterEv; UI.afterEv = null; UI.onSheetClose = null; closeSheet(); if (then) UI.advance(then); else render(false); };

  /** Lo que ha pasado: tu frase, el resultado, los efectos y, si lo hay, el partido especial y el premio. */
  function showResult(S, r, said) {
    const chips = (r.chips || []).map(([t, g]) => `<span class="ev-chip ${g > 0 ? 'up' : g < 0 ? 'down' : ''}">${esc(t)}</span>`).join('');
    const mm = r.match;
    const reward = r.reward || (mm && mm.reward);
    const board = mm ? `<div class="sm-box"><div class="sm-board">
        <div class="sm-team">${crest(S.clubs[S.user], 'sm')}<b>${esc(S.clubs[S.user].short || S.clubs[S.user].name)}</b></div>
        <div class="sm-score"><span id="sm-a">0</span><i>-</i><span id="sm-b">0</span><small id="sm-min">0'</small></div>
        <div class="sm-team"><span class="sm-opp">🏟️</span><b>${esc(mm.opp)}</b></div></div>
        <div class="sm-feed" id="sm-feed"></div></div>` : '';
    const then = UI.afterEv;
    sheet(`<div class="ev-sheet ev-res ${r.tone ? 'res-' + r.tone : ''}">
      <div class="ev-top"><span class="ev-cat">${esc(r.title || '')}</span><button class="icon-btn" data-act="close-sheet" aria-label="Cerrar">${icon('close')}</button></div>
      ${TL.Diorama && UI.evArt && !mm ? '<div class="ev-art sm" aria-hidden="true"><canvas></canvas></div>' : ''}
      ${said ? meSay(S, '«' + said + '»') : ''}
      ${board}
      <p class="ev-body ev-msg" ${mm ? 'hidden' : ''}>${esc(r.msg || '')}</p>
      ${chips ? `<div class="ev-chips" ${mm ? 'hidden' : ''}>${chips}</div>` : ''}
      ${reward ? `<div id="ev-reward" ${mm ? 'hidden' : ''}>${rewardHtml(S, reward)}</div>` : ''}
      <div class="btn-row mt ev-actions" ${mm ? 'hidden' : ''}>${r.pid != null && S.players[r.pid] && S.players[r.pid].club === S.user ? `<button class="btn" data-act="player" data-id="${r.pid}">Ver ficha</button>` : ''}
        <button class="btn primary" data-act="ev-continue">${then ? 'Seguir hacia el partido' : 'Cerrar'}</button></div>
    </div>`, { onClose: () => { UI.afterEv = null; if (UI.tab === 'home') render(false); } });
    TL.Face.mount(document.querySelector('.sheet'), S.face);
    if (TL.Diorama && UI.evArt && !mm) { try { TL.Diorama.mount(document.querySelector('.sheet .ev-art canvas'), UI.evArt.cat, { S, pid: UI.evArt.pid, id: UI.evArt.id }); } catch (e) { /* sin diorama */ } }
    const sh = document.querySelector('.sheet');
    const reveal = () => {
      sh.querySelectorAll('[hidden]').forEach(x => { x.hidden = false; });
      if (reward) TL.Cine.reward(sh.querySelector('.rw-card'), reward.kind === 'soul');
      else if (r.tone === 'good') TL.SFX && TL.SFX.success();
      else if (r.tone === 'bad') TL.SFX && TL.SFX.error();
    };
    if (!mm) { reveal(); return; }
    // Partido especial: el marcador corre minuto a minuto
    const quick = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const T = quick ? 0 : 2600, feed = sh.querySelector('#sm-feed');
    let a = 0, b = 0;
    TL.SFX && TL.SFX.whistle(false);
    const tick = setInterval(() => { const m = sh.querySelector('#sm-min'); if (!m) { clearInterval(tick); return; } m.textContent = Math.min(90, (parseInt(m.textContent, 10) || 0) + 3) + "'"; }, T / 30 || 1);
    for (const g of mm.goals) setTimeout(() => {
      if (!sh.isConnected) return;
      if (g.t === 0) a++; else b++;
      sh.querySelector('#sm-a').textContent = a; sh.querySelector('#sm-b').textContent = b;
      feed.insertAdjacentHTML('beforeend', `<div class="sm-goal ${g.t ? 'opp' : 'me'}"><span>${g.min}'</span>⚽ ${esc(g.t ? mm.opp : g.who)}</div>`);
      if (TL.SFX) { if (g.t) TL.SFX.groan(); else TL.SFX.goal(true); }
    }, (g.min / 90) * T);
    setTimeout(() => {
      clearInterval(tick);
      if (!sh.isConnected) return;
      const m = sh.querySelector('#sm-min'); if (m) m.textContent = 'Fin del partido';
      if (mm.pens) feed.insertAdjacentHTML('beforeend', `<div class="sm-goal pens">Penaltis: ${mm.pens[0]}-${mm.pens[1]}</div>`);
      feed.insertAdjacentHTML('beforeend', `<div class="sm-verdict ${mm.win ? 'win' : 'lose'}">${mm.win ? '¡Victoria!' : 'Derrota'}</div>${mm.hurt ? `<div class="sm-goal opp">${esc(mm.hurt)} acaba tocado</div>` : ''}`);
      TL.SFX && TL.SFX.whistle(true);
      if (mm.win && TL.FX) TL.FX.confetti();
      reveal();
    }, T + 250);
  }

  // ------------------------------------------------------------ Almas y objetos
  // La fila de cada alma en assets/almas/atlas_almas.png.
  const SOUL_ART_ROWS = new Map([
    'emperador', 'fantasma', 'dragon', 'muralla', 'bailarin', 'berserker', 'oraculo',
    'ego_absoluto', 'leon', 'relampago', 'gato', 'general', 'pulga', 'rey',
    'divino', 'ibra', 'guante_frio', 'centinela', 'rompeolas', 'rescoldo', 'relojera',
    'ultimo_tren', 'costurera', 'aguja', 'avispa', 'tejado', 'niebla', 'afinadora'
  ].map((key, row) => [key, row]));
  function soulArt(key, fallback) {
    const row = SOUL_ART_ROWS.get(key);
    return row == null ? fallback : `<span class="soul-art" style="--soul-row:${row}" aria-hidden="true"></span>`;
  }
  UI.soulArt = soulArt;
  function gearIcon(kind, key, def) {
    return kind === 'soul' ? soulArt(key, def.icon) : def.icon;
  }
  const EFF_TXT = { shot: 'Disparos', conv: 'Acierto', assist: 'Asistencias', fouled: 'Faltas recibidas', save: 'Paradas', mid: 'Centro del campo', att: 'Ataque', def: 'Defensa', team: 'Todo el equipo', foul: 'Faltas cometidas', card: 'Tarjetas' };
  /** «Acierto ▲», «Defensa ▲▲», «Tarjetas ▲» (malo)…: hacia dónde empuja, sin decir cuánto. */
  function effList(eff) {
    return Object.entries(eff || {}).map(([k, v]) => {
      const lv = TL.Feel.effLevel(k, v);
      if (!lv || !EFF_TXT[k]) return null;
      const dir = k === 'foul' || k === 'card' ? -lv : lv;   // la flecha dice si sube o baja; el color, si conviene
      return [EFF_TXT[k], TL.Feel.arrows(dir), lv > 0];
    }).filter(Boolean);
  }
  const effTxt = e => `<span>${esc(e[0])}</span> ${e[1]}`;
  const effChips = eff => effList(eff).map(e => `<span class="ev-chip ${e[2] ? 'up' : 'down'}">${effTxt(e)}</span>`).join('');
  const lineLabels = S => fem(S) ? ['Porteras', 'Defensas', 'Medios', 'Delanteras'] : ['Porteros', 'Defensas', 'Medios', 'Delanteros'];
  function gearDef(kind, k) { const D = TL.Events.DB(); return kind === 'soul' ? D.souls[k] : D.items[k]; }
  function soulEffectHtml(d) {
    const surge = d.surge;
    return `<span class="ev-chips">${effChips(d.eff)}</span>${surge ? `
      <span class="gear-surge"><span>${(TL.Events.SOUL_TRIGGERS[surge.when] || { label: 'A veces' }).label}</span>
        ${effChips(surge.eff)}</span>` : ''}`;
  }
  function soulLines(S, d) {
    return d.line.map(l => lineLabels(S)[l]).join(' · ');
  }
  function rewardHtml(S, rw) {
    const d = gearDef(rw.kind, rw.k);
    if (!d) return '';
    const p = rw.pid != null ? S.players[rw.pid] : null;
    return `<div class="rw-card ${rw.kind}" style="--c1:${d.c || '#ffd23f'};--c2:${d.c2 || '#ff9f1a'}"><div class="rw-ic">${gearIcon(rw.kind, rw.k, d)}</div>
      <div class="grow"><small><span>${rw.kind === 'soul' ? 'Nueva alma' : 'Nuevo objeto'}</span>${p ? `<span> · equipada a ${esc(p.short)}</span>` : ''}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p>
      ${soulEffectHtml(d)}${d.line && rw.kind === 'soul' ? `<p class="note" style="margin:4px 0 0"><span>Rinde entera en:</span> ${d.line.map(l => `<span>${lineLabels(S)[l]}</span>`).join(', ')}</p>` : ''}
      ${p ? '' : `<button class="btn sm primary mt" data-act="gear" data-kind="${rw.kind}" data-u="${rw.u}">Equipar</button>`}</div></div>`;
  }

  function gearCard(S) {
    const EV = TL.Events, E = S.ev, fan = EV.fantasy(S);
    const filters = UI.gearFilters;
    const souls = E.souls.filter(x => gearDef('soul', x.k));
    const equipped = souls.filter(x => x.pid != null).length;
    const shown = souls.filter(x => {
      if (filters.state === 'free' && x.pid != null) return false;
      if (filters.state === 'equipped' && x.pid == null) return false;
      return filters.line === '' || gearDef('soul', x.k).line.includes(+filters.line);
    }).sort((a, b) => Number(a.pid != null) - Number(b.pid != null)
      || gearDef('soul', a.k).name.localeCompare(gearDef('soul', b.k).name, 'es'));
    const row = (kind, x) => {
      const d = gearDef(kind, x.k);
      if (!d) return '';
      const p = x.pid == null ? null : S.players[x.pid];
      return `<button class="gear-it ${kind} ${p ? 'on' : ''}" data-act="gear" data-kind="${kind}" data-u="${x.u}" style="--c1:${d.c || '#ffd23f'}">
        <span class="gi-ic">${gearIcon(kind, x.k, d)}</span><span class="grow"><b>${esc(d.name)}</b>
        <small>${p ? `<span>Lo lleva</span> ${esc(p.short)}` : 'Sin equipar'}</small>
        ${kind === 'soul' ? `${TL.Tecnicas ? TL.Tecnicas.lvBadge(x) : ''}<small>${soulLines(S, d)}</small>${soulEffectHtml(d)}` : ''}</span>${icon('next')}</button>`;
    };
    const stats = fan ? `<div class="kpis">
      <div class="kpi"><div class="k">Almas distintas</div><div class="v">${new Set(souls.map(x => x.k)).size}</div></div>
      <div class="kpi"><div class="k">Sin equipar</div><div class="v">${souls.length - equipped}</div></div>
      <div class="kpi"><div class="k">Equipadas</div><div class="v">${equipped}</div></div>
    </div>` : '';
    return `${stats}${fan && TL.Tecnicas ? TL.Tecnicas.albumCard(S) : ''}${fan ? `<section class="card gear-card">
      <div class="card-head"><h2>Almas</h2></div>
      <div class="gear-filters">
        <select data-change="gear-filter" data-k="state" aria-label="Estado del alma">
          ${[['', 'Todas las almas'], ['free', 'Sin equipar'], ['equipped', 'Equipadas']].map(([key, label]) => `<option value="${key}" ${filters.state === key ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
        <select data-change="gear-filter" data-k="line" aria-label="Línea ideal">
          <option value="">Todas las líneas</option>
          ${lineLabels(S).map((label, line) => `<option value="${line}" ${filters.line === String(line) ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
      <div class="gear-grid">${shown.map(x => row('soul', x)).join('')}</div>
      ${shown.length ? '' : `<p class="note">${souls.length ? 'Ningún alma coincide con los filtros.' : 'Consigue almas en eventos, partidos especiales y fichajes.'}</p>`}</section>` : ''}
      <section class="card gear-card"><div class="card-head"><h2>Objetos</h2></div><div class="gear-grid">
        ${E.items.map(x => row('item', x)).join('') || '<p class="note">Gana partidos especiales para conseguir objetos.</p>'}
      </div></section>`;
  }
  C['gear-filter'] = el => {
    UI.gearFilters[el.dataset.k] = el.value;
    UI.refresh();
    document.querySelector(`[data-change="gear-filter"][data-k="${el.dataset.k}"]`)?.focus({ preventScroll: true });
  };

  /** Hoja de un alma u objeto: qué hace y a quién se lo pones. */
  A.gear = el => {
    const S = G.S, kind = el.dataset.kind, u = +el.dataset.u, EV = TL.Events;
    const list = kind === 'soul' ? S.ev.souls : S.ev.items, x = list.find(i => i.u === u);
    if (!x) return;
    const d = gearDef(kind, x.k);
    const cur = x.pid != null ? S.players[x.pid] : null;
    const cands = W.squad(S, S.user).filter(p => EV.canEquip(S, kind, x.k, p))
      .sort((a, b) => (kind === 'soul' ? EV.affinity(d, b) - EV.affinity(d, a) : 0) || b.ovr - a.ovr);
    const has = p => (kind === 'soul' ? EV.soulOf(S, p.id) : EV.itemOf(S, p.id));
    sheet(sheetHead(d.icon + ' ' + esc(d.name)) + `<div class="rw-card ${kind} flat" style="--c1:${d.c || '#ffd23f'};--c2:${d.c2 || '#ff9f1a'}"><div class="rw-ic">${gearIcon(kind, x.k, d)}</div><div class="grow"><p>${esc(d.desc)}</p>${soulEffectHtml(d)}
      ${kind === 'soul' && d.line ? `<p class="note" style="margin:6px 0 0"><span>Rinde entera en:</span> ${d.line.map(l => `<span>${lineLabels(S)[l]}</span>`).join(', ')} <span>(en otra línea, a medias)</span></p>` : ''}${d.gk === true ? `<p class="note" style="margin:6px 0 0">${fem(S) ? 'Solo para porteras.' : 'Solo para porteros.'}</p>` : ''}</div></div>
      ${cur && kind === 'soul' && EV.affinity(d, cur) < 1 ? '<p class="note">En su posición actual rinde a medias.</p>' : ''}
      ${cur ? `<div class="row between mt"><span><span>Lo lleva</span> <b>${esc(cur.name)}</b></span><button class="btn sm" data-act="gear-off" data-kind="${kind}" data-u="${u}">Quitar</button></div>` : ''}
      <div class="group-title">${cur ? 'Pasárselo a otro' : '¿A quién se lo pones?'}</div>
      <div class="plist">${cands.filter(p => p !== cur).map(p => playerRow(S, p, { act: 'gear-on', attrs: ` data-kind="${kind}" data-u="${u}"`, sub: `${F.POS_ES[p.pos]}${kind === 'soul' ? `<span> · ${EV.affinity(d, p) >= 1 ? 'rinde entera' : 'a medias'}</span>` : ''}${has(p) ? `<span> · ya lleva ${esc(has(p).def.name)}</span>` : ''}`, tags: false })).join('')}</div>`);
  };
  A['gear-on'] = el => {
    const S = G.S, kind = el.dataset.kind, r = TL.Events.equip(S, kind, +el.dataset.u, +el.dataset.id);
    toast(r.msg, !r.ok);
    if (!r.ok) return;
    G.save();
    if (kind === 'soul') TL.SFX.rec('alma', TL.SFX.soul); else TL.SFX.success();
    closeSheet(); UI.refresh();
  };
  A['gear-off'] = el => { const S = G.S, r = TL.Events.equip(S, el.dataset.kind, +el.dataset.u, null); toast(r.msg, !r.ok); G.save(); closeSheet(); UI.refresh(); };

  /** En la ficha del jugador: su alma y su objeto. */
  function gearSection(S, p) {
    const EV = TL.Events;
    const spx = TL.Special && TL.Special.of(S, p);
    const spBox = TL.Tecnicas ? TL.Tecnicas.cardHtml(S, p) : spx ? `<div class="gear-it soul on" style="--c1:${spx.c}"><span class="gi-ic">⚡</span><span class="grow"><b>Supertiro: ${esc(spx.name)}</b><small>${esc(spx.desc)}</small></span></div>` : '';
    const so = EV?.soulOf(S, p.id);
    const personal = so && so.u == null ? `<div class="gear-it soul on" style="--c1:${so.def.c}">
      <span class="gi-ic">${soulArt(so.k, so.def.icon)}</span><div class="grow"><b>${esc(so.def.name)}</b><small>${esc(so.def.desc)}</small>
        ${soulEffectHtml(so.def)}${TL.Locker.onLoan(S, p.id) ? `<small>El alma viaja con ${fem(S) ? 'la jugadora' : 'el jugador'} durante la cesión.</small>` :
          p.club !== S.user ? '<small>Se incorpora a tu inventario si cierras el fichaje.</small>' : ''}
      </div></div>` : '';
    if (!EV || !S.ev || p.club !== S.user) return personal ? `<div class="group-title">Alma</div><div class="gear-sec">${personal}${spBox}</div>` : '';
    const fan = EV.fantasy(S), it = EV.itemOf(S, p.id);
    const freeSouls = fan ? S.ev.souls.filter(x => x.pid == null && EV.canEquip(S, 'soul', x.k, p)) : [];
    const freeItems = S.ev.items.filter(x => x.pid == null && EV.canEquip(S, 'item', x.k, p));
    if (!so && !it && !freeSouls.length && !freeItems.length) return spBox ? `<div class="group-title">Supertiro</div><div class="gear-sec">${spBox}</div>` : '';
    const line = (kind, x) => `<button class="gear-it ${kind} on" data-act="gear" data-kind="${kind}" data-u="${x.u}" style="--c1:${x.def.c || '#ffd23f'}"><span class="gi-ic">${gearIcon(kind, x.k, x.def)}</span><span class="grow"><b>${esc(x.def.name)}</b><small>${effList(x.def.eff).map(effTxt).join(' · ')}${kind === 'soul' && EV.affinity(x.def, p) < 1 ? ' <span>(a medias: no es su línea)</span>' : ''}</small></span></button>`;
    const pickers = [];
    if (freeSouls.length) pickers.push(`<button class="btn sm" data-act="gear-pick" data-kind="soul" data-id="${p.id}">✨ <span>${so ? 'Cambiar de alma' : 'Equipar un alma'}</span> (${freeSouls.length})</button>`);
    if (!it && freeItems.length) pickers.push(`<button class="btn sm" data-act="gear-pick" data-kind="item" data-id="${p.id}">🎒 Equipar un objeto (${freeItems.length})</button>`);
    return `<div class="group-title">${fan ? 'Alma y objeto' : 'Objeto'}</div><div class="gear-sec">${spBox}${personal || (so ? line('soul', so) : '')}${it ? line('item', it) : ''}${pickers.length ? `<div class="btn-row">${pickers.join('')}</div>` : ''}</div>`;
  }
  A['gear-pick'] = el => {
    const S = G.S, kind = el.dataset.kind, p = S.players[+el.dataset.id], EV = TL.Events;
    const list = (kind === 'soul' ? S.ev.souls : S.ev.items).filter(x => x.pid == null && EV.canEquip(S, kind, x.k, p));
    if (kind === 'soul') list.sort((a, b) => EV.affinity(gearDef(kind, b.k), p) - EV.affinity(gearDef(kind, a.k), p));
    sheet(sheetHead(kind === 'soul' ? '✨ Elige un alma' : '🎒 Elige un objeto') + `<p class="note">Para ${esc(p.name)} (${F.POS_ES[p.pos]}).</p>` + list.map(x => {
      const d = gearDef(kind, x.k);
      return `<button class="gear-it ${kind}" data-act="gear-on" data-kind="${kind}" data-u="${x.u}" data-id="${p.id}" style="--c1:${d.c || '#ffd23f'}"><span class="gi-ic">${gearIcon(kind, x.k, d)}</span><span class="grow"><b>${esc(d.name)}</b><small>${effList(d.eff).map(effTxt).join(' · ')}${kind === 'soul' && EV.affinity(d, p) < 1 ? ' <span>(a medias: no es su línea)</span>' : ''}</small></span></button>`;
    }).join(''));
  };

  // ------------------------------------------------------------ Inicio: el club de un vistazo
  // Como en los juegos de estrategia que se entienden solos: cuatro indicadores fijos arriba (cada uno con su
  // icono y su color), lo que conviene mirar antes de jugar y una fila de avisos. Nada de muros de texto.
  /** Cómo va el equipo según los últimos cinco partidos. */
  function teamWord(S) {
    const ms = userMatches(S).slice(-5);
    if (!ms.length) return { w: 'Sin jugar', cls: 'mid', ms };
    const f = ms.reduce((t, m) => t + ({ V: 2, E: 0, D: -2 })[resultLetter(S, m)], 0);
    const r = f >= 6 ? ['En racha', 'ok'] : f >= 2 ? ['Bien', 'ok'] : f >= -1 ? ['Irregular', 'mid'] : f >= -5 ? ['Mal', 'low'] : ['En crisis', 'low'];
    return { w: r[0], cls: r[1], ms };
  }
  const moodWord = v => v >= 80 ? ['Eufórico', 'ok'] : v >= 65 ? ['Contento', 'ok'] : v >= 50 ? ['Normal', 'mid'] : v >= 35 ? ['Tenso', 'low'] : ['Roto', 'low'];
  const fansWord = v => v >= 75 ? ['Entregada', 'ok'] : v >= 58 ? ['Contenta', 'ok'] : v >= 42 ? ['Tranquila', 'mid'] : v >= 28 ? ['Mosqueada', 'low'] : ['En contra', 'low'];
  function resources(S) {
    const t = teamWord(S), mo = moodWord(TL.Hud ? TL.Hud.squadMood(S) : 60), fa = fansWord(TL.Hud ? TL.Hud.fansOpinion(S) : 50), bo = TL.Feel.board(S.board.conf);
    return [
      { k: 'equipo', ic: 'bolt', name: 'Equipo', w: t.w, cls: t.cls },
      { k: 'vestuario', ic: 'people', name: 'Vestuario', w: mo[0], cls: mo[1] },
      { k: 'aficion', ic: 'scarf', name: 'Afición', w: fa[0], cls: fa[1] },
      { k: 'directiva', ic: 'bank', name: 'Directiva', w: bo.word, cls: bo.cls, alarm: !!(S.pz && S.pz.ult) || S.board.conf < (TL.Presion ? TL.Presion.ULT_AT : 30) }
    ];
  }
  /** Hacia dónde va cada indicador desde el partido anterior (solo si se nota). */
  function trend(S, k) {
    const H = S.hud || [], a = H[H.length - 2];
    if (!a || a.s !== S.season) return 0;
    if (k === 'directiva') { const d = S.board.conf - a.conf; return Math.abs(d) >= 2 ? Math.sign(d) : 0; }
    if (k === 'vestuario') { const d = H[H.length - 1].mor - a.mor; return Math.abs(d) >= 2 ? Math.sign(d) : 0; }
    if (k === 'aficion' && S.com && a.fans) { const d = S.com.fans / a.fans - 1; return Math.abs(d) >= 0.005 ? Math.sign(d) : 0; }
    return 0;
  }
  const trendIc = t => t ? `<i class="res-d ${t > 0 ? 'up' : 'dn'}" title="${t > 0 ? 'Sube' : 'Baja'}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="${t > 0 ? 'M2 6.5 5 3.5 8 6.5' : 'M2 3.5 5 6.5 8 3.5'}"/></svg></i>` : '';
  /** La flecha de tendencia va pegada a la última palabra, para que nunca baje sola a otra línea. */
  const glue = (w, tail) => { const i = w.lastIndexOf(' '); return `${i > 0 ? esc(w.slice(0, i + 1)) : ''}<span class="nw">${esc(w.slice(i + 1))}${tail}</span>`; };
  function resBar(S) {
    return `<nav class="res-bar span2" aria-label="Estado del club">${resources(S).map(r =>
      `<button class="res res-${r.k}${r.alarm ? ' alarm' : ''}" data-act="res-why" data-k="${r.k}"><span class="res-n"><span class="res-ic">${TL.ic(r.ic)}</span>${r.name}</span><b class="res-w feel ${r.cls}">${glue(r.w, trendIc(trend(S, r.k)))}</b></button>`).join('')}</nav>`;
  }
  const xiOf = S => (S.tactics.slots || []).map(id => S.players[id]).filter(p => p && p.club === S.user);
  const tiredStarters = S => xiOf(S).filter(p => TL.Feel.tired(p.fit) && p.inj <= 0);
  const hurtStarters = S => xiOf(S).filter(p => p.inj > 0);
  /**
   * Semana de dos partidos (copa entre semana y liga el domingo): entre uno y otro no se recupera nada, así que
   * se calcula cómo llegaría al domingo cada titular si juega los dos (el desgaste medio de un partido, el de
   * js/engine.js). Solo avisa si llegarían al menos dos por debajo del umbral de rotar. { opp, list } o null.
   */
  function doubleWeek(S) {
    if (S.over || S.mode === 'tour') return null;
    const cp = TL.Cups.pendingUser(S), fx = SE.nextFixture(S);
    if (!cp || cp.cup.promo || !fx) return null;
    const fat = TL.Manager && TL.Manager.B ? TL.Manager.B(S).fatigue : 1;
    const list = xiOf(S).filter(p => E.available(p))
      .map(p => Object.assign(Object.create(p), { after: p.fit - (p.pos === 'GK' ? 4 : 13) * (1.15 - p.st[5] / 250) * fat }))
      .filter(p => TL.Feel.tired(p.after)).sort((a, b) => a.after - b.after);
    return list.length >= 2 ? { opp: fx[0] === S.user ? fx[1] : fx[0], list } : null;
  }
  const openDecisions = S => S.inbox.filter(m => m.kind === 'decision' && !m.done && m.data && m.data.opts);
  const openOffers = S => S.inbox.filter(m => m.kind === 'offer' && !m.done);
  const names = (L, f) => L.slice(0, 3).map(f).join(', ') + (L.length > 3 ? '…' : '');
  /** Antes de jugar: lo que conviene mirar. No bloquea: avisa y te lleva. */
  function beforeMatch(S) {
    const fem = S.gender === 'F', out = [];
    const dlg = !!(S.deleg && S.deleg.xi);
    const dz = TL.Presion ? TL.Presion.dangers(S) : [];
    for (const x of dz) out.push({ ic: x.ic, t: esc(x.t), sub: esc(x.sub), act: x.act || 'data-act="res-why" data-k="directiva"', bad: 1 });
    const hurt = dlg ? [] : hurtStarters(S), tired = dlg ? [] : tiredStarters(S), dec = openDecisions(S);
    if (hurt.length) out.push({ ic: 'bandage', t: `${hurt.length} ${hurt.length === 1 ? 'titular' : 'titulares'} de baja`, sub: `${names(hurt, p => esc(p.short))}. Si no cambias el once, entra ${fem ? 'otra' : 'otro'}.`, act: 'data-act="tab" data-tab="tactics"' });
    // Semana de dos partidos: copa entre semana y liga el domingo, sin descanso entre medias
    const two = dlg ? null : doubleWeek(S);
    if (two) out.push({ ic: 'calendar', t: `Semana de dos partidos: ${two.list.length} titulares llegarían ${fem ? 'justas' : 'justos'} al domingo`, sub: `${names(two.list, p => `${esc(p.short)} (${esc(TL.Feel.fit(S, p.after).word.toLowerCase())})`)}${two.list.length > 3 ? '' : '.'} Entre la copa y la liga no da tiempo a recuperar: rota hoy o el domingo, o deja el once a tu segundo.`, act: 'data-act="tab" data-tab="tactics"', bad: two.list.length >= 4 ? 1 : 0 });
    else if (tired.length) out.push({ ic: 'battery', t: tired.length === 1 ? `1 titular llega ${fem ? 'cansada' : 'cansado'}` : `${tired.length} titulares llegan ${fem ? 'cansadas' : 'cansados'}`, sub: `${names(tired, p => esc(p.short) + ' ' + Math.round(p.fit) + ' %')}. Rota, o deja que lo haga tu segundo.`, act: 'data-act="tab" data-tab="tactics"' });
    if (dec.length) out.push({ ic: 'scales', t: dec.length === 1 ? 'Una decisión pendiente' : `${dec.length} decisiones pendientes`, sub: esc(dec[0].title), act: `data-act="msg-open" data-id="${dec[0].id}"` });
    // Minutos prometidos: los que tienen que jugar ya y no están en el once
    const owed = TL.Locker && TL.Locker.promises ? TL.Locker.promises(S).filter(o => o.tight && E.available(o.p) && !xiOf(S).includes(o.p)) : [];
    if (owed.length) out.splice(hurt.length ? 1 : 0, 0, { ic: 'stopwatch', t: owed.length === 1 ? `Le prometiste minutos a ${esc(owed[0].p.short)}` : `${owed.length} promesas de minutos en juego`, sub: owed.length === 1 ? 'Tiene que jugar y no está en el once. Si no juega, rompes tu palabra.' : `${names(owed, o => esc(o.p.short))} tienen que jugar y no están en el once.`, act: 'data-act="tab" data-tab="tactics"', bad: 1 });
    const exp = expiring(S);
    if (exp.length && !(S.deleg && S.deleg.ren) && S.week >= Math.floor(S.fixtures.length / 2) - 1) out.push({ ic: 'pen', t: exp.length === 1 ? '1 contrato acaba en verano' : `${exp.length} contratos acaban en verano`, sub: `${names(exp, p => esc(p.short))}. Si no renuevas, se irán gratis.`, act: 'data-act="renewals"' });
    if (!out.length) return '';
    return `<div class="nm-before"><h3>Antes de jugar</h3>${out.slice(0, 3).map(x => `<button class="nmb${x.bad ? ' bad' : ''}" ${x.act}><span class="nmb-ic">${TL.ic(x.ic)}</span><span class="grow"><b>${x.t}</b><small>${x.sub}</small></span><span class="go" aria-hidden="true">›</span></button>`).join('')}</div>`;
  }
  /** Fila de avisos: lo que espera algo de ti (con número) y los accesos de siempre (más apagados). */
  function noticeRow(S) {
    // El número es lo nuevo desde la última vez que lo abriste: al abrirlo se va, y solo vuelve si llega algo más.
    // Lo pendiente sigue ahí (sin número) hasta que lo resuelves.
    const L = [], dec = openDecisions(S), off = openOffers(S);
    const unreadL = S.inbox.filter(m => !m.read && !dec.includes(m) && !off.includes(m)).map(m => 'm' + m.id);
    const mom = TL.Social && S.lk ? TL.Social.active(S) : [];
    if (dec.length) L.push({ ic: 'scales', n: fresh(S, 'dec', dec.map(m => 'm' + m.id)), k: 'dec', t: 'Decidir', act: `data-act="msg-open" data-id="${dec[0].id}"` });
    if (off.length) L.push({ ic: 'briefcase', n: fresh(S, 'off', off.map(m => 'm' + m.id)), k: 'off', t: 'Ofertas', act: `data-act="msg-open" data-id="${off[0].id}"` });
    if (mom.length) L.push({ ic: 'speech', n: fresh(S, 'mom', mom.map(m => 'k' + m.id)), k: 'mom', t: 'Charlas', act: 'data-act="tab" data-tab="squad"' });
    const reu = TL.Reunion ? TL.Reunion.items(S) : [];
    if (reu.length) L.push({ ic: 'clipboard', n: fresh(S, 'reu', reu.map(x => x.k)), k: 'reu', t: 'Técnicos', act: 'data-act="reu-open"' });
    const inv = TL.Cloacas && TL.Cloacas.notice(S);
    if (inv) L.push({ ic: 'search', n: fresh(S, 'clo', [inv.id]), k: 'clo', t: 'Expediente', act: 'data-act="go-cloacas"' });
    if (S.mgr.points && (!TL.SkillTree || TL.SkillTree.canSpend(S))) L.push({ ic: 'star', n: fresh(S, 'pts', S.mgr.points), k: 'pts', t: 'Habilidad', act: 'data-act="go-manager"' });
    // Lo pendiente del club (patrocinios libres o por renovar, almas sin equipar, la ciudad de las tiendas)
    const td = TL.Setup ? TL.Setup.todos(S).filter(x => x.go !== 'club:manager') : [];
    const grp = (go, ic, t, k, now) => { const g = td.filter(x => x.go === go); if (g.length) L.push({ ic, n: fresh(S, k, now != null ? now : g.map(x => (x.sl || '') + ':' + x.t)), k, t, act: `data-act="setup-todo" data-go="${go}"${g[0].sl ? ` data-sl="${g[0].sl}"` : ''}${g[0].c ? ` data-c="${esc(g[0].c)}"` : ''}` }); };
    grp('club:commercial', 'coins', 'Patrocinio', 'spons');
    grp('squad:gear', 'sparkle', 'Almas', 'almas', S.ev ? S.ev.souls.filter(x => x.pid == null).length : 0);
    grp('club:tiendas', 'shop', 'Tiendas', 'tiendas');
    const nMail = fresh(S, 'mail', unreadL);
    L.push({ ic: 'mail', n: nMail, k: 'mail', t: 'Buzón', quiet: !nMail, act: 'data-act="inbox"' });
    L.push({ ic: 'news', t: 'Noticias', quiet: 1, act: 'data-act="news"' });
    if (TL.Deleg && S.mode !== 'tour') L.push({ ic: 'people', t: 'Delegar', quiet: 1, act: 'data-act="deleg"' });
    if (has(S, 'panel')) { const nw = TL.Unlock && TL.Unlock.isFresh(S, 'stats'); L.push({ ic: 'chart', t: 'Panel', n: nw ? 'Nuevo' : 0, quiet: !nw, act: 'data-act="tab" data-tab="stats"' }); }
    const lessons = (TL.Mentor.state(S).lessons || {}), total = TL.School.LESSONS.length;
    const doneN = TL.School.LESSONS.filter(l => lessons[l.id] && lessons[l.id] !== 'read').length;
    if (doneN < total) { const nw = !doneN && fresh(S, 'school', ['nuevo']); L.push({ ic: 'grad', t: 'Lecciones', n: nw ? 'Nuevo' : 0, k: 'school', quiet: !nw, act: 'data-act="school"' }); }
    return `<nav class="notices span2" aria-label="Avisos">${L.map(x => `<button class="ntc${x.quiet ? ' quiet' : ''}" ${x.k ? `data-ntc="${x.k}" ` : ''}${x.act}><span class="ntc-ic">${TL.ic(x.ic)}${x.n ? `<i class="ntc-n${typeof x.n === 'string' ? ' txt' : ''}">${x.n}</i>` : ''}</span><span class="ntc-t">${x.t}</span></button>`).join('')}</nav>`;
  }
  /** Un titular: lo último de tu club (o lo último de la liga). */
  function headline(S) {
    const n = S.news.find(x => x.club === S.user && x.s === S.season && x.w >= S.week - 2) || S.news[0];
    if (!n) return '';
    return `<button class="home-news span2" data-act="news">${TL.ic('news')}<span class="grow"><small>${esc(TL.News.CAT[n.cat] || n.cat)}${n.club === S.user ? ' · Tu club' : ''}</small><b>${esc(n.title)}</b></span><span class="go" aria-hidden="true">›</span></button>`;
  }
  /** Peligros y últimas causas de la confianza de la directiva. */
  function whyBoard(S) {
    const P = TL.Presion, dz = P.dangers(S), cs = P.causes(S, 6);
    const d = dz.map(x => `<div class="pz-danger">${TL.ic(x.ic)}<span><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></span></div>`).join('');
    const c = cs.length ? `<h3 class="why-h">Lo último</h3>${cs.map(x => `<div class="why-row pz-c"><span>${esc(x.t)}</span><b class="${x.d > 0 ? 'up' : 'dn'}">${P.fmt(x.d)}</b></div>`).join('')}` : '';
    return d + c;
  }
  /** El porqué de cada indicador, y adónde ir para cambiarlo. */
  A['res-why'] = el => {
    const S = G.S, k = el.dataset.k, r = resources(S).find(x => x.k === k);
    if (!r) return;
    const row = (a, b) => `<div class="why-row"><span>${a}</span><b>${b}</b></div>`;
    let body = '', go = '';
    if (k === 'equipo') {
      const t = teamWord(S), ti = tiredStarters(S).length, hu = hurtStarters(S).length;
      body = row('Últimos partidos', t.ms.length ? formHtml(t.ms.map(m => resultLetter(S, m))) : 'Aún ninguno') + row(fem(S) ? 'Titulares cansadas' : 'Titulares cansados', ti || (fem(S) ? 'Ninguna' : 'Ninguno')) + row('Titulares de baja', hu || (fem(S) ? 'Ninguna' : 'Ninguno'))
        + '<p class="why-p">Sube ganando. El cansancio se acumula: si no rotas, llegan peor y se lesionan más.</p>';
      go = (TL.Deleg ? TL.Deleg.one(S, 'xi') : '') + `<button class="btn primary block mt" data-act="res-go" data-tab="tactics">Ir a Tácticas</button>`;
    } else if (k === 'vestuario') {
      const nMom = TL.Social && S.lk ? TL.Social.active(S).length : 0, prm = TL.Locker && TL.Locker.promises ? TL.Locker.promises(S) : [];
      body = row('Charlas pendientes', nMom || 'Ninguna') + row('Minutos prometidos', prm.length ? names(prm, o => esc(o.p.short)) : 'A nadie') + '<p class="why-p">Sube con victorias, minutos para quien los pide y buenas charlas. Baja con derrotas, suplencias largas y polémicas.</p>';
      go = `<button class="btn primary block" data-act="res-go" data-tab="squad">Ir al vestuario</button>`;
    } else if (k === 'aficion') {
      const com = S.com || {}, g = com.fans0 ? com.fans / com.fans0 - 1 : 0;
      body = row('Aficionados', com.fans ? Math.round(com.fans).toLocaleString('es-ES') : '-') + row('Tendencia', g > 0.03 ? 'Crece' : g < -0.03 ? 'Baja' : 'Estable')
        + '<p class="why-p">Sube con victorias, fichajes estrella y marketing. Baja con derrotas, entradas caras y escándalos. Más afición es más taquilla y más camisetas.</p>';
      go = `<button class="btn primary block" data-act="res-go" data-tab="club" data-sub="commercial">Ir a Comercial</button>`;
    } else {
      const tab = SE.table(S), pos = tab.findIndex(x => x.id === S.user) + 1, played = tab.some(x => x.pj > 0), conf = S.board.conf;
      body = row('Objetivo', esc(S.board.text)) + row('Ahora', played ? `${pos}º de ${tab.length}` : 'Pretemporada')
        + `<div class="bar ${conf < 30 ? 'bad' : conf < 50 ? 'warn' : ''}" style="margin:4px 0 10px"><i style="width:${conf}%"></i></div>`
        + row('Tu nivel de mánager', S.mgr.level + (S.mgr.points ? ` · ${S.mgr.points} ${S.mgr.points > 1 ? 'puntos' : 'punto'} por gastar` : ''))
        + (TL.Presion ? whyBoard(S) : '')
        + '<p class="why-p">Sube ganando y yendo por delante del objetivo. Baja con derrotas, números rojos, un vestuario roto o la grada en contra. Por debajo de 30, ultimátum: si no sumas los puntos que pide, te echan.</p>';
      go = `<button class="btn primary block" data-act="res-go" data-tab="club" data-sub="manager">Ver habilidades</button>`;
    }
    sheet(sheetHead(r.name) + `<div class="why"><div class="why-head">${TL.ic(r.ic)}<b class="feel ${r.cls}">${esc(r.w)}</b></div>${body}</div>${go}`);
  };
  // ---- El dinero: de dónde entra, por dónde se va y cómo acabarás la temporada
  const sgn = v => `${v >= 0 ? '+' : '−'}${U.money(Math.abs(v))}`;
  /** La última jornada, partida a partida (la hoja del dinero y la del resultado). */
  function weekMoney(S, w, short) {
    const F = S.finWeek;
    if (!F || F.s !== S.season || (w != null && F.w !== w)) return '';
    const L = short && F.lines.length > 4 ? F.lines.slice(0, 3) : F.lines;
    const rest = F.lines.slice(L.length).reduce((t, x) => t + x.v, 0);
    let chips = L.map(x => `<span class="ev-chip ${x.v >= 0 ? 'up' : 'down'}">${esc(x.t)} ${sgn(x.v)}</span>`).join('');
    if (L.length < F.lines.length) chips += `<span class="ev-chip ${rest >= 0 ? 'up' : 'down'}">Lo demás ${sgn(rest)}</span>`;
    return `<div class="mn-week"><div class="mn-wt">${TL.ic('coins')}<span>${F.summer ? 'Dinero desde la última jornada (con el verano)' : 'Dinero de la jornada'}</span><b class="${F.total >= 0 ? 'up' : 'dn'}">${sgn(F.total)}</b></div>${chips ? `<div class="ev-chips">${chips}</div>` : ''}</div>`;
  }
  UI.weekMoney = weekMoney;
  A.money = () => {
    const S = G.S, CM = TL.Commerce, c = S.clubs[S.user];
    if (!S || S.mode === 'tour' || !S.com) return;
    const e = CM.estimate(S), wf = CM.weeklyFlow(S), mw = CM.moneyWord(S), prize = S.over ? 0 : CM.prizeNow(S), wl = S.over ? 0 : Math.max(0, S.fixtures.length - S.week);
    const row = (a, b, cls) => `<div class="why-row"><span>${a}</span><b class="${cls || ''}">${b}</b></div>`;
    const ins = [['Tele', e.tv], ['Patrocinios', e.spons], ['Camisetas y tienda', e.merch], ['Taquilla, palcos y bar', e.tickets + e.vip + e.bar], ['Tour y museo', e.museo], ['Tiendas por el mundo', e.shops]].filter(x => Math.abs(x[1]) >= 500);
    const outs = [['Sueldos de la plantilla', e.wages], ['Cuerpo técnico', e.staff], ['Préstamos', e.loans], ['Mantener la ciudad deportiva', e.obras]].filter(x => x[1] >= 500);
    const missed = CM.missedSponsors(S), miss = missed.reduce((t, x) => t + x.weekly, 0);
    const tips = [];
    if (missed.length) tips.push(`<button class="nmb" data-act="res-go" data-tab="club" data-sub="commercial"><span class="nmb-ic">${TL.ic('coins')}</span><span class="grow"><b>${missed.length === 1 ? 'Un patrocinio sin firmar' : `${missed.length} patrocinios sin firmar`}</b><small>${esc(missed.map(x => x.name).join(', '))}: dejas de ingresar unos ${U.money(miss)} cada semana.</small></span><span class="go" aria-hidden="true">›</span></button>`);
    const TS = TL.Sponsors && TL.Sponsors.tironOf ? TL.Sponsors.tironOf(TL.Sponsors.tironV(S)) : null;
    if (TS && TS[2] !== 'mid' && S.week) tips.push(`<button class="nmb" data-act="res-go" data-tab="club" data-sub="commercial"><span class="nmb-ic">${TL.ic(TS[2] === 'top' || TS[2] === 'up' ? 'fire' : 'chart')}</span><span class="grow"><b>Tirón comercial: ${TS[1].toLowerCase()}</b><small>${TS[2] === 'top' || TS[2] === 'up' ? 'Vais mejor de lo esperado: las marcas pagan más y se venden más camisetas.' : 'Vais peor de lo esperado: las marcas ofrecen menos y se vende menos.'}</small></span><span class="go" aria-hidden="true">›</span></button>`);
    if (W.wageBill(S, S.user) > c.wageBudget) tips.push(`<button class="nmb" data-act="res-go" data-tab="squad"><span class="nmb-ic">${TL.ic('warn')}</span><span class="grow"><b>Pagas más sueldos de lo que permite la directiva</b><small>Vende o deja salir a alguien que no juegue.</small></span><span class="go" aria-hidden="true">›</span></button>`);
    const body = `<div class="why"><div class="why-head">${TL.ic('coins')}<b class="feel ${mw.cls}">${esc(mw.w)}</b></div>
      ${row('Saldo ahora', U.money(c.cash), c.cash < 0 ? 'dn' : '')}
      ${row('Al acabar la temporada', `unos ${U.money(mw.end)}`, mw.end < 0 ? 'dn' : '')}
      ${TL.Eco ? TL.Eco.actsHtml(S) : ''}
      ${weekMoney(S, null)}
      <h3 class="why-h">Cada semana, de media</h3>
      ${ins.map(x => row(x[0], sgn(x[1]), 'up')).join('')}${outs.map(x => row(x[0], sgn(-x[1]), 'dn')).join('')}
      ${row('<b>Lo que queda cada semana</b>', sgn(wf), wf < 0 ? 'dn' : 'up')}
      ${TL.Eco ? TL.Eco.vieneHtml(S) : `<h3 class="why-h">De golpe</h3>${row('Carnés de socio', S.fin.socios ? `Cobrados: ${U.money(S.fin.socios)}` : 'En verano')}${S.over ? '' : row('Premio de liga, al acabar', `Unos ${U.money(prize)}`, 'up')}`}
      <p class="why-p">${wf < 0 && mw.end >= 0 ? `Cada semana gastas más de lo que entra, pero los carnés del verano y el premio del final lo cubren: la caja baja durante la liga y la temporada cuadra.` : wf < 0 ? `Cada semana gastas más de lo que entra y ni los carnés ni el premio lo cubren: al ritmo de ahora, acabas en números rojos. Firma patrocinios, vende a alguien o recorta sueldos.` : 'Lo que entra cada semana paga los sueldos: lo de los carnés y el premio es dinero que se queda.'}${wl ? ` Quedan ${wl} ${wl === 1 ? 'semana' : 'semanas'} de liga.` : ''}</p>
      ${tips.join('')}</div>`;
    sheet(sheetHead('Dinero') + body + `<button class="btn block mt" data-act="res-go" data-tab="club" data-sub="summary">Ver las cuentas enteras</button>`);
  };
  A['res-go'] = el => { closeSheet(); UI.tab = el.dataset.tab; if (el.dataset.sub) UI.clubTab = el.dataset.sub; TL.SFX && TL.SFX.tab && TL.SFX.tab(); render(false); };
  /** Un mensaje solo (una decisión o una oferta), sin abrir el buzón entero. */
  A['msg-open'] = el => {
    const S = G.S, m = S.inbox.find(x => x.id === +el.dataset.id);
    if (!m) return;
    const inbox = el.hasAttribute('data-inbox'), scouting = isScoutingMessage(m);
    m.read = true; UI.msgOpen = inbox ? null : m.id;
    const title = scouting ? 'Cantera' : m.kind === 'offer' ? 'Oferta' : m.kind === 'decision' ? 'Decisión' : 'Mensaje';
    const back = inbox ? '<button class="btn sm ghost" data-act="inbox">Buzón</button>' : '';
    const sh = sheet(sheetHead(title, back) + (scouting ? TL.Cine.scene('cantera') : '') + msgHtml(S, m, true));
    if (scouting) TL.Cine.mountScene(sh);
    renderTop(S);
  };
  /** Tras decidir: si estabas en un mensaje suelto, se cierra; si estabas en el buzón, se repinta. */
  function afterMsg() { if (UI.msgOpen != null) { UI.msgOpen = null; closeSheet(); } else if (document.querySelector('.sheet')) A.inbox(); }

  VIEWS.home = S => {
    if (S.mode === 'tour') return tourHome(S);
    const c = S.clubs[S.user];
    const L = W.userLeague(S);
    const tab = SE.table(S);
    const posOf = id => tab.findIndex(r => r.id === id) + 1;
    const rowOf = id => tab.find(r => r.id === id);
    const fx = SE.nextFixture(S);
    const promoCp = S.over ? TL.Cups.pendingUser(S) : null;   // con la liga acabada, solo queda la promoción
    let next;
    if (S.over && !promoCp) {
      next = `<section class="card next-match span2"><div class="nm-meta"><span>${esc(L.name)}</span><span>${U.seasonLabel(S.season)}</span></div>
        <div class="center" style="margin:22px 0 18px"><h2 style="font-size:28px">Temporada terminada</h2>
        <p class="muted">Has acabado ${posOf(S.user)}º de ${tab.length}.</p></div>
        <div class="nm-actions" style="grid-template-columns:1fr"><button class="btn primary" data-act="season-end">Ver resumen de temporada</button></div></section>`;
    } else if (!fx && !promoCp) {
      next = `<section class="card next-match span2"><div class="nm-meta"><span>${esc(L.name)} · Jornada ${S.week + 1}</span><span>${U.fmtDate(U.dateOf(S.season, S.week))}</span></div>
        ${calHtml(S)}<div class="center" style="margin:22px 0 18px"><h2 style="font-size:26px">Jornada de descanso</h2><p class="muted">Tu equipo no juega esta semana.</p></div>
        <div class="nm-actions" style="grid-template-columns:1fr"><button class="btn primary" data-act="play-quick">Avanzar jornada</button></div></section>`;
    } else if (TL.Cups.pendingUser(S)) {
      const cp = TL.Cups.pendingUser(S), po = !!cp.cup.promo;
      const h = S.clubs[cp.home], a = S.clubs[cp.away];
      const agg = cp.leg === 1 && cp.tie.s[0] ? (() => { const [x, y] = cp.tie.s[0]; return cp.tie.h === S.user ? `${x}-${y}` : `${y}-${x}`; })() : null;
      const need = TL.Cups.tieNeed ? TL.Cups.tieNeed(S, cp) : '';
      // En la promoción, cada uno con su puesto en la liga; en las copas, su país
      const info = cl => (po ? `${cp.cup.rank[cl.id]}º de la ${esc(S.leagues[cl.league].name)}` : esc(S.leagues[cl.league].country));
      next = `<section class="card next-match cup span2" style="--cup:${cp.cup.color};${duelVars(h, a)}">
        <div class="nm-meta"><span class="cup-badge">${cp.cup.icon} ${esc(cp.cup.name)}</span><span>${po ? 'Final de temporada' : `Entre semana · J${S.week + 1}`}</span></div>
        <div class="cup-round">${esc(cp.round)}${cp.group ? '' : cp.legs > 1 ? (cp.leg ? ' · vuelta' : ' · ida') : ' · partido único'}${agg ? ` · ida ${agg}` : ''}</div>
        ${need ? `<p class="cmp-need">${esc(need)}</p>` : ''}
        <div class="nm-teams">${[h, a].map(cl => `<div class="nm-team">${crest(cl, 'lg')}<span class="nm-name">${esc(cl.name)}</span><span class="nm-info">${info(cl)}</span></div>`).join('<div class="nm-vs">VS</div>')}</div>
        ${calHtml(S)}
        ${TL.Rivales.line(S, cp.home === S.user ? cp.away : cp.home)}
        ${beforeMatch(S)}
        ${TL.Setup && TL.Setup.blocking(S) ? TL.Setup.gateHtml(S) : `<div class="nm-actions"><button class="btn primary" data-act="play-live">▶ Jugar partido</button>
        <button class="btn" data-act="play-quick">Resultado rápido</button></div>`}</section>`;
    } else {
      const h = S.clubs[fx[0]], a = S.clubs[fx[1]];
      const team = (cl) => {
        const r = rowOf(cl.id);
        return `<div class="nm-team">${crest(cl, 'lg')}<span class="nm-name">${esc(cl.name)}</span>
          <span class="nm-info">${r && r.pj ? posOf(cl.id) + 'º · ' + r.pts + ' pts' : stars(cl.rep)}</span>
          ${r && r.form.length ? formHtml(r.form) : ''}</div>`;
      };
      next = `<section class="card next-match span2" style="${duelVars(h, a)}">
        <div class="nm-meta"><span>${esc(L.name)} · J${S.week + 1}/${S.fixtures.length}</span><span>${U.fmtDate(U.dateOf(S.season, S.week))}</span></div>
        <div class="nm-teams">${team(h)}<div class="nm-vs">VS</div>${team(a)}</div>
        ${calHtml(S)}
        ${(() => {
          const oid = fx[0] === S.user ? fx[1] : fx[0], co = TL.Coach.of(S, oid);
          const pan = has(S, 'panel') ? `<button class="nm-panel" data-act="hud-rival">${TL.ic('chart')}Estudiar al rival en el Panel<span aria-hidden="true">›</span></button>` : '';
          return co ? `${TL.Rivales.line(S, oid)}${pan}` : pan;
        })()}
        ${beforeMatch(S)}
        ${TL.Setup && TL.Setup.blocking(S) ? TL.Setup.gateHtml(S) : `<div class="nm-actions"><button class="btn primary" data-act="play-live">▶ Jugar partido</button>
        <button class="btn" data-act="play-quick">Resultado rápido</button></div>`}</section>`;
    }

    const i = tab.findIndex(r => r.id === S.user);
    const from = U.clamp(i - 2, 0, Math.max(0, tab.length - 5));
    const mini = `<section class="card home-table span2"><div class="card-head"><h2>Clasificación</h2><button class="link" data-act="tab" data-tab="league">Completa</button></div>
      ${tableHtml(S, tab.slice(from, from + 5), from, true)}</section>`;
    return `<div class="grid two three home-grid">${resBar(S)}${next}<div class="span2 home-stack">${noticeRow(S)}${TL.Gente ? TL.Gente.card(S) : ''}${pathCard(S)}${headline(S)}</div>${mini}</div>`;
  };
  /** Tu camino: lo próximo que te enseñará el Profe y cuánto falta. */
  function pathCard(S) {
    const n = TL.Unlock && TL.Unlock.next(S);
    if (!n) return '';
    return `<div class="lk-office span2 path-card" role="status"><span>🧭</span><span class="grow"><b>Tu camino · ${n.got} de ${n.total}</b>
      <small>Lo próximo: ${esc(n.names.join(' y '))}, ${esc(n.when)}.</small><span class="bar path-bar"><i style="width:${Math.round(n.pct * 100)}%"></i></span></span></div>`;
  }
  VIEWS.homeAfter = () => {};   // Inicio ya no enseña mensajes: se leen al abrirlos

  const NEWS_IC = {
    liga: '⚽', fichajes: '🔁', polemica: '🔥', arbitraje: '⚖️', aficion: '📢', vestuario: '🚪', sucesos: '🚨',
    opinion: '🖋️', tribunales: '🏛️', dopaje: '💉', redes: '📱', ocio: '🍸', mercado: '💼', club: '🏟️', positivo: '⭐', rumor: '👀'
  };
  function newsHtml(S, n) {
    const club = n.club >= 0 ? S.clubs[n.club] : null;
    return `<div class="news tone-${n.tone}" ${n.pid >= 0 ? `data-act="player" data-id="${n.pid}" role="button" tabindex="0"` : ''}>
      <div class="ic">${NEWS_IC[n.cat] || '📰'}</div><div class="grow">
      <div class="nt"><span class="ncat">${esc(TL.News.CAT[n.cat] || n.cat)}</span>${club && n.club === S.user ? '<span class="tag new">Tu club</span>' : ''}</div>
      <div class="t">${esc(n.title)}</div><div class="b">${esc(n.body)}</div>
      <div class="d">${U.seasonLabel(n.s)} · Semana ${n.w}</div></div></div>`;
  }
  const NEWS_FILTERS = [['all', 'Todas'], ['mine', 'Tu club'], ['hot', 'Polémicas'], ['liga', 'Liga'], ['fichajes', 'Fichajes'], ['aficion', 'Afición'], ['arbitraje', 'Arbitraje']];
  A.news = el => {
    const S = G.S;
    const f = (el && el.dataset.f) || UI.newsFilter || 'all';
    UI.newsFilter = f;
    if (TL.SFX && TL.SFX.paper) TL.SFX.paper();   // abres el periódico (o pasas de sección)
    const hot = ['polemica', 'vestuario', 'sucesos', 'tribunales', 'dopaje', 'redes', 'ocio'];
    const list = S.news.filter(n => f === 'all' || (f === 'mine' ? n.club === S.user : f === 'hot' ? hot.includes(n.cat) : n.cat === f));
    sheet(sheetHead('Noticias') + `<div class="chips" style="margin-bottom:8px">${NEWS_FILTERS.map(([k, l]) =>
      `<button class="chip ${f === k ? 'on' : ''}" data-act="news" data-f="${k}">${l}</button>`).join('')}</div>
      ${list.length ? list.slice(0, 80).map(n => newsHtml(S, n)).join('') : '<div class="empty">No hay noticias en esta categoría.</div>'}`, { keepScroll: false });
  };
  A['go-manager'] = () => { UI.tab = 'club'; UI.clubTab = 'manager'; render(false); };
  A.decide = el => {
    const S = G.S;
    const m = S.inbox.find(x => x.id === +el.dataset.id);
    const r = TL.News.decide(S, m, el.dataset.k);
    toast(r.msg || 'Decisión tomada', !r.ok);
    G.save();
    afterMsg();
    UI.refresh();
  };

  function fixtureHtml(S, m) {
    const h = S.clubs[m[0]], a = S.clubs[m[1]];
    const me = m[0] === S.user || m[1] === S.user;
    return `<div class="fixture ${me ? 'me' : ''}">
      <div class="h"><span class="nm">${esc(h.name)}</span>${crest(h, 'sm')}</div>
      <div class="sc num">${m[2] >= 0 ? m[2] + ' - ' + m[3] : '–'}</div>
      <div class="a">${crest(a, 'sm')}<span class="nm">${esc(a.name)}</span></div></div>`;
  }

  A.inbox = () => {
    const S = G.S;
    UI.msgOpen = null;
    sheet(sheetHead('Buzón') + (S.inbox.length ? S.inbox.map(m => msgHtml(S, m)).join('') : '<div class="empty">Sin mensajes.</div>'));
    S.inbox.forEach(m => { m.read = true; });
    renderTop(S);
    G.save();   // leído y visto: que no vuelva el número al recargar
  };

  A['offer-accept'] = el => {
    const S = G.S;
    const m = S.inbox.find(x => x.id === +el.dataset.id);
    if (!m) return;
    const r = M.acceptOffer(S, m);
    toast(r.msg, !r.ok);
    if (!r.ok) { m.done = true; m.res = 'No disponible'; }
    G.save();
    afterMsg();
    UI.refresh();
  };
  A['offer-reject'] = el => {
    const S = G.S;
    const m = S.inbox.find(x => x.id === +el.dataset.id);
    if (!m) return;
    m.done = true; m.res = 'Rechazada';
    G.save();
    toast('Oferta rechazada');
    afterMsg();
    UI.refresh();
  };

  // ------------------------------------------------------------ Plantilla
  const SQ_SORTS = [['pos', 'Posición'], ['ovr', 'Media'], ['age', 'Edad'], ['value', 'Valor'], ['fit', 'Forma'], ['contract', 'Contrato']];

  // ------------------------------------------------------------ Vestuario
  const face = cls => `<div class="vn-portrait ${cls || 'sm'}"><div class="vn-face" data-face="1"></div></div>`;
  UI.face = face;
  function mountFaces(root) { if (TL.Mentor && root) root.querySelectorAll('[data-face]').forEach(el => {
    if (el.firstChild) return;
    const who = el.dataset.who, sheet = who && TL.Gente && G.S ? TL.Gente.sheetFor(G.S, who) : null;
    if (who && !sheet) { el.remove(); return; }
    el._face = new TL.Mentor.Face(el, { head: el.dataset.face === 'head', fit: !!el.dataset.fit, sheet });
  }); }
  /** La cabeza del Profe (a 1:1) para usarla como icono en lugar de un emoji. */
  const profeIc = () => '<span class="vn-face head" data-face="head" aria-hidden="true"></span>';
  UI.profeIc = profeIc;
  UI.mountFaces = mountFaces;

  function lockerCard(S) {
    const LK = TL.Locker;
    if (!LK || !S.lk) return '';
    const sq = W.squad(S, S.user);
    const avgMor = sq.length ? U.sum(sq, p => (p.mor == null ? 70 : p.mor)) / sq.length : 70;
    const [ml, me] = TL.Feel.morale(null, avgMor);
    const acts = Object.entries(LK.ACT).map(([k, a]) => {
      const ready = LK.actReady(S, k), cost = LK.actCost(S, k);
      return `<button class="act-btn" data-act="lk-act" data-k="${k}" ${ready ? '' : 'disabled'} title="${esc(a.desc)}">
        <span class="ai">${a.icon}</span><span class="at">${a.name}<small>${ready ? (cost ? U.money(cost) : 'Gratis') : 'Desde J' + (S.lk.cool[k] + 1)}</small></span></button>`;
    }).join('');
    const li = (ic, html, cls) => `<li class="${cls || ''}"><span class="li-ic">${ic}</span><span>${html}</span></li>`;
    const pl = p => `<button class="link" data-act="player" data-id="${p.id}">${esc(p.short)}</button>`;
    const prs = LK.pairs(S).slice(0, 4).map(([a, b, r]) => li(r > 0 ? '🤝' : '⚡', `${pl(a)} y ${pl(b)} · <em>${LK.relLabel(r)}</em>`, r > 0 ? 'good' : 'bad')).join('');
    const men = Object.entries(S.lk.mentor).map(([k, m]) => [S.players[k], S.players[m]]).filter(([a, b]) => a && b && a.club === S.user && b.club === S.user)
      .map(([a, b]) => li('🎓', `${pl(b)} apadrina a ${pl(a)}`)).join('');
    const gems = Object.keys(S.lk.gems).map(id => S.players[id]).filter(p => p && p.club === S.user)
      .map(p => { const g = S.lk.gems[p.id]; return li(g.stage >= 2 ? '🌟' : '✨', `${pl(p)} · ${g.stage === 0 ? 'talento oculto' : g.stage === 1 ? 'ADN: ' + LK.DNA[g.dna].name : g.stage === 2 ? 'ADN desbloqueado' : 'superestrella'}`); }).join('');
    const loans = S.lk.loans.map(l => { const p = S.players[l.pid]; if (!p) return ''; return li('🔁', `${pl(p)} · ${l.from === S.user ? (S.gender === 'F' ? 'cedida al ' : 'cedido al ') + esc(S.clubs[l.to].name) : (S.gender === 'F' ? 'llega cedida del ' : 'llega cedido del ') + esc(S.clubs[l.from].name)}`); }).join('');
    const loansAll = loans ? loans + li('📊', `<button class="link" data-act="go-loans">Seguimiento de cesiones →</button>`) : '';
    const staff = (S.staff || []).map(s => li(TL.Staff.ROLES[s.role].icon, `<b>${esc(s.name)}</b> · ${TL.Staff.ROLES[s.role].name} ${'★'.repeat(s.q)}`)).join('');
    const pending = S.inbox.filter(m => m.kind === 'decision' && !m.done && m.data && /^lk_/.test(m.data.ev || '')).length;
    const block = (t, body) => (body ? `<div class="lk-block"><div class="group-title">${t}</div><ul class="lk-list">${body}</ul></div>` : '');
    // Vestuario vivo: momentos que piden una charla, agenda de la semana y quién manda en el vestuario
    const SO = TL.Social;
    let alive = '';
    if (SO) {
      const used = SO.agendaUsed(S), left = SO.agendaLeft(S);
      const moms = SO.active(S).sort((a, b) => a.exp - b.exp);
      const agenda = `<span class="agenda" title="Charlas que te quedan esta semana">${'<i class="on"></i>'.repeat(used)}${'<i></i>'.repeat(left)}<small>${left === 1 ? '1 charla libre' : left + ' charlas libres'} esta semana</small></span>`;
      const momHtml = moms.length ? `<div class="mo-list">${moms.map(m => {
        const K = SO.KINDS[m.k], p = S.players[m.pid], left2 = m.exp - S.week;
        return `<button class="mo mo-${m.k}" data-act="mo-open" data-id="${m.id}"><span class="mo-ic">${K.icon}</span><span class="grow"><b>${esc(K.title(S, p, m.d))}</b><small>${left2 <= 0 ? 'Última semana para hablarlo' : 'Quedan ' + (left2 + 1) + ' semanas'}</small></span><span class="go">›</span></button>`;
      }).join('')}</div>` : `<p class="note mo-empty">Sin momentos ahora. Surgen de lo que pasa en el campo: un partidazo, un error, el banquillo, un pique…</p>`;
      const heavy = SO.heavyweights(S).map(([p, inf]) => { const [ml2, me2] = TL.Feel.morale(S, p.mor == null ? 70 : p.mor); return li(me2, `${pl(p)} · <em><span>${TL.Feel.weight(inf)}</span> · <span>${ml2}</span></em>`); }).join('');
      alive = `<div class="mo-head"><div class="group-title">Momentos</div>${agenda}</div>${momHtml}`;
      alive += `<div class="lk-heavy">${block('Pesos pesados', heavy)}</div>`;
    }
    return `<section class="card locker" style="margin-bottom:12px">
      <div class="card-head"><h2>Vestuario</h2><span class="muted">${me} Ambiente ${ml.toLowerCase()}</span></div>
      ${pending ? `<button class="lk-office" data-act="inbox"><span>🚪</span><span><b>${pending > 1 ? pending + ' reuniones pendientes' : '1 reunión pendiente'}</b><small>Te esperan en el despacho</small></span><span class="go">›</span></button>` : ''}
      ${alive}
      <div class="act-row">${acts}</div>
      <div class="lk-grid">${block('Relaciones', prs)}${block(S.gender === 'F' ? 'Madrinas' : 'Padrinos', men)}${block('Joyas de la cantera', gems)}${block('Cesiones', loansAll)}${block('Cuerpo técnico', staff)}</div>
      <p class="note" style="margin:8px 0 0">${S.gender === 'F' ? 'Toca a una jugadora para hablar con ella en el despacho, ponerle madrina o un plan de entrenamiento.' : 'Toca a un jugador para hablar con él en el despacho, ponerle padrino o un plan de entrenamiento.'}</p></section>`;
  }

  /** Progresión de la temporada: quién está creciendo y quién se estanca. */
  function devCard(S) {
    const ph = (S.lk && S.lk.ph) || {};
    const rows = [];
    for (const p of W.squad(S, S.user)) {
      const h = ph[p.id];
      if (!h || h.length < 2) continue;
      const first = h.find(x => x[0] === S.season) || h[0];
      const d = p.ovr - first[2];
      if (d) rows.push([p, d, h.filter(x => x[0] === S.season).map(x => x[2])]);
    }
    const last = S.lk && S.lk.lastWed && S.lk.lastWed.s === S.season && S.lk.lastWed.ups.length ? S.lk.lastWed : null;
    if (!rows.length && !last) return '';
    const lastBtn = last ? `<button class="dev-wed" data-act="wed-open">${TL.ic('dumbbell')}<span class="grow"><b>Último entrenamiento</b><small>Mejoran: ${last.ups.slice(0, 3).map(u => S.players[u.pid] ? esc(S.players[u.pid].short) : '').filter(Boolean).join(', ')}${last.ups.length > 3 ? '…' : ''}</small></span><span class="go" aria-hidden="true">›</span></button>` : '';
    rows.sort((a, b) => b[1] - a[1]);
    const spark = vals => { if (vals.length < 2) return ''; const mn = Math.min(...vals), mx = Math.max(...vals) || 1, w = 60, h = 18; const pts = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - (v - mn) / Math.max(1, mx - mn) * (h - 2) - 1).toFixed(1)}`).join(' '); return `<svg class="spark" viewBox="0 0 ${w} ${h}"><polyline points="${pts}"/></svg>`; };
    return `<section class="card" style="margin-bottom:12px"><div class="card-head"><h2>📈 Progresión de la temporada</h2><span class="muted">Crecen jugando, con buenas notas, moral y entrenamiento</span></div>
      ${lastBtn}<div class="dev-list">${rows.slice(0, 6).map(([p, d, vals]) => `<button class="dev-row" data-act="player" data-id="${p.id}">${posB(p.pos)}<span class="grow ellipsis"><b>${esc(p.short)}</b> <span class="note">${p.age} años</span></span>${spark(vals)}<span class="dev-d ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</span>${ovrB(p.ovr)}</button>`).join('')}</div></section>`;
  }

  function lockerSection(S, p) {
    const LK = TL.Locker;
    if (!LK || !S.lk) return '';
    const out = [];
    const tr = LK.traits(S, p.id);
    if (tr.length) out.push(`<div class="trait-list">${tr.map(k => LK.traitInfo(S, k)).map(T => `<div class="trait ${T.edge ? 'edge' : ''}"><span class="ti">${T.icon}</span><span><b>${T.name}${T.edge ? ' <em class="edge-tag">Doble filo</em>' : ''}</b><small>${esc(T.desc)}</small></span></div>`).join('')}</div>`);
    const g = S.lk.gems[p.id];
    if (g) {
      const d = LK.DNA[g.dna];
      const txt = g.stage === 0 ? `<b>✨ Talento oculto.</b> Los técnicos ven algo especial. Dale partidos (${g.apps}/8 en su sitio) para descubrir qué es.`
        : g.stage === 1 ? `<b>✨ ADN: ${d.name}.</b> ${LK.dnaHint(S, d)} Partidos esta temporada en su sitio: ${g.apps}/15 · entrenamiento: ${S.lk.focus[p.id] === d.focus ? '✅' : '❌ ' + LK.FOCUS[d.focus].name}.`
          : g.stage === 2 ? `<b>🌟 ADN desbloqueado: ${d.name}.</b> Si llega a 80 de media antes de los 23, será una superestrella.` : `<b>🌟 Superestrella.</b> El ${d.name.toLowerCase()} de una generación.`;
      out.push(`<div class="gem-box">${txt}</div>`);
    }
    if (TL.Social && p.club === S.user) {
      const pr = TL.Social.profile(S, p);
      const ch = pr.known >= 2 ? `<b>${pr.icon} ${esc(pr.name)}</b><small>${esc(pr.desc)}</small>`
        : pr.known === 1 ? `<b>❔ Por descubrir</b><small>Intuyes que ${esc(pr.hint)}. Una charla más y lo sabrás.</small>`
          : `<b>❔ Sin descubrir</b><small>Lo irás conociendo al hablar en el despacho.</small>`;
      const mems = pr.memories.slice(0, 6).map(m => { const f = TL.Feel.memory(m[1], m[2]); return `<li class="${m[1] >= 0 ? 'good' : 'bad'}"><span class="mem-v">${f.arrows}</span><span>${esc(m[3])}</span><em>${f.fade}</em></li>`; }).join('');
      out.push(`<div class="char-row"><div class="char">${ch}</div><div class="infl" title="Peso en el vestuario"><b>${TL.Feel.weight(pr.influence)}</b></div></div>`);
      if (pr.conf) out.push(`<p class="cf-line ${pr.conf.mult > 1 ? 'up' : 'down'}">${pr.conf.mult > 1 ? '🔥 <b>Subidón</b>' : '🌧️ <b>Bajón</b>'} <span>${TL.Feel.confLine(S, pr.conf)}</span> <span class="cf-for">Le dura ${TL.Feel.forWeeks(pr.conf.n)}.</span></p>`);
      out.push(`<div class="mem-box"><div class="group-title">Lo que lleva dentro</div>${mems ? `<ul class="mem-list">${mems}</ul>` : '<p class="note" style="margin:0">Nada especial: ni euforia ni rencores.</p>'}</div>`);
    }
    const b = LK.boss(S, p.id);
    const rels = W.squad(S, S.user).filter(q => q.id !== p.id).map(q => [q, LK.rel(S, p.id, q.id)]);
    const fr = rels.filter(r => r[1] >= 40).sort((a, c) => c[1] - a[1]).slice(0, 3);
    const en = rels.filter(r => r[1] <= -30).sort((a, c) => a[1] - c[1]).slice(0, 2);
    out.push(`<div class="info"><div><div class="k">Relación contigo</div><div class="v">${LK.bossLabel(b)}</div><div class="bar" style="margin-top:4px"><i style="width:${(b + 100) / 2}%;background:${b >= 20 ? 'var(--accent2)' : b <= -20 ? 'var(--danger)' : 'var(--warn)'}"></i></div></div>
      <div><div class="k">Se lleva bien con</div><div class="v small">${fr.length ? fr.map(r => esc(r[0].short)).join(', ') : '—'}</div></div>
      <div><div class="k">Choca con</div><div class="v small">${en.length ? en.map(r => esc(r[0].short)).join(', ') : 'Nadie'}</div></div></div>`);
    if (p.club === S.user) {
      const rows = [];
      if (p.age <= 23) {
        const cur = S.lk.focus[p.id] || '';
        rows.push(`<label class="lk-field"><span>Entrenamiento individual</span><select data-change="lk-focus" data-id="${p.id}"><option value="">Normal</option>${Object.entries(LK.FOCUS).filter(([k]) => (k === 'porteria') === (p.pos === 'GK')).map(([k, f]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${f.name}</option>`).join('')}</select></label>`);
      }
      if (LK.canBePupil(S, p)) {
        const vets = W.squad(S, S.user).filter(q => LK.canMentor(S, q)).sort((a, c) => (F.LINE[c.pos] === F.LINE[p.pos]) - (F.LINE[a.pos] === F.LINE[p.pos]) || c.ovr - a.ovr);
        const cur = S.lk.mentor[p.id], lock = LK.mentorLock ? LK.mentorLock(S, p.id) : 0;
        rows.push(`<label class="lk-field"><span>${S.gender === 'F' ? 'Madrina' : 'Padrino'}</span><select data-change="lk-mentor" data-id="${p.id}" ${lock ? 'disabled' : ''}><option value="">${S.gender === 'F' ? 'Sin madrina' : 'Sin padrino'}</option>${vets.map(q => `<option value="${q.id}" ${cur === q.id ? 'selected' : ''}>${esc(q.short)} (${q.age}, ${F.POS_ES[q.pos]}${LK.hasTrait(S, q.id, 'leader') ? ', líder' : ''})</option>`).join('')}</select></label>`);
        rows.push(`<p class="note lk-why">${S.gender === 'F' ? 'Una veterana que la guía: crece más deprisa (más si juegan en la misma línea), se llevan mejor y puede heredar su carácter.' : 'Un veterano que le guía: crece más deprisa (más si juegan en la misma línea), se llevan mejor y puede heredar su carácter.'} ${lock ? `<b>Lo decidiste hace poco: podrás cambiarlo dentro de ${lock === 1 ? 'una jornada' : lock + ' jornadas'}.</b>` : 'Es un compromiso: una vez elegido, unas jornadas sin cambiarlo.'}</p>`);
      }
      if (LK.planCheck) rows.push(planBox(S, p));
      const pupils = LK.pupilsOf(S, p.id).map(id => S.players[id]).filter(Boolean);
      if (pupils.length) rows.push(`<p class="note" style="margin:0">🎓 Apadrina a ${pupils.map(q => esc(q.short)).join(' y ')}.</p>`);
      if (rows.length) out.push(`<div class="lk-fields">${rows.join('')}</div>`);
      const met = S.lk.met && S.lk.met[p.id];
      const wait = met != null && S.week - met < 3 && S.week >= met;
      const full = TL.Social && TL.Social.agendaLeft(S) <= 0;
      out.push(`<button class="btn block mt office-btn" data-act="lk-meet" data-id="${p.id}" ${wait || full ? 'disabled' : ''}>🚪 ${wait ? 'Ya hablasteis hace poco' : full ? 'Agenda llena esta semana' : 'Reunión en el despacho'}</button>`);
    }
    return `<div class="group-title">Vestuario</div><div class="lk-section">${out.join('')}</div>`;
  }

  A['lk-act'] = el => {
    const S = G.S, k = el.dataset.k;
    if (!UI.canSpendDay(S)) { toast('Hoy hay partido: no te queda ningún día libre para eso.', true); return; }
    const r = TL.Locker.activity(S, k);
    toast(r.msg, !r.ok);
    if (r.ok && TL.Persona) TL.Persona.signal(S, 'act:' + k);
    if (r.ok) {
      TL.FX && TL.FX.sparkle(el); TL.SFX && TL.SFX.success();
      UI.spendDay(S, { bbq: ['🍖', 'Barbacoa con la plantilla'], dayoff: ['🏖️', 'Día libre para todos'], retreat: ['⛺', 'Concentración'] }[k] || ['📅', 'Actividad']);
    }
  };
  /** ¿Queda algún día antes del partido? (en el modo torneo o sin calendario, no se gastan días) */
  UI.canSpendDay = S => !TL.Events || S.mode === 'tour' || TL.Events.matchDay(S) == null || TL.Events.daysLeft(S) > 0;
  /** Gasta un día del calendario con una animación del puntito del entrenador; si ese día pasa algo, lo enseña. */
  UI.spendDay = async (S, anim, done) => {
    const EV = TL.Events;
    if (TL.Movil) await TL.Movil.dayAnim(S, anim);
    let ev = null;
    if (EV && S.mode !== 'tour' && EV.matchDay(S) != null && EV.daysLeft(S) > 0) {
      const r = EV.step(S);
      ev = r.pend || r.ev || null;
      if (r.wed) { G.save(); render(true); await trainSheet(S, r.wed); }
    }
    G.save();
    if (ev) { await showEvent(S, ev, null); }
    else render(true);
    if (done) done();
  };
  /** Invertir en un jugador: un preparador solo para él durante unas jornadas. */
  function planBox(S, p) {
    const LK = TL.Locker, left = LK.planLeft(S, p.id), c = LK.planCheck(S, p), room = TL.Feel.room(S, p), f = fem(S);
    const body = left ? `Tiene un preparador solo para ${f ? 'ella' : 'él'}: le ${left === 1 ? 'queda una jornada' : `quedan ${left} jornadas`}. Se nota cada miércoles, en el entrenamiento.`
      : `Un preparador solo para ${f ? 'ella' : 'él'} durante ${LK.PLAN.weeks} jornadas: crece bastante más deprisa hacia su techo. Donde más se nota es en quien aún está verde pero tiene recorrido.`;
    const btn = left ? '' : c.ok ? `<button class="btn sm primary" data-act="lk-plan" data-id="${p.id}">Pagar el plan · ${U.money(c.cost)}</button>`
      : `<button class="btn sm" disabled>Pagar el plan · ${U.money(c.cost)}</button><span class="note plan-no">${esc(c.why)}</span>`;
    return `<div class="plan-box${left ? ' on' : ''}"><div class="plan-top"><span class="plan-t">${TL.ic('dumbbell')}<b>Plan a medida</b></span><span class="plan-room ${room.cls}" title="Lo que calcula tu cuerpo técnico">${esc(room.word)}</span></div>
      <p class="note">${body}</p>${btn ? `<div class="plan-act">${btn}</div>` : ''}</div>`;
  }
  A['lk-plan'] = el => {
    const S = G.S, id = +el.dataset.id, p = S.players[id], c = TL.Locker.planCheck(S, p);
    if (!c.ok) { toast(c.why, true); return; }
    confirmBox('Plan a medida', `${esc(p.short)} tendrá un preparador solo para ${fem(S) ? 'ella' : 'él'} durante ${TL.Locker.PLAN.weeks} jornadas. Cuesta ${U.money(c.cost)}.`, 'Pagar', () => {
      const r = TL.Locker.buyPlan(S, id);
      toast(r.msg, !r.ok);
      if (r.ok) { TL.SFX && TL.SFX.success && TL.SFX.success(); G.save(); render(false); }
      openPlayer(id);
    });
  };
  C['lk-focus'] = el => { const S = G.S; if (el.value) TL.Locker.state(S).focus[+el.dataset.id] = el.value; else delete S.lk.focus[+el.dataset.id]; G.save(); toast('Plan de entrenamiento actualizado'); };
  C['lk-mentor'] = el => { const r = TL.Locker.setMentor(G.S, +el.dataset.id, el.value === '' ? null : +el.value); if (r.msg) toast(r.msg, !r.ok); G.save(); openPlayer(+el.dataset.id); };
  const mdb = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  A['mo-open'] = el => {
    const S = G.S, SO = TL.Social, m = SO.active(S).find(x => x.id === +el.dataset.id);
    if (!m) { toast('Ese momento ya pasó.'); render(false); return; }
    const K = SO.KINDS[m.k], p = S.players[m.pid], pr = SO.profile(S, p), left = SO.agendaLeft(S);
    const ch = m.k === 'crisis' || m.k === 'feud' ? '' : pr.known >= 2 ? `${pr.icon} <b>${esc(pr.name)}</b> · ${esc(pr.desc)}` : pr.known === 1 ? `❔ <span>Intuyes que ${esc(pr.hint)}.</span>` : '❔ <span>Aún no conoces su carácter: lo descubrirás al hablar.</span>';
    sheet(sheetHead(K.icon + ' ' + K.title(S, p, m.d)) + `<div class="office"><div class="office-head">${pgf(p, 'talk')}${posB(p.pos)}${ovrB(p.ovr)}<p style="margin:0;color:var(--text);line-height:1.45">${esc(K.text(S, p, m.d))}</p></div>
      ${ch ? `<p class="note mo-char">${ch}</p>` : ''}
      ${left ? '' : '<p class="note mo-full">Tu agenda de esta semana está llena. Si no caduca, podrás atenderlo la semana que viene.</p>'}
      <div class="col mt">${SO.options(S, m).map(o => `<button class="btn block office-opt mo-opt" data-act="mo-do" data-id="${m.id}" data-k="${o.key}" ${left ? '' : 'disabled'}><span class="mo-txt"><b>${esc(o.label)}</b>${o.desc ? `<small>${esc(o.desc)}</small>` : ''}</span>${o.mark ? `<span class="mo-mark ${o.mark === '✓' ? 'ok' : o.mark === '✗' ? 'ko' : ''}" title="${o.mark === '✓' ? 'Le va' : o.mark === '✗' ? 'No le va' : 'Ni fu ni fa'}">${o.mark}</span>` : ''}</button>`).join('')}</div>
      <p class="note mt">Agenda: ${left} de ${SO.agendaMax(S)} charlas libres esta semana.</p></div>`);
    speakEl(document.querySelector('.sheet .office-head p'), { pid: p.id, fem: S.gender === 'F' }, 350);
  };
  /**
   * Escribe un texto poco a poco, como si la persona lo dijera, con su voz de animalés sincronizada sílaba a sílaba.
   * Al terminar deja el formato original (negritas…). Tocar el texto lo completa de golpe. done(): cuando está entero.
   */
  function speakEl(el, who, delay, done) {
    if (!el) return;
    const html = el.innerHTML, text = el.textContent;
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !text) { if (done) done(); return; }
    el.textContent = ''; el.classList.add('saying');
    const voice = who && TL.SFX && TL.SFX.babble && TL.SFX.on && TL.SFX.on() ? TL.SFX.babble.typer(text, who) : null;
    let i = 0, stop = false;
    const box = who && el.closest('.sheet'), gf = box && box.querySelector('.gf.talk'), mouth = () => gf && gf._face;   // la boca va con la voz
    const end = () => { if (stop) return; stop = true; el.innerHTML = html; el.classList.remove('saying'); if (mouth()) mouth().stop(); if (done) done(); };
    el.addEventListener('click', end, { once: true });
    el.addEventListener('tl:fin', end, { once: true });   // el Profe lo señala: se completa de golpe
    const tick = () => {
      if (stop || !el.isConnected) return;
      if (TL.Mentor && TL.Mentor.hold(tick)) { if (mouth()) mouth().stop(); return; }   // mientras habla el Profe, el texto espera
      i++; el.textContent = text.slice(0, i);
      if (voice) voice(i - 1);
      const ch = text[i - 1];
      if (mouth()) mouth().say(ch);
      if (i < text.length) setTimeout(tick, /[.!?…]/.test(ch) ? 260 : /[,;:]/.test(ch) ? 150 : 34); else end();
    };
    setTimeout(tick, delay || 0);
  }
  UI.speakEl = speakEl;
  /** Lo que dice un jugador (lo que va entre «…» en el texto), con su voz de animalés, tras una pausa. */
  function playerSpeaks(S, pid, text, delay) {
    if (!TL.SFX || !TL.SFX.babble || !TL.SFX.on || !TL.SFX.on() || pid == null) return;
    const q = (String(text || '').match(/«([^»]+)»/g) || []).map(x => x.slice(1, -1)).join(' ');
    if (q) TL.SFX.babble.talk(q, { pid, fem: S.gender === 'F' }, delay || 0);
  }
  UI.playerSpeaks = playerSpeaks;
  /** Tu cara diciendo tu frase (si te has hecho la cara). */
  const meSay = (S, line) => (S.face ? `<div class="office-me">${TL.Face.html(S.face, 'talking')}<div class="say"><small>Tú</small><span data-say>${esc(line)}</span></div></div>` : '');
  A['mo-do'] = el => {
    const S0 = G.S, mo = TL.Social.active(S0).find(x => x.id === +el.dataset.id);
    const said = mo ? (TL.Social.options(S0, mo).find(o => o.key === el.dataset.k) || {}).label : '';
    const S = G.S, r = TL.Social.resolve(S, +el.dataset.id, el.dataset.k);
    G.save();
    if (!r.ok) { toast(r.msg, true); return; }
    const p = S.players[r.pid];
    sheet(sheetHead('Despacho') + `<div class="office">${said ? meSay(S, '«' + said + '»') : ''}<div class="office-head">${pgf(p, 'talk')}${posB(p.pos)}${ovrB(p.ovr)}<p style="margin:0;line-height:1.45">${mdb(r.msg)}</p></div>
      <div class="btn-row mt"><button class="btn" data-act="player" data-id="${p.id}">Ver su ficha</button><button class="btn primary" data-act="close-sheet">Cerrar</button></div></div>`);
    TL.Face.mount(document.querySelector('.sheet'), S.face);
    speakEl(document.querySelector('.sheet .office-head p'), { pid: p.id, fem: S.gender === 'F' }, said ? 300 + said.length * 40 : 200);
    if (r.good) TL.SFX && TL.SFX.success(); else if (r.bad) TL.SFX && TL.SFX.error();
    render(false);
  };
  A['lk-meet'] = el => {
    const S = G.S, p = S.players[+el.dataset.id];
    const opts = TL.Locker.meetOptions(S, p);
    sheet(sheetHead('Despacho') + `<div class="office">${meSay(S, 'Pasa, siéntate.')}<div class="office-head">${pgf(p, 'talk')}${posB(p.pos)}${ovrB(p.ovr)}<p class="note" style="margin:0;color:var(--text)">${esc(p.name)} entra en tu despacho y se sienta. ¿De qué quieres hablar?</p></div>
      <div class="col mt">${opts.map(([k, l, d]) => `<button class="btn block office-opt" data-act="lk-meet-do" data-id="${p.id}" data-k="${k}"><b>${esc(l)}</b><small>${esc(d)}</small></button>`).join('')}</div></div>`);
    mountFaces(document.querySelector('.sheet'));
    TL.Face.mount(document.querySelector('.sheet'), S.face);
  };
  A['lk-meet-do'] = el => {
    const S = G.S, p = S.players[+el.dataset.id];
    const said = (TL.Locker.meetOptions(S, p).find(o => o[0] === el.dataset.k) || [])[1] || ((el.querySelector('b') || {}).textContent || '').replace(/[«»]/g, '');
    const r = TL.Locker.meet(S, p, el.dataset.k);
    G.save();
    const fol = (r.follow || []).length ? `<div class="col mt office-follow"><div class="group-title">¿Qué le dices?</div>${r.follow.map(([k, l]) => `<button class="btn block office-opt" data-act="lk-meet-do" data-id="${p.id}" data-k="${k}"><b>«${esc(l)}»</b></button>`).join('')}</div>` : '';
    sheet(sheetHead('Despacho') + `<div class="office">${said ? meSay(S, '«' + said + '»') : ''}<div class="office-head">${pgf(p, 'talk')}${posB(p.pos)}${ovrB(p.ovr)}<p style="margin:0;line-height:1.45">${mdb(r.msg)}</p></div>${fol}
      <div class="btn-row mt"><button class="btn" data-act="player" data-id="${p.id}">Volver a su ficha</button><button class="btn primary" data-act="close-sheet">Cerrar</button></div></div>`);
    mountFaces(document.querySelector('.sheet'));
    TL.Face.mount(document.querySelector('.sheet'), S.face);
    speakEl(document.querySelector('.sheet .office-head p'), { pid: p.id, fem: S.gender === 'F' }, said ? 300 + said.length * 40 : 200);
    if (r.good) TL.SFX && TL.SFX.success(); else if (r.bad) TL.SFX && TL.SFX.error();
    UI.refresh();
  };
  A['loan-out'] = el => { const S = G.S, p = S.players[+el.dataset.id]; const r = TL.Locker.loanOut(S, p); toast(r.msg, !r.ok); if (r.ok) { G.save(); closeSheet(); UI.refresh(); } };
  A['loan-in'] = el => { const S = G.S, p = S.players[+el.dataset.id]; const r = TL.Locker.loanIn(S, p); toast(r.msg, !r.ok); if (r.ok) { TL.SFX && TL.SFX.coin(); G.save(); closeSheet(); UI.refresh(); setTimeout(() => presentSigning(S, p, true), 700); } };
  A['loan-recall'] = el => { const S = G.S, p = S.players[+el.dataset.id]; const r = TL.Locker.recall(S, p); toast(r.msg, !r.ok); if (r.ok) { G.save(); openPlayer(p.id); UI.refresh(); } };

  /** Cómo de buena es tu plantilla frente a las de tu liga (por la calidad del mejor once). En palabras. */
  let rankMemo = null;
  function squadRank(S) {
    const sq = W.squad(S, S.user), L = W.userLeague(S);
    if (!L || !L.clubs || L.clubs.length < 4) return null;
    const key = `${S.season}:${S.week}:${S.user}:${sq.length}:${sq.reduce((t, p) => t + p.id * 7 + p.ovr, 0)}`;
    if (rankMemo && rankMemo.key === key) return rankMemo.v;
    const str = id => E.bestFormation(W.squad(S, id).map(p => Object.assign({}, p, { fit: 100, inj: 0, sus: 0 }))).score;
    const mine = str(S.user), n = L.clubs.length;
    const r = 1 + L.clubs.filter(id => id !== S.user && str(id) > mine).length;
    const q = (r - 1) / (n - 1);
    const v = r === 1 ? 'La mejor' : r <= Math.max(2, Math.round(n * 0.15)) ? 'De las mejores' : q <= 0.35 ? 'Zona alta'
      : q <= 0.65 ? 'Del montón' : r === n ? 'La más floja' : 'De las flojas';
    rankMemo = { key, v };
    return v;
  }

  VIEWS.squad = S => {
    const AC = TL.Academy, hasRes = AC && AC.on(S);
    const fan = TL.Events?.fantasy(S);
    const hasGear = S.mode !== 'tour' && S.ev && (fan || S.ev.items.length);
    const tabs = [['first', 'Primer equipo']];
    if (hasRes) tabs.push(['res', '🌱 Filial', 'filial']);
    if (hasGear) tabs.push(['gear', fan ? '✨ Almas y objetos' : '🎒 Objetos']);
    const tab = okTab(S, tabs, UI.squadTab, 'first');
    if (TL.Unlock) TL.Unlock.seen(S, 'squad', tab);
    const seg = tabs.length > 1 ? `<div class="seg tabs sq-tabs" style="margin-bottom:12px">${segItems(S, tabs, tab, 'sq-tab', 'squad')}</div>` : '';
    if (tab === 'gear') return pageTitle('Plantilla', '') + seg + gearCard(S);
    const resTab = hasRes && tab === 'res';
    const sq = resTab ? AC.reserve(S) : W.squad(S, S.user);
    const bill = W.wageBill(S, S.user);
    const total = U.sum(sq, p => W.value(S, p));
    const avg = sq.length ? U.sum(sq, p => p.ovr) / sq.length : 0;
    const key = UI.squadSort;
    const order = F.POSITIONS;
    const sorted = sq.slice().sort((a, b) => {
      switch (key) {
        case 'ovr': return b.ovr - a.ovr;
        case 'age': return a.age - b.age;
        case 'value': return W.value(S, b) - W.value(S, a);
        case 'fit': return a.fit - b.fit;
        case 'contract': return a.contract - b.contract || b.ovr - a.ovr;
        default: return order.indexOf(a.pos) - order.indexOf(b.pos) || b.ovr - a.ovr;
      }
    });
    const nw = S.mode !== 'tour' && TL.Locker && TL.Locker.newOnes ? TL.Locker.newOnes(S) : new Set();
    const isNew = p => (nw.has(p.id) ? { cls: 'is-new', nameTag: `<span class="tag new">${fem(S) ? 'NUEVA' : 'NUEVO'}</span>` } : {});
    const row = p => {
      const st = S.stats[p.id];
      const [ml, me] = TL.Feel.morale(S, p.mor);
      if (resTab) {
        const room = TL.Feel.reserveRoom(S, p);
        const cols = `<span class="w-s">${p.age}</span><span class="w-pot">${potTxt(S, p)}</span><span>${U.money(p.wage)}</span><span class="w-s">${p.contract}</span>`;
        const sub = `${flag(S, p)} <span class="res-cap ${room.cls}">${room.word}</span> · <span title="Moral: ${ml}">${me}</span>`;
        return playerRow(S, p, { cols, sub, ...isNew(p) });
      }
      const cols = `<span class="w-s">${p.age}</span><span class="w-s">${fitN(p.fit)}</span><span>${U.money(W.value(S, p))}</span>
        <span>${U.money(p.wage)}</span><span class="w-s">${p.contract}</span><span class="w-s">${st ? st[0] + 'pj ' + st[1] + 'g' : '—'}</span>`;
      const yel = st && st[4] ? ` · 🟨${st[4]}` : '';
      const sub = `${flag(S, p)} ${p.age} años · ${U.money(W.value(S, p))} · <span title="Moral: ${ml}">${me}</span> · ${fitN(p.fit)}${yel}`;
      return playerRow(S, p, { cols, sub, ...isNew(p) });
    };
    let list = '';
    if (key === 'pos') {
      const names = fem(S) ? ['Porteras', 'Defensas', 'Centrocampistas', 'Delanteras'] : ['Porteros', 'Defensas', 'Centrocampistas', 'Delanteros'];
      for (let l = 0; l < 4; l++) {
        const g = sorted.filter(p => F.LINE[p.pos] === l);
        if (g.length) list += `<div class="group-title">${names[l]} · ${g.length}</div>` + g.map(row).join('');
      }
    } else list = sorted.map(row).join('');
    if (resTab) {
      const bill = U.sum(sq, p => p.wage), cap = sq.filter(p => AC.atCap(p)).length;
      return pageTitle('Plantilla', `Filial · ${sq.length}/${AC.MAX_RES} ${fem(S) ? 'jugadoras' : 'jugadores'}`) + seg + (TL.Deleg ? TL.Deleg.one(S, 'can') : '') +
        `<section class="card res-intro"><p>${S.gender === 'F' ? 'Las canteranas nuevas llegan aquí cada verano.' : 'Los canteranos nuevos llegan aquí cada verano.'} El filial juega su propia liga cada semana: crece quien juega (y más si juega bien y en una categoría exigente); quien no juega, se estanca. Aun así, en el filial solo llegan al ${Math.round((TL.Eco ? TL.Eco.resCap(S, AC.CAP) : AC.CAP) * 100)} % de su techo. ${S.gender === 'F' ? 'Para que lleguen a su techo, súbelas al primer equipo o cédelas.' : 'Para que lleguen a su techo, súbelos al primer equipo o cédelos.'} A los ${AC.PROMOTE_AGE} años suben obligatoriamente.</p>
          <p class="note">Cobran ${U.money(AC.RES_WAGE)}/sem hasta que les renuevas. ${S.gender === 'F' ? `Desde la ficha de cada jugadora puedes subirla o, si tiene ${AC.DEMOTE_MAX_AGE} años o menos, bajarla.` : `Desde la ficha de cada jugador puedes subirle o, si tiene ${AC.DEMOTE_MAX_AGE} años o menos, bajarle.`}</p></section>
        ${lineaCard(S)}
        ${filialLeague(S)}
        <div class="kpis" style="margin:12px 0">
          <div class="kpi"><div class="k">Media</div><div class="v">${d1(avg)}</div></div>
          <div class="kpi"><div class="k">Ya no crecen aquí</div><div class="v">${cap}</div></div>
          <div class="kpi"><div class="k">Salarios/sem</div><div class="v">${U.money(bill)}</div></div></div>
        <div class="chips" role="tablist">${SQ_SORTS.filter(([k]) => k !== 'fit' && k !== 'value').map(([k, l]) => `<button class="chip ${key === k ? 'on' : ''}" data-act="sq-sort" data-k="${k}">${l}</button>`).join('')}</div>
        <div class="card" style="margin-top:12px;padding:6px 8px">
          <div class="pcols" style="justify-content:flex-end;padding:6px 60px 6px 0;font-size:11px;text-transform:uppercase;letter-spacing:.05em">
            <span class="w-s">Edad</span><span class="w-pot">Potencial</span><span>Salario</span><span class="w-s">Fin</span></div>
          <div class="plist">${list || `<div class="empty">El filial está vacío. Llegarán ${S.gender === 'F' ? 'canteranas' : 'canteranos'} en verano.</div>`}</div></div>`;
    }
    return pageTitle('Plantilla', `${sq.length}/${S.mode === 'tour' ? sq.length : M.MAX_SQUAD} ${fem(S) ? 'jugadoras' : 'jugadores'}`) + seg + (S.mode === 'tour' ? '' : (has(S, 'vestuario') ? lockerCard(S) : '') + devCard(S)) +
      `<div class="kpis" style="margin-bottom:12px">
        ${S.mode === 'tour' ? '' : (rk => rk ? `<div class="kpi" style="grid-column:span 2"><div class="k">Tu plantilla en la liga</div><div class="v">${rk}</div></div>` : '')(squadRank(S))}
        <div class="kpi"><div class="k">Media</div><div class="v">${d1(avg)}</div></div>
        <div class="kpi"><div class="k">Nivel club</div><div class="v">${d1(S.clubs[S.user].rep)}</div></div>
        <div class="kpi"><div class="k">Valor plantilla</div><div class="v">${U.money(total)}</div></div>
        <div class="kpi"><div class="k">Salarios/sem</div><div class="v ${bill > S.clubs[S.user].wageBudget ? 'neg' : ''}">${U.money(bill)}</div></div></div>
      <div class="chips" role="tablist">${SQ_SORTS.map(([k, l]) => `<button class="chip ${key === k ? 'on' : ''}" data-act="sq-sort" data-k="${k}">${l}</button>`).join('')}</div>
      <div class="card" style="margin-top:12px;padding:6px 8px">
        <div class="pcols" style="justify-content:flex-end;padding:6px 60px 6px 0;font-size:11px;text-transform:uppercase;letter-spacing:.05em">
          <span class="w-s">Edad</span><span class="w-s">Forma</span><span>Valor</span><span>Salario</span><span class="w-s">Fin</span><span class="w-s">Temp.</span></div>
        <div class="plist">${list}</div></div>`;
  };
  A['sq-sort'] = el => { UI.squadSort = el.dataset.k; UI.refresh(); };
  A['sq-tab'] = el => { UI.squadTab = el.dataset.k; TL.SFX && TL.SFX.tab(); UI.refresh(); };

  // ------------------------------------------------------------ Tácticas
  const MENT = ['Defensiva', 'Equilibrada', 'Ofensiva'];

  // ------------------------------------------------------------ Minutos prometidos: apuntados solos, para poder cumplir
  /** En la ficha del jugador: qué le prometiste y cuánto falta. */
  function promNote(S, p) {
    const o = TL.Locker && TL.Locker.promiseOf ? TL.Locker.promiseOf(S, p.id) : null;
    if (!o) return '';
    return `<div class="prom-note${o.tight ? ' tight' : ''}">${TL.ic('stopwatch')}<span><b>Le prometiste minutos.</b> ${esc(TL.Locker.promiseTxt(S, p.id))}${o.done ? ` Ya ha jugado ${o.done === 1 ? 'uno' : o.done}.` : ''} ${o.paused ? '' : `Si cumples, confiará más en ti; si no, se sentirá ${fem(S) ? 'engañada' : 'engañado'}.`}</span></div>`;
  }
  /** En Tácticas: a quién le debes minutos y si está en el once. */
  function promCard(S, inXI, dlg) {
    const L = TL.Locker && TL.Locker.promises ? TL.Locker.promises(S) : [];
    if (!L.length) return '';
    const rows = L.map(o => {
      const on = inXI.has(o.p.id), av = E.available(o.p);
      const st = o.paused ? ['En pausa', 'mid'] : on ? ['En el once', 'ok'] : !av ? [o.p.sus > 0 ? (fem(S) ? 'Sancionada' : 'Sancionado') : 'No disponible', 'mid'] : o.tight ? ['Fuera del once', 'low'] : ['En el banquillo', 'mid'];
      return `<button class="prom-row" data-act="player" data-id="${o.p.id}">${posB(o.p.pos)}<span class="grow"><b>${esc(o.p.short)}</b><small>${esc(TL.Locker.promiseTxt(S, o.p.id))}</small></span><span class="prom-st feel ${st[1]}">${st[0]}</span></button>`;
    }).join('');
    return `<div class="card prom-card"><div class="group-title">${TL.ic('stopwatch')}Minutos prometidos</div>${rows}
      <p class="note">${dlg ? 'Tu segundo los tiene apuntados: si a alguien ya no le quedan jornadas de margen, lo pone de titular.' : (fem(S) ? 'Juega aunque sea unos minutos y cuenta. Toca una posición del campo para meterla.' : 'Juega aunque sea unos minutos y cuenta. Toca una posición del campo para meterlo.')}</p></div>`;
  }

  /** Dónde se pinta cada ficha en el campo de Tácticas. Las coordenadas de FORMATIONS son las del partido 2D y no se
   *  tocan: aquí solo se separan las fichas para que no se monten en el móvil y el nombre del portero quepa. */
  function tacSpots(slots) {
    const W = 21, H = 16, Y0 = 11, Y1 = 89;   // ancho y alto de una ficha (en % del campo a 390 px) y márgenes
    const pt = slots.map(([, x, y]) => ({ x, y: Y0 + (y - 6) * (Y1 - Y0) / 79 }));
    // Todas a la vez en cada pasada (así un sistema simétrico sigue simétrico)
    for (let it = 0; it < 120; it++) {
      const mv = pt.map(() => ({ x: 0, y: 0 }));
      let moved = false;
      for (let a = 0; a < pt.length; a++) for (let b = a + 1; b < pt.length; b++) {
        const p = pt[a], q = pt[b], dx = q.x - p.x, dy = q.y - p.y;
        if (Math.abs(dx) >= W - 0.05 || Math.abs(dy) >= H - 0.05) continue;
        moved = true;
        // En la misma línea se abren a los lados; si no, se separan en altura
        if (Math.abs(dy) < 5) { const k = (W - Math.abs(dx)) / 4 * (dx < 0 ? -1 : 1); mv[a].x -= k; mv[b].x += k; }
        else { const k = (H - Math.abs(dy)) / 4 * (dy < 0 ? -1 : 1); mv[a].y -= k; mv[b].y += k; }
      }
      if (!moved) break;
      pt.forEach((r, k) => { r.x = U.clamp(r.x + mv[k].x, 11, 89); r.y = U.clamp(r.y + mv[k].y, Y0, Y1); });
    }
    return pt.map(r => [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10]);
  }

  VIEWS.tactics = S => {
    const T = S.tactics;
    const lu = E.userLineup(S);
    const slots = E.FORMATIONS[T.formation];
    const spots = tacSpots(slots);
    const sq = W.squad(S, S.user);
    const inXI = new Set(lu.ids);
    const toks = slots.map(([pos], i) => {
      const [x, y] = spots[i], id = lu.ids[i];
      if (id < 0) {
        return `<button class="tok empty" style="left:${x}%;bottom:${y}%" data-act="tac-slot" data-i="${i}"><span class="dot">+</span><span class="nm">${F.POS_ES[pos]}</span></button>`;
      }
      const p = S.players[id];
      const f = E.fit(p, pos);
      const col = ['#ff9d1c', '#2f7bff', '#8f4dff', '#ff3d8b'][F.LINE[pos]];
      return `<button class="tok ${f < 0.9 ? 'bad' : ''}" style="left:${x}%;bottom:${y}%;--tc:${col}" data-act="tac-slot" data-i="${i}" aria-label="${F.POS_ES[pos]}: ${esc(p.name)}">
        <span class="dot">${Math.round(E.eff(p, pos))}<small>${F.POS_ES[pos]}</small></span><span class="nm">${esc(p.short)}</span></button>`;
    }).join('');
    const xiScore = U.sum(lu.ids.filter(id => id >= 0), id => E.eff(S.players[id], slots[lu.ids.indexOf(id)][0])) / 11;
    const rest = sq.filter(p => !inXI.has(p.id)).sort((a, b) => (E.available(b) - E.available(a)) || b.ovr - a.ovr);
    const restRows = rest.map(p => playerRow(S, p, {
      cls: E.available(p) ? '' : 'off',
      sub: `${flag(S, p)} ${p.age} años · ${fitW(S, p.fit)}`
    })).join('');
    const dlg = !!(S.deleg && S.deleg.xi);
    return pageTitle('Tácticas', `Once titular · fuerza ${d1(xiScore)}`,
      `<button class="btn sm" data-act="tac-best">Mejor once</button>`) +
      `<button class="deleg ${dlg ? 'on' : ''}" data-act="tac-deleg" aria-pressed="${dlg}"><span class="deleg-ic">${TL.ic('people')}</span><span class="grow"><b>${dlg ? 'El once lo elige tu segundo' : 'Que elija el once mi segundo'}</b><small>${dlg ? 'Pone a los mejores y deja descansar a los que llegan fundidos. Toca para elegirlo tú.' : 'Antes de cada partido pondrá a los mejores y rotará a los cansados.'}</small></span><span class="deleg-sw" aria-hidden="true"><i></i></span></button>` +
      `<div class="chips" style="margin-bottom:12px">${Object.keys(E.FORMATIONS).map(f =>
        `<button class="chip ${T.formation === f ? 'on' : ''}" data-act="tac-form" data-f="${f}">${f}</button>`).join('')}</div>
      ${promCard(S, inXI, dlg)}
      <div class="pitch-wrap">
        <div><div class="pitch">
          <i class="mk half"></i><i class="mk circle"></i><i class="mk box-b"></i><i class="mk box-t"></i><i class="mk six-b"></i><i class="mk six-t"></i>
          ${toks}</div>
          <p class="note center" style="margin-top:8px">Toca una posición para cambiar ${fem(S) ? 'la jugadora' : 'el jugador'}. El número es su rendimiento en ese puesto.</p>
        </div>
        <div class="col">
          ${reviewCard(S, 0)}
          <div class="card"><h2 style="margin-bottom:10px">Mentalidad</h2>
            <div class="seg">${MENT.map((m, i) => `<button class="${T.mentality === i ? 'on' : ''}" data-act="tac-ment" data-m="${i}">${m}</button>`).join('')}</div>
            <label class="row between mt" style="font-size:14px"><span>Cambios automáticos (cansancio y lesiones)</span>
              <input type="checkbox" data-change="tac-auto" ${T.autoSubs ? 'checked' : ''}></label>
          </div>
          ${TL.Oficio ? TL.Oficio.previa(S) : ''}
          ${TL.Eco ? TL.Eco.primaCard(S) : ''}
          ${TL.Plan ? TL.Plan.card(S) : ''}
          ${TL.Train ? TL.Train.card(S) : ''}
          <div class="card" style="padding:6px 8px"><div class="group-title">Suplentes y reservas · ${rest.length}</div>
            <div class="plist">${restRows || `<div class="empty">No hay más ${fem(S) ? 'jugadoras' : 'jugadores'}.</div>`}</div></div>
        </div>
      </div>`;
  };

  // ------------------------------------------------------------ Repaso del Profe (siempre a posteriori)
  const REV_IC = { sys: '📋', chg: '🔁', edge: '⚔️', day: '🔋', luck: '🎲', hind: '🔍' };
  const bold = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  /** Tarjeta con el repaso de un partido ya jugado: qué hizo el rival y qué nos habría ido mejor. */
  function reviewCard(S, k) {
    const all = S.reviews || [];
    k = Math.min(k || 0, Math.max(0, all.length - 1));
    const r = all[k];
    const face = '<div class="vn-portrait sm"><div class="vn-face" data-face="1"></div></div>';
    if (!r) {
      return `<div class="card review"><div class="card-head"><h2>Repaso del Profe</h2></div>
        <div class="rv-intro">${face}<p>Antes del partido nadie sabe qué va a plantear el rival, <b>ni yo</b>. Su entrenador decide según su estilo, cómo llega su plantilla y lo que le viste hacer la última vez. Juega y aquí te cuento qué pasó.</p></div></div>`;
    }
    const opp = S.clubs[r.opp];
    const lines = TL.Coach.lines(S, r);
    const [g, a] = r.score;
    const res = g > a ? 'V' : g < a ? 'D' : 'E';
    const MENT_S = ['Def.', 'Equil.', 'Ofens.'];
    const maxP = Math.max(3, ...r.best.map(b => b[2]), r.actual);
    const bar = (v, me) => `<div class="rv-bar ${me ? 'me' : ''}"><i style="width:${Math.max(4, v / maxP * 100)}%"></i></div>`;
    const picker = all.length > 1 ? `<div class="chips rv-pick">${all.map((x, i) => `<button class="chip ${i === k ? 'on' : ''}" data-act="review-pick" data-k="${i}">J${x.w + 1} · ${esc(S.clubs[x.opp].name)}</button>`).join('')}</div>` : '';
    return `<div class="card review" data-k="${k}"><div class="card-head"><h2>Repaso del Profe</h2>
        <span class="rv-score ${res}">J${r.w + 1} · ${r.home ? 'en casa' : 'fuera'} · <b class="num">${g}-${a}</b></span></div>
      ${picker}
      <div class="rv-intro">${face}<p>${bold(lines[0].t)}</p></div>
      <div class="rv-stats">
        <div><span class="k">Goles esperados</span><b class="num">${r.xg[0].toFixed(1).replace(".", ",")} <i>·</i> ${r.xg[1].toFixed(1).replace(".", ",")}</b></div>
        <div><span class="k">Tiros</span><b class="num">${r.shots[0]} <i>·</i> ${r.shots[1]}</b></div>
        <div><span class="k">Posesión</span><b class="num">${r.poss}%</b></div>
        <div class="wide"><span class="k">Sistemas · tú y ${esc(opp.name)}</span><b class="num">${r.me.f} <i>·</i> ${r.them.f}</b></div></div>
      <ul class="rv-list">${lines.slice(1).map(l => `<li><span class="ic">${REV_IC[l.k] || '•'}</span><span>${bold(l.t)}</span></li>`).join('')}</ul>
      <div class="rv-hind"><div class="group-title">Con lo que sabemos ahora · puntos esperados</div>
        ${r.best.map(b => `<div class="rv-row"><b>${b[0]}</b><span class="note">${MENT_S[b[1]]}</span>${bar(b[2])}<span class="num">${b[2].toFixed(2).replace(".", ",")}</span></div>`).join('')}
        <div class="rv-row"><b>${r.me.f}</b><span class="note">Tu plan</span>${bar(r.actual, true)}<span class="num">${r.actual.toFixed(2).replace(".", ",")}</span></div>
        <p class="note" style="margin:6px 0 0">Calculado después del partido, sabiendo ya cómo jugó el rival. Si hubieras cambiado, su entrenador también habría cambiado.</p></div>
      <button class="btn sm block mt" data-act="review-talk" data-k="${k}">🎙️ Que me lo cuente el Profe</button></div>`;
  }
  UI.reviewCard = reviewCard;
  A['review-pick'] = el => {
    const card = el.closest('.review');
    const html = reviewCard(G.S, +el.dataset.k);
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const nu = tmp.firstElementChild;
    card.replaceWith(nu);
    mountFaces(nu);
  };
  A['review-talk'] = el => {
    const S = G.S, r = (S.reviews || [])[+el.dataset.k || 0];
    if (!r || !TL.Mentor) return;
    const emo = { sys: 'thinking', chg: 'thinking', edge: 'thinking', day: 'neutral', luck: r.score[0] < r.score[1] ? 'worried' : 'neutral', hind: 'thinking' };
    TL.Mentor.say(TL.Coach.lines(S, r).map(l => ({ text: l.t, emo: emo[l.k] || 'neutral' })));
  };
  A['review-open'] = () => {
    const S = G.S;
    const sh = sheet(sheetHead('Repaso del partido') + reviewCard(S, 0) + '<button class="btn primary block mt" data-act="close-sheet">Cerrar</button>', { onClose: UI.onSheetClose });
    mountFaces(sh);
  };

  A['tac-form'] = el => {
    const S = G.S;
    const old = S.tactics.formation;
    const nf = el.dataset.f;
    if (old === nf) return;
    // Recoloca a los jugadores actuales en la nueva formación conservando sus puestos
    S.tactics.slots = E.remapLineup(W.squad(S, S.user), old, S.tactics.slots, nf);
    S.tactics.formation = nf;
    G.save();
    UI.refresh();
  };
  A['tac-best'] = () => {
    const S = G.S;
    S.tactics.slots = E.autoLineup(W.squad(S, S.user), S.tactics.formation, true);
    G.save();
    toast('Once ideal seleccionado');
    UI.refresh();
  };
  A['tac-deleg'] = () => {
    const S = G.S, d = S.deleg || (S.deleg = {});
    d.xi = !d.xi;
    if (d.xi) E.userLineup(S);
    G.save();
    toast(d.xi ? 'Tu segundo elegirá el once antes de cada partido' : 'Vuelves a elegir tú el once');
    UI.refresh();
  };
  A['tac-ment'] = el => { G.S.tactics.mentality = +el.dataset.m; G.save(); UI.refresh(); };
  C['tac-auto'] = el => { G.S.tactics.autoSubs = el.checked; G.save(); };
  A['tac-slot'] = el => {
    const S = G.S;
    const i = +el.dataset.i;
    const [pos] = E.FORMATIONS[S.tactics.formation][i];
    const sq = W.squad(S, S.user).slice().sort((a, b) => (E.available(b) - E.available(a)) || E.eff(b, pos) - E.eff(a, pos));
    const cur = S.tactics.slots[i];
    const rows = sq.map(p => {
      const pf = TL.Feel.posFit(S, E.fit(p, pos));
      const where = S.tactics.slots.indexOf(p.id);
      const sub = (where >= 0 ? `En el once (${F.POS_ES[E.FORMATIONS[S.tactics.formation][where][0]]}) · ` : '') +
        `${fitW(S, p.fit)} · <span class="feel ${pf.cls}">${pf.word}</span>`;
      return playerRow(S, p, {
        act: 'tac-assign', attrs: ` data-i="${i}"`, sub, cls: (p.id === cur ? 'sel ' : '') + (E.available(p) ? '' : 'off'),
        right: `<span class="num" style="font-size:18px;font-weight:700;width:30px;text-align:right">${Math.round(E.eff(p, pos))}</span>`
      });
    }).join('');
    sheet(sheetHead(`Elegir ${F.POS_ES[pos]}`) + `<div class="plist">${rows}</div>`);
  };
  A['tac-assign'] = el => {
    const S = G.S;
    const i = +el.dataset.i, id = +el.dataset.id;
    const p = S.players[id];
    if (!E.available(p)) { toast(`${p.short} no está disponible`, true); return; }
    const slots = S.tactics.slots;
    const j = slots.indexOf(id);
    if (j >= 0) slots[j] = slots[i];
    slots[i] = id;
    closeSheet();
    G.save();
    UI.refresh();
  };

  // ------------------------------------------------------------ Liga
  function tableHtml(S, rows, offset, compact) {
    const { direct: promote, relegate, po, poDown } = SE.promoInfo(S);
    const n = SE.table(S).length;
    // Puestos de promoción (de ascenso o de permanencia): fuera de las zonas de siempre
    const poZone = pos => (po && pos >= po[0] && pos <= po[1]) || pos === poDown;
    return `<table class="table"><thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th>
      ${compact ? '' : '<th class="hide-m">G</th><th class="hide-m">E</th><th class="hide-m">P</th><th class="hide-m">GF</th><th class="hide-m">GC</th>'}
      <th>DG</th><th>Pts</th>${compact ? '' : '<th class="hide-m">Forma</th>'}</tr></thead><tbody>
      ${rows.map((r, k) => {
        const pos = offset + k + 1;
        const zone = pos <= promote ? 'up' : pos > n - relegate ? 'down' : poZone(pos) ? 'z-po' : '';
        const c = S.clubs[r.id];
        return `<tr class="${r.id === S.user ? 'me' : ''}" data-act="club" data-id="${r.id}" style="cursor:pointer">
          <td><span class="zone ${zone}">${pos}</span></td>
          <td class="team l"><div class="row">${crest(c, 'sm')}<span class="ellipsis">${esc(c.name)}</span></div></td>
          <td>${r.pj}</td>
          ${compact ? '' : `<td class="hide-m">${r.g}</td><td class="hide-m">${r.e}</td><td class="hide-m">${r.p}</td><td class="hide-m">${r.gf}</td><td class="hide-m">${r.gc}</td>`}
          <td>${r.gf - r.gc > 0 ? '+' : ''}${r.gf - r.gc}</td><td class="pts">${r.pts}${r.pen ? `<small class="pen" title="Sanción">−${r.pen}</small>` : ''}</td>
          ${compact ? '' : `<td class="hide-m">${formHtml(r.form)}</td>`}</tr>`;
      }).join('')}</tbody></table>`;
  }

  VIEWS.league = S => {
    if (S.mode === 'tour') return pageTitle(`${S.cups[0].icon} ${esc(S.cups[0].name)}`, esc(TL.Tour.stage(S))) + cupsView(S);
    const L = W.userLeague(S);
    const t = UI.league.tab;
    const seg = `<div class="seg tabs">${[['table', 'Clasificación'], ['rounds', 'Jornadas'], ['scorers', fem(S) ? 'Goleadoras' : 'Goleadores'], ['cups', 'Copas']]
      .map(([k, l]) => `<button class="${t === k ? 'on' : ''}" data-act="lg-tab" data-k="${k}">${l}</button>`).join('')}</div>`;
    let body = '';
    if (t === 'cups') {
      return pageTitle(esc(L.name), `${flagImg(L.flag, L.country)} ${esc(L.country)} · ${U.seasonLabel(S.season)}`) + seg + cupsView(S);
    }
    if (t === 'table') {
      const { direct: promote, relegate, po, poDown } = SE.promoInfo(S);
      const legend = [promote ? `<span><span class="zone up">↑</span> Ascenso</span>` : '',
        po || poDown ? `<span><span class="zone z-po">P</span> ${po && poDown ? 'Promoción' : po ? 'Promoción de ascenso' : 'Promoción de permanencia'}</span>` : '',
        relegate ? `<span><span class="zone down">↓</span> Descenso</span>` : '']
        .filter(Boolean).join(' &nbsp; ');
      // La promoción de esta temporada, debajo de la tabla (al acabar la liga)
      const proms = (S.cups || []).filter(c => c.promo && c.s === S.season);
      const promoBox = proms.map(c => `<div class="card mt cup-card" style="--cup:${c.color}"><div class="card-head"><h2>${c.icon} ${esc(c.name)}</h2></div>
        ${c.rounds.filter(r => r.ties.length).map(r => `<div class="group-title">${esc(r.name)}</div>${r.ties.map(x => tieHtml(S, c, x, r)).join('')}`).join('')}
        <p class="note">${c.fmt === 'cat' ? 'Ida y vuelta. Si empatan en el global, juega arriba el de la categoría de arriba.' : 'Ida y vuelta, la vuelta en casa del mejor clasificado. Si empatan en el global, pasa el mejor clasificado.'}</p></div>`).join('');
      const ph = ((S.hist && S.hist.pos) || []).filter(x => x[0] === S.season);
      const posChart = ph.length >= 2 ? `<div class="card mt"><div class="card-head"><h2>Tu posición, jornada a jornada</h2><span class="muted">${ph[ph.length - 1][2]}º ahora</span></div>
        ${TL.Charts.line([{ name: 'Posición', color: 'var(--accent)', data: ph.map(x => x[2]) }], { invert: true, min: 1, max: ph[0][3], fmt: v => Math.round(v) + 'º', xl: ph.map(x => 'J' + x[1]), noArea: false })}</div>` : '';
      body = `<div class="card" style="padding:8px">${tableHtml(S, SE.table(S), 0, false)}</div>${legend ? `<p class="note mt">${legend}</p>` : ''}${promoBox}${posChart}`;
    } else if (t === 'rounds') {
      const n = S.fixtures.length;
      if (UI.league.round == null) UI.league.round = Math.min(S.week, n - 1);
      const r = U.clamp(UI.league.round, 0, n - 1);
      body = `<div class="card"><div class="row between" style="margin-bottom:8px">
        <button class="icon-btn" data-act="lg-round" data-d="-1" ${r === 0 ? 'disabled' : ''} aria-label="Anterior">${icon('back')}</button>
        <div class="center"><b>Jornada ${r + 1}</b><div class="note">${U.fmtDate(U.dateOf(S.season, r))}</div></div>
        <button class="icon-btn" data-act="lg-round" data-d="1" ${r === n - 1 ? 'disabled' : ''} aria-label="Siguiente">${icon('next')}</button></div>
        ${S.fixtures[r].map(m => fixtureHtml(S, m)).join('')}</div>`;
    } else {
      const rows = Object.entries(S.stats)
        .filter(([, s]) => s[1] > 0 || s[2] > 0)
        .sort((a, b) => b[1][1] - a[1][1] || b[1][2] - a[1][2]).slice(0, 30);
      body = `<div class="card" style="padding:8px"><table class="table"><thead><tr><th>#</th><th class="l">Jugador</th><th>PJ</th><th>G</th><th>A</th><th class="hide-m">Media</th></tr></thead><tbody>
        ${rows.map(([id, s], i) => {
          const p = S.players[id];
          const c = p.club >= 0 ? S.clubs[p.club] : null;
          return `<tr class="${p.club === S.user ? 'me' : ''}" data-act="player" data-id="${id}" style="cursor:pointer"><td>${i + 1}</td>
            <td class="team l"><div class="row">${c ? crest(c, 'sm') : ''}<span class="ellipsis">${esc(p.name)}</span></div></td>
            <td>${s[0]}</td><td class="pts">${s[1]}</td><td>${s[2]}</td><td class="hide-m">${(s[3] / s[0]).toFixed(2)}</td></tr>`;
        }).join('') || '<tr><td colspan="6" class="empty">Todavía no hay goles.</td></tr>'}</tbody></table></div>`;
    }
    return pageTitle(esc(L.name), `${flagImg(L.flag, L.country)} ${esc(L.country)} · ${U.seasonLabel(S.season)}`) + seg + body;
  };
  A['lg-tab'] = el => { UI.league.tab = el.dataset.k; UI.league.round = null; UI.refresh(); };
  A['lg-round'] = el => { UI.league.round = (UI.league.round || 0) + +el.dataset.d; UI.refresh(); };

  A.club = el => {
    const S = G.S;
    const c = S.clubs[+el.dataset.id];
    const sq = W.squad(S, c.id).sort((a, b) => F.POSITIONS.indexOf(a.pos) - F.POSITIONS.indexOf(b.pos) || b.ovr - a.ovr);
    const L = S.leagues[c.league];
    sheet(sheetHead(esc(c.name), crest(c)) +
      `<div class="info" style="margin-bottom:12px">
        <div><div class="k">Liga</div><div class="v">${esc(L.name)}</div></div>
        <div><div class="k">Nivel</div><div class="v">${d1(c.rep)} ${stars(c.rep)}</div></div>
        <div><div class="k">Estadio</div><div class="v">${U.num(c.capacity)} esp.</div></div></div>
      <div class="plist">${sq.map(p => playerRow(S, p)).join('')}</div>`);
  };

  // ------------------------------------------------------------ Mercado
  /** Historial de traspasos de la temporada (tu liga, tu club o todo el mundo). */
  function transferLog(S) {
    const f = UI.market.log || 'league';
    const L = W.userLeague(S);
    const inL = id => id >= 0 && S.clubs[id].league === L.id;
    let rows = (S.tlog || []).slice().reverse().filter(([, pid, a, b]) => S.players[pid] &&
      (f === 'all' ? true : f === 'mine' ? a === S.user || b === S.user : inL(a) || inL(b)));
    if (f === 'all') rows = rows.filter(r => r[4] > 0 || r[5] === 'loan').sort((x, y) => y[4] - x[4]);
    const tot = rows.reduce((s, r) => s + r[4], 0);
    const top = rows.filter(r => r[4] > 0).sort((x, y) => y[4] - x[4])[0];
    const club = id => (id >= 0 ? `${crest(S.clubs[id], 'xs')}<span class="tl-club">${esc(S.clubs[id].short || S.clubs[id].name)}</span>` : '<span class="tl-club muted">Libre</span>');
    const chips = [['league', esc(L.name)], ['mine', 'Tu club'], ['all', 'Mundo (los más caros)']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="tl-f" data-k="${k}">${l}</button>`).join('');
    return `<div class="chips" style="margin-bottom:10px">${chips}</div>
      ${top ? `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><div class="k">Operaciones</div><div class="v">${rows.length}</div></div>
        <div class="kpi"><div class="k">Dinero movido</div><div class="v">${U.money(tot)}</div></div>
        <div class="kpi" style="grid-column:span 2"><div class="k">Fichaje más caro</div><div class="v small">${esc(S.players[top[1]].name)} · ${U.money(top[4])}</div></div></div>` : ''}
      <div class="card" style="padding:6px 10px">${rows.length ? rows.slice(0, 120).map(([w, pid, a, b, fee, kind]) => {
        const p = S.players[pid];
        return `<button class="tl-row ${a === S.user || b === S.user ? 'me' : ''}" data-act="player" data-id="${pid}">
          <span class="tl-w">J${w + 1}</span>${posB(p.pos)}<span class="tl-main"><b>${esc(p.name)}</b><span class="tl-move">${club(a)}<span class="tl-arrow">→</span>${club(b)}</span></span>
          <span class="tl-fee ${kind}">${kind === 'loan' ? 'Cesión' : fee ? U.money(fee) : 'Libre'}</span></button>`;
      }).join('') : '<div class="empty">Todavía no hay traspasos esta temporada.</div>'}</div>`;
  }
  A['tl-f'] = el => { UI.market.log = el.dataset.k; UI.refresh(); };

  // ------------------------------------------------------------ En venta: lo que la IA quiere vender
  function saleView(S) {
    const f = UI.saleF || (UI.saleF = { kind: '', line: '', cash: false });
    const chips = [['', 'Todos'], ['sport', 'Motivos deportivos'], ['eco', 'Motivos económicos']]
      .map(([k, l]) => `<button class="chip ${f.kind === k ? 'on' : ''}" data-act="sf-kind" data-k="${k}">${l}</button>`).join('') +
      `<button class="chip ${f.cash ? 'on' : ''}" data-act="sf-cash">Lo que puedo pagar</button>`;
    const lines = [['', 'Todas las líneas'], ...lineLabels(S).map((label, line) => [String(line), label])]
      .map(([k, l]) => `<option value="${k}" ${f.line === k ? 'selected' : ''}>${l}</option>`).join('');
    const open = M.windowOpen(S);
    return `<section class="card"><p class="note">Clubes que quieren vender: por motivos deportivos (no juega, le sobra, es ${fem(S) ? 'veterana' : 'veterano'}, acaba contrato) o económicos (deudas, masa salarial). Aceptan menos de lo que valen y, si nadie compra, cada semana bajan un poco más.${open ? '' : ' <b>Con el mercado cerrado no hay nadie en venta: vuelve cuando abra.</b>'}</p>
      <div class="chips mt">${chips}</div>
      <select class="mt" data-change="sf-line" aria-label="Línea">${lines}</select>
      <div id="sale-res" class="mt"></div></section>`;
  }
  function renderSale(S) {
    const box = document.getElementById('sale-res');
    if (!box) return;
    const f = UI.saleF || { kind: '', line: '', cash: false };
    // Solo los que vendrían a tu club: los demás no son una oportunidad para ti
    let res = M.onSale(S, { kind: f.kind, line: f.line }).filter(p => M.willing(S, p, S.user).ok);
    const tb = TL.Commerce.transferBudget(S);
    if (f.cash) res = res.filter(p => M.askingPrice(S, p, S.user) <= tb);
    const shown = res.slice(0, UI.market.limit);
    box.innerHTML = `<div class="group-title">${U.num(res.length)} en venta que vendrían a tu club</div><div class="plist">${shown.map(p => {
      const club = S.clubs[p.club], ask = M.askingPrice(S, p, S.user), was = F.roundMoney(ask / (1 - p.sale.d));
      const sub = `<span class="sale-why ${M.SALE[p.sale.r].eco ? 'eco' : ''}">${M.SALE[p.sale.r].s}</span> · ${crest(club, 'sm')} ${esc(club.short || club.name)} · ${p.age} años`;
      return playerRow(S, p, { sub, tags: false, right: `<span class="sale-price"><i>−${Math.round(p.sale.d * 100)}%</i><s>${U.money(was)}</s><b>${U.money(ask)}</b></span>` });
    }).join('') || '<div class="empty">Nadie en venta con estos filtros.</div>'}</div>
      ${res.length > shown.length ? `<button class="btn block mt" data-act="sale-more">Mostrar más</button>` : ''}`;
  }
  A['sf-kind'] = el => { (UI.saleF || (UI.saleF = { kind: '', line: '', cash: false })).kind = el.dataset.k; UI.market.limit = 40; UI.refresh(); };
  A['sf-cash'] = () => { const f = UI.saleF || (UI.saleF = { kind: '', line: '', cash: false }); f.cash = !f.cash; UI.market.limit = 40; UI.refresh(); };
  C['sf-line'] = el => { (UI.saleF || (UI.saleF = { kind: '', line: '', cash: false })).line = el.value; UI.market.limit = 40; renderSale(G.S); };
  A['sale-more'] = () => { UI.market.limit += 40; renderSale(G.S); };

  // ------------------------------------------------------------ Cesiones: seguimiento y peticiones
  const fem = S => S.gender === 'F';
  function loanCard(S, l, out) {
    const LK = TL.Locker, r = LK.loanReport(S, l), p = r.p;
    const club = S.clubs[out ? l.to : l.from], lg = S.leagues[club.league];
    const kpi = (k, v) => `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div></div>`;
    const d = r.dOvr ? ` <span class="${r.dOvr > 0 ? 'ok' : 'bad'}">${r.dOvr > 0 ? '+' : ''}${r.dOvr}</span>` : '';
    let foot = '';
    if (out) foot = M.windowOpen(S) ? `<button class="btn sm" data-act="loan-recall" data-id="${p.id}">${fem(S) ? 'Repescarla' : 'Repescarle'}</button>` : '';
    else {
      const pay = l.ws != null && l.ws < 1 ? `Pagas el ${Math.round(l.ws * 100)}\u00a0% de su ficha (${U.money(F.roundMoney(p.wage * l.ws))}/sem)` : `Pagas su ficha (${U.money(p.wage)}/sem)`;
      const short = l.why === 'young' && r.weeks >= 3 && r.share < 0.4;
      foot = `<p class="note">${pay}.${l.why === 'young' && !short ? ' Su club exige minutos.' : ''}</p>${short ? '<p class="note bad"><b>Su club exige minutos y ahora mismo no los tiene.</b></p>' : ''}`;
    }
    return `<div class="loan-card">
      <button class="loan-head" data-act="player" data-id="${p.id}">${posB(p.pos)}<span class="grow"><b>${esc(p.name)}</b>
        <span class="note">${p.age} años · ${out ? (fem(S) ? 'cedida en el ' : 'cedido en el ') : 'viene del '}${crest(club, 'xs')} ${esc(club.name)}${lg ? ' · ' + esc(lg.name) : ''}</span></span>
        <span class="loan-role ${r.role[0]}">${r.role[1]}</span></button>
      <div class="kpis four">${kpi('Partidos', r.apps)}${kpi('Goles', r.goals)}${kpi('Nota media', r.avg != null ? d1(r.avg) : '—')}${kpi('Media', p.ovr + d)}</div>
      <div class="row between wrap loan-foot"><span class="note">Vuelve en verano, al acabar la temporada.</span>${foot}</div></div>`;
  }
  function loansView(S) {
    const LK = TL.Locker, L = S.lk || { loans: [] };
    const out = L.loans.filter(l => l.from === S.user && S.players[l.pid]);
    const inn = L.loans.filter(l => l.to === S.user && S.players[l.pid]);
    // Los tuyos que necesitan minutos: jóvenes que apenas juegan
    const sq = W.squad(S, S.user);
    const idle = sq.filter(p => p.age <= 23 && p.pot > p.ovr + 3 && !LK.onLoan(S, p.id) && (S.stats[p.id] || [0])[0] <= Math.max(1, S.week) * 0.35)
      .sort((a, b) => b.pot - a.pot).slice(0, 5);
    const f = UI.loanF || (UI.loanF = { why: '', line: '' });
    const chips = [['', 'Todos'], ['young', 'Jóvenes talentos'], ['unhappy', 'A disgusto'], ['listed', 'En venta'], ['surplus', 'Descartes']]
      .map(([k, l]) => `<button class="chip ${f.why === k ? 'on' : ''}" data-act="lf-why" data-k="${k}">${l}</button>`).join('');
    const lines = [['', 'Todas las líneas'], ...lineLabels(S).map((label, line) => [String(line), label])]
      .map(([k, l]) => `<option value="${k}" ${f.line === k ? 'selected' : ''}>${l}</option>`).join('');
    return `<section class="card" data-tour="cedidos"><div class="card-head"><h2>${fem(S) ? 'Tus cedidas' : 'Tus cedidos'} · ${out.length}</h2></div>
        ${out.length ? out.map(l => loanCard(S, l, true)).join('') : `<div class="empty">${fem(S) ? 'No tienes ninguna jugadora cedida. Cede desde la ficha de una jugadora con el mercado abierto: las jóvenes que no juegan crecen más jugando fuera.' : 'No tienes a nadie cedido. Cede desde la ficha de un jugador con el mercado abierto: los jóvenes que no juegan crecen más jugando fuera.'}</div>`}
        ${idle.length ? `<div class="group-title mt">Necesitan minutos</div><div class="plist">${idle.map(p => playerRow(S, p, { sub: `${p.age} años · pot. ${potTxt(S, p)} · ${(S.stats[p.id] || [0])[0]} partidos` })).join('')}</div>` : ''}</section>
      ${inn.length ? `<section class="card mt"><div class="card-head"><h2>${fem(S) ? 'Cedidas en tu plantilla' : 'Cedidos en tu plantilla'} · ${inn.length}</h2></div>${inn.map(l => loanCard(S, l, false)).join('')}</section>` : ''}
      <section class="card mt" data-tour="pedir-cedidos"><div class="card-head"><h2>Pedir ${fem(S) ? 'cedidas' : 'cedidos'}</h2></div>
        <p class="note">Talentos jóvenes que su club quiere que jueguen y ${fem(S) ? 'jugadoras' : 'jugadores'} que no están a gusto: refuerzan tu equipo hasta final de temporada sin pagar traspaso y, a veces, su club paga parte de la ficha.${M.windowOpen(S) ? '' : ' <b>Con el mercado cerrado puedes mirar, pero no cerrar la cesión.</b>'}</p>
        <div class="chips mt">${chips}</div>
        <select class="mt" data-change="lf-line" aria-label="Línea">${lines}</select>
        <div id="loan-cands" class="mt"></div></section>`;
  }
  function renderLoanCands(S) {
    const box = document.getElementById('loan-cands');
    if (!box) return;
    const f = UI.loanF || { why: '', line: '' };
    const res = TL.Locker.loanCandidates(S, f);
    const shown = res.slice(0, UI.market.limit);
    const tag = { young: 'Joven talento', unhappy: 'A disgusto', listed: 'En venta', surplus: 'Descarte' };
    box.innerHTML = `<div class="group-title">${U.num(res.length)} ${fem(S) ? 'disponibles' : 'disponibles'}</div><div class="plist">${shown.map(([p, t]) => {
      const club = S.clubs[p.club];
      const sub = `${crest(club, 'sm')} ${esc(club.name)} · ${p.age} años · <span class="loan-why ${t.why}">${tag[t.why]}</span> · pagas ${U.money(t.wage)}/sem${t.fee ? ' + ' + U.money(t.fee) : ''}`;
      return playerRow(S, p, { sub, cols: `<span class="w-s">${p.pot > p.ovr ? '↑' : ''}</span>` });
    }).join('') || '<div class="empty">Nadie encaja con estos filtros ahora mismo.</div>'}</div>
      ${res.length > shown.length ? `<button class="btn block mt" data-act="lc-more">Mostrar más</button>` : ''}`;
  }
  A['lf-why'] = el => { (UI.loanF || (UI.loanF = { why: '', line: '' })).why = el.dataset.k; UI.market.limit = 40; UI.refresh(); };
  C['lf-line'] = el => { (UI.loanF || (UI.loanF = { why: '', line: '' })).line = el.value; UI.market.limit = 40; renderLoanCands(G.S); };
  A['lc-more'] = () => { UI.market.limit += 40; renderLoanCands(G.S); };

  VIEWS.market = S => {
    const open = M.windowOpen(S);
    const mkItems = [['search', 'Buscar'], ['sale', 'En venta', 'enventa'], ['free', 'Libres'], ['loans', 'Cesiones', 'cesiones'], ['mine', 'Mis ventas'], ['log', 'Historial', 'historial']];
    UI.market.tab = okTab(S, mkItems, UI.market.tab, 'search');
    if (TL.Unlock) TL.Unlock.seen(S, 'market', UI.market.tab);
    const t = UI.market.tab;
    const c = S.clubs[S.user];
    const n = S.fixtures.length, mid = Math.floor(n / 2);
    const banner = `<div class="card" style="margin-bottom:12px;border-color:${open ? '#2f6b45' : 'var(--line)'}">
      <div class="row between wrap"><div><b style="color:${open ? 'var(--accent2)' : 'var(--warn)'}">${open ? '● Mercado abierto' : '● Mercado cerrado'}</b>
      <div class="note">${open ? (S.week <= 3 ? 'Cierra tras la jornada 3' : `Cierra tras la jornada ${mid + 2}`) : (S.week < mid ? `Reabre en la jornada ${mid}` : 'Reabre en verano')} · Los agentes libres se pueden fichar siempre.</div></div>
      <div class="num" style="text-align:right;margin-left:auto"><div style="font-size:20px;font-weight:700">${U.money(TL.Commerce.transferBudget(S))}</div><div class="note" style="text-align:right">para fichajes · salarios ${U.money(W.wageBill(S, S.user))} / ${U.money(c.wageBudget)}</div></div></div></div>`;
    const seg0 = `<div class="seg tabs">${segItems(S, mkItems, UI.market.tab, 'mk-tab', 'market')}</div>`;
    const seg = seg0 + (TL.Eco && ['search', 'sale'].includes(t) ? TL.Eco.gangHtml(S) : '');   // lo que traen los ojeadores
    let body;
    if (t === 'log') body = transferLog(S);
    else if (t === 'loans') body = loansView(S);
    else if (t === 'sale') body = saleView(S);
    else if (t === 'mine') {
      const listed = W.squad(S, S.user).filter(p => p.listed);
      const offers = S.inbox.filter(m => m.kind === 'offer' && !m.done);
      body = `<div class="card"><div class="card-head"><h2>Ofertas recibidas</h2></div>${offers.length ? offers.map(m => msgHtml(S, m)).join('') : '<div class="empty">No tienes ofertas pendientes.</div>'}</div>
        <div class="card mt" style="padding:6px 8px"><div class="group-title">${fem(S) ? 'Jugadoras en venta' : 'Jugadores en venta'} · ${listed.length}</div>
        ${listed.length ? listed.map(p => playerRow(S, p)).join('') : `<div class="empty">Pon ${fem(S) ? 'jugadoras' : 'jugadores'} en venta desde su ficha para recibir ofertas.</div>`}</div>`;
    } else {
      const f = UI.market.f;
      const L = S.leagues.filter(l => l.clubs.length);
      body = `<div class="card" style="margin-bottom:12px"><div class="col">
        <input type="search" placeholder="Buscar ${fem(S) ? 'jugadora' : 'jugador'} por nombre…" value="${esc(f.q)}" data-change="mf" data-k="q" aria-label="Nombre">
        <div class="row wrap" style="gap:8px">
          <select data-change="mf" data-k="pos" style="flex:1 1 120px" aria-label="Posición"><option value="">Todas las posiciones</option>
            ${F.POSITIONS.map(p => `<option value="${p}" ${f.pos === p ? 'selected' : ''}>${F.POS_ES[p]}</option>`).join('')}</select>
          <select data-change="mf" data-k="minOvr" style="flex:1 1 110px" aria-label="Media mínima"><option value="">Media mín.</option>
            ${[55, 60, 65, 70, 75, 80, 85].map(v => `<option value="${v}" ${+f.minOvr === v ? 'selected' : ''}>≥ ${v}</option>`).join('')}</select>
          <select data-change="mf" data-k="maxAge" style="flex:1 1 110px" aria-label="Edad máxima"><option value="">Edad máx.</option>
            ${[19, 21, 23, 25, 28, 30, 33].map(v => `<option value="${v}" ${+f.maxAge === v ? 'selected' : ''}>≤ ${v} años</option>`).join('')}</select>
          ${t === 'search' ? `<select data-change="mf" data-k="maxValue" style="flex:1 1 120px" aria-label="Valor máximo"><option value="">Valor máx.</option>
            <option value="cash" ${f.maxValue === 'cash' ? 'selected' : ''}>Lo que puedo pagar (${U.money(Math.max(0, TL.Commerce.transferBudget(S)))})</option>
            ${[1e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8].map(v => Math.round(v * S.econ.value)).map(v => `<option value="${v}" ${+f.maxValue === v ? 'selected' : ''}>≤ ${U.money(v)}</option>`).join('')}</select>
          <select data-change="mf" data-k="league" style="flex:2 1 160px" aria-label="Liga"><option value="">Todas las ligas</option>
            ${L.map(l => `<option value="${l.id}" ${f.league !== '' && +f.league === l.id ? 'selected' : ''}>${esc(l.name)} (${esc(l.country)})</option>`).join('')}</select>` : ''}
          ${TL.Events?.fantasy(S) ? `<select data-change="mf" data-k="soul" style="flex:1 1 120px" aria-label="Filtro de alma">
            <option value="">Con o sin alma</option><option value="yes" ${f.soul === 'yes' ? 'selected' : ''}>Solo con alma</option></select>` : ''}
          <select data-change="mf" data-k="sort" style="flex:1 1 120px" aria-label="Ordenar"><option value="ovr" ${f.sort === 'ovr' ? 'selected' : ''}>Por media</option>
            <option value="pot" ${f.sort === 'pot' ? 'selected' : ''}>Por potencial</option><option value="value" ${f.sort === 'value' ? 'selected' : ''}>Por valor</option>
            <option value="age" ${f.sort === 'age' ? 'selected' : ''}>Más jóvenes</option></select>
          <select data-change="mf" data-k="come" style="flex:1 1 160px" aria-label="Quién vendría"><option value="1" ${f.come !== '' ? 'selected' : ''}>Los que vendrían a tu club</option>
            <option value="" ${f.come === '' ? 'selected' : ''}>Todos, vengan o no</option></select>
        </div></div></div>
        <div id="m-results"></div>`;
    }
    return pageTitle('Mercado', '') + banner + seg + `<div data-tour="mk-${t}">${body}</div>`;
  };
  VIEWS.marketAfter = S => { const t = UI.market.tab; if (t === 'loans') renderLoanCands(S); else if (t === 'sale') renderSale(S); else if (t !== 'mine' && t !== 'log') renderMarketResults(S); };

  function renderMarketResults(S) {
    const box = document.getElementById('m-results');
    if (!box) return;
    const f = UI.market.f;
    const afford = UI.market.tab === 'search' && f.maxValue === 'cash';
    const res = M.search(S, {
      q: f.q, pos: f.pos, alt: false, minOvr: +f.minOvr || 0, maxAge: +f.maxAge || 0, come: f.come !== '',
      // Lo que puedo pagar: lo que piden (traspaso o prima) frente al presupuesto de fichajes del cartel de arriba
      budget: afford ? Math.max(0, TL.Commerce.transferBudget(S)) : null,
      maxValue: UI.market.tab === 'search' && !afford ? +f.maxValue || 0 : 0,
      league: UI.market.tab === 'search' ? f.league : '',
      sort: f.sort, free: UI.market.tab === 'free', soul: TL.Events?.fantasy(S) && f.soul === 'yes'
    });
    const shown = res.slice(0, UI.market.limit);
    const rows = shown.map(p => {
      const club = p.club >= 0 ? S.clubs[p.club] : null;
      const sub = `${club ? crest(club, 'sm') + ' ' + esc(club.name) : 'Libre'} · ${p.age} años · ${club ? U.money(W.value(S, p)) : 'prima ' + U.money(M.signingBonus(S, p))}` +
        (f.come === '' && !M.willing(S, p, S.user).ok ? ' · <span style="color:var(--danger)">no vendría</span>' : '');
      const cols = `<span class="w-s">${p.age}</span><span class="w-s">${p.pot > p.ovr ? '↑' : ''}</span><span>${U.money(W.value(S, p))}</span>`;
      return playerRow(S, p, { sub, cols });
    }).join('');
    box.innerHTML = `<div class="card" style="padding:6px 8px"><div class="group-title">${U.num(res.length)} ${fem(S) ? 'jugadoras' : 'jugadores'}${f.come !== '' ? ' que vendrían a tu club' : ''}${afford ? ' y que puedes pagar' : ''}</div>
      <div class="plist">${rows || `<div class="empty">${fem(S) ? 'Ninguna jugadora coincide con los filtros.' : 'Ningún jugador coincide con los filtros.'}</div>`}</div>
      ${res.length > shown.length ? `<button class="btn block mt" data-act="mk-more">Mostrar más</button>` : ''}</div>`;
  }
  A['mk-tab'] = el => { UI.market.tab = el.dataset.k; UI.market.limit = 40; UI.refresh(); };
  A['mk-more'] = () => { UI.market.limit += 40; renderMarketResults(G.S); };
  C.mf = el => {
    UI.market.f[el.dataset.k] = el.value;
    UI.market.limit = 40;
    clearTimeout(C.mf._t);
    C.mf._t = setTimeout(() => renderMarketResults(G.S), el.tagName === 'INPUT' ? 220 : 0);
  };

  // ------------------------------------------------------------ Club
  VIEWS.club = S => {
    const clubItems = [['summary', 'Resumen'], ['staff', 'Técnicos', 'tecnicos'], ['commercial', 'Comercial'], ['ciudad', 'Ciudad deportiva', 'ciudad'], ['tiendas', 'Tiendas', 'tiendas'], ['manager', 'Mánager', null, S.mgr.points ? '<i class="new-dot" aria-label="puntos por gastar"></i>' : '']];
    // Las cloacas no se anuncian: la pestaña aparece cuando llega el sobre (y nunca en el modo torneo)
    if (TL.Cloacas && S.mode !== 'tour' && has(S, 'cloacas')) clubItems.push(['cloacas', 'Cloacas', 'cloacas']);
    const t = okTab(S, clubItems, UI.clubTab || 'summary', 'summary');
    UI.clubTab = t;
    if (TL.Unlock) TL.Unlock.seen(S, 'club', t);
    const seg = `<div class="seg tabs">${segItems(S, clubItems, t, 'club-tab', 'club')}</div>`;
    if (t === 'tiendas' && TL.Tiendas) setTimeout(() => TL.Tiendas.mount(G.S), 0);   // el mapa se pinta al montar la pestaña
    if (t === 'manager' && TL.SkillTree) setTimeout(() => TL.SkillTree.mount(G.S), 0);   // el grafo necesita su tamaño real
    const body = t === 'cloacas' ? TL.Cloacas.view(S) : t === 'commercial' ? clubCommercial(S) : t === 'ciudad' && TL.Eco ? TL.Eco.view(S) : t === 'manager' ? clubManager(S) : t === 'staff' ? clubStaff(S) : t === 'tiendas' ? '<div id="td-root" class="grid two"><p class="note">Cargando el mapa…</p></div>' : clubSummary(S);
    return pageTitle('Club', esc(S.manager) + ' · ' + esc(S.clubs[S.user].name)) + seg + body;
  };
  A['club-tab'] = el => { UI.clubTab = el.dataset.k; UI.refresh(); };

  // ------------------------------------------------------------ Gráficas de dinero
  const shortMoney = (v, dec) => { const a = Math.abs(v); const s = v < 0 ? '−' : ''; return a >= 1e6 ? s + (a / 1e6).toFixed(dec != null ? dec : a >= 1e8 ? 0 : 1).replace('.', ',') + 'M' : a >= 1e3 ? s + Math.round(a / 1e3) + 'K' : s + Math.round(a); };
  /** Formato para los ejes: con los decimales que hagan falta para que dos marcas no se lean igual. */
  const axisMoney = vals => { const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo; const dec = span >= 4e7 ? 0 : span >= 2e6 ? 1 : 2; return v => shortMoney(v, Math.abs(v) >= 1e6 ? dec : null); };
  function moneyCharts(S) {
    const h = (S.hist && S.hist.cash) || [];
    if (h.length < 2) return `<section class="card span2"><div class="card-head"><h2>Evolución del dinero</h2></div><div class="empty">Las gráficas aparecerán tras las primeras jornadas.</div></section>`;
    const pts = h.slice(-40);
    const net = pts.slice(1).map((p, i) => ({ v: p[2] - pts[i][2], l: 'J' + p[1], t: `J${p[1]}: ${U.money(p[2] - pts[i][2])}` })).slice(-20);
    return `<section class="card span2"><div class="card-head"><h2>Evolución del dinero</h2><span class="muted">Últimas ${pts.length} jornadas</span></div>
      <div class="chart-grid"><div><div class="group-title">Saldo</div>${TL.Charts.line([{ name: 'Saldo', color: 'var(--manzana-g)', data: pts.map(p => p[2]) }], { fmt: axisMoney(pts.map(p => p[2])), xl: pts.map((p, i) => (i === 0 || p[0] !== pts[i - 1][0] ? U.seasonLabel(p[0]) : 'J' + p[1])), zero: true })}</div>
      <div><div class="group-title">Balance de cada jornada</div>${TL.Charts.bars(net, { fmt: shortMoney })}</div></div></section>`;
  }

  // ------------------------------------------------------------ Cuerpo técnico
  function clubStaff(S) {
    const ST = TL.Staff;
    const stars = q => `<span class="stars-q">${'★'.repeat(q)}<i>${'★'.repeat(5 - q)}</i></span>`;
    const T = (s) => ST.TRAITS[s.tr];
    const yrs = n => (n > 1 ? `${n} temporadas` : 'última temporada');
    const cards = Object.entries(ST.ROLES).map(([role, R]) => {
      const s = ST.of(S, role);
      return `<div class="staff-slot ${s ? '' : 'empty'}"><div class="ss-ic">${R.icon}</div><div class="grow"><div class="ss-role">${s && TL.Reunion ? TL.Reunion.roleName(S, s, role) : R.name}</div>
        ${s ? `<div class="ss-name">${esc(s.name)} ${stars(s.q)} <span class="sq-w">${ST.QWORD(s.r || 50)}</span></div>
          <div class="note" style="margin:2px 0 0">${T(s) ? `<b>${esc(T(s).n)}</b> · ` : ''}${s.age ? s.age + ' años · ' : ''}contrato: ${yrs(s.yrs || 1)} · ${U.money(s.wage)}/sem</div>
          <div class="note" style="margin:2px 0 0">${R.desc(s.q)}</div>`
          : `<div class="note" style="margin:2px 0 0">Vacante. ${R.desc(3).split('.')[0]}… con alguien bueno.</div>`}</div>
        ${s ? `<button class="btn sm danger" data-act="staff-fire" data-k="${role}">Despedir</button>` : ''}</div>`;
    }).join('');
    const sel = UI.staffRole || 'physio';
    const cands = ST.market(S).filter(c => c.role === sel).sort((a, b) => a.wage - b.wage);
    const chips = Object.entries(ST.ROLES).map(([k, R]) => `<button class="chip ${sel === k ? 'on' : ''}" data-act="staff-role" data-k="${k}">${R.icon} ${R.name}</button>`).join('');
    return `<div class="grid two">
      ${TL.Reunion ? `<section class="card span2" data-tour="reunion"><div class="card-head"><h2>Reunión técnica</h2><span class="muted">Esta semana</span></div><div class="reu-box">${TL.Reunion.panel(S)}</div></section>` : ''}
      ${TL.Deleg ? `<section class="card span2"><div class="card-head"><h2>Quién lleva qué</h2></div>${TL.Deleg.panel(S)}</section>` : ''}
      <section class="card span2" data-tour="staff"><div class="card-head"><h2>Tu cuerpo técnico</h2><span class="muted">${U.money(ST.weeklyCost(S))}/sem</span></div><div class="staff-list">${cards}</div></section>
      <section class="card span2" data-tour="contratar"><div class="card-head"><h2>Contratar</h2><span class="muted">Nuevos candidatos cada 6 jornadas</span></div>
        <div class="chips" style="margin-bottom:8px">${chips}</div>
        ${cands.length ? cands.map(c => `<div class="staff-cand p-${c.prof}"><div class="grow"><b>${esc(c.name)}</b> <span class="note">${c.age} años</span>
          <div><span class="sc-prof">${esc(ST.PROFILES[c.prof].n)}</span> ${stars(c.q)} <span class="sq-w">${ST.QWORD(c.r)}</span></div>
          <div class="note"><b>${esc(ST.TRAITS[c.tr].n)}</b>: ${esc(ST.TRAITS[c.tr].d)} · pide ${c.yrs > 1 ? c.yrs + ' temporadas' : '1 temporada'}</div></div>
          <div class="sc-buy"><span class="num">${U.money(c.wage)}/sem</span>
            <button class="btn sm primary" data-act="staff-hire" data-id="${c.id}" data-m="accept">Contratar</button>
            <button class="btn sm ghost" data-act="staff-hire" data-id="${c.id}" data-m="haggle" title="Puede aceptar una rebaja… u ofenderse">Regatear</button>
            <button class="btn sm ghost" data-act="staff-hire" data-id="${c.id}" data-m="raise" title="Pagas un 15 % más y llega encantado">Pagar más</button></div></div>`).join('') : '<div class="empty">No quedan candidatos para este puesto. Vuelve en unas jornadas.</div>'}
        <p class="note mt">La calidad se paga: una promesa sale barata y mejora con los años; una estrella cuesta un dineral. Despedir a alguien cuesta lo que le queda de contrato. Al acabar el contrato te pedirá renovar según lo que valga entonces, y si es muy bueno otros clubes intentarán llevárselo.</p></section></div>`;
  }
  /** «Ojeadores juveniles»: qué línea necesitas para el próximo verano. */
  function lineaCard(S) {
    if (!TL.Oficio || S.mode === 'tour' || !TL.Manager.lvl(S, 'can1')) return '';
    const v = TL.Oficio.st(S).linea, N = ['Portería', 'Defensa', 'Medio', 'Ataque'];
    return `<section class="card mt"><div class="card-head"><h2>¿Qué te hace falta?</h2></div>
      <div class="seg" role="radiogroup" aria-label="Línea para el próximo verano">${N.map((t, i) => `<button role="radio" aria-checked="${v === i}" class="${v === i ? 'on' : ''}" data-act="of-linea" data-v="${i}">${t}</button>`).join('')}</div>
      <p class="note mt">${v == null ? `Elige una línea: ${fem(S) ? 'la mejor canterana' : 'el mejor canterano'} del próximo verano llegará para ese puesto.` : `${fem(S) ? 'La mejor canterana' : 'El mejor canterano'} del próximo verano llegará para ${['la portería', 'la defensa', 'el medio campo', 'el ataque'][v]}. Puedes cambiar de idea hasta entonces.`}</p></section>`;
  }
  /** La liga del filial: categoría, puesto, resultados, clasificación y sus goleadores. */
  function filialLeague(S) {
    const AC = TL.Academy, lg = AC.lg && AC.lg(S);
    if (!lg) return '<section class="card mt" data-tour="filial"><div class="card-head"><h2>Liga del filial</h2></div><p class="note">El filial empieza a competir en la primera jornada.</p></section>';
    const T = AC.table(S), n = T.length, pos = T.findIndex(r => r.me) + 1, me = T[pos - 1];
    const lr = lg.lastRes, nx0 = lg.fx[S.week] && lg.fx[S.week].find(m => lg.teams[m[0]].me || lg.teams[m[1]].me);
    const rest = nx0 && (lg.teams[nx0[0]].bye || lg.teams[nx0[1]].bye), nx = rest ? null : nx0;
    const around = T.map((r, i) => ({ r, i })).filter(({ i }) => i < 3 || Math.abs(i - (pos - 1)) <= 2 || i >= n - 2);
    let last = -1;
    const rows = around.map(({ r, i }) => { const gap = last >= 0 && i - last > 1 ? '<tr class="gap"><td colspan="5">…</td></tr>' : ''; last = i;
      const zone = lg.name ? '' : i < 2 && lg.div > 0 ? 'up' : i >= n - 3 && lg.div < 2 ? 'dn' : '';
      return `${gap}<tr class="${r.me ? 'me' : ''} ${zone}"><td>${i + 1}</td><td class="l">${esc(r.n)}</td><td>${r.pj}</td><td>${r.gf - r.gc > 0 ? '+' : ''}${r.gf - r.gc}</td><td><b>${r.pts}</b></td></tr>`; }).join('');
    const sc = Object.entries(lg.st).filter(([id]) => S.players[id] && S.players[id].res).map(([id, st]) => ({ p: S.players[id], st })).sort((a, b) => b.st[1] - a.st[1] || b.st[3] / b.st[0] - a.st[3] / a.st[0]).slice(0, 6);
    return `<section class="card mt fil-lg" data-tour="filial"><div class="card-head"><h2>🏟️ ${esc(AC.lgName(lg))}</h2><span class="muted">${pos}º de ${n} · ${me ? me.pts : 0} pts</span></div>
      <div class="fil-strip">${lr ? `<div><small>Último</small><b>${lr.home ? 'vs' : 'en'} ${esc(lr.opp)}</b><span class="fil-res ${lr.gf > lr.ga ? 'w' : lr.gf < lr.ga ? 'l' : 'd'}">${lr.gf}-${lr.ga}</span></div>` : ''}
        ${rest ? '<div><small>Próximo</small><b>Jornada de descanso</b></div>' : ''}${nx ? `<div><small>Próximo</small><b>${lg.teams[nx[0]].me ? 'vs ' + esc(lg.teams[nx[1]].n) : 'en ' + esc(lg.teams[nx[0]].n)}</b></div>` : ''}
        ${me ? `<div class="hud-form">${me.form.slice(-5).map(f => `<i class="${f}">${f}</i>`).join('')}</div>` : ''}</div>
      <table class="table fil-t"><thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="note">${lg.name ? `Juegan los filiales de los mismos clubes que tu primer equipo: si subes o bajas de división, el filial cambia de liga contigo. Cuanto más alta la división, más crecen tus ${fem(S) ? 'canteranas' : 'canteranos'}.` : `${lg.div > 0 ? 'Los 2 primeros ascienden. ' : ''}${lg.div < 2 ? 'Los 3 últimos descienden. ' : ''}Cuanto más alta la categoría, más crecen tus ${fem(S) ? 'canteranas' : 'canteranos'}.`}</p>
      ${sc.length ? `<div class="group-title">Quién está jugando</div><table class="table"><thead><tr><th class="l">Jugador</th><th>PJ</th><th>Goles</th><th>Asist.</th><th>Nota</th></tr></thead><tbody>
        ${sc.map(({ p, st }) => `<tr data-act="player" data-id="${p.id}"><td class="l">${esc(p.short)} <small class="muted">${esc(F.POS_ES ? F.POS_ES[p.pos] : p.pos)}</small></td><td>${st[0]}</td><td>${st[1]}</td><td>${st[2]}</td><td>${d1(st[3] / Math.max(1, st[0]))}</td></tr>`).join('')}</tbody></table>` : ''}</section>`;
  }
  A['staff-role'] = el => { UI.staffRole = el.dataset.k; UI.refresh(); };
  /** Presentación de un técnico nuevo: unas palabras, con su voz (fija según su nombre; las técnicas, más aguda). */
  function presentStaff(S, c) {
    const R = TL.Staff.ROLES[c.role], fem = /^(Elena|Carmen|Lucía|Marta|Sara|Ana|Inés|Julia|Nuria|Paula)\b/.test(c.name);
    const a = (m, f) => (fem ? f : m), club = S.clubs[S.user].name;
    const Q = {
      physio: ['Aquí no se lesiona nadie sin pasar antes por mi camilla.', 'Prevenir es mejor que curar. Empezamos mañana con estiramientos.'],
      fitness: ['Vais a correr como nunca. Y me lo vais a agradecer en el minuto noventa.', 'Pretemporada todo el año, míster. Confía en mí.'],
      coach: ['Los chavales tienen talento. Mi trabajo es que lo saquen.', 'Cada entrenamiento cuenta. Vamos a mejorar uno a uno.'],
      assistant: [`Estaré a tu lado en cada partido, míster. Lo que necesites.`, 'Un vestuario unido gana partidos. De eso me encargo yo.'],
      gk: [S.gender === 'F' ? 'Las porteras son otra raza. Yo hablo su idioma.' : 'Los porteros son otra raza. Yo hablo su idioma.', 'Paradas, salidas y juego con el pie. Vamos a trabajarlo todo.'],
      youth: ['En la cantera está el futuro del club. Vamos a cuidarla.', 'Dame tiempo y te traigo cracks de la casa.'],
      scout: ['Tengo ojos en medio mundo. Si hay un diamante, lo encontraremos.', `Encantad${a('o', 'a')} de estar aquí. Ya tengo una lista de nombres para enseñarte.`]
    }[c.role] || [`Encantad${a('o', 'a')} de llegar al ${club}. Vamos a trabajar.`];
    const q = Q[c.name.length % Q.length];
    sheet(sheetHead(R.icon + ' ' + R.name) + `<div class="office"><div class="office-head">${TL.Gente ? TL.Gente.face(TL.Gente.other({ name: c.name, g: fem ? 'F' : 'M' }), 'talk') : ''}<p style="margin:0;line-height:1.45"><b>${esc(c.name)}</b> se incorpora al cuerpo técnico y saluda:</p></div>
      <p class="sign-quote">«${esc(q)}»</p>
      <div class="btn-row mt"><button class="btn primary" data-act="close-sheet">¡Bienvenid${a('o', 'a')}!</button></div></div>`);
    let h = 0; for (const ch of c.name) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    speakEl(document.querySelector('.sheet .sign-quote'), { seed: h, fem }, 450);
  }
  A['staff-hire'] = el => {
    const c = (TL.Staff.market(G.S) || []).find(x => x.id === el.dataset.id);
    const r = TL.Staff.hire(G.S, el.dataset.id, el.dataset.m); toast(r.msg, !r.ok);
    if (r.gone) { G.save(); UI.refresh(); }
    if (r.ok) { TL.SFX.success(); TL.FX.sparkle(el); G.save(); UI.refresh(); if (c) setTimeout(() => presentStaff(G.S, c), 600); }
  };
  A['staff-fire'] = el => confirmBox(`¿Despedir al ${TL.Staff.ROLES[el.dataset.k].name.toLowerCase()}?`, `Tendrás que pagar ${U.money(TL.Staff.severance(TL.Staff.of(G.S, el.dataset.k)))} de indemnización (lo que le queda de contrato).`, 'Despedir', () => { const r = TL.Staff.fire(G.S, el.dataset.k); toast(r.msg, !r.ok); G.save(); UI.refresh(); }, true);

  function clubSummary(S) {
    const c = S.clubs[S.user];
    const bill = W.wageBill(S, S.user);
    const fin = S.fin;
    const inc = fin.tickets + fin.tv + fin.sponsors + fin.merch + fin.tour + fin.prizes + fin.sales + (fin.commercial || 0)
      + (fin.socios || 0) + (fin.vip || 0) + (fin.bar || 0) + (fin.museo || 0) + Math.max(0, fin.tiendas || 0) + (fin.formacion || 0) + (fin.terrenos || 0) + (fin.fondo || 0) + (fin.raro || 0) + (fin.junta || 0) + (fin.internas || 0) + (fin.imagen || 0);
    const exp = fin.wages + fin.buys + fin.loans + fin.marketing + fin.fines + fin.other + (fin.staff || 0) + Math.max(0, -(fin.tiendas || 0)) + (fin.negro || 0) + (fin.plazos || 0) + (fin.ciudad || 0) + (fin.primas || 0);
    const line = (k, v, cls) => `<tr><td class="l" style="text-align:left;width:75%">${k}</td><td class="${cls || ''}">${U.money(v)}</td></tr>`;
    const total = U.sum(W.squad(S, S.user), p => W.value(S, p));
    const debt = TL.Commerce.debt(S);
    const hist = S.history.length ? `<table class="table"><thead><tr><th class="l" style="text-align:left">Temp.</th><th class="l">Club</th><th>Pos</th><th class="hide-m l">${fem(S) ? 'Máx. goleadora' : 'Máx. goleador'}</th></tr></thead><tbody>
      ${S.history.map(h => `<tr><td class="l" style="text-align:left">${U.seasonLabel(h.season)}</td><td class="l ellipsis" style="max-width:140px">${esc(h.club)}</td>
        <td><b>${h.pos}º</b>/${h.n} ${h.moved === 'up' ? '<span class="pos-ok">↑</span>' : h.moved === 'down' ? '<span class="neg">↓</span>' : ''}</td><td class="hide-m l">${esc(h.top)}</td></tr>`).join('')}
      </tbody></table>` : '<div class="empty">Tu primera temporada aún está en juego.</div>';
    const R = TL.News.risk(S);
    // Cómo de revuelto está el ambiente alrededor del club: palabras, no probabilidades
    const riskW = v => (v < 0.12 ? ['Muy tranquilo', 'ok'] : v < 0.3 ? ['Tranquilo', 'ok'] : v < 0.55 ? ['Con ruido', 'mid'] : v < 0.8 ? ['Revuelto', 'low'] : ['Muy revuelto', 'low']);
    const riskK = (t, v) => { const [w, c] = riskW(v); return `<div class="kpi"><div class="k">${t}</div><div class="v feel ${c}">${w}</div></div>`; };
    return `<div class="grid two">
      ${moneyCharts(S)}
      <section class="card span2"><div class="card-head"><h2>Finanzas</h2><span class="muted">Temporada ${U.seasonLabel(S.season)}</span></div>
        <div class="kpis"><div class="kpi"><div class="k">Saldo</div><div class="v ${c.cash < 0 ? 'neg' : ''}">${U.money(c.cash)}</div></div>
        <div class="kpi"><div class="k">Para fichajes</div><div class="v ${TL.Commerce.transferBudget(S) < 0 ? 'neg' : ''}">${U.money(TL.Commerce.transferBudget(S))}</div></div>
        <div class="kpi"><div class="k">Presup. salarial</div><div class="v">${U.money(c.wageBudget)}</div></div>
        <div class="kpi"><div class="k">Deuda</div><div class="v ${debt ? 'neg' : ''}">${U.money(debt)}</div></div></div>
        <div class="grid two mt">
          <table class="table"><thead><tr><th class="l" style="text-align:left">Ingresos</th><th></th></tr></thead><tbody>
            ${line('Socios (carnés)', fin.socios || 0)}${line('Taquilla (entradas sueltas)', fin.tickets)}${line('Palcos VIP', fin.vip || 0)}${line('Bar y restauración', fin.bar || 0)}
            ${line('Derechos de TV', fin.tv)}${line('Patrocinios', fin.sponsors)}${line('Merchandising', fin.merch)}${(fin.tiendas || 0) > 0 ? line('Tiendas por el mundo', fin.tiendas) : ''}
            ${line('Tour del estadio y museo', fin.museo || 0)}${fin.tour ? line('Gira de pretemporada', fin.tour) : ''}${line('Premios', fin.prizes)}${line(fem(S) ? 'Ventas de jugadoras' : 'Ventas de jugadores', fin.sales)}${['junta', 'internas', 'imagen'].map(k => (fin[k] ? line(TL.Commerce.FIN[k], fin[k]) : '')).join('')}${fin.formacion ? line('Derechos de formación', fin.formacion) : ''}${fin.terrenos ? line('Venta de terrenos', fin.terrenos) : ''}${fin.fondo ? line('Dinero de un fondo', fin.fondo) : ''}${fin.raro ? line('Ingresos sin explicar', fin.raro) : ''}
            <tr><td class="l" style="text-align:left"><b>Total</b></td><td><b>${U.money(inc)}</b></td></tr></tbody></table>
          <table class="table"><thead><tr><th class="l" style="text-align:left">Gastos</th><th></th></tr></thead><tbody>
            ${line('Salarios', fin.wages)}${line('Fichajes', fin.buys)}${line('Préstamos', fin.loans)}${line('Marketing', fin.marketing)}
            ${line('Multas', fin.fines)}${line('Rescisiones y obras', fin.other)}${fin.staff ? line('Cuerpo técnico', fin.staff) : ''}${(fin.tiendas || 0) < 0 ? line('Tiendas por el mundo (pérdidas)', -fin.tiendas) : ''}${['plazos', 'ciudad', 'primas'].map(k => (fin[k] ? line(TL.Commerce.FIN[k], fin[k]) : '')).join('')}${fin.negro ? line('Sin factura', fin.negro) : ''}
            <tr><td class="l" style="text-align:left"><b>Balance</b></td><td class="${inc - exp < 0 ? 'neg' : 'pos-ok'}"><b>${U.money(inc - exp)}</b></td></tr></tbody></table>
        </div><p class="note mt">Valor de la plantilla: ${U.money(total)}. Gestiona socios, patrocinios, marketing, entradas y préstamos en Comercial, y las tiendas por el mundo en Tiendas.</p></section>
      ${budgetCard(S)}
      <section class="card"><div class="card-head"><h2>Estadio</h2><button class="link" data-act="rename-stadium">Renombrar</button></div>
        <div style="font-weight:700;font-size:17px">${esc(c.stadium)}</div>
        <div class="info mt"><div><div class="k">Aforo</div><div class="v">${U.num(c.capacity)}</div></div>
        <div><div class="k">Entrada media</div><div class="v">€${Math.round(TL.Commerce.avgPrice(S) * S.com.ticketMult)}</div></div>
        <div><div class="k">Última asistencia</div><div class="v">${S.lastAttendance ? U.num(S.lastAttendance) : '—'}</div></div></div></section>
      <section class="card"><div class="card-head"><h2>Directiva</h2><span class="feel ${TL.Feel.board(S.board.conf).cls}">${TL.Feel.board(S.board.conf).word}</span></div>
        <div style="font-weight:700;font-size:16px">${esc(S.board.text)}</div>
        <div class="bar mt ${S.board.conf < 30 ? 'bad' : S.board.conf < 50 ? 'warn' : ''}"><i style="width:${S.board.conf}%"></i></div>
        ${TL.Eco ? TL.Eco.planLine(S) : ''}
        <p class="note mt">Si la directiva pierde la confianza en ti, o llega muy tocada al final de la temporada, te destituirá. Los escándalos, la deuda y las derrotas la erosionan.</p></section>
      <section class="card span2"><div class="card-head"><h2>Ambiente alrededor del club</h2><span class="muted">esta temporada</span></div>
        <div class="kpis">${riskK('Vestuario y prensa', R.any)}${riskK('Líos graves', R.anyGrave * 2.5)}${riskK('Tu grada', R.match.crowd)}</div>
        <p class="note mt">Cuanto más revuelto, más fácil que salte una polémica. Lo calma un vestuario contento.</p></section>
      <section class="card span2"><div class="card-head"><h2>Historial</h2></div>${hist}</section>
      <section class="card span2"><div class="card-head"><h2>Partida</h2></div>
        <div class="btn-grid"><button class="btn" data-act="save">💾 Guardar</button><button class="btn" data-act="export">📤 Exportar</button>
        <button class="btn" data-act="import">📥 Importar</button><button class="btn" data-act="tutorial">🧭 Ver tutorial</button>
        <button class="btn" data-act="school">🎓 Escuela del Profe</button>
        <button class="btn" data-act="face-edit">🙂 Tu cara de mánager</button>
        <button class="btn danger" data-act="quit">Nueva partida</button></div>
        <div class="title-toggles" style="justify-content:flex-start;margin-top:10px">
          <button data-act="opt-music">🎵 Música: <b>${Music.on() ? 'Sí' : 'No'}</b></button>
          <button data-act="opt-sfx">🔊 Sonido: <b>${TL.SFX.on() ? 'Sí' : 'No'}</b></button>
          <button data-act="opt-balls">⚽ Balón del partido</button>
          <button data-act="opt-crt">📺 Filtro CRT: <b>${localStorage.getItem('touchline.crt') !== '0' ? 'Sí' : 'No'}</b></button>
          <button data-act="opt-campo">🏟️ Estadio dibujado: <b>${localStorage.getItem('touchline.campo') !== '0' ? 'Sí' : 'No'}</b></button>
          <button data-act="opt-mentor">${profeIc()} Consejos del Profe: <b>${TL.Mentor.on() ? 'Sí' : 'No'}</b></button>
          <button data-act="opt-gente">${TL.ic('people')} Gente del club: <b>${TL.Gente.on() ? 'Sí' : 'No'}</b></button></div>
        <div class="mt">${TL.I18N.picker()}</div>
        <p class="note mt">La partida se guarda automáticamente en este navegador tras cada jornada. Datos de ${fem(S) ? 'jugadoras' : 'jugadores'}: ${esc(S.source)}.</p></section>
    </div>`;
  }

  /** Presupuestos: base de la directiva + ampliación salarial a costa de los fichajes. */
  function budgetCard(S) {
    const CM = TL.Commerce, c = S.clubs[S.user];
    const bill = W.wageBill(S, S.user);
    const base = CM.boardWageBudget(S), shift = S.wageShift || 0, total = CM.refreshBudget(S);
    const wl = CM.weeksLeft(S);
    const steps = [0.05, 0.1, 0.25].map(k => Math.round(Math.max(base, bill) * k / 1000) * 1000);
    return `<section class="card span2" data-tour="presupuestos"><div class="card-head"><h2>Presupuestos</h2><span class="muted">${wl} semanas de temporada</span></div>
      <div class="row between"><span>Salarios actuales</span><b class="num">${U.money(bill)} / ${U.money(total)} por semana</b></div>
      <div class="bar ${bill > total ? 'bad' : bill > total * 0.95 ? 'warn' : ''}" style="margin:6px 0 10px"><i style="width:${Math.min(100, bill / Math.max(1, total) * 100)}%"></i></div>
      ${(() => { const wf = CM.weeklyFlow(S), mw = CM.moneyWord(S);
        return `<div class="row between"><span>Cada semana, de media</span><b class="num ${wf < 0 ? 'neg' : 'pos-ok'}">${wf >= 0 ? '+' : '−'}${U.money(Math.abs(wf))}</b></div>
        <div class="row between"><span>Al acabar la temporada</span><b class="num ${mw.end < 0 ? 'neg' : ''}">${U.money(mw.end)} en caja</b></div>
        <p class="note ${mw.cls === 'low' ? 'warn-note' : ''}">Lo de cada semana no cuenta los carnés, que se cobran en verano, ni los premios, que llegan al acabar la liga. Por eso la caja puede bajar casi todas las semanas y la temporada cuadrar igual. <button class="link" data-act="money">Ver el detalle</button></p>`; })()}
      <div class="info">
        <div><div class="k">Base de la directiva</div><div class="v">${U.money(base)}/sem</div></div>
        <div><div class="k">Ampliación tuya</div><div class="v">${shift ? '+' + U.money(shift) + '/sem' : '—'}</div></div>
        <div><div class="k">Libre para fichajes</div><div class="v">${U.money(CM.transferBudget(S))}</div></div></div>
      <p class="note mt">La directiva calcula el presupuesto salarial con lo que ingresa el club en una temporada (tele, patrocinios, camisetas, taquilla, carnés y premios) más una parte pequeña de los <b>ahorros</b>. <b>Libre para fichajes</b> es lo que puedes gastar sin acabar la temporada en rojo: si firmas patrocinios o vendes ${fem(S) ? 'jugadoras' : 'jugadores'}, sube; si fichas o subes sueldos, baja.</p>
      ${has(S, 'presupuestos') ? `<div class="group-title">Subir sueldos a costa del dinero de fichajes</div>
      <div class="btn-row">${steps.map(v => `<button class="btn sm" data-act="wage-shift" data-v="${shift + v}">+${U.money(v)}/sem</button>`).join('')}
        ${shift ? '<button class="btn sm ghost" data-act="wage-shift" data-v="0">Quitar ampliación</button>' : ''}</div>
      <p class="note">Cada ${U.money(steps[0])}/sem de ampliación reserva ${U.money(steps[0] * wl)} del dinero de fichajes hasta final de temporada.</p>` : `<p class="note">🔒 Ampliar el presupuesto a costa de los fichajes llega ${esc(TL.Unlock.whenTxt(S, 'presupuestos'))}.</p>`}</section>`;
  }
  A['wage-shift'] = el => {
    const r = TL.Commerce.setWageShift(G.S, +el.dataset.v);
    toast(r.msg, !r.ok);
    if (r.ok) { TL.SFX.coin(); G.save(); }
    UI.refresh();
  };

  // ------------------------------------------------------------ Comercial
  /** Socios y día de partido: carné, cuánta gente viene, entradas sueltas, palcos, bar y tour del estadio. */
  function sociosCard(S) {
    const CM = TL.Commerce, com = S.com, c = S.clubs[S.user];
    const soc = CM.sociosNow(S), md = CM.matchday(S, null, 1), cm = Math.round((com.carne || 1) * 100);
    const target = CM.sociosTarget(S), next = CM.carnet(S), q = CM.vipQuote(S);
    return `<section class="card span2" data-tour="socios"><div class="card-head"><h2>Socios</h2><span class="muted">${U.num(soc)} de ${U.num(c.capacity)} localidades</span></div>
      <div class="bar"><i style="width:${Math.min(100, soc / c.capacity * 100)}%"></i></div>
      <div class="info mt"><div><div class="k">Carné esta temporada</div><div class="v">${U.money(com.carnetPaid || next)}</div></div>
        <div><div class="k">Cobrado en carnés</div><div class="v">${U.money(S.fin.socios || 0)}</div></div>
        <div><div class="k">Cada partido en casa</div><div class="v">${U.money(md.tickets + md.vip + md.bar)}</div></div></div>
      <div class="group-title">Precio del carné la próxima temporada <b class="num">${cm}%</b></div>
      <input type="range" min="60" max="160" step="5" value="${cm}" data-change="carne" aria-label="Precio del carné">
      <p class="note">Carné a <b>${U.money(next)}</b>: unos ${U.num(target)} querrían ser socios (${U.money(target * next)} en verano). Más caro, menos socios; más barato, más gente fija en la grada y más dinero seguro aunque el equipo vaya mal. Se cobra en la campaña de abonados de cada verano.</p>
      <div class="group-title">Un partido en casa</div>
      <p class="note">Unas ${U.num(Math.round(md.att))} personas, ${U.num(Math.round(md.socios * 0.88))} de ellas socios. Entradas sueltas ${U.money(md.tickets)} · palcos VIP ${U.money(md.vip)} (${U.num(CM.vipSeats(S))} plazas) · bar y restauración ${U.money(md.bar)}. Fuera de los partidos, el tour del estadio y el museo dejan ${U.money(CM.tourWeekly(S))} a la semana${CM.titles(S) ? ' (más con cada título)' : ''}. En copa y en Europa la entrada es más cara.</p>
      ${!has(S, 'estadio') ? '' : com.vipWork ? `<p class="note ok">Obras de los palcos: faltan ${com.vipWork.weeksLeft} semanas.</p>` : q ? `<div class="offer"><div class="grow"><b>Ampliar la zona VIP</b><div class="note">+${U.num(q.seats)} plazas, ${q.weeks} semanas de obras. ${gainTxt(CM.worksGain(S, 0, q.lv, q.cost))}</div></div><button class="btn sm" data-act="vip-up">${U.money(q.cost)}</button></div>` : '<p class="note">La zona VIP ya está al máximo.</p>'}</section>`;
  }
  C.carne = el => { TL.Commerce.setCarne(G.S, +el.value / 100); G.save(); UI.refresh(); };
  A['vip-up'] = () => { const r = TL.Commerce.upgradeVip(G.S); toast(r.msg, !r.ok); if (r.ok) TL.SFX.coin(); G.save(); UI.refresh(); };
  /** Cuánta gente viene y cuánto dejan las entradas sueltas con el precio puesto, y con el normal. */
  function gateTxt(S) {
    const CM = TL.Commerce, com = S.com, t = com.ticketMult, d = CM.matchday(S, null, 1);
    com.ticketMult = 1; const n = CM.matchday(S, null, 1); com.ticketMult = t;
    const a = `Cada partido, unas ${U.num(Math.round(d.att / 10) * 10)} personas y <b>${U.money(d.tickets)}</b> en entradas sueltas.`;
    return Math.abs(t - 1) < 0.01 ? a : `${a} Al precio normal serían ${U.num(Math.round(n.att / 10) * 10)} y ${U.money(n.tickets)}.`;
  }
  /** Lo que da una obra del estadio y cuándo se paga. */
  const gainTxt = g => (g.eur > 0 ? `${g.ppl > 0 ? `Unas ${U.num(Math.round(g.ppl / 10) * 10)} personas más por partido y ` : ''}<b>${U.money(g.eur)}</b> más por temporada. ${g.txt}` : 'Ahora mismo no la llenarías: no daría ni un euro más.');
  function clubCommercial(S) {
    const CM = TL.Commerce, com = S.com, c = S.clubs[S.user];
    const est = CM.estimate(S);
    const freeC = CM.freeCamp(S), cash = c.cash;
    const camps = CM.CAMPAIGNS.map(k => {
      const active = com.campaigns.find(x => x.id === k.id), used = k.once && (com.camp1 || {})[k.id] === S.season;
      const off = active || used || (k.preseason && (S.week > 0 || com.tour === S.season)), cost = CM.campaignCost(S, k), e = CM.campaignEst(S, k);
      const bits = [e.socios ? `${U.num(e.socios)} socios nuevos` : '', e.gate ? `${U.num(e.gate)} personas más por partido` : '', e.fans ? `${U.num(e.fans)} aficionados más` : '', e.eur ? U.money(e.eur) : ''].filter(Boolean);
      const now = active && active.cost != null ? [active.eur >= 500 ? U.money(active.eur) : '', active.fans >= 1 ? `${U.num(Math.round(active.fans))} aficionados` : ''].filter(Boolean) : [];
      return `<div class="offer camp"><span class="ob-ic">${TL.ic(k.ic)}</span><div class="grow"><b>${esc(k.name)}</b><div class="note">${esc(k.desc)}</div>
        ${active ? `<div class="note ok">En marcha: ${active.weeksLeft === 1 ? 'queda 1 semana' : `quedan ${active.weeksLeft} semanas`}.${now.length ? ` De momento ha dejado ${now.join(' y ')}.` : ''}</div>`
          : used ? '<div class="note">Hecha. La próxima, otra temporada.</div>'
          : bits.length && !(k.preseason && off) ? `<div class="camp-e">${k.preseason ? 'Ahora' : e.weeks ? `En ${e.weeks} semanas` : ''}: <b>${bits.join(' · ')}</b></div>` : ''}</div>
        <button class="btn sm" data-act="campaign" data-id="${k.id}" ${off || (!k.preseason && !freeC && cash < cost) ? 'disabled' : ''}>${k.preseason ? 'Hacer gira' : freeC ? 'Gratis' : U.money(cost)}</button></div>`;
    }).join('');
    const tm = Math.round(com.ticketMult * 100);
    const debt = CM.debt(S), maxD = CM.maxDebt(S);
    UI.loan = UI.loan || { pct: 0.25, seasons: 2 };
    const amount = F.roundMoney(Math.max(0, maxD - debt) * UI.loan.pct);
    const q = amount > 0 ? CM.loanQuote(S, amount, UI.loan.seasons) : null;
    const loans = com.loans.map(l => `<div class="offer"><div class="grow"><b>Préstamo de ${U.money(l.principal)}</b>
      <div class="note">Pendiente ${U.money(l.balance)}: ${U.money(l.weekly)} cada semana, ${l.weeksLeft} semanas más${l.rate ? '' : '. Sin intereses'}</div></div>
      <button class="btn sm" data-act="repay" data-id="${l.id}">Cancelar</button></div>`).join('');
    const exp = CM.expansionOptions(S);
    return `<div class="grid two">
      <section class="card span2"><div class="card-head"><h2>Afición e ingresos</h2><span class="muted">estimación semanal</span></div>
        <div class="kpis"><div class="kpi"><div class="k">Aficionados</div><div class="v">${U.num(com.fans)}</div></div>
        <div class="kpi"><div class="k">TV</div><div class="v">${U.money(est.tv)}</div></div>
        <div class="kpi"><div class="k">Patrocinios</div><div class="v">${U.money(est.spons)}</div></div>
        <div class="kpi"><div class="k">Merchandising</div><div class="v">${U.money(est.merch)}</div></div></div>
        <p class="note mt">${(() => { const f = CM.fansWorth(S); return `Mil aficionados más son ${f.socios ? `unos ${U.num(f.socios)} socios nuevos y ` : ''}<b>${U.money(f.eur)}</b> al año${f.socios ? '' : '. Ya no caben más socios en el estadio'}.`; })()} Llegan con las victorias, los fichajes estrella y las campañas; se van con las derrotas, las entradas caras y los escándalos.</p></section>
      ${has(S, 'taquilla') ? sociosCard(S) : ''}
      ${TL.Deleg ? `<div class="span2">${TL.Deleg.one(S, 'spn')}</div>` : ''}${TL.Sponsors.card(S)}
      ${has(S, 'taquilla') ? `<section class="card" data-tour="entradas"><div class="card-head"><h2>Precio de las entradas</h2><b class="num">${tm}%</b></div>
        <input type="range" min="50" max="200" step="5" value="${tm}" data-change="ticket" aria-label="Precio de las entradas">
        ${(() => { const nh = CM.nextHome(S), ap = CM.avgPrice(S); return `<p class="note">Entrada media: <b>€${Math.round(ap * com.ticketMult)}</b>. ${gateTxt(S)}${nh ? ` Próximo partido en casa, contra ${esc(nh.name)}: <b>€${CM.matchPrice(S, nh)}</b>.` : ''}${tm > 130 ? ' A este precio la afición protesta: cada semana pierdes gente.' : ''}</p>`; })()}</section>` : ''}
      ${has(S, 'prestamos') ? `<section class="card" data-tour="prestamos"><div class="card-head"><h2>Préstamos</h2><span class="muted">Deuda ${U.money(debt)} / ${U.money(maxD)}</span></div>
        ${loans || '<p class="note">Sin préstamos activos.</p>'}
        <div class="row wrap mt" style="gap:8px">
          <select data-change="loan" data-k="pct" style="flex:1 1 140px" aria-label="Importe">${[0.1, 0.25, 0.5, 1].map(v =>
            `<option value="${v}" ${UI.loan.pct === v ? 'selected' : ''}>${U.money(F.roundMoney(Math.max(0, maxD - debt) * v))}</option>`).join('')}</select>
          <select data-change="loan" data-k="seasons" style="flex:1 1 120px" aria-label="Plazo">${[1, 2, 3, 5].map(v =>
            `<option value="${v}" ${UI.loan.seasons === v ? 'selected' : ''}>${v} temporada${v > 1 ? 's' : ''}</option>`).join('')}</select></div>
        ${q ? `<p class="note">Pagas <b>${U.money(q.weekly)}</b> cada semana durante ${q.weeks} semanas. ${q.rate ? `Acabas devolviendo ${U.money(q.total)}: ${U.money(q.total - amount)} son del banco.` : 'El club avala: ni un euro de intereses.'}</p>
          <button class="btn sm primary" data-act="loan-take">Solicitar préstamo</button>` : '<p class="note bad">Has alcanzado el límite de endeudamiento.</p>'}</section>` : ''}
      ${has(S, 'marketing') ? `<section class="card span2" data-tour="marketing"><div class="card-head"><h2>Marketing</h2></div>${camps}</section>` : ''}
      ${has(S, 'estadio') ? `<section class="card span2" data-tour="estadio"><div class="card-head"><h2>Ampliar el estadio</h2><span class="muted">${U.num(c.capacity)} localidades</span></div>
        ${com.expansion ? `<p class="note ok">Obras en marcha: +${U.num(com.expansion.seats)} localidades, faltan ${com.expansion.weeksLeft} semanas.</p>` :
          exp.map((o, i) => `<div class="offer"><div class="grow"><b>+${U.num(o.seats)} localidades</b><div class="note">${o.weeks} semanas de obras. ${gainTxt(CM.worksGain(S, o.seats, null, o.cost))}</div></div>
          <button class="btn sm" data-act="expand" data-i="${i}">${U.money(o.cost)}</button></div>`).join('') || '<p class="note">El estadio ya está en su capacidad máxima.</p>'}</section>` : ''}
      ${soonCard(S, ['taquilla', 'marketing', 'prestamos', 'estadio'])}
    </div>`;
  }
  /** Lo que aún no está disponible en esta pantalla, y cuándo llega (con palabras). */
  function soonCard(S, ids) {
    const L = ids.filter(id => !has(S, id));
    if (!L.length || !TL.Unlock) return '';
    return `<section class="card span2 soon-card"><div class="card-head"><h2>Próximamente</h2></div>
      ${L.map(id => `<div class="soon-row"><span>🔒</span><b>${esc(TL.Unlock.FEAT[id].n)}</b><small>${esc(TL.Unlock.whenTxt(S, id))}</small></div>`).join('')}</section>`;
  }
  A.sponsor = el => {
    const r = TL.Commerce.signSponsor(G.S, el.dataset.slot, +el.dataset.i);
    toast(r.msg, !r.ok);
    if (r.ok) { TL.FX.coins(el); TL.SFX.coin(); }
    G.save(); UI.refresh();
  };
  A.campaign = el => {
    const r = TL.Commerce.launch(G.S, el.dataset.id);
    toast(r.msg, !r.ok);
    if (r.ok) { TL.FX.coins(el); TL.SFX.coin(); }
    G.save(); UI.refresh();
  };
  A.repay = el => { const r = TL.Commerce.repayLoan(G.S, +el.dataset.id); toast(r.msg, !r.ok); G.save(); UI.refresh(); };
  A.expand = el => {
    const o = TL.Commerce.expansionOptions(G.S)[+el.dataset.i];
    confirmBox('Ampliar estadio', `¿Invertir ${U.money(o.cost)} en ${U.num(o.seats)} nuevas localidades?`, 'Iniciar obras', () => {
      const r = TL.Commerce.expand(G.S, +el.dataset.i); toast(r.msg, !r.ok); G.save(); UI.refresh();
    });
  };
  A['loan-take'] = () => {
    const S = G.S, CM = TL.Commerce;
    const amount = F.roundMoney(Math.max(0, CM.maxDebt(S) - CM.debt(S)) * UI.loan.pct);
    const q = CM.loanQuote(S, amount, UI.loan.seasons);
    confirmBox('Pedir préstamo', `Recibirás ${U.money(amount)} y pagarás ${U.money(q.weekly)} cada semana durante ${q.weeks} semanas (total ${U.money(q.total)}).`, 'Firmar', () => {
      const r = CM.takeLoan(S, amount, UI.loan.seasons); toast(r.msg, !r.ok); G.save(); UI.refresh();
    });
  };
  C.loan = el => { UI.loan[el.dataset.k] = +el.value; UI.refresh(); };
  C.ticket = el => { G.S.com.ticketMult = +el.value / 100; G.save(); UI.refresh(); };

  // ------------------------------------------------------------ Mánager
  function clubManager(S) { return (TL.Prensa && TL.Prensa.vitrinaCard ? TL.Prensa.vitrinaCard(S) : '') + TL.SkillTree.html(S); }   // arriba, la vitrina de prensa
  A.skill = el => {
    const r = TL.SkillTree.learn(G.S, el.dataset.id);
    toast(r.ok ? (r.revealed && r.revealed.length ? `${r.msg} · Se abre: ${r.revealed.join(', ')}` : r.msg) : r.reason, !r.ok);
    if (r.ok) { TL.FX.sparkle(el); TL.SFX.levelUp(); }
    G.save(); UI.refresh();
  };

  A.save = () => { const ok = G.save(); toast(ok ? 'Partida guardada' : 'No se pudo guardar (almacenamiento lleno)', !ok); };
  A.export = () => {
    const blob = new Blob([G.exportSave()], { type: 'application/json' });
    const a = document.createElement('a');
    const S = G.S;
    a.href = URL.createObjectURL(blob);
    a.download = `touchline-${U.clubCode(S.clubs[S.user].name)}-${S.season}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  A.import = () => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = async () => {
      const f = inp.files[0];
      if (!f) return;
      try {
        await G.importSave(await f.text());
        UI.tab = 'home';
        renderShell(); render();
        toast('Partida importada');
      } catch (e) { toast(e.message || 'Archivo no válido', true); }
    };
    inp.click();
  };
  A.quit = () => confirmBox('Nueva partida', 'Se borrará la partida guardada en este navegador. ¿Seguro?', 'Borrar y empezar', () => {
    G.wipe(); UI.tab = 'home'; renderTitle();
  }, true);
  A['rename-stadium'] = () => {
    const c = G.S.clubs[G.S.user];
    sheet(sheetHead('Renombrar estadio') + `<input id="stadium-name" maxlength="40" value="${esc(c.stadium)}" aria-label="Nombre del estadio">
      <div class="btn-row mt"><button class="btn" data-act="close-sheet">Cancelar</button><button class="btn primary" data-act="rename-ok">Guardar</button></div>`);
  };
  A['rename-ok'] = () => {
    const v = document.getElementById('stadium-name').value.trim();
    if (v) { G.S.clubs[G.S.user].stadium = v; G.save(); }
    closeSheet(); UI.refresh();
  };

  // ------------------------------------------------------------ Ficha de jugador
  function openPlayer(id) {
    const S = G.S;
    const p = S.players[id];
    if (!p) return;
    const mine = p.club === S.user, free = p.club === -1, retired = p.club === -2;
    const club = p.club >= 0 ? S.clubs[p.club] : null;
    const labels = p.pos === 'GK' ? F.CARD_LABELS_GK : F.CARD_LABELS;
    // Recién llegado: al abrir su ficha desde la plantilla deja de brillar
    if (mine && UI.tab === 'squad' && TL.Locker && TL.Locker.seenNew && S.lk && S.lk.nw && S.lk.nw[id]) {
      TL.Locker.seenNew(S, id);
      document.querySelectorAll(`.prow.is-new[data-id="${id}"]`).forEach(el => { el.classList.remove('is-new'); const t = el.querySelector('.tag.new'); if (t) t.remove(); });
      G.save();
    }
    const stats6 = p.st.map((v, i) => `<div class="stat"><div class="k">${labels[i]} <b>${v}</b></div>
      <div class="bar"><i style="width:${v}%;background-color:${v >= 80 ? 'var(--manzana-g)' : v >= 65 ? 'var(--limon-g)' : 'var(--fresa-g)'}"></i></div></div>`).join('');
    const pot = TL.Feel.potential(S, p);
    const status = p.inj > 0 ? `${fem(S) ? 'Lesionada' : 'Lesionado'} (${p.inj} sem)` : p.sus > 0 ? `${fem(S) ? 'Sancionada' : 'Sancionado'} (${p.sus})` : 'Disponible';
    const st = S.stats[id];
    const season = st ? `<div class="group-title">Esta temporada</div><div class="info"><div><div class="k">Partidos</div><div class="v">${st[0]}</div></div>
      <div><div class="k">Goles</div><div class="v">${st[1]}</div></div><div><div class="k">Asistencias</div><div class="v">${st[2]}</div></div>
      <div><div class="k">Nota media</div><div class="v">${(st[3] / st[0]).toFixed(2)}</div></div><div><div class="k">MVP</div><div class="v">${st[6]}</div></div>
      <div><div class="k">Tarjetas</div><div class="v">🟨 ${st[4]} · 🟥 ${st[5]}</div></div>
      <div><div class="k">Faltas</div><div class="v">${st[7] || 0}</div></div><div><div class="k">Ciclo amarillas</div><div class="v">${st[4] % TL.Engine.yellowCycle(S, p.club)}/${TL.Engine.yellowCycle(S, p.club)}</div></div></div>` : '';
    const head = `<div class="sheet-head" style="margin-bottom:6px"><div class="grow"></div><button class="icon-btn" data-act="close-sheet" aria-label="Cerrar">${icon('close')}</button></div>
      <div class="phead" style="${p.club >= 0 ? duelVars(S.clubs[p.club], S.clubs[p.club]) : ''}">${pgf(p, 'lg')}<div class="big-ovr ovr ${ovrCls(p.ovr)}">${p.ovr}<small>${F.POS_ES[p.pos]}</small></div>
      <div class="grow"><h2>${esc(p.name)}</h2>
        <div class="note" style="margin-top:4px">${flag(S, p)} ${esc(S.nations[p.nat][0])} · ${p.age} años · ${p.alt.length ? 'También ' + p.alt.map(a => F.POS_ES[a]).join(', ') : 'Sin posición secundaria'}</div>
        <div class="row" style="margin-top:6px;gap:6px">${club ? crest(club, 'sm') + `<span style="font-weight:600">${esc(club.name)}</span>` : `<span style="font-weight:600">${clubName(S, p.club)}</span>`}${playerTags(S, p)}</div>
      </div></div>`;
    const mor = TL.Feel.morale(S, p.mor);
    const cell = (k, v, cls) => `<div class="${cls || ''}"><div class="k">${k}</div><div class="v">${v}</div></div>`;
    // Lo que importa hoy, arriba y destacado; el perfil, debajo
    const info = `<div class="group-title">Ahora mismo</div><div class="info now">
      ${cell('Estado', status, p.inj > 0 || p.sus > 0 ? 'warn' : '')}
      ${cell('Forma física', fitW(S, p.fit))}
      ${cell('Moral', `${mor[1]} <span>${mor[0]}</span>`)}
      ${cell('Contrato', free || retired ? '—' : 'Hasta ' + p.contract, mine && p.contract <= S.season + 1 ? 'warn' : '')}</div>
      ${promNote(S, p)}
      <div class="group-title">Perfil</div><div class="info">
      ${cell('Valor', U.money(W.value(S, p)))}
      ${cell('Salario', free || retired ? '—' : U.money(p.wage) + '/sem')}
      <div><div class="k">Potencial</div><div class="v" title="${pot.exact ? '' : 'Lo que calcula tu cuerpo técnico'}">${pot.txt}</div></div>
      ${cell('Pie', p.foot ? 'Diestro' : 'Zurdo')}
      ${cell('Filigranas', starsN(p.sm))}
      ${cell('Pierna mala', starsN(p.wf))}</div>`;
    const pnews = S.news.filter(n => n.pid === p.id).slice(0, 4);
    const newsBox = pnews.length ? `<div class="group-title">En la prensa</div>${pnews.map(n => newsHtml(S, { ...n, pid: -1 })).join('')}` : '';
    let actions = '';
    const loan = TL.Locker.loanOf(S, p.id);
    if (loan && loan.from === S.user) {
      actions = `<div class="group-title">Su cesión</div>${loanCard(S, loan, true)}`;
    } else if (mine) actions = ownActions(S, p);
    else if (!retired) actions = transferPanel(S, p);
    const locker = mine || (loan && loan.from === S.user) ? lockerSection(S, p) : '';
    actions = (TL.Oficio ? TL.Oficio.playerBox(S, p) : '') + locker + gearSection(S, p) + actions;
    const sh = sheet(head + playerCharts(S, p, labels, stats6) + info + season + actions + newsBox, { keepScroll: UI.nego && UI.nego.pid === id });
    if (UI.nego && UI.nego.pid === id && UI.nego.focus) {
      UI.nego.focus = false;
      const box = sh.querySelector('.nego');
      if (box) { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); box.classList.add('flash-in'); }
    }
  }
  UI.openPlayer = openPlayer;

  /** Telaraña de atributos (con su techo y con tu mejor jugador en el puesto) y evolución. */
  function playerCharts(S, p, labels, stats6) {
    const mine = p.club === S.user || (TL.Locker.loanOf(S, p.id) || {}).from === S.user;
    const est = TL.Feel.potential(S, p).mid;
    const ghost = mine && est > p.ovr ? p.st.map(v => Math.min(99, v + (est - p.ovr))) : null;
    let compare = null, cmpName = '';
    if (!mine) {
      const best = W.squad(S, S.user).filter(q => q.pos === p.pos || F.LINE[q.pos] === F.LINE[p.pos]).sort((a, b) => b.ovr - a.ovr)[0];
      if (best) { compare = best.st; cmpName = best.short; }
    }
    const legend = `<div class="ch-legend"><span><i style="background:var(--accent)"></i>${esc(p.short)}</span>${ghost ? `<span><i class="ghost"></i>Su techo (estimado)</span>` : ''}${compare ? `<span><i style="background:#8fc4ff"></i>Tu ${esc(cmpName)}</span>` : ''}</div>`;
    let prog = '';
    const ph = S.lk && S.lk.ph && S.lk.ph[p.id];
    const rh = S.lk && S.lk.rh && S.lk.rh[p.id];
    if (ph && ph.length >= 2) prog += `<div><div class="group-title">Evolución de su media</div>${TL.Charts.line([{ name: 'Media', color: 'var(--accent)', data: ph.map(x => x[2]) }], { h: 120, padL: 30, xl: ph.map(x => 'J' + (x[1] + 1)), min: Math.min(...ph.map(x => x[2])) - 2, max: Math.max(est, ...ph.map(x => x[2])) + 1 })}</div>`;
    if (rh && rh.length) prog += `<div><div class="group-title">Notas de sus últimos partidos</div>${TL.Charts.bars(rh.map((v, i) => ({ v, l: String(i + 1), cls: v >= 7.5 ? 'pos' : v < 6 ? 'neg' : 'mid', t: d1(v) })), { h: 110, padL: 30, min: 4, max: 10, fmt: v => v.toFixed(0) })}</div>`;
    return `<div class="pl-top"><div class="radar-box">${TL.Charts.radar(p.st, labels, { ghost, compare, title: 'Atributos de ' + p.name })}${legend}</div><div class="stats6">${stats6}</div></div>
      ${prog ? `<div class="chart-grid">${prog}</div>` : ''}`;
  }
  A.player = el => { UI.nego = null; openPlayer(+el.dataset.id); };

  function ownActions(S, p) {
    const open = M.windowOpen(S);
    const n = UI.nego && UI.nego.pid === p.id ? UI.nego : null;
    let renew = '';
    if (n && n.stage === 'renew') {
      const demand = M.renewDemand(S, p);
      const years = M.renewOptions(S, p);
      if (!years.length) {
        renew = `<div class="nego"><p class="note">${esc(p.short)} ya tiene contrato hasta ${p.contract}; no hace falta renovar.</p></div>`;
      } else {
        if (!years.includes(n.years)) n.years = years[Math.min(years.length - 1, 1)];
        renew = `<div class="nego"><b>Renovación</b><p class="note">${esc(p.short)} pide ${U.money(demand)}/sem (ahora ${U.money(p.wage)}).</p>
          <div class="row"><select data-change="nego-years" aria-label="Duración">${years.map(y =>
            `<option value="${y}" ${n.years === y ? 'selected' : ''}>Hasta ${M.renewEnd(S, y)} (+${y} temporada${y > 1 ? 's' : ''})</option>`).join('')}</select>
          <button class="btn primary" data-act="renew-ok" data-id="${p.id}">Firmar</button></div>
          ${n.msg ? `<p class="note ${n.ok ? 'ok' : 'bad'}">${esc(n.msg)}</p>` : ''}</div>`;
      }
    }
    const loan = TL.Locker.loanOf(S, p.id);
    if (loan && loan.to === S.user) return `<div class="nego mt"><p class="note">Llega ${fem(S) ? 'cedida' : 'cedido'} por el <b>${esc(S.clubs[loan.from].name)}</b> hasta final de temporada. No se puede vender ni renovar.</p></div>`;
    const AC = TL.Academy;
    let fil = '';
    if (AC && AC.on(S) && p.res) {
      const fem = S.gender === 'F';
      fil = `<div class="res-box mt"><b>🌱 Filial</b><span>Crece jugando cada semana, pero solo hasta cierto punto: el filial se le acaba quedando pequeño.</span>
        ${AC.atCap(p) ? '<span class="res-full">Ya ha llegado a su techo en el filial.</span>' : ''}
        <span>${fem ? 'Para pasar de ahí, súbela al primer equipo o cédela.' : 'Para pasar de ahí, súbelo al primer equipo o cédelo.'}</span>
        <span>Sube al primer equipo sí o sí a los ${AC.PROMOTE_AGE} años.</span>
        ${p.wage <= AC.RES_WAGE ? `<span>Cobra ${U.money(p.wage)}/sem hasta que le renueves.</span>` : ''}
        <button class="btn sm primary" data-act="ac-up" data-id="${p.id}">⬆️ Subir al primer equipo</button></div>`;
    } else if (AC && AC.on(S) && AC.canDemote(S, p)) {
      fil = `<button class="btn sm block mt" data-act="ac-down" data-id="${p.id}">⬇️ Bajar al filial</button>`;
    }
    const fresh = M.justArrived(S, p);
    return fil + (fresh ? `<p class="note mt">Acaba de llegar: no se puede traspasar hasta ${M.sellableWhen(S, p)}.</p>` : '') + `<div class="btn-grid mt">
      <button class="btn sm" data-act="renew" data-id="${p.id}">Renovar</button>
      ${open ? `<button class="btn sm" data-act="loan-out" data-id="${p.id}">Ceder</button>` : ''}
      ${fresh && !p.listed ? '' : `<button class="btn sm" data-act="list" data-id="${p.id}">${p.listed ? 'Quitar de venta' : 'Poner en venta'}</button>`}
      ${open && !fresh ? `<button class="btn sm" data-act="quick-sell" data-id="${p.id}">Venta rápida · ${U.money(F.roundMoney(W.value(S, p) * 0.7))}</button>` : ''}
      <button class="btn sm danger" data-act="release" data-id="${p.id}">Rescindir</button></div>${renew}`;
  }

  A['ac-up'] = el => { const S = G.S, p = S.players[+el.dataset.id], r = TL.Academy.promote(S, p); toast(r.msg, !r.ok); if (r.ok) { TL.SFX && TL.SFX.success(); G.save(); openPlayer(p.id); UI.refresh(); } };
  A['ac-down'] = el => { const S = G.S, p = S.players[+el.dataset.id], r = TL.Academy.demote(S, p); toast(r.msg, !r.ok); if (r.ok) { G.save(); openPlayer(p.id); UI.refresh(); } };

  /** Cesión: por qué su club le dejaría salir y en qué condiciones. */
  function loanBox(S, p) {
    if (p.club < 0) return '';
    const t = TL.Locker.loanTerms(S, p);
    if (!t.ok) return `<div class="nego mt loan-box"><b>Cesión</b><p class="note">${esc(t.reason)}</p></div>`;
    const pay = t.ws < 1 ? `pagas el ${Math.round(t.ws * 100)}\u00a0% de su ficha (${U.money(t.wage)}/sem)` : `pagas su ficha (${U.money(t.wage)}/sem)`;
    const open = M.windowOpen(S);
    return `<div class="nego mt loan-box"><b>Cesión hasta final de temporada</b>
      <p class="note">${esc(t.text)}</p>
      <p class="note">Sin traspaso${t.fee ? ` (solo ${U.money(t.fee)} por la cesión)` : ''}: ${pay}.</p>
      ${t.needsMinutes ? '<p class="note"><b>Su club exige que juegue:</b> si no le das minutos, se lo llevará en invierno.</p>' : ''}
      ${open ? `<button class="btn block mt" data-act="loan-in" data-id="${p.id}">🔁 ${S.gender === 'F' ? 'Pedirla cedida' : 'Pedirlo cedido'}</button>` : '<p class="note">Podrás pedir la cesión cuando abra el mercado.</p>'}</div>`;
  }

  /** Antes de ofertar: lo que dicen tus ojeadores y, con «Negociador», lo mínimo que aceptan y el sueldo que va a pedir. */
  function askTxt(S, p) {
    const g = TL.Eco ? TL.Eco.gangFee(S, p) : 0, n1 = TL.Manager.lvl(S, 'neg1');
    if (!g && !n1) return '';
    return `<p class="note sale-note">${TL.ic(g ? 'binoculars' : 'briefcase')} ${g ? `<b>Lo han encontrado tus ojeadores:</b> su club lo suelta por ${U.money(M.askingPrice(S, p, S.user))}.`.replace('Lo han', fem(S) ? 'La han' : 'Lo han').replace('lo suelta', fem(S) ? 'la suelta' : 'lo suelta') : `<b>Aceptan desde ${U.money(M.askingPrice(S, p, S.user))}.</b>`}${n1 ? ` ${esc(p.short)} pedirá ${U.money(M.wageDemand(S, p, S.user))} a la semana.` : ''}</p>`;
  }
  /** «Negociador» 2: regatear el extra que pide por cambiar de club. */
  function regateoBtn(S, p) {
    const OF = TL.Oficio;
    if (!OF || !OF.max(S, 'regateo')) return '';
    if (S.of.reg === p.id) return `<p class="note ok">${fem(S) ? 'Regateada' : 'Regateado'}: firma sin el extra.</p>`;
    const now = M.wageDemand(S, p, S.user); S.of.reg = p.id; const then = M.wageDemand(S, p, S.user); S.of.reg = null;
    if (then >= now) return '';
    return `<button class="btn sm block mt" data-act="nego-reg" data-id="${p.id}" data-eur="${(now - then) * 52}" ${OF.left(S, 'regateo') ? '' : 'disabled'}>${OF.left(S, 'regateo') ? `Regatear: ${U.money(then)} a la semana, no ${U.money(now)}` : 'Regatear: ya lo has hecho en este mercado'}</button>`;
  }
  A['nego-reg'] = el => {
    const S = G.S, p = S.players[+el.dataset.id], y = (UI.nego && UI.nego.years) || 1;
    if (!TL.Oficio.use(S, 'regateo', +el.dataset.eur * y, `${p.short} firmó sin el extra: ${U.money(+el.dataset.eur)} menos al año.`)) return;
    S.of.reg = p.id;
    if (TL.SFX && TL.SFX.success) TL.SFX.success();
    toast(`${p.short} acepta firmar sin el extra.`); G.save(); openPlayer(p.id);
  };
  function transferPanel(S, p) {
    const free = p.club === -1;
    const open = M.windowOpen(S);
    const w = M.willing(S, p, S.user);
    if (!w.ok) return `<div class="nego"><p class="note bad">${esc(w.reason)}</p></div>`;
    if (!free && !open) return `<div class="nego"><p class="note">El mercado está cerrado. Podrás negociar en la próxima ventana de fichajes.</p></div>${loanBox(S, p)}`;
    if (!free && W.squad(S, p.club).length <= 18) return `<div class="nego"><p class="note">${esc(S.clubs[p.club].name)} no vende: tiene la plantilla corta.</p></div>`;
    let n = UI.nego && UI.nego.pid === p.id ? UI.nego : null;
    if (!n) {
      n = UI.nego = { pid: p.id, stage: free ? 'contract' : 'offer', fee: free ? 0 : p.sale || (TL.Eco && TL.Eco.gangFee(S, p)) || TL.Manager.lvl(S, 'neg1') ? M.askingPrice(S, p, S.user) : F.roundMoney(W.value(S, p)), years: Math.min(3, M.maxYears(p)) };
    }
    if (n.stage === 'offer') {
      const step = F.roundMoney(Math.max(W.value(S, p) * 0.05, 10000 * S.econ.value));
      const sale = p.sale ? `<p class="note sale-note">🏷️ <b>En venta:</b> ${esc(M.SALE[p.sale.r].t)}. Su club acepta un ${Math.round(p.sale.d * 100)}\u00a0% menos: pide unos ${U.money(M.askingPrice(S, p, S.user))}.</p>` : '';
      return `<div class="nego"><div class="row between"><b>Hacer oferta</b><span class="note">Valor ${U.money(W.value(S, p))}</span></div>${sale}${askTxt(S, p)}
        <div class="stepper mt"><button class="btn" data-act="fee" data-d="${-step}" aria-label="Bajar">−</button>
        <input class="num" value="${U.money(n.fee)}" readonly aria-label="Oferta"><button class="btn" data-act="fee" data-d="${step}" aria-label="Subir">+</button></div>
        <button class="btn primary block mt" data-act="bid" data-id="${p.id}">Ofertar ${U.money(n.fee)}</button>
        ${n.msg ? `<p class="note ${n.ok ? 'ok' : 'bad'}">${esc(n.msg)}</p>` : ''}</div>${loanBox(S, p)}`;
    }
    const wage = M.wageDemand(S, p, S.user);
    const EC = TL.Eco, q = EC && EC.canPlazos(S) && n.fee > 0 && n.pl > 1 ? EC.plazos(S, n.fee)[n.pl - 1] : null;   // a plazos: ahora solo cuenta el primer pago
    const bonus = M.signingBonus(S, p), pay = (q ? q.now : n.fee || 0) + bonus;
    const err = M.canAfford(S, pay, wage) || (q ? EC.fia(S, q) : '');
    // Cómo quedan las cuentas con su sueldo: si pasas a perder dinero cada semana, se dice antes de firmar
    const endNow = TL.Commerce.seasonEnd(S), endWith = TL.Commerce.seasonEnd(S, wage, pay);
    const what = q ? 'el primer pago y ' : n.fee ? 'el traspaso y ' : bonus ? 'la prima y ' : '';
    return `<div class="nego"><b>${free ? 'Fichar agente libre' : 'Contrato'}</b>
      <p class="note">${n.fee ? `Traspaso acordado: ${U.money(n.fee)}. ` : ''}${bonus ? `Sin traspaso, pero pide una prima de fichaje de ${U.money(bonus)}: lo que no cobra ningún club se lo quiere llevar él. ` : ''}${esc(p.short)} pide ${U.money(wage)}/sem.</p>
      ${regateoBtn(S, p)}${EC ? EC.plazosHtml(S, n) : ''}
      <p class="note ${endWith < 0 ? 'warn-note' : ''}">${endWith < 0 ? `Con ${what}su sueldo, acabarías la temporada en números rojos (${U.money(endWith)}).` : `Con ${what}su sueldo, acabarías la temporada con unos ${U.money(endWith)} en caja (ahora, unos ${U.money(endNow)}).`}</p>
      <p class="note">Si firma, no se podrá traspasar hasta ${M.sellableWhen(S)}.</p>
      <div class="row"><select data-change="nego-years" aria-label="Años">${Array.from({ length: M.maxYears(p) }, (_, i) => i + 1).map(y =>
        `<option value="${y}" ${n.years === y ? 'selected' : ''}>${y} año${y > 1 ? 's' : ''} (hasta ${S.season + y})</option>`).join('')}</select>
      <button class="btn primary" data-act="sign" data-id="${p.id}" ${err ? 'disabled' : ''}>Firmar</button></div>
      ${err ? `<p class="note bad">${esc(err)}</p>` : ''}${n.msg ? `<p class="note ${n.ok ? 'ok' : 'bad'}">${esc(n.msg)}</p>` : ''}</div>`;
  }

  A.fee = el => {
    const n = UI.nego;
    if (!n) return;
    n.fee = Math.max(0, F.roundMoney(n.fee + +el.dataset.d));
    n.msg = null;
    openPlayer(n.pid);
  };
  A.bid = el => {
    const S = G.S, p = S.players[+el.dataset.id], n = UI.nego;
    const r = M.offer(S, p, n.fee);
    if (r.result === 'accept') { n.stage = 'contract'; n.msg = `${S.clubs[p.club].name} acepta la oferta. Negocia el contrato.`; n.ok = true; }
    else if (r.result === 'counter') { n.fee = r.price; n.msg = r.msg + ' Ajusta tu oferta.'; n.ok = false; }
    else if (r.result === 'closed') { n.msg = 'El mercado está cerrado.'; n.ok = false; }
    else { n.msg = r.msg; n.ok = false; }
    openPlayer(p.id);
  };
  C['nego-years'] = el => { if (UI.nego) UI.nego.years = +el.value; };
  /** Presentación de un fichaje: unas palabras del recién llegado, con su voz. */
  function welcomeQuote(S, p, loan) {
    const club = S.clubs[S.user].name, fem = S.gender === 'F', a = (m, f) => (fem ? f : m);
    const young = p.age <= 21, vet = p.age >= 31, star = p.ovr >= S.clubs[S.user].rep + 4;
    const pool = loan ? [
      `Vengo a sumar y a crecer. Gracias al ${club} por la oportunidad.`,
      'Es una cesión, pero la voy a vivir como si fuera para siempre.',
      `Quiero minutos y demostrar lo que valgo. Aquí los voy a ganar.`,
      'Me han hablado muy bien del vestuario. Tengo ganas de empezar.'
    ] : [
      `Es un orgullo vestir esta camiseta. Vengo a darlo todo por el ${club}.`,
      '¡Por fin! Llevaba semanas esperando este momento. Vamos a por todas.',
      `Hola a ${a('todos', 'todas')}. No soy de hablar mucho: prefiero que hable el campo.`,
      `La afición va a estar ${a('contenta', 'contenta')} conmigo, se lo prometo.`,
      `¿Dónde está el vestuario? Quiero conocer a mis ${a('compañeros', 'compañeras')} ya.`,
      'He venido a ganar títulos, no a pasear.',
      `Mi familia está loca de contenta. Gracias, míster, por confiar en mí.`
    ];
    if (!loan && young) pool.push(`Soy ${a('joven', 'joven')}, pero no tengo miedo a nada. Quiero aprender de ${a('los', 'las')} mayores.`, `De ${a('pequeño', 'pequeña')} soñaba con esto. Ahora toca cumplirlo.`);
    if (!loan && vet) pool.push('Me quedan años buenos y los quiero pasar aquí. Experiencia no me falta.', `Vengo a ayudar a ${a('los', 'las')} jóvenes y a ganar. Ese es el plan.`);
    if (!loan && star) pool.push(`Sé lo que se espera de mí. Estoy ${a('listo', 'lista')} para esa presión.`, 'Elegí este proyecto entre varias ofertas. No me equivoqué.');
    return pool[(p.id * 7 + S.season) % pool.length];
  }
  function presentSigning(S, p, loan) {
    const line = `«${welcomeQuote(S, p, loan)}»`;
    const quote = esc(TL.t ? TL.t(line) : line);
    const arrival = S.gender === 'F' ? 'llega cedida' : 'llega cedido';
    const title = loan ? arrival.charAt(0).toUpperCase() + arrival.slice(1) : 'Presentación';
    const so = TL.Events?.soulOf(S, p.id);
    const sh = sheet(sheetHead(title, crest(S.clubs[S.user], 'sm')) + TL.Cine.scene('firma') + `<div class="office"><div class="office-head">${pgf(p, 'talk')}${posB(p.pos)}${ovrB(p.ovr)}<p style="margin:0;line-height:1.45"><b>${esc(p.name)}</b> ${loan ? arrival : 'firma el contrato'} y dice unas palabras:</p></div>
      <p class="sign-quote sign-quote--typed" data-noi18n><span class="sign-quote-space" aria-hidden="true">${quote}</span><span class="sign-quote-line">${quote}</span></p>
      ${so ? `<div class="gear-it soul on" style="--c1:${so.def.c}"><span class="gi-ic">${soulArt(so.k, so.def.icon)}</span><span class="grow">
        <b>${esc(so.def.name)}</b><small>${loan ? `El alma viaja con ${fem(S) ? 'la jugadora' : 'el jugador'} durante la cesión.` : 'Añadida al inventario y equipada.'}</small></span></div>` : ''}
      <div class="btn-row mt"><button class="btn" data-act="player" data-id="${p.id}">Ver su ficha</button><button class="btn primary" data-act="close-sheet">¡${fem(S) ? 'Bienvenida' : 'Bienvenido'}!</button></div></div>`);
    TL.Cine.mountScene(sh);
    speakEl(sh.querySelector('.sign-quote-line'), { pid: p.id, fem: S.gender === 'F' }, 450);
  }
  A.sign = el => {
    const S = G.S, p = S.players[+el.dataset.id], n = UI.nego;
    const r = M.sign(S, p, n.fee, M.wageDemand(S, p, S.user), n.years, n.pl);
    if (r.ok) {
      G.save(); closeSheet(); toast(`¡${p.short} es ${fem(S) ? 'nueva jugadora' : 'nuevo jugador'} del club!`); UI.refresh();
      TL.FX.confetti(); TL.SFX.signing();
      setTimeout(() => presentSigning(S, p, false), 700);
    } else { n.msg = r.msg; n.ok = false; openPlayer(p.id); }
  };
  A.renew = el => {
    const p = G.S.players[+el.dataset.id];
    UI.nego = { pid: p.id, stage: 'renew', years: Math.min(3, M.maxYears(p)), focus: true };
    openPlayer(p.id);
  };
  // ------------------------------------------------------------ Renovaciones: que nadie se vaya gratis sin que lo sepas
  function expiring(S) { return W.squad(S, S.user).concat(W.reserve ? W.reserve(S) : []).filter(p => p.contract <= S.season + 1 && !TL.Locker.onLoan(S, p.id)).sort((a, b) => b.ovr - a.ovr); }

  const renewYears = (S, p) => { const ys = M.renewOptions(S, p); return ys.includes(2) ? 2 : ys[0]; };
  A.renewals = () => {
    const S = G.S, exp = expiring(S);
    const extra = exp.reduce((s, p) => s + Math.max(0, M.renewDemand(S, p) - p.wage), 0);
    const rows = exp.map(p => {
      const d = M.renewDemand(S, p), y = renewYears(S, p);
      return `<div class="row rn-row">${posB(p.pos)}<button class="grow link left" data-act="player" data-id="${p.id}"><b>${esc(p.name)}</b><span class="note">${p.age} años · ${U.money(p.wage)} → ${U.money(d)}/sem · hasta ${M.renewEnd(S, y)}</span></button>
        ${ovrB(p.ovr)}<button class="btn sm" data-act="renew-one" data-id="${p.id}">Renovar</button></div>`;
    }).join('');
    sheet(sheetHead('Renovaciones') + (TL.Deleg ? TL.Deleg.one(S, 'ren') : '') + `<p class="note">Estos contratos acaban este verano. Si no renuevas, se irán gratis al acabar la temporada. Renueva a los que quieras conservar y deja ir a los demás.</p>
      ${exp.length ? `<div class="col mt">${rows}</div><button class="btn primary block mt" data-act="renew-all">Renovar a todos · +${U.money(extra)}/sem</button>` : '<div class="empty">No hay contratos que acaben este verano.</div>'}`);
  };
  A['renew-one'] = el => {
    const S = G.S, p = S.players[+el.dataset.id];
    const r = M.renew(S, p, renewYears(S, p));
    toast(r.msg, !r.ok);
    if (r.ok) { G.save(); UI.refresh(); A.renewals(); }
  };
  A['renew-all'] = () => {
    const S = G.S;
    let ok = 0, fail = null;
    for (const p of expiring(S)) {
      const r = M.renew(S, p, renewYears(S, p));
      if (r.ok) ok++; else { fail = r.msg; break; }
    }
    toast(fail ? `${ok} renovados. ${fail}` : `${ok} renovados.`, !!fail);
    G.save(); UI.refresh(); A.renewals();
  };
  A['renew-ok'] = el => {
    const S = G.S, p = S.players[+el.dataset.id], n = UI.nego;
    const r = M.renew(S, p, n.years);
    n.msg = r.msg; n.ok = r.ok;
    if (r.ok) { G.save(); UI.nego = null; toast(r.msg); UI.refresh(); }
    openPlayer(p.id);
  };
  A.list = el => {
    const p = G.S.players[+el.dataset.id];
    if (!p.listed && M.justArrived(G.S, p)) { toast(M.arrivedMsg(G.S, p), true); return; }
    p.listed = !p.listed;
    G.save();
    toast(p.listed ? `${p.short} está en la lista de transferibles` : `${p.short} ya no está en venta`);
    openPlayer(p.id); UI.refresh();
  };
  A['quick-sell'] = el => {
    const S = G.S, p = S.players[+el.dataset.id];
    const fee = F.roundMoney(W.value(S, p) * 0.7);
    confirmBox('Venta rápida', `¿Vender a ${esc(p.name)} por ${U.money(fee)} al primer club interesado?`, 'Vender', () => {
      const r = M.quickSell(S, p);
      toast(r.msg, !r.ok);
      if (r.ok) G.save();
      UI.refresh();
    });
  };
  A.release = el => {
    const S = G.S, p = S.players[+el.dataset.id];
    const cost = M.releaseCost(S, p);
    confirmBox('Rescindir contrato', `Rescindir a ${esc(p.name)} cuesta ${U.money(cost)} (50% del salario pendiente). Quedará como agente libre.`, 'Rescindir', () => {
      const r = M.release(S, p);
      toast(r.msg, !r.ok);
      if (r.ok) G.save();
      UI.refresh();
    }, true);
  };

  // ------------------------------------------------------------ Fin de temporada / destitución
  function jobsHtml(S, jobs, fired) {
    if (!jobs || !jobs.length) return fired ? '<p class="note mt">Ningún club te ha llamado todavía.</p>' : '';
    return `<div class="group-title">${fired ? 'Clubes interesados en ti' : 'Ofertas de trabajo'}</div>
      ${jobs.map(j => {
        const c = S.clubs[j.club];
        return `<div class="offer job${j.kind === 'return' ? ' ret' : ''}">${crest(c)}<div class="grow"><b>${esc(c.name)}</b>${j.kind === 'return' ? '<div class="note" style="color:#fde68a">Te echaron… y ahora te quieren de vuelta.</div>' : ''}
          <div class="note">${esc(j.league)} · nivel ${d1(c.rep)} ${stars(c.rep)} · ${esc(j.expect)}</div>
          <div class="note">Saldo del club ${U.money(c.cash)}</div></div>
          <button class="btn sm primary" data-act="job-accept" data-id="${c.id}">Aceptar</button></div>`;
      }).join('')}
      ${fired ? '' : '<p class="note">Si no aceptas ninguna, sigues en tu club.</p>'}`;
  }
  A['job-accept'] = el => {
    const S = G.S, c = S.clubs[+el.dataset.id];
    const run = () => {
      const r = TL.Career.accept(S, c.id);
      toast(r.msg);
      if (S.over) { UI.seasonSum = null; closeSheet(); SE.newSeason(S); }
      G.save();
      UI.tab = 'home';
      renderShell(); render();
      TL.FX.confetti(); TL.SFX.levelUp();
    };
    if (G.S.fired) run();
    else confirmBox('Cambiar de club', `¿Dejar ${esc(S.clubs[S.user].name)} y fichar por ${esc(c.name)}? Conservas tu nivel y habilidades.`, 'Fichar', run);
  };

  A['season-end'] = () => {
    const S = G.S;
    if (!S.over || (!S.fired && !S.endDone && TL.Cups.pendingUser(S))) return;   // antes, la promoción
    if (S.endDone && !UI.seasonSum) {
      // Temporada ya cerrada (p. ej. tras recargar): pasar directamente a la siguiente
      if (!S.fired) { SE.newSeason(S); G.save(); }
      render(); return;
    }
    const fresh = !S.endDone;
    const sum = fresh ? SE.endSeason(S) : UI.seasonSum;
    UI.seasonSum = sum;
    const champ = S.clubs[sum.champion];
    const ok = sum.pos <= sum.target;
    if (fresh && (ok || sum.moved === 'up')) setTimeout(() => { TL.FX.confetti({ palette: sum.pos === 1 ? 'gold' : undefined }); TL.SFX.levelUp(); if (sum.pos === 1) TL.SFX.title(); else TL.SFX.ovation(1); }, 300);
    if (fresh && !sum.fired) setTimeout(() => TL.Mentor.event(S, 'seasonEnd', sum), 900);
    const moved = sum.moved === 'up' ? '<p class="pos-ok" style="font-weight:700">¡Ascenso conseguido!</p>' :
      sum.moved === 'down' ? '<p class="neg" style="font-weight:700">Descenso de categoría.</p>' : '';
    const youth = sum.youth.map(id => S.players[id]);
    const sh = sheet(sheetHead(`Temporada ${U.seasonLabel(sum.season)}`) + `
      ${sum.moved === 'up' ? TL.Cine.scene('ascenso') : ''}
      <div class="center" style="margin:6px 0 14px"><div class="num" style="font-size:56px;font-weight:800;line-height:1">${sum.pos}º</div>
      <div class="muted">de ${sum.n} en ${esc(sum.league)}</div>${moved}</div>
      <div class="info">
        <div><div class="k">Campeón</div><div class="v">${esc(champ.name)}</div></div>
        <div><div class="k">Objetivo</div><div class="v ${ok ? 'pos-ok' : 'neg'}">${ok ? 'Cumplido' : 'No cumplido'}</div></div>
        <div><div class="k">Confianza</div><div class="v"><span>${TL.Feel.board(sum.conf).word}</span> <small class="feel-note">${TL.Feel.boardTrend(sum.confDelta)}</small></div></div>
        <div><div class="k">Premio liga</div><div class="v">${U.money(sum.prize || 0)}</div></div>
        <div><div class="k">Experiencia</div><div class="v">+${sum.xp || 0} XP · nivel ${S.mgr.level}</div></div>
        <div><div class="k">Pichichi</div><div class="v">${sum.topScorer ? esc(sum.topScorer[0]) + ' (' + sum.topScorer[1] + ')' : '—'}</div></div>
        <div><div class="k">${fem(S) ? 'Tu goleadora' : 'Tu goleador'}</div><div class="v">${sum.myTop ? esc(sum.myTop[0]) + ' (' + sum.myTop[1] + ')' : '—'}</div></div>
        ${sum.promo ? `<div><div class="k">${esc(sum.promo.name)}</div><div class="v ${sum.promo.ok ? 'pos-ok' : 'neg'}">${esc(sum.promo.txt)}</div></div>` : ''}
        ${sum.cup ? `<div><div class="k">${esc(sum.cup.name)}</div><div class="v ${sum.cup.reached === 'Campeón' ? 'pos-ok' : ''}">${sum.cup.reached === 'Campeón' ? '🏆 Campeón' : esc(sum.cup.reached)}</div></div>` : ''}
      </div>
      ${sum.left.length ? `<p class="note mt">Se van libres (fin de contrato): ${esc(sum.left.join(', '))}.</p>` : ''}
      ${sum.retired.length ? `<p class="note mt">Se retiran: ${esc(sum.retired.join(', '))}.</p>` : ''}
      ${sum.filial ? `<p class="note mt">🌱 El filial termina ${sum.filial.pos}º de ${sum.filial.n} en la ${esc(sum.filial.name || TL.Academy.DIVS[sum.filial.div] || 'liga del filial')} y ${esc(sum.filial.what)}.</p>` : ''}
      ${sum.promoted && sum.promoted.length ? `<p class="note mt">Suben del filial al primer equipo (${TL.Academy.PROMOTE_AGE} años): ${esc(sum.promoted.join(', '))}.</p>` : ''}
      ${youth.length ? `<div class="group-title">${TL.Academy && TL.Academy.on(S) ? 'Llegan al filial' : 'Llegan de la cantera'}</div>${youth.map(p => playerRow(S, p, { act: 'noop', sub: `${p.age} años · potencial ${potTxt(S, p)}` })).join('')}` : ''}
      ${sum.lastChance ? '<p class="note bad mt">La directiva está muy descontenta, pero te da una última oportunidad. Otra temporada así y estarás fuera.</p>' : ''}
      ${sum.fired ? '<p class="note bad mt">La directiva ha decidido prescindir de ti.</p>' : ''}
      <p class="note mt">Reputación de mánager: ${S.mgr.rep} (${sum.repDelta >= 0 ? '+' : ''}${Math.round(sum.repDelta)}).</p>
      ${TL.Garrido ? TL.Garrido.button(S, sum) : ''}
      ${jobsHtml(S, sum.jobs, sum.fired)}
      <button class="btn primary block mt" data-act="season-next">${sum.fired ? 'Continuar' : `Empezar temporada ${U.seasonLabel(sum.season + 1)}`}</button>`,
    { onClose: () => { if (UI.seasonSum) A['season-next'](); } });
    if (sum.moved === 'up') TL.Cine.mountScene(sh);
  };
  A['season-next'] = () => {
    const S = G.S;
    if (!UI.seasonSum) return;
    UI.seasonSum = null;
    closeSheet();
    if (!S.fired) SE.newSeason(S);
    G.save();
    UI.tab = 'home';
    render();
  };
  A.noop = () => {};

  function renderFired() {
    const S = G.S;
    const fk = 'fired:' + S.season + ':' + S.week;
    const ms = TL.Mentor.state(S);
    if (!ms.seen[fk]) { ms.seen[fk] = true; setTimeout(() => TL.Mentor.event(S, 'fired'), 700); }
    const pendingEnd = S.over && !S.endDone;
    TL.Gel.mundo('fresa');
    app().innerHTML = `<div class="title-screen"><div class="logo"><h1>DESTI<span>TUIDO</span></h1>
      <p>${esc(S.clubs[S.user].name)} prescinde de ti</p></div>
      ${TL.Cine.scene('destitucion')}
      <div class="card" style="max-width:460px;width:100%"><p class="muted" style="margin:0">${esc(S.firedWhy || 'La directiva ha perdido la confianza en tu proyecto.')}
        ${S.history.length ? `Temporadas dirigidas: ${S.history.length}.` : ''} Reputación de mánager: ${TL.Career.rep(S)}.</p>
        ${pendingEnd ? '<p class="note mt">Cierra la temporada para ver qué clubes te llaman.</p>' : jobsHtml(S, S.jobOffers, true)}</div>
      ${TL.Hud ? `<div class="card" style="max-width:460px;width:100%">${TL.Hud.cvHtml(S)}</div>` : ''}
      <div class="title-actions">
        ${pendingEnd ? '<button class="btn primary" data-act="season-end">Cerrar la temporada</button>' : ''}
        <button class="btn ${pendingEnd || (S.jobOffers && S.jobOffers.length) ? 'ghost' : 'primary'}" data-act="fired-new">Empezar una partida nueva</button></div></div>`;
    TL.Cine.mountScene(app());
  }
  A['fired-new'] = () => { G.wipe(); renderTitle(); };

  // ------------------------------------------------------------ Portada
  function renderTitle() {
    const meta = G.meta();
    TL.Gel.mundo('azul');
    app().innerHTML = `<div class="title-screen front">
      <div class="front-art" aria-hidden="true"></div>
      <div class="logo"><h1>TOUCH<span>LINE</span></h1><p>Mánager de fútbol</p></div>
      <div class="title-actions">
        ${meta ? `<button class="btn primary continue-card" data-act="continue"><div class="t">▶ Continuar</div>
          <div class="s">${esc(meta.club)} · ${U.seasonLabel(meta.season)} · Jornada ${meta.week + 1} · ${esc(meta.manager)}</div>
          ${(meta.db || 'legacy') !== 'v3' ? '<div class="s legacy-note">Partida con la base de datos antigua (nombres reales). Para la nueva, empieza una nueva partida.</div>' : ''}</button>` : ''}
        <button class="btn ${meta ? '' : 'primary'}" data-act="new-game">Nueva partida</button>
        <button class="btn" data-act="tour-new">🏆 Modo torneo · Mundial y Campions</button>
        <button class="btn ghost" data-act="import">Importar partida</button>
      </div>
      ${TL.I18N.picker()}
      <div class="title-toggles">
        <button data-act="title-music">🎵 Música: <b>${Music.on() ? 'Sí' : 'No'}</b></button>
        <button data-act="title-sfx">🔊 Sonido: <b>${TL.SFX.on() ? 'Sí' : 'No'}</b></button>
      </div>
      <p class="credits">${G.DB === 'v3' ? 'Base de datos sin licencias: clubes, jugadores y escudos inventados. Tema del juego: “Strategic Swing”.' : 'Datos de jugadores basados en el dataset EA SPORTS FC 27 (EA_FC_ANALYSIS). Escudos: luukhopman/football-logos (marcas de sus clubes). Tema del juego: “Strategic Swing”.'} · v${TL.VERSION || '3'}</p>
    </div>`;
    setTimeout(() => TL.Splash && TL.Splash.preload(), 1200); // portadas de «Nueva partida»
    Music.mood(null); // en los menús, el tema del juego
  }
  A['title-music'] = () => { Music.toggle(); renderTitle(); };
  A.lang = el => TL.I18N.set(el.dataset.l);
  A['title-sfx'] = () => { TL.SFX.setOn(!TL.SFX.on()); TL.SFX.toggle(TL.SFX.on()); renderTitle(); };
  UI.renderTitle = renderTitle;

  A.continue = async () => {
    Music.start();
    app().innerHTML = '<div class="title-screen"><div class="spinner"></div></div>';
    try {
      await G.load();
      UI.tab = 'home';
      renderShell(); render();
    } catch (e) {
      console.error(e);
      toast('No se pudo cargar la partida', true);
      renderTitle();
    }
  };

  // ------------------------------------------------------------ Asistente nueva partida
  A['new-game'] = () => {
    // Las partidas nuevas siempre con la base de datos nueva
    if (G.DB !== 'v3') { G.switchDB('v3', 'new'); return; }
    Music.start();
    UI.wz = { step: 0 };
    renderWizard();
  };

  function wizHead(title, step) {
    return `<div class="wizard-head"><button class="icon-btn" data-act="wz-back" aria-label="Atrás">${icon('back')}</button><h1>${title}</h1></div>
      <div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  }

  function renderWizard() {
    const z = UI.wz;
    let html = '';
    if (z.step === 0) {
      // Portadas vivas en acuarela (js/splash.js): se animan al montar la pantalla
      html = wizHead('Competición', 0) + `<div class="sp-picks">${[
        ['M', 'Fútbol masculino', '17.849 jugadores · 34 ligas jugables'],
        ['F', 'Fútbol femenino', '1.940 jugadoras · 5 ligas jugables'],
      ].map(([g, t, sub]) => `<div class="sp-slot"><button class="sp-card" data-act="wz-gender" data-g="${g}" data-splash="${g}">
          <canvas class="sp-art" aria-hidden="true"></canvas><span class="sp-glare" aria-hidden="true"></span>
          <span class="sp-info"><span class="t">${t}</span><span class="s">${sub}</span></span></button></div>`).join('')}</div>`;
    } else if (z.step === 1) {
      if (!z.data) html = wizHead('Elige liga', 1) + '<div class="spinner"></div>';
      else {
        // Por países, y dentro de cada país de primera hacia abajo (para empezar desde abajo y subir)
        const parent = {};
        for (const [up, down] of z.data.promotion) parent[down] = up;
        const tier = i => (parent[i] != null ? 1 + tier(parent[i]) : 1);
        const leagues = z.data.leagues.map((l, i) => ({ i, name: l[0], country: l[1], flag: l[2], playable: l[3], tier: tier(i) })).filter(l => l.playable);
        const byLeague = {};
        z.data.clubs.forEach((c, ci) => { (byLeague[c[1]] || (byLeague[c[1]] = [])).push(ci); });
        const countries = [];
        for (const l of leagues) { let g = countries.find(c => c.name === l.country); if (!g) countries.push(g = { name: l.country, flag: l.flag, leagues: [] }); g.leagues.push(l); }
        html = wizHead('Elige liga', 1) + `<p class="note" style="margin:-6px 0 12px">Empieza arriba o desde las categorías inferiores y asciende poco a poco.</p>` +
          countries.map(g => `<div class="wz-country"><div class="group-title">${flagImg(g.flag, g.name) || '🌎'} ${esc(g.name)}</div><div class="pick-list two">${g.leagues.sort((a, b) => a.tier - b.tier).map(l => {
            const clubs = byLeague[l.i] || [];
            const avg = U.sum(clubs, ci => z.prev.reps[ci]) / clubs.length;
            return `<button class="pick" data-act="wz-league" data-l="${l.i}"><span class="tier-n t${Math.min(l.tier, 4)}">${l.tier}</span>
              <span class="grow"><div class="t ellipsis">${esc(l.name)}</div><div class="s">${l.tier}ª división · ${clubs.length} clubes · ${stars(avg)}</div></span></button>`;
          }).join('')}</div></div>`).join('');
      }
    } else if (z.step === 2) {
      const clubs = z.data.clubs.map((c, i) => ({ i, name: c[0], league: c[1] })).filter(c => c.league === z.league)
        .sort((a, b) => z.prev.reps[b.i] - z.prev.reps[a.i]);
      const n = clubs.length;
      html = wizHead('Elige club', 2) + `<p class="note" style="margin:-6px 0 12px">${esc(z.data.leagues[z.league][0])} · ordenados por nivel</p><div class="pick-list two">${clubs.map((c, k) => {
        const up = z.data.promotion.some(p => p[1] === z.league);
        const exp = k < 2 ? (up ? 'Favorito al ascenso' : 'Favorito al título') : k < Math.ceil(n / 3) ? 'Aspirante' : k < Math.ceil(n * 0.66) ? 'Media tabla' : 'Lucha por la permanencia';
        return `<button class="pick" data-act="wz-club" data-c="${c.i}">${crestFor(c.name)}
          <span class="grow"><div class="t ellipsis">${esc(c.name)}</div><div class="s">${stars(z.prev.reps[c.i])} · ${exp}</div></span>
          ${ovrB(Math.round(z.prev.reps[c.i]))}</button>`;
      }).join('')}</div>`;
    } else {
      const name = z.data.clubs[z.club][0];
      html = wizHead('Tu entrenador', 3) + `<div class="card"><div class="row" style="margin-bottom:14px">${crestFor(name, 'lg')}
        <div><div style="font-family:var(--font-c);font-size:24px;font-weight:800">${esc(name)}</div>
        <div class="note">${esc(z.data.leagues[z.league][0])} · Temporada ${U.seasonLabel(z.data.season)}</div></div></div>
        <label class="note" for="mgr">Nombre del entrenador</label>
        <input id="mgr" maxlength="28" value="${esc(z.name || '')}" placeholder="Míster" style="margin-top:6px">
        <div class="note mt">Eres</div>
        <div class="seg wz-g">${[['M', 'Hombre'], ['F', 'Mujer']].map(([g, l]) => `<button class="${z.mgrG === g ? 'on' : ''}" data-act="wz-mgr-g" data-g="${g}">${l}</button>`).join('')}</div>
        <div class="note mt">Tu cara</div>
        <div class="wz-face mt">${z.face ? TL.Face.html(z.face) : ''}
          <div class="grow"><p class="note" style="margin:0 0 8px">${z.face ? 'Hablarás con esta cara en las charlas' : 'Opcional: hazte una foto, encájala en la silueta y se pixela. Saldrá en las charlas'} con tus ${z.gender === 'F' ? 'jugadoras' : 'jugadores'}.</p>
          <div class="btn-row"><button class="btn sm ${z.face ? '' : 'primary'}" data-act="wz-face">${z.face ? 'Cambiar mi cara' : 'Crear mi cara'}</button>${z.face ? '<button class="btn sm" data-act="wz-face-del">Quitar</button>' : ''}</div></div></div>
        <div class="note mt">Modo de juego</div>
        <div class="wz-fan mt">
          <button class="wz-fan-opt ${z.fan ? '' : 'on'}" data-act="wz-fan" data-v="0" aria-pressed="${!z.fan}"><b>⚽ Fantasía desactivada</b><small>Fútbol realista: eventos, polémicas, partidos especiales y objetos.</small></button>
          <button class="wz-fan-opt fan ${z.fan ? 'on' : ''}" data-act="wz-fan" data-v="1" aria-pressed="${!!z.fan}"><b>✨ Fantasía activada</b><small>Además, almas de leyenda con poderes que equipas a tus ${z.gender === 'F' ? 'jugadoras' : 'jugadores'}, y eventos sobrenaturales.</small></button>
        </div>
        <button class="btn primary block mt" data-act="wz-start">Empezar carrera</button></div>`;
    }
    TL.Gel.mundo(['uva', 'azul', 'fresa', 'verde'][z.step] || 'azul');
    app().innerHTML = `<div class="wizard">${html}</div>`;
    if (z.step === 3 && z.face) TL.Face.mount(app(), z.face);
    window.scrollTo(0, 0);
    if (z.step === 0 && TL.Splash) app().querySelectorAll('[data-splash]').forEach((b, i) => TL.Splash.mount(b, b.dataset.splash, i * 220));
  }

  A['wz-back'] = () => {
    const z = UI.wz;
    if (z.step === 0) { UI.wz = null; renderTitle(); return; }
    z.step--;
    renderWizard();
  };
  A['wz-gender'] = async el => {
    const z = UI.wz;
    if (z.busy) return;
    const load = G.careerData(el.dataset.g, W.PYR); // carga mientras la portada celebra la elección
    load.catch(() => {});
    if (TL.Splash && TL.Splash.burst(el)) {
      z.busy = true;
      await new Promise(r => setTimeout(r, 650));
      z.busy = false;
      if (UI.wz !== z || z.step !== 0) return;
    }
    z.gender = el.dataset.g; z.step = 1; z.data = null;
    renderWizard();
    try {
      z.data = await load;
      z.prev = G.preview(z.data);
      if (UI.wz === z && z.step === 1) renderWizard();
    } catch (e) {
      toast('No se pudieron cargar los datos', true);
      z.step = 0; renderWizard();
    }
  };
  A['wz-league'] = el => { UI.wz.league = +el.dataset.l; UI.wz.step = 2; renderWizard(); };
  A['wz-club'] = el => {
    const z = UI.wz;
    z.club = +el.dataset.c; z.step = 3;
    // La última cara creada y su género, para no repetirlo en cada carrera
    if (z.face === undefined) { z.face = TL.Face.stored(); z.mgrG = (z.face && z.face.g) || 'M'; }
    renderWizard();
  };
  const keepName = () => { const i = document.getElementById('mgr'); if (i && UI.wz) UI.wz.name = i.value; };
  A['wz-mgr-g'] = el => { keepName(); UI.wz.mgrG = el.dataset.g; if (UI.wz.face) UI.wz.face.g = el.dataset.g; renderWizard(); };
  A['wz-face'] = () => {
    keepName();
    const z = UI.wz;
    TL.Face.open({ g: z.mgrG, face: z.face, onSave: face => { z.face = face; z.mgrG = face.g; renderWizard(); } });
  };
  A['wz-face-del'] = () => { keepName(); UI.wz.face = null; renderWizard(); };
  A['wz-fan'] = el => { keepName(); UI.wz.fan = el.dataset.v === '1'; TL.SFX && TL.SFX.toggle(UI.wz.fan); renderWizard(); };
  A['wz-start'] = () => {
    const z = UI.wz;
    const name = (document.getElementById('mgr').value || '').trim() || 'Míster';
    Music.start();
    app().innerHTML = '<div class="title-screen"><div class="spinner"></div><p class="muted">Creando el mundo…</p></div>';
    setTimeout(() => {
      G.newGame(z.data, z.club, name, { g: z.mgrG || 'M', face: z.face || null, fan: !!z.fan });
      UI.wz = null;
      UI.tab = 'home';
      renderShell(); render();
      TL.FX.confetti(); TL.SFX.success();
      setTimeout(() => TL.Tutorial.fresh(), 700);
    }, 30);
  };

  // ------------------------------------------------------------ Jugar jornada
  /** Avisa si el once tenía jugadores no disponibles (se sustituyen automáticamente). */
  function lineupWarning(S) {
    const before = (S.tactics.slots || []).slice();
    const l = E.userLineup(S);
    const out = l.changed.map(i => before[i]).filter(id => id >= 0).map(id => S.players[id].short);
    if (out.length) toast(`No disponibles: ${out.join(', ')}. Se sustituyen en el once.`, true);
  }
  UI.lineupWarning = lineupWarning;

  A['play-quick'] = () => UI.advance(() => (TL.Prensa && TL.Prensa.preview ? TL.Prensa.preview(G.S, playQuick) : playQuick()));
  function playQuick() {
    const S = G.S;
    if (S.over && !TL.Cups.pendingUser(S)) return;   // con la liga acabada, solo la promoción
    lineupWarning(S);
    if (TL.Cups.pendingUser(S)) {
      TL.SFX.whistle(false);
      const r = G.quickCup();
      if (r && r.m && TL.Prensa && TL.Prensa.offered(S, r.m, r.m.teams[0].club === S.user ? 0 : 1)) { try { r.m.lastRatings = r.m.ratings(); } catch (e) { /* sin notas */ } UI.pressPending = { m: r.m, me: r.m.teams[0].club === S.user ? 0 : 1 }; }
      showCupResult(S, r);
      return;
    }
    TL.SFX.whistle(false);
    // El partido del usuario se simula aquí para poder ir luego a la sala de prensa
    const fx = S.fixtures[S.week] && S.fixtures[S.week].find(f => f[0] === S.user || f[1] === S.user);
    let um = null;
    if (fx) { um = new TL.Engine.Match(S, fx[0], fx[1]).simulate(); try { um.lastRatings = um.ratings(); } catch (e) { /* sin notas */ } }
    G.completeRound(um);
    if (um && TL.Prensa && TL.Prensa.offered(S, um, um.teams[0].club === S.user ? 0 : 1)) UI.pressPending = { m: um, me: um.teams[0].club === S.user ? 0 : 1 };
    const m = S.fixtures[S.week - 1].find(m => m[0] === S.user || m[1] === S.user) || null;
    showRoundResults(S, S.week - 1, m);
  }

  // ------------------------------------------------------------ Copas continentales
  function tieHtml(S, cup, t, r) {
    const [a, b] = TL.Cups.aggregate(t);
    const legs = t.s.map(x => (x ? `${x[0]}-${x[1]}` : '')).filter(Boolean).join(' · ');
    const cls = id => (t.w === id ? 'win' : t.w != null ? 'out' : '') + (id === S.user ? ' me' : '');
    return `<div class="cup-tie ${t.h === S.user || t.a === S.user ? 'mine' : ''}">
      <div class="ct-team ${cls(t.h)}">${crest(S.clubs[t.h], 'xs')}<span>${esc(S.clubs[t.h].short || S.clubs[t.h].name)}</span></div>
      <div class="ct-score num">${t.s.length ? `${a}-${b}` : 'vs'}${t.pens ? '<small>pen.</small>' : ''}${t.tb && t.w != null ? '<small>desempate</small>' : ''}${r.legs > 1 && t.s.length ? `<small>${legs}</small>` : ''}</div>
      <div class="ct-team r ${cls(t.a)}"><span>${esc(S.clubs[t.a].short || S.clubs[t.a].name)}</span>${crest(S.clubs[t.a], 'xs')}</div></div>`;
  }

  function cupsView(S) {
    const cups = S.cups || [];
    if (!cups.length) return '<div class="card"><div class="empty">Esta temporada no hay competiciones continentales.</div></div>';
    const mine = TL.Cups.myCup(S);
    // Cada competición, por su id; las promociones (pueden ser dos), por su pareja de ligas
    const key = c => (c.promo ? 'promo' + c.pair[1] : c.id);
    const myPromo = cups.find(c => c.promo && c.clubs.includes(S.user) && c.champ == null);
    const sel = UI.cupSel && cups.find(c => key(c) === UI.cupSel) ? UI.cupSel : key(myPromo || mine || cups[0]);
    const cup = cups.find(c => key(c) === sel);
    const chips = cups.map(c => `<button class="chip ${key(c) === sel ? 'on' : ''}" data-act="cup-sel" data-k="${key(c)}">${c.icon} ${esc(c.short)}${c.clubs.includes(S.user) ? ' · tú' : ''}</button>`).join('');
    const next = cup.mds.find(m => !m.done);
    const head = cup.promo ? (cup.champ != null ? `<div class="cup-champ">${TL.ic('check')} ${S.clubs[cup.champ].league === cup.pair[0] ? 'Juega arriba' : 'Sube'}: ${crest(S.clubs[cup.champ], 'sm')} <b>${esc(S.clubs[cup.champ].name)}</b></div>` : '')
        + `<p class="note" style="margin:0">${cup.fmt === 'cat' ? 'Ida y vuelta, la vuelta en casa del de arriba. Si empatan en el global, juega arriba el de la categoría de arriba.' : 'Ida y vuelta, la vuelta en casa del mejor clasificado. Si empatan en el global, pasa el mejor clasificado.'}</p>`
      : cup.champ != null ? `<div class="cup-champ">🏆 Campeón: ${crest(S.clubs[cup.champ], 'sm')} <b>${esc(S.clubs[cup.champ].name)}</b></div>`
      : `<p class="note" style="margin:0">${cup.clubs.length} clubes · ${next ? `Próximo partido: ${esc(cup.rounds[next.r].name)}${cup.rounds[next.r].legs > 1 ? (next.leg ? ' (vuelta)' : ' (ida)') : ''}, jornada ${next.week + 1}` : ''}</p>`;
    const rounds = cup.rounds.map((r, ri) => {
      if (r.group) return `<div class="cup-round-box ${ri === cup.cur ? 'cur' : ''}"><div class="group-title">${esc(r.name)}</div><div class="cup-groups">${groupsHtml(S, r)}</div></div>`;
      if (r.league) return `<div class="cup-round-box ${ri === cup.cur ? 'cur' : ''}"><div class="group-title">${esc(r.name)} · ${r.mdn} partidos</div>${leagueHtml(S, cup, r)}</div>`;
      return r.ties.length ? `<div class="cup-round-box ${ri === cup.cur ? 'cur' : ''}"><div class="group-title">${esc(r.name)}</div>${r.ties.map(t => tieHtml(S, cup, t, r)).join('')}</div>` : '';
    }).reverse().join('');
    return `<div class="chips" style="margin-bottom:10px">${chips}</div>
      <div class="card cup-card" style="--cup:${cup.color}"><div class="card-head"><h2>${cup.icon} ${esc(cup.name)}</h2></div>${head}
      ${mine || cup.promo ? '' : '<p class="note">Clasifícate terminando arriba en tu liga para jugarla la próxima temporada.</p>'}
      <div class="cup-rounds">${rounds}</div></div>`;
  }
  A['cup-sel'] = el => { UI.cupSel = el.dataset.k; UI.refresh(); };

  /** Tabla de la fase de liga (o una por región): 1º-8º a octavos, 9º-24º al play-off. */
  function leagueHtml(S, cup, r) {
    const regions = r.regions ? r.regions.map((_, i) => i) : [0];
    return regions.map(rg => {
      const tab = TL.Cups.leagueTable(S, r, rg);
      const zone = k => (r.regions ? (k < 8 ? 'q' : 'out') : k < 8 ? 'q' : k < 24 ? 'po' : 'out');
      const mine = r.ties.filter(t => t.h === S.user || t.a === S.user).sort((a, b) => a.md - b.md);
      return `${r.regions ? `<div class="cg-head">${esc((cup.regionNames || [])[rg] || 'Región ' + (rg + 1))}</div>` : ''}
        <table class="table cg-table lp-table"><thead><tr><th></th><th class="l" style="text-align:left">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr></thead><tbody>
        ${tab.map((x, k) => `<tr class="${x.id === S.user ? 'me' : ''} lp-${zone(k)}"><td>${k + 1}</td><td class="l"><span class="cg-team">${crest(S.clubs[x.id], 'xs')}<span class="ellipsis">${esc(S.clubs[x.id].name)}</span></span></td>
          <td>${x.pj}</td><td>${x.w}</td><td>${x.d}</td><td>${x.l}</td><td>${x.gf - x.ga > 0 ? '+' : ''}${x.gf - x.ga}</td><td><b>${x.pts}</b></td></tr>`).join('')}</tbody></table>
        ${mine.length && (!r.regions || r.regions[rg].includes(S.user)) ? `<div class="group-title mt">Tus partidos</div><div class="cg-games lp-mine">${mine.map(t => `<span>J${t.md + 1} · ${esc(S.clubs[t.h].code)} ${t.s.length ? `${t.s[0][0]}-${t.s[0][1]}` : 'vs'} ${esc(S.clubs[t.a].code)}</span>`).join('')}</div>` : ''}`;
    }).join('') + `<p class="note lp-key"><i class="lp-q"></i> octavos${r.regions ? '' : ' · <i class="lp-po"></i> play-off'} · <i class="lp-out"></i> eliminados</p>`;
  }

  /** Tablas de la fase de grupos (el tuyo primero). */
  function groupsHtml(S, r, only) {
    const order = r.groups.map((g, i) => i).sort((a, b) => (r.groups[b].includes(S.user) ? 1 : 0) - (r.groups[a].includes(S.user) ? 1 : 0));
    return order.filter(g => only == null || g === only).map(g => {
      const tab = TL.Cups.groupTable(S, r, g);
      return `<div class="cup-group ${r.groups[g].includes(S.user) ? 'mine' : ''}"><div class="cg-head">Grupo ${'ABCDEFGH'[g]}</div>
        <table class="table cg-table"><thead><tr><th></th><th class="l" style="text-align:left">Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>
        ${tab.map((x, k) => `<tr class="${x.id === S.user ? 'me' : ''} ${k < 2 ? 'q' : ''}"><td>${k + 1}</td><td class="l"><span class="cg-team">${crest(S.clubs[x.id], 'xs')}<span class="ellipsis">${esc(S.clubs[x.id].name)}</span></span></td>
          <td>${x.pj}</td><td>${x.gf - x.ga > 0 ? '+' : ''}${x.gf - x.ga}</td><td><b>${x.pts}</b></td></tr>`).join('')}</tbody></table>
        <div class="cg-games">${r.ties.filter(t => t.g === g && t.s.length).map(t => `<span>${esc(S.clubs[t.h].code)} ${t.s[0][0]}-${t.s[0][1]} ${esc(S.clubs[t.a].code)}</span>`).join('')}</div></div>`;
    }).join('');
  }

  // ------------------------------------------------------------ Modo Torneo
  function tourHome(S) {
    const cup = S.cups[0];
    const cp = TL.Cups.pendingUser(S);
    let main;
    if (S.over || cup.champ != null) {
      const won = cup.champ === S.user;
      main = `<section class="card next-match cup span2 tour-end" style="--cup:${cup.color}"><div class="center" style="padding:10px 0">
        <div style="font-size:56px">${won ? '🏆' : cup.icon}</div>
        <h2 style="font-size:26px;margin:6px 0">${won ? `¡${esc(S.clubs[S.user].name)}, campeón!` : `Campeón: ${esc(S.clubs[cup.champ].name)}`}</h2>
        <p class="muted">${won ? `Has ganado el ${esc(cup.name)}. Leyenda.` : 'El torneo ha terminado. ¿Otra vez?'}</p></div>
        <div class="nm-actions"><button class="btn primary" data-act="tour-new">🏆 Nuevo torneo</button><button class="btn" data-act="tour-exit">Menú principal</button></div></section>`;
      if (won && !UI.tourParty) { UI.tourParty = true; setTimeout(() => { TL.FX.confetti({ palette: 'gold' }); TL.SFX.levelUp(); TL.SFX.title(); }, 300); }
    } else if (cp) {
      const h = S.clubs[cp.home], a = S.clubs[cp.away];
      main = `<section class="card next-match cup span2" style="--cup:${cup.color}">
        <div class="nm-meta"><span class="cup-badge">${cup.icon} ${esc(cup.name)}</span><span>${esc(TL.Tour.stage(S))}</span></div>
        <div class="cup-round">${cp.group ? esc(cp.label.split(' · ').slice(1).join(' · ')) : esc(cp.round) + ' · partido único'}</div>
        <div class="nm-teams">${[h, a].map(cl => `<div class="nm-team">${crest(cl, 'lg')}<span class="nm-name">${esc(cl.name)}</span><span class="nm-info">${stars(cl.rep)}</span></div>`).join('<div class="nm-vs">VS</div>')}</div>
        <div class="nm-actions"><button class="btn primary" data-act="play-live">▶ Jugar partido</button><button class="btn" data-act="play-quick">Resultado rápido</button></div></section>`;
    } else {
      const out = !TL.Tour.alive(S);
      main = `<section class="card next-match cup span2" style="--cup:${cup.color}"><div class="center" style="padding:14px 0">
        <h2>${out ? 'Eliminados' : 'Esperando rival'}</h2><p class="muted">${out ? 'Puedes seguir el torneo hasta la final.' : 'Se juegan los demás partidos de la ronda.'}</p></div>
        <div class="nm-actions" style="grid-template-columns:1fr"><button class="btn primary" data-act="tour-next">⏭ Simular ${esc(TL.Tour.stage(S).toLowerCase())}</button></div></section>`;
    }
    const r0 = cup.rounds[0];
    const g = r0.groups.findIndex(gr => gr.includes(S.user));
    const group = cup.cur === 0 || !TL.Tour.alive(S) ? `<section class="card"><div class="card-head"><h2>Tu grupo</h2><button class="link" data-act="tab" data-tab="league">Ver torneo</button></div><div class="cup-groups one">${groupsHtml(S, r0, g)}</div></section>` : '';
    const cur = cup.rounds[cup.cur];
    const bracket = cup.cur > 0 && cur ? `<section class="card"><div class="card-head"><h2>${esc(cur.name)}</h2><button class="link" data-act="tab" data-tab="league">Cuadro</button></div>${cur.ties.map(t => tieHtml(S, cup, t, cur)).join('')}</section>` : '';
    const mails = S.inbox.slice(0, 3).map(m => `<div class="tour-mail"><b>${esc(m.title)}</b><p>${esc(m.body)}</p></div>`).join('');
    return `<div class="grid two">${main}${group}${bracket}${mails ? `<section class="card span2"><div class="card-head"><h2>Últimas noticias</h2></div>${mails}</section>` : ''}
      <section class="card span2 center"><button class="btn ghost" data-act="tour-exit">Salir del torneo</button><p class="note">El modo torneo no se guarda: es una partida rápida aparte de tu carrera.</p></section></div>`;
  }

  A['tour-next'] = () => {
    const S = G.S;
    const before = S.cups[0].mds.filter(m => m.done).length;
    TL.Tour.round(S);
    const cup = S.cups[0], md = cup.mds.filter(m => m.done)[before];
    if (md) {
      const r = cup.rounds[md.r];
      const ties = r.group || r.league ? r.ties.filter(t => t.md === md.leg) : r.ties;
      sheet(sheetHead(`${cup.icon} ${esc(r.group || r.league ? `${r.name} · jornada ${md.leg + 1}` : r.name)}`) + `<div class="card" style="padding:6px 10px">${ties.map(t => tieHtml(S, cup, t, r)).join('')}</div>
        <button class="btn primary block mt" data-act="close-sheet">Continuar</button>`, { onClose: () => render(false) });
    } else render(false);
  };
  A['tour-exit'] = () => {
    G.S = null; UI.tourParty = false; UI.tab = 'home';
    renderTitle();
  };

  /** Asistente del modo Torneo: tipo, fútbol masculino o femenino, y equipo. */
  function renderTourWizard() {
    const z = UI.tz;
    let html;
    const head = t => `<div class="wizard-head"><button class="icon-btn" data-act="tz-back" aria-label="Atrás">${icon('back')}</button><h1>${t}</h1></div>`;
    if (z.step === 0) {
      html = head('Modo torneo') + `<div class="pick-list">${Object.entries(TL.Tour.KINDS).map(([k, K]) => ['M', 'F'].map(g =>
        `<button class="pick big-pick" data-act="tz-kind" data-k="${k}" data-g="${g}"><span class="flag">${K.icon}</span><span class="grow"><div class="t">${esc(K.name)} ${g === 'F' ? (k === 'cl' ? 'femenina' : 'femenino') : ''}</div><div class="s">${esc(g === 'F' ? K.desc.replace('jugadores', 'jugadoras') : K.desc)} Grupos y eliminatorias.</div></span>${icon('next')}</button>`).join('')).join('')}</div>`;
    } else if (!z.S) {
      html = head(TL.Tour.KINDS[z.kind].name) + '<div class="spinner"></div><p class="center muted">Formando los equipos…</p>';
    } else {
      const S = z.S;
      html = head('Elige equipo') + `<div class="pick-list two">${S.tourCands.slice(0, z.kind === 'wc' ? 48 : 64).map(id => {
        const c = S.clubs[id];
        const best = W.squad(S, id).sort((a, b) => b.ovr - a.ovr)[0];
        return `<button class="pick" data-act="tz-team" data-id="${id}"><span class="flag">${crest(c)}</span><span class="grow"><div class="t ellipsis">${esc(c.name)}</div><div class="s">${stars(c.rep)}${best ? ' · ' + esc(best.short) + ' ' + best.ovr : ''}</div></span></button>`;
      }).join('')}</div>`;
    }
    TL.Gel.mundo('naranja');
    app().innerHTML = `<div class="wizard">${html}</div>`;
  }
  A['tour-new'] = () => { Music.start(); G.S = null; UI.tourParty = false; UI.tz = { step: 0 }; renderTourWizard(); };
  A['tz-back'] = () => { const z = UI.tz; if (!z || z.step === 0) { UI.tz = null; renderTitle(); } else { z.step = 0; z.S = null; renderTourWizard(); } };
  A['tz-kind'] = async el => {
    const z = UI.tz;
    z.kind = el.dataset.k; z.gender = el.dataset.g; z.step = 1; z.S = null;
    renderTourWizard();
    try {
      const data = await G.loadData(z.gender);
      await new Promise(r => setTimeout(r, 30));
      z.S = TL.Tour.prepare(data, z.kind);
      if (UI.tz === z) renderTourWizard();
    } catch (e) { console.error(e); toast('No se pudo preparar el torneo', true); z.step = 0; renderTourWizard(); }
  };
  A['tz-team'] = el => {
    const z = UI.tz;
    TL.Tour.begin(z.S, +el.dataset.id, 'Míster');
    UI.tz = null; UI.tab = 'home';
    renderShell(); render();
    TL.FX.confetti(); TL.SFX.success();
  };
  UI.tieHtml = tieHtml;

  function showCupResult(S, r) {
    const m = r.m, p = r.p;
    const me = m.teams[0].club === S.user ? 0 : 1;
    const gf = m.score[me], ga = m.score[1 - me];
    const res = gf > ga ? 'V' : gf < ga ? 'D' : 'E';
    const t = p.tie, round = p.cup.rounds[p.md.r];
    const decided = t.w != null;
    const through = decided && t.w === S.user;
    sheet(sheetHead(`${p.cup.icon} ${esc(p.cup.short)} · ${esc(round.name)}`) + `<div class="card next-match cup" style="--cup:${p.cup.color};margin-bottom:12px"><div class="nm-teams" style="margin:6px 0">
        <div class="nm-team">${crest(S.clubs[m.teams[0].club], 'lg')}<span class="nm-name">${esc(S.clubs[m.teams[0].club].name)}</span></div>
        <div class="num" style="font-size:40px;font-weight:800">${m.score[0]} - ${m.score[1]}</div>
        <div class="nm-team">${crest(S.clubs[m.teams[1].club], 'lg')}<span class="nm-name">${esc(S.clubs[m.teams[1].club].name)}</span></div></div>
        <p class="center" style="margin:0;font-weight:700;color:${res === 'V' ? 'var(--accent2)' : res === 'D' ? 'var(--danger)' : 'var(--muted)'}">${res === 'V' ? 'Victoria' : res === 'D' ? 'Derrota' : 'Empate'}${decided ? (through ? (p.cup.promo && p.cup.champ === S.user ? (S.clubs[S.user].league === p.cup.pair[0] ? ' · ¡Salvados!' : ' · ¡Ascenso!') : ' · ¡Pasamos de ronda!') : p.cup.promo && S.clubs[S.user].league === p.cup.pair[0] ? ' · Descenso' : ' · Eliminados') : ''}</p></div>
      <div class="card" style="padding:6px 10px">${round.ties.map(x => tieHtml(S, p.cup, x, round)).join('')}</div>
      ${pressFoot(S, '', '<button class="btn primary block mt" data-act="close-sheet">Continuar</button>')}`, { onClose: () => { pressSkipCheck(S); render(false); celebrate(S); } });
    setTimeout(() => { if (res === 'V' || through) { TL.FX.confetti({ palette: through && p.cup.champ === S.user ? 'gold' : 'green' }); TL.SFX.goal(true); } else if (res === 'D') TL.SFX.groan(); }, 150);
  }
  UI.showCupResult = showCupResult;

  /** Celebraciones pendientes (subida de nivel del mánager). */
  function celebrate(S) {
    if (S._newOffers) {
      const n = S._newOffers; S._newOffers = 0;
      setTimeout(() => { toast(`📩 ${n} oferta${n > 1 ? 's' : ''} por tus ${fem(S) ? 'jugadoras' : 'jugadores'} · Mercado → Mis ventas`); TL.SFX.coin(); }, 900);
    }
    if (S._levelUp) {
      S._levelUp = 0;
      setTimeout(() => { TL.FX.confetti({ palette: 'gold' }); TL.SFX.levelUp(); toast(`¡Nivel ${S.mgr.level} de mánager! Tienes puntos de habilidad.`); }, 400);
    }
    // Primero lo que se desbloquea (lo presenta el Profe); si no hay nada nuevo, su ruta de consejos
    setTimeout(() => { if (TL.Unlock && TL.Unlock.check(S)) { render(true); return; } if (TL.Mentor) TL.Mentor.check(S); }, 1400);
  }
  UI.celebrate = celebrate;

  /** Pie de la hoja de resultados. Con la rueda de prensa pendiente, lo que brilla es la sala; irte sin pasar por ella
   *  (que tiene castigo, salvo con Portavoz) queda como opción discreta. Sin prensa pendiente, el pie normal (cont). */
  function pressFoot(S, extra, cont) {
    if (!UI.pressPending || !TL.Prensa) return cont;
    return `<div class="pr-pend"><p class="pr-wait mt">La sala de prensa te espera. Si te vas sin pasar, lo notarán.</p>
      <div class="btn-row">${extra}<button class="btn ghost pr-leave" data-act="close-sheet">Irte sin hablar</button>${TL.Prensa.canDelegate(S) ? '<button class="btn ghost" data-act="qp-delegate">Mandar al portavoz</button>' : ''}</div>
      <button class="btn primary block mt" data-act="qp-press">🎤 Rueda de prensa</button></div><template class="pr-cont">${cont}</template>`;
  }
  // Tras pasar por la sala (o mandar al portavoz), el pie vuelve a ser «Continuar»
  function pressDone(note) {
    const box = document.querySelector('.sheet .pr-pend'), tpl = document.querySelector('.sheet template.pr-cont');
    if (!box) return;
    box.outerHTML = (note ? `<p class="note mt">${esc(note)}</p>` : '') + (tpl ? tpl.innerHTML : '');
    if (tpl) tpl.remove();
  }
  function pressSkipCheck(S) {
    const pp = UI.pressPending;
    UI.pressPending = null;
    if (pp && TL.Prensa) toast(TL.Prensa.skip(S, pp.m, pp.me), !TL.Prensa.canDelegate(S));
  }
  A['qp-press'] = () => {
    const pp = UI.pressPending, S = G.S;
    if (!pp) return;
    UI.pressPending = null;
    pressDone('');
    TL.Prensa.open(S, pp.m, pp.me, () => { G.save(); });
  };
  A['qp-delegate'] = () => {
    const pp = UI.pressPending, S = G.S;
    if (!pp) return;
    UI.pressPending = null;
    pressDone(TL.Prensa.skip(S, pp.m, pp.me));
  };
  function showRoundResults(S, r, my) {
    const L = W.userLeague(S);
    let head = '';
    if (my) {
      const h = S.clubs[my[0]], a = S.clubs[my[1]];
      const res = resultLetter(S, my);
      head = `<div class="card next-match" style="margin-bottom:12px"><div class="nm-teams" style="margin:6px 0">
        <div class="nm-team">${crest(h, 'lg')}<span class="nm-name">${esc(h.name)}</span></div>
        <div class="num" style="font-size:40px;font-weight:800">${my[2]} - ${my[3]}</div>
        <div class="nm-team">${crest(a, 'lg')}<span class="nm-name">${esc(a.name)}</span></div></div>
        <p class="center" style="margin:0;font-weight:700;color:${res === 'V' ? 'var(--accent2)' : res === 'D' ? 'var(--danger)' : 'var(--muted)'}">${res === 'V' ? 'Victoria' : res === 'D' ? 'Derrota' : 'Empate'}</p></div>`;
    }
    const rv = my && S.reviews && S.reviews[0] && S.reviews[0].w === r && S.reviews[0].s === S.season;
    sheet(sheetHead(`Jornada ${r + 1}`) + head + (my && TL.Presion ? TL.Presion.strip(S, r) : '') + (my ? weekMoney(S, r, true) : '') + `<div class="card" style="padding:6px 10px">${S.fixtures[r].map(m => fixtureHtml(S, m)).join('')}</div>
      ${pressFoot(S, rv ? `<button class="btn" data-act="review-open">${profeIc()} Repaso del Profe</button>` : '', `<div class="btn-row mt">${rv ? `<button class="btn" data-act="review-open">${profeIc()} Repaso del Profe</button>` : ''}<button class="btn primary" data-act="close-sheet">Continuar</button></div>`)}`, { onClose: () => { pressSkipCheck(S); render(false); celebrate(S); } });
    mountFaces(document.querySelector('.sheet'));
    if (my) {
      const res = resultLetter(S, my);
      setTimeout(() => {
        if (res === 'V') { TL.FX.confetti({ palette: 'green' }); TL.SFX.goal(true); }
        else if (res === 'D') TL.SFX.groan();
        else TL.SFX.chance();
      }, 150);
    }
  }
  UI.showRoundResults = showRoundResults;

  // ------------------------------------------------------------ Eventos globales
  /** Sonido de cada botón según su tipo (los diálogos del Profe ya tienen su voz). */
  function buttonSound(el) {
    const S_ = TL.SFX, act = el.dataset.act;
    if (!S_ || /^(tab|vn-|tut-)/.test(act)) return;
    if (act === 'close-sheet' || el.classList.contains('icon-btn') && /close|back/.test(act + el.getAttribute('aria-label'))) S_.back();
    else if (el.classList.contains('primary')) { S_.press(); if (navigator.vibrate && S_.on()) try { navigator.vibrate(8); } catch (e) { /* nada */ } }
    else if (el.matches('.chip, .seg button, [role="tab"]')) S_.select();
    else S_.click();
  }
  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.disabled) return;
    buttonSound(el);
    const f = A[el.dataset.act];
    if (f) { ev.preventDefault(); f(el, ev); }
  });
  const onChange = ev => {
    const el = ev.target.closest('[data-change]');
    if (!el) return;
    const f = C[el.dataset.change];
    if (f) f(el, ev);
  };
  document.addEventListener('input', ev => { if (ev.target.matches('input[type="search"], input[type="text"]')) onChange(ev); });
  document.addEventListener('change', ev => {
    if (ev.target.matches('input[type="checkbox"]') && TL.SFX) TL.SFX.toggle(ev.target.checked);
    if (!ev.target.matches('input[type="search"], input[type="text"]')) onChange(ev);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && document.querySelector('.sheet-back')) closeSheet();
  });

  Object.assign(UI, {
    icon, crest, posB, ovrB, fitB, flag, playerRow, toast, sheet, closeSheet, sheetHead, confirmBox,
    renderShell, renderTop, fixtureHtml, resultLetter, MENT, flagImg, newsHtml
  });
  TL.UI = UI;
})();
