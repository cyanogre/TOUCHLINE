/* TOUCHLINE — perfil del mánager: experiencia, niveles y árbol de habilidades */
(function () {
  'use strict';
  const TL = window.TL;

  /*
   * Cada habilidad te da algo que se ve: una orden que dar, un dato que saber o una garantía. Nada de «+X %».
   *   desc  para qué sirve, en una frase
   *   niv   lo que da cada nivel (se suman)
   *   donde en qué pantalla se usa (si hay que hacer algo)
   * {a|b} elige el texto según la plantilla sea masculina o femenina. Lo que hace cada una vive en js/oficio.js.
   */
  const TREE = [
    { id: 'tac', name: 'Táctica', icon: 'bulb', ic: 'bulb', col: '#5ab0ff', ang: 0, nodes: [
      { id: 'tac1', name: 'Pizarra', max: 3, desc: 'Cambiar de idea sin que el equipo se pierda.', niv: [
        'Si cambias de sistema con el partido en juego, el equipo no se desordena. Lo normal son 5 minutos de lío.',
        'Estrenar sistema ya no baja la conjunción.',
        'Jugada ensayada: una vez por partido, el siguiente córner a favor sale como en el entrenamiento. Una de cada cinco acaba en gol.'], donde: 'En el partido, botón Órdenes.' },
      { id: 'tac2', name: 'Lectura del partido', max: 3, desc: 'Saber a qué juega el otro banquillo.', niv: [
        'A partir del minuto 15 sabes a qué juega el rival: cómo ataca, dónde aprieta y dónde defiende.',
        'Lo sabes antes de empezar.',
        'Y te marcan el cambio de plan que más daño le haría.'], donde: 'En Tácticas y en el botón Táctica del partido.' },
      { id: 'tac3', name: 'Echar el candado', max: 3, desc: 'Cerrar el partido cuando toca sufrir.', niv: [
        'Una vez por partido, 8 minutos en los que no te pueden marcar, salvo de penalti. A cambio, los tuyos no atacan.',
        'El candado aguanta 12 minutos.',
        'Puedes echarlo dos veces por partido.'], donde: 'En el partido, botón Órdenes.' },
      { id: 'ks_tac', name: 'Genio de la pizarra', max: 1, cost: 2, ks: true, desc: 'Nadie sabe por dónde vas a salir.', niv: [
        'Los rivales dejan de preparar el partido mirando tus planes anteriores. Y tienes una jugada ensayada más por partido.'] }
    ] },
    { id: 'mot', name: 'Motivación', icon: 'fire', ic: 'fire', col: '#ff7a45', ang: 315, nodes: [
      { id: 'mot1', name: 'Charla de vestuario', max: 3, desc: 'Que lo que dices se note en el campo.', niv: [
        'En el descanso ves cómo va a sentar cada charla antes de elegirla.',
        'Palabra a solas: en el descanso te llevas aparte a {uno|una} y juega la segunda parte como si tuviera 6 puntos más de media.',
        'Grito desde la banda: una vez en la segunda parte, el equipo aprieta 10 minutos como {recién salidos|recién salidas} del vestuario.'], donde: 'En el descanso y en el botón Órdenes.' },
      { id: 'mot2', name: 'Gestión de egos', max: 3, desc: 'Apagar incendios antes de que quemen.', niv: [
        'Una charla más por semana con la plantilla.',
        'Puerta cerrada: cada 4 jornadas llamas a alguien descontento y sale de tu despacho contento. Seguro.',
        'La primera bronca de cada temporada entre {compañeros|compañeras} la arregla el capitán sin que llegue a tu mesa.'], donde: 'En la ficha de cada {jugador|jugadora}.' },
      { id: 'mot3', name: 'Líder del vestuario', max: 3, desc: 'Que un mal día no se convierta en una mala racha.', niv: [
        'La derrota que corta una buena racha no baja la moral de nadie.',
        'Si la directiva te da un ultimátum, tienes un partido más para salvarte.',
        'Una vez por temporada, si hay motín, los capitanes te lo dicen a ti y no al presidente.'] },
      { id: 'ks_mot', name: 'Vestuario de hierro', max: 1, cost: 2, ks: true, desc: 'Aquí nadie se borra.', niv: [
        'Nadie de tu plantilla baja de «Normal» de moral, pase lo que pase.'] }
    ] },
    { id: 'fis', name: 'Preparación física', icon: 'dumbbell', ic: 'dumbbell', col: '#3fd18a', ang: 45, nodes: [
      { id: 'fis1', name: 'Recuperación', max: 3, desc: 'Que lleguen con piernas al siguiente partido.', niv: [
        'Cada semana, {los dos titulares más cansados llegan|las dos titulares más cansadas llegan} al partido al 100 %.',
        '{Los|Las} cuatro más {cansados|cansadas}.',
        '{Los|Las} seis más {cansados|cansadas}.'] },
      { id: 'fis2', name: 'Aviso del fisio', max: 3, desc: 'Lesiones que se quedan en un susto.', niv: [
        'Dos veces por temporada, el fisio ve venir una lesión: si cambias {al jugador|a la jugadora} en 5 minutos, no se lesiona.',
        'Cuatro veces por temporada.',
        'Seis veces por temporada.'], donde: 'En el partido. En los resultados rápidos, el cambio se hace solo.' },
      { id: 'fis3', name: 'Fisioterapia', max: 3, desc: 'Volver antes.', niv: [
        'Cada lesión dura una semana menos (como poco, una).',
        'Dos semanas menos.',
        'Tres semanas menos.'] },
      { id: 'ks_fis', name: 'Infiltrar', max: 1, cost: 2, ks: true, desc: 'Jugársela por un partido grande.', niv: [
        'A quien le queden una o dos semanas de baja puede jugar el próximo partido. Si juega, una de cada cuatro veces recae: tres semanas más.'], donde: 'En la ficha de quien esté de baja.' }
    ] },
    { id: 'can', name: 'Cantera', icon: 'sprout', ic: 'sprout', col: '#9be15d', ang: 90, nodes: [
      { id: 'can1', name: 'Ojeadores juveniles', max: 3, desc: 'Pedir lo que necesitas y saber qué te traen.', niv: [
        'Eliges una línea: {el mejor canterano|la mejor canterana} del próximo verano llega para ese puesto. Y calculas mejor el techo de los jóvenes.',
        'Un brote marca en las listas a los jóvenes con mucho recorrido, y afinas todavía más.',
        'El techo de los tuyos se ve claro, sin horquilla.'], donde: 'En Plantilla, Filial.' },
      { id: 'can2', name: 'Proyecto personal', max: 3, desc: 'Hacerte cargo tú de quien más promete.', niv: [
        'Eliges a {un jugador|una jugadora} de 23 años o menos: crece el doble de rápido.',
        'Puedes llevar dos proyectos a la vez.',
        'Tres.'], donde: 'En la ficha de cada joven.' },
      { id: 'can3', name: 'Academia de élite', max: 2, desc: 'Más chavalería cada verano.', niv: [
        '{Un canterano|Una canterana} más cada verano.',
        '{Dos canteranos más|Dos canteranas más} cada verano.'] },
      { id: 'ks_can', name: 'Fábrica de talento', max: 1, cost: 2, ks: true, desc: 'De tu filial salen titulares.', niv: [
        'Cada verano, {uno de los canteranos|una de las canteranas} llega con techo para ser titular en tu equipo. Y cobras el doble cuando otro club traspasa a alguien formado aquí.'] }
    ] },
    { id: 'neg', name: 'Negocios', icon: 'briefcase', ic: 'briefcase', col: '#f2c94c', ang: 135, nodes: [
      { id: 'neg1', name: 'Negociador', max: 3, desc: 'Fichar sin pagar de más.', niv: [
        'Antes de ofertar ves lo mínimo que acepta el club y el sueldo que va a pedir.',
        'Regatear: una vez por mercado, quien ficha por ti firma sin el extra que pide por cambiar de club.',
        '{Los|Las} agentes libres no te cobran prima de fichaje.'], donde: 'Al fichar.' },
      { id: 'neg2', name: 'Imagen pública', max: 3, bloq: ['machista', 'facha'], desc: 'Que las marcas hagan cola.', niv: [
        'Cada espacio de patrocinio tiene una marca más en la mesa.',
        'Ves hasta cuánto puede subir cada marca antes de negociar.',
        'Cuando las haces pujar, ninguna se levanta de la mesa.'], donde: 'En Club, Comercial.' },
      { id: 'neg3', name: 'Mano con la directiva', max: 3, desc: 'Que el presidente saque la cartera.', niv: [
        'Una vez por temporada le pides un extra para fichar. Si confía en ti, te lo da.',
        'El club avala tus préstamos: pides sin intereses.',
        'La primera vez de cada temporada que la caja se quede en rojo, el presidente pone lo que falta.'], donde: 'En la hoja de Dinero.' },
      { id: 'ks_neg', name: 'Tiburón de los despachos', max: 1, cost: 2, ks: true, desc: 'Vender caro, y hoy.', niv: [
        'Una vez por mercado colocas a quien tú digas: un club paga un 30 % más de lo que vale, en el acto.'], donde: 'En la ficha de cada {jugador|jugadora}.' }
    ] },
    { id: 'pre', name: 'Medios', icon: 'mic', ic: 'mic', col: '#c38bff', ang: 180, nodes: [
      { id: 'pre1', name: 'Don de gentes', max: 3, desc: 'Aguantar la sala de prensa.', niv: [
        'La sala aguanta un susto más.',
        'Se te ocurre una respuesta más por pregunta.',
        'Ningún periodista te guarda rencor.'] },
      { id: 'pre2', name: 'Portavoz', max: 1, desc: 'Escaquearte sin que se note.', niv: [
        'Puedes mandar al jefe de prensa y saltarte la rueda sin consecuencias.'] },
      { id: 'pre3', name: 'Rotación mediática', max: 3, desc: 'Que quien te acompaña no acabe harto.', niv: [
        'Puedes llevarte a la misma persona a la prensa dos ruedas seguidas sin que se harte, y tienes a alguien más donde elegir.',
        'Tres ruedas seguidas.',
        'Cuatro ruedas seguidas.'] },
      { id: 'pre4', name: 'Mente fría', max: 3, desc: 'No caer en la trampa.', niv: [
        'Cuando te aprietan, se te ilumina el dato del acta que importa.',
        'La primera vez que cortas a un periodista no tensa la sala.',
        'La primera vez que te iban a pillar, rectificas a tiempo.'] },
      { id: 'pre5', name: 'Discurso renovado', max: 2, desc: 'Pensártelo dos veces.', niv: [
        'Una vez por rueda cambias las respuestas que se te ocurren.',
        'Dos veces.'] },
      { id: 'ks_pre', name: 'Estrella mediática', max: 1, cost: 2, ks: true, desc: 'Las marcas te quieren en la foto.', niv: [
        'Cada vez que sales de la sala con al menos dos contentos, una marca te paga por la imagen.'] }
    ] },
    { id: 'arb', name: 'Árbitros', icon: 'scales', ic: 'scales', col: '#7fd3e6', ang: 270, nodes: [
      { id: 'arb1', name: 'Ojo arbitral', max: 3, desc: 'Saber si te están robando.', niv: [
        'Tu impresión de cada decisión falla menos.',
        'Casi nunca te equivocas.',
        'Lo sabes seguro: si el árbitro ha fallado, te avisan desde el monitor.'], donde: 'En el partido, al lado de cada decisión.' },
      { id: 'arb2', name: 'Mano izquierda', max: 2, bloq: ['conspiranoico'], desc: 'Protestar gratis.', niv: [
        'La primera vez que reclamas en un partido no te cuesta tarjeta.',
        'Las tres primeras.'], donde: 'En el partido, al reclamar.' },
      { id: 'arb3', name: 'Manías del árbitro', max: 2, desc: 'Conocer a quien pita.', niv: [
        'Antes del partido sabes quién pita y si es de sacar tarjetas.',
        'Una vez por partido, el árbitro perdona la segunda amarilla a {uno de los tuyos|una de las tuyas}.'], donde: 'En Tácticas.' },
      { id: 'ks_arb', name: 'Respeto arbitral', max: 1, cost: 2, ks: true, desc: 'Los árbitros te escuchan.', niv: [
        'Si reclamas con razón, la siguiente tarjeta que iba a ver {uno de los tuyos|una de las tuyas} se queda en el bolsillo.'] }
    ] },
    { id: 'dis', name: 'Disciplina', icon: 'flag', ic: 'flag', col: '#ffd23f', ang: 225, nodes: [
      { id: 'dis1', name: 'Recursos', max: 3, desc: 'Ganar en el comité.', niv: [
        'Una vez por temporada recurres una sanción y {el jugador queda libre|la jugadora queda libre} para jugar. Las de más de 4 partidos se quedan en la mitad.',
        'Dos recursos por temporada.',
        'Tres.'], donde: 'En la ficha de quien esté {sancionado|sancionada}.' },
      { id: 'dis2', name: 'Código de conducta', max: 3, desc: 'Lo que pasa aquí se queda aquí.', niv: [
        'El primer escándalo de cada temporada no llega a la prensa.',
        'Los dos primeros.',
        'Los tres primeros.'] },
      { id: 'dis3', name: 'Gabinete de crisis', max: 3, desc: 'Que las multas las pague otro.', niv: [
        'La primera multa de cada temporada no la pagas.',
        'Las dos primeras.',
        'Las tres primeras.'] },
      { id: 'ks_dis', name: 'Tolerancia cero', max: 1, cost: 2, ks: true, desc: 'Quien la lía, paga.', niv: [
        'Quien vea una roja o salga en un escándalo devuelve al club dos semanas de sueldo.'] }
    ] },
    // Puentes: unen dos ramas vecinas y se alcanzan desde cualquiera de las dos
    { id: 'br', name: 'Puentes', icon: 'puzzle', ic: 'puzzle', col: '#e8e8e0', bridge: true, nodes: [
      { id: 'br_presion', name: 'Último arreón', max: 1, desc: 'Guardar un cartucho para el final.', niv: [
        'Una vez por partido, desde el minuto 75: el equipo aprieta hasta el final sin cansarse.'], donde: 'En el partido, botón Órdenes.' },
      { id: 'br_chavales', name: 'Cuidar a los chavales', max: 1, desc: 'Con la gente joven no se juega.', niv: [
        'Nadie de 21 años o menos pasa más de 3 semanas de baja.'] },
      { id: 'br_escaparate', name: 'Escaparate', max: 1, desc: 'La cantera también se vende.', niv: [
        'En cada mercado, un club ofrece un 40 % más de lo que vale {uno de tus jóvenes|una de tus jóvenes}. Tú decides.'] },
      { id: 'br_rrpp', name: 'Relaciones públicas', max: 1, desc: 'Un favor de una agencia amiga.', niv: [
        'La primera campaña de marketing de cada temporada sale gratis.'], donde: 'En Club, Comercial.' },
      { id: 'br_danos', name: 'Control de daños', max: 1, desc: 'Las marcas no se asustan.', niv: [
        'Ningún patrocinador rompe ni recorta su contrato por un escándalo.'] },
      { id: 'br_guante', name: 'Guante blanco', max: 1, desc: 'Un equipo que sabe hacer faltas.', niv: [
        'A los tuyos les cae el partido de sanción a las siete amarillas, no a las cinco.'] },
      { id: 'br_caracter', name: 'Carácter', max: 1, desc: 'Crecerse con uno menos.', niv: [
        'Si te quedas con {uno|una} menos, el resto juega 15 minutos como si no faltara nadie.'] },
      { id: 'br_ganadora', name: 'Mentalidad ganadora', max: 1, desc: 'Marcar y no relajarse.', niv: [
        'En los 5 minutos después de marcar no te pueden meter gol, salvo de penalti.'] }
    ] },
    // Tu sello: habilidades que solo existen para quien eres de verdad (tu personalidad, ya con mote: js/persona.js).
    // Ninguna pide la anterior. Si cambias de personalidad, la que compraste se queda dormida hasta que vuelvas a serlo.
    { id: 'sel', name: 'Tu sello', icon: 'starglow', ic: 'starglow', col: '#ff7ab6', free: true, nodes: [
      { id: 'se_show', name: 'Showman', max: 1, persona: ['gracioso', 'chulo', 'bocazas'], pista: 'Para quien convierte cada rueda de prensa en un monólogo.',
        desc: 'La grada viene a verte a ti.', niv: ['Tus respuestas con humor o con ambición gustan más a la grada, y tu muletilla se hace famosa el doble de rápido.'] },
      { id: 'se_goma', name: 'Muro de goma', max: 1, persona: ['tibio', 'timido', 'pasota'], pista: 'Para quien no se moja ni bajo la lluvia.',
        desc: 'Todo rebota.', niv: ['Cortar una pregunta ya no tensa la sala.'] },
      { id: 'se_puno', name: 'Puño de hierro', max: 1, persona: ['despota', 'profesor'], pista: 'Para quien manda con la pizarra… o con el látigo.',
        desc: 'Ya saben cómo eres.', niv: ['Las respuestas exigentes sientan la mitad de mal en el vestuario.'] },
      { id: 'se_familia', name: 'Familia', max: 1, persona: ['padre', 'pandillero', 'curante'], pista: 'Para quien trata al vestuario como a su casa.',
        desc: 'Se tiran al barro por ti.', niv: ['Quien te acompaña a la prensa se desgasta la mitad y le puedes pasar el micro dos veces.'] },
      { id: 'se_aura', name: 'Aura de leyenda', max: 1, persona: ['leyenda'], pista: 'Para quien ya tiene sitio en la historia del club.',
        desc: 'A ti no se te echa así como así.', niv: ['El primer ultimátum de cada temporada no llega: el presidente se lo piensa mejor.'] },
      { id: 'se_trinchera', name: 'Trinchera', max: 1, persona: ['lloron', 'conspiranoico', 'polemista'], pista: 'Para quien ve enemigos en cada esquina… y lo dice.',
        desc: 'Contra todos.', niv: ['Cuando reclamas al árbitro, la grada se viene arriba y el equipo aprieta 8 minutos.'] },
      { id: 'se_causa', name: 'La causa', max: 1, persona: ['progre', 'comunista'], pista: 'Para quien lleva una pancarta en el bolsillo.',
        desc: 'Tu gente te sigue.', niv: ['Las preguntas de sociedad te suman el doble de afición y nunca te dejan mal en los titulares.'] },
      { id: 'se_encanto', name: 'Encanto', max: 1, persona: ['ligon'], pista: 'Para quien conquista hasta a los periodistas.',
        desc: 'No pueden enfadarse contigo.', niv: ['Los titulares retorcidos se desinflan más de la mitad de las veces.'] },
      { id: 'se_sincomplejos', name: 'Sin complejos', max: 1, persona: ['facha', 'machista'], pista: 'Para quien vive en otro siglo y presume de ello.',
        desc: 'Los tuyos te aplauden; las marcas, no.', niv: ['Las respuestas polémicas y duras te ganan a los tuyos en la grada. A cambio, cada espacio de patrocinio tiene una marca menos interesada.'] }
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


  const VER = 2;   // 2: las habilidades son cosas concretas (antes, porcentajes)
  function init(S) {
    if (!S.mgr) S.mgr = { xp: 0, level: 1, points: 2, skills: {}, total: 0, v: VER };
    // Partidas de cuando las habilidades eran porcentajes: puedes repartir los puntos de nuevo, una vez
    if (S.mgr.v !== VER) { S.mgr.v = VER; if (spent(S)) S.mgr.redo = 1; }
    return S.mgr;
  }
  /** Puntos gastados en el árbol. */
  function spent(S) { let n = 0; for (const id in (S.mgr && S.mgr.skills) || {}) if (NODE[id]) n += S.mgr.skills[id] * NODE[id].cost; return n; }
  /** Repartir los puntos de nuevo (se ofrece una vez, cuando el árbol cambia). */
  function redo(S) {
    if (!S.mgr || !S.mgr.redo) return { ok: false, msg: 'Ya no se puede.' };
    const n = spent(S);
    S.mgr.points += n; S.mgr.skills = {}; S.mgr.redo = 0;
    return { ok: true, msg: `Recuperas ${n} ${n === 1 ? 'punto' : 'puntos'}: repártelos como quieras.` };
  }
  /** Un texto del árbol: {a|b} según la plantilla sea masculina o femenina. */
  const tx = (S, t) => String(t || '').replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => (S && S.gender === 'F' ? f : m));

  const PE = () => TL.Persona;
  /** Nivel comprado, aunque ahora no funcione. */
  function raw(S, id) { return (S.mgr && S.mgr.skills[id]) || 0; }
  /** ¿Tu imagen pública te cierra esta puerta? (solo cuenta la personalidad que ya tiene mote) */
  function closed(S, id) { const n = NODE[id]; return !!(n && n.bloq && PE() && PE().is(S, n.bloq, 2)); }
  /** ¿Eres quien esta habilidad pide? (las de «Tu sello») */
  function fits(S, id) { const n = NODE[id]; return !n || !n.persona || !!(PE() && PE().is(S, n.persona, 2)); }
  /** Nivel que funciona: las de tu sello se duermen si dejas de ser así y las cerradas por tu imagen no rinden. */
  function lvl(S, id) {
    const l = raw(S, id);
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

  /**
   * Los multiplicadores con los que juega cualquier equipo. Las habilidades ya no tocan casi ninguno (cada una hace algo
   * concreto: js/oficio.js); aquí se suma lo que aporta el cuerpo técnico (js/staff.js envuelve esta función).
   */
  function B(S) {
    const l = id => lvl(S, id);
    return {
      teamBoost: 1, mentBonus: 0, chase: 0, bigGame: 0, talk: 1, moraleDrop: 1, conflict: 1, moraleBase: 0, boardLoss: 1,
      fatigue: 1, injury: 1, injDur: 1, youthPot: 0, youthGrowth: 1, youthExtra: l('can3'), neg: 1, sponsor: 1, marketing: 1,
      wageBudget: 1, loanRate: 0, cards: 1, scandal: 1, crisis: 1,
      injLess: l('fis3'), injCap: l('br_chavales') ? 3 : 0   // semanas menos por lesión y tope para los de 21 o menos
    };
  }

  const NEUTRAL = B({ mgr: { skills: {} } });
  /** Bonus para un club concreto: solo el del usuario tiene habilidades. */
  function bonus(S, clubId) { return clubId === S.user ? B(S) : NEUTRAL; }

  TL.Manager = { TREE, NODE, BR, init, lvl, raw, fits, closed, can, buy, addXp, xpToNext, B, bonus, NEUTRAL, view, reach, owned, spent, redo, tx };
})();
