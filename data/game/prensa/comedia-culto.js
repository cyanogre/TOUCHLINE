/* TOUCHLINE — comedia de culto para la sala de prensa: serie B, recreativas y tele de madrugada, aplicadas al fútbol con toda seriedad. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  add({
    reps: [
      ['Margarita Leño', 'Diario Doble R', 'serio', 'F'],
      ['Charo Graboide', 'Radio Perfección', 'sensa', 'F'],
      ['Nilda Bog', 'Mortadela Doble FM', 'local', 'F'],
      ['Lisa Desgarro', 'Cuchara Enmarcada TV', 'sensa', 'F'],
      ['Bastián Bux', 'La Nada', 'serio'],
      ['Chris Mañanero', 'Radio K-Oso', 'local'],
      ['Ugo Steele', 'Krites al Día', 'sensa'],
      ['Ezequiel Tor', '', 'rival']
    ],

    q: {
      // ---- El resultado
      win: [
        'Tres puntos ante el {rival}, si es que esto ha pasado y no es un recuerdo implantado en Rekall, como en Desafío total. ¿Se va a casa con una sonrisa o con la libreta llena de deberes?',
        'Tres puntos ante el {rival}. Le preguntaría si le encanta que los planes salgan bien, pero esa la tiene registrada el de la radio desde 1987. ¿Se va a casa con una sonrisa o con la libreta llena de deberes?',
        'Tres puntos ante el {rival}. En el Ghosts\'n Goblins, al llegar al final te decían que todo era una trampa y a empezar otra vez. ¿Se va a casa con una sonrisa o con la libreta llena de deberes?'
      ],
      draw: [
        'Un punto ante el {rival}. Ha sido Espía contra espía: noventa minutos poniéndose trampas, un yunque colgado sobre cada portería y nadie se lleva el maletín. ¿Vaso medio lleno o medio vacío?',
        'Un punto ante el {rival}, como en La ruleta de la fortuna cuando la flecha se para justo en la raya entre «Quiebra» y el bote. ¿Vaso medio lleno o medio vacío?',
        'Un punto ante el {rival}. En Camera Café, la máquina servía los vasos a medias y nadie protestaba, por si la máquina escuchaba. ¿Vaso medio lleno o medio vacío?'
      ],
      loss: [
        '{ga}-{gf}. Su defensa ha cruzado el partido como los concursantes de Humor amarillo las piedras del estanque: pisando siempre la que se hunde. ¿Dónde se ha perdido hoy el partido?',
        '{ga}-{gf}. Su defensa ha tocado el órgano de huesos de Los Goonies y ha dado todas las notas menos la buena: a cada fallo, se abría el suelo. ¿Dónde se ha perdido hoy el partido?',
        '{ga}-{gf}. Su defensa es como el ED-209 de Robocop: impone mucho, pero no sabe bajar escaleras, y cada contra del {rival} era una escalera. ¿Dónde se ha perdido hoy el partido?'
      ],
      thrash: [
        '{ga}-{gf}. Ha sido como en los Power Rangers: a mitad de partido alguien lanzó un cetro desde la Luna y el {rival} se hizo gigante. ¿Le han pasado por encima?',
        '{ga}-{gf}. Su defensa ha quedado como las maquetas de Tokio en las pelis de monstruos japoneses: muy bien hecha y pisada en un minuto. ¿Le han pasado por encima?'
      ],

      // ---- El árbitro y tú
      protest: [
        'En la banda se le vio echar chispas{tarjeta}. En Demolition Man, la máquina de las multas por palabrotas se habría quedado sin papel. ¿Por qué?',
        'En la banda se le vio echar chispas{tarjeta}, como al pasajero que veía un bicho en el ala del avión y nadie le creía. ¿Por qué?',
        'En la banda se le vio echar chispas{tarjeta}. En la peli de Super Mario, a Toad lo convirtieron en goomba por cantar una canción protesta, así que tampoco ha ido tan mal. ¿Por qué?'
      ],
      coachRed: [
        'Al menos usted lo ha visto desde arriba: Jack Burton, en Golpe en la pequeña China, se pierde la pelea gorda debajo de los cascotes. ¿Qué tal se ve el fútbol desde la grada?',
        'Le sacaron del banquillo como el tío Phil saca a Jazz de la mansión en El príncipe de Bel-Air: sin discusión y aterrizando en el jardín. ¿Qué tal se ve el fútbol desde la grada?',
        'Desde la tribuna de prensa le vimos hablando con un zapato, como el Superagente 86. Dicho esto: ¿qué tal se ve el fútbol desde la grada?'
      ],
      refNoProtest: [
        'Jugada muy discutida en su contra y usted, como Kwai Chang Caine en Kung Fu, andando sobre papel de arroz sin romperlo. ¿Es zen o estaba mirando el móvil?',
        'Jugada muy discutida en su contra y usted, como El Nota en El gran Lebowski: «eso es solo tu opinión, tío». ¿Es zen o estaba mirando el móvil?'
      ],

      // ---- Lo que salió mal
      lateLost: [
        'Gol en el descuento. Como cargar un juego del Spectrum: noventa minutos de pitidos y rayas de colores y, al final, error de carga. ¿Se apagó la luz?',
        'Gol en el descuento. Les ha pasado como al Coyote: han seguido corriendo por el aire hasta que han mirado abajo. ¿Se apagó la luz?'
      ],
      penMiss: [
        '{jug} falló el penalti. Le pasó como a Ash en El ejército de las tinieblas con «Klaatu barada nikto»: se lo sabía todo menos la última palabra. ¿Seguirá tirándolos?',
        '{jug} falló el penalti. Tirar un penalti es pasar entre las esfinges de La historia interminable: si dudas un segundo, abren los ojos. ¿Seguirá tirándolos?'
      ],
      bigMiss: [
        'Ocasiones para ganar tres partidos. En la grada solo faltaba el perro del Duck Hunt asomando por detrás de la hierba para reírse. ¿Mal de ojo o falta de puntería?',
        'Ocasiones para ganar tres partidos, rematando desde tan cerca como se pasan el balón en The Room, a un metro y en esmoquin, y ni así. ¿Mal de ojo o falta de puntería?'
      ],
      red: [
        'Camino del vestuario, {jug} iba preguntando «¿he sido yo?», como Urkel en Cosas de casa, con la roja todavía en el aire. ¿Cómo valora la expulsión?',
        'Dalton, en De profesión: duro, decía que hay que ser amable hasta que llega el momento de no serlo. {jug} ha adelantado mucho ese momento. ¿Cómo valora su expulsión?'
      ],

      // ---- Tus decisiones en el partido
      subGoal: [
        '{jug} sale del banquillo y la clava, como en los programas de bricolaje: «y aquí tengo uno que preparé antes». ¿Brujería?',
        '{jug} sale del banquillo y la clava. Usted le ha nombrado tres veces, como a Bitelchús, y ha aparecido. ¿Brujería?'
      ],
      noSubs: [
        'Perdiendo y con el banquillo intacto. Hasta el inspector Gadget sacaba algo de la gabardina, aunque pidiera una linterna y le saliera un paraguas. ¿Se le olvidó que había cambios?',
        'Perdiendo y con el banquillo intacto. En Los Caballeros del Zodiaco, Ikki siempre llegaba en el último momento, pero eso es en los dibujos. ¿Se le olvidó que había cambios?'
      ],
      tactic: [
        'Cambió el dibujo en pleno partido, como Leono cuando le pide a la espada del augurio ver más allá de lo evidente. ¿Qué vio desde la banda?',
        'Cambió el dibujo en pleno partido, como Willow con la hechicera: primero en cuervo, luego en cabra y, varios animales después, en persona. ¿Qué vio desde la banda?',
        'Cambió el dibujo en pleno partido. En Plan 9 del espacio exterior nunca se explicó qué fue de los ocho planes anteriores. ¿Qué vio desde la banda?'
      ],

      // ---- Lo bueno
      comeback: [
        'Remontada. En la segunda parte el {rival} se puso azul y echó a correr, como los fantasmas del Comecocos tras la bola grande. ¿Qué les dijo para darle la vuelta? ¿Hubo gritos?',
        'Remontada. En la segunda parte su equipo era el mismo, pero con otra peluca, como el protagonista en las escenas repetidas de Samurai Cop. ¿Qué les dijo para darle la vuelta? ¿Hubo gritos?',
        'Remontada. Su equipo volvió del descanso como el de De pelo en pecho cuando al protagonista le sale el lobo en mitad del partido. ¿Qué les dijo para darle la vuelta? ¿Hubo gritos?'
      ],
      lateWin: [
        'Gol en el último suspiro. En las recreativas de tortas, con la vida así de baja, uno ya iba rompiendo bidones a ver si salía un pollo asado. ¿Le queda corazón?',
        'Gol en el último suspiro, como Willy Fog cruzando la puerta del Reform Club con el reloj dando la hora. ¿Le queda corazón?'
      ],
      hat: [
        '{hatTipo} de {jug}. En los recreativos ya estaría metiendo sus tres iniciales con la palanca, letra a letra. ¿Hasta dónde puede llegar?',
        '{hatTipo} de {jug}. Ha pasado de velocidad luz a velocidad absurda, como en La loca historia de las galaxias, y ya se ve todo a cuadros. ¿Hasta dónde puede llegar?'
      ],
      star: [
        '{jug} ha estado espectacular, como Flash Gordon en el palacio de Ming, regateando guardias con un huevo de metal como si fuera un balón. ¿Es su mejor momento?',
        '{jug} ha llevado el partido al hombro como el de Commando lleva el tronco al principio de la peli: como quien lleva una barra de pan. ¿Es su mejor momento?'
      ],
      kid: [
        '{jug} ha dado un paso adelante. Como el de El gran héroe americano: le dieron el traje sin el libro de instrucciones y aun así vuela. Aterriza regular, pero vuela. ¿Le veremos más?',
        '{jug} ha dado un paso adelante, como el chaval de Masters del Universo que toca la llave cósmica creyendo que es un teclado y abre un portal. ¿Le veremos más?'
      ],
      clean: [
        'Portería a cero. Su defensa ha construido como los Doozers de Fraggle Rock y, por una vez, no ha venido nadie a comérsela. ¿La defensa es la clave?',
        'Portería a cero. Su guardameta ha tenido una tarde de Los vigilantes de la playa: flotador rojo, carreras a cámara lenta y nadie a quien rescatar. ¿La defensa es la clave?'
      ],

      // ---- Lo inesperado
      crowd: [
        'En la grada se cantaba como en los conciertos de Gigante en Doraemon: muy alto, muy mal y sin que nadie se atreviera a irse. ¿Qué le ha parecido el espectáculo de la grada?',
        'Desde el banquillo sonaba como un estadio entero jugando al Track & Field con una regla. ¿Qué le ha parecido el espectáculo de la grada?'
      ],

      // ---- Lo que has hecho en el club estas semanas
      signing: [
        'Llega {jug}. El club asegura que es {jug} de verdad y no un cazarrecompensas de Critters con la cara copiada de la tele. ¿Qué aporta el fichaje?',
        '{jug} llega como Howard el pato a Cleveland: arrancad{o} del sillón de casa por un rayo y sin saber muy bien dónde ha caído. ¿Qué aporta el fichaje?'
      ],
      sale: [
        'Se va {jug}. En Arrested Development quemaron el puesto de plátanos sin saber que había dinero en las paredes. ¿Por qué ha dejado salir a {jug}?',
        'Se va {jug}. En mi videoclub, cuando alquilaban la cinta buena, dejaban la carátula vacía en la estantería, para que doliera más. ¿Por qué ha dejado salir a {jug}?'
      ],
      staff: [
        'Ha incorporado a {staff}. El equipo especial de El ataque de los tomates asesinos fichó a un paracaidista que no se quitaba el paracaídas ni para comer, y nadie preguntó. Yo sí: ¿por qué?',
        'Ha incorporado a {staff} a su cuerpo técnico. En Dragones y Mazmorras, el Amo del Calabozo salía, decía una adivinanza y se esfumaba, y era el que más sabía de todos. ¿Por qué?'
      ],
      sponsor: [
        '{brand} entra como patrocinador, como los duendecillos de Golden Axe: corren por el campo y, si les das un toquecito, sueltan pociones. ¿Qué supone para el club?',
        '{brand} entra como patrocinador. Ya lo decía Yogur en La loca historia de las galaxias: donde está el dinero de verdad es en el merchandising. ¿Qué supone para el club?'
      ],
      sponsorR: [
        'El nuevo patrocinador, {brand}, no gusta a parte de la afición. Hay socios que juran que, con las gafas de Están vivos, el logo pone «OBEDECE». ¿Qué opina?',
        'El nuevo patrocinador, {brand}, no gusta a parte de la afición. En el fondo se ha oído un «¡viva el mal, viva el capital!», como el de la bruja Avería, y no era un homenaje. ¿Qué opina?'
      ],
      campaign: [
        'El club ha lanzado «{camp}». El vídeo termina con un «¿quiere saber más?», como los noticiarios de Starship Troopers. ¿Lo apoya?',
        'El club ha lanzado «{camp}». A los electroduendes de La bola de cristal les habría encantado: solo no puedes, con amigos sí. ¿Lo apoya?'
      ],

      // ---- Para completar la rueda de prensa
      next: [
        'Ahora viene el {next}. E.T. mandó el suyo con un paraguas, una sierra y un juguete que deletreaba, y le contestaron. ¿Les ha mandado algún mensaje?',
        'Ahora viene el {next}. Si les manda un mensaje, que no sea de los del inspector Gadget, que siempre le explotan al jefe que los entrega. ¿Les ha mandado alguno?'
      ],
      board: [
        'Se dice que su silla tiembla. En el palco ya suena la música de entrada de otro, como en el Pressing Catch cuando salía alguien por sorpresa con el combate a medias. ¿Lo nota?',
        'Se dice que su silla tiembla. La directiva se reúne como la junta de vecinos de Aquí no hay quien viva: gritos, votación a mano alzada y nadie sabe quién ha convocado. ¿Lo nota?'
      ],
      season: [
        'Los chavales de Dragones y Mazmorras soñaban con volver a casa, y la serie terminó sin decirles cómo. ¿Con qué sueña usted para lo que queda de temporada?',
        'Marco se pasó cincuenta y dos capítulos buscando a su madre y la encontró en el último. ¿Con qué sueña usted para lo que queda de temporada?',
        'En Verano azul todos soñaban con que el verano no se acabara, y se acababa cada año en septiembre, puntual. ¿Con qué sueña usted para lo que queda de temporada?'
      ],
      fans: [
        'Última pregunta. Mi madre programa el vídeo con dos horas de margen por si usted se alarga, así que tiene sitio. ¿Algo para los que les siguen desde casa?',
        'Última pregunta. ¿Algo para los que les siguen desde casa, con la antena orientada a mano y dándole golpecitos a la tele por un lado?'
      ],

      // ---- La previa
      pv_cup: [
        '{ronda} contra el {rival}. En las recreativas, a estas alturas ya se echaba la moneda del autobús de vuelta. Aquí no hay mañana. ¿Cómo se prepara un partido así?',
        '{ronda} contra el {rival}. Aquí no hay mañana, como en la final del Grand Prix del verano, cuando el pueblo entero se lo jugaba todo con la vaquilla. ¿Cómo se prepara un partido así?'
      ],
      pv_group: [
        'Jornada europea ante el {rival}. En Juegos sin fronteras, aquí es donde se sacaba el comodín para puntuar doble. ¿Partido para dar un golpe en la mesa?',
        'Jornada europea ante el {rival}. Su jurado de Eurovisión todavía nos debe doce puntos de 1979, y aquí no se olvida nada. ¿Partido para dar un golpe en la mesa?'
      ],
      pv_top: [
        '{pos} contra {posr}. En el videoclub, esto iría en la estantería de novedades, con tres copias y lista de espera. Dicen que es el partido de la jornada. ¿Lo es?',
        '{pos} contra {posr}, como King Kong contra Godzilla: todo el mundo recuerda el cartel y casi nadie recuerda quién ganó. Dicen que es el partido de la jornada. ¿Lo es?'
      ],
      pv_direct: [
        'El {rival} está justo a su lado en la tabla, como KARR al lado del coche fantástico: el mismo chasis y peores intenciones. ¿Final anticipada?',
        'El {rival} está justo a su lado en la tabla, como los Ochmonek en la casa de al lado de Alf: siempre asomados a la valla. ¿Final anticipada?'
      ],
      pv_title: [
        'Quedan {quedan} jornadas y el título está ahí. Esto es el rosco de Pasapalabra: «Con la T, lo que usted no se atreve a decir». ¿Se atreve a decir la palabra?',
        'Quedan {quedan} jornadas y el título está ahí. Si quiere, bajamos el cono del silencio del Superagente 86, que dentro no se oye nada y fuera se oye todo. ¿Se atreve a decir la palabra?'
      ],
      pv_down: [
        'Quedan {quedan} jornadas y miran hacia abajo. Esto es el Frogger: abajo está el río, y la rana, por algún motivo, no sabe nadar. ¿Hay miedo en el vestuario?',
        'Quedan {quedan} jornadas y miran hacia abajo. En Dune se andaba sin ritmo para que no te oyera lo que hay debajo de la arena. ¿Hay miedo en el vestuario?'
      ],
      pv_end: [
        'Recta final: quedan {quedan} jornadas. Como en los marcianitos: cuantos menos quedan, más deprisa bajan. ¿Qué se juega su equipo?',
        'Recta final: quedan {quedan} jornadas, y el reloj de fuego del Santuario, el de Los Caballeros del Zodiaco, ya va por las últimas casas. ¿Qué se juega su equipo?'
      ],
      pv_figura: [
        '{figura} viene en un momento brutal. En El ataque de los tomates asesinos, a los tomates los pararon poniéndoles una canción malísima. ¿Cómo se para a {figura}?',
        '{figura} viene en un momento brutal. Higgins, en Magnum, lo arreglaba soltando a Zeus y a Apolo. ¿Cómo se para a {figura}?'
      ],
      pv_fav: [
        'Todo el mundo les da como favoritos. En el videoclub, la carátula más espectacular solía esconder la peli más mala. ¿Le pesa esa etiqueta?',
        'Todo el mundo les da como favoritos. Skeletor tenía castillo, ejército y una calavera por cara, y perdía todos los sábados por la mañana. ¿Le pesa esa etiqueta?'
      ],
      pv_under: [
        'Nadie da un duro por ustedes ante el {rival}. Tampoco por los jamaicanos de Elegidos para el triunfo, que entrenaban el bobsleigh en una bañera. ¿Qué responde?',
        'Nadie daba un duro por Dragon Sound, la banda de rock y taekwondo de Miami Connection, y acabaron con todos los ninjas en moto. Nadie da un duro por ustedes. ¿Qué responde?'
      ],
      pv_revenge: [
        'En la ida les pasaron por encima. Para ustedes fue el peor día del año; para el {rival}, como dice Bison en la peli de Street Fighter, era martes. ¿Hay ganas de revancha?',
        'En la ida les pasaron por encima. En Halcón, el camionero se daba la vuelta a la gorra antes de cada pulso, y ahí cambiaba todo. ¿Hay ganas de revancha?'
      ],
      pv_home: [
        'El estadio va a estar lleno. En El precio justo, el público le gritaba los precios al concursante, todos a la vez y con mucha fe. ¿Qué le pide a la grada?',
        'El estadio va a estar lleno. Al menos esta grada se mueve, no como la de Oliver y Benji, que era un dibujo fijo gritando lo mismo cuatro capítulos. ¿Qué le pide a la grada?'
      ],
      pv_away: [
        'Van a un campo muy caliente. Antes de salir, lean el nombre del pueblo al revés, como en Troll 2, que nunca se sabe. ¿Cómo se gestiona un ambiente así?',
        'Van a un campo muy caliente. Como dice Buckaroo Banzai, vayas donde vayas, ahí estás. ¿Cómo se gestiona un ambiente así?'
      ],
      pv_mind: [
        'Quien manda en el banquillo del {rival} dice que ustedes «juegan a no jugar». El ordenador de Juegos de guerra llegó a la conclusión de que es la única forma de ganar. ¿Le contesta?',
        'Quien manda en el banquillo del {rival} dice que ustedes «juegan a no jugar». Se ve que ha adelantado la ronda de agravios de Festivus, como en Seinfeld. ¿Le contesta?'
      ],
      pv_form: [
        'Llegan en racha. En Mortal Kombat, con diez torneos seguidos uno se quedaba con la Tierra. ¿Qué tiene este equipo ahora mismo?',
        'Llegan en racha, como el chaval del bar que se pasaba el Double Dragon con una sola moneda y medio barrio mirando. ¿Qué tiene este equipo ahora mismo?'
      ],
      pv_crisis: [
        'Llegan tras varias derrotas. ¿Es el partido para salir del bache o para salir de la ducha, como en Dallas, y decir que todo ha sido un sueño?',
        'Llegan tras varias derrotas. En Dentro del laberinto, el que pisaba la Ciénaga del Hedor Eterno olía así para siempre. ¿Es el partido para salir del bache?'
      ],
      pv_board: [
        'Dicen que si no gana este partido, está fuera. Ya se ve la cuenta atrás de «¿continuar?» y no quedan monedas de cinco duros. ¿Es una final para usted?',
        'Dicen que si no gana este partido, está fuera. Hay quien ya le imagina en el banquillo cantando «no nos moverán», como la pandilla de Verano azul en el barco. ¿Es una final para usted?'
      ]
    },

    // Entradillas: van delante de la pregunta normal. Sin huecos (se pegan tal cual) y sin preguntas que contestar.
    abre: {
      gen: [
        'Perdone las rayas, que a esta pregunta le falta tracking.',
        'Vengo de alquilar en el videoclub la única copia de su último partido, y me la han dado sin rebobinar.',
        'Aviso a los padres: lo que viene es una pregunta de un rombo.',
        'Le aviso: mi grabadora va con pilas del todo a cien, y cuando se gastan le pone a todo el mundo voz de pitufo.',
        'Esta pregunta me la ha pasado la máquina de café del vestuario, que lo oye todo.',
        'Mi pregunta viene en dos partes, como las películas largas de la sobremesa, con los anuncios del turrón en medio.',
        'Tiene cuarenta y cinco segundos, como en Cifras y letras; el reloj de arena lo he traído de casa.',
        'Hable claro, que grabo en una cinta de noventa: cuarenta y cinco minutos por cara, como un partido.',
        'Antes de nada, una disculpa: nuestro cámara graba en Beta, así que esta respuesta no la va a ver nadie.',
        'Le pregunto rápido, que el parquímetro de fuera todavía funciona con pesetas y se me acaban.',
        'Empiezo con una de calentamiento, como en el aeróbic de la tele de las mañanas, con calentadores y todo.',
        'Le pregunto en voz baja, como en los documentales de animales de La 2, para no espantarle.'
      ],
      win: [
        'En mi redacción lo han celebrado como en Cicely cuando llega la primavera: lanzando un piano con una catapulta.',
        'Enhorabuena: en el bar de abajo ya están poniendo sus iniciales en la máquina de los récords.',
        'En la redacción hemos puesto su foto en el corcho, entre el horario de la cafetería y una postal de Benidorm.'
      ],
      draw: [
        'Ha sido como la película de la sobremesa del sábado: se ve entera y luego nadie recuerda el título.',
        'Doble K. O., como en las recreativas: los dos al suelo a la vez y la máquina pidiendo otra moneda.',
        'El marcador de hoy lo podría haber firmado la carta de ajuste: todo en su sitio y nada que ver.'
      ],
      loss: [
        'Lo de hoy, en mi videoclub, iría en la estantería de terror, con la carátula del revés para no asustar a los niños.',
        'En casa ya han grabado encima de este partido el capítulo de esta noche de Médico de familia.',
        'Le pregunto con cuidado, como quien sopla un cartucho antes de meterlo en la consola.'
      ],
      pre: [
        'Previa de las de antes: en mi pueblo ya han sacado las sillas a la calle para verlo en la tele del bar.',
        'Previa como las de Pressing Catch: mucho careo y mucho micrófono, aunque aquí, de momento, nadie ha sacado una silla plegable.',
        'Me han pedido que le pregunte con voz de tráiler, empezando por «en un mundo…», pero hoy solo me sale la del hombre del tiempo.'
      ]
    },

    // Bocadillos de la sala: caben en una burbuja (18 caracteres como mucho)
    rx: {
      good: ['¡Gordon vive!', '¡Cuac-fu!', '¡Vida extra!', '¡Combo!', '¡Ojo de Thundera!', '¡Ya hay tracking!', '¡Doce puntos!'],
      meh: ['Error de carga', 'Inserte moneda', 'Continuará…', 'Cara B…', 'Modo demo', 'En diferido…', 'Señal débil…'],
      bad: ['¡Quiebra!', '¡Esa se hunde!', '9… 8… 7…', '¡Zeus! ¡Apolo!', 'Fin de partida', '¡Al río!', '¡Nota falsa!'],
      funny: ['¡Oh, hola, míster!', '¡Turbo!', 'Klaatu barada…', '¡Cuidado ahora!', '¡Con capa!', '¡Cerca! ¡Lejos!', '¡Pollo del bidón!', '¡Agravios!']
    }
  }, DB.videoclub = DB.videoclub || {});
})();
