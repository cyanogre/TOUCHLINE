/* TOUCHLINE — la voz del mánager en la sala de prensa: carisma de directo
 *
 * Tono de directo: bocazas, exagerado, con tacos y con mala leche, pero con gracia. Frases que se recortan solas
 * para un clip. Nada de insultos a colectivos, nada sexual explícito y nada con menores. Las de un jugador
 * lesionado o de un susto serio no están aquí: ahí no se hace la gracia.
 *
 *   q        por pregunta (mismo id que data/game/prensa/partido.js) y por estilo de carta: hum Humilde, pro Protectora,
 *            dur Exigente, pol Polémica, tec Técnica, amb Ambiciosa, hu Humor, eva Evasiva.
 *   estilos  para improvisar cuando la pregunta no trae respuesta de ese estilo: all (siempre) y win, draw, loss.
 * Huecos: {rival} {next} {jug} {gf} {ga}, y los que cambian en la partida femenina:
 *   {chavales} chavales/chavalas · {tios} tíos/tías · {jugadores} jugadores/jugadoras · {ellos} ellos/ellas
 *   {los} los/las · {lo} lo/la · {o} o/a (terminación: «chetad{o}») · {huevos} huevos/ovarios
 */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  DB.carisma = {
    q: {
      win: {
        hum: ['Hoy el mérito es de {ellos}. Yo he estado de pie en la banda haciendo como que sé lo que hago.',
          'Han corrido como si les persiguiera Hacienda. Yo solo he gritado y he sudado la camisa.',
          'No me pongáis medallas, que lo más difícil que he hecho hoy ha sido atarme los cordones.'],
        pro: ['Estos {chavales} son unos animales. Que nadie me {los} toque, que muerdo.',
          'Hoy se han dejado la vida en el césped. A mis {chavales} les pongo un altar en la ciudad deportiva, con velas y todo.',
          'Once {tios} jugando para el de al lado. Eso no lo compras ni con todo el dinero del mundo.'],
        dur: ['Hemos ganado, vale. Pero la segunda parte ha sido una siesta de las gordas y el lunes la van a pagar sus piernas.',
          'Tres puntos y una lista de cagadas así de larga. Mañana, vídeo. Y no de los bonitos.',
          'Que nadie se venga arriba: hemos jugado media hora como si nos pagaran por estar quietos.'],
        pol: ['Al {rival} le hemos dado un repaso que se va a acordar hasta su tatarabuelo.',
          'Venían de chulitos y se vuelven a casa con el rabo entre las piernas. Que lloren en el autobús.',
          'Esto no ha sido un partido, ha sido un atraco a plena luz del día. Y los atracadores éramos nosotros.'],
        tec: ['Les hemos presionado tan arriba que su portero ha tenido que pedir permiso para respirar.',
          'Plan perfecto: les dejamos el balón, se lo creen, y zas, en toda la boca.',
          'Hoy la pizarra ha funcionado mejor que el wifi de este estadio. Y mira que no es difícil.'],
        amb: ['Que vayan preparando la plaza del pueblo, que esto en mayo huele a fiesta.',
          'Esto es solo el tráiler. La peli de verdad se estrena en primavera y va a ser una locura.',
          'Hoy al {rival}. Mañana, al que se ponga delante. Vamos a por todo y sin frenos.'],
        hu: ['Les hemos metido un meneo que todavía están buscando el balón en el aparcamiento.',
          'He gritado tanto que mañana voy a hablar como un pato. Pero un pato muy feliz.',
          'Si esto fuera un directo, ahora mismo nos estarían lloviendo las suscripciones.'],
        eva: ['Hemos ganado y me voy a cenar, que hoy me lo he ganado. Siguiente.']
      },
      draw: {
        hum: ['Un puntito. No da para fiesta, pero da para un bocadillo de calamares, que no es poco.',
          'Ni chicha ni limonada. Y el primero que no ha dado con la tecla he sido yo.'],
        pro: ['Mis {chavales} lo han dado todo. Si ha faltado algo, se lo pedís a quien ha hecho los cambios, que soy yo.'],
        dur: ['Un empate de mierda. Lo digo así porque es así: hoy había que ganar y alguno se ha dormido.',
          'Esto no me vale. Hemos jugado a medio gas, y a medio gas empatas hasta con el equipo de tu cuñado.'],
        pol: ['Un punto porque el árbitro ha decidido que hoy no ganaba nadie. Que lo explique él, que yo no puedo sin que me multen.',
          'El {rival} ha venido a perder tiempo. Si les dejan, se tumban hasta en el descanso.'],
        tec: ['Nos ha faltado el último pase. Llegábamos al área como quien llega a una boda sin invitación: sin saber dónde ponerse.'],
        amb: ['Un empate que sabe a derrota. Y eso es buena señal: este equipo ya no se conforma con migajas.'],
        hu: ['Empate. Ni pa ti ni pa mí, como cuando partes la última croqueta en dos.',
          'Partido de los que ves con una mano en el móvil. Perdón a quien haya pagado la entrada.'],
        eva: ['Un punto. Lo sumamos y a otra cosa, mariposa.']
      },
      loss: {
        hum: ['Hoy la he cagado yo. Planteamiento malo, cambios tarde y cara de pasmarote en la banda. Todo mío.',
          'Nos han pasado por encima y el primero que no ha estado a la altura he sido yo. Me como el marrón entero.'],
        pro: ['Antes de que digáis nada: a mis {chavales} ni tocarlos. Si queréis sangre, aquí tenéis la mía.',
          'Han perdido once {tios} que se han dejado la vida. Yo {los} abrazo. Vosotros, si queréis, criticad.'],
        dur: ['Hoy alguno ha jugado con la cabeza en la discoteca. Lo sé yo, lo saben {ellos} y el lunes lo van a saber sus piernas.',
          'Vergüenza. Esa es la palabra. Hay gente en ese vestuario que hoy no se merece ni el agua caliente de la ducha.',
          'Unos han jugado y otros han venido de paseo. Y a los paseantes me los sé de memoria.'],
        pol: ['Nos han robado. Que me multen, me da igual: lo de hoy ha sido un atraco a mano armada con silbato.',
          'Con este árbitro no gana ni el mejor equipo de la historia. Y nosotros, de momento, no lo somos.'],
        tec: ['Nos han ganado las segundas jugadas. Cada rechace era suyo, como si el balón tuviera novio en su equipo.',
          'Hemos defendido con una línea más rota que la pantalla del móvil de mi sobrino. Se arregla entrenando, y se va a arreglar.'],
        amb: ['Hoy hemos perdido, sí. Pero apuntad la fecha, que este equipo va a volver con una mala leche que vais a flipar.'],
        hu: ['Nos han dado un repaso que si dura diez minutos más, nos pitan falta por existir.',
          'Partido para olvidar. Ya he pedido que borren las cámaras y que despidan al de las estadísticas.'],
        eva: ['Hemos perdido. Lo analizaremos. No digo más, que hoy sale todo mal hasta hablando.']
      },
      thrash: {
        hum: ['Por encima, por debajo y por los lados. Hoy nos han hecho un traje a medida, y el sastre he sido yo.',
          'Esto es un {ga}-{gf} y no hay excusa que lo tape. Pido perdón a la gente que ha venido. Hoy no se lo merecían.'],
        pro: ['Señores, que el marcador no les engañe: el culpable de esto lleva corbata y está sentado aquí.'],
        dur: ['Lo de hoy ha sido una vergüenza de las que se recuerdan. Alguno va a tener la semana más larga de su vida.',
          'Hemos hecho el ridículo. Así, sin anestesia. Y el ridículo se paga entrenando el doble.'],
        pol: ['El {rival} ha marcado {ga} y lo celebraban como si fuera la final del Mundial. Que se lo gocen, que la vuelta es en mi casa.'],
        tec: ['Cuando te meten {ga}, la pizarra no sirve ni para apuntar la lista de la compra. Empezamos de cero.'],
        amb: ['Hoy hemos tocado fondo. Y del fondo solo se sale hacia arriba. Prometo que este equipo va a resucitar.'],
        hu: ['{ga} goles. Mi portero ha tocado más veces el balón sacando de centro que parando.',
          'Hoy no ha sido un partido, ha sido una exhibición de su equipo con nosotros de público invitado.'],
        eva: ['No tengo palabras. Y si las tuviera, no se podrían emitir antes de las diez.']
      },
      protest: {
        hum: ['Me he calentado más que el palo de un churrero. No estuvo bien y pido disculpas.'],
        pro: ['Porque a mis {jugadores} les estaban dando patadas como si fueran el balón. Y yo eso no lo consiento.'],
        dur: ['Me he calentado porque alguno de los míos estaba dormido y alguien tenía que despertarle. Si no grito yo, ¿quién?'],
        pol: ['Porque el árbitro ha pitado como si le fuera la hipoteca en ello. Y la hipoteca era del {rival}.',
          '¿Que por qué? Porque he visto cosas hoy que no se ven ni en las peleas de patio de colegio.'],
        tec: ['Les estaba pidiendo que subieran la línea. Igual a gritos, sí. Pero tácticamente impecable.'],
        amb: ['Porque quiero ganar hasta a las chapas. Y el que no lo entienda, que no venga a mi banquillo.'],
        hu: ['Encendido no, estaba en modo hervidor. Pero ya me he tomado una tila. Bueno, tres.',
          'Me he echado agua por la cabeza en el descanso y aún echaba humo. Mañana me miro la tensión.'],
        eva: ['Estaba animando. A mi manera. Siguiente.']
      },
      refNoProtest: {
        hum: ['Zen no. Me he callado porque si abro la boca hoy me tienen que poner un mes de sanción.'],
        pol: ['No me he movido porque estaba contando hasta mil. He llegado a cuatrocientos y me he cansado. Ha sido un robo.',
          'Estaba mirando el móvil, sí: buscando dónde se compra un árbitro como ese, que yo también quiero uno.'],
        tec: ['Lo que no se puede controlar no se protesta. Se analiza, se manda el vídeo al comité y que se pongan colorados.'],
        hu: ['Estaba haciendo respiraciones. Inspiro calma, espiro insultos. Hoy he espirado mucho.'],
        eva: ['No vi la jugada. Ni la veré. Siguiente pregunta.']
      },
      lateLost: {
        eva: ['Duele. Mañana lo veré con calma. Hoy, mejor no.'],
        hum: ['Se nos ha apagado la luz, el gas y el router. La culpa de no cerrar el partido es mía.'],
        pro: ['Han corrido noventa minutos como bestias. El último error duele, pero no borra todo lo anterior.'],
        dur: ['En el descuento hay que morder, no estar pensando en la cena. Y hoy alguno ya estaba en el restaurante.'],
        pol: ['El árbitro ha alargado el partido hasta que ha marcado el {rival}. Curiosa casualidad, ¿no?'],
        hu: ['Gol en el 94. Me ha dado un bajón que ahora mismo podría llorar viendo un anuncio de leche.'],
        amb: ['Esta nos la apuntamos. Y la vuelta va a ser con intereses.']
      },
      lateWin: {
        hum: ['Corazón me queda poco. Tengo el pulso como una batidora. Pero qué bonito es esto, joder.'],
        pro: ['Estos {chavales} no se rinden nunca. Ni en el 93, ni en el 98, ni aunque apaguen los focos.'],
        pol: ['Que llore el {rival}. Esto es fútbol: se juega hasta que pita el árbitro, no hasta que te canses.'],
        amb: ['Así se ganan las ligas: en el último segundo y con el estadio temblando. Acostumbraos.'],
        hu: ['Me he abrazado a un utillero, a un policía y a un señor que vendía pipas. No me arrepiento de nada.',
          'Gol en el descuento y yo ya estaba pensando en la excusa. Me la guardo para otro día.']
      },
      comeback: {
        hum: ['No les dije nada especial. Les pedí perdón por el planteamiento y ellos hicieron el resto.'],
        pro: ['Les dije que confiaba en {ellos} a muerte. Y estos {tios}, cuando confías en {ellos}, se vuelven bestias.'],
        dur: ['¿Gritos? Hubo gritos, una botella volando y una pizarra que ya no tiene arreglo. Y funcionó.'],
        tec: ['Cambiamos a tres atrás, metimos un pulmón más en el medio y les ahogamos. Ni magia ni hostias: pizarra.'],
        amb: ['Les dije que esto era una final y que las finales se ganan. Remontada, y a por la siguiente.'],
        hu: ['Les puse un audio de mi madre echándoles la bronca. Funciona siempre. Mi madre da más miedo que yo.']
      },
      penMiss: {
        hum: ['Seguirá tirándolos. Fallar un penalti lo hace cualquiera; yo fallé uno en un torneo de solteros contra casados.'],
        pro: ['Por supuesto que seguirá. {jug} tiene más {huevos} que nadie para ponerse ahí. El que no tira, no falla.',
          'Mañana le doy un abrazo y el siguiente lo vuelve a tirar. Y lo va a meter por la escuadra.'],
        dur: ['Eso lo hablaremos dentro. Un penalti así no se tira en un partido como este. Punto.'],
        hu: ['Hemos estado una hora buscando el balón en el tercer anfiteatro. Ya lo tenemos. Lo va a volver a tirar.'],
        eva: ['Ya veremos quién tira el siguiente. Ahora toca descansar.']
      },
      red: {
        hum: ['La roja es merecida. Le hemos pedido calma y ha tenido de todo menos calma.'],
        pro: ['Roja para {jug}, sí. Pero esa entrada en mi pueblo se llama ir al balón con ganas. Y yo {lo} defiendo a muerte.'],
        dur: ['Nos ha dejado con diez por una tontería. Eso se paga, y se va a pagar caro. En multa y en minutos.'],
        pol: ['¿Roja? Si eso es roja, la mitad de las entradas del {rival} eran para pena de cárcel.'],
        hu: ['{jug} ha entrado con la sutileza de un elefante en una cacharrería. Lo raro es que no le hayan sacado dos rojas.']
      },
      star: {
        pro: ['{jug} está en modo leyenda. Y que nadie se {lo} lleve, que el primero que llame se va a encontrar a mi madre al teléfono.'],
        amb: ['¿Su mejor momento? Eso es el calentamiento. Lo mejor de {jug} está por venir y va a dar miedo.'],
        hu: ['{jug} hoy estaba chetad{o}. Si fuera un videojuego, le habría puesto la dificultad en difícil para que el rival tuviera alguna opción.',
          'Le he dicho a {jug} que hoy no le invito a cenar, que ya se ha comido al {rival} entero.'],
        dur: ['Muy bien, sí. Y el lunes, a entrenar como el último de la fila. Aquí no se le hace la ola a nadie.'],
        tec: ['Hemos liberado a {jug} de defender y ha jugado a sus anchas. Cuando le das espacio a un crack, pasa esto.']
      },
      bigMiss: {
        hum: ['Si no la metemos, la culpa es de todos, y el primero, del que manda. Yo.'],
        dur: ['Skill issue, sí. Hemos fallado cosas que en el patio del colegio se meten con los ojos cerrados.'],
        pol: ['Mal de ojo. El portero del {rival} hoy ha parado hasta las pelotas de la tómbola. Que le hagan un análisis.'],
        hu: ['Hemos tenido más ocasiones que un mercadillo un domingo. Y hemos vuelto a casa sin comprar nada.'],
        tec: ['Llegamos muy bien y definimos fatal. Eso se entrena. Toca semana de tiro hasta que les sangren los cordones.']
      },
      tactic: {
        tec: ['Vi que nos ganaban por dentro y metí a uno más. Ajedrez, señores. Pero con balón y con mucho sudor.',
          'Su lateral subía más que la luz. Le cerramos el pasillo y se acabó el baile.'],
        amb: ['Lo cambié porque quería ganar, no empatar. Si hay que arriesgar, se arriesga.'],
        hu: ['Lo vi en un sueño. Bueno, en una siesta. Pero salió bien, así que no pregunten más.'],
        eva: ['Cosas que se ven desde la banda. Si lo cuento, el próximo rival se lo apunta.']
      },
      noSubs: {
        dur: ['Si nadie del banquillo me ha convencido en toda la semana, no voy a sacar a nadie por sacar. Que se lo ganen entrenando.'],
        hum: ['Tenéis razón. Me he quedado bloqueado como el ordenador de la oficina. Error mío.'],
        pro: ['Los que estaban en el campo lo estaban dando todo. No iba a sacar a nadie para quedar bien en la foto.'],
        hu: ['Se me olvidó, sí. Estaba tan metido en el partido que pensaba que jugábamos con cambios ilimitados como en la Play.'],
        eva: ['Fue una decisión. Ni buena ni mala: fue mía. Siguiente.']
      },
      crowd: {
        pro: ['La grada hoy ha sido el jugador número doce, trece y catorce. Esta gente se merece todo.'],
        amb: ['Con este estadio así, no nos gana nadie. Que vengan los que quieran, que aquí se van a mear de miedo.'],
        hu: ['He visto a una señora de ochenta años cantar todo el partido sin parar. Que la fiche alguien, que tiene más pulmón que mi lateral.'],
        hum: ['Gracias. No hay más. A esta gente le debemos la vida.']
      },
      subGoal: {
        tec: ['No es brujería: vi calentar a {jug} con el gol en la mirada y {lo} metí al campo.'],
        hu: ['Brujería no. Le dije que si marcaba le invitaba a un cachopo. Mañana me arruina.'],
        pro: ['{jug} lleva semanas entrenando como una bestia sin quejarse. Hoy el fútbol le devuelve lo que se merece.'],
        amb: ['Tengo un banquillo que da miedo. El que salga, la va a liar.']
      },
      hat: {
        dur: ['Muy bien, tres goles. Y el lunes, a correr como el que no ha marcado ninguno. Aquí no se le hace la ola a nadie.'],
        pro: ['{jug} hoy era imparable. A quien quiera llevárse{lo}, le recuerdo que la cláusula tiene muchos ceros.'],
        amb: ['¿Hasta dónde? Hasta donde le dejen las piernas. Y {jug} tiene piernas para rato.'],
        hu: ['{jug} se lleva el balón a casa. Yo me llevo las facturas de los fisios del {rival}, que han acabado mareados.']
      },
      next: {
        pro: ['El mensaje es para los míos: descansad, comed bien y el domingo salimos a morder.'],
        pol: ['Mensaje al {next}: que vayan haciendo la maleta, porque de mi campo se van a ir llorando.',
          'Al {next} le mando un saludo y un consejo: que traigan pañuelos.'],
        amb: ['Que se preparen. Venimos con hambre, con mala leche y con ganas de fiesta.'],
        hum: ['Respeto máximo al {next}. Son buenos y nos lo van a poner muy difícil.'],
        hu: ['Mensaje al {next}: tenemos el césped recién cortado y el vestuario visitante sin agua caliente. Bienvenidos.'],
        eva: ['El único mensaje se lo daremos en el campo.']
      },
      board: {
        pro: ['A mí que me tiemble lo que quiera. A mis {chavales} no les tiembla nada, y eso es lo que importa.'],
        hum: ['Si la silla tiembla, será porque no lo he hecho bien. Aquí se viene llorado y se trabaja.'],
        pol: ['Mi silla está más firme que el peluquín de algún directivo. Y no digo más.'],
        amb: ['Que tiemble la silla, que yo voy a estar sentado aquí cuando levantemos algo gordo.'],
        hu: ['¿La silla? He traído un cojín. Si me echan, me lo llevo, que es de mi casa.'],
        eva: ['Yo me siento donde me dejan. De momento, aquí. Siguiente.']
      },
      season: {
        eva: ['Sueño con la próxima jornada. Más allá, ni idea. Igual con unas vacaciones.'],
        amb: ['Sueño con un autobús descapotable, la plaza llena y yo sin voz de tanto cantar.',
          'Con todo. Con ganarlo todo y que el resto del país nos odie de envidia.'],
        hum: ['Sueño con sumar el domingo. Y el siguiente. Soñar más lejos me da vértigo.'],
        hu: ['Con dormir ocho horas seguidas. Desde que soy entrenador no lo consigo.'],
        tec: ['Con que el equipo juegue de memoria. Cuando eso pasa, lo demás viene solo.']
      },
      clean: {
        pro: ['Portería a cero es cosa de los once, no solo de los de atrás. Hoy han defendido hasta los delanteros, y eso no se ve todos los días.'],
        hum: ['Cero en contra. No es mérito mío: es de unos {tios} que se han tirado al suelo hasta por un balón de playa.'],
        dur: ['Cero goles en contra, sí. Pero dos veces nos ha salvado el palo, y el palo no cobra.'],
        tec: ['Bloque bajo cuando tocaba, presión cuando tocaba. Les hemos dejado sin aire y sin ideas.'],
        hu: ['Mi portero hoy se ha aburrido tanto que me ha pedido un libro para la segunda parte.'],
        amb: ['Así se ganan los títulos: con la portería cerrada a cal y canto.']
      },
      og: {
        pro: ['Está jodido, pero le he dicho que eso le pasa a los buenos. Los malos no llegan ni a tocarla.'],
        dur: ['Error. Se analiza, se corrige y no se repite. Sin dramas, pero sin excusas.'],
        hu: ['Le he dicho que al menos ha sido el gol más bonito del partido. No se ha reído. Mañana igual sí.'],
        eva: ['Le daremos cariño. Nada más que decir.']
      },
      crowd: {
        eva: ['La grada siempre suma. Lo demás, que lo cuenten ellos.']
      },
      coachRed: {
        hum: ['Desde la grada se ve de lujo. Me merecía la roja y lo asumo, pero a la próxima me traigo prismáticos.'],
        pol: ['Mejor que desde el banquillo, porque desde aquí veía bien lo que no veía el árbitro.'],
        hu: ['Se ve muy bien. Me ha invitado un señor a pipas y ha estado gritando más que yo. Le he ofrecido mi puesto.'],
        eva: ['Diferente. No me acostumbraré. Siguiente.']
      },
      signing: {
        amb: ['{jug} viene a ganar, no a hacerse fotos. Esto va a ser una bomba.'],
        pro: ['{jug} ya es de la familia. Y a la familia no se la toca.'],
        hu: ['Viene tanto por el fútbol como por el pelo. Hacía falta glamour en este vestuario.'],
        tec: ['Nos da lo que no teníamos: llegada, último pase y cero miedo. Encaja como un guante.']
      },
      sale: {
        hum: ['Ha sido decisión del club y la entiendo. {jug} se va con un abrazo y con la puerta abierta.'],
        dur: ['Aquí quien no quiere estar, se va. Y el que se queda, que reme.'],
        pol: ['Pregunten al que firma los cheques. Yo solo entreno, y entreno a los que hay.'],
        hu: ['Se va {jug} y nos quedamos con el dinero. Ojalá también con su pelo, que era lo más bonito del vestuario.']
      },
      sponsorR: {
        pol: ['A mí que me paguen las nóminas a tiempo. De quién venga el dinero, que se lo pregunten a la directiva.'],
        hum: ['Entiendo a la gente. Si les molesta, que lo digan alto. Yo solo puedo pedirles que sigan viniendo.'],
        hu: ['No me gusta ni a mí. Pero si me regalan una gorra, me la pongo para dormir.']
      },
      sponsor: {
        amb: ['Más pasta para el club es más hambre en el campo. Bienvenidos, y que no se arrepientan.'],
        hu: ['Con lo que pagan ya me puedo comprar una corbata que no sea de mercadillo.']
      },
      campaign: {
        pro: ['Todo lo que acerque el club a la gente, lo apoyo. Y si hay que ir yo con la furgoneta a repartir bufandas, voy.'],
        hu: ['Lo apoyo. Me han dicho que si no, me quitan la plaza de aparcamiento.']
      },
      staff: {
        tec: ['{staff} sabe más de esto que yo, y eso es justo lo que busco: gente que me lleve la contraria con razón.'],
        hu: ['Ha venido porque juega al mus mejor que yo. Lo demás lo iremos viendo.']
      },
      fans: {
        eva: ['Que disfruten. Y que no me escriban por privado, que tengo el móvil que echa humo.'],
        pro: ['A los de casa: gracias por aguantarnos. Esto es vuestro, y os lo vamos a devolver con creces.'],
        amb: ['Que vayan reservando el día de la celebración. Lo digo yo, y lo firmo con sangre.'],
        hu: ['A los que nos ven desde casa: no os comáis las uñas, que luego no podéis aplaudir.',
          'Saludos a mi madre, que seguro que está mirando y mañana me echa la bronca por la corbata.'],
        hum: ['Que nos sigan apoyando. Sin ellos no somos nada. Con ellos, somos un poquito más.']
      }
    },

    estilos: {
      hum: {
        all: ['Primero miro lo que he hecho mal yo, que es bastante. Luego, si sobra tiempo, lo demás.',
          'Aquí nadie ha ganado nada. Ni yo, ni ustedes, ni el señor del bar de enfrente.',
          'Soy el primero que tiene que mejorar. Y tengo para rato, eh.',
          'No somos más que nadie. Si queremos algo, tocará sudarlo como cerdos.'],
        win: ['Ganamos, pero el {rival} nos ha hecho sufrir. Que nadie se venga arriba, que el lunes se entrena igual.'],
        loss: ['Hoy la culpa es mía. Lo he preparado de pena y lo asumo, sin peros.'],
        draw: ['Un punto es un punto. Humildad, bocadillo y a seguir.']
      },
      pro: {
        all: ['A mis {chavales} no los toca nadie. Si buscáis culpable, aquí lo tenéis, con corbata.',
          'Este vestuario se deja la piel cada semana. El que lo dude, que venga un martes a las nueve.',
          'Les defiendo a muerte. Si hay que morir, morimos juntos, que hace más bonito.',
          'Mis {jugadores} son lo mejor que tengo. Mejor que el coche y que la mitad de mi familia.'],
        win: ['Ganan {ellos}. Siempre. Yo solo les ato las botas.'],
        loss: ['Perdemos todos, pero la culpa es mía. A {ellos}, ni una palabra mala.'],
        draw: ['Han dado todo lo que tenían. Si no da para más, es cosa mía.']
      },
      dur: {
        all: ['Aquí el que no corre, no juega. Me da igual cómo se llame o cuánto cobre.',
          'Hay alguno que se cree que esto es un campamento de verano. Pues no.',
          'O espabilamos o el lunes el entrenamiento va a ser una película de terror.',
          'Hoy se ha visto quién quiere estar aquí y quién está de paso. Y tengo buena memoria.'],
        win: ['Ganar está bien. Ganar sin hacer el ganso, mejor. Mañana, a corregir.'],
        loss: ['Vergüenza. Eso es lo que siento. Y el que no la sienta, que se la busque.'],
        draw: ['Un empate con esta actitud es casi un regalo. No me vale.']
      },
      pol: {
        all: ['Hoy han pasado cosas muy raras. Muy raras. Y no voy a ser yo el que se calle.',
          'El árbitro tendrá sus motivos. Yo también tengo los míos, y los tengo grabados.',
          'Que me multen, que ya estoy acostumbrado. Pero lo de hoy no se puede consentir.',
          'Hay equipos a los que se les pita a favor hasta los estornudos. No digo nombres. Pero el {rival} sabe.'],
        win: ['Ganamos a pesar de todo. Contra once y contra el que llevaba el silbato.'],
        loss: ['Hoy no hemos perdido contra el {rival}. Hemos perdido contra el {rival} y contra alguien más.'],
        draw: ['Un punto, y gracias. Con lo que se ha pitado hoy, casi hay que poner una vela.']
      },
      tec: {
        all: ['Ha sido un partido de detalles: presión tras pérdida, segundas jugadas y balón parado. Lo de siempre, pero bien hecho.',
          'Lo que no funcione lo vemos en vídeo, se corrige y se entrena. Sin dramas.',
          'El fútbol es ocupar espacios. Hoy unos los hemos ocupado y otros los hemos alquilado.',
          'El plan estaba claro. Cuando el plan sale, parece fácil. No lo es.'],
        win: ['Hemos ganado los duelos que importaban. Eso no sale en el resumen, pero gana partidos.'],
        loss: ['Hemos perdido el centro del campo y, cuando pierdes el centro, pierdes el partido. Así de simple.'],
        draw: ['Nos ha faltado profundidad. Llegábamos, pero sin colmillo.']
      },
      amb: {
        all: ['Este equipo va a dar mucho que hablar. Apuntadlo, que luego no me creéis.',
          'Aquí no venimos a participar. Venimos a ganar, y si es por goleada, mejor.',
          'No tenemos techo. Bueno, el del estadio, y ese también lo vamos a levantar.',
          'Que se vayan preparando todos, que venimos con hambre de la buena.'],
        win: ['Esto es solo el principio. Lo bueno empieza ahora.'],
        loss: ['Una derrota no cambia nada. Seguimos queriendo todo.'],
        draw: ['Empatar no entra en nuestros planes. Toca ganar el siguiente sí o sí.']
      },
      hu: {
        all: ['Mi madre me ha dicho que no diga tacos en la tele. Así que hoy voy a estar muy callado.',
          'He dormido tres horas, me he tomado cuatro cafés y ahora mismo podría correr la banda yo solo.',
          'Si me preguntan cosas difíciles, les contesto con una receta de croquetas. Ustedes verán.',
          'Esto es como el gimnasio: duele, sudas, te quejas y al día siguiente vuelves como un idiota.',
          'Tengo el cuerpo de un entrenador, pero el corazón de un señor gritando en un bar.'],
        win: ['Hoy invito yo a las cañas. Bueno, que pague el presidente, que tiene más.'],
        loss: ['Hoy me voy a casa, me pongo una peli triste y lloro con la excusa de la peli.'],
        draw: ['Empate: el partido perfecto para quien quería dormirse en el sofá.']
      },
      eva: {
        all: ['Siguiente pregunta, que hoy tengo paella.', 'De eso no voy a hablar. Ni de eso ni de nada que me meta en un lío.',
          'Prefiero no entrar ahí, que luego me sacan en la tele con música de miedo.', 'Ya lo hablaremos dentro. Aquí fuera, no.']
      }
    }
  };
})();
