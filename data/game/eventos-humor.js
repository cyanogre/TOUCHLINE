/* TOUCHLINE — eventos con humor español (se suman a data/game/eventos.js)
 *
 * El tono: comedia de patio de vecinos y de cine español de siempre. Barbaridades, cuñados, presidentes de pueblo,
 * jamones que desaparecen y verbenas que acaban mal. Grotesco y con doble sentido, pero con límites:
 * nada con menores (todos piden 21 años o más cuando hay picante), nada de insultos a colectivos, nada explícito.
 * Mismo formato que eventos.js. Cada decisión tiene su precio: casi ninguna opción sale gratis.
 */
(function () {
  'use strict';
  const D = window.TL_EVENTOS;
  if (!D) return;

  const H = [
    // ------------------------------------------------------------ Club
    { id: 'h_vecina', cat: 'club', tone: 'neu', who: 'c', p: 0.22, per: 'season', cd: 500,
      t: 'La vecina del quinto', b: 'Doña Remedios, la vecina del bloque pegado al estadio, ha puesto catorce denuncias: dice que desde su terraza «se ve todo» cuando la plantilla se ducha y que eso, a su edad, no puede ser. Ahora pide un abono en primera fila «para vigilar de cerca».',
      o: [
        { l: 'Darle el abono y un bocadillo', fx: { cost: 0.02, fans: 0.003 }, r: 'Doña Remedios no se pierde un partido. Grita más que la peña y ya ha insultado a tres árbitros por su nombre de pila.' },
        { l: 'Cortinas en los vestuarios', fx: { cost: 0.06, team: -1 }, r: 'Cortinas de flores, las únicas que había. El vestuario parece la casa de una abuela.' },
        { l: 'Ignorarla', odds: [{ p: 0.5, fx: { board: -2, fans: -0.002 }, r: 'Llama a la radio local y cuenta con pelos y señales quién tiene qué. Media ciudad no habla de otra cosa.' }, { p: 0.5, fx: {}, r: 'Se cansa y se pasa a denunciar al bar de abajo por la música.' }] }
      ] },
    { id: 'h_cunado', cat: 'club', tone: 'neu', who: 'c', p: 0.2, per: 'season', cd: 600,
      t: 'El cuñado del presidente', b: 'Aparece en la ciudad deportiva el cuñado del presidente: chándal de táctel dos tallas pequeño que marca todo, silbato al cuello y la frase «yo jugué en regional y me quería el Madrid». El presidente quiere que sea tu ayudante.',
      o: [
        { l: 'Aceptarle de ayudante', fx: { board: 4, team: -4 }, r: 'En su primer entrenamiento manda hacer flexiones al portero por «mirar raro». El vestuario te mira a ti.' },
        { l: 'Nombrarle asesor de catering', fx: { board: 2, cost: 0.03, teamFit: -2 }, r: 'Cambia las ensaladas por torreznos «que dan fuerza». El presidente, encantado; el preparador físico, de baja por disgusto.' },
        { l: 'Decirle que no, a la cara', fx: { board: -5, team: 2 }, r: 'Tu plantilla te aplaude en secreto. En la próxima comida familiar del presidente vuelan los langostinos.' }
      ] },
    { id: 'h_verbena', cat: 'club', tone: 'neu', who: 'c', p: 0.15, per: 'season', cd: 700,
      t: 'El presidente, en la verbena', b: 'El presidente se ha subido al escenario de las fiestas del barrio en calzoncillos, ha cantado tres pasodobles con la orquesta y ha prometido por el micrófono «un brasileño de los buenos para enero». Hay vídeos desde siete ángulos.',
      o: [
        { l: 'Hacer como que no ha pasado', fx: { board: 3 }, r: 'Te lo agradece con un abrazo que huele a anís. Te debe una, y lo sabe.' },
        { l: 'Recordarle lo del brasileño', odds: [{ p: 0.5, fx: { gain: 0.25, board: -1 }, r: 'Por vergüenza, suelta dinero para fichajes. Nunca una resaca salió tan rentable.' }, { p: 0.5, fx: { board: -5 }, r: '«¿Qué brasileño? Yo no he prometido nada.» Y te mira como si fueras tú el que iba en calzoncillos.' }] },
        { l: 'Reírte con la plantilla', fx: { team: 4, board: -4 }, r: 'El vídeo acaba en el grupo de la plantilla con música de fondo. Alguien se chiva.' }
      ] },
    { id: 'h_vidente', cat: 'club', tone: 'neu', who: 'p', if: { ovr: [65, 99], rank: [0, 14] }, p: 0.012, per: 'season', cdp: 900, cd: 700,
      t: 'La vidente del presidente', b: 'El presidente ha fichado a la Bruja Lola, que echa las cartas y casca huevos de gallina negra encima del césped. Dice que {n} no puede jugar el domingo: «Tiene el aura color mostaza y eso trae desgracia».',
      bF: 'El presidente ha fichado a la Bruja Lola, que echa las cartas y casca huevos de gallina negra encima del césped. Dice que {n} no puede jugar el domingo: «Tiene el aura color mostaza y eso trae desgracia».',
      o: [
        { l: 'Hacerle caso', fx: { board: 4, mor: -8, conf: [0.9, 1] }, r: '{s} se queda en el banquillo con cara de funeral. El presidente enciende una vela en el palco.' },
        { l: 'Alinearle igual', lF: 'Alinearla igual', fx: { board: -3, mor: 4 }, r: 'La Bruja Lola te echa un mal de ojo en directo en la tele local. Desde entonces, al utillero se le caen las cosas.' },
        { l: 'Pedirle que haga un ritual al equipo', odds: [{ p: 0.5, fx: { team: 5, board: 2 }, r: 'Ramas de romero, un baile raro y olor a azufre. Pero oye, el equipo sale enchufadísimo.' }, { p: 0.5, fx: { team: -3, teamFit: -3 }, r: 'El ritual incluye un brebaje. Medio equipo pasa la tarde en el váter.' }] }
      ] },
    { id: 'h_autobus', cat: 'club', tone: 'neu', who: 'c', p: 0.18, per: 'season', cd: 500,
      t: 'El autobús se queda tirado', b: 'El autobús del equipo se para en Villapeorra del Monte, 312 habitantes, a la vuelta de un partido. El pueblo entero sale con sangría de garrafón, migas y un acordeón. Son las dos de la mañana y el alcalde no os deja ir.',
      o: [
        { l: 'Quedarse a la fiesta', fx: { team: 6, teamFit: -6, fans: 0.003 }, r: 'Acabáis bailando la conga por la plaza. El portero se ha prometido con la hija del alcalde y no se acuerda.' },
        { l: 'Llamar a otro autobús', fx: { cost: 0.03, fans: -0.001 }, r: 'Llegáis a las seis. El pueblo os declara non gratos y quema una bufanda en la plaza.' },
        { l: 'Un rato, y a dormir al autobús', fx: { team: 2, teamFit: -2 }, r: 'Salomónico. Solo hay que lamentar un lateral dormido abrazado a un jamón.' }
      ] },
    { id: 'h_peluquin', cat: 'prensa', tone: 'neu', who: 'c', p: 0.12, per: 'season', cd: 800, news: 'redes',
      t: 'El peluquín del presidente', b: 'En plena presentación de la camiseta, una ráfaga de viento le vuela el peluquín al presidente. Cae en el césped y el perro del jardinero se lo lleva corriendo. Las cámaras lo sacan todo.',
      o: [
        { l: 'Correr tras el perro', odds: [{ p: 0.5, fx: { board: 6, fans: 0.004 }, r: 'Lo recuperas con un placaje en el área pequeña. El presidente te mira como a un hijo.' }, { p: 0.5, fx: { board: -2, fans: 0.004 }, r: 'El perro es más rápido que tu lateral. El vídeo tiene más visitas que el último gol del equipo.' }] },
        { l: 'Seguir como si nada', fx: { board: 2 }, r: 'Presentas la camiseta muy serio mientras al fondo el perro mastica el peluquín. Eres un profesional.' },
        { l: 'Sacarle una camiseta con el peluquín', fx: { gain: 0.12, board: -6, fans: 0.006 }, r: 'Se agota en dos horas. El presidente no te habla, pero el director comercial te ha mandado flores.' }
      ] },

    // ------------------------------------------------------------ Vestuario
    { id: 'h_jamon', cat: 'vestuario', tone: 'neu', who: 'p', if: { age: [21, 40] }, p: 0.012, per: 'season', cdp: 700, cd: 600,
      t: 'Desaparece el jamón', b: 'El jamón de bellota que regaló la peña ha desaparecido del vestuario. Solo queda el hueso, el jamonero y una servilleta. {n} tiene un brillo sospechoso en los labios y huele a pata negra desde la puerta.',
      o: [
        { l: 'Investigación a fondo', fx: { fine: 1, mor: -6, team: -1 }, r: '{s} lo niega todo con la boca llena. Las pruebas son abrumadoras: tiene una loncha pegada al cuello. Multa.' },
        { l: 'Comprar otro y sortearlo', fx: { cost: 0.02, team: 4 }, r: 'Le toca al segundo portero, que llora de emoción. El vestuario está más unido que nunca.' },
        { l: '«El que se lo comió, que traiga dos»', odds: [{ p: 0.6, fx: { team: 5, mor: 3 }, r: 'Al día siguiente aparecen dos jamones, un queso y una bota de vino. Nadie pregunta.' }, { p: 0.4, fx: { team: -3 }, r: 'Nadie trae nada y empieza la caza de brujas. Hay quien ya cierra la taquilla con candado.' }] }
      ] },
    { id: 'h_sauna', cat: 'vestuario', tone: 'neu', who: 'pp', if: { age: [21, 40] }, if2: { age: [21, 40] }, p: 0.008, per: 'season', cdp: 500, cd: 500,
      t: 'Lo que pasó en la sauna', b: 'Se rompe el pomo de la sauna y {s} y {o} pasan cuarenta minutos encerrados en toalla, sudando como dos chistorras en la plancha. Cuando por fin les sacan, no se hablan. O se hablan demasiado. No está claro.',
      o: [
        { l: 'Que lo cuenten en el vestuario', odds: [{ p: 0.6, fx: { bond: 40, team: 4 }, r: 'Lo cuentan con tanto detalle que el vestuario llora de risa. Ahora son inseparables.' }, { p: 0.4, fx: { bond: -25, team: 1 }, r: 'Cada uno cuenta una versión. Una de ellas incluye «el codo de este en mi riñón».' }] },
        { l: 'Arreglar la sauna y silencio', fx: { cost: 0.02, bond: 10 }, r: 'Lo que pasa en la sauna se queda en la sauna. El fontanero, en cambio, lo cuenta en el bar.' },
        { l: 'Multa al utillero por el pomo', fx: { team: -2 }, r: 'El utillero, ofendido, os pone la ropa de entrenar del revés durante una semana.' }
      ] },
    { id: 'h_utillero', cat: 'vestuario', tone: 'neu', who: 'c', p: 0.12, per: 'season', cd: 900,
      t: 'El negocio del utillero', b: 'Paco, el utillero de toda la vida, lleva tres años vendiendo por internet los calzoncillos sudados de la plantilla «a coleccionistas del extranjero». Ha ganado más que el patrocinador de la manga.',
      bF: 'Paco, el utillero de toda la vida, lleva tres años vendiendo por internet las medias sudadas de la plantilla «a coleccionistas del extranjero». Ha ganado más que el patrocinador de la manga.',
      o: [
        { l: 'Echarle', fx: { team: -5 }, r: 'Paco se va con lágrimas y una caja de cartón. Era el único que sabía dónde estaban las llaves de todo.' },
        { l: 'Repartir beneficios', fx: { gain: 0.08, team: 3, board: -2 }, r: 'Cooperativa del sudor. El capitán pregunta si los suyos se cotizan más.' },
        { l: 'Hacerlo merchandising oficial', fx: { gain: 0.18, fans: -0.004, board: -3 }, r: '«Edición coleccionista, sin lavar». La prensa del corazón no habla de otra cosa.' }
      ] },
    { id: 'h_cena', cat: 'vestuario', tone: 'neu', who: 'p', if: { age: [24, 40], wk: [14, 22] }, p: 0.012, per: 'season', cdp: 900, once: true,
      t: 'La cena de Navidad', b: 'Karaoke en la cena de Navidad. {n} se arranca con un bolero y se lo dedica, mirándola a los ojos y de rodillas, a la mujer del presidente. El presidente ha dejado de masticar.',
      bF: 'Karaoke en la cena de Navidad. {n} se arranca con un bolero y se lo dedica, mirándole a los ojos y de rodillas, al marido de la presidenta. La presidenta ha dejado de masticar.',
      o: [
        { l: 'Cortar la música', fx: { board: 2, mor: -4, team: -2 }, r: 'Silencio incómodo y turrón duro. La peor cena de la historia del club.' },
        { l: 'Subirte a hacerle los coros', fx: { team: 6, board: -5 }, r: 'Acabáis a dúo, abrazados, desafinando. El vestuario te adora. La directiva no tanto.' },
        { l: 'Echarle la culpa al cava', fx: { board: -1, mor: 2 }, r: 'Al día siguiente {s} manda un ramo de flores al palco. El presidente lo tira. Su mujer lo recoge.', rF: 'Al día siguiente {s} manda una botella de vino al palco. La presidenta la tira. Su marido la recoge.' }
      ] },
    { id: 'h_bigote', cat: 'vestuario', tone: 'pos', who: 'p', if: { age: [21, 40], g: 'M' }, p: 0.01, per: 'season', cdp: 900,
      t: 'El bigote de la apuesta', b: '{n} perdió una apuesta y tiene que llevar un mes un bigote de guardia civil de los setenta. Desde que lo lleva, no falla una. Ahora no se lo quiere quitar y le llaman «el Fiscal».',
      o: [
        { l: 'Que se lo deje', fx: { mor: 6, conf: [1.08, 4], fans: 0.002 }, r: 'Media grada lleva bigote postizo el domingo. Una señora de noventa años incluida.' },
        { l: 'Bigote para toda la plantilla', fx: { team: 5, teamConf: [1.03, 2], board: -2 }, r: 'Parecéis una comisaría de 1977. El rival se ríe en el túnel… hasta el primer gol.' },
        { l: 'Que se afeite, que da miedo', fx: { mor: -5 }, r: 'Se afeita llorando. Lo guarda en una cajita como una reliquia.' }
      ] },
    { id: 'h_ajo', cat: 'vestuario', tone: 'neu', who: 'p', if: { pos: ['GK'], age: [21, 40] }, p: 0.03, per: 'season', cdp: 900,
      t: 'El portero y el ajo', tF: 'La portera y el ajo', b: '{n} se come una cabeza de ajo crudo antes de cada partido «para espantar a los delanteros». Funciona: no se le acerca nadie. Tampoco los defensas para celebrar los goles.',
      o: [
        { l: 'Prohibirlo', fx: { mor: -6, conf: [0.95, 2], team: 3 }, r: 'Los defensas vuelven a abrazarle. Él dice que se siente desnudo bajo palos.', rF: 'Las defensas vuelven a abrazarla. Ella dice que se siente desnuda bajo palos.' },
        { l: 'Buscarle patrocinio de chicles', fx: { gain: 0.06, mor: 2 }, r: 'Una marca de chicles de menta paga por la foto. Ni con tres paquetes se le va el olor.' },
        { l: 'Que siga, que funciona', fx: { mor: 4, conf: [1.06, 3], team: -2 }, r: 'Un delantero rival pide el cambio en el minuto 20 con los ojos llorosos.' }
      ] },

    // ------------------------------------------------------------ Vida personal y escándalos (con picante, siempre mayores de 21)
    { id: 'h_despedida', cat: 'escandalo', tone: 'neg', who: 'p', if: { age: [24, 38] }, p: 0.012, per: 'season', cdp: 900, news: 'ocio',
      t: 'Despedida de soltero en Benidorm', tF: 'Despedida de soltera en Benidorm',
      b: '{n} sale en un vídeo viral de su despedida de soltero en Benidorm: vestido de flamenca, con una diadema de colitas luminosas y subido a la barra de un bar cantando «Paquito el chocolatero». Era jueves. El partido, el sábado.',
      bF: '{n} sale en un vídeo viral de su despedida de soltera en Benidorm: disfrazada de monja, con un bombero de pega bailándole alrededor y subida a la barra de un bar cantando «Paquito el chocolatero». Era jueves. El partido, el sábado.',
      o: [
        { l: 'Multa y a entrenar', fx: { fine: 1, mor: -6, fit: -6, board: 2 }, r: 'Llega a la sesión con purpurina detrás de las orejas. La purpurina no se va nunca.' },
        { l: 'Reírte y ya está', fx: { mor: 6, fit: -8, board: -3, fans: 0.002 }, r: 'El vestuario le recibe con «Paquito el chocolatero». La directiva no le ve la gracia.' },
        { l: 'Donar la diadema al museo del club', lF: 'Donar el disfraz al museo del club', fx: { mor: 2, fit: -6, fans: 0.004, board: -1 }, r: 'Vitrina nueva entre la copa de 1953 y un balón firmado. Es lo más visitado del museo.' }
      ] },
    { id: 'h_vaquilla', cat: 'personal', tone: 'neg', who: 'p', if: { age: [21, 34] }, p: 0.01, per: 'season', cdp: 900, news: 'ocio',
      t: '{s} y la vaquilla', b: 'En las fiestas de su pueblo, {n} se tira a la plaza con la vaquilla «para impresionar a la peña». La vaquilla le manda volando a un montón de paja con el pantalón por los tobillos. Hay vídeo, claro.',
      o: [
        { l: 'Revisión médica y multa', fx: { fine: 1, mor: -4 }, r: 'Solo el orgullo y una nalga morada. El médico dice que la nalga se cura antes.' },
        { l: 'Que pida perdón a la vaquilla', fx: { mor: -2, team: 4, fans: 0.003 }, r: 'Rueda de prensa surrealista con flores para la vaquilla. Las redes le aman.' },
        { l: 'No decir nada', fx: { board: -3, inj: 1 }, r: 'Resulta que sí había algo: una pequeña lesión que escondió por vergüenza.' }
      ] },
    { id: 'h_suegra', cat: 'personal', tone: 'neu', who: 'p', if: { age: [25, 38] }, p: 0.01, per: 'season', cdp: 900,
      t: 'La suegra de {s}', b: 'La suegra de {n} se ha instalado en la ciudad deportiva «para que el chico coma bien». Cocido completo para veinticinco a las once de la mañana, con tocino, morcillo y repetición obligatoria. Nadie se atreve a decirle que no.',
      bF: 'La suegra de {n} se ha instalado en la ciudad deportiva «para que la chica coma bien». Cocido completo para veinticinco a las once de la mañana, con tocino, morcillo y repetición obligatoria. Nadie se atreve a decirle que no.',
      o: [
        { l: 'Dejarla, que cocina como Dios', fx: { team: 5, teamFit: -5 }, r: 'Entrenamiento a cámara lenta. Un central se duerme en el rondo, de pie.' },
        { l: 'Contratarla para los domingos', fx: { cost: 0.02, team: 3, mor: 3 }, r: 'Solo los domingos, después del partido. Ganar tiene ahora otro aliciente.' },
        { l: 'Decirle que no', fx: { mor: -6, team: -2 }, r: 'Se va ofendida y se lleva la olla. En casa de {s} no se habla de otra cosa.' }
      ] },
    { id: 'h_curandero', cat: 'personal', tone: 'neu', who: 'p', if: { fit: [0, 80], age: [21, 40] }, p: 0.012, per: 'season', cdp: 600,
      t: 'El curandero del pueblo', b: '{n} arrastra cansancio y ha traído al curandero de su pueblo: un señor de ochenta años que cura «con agua de la fuente de la Virgen y friegas de manteca de cerdo». El médico del club ha pedido el día libre para no verlo.',
      o: [
        { l: 'Que le dé las friegas', odds: [{ p: 0.55, fx: { fit: 15, mor: 4 }, r: 'Milagro. Sale como un toro. Huele a matanza, pero corre como nunca.' }, { p: 0.45, fx: { fit: 3, team: -3 }, r: 'No cura nada y el vestuario huele a torrezno durante tres semanas.' }] },
        { l: 'Fisio y descanso, como Dios manda', fx: { fit: 8, mor: -3 }, r: 'Ciencia. Un poco más lenta, un poco menos divertida.' },
        { l: 'Ficharle para toda la plantilla', fx: { cost: 0.02, teamFit: 4, fans: 0.002, board: -2 }, r: 'Friegas colectivas los martes. Las fotos dan la vuelta a Europa.' }
      ] },
    { id: 'h_tele', cat: 'prensa', tone: 'neu', who: 'p', if: { age: [21, 36] }, p: 0.01, per: 'season', cdp: 900, news: 'ocio',
      t: '{s}, en un concurso de cocina', b: '{n} participa en un concurso de cocina de la tele. Quema la paella, la llama «socarrat de autor» y le tira el arroz por la cabeza al jurado cuando le dicen que tiene chorizo. España entera lo comenta.',
      o: [
        { l: 'Defenderle: el chorizo era del jurado', lF: 'Defenderla: el chorizo era del jurado', fx: { mor: 6, board: -3, fans: 0.003 }, r: 'Una parte del país te ama. La otra, la de Valencia, no te perdonará jamás.' },
        { l: 'Que pida perdón a Valencia', fx: { mor: -4, fans: 0.002, board: 2 }, r: 'Vídeo con una paella como Dios manda y un señor de Sueca asintiendo. Paz.' },
        { l: 'Aprovechar: paella solidaria en el estadio', fx: { cost: 0.03, fans: 0.006, team: 2 }, r: '5.000 raciones, cero chorizo. Ya es tradición.' }
      ] },

    // ------------------------------------------------------------ Afición
    { id: 'h_procesion', cat: 'aficion', tone: 'pos', who: 'p', if: { rank: [0, 3], age: [21, 40] }, p: 0.02, per: 'season', cdp: 900, cd: 600,
      t: 'Sacan a {s} en procesión', b: 'La peña quiere sacar a {n} en andas por las fiestas del barrio, con velas, banda de cornetas y una túnica que han cosido sus abuelas. Dicen que da suerte para el derbi.',
      o: [
        { l: 'Aceptar con dignidad', fx: { fans: 0.008, mor: 5, fit: -4 }, r: 'Tres horas de procesión y una señora que le toca el muslo «para que la cure del reuma». La peña llora.' },
        { l: 'Mandar una figura de cartón', fx: { fans: 0.003, board: 1 }, r: 'La figura sale tan fea que la peña la adopta como mascota no oficial.' },
        { l: 'Negarse', fx: { fans: -0.005, mor: -2 }, r: 'Las abuelas lo viven como una traición. La túnica acaba en una subasta benéfica.' }
      ] },
    { id: 'h_mascota', cat: 'aficion', tone: 'neg', who: 'c', p: 0.12, per: 'season', cd: 700, news: 'sucesos',
      t: 'Detienen a la mascota', b: 'Vuestra mascota, un señor dentro de una morcilla gigante, ha acabado en el calabozo tras pegarse en una rotonda con la mascota del rival, una paloma de dos metros. La paloma ha perdido medio pico.',
      o: [
        { l: 'Pagar la fianza', fx: { cost: 0.03, fans: 0.005 }, r: 'La morcilla sale a hombros de la comisaría. Ya es un mito.' },
        { l: 'Despedirle', fx: { fans: -0.004, board: 2 }, r: 'La grada canta su nombre todo el partido. La nueva mascota, un pimiento, recibe abucheos.' },
        { l: 'Pedir perdón a la paloma', fx: { board: 1, fans: -0.002, team: -1 }, r: 'Comunicado oficial. Nadie se lo cree. Tu vestuario tampoco.' }
      ] },
    { id: 'h_tertuliano', cat: 'prensa', tone: 'neg', who: 'c', p: 0.18, per: 'season', cd: 500, news: 'polemica',
      t: 'El tertuliano del bisoñé', b: 'Un tertuliano de la tele, bisoñé color caoba y voz de bar, te llama en directo «el Sancho Panza de los banquillos» y dice que tu equipo juega «como un ascensor: sube, baja y huele raro».',
      o: [
        { l: 'Llamar en directo al programa', odds: [{ p: 0.5, fx: { fans: 0.006, team: 3, board: -1 }, r: 'Le preguntas en antena si el bisoñé lleva nombre propio. El plató se cae de risa. Él no.' }, { p: 0.5, fx: { fans: -0.003, board: -4 }, r: 'Se te escapa un taco en horario infantil. El programa repite el clip doce veces.' }] },
        { l: 'Invitarle a un entrenamiento', fx: { fans: 0.003, board: 1 }, r: 'Se lleva un balonazo en la cara en el primer rondo. Fue sin querer. Casi.' },
        { l: 'Ni caso', fx: { team: -2 }, r: 'Durante tres semanas, en el vestuario, cada vez que sube el ascensor alguien hace «tilín».' }
      ] }
  ];

  for (const e of H) D.events.push(e);
})();
