"""Sonido de «El presupuesto llegó el jueves»: bocina, hojas que se arrancan, motor que se va y fibrón. python3 scripts/estudio/presupuesto_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('presupuesto', 12)
Q = fx.q
import numpy as np  # noqa: E402


def motor(d, f=46, sube=1.5):
    t = fx.t(d)
    fr = f * (1 + (sube - 1) * t / d) * (1 + .03 * np.sin(t * 31))
    return fx.lp(np.sign(np.sin(2 * np.pi * np.cumsum(fr) / 48000)) + .6 * fx.ruido(d), 330) * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .4)


def bocina(a, d=.16, g=.2):
    t = fx.t(d)
    fx.add(fx.lp(np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t)), 1500) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03), a, g)


fx.add(motor(.8, 60, .7), 0, .24)
bocina(.12, .12)
bocina(.3, .2)
for a in (Q['martes'], Q['miercoles'], Q['jueves']):                   # cada día es una hoja que se arranca
    fx.raya(a - .15, .32, .6, 2600)
    fx.add(fx.swish(.4), a - .05, .35)
    fx.add(fx.golpe(90, .1), a + .04, .6)
fx.boing(Q['martes'] + .6, 150, .2)
fx.add(motor(1.7, 44, 2.1), Q['miercoles'] + .9, .28, .3)
bocina(Q['miercoles'] + 1.5, .1, .14)
fx.papel(Q['jueves'] + .45, .6)
fx.sello(Q['boton'] + .1, .7)
for i in range(3):
    fx.madera(Q['tony'] + .3 + i * .35, .45, 210)
for i in range(10):
    fx.add(fx.click(1200 if i % 2 else 1550, q=8, dec=.015), Q['noche'] + .15 + i * .27, .22)
fx.add(fx.barrido(.7, 2600), Q['rebobina'] - .1, .5)
for i in range(3):
    fx.add(fx.swish(.25), Q['rebobina'] + i * .13, .35)
for i in range(4):
    fx.raya(Q['ficha'] + .3 + i * .5, .3, .3, 1700)
    fx.add(fx.tap(), Q['ficha'] + .62 + i * .5, .5)
fx.add(fx.swish(.45), Q['enviado'], .4)
fx.add(fx.ding(1318.5), Q['enviado'] + .3, .28)
fx.add(motor(.9, 60, .6), Q['queda'], .22)
bocina(Q['queda'] + .8, .1, .16)
bocina(Q['queda'] + .95, .14, .16)
fx.raya(Q['manda'] + .02, .6, .4, 1700)
fx.add(fx.campana((784, 988, 1175), .08), Q['manda'] + .7, .26)
fx.listo()
