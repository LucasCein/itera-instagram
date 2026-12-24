"""Papeles de «La dirección y el terreno»: sobre, chapa, etiquetas, almanaque, ficha y tipografías. python scripts/estudio/direccion_tex.py"""
import math
import os
import random

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(RAIZ, 'public', 'estudio', 'direccion', 'tex')
os.makedirs(D, exist_ok=True)
INTER = '/usr/share/fonts/opentype/inter/Inter-{}.otf'
SITIO = 'tunegocio.com.ar'


def fuente(nombre, size=40):
    p = os.path.join(D, nombre + '.ttf')
    if not os.path.exists(p):
        f = TTFont(os.path.join(RAIZ, 'public', 'fonts', nombre + '.woff2'))
        f.flavor = None
        f.save(p)
    return ImageFont.truetype(p, size)


def papel(w, h, color, semilla, fuerza=1.0):
    r = np.random.default_rng(semilla)
    n = np.zeros((h, w), np.float32)
    for e, a in ((3, 2.4), (20, 2.4), (140, 3.0)):
        z = r.normal(0, 1, (h // e + 2, w // e + 2)).astype(np.float32)
        n += np.asarray(Image.fromarray(z).resize((w, h), Image.BICUBIC)) * a * fuerza
    c = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    im = Image.fromarray(np.clip(c + n[..., None], 0, 255).astype(np.uint8))
    d, q = ImageDraw.Draw(im, 'RGBA'), random.Random(semilla)
    for _ in range(w * h // 14000):
        x, y, a, l = q.uniform(0, w), q.uniform(0, h), q.uniform(0, 6.3), q.uniform(6, 24)
        d.line((x, y, x + math.cos(a) * l, y + math.sin(a) * l), fill=(80, 60, 40, q.randint(8, 26)), width=1)
    return im


def centrado(d, x, y, s, f, fill):
    a = d.textbbox((0, 0), s, font=f)
    d.text((x - (a[0] + a[2]) / 2, y - (a[1] + a[3]) / 2), s, font=f, fill=fill)


def ajusta(d, s, nombre, ancho, tope=400):
    k = tope
    while d.textlength(s, font=fuente(nombre, k)) > ancho:
        k -= 4
    return fuente(nombre, k)


fuente('anton')

# sobre vía aérea, con la dirección escrita a mano
w, h = 1500, 1000
im = papel(w, h, '#FFF9EA', 1)
d = ImageDraw.Draw(im, 'RGBA')
b, paso = 62, 96
for i, x in enumerate(range(-paso, w + 2 * paso, paso)):
    c = (206, 52, 46, 255) if i % 2 else (52, 92, 170, 255)
    for y in (0, h - b):
        d.polygon([(x + 30, y), (x + 30 + paso * 0.62, y), (x + paso * 0.62 - 8, y + b), (x - 8, y + b)], fill=c)
for i, y in enumerate(range(-paso, h + 2 * paso, paso)):
    c = (206, 52, 46, 255) if i % 2 else (52, 92, 170, 255)
    for x in (0, w - b):
        d.polygon([(x, y + 30), (x, y + 30 + paso * 0.62), (x + b, y + paso * 0.62 - 8), (x + b, y - 8)], fill=c)
im.paste(papel(w - 2 * b, h - 2 * b, '#FFF9EA', 2), (b, b))
d = ImageDraw.Draw(im, 'RGBA')
d.text((150, 300), 'Para:', font=fuente('gochihand', 150), fill=(40, 44, 90))
f = ajusta(d, SITIO, 'gochihand', w - 260, 260)
d.text((130, 510), SITIO, font=f, fill=(40, 44, 90))
d.line((140, 800, 1340, 786), fill=(40, 44, 90, 150), width=8)
sello = papel(230, 270, '#7A55E0', 3)
q = ImageDraw.Draw(sello)
q.rectangle((22, 22, 208, 248), outline=(255, 249, 234), width=8)
q.polygon([(60, 130), (115, 76), (170, 130)], fill=(255, 249, 234))
q.rectangle((78, 130, 152, 204), fill=(255, 249, 234))
im.paste(sello.rotate(0), (1150, 110))
im.save(f'{D}/sobre.jpg', quality=92)

# chapa de la dirección: esmalte azul de calle, hecha en cartulina
w, h = 1800, 340
im = papel(w, h, '#24408E', 5, 0.7)
d = ImageDraw.Draw(im)
d.rounded_rectangle((22, 22, w - 22, h - 22), 46, outline=(255, 250, 236), width=14)
centrado(d, w / 2, h / 2 + 4, SITIO, ajusta(d, SITIO, 'dmsans', w - 240, 260), (255, 250, 236))
im.save(f'{D}/chapa.jpg', quality=93)

# etiquetas clavadas con un palito
for n, a, bb, c in (('web', 'página web', '= la casa', '#FFD25C'), ('hosting', 'hosting', '= el terreno', '#BFE08A'), ('dominio', 'dominio', '= la dirección', '#A9D3F2')):
    im = papel(1100, 560, c, 20 + len(n))
    d = ImageDraw.Draw(im)
    centrado(d, 550, 190, a, ajusta(d, a, 'gochihand', 940, 270), (30, 26, 44))
    centrado(d, 550, 405, bb, fuente('gochihand', 170), (30, 26, 44))
    im.save(f'{D}/et_{n}.jpg', quality=92)

# hojas de almanaque
for i, m in enumerate(['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']):
    im = papel(520, 600, '#FFFCF3', 40 + i)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 520, 120), fill=(214, 60, 48))
    centrado(d, 260, 62, '2027', ImageFont.truetype(INTER.format('Bold'), 72), (255, 250, 238))
    centrado(d, 260, 350, m, ImageFont.truetype(INTER.format('Black'), 220), (34, 28, 42))
    im.save(f'{D}/mes{i:02d}.jpg', quality=90)

# cartel del vecino y marca que dejó la chapa
im = papel(700, 420, '#FFF4D8', 60)
d = ImageDraw.Draw(im)
d.rectangle((18, 18, 682, 402), outline=(196, 58, 44), width=12)
centrado(d, 350, 150, 'OTRO', ImageFont.truetype(INTER.format('Black'), 150), (196, 58, 44))
centrado(d, 350, 295, 'NEGOCIO', ImageFont.truetype(INTER.format('Black'), 112), (196, 58, 44))
im.save(f'{D}/otro.jpg', quality=92)

# ficha final
w, h = 1440, 1900
im = papel(w, h, '#FFFBF0', 70)
d = ImageDraw.Draw(im, 'RGBA')
for y in range(430, h - 90, 118):
    d.line((0, y, w, y), fill=(96, 140, 200, 90), width=4)
d.line((0, 330, w, 330), fill=(214, 60, 48, 200), width=7)
d.text((110, 118), 'Tu dominio, hoy:', font=fuente('gochihand', 190), fill=(30, 26, 44))
for y, a, bb in ((470, '¿A nombre de', 'quién está?'), (890, '¿Cuándo', 'vence?')):
    d.rounded_rectangle((110, y + 40, 300, y + 230), 26, outline=(30, 26, 44), width=16)
    d.text((370, y - 10), a, font=fuente('gochihand', 164), fill=(30, 26, 44))
    d.text((370, y + 160), bb, font=fuente('gochihand', 164), fill=(30, 26, 44))
d.rounded_rectangle((100, 1330, w - 100, 1590), 40, fill=(255, 210, 92))
centrado(d, w / 2, 1400, 'Si termina en .ar,', fuente('gochihand', 120), (30, 26, 44))
centrado(d, w / 2, 1520, 'lo mirás en nic.ar', fuente('gochihand', 120), (30, 26, 44))
centrado(d, w / 2, 1750, 'Guardalo.', fuente('gochihand', 190), (102, 58, 218))
im.save(f'{D}/ficha.jpg', quality=93)
print('listo', D)
