# Ilustraciones con Codex

Las ilustraciones nuevas se pueden encargar a Codex desde Claude Code. Gastan del límite de la suscripción de ChatGPT, no de la API.

## Preparación (una vez por sesión: el contenedor es temporal)

1. En la red del entorno tienen que estar permitidos `auth.openai.com` y `chatgpt.com`. No hace falta `api.openai.com`.
2. Instalar Codex y el plugin oficial:

```bash
npm install -g @openai/codex
```

```bash
git clone --depth 1 https://github.com/openai/codex-plugin-cc ~/codex-plugin-cc
```

3. En `~/.codex/config.toml`, para que solo acepte la cuenta de ChatGPT:

```toml
forced_login_method = "chatgpt"
cli_auth_credentials_store = "file"
```

4. Iniciar sesión con el código que sale en pantalla. `~/.codex/auth.json` es una credencial: nunca va al repositorio.

```bash
codex login --device-auth
```

## Encargar una imagen

```bash
node tools/imagen.js assets/carrera/nombre.webp "descripción de la escena"
```

- El estilo se toma de `ascenso.webp` y `destitucion.webp`. Para una variante, se añade la imagen de partida como último dato.
- Tarda alrededor de un minuto. No pisa archivos que ya existan.
- Hay que mirarla antes de usarla: sin texto, sin marcas y sin gente real (`PRODUCT.md`).
- Al añadirla al juego, apuntarla en `CORE` de `sw.js` para que funcione sin conexión.

## Hechas así

- `assets/carrera/banquillos.webp` y `banquillos-f.webp`: la ficha del entrenador rival.
- Las láminas de rostros de `data/caras/`: cinco encargos con colores clave, pasados a pixel art con `tools/caras.py` (`docs/CARAS.md`).
