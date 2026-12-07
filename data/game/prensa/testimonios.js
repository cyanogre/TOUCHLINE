/* TOUCHLINE — lo que dice quien te acompaña en la rueda de prensa (su testimonio).
 *
 * Ya no es una frase fija por carácter: habla del tema que está sobre la mesa, según lo que hizo en el partido y
 * según cómo es.
 *   tema     el de la pregunta (ver data/game/prensa/portada.js): penMiss, og, red, subGoal, lateWin, hat, star,
 *            kid, signing (con protagonista) y win, draw, loss, thrash, ref, tac, inj, crowd, club, pre, gen
 *   papel    prota (es de quien se habla) o testigo (estaba allí)
 *   carácter lider, profesional, bromista, bocazas, timido (el tímido solo habla cuando el tema es suyo)
 * Huecos: {jug} (de quien se habla), {rival}, {next}, {club}, {yo}; con género: {o} (o/a), {jugadores}, {los}, {ellos}.
 * Límites: nada de insultos a colectivos, nada sexual y nunca bromas con lesiones serias (inj: todos en serio).
 * Las espontáneas son lo que se le escapa sin que nadie pregunte. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  DB.testimonios = {
    tes: {
      // ---- Temas con protagonista
      penMiss: {
        prota: {
          lider: ['Lo fallé yo. Y el próximo lo vuelvo a tirar yo. Así de claro.', 'Ese penalti es mío y la deuda también. La voy a pagar.'],
          profesional: ['Elegí el lado y el portero lo adivinó. Lo revisaré y seguiré entrenándolo.', 'Fallé. No hay más análisis. El jueves, cien penaltis más.'],
          bromista: ['Quería meterlo por la escuadra y lo he metido en la historia. Del lado malo, eso sí.', 'El balón y yo estamos en terapia de pareja. Vamos avanzando.'],
          bocazas: ['¡Lo fallé, sí! ¡Y los que hablan no han tirado uno en su vida!', 'Ese portero ha tenido la tarde de su vida. Que la disfrute, no se va a repetir.'],
          timido: ['…Lo siento. Ya está.', 'Lo he fallado yo. Perdón a la gente.']
        },
        testigo: {
          lider: ['A {jug} se le apoya. Hoy y el próximo penalti. Somos un equipo para eso.', 'El que no ha fallado nunca un penalti es porque no los tira. {jug} los tira.'],
          profesional: ['{jug} es de los que más los entrena. Un fallo no cambia eso.', 'Se falla. Mañana {jug} estará otra vez en el punto de penalti entrenando.'],
          bromista: ['{jug} ya le ha pedido perdón al balón. El balón aún no ha contestado.', 'Le he dicho a {jug} que el larguero también es parte de la portería. No se lo ha creído.'],
          bocazas: ['¿Un penalti fallado? Nos han robado tres más. Apunten eso.', 'Que se metan con {jug} delante de mí, a ver qué pasa.']
        }
      },
      og: {
        prota: {
          lider: ['El gol es mío. La reacción del equipo también lo será.', 'Me la he metido yo y yo voy a dar la cara.'],
          profesional: ['Fue un rebote al intentar cortar. Pasa. Se analiza y se sigue.', 'Intenté anticiparme y salió mal. Así es este oficio.'],
          bromista: ['Quería marcar hoy. No especifiqué en qué portería, error de principiante.', 'Por fin mi primer gol de la temporada. Lástima la dirección.'],
          bocazas: ['¡El balón iba fuera! ¡Ese gol no lo firma nadie más que la mala suerte!', 'Si el portero sale, eso no entra. Lo digo y me quedo tan a gusto.'],
          timido: ['Yo… no sé qué decir. Lo siento mucho.', 'Ha sido culpa mía. Ya está.']
        },
        testigo: {
          lider: ['A {jug} no se le deja solo. Ese gol lo encajamos los once.', 'Eso le puede pasar a cualquiera. A {jug} le arropamos todos.'],
          profesional: ['Fue una acción defensiva normal con mala fortuna. {jug} hizo lo que tenía que hacer.', 'Si {jug} no llega a ese balón, remata el delantero solo. Así de fino es.'],
          bromista: ['{jug} solo quería probar a nuestro portero. Le ha salido demasiado bien.', 'Le he dicho a {jug} que la próxima vez avise, que nos pilla con el pie cambiado.'],
          bocazas: ['El gol en propia es lo de menos. Lo de más es lo que ha pitado el árbitro.', '¿Hablamos de {jug} o de que el rival no ha tirado ni una vez a puerta?']
        }
      },
      red: {
        prota: {
          lider: ['Me he equivocado y he dejado al equipo con uno menos. Les debo una y la voy a pagar.', 'La roja es mía. Pido perdón al vestuario, ya se lo he dicho a la cara.'],
          profesional: ['Llegué tarde a la disputa. La expulsión es justa. Toca aprender.', 'No tengo nada que discutir con el árbitro. Me equivoqué.'],
          bromista: ['Quería ducharme el primero. Lo he conseguido, pero no así.', 'Me han echado antes de tiempo. Como en las fiestas de mi pueblo.'],
          bocazas: ['¿Roja eso? ¡Eso en mi barrio es un saludo!', 'Que me expliquen la roja, porque yo tampoco la entiendo, y tengo vista de águila.'],
          timido: ['Me he equivocado. Perdón a {los} compañer{o}s.', 'No quería hacer daño. Lo siento.']
        },
        testigo: {
          lider: ['Con uno menos hemos corrido por {jug}. Eso es un equipo.', 'Ya hablaremos dentro. Fuera, {jug} es de los nuestros.'],
          profesional: ['Con diez hemos tenido que reajustar. Lo hemos hecho bien, pero cuesta.', 'Eso se corrige dentro. {jug} lo sabe.'],
          bromista: ['{jug} tenía prisa por ver el partido desde el sofá del vestuario.', 'Le hemos guardado sitio a {jug} en la ducha. Le ha sobrado tiempo.'],
          bocazas: ['¡Eso no es roja ni en el fútbol sala!', 'El árbitro buscaba protagonismo y lo ha encontrado.']
        }
      },
      subGoal: {
        prota: {
          lider: ['Desde el banquillo también se juega. Salí sabiendo lo que tenía que hacer.', 'El míster me dijo una cosa al salir y la he hecho. Así de simple.'],
          profesional: ['Me pidieron atacar el área y llegó el balón. Trabajo de la semana.', 'Estar en el banquillo no es excusa para no estar preparad{o}.'],
          bromista: ['Llevaba una hora calentando. Algo tenía que hacer con tanto calor.', 'En el banquillo se ve todo muy bien. Vi el hueco desde ahí.'],
          bocazas: ['¡Si juego de inicio, meto tres! Que tome nota quien tenga que tomarla.', '¡Me tenían guardad{o} para el final, como el postre!'],
          timido: ['Solo quería ayudar. Me ha salido bien.', 'Gracias. Me ha llegado el balón y ya está.']
        },
        testigo: {
          lider: ['{jug} ha demostrado que aquí cuentan todos. Eso me encanta.', 'Lo de {jug} es lo que pido: salir y cambiar el partido.'],
          profesional: ['{jug} entró con las ideas claras. Muy buena lectura del míster.', 'El banquillo hoy ha ganado puntos. {jug} en especial.'],
          bromista: ['{jug} sale del banquillo, la mete y se nos sienta otra vez. Así no hay quien compita por el puesto.', 'Le vamos a cobrar alquiler del banquillo a {jug}, que está muy a gusto.'],
          bocazas: ['¡Y aún hay quien dudaba de {jug}! ¡A callar!', 'Con este banquillo ganamos cualquier liga, apunten.']
        }
      },
      lateWin: {
        prota: {
          lider: ['Hasta el último segundo. Eso lo hablamos en el vestuario y hoy lo hemos cumplido.', 'Ese gol es de todos los que siguieron corriendo cuando ya no podían.'],
          profesional: ['Me quedé cerca del área porque quedaba una. Y llegó.', 'Hay que estar hasta el final. Hoy ha tocado premio.'],
          bromista: ['Lo dejé para el final para que la tele tuviera audiencia.', 'Mi madre ya se había ido a dormir. Mañana se lo cuento.'],
          bocazas: ['¡Les hemos roto el corazón en el último minuto! ¡Que se vayan acostumbrando!', '¡Esto es lo que hay cuando juegas contra nosotros!'],
          timido: ['No me lo creo todavía. Gracias a todos.', 'Ha llegado y la he empujado. Estoy muy content{o}.']
        },
        testigo: {
          lider: ['Ese gol de {jug} lo merecía el esfuerzo de todos.', 'Nadie se rindió. {jug} tampoco. Esto es el {club}.'],
          profesional: ['{jug} estuvo donde tenía que estar. Eso no es suerte.', 'Hemos creído hasta el final. Y {jug} lo ha rematado.'],
          bromista: ['Casi me da algo. {jug} nos debe unos años de vida a todos.', 'Mi pulso aún no ha vuelto. {jug}, te paso la factura del cardiólogo.'],
          bocazas: ['¡En el último minuto y en su cara! ¡Así se gana!', '¡Que lo repitan otra vez, que me quiero reír otro rato!']
        }
      },
      hat: {
        prota: {
          lider: ['Los goles son del equipo. Yo solo he puesto el pie al final.', 'Me llevo el balón, pero lo firmamos todos.'],
          profesional: ['Me han llegado balones muy buenos. Yo he hecho mi parte.', 'Es el fruto del trabajo con los compañeros. Así de fácil y así de difícil.'],
          bromista: ['Hoy me llevo el balón a casa. Lo voy a sentar a cenar con la familia.', 'Ya podéis llamarme «la máquina». Bueno, «la maquinita».'],
          bocazas: ['¡Y aún me quedan más en la bota! ¡Que vayan preparando la portada!', 'Si me dan más balones, meto cinco. Tomen nota.'],
          timido: ['Muchas gracias. Los compañeros me lo han puesto fácil.', 'Estoy muy content{o}. Gracias.']
        },
        testigo: {
          lider: ['Lo de {jug} es espectacular, pero también lo es cómo ha trabajado el equipo para {ellos}.', 'Que {jug} disfrute. Se lo ha ganado entrenando como nadie.'],
          profesional: ['{jug} está en un gran momento. Hay que seguir dándole balones.', 'El movimiento de {jug} en el área es de manual.'],
          bromista: ['A {jug} ya le hemos dicho que el balón no se lo lleva sin pagar.', '{jug} va a necesitar una vitrina nueva. Y yo, un autógrafo.'],
          bocazas: ['¡Con {jug} así no nos para nadie! ¡Nadie!', 'El {rival} todavía está buscando a {jug}.']
        }
      },
      star: {
        prota: {
          lider: ['Me siento bien, pero aquí nadie gana solo.', 'Que se hable del equipo. Yo estoy para que los demás brillen.'],
          profesional: ['Estoy en buen momento y lo quiero aprovechar. Trabajo y más trabajo.', 'Me he encontrado cómod{o}. El plan del míster me favorece.'],
          bromista: ['Hoy me he gustado hasta yo, y eso que soy muy exigente.', 'He jugado tan bien que me pido un aumento. Es broma. O no.'],
          bocazas: ['¡Soy el mejor de esta liga y hoy se ha visto!', 'Al que me quiera parar, que traiga a dos. O a tres.'],
          timido: ['Gracias. He intentado ayudar.', 'Ha salido bien. Gracias a todos.']
        },
        testigo: {
          lider: ['{jug} tira del carro, pero hoy ha tirado todo el equipo.', 'Lo que hace {jug} solo se entiende con lo que hacen los demás.'],
          profesional: ['{jug} ha hecho un partido muy completo. Así da gusto jugar al lado.', 'Lo de {jug} es nivel. Pero hay que mantenerlo.'],
          bromista: ['A {jug} le hemos pedido que juegue un poco peor, que nos deja en evidencia.', 'Jugar con {jug} es fácil: le das el balón y te vas a por agua.'],
          bocazas: ['¡{jug} es mejor que cualquiera de los que salen en la tele!', 'Que alguien me diga un jugador mejor que {jug}. Espero.']
        }
      },
      kid: {
        prota: {
          lider: ['Estoy aquí para ganarme un sitio, y lo voy a pelear cada día.', 'He crecido en esta casa. Defender esta camiseta es lo máximo.'],
          profesional: ['Tengo mucho que aprender. Los veteranos me ayudan muchísimo.', 'Ha sido un paso. Ahora toca dar el siguiente.'],
          bromista: ['Mi abuela ha llorado más que en las bodas. Eso cuenta como debut.', 'Me temblaban las piernas. Por suerte, también le temblaban al defensa.'],
          bocazas: ['¡Esto es solo el principio! ¡Que se acuerden de mi nombre!', 'Que vayan preparando hueco en la selección.'],
          timido: ['Gracias. Estoy muy feliz.', 'Solo quería hacerlo bien. Gracias al míster.']
        },
        testigo: {
          lider: ['A {jug} hay que cuidarle. Tiene un futuro enorme.', 'Lo de {jug} es el ejemplo de que la cantera funciona.'],
          profesional: ['{jug} tiene la cabeza muy bien amueblada. Eso vale tanto como las piernas.', 'Hoy {jug} ha jugado con una madurez que no es normal a su edad.'],
          bromista: ['{jug} es tan joven que le hemos tenido que firmar la autorización para salir.', 'A {jug} le hemos dejado elegir la música del vestuario. Ha sido un error.'],
          bocazas: ['¡{jug} va a ser el mejor de su generación, apúntenlo!', '¡Con {jug} y yo, el futuro de este club está asegurado!']
        }
      },
      signing: {
        prota: {
          lider: ['Vine aquí a ganar, no de vacaciones. Ya lo están viendo.', 'Me han recibido muy bien. Ahora me toca devolverlo en el campo.'],
          profesional: ['Me estoy adaptando poco a poco. Cada semana entiendo mejor lo que pide el míster.', 'Es un club grande y un vestuario sano. Estoy muy cómod{o}.'],
          bromista: ['Ya me sé el camino al vestuario sin perderme. Es un avance.', 'Lo más difícil ha sido aprender los nombres. Del campo ya me encargo.'],
          bocazas: ['¡El que dudaba de mi fichaje, que vaya pidiendo perdón!', 'Soy lo mejor que le ha pasado a este club en años. Literal.'],
          timido: ['Estoy muy a gusto aquí. Gracias.', 'Poco a poco. Me están ayudando mucho.']
        },
        testigo: {
          lider: ['{jug} se ha integrado como si llevara aquí diez años.', 'A {jug} le hemos abierto la puerta y ha entrado con ganas. Así se hace.'],
          profesional: ['{jug} aporta cosas que no teníamos. Se nota en los entrenamientos.', 'Gran fichaje. {jug} entiende muy bien el juego.'],
          bromista: ['{jug} ya nos ha invitado a comer. Fichaje acertadísimo.', '{jug} todavía nos llama por el número de la camiseta. Vamos mejorando.'],
          bocazas: ['¡{jug} es un fichajazo y el que diga lo contrario no sabe de fútbol!', '¡Con {jug} esto ya es otra cosa!']
        }
      },

      // ---- Temas de equipo (habla como testigo)
      win: { testigo: {
        lider: ['Hoy hemos sido un equipo de verdad. Y eso es lo que más me importa.', 'Victoria trabajada. Ahora a por la siguiente, sin relajarse.'],
        profesional: ['Hemos hecho lo que preparamos durante la semana. El plan ha funcionado.', 'Buen partido, sobre todo sin balón. Ahí se ganan estos partidos.'],
        bromista: ['Hoy invita el míster a la cena. Lo ha prometido. Bueno, lo he prometido yo por él.', 'Hemos ganado y encima estoy guap{o}. Día redondo.'],
        bocazas: ['¡Les hemos pasado por encima y podían haber sido más!', '¡Que vayan apuntando: este equipo va a dar mucho que hablar!'] } },
      draw: { testigo: {
        lider: ['Un punto que hay que valorar. El domingo, a por los tres.', 'No estamos contentos, pero tampoco hundidos. Esto es largo.'],
        profesional: ['Partido igualado. Nos ha faltado un poco de acierto arriba.', 'Hay cosas que mejorar, pero el equipo ha competido.'],
        bromista: ['Empate: ni contentos ni tristes. Como un lunes.', 'Un punto es un punto. Lo dice mi abuela y tiene razón.'],
        bocazas: ['¡Nos han robado dos puntos y lo sabe todo el mundo!', '¡Este empate es una vergüenza para ellos, no para nosotros!'] } },
      loss: { testigo: {
        lider: ['Duele, pero nos levantamos juntos. Esto se arregla dentro.', 'Hoy no ha salido. El domingo, todos a una para darle la vuelta.'],
        profesional: ['No hemos estado finos. Hay que analizarlo y corregir.', 'Hemos cometido errores que no nos podemos permitir. Toca trabajar.'],
        bromista: ['Hoy no hay chistes. Bueno, uno: nuestro partido. Ya está, perdón.', 'Mañana entrenamiento doble. Me lo acabo de inventar, pero me lo merezco.'],
        bocazas: ['¡Esta derrota no es justa y el que la ha visto lo sabe!', '¡El domingo se van a enterar de quién somos!'] } },
      thrash: { testigo: {
        lider: ['Esto es para mirarse al espejo. Pido perdón a la afición en nombre de todos.', 'Hoy no hay nada que defender. Solo trabajar y callar.'],
        profesional: ['Ha sido un partido muy malo. No hay excusas.', 'Nos han superado en todo. Hay que asumirlo y corregir mucho.'],
        bromista: ['Hoy no tengo gracia. Lo siento. Mañana, si eso.', 'Ni yo encuentro chiste a esto. Imagínense.'],
        bocazas: ['¡Hoy no lo vamos a negar: nos han pintado la cara!', 'Esto no se va a repetir. Lo juro por mis botas.'] } },
      ref: { testigo: {
        lider: ['El árbitro no nos ha ayudado, pero no nos escondemos detrás de eso.', 'Lo del árbitro lo ha visto todo el mundo. Nosotros, a lo nuestro.'],
        profesional: ['Prefiero no valorar al árbitro. Hay cosas que se ven en la tele.', 'Hay jugadas discutibles. Que lo analicen los que saben de eso.'],
        bromista: ['Al árbitro le regalaría unas gafas. Graduadas, eso sí.', 'El árbitro hoy ha jugado muy bien. En el otro equipo.'],
        bocazas: ['¡Un escándalo! ¡Lo de hoy es un escándalo!', '¡Con ese árbitro no gana ni el mejor equipo del mundo!'] } },
      tac: { testigo: {
        lider: ['El míster vio lo que había que cambiar y nosotros respondimos. Confianza total.', 'Lo que decide el banquillo se respeta y se pelea.'],
        profesional: ['El cambio nos dio más control. Lo entendimos rápido.', 'Se ajustó lo que había que ajustar. El equipo lo asimiló bien.'],
        bromista: ['El míster dibujó flechas en la pizarra. Yo seguí la más bonita.', 'Cambiamos de sistema. Yo sigo sin saber cuál era el anterior.'],
        bocazas: ['¡El míster sabe más que todos los que opinan en la tele!', 'El que critique la pizarra, que venga a entrenar con nosotros una semana.'] } },
      inj: { testigo: {
        lider: ['Lo importante es la salud de {jug}. El resto ahora da igual.', 'Estamos con {jug}. Todo el vestuario.'],
        profesional: ['Hay que esperar a las pruebas. Mucho ánimo a {jug}.', 'Ahora toca que {jug} se recupere bien, sin prisas.'],
        bromista: ['Hoy no hay bromas. Todo nuestro cariño para {jug}.', 'Lo primero es {jug}. Ya habrá tiempo para reírse cuando vuelva.'],
        bocazas: ['Lo único que quiero es que {jug} vuelva cuanto antes.', 'Ánimo a {jug}. El resto me importa poco esta noche.'] } },
      crowd: { testigo: {
        lider: ['La grada hoy ha jugado con nosotros. Gracias de corazón.', 'Con esta gente detrás, no tenemos excusa para no darlo todo.'],
        profesional: ['El apoyo de la grada se nota mucho en el campo.', 'Agradecer a la afición. Así es más fácil.'],
        bromista: ['Con lo que han cantado, mañana medio estadio va afónico a trabajar.', 'La grada ha estado mejor que yo. Les fichaba a todos.'],
        bocazas: ['¡La mejor afición del país, sin discusión!', '¡Que vengan a ver esto los que dicen que somos un club pequeño!'] } },
      club: { testigo: {
        lider: ['Lo que decida el club, el vestuario lo respeta y lo pelea.', 'Nosotros a lo nuestro: entrenar y ganar. Lo demás va solo.'],
        profesional: ['De eso sabe más el club. Yo me centro en el campo.', 'Son decisiones de la directiva. Nuestro trabajo es competir.'],
        bromista: ['Yo de despachos no sé. Yo sé dónde están las duchas.', 'Si me preguntan del club, les digo que el café de la cantina ha mejorado.'],
        bocazas: ['¡Este club va a ser campeón y el que no lo vea es que no mira!', '¡Aquí se viene a ganar títulos, que lo sepa todo el mundo!'] } },
      pre: { testigo: {
        lider: ['Estamos preparados. El vestuario está unido y con hambre.', 'Esto es lo que queremos: partidos grandes. Allí estaremos.'],
        profesional: ['Hemos preparado bien el partido. Sabemos lo que nos vamos a encontrar.', 'Respeto al rival, pero confianza en lo nuestro.'],
        bromista: ['Yo estoy tranquil{o}. Bueno, he dormido cuatro horas, pero tranquil{o}.', 'El míster nos ha puesto vídeos del rival. Yo me he dormido en el segundo.'],
        bocazas: ['¡Vamos a ganar y lo digo ahora para que luego no digan!', '¡Que vayan preparando las excusas, que las van a necesitar!'] } },
      gen: { testigo: {
        lider: ['Estamos juntos en esto, y así seguiremos.', 'El vestuario está con el míster. Eso que quede claro.'],
        profesional: ['Seguimos trabajando. No hay mucho más que decir.', 'Nos centramos en lo nuestro, partido a partido.'],
        bromista: ['Yo he venido por el catering, la verdad.', 'Pregúntenme lo que quieran. Contestar ya es otra cosa.'],
        bocazas: ['¡Aquí estamos para ganarlo todo!', '¡Lo que diga el míster, y el que no lo entienda, que no mire!'] } }
    },

    // Lo que se le escapa sin que nadie le pregunte (no mueve el titular, pero se nota fuera)
    espontaneas: {
      timido: ['Eh… yo… mejor que conteste el míster.', '…', 'Perdón, ¿me lo pregunta a mí?'],
      bocazas: ['¡Y que lo sepa todo el mundo: aquí venimos a ganarlo todo!', '¡Ese titular ya lo pueden tachar!', '¡Yo sí contesto: somos los mejores!'],
      harto: ['¿Cuánto queda? Llevo tres ruedas de prensa seguidas…', 'Míster, la próxima que venga otro, por favor.'],
      moral: ['Ya veremos si sigo aquí en enero…', 'Yo hoy prefiero no decir nada. Mejor no.']
    }
  };
})();
