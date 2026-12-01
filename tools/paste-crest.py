#!/usr/bin/env python3
"""Pega un escudo propio en las imágenes de escudos (masculino y femenino).
Uso: python3 tools/paste-crest.py <imagen> <nombre-archivo> <ID_M|-> <ID_F|->
Quita el fondo blanco, recorta, guarda en assets/escudos/propios/ y lo pega en su casilla."""
import json, sys
from PIL import Image, ImageDraw
src, name, idm, idf = sys.argv[1:5]
A = json.loads((lambda s: s[s.index('{'):s.rindex('}') + 1])(open('data/game/escudos.js', encoding='utf8').read()))
im = Image.open(src).convert('RGBA'); w, h = im.size
for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
    if im.getpixel(seed)[3] and min(im.getpixel(seed)[:3]) > 200: ImageDraw.floodfill(im, seed, (255, 255, 255, 0), thresh=40)
im = im.crop(im.getbbox()); im.save(f'assets/escudos/propios/{name}.png')
for g, cid in (('M', idm), ('F', idf)):
    if cid == '-': continue
    a = A[g]; at = Image.open(f'assets/escudos/escudos-{g}.png').convert('RGBA')
    cw, ch = at.width / a['cols'], at.height / a['rows']; i = a['ids'].index(cid)
    x0, y0, W, H = round(i % a['cols'] * cw), round(i // a['cols'] * ch), round(cw), round(ch)
    sc = min(W * 0.94 / im.width, H * 0.94 / im.height)
    t = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
    at.paste((0, 0, 0, 0), (x0, y0, x0 + W, y0 + H)); at.alpha_composite(t, (x0 + (W - t.width) // 2, y0 + (H - t.height) // 2))
    at.save(f'assets/escudos/escudos-{g}.png', optimize=True)
print('ok', name)
