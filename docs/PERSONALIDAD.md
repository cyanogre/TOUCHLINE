# Personalidad: tu imagen y tus resultados

Tu imagen y tus resultados van por separado. Puedes ser un entrenador odioso que calla a todos ganando, o uno al que todo el mundo quiere aunque pierda. Cada aspecto se mide aparte, y los resultados tapan o destapan lo que tu imagen te resta.

El código está en `js/persona.js`, `js/presion.js`, `js/prensa.js` y `js/hud.js`. Los textos, en `data/game/prensa/imagen.js`.

## Cómo te ven (Panel → Tú)

Seis aspectos, en palabras, y un veredicto de una línea.

| Aspecto | De dónde sale | Palabras |
|---|---|---|
| En el campo | Puntos de los últimos cinco partidos de liga | Arrasas · Ganas · A medias · Te cuesta · No ganas |
| La prensa | Reputación en la sala de prensa | Te adora · Te respeta · Te vigila · Va a por ti · Te odia |
| El vestuario | Moral de la plantilla | Daría la vida por ti · Está contigo · Te sigue · Duda de ti · Está contra ti |
| La afición | Opinión de la grada | Te adora · Te quiere · Te tolera · Te pita · Pide tu cabeza |
| La directiva | Confianza | Te blinda · Confía en ti · Te vigila · Duda · Busca recambio |
| La calle | Tu personalidad, si ya se te nota, tus salidas sin filtro y las cloacas | Te adoran · Caes bien · Das que hablar · Caes mal · Das asco a medio país · Escándalo andante · Huele a sobre · Bajo sospecha |

Veredictos, según cómo vas y cuánto te quieren (prensa, vestuario, afición y calle):

- **Ganando:** «Te odian, pero ganas.» · «Te quieren y ganas. Disfrútalo, que esto no dura.» · «Ganas. Lo demás, de momento, da igual.»
- **Perdiendo:** «Te quieren, pero no ganas.» · «Ni ganas ni caes bien. Mala combinación.» · «No ganas, y la paciencia se acaba.»
- **Ni una cosa ni otra:** «Caes bien. Ahora falta ganar.» · «Caes mal, y los resultados no te tapan.» · «Ni frío ni calor: aún te están mirando.»

Si ya te han puesto mote, sale debajo del veredicto.

## Los resultados tapan (o destapan) tu imagen

- **Cómo vas:** con tres partidos o más, la media de puntos de los últimos cinco. Desde 2 por partido, vas bien; con 0,8 o menos, vas mal.
- **Imagen que cuesta:** una personalidad cuesta si sus efectos te restan bastante (directiva, vestuario, afición o patrocinadores). Por ejemplo, el Machirulo, el Facha, el Juerguista, el Bocazas o el Pasota. También cuesta si llevas varias salidas «Sin filtro» recientes.
- **Lo que te resta tu imagen, cada semana** (solo si ya se te nota):

  | Cómo vas | Lo que resta |
  |---|---|
  | Bien | Una cuarta parte |
  | Normal | Todo |
  | Mal | Un 60 % más |

  También cambia el riesgo de que un patrocinador se vaya. Lo que la imagen le quita a la directiva sale en su hoja como «Tu imagen» o «Tu imagen, sin resultados que la tapen».
- **Noticias** (como mucho una cada cinco semanas):
  - imagen que cuesta y vas bien: «calla bocas», «Le odian, pero gana»…;
  - imagen que cuesta y vas mal: «Sin resultados, nadie le aguanta»…;
  - te quieren y vas mal: «La grada no suelta a…».
- **Final de tu historia:** tras el tercer capítulo de tu personalidad, el final depende de cómo vas:

  | Final | Cuándo | Directiva |
  |---|---|---|
  | El villano que gana | Imagen que cuesta, vas bien | +3 |
  | Caída sin red | Imagen que cuesta, vas mal | −5 |
  | Querido y ganador | Buena imagen, vas bien | +4 |
  | El cariño no da puntos | Buena imagen, vas mal | −1 |

## Querido, aunque pierdas

- **Te quieren** cuando la afición y el vestuario están los dos en 62 o más.
- **El cariño compra tiempo:**
  - si vas por detrás del objetivo, la directiva aprieta la mitad («la afición te arropa»);
  - si llega el ultimátum, te pide un punto menos, y el mensaje lo dice.
- **Así nace el Entrañable:** cada semana que te quieren y no vas bien, suma. Si vas mal, suma más.

## Personalidades nuevas

| Personalidad | Motes | La alimenta | Te da | Te quita |
|---|---|---|---|---|
| Juerguista | el Cubata, Míster Gin-tonic, el Último en Irse | «Sin filtro» con copas, la cena de la peña, la boda del utillero | Vestuario, sala, algo de afición | Directiva, patrocinadores |
| Entrañable | el Bonachón, Míster Abrazos, el Yerno Perfecto | Que te quieran sin ganar | Vestuario, afición | Un poco de directiva |
| Chanchullero | Don Sobres, el del Maletín, Míster Caja B | Los favores de las cloacas (`docs/CLOACAS.md`) | Nada | Directiva, afición, sala, patrocinadores |

Cada una tiene su mote en rueda de prensa, su noticia, el mensaje del Profe, tres capítulos y dos sucesos propios (`data/game/prensa/eventos-personalidad.js`). Dos sucesos nuevos sin condición, la cena de la peña y la boda del utillero, son la puerta de entrada a la juerga.

## «Sin filtro» en la rueda de prensa

Ver `docs/PRENSA.md`. En resumen:

- un uso por rueda de prensa;
- tres temas al azar: con unas copas de más, paternalista, contra el rival, contra el árbitro o contra el palco;
- va a portada seguro, y al presidente le sienta fatal;
- se paga (directiva, multas, patrocinadores), pero ganando te lo perdonan bastante más.

## Límites

Lo feo se puede ser, pero sin insultos a colectivos y sin nada sexual. Lo machista es condescendiente y se paga: multa, patrocinadores, directiva y la historia del Machirulo.
