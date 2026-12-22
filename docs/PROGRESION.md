# Progresión: el juego te lleva de la mano

Al empezar, el mánager solo maneja lo esencial. El resto se desbloquea a medida que dirige partidos. Lo cuenta el Profe en `js/unlock.js` y en la tarjeta «Tu camino» de Inicio, y cada hito deja un correo en el buzón. Lo que aún no está disponible se ve con candado y dice cuándo llega: así se sabe qué viene sin que estorbe.

## Pretemporada guiada

En una partida nueva no se juega hasta dejar el club listo. En Inicio, en lugar de «Jugar», sale la lista:

1. **Firmar los patrocinadores**: camiseta, proveedor técnico y manga. El nombre del estadio es opcional, porque cambia el nombre del estadio. Sin esos tres, un club medio pierde algo de dinero en la temporada.
2. **Aprender las primeras habilidades**: los 2 puntos del principio, en el árbol.
3. **Equipar el alma** (solo en el modo fantasía).
4. **Confirmar el once**.

Cada paso te lleva a su sitio y el Profe lo explica señalando dónde tocar (sin Profe, un aviso corto). Al terminar se abre el partido. Después, la tarjeta **Pendiente** de Inicio recuerda lo que conviene atender: puntos sin gastar, camiseta, proveedor o manga sin marca, marcas que quieren renovar, almas sin equipar y la ciudad del club para las tiendas. Código: `js/setup.js`.

## Desde el primer día

| Pestaña | Disponible |
|---|---|
| Inicio | Próximo partido (en directo o resultado rápido), directiva, buzón, noticias, escuela del Profe y finanzas |
| Plantilla | Primer equipo |
| Tácticas | Todo |
| Liga | Todo, copas incluidas |
| Mercado | Buscar, libres y mis ventas |
| Club | Resumen, Comercial (patrocinios y afición) y Mánager (árbol de habilidades) |

## El Profe te lleva de la mano

Cada hito se aprende con el Profe, siempre:

1. Te cuenta qué llega.
2. Te lleva él mismo a la pantalla (por ejemplo, Club → Comercial).
3. Te enseña cada parte señalándola: los socios, el precio de las entradas, el marketing…

Lo que no tiene pantalla propia se explica la primera vez que pasa, en el mismo sitio:

- **La primera rueda de prensa:** el objetivo y la temperatura de la sala, los gustos del periodista, las cartas y cómo se gastan, la evasiva, el comodín y el reloj. El reloj no empieza hasta que acaba la explicación.
- **El primer asunto del club:** qué ha pasado y que cada respuesta tiene consecuencias.
- **La primera previa:** que lo que digas se juega el domingo.

Sin el Profe, el juego te lleva igual a la pantalla nueva y te lo resume en un aviso. En el buzón queda un correo con la explicación completa. Lo que enseña el Profe está en `js/unlock.js` (`tour` de cada hito y `FIRST`).

## Hitos

Las jornadas cuentan en liga, sumando todas las temporadas.

| Cuándo | Qué se desbloquea | Dónde |
|---|---|---|
| Jornada 1 | Ruedas de prensa tras los partidos que dan que hablar, desde el primero (el Profe la presenta al acabarlo) | Al pitido final |
| Jornada 2 | Vida del club: eventos del día a día | Calendario |
| Jornada 3 | Vestuario (momentos, charlas, pesos pesados) y jugadores en venta de otros clubes | Plantilla · Mercado |
| Jornada 5 | Socios y taquilla (carné, entradas, día de partido) y marketing | Club → Comercial |
| Jornada 7 | Cuerpo técnico e historial de traspasos | Club → Técnicos · Mercado |
| Jornada 8 | Prima por ganar | Tácticas |
| Jornada 9 | Filial y cantera, y previa de los partidos grandes | Plantilla · Antes del partido |
| Jornada 11 | Panel TOUCHLINE//OS, ampliar presupuesto salarial, fichar a plazos y préstamos | Inicio · Club |
| Mitad de temporada (desde la jornada 12) | Cesiones | Mercado |
| Jornada 14 | Ciudad deportiva | Club → Ciudad deportiva |
| Segunda temporada | El plan del año | Buzón · hoja Dinero |
| Segunda temporada | Ampliar el estadio y los palcos, y tiendas por el mundo | Club → Comercial · Club → Tiendas |
| Desde la segunda temporada, jornada 8, si te dejas untar | Las cloacas: la corrupción (secreta: no sale en «Tu camino» ni como pestaña bloqueada; alguien intenta untarte y solo se abre si aceptas). Ver `docs/CLOACAS.md` | Club → Cloacas |

## Excepciones

- **Préstamos:** si el saldo se pone en rojo antes de la jornada 11, se desbloquean en ese momento. Es una urgencia.
- **Funcionamiento de fondo:** lo bloqueado sigue funcionando, solo que aún no lo decides tú. El filial juega su liga, los socios pagan su carné y el cuerpo técnico trabaja con lo que hay.
- **Generación pausada:** los eventos y los momentos del vestuario no aparecen hasta que se desbloquean, para que no caduquen sin que el mánager pueda verlos.
- **Modo torneo:** todo está disponible desde el principio, menos las cloacas, que no existen en ese modo.
- **Partidas guardadas antiguas:** si ya estaban en marcha, se abren con todo desbloqueado.
