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

## Tu imagen

- Los favores alimentan una personalidad nueva, el **Chanchullero** (Don Sobres, el del Maletín, Míster Caja B), con su mote, su noticia, su mensaje del Profe y tres capítulos en rueda de prensa. Ver `docs/PERSONALIDAD.md`.
- En **Panel → Cómo te ven**, la calle dice «Huele a sobre» con mucha sospecha, y «Bajo sospecha» con un expediente abierto.
- El Profe no lo aprueba: lo dice la primera vez y cuando la sospecha se dispara.

## Límites

Humor de despacho y de tertulia. Nada de instrucciones reales, nada de insultos a colectivos. Lo sucio se paga.
