/* TOUCHLINE — «el Profe»: mentor del mánager.
 * Diálogos estilo novela visual (retrato pixel-art 1:1, texto máquina de escribir
 * y voz por letras), ayuda contextual y su "ruta" de eventos a lo largo de la carrera.
 * Diseño del personaje, ruta y cómo añadir emociones: docs/MENTOR.md */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;

  // ------------------------------------------------------------ Personaje
  const CHAR = {
    name: 'Tomás Arrieta', short: 'El Profe', role: 'Tu mentor',
    voice: { pitch: 760, rate: 1 } // voz aguda y rápida (estilo Animal Crossing)
  };

  // ------------------------------------------------------------ Sprites
  // Fotogramas de 64×64 en 8 columnas. El Profe usa 14 en reposo y 22 al hablar.
  // Cada emoción tiene una hoja "talk" (hablando) y otra "idle" (en reposo) y un
  // mapa que dice qué frame es cada gesto. Las emociones sin arte usan la neutra.
  const SIZE = 64, COLS = 8, PAD = 1;
  // Cada grupo de cuatro recorre las mismas fases de respiración.
  const NEUTRAL_TALK = { closed: [0, 1, 2, 3], small: [4, 5, 6, 7], open: [8, 9, 10, 11], turn: [12, 13],
    smallBlink: [14, 15, 16, 17], openBlink: [18, 19, 20, 21] };
  const NEUTRAL_IDLE = { base: [0, 1, 2, 3], half: [4, 5, 6, 7], blink: [8, 9, 10, 11], turn: [12, 13] };
  const EMOTIONS = {
    neutral: { talk: 'assets/mentor/neutral-talk.png', idle: 'assets/mentor/neutral-idle.png', talkMap: NEUTRAL_TALK, idleMap: NEUTRAL_IDLE }
    // Próximas (ver docs/MENTOR.md): happy, proud, worried, angry, sad, surprised, thinking, laugh
  };
  // Mientras no haya arte, la emoción se nota en la voz (semitonos)
  const MOOD_VOICE = { happy: 2, proud: 1, laugh: 3, surprised: 3, thinking: -0.5, worried: -1.5, angry: -2.5, sad: -3, neutral: 0 };
  function sheetFor(emo) { return EMOTIONS[emo] || EMOTIONS.neutral; }
  const HEAD = { x: 12, y: 7, w: 40, h: 40 };   // la cabeza de los demás personajes y de los jugadores
  const preload = {};
  Object.values(EMOTIONS).forEach(e => [e.talk, e.idle].forEach(src => { const i = new Image(); i.src = src; preload[src] = i; }));

  // Escala 1:1 real: cada píxel del sprite = 1 píxel físico de la pantalla.
  // El canvas mide 64×64 píxeles y su tamaño CSS es 64 / devicePixelRatio.
  function syncDpr() {
    document.documentElement.style.setProperty('--dpr', String(window.devicePixelRatio || 1));
  }
  syncDpr();
  (function watchDpr() {
    if (!window.matchMedia) return;
    const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const h = () => { syncDpr(); watchDpr(); };
    if (mq.addEventListener) mq.addEventListener('change', h, { once: true });
  })();

  /** Escala de píxel del diálogo: ×3 en móvil y tablet (pantalla táctil o estrecha), 1:1 en el PC. Siempre entera. */
  function dialogScale() {
    const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    return coarse || window.innerWidth < 600 ? 3 : 1;
  }

  /** Cara animada: parpadea y gira la cabeza en reposo; mueve la boca al hablar. */
  class Face {
    constructor(el, opts) {
      // Lienzo de 64×64 píxeles reales dentro del contenedor, con 1 píxel transparente
      // de margen: el navegador suaviza los bordes de los elementos transformados y así
      // ese suavizado cae fuera del dibujo. Con head: solo la cabeza (34×34), también 1:1.
      opts = opts || {};
      // sheet: tira de otra persona ({ cv, id, talkMap, idleMap }); fit: a la escala entera que quepa en su hueco
      this.sheet = opts.sheet || null;
      this.fit = !!opts.fit;
      this.kf = typeof opts.scale === 'function' ? opts.scale : () => opts.scale || 1;
      this.crop = opts.head && this.sheet ? HEAD : opts.head ? { x: 14, y: 2, w: 36, h: 36 } : { x: 0, y: 0, w: SIZE, h: SIZE };
      el.innerHTML = '';
      const cv = document.createElement('canvas');
      cv.width = this.crop.w + 2 * PAD; cv.height = this.crop.h + 2 * PAD;
      cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
      cv.className = 'px1';
      el.appendChild(cv);
      this.el = cv;
      this.cx = cv.getContext('2d');
      this.cx.imageSmoothingEnabled = false;
      this.emo = 'neutral';
      this.talking = false;
      this.hold = 0;
      this.lift = 0;
      this.breathStart = performance.now();
      this.glanceEnd = 0;
      this.blinkEnd = 0;
      this.nextBreath = performance.now() + 700 + Math.random() * 1100;
      this.nextBlink = performance.now() + 1800;
      this.nextTurn = performance.now() + 6000 + Math.random() * 5000;
      this.until = 0;
      this.loop = this.loop.bind(this);
      this.show('idle', 0);
      this.raf = requestAnimationFrame(this.loop);
    }
    /** Cambia de persona (null: el Profe). */
    setSheet(sh) { if (this.sheet === sh || (sh && this.sheet && this.sheet.cv === sh.cv)) return; this.sheet = sh || null; this.last = null; this.baseF = null; this.show('idle', this.first('idle', 'base')); }
    maps() { return this.sheet || sheetFor(this.emo); }
    setEmotion(e) {
      this.emo = e || 'neutral';
      if (!this.sheet && this.maps() === EMOTIONS.neutral) return this.profeFrame(performance.now());
      this.show(this.talking ? 'talk' : 'idle', this.talking ? this.pick('talk', 'closed') : this.pick('idle', 'base'));
    }
    pick(kind, gesture) {
      const s = this.maps(), map = kind === 'talk' ? s.talkMap : s.idleMap;
      const list = map[gesture] || map.closed || map.base || [0];
      return list[Math.floor(Math.random() * list.length)];
    }
    show(kind, frame) {
      const s = this.maps(), img = this.sheet ? s.cv : preload[kind === 'talk' ? s.talk : s.idle];
      if (!img) return;
      // Una tira pintada a mano (canvas) aún puede estar esperando a su lámina: avisa al terminar con cv._ok
      if (img.getContext ? !img._ok : !img.complete || !img.naturalWidth) { if (!img.getContext && this.maps() !== EMOTIONS.neutral) img.addEventListener('load', () => this.show(kind, frame), { once: true }); return; }
      // El reparto tiene dos series completas. Las caras procedurales conservan el dibujo entero.
      const lift = this.sheet ? this.lift : 0;
      const poses = this.sheet && img.width === 8 * SIZE;
      if (poses && lift) frame += 4;
      const key = (this.sheet ? s.id : img.src) + ':' + frame + ':' + lift;
      if (this.last === key) return;
      this.last = key;
      const cr = this.crop;
      this.cx.clearRect(0, 0, cr.w + 2 * PAD, cr.h + 2 * PAD);
      const src = cr === HEAD && img._head ? img._head : cr;
      const sx = (frame % COLS) * SIZE + src.x, sy = Math.floor(frame / COLS) * SIZE + src.y;
      const dy = this.sheet && !poses && !lift ? 1 : 0;
      this.cx.imageSmoothingEnabled = src !== cr;
      this.cx.drawImage(img, sx, sy, src.w, src.h, PAD, PAD + dy, cr.w, cr.h);
    }
    /** Fotograma para la letra que se está diciendo. */
    /** Primer fotograma de un gesto (para los estados estables). */
    first(kind, gesture) {
      const s = this.maps(), map = kind === 'talk' ? s.talkMap : s.idleMap;
      return (map[gesture] || map.closed || map.base || [0])[0];
    }
    /** La letra que se dice marca la forma de la boca; el dibujo cambia a ritmo de animación (8 fps). */
    say(ch) {
      if (!this.talking) { this.nextFrame = 0; this.glanceEnd = 0; }
      this.talking = true;
      const l = (ch || ' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let g = /[aeiou]/.test(l) ? 'open' : /[a-z0-9ñ]/.test(l) ? 'small' : 'closed';
      if (g !== 'closed' && Math.random() < 0.012) g = 'turn';
      if (this.want !== 'turn' || performance.now() > this.turnUntil) this.want = g;
      if (g === 'turn') this.turnUntil = performance.now() + 320;
      this.lastSay = performance.now();
    }
    stop() {
      this.talking = false;
      this.want = null;
      this.baseF = null;
      const now = performance.now();
      this.until = now + 300;
      if (!this.sheet && this.maps() === EMOTIONS.neutral) this.profeFrame(now);
      else this.show('idle', this.first('idle', 'base'));
    }
    /** Alinea el lienzo con la rejilla de píxeles físicos (1 píxel del sprite = 1 píxel de pantalla). */
    snap() {
      const dpr = window.devicePixelRatio || 1;
      const r = this.el.parentNode.getBoundingClientRect();
      const dx = (Math.round(r.left * dpr) - r.left * dpr) / dpr, dy = (Math.round(r.top * dpr) - r.top * dpr) / dpr;
      const cr = this.crop, k = this.fit ? Math.max(1, Math.floor(r.width * dpr / cr.w + 0.12)) : this.kf();
      if (this.fit) { this.ox = Math.round((r.width * dpr - cr.w * k) / 2) / dpr; this.oy = Math.round((r.height * dpr - cr.h * k) / (cr === HEAD ? 2 : 1)) / dpr; }
      const key = (this.fit ? r.width + 'x' + r.height + ':' : '') + dpr + ':' + k + ':' + dx.toFixed(4) + ':' + dy.toFixed(4);
      if (key === this.snapKey) return;
      this.snapKey = key;
      // Escala entera (k píxeles reales por píxel del sprite): nítido, sin suavizado
      const box = this.el.closest('.vn');
      if (box && box.style.getPropertyValue('--pk') !== String(k)) box.style.setProperty('--pk', String(k));
      this.el.style.transform = `translate(${dx + (this.ox || 0) - PAD * k / dpr}px, ${dy + (this.oy || 0) - PAD * k / dpr}px) scale(${k / dpr})`;
    }
    // El ciclo no se reinicia al hablar, callarse o cambiar de vocal.
    profeFrame(now) {
      const ms = (now - this.breathStart) % 4000;
      const phase = ms < 1500 ? 0 : ms < 2200 ? 1 : ms < 3000 ? 2 : 3;
      if (this.talking && now >= (this.nextFrame || 0)) {
        const g = now - this.lastSay > 180 ? 'closed' : this.want || 'closed';
        this.curG = g;
        this.nextFrame = now + (g === 'turn' ? 320 : 125);
        if (g === 'turn') this.turnF = this.pick('talk', 'turn');
      }
      if (now >= this.nextBlink && now >= this.glanceEnd) {
        this.blinkEnd = now + 180;
        this.nextBlink = now + 2600 + Math.random() * 2700;
      }
      if (this.talking && this.curG === 'turn') {
        this.show('talk', this.turnF);
      } else if (now < this.blinkEnd && this.talking && (this.curG === 'small' || this.curG === 'open')) {
        this.show('talk', NEUTRAL_TALK[this.curG + 'Blink'][phase]);
      } else if (now < this.blinkEnd) {
        const left = this.blinkEnd - now;
        this.show('idle', (left > 125 || left < 55 ? NEUTRAL_IDLE.half : NEUTRAL_IDLE.blink)[phase]);
      } else if (this.talking) {
        this.show('talk', NEUTRAL_TALK[this.curG || 'closed'][phase]);
      } else {
        if (now >= this.nextTurn) {
          this.glanceEnd = now + 750;
          this.turnF = this.pick('idle', 'turn');
          this.nextTurn = now + 7000 + Math.random() * 6000;
        }
        this.show('idle', now < this.glanceEnd ? this.turnF : NEUTRAL_IDLE.base[phase]);
      }
    }
    loop(now) {
      if (!this.el.isConnected) return;
      this.snap();
      if (!this.sheet && this.maps() === EMOTIONS.neutral) {
        this.profeFrame(now);
        this.raf = requestAnimationFrame(this.loop);
        return;
      }
      // El Profe ya respira en sus láminas. En las demás, el ritmo es independiente de los labios y del parpadeo.
      if (this.sheet && now >= this.nextBreath) {
        this.lift = 1 - this.lift;
        this.nextBreath = now + (this.talking ? 800 : 1200) + Math.random() * 600;
      }
      if (this.talking) {
        if (now - (this.lastSay || 0) > 180) this.want = 'closed';
        if (!(now < this.nextFrame)) {
          const g = this.want || 'closed';
          // Cerrada: siempre el mismo dibujo (nada de parpadeos); abierta/entreabierta alternan a 8 fps
          if (g === 'closed') this.show('talk', this.first('talk', 'closed'));
          else if (g !== this.curG || g !== 'turn') this.show('talk', this.pick('talk', g));
          this.curG = g;
          this.nextFrame = now + (g === 'turn' ? 320 : 125);
        }
      } else if (now > this.until) {
        if (now > this.nextBlink) {
          this.show('idle', this.first('idle', 'blink'));
          this.until = now + 150;
          this.nextBlink = now + 2500 + Math.random() * 3000;
        } else if (now > this.nextTurn) {
          this.show('idle', this.pick('idle', 'turn'));
          this.until = now + 900;
          this.nextTurn = now + 7000 + Math.random() * 6000;
        } else {
          // Reposo: una pose estable que cambia muy de vez en cuando (respiración)
          if (this.baseF == null || now > (this.nextBase || 0)) { this.baseF = this.baseF == null ? this.first('idle', 'base') : this.pick('idle', 'base'); this.nextBase = now + 1200 + Math.random() * 1400; }
          this.show('idle', this.baseF);
          this.until = now + 100;
        }
      }
      this.raf = requestAnimationFrame(this.loop);
    }
    destroy() { cancelAnimationFrame(this.raf); }
  }

  // ------------------------------------------------------------ Texto con **negrita**
  function tokens(text) {
    const out = [];
    let bold = false;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '*' && text[i + 1] === '*') { bold = !bold; i++; continue; }
      out.push({ ch: text[i], b: bold });
    }
    return out;
  }
  function renderTokens(tk, n) {
    let html = '', open = false;
    for (let i = 0; i < n; i++) {
      const t = tk[i];
      if (t.b && !open) { html += '<b>'; open = true; }
      if (!t.b && open) { html += '</b>'; open = false; }
      html += U.esc(t.ch);
    }
    return html + (open ? '</b>' : '');
  }

  // ------------------------------------------------------------ Caja de diálogo
  let cur = null; // diálogo en curso
  // Mientras el Profe habla, el resto del juego espera: los textos que se escriben, las voces de animalés,
  // el reloj de la prensa y el partido. Lo que llega a medias se guarda aquí y sigue cuando el Profe termina.
  let nextT = 0;
  const waiting = [];
  const talking = () => !!cur || !!nextT;
  /** Si el Profe está hablando, guarda fn para cuando acabe y devuelve true; si no, devuelve false. */
  function hold(fn) { if (!talking()) return false; if (fn) waiting.push(fn); return true; }
  function release() {
    document.body.classList.remove('vn-talking');
    for (const fn of waiting.splice(0)) { try { fn(); } catch (e) { console.error(e); } }
  }
  const queue = [];

  function root() {
    let r = document.getElementById('vn');
    if (r) return r;
    r = document.createElement('div');
    r.id = 'vn';
    r.className = 'vn';
    r.dataset.act = 'vn-next'; // tocar en cualquier sitio avanza
    // El retrato asoma por encima de la caja, sin marco propio (siempre a 1:1)
    r.innerHTML = `<div class="vn-hole"></div>
      <div class="vn-box" data-act="vn-next" role="dialog" aria-live="polite" aria-label="${U.esc(CHAR.short)}">
        <div class="vn-stage" aria-hidden="true"><i class="vn-glow"></i><i class="vn-ledge"></i><div class="vn-face"></div></div>
        <div class="vn-tag"><b>${U.esc(CHAR.short)}</b><span>${U.esc(CHAR.role)}</span></div>
        <div class="vn-body"><div class="vn-text"></div><div class="vn-choices"></div></div>
        <div class="vn-foot"><span class="vn-dots"></span><span class="vn-next" aria-hidden="true">Toca para seguir ▼</span></div>
        <button class="vn-skip" data-act="vn-skip">Saltar ⏭</button>
      </div>`;
    document.body.appendChild(r);
    return r;
  }

  /**
   * Muestra una conversación. lines: textos o { text, emo, sel, tab, choices: [{ label, value }] }.
   * opts: { dim, skippable, onEnd }. Devuelve una promesa con las respuestas elegidas.
   */
  function say(lines, opts) {
    return new Promise(resolve => {
      const job = { lines: lines.map(l => (typeof l === 'string' ? { text: l } : l)), opts: opts || {}, resolve, answers: {} };
      if (cur) { queue.push(job); return; }
      begin(job);
    });
  }

  // ------------------------------------------------------------ Doblaje
  // Frases cortas con voz (voz «Rafael», ElevenLabs) en assets/mentor/voice/<clave>.mp3.
  // Suenan al empezar algunos diálogos, a mitad, al cerrar y en momentos clave. Si un audio aún no
  // existe, no pasa nada: suenan los pitidos de siempre. El volumen se nivela solo al cargarlo.
  const VOICE = {
    // Para abrir
    hola: '¡Hombre, míster!', escucha: 'Escucha, míster.', aver: 'A ver, a ver…', bien: '¡Así se hace!', orgullo: '¡Eso es, chaval!',
    ay: 'Ay, ay, ay…', tranquilo: 'Tranquilo, míster.', secreto: 'Te voy a contar una cosa…', campeones: '¡Campeones!', mira: 'Mira…', pena: 'Qué le vamos a hacer…',
    // A mitad de conversación
    fijate: 'Fíjate…', ojo: 'Ojo, ¿eh?', otracosa: 'Y otra cosa…', bueno: 'Bueno, bueno…', hmm: 'Mmm…', porcierto: 'Por cierto…', uf: 'Uf…', madre: '¡Madre mía!',
    // Para cerrar
    venga: '¡Venga, a por ellos!', amandar: '¡A mandar!', animo: 'Ánimo, míster.', confio: 'Confío en ti, chaval.', atrabajar: 'Hala, a trabajar.',
    nofalles: 'Y no me falles, ¿eh?', contaras: 'Ya me contarás.', asi: '¡Así me gusta!',
    // Momentos de la carrera
    primera: '¡Primera victoria!', racha: '¡Qué racha, míster!', oler: 'Esto empieza a oler mal…', ascenso: '¡Ascenso, ascenso!', descenso: 'Descenso…',
    losiento: 'Lo siento, de verdad.', objetivo: '¡Objetivo cumplido!', presidente: 'El presidente está nervioso…', rojos: 'Estamos en números rojos…', mitad: 'Media temporada ya, míster.'
  };
  const BY_EMO = { neutral: ['escucha', 'mira'], happy: ['bien'], proud: ['orgullo'], worried: ['ay', 'tranquilo'], sad: ['pena'], thinking: ['aver', 'mira'], laugh: ['campeones'], surprised: ['aver'], angry: ['ay'] };
  const MID_BY_EMO = { neutral: ['otracosa', 'porcierto', 'fijate'], thinking: ['hmm', 'fijate', 'bueno'], worried: ['ojo', 'uf'], sad: ['uf'], happy: ['bueno'], proud: ['fijate'], laugh: ['madre'], surprised: ['madre', 'bueno'], angry: ['ojo'] };
  const END_BY_EMO = { neutral: ['atrabajar', 'contaras', 'nofalles'], thinking: ['contaras', 'atrabajar'], worried: ['animo'], sad: ['animo'], happy: ['venga', 'amandar', 'asi'], proud: ['confio', 'asi'], laugh: ['amandar'], surprised: ['contaras'], angry: ['nofalles'] };
  const VDIR = 'assets/mentor/voice/', TARGET = 0.14;
  const clips = {}, missing = new Set(), pending = {};
  let lastClip = -1e9, voiceOut = null, playing = null, preloaded = false;

  function vctx() {
    const c = TL.SFX && TL.SFX.ac ? TL.SFX.ac() : null;
    if (c && !voiceOut) {
      // Limitador suave: si un audio viene con picos, no satura
      voiceOut = c.createDynamicsCompressor();
      voiceOut.threshold.value = -4; voiceOut.knee.value = 2; voiceOut.ratio.value = 16; voiceOut.attack.value = 0.002; voiceOut.release.value = 0.12;
      voiceOut.connect(c.destination);
    }
    return c;
  }
  /** Ganancia para que todos los audios suenen igual de alto (RMS de las partes con voz). */
  function level(b) {
    const d = b.getChannelData(0), F = 1024;
    let sum = 0, n = 0;
    for (let i = 0; i + F <= d.length; i += F) {
      let e = 0;
      for (let k = i; k < i + F; k++) e += d[k] * d[k];
      e /= F;
      if (e > 1e-4) { sum += e; n++; }
    }
    return n ? Math.max(0.6, Math.min(6, TARGET / Math.sqrt(sum / n))) : 1;
  }
  function load(key) {
    if (!key || missing.has(key)) return Promise.resolve(null);
    if (clips[key]) return Promise.resolve(clips[key]);
    if (pending[key]) return pending[key];
    const c = vctx();
    if (!c || !window.fetch) return Promise.resolve(null);
    pending[key] = fetch(VDIR + key + '.mp3')
      .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)))
      .then(b => (clips[key] = { b, gain: level(b) }))
      .catch(() => { missing.add(key); return null; })
      .then(x => { delete pending[key]; return x; });
    return pending[key];
  }
  /** Carga en segundo plano todos los audios (los que aún no existan se ignoran). */
  function preloadVoices() {
    if (preloaded) return;
    preloaded = true;
    const keys = Object.keys(VOICE);
    const step = () => { const k = keys.shift(); if (k) load(k).then(() => setTimeout(step, 120)); };
    setTimeout(step, 400);
  }
  /** Reproduce un audio ya cargado. Devuelve los ms que dura (0 si no estaba). */
  function play(key) {
    const it = clips[key];
    if (!it) { load(key); return 0; }
    const c = vctx();
    if (!c) return 0;
    stopVoice();
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = it.b;
    g.gain.value = it.gain;
    src.connect(g).connect(voiceOut);
    src.start();
    playing = src;
    lastClip = performance.now();
    return it.b.duration * 1000;
  }
  function stopVoice() { if (playing) { try { playing.stop(); } catch (e) { /* ya paró */ } playing = null; } }
  // La voz grabada está en castellano: en otros idiomas, solo los pitidos
  const voiceOn = job => TL.SFX && TL.SFX.on() && job.opts.voice !== false && (!TL.I18N || TL.I18N.lang === 'es');
  /** Suena `key` al empezar la frase actual; si aún no estaba cargado, suena en cuanto llegue (si seguimos en ella). */
  function speak(key) {
    if (!cur || !key) return;
    const line = cur.line, t0 = performance.now();
    const go = () => { const ms = play(key); if (ms && cur) cur.quietUntil = performance.now() + Math.min(2500, ms); };
    if (clips[key]) { go(); return; }
    load(key).then(it => { if (it && cur && cur.line === line && performance.now() - t0 < 1200) go(); });
  }
  /** ¿Qué dice el Profe al empezar esta frase? (explícito, apertura, o una coletilla a mitad) */
  function lineVoice(job, i) {
    const line = job.lines[i] || {};
    if (line.voice) return line.voice;
    const emo = line.emo || job.opts.emo || 'neutral', since = performance.now() - lastClip;
    if (i === 0) return job.opts.voice || (since > 25000 && Math.random() < 0.6 ? U.pick(BY_EMO[emo] || BY_EMO.neutral) : null);
    if (i < job.lines.length - 1 && since > 12000 && Math.random() < 0.3) return U.pick(MID_BY_EMO[emo] || MID_BY_EMO.neutral);
    return null;
  }
  /** Al terminar la última frase, a veces una despedida. */
  function closeVoice(job) {
    const line = job.lines[job.lines.length - 1] || {};
    if (line.voiceEnd) return line.voiceEnd;
    if (job.lines.length < 2 || performance.now() - lastClip < 8000 || Math.random() > 0.45) return null;
    return U.pick(END_BY_EMO[line.emo || job.opts.emo || 'neutral'] || END_BY_EMO.neutral);
  }

  function begin(job) {
    const r = root();
    preloadVoices();
    r.style.setProperty('--pk', String(dialogScale()));
    cur = { ...job, i: -1, face: cur && cur.face ? cur.face : new Face(r.querySelector('.vn-face'), { scale: dialogScale }) };
    r.classList.toggle('dim', cur.opts.dim !== false);
    r.querySelector('.vn-skip').style.display = cur.opts.skippable === false ? 'none' : '';
    r.classList.add('show');
    cast(cur.lines[0]);
    document.body.classList.add('vn-talking');
    if (TL.SFX && TL.SFX.babble && TL.SFX.babble.stop) TL.SFX.babble.stop();   // nadie habla a la vez que el Profe
    next();
  }

  /** Quién dice esta frase: su nombre, su papel, su cara y su voz. Sin who, el Profe. */
  function cast(line) {
    if (!cur) return;
    const id = line && line.who != null ? line.who : cur.opts.who, a = TL.Gente && TL.Game.S ? TL.Gente.actor(TL.Game.S, id) : null, r = root();
    if (cur.actor === a && cur.castOnce) return;
    const was = cur.actor && cur.actor.id;
    cur.actor = a; cur.castOnce = true;
    r.classList.toggle('guest', !!a);
    r.querySelector('.vn-tag b').textContent = a ? a.short : CHAR.short;
    r.querySelector('.vn-tag span').textContent = a ? a.role : CHAR.role;
    r.querySelector('.vn-box').setAttribute('aria-label', a ? a.short : CHAR.short);
    if (!a || a.id !== was) cur.face.setSheet(a ? a.sheet : null);
  }

  function next() {
    if (TL.SFX && TL.SFX.babble && TL.SFX.babble.stop) TL.SFX.babble.stop();   // la frase anterior se corta
    if (!cur) return;
    cur.i++;
    const line = cur.lines[cur.i];
    if (!line) { finish(); return; }
    // Llevarte a una pantalla (pestaña y sub-pestaña) antes de enseñarla
    if (line.go && !line._went && TL.Game.S && !document.getElementById('match')) {
      line._went = true;
      const [tab, sub] = line.go, ui = TL.UI;
      if (ui.closeSheet && document.querySelector('.sheet-back')) ui.closeSheet();
      ui.tab = tab;
      if (sub) { if (tab === 'club') ui.clubTab = sub; else if (tab === 'squad') ui.squadTab = sub; else if (tab === 'market') ui.market.tab = sub; }
      ui.render(false);
      cur.i--;
      setTimeout(next, line.wait || 320);
      return;
    }
    const r = root();
    // Cambiar de pestaña / resaltar un elemento
    if (line.tab && TL.Game.S && TL.UI.tab !== line.tab && !document.getElementById('match')) { TL.UI.tab = line.tab; TL.UI.render(false); }
    const hole = r.querySelector('.vn-hole');
    const target = line.sel ? document.querySelector(line.sel) : null;
    if (target) {
      // Lo que señala se lee entero: si aún se estaba escribiendo, sale de golpe (sin voz)
      [target, ...target.querySelectorAll('.saying, .typing')].forEach(n => { if (n.matches('.saying, .typing')) n.dispatchEvent(new Event('tl:fin')); });
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      // El hueco sigue al elemento: se recoloca mientras la página termina de desplazarse o se recoloca el diseño
      const place = () => {
        if (!cur || cur.lines[cur.i] !== line || !target.isConnected) return false;
        const b = target.getBoundingClientRect(), pad = 6;
        Object.assign(hole.style, { display: 'block', left: b.left - pad + 'px', top: b.top - pad + 'px', width: b.width + pad * 2 + 'px', height: b.height + pad * 2 + 'px' });
        r.classList.toggle('top', b.top + b.height / 2 > innerHeight * 0.55);
        return true;
      };
      place(); r.classList.add('spot');
      let n = 0; const follow = () => { if (place() && ++n < 90) requestAnimationFrame(follow); };   // ~1,5 s
      requestAnimationFrame(follow);
      if (!r._spotScroll) { r._spotScroll = true; addEventListener('scroll', () => { if (cur && cur.lines[cur.i] && cur.lines[cur.i].sel) { const tg = document.querySelector(cur.lines[cur.i].sel); if (tg) { const b = tg.getBoundingClientRect(); Object.assign(hole.style, { left: b.left - 6 + 'px', top: b.top - 6 + 'px', width: b.width + 12 + 'px', height: b.height + 12 + 'px' }); } } }, { passive: true, capture: true }); }
    } else {
      hole.style.display = 'none';
      r.classList.remove('spot', 'top');
    }
    cast(line);
    const emo = line.emo || cur.opts.emo || 'neutral';
    cur.face.setEmotion(emo);
    cur.mood = MOOD_VOICE[emo] || 0;
    const raw = typeof line.text === 'function' ? line.text(TL.Game.S) : line.text;
    const said = cur.actor && TL.Gente ? TL.Gente.fill(TL.Game.S, raw) : raw;
    const text = TL.t ? TL.t(said) : said; // traducido antes de escribirse
    cur.tk = tokens(text);
    cur.n = 0;
    cur.typing = true;
    cur.line = line;
    // Mientras suena la frase doblada, no hay pitidos encima
    cur.quietUntil = 0;
    if (voiceOn(cur) && !cur.actor) speak(lineVoice(cur, cur.i));   // las frases dobladas son del Profe
    // Altura de la caja: la fija, salvo que esta frase (con sus respuestas) necesite más. Se decide
    // ahora, antes de escribir, para que la caja no crezca mientras el Profe habla.
    const body = r.querySelector('.vn-body'), textEl = r.querySelector('.vn-text'), chEl = r.querySelector('.vn-choices');
    body.style.height = '';
    chEl.className = 'vn-choices wait';
    chEl.innerHTML = (line.choices || []).map((c, k) =>
      `<button class="btn sm ${k === 0 ? 'primary' : ''}" data-act="vn-choice" data-k="${k}" tabindex="-1">${U.esc(c.label)}</button>`).join('');
    textEl.innerHTML = renderTokens(cur.tk, cur.tk.length);
    if (body.scrollHeight > body.clientHeight + 1) body.style.height = body.scrollHeight + 'px';
    textEl.innerHTML = '';
    body.scrollTop = 0;
    const n = cur.lines.length;
    r.querySelector('.vn-dots').innerHTML = n > 1 && n <= 14 ? cur.lines.map((_, k) => `<i class="${k < cur.i ? 'past' : k === cur.i ? 'on' : ''}"></i>`).join('') : n > 14 ? `${cur.i + 1}/${n}` : '';
    r.classList.remove('done');
    const box = r.querySelector('.vn-box');
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    type();
  }

  function type() {
    if (!cur || !cur.typing) return;
    const r = root();
    const t = cur.tk[cur.n];
    if (!t) { endLine(); return; }
    cur.n++;
    r.querySelector('.vn-text').innerHTML = renderTokens(cur.tk, cur.n);
    keepEnd(r);
    cur.face.say(t.ch);
    if (TL.SFX && TL.SFX.voice && !(cur.quietUntil > performance.now())) { const v = cur.actor || CHAR.voice; TL.SFX.voice(t.ch, { pitch: v.pitch, mood: cur.mood, rate: v.rate }); }
    let ms = 28;
    if ('.!?…'.includes(t.ch)) ms = 230;
    else if (',;:'.includes(t.ch)) ms = 120;
    cur.timer = setTimeout(type, ms);
  }

  /** La caja tiene altura fija: si un texto no cabe, se desplaza para que siempre se vea lo último. */
  function keepEnd(r) {
    const b = r.querySelector('.vn-body');
    if (b && b.scrollHeight > b.clientHeight + 1) b.scrollTop = b.scrollHeight;
  }

  function endLine() {
    if (!cur) return;
    clearTimeout(cur.timer);
    cur.typing = false;
    const r = root();
    r.querySelector('.vn-text').innerHTML = renderTokens(cur.tk, cur.tk.length);
    cur.face.stop();
    const ch = cur.line.choices;
    if (ch && ch.length) {
      const chEl = r.querySelector('.vn-choices');
      chEl.classList.remove('wait');
      chEl.querySelectorAll('button').forEach(b => b.removeAttribute('tabindex'));
    } else {
      r.classList.add('done');
      if (cur.i === cur.lines.length - 1 && voiceOn(cur) && !cur.actor) speak(closeVoice(cur));
    }
  }

  function finish(skipped) {
    if (!cur) return;
    clearTimeout(cur.timer);
    if (TL.SFX && TL.SFX.babble && TL.SFX.babble.stop) TL.SFX.babble.stop();
    if (skipped) stopVoice();
    const job = cur;
    cur.face.stop();
    const r = root();
    r.classList.remove('show', 'spot', 'top', 'done');
    cur = null;
    if (job.opts.onEnd) job.opts.onEnd(!!skipped);
    job.resolve(job.answers);
    const nx = queue.shift();
    if (nx) nextT = setTimeout(() => { nextT = 0; begin(nx); }, 250);
    // Si al acabar encadena otra conversación (onEnd, promesa), el juego sigue esperando
    else setTimeout(() => { if (!talking()) release(); }, 60);
  }

  const A = TL.UI.actions;
  A['vn-next'] = (el, ev) => {
    if (!cur || (ev && ev.target.closest('.vn-choices, .vn-skip'))) return;
    if (cur.typing) { endLine(); return; }
    if (cur.line.choices && cur.line.choices.length) return;
    next();
  };
  A['vn-skip'] = () => { if (cur) finish(true); };
  A['vn-choice'] = el => {
    if (!cur) return;
    const c = cur.line.choices[+el.dataset.k];
    cur.answers[cur.line.id || cur.i] = c.value;
    if (c.fx && TL.Game.S) c.fx(TL.Game.S);
    if (c.reply) cur.lines.splice(cur.i + 1, 0, ...[].concat(c.reply).map(x => (typeof x === 'string' ? { text: x, emo: c.emo } : x)));
    next();
  };
  document.addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); A['vn-next'](null, null); }
    if (e.key === 'Escape') finish(true);
  });
  window.addEventListener('resize', () => { if (cur && cur.line && cur.line.sel) { cur.i--; next(); } });

  // ------------------------------------------------------------ Estado y ajustes
  function on() { try { return localStorage.getItem('touchline.mentor') !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem('touchline.mentor', v ? '1' : '0'); } catch (e) { /* nada */ } }
  function state(S) {
    if (!S.mentor) S.mentor = { seen: {}, trust: 50, cool: {}, chapter: 1 };
    return S.mentor;
  }
  function trust(S, d) { const m = state(S); m.trust = U.clamp(m.trust + d, 0, 100); }

  // ------------------------------------------------------------ Ayuda contextual (botón «?»)
  function userResults(S) {
    const out = [];
    for (let r = 0; r < S.week && r < S.fixtures.length; r++) {
      const m = S.fixtures[r].find(x => x[0] === S.user || x[1] === S.user);
      if (m && m[2] >= 0) { const a = m[0] === S.user ? m[2] : m[3], b = m[0] === S.user ? m[3] : m[2]; out.push(a > b ? 'V' : a < b ? 'D' : 'E'); }
    }
    return out;
  }
  function streak(S, k) { const r = userResults(S); let n = 0; for (let i = r.length - 1; i >= 0 && r[i] === k; i--) n++; return n; }

  const HELP = {
    home: S => {
      const W = TL.World, sq = W.squad(S, S.user);
      const expiring = sq.filter(p => p.contract <= S.season + 1).length;
      const offers = S.inbox.filter(m => m.kind === 'offer' && !m.done).length;
      const lines = ['Esto es el **despacho**: próximo partido, directiva, buzón y prensa. Desde aquí se avanza la temporada.'];
      lines.push(`La directiva quiere: **${S.board.text.toLowerCase()}**. Su confianza está al ${Math.round(S.board.conf)}%.`);
      if (offers) lines.push({ text: `Tienes **${offers} oferta${offers > 1 ? 's' : ''}** por tus jugadores. Míralas en Mercado → Mis ventas antes de que caduquen.`, emo: 'thinking' });
      if (expiring) lines.push({ text: `Ojo: **${expiring} contrato${expiring > 1 ? 's acaban' : ' acaba'}** este verano. Renueva a los que quieras conservar desde su ficha.`, emo: 'worried' });
      if (S.mgr.points) lines.push({ text: `Y tienes **${S.mgr.points} punto${S.mgr.points > 1 ? 's' : ''} de habilidad** sin gastar. Club → Mánager.`, emo: 'happy' });
      return lines;
    },
    squad: S => ['Tu **plantilla**. La carita es la moral; la barrita, la forma física. Un jugador cansado o triste rinde menos.',
      'Toca a cualquiera para renovarle, ponerle en venta o rescindir. Las etiquetas te avisan de lesiones, sanciones y contratos que acaban.'],
    tactics: S => ['El **número de cada ficha** es lo que rinde ese jugador en ese puesto. Si sale en amarillo, está fuera de sitio.',
      'Al cambiar de sistema intento mantener a cada uno en su puesto. **Mejor once** elige el equipo más en forma.',
      { text: 'Lo que plantee el rival no lo sabrás hasta que empiece el partido: su entrenador tiene **sus propias ideas** y te estudia. Después, abajo, te dejo mi **repaso**.', emo: 'thinking' },
      { text: 'Mentalidad **ofensiva** si necesitas goles, **defensiva** para guardar un resultado. No hay más secreto… bueno, alguno hay.', emo: 'laugh' }],
    league: S => ['La **clasificación**, las jornadas y los goleadores. Las zonas verdes ascienden y las rojas bajan.',
      'Toca un equipo para ver su plantilla: conocer al rival es medio partido.'],
    market: S => {
      const open = TL.Market.windowOpen(S);
      return [open ? 'El mercado está **abierto**. Haz ofertas cerca del valor y negocia el contrato después.' : 'El mercado está **cerrado**, pero los **agentes libres** se pueden fichar siempre.',
        `Tienes **${U.money(TL.Commerce.transferBudget(S))}** para fichajes. Usa el filtro «Lo que puedo pagar» para no perder el tiempo.`,
        'Si quieres vender, pon al jugador **en venta**: las ofertas llegan mientras el mercado esté abierto.'];
    },
    club: S => ['Aquí está el **dinero**: el presupuesto salarial sale de tus ingresos y tus ahorros.',
      'En **Comercial** empiezas con los patrocinios. Lo demás (socios, marketing, préstamos, el estadio, el cuerpo técnico…) te lo iré enseñando conforme cojas experiencia. Lo que llevas candado dice cuándo llega.',
      { text: 'Un consejo de viejo: los patrocinios de criptomonedas pagan mucho… hasta que dejan de pagar.', emo: 'thinking' }]
  };

  function help(tab) {
    const S = TL.Game.S;
    if (!S) return;
    const f = HELP[tab] || HELP.home;
    const lines = f(S).slice();
    lines.push({ text: '¿Quieres que te enseñe algo más a fondo?', emo: 'thinking', choices: [
      { label: 'Abrir la escuela', value: 'school', fx: () => setTimeout(() => TL.School.open(), 250) },
      { label: 'Gracias, Profe', value: 'ok', reply: { text: '¡A mandar! Aquí estaré.', emo: 'happy' } }] });
    say(lines, { dim: true });
  }
  A.help = () => help(TL.UI.tab);

  // ------------------------------------------------------------ Ruta del Profe
  // Eventos que se comprueban tras cada jornada (uno como máximo por jornada).
  // alt: quién lo cuenta si la gente del club está activada (js/gente.js), para que no hable siempre el Profe.
  const ROUTE = [
    { id: 'firstWin', once: true, when: S => userResults(S).slice(-1)[0] === 'V', trust: 3, lines: [
      { text: '¡Así se hace! **Primera victoria**. Ahora disfrútala diez minutos… y piensa ya en el siguiente.', emo: 'happy', voice: 'primera' }] },
    { id: 'firstLoss', once: true, when: S => userResults(S).slice(-1)[0] === 'D', lines: [
      { text: 'La primera derrota escuece. Mírate las notas del partido: ahí suele estar la respuesta.', emo: 'worried' },
      { text: 'Y nada de broncas en caliente. Un vestuario se gana en semanas y se pierde en una frase.', emo: 'neutral' },
      { text: '¿Te explico cómo se ganan los partidos en este juego? Son dos minutos.', emo: 'thinking', choices: [
        { label: 'Sí, explícamelo', value: 'yes', fx: () => setTimeout(() => TL.School.play('engine'), 300) },
        { label: 'Ahora no', value: 'no', reply: { text: 'Cuando quieras: está en la escuela, en el botón **?**.', emo: 'neutral' } }] }] },
    { id: 'losingStreak', cooldown: 8, when: S => streak(S, 'D') >= 3, lines: [
      { id: 'racha', text: 'Tres derrotas seguidas, míster. Esto empieza a oler mal. ¿Qué hacemos?', emo: 'worried', voice: 'oler', choices: [
        { label: 'Cambiar el sistema', value: 'tactics', fx: S => { trust(S, 2); setTimeout(() => { TL.UI.tab = 'tactics'; TL.UI.render(false); }, 300); },
          reply: { text: 'Bien. Busca un sistema que tape tus carencias, no el que más te guste.', emo: 'thinking' } },
        { label: 'Hablar con el vestuario', value: 'talk', fx: S => { trust(S, 2); for (const p of TL.World.squad(S, S.user)) p.mor = Math.min(100, (p.mor || 70) + 3); },
          reply: { text: 'Hecho. Les he visto más enchufados en el entrenamiento. (+3 de moral a la plantilla)', emo: 'happy' } },
        { label: 'Explícame qué hago mal', value: 'lesson', fx: S => { trust(S, 1); setTimeout(() => TL.School.play('losing'), 300); } },
        { label: 'Seguir igual', value: 'stay', fx: S => trust(S, -1),
          reply: { text: 'Tú mandas. Pero no te enamores de un plan que no funciona.', emo: 'neutral' } }] }],
      alt: () => [
        { who: 'capi', text: 'Míster, ¿tiene un minuto? Tres seguidas perdiendo. Nadie lo dice en voz alta, así que lo digo yo: **estamos tocados**.' },
        { who: 'capi', id: 'racha', text: 'La gente quiere saber qué hacemos. ¿Qué les digo?', choices: [
          { label: 'Que cambiamos el sistema', value: 'tactics', fx: () => setTimeout(() => { TL.UI.tab = 'tactics'; TL.UI.render(false); }, 300), reply: { who: 'capi', text: 'Bien. Que se note que aquí alguien ha tomado una decisión.' } },
          { label: 'Que bajo a hablar con ellos', value: 'talk', fx: S => { for (const p of TL.World.squad(S, S.user)) p.mor = Math.min(100, (p.mor || 70) + 3); }, reply: { who: 'capi', text: 'Se lo digo ahora mismo. Eso [[les|las]] levanta más que cualquier vídeo.' } },
          { label: 'No sé qué estoy haciendo mal', value: 'lesson', fx: () => setTimeout(() => TL.School.play('losing'), 300), reply: { who: 'capi', text: 'Pues pregúntele al Profe. Ese hombre ha perdido más partidos que nadie. Por eso sabe tanto.' } },
          { label: 'Que confíen en el plan', value: 'stay', reply: { who: 'capi', text: 'Se lo digo. Pero el domingo hay que ganar, míster. Los planes también se cansan.' } }] }] },
    { id: 'winningStreak', cooldown: 10, when: S => streak(S, 'V') >= 4, trust: 2, lines: [
      { text: '¡Cuatro seguidas! La gente ya canta tu nombre.', emo: 'proud', voice: 'racha' },
      { text: 'Ahora viene lo difícil: que los chavales no se lo crean. Rota a los cansados.', emo: 'thinking' }],
      alt: () => [
        { who: 'rocio', text: '¡CUATRO! ¡CUATRO SEGUIDAS! ¡Que en el bar me han invitado a una ronda y no saben ni cómo me llamo!' },
        { who: 'profe', text: 'Déjale respirar, Rocío. Míster: ahora viene lo difícil, que nadie se lo crea. **Rota a los cansados**.', emo: 'thinking' },
        { who: 'rocio', text: 'Qué aguafiestas es usted, Profe. ¡Cuatro!' }] },
    { id: 'firstDecision', once: true, when: S => S.inbox.some(m => m.kind === 'decision' && !m.done), lines: [
      { text: 'Te ha llegado tu primer **marrón** al buzón. Esto ya es fútbol de verdad.', emo: 'thinking' },
      { text: 'No hay respuesta perfecta: proteger al jugador, al vestuario o a la directiva. Elige y sé coherente.', emo: 'neutral' }] },
    { id: 'firstOffer', once: true, when: S => S.inbox.some(m => m.kind === 'offer' && !m.done), lines: [
      { text: 'Hay clubes preguntando por tus jugadores. Las ofertas **caducan en una semana**, así que no las dejes enfriar.', emo: 'thinking' }] },
    { id: 'windowClosing', season: true, when: S => S.week === 3, lines: [
      { text: 'Última semana de mercado de verano. Lo que no hagas ahora, tendrá que esperar al invierno.', emo: 'thinking' }],
      alt: () => [
        { who: 'noa', text: 'Perdona que te moleste. Es la **última semana de mercado** y el teléfono del despacho lleva sonando desde las siete. He dejado de cogerlo. Me da ansiedad.' },
        { who: 'noa', text: 'Lo que no fiches ahora tendrá que esperar al invierno. Te he dejado una lista. Bueno, una lista de listas.' }] },
    { id: 'boardLow', cooldown: 10, when: S => S.board.conf < 30, lines: [
      { text: 'El presidente me ha preguntado por ti en el palco. No te voy a mentir: **la confianza está bajo mínimos**.', emo: 'worried', voice: 'presidente' },
      { text: 'Necesitamos resultados ya. Juega a lo seguro unas semanas.', emo: 'neutral' }],
      alt: () => [
        { who: 'evaristo', text: 'Siéntese. No, ahí no, que está roto. Mire, yo le defiendo, pero los del consejo ya me preguntan por usted **en pasado**.' },
        { who: 'evaristo', text: 'Necesito resultados. Pronto. Juegue feo si hace falta; las fotos ya las elijo yo.' }] },
    { id: 'cashNegative', cooldown: 12, when: S => S.clubs[S.user].cash < 0, lines: [
      { text: 'Estamos en **números rojos**. Vende a alguien que no juegue, firma patrocinios o pide un préstamo pequeño.', emo: 'worried', voice: 'rojos' }],
      alt: () => [
        { who: 'evaristo', text: 'Tengo delante la cuenta del club y está en **números rojos**. He probado a girar el papel. Sigue igual.' },
        { who: 'evaristo', text: 'Venda a alguien que no juegue, firme un patrocinio o pida un préstamo pequeño. Pequeño, ¿eh? Que le conozco.' }] },
    { id: 'firstMoment', once: true, when: S => TL.Social && S.lk && TL.Social.active(S).length > 0, lines: [
      { text: 'Míster, en el vestuario ha pasado algo que pide una **charla**. Mira en **Plantilla → Vestuario → Momentos**.', emo: 'thinking' },
      { text: 'Cada jugador es un mundo: a unos les va que les arropes y a otros que les aprietes. Al principio no sabrás cómo es cada uno: lo **descubrirás hablando**.', emo: 'neutral' },
      { text: 'Solo tienes **dos charlas por semana** y los momentos caducan. Elige bien a quién atiendes: un acierto da un subidón en el campo y un error, un bajón.', emo: 'happy' }],
      alt: () => [
        { who: 'paca', text: 'Cierra la puerta. En el vestuario ha pasado algo. Yo no he dicho nada, pero ve a **Plantilla → Vestuario → Momentos**. Y ve hoy.' },
        { who: 'profe', text: 'Cada persona es un mundo: a unas les va que las arropes y a otras que les aprietes. Al principio no sabrás cómo es cada cual: lo **descubrirás hablando**.', emo: 'neutral' },
        { who: 'profe', text: 'Solo tienes **dos charlas por semana** y los momentos caducan. Un acierto da un subidón en el campo y un error, un bajón.', emo: 'thinking' },
        { who: 'paca', text: 'Lo que ha dicho él, pero con pañuelos. Lleva pañuelos.' }] },

    { id: 'tiredXI', cooldown: 12, when: S => (S.tactics.slots || []).map(id => S.players[id]).filter(p => p && p.club === S.user && p.fit < 75 && p.inj <= 0).length >= 3, lines: [
      { text: 'Míster, el once **llega fundido**. El cansancio se acumula: si juegan siempre los mismos, rinden menos y se lesionan más.', emo: 'worried' },
      { text: 'Rota a los que estén por debajo del 75 % y dales una semana de descanso: quien descansa recupera mucho más.', emo: 'thinking', choices: [
        { label: 'Ir a la alineación', value: 'go', fx: () => setTimeout(() => { TL.UI.tab = 'tactics'; TL.UI.render(false); }, 300) },
        { label: 'Luego lo miro', value: 'no', reply: { text: 'Tú verás. Pero los partidos se pierden en las piernas antes que en la pizarra.', emo: 'neutral' } }] }],
      alt: () => [
        { who: 'samu', text: 'Jefe, tengo la camilla con lista de espera. El once **llega fundido**: si juegan siempre los mismos, rinden menos y se rompen más. Y luego me toca a mí pegarlos.' },
        { who: 'samu', text: 'Quien esté por debajo del 75 %, una semana al sofá. Es medicina. La única que sé recetar sin que me miren raro.', choices: [
          { label: 'Ir a la alineación', value: 'go', fx: () => setTimeout(() => { TL.UI.tab = 'tactics'; TL.UI.render(false); }, 300) },
          { label: 'Luego lo miro', value: 'no', reply: { who: 'samu', text: 'Luego. Vale. Voy comprando vendas.' } }] }] },
    { id: 'halfSeason', season: true, when: S => S.week === Math.floor(S.fixtures.length / 2), lines: [
      { text: S => { const tab = TL.Season.table(S); const pos = tab.findIndex(r => r.id === S.user) + 1; return pos <= S.board.target
        ? `Media temporada y vamos **${pos}º**. Vamos por buen camino para el objetivo.` : `Media temporada y vamos **${pos}º**. Hay que apretar: el objetivo es quedar entre los ${S.board.target} primeros.`; }, voice: 'mitad' },
      { text: 'Se abre el **mercado de invierno**. Es buen momento para tapar el hueco que más te duela.', emo: 'thinking' }] }
  ];

  function check(S) {
    if (!S || !on() || cur || S.fired || document.getElementById('match') || document.querySelector('.sheet-back')) return false;
    const m = state(S);
    for (const ev of ROUTE) {
      const key = ev.season ? ev.id + ':' + S.season : ev.id;
      if ((ev.once || ev.season) && m.seen[key]) continue;
      if (ev.cooldown && m.cool[ev.id] != null && S.season * 100 + S.week - m.cool[ev.id] < ev.cooldown) continue;
      let ok = false;
      try { ok = ev.when(S); } catch (e) { ok = false; }
      if (!ok) continue;
      m.seen[key] = true;
      if (ev.cooldown) m.cool[ev.id] = S.season * 100 + S.week;
      if (ev.trust) trust(S, ev.trust);
      say(ev.alt && TL.Gente && TL.Gente.on() ? ev.alt(S) : ev.lines, { dim: true }).then(() => TL.Game.save());
      return true;
    }
    return false;
  }

  /** Momentos de carrera (fin de temporada, destitución, ofertas, títulos). */
  function event(S, kind, sum) {
    if (!S) return;
    const m = state(S);
    const first = !m.seen.graduation && kind === 'seasonEnd';
    let lines = [];
    if (kind === 'seasonEnd' && sum) {
      if (sum.pos === 1) {
        trust(S, 8);
        lines.push({ text: '¡¡CAMPEONES!! Mírame, que se me escapa una lágrima y todo.', emo: 'laugh', voice: 'campeones' });
        if (m.trust >= 70 && !m.seen.story) {
          m.seen.story = true;
          lines.push({ text: 'Te voy a contar algo que no sabe nadie. Yo gané mi primera liga con un equipo de chavales… y la perdí al año siguiente por soberbia.', emo: 'sad', voice: 'secreto' },
            { text: 'Por eso dejé los banquillos y me puse a enseñar. Que no te pase lo mismo, ¿eh?', emo: 'proud' });
        }
      } else if (sum.moved === 'up') { trust(S, 6); lines.push({ text: '¡**Ascenso**! Esto en mi pueblo se celebra tres días.', emo: 'happy', voice: 'ascenso' }); }
      else if (sum.moved === 'down') { trust(S, -5); lines.push({ text: 'Descenso. Duele, lo sé. Pero los grandes entrenadores se hacen en las caídas.', emo: 'sad', voice: 'descenso' }); }
      else if (sum.pos <= sum.target) { trust(S, 5); lines.push({ text: `Objetivo cumplido: **${sum.pos}º**. La directiva está contenta, y yo también.`, emo: 'proud', voice: 'objetivo' }); }
      else lines.push({ text: `Acabamos **${sum.pos}º** y el objetivo era el top ${sum.target}. Hay cosas que corregir.`, emo: 'worried', voice: 'ay' });
      if (first) {
        m.seen.graduation = true;
        m.chapter = 3;
        lines.push(m.trust >= 60
          ? { text: 'Y con esto se acaba tu primer año. Ya no necesitas que te lleve de la mano… aunque seguiré por aquí. Llámame con el **?** cuando quieras.', emo: 'proud', voiceEnd: 'confio' }
          : { text: 'Primer año completado. Te queda camino, pero tienes madera. Seguiré cerca: el **?** de arriba sigue funcionando.', emo: 'neutral' });
      }
      if (sum.jobs && sum.jobs.length && !sum.fired) lines.push({ text: 'Por cierto: te llaman de **otros clubes**. Piensa en el proyecto, no solo en el escudo.', emo: 'thinking' });
    } else if (kind === 'fired') {
      lines = [{ text: 'Me he enterado. Lo siento, de verdad.', emo: 'sad', voice: 'losiento' },
        { text: 'A mí me echaron tres veces. La cuarta gané la liga. Mira qué clubes te llaman y vuelve más fuerte.', emo: 'proud', voiceEnd: 'animo' }];
    }
    if (lines.length && on()) say(lines, { dim: true }).then(() => TL.Game.save());
  }

  TL.Mentor = { VOICE, voice: { clips, missing, load, play }, CHAR, EMOTIONS, Face, say, help, check, event, on, setOn, results: userResults, state, trust, active: talking, hold, HELP, ROUTE };
})();
