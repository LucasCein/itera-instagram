"""Sonido de «Página dos» (sintetizado, uso comercial libre). python3 scripts/estudio/pagina_sound.py
Guitarra de nylon muy espaciada. Efectos de lo que se ve: el tubo que prende, la hoja que se da vuelta, papeles que se apoyan,
el lápiz y el sello. Nada de zumbido del tubo (Lucas no quiere ruidos constantes de fondo).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'pagina', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=41)


def roce(d, f, q=1.2, a=0.03):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * 0.8)


def papel(a, g=0.3, pan=0.0):
    fx.add(roce(0.24, 2800, 0.8, 0.12), a - 0.2, g * 0.5, pan)
    fx.add(roce(0.09, 900, 0.8, 0.003), a, g, pan)
    fx.add(fx.tap(), a, g * 0.5, pan)


for k, g in ((-0.02, 0.3), (0.09, 0.18), (0.2, 0.34)):                      # interruptor y arranque del tubo
    fx.add(fx.click(2600, q=6, dec=0.012), Q['luz'] + k, g)
fx.add(roce(0.75, 2100, 0.7, 0.3), Q['vuelta'], 0.34)                      # la hoja se levanta, gira y cae
fx.add(roce(0.35, 3600, 1.0, 0.15), Q['vuelta'] + 0.4, 0.2)
papel(Q['uno'], 0.3)
fx.add(roce(1.1, 2400, 0.7, 0.5), Q['espia'], 0.2)
for i, k in enumerate(('p1', 'p2', 'p3', 'p4')):
    papel(Q[k], 0.42, pan=(-0.25, 0.2, -0.1, 0.25)[i])
for k in (0, 0.2):                                                         # lápiz: dos trazos
    fx.add(roce(0.17, 3300, 1.6, 0.04), Q['tacha'] + k, 0.34)
papel(Q['ficha'], 0.5)
d = 0.3
t = Mezcla.t(d)
fx.add(np.sin(2 * np.pi * (85 + 90 * np.exp(-t * 50)) * t) * np.exp(-t * 17), Q['sello'], 0.75)   # sello de goma
fx.add(roce(0.08, 1300, 0.8, 0.002), Q['sello'], 0.45)
fx.add(roce(0.12, 2600, 1.0, 0.05), Q['sello'] + 0.24, 0.14)
papel(Q['fin'], 0.38)

ACORDES = [(43, 67, 71, 74), (40, 67, 71, 76), (48, 67, 72, 76), (50, 66, 69, 74)]
musica = musica_calma(Q['dur'], ACORDES, timbre='nylon', paso=1.05, seed=42, desde=3.2)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'pagina')))
