# Citas y líos (laboratorio, fuera del juego)

Abre `https://cyanogre.github.io/TOUCHLINE/lab/citas/`.

Es una prueba para ver qué darían de sí los eventos de pareja si se dibujaran con el motor de
[Pixel Plays](https://github.com/amirmushichge/pixel-plays). No toca el juego ni las partidas guardadas.

## Qué hay

Cuatro eventos encadenados que siguen los dos culebrones que ya existen en la prensa del juego
(`js/prensa.js`: el flechazo y el lío a escondidas). Cada uno es un diorama con tres respuestas que se ven animadas.

1. **Croquetas a las dos** (flechazo). La primera cita en una tasca de noche, con un fotógrafo tras la jardinera.
2. **Corazones en la pizarra** (flechazo). Lozano dibuja un corazón en la pizarra táctica. Lo puedes borrar,
   atravesarlo con una flecha o convertirlo en un rombo.
3. **Concentración en el hotel** (lío). Es un minijuego de sigilo: sales al jardín con Arteaga sin que la linterna
   del fotógrafo os pille. Si os pilla, se pasa al evento 4.
4. **Triángulo en el vestuario** (el lío sale a la luz). Puedes reunir al vestuario, hablar con Lozano o vender a Arteaga.

Hay opciones para elegir plantilla femenina o masculina y si eres entrenador o entrenadora. Los textos no dan por hecho
el género. Las consecuencias se dicen con palabras, nunca con números.

## Cómo está hecho

- `engine.js` es el motor de Pixel Plays copiado tal cual, con su licencia MIT en la cabecera. Dibuja con su propio
  rasterizador, sin imágenes ni dependencias, a 360×280 píxeles. La música de Pixel Plays no se usa porque no tiene
  licencia libre.
- `index.html` añade lo que necesitan estos eventos:
  - una isla por escena;
  - luz de noche con focos en 4 niveles tramados;
  - una linterna con cono;
  - personas que andan, con coleta opcional;
  - iconos en píxeles (corazón, corazón roto, exclamación, interrogación, puntos suspensivos, zzz);
  - fogonazos de cámara con sonido sintetizado;
  - el encuadre a escala entera.

## Si se llevara al juego

- Cada evento serían unas 100–150 líneas de escena más sus textos.
- La escena se dibujaría en un canvas dentro de la hoja de evento, en lugar de la ilustración.
- Los nombres y colores saldrían de la partida: jugadores, equipación y club.
- Los efectos de cada respuesta irían a `TL.News.fx` (moral, directiva, afición) como ya hacen los arcos de la prensa.
