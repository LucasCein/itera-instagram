"""Sonido de «La hoja que se vuelve sistema»: birome, papel que se levanta, tinta que se estira, reparto y vidrio. python3 scripts/estudio/tinta_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('tinta', 4)
Q = fx.q
for i in range(13):
    fx.raya(.02 + i * .115, .085, .34, 2300 + 300 * (i % 3))
fx.add(fx.swish(.6), 1.6, .3, .5)
for a in (Q['lee'], Q['lee2'], Q['lee3']):
    fx.add(fx.swish(.5), a - .1, .24, fx.pan())
fx.raya(Q['lee2'], .4, .14, 1500)
m = Q['mira']
fx.raya(m - .1, .5, .5, 1900)                                                              # la hoja se despega
fx.add(fx.barrido(1.3, 900), m, .5)
for i in range(16):
    fx.add(fx.click(1700 + 90 * i, q=9, dec=.02), m + .3 + i * .07, .22, fx.pan(.6))
for i in range(5):
    fx.add(fx.ding([523.3, 587.3, 659.3, 784, 880][i]), m + 1.45 + i * .07, .16, fx.pan())
fx.add(fx.swish(.4), Q['tachado'] - .1, .28)
fx.raya(Q['tachado'] + .1, .2, .35, 1500)
fx.add(fx.campana((988, 1318.5), .07), Q['tachado'] + .4, .32)
fx.add(fx.swish(.5), Q['flecha'] - .1, .3)
fx.add(fx.lp(fx.ruido(3.6), 260) * .5, Q['flecha'] + .1, .22)                              # el camión en marcha, bajito
for i in range(4):
    fx.add(fx.tap(), Q['flecha'] + .4 + i * .55, .7)
    fx.add(fx.ding(1046.5 * [1, 1.122, 1.26, 1.5][i]), Q['flecha'] + .4 + i * .55, .15)
fx.add(fx.swish(.45), Q['cabeza'] - .1, .28)
for i in range(4):
    fx.add(fx.tap(), Q['cabeza'] + .5 + i * .16, .8, -.3 + .2 * i)
fx.add(fx.swish(.6), Q['misma'], .3)
p = Q['pantalla']
fx.add(fx.golpe(70, .3), p + .35, .9)
fx.add(fx.resonancia(((1410, .2), (2890, .1), (4300, .05)), .9), p + .35, .4)
fx.add(fx.barrido(1.0, 3200), p + .2, .2)
fx.add(fx.campana((784, 988, 1175), .08), Q['cierre'] + .1, .28)
fx.listo()
