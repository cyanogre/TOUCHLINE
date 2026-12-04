# Escudos

El juego dibuja los escudos desde dos imágenes en cuadrícula (spritesheets), una por género:

- **`escudos-M.png`**: fútbol masculino, 37 × 33 casillas.
- **`escudos-F.png`**: fútbol femenino, 13 × 11 casillas.

Cada casilla es un club; en la imagen que genera el juego, cada casilla mide 64 × 70 píxeles.

## Retocar o redibujar escudos

1. Abre la imagen con tu editor y dibuja encima de las casillas que quieras.
2. Guárdala con el mismo nombre y en la misma carpeta, en PNG con fondo transparente.

**Puedes guardarla más grande**, por ejemplo al doble (128 × 140 por casilla), siempre que mantengas el número de filas y columnas: el juego coloca cada casilla en proporción, no en píxeles.

**Qué club va en cada casilla:** lo dice `data/game/escudos.js`. Las casillas van fila a fila, de izquierda a derecha.

## Volver a generarlas

Los escudos originales de la base de datos están en `data/db/escudos/*.svg`. Para rehacer las imágenes desde ellos:

```
node tools/build-crest-atlas.js
```

**Ojo:** ese comando sobrescribe los PNG y se pierden los retoques hechos a mano.

## Escudos propios

En `propios/` están los escudos dibujados aparte (FC Balcerona, Real Matled y Varensia CF), ya recortados y con fondo transparente. Están pegados en sus casillas de las dos imágenes (masculino y femenino). Si vuelves a generar las imágenes con `tools/build-crest-atlas.js`, hay que volver a pegarlos.

## Colores de las camisetas

Cada club viste los tres colores de su escudo: camiseta, dibujo (rayas, banda...) y remates (cuello, bandas de las mangas y dorsal). Salen de `data/game/colores-escudo.js`, que se rehace con:

```
python3 tools/colores-escudo.py
```

Los escudos dibujados a mano (los de `propios/`) no tienen SVG del que medir los colores: sus equipaciones van a mano en `KIT_FIX`, dentro de `js/world.js`. Si pegas un escudo nuevo, añade allí sus colores; el script avisa si una casilla no se parece a su SVG.
