# Anuncios de tele (laboratorio, fuera del juego)

Abre `https://cyanogre.github.io/TOUCHLINE/lab/anuncios/`.

Es una prueba de anuncio de televisión rodado con el pixel art de los dioramas, pero con lenguaje de cine:
cambios de plano, acercamientos, foco, color y cámara lenta. No toca el juego ni las partidas guardadas.

## El anuncio

Dura unos 16 segundos y anuncia la bota de la marca que elijas (de las marcas de equipación del juego).
Se rueda con los colores del club elegido y con plantilla masculina o femenina.

1. **Gran plano general** del estadio de noche, con travelling lateral. Rótulos «Minuto 93» y «Penalti».
2. **Primer plano** del lanzador, con cara, cámara al hombro, un foco solo para él y el fondo desenfocado.
3. **Plano detalle** de las botas. El foco pasa del balón a las botas.
4. **Plano medio** del portero, con el lanzador desenfocado al fondo. Acaba con un barrido.
5. **El disparo**: cámara lenta desde el golpeo hasta que entra, fogonazo y el portero que se tira al otro lado.
6. **La grada** estalla, con bufandas.
7. **La celebración** a contraluz, con destello del foco.
8. **Plano de producto**: la bota gira sobre una peana negra con el filo encendido. Salen la marca, el lema
   y «Patrocinador oficial» del club.

## Cómo está hecho

- `js/diorama.js` puede rodar ahora con otra cámara: más resolución (los planos cortos se vuelven a dibujar con
  más detalle, no se amplían) y otro encuadre. Cada plano se hornea una vez antes de empezar. Los dioramas de
  siempre siguen igual, píxel a píxel.
- `js/anuncio.js` tiene las dos escenas, el guion de planos, la postproducción de cada fotograma y el sonido:
  - escenas: el estadio, con moquetas de la marca junto a la portería, vallas de leds y dos gradas, y el plató del producto;
  - foco: por profundidad y por distancia al sujeto, porque en isométrica casi todo está a la misma distancia;
  - etalonaje: sombras y luces teñidas, contraste y saturación por plano;
  - efectos de cámara: viñeta tramada, grano, destello anamórfico, bokeh, temblor, barrido y fundidos;
  - sonido: latido, golpeo, rugido de la grada y golpe final, sintetizados con Web Audio, sin archivos.
- El fotograma mide 384 × 160 (2,4:1, como el cine) y va a 12 imágenes por segundo, que es lo que pide el pixel art.

## Para llevarlo al juego

Los patrocinadores ya tienen la condición «Tus estrellas en sus anuncios». El anuncio podría salir al firmar con
una marca de equipación, con tu club y tu jugador estrella.
