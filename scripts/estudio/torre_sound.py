"""Sonido de «Un almacén con torre de control»: cinta, turbina, radio, torre que se apaga y balizas. python3 scripts/estudio/torre_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('torre', 15)
Q = fx.q
import numpy as np  # noqa: E402


def turbina(d, a0=140, a1=900):
    t = fx.t(d)
    k = t / d
    x = fx.bp(fx.ruido(d), 700, .7) * .8 + .16 * np.sin(2 * np.pi * np.cumsum(a0 + (a1 - a0) * k ** 1.6) / 48000)
    return x * np.minimum(1, t / .3) * np.minimum(1, (d - t) / (d * .35))


def radio(a, d=.18, g=.22):
    """El «pshh» del micrófono de la torre."""
    fx.add(fx.bp(fx.ruido(d), 2100, 1.6), a, g)
    fx.add(fx.click(1500, q=9, dec=.02), a, g)


radio(.02)
fx.add(fx.ding(1174.7), .12, .16)
fx.corre(.5, 1.6, .2, 260)
radio(Q['despega'] - .25, .14)
fx.add(turbina(Q['torre'] - Q['despega'] + .4), Q['despega'] - .1, .55)
fx.add(fx.swish(.9), Q['aire'], .4, .3)
radio(Q['torre'] + .05)
for i in range(8):                                                     # balizas en ola
    fx.add(fx.ding(880 * 2 ** (i / 12)), Q['pista'] + .1 + i * .13, .09, -.5 + i * .14)
a = Q['apaga']
fx.add(fx.click(900, q=3, dec=.05), a, .9)
fx.add(turbina(1.5, 420, 60), a + .05, .35)
fx.add(fx.sub(41, 1.4), a + .05, .5)
for i in range(3):
    fx.corre(Q['tres'] - .1 + i * .35, .9, .25, 240 + 60 * i)
for i in range(3):
    fx.add(fx.golpe(95 - 10 * i, .16), Q['tres'] + 1.5 + i * .14, .8, -.3 + .3 * i)
radio(Q['vuelve'] - .1)
fx.add(fx.campana((784, 988, 1318.5), .09), Q['vuelve'] + .1, .26)
for i in range(8):
    fx.add(fx.ding(880 * 2 ** (i / 12)), Q['vuelve'] + .5 + i * .1, .08, -.5 + i * .14)
fx.corre(Q['vuelve'] + .4, 1.2, .22, 260)
fx.add(turbina(1.8), Q['vuelve'] + 1.7, .4)
fx.add(turbina(2.0), Q['hacemos'] - .3, .3)
fx.add(fx.campana((659.3, 784, 988), .09), Q['hacemos'] + .9, .24)
fx.listo()
