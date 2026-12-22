/* TOUCHLINE — perfil del mánager: experiencia, niveles y árbol de habilidades */
(function () {
  'use strict';
  const TL = window.TL;
  const U = { clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };

  const TREE = [
    { id: 'tac', name: 'Táctica', icon: '🧠', ic: 'bulb', col: '#5ab0ff', ang: 0, nodes: [
      { id: 'tac1', name: 'Pizarra', max: 3, desc: '+1% de rendimiento del equipo por nivel.' },
      { id: 'tac2', name: 'Lectura del partido', max: 3, desc: 'La mentalidad rinde un 4% más por nivel y el equipo aprieta mejor cuando pierde.' },
      { id: 'tac3', name: 'Maestro táctico', max: 3, desc: '+1% de rendimiento por nivel contra rivales de más nivel.' },
      { id: 'ks_tac', name: 'Genio de la pizarra', max: 1, cost: 2, ks: true, desc: '+1,5% de rendimiento del equipo y +1% más contra los grandes.' }
    ] },
    { id: 'mot', name: 'Motivación', icon: '🔥', ic: 'fire', col: '#ff7a45', ang: 315, nodes: [
      { id: 'mot1', name: 'Charla de vestuario', max: 3, desc: 'Las charlas del descanso tienen un 35% más de efecto por nivel.' },
      { id: 'mot2', name: 'Gestión de egos', max: 3, desc: 'La moral cae un 15% menos y hay un 15% menos de conflictos por nivel.' },
      { id: 'mot3', name: 'Líder del vestuario', max: 3, desc: '+4 de moral base y la directiva pierde la paciencia un 10% más despacio por nivel.' },
      { id: 'ks_mot', name: 'Vestuario de hierro', max: 1, cost: 2, ks: true, desc: 'La moral cae un 15% menos y +3 de moral base.' }
    ] },
    { id: 'fis', name: 'Preparación física', icon: '💪', ic: 'dumbbell', col: '#3fd18a', ang: 45, nodes: [
      { id: 'fis1', name: 'Pretemporada', max: 3, desc: '-10% de cansancio por partido por nivel.' },
      { id: 'fis2', name: 'Prevención', max: 3, desc: '-15% de probabilidad de lesión por nivel.' },
      { id: 'fis3', name: 'Fisioterapia', max: 3, desc: '-15% de duración de las lesiones por nivel.' },
      { id: 'ks_fis', name: 'Ciencia del deporte', max: 1, cost: 2, ks: true, desc: '-8% de cansancio, -10% de lesiones y -10% de duración de las lesiones.' }
    ] },
    { id: 'can', name: 'Cantera', icon: '🌱', ic: 'sprout', col: '#9be15d', ang: 90, nodes: [
      { id: 'can1', name: 'Ojeadores juveniles', max: 3, desc: '+3 de potencial en los canteranos por nivel. Además te afinan el ojo: la horquilla del potencial se estrecha (tuyos y de fuera) y en las listas un brote marca a los jóvenes con mucho recorrido. Con el nivel 3, el techo de los tuyos se ve claro.' },
      { id: 'can2', name: 'Desarrollo', max: 3, desc: '+12% de progresión de los jugadores de 23 años o menos por nivel.' },
      { id: 'can3', name: 'Academia de élite', max: 2, desc: '+1 canterano por temporada por nivel.' },
      { id: 'ks_can', name: 'Fábrica de talento', max: 1, cost: 2, ks: true, desc: '+3 de potencial en los canteranos, +10% de progresión de los jóvenes y un canterano más por temporada.' }
    ] },
    { id: 'neg', name: 'Negocios', icon: '💼', ic: 'briefcase', col: '#f2c94c', ang: 135, nodes: [
      { id: 'neg1', name: 'Negociador', max: 3, desc: '-5% en traspasos y en los salarios que piden los jugadores por nivel.' },
      { id: 'neg2', name: 'Imagen pública', max: 3, bloq: ['machista', 'facha'], desc: '+8% en ofertas de patrocinio y +10% de efecto del marketing por nivel.' },
      { id: 'neg3', name: 'Mano con la directiva', max: 3, desc: '+5% de presupuesto salarial y -0,5 puntos de interés en préstamos por nivel.' },
      { id: 'ks_neg', name: 'Tiburón de los despachos', max: 1, cost: 2, ks: true, desc: '-5% en traspasos y salarios, +8% en patrocinios y +3% de presupuesto salarial.' }
    ] },
    { id: 'pre', name: 'Medios', icon: '🎤', ic: 'mic', col: '#c38bff', ang: 180, nodes: [
      { id: 'pre1', name: 'Don de gentes', max: 3, desc: 'En rueda de prensa, la sala aguanta un susto más. En el nivel 2 se te ocurre una respuesta más por pregunta y en el 3 ningún periodista te guarda rencor.' },
      { id: 'pre2', name: 'Portavoz', max: 1, desc: 'Puedes mandar al jefe de prensa a la rueda de prensa y saltártela sin consecuencias.' },
      { id: 'pre3', name: 'Rotación mediática', max: 3, desc: 'Los jugadores que te acompañan a la prensa se desgastan menos y se hartan más despacio de repetir, por nivel.' },
      { id: 'pre4', name: 'Mente fría', max: 3, desc: 'Cuando te aprietan, se te ilumina el dato del acta que importa. En el nivel 2, la primera vez que cortas no tensa la sala y en el 3 rectificas a tiempo la primera vez que te iban a pillar.' },
      { id: 'pre5', name: 'Discurso renovado', max: 2, desc: 'En cada rueda de prensa puedes pensártelo mejor y cambiar las respuestas que se te ocurren: una vez por nivel.' },
      { id: 'ks_pre', name: 'Estrella mediática', max: 1, cost: 2, ks: true, desc: '+15% de efecto del marketing y +4% en patrocinios: las marcas te quieren en la foto.' }
    ] },
    { id: 'arb', name: 'Árbitros', icon: '⚖️', ic: 'scales', col: '#7fd3e6', ang: 270, nodes: [
      { id: 'arb1', name: 'Ojo arbitral', max: 3, desc: 'Tu impresión de las decisiones del árbitro acierta más por nivel (nunca del todo).' },
      { id: 'arb2', name: 'Mano izquierda', max: 2, bloq: ['conspiranoico'], desc: 'Reclamar te cuesta menos tarjetas y el árbitro pierde la paciencia más despacio, por nivel.' },
      { id: 'arb3', name: 'Manías del árbitro', max: 2, desc: 'Estudias a cada colegiado: tus jugadores ven un 5% menos de tarjetas por nivel.' },
      { id: 'ks_arb', name: 'Respeto arbitral', max: 1, cost: 2, ks: true, desc: 'Un nivel más de Ojo arbitral y de Mano izquierda (aunque ya estén al máximo).' }
    ] },
    { id: 'dis', name: 'Disciplina', icon: '🟨', ic: 'flag', col: '#ffd23f', ang: 225, nodes: [
      { id: 'dis1', name: 'Juego limpio', max: 3, desc: '-8% de tarjetas por nivel.' },
      { id: 'dis2', name: 'Código de conducta', max: 3, desc: '-15% de escándalos extradeportivos por nivel.' },
      { id: 'dis3', name: 'Gabinete de crisis', max: 3, desc: '-20% de impacto de las polémicas (multas, moral, afición) por nivel.' },
      { id: 'ks_dis', name: 'Tolerancia cero', max: 1, cost: 2, ks: true, desc: '-10% de tarjetas y -15% de escándalos.' }
    ] },
    // Puentes: unen dos ramas vecinas y se alcanzan desde cualquiera de las dos
    { id: 'br', name: 'Puentes', icon: '🧩', ic: 'puzzle', col: '#e8e8e0', bridge: true, nodes: [
      { id: 'br_presion', name: 'Presión alta', max: 1, desc: 'Tácticas que se aguantan con piernas: el equipo aprieta mejor cuando pierde y se cansa un 5% menos.' },
      { id: 'br_chavales', name: 'Cuidar a los chavales', max: 1, desc: '+8% de progresión de los jóvenes y sus lesiones duran un 8% menos.' },
      { id: 'br_escaparate', name: 'Escaparate', max: 1, desc: 'La cantera vende: +2 de potencial en los canteranos y -3% en traspasos y salarios.' },
      { id: 'br_rrpp', name: 'Relaciones públicas', max: 1, desc: '+6% en patrocinios y +10% de efecto del marketing.' },
      { id: 'br_danos', name: 'Control de daños', max: 1, desc: '-15% de impacto de las polémicas y -8% de escándalos.' },
      { id: 'br_guante', name: 'Guante blanco', max: 1, desc: '-6% de tarjetas y -5% de conflictos en el vestuario.' },
      { id: 'br_caracter', name: 'Carácter', max: 1, desc: 'Las charlas del descanso rinden un 20% más y hay un 10% menos de conflictos.' },
      { id: 'br_ganadora', name: 'Mentalidad ganadora', max: 1, desc: 'La mentalidad rinde un 2% más y +2 de moral base.' }
    ] },
    // Tu sello: habilidades que solo existen para quien eres de verdad (tu personalidad, ya con mote: js/persona.js).
    // Ninguna pide la anterior. Si cambias de personalidad, la que compraste se queda dormida hasta que vuelvas a serlo.
    { id: 'sel', name: 'Tu sello', icon: '🎭', ic: 'starglow', col: '#ff7ab6', free: true, nodes: [
      { id: 'se_show', name: 'Showman', max: 1, persona: ['gracioso', 'chulo', 'bocazas'], pista: 'Para quien convierte cada rueda de prensa en un monólogo.',
        desc: 'Tus respuestas con humor o con ambición entusiasman más a la grada, y tu muletilla se hace famosa el doble de rápido.' },
      { id: 'se_goma', name: 'Muro de goma', max: 1, persona: ['tibio', 'timido', 'pasota'], pista: 'Para quien no se moja ni bajo la lluvia.',
        desc: 'Cortar una pregunta ya no tensa la sala: rebota.' },
      { id: 'se_puno', name: 'Puño de hierro', max: 1, persona: ['despota', 'profesor'], pista: 'Para quien manda con la pizarra… o con el látigo.',
        desc: 'Las respuestas exigentes sientan la mitad de mal en el vestuario.' },
      { id: 'se_familia', name: 'Familia', max: 1, persona: ['padre', 'pandillero', 'curante'], pista: 'Para quien trata al vestuario como a su casa.',
        desc: 'Quien te acompaña a la prensa se desgasta la mitad y le puedes pasar el micro dos veces.' },
      { id: 'se_aura', name: 'Aura de leyenda', max: 1, persona: ['leyenda'], pista: 'Para quien ya tiene sitio en la historia del club.',
        desc: 'Las derrotas restan la mitad de confianza a la directiva.' },
      { id: 'se_trinchera', name: 'Trinchera', max: 1, persona: ['lloron', 'conspiranoico', 'polemista'], pista: 'Para quien ve enemigos en cada esquina… y lo dice.',
        desc: 'Cuando reclamas al árbitro, la grada se viene arriba y empuja al equipo un rato.' },
      { id: 'se_causa', name: 'La causa', max: 1, persona: ['progre', 'comunista'], pista: 'Para quien lleva una pancarta en el bolsillo.',
        desc: 'Las preguntas de sociedad te suman el doble de afición y nunca te dejan mal en los titulares.' },
      { id: 'se_encanto', name: 'Encanto', max: 1, persona: ['ligon'], pista: 'Para quien conquista hasta a los periodistas.',
        desc: 'Los titulares retorcidos se desinflan más de la mitad de las veces.' },
      { id: 'se_sincomplejos', name: 'Sin complejos', max: 1, persona: ['facha', 'machista'], pista: 'Para quien vive en otro siglo y presume de ello.',
        desc: 'Las respuestas polémicas y duras te ganan a los tuyos en la grada. A cambio, las marcas huyen: −15% en patrocinios.' }
    ] }
  ];
  // ------------------------------------------------------------ El grafo
  // En el centro estás tú. Cada rama sale hacia su lado (ang, en grados desde arriba y en el sentido del reloj): primero
  // su base, luego se abre en dos y al final está su maestría (cuesta 2 puntos). Los puentes unen ramas vecinas. Un nodo
  // se puede aprender cuando tienes alguno de sus vecinos; los demás se ven en la niebla o ni se ven.
  // Posición de cada nodo: [desvío en grados respecto a su rama, distancia al centro]
  const POS = {
    1: [0, 120], a: [-11, 215], b: [11, 215], ks: [0, 305]
  };
  const SHAPE = {   // [base, abre a, abre b, maestría] y enlaces extra
    tac: ['tac1', 'tac2', 'tac3', 'ks_tac'], mot: ['mot1', 'mot2', 'mot3', 'ks_mot'], fis: ['fis1', 'fis2', 'fis3', 'ks_fis'],
    can: ['can1', 'can2', 'can3', 'ks_can'], neg: ['neg1', 'neg2', 'neg3', 'ks_neg'], dis: ['dis1', 'dis2', 'dis3', 'ks_dis'],
    arb: ['arb1', 'arb2', 'arb3', 'ks_arb'], pre: ['pre1', 'pre2', 'pre4', 'ks_pre']
  };
  // Puente: [id, rama de la izquierda (su nodo b), rama de la derecha (su nodo a)]
  const BRIDGES = [['br_presion', 'tac', 'fis'], ['br_chavales', 'fis', 'can'], ['br_escaparate', 'can', 'neg'], ['br_rrpp', 'neg', 'pre'],
    ['br_danos', 'pre', 'dis'], ['br_guante', 'dis', 'arb'], ['br_caracter', 'arb', 'mot'], ['br_ganadora', 'mot', 'tac']];

  const NODE = {};
  TREE.forEach(br => br.nodes.forEach((n, i) => { NODE[n.id] = { ...n, branch: br.id, tier: i, links: [], cost: n.cost || 1 }; }));
  const BR = {}; TREE.forEach(b => { BR[b.id] = b; });
  const rad = d => d * Math.PI / 180;
  const at = (ang, r) => [Math.round(r * Math.sin(rad(ang)) * 10) / 10, Math.round(-r * Math.cos(rad(ang)) * 10) / 10];
  const link = (a, b) => { if (!NODE[a].links.includes(b)) NODE[a].links.push(b); if (b !== 'root' && !NODE[b].links.includes(a)) NODE[b].links.push(a); };
  for (const [br, [n1, a, b, ks]] of Object.entries(SHAPE)) {
    const A0 = BR[br].ang;
    NODE[n1].xy = at(A0 + POS[1][0], POS[1][1]); NODE[a].xy = at(A0 + POS.a[0], POS.a[1]); NODE[b].xy = at(A0 + POS.b[0], POS.b[1]);
    link(n1, 'root'); link(n1, a); link(n1, b);
    if (br === 'pre') {   // Medios es más larga: cada lado sigue un paso más antes de la maestría
      NODE.pre3.xy = at(A0 - 14, 300); NODE.pre5.xy = at(A0 + 14, 300); NODE[ks].xy = at(A0, 378);
      link('pre2', 'pre3'); link('pre4', 'pre5'); link('pre3', ks); link('pre5', ks);
    } else { NODE[ks].xy = at(A0 + POS.ks[0], POS.ks[1]); link(a, ks); link(b, ks); }
  }
  for (const [id, L, R] of BRIDGES) { NODE[id].xy = at(BR[L].ang + 22.5, 268); link(id, SHAPE[L][2]); link(id, SHAPE[R][1]); }
  // Tu sello: órbita pequeña alrededor del centro; solo se ven las que van contigo
  BR.sel.nodes.forEach(n => { NODE[n.id].links = ['root']; NODE[n.id].orbit = true; });
  NODE.root = { id: 'root', name: 'Tú', links: [], xy: [0, 0], branch: null, max: 1 };
  for (const id in NODE) if (id !== 'root' && NODE[id].links.includes('root')) NODE.root.links.push(id);


  function init(S) {
    if (!S.mgr) S.mgr = { xp: 0, level: 1, points: 2, skills: {}, total: 0 };
    return S.mgr;
  }

  const PE = () => TL.Persona;
  /** Nivel comprado, aunque ahora no funcione. */
  function raw(S, id) { return (S.mgr && S.mgr.skills[id]) || 0; }
  /** ¿Tu imagen pública te cierra esta puerta? (solo cuenta la personalidad que ya tiene mote) */
  function closed(S, id) { const n = NODE[id]; return !!(n && n.bloq && PE() && PE().is(S, n.bloq, 2)); }
  /** ¿Eres quien esta habilidad pide? (las de «Tu sello») */
  function fits(S, id) { const n = NODE[id]; return !n || !n.persona || !!(PE() && PE().is(S, n.persona, 2)); }
  /** Nivel que funciona: las de tu sello se duermen si dejas de ser así y las cerradas por tu imagen no rinden. */
  function lvl(S, id) {
    let l = raw(S, id);
    if ((id === 'arb1' || id === 'arb2') && raw(S, 'ks_arb')) l += 1;   // «Respeto arbitral»: un nivel más
    if (!l) return 0;
    const n = NODE[id];
    if (n && (n.persona || n.bloq) && (!fits(S, id) || closed(S, id))) return 0;
    return l;
  }
  /** ¿Lo tienes (aprendido, aunque esté dormido)? El centro siempre. */
  const owned = (S, id) => id === 'root' || raw(S, id) > 0;
  /** ¿Se puede llegar desde lo que ya tienes? (algún vecino aprendido) */
  const reach = (S, id) => !!NODE[id] && NODE[id].links.some(x => owned(S, x));
  /** Cómo se ve en el grafo: 'own' (aprendida), 'open' (a tu alcance), 'fog' (se intuye) u oculta (null). */
  function view(S, id) {
    const n = NODE[id];
    if (!n) return null;
    if (owned(S, id)) return 'own';
    if (n.persona) return fits(S, id) ? 'open' : null;   // las de tu sello solo existen si eres así
    if (reach(S, id)) return 'open';
    return n.links.some(x => x !== 'root' && reach(S, x) && !NODE[x].persona) ? 'fog' : null;
  }
  function xpToNext(level) { return 100 + 25 * level; }

  function can(S, id) {
    const n = NODE[id], cur = lvl(S, id);
    if (!n) return { ok: false, reason: 'Habilidad desconocida' };
    if (raw(S, id) >= n.max) return { ok: false, reason: cur ? 'Nivel máximo' : n.persona ? 'Dormida: ya no eres así' : 'Con la imagen que tienes, esta puerta está cerrada', closed: !cur && !n.persona };
    if (n.persona && !fits(S, id)) return { ok: false, reason: raw(S, id) ? 'Dormida: ya no eres así' : '???', hidden: !raw(S, id) };
    if (closed(S, id)) return { ok: false, reason: 'Con la imagen que tienes, esta puerta está cerrada', closed: true };
    if (!raw(S, id) && !reach(S, id)) { const vis = n.links.filter(x => x !== 'root' && view(S, x)), near = vis.filter(x => view(S, x) === 'open'), nb = (near.length ? near : vis.length ? vis : n.links).map(x => NODE[x].name); return { ok: false, reason: `Antes, aprende ${nb.length > 1 ? nb.slice(0, -1).join(', ') + ' o ' + nb[nb.length - 1] : nb[0]}`, far: true }; }
    if (S.mgr.points < n.cost) return { ok: false, reason: n.cost > 1 ? `Necesitas ${n.cost} puntos` : 'Sin puntos de habilidad', points: true };
    return { ok: true };
  }

  function buy(S, id) {
    const c = can(S, id);
    if (!c.ok) return c;
    S.mgr.skills[id] = raw(S, id) + 1;
    S.mgr.points -= NODE[id].cost;
    return { ok: true, msg: `${NODE[id].name} nivel ${S.mgr.skills[id]}` };
  }

  /** Suma experiencia. Devuelve los niveles subidos. */
  function addXp(S, amount) {
    const m = init(S);
    m.xp += amount; m.total += amount;
    let ups = 0;
    while (m.xp >= xpToNext(m.level)) {
      m.xp -= xpToNext(m.level);
      m.level++; m.points++; ups++;
    }
    if (ups) S._levelUp = (S._levelUp || 0) + ups;
    if (ups && TL.Game) {
      TL.Game.mail(S, '¡Subes de nivel como mánager!',
        `Ahora eres nivel ${m.level}. Tienes ${m.points} punto${m.points > 1 ? 's' : ''} de habilidad para gastar en Club → Mánager.`, 'board');
    }
    return ups;
  }

  /** Bonificaciones derivadas de las habilidades (multiplicadores y sumandos). */
  function B(S) {
    const l = id => lvl(S, id), C = U.clamp;
    return {
      teamBoost: 1 + 0.01 * l('tac1') + 0.015 * l('ks_tac'),
      mentBonus: 0.04 * l('tac2') + 0.02 * l('br_ganadora'),
      chase: 0.02 * l('tac2') + 0.02 * l('br_presion'),
      bigGame: 0.01 * l('tac3') + 0.01 * l('ks_tac'),
      talk: 1 + 0.35 * l('mot1') + 0.2 * l('br_caracter'),
      moraleDrop: C(1 - 0.15 * l('mot2') - 0.15 * l('ks_mot'), 0.4, 1),
      conflict: C(1 - 0.15 * l('mot2') - 0.1 * l('br_caracter') - 0.05 * l('br_guante'), 0.4, 1),
      moraleBase: 4 * l('mot3') + 3 * l('ks_mot') + 2 * l('br_ganadora'),
      boardLoss: (1 - 0.1 * l('mot3')) * (l('se_aura') ? 0.5 : 1),
      fatigue: C(1 - 0.1 * l('fis1') - 0.08 * l('ks_fis') - 0.05 * l('br_presion'), 0.55, 1),
      injury: C(1 - 0.15 * l('fis2') - 0.1 * l('ks_fis'), 0.4, 1),
      injDur: C(1 - 0.15 * l('fis3') - 0.1 * l('ks_fis') - 0.08 * l('br_chavales'), 0.4, 1),
      youthPot: 3 * l('can1') + 3 * l('ks_can') + 2 * l('br_escaparate'),
      youthGrowth: 1 + 0.12 * l('can2') + 0.1 * l('ks_can') + 0.08 * l('br_chavales'),
      youthExtra: l('can3') + l('ks_can'),
      neg: C(1 - 0.05 * l('neg1') - 0.05 * l('ks_neg') - 0.03 * l('br_escaparate'), 0.75, 1),
      sponsor: (1 + 0.08 * l('neg2') + 0.08 * l('ks_neg') + 0.06 * l('br_rrpp') + 0.04 * l('ks_pre')) * (l('se_sincomplejos') ? 0.85 : 1),
      marketing: 1 + 0.1 * l('neg2') + 0.1 * l('br_rrpp') + 0.15 * l('ks_pre'),
      wageBudget: 1 + 0.05 * l('neg3') + 0.03 * l('ks_neg'),
      loanRate: -0.005 * l('neg3'),
      cards: C(1 - 0.08 * l('dis1') - 0.05 * l('arb3') - 0.1 * l('ks_dis') - 0.06 * l('br_guante'), 0.5, 1),
      scandal: C(1 - 0.15 * l('dis2') - 0.15 * l('ks_dis') - 0.08 * l('br_danos'), 0.35, 1),
      crisis: C(1 - 0.2 * l('dis3') - 0.15 * l('br_danos'), 0.3, 1)
    };
  }

  const NEUTRAL = B({ mgr: { skills: {} } });
  /** Bonus para un club concreto: solo el del usuario tiene habilidades. */
  function bonus(S, clubId) { return clubId === S.user ? B(S) : NEUTRAL; }

  TL.Manager = { TREE, NODE, BR, init, lvl, raw, fits, closed, can, buy, addXp, xpToNext, B, bonus, NEUTRAL, view, reach, owned };
})();
