/* TOUCHLINE — rueda de prensa «te escuchan tres»: lo que te piden, cómo reaccionan y lo que dices cuando te aprietan.
 *
 * encargos  por persona (capi: quien manda en el vestuario · evaristo: el presidente · rocio: la grada):
 *   id      clave
 *   si      tonos que quiere oír (cumple si MANTIENES uno)       no: tonos que no quiere oír (falla si MANTIENES uno)
 *   regla   'corte' (no cortes ninguna) o 'pillado' (que no te pillen)
 *   cuando  situación (claves de FLAGS en js/prensa.js; en la previa, las de la previa); prev: 1 vale en la previa,
 *           prev: 2 solo en la previa
 *   t       lo que te pide, corto · ok / ko: lo que dice cuando cumples / fallas
 * reac      lo que sueltan al oírte: a2 encantado, a1 bien, b1 mal, b2 fatal
 * fin       cómo se van: bien, medio, mal
 * aprieta   por tono: m (lo mantienes), z (matizas), c (cortas)
 * datos     lo que te enseñan cuando lo que mantienes no casa con el acta · firme: cuando sí casa
 * Tonos: hum humilde · pro protege · dur exige · pol polemiza · tec explica · amb promete · hu bromea
 * Huecos: los de siempre ({yo} {rival} {club} {next} {gf} {ga}), {tiros} {tirosR} {malo} {racha} y los de género ({chavales} {los} {ellos} {o}). */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  DB.oidos = {
    encargos: {
      capi: [
        { id: 'c_nombres', no: ['dur'], cuando: '!win', prev: 1, t: 'Que no nos des caña en público. Lo hablamos dentro.',
          ok: 'Has lavado los trapos en casa. Gracias, míster.', ko: 'Nos has puesto a parir delante de todos.' },
        { id: 'c_defiende', si: ['pro'], cuando: '!win', prev: 1, t: 'Defiéndenos. Hoy nos hace falta.',
          ok: 'Se ha oído en el vestuario. Y ha sentado bien.', ko: 'Esperaba una palabra buena. Una.' },
        { id: 'c_vamos', si: ['amb'], cuando: 'win', prev: 1, t: 'Di que vamos a por todas. Nos lo creemos.',
          ok: 'Eso es. Ahora hay que cumplirlo.', ko: 'Con lo bien que estamos, y tan tibio.' },
        { id: 'c_grupo', si: ['pro'], cuando: 'win', t: 'Acuérdate del grupo. Esto lo hemos sacado entre todos.',
          ok: 'El vestuario ha aplaudido la tele. Literal.', ko: 'Ni una palabra para los que corren.' },
        { id: 'c_chistes', no: ['hu'], cuando: 'lost', t: 'Hoy, ni un chiste. Aquí no se ríe nadie.',
          ok: 'Has estado serio. Tocaba.', ko: 'Dentro había gente llorando. Y tú de monólogo.' },
        { id: 'c_arbi', si: ['pol'], cuando: 'refMine', t: 'Di lo del árbitro, que lo hemos visto todos.',
          ok: 'Alguien tenía que decirlo.', ko: 'Se han ido de rositas otra vez.' },
        { id: 'c_pizarra', si: ['tec'], cuando: '!thrash', prev: 1, t: 'Habla de fútbol. De lo que trabajamos, no de lío.',
          ok: 'Por fin alguien explica lo que entrenamos.', ko: 'Mucho ruido. De fútbol, nada.' }
      ],
      evaristo: [
        { id: 'e_lios', no: ['pol'], prev: 1, t: 'Nada de incendios. Las multas las firmo yo.',
          ok: 'Ni una llamada de la Federación. Una maravilla.', ko: 'Ya me está sonando el teléfono. Y sé quién es.' },
        { id: 'e_humilde', si: ['hum'], prev: 1, t: 'Humildad. Es lo único que sale gratis en este club.',
          ok: 'Así habla un señor. Mi padre estaría orgulloso.', ko: 'Pedí humildad. Humildad pedí.' },
        { id: 'e_promesas', no: ['amb'], cuando: '!lost', prev: 1, t: 'No prometas nada. Luego vienen y me lo cobran.',
          ok: 'Ni una promesa. Hoy duermo del tirón.', ko: 'Ha prometido. En voz alta. Con cámaras.' },
        { id: 'e_trabajo', si: ['tec'], cuando: '!thrash', prev: 1, t: 'Explica el plan. Que vean que esto se trabaja.',
          ok: 'No lo he entendido todo, pero suena carísimo.', ko: 'Me preguntan los socios por el plan. ¿Y qué les digo?' },
        { id: 'e_exige', si: ['dur'], cuando: 'lost', t: 'Que se note que aquí se exige.',
          ok: 'Mano firme. Como en la fábrica.', ko: 'Muy blando. En la fábrica duraría una semana.' },
        { id: 'e_mentira', regla: 'pillado', cuando: '!win', t: 'Que no te pillen en un renuncio. Me leen los del banco.',
          ok: 'Todo cuadraba. Como mis embutidos.', ko: 'Le han pillado. En directo. Con los del banco viéndolo.' }
      ],
      rocio: [
        { id: 'r_cara', si: ['hum'], cuando: 'lost', t: 'Da la cara. Sin excusas.',
          ok: 'Ha dado la cara. En mi peña eso se respeta.', ko: 'Hemos hecho seiscientos kilómetros para oír excusas.' },
        { id: 'r_ilusion', si: ['amb'], cuando: '!lost', prev: 1, t: 'Ilusiónanos, que ya nos encargamos de creérnoslo.',
          ok: 'Tengo a media peña haciendo la maleta.', ko: 'Ni un poquito de ilusión. Ni para el desayuno.' },
        { id: 'r_cana', si: ['pol', 'dur'], cuando: '!win', t: 'Di las cosas como son. Con nombres.',
          ok: 'Por fin. Alguien ha dicho lo que grito yo desde el fondo.', ko: 'Palabras de goma. Rebotan y no dejan marca.' },
        { id: 'r_risa', si: ['hu'], cuando: 'win', prev: 1, t: 'Haznos reír, que hoy hay ganas.',
          ok: 'Lo he puesto ya tres veces en el bar.', ko: 'Con lo que apetecía hoy, y parecía un entierro.' },
        { id: 'r_pizarra', no: ['tec'], cuando: 'lost', t: 'No me vengas con la pizarra. Hoy, no.',
          ok: 'Ni una flechita. Se agradece.', ko: 'Perdemos y me saca la pizarra.' },
        { id: 'r_calles', regla: 'corte', prev: 1, t: 'No te calles ninguna. Contesta a todo.',
          ok: 'Ha contestado a todas. Con dos narices.', ko: 'Se ha callado. Y el que se calla, algo esconde.' },
        { id: 'r_nuestros', no: ['dur'], cuando: 'win', t: 'Hoy, ni un pero. Déjanos disfrutarlo.',
          ok: 'Un día sin peros. Casi lloro.', ko: 'Ganamos y nos riñe. Ganamos y nos riñe.' },
        { id: 'r_pique', si: ['pol'], prev: 2, cuando: ['league', '!fav'], t: 'Pícalos un poco. Es la previa, se permite.',
          ok: 'El grupo de la peña está ardiendo. En el buen sentido.', ko: 'Tan educado que me ha dado sueño.' }
      ]
    },

    reac: {
      capi: {
        a2: ['Así se habla.', 'Dentro lo están oyendo.', 'Con ese voy donde diga.', 'Eso nos hacía falta.'],
        a1: ['Bien dicho.', 'Me vale.', 'Justo es.'],
        b1: ['Eso, mejor dentro.', 'Uf.', 'Ya hablaremos.'],
        b2: ['¿En serio, míster?', 'Esto en el vestuario va a doler.', 'Apaga la tele, anda.']
      },
      evaristo: {
        a2: ['¡Qué señor!', 'Esto lo enmarco.', 'Así, así.', 'Que lo vea mi mujer.'],
        a1: ['Correcto.', 'Muy digno.', 'Bien, bien.'],
        b1: ['Ay.', 'Eso me va a costar una comida.', 'No me gusta el tono.'],
        b2: ['¡Que le apaguen el micro!', 'Mi tensión. Mi tensión.', 'Esto lo ha visto el banco.']
      },
      rocio: {
        a2: ['¡Ese es mi míster!', '¡Bien dicho, joder!', 'Esto va para una pancarta.', '¡Sube el volumen!'],
        a1: ['Ahí, ahí.', 'Vale. Me gusta.', 'Algo es algo.'],
        b1: ['Bah.', 'Eso no se lo cree nadie.', 'Ya empezamos.'],
        b2: ['¡Pero qué dice!', 'Bajo al estadio y se lo digo yo.', 'Qué vergüenza. Y con la bufanda puesta.']
      }
    },

    fin: {
      capi: {
        bien: ['El vestuario está contigo. Mañana se entrena con otra cara.', 'Te hemos visto juntos. Alguno ha aplaudido.'],
        medio: ['Ni bien ni mal. En el vestuario han cambiado de canal.', 'Correcto. Nadie lo va a recordar el lunes.'],
        mal: ['Dentro no ha gustado. Dales unos días.', 'Hay caras largas. Y no es por el partido.']
      },
      evaristo: {
        bien: ['Impecable. Le mando una caja de fuet.', 'Así da gusto pagar nóminas.'],
        medio: ['Podía haber sido peor. Siempre puede ser peor.', 'Ni frío ni calor. Como el palco en marzo.'],
        mal: ['Venga mañana a mi despacho. Y traiga una explicación.', 'He tenido que quitarle el sonido. Con eso se lo digo todo.']
      },
      rocio: {
        bien: ['La peña está encendida. Esta noche se canta.', 'Me has ganado para un mes. No lo gastes.'],
        medio: ['Bueno. Ni te silbo ni te canto.', 'He visto anuncios con más chispa.'],
        mal: ['En el bar te han llamado de todo. Yo, la primera.', 'Que sepas que la pancarta la estoy pintando yo.']
      }
    },

    aprieta: {
      hum: {
        m: ['Lo repito: la culpa y el trabajo son míos. No busque a nadie más.', 'Débil es esconderse. Yo estoy aquí sentado.', 'Lo he dicho y lo firmo. El primero que tiene que mejorar soy yo.', 'Reconocerlo no me quita autoridad. Me la da.'],
        z: ['A ver, culpa mía, pero esto es cosa de todos.', 'Digo que se puede mejorar. Tampoco me flagele.', 'Una cosa es ser humilde y otra regalarle el titular.', 'Mi parte la asumo. La de los demás, que la asuman ellos.'],
        c: ['Ahí lo dejo. Siguiente.', 'Ya me he confesado bastante por hoy.', 'Eso lo hablo con mi almohada.']
      },
      pro: {
        m: ['Con los míos, siempre. Que se metan conmigo.', 'Los defiendo hoy y los defenderé cuando no haya cámaras.', 'Ni un paso atrás: ese vestuario se deja la piel.', 'Quien toque a uno de los nuestros pasa antes por mí.'],
        z: ['Los defiendo, pero dentro ya hemos hablado.', 'No digo que esté todo bien. Digo que son buenos.', 'Hay cosas que corregir y se corregirán. Sin público.', 'Protegerlos no es estar ciego. Lo he visto igual que usted.'],
        c: ['Del vestuario no doy ni la hora.', 'Eso se queda dentro. Siguiente.', 'Por ahí no va a sacar nada.']
      },
      dur: {
        m: ['Lo mantengo. El que no lo entienda, que me pregunte el lunes.', 'Aquí se exige. Y a quien le pese, tiene la puerta sin pestillo.', 'He dicho lo que he visto. Y lo he visto dos veces.', 'Sí. Hay quien hoy no ha estado. Y sabe que se lo digo a la cara.'],
        z: ['Digo que todos podemos dar más, y me pongo el primero.', 'Es exigencia, no un juicio. No me lo afile.', 'Hablaba del equipo, no de una persona.', 'Hoy, así. Mañana lo mismo digo lo contrario.'],
        c: ['Los nombres, dentro.', 'No voy a hacerle la lista.', 'Eso ya lo saben los que lo tienen que saber.']
      },
      pol: {
        m: ['Lo mantengo palabra por palabra. Apunte, apunte.', 'Digo lo que ha visto todo el mundo. Que me llamen.', 'No me escondo: así lo pienso y así lo digo.', 'Si por decir la verdad me multan, que pasen el datáfono.'],
        z: ['No acuso a nadie. Pido que se mire.', 'He dicho que no me gusta. De ahí a una guerra hay un trecho.', 'Quíteme el fuego de la frase y se la firmo.', 'En caliente se dicen cosas. Quédese con la mitad.'],
        c: ['Por hoy ya he pagado bastantes multas.', 'Siguiente, que nos conocemos.', 'No le voy a echar yo la gasolina.']
      },
      tec: {
        m: ['Es exactamente eso. Mire el partido otra vez y me llama.', 'No es una excusa, es lo que ha pasado. Tengo el vídeo.', 'Lo mantengo: el partido se explica ahí.', 'Se lo dibujo si quiere. Pero es así.'],
        z: ['Hay más cosas, claro. La pizarra no lo tapa todo.', 'Es una parte. La otra son las ganas, y también se trabajan.', 'Digo que influyó. No que fuera lo único.', 'El fútbol no cabe en un papel. Pero ayuda.'],
        c: ['Esto da para dos horas, y tiene usted que cerrar edición.', 'La pizarra se queda en casa.', 'No le voy a contar el plan al rival.']
      },
      amb: {
        m: ['Lo digo y lo mantengo: vamos a por ello. Apunte la fecha.', 'Si no lo conseguimos, aquí me tiene. Pero lo vamos a conseguir.', 'Subrayado. En negrita. Y con mi firma.', 'No es un sueño, es el objetivo. Lo repito cuando quiera.'],
        z: ['Es una ilusión. Una promesa ya es otra cosa.', 'Digo que podemos. No le he dado fecha.', 'Paso a paso. Pero uno de los pasos va hacia arriba.', 'Póngalo con un signo de interrogación, y tan amigos.'],
        c: ['Eso, en mayo.', 'No me saque la bola de cristal.', 'Hasta ahí. Que luego lo ponen en una taza.']
      },
      hu: {
        m: ['Si no me río, lloro. Y llorar sale caro.', 'El chiste es mío y lo defiendo hasta el final.', 'Era una broma. Buena, además.', 'Se puede ganar un partido y tener gracia. Está comprobado.'],
        z: ['Bueno, ya en serio: hay cosas que mejorar.', 'Una broma y vuelvo a mi cara de siempre.', 'Tiene razón, no era para tanto. Ni para tan poco.', 'Me río por no aburrirle. Pero trabajo, eh.'],
        c: ['Se acabó el espectáculo. Siguiente.', 'La segunda función es a las diez.', 'Los chistes explicados no tienen gracia.']
      }
    },

    // Lo que te enseñan cuando te pillan (según lo que no casa) y el titular que sale mañana
    datos: {
      tiros: { l: ['Le leo el acta, míster: {tiros} tiros suyos y {tirosR} de ellos.', 'Tengo aquí {tirosR} tiros del rival y {tiros} de los suyos. ¿Sigo?'],
        h: ['{yo} explica un partido que nadie vio', '{yo} saca la pizarra y el acta le saca los colores'] },
      malo: { l: ['Lo de {malo} lo ha visto todo el estadio. ¿También se dejó la piel?', 'Entonces, ¿lo de {malo} lo hemos soñado?'],
        h: ['{yo} tapa lo que vio todo el estadio', '{yo} pone la mano en el fuego. Huele a quemado'] },
      ganado: { l: ['Míster, que ha ganado {gf}-{ga}. ¿De qué partido me habla?', 'Han ganado. ¿Quiere que le lea el marcador?'],
        h: ['{yo} gana y se enfada', 'Ganar tampoco le vale a {yo}'] },
      perdido: { l: ['Han perdido {gf}-{ga}. ¿De verdad le hace gracia?', 'Míster, detrás de esa cámara hay gente que ha hecho cinco horas de coche.'],
        h: ['{yo} se ríe. Su afición, no', 'Chistes en un velatorio: la noche de {yo}'] },
      sinpol: { l: ['¿Qué jugada, exactamente? Porque en el acta no hay ni una.', 'He repasado las polémicas del partido. Están en blanco.'],
        h: ['{yo} ve fantasmas con silbato', 'La polémica que solo vio {yo}'] },
      racha: { l: ['¿Con qué lo respalda? Porque llegan con {racha}.', 'Muy bonito. Pero llegan con {racha}.'],
        h: ['{yo} promete con los bolsillos vacíos', 'Los sueños de {yo} y la tabla de verdad'] }
    },
    firme: ['Mira el acta. Mira tu cara. Guarda el bolígrafo.', 'Repasa sus notas. No encuentra por dónde entrar.', 'Asiente despacio. Eso no tiene vuelta.', 'Cuadra todo. La sala se relaja un poco.'],
    compra: ['Lo apunta entero. Esa frase va a dar que hablar.', 'Subraya dos veces. Lo tiene.', 'Se gira hacia su compañero: «¿Lo has grabado?».', 'Levanta el pulgar. Ya tiene lo suyo.'],
    tibio: ['Lo apunta sin mirar. Página par, abajo.', 'Tacha media frase. Se queda en nada.', 'Se encoge de hombros. Con eso no abre nadie.'],
    corte: ['Murmullos. Alguien pone los ojos en blanco.', 'Silencio incómodo. Se oye el fluorescente.', 'Treinta bolígrafos se paran a la vez.'],
    huye: ['«Que conste que no contesta», dice en voz alta.', 'Escribe una sola palabra. Desde aquí se lee: «Huye».'],
    retuerce: ['Sonríe. Le ha puesto a tu frase lo que le faltaba.', 'Ya está tecleando. Y no se parece a lo que has dicho.'],

    // Tus promesas: si mantienes algo ambicioso, el siguiente partido te lo cobra
    prom: {
      hecha: ['Has prometido ante las cámaras. Contra el {next} te lo van a recordar.', 'Lo has dicho en voz alta: contra el {next} no vale perder.'],
      bien: ['Lo dijo y lo hizo', '{yo} cumple su palabra'],
      bienT: '«{cita}», había dicho en la sala de prensa. Y la grada se lo ha cobrado en canciones.',
      mal: ['La frase que persigue a {yo}', '{yo} se come sus palabras'],
      malT: '«{cita}», había dicho en la sala de prensa. Hoy la repiten en todas las tertulias.',
      vuelveOk: ['Usted lo dijo aquí: «{cita}». Y cumplió. Ahora dígame:', 'La otra vez prometió y acertó. Aprovecho la racha.'],
      vuelveKo: ['Usted dijo aquí: «{cita}». Lo tengo enmarcado. Ahora dígame:', 'Traigo su promesa del otro día recortada. No le ha sentado bien el papel. A lo que iba:']
    }
  };
})();
