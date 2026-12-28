"""Sonido de «Tres minutos menos» (sintetizado, uso comercial libre). python3 scripts/estudio/parada_sound.py
Motor que pasa, lluvia mansa que se va cuando se prende el cartel, tic del reloj, relés del tablero de luces y el escape del colectivo roto.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
DUR, DOCE, CARTEL, GIRO, FRASE, ACA, NUESTRO = 734 / 24, 5.0, 8.15, 14.35, 20.25, 24.0, 27.75
fx = Mezcla(DUR, seed=29)


def roce(d, f, q=1.2, a=.03):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * .8)


def motor(a, d, g):
    t = Mezcla.t(d)
    cuerpo = sum(np.sin(2 * np.pi * f * t + .8 * np.sin(2 * np.pi * 11 * t)) / k for k, f in ((1, 74), (2, 111), (3, 149)))
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.4
    fx.add(cuerpo * env, a, g)
    fx.add(Mezcla.bp(fx.ruido(d), 700, .7) * env, a, g * .7)


def golpe(a, f=120, g=.5):
    t = Mezcla.t(.22)
    fx.add(np.sin(2 * np.pi * f * (1 + .6 * np.exp(-t * 60)) * t) * np.exp(-t * 24), a, g)
    fx.add(roce(.05, 1500, 1, .002), a, g * .4)


def tablero(a, n=16, g=.16):
    for k in range(n):
        fx.add(fx.click(2300 + 260 * (k % 4), q=7, dec=.008), a + k * .034, g, pan=-.4 + .05 * k)


motor(0, 1.5, .5)
d = CARTEL + .8
t = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 2600, .5) * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8), 0, .07)
for k in range(9):                                                          # la aguja del reloj
    fx.add(fx.click(1500 if k % 2 else 1150, q=8, dec=.02), DOCE + .3 + k * .23, .3, pan=.5)
fx.add(fx.swish(.35), CARTEL + .1, .35)
golpe(CARTEL + .52, 95, .75)
tablero(CARTEL + .75)
fx.add(fx.swish(.3), CARTEL + 3.4, .3)
motor(GIRO, 1.4, .34)
for k in range(6):                                                          # el escape
    golpe(GIRO + 1.2 + k * .31 + .05 * (k % 2), 150 - 9 * k, .34)
    fx.add(roce(.22, 900, .8, .01), GIRO + 1.22 + k * .31, .2)
motor(GIRO + 3.1, 2.3, .5)
t = Mezcla.t(1.3)
fx.add(Mezcla.bp(fx.ruido(1.3), 1800, .6) * np.minimum(1, t / .3) * np.minimum(1, (1.3 - t) / .1), FRASE, .07)
golpe(FRASE + 1.27, 110, .5)
tablero(FRASE + 1.27, 9)
for k, a in enumerate((.25, .95, 1.55)):
    t = Mezcla.t(.16)
    fx.add(np.sin(2 * np.pi * (520 + 90 * k) * t) * np.exp(-t * 26), ACA + a, .3, pan=-.4)
fx.add(fx.swish(.3), NUESTRO + .05, .3)
golpe(NUESTRO + .48, 95, .6)
tablero(NUESTRO + .5, 18)
fx.guardar(os.path.join(RAIZ, 'public/estudio/parada/fx.wav'), dbfs=-26)   # la música sale de musica_reels.py
