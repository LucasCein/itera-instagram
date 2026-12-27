"""Fuentes de la marca (public/fonts, .woff2) para dibujar con Pillow."""
import functools
import io
import os

from fontTools.ttLib import TTFont
from PIL import ImageFont

DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'fonts')


@functools.lru_cache(None)
def _ttf(nombre):
    b = io.BytesIO()
    f = TTFont(f'{DIR}/{nombre}.woff2')
    f.flavor = None
    f.save(b)
    return b.getvalue()


def fuente(nombre, px, peso=None):
    F = ImageFont.truetype(io.BytesIO(_ttf(nombre)), px)
    if peso:
        ejes = F.get_variation_axes()
        F.set_variation_by_axes([14, peso] if len(ejes) == 2 else [peso])
    return F


def centrado(d, w, y, texto, f, color):
    a = d.textbbox((0, 0), texto, font=f)
    d.text(((w - a[2] - a[0]) / 2, y - (a[3] + a[1]) / 2), texto, font=f, fill=color)
