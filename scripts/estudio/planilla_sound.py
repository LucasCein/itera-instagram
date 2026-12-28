"""Sonido de «No cambies tu Excel» (sintetizado, uso comercial libre). python3 scripts/estudio/planilla_sound.py
Celdas que se dan vuelta como fichas, teclas, dos avisos que se pisan y una cadena de errores que cae en dominó.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
GALPON, LISTA, UNO, DOS, TRES, NINGUNA, QUEDATE, DOSMAS, HABLEMOS = 1.05, 6.0, 8.85, 12.5, 15.75, 19.1, 20.15, 21.9, 22.95
fx = Mezcla(620 / 24, seed=11)
rng = np.random.default_rng(11)


def fichas(a, d, n, g=.12):
    """Muchas celdas que se voltean: chasquidos cortos, más densos al medio."""
    for k in np.sort(rng.beta(2, 2, n)) * d:
        fx.add(fx.click(1500 + rng.random() * 1700, q=6, dec=.006 + rng.random() * .006), a + k, g * (.5 + rng.random()), pan=rng.random() * 1.2 - .6)


def teclas(a, n, paso=.085, g=.26):
    for k in range(n):
        fx.add(fx.click(1250 + 220 * (k % 3), q=5, dec=.014), a + k * paso + rng.random() * .02, g)


def golpe(a, f=110, g=.5):
    t = Mezcla.t(.2)
    fx.add(np.sin(2 * np.pi * f * (1 + .6 * np.exp(-t * 60)) * t) * np.exp(-t * 26), a, g)


def aviso(a, f, g=.13):
    fx.add(fx.ding(f), a, g)


fichas(0, .35, 40, .16)
golpe(.12, 100, .55)
fichas(GALPON, .85, 90, .12)
t = Mezcla.t(1.0)                                                            # el camión llega y se va
fx.add(np.sin(2 * np.pi * 82 * t + 1.1 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t) ** 1.2, GALPON + .5, .3)
aviso(GALPON + 3.95, 1175)
fx.add(fx.swish(.5), LISTA - .55, .32)
fichas(LISTA - .5, .4, 30, .1)
golpe(LISTA + .15, 120, .5)
for i in range(3):
    fx.add(fx.swish(.2), LISTA + .75 + i * .28, .24)
teclas(UNO + .1, 12, .05, .12)
teclas(UNO + .95, 3, .13)
aviso(UNO + 1.32, 988)
teclas(UNO + 1.95, 2, .16)
aviso(UNO + 2.35, 740)
t = Mezcla.t(.75)
fx.add(np.sin(2 * np.pi * (900 * t - 420 * t ** 2)) * np.minimum(1, t / .05) * np.minimum(1, (.75 - t) / .06), UNO + 2.05, .08)
teclas(DOS + .15, 26, .05, .17)
golpe(DOS + .95, 150, .35)
fx.add(fx.tap(), DOS + 2.22, .5)
for k in range(26):                                                          # el dominó de errores
    fx.add(fx.click(900 - 16 * k, q=5, dec=.02), DOS + 2.27 + k * .024, .3, pan=(-1) ** k * .3)
t = Mezcla.t(.5)
fx.add(np.sign(np.sin(2 * np.pi * 155 * t)) * np.exp(-t * 7), DOS + 2.3, .13)
teclas(TRES + .1, 12, .05, .12)
for i in range(3):
    fx.add(fx.swish(.25), TRES + .35 + i * .62, .28)
    teclas(TRES + .75 + i * .62, 2, .07, .22)
golpe(TRES + 2.15, 90, .55)
golpe(NINGUNA + .02, 130, .35)
fichas(QUEDATE, .7, 80, .13)
aviso(QUEDATE + .6, 1319, .15)
golpe(DOSMAS + .02, 105, .5)
fx.add(fx.tap(), DOSMAS + .25, .5)
fx.add(fx.tap(), DOSMAS + .55, .5)
fichas(HABLEMOS, .7, 90, .14)
golpe(HABLEMOS + .62, 95, .5)
fx.guardar(os.path.join(RAIZ, 'public/estudio/planilla/fx.wav'), dbfs=-26)   # la música sale de musica_reels.py
