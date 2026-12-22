"""Hojas del almanaque de «Última hoja». python3 scripts/estudio/ultima_tex.py → public/estudio/ultima/tex (la dietética es inventada)"""
import math
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(RAIZ, 'public', 'estudio', 'ultima', 'tex')
os.makedirs(D, exist_ok=True)
F = '/usr/share/fonts/opentype/inter/{}.otf'
ROJO, TINTA, LAPIZ = '#B5291F', '#25221F', (58, 58, 66)


def mano(size):
    p = '/tmp/caveat.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(RAIZ, 'public', 'fonts', 'caveat.woff2'))
        f.flavor = None
        f.save(p)
    f = ImageFont.truetype(p, size)
    try:
        f.set_variation_by_axes([700])
    except OSError:
        pass
    return f


def fibra(im, k=5):
    w, h = im.size
    n = Image.effect_noise((w // 2, h // 2), k * 2).resize((w, h))
    im = ImageChops.add(im, Image.merge('RGB', (n,) * 3), 1, -128)
    d, r = ImageDraw.Draw(im, 'RGBA'), random.Random(3)
    for _ in range(w * h // 7000):
        x, y, a, l = r.uniform(0, w), r.uniform(0, h), r.uniform(0, 6.3), r.uniform(6, 24)
        d.line((x, y, x + math.cos(a) * l, y + math.sin(a) * l), fill=(110, 84, 50, r.randint(8, 26)), width=1)
    return im


def hoja(nombre, mes=None, num='', dia='', nota=(), color=TINTA, pie=''):
    W, H = 1500, 1700
    im = Image.new('RGB', (W, H), '#F6EEDC')
    d = ImageDraw.Draw(im)
    if mes:
        d.text((W / 2, 150), mes, font=ImageFont.truetype(F.format('InterDisplay-Bold'), 118), fill=color, anchor='mm')
        d.line((130, 245, W - 130, 245), fill=color, width=7)
        d.text((W / 2, 665), num, font=ImageFont.truetype(F.format('InterDisplay-Black'), 860), fill=color, anchor='mm')
        d.text((W / 2, 1120), dia, font=ImageFont.truetype(F.format('InterDisplay-ExtraBold'), 112), fill=color, anchor='mm')
        d.line((130, 1205, W - 130, 1205), fill=color, width=4)
        d.text((W / 2, 1642), pie, font=ImageFont.truetype(F.format('Inter-Medium'), 38), fill='#8C8170', anchor='mm')
    if nota:                                     # letra a mano, algo torcida
        g = Image.new('RGBA', (W, 460), (0, 0, 0, 0))
        dg = ImageDraw.Draw(g)
        for k, s in enumerate(nota):
            dg.text((W / 2, 110 + 175 * k), s, font=mano(190 if len(nota) > 1 else 230), fill=(*LAPIZ, 235), anchor='mm')
        im.paste(g.rotate(2.2, resample=Image.BICUBIC), (0, 1195), g.rotate(2.2, resample=Image.BICUBIC))
    fibra(im).save(f'{D}/{nombre}.jpg', quality=94)


hoja('lluvia', 'MARZO', '12', 'JUEVES', ('Llovió todo el día.', 'Abrimos igual.'))
hoja('noche', 'AGOSTO', '7', 'VIERNES', ('Cerré 23:40.', '¡Qué día!'))
hoja('sabado', 'OCTUBRE', '17', 'SÁBADO', ('Hoy salió', 'todo bien :)'), color=ROJO)
hoja('ultima', 'DICIEMBRE', '31', 'JUEVES', (), pie='Feliz año nuevo')
hoja('blanca')
im = Image.new('RGB', (1700, 700), '#2F5D50')     # cabezal del almanaque
d = ImageDraw.Draw(im)
d.rectangle((40, 40, 1660, 660), outline='#E9D9AE', width=8)
d.text((850, 215), 'DIETÉTICA', font=ImageFont.truetype(F.format('InterDisplay-Bold'), 96), fill='#E9D9AE', anchor='mm')
d.text((850, 385), 'El Molino', font=mano(300), fill='#F8EFD6', anchor='mm')
d.text((850, 560), 'ALMANAQUE 2026', font=ImageFont.truetype(F.format('InterDisplay-Bold'), 74), fill='#E9D9AE', anchor='mm')
fibra(im).save(f'{D}/cabezal.jpg', quality=93)
for i, s in enumerate(('AVENA', 'NUECES', 'LENTEJAS', 'GARBANZOS', 'POROTOS', 'QUINOA', 'PASAS', 'ALMENDRAS', 'MAÍZ', 'LINO')):
    im = Image.new('RGB', (600, 300), '#F4ECDA')
    d = ImageDraw.Draw(im)
    d.rectangle((14, 14, 586, 286), outline='#6B5A42', width=5)
    d.text((300, 150), s.capitalize(), font=mano(150), fill='#3A2E22', anchor='mm')
    im.save(f'{D}/et{i}.jpg', quality=92)
print('listo', D)
