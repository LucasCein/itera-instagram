"""Efectos de «No puedo atender» (sintetizados, uso comercial libre). python3 scripts/estudio/migracion_sound.py
El zumbido contra la mesada va pegado a cada paso del teléfono; una lima que se cae, el chapuzón y el zumbido bajo el agua del final."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'migracion', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=41)


def zumbido(a, g, pan=0.0, agua=False, d=.34):
    t = Mezcla.t(d)
    f = 74 if agua else 158
    x = np.tanh(2.2 * np.sin(2 * np.pi * f * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t))
    if agua:
        x = Mezcla.lp(x, 240)
    else:
        x = Mezcla.bp(x, 520, .5) + 0.5 * Mezcla.bp(fx.ruido(d), 1900, 1.4) * (np.sin(2 * np.pi * f * t) > .4)   # traqueteo contra la piedra
    fx.add(x * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .03), a, g, pan)


for a0, b0, g, p0, p1 in ((0, Q['cenital'], .34, -.25, .1), (Q['cenital'], Q['lampara'], .22, 0, 0), (Q['lampara'], Q['borde'], .32, -.3, .3)):
    for a in np.arange(a0, b0 - .1, .56):
        zumbido(a, g, p0 + (p1 - p0) * (a - a0) / (b0 - a0))
for a in np.arange(np.ceil(Q['borde'] / .56) * .56, Q['cae'] - .2, .56):
    zumbido(a, .34)
fx.add(fx.ding(1568), Q['lampara'] + 3.7, .10)                              # la lámpara avisa que terminó
t = Mezcla.t(.55)                                                           # patina el borde
fx.add(Mezcla.bp(fx.ruido(.55), 1400, .8) * np.sin(np.pi * t / .55) ** 2, Q['cae'] - .35, .28)
fx.add(np.sin(2 * np.pi * (1250 * t - 700 * t ** 2)) * np.sin(np.pi * t / .55), Q['cae'], .07)
C = Q['cae'] + .5                                                           # chapuzón
t = Mezcla.t(.45)
fx.add(np.sin(2 * np.pi * (95 * t + 330 * t ** 2)) * np.exp(-t * 8), C, .9)
t = Mezcla.t(1.0)
fx.add(Mezcla.bp(fx.ruido(1.0), 1100, .5) * np.exp(-t * 5) * np.minimum(1, t / .008), C, .6)
r = np.random.default_rng(3)
for k in range(14):                                                         # gotas y burbujas
    d = .07 + .05 * r.random()
    t = Mezcla.t(d)
    f = 500 + 900 * r.random()
    fx.add(np.sin(2 * np.pi * (f * t + 2600 * t ** 2)) * np.exp(-t * 34), C + .35 + 1.5 * r.random() ** 1.4, .16, 1.2 * (r.random() - .5))
for a in np.arange(Q['final'] + .55, Q['dur'] - .4, 1.5):                   # sigue sonando abajo del agua
    zumbido(a, .85, 0, True, .5)
    for k in range(3):
        t = Mezcla.t(.06)
        fx.add(np.sin(2 * np.pi * (420 * t + 3000 * t ** 2)) * np.exp(-t * 36), a + .5 + k * .09, .12)
fx.guardar(os.path.join(RAIZ, 'public', 'estudio', 'migracion', 'fx.wav'), dbfs=-16)
