"""Cartitas, baldosa calcárea y cielo de «Los zapatos». python scripts/estudio/zapatos_tex.py → public/estudio/zapatos/tex"""
import math
import os
import random

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(RAIZ, 'public', 'estudio', 'zapatos', 'tex')
os.makedirs(D, exist_ok=True)


def fuente(nombre, size):
    p = f'/tmp/{nombre}.ttf'
    if not os.path.exists(p):
        f = TTFont(os.path.join(RAIZ, 'public', 'fonts', nombre + '.woff2'))
        f.flavor = None
        f.save(p)
    return ImageFont.truetype(p, size)


def papel(w, h, color, semilla, renglones=None, cuadros=False, dobla=True):
    r = np.random.default_rng(semilla)
    n = np.zeros((h, w), np.float32)
    for e, a in ((4, 2.2), (24, 2.6), (160, 3.5)):
        z = r.normal(0, 1, (h // e + 2, w // e + 2)).astype(np.float32)
        n += np.asarray(Image.fromarray(z).resize((w, h), Image.BICUBIC)) * a
    im = np.clip(np.array(color, np.float32) + n[..., None], 0, 255).astype(np.uint8)
    im = Image.fromarray(im)
    d = ImageDraw.Draw(im, 'RGBA')
    if renglones:
        for y in range(renglones, h, renglones):
            d.line((0, y, w, y), fill=(90, 130, 190, 95), width=3)
        if cuadros:
            for x in range(renglones // 2, w, renglones):
                d.line((x, 0, x, h), fill=(90, 130, 190, 70), width=2)
        else:
            d.line((120, 0, 120, h), fill=(205, 80, 80, 120), width=3)
    if dobla:                                                                 # marcas de haber estado doblada en cuatro
        for a, b in (((0, h // 2), (w, h // 2 + 8)), ((w // 2, 0), (w // 2 - 6, h))):
            s = Image.new('L', (w, h), 0)
            ImageDraw.Draw(s).line((*a, *b), fill=70, width=26)
            im.paste(Image.new('RGB', (w, h), (120, 105, 85)), mask=s.filter(ImageFilter.GaussianBlur(14)))
            d.line((*a, *b), fill=(255, 255, 255, 90), width=4)
    return im


def mano(im, texto, xy, f, color, seed=1, salto=1.05, tiembla=2.0, gira=0.0, cera=False, track=0):
    """Escritura con pulso: cada letra se mueve y gira apenas; `cera` le da textura de crayón."""
    r = random.Random(seed)
    cap = Image.new('L', im.size, 0)
    x0, y = xy
    for linea in texto.split('\n'):
        x = x0
        for c in linea:
            w = f.getlength(c)
            g = Image.new('L', (int(f.size * 2), int(f.size * 2)), 0)
            ImageDraw.Draw(g).text((f.size * 0.5, f.size * 1.4), c, font=f, fill=255, anchor='ls')
            g = g.rotate(r.uniform(-tiembla, tiembla), Image.BICUBIC, center=(f.size * 0.5, f.size * 1.4))
            cap.paste(255, (int(x - f.size * 0.5), int(y - f.size * 1.4 + r.uniform(-tiembla, tiembla) * f.size * 0.008)), g)
            x += w + track
        y += f.size * salto
    if gira:
        cap = cap.rotate(gira, Image.BICUBIC, center=xy)
    if cera:
        n = np.random.default_rng(seed).normal(0, 1, (im.size[1] // 3, im.size[0] // 3)).astype(np.float32)
        n = np.asarray(Image.fromarray(n).resize(im.size, Image.BILINEAR))
        cap = Image.fromarray((np.asarray(cap) * np.clip(1.0 - np.clip(n - 0.35, 0, 1) * 0.9, 0, 1)).astype(np.uint8))
    im.paste(Image.new('RGB', im.size, color), mask=cap)
    return im


def camello(d, x, y, s, color, ancho):
    """Un camello de nena de seis años: una línea sola y dos jorobas."""
    p = [(0, 0), (0, -30), (14, -46), (28, -30), (42, -48), (56, -30), (62, -24), (70, -52), (74, -66), (90, -66), (94, -58), (80, -54), (76, -20), (64, -8)]
    d.line([(x + a * s, y + b * s) for a, b in p], fill=color, width=ancho, joint='curve')
    for a in (2, 14, 48, 62):
        d.line([(x + a * s, y - 6 * s), (x + (a + random.uniform(-3, 3)) * s, y + 30 * s)], fill=color, width=ancho)
    d.line([(x, y - 6 * s), (x + 64 * s, y - 8 * s)], fill=color, width=ancho)
    d.ellipse([x + 82 * s, y - 64 * s, x + 86 * s, y - 60 * s], fill=color)


def cartas():
    W, H = 1000, 1150
    a = papel(W, H, (236, 226, 200), 1, renglones=None)                       # hoja de obra: dorso de un remito
    mano(a, 'Queridos Reyes:', (90, 230), fuente('permanentmarker', 96), '#23252B', 3, tiembla=3)
    mano(a, 'un sábado.', (90, 540), fuente('permanentmarker', 168), '#23252B', 4, tiembla=3)
    mano(a, 'Uno solo.', (90, 800), fuente('permanentmarker', 128), '#23252B', 5, tiembla=3)
    a.save(f'{D}/carta1.png')
    b = papel(W, H, (246, 243, 232), 2, renglones=104)
    f = fuente('reeniebeanie', 230)
    mano(b, 'Reyes:', (150, 200), fuente('reeniebeanie', 170), '#1B3F9A', 6, salto=0.9)
    mano(b, 'comer\nsentada.', (150, 440), fuente('reeniebeanie', 260), '#1B3F9A', 7, salto=0.8)
    mano(b, 'Caliente,\nsi se puede.', (150, 860), fuente('reeniebeanie', 180), '#1B3F9A', 8, salto=0.9)
    b.save(f'{D}/carta2.png')
    c = papel(W, H, (244, 214, 120), 3)
    mano(c, 'Una siesta.', (90, 380), fuente('gochihand', 178), '#2A2233', 9)
    mano(c, 'Entera.', (90, 640), fuente('gochihand', 235), '#B3261E', 10)
    mano(c, 'Gracias.', (90, 900), fuente('gochihand', 150), '#2A2233', 11)
    c.save(f'{D}/carta3.png')
    e = papel(W, 1250, (250, 248, 242), 4, renglones=70, cuadros=True)
    f = fuente('schoolbell', 172)
    cols = ['#D2243C', '#2458C8', '#1E8A4A', '#D2243C']
    for i, l in enumerate(('QUE MAMÁ', 'NO MIRE', 'EL CELU EN', 'LA CENA')):
        mano(e, l, (70 + (i % 2) * 24, 220 + i * 190), f, cols[i], 20 + i, tiembla=5, cera=True, track=6)
    mano(e, 'pd: y una bici', (90, 1060), fuente('schoolbell', 112), '#6A3FC0', 31, tiembla=5, cera=True, track=3)
    d = ImageDraw.Draw(e)
    random.seed(4)
    for i, (x, k) in enumerate(((620, 1.0), (735, 0.9), (842, 0.95))):
        camello(d, x, 1165, k, ('#C77A1E', '#8A5A2C', '#C77A1E')[i], 8)
    e.save(f'{D}/carta4.png')


def baldosa():
    """Calcáreo: estrella de ocho puntas, 20×20 cm, cuatro tonos; 4×4 baldosas para que no se note la repetición."""
    N = 640
    t = Image.new('RGB', (N * 2, N * 2), '#D9CDB6')
    d = ImageDraw.Draw(t)
    c = N
    def pol(cx, cy, r1, r2, n, g, col):
        d.polygon([(cx + (r1 if i % 2 == 0 else r2) * math.cos(math.pi * i / n + g), cy + (r1 if i % 2 == 0 else r2) * math.sin(math.pi * i / n + g)) for i in range(2 * n)], fill=col)
    for sx in (0, 2 * N):
        for sy in (0, 2 * N):
            pol(sx, sy, N * 0.62, N * 0.62, 4, math.pi / 8, '#3A3D45')
            pol(sx, sy, N * 0.40, N * 0.17, 4, 0, '#D9CDB6')
    pol(c, c, N * 0.98, N * 0.46, 4, 0, '#7E3B32')
    pol(c, c, N * 0.86, N * 0.46, 4, math.pi / 4, '#7E3B32')
    pol(c, c, N * 0.60, N * 0.30, 8, 0, '#D9CDB6')
    pol(c, c, N * 0.34, N * 0.34, 8, math.pi / 8, '#3A3D45')
    pol(c, c, N * 0.20, N * 0.08, 4, math.pi / 4, '#C39A5A')
    una = t.resize((512, 512), Image.LANCZOS)
    rng = np.random.default_rng(7)
    todo = np.zeros((2048, 2048, 3), np.float32)
    alto = np.zeros((2048, 2048), np.float32)
    for i in range(4):
        for j in range(4):
            q = np.asarray(una.rotate(90 * rng.integers(4)), np.float32)
            q = q * rng.uniform(0.86, 1.06) + rng.normal(0, 3, 3)
            todo[i * 512:(i + 1) * 512, j * 512:(j + 1) * 512] = q
            alto[i * 512:(i + 1) * 512, j * 512:(j + 1) * 512] = 190 + rng.uniform(-16, 16)
    n = sum(np.asarray(Image.fromarray(rng.normal(0, 1, (2048 // e, 2048 // e)).astype(np.float32)).resize((2048, 2048), Image.BICUBIC)) * a for e, a in ((3, 4), (32, 6), (256, 9)))
    todo += n[..., None]
    g = np.minimum(np.abs((np.arange(2048) + 256) % 512 - 256), 256)
    junta = np.minimum.outer(g, g) < 4
    todo[junta] = (92, 84, 74)
    alto[junta] = 60
    Image.fromarray(np.clip(todo, 0, 255).astype(np.uint8)).save(f'{D}/piso.png')
    Image.fromarray(np.clip(alto + n * 0.4, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).save(f'{D}/piso_alto.png')


cartas()
baldosa()
print('ok')
