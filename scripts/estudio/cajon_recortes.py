"""Recortes de «El invento del cajón»: fotos de Pexels (no se commitean) impresas a dos tintas, con trama de puntos y borde de tijera.
python3 scripts/estudio/cajon_recortes.py [--bajar] → public/estudio/cajon/*.png · Requiere rembg y opencv"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'cajon')
IDS = [34956918, 3920974, 28136811, 38361201, 13780786, 8428061, 7484801, 5520287]
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for i in IDS:
        u = f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1800'
        open(f'{D}/src/{i}.jpg', 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'})).read())
from rembg import new_session, remove  # noqa: E402

S = new_session('isnet-general-use')
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)  # noqa: E731


def imprime(im, osc, cla, paso=7, contraste=1.25, mezcla=.55):
    """Dos tintas + trama a 45°: la foto deja de ser foto y pasa a ser papel impreso."""
    g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)
    g = cv2.createCLAHE(2.2, (6, 6)).apply(g).astype(np.float32) / 255
    g = np.clip((g - .5) * contraste + .5, 0, 1)
    h, w = g.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    k = np.pi / paso / np.sqrt(2) * 2
    t = (np.cos((x + y) * k / 2 * 1.0) + np.cos((x - y) * k / 2)) / 4 + .5
    tr = np.clip((g - t) * 5 + .5, 0, 1)
    v = (g * (1 - mezcla) + tr * mezcla)[..., None]
    return (hexa(osc) * (1 - v) + hexa(cla) * v).astype(np.uint8)


def tijera(im, k, sal, b=11, papel=(250, 246, 236)):
    """Borde de papel cortado a mano."""
    im, k = cv2.copyMakeBorder(im, 30, 30, 30, 30, cv2.BORDER_REPLICATE), np.pad(k, 30)
    g = cv2.dilate(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1)))
    cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    for c in cs:
        if cv2.contourArea(c) > 4000:
            cv2.fillPoly(m, [cv2.approxPolyDP(c, 4, True)], 255, lineType=cv2.LINE_AA)
    al = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.1)[..., None]
    rgb = im * al + np.array(papel, np.float32) * (1 - al)
    o = Image.fromarray(np.dstack([rgb.astype(np.uint8), m]))
    o = o.crop(o.getbbox())
    o.save(f'{D}/{sal}.png')
    print(sal, o.size)


def foto(i, caja=None):
    f = Image.open(f'{D}/src/{i}.jpg').convert('RGB')
    return np.array(f.crop(caja) if caja else f)


def mascara(im):
    k = (np.array(remove(Image.fromarray(im), session=S))[..., 3] > 130).astype(np.uint8)
    k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    cs, _ = cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    lim = max(cv2.contourArea(c) for c in cs) * .15
    for c in cs:
        if cv2.contourArea(c) > lim:
            cv2.fillPoly(m, [c], 1)
    return m


TEAL, CREMA, TOMATE, NOCHE, MOSTAZA = '#0E3B3C', '#F6EAD0', '#D8432A', '#14201F', '#F0B12B'
o = foto(34956918)
tijera(imprime(o, NOCHE, CREMA, 9), mascara(o), 'lente')
o = foto(3920974)
cv2.rectangle(o, (505, 684), (1290, 742), (120, 60, 40), -1)
tijera(imprime(o, '#4A1510', '#FFD9A8', 7), mascara(o), 'cassette')
for n, i, c, osc, cla in (('placa1', 28136811, (300, 60, 1500, 1140), '#0A3A2C', '#A9DDB2'), ('placa2', 38361201, (60, 60, 1300, 1290), '#123B46', '#F2D98C')):
    o = foto(i, c)
    k = np.zeros(o.shape[:2], np.uint8)
    h, w = k.shape
    cv2.fillPoly(k, [np.array([[30, 22], [w - 60, 40], [w - 26, h - 50], [44, h - 22]])], 1)
    tijera(imprime(o, osc, cla, 7), k, n)


def carretel(texto, sub, sal, osc='#5A1710', cla='#FFC94D'):
    """Rollo de película propio (sin marcas): se modela en grises y se imprime con la misma trama."""
    w, h = 520, 800
    x = np.linspace(-1, 1, w)
    luz = np.clip(.36 + .62 * np.sqrt(np.clip(1 - (x + .28) ** 2 * .62, 0, 1)) - .62 * np.clip(x - .35, 0, 1) ** 1.1 - .5 * np.clip(-x - .8, 0, 1), 0, 1)
    g = np.zeros((h, w), np.float32)
    k = np.zeros((h, w), np.uint8)

    def pieza(x0, x1, y0, y1, tono, r):
        n = x1 - x0
        l = np.interp(np.linspace(-1, 1, n), x, luz)
        for c in range(n):
            u = (c / (n - 1)) * 2 - 1
            dy = int(r * np.sqrt(1 - u * u))
            g[y0 + r - dy:y1 - r + dy, x0 + c] = l[c] * tono
            k[y0 + r - dy:y1 - r + dy, x0 + c] = 1
    pieza(190, 330, 20, 130, .5, 10)
    pieza(40, 480, 90, 170, .42, 22)
    pieza(60, 460, 130, 720, 1.0, 22)
    pieza(40, 480, 700, 780, .42, 22)
    from fontTools.ttLib import TTFont
    from PIL import ImageDraw, ImageFont
    ttf = f'{D}/src/anton.ttf'
    if not os.path.exists(ttf):
        q = TTFont(os.path.join(D, '..', '..', 'fonts', 'anton.woff2'))
        q.flavor = None
        q.save(ttf)
    t = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(t)
    f1 = ImageFont.truetype(ttf, 178)
    f2 = ImageFont.truetype(ttf, 58)
    d.rectangle((60, 480, 460, 600), fill=255)
    d.text((260, 330), texto, font=f1, fill=255, anchor='mm')
    m = np.array(t) / 255.
    g = g * (1 - m * .86)
    t2 = Image.new('L', (w, h), 0)
    ImageDraw.Draw(t2).text((260, 540), sub, font=f2, fill=255, anchor='mm')
    g = np.clip(g + np.array(t2) / 255. * .8, 0, 1)
    im = np.repeat((g * 255).astype(np.uint8)[..., None], 3, 2)
    tijera(imprime(im, osc, cla, 8, 1.1, .5), k, sal)


carretel('36', 'ROLLO', 'rollo')
o = foto(8428061)
k = mascara(o)
for x0, x1, y in ((60, 560, 452), (600, 950, 500), (1190, 1500, 486)):    # sin cara: cada uno lleva un rollo en la cabeza
    k[:y - 60, x0:x1] = 0
    cv2.ellipse(k, ((x0 + x1) // 2, y - 60), ((x1 - x0) // 3, 60), 0, 0, 360, 0, -1)
tijera(imprime(o, '#1A2233', CREMA, 7), k, 'jefes')
o = foto(7484801, (0, 330, 700, 1190))                              # veta limpia, sin el cartelito; espejada para que repita sin costura
o = np.hstack([o, o[:, ::-1]])
o = np.vstack([o, o[::-1]])
Image.fromarray(imprime(o, '#3A1D12', '#D9A268', 7, 1.0, .25)).save(f'{D}/madera.jpg', quality=90)
o = foto(5520287, (980, 330, 1500, 850))                            # la foto de cien por cien puntos: una planta, blanco y negro
g = cv2.createCLAHE(3, (4, 4)).apply(cv2.cvtColor(cv2.resize(o, (100, 100), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY))
Image.fromarray(g).save(f'{D}/planta.png')
