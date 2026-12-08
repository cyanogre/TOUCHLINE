/* TOUCHLINE — lo memorable de la sala de prensa: tus frases que vuelven, las rarezas que se coleccionan y el recuerdo que te deja cada fijo. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  // memo.cita       la prensa te recuerda una frase tuya de otra rueda de prensa, delante de la pregunta de hoy.
  //                 Huecos: «{frase}» (una vez) y {hace} («la semana pasada», «hace un mes»…). Sin preguntas que contestar.
  //   tuyo          frases con las que ganaste el titular; sf, las que soltaste sin filtro y montaron un escándalo.
  // memo.raros      rarezas de la sala, para la vitrina: id, fx (apagon, paloma, acople, movil, vhs, niebla, nada),
  //                 tit (vitrina), t (acotación) y rx (bocadillos de la sala).
  // memo.recuerdos  el objeto que te da cada fijo el día que termina su historia, por su nombre (n en comedia-fijos.js).
  add({ memo: {
    cita: {
      tuyo: [
        'Lo que dijo usted {hace}, «{frase}», mi tía lo ha bordado en punto de cruz en un cojín del sofá, al lado del ciervo; desde entonces en ese lado no se sienta nadie. A lo que iba.',
        '{hace} dijo usted «{frase}», y la coral de jubilados de mi barrio ya la canta a cuatro voces; en el certamen provincial quedaron segundos, detrás de un villancico, en marzo. Hubo protestas.',
        'La orquesta de las fiestas de mi pueblo cerró la verbena con «{frase}», lo que usted dijo {hace}, en pasodoble y con el Casio en bossa nova. Tres bises y una conga que llegó al pueblo de al lado.',
        'Un catedrático de Salamanca ha traducido al latín «{frase}», lo que usted dijo {hace}, y los turistas ya la buscan en la fachada de la universidad en vez de la rana. No está, pero la buscan.',
        'En el bar de abajo han puesto «{frase}», lo que dijo usted {hace}, en un azulejo, entre «Hoy no se fía, mañana sí» y «Se prohíbe el cante»; hay quien la lee en voz alta antes del carajillo.',
        'El quiosco de mi calle vende «{frase}», lo que usted dijo {hace}, en fascículos coleccionables: una palabra por semana, y la primera con las tapas de regalo. Yo ya tengo el archivador.',
        'Mi ayuntamiento ha bautizado una rotonda «{frase}», por lo que usted dijo {hace}: la del ancla gigante, a doscientos kilómetros del mar. El navegador del coche lo pronuncia con mucho esfuerzo.',
        'En el hogar del jubilado de mi pueblo usan «{frase}», lo que dijo usted {hace}, como seña del mus; en voz alta, o sea, trampa, pero todavía nadie sabe si quiere decir duples.',
        'Unos investigadores de lo oculto grabaron una psicofonía en un cortijo abandonado y se oye clarísimo «{frase}», lo que usted dijo {hace}. Usted no ha estado nunca en ese cortijo. Que yo sepa.',
        '{hace} dijo usted «{frase}», y ya se descarga como politono mandando TITULAR a un número de cuatro cifras; en el autobús de las ocho suena tanto que el conductor para en todas, creyendo que es el timbre.',
        'En el capítulo 412 del culebrón de la sobremesa, la protagonista recupera la memoria y lo primero que dice es «{frase}», como dijo usted {hace}. Fundido a negro. Mi madre no ha dormido.',
        'En un pupitre del instituto de mi sobrino hay grabado a compás «{frase}», lo que usted dijo {hace}, debajo de un «Viva Mecano». El pupitre es de 1989. No le doy más vueltas.',
        '«{frase}», lo que dijo usted {hace}, ya es pregunta del Trivial, pero del quesito marrón, Arte y Literatura, no del naranja, Deportes; en Nochebuena hubo gritos en mi casa. A lo que iba.',
        'Un pinchadiscos de Valencia mete «{frase}», lo que usted dijo {hace}, en sus sesiones de las siete de la mañana, y la pista entera se para a pensar en ello. Luego siguen, pero ya no es lo mismo.'
      ],
      sf: [
        'La centralita del club tiene un menú nuevo: para quejas por «{frase}», lo que soltó usted {hace}, pulse uno; para todo lo demás, pulse dos. El dos lo han quitado por falta de uso.',
        'El seguro del estadio ha metido «{frase}», lo que soltó usted {hace}, en la póliza como riesgo, entre el granizo y la caída de rayos. El perito vino a tasar los daños con casco.',
        'En las Fallas plantaron un ninot suyo diciendo «{frase}», lo que soltó usted {hace}, y el jurado no se atreve ni a quemarlo ni a indultarlo. Sigue en la plaza, de pie, esperando.',
        '{hace} soltó usted «{frase}», y en el colegio de mi hijo el castigo ahora es copiarla cien veces con un no delante. Mi hijo ya la escribe sin mirar, que es lo que me preocupa.',
        'La tele dio «{frase}», lo que soltó usted {hace}, tapada con un pitido, y un grupo tecno ha hecho una canción con el pitido: seis semanas de número uno. El pitido, ojo; la frase sigue sin emitirse.',
        'Cuando usted soltó «{frase}», {hace}, mi abuela desenchufó la tele, el vídeo y, por si acaso, la nevera. Todavía estamos comiendo croquetas para que no se pierdan.'
      ]
    },

    raros: [
      { id: 'bocadillo', fx: 'apagon', tit: 'El bocadillo del apagón',
        t: 'Se va la luz. En la oscuridad, alguien abre un bocadillo envuelto en papel de plata, crujido a crujido, y se lo come entero. Vuelve la luz y nadie tiene bocadillo. Ni migas.',
        rx: ['¿De qué era?', 'Olía a chorizo', 'Yo no he sido', 'Ni una miga'] },
      { id: 'verano_azul', fx: 'apagon', tit: 'La sintonía a oscuras',
        t: 'Se va la luz. Un fotógrafo enciende un mechero, como en los conciertos, y la sala entera tararea a oscuras la sintonía de Verano azul. Vuelve la luz y todos hacen como que no ha pasado.',
        rx: ['Na, na, naaa…', 'Yo no cantaba', 'Esa nota, no', '¡Otra!'] },
      { id: 'paloma_1983', fx: 'paloma', tit: 'La paloma de 1983',
        t: 'Una paloma mensajera cruza la sala y se posa junto al micro. Lleva en la pata la alineación de un partido de 1983. El jefe de prensa la lee, asiente y la archiva.',
        rx: ['¿Ganamos?', 'Llega tarde', 'Con líbero', 'A la hemeroteca'] },
      { id: 'tercera_fase', fx: 'acople', tit: 'El acople de la tercera fase',
        t: 'El micro se acopla y el pitido, por pura casualidad, toca las cinco notas de Encuentros en la tercera fase. Desde el aparcamiento, la alarma de un coche contesta con las mismas.',
        rx: ['Re, mi, do…', '¡Ha contestado!', 'Vienen a fichar', 'Es mi coche'] },
      { id: 'hora_oficial', fx: 'movil', tit: 'La hora oficial',
        t: 'Suena un móvil. Contesta un señor de la tercera fila, escucha y repite en voz alta: «Son las doce, cuarenta y tres minutos y diez segundos». Cuelga. Toda la sala pone el reloj en hora.',
        rx: ['Gracias', 'Voy adelantado', '¿Y en Canarias?', 'Y diez segundos'] },
      { id: 'cinta_encima', fx: 'vhs', tit: 'La cinta grabada encima',
        t: 'La imagen se llena de rayas y, debajo de la rueda de prensa, asoma lo que había grabado antes en la cinta: un concursante de El precio justo acierta lo que cuesta una batidora. La sala aplaude.',
        rx: ['¡La batidora!', 'Ajusta el tracking', '¡A jugar!', 'Bravo, Paco'] },
      { id: 'niebla_1974', fx: 'niebla', tit: 'El acreditado de la niebla',
        t: 'Entra niebla por la puerta del vestuario. Al despejarse hay un señor más, con gabardina y grabadora de bobina, que pregunta por un partido de 1974, da las gracias y se va. No estaba acreditado.',
        rx: ['¿Y ese quién es?', 'Ganamos, creo', 'Olía a puro', 'Sin pase'] },
      { id: 'linea', fx: 'nada', tit: 'Línea en la cuarta fila',
        t: 'Un señor de la cuarta fila se levanta y grita «¡Línea!». El jefe de prensa comprueba el cartón: es correcto. Le entregan un jamón y la rueda de prensa sigue como si nada.',
        rx: ['¡Comprobado!', 'Me faltaba el 47', 'Ese jamón…', 'A por el bingo'] },
      { id: 'excursion', fx: 'nada', tit: 'La excursión del colegio',
        t: 'Entra por error una excursión de colegio, con profesora y banderita. La profesora señala la mesa: «Y aquí, el míster en su hábitat; no le den de comer». Toman apuntes y se van.',
        rx: ['¿Era el museo?', '¿Entra en examen?', 'En fila de a dos', 'Salgo bien'] },
      { id: 'gotele', fx: 'nada', tit: 'Detrás del panel',
        t: 'Se cae el panel de los patrocinadores y detrás aparece la pared de gotelé de toda la vida, con un calendario de 1992 tachado hasta ayer. Lo vuelven a colgar sin decir nada.',
        rx: ['Ese calendario…', '¿Quién tacha?', 'Gotelé original', 'Volvedlo a poner'] }
    ],

    recuerdos: {}
  } }, DB.videoclub = DB.videoclub || {});

  // Los recuerdos van aparte: add() solo sabe sumar listas y objetos, y con un texto suelto se mete letra a letra y no sale.
  Object.assign(DB.videoclub.memo.recuerdos, {
    'Quina Mallorquí': { o: 'Postal de la otra línea temporal',
      d: 'Matasellos de un universo que no es este. En la foto, el míster de allí, con capa, sobre césped azul. Al dorso, con su letra: «Aquí todo bien. La capa abriga».',
      t: 'Me la manda mi yo de la otra línea, para usted. La letra del dorso es la suya; no me pregunte cómo. Yo me quedo aquí. Usted, si quiere, pruébese una capa.' },
    'Dámaso Cupertino': { o: 'La cinta de Diane, cara B',
      d: 'Casete de noventa minutos. Cara A: once años de notas a Diane. Cara B: el primer acople de esta sala, que según Diane era una respuesta.',
      t: 'Diane, anota: le doy la cinta al míster. Escúchela con cascos, míster: en la cara B, Diane dice que sí. Yo tardé once años en oírlo. Perdón: tome.' },
    'Asunción Tópez': { o: 'Expediente «Así», vacío',
      d: 'Carpeta azul del departamento más grande del Instituto Nacional del Tópico. Contiene la definición oficial de «así»: ninguna. Con gomas.',
      t: 'Es el expediente más gordo del Instituto y no tiene nada dentro: reuniones desde 1987. Si algún día averigua qué es «así», rellénelo. Por triplicado.' },
    'Desiderio Humo': { o: 'Un minuto de descuento, en un tarro',
      d: 'Sobró del domingo en que el becario llevaba el botón del sótano. Consérvese cerrado: si se abre, el partido dura un poco más.',
      t: 'Guárdelo para un día que vaya perdiendo de uno y ábralo en el 89. Yo no le he dado nada. Y ahora, si me disculpa: tenemos que volver al sótano.' },
    'Teodora Crili': { o: 'El «y similares» de la pancarta',
      d: 'Tira de cartón añadida en pequeño bajo «Abajo con este tipo de cosas». Amplía cualquier protesta a todo lo parecido. Retirada por exceso de alcance.',
      t: 'Desde que llevo «Cuidado ahora» ya no me hace falta. Lléveselo: sirve para protestar contra cualquier cosa parecida a otra. Úselo con cabeza; yo no lo hice.' },
    'Encarna Calabuig': { o: 'Una pepita de Ruperta',
      d: 'Semilla de la calabaza más cambiada de España. Plantada, da una calabaza o, tras muchos cambios, un apartamento en Torrevieja. Su madre dio las dos cosas.',
      t: 'Es de Ruperta, y ella está de acuerdo. Plántela o cámbiela, como quiera. Y si un día le ofrecen un sobre por lo que salga, cójalo: a veces lo bueno es la calabaza.' },
    'Lola Solitario': { o: 'Librojuego con nueve páginas sobadas',
      d: 'De bolsillo. Nueve páginas gastadas de dejar un dedo dentro, por si acaso. En la 112, la del final malo, hay una sala de prensa y una mancha de café.',
      t: 'Ya no lo necesito: llegué a la 112 y no estaba tan mal. Si alguna vez duda, no se deje los dedos dentro: elija y pase página. Bueno, el meñique sí.' },
    'Ginés Récord': { o: 'Llavero de recreativa con las letras AAA',
      d: 'Iniciales de fábrica de la máquina de Tetris del bar y, desde la noche del récord, también las de Ginés Récord. Prohibido enseñarlo al chaval del barrio.',
      t: 'Para usted. Si el chaval del bar le pregunta quién es AAA, diga que de vista: el misterio forma el carácter. Y si le llega la pieza larga, no la guarde: colóquela.' }
  });
})();
