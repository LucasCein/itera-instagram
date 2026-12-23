"""Fotos y recortes de «El primer ticket». python3 scripts/estudio/ticket_recortes.py [--bajar] → public/estudio/ticket/
Fotos de Pexels (licencia Pexels, uso comercial); no se commitean. Requiere: pip install rembg onnxruntime opencv-python-headless"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'ticket')
S = f'{D}/src'
FOTOS = {'pared1': 36062855, 'marco': 12486012, 'caja1b': 29282895, 'caja2': 17726647, 'caja3b': 30548311, 'reloj': 3794377, 'mano': 7054511,
         'cuadernos': 7054755, 'lapices': 8924166, 'm1': 28101611, 'm2': 4018954, 'm3': 2853784, 'm6': 4710231, 'm8': 168452, 'pa2': 20818860}
os.makedirs(S, exist_ok=True)
if '--bajar' in sys.argv:
    for n, i in FOTOS.items():
        rq = urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1800', headers={'User-Agent': 'curl/8'})
        open(f'{S}/{n}.jpg', 'wb').write(urllib.request.urlopen(rq).read())


def disco(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def guardar(rgb, a, n, ganancia=1.0, gama=1.0):
    """Alisa el borde (contorno de tijera fina), sube luces si hace falta y recorta al contenido."""
    a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 4.5)
    a = np.clip((a - 0.5) * 3.2 + 0.36, 0, 1)
    if ganancia != 1 or gama != 1:
        rgb = np.clip(255 * ganancia * (rgb / 255.0) ** gama, 0, 255).astype(np.uint8)
    ys, xs = np.where(a > 0.05)
    o = np.dstack([rgb, (a * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(o).save(f'{D}/{n}.png')
    print(n, o.shape[1], o.shape[0])


# contornos a mano (la foto se confunde con el fondo) refinados con GrabCut
MANO = {
    'caja1': ('caja1b', 14, [(1018, 492), (1800, 272), (1800, 2425), (1467, 2467), (608, 2367), (522, 2342), (516, 1640), (413, 1628), (410, 1568), (515, 1535), (518, 1350), (575, 1267),
                             (742, 1058), (745, 1040), (800, 1045), (840, 1060), (950, 960), (1036, 933)]),
    'caja3': ('caja3b', 9, [(150 + (x - 910) / .5806, 650 + y / .5806) for x, y in ((960, 90), (1000, 82), (1410, 57), (1440, 62), (1745, 330), (1730, 352), (1385, 418), (1370, 440), (1360, 505),
                            (1525, 570), (1510, 605), (1295, 657), (1110, 605), (1060, 580), (1072, 540), (1168, 325), (962, 112))]),
    'mano': ('mano', 16, [(400 + (x - 910) / .643, (y - 706) / .643) for x, y in ((990, 1150), (1030, 1060), (1060, 1010), (1015, 990), (985, 940), (965, 860), (985, 815), (1060, 760), (1150, 733),
                          (1215, 735), (1238, 700), (1310, 700), (1290, 755), (1350, 775), (1430, 795), (1530, 800), (1700, 760), (1812, 730), (1812, 1025), (1640, 1040), (1500, 1080), (1420, 1088),
                          (1325, 1085), (1325, 1115), (1290, 1135), (1255, 1130), (1245, 1150), (1200, 1145), (1140, 1115), (1090, 1090), (1065, 1080), (1010, 1150))]),
}
for n, (f, e, pts) in MANO.items():
    im = cv2.imread(f'{S}/{f}.jpg')
    m = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.int32(pts)], 255)
    p = np.pad(m, 40, mode='edge')
    adentro, afuera = (op(p, disco(e))[40:-40, 40:-40] for op in (cv2.erode, cv2.dilate))
    g = np.where(adentro > 0, 1, np.where(afuera > 0, np.where(m > 0, 3, 2), 0)).astype(np.uint8)
    cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    a = ((g == 1) | (g == 3)).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(a)
    a = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    a = cv2.morphologyEx(cv2.morphologyEx(a, cv2.MORPH_CLOSE, disco(5)), cv2.MORPH_OPEN, disco(5))
    guardar(im[..., ::-1], a, n, *{'caja3': (1.3, 0.72), 'mano': (1.06, 0.9), 'caja1': (1.12, 0.92)}[n])

from rembg import new_session, remove  # noqa: E402

ses = new_session('isnet-general-use')
for n, caja, luz in (('caja2', None, (1.45, 0.74)), ('cuadernos', None, (1, 1)), ('reloj', (820, 500, 1340, 1060), (1, 1)), ('lapices', (100, 1500, 900, 2700), (1.05, 0.95))):
    im = Image.open(f'{S}/{n}.jpg').convert('RGB')
    if caja:
        im = im.crop(caja)
    im.thumbnail((1700, 1700))
    r = np.array(remove(im, session=ses))
    a = (r[..., 3] > 165).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(a)
    a = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, disco(14))
    rgb = np.array(im)
    guardar(rgb, a, n, *luz)

# reloj: se borran las agujas (las nuevas marcan las cinco menos diez) y se rehace el 8, que quedaba tapado
im = np.array(Image.open(f'{D}/reloj.png'))
m = np.zeros(im.shape[:2], np.uint8)
for x, y in ((126, 121), (70, 281), (226, 146)):
    cv2.line(m, (182, 185), (x, y), 255, 30)
cv2.circle(m, (182, 185), 24, 255, -1)
cv2.rectangle(m, (62, 227), (97, 270), 255, -1)
# la esfera es un degradé suave: se ajusta una superficie a los píxeles limpios y se rellena con eso
yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]
rr = np.hypot(xx - 182, yy - 185)
rgb = im[..., :3].astype(np.float32)
B = np.stack([np.ones_like(rr), xx / 180 - 1, yy / 180 - 1, (xx / 180 - 1) ** 2, (yy / 180 - 1) ** 2, (xx / 180 - 1) * (yy / 180 - 1)], -1)
limpio = (rr < 150) & (rgb.min(-1) > 178) & (cv2.dilate(m, disco(8)) == 0)
liso = B @ np.linalg.lstsq(B[limpio], rgb[limpio], rcond=None)[0] + np.random.default_rng(2).normal(0, 1.6, rr.shape)[..., None]
peso = cv2.GaussianBlur(np.maximum((rr < 92).astype(np.float32), (cv2.dilate(m, disco(4)) > 0).astype(np.float32)), (0, 0), 2.5)[..., None]
rgb = np.clip(rgb * (1 - peso) + liso * peso, 0, 255).astype(np.uint8)
q = Image.fromarray(np.dstack([rgb, im[..., 3]]))
from PIL import ImageDraw, ImageFont  # noqa: E402

grande = q.resize((q.width * 3, q.height * 3), Image.LANCZOS)
ImageDraw.Draw(grande).text((77 * 3, 247 * 3), '8', font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', 144), fill='#1E1F1C', anchor='mm')
grande.save(f'{D}/reloj.png')

# marco: se endereza y se vacía el papel de adentro
z = cv2.imread(f'{S}/marco.jpg')[200:940, 840:1420]
e = 580 / 700
org = np.float32([(40 * e, 38 * e), (653 * e, 38 * e), (660 * e, 845 * e), (35 * e, 845 * e)])
W, H = 900, 1180
z = cv2.warpPerspective(z, cv2.getPerspectiveTransform(org, np.float32([(0, 0), (W, 0), (W, H), (0, H)])), (W, H), flags=cv2.INTER_CUBIC)
cv2.imwrite(f'{D}/marco.jpg', z, [cv2.IMWRITE_JPEG_QUALITY, 94])
# texturas
for n, (w, h) in {'pared1': (1800, 1200), 'm1': (1100, 1650), 'm2': (1800, 1260), 'm3': (1800, 1200), 'm6': (1500, 2000), 'm8': (1800, 1200), 'pa2': (1200, 1700)}.items():
    Image.open(f'{S}/{n}.jpg').convert('RGB').resize((w, h), Image.LANCZOS).save(f'{D}/{n}.jpg', quality=92)
Image.open(f'{S}/reloj.jpg').convert('L').crop((0, 1100, 1390, 2698)).resize((1080, 1240)).save(f'{D}/lisa.jpg', quality=92)
