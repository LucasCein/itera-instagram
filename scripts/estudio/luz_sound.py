"""Sonido de «La luz de la ventana» (sintetizado, uso comercial libre). python3 scripts/estudio/luz_sound.py
Vibráfono apenas y efectos de lo que se ve: tiras de papel, flash que carga y dispara, ventana que corre, cartulina, disparo."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'luz', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=12)


def papel(a, g=0.2, f=2600, d=0.16, pan=0.0):
    fx.add(Mezcla.bp(fx.ruido(d), f, 0.9) * Mezcla.env(d, 0.015, d * 0.7), a, g, pan)


def disparo(a, g=0.5):
    fx.add(fx.click(1700, q=2, dec=0.02), a, g)
    fx.add(fx.click(900, q=2, dec=0.03), a + 0.075, g * 0.8)


disparo(0.0, 0.4)
for a in (0.25, Q['mismo'], Q['cual'], 2.85, Q['ventana'] + .1, Q['cartulina'] + .1, Q['lista'] + .45):
    papel(a, 0.22)
fx.add(fx.swish(0.35), Q['entra'], 0.2)
fx.add(fx.tap(), Q['flash'] - 0.02, 0.6)
d = 0.35                                                                       # el flash se apaga: el zumbidito baja y muere
t = Mezcla.t(d)
fx.add(np.sin(2 * np.pi * (2400 * t - 2600 * t ** 2)) * np.exp(-t * 11), Q['flash'], 0.12)
fx.add(Mezcla.bp(fx.ruido(0.5), 900, 0.8) * Mezcla.env(0.5, 0.2, 0.3), Q['ventana'], 0.3, -0.5)
for k, m in enumerate((1318.5, 1568, 2093)):
    fx.add(fx.ding(m), Q['ventana'] + 0.35 + 0.08 * k, 0.09, -0.3)
papel(Q['cartulina'], 0.5, 700, 0.5)
fx.add(fx.golpe(110, 0.18), Q['cartulina'] + 0.36, 0.3)
disparo(Q['click'], 0.75)
papel(Q['click'] + 0.2, 0.3, 1500, 0.3)
papel(Q['click'] + 0.4, 0.3, 1200, 0.3, -0.4)
for k in range(2):
    fx.add(Mezcla.bp(fx.ruido(0.17), 3200, 1.5) * Mezcla.env(0.17, 0.02, 0.13), Q['click'] + 0.8 + 0.18 * k, 0.3, -0.3)
fx.add(fx.tap(), Q['lista'] + 0.95, 0.5)
fx.add(fx.ding(1568), Q['lista'] + 1.32, 0.12)
fx.add(Mezcla.bp(fx.ruido(0.28), 3000, 1.5) * Mezcla.env(0.28, 0.04, 0.2), Q['curva'], 0.3, 0.3)
fx.add(fx.ding(1046), Q['mensaje'] + 0.02, 0.2)
fx.add(fx.ding(1396), Q['mensaje'] + 0.13, 0.2)
musica = musica_calma(Q['dur'], [(48, 64, 67, 71), (45, 64, 67, 72), (41, 65, 69, 72), (43, 65, 71, 74)], timbre=sys.argv[1] if len(sys.argv) > 1 else 'lamina', paso=0.5, seed=12)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'luz')))
