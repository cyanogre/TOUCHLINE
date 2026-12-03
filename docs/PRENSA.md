# Rueda de prensa: equilibrio del minijuego de cartas

## Lo que fallaba (medido)

Simulación de 20.000 ruedas de prensa con el sistema anterior (`scratchpad`, réplica de `js/prensa.js`):

| Forma de jugar | Éxito | 3 estrellas | Se queda en blanco |
|---|---|---|---|
| Al azar | 48 % | 17 % | 38 % |
| Siempre la carta con ♥ | 78 % | 72 % | 23 % |
| ♥ y además mirando el objetivo | 87 % | 79 % | 22 % |

- **No había decisión.** Bastaba con tocar la carta marcada con ♥: tres de cada cuatro ruedas acababan con tres estrellas.
- **La mano la decidía la pregunta, no tú.** Cada pregunta traía de dos a tres estilos al azar. La Técnica, que es lo que más gusta al periodista serio, solo salía en el 6 % de las preguntas; la Polémica, en el 20 %.
- **La «cabeza» castigaba sin avisar.** Como no sabías qué cartas vendrían, no podías ahorrar. Una de cada cuatro ruedas te quedabas en blanco aunque jugaras bien.
- **Había factores ocultos.** La calidad de cada respuesta (`g`) y los gustos de ±1 de cada periodista contaban, pero no se veían.
- **El objetivo era trivial.** Se cumplía en el 65 % de las ruedas jugando al azar.

## Sistema nuevo: una mano para toda la rueda de prensa

1. **Cinco cartas de estilo** para toda la rueda: Humilde, Protectora, Exigente, Polémica, Técnica, Ambiciosa o Humor.
   - Se reparten al entrar.
   - Al menos una ayuda de verdad al objetivo de la semana.
   - No se roba más.
2. **Las cartas se gastan.** Cada carta tiene tres puntos de fuerza y pierde uno al jugarla.
   - Con ●●● está **fresca**: rinde entera.
   - Con ●● está **floja**: un grado peor y menos efecto en los públicos.
   - Con ● está **gastada**: dos grados peor y casi sin efecto.
   - Cuando llega a cero, se va de la mano.
3. **🤐 Evasiva siempre está** y no se gasta, pero nunca pasa de «Regular» y al sensacionalista le sienta mal. Es la salida cuando no te queda nada bueno.
4. **Cómo sale una respuesta.** Solo cuentan cosas que se ven en la carta:
   - si al periodista le encanta (♥), le da igual o no lo soporta (✕);
   - lo gastada que está;
   - si «viene a por ti», que lo empeora todo un grado.

   | Carta | Fresca | Floja | Gastada |
   |---|---|---|---|
   | ♥ | ¡Redonda! | Bien | Regular |
   | Sin marca | Regular | Mal | Desastre |
   | ✕ | Mal | Desastre | Desastre |
5. **Cada tipo de periodista tiene dos estilos que le encantan y dos que no soporta**, y cada estilo encanta a alguien:

   | Periodista | Le encanta | No soporta |
   |---|---|---|
   | Serio | Técnica, Humilde | Polémica, Humor |
   | De la casa | Protectora, Ambiciosa | Exigente, Técnica |
   | Sensacionalista | Polémica, Humor | Humilde, Evasiva |
   | Del rival | Humilde, Exigente | Ambiciosa, Protectora |
6. **Ves quién pregunta después.** Esa es la gestión: ¿gastas ya tu ♥ o la guardas para el siguiente?
7. **Objetivo de la semana (directiva, afición o vestuario).**
   - Cada carta lo sube mucho (▲▲), algo (▲) o lo baja (▼).
   - Hacen falta unas tres jugadas buenas para llenar la barra, así que a veces toca jugar para el objetivo y no para el periodista.
8. **Repreguntas.** Polémica, Exigente, Evasiva, Ambiciosa y Humor dan cuerda: a veces el mismo periodista repregunta, y eso te gasta más la mano.
9. **La sala** empieza más caliente tras una derrota (y algo tras un empate). A la tercera mala te echas a perder.
10. **Memoria entre semanas.** Si abusas de un estilo una semana tras otra, llega «flojo» a la siguiente rueda de prensa. Hay que rotar.
11. **Cartas de un solo uso, que no se gastan:**
    - el comodín del acompañante;
    - tu muletilla;
    - la frase propia;
    - la salida de tono, que solo aparece con la sala ardiendo.
12. **Estrellas:**
    - objetivo cumplido;
    - sala tranquila al final;
    - racha de dos buenas seguidas.

## Números del sistema nuevo (6.000 ruedas por forma de jugar)

Ojo: estos números se sacaron cuando la rueda tenía cuatro o cinco preguntas. Ahora tiene tres.

| Forma de jugar | Éxito | 3 estrellas | Te levantas y te vas |
|---|---|---|---|
| Al azar | 11 % | 2 % | 9 % |
| Siempre la carta con ♥ | 48 % | 47 % | 0 % |
| Planificando dos preguntas por delante | 91 % | 67 % | 0 % |

Seguir los corazones ya no basta: hay que mirar el objetivo y guardar cartas. Quien planifica casi siempre gana.

Valores elegidos:

| Valor | Cantidad |
|---|---|
| Preguntas | 4 (más la de sociedad o personalidad, si toca) |
| Mano | 5 cartas |
| Fuerza por carta | 3 puntos |
| Objetivo | 5 |
| Repregunta tras un estilo que da cuerda | 40 % |
| Sala al empezar | 25 (victoria), 40 (empate), 55 (derrota) |
| Sala tranquila | por debajo de 40 |

## Habilidades del mánager (rama Medios)

| Habilidad | Antes | Ahora |
|---|---|---|
| Don de gentes | Más cabeza y más tiempo | Más tiempo y, desde el nivel 2, una carta más en la mano |
| Mente fría | Repetir el mismo estilo agota menos | Las cartas llegan menos vistas a la rueda de prensa (niveles 1 y 3) y aguantan un uso más (nivel 2) |
| Discurso renovado | — | Sin cambios: la prensa olvida antes tus estilos de siempre |
| Tu sello: Showman | — | Humor y Ambiciosa con un punto más de fuerza |

## Pantalla: solo lo justo

- **Arriba:**
  - objetivo de la semana (icono y barra);
  - sala (barra);
  - pregunta n de m;
  - 🔥 si vas en racha.

  Se quitan la cabeza y los otros tres públicos, que se ven al final, en la portada.
- **Pregunta:**
  - quién pregunta, con lo que le encanta y lo que no soporta;
  - la pregunta;
  - en pequeño, quién viene después.
- **Carta:**
  - icono y nombre del estilo;
  - puntos de fuerza;
  - sello ♥ o ✕;
  - flecha del objetivo.

  Se quitan los cuatro iconos de públicos, los subtítulos y las cartas bloqueadas.

## Ritmo y voces

- **Solo cuando el partido da que hablar** (más o menos uno de cada dos), y siempre en copa:
  - goleada (tres goles o más de diferencia);
  - polémica con los tuyos: una roja, un error arbitral o un gol anulado;
  - gol a partir del 85 que cambia el resultado (el empate o el de la victoria);
  - uno de los tres primeros enfrente, o un club con bastante más nombre;
  - una racha, al llegar a tres, cinco u ocho seguidas;
  - el estreno y el cierre de la liga.

  Tras los demás partidos no hay rueda de prensa, y no pasa nada por no ir.
- **Más corta:** tres preguntas (la de tu personalidad o la de sociedad entra en lugar de una), tres en la previa, como mucho una repregunta y menos titulares retorcidos. Para convencer bastan dos buenas respuestas seguidas.
- **Texto más rápido:** cada letra tarda 20 ms (antes 32) y las pausas de los puntos y las comas son más cortas. Un toque en el panel lo muestra entero.
- **Un solo sitio:** cada frase sale debajo de la pregunta, en el panel. Esto vale para la pregunta del periodista, tu respuesta y lo que dice tu acompañante. El bocadillo de la escena ya no repite el texto.
- **Voces:** las frases se escriben letra a letra con la voz de quien habla (animalés):
  - cada periodista tiene su tono, más agudo si es mujer;
  - tú tienes una voz grave;
  - el jugador o la jugadora que te acompaña tiene la suya.
- **Tocar el panel** termina de escribir la frase de golpe.
- **El reloj** de respuesta empieza cuando la pregunta acaba de escribirse.
- **Lo siguiente llega cuando pulsas:** la siguiente pregunta, el titular retorcido, la repregunta o el final. Ya no pasa solo a los dos segundos.
- **Primera rueda de prensa:** se ofrece desde el primer partido. El Profe la presenta sobre el resultado, señalando el botón de la sala.

## Carisma: respuestas con voz propia

- **Fuera las coletillas.** Antes se pegaban al azar trozos delante y detrás de las preguntas y de las respuestas («A ver…», «Mira, te digo una cosa…»). Juntaban frases que no pegaban entre sí y se han quitado.
- **La base de siempre manda; el carisma la aliña.** Ya no hay una capa aparte que pise las respuestas de la base:
  - cada respuesta de `data/game/prensa/partido.js` lleva su estilo escrito (`cat`), así la carta que juegas y lo que dices casan siempre (antes se adivinaba por el texto y a veces fallaba: «Día random» salía como Protectora);
  - para cada respuesta se junta en una bolsa la frase de la base, sus variantes del banco antiguo (`TL_PRENSA`) y las frases de carisma de esa pregunta y ese estilo (`DB.carisma.q[id][estilo]`, en `data/game/prensa/carisma.js`); sale una sin repetir hasta agotar la bolsa;
  - si juegas un estilo que la pregunta no trae preparado, se usa la frase de carisma de esa pregunta y ese estilo; si no hay, una suelta del estilo (`DB.carisma.estilos`) que encaje con el tema (partido, árbitro, victoria, derrota…);
  - las 32 preguntas con carisma tienen frase para los ocho estilos, también la previa.
- **Cuando juegas un estilo que la pregunta no traía preparado**, la frase sale del carisma y el estilo también cuenta fuera de la sala:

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

Una ficha naranja, debajo de la mano, para decir lo que nadie diría. Sale más a menudo que la salida de tono: no hace falta que la sala arda.

- **Un uso por rueda de prensa.** Al tocarla salen tres cartas con temas al azar:

  | Tema | Qué dices | Lo que pasa |
  |---|---|---|
  | Con unas copas de más | Que vienes de la comunión de tu sobrino y vas contentillo | Directiva −2 y algo de afición. Riesgo de patrocinador |
  | Paternalista | Condescendiente con la periodista o con las mujeres en el fútbol | Directiva −3, afición baja, posible multa y bastante riesgo de patrocinador |
  | Contra el rival | Que su afición se cree grande y grande es su deuda | Afición sube, directiva −1. En la previa, el rival se motiva |
  | Contra el árbitro | Que les dan el silbato en una tómbola | Afición sube, directiva −1,5 y posible multa |
  | Contra el palco | Que el presidente ficha lo que está de oferta | Directiva −5, afición sube |

- **Quién la quiere:** a los sensacionalistas les encanta. A los serios no; a los de la casa, según el tema (contra el rival les gusta); a los del rival, según el tema.
- **Fuera de la sala:** sube la temperatura, sale la noticia al día siguiente y queda en tu personalidad (copas → Juerguista; paternalista → Machirulo; el resto → Bocazas, Polemista o Chulo).
- **Los resultados mandan:** si vas ganando, lo que le resta a la directiva se queda en una cuarta parte y el riesgo de patrocinador baja a la mitad. Si vas perdiendo, todo pesa más. La sala lo dice al momento.

Ver también `docs/PERSONALIDAD.md`.
