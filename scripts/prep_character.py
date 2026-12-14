#!/usr/bin/env python3
"""Prepara el personaje hecho con IA para animarlo.

Uso: python3 scripts/prep_character.py <carpeta con base.* a.* o.* blink.*>
- Saca el fondo verde (#00FF00) y deja PNG con transparencia.
- Alinea las variantes (boca A, boca O, ojos cerrados) con la base.
- Recorta todas igual y las guarda en public/character/ (alto 1200 px).
Solo `base` es obligatoria.
"""
import sys, glob, os
import numpy as np
from PIL import Image

src = sys.argv[1]
out = 'public/character'
os.makedirs(out, exist_ok=True)

def load(name):
    m = [p for p in glob.glob(os.path.join(src, name + '.*')) if p.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))]
    return Image.open(m[0]).convert('RGB') if m else None

def key(img):
    a = np.asarray(img).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)
    alpha = np.clip(1 - (spill - 25) / 60, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b) + 8)  # quita el reflejo verde de los bordes
    rgba = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    return rgba

def shift_of(base, other):
    # correlación de fase sobre la mitad de arriba (la cara)
    h = base.shape[0] // 2
    A = np.fft.fft2(base[:h].astype(np.float32))
    B = np.fft.fft2(other[:h].astype(np.float32))
    R = A * np.conj(B)
    R /= np.abs(R) + 1e-9
    c = np.fft.ifft2(R).real
    y, x = np.unravel_index(np.argmax(c), c.shape)
    if y > c.shape[0] // 2: y -= c.shape[0]
    if x > c.shape[1] // 2: x -= c.shape[1]
    return int(y), int(x)

base = load('base')
if base is None:
    sys.exit('Falta la imagen base')
size = base.size
layers = {'base': key(base)}
gray = lambda rgba: rgba[..., 3].astype(np.float32)
for name in ['a', 'o', 'blink']:
    img = load(name)
    if img is None:
        continue
    if img.size != size:
        img = img.resize(size, Image.LANCZOS)
    k = key(img)
    dy, dx = shift_of(gray(layers['base']), gray(k))
    if abs(dy) < 80 and abs(dx) < 80:
        k = np.roll(k, (dy, dx), axis=(0, 1))
    print(f'{name}: corrida {dx},{dy} px')
    layers[name] = k

al = layers['base'][..., 3] > 20
ys, xs = np.where(al)
pad = 20
y0, y1 = max(0, ys.min() - pad), min(al.shape[0], ys.max() + pad)
x0, x1 = max(0, xs.min() - pad), min(al.shape[1], xs.max() + pad)
for name, k in layers.items():
    im = Image.fromarray(k[y0:y1, x0:x1], 'RGBA')
    hh = 1200
    im = im.resize((round(im.width * hh / im.height), hh), Image.LANCZOS)
    im.save(os.path.join(out, name + '.png'))
    print('guardado', name, im.size)
