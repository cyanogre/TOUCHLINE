# Interfaz: color y gelatina

## La idea

Tres decisiones que valen para todo el juego:

1. **Cada sitio tiene su color.** El fondo es vivo, no un gris oscuro con acentos. Al cambiar de pestaña cambia el mundo entero.
2. **Todo lo que se toca es de gelatina.** Tiene luz por dentro y canto, se aplasta con el dedo y rebota al soltarlo.
3. **El limón es «adelante».** Hay un solo botón amarillo que manda en cada pantalla. El rojo queda para lo que no tiene vuelta atrás.

## Los seis mundos

| Mundo | Dónde |
|---|---|
| `azul` | Inicio y portada |
| `fresa` | Plantilla y despido |
| `verde` | Tácticas y partido |
| `uva` | Liga y sala de prensa |
| `naranja` | Mercado y torneos |
| `turquesa` | Club. En realidad toma el color de tu club; si ese color no da un fondo limpio (gris, amarillo), queda el turquesa |

Están calculados en OKLCH, con la misma luz y distinto color, para que el texto se lea igual en todos. Se cambian con el atributo `data-mundo`, en la página o en una pieza suelta. Lo pone `TL.Gel.mundo(pestaña)`.

Cada mundo define las mismas variables (`css/identidad.css`):

| Variable | Para qué |
|---|---|
| `--ground`, `--ground-l` | El fondo vivo y su versión clara |
| `--surface`, `--surface2` | Tarjetas, y piezas dentro de tarjetas |
| `--bg2`, `--abyss` | Huecos (campos, carriles) y la tinta más honda |
| `--mid` | El color de los botones normales |
| `--pop`, `--pop-l` | Lo elegido y los enlaces |
| `--m-s`, `--f-s` | Texto secundario sobre tarjeta |

En las piezas nuevas se usan estas variables, nunca un color escrito a mano. Para el fondo de una casilla, `--tile`: se ajusta sola si está dentro de una tarjeta.

## Los sabores

Los botones y las chapas usan sabores con cinco tonos: `--limon-a` (luz), `-g` (cuerpo), `-b` (fondo), `-d` (canto) e `-i` (tinta). Hay `limon`, `fresa`, `manzana`, `mora`, `naranja`, `chicle` y `menta`. Para dar un sabor a un botón se cambian sus variables `--a --g --b --d --i`.

Para letra blanca pequeña sobre rojo se usa `--fresa-t`, que es más hondo y se lee.

## El muelle (`js/gel.js`)

- `TL.Gel.wobble(el)`: el rebote. Se lanza solo en cada clic, también cuando la pantalla se repinta y el botón ya es otro.
- La gominola de las pestañas viaja de una a otra y se estira por el camino.
- `TL.Gel.fill(range)`: el tubo de los deslizadores.
- `TL.Gel.fit(elementos, mínimo)`: encoge la letra hasta que la palabra más larga quepa entera (los nombres del marcador).

Quien tiene activado «reducir movimiento» en su sistema ve los mismos colores sin rebotes.

## Letras

- **Changa One**: títulos, cifras y botones.
- **Asap Condensed**: etiquetas, pestañas y listas apretadas.
- **Asap**: todo lo que se lee.

Van dentro del proyecto (`assets/fonts/`), así que también funcionan sin conexión. Licencia libre SIL OFL 1.1 (`assets/fonts/OFL.txt`).

## Tamaños de pantalla

| Pantalla | Qué cambia |
|---|---|
| Móvil de pie | Barra flotante abajo. «Jugar partido» se queda pegado encima de ella hasta que llegas a su sitio |
| Móvil estrecho (menos de 380 px) | Cabecera en dos renglones y sin palabras que repiten lo que ya dice una cara |
| Móvil tumbado | La barra pasa al lateral, solo con iconos. Partido y sala de prensa, a dos columnas |
| Desde 1024 px | Barra lateral. El partido, con el campo grande a la izquierda y la narración y los mandos a la derecha |
| Desde 1700 px | El contenido se ensancha |

### La comprobación

```bash
node tools/pantallas.js
```

Abre el juego en un navegador y recorre 42 pantallas en doce tamaños, de 320 × 568 a 2560 × 1440. Avisa si algo se sale, si un botón corta su texto, si algo que se toca mide menos de 32 px, si la barra tapa el final o si un texto se lee mal (menos de 4,5 : 1, o de 3 : 1 si es grande).

Para mirar solo una parte:

```bash
node tools/pantallas.js --tam=360x640,1280x800 --ver=home,ficha --fotos=/tmp/fotos
```

`--ver=menus` y `--ver=sala` separan lo rápido del partido y la prensa, que tardan más. El contraste sobre fotos y degradados no se mide: eso se mira a ojo.

## Lo que mantiene su propio aspecto

El Panel (TOUCHLINE//OS), los periódicos, el móvil y las caras de píxel son objetos dentro del juego y no siguen esta paleta.
