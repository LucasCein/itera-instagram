"""Sonido de «Ahora te lo paso» (sintetizado, uso comercial libre). python3 scripts/estudio/diccionario_sound.py
Tuba de juguete muy espaciada, bajita. Lapicera, fibrón, hoja y la tira que se pega: solo lo que se ve.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'diccionario', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=71)


def roce(d, f, q=1.4, a=0.03):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * 0.8)


def escribe(a, b, g=0.15, n=9):
    for t in np.linspace(a, b - 0.08, n):
        fx.add(roce(0.075, float(fx.rng.uniform(2600, 3900)) if hasattr(fx, 'rng') else 3200, 1.6, 0.012), t, g, -0.2)


def hoja(a, g=0.3):
    fx.add(roce(0.16, 2500, 0.8, 0.06), a - 0.06, g * 0.5)


fx.add(roce(0.6, 1500, 1.0, 0.2), 0.0, 0.22)                                      # fibrón
for k in ('loc', 'sig', 'ya', 'ej', 'anio', 'ant'):
    hoja(Q[k], 0.26)
for k in (0, 0.14):
    fx.add(roce(0.17, 3300, 1.6, 0.03), Q['no'] - 0.4 + k, 0.42)
fx.add(fx.golpe(66, 0.35), Q['no'] + 0.04, 0.6)
for i in range(26):                                                               # puntos suspensivos
    fx.add(fx.tap(), 14.77 + i / 21, 0.10)
escribe(Q['min'] + 0.35, Q['min'] + 1.6, n=11)
fx.add(roce(0.18, 3300, 1.6, 0.03), Q['tampoco'], 0.4)
escribe(Q['tarde'] + 0.1, Q['tarde'] + 0.8, n=8)
fx.add(roce(0.16, 3300, 1.6, 0.03), Q['lunes'] - 0.2, 0.4)
escribe(Q['lunes'] + 0.05, Q['lunes'] + 0.7, n=7)
escribe(Q['que'] + 0.06, Q['que'] + 0.7, n=9)
fx.add(roce(0.34, 2900, 1.4, 0.05), Q['que'] + 0.72, 0.4)
fx.add(roce(0.12, 800, 0.8, 0.003), Q['tira'], 0.6)                               # se pega la tira
fx.add(fx.golpe(75, 0.25), Q['tira'], 0.5)
fx.add(fx.golpe(62, 0.35), Q['marzo'] + 0.08, 0.8)
fx.add(roce(0.3, 3000, 1.4, 0.05), Q['anio'] + 0.7, 0.35)
fx.add(roce(0.7, 1500, 1.0, 0.2), Q['comp'] + 0.05, 0.22)
fx.add(fx.swish(0.5), Q['fin'], 0.22)
fx.add(fx.tap(), Q['logo'], 0.35)
fx.add(fx.golpe(58, 0.35), Q['marzo'] + 0.52, 0.55)
fx.add(fx.golpe(70, 0.3), Q['anio'] + 0.04, 0.5)

fx.add(roce(0.12, 800, 0.8, 0.003), Q['ver'] + 0.14, 0.6)                          # la tira del link
fx.add(fx.golpe(75, 0.25), Q['ver'] + 0.16, 0.5)
fx.add(roce(0.5, 1500, 1.0, 0.2), Q['link'], 0.2)
fx.add(fx.tap(), Q['sea'] + 0.14, 0.5)
fx.add(fx.ding(1175), Q['sea'] + 0.32, 0.16)
fx.add(fx.ding(1568), Q['sea'] + 0.44, 0.14)

ACORDES = [(36, 60, 64, 67), (43, 59, 62, 67), (41, 60, 65, 69), (43, 59, 65, 67)]
musica = musica_calma(Q['dur'], ACORDES, timbre='nylon', paso=0.95, seed=72, desde=0.5)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'diccionario')))
