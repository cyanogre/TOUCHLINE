# Las cloacas: la corrupción

Se puede ser corrupto, pero no desde el principio, no de golpe y nunca gratis. Las cloacas no vienen de serie y no se ven (ni en «Tu camino» ni como pestaña bloqueada) hasta que **te dejas untar**.

## La puerta: alguien te unta

A partir de la jornada 8 de la segunda temporada, alguien intenta untarte. Es un evento de la vida del club (`data/game/eventos-vida.js`, los `clo_unte_*`; los encola `knock` en `js/cloacas.js` cada semana mientras las cloacas sigan cerradas):

| Evento | Quién | Si te dejas | Si no |
|---|---|---|---|
| Un sobre en el coche | El agente de un suplente: dinero a cambio de que juegue | Dinero sin factura, una promesa de minutos y su moral | Devolverlo, o denunciarlo (directiva y prensa, pero el jugador se enfada) |
| Una comida con postre | Un constructor del palco: «entre amigos» | Dinero sin factura | Devolverlo, o contárselo al presidente (puede salir bien o mal) |
| Un sobre sin remite | Nadie sabe quién: dinero, un teléfono y la palabra «cloacas» | Dinero sin factura | Dejarlo en el cajón, o llevarlo a la policía |

- **Si te dejas** (`cloDoor: 'si'`), se abren las cloacas en el momento y el Profe lo presenta tras el siguiente partido.
- **Si dices que no** (`cloDoor: 'no'`), lo intenta otro unos tres meses después.
- **Si lo denuncias** (`cloDoor: 'denuncia'`), tardan el doble en volver. Los tres primeros intentos van en ese orden; luego, al azar.
- El del agente necesita un suplente de 30 años o menos; si no lo hay, viene el constructor.

El código está en `js/cloacas.js` y los textos, en `data/game/cloacas.js`. Se juega en **Club → Cloacas**.

## La pestaña

Todo se dice en palabras, sin porcentajes, y cada cosa enseña a la vez lo que ganas, lo que pagas y lo que arriesgas.

- **La introducción** (la primera vez, y cuando quieras desde «Cómo funciona»): el palco privado, con la cámara acercándose al sobre (`assets/carrera/cloacas.webp`, la misma escena de carrera que la firma o el ascenso). Debajo, «Lo que te ofrecen» y «Lo que te juegas», y los cuatro pasos de cómo funciona: haces un favor, sube la sospecha, a veces queda un cabo suelto, alguien abre un expediente. Se elige entre «Escuchar la oferta» y «Levantarse» (vuelves al resumen del club; el número sigue en el cajón). Los que ya habían hecho favores antes de este cambio también la ven una vez.
- **La sospecha**, arriba: la palabra y sus cinco rayas, y debajo lo que te puede pasar hoy: el riesgo de expediente (Ninguno por ahora · Bajo · Medio · Alto · Muy alto, sacado de la misma cuenta que lo abre), los cabos sueltos y cuándo se olvida el más viejo, las cosas tapadas, si tus resultados te cubren y en qué escalón estás. Y la escalera del veredicto, «Si te investigaran hoy», con el escalón que tocaría marcado y lo que costaría en una frase.
- **Los favores**: una fila por favor, con su viñeta (un cuadrante del atlas de `assets/carrera/cloacas/`), el precio, lo que ganas y dos etiquetas: cuánto sube la sospecha (sube poco · bastante · mucho · se dispara) y cada cuánto deja un cabo suelto (rara vez · a veces · a menudo · muy a menudo). Si ahora no se puede, la fila lo dice. El escalón siguiente solo enseña los nombres.
- **La hoja de un favor**: la ilustración entera, la historia, «Ganas» y «Pagas» (el dinero sin factura, lo que pierdes y la fama que te ganas), y «Lo que arriesgas» con lo que cambiaría: de qué palabra a qué palabra pasa la sospecha, qué veredicto saldría con un cabo suelto más, cómo queda el riesgo de expediente y si podría salir en las noticias. Al hacerlo, la misma hoja cuenta lo que ha pasado: la frase, la sospecha nueva, si has dejado un cabo suelto, el escándalo y si bajas de escalón.
- **El expediente**, el primero cuando lo hay: quién te investiga, cuándo llega el veredicto, la escalera con lo que saldría hoy y las cuatro jugadas. Cada jugada abre su hoja con «Así quedaría» (y en la trituradora, si sale bien y si te pillan) antes de elegirla.

## Favores: se baja poco a poco, y solo si te lo ofrecen

Nadie se levanta un día y amaña un partido. Los favores van por **escalones**, y bajar no se compra a base de favores. Hacen falta tres cosas:

1. **Que te conozcan.** Cada favor y cada contacto (en los eventos) cuentan. La columna «Desde» dice cuántos hacen falta.
2. **Tiempo.** Como poco, seis semanas desde que entraste o desde el último escalón.
3. **Que alguien te lo ofrezca, y aceptar.** Llega como evento (`clo_baja_2`, `clo_baja_3`, `clo_baja_4`): un número oculto, unas gafas de sol en el aparcamiento, una cena en un yate. Si dices que no, te lo vuelven a ofrecer entre seis y diez semanas después (y baja un poco la sospecha).

Hacer muchos favores seguidos solo sirve para que te conozcan antes: al llegar a la cifra, la hoja del favor lo dice («Ya te conocen en ciertos sitios. Alguien te llamará»), pero el escalón no baja hasta que llega la oferta y la aceptas.

El escalón se guarda en `S.clo.lv` (y cuándo bajaste, en `lvAt`). Las partidas de antes lo sacan de los favores hechos, como se hacía hasta ahora, así que nadie sube ni baja al actualizar.

La pestaña se lee de arriba abajo, como una escalera: arriba la picaresca, y cuanto más bajas, más hondo. El escalón siguiente se ve cerrado, con sus favores en gris y en qué punto estás: «te falta poco (o bastante) para que te conozcan», «ya te conocen: alguien te lo ofrecerá dentro de un tiempo», «cualquier día» o «dijiste que no: volverán más adelante». Los de más abajo no se ven.

| Escalón | Desde | Favores | Lo que ganas |
|---|---|---|---|
| **La picaresca** | El principio | El campo, a tu manera (hierba alta y sin agua caliente para el visitante; solo en casa) | El rival, algo incómodo |
| | | Un jamón al delegado | Un contacto en la federación |
| | | Palco para el concejal | Un contacto y algo de directiva |
| | | Un romance de portada | Tirón comercial; la prensa seria, peor |
| **Los sobres** | Tres favores | Un topo en su vestuario | Su once exacto |
| | | Untar a un periodista | La sala de prensa te trata mejor |
| | | Pagar en negro | Moral de la plantilla |
| | | Una fiesta en el chalet | Moral, pero el lunes sin piernas |
| | | Maquillar las cuentas | Confianza de la directiva |
| **Los de arriba** | Siete | Un detalle con el árbitro | Tu equipo, algo mejor |
| | | Un amigo en el comité | Le quitan la sanción a un jugador |
| | | Noche en el burdel | Tres contactos de golpe (y empieza «La dueña del Terciopelo») |
| | | Un jueves en el Terciopelo (solo con historia) | Mucha directiva |
| **Las cloacas de verdad** | Doce | Pacto entre caballeros | El rival, a medio gas |
| | | El pelotazo | Mucho dinero (una vez por temporada) |
| | | El fondo del yate | Dinero y directiva (una vez por temporada) |
| | | Apostar contra ti | Mucho dinero, y tu equipo a medio gas (una vez por temporada) |

Al aceptar un escalón, el Profe dice lo suyo una vez por escalón. Lo de la noche (fiesta, alterne, fondo, apuestas) espanta a las marcas si te pillan. El dinero del fondo se apunta como «Dinero de un fondo» y el de las apuestas, como «Ingresos sin explicar».

- Cada favor tiene su espera antes de repetirlo, dicha en palabras («otra vez la semana que viene»).
- Con un expediente abierto, todo sube el doble de sospecha y deja más cabos sueltos.
- Con la sospecha alta, un cabo suelto puede saltar a las noticias en el momento: escándalo, directiva y más sospecha.

## Historias: lo que no se compra

Algunos favores no están a la venta: te los tienen que ofrecer. Empiezan con otro favor y siguen con eventos encadenados (en `data/game/eventos-vida.js`, marcados `manual`: no salen solos, los encola `js/cloacas.js` cada semana). Si sigues el hilo hasta el final, se abre el favor. En la pestaña, el favor se ve cerrado con su pista en palabras, y arriba sale «Una historia» mientras está en marcha.

**La dueña del Terciopelo** (la directiva, con el burdel):

1. **Una tarjeta de terciopelo.** Una semana después de la primera noche en el burdel, Valeria, la dueña, te deja una tarjeta: Ordóñez, el vicepresidente que pide tu cabeza en cada consejo, va los jueves. Puedes llamarla, contárselo al presidente (a cara o cruz: te lo agradece o te pregunta de qué conoces a la dueña de un burdel) o romper la tarjeta.
2. **Los jueves de Ordóñez.** En su despacho, Valeria te propone invitarle tú. O venderte lo que sabe de él. O te levantas y te vas.
3. Según lo que hayas elegido:
   - **El consejo vota** (si le invitaste): Ordóñez cambia de bando y la directiva sube. Valeria ofrece su salón todos los jueves: si aceptas, se abre «Un jueves en el Terciopelo», el favor que sube mucho la directiva, y su libreta queda enterrada en las cloacas (puede salir). Si no, una vez y no más.
   - **La libreta de tapas rojas** (si pagaste por información): las deudas de juego de Ordóñez. Usarla en el consejo sube mucho la directiva de golpe, pero deja enterrada una bomba gorda: si sale, abre expediente. O quemas la fotocopia.

Decir que no cierra la historia esa temporada. Si vuelves al burdel otra temporada, Valeria puede volver a llamar.

## Sospecha y cabos sueltos

- **Sospecha:** Nadie mira · Rumores · Te huelen · Te siguen la pista · Te tienen cercado. Baja sola cada semana, y más deprisa si llevas un tiempo quieto.
- **Cabos sueltos:** las pruebas que vas dejando. Se olvidan a las treinta semanas.

## El expediente

Con mucha sospecha o varios cabos sueltos, alguien abre una investigación: el comité de integridad, la comisión antifraude, una jueza de instrucción o el Consejo Superior de Deportes. Sale en las noticias, en el buzón, en «Antes de jugar» y en la fila de avisos de Inicio («Expediente»).

Hay tres semanas hasta el veredicto, y una sola jugada:

| Jugada | Qué hace |
|---|---|
| Un bufete caro | Cuesta dinero. El castigo baja dos escalones |
| Cabeza de turco | El director financiero carga con todo: dos pruebas menos, pero el vestuario y la directiva lo ven feo |
| La trituradora | Gratis y a todo o nada: o desaparecen todas las pruebas, o te pillan, y entonces hay más pruebas y obstrucción |
| Confesar | Multa segura y se acaba ya: la sospecha vuelve a cero |

## El veredicto

| Pruebas | Veredicto |
|---|---|
| Ninguna | Archivado. La sospecha baja mucho |
| Una o dos | Multa |
| Tres o cuatro | Multa y tres puntos menos |
| Cinco o más | Inhabilitación: el club te despide. Si vas ganando y la directiva aún confía en ti (45 o más), te protege: seis puntos menos y una multa enorme, pero sigues |

**Los resultados tapan a medias.** Ganando, lo que te quita la directiva se queda en la mitad («Ganas, y en el palco miran hacia otro lado»). Perdiendo, un 50 % más («Sin resultados, nadie te tapa»).

## La vida fuera del campo: grises

Los eventos de `data/game/eventos-vida.js` traen lo que rodea al fútbol de verdad. Casi nunca hay una opción limpia del todo: entre lo correcto y lo sucio hay grises, y la gente no es buena ni mala.

| Evento | De qué va | Opciones (la última, solo si ya estás en ese escalón) |
|---|---|---|
| Un positivo en casa | Un análisis del club da positivo por cocaína («en la boda de un primo») | Contarlo y pagarle un tratamiento · tratamiento sin comunicado («gastroenteritis»; a veces se sabe) · apartarle y venderle · **taparlo** (los de arriba) |
| La fiesta de un jugador | Modelos, acompañantes de pago, un mago que nadie contrató; un paparazzi pide dinero | Contarlo tú primero · cambiar las fotos por una exclusiva · defenderle · **pagar al paparazzi** (la picaresca) |
| Una estrella de cine en el palco | Tirón comercial contra lo que piensa la prensa seria | Foto contigo · sin foto · que compre entrada |
| Invitación a un yate | Un agente con causas abiertas (desde los sobres) | Contactos y sospecha · solo comer · decir que no |
| La tarjeta del club, en un club de alterne | Un directivo y una «reunión de trabajo» de cuatro horas | Al consejo · que lo devuelva y te deba una · filtrarlo · **borrar los cargos** (los sobres) |
| Una denuncia de acoso | Una empleada (o una jugadora del filial) denuncia a un miembro del cuerpo técnico | Apartarle y acompañarla ante la justicia · investigación interna · **acuerdo de confidencialidad** (solo en las cloacas de verdad) |
| El benefactor | Un constructor de dudosa fama quiere pagar la planta del hospital infantil a cambio de una placa enorme | Con placa · sin placa (a veces se ofende) · rechazarlo, y los niños se quedan sin planta |
| Paco, el utillero | Lleva años robando balones para los chavales de su barrio | Hacer la vista gorda · que el club done el material · a la calle |
| La planta de oncología infantil | El hospital invita al club; el patrocinador ya tiene las gorras | Con cámaras · sin cámaras (y a veces se sabe igual) · los canteranos · no ir |
| La fundación pide ayuda | Un programa de fútbol para chavales de barrio | Dinero del club · partido benéfico · **que lo pague un «amigo»** (la picaresca) · no |

**Taparlo** no borra nada: lo deja **enterrado**. En Club → Cloacas se ve cuántas cosas tapadas hay. Cada semana, lo tapado puede salir; con sospecha media, sale más o menos una de cada dos antes de que se olvide, y antes cuanta más sospecha haya. Si sale: noticia, directiva, afición, sala de prensa y patrocinadores en contra, más sospecha y un cabo suelto. Lo más grave (tapar una denuncia de acoso) abre expediente en el acto.

**Las buenas obras** contentan a los patrocinadores, a la afición y a la prensa, y bajan la sospecha. Tampoco son puras: hacerlo con cámaras renta más y queda más feo.

## Tu imagen

- Los favores alimentan una personalidad nueva, el **Chanchullero** (Don Sobres, el del Maletín, Míster Caja B), con su mote, su noticia, su mensaje del Profe y tres capítulos en rueda de prensa. Ver `docs/PERSONALIDAD.md`.
- En **Panel → Cómo te ven**, la calle dice «Huele a sobre» con mucha sospecha, y «Bajo sospecha» con un expediente abierto.
- El Profe no lo aprueba: lo dice la primera vez y cuando la sospecha se dispara.

## Límites

Humor de despacho y de tertulia. Nada de instrucciones reales, nada de insultos a colectivos, nada explícito. Lo sucio se paga.

Lo grave no es un chiste. El acoso se trata en serio: la opción corrupta es taparlo, nunca hacerlo, y es la que más caro sale si se sabe. Con las drogas igual: se puede ayudar, castigar o esconder, y esconder se paga.
