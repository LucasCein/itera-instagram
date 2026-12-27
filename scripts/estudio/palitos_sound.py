"""Sonido de «La pregunta repetida»: birome sobre papel, resaltador, palitos que saltan, hoja que se da vuelta. python3 scripts/estudio/palitos_sound.py"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src/estudio/palitos/tiempos.json')))
fx = Mezcla(Q['dur'], seed=4)
r = np.random.default_rng(9)


def raya(a, d=.09, g=.4, pan=0.0, f=2600):
    t = Mezcla.t(d)
    s = Mezcla.bp(fx.ruido(d), f, 1.1) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .02)
    fx.add(s, a, g, pan)
    fx.add(fx.golpe(170, .05), a, g * .5, pan)


for a in Q['toc']:
    raya(a, .12, .75)
n = 40
for i in range(n):
    raya(Q['cuenta'] + (Q['llena'] - Q['cuenta']) * (i / n) ** .95, .06, .12 + .10 * r.random(), r.uniform(-.4, .4), r.uniform(2200, 3400))
for i in range(3):
    raya(Q['marca'] + .3 * i, .26, .30, 0, 1300)
for i in range(26):
    fx.add(fx.click(700 + 45 * (i % 9), q=8, dec=.03), Q['salta'] - .3 + .36 * i / 26, .13, r.uniform(-.5, .5))
    fx.add(fx.click(950 + 60 * (i % 7), q=9, dec=.03), Q['salta'] + .28 + .36 * i / 26, .15, r.uniform(-.5, .5))
fx.add(fx.swish(.45), Q['salta'] + .05, .4)
for i in range(3):
    raya(Q['fija'] + .12 + .16 * i, .14, .22)
    fx.add(fx.tap(), Q['fija'] + .46 + .16 * i, .5, -.3 + .3 * i)
for i in range(7):
    fx.add(fx.tap(), Q['rapidas'] + .15 + .055 * i, .22)
raya(Q['rapidas'] + .55, .2, .25)
fx.add(fx.ding(1175), Q['llega'], .16)
fx.add(fx.swish(.2), Q['contesta'], .2)
fx.add(fx.click(1500, q=10, dec=.04), Q['tilde'] + .15, .3)
fx.add(fx.click(1900, q=10, dec=.04), Q['tilde'] + .27, .3)
raya(Q['cierre'] + .1, .45, .22)
raya(Q['cierre'] + .55, .28, .3)
fx.guardar(os.path.join(RAIZ, 'public/estudio/palitos/fx.wav'), dbfs=-26)   # la música sale de musica_reels.py
