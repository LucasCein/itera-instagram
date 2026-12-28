"""Sonido de «Esta inmobiliaria no existe» (sintetizado, uso comercial libre). python3 scripts/estudio/inmobiliaria_sound.py
Grafito sobre papel, hojas que se corren, una puerta y un manojo de llaves.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
PUERTA, CASAS, VISITA, DUENO, LLAVE, LOTE = 3.8, 8.8, 14.05, 18.3, 21.75, 25.6
fx = Mezcla(704 / 24, seed=5)
rng = np.random.default_rng(5)


def lapiz(a, d, g=.2, trazos=None):
    """Raspado de lápiz: ruido filtrado con la presión de cada trazo."""
    t = Mezcla.t(d)
    x = rng.normal(size=len(t))
    x = x - np.convolve(x, np.ones(9) / 9, 'same')
    x = np.convolve(x, np.ones(4) / 4, 'same')
    n = trazos or max(2, int(d * 6))
    fx.add(x * np.abs(np.sin(np.pi * n * t / d)) ** .7 * np.sin(np.pi * t / d) ** .3, a, g, pan=rng.random() * .5 - .25)


def golpe(a, f=110, g=.45):
    t = Mezcla.t(.2)
    fx.add(np.sin(2 * np.pi * f * (1 + .6 * np.exp(-t * 60)) * t) * np.exp(-t * 26), a, g)


lapiz(0, 1.9, .3)
lapiz(2.1, .8, .2)
lapiz(PUERTA + .05, .6, .3, 9)                                                # la goma
lapiz(PUERTA + .75, .6, .24)
for i, a in enumerate((2.7, 3.4, 4.0)):
    for k in range(5):
        fx.add(fx.click(1300 + 180 * (k % 3), q=5, dec=.014), PUERTA + a + k * .055, .24)
fx.add(fx.tap(), PUERTA + 4.45, .5)
for a in (CASAS, VISITA, DUENO, LLAVE, LOTE):                                 # la hoja se corre
    fx.add(fx.swish(.6), a - .4, .32)
    lapiz(a, .9, .22)
for i, a in enumerate((1.64, 2.16, 2.85)):
    golpe(CASAS + a + .05, 130 + 20 * i, .35)
    fx.add(fx.ding(880 + 160 * i), CASAS + a + .08, .08)
t = Mezcla.t(.16)                                                            # el perro, cortito
fx.add(np.sin(2 * np.pi * (520 * t - 900 * t ** 2)) * np.sin(np.pi * t / .16) * .8 + rng.normal(size=len(t)) * .12 * np.sin(np.pi * t / .16), CASAS + 3.2, .2)
lapiz(CASAS + 4.45, .3, .42, 1)
fx.add(fx.swish(.3), CASAS + 4.75, .3)
for k in range(10):
    fx.add(fx.click(2300, q=9, dec=.008), VISITA + .9 + k * .1, .16)
golpe(VISITA + 1.55, 140, .42)
lapiz(VISITA + 1.6, .2, .3, 2)
fx.add(fx.swish(.6), VISITA + 2.35, .26)
fx.add(fx.ding(1175), VISITA + 3.03, .16)
fx.add(fx.ding(1568), VISITA + 3.16, .14)
for k in range(24):
    fx.add(fx.click(1700 + 30 * k, q=8, dec=.008), DUENO + .4 + 1.6 * (k / 24) ** .8, .13)
golpe(DUENO + 2.1, 120, .4)
for k in range(9):                                                           # llaves
    fx.add(fx.ding(2600 + rng.random() * 1700), LLAVE + 2.05 + rng.random() * .5, .045, pan=rng.random() * .4 - .2)
fx.add(fx.ding(1319), LLAVE + 2.5, .14)
golpe(LOTE + .75, 95, .5)
lapiz(LOTE + .3, 1.1, .26)
fx.guardar(os.path.join(RAIZ, 'public/estudio/inmobiliaria/fx.wav'), dbfs=-26)   # la música sale de musica_reels.py
