# Caras

Cada persona del juego tiene una cara de 64 x 64 píxeles, hecha en el momento y siempre la misma. Habla, mueve la boca y parpadea como el Profe.

## Cómo se hace una cara (`js/cara.js`)

- **Dos capas:** 24 peinados y 24 rostros por género. Encajan todos con todos porque salen de la misma plantilla.
- **Color al pintar:** cada píxel es un código (trazo, piel, pelo, camiseta, blanco). La piel (7 tonos), el pelo, los ojos y la camiseta del club se ponen al dibujar.
- **Quién es quién:** los rasgos salen del nombre, el país y la edad. No se guarda nada en la partida.
  - En todos los países hay de todo; lo que cambia es lo frecuente que es cada tono.
  - Con los años llegan las entradas, las canas y las arrugas. El peinado cambia cada cuatro temporadas.
- **Cuatro gestos:** boca cerrada, entreabierta, abierta y parpadeo. Se dibujan encima del rostro, en el sitio de su boca y de sus ojos (`marks` en `data/game/caras.js`).

| Para | Se usa |
|---|---|
| Una lista | `TL.Cara.html(TL.Cara.player(S, p), clase, { head: true })` |
| Alguien que habla | `TL.Gente.face(p.id, 'talk')` y después `UI.mountFaces(raíz)`. Las hojas modales ya lo hacen solas. |
| Un técnico o un entrenador rival | `TL.Gente.face(TL.Gente.other({ name, g }), 'talk')` |

`UI.speakEl` mueve la boca de la cara `.gf.talk` que haya en la misma hoja, a la vez que suena la voz.

## Las láminas

Las originales se encargaron a Codex (`docs/IMAGENES.md`) con colores clave: fondo magenta, pelo azul, camiseta verde y piel melocotón. Después:

1. `python3 tools/caras.py muestrear grande.png data/caras/m-pelo.png` la pasa a 384 x 256, con una rejilla fija inspirada en Pixel Snapper (así las capas no se descuadran).
2. `python3 tools/caras.py reparto grande.png data/caras/reparto.png` hace lo mismo con los personajes: una columna por persona y una fila por gesto. El cuerpo es siempre el mismo dibujo; solo cambian la boca y los ojos.
3. `python3 tools/caras.py empaquetar` lo junta en `data/game/caras.js`. Va dentro del código, y no como imagen, para que funcione también abriendo el archivo sin servidor.

Los PNG de `data/caras/` se pueden retocar a mano con cualquier editor de píxeles. Después hay que volver a empaquetar.

## El retoque

Se hace al empaquetar, en `tools/caras.py`:

- **Ojos y bocas** (`EYES`, `MOUTHS`, `RETOUCH`): formas limpias y simétricas, elegidas una a una para cada rostro. Para cambiar una mirada se toca su línea en `RETOUCH`.
- **Orejas** iguales a los dos lados y **cejas** del color del pelo.
- **Contorno** (`outline`): un píxel de grosor, cerrado donde faltaba y sin dobleces donde sobraba. Quita también las motas sueltas y los restos de magenta.
