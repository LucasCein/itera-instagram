"""Texturas de sello para «Adentro del QR»: motas donde la tinta no prendió y grano de papel. python3 scripts/estudio/qr_texturas.py"""
import numpy as np
from PIL import Image, ImageFilter

r = np.random.default_rng(17)
N = 1024
def ruido(s):
    a = Image.fromarray((r.random((N, N)) * 255).astype('uint8'))
    g = Image.new('L', (N * 2, N * 2))
    for i in (0, 1):
        for j in (0, 1): g.paste(a, (i * N, j * N))
    b = np.asarray(g.filter(ImageFilter.GaussianBlur(s)).crop((N // 2, N // 2, N // 2 + N, N // 2 + N))).astype('float32')
    return (b - b.mean()) / b.std()
fino, medio, nube = ruido(1.1), ruido(3), ruido(60)
a = np.clip((fino * .75 + medio * .45 + nube * .22 - 1.7) * 1.5, 0, 1)
Image.fromarray(np.dstack([np.full((N, N), v, 'uint8') for v in (255, 244, 224)] + [(a * 235).astype('uint8')]), 'RGBA').save('public/estudio/qr/motas.png')
g = np.clip(128 + ruido(.7) * 9 + ruido(2.2) * 6 + nube * 4, 0, 255).astype('uint8')
Image.fromarray(g).convert('RGB').save('public/estudio/qr/grano.jpg', quality=88)
