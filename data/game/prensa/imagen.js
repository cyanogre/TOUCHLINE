/* TOUCHLINE — tu imagen y tus resultados van por separado.
 *
 * Puedes ser un entrenador odioso que calla a todos ganando, o uno al que todo el mundo quiere aunque pierda.
 * Este fichero trae:
 *   - dos personalidades más (mismo esquema que personalidades-1.js): el Juerguista y el Entrañable;
 *   - «Sin filtro» (DB.sinfiltro): la ficha de la rueda de prensa para decir lo que nadie diría, por temas;
 *   - los textos de DB.imagen: cuando los resultados tapan tu imagen, cuando ya no la tapan, y cómo te ven.
 * Límites: nada de insultos a colectivos, nada sexual, nada de bromas con lesiones. Lo feo se paga (multas,
 * patrocinadores, directiva) y los resultados solo lo tapan a medias. Huecos: {mote} {club} {yo} {rival} {pres}. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const P = DB.personas = DB.personas || {};

  P.juerguista = {
    n: 'Juerguista', motes: ['el Cubata', 'Míster Gin-tonic', 'el Último en Irse'],
    sig: { copas: 3, juerga: 2, 'act:bbq': 0.6, 'estilo:hu': 0.3 },
    eff: { vest: 0.3, dir: -0.4, afi: 0.0006, sala: 1, spons: -0.06 }, nat: ['hu', 'amb'], anti: ['tec', 'dur'],
    pista: ['Hay entrenadores que estudian vídeos hasta las tantas. El de {club} también está despierto hasta las tantas, pero no estudiando. Me lo cuentan tres camareros distintos.',
      'Pregunté dónde se puede encontrar al entrenador de {club} un martes a medianoche. Me dieron cuatro direcciones. Las cuatro tenían barra.'],
    mote: { q: 'En la ciudad ya le llaman «{mote}». ¿Sale usted mucho de noche?', a: [
      { t: 'Lo justo. Un entrenador también tiene que hidratarse.', cat: 'hu', abraza: true },
      { t: 'No. Y de mi vida privada no voy a hablar.', cat: 'eva', abraza: false },
      { t: 'Salgo, sí. Y el lunes a las ocho soy el primero en el campo. Que me lo discutan los resultados.', cat: 'amb', abraza: true }] },
    noticia: ['«{mote}»: las noches del entrenador de {club}', 'Fotos de {yo} cerrando bares circulan por las redes. En el club, nadie quiere hablar del tema.'],
    profe: ['Chaval, la noche no perdona. Los chavales te miran y aprenden. Y la directiva cuenta las copas que tú no cuentas.'],
    caps: [
      { tit: 'La foto de las cuatro de la mañana', q: 'Hay una foto suya a las cuatro de la mañana, la víspera del partido, en un bar del centro. ¿Qué hacía allí?', o: [
        { t: 'Celebrar el cumpleaños de un amigo. Me fui pronto. Pronto para lo que se celebraba.', cat: 'hu', fx: { fans: 0.002, board: -1.2 }, sig: { juerguista: 2 } },
        { t: 'Fue un error y no se repetirá. A mis jugadores les pido lo mismo.', cat: 'hum', fx: { board: 1 }, sig: { juerguista: -3, curante: 1 } },
        { t: 'Si mañana ganamos, ¿también me va a preguntar por la foto?', cat: 'pol', fx: { board: -1.5, fans: 0.003 }, sig: { juerguista: 2, bocazas: 1 } }],
        n: ['{yo}, de madrugada', 'La foto de la víspera incendia las redes. El presidente pide explicaciones.'] },
      { tit: 'El vestuario se apunta', q: 'Tres jugadores suyos salieron de fiesta dos días antes del partido. Dicen que «si el míster sale, nosotros también». ¿Qué les dice?', o: [
        { t: 'Que tienen razón. Desde hoy, el primero en dar ejemplo soy yo. Se acabó la noche.', cat: 'hum', fx: { board: 1.5, team: -0.5 }, sig: { juerguista: -4, curante: 2 } },
        { t: 'Que una cosa es salir y otra no saber volver. Multa para los tres.', cat: 'dur', fx: { board: 0.5, team: -1.5 }, sig: { juerguista: 1, despota: 1 } },
        { t: 'Que la próxima vez me avisen, que invito yo.', cat: 'hu', fx: { team: 1.5, board: -2.5, fans: 0.002 }, sig: { juerguista: 3, pandillero: 1 } }],
        n: ['El vestuario de {club}, de fiesta', 'Tres jugadores, pillados de noche antes del partido. Todos miran al ejemplo del banquillo.'] },
      { tit: 'La última ronda', q: 'Se dice que el club le exige que deje la noche o se va. ¿Qué responde?', o: [
        { t: 'Que tienen razón. Llevo un mes sin salir y he descubierto que las mañanas existen.', cat: 'hum', fx: { board: 2.5, team: 1 }, sig: { juerguista: -8, curante: 3, leyenda: 1 } },
        { t: 'Que me juzguen por los resultados. Si gano, mi vida es mía.', cat: 'amb', fx: { board: -1, fans: 0.004 }, sig: { juerguista: 2, chulo: 1 } },
        { t: 'Que la última ronda la pago yo. Y luego, ya veremos.', cat: 'hu', fx: { board: -2, fans: 0.003 }, sig: { juerguista: 3 } }],
        n: ['Ultimátum a la noche de {yo}', 'Garrido: «He visto entrenadores perder el puesto por los resultados. Pocos por la hora de volver a casa. Este se lo está jugando en la barra».'] }
    ]
  };

  P.entranable = {
    n: 'Entrañable', motes: ['el Bonachón', 'Míster Abrazos', 'el Yerno Perfecto'],
    sig: { querido: 3, 'estilo:hum': 0.4, 'estilo:pro': 0.4, 'act:bbq': 0.4, campana: 0.3 },
    eff: { vest: 0.4, dir: -0.1, afi: 0.0012, sala: 0.5 }, nat: ['hum', 'pro'], anti: ['pol', 'dur'],
    pista: ['En {club} todo el mundo habla bien del entrenador: el utillero, la señora de la cantina, el conductor del autobús. Lo que nadie me cuenta es la clasificación.',
      'No he encontrado a una sola persona que hable mal del técnico de {club}. Tampoco a una que me explique a qué juega su equipo.'],
    mote: { q: 'Le llaman «{mote}». Todos le quieren, pero los resultados no llegan. ¿Le preocupa?', a: [
      { t: 'Me preocupa más no ganar que caer bien. Pero prefiero las dos cosas.', cat: 'hum', abraza: true },
      { t: 'Caer bien no da puntos. A partir de hoy, menos abrazos y más exigencia.', cat: 'dur', abraza: false },
      { t: 'Si me quieren con esta racha, imagínense cuando ganemos.', cat: 'hu', abraza: true }] },
    noticia: ['«{mote}»: el entrenador al que nadie quiere echar', 'La afición de {club} defiende a {yo} pese a los resultados. En el palco, la paciencia tiene fecha.'],
    profe: ['Que te quieran es un tesoro, chaval. Pero el cariño no para penaltis. Gánate también los domingos.'],
    caps: [
      { tit: 'La pancarta', q: 'La grada ha desplegado una pancarta: «Con {yo}, hasta el final». ¿Cómo se lo toma?', o: [
        { t: 'Me emociona. Y me obliga: no les voy a fallar.', cat: 'pro', fx: { fans: 0.004, team: 1 }, sig: { entranable: 2 } },
        { t: 'Les agradezco el cariño, pero prefiero una pancarta que diga «campeones».', cat: 'amb', fx: { fans: 0.002, board: 0.5 }, sig: { entranable: -1, leyenda: 1 } },
        { t: 'Que no la quiten. La miraré cada mañana que me cueste levantarme.', cat: 'hum', fx: { fans: 0.003 }, sig: { entranable: 2 } }],
        n: ['La grada se abraza a {yo}', 'Pancarta de apoyo al técnico pese a los malos resultados. En el palco nadie aplaude.'] },
      { tit: 'El presidente duda', q: 'El presidente dice que «el cariño de la grada no da puntos». ¿Se siente cuestionado?', o: [
        { t: 'Tiene razón. El cariño se devuelve ganando, y de momento no lo hago.', cat: 'hum', fx: { board: 1.5 }, sig: { entranable: 1, curante: 1 } },
        { t: 'Que se dé una vuelta por la grada y le pregunte a la gente.', cat: 'pol', fx: { board: -2, fans: 0.005 }, sig: { entranable: 2, bocazas: 1 } },
        { t: 'Me cuestiono yo antes que él. Esta semana cambio cosas.', cat: 'tec', fx: { board: 1, team: 0.5 }, sig: { entranable: -1, profesor: 1 } }],
        n: ['{pres} contra el cariño', 'El presidente de {club} enfría el apoyo popular a su entrenador.'] },
      { tit: 'Socio de honor', q: 'Pase lo que pase, la peña más antigua del club quiere hacerle socio de honor. ¿Lo acepta?', o: [
        { t: 'Lo acepto el día que les dé una alegría de verdad. Antes, no.', cat: 'amb', fx: { fans: 0.004, board: 1 }, sig: { entranable: 1, leyenda: 2 } },
        { t: 'Lo acepto con lágrimas. Esto no me lo quita nadie, ni un despido.', cat: 'hum', fx: { fans: 0.006, team: 1 }, sig: { entranable: 3 } },
        { t: 'Que se lo den a los jugadores. Yo solo les acompaño.', cat: 'pro', fx: { team: 2 }, sig: { entranable: 2, padre: 1 } }],
        n: ['Socio de honor', 'La peña más antigua de {club} homenajea a {yo}. Garrido: «Hay entrenadores que ganan títulos y otros que ganan a la gente. Ojalá alguna vez se juntaran las dos cosas».'] }
    ]
  };

  // ------------------------------------------------------------ Sin filtro (rueda de prensa)
  // Un uso por rueda de prensa. Tres temas al azar. A los sensacionalistas les encanta; al resto, no.
  // pref: lo que le parece a cada tipo de periodista · fx: efectos al momento · sp: riesgo de que un patrocinador se vaya
  // sig: lo que alimenta de tu personalidad · n: la noticia del día siguiente
  DB.sinfiltro = {
    copas: { l: 'Con unas copas de más', ic: 'cocktail', cat: 'hu', pref: { sensa: 2, serio: -2, local: -1, rival: 0 },
      fx: { board: -2, fans: 0.002 }, sp: 0.3, sig: { copas: 1 },
      t: ['Vengo de la comunión de mi sobrino y voy contentillo. Pregunte, pregunte, que hoy lo cuento todo.',
        'Perdón, ¿cuál era la pregunta? Es que les veo a todos por duplicado y no sé a quién contestar.',
        '¡Ronda para la sala, que invita el club! Bueno, el club todavía no lo sabe.',
        'Hoy el equipo ha jugado con el corazón. Y yo, después, con el gin-tonic. Los dos han salido bien.',
        'Les quiero mucho a todos. Esta sala es mi familia. Mi familia de los domingos.'],
      n: ['¿{yo}, con alguna copa de más en la sala de prensa?', 'El vídeo de la rueda de prensa de {club} da la vuelta a las redes. El club habla de «cansancio».'] },
    machista: { l: 'Misógino', ic: 'tophat', cat: 'pol', pref: { sensa: 1, serio: -2, local: -2, rival: -1 },
      fx: { board: -3, fans: -0.003, fine: [0.5, 15000] }, sp: 0.6, sig: { 'soc:machista': 1 },
      // a: a una periodista · m: a un periodista · f: en una partida femenina (lo que dice de su propio equipo)
      a: ['Te lo explico despacito, guapa, que el fuera de juego tiene su miga.',
        'Esa pregunta te la ha escrito tu jefe, ¿a que sí? Se nota.',
        'Mira, bonita, cuando entrenes tú, hablamos de rotaciones.'],
      m: ['El fútbol de verdad es cosa de hombres. Lo demás está muy bien para los domingos por la mañana.',
        'Ahora en las tertulias opina todo el mundo de fútbol. Hasta las señoras. Así nos va.'],
      f: ['Mis chicas lloran mucho, pero luego en el campo cumplen. Son así, qué le vamos a hacer.',
        'A mis jugadoras las cuido como un padre: ni redes ni tonterías la semana del partido. Pensar, ya pienso yo.'],
      n: ['Tormenta por las palabras de {yo}', 'Las declaraciones del técnico de {club} indignan a asociaciones y patrocinadores. Se pide su sanción.'] },
    cunao: { l: 'Cuñao', ic: 'megaphone', cat: 'hu', fx: { board: -0.5, fans: 0.003 }, sig: { gracioso: 4, chulo: 1 },
      t: ['En la barra del bar se arregla en dos minutos lo que aquí tardamos meses en ver.',
        'Todo esto en mi barrio se explicaba en una servilleta. Y sobraba media servilleta.'],
      n: ['{yo} saca la pizarra de bar', 'La frase corre de tertulia en tertulia. La directiva preferiría hablar de fútbol.'] },
    basto: { l: 'Basto', ic: 'megaphone', cat: 'pol', fx: { board: -1.5, fans: 0.002, team: -1 }, sig: { bocazas: 4, polemista: 1 },
      t: ['Me tienen hasta los cojones con el relato. Pregunten por el puto partido.',
        'Me cago en la leche. Llevo media hora aquí y todavía no me han preguntado qué pasó en el campo.'],
      n: ['{yo} pierde las formas ante los micros', 'El tono del banquillo de {club} acaba siendo la noticia. En el vestuario hay malestar.'] },
    rival: { l: 'Contra el rival', ic: 'swords', cat: 'pol', pref: { sensa: 2, serio: -2, local: 1, rival: -2 },
      fx: { fans: 0.004, board: -1 }, pre: { rival: 3 }, sig: { 'estilo:pol': 1, sinfiltro: 1 },
      t: ['Al {rival} le tengo el mismo respeto que a un lunes por la mañana.',
        'Su entrenador no ganaría ni al parchís con los dados trucados.',
        'La afición del {rival} se cree grande. Grande es su deuda.',
        'Al {rival} le vamos a meter tantos que van a pedir el balón para llevárselo de recuerdo.'],
      n: ['{yo} enciende la guerra de palabras con el {rival}', 'El técnico de {club} carga contra el {rival}. Allí ya han impreso sus frases en pancartas.'] },
    arbitro: { l: 'Contra el árbitro', ic: 'whistle', cat: 'pol', pref: { sensa: 2, serio: -2, local: 0, rival: -1 },
      fx: { fans: 0.003, board: -1.5, fine: [0.6, 12000] }, sig: { 'nuke:ref': 0.5, sinfiltro: 1 },
      t: ['A los árbitros de esta liga les dan el silbato en una tómbola. Y a nosotros nos toca siempre el peor.',
        'Si eso es el VAR, yo soy astronauta.',
        'Al árbitro le voy a regalar un reglamento por Navidad. Sin estrenar, como el suyo.'],
      n: ['{yo} carga contra los árbitros', 'Competición estudia las palabras del técnico de {club}. Le puede caer multa.'] },
    palco: { l: 'Contra el palco', ic: 'bank', cat: 'pol', pref: { sensa: 2, serio: -1, local: 0, rival: 1 },
      fx: { board: -5, fans: 0.004 }, sig: { 'nuke:pres': 0.5, sinfiltro: 1 },
      t: ['El presidente ficha como compra en el súper: lo que está de oferta y a punto de caducar.',
        'En el palco saben mucho de vino y poco de fútbol.',
        'Si el presidente quiere hacer la alineación, que se saque el carné. Le presto los apuntes.'],
      n: ['{yo} dispara contra su propio palco', 'El técnico de {club} deja al presidente en evidencia. En el club, silencio y caras largas.'] }
  };

  // ------------------------------------------------------------ Imagen y resultados
  DB.imagen = {
    // Imagen que resta, pero ganas: los resultados la tapan
    callaBocas: [
      ['{yo} calla bocas', 'Le critican por todo lo que dice, pero {club} gana. Y en el fútbol el marcador tiene la última palabra.'],
      ['Le odian, pero gana', 'Media ciudad no soporta a {yo}. La otra media tampoco, pero va al estadio a verle ganar.'],
      ['Los números no tienen moral', 'Garrido: «Me cuesta escribirlo, pero el equipo de {yo} gana. Y cuando ganas, te perdonan casi todo. Casi».']],
    // Imagen que resta y sin resultados: ya no hay nada que la tape
    sinResultados: [
      ['Sin resultados, nadie le aguanta', 'Lo que se perdonaba ganando pesa el doble perdiendo. En el palco de {club} ya no se ríen de las salidas de {yo}.'],
      ['Se acaba la paciencia con {yo}', 'Las polémicas del técnico de {club} ya no tienen goles detrás que las tapen.']],
    // Querido, pero sin resultados: la gente te arropa
    arropa: [
      ['La grada no suelta a {yo}', 'Los resultados no acompañan, pero la afición de {club} sigue cantando su nombre. El palco toma nota.'],
      ['Querido, aunque no gane', 'En {club} nadie pide la cabeza de {yo}. De momento, el cariño compra tiempo.']],
    // Final de la historia de tu personalidad (tras el tercer capítulo), según cómo vas
    final: {
      odioGana: ['El villano que gana', 'Garrido: «No le soporto, y no soy el único. Pero ha ganado. Esta historia termina como terminan las del fútbol: con el marcador dándole la razón».'],
      odioPierde: ['Caída sin red', 'Garrido: «Cuando ganaba, sus salidas eran carácter. Ahora que pierde, son motivo de despido. El mismo hombre, otra tabla».'],
      queridoGana: ['Querido y ganador', 'Garrido: «Pocas veces se juntan las dos cosas. Disfrútenlo, que esto no dura».'],
      queridoPierde: ['El cariño no da puntos', 'Garrido: «Todo el mundo le quiere. Pero el domingo no juega el cariño. Esta historia termina con un abrazo y una pregunta: ¿hasta cuándo?».']
    }
  };
})();
