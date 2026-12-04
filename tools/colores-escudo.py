#!/usr/bin/env python3
"""TOUCHLINE: los tres colores de cada escudo, para vestir al equipo con ellos.

Mira cada casilla de las imágenes de escudos (assets/escudos/escudos-M.png y -F.png), cuenta cuánto se ve cada color
de su SVG (data/db/escudos/*.svg) y se queda con los tres que más se ven: el primero es la camiseta, el segundo el
dibujo (rayas, banda...) y el tercero los remates (cuello, puños y dorsal). Si el escudo solo tiene dos colores, el
tercero es blanco o negro (el que más se distinga).

Los escudos dibujados a mano (assets/escudos/propios) no salen de un SVG: sus colores van a mano en KIT_FIX
(js/world.js) y este script se los salta. Si una casilla no se parece nada a su SVG, lo avisa al final.

Escribe data/game/colores-escudo.js.   Uso: python3 tools/colores-escudo.py
"""
import json, re, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'data', 'db', 'escudos')
txt = open(os.path.join(ROOT, 'data', 'game', 'escudos.js'), encoding='utf8').read()
ATLAS = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])

# Los escudos dibujados a mano: los que tienen sus colores en KIT_FIX (js/world.js)
w = open(os.path.join(ROOT, 'js', 'world.js'), encoding='utf8').read()
HAND = set(re.findall(r"'(C\d{4})'", w[w.index('const KIT_FIX'):w.index('function buildBase')]))

rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def dist(a, b):
    """Distancia de color parecida a la percepción («redmean»)."""
    rm = (a[0] + b[0]) / 2
    dr, dg, db = a[0] - b[0], a[1] - b[1], a[2] - b[2]
    return ((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db) ** .5


def palette(cid):
    f = os.path.join(SRC, cid + '.svg')
    if not os.path.exists(f): return []
    return sorted(set(c.upper() for c in re.findall(r'#[0-9a-fA-F]{6}\b', open(f, encoding='utf8').read())))


out, hand = {}, []
for g in ('M', 'F'):
    A = ATLAS[g]
    im = Image.open(os.path.join(ROOT, 'assets', 'escudos', f'escudos-{g}.png')).convert('RGBA')
    cw, ch = im.width / A['cols'], im.height / A['rows']
    for i, cid in enumerate(A['ids']):
        if cid in out or cid in HAND: continue
        pal = palette(cid)
        x0, y0 = round(i % A['cols'] * cw), round(i // A['cols'] * ch)
        px = [p[:3] for p in im.crop((x0, y0, x0 + round(cw), y0 + round(ch))).getdata() if p[3] > 220]
        if not pal or not px: hand.append((g, cid)); continue
        P = [rgb(h) for h in pal]
        n = [0] * len(P); hit = 0
        for p in px:
            d = [dist(p, q) for q in P]
            k = min(range(len(P)), key=d.__getitem__)
            if d[k] < 70: n[k] += 1; hit += 1
        if hit / len(px) < 0.45: hand.append((g, cid))   # casi nada cuadra con el SVG: ¿escudo nuevo dibujado a mano?
        # Colores casi iguales cuentan como uno
        order = sorted(range(len(P)), key=lambda k: -n[k])
        keep = []
        for k in order:
            if n[k] < 0.015 * hit: break
            if all(dist(P[k], P[j]) > 90 for j in keep): keep.append(k)
        cols = [pal[k] for k in keep[:3]]
        for extra in ('#FFFFFF', '#111111', '#F5B71C'):
            if len(cols) >= 3: break
            if all(dist(rgb(extra), rgb(c)) > 160 for c in cols): cols.append(extra)
        out[cid] = cols

js = ('/* Generado por tools/colores-escudo.py: los tres colores de cada escudo, del que más se ve al que menos\n'
      '   (camiseta, dibujo y remates). No editar a mano: los escudos dibujados a mano van en KIT_FIX (js/world.js). */\n'
      'window.TL_CREST_COLORS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(os.path.join(ROOT, 'data', 'game', 'colores-escudo.js'), 'w', encoding='utf8').write(js)
print(f'data/game/colores-escudo.js: {len(out)} escudos, {len(js) // 1024} KB')
print(f'Dibujados a mano, con sus colores en KIT_FIX (js/world.js): {len(HAND)}')
if hand: print('Ojo, no se parecen a su SVG (¿escudo dibujado a mano sin colores en KIT_FIX?):', ' '.join(f'{g}:{c}' for g, c in hand))
