"""Sonido de «Los zapatos» (sintetizado, uso comercial libre). python3 scripts/estudio/zapatos_sound.py
Cajita de música lejana, muy espaciada. Efectos de lo que se ve: roce de papel en cada carta, el aviso del pedido, el celular que se
apaga y dos pajaritos el sábado. Sin grillos, viento ni ambiente constante (Lucas no quiere ruidos de fondo).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'zapatos', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=61)


def roce(d, f, q=0.9, a=0.05):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * 0.8)


for k, p in (('obra', -0.2), ('cocina', 0.1), ('kiosco', 0.2), ('nena', 0.0)):      # cada carta
    fx.add(roce(0.32, 2700), Q[k] + 0.02, 0.24, p)
    fx.add(roce(0.12, 1100, a=0.004), Q[k] + 0.2, 0.18, p)
for a in (1.05, 1.95, 2.85): fx.add(roce(0.2, 2700), a - .03, 0.24); fx.add(fx.tap(), a, 0.18)                          # arranque: cada cartita
fx.add(fx.tap(), Q['tel'] + 0.05, 0.3)
fx.add(fx.campana((1318.5, 1760.0), 0.09), Q['pedido'], 0.30)                         # entra el pedido
fx.add(fx.click(2100, q=5, dec=0.012), Q['anotado'], 0.34)
fx.add(fx.click(900, q=3, dec=0.02), Q['apaga'], 0.36)
for a, f0, p in ((0.12, 3100, -0.5), (0.34, 3500, -0.5), (1.9, 2700, 0.5), (2.06, 3000, 0.5), (2.22, 2700, 0.5)):   # pajaritos
    d = 0.13
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * (f0 * t + 900 * np.sin(np.pi * t / d) * t)) * np.sin(np.pi * t / d) ** 2, Q['sabado'] + a, 0.13, p)

ACORDES = [(55, 79, 83, 86), (52, 79, 83, 88), (48, 79, 84, 88), (50, 78, 81, 86)]
musica = musica_calma(Q['dur'], ACORDES, timbre='lamina', paso=1.25, seed=62, desde=0.4)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'zapatos')))
