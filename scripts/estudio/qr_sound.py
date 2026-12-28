"""Sonido de «Adentro del QR»: lector que frena, zoom al barrio, café, cuadrilla que repone casas y cartero. python3 scripts/estudio/qr_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('qr', 11)
Q = fx.q
for i in range(4):
    fx.add(fx.tap(), .1 + i * .2, .5)
fx.vibra(.95, .3, .13)                                                  # el lector frena
fx.add(fx.barrido(1.0, 700), Q['barrio'] - .35, .5)
fx.add(fx.swish(.7), Q['barrio'], .35)
for i in range(3):
    fx.add(fx.ding([659.3, 784, 988][i]), Q['plazas'] + .25 + i * .22, .2, -.3 + .3 * i)
fx.add(fx.swish(.6), Q['gira'], .38)
fx.madera(Q['gira'] + .7, .55, 170)
fx.add(fx.golpe(65, .25), Q['cafe'] + .12, .9)                         # la gota
fx.add(fx.lp(fx.ruido(.45), 900) * fx.env(.45, .01, .3), Q['cafe'] + .13, .5)
fx.add(fx.swish(.4), Q['cuadrilla'] - .3, .3)
n = 14
paso = (Q['cartero'] - .9 - Q['cuadrilla']) / n
for i in range(n):
    fx.add(fx.click(1300 + 70 * i, q=6, dec=.02), Q['cuadrilla'] + .35 + i * paso, .3, fx.pan(.5))
    fx.add(fx.golpe(150, .06), Q['cuadrilla'] + .35 + i * paso, .3, fx.pan(.4))
fx.pasos(Q['cartero'], Q['sobre'] - .2, 9, .2)
fx.papel(Q['sobre'], .55)
fx.raya(Q['tuya'], .35, .3, 1800)
fx.sello(Q['tuya'] + .6, .7)
for i in range(3):
    fx.add(fx.tap(), Q['tuya'] + 1.2 + i * .4, .6)
fx.add(fx.swish(.7), Q['mismo'] - .15, .35)
fx.add(fx.campana((784, 988, 1318.5), .07), Q['ahora'] + .15, .3)
fx.add(fx.click(2300, q=8, dec=.03), Q['ahora'] + .9, .5)
fx.listo()
