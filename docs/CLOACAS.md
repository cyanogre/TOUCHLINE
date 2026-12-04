# Las cloacas: la corrupción

Se puede ser corrupto, pero no desde el principio y nunca gratis. Las cloacas llegan en la segunda temporada, a partir de la jornada 8, con un sobre sin remite. Hasta entonces no se ven: ni en «Tu camino» ni como pestaña bloqueada.

El código está en `js/cloacas.js` y los textos, en `data/game/cloacas.js`. Se juega en **Club → Cloacas**.

## Favores

Cada favor cuesta dinero (una parte de la masa salarial semanal), sube la **sospecha** y a veces deja un **cabo suelto**. Cuantos más haces, más **contactos** tienes, y con más contactos se abren favores más gordos.

| Contactos | Desde | Favor | Lo que ganas | Riesgo |
|---|---|---|---|---|
| Pocos | El principio | Un topo en su vestuario | Su once exacto (lo ves en el Panel) | Bajo |
| | | Untar a un periodista | La sala de prensa te trata mejor | Medio |
| | | Maquillar las cuentas | Confianza de la directiva (gratis) | Alto |
| | | Pagar en negro | Moral de la plantilla | Medio |
| Algunos | Tres favores | Un detalle con el árbitro | Tu equipo, algo mejor el próximo partido | Medio |
| | | Un amigo en el comité | Le quitan la sanción a un jugador tuyo | Medio |
| Muchos | Seis favores | Pacto entre caballeros | El próximo rival sale a medio gas | Alto |
| | | El pelotazo | Mucho dinero en caja (una vez por temporada) | Muy alto |

Los favores se reparten en dos tarjetas: **Los despachos** (los de la tabla) y **La noche y el lujo**, lo que en el fútbol de verdad pasa fuera de los despachos:

| Contactos | Favor | Lo que ganas | Lo que cuesta |
|---|---|---|---|
| Pocos | Un romance de portada | Tirón comercial y afición | La prensa seria te mira peor |
| | Una fiesta en el chalet | Moral de la plantilla | El lunes, sin piernas (forma del equipo) |
| Algunos | Noche de alterne | Tres contactos de golpe | Sospecha alta y, si sale, las marcas se van |
| Muchos | El fondo del yate | Dinero en caja y la directiva contenta (una vez por temporada) | Sospecha muy alta |

Si te pillan en uno de la noche, además del escándalo de siempre se enfadan los patrocinadores (pueden recortar o romper el contrato). El dinero del fondo se apunta en las cuentas como «Dinero de un fondo».

- Cada favor tiene su espera antes de repetirlo, dicha en palabras («otra vez la semana que viene»).
- Con un expediente abierto, todo sube el doble de sospecha y deja más cabos sueltos.
- Con la sospecha alta, un cabo suelto puede saltar a las noticias en el momento: escándalo, directiva y más sospecha.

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

## La vida fuera del campo

Los eventos de `data/game/eventos-vida.js` traen al día a día lo que rodea al fútbol de verdad, con su cara mala y su cara buena:

| Evento | De qué va | Opciones |
|---|---|---|
| Un positivo en casa | Un análisis del club da positivo por cocaína | Contarlo y pagarle un tratamiento · apartarle y venderle · multa y una semana en la grada · taparlo |
| La fiesta de un jugador | Modelos, acompañantes de pago y algo más que champán; un paparazzi pide dinero | Contarlo tú primero · que salgan, y multa · defenderle · pagar al paparazzi |
| Una estrella de cine en el palco | Tirón comercial contra lo que piensa la prensa seria | Foto contigo · sin foto · que compre entrada |
| Invitación a un yate | Un agente con causas abiertas (solo si ya conoces las cloacas) | Contactos y sospecha · solo comer · decir que no |
| La tarjeta del club, en un club de alterne | Un directivo y una «reunión de trabajo» de cuatro horas | Al consejo · que lo devuelva · filtrarlo · borrar los cargos |
| Una denuncia de acoso | Una empleada (o una jugadora del filial) denuncia a un miembro del cuerpo técnico | Apartarle y acompañarla ante la justicia · investigación interna · acuerdo de confidencialidad |
| La planta de oncología infantil | El hospital invita al club | Con cámaras · sin cámaras (y a veces se sabe igual) · los canteranos · no ir |
| La fundación pide ayuda | Un programa de fútbol para chavales de barrio | Dinero del club · partido benéfico · que lo pongan los jugadores · no |

**Taparlo** solo aparece si ya conoces las cloacas. No borra nada: lo deja **enterrado**. En Club → Cloacas se ve cuántas cosas tapadas hay. Cada semana, lo tapado puede salir; con sospecha media, sale más o menos una de cada dos antes de que se olvide (unas ochenta semanas del reloj interno), y antes cuanta más sospecha haya. Si sale: noticia, directiva, afición, sala de prensa y patrocinadores en contra, más sospecha y un cabo suelto. Lo más grave (tapar una denuncia de acoso) abre expediente en el acto.

**Las buenas obras** (el hospital, la fundación, tratar bien una denuncia) contentan a los patrocinadores, a la afición y a la prensa, y bajan la sospecha.

## Tu imagen

- Los favores alimentan una personalidad nueva, el **Chanchullero** (Don Sobres, el del Maletín, Míster Caja B), con su mote, su noticia, su mensaje del Profe y tres capítulos en rueda de prensa. Ver `docs/PERSONALIDAD.md`.
- En **Panel → Cómo te ven**, la calle dice «Huele a sobre» con mucha sospecha, y «Bajo sospecha» con un expediente abierto.
- El Profe no lo aprueba: lo dice la primera vez y cuando la sospecha se dispara.

## Límites

Humor de despacho y de tertulia. Nada de instrucciones reales, nada de insultos a colectivos, nada explícito. Lo sucio se paga.

Lo grave no es un chiste. El acoso se trata en serio: la opción corrupta es taparlo, nunca hacerlo, y es la que más caro sale si se sabe. Con las drogas igual: se puede ayudar, castigar o esconder, y esconder se paga.
