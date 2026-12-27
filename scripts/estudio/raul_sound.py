"""Sonido de «Lo sabe Raúl»: tornillo, reloj, ovillo, cajones de madera, teclado. python3 scripts/estudio/raul_sound.py"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src/estudio/raul/tiempos.json')))
fx = Mezcla(Q['dur'], seed=5)
r = np.random.default_rng(2)


def metal(a, g=.4, f=2300):
    fx.add(fx.resonancia(((f, .5), (f * 1.52, .3), (f * 2.31, .18)), .5), a, g)
    fx.add(fx.click(f, q=6, dec=.02), a, g)


def cajon(a, g=.8):
    """Madera que corre y tope."""
    d = .3
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 520, 1.2) * np.minimum(1, t / .03) * (1 - t / d), a, g * .6)
    fx.add(fx.golpe(130, .09), a + .26, g)
    fx.add(fx.click(820, q=4, dec=.03), a + .26, g * .5)


def cosas(a, n, f, g=.2):
    for _ in range(n):
        fx.add(fx.click(f * r.uniform(.8, 1.3), q=9, dec=.02), a + abs(r.normal(0, .1)), g * r.uniform(.4, 1), r.uniform(-.3, .3))


def rueda(a, b, g=.16):
    d = b - a
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 260, .9) * np.sin(np.pi * t / d) * (.7 + .3 * np.sin(t * 40)), a, g)


def ping(a, g=.35):
    fx.add(fx.golpe(190, .05), a, g)
    fx.add(fx.click(1900, q=5, dec=.02), a, g * .7)


metal(.33, .6)
metal(.47, .25, 2500)
metal(.56, .14, 2600)
fx.add(fx.swish(.4), Q['macro'] - .15, .45)
fx.add(fx.click(1500, q=5, dec=.04), Q['macro'] + .62, .8)
# el reloj: apurado arriba, exacto abajo
for a, b, paso in ((Q['macro'] + .7, Q['sale'], .25), (Q['sale'] + .4, Q['cajA'], .25), (Q['cajA'], Q['abajo'], .125), (Q['abajo'] + .2, Q['abre'] + .5, .25)):
    for i, x in enumerate(np.arange(a, b - .05, paso)):
        fx.add(fx.click(1750 if i % 2 else 2150, q=8, dec=.014), x, .17)
fx.add(fx.swish(.4), Q['sale'] - .1, .3)
rueda(5.0, 8.1)
for a, n, f in ((Q['cajA'] + .1, 7, 1500), (Q['cajB'] + .15, 16, 3000)):
    cajon(a)
    cosas(a + .3, n, f)
    ping(a + .25)
rueda(Q['cajC'] - .4, Q['cajC'] + .5, .2)
cajon(Q['bis'] + .02, 1)
cosas(Q['bis'] + .3, 14, 2200, .3)
ping(Q['bis'] + .05, .5)
fx.add(fx.swish(.4), Q['abajo'] - .15, .3)
for i in range(18):                                          # «tornillo allen 5/16»
    fx.add(fx.tap(), Q['abajo'] + .25 + i * .07 + r.uniform(-.012, .012), .34)
fx.add(fx.ding(1318), Q['abajo'] + 1.62, .2)
rueda(Q['sale214'], Q['abre'], .2)
cajon(Q['abre'], .8)
metal(Q['abre'] + .5, .35)
fx.add(fx.campana(), Q['abre'] + .56, .3)
fx.add(fx.swish(.45), Q['arriba'] - .15, .35)
for a in (Q['arriba'] + .2, Q['arriba'] + .35, Q['numeros'], Q['cartel'] + .95, Q['cartel'] + 2.15):
    ping(a)
for i, x in enumerate(np.arange(Q['arriba'] + .5, Q['cierre'], .5)):
    fx.add(fx.click(1750 if i % 2 else 2150, q=8, dec=.014), x, .13)
fx.add(fx.swish(.4), Q['cartel'] - .1, .3)
fx.add(fx.swish(.3), Q['cierre'], .2)
fx.guardar(os.path.join(RAIZ, 'public/estudio/raul/fx.wav'), dbfs=-26)
