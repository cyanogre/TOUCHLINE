#!/usr/bin/env python3
"""Láminas de rostros -> data/game/caras.js (docs/CARAS.md).

  python3 tools/caras.py muestrear lamina-grande.png data/caras/m-pelo.png   # 1536x1024 -> 384x256, un píxel por píxel
  python3 tools/caras.py reparto lamina-grande.png data/caras/reparto.png     # personajes: una columna cada uno, 4 gestos
  python3 tools/caras.py empaquetar                                         # data/caras/*.png -> data/game/caras.js

Cada lámina tiene 24 retratos de 64x64 (6 x 4) con colores clave: fondo magenta, pelo azul, camiseta verde, piel melocotón.
Al empaquetar, cada píxel pasa a ser un código de 0 a 15 y el juego (js/cara.js) lo pinta con los colores de cada persona.
Necesita Pillow y numpy.
"""
import base64, colorsys, io, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N, COLS, ROWS = 64, 6, 4
LINE, SK, HAIR, SHIRT, WHITE, STUB = 1, 2, 7, 11, 14, 15      # piel 2-6, pelo 7-10, camiseta 11-13 (de claro a oscuro)
BROW = {'m': 23, 'f': 24}                                      # por encima manda la capa del pelo
STUBBLE = {'m': (16, 17, 18), 'f': ()}
WISPS = {'m': (), 'f': (3,)}                                  # peinados con mechones de solo trazo: no se afinan
CAST = ('paca', 'evaristo', 'noa', 'anselmo', 'samu', 'rocio')   # columnas de data/caras/reparto.png
FACE_X = (20, 44)                                              # por debajo de las cejas, la cara manda entre estas columnas


def sample(cell, colors=24):
    """Rejilla fija: en cada celda gana el color que más la ocupa (el centro cuenta más; el trazo oscuro, un poco más)."""
    q = cell.convert('RGB').quantize(colors, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE)
    pal = np.array((q.getpalette() + [0] * 768)[:colors * 3]).reshape(-1, 3)
    a, s = np.asarray(q), cell.width // N
    dark = np.where(pal @ np.array([.3, .59, .11]) < 40, 1.25, 1)
    w = np.ones((s, s)); w[1:-1, 1:-1] = 2.2
    out = np.zeros((N, N, 3), np.uint8)
    for y in range(N):
        for x in range(N):
            b = a[y * s:y * s + s, x * s:x * s + s]
            out[y, x] = pal[(np.bincount(b.ravel(), w.ravel(), minlength=len(pal)) * dark).argmax()]
    return Image.fromarray(out)


def cells(im):
    w, h = im.width // COLS, im.height // ROWS
    return [im.crop((c * w, r * h, c * w + w, r * h + h)) for r in range(ROWS) for c in range(COLS)]


def codes(cell):
    """Color clave -> código. Los tonos de piel se miden respecto al tono base de ese retrato."""
    a = np.asarray(cell.convert('RGB')).astype(float)
    lum = a @ np.array([.3, .59, .11])
    out = np.zeros((N, N), np.uint8)
    skin = []
    for y in range(N):
        for x in range(N):
            r, g, b = a[y, x]
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            h *= 360; l = lum[y, x]
            if 285 <= h <= 330 and s > .45 and v > .35: c = 0
            elif 205 <= h <= 262 and s > .38 and b > 42: c = HAIR + (0 if l > 118 else 1 if l > 88 else 2 if l > 55 else 3)
            elif 95 <= h <= 165 and s > .4 and v > .25: c = SHIRT + (0 if l > 150 else 1 if l > 95 else 2)
            elif l < 48: c = LINE
            elif s < .14 and l > 170: c = WHITE
            elif s < .30 and l < 200: c = STUB
            else: c = SK; skin.append((y, x))
            out[y, x] = c
    if skin:
        L = np.array([lum[p] for p in skin])
        hist, edges = np.histogram(L[L > 110], 40)
        base = edges[hist.argmax()] + (edges[1] - edges[0]) / 2
        for p in skin:
            k = lum[p] / base
            out[p] = SK + (0 if k > 1.05 else 1 if k > .93 else 2 if k > .80 else 3 if k > .62 else 4)
    return out


def cast(im):
    """Cada columna, un personaje; filas: cerrada, entreabierta, abierta, parpadeo. El dibujo base no se mueve: de las otras
    filas solo se toman la boca o los ojos, alineados al píxel con la primera."""
    s = im.width // COLS
    out = Image.new('RGBA', (COLS * N, ROWS * N))
    for c in range(COLS):
        col = im.crop((c * s, 0, c * s + s, im.height)).convert('RGB').quantize(30, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE).convert('RGB')
        A = [np.asarray(col.crop((0, r * s, s, r * s + s))).astype(int) for r in range(ROWS)]
        fr = []
        for r in range(ROWS):
            top = A[0][8:80, 8:-8]
            dy, dx = min(((dy, dx) for dy in range(-6, 7) for dx in range(-6, 7)), key=lambda d: np.abs(np.roll(A[r], d, (0, 1))[8:80, 8:-8] - top).sum())
            fr.append(np.asarray(sample(Image.fromarray(np.roll(A[r], (dy, dx), (0, 1)).astype(np.uint8)), 30)))
        base = fr[0].copy(); base[61:] = base[60]
        b = base.astype(int); solid = ~((b[..., 0] > 150) & (b[..., 2] > 150) & (b[..., 1] < 90))
        fringe = solid & (np.minimum(b[..., 0], b[..., 2]) > 40) & (b[..., 1] < np.minimum(b[..., 0], b[..., 2]) * .42)
        dark = b @ np.array([.3, .59, .11]) < 46
        solid, line = outline(solid, solid & (dark | fringe), CAST[c] in ('noa', 'samu'))   # pelo y barba negros: no se afinan
        base[line] = (14, 12, 16); base[~solid] = (255, 0, 255)
        edge = np.zeros_like(solid)                            # el contorno de fuera no cambia con los gestos
        edge[1:-1, 1:-1] = solid[1:-1, 1:-1] & ~(solid[:-2, 1:-1] & solid[2:, 1:-1] & solid[1:-1, :-2] & solid[1:-1, 2:])
        for r in range(ROWS):
            f = base.copy()
            y0, y1 = ((36, 50) if r in (1, 2) else (20, 36) if r == 3 else (0, 0))
            f[y0:y1, 19:46] = np.where((solid & ~edge)[y0:y1, 19:46, None], fr[r][y0:y1, 19:46], base[y0:y1, 19:46])
            a = f.astype(int); clear = (a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 90)
            out.paste(Image.fromarray(np.dstack([f, np.where(clear, 0, 255).astype(np.uint8)]), 'RGBA'), (c * N, r * N))
    return out


def hair_layer(c, brow, g):
    """Solo el peinado: por encima de las cejas, todo; por debajo, el pelo que cae por los lados y su trazo."""
    hair = (c >= HAIR) & (c < HAIR + 4)
    x0, x1 = FACE_X
    lab = np.zeros((N, N), int); comps = []                    # manchas de pelo unidas
    for y in range(N):
        for x in range(N):
            if not hair[y, x] or lab[y, x]: continue
            k = len(comps) + 1; lab[y, x] = k; st = [(y, x)]; comp = []
            while st:
                p = st.pop(); comp.append(p)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        q = (p[0] + dy, p[1] + dx)
                        if 0 <= q[0] < N and 0 <= q[1] < N and hair[q] and not lab[q]: lab[q] = k; st.append(q)
            comps.append(comp)
    keep = np.zeros_like(hair)
    for comp in comps:
        ys, xs = [p[0] for p in comp], [p[1] for p in comp]
        top, inside = min(ys), x0 <= min(xs) and max(xs) < x1
        if top >= brow - 5 and inside: continue                # cejas, barba, bigote
        for p in comp:
            if g == 'm' and p[0] > brow and x0 - 1 <= p[1] <= x1: continue      # la barba no es peinado
            if g == 'f' and brow <= p[0] <= 31 and x0 + 1 <= p[1] < x1 - 1: continue
            keep[p] = True
    out = c.copy()
    for y in range(N):
        for x in range(N):
            if keep[y, x]: continue
            near = keep[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any()
            face = x0 <= x < x1 and (y < 50 or g == 'm')
            if y < brow:
                if y >= brow - 5 and x0 < x < x1 - 1 and not near and c[y, x] != 0: out[y, x] = SK + 1
            else: out[y, x] = LINE if c[y, x] == LINE and near and not face else STUB if c[y, x] == STUB and y < brow + 6 and not (x0 <= x < x1) else 0
    return out


# ---------------------------------------------------------------- Retoque a mano
# Ojos (7 columnas, de fuera a dentro; el otro se dibuja en espejo) y bocas (10 columnas, centradas).
# L trazo · W blanco · s sombra · d sombra honda · x línea de piel · punto: piel · espacio: lo que haya
EYES = {
    'normal':  ['.LLLLL.', 'LWPPWL.', '.WPPW..', '..ss...'],
    'redondo': ['.LLLL..', 'LWPPWL.', 'LWPPWL.', '.WPPW..', '..ss...'],
    'serio':   ['LLLLLLL', '.WPPWL.', '..PPs..', '.......'],
    'rasgado': ['.......', '.LLLLLL', 'LWPPW..', '..ss...'],
    'caido':   ['.ssss..', 'LLLLLL.', '.WPPWL.', '..ss...'],
    'abierto': ['.LLLLL.', 'LWWWWWL', 'LWWPPWL', 'LWWPPWL', '.LWWWL.', '..sss..'],
    'cansado': ['.LLLLL.', 'LWPPWL.', '.WPPW..', '.dssd..', '..dd...'],
}
MOUTHS = {
    'recta':   ['.LLLLLLLL.', '..........', '...ssss...'],
    'corta':   ['..LLLLLL..', '..........', '...ssss...'],
    'sonrisa': ['L........L', '.LLLLLLLL.', '...ssss...'],
    'seria':   ['..LLLLLL..', '.L......L.', '...ssss...'],
    'gruesa':  ['..dd..dd..', '.LLLLLLLL.', '..dddddd..', '...ssss...'],
    'media':   ['........L.', '.......L..', '.LLLLLL...', '...sss....'],
    'morro':   ['...d..d...', '..LLLLLL..', '...dddd...'],
}
# Por cada cara: ojos, boca y fila de la boca. None: se queda como está dibujado
RETOUCH = {
    'm': [('redondo', 'sonrisa', 40), ('serio', 'seria', 42), ('caido', 'gruesa', 39), ('normal', 'media', 39), ('normal', 'sonrisa', 39), ('serio', 'recta', 40),
          ('cansado', 'seria', 42), ('abierto', 'corta', 41), ('rasgado', 'recta', 40), ('serio', 'seria', 40), ('normal', 'corta', 42), ('normal', 'sonrisa', 39),
          ('serio', 'recta', 40), ('redondo', 'corta', 40), ('normal', 'corta', 41), ('normal', 'corta', 42), ('normal', 'recta', 40), ('caido', 'recta', 40),
          ('normal', 'recta', 40), ('normal', None, 41), ('caido', None, 41), ('normal', None, 40), ('normal', None, 41), ('serio', 'recta', 40)],
    'f': [('redondo', 'sonrisa', 40), ('normal', 'recta', 43), ('rasgado', 'gruesa', 40), ('normal', 'media', 40), ('normal', 'sonrisa', 40), ('serio', 'recta', 41),
          ('cansado', 'corta', 42), ('abierto', 'morro', 41), ('rasgado', 'morro', 40), ('normal', 'corta', 41), ('normal', 'corta', 42), ('redondo', 'corta', 41),
          ('serio', 'recta', 41), ('redondo', 'morro', 40), ('caido', 'corta', 41), ('rasgado', 'corta', 42), ('serio', 'recta', 41), ('normal', 'gruesa', 40),
          ('redondo', 'morro', 41), ('normal', 'corta', 41), ('normal', 'corta', 41), ('caido', 'seria', 41), ('normal', 'corta', 41), ('normal', 'corta', 42)],
}
INK = {'L': LINE, 'P': LINE, 'W': WHITE, '.': SK + 1, 's': SK + 2, 'd': SK + 3, 'x': SK + 4}
BASE_SKIN = SK + 1


def retouch(c, g, i):
    """Ojos y boca limpios y simétricos. Devuelve también dónde han quedado, para hablar y parpadear."""
    eye, mouth, my = RETOUCH[g][i]
    ey = 28
    c[24:39, 44:52] = c[24:39, 12:20][:, ::-1]                 # las dos orejas, iguales
    brow = c[21:28, 21:43]; brow[brow == LINE] = HAIR + 3      # cejas: siempre del color del pelo
    if g == 'f' and i == 5: c[21:28, 30:34][c[21:28, 30:34] >= HAIR] = BASE_SKIN
    for y in range(ey - 1, ey + 6):                            # fuera los ojos viejos (la ceja se respeta)
        for x in list(range(20, 31)) + list(range(33, 44)):
            if not (HAIR <= c[y, x] < HAIR + 4) and c[y, x] != 0 and not (x in (20, 43) and c[y, x] == LINE): c[y, x] = BASE_SKIN
    T = EYES[eye]; y0 = ey
    box = [99, 99, 0, 0]
    for r, row in enumerate(T):
        for k, ch in enumerate(row):
            for x in (22 + k, 41 - k):
                y = y0 + r
                if ch == '.' or (HAIR <= c[y, x] < HAIR + 4 and ch != 'W' and r == 0): continue
                c[y, x] = INK[ch]
            if ch in 'WP': box = [min(box[0], 22 + k), min(box[1], y0 + r), max(box[2], 22 + k), max(box[3], y0 + r)]
    span = [28, 35, my]
    if mouth:
        M = MOUTHS[mouth]
        for y in range(max(37 if mouth == 'media' else 38, my - 3), my + 6):
            for x in range(24, 40):
                if c[y, x] in (LINE, SK, SK + 2, SK + 3, SK + 4) and y < 46: c[y, x] = BASE_SKIN
        for r, row in enumerate(M):
            for k, ch in enumerate(row):
                if ch != '.': c[my + r, 27 + k] = INK[ch]
        line = max(range(len(M)), key=lambda r: M[r].count('L'))
        xs = [27 + k for k, ch in enumerate(M[line]) if ch == 'L']
        span = [xs[0], xs[-1], my + line]
    return {'b': span, 'o': [box, [63 - box[2], box[1], 63 - box[0], box[3]]]}


def outline(solid, line, keep=False):
    """Contorno de un píxel: cerrado donde falta y sin dobleces donde sobra. Devuelve (sólido, trazo)."""
    solid, line = solid.copy(), line.copy()
    H = 60
    def open_(y, x): return any(not (0 <= y + dy < N and 0 <= x + dx < N) or not solid[y + dy, x + dx] for dy, dx in ((-1, 0), (0, 1), (0, -1)) ) or (y + 1 < N and not solid[y + 1, x])
    seen = np.zeros_like(solid)                                # motas sueltas
    for y in range(N):
        for x in range(N):
            if not solid[y, x] or seen[y, x]: continue
            st, comp = [(y, x)], []; seen[y, x] = True
            while st:
                p = st.pop(); comp.append(p)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        q = (p[0] + dy, p[1] + dx)
                        if 0 <= q[0] < N and 0 <= q[1] < N and solid[q] and not seen[q]: seen[q] = True; st.append(q)
            if len(comp) < 9:
                for p in comp: solid[p] = False; line[p] = False
    for y in range(H):
        for x in range(N):
            if solid[y, x] and not line[y, x] and open_(y, x): line[y, x] = True
    if not keep:
        again = True
        while again:
            again = False
            for y in range(N):
                for x in range(N):
                    if not (solid[y, x] and line[y, x] and open_(y, x)): continue
                    near = [(y + dy, x + dx) for dy, dx in ((-1, 0), (1, 0), (0, 1), (0, -1)) if 0 <= y + dy < N and 0 <= x + dx < N]
                    if y >= H - 1 and x in (0, N - 1): continue
                    if all(not solid[q] or line[q] for q in near): solid[y, x] = False; line[y, x] = False; again = True
    return solid, line


def tidy(c, keep=False):
    solid, line = outline(c > 0, c == LINE, keep)
    out = np.where(solid, np.where(line, LINE, c), 0).astype(np.uint8)
    for y in range(1, 60):                                     # píxeles huérfanos dentro del pelo
        for x in range(1, N - 1):
            if HAIR <= out[y, x] < HAIR + 4:
                n = out[y - 1:y + 2, x - 1:x + 2].ravel()
                if (n == out[y, x]).sum() == 1 and ((n >= HAIR) & (n < HAIR + 4)).sum() >= 8: out[y, x] = np.bincount(n[n != out[y, x]]).argmax()
    return out


def pack():
    js = ["/* Generado por tools/caras.py a partir de data/caras/ — no editar a mano */", 'window.TL_CARAS = window.TL_CARAS || {};']
    for g in ('m', 'f'):
        src = [os.path.join(ROOT, 'data/caras', f'{g}-{k}.png') for k in ('pelo', 'cara')]
        if not all(map(os.path.exists, src)): continue
        hair = [hair_layer(codes(c), BROW[g], g) for c in cells(Image.open(src[0]))]
        face = [codes(c) for c in cells(Image.open(src[1]))]
        info = [retouch(c, g, i) for i, c in enumerate(face)]
        for i in STUBBLE[g]:                                   # barba de tres días: que se note
            c = face[i]; beard = np.zeros_like(c, bool); beard[37:52, 19:45] = True
            c[beard & np.isin(c, (SK, STUB))] = STUB
        for i, c in enumerate(face): c[61:] = c[60]; face[i] = tidy(c)
        for c in hair: c[61:] = np.where((c[60] >= HAIR) & (c[60] < SHIRT) | (c[60] == LINE), c[60], 0)
        for i, c in enumerate(hair):                           # el peinado se afina puesto en una cabeza
            if i in WISPS[g]: continue
            full = np.where(c > 0, c, face[0]); full[:BROW[g]] = c[:BROW[g]]
            full = tidy(full); low = c[BROW[g]:] > 0
            c[:BROW[g]] = full[:BROW[g]]; c[BROW[g]:] = np.where(low, full[BROW[g]:], 0)
        atlas = np.zeros((6 * N, 8 * N), np.uint8)
        for i, c in enumerate(hair + face): atlas[i // 8 * N:i // 8 * N + N, i % 8 * N:i % 8 * N + N] = c
        im = Image.fromarray(atlas * 17, 'L'); buf = io.BytesIO()
        im.convert('L').save(buf, 'PNG', bits=4, optimize=True)
        info = str(info).replace(' ', '').replace("'", '"').replace('None', 'null')
        js.append(f"window.TL_CARAS.{g.upper()} = {{ brow: {BROW[g]}, marks: {info},\n  png: 'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}' }};")
    who = os.path.join(ROOT, 'data/caras/reparto.png')
    if os.path.exists(who):
        im = Image.open(who).convert('RGBA'); rows = []
        for i, k in enumerate(CAST):
            st = Image.new('RGBA', (4 * N, N))
            for r in range(4): st.paste(im.crop((i * N, r * N, i * N + N, r * N + N)), (r * N, 0))
            buf = io.BytesIO(); st.quantize(48, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(buf, 'PNG', optimize=True)
            rows.append(f"  {k}: 'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'")
        js.append('window.TL_CARAS.reparto = {\n' + ',\n'.join(rows) + '\n};')
    open(os.path.join(ROOT, 'data/game/caras.js'), 'w').write('\n'.join(js) + '\n')
    print('data/game/caras.js', os.path.getsize(os.path.join(ROOT, 'data/game/caras.js')) // 1024, 'KB')


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'muestrear':
        out = Image.new('RGB', (COLS * N, ROWS * N))
        for i, c in enumerate(cells(Image.open(sys.argv[2]).convert('RGB'))): out.paste(sample(c), (i % COLS * N, i // COLS * N))
        out.save(sys.argv[3], optimize=True)
    elif len(sys.argv) == 4 and sys.argv[1] == 'reparto': cast(Image.open(sys.argv[2])).save(sys.argv[3], optimize=True)
    elif sys.argv[1:] == ['empaquetar']: pack()
    else: print(__doc__)
