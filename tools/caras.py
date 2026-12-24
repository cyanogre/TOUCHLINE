#!/usr/bin/env python3
"""Láminas de rostros -> data/game/caras.js (docs/CARAS.md).

  python3 tools/caras.py reducir lamina-grande.png data/caras/m-pelo.png     # 1536x1024 -> 768x512, escalado simple
  python3 tools/caras.py empaquetar                                          # data/caras/*.png -> data/game/caras.js

Cada lámina tiene 24 retratos de 128x128 (6 x 4). Las de pelo y cara llevan colores clave: fondo magenta, pelo azul,
camiseta verde, piel melocotón, diadema amarilla. Al empaquetar, cada píxel pasa a ser «qué es» (piel, pelo, tela…) y
«cómo de iluminado está» (12 tonos): el juego (js/cara.js) pone los colores de cada persona y la luz se conserva.
En pantalla cada cara mide 64x64, como el Profe: se pinta a 128 y se hace la media de cada cuatro píxeles.
La del reparto (8 columnas y 5 filas: reposo, inspiración, dos bocas y parpadeo) guarda sus propios colores. Necesita Pillow y numpy.
"""
import base64, colorsys, io, os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N, COLS, ROWS, T = 128, 6, 4, 12
LINE, SKIN, WARM, HAIR, SHIRT, WHITE, BAND, EYE, IRIS, STUB = range(1, 11)     # qué es cada píxel
BROW = {'m': 46, 'f': 48}                                      # por encima manda la capa del pelo
FACE_X = (40, 88)                                              # por debajo de las cejas, la cara manda entre estas columnas
BANDS = {('f', 20)}                                            # peinados con diadema
DIMPLES = {('m', 4), ('f', 4)}                                 # hoyuelos: dos arquitos, no dos manchas
CAST = ('paca', 'evaristo', 'noa', 'anselmo', 'samu', 'rocio', 'profe')   # columnas de data/caras/reparto.png

LUM = np.array([.3, .59, .11])


def cells(im):
    w, h = im.width // COLS, im.height // ROWS
    return [im.crop((c * w, r * h, c * w + w, r * h + h)) for r in range(ROWS) for c in range(COLS)]


def reduce(im):
    """Escalado simple a la mitad: la media de cada cuatro píxeles, sin mezclar los que no se parecen (borde y fondo)."""
    a = np.asarray(im.convert('RGB').resize((COLS * N * 2, ROWS * N * 2), Image.NEAREST)).astype(int)
    q = np.stack([a[y::2, x::2] for y in (0, 1) for x in (0, 1)]); ref = q[3]
    w = (np.abs(q - ref).sum(-1) < 70)[..., None]
    a = ((q * w).sum(0) / w.sum(0)).round().astype(np.uint8)
    return Image.fromarray(a).quantize(256, method=Image.Quantize.MEDIANCUT, kmeans=6, dither=Image.Dither.NONE)


def hsv(a):
    v = a.max(-1); d = v - a.min(-1); s = np.where(v > 0, d / np.maximum(v, 1), 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = np.maximum(d, 1e-6)
    h = np.where(v == r, ((g - b) / k) % 6, np.where(v == g, (b - r) / k + 2, (r - g) / k + 4)) * 60
    return np.where(d == 0, 0, h), s, v / 255


def scale(x, xs):
    """Luz -> tono de 0 (brillo) a 11 (sombra más honda), por tramos."""
    return np.clip(np.rint(np.interp(x, xs[::-1], [11, 9, 7, 5, 3, 1.5, 0])), 0, T - 1).astype(int)


def codes(cell, band=False):
    """Color clave -> (qué es, tono). La piel se mide respecto a la luz media de ese retrato."""
    a = np.asarray(cell.convert('RGB')).astype(float)
    h, s, v = hsv(a); L = a @ LUM
    m = np.full((N, N), SKIN)
    m[(s < .30) & (L < 190) & (L > 46)] = STUB
    m[(L < 46)] = LINE
    m[(h >= 95) & (h <= 172) & (s > .4) & (v > .17)] = SHIRT
    m[(h >= 205) & (h <= 264) & (s > .36) & (a[..., 2] > 50)] = HAIR
    if band: m[(h >= 30) & (h <= 62) & (s > .62) & (v > .5)] = BAND
    m[(h >= 272) & (h <= 335) & (s > .4)] = 0
    m[(m == 0) & (v < .42)] = LINE                             # el borde se mezcla con el fondo: es trazo
    y, x = np.mgrid[:N, :N]
    eyes = (y > 50) & (y < 76) & (x > 40) & (x < 88)
    m[eyes & (s < .22) & (L > 150)] = WHITE
    skin = m == SKIN
    base = np.median(L[skin & (y > 30) & (y < 90)]); hue = np.median(h[skin & (L > base * .9)])
    m[skin & (h < hue - 6) & (L > base * .5)] = WARM           # mejillas, labios, punta de la nariz
    tone = np.zeros((N, N), int)
    q = (m == SKIN) | (m == WARM); tone[q] = scale(L / base, [1.2, 1.1, 1.0, .88, .74, .58, .40])[q]
    tone[m == HAIR] = scale(L, [165, 135, 108, 84, 62, 42, 24])[m == HAIR]
    q = m == SHIRT; tone[q] = scale(L / np.median(L[q]), [1.6, 1.35, 1.06, .86, .68, .5, .34])[q]
    tone[m == BAND] = scale(L, [235, 215, 190, 165, 140, 110, 80])[m == BAND]
    tone[m == STUB] = scale(L / base, [1.2, 1.1, 1.0, .88, .74, .58, .40])[m == STUB]
    return m, tone


def blobs(mask):
    lab = np.zeros((N, N), int); out = []
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]: continue
        k = len(out) + 1; lab[y, x] = k; st = [(y, x)]; comp = []
        while st:
            p = st.pop(); comp.append(p)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (p[0] + dy, p[1] + dx)
                    if 0 <= q[0] < N and 0 <= q[1] < N and mask[q] and not lab[q]: lab[q] = k; st.append(q)
        out.append(comp)
    return out


def specks(m, t):
    """Fuera las motas sueltas del fondo y los agujeritos de fondo dentro del dibujo."""
    for b in blobs(m > 0):
        if len(b) < 30:
            for p in b: m[p] = 0
    for b in blobs(m == 0):
        if len(b) < 14:
            for p in b: m[p] = LINE; t[p] = 0


def flecks(m, t, L):
    """Brillos del pelo tan claros que parecían piel: son pelo."""
    for b in blobs(np.isin(m, (SKIN, WARM, STUB))):
        if len(b) > 24: continue
        ring = {(p[0] + dy, p[1] + dx) for p in b for dy in (-1, 0, 1) for dx in (-1, 0, 1)} - set(b)
        ring = [m[q] for q in ring if 0 <= q[0] < N and 0 <= q[1] < N]
        if sum(v in (HAIR, LINE) for v in ring) > .8 * len(ring) and HAIR in ring:
            for p in b: m[p] = HAIR; t[p] = 1 if L[p] > 140 else 3 if L[p] > 100 else 6


def inpaint(m, t, hole):
    """Rellena con la piel de alrededor."""
    hole = hole.copy(); ok = np.isin(m, (SKIN, WARM)) & ~hole
    while hole.any():
        done = []
        for y, x in zip(*np.nonzero(hole)):
            w = np.s_[max(0, y - 1):y + 2, max(0, x - 1):x + 2]
            if ok[w].any(): done.append((y, x, int(np.rint(t[w][ok[w]].mean()))))
        if not done: break
        for y, x, k in done: m[y, x] = SKIN; t[y, x] = k; ok[y, x] = True; hole[y, x] = False


def features(m, t, g, i):
    """Dónde están los ojos y la boca (para hablar y parpadear); de paso, iris y hoyuelos."""
    y, x = np.mgrid[:N, :N]
    zone = (y >= 52) & (y <= 72) & (((x >= 43) & (x <= 61)) | ((x >= 66) & (x <= 84)))
    W = zone & (m == WHITE)
    for lo, hi in ((43, 61), (66, 84)):
        side = zone & (x >= lo) & (x <= hi)
        if (W & side).sum() < 4:
            W |= side & (m == LINE) & (y >= 53) & (y < 65)
        if not (W & side).any():
            raise ValueError(f"Ojo sin localizar en {g} {i}, x={lo}")
    ys = np.nonzero(W)[0]; top, bot = int(np.percentile(ys, 4)), int(np.percentile(ys, 96))      # los dos ojos, a la misma altura
    eyes = []
    for x0, x1 in ((43, 61), (66, 84)):
        side = (x >= x0) & (x <= x1); w = W & side
        xs = np.nonzero(w)[1]; a, c = int(xs.min()), int(xs.max())
        near = side & (m == LINE) & (x >= a - 4) & (x <= c + 4) & (y >= top - 4) & (y <= bot + 2)
        m[near] = EYE
        xs = np.nonzero(near | w)[1]
        P = near & (x > a) & (x < c) & (y >= top + 1) & (y <= bot + 1)      # la pupila: negro entre los blancos
        if P.sum() > 14:
            qy, qx = np.nonzero(P); cx, cy = (qx.min() + qx.max()) / 2, (qy.min() + qy.max()) / 2; rx, ry = max(2, (np.ptp(qx) + 1) / 2), max(2, (np.ptp(qy) + 1) / 2)
            r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            ring = P & (r > .34) & (r < 1.25) & (y > qy.min() + (1 if ry > 2.5 else 0)); m[ring] = IRIS; t[ring] = np.where(y > cy, 3, 8)[ring]
            if ry > 3: a1, b1 = int(cy - ry * .4) // 2 * 2, int(cx - rx * .3) // 2 * 2; m[a1:a1 + 2, b1:b1 + 2] = WHITE      # el brillo, un píxel justo de los de pantalla
        eyes.append([int(xs.min()), top - 3, int(xs.max()), bot + 1])
    zone = (x >= 50) & (x <= 78) & (y >= 77) & (y <= 90) & np.isin(m, (LINE, SKIN, WARM)) & ((m == LINE) | (t >= 9))
    def score(b): xs = [p[1] for p in b]; return (max(xs) - min(xs)) - 2.5 * abs((max(xs) + min(xs)) / 2 - 63.5)
    best = max(blobs(zone) or [[(82, 58), (82, 69)]], key=score)
    xs = [p[1] for p in best]; mid = (min(xs) + max(xs)) // 2; row = [p[0] for p in best if abs(p[1] - mid) < 3] or [best[0][0]]
    a, b = min(xs), max(xs)
    if b - a < 9: a, b = 58, 69
    if (g, i) in DIMPLES:
        spot = (((x >= 38) & (x <= 53)) | ((x >= 75) & (x <= 90))) & (y > 70) & (y < 90) & np.isin(m, (SKIN, WARM, STUB, LINE)) & ((t > 4) | (m == STUB) | (m == LINE)) & (np.roll(m > 0, 4, 1) & np.roll(m > 0, -4, 1))
        inpaint(m, t, spot)
        for k, dx in ((-3, 1), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 1)):
            for px in (a - 5 + dx, b + 5 - dx): t[min(row) - 1 + k, px] = 6; m[min(row) - 1 + k, px] = WARM
    return {'o': eyes, 'b': [int(a), int(b), int(min(row))]}


def hair_layer(m, t, brow, g):
    """Solo el peinado: por encima de las cejas, todo; por debajo, el pelo que cae por los lados y su trazo."""
    hair = np.isin(m, (HAIR, BAND)); x0, x1 = FACE_X
    keep = np.zeros_like(hair)
    for comp in blobs(hair):
        ys, xs = [p[0] for p in comp], [p[1] for p in comp]
        if min(ys) >= brow - 10 and x0 <= min(xs) and max(xs) < x1: continue      # cejas, barba, bigote
        for p in comp:
            if g == 'm' and p[0] > brow and x0 - 2 <= p[1] <= x1 + 1: continue    # la barba no es peinado
            if g == 'f' and brow <= p[0] <= 63 and x0 + 2 <= p[1] < x1 - 2: continue
            keep[p] = True
    grow = keep.copy()
    for _ in range(3):
        g2 = grow.copy(); g2[1:] |= grow[:-1]; g2[:-1] |= grow[1:]; g2[:, 1:] |= grow[:, :-1]; g2[:, :-1] |= grow[:, 1:]; grow = keep | (g2 & (m == LINE)) | grow
    out = m.copy()
    for y in range(N):
        for x in range(N):
            if keep[y, x]: continue
            face = x0 <= x < x1 and (y < 100 or g == 'm')
            if y < brow:
                if y >= brow - 11 and x0 < x < x1 - 1 and not grow[y, x] and m[y, x] in (LINE, HAIR, STUB): out[y, x] = SKIN; t[y, x] = 4
            else: out[y, x] = LINE if m[y, x] == LINE and grow[y, x] and not face else STUB if m[y, x] == STUB and y < brow + 12 and not face else 0
    return out, t


def pack():
    js = ["/* Generado por tools/caras.py a partir de data/caras/ — no editar a mano */", 'window.TL_CARAS = window.TL_CARAS || {};']
    for g in ('m', 'f'):
        src = [os.path.join(ROOT, 'data/caras', f'{g}-{k}.png') for k in ('pelo', 'cara')]
        layers, info = [], []
        for i, c in enumerate(cells(Image.open(src[0]).convert('RGB'))):
            m, t = codes(c, (g, i) in BANDS); specks(m, t); flecks(m, t, np.asarray(c).astype(float) @ LUM); layers.append(hair_layer(m, t, BROW[g], g))
        for i, c in enumerate(cells(Image.open(src[1]).convert('RGB'))):
            m, t = codes(c); specks(m, t); info.append(features(m, t, g, i)); layers.append((m, t))
        atlas = np.zeros((6 * N, 8 * N), np.uint8)
        for i, (m, t) in enumerate(layers):
            m, t = m.copy(), t.copy(); m[124:] = m[123]; t[124:] = t[123]                        # el busto llega hasta abajo
            t[~np.isin(m, (SKIN, WARM, HAIR, SHIRT, BAND, IRIS, STUB))] = 0
            atlas[i // 8 * N:i // 8 * N + N, i % 8 * N:i % 8 * N + N] = np.where(m > 0, m * 16 + 2 + t, 0)
        buf = io.BytesIO(); Image.fromarray(atlas).save(buf, 'PNG', optimize=True)
        info = str(info).replace(' ', '').replace("'", '"')
        js.append(f"window.TL_CARAS.{g.upper()} = {{ brow: {BROW[g]}, marks: {info},\n  png: 'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}' }};")
    im = Image.open(os.path.join(ROOT, 'data/caras/reparto.png')).convert('RGB'); rows = []
    turns = Image.open(os.path.join(ROOT, 'data/caras/giros.png')).convert('RGBA')
    for i, k in enumerate(CAST):
        if k == 'profe':
            pack_profe(im.crop((7 * N, 0, 8 * N, 5 * N)))
            continue
        col = im.crop((i * N, 0, (i + 1) * N, 5 * N))
        st = cast_sheet(col, turns.crop((i * N, 0, (i + 1) * N, 4 * N)), k); buf = io.BytesIO()
        st.save(buf, 'PNG', optimize=True)
        rows.append(f"  {k}: 'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'")
    js.append('window.TL_CARAS.reparto = {\n' + ',\n'.join(rows) + '\n};')
    open(os.path.join(ROOT, 'data/game/caras.js'), 'w').write('\n'.join(js) + '\n')
    print('data/game/caras.js', os.path.getsize(os.path.join(ROOT, 'data/game/caras.js')) // 1024, 'KB')


def cast_sheet(col, turns, name):
    """Dos posturas con cuatro gestos cada una y cuatro giros."""
    sheet = Image.new('RGBA', (8 * N, 2 * N))
    for pose in (0, 1):
        sheet.paste(cast(col, pose, name), (4 * pose * N, 0))
    for i in range(4):
        turn = turns.crop((0, i * N, N, (i + 1) * N))
        alpha = turn.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
        border = Image.new('RGBA', turn.size, (14, 12, 16, 0))
        border.putalpha(alpha.filter(ImageFilter.MaxFilter(5)))
        border.paste(turn.convert('RGB'), mask=alpha)
        sheet.paste(border, (i * N, N))
    return half(sheet)


def pack_profe(turns):
    """Cuatro fases de respiración. Los gestos se montan sobre la postura de su propia fila."""
    src = Image.open(os.path.join(ROOT, 'data/caras/profe.png')).convert('RGB')
    idle = Image.new('RGBA', (512, 128))
    talk = Image.new('RGBA', (512, 192))

    def put(sheet, index, tile):
        sheet.paste(half(tile), (index % 8 * 64, index // 8 * 64))

    for phase in range(4):
        row = phase * N
        base = cast(src.crop((0, 0, N, 4 * N)), phase, 'profe', still=True).crop((0, 0, N, N))
        for mouth in range(3):
            tile = base.copy()
            if mouth:
                x = mouth * N
                tile.paste(src.crop((x + 42, row + 63, x + 87, row + 87)), (42, 63))
            for blink, col in enumerate((0, 4, 3)):
                pose = tile.copy()
                if blink:
                    x = col * N
                    pose.paste(src.crop((x + 38, row + 42, x + 91, row + 55)), (38, 42))
                if not mouth:
                    put(idle, 4 * blink + phase, pose)
                if not blink:
                    put(talk, 4 * mouth + phase, pose)
                elif mouth and blink == 2:
                    put(talk, 14 + (mouth - 1) * 4 + phase, pose)
    for i in range(4):
        tile = cast(turns, i, 'profe', still=True).crop((0, 0, N, N))
        put(idle if i < 2 else talk, 12 + i % 2, tile)
    for kind, sheet in [('idle', idle), ('talk', talk)]:
        sheet.save(os.path.join(ROOT, 'assets/mentor', 'neutral-' + kind + '.png'), optimize=True)


def half(im):
    """De 128 a 64 haciendo la media; el fondo no mancha los bordes."""
    a = np.asarray(im).astype(float); k = a[..., 3:] / 255
    q = lambda b: (b[0::2, 0::2] + b[1::2, 0::2] + b[0::2, 1::2] + b[1::2, 1::2]) / 4
    al = q(k); rgb = q(a[..., :3] * k) / np.maximum(al, 1e-6)
    # Eliminar magenta residual de huecos entre mechones y bordes semitransparentes.
    r, g, b = rgb.transpose(2, 0, 1)
    magenta = (np.minimum(r, b) - g > 5) & (np.abs(r - b) < .32 * np.maximum(r, b))
    near = np.asarray(Image.fromarray(al[..., 0] < 1).convert('L').filter(ImageFilter.MaxFilter(7))) > 0
    dark_spill = (g < 18) & (np.minimum(r, b) - g > 9) & (np.abs(r - b) < 14)
    rgb[(magenta & near) | dark_spill] = (14, 12, 16)
    return Image.fromarray(np.dstack([rgb, al * 255]).round().astype(np.uint8), 'RGBA')


def cast(col, pose, name, still=False):
    """Una postura completa y sus gestos dibujados, registrados sin estirar la cara."""
    A = [np.asarray(col.crop((0, r * N, N, (r + 1) * N))).astype(int) for r in (pose, 2, 3, 4)]
    h, s, v = hsv(A[0].astype(float))
    back = (A[0][..., 0] > 190) & (A[0][..., 2] > 190) & (A[0][..., 1] < 110)      # fondo fucsia
    fringe = (h >= 285) & (h <= 335) & (s > .5) & ~back
    edge = back.copy()
    for _ in range(2): e = edge.copy(); e[1:] |= edge[:-1]; e[:-1] |= edge[1:]; e[:, 1:] |= edge[:, :-1]; e[:, :-1] |= edge[:, 1:]; edge = e
    r, g, b = (A[0][..., k] for k in range(3)); rest = (np.minimum(r, b) - g > 45) & (np.abs(r - b) < .14 * np.maximum(r, b)) & ~back      # restos de magenta entre mechones
    # El fondo se mezcla con el trazo oscuro incluso por debajo del umbral de saturación.
    # El morado interior del pelo queda fuera de esta banda.
    spill = (np.minimum(r, b) - g > 8) & (r >= .55 * b) & (b >= .55 * r)
    base = A[0].copy()
    base[(edge & (fringe | spill)) | rest] = (14, 12, 16)
    m = np.where(back, 0, 1); specks(m, m.copy()); solid = np.zeros_like(back)
    for p in max(blobs(m > 0), key=len): solid[p] = True       # solo la persona: nada de la casilla de al lado
    base[back & solid] = (14, 12, 16)
    # Un píxel extra de contorno a la resolución de juego, sin unir las casillas.
    border = np.asarray(Image.fromarray(solid).convert('L').filter(ImageFilter.MaxFilter(5))) > 0
    base[border & ~solid] = (14, 12, 16)
    solid = border
    out = Image.new('RGBA', (4 * N, N))
    for r in range(1 if still else ROWS):
        f = base.copy()
        if r:
            y0, y1 = (32, 60) if r == 3 else (58, 86)
            if name == "rocio":  # Sus ojos y labios quedan más arriba en la lámina.
                y0, y1 = (35, 54) if r == 3 else (54, 74)
            ref = A[0][20:120, 20:-20]
            dy, dx = min(((dy, dx) for dy in range(-8, 9) for dx in range(-8, 9)), key=lambda d: np.abs(np.roll(A[r], d, (0, 1))[20:120, 20:-20] - ref).sum())
            B = np.roll(A[r], (dy, dx), (0, 1)); bh, bs, bv = hsv(B.astype(float))
            x0, x1 = (43, 87) if r != 3 else (34, 94)
            f[y0:y1, x0:x1] = np.where(((bh >= 285) & (bh <= 325) & (bs > .5))[y0:y1, x0:x1, None], f[y0:y1, x0:x1], B[y0:y1, x0:x1])
        out.paste(Image.fromarray(np.dstack([f.astype(np.uint8), np.where(solid, 255, 0).astype(np.uint8)]), 'RGBA'), (r * N, 0))
    return out


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'reducir': reduce(Image.open(sys.argv[2])).save(sys.argv[3], optimize=True)
    elif sys.argv[1:] == ['empaquetar']: pack()
    else: print(__doc__)
