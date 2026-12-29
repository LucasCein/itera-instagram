"""Sonido de «El sistema de Nico»: papel, soga, roldana, timbre y globos. python3 scripts/estudio/nico_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('nico', 13)
Q = fx.q
import numpy as np  # noqa: E402


def pop(a, g=.5):
    fx.add(fx.click(900, q=2, dec=.03), a, g, fx.pan(.6))
    fx.add(fx.golpe(190, .05), a, g * .7, fx.pan(.5))


def roldana(a, d, sube=1.3):
    t = fx.t(d)
    fx.add(np.sin(2 * np.pi * np.cumsum(760 * (1 + (sube - 1) * t / d) * (1 + .06 * np.sign(np.sin(t * 38)))) / 48000) * np.sin(np.pi * t / d), a, .05, .2)
    fx.corre(a, d, .28, 600)


fx.papel(0, .4)
roldana(.08, .45, .6)
roldana(1.12, .45, .6)
fx.corre(Q['tira'] - .05, .4, .4, 500)
fx.boing(Q['tira'] + .1, 170, .22)
fx.add(fx.campana((1568, 2093), .05), Q['timbre'], .32)
fx.add(fx.campana((1568, 2093), .05), Q['timbre'] + .35, .2)
roldana(Q['baja'], .75, .75)
fx.madera(Q['baja'] + .78, .5, 190)
roldana(Q['sube'], .9, 1.35)
fx.add(fx.ding(1046.5), Q['sube'] + 1.0, .2)
fx.add(fx.tap(), Q['aja'] + .2, .5)
fx.boing(Q['falla'], 260, .3, .6, .45)
fx.add(fx.campana((1568, 2093), .05), Q['dos'], .3)
fx.add(fx.campana((1396.9, 1864.7), .05), Q['dos'] + .3, .3)
b = Q['bueno'] - Q['lio']
for i in range(9):                                                     # el lío: baldes, campanas y globos encima
    a = Q['lio'] + b * i / 9
    fx.madera(a, .45, 150 + 30 * (i % 4))
    fx.add(fx.click(1500 + 200 * (i % 3), q=5, dec=.03), a + .1, .3, fx.pan(.7))
    if i % 2:
        roldana(a, .35, 1.5)
    if i % 3 == 2:
        pop(a + .16)
fx.add(fx.golpe(60, .3), Q['bueno'] - .02, .8)
fx.add(fx.swish(.5), Q['bueno'], .3)
fx.add(fx.campana((1568, 2093), .05), Q['atiende'] + .1, .22)
for i in range(3):
    fx.add(fx.tap(), Q['atiende'] + 1.0 + i * .5, .5)
fx.papel(Q['atiende'] + 2.3, .45)
fx.boing(Q['como'] + .1, 200, .16)
fx.add(fx.tap(), Q['mirando'] + .3, .4)
fx.papel(Q['cierre'], .55)
fx.add(fx.campana((784, 988, 1318.5), .08), Q['cierre'] + .4, .28)
fx.listo()
