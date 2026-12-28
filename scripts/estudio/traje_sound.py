"""Sonido de «El traje de otro»: calle tranquila, paño que cruje, botón que salta, cinta métrica y campanita de puerta. python3 scripts/estudio/traje_sound.py"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('traje', 12)
Q = fx.q


def tela(a, d=.6, g=.3):
    t = fx.t(d)
    fx.add(fx.bp(fx.ruido(d), 1300, .8) * np.sin(np.pi * t / d) ** 1.5 * (.6 + .4 * np.abs(np.sin(t * 23))), a, g, fx.pan())


def pajaro(a, g=.05):
    for i in range(fx.r.integers(2, 5)):
        t = fx.t(.09)
        fx.add(np.sin(2 * np.pi * (3300 * t + fx.r.uniform(-9000, 9000) * t ** 2)) * np.sin(np.pi * t / .09), a + i * .13, g, fx.pan(.8))


fx.add(fx.lp(fx.ruido(Q['dur']), 320), 0, .05)
for a in (.6, 3.3, 11.2, 14.2, 18.9):
    pajaro(a)
tela(.05, .9, .35)
for a in (Q['otro'], Q['mangas'], Q['puerta'], Q['boton'], Q['generico'], Q['vos'], Q['metro'], Q['justo']):
    fx.add(fx.swish(.35), a - .06, .3)
    tela(a + .02, .5, .3)
fx.add(fx.click(1500, q=7, dec=.03), Q['otro'] + .3, .5)
fx.add(fx.golpe(80, .2), Q['mangas'] + .15, .7)
for i in range(9):
    fx.add(fx.click(900 + 60 * i, q=8, dec=.02), Q['puerta'] + .2 + i * .075, .3)
fx.boing(Q['puerta'] + .25, 190, .22, .6, 2.1)
b = Q['puerta'] + .95
fx.add(fx.click(1100, q=2, dec=.05), b, 1.7)
fx.add(fx.swish(.5), b + .02, .5, .5)
for i, a in enumerate((.42, .6, .7, .76)):
    fx.madera(b + a, .5 / (i + 1), 420)
fx.madera(Q['boton'] + .3, .6, 110)
m = Q['metro']
t = fx.t(1.5)
fx.add(fx.bp(fx.ruido(1.5), 4200, 2) * np.minimum(1, t / .1) * np.minimum(1, (1.5 - t) / .1), m + .1, .2)
for i in range(20):
    fx.add(fx.click(2600, q=9, dec=.01), m + .1 + i * .07, .2, -.4 + .04 * i)
fx.madera(m + 1.65, .5, 380)
j = Q['justo']
tela(j, .7, .5)
fx.add(fx.campana((1568, 1975.5), .09), j + .25, .4)
fx.papel(j + .5, .4)
fx.add(fx.campana((659.3, 830.6, 987.8), .09), j + 1.0, .24)
fx.listo()
