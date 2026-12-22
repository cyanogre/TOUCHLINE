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

En **Mercado → Buscar** (y Libres):

- Por defecto solo salen **los que vendrían a tu club**, así que la lista ya no empieza por estrellas que nunca firmarían. El último desplegable deja verlos todos; entonces, quien no vendría lo pone en su fila.
- **«Lo que puedo pagar»** enseña este mismo presupuesto (el del cartel de arriba) y compara con él lo que te costaría de entrada cada uno: el traspaso que pide su club (con la rebaja si está en venta) o la prima si es libre. Antes comparaba el valor con el saldo, y salían jugadores por los que luego pedían más.

## En qué se gasta: decisiones con nombre y precio (`js/eco.js`)

Todo se mide en **semanas de sueldos** del club, así que cuesta lo mismo, en proporción, a un grande que a un pequeño. En pantalla se ve siempre en euros. No existe en el modo torneo.

### El plan del año

En verano, desde la segunda temporada y hasta que cierra el mercado. Se elige una vez:

| Plan | Qué da | Qué pide | Si sale mal |
|---|---|---|---|
| A por todas | 8 semanas de sueldos ahora | Acabar dos puestos más arriba. Si ya te pedían la liga, también la final de copa | Ese dinero sale de la caja en verano y baja mucho la confianza |
| Como hasta ahora | Nada | Lo de siempre | Lo de siempre |
| Apretarse el cinturón | 4 semanas al acabar | Acabar con más caja de la que apunta el ritmo de ahora | Baja la confianza |

### Fichar a plazos

En 2 pagos (+5 %) o en 3 (+10 %): una parte ahora y el resto los próximos veranos. No se puede deber más de 30 semanas de sueldos. Los plazos salen en «Lo que viene».

### Ciudad deportiva

Cinco obras con tres niveles (5, 10 y 18 semanas de sueldos; 5, 8 y 12 semanas de grúas), de una en una. Cada nivel cuesta después un 0,5 % de una semana de sueldos.

| Obra | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Clínica | Cámara hiperbárica: 2 semanas menos de baja, cada 8 jornadas | Cada 5 | Cada 3 |
| Gimnasio | Tu mejor veterano no pierde media en verano | Los dos mejores | Los tres |
| Residencia de la cantera | Un canterano más cada verano | En el filial crecen hasta el 88 % de su techo (no el 80 %) | Otro canterano más |
| Campos de entrenamiento | Los fichajes se adaptan en 3 semanas, no en 5 | La conjunción no baja de «Se entienden» | Concentración: toda la plantilla al 100 %, una vez por temporada |
| Red de ojeadores | Un chollo por mercado: mejora tu once y cuesta un 25 % menos | Dos | Tres |

Son del club: si cambias de equipo, se quedan.

### Prima por ganar

Antes de un partido prometes 0,4 semanas de sueldos. El equipo aprieta la primera media hora y **solo se paga si ganas**. Una cada 4 jornadas.

### Campañas

Cada una hace una cosa, y antes de lanzarla se ve **cuánta gente y cuánto dinero** traerá. Al acabar, un correo con las cuentas.

| Campaña | Para qué |
|---|---|
| Camiseta nueva | Dinero. Mejor en buena racha; una por temporada |
| Redes | Aficionados que se quedan |
| Anuncio con las estrellas | Algo de cada, y cuatro jugadores hartos de rodar |
| Media temporada de abono | Socios que pagan ya lo que queda; una por temporada |
| Colegios y hospitales | +4 de confianza, y los escándalos hacen la mitad de daño |
| Gira de verano | Dinero ahora, piernas cargadas en agosto |

Debajo de la afición se dice lo que valen 1.000 aficionados más: tantos socios y tantos euros al año.

### Obras del estadio y préstamos

- **Ampliar** dice cuánta gente más irá, cuánto dejará al año y en cuántas temporadas se paga (de 2 a 8, casi siempre). Antes costaba el doble y tardaba 12 o más.
- **Los préstamos** se cuentan en euros: cuánto pagas a la semana y cuánto te acaban costando.

### Lo que viene

En la hoja Dinero: obras que acaban, campañas, plazos, premio de liga y carnés, con su fecha.

## Fichar para revender: ya no es dinero gratis (`js/market.js`)

Antes se podía fichar a un agente libre (o una ganga de «En venta») y revenderlo en el acto con la venta rápida: en una sola jornada, un club de la Liga Española 2 con 2,5 M sacaba unos 17 M. Ahora:

- **Recién llegado.** Quien ficha por tu club no se puede traspasar en el mismo mercado: ni venta rápida, ni lista de transferibles, ni ofertas de otros clubes. Se puede vender desde la siguiente ventana que quede a 6 jornadas o más (si llega en verano o entre medias, en invierno; si llega en invierno o a final de temporada, el verano siguiente). Su ficha lo dice («Acaba de llegar: no se puede traspasar hasta el mercado de invierno»), y también la nota del contrato antes de firmar y el correo del fichaje. Cederle sí se puede. Las cesiones de ida y vuelta no borran la marca.
- **Prima de fichaje de los libres.** Un agente libre no cuesta traspaso, pero pide una prima por firmar: la mitad de su valor (un 30 % si tiene 31 años o más, porque tiene menos pretendientes). La habilidad de negociación la rebaja. Se ve en la lista de Libres («prima 450K»), en la nota del contrato y en el correo, y cuenta en «Fichajes» de la contabilidad. Sigue saliendo mucho más barato que un traspaso.
- **Lo que queda:** comprar barato en verano y vender en invierno sigue siendo posible, pero ahora pide caja, hueco en la plantilla y en los sueldos, y medio año de espera. En una prueba, un club con 7 M que solo se dedicaba a eso sacaba unos 4 M en media temporada, casi siempre con jóvenes libres cuyo valor está en el potencial.

## La contabilidad de cada jornada

Al acabar cada jornada se compara la contabilidad del club (`S.fin`) con la de la jornada anterior. Lo que no está en ninguna partida sale como «Otras cosas». Lo del final de temporada (premios) y del verano (carnés, fichajes) se suma a la primera jornada de la temporada siguiente.

Partidas: carnés de socio, taquilla, palcos, bar, tele, patrocinios, camisetas y tienda, tour y museo, tiendas por el mundo, gira, premios, ventas de jugadores, derechos de formación, venta de terrenos · sueldos, cuerpo técnico, fichajes, préstamos, marketing, multas, obras y rescisiones, y «sin factura» (las cloacas).

## Las tiendas son del club

Si cambias de club (te echan o fichas por otro), las tiendas que abriste se quedan en el que dejas y el nuevo empieza sin ninguna. La carta de bienvenida lo dice.

## Lo que cuesta una tienda (con precios de verdad)

Los costes son los del mundo real (`js/tiendas.js`). Cada formato tiene sus metros y su gente, y cada ciudad su alquiler por metro, según población y poder adquisitivo: unos 100 euros al mes en Valencia, 270 en Madrid, 500 en Londres y 900 en Nueva York.

| Formato | Qué es | Metros | Empleados | Abrir (Valencia · Madrid · Londres · Nueva York) | Tarda |
|---|---|---|---|---|---|
| Quiosco | Un puesto en un centro comercial | 25 | 2 | 73.000 € · 77.000 € · 90.000 € · 96.000 € | 3 semanas |
| Tienda | Un local a pie de calle | 200 | 8 | 510.000 € · 735.000 € · 1,1 M€ · 1,6 M€ | 8 semanas |
| Megastore | Varias plantas en la mejor calle | 1.500 | 45 | 4,8 M€ · 6,8 M€ · 10 M€ · 14,5 M€ | 16 semanas |

- **Abrir** = obras y montaje por metro (más caros donde todo es más caro) más el **traspaso** del local (seis meses de alquiler para una tienda, un año para una megastore). El quiosco no lleva traspaso.
- **Cada semana** se paga el alquiler y el personal; el estudio de mercado los enseña por separado.
- **Cerrar** cuesta romper el contrato (unos tres meses de alquiler) y despedir al personal (un mes).
- **Lo que vende** depende de la gente que entra y tiene un techo por metro: una tienda pequeña en una ciudad enorme se llena y no vende más. El techo va de unos 400.000 euros al año en un quiosco a unos 33 millones en una megastore.
- **La afición:** en tu ciudad, los de siempre (más cuanto más grande eres); en el resto de tu país, un club pequeño casi no tiene, y un gigante, en todas partes; fuera, solo la fama, y algo más si tienes una estrella de ese país. En el fútbol femenino se venden muchas menos camisetas, pero los locales cuestan lo mismo.

Para que te hagas una idea: un gigante con una megastore en su ciudad vende unos 29 millones al año, gana unos 8 y la amortiza en una temporada. Un club pequeño gana con una tienda en su ciudad, pierde con una megastore y no tiene nada que hacer en Londres. En Nueva York o Tokio, con esos alquileres, solo salen las cuentas a un gigante con una estrella de allí.

## Llevar una tienda (puede ir mal)

Una tienda no se abre y ya. En su ficha (Club, Tiendas) se ve cómo está y qué pide:

- **Pedido de cada mes.** El género llega cada cuatro semanas. Se elige cuánto pedir:
  - **Justo:** cuesta poco, pero si de pronto se vende más (un título, un fichaje sonado) te quedas sin camisetas y la gente se va sin comprar. Con las estanterías vacías la tienda además se deja antes.
  - **Normal:** algo de margen para las buenas rachas.
  - **De sobra:** nunca falta, pero el almacén cuesta cada semana, y lo que sobra se malvende en el outlet cuando llega la equipación nueva o cuando se va la estrella (sus camisetas ya no las quiere nadie).
- **Estado.** Con las semanas la tienda se deja (escaparate viejo, gente sin formar) y vende menos: de «Impecable» a «Hecha un desastre» hay casi un tercio de ventas. **Ponerla al día** cuesta semana y media de alquiler y personal. Un problema sin resolver la deja antes.
- **Problemas que piden una decisión.** De vez en cuando (más si la tienda está dejada) llega uno, con un correo, un aviso en el Inicio y la decisión en la ficha:
  - butrón (alarma, o el seguro, que sube la prima);
  - la caja no cuadra (auditoría, despedir al encargado o creerle; no siempre es quien parece);
  - camisetas falsas en la puerta (denunciar o sacar una básica con menos margen);
  - el casero sube el alquiler (aceptar, regatear o mudarse);
  - la plantilla quemada (refuerzos o una prima);
  - error de imprenta en el nombre de la estrella (destruir o venderla como edición limitada, que a veces se hace viral);
  - firma de autógrafos (llena la tienda, pero el jugador vuelve más cansado);
  - una avería;
  - pintadas del rival (limpiar o un mural con la peña).

  **Si no decides en tres semanas, pasa lo que suele pasar**, y casi nunca es lo mejor.

Lo que cuestan los problemas, los arreglos y el género que se tira va a «Tiendas por el mundo» en la contabilidad.

## Tirón comercial (js/sponsors.js)

Lo que pagan las marcas y lo que se vende no depende solo de la talla del club: depende de cómo vas **ahora** frente a lo que se esperaba en verano.

- **Lo esperado:** el puesto que le tocaba al club por plantilla al empezar la temporada (`S.board.rank`).
- **Cómo vas:** el puesto actual (cuenta más a partir de la jornada 8) y la racha de los últimos cinco partidos. Ganarle a un club bastante más grande da un empujón, y las copas también suman.
- **El tirón** se mueve cada semana hacia ese valor, sin saltos. En verano se calma: lo que queda se nota en la talla del club.
- **En palabras:** Disparado, Al alza, Normal, A la baja y Por los suelos. Se ve arriba del todo en Club, Comercial, con el porqué («Se esperaba que fuerais 15º y vais 2º, ganando casi todo»), y en la hoja del dinero si se sale de lo normal.
- **Lo que mueve:**
  - las ofertas de patrocinio, incluidas las que esperan sin firmar, que suben o bajan cada semana (hasta el doble disparado y un cuarto menos por los suelos);
  - las renovaciones;
  - las camisetas y la tienda del estadio;
  - las tiendas por el mundo.
- **Ofertas jugosas:** con el tirón al alza o disparado, a veces una marca llama a la puerta, como mucho una cada seis semanas:
  - si el espacio está libre, su oferta entra la primera, con la etiqueta «Te busca»;
  - si ya tienes marca, ofrece bastante más y se hace cargo de romper el contrato. Tú eliges: cambiar, pedir a la tuya que iguale (si la relación es buena suele igualar casi todo; si no, no llega) o quedarte con la tuya, que lo agradece.
  - La oferta caduca a las cuatro semanas.
- Los contratos ya firmados pagan lo pactado: el tirón se cobra al firmar, al renovar y en las ventas.
