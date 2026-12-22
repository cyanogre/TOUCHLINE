# Rueda de prensa: te escuchan tres

## Por qué se rehízo

La versión de las cartas tenía cuatro fallos de base:

1. **La respuesta buena venía marcada.** Un corazón, una cruz o la palabra «encaja» decían qué carta tocar.
2. **Elegías una etiqueta y luego leías la frase.** No decidías qué decir, sino qué icono pulsar.
3. **No había dilema.** Una respuesta era buena o mala; casi nunca buena para uno y mala para otro.
4. **Había demasiadas piezas** (fichas, cartas de tono, de tema, comodines, remates) y no cabían en un móvil.

Ahora hablas para los periodistas, pero **te escuchan tres**, y cada uno quiere oír otra cosa. Lo que eliges son frases enteras.

## Las reglas

1. **Te escuchan tres:** quien manda en el vestuario, el presidente (Don Evaristo) y la grada (Rocío). Se ven sus caras y cómo van: furioso, molesto, a la espera, contento o encantado.
2. **Cada uno te pide una cosa antes de salir** (su **encargo**). Hay tres clases:

   | Encargo | Ejemplo | Cómo se cumple |
   |---|---|---|
   | Di algo | «Defiéndenos. Hoy nos hace falta.» | Mantienes una respuesta de ese tono |
   | No digas algo | «Nada de incendios.» | No mantienes ninguna de ese tono en toda la rueda |
   | No hagas algo | «No te calles ninguna.» / «Que no te pillen.» | No cortas / no te pillan |

   Los encargos salen de lo que ha pasado: con una derrota no te piden lo mismo que tras una goleada.
3. **Eliges leyendo.** Cada pregunta trae tres respuestas escritas enteras, de tonos distintos. El nombre del tono solo aparece cuando ya lo has usado alguna vez.
4. **El acta:** marcador, tiros, quién tuvo un mal día, si hubo polémica arbitral y la racha. Es lo que de verdad pasó, y lo que dices tiene que casar con ello (tabla más abajo).
5. **Te aprietan.** Ves cómo les ha sentado a los tres y el periodista insiste. Decides:

   | Qué haces | Qué pasa |
   |---|---|
   | **Mantenerlo** | Cuenta entero, cumple encargos y puede ir a portada. Si el periodista comprueba y no casa con el acta, **te pillan** |
   | **Matizar** | Cuenta la mitad. No cumple encargos, pero tampoco rompe los de «no digas» |
   | **Cortar** | No cuenta, y la sala se tensa |

6. **Cada tipo de periodista castiga una de las tres** (sale junto a su nombre):

   | Tipo | Qué hace |
   |---|---|
   | Serio | Comprueba los datos. Si lo que mantienes es verdad, además calma la sala |
   | Sensacionalista | Retuerce lo que matizas: mañana sale otra cosa, y el vestuario y la directiva lo notan |
   | Del rival | Comprueba los datos y, si cortas, dice que huyes |
   | De la casa | Te deja hablar, pero sus titulares hacen menos ruido |

   Quien te guarda rencor (le has cortado varias veces) también comprueba los datos. En cada rueda hay al menos uno que comprueba.
7. **La sala aguanta tres sustos.** Cortar o que te pillen suma uno; decir la verdad ante quien comprueba quita uno. Si llega al tope, **pierdes los papeles**: te levantas y te vas.
8. **Una vez por rueda, cuando te aprietan:**

   | Recurso | Qué hace |
   |---|---|
   | Pasar el micro | Remata quien te acompaña, según su carácter: el líder suma en el vestuario; el profesional calma la sala; el bromista cierra el tema con un chiste; el bocazas gana a la grada y enfada a la directiva; el tímido solo sirve si la pregunta va de él |
   | Tu muletilla | Cierra la pregunta sin tensar la sala. Tras una paliza, o si la soltaste la última vez, sale mal |

   Si vas solo no tienes a quién pasar el micro, pero la grada empieza un punto mejor contigo.
9. **Preguntas de postura** (sociedad, tu mote, tu carácter, tu vida privada): van aparte de las tres normales. Dices lo que piensas de una vez, nadie te aprieta, y ahí decides quién eres.
10. **Final.** Una estrella por cada uno que se va contento. Con dos o tres, ganas la rueda; con uno, sales airoso; con ninguno, la pierdes.
11. **La portada de mañana** es lo más gordo que hayas mantenido (una polémica hace más ruido que una explicación táctica). Si te pillaron o te retorcieron una frase, eso va delante. Si no mantienes nada, la escriben ellos.

## Las promesas

Si mantienes una respuesta ambiciosa y hay partido a la vista, queda como **promesa** para ese rival. Se cobra el día que se juega:

- **ganas:** la grada sube, Rocío te aprecia más y sale la noticia;
- **pierdes:** lo contrario, y la frase te persigue;
- **empatas:** no pasa nada.

En la siguiente rueda de prensa, la primera pregunta empieza recordándotela. A las tres semanas se olvida.

## Cuándo se sostiene lo que dices

Solo en las preguntas del partido. En las del club casi todo son opiniones y no te pueden pillar.

| Tono | Casa con el acta si… |
|---|---|
| Humilde | Siempre |
| Protectora | Nadie la lió (si defiendes a todo el equipo) |
| Exigente | No ganaste, o alguien la lió |
| Polémica | Hubo errores arbitrales en contra |
| Técnica | Tiraste tanto o más que ellos, o el cambio de dibujo no te costó perder |
| Ambiciosa | La racha acompaña |
| Humor | No perdiste |

En la previa solo se comprueba la racha.

## Los números

**Lo que oye cada uno** (`OYE` en `js/prensa.js`), de −2 a 2, cambia según el día: victoria, empate, derrota, paliza, preguntas del club o previa. Tras una victoria (vestuario / directiva / grada):

| Tono | Vestuario | Directiva | Grada |
|---|---|---|---|
| Humilde | 0 | +2 | 0 |
| Protectora | +2 | 0 | +1 |
| Exigente | −2 | +1 | −1 |
| Polémica | +1 | −2 | +1 |
| Técnica | +1 | +1 | 0 |
| Ambiciosa | +1 | −1 | +2 |
| Humor | +1 | −1 | +2 |

A eso se suma lo que esa frase concreta trae escrito (moral, directiva o afición).

**El ánimo final** de cada uno (`PT`): la suma de lo que ha oído, más 2 si cumpliste su encargo, más 1 si respetaste un «no digas», menos 1 si te lo dejaste sin hacer y menos 2 si lo rompiste. Con 3 o más se va contento; con −2 o menos, enfadado.

**El reparto** (`reparte`): antes de empezar se sortean encargos y respuestas hasta 48 veces (120 si hace falta) y se cuentan todas las maneras de jugar esa rueda. Se queda el reparto en el que contentar a los tres es posible, pero raro (alrededor del 0,4 % de las combinaciones), y en el que ninguna respuesta es la mejor para los tres a la vez.

Simulado con partidos de verdad (160 ruedas, 30 partidas por cada forma de jugar):

| Cómo juegas | Nadie contento | Uno | Dos | Los tres |
|---|---|---|---|---|
| Al azar | 58 % | 28 % | 8 % | 0-1 % |
| Mantener todo sin leer | 21 % | 44 % | 30 % | 5 % |
| Matizar todo | 87 % | 13 % | 0 % | 0 % |
| Leer encargos y acta | 0 % | 9 % | 59 % | 32 % |

El resto hasta el 100 % son las veces que se pierden los papeles (un 5 % al azar). Cortarlo todo acaba siempre así.

**Fuera de la sala:** quien se va contento o enfadado mueve lo suyo (moral de la plantilla ±1,5, confianza de la directiva ±1,5, afición ±0,4 %) y su relación contigo. Además, lo que mantienes hace el efecto que traía escrito; lo que matizas, la mitad.

## Tu personalidad se hace jugando

Lo que mantienes marca su tono en tu personalidad (`TL.Persona`); lo que matizas, menos; cortar te hace evasivo. Las preguntas de postura marcan lo que dices tal cual (por ejemplo, `soc:progre`). A cambio, los tonos que van contigo se te ocurren más a menudo y los que no, menos. Nada está prohibido.

## Habilidades del mánager (rama Medios)

| Habilidad | Efecto |
|---|---|
| Don de gentes | 1: la sala aguanta un susto más. 2: una respuesta más por pregunta. 3: nadie te guarda rencor |
| Portavoz | El jefe de prensa puede ir por ti, sin consecuencias |
| Rotación mediática | La misma persona te acompaña 2, 3 o 4 ruedas seguidas sin hartarse, y tienes una más donde elegir |
| Mente fría | 1: se ilumina el dato del acta que importa. 2: el primer corte no tensa. 3: la primera vez que te iban a pillar, rectificas |
| Discurso renovado | «Pensarlo mejor»: cambias las respuestas, una vez por nivel |
| Estrella mediática | Si sales con dos contentos o más, una marca paga por la imagen |
| Tu sello: Showman | Humor y ambición gustan más a la grada; la muletilla se hace famosa el doble |
| Tu sello: Muro de goma | Cortar no tensa la sala |
| Tu sello: Puño de hierro | Exigir sienta la mitad de mal en el vestuario |
| Tu sello: Familia | Pasas el micro dos veces |
| Tu sello: La causa | Las de sociedad, el doble de afición y nunca un mal titular |
| Tu sello: Encanto | Lo retorcido se desinfla más de la mitad de las veces |

## Pantalla

En el móvil todo cabe sin desplazar, de arriba abajo:

- **La sala:** el jefe de prensa, tú y quien te acompaña, con cara y moviendo la boca al hablar. Abajo a la izquierda, cuántos sustos lleva la sala.
- **Los tres:** cara, ánimo y encargo. Cuando dices algo, su hueco cambia a lo que sueltan, en verde o en rojo.
- **El acta.**
- **Quien pregunta:** cara, medio y lo que castiga. Si se anda por las ramas, el rodeo va en pequeño y la pregunta en grande.
- **Las respuestas**, y luego las tres maneras de aguantar el apretón.

En pantalla ancha, la sala y los tres van a la izquierda y la pregunta, a la derecha.

Los estilos están en `css/prensa.css` y los textos nuevos (encargos, reacciones, apretones, pilladas y promesas), en `data/game/prensa/oidos.js`.

## Ritmo y voces

- **Solo cuando el partido da que hablar** (más o menos uno de cada dos), y siempre en copa:
  - goleada (tres goles o más de diferencia);
  - polémica con los tuyos: una roja, un error arbitral o un gol anulado;
  - gol a partir del 85 que cambia el resultado (el empate o el de la victoria);
  - uno de los tres primeros enfrente, o un club con bastante más nombre;
  - una racha, al llegar a tres, cinco u ocho seguidas;
  - el estreno y el cierre de la liga.

  Tras los demás partidos no hay rueda de prensa, y no pasa nada por no ir.
- **Corta:** tres preguntas, cada una con su apretón, y a veces una más de postura, que se contesta de una vez.
- **Texto más rápido:** cada letra tarda 20 ms (antes 32) y las pausas de los puntos y las comas son más cortas. Un toque en el panel lo muestra entero.
- **Un solo sitio:** cada frase sale en el panel: la pregunta, tu respuesta y lo que dice quien te acompaña. En la sala solo hay bocadillos cuando alguien se arranca por su cuenta.
- **Voces:** las frases se escriben letra a letra con la voz de quien habla (animalés):
  - cada periodista tiene su tono, más agudo si es mujer;
  - tú tienes una voz grave;
  - el jugador o la jugadora que te acompaña tiene la suya.
- **Tocar el panel** termina de escribir la frase de golpe.
- **Sin reloj:** hay que leer, así que nadie te mete prisa.
- **Lo siguiente llega cuando pulsas.**
- **Primera rueda de prensa:** se ofrece desde el primer partido. El Profe la presenta sobre el resultado, señalando el botón de la sala, y dentro explica cada paso cuando toca. El botón de la interrogación repite lo del momento en que estés.

## Carisma: respuestas con voz propia

- **Fuera las coletillas.** Antes se pegaban al azar trozos delante y detrás de las preguntas y de las respuestas («A ver…», «Mira, te digo una cosa…»). Juntaban frases que no pegaban entre sí y se han quitado.
- **La base de siempre manda; el carisma la aliña.** Ya no hay una capa aparte que pise las respuestas de la base:
  - cada respuesta de `data/game/prensa/partido.js` lleva su estilo escrito (`cat`), así el tono y lo que dices casan siempre;
  - para cada respuesta se junta en una bolsa la frase de la base, sus variantes del banco antiguo (`TL_PRENSA`) y las frases de carisma de esa pregunta y ese estilo (`DB.carisma.q[id][estilo]`, en `data/game/prensa/carisma.js`); sale una sin repetir hasta agotar la bolsa;
  - si sale un tono que la pregunta no trae preparado, se usa la frase de carisma de esa pregunta y ese estilo; si no hay, una suelta del estilo (`DB.carisma.estilos`) que encaje con el tema (partido, árbitro, victoria, derrota…);
  - las 32 preguntas con carisma tienen frase para los ocho estilos, también la previa.
- **Cuando el tono no venía preparado en la pregunta**, la frase sale del carisma y también cuenta fuera de la sala:

  | Estilo | Efecto pequeño |
  |---|---|
  | Humilde | Directiva, un poco mejor |
  | Protectora | Vestuario, mejor |
  | Exigente | Vestuario, algo peor; directiva, algo mejor |
  | Polémica | Afición, algo mejor; directiva, peor. Si la pregunta es del árbitro, puede caer multa |
  | Técnica | Directiva, mejor |
  | Ambiciosa | Afición, algo mejor |
  | Humor | Afición, un poco mejor |
  | Evasiva | Nada |

  Con un jugador lesionado o un susto grave (`inj`, `bolt`), solo la Humilde y la Protectora suman, y poco.
- **Tono:** de directo de streamer, bruto, con tacos y con exageración, pero sin insultos a colectivos, sin nada sexual con jóvenes y sin bromas con lesiones graves (`bolt` e `inj` se quedan serias). La pregunta de la grada (`crowd`) va de incidentes (bengalas, un espontáneo): ningún estilo la celebra.
- **Género:** las frases llevan `{chavales}`, `{tios}`, `{jugadores}`, `{ellos}`, `{los}`, `{lo}`, `{Lo}`, `{o}` y `{huevos}`, que cambian según la partida (masculina o femenina).
- **Muletillas del mánager** reescritas con la misma voz («Aquí se viene llorado de casa», «A llorar a la llorería», «Este equipo tiene un aura que te cagas»…).

## Sin filtro

Un botón debajo de las respuestas para decir lo que nadie diría. No hace falta estar al límite, como con la salida de tono.

- **Un uso por rueda de prensa**, y solo si la sala no está ya al límite. Al tocarlo salen tres temas al azar:

  | Tema | Qué dices | Lo que pasa |
  |---|---|---|
  | Con unas copas de más | Que vienes de la comunión de tu sobrino y vas contentillo | Directiva −2 y algo de afición. Riesgo de patrocinador |
  | Paternalista | Condescendiente con la periodista o con las mujeres en el fútbol | Directiva −3, afición baja, posible multa y bastante riesgo de patrocinador |
  | Contra el rival | Que su afición se cree grande y grande es su deuda | Afición sube, directiva −1. En la previa, el rival se motiva |
  | Contra el árbitro | Que les dan el silbato en una tómbola | Afición sube, directiva −1,5 y posible multa |
  | Contra el palco | Que el presidente ficha lo que está de oferta | Directiva −5, afición sube |

- **En la sala:** nadie te aprieta y la portada es tuya. A cambio, el presidente se lo toma fatal, la sala se tensa y la noticia de lo que has dicho sale también en columna.
- **Fuera de la sala:** sale la noticia al día siguiente y queda en tu personalidad (copas → Juerguista; paternalista → Machirulo; el resto → Bocazas, Polemista o Chulo).
- **Los resultados mandan:** si vas ganando, lo que le resta a la directiva se queda en una cuarta parte y el riesgo de patrocinador baja a la mitad. Si vas perdiendo, todo pesa más. La sala lo dice al momento.

**La salida de tono** solo aparece con la sala al límite: cargas contra el presidente, tiras el micro o vas a por el árbitro. Se acaba la rueda de prensa, y puede costarte el puesto.

Ver también `docs/PERSONALIDAD.md`.
