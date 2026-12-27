"""Impresos de «140 bolsas de cemento»: la bolsa genérica, las tres bolsas con preguntas y la etiqueta. python3 scripts/estudio/cemento_tex.py"""
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from fuentes import centrado, fuente  # noqa: E402

R = os.path.join(os.path.dirname(__file__), '..', '..')
O = os.path.join(R, 'public/estudio/cemento/tex')
os.makedirs(O, exist_ok=True)
W, H = 1200, 1800
rng = np.random.default_rng(4)


def kraft(w, h, c):
    a = np.array(Image.new('RGB', (w, h), c)).astype(np.float32)
    n = np.array(Image.fromarray(rng.integers(0, 255, (h // 3, w // 3), dtype=np.uint8)).resize((w, h), 3)).astype(np.float32) / 255 - .5
    f = np.array(Image.fromarray(rng.integers(0, 255, (h // 2, w // 40), dtype=np.uint8)).resize((w, h), 3)).astype(np.float32) / 255 - .5
    g = np.array(Image.fromarray(rng.integers(0, 255, (7, 5), dtype=np.uint8)).resize((w, h), 3)).astype(np.float32) / 255 - .5
    a *= (1 + .10 * n + .07 * f + .16 * g)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def polvo(im, k=.35):
    """Polvo gris de obra, más fuerte en los bordes, y tinta gastada."""
    w, h = im.size
    m = np.array(Image.fromarray(rng.integers(0, 255, (h // 60, w // 60), dtype=np.uint8)).resize((w, h), 3)).astype(np.float32) / 255
    f = np.array(Image.fromarray(rng.integers(0, 255, (h // 4, w // 4), dtype=np.uint8)).resize((w, h), 3)).astype(np.float32) / 255
    a = np.clip((m - .45) * 1.6 + (f - .5) * .5, 0, 1) * k
    return Image.composite(Image.new('RGB', im.size, '#C9C4BA'), im, Image.fromarray((a * 255).astype(np.uint8)))


def bolsa(n, base, banda, texto=None, tinta='#FFFFFF'):
    im = kraft(W, H, base)
    d = ImageDraw.Draw(im)
    if texto:
        d.rectangle((0, 330, W, 1470), fill=banda)
        for i, t in enumerate(texto):
            px = 430
            while True:
                f = fuente('anton', px)
                b = d.textbbox((0, 0), t, font=f)
                if b[2] - b[0] < 980:
                    break
                px -= 10
            centrado(d, W, 640 + i * 520, t, f, tinta)
        centrado(d, W, 235, 'CEMENTO PORTLAND', fuente('anton', 74), '#3A322A')
        centrado(d, W, 1570, '50 kg', fuente('anton', 90), '#3A322A')
    else:
        d.rectangle((0, 420, W, 1130), fill=banda)
        d.rectangle((0, 1150, W, 1176), fill=banda)
        centrado(d, W, 640, 'CEMENTO', fuente('anton', 330), tinta)
        centrado(d, W, 960, 'PORTLAND', fuente('anton', 210), tinta)
        centrado(d, W, 1330, 'CPC40', fuente('anton', 190), '#3A322A')
        centrado(d, W, 1520, '50 kg', fuente('anton', 130), '#3A322A')
        centrado(d, W, 290, 'Mantener seco · No apilar más de 14', fuente('dmsans', 46, 600), '#3A322A')
    for y in (70, H - 70):                                              # costura
        for x in range(20, W, 44):
            d.line((x, y, x + 26, y), fill='#F4EFE2', width=9)
    polvo(im, .42 if not texto else .22).filter(ImageFilter.GaussianBlur(.7)).save(f'{O}/{n}.png')


bolsa('b0', '#C6A57A', '#C5432B', None, '#F6EBD8')
bolsa('b1', '#BF9D72', '#B93D27', None, '#F1E4CE')
bolsa('b2', '#CBAC83', '#C9482F', None, '#F6EBD8')
bolsa('q0', '#C6A57A', '#C5432B', ['¿QUIÉN LAS', 'PIDIÓ?'], '#FFF6E6')
bolsa('q1', '#C6A57A', '#17504A', ['¿PARA QUÉ', 'OBRA?'], '#FFF6E6')
bolsa('q2', '#C6A57A', '#E2A41C', ['¿CUÁNTO', 'SALIERON?'], '#241C12')

im = kraft(900, 560, '#FBF6E8')
d = ImageDraw.Draw(im)
d.rectangle((0, 0, 900, 120), fill='#0F5E5A')
d.text((50, 28), 'OC-2394', font=fuente('plexmono-700', 66), fill='#FFFFFF')
for i, (a, b) in enumerate((('Obra', 'Complejo Residencial Lomas'), ('Solicitó', 'Equipo de obra'), ('Cemento', '140 bolsas · $ 1.652.000'))):
    d.text((50, 152 + i * 132), a, font=fuente('dmsans', 34, 500), fill='#6B6558')
    d.text((50, 192 + i * 132), b, font=fuente('dmsans', 54, 700), fill='#1D2321')
im.save(f'{O}/etiqueta.png')

# ladrillo hueco visto de punta
im = kraft(480, 320, '#C4643C')
d = ImageDraw.Draw(im)
for i in range(3):
    for j in range(2):
        d.rounded_rectangle((34 + i * 146, 34 + j * 134, 154 + i * 146, 146 + j * 134), 12, fill='#3B1A10')
im.save(f'{O}/ladrillo.png')
print('ok')
