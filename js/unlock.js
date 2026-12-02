/* TOUCHLINE — progresión: las funciones se desbloquean poco a poco y el Profe presenta cada novedad.
 * El calendario está en docs/PROGRESION.md. Las jornadas cuentan en liga y se suman entre temporadas. */
(function () {
  'use strict';
  const TL = window.TL;
  const U = TL.U;

  // Funciones que se desbloquean (y dónde viven: pestaña y sub-pestaña, para el «nuevo» y para llevarte)
  const FEAT = {
    prensa: { n: 'Ruedas de prensa' },
    eventos: { n: 'Vida del club' },
    vestuario: { n: 'Vestuario', tab: 'squad' },
    enventa: { n: 'Jugadores en venta', tab: 'market', sub: 'sale' },
    taquilla: { n: 'Socios y taquilla', tab: 'club', sub: 'commercial' },
    marketing: { n: 'Marketing', tab: 'club', sub: 'commercial' },
    tecnicos: { n: 'Cuerpo técnico', tab: 'club', sub: 'staff' },
    historial: { n: 'Historial de traspasos', tab: 'market', sub: 'log' },
    filial: { n: 'Filial y cantera', tab: 'squad', sub: 'res' },
    previa: { n: 'Previa de los partidos grandes' },
    panel: { n: 'Panel TOUCHLINE//OS', tab: 'stats' },
    presupuestos: { n: 'Ampliar el presupuesto salarial', tab: 'club', sub: 'summary' },
    prestamos: { n: 'Préstamos', tab: 'club', sub: 'commercial' },
    cesiones: { n: 'Cesiones', tab: 'market', sub: 'loans' },
    estadio: { n: 'Estadio y palcos', tab: 'club', sub: 'commercial' },
    tiendas: { n: 'Tiendas por el mundo', tab: 'club', sub: 'tiendas' }
  };
  const half = S => Math.max(12, Math.floor(((S.fixtures && S.fixtures.length) || 38) / 2));
  // Hitos: cuándo llegan y cómo los presenta el Profe
  const STEPS = [
    { id: 'm1', at: 1, feats: ['prensa'], lines: [
      { sel: '[data-act="qp-press"], [data-act="mv-press-now"], [data-act="mv-press"]', text: 'Primer partido en el bolsillo. Y ahora viene lo que nadie te cuenta: al pitido final de cada partido te espera la **sala de prensa**. Empieza hoy mismo.', emo: 'thinking' },
      { text: 'Contestas con cartas: cada una es un estilo, y cada periodista tiene sus gustos. Y no te escaquees, que se nota.', emo: 'laugh' }] },
    { id: 'm2', at: 2, feats: ['eventos'], lines: [
      { text: 'El club no se acaba en el césped. Entre partido y partido te irán pasando **cosas**: líos de jugadores, la directiva, la afición…', emo: 'neutral' },
      { text: 'Cada decisión tiene consecuencias. No hay respuesta perfecta: elige y sé coherente.', emo: 'thinking' }] },
    { id: 'm3', at: 3, feats: ['vestuario', 'enventa'], go: ['squad'], lines: [
      { text: 'Ya conoces un poco a la plantilla. A partir de hoy verás el **vestuario** en Plantilla: quién manda ahí dentro y los momentos que piden una charla.', emo: 'thinking' },
      { text: 'Y en el **Mercado** tienes la lista de **jugadores en venta** de otros clubes. Ahí salen gangas… con su motivo.', emo: 'neutral' }] },
    { id: 'm4', at: 5, feats: ['taquilla', 'marketing'], go: ['club', 'commercial'], lines: [
      { text: 'Hablemos del dinero de la grada. En Club → Comercial ya decides el precio de la **entrada** y del **carné de socio**.', emo: 'thinking' },
      { text: 'Y el **marketing**: campañas para ganar afición y vender camisetas. Ojo con lo que gastas.', emo: 'neutral' }] },
    { id: 'm5', at: 7, feats: ['tecnicos', 'historial'], go: ['club', 'staff'], lines: [
      { text: 'Hora de rodearte bien: ya puedes elegir tu **cuerpo técnico**. Segundo, preparador físico, ojeadores… En Club → Técnicos.', emo: 'proud' },
      { text: 'Un buen preparador físico vale más que un fichaje que se pasa el año lesionado. Hazme caso.', emo: 'laugh' }] },
    { id: 'm6', at: 9, feats: ['filial', 'previa'], go: ['squad', 'res'], lines: [
      { text: 'Te presento la **cantera**: el club tiene un **filial** que compite cada semana. Lo tienes en Plantilla → Filial.', emo: 'happy' },
      { text: 'Y antes de los partidos grandes, la prensa querrá una **previa**. Lo que digas también se juega.', emo: 'thinking' }] },
    { id: 'm7', at: 11, feats: ['panel', 'presupuestos', 'prestamos'], go: ['home'], lines: [
      { text: 'Ya tienes cabeza de mánager. Te abro el **Panel TOUCHLINE//OS** en Inicio: el rival por dentro, rumores y un plan para cada partido.', emo: 'proud' },
      { text: 'Y en Club ya puedes **ampliar el presupuesto salarial** a costa de los fichajes, o pedir un **préstamo**. Herramientas de mayores: úsalas con cabeza.', emo: 'thinking' }] },
    { id: 'm8', at: S => half(S), feats: ['cesiones'], go: ['market', 'loans'], lines: [
      { text: 'Media temporada. Te enseño las **cesiones**: prestar a quien no juega para que crezca, o pedir a alguien que te tape un hueco.', emo: 'thinking' }] },
    { id: 'm9', season: 2, feats: ['estadio', 'tiendas'], go: ['club', 'tiendas'], lines: [
      { text: 'Segunda temporada, míster. El club confía en ti para crecer **fuera del campo**.', emo: 'proud' },
      { text: 'Ya puedes **ampliar el estadio** y los palcos, y abrir **tiendas por el mundo**. Empieza cerca de casa: la afición se gana poco a poco.', emo: 'thinking' }] },
    { id: 'rojo', when: S => S.clubs[S.user].cash < 0, feats: ['prestamos'], go: ['club', 'commercial'], lines: [
      { text: 'Estamos en **números rojos**. Te enseño una herramienta antes de tiempo: los **préstamos**, en Club → Comercial. Pide lo justo.', emo: 'worried' }] }
  ];

  const st = S => S.unlock;
  const on = S => !!(S && S.unlock && S.mode !== 'tour');
  /** Jornadas de liga dirigidas (todas las temporadas). */
  function played(S) { const u = st(S); return u ? u.base + (S.week || 0) : 0; }
  function seasonN(S) { const u = st(S); return u ? S.season - u.start + 1 : 1; }
  function stepAt(S, s) { return typeof s.at === 'function' ? s.at(S) : s.at; }
  function due(S, s) {
    if (s.season) return seasonN(S) >= s.season;
    if (s.when) { try { return !!s.when(S); } catch (e) { return false; } }
    return played(S) >= stepAt(S, s);
  }
  /** ¿Está disponible? (en el modo torneo y en partidas antiguas, todo) */
  function has(S, id) { if (!on(S)) return true; return !!st(S).got[id]; }
  /** Cuándo llega algo que aún no tienes, dicho con palabras. */
  function whenTxt(S, id) {
    const s = STEPS.find(x => x.feats.includes(id) && x.id !== 'rojo');
    if (!s) return 'más adelante';
    if (s.season) return 'la próxima temporada';
    if (s.when) return 'cuando subas de nivel como mánager';
    const left = stepAt(S, s) - played(S);
    return left <= 1 ? 'tras la próxima jornada' : `dentro de ${left} jornadas`;
  }

  function init(S) {
    if (S.unlock || S.user == null) return;
    const fresh = (S.week || 0) === 0 && !(S.history && S.history.length);
    S.unlock = { got: {}, fresh: {}, done: {}, base: 0, start: S.season, season: S.season, lastWeek: 0 };
    if (!fresh) { for (const id in FEAT) S.unlock.got[id] = 1; for (const s of STEPS) S.unlock.done[s.id] = 1; }   // partida ya empezada: todo
  }
  /** Tras cada jornada: suma, desbloquea lo que toque y lo presenta el Profe (un hito por vez). */
  function check(S) {
    if (!on(S)) return false;
    const u = st(S);
    if (u.season !== S.season) { u.base += u.lastWeek || 0; u.season = S.season; }
    u.lastWeek = S.week || 0;
    const early = u.early || {};
    for (const s of STEPS) {
      const pre = s.feats.some(id => early[id]);
      if (u.done[s.id] || (!due(S, s) && !pre)) continue;
      // Si estás en la sala de prensa, el Profe espera a que salgas
      if (document.getElementById('prensa')) { if (!check._w) check._w = setTimeout(() => { check._w = 0; if (TL.Game.S === S && check(S) && TL.UI.render) TL.UI.render(true); }, 2500); return false; }
      const nuevo = s.feats.filter(id => !u.got[id] || early[id]);
      u.done[s.id] = 1;
      if (!nuevo.length) continue;
      for (const id of nuevo) { if (!u.got[id]) u.got[id] = [S.season, S.week]; delete early[id]; if (FEAT[id].tab) u.fresh[id] = 1; }
      announce(S, s, nuevo);
      return true;
    }
    return false;
  }
  /** Se abre ya (sin esperar a la comprobación de después de la jornada) y el Profe lo presenta en cuanto pueda.
   *  Lo usa la rueda de prensa: el primer partido ya la tiene, justo cuando el Profe dice que viene. */
  function grantEarly(S, id) {
    if (!on(S) || !FEAT[id]) return;
    const u = st(S);
    if (u.got[id]) return;
    u.got[id] = [S.season, S.week];
    (u.early || (u.early = {}))[id] = 1;
  }
  /** ¿Toca ya presentarlo? (el hito aún no se ha anunciado) */
  const pending = (S, id) => on(S) && !STEPS.filter(x => x.feats.includes(id) && x.id !== 'rojo').every(x => st(S).done[x.id]);
  function announce(S, s, nuevo) {
    const names = nuevo.map(id => FEAT[id].n);
    TL.Game.mail(S, `Nuevo: ${names.join(' · ')}`, `${s.lines.map(l => l.text.replace(/\*\*/g, '')).join(' ')}`, 'good');
    const go = s.go;
    const navigate = () => { if (!go) return; TL.UI.tab = go[0]; if (go[0] === 'club') TL.UI.clubTab = go[1] || 'summary'; if (go[0] === 'market' && go[1]) TL.UI.market.tab = go[1]; if (go[0] === 'squad' && go[1]) TL.UI.squadTab = go[1]; TL.UI.render(false); };
    if (TL.Mentor && TL.Mentor.on()) {
      const lines = s.lines.slice();
      if (go) lines.push({ text: '¿Te lo enseño?', emo: 'happy', choices: [
        { label: 'Llévame', value: 'go', fx: () => setTimeout(navigate, 250) },
        { label: 'Luego', value: 'no', reply: { text: 'Cuando quieras. Lo tienes marcado como **nuevo**.', emo: 'neutral' } }] });
      TL.Mentor.say(lines, { dim: true }).then(() => TL.Game.save());
    } else {
      TL.UI.toast(`🔓 Nuevo: ${names.join(' · ')}`);
      TL.Game.save();
    }
    if (TL.SFX && TL.SFX.levelUp) TL.SFX.levelUp();
  }
  /** Al visitar una pestaña o sub-pestaña, deja de marcarse como nueva. */
  function seen(S, tab, sub) {
    if (!on(S)) return;
    const u = st(S);
    for (const id in u.fresh) { const f = FEAT[id]; if (f && f.tab === tab && (!f.sub || f.sub === sub)) delete u.fresh[id]; }
  }
  /** ¿Hay algo nuevo sin ver en esta pestaña (o sub-pestaña)? */
  function isFresh(S, tab, sub) {
    if (!on(S)) return false;
    return Object.keys(st(S).fresh).some(id => { const f = FEAT[id]; return f && f.tab === tab && (sub == null || f.sub === sub); });
  }
  /** Lo próximo del camino (para la tarjeta de Inicio). */
  function next(S) {
    if (!on(S)) return null;
    const u = st(S);
    const left = STEPS.filter(s => !u.done[s.id] && s.id !== 'rojo' && !s.feats.every(id => u.got[id]));
    if (!left.length) return null;
    const byJ = left.filter(s => !s.when && !s.season).sort((a, b) => stepAt(S, a) - stepAt(S, b))[0];
    const s = byJ || left.find(x => x.season) || left[0];
    const prevAt = STEPS.filter(x => !x.when && !x.season && u.done[x.id]).map(x => stepAt(S, x)).sort((a, b) => b - a)[0] || 0;
    const total = Object.keys(FEAT).length, got = Object.keys(u.got).filter(id => FEAT[id]).length;
    return { names: s.feats.filter(id => !u.got[id]).map(id => FEAT[id].n), when: s.season ? 'la próxima temporada' : s.when ? 'al subir de nivel' : (stepAt(S, s) - played(S) <= 1 ? 'tras la próxima jornada' : `en ${stepAt(S, s) - played(S)} jornadas`),
      pct: s.season || s.when ? 1 : U.clamp((played(S) - prevAt) / Math.max(1, stepAt(S, s) - prevAt), 0, 1), got, total };
  }
  TL.UI.actions.locked = el => { const S = TL.Game.S, id = el.dataset.id; TL.UI.toast(`🔒 ${FEAT[id] ? FEAT[id].n : 'Esto'} llega ${whenTxt(S, id)}.`); };

  TL.Unlock = { FEAT, STEPS, init, check, has, whenTxt, seen, isFresh, next, played, grantEarly, pending };
})();
