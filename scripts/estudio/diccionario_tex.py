"""Papel de diccionario: fibra, trasluz de la página de atrás y grano. python3 scripts/estudio/diccionario_tex.py → public/estudio/diccionario"""
import os

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'diccionario')
os.makedirs(D, exist_ok=True)
r = np.random.default_rng(3)
N = 1536


def ruido(s, estira=(1, 1)):
    n = gaussian_filter(r.standard_normal((N, N)), (s * estira[0], s * estira[1]), mode='wrap')
    return n / n.std()


alto = 0.55 * ruido(1.2) + 0.7 * ruido(2.2, (0.5, 4)) + 0.6 * ruido(2.0, (4, 0.5)) + 0.8 * ruido(14) + 0.7 * ruido(90)
gy, gx = np.gradient(gaussian_filter(alto, 0.8, mode='wrap'))
luz = 236 + 26 * np.clip(gx * 0.75 + gy * 0.6, -1, 1) + 3.5 * ruido(60)
im = np.stack([luz, luz * 0.962, luz * 0.868], -1)
fib = np.zeros((N, N))                                                        # fibras sueltas más oscuras
for _ in range(520):
    x, y, a = r.uniform(0, N), r.uniform(0, N), r.uniform(0, 6.28)
    c = r.normal(0, 0.05)
    for _ in range(int(r.uniform(14, 60))):
        fib[int(y) % N, int(x) % N] = 1
        x, y, a = x + np.cos(a), y + np.sin(a), a + c
im -= gaussian_filter(fib, 0.8, mode='wrap')[..., None] * np.array([70, 80, 90])
Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(f'{D}/papel.jpg', quality=93)
# mascarilla de tinta: dónde agarró menos
t = 0.75 * ruido(1.0) + 0.6 * ruido(5) + 0.5 * ruido(40)
a = np.clip(255 - 46 * np.clip(t - 0.7, 0, 3), 90, 255).astype(np.uint8)
Image.merge('RGBA', [Image.new('L', (N, N), 255)] * 3 + [Image.fromarray(a)]).save(f'{D}/tinta.png')
print('ok')
