"""Texturas de pincel y sincronía de bocas para «Mesa cuatro». python3 scripts/estudio/mesa_tex.py → public/estudio/mesa/
gouache.png: pinceladas anchas y grano de papel (gris medio = no cambia nada, se aplica en overlay). bocas.json: apertura de boca a 24 fps.
"""
import json
import os
import wave

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(RAIZ, 'public', 'estudio', 'mesa')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(4)
W, H = 1180, 2020


def norma(a):
    return (a - a.mean()) / (a.std() + 1e-6)


# pinceladas: ruido estirado, torcido por un campo suave para que no parezca una trama
base = norma(gaussian_filter(rng.standard_normal((H, W)), (1.1, 34))) * 0.6 + norma(gaussian_filter(rng.standard_normal((H, W)), (5, 90))) * 0.8
yy, xx = np.mgrid[:H, :W].astype(np.float32)
dy = norma(gaussian_filter(rng.standard_normal((H, W)), 130)) * 42
base = map_coordinates(base, [yy + dy + xx * 0.16, xx + dy * 0.4], order=1, mode='wrap')
manchas = norma(gaussian_filter(rng.standard_normal((H, W)), 46)) * 0.7
grano = norma(gaussian_filter(rng.standard_normal((H, W)), 0.8)) * 0.55
g = np.clip(128 + (norma(base) * 0.62 + manchas * 0.6 + grano) * 15, 0, 255).astype(np.uint8)
Image.fromarray(g).save(os.path.join(OUT, 'gouache.png'))

bocas = {}
for carpeta, ids in (('mesa', ('m1', 'm2', 'm3')), ('mesa2', ('p1', 'p2'))):
    for i in ids:
        with wave.open(os.path.join(RAIZ, 'public', 'locucion', carpeta, f'{i}.wav')) as w:
            sr = w.getframerate()
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, w.getnchannels())[:, 0]
        n = sr // 24
        e = np.sqrt(np.array([np.mean(x[k:k + n] ** 2) for k in range(0, len(x), n)]))
        bocas[i] = [round(float(v), 2) for v in np.clip(e / np.percentile(e, 92), 0, 1) ** 0.8]
json.dump(bocas, open(os.path.join(RAIZ, 'src', 'estudio', 'mesa', 'bocas.json'), 'w'))
print({k: len(v) for k, v in bocas.items()})
