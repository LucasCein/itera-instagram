"""Sonido de «Vendía zapatos que no tenía»: papeles que se pinchan, hilo que se tensa, flash, sellos, rotuladora. python3 scripts/estudio/zappos_sound.py"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src/estudio/zappos/tiempos.json')))
fx = Mezcla(Q['dur'], seed=8)
r = np.random.default_rng(3)
pan = lambda: r.uniform(-.35, .35)  # noqa: E731


def papel(a, g=.6):
    """Aire del papel que baja y el golpe contra la pared."""
    p = pan()
    d = .14
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 2400, .8) * (t / d) ** 2, a + .03, g * .35, p)
    fx.add(fx.golpe(110, .09), a + .17, g, p)
    fx.add(fx.click(2100, q=5, dec=.02), a + .175, g * .5, p)


def cuerda(f):
    return fx.resonancia(((f, .5), (2 * f, .2), (3 * f, .08)), .5)


def raya(a, d, g=.25, f=1700):
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), f, 1.4) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .04) * (.7 + .3 * np.sin(t * 55)), a, g, pan())


def rotulo(a, n, g=.26):
    for i in range(n):
        fx.add(fx.click(1250 + 60 * (i % 3), q=9, dec=.018), a + i / 34, g, -.2 + .4 * i / n)


def sello(a, g=.9):
    fx.add(fx.golpe(82, .16), a + .09, g)
    fx.add(fx.click(700, q=3, dec=.05), a + .09, g * .5)


fx.add(fx.click(1600, q=4, dec=.03), .01, .8)
for i in range(4):
    a = Q['vuelan'] + i * .17
    raya(a - .03, .09, .5, 3400)
    fx.add(fx.swish(.4), a, .38, -.3 + .2 * i)
rotulo(Q['cero'], 7)
for a in (Q['anio'] - .15, Q['local'] - .3, Q['pega'][0] - .35, Q['pedido'] - .1, Q['vuelve'] - .15, Q['paga'] - .15, Q['manda'] - .2, Q['cuenta'] - .2, Q['pregunta'] - .15, Q['zappos'] - 1, Q['deposito'] - .25, Q['fotos'][0] - .15):
    fx.add(fx.swish(.34), a, .26, pan())
    fx.add(cuerda(196 * r.choice([1, 1.122, 1.335])), a + .42, .07, pan())
for a in (Q['anio'] - .12, Q['local'] - .05, *Q['pega'], Q['pedido'], Q['paga'] - .2, Q['cuenta'] - .15, Q['pregunta'] - .15, *Q['si'], Q['zappos'] - .75, Q['amazon'] - .1, Q['deposito'] - .15, *Q['fotos'], Q['cierre'] + .1):
    papel(a)
raya(Q['anio'] + .75, .45, .16)
fx.add(fx.swish(.3), Q['nick'] + .1, .25)
for a in Q['flash']:
    fx.add(fx.click(1600, q=4, dec=.03), a, .9)
    fx.add(fx.click(900, q=4, dec=.04), a + .06, .7)
    t = Mezcla.t(.38)
    fx.add(np.sin(2 * np.pi * (3200 * t + 2600 * t ** 2)) * np.exp(-t * 7), a + .04, .05)
raya(Q['pedido'] + .55, .35, .2)
rotulo(Q['vuelve'] + .35, 15)
raya(Q['paga'] + .05, .4, .3, 4200)
sello(Q['sello'])
fx.add(fx.golpe(68, .22), Q['manda'] + .17, 1.0)
rotulo(Q['manda'] + .12, 12)
fx.add(fx.swish(.4), Q['manda'] + .55, .35, .5)
sello(Q['nada'], .8)
for i in range(24):
    fx.add(fx.click(1500, q=8, dec=.02), Q['pregunta'] + .2 + i * .055, .16)
for a in (20.25, 20.8, 21.4, 21.75):
    raya(a, .4, .2)
for a in Q['si']:
    sello(a + .14, .6)
rotulo(Q['zappos'] + .05, 6, .4)
raya(Q['amazon'] + .6, .45, .18)
raya(Q['tacha'], .17, .5, 1300)
raya(Q['tacha'] + .2, .17, .5, 1300)
fx.add(fx.swish(.5), Q['cae'], .4)
rotulo(Q['encargo'], 11, .34)
for i, a in enumerate(Q['quien']):
    fx.add(fx.ding(880 * [1, 1.122, 1.26, 1.5][i]), a, .12, pan())
    fx.add(fx.tap(), a, .4, pan())
fx.guardar(os.path.join(RAIZ, 'public/estudio/zappos/fx.wav'), dbfs=-26)   # la música sale de musica_reels.py
