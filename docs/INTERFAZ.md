# Interfaz: grafito y los colores de tu club

## Para quién

Un aficionado al fútbol de unos 33 años que juega a mánagers. Quiere algo adulto, claro y con pinta de producto deportivo de primera: ni un juego infantil ni una hoja de cálculo.

## La idea

1. **El fondo es neutro.** Grafito para todo lo que se lee.
2. **El color fuerte lo pone tu club.** La cabecera, la luz del fondo, la pestaña activa y el botón que manda. Cambias de club y cambia el juego entero.
3. **Un solo botón macizo por pantalla.** Los demás son grises.
4. **Rojo, ámbar y verde solo significan mal, regular y bien.** Nunca adornan.
5. **Lo que se toca cede un poco y vuelve.** Sin brillos, sin temblores y sin trama de fondo.

## Color

Las variables están al principio de `css/identidad.css`. En piezas nuevas se usan estas, nunca un color escrito a mano.

| Variable | Para qué |
|---|---|
| `--ground`, `--surface`, `--surface2` | Fondo, tarjetas y piezas dentro de tarjetas |
| `--bg2`, `--abyss`, `--mid`, `--line` | Huecos, lo más oscuro, carriles y líneas |
| `--text`, `--m-s`, `--f-s` | Texto principal, secundario y terciario |
| `--cta`, `--cta-ink` | El botón que manda y su tinta |
| `--luz` | El color del club que cae desde arriba |
| `--club`, `--club-ink`, `--club-lt` | El color exacto del club, su tinta y su versión para texto |
| `--pop` | Lo elegido en pestañas y filtros (blanco) |
| `--bien-g`, `--ambar-g`, `--mal-g`, `--mal-t` | Bien, regular y mal. `--mal-t` admite letra blanca pequeña |

`TL.Gel.clubWorld(colores)` (`js/gel.js`) calcula `--cta` y `--luz` en OKLCH a partir del club, para que se vean siempre sobre el grafito. Un club en blanco y negro manda en blanco. `dress` (`js/ui.js`) pone los colores exactos.

## El tacto (`js/gel.js`)

- `TL.Gel.wobble(el)`: el botón vuelve a su sitio aunque el clic haya repintado la pantalla.
- La marca de las pestañas se desliza de una a otra.
- `TL.Gel.fill(range)`: el relleno de los deslizadores.
- `TL.Gel.fit(elementos, mínimo)`: encoge la letra hasta que la palabra más larga quepa (los nombres del marcador).

Con «reducir movimiento» no hay animaciones.

## Letra

Una sola familia, **Archivo**, en tres anchos: normal para leer (`--font`), estrecha para etiquetas y listas (`--font-c`) y titular para nombres y cifras (`--font-d`). Va en `assets/fonts/`, así que funciona sin conexión. Licencia SIL OFL 1.1 (`assets/fonts/OFL.txt`).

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
