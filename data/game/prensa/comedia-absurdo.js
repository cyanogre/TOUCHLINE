/* TOUCHLINE — comedia del absurdo en la sala de prensa: tus frases con guiño por estilo, la réplica del periodista y sus repreguntas. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  add({
    // ---- Tus frases con guiño, por estilo. La primera frase (hasta el primer punto) es la que sale en el titular.
    // all: cualquier pregunta (no habla del resultado). win, draw, loss: solo si la pregunta va del partido.
    // ref: árbitro o derrota. pre: la previa de un partido grande ({rival}).
    di: {
      hum: {
        all: [
          'En este club soy el alce de la cabecera de Doctor en Alaska. Salgo al principio, me paseo por el pueblo y luego la serie va de otros.',
          'Aquí hago de Jack Burton: creo que la película va de mí, y no va. Yo conduzco el camión y digo frases buenísimas; las patadas voladoras las dan {ellos}.',
          'Aquí yo soy Nobita, no Doraemon. Quien llora y pide inventos soy yo; quienes sacan cosas del bolsillo son {ellos}.',
          'He cometido un enorme error. Aún no sé cuál, pero tengo la misma cara que el mago de Arrested Development, y él siempre acertaba.',
          'Mi sitio es la concha del apuntador. Desde ahí abajo soplo alguna frase; los aplausos y los ramos de flores son para {ellos}.',
          'Mi currículum cabe en el dorso de un billete de metro. Y sobra sitio para picarlo. Aquí de fútbol saben {ellos}; yo tomo notas.'
        ],
        loss: [
          'Hoy la culpa es mía, y la tengo compulsada. Original y dos copias, por si alguien del vestuario intenta quedarse con un trozo.',
          'Hoy se nos han visto los hilos, como a los platillos volantes de Plan 9. Y los hilos los cuelgo yo.'
        ],
        ref: ['Si el árbitro se ha equivocado, ya somos dos. Yo he tenido una semana para pensarlo; quien pita, medio segundo y un silbato.'],
        pre: ['He llamado al {rival} para pedirles que no nos marquen muchos. Es que el marcador del estadio es de cartón y quien cambia los números ya tiene una edad.']
      },
      pro: {
        all: [
          'He pedido que declaren a mis {jugadores} Bien de Interés Cultural. Así, para criticar{los}, hará falta un permiso de Patrimonio y un informe arqueológico.',
          'Las quejas sobre mis {jugadores}, por escrito y con póliza. Se entregan en ventanilla, de nueve a dos. La ventanilla soy yo, y hoy está cerrada por inventario.',
          'La defensa de este vestuario la llevo yo. No tengo la carrera, pero he visto todos los Perry Mason de la sobremesa y no he perdido ni un juicio.',
          'Para mi vestuario soy el coche fantástico. {Lo}s llevo, les hablo bajito desde el salpicadero y, si alguien se acerca con malas intenciones, turbo.',
          'Con {los} mí{o}s soy farmacia de guardia. Abro a cualquier hora, no hago preguntas y, si alguien viene a por {ellos}, le digo que de eso no nos queda.',
          'Mis {jugadores} son para enmarcar. Lo digo en serio: el lunes viene el de los marcos a tomarles medidas, y a quien no le guste, que no mire la pared.'
        ],
        loss: ['Hoy a mis {jugadores} se les pone el pijama y a la cama, como a Espinete. Que también tenía días malos, y en Barrio Sésamo nadie le montaba una rueda de prensa.'],
        ref: ['Si alguien tiene que pagar lo de hoy, que me pasen la factura a mí. Con IVA y en mano: a {los} {chavales} no les llega ni el recibo.'],
        pre: ['Si el {rival} quiere algo con alguien de mi vestuario, que pida cita. Conmigo. Tengo un hueco en marzo, a primera hora, y no se puede cambiar.']
      },
      dur: {
        all: [
          'He mandado un burofax a toda la plantilla. Certificado y con copia. Tres lo han firmado; el resto se ha escondido del cartero, y eso también lo apunto.',
          'En este vestuario hay dos tipos de {jugadores}. {Lo}s que corren y {los} que ahora mismo están delante de la tele, esperando a ver si {los} nombro.',
          'Mañana hay fase de bonus, como en Street Fighter. Cuenta atrás y un coche que destrozar a patadas. El coche es de alguien del vestuario, y no he dicho de quién.',
          'He puesto un buzón de sugerencias en el vestuario, y lo he soldado. Que sugieran lo que quieran: yo ya he decidido.',
          'Aquí no exime de entrenar ni una boda: artículo cuarto del reglamento interno. Lo tienen plastificado en la taquilla y no lo ha leído nadie. El lunes, examen.',
          'He requisado las consolas y una recreativa entera. Estaba en la sala de fisios, enchufada, y nadie sabe cómo subió por la escalera. Yo sí lo sé.'
        ],
        draw: ['Un punto es la tercera parte de una victoria. Mañana entrenamos las otras dos partes, y no son las bonitas.'],
        loss: [
          'Hoy alguno ha jugado en modo demostración. Como las recreativas cuando nadie echa monedas: se mueven sin ganas y de vez en cuando se chocan con una pared.',
          'Hoy hemos corrido como en Los vigilantes de la playa. Mucha melena al viento y todo a cámara lenta. Mañana se entrena sin música.'
        ],
        ref: ['Si el árbitro decide un partido, es que se lo hemos dejado a mano. Como las llaves del coche en el recibidor. Mañana lo entrenamos, y es un ejercicio muy aburrido.']
      },
      pol: {
        all: [
          'Tengo una directiva cuatro, como Robocop. No me deja hablar mal de los que mandan, así que no hablo. Me limito a mirar al palco muy fijamente.',
          '¿Qué ha hecho la directiva por nosotros? Aparte del césped, las duchas, el autobús y las nóminas. Aparte de eso, ¿qué?',
          'Esa pregunta viene con membrete del palco. Se le ve el sello por detrás, aunque usted la haya leído con mucha naturalidad.',
          'Quien hace el calendario nos tiene manía, y la prueba es el calendario. Lo he mirado a contraluz y febrero tiene treinta días. El treinta jugamos nosotros, a las cuatro de la tarde.',
          'Ese titular ya venía escrito de casa. Lo veo desde aquí, en su libreta, y leo al revés desde que trabajé en una ventanilla.',
          'Yo no acuso a nadie; acusa mi dedo índice, que va por libre. Ahora mismo, por ejemplo, está apuntando a la Federación, que queda lejísimos. Tiene muy buena vista.'
        ],
        ref: [
          'Me he puesto las gafas de Están vivos para mirar al árbitro. En la espalda, donde va el número, ponía OBEDECE. Yo no digo nada; lo dicen las gafas.',
          'El árbitro corría como si viniera del Ministerio de Andares Tontos. Y pitaba igual. Que lo revise quien tenga que revisarlo, que en ese ministerio hay ventanilla.'
        ],
        pre: [
          'He prohibido a la plantilla aceptar comida del {rival}. He visto Troll 2 y sé cómo acaban esas invitaciones: el equipo entero convertido en macetas.',
          'El {rival} pelea como un granjero. Y antes de que me contesten lo de la vaca, que sepan que me he pasado Monkey Island dos veces.'
        ]
      },
      tec: {
        all: [
          'Presionamos como los fantasmas del Comecocos. Uno persigue, otro corta el paso, otro adivina y el naranja va a su aire. El naranja ya sabe quién es.',
          'Lo he explicado como Coco en Barrio Sésamo: cerca, lejos, cerca, lejos. Al tercer cerca, el central contrario ya no sabe dónde está. Yo tampoco, pero yo tengo la pizarra.',
          'Jugamos con un 4-4-2, que suma diez, y con el portero, once. Parece una tontería, pero hay quien sale con un 4-4-3 y luego no entiende por qué le pitan.',
          'En mi pizarra, uno más uno son siete. Como en la canción de Los Serrano: desde fuera parece un error; desde dentro se llama superioridad numérica.',
          'Jugamos con la WM puesta del revés, que es una MW. La saqué de un manual de 1934 comprado en el Rastro, sin tapas, así que no sé cómo acaba.',
          'Atacamos en círculo, y de un círculo, por definición, no se sale. El martes probamos con un rombo, que tiene esquinas.'
        ],
        win: ['Hemos ido de oca a oca y tirábamos porque nos tocaba. Al {rival} le ha tocado el pozo, y del pozo no se sale hasta que cae otro.'],
        loss: ['La Nada de La historia interminable se nos ha comido el centro del campo. En la pizarra, donde estaba el mediocentro, ahora hay un hueco blanco. Hay que repoblarlo antes del martes.'],
        ref: ['He hecho un esquema del árbitro con cartulina y gomets. Los gomets rojos son las decisiones que nos han perjudicado. Me he quedado sin gomets rojos.'],
        pre: ['Les he explicado al {rival} con vacas de juguete. Estas son pequeñas; aquellas están lejos. Parece fácil, pero nos ha llevado toda la semana.']
      },
      amb: {
        all: [
          'Ya he encargado el autobús descapotable para la rúa. De momento está aparcado en mi calle y los vecinos se quejan, pero en junio me pedirán perdón.',
          'He apalabrado la charanga para mayo. Con señal y todo, así que ya no queda más remedio que ganarlo todo.',
          'Llegaremos a todo, aunque sea por lo del meridiano, como Willy Fog. Él creyó que había perdido la apuesta y resulta que le sobraba un día. Pues eso, pero con trofeo.',
          'Este año vamos a ser el hipopótamo del Tragabolas. Boca abierta, mucho ruido y todas las bolas para nosotros.',
          'Este equipo va a ser como Mazinger Z. Ya tenemos el laboratorio y la piscina; solo falta que la piscina se abra, y se va a abrir.'
        ],
        win: ['Otros tres puntos a la hucha del cerdito. En mayo la rompemos, y ya hay quien la ha agitado y dice que suena a algo más que calderilla.'],
        loss: ['Esto es el final de capítulo en el que gana el malo. En los dibujos de los sábados, el siguiente siempre lo ganaban los buenos. Y los buenos somos nosotros.'],
        ref: ['Para quitarnos la temporada harían falta treinta árbitros de acuerdo. Y esos no se ponen de acuerdo ni para la cena de Navidad. Vamos a por todo.'],
        pre: ['Como a los galos de Astérix, solo nos da miedo que se nos caiga el cielo encima. Y he mirado el parte: despejado. Que se vaya preparando el {rival}.']
      },
      hu: {
        all: [
          'Esta es la respuesta más audaz para la sala más inteligente. Lo decía de sí misma La Codorniz, y mi abuelo se lo creyó durante treinta años.',
          'Deme tres vocales y seis consonantes. A ver si sale una respuesta de nueve letras; la que tengo es de cuatro y en horario infantil no se puede.',
          'Quiero saludar a mi primo de Teruel, que me lee los labios. Ve las ruedas de prensa sin volumen. Primo: diga lo que diga mi boca, no es lo que parece.',
          'Si alguien ha perdido un walkman con una cinta de Los Pecos, lo tengo yo. Desde 1983. Le he dado la vuelta unas cuatro mil veces y ya me sé hasta el silencio del final.',
          'Mi abuelo paró un penalti con la boina en 1952. No tiene nada que ver con su pregunta, pero en mi familia lo contamos siempre que hay un micrófono cerca.',
          'La respuesta la tiene en el teletexto, página 888. Ahí salen subtitulados todos mis pensamientos, con un poco de retraso y en letras amarillas.'
        ],
        win: ['Este partido lo grabo encima de la boda de mi prima. Por la parte del vals, que no la veía nadie.'],
        loss: ['Esto no es una derrota: es el episodio piloto. Los pilotos siempre salen raros, y luego a la serie le cambian medio reparto.'],
        ref: ['Al árbitro le he regalado un Tamagotchi. Para que aprenda que solo se pita cuando pasa algo de verdad.'],
        pre: ['He estudiado al {rival} con un vídeo de las fiestas de su pueblo. Salía su central bailando los pajaritos y ya sé hacia qué lado se cae.']
      },
      eva: {
        all: [
          'Eso se habla en la máquina del café, que es donde se decide todo aquí. Y ahora mismo está estropeada, así que no se decide nada.',
          'Le voy a contestar como en Seinfeld: con una respuesta sobre nada. Dura veintidós minutos y al final nadie ha aprendido nada.',
          'De mis dos respuestas, una siempre miente y la otra siempre dice la verdad. Como los guardianes de Dentro del laberinto. Puede hacerme una sola pregunta.',
          'Esa pregunta la contesta mi gestoría, los jueves y con cita previa. Y este jueves es puente.',
          'Dos semanas, dos semanas, dos semanas. Así contestaba la señora de la aduana de Desafío total cuando se le estropeaba la cara. Hoy me identifico mucho.',
          'No intente ajustar su televisor. Nosotros controlamos la imagen y el sonido, y ahora mismo hemos decidido que no.',
          'Esta semana me he tragado el Pequeño libro de la calma. Como Manny en Black Books. Ahora solo me salen proverbios: las hojas caen, el río no pregunta y yo tampoco contesto.',
          'Esto, si se lo explico, lo estropeo. Pasó con Los inmortales II: explicaron de dónde venían y todavía no se lo ha perdonado nadie.'
        ]
      }
    },

    // ---- Lo que dice el periodista cuando ya sabe cómo queda su titular (vale para cualquier pregunta y periodista).
    // tuyo: le has ganado el titular. medias: a medias. ellos: no lo has movido. mal: has dicho algo que le repatea.
    replica: {
      tuyo: [
        'Titular suyo. En cuarenta años de oficio solo me había pasado una vez, con un señor que vendía enciclopedias.',
        'Se lo compro. Se lo pago en pesetas, que en mi periódico el cambio de moneda todavía está en estudio.',
        'Suyo. Lo mando a la redacción por fax, que es el único aparato que todavía nos tiene respeto.',
        'Me rindo. Lo guardo en la carpeta de frases buenas, que hasta hoy solo tenía un recibo de la luz.',
        'Gana usted. Mañana sale en portada, encima del crucigrama, que es la parte que se lee de verdad.',
        'Me lo llevo como una cinta del videoclub: con cariño y sin ninguna intención de rebobinarla.',
        'Titular suyo. Le apunto en la agenda de teléfonos, entre el fontanero y un tal Paco que no sé quién es.',
        'Me lo ha ganado. Mi director lo va a enmarcar, y lo último que enmarcó fue una quiniela de catorce.',
        'Se lo concedo. Lo escribo con la pluma buena, la que me regalaron en 1987 y solo sale de casa para esto.',
        'Esto va a portada. La que traía preparada va a envolver bocadillos, que también es un oficio digno.'
      ],
      medias: [
        'A medias. Como el cacao en la leche fría: se ha disuelto lo justo y abajo quedan grumos.',
        'Se lo doy a medias. Como los cromos repetidos: algo valen, pero el álbum no se completa.',
        'Media frase para usted. La otra media se la ha llevado el aire acondicionado, que aquí sopla de lado.',
        'Me lo llevo, pero en la cara B de la cinta, que es donde van las que hay que escuchar dos veces.',
        'Lo publico a doble columna: en una, lo que ha dicho; en la otra, lo que he entendido yo.',
        'Ni para usted ni para mí. Se queda a medias, como el puzle de mil piezas del salón de mi tía.',
        'Le doy la mitad. La otra mitad la guardo en la nevera, por si mañana la necesito.',
        'Lo apunto a lápiz. Si el lunes sigue pensando lo mismo, lo paso a bolígrafo.',
        'A medias, que en este oficio ya es mucho. Mi primer titular entero lo saqué en 1991 y era de una tómbola.',
        'Medio titular. Va a la sección de breves, que es donde ponemos lo que nos ha gustado un poco.'
      ],
      ellos: [
        'Gracias. El titular se queda como venía; lo había escrito mi suegra y no quiero problemas.',
        'Lo tenía previsto. Traigo un titular para cada respuesta posible, en fichas, ordenadas por colores.',
        'Anotado. No cambia nada, pero lo anoto, que me pagan por línea.',
        'Respetable. Mi titular también lo es, y además ya está en la rotativa, que no tiene marcha atrás.',
        'Mi titular está escrito desde antes de que usted naciera, y usted ya tiene una edad.',
        'Muy interesante. Lo pongo en la página de pasatiempos, entre el jeroglífico y las siete diferencias.',
        'El titular no se mueve. Está atornillado al periódico desde las seis de la mañana.',
        'Tomo nota, por educación. El titular lo traía escrito a máquina y con papel de calco: hay dos copias.',
        'Bien dicho. No cambia nada, pero se lo contaré a mis nietos: les encantan las historias sin final.',
        'Entendido. Mi titular se queda; es de los de antes, de los que no encogen al lavarlos.'
      ],
      mal: [
        'Esto lo voy a escribir con mayúsculas. Todas. Hasta las que no hacen falta.',
        'Le acabo de tachar de mi lista de felicitaciones de Navidad, y era una lista muy corta.',
        'Lo apunto en la libreta negra. La tengo desde 1989 y le quedan tres hojas; una ya es suya.',
        'Esto va a la portada. A la del periódico y a la de mi memoria, que es peor y no admite fe de erratas.',
        'Anotado. Mañana sale a cinco columnas y en negrita, que en mi periódico la negrita es una amenaza.',
        'Se lo diré a mi madre, que no se pierde un partido y no ha perdonado nada desde el Mundial del 82.',
        'Lo publico tal cual, con la foto de su orla. La del flequillo.',
        'Tomo nota con el bolígrafo rojo. El azul es para la gente que me cae bien, y ya no le toca.',
        'Esa frase la voy a leer en voz alta en la jubilación del jefe de deportes. Dos veces, y con pausas.',
        'Lo pongo tal cual. Mi abogado dice que no hace falta adornarlo, que se condena solo.'
      ]
    },

    // ---- La repregunta, según el estilo con el que contestaste. Cada una acaba con la misma pregunta de siempre.
    insiste: {
      eva: [
        'Perdone, ya me iba, pero una última cosa, como el teniente Colombo. Insisto, míster: ¿no va a contestar a la pregunta?',
        'Tengo toda la tarde, un termo de caldo y el coche en zona azul hasta las nueve. Insisto, míster: ¿no va a contestar a la pregunta?',
        'Mi director me paga por palabra, y con esto no me llega ni para el café. Insisto, míster: ¿no va a contestar a la pregunta?',
        'Se la vuelvo a dejar en la mesa, al lado del vaso de agua, por si le entra sed. Insisto, míster: ¿no va a contestar a la pregunta?',
        'El compañero de la radio tampoco lo ha entendido, y eso que lleva antena. Insisto, míster: ¿no va a contestar a la pregunta?'
      ],
      pol: [
        'Para que conste en acta, y el acta la llevo aquí, en papel cebolla. ¿Está acusando directamente al árbitro?',
        'Se lo pregunto en nombre de los lectores, de mi director y de un señor de Albacete que me escribe cada lunes. ¿Está acusando directamente al árbitro?',
        'Se lo pregunto despacio, como en los dictados del colegio, con sus tildes y todo. ¿Está acusando directamente al árbitro?',
        'El abogado del periódico solo se despierta con esta pregunta, y ya se ha despertado. ¿Está acusando directamente al árbitro?',
        'He puesto pilas nuevas en la grabadora, que las viejas se asustan. ¿Está acusando directamente al árbitro?'
      ],
      dur: [
        'He visto tres cabezas asomarse a la puerta del vestuario al oír eso. ¿Está diciendo que alguno no tiene nivel para este equipo?',
        'Se lo traduzco a mis lectores, que me leen en el autobús y se marean con los matices. ¿Está diciendo que alguno no tiene nivel para este equipo?',
        'En el periódico llevamos una lista desde 1979 y nos falta un renglón para cerrarla. ¿Está diciendo que alguno no tiene nivel para este equipo?',
        'Con todo el respeto, y con la lista de convocados en la mano, por si acaso. ¿Está diciendo que alguno no tiene nivel para este equipo?',
        'Lo pregunto con la voz que usaba mi profesor de gimnasia para leer las notas. ¿Está diciendo que alguno no tiene nivel para este equipo?'
      ],
      amb: [
        'Lo apunto en el calendario de la cocina, al lado del dentista. ¿Y si no lo consigue? ¿Se iría?',
        'Mi abuela prometió dejar el bingo en 1986 y todavía lleva el rotulador en el bolso. ¿Y si no lo consigue? ¿Se iría?',
        'Tengo aquí esa misma promesa de tres místeres anteriores, con una letra muy parecida. ¿Y si no lo consigue? ¿Se iría?',
        'Los finales felices están muy bien, pero mi periódico vive de la escena de después de los créditos. ¿Y si no lo consigue? ¿Se iría?',
        'Se lo pregunto ahora, que en mayo se forma mucha cola. ¿Y si no lo consigue? ¿Se iría?'
      ],
      pro: [
        'Mi madre también me defendía siempre, y míreme: periodista. ¿Aunque haya fallado? ¿No es demasiado blando con los suyos?',
        'En la redacción le llaman la manta zamorana, y no lo dicen del todo como un piropo. ¿Aunque haya fallado? ¿No es demasiado blando con los suyos?',
        'Usted les pone el abrigo antes de que haga frío y la bufanda antes de que llegue el invierno. ¿Aunque haya fallado? ¿No es demasiado blando con los suyos?',
        'A este paso les va a hacer usted los deberes y a firmarles las notas. ¿Aunque haya fallado? ¿No es demasiado blando con los suyos?'
      ],
      hum: [
        'Se lo pregunto con cariño, como se le pregunta a un flan si se va a sostener. ¿No le preocupa parecer débil ante el vestuario?',
        'Tanta humildad en una sala tan pequeña no es sana, que hay poca ventilación. ¿No le preocupa parecer débil ante el vestuario?',
        'En mi época no pedía perdón nadie, ni a la máquina de tabaco cuando se tragaba las monedas. ¿No le preocupa parecer débil ante el vestuario?',
        'Hay quien dice que la humildad es una virtud, y hay quien trabaja en mi periódico. ¿No le preocupa parecer débil ante el vestuario?',
        'Ahí dentro hay quien lee estas cosas en voz alta, y poniendo voces. ¿No le preocupa parecer débil ante el vestuario?'
      ],
      tec: [
        'Mis lectores no tienen pizarra; tienen un hule de cuadros y un salero. Eso suena a excusa de pizarra. ¿Y la actitud?',
        'He intentado copiar las flechas y me ha salido un pez. Eso suena a excusa de pizarra. ¿Y la actitud?',
        'Mi periódico no publica flechas desde lo del mapa del tiempo de 1988, que acabó en los juzgados. Eso suena a excusa de pizarra. ¿Y la actitud?',
        'Con todo el respeto a la tiza. Eso suena a excusa de pizarra. ¿Y la actitud?',
        'He pedido a la redacción un experto en pizarras y me han mandado al de la autoescuela. Eso suena a excusa de pizarra. ¿Y la actitud?'
      ],
      hu: [
        'Me he reído por dentro, que es como nos reímos en el periódico. ¿Le parece momento para bromas?',
        'En esta sala se rio alguien en 1992 y todavía estamos rellenando el parte. ¿Le parece momento para bromas?',
        'Ese chiste lo contaba mi tío en las bodas, entre el marisco y el cordero. ¿Le parece momento para bromas?',
        'El compañero de la radio se ha reído y ya le he dado un pellizco. ¿Le parece momento para bromas?',
        'Mi director me tiene prohibido reírme en horario laboral desde que cerró el videoclub de abajo, así que se lo pregunto muy en serio. ¿Le parece momento para bromas?'
      ]
    }
  }, DB.videoclub = DB.videoclub || {});
})();
