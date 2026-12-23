"""Sonido de «La cuarta gorra» (sintetizado, uso comercial libre). python3 scripts/estudio/cuarta_sound.py
Golpes blandos de tela sobre tela, un soplo corto antes de la cuarta y cuatro cartulinas que giran. Música: Rhodes suelto."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR, CAIDAS = 24.5, [0.45, 2.20, 3.65, 6.10]
fx = Mezcla(DUR, seed=61)
rng = np.random.default_rng(8)


def tela(g, ta, d=0.16):
    t = Mezcla.t(d)
    fx.add(Mezcla.lp(fx.ruido(d), 900) * np.exp(-t * 32), ta, 0.9 * g)
    fx.add(fx.golpe(96, 0.14), ta, 0.55 * g)


def cartulina(ta, g, pan):
    for k in range(3):
        d = 0.05
        t = Mezcla.t(d)
        fx.add(Mezcla.bp(fx.ruido(d), rng.uniform(1800, 2900), 1.2) * np.exp(-t * 90), ta + 0.07 * k, g * (1 - 0.28 * k), pan=pan)


for i, c in enumerate(CAIDAS):
    tela(1.0 if i < 3 else 1.35, c)
    tela(0.25, c + 0.21)
d = 0.5
t = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 700, 0.8) * np.sin(np.pi * t / d) ** 2, CAIDAS[3] - 0.5, 0.12)
for i in range(4):
    cartulina(CAIDAS[3] + 0.16 + 0.09 * i, 0.4, (-1) ** i * 0.25)
t = Mezcla.t(1.8)
for k, m in enumerate((72, 79)):       # dos notas claras: el precio cambió
    fx.add(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t) * np.exp(-t * 3) * np.minimum(1, t / 0.004), CAIDAS[3] + 0.62 + 0.13 * k, 0.16)

# reedición 22/12: cuatro golpes de gorra y los mensajes que se amontonan (tiempos de Cuarta.tsx)
for c in (10.0, 10.4, 10.8, 11.2):
    tela(0.8, c + 0.12)
for i, c in enumerate((19.2, 19.48, 19.76, 20.04, 20.3)):
    t = Mezcla.t(0.12)
    fx.add(np.sin(2 * np.pi * (520 + 60 * i + 1400 * t) * t) * np.exp(-t * 34) * np.minimum(1, t / 0.002), c, 0.22, pan=0.3 if i == 2 else -0.25)
fx.add(fx.swish(0.3), 20.72, 0.25)

ACORDES = [(41, 60, 64, 67), (50, 60, 65, 69), (46, 62, 65, 69), (48, 58, 64, 67)]
musica = musica_calma(DUR, ACORDES, timbre='rhodes', paso=1.3, seed=61)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'cuarta')))
