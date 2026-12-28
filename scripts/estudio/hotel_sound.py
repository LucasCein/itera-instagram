"""Sonido de «La habitación 12»: rueditas sobre alfombra, teléfono de campanilla, choque, rebobinado, tableros y puerta. python3 scripts/estudio/hotel_sound.py"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('hotel', 13)
Q = fx.q


def ruedas(a, d, g=.3, p=0.0, pitch=1.0):
    t = fx.t(d)
    s = fx.lp(fx.ruido(d), 520 * pitch) * (.7 + .3 * np.sin(2 * np.pi * 13 * pitch * t)) + fx.bp(fx.ruido(d), 2300 * pitch, 3) * .12 * (np.sin(2 * np.pi * 7 * pitch * t) > .6)
    fx.add(s * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .12), a, g, p)


ruedas(0, 1.5, .7, -.5)
ruedas(1.55, 1.5, .7, .5, 1.25)
g = Q['general']
for r in (0, .62):                                                                        # campanilla
    for i in range(11):
        fx.add(fx.resonancia(((1860, .2), (2480, .16), (3720, .05)), .25), g + .1 + r + i * .042, .3, -.2)
fx.madera(g + 1.35, .4, 520)
fx.add(fx.campana((1046.5, 1318.5), .09), g + 2.45, .5)
fx.add(fx.tap(), g + 2.4, .8)
m, c = Q['mostrador'], Q['choque']
fx.add(fx.swish(.4), m - .1, .3)
ruedas(m, c - m, .5, -.4, 1.1)
ruedas(m, c - m, .5, .4, 1.4)
for i in range(6):                                                                        # latido que se acelera
    fx.add(fx.golpe(52, .2), m + 2.1 * (1 - (1 - i / 6) ** 1.0) * .98, .55)
fx.madera(c + .02, 1.5, 88)
fx.add(fx.golpe(60, .4), c + .02, 1.2)
fx.add(fx.resonancia(((720, .2), (1530, .12)), .5), c + .04, .5)
for i, a in enumerate((.28, .45, .56)):
    fx.madera(c + a, .5 / (i + 1), 170)
r = Q['rebobina']
d = Q['calendario'] - r
t = fx.t(d)
f = 700 + 1700 * (t / d) + 160 * np.sin(2 * np.pi * 11 * t)
fx.add(np.sin(2 * np.pi * np.cumsum(f) / 48000) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 19 * t))) * .3 + fx.bp(fx.ruido(d), 2800, 1) * .5, r, .24)
fx.add(fx.click(800, q=3, dec=.05), r, 1.1)
fx.add(fx.click(800, q=3, dec=.05), r + d - .03, 1.1)
k = Q['calendario']
for i in range(3):
    fx.add(fx.swish(.3), k + .1 + i * .12, .3)
    fx.madera(k + .4 + i * .12, .6, 190 + 30 * i)
for i in range(3):
    fx.madera(k + 2.43 + i * .05, .55, 380 + 60 * i)
    fx.add(fx.click(1800, q=6, dec=.03), k + 2.43 + i * .05, .6)
fx.add(fx.ding(1318.5), k + 2.6, .4)
b = Q['dobla']
ruedas(b, 1.0, .5, -.3)
fx.corre(b + .9, .4, .3, 300)
fx.madera(b + 1.3, .6, 140)
ruedas(b + 1.1, 1.5, .5, .3, 1.25)
fx.madera(b + 2.7, .6, 140)
z = Q['cierre']
fx.add(fx.swish(.6), z - .15, .3)
fx.add(fx.resonancia(((2093, .3), (4186, .08)), 1.2), z + .3, .5)                         # timbre de recepción
fx.add(fx.pad([196, 246.9, 293.7], 3.0), z, .14)
fx.listo()
