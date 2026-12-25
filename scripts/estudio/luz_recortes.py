"""Fotos y recortes de «La luz de la ventana». python3 scripts/estudio/luz_recortes.py [--bajar] → public/estudio/luz/
Fotos de Pexels (licencia Pexels, uso comercial); no se commitean. Requiere rembg, onnxruntime y opencv-python-headless."""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'luz')
S = f'{D}/src'
FOTOS = {'tazas': 4466240, 'lio': 32116008, 'ventana': 4946930, 'mano': 20419410, 'mesa': 168452, 'papel': 20818860}
os.makedirs(S, exist_ok=True)
if '--bajar' in sys.argv:
    for n, i in FOTOS.items():
        rq = urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=2600', headers={'User-Agent': 'curl/8'})
        open(f'{S}/{n}.jpg', 'wb').write(urllib.request.urlopen(rq).read())
ses = new_session('isnet-general-use')
for n, caja in (('taza', (1600, 830, 2560, 1540)), ('mano', None)):
    im = Image.open(f'{S}/{"tazas" if n == "taza" else n}.jpg').convert('RGB')
    if caja:
        im = im.crop(caja).resize((1920, 1420), Image.LANCZOS)
    else:
        im.thumbnail((1700, 1700))
    a = np.array(remove(im, session=ses))[..., 3]
    b = (a > 128).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(b)
    b = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    b = cv2.erode(b, k)
    f = np.clip((cv2.GaussianBlur(b.astype(np.float32), (0, 0), 2.2) - .5) * 2.4 + .5, 0, 1)
    ys, xs = np.where(f > .05)
    o = np.dstack([np.array(im), (f * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(o).save(f'{D}/{n}.png')
    print(n, o.shape)
lio = Image.open(f'{S}/lio.jpg').convert('RGB').crop((0, 950, 1500, 2350))
L = np.array(lio)
m = np.zeros(L.shape[:2], np.float32)
m[620:900, 400:920] = 1                                                      # parlante y lata: que no se lea ninguna marca
m = cv2.GaussianBlur(m, (0, 0), 25)[..., None]
L = cv2.GaussianBlur(L, (0, 0), 24) * m + cv2.GaussianBlur(L, (0, 0), 7) * (1 - m)
Image.fromarray(L.astype(np.uint8)).save(f'{D}/lio.jpg', quality=88)
for n, w in (('ventana', 1300), ('mesa', 1800), ('papel', 1400)):
    im = Image.open(f'{S}/{n}.jpg').convert('RGB')
    im.thumbnail((w, 3000))
    im.save(f'{D}/{n}.jpg', quality=90)
# la mesa en perspectiva, ya proyectada
M = cv2.imread(f'{D}/mesa.jpg')
h, w = M.shape[:2]
H = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[420, 0], [1980, 0], [3000, 900], [-600, 900]]))
cv2.imwrite(f'{D}/tabla.jpg', cv2.warpPerspective(M, H, (2400, 900), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)[:, 240:2160], [1, 90])
