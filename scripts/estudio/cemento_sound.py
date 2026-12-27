"""Sonido de «140 bolsas de cemento»: bolsas que caen, llamados, toque en la pantalla. python3 scripts/estudio/cemento_sound.py"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src/estudio/cemento/tiempos.json')))
fx = Mezcla(Q['dur'], seed=6)
r = np.random.default_rng(4)


def bolsa(a, g=1.0, f=62):
    """Cincuenta kilos: golpe sordo y polvo."""
    fx.add(fx.golpe(f, .2), a, g, r.uniform(-.25, .25))
    d = .22
    t = Mezcla.t(d)
    fx.add(Mezcla.lp(fx.ruido(d), 900) * np.exp(-t * 16), a, g * .5)


def suena(a, f, g=.12):
    """Un teléfono cualquiera: dos timbrazos cortos."""
    for k in (0, .13):
        t = Mezcla.t(.1)
        fx.add(np.sin(2 * np.pi * f * t) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 28 * t))) * np.sin(np.pi * t / .1), a + k, g, r.uniform(-.4, .4))


for i in range(14):
    bolsa(-.25 + 1.62 * ((i + .5) / 14) ** .8, .38 + .02 * i, 58 + 5 * (i % 3)) if i > 1 else None
bolsa(1.33, 1.0, 48)
for i in range(3):
    fx.add(fx.swish(.22), Q[f'q{i}'] - .17, .25)
    bolsa(Q[f'q{i}'] + .03, 1.1, 52 + 4 * i)
fx.add(fx.swish(.4), Q['lejos'] - .15, .3)
for i, (a, f) in enumerate(((.35, 880), (.85, 740), (1.35, 988), (1.9, 660))):
    suena(Q['lejos'] + a, f)
    fx.add(fx.tap(), Q['lejos'] + a, .3)
fx.add(fx.swish(.4), Q['tel'] - .12, .35)
fx.add(fx.golpe(120, .08), Q['tel'] + .38, .5)
for i in range(7):
    fx.add(fx.click(1500, q=8, dec=.012), Q['tel'] + .35 + i * .1, .1)
fx.add(fx.tap(), Q['toque'], 1.0)
fx.add(fx.ding(1175), Q['toque'] + .1, .2)
for a in (11.55, 13.0, 14.75):
    d = .16
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 2600, .8) * np.sin(np.pi * t / d), a, .3)
    fx.add(fx.golpe(140, .07), a + .12, .5)
fx.add(fx.ding(1568), 14.95, .16)
fx.add(fx.swish(.4), Q['etiqueta'] - .1, .3)
fx.add(fx.click(1300, q=4, dec=.03), Q['etiqueta'] + .2, .7)
fx.add(fx.click(1700, q=4, dec=.03), Q['etiqueta'] + .26, .6)
fx.add(fx.tap(), Q['cierre'] + .4, .4)
fx.guardar(os.path.join(RAIZ, 'public/estudio/cemento/fx.wav'), dbfs=-26)
