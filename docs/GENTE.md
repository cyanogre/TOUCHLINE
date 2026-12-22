# La gente del club

Para que no hable solo el Profe. Seis personas con cara, voz y vida propia, más tu capitán o capitana de verdad.

| Quién | Papel | Cómo es |
|---|---|---|
| **Paca Lozano** | Utillera | Treinta y un años lavando camisetas. Cariño con retranca. |
| **Don Evaristo** | Presidente | Hizo fortuna con los embutidos. Solemne y supersticioso. |
| **Noa Ferrer** | Analista | Lo ve todo en un vídeo y casi nada en una persona. |
| **Anselmo** | Jardinero | El césped es suyo. Tú solo lo pisas. |
| **Samu** | Fisio | Chistes malos y manos buenas. |
| **Rocío** | Presidenta de la peña | Grita lo que los demás piensan. |

Los textos están en `data/game/gente.js`; el motor, en `js/gente.js`.

## Cómo aparecen

- **La visita de la semana.** Tras cada jornada, alguien se pasa por tu despacho. Se queda en Inicio y no tapa nada: contestas si quieres. Primero se presentan; después reaccionan a lo que ha pasado de verdad (el resultado, una lesión, la lluvia, alguien triste) o te cuentan un capítulo de su historia.
- **Pasarte a verles.** Una vez por semana, desde «La gente del club».
- **En directo.** Una frase desde la grada o el banquillo en los goles, las expulsiones, los penaltis y el final. No para el partido, no se repite seguida y calla si estás saltando.
- **Con el Profe.** La mala racha te la cuenta tu capitán; el cansancio, Samu; las cuentas y la directiva, don Evaristo; el cierre del mercado, Noa. En `ROUTE` de `js/mentor.js`, `alt` es esa versión. A veces hablan entre ellos.

## Las historias

- **Seis capítulos por persona**, que se abren con la confianza. Los dos últimos piden mucha y cierran lo que se venía contando: la hija de Paca, el yerno y el medio matrimonio de don Evaristo, la charla de Noa, las semillas de Anselmo, el monólogo de Samu y la libreta del padre de Rocío.
- **Tramas a plazos**, que corren por debajo y avanzan cada pocas semanas. Tardan dos o tres temporadas y no se repiten:
  - **Las margaritas:** alguien le deja flores a Paca en el cesto de la ropa.
  - **La bufanda torcida:** Rocío, Samu y un tobillo que no estaba torcido.
  - **El secuestro del gnomo:** una foto en la playa y una letra conocida.
- **Se acuerdan.** Una misma escena se cuenta distinta según lo que hiciste antes (la lavadora, el concierto, el fondo, el asiento).
- **Los romances** van con chispa, miradas y doble sentido, siempre entre adultos. Lo que pasa después se intuye.

## Qué cambia lo que contestas

- **El trato**, que se lee en palabras. Dejar a alguien sin respuesta lo baja un poco.
- **El club**, sin exagerar: moral, afición, directiva, piernas o dinero. Se dice después, en palabras.
- **Los recuerdos.** Lo que decides en una historia queda escrito en su ficha y vuelve más adelante. Las historias se cruzan (el dorsal 13 de Samu, los ojos de Anselmo y las pantallas de Noa).
- **Un favor por temporada**, cuando hay confianza: Paca anima al vestuario, don Evaristo te cubre ante el consejo, Noa descubre la manía oculta del próximo rival, Anselmo ablanda el campo, Samu acorta una baja y Rocío mueve a la peña.

## Escribir más

- Una escena: `{ id, who, when, lines, ch }`. Una respuesta: `[lo que dices, lo que contesta, efectos]`.
- `once: 1` la deja en una sola vez. `after: ['otra', 3]` hace que continúe a otra, tres semanas después: así se escribe una trama.
- Una línea puede ser una función de lo que recuerdan de ti: `m => (m.lav === 'no' ? '…' : '…')`. Si no devuelve nada, no se dice. La primera línea es siempre un texto, porque sale en la tarjeta de Inicio.
- Todo recuerdo nuevo necesita su frase en `recuerdos` y su dueño en `de`.
- Fichas: `{gol}`, `{rival}`, `{prox}`, `{triste}`... `[[lo|la]]` según el equipo y `<<listo|lista>>` según tú.
- Frases cortas y con intención. Nada de pronósticos, ni de números que ya se ven en pantalla.
- Se apaga en Club, junto a los consejos del Profe.
