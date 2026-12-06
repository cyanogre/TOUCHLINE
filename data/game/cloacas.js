/* TOUCHLINE — las cloacas: la corrupción, que llega tarde (segunda temporada) y se paga cara.
 *
 * Lo lee js/cloacas.js. Esquema de cada favor:
 *   id, n (nombre), ic (icono de js/icons.js), d (qué haces), ef (lo que ganas, en palabras),
 *   nivel (el escalón: 1 la picaresca · 2 los sobres · 3 los de arriba · 4 las cloacas de verdad; ver C.niveles), coste (fracción de la masa salarial semanal; 0 = gratis),
 *   calor (cuánto sube la sospecha), cabo (probabilidad de dejar un cabo suelto), cd (semanas hasta repetir; 0 = una por temporada),
 *   need: 'match' (hace falta un próximo partido) · 'home' (y en tu campo) · 'sus' (un jugador tuyo sancionado),
 *   fx: ownK (tu equipo en el próximo partido) · rivalK (el rival) · lock (su once exacto) · sala (reputación en la sala de prensa)
 *       · board (directiva) · teamMor (moral de la plantilla) · cash (semanas de masa salarial que entran) · unsus (quita la sanción)
 *       · teamFit (forma de la plantilla) · fans (afición, en tanto por uno) · tiron (tirón comercial) · contactos (cuentan como favores),
 *   sp: si te pillan, cuánto se enfadan las marcas · fin: línea de las cuentas para cash ('terrenos' por defecto)
 *   · bt: lo que apunta la directiva con board,
 *   ok: frases si sale bien (una al azar), sig: señales para tu personalidad,
 *   empieza: la historia que arranca la primera vez (C.historias) · pide: la historia que hay que acabar para que se abra.
 * Huecos: {rival} {club} {yo} {pres} {jug} (el sancionado) {saldo} (ingreso calculado) {quien} (quién investiga) {o} (o / a, según seas entrenador o entrenadora).
 * Se baja poco a poco: de la picaresca (un jamón, una avería oportuna) a las cloacas de verdad (apuestas, partidos, fondos).
 * Límites: humor de despacho y de tertulia. Nada de instrucciones reales, nada de insultos a colectivos. */
(function () {
  'use strict';
  const C = window.TL_CLOACAS = {};

  C.favores = [
    // ------------------------------------------------ Escalón 1: la picaresca (lo de toda la vida; casi nadie va a la cárcel por esto)
    { id: 'casa', n: 'El campo, a tu manera', ic: 'drop', nivel: 1, need: 'home', coste: 0.03, calor: 2, cabo: 0.1, cd: 2,
      d: 'El encargado del césped te enseña el panel de riego desde el pasillo del estadio. Si deja el campo más seco de lo habitual, al {rival} le costará imponer su ritmo.', ef: 'El rival rinde un poco peor en el próximo partido en casa.',
      fx: { rivalK: 0.985 }, sig: { chanchullo: 0.3 },
      ok: ['El fontanero del club dice que es una avería «de las que vuelven cada quince días». Qué casualidad.', 'El jardinero lleva tres semanas sin cortar el césped «por la sequía». Ha llovido todos los días.'] },
    { id: 'jamon', n: 'Un jamón al delegado', ic: 'jamon', nivel: 1, coste: 0.05, calor: 3, cabo: 0.1, cd: 4,
      d: 'El delegado de la federación pasa por el club. Le dejas un jamón de bellota en el despacho a la salida. Quieres que te coja el teléfono la próxima vez.', ef: 'Ganas un contacto que te acerca a nuevos favores.',
      fx: { contactos: 1 }, sig: { chanchullo: 0.3 },
      ok: ['El delegado lo acepta «por no hacer un feo». Se lleva también el soporte y el cuchillo.', 'Te manda un audio dando las gracias con la boca llena. Ya tienes un amigo en la federación.'] },
    { id: 'concejal', n: 'Palco para el concejal', ic: 'stadium', nivel: 1, coste: 0.05, calor: 3, cabo: 0.15, cd: 4, bt: 'Un amigo en el ayuntamiento',
      d: 'El concejal de urbanismo busca entradas para su familia. La directiva te reserva sitio en el palco por si algún día necesita que le atiendan en el ayuntamiento.', ef: 'Ganas un contacto y sube la confianza de la directiva.',
      fx: { board: 2, contactos: 1 }, sig: { chanchullo: 0.5 },
      ok: ['«Para lo que necesites», te dice al irse. Y se lleva una botella de vino del palco debajo del abrigo.', 'El cuñado del concejal canta los goles del rival. Da igual: el concejal ya te debe una.'] },
    { id: 'famoso', n: 'Un romance de portada', ic: 'movie', nivel: 1, coste: 0.15, calor: 3, cabo: 0.2, cd: 8,
      d: 'Tu agente te cita en una terraza con una estrella de cine. Habrá una cena, cámaras al salir y un rumor que hará que las marcas vuelvan a preguntar por ti.', ef: 'Suben el interés comercial y el apoyo de la afición.', risk: 'Pierdes reputación ante la prensa.',
      fx: { tiron: 0.2, sala: -3, fans: 0.003 }, sig: { ligon: 2 },
      ok: ['Las fotos salen en todas las revistas. Tu director comercial no da abasto con el teléfono.', 'La estrella te coge de la mano para la foto y la suelta en cuanto se apaga el flash. Profesional.'] },

    // ------------------------------------------------ Escalón 2: los sobres (ya corre dinero que no sale en ningún papel)
    { id: 'topo', n: 'Un topo en su vestuario', ic: 'binoculars', nivel: 2, need: 'match', coste: 0.25, calor: 8, cabo: 0.2, cd: 1,
      d: 'Se acerca el partido y las pistas sobre el {rival} no cuadran. Alguien de su vestuario te ofrece su plan, a cambio de un pago.', ef: 'Ves el once exacto, la formación y la mentalidad del rival en el Panel.',
      fx: { lock: 1 }, sig: { chanchullo: 1 },
      ok: ['El utillero te manda una foto de la pizarra. Desenfocada, pero se lee todo.', 'Te llega un audio de once minutos. Los diez primeros son quejas sobre su cuñado. El último, oro.'] },
    { id: 'periodista', n: 'Untar a un periodista', ic: 'mic', nivel: 2, coste: 0.2, calor: 6, cabo: 0.25, cd: 2,
      d: 'Un periodista que te suele apretar en las ruedas de prensa acepta cenar en un reservado. Tú tienes la exclusiva del próximo fichaje y entradas de palco. Él tiene una columna.', ef: 'Mejora tu reputación en la sala de prensa.',
      fx: { sala: 8 }, sig: { chanchullo: 1 },
      ok: ['Al día siguiente, una columna entera sobre tu «visión de juego». Con foto tuya de perfil bueno.', 'El periodista te llama «el entrenador del momento». Ha cenado muy bien.'] },
    { id: 'negro', n: 'Pagar en negro', ic: 'coins', nivel: 2, coste: 0.5, calor: 10, cabo: 0.3, cd: 3,
      d: 'El vestuario espera una prima por el esfuerzo y la directiva no quiere anunciarla. Sobre el banco aparecen los sobres de cada jugador.', ef: 'Sube la moral de la plantilla.',
      fx: { teamMor: 4 }, sig: { chanchullo: 1.5 },
      ok: ['El vestuario entrena cantando. Alguno ha cambiado de coche.', 'Los sobres desaparecen en un minuto. El ambiente, ahora, es de lo mejor.'] },
    { id: 'fiesta', n: 'Una fiesta en el chalet', ic: 'cocktail', nivel: 2, coste: 0.3, calor: 6, cabo: 0.35, cd: 4, sp: 1,
      d: 'Alguien del vestuario te pide una noche para olvidar la mala racha. El club paga un chalet, un DJ y champán. El lunes hay entrenamiento.', ef: 'Sube la moral de la plantilla.', risk: 'Los jugadores pierden forma física.',
      fx: { teamMor: 5, teamFit: -8 }, sig: { juerguista: 2 },
      ok: ['El lunes, el preparador físico cuenta cabezas: faltan dos y sobra un primo de alguien.', 'La fiesta acaba a las nueve de la mañana. El entrenamiento empieza a las diez. Se nota.'] },
    { id: 'cuentas', n: 'Maquillar las cuentas', ic: 'memo', nivel: 2, coste: 0, calor: 12, cabo: 0.4, cd: 4,
      d: 'La directiva va a revisar el balance y el déficit te deja en mala posición. El contable propone cambiar cómo presenta las pérdidas antes de la reunión.', ef: 'Sube la confianza de la directiva.',
      fx: { board: 6 }, sig: { chanchullo: 1.5 },
      ok: ['{pres} lee el informe y dice «esto es otra cosa». Lo es, literalmente.', 'Las cuentas salen tan bonitas que el contable pide que no se las enseñes a nadie que sepa sumar.'] },

    // ------------------------------------------------ Escalón 3: los de arriba (ya no pides favores: los debes)
    { id: 'arbitro', n: 'Un detalle con el árbitro', ic: 'sobre', nivel: 3, need: 'match', coste: 0.6, calor: 16, cabo: 0.3, cd: 2,
      d: 'El próximo partido se puede decidir por una jugada dudosa. En el reservado de un restaurante te presentan al árbitro. El reloj que hay en la mesa es para él.', ef: 'Tu equipo recibe una pequeña ventaja en el próximo partido.',
      fx: { ownK: 1.03 }, sig: { chanchullo: 2 },
      ok: ['El colegiado te saluda con un guiño que nadie más ha visto. O eso esperas.', 'El reloj le ha gustado. Dice que «el tiempo lo cura todo».'] },
    { id: 'comite', n: 'Un amigo en el comité', ic: 'scales', nivel: 3, need: 'sus', coste: 0.4, calor: 14, cabo: 0.35, cd: 4,
      d: 'Necesitas a {jug} y tiene un partido de sanción. Un contacto del comité ofrece revisar el expediente antes de que se juegue la jornada.', ef: 'Se retira la sanción a {jug}.',
      fx: { unsus: 1 }, sig: { chanchullo: 1.5 },
      ok: ['El comité descubre, tras revisar las imágenes, que {jug} «solo pasaba por allí». Sanción anulada.', 'Anulada la sanción de {jug} por «defecto de forma». Nadie sabe qué forma.'] },
    { id: 'alterne', n: 'Noche en el burdel', ic: 'sunglasses', nivel: 3, coste: 0.25, calor: 14, cabo: 0.45, cd: 5, sp: 1.5, empieza: 'terciopelo',
      d: 'Un agente te cita en un burdel de lujo. Pasas junto al escenario y la dueña te lleva a un reservado donde esperan un federativo y un directivo rival. Sales con los números de los tres. La cuenta va a la tarjeta del club.',
      ef: 'Sumas tres contactos para abrir el siguiente escalón.', risk: 'Si se filtra la factura, los patrocinadores pueden reaccionar.',
      fx: { contactos: 3 }, sig: { chanchullo: 1.5, juerguista: 1 },
      ok: ['La dueña hace las presentaciones. Cuando llega la cuenta, ya tienes tres nombres nuevos en la agenda.', 'La factura llega al club como «reunión de trabajo». De trabajo, poco.'] },
    // Solo con historia: se abre al final de «La dueña del Terciopelo» (C.historias), que empieza con la primera noche en el burdel
    { id: 'terciopelo', n: 'Un jueves en el Terciopelo', ic: 'toast', nivel: 3, pide: 'terciopelo', coste: 0.35, calor: 12, cabo: 0.3, cd: 4, sp: 1.5, bt: 'Un jueves en el Terciopelo',
      d: 'Llamas a Valeria y te guarda el salón del fondo para tus consejeros: copas, espectáculo y compañía hasta que cierra. La factura llega al club como «comida de trabajo». El lunes, el consejo te mira con otros ojos.',
      ef: 'Sube mucho la confianza de la directiva.', risk: 'Si se filtra la factura, los patrocinadores pueden reaccionar.',
      fx: { board: 7 }, sig: { chanchullo: 1, juerguista: 1 },
      ok: ['Ordóñez llega el primero y se va el último. El lunes, en el consejo, aplaude cuando entras.', '{pres} pregunta quién organizó «esa cena tan agradable». Nadie contesta. Todos sonríen.', 'Al despedirte, Valeria te guiña un ojo: «Tus consejeros son muy simpáticos. Y muy habladores».'] },

    // ------------------------------------------------ Escalón 4: las cloacas de verdad (de aquí se sale en portada o en el telediario)
    { id: 'pacto', n: 'Pacto entre caballeros', ic: 'pacto', nivel: 4, need: 'match', coste: 1.2, calor: 24, cabo: 0.45, cd: 6,
      d: 'Necesitas puntos y el {rival} tiene la temporada resuelta. Su directiva te ofrece guardarse en el siguiente partido, a cambio de que le debas una.', ef: 'El rival rinde peor durante el próximo partido.',
      fx: { rivalK: 0.955 }, sig: { chanchullo: 3 },
      ok: ['Cuelgan con un «ya hablaremos en verano». Su entrenador aún no sabe nada.', 'El del {rival} dice que lo de «perder con dignidad» lo tienen muy trabajado.'] },
    { id: 'pelotazo', n: 'El pelotazo', ic: 'grua', nivel: 4, coste: 0, calor: 30, cabo: 0.55, cd: 0,
      d: 'En la maqueta de un promotor, los campos de la cantera ya son un residencial. Te ofrece comprar los terrenos de la ciudad deportiva en cuanto se apruebe la recalificación.', ef: 'Entran {saldo} en la caja del club.',
      fx: { cash: 6 }, sig: { chanchullo: 3 },
      ok: ['Firmas en una servilleta del restaurante del constructor. La servilleta vale más que tu delantero.', 'Donde estaban los campos de la cantera habrá «un residencial con alma deportiva». El dinero ya está en caja.'] },
    { id: 'fondo', n: 'El fondo del yate', ic: 'yate', nivel: 4, coste: 0, calor: 20, cabo: 0.4, cd: 0, sp: 1, fin: 'fondo', bt: 'Llega dinero de un fondo',
      d: 'El dueño de un fondo te invita a firmar en su yate. El club necesita liquidez y la directiva quiere cerrar el acuerdo antes de que alguien pregunte por el origen de la inversión.', ef: 'Entran {saldo} en caja y sube la confianza de la directiva.',
      fx: { cash: 4, board: 3 }, sig: { chanchullo: 2 },
      ok: ['Firmas en la cubierta de un yate tan grande que lleva otro yate dentro. El dinero llega antes que el postre.', 'Te regalan un reloj que vale más que tu casa y te piden una foto con el dueño. Sonríes. Mucho.'] },
    { id: 'apuestas', n: 'Apostar contra ti', ic: 'dice', nivel: 4, need: 'match', coste: 0, calor: 32, cabo: 0.6, cd: 0, sp: 2, fin: 'raro',
      d: 'Un conocido te ofrece dinero si perdéis con el {rival}. Para cobrar por adelantado tienes que aceptar que tu equipo juegue por debajo de lo habitual.', ef: 'Entran {saldo} en la caja del club.', risk: 'Tu equipo rinde peor en el próximo partido.',
      fx: { cash: 5, ownK: 0.94 }, sig: { chanchullo: 3 },
      ok: ['El lunes tu amigo estrena coche. Tú, insomnio.', 'Haces los cambios más raros de tu carrera. En la tertulia dicen que estás «experimentando».'] }
  ];

  // Los escalones: cuántos favores (o contactos) hacen falta para bajar al siguiente. Se ven de arriba abajo en la pestaña.
  C.niveles = [
    { n: 1, desde: 0, t: 'Pocos', w: 'La picaresca', ic: 'joker', d: 'Lo de toda la vida: un jamón, unas entradas, una avería oportuna. Nadie va a la cárcel por esto. Casi nadie.' },
    { n: 2, desde: 3, t: 'Algunos', w: 'Los sobres', ic: 'sobre', d: 'Aquí ya corre dinero que no sale en ningún papel. Y hay gente que se acuerda de quién se lo dio.' },
    { n: 3, desde: 7, t: 'Muchos', w: 'Los de arriba', ic: 'scales', d: 'Árbitros, comités y federativos. Ya no pides favores: los debes.' },
    { n: 4, desde: 12, t: 'Eres de la casa', w: 'Las cloacas de verdad', ic: 'bomb', d: 'Partidos, terrenos, apuestas y fondos con yate. De aquí se sale en portada o en el telediario.' }
  ];
  // Lo que pasa cuando bajas un escalón
  C.subes = {
    2: 'Te llama un número oculto: «Me han hablado muy bien de usted». Se abre «Los sobres».',
    3: 'Un señor con gafas de sol te espera en el aparcamiento. No dice su nombre, pero sabe el tuyo. Se abre «Los de arriba».',
    4: 'Ya no te llaman: te citan. En un yate, en un reservado o en la servilleta de un asador. Se abre «Las cloacas de verdad».'
  };

  // Historias: lo que no se compra, te lo tienen que ofrecer. Empiezan con un favor (empieza: clave) y siguen con eventos
  // encadenados de data/game/eventos-vida.js; al final abren un favor (pide: clave). La pestaña da la pista en palabras.
  C.historias = {
    terciopelo: { n: 'La dueña del Terciopelo', empieza: 'clo_terc_1',
      pista: 'Esto no se compra: te lo tienen que ofrecer. Empieza con una noche en el burdel.',
      curso: 'Valeria mueve ficha. Ya te llamará.',
      cerrada: 'Le dijiste que no a Valeria. Quizá vuelva a llamar otra temporada, si vuelves al burdel.' }
  };

  // Sospecha, en palabras (de menos a más)
  C.calor = [[15, 'Nadie mira'], [35, 'Rumores'], [55, 'Te huelen'], [75, 'Te siguen la pista'], [101, 'Te tienen cercado']];

  // El expediente: quién investiga y qué puedes hacer
  C.quien = ['el comité de integridad', 'la comisión antifraude de la liga', 'una jueza de instrucción con muy poca paciencia', 'el Consejo Superior de Deportes'];
  C.abre = [
    ['{quien_M} abre expediente a {club}', 'Se investigan «pagos irregulares» y «una contabilidad con mucha imaginación». {yo} dice que se enteró por la radio.'],
    ['Registran las oficinas de {club}', 'Salen cajas de documentos y una trituradora todavía caliente. {pres} asegura que «es para el papel de regalo».']
  ];
  C.resp = [
    { id: 'abogados', n: 'Un bufete caro', ic: 'briefcase', coste: 1.5, d: 'Tienes delante el expediente y sus pruebas. Un bufete de primera te ofrece preparar la defensa antes del veredicto.', ef: 'La defensa rebaja el peso de las pruebas al calcular el castigo.', risk: 'Pagas al bufete y el expediente sigue abierto.' },
    { id: 'turco', n: 'Cabeza de turco', ic: 'person', coste: 0, d: 'La directiva propone atribuir los pagos al director financiero. Él dimite y el club presenta su salida como un asunto interno.', ef: 'Se retiran hasta dos pruebas del expediente.', risk: 'Bajan la moral del vestuario y la confianza de la directiva.' },
    { id: 'trituradora', n: 'La trituradora', ic: 'bomb', coste: 0, d: 'Quedan papeles comprometedores en el despacho. Te planteas destruirlos antes de que vuelva el comité.', ef: 'Si sale bien, se eliminan las pruebas del expediente.', risk: 'Si te pillan, aparecen dos pruebas más y una acusación de obstrucción.' },
    { id: 'confesar', n: 'Confesar', ic: 'hand', coste: 0, d: 'Pides una rueda de prensa antes del veredicto. Admitir los hechos te cuesta una multa, pero te permite cortar el asunto hoy.', ef: 'Se cierra el expediente y la sospecha vuelve a cero.', risk: 'Sube el coste para el club y baja la confianza de la directiva.' }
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
    terciopelo: ['El consejo de {club}, de jueves en un burdel', 'Una foto a la salida del Terciopelo: medio consejo de {club} a las cuatro de la mañana. El club habla de «una comida de trabajo que se alargó».'],
    pelotazo: ['El pelotazo de {club}, en los juzgados', 'Una asociación de vecinos denuncia la recalificación de la ciudad deportiva. Tienen fotos, planos y mucho tiempo libre.'],
    famoso: ['El romance de {yo}, un montaje', 'Una agencia de comunicación confiesa que el club pagó las fotos «robadas». La estrella dice que solo iba por el marisco.'],
    fiesta: ['Fiesta hasta el amanecer en un chalet pagado por {club}', 'Un vecino graba la salida a las nueve de la mañana: jugadores, modelos, un DJ y, según la policía local, «algo más que champán». Las marcas llaman a primera hora.'],
    alterne: ['La tarjeta de {club}, en un club de alterne', 'El extracto se filtra: copas, reservados y una factura a nombre del club. Con {yo}, un federativo y un directivo de otro equipo.'],
    casa: ['Sin agua caliente para el {rival}, otra vez', 'El {rival} se queja de que en {club} el vestuario visitante parece «una cámara frigorífica con banquillo». El club culpa a la caldera.'],
    jamon: ['Un jamón, en el despacho de la federación', 'Un periodista pregunta por qué el delegado lleva un mes merendando bellota. Él dice que es «de su pueblo». Su pueblo está en la costa.'],
    concejal: ['El concejal de urbanismo, fijo en el palco de {club}', 'La oposición pregunta en el pleno quién paga las entradas. El concejal dice que es «muy aficionado». No sabe cómo se llama el portero.'],
    apuestas: ['Apuestas raras en el partido de {club}', 'La liga detecta un aluvión de apuestas a la derrota de {club}, y una amistad muy cercana entre el que apostó y {yo}.'],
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
    libreta: { n: 'La libreta de Valeria',
      news: ['La libreta del Terciopelo salpica a {club}', 'Una antigua camarera del burdel entrega a la prensa una libreta de tapas rojas: nombres, fechas y facturas. El vicepresidente de {club} sale en muchas páginas. El entrenador, también.'],
      mail: 'Ha salido la libreta de Valeria. Ordóñez no coge el teléfono, el presidente tampoco, y las marcas preguntan qué hacía la tarjeta del club en un burdel.' },
    otro: { n: 'Algo que tapaste',
      news: ['Sale a la luz un secreto de {club}', 'Lo que el club pagó por esconder ya no está escondido.'],
      mail: 'Ha salido algo que tapaste. Lo enterrado no se olvida: espera.' }
  };

  // Lo que dice el Profe la primera vez que el sobre llega (y si te ve metido hasta el cuello)
  C.profe = {
    aviso: 'Un jamón, unas entradas… Así empieza todo, chaval. Nadie se levanta un día y amaña un partido: se llega poco a poco.',
    n2: 'Ya hay sobres. Mira, yo también he aceptado una cena en mi vida. Pero de la cena al sobre hay un paso, y tú ya lo has dado.',
    n3: 'Árbitros y comités. A esa gente no se le piden favores, chaval: se le deben. Y siempre vuelven a cobrar.',
    n4: 'Más abajo ya no hay nada. Solo la portada o el telediario. Tú sabrás cuál prefieres.',
    hondo: 'He visto a muchos entrenadores pensar que nunca les pillarían. A todos les pillaron. A algunos, ganando.',
    terciopelo: 'Un salón fijo en un burdel para tu consejo, chaval. Ahora la directiva te quiere. Y Valeria tiene una libreta. Adivina quién manda.'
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
