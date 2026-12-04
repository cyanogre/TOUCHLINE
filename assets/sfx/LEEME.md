# Efectos de sonido

Cada carpeta es un efecto del juego. Mete dentro los MP3 numerados seguidos: `1.mp3`, `2.mp3`, `3.mp3`… (hasta 8).

- **Variantes:** el juego elige uno al azar y nunca repite el anterior. Cuantas más variantes, menos repetitivo.
- **Volumen:** se iguala solo. Da igual lo alto que lo exportes de ElevenLabs.
- **Carpeta vacía:** suena el efecto sintetizado de siempre. No pasa nada si falta alguna.
- **Carpeta con archivos:** se descargan al abrir la página (primero los de los menús). Si pulsas algo antes de que lleguen, el juego espera a tu grabación (hasta 3 s) en vez de tocar el sintetizado.
- **Numeración:** tiene que ser seguida. Si hay `1.mp3` y `3.mp3` pero no `2.mp3`, solo se usa el `1`.
- **Archivos nuevos:** se oyen la siguiente vez que abras el juego.

En ElevenLabs (Sound Effects), los textos en inglés funcionan mejor. Abajo tienes una idea de texto para cada carpeta. Genera varias tomas y quédate con 3 o 4 por carpeta.

## Partido

| Carpeta | Cuándo suena | Duración | Idea de texto para ElevenLabs |
|---|---|---|---|
| `gol` | Gol de tu equipo | 4-6 s | Football stadium crowd erupting after a home goal, huge roar and cheering |
| `gol-rival` | Gol del rival | 3-4 s | Small group of away fans cheering far away in a big stadium while the home crowd groans |
| `ocasion` | Ocasión clara o parada | 1-2 s | Stadium crowd "ooooh" reaction to a near miss |
| `palo` | Balón al palo | 1-2 s | Soccer ball hitting the metal goal post, loud clang, outdoor stadium |
| `parada` | Paradón del portero | 2-3 s | Stadium crowd applauding a great goalkeeper save |
| `chut` | Disparo o pase fuerte | <1 s | Close soccer ball kick, single thud, outdoors |
| `red` | El balón entra en la red | 1 s | Soccer ball hitting the back of the goal net, net rustle |
| `pitido` | Falta, fuera de juego, tarjeta… | <1 s | Single short referee whistle blow |
| `pitido-final` | Descanso y final | 2-3 s | Referee blowing a long whistle three times for full time in a stadium |
| `tarjeta` | Tarjeta | 1-2 s | Stadium crowd reacting angrily to a referee decision, whistles and shouts |
| `abucheo` | Abucheos (roja, polémica…) | 2-3 s | Football stadium crowd booing loudly |
| `lamento` | Ocasión fallada, derrota | 1-2 s | Stadium crowd groaning in disappointment |
| `aplausos` | Aplausos de la grada | 3-4 s | Football stadium crowd applause, clapping |
| `silbidos` | Silbidos de la afición al celebrar | 2-3 s | Football fans whistling loudly with fingers in a stadium, celebration |
| `ovacion` | Victoria, ascenso | 4-6 s | Standing ovation in a football stadium, cheering, applause and whistles |
| `canticos` | Cánticos de la grada durante el partido | 5-10 s | Football fans singing a chant together in a stadium, "oh oh oh oh", crowd choir |
| `ambiente` | Rumor de fondo de la grada (en bucle) | 20-30 s | Football stadium crowd ambience, murmurs and distant shouts, loopable |

Para `canticos`, prueba varias melodías: «la la la la», «oh oh oh», palmas rítmicas con «¡eh!», un «olé» lento…

## Menús y club

| Carpeta | Cuándo suena | Duración | Idea de texto para ElevenLabs |
|---|---|---|---|
| `boton` | Pulsar un botón | <0,2 s | Soft short UI button click |
| `atras` | Cerrar o volver | <0,2 s | Soft short UI back swoosh |
| `seleccion` | Elegir una pestaña o filtro | <0,2 s | Tiny UI tick, selection |
| `exito` | Algo sale bien | <1 s | Short positive UI chime |
| `error` | Algo no se puede hacer | <1 s | Short soft error buzz, UI |
| `dinero` | Ingresos, ventas | <1 s | Coins and cash register ding |
| `nivel` | Subes de nivel como mánager | 1-2 s | Short triumphant level up jingle |
| `fichaje` | Fichas a un jugador | 1-2 s | Contract signing, pen scribble and a short celebratory sting |
| `titulo` | Ganas la liga o un torneo | 5-8 s | Huge stadium celebration after winning the championship, fireworks, crowd singing |

## Eventos y fantasía

| Carpeta | Cuándo suena | Duración | Idea de texto para ElevenLabs |
|---|---|---|---|
| `limit-break` | Un jugador rompe su límite (cinemática **LIMIT BREAK**) | 3-5 s | Anime power-up: rising energy charge, then a huge explosive impact with a deep bass drop and sparkling shimmer, epic |
| `evento` | Se para el calendario por un evento (el «¡bum!») | <1 s | Short dramatic comic impact hit, punchy boom with a quick whoosh |
| `alma` | Equipas o consigues un alma (modo fantasía) | 1-2 s | Mystical ethereal chime, magical soul energy swirling, soft choir pad |
| `cortinilla` | Cortinilla de tele en los cortes y repeticiones (falta, córner, fuera de juego…) | 0,6-1 s | Fast TV sports broadcast transition whoosh, swoosh sweep with a short bright digital sting at the end |
| `cortinilla-voz` | La voz «¡TOUCHLINE!» cuando sale el logo de la cortinilla (siempre en repeticiones, saques de centro y penaltis; a veces en el resto) | 0,6-1 s | Voz (Text to Speech o Voice Design): un locutor deportivo enérgico gritando «Touchline!» |

Para el **limit break** basta con un archivo: `assets/sfx/limit-break/1.mp3`. El estallido de la cinemática llega a los 1,6 s: si el audio tiene el golpe fuerte más o menos ahí, irán sincronizados.

Para `cortinilla`, prueba variantes: un barrido más grave y otro más agudo, uno con un «clic» digital al final, otro con un golpe de bombo suave. Que no duren más de un segundo: la cortinilla dura 0,95 s.

## Prensa y periódicos

Las tomas ya están generadas en ElevenLabs, en el flujo **«TOUCHLINE - prensa y periodicos»** (2 o 3 por efecto). Descárgalas desde allí y ponlas en su carpeta como `1.mp3`, `2.mp3`… Mientras la carpeta esté vacía, suena una versión sintetizada (menos `flashes`: la sala ya hace sus propios clics de cámara).

| Carpeta | Cuándo suena | Duración | Texto usado en ElevenLabs (Sound Effects v3) |
|---|---|---|---|
| `imprenta` | Sale la portada al terminar la rueda de prensa | 3 s | Newspaper printing press starting up and running: heavy rotary press rollers spinning, rhythmic mechanical clatter and paper sheets rushing through, then slowing down. Close, industrial print room. |
| `periodico` | Abres las noticias o cambias de sección, y en los eventos de prensa y de escándalo | 1,2 s | A newspaper being opened and a page turned, crisp dry paper rustle and snap, close and clean, no voices. |
| `flashes` | Entras en la sala de prensa, y en las respuestas que dan titular (para bien o para mal) | 2,5 s | Press conference room: many photographers' camera shutters clicking rapidly and flash units recharging with a high whine, reporters murmuring in the background. |
| `microfono` | Primera pregunta de la rueda de prensa | 1 s | Two soft finger taps on a table microphone at a press conference, through the PA speakers with a short room echo, quiet room. |
| `maquina` | Un periodista te enseña el titular retorcido que piensa publicar | 1,8 s | Old mechanical typewriter typing a short fast burst of keys, then the carriage return bell ding and lever slide. |
