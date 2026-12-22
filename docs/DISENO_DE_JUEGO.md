# Análisis de diseño de juego

Diciembre de 2026. Sale de leer el código, de jugar una temporada con un jugador automático y de mirar las pantallas en un iPhone 13 (390 × 844).

La idea de fondo: copiar de Civilization VI **cómo se explica todo**, no cómo se ve. El fútbol y nuestro estilo visual se quedan.

## 1. Lo que dicen los números

### Una temporada con un jugador pasivo

Prueba: un club de la liga española (R. Rasimg Club), con el Profe activado. El jugador automático solo hace lo mínimo:

- juega con «Resultado rápido»;
- en cada evento elige la primera opción;
- cierra todo lo demás sin leerlo;
- no toca la alineación, ni el mercado, ni la prensa.

Resultados en 26 jornadas:

| Qué | Cuánto |
|---|---|
| Toques por jornada sin nada especial | 2 (jugar y cerrar el resultado) |
| Eventos con decisión | 17 en 21 jornadas (casi uno por jornada desde la 6) |
| Jornadas con explicación del Profe | 8 de las primeras 16, 91 frases en total; una sola tiene 31 (jornada 16) |
| Rueda de prensa ofrecida | Después de los 26 partidos |
| Mensajes en el buzón | 80 (unos 3 por jornada); 53 sin leer y 18 decisiones sin contestar al final |
| Noticias | 220 (unas 8 por jornada) |
| Clasificación | Último, con 14 puntos |
| Dinero | De 14 M a 13 M: casi no se mueve |
| Tiempo de cálculo de una jornada | 115–200 ms (el juego va rápido) |

Lo que se saca de aquí:

- **El bucle básico es corto y bueno:** dos toques por jornada.
- **Lo que pesa es todo lo que se le cuelga:** eventos, explicaciones, prensa, buzón y noticias. Es justo la sensación de «demasiada cosa».
- **Sin tocar nada, el equipo se hunde, pero la caja no.** El fútbol castiga no gestionar, mientras que el dinero no mete presión. Para quien no quiere gestionar la alineación no hay ayuda: falta poder delegar.
- **Los eventos se repiten con el mismo jugador:** cinco eran de Erigsom (su papel, una indirecta, llega tarde…).
- **A revisar:** al final de la prueba, «Erigsom llega tarde y de malas» salió 17 veces seguidas. Puede ser cosa del jugador automático o un evento que no se cierra.

### Lo que se ve en la pantalla

- **Inicio mide 3.874 px:** son 4,6 pantallas de móvil. Por orden:
  - el partido;
  - pendiente;
  - directiva;
  - la escuela del Profe;
  - el buzón con los textos enteros;
  - una decisión con cinco botones metida en el buzón;
  - las noticias, incluidas polémicas arbitrales de otros equipos;
  - los resultados;
  - la clasificación;
  - las finanzas.
- **Club → Comercial ocupa unas 4 pantallas:**
  - afición;
  - socios;
  - día de partido;
  - patrocinios con todas las ofertas desplegadas;
  - precio de las entradas;
  - seis campañas de marketing;
  - lo que está por llegar.

  Cada bloque lleva un párrafo de explicación.
- **El mismo texto aparece dos veces.** Las explicaciones de lo desbloqueado salen en la charla del Profe y otra vez, enteras, en el buzón.
- **Los avisos tapan la pantalla.** «Nuevo: …» aparece como una tarjeta blanca en mitad de la pantalla y tapa lo que hay debajo.
- **Todo pesa lo mismo.** Menos la tarjeta del partido, todo son tarjetas iguales con el mismo título en mayúsculas, así que no hay jerarquía.
- **Fallo pequeño:** en Club, las pestañas no caben en 390 px y «Mánager» salta a una segunda línea.
- **Lo que funciona:**
  - la tarjeta del partido (calendario, rivales, forma y un botón principal claro);
  - la alineación en el campo;
  - la hoja de resultados;
  - la identidad visual (un color por pantalla y botones de gelatina).

## 2. Qué copiar de Civilization VI

Civ VI tiene más sistemas que nosotros y aun así se entiende, por siete ideas:

| Civ VI | En TOUCHLINE |
|---|---|
| El botón de **siguiente turno** dice lo que falta («Elegir investigación») y te lleva allí | El botón de jugar dice qué falta antes del partido («Responder a los capitanes», «2 titulares tocados») y te lleva. Solo para lo obligatorio; lo opcional no frena |
| **Avisos como iconos** apilados a un lado; cada uno es una acción y desaparece al hacerla | Una fila de iconos encima del botón de jugar, en lugar del buzón con textos. Toque: vas al sitio |
| **Rendimientos** con icono y color fijos (comida, producción, oro, ciencia…) | Cinco recursos del club, siempre con el mismo icono y color: **Dinero**, **Equipo** (rendimiento), **Vestuario** (moral), **Afición** y **Directiva** (confianza). Arriba, en la barra |
| Cada decisión enseña lo que **produce** con esos iconos | Cada opción de un evento lleva sus efectos en iconos y palabras («Vestuario: sube bastante», «Dinero: −20K»). Sin párrafos |
| **Lentes:** el mismo mapa con una capa de información cada vez | Una sola lista de plantilla con lentes: físico, moral, contrato, valor, progresión. Igual en el campo de Tácticas |
| **Civilopedia** y desgloses al pasar el dedo | Cada palabra o valor se toca y explica el porqué («Moral: contento. Sube: dos victorias. Baja: es suplente»). Los párrafos explicativos salen de las pantallas y van a la «Profepedia» |
| **Asesores** con una frase en contexto | El Profe da consejos de una línea donde toca. Las lecciones largas son opcionales, en su escuela |

Y tres más, para que no aburra:

| Civ VI | En TOUCHLINE |
|---|---|
| **Eurekas:** hacer algo en la partida abarata una tecnología | Cada habilidad del árbol tiene su hazaña: «Gana un derbi: Motivación a mitad de precio». Une el árbol con lo que pasa en el campo |
| **Victorias** distintas, con una pantalla de progreso | Caminos de **legado**: Títulos, Cantera, Imperio (dinero y tiendas), Leyenda mediática, De barrio a gigante (ascensos). Siempre hay una meta a la vista |
| **Agendas de los líderes:** una visible y otra oculta | Entrenadores rivales con carácter: una manía conocida y otra que descubres con la prensa y los partidos. Así nacen las rivalidades |

Lo que no se copia es el aspecto: ni pergaminos ni marcos dorados. Se queda nuestra identidad.

## 3. Propuesta por fases

### Fase 1: que se entienda (interfaz, sin tocar reglas)

1. **Botón de jugar que avisa.** Muestra lo obligatorio que falta y te lleva allí; lo opcional no bloquea.
2. **Fila de avisos** con iconos en Inicio. El buzón pasa a ser una lista de una línea por mensaje, y la decisión se abre al tocar.
3. **Barra de recursos** arriba con los cinco iconos. Cada opción de cada decisión enseña sus efectos con ellos.
4. **Inicio en pantalla y media:**
   - se queda: partido, avisos, recursos, un titular y la clasificación resumida;
   - las noticias pasan a Liga;
   - las finanzas, a Club.
5. **Fuera los párrafos de las pantallas.** Lo explicativo va a «?» y a la Profepedia. Las explicaciones de lo nuevo, solo una vez.
6. **Pantallas largas, en resumen.** Comercial: una fila por bloque, con su estado («Patrocinios 3/4 · €57K/sem · Estadio libre ›»), y el detalle al entrar.
7. **«Nuevo: …»** pasa a la fila de avisos, sin tapar la pantalla.
8. **Pestañas de Club en una línea** a 390 px.

### Fase 2: que no agobie

1. **Delegar por áreas en el cuerpo técnico:** alineación y rotaciones, renovaciones, patrocinios, cantera y prensa. Cada área se puede llevar tú o dejarla al segundo.
2. **Prensa solo cuando hay historia:** derbi, goleada, polémica, racha, final.
3. **Eventos con tope:** como mucho una decisión por semana; el resto se resuelve solo y queda como noticia. Que no se repita tanto el mismo jugador.
4. **Profe en una línea:** consejos cortos en contexto; nada de charlas de 30 frases en mitad de la temporada.

### Fase 3: que no aburra

1. **Legado:** caminos de victoria con su pantalla de progreso.
2. **Entrenadores rivales con agenda** y rivalidades que crecen.
3. **Hazañas en el árbol de habilidades.**
4. **Historia del club:** momentos, récords y leyendas.
5. **Selecciones nacionales y parones.**
6. **Presión económica real:** que el dinero también apriete (salarios que suben, primas, directiva que pide cuentas).

## 4. Por dónde empezar

Por la fase 1, puntos 1 a 4: el botón que avisa, la fila de avisos, la barra de recursos e Inicio corto. Son cambios de interfaz, no tocan las reglas, y son los que más quitan la sensación de «demasiada cosa».

## 5. Hecho (diciembre de 2026)

### Fase 1: que se entienda

- **Estado del club arriba en Inicio:** Equipo, Vestuario, Afición y Directiva.
  - Cada uno lleva su icono y su color de siempre, y una palabra que dice cómo va.
  - Al tocarlo explica el porqué y lleva a donde se arregla.
  - La tarjeta de la directiva desaparece: su objetivo, su confianza y tu nivel de mánager están en Directiva.
- **Antes de jugar,** dentro de la tarjeta del partido, sale lo que conviene mirar: titulares de baja o cansados, decisiones pendientes y contratos que acaban. No bloquea; avisa y te lleva.
- **Fila de avisos:**
  - **Con número:** lo que te espera (decisiones, ofertas, charlas, puntos de habilidad, patrocinios libres, almas).
  - **Apagados:** los accesos de siempre (buzón, noticias, panel, lecciones).
  - Las decisiones y las ofertas se abren solas, sin el buzón entero.
- **Inicio más corto:** pasa de 3.874 a unos 1.300 px de alto en un iPhone 13.
  - Fuera: los textos del buzón, las cinco noticias, los últimos resultados y las finanzas.
  - Se queda: un solo titular y la clasificación resumida.
  - En el ordenador, los avisos van al lado del partido.
- **Insignia de Inicio:** cuenta lo que te espera, no los mensajes sin leer.
- **Desbloqueos:**
  - Si el Profe lo explica, el buzón solo lo apunta.
  - Sin el Profe, un aviso corto y la explicación entera en el buzón.
  - Ya no te cambia de pantalla sin pedirlo.

### Fase 2: que no agobie

- **El once, al segundo entrenador:** interruptor en Tácticas. Antes de cada partido pone el mejor once disponible y deja descansar a los que llegan fundidos.
  - Prueba: 4 clubes de la liga española, 30 jornadas cada uno.
  - Puntos de media: 39 con el segundo y 29 sin tocar nada.
  - Titulares cansados: casi ninguno con el segundo.
- **Rueda de prensa solo cuando el partido da que hablar.** Sale en el 52 % de los partidos (antes, en todos); el detalle está en `docs/PRENSA.md`.
- **Eventos:**
  - Como mucho uno entre partido y partido (antes, dos).
  - El mismo jugador no protagoniza otro hasta pasadas unas tres semanas (antes, una).

- **Quién lleva qué** (`js/deleg.js`): cada área la llevas tú o tu gente. Se cambia en Inicio (Delegar), en Club → Técnicos y en la pantalla de cada área.
  - **El once:** tu segundo.
  - **Renovaciones:** la secretaría técnica renueva a los 16 mejores, a los jóvenes con futuro y al segundo portero, y deja ir a los veteranos que ya no rinden.
  - **Patrocinios:** el área comercial firma la oferta más segura en cada espacio libre y acepta las renovaciones. El nombre del estadio no lo vende sin ti.
  - **Cantera:** el entrenador de juveniles sube a los que ya no crecen en el filial y te sirven.
  - **Prensa:** el jefe de prensa (con su habilidad) atiende a los medios por ti.
  - Lo que hacen llega al buzón en un solo mensaje.
- **El Profe en una línea:** si lo nuevo se explica en más de tres frases, el Profe lo presenta en una y pregunta: «Enséñamelo» o «Luego». Con «Luego», la explicación entera va al buzón.

### Se puede perder, y lo que te resta se ve (`js/presion.js`)

- **Ultimátum:** con la confianza de la directiva por debajo de 30, te da 4 partidos para sumar unos puntos (según los rivales que vienen). Si llegas, +12. Si no, te echan a mitad de temporada, con el motivo en la pantalla de destitución.
- **Cada partido:** la directiva compara los puntos con los que esperaba de ese partido (según la reputación de los dos clubes y el campo). Sacar lo esperado no mueve nada; ganar al grande suma mucho; perder con el pequeño resta mucho.
- **Objetivo:** desde un tercio de la liga (nunca antes de la jornada 6), ir tres puestos o más por detrás del objetivo resta cada semana, más cuanto más lejos.
- **Números rojos:** cada semana en negativo resta. A las 4 semanas seguidas, la liga te quita 3 puntos (se ven en la clasificación) y la plantilla cobra tarde.
- **Motín y pañolada:** con el vestuario roto o la afición en contra 3 semanas seguidas, la directiva lo nota.
- **Se ve:**
  - Directiva parpadea en rojo cuando estás en peligro.
  - Las flechas de la barra de estado dicen si cada indicador sube o baja.
  - «Antes de jugar» pone el peligro lo primero.
  - El resultado de cada jornada dice cuánto te ha dado o quitado y por qué.
  - Al tocar Directiva salen las últimas causas.
- **Prueba** (los 4 clubes más flojos de la liga española, temporada entera):
  - Sin tocar nada, dos acaban últimos: a uno le echan en la jornada 34 tras dos ultimátums; el otro los supera y acaba con la confianza en 7.
  - Delegándolo todo, uno de los cuatro también acaba destituido.

### Humor español

- **20 eventos nuevos** (`data/game/eventos-humor.js`) en tono de comedia de vecinos y cine español de siempre. Ejemplos:
  - la vecina del quinto;
  - el cuñado del presidente;
  - el jamón que desaparece;
  - el presidente en la verbena;
  - la despedida en Benidorm;
  - la vaquilla de las fiestas;
  - el curandero del pueblo;
  - la mascota detenida.
- **Límites:** nada con menores (el picante pide 21 años o más), nada contra colectivos, nada explícito. Cada uno tiene su versión para la partida femenina cuando hace falta.
- **Chismes de la liga** (`data/game/chismes.js`): unos 30 sucesos de los otros clubes que salen en Noticias, más o menos uno cada tres semanas. No piden decisión.

### El Panel, convertido en centro de mando (`js/panel.js`)

El Panel (TOUCHLINE//OS) se ordena en un **dock** de cinco pestañas: Ahora, Rival, Plantilla, Liga y Tú. Encima de todo está el **Oráculo**.

- **Oráculo:** le preguntas al sistema con el teclado o con la voz (donde el navegador lo permite) y contesta con los datos del club y un botón para ir donde toca. Entiende, entre otras:
  - «¿me echan?»;
  - lesionados, cansados y moral;
  - contratos y jóvenes;
  - rival, qué fichar y dinero;
  - goleadores, tabla y futuro.

  Si le preguntas por voz, también contesta en voz alta.
- **Ahora:**
  - el radar de siempre;
  - la **caja negra**: la confianza de la directiva jornada a jornada, con la zona de ultimátum, qué te hunde y qué te salva;
  - la silla, las finanzas y el copiloto.
- **Rival:**
  - el informe y el plan;
  - el **perfil de etapa**: las seis próximas jornadas dibujadas como un puerto de montaña (de llano a fuera de categoría), con dónde rotar y dónde llegar fresco;
  - las operaciones y el radar de rumores.
- **Plantilla:**
  - el **escáner**: cada puesto frente a los mejores de los demás clubes, cuántos tienes y un botón para buscar en el mercado lo que más cojea;
  - la **constelación del vestuario**: tú en el centro, cada jugador más cerca cuanto más confía en ti, unidos con quien se junta y en rojo con quien choca;
  - el **reloj de contratos**.
- **Liga:**
  - el **multiverso**: el resto de la liga jugado 400 veces, con el puesto que más se repite y si cumples el objetivo en casi todos, en la mitad o en pocos;
  - la competición;
  - el **espejo**: tu club comparado con los de tu liga en calidad, banquillo, juventud, sueldos, caja, fama, gol y defensa;
  - las tendencias.
- **Tú:** tu carrera, la sala de prensa, la muletilla y el expediente.

Todo va en palabras y no hay porcentajes antes de un partido. El multiverso habla de la temporada, no del próximo partido.

### Modo fantasía: fútbol de anime con límite (`js/tecnicas.js`)

El modo fantasía es fútbol shonen: poderes exagerados, pero de fútbol y con límite. No hay magia, ni maná, ni hechizos.

- **Supertécnicas por puesto.** Cada jugador tiene siempre la misma. La tienen quienes son muy buenos en lo suyo y quienes llevan un alma de su línea:
  - delanteros y algunos medios: el **supertiro** (los de `js/special.js`);
  - porteros: la **superparada** (Parada del Pulpo, Salto del Muelle, Cerrojo, Mirada que Hipnotiza, Reflejo Felino);
  - defensas: la **superentrada** (Barrida Guillotina, Marca en la Sombra, Muro Humano, Lapa). Si gana, no hay remate;
  - centrocampistas que pasan mejor que tiran: el **superpase** (Pase Aguja, Pase Teledirigido, Pausa del Reloj, Pared Relámpago). Deja al que remata mucho mejor y se cuenta como asistencia.
- **Límite.**
  - Cada técnica sale una vez por partido; dos si el jugador lleva alma; tres si el alma está desatada.
  - Cada vez cansa mucho.
  - Si la saca sin piernas, se puede romper.
- **Duelos.**
  - Supertiro contra superparada, y delantero contra superentrada.
  - Gana quien tiene más alma, con algo de suerte.
  - El campo 2D enseña el rótulo de cada técnica y el aura de quien la saca.
- **Desde la banda.**
  - En el partido, el botón Supertécnicas pausa y enseña a los tuyos con técnica: cuántas les quedan y cómo van de piernas. También enseña las del rival.
  - Le gritas a uno y la saca en la siguiente jugada que pueda (durante ocho minutos). Sale con más fuerza.
  - Si es un rematador, sus compañeros le buscan.
  - El banquillo rival grita también cuando le aprieta el marcador.
- **Despertar.** Si un equipo va perdiendo en el último tramo, el alma de más nivel que tiene en el campo se enciende una vez: puede sacar su técnica una vez más y recupera aire.
- **Niveles del alma.** Cada alma gana eco con lo que hace quien la lleva: partidos, goles y asistencias. Pasa de Latente a Despierta y a Desatada. Cuanto más nivel, más pega su técnica, más veces sale y más empuja su efecto de siempre.
- **Álbum de almas.** Está en Plantilla, Almas y objetos. Enseña las que tienes, las que te faltan y quién las lleva en otros clubes (fichándole, te la quedas).
- **Equilibrio.** Medido en 150 partidos contra un rival parejo: con las técnicas al azar no cambian el resultado medio; gritando a tiempo se ganan unos 0,25 goles por partido.

### Mejorar un club: entrenamiento y conjunción (`js/training.js`)

Coger un club del montón y llevarlo arriba depende de tres cosas: a quién fichas, cómo entrenas y cuánto se entiende el equipo.

- **Entrenamiento de la semana.** Se elige en Tácticas.
  - **Intensidad:**
    - **Suave:** llegan más frescos a los partidos y apenas hay lesiones, pero mejoran menos. Es para sacar resultados ya.
    - **Normal:** lo de siempre.
    - **Fuerte:** mejoran más, también los veteranos, y el equipo se conjunta antes. A cambio, llegan más cansados y hay más lesiones en los entrenamientos. Es invertir en el futuro.
    - La tarjeta lo dice en dos líneas, sin números: **Ganas** (lo que da) y **Arriesgas** (forma y lesiones).
  - **Lo que se trabaja:**
    - **Juego:** mejoran algo más.
    - **Táctica:** el equipo se conjunta antes.
    - **Físico:** recuperan mejor de un partido a otro.
- **Conjunción.**
  - Un once que repite, con el mismo sistema, se entiende de memoria y rinde más en el partido. Los rivales tienen la de un equipo normal.
  - Baja cuando:
    - cambias medio equipo de una semana a otra;
    - cambias de sistema;
    - metes muchos fichajes a la vez. Cada fichaje tarda unas semanas en conocer a sus compañeros.
  - En verano baja algo. Al llegar a un club nuevo, la plantilla se conoce entre ella, pero no te conoce a ti.
  - Se enseña con una palabra: de «Cada uno a lo suyo» a «De memoria».
- **Mejorar en el techo.**
  - Para los jugadores hechos (de 23 a 31 años) que ya no tienen margen.
  - Pueden sacar algo más si juegan buenos partidos y se entrena con intensidad normal o fuerte. Con un buen entrenador técnico, más.
  - Como mucho, tres puntos en toda su carrera. Sale en el resumen del mes.
- **Equilibrio.** Medido en 800 partidos del Varensia contra los de su liga:
  - pasar de una conjunción normal a «Engrasado» suma unos 0,17 goles por partido;
  - que el once salga al 90 % de forma en vez de al 100 % resta unos 0,14;
  - así que entrenar fuerte apenas cambia los resultados de la temporada. Lo que da es más mejora para el año siguiente, a cambio de más lesiones. Entrenar suave es lo contrario.
- **Tu plantilla en la liga.** En Plantilla, una palabra dice cómo es tu mejor once frente a los de tu liga: de «La más floja» a «La mejor». Así se nota cuándo un fichaje o una temporada de trabajo te ha cambiado de escalón.

### Balones con su propio efecto (`js/ballfx.js`)

- **Cada balón, lo suyo.** Antes 51 de los 64 balones solo dejaban estela. Ahora el efecto sale de lo que dibuja cada uno:
  - la calabaza suelta murciélagos;
  - el de agua salpica gotas;
  - el de pintura deja manchas en el césped;
  - el del circuito suelta unos y ceros;
  - el de corazones, corazones;
  - los de camuflaje y musgo, hojas; el de flores, pétalos;
  - la cebra y el bastón de caramelo dejan rayas; los de cuadros, una estela a cuadros;
  - el de neón, una línea de luz; el glitch se descompone en rojo y cian; el atardecer deja franjas de colores;
  - y así con la roca, la madera, la arena, el vapor, la vidriera, las joyas, el oro, la lava y las brasas.
- **Colores del propio balón.** El juego lee los píxeles del dibujo, así que cada balón salpica con sus colores. Los de colores de equipo dejan un cometa de su color, con el centro casi blanco.
- **Todo en píxeles.** También los de siempre (fuego, hielo, rayo, galaxia, arcoíris, fantasma, tóxico y agujero negro), que antes usaban trazos suaves:
  - el fuego es una llamarada que va de blanco a rojo y humo, y su cola sube;
  - el rayo deja una línea quebrada que salta;
  - el arcoíris, seis franjas que ondean;
  - el agujero negro, un cometa negro con el borde morado que se traga lo que tiene cerca.
  - Las rayas son dos cintas que ondean, y los cuadros una bandera.
  - En los chuts de cometa salen líneas de velocidad finas.
  - Durante un supertiro mandan los colores de la supertécnica.
- **Momentos.** Chut fuerte, gol, palo, parada y bote tienen su destello. Al marcar, el balón suelta sus píxeles (sin el contorno oscuro, que en el césped parecía tierra), una onda de choque con borde de luz que se rompe en trozos, brillos que suben y caen, y la cámara tiembla un poco.
- **El balón manda.** Todo se dibuja por debajo del balón para que se vea siempre. Con «reducir movimiento» no hay temblor ni fogonazo.
- **Verlo antes de elegir.** En Club, Partida, Balón del partido, arriba hay un trozo de césped con portería donde el balón se conduce, se chuta y marca con su efecto, en bucle. Tocar un balón bloqueado también lo enseña, con el logro que pide.
- **Arreglado:** algunos efectos no casaban con el dibujo. El balón de cuadros tenía arcoíris y el del rayo no tenía rayo.

### Minutos prometidos, apuntados solos (`js/locker.js`)

Al prometer minutos (en el despacho, en una charla o en un evento), la promesa se apunta sola y se ve donde hace falta para cumplirla:

- **En las listas de jugadores** sale la etiqueta «Minutos», o «Tiene que jugar» cuando ya no queda margen.
- **En la ficha:** qué le prometiste y cuánto falta, en palabras («dos partidos más en las cuatro próximas jornadas»).
- **En Tácticas:** una tarjeta con todos a los que les debes minutos y si están en el once, en el banquillo o fuera.
- **Antes de jugar**, en el Inicio, avisa si alguien tiene que jugar ya y no está en el once.
- **Si delegas el once**, tu segundo mete de titular al que ya no tiene margen, en el puesto donde menos se pierde.
- **Cuenta cualquier partido en el que juegue**, aunque sea unos minutos.
- **Si ya no llega**, la promesa se da por rota en ese momento, sin esperar al final del plazo.
- **Prometer dos veces al mismo jugador** amplía la promesa, no la duplica.
- **Al cambiar de temporada**, lo que faltaba pasa a la siguiente.

### La promoción: el final de temporada se juega (`js/season.js`, `js/cups.js`)

- **Por qué.** En la Liga Española 2 suben los tres primeros: quien acababa 4º, 5º o 6º cerraba la temporada sin nada. Ahora, al acabar la liga, hay promoción, a ida y vuelta, que se juega en directo como un partido de copa.
- **Dos formatos, según cuántos cambian de división (k):**
  - **A cuatro** (k de 3 o más: Inglesa 2, 3 y 4, Española 2, 3 y 4, Italiana 2, 3 y 4, Francesa 3 y 4, Turca 2, Alemana 4…): suben directos los k-1 primeros; del k al k+3 juegan semifinales (k contra k+3, k+1 contra k+2) y final por la última plaza.
  - **Entre categorías** (k de 1 o 2: Alemana con la 2 y la 2 con la 3, Francesa con la 2, Inglesa 4 con la 5, Portuguesa, Neerlandesa, Belga, Escocesa y las femeninas): el (n-k)º de arriba contra el (k+1)º de abajo. Para el de arriba es la **promoción de permanencia**.
- **La vuelta, en casa del mejor clasificado** (entre categorías, el de arriba). Si empatan en el global, pasa ese mismo: sin prórroga ni penaltis. Así, antes de la vuelta, la tarjeta del partido dice con palabras qué te vale («Te vale el empate», «Tienes que ganar por dos goles»). En las copas a ida y vuelta sale lo mismo, con los penaltis si el global acaba empatado.
- **Entre partido y partido pasa una semana:** se recupera la forma y corren las bajas, como en la liga.
- **Dónde se ve.** En la clasificación, los puestos de promoción en naranja (P). Debajo de la tabla y en Liga, Copas, el cuadro. Correo al empezar, al pasar de ronda y al acabar; noticia con quien sube. En el resumen de la temporada, cómo te fue.
- **Objetivo de la directiva.** A quien se le pedía el ascenso en una liga con promoción, ahora se le pide entrar en la promoción.
- **Las demás ligas** también la juegan, por fuerza, al cerrar la temporada. Las partidas guardadas con la liga ya acabada antes de este cambio cierran la temporada con las plazas de siempre.

### Semana de dos partidos (`js/ui.js`, «Antes de jugar»)

- **Por qué.** Entre la copa del miércoles y la liga del domingo no se recupera forma: la recuperación es semanal. Con un club de la Campions y el once fijo, la forma media del once cayó al 60 % hacia la jornada 12 y el equipo acabó 17º; el mismo club, rotando, acabó 5º y llegó a octavos. El aviso de «titulares cansados» llegaba tarde, cuando ya estaban por debajo del 75 %.
- **Qué hace.** En la tarjeta del partido de copa, si esa semana también hay liga, «Antes de jugar» dice cuántos titulares llegarían justos al domingo si juegan los dos partidos, y quiénes (con palabras: algo cansado, cansado, fundido). Cuenta el desgaste medio de un partido. Lleva a Tácticas. Sale solo si son dos o más, y no sale si el once lo lleva tu segundo.

### La directiva juzga contra lo esperado y la plantilla no se queda corta (`js/season.js`, `js/presion.js`)

- **Por qué** (QA jugando en pasivo, con el once delegado):
  - Con un club de mitad de tabla, la confianza bajaba aunque cumpliera. Perder restaba 2,5 y ganar sumaba 2: un club que gana tantos como pierde perdía unos 7 puntos de confianza por temporada. Además, ir dos puestos por detrás del objetivo restaba cada semana desde la jornada 6, cuando la tabla aún baila.
  - Sebilra FC, de mitad de tabla en la Liga Española (objetivo 12º, acabó 13º), iba con 26 de confianza al final de la primera temporada, y le echaron en las dos siguientes por ultimátum.
  - La plantilla pasaba de 25 a 16 en tres temporadas. Los contratos vencen sin renovar y el filial solo sube jugadores cuando quedan menos de 16.
- **Qué hace:**
  - Cada partido se mide contra los puntos esperados. La fórmula está calibrada con temporadas simuladas: 1,37 puntos de media contra un rival del mismo nivel, 1,45 en casa y 1,30 fuera, y unas décimas más o menos por cada punto de reputación de diferencia. Sirve igual para el masculino y el femenino.
  - El castigo semanal por ir lejos del objetivo empieza a un tercio de la liga y pide tres puestos de distancia.
  - **Plantilla mínima:** si el verano te deja con menos de 20 en el primer equipo, o sin 2 porteros, 6 defensas, 6 medios y 3 delanteros, llegan agentes libres baratos con contrato de un año (al 75 % del sueldo normal). Si no hay ninguno que sirva, vienen chavales de la zona. Los que se acaban de ir no vuelven. Un correo lo cuenta.
- **Prueba** (3 temporadas en pasivo, mismas semillas antes y después):
  - Sebilra FC: antes, destituido en la 2ª y la 3ª temporada. Ahora sigue las tres (confianza 38, 60 y 69).
  - Un club flojo de la Liga Española 2 sigue pudiendo perder: acaba 21º con la confianza en 17.
  - La plantilla ya no baja de 20.
- **Lo que queda:** en el femenino, lo que más hunde a la directiva son los números rojos (−1,5 por semana) y las sanciones de la liga por impagos (−3 puntos y −6 de confianza cada 4 semanas). La caja de los clubes femeninos aguanta pocas semanas de déficit (unas 5 en la Liga Española Femenina 2). Es cosa de la economía (`js/commerce.js`, `js/world.js`).

### Plan de juego (`js/plan.js`)

- **Por qué.** La táctica eran dos decisiones: el sistema y la mentalidad. En el motor por minutos, los atributos casi no contaban: un delantero rápido y uno lento con la misma media rendían igual. Los estilos de los entrenadores rivales apenas cambiaban su sistema y su mentalidad.
- **Qué hace.** Tres decisiones en Tácticas, que también se cambian en pleno partido:
  - **Con el balón:** según venga, tocar, por bandas o en largo.
  - **Sin el balón:** esperar, medio campo o arriba.
  - **La defensa:** atrás, en su sitio o adelantada.
- **De qué depende:**
  - **De tu gente:** velocidad arriba y atrás, pie en el medio, cuerpo del delantero, bandas y piernas. Se compara a cada uno con lo normal en su puesto y a su nivel, para no contar dos veces la media.
  - **Del plan del rival:** su entrenador elige según su estilo y su plantilla. También mira tu último plan: si repites, te prepara el partido. Con el marcador en contra o a favor, lo cambia.
  - **Del rodaje:** lo que se juega se aprende; antes, si trabajas Táctica o entrenas fuerte. En un club nuevo se empieza de cero.
- **Lo que cuesta.** Presionar arriba cansa y trae faltas. Un plan que se contradice (defensa adelantada sin presionar, o al revés) sale caro, y la tarjeta avisa.
- **Lo que sabes.** Antes del partido, solo si le va a tu plantilla. Después, el Profe cuenta a qué jugó cada uno y qué pesó.
- **Campo 2D.** El plan mueve la línea defensiva, la presión, la amplitud y la longitud de los pases.
- **Informe del rival.** «Presiona arriba» y «Adelanta la defensa» comprobaban el dibujo o la mentalidad. Ahora comprueban el plan, y hay dos recomendaciones nuevas.
- **Equilibrio** (motor por minutos, planes de unos 150 equipos masculinos y unos 60 femeninos):
  - los goles por partido no cambian de forma apreciable (2,54 con plan y 2,48 sin él, en 300 partidos);
  - no hay un plan que gane siempre: el mejor de media contra todos ronda el cero, y el mejor para cada plantilla cambia;
  - acertar con tu gente y con el rival vale en torno a 1,6 puntos de fuerza.
- **Sin medir:** los goles por partido en el campo 2D, con el partido entero en directo.

### Entrenadores rivales con memoria (`js/rivales.js`)

- **Por qué.** Del rival solo se veían un nombre y un estilo. No te recordaba, y al que echaban desaparecía para siempre.
- **Manías.** Cada uno tiene dos entre nueve: una conocida y otra que se descubre jugando contra él (la primera vez, el Profe sospecha; la segunda, lo confirma). Cambian lo que hace en el partido y todas se pueden aprovechar. Las que se contradicen no van juntas.
- **Carácter.** Caliente, frío o vanidoso. Se descubre diciéndole algo antes del partido: elogiarle o picarle, una sola vez. Repetir el mismo truco en dos partidos seguidos no cuela. Si le picas y pierdes, lo pagas con el vestuario y con la directiva.
- **Memoria.** Guarda el balance contra ti y a qué juegas cuando os veis. Cuantas más veces os cruzáis, más te prepara. La ficha dice qué espera de ti: ahí está la ocasión de sorprenderle.
- **Trato.** De enemigos íntimos a respeto. Contra un enemigo hay más en juego para la grada y el vestuario; quien te respeta puede contarte la manía del próximo rival, y ese favor se gasta.
- **Carrera.** El destituido espera y vuelve en otro banquillo con su memoria. En verano, a quien ha hecho mucho más de lo esperado se lo lleva un club mayor. Si le quitas el puesto a alguien, no te lo perdona fácilmente.
- **Límites.** Las manías actúan sobre el plan y la mentalidad. Lo que toca la fuerza no pasa del 2 %.

### Identidad visual (`css/identidad.css`)

- **Un color por pantalla.** Inicio azul, Plantilla fresa, Tácticas y partido verde, Liga uva, Mercado naranja y Club del color de tu club. El fondo es vivo y las tarjetas, el mismo color más hondo.
- **Gelatina.** Todo lo que se toca tiene luz por dentro, se aplasta y rebota.
- **El limón es «adelante».** Un solo botón amarillo manda en cada pantalla. El rojo es para lo que no tiene vuelta atrás.
- **El club también pone el suyo.** La cabecera, los duelos, la ficha del jugador y el marcador llevan los colores del club. En el próximo partido se enfrentan los de los dos equipos; si se parecen demasiado, el visitante usa el segundo (`clubTone`, `duelVars` y `dress` en `js/ui.js`).
- **Probada por tamaños.** `node tools/pantallas.js` recorre el juego en doce pantallas distintas. Detalle en [INTERFAZ.md](INTERFAZ.md).

### Caras y gente del club (`js/cara.js`, `js/gente.js`)

- **Qué es.** Cada jugador, técnico y entrenador rival tiene su cara, y seis personas del club te acompañan toda la carrera.
- **Por qué.** Hablabas con nombres y números, y todo te lo contaba el Profe. Ahora ves a quien tienes delante y no juegas solo.
- **Cómo se decide.** Escuchas o no, contestas y eso se recuerda. Con confianza, cada persona te hace un favor por temporada.
- **Lo que no hace.** No tapa la pantalla, no avisa de lo que va a pasar y no te castiga por ignorarla.
- **Más detalle.** `docs/CARAS.md` y `docs/GENTE.md`.

### Guardado

- La partida crece cada verano (de 1,6 a 3,4 MB en siete temporadas) y el navegador deja unos 5 MB. Los retirados de la base ahora se guardan con tres datos en vez de doce.
- Si no se puede guardar, se avisa. Antes fallaba en silencio.

### Pendiente

- **Fase 3:**
  - legado;
  - entrenadores rivales con agenda;
  - hazañas en el árbol;
  - historia del club;
  - selecciones;
  - presión económica.
