# TOUCHLINE: instrucciones del proyecto

## Sin emojis

- **Prohibido usar emojis.** Vale para el código, los textos del juego, la documentación, los commits, los PR y las respuestas al usuario.
- **Iconos:** se usan los SVG propios de `js/icons.js`, con `TL.ic('nombre')` (o `icon('nombre')` dentro de `js/ui.js`).
- **Si falta un icono, se dibuja.** Se añade a `I` en `js/icons.js` con el mismo estilo: caja de 24 × 24, trazo de 1,9, redondeado y `currentColor`. Lleva color propio solo cuando el color significa algo (oro, rojo de peligro, verde de bien…).
- **Emojis antiguos:** los que aún quedan en textos de antes son solo códigos. `js/icons.js` los cambia por su icono SVG al pintarse. No se añaden emojis nuevos.
- **En el CSS, nada de emojis** (ni en `content`): ahí no se pueden cambiar. Se usa un SVG como fondo o máscara.
- **En lienzos (canvas) y SVG, nada de emojis:** se dibuja la forma.
- **Antes de subir cambios**, tiene que pasar `node tools/sin-emojis.js`.
