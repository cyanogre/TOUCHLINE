/* TOUCHLINE — la voz del mánager en la sala de prensa: carisma de directo
 *
 * Tono de directo: bocazas, exagerado, con tacos y con mala leche, pero con gracia. Frases que se recortan solas
 * para un clip. Nada de insultos a colectivos, nada sexual explícito y nada con menores. Las de un jugador
 * lesionado o de un susto serio no están aquí: ahí no se hace la gracia.
 *
 *   q        por pregunta (mismo id que data/game/prensa/partido.js) y por estilo de carta: hum Humilde, pro Protectora,
 *            dur Exigente, pol Polémica, tec Técnica, amb Ambiciosa, hu Humor, eva Evasiva.
 *   estilos  para improvisar cuando la pregunta no trae respuesta de ese estilo. all: vale para cualquier pregunta;
 *            match y win, draw, loss: solo si la pregunta va del partido; ref (Polémica): solo si va del árbitro
 *            o de una derrota o un empate (js/prensa.js, genLine).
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
      // La grada: la pregunta sale cuando hay un incidente (bengalas, un espontáneo, algo que vuela). Se habla de eso.
      crowd: {
        hum: ['Pido perdón en nombre del club. Eso no nos representa, y el primero que tiene que dar ejemplo soy yo.'],
        pro: ['Nuestra gente es buena gente. Por cuatro que se pasan de la raya no voy a señalar a miles.'],
        dur: ['El que venga a liarla, que no venga. Ni a mi estadio ni a ningún otro.'],
        pol: ['Ahora nos caerá la multa a nosotros, claro. Cuando pasa en otros campos, nadie dice ni mu.'],
        tec: ['Con el partido parado se nos enfrió el equipo. Eso también cuenta, aunque no salga en el resumen.'],
        amb: ['Esta afición es de las mejores del país. Un mal momento no cambia eso.'],
        hu: ['Pasión, toda. Pero las bengalas, en Nochevieja y en casa, que aquí nos multan.'],
        eva: ['Eso lo gestiona el club con seguridad. Yo hablo del partido.']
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
        all: ['Aquí nadie ha ganado nada. Ni yo, ni ustedes, ni el señor del bar de enfrente.',
          'Soy el primero que tiene que mejorar. Y tengo para rato, eh.',
          'No somos más que nadie. Si queremos algo, tocará sudarlo como cerdos.',
          'Yo de esto sé lo justo, y lo justo es poco. Así que escucho, aprendo y no me hago el listo.',
          'No soy nadie para dar lecciones. Bastante tengo con lo mío, que es mucho.',
          'Si me equivoco, seré el primero en decirlo. Ya me ha pasado y no se acabó el mundo.',
          'Paso a paso. El que va corriendo en esto, se la pega.'],
        match: ['Primero miro lo que he hecho mal yo, que es bastante. Luego, si sobra tiempo, lo demás.'],
        win: ['Ganamos, pero el {rival} nos ha hecho sufrir. Que nadie se venga arriba, que el lunes se entrena igual.'],
        loss: ['Hoy la culpa es mía. Lo he preparado de pena y lo asumo, sin peros.'],
        draw: ['Un punto es un punto. Humildad, bocadillo y a seguir.']
      },
      pro: {
        all: ['A mis {chavales} no los toca nadie. Si buscáis culpable, aquí lo tenéis, con corbata.',
          'Este vestuario se deja la piel cada semana. El que lo dude, que venga un martes a las nueve.',
          'Les defiendo a muerte. Si hay que morir, morimos juntos, que hace más bonito.',
          'Mis {jugadores} son lo mejor que tengo. Mejor que el coche y que la mitad de mi familia.',
          'Aquí lo primero son mis {jugadores} y el club. Lo demás, después y con calma.',
          'Lo que afecte al vestuario lo hablo con el vestuario. Ustedes se enterarán, tranquilos, pero después.',
          'Mi trabajo es que {ellos} solo piensen en jugar. Los marrones me los como yo.'],
        win: ['Ganan {ellos}. Siempre. Yo solo les ato las botas.'],
        loss: ['Perdemos todos, pero la culpa es mía. A {ellos}, ni una palabra mala.'],
        draw: ['Han dado todo lo que tenían. Si no da para más, es cosa mía.']
      },
      dur: {
        all: ['Aquí el que no corre, no juega. Me da igual cómo se llame o cuánto cobre.',
          'Hay alguno que se cree que esto es un campamento de verano. Pues no.',
          'Yo exijo lo mismo a todo el mundo: al utillero, al presidente y a mí. A mí el que más.',
          'No me valen las excusas. Ni las mías ni las de nadie.',
          'Si algo no está bien, se cambia. Hoy, no el mes que viene.',
          'A mí no me pagan por caer bien. Me pagan por ganar, y para ganar hay que apretar.'],
        match: ['O espabilamos o el lunes el entrenamiento va a ser una película de terror.',
          'Hoy se ha visto quién quiere estar aquí y quién está de paso. Y tengo buena memoria.'],
        win: ['Ganar está bien. Ganar sin hacer el ganso, mejor. Mañana, a corregir.'],
        loss: ['Vergüenza. Eso es lo que siento. Y el que no la sienta, que se la busque.'],
        draw: ['Un empate con esta actitud es casi un regalo. No me vale.']
      },
      pol: {
        all: ['Yo digo lo que pienso. Si a alguien le escuece, que se compre una pomada.',
          'Aquí todo el mundo opina de todo. Yo también, y encima tengo micrófono.',
          'Lo que me parece lo digo a la cara: a usted, al presidente y al que haga falta.',
          'Para respuestas bonitas ya están los comunicados del club. Yo vengo a decir verdades.',
          'Hay mucha gente que vive muy bien callada. Yo no sé vivir así.',
          'Me la van a liar por esto, lo sé. Pero si no lo digo, reviento.'],
        ref: ['Hoy han pasado cosas muy raras. Muy raras. Y no voy a ser yo el que se calle.',
          'El árbitro tendrá sus motivos. Yo también tengo los míos, y los tengo grabados.',
          'Que me multen, que ya estoy acostumbrado. Pero lo de hoy no se puede consentir.',
          'Hay equipos a los que se les pita a favor hasta los estornudos. No digo nombres. Pero el {rival} sabe.'],
        win: ['Ganamos a pesar de todo. Contra once y contra el que llevaba el silbato.'],
        loss: ['Hoy no hemos perdido contra el {rival}. Hemos perdido contra el {rival} y contra alguien más.'],
        draw: ['Un punto, y gracias. Con lo que se ha pitado hoy, casi hay que poner una vela.']
      },
      tec: {
        all: ['Lo que no funcione lo vemos en vídeo, se corrige y se entrena. Sin dramas.',
          'Yo esto lo miro como un partido: datos, contexto y luego opinión. Por ese orden.',
          'Todo tiene un plan detrás. El mío está en la libreta, y la libreta no sale de mi despacho.',
          'Prefiero no opinar en caliente. Lo analizo, lo hablo con mi gente y decido.',
          'Hay que separar el ruido de lo importante. Y lo importante pasa en el césped.',
          'Para mí es cuestión de equilibrio: ni todo blanco ni todo negro. Como una defensa de cinco.'],
        match: ['Ha sido un partido de detalles: presión tras pérdida, segundas jugadas y balón parado. Lo de siempre, pero bien hecho.',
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
          'Que se vayan preparando todos, que venimos con hambre de la buena.',
          'Este club tiene que pensar en grande. Y en grande no se piensa pidiendo permiso.',
          'Yo he venido a ganar cosas. Lo que ayude a eso, bienvenido; lo que no, a la calle.'],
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

  // Más frases por pregunta: cada carta tiene la suya, para que no se improvise algo que no viene a cuento.
  // (Las de un jugador lesionado o de un susto serio siguen sin estar: ahí no se hace la gracia.)
  const MAS = {
    refNoProtest: {
      pro: ['Mientras me quedaba quieto estaba pensando en mis {jugadores}. Si monto el pollo, el que lo paga es el equipo.'],
      dur: ['No me inmuto porque me preocupa lo nuestro. Esa jugada no la perdió el árbitro: la perdimos nosotros antes.'],
      amb: ['Yo no gasto energía en el árbitro. La gasto en ganar, que es lo que me da de comer.']
    },
    lateLost: { tec: ['Se nos fue la cabeza en el último balón parado. Se entrena, se repite y no vuelve a pasar.'] },
    lateWin: {
      dur: ['Corazón sí, pero no me gusta sufrir hasta el 93. El que se relajó antes, lo sabe.'],
      tec: ['No es corazón, es insistir: metimos gente en el área hasta el final. Si llegas muchas veces, al final entra.'],
      eva: ['Me queda el justo para irme a casa. Siguiente.']
    },
    comeback: {
      pol: ['Les dije que había gente que nos quería ver muertos y que no les íbamos a dar el gusto. No digo quién, pero ellos saben.'],
      eva: ['Lo que se dice en el vestuario se queda en el vestuario. Lo que se hace en el campo, lo habéis visto todos.']
    },
    penMiss: {
      pol: ['Lo ha tirado con medio estadio pitando y el portero bailando como en una boda. Así cualquiera.'],
      tec: ['Ha cambiado su lado de siempre y el portero lo tenía estudiado. Lo hablaremos y lo entrenaremos.'],
      amb: ['El próximo lo tira {jug} y lo mete por la escuadra. Apuntadlo.']
    },
    red: {
      tec: ['Llegó tarde porque estaba mal colocad{o}, y eso es culpa del sistema, no solo suya. Lo corregiremos.'],
      amb: ['Con diez hemos competido como con doce. Este equipo no se rinde ni aunque le quiten a la mitad.'],
      eva: ['La veré con calma. Hoy no voy a decir nada de lo que me arrepienta mañana.']
    },
    star: {
      hum: ['Ha estado enorme, y el mérito es suyo y de los que juegan al lado. Yo solo escribo su nombre en la pizarra.'],
      pol: ['Si {jug} jugara en un grande, hoy abría todos los telediarios. Como juega aquí, ni el resumen.'],
      eva: ['Que siga así. No le voy a echar flores, que luego se las cree.']
    },
    bigMiss: {
      pro: ['Mal de ojo. A mis {jugadores} no les señalo por fallar: les señalaría por no intentarlo, y hoy lo han intentado todo.'],
      amb: ['Si generamos tanto, el día que entren vamos a hacer una escabechina. Que se preparen.'],
      eva: ['Hoy no ha entrado. Ya entrará. Siguiente.']
    },
    tactic: {
      hum: ['Vi que me había equivocado en el planteamiento. Rectificar es de sabios, o eso dice mi madre.'],
      pro: ['Vi a mis {jugadores} sufriendo y les cambié el dibujo para que respiraran. Lo mío es ayudarles.'],
      dur: ['Vi a alguno dormido y cambié el sistema para despertarle. Si no se despierta, la próxima vez cambio al jugador.'],
      pol: ['Vi lo que vio todo el estadio menos el árbitro. Y como no me lo iba a arreglar él, lo arreglé yo.']
    },
    noSubs: {
      pol: ['Los cambios los hago yo, no las redes sociales. El que quiera hacerlos, que se saque el carné de entrenador.'],
      tec: ['No vi a nadie en el banquillo que mejorara lo que había en el campo. Cambiar por cambiar es de jugar a la consola.'],
      amb: ['Confío en los once que estaban. Con esos voy a la guerra y a la final.']
    },
    subGoal: {
      hum: ['Brujería ninguna. El mérito es de {jug}, que ha salido con hambre. Yo solo le he dicho «calienta».'],
      dur: ['Ha marcado, bien. Ahora quiero eso mismo desde el minuto uno, que en el banquillo también se cobra.'],
      pol: ['Brujería es que algunos pidieran mi cabeza por dejar{lo} fuera. Hoy, calladitos.'],
      eva: ['Ha salido y ha marcado. Para eso están los cambios. Siguiente.']
    },
    hat: {
      hum: ['Hasta donde le lleven el trabajo y la cabeza. Que no se lo crea, que esto da muchas vueltas.'],
      pol: ['Hasta donde le dejen los árbitros, que a {jug} le pegan más que a una alfombra vieja.'],
      tec: ['Ataca el espacio como nadie y define con las dos piernas. Si mejora de espaldas, no tiene techo.'],
      eva: ['Partido a partido. Hoy, a celebrar; mañana, a entrenar.']
    },
    kid: {
      hum: ['{Lo} veremos si sigue trabajando así. El mérito es suyo y de la cantera, no mío.'],
      pro: ['{Lo} vais a ver mucho. Y al que {lo} critique en su primer fallo, me lo como.'],
      dur: ['{Lo} veremos si se lo gana cada semana. Ser joven no da minutos: los da entrenar.'],
      pol: ['Si fuera de otro club, ya estaríais diciendo que vale cincuenta millones. Como es de aquí, ni caso.'],
      tec: ['Entiende el juego como un veterano: se perfila bien y piensa rápido. Le falta físico, y eso llega.'],
      amb: ['Va a ser de los que se recuerdan. Apuntad la fecha de hoy.'],
      hu: ['{Lo} veremos, sí. Mientras no se crea ya una estrella, que el otro día le pillé haciéndose fotos con el trofeo de la peña.'],
      eva: ['{Lo} veremos. Paso a paso.']
    },
    next: {
      dur: ['El mensaje es para los míos: el que no venga a muerte contra el {next}, que se quede en casa.'],
      tec: ['Ya tengo visto al {next}: dónde presionan, por dónde sufren y a quién hay que esperar. El resto, en el campo.']
    },
    board: {
      dur: ['Que tiemble. Mientras esté aquí voy a exigir lo mismo, con silla o sin ella.'],
      tec: ['Yo miro el rendimiento, no el ruido. Y el rendimiento dice que vamos por donde toca.']
    },
    season: {
      pro: ['Con ver a mis {jugadores} levantar algo. Se lo merecen más que nadie.'],
      dur: ['Con que nadie se relaje ni un día. Si eso pasa, los sueños vienen solos.'],
      pol: ['Con que nos piten igual que a los grandes. Con eso, sueño con todo.']
    },
    clean: {
      pol: ['La clave es que hoy no nos han regalado nada en contra. Cuando nos pitan normal, mira lo que pasa.'],
      eva: ['Cero goles en contra. Me vale. Siguiente.']
    },
    og: {
      hum: ['Mejor que yo. Esas cosas pasan, y el primero que la ha liado esta temporada he sido yo.'],
      pol: ['Mejor que el que tenía que haber pitado la falta de antes. Pero de eso no se habla, claro.'],
      tec: ['Ha intentado cortar un centro que tenía que haber cortado otro antes. Es un error de todos, no solo suyo.'],
      amb: ['{jug} va a meter tantos en la buena que nadie se va a acordar de este.']
    },
    coachRed: {
      pro: ['Mal, porque desde aquí no puedo proteger a los míos. Pero les he visto defenderse solos y me he emocionado.'],
      dur: ['Se ve todo. Y he visto cosas de los míos que el lunes vamos a hablar largo y tendido.'],
      tec: ['Desde arriba se ve el partido entero: los espacios, las vigilancias… Igual me quedo aquí.'],
      amb: ['Desde donde sea, yo vengo a ganar. Si me ponen en el tejado, gano desde el tejado.']
    },
    signing: {
      hum: ['Aporta cosas que nos faltaban, pero viene a ganarse el sitio como todos. Aquí nadie llega regalado.'],
      dur: ['Aporta lo que demuestre en el campo. El nombre y el sueldo se quedan en el vestuario.'],
      pol: ['Aporta calidad y cara de susto a los rivales. Hay alguno que ya está llamando a su agente.'],
      eva: ['Lo veréis en el campo. Yo no hago anuncios.']
    },
    sale: {
      pro: ['Porque {jug} quería una oportunidad que aquí no le podía dar. A los míos se les ayuda, incluso a irse.'],
      tec: ['Por cómo jugamos, en su puesto no había minutos. Lo mejor para todos era que jugara en otro sitio.'],
      amb: ['Porque este club tiene que crecer, y para crecer a veces hay que mover piezas. Lo que viene es mejor.'],
      eva: ['Cosas del club. Le deseo suerte. Siguiente.']
    },
    sponsorR: {
      pro: ['A mí lo que me importa es que mis {jugadores} cobren y entrenen bien. Si la afición protesta, que me lo diga a mí, que a {ellos} ni tocarlos.'],
      dur: ['La camiseta pesa por el escudo, no por lo que pone debajo. El que se esconda detrás del patrocinador, mal vamos.'],
      tec: ['Del contrato no sé nada. Yo sé de presión alta y de bloque bajo. Lo de {brand}, a los despachos.'],
      amb: ['Si ese dinero sirve para fichar y ganar, bienvenido. Y si no sirve para eso, que se lo lleven.'],
      eva: ['Eso es cosa de la directiva. Yo, de fútbol. Siguiente.'],
      pol: ['¿De cualquiera? No. Pero a mí nadie me preguntó, así que pregunten al que firmó.']
    },
    sponsor: {
      hum: ['Una ayuda que hay que agradecer. Ahora nos toca a nosotros estar a la altura en el campo.'],
      pro: ['Que mis {jugadores} van a tener mejores medios. Todo lo que sea para {ellos}, bienvenido.'],
      dur: ['En el campo, nada. Con patrocinador o sin él, el que no corra no juega.'],
      pol: ['Que alguien se ha dado cuenta de lo que vale este club antes que algunos de ustedes.'],
      tec: ['Si ese dinero va a la ciudad deportiva, al GPS y al análisis, lo voy a notar en el césped. Si va a otra cosa, no.'],
      eva: ['Un logo nuevo. Lo demás, que lo cuente la directiva.']
    },
    campaign: {
      hum: ['Claro. El club es de la gente, y lo que sea para la gente lo apoyo sin rechistar.'],
      dur: ['Lo apoyo, pero la mejor campaña es ganar el domingo. Eso no lo arregla ningún vídeo.'],
      pol: ['Lo apoyo, aunque a mí nadie me preguntó. Como casi siempre en este club.'],
      tec: ['Si sirve para llenar el estadio, me ayuda: con la grada llena, el rival presiona peor.'],
      amb: ['«{camp}» se va a quedar corta. A final de temporada vamos a necesitar otra para la celebración.'],
      eva: ['Si lo ha hecho el club, bien hecho estará. Siguiente.']
    },
    staff: {
      hum: ['Porque yo solo no llego a todo. Y el que diga que llega, miente.'],
      pro: ['Porque mis {jugadores} merecen a los mejores cuidándoles, y {staff} es de los mejores.'],
      dur: ['Porque aquí se viene a trabajar y {staff} trabaja más que nadie. Ya veréis cómo se nota.'],
      pol: ['Porque en este club había cosas que no se hacían bien. No digo cuáles, pero ya no pasan.'],
      amb: ['Porque quiero un cuerpo técnico de equipo grande. Los grandes empiezan por dentro.'],
      eva: ['Porque hacía falta. Siguiente.']
    },
    fans: {
      dur: ['Que nos exijan y nos aprieten. Yo a los míos los aprieto todos los días.'],
      pol: ['Que no se crean todo lo que leen por ahí. Hay mucho cuento suelto.'],
      tec: ['Que se fijen en cómo presionamos: cuando eso sale, el resto viene solo. Lo van a disfrutar.']
    }
  };
  for (const id in MAS) {
    const Q = DB.carisma.q[id] = DB.carisma.q[id] || {};
    for (const cat in MAS[id]) Q[cat] = (Q[cat] || []).concat(MAS[id][cat]);
  }

  // La previa de los partidos grandes y las lesiones: cada carta con su frase, para que nadie improvise algo que no
  // viene a cuento. En las lesiones (inj, bolt) todas en serio: ahí no se hace la gracia ni con la carta de Humor.
  const MAS2 = {
    inj: {
      hum: ['Ahora lo importante es {jug}, no yo ni el resultado. De fútbol ya hablaremos otro día.'],
      pol: ['Llevaba todo el partido recibiendo y nadie hizo nada. Ojalá alguien tome nota.'],
      amb: ['Volverá más fuerte. Lo conozco y sé que esto no le va a parar.'],
      hu: ['Hoy no toca hacer gracias. Lo que toca es que {jug} sepa que le esperamos.'],
      eva: ['Esperaremos al parte médico. Antes de eso no voy a decir nada.']
    },
    bolt: {
      pol: ['Hoy no hay polémica que valga. Lo único que importa es {jug}.'],
      tec: ['No sé hablar de táctica ahora mismo. Los médicos han actuado rápido y eso es lo que cuenta.'],
      amb: ['Lo único que quiero ganar ahora es que {jug} salga de esta. Lo demás puede esperar.'],
      hu: ['No me sale ni una broma. Hoy, solo un abrazo enorme a {jug} y a su familia.'],
      eva: ['Pido respeto para {jug} y su familia. No voy a decir nada más.']
    },
    pv_cup: {
      dur: ['El que no venga con los dientes apretados, que ni se cambie. Esto es a vida o muerte.'],
      pol: ['Ojalá el árbitro sea tan neutral como dicen. Del resto nos encargamos nosotros.'],
      tec: ['Noventa minutos y quizá prórroga: hemos preparado los dos partidos. Y los penaltis, por si acaso.'],
      hu: ['Como una final, pero con más tila. Ya he pedido tres cajas al utillero.']
    },
    pv_group: {
      dur: ['Aquí no se viene de turismo. El que quiera fotos con el estadio, que se las haga después de ganar.'],
      pol: ['En Europa nos miran por encima del hombro. Perfecto: así se ve mejor cuando les ganemos.'],
      tec: ['Juegan con la línea muy alta. Si superamos su primera presión, tenemos espacio para hartarnos.'],
      hu: ['Lo mejor de Europa es el avión. Lo peor, que en el catering no hay tortilla.'],
      eva: ['Es un partido más del grupo. Lo jugamos y luego hablamos.']
    },
    pv_top: {
      hum: ['Es un partido grande, sí. Pero en mayo nadie se acuerda de esta jornada si luego no sumas.'],
      dur: ['Partido de la jornada o no, el que no esté a la altura se sienta. Tengo la lista hecha.'],
      pol: ['Para la tele será el partido de la jornada. Para el árbitro, espero que sea uno más.'],
      tec: ['Son muy fuertes por dentro. Si les obligamos a jugar por fuera, el partido es nuestro.'],
      hu: ['El partido de la jornada, dicen. Pues que suban el precio del bocadillo, que hoy invito yo.']
    },
    pv_direct: {
      pro: ['Final o no, mis {jugadores} llegan como nunca. Les he visto entrenar esta semana y dan miedo.'],
      dur: ['Hay seis puntos en juego. Al que le tiemble todo, que se quede en casa.'],
      pol: ['Llevan toda la semana diciendo que nos pasan por encima. Que lo intenten.'],
      tec: ['Nos parecemos mucho, así que gana el que cometa menos errores. Y sus errores los tenemos muy estudiados.'],
      hu: ['Final anticipada, dicen. Si al final hay copa, me la llevo a casa.']
    },
    pv_title: {
      dur: ['La palabra que me importa es «trabajo». El que se relaje ahora, que se olvide de la otra.'],
      pol: ['La diré cuando dejen de quitarnos puntos desde el silbato. De momento, me la guardo.'],
      tec: ['Quedan {quedan} partidos y los tenemos estudiados uno a uno. La palabra la dirá la tabla.'],
      eva: ['No. Pregúntemela en mayo.']
    },
    pv_down: {
      hum: ['Miedo, un poco, claro. El que diga lo contrario miente. Pero el miedo bien llevado te hace correr más.'],
      pol: ['Si estamos abajo, no es solo por nuestros resultados. Hay partidos que nos han quitado y todos lo saben.'],
      amb: ['Abajo, dice. En {quedan} jornadas nos van a ver por encima de esa línea, y con la cabeza bien alta.'],
      hu: ['Miedo no. Lo que hay es un olor en el vestuario que no sé si es miedo o las botas de alguno.'],
      tec: ['Con tres victorias nos salvamos. Tenemos los partidos marcados en rojo y un plan para cada uno.']
    },
    pv_end: {
      dur: ['Muchos se juegan el contrato. Y lo saben, porque se lo he dicho yo.'],
      pol: ['Demostrar que hay gente en este club que se equivocó con nosotros. No digo nombres.'],
      tec: ['Cerrar la temporada con las ideas claras. Lo que salga ahora es con lo que empezaremos el año que viene.'],
      amb: ['Terminar lo más arriba posible. Aquí no se regala ni la última jornada.'],
      eva: ['Lo de siempre: ganar el próximo. No miro más allá.']
    },
    pv_figura: {
      pro: ['Con mis {jugadores}, que no le tienen miedo a nadie. Si {figura} es bueno, los míos también.'],
      dur: ['Con una marca que no le deje ni respirar. Y el que se despiste con él, al banquillo.'],
      pol: ['Ojalá le piten las faltas igual que a los nuestros. Con eso ya está medio parado.'],
      eva: ['Es un gran jugador. Lo demás se verá en el campo.'],
      tec: ['Le gusta recibir entre líneas. Si cerramos ese espacio, tendrá que bajar a buscarla muy lejos.']
    },
    pv_fav: {
      pro: ['No nos pesa: mis {jugadores} se lo han ganado. Que lo disfruten, que les ha costado mucho sudor.'],
      pol: ['Favoritos nos llaman los mismos que hace un mes nos daban por muertos. Qué memoria tan corta.'],
      tec: ['La etiqueta no juega. Lo que juega es el plan, y el plan es no regalarles ni una transición.'],
      hu: ['Favoritos. Ya verán como ahora pierdo la cartera y el partido el mismo día.'],
      eva: ['Las etiquetas las ponen ustedes. Nosotros jugamos.']
    },
    pv_under: {
      hum: ['Tienen razón: el {rival} es mejor. Pero el fútbol no siempre lo gana el mejor, y para eso entrenamos.'],
      dur: ['Que no den un duro. Que lo demuestren los míos en el campo, que esta semana no me han convencido.'],
      pol: ['Nadie da un duro porque a los pequeños nunca se nos respeta. Ni en las apuestas ni en el acta.'],
      tec: ['Si defendemos juntos y salimos rápido, les podemos hacer mucho daño. Lo hemos visto en el vídeo.']
    },
    pv_revenge: {
      hum: ['Aquel día nos dieron una lección y la merecíamos. Ahora toca demostrar que la hemos aprendido.'],
      dur: ['Aquel día alguno se escondió. Esta vez quiero ver la cara de todos.'],
      amb: ['Revancha y tres puntos. Nos vamos a llevar las dos cosas.'],
      hu: ['Revancha, sí. Desde entonces no he sido capaz de ver el resumen.'],
      eva: ['Aquello es pasado. Lo que importa es el domingo.']
    },
    pv_home: {
      dur: ['A la grada no le pido nada. A los míos, que estén a la altura de esa grada.'],
      tec: ['Que aprieten cuando presionamos. Con el estadio empujando, al rival le cuesta el doble salir jugando.'],
      amb: ['Que vengan a ver algo grande. Este equipo tiene ganas de darles una alegría.'],
      eva: ['Que disfruten. Lo demás lo ponemos nosotros.']
    },
    pv_away: {
      hum: ['Con respeto y con calma. Es su casa y tienen todo el derecho a apretar.'],
      pro: ['Juntos. Si le pitan a uno de los míos, nos pitan a todos.'],
      dur: ['Al que le tiemblen las piernas con cuatro gritos, que se quede en el hotel.'],
      pol: ['Que piten lo que quieran. Mientras el árbitro no se contagie, nos vale.'],
      eva: ['Es un partido más. El ambiente es cosa suya.']
    },
    pv_mind: {
      pro: ['Que se meta conmigo si quiere. Con mis {jugadores}, no: esos se dejan la vida cada domingo.'],
      dur: ['Si alguno de los míos le da la razón el domingo, el lunes hablamos. Muy en serio.'],
      tec: ['Jugamos a lo que nos da puntos. Si a él le gusta más el tiqui-taca, que se compre un museo.'],
      amb: ['Que diga lo que quiera. El domingo le explicamos a qué jugamos, con el marcador delante.']
    },
    pv_form: {
      pol: ['Ahora todos nos quieren. Hace un mes no me cogía el teléfono ni mi cuñado.'],
      tec: ['Hemos encontrado el equilibrio: defendemos más juntos y llegamos con más gente. Eso no es suerte.'],
      amb: ['Hambre. Y todavía no ha comido nada, que esto acaba en mayo.'],
      hu: ['Una racha como el pelo de mi abuela: larga y que no hay quien la peine. No pienso cortarla.'],
      eva: ['Lo mismo que antes. Partido a partido.']
    },
    pv_crisis: {
      pol: ['Es un bache con ayuda, que hay partidos que no se han perdido solo en el campo.'],
      tec: ['Casi todo lo hemos encajado a balón parado. Lo hemos trabajado toda la semana. Se acabó.'],
      amb: ['Es el partido para empezar otra racha. Una buena esta vez, y larga.'],
      eva: ['Es un partido más. Si ganamos, mejor. No hay más.']
    },
    pv_board: {
      dur: ['Si me echan, me iré con la cabeza alta. Pero antes, alguno va a tener que dar mucho más.'],
      tec: ['Mi futuro no entra en el plan de partido. El plan está claro y lo vamos a cumplir.'],
      hu: ['Ya tengo la caja de cartón preparada. Pero vacía: no pienso usarla.'],
      eva: ['De mi futuro decide el club. Yo decido el once.']
    }
  };
  for (const id in MAS2) {
    const Q = DB.carisma.q[id] = DB.carisma.q[id] || {};
    for (const cat in MAS2[id]) Q[cat] = (Q[cat] || []).concat(MAS2[id][cat]);
  }
})();
