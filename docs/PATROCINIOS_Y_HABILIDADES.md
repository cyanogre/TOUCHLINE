# Patrocinios y habilidades

## Árbol de habilidades (grafo)

Está en Club → Mánager (`js/skilltree.js` lo pinta y `js/manager.js` tiene las reglas y los efectos).

### Cómo se ve

- En el centro estás tú, con tu nivel y la experiencia como anillo.
- Salen **ocho ramas**: Táctica, Preparación física, Cantera, Negocios, Medios, Disciplina, Árbitros y Motivación.
- Cada rama empieza en una **base**, se abre en **dos** y acaba en una **maestría** (hexágono, 2 puntos).
- Medios es más larga: cada lado da un paso más antes de su maestría.
- Los **puentes** (rombos) unen dos ramas vecinas y se alcanzan desde cualquiera de las dos.
- **Tu sello** gira en una órbita pequeña alrededor del centro. Solo aparecen las habilidades que encajan con tu personalidad cuando la prensa ya te ha puesto mote.

### Qué se ve

| Estado | Aspecto | Cuándo |
|---|---|---|
| Aprendida | Brilla con el color de su rama | Ya la tienes |
| A tu alcance | Nombre visible; late si puedes pagarla | Tienes algún vecino aprendido |
| Por descubrir | Un punto en la niebla | Está al lado de algo que tienes a tu alcance |
| Oculta | No se ve | Más lejos |

Al aprender un nodo, sus vecinos aparecen con una animación: así se despliegan las ramas.

### Cómo se usa

- Se arrastra para moverse y se pellizca (o rueda, o los botones + y −) para acercar.
- ⤢ encuadra todo lo visible.
- Al tocar un nodo se abre su ficha: qué hace, cuánto cuesta y el botón para aprenderlo.
- Debajo hay una **lista** con lo mismo, para quien prefiera leer.

### Qué hace cada una

Ninguna habilidad es «un X % más» de algo que no se ve. Cada nivel es una de estas cosas:

- **Una acción:** un botón con usos contados (Órdenes en el partido, la ficha de cada persona, la hoja Dinero).
- **Una información** que antes no tenías.
- **Una garantía:** algo que ya no te puede pasar.

La ficha enseña los tres niveles, dónde se usa, cuántas veces te queda y **qué te ha dado ya** (con euros si los hay). Las reglas están en `js/oficio.js`; los textos, en `js/manager.js`.

| Rama | Habilidad | Niveles |
|---|---|---|
| Táctica | Pizarra | Cambiar de sistema en juego sin desorden · estrenar sistema no baja la conjunción · una jugada ensayada por partido (el siguiente córner; uno de cada cinco acaba en gol) |
| | Lectura del partido | Desde el minuto 15 sabes a qué juega el rival · lo sabes antes · te marcan el cambio que más daño le haría |
| | Echar el candado | 8 minutos sin que te puedan marcar (salvo penalti), sin atacar · 12 minutos · dos veces |
| | Genio de la pizarra | Los rivales no estudian tus planes anteriores, y una jugada ensayada más |
| Motivación | Charla de vestuario | Ves cómo va a sentar cada charla · palabra a solas en el descanso (+6 de media a uno) · grito desde la banda (10 minutos) |
| | Gestión de egos | Una charla más por semana · puerta cerrada cada 4 jornadas · la primera bronca la arregla el capitán |
| | Líder del vestuario | Cortar una racha no baja la moral · un partido más en el ultimátum · el primer motín te avisa a ti |
| | Vestuario de hierro | Nadie baja de «Normal» de moral |
| Física | Recuperación | Los 2, 4 o 6 titulares más cansados llegan al 100 % |
| | Aviso del fisio | 2, 4 o 6 lesiones por temporada se quedan en susto si cambias en 5 minutos |
| | Fisioterapia | Cada lesión dura 1, 2 o 3 semanas menos |
| | Infiltrar | Juega quien tenga una o dos semanas de baja; uno de cada cuatro recae |
| Cantera | Ojeadores juveniles | Pides una línea para el próximo verano · marca a los jóvenes con recorrido · ves el techo exacto |
| | Proyecto personal | 1, 2 o 3 jóvenes que crecen el doble de rápido |
| | Academia de élite | 1 o 2 canteranos más cada verano |
| | Fábrica de talento | Uno con techo de titular cada verano, y el doble por derechos de formación |
| Negocios | Negociador | Ves el mínimo del club y el sueldo · regatear el sueldo una vez por mercado · los libres no cobran prima |
| | Imagen pública | Una marca más por espacio · ves su techo · ninguna se va al pujar |
| | Mano con la directiva | Un extra para fichar por temporada · préstamos sin intereses · el presidente tapa el primer rojo |
| | Tiburón de los despachos | Una venta por mercado al 130 % de su valor |
| Medios | Ver `docs/PRENSA.md` | |
| Disciplina | Recursos | 1, 2 o 3 sanciones recurridas por temporada |
| | Código de conducta | Los 1, 2 o 3 primeros escándalos no llegan a la prensa |
| | Gabinete de crisis | Las 1, 2 o 3 primeras multas no las pagas |
| | Tolerancia cero | Roja o escándalo: devuelve dos semanas de sueldo |
| Árbitros | Ojo arbitral | Tu impresión falla menos · casi nunca · lo sabes seguro |
| | Mano izquierda | La primera protesta (o las tres primeras) sin tarjeta |
| | Manías del árbitro | Sabes quién pita y cómo es · perdona una segunda amarilla por partido |
| | Respeto arbitral | Si reclamas con razón, tu siguiente tarjeta se queda en el bolsillo |

| Puente | Une | Qué hace |
|---|---|---|
| Último arreón | Táctica y Física | Desde el minuto 75, apretar hasta el final sin cansarse |
| Cuidar a los chavales | Física y Cantera | Nadie de 21 o menos pasa más de 3 semanas de baja |
| Escaparate | Cantera y Negocios | En cada mercado, un club ofrece un 40 % más por un joven |
| Relaciones públicas | Negocios y Medios | La primera campaña de cada temporada, gratis |
| Control de daños | Medios y Disciplina | Ninguna marca rompe ni recorta por un escándalo |
| Guante blanco | Disciplina y Árbitros | La sanción por ciclo llega a las 7 amarillas, no a las 5 |
| Carácter | Árbitros y Motivación | Con uno menos, 15 minutos como si no faltara nadie |
| Mentalidad ganadora | Motivación y Táctica | 5 minutos sin encajar después de marcar |

### Órdenes en el partido

- El botón **Órdenes** está junto a la mentalidad, con el número de órdenes que puedes dar ya. Con el candado echado, enseña los minutos que quedan.
- Con el candado no se puede gritar ni arrear: nadie sube.
- **Resultado rápido, o saltar hasta el final:** las da tu ayudante cuando toca (grito desde el 60 si no ganas, candado si ganas por uno al final, arreón desde el 76). Si solo saltas unos minutos, siguen siendo tuyas.
- **Aviso del fisio:** el partido se para y te deja cambiar con un toque.

### Equilibrio

Con **todas** las habilidades a la vez, unas tres décimas de punto más por partido (1.200 partidos simulados: de 1,30 a 1,60 en un club masculino y de 1,93 a 2,27 en uno femenino). Ninguna suelta decide la liga: como mucho, algo más de una décima.

### Partidas antiguas

Conservan lo aprendido, con los efectos nuevos, y pueden **repartir los puntos otra vez** (una vez, desde el árbol).

## Patrocinios

Están en Club → Comercial (`js/sponsors.js`; el valor de cada espacio sale de `js/commerce.js`).

### Espacios y marcas

Hay cuatro espacios:

- **Camiseta**
- **Proveedor técnico**
- **Manga**
- **Nombre del estadio**: si lo firmas, el estadio pasa a llevar el nombre de la marca.

Cada espacio lo quieren hasta tres marcas. Cada marca tiene:

- **Logo**: generado a partir de su nombre y su sector.
- **Carácter**:
  - **Sólida**: fijo alto y contratos largos.
  - **Por objetivos**: menos fijo y una prima por cada victoria.
  - **Arriesgada**: paga más, pero puede quebrar y a parte de la afición no le gusta.
- **Condición** (casi siempre):

| Condición | Qué pide | Qué paga |
|---|---|---|
| Objetivo deportivo | Acabar entre los N primeros (lo que se espera del club) | +6 % de fijo; si fallas, rebaja un 20 % o no renueva |
| Estrellas en sus anuncios | Tus tres mejores graban anuncios: algo de moral menos de vez en cuando | +10 % de fijo |
| Exclusividad de sector | Ninguna otra marca de su sector en el club | +6 % de fijo |
| Cláusula de imagen | Puede romper el contrato si hay un escándalo gordo | +8 % de fijo |
| Primas de copa | Paga por cada partido de copa que ganes | Prima aparte |

### Negociar

- **Firmar** acepta la oferta tal cual.
- **Negociar** abre la mesa:
  - pides más o menos fijo (en pasos del 5 %);
  - cambias la duración (de 1 a 4 temporadas);
  - aceptas o quitas la condición. Sin ella, pagan menos de base y les cuesta más decir que sí.
- Cada marca tiene un **techo que no ves** (entre un 4 % y un 20 % más, según su carácter). Pedir otra duración o quitar la condición lo baja.
- Respuestas:
  - Si pides por debajo del techo, **aceptan**.
  - Si te pasas un poco, **contraofertan** con su límite, y lo puedes aceptar con un botón.
  - Si te pasas mucho, **se enfadan**.
- La **paciencia** se ve en palabras: de «Encantados de hablar» a «A punto de levantarse». Si se acaba, la marca **se levanta de la mesa** y desaparece.
- La paciencia se recupera con las semanas, y de vez en cuando llega otra marca interesada.
- **Que pujen**: una vez por temporada en cada espacio libre. Las marcas suben su oferta, pero alguna se ofende y se va.

### Relación

Firmado el contrato, la marca tiene una relación contigo: Encantados, Contentos, Tranquilos, Mosqueados o Al borde de romper.

- **Al firmar:** empieza más alta si aceptaste su oferta y más baja si apretaste mucho.
- **Cada partido:** sube con las victorias y baja con las derrotas.
- **Final de temporada:** sube si cumples su condición o tu objetivo, y baja si no.
- **Escándalos:** todas las marcas se mosquean. Las de cláusula de imagen pueden romper el contrato o recortarlo.
- **Al acabar el contrato:**
  - Si están contentas, te ofrecen **renovar**, a veces pagando más. La oferta sale la primera de la lista, con un aviso en el buzón.
  - Si no, se van.

### Logos de las marcas

Cada una de las 41 marcas tiene su identidad propia (`js/marcas.js`):

- **Símbolo** dibujado a mano que cuenta qué es: un globo con meridianos, un aerogenerador, una gota con un rayo, un lince, una percha, una red de portería…
- **Colores propios** y una **tipografía** con carácter (15 familias: con serifa, condensadas, redondeadas, futuristas, de píxeles o caligráficas).
- **Composición propia**:
  - símbolo y nombre;
  - nombre en dos colores;
  - rótulo pequeño encima o debajo;
  - nombre dentro de un óvalo o de una etiqueta inclinada;
  - nombre con una etiqueta al lado.

Se pinta de tres maneras:

- **Logo completo** sobre su placa, en las fichas de las ofertas y de los contratos.
- **Icono** (el símbolo dentro de su forma: círculo, cuadrado, hexágono o escudo), en los huecos pequeños.
- **A una tinta**, como se estampa en la camiseta: el patrocinador en el pecho, el símbolo del proveedor en el lado del corazón y la marca de la manga en la manga.

Las tipografías vienen de Google Fonts. Solo se piden las letras que usa cada marca y solo al abrir los patrocinios. Los anchos de los textos están medidos con la fuente real, así que el logo no se descoloca mientras carga. Sin conexión se ve con una fuente parecida del sistema.

### Camiseta

Arriba de la sección se dibuja **vuestra camiseta**:

- los colores y el dibujo de la equipación;
- la marca principal en el pecho;
- el logo del proveedor técnico;
- la marca de la manga en la manga.

Al lado, el nombre del estadio y un resumen de los cuatro espacios.

### Economía

Lo que vale cada espacio no cambia: camiseta 18 %, proveedor 9 %, estadio 8 % y manga 5 % de la base comercial. Las ofertas salen un 5 % más bajas y la negociación suele recuperarlo.

Simulación de una temporada, firmando las ofertas sólidas tal cual (saldo sobre salarios, de media):

| Lo que se firma | Saldo sobre salarios |
|---|---|
| Los cuatro espacios | +4 % (de −10 % a +12 %) |
| Solo camiseta y proveedor | −3 % (de −13 % a +2 %) |

Por eso la pretemporada pide también la manga.

### Partidas nuevas y antiguas

- **Partidas nuevas:** los cuatro espacios empiezan libres. La pretemporada guiada pide firmar camiseta, proveedor y manga antes del primer partido; el nombre del estadio es opcional.
- **Partidas antiguas:** conservan sus contratos. A las ofertas que tenían se les pone «sin condiciones».
