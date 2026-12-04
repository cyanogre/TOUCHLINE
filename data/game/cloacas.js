/* TOUCHLINE — las cloacas: la corrupción, que llega tarde (segunda temporada) y se paga cara.
 *
 * Lo lee js/cloacas.js. Esquema de cada favor:
 *   id, n (nombre), ic (icono de js/icons.js), d (qué haces), ef (lo que ganas, en palabras),
 *   nivel (contactos que hacen falta: 1, 2 o 3), coste (fracción de la masa salarial semanal; 0 = gratis),
 *   calor (cuánto sube la sospecha), cabo (probabilidad de dejar un cabo suelto), cd (semanas hasta repetir; 0 = una por temporada),
 *   need: 'match' (hace falta un próximo partido) · 'sus' (un jugador tuyo sancionado),
 *   fx: ownK (tu equipo en el próximo partido) · rivalK (el rival) · lock (su once exacto) · sala (reputación en la sala de prensa)
 *       · board (directiva) · teamMor (moral de la plantilla) · cash (semanas de masa salarial que entran) · unsus (quita la sanción)
 *       · teamFit (forma de la plantilla) · fans (afición, en tanto por uno) · tiron (tirón comercial) · contactos (cuentan como favores),
 *   g: 'noche' (la noche y el lujo; sin g, los despachos) · sp: si te pillan, cuánto se enfadan las marcas · fin: línea de las cuentas
 *   para cash ('terrenos' por defecto) · bt: lo que apunta la directiva con board,
 *   ok: frases si sale bien (una al azar), sig: señales para tu personalidad.
 * Huecos: {rival} {club} {yo} {pres} {jug} (el sancionado) {quien} (quién investiga) {o} (o / a, según seas entrenador o entrenadora).
 * Límites: humor de despacho y de tertulia. Nada de instrucciones reales, nada de insultos a colectivos. */
(function () {
  'use strict';
  const C = window.TL_CLOACAS = {};

  C.favores = [
    // ------------------------------------------------ Nivel 1: lo de andar por casa
    { id: 'topo', n: 'Un topo en su vestuario', ic: 'binoculars', nivel: 1, need: 'match', coste: 0.25, calor: 8, cabo: 0.2, cd: 1,
      d: 'Un utillero del {rival} con la hipoteca apretada te cuenta su once y su plan.', ef: 'Sabrás su once exacto',
      fx: { lock: 1 }, sig: { chanchullo: 1 },
      ok: ['El utillero te manda una foto de la pizarra. Desenfocada, pero se lee todo.', 'Te llega un audio de once minutos. Los diez primeros son quejas sobre su cuñado. El último, oro.'] },
    { id: 'periodista', n: 'Untar a un periodista', ic: 'mic', nivel: 1, coste: 0.2, calor: 6, cabo: 0.25, cd: 2,
      d: 'Unas entradas de palco, una cena y la exclusiva del próximo fichaje. Mañana escribirá bonito.', ef: 'La prensa te trata mejor',
      fx: { sala: 8 }, sig: { chanchullo: 1 },
      ok: ['Al día siguiente, una columna entera sobre tu «visión de juego». Con foto tuya de perfil bueno.', 'El periodista te llama «el entrenador del momento». Ha cenado muy bien.'] },
    { id: 'cuentas', n: 'Maquillar las cuentas', ic: 'memo', nivel: 1, coste: 0, calor: 12, cabo: 0.4, cd: 4,
      d: 'El contable mueve unas columnas y el déficit se convierte en «inversión estratégica».', ef: 'La directiva confía más en ti',
      fx: { board: 6 }, sig: { chanchullo: 1.5 },
      ok: ['{pres} lee el informe y dice «esto es otra cosa». Lo es, literalmente.', 'Las cuentas salen tan bonitas que el contable pide que no se las enseñes a nadie que sepa sumar.'] },
    { id: 'negro', n: 'Pagar en negro', ic: 'coins', nivel: 1, coste: 0.5, calor: 10, cabo: 0.3, cd: 3,
      d: 'Un sobre para cada uno «por el esfuerzo». Sin nómina, sin papeles, sin preguntas.', ef: 'La plantilla, más contenta',
      fx: { teamMor: 4 }, sig: { chanchullo: 1.5 },
      ok: ['El vestuario entrena cantando. Alguno ha cambiado de coche.', 'Los sobres desaparecen en un minuto. El ambiente, ahora, es de lo mejor.'] },
    // ------------------------------------------------ Nivel 2: ya conoces a gente
    { id: 'arbitro', n: 'Un detalle con el árbitro', ic: 'sobre', nivel: 2, need: 'match', coste: 0.6, calor: 16, cabo: 0.3, cd: 2,
      d: 'Una cena, un reloj bonito y un «ya nos veremos». El domingo, las dudosas caen de tu lado.', ef: 'Tu equipo, algo mejor el próximo partido',
      fx: { ownK: 1.03 }, sig: { chanchullo: 2 },
      ok: ['El colegiado te saluda con un guiño que nadie más ha visto. O eso esperas.', 'El reloj le ha gustado. Dice que «el tiempo lo cura todo».'] },
    { id: 'comite', n: 'Un amigo en el comité', ic: 'scales', nivel: 2, need: 'sus', coste: 0.4, calor: 14, cabo: 0.35, cd: 4,
      d: 'Un viejo conocido del comité de competición revisa «de oficio» la sanción de {jug}.', ef: 'Le quitan la sanción a {jug}',
      fx: { unsus: 1 }, sig: { chanchullo: 1.5 },
      ok: ['El comité descubre, tras revisar las imágenes, que {jug} «solo pasaba por allí». Sanción anulada.', 'Anulada la sanción de {jug} por «defecto de forma». Nadie sabe qué forma.'] },
    // ------------------------------------------------ Nivel 3: ya eres de la casa
    { id: 'pacto', n: 'Pacto entre caballeros', ic: 'pacto', nivel: 3, need: 'match', coste: 1.2, calor: 24, cabo: 0.45, cd: 6,
      d: 'Una llamada al despacho del {rival}. Ellos no se juegan nada y a ti te vienen bien los puntos. Todo el mundo sale ganando, menos el fútbol.', ef: 'El rival, a medio gas',
      fx: { rivalK: 0.955 }, sig: { chanchullo: 3 },
      ok: ['Cuelgan con un «ya hablaremos en verano». Su entrenador aún no sabe nada.', 'El del {rival} dice que lo de «perder con dignidad» lo tienen muy trabajado.'] },
    { id: 'pelotazo', n: 'El pelotazo', ic: 'grua', nivel: 3, coste: 0, calor: 30, cabo: 0.55, cd: 0,
      d: 'Los terrenos de la ciudad deportiva se recalifican «por error» y un constructor muy simpático los compra.', ef: 'Entra mucho dinero en caja',
      fx: { cash: 6 }, sig: { chanchullo: 3 },
      ok: ['Firmas en una servilleta del restaurante del constructor. La servilleta vale más que tu delantero.', 'Donde estaban los campos de la cantera habrá «un residencial con alma deportiva». El dinero ya está en caja.'] },

    // ------------------------------------------------ La noche y el lujo (g: 'noche'): lo que en el fútbol de verdad pasa fuera de los despachos
    { id: 'famoso', g: 'noche', n: 'Un romance de portada', ic: 'movie', nivel: 1, coste: 0.15, calor: 3, cabo: 0.2, cd: 8,
      d: 'Una agencia te empareja con una estrella de cine: cenas caras, fotos «robadas» que no lo son y un rumor que nadie desmiente.', ef: 'Las marcas te miran; la prensa seria, menos',
      fx: { tiron: 0.2, sala: -3, fans: 0.003 }, sig: { ligon: 2 },
      ok: ['Las fotos salen en todas las revistas. Tu director comercial no da abasto con el teléfono.', 'La estrella te coge de la mano para la foto y la suelta en cuanto se apaga el flash. Profesional.'] },
    { id: 'fiesta', g: 'noche', n: 'Una fiesta en el chalet', ic: 'cocktail', nivel: 1, coste: 0.3, calor: 6, cabo: 0.35, cd: 4, sp: 1,
      d: 'Chalet alquilado, modelos, champán y un DJ que cobra más que tu central. Lo que pasa allí no sale de allí. En teoría.', ef: 'La plantilla, encantada; el lunes, sin piernas',
      fx: { teamMor: 5, teamFit: -8 }, sig: { juerguista: 2 },
      ok: ['El lunes, el preparador físico cuenta cabezas: faltan dos y sobra un primo de alguien.', 'La fiesta acaba a las nueve de la mañana. El entrenamiento empieza a las diez. Se nota.'] },
    { id: 'alterne', g: 'noche', n: 'Noche de alterne', ic: 'sunglasses', nivel: 2, coste: 0.25, calor: 14, cabo: 0.45, cd: 5, sp: 1.5,
      d: 'Agentes, un federativo y un directivo de otro club, en un club de alterne de carretera. Paga la tarjeta del club. Allí se cierran más tratos que en los despachos.', ef: 'Muchos contactos de golpe',
      fx: { contactos: 3 }, sig: { chanchullo: 1.5, juerguista: 1 },
      ok: ['Al federativo le encanta el karaoke. Al directivo, hablar de más. Vuelves con tres favores debidos.', 'La factura llega al club como «reunión de trabajo». De trabajo, poco.'] },
    { id: 'fondo', g: 'noche', n: 'El fondo del yate', ic: 'yate', nivel: 3, coste: 0, calor: 20, cabo: 0.4, cd: 0, sp: 1, fin: 'fondo', bt: 'Llega dinero de un fondo',
      d: 'Un fondo de inversión con más yates que escrúpulos quiere «asociar su imagen» al club. Pone el dinero; tú pones la sonrisa en las fotos y no preguntas de dónde sale.', ef: 'Entra dinero y el palco te adora',
      fx: { cash: 4, board: 3 }, sig: { chanchullo: 2 },
      ok: ['Firmas en la cubierta de un yate tan grande que lleva otro yate dentro. El dinero llega antes que el postre.', 'Te regalan un reloj que vale más que tu casa y te piden una foto con el dueño. Sonríes. Mucho.'] }
  ];

  // Cómo se agrupan en la pestaña (g de cada favor; null = los de siempre)
  C.grupos = [
    { id: null, n: 'Los despachos', ic: 'briefcase', d: 'Sobres, cuentas y llamadas. Lo de siempre.' },
    { id: 'noche', n: 'La noche y el lujo', ic: 'cocktail', d: 'Fiestas, famosos y yates. Aquí se hacen los contactos, y aquí se hacen las fotos que luego salen.' }
  ];

  // Contactos: cuántos favores hacen falta para el siguiente nivel
  C.niveles = [{ n: 1, desde: 0, t: 'Pocos' }, { n: 2, desde: 3, t: 'Algunos' }, { n: 3, desde: 6, t: 'Muchos' }];

  // Sospecha, en palabras (de menos a más)
  C.calor = [[15, 'Nadie mira'], [35, 'Rumores'], [55, 'Te huelen'], [75, 'Te siguen la pista'], [101, 'Te tienen cercado']];

  // El expediente: quién investiga y qué puedes hacer
  C.quien = ['el comité de integridad', 'la comisión antifraude de la liga', 'una jueza de instrucción con muy poca paciencia', 'el Consejo Superior de Deportes'];
  C.abre = [
    ['{quien_M} abre expediente a {club}', 'Se investigan «pagos irregulares» y «una contabilidad con mucha imaginación». {yo} dice que se enteró por la radio.'],
    ['Registran las oficinas de {club}', 'Salen cajas de documentos y una trituradora todavía caliente. {pres} asegura que «es para el papel de regalo».']
  ];
  C.resp = [
    { id: 'abogados', n: 'Un bufete caro', ic: 'briefcase', coste: 1.5, d: 'Los mejores abogados del país. Cobran por minuto, incluso cuando piensan.', ef: 'El castigo será menor' },
    { id: 'turco', n: 'Cabeza de turco', ic: 'person', coste: 0, d: 'El director financiero «actuó por su cuenta». Se va del club con una indemnización y la boca cerrada.', ef: 'Desaparecen pruebas, pero el vestuario y el palco lo ven feo' },
    { id: 'trituradora', n: 'La trituradora', ic: 'bomb', coste: 0, d: 'Una noche entera en la oficina con una trituradora y mucho café. Si te pillan, peor.', ef: 'Todo o nada' },
    { id: 'confesar', n: 'Confesar', ic: 'hand', coste: 0, d: 'Rueda de prensa, cara de arrepentido y una multa que te va a doler. Pero se acaba ya.', ef: 'Multa segura y borrón y cuenta nueva' }
  ];
  C.respOk = {
    abogados: 'El bufete presenta un recurso de cuatrocientas páginas. La primera frase ya da sueño a la jueza. Bien.',
    turco: 'El director financiero dimite «por motivos personales». En el vestuario nadie se lo cree, pero las pruebas le señalan a él.',
    trituradoraOk: 'A las seis de la mañana no queda ni un papel. El de la limpieza se lleva once bolsas de confeti.',
    trituradoraKo: 'Os pillan a las tres de la mañana con la trituradora atascada. La foto sale en todas las portadas. Ahora hay más pruebas que antes.',
    confesar: 'Lo cuentas todo. Bueno, casi todo. La multa duele, pero se acabó.'
  };
  C.veredicto = {
    archivado: ['Caso archivado: no hay pruebas contra {club}', '{yo}: «Ya lo dije desde el principio». En la tertulia de la noche, nadie se lo cree, pero no hay nada que hacer.'],
    multa: ['Multa a {club} por irregularidades', 'El caso se cierra con una multa para el club. {yo} habla de «persecución» y no responde más preguntas.'],
    puntos: ['{club}, sancionado: multa y tres puntos menos', 'Los papeles eran demasiado claros. Multa importante y tres puntos menos en la clasificación.'],
    protegido: ['{club} cierra filas con {yo}', 'El club defiende a su entrenador: «Con estos resultados, a ver quién se atreve». Seis puntos menos y una multa enorme, pero sigue.'],
    fuera: ['{yo}, inhabilitad{o}', 'Las pruebas son abrumadoras. {yo} queda inhabilitad{o} y el club, sin resultados que le protejan, le despide.'],
    confesado: ['{yo} lo confiesa todo', 'Rueda de prensa de veinte minutos sin preguntas. Una multa importante y la promesa de «no volver a hacerlo». La sala ha oído eso antes.']
  };
  // Escándalos al hacer un favor (pasa a veces, con la sospecha alta): la noticia y un cabo suelto más
  C.pillado = {
    topo: ['El {rival} denuncia un espía en su vestuario', 'Su utillero confiesa entre lágrimas que «solo eran fotos de la pizarra». La pista lleva hasta {club}.'],
    periodista: ['Un periodista, pillado cenando con {yo}', 'La foto de la cena circula por las redes. La cuenta la pagó el club, según el ticket.'],
    cuentas: ['Dudas sobre las cuentas de {club}', 'Un auditor encuentra «una cantidad de decimales creativa» en el último informe.'],
    negro: ['¿Sobres en el vestuario de {club}?', 'Un jugador cuenta en un podcast que «a veces hay primas que no salen en ningún papel». Luego dice que era broma.'],
    arbitro: ['El árbitro y {yo}, en la misma cena', 'Un camarero hace la foto y la vende a un periódico. El colegiado dice que «estaba allí por el cordero».'],
    comite: ['Polémica por la sanción retirada a {jug}', 'Nadie entiende por qué el comité se ha echado atrás. Los demás clubes piden explicaciones.'],
    pacto: ['Sospechas sobre el {club}-{rival}', 'Las casas de apuestas detectan movimientos raros. Los dos clubes dicen que «el fútbol es así».'],
    pelotazo: ['El pelotazo de {club}, en los juzgados', 'Una asociación de vecinos denuncia la recalificación de la ciudad deportiva. Tienen fotos, planos y mucho tiempo libre.'],
    famoso: ['El romance de {yo}, un montaje', 'Una agencia de comunicación confiesa que el club pagó las fotos «robadas». La estrella dice que solo iba por el marisco.'],
    fiesta: ['Fiesta hasta el amanecer en un chalet pagado por {club}', 'Un vecino graba la salida a las nueve de la mañana: jugadores, modelos, un DJ y, según la policía local, «algo más que champán». Las marcas llaman a primera hora.'],
    alterne: ['La tarjeta de {club}, en un club de alterne', 'El extracto se filtra: copas, reservados y una factura a nombre del club. Con {yo}, un federativo y un directivo de otro equipo.'],
    fondo: ['¿De dónde sale el dinero del fondo de {club}?', 'Varias organizaciones de derechos humanos señalan al fondo que ha entrado en el club. {pres}: «El dinero no tiene pasaporte».']
  };

  // Lo que se tapa desde los eventos (data/game/eventos-vida.js, fx.tapa) y cómo estalla si sale
  C.estalla = {
    coca: { n: 'Un positivo tapado',
      news: ['{club} escondió un positivo por cocaína', 'Un médico del club lo cuenta todo: el análisis se «extravió» y el jugador siguió jugando como si nada. La liga pide explicaciones.'],
      mail: 'Ha salido lo del positivo que tapaste. La liga pide explicaciones, las marcas preguntan y en el palco nadie te defiende en voz alta.' },
    acoso: { n: 'Una denuncia de acoso tapada',
      news: ['{club} compró el silencio ante una denuncia de acoso', 'Sale a la luz el acuerdo de confidencialidad. La persona que denunció rompe su silencio: el club la apartó en lugar de protegerla. Hay concentraciones en la puerta del estadio.'],
      mail: 'Ha salido el acuerdo que firmaste para tapar la denuncia de acoso. Es lo peor que podía pasar, y es justo: se abre una investigación, la afición está indignada y las marcas se van.' },
    fiesta: { n: 'Unas fotos tapadas',
      news: ['Las fotos de la fiesta de {club}, en todas las portadas', 'Alguien guardó copia de las fotos que el club pagó por esconder. Jugadores, modelos y algo más que champán.'],
      mail: 'Han salido las fotos de la fiesta que pagaste por esconder. Pagar por tapar algo lo hace el doble de feo cuando sale.' },
    alterne: { n: 'Unos cargos borrados',
      news: ['La tarjeta de {club}, en un club de alterne: el club lo borró', 'Los cargos que se maquillaron como «gastos de representación» aparecen en una auditoría. Los socios piden dimisiones.'],
      mail: 'Ha salido lo de la tarjeta del club en el club de alterne, y que lo borraste tú. Los socios piden cabezas, y la tuya está en la lista.' },
    otro: { n: 'Algo que tapaste',
      news: ['Sale a la luz un secreto de {club}', 'Lo que el club pagó por esconder ya no está escondido.'],
      mail: 'Ha salido algo que tapaste. Lo enterrado no se olvida: espera.' }
  };

  // Lo que dice el Profe la primera vez que el sobre llega (y si te ve metido hasta el cuello)
  C.profe = {
    aviso: 'Chaval, ese camino es muy corto y acaba muy mal. Yo no te he enseñado nada de esto.',
    hondo: 'He visto a muchos entrenadores pensar que nunca les pillarían. A todos les pillaron. A algunos, ganando.'
  };

  // ------------------------------------------------ Personalidad: el Chanchullero (mismo esquema que personalidades-1.js)
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const P = DB.personas = DB.personas || {};
  P.chanchullero = {
    n: 'Chanchullero', motes: ['Don Sobres', 'el del Maletín', 'Míster Caja B'],
    sig: { chanchullo: 2, 'estilo:eva': 0.2 },
    eff: { vest: 0, dir: -0.25, afi: -0.0004, sala: -0.5, spons: -0.06 }, nat: ['eva', 'amb'], anti: ['hum', 'pro'],
    pista: ['En {club} hay más sobres que en una oficina de correos. No lo digo yo: lo dice el cartero, que ya no da abasto.',
      'He preguntado por qué el técnico de {club} siempre paga en efectivo. Me han dicho que es por «tradición familiar». Qué familia.'],
    mote: { q: 'Ya le llaman «{mote}». ¿Tiene algo que esconder?', a: [
      { t: 'Lo único que escondo es la alineación. Y ni eso me sale.', cat: 'hu', abraza: true },
      { t: 'Esa pregunta, a mis abogados.', cat: 'eva', abraza: true },
      { t: 'Nada. Y quien diga lo contrario, que lo demuestre.', cat: 'dur', abraza: false }] },
    noticia: ['«{mote}»: las cuentas del entrenador de {club}', 'Pagos sin factura, cenas sin ticket y un maletín que nunca suelta. En {club} nadie quiere hablar.'],
    profe: ['Chaval, el dinero fácil sale carísimo. Y los papeles no se olvidan: esperan.'],
    caps: [
      { tit: 'El maletín', q: 'Le han visto entrar en el estadio con un maletín y salir sin él. ¿Qué había dentro?', o: [
        { t: 'Mis apuntes de táctica. Pesan mucho, son muy buenos.', cat: 'hu', fx: { fans: 0.002, board: -1 }, sig: { chanchullero: 2 } },
        { t: 'Sin comentarios.', cat: 'eva', fx: { board: -1.5 }, sig: { chanchullero: 2 } },
        { t: 'Lo abro aquí mismo si quiere. Bocadillo de tortilla. Ya está.', cat: 'hum', fx: { fans: 0.003, board: 0.5 }, sig: { chanchullero: -3, curante: 1 } }],
        n: ['El maletín de {yo}', 'Nadie sabe qué lleva dentro. Las teorías van del bocadillo al lingote.'] },
      { tit: 'El testigo', q: 'Un antiguo empleado del club asegura que usted pagaba «primas sin papeles». ¿Lo niega?', o: [
        { t: 'Lo niego todo. Y lo que no niego, no me acuerdo.', cat: 'eva', fx: { board: -1.5, fans: -0.002 }, sig: { chanchullero: 3 } },
        { t: 'Ese señor está despechado. Que cuente por qué le echamos.', cat: 'pol', fx: { board: -2, fans: 0.002 }, sig: { chanchullero: 2, polemista: 1 } },
        { t: 'Si hubo errores, se arreglarán. Colaboraré en lo que haga falta.', cat: 'hum', fx: { board: 1 }, sig: { chanchullero: -4, curante: 2 } }],
        n: ['Un testigo contra {yo}', 'Un antiguo empleado de {club} habla de primas sin papeles. El entrenador lo niega todo.'] },
      { tit: 'La última jugada', q: 'Se dice que la directiva le ha pedido «limpiar la casa» o irse. ¿Qué va a hacer?', o: [
        { t: 'Limpiarla. Desde hoy, todo con factura. Hasta el café.', cat: 'hum', fx: { board: 2.5, team: 0.5 }, sig: { chanchullero: -8, curante: 3, leyenda: 1 } },
        { t: 'Que me juzguen por los resultados. Lo demás son cuentos.', cat: 'amb', fx: { board: -1, fans: 0.003 }, sig: { chanchullero: 2, chulo: 1 } },
        { t: 'La casa está limpísima. La otra casa, ya veremos.', cat: 'hu', fx: { board: -2, fans: 0.002 }, sig: { chanchullero: 3 } }],
        n: ['{yo}, entre la escoba y la puerta', 'Garrido: «He visto a muchos entrenadores caer por los resultados. Este se va a caer por la contabilidad».'] }
    ]
  };
})();
