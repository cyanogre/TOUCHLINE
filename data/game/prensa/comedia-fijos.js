/* TOUCHLINE — los fijos de la sala de prensa: periodistas recurrentes con un running gag que avanza un paso cada vez que preguntan, y lo que se le escapa a quien te acompaña. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  add({
    // fijos: n nombre, m medio ('' en el del rival), t tipo, f 1 si es mujer, nota (no sale en el juego),
    //   gag    un paso por aparición, en orden; va delante de la pregunta normal (que puede ser de cualquier tema)
    //   luego  sueltas al azar cuando el arco ya ha terminado
    //   replica lo que dice tras tu respuesta, según cómo sale el titular (tuyo, medias, ellos) o si ha ido mal (mal)
    // Cruces entre arcos: Encarna y Dámaso (la cinta de Diane), Asunción con Desiderio, Teodora y Quina, Lola con Quina,
    // Ginés con Encarna.
    fijos: [
      {
        n: 'Quina Mallorquí', m: 'La Gaceta Paralela', t: 'sensa', f: 1,
        nota: 'Viene de otra línea temporal y no encuentra el camino de vuelta (Sliders y la «línea temporal más oscura» de Community); compara esta sala con la de su universo.',
        gag: [
          'Vengo de otra línea temporal: en la mía el césped es azul y usted da las ruedas de prensa con capa, y le queda muy bien. Pero a lo que iba.',
          'Sigo sin encontrar el camino de vuelta a mi universo; lo único igual que allí es la máquina de café de esta sala, que también se traga las monedas. Le pregunto.',
          'Ya sé dónde se partió el universo: en un sorteo de campo de 1991 la moneda cayó de canto, y de ahí salieron seis líneas temporales. Esta es la quinta.',
          'En otra línea temporal ya le he hecho esta misma pregunta y usted contestó de maravilla; se lo digo sin ánimo de meter presión.',
          'Malas noticias: he hecho cuentas y esta es la línea temporal más oscura, así que me he puesto la perilla de fieltro, que es el protocolo. A lo que iba.',
          'Me escribe mi yo de la otra línea temporal: allí ganan siempre, pero el café es imbebible y usted ha dejado la capa; no sé qué es peor. Le pregunto.',
          'Me quito la perilla: he visto la línea temporal más oscura de verdad y allí no hay ruedas de prensa, solo un impreso del Instituto del Tópico. Me quedo aquí.'
        ],
        luego: [
          'Desde que me quedé en esta línea temporal duermo mejor; echo de menos el césped azul, pero se me pasa. Le pregunto.',
          'Mi yo de la otra línea me felicita las fiestas: dice que allí usted ha vuelto a la capa y que le va estupendamente. A lo mío.',
          'Guardo la perilla de fieltro en el cajón, por si acaso; en este oficio todo se oscurece en una semana. Vuelvo al fútbol.',
          'Hoy los focos han parpadeado raro; si desaparezco a media pregunta, termínela usted, que se la sabe.',
          'Llevo en el bolsillo la moneda que cayó de canto en 1991 y no la lanzo, no vaya a ser. Pero a lo que iba.'
        ],
        replica: {
          tuyo: ['En ninguna de las seis líneas temporales le había oído esa. Me la llevo.', 'Esa frase va a salir igual en todos los universos.', 'Ni con capa lo habría dicho mejor.'],
          medias: ['En mi línea temporal lo dijo un poco mejor. Pero vale.', 'Ni para usted ni para mí: de canto, como la moneda de 1991.'],
          ellos: ['Lo sabía: en todas las líneas temporales acaba contestando lo mismo.', 'Titular cerrado. Esto ya ha pasado en tres universos y salió igual.'],
          mal: ['Ahora mismo, en otra línea temporal, otra yo está igual de ofendida.', 'Eso no lo diría ni su versión con capa.']
        }
      },
      {
        n: 'Dámaso Cupertino', m: 'El Correo de los Picos', t: 'serio',
        nota: 'Le dicta notas a una tal Diane, como el agente Cooper de Twin Peaks, y lleva once años sin saber si alguien las escucha.',
        gag: [
          'Diane, son las nueve y cuarto, sala de prensa de {club}: el café es negro como una noche sin luna y sabe exactamente a eso. Perdón, míster, era para Diane.',
          'Diane, nota para el expediente: en la grada hay un búho con bufanda que no ha faltado a un partido desde octubre. Los búhos no son lo que parecen.',
          'Diane, cada vez que digo tu nombre se acopla el micro de esta sala; lo dejo anotado como fenómeno sin explicar. Disculpe, míster, sigo.',
          'Diane, once años dejándote cintas en el buzón de esta sala y ni una respuesta, lo que en periodismo equivale a que no lo desmientes. Perdón, míster.',
          'Diane, Encarna Calabuig me ha cambiado tu dirección por mi grabadora, así que ya no te grabo: te hablo al aire, a ver si llega. Disculpe, míster.',
          'Diane, tu dirección era la cabina de sonido de esta sala: eres la técnica y llevas once años oyéndome por los cascos, lo que explica los acoples. Le pregunto.',
          'Diane me ha dejado por fin una cinta, y solo dice: «El búho de la bufanda es mi tío». Todo encaja, míster; le pregunto.',
          'Diane me ha pedido que, cuando le hable, mire a la cabina; si hoy pregunto mirando hacia allí, míster, no es nada personal.'
        ],
        luego: [
          'Diane, hoy me has subido el volumen del micro; en nuestro idioma eso es casi un abrazo. Perdón, míster: le pregunto.',
          'Diane, nota: el café sigue negro como una noche sin luna, pero ahora lo tomamos de dos en dos. Disculpe, míster.',
          'Diane, tu tío el búho ha renovado el abono y me ha saludado con la bufanda; lo dejo anotado. Perdón, míster, sigo.',
          'Diane, me han regalado una grabadora nueva y no sé para qué, si ya te tengo en la cabina. Perdón, míster: a lo que iba.',
          'Diane, si se acopla el micro durante esta pregunta, lo tomaré como una opinión. Disculpe, míster.'
        ],
        replica: {
          tuyo: ['Diane, apunta eso tal cual: palabra por palabra.', 'Diane, por fin una respuesta que no necesita café.', 'Ni una palabra de sobra. Esta noche la transcribo.'],
          medias: ['Diane: buena respuesta, pero sin tarta de cerezas.', 'Diane: media respuesta. La otra media, en la cinta siguiente.'],
          ellos: ['Diane, el titular sale como lo traía. A veces un café es solo un café.', 'Diane, nota: el míster no ha querido salirse del guion. Yo tampoco.'],
          mal: ['Diane, borra esto. Bueno, no lo borres: guárdalo en la caja de abajo.', 'Diane, ni el micro se ha acoplado. Ni el micro quería oír eso.']
        }
      },
      {
        n: 'Asunción Tópez', m: 'Boletín Oficial del Tópico', t: 'serio', f: 1,
        nota: 'Inspectora del Instituto Nacional del Tópico: comprueba al pie de la letra que los tópicos del fútbol se cumplen, con impresos por triplicado (burocracia a lo Brazil).',
        gag: [
          'Vengo del Instituto Nacional del Tópico a comprobar que el fútbol sigue siendo así; lo es, de modo que firmo el acta por triplicado y le pregunto.',
          'Hemos medido su último partido y duró más de noventa minutos, lo cual no figura en el tópico: abrimos expediente al descuento, impreso 27B/6. Sigo.',
          'Hoy inspecciono «no hay rival pequeño»: he medido a todos los equipos de la liga y el más bajito da un metro sesenta y ocho de media. El tópico se sostiene.',
          'Comprobado «partido a partido»: se juegan de uno en uno, salvo un jueves de 1987 en que coincidieron dos y aún estamos con el papeleo. Pregunto.',
          'Un ciudadano ha presentado una instancia preguntando qué es exactamente «así» en «el fútbol es así», y en el Instituto nadie lo sabe. Pero a lo que iba.',
          'Me han trasladado al departamento de «el fútbol es así»: es el más grande del Instituto y el único que no tiene ni una definición. Le pregunto.',
          'Hemos homologado la pancarta de una colega, «Abajo con este tipo de cosas»: ya es tópico oficial y ella está que trina. A lo mío.',
          'El Instituto del Tópico ha cerrado: un informe concluye que el fútbol ya no es así, sino de otra manera, y nadie sabe de cuál. Ahora pregunto por libre.'
        ],
        luego: [
          'Desde que cerró el Instituto sigo midiendo los partidos por costumbre; el último duró noventa y cuatro minutos y un suspiro. Le pregunto.',
          'Me queda un sello del Instituto y lo uso en casa: la lista de la compra me sale homologada. Pero a lo que iba.',
          'Sigo sin saber qué es «así»: lo he buscado en tres diccionarios y en el manual de la lavadora. Pregunto.',
          'Hoy alguien ha dicho «esto es fútbol» y he sacado el impreso sin querer; perdón, son los reflejos. A lo mío.',
          'Me ofrecieron inspeccionar «la Copa es otra competición» y dije que no, que eso ya lo sabe todo el mundo y no da trabajo. Le pregunto.'
        ],
        replica: {
          tuyo: ['Respuesta homologada. Va al acta sin enmiendas.', 'Conforme. Sello, firma y fecha.', 'Esto no es ningún tópico. Abro carpeta nueva.'],
          medias: ['Se admite a trámite, con reparos.', 'Le falta una póliza, pero pasa.'],
          ellos: ['Se ajusta al tópico. Archivado.', 'Lo previsto. El fútbol, por lo visto, sigue siendo así.'],
          mal: ['Esto no figura en ningún impreso. Lo cual es grave.', 'Se abre expediente. Por triplicado.']
        }
      },
      {
        n: 'Desiderio Humo', m: 'Radio Escotilla', t: 'sensa',
        nota: 'Cada 108 minutos baja al sótano del estadio a meter unos números en un ordenador viejo, y acaba convencido de que de ahí sale el descuento de los partidos (Perdidos).',
        gag: [
          'Seré breve, que cada 108 minutos tengo que bajar al sótano del estadio a meter unos números en un ordenador viejo, y no sé por qué. A lo que iba.',
          'Los números que meto en el ordenador del sótano son 4, 8, 15, 16, 23 y 42; suena un pitido y subo. Hoy me ha tocado en pleno descuento, así que voy rápido.',
          'En el sótano hay una cinta de orientación: un señor con bata dice que el botón es «muy importante para el fútbol», y ahí se corta. Le pregunto.',
          'Ya sé lo que hace el ordenador del sótano: cada vez que meto los números, el árbitro de turno añade cuatro minutos de descuento. Eso lo explica todo.',
          'La semana pasada no bajé al sótano y el descuento fue de ocho minutos, luego de quince y luego de dieciséis, así que he vuelto a bajar. Sigo.',
          'El Instituto del Tópico ha abierto expediente al descuento y a mí ni me han llamado a declarar, cuando sé de dónde sale: de mi dedo. A lo mío.',
          'Le he dejado el botón del sótano a un becario de la radio y me he cogido vacaciones; si el domingo hay 42 minutos de descuento, ha sido él. Pregunto.',
          'Desde que dejé el botón todo va normal, los descuentos son de tres minutos y no lo soporto. Tenemos que volver al sótano, míster, tenemos que volver.'
        ],
        luego: [
          'He vuelto al sótano: el becario metía los números en orden alfabético y hubo un descuento que acabó el lunes. Ya está arreglado; pregunto.',
          'Hoy he subido del sótano con un oso polar de peluche que ayer no estaba; no voy a hacer preguntas, solo la mía.',
          'Si el próximo descuento es de cuatro minutos, que nadie me mire, que esa tarde libro. A lo mío.',
          'En el sótano he encontrado una segunda escotilla y no pienso abrirla hasta final de temporada. Pero a lo que iba.',
          'Mi reloj sigue pitando cada 108 minutos; si pita, usted siga hablando, que yo bajo y subo en un momento.'
        ],
        replica: {
          tuyo: ['Eso lo apunto junto a los números. Es así de importante.', 'Gran respuesta, y sin mirar el reloj.'],
          medias: ['Ni sí ni no. Como el pitido del ordenador.', 'Me vale. Me falta un número, pero me vale.'],
          ellos: ['Lo sabía. Todo está conectado.', 'Lo que yo decía. Y esto no lo controla ni el sótano.'],
          mal: ['Se lo voy a contar al ordenador. Y el ordenador no olvida.', 'Esa respuesta suma cuatro minutos de descuento. En contra.']
        }
      },
      {
        n: 'Teodora Crili', m: '', t: 'rival', f: 1,
        nota: 'Corresponsal del equipo que toque, siempre con la misma pancarta casera («Abajo con este tipo de cosas», de Father Ted), que no dice contra qué protesta.',
        gag: [
          'Traigo pancarta, como siempre que vengo: «Abajo con este tipo de cosas», que no dice cuáles y así me sirve para toda la temporada. A lo que iba.',
          'Cada semana cubro a un rival distinto, pero la pancarta es la misma, porque las cosas contra las que protesto, también. Le pregunto.',
          'Me han pedido que concrete la pancarta y he añadido debajo, en pequeño, «y similares»; esto se está poniendo serio. Pregunto.',
          'La afición de {club} me ha copiado la pancarta y la cuelga en su fondo, y ya no sé si protesto contra ustedes o con ustedes. Pero a lo que iba.',
          'He firmado con su fondo que la pancarta es suya los días pares y mía los impares, en lo que ya llaman el primer tratado de paz de la liga. Sigo.',
          'El Instituto del Tópico me ha homologado la pancarta: «este tipo de cosas» ya es tópico oficial, con sello y todo, y me han quitado la gracia. A lo mío.',
          'Pancarta nueva: «Cuidado ahora», que es más conciliadora; o me hago mayor o ustedes me caen mejor, y no pienso decir cuál. Le pregunto.'
        ],
        luego: [
          'Sigo con «Cuidado ahora», aunque hay días que la llevo del revés para acordarme de quién era. Le pregunto.',
          'Hoy la pancarta está en el tinte; protesto de memoria, que también cuenta. A lo mío.',
          'Su fondo sigue colgando mi primera pancarta y me paga los derechos en bocadillos, lo cual me parece justo. Pregunto.',
          'He empezado la pancarta de la temporada que viene, pero de momento solo pone «Abajo»; ya veremos qué. Sigo.',
          'Me han ofrecido cubrir a su club y he dicho que no: sin un rival enfrente, la pancarta no tiene sentido. Le pregunto.'
        ],
        replica: {
          tuyo: ['Con eso no puedo hacer pancarta. Y lo digo como un elogio.', 'Bien contestado. No se lo pienso contar a mi redacción.'],
          medias: ['Medio titular. Media pancarta.', 'Ni abajo ni arriba: a media asta.'],
          ellos: ['Pues abajo con este tipo de respuestas.', 'Ya lo traía escrito. En cartón, además.'],
          mal: ['Esto va a la pancarta. En letras grandes.', 'Me lo apunto para la pancarta de la vuelta.']
        }
      },
      {
        n: 'Encarna Calabuig', m: 'Antena Rellano', t: 'sensa', f: 1,
        nota: 'En 1984 cambió en un concurso un apartamento en Torrevieja por un sobre y le tocó la calabaza (la Ruperta del Un, dos, tres); desde entonces cambia cosas a más para recuperarlo.',
        gag: [
          'En 1984 cambié en un concurso un apartamento en Torrevieja por un sobre y me tocó una calabaza; desde entonces la voy cambiando por cosas mejores. A lo que iba.',
          'Ya he cambiado la calabaza del concurso por un póster de {club} firmado en 1987, y el póster por un abono de tribuna: voy subiendo. Le pregunto.',
          'Sigo cambiando: el abono, por una caja de casetes; una venía grabada, con un señor que le habla a una tal Diane, y esa no la suelto todavía. Sigo.',
          'Ya sé quién es la Diane de la cinta, que yo lo sé todo, y le he cambiado su dirección al de El Correo de los Picos por su grabadora. Pregunto.',
          'La grabadora, por una moto; la moto, por una caravana, y la caravana, por un apartamento en Torrevieja con vistas a otro apartamento. Ya casi.',
          'Vuelvo a tener un apartamento en Torrevieja, y me ofrecen cambiarlo por un sobre cerrado; me tiemblan las manos como en 1984. Pero a lo que iba.',
          'He cogido el sobre, claro: era una calabaza, se llama Ruperta y la tengo en el salón, y mire, me ha alegrado verla. Le pregunto.'
        ],
        luego: [
          'Ruperta está bien, gracias; ya no la cambio por nada, aunque esta mañana me han ofrecido un tresillo y he dudado. Le pregunto.',
          'Me han invitado a otro concurso y he ido con la calabaza en brazos, por si había que hacer cambios. Pero a lo que iba.',
          'En el barrio me traen cosas para cambiar y les digo que lo he dejado, que ahora solo pregunto. Y pregunto.',
          'Si algún día le ofrecen un sobre en vez de un fichaje, cójalo: a mí me salió calabaza, pero era mía. A lo mío.',
          'Me escriben de Torrevieja: el que se quedó el apartamento lo ha cambiado por un barco, y el del barco, por un sobre. Ya verá lo que había.'
        ],
        replica: {
          tuyo: ['Esa frase no la cambio por nada. Ni por un apartamento.', 'Me la quedo, y esta no va a ningún sobre.'],
          medias: ['Ni calabaza ni apartamento: un tresillo. Que no está mal.', 'Medio titular. Lo guardo, que siempre se puede cambiar por algo.'],
          ellos: ['Lo que traía. A veces lo que hay en el sobre es lo que hay.', 'Me quedo con lo mío, que para cambiar ya tuve bastante.'],
          mal: ['Eso, a la calabaza.', 'Eso no me lo cambia nadie. Ni en Torrevieja.']
        }
      },
      {
        n: 'Lola Solitario', m: 'El Pasatiempo Deportivo', t: 'local', f: 1,
        nota: 'Vive como en un librojuego de los de «Elige tu propia aventura»: dice en qué página está y lleva media vida esquivando la 112, la del final malo.',
        gag: [
          'Yo vivo como en los librojuegos: si hoy le pregunto, paso a la página 34, y si me hubiera quedado en casa, a la 112. Estoy en la 34.',
          'La 112 es la página del final malo; no sé qué pasa en ella, pero todos los caminos tiran hacia allí y yo los esquivo con mucho cuidado. Le pregunto.',
          'Esta mañana tenía que elegir entre venir o desayunar; he venido, página 58, y el desayuno se ha quedado en otra rama del libro. A lo que iba.',
          'He descubierto que usted también vive en un librojuego: cada vez que contesta, elige entre unas cartas, que yo lo he visto. Pero a lo que iba.',
          'Confesión: desde 1987 hago trampa y dejo un dedo en la página anterior, por si acaso; ya tengo nueve metidos y escribo con el que me queda. Pregunto.',
          'Una compañera de La Gaceta Paralela dice que lo mío no son páginas, sino líneas temporales; le he dicho que pase a la 112. A lo mío.',
          'He sacado los dedos de las páginas y he llegado a la 112, la del final malo: es esta sala, con usted contestando y yo preguntando. No está tan mal.'
        ],
        luego: [
          'Desde que llegué a la 112 vivo sin dedos en las páginas; da vértigo, pero se escribe mucho mejor. Le pregunto.',
          'En la última página pone «Fin», pero debajo, en pequeño, «continuará», lo de siempre. A lo mío.',
          'Me han regalado otro librojuego y no pienso abrirlo hasta final de temporada, que con uno tengo bastante. Pregunto.',
          'Me he enterado de que la página 113 está en blanco; si alguien la tiene que escribir, que sea usted. Pero a lo que iba.',
          'Hoy da igual lo que conteste: todas las opciones llevan a la página 80, que es esta. Le pregunto.'
        ],
        replica: {
          tuyo: ['Pasamos a la página buena. Me la apunto.', 'Con esa respuesta me salto tres capítulos. Bien.'],
          medias: ['Página de transición. Ni fu ni fa.', 'Vuelva a la página anterior. Bueno, no: me vale.'],
          ellos: ['Lo que ponía el libro, tal cual.', 'Esto ya lo había leído, pero me gusta igual.'],
          mal: ['Eso nos manda a la 112 a los dos.', 'Con esa respuesta he perdido el punto de libro.']
        }
      },
      {
        n: 'Ginés Récord', m: 'Radio Ambigú', t: 'local',
        nota: 'Lleva desde 1992 segundo en la máquina de Tetris del bar del estadio, detrás de un tal AAA, y no descansará hasta saber quién es.',
        gag: [
          'Llevo desde 1992 segundo en la máquina de Tetris del bar del estadio, detrás de un tal AAA, y no descansaré hasta saber quién es. Pero a lo que iba.',
          'Anoche esperé cuarenta minutos la pieza larga en el Tetris del bar y, cuando llegó, ya no había hueco, como con los fichajes de enero. Le pregunto.',
          'Tengo tres sospechosos de ser AAA: el utillero, el señor del bombo, que solo viene a la Copa, y el presidente, que tiene manos de Tetris. Sigo.',
          'El utillero ha confesado ser AAA, luego ha dicho que era broma y luego ha pedido un abogado; esto está más vivo que nunca. A lo que iba.',
          'Una señora de Antena Rellano dice saber quién es AAA y me lo cambia por mi abono; le he dicho que hay cosas que no se cambian. Pregunto.',
          'El técnico de la máquina del bar me lo ha confirmado: AAA viene de fábrica. Llevo treinta años compitiendo contra la configuración por defecto.',
          'Anoche por fin superé a AAA y, a la hora de poner mis iniciales, por respeto o por costumbre, puse AAA. Pero a lo que iba.',
          'Ahora hay un chaval del barrio que lleva semanas segundo, detrás de un tal AAA; no le pienso decir que soy yo, que el misterio forma el carácter.'
        ],
        luego: [
          'El chaval sigue segundo detrás de AAA; ayer me preguntó si lo conocía y le dije que de vista. Le pregunto.',
          'Han puesto una máquina nueva en el bar, con colores y música, y no me fío: la buena es la que pita. A lo mío.',
          'Ya no juego al Tetris; ahora solo espero la pieza larga en los fichajes, que tampoco llega nunca. Pregunto.',
          'Por si alguien pregunta, yo no soy AAA; o sí, pero eso queda entre la máquina y yo. Pero a lo que iba.',
          'El utillero me ha pedido perdón por lo del abogado y le he invitado a una partida; me ha ganado. Sigo.'
        ],
        replica: {
          tuyo: ['Esa respuesta encaja como la pieza larga. Por fin.', 'Récord de la sala. Le pongo sus iniciales.'],
          medias: ['Ha hecho línea, pero ha dejado un hueco.', 'Ni récord ni fin de partida. Otra moneda.'],
          ellos: ['Lo que había. Como el cuadrado del Tetris: siempre llega.', 'Me lo quedo como venía, de fábrica.'],
          mal: ['Eso es fin de partida, míster.', 'Con esa respuesta se le llena la pantalla hasta arriba.']
        }
      }
    ],

    // Lo que suelta quien te acompaña, sin que nadie le pregunte (se suma a lo que ya hay en el videoclub)
    esp: {
      bocazas: [
        '¡Esto ya lo veo ganado! Lo he ensayado en casa levantando la olla exprés, con la tapa puesta, que pesa más.',
        '¡El domingo meto uno desde mi campo! Lo he practicado en el pasillo de casa, que mide lo mismo si se abre la puerta del baño.',
        '¡Yo firmo ya la liga! Con el boli de cuatro colores, y en verde, que es el que no he estrenado nunca.',
        '¡Ya tengo ensayada la celebración del gol! Son los pajaritos, pero con más mala intención.',
        '¡Puños fuera, como Mazinger! En sentido figurado, que luego el árbitro no lo entiende.',
        '¡De pequeñ{o} le gané una carrera a la moto de El halcón callejero! Era de juguete, pero llevaba pilas nuevas.'
      ],
      timido: [
        'Perdón… me he quedado como la carta de ajuste: quiet{o}, a colores y con un pitido.',
        '¿He sido yo? Ah, no, que no ha pasado nada. Perdón, es la costumbre.',
        'Paso palabra… Perdón, me ha salido solo; en casa vemos mucho la tele.',
        'Traía una frase preparada y se me ha olvidado. Empezaba por bueno. Bueno.',
        'La última vez que hablé delante de tanta gente fue en la función de Navidad del colegio. Hacía de buey. Sin texto.',
        '¿Esto sale en directo? Es que en casa creen que estoy en la biblioteca.'
      ],
      harto: [
        'No entiendo la pregunta y no la voy a contestar. Y eso que todavía no me han preguntado nada.',
        'A partir de ahora contesto como el contestador: en este momento no estoy, dejen su pregunta después de la señal. Piii.',
        'Me he traído la Game Boy. No la voy a sacar, pero que conste que la llevo encima.',
        'Yo ya hablo como el Teletexto: frases cortas, todo en mayúsculas y con tres páginas de retraso.',
        'Llevo tantas ruedas de prensa que colecciono las preguntas, como los cromos. Esta la tengo repe.',
        'Como me pregunten algo, uso el comodín de la llamada y que conteste mi madre, que de esto sabe más.'
      ]
    }
  }, DB.videoclub = DB.videoclub || {});
})();
