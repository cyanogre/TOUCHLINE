/* TOUCHLINE — comedia de portada: antetítulos de la portada de mañana y más titulares (de ellos, a medias y tuyos) para cada pregunta. */
(function () {
  const DB = window.TL_PRENSA_DB = window.TL_PRENSA_DB || {};
  const add = (o, into) => { for (const k in o) { if (Array.isArray(o[k])) into[k] = (into[k] || []).concat(o[k]); else into[k] = add(o[k], into[k] || {}); } return into; };
  // Antetítulos de la portada de mañana
  add({ portada: {
    gana: ['Salió de la sala a cámara lenta', 'Acertó el precio justo sin pasarse', 'La sala, en pie; el crucigrama, sin hacer',
      'Juntó las siete bolas y pidió un titular', 'Baño y masaje en la sala de prensa', 'Doce grabadoras se apagan solas por respeto',
      'Míster que contesta y encima se le entiende', 'La sala le hizo el pasillo al salir', 'La sala le pidió la camiseta al acabar'],
    airoso: ['Progresa adecuadamente', 'Empate a cero con la grabadora', 'Se llevó el accésit y un diploma',
      'Tuvo que echar otros cinco duros', 'Nubosidad variable en la sala de prensa', 'Su titular, pendiente de compulsa',
      'Punto valioso en un campo muy difícil', 'Salió con lo puesto y un boli ajeno'],
    pierde: ['Pisó la piedra que no era', 'Habló con su reloj; el reloj no contestó', 'Doce contra uno y, al final, gana la sala',
      'La pieza larga nunca llegó', 'Fue la sala, en la sala, con el micrófono', 'Míster que pierde contra una grabadora',
      '¿Continuar? 9, 8, 7…', 'Necesita mejorar'],
    papeles: ['Machacó todos los botones a la vez', 'Rueda de prensa con dos rombos', 'Encuentran el micro tres calles más abajo',
      'Cierre de emisión a media pregunta', 'Se fue por la puerta del cuarto de escobas', 'La silla todavía da vueltas',
      'Se tiró al barro sin que nadie le empujara', 'Cuatro preguntas y un portazo']
  } }, DB.videoclub = DB.videoclub || {});
  // Más titulares para cada pregunta (se suman a los de portada.js)
  const P = DB.portada = DB.portada || {};
  add({
    // ---- El resultado
    win: {
      ellos: ['El {club} gana, pero los expertos sospechan que fue sin querer', 'Gana el {club} y el fútbol, como disciplina, presenta una queja formal',
        'El {club} gana con un fútbol que la UNESCO no piensa proteger'],
      medias: ['El {club} gana y el notario da fe, sin entrar a valorar'],
      tuyo: ['{yo}, de quien ya se venden pósteres: «{cita}»', 'Gana el {club} y {yo} firma en el libro de visitas: «{cita}»'] },
    draw: {
      ellos: ['El {club} llega al final del nivel y la victoria está en otro castillo', 'Empate del {club}: noventa minutos para volver a la casilla de salida',
        'El {club} firma un empate con la emoción de un trámite en Hacienda'],
      medias: ['El {club} y el {rival} pagan a escote: un punto por cabeza'],
      tuyo: ['{yo} reivindica el empate como forma de vida: «{cita}»'] },
    loss: {
      ellos: ['Derrota del {club}: hasta el utillero pide explicaciones', 'El {club} pierde y su afición pide la hoja de reclamaciones',
        'El {club} cae ante el {rival} y el himno ya se canta en tono menor'],
      medias: ['El {club} hierve el balón en el laboratorio para entender la derrota'],
      tuyo: ['{yo} pide la palabra en el turno de ruegos y preguntas: «{cita}»', '{yo}, sin paraguas y sin excusas: «{cita}»'] },
    thrash: {
      ellos: ['El {rival} le endosa {ga} al {club} y se disculpa por el ruido', 'Historiadores del {club} buscan algo parecido desde el Neolítico',
        'Debacle: el {club} encaja {ga} y el larguero pide el traslado'],
      medias: ['El {club} encaja {ga} y revisará el vídeo entre los dedos'],
      tuyo: ['{yo}, con la goleada todavía humeante: «{cita}»'] },
    comeback: {
      ellos: ['El {club} cava su propio hoyo y luego sale con la misma pala', 'El {club} gana tras pensárselo durante cuarenta y cinco minutos'],
      medias: ['El {club} le da la vuelta al partido como a una tortilla: con susto'],
      tuyo: ['{yo} desclasifica la charla del descanso: «{cita}»'] },
    lateLost: {
      ellos: ['El {club} se pone el pijama en el 89 y el {rival} le despierta en el 93', 'El {club} juega noventa minutos de un partido que duraba noventa y cinco'],
      medias: ['El descuento, ese gran desconocido para el {club}'],
      tuyo: ['{yo} lleva el descuento a Bruselas: «{cita}»'] },
    bigMiss: {
      ellos: ['La portería del {rival}, declarada el lugar más seguro del país', 'El {club} tira a puerta como quien saca la basura: sin mirar'],
      medias: ['El {club} lo intenta mucho; la portería, por su parte, no colabora'],
      tuyo: ['{yo} culpa a la geometría y añade: «{cita}»'] },
    clean: {
      ellos: ['Portería a cero… porque el {rival} vino de excursión', 'El {rival} no tira ni una vez y el {club} lo celebra como una gesta'],
      medias: ['El {club} cierra la persiana a su hora, como las tiendas de antes'],
      tuyo: ['{yo} presenta su muro, con licencia de obra: «{cita}»'] },

    // ---- El árbitro y tú en la banda
    protest: {
      ellos: ['{yo} gesticula como un guardia urbano en hora punta{tarjeta}', '{yo} protesta tanto que el cuarto árbitro pide un intérprete',
        'Aspavientos de {yo}: el banquillo rival ya se sabe la coreografía'],
      medias: ['Diálogo de besugos entre {yo} y el árbitro{tarjeta}'],
      tuyo: ['{yo} aclara qué quería decir con los brazos: «{cita}»'] },
    coachRed: {
      ellos: ['{yo} sube a la grada y el equipo se queda sin cobertura', 'Sin {yo} en la banda, el banquillo queda en manos del utillero'],
      medias: ['{yo} ve la segunda parte desde la fila 14, asiento 7'],
      tuyo: ['{yo}, desde la localidad que le asignó el árbitro: «{cita}»'] },
    refNoProtest: {
      ellos: ['Atraco al {club} y {yo}, contemplando el paisaje', '{yo} presencia el robo con la calma de un bonsái'],
      medias: ['Jugada polémica, y {yo}, en modo salvapantallas'],
      tuyo: ['{yo}, en posición de loto: «{cita}»'] },

    // ---- Los errores
    penMiss: {
      ellos: ['{jug} manda el penalti a otro código postal', '{jug} falla desde los once metros, distancia que ahora le parece excesiva'],
      medias: ['El punto de penalti y {jug}: relación complicada'],
      tuyo: ['{yo} pone la mano en el fuego por {jug}, con guante ignífugo: «{cita}»'] },
    red: {
      ellos: ['{jug} se va a la ducha antes que nadie y sin avisar', '{jug} entra al rival como quien entra el primer día de rebajas'],
      medias: ['La roja de {jug}, a examen en la moviola'],
      tuyo: ['{yo} recurre la roja de {jug} por triplicado: «{cita}»'] },
    noSubs: {
      ellos: ['{yo} deja el banquillo intacto, como el sofá de las visitas', 'Los suplentes del {club} acaban el crucigrama y empiezan la sopa de letras'],
      medias: ['Un banquillo sin estrenar da que hablar en el {club}'],
      tuyo: ['{yo} defiende no tocar nada, como en los museos: «{cita}»'] },
    tactic: {
      ellos: ['{yo} dibuja en la pizarra algo que los expertos identifican como un pato', '{yo} cambia tanto el dibujo que la pizarra pide la baja',
        '{yo} pasa al 3-4-3 y el 4-4-2 se entera por la prensa'],
      medias: ['Del 4-4-2 al 3-5-2, pasando por la duda: el dibujo de {yo}'],
      tuyo: ['{yo} cita a Mastropiero para explicar la pizarra: «{cita}»', '{yo} explica la pizarra con puntero láser: «{cita}»'] },

    // ---- Los protagonistas buenos
    subGoal: {
      ellos: ['{jug} marca y {yo} finge que lo tenía todo planeado', '{jug}, suplente por decisión técnica y titular por decisión divina'],
      medias: ['{jug} calienta dos minutos y sale en la portada'],
      tuyo: ['{yo} defiende el cambio con una gráfica de barras: «{cita}»'] },
    lateWin: {
      ellos: ['{jug} marca cuando el jardinero ya estaba regando', 'El {club} gana en el descuento, que es donde vive últimamente'],
      medias: ['{jug} aparece cuando ya sonaban las llaves del estadio'],
      tuyo: ['{yo}, con el pulso aún en el minuto 94: «{cita}»'] },
    hat: {
      ellos: ['{hatTipo} de {jug}; los otros diez, en calidad de público', '{jug} marca por todos y el resto del {club} pide salir en los créditos'],
      medias: ['{hatTipo} de {jug}, y en su casa ya buscan sitio en la vitrina', '{hatTipo} de {jug}, que ya se lleva el balón a casa'],
      tuyo: ['{yo} reparte el mérito del {hatTipo} de {jug}: «{cita}»'] },
    star: {
      ellos: ['{jug} hace de todo; solo le faltó cortar el césped', '{jug} brilla y el resto del {club} hace de figurante sin frase'],
      medias: ['{jug}, el mejor del partido por aclamación y por descarte'],
      tuyo: ['{yo} habla de {jug} con voz de documental de La 2: «{cita}»', '{yo}, sobre {jug}, sin hacer la ola: «{cita}»'] },
    kid: {
      ellos: ['{jug} debuta con la autorización de la excursión firmada', 'El {club} cuida a {jug} como a un Tamagotchi: con prisas y a deshoras'],
      medias: ['{jug} pide paso con la mochila del instituto aún puesta'],
      tuyo: ['{yo} apadrina a {jug}: «{cita}»'] },
    crowd: {
      ellos: ['La grada del {club}, lo único que se movió en todo el partido', 'El tifo del {club} se monta antes que cualquier jugada del equipo'],
      medias: ['Grada en ebullición: hasta el bombo pidió minutos'],
      tuyo: ['{yo} da las gracias a la grada, fila a fila: «{cita}»'] },

    // ---- Lo que haces en el club
    signing: {
      ellos: ['El {club} ficha a {jug} sin buscar ni comparar', 'El {club} ficha a {jug} y guarda el ticket regalo'],
      medias: ['{jug} se adapta: ya sabe qué máquina de café funciona'],
      tuyo: ['{yo} sale de avalista de {jug}: «{cita}»'] },
    sale: {
      ellos: ['Se va {jug}; su camiseta, a la cesta de las ofertas', 'El {club} despacha a {jug} como un cromo repe'],
      medias: ['{jug} hace las maletas; el {club}, las cuentas'],
      tuyo: ['{yo}, con el finiquito de {jug} en la mano: «{cita}»'] },
    staff: {
      ellos: ['Llega {staff}: el cuerpo técnico del {club} ya no cabe en el coche', '{staff} llega al {club} sin que nadie sepa a qué se dedica exactamente'],
      medias: ['{staff} se estrena en el {club} con chándal nuevo y taquilla compartida'],
      tuyo: ['{yo} presenta a {staff} con el currículum plastificado: «{cita}»'] },
    sponsorR: {
      ellos: ['El escudo del {club} pide más sitio frente al logo de {brand}', '{brand} promete resultados en treinta días o le devuelve el dinero',
        'La afición del {club} compra la camiseta y le cose un parche encima'],
      medias: ['{brand} y el {club}: noviazgo con separación de bienes'],
      tuyo: ['{yo} habla de {brand} sin leer la letra pequeña: «{cita}»'] },
    sponsor: {
      ellos: ['{brand} paga al {club} en cómodos plazos y con regalo de sartenes', '{brand} entra en el {club} y la camiseta ya pesa cien gramos más'],
      medias: ['{brand} y el {club} firman y posan con el cheque gigante'],
      tuyo: ['{yo}, con la gorra de {brand} y sin despeinarse: «{cita}»'] },
    campaign: {
      ellos: ['«{camp}», la campaña que el {club} explicará en cuanto la entienda', 'El {club} lanza «{camp}» con el entusiasmo de una circular de la comunidad'],
      medias: ['«{camp}» llega al {club} con folleto y musiquilla'],
      tuyo: ['{yo} se suma a «{camp}» y le pone la voz: «{cita}»'] },
    next: {
      ellos: ['El {club} ya prepara excusas para el {next}, por si acaso', 'El {club} mira al {next} como quien mira la factura de la luz'],
      medias: ['Próxima estación: el {next}. Prohibido asomarse a la ventanilla'],
      tuyo: ['{yo}, por telegrama, al {next}: «{cita}». Stop'] },
    board: {
      ellos: ['La directiva del {club} ya pide presupuesto para una silla nueva', 'El presidente del {club} da su apoyo a {yo}, lo peor que le podía pasar',
        'Junta extraordinaria en el {club}, con un único punto en el orden del día'],
      medias: ['{yo} y la directiva: dos horas de reunión y un café cada uno'],
      tuyo: ['{yo} responde desde la silla, que de momento sigue en pie: «{cita}»', '{yo}, que de momento sigue en la foto oficial: «{cita}»'] },
    season: {
      ellos: ['{yo} promete una temporada histórica; la Historia no confirma', '{yo} promete seis temporadas y una película; la directiva firma una'],
      medias: ['{yo} mira al final de temporada con prismáticos'],
      tuyo: ['{yo} presenta su plan en tres fases y un epílogo: «{cita}»'] },
    fans: {
      ellos: ['{yo} habla a la afición con el calor de un contestador automático', '{yo} se despide de la afición con un gesto que nadie sabe interpretar'],
      medias: ['Mensaje de {yo} a la afición, con acuse de recibo'],
      tuyo: ['{yo}, a los de casa, por megafonía: «{cita}»'] },

    // ---- La previa
    pv_cup: {
      ellos: ['{ronda}: el {club} se encomienda al Calendario Zaragozano', '{ronda}: el {club} llega con el pañuelo de despedida ya planchado'],
      medias: ['{ronda} ante el {rival}: se sabe cuándo empieza, no cuándo acaba'],
      tuyo: ['{yo}, con el traje de las grandes noches: «{cita}»'] },
    pv_group: {
      ellos: ['El {club} se presenta en Europa con el pasaporte caducado', 'Noche europea: el {club} ensaya el himno de la competición con chuleta'],
      medias: ['El {club} y el {rival}: intercambio de banderines y de nervios'],
      tuyo: ['{yo}, ante el {rival}, en perfecto castellano: «{cita}»'] },
    pv_top: {
      ellos: ['El {club} se asoma a lo alto de la tabla y le entra vértigo', 'Partido del siglo, edición de esta semana: el {club} ya tiembla'],
      medias: ['{pos} contra {posr}: se agotan las entradas y las calculadoras'],
      tuyo: ['{yo} sube el volumen del partido grande: «{cita}»'] },
    pv_direct: {
      ellos: ['Seis puntos en juego y el {club} solo trae suelto para tres', 'Duelo directo: el {club} ya espía al {rival} por la mirilla'],
      medias: ['Duelo de vecinos: el {club} y el {rival} comparten tabla y ascensor'],
      tuyo: ['{yo}, ante la final que no es final: «{cita}»'] },
    pv_title: {
      ellos: ['{yo} pronuncia «título» en voz baja, por si las moscas', 'El {club} huele el título y se le empañan las gafas'],
      medias: ['Cuenta atrás en el {club}: {quedan} y bajando'],
      tuyo: ['{yo} dice la palabra prohibida y no se cae el techo: «{cita}»'] },
    pv_down: {
      ellos: ['El {club} ya lee la tabla del revés, para verse más arriba', 'El {club} ya pregunta precios de autobús para la categoría de abajo'],
      medias: ['El {club}, con la calculadora encendida y el transistor en la oreja'],
      tuyo: ['{yo}, desde el sótano de la tabla: «{cita}»'] },
    pv_end: {
      ellos: ['El {club} encara la recta final con la luz de la reserva encendida', 'Recta final: el {club} llega con la lengua fuera y el mapa del revés'],
      medias: ['Últimas curvas para el {club}: se ruega abrocharse el cinturón'],
      tuyo: ['{yo}, en la última vuelta y sin mirar el retrovisor: «{cita}»'] },
    pv_figura: {
      ellos: ['Vist{o} de lejos, {figura} parece pequeñ{o}; de cerca, ya no', 'En el {club} ya ven a {figura} hasta en la sopa',
        'El {club} estudia a {figura} y concluye que mejor no'],
      medias: ['{figura}, el nombre más repetido en la pizarra del {club}'],
      tuyo: ['{yo} tiene un plan para {figura}, en sobre lacrado: «{cita}»'] },
    pv_fav: {
      ellos: ['El {club} parte como favorito, que es la forma más rápida de perder', 'El {club} carga con la etiqueta de favorito y aún no ha visto el precio'],
      medias: ['Favorito en los papeles; el césped aún no ha leído los papeles'],
      tuyo: ['{yo} cuelga la etiqueta de favorito en el perchero: «{cita}»'] },
    pv_under: {
      ellos: ['Nadie da un duro por el {club}, y eso que el duro ya no existe', 'Las casas de apuestas ofrecen al {club} a precio de saldo'],
      medias: ['El {club} llega de tapado, con gabardina y gafas de sol'],
      tuyo: ['{yo} guarda los recortes de los que no creen: «{cita}»'] },
    pv_revenge: {
      ellos: ['Revancha: el {club} aún tiene el resultado de la ida en la nevera', 'El {club} sueña con la revancha y el {rival} ni se acuerda'],
      medias: ['Partido con cuentas pendientes y factura con IVA'],
      tuyo: ['{yo} saca la libreta de las cuentas pendientes: «{cita}»'] },
    pv_home: {
      ellos: ['{yo} pide a la grada que juegue; la grada pide ficha', 'El {club} confía el partido a la grada, que no ha entrenado'],
      medias: ['Solo no puede; con la grada, sí: el {club} llena el estadio'],
      tuyo: ['{yo} incluye a la grada en la convocatoria: «{cita}»'] },
    pv_away: {
      ellos: ['El {club} viaja a un campo donde hasta las palomas silban', 'Al {club} le espera un ambiente que no recomiendan ni las guías de viaje'],
      medias: ['Viaje de alto riesgo: el {club} lleva tapones y bocadillo'],
      tuyo: ['{yo}, ante el campo más ruidoso del mundo: «{cita}»'] },
    pv_mind: {
      ellos: ['El {rival} se ríe del {club} y el {club} no pilla el chiste', 'El {rival} provoca al {club} en tres idiomas y uno inventado'],
      medias: ['Guerra fría entre el {club} y el {rival}, con teléfono rojo incluido'],
      tuyo: ['{yo} llama al {rival} y pregunta si está el enemigo: «{cita}»', '{yo} contesta al {rival} por carta certificada: «{cita}»'] },
    pv_form: {
      ellos: ['El {club} llega en racha y ya hay quien le busca la fecha de caducidad', 'La racha del {club}, como el sol en un puente de mayo: nadie se fía'],
      medias: ['El {club} llega en racha y no quiere ni tocarla'],
      tuyo: ['{yo} explica la racha tocando madera: «{cita}»'] },
    pv_crisis: {
      ellos: ['El {club} toca fondo y descubre que el edificio tiene sótano', 'El {club} llega en crisis y con el horóscopo en contra'],
      medias: ['El {club} prueba a apagar y volver a encender'],
      tuyo: ['{yo} promete reacción en tres cómodos plazos: «{cita}»'] },
    pv_board: {
      ellos: ['{yo} se juega el puesto y la plaza de aparcamiento', 'El presidente ya tiene el teléfono de otro míster, por curiosidad'],
      medias: ['{yo}, ante noventa minutos con cláusula de rescisión'],
      tuyo: ['{yo}, sin miedo y con el contrato bien doblado: «{cita}»'] },

    // ---- Para lo que no tenga titular propio
    gen: {
      ellos: ['{yo} pasa por la sala de prensa como quien pasa la ITV', 'Los taquígrafos piden un descanso tras escuchar a {yo}'],
      medias: ['{yo} contesta a lo que le preguntan, y a algo más'],
      tuyo: ['{yo}, en una frase para enmarcar: «{cita}»', '{yo}, tras pedir agua y hacer una pausa dramática: «{cita}»'] }
  }, P.tit = P.tit || {});
})();
