"""Papel de plano (cianotipo) que se repite sin costuras. python3 scripts/estudio/inmobiliaria_tex.py"""
from pathlib import Path

import numpy as np
from PIL import Image

D = Path('public/estudio/inmobiliaria')
D.mkdir(parents=True, exist_ok=True)
N = 1200
rng = np.random.default_rng(7)
fx = np.fft.fftfreq(N)[:, None]
fy = np.fft.fftfreq(N)[None, :]
r = np.hypot(fx, fy)


def ruido(exp, corte):
    e = np.where(r > 0, 1 / np.maximum(r, 1 / N) ** exp, 0) * (r > corte)
    z = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) * e).real
    return (z / z.std()).astype(np.float32)


v = ruido(1.7, 0) * 7 + ruido(.6, .02) * 4.5 + rng.normal(size=(N, N)) * 3
base = np.array([17, 70, 138], np.float32)
img = base[None, None] + v[..., None] * np.array([.8, 1.05, 1.15], np.float32)
for k, a in ((60, 11), (300, 15)):                                          # cuadrícula impresa
    img[::k, :] += a
    img[:, ::k] += a
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(D / 'plano.jpg', quality=90)
