# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Público general, gratis: cualquiera que entre en https://cyanogre.github.io/TOUCHLINE/ o lo instale desde el navegador (PWA). El juego está primero en castellano y luego traducido al inglés, francés, alemán e italiano.

El jugador objetivo es el aficionado hardcore a los juegos de mánager: quiere profundidad y control (plantilla, tácticas, mercado, cantera, cuerpo técnico, finanzas, prensa). Juega sobre todo en el móvil, en vertical, y también en el ordenador.

## Product Purpose

TOUCHLINE es un juego de gestión de fútbol: llevas un club masculino o femenino temporada a temporada, desde la plantilla y el partido en directo hasta la prensa y el vestuario.

Va bien cuando el jugador siente que gestiona un club de verdad. Hay decisiones con consecuencias, un mundo que reacciona y partidos que se ven y se cuentan con credibilidad.

## Positioning

Dos cosas que otro juego de mánager no puede copiar tal cual:

- **Humor y personalidad.**
  - Ruedas de prensa con una personalidad oculta que se forma con lo que dices.
  - Un vestuario vivo, con rasgos que guiñan al manga.
  - El Profe, mentor con voz propia.
  - Polémicas y noticias con gracia.
  - Un modo fantasía con almas, poderes y operaciones locas.
- **Partido 2D creíble.** El partido en directo se ve y se narra como en la tele: papeles tácticos, cansancio real, árbitro, VAR, balón parado colocado como en la retransmisión y narración jugada a jugada.

## Operating Context

- Se juega en el navegador del móvil, en vertical, a menudo instalado como app y sin conexión gracias al service worker. En el ordenador, el diseño se adapta.
- Partidas guardadas en el propio dispositivo. Las partidas antiguas con la base de datos anterior se siguen abriendo.
- Publicado en GitHub Pages desde la rama `main`.

## Capabilities and Constraints

- **Base de datos sin licencias:** 27.244 jugadores y 1.039 clubes inventados, con sus escudos (`data/db/`, `assets/escudos/`).
  - Fútbol masculino (34 ligas jugables) y femenino (5 ligas), con divisiones inferiores generadas.
  - Los nombres de liga actuales no se renombran.
- **Sin nombres ni marcas reales en el juego público.** Las equivalencias con clubes reales y los ficheros de datos licenciados son privados: se conservan en el repositorio, pero nunca aparecen en el juego ni en textos públicos.
- **Solo sabes lo que sabría un mánager:**
  - nada de pronósticos de resultado antes del partido;
  - los valores internos (porcentajes, probabilidades, medias ocultas) se cuentan con palabras;
  - excepción: la forma física y la energía en el partido se ven en porcentaje, porque así se gestiona mejor el cansancio;
  - rasgos, estilos de prensa y caracteres se descubren al usarlos.
- **Sin compilación:** HTML, CSS y JavaScript sin framework; se abre `index.html` y funciona, también sin conexión.
- **Traducciones al final:** el contenido nuevo se escribe en castellano y se traduce después.
- **Pendiente:** la descripción del `index.html` y del `manifest.webmanifest` aún dice «con los datos de EA SPORTS FC 27», y ya no es cierto.

## Brand Commitments

- Nombre: **TOUCHLINE**.
- Voz: castellano de fútbol, con humor y sin solemnidad.
- El Profe es el mentor del juego:
  - su sprite es pixel art de 64×64 que se muestra a ×2;
  - su voz está doblada (`assets/mentor/`).
- Interfaz discreta: el jugador ve palabras y sensaciones, no números internos.

## Evidence on Hand

- Base de datos y escudos propios (`data/db/`, `assets/escudos/`, `assets/escudos/propios/`).
- Música por momentos de la temporada (`assets/music/`) y voces del Profe (`assets/mentor/voice/`).
- Documentación de diseño de juego en `docs/` (`EVALUACION.md`, `MENTOR.md`, `PARTIDO2D.md`, `POLEMICAS.md`) y `COMPETICIONES.md`.
- No hay reseñas, testimonios, cifras de jugadores ni presencia en tiendas. No se deben inventar.

## Product Principles

1. **Juegas como un mánager de verdad.** Solo sabes lo que sabría un mánager; lo demás se aprende jugando y se descubre después del partido, nunca antes.
2. **Profundidad hardcore, contada con palabras.** Se esconden los números internos, no la profundidad: cada decisión tiene peso real en el motor.
3. **El fútbol tiene gracia.** Personalidad, humor y consecuencias en la prensa, el vestuario y el mundo.
4. **El partido se ve como en la tele.** Lo que pasa en el campo es lo que decide el resultado y lo que se narra.
5. **Primero el móvil.** Vertical, táctil, instalable y sin conexión; el ordenador se adapta.
