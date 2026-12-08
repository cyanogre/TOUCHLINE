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
      'Doce periodistas, un micro y la portada de mañana en juego. ¿A quién vas a llamar?',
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
        'Victoria ante el {rival}. Míster, ¿le encanta que los planes salgan bien?',
        'Tres puntos. ¿Ha sido a lo Karate Kid, dar cera y pulir cera, o a lo Rocky, aguantando golpes?',
        'Hoy su equipo parecía el de Oliver y Benji: el campo no se acababa nunca. ¿Cuántos capítulos ha durado el último ataque?',
        '{gf}-{ga} ante el {rival}. ¿Siente la necesidad… la necesidad de seguir ganando?',
        'Victoria de película. ¿Final feliz o esto todavía tiene segunda parte?'
      ],
      draw: [
        'Empate ante el {rival}. ¿Esto es el Día de la Marmota? Porque esta peli ya la hemos visto.',
        'Un punto. En Los inmortales solo podía quedar uno y hoy han quedado los dos. ¿Le sabe a poco?',
        '{gf}-{ga}. ¿Ha sido un partido de pastilla roja o de pastilla azul? Porque yo no me he enterado de nada.',
        'Tablas. ¿Punto de oro o sesión doble en la que al final nadie se lleva el tesoro?'
      ],
      loss: [
        '{ga}-{gf}. Houston, ¿tenemos un problema?',
        'Derrota ante el {rival}. ¿Les hacía falta un barco más grande, como en Tiburón?',
        'Han perdido. ¿Al equipo le dieron de comer después de medianoche, como a los Gremlins? Porque no lo he reconocido.',
        '{ga}-{gf}. Rocky perdió el primer combate. ¿Esto tiene segunda parte?',
        '¿En qué momento se le apareció el fantasma? ¿Y a quién piensa llamar?'
      ],
      thrash: [
        '{ga}-{gf}. Esto ha sido más de terror que de fútbol. ¿Pesadilla en el estadio?',
        'Les han metido {ga}. ¿Ha visto Temblores? Porque su defensa no sabía por dónde le salía el bicho.',
        'Goleada en contra. ¿Les pasó por encima el {rival} como la bola de piedra de Indiana Jones?',
        'Lo del {rival} ha sido Mars Attacks: llegaron, arrasaron y se fueron. ¿Qué le dice a su gente?'
      ],
      protest: [
        'Le vimos en la banda como Hulk cuando se pone verde{tarjeta}. ¿Qué le enfadó tanto?',
        'Estaba usted en modo Un día de furia{tarjeta}. ¿Qué le dijo al cuarto árbitro?',
        'En la banda parecía un sargento de peli de los 80{tarjeta}. ¿Por qué tanto grito?'
      ],
      coachRed: [
        'Expulsado. ¿Ha visto el partido como en Matrix, a cámara lenta y esquivando balas?',
        'Desde la grada, ¿pudo dar instrucciones? ¿Con un walkie, como en Los Goonies?',
        '¿Qué tal desde la grada? ¿Como el de Solo en casa, viendo entrar a los ladrones sin poder hacer nada?'
      ],
      refNoProtest: [
        'Jugada polémica y usted, como el maestro Miyagi: ni pestañeó. ¿Paz interior o estaba cazando moscas con palillos?',
        'Les pitan una en contra y usted ni se inmuta. ¿Es usted de la escuela Jedi?'
      ],
      lateLost: [
        'Gol en el descuento. ¿Esto es como en las pelis de miedo, que cuando el malo parece muerto se vuelve a levantar?',
        'Se les escapa en el último minuto. Si tuviera un DeLorean, ¿a qué minuto volvería?'
      ],
      penMiss: [
        '{jug} falla el penalti. ¿Lo vuelve a tirar o le busca un doble de acción?',
        'Penalti fallado por {jug}. ¿Le hace falta un entrenamiento a lo Karate Kid?'
      ],
      bigMiss: [
        'Ocasiones para ganar tres partidos. ¿Llamamos a los Cazafantasmas? Porque eso es una maldición.',
        '¿Cuántas ocasiones? He perdido la cuenta. ¿Puntería de soldado imperial?'
      ],
      red: [
        'Roja a {jug}. ¿Le dio tiempo a decir «hasta la vista»?',
        '¿Cómo valora la expulsión de {jug}? ¿Se creyó protagonista de una de acción de videoclub?'
      ],
      subGoal: [
        'Sale {jug} del banquillo y marca. ¿Lo tenía guardado como el último plan del Equipo A?',
        '{jug} entra y la clava. ¿Lo tenía congelado en carbonita, esperando el momento?'
      ],
      noSubs: [
        'Perdiendo y sin cambios. ¿Esperaba a que llegara Gandalf al amanecer del quinto día?',
        'Ni un cambio con el partido torcido. ¿Se le quedó pillado el mando como un vídeo sin rebobinar?'
      ],
      tactic: [
        'Cambió el dibujo en pleno partido. ¿Plan de MacGyver: un clip, un chicle y a ganar?',
        'Movió la pizarra en directo. ¿Era un golpe de los de Ocean\'s Eleven?'
      ],
      comeback: [
        'Remontada. ¿Qué les dijo en el descanso? ¿Hubo discurso de Braveheart con la cara pintada?',
        'Le han dado la vuelta. ¿Sonó la música de Rocky en el vestuario?',
        'Remontada de película, como el final de Evasión o victoria. ¿Lo veía?'
      ],
      lateWin: [
        'Gol en el último suspiro. ¿Lo veía venir? ¿En ocasiones ve goles?',
        'Ganan en el descuento. ¿Le queda corazón o se lo ha dejado en el DeLorean?'
      ],
      hat: [
        '{hatTipo} de {jug}. ¿Su nivel de poder es de más de ocho mil?',
        '{hatTipo} de {jug}. ¿Esto ya es Shaolin Soccer o todavía le falta el kung-fu?'
      ],
      star: [
        '{jug} ha estado espectacular. ¿Es el elegido, como Neo?',
        '{jug} jugaba como con las zapatillas del futuro. ¿Es su mejor momento?'
      ],
      kid: [
        '{jug} ha dado un paso adelante. ¿Tenemos Karate Kid y usted hace de señor Miyagi?',
        '{jug} es joven, pero hoy parecía que traía el mapa del tesoro. ¿Le veremos más?'
      ],
      clean: [
        'Portería a cero. ¿Hoy la defensa era un «¡no pasarás!»?',
        'Ni un gol en contra. ¿Han levantado un muro o es que el {rival} no tiraba?'
      ],
      crowd: [
        'La grada sonaba como el coliseo de Gladiator. ¿Se divierten?',
        'La grada hoy parecía un concierto de los 80. ¿Le empuja o le despista?'
      ],
      signing: [
        '¿Qué aporta {jug}, el fichaje? ¿Es su Terminator o su Cortocircuito?',
        '{jug} llega al club. ¿Pastilla roja o azul: viene a cambiarlo todo o a calentar banquillo?'
      ],
      sale: [
        'Se marcha {jug}. ¿Mi casa, teléfono? ¿Le llamará algún día?',
        '¿Por qué ha dejado salir a {jug}? ¿Le han borrado la memoria con el flash de Men in Black?'
      ],
      staff: [
        'Ha incorporado a {staff}. ¿Es su maestro Miyagi particular?',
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
        '¿Con qué sueña para lo que queda de temporada? ¿Hasta el infinito y más allá?',
        'Lo que queda de temporada: ¿película de Oscar o de videoclub de madrugada?'
      ],
      fans: [
        'Última pregunta. ¿Algo para los que les siguen desde casa, con la cinta grabando por si acaso?',
        'Para cerrar: ¿algún mensaje para su afición? Que se lo graban hasta en VHS.'
      ],
      // La previa
      pv_cup: ['{ronda} contra el {rival}. Aquí no hay mañana: solo puede quedar uno. ¿Cómo se prepara un partido así?'],
      pv_group: ['Noche europea ante el {rival}. ¿Partido de ponerse la cinta en la frente como en las de acción?'],
      pv_top: ['{pos} contra {posr}. Esto es Alien contra Depredador. ¿Quién gana?'],
      pv_direct: ['El {rival} está a su lado en la tabla. Duelo al sol, como en los del oeste. ¿Quién desenfunda antes?'],
      pv_title: ['Quedan {quedan} jornadas y el título está ahí. ¿Lo dice, o es como aquel que no debe ser nombrado?'],
      pv_down: ['Quedan {quedan} jornadas y miran hacia abajo. ¿Esto es el Titanic y ya se ve el iceberg?'],
      pv_end: ['Recta final: quedan {quedan}. ¿Es la última cruzada de su equipo?'],
      pv_figura: ['{figura} llega en un momento brutal. ¿Cómo se para a {figura}? ¿Con kriptonita?'],
      pv_fav: ['Todos les dan como favoritos. ¿No le da miedo acabar como el Imperio con su Estrella de la Muerte?'],
      pv_under: ['Nadie da un duro por ustedes ante el {rival}. ¿Esto es Rocky contra Apollo?'],
      pv_revenge: ['En la ida les pasaron por encima. ¿Ha llegado la hora de que el imperio contraataque?'],
      pv_home: ['Estadio lleno. ¿Le pide a la grada lo de Gladiator: «a mi señal, desatad el infierno»?'],
      pv_away: ['Van a un campo muy caliente. ¿Se lleva la mochila de los Cazafantasmas?'],
      pv_mind: ['El entrenador del {rival} dice que ustedes «juegan a no jugar». ¿Le contesta o le dedica un «sayonara, baby»?'],
      pv_form: ['Llegan en racha. ¿Esto es como en Speed, que si bajan de velocidad explota todo?'],
      pv_crisis: ['Llegan tras varias derrotas. ¿Toca montaje de entrenamiento con música de los 80?'],
      pv_board: ['Dicen que si no gana, está fuera. ¿Oye el tic-tac, como en 24?']
    },

    abre: {
      gen: [
        'Le pregunto rápido, que me he dejado el DeLorean en doble fila.',
        'Pastilla roja, míster: vamos a ver lo profunda que es la madriguera.',
        'En ocasiones veo titulares. Este, por ejemplo.',
        'La verdad está ahí fuera, y yo he venido a por ella.',
        'Vengo con la cinta rebobinada y la grabadora nueva.',
        'Como diría el maestro Miyagi: primero se aprende a preguntar.',
        'Me juego el carné del videoclub a que esta no se la esperaba.',
        'Esta pregunta se autodestruirá en cinco segundos, así que conteste rápido.'
      ],
      win: ['¡Gran Scott, qué partido!', 'Hoy hemos visto final de peli de domingo por la tarde.', 'Me encanta que los planes salgan bien, ¿eh, míster?'],
      draw: ['Le pregunto lo de la semana pasada, que esto parece el Día de la Marmota.', 'Ni vencedores ni vencidos, como en las de ajedrez de la tele.'],
      loss: ['Houston, tenemos un problema.', 'Con todo el cariño: lo de hoy ha sido de serie B.', 'Hoy el guion lo ha escrito el otro equipo.'],
      pre: ['Antes del estreno, el tráiler.', 'Esto es el cara a cara antes del combate, como en las de boxeo.', 'Previa con olor a palomitas.']
    },

    di: {
      hum: {
        all: [
          'Yo solo soy el mayordomo de Batman: los que se ponen la capa son {ellos}.',
          'Esto es como Karate Kid: dar cera, pulir cera. Y yo todavía estoy con la cera.',
          'No soy ningún elegido como Neo. Trabajo, y punto.',
          'Cada semana aprendo algo. Como en las de artes marciales: el maestro también se equivoca.'
        ],
        win: ['Me encanta que los planes salgan bien. Pero el plan lo han ejecutado {ellos}; yo solo hacía de Hannibal en la banda.',
          'Hemos ganado, pero no somos el Equipo A. Somos un equipo con mucho trabajo detrás.'],
        draw: ['Ni para Oscar ni para el cajón de saldo. Hay que mejorar, y yo el primero.'],
        loss: ['Houston, tenemos un problema, y el problema empieza por mí. Lo asumo.',
          'Rocky también perdió el primer combate. Me toca subir las escaleras.'],
        ref: ['El árbitro tiene un trabajo más difícil que desactivar la bomba de Speed. No voy a ir por ahí.'],
        pre: ['Respeto mucho al {rival}. En las pelis, el que se cree invencible es el primero que cae.']
      },
      pro: {
        all: [
          'Los míos son como los Goonies: los Goonies nunca dicen muerte.',
          'A mis {jugadores} no los toca nadie. Si hay que ir a por alguien, que vengan a por mí.',
          'Uno para todos y todos para uno, como en las de mosqueteros de la tele del domingo.'
        ],
        win: ['Hoy {ellos} han jugado con la música de Rocky puesta. El mérito, todo suyo.'],
        loss: ['Hoy no se señala a nadie. En mi vestuario, la familia es lo primero.',
          'Si alguien tiene que salir en la portada, que salga yo. A {los} míos, ni tocarlos.']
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
          'La verdad está ahí fuera. Y en las imágenes, también.'
        ],
        ref: [
          'En ocasiones veo penaltis. El árbitro, por lo visto, no.',
          'Hoy el árbitro tenía la puntería de un soldado imperial: no ha acertado ni una.',
          'Lo de hoy ha sido un golpe de película. Ocean\'s Eleven, versión silbato.',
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
        loss: ['Hemos perdido los duelos y las segundas jugadas. Ahí no te salva ni el Equipo A.'],
        pre: ['Tenemos el plan, pero no lo voy a contar: este mensaje se autodestruiría en cinco segundos.']
      },
      amb: {
        all: [
          'Solo puede quedar uno, y vamos a ser nosotros.',
          'Hasta el infinito y más allá. Y lo digo en serio.',
          'Siento la necesidad… la necesidad de ganar.',
          'Esto no es una peli de videoclub de domingo. Aquí venimos a por el Oscar.'
        ],
        win: ['Volveremos. Y la próxima vez, con más goles.'],
        loss: ['Hoy hemos caído, pero esto es la primera parte. Las segundas, a veces, son mejores.'],
        pre: ['El domingo, fuerza y honor. Y a ganar.', 'Que se prepare el {rival}: el imperio contraataca.']
      },
      hu: {
        all: [
          'Le contesto, pero antes déjeme rebobinar la cinta con un boli.',
          'Mi plan era hacer como en Men in Black: un flash y aquí no ha pasado nada. Pero no encuentro las gafas.',
          'Con estas preguntas me siento en el Un, dos, tres. Y hasta aquí puedo leer.',
          'Llevo toda la semana con la canción de los Cazafantasmas en la cabeza. ¿A quién vas a llamar? A mí no, por favor.',
          'Si me lo pregunta tres veces, como a Bitelchús, igual aparezco.'
        ],
        win: ['Ganar al {rival} es como encontrar la cinta que buscabas en el videoclub un viernes: una alegría enorme.',
          'Hoy al equipo no lo arrincona nadie. Ni en el baile final.'],
        draw: ['Un empate es como una sesión doble: no sabes si te vas contento o solo cansado.'],
        loss: ['Hoy no hemos jugado: hemos rodado una de terror de serie B, con efectos de cartón.',
          'Si alguien tiene un DeLorean, que me lo preste. Quiero volver a esta mañana y no salir del hotel.'],
        ref: ['Al árbitro le voy a regalar unas gafas. Las de Superman: con esas no le reconoce nadie, pero ve a través de las paredes.'],
        pre: ['Al {rival} solo le digo una cosa: «Ya están aquí». Y somos nosotros.']
      },
      eva: {
        all: [
          'Hasta aquí puedo leer.',
          'Lo siento, este mensaje se ha autodestruido.',
          'Hoy soy como el niño de Solo en casa: no le abro la puerta a nadie.',
          'Sin comentarios. La primera regla del vestuario es no hablar del vestuario.',
          'Eso es alto secreto, como los expedientes que nadie encuentra.'
        ]
      }
    },

    rx: {
      good: ['¡Gran Scott!', '¡Peliculón!', 'Sayonara, baby', '¡Fuerza y honor!', '¡Yipi-ka-yei!', '¡De Oscar!', '¡Esto es Esparta!'],
      meh: ['Rebobina…', 'Déjà vu', 'Serie B…', 'Ya la vi', 'Pausa…', 'Día de la marmota'],
      bad: ['¡Houston!', '¡Gremlins!', 'Un día de furia', '¡No puedorrr!', '¡Tiburón!', 'Ya están aquí…', '¡Cortocircuito!'],
      funny: ['¡De peli!', '¡Al videoclub!', '¡Fistro!', 'Clip de VHS', '¡Para el Oscar!', '¡Hasta luego, Lucas!']
    },

    esp: {
      bocazas: ['¡Solo puede quedar uno, y somos nosotros!', '¡Volveremos! Y con más goles.', '¡Me encanta que los planes salgan bien!', '¡Que nos llamen los Cazafantasmas, que aquí asustamos nosotros!'],
      timido: ['Eh… ¿esto está grabando? Como la cinta de mi abuela…', 'Hasta aquí puedo leer… perdón.', 'Mi casa… teléfono… Perdón, son los nervios.'],
      harto: ['¿Esto es el Día de la Marmota? Siempre las mismas preguntas.', 'Llevo más ruedas de prensa que capítulos tiene una serie de sobremesa.', 'Sayonara, baby. Bueno, cuando acabe esto.']
    },

    portada: {
      gana: ['Me encanta que los planes salgan bien', 'El míster que susurraba a los periodistas', 'Solo podía quedar uno', 'Misión cumplida en la sala',
        'Dar cera, pulir titular', 'Vino, habló y se llevó la sala', 'Hasta el infinito y más allá', 'Que la sala te acompañe'],
      airoso: ['Salvado por la campana', 'Ni Rocky ni Apollo: combate nulo', 'Sobrevivió a la sala, que no es poco', 'Atrapado en el titular',
        'Medio expediente cerrado', 'La sala, en tablas'],
      pierde: ['Houston, tenemos un problema', 'La sala contraataca', 'Pesadilla en la sala de prensa', 'Necesitaba un micro más grande',
        'Ya estaban aquí', 'Solo en la sala… y sin argumentos'],
      papeles: ['Un día de furia', 'Sayonara, baby', 'Cortocircuito en la sala', 'Hasta la vista, sala', 'Furia en el plató']
    }
  }, DB.videoclub = DB.videoclub || {});
})();
