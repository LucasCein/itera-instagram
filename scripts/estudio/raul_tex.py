"""Rótulos de «Lo sabe Raúl»: etiquetas de los cajones, cartel del mostrador, latas, cajas y pantalla. python scripts/estudio/raul_tex.py"""
import io
import os
import random

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = os.path.join(os.path.dirname(__file__), '..', '..')
O = os.path.join(R, 'public/estudio/raul/tex')
os.makedirs(O, exist_ok=True)
rr = random.Random(4)


def fuente(n, px, peso=None):
    b = io.BytesIO()
    f = TTFont(f'{R}/public/fonts/{n}.woff2')
    f.flavor = None
    f.save(b)
    b.seek(0)
    F = ImageFont.truetype(b, px)
    if peso:
        try:
            F.set_variation_by_axes([14, peso] if len(F.get_variation_axes()) == 2 else [peso])
        except OSError:
            pass
    return F


def papel(w, h, c, gasto=10):
    im = Image.new('RGB', (w, h), c)
    n = Image.effect_noise((w, h), gasto * 2).convert('L')
    im = Image.composite(im, Image.new('RGB', (w, h), tuple(int(x * .86) for x in Image.new('RGB', (1, 1), c).getpixel((0, 0)))), n.point(lambda v: min(255, v + 90)))
    return im


def centrado(d, w, y, s, f, c):
    a = d.textbbox((0, 0), s, font=f)
    d.text(((w - a[2] - a[0]) / 2, y - (a[3] + a[1]) / 2), s, font=f, fill=c)


RAUL = ['varios', 'varios 2', 'más varios', 'otros', 'no tocar', 'preguntar\na Raúl', '???', 'sueltos', 'varios\n(nuevo)', 'no sé', 'de antes', 'raros']
for i, s in enumerate(RAUL):
    im = papel(360, 170, rr.choice(['#F1E4C4', '#EADBB4', '#F4EBD6', '#E6D3A6']), 14)
    d = ImageDraw.Draw(im)
    ls = s.split('\n')
    f = fuente(rr.choice(['permanentmarker', 'gochihand']), 78 if len(ls) == 1 and len(s) < 9 else 62)
    for k, l in enumerate(ls):
        centrado(d, 360, 85 + (k - (len(ls) - 1) / 2) * 66, l, f, '#2A2320')
    im.rotate(rr.uniform(-2, 2), fillcolor='#E6D3A6').save(f'{O}/v{i}.png')
for n in range(195, 243):
    im = Image.new('RGB', (360, 170), '#FBFAF6' if n != 214 else '#FFC21A')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 360, 20), fill='#0E6E62' if n != 214 else '#1B1B1B')
    centrado(d, 360, 98, str(n), fuente('dmsans', 124, 800), '#17211F')
    im.save(f'{O}/n{n}.png')

im = papel(1000, 620, '#F6EED8', 10)                                          # cartel del mostrador
d = ImageDraw.Draw(im)
centrado(d, 1000, 170, 'Salí a almorzar', fuente('permanentmarker', 118), '#23201E')
centrado(d, 1000, 340, 'Vuelvo 14:30', fuente('permanentmarker', 128), '#C22F22')
centrado(d, 1000, 500, 'Raúl', fuente('gochihand', 120), '#23201E')
im.save(f'{O}/cartel.png')

for k, (c, t, s) in enumerate([('#C8372B', 'ESMALTE', 'sintético'), ('#1F5FA8', 'LÁTEX', 'interior'), ('#E0A21B', 'BARNIZ', 'marino'), ('#2F7D4F', 'ESMALTE', 'verde inglés'), ('#5A3E8E', 'FIJADOR', 'al agua')]):
    im = Image.new('RGB', (1400, 420), '#F3EEE2')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 90, 1400, 330), fill=c)
    for x in (0, 700):
        centrado(ImageDraw.Draw(im), 0, 0, '', fuente('anton', 10), c)
        d.text((x + 90, 105), t, font=fuente('anton', 130), fill='#FFF8EA')
        d.text((x + 94, 262), s, font=fuente('dmsans', 50, 600), fill='#FFF8EA')
        d.text((x + 90, 346), '1 litro', font=fuente('dmsans', 44, 600), fill='#2A2320')
    im.save(f'{O}/lata{k}.png')
for k, t in enumerate(['BISAGRAS ×24', 'CLAVOS 2"', 'FOCOS', 'CANDADOS', 'TARUGOS Nº 8', 'CINTA', 'VARIOS']):
    im = papel(700, 460, ['#C79A63', '#B98A55', '#CFA873'][k % 3], 12)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 190, 700, 262), fill='#D9BE93')
    d.rectangle((70, 60, 630, 170), fill='#F5F0E4')
    centrado(d, 700, 112, t, fuente('anton', 74), '#2B2420')
    d.text((80, 340), '↑ ESTE LADO', font=fuente('dmsans', 40, 700), fill='#5A4128')
    im.save(f'{O}/caja{k}.png')
# Pantalla del mostrador (de ejemplo)
im = Image.new('RGB', (1280, 860), '#F3F6F4')
d = ImageDraw.Draw(im)
d.rectangle((0, 0, 1280, 104), fill='#0E6E62')
d.text((48, 26), 'Stock', font=fuente('dmsans', 46, 700), fill='#FFFFFF')
d.text((920, 32), 'de ejemplo', font=fuente('dmsans', 38, 600), fill='#BFE3DB')
d.rounded_rectangle((48, 144, 1232, 262), 30, fill='#FFFFFF', outline='#0E6E62', width=5)
d.text((88, 168), 'tornillo allen 5/16', font=fuente('dmsans', 58, 600), fill='#17211F')
d.rounded_rectangle((48, 304, 1232, 806), 36, fill='#FFFFFF')
d.text((92, 340), 'Tornillo allen 5/16 × 1 ½', font=fuente('dmsans', 54, 700), fill='#17211F')
d.text((92, 418), 'Quedan 36', font=fuente('dmsans', 46, 600), fill='#5A6B67')
d.rounded_rectangle((92, 510, 1188, 760), 30, fill='#FFC21A')
d.text((136, 590), 'Cajón', font=fuente('dmsans', 84, 700), fill='#17211F')
d.text((760, 522), '214', font=fuente('dmsans', 190, 800), fill='#17211F')
im.save(f'{O}/pantalla.png')
print('ok')
