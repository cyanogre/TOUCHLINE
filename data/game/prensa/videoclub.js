/* TOUCHLINE — el videoclub de la sala de prensa: guiños a pelis y series de los 80, los 90 y los 2000 (las míticas y las
 * de serie B), para que la rueda de prensa tenga gancho y no suene siempre igual.
 *
 * Son guiños, no escenas: una frase hecha, un nombre de homenaje, una situación que cualquiera reconoce. Nada de
 * insultos a colectivos, nada sexual y nada de bromas con lesiones graves (en esas preguntas no se usa: bolt, inj, og).
 *
 *  reps     periodistas de homenaje [nombre, medio, tipo, 'F' si es mujer]. El tipo es el de siempre (serio, local,
 *           sensa, rival) y decide qué les gusta. Los del rival salen como «corresponsal del…».
 *  intro    una línea de gancho antes de salir (previa: introPre).
 *  q        la misma pregunta de siempre, contada con un guiño (por id de pregunta). Huecos: los de partido.js.
 *  abre     una entradilla que va delante de la pregunta normal (gen siempre; win/draw/loss tras el partido; pre en la previa).
 *  di       tus frases con guiño por estilo (como estilos.js): all, win, draw, loss, ref y pre. La primera frase es la
 *           que sale en el titular, así que va primero lo que tiene gracia.
 *  rx       bocadillos de la sala (cortos: caben en una burbuja).
 *  esp      lo que suelta quien te acompaña (bocazas, timido, harto).
 *  portada  el antetítulo de la portada de mañana según cómo te ha ido (gana, airoso, pierde, papeles).
 *
 * Huecos de género de los jugadores: {jugadores} {chavales} {ellos} {los} {lo} {o}. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  // Se suma a lo que haya (los archivos comedia-*.js añaden al mismo videoclub)
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  add({
    reps: [
      ['Doc Bermúdez', 'Condensador FM', 'serio'],
      ['Fermín Betamax', 'VHS Deportivo', 'local'],
      ['Pepa Rebobina', 'Videoclub TV', 'sensa', 'F'],
      ['Fox Muñoz', 'Expediente Gol', 'sensa'],
      ['Dana Escalante', 'Expediente Gol', 'serio', 'F'],
      ['Kike Miyagi', 'Dar Cera Radio', 'local'],
      ['Sara Connorte', 'Juicio Final Digital', 'serio', 'F'],
      ['Johnny Cinco', '', 'rival']
    ],

    intro: [
      'Esta noche, en la sala de prensa: tú contra doce grabadoras. Sin dobles de acción.',
      'Luces, cámara y micrófonos. Mañana sale la portada; hoy se rueda.',
      'Solo puede quedar uno: o tu titular, o el suyo.',
      'Ahí fuera traen el titular ya escrito. Tú sales a reescribirlo.',
      'Rueda de prensa: el único combate en el que no se suda. O casi.',
      'Doce periodistas, un micro y la portada de mañana en juego. Nadie ha dicho que fuera justo.',
      'Esto lo graban, lo rebobinan y lo ponen mil veces. Elige bien con quién sales.',
      'La sala está llena, como un estreno con cola hasta la esquina.',
      'Hay quien sale a la sala como a un examen. Tú sales como a un plató.',
      'Al otro lado de la puerta, flashes. Este mensaje no se autodestruye: lo que digas, queda.'
    ],
    introPre: [
      'Previa del partido grande. Lo que digas hoy se juega el domingo.',
      'Antes del combate, el cara a cara con la prensa. Como en las pelis de boxeo: aquí también se gana.',
      'El rival estará viendo esto. Igual que tú verías su cinta.',
      'Hoy no hay marcador, pero hay guion. Y el domingo se estrena.'
    ],

    q: {
      win: [
        'Tres puntos. ¿Victoria de Top Gun o de Aterriza como puedas? Porque aterrizar, han aterrizado.',
        'Hoy su equipo parecía el de Oliver y Benji: el campo no se acababa nunca. ¿Se va a casa con una sonrisa o con la libreta llena de deberes?',
        '{gf}-{ga} ante el {rival}. Hoy lo han visto hasta los que solo tienen el Plus codificado, a rayas. ¿Se va a casa con una sonrisa o con deberes?',
        'Victoria de película. ¿Final feliz o esto todavía tiene segunda parte?'
      ],
      draw: [
        'Empate ante el {rival}, otra vez. Esto empieza a parecer el Día de la Marmota. ¿Vaso medio lleno o medio vacío?',
        'Un punto. En Los inmortales solo podía quedar uno, y hoy han quedado los dos. ¿Vaso medio lleno o medio vacío?',
        '{gf}-{ga}. Como en Matrix, le ofrezco dos pastillas: ¿vaso medio lleno o medio vacío?',
        'Tablas. ¿Punto de oro o sesión doble en la que al final nadie se lleva el tesoro?'
      ],
      loss: [
        '{ga}-{gf}. En las de catástrofes siempre hay un sismógrafo que avisa al principio y nadie lo mira. ¿Dónde se ha perdido hoy el partido?',
        'Derrota ante el {rival}. Les hacía falta un barco más grande, como en Tiburón. ¿Dónde se ha perdido el partido?',
        '{ga}-{gf}, y no he reconocido al equipo. ¿Dónde se ha perdido el partido? ¿Les dieron de cenar después de medianoche, como a los Gremlins?',
        '{ga}-{gf}. En las de atracos siempre hay alguien que dice «esto está chupado» justo antes de que salte la alarma. ¿Dónde se ha perdido hoy el partido?',
        '{ga}-{gf}. ¿En qué minuto se les apareció el fantasma? Porque ahí se perdió el partido.'
      ],
      thrash: [
        '{ga}-{gf}. Esto ha sido Pesadilla en Elm Street, pero en el área. ¿Le han pasado por encima?',
        'Les han metido {ga}, y su defensa no sabía por dónde le salía el bicho, como en Temblores. ¿Le han pasado por encima?',
        'Goleada en contra. ¿Les pasó por encima el {rival} como la bola de piedra de Indiana Jones?',
        'Lo del {rival} ha sido Mars Attacks: llegaron, arrasaron y se fueron sin explicar nada. ¿Le han pasado por encima?'
      ],
      protest: [
        'Le vimos en la banda como Hulk cuando se pone verde{tarjeta}. ¿Qué le enfadó tanto?',
        'Estaba usted en modo Un día de furia{tarjeta}. ¿Por qué tanto enfado?',
        'En la banda parecía un sargento de peli de los 80{tarjeta}. ¿Por qué tanto grito?'
      ],
      coachRed: [
        'Le expulsaron. Desde la grada, ¿veía el partido como en Matrix, a cámara lenta y esquivando balas?',
        '¿Qué tal se ve el fútbol desde la grada? ¿Como en el autocine, con el sonido por la radio del coche?',
        '¿Qué tal desde la grada? ¿Como en Solo en casa, con las trampas puestas y mirando por la ventana a ver quién pisa?'
      ],
      refNoProtest: [
        'Jugada polémica y usted, como el maestro Miyagi: ni pestañeó. ¿Paz interior o estaba cazando moscas con palillos?',
        'Les pitan una en contra y usted ni se inmuta. ¿Calma de maestro Jedi o estaba mirando el móvil?'
      ],
      lateLost: [
        'Gol en el descuento, como en las de miedo, cuando el malo parecía acabado y se vuelve a levantar. ¿Se apagó la luz?',
        'Se les escapa en el último minuto, como cuando el vídeo se paraba justo antes del final porque la cinta era de 180. ¿Se apagó la luz?'
      ],
      penMiss: [
        '{jug} falla el penalti. ¿Lo vuelve a tirar o le busca un doble de acción?',
        'Penalti fallado por {jug}. ¿Le pone una semana de montaje con música, como en las de boxeo, y que siga tirándolos?'
      ],
      bigMiss: [
        'Ocasiones para ganar tres partidos. ¿Llamamos a los Cazafantasmas o al oculista?',
        '¿Cuántas ocasiones? He perdido la cuenta. ¿Mal fario o puntería de soldado imperial?'
      ],
      red: [
        'Roja a {jug}, que se ha ido diciendo «volveré», como Terminator. ¿Cómo valora la expulsión?',
        '¿Cómo valora la expulsión de {jug}? ¿Se creyó protagonista de una de acción de videoclub?'
      ],
      subGoal: [
        'Sale {jug} del banquillo y marca. ¿Brujería o plan de Hannibal, como en El Equipo A?',
        '{jug} entra y la clava. ¿Brujería, o le ha dado usted espinacas, como a Popeye?'
      ],
      noSubs: [
        'Perdiendo y sin cambios. ¿Esperaba a Gandalf al amanecer del quinto día, o se le olvidó que había cambios?',
        'Ni un cambio con el partido torcido. ¿Se le olvidó que había cambios o se le quedó el mando pillado, como al vídeo?'
      ],
      tactic: [
        'Cambió el dibujo en pleno partido, a lo MacGyver: un clip, un chicle y a ganar. ¿Qué vio desde la banda?',
        'Movió la pizarra en directo, como en un golpe de Ocean\'s Eleven. ¿Qué vio desde la banda que no vimos los demás?'
      ],
      comeback: [
        'Remontada. ¿Qué les dijo en el descanso? ¿Hubo discurso de Braveheart con la cara pintada?',
        'Le han dado la vuelta. ¿Qué les dijo? ¿Sonó la música de Rocky en el vestuario?',
        'Remontada de película, como en Evasión o victoria. ¿Qué les dijo en el descanso? ¿Hubo gritos?'
      ],
      lateWin: [
        'Gol en el último suspiro, como el cable rojo cortado a falta de un segundo en las de bombas. ¿Le queda corazón?',
        'Ganan en el descuento. ¿Le queda corazón, o ya funciona a pilas, como el conejito del anuncio?'
      ],
      hat: [
        '{hatTipo} de {jug}. ¿Su nivel de poder es de más de ocho mil?',
        '{hatTipo} de {jug}. Esto ya parece Shaolin Soccer. ¿Hasta dónde puede llegar?'
      ],
      star: [
        '{jug} ha estado espectacular, como Superman: hoy no le han visto ni cambiarse en la cabina. ¿Es su mejor momento?',
        '{jug} jugaba como con las zapatillas del futuro. ¿Es su mejor momento?'
      ],
      kid: [
        '{jug} ha dado un paso adelante. ¿Tenemos Karate Kid? ¿Le veremos más?',
        '{jug} es joven, pero hoy parecía que traía el mapa del tesoro. ¿Le veremos más?'
      ],
      clean: [
        'Portería a cero. Hoy su defensa era Gandalf en el puente: «¡no pasarás!». ¿La defensa es la clave?',
        'Ni un gol en contra. ¿Han levantado un muro o es que el {rival} no tiraba?'
      ],
      crowd: [
        'La grada sonaba como el coliseo de Gladiator. ¿Se han divertido?',
        'La grada hoy parecía un concierto de los 80. ¿Le empuja o le despista?'
      ],
      signing: [
        '¿Qué aporta {jug}, el fichaje? ¿Es su Terminator o su Cortocircuito?',
        '{jug} llega al club. ¿Viene a cambiarlo todo, como el forastero de las del oeste, o a calentar banquillo? ¿Qué aporta?'
      ],
      sale: [
        'Se marcha {jug}, como Mary Poppins cuando cambia el viento: con el paraguas abierto y sin que nadie entienda por qué. ¿Por qué ha dejado salir a {jug}?',
        '¿Por qué ha dejado salir a {jug}? ¿Le han borrado la memoria con el flash de Men in Black?'
      ],
      staff: [
        'Ha incorporado a {staff}. ¿Es el Q de su cuerpo técnico, el de los inventos de James Bond? ¿Por qué?',
        '{staff} entra en el cuerpo técnico. ¿Fichaje de Equipo A, cada uno con su especialidad?'
      ],
      sponsor: [
        '{brand} entra como patrocinador. ¿Le va a tocar enseñar el producto a cámara como en Wayne\'s World?',
        '{brand} patrocina al club. ¿Le veremos en los anuncios de la teletienda de madrugada?'
      ],
      sponsorR: [
        '{brand} no gusta a parte de la grada. ¿Es como lo de los Gremlins, bonito al principio y luego un lío?'
      ],
      campaign: [
        'El club lanza «{camp}». ¿Le recuerda a la teletienda de madrugada: llame ya y le regalamos los cuchillos?'
      ],
      next: [
        'Ahora viene el {next}. Como en Poltergeist: «ya están aquí». ¿Les manda algún mensaje?',
        'Siguiente parada, el {next}. ¿Les manda un mensaje que se autodestruye en cinco segundos?'
      ],
      board: [
        'Se dice que su silla tiembla. ¿Como el vaso de agua de Parque Jurásico?',
        'Dicen que la directiva le tiene nominado, como en Gran Hermano. ¿Lo nota?'
      ],
      season: [
        '¿Con qué sueña para lo que queda de temporada? ¿Un final de los de antes, con créditos y canción, o uno abierto para la secuela?',
        'Lo que queda de temporada: ¿película de Oscar o de videoclub de madrugada?'
      ],
      fans: [
        'Última pregunta. ¿Algo para los que les siguen desde casa, con la cinta grabando por si acaso?',
        'Para cerrar: ¿algún mensaje para su afición? Que se lo graban hasta en VHS.'
      ],
      // La previa
      pv_cup: ['{ronda} contra el {rival}. Aquí no hay mañana ni segunda parte, como en las pelis que no recaudaron. ¿Cómo se prepara un partido así?'],
      pv_group: ['Noche europea ante el {rival}. ¿Partido de ponerse la cinta en la frente como en las de acción?'],
      pv_top: ['{pos} contra {posr}. Dicen que esto es Alien contra Depredador. ¿Es el partido de la jornada?'],
      pv_direct: ['El {rival} está a su lado en la tabla. Duelo al sol, como en los del oeste. ¿Es una final anticipada?'],
      pv_title: ['Quedan {quedan} jornadas y el título está ahí. ¿Lo dice, o es como aquel que no debe ser nombrado?'],
      pv_down: ['Quedan {quedan} jornadas y miran hacia abajo, como en Vértigo. ¿Hay miedo en el vestuario?'],
      pv_end: ['Recta final: quedan {quedan}. Como en La última cruzada, toca elegir bien el cáliz. ¿Qué se juega su equipo?'],
      pv_figura: ['{figura} llega en un momento brutal. ¿Cómo se para a {figura}? ¿Con kriptonita?'],
      pv_fav: ['Todos les dan como favoritos. ¿No le da miedo acabar como el Imperio con su Estrella de la Muerte?'],
      pv_under: ['Nadie da un duro por ustedes ante el {rival}. ¿Esto es Rocky contra Apollo?'],
      pv_revenge: ['En la ida les pasaron por encima. ¿Ha llegado la hora de que el imperio contraataque?'],
      pv_home: ['Estadio lleno. ¿Le pide a la grada lo de Gladiator: «a mi señal, desatad el infierno»?'],
      pv_away: ['Van a un campo muy caliente. ¿Se lleva la mochila de los Cazafantasmas?'],
      pv_mind: ['En el banquillo del {rival} dicen que ustedes «juegan a no jugar». ¿Les contesta o les dedica un «sayonara, baby»?'],
      pv_form: ['Llegan en racha, como el autobús de Speed: si bajan de ochenta, se acaba la peli. ¿Qué tiene este equipo ahora mismo?'],
      pv_crisis: ['Llegan tras varias derrotas. ¿Es el partido para salir del bache, o antes toca montaje de entrenamiento con música de los 80?'],
      pv_board: ['Dicen que si no gana, está fuera. Ya suena el tic-tac de 24. ¿Es una final para usted?']
    },

    abre: {
      gen: [
        'Le pregunto rápido, que me he dejado el DeLorean en doble fila.',
        'Pastilla roja, míster: vamos a ver lo profunda que es la madriguera.',
        'En ocasiones veo titulares. Este, por ejemplo.',
        'La verdad está ahí fuera, y yo he venido a por ella.',
        'Vengo con la cinta rebobinada, que en mi videoclub te multaban si no.',
        'Como en las de abogados: protesto, señoría, pero pregunto igual.',
        'Me juego el carné del videoclub a que esta no se la esperaba.',
        'Le aviso: esta pregunta es la versión del director, la larga.'
      ],
      win: ['¡Gran Scott, qué partido!', 'Hoy hemos visto final de peli de domingo por la tarde.', 'En el bar han aplaudido como al final de las pelis en el cine de verano.'],
      draw: ['Empate, como en los duelos de las pelis en los que los dos se apuntan y al final se van a tomar algo.', 'Ni vencedores ni vencidos, como en las de ajedrez de la tele.'],
      loss: ['Con todo el respeto: hoy la cinta se ha enganchado en el cabezal.', 'Con todo el cariño: lo de hoy ha sido de serie B.', 'Hoy el guion lo ha escrito el otro equipo.'],
      pre: ['Antes del estreno, el tráiler.', 'Esto es el cara a cara antes del combate, como en las de boxeo.', 'Previa con olor a palomitas.']
    },

    di: {
      hum: {
        all: [
          'Yo solo soy el mayordomo de Batman: los que se ponen la capa son {ellos}.',
          'Esto es como Karate Kid: dar cera, pulir cera. Y yo todavía estoy con la cera.',
          'Yo aquí soy el doble de acción: salgo de espaldas y en las escenas peligrosas. La cara la ponen {ellos}.',
          'En las de artes marciales, el maestro también se equivoca. Lo que pasa es que lo disimula mejor que yo.'
        ],
        win: ['Ha salido como en las de comandos: cada uno en su sitio y nadie preguntando. El plan lo han ejecutado {ellos}; yo solo dibujaba flechas en la banda.',
          'En los créditos de hoy salgo al final, entre el catering y los caballos. El mérito es de {ellos}.'],
        draw: ['Ni para el Oscar ni para el cajón de saldo. Hay que mejorar, empezando por mí.'],
        loss: ['Hoy la nave no ha despegado, y el primero que no ha apretado el botón he sido yo. Lo asumo.',
          'Rocky también perdió el primer combate. Me toca subir las escaleras.'],
        ref: ['El árbitro tiene un trabajo más difícil que desactivar la bomba de Speed. No voy a ir por ahí.'],
        pre: ['Respeto mucho al {rival}. En las pelis, el que se cree invencible es el primero que cae.']
      },
      pro: {
        all: [
          'Los míos son como los Goonies: los Goonies nunca dicen muerte.',
          'A mis {jugadores} no {los} toca nadie, como al jarrón chino de la abuela. Si hay que romper algo, que vengan a por mí.',
          'Uno para todos y todos para uno, como en las de mosqueteros de la tele del domingo.'
        ],
        win: ['Hoy {ellos} han sido los protagonistas; yo sujetaba la jirafa del sonido. El mérito, todo suyo.'],
        loss: ['Hoy no se señala a nadie. En mi vestuario, la familia es lo primero.',
          'Si alguien tiene que salir en la portada, que salga yo. A {los} mí{o}s, ni tocar{los}.']
      },
      dur: {
        all: [
          'Esto no es Salvados por la campana: aquí no te salva el timbre. Te salva el trabajo.',
          'Aquí se suda, como en los montajes de entrenamiento de los 80. El que no quiera, que se baje del autobús.',
          'Yo no busco estrellas de Hollywood. Busco gente que corra.'
        ],
        win: ['Hemos ganado, pero no hemos hecho nada. Volveré a apretar el lunes.'],
        draw: ['Esto es el Día de la Marmota: los mismos errores de siempre. Se acabó.'],
        loss: ['Hoy hemos jugado con miedo, como en una de terror. Y yo no quiero a nadie escondido.']
      },
      pol: {
        all: [
          'Yo no digo nada, pero hay cosas que solo pasan en Expediente X.',
          'Hay jugadas que solo se repiten en la tele del palco. Yo no digo nada, pero allí tienen el mando.'
        ],
        ref: [
          'En ocasiones veo penaltis. El árbitro, por lo visto, no.',
          'El árbitro pitaba con el mando del vídeo. A nosotros, pausa; a ellos, avance rápido.',
          'Lo de hoy pide moviola, y a ser posible la de Betamax, que se veía mejor.',
          'Que revisen la jugada, aunque sea en VHS y a cámara lenta.'
        ],
        pre: ['El {rival} habla mucho. Que hable. Como en los del oeste, al final se desenfunda en el campo.']
      },
      tec: {
        all: [
          'Esto es ajedrez, no una recreativa de lucha. Le hablo de distancias entre líneas, no de combos.',
          'La pizarra no miente. Es como Matrix: cuando ves el código, ves el partido.',
          'Lo hemos preparado como MacGyver: con lo que había y mucho ingenio.'
        ],
        win: ['El plan salió como en Ocean\'s Eleven: cada uno sabía su papel y su momento.'],
        draw: ['Teníamos el mapa del tesoro y no hemos encontrado el barco. Nos ha faltado el último pase.'],
        loss: ['Hemos perdido los duelos y las segundas jugadas. Eso no lo arregla ni el montaje del director.'],
        pre: ['Tenemos el plan, pero no lo voy a contar. Está grabado en una cinta sin etiquetar, entre dos capítulos de una serie.']
      },
      amb: {
        all: [
          'Esta temporada es la versión extendida: más minutos, más escenas y un final que nadie espera.',
          'Vamos a por todo, como en las de atracos: el oro, los diamantes y el cuadro de la pared.',
          'Siento la necesidad, la necesidad de ganar. Y no se me pasa ni con gafas de aviador.',
          'Esto no es una peli de videoclub de domingo. Aquí venimos a por el Oscar.'
        ],
        win: ['Esto es solo el tráiler. La película entera, en mayo.'],
        loss: ['Hoy hemos caído, pero esto es la primera parte. Las segundas, a veces, son mejores.'],
        pre: ['El domingo salimos como en el último acto: con la música subiendo y sin mirar el reloj.', 'Que se prepare el {rival}: esto es la segunda parte. Y viene con más presupuesto.']
      },
      hu: {
        all: [
          'Le contesto, pero antes déjeme rebobinar la cinta con un boli.',
          'Mi plan era hacer como en Men in Black: un flash y aquí no ha pasado nada. Pero no encuentro las gafas.',
          'Esta respuesta viene doblada, así que no coincide con cómo muevo la boca.',
          'Llevo toda la semana con la canción de los Cazafantasmas en la cabeza. ¿A quién vas a llamar? A mí no, por favor.',
          'Si me lo pregunta tres veces, como a Bitelchús, igual aparezco.'
        ],
        win: ['Ganar al {rival} es como encontrar libre la cinta que buscabas un viernes.',
          'Hoy al equipo no lo arrincona nadie. Ni en el baile final.'],
        draw: ['Un empate es como una sesión doble: no sabes si te ha gustado o te ha dado sueño.'],
        loss: ['Hoy no hemos jugado: hemos rodado una de serie B, con efectos de cartón.',
          'Si alguien tiene un DeLorean, que me lo preste. Quiero volver a esta mañana y no salir del hotel.'],
        ref: ['Al árbitro le voy a regalar unas gafas. Las de Superman: con esas no le reconoce nadie, pero ve a través de las paredes.'],
        pre: ['Ya están aquí, como en Poltergeist. Y los que llegan somos nosotros, que alguien avise al {rival}.']
      },
      eva: {
        all: [
          'Hasta aquí puedo leer.',
          'Lo siento, este mensaje se ha autodestruido.',
          'Hoy soy como el niño de Solo en casa: no le abro la puerta a nadie.',
          'La primera regla del vestuario es no hablar del vestuario. La segunda, tampoco.',
          'Eso es alto secreto, como los expedientes que nadie encuentra.'
        ]
      }
    },

    rx: {
      good: ['¡Gran Scott!', '¡Peliculón!', '¡Plano secuencia!', '¡Que lo rueden!', '¡Yipi-ka-yei!', '¡De Oscar!', '¡Esto es Esparta!'],
      meh: ['Rebobina…', 'Déjà vu', 'Serie B…', 'Ya la vi', 'Pausa…', 'Día de la marmota'],
      bad: ['¡Sin señal!', '¡Gremlins!', 'Mala copia', '¡No puedorrr!', '¡Corten!', 'Cinta comida', '¡Cortocircuito!'],
      funny: ['¡De peli!', '¡Al videoclub!', '¡Fistro!', '¡Toma falsa!', '¡Y con palomitas!', 'Hasta luego, Lucas']
    },

    esp: {
      bocazas: ['¡El domingo les hacemos un remake, y con mejor final!', '¡Volveremos! Y con más goles.', '¡Y esto es solo el tráiler!', '¡Yo de mayor quiero salir en la carátula, no en la contraportada!'],
      timido: ['Eh… ¿esto está grabando? Como la cinta de mi abuela…', 'Hasta aquí puedo leer… perdón.', 'Mi casa… teléfono… Perdón, son los nervios.'],
      harto: ['¿Otra vez esta pregunta? Esto ya es una reposición.', 'Llevo más ruedas de prensa que capítulos tiene una serie de sobremesa.', 'Yo me voy antes de los créditos, que luego hay cola en el aparcamiento.']
    },

    portada: {
      gana: ['Le dieron el Oscar a la mejor rueda de prensa', 'Quien susurraba a los periodistas', 'Solo podía quedar uno', 'Misión cumplida en la sala',
        'Dar cera, pulir titular', 'Vino, habló y se llevó la sala', 'Final de los que se aplauden en el cine', 'Pidieron la versión del director'],
      airoso: ['Le salvó la campana', 'Ni Rocky ni Apollo: combate nulo', 'Sobrevivió a la sala, que no es poco', 'Toma buena, pero no la mejor',
        'Medio expediente cerrado', 'La sala, en tablas'],
      pierde: ['Se rebobinó la cinta, pero no el resultado', 'La sala contraataca', 'Pesadilla en la sala de prensa', 'Necesitaba un micro más grande',
        'Se le enganchó la cinta', 'Sin guion y sin apuntador'],
      papeles: ['Un día de furia', 'Sayonara, baby', 'Cortocircuito en la sala', 'Hasta la vista, sala', 'Rodaje suspendido por el director']
    }
  }, DB.videoclub = DB.videoclub || {});
})();
