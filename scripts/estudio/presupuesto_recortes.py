"""Recortes de «El presupuesto llegó el jueves» (22/1): un Renault 12 de frente y de atrás, Tony, llaves y ruedas, con borde de tijera.
Fotos de Pexels, no se commitean. python3 scripts/estudio/presupuesto_recortes.py [--bajar] → public/estudio/presupuesto/*.png"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'presupuesto')
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for i, w in ((41062905, 1800), (1410034, 1800), (8985914, 4200), (220639, 1800), (34357287, 1800)):
        u = f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w={w}'
        open(f'{D}/src/{i}.jpg', 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'})).read())
S = new_session('isnet-general-use')


def foto(i, c):
    return np.array(Image.open(f'{D}/src/{i}.jpg').convert('RGB').crop(c))


def mascara(im, corte=130):
    k = (np.array(remove(Image.fromarray(im), session=S))[..., 3] > corte).astype(np.uint8)
    cs, _ = cv2.findContours(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    cv2.fillPoly(m, [max(cs, key=cv2.contourArea)], 1)
    return m


def tijera(im, k, sal, b=10, ancho=None):
    """Impreso en papel y cortado a mano: contorno quebrado, filo crema y un punto de trama apenas visible."""
    im, k = cv2.copyMakeBorder(im, 30, 30, 30, 30, cv2.BORDER_REPLICATE), np.pad(k, 30)
    g = cv2.dilate(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1)))
    cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    cv2.fillPoly(m, [cv2.approxPolyDP(max(cs, key=cv2.contourArea), 5, True)], 255, lineType=cv2.LINE_AA)
    y, x = np.mgrid[0:k.shape[0], 0:k.shape[1]].astype(np.float32)
    im = np.clip(im * (1 + .07 * np.sin((x + y) * .9) * np.sin((x - y) * .9))[..., None], 0, 255)
    al = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.1)[..., None]
    o = Image.fromarray(np.dstack([(im * al + np.array((252, 248, 238), np.float32) * (1 - al)).astype(np.uint8), m]))
    caja = o.getbbox()
    o = o.crop(caja)
    if ancho:
        o = o.resize((ancho, round(o.height * ancho / o.width)), Image.LANCZOS)
    o.save(f'{D}/{sal}.png')
    print(sal, o.size, 'origen', caja[0] - 30, caja[1] - 30)


def borra(im, zonas, r=7):
    m = np.zeros(im.shape[:2], np.uint8)
    for x, y, rx, ry in zonas:
        cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    return cv2.inpaint(im, m, r, cv2.INPAINT_TELEA)


def viva(im, sat=1.2, luz=1.08):
    h = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(np.float32)
    h[..., 1] *= sat
    h[..., 2] = np.clip(h[..., 2] * luz, 0, 255)
    return cv2.cvtColor(np.clip(h, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB)


# Frente: sin marcas ni calcos; la tira del parabrisas y la patente se dibujan en Remotion.
f = foto(41062905, (500, 230, 1560, 1130))
k = mascara(f)
k[:, :14] = 0
k[250:318, :172] = 0
f = borra(f, [(293, 530, 27, 27), (558, 518, 27, 27), (438, 525, 20, 26), (228, 222, 20, 20), (810, 160, 22, 40)])
for x0, y0, x1, y1 in ((117, 677, 204, 722), (686, 656, 774, 706)):
    cv2.rectangle(f, (x0, y0), (x1, y1), (238, 232, 214), -1)
    cv2.rectangle(f, (x0, y0), (x1, y1), (90, 84, 80), 3)
tijera(viva(f), k, 'frente')

# Atrás: el mismo auto, llevado al rojo.
a = foto(1410034, (0, 250, 1800, 1850))
k = mascara(a, 200)
k[1330:, 350:1440] = 0
a = borra(a, [(360, 725, 130, 34), (470, 190, 62, 34)], 5)
g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
g = np.clip((g - .05) * 1.75, 0, 1) ** .8
tono = np.stack([np.clip(.34 + g * .95, 0, 1), np.clip(g * 1.1 - .32, 0, 1), np.clip(g * 1.05 - .3, 0, 1)], -1) * 255
neutro = np.repeat(np.clip(g * 1.1, 0, 1)[..., None], 3, -1) * 255
z = np.zeros(g.shape, np.float32)
cv2.fillPoly(z, [np.array([(230, 555), (1590, 555), (1700, 700), (1720, 780), (1720, 1080), (100, 1080), (90, 780), (120, 700)])], 1)
cv2.fillPoly(z, [np.array([(330, 190), (400, 90), (1390, 90), (1480, 190), (1600, 555), (1540, 555), (1420, 180), (1340, 125), (450, 125), (380, 180), (280, 555), (215, 555)])], 1)
for c in ((95, 795, 400, 900), (1450, 795, 1720, 900)):
    cv2.rectangle(z, c[:2], c[2:], 0, -1)
z[1005:] = 0
z = cv2.GaussianBlur(z, (0, 0), 5)[..., None]
luces = a.astype(np.float32) * 1.9
q = np.zeros(g.shape, np.float32)
for c in ((102, 797, 395, 898), (1455, 797, 1715, 898)):
    cv2.rectangle(q, c[:2], c[2:], 1, -1)
q = q[..., None]
b = tono * z + neutro * (1 - z)
b = b * (1 - q) + np.clip(luces, 0, 255) * q
tijera(np.clip(b, 0, 255).astype(np.uint8), k, 'atras', 17, 1000)

m = foto(8985914, (2333, 817, 3850, 2707))
tijera(viva(m, 1.05, 1.25), mascara(m), 'tony', 17)
m = foto(220639, (0, 0, 1800, 1350))
k = mascara(m)
tijera(m, k, 'llaves', 12, 900)
m = foto(34357287, (0, 0, 1800, 2700))
m = borra(m, [(1068 - 0, 1537, 60, 50)])
tijera(viva(m, 1, 1.3), mascara(m), 'ruedas', 14, 800)
r = Image.open(f'{D}/ruedas.png')                                     # sin la marca de la llanta
d = np.array(r)
cv2.circle(d, (394, 436), 27, (28, 28, 30, 255), -1, cv2.LINE_AA)
Image.fromarray(d).save(f'{D}/ruedas.png')
