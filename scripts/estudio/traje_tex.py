"""Texturas de «El traje de otro»: carteles, etiqueta, cinta métrica y corbata. python3 scripts/estudio/traje_tex.py"""
import os
import random

from PIL import Image, ImageDraw, ImageFont

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
S = os.path.join(R, 'public/estudio/traje/tex')
os.makedirs(S, exist_ok=True)


def F(n, t, peso=None):
    from fuentes import fuente
    return fuente(n, t, peso)


def etiqueta():
    im = Image.new('RGB', (900, 560), '#EFE4CB')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((26, 26, 874, 534), 22, outline='#7A1F1B', width=8)
    d.text((450, 150), 'TALLE', font=F('anton', 120), fill='#7A1F1B', anchor='mm')
    d.text((450, 340), 'ÚNICO', font=F('anton', 230), fill='#221A16', anchor='mm')
    im.save(S + '/etiqueta.png')


def metro():
    """Cinta métrica: 40 cm que se repiten."""
    im = Image.new('RGB', (4000, 200), '#F2C22E')
    d = ImageDraw.Draw(im)
    for i in range(400):
        x = i * 10
        h = 110 if i % 10 == 0 else (70 if i % 5 == 0 else 40)
        d.line((x, 0, x, h), fill='#221A16', width=5 if i % 10 == 0 else 2)
        if i % 10 == 0:
            d.text((x + 12, 148), str(i // 10 + 1), font=F('dmsans', 78, 800), fill='#B3261E' if i % 100 == 0 else '#221A16', anchor='lm')
    im.save(S + '/metro.png')


def corbata():
    r = random.Random(2)
    im = Image.new('RGB', (512, 1024), '#A3231F')
    d = ImageDraw.Draw(im)
    for j in range(24):
        for i in range(9):
            x, y = i * 64 + (32 if j % 2 else 0), j * 44 + 12
            d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#F4E3C4')
    im.save(S + '/corbata.png')


def precio():
    im = Image.new('RGB', (600, 420), '#23302B')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 600, 420), outline='#B98350', width=22)
    for y, t, s in ((90, 'HOY', 74), (190, 'Facturas', 92), (310, 'Pan de campo', 72)):
        d.text((300, y), t, font=F('caveat', s, 700), fill='#F3EFE2', anchor='mm')
    im.save(S + '/pizarra.png')


def repasador():
    im = Image.new('RGB', (600, 600), '#F3EADB')
    d = ImageDraw.Draw(im, 'RGBA')
    for k in range(0, 600, 60):
        d.rectangle((k, 0, k + 26, 600), fill=(190, 40, 34, 130))
        d.rectangle((0, k, 600, k + 26), fill=(190, 40, 34, 130))
    im.save(S + '/repasador.png')


etiqueta(), metro(), corbata(), precio(), repasador()
from fuentes import _ttf  # noqa: E402

open(S + '/caprasimo.ttf', 'wb').write(_ttf('caprasimo'))
