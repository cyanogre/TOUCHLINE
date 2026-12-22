/* TOUCHLINE — la gente del club: quiénes son y lo que dicen (lógica en js/gente.js, guía en docs/GENTE.md).
 *
 * Textos: {rival} {club} {gol} (quien marcó) {estrella} {capi} {herido} {cansado} {joven} {pos} {gf} {gc}
 *         {prox} es el próximo rival. [[él|ella]] según el equipo sea masculino o femenino; <<listo|lista>> según seas mánager o mánagera.
 * Línea: 'texto' (habla quien visita) o ['quién', 'texto', 'emoción'].
 * Respuesta: ['lo que dices', 'lo que contesta' o [líneas], efectos]. Efectos: af (trato con quien habla), otros {quién: n},
 *   mor (vestuario), fans, board, cash, fit, mem (lo que recordará). */
window.TL_GENTE = {
  cast: {
    paca: { n: 'Paca Lozano', s: 'Paca', role: 'Utillera', pitch: 640, rate: 1.05,
      bio: 'Treinta y un años lavando las camisetas del club. Sabe quién está contento por cómo deja la toalla.' },
    evaristo: { n: 'Evaristo Quiroga', s: 'Don Evaristo', role: 'Presidente', pitch: 400, rate: 1.25,
      bio: 'Hizo fortuna con los embutidos y la está deshaciendo con el fútbol. Supersticioso, solemne y con el corazón en la boca.' },
    noa: { n: 'Noa Ferrer', s: 'Noa', role: 'Analista', pitch: 930, rate: 0.85,
      bio: 'Veintiséis años y tres pantallas. Ve en un vídeo lo que los demás no ven en el campo. Le cuesta más ver a la gente.' },
    anselmo: { n: 'Anselmo Rueda', s: 'Anselmo', role: 'Jardinero', pitch: 345, rate: 1.2,
      bio: 'Lleva cuarenta años cuidando el césped y no se fía de nadie que lo pise. Eso te incluye.' },
    samu: { n: 'Samuel Obiang', s: 'Samu', role: 'Fisio del club', pitch: 480, rate: 1.1,
      bio: 'Manos de santo y chistes de juzgado de guardia. Fue canterano de la casa, aunque no le gusta contarlo.' },
    rocio: { n: 'Rocío Vidal', s: 'Rocío', role: 'Presidenta de la peña', pitch: 800, rate: 0.95,
      bio: 'No se ha perdido un partido en veintidós años. Te querrá o te odiará, pero nunca le darás igual.' }
  },
  trato: [[0, 'Os saludáis y poco más'], [20, 'Os vais conociendo'], [40, 'Os lleváis bien'], [60, 'Hay confianza'], [85, 'Es de tu familia']],

  // ------------------------------------------------------------ Historias: por capítulos, y recuerdan lo que hiciste
  stories: {
    paca: [
      { id: 'lavadora', af: 0, lines: ['Míster, un momento. Se nos ha muerto **la Paquita**.', 'La lavadora. Del noventa y cuatro. Ha lavado un ascenso, dos descensos y una boda.', 'O me compras otra, o el domingo salen [[los chicos|las chicas]] oliendo a derbi.'],
        ch: [['Compra la mejor que encuentres', ['¿La mejor? Ay, míster. Que me la llevo a casa a dormir.', 'La voy a llamar como tú. No sé si es un honor, pero va a centrifugar como nadie.'], { af: 12, cash: -6000, mem: ['lav', 'nueva'] }],
          ['¿Y si la arreglamos entre los dos?', ['¿Tú? ¿Con esas manos de pizarra?', 'Bueno, trae la llave inglesa. Si explota, por lo menos tendremos una historia.'], { af: 15, mem: ['lav', 'arreglo'] }],
          ['Que aguante hasta final de temporada', ['Aguantar, aguanta todo el mundo. Hasta que no.', 'Luego no me vengas con que las camisetas han encogido.'], { af: -6, mem: ['lav', 'no'] }]] },
      { id: 'taquilla', af: 18, lines: ['¿Has visto la **taquilla 13**? La que está siempre cerrada.', 'No la uses. No es manía. Bueno, sí es manía, pero es mía.', 'Era de un chaval. Diecinueve años, el mejor que he visto entrar por esa puerta. Una rodilla, una tarde, y se acabó.', 'La limpio todos los lunes. Por si vuelve.'],
        ch: [['¿Cómo se llamaba?', ['Mira, eso que te lo cuente él, si quiere.', 'Está más cerca de lo que crees.'], { af: 8, mem: ['t13', 1] }],
          ['Esa taquilla no se toca', ['Gracias. El anterior míster quiso poner ahí la cafetera.', 'Duró hasta noviembre. El míster, digo.'], { af: 14, mor: 0.6, mem: ['t13', 1] }],
          ['Paca, nos hace falta el sitio', ['Pues que se cambien por turnos. Como en los pueblos.', 'Esa puerta no la abre nadie mientras yo tenga las llaves.'], { af: -8, mem: ['t13', 1] }]] },
      { id: 'jubilacion', af: 40, lines: ['Me ha llegado una carta. De las de ventanilla.', 'Que ya me puedo **jubilar**, dicen. Sesenta años no los tengo, pero cotizados… cotizados tengo por dos.', 'Mi hija quiere que me vaya al pueblo. Yo le he dicho que lo consulto con el cuerpo técnico.'],
        ch: [['No sé llevar esto sin ti', ['Eso ya lo sabía yo. Quería oírlo.', 'Un año más. Y luego otro. Así llevo treinta y uno.'], { af: 14, mor: 0.8, mem: ['jub', 'queda'] }],
          ['Te lo has ganado: descansa', ['Ay, <<hijo|hija>>. Qué bien hablas y qué poco me conoces.', 'A mí me jubilan del todo o no me jubilan. Pero gracias por no pensar en ti.'], { af: 10, mem: ['jub', 'libre'] }],
          ['¿Y si te hacemos un homenaje?', ['¿A mí? ¿En el centro del campo? ¿Con Anselmo mirando dónde piso?', 'Que sea cortito. Y nada de discursos del presidente, que se nos hace de noche.'], { af: 18, fans: 0.003, mor: 1, otros: { anselmo: 2, rocio: 4 }, mem: ['jub', 'homenaje'] }]] },
      { id: 'chandal', af: 62, lines: ['Cierra la puerta. Que no nos vean.', 'Toma. Es un chándal. Ya sé que tienes cuatro. Este tiene **tus iniciales bordadas**. A mano. Por mí.', 'En treinta y un años he bordado tres. Uno está en una vitrina, otro se lo llevaron a la tumba y este es el tuyo.'],
        ch: [['Me lo pongo el domingo', ['Y si perdéis, no me lo laves con lejía para olvidarlo.', 'Anda, vete. Que se me mete algo en el ojo. Será el suavizante.'], { af: 12, mor: 1.2, mem: ['chandal', 1] }],
          ['No sé qué decir, Paca', ['Pues no digas nada, que es cuando más <<guapo|guapa>> estás. Digo… cuando mejor estás.'], { af: 14, mor: 1, mem: ['chandal', 1] }]] }
    ],
    evaristo: [
      { id: 'corbata', af: 0, lines: ['Míster, ¿se ha fijado en mi **corbata**? La dorada. La llevaba el día del último ascenso.', 'Mi mujer dice que ya se tiene en pie sola. Yo digo que es fe.', 'Dígame la verdad: ¿usted cree en estas cosas?'],
        ch: [['Creo en lo que funcione', ['¡Un pragmático! Así hice yo la fábrica de chorizos.', 'Pues no me la quito hasta mayo. Avise a los del palco.'], { af: 10, board: 1 }],
          ['Yo llevo los mismos calcetines desde agosto', ['¿Lavados?', '…No conteste. Deme la mano. La otra.'], { af: 14, board: 1.5 }],
          ['Creo en entrenar', ['Ya. Entrenar. Claro.', 'Es usted de los fríos. Mi yerno también es así y no le llamo.'], { af: -4 }]] },
      { id: 'fabrica', af: 18, lines: ['Le voy a contar algo que no sabe ni el tesorero.', 'Cuando compré el club, el banco me pidió una garantía. Puse **la fábrica**. La de mi padre.', 'O sea que cuando usted pierde en el ochenta y nueve, a mí me tiembla el secadero de jamones.'],
        ch: [['¿Por qué lo hizo?', ['Porque mi padre me traía de la mano todos los domingos.', 'Y porque el fútbol no lo compra uno con la cabeza. Con la cabeza se compran cerdos.'], { af: 14, board: 1.5, mem: ['fab', 1] }],
          ['No le voy a fallar', ['No me lo prometa. Los que prometen me salen caros.', 'Pero gracias.'], { af: 10, board: 2, mem: ['fab', 1] }],
          ['Eso no me ayuda a dormir', ['A mí tampoco. Por eso se lo cuento.'], { af: 5, mem: ['fab', 1] }]] },
      { id: 'fondo', af: 38, lines: ['Han venido unos señores. Con gafas sin montura. Un **fondo de inversión**.', 'Quieren comprar el club. Pagan bien. Muy bien. La fábrica quedaría libre.', 'Dicen que «optimizarían la experiencia de marca». He tenido que pedirles que me lo repitieran.', 'Usted, ¿qué haría?'],
        ch: [['No venda. Esto no es una marca', ['Eso le dije a mi mujer. Ella me dijo otra cosa.', 'Les he mandado una cesta de embutidos y un «no, gracias». Con mucho lomo, para que duela.'], { af: 14, fans: 0.006, board: 2, otros: { rocio: 10, paca: 4, anselmo: 4 }, mem: ['fondo', 'no'] }],
          ['Piense en su familia', ['En eso pienso. Y por eso no duermo.', 'Les he dicho que esperen. Un año. Los fondos saben esperar; los jamones, también.'], { af: 16, mem: ['fondo', 'espera'] }],
          ['Con ese dinero ficharíamos', ['Usted ficharía. Yo vería los partidos por la tele.', 'Lo pensaré. Pero no se lo diga a la señora de la peña, que me quema el coche.'], { af: -6, otros: { rocio: -8 }, mem: ['fondo', 'si'] }]] },
      { id: 'palco', af: 62, lines: ['Míster. Le he puesto una placa en el palco. Pequeña. De latón.', 'Pone su nombre y «**Siéntese cuando quiera**». Mi padre tenía una igual en la barra del bar.', 'El fútbol me ha costado dinero, pelo y un matrimonio y medio. Pero me ha dado domingos.'],
        ch: [['Vamos a darle muchos más', ['Así sea. Y si no, por lo menos que haya bocadillo.'], { af: 12, board: 4, mem: ['placa', 1] }],
          ['¿El matrimonio y medio?', ['El medio está en trámite. Depende de cómo acabe la liga.', 'Usted a lo suyo. Presión, ninguna.'], { af: 14, board: 3, mem: ['placa', 1] }]] }
    ],
    noa: [
      { id: 'informe', af: 0, lines: ['Hola, eh, soy Noa. La de los vídeos. Llevo cuatro meses aquí. Nos cruzamos en la máquina del café. Tú pediste un cortado.', 'Te he hecho un **informe** de cada partido. Cuarenta páginas. Con índice.', 'El anterior míster los usaba para calzar la mesa. No pasa nada. Es buen papel.'],
        ch: [['Déjamelo, me lo leo esta noche', ['¿En serio? ¿Entero? ¿Los anexos también?', 'Hay un chiste en la página treinta y uno. Si te ríes, sabré que has llegado.'], { af: 15, mem: ['inf', 'lee'] }],
          ['Dime lo más importante en una frase', ['Vale. Una frase. Sin comas. Uf.', '…«Cuando perdéis el balón os quedáis mirándolo.» ¿Eso vale?', 'Vaya. Pues se ve que se puede.'], { af: 12, fit: 1, mem: ['inf', 'frase'] }],
          ['Yo soy más de mirar a los ojos', ['Ya. Bueno. Los ojos también los tengo clasificados.', 'Es broma. Más o menos.'], { af: -3, mem: ['inf', 'no'] }]] },
      { id: 'apuesta', af: 16, lines: ['He hecho una **apuesta** con Anselmo y creo que la he liado.', ['anselmo', 'La niña dice que el césped, medio dedo más corto, hace que el balón corra más.'], 'Lo dice la física.', ['anselmo', 'La física no ha pasado una helada en febrero.'], 'Necesitamos un juez. Y él dice que tú eres el único que no pisa donde no debe.'],
        ch: [['Tiene razón Noa', ['¡Toma! O sea, perdón. Con respeto.', ['anselmo', 'Medio dedo. Y si se quema, lo riegas tú con lágrimas.']], { af: 10, otros: { anselmo: -4 }, mem: ['ap', 'noa'] }],
          ['Tiene razón Anselmo', [['anselmo', 'Cuarenta años. No digo más.'], 'Vale. Pero me dejas poner un sensor. Uno. Pequeñito.', ['anselmo', '…Que no se vea.']], { af: 2, otros: { anselmo: 12 }, mem: ['ap', 'ans'] }],
          ['Medid los dos, y el que pierda paga el café', [['anselmo', 'Yo no tomo café. Tomo achicoria.'], '¿Eso existe?', ['anselmo', 'Ven, que te enseño. Trae el cacharro ese.'], 'Míster… creo que tengo un amigo de setenta años.'], { af: 12, otros: { anselmo: 10 }, mem: ['ap', 'dos'] }]] },
      { id: 'oferta', af: 38, lines: ['¿Tienes un minuto? Bueno, tres. He cronometrado lo que tardo en decirlo.', 'Me han llamado de **un club grande**. Departamento de datos. Con ventanas. Y me pagarían, no sé, como a una persona.', 'Y yo solo pensaba en quién le iba a explicar a Anselmo lo del sensor.'],
        ch: [['Te subo el sueldo. Quédate', ['¿Puedes hacer eso? ¿Así, hablando?', 'Vale. Sí. Me quedo. Voy a llorar un poco, pero de forma eficiente.'], { af: 16, cash: -12000, mem: ['of', 'sube'] }],
          ['Ve. Te lo has ganado', ['…', 'Nadie me había dicho nunca que me fuera y que sonara tan bien.', 'Les he dicho que no. Aquí me escuchan. Allí tenían ventanas.'], { af: 20, mem: ['of', 've'] }],
          ['No me hagas esto ahora', ['No, si no te lo hago a ti. Me lo hago a mí.', 'Me quedo hasta junio. Luego ya veremos.'], { af: -6, mem: ['of', 'mal'] }]] },
      { id: 'pagina31', af: 62, lines: ['Te he traído el último informe. Tiene **una página**.', 'Pone: «Están bien. Se buscan sin mirar. No toques nada.»', 'Cuarenta páginas para aprender a escribir una. Eso me lo has enseñado tú. Bueno, y Anselmo, que no sabe lo que es un anexo.'],
        ch: [['Esta la voy a enmarcar', ['No, por favor. Que tiene una errata.', '…Vale, enmárcala.'], { af: 12, mor: 0.8 }], ['¿Y el chiste de la página 31?', ['Era: «¿Qué hace un lateral en una biblioteca? Centrar la atención.»', 'Lo siento. Lo siento muchísimo.'], { af: 15, mor: 0.6 }]] }
    ],
    anselmo: [
      { id: 'cesped', af: 0, lines: ['Eh. Usted. **Por la banda no.**', 'Ese trozo lo resembré el martes. Está naciendo.', 'He visto pasar a catorce entrenadores. El césped sigue aquí.'],
        ch: [['Perdone. ¿Por dónde paso?', ['…Por detrás de la portería. Como las personas.', 'Es el primero que pregunta. Los otros trece saltaron la cuerda.'], { af: 14, mem: ['cesp', 1] }],
          ['Está precioso, Anselmo', ['Está regular. En abril estará bien.', 'Pero se agradece.'], { af: 10, mem: ['cesp', 1] }],
          ['Es solo hierba', ['Y usted es solo un señor con chándal.'], { af: -10, mem: ['cesp', 0] }]] },
      { id: 'concierto', af: 14, lines: ['¿Le ha dicho algo el presidente del **concierto**?', 'Quince mil personas bailando encima de mi área grande. Con tacones. Con cerveza.', ['evaristo', 'Son unos ingresos, Anselmo. Extraordinarios.'], 'Extraordinario va a ser el barro. Míster, diga algo.'],
        ch: [['El campo no se toca', [['evaristo', '¿Y quién le dice al representante del cantante que no?'], 'Yo. Con la manguera.', 'Le debo una, míster. No se me va a olvidar.'], { af: 18, otros: { evaristo: -6 }, mem: ['conc', 'no'] }],
          ['El club necesita el dinero', [['evaristo', 'Gracias, míster. La cordura.'], 'Ya. El dinero. El dinero no amortigua una caída.'], { af: -12, cash: 40000, otros: { evaristo: 8 }, mem: ['conc', 'si'] }],
          ['Que toquen en el aparcamiento', [['evaristo', '¿En el aparcamiento? ¿Entre los contenedores?'], 'Tiene buena acústica. Yo he cantado allí.', ['evaristo', '…Lo llamaremos «formato íntimo». Cobraremos el doble.']], { af: 12, cash: 18000, otros: { evaristo: 6 }, mem: ['conc', 'park'] }]] },
      { id: 'vista', af: 40, lines: ['Voy a decirle una cosa y no quiero caras.', 'Ayer pinté la línea de fondo y me salió torcida. Un palmo. **No la veía.**', 'El médico dice que es de la edad. Yo digo que es de mirar verde cuarenta años.', 'No se lo cuente a nadie. Y menos a la niña de los ordenadores.'],
        ch: [['¿Y si Noa le ayuda? Sin contarle por qué', ['Es lista. Lo va a saber en dos días.', '…', 'Bueno. Que venga. Le enseño a oler cuándo va a llover y ella me dice si la línea va recta.'], { af: 16, otros: { noa: 8 }, mem: ['vista', 'noa'] }],
          ['Mientras quiera, el campo es suyo', ['No me ablande, que tengo que coger el rastrillo.', 'Gracias, <<hijo|hija>>.'], { af: 16, mor: 0.5, mem: ['vista', 'suyo'] }],
          ['Quizá es hora de dejarlo', ['Puede. Pero esa hora la pongo yo.'], { af: -8, mem: ['vista', 'deja'] }]] },
      { id: 'lineas', af: 62, lines: ['Venga. Conmigo. Al centro. **Puede pisar.**', 'Coja la máquina de pintar. Despacio. El círculo central lo hace usted hoy.', 'Nunca se la he dejado a un entrenador. A uno le dejé el rastrillo y mire cómo acabó.'],
        ch: [['¿Así está bien?', ['Está torcido.', 'Déjelo. Que se note que es suyo.'], { af: 14, mor: 1, mem: ['lin', 1] }], ['¿Y si me sale mal?', ['Pues sale mal y el domingo jugamos igual. Eso es el fútbol. Y la hierba.'], { af: 14, mor: 1, mem: ['lin', 1] }]] }
    ],
    samu: [
      { id: 'pacto', af: 0, lines: ['Míster, un trato entre <<caballeros|gente seria>>. ¿Sabes qué le dice un gemelo a otro?', '«No te sobrecargues, que somos dos.»', 'Vale. Lo serio: si yo digo que alguien **no juega, no juega**. Aunque sea una final. Aunque me lo pida llorando.'],
        ch: [['Trato hecho', ['Me gusta. Los que dicen «ya veremos» acaban en mi camilla. De los nervios.'], { af: 14, fit: 1, mem: ['pacto', 'si'] }],
          ['Trato hecho, si dejas los chistes', ['Eso es negociar con rehenes.', 'Uno al mes. Es mi última oferta.'], { af: 12, mem: ['pacto', 'si'] }],
          ['La última palabra es mía', ['La última, sí. La penúltima es de la rodilla.'], { af: -7, mem: ['pacto', 'no'] }]] },
      { id: 'trece', af: 18, need: 't13', lines: ['Paca te ha hablado de la taquilla. Me lo ha dicho ella. Me lo dice todo.', '**Era mía.** El trece. Diecinueve años y una rodilla que sonó como una rama.', 'Estudié esto para entender por qué. Y luego volví, porque no sabía estar en otro sitio.', 'No la abro. No por pena. Es que dentro hay unas botas que me quedaban de miedo.'],
        ch: [['¿Has vuelto a tocar un balón?', ['Solo para inflarlo.', '…Hacía años que nadie me lo preguntaba.'], { af: 14, mem: ['trece', 1] }],
          ['[[Los chicos|Las chicas]] tienen suerte de tenerte', ['Eso díselo cuando les ponga el hielo.', 'Gracias, míster. De verdad.'], { af: 14, mor: 0.5, mem: ['trece', 1] }]] },
      { id: 'saque', af: 42, need: 'trece', lines: ['La peña organiza un partido benéfico. Me han pedido que haga **el saque de honor**.', ['rocio', 'Pedido, no. Exigido. Le hemos hecho hasta la camiseta.'], 'Con el trece. Míster, llevo sin pisar el campo con botas desde que era un crío. No sé si…'],
        ch: [['Abre la taquilla, Samu', ['…', ['paca', 'Las botas están limpias. Todos los lunes. ¿Qué te creías que hacía ahí dentro?'], 'Vale. Vale. Dadme un minuto.'], { af: 20, mor: 2, fans: 0.004, otros: { paca: 10, rocio: 6 }, mem: ['saque', 1] }],
          ['Solo si a ti te apetece', ['Me apetece desde hace diecinueve años.', ['rocio', '¡Pues ya está! Trae las botas y deja de llorar, que se contagia.']], { af: 18, mor: 1.6, fans: 0.004, otros: { rocio: 6, paca: 6 }, mem: ['saque', 1] }],
          ['Mejor no te arriesgues', ['Sí. Será lo mejor.', ['rocio', 'Míster, a veces eres más frío que el banquillo de febrero.']], { af: -4, otros: { rocio: -6 }, mem: ['saque', 0] }]] }
    ],
    rocio: [
      { id: 'cena', af: 0, lines: ['¡Tú! Sí, tú. Soy Rocío, **la de la peña**. La que grita. Fijo que me has oído.', 'Este viernes hay cena. Tortilla, vino de la casa y sinceridad.', 'El anterior no vino nunca. Le cantamos una canción muy bonita al echarle.'],
        ch: [['Allí estaré', ['¡Ole! Ven con hambre y sin orgullo.', 'Y si te sacan a bailar, bailas. Son las normas.'], { af: 16, fans: 0.004, mem: ['cena', 'si'] }],
          ['Voy si no me preguntáis por el once', ['Te vamos a preguntar por el once.', 'Pero con la boca llena, que es más educado.'], { af: 14, fans: 0.004, mem: ['cena', 'si'] }],
          ['Tengo que preparar el partido', ['Ya. Como el anterior.', 'Le guardamos un trozo de tortilla. Está en el mismo sitio que su contrato.'], { af: -8, mem: ['cena', 'no'] }]] },
      { id: 'cancion', af: 16, lines: ['Te hemos hecho **una canción**. No te emociones, que la letra es provisional.', 'Si ganáis, rima con «campeón». Si perdéis, rima con otra cosa.', '¿Quieres oírla?'],
        ch: [['Cántala entera', ['«Míster, míster, pon a los once, / que el banquillo se ha dormido, / y si no ganas el domingo…»', 'El final lo dejo abierto. Por si acaso.'], { af: 12, fans: 0.003 }],
          ['Prefiero oírla en el estadio', ['Uy, qué <<listo|lista>>. Eso hay que ganárselo.', 'Vale. Trato. Pero desafinamos muchísimo, avisado quedas.'], { af: 14, mem: ['canc', 1] }]] },
      { id: 'asiento', af: 38, lines: ['¿Has visto que a mi lado hay siempre **un asiento vacío**?', 'Fila siete, el catorce. Es de mi padre. Bueno. Era.', 'Sigo pagando el abono. Ya sé que es una tontería. Pero alguien tiene que guardarle el sitio.'],
        ch: [['No es ninguna tontería', ['No me digas esas cosas, que tengo una reputación.', 'Un día te sientas tú. Una parte. Él te habría puesto verde.'], { af: 18, mem: ['asi', 1] }],
          ['Que el club se lo guarde para siempre', ['¿Se puede hacer eso?', ['evaristo', 'Se puede. Lo acabo de decidir. Y sin cobrar, que conste en acta.'], 'Jo. Jo, míster. Me vais a hacer llorar con el maquillaje de los partidos.'], { af: 22, fans: 0.004, otros: { evaristo: 6 }, mem: ['asi', 2] }],
          ['Eso es dinero para la peña', ['Es dinero mío. Y es sitio suyo.'], { af: -10, mem: ['asi', 0] }]] },
      { id: 'tifo', af: 60, lines: ['Cierra los ojos. No, mejor no, que te caes.', 'Hemos pintado **un tifo**. Sesenta metros. Tres semanas en el garaje de mi primo.', 'Sales tú. De espaldas, mirando el campo. Debajo pone: «Aquí no estás solo».', 'Es de la peña entera, pero la frase es mía.'],
        ch: [['Es lo más bonito que me han hecho', ['Pues espera a ver el que tenemos para cuando te vayas.', 'Que es broma. No te vayas.'], { af: 16, fans: 0.008, mor: 1.5, mem: ['tifo', 1] }],
          ['¿De espaldas? ¿Tan <<feo|fea>> soy?', ['La cara no nos salía. Lo intentamos. Parecías un horno.'], { af: 16, fans: 0.008, mor: 1.5, mem: ['tifo', 1] }]] }
    ]
  },

  // ------------------------------------------------------------ Visitas sueltas: lo que ha pasado esta semana
  // when(c): c = { r, gf, ga, home, w (victorias seguidas), l (derrotas), hurt, tired, scorer, week, left, pos, target, cash, rain, mem, af }
  scenes: [
    // Paca
    { id: 'p_goleada', who: 'paca', when: c => c.r === 'V' && c.gf - c.ga >= 3, lines: ['He contado las camisetas del partido y faltan tres. Las han regalado. **De contentos.**', 'Dile a [[los chicos|las chicas]] que la próxima vez regalen los calcetines, que son más baratos.'] },
    { id: 'p_derrota', who: 'paca', when: c => c.r === 'D', lines: ['Hoy en el vestuario no se oía ni el secador.', 'He dejado bizcocho en la mesa. No arregla nada, pero nadie llora con la boca llena.'],
      ch: [['Gracias, Paca. Lo necesitaban', ['Y tú también. Te he guardado la esquina, la tostadita.'], { af: 4, mor: 0.6 }], ['Que no se acomoden', ['Es bizcocho, míster. No un contrato vitalicio.'], { af: -1 }]] },
    { id: 'p_barro', who: 'paca', when: c => c.rain, lines: ['¿Tú sabes lo que es sacar **el barro** de veintidós camisetas?', 'No, no lo sabes. Tú sabes lo que es un cuatro cuatro dos.'], ch: [['¿Te echo una mano?', ['Trae. Agua fría primero. El barro, como el enfado: si lo calientas, se queda.'], { af: 6 }], ['Eres la mejor', ['Ya. Díselo a la lavadora.'], { af: 2 }]] },
    { id: 'p_toalla', who: 'paca', when: c => c.sad, lines: ['Yo no soy de contar cosas. Pero {triste} lleva tres días **tirando la toalla al suelo**.', 'Y eso, en mi idioma, es que algo le duele y no es la pierna.'], ch: [['Hablaré con [[él|ella]]', ['Sin libreta, ¿eh? Con un café.'], { af: 5, sad: 6 }], ['Ya se le pasará', ['Puede. O se lo pasa a otro.'], { af: -2 }]] },
    { id: 'p_joven', who: 'paca', when: c => c.young, lines: ['{joven} me ha pedido perdón por ensuciar la camiseta. **Perdón.** En un entrenamiento.', 'A [[ese chico|esa chica]] cuídamel[[o|a]]. Quien pide perdón por el barro no se tuerce.'] },
    { id: 'p_botas', who: 'paca', lines: ['He encontrado unas botas del cuarenta y dos en la lavadora. Nadie dice nada.', 'El que calla tiene el pie mojado. Llevo toda la mañana mirando calcetines.'] },
    { id: 'p_super', who: 'paca', when: c => c.w >= 3, lines: ['No pienso lavar el peto amarillo. Desde que no lo lavo, **ganamos**.', 'Huele a victoria. Bueno. Huele.'] },
    // Evaristo
    { id: 'e_victoria', who: 'evaristo', when: c => c.r === 'V' && !c.home, lines: ['Ganar fuera, míster. **Ganar fuera.** He abrazado a un señor en la gasolinera.', 'No era del club. No era ni aficionado. Pero lo ha entendido.'] },
    { id: 'e_derrota', who: 'evaristo', when: c => c.r === 'D' && c.home, lines: ['No vengo a pedirle cuentas. Vengo a que me diga que **todo va a ir bien**.', 'Con voz firme, si puede ser. Tengo al tesorero en el pasillo.'],
      ch: [['Todo va a ir bien, presidente', ['¿Ve? Ya respiro. Lo ha dicho casi sin parpadear.'], { af: 5, board: 1.2 }], ['No lo sé. Pero sé por qué perdimos', ['Eso es mejor. Más incómodo, pero mejor.'], { af: 6, board: 0.8 }], ['Pregúnteme el domingo', ['El domingo le pregunto. Y el lunes, me contesta la clasificación.'], { af: -3 }]] },
    { id: 'e_caja', who: 'evaristo', when: c => c.cash < 0, lines: ['Han venido a cortarnos la luz. Les he dado dos salchichones y **una semana**.', 'La próxima vez piden jamón. Y del bueno.'] },
    { id: 'e_comida', who: 'evaristo', lines: ['Le he mandado a casa una caja de chorizos. No es un soborno. Es **política de empresa**.', 'Los picantes llevan un hilo rojo. No me haga responsable.'], ch: [['Mil gracias. Los pruebo hoy', ['Con pan del bueno. Y sin hablar de fútbol mientras se mastica.'], { af: 5 }], ['Soy más de verdura', ['¿De… verdura?', 'No se lo diga a nadie más. Por el bien del proyecto.'], { af: 1 }]] },
    { id: 'e_arriba', who: 'evaristo', when: c => c.ahead, lines: ['He mirado la clasificación con las gafas y sin las gafas. **Estamos ahí.** Con las dos.', 'No diga nada en la prensa. Que luego lo oye el destino.'] },
    { id: 'e_yerno', who: 'evaristo', when: c => c.week > 5, lines: ['Mi yerno dice que tiene «una idea para el club». Lleva una carpeta. Con colores.', 'Si le ve por el pasillo, **usted no me ha visto**.'] },
    // Noa
    { id: 'n_injusta', who: 'noa', when: c => c.r === 'D' && c.ga - c.gf === 1, lines: ['He visto el partido tres veces. Una sin sonido y otra al revés.', 'Perdimos por un detalle: en su gol, **dos nos quedamos mirando la pelota** y nadie miró al que llegaba.'], ch: [['Enséñaselo a [[los defensas|las defensas]]', ['¿Yo? ¿Hablar? ¿A gente?', 'Vale. Llevo flechas. Las flechas siempre ayudan.'], { af: 6, fit: 0, mor: 0.4 }], ['Eso se ve en el campo', ['En el campo se ve una vez. En el vídeo, las que quieras.'], { af: 1 }]] },
    { id: 'n_goleador', who: 'noa', when: c => c.scorer && c.r === 'V', lines: ['Lo del gol de {gol} no fue casualidad. Lleva semanas **mirando por encima del hombro** antes de recibir.', 'Se lo he dicho y me ha dicho «¿ah, sí?». El talento es muy poco agradecido con los datos.'] },
    { id: 'n_dormir', who: 'noa', lines: ['¿Qué hora es? ¿Las nueve de qué?', 'Es que he encontrado un patrón. El lateral de {prox} **se rasca la nariz antes de subir la banda**. Siempre.', 'No sé si sirve. Pero ahora no puedo dejar de verlo.'], ch: [['Vete a casa, Noa', ['Sí. Voy. Ahora. En cuanto acabe este.'], { af: 5 }], ['Guárdamelo para el partido', ['Lo he llamado «Archivo Nariz». No me preguntes por el nombre.'], { af: 5 }]] },
    { id: 'n_empate', who: 'noa', when: c => c.r === 'E', lines: ['Un empate es raro de explicar. Es como cuando dos personas dicen «pasa tú».', 'Alguien tenía que haber pasado. **Podíamos haber sido nosotros.**'] },
    { id: 'n_gato', who: 'noa', lines: ['Hay un gato en la sala de vídeo. Lleva ahí desde el martes. Le gustan los córners.', 'Le he puesto **Fuera de Juego**, porque nunca está donde debe.'], ch: [['Que se quede', ['¡Sí! O sea, gracias. En nombre de los dos.'], { af: 6, mem: ['gato', 1] }], ['¿Está vacunado?', ['Samu dice que él solo hace personas.'], { af: 2, mem: ['gato', 1] }]] },
    { id: 'n_gato2', who: 'noa', when: c => c.mem.gato, lines: ['**Fuera de Juego** se ha dormido encima del teclado y ha mandado un correo a la federación.', 'Decía «jjjjjjjjj». Han contestado que lo estudiarán.'] },
    // Anselmo
    { id: 'a_lluvia', who: 'anselmo', when: c => c.rain, lines: ['Lo del domingo no era un partido. Era **una siembra**.', 'He recogido tres tacos, un protector dental y una zanahoria. De la zanahoria no quiero saber nada.'] },
    { id: 'a_rodilla', who: 'anselmo', lines: ['Mañana llueve. Me lo dice la rodilla. La izquierda, la de los chubascos.', 'La derecha es para el granizo. **Esa no la quiera ver.**'] },
    { id: 'a_celebra', who: 'anselmo', when: c => c.r === 'V' && c.home && c.scorer, lines: ['Muy bonito el gol de {gol}. Muy bonito. Y luego, **de rodillas por el césped**. Cuatro metros.', 'Que celebre de pie. Como mi abuelo.'], ch: [['Se lo diré', ['Dígaselo con cariño. Pero dígaselo.'], { af: 6 }], ['Déjele, que ha marcado', ['Marcado ha dejado el campo, sí.'], { af: -2 }]] },
    { id: 'a_topo', who: 'anselmo', when: c => c.week > 3, lines: ['Hay un **topo** en la banda derecha. Es listo. Más que el extremo que teníamos hace dos temporadas.', 'No lo voy a echar. Le he puesto límites. Nos entendemos.'] },
    { id: 'a_derrota', who: 'anselmo', when: c => c.r === 'D', lines: ['Cuando perdemos, la gente se va sin mirar el campo. Yo me quedo un rato.', 'La hierba pisada **se levanta sola** en dos días. Nosotros tardamos más, pero también.'], ch: [['Hoy me quedo con usted', ['Pues siéntese ahí. No hable. Mire.', '…', 'Ve. Ya se está levantando.'], { af: 8 }], ['Ojalá fuera tan fácil', ['Fácil no es. Es despacio.'], { af: 4 }]] },
    { id: 'a_racha', who: 'anselmo', when: c => c.w >= 3, lines: ['Tres seguidas. No digo nada.', '…', 'He puesto **una maceta** en su banquillo. No es un premio. Es que sobraba.'] },
    // Samu
    { id: 's_herido', who: 'samu', when: c => c.hurt, lines: ['{herido} me ha preguntado hoy cuatro veces si ya está. **Cuatro.** La última, desde la ducha.', 'Las ganas curan bastante. El resto lo hago yo.'], ch: [['Sin prisas', ['Eso es música. Voy a grabarlo y se lo pongo de tono.'], { af: 5 }], ['Lo necesito cuanto antes', ['Yo también necesito un barco. Todo llega.'], { af: -2 }]] },
    { id: 's_cansado', who: 'samu', when: c => c.tired, lines: ['He tocado los gemelos de {cansado} y me han pedido **el libro de reclamaciones**.', 'Un descansito, míster. O me lo das tú o se lo toma la pierna.'], ch: [['Este fin de semana descansa', ['Eso. Que vea el partido sentad[[o|a]], con una mantita.'], { af: 6, rest: 6 }], ['Aguanta uno más', ['Eso dijo mi coche. Descanse en paz.'], { af: -2 }]] },
    { id: 's_chiste', who: 'samu', lines: ['¿Por qué los porteros son malos cocineros?', 'Porque **se les escapa el arroz**.', 'No me mires así. El del mes es este.'], ch: [['Ja. Vale. Ja', ['¡Una risa! La apunto en el historial.'], { af: 5 }], ['Samu, por favor', ['En la camilla les hace gracia. También es verdad que no se pueden ir.'], { af: 3 }]] },
    { id: 's_sin', who: 'samu', when: c => !c.hurt && c.week > 2, lines: ['Enfermería **vacía**. Ni una venda. He estado media hora hablando con el esqueleto.', 'Dice que le duele todo, pero yo creo que es de aburrimiento.'] },
    { id: 's_final', who: 'samu', when: c => c.left <= 5 && c.left > 0, lines: ['Llegan las semanas en las que [[todos|todas]] me dicen que están **[[perfectos|perfectas]]**.', 'Mienten fatal. Pero lo hacen por ti. Pensé que te gustaría saberlo.'] },
    // Rocío
    { id: 'r_victoria', who: 'rocio', when: c => c.r === 'V' && c.home, lines: ['¡¡{gf} a {gc}!! No tengo voz. Esto lo digo con lo que me queda de garganta.', 'Mi vecina ha llamado a la policía. **Han subido, han preguntado el resultado y se han quedado a cenar.**'] },
    { id: 'r_derrota', who: 'rocio', when: c => c.r === 'D' && c.l < 3, lines: ['Estoy enfadada. Que conste. Muy enfadada.', 'Y el domingo **voy a estar en el mismo sitio**. Que conste también.'], ch: [['Eso vale más que tres puntos', ['Vale. Pero tráeme los tres puntos.'], { af: 6 }], ['Lo sentimos mucho', ['No lo sintáis. Corred.'], { af: 3 }]] },
    { id: 'r_racha', who: 'rocio', when: c => c.l >= 3, lines: ['En la peña hay dos bandos. Los que quieren que te vayas y los que quieren que te vayas **despacio**.', 'Y luego estoy yo, que les he dicho que esperen. No me hagas quedar mal.'], ch: [['Dame dos partidos', ['Dos. Los cuento con los dedos. Y tengo el puño cerrado.'], { af: 5, fans: 0.001 }], ['La peña no hace el once', ['No. La peña paga el once.'], { af: -6, fans: -0.002 }]] },
    { id: 'r_viaje', who: 'rocio', when: c => !c.home && c.r === 'V', lines: ['Seis horas de autobús. Sin baño. Con la charanga **ensayando**.', 'Y volvería a subirme ahora mismo. Menudo partido.'] },
    { id: 'r_tatuaje', who: 'rocio', when: c => c.w >= 4, lines: ['Hemos hecho una promesa en la peña. Si subimos, o ganamos algo, o lo que sea…', '**Me tatúo a don Evaristo.** Entero. Con bigote.', ['evaristo', '¿Perdone?']], ch: [['Eso hay que verlo', ['Pues ya tienes otra razón para ganar. O para perder, no sé.'], { af: 6, mor: 0.6 }]] },
    { id: 'r_sobrino', who: 'rocio', lines: ['Mi sobrino, seis años, me ha dicho: «Tía, yo de mayor quiero ser **el míster**».', 'Le he dicho que se lo piense. Que se duerme poco. Pero me ha hecho ilusión.'], ch: [['Tráele a un entrenamiento', ['¿En serio? No sabes lo que acabas de hacer. No va a dormir hasta entonces.'], { af: 9, fans: 0.002 }], ['Dile que estudie', ['Ya se lo dice su madre. Yo soy la tía divertida.'], { af: 3 }]] },
    // Capi: con la cara de tu capitán o capitana de verdad
    { id: 'c_racha', who: 'capi', when: c => c.w === 3, lines: ['Míster, en el vestuario hay **buen rollo**. De ese que no se entrena.', 'No lo toque mucho. Es como los sofás viejos: si los mueves, crujen.'] },
    { id: 'c_joven', who: 'capi', when: c => c.young, lines: ['{joven} llega siempre [[el primero|la primera]]. A lo mejor no juega, pero **llega**.', 'Yo hacía lo mismo. Y a mí me miraron un martes cualquiera.'], ch: [['Tomo nota', ['Con eso le vale. Y a mí.'], { af: 4, young: 5 }], ['Hay que ganarse el sitio', ['En eso está, míster. En eso está.'], { af: 1 }]] },
    { id: 'c_derrota', who: 'capi', when: c => c.r === 'D' && c.ga >= 3, lines: ['Lo de ayer no tiene excusa. Ya hemos hablado **entre nosotr[[os|as]]**. A puerta cerrada.', 'Hoy no hace falta que grite. Hoy hace falta que confíe.'], ch: [['Confío', ['Se va a notar.'], { af: 7, mor: 1 }], ['Quiero verlo en el campo', ['Lo va a ver.'], { af: 3, mor: 0.4 }]] },
    // Entre ellos: tú solo pasabas por allí
    { id: 'x_gnomo', who: 'anselmo', lines: ['¿Quién ha puesto **un gnomo** en el punto de penalti?', ['noa', 'Es un sensor de humedad.'], 'Tiene gorro.', ['noa', 'Es para que no se moje.'], '…Que se quede. Pero que no me mire.'] },
    { id: 'x_cafe', who: 'paca', lines: ['Don Evaristo, que se le ha caído otra vez el café encima de la equipación.', ['evaristo', 'Es una mancha de tensión, Paca. **De tensión institucional.**'], 'Pues la tensión institucional sale con bicarbonato.'] },
    { id: 'x_bocina', who: 'rocio', lines: ['Anselmo, que solo es una bocina. Pequeñita.', ['anselmo', 'Eso no es una bocina. Eso es **el Apocalipsis con mango**. Se me ha asustado hasta el riego.'], 'Es para animar.', ['anselmo', 'Anime usted con la boca. Que de eso va sobrada.']] },
    { id: 'x_masaje', who: 'samu', lines: ['Don Evaristo, tiene usted el cuello como **una columna del estadio**.', ['evaristo', 'Es el peso del escudo, Samuel.'], 'Es el móvil. Que lo mira cada tres minutos.', ['evaristo', '…¿Han publicado ya la clasificación?']] },
    { id: 'x_porra', who: 'rocio', when: c => c.week > 1, lines: ['¡La **porra** de esta semana! Paca, ¿qué ponemos?', ['paca', 'Yo pongo que ganamos. Como siempre. Llevo treinta y un años perdiendo dinero.'], ['samu', 'Yo pongo que no se lesiona nadie.'], 'Eso no es un resultado, Samu.', ['samu', 'Para mí es el único que hay.']] },
    { id: 'x_foto', who: 'evaristo', when: c => c.week > 6, lines: ['Vamos a hacernos **la foto oficial**. Todos. También los que no jugáis.', ['anselmo', 'Yo no salgo en fotos.'], ['paca', 'Tú sales, que te he planchado la gorra.'], ['noa', '¿Miro a la cámara o al infinito?'], ['samu', 'Tú mira a Rocío, que como parpadees la repite.'], 'Míster, usted en el centro. No, más al centro. Ahí. Ahí es.'], ch: [['¡Patata!', [['rocio', '¡¡Gol!!'], ['paca', 'Ha salido movida. Como todas. Perfecta.']], { mor: 1.2, otros: { paca: 3, evaristo: 3, noa: 3, anselmo: 3, samu: 3, rocio: 3 } }]] }
  ],

  // ------------------------------------------------------------ Cuando eres tú quien se pasa a verles
  hola: {
    paca: ['¿Vienes a por algo o a esconderte? Las dos cosas valen. Siéntate en el cesto.', 'Dobla esas medias, anda. Mientras doblas, piensas. Por eso en este club nadie piensa: no doblan.', 'Hoy huele a suavizante y a miedo. Será que juega el domingo tu [[portero|portera]].', 'Tengo café. Tengo galletas. Tengo oídos. Tú eliges el orden.'],
    evaristo: ['¡Míster! Pase, pase. Estaba… gestionando. Es el solitario, pero lo gestiono.', '¿Sabe cuántas llamadas he tenido hoy? Una. Mi yerno. Ha durado como cuarenta.', 'Mire esta foto. Mil novecientos ochenta y siete. El único trofeo que no hemos tenido que limpiar con vergüenza.', 'Dígame algo bueno. Aunque sea del tiempo.'],
    noa: ['¡Ah! Hola. No te había oído. Llevaba tres horas sin oír nada, en general.', '¿Quieres ver una cosa? Son cuatro segundos. Los he visto noventa veces. Mejoran.', 'He ordenado los vídeos por color de césped. No me preguntes. Ha tenido sentido a las cuatro de la mañana.', 'Hoy he hablado con dos personas. Contigo, tres. Récord.'],
    anselmo: ['Si viene a hablar, hable bajo. Está creciendo.', 'Coja esa punta de la manguera. No, la otra. Esa no hace nada, pero usted se siente útil.', 'He visto un petirrojo en el córner. Ese sí que sabe colocarse.', '¿Ve esa calva del área? Es de un penalti de hace tres años. Yo tampoco lo he superado.'],
    samu: ['Túmbate. Que no, que es broma. O no. Tienes los hombros a la altura de las orejas.', '¿Qué hace un tobillo en un bar? Doblarse.', 'He inventariado las vendas. Me faltan dos. Sospecho del utillaje.', 'Aquí se cuentan más secretos que en el confesionario. Y con menos ropa.'],
    rocio: ['¡Anda! ¿Tú en la peña? ¡Que alguien esconda la diana!', 'Pasa, pasa. Ese es el rincón de los optimistas. Somos tres.', 'Estamos votando el cántico nuevo. Van ganando «Ánimo» y «Otra vez no».', '¿Una de tortilla? Está de ayer. Como el partido.']
  },
  // Lo que cada uno recuerda de ti
  recuerdos: {
    lav: { nueva: 'Le compraste una lavadora nueva. Le ha puesto tu nombre.', arreglo: 'Arreglasteis juntos la lavadora. Aún gotea.', no: 'La hiciste aguantar con la lavadora vieja.' },
    jub: { queda: 'Se quedó porque se lo pediste.', libre: 'Le diste permiso para irse. No se fue.', homenaje: 'Le hicisteis un homenaje en el centro del campo.' },
    chandal: { 1: 'Te bordó un chándal con tus iniciales.' },
    fab: { 1: 'Te contó que la fábrica de su padre responde por el club.' },
    fondo: { no: 'Le dijiste que no vendiera el club. No lo vendió.', espera: 'Le dijiste que pensara en su familia.', si: 'Le aconsejaste vender.' }, placa: { 1: 'Hay una placa con tu nombre en el palco.' },
    inf: { lee: 'Te leíste las cuarenta páginas.', frase: 'Le enseñaste a decirlo en una frase.', no: 'No quisiste leer su informe.' },
    of: { sube: 'Le subiste el sueldo cuando la quisieron fuera.', ve: 'Le dijiste que volara. Se quedó.', mal: 'Le pusiste pegas cuando la llamaron.' },
    cesp: { 1: 'Preguntaste por dónde pasar. Nadie lo hace.', 0: 'Le dijiste que era solo hierba.' },
    conc: { no: 'Defendiste el césped contra un concierto.', si: 'Dejaste que bailaran encima de su área.', park: 'El concierto fue en el aparcamiento.' },
    vista: { noa: 'Noa le ayuda con las líneas. Él hace como que no lo sabe.', suyo: 'Le dijiste que el campo es suyo.', deja: 'Le dijiste que lo dejara.' }, lin: { 1: 'Pintaste el círculo central. Está torcido. No lo ha corregido.' },
    pacto: { si: 'Tenéis un pacto: si él dice que no juega, no juega.', no: 'No aceptaste su pacto.' }, trece: { 1: 'Te contó lo de la taquilla 13.' }, saque: { 1: 'Hizo el saque de honor con el trece.', 0: 'Le dijiste que no hiciera el saque de honor.' },
    cena: { si: 'Fuiste a la cena de la peña.', no: 'No fuiste a la cena de la peña.' }, asi: { 1: 'Sabes de quién es el asiento vacío.', 2: 'El asiento de su padre es suyo para siempre.', 0: 'Le dijiste que el asiento era dinero.' }, tifo: { 1: 'Te hicieron un tifo de sesenta metros.' }
  },
  de: { lav: 'paca', jub: 'paca', chandal: 'paca', fab: 'evaristo', fondo: 'evaristo', placa: 'evaristo', inf: 'noa', of: 'noa', cesp: 'anselmo', conc: 'anselmo', vista: 'anselmo', lin: 'anselmo', pacto: 'samu', trece: 'samu', saque: 'samu', cena: 'rocio', asi: 'rocio', tifo: 'rocio' },

  // ------------------------------------------------------------ En directo: una frase desde la grada o el banquillo
  live: {
    gf: [['rocio', '¡¡GOOOOL!! ¡Me he abrazado a un señor que no conozco!'], ['rocio', '¡Lo sabía! ¡Lo he dicho! ¡Que alguien confirme que lo he dicho!'], ['rocio', '¡{gol}! ¡Le pongo tu nombre al perro! ¡Y no tengo perro!'], ['paca', '¡Ay! ¡Que se me ha caído la cesta de los petos!'], ['evaristo', '¡La corbata! ¡Es la corbata!'], ['noa', '¡Eso lo habíamos visto en vídeo! ¡Lo habíamos visto!'], ['samu', 'Salto controlado. Aterrizaje controlado. ¡GOL!'], ['anselmo', 'Bien. Bien. De rodillas no. DE RODILLAS NO.']],
    ga: [['anselmo', 'Nada. Hierba pisada. Se levanta.'], ['evaristo', 'Que alguien me traiga agua. O vino. Vino.'], ['rocio', '¡Cabeza arriba! ¡Que esto no se ha acabado!'], ['paca', 'Venga, [[hijos|hijas]]. Que la mancha no se quita llorando.'], ['noa', 'Lo he apuntado. Ese hueco. Lo he apuntado.'], ['samu', 'Respiramos. Todos. El presidente también.']],
    ga2: [['rocio', 'No. No, no, no. Bufanda en la cara. Avísame cuando acabe.'], ['evaristo', 'Estoy bien. Estoy sentado en el suelo, pero estoy bien.'], ['anselmo', 'He visto granizadas más amables.']],
    late: [['rocio', '¡¡EN EL ÚLTIMO SUSPIRO!! ¡¡NO SIENTO LAS PIERNAS!!'], ['evaristo', 'Samuel. Samuel. El pulso. Míreme el pulso.'], ['paca', '¡Treinta y un años y no me acostumbro!']],
    red: [['paca', '[[Hijo|Hija]] mí[[o|a]]. A la ducha, con agua fría.'], ['rocio', '¡Árbitro! ¡Te espero en la porra del lunes!'], ['evaristo', 'La multa la pago yo, ¿verdad? Siempre la pago yo.']],
    inj: [['samu', 'Voy. Voy yo. No [[le|la]] mováis.'], ['samu', 'Dejadme sitio. Y que nadie diga «no es nada».']],
    pen: [['rocio', 'No miro. ¿Ya? ¿YA?'], ['evaristo', 'Yo esto lo veo desde el baño.'], ['anselmo', 'Ese punto lo pinté yo. Está perfecto. Lo demás ya no es cosa mía.']],
    miss: [['noa', 'Era. Era gol. El dato dice que era gol. El balón no ha leído el dato.'], ['rocio', '¡¡UUUUUY!! ¡Me he comido media bufanda!'], ['paca', 'A ese balón le lavo yo la cara.']],
    save: [['paca', '¡Esos guantes no los lavo nunca más!'], ['samu', 'Esa mano vale oro. Y yo sé lo que cuesta la mano.'], ['rocio', '¡¡PARADÓN!! ¡Hazle un monumento, Evaristo!']],
    win: [['rocio', '¡¡GANAMOS!! ¡Esta noche no duerme ni el alcalde!'], ['paca', 'Tres puntos y todas las camisetas enteras. Un día redondo.'], ['evaristo', 'Invito yo. A chorizo. A todos. He dicho a todos, tesorero.']],
    lose: [['anselmo', 'Mañana hay césped. Vengan, que hay césped.'], ['paca', 'He puesto el bizcocho en el horno en el minuto setenta. Por si acaso.'], ['rocio', 'Me voy a casa. Enfadada. El domingo vuelvo.']],
    draw: [['noa', 'Un punto. Es más que cero. Lo he comprobado.'], ['evaristo', 'Un punto es un punto. Medio, si lo miro sin gafas.']]
  }
};
