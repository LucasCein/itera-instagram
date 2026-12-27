"""Recortes de «Vendía zapatos que no tenía»: cada foto (Pexels, no se commitea) da tres piezas: la foto, el zapato cortado con tijera y la foto agujereada.
python3 scripts/estudio/zappos_recortes.py [--bajar] → public/estudio/zappos/{n}.jpg, {n}.png, {n}_hueco.png · Requiere rembg y opencv"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'zappos')
FOTOS = {'mocasin': (267320, (880, 20, 1560, 960)), 'negro': (292999, (200, 90, 1640, 1080)),
         'rojo': (336372, (570, 330, 1500, 1130)), 'blanco': (6705219, (0, 320, 1800, 1190))}
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for i, _ in FOTOS.values():
        u = f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1800'
        open(f'{D}/src/{i}.jpg', 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'})).read())
from rembg import new_session, remove  # noqa: E402

s = new_session('isnet-general-use')


def llena(k):
    """Solo la pieza más grande, sin agujeros: así corta una tijera."""
    cs, _ = cv2.findContours(k.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    lim = max(cv2.contourArea(c) for c in cs) * .2
    for c in cs:
        if cv2.contourArea(c) > lim:
            cv2.fillPoly(m, [c], 1)
    return m


for n, (i, caja) in FOTOS.items():
    foto = Image.open(f'{D}/src/{i}.jpg').convert('RGB').crop(caja)
    im = np.array(foto)
    k = (np.array(remove(foto, session=s))[..., 3] > 140).astype(np.uint8)
    if n == 'mocasin':                                       # el fondo es del mismo marrón: manda el rojo del cuero
        h = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
        r = (((h[..., 0] < 9) | (h[..., 0] > 172)) & (h[..., 1] > 165) & (h[..., 2] > 60)).astype(np.uint8)
        r = cv2.morphologyEx(r, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        r = llena(cv2.morphologyEx(r, cv2.MORPH_CLOSE, np.ones((61, 61), np.uint8)))
        k = k & cv2.dilate(r, np.ones((25, 25), np.uint8))
    k = llena(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)))
    b = 13
    foto.save(f'{D}/{n}.jpg', quality=92)
    im, k = cv2.copyMakeBorder(im, 30, 30, 30, 30, cv2.BORDER_REPLICATE), np.pad(k, 30)
    g = cv2.dilate(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1)))
    cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(k.shape, np.uint8)
    for c in cs:
        cv2.fillPoly(m, [cv2.approxPolyDP(c, 4, True)], 255, lineType=cv2.LINE_AA)
    al = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1.1)[..., None]
    rgb = im * al + np.array([250, 247, 240], np.float32) * (1 - al)
    Image.fromarray(np.dstack([rgb.astype(np.uint8), m])).save(f'{D}/{n}.png')
    h = np.dstack([im, 255 - m])[30:-30, 30:-30]
    Image.fromarray(h).save(f'{D}/{n}_hueco.png')
    print(n, foto.size)
