"""Sonido de «La dirección y el terreno» (sintetizado, uso comercial libre). python3 scripts/estudio/direccion_sound.py
Pasitos de papel, cartón que se despliega, clavos, hojas de almanaque y una chapa que cae. Música: cuerda pulsada muy espaciada."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'direccion', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=81)
rng = np.random.default_rng(82)


def carton(ta, g=1.0, f=150):
    fx.add(fx.golpe(f * rng.uniform(0.94, 1.06), 0.10), ta, 0.6 * g)
    t = Mezcla.t(0.06)
    fx.add(Mezcla.bp(fx.ruido(0.06), 900, 0.9) * np.exp(-t * 55), ta, 0.35 * g)


def hoja(ta, g=1.0, d=0.14, pan=0.0):
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), rng.uniform(1700, 2500), 0.9) * np.sin(np.pi * (t / d) ** 0.7) ** 2, ta, 0.22 * g, pan=pan)


def pasos(a, b, dist, pan0=0.0, pan1=0.0):
    n = max(1, round(dist / 0.24))
    for k in range(n):
        u = (k + 1) / n
        carton(a + (b - a) * u, 0.26, 420)
        hoja(a + (b - a) * (u - 0.5 / n), 0.28, 0.08, pan0 + (pan1 - pan0) * u)


def martillo(ta, g=0.5):
    fx.add(fx.golpe(1150, 0.05), ta, 0.35 * g)
    carton(ta, g, 210)


pasos(-0.3, 1.15, 0.88, -0.5, 0)
hoja(1.2, 0.9, 0.2)                                   # se le levanta la solapa
pasos(2.55, 3.85, 1.34, 0, 0.6)
a = Q['arma']
hoja(a + 0.05, 1.2, 0.3)
for d, g, f in ((0.38, 0.9, 140), (0.56, 0.8, 160), (0.82, 1.0, 130), (1.28, 1.3, 95)):
    carton(a + d, g, f)
hoja(a + 1.5, 0.7)
fx.add(fx.swish(0.4), Q['sube'], 0.22)
hoja(Q['sube'] + 0.65, 0.8)
carton(Q['sube'] + 0.95, 0.6, 170)
carton(Q['sube'] + 1.55, 0.6, 170)
carton(Q['baja'] + 0.35, 1.5, 85)
fx.add(fx.swish(0.5), Q['chapa'] + 0.1, 0.2)
martillo(Q['clava'] + 0.05, 0.8)
martillo(Q['clava'] + 0.17, 0.9)
hoja(Q['clava'] + 0.4, 0.8)
pasos(Q['llega'] - 0.25, Q['llega'] + 1.0, 1.3, -0.5, 0)
for k in (0.42, 0.84):
    carton(Q['llega'] + 1.0 + k, 0.5, 330)
paso = (Q['pin'] - 0.7 - Q['renueva']) / 12
for i in range(12):
    hoja(Q['renueva'] + 0.2 + i * paso, 1.1, 0.2, 0.5 - 0.09 * i)
fx.add(fx.golpe(1700, 0.05), Q['pin'], 0.18)          # salta el clavo
for k in range(3):
    fx.add(fx.golpe(1450 - 90 * k, 0.05), Q['pin'] + 0.45 + 0.13 * k, 0.12 / (k + 1))
carton(Q['pin'] + 0.12, 0.7, 180)
carton(Q['cae'] + 0.33, 1.6, 100)
carton(Q['cae'] + 0.53, 0.7, 130)
pasos(Q['otro'] - 0.25, Q['otro'] + 1.05, 1.9, -0.4, 0.2)
hoja(Q['otro'] + 0.9, 0.6, 0.2)
carton(Q['otro'] + 2.0, 0.8, 140)
hoja(Q['ficha'] + 0.05, 1.3, 0.3)
carton(Q['ficha'] + 0.35, 0.7, 150)
for k in ('check1', 'check2'):
    carton(Q[k] + 0.12, 0.5, 260)
    fx.add(fx.tap(), Q[k] + 0.12, 0.3)
hoja(Q['logo'] + 0.1, 0.8, 0.25)

ACORDES = [(43, 59, 62, 67), (48, 60, 64, 67), (45, 60, 64, 69), (50, 57, 62, 66)]
musica = musica_calma(Q['dur'], ACORDES, timbre='nylon', paso=0.8, seed=83)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'direccion')))
