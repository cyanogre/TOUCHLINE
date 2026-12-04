# El dinero: de dónde entra, por dónde se va y cómo acabarás

El código está en `js/commerce.js` (cálculos y contabilidad por jornada) y `js/ui.js` (hoja «Dinero», hoja del resultado y Presupuestos).

## Por qué la caja baja casi todas las semanas

Hay dos tipos de dinero:

- **Lo de cada semana:** tele, patrocinios, camisetas, taquilla, palcos, bar, museo y tiendas, menos sueldos, cuerpo técnico y préstamos. Para casi todos los clubes sale un poco negativo, sobre todo las semanas en que juegas fuera, porque no hay taquilla.
- **Lo que llega de golpe:** los **carnés de socio**, que se cobran en verano, y el **premio de liga**, que llega al acabar, según el puesto.

Por eso la caja baja durante la liga y la temporada cuadra igual. Antes, el «Balance previsto» repartía los carnés y el premio entre las semanas y decía que ganabas dinero mientras la caja bajaba. Ahora se separan las dos cosas.

## Dónde se ve

- **El saldo de arriba se puede tocar.** Abre la hoja **Dinero**:
  - cómo va, en palabras: Gana dinero · Cuadra · Tira de ahorros · Camino del rojo · En números rojos;
  - el saldo ahora y con cuánto acabarás la temporada al ritmo de ahora;
  - el dinero de la última jornada, partida a partida;
  - lo de cada semana, de media, partida a partida, y lo que queda;
  - lo que llega de golpe (carnés y premio);
  - avisos: patrocinios sin firmar (y lo que dejas de ingresar cada semana) o sueldos por encima de lo que permite la directiva.
- **Tras cada partido**, la hoja del resultado dice cuánto ha dejado la jornada, con las tres partidas más grandes y «Lo demás».
- **Antes de jugar** avisa si vas camino de los números rojos (al ritmo de ahora, acabarías la temporada en negativo). Toca y abre la hoja Dinero.
- **Club → Resumen → Presupuestos:** «Cada semana, de media» y «Al acabar la temporada», con un enlace al detalle.
- **Al fichar:** la nota del contrato dice con cuánto acabarías la temporada con el traspaso y su sueldo (y con cuánto ahora).

## Libre para fichajes

Es lo que puedes gastar **sin acabar la temporada en rojo**: el saldo, menos lo reservado para la ampliación salarial, menos lo que la temporada aún se va a comer si las semanas salen negativas. La previsión no cuenta copas ni Europa (no están aseguradas): es prudente.

## La contabilidad de cada jornada

Al acabar cada jornada se compara la contabilidad del club (`S.fin`) con la de la jornada anterior. Lo que no está en ninguna partida sale como «Otras cosas». Lo del final de temporada (premios) y del verano (carnés, fichajes) se suma a la primera jornada de la temporada siguiente.

Partidas: carnés de socio, taquilla, palcos, bar, tele, patrocinios, camisetas y tienda, tour y museo, tiendas por el mundo, gira, premios, ventas de jugadores, derechos de formación, venta de terrenos · sueldos, cuerpo técnico, fichajes, préstamos, marketing, multas, obras y rescisiones, y «sin factura» (las cloacas).

## Las tiendas son del club

Si cambias de club (te echan o fichas por otro), las tiendas que abriste se quedan en el que dejas y el nuevo empieza sin ninguna. La carta de bienvenida lo dice.
