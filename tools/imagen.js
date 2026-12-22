#!/usr/bin/env node
/* Encarga una ilustración a Codex y la deja lista en el proyecto.
 *
 *   node tools/imagen.js assets/carrera/nombre.webp "descripción de la escena" [referencia.webp …]
 *
 * Usa el plugin oficial openai/codex-plugin-cc y la herramienta de imágenes de Codex, con la sesión de ChatGPT
 * (gasta del límite de la suscripción, no de la API: se niega a trabajar con una clave). Preparación en docs/IMAGENES.md.
 * No pisa un archivo que ya exista. Necesita Python con Pillow para pasar a WebP.
 */
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const root = path.join(__dirname, '..');
const plugin = process.env.CODEX_PLUGIN || path.join(os.homedir(), 'codex-plugin-cc');
const script = path.join(plugin, 'plugins/codex/scripts/codex-companion.mjs');
const ESTILO = 'painterly gouache with visible blocky brush texture, muted warm night palette, cinematic light';
const fin = t => { console.error(t); process.exit(1); };

const [dest, scene, ...refs] = process.argv.slice(2);
if (!dest || !scene) fin('Uso: node tools/imagen.js destino.webp "descripción" [referencias…]');
const out = path.resolve(root, dest);
if (fs.existsSync(out)) fin(`Ya existe ${dest}: elige otro nombre o bórralo antes.`);
if (!fs.existsSync(script)) fin(`Falta el plugin en ${plugin} (mira docs/IMAGENES.md).`);
const st = spawnSync('codex', ['login', 'status'], { encoding: 'utf8' });
if (st.error) fin('Falta Codex: npm install -g @openai/codex');
if (!/ChatGPT/.test(st.stdout + st.stderr)) fin('Codex no tiene sesión de ChatGPT: codex login --device-auth');

const look = refs.length ? refs : ['assets/carrera/ascenso.webp', 'assets/carrera/destitucion.webp'];
const prompt = `Use your built-in image generation tool (never the CLI/API fallback) to create exactly ONE illustration for this football manager game, then stop. Do not edit any file.
First look at ${look.join(' and ')} with view_image and match that illustration style exactly (${ESTILO}).
Scene: ${scene}
Landscape 3:2. No text, letters, numbers, logos, badges, brands or watermark. No real people.
When done, reply only with the absolute path of the generated image. If the tool fails, reply with the exact error and stop.`;
const r = spawnSync('node', [script, 'task', prompt], { cwd: root, encoding: 'utf8', timeout: 9 * 60e3 });
const png = ((r.stdout || '').match(/\/\S+generated_images\/\S+\.png/) || [])[0];
if (!png || !fs.existsSync(png)) fin(`No ha salido imagen:\n${(r.stdout || '') + (r.stderr || '')}`);
const py = spawnSync('python3', ['-c', 'import sys\nfrom PIL import Image\nm=Image.open(sys.argv[1]).convert("RGB");m.thumbnail((1160,1160),Image.LANCZOS);m.save(sys.argv[2],quality=82,method=6);print(m.size)', png, out], { encoding: 'utf8' });
if (py.status) fin(py.stderr);
console.log(`${dest} ${py.stdout.trim()} ${Math.round(fs.statSync(out).size / 1024)} KB`);
