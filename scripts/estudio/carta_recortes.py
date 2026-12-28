"""Recortes de «Hay, no hay»: platos de Pexels (no se commitean) vistos desde arriba, separados en plato y comida, y la tinta gastada de los tipos de madera.
python3 scripts/estudio/carta_recortes.py [--bajar] → public/estudio/carta/*.png · Requiere opencv"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'carta')
IDS = [3590401, 28891607, 9515248, 5720778, 8217503]
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for i in IDS:
        u = f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1800'
        open(f'{D}/src/{i}.jpg', 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'})).read())


def foto(i):
    return np.array(Image.open(f'{D}/src/{i}.jpg').convert('RGB'))


def guarda(im, m, n, tam=None):
    o = Image.fromarray(np.dstack([im, m]))
    o = o.crop(o.getbbox())
    if tam:
        o = o.resize((tam, round(tam * o.height / o.width)), Image.LANCZOS)
    o.save(f'{D}/{n}.png')
    print(n, o.size)


def elipse(shape, c, r, ang=0, b=2):
    m = np.zeros(shape[:2], np.uint8)
    cv2.ellipse(m, c, r, ang, 0, 360, 255, -1, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), b)


if __name__ == '__main__':
    if '--ver' in sys.argv:                                              # para medir los centros
        for i in IDS:
            print(i, foto(i).shape)
        sys.exit()
    r = np.random.default_rng(4)                                         # tinta que no agarró en toda la madera
    n = sum(cv2.resize(r.random((k, k)).astype(np.float32), (1200, 1200), interpolation=cv2.INTER_CUBIC) * w for k, w in ((14, .3), (90, .3), (420, .55)))
    v = cv2.resize(r.random((8, 260)).astype(np.float32), (1200, 1200), interpolation=cv2.INTER_CUBIC) * .22
    a = np.clip((n + v - .47) * 9, 0, 1)
    a = np.clip(a + .1, 0, 1)
    Image.fromarray(np.dstack([np.zeros((1200, 1200, 3), np.uint8), (a * 255).astype(np.uint8)])).save(f'{D}/tinta.png')
    print('tinta', round(float(a.mean()), 2))

    o = foto(3590401)
    guarda(o, elipse(o.shape, (925, 1320), (715, 600), 4), 'noquis', 900)
    o = foto(28891607)
    guarda(o, elipse(o.shape, (922, 1945), (468, 490), 0), 'flan', 700)
    o = foto(9515248)
    P = [(1010, 78), (1060, 75), (1088, 100), (1092, 180), (1085, 215), (1095, 300), (1108, 390), (1085, 470), (1060, 515), (990, 525), (930, 495), (890, 410), (893, 350), (905, 260), (912, 180), (950, 135), (985, 110)]
    q = cv2.resize(o, None, fx=.25, fy=.25)
    m = np.full(q.shape[:2], cv2.GC_BGD, np.uint8)
    pol = np.array([[((x - 800) * 4.5) / 4, y * 4.5 / 4] for x, y in P], np.int32)
    cv2.fillPoly(m, [pol], cv2.GC_PR_FGD)
    d = cv2.dilate((m > 0).astype(np.uint8), np.ones((17, 17)))
    m[(d > 0) & (m == 0)] = cv2.GC_PR_BGD
    m[cv2.erode((m == cv2.GC_PR_FGD).astype(np.uint8), np.ones((31, 31))) > 0] = cv2.GC_FGD
    cv2.grabCut(q[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    k = ((m == 1) | (m == 3)).astype(np.uint8)
    k = cv2.morphologyEx(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((9, 9))), cv2.MORPH_CLOSE, np.ones((15, 15)))
    k = cv2.GaussianBlur(cv2.resize(k * 255, (o.shape[1], o.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 3)
    guarda(o, np.clip((k.astype(np.float32) - 90) * 3, 0, 255).astype(np.uint8), 'bife', 620)
    o = foto(8217503)
    h = cv2.cvtColor(cv2.GaussianBlur(o, (0, 0), 2), cv2.COLOR_RGB2HSV)      # fondo gris liso: la piel es lo único con color
    k = ((h[..., 1] > 42) & ((h[..., 0] < 25) | (h[..., 0] > 165))).astype(np.uint8)
    k[:1300] = 0
    k = cv2.morphologyEx(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((9, 9))), cv2.MORPH_CLOSE, np.ones((25, 25)))
    n_, et, st, _ = cv2.connectedComponentsWithStats(k)
    for i in range(1, n_):
        if st[i, 4] < 6000:
            k[et == i] = 0
    cel = np.zeros(k.shape, np.uint8)
    x0, y0, x1, y1, r = 716, 1408, 1166, 2282, 78
    cv2.rectangle(cel, (x0 + r, y0), (x1 - r, y1), 1, -1)
    cv2.rectangle(cel, (x0, y0 + r), (x1, y1 - r), 1, -1)
    for c in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
        cv2.circle(cel, c, r, 1, -1)
    u = cv2.morphologyEx(k | cel, cv2.MORPH_CLOSE, np.ones((23, 23)))
    a = cv2.GaussianBlur((u * 255).astype(np.uint8), (0, 0), 2)
    guarda(o, np.clip((a.astype(np.float32) - 100) * 2.4, 0, 255).astype(np.uint8), 'mano')
