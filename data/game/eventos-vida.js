/* TOUCHLINE — la vida fuera del campo (se suma a data/game/eventos.js)
 *
 * Lo que en el fútbol de verdad rodea al vestuario y al palco: noches, fiestas, famosos, yates, drogas y clubes de
 * alterne. También lo serio (una denuncia de acoso) y la cara buena (el hospital, la fundación). Y gente que no es ni
 * buena ni mala: el constructor que paga el hospital a cambio de una placa enorme, el utillero que roba balones para
 * los chavales de su barrio. Casi nunca hay una opción limpia del todo: hay grises.
 *
 * Mismo formato que eventos.js, más los efectos de la vida pública (js/events.js):
 *   tapa: [clave, gravedad]  lo tapas: queda enterrado en las cloacas y puede salir más adelante (data/game/cloacas.js, estalla)
 *   heat: sube (+) o baja (−) la sospecha de las cloacas · contactos: cuentan como favores hechos
 *   spons: + contentos, − molestos (puede romper contratos) · tiron: tirón comercial · sala: reputación en la sala de prensa
 *   story: [historia, evento siguiente, semanas] o [historia, 'fin'] · unlockFav: abre el favor de esa historia (data/game/cloacas.js)
 *   cloDoor: 'si' (te dejas untar: se abren las cloacas) · 'no' (vuelven a intentarlo) · 'denuncia' (tardan más en volver)
 *   cloStep: N (aceptas bajar al escalón N) · 0 (dices que no: te lo vuelven a ofrecer más adelante)
 *   if: { clo: N } en una opción: solo se te ocurre si ya has bajado a ese escalón de las cloacas
 *       (1 la picaresca · 2 los sobres · 3 los de arriba · 4 las cloacas de verdad). Lo más gordo, solo muy abajo.
 *
 * Límites: humor de tertulia y de patio de vecinos, nada explícito. Lo grave no es un chiste: el acoso se trata en
 * serio, y la opción corrupta es taparlo (nunca hacerlo), que solo se le ocurre a quien ya está en lo más hondo.
 */
(function () {
  'use strict';
  const D = window.TL_EVENTOS;
  if (!D) return;

  const V = [
    // ------------------------------------------------------------ Drogas
    { id: 'v_coca', cat: 'escandalo', tone: 'neg', who: 'p', if: { age: [19, 35] }, p: 0.004, per: 'season', cdp: 3000, cd: 500, news: 'dopaje',
      t: 'Un positivo en casa', b: 'Un análisis del propio club da positivo por cocaína: es de {n}. Jura que fue «una noche, una sola, en la boda de un primo». Fuera del cuerpo médico no lo sabe nadie todavía.',
      now: { mor: -6 },
      o: [
        { l: 'Contarlo y pagarle un tratamiento', d: 'Comunicado, unas semanas fuera y la clínica a cuenta del club.',
          fx: { sus: 4, mor: 6, boss: 10, board: -2, spons: -0.5, sala: 2, sig: { curante: 1, entranable: 1 } },
          r: 'El club lo cuenta, le aparta unas semanas y le paga la clínica. Duele, pero se habla más de cómo lo has llevado que del positivo.',
          rF: 'El club lo cuenta, la aparta unas semanas y le paga la clínica. Duele, pero se habla más de cómo lo has llevado que del positivo.' },
        { l: 'Tratamiento, pero sin comunicado', d: 'Lo cuidas, pero no lo cuentas. Oficialmente, una gastroenteritis.',
          odds: [
            { p: 0.65, fx: { sus: 3, mor: 8, boss: 12, sig: { entranable: 1 } },
              r: 'Oficialmente, {s} tiene gastroenteritis. Lleva tres semanas: la gastroenteritis más larga de la historia del club. Pero vuelve bien.' },
            { p: 0.35, tone: 'bad', fx: { sus: 3, mor: 4, boss: 8, sala: -4, fans: -0.003, spons: -0.5 },
              r: 'Un periodista pregunta por qué una gastroenteritis necesita una clínica en la sierra. Sale, y peor que si lo hubieras contado tú.' }
          ] },
        { l: 'Apartarle y ponerle en venta', lF: 'Apartarla y ponerla en venta',
          fx: { list: 1, mor: -20, boss: -20, team: -3, board: 2, spons: -0.3, sig: { despota: 1 } },
          r: 'Fuera del equipo y al mercado. La directiva aplaude; en el vestuario, alguno piensa que a él le habrías hecho lo mismo.',
          rF: 'Fuera del equipo y al mercado. La directiva aplaude; en el vestuario, alguna piensa que a ella le habrías hecho lo mismo.' },
        { l: 'Que no salga de aquí', if: { clo: 3 }, d: 'El médico, un sobre y un análisis que se pierde. Juega el domingo.',
          fx: { cost: 0.3, tapa: ['coca', 1], mor: 4, boss: 6 },
          r: 'El análisis se «extravía» y {s} juega el domingo como si nada. El médico ya no te mira igual.' }
      ] },

    // ------------------------------------------------------------ Fiestas
    { id: 'v_fiesta', cat: 'escandalo', tone: 'neg', who: 'p', if: { age: [19, 34] }, p: 0.006, per: 'season', cdp: 1200, cd: 300, news: 'ocio',
      t: 'La fiesta de {s}', b: '{n} montó anoche una fiesta en casa: modelos, acompañantes de pago, un mago que nadie contrató y algo más que champán. Un paparazzi tiene las fotos y llama al club: o paga, o salen mañana.',
      o: [
        { l: 'Contarlo tú primero', d: 'Comunicado, disculpa y multa interna antes de que salgan las fotos.',
          fx: { fine: 1, mor: -4, sala: 3, spons: -0.3, sig: { curante: 1 } },
          r: 'El club lo cuenta antes que el paparazzi. Sin exclusiva, las fotos valen la mitad y se habla de ello un solo día. Del mago, dos.' },
        { l: 'Cambiar las fotos por una exclusiva', d: 'Sin dinero: le das el próximo fichaje antes que a nadie.',
          fx: { boss: 4, sala: -2, sig: { chanchullo: 0.3 } },
          r: 'El paparazzi cambia las fotos por la exclusiva del próximo fichaje. Sale en portada «el fichaje del siglo»: un lateral de Segunda. Todos contentos, menos el lateral, que no sabía nada.' },
        { l: 'Defenderle: es su vida', lF: 'Defenderla: es su vida', fx: { boss: 10, board: -3, fans: -0.004, sala: -3, spons: -1, sig: { juerguista: 1 } },
          r: '«Fuera del campo cada uno hace lo que quiere», dices. Las marcas no opinan lo mismo. El mago, sí.' },
        { l: 'Pagar al paparazzi', if: { clo: 1 }, fx: { cost: 0.4, tapa: ['fiesta', 1], boss: 6 },
          r: 'Las fotos se quedan en un cajón. El paparazzi, con un coche nuevo. Y con copia, seguro.' }
      ] },

    // ------------------------------------------------------------ Famosos y lujo
    { id: 'v_estrella', cat: 'prensa', tone: 'pos', who: 'c', p: 0.14, per: 'season', cd: 400, news: 'redes',
      t: 'Una estrella de cine quiere venir al palco', b: 'La protagonista de la película del año quiere ver el próximo partido en el palco, y su agencia pide que se la vea «cerca del banquillo, por su lado bueno». Las cámaras irán donde vaya ella.',
      o: [
        { l: 'Al palco, y foto contigo', fx: { tiron: 0.15, fans: 0.004, sala: -2, team: -1, sig: { ligon: 1.5 } },
          r: 'La foto de los dos saludando da la vuelta al mundo. Las marcas llaman; la prensa deportiva pregunta si ahora entrenas o posas.' },
        { l: 'Al palco, sin foto', fx: { tiron: 0.08, fans: 0.002, board: 1 },
          r: 'Viene, ve el partido y se va. Sale en la tele cuatro segundos. Suficiente para que tu director comercial se compre otra corbata.' },
        { l: 'Que compre entrada como todos', fx: { fans: 0.003, team: 1, sig: { entranable: 0.5 } },
          r: 'Compra la entrada y se sienta en la grada, al lado de un señor con bocadillo de calamares. Sale en las noticias igual, y el señor también.' }
      ] },
    { id: 'v_yate', cat: 'club', tone: 'neu', who: 'c', club: { clo: 2 }, p: 0.18, per: 'season', cd: 400, news: 'ocio',
      t: 'Invitación a un yate', b: 'Un agente muy conocido, con más causas abiertas que jugadores, te invita a su yate el fin de semana. Habrá directivos, un par de actores, modelos y «gente que te conviene conocer».',
      o: [
        { l: 'Ir, y apuntar teléfonos', fx: { contactos: 2, heat: 4, sig: { juerguista: 1, chanchullero: 0.5 } },
          r: 'Vuelves moreno y con once números nuevos. Uno es de un juez de competición. Otro, de su peluquero.',
          rF: 'Vuelves morena y con once números nuevos. Uno es de un juez de competición. Otro, de su peluquero.' },
        { l: 'Ir, pero solo a comer', fx: { contactos: 1, sig: { juerguista: 0.3 } },
          r: 'Comes, sonríes y te vas antes del champán. Un contacto y ninguna foto. El agente dice que eres «un tío serio». No sabes si es bueno.' },
        { l: 'Decir que no', fx: { heat: -3, board: 1 },
          r: 'Le dices que el fin de semana toca ver vídeos del rival. Es verdad, y además te ahorras un problema.' }
      ] },

    // ------------------------------------------------------------ Lo del palco
    { id: 'v_alterne', cat: 'club', tone: 'neg', who: 'c', p: 0.07, per: 'season', cd: 800, news: 'sucesos',
      t: 'La tarjeta del club, en un club de alterne', b: 'Revisando gastos, el director financiero encuentra cargos de un club de alterne de carretera en la tarjeta de un directivo: copas, reservados y una «reunión de trabajo» de cuatro horas. Te lo cuenta a ti porque no sabe a quién más.',
      o: [
        { l: 'Llevarlo al consejo', fx: { board: -3, heat: -3, sala: 2, fans: 0.002, sig: { curante: 1 } },
          r: 'El consejo pide explicaciones y el directivo dimite «por motivos personales». En el palco alguno no te lo perdona; los socios, sí.' },
        { l: 'Que lo devuelva y aquí no ha pasado nada', fx: { board: 2, contactos: 1 },
          r: 'Devuelve el dinero en billetes de veinte, muy arrugados. Ahora te debe una, y en este club deber una vale mucho.' },
        { l: 'Filtrarlo a la prensa', fx: { board: -6, fans: 0.004, sala: 4, spons: -0.5, sig: { polemista: 1 } },
          r: 'Sale en la tertulia de la noche. El directivo cae, y el palco sabe muy bien quién lo ha filtrado.' },
        { l: 'Borrar los cargos', if: { clo: 2 }, fx: { tapa: ['alterne', 1], contactos: 2, board: 3 },
          r: 'Los cargos pasan a llamarse «gastos de representación». El directivo te abraza. Ya sois cómplices.' }
      ] },

    // ------------------------------------------------------------ Lo serio (sin chistes)
    { id: 'v_acoso', cat: 'club', tone: 'neg', who: 'c', p: 0.06, per: 'season', cd: 1200, news: 'tribunales',
      t: 'Una denuncia de acoso', b: 'Una empleada del club denuncia que un miembro del cuerpo técnico la acosa desde hace meses: mensajes, comentarios y un «si dices algo, te vas a la calle». Trae capturas. Fuera del club no lo sabe nadie.',
      bF: 'Una jugadora del filial denuncia que un miembro del cuerpo técnico la acosa desde hace meses: mensajes, comentarios y un «si dices algo, no vuelves a jugar». Trae capturas. Fuera del club no lo sabe nadie.',
      o: [
        { l: 'Apartarle ya y acompañarla ante la justicia', d: 'Suspensión inmediata, el protocolo de acoso y la denuncia a la policía con el club detrás.',
          fx: { team: 3, board: 1, fans: 0.004, sala: 3, spons: 1, heat: -3, sig: { curante: 2, entranable: 1 } },
          r: 'El club aparta al acusado, acompaña a quien denunció y lo pone todo en manos de la justicia. Es un trago amargo, pero es lo que había que hacer, y se nota.' },
        { l: 'Investigación interna, sin ruido', d: 'Un expediente dentro del club. Más lento y menos claro.',
          odds: [
            { p: 0.55, fx: { board: -1, team: -1 }, r: 'La investigación le da la razón a quien denunció y el acusado se va del club. Tarde, pero se va.' },
            { p: 0.45, tone: 'bad', fx: { board: -4, fans: -0.004, sala: -4, spons: -1, team: -3 },
              r: 'La investigación se eterniza y la denuncia acaba en la prensa. El club queda como lo que ha sido: lento cuando no tocaba.' }
          ] },
        { l: 'Un acuerdo de confidencialidad', if: { clo: 4 }, d: 'Dinero a cambio de silencio. El acusado sigue en su puesto.',
          fx: { cost: 0.8, tapa: ['acoso', 2], sig: { despota: 1 } },
          r: 'Quien denunció firma y se va del club. El acusado sigue en su sitio como si nada. Tú sabes lo que has hecho.' }
      ] },

    // ------------------------------------------------------------ Ni buenos ni malos
    { id: 'v_benefactor', cat: 'club', tone: 'neu', who: 'c', p: 0.12, per: 'season', cd: 600, news: 'club',
      t: 'El benefactor', b: 'Don Anselmo, el constructor más famoso de la ciudad (y no por sus casas), quiere pagar la planta nueva del hospital infantil. A cambio pide una placa con su nombre «bien grande» en la fachada del estadio y sentarse a tu lado en el palco.',
      o: [
        { l: 'Aceptar, con placa y todo', fx: { fans: 0.003, board: 2, contactos: 1, heat: 3, sig: { entranable: 0.5, chanchullero: 0.5 } },
          r: 'La planta se hace. La placa también: se ve desde el avión. Los niños tienen habitaciones nuevas, y Don Anselmo, tu móvil.' },
        { l: 'Aceptar el dinero, pero sin placa',
          odds: [
            { p: 0.5, fx: { fans: 0.004, board: 1, sig: { entranable: 1 } }, r: 'Refunfuña, pero paga. Se conforma con una plaquita en el ascensor de la planta. «Por algo se empieza», dice.' },
            { p: 0.5, tone: 'bad', fx: { board: -2 }, r: 'Se ofende y se lleva el dinero a la plaza de toros, que sí le pone la placa. La planta, de momento, se queda como estaba.' }
          ] },
        { l: 'Rechazarlo: ese dinero huele raro', fx: { heat: -3, board: -2, sig: { curante: 1 } },
          r: 'Tienes la conciencia tranquila. Los niños, las habitaciones de siempre. Nadie dijo que esto fuera fácil.' }
      ] },
    { id: 'v_utillero', cat: 'vestuario', tone: 'neu', who: 'c', p: 0.12, per: 'season', cd: 800, news: 'club',
      t: 'Paco, el utillero', b: 'Paco lleva once años en el club y es el alma del vestuario. Hoy le han pillado saliendo con una bolsa de balones y petos. Confiesa: lleva años llevándoselos para el equipo de chavales de su barrio, que juega con un balón pinchado.',
      o: [
        { l: 'Hacer como que no has visto nada', fx: { team: 2, sig: { entranable: 0.5 } },
          r: 'Paco te guiña un ojo. La semana siguiente faltan doce petos más y un cono. Nadie sabe para qué quiere un cono.' },
        { l: 'Que el club done el material, oficialmente', fx: { cost: 0.05, team: 3, fans: 0.003, sala: 1, sig: { entranable: 1 } },
          r: 'El club regala una equipación completa al equipo del barrio. Paco llora en el almacén. Dice que es alergia.' },
        { l: 'Expediente y a la calle', fx: { board: 1, team: -6, sig: { despota: 1 } },
          r: 'Las normas son las normas. Paco se va con su bolsa vacía y el vestuario no te mira en una semana. Los balones del barrio siguen pinchados.' }
      ] },

    // ------------------------------------------------------------ La cara buena (que tampoco es pura)
    { id: 'v_hospital', cat: 'aficion', tone: 'pos', who: 'c', p: 0.35, per: 'season', cd: 250, news: 'positivo',
      t: 'La planta de oncología infantil', b: 'El hospital de la ciudad invita al club a pasar una tarde en la planta de oncología infantil. Los niños llevan semanas hablando de ello. Comunicación ya ha preparado las cámaras, y el patrocinador, las gorras.',
      o: [
        { l: 'Toda la plantilla, con cámaras', fx: { team: 3, teamFit: -1, fans: 0.005, sala: 2, spons: 1, heat: -4, sig: { entranable: 1 } },
          r: 'Una tarde que los niños no van a olvidar, y unas fotos preciosas. Algún columnista habla de «postureo»; los padres no opinan lo mismo.' },
        { l: 'Toda la plantilla, sin cámaras',
          odds: [
            { p: 0.6, fx: { team: 5, heat: -2, sig: { entranable: 1.5, curante: 1 } }, r: 'No se entera nadie, y es la mejor tarde de la temporada. En el autobús de vuelta no habla nadie.' },
            { p: 0.4, fx: { team: 5, fans: 0.008, sala: 4, spons: 1, heat: -5, sig: { entranable: 2 } }, r: 'Una enfermera lo cuenta en redes sin que nadie se lo pida. Sin cámaras, la historia vale el doble.' }
          ] },
        { l: 'Que vayan los canteranos', fx: { fans: 0.002, sig: { entranable: 0.3 } },
          r: 'Los chavales del filial van encantados. Los niños preguntaban por los otros, pero acaban ganándoles a la consola toda la tarde.' },
        { l: 'Semana de partido: no hay tiempo', fx: { fans: -0.003, sala: -2, board: -1 },
          r: 'Una periodista pregunta por qué el club no fue. No tienes una buena respuesta.' }
      ] },
    { id: 'v_fundacion', cat: 'club', tone: 'pos', who: 'c', p: 0.3, per: 'season', cd: 300, news: 'positivo',
      t: 'La fundación pide ayuda', b: 'La fundación del club lleva un programa de fútbol para chavales de barrios sin campo. Se ha quedado sin dinero a mitad de temporada y pregunta si el primer equipo puede echar una mano.',
      o: [
        { l: 'Poner dinero del club', fx: { cost: 0.6, fans: 0.004, board: 1, spons: 1, heat: -4, sig: { entranable: 1 } },
          r: 'El programa sigue. Los chavales te mandan un vídeo dando las gracias con la camiseta del club tres tallas grande.' },
        { l: 'Un partido benéfico', fx: { teamFit: -3, team: 2, fans: 0.006, sala: 2, heat: -2, sig: { entranable: 1 } },
          r: 'Estadio lleno a cinco euros la entrada. El portero suplente juega de delantero y marca. Todo para la fundación.' },
        { l: 'Que lo pague un «amigo»', if: { clo: 1 }, d: 'Un constructor encantado de ayudar. Algún día te pedirá algo.',
          fx: { contactos: 1, heat: 3, fans: 0.004, sig: { chanchullero: 0.5, entranable: 0.5 } },
          r: 'El constructor paga el programa entero y se hace la foto con los chavales. Sonríe mucho. Ya te pedirá algo, y lo sabes.' },
        { l: 'No es buen momento', fx: { fans: -0.002 },
          r: 'La fundación busca el dinero en otra parte. En el barrio se acuerdan de quién dijo que no.' }
      ] },

    // ------------------------------------------------------------ La puerta de las cloacas (manual: las encola js/cloacas.js)
    // Nadie entra solo: alguien intenta untarte y, si te dejas, estás dentro. Si no, lo intenta otro más adelante.
    { id: 'clo_unte_agente', cat: 'club', tone: 'neu', who: 'p', manual: true, x: [0.4, 0.8],
      t: 'Un sobre en el coche',
      b: 'Al salir del entrenamiento encuentras un sobre en el asiento del copiloto. Dentro hay {x} y una nota del agente de {n}: «Un par de domingos de titular y el chaval se revaloriza. Usted también». Nadie te ha visto. De momento.',
      o: [
        { l: 'Quedarte el sobre', d: 'El dinero, a la caja sin factura. Y {s}, de titular un par de domingos.',
          fx: { gain: 'x', promise: 1, mor: 6, heat: 4, cloDoor: 'si', sig: { chanchullo: 1 } },
          r: 'El sobre va a la caja fuerte del club. El agente te manda un pulgar hacia arriba. Desde hoy estás apuntado en una libreta que no se borra.' },
        { l: 'Devolverlo', d: 'Sin abrirlo y sin dar explicaciones.', fx: { cloDoor: 'no' },
          r: 'Le devuelves el sobre en el aparcamiento. Se lo guarda sin mirarte: «Ya cambiará de idea. Todos cambian».' },
        { l: 'Denunciarlo', d: 'A la directiva y a la federación. {s} no tiene la culpa, pero lo va a pasar mal.',
          fx: { board: 3, sala: 2, mor: -8, cloDoor: 'denuncia', sig: { curante: 1 } },
          r: 'La federación multa al agente. {s} se entera por la prensa y no te habla en una semana, pero en el palco se habla bien de ti.' }
      ] },
    { id: 'clo_unte_comida', cat: 'club', tone: 'neu', who: 'c', manual: true, x: [0.4, 0.8],
      t: 'Una comida con postre',
      b: 'Un constructor que se sienta en el palco te invita a comer. En los postres desliza un sobre con {x}: «Para tus gastos. Entre amigos no hace falta pedir nada». Todavía no pide nada.',
      o: [
        { l: 'Aceptarlo, entre amigos', d: 'A la caja del club, sin factura. Ya te pedirá algo.',
          fx: { gain: 'x', heat: 4, cloDoor: 'si', sig: { chanchullo: 1 } },
          r: 'Te guardas el sobre en la chaqueta. El constructor pide otro café y la cuenta. «Ya nos veremos», dice, como quien apunta algo.' },
        { l: 'Devolverlo con educación', fx: { cloDoor: 'no' },
          r: '«Muy amable, pero no». El constructor se ríe y se lo guarda: «Qué integridad. Eso se cura».' },
        { l: 'Contárselo al presidente', d: 'Que sepa quién se sienta en su palco.',
          odds: [
            { p: 0.5, fx: { board: 2, cloDoor: 'denuncia' },
              r: 'El presidente te lo agradece y deja de invitarle al palco. Durante una semana.' },
            { p: 0.5, tone: 'bad', fx: { board: -2, cloDoor: 'no' },
              r: '«¿Sabes quién paga las obras del estadio?», te pregunta el presidente. Ahora ya lo sabes.' }
          ] }
      ] },
    { id: 'clo_unte_sobre', cat: 'club', tone: 'neu', who: 'c', manual: true, x: [0.5, 1],
      t: 'Un sobre sin remite',
      b: 'En tu despacho aparece un sobre sin remite. Dentro, {x} en billetes usados, un número de teléfono y una palabra escrita a mano: «cloacas». Alguien sabe que el club va justo. Y que tú también.',
      o: [
        { l: 'Quedártelo y llamar', d: 'El dinero, a la caja. La llamada, desde una cabina.',
          fx: { gain: 'x', heat: 4, cloDoor: 'si', sig: { chanchullo: 1 } },
          r: 'Contesta una voz que no se presenta: «Bienvenido. Ya le llamaremos». Cuelga antes de que digas nada.' },
        { l: 'Llevarlo a la policía', fx: { board: 2, sala: 2, cloDoor: 'denuncia', sig: { curante: 1 } },
          r: 'La policía se lleva el sobre y abre diligencias. Nunca se sabe de quién era. Pero alguien ya sabe que no te dejas.' },
        { l: 'Dejarlo en el cajón', d: 'Ni lo tocas ni llamas. Que se pudra ahí.', fx: { cloDoor: 'no' },
          r: 'El sobre se queda en el cajón. Una semana después ya no está. Nadie ha visto quién se lo llevó.' }
      ] },

    // Los escalones: bajar no se compra a base de favores. Cuando te conocen lo bastante, alguien te lo ofrece, y tú decides.
    { id: 'clo_baja_2', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'Un número oculto',
      b: 'Te llama un número oculto: «Me han hablado muy bien de usted. Hay gente que paga primas sin factura, periodistas que cenan donde les dicen y cuentas que cuadran solas. Si quiere, le presento». Al fondo se oye una cafetera.',
      o: [
        { l: 'Que te presente', d: 'Aquí ya corre dinero que no sale en ningún papel.', fx: { cloStep: 2, heat: 3, sig: { chanchullo: 0.5 } },
          r: '«Sabía que era de los nuestros». Al día siguiente, tres números nuevos en tu agenda y ninguno con nombre.' },
        { l: 'Colgar', fx: { cloStep: 0, heat: -2 },
          r: 'Cuelgas. El número oculto vuelve a llamar a los dos minutos, solo para decir: «Ya hablaremos».' }
      ] },
    { id: 'clo_baja_3', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'Gafas de sol en el aparcamiento',
      b: 'Un señor con gafas de sol te espera junto a tu coche. No dice su nombre, pero sabe el tuyo y el de todos tus favores. «Arriba hay gente que puede ayudarle: árbitros, comités, federativos. Ellos no piden favores: los cobran».',
      o: [
        { l: 'Subir a su coche', d: 'Árbitros y comités. Ya no pides favores: los debes.', fx: { cloStep: 3, heat: 4, sig: { chanchullo: 1 } },
          r: 'Dais una vuelta a la manzana con los cristales tintados. Al bajar, él sabe tu precio y tú sabes el suyo.' },
        { l: 'Seguir andando', fx: { cloStep: 0, heat: -2 },
          r: 'Pasas de largo. Él no se mueve: «Tengo tiempo».' }
      ] },
    { id: 'clo_baja_4', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'Ya no te llaman: te citan',
      b: 'Una invitación en papel grueso: cena en un yate, esta noche. Te espera gente que no sale en los periódicos, salvo en las páginas de sucesos. «Partidos, terrenos, apuestas, fondos. Aquí se juega de verdad. ¿Juega usted?».',
      o: [
        { l: 'Sentarte a la mesa', d: 'De aquí se sale en portada o en el telediario.', fx: { cloStep: 4, heat: 5, sig: { chanchullo: 1.5 } },
          r: 'Brindas con gente cuyo apellido no vas a repetir nunca. A partir de hoy, tampoco el tuyo.' },
        { l: 'Bajarte del yate', fx: { cloStep: 0, heat: -3 },
          r: 'Pides que te acerquen a puerto. Te acercan, con una sonrisa que no te gusta nada.' }
      ] },

    // ------------------------------------------------------------ Historias de las cloacas (manual: no salen solas; las encola js/cloacas.js)
    // La dueña del Terciopelo: empieza con la primera «Noche en el burdel». Si sigues el hilo, el consejo cambia de opinión y se abre
    // «Un jueves en el Terciopelo», el favor que sube la directiva. Por el otro camino, la libreta: más directiva de golpe y una bomba.
    { id: 'clo_terc_1', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'Una tarjeta de terciopelo',
      b: 'En tu despacho aparece una tarjeta granate, sin sello, que huele a perfume caro: «Me gustó cómo escuchas. En mi casa entra más gente de {c} de la que crees. Los jueves, por ejemplo, tu vicepresidente. V.». Es Valeria, la dueña del burdel. Y Ordóñez, el vicepresidente, es el que pide tu cabeza en cada consejo.',
      o: [
        { l: 'Llamarla', d: 'Solo para escuchar. Escuchar no es delito.', fx: { heat: 2, story: ['terciopelo', 'clo_terc_2', 1], sig: { chanchullo: 0.5 } },
          r: 'Valeria te cita en su despacho, detrás del escenario. «Un café», dice. En el Terciopelo, los cafés llevan hielo.' },
        { l: 'Contárselo al presidente', d: 'Que sepa con quién se sienta en el consejo.',
          odds: [
            { p: 0.5, fx: { board: 2, story: ['terciopelo', 'fin'] },
              r: 'El presidente escucha, suspira y dice que Ordóñez es así desde el colegio. Te agradece la discreción. La tarjeta se la queda él.' },
            { p: 0.5, tone: 'bad', fx: { board: -3, story: ['terciopelo', 'fin'] },
              r: '«¿Y tú de qué conoces a la dueña de un burdel?», pregunta el presidente. No hay buena respuesta a eso.' }
          ] },
        { l: 'Romper la tarjeta', fx: { heat: -2, story: ['terciopelo', 'fin'] },
          r: 'La tarjeta acaba en la papelera. El despacho huele a perfume una semana entera.' }
      ] },
    { id: 'clo_terc_2', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'Los jueves de Ordóñez',
      b: 'El despacho de Valeria tiene una ventana al escenario y una caja fuerte del tamaño de una nevera. «Ordóñez viene cada jueves y siempre habla de más. Dice que este mes el consejo vota si sigues, y que tú no llegas. El jueves que viene, invítale tú. Aquí la gente se relaja… y cambia de opinión».',
      o: [
        { l: 'Invitarle el jueves', d: 'La cuenta, a la tarjeta del club. El resto, cosa de Valeria.',
          fx: { cost: 0.3, heat: 6, story: ['terciopelo', 'clo_terc_3', 2], sig: { chanchullo: 1, juerguista: 0.5 } },
          r: 'Ordóñez llega con corbata y se va sin ella. A las tres de la mañana te abraza y te llama «el mejor entrenador que ha tenido este club». Valeria lo apunta todo en una libreta.' },
        { l: 'Pagar por lo que sabe de él', d: 'Nada de fiestas: información. Valeria cobra caro.',
          fx: { cost: 0.6, heat: 8, story: ['terciopelo', 'clo_terc_3b', 1], sig: { chanchullo: 1.5 } },
          r: 'Valeria cuenta los billetes sin prisa, abre la caja fuerte y saca una libreta de tapas rojas. «Siéntate. Esto va para largo».' },
        { l: 'Levantarte e irte', fx: { heat: -2, story: ['terciopelo', 'fin'] },
          r: 'Valeria ni se levanta. «La puerta no se cierra. Se entorna», dice mientras sales.' }
      ] },
    { id: 'clo_terc_3', cat: 'club', tone: 'pos', who: 'c', manual: true,
      t: 'El consejo vota',
      b: 'El consejo vota si sigues. Ordóñez, el que pedía tu cabeza, pide la palabra: «Hay que darle tiempo al míster. Es un hombre de… de proyecto». Nadie sabe de dónde sale el cambio. Tú sí. Al salir, un mensaje: «¿Repetimos? Mi salón puede ser vuestro todos los jueves. V.».',
      now: { board: 6 },
      o: [
        { l: 'Que el salón sea del club', d: 'Un reservado fijo para los consejeros. Valeria se queda la libreta.',
          fx: { unlockFav: 'terciopelo', tapa: ['libreta', 1], sig: { chanchullo: 1 } },
          r: 'Desde hoy hay un reservado a nombre de {c} en el Terciopelo. Valeria guarda la libreta en la caja fuerte. «Por si acaso», dice. No dice por si acaso qué.' },
        { l: 'Una vez, y no más', fx: { heat: -3, story: ['terciopelo', 'fin'] },
          r: 'Le das las gracias y borras el número. Ordóñez sigue de tu lado. Hasta el siguiente mal resultado.' }
      ] },
    { id: 'clo_terc_3b', cat: 'club', tone: 'neu', who: 'c', manual: true,
      t: 'La libreta de tapas rojas',
      b: 'En la libreta de Valeria hay fechas, cantidades y el nombre de Ordóñez en muchas páginas: deudas de juego, y no pequeñas. «Con esto, en el consejo dirá lo que tú quieras. Pero acuérdate: esta libreta la escribo yo, y tengo más páginas».',
      o: [
        { l: 'Usarla en el consejo', d: 'Una fotocopia, encima de su carpeta, antes de votar.',
          fx: { board: 8, heat: 8, tapa: ['libreta', 2], story: ['terciopelo', 'fin'], sig: { chanchullo: 2, despota: 1 } },
          r: 'Ordóñez ve la fotocopia, se pone pálido y vota a tu favor. Desde entonces no te saluda en el palco. Valeria, en cambio, te saluda siempre.' },
        { l: 'Quemar la fotocopia', fx: { heat: -3, story: ['terciopelo', 'fin'] },
          r: 'La quemas en el cenicero del despacho. Valeria se ríe: «Tengo el original».' }
      ] }
  ];
  for (const e of V) D.events.push(e);
})();
