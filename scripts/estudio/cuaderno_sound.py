"""Efectos de «Tu cuaderno» (sintetizados, uso comercial libre). python3 scripts/estudio/cuaderno_sound.py
Papel, discos que ruedan y calzan: cada hoja y cada tapa hace «clac» justo cuando se nombra."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'cuaderno', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=17)


def papel(a, d=.3, g=.3, f=2600, pan=0.0):
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), f, .7) * np.sin(np.pi * t / d) ** 1.3 * (.7 + .3 * np.sin(2 * np.pi * 23 * t)), a, g, pan)


def clac(a, g=.5, n=5, f=1500):
    """Los discos calzan en fila: varios chasquidos casi juntos y el golpe del taco de hojas."""
    for k in range(n):
        fx.add(fx.click(f + 90 * k, q=6, dec=.012), a + k * .014, g * .7, -.2 + .1 * k)
    fx.add(fx.golpe(105, .14), a, g * .7)


fx.add(fx.swish(.4), Q['estalla'] - .06, .5)
fx.add(fx.golpe(70, .3), Q['estalla'], .5)
for k in range(9):
    papel(Q['estalla'] + .05 + k * .13, .26, .24, 2100 + 220 * (k % 4), .7 * (-1) ** k)
for j in range(9):                                                          # discos que ruedan
    a = Q['discos'] + .10 + j * .085
    d = .6
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 700 + 40 * j, 2) * np.exp(-t * 4) * (.6 + .4 * np.sin(2 * np.pi * (26 - 22 * t) * t)), a, .16, -.6 + .13 * j)
    fx.add(fx.click(1150 + 60 * j, q=8, dec=.016), a + .6, .26, -.3 + .07 * j)
for i, (k, a) in enumerate(Q['caen'].items()):
    papel(a - .36, .34, .32, 2200 + 150 * (i % 3), .4)
    clac(a, .55 if i < 4 else .7, f=1500 if i < 4 else 1150)
for a in (Q['caen']['lunares'], Q['caen']['rayas'], Q['caen']['dibujo']):
    papel(a - .3, .3, .2, 1700, -.4)
for k in range(6):                                                          # dedo que recorre la tienda
    fx.add(fx.click(2300, q=9, dec=.006), Q['compra'] + .5 + k * .16, .10)
fx.add(fx.tap(), 14.75, .5)
fx.add(fx.campana((1175, 1480, 1760), .06), 14.8, .22)
for k in range(5):
    fx.add(fx.click(2300, q=9, dec=.006), Q['tienda'] + .75 + k * .2, .09)
for k in range(9):
    papel(Q['junta'] + .15 + k * .1, .24, .14 + .025 * k, 1900 + 200 * (k % 4), .7 * (-1) ** k)
clac(Q['chas'], 1.0, 9, 1300)
fx.add(fx.golpe(62, .4), Q['chas'], .6)
fx.add(fx.campana((784, 988, 1175, 1568), .06), Q['chas'] + .1, .26)
fx.guardar(os.path.join(RAIZ, 'public', 'estudio', 'cuaderno', 'fx.wav'), dbfs=-16)
