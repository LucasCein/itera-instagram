"""Texturas de «Un almacén con torre de control»: piso pintado como pista, etiquetas de envío y cartón. python3 scripts/estudio/torre_tex.py"""
import os
import random

import numpy as np
from fuentes import fuente
from PIL import Image, ImageDraw, ImageFilter

F = lambda peso, px: fuente('dmsans', px, peso)  # noqa: E731
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/estudio/torre/tex')
os.makedirs(S, exist_ok=True)
r = random.Random(23)
nr = np.random.default_rng(23)


def ruido(w, h, s):
    a = Image.fromarray((nr.random((max(2, h // s), max(2, w // s))) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)
    return np.asarray(a).astype(np.float32) / 255 - .5


# Piso: 16 m (x) × 44 m (y, de -18 a 26). 100 px por metro.
P = 100
W, H = 16 * P, 44 * P
X = lambda x: (x + 8) * P  # noqa: E731
Y = lambda y: (26 - y) * P  # noqa: E731
im = Image.new('RGB', (W, H), '#7E7B78')
d = ImageDraw.Draw(im)
rec = lambda x0, y0, x1, y1, c: d.rectangle((X(x0), Y(y1), X(x1), Y(y0)), fill=c)  # noqa: E731
rec(-1.75, -13, 1.75, 26, '#2B2C33')
BL, AM = '#ECE8DC', '#F2B31B'
rec(-1.62, -13, -1.54, 26, BL)
rec(1.54, -13, 1.62, 26, BL)
for i in range(8):                                              # cebra de la cabecera
    x = -1.32 + i * .36 + (.12 if i > 3 else 0)
    rec(x - .1, -12.6, x + .1, -11.2, BL)
for y in np.arange(-7.4, 26, 1.9):
    rec(-.06, y, .06, y + 1.05, BL)
n = Image.new('L', (300, 200), 0)
ImageDraw.Draw(n).text((150, 100), '09', font=F(800, 190), fill=255, anchor='mm')
im.paste(Image.new('RGB', n.size, BL), (int(X(-1.5)), int(Y(-8.9))), n)
rec(-3.9, -13, -2.5, 9, '#3A3A40')                               # calle de rodaje
rec(-3.23, -11.6, -3.17, 9, AM)
rec(-3.23, -11.66, -.03, -11.6, AM)
for y in (-4.3, 3.6):                                           # cruces
    rec(-3.2, y - .03, 5.6, y + .03, AM)
for x in (-2.2, 2.2):
    for q in (-4.3, 3.6):
        rec(x - .05, q - .7, x + .05, q + .7, AM)
        for k in range(5):
            rec(x + .1, q - .7 + k * .3, x + .16, q - .55 + k * .3, AM)
a = np.asarray(im).astype(np.float32)
mancha = ruido(W, H, 260) * .20 + ruido(W, H, 40) * .10 + ruido(W, H, 6) * .08 + ruido(W, H, 1) * .05
a *= (1 + mancha)[..., None]
im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
d = ImageDraw.Draw(im, 'RGBA')
for _ in range(60):                                             # marcas de goma sobre la pista
    x, y, w = r.gauss(0, .55), r.uniform(-11, 9), r.uniform(.05, .1)
    d.rectangle((X(x), Y(y + r.uniform(.8, 3)), X(x + w), Y(y)), fill=(12, 12, 16, r.randint(18, 60)))
im.filter(ImageFilter.GaussianBlur(.6)).save(f'{S}/piso.png')

# Cartón
w = 1024
b = np.full((w, w, 3), (196, 146, 92), np.float32)
fib = ruido(w, w, 3) * .10 + ruido(w, w, 90) * .12
raya = np.sin(np.arange(w) / w * 2 * np.pi * 70)[None, :] * .018
b *= (1 + fib + raya)[..., None]
Image.fromarray(np.clip(b, 0, 255).astype('uint8')).save(f'{S}/carton.png')

# Etiquetas: número de pedido y hora de salida.
for i, (hora, zona, col) in enumerate([('9:00', 'NORTE', '#663ADA'), ('9:10', 'CENTRO', '#E4572E'), ('9:20', 'OESTE', '#0F8B8D'), ('9:30', 'SUR', '#E0A100'), ('9:40', 'NORTE', '#663ADA'), ('9:50', 'ESTE', '#C2185B')]):
    e = Image.new('RGB', (620, 440), '#FBF9F2')
    q = ImageDraw.Draw(e)
    q.rectangle((0, 0, 620, 92), fill=col)
    q.text((26, 46), f'PEDIDO {1042 + i}', font=F(800, 56), fill='#fff', anchor='lm')
    q.text((26, 178), 'SALE', font=F(700, 50), fill='#1b1726', anchor='lm')
    q.text((594, 190), hora, font=F(800, 158), fill='#1b1726', anchor='rm')
    q.text((26, 246), zona, font=F(700, 40), fill='#1b1726', anchor='lm')
    x = 26
    while x < 590:
        k = r.choice((4, 4, 8, 12))
        q.rectangle((x, 300, x + k, 412), fill='#1b1726')
        x += k + r.choice((5, 8, 11))
    e.save(f'{S}/et{i}.png')
