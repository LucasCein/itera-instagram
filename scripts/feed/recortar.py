"""Recorta el objeto principal de fotos de Pexels con filo de papel blanco, como cortado a tijera (para collages del feed).
Fotos con licencia Pexels: se bajan acá y no se commitean. Modelo libre IS-Net (Apache 2.0), corre en el container.

  pip install onnxruntime pillow numpy
  python3 scripts/feed/recortar.py SALIDA/ nombre=ID[:x0,y0,x1,y1] ...     (recuadro en fracciones de la foto)
  SIN_PAPEL=1 → recorte limpio, sin filo. UNA_PIEZA=1 → borra los pedacitos sueltos y deja solo lo que hay en el centro."""
import io
import os
import sys
import urllib.request

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageChops, ImageDraw, ImageFilter

MODELO = os.path.expanduser('~/.cache/isnet-general-use.onnx')
URL = 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx'


def bajar(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'}), timeout=120).read()


if not os.path.exists(MODELO):
    os.makedirs(os.path.dirname(MODELO), exist_ok=True)
    open(MODELO, 'wb').write(bajar(URL))
red = ort.InferenceSession(MODELO, providers=['CPUExecutionProvider'])


def mascara(im):
    x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - 0.5
    y = red.run(None, {red.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    y = (y - y.min()) / (y.max() - y.min() + 1e-6)
    return Image.fromarray((y * 255).astype('uint8')).resize(im.size, Image.LANCZOS)


salida, *pedidos = sys.argv[1:]
os.makedirs(salida, exist_ok=True)
for p in pedidos:
    nombre, resto = p.split('=')
    ident, _, caja = resto.partition(':')
    im = Image.open(io.BytesIO(bajar(f'https://images.pexels.com/photos/{ident}/pexels-photo-{ident}.jpeg?auto=compress&cs=tinysrgb&w=2000'))).convert('RGB')
    if caja:
        a = [float(v) for v in caja.split(',')]
        im = im.crop((int(a[0] * im.width), int(a[1] * im.height), int(a[2] * im.width), int(a[3] * im.height)))
    m = mascara(im).point(lambda v: 0 if v < 110 else 255 if v > 150 else int((v - 110) * 255 / 40))
    if os.environ.get('SIN_PAPEL'):
        fin = im.copy()
        fin.putalpha(m)
    else:
        b = 40
        lienzo = Image.new('L', (im.width + 2 * b, im.height + 2 * b))
        lienzo.paste(m, (b, b))
        borde = max(9, int(im.width * 0.012)) | 1
        # el papel: contorno agrandado y simplificado, con lados casi rectos de tijera
        papel = lienzo.resize((lienzo.width // 4, lienzo.height // 4)).filter(ImageFilter.MaxFilter(max(3, borde // 4 * 2 + 1))).filter(ImageFilter.ModeFilter(9))
        papel = papel.resize(lienzo.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)).point(lambda v: 0 if v < 118 else 255 if v > 138 else int((v - 118) * 12.7))
        fin = Image.new('RGB', lienzo.size, (252, 249, 242))
        fin.paste(im, (b, b), ImageChops.darker(m, m))
        fin.putalpha(papel)
    if os.environ.get('UNA_PIEZA'):
        al = fin.getchannel('A')
        ch = al.point(lambda v: 255 if v > 40 else 0).resize((al.width // 4, al.height // 4), Image.NEAREST)
        caja_ = ch.getbbox()
        ImageDraw.floodfill(ch, ((caja_[0] + caja_[2]) // 2, (caja_[1] + caja_[3]) // 2), 128)
        fin.putalpha(Image.composite(al, Image.new('L', al.size), ch.point(lambda v: 255 if v == 128 else 0).resize(al.size, Image.NEAREST)))
    fin = fin.crop(fin.getbbox())
    fin.save(os.path.join(salida, nombre + '.png'))
    print(nombre, fin.size)
