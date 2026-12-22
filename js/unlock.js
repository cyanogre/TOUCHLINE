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
    prima: { n: 'Primas por ganar' },
    ciudad: { n: 'Ciudad deportiva', tab: 'club', sub: 'ciudad' },
    planes: { n: 'El plan del año', tab: 'club', sub: 'summary' },
    estadio: { n: 'Estadio y palcos', tab: 'club', sub: 'commercial' },
    tiendas: { n: 'Tiendas por el mundo', tab: 'club', sub: 'tiendas' },
    // Secreta: no sale en «Tu camino» ni como pestaña bloqueada. No llega sola: se abre si te dejas untar (js/cloacas.js, knock).
    cloacas: { n: 'Las cloacas', tab: 'club', sub: 'cloacas', secret: 1 }
  };
  const half = S => Math.max(12, Math.floor(((S.fixtures && S.fixtures.length) || 38) / 2));
  // Hitos: cuándo llegan y cómo los presenta el Profe
  const STEPS = [
    { id: 'm1', at: 1, feats: ['prensa'], lines: [
      { sel: '[data-act="qp-press"], [data-act="mv-press-now"], [data-act="mv-press"]', text: 'Primer partido en el bolsillo. Y ahora viene lo que nadie te cuenta: cuando un partido da que hablar, al pitido final te espera la **sala de prensa**. Empieza hoy mismo.', emo: 'thinking' },
      { text: 'Entra y te enseño cómo va: te escuchan tres, cada uno quiere oír una cosa distinta y no conviene escaquearse.', emo: 'laugh' }] },
    { id: 'm2', at: 2, feats: ['eventos'], lines: [
      { text: 'El club no se acaba en el césped. Entre partido y partido te irán pasando **cosas**: líos de jugadores, la directiva, la afición…', emo: 'neutral' }],
      tour: [
        { go: ['home'], sel: '#cal-strip', text: 'Mira el **calendario**: entre partido y partido pasan los días. Cuando ocurra algo, se para ahí y te toca decidir.', emo: 'thinking' },
        { text: 'Cada decisión tiene consecuencias. No hay respuesta perfecta: elige y sé coherente. El primero que llegue lo vemos juntos.', emo: 'neutral' }] },
    { id: 'm3', at: 3, feats: ['vestuario', 'enventa'], lines: [
      { text: 'Ya conoces un poco a la plantilla. Te enseño el **vestuario**, que ahí dentro también se ganan partidos.', emo: 'thinking' }],
      tour: [
        { go: ['squad', 'first'], sel: '.locker', text: 'Este es el **vestuario**: arriba, el ambiente; debajo, los **momentos** que piden una charla y los **pesos pesados**, los que mandan ahí dentro.', emo: 'thinking' },
        { sel: '.locker', text: 'Tienes **dos charlas por semana**: úsalas con quien más lo necesite, que los momentos caducan. Y puedes montar **actividades** de equipo para subir el ánimo.', emo: 'neutral' },
        { go: ['market', 'sale'], sel: '[data-tour="mk-sale"]', text: 'Y en el Mercado, los **jugadores en venta** de otros clubes. Cada uno sale con su **motivo** y su **rebaja**: un club con deudas vende barato.', emo: 'happy' }] },
    { id: 'm4', at: 5, feats: ['taquilla', 'marketing'], lines: [
      { text: 'Hablemos del dinero de la grada. Ya decides tú el **carné de socio**, las **entradas** y el **marketing**. Vamos a verlo.', emo: 'thinking' }],
      tour: [
        { go: ['club', 'commercial'], sel: '[data-tour="socios"]', text: 'Los **socios** pagan el carné en verano: dinero seguro aunque vayas mal. Si lo subes mucho, se te van; si lo bajas, llenas pero cobras menos.', emo: 'thinking' },
        { sel: '[data-tour="entradas"]', text: 'El **precio de las entradas** sueltas: más caras, más dinero por partido… pero menos gente y una afición mosqueada. Contra los grandes ya cuestan más solas.', emo: 'neutral' },
        { sel: '[data-tour="marketing"]', text: 'Y el **marketing**: campañas que cuestan dinero y traen afición y camisetas vendidas. Lánzalas cuando el equipo vaya bien, que se nota más.', emo: 'happy' }] },
    { id: 'm5', at: 7, feats: ['tecnicos', 'historial'], lines: [
      { text: 'Hora de rodearte bien. Te presento a tu **cuerpo técnico**.', emo: 'proud' }],
      tour: [
        { go: ['club', 'staff'], sel: '[data-tour="staff"]', text: 'Segundo entrenador, preparador físico, ojeadores… Cada uno mejora una parte del equipo. Aquí ves a los que tienes.', emo: 'thinking' },
        { sel: '[data-tour="contratar"]', text: 'Y aquí **contratas**. Los buenos cobran más: mira qué te hace falta antes de gastar. Un buen preparador físico vale más que un fichaje que se pasa el año lesionado.', emo: 'laugh' },
        { go: ['market', 'log'], sel: '[data-tour="mk-log"]', text: 'En el Mercado tienes también el **historial de traspasos**: quién ha fichado a quién y por cuánto. Te sirve para saber lo que vale un jugador.', emo: 'neutral' }] },
    { id: 'm6', at: 9, feats: ['filial', 'previa'], lines: [
      { text: 'Te presento la **cantera**: el club tiene un **filial** que compite cada semana.', emo: 'happy' }],
      tour: [
        { go: ['squad', 'res'], sel: '[data-tour="filial"]', text: 'Juega su propia **liga**, contra los filiales de los clubes de tu división. Los chavales crecen jugando.', emo: 'happy' },
        { sel: '.res-intro', text: 'Toca a un chaval para **subirlo al primer equipo** cuando esté listo, o baja a alguien que necesite minutos. Y antes de los partidos grandes llegará la **previa** con la prensa: esa la vemos cuando toque.', emo: 'thinking' }] },
    { id: 'm7', at: 11, feats: ['panel', 'presupuestos', 'prestamos'], lines: [
      { text: 'Ya tienes cabeza de mánager. Te abro tres herramientas de mayores; vamos una a una.', emo: 'proud' }],
      tour: [
        { go: ['home'], sel: '.ntc[data-tab="stats"]', text: 'El **Panel TOUCHLINE//OS**: pregúntale lo que quieras (hasta con la voz), mira al rival por dentro, tu vestuario como una constelación y la temporada jugada cientos de veces.', emo: 'proud' },
        { go: ['club', 'summary'], sel: '[data-tour="presupuestos"]', text: 'Aquí puedes **mover dinero** entre fichajes y salarios: más sueldo para retener a los buenos, a costa de fichar menos.', emo: 'thinking' },
        { go: ['club', 'commercial'], sel: '[data-tour="prestamos"]', text: 'Y los **préstamos**: dinero ya, que devuelves cada semana con intereses. Pide lo justo, que a la directiva no le gustan las deudas.', emo: 'worried' }] },
    { id: 'm5b', at: 8, feats: ['prima'], lines: [
      { text: 'Truco de perro viejo: en **Tácticas** puedes prometer una **prima por ganar**. Salen mordiendo la primera media hora y solo la pagas si ganáis. Guárdala para un partido que importe.', emo: 'laugh' }] },
    { id: 'm7b', at: 14, feats: ['ciudad'], lines: [
      { text: 'Los fichajes se van. Los ladrillos se quedan. Te enseño la **ciudad deportiva**.', emo: 'proud' }],
      tour: [
        { go: ['club', 'ciudad'], sel: '.ob-card', text: 'Cinco **obras**, y cada una hace una cosa: curar antes a un lesionado, traerte un chollo en cada mercado… Lee qué hace el siguiente nivel antes de pagar.', emo: 'thinking' },
        { sel: '.ob-card .btn', text: 'Se paga al empezar, tarda unas **semanas** y después cuesta algo cada semana. De una en una: empieza por lo que más te duela.', emo: 'neutral' }] },
    { id: 'm8', at: S => half(S), feats: ['cesiones'], lines: [
      { text: 'Media temporada. Te enseño las **cesiones**.', emo: 'thinking' }],
      tour: [
        { go: ['market', 'loans'], sel: '[data-tour="cedidos"]', text: 'Presta a quien no juega para que coja minutos en otro club y vuelva mejor.', emo: 'thinking' },
        { sel: '[data-tour="pedir-cedidos"]', text: 'Y al revés: **pide cedido** a alguien que no cuenta en su club. Te tapa un hueco sin pagar traspaso.', emo: 'happy' }] },
    { id: 'm8b', season: 2, feats: ['planes'], lines: [
      { text: 'Verano nuevo, cuentas nuevas. La directiva te propone un **plan del año**: más dinero a cambio de quedar más arriba, o ahorrar y que te lo premien. Lo tienes en el **buzón** y en **Club, Resumen**, hasta que cierre el mercado.', emo: 'thinking' }] },
    { id: 'm9', season: 2, feats: ['estadio', 'tiendas'], lines: [
      { text: 'Segunda temporada, míster. El club confía en ti para crecer **fuera del campo**.', emo: 'proud' }],
      tour: [
        { go: ['club', 'commercial'], sel: '[data-tour="estadio"]', text: 'Ya puedes **ampliar el estadio**: varias semanas de obras, pero más entradas cada partido. En Socios tienes también los **palcos VIP**, que dejan mucho dinero.', emo: 'thinking' },
        { go: ['club', 'tiendas'], wait: 1100, sel: '.td-card', text: 'Y las **tiendas por el mundo**. Empieza por tu ciudad, donde la afición es tuya: toca una ciudad para ver cuánto venderías y lo que cuesta abrir.', emo: 'happy' }] },
    // La corrupción: tarde, cuando ya llevas media temporada en la segunda. El Profe no la aprueba.
    { id: 'm10', secret: 1, when: S => !!(S.clo && S.clo.door && S.clo.door.in), feats: ['cloacas'], lines: [
      { text: 'Míster, te has quedado el **sobre**. Desde hoy estás en una libreta que no se borra: las **cloacas**. Yo no he visto nada.', emo: 'worried' }],
      tour: [
        { go: ['club', 'cloacas'], sel: '.cl-intro', text: 'Aquí se hacen **favores**. Se empieza por la **picaresca**: un jamón, unas entradas, una avería oportuna. Cada uno sube la **sospecha** y a veces deja un **cabo suelto**. Más abajo no se baja pagando: cuando te conozcan, alguien te lo ofrecerá.', emo: 'worried' },
        { sel: '.cl-how-box', text: 'Con mucha sospecha o varios cabos sueltos, alguien abre un **expediente**. Si ganas, el palco te tapa a medias; si no, te deja caer. Tú verás, chaval.', emo: 'thinking' }] },
    { id: 'rojo', when: S => S.clubs[S.user].cash < 0, feats: ['prestamos'], lines: [
      { text: 'Estamos en **números rojos**. Te enseño una herramienta antes de tiempo: los **préstamos**.', emo: 'worried' }],
      tour: [
        { go: ['club', 'commercial'], sel: '[data-tour="prestamos"]', text: 'Aquí los tienes. Pide **lo justo** para salir del rojo y devuélvelo en cuanto puedas.', emo: 'worried' }] }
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
    if (!s || s.secret) return 'más adelante';
    if (s.season) return 'la próxima temporada';
    if (s.when) return 'cuando subas de nivel como mánager';
    const left = stepAt(S, s) - played(S);
    return left <= 1 ? 'tras la próxima jornada' : `dentro de ${left} jornadas`;
  }

  function init(S) {
    if (S.unlock || S.user == null) return;
    const fresh = (S.week || 0) === 0 && !(S.history && S.history.length);
    S.unlock = { got: {}, fresh: {}, done: {}, base: 0, start: S.season, season: S.season, lastWeek: 0 };
    // Partida ya empezada (de antes de que se guardara la progresión): todo, menos lo secreto, que se gana jugando
    if (!fresh) { for (const id in FEAT) if (!FEAT[id].secret) S.unlock.got[id] = 1; for (const s of STEPS) if (!s.secret) S.unlock.done[s.id] = 1; }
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
      if (nuevo.includes('planes') && TL.Eco) TL.Eco.planMail(S);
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
    // Una sola explicación: si el Profe la cuenta, el buzón solo lo apunta; sin el Profe, el buzón la guarda entera
    const full = s.lines.concat(s.tour || []).map(l => l.text.replace(/\*\*/g, '')).join(' ');
    const guided = TL.Mentor && TL.Mentor.on();
    TL.Game.mail(S, `Nuevo: ${names.join(' · ')}`, guided ? 'El Profe te lo ha enseñado. Si quieres repasarlo, pulsa el ? de arriba.' : full, 'good');
    // El Profe te lleva de la mano: lo presenta, te lleva a su pantalla y te enseña cada parte
    const tour = (s.tour || []).map(l => ({ ...l }));
    if (TL.Mentor && TL.Mentor.on()) {
      // El Profe en una línea: lo presenta y pregunta. La visita guiada, solo si la quieres; si no, la explicación va al buzón
      const all = s.lines.map(l => ({ ...l })).concat(tour), msg = S.inbox[0];
      const lines = all.length <= 3 ? all : [Object.assign({}, all[0], { choices: [
        { label: 'Enséñamelo', value: 'go', reply: all.slice(1) },
        { label: 'Luego', value: 'later', fx: () => { if (msg) { msg.body = full; msg.read = false; } },
          reply: { text: 'Hecho. Te lo dejo apuntado en el **buzón**, y si me necesitas, pulsa el **?** de arriba.', emo: 'happy' } }] })];
      TL.Mentor.say(lines, { dim: true }).then(() => { for (const id of nuevo) delete st(S).fresh[id]; TL.Game.save(); });
    } else {
      // Sin el Profe: un aviso corto (la pestaña queda marcada como nueva) y la explicación entera en el buzón
      TL.UI.toast(`🔓 Nuevo: ${names.join(' · ')}. Te lo explico en el buzón.`);
      TL.Game.save();
    }
    if (TL.SFX && TL.SFX.levelUp) TL.SFX.levelUp();
  }
  /** Las que solo existen en un momento (la sala de prensa, los asuntos del club, la previa): la primera vez, el
   *  Profe lo explica ahí mismo. Devuelve una promesa que se resuelve al acabar (o en el acto si ya lo viste). */
  const FIRST = {
    // La rueda de prensa, paso a paso: cada cosa se cuenta cuando toca. El botón de la interrogación de la sala repite
    // lo del momento en que estés.
    pr_acomp: [
      { sel: '#prensa .pr-ears', text: 'Tu primera rueda de prensa, míster. Hablas para los periodistas, pero **te escuchan tres**: el vestuario, el presidente y la grada.', emo: 'laugh' },
      { sel: '#prensa .pr-ears', text: 'Cada uno te **pide una cosa**. Contentar a los tres se puede… pero es más raro que un lateral que centre bien.', emo: 'thinking' },
      { sel: '#prensa .pr-as', text: '¿Te llevas a alguien? Si te aprietan, le **pasas el micro** una vez. Según su carácter, te salva o te hunde.', emo: 'neutral' }],
    pr_elige: [
      { sel: '#prensa .pr-as', text: '**Lee** lo que vas a decir y elige. Piensa en lo que te han pedido esos tres.', emo: 'neutral' },
      { sel: '#prensa .pr-acta', text: 'Esto es **el acta**: lo que pasó de verdad. Si presumes de lo que no pone aquí, te pueden **pillar**.', emo: 'thinking' },
      { sel: '#prensa .pr-rule', text: 'Mira **quién pregunta**. Unos comprueban los datos, otros retuercen lo que dices y otros te dejan hablar.', emo: 'neutral' }],
    pr_aprieta: [
      { sel: '#prensa .pr-ears', text: 'Ya ves **cómo les ha sentado**. Verde, bien; rojo, mal. Pero aún no cuenta: ahora te aprietan.', emo: 'thinking' },
      { sel: '#prensa .pr-as', text: 'Si lo **mantienes**, cuenta entero. Si lo **matizas**, la mitad. Si **cortas**, nada… y la sala se tensa.', emo: 'neutral' },
      { sel: '#prensa .pr-temp', text: 'Con la sala **en llamas**, te levantas y te vas. Y eso no le gusta a nadie. Bueno, a la tele sí.', emo: 'laugh' }],
    pr_postura: [
      { sel: '#prensa .pr-as', text: 'Esta va de **ti**, no del partido. Aquí nadie te aprieta: di lo que piensas. Eso sí, se acordarán.', emo: 'thinking' }],
    pr_fin: [
      { sel: '#prensa .pr-stars', text: 'Una **estrella** por cada uno que se va contento.', emo: 'happy' },
      { sel: '#prensa .pr-paper', text: 'Y la **portada** de mañana: lo más gordo que hayas mantenido. Si no mantienes nada, la escriben ellos.', emo: 'laugh' }],
    eventos: [
      { sel: '.sheet .ev-body', text: 'Primer **asunto del club**. Lee bien qué ha pasado y quién está metido.', emo: 'thinking' },
      { sel: '.sheet .ev-opts', text: 'Elige una respuesta. Cada una tiene **consecuencias**: moral, directiva, afición o dinero. No hay respuesta perfecta.', emo: 'neutral' }],
    reunion: [
      { sel: '.sheet .reu-box', text: 'Tu **cuerpo técnico** no es un adorno: cada semana te trae sus **propuestas**, con sus razones. Cuanto mejor es, más **afina**.', emo: 'thinking' },
      { sel: '.sheet .deleg', text: 'Si te fías de ellos, **delega**: lo harán solos y te contarán por qué en el buzón.', emo: 'neutral' }],
    previa: [
      { sel: '#prensa .pr-live', text: 'Esto es la **previa**: hablas antes del partido grande. Lo que digas hoy **se juega el domingo**.', emo: 'thinking' },
      { text: 'Puedes encender a los tuyos… o despertar al rival. No le cuelgues tu frase en su vestuario.', emo: 'laugh' }]
  };
  function first(S, id) {
    if (!S || !TL.Mentor || !TL.Mentor.on() || S.mode === 'tour') return Promise.resolve();
    const m = TL.Mentor.state(S);
    m.seen = m.seen || {};
    if (m.seen['first:' + id]) return Promise.resolve();
    m.seen['first:' + id] = true;
    return TL.Mentor.say(FIRST[id].map(l => ({ ...l })), { dim: true });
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
    const left = STEPS.filter(s => !u.done[s.id] && s.id !== 'rojo' && !s.secret && !s.feats.every(id => u.got[id]));
    if (!left.length) return null;
    const byJ = left.filter(s => !s.when && !s.season).sort((a, b) => stepAt(S, a) - stepAt(S, b))[0];
    const s = byJ || left.find(x => x.season) || left[0];
    const prevAt = STEPS.filter(x => !x.when && !x.season && u.done[x.id]).map(x => stepAt(S, x)).sort((a, b) => b - a)[0] || 0;
    const total = Object.keys(FEAT).filter(id => !FEAT[id].secret).length, got = Object.keys(u.got).filter(id => FEAT[id] && !FEAT[id].secret).length;
    return { names: s.feats.filter(id => !u.got[id]).map(id => FEAT[id].n), when: s.season ? 'la próxima temporada' : s.when ? 'al subir de nivel' : (stepAt(S, s) - played(S) <= 1 ? 'tras la próxima jornada' : `en ${stepAt(S, s) - played(S)} jornadas`),
      pct: s.season || s.when ? 1 : U.clamp((played(S) - prevAt) / Math.max(1, stepAt(S, s) - prevAt), 0, 1), got, total };
  }
  TL.UI.actions.locked = el => { const S = TL.Game.S, id = el.dataset.id; TL.UI.toast(`🔒 ${FEAT[id] ? FEAT[id].n : 'Esto'} llega ${whenTxt(S, id)}.`); };

  TL.Unlock = { FEAT, STEPS, FIRST, init, check, has, whenTxt, seen, isFresh, next, played, grantEarly, pending, first };
})();
