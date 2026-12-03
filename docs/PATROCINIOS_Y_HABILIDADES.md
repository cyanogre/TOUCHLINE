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

### Nodos nuevos

| Nodo | Tipo | Efecto |
|---|---|---|
| Genio de la pizarra | Maestría de Táctica | +1,5 % de rendimiento y +1 % contra los grandes |
| Vestuario de hierro | Maestría de Motivación | La moral cae un 15 % menos; +3 de moral base |
| Ciencia del deporte | Maestría de Física | −8 % de cansancio, −10 % de lesiones y −10 % de duración de las lesiones |
| Fábrica de talento | Maestría de Cantera | +3 de potencial, +10 % de progresión y un canterano más |
| Tiburón de los despachos | Maestría de Negocios | −5 % en traspasos y salarios, +8 % en patrocinios y +3 % de presupuesto |
| Estrella mediática | Maestría de Medios | +15 % de marketing y +4 % en patrocinios |
| Tolerancia cero | Maestría de Disciplina | −10 % de tarjetas y −15 % de escándalos |
| Respeto arbitral | Maestría de Árbitros | Un nivel más de Ojo arbitral y de Mano izquierda |
| Manías del árbitro | Árbitros (nivel 2) | −5 % de tarjetas por nivel |
| Presión alta | Puente Táctica ↔ Física | Aprieta mejor cuando pierde; −5 % de cansancio |
| Cuidar a los chavales | Puente Física ↔ Cantera | +8 % de progresión de los jóvenes; sus lesiones duran un 8 % menos |
| Escaparate | Puente Cantera ↔ Negocios | +2 de potencial en los canteranos; −3 % en traspasos y salarios |
| Relaciones públicas | Puente Negocios ↔ Medios | +6 % en patrocinios y +10 % de marketing |
| Control de daños | Puente Medios ↔ Disciplina | −15 % de impacto de las polémicas y −8 % de escándalos |
| Guante blanco | Puente Disciplina ↔ Árbitros | −6 % de tarjetas y −5 % de conflictos |
| Carácter | Puente Árbitros ↔ Motivación | Charlas del descanso un 20 % mejores y −10 % de conflictos |
| Mentalidad ganadora | Puente Motivación ↔ Táctica | La mentalidad rinde un 2 % más; +2 de moral base |

Las habilidades de siempre conservan sus nombres y efectos. Los efectos se suman, con topes para que nada se dispare (por ejemplo, el cansancio no baja del 55 %).

Las partidas antiguas conservan lo aprendido. Lo que antes iba en fila ahora cuelga de la base de su rama, así que se abren caminos nuevos.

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
