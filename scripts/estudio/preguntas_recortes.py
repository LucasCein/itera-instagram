"""Recortes de «Las cinco preguntas que deberías hacernos» (21/1): silla, llave, valija, regadera, lupa y zapatilla en blanco y negro duro.
Fotos de Pexels, no se commitean. python3 scripts/estudio/preguntas_recortes.py [--bajar] → public/estudio/preguntas/*.png"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'preguntas')
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for i, w in ((963486, 5200), (2894955, 3000), (9258347, 2400), (11299875, 3000), (13143737, 2600), (7873486, 2200)):
        u = f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w={w}'
        open(f'{D}/src/{i}.jpg', 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'})).read())
S = new_session('isnet-general-use')


def foto(i, c=None):
    im = Image.open(f'{D}/src/{i}.jpg').convert('RGB')
    return np.array(im.crop(c) if c else im)


def mayor(k):
    n, l, st, _ = cv2.connectedComponentsWithStats(k.astype(np.uint8), connectivity=8)
    return (l == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)


def red(im, corte=128):
    return mayor(np.array(remove(Image.fromarray(im), session=S))[..., 3] > corte)


def guarda(im, k, sal, alto, contraste=1.35, luz=1.0):
    """Blanco y negro de diario: contraste alto y negros cerrados. La silueta (la sombra) sale del mismo alfa."""
    g = cv2.createCLAHE(2.2, (6, 6)).apply(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)).astype(np.float32) / 255
    g = np.clip((g * luz - .5) * contraste + .5, 0, 1)
    c = np.stack([14 + g * 236, 12 + g * 230, 16 + g * 212], -1).astype(np.uint8)
    a = (cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.0) * 255).astype(np.uint8)
    o = Image.fromarray(np.dstack([c, a]))
    o = o.crop(Image.fromarray((k * 255).astype(np.uint8)).getbbox())
    o = o.resize((round(o.width * alto / o.height), alto), Image.LANCZOS)
    o.save(f'{D}/{sal}.png')
    print(sal, o.size)


# Silla: fondo liso y claro, alcanza con la luz (así quedan los huecos del respaldo).
im = foto(963486)
h, w = im.shape[:2]
im = im[int(h * .36):int(h * .775), int(w * .50):int(w * .64)]
v = cv2.GaussianBlur(im, (0, 0), 1.2).astype(np.int16)
k = mayor((v[..., 0] < 128) | (v[..., 1] - v[..., 0] > 12))
k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
ys, xs = np.where(k)
x0, y0, ex, ey = xs.min(), ys.min(), (xs.max() - xs.min()) / 364, (ys.max() - ys.min()) / 735
for p in (                                                            # el brillo del respaldo se confunde con el fondo: se completa a mano
    [(20, 5), (50, 0), (295, 0), (330, 8), (344, 30), (342, 55), (330, 75), (325, 111), (18, 106), (18, 75), (2, 50), (5, 20)],
    [(23, 100), (47, 108), (47, 312), (23, 316)], [(0, 320), (35, 308), (305, 308), (363, 322), (363, 347), (0, 347)],
    [(291, 100), (316, 100), (316, 316), (291, 316)], [(291, 340), (320, 340), (320, 470), (291, 470)]):
    cv2.fillPoly(k, [np.array([(x0 + a * ex, y0 + b * ey) for a, b in p], np.int32)], 1)
im = cv2.bilateralFilter(im, 9, 40, 5)
guarda(im, k, 'silla', 1300, 1.25, 1.35)

im = foto(2894955, (840, 2330, 1110, 2820))
im = cv2.resize(im, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
k = red(im)
ys, xs = np.where(k)
cv2.ellipse(k, (int(xs.min() + np.ptp(xs) * .512), int(ys.min() + np.ptp(ys) * .088)), (int(np.ptp(xs) * .108), int(np.ptp(ys) * .062)), 0, 0, 360, 0, -1)
guarda(im, k, 'llave', 1300, 1.3, 1.25)

im = foto(9258347, (250, 1450, 2350, 3500))
guarda(im, red(im), 'valija', 1000)

im = foto(11299875, (500, 300, 2450, 1850))
k = red(im)
ys, xs = np.where(k)
px, py = (lambda a: int(xs.min() + np.ptp(xs) * a)), (lambda b: int(ys.min() + np.ptp(ys) * b))
cv2.fillPoly(k, [np.array([(px(.895), py(.29)), (px(1.01), py(.29)), (px(1.01), py(.62)), (px(.93), py(.55)), (px(.925), py(.42))])], 0)
guarda(im, k, 'regadera', 1000, 1.3, 1.05)

im = foto(13143737, (600, 330, 1300, 1500))
k = mayor(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY) < 92)
ys, xs = np.where(k)
R, cx, cy = np.ptp(xs) / 2, (xs.min() + xs.max()) / 2, ys.min() + np.ptp(xs) * .487
k[:] = 0                                                              # aro y mango limpios: el vidrio queda abierto
cv2.rectangle(k, (int(cx - R * .13), int(cy + R * .9)), (int(cx + R * .15), int(ys.min() + np.ptp(ys) * .955)), 1, -1)
cv2.ellipse(k, (int(cx), int(cy)), (int(R * .985), int(R * .965)), 0, 0, 360, 1, -1)
cv2.ellipse(k, (int(cx), int(cy)), (int(R * .885), int(R * .865)), 0, 0, 360, 0, -1)
guarda(im, k, 'lupa', 1500, 1.2, 1.5)

im = foto(7873486)
k = red(im)
ys, xs = np.where(k)
c, r = (int(xs.min() + np.ptp(xs) * .655), int(ys.min() + np.ptp(ys) * .645)), int(np.ptp(xs) * .068)
m = np.zeros(k.shape, np.uint8)
cv2.circle(m, c, r, 255, -1)
im = cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA)                         # sin la marca
guarda(im, k, 'zapa', 1400, 1.3, 1.05)
