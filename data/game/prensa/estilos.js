/* TOUCHLINE — frases comodín por estilo para la rueda de prensa de cartas.
 * Cuando juegas una carta (Humilde, Protectora, Exigente, Polémica, Técnica, Ambiciosa, Humor o Evasiva) y la pregunta
 * no trae una respuesta preparada de ese estilo, el mánager improvisa con una de estas. Sirven para cualquier pregunta.
 * {rival} = el rival del partido · {c} = tu club. all: vale para cualquier pregunta; match y win, draw, loss: solo si la
 * pregunta va del partido; ref: solo si va del árbitro o de una derrota o un empate (js/prensa.js, genLine). */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  DB.estilos = {
    hum: {
      all: ['Primero miro lo que he hecho mal yo. Luego, si sobra tiempo, lo demás.', 'No somos más que nadie. Si queremos algo, tocará sudarlo.',
        'Hay mucho que mejorar y el primero que tiene que mejorar soy yo.', 'Aquí nadie ha ganado nada todavía. Ni yo, ni ustedes, ni la grada.',
        'Me quedo con lo que aprendemos. Lo demás se lo lleva el viento.', 'Respeto a todo el mundo. Al {rival}, a ustedes y a la señora del bar de enfrente.'],
      win: ['Hemos ganado, sí, pero el {rival} nos ha hecho sufrir. Que nadie se venga arriba.', 'Tres puntos y la boca cerrada. Así se sigue.'],
      loss: ['Hoy la culpa es mía. Lo he preparado mal y lo asumo.', 'Nos han ganado bien. Toca bajar la cabeza, trabajar y volver.'],
      draw: ['Un punto es un punto. Con humildad, se suma.']
    },
    pro: {
      all: ['A mis jugadores no los toca nadie. Si buscan un culpable, aquí estoy yo.', 'Este vestuario se deja la piel cada semana. Eso no se discute.',
        'Lo que pase dentro lo arreglamos dentro. Fuera, a muerte con los míos.', 'Si alguien quiere críticas, que me las haga a mí. A ellos, ni una.',
        'Tengo el mejor grupo que he entrenado nunca. Y no lo cambio por nadie.', 'Mis jugadores son personas, no titulares. Un respeto.'],
      win: ['La victoria es de ellos. Yo solo he tenido que no estorbar.'],
      loss: ['Hoy no ha salido, pero yo pongo la mano en el fuego por cada uno de ellos.', 'Perder duele. Señalar a un chaval, más. Conmigo no cuenten para eso.'],
      draw: ['El empate tiene el esfuerzo de todos. Mis jugadores no se han guardado nada.']
    },
    dur: {
      all: ['Esto no vale. Lo he dicho dentro y lo digo aquí.', 'Aquí se viene a competir. El que no lo entienda, lo entenderá desde la grada.',
        'No me sirve el «casi». O se da todo o hay otros esperando.', 'Hay jugadores que se están acomodando. Y eso conmigo no pasa.',
        'El escudo pesa. El que no pueda con él, que lo diga.', 'Mañana entrenamiento doble. Y no es un castigo: es una necesidad.'],
      win: ['Hemos ganado, pero así no llegamos a ningún sitio. Exijo más.'],
      loss: ['Hoy ha habido gente que no ha estado. Lo saben ellos y lo sé yo.', 'Ni actitud ni ideas. Inaceptable.'],
      draw: ['Un empate así es una derrota disfrazada. Y no me gustan los disfraces.']
    },
    pol: {
      all: ['Yo digo lo que pienso, aunque a alguno le escueza.', 'Aquí todo el mundo opina. Yo también, y tengo micrófono.',
        'Lo que me parece lo digo a la cara, a quien haga falta.', 'Para respuestas bonitas ya están los comunicados.'],
      ref: ['Hay cosas que no se pueden decir… pero las hemos visto todos.', 'Que alguien me explique ciertos criterios, porque yo no los entiendo.',
        'Si hablo, me multan. Así que hablen ustedes, que lo tienen más fácil.', 'Cada semana pasa lo mismo y cada semana nos callamos. Hoy no.',
        'Hay equipos que juegan con doce. Y no lo digo yo, lo dicen las repeticiones.', 'Curioso que siempre nos toque a nosotros. Muy curioso.'],
      win: ['Hemos ganado contra el {rival} y contra todo lo demás. Ustedes ya me entienden.'],
      loss: ['Hoy no nos ha ganado el {rival}. Nos ha ganado otra cosa, y todos sabemos cuál.'],
      draw: ['Un empate con un silbato muy raro. No digo más.']
    },
    eva: {
      all: ['Eso es mejor preguntárselo a otro.', 'No voy a entrar ahí. Siguiente pregunta.', 'Lo hablaré con quien tenga que hablarlo, no con un micrófono.',
        'Ahora mismo solo pienso en el próximo partido.', 'Prefiero no valorarlo hoy.', 'Pregúntenme otra cosa, que esa no me la sé.']
    },
    tec: {
      all: ['Prefiero no opinar en caliente. Lo analizo y decido.', 'Todo tiene un plan detrás. El mío está en la libreta.',
        'Hay que separar el ruido de lo importante. Y lo importante pasa en el césped.'],
      match: ['Es una cuestión de distancias entre líneas. Hoy estábamos demasiado largos.', 'Nos ha faltado ocupar el carril interior. Lo he visto en la pizarra.',
        'La clave estaba en la presión tras pérdida. Cuando la hacemos bien, el partido es otro.', 'Hay que mirar las transiciones: ahí se ganan y se pierden los partidos.',
        'El dato importante no es el resultado, es dónde recuperamos el balón.', 'Si fijamos al lateral, se abre el pasillo. Lo trabajaremos el martes.'],
      win: ['El plan ha funcionado: juntar líneas y salir rápido por fuera.'],
      loss: ['Hemos perdido la segunda jugada. Ahí se nos ha ido el partido.'],
      draw: ['Nos ha costado romper su bloque bajo. Hay que mover más rápido el balón.']
    },
    amb: {
      all: ['Este equipo ha venido a ganar cosas. Que nadie se asuste.', 'Yo no he venido aquí a quedarme a mitad de tabla.',
        'Que se vayan acostumbrando: vamos a estar arriba.', 'Mi objetivo es el máximo. Siempre. Si no, me quedaba en casa.',
        'Esto es solo el principio. La gente de {c} se merece soñar.', 'Que nos miren los de arriba. Vamos a por ellos.'],
      win: ['Esto acaba de empezar. Lo mejor de {c} está por venir.'],
      loss: ['Una caída no cambia nada. Seguimos yendo a por todas.'],
      draw: ['Un punto no me sirve. Yo quiero ganarlo todo.']
    },
    hu: {
      all: ['De eso sé lo mismo que de cocina: nada, pero opino igual.', 'Si no me río, lloro. Y llorar no me queda bien con esta luz.',
        'La respuesta está en el fondo de un bocadillo de calamares. Lo investigaré.', 'Lo he consultado con la almohada y la almohada no se moja.',
        'Pregúntele a mi abuela, que ve todos los partidos y sabe más que yo.', 'Eso lo resolvemos en el grupo de WhatsApp del equipo, que está que arde.'],
      win: ['Hemos ganado. Hoy invito yo a churros. Bueno, invita el presi.'],
      loss: ['Hoy no estábamos. Estaba el autobús, pero nosotros no.'],
      draw: ['Un empate. Ni frío ni calor: templadito, como el café de la sala de prensa.']
    }
  };
})();
