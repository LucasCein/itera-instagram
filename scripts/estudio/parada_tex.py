"""Texturas de «Tres minutos menos»: grano de afiche (puntos con densidad que cae) y papel. python3 scripts/estudio/parada_tex.py"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

D = Path('public/estudio/parada')
D.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(48)
N = 900


def grano(nombre, rgb, fuerza):
    """De izquierda (denso) a derecha (nada): sombra pintada con esponja, como en los afiches litográficos."""
    x = np.linspace(0, 1, N)[None, :]
    manchas = np.asarray(Image.fromarray((rng.random((60, 60)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)) / 255
    dens = np.clip(1.15 - x * 1.5 + (manchas - .5) * .35, 0, 1) ** 1.25 * fuerza
    base = Image.fromarray(((rng.random((N // 2, N // 2)) < dens[::2, ::2]) * 255).astype(np.uint8)).resize((N, N), Image.NEAREST)
    a = np.asarray(base.filter(ImageFilter.GaussianBlur(.8)))
    Image.fromarray(np.dstack([np.full((N, N), c, np.uint8) for c in rgb] + [a])).save(D / nombre)


grano('sombra.png', (16, 22, 48), .95)
grano('luz.png', (255, 240, 205), .9)
W, H = 1080, 1920
r = rng.normal(0, 1, (H, W))
fibra = np.asarray(Image.fromarray(np.clip(rng.random((H // 6, W // 6)) * 255, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255 - .5
p = np.clip(128 + r * 15 + fibra * 34, 0, 255).astype(np.uint8)
Image.fromarray(p).save(D / 'papel.png')
