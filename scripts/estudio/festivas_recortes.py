"""Recortes a tijera para las imágenes festivas en collage. python3 scripts/estudio/festivas_recortes.py
Fotos de Pexels (licencia Pexels), se bajan acá y no se commitean. Los polígonos están en fracciones del recuadro `caja`."""
import io
import os
import urllib.request

from PIL import Image, ImageDraw, ImageFilter

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'festivas')
FOTOS = {
    'zapatos': (3026856, (0, 0, 2400, 1600), 1000, [(188, 418), (300, 378), (345, 362), (368, 336), (404, 326), (362, 284), (366, 262), (398, 254), (450, 288), (478, 286), (548, 336), (552, 250), (582, 176),
                (634, 112), (632, 84), (690, 84), (694, 116), (742, 168), (752, 236), (842, 236), (872, 262), (858, 304), (776, 306), (812, 420), (824, 500), (800, 546), (742, 562), (650, 556), (590, 530), (556, 514), (300, 518), (222, 502), (190, 466)]),
    'brindis': (6288746, (720, 288, 2400, 2520), 753, [(0, 610), (160, 574), (166, 380), (206, 330), (308, 94), (328, 60), (500, 28), (562, 370), (556, 440), (508, 492), (640, 490), (753, 580), (753, 806), (650, 778), (560, 812), (420, 826),
                (404, 796), (478, 748), (420, 720), (424, 690), (444, 660), (430, 590), (392, 570), (396, 548), (440, 510), (374, 446), (326, 546), (252, 580), (274, 640), (264, 740), (260, 860), (240, 890), (0, 972)]),
}
os.makedirs(D, exist_ok=True)
for n, (i, caja, ancho, pts) in FOTOS.items():
    rq = urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=2400', headers={'User-Agent': 'curl/8'})
    im = Image.open(io.BytesIO(urllib.request.urlopen(rq).read())).convert('RGB').crop(caja)
    k = im.width / ancho
    pts = [(x * k, y * k) for x, y in pts]
    g = Image.new('L', im.size)
    ImageDraw.Draw(g).polygon(pts, fill=255)
    m = g.filter(ImageFilter.MinFilter(15))              # la foto termina antes que el papel: queda el filo blanco del corte
    papel = Image.new('RGB', im.size, (250, 246, 238))
    papel.paste(im, (0, 0), m.filter(ImageFilter.GaussianBlur(0.8)))
    papel.putalpha(g.filter(ImageFilter.GaussianBlur(0.8)))
    papel = papel.crop(papel.getbbox())
    papel.save(f'{D}/{n}.png')
    print(n, papel.size)
