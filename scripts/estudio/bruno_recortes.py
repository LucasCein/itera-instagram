"""Recortes de «Bruno tiene una panadería»: quita el fondo de las fotos (rembg, modelo isnet) y les da borde de tijera.
Fotos de Pexels (licencia Pexels); no se commitean. python bruno_recortes.py [--bajar] → public/estudio/bruno/*.png
Requiere: pip install rembg onnxruntime opencv-python-headless"""
import os
import sys
import urllib.request

import cv2
import numpy as np
from PIL import Image

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'bruno')
FOTOS = {'bruno': 6605421, 'reloj': 18911015, 'celular': 30930310, 'manos': 11923993, 'tostada': 7696923, 'par': 1775033,
         'canasta': 2000498, 'masa': 29609010, 'bandeja': 7965947, 'medialunas': 7140434}
BORDE = {'bruno': 16, 'reloj': 13, 'celular': 0, 'manos': 14, 'tostada': 16, 'baguettes': 15, 'canasta': 15, 'masa': 16, 'bandeja': 9}
os.makedirs(f'{D}/src', exist_ok=True)
if '--bajar' in sys.argv:
    for n, i in FOTOS.items():
        rq = urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1800', headers={'User-Agent': 'curl/8'})
        open(f'{D}/src/{n}.jpg', 'wb').write(urllib.request.urlopen(rq).read())
    par = Image.open(f'{D}/src/par.jpg').convert('RGB')      # dos baguettes enteras, sin las manos de la foto
    dos = Image.new('RGB', (1000, 1560), (250, 244, 246))
    dos.paste(par.crop((250, 130, 650, 1480)), (40, 210))
    dos.paste(par.crop((860, 900, 1290, 2400)).rotate(180), (520, 40))
    dos.save(f'{D}/src/baguettes.jpg', quality=95)
    from rembg import new_session, remove
    s = new_session('isnet-general-use')
    for n in BORDE:
        im = Image.open(f'{D}/src/{n}.jpg').convert('RGB')
        im.thumbnail((1700, 1700))
        remove(im, session=s).save(f'{D}/src/{n}.png')
for n, b in BORDE.items():
    im = np.array(Image.open(f'{D}/src/{n}.png').convert('RGBA'))
    a = (im[..., 3] > 150).astype(np.uint8)
    num, lab, st, _ = cv2.connectedComponentsWithStats(a)
    for k in range(1, num):                                  # pelusas del recorte
        if st[k, 4] < 0.01 * a.sum():
            a[lab == k] = 0
    a = cv2.erode(a, np.ones((3, 3), np.uint8))
    p = b + 12
    im, a = np.pad(im, ((p, p), (p, p), (0, 0))), np.pad(a, p)
    alfa = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.0)
    out = np.zeros_like(im)
    if b:                                                    # papel blanco alrededor, cortado en tramos rectos
        g = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1)))
        cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        borde = np.zeros(a.shape, np.uint8)
        for c in cs:
            if len(c) > 80:
                cv2.fillPoly(borde, [cv2.approxPolyDP(c, 3.6, True)], 255, lineType=cv2.LINE_AA)
        papel = np.array([250, 246, 238], np.float32)
        alfa_b = np.maximum(borde / 255.0, alfa)
        rgb = im[..., :3] * alfa[..., None] + papel * (1 - alfa[..., None])
        out[..., :3], out[..., 3] = rgb, alfa_b * 255
    else:
        out[..., :3], out[..., 3] = im[..., :3], alfa * 255
    ys, xs = np.where(out[..., 3] > 10)
    o = Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    o.save(f'{D}/{n}.png')
    print(n, o.size)
# textura de papel: fibras y arrugas suaves, en gris medio para mezclar con «multiply»
rng = np.random.default_rng(5)
g = rng.normal(0, 1, (1920, 1080)).astype(np.float32)
t = 0.55 * cv2.GaussianBlur(g, (0, 0), 0.8) / 0.35 + 1.6 * cv2.GaussianBlur(g, (0, 0), 9) / 0.032 * 0.35 + 2.0 * cv2.GaussianBlur(g, (0, 0), 60) / 0.005 * 0.3
f = np.zeros_like(g)
for _ in range(1500):
    x, y, q, L = rng.uniform(0, 1080), rng.uniform(0, 1920), rng.uniform(0, 3.14), rng.uniform(8, 34)
    cv2.line(f, (int(x), int(y)), (int(x + L * np.cos(q)), int(y + L * np.sin(q))), float(rng.choice([-1, 1])), 1, cv2.LINE_AA)
Image.fromarray(np.clip(238 + 5 * t + 9 * f, 0, 255).astype(np.uint8)).save(f'{D}/papel.png')
# reloj sin agujas: se borran para dibujar unas de cartulina que giran
im = np.array(Image.open(f'{D}/reloj.png'))
rgb = im[..., :3].copy()
g, sat = rgb.max(-1).astype(int), rgb.max(-1).astype(int) - rgb.min(-1)
yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
r, ang = np.hypot(xx - 302, yy - 441), np.degrees(np.arctan2(441 - yy, xx - 302))
osc = (g < 205) | (sat > 40)
recta = np.abs((xx - 302) * (341 - 441) - (yy - 441) * (443 - 302)) / np.hypot(100, 141)     # distancia al minutero
m = (osc & (r < 112)) | (osc & (r < 146) & (ang > 22) & (ang < 50)) | (osc & (r < 130) & (ang > 130) & (ang < 172)) | (osc & (r < 172) & (recta < 5) & (ang > 0) & (ang < 90))
m = cv2.dilate(m.astype(np.uint8) * 255, np.ones((6, 6), np.uint8))
im[..., :3] = cv2.inpaint(rgb[..., ::-1].copy(), m, 6, cv2.INPAINT_TELEA)[..., ::-1]
Image.fromarray(im).save(f'{D}/reloj-vacio.png')
