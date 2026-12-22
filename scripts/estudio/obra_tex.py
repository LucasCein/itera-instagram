"""Texturas de «Obra de papel»: remitos y facturas de ejemplo, cartón corrugado, cielos de papel. python3 scripts/estudio/obra_tex.py
Los comercios y números de los papeles son inventados."""
import math
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(RAIZ, 'public', 'estudio', 'obra', 'tex')
os.makedirs(D, exist_ok=True)
F = '/usr/share/fonts/opentype/inter/Inter-{}.otf'
MONO = '/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf'
rng = random.Random(30)


def mano(size):
    """Letra manuscrita del repo (Caveat, woff2 → ttf en /tmp)."""
    p = '/tmp/caveat.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(RAIZ, 'public', 'fonts', 'caveat.woff2'))
        f.flavor = None
        f.save(p)
    return ImageFont.truetype(p, size)


def fibra(im, fuerza=10, seed=1):
    r = random.Random(seed)
    w, h = im.size
    n = Image.effect_noise((w // 2, h // 2), fuerza * 1.1).resize((w, h)).convert('L')
    g = Image.effect_noise((w // 24, h // 24), fuerza * 0.55).resize((w, h), Image.BICUBIC).convert('L')
    im = ImageChops.add(im, Image.merge('RGB', (n,) * 3), 1, -128)
    im = ImageChops.add(im, Image.merge('RGB', (g,) * 3), 1.0, -128)
    d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(w * h // 9000):
        x, y, a, l = r.uniform(0, w), r.uniform(0, h), r.uniform(0, 6.3), r.uniform(6, 26)
        d.line((x, y, x + math.cos(a) * l, y + math.sin(a) * l), fill=(90, 60, 30, r.randint(10, 34)), width=1)
    return im


ITEMS = [('40', 'bolsas cemento x 50 kg'), ('12', 'hierro del 8 x 12 m'), ('6', 'm3 arena fina'), ('900', 'ladrillo hueco 12x18x33'), ('25', 'bolsas cal'), ('3', 'm3 piedra partida'), ('18', 'chapa galvanizada'),
         ('60', 'm cable 2,5 mm'), ('8', 'caño PVC 110'), ('30', 'placa de yeso'), ('4', 'membrana asfáltica'), ('15', 'viguetas 4,20 m')]
CASAS = ['CORRALÓN DEL SUR', 'HIERROS LANÚS', 'MATERIALES OESTE', 'ARENERA RÍO', 'SANITARIOS 9', 'ELECTRO OBRA']
PAPEL = ['#FBF7EC', '#F6E39A', '#F3BFC0', '#BBD9EC', '#FBF7EC', '#CFE6C2', '#F8D3A4', '#FBF7EC', '#F6E39A', '#BBD9EC', '#F3BFC0', '#FBF7EC']


def remito(i, fondo, w=1080, h=880, perdido=False):
    r = random.Random(100 + i)
    im = Image.new('RGB', (w, h), fondo)
    d = ImageDraw.Draw(im)
    tinta = (38, 44, 74) if i % 3 else (120, 32, 34)
    f = lambda e, s: ImageFont.truetype(F.format(e), s)  # noqa: E731
    casa = 'CORRALÓN DEL SUR' if perdido else CASAS[i % len(CASAS)]
    d.text((50, 40), casa, font=f('Black', 58), fill=tinta)
    d.text((52, 112), 'Materiales para la construcción · ejemplo', font=f('Medium', 26), fill=tinta)
    d.rectangle((760, 36, 1036, 150), outline=tinta, width=5)
    d.text((784, 48), ['REMITO', 'FACTURA', 'REMITO', 'ORDEN'][i % 4] if not perdido else 'REMITO', font=f('Black', 44), fill=tinta)
    d.text((784, 98), f'N° 0001-{r.randint(2000, 9800):05d}', font=ImageFont.truetype(MONO, 27), fill=(170, 40, 36))
    d.line((50, 176, 1030, 176), fill=tinta, width=4)
    y0, filas = 200, 7
    for k in range(filas + 1):
        d.line((50, y0 + k * 72, 1030, y0 + k * 72), fill=tinta, width=2 if k else 4)
    for x in (50, 190, 830, 1030):
        d.line((x, y0, x, y0 + filas * 72), fill=tinta, width=2)
    for x, s in ((66, 'CANT.'), (206, 'DETALLE'), (846, 'OBSERV.')):
        d.text((x, y0 + 20), s, font=f('Bold', 28), fill=tinta)
    its = [('40', 'bolsas cemento x 50 kg'), ('12', 'hierro del 8 x 12 m'), ('6', 'm3 arena fina')] if perdido else r.sample(ITEMS, r.randint(3, 6))
    for k, (c, t) in enumerate(its):
        d.text((74, y0 + 72 * (k + 1) + 4), c, font=mano(62), fill=(28, 52, 140))
        d.text((208, y0 + 72 * (k + 1) + 4), t, font=mano(62), fill=(28, 52, 140))
        if r.random() < 0.6:
            d.text((872, y0 + 72 * (k + 1) + 2), '✓' if False else 'ok', font=mano(60), fill=(28, 52, 140))
    d.text((60, 790), 'Recibí conforme:', font=f('Medium', 28), fill=tinta)
    pts = [(300 + 9 * k, 806 + 26 * math.sin(k * 1.25 + i) * math.cos(k * 0.31)) for k in range(34)]
    d.line(pts, fill=(28, 52, 140), width=4, joint='curve')
    s = Image.new('RGBA', (420, 150), (0, 0, 0, 0))
    ds = ImageDraw.Draw(s)
    col = [(196, 40, 38, 190), (30, 110, 70, 180), (60, 50, 150, 180)][i % 3]
    ds.rounded_rectangle((6, 6, 414, 144), 16, outline=col, width=9)
    ds.text((210, 75), ['RECIBIDO', 'PAGADO', 'EN OBRA'][i % 3], font=f('Black', 62), fill=col, anchor='mm')
    s = s.rotate(r.uniform(-14, 10), expand=True, resample=Image.BICUBIC)
    im.paste(s, (600, 660), s)
    for x in (w // 2, w // 4):                                   # dobleces
        d2 = ImageDraw.Draw(im, 'RGBA')
        d2.line((x, 0, x + r.randint(-6, 6), h), fill=(60, 40, 20, 34), width=5)
        d2.line((x + 5, 0, x + 5, h), fill=(255, 255, 255, 80), width=4)
    return fibra(im, 6, i)


for i, c in enumerate(PAPEL):
    remito(i, c).save(f'{D}/r{i:02d}.jpg', quality=93)
remito(42, '#FFD84A', perdido=True).save(f'{D}/perdido.jpg', quality=94)

# cartón: cara con estrías apenas marcadas y canto corrugado
im = Image.new('RGB', (1400, 1400), '#B98B57')
d = ImageDraw.Draw(im, 'RGBA')
for y in range(0, 1400, 28):
    d.line((0, y, 1400, y), fill=(80, 48, 18, 26), width=9)
    d.line((0, y + 13, 1400, y + 13), fill=(255, 226, 180, 26), width=8)
fibra(im.filter(ImageFilter.GaussianBlur(2)), 9, 7).save(f'{D}/carton.jpg', quality=92)
im = Image.new('RGB', (2400, 90), '#4A2F16')
d = ImageDraw.Draw(im)
for k in range(2):
    d.line([(x, 45 + 27 * math.sin(x / 2400 * 2 * math.pi * 44)) for x in range(0, 2401, 3)], fill='#D2A56C', width=11)
d.rectangle((0, 0, 2400, 13), fill='#DDB47E')
d.rectangle((0, 76, 2400, 90), fill='#C99B63')
fibra(im, 6, 8).save(f'{D}/canto.jpg', quality=94)

# cielos: hojas grandes pintadas a rodillo
for n, a, b in (('dia', '#BFE0E8', '#EAF2E6'), ('noche', '#1B2A57', '#4B3F7D')):
    a, b = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in (a, b)]
    im = Image.new('RGB', (1, 1600))
    for y in range(1600):
        k = y / 1599
        im.putpixel((0, y), tuple(int(a[j] * (1 - k) + b[j] * k) for j in range(3)))
    im = im.resize((2000, 1600))
    d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(130):
        y, x = rng.uniform(0, 1600), rng.uniform(-300, 1900)
        d.line((x, y, x + rng.uniform(300, 1100), y + rng.uniform(-10, 10)), fill=(255, 255, 255, 13) if rng.random() < 0.5 else (20, 20, 60, 11), width=rng.randint(14, 60))
    if n == 'noche':
        for _ in range(110):
            x, y, s = rng.uniform(0, 2000), rng.uniform(0, 1000), rng.uniform(1.5, 5)
            d.ellipse((x - s, y - s, x + s, y + s), fill=(255, 240, 200, 235))
    fibra(im, 6, 9).save(f'{D}/cielo_{n}.jpg', quality=93)

# bandera y cartel con el isotipo original
print(len(os.listdir(D)), 'texturas en', D)
