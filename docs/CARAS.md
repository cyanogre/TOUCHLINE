# Caras

Cada persona del juego tiene una cara de 64 x 64 píxeles, hecha en el momento y siempre la misma. Habla, mueve la boca y parpadea como el Profe.

## Cómo se hace una cara (`js/cara.js`)

- **Dos capas:** 24 peinados y 24 rostros por género. Encajan todos con todos porque salen de la misma plantilla.
- **Color y luz por separado:** cada píxel de la lámina guarda qué es (piel, pelo, tela, diadema, iris…) y cómo de iluminado está (12 tonos). La piel (7 tonos base), el pelo, los ojos y la camiseta del club se ponen al dibujar; las sombras, los brillos y las arrugas son los del dibujo.
- **La sombra del pelo** sobre la frente y el cuello se calcula al combinar, porque depende del peinado.
- **De 128 a 64:** se pinta a 128 y al final se hace la media de cada cuatro píxeles. Así caben todos los matices en el tamaño del Profe.
- **Quién es quién:** la identidad combina el nombre y el identificador de la ficha. El país y la edad modulan las probabilidades. No se guarda nada en la partida.
  - Los pesos de país y región son decisiones de diseño. Se comparten los retratos entre países y se filtran las barbas por edad.
  - Con los años llegan las entradas, las canas y las arrugas. El peinado cambia cada cuatro temporadas.
- **Cuatro gestos:** boca cerrada, entreabierta, abierta y parpadeo. Se dibujan encima del rostro, en el sitio de su boca y de sus ojos (`marks` en `data/game/caras.js`).

| Para | Se usa |
|---|---|
| Una lista | `TL.Cara.html(TL.Cara.player(S, p), clase, { head: true })` |
| Alguien que habla | `TL.Gente.face(p.id, 'talk')` y después `UI.mountFaces(raíz)`. Las hojas modales ya lo hacen solas. |
| Un técnico o un entrenador rival | `TL.Gente.face(TL.Gente.other({ name, g }), 'talk')` |

`UI.speakEl` mueve la boca de la cara `.gf.talk` que haya en la misma hoja, a la vez que suena la voz.

## Las láminas

Se encargan a Codex (`docs/IMAGENES.md`) en 1536 x 1024: 24 retratos, 6 por fila. Llevan colores clave: fondo magenta, pelo azul, camiseta verde, piel melocotón y diadema amarilla. **Hay que pedir sombreado rico** (6-7 tonos por material, luz desde arriba a la izquierda, como el Profe): si se piden «tonos planos», las caras salen sin volumen.

1. `python3 tools/caras.py reducir grande.png data/caras/m-pelo.png` la deja a la mitad con un escalado simple. Nada de rejillas ni de «pixel snapper»: se comen los detalles.
2. `python3 tools/caras.py empaquetar` genera `data/game/caras.js` y las dos láminas del Profe en `assets/mentor/`. Va dentro del código, y no como imagen, para que funcione también abriendo el archivo sin servidor.

| Archivo | Qué es |
|---|---|
| `m-pelo.png`, `f-pelo.png` | Peinados. De la cara no se usa nada. |
| `m-cara.png`, `f-cara.png` | Rostros sin pelo. |
| `giros.png` | Seis columnas RGBA, una por personaje. Las filas contienen los giros izquierdo y derecho en reposo y al hablar. |
| `reparto.png` | Ocho columnas de 128 píxeles. Las siete primeras corresponden al reparto y al Profe. La octava guarda los cuatro giros del Profe, dos en reposo y dos hablando. Las cinco filas son reposo, inspiración, boca entreabierta, boca abierta y parpadeo. |

Los PNG de `data/caras/` se pueden retocar a mano con cualquier editor. Después hay que volver a empaquetar.

## Lo que se arregla al empaquetar (`tools/caras.py`)

- **`features`** busca los ojos y la boca de cada rostro, pinta el iris y cambia las manchas de los hoyuelos por dos arquitos (`DIMPLES`).
- **`specks` y `flecks`** quitan motas sueltas y brillos del pelo que parecían piel.
- **`BANDS`** dice qué peinados llevan diadema. Su color lo elige el juego para que se distinga del pelo.
- **`cast`** conserva dos posturas dibujadas y alinea los gestos. Se limpia el magenta del borde antes y después de reducir el dibujo, manteniendo el canal alfa.

## Animación de los diálogos

`js/gente.js` combina las dos posturas y los giros en 32 celdas por personaje. Las 14 de reposo y las 22 de diálogo comparten las cuatro posturas de boca cerrada. Se alternan las posturas con un desplazamiento de un píxel. El parpadeo conserva la boca en cada fase. En futbolistas y técnicos generados se usan miradas laterales y se muestrea el retrato a 128 px para obtener el paso intermedio.

`Face.animate` en `js/mentor.js` mantiene un ciclo de cuatro segundos al hablar y al callarse. Los índices de los gestos están en `TALK` e `IDLE` para el reparto y en `NEUTRAL_TALK` y `NEUTRAL_IDLE` para el Profe, que usa dos hojas independientes.
