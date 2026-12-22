"""Sonido de «Obra de papel» (sintetizado, uso comercial libre). python3 scripts/estudio/obra_sound.py
Papel que se apoya, cartón que encaja, clip, bollo que cruje y un disparo de cámara. Música: láminas sueltas, muy tenue."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR = 30.0
fx = Mezcla(DUR, seed=91)
rng = np.random.default_rng(31)


def carton(ta, g=1.0, f=150):
    fx.add(fx.golpe(f * rng.uniform(0.94, 1.06), 0.10), ta, 0.6 * g)
    d = 0.06
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 900, 0.9) * np.exp(-t * 55), ta, 0.35 * g)


def hoja(ta, g=1.0, d=0.14, pan=0.0):
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), rng.uniform(1700, 2500), 0.9) * np.sin(np.pi * (t / d) ** 0.7) ** 2, ta, 0.22 * g, pan=pan)


def crujido(ta, dur, n, g=1.0):              # chasquidos sueltos, no un ruido constante
    for u in np.sort(rng.uniform(0, dur, n)):
        d = rng.uniform(0.012, 0.035)
        t = Mezcla.t(d)
        fx.add(Mezcla.bp(fx.ruido(d), rng.uniform(1500, 3400), 1.3) * np.exp(-t * 130), ta + u, g * rng.uniform(0.10, 0.34), pan=rng.uniform(-0.3, 0.3))


def nota(ta, m, g=0.12):
    t = Mezcla.t(1.4)
    fx.add(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t) * np.exp(-t * 3.6) * np.minimum(1, t / 0.004), ta, g)


hoja(0.35)
hoja(1.4, 0.7)
carton(2.75, 0.9)
fx.add(fx.golpe(1500, 0.03), 2.95, 0.16)      # el clip que suelta
for piso in (3.35, 4.45):
    carton(piso + 0.25, 1.2, 120)
    for c in range(3):
        hoja(piso + 0.32 + 0.11 * c, 0.9, pan=(c - 1) * 0.4)
for k in range(3):                            # el gancho vacío que se hamaca
    fx.add(fx.golpe(1250 - 60 * k, 0.03), 6.9 + 0.92 * k, 0.07)
carton(8.55, 1.5, 95)
carton(8.75, 0.7, 130)
hoja(9.65, 0.6)
hoja(11.35, 0.6)
hoja(12.7, 0.6)
crujido(14.2, 0.5, 9, 0.7)
crujido(15.7, 1.6, 42)
for ta, f in ((17.9, 2100), (17.98, 1300)):    # obturador
    fx.add(fx.golpe(f, 0.03), ta, 0.35)
    d = 0.04
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 3000, 1.0) * np.exp(-t * 90), ta, 0.3)
for ta in (19.65, 20.5, 21.0):
    fx.add(fx.golpe(700, 0.04), ta, 0.22)
hoja(22.2, 0.8)
carton(23.0, 1.1)
nota(23.05, 76, 0.09)
for ta in (24.15, 24.43, 24.85):
    carton(ta + 0.24, 1.2, 120)
    hoja(ta + 0.3)
hoja(24.75, 1.6, 0.35)                        # cae la hoja de la noche
for k, m in enumerate((72, 76, 79)):
    nota(27.75 + 0.12 * k, m, 0.10)

ACORDES = [(48, 64, 67, 71), (45, 60, 64, 67), (41, 60, 65, 69), (43, 59, 62, 67)]
musica = musica_calma(DUR, ACORDES, timbre='lamina', paso=0.95, seed=91)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'obra')))
