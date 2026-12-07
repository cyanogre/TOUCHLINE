/* TOUCHLINE — rueda de prensa «la portada»: los titulares que se juegan y lo que dices con cada carta de tema.
 *
 * Cada pregunta trae un titular que el periodista ya tiene en la cabeza. Tu respuesta lo mueve:
 *   ellos   como lo traen (si no haces nada, sale así)
 *   medias  a medias: ni para ti ni para ellos
 *   tuyo    le has dado la vuelta (casi siempre con tu frase entre comillas: {cita})
 *   lee     quién lo va a leer: 'vest' (el vestuario), 'dir' (la directiva), 'afi' (la afición) o '@clave' (el jugador
 *           de esa situación: '@penMiss', '@og', '@red'…)
 *   tema    de qué va (para saber qué cartas de tema y qué testimonios encajan): win, draw, loss, thrash, err, ref,
 *           tac, fig, inj, crowd, club, pre, postura
 *
 * Huecos: {yo} (tú) {club} {rival} {next} {jug} {gf} {ga} {staff} {brand} {camp} {hatTipo} {cita}
 *         y en la previa {pos} {posr} {figura} {mi} {ronda} {quedan}. Con género: {jugadores} {o} {los} {ellos}.
 * Las reglas están en js/prensa.js y en docs/PRENSA.md. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  DB.portada = {
    tit: {
      // ---- El resultado
      win: { lee: 'afi', tema: 'win',
        ellos: ['El {club} gana, pero no convence', 'Tres puntos con más suerte que fútbol'],
        medias: ['El {club} suma ante el {rival} y {yo} pide calma'],
        tuyo: ['{yo}: «{cita}»', 'El {club} gana y {yo} lo explica: «{cita}»'] },
      draw: { lee: 'afi', tema: 'draw',
        ellos: ['El {club} se atasca ante el {rival}', 'Otro empate que sabe a poco'],
        medias: ['Un punto y muchas dudas en el {club}'],
        tuyo: ['{yo} defiende el punto: «{cita}»'] },
      loss: { lee: 'dir', tema: 'loss',
        ellos: ['El {club} se hunde ante el {rival}', 'Derrota y señales de alarma en el {club}'],
        medias: ['{yo} no encuentra respuestas tras el {ga}-{gf}'],
        tuyo: ['{yo} da la cara tras la derrota: «{cita}»'] },
      thrash: { lee: 'dir', tema: 'thrash',
        ellos: ['Ridículo histórico del {club}: {ga}-{gf}', 'El {rival} pasa por encima del {club}'],
        medias: ['Noche para olvidar en el {club}'],
        tuyo: ['{yo}, tras la goleada: «{cita}»'] },
      comeback: { lee: 'vest', tema: 'win',
        ellos: ['Remontada… tras una primera parte para olvidar', 'El {club} se salva de milagro'],
        medias: ['El {club} remonta y respira'],
        tuyo: ['Remontada con firma de {yo}: «{cita}»'] },
      lateLost: { lee: 'vest', tema: 'err',
        ellos: ['Se apaga la luz: el {club} regala el partido en el descuento', 'El {club} se duerme al final… otra vez'],
        medias: ['Golpe en el descuento para el {club}'],
        tuyo: ['{yo} no busca excusas por el gol final: «{cita}»'] },
      bigMiss: { lee: 'vest', tema: 'err',
        ellos: ['El {club} perdona y lo paga', 'Pólvora mojada: ocasiones para ganar tres partidos'],
        medias: ['Al {club} le falta el último pase… y el último toque'],
        tuyo: ['{yo}: «{cita}»'] },
      clean: { lee: 'vest', tema: 'fig',
        ellos: ['Portería a cero… porque el {rival} no apretó'],
        medias: ['El {club} cierra la puerta ante el {rival}'],
        tuyo: ['Muro {club}: «{cita}», dice {yo}'] },

      // ---- El árbitro y tú en la banda
      protest: { lee: 'dir', tema: 'ref',
        ellos: ['{yo}, fuera de sí en la banda', 'El show de {yo}: protestas y aspavientos'],
        medias: ['{yo} y el árbitro, una noche tensa'],
        tuyo: ['{yo} explica su enfado: «{cita}»'] },
      coachRed: { lee: 'dir', tema: 'ref',
        ellos: ['{yo}, expulsado y el equipo sin brújula', 'El técnico del {club} ve el partido desde la grada'],
        medias: ['{yo} acaba en la grada'],
        tuyo: ['{yo}, desde la grada: «{cita}»'] },
      refNoProtest: { lee: 'afi', tema: 'ref',
        ellos: ['{yo} mira hacia otro lado ante el atraco', 'La afición del {club} pide un técnico con sangre'],
        medias: ['Jugada polémica y un {yo} de piedra'],
        tuyo: ['{yo} no entra al trapo: «{cita}»'] },

      // ---- Los errores (hay alguien a quien señalar)
      penMiss: { lee: '@penMiss', tema: 'err',
        ellos: ['{jug} condena al {club} desde los once metros', '{jug}, el villano del penalti'],
        medias: ['El penalti de {jug}, el tema de la noche'],
        tuyo: ['{yo} sale en defensa de {jug}: «{cita}»'] },
      og: { lee: '@og', tema: 'err',
        ellos: ['{jug} marca… en su propia portería', 'Pesadilla de {jug}: autogol y derrota moral'],
        medias: ['Noche amarga para {jug}'],
        tuyo: ['{yo} arropa a {jug}: «{cita}»'] },
      red: { lee: '@red', tema: 'err',
        ellos: ['{jug} deja tirado al {club}', 'La roja de {jug}, el principio del fin'],
        medias: ['La expulsión de {jug} lo cambia todo'],
        tuyo: ['{yo}, sobre la roja de {jug}: «{cita}»'] },
      noSubs: { lee: 'dir', tema: 'tac',
        ellos: ['{yo} se olvida de que existe el banquillo', 'Perdiendo y sin cambios: el inmovilismo de {yo}'],
        medias: ['El banquillo intacto da que hablar'],
        tuyo: ['{yo} defiende no hacer cambios: «{cita}»'] },
      tactic: { lee: 'dir', tema: 'tac',
        ellos: ['El planteamiento de {yo}, bajo sospecha', '{yo} improvisa en la banda y el equipo lo nota'],
        medias: ['El cambio de dibujo de {yo}, a debate'],
        tuyo: ['{yo} explica la pizarra: «{cita}»'] },

      // ---- Los protagonistas buenos
      subGoal: { lee: '@subGoal', tema: 'fig',
        ellos: ['{jug} saca los colores a {yo}: ¿por qué era suplente?'],
        medias: ['{jug}, revulsivo del {club}'],
        tuyo: ['{yo} y su revulsivo: «{cita}»'] },
      lateWin: { lee: '@lateWin', tema: 'fig',
        ellos: ['El {club} gana de milagro: {jug} tapa las vergüenzas'],
        medias: ['{jug} rescata al {club} al final'],
        tuyo: ['{jug} y el último suspiro: «{cita}», dice {yo}'] },
      hat: { lee: '@hat', tema: 'fig',
        ellos: ['El {club} es {jug} y diez más'],
        medias: ['{hatTipo} de {jug}'],
        tuyo: ['{hatTipo} de {jug} y {yo} lo celebra: «{cita}»'] },
      star: { lee: '@star', tema: 'fig',
        ellos: ['{jug} juega solo… y los demás miran'],
        medias: ['{jug}, el mejor del partido'],
        tuyo: ['{yo}, sobre {jug}: «{cita}»'] },
      kid: { lee: '@kid', tema: 'fig',
        ellos: ['¿Quemar a {jug}? El {club} le mete prisa a su joya'],
        medias: ['{jug} pide paso en el {club}'],
        tuyo: ['{yo} apuesta por {jug}: «{cita}»'] },

      // ---- Lo serio
      bolt: { lee: 'vest', tema: 'inj',
        ellos: ['Conmoción en el {club} por lo de {jug}'],
        medias: ['El {club}, pendiente de {jug}'],
        tuyo: ['{yo}: «{cita}»'] },
      inj: { lee: '@inj', tema: 'inj',
        ellos: ['Otra lesión en el {club}: ¿falla la preparación?'],
        medias: ['{jug}, pendiente de pruebas'],
        tuyo: ['{yo}, sobre {jug}: «{cita}»'] },
      crowd: { lee: 'afi', tema: 'crowd',
        ellos: ['La grada del {club}, la noticia del partido', 'Bronca en la grada y {yo} sin enterarse'],
        medias: ['La afición del {club} se hace notar'],
        tuyo: ['{yo}, a su gente: «{cita}»'] },

      // ---- Lo que haces en el club
      signing: { lee: '@signing', tema: 'club',
        ellos: ['El fichaje de {jug}, en entredicho'],
        medias: ['{jug} empieza a adaptarse al {club}'],
        tuyo: ['{yo} avala a {jug}: «{cita}»'] },
      sale: { lee: 'afi', tema: 'club',
        ellos: ['La afición no entiende la salida de {jug}'],
        medias: ['La venta de {jug}, a debate'],
        tuyo: ['{yo} explica la venta de {jug}: «{cita}»'] },
      staff: { lee: 'dir', tema: 'club',
        ellos: ['{yo} se rodea de los suyos: llega {staff}'],
        medias: ['{staff}, nueva cara en el banquillo del {club}'],
        tuyo: ['{yo} presenta a {staff}: «{cita}»'] },
      sponsorR: { lee: 'afi', tema: 'club',
        ellos: ['{brand} divide a la afición del {club}', 'El {club} vende la camiseta a {brand}'],
        medias: ['{brand}, el patrocinio que da que hablar'],
        tuyo: ['{yo}, sobre {brand}: «{cita}»'] },
      sponsor: { lee: 'dir', tema: 'club',
        ellos: ['{brand} llega… ¿y el dinero para fichar?'],
        medias: ['{brand}, nuevo patrocinador del {club}'],
        tuyo: ['{yo} da la bienvenida a {brand}: «{cita}»'] },
      campaign: { lee: 'afi', tema: 'club',
        ellos: ['«{camp}»: el {club} hace marketing y {yo} mira a otro lado'],
        medias: ['El {club} lanza «{camp}»'],
        tuyo: ['{yo} se suma a «{camp}»: «{cita}»'] },
      next: { lee: 'vest', tema: 'club',
        ellos: ['El {club} ya tiembla pensando en el {next}'],
        medias: ['Ahora, el {next}'],
        tuyo: ['{yo} avisa al {next}: «{cita}»'] },
      board: { lee: 'dir', tema: 'club',
        ellos: ['La silla de {yo} tiembla', 'Ultimátum a {yo}'],
        medias: ['{yo}, en el foco'],
        tuyo: ['{yo} responde a los rumores: «{cita}»'] },
      season: { lee: 'afi', tema: 'club',
        ellos: ['{yo} vende humo para lo que queda de temporada'],
        medias: ['{yo} mira al final de temporada'],
        tuyo: ['{yo} sueña en voz alta: «{cita}»'] },
      fans: { lee: 'afi', tema: 'crowd',
        ellos: ['{yo} se olvida de su gente'],
        medias: ['Mensaje de {yo} a la afición'],
        tuyo: ['{yo}, a los de casa: «{cita}»'] },

      // ---- La previa
      pv_cup: { lee: 'afi', tema: 'pre', ellos: ['El {club} llega a la {ronda} con más miedo que ilusión'], medias: ['{ronda}: el {club} se lo juega todo'], tuyo: ['{yo} antes de la {ronda}: «{cita}»'] },
      pv_group: { lee: 'afi', tema: 'pre', ellos: ['Europa le queda grande al {club}'], medias: ['Noche europea para el {club}'], tuyo: ['{yo}, ante el {rival}: «{cita}»'] },
      pv_top: { lee: 'afi', tema: 'pre', ellos: ['El {club} llega al partido de la jornada sin creérselo'], medias: ['{pos} contra {posr}: el partido de la jornada'], tuyo: ['{yo} calienta el partido grande: «{cita}»'] },
      pv_direct: { lee: 'vest', tema: 'pre', ellos: ['Final anticipada y un {club} con dudas'], medias: ['Duelo directo ante el {rival}'], tuyo: ['{yo}, ante la final anticipada: «{cita}»'] },
      pv_title: { lee: 'afi', tema: 'pre', ellos: ['{yo} no se atreve a decir la palabra «título»'], medias: ['El título, a {quedan} jornadas'], tuyo: ['{yo} lo dice claro: «{cita}»'] },
      pv_down: { lee: 'vest', tema: 'pre', ellos: ['El miedo se instala en el vestuario del {club}'], medias: ['El {club} mira hacia abajo'], tuyo: ['{yo}, ante el descenso: «{cita}»'] },
      pv_end: { lee: 'vest', tema: 'pre', ellos: ['El {club} llega fundido a la recta final'], medias: ['Recta final para el {club}'], tuyo: ['{yo} encara las últimas jornadas: «{cita}»'] },
      pv_figura: { lee: 'vest', tema: 'pre', ellos: ['{figura} ya asusta en el vestuario del {club}'], medias: ['Todos los ojos, en {figura}'], tuyo: ['{yo} tiene un plan para {figura}: «{cita}»'] },
      pv_fav: { lee: 'vest', tema: 'pre', ellos: ['El {club}, favorito… y nervioso'], medias: ['El {club} parte como favorito'], tuyo: ['{yo} y la etiqueta de favorito: «{cita}»'] },
      pv_under: { lee: 'vest', tema: 'pre', ellos: ['Nadie da un duro por el {club}'], medias: ['El {club}, sin nada que perder'], tuyo: ['{yo} responde a los que no creen: «{cita}»'] },
      pv_revenge: { lee: 'afi', tema: 'pre', ellos: ['El {club} aún no ha olvidado la paliza de la ida'], medias: ['Partido con cuentas pendientes'], tuyo: ['{yo} y la revancha: «{cita}»'] },
      pv_home: { lee: 'afi', tema: 'pre', ellos: ['{yo} pide a la grada lo que su equipo no da'], medias: ['Lleno en casa del {club}'], tuyo: ['{yo} llama a su gente: «{cita}»'] },
      pv_away: { lee: 'vest', tema: 'pre', ellos: ['El {club} viaja a un infierno'], medias: ['Ambiente caliente esperando al {club}'], tuyo: ['{yo} no teme al ambiente: «{cita}»'] },
      pv_mind: { lee: 'afi', tema: 'pre', ellos: ['El técnico del {rival} se ríe del {club}', '«Juegan a no jugar»: el {rival} provoca'], medias: ['Guerra de palabras antes del partido'], tuyo: ['{yo} contesta al {rival}: «{cita}»'] },
      pv_form: { lee: 'vest', tema: 'pre', ellos: ['¿Cuánto le dura la racha al {club}?'], medias: ['El {club} llega en racha'], tuyo: ['{yo} explica la racha: «{cita}»'] },
      pv_crisis: { lee: 'dir', tema: 'pre', ellos: ['El {club}, en caída libre'], medias: ['El {club} busca salir del bache'], tuyo: ['{yo} promete reacción: «{cita}»'] },
      pv_board: { lee: 'dir', tema: 'pre', ellos: ['{yo} se juega el puesto', 'Final para {yo}: ganar o la calle'], medias: ['Partido clave para {yo}'], tuyo: ['{yo}, sin miedo: «{cita}»'] },

      // ---- Preguntas de postura: tu personalidad, la sociedad, la vida privada (las contestas tal cual, sin cartas)
      soc: { lee: 'afi', tema: 'postura', ellos: ['{yo} se moja… y salpica', 'Polémica por las palabras de {yo}'], medias: ['{yo}, ni sí ni no'], tuyo: ['{yo} se moja: «{cita}»'] },
      per_mote: { lee: 'afi', tema: 'postura', ellos: ['La prensa ya tiene nombre para {yo}'], medias: ['{yo} y su nuevo mote'], tuyo: ['{yo}, sobre su mote: «{cita}»'] },
      per_cap: { lee: 'afi', tema: 'postura', ellos: ['{yo}, en el ojo del huracán'], medias: ['{yo} da que hablar'], tuyo: ['{yo}: «{cita}»'] },
      rom: { lee: 'vest', tema: 'postura', ellos: ['Culebrón en el vestuario del {club}'], medias: ['{yo} no confirma ni desmiente'], tuyo: ['{yo} corta el rumor: «{cita}»'] },
      aff: { lee: 'vest', tema: 'postura', ellos: ['Rumores de lío en el {club}'], medias: ['{yo} y los rumores'], tuyo: ['{yo} zanja el tema: «{cita}»'] },

      // ---- Para lo que no tenga titular propio
      gen: { lee: 'afi', tema: 'gen', ellos: ['{yo}, en el punto de mira'], medias: ['{yo} pasa por la sala de prensa'], tuyo: ['{yo}: «{cita}»'] }
    },

    // Lo que dices con cada carta de tema. Por grupo de tema (err, loss, ref…) y una lista general (gen).
    // {jug} = el jugador del que se habla. En «Los datos», {tiros} y {tirosR} son los remates de cada equipo.
    cartas: {
      cara: {
        err: ['La culpa es mía. Le pedí a {jug} esa responsabilidad y la decisión fue mía.', 'Si hay que señalar a alguien, aquí estoy yo. A {jug} no se le toca.', 'Eso se entrena, y el que lo entrena soy yo. Mío el error.'],
        loss: ['Hoy no hay excusas: lo he hecho mal yo. Los {jugadores} lo han dado todo.', 'El planteamiento era mío y no ha salido. Me lo como yo.', 'Que me caigan a mí las críticas. El equipo no se ha escondido.'],
        thrash: ['Esto es responsabilidad mía y lo asumo entero. No hay nada que repartir.', 'He fallado yo. Pido perdón a la afición y a la plantilla.'],
        tac: ['La decisión fue mía y la vuelvo a tomar. Si sale mal, que me lo digan a mí.', 'Lo decidí yo. Para eso me pagan, para equivocarme el primero.'],
        gen: ['Asumo lo que me toca. Para eso estoy aquí.', 'Si hay que dar la cara, la doy yo.']
      },
      senal: {
        err: ['{jug} sabe lo que ha hecho. Hay errores que en este equipo no se pueden repetir.', 'No voy a esconderlo: {jug} nos ha costado el partido.', '{jug} tiene que hacérselo mirar. Así no se compite.'],
        loss: ['Hay gente que hoy no ha estado a la altura, y {jug} lo sabe mejor que nadie.', 'Unos han corrido y otros no. {jug}, por ejemplo, no.'],
        gen: ['Hay {jugadores} que tienen que dar mucho más. Y saben quiénes son.']
      },
      datos: {
        res: ['Hemos rematado {tiros} veces por {tirosR} suyas. Los números dicen lo que ha pasado.', '{tiros} remates nuestros, {tirosR} del rival. Con eso, otros días se gana.', 'Mire las cifras: {tiros} tiros contra {tirosR}. El partido ha sido nuestro aunque el marcador diga otra cosa.'],
        win: ['{tiros} remates contra {tirosR}. No ha sido suerte, ha sido trabajo.', 'Los números acompañan: {tiros} tiros nuestros y solo {tirosR} suyos.'],
        err: ['Hemos generado más que ellos: {tiros} remates contra {tirosR}. Un error no borra eso.'],
        tac: ['El cambio se ve en los datos: después de moverlo, dominamos. {tiros} remates contra {tirosR}.'],
        gen: ['Los datos están ahí y no engañan. Lo revisaremos con calma.']
      },
      arbi: {
        ref: ['Que pongan las imágenes y que cada uno saque sus conclusiones. Yo ya las tengo.', 'Hoy el partido no lo han decidido los {jugadores}. Y ya está.', 'Pido respeto. Lo de hoy no se puede repetir.'],
        err: ['Esa roja a {jug} no se la sacan a otros. Lo digo y lo mantengo.'],
        loss: ['Nos han pitado en contra todo lo dudoso. Todo. Y eso pesa.', 'Con el mismo criterio para los dos equipos, hoy hablaríamos de otra cosa.'],
        gen: ['Del árbitro mejor no hablo, porque si hablo me multan.']
      },
      alto: {
        fig: ['Lo de {jug} es trabajo de todos los días. Se lo merece todo.', '{jug} es un ejemplo para el vestuario. Y no lo digo por decir.', 'Que se hable de {jug}. Lo ha hecho todo bien.'],
        win: ['Hoy quiero hablar de {jug}. Ha estado enorme.'],
        gen: ['Hay {jugadores} que están dando un paso adelante y quiero que se sepa.']
      },
      domi: {
        gen: ['Esto ya está. Ahora viene el {next} y es lo único que me importa.', 'Me quedo con lo bueno y a pensar en el {next}. Que vengan.', 'El domingo, contra el {next}, quiero ver esto mismo. O más.']
      },
      racha: {
        pre: ['Llegamos bien, y no es casualidad: el equipo sabe a qué juega.', 'Los últimos partidos dicen que estamos preparados. Toca demostrarlo otra vez.']
      },
      pique: {
        pre: ['Que hablen. Nosotros contestaremos en el campo y se les va a hacer largo.', 'Tienen motivos para estar nerviosos. Nosotros no.', 'Nos debemos una. Y las deudas se pagan.']
      },
      respeto: {
        pre: ['Respeto total al {rival}. Es un gran equipo y hay que estar perfectos.', 'Sabemos lo que vale el {rival}. Por eso nos lo tomamos tan en serio.']
      },
      grada: {
        pre: ['Le pido a nuestra gente que empuje desde el minuto uno. Con ellos somos otro equipo.', 'El estadio va a ser una caldera. Ese es nuestro jugador número doce.']
      }
    }
  };
})();
