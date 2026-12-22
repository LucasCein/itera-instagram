"""Letras infladas para «La misma palabra»: campo de distancia de cada glifo → volumen → marching cubes.

  uv venv -p 3.11 /opt/mallas && uv pip install -p /opt/mallas/bin/python scikit-image pillow scipy numpy
  /opt/mallas/bin/python scripts/estudio/palabra_mallas.py     → out/palabra/mallas.npz

Por letra: vértices (x, y, z) con caja de 1 de alto de mayúscula, caras, y `d` (0 en la costura, 1 en el lomo).
"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

FUENTE = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
N = 150                       # celdas por alto de mayúscula
SS = 6                        # sobremuestreo del glifo
MARGEN = 18
GORDURA = 0.62                # semiespesor respecto de la distancia a la costura


def malla(ch):
    fuente = ImageFont.truetype(FUENTE, 1000)
    x0, y0, x1, y1 = fuente.getbbox(ch)
    _, h0, _, h1 = fuente.getbbox('I')
    esc = N * SS / (h1 - h0)
    fuente = ImageFont.truetype(FUENTE, int(1000 * esc))
    x0, y0, x1, y1 = fuente.getbbox(ch)
    m = MARGEN * SS
    W, H = (x1 - x0) + 2 * m, (y1 - y0) + 2 * m
    im = Image.new('L', (W, H), 0)
    ImageDraw.Draw(im).text((m - x0, m - y0), ch, font=fuente, fill=255)
    a = np.asarray(im) > 127
    d = (distance_transform_edt(a) - distance_transform_edt(~a)) / SS / N
    d = gaussian_filter(d, SS * 0.9)[::SS, ::SS]
    dmax = d.max()
    # perfil de globo: sube vertical en la costura y se redondea en el lomo
    u = np.clip(d / dmax, 0, 1)
    h = np.where(d > 0, dmax * 1.25 * np.sqrt(u * (2 - u)), d * 3)
    h = gaussian_filter(h, 0.8)
    k = int(np.ceil(h.max() * N)) + 4
    y = np.arange(-k, k + 1) / N
    vol = h[:, :, None] - np.abs(y)[None, None, :]
    v, f, _, _ = marching_cubes(vol.astype(np.float32), 0.0)
    dv = map_coordinates(u, [v[:, 0], v[:, 1]], order=1)
    alto, ancho = d.shape
    out = np.stack([(v[:, 1] - ancho / 2) / N, (v[:, 2] - k) / N, (alto / 2 - v[:, 0]) / N], 1)
    return out.astype(np.float32), f[:, ::-1].astype(np.int32), dv.astype(np.float32)


if __name__ == '__main__':
    datos = {}
    for ch in 'CONFIAZ':
        v, f, d = malla(ch)
        datos.update({ch + '_v': v, ch + '_f': f, ch + '_d': d})
        print(ch, v.shape, v.min(0).round(2), v.max(0).round(2))
    os.makedirs('out/palabra', exist_ok=True)
    np.savez('out/palabra/mallas.npz', **datos)
