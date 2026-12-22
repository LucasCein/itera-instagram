"""Sonido de «El carrito» (sintetizado, uso comercial libre). python3 scripts/estudio/carrito_sound.py
La lluvia son gotas sueltas (nunca un ruido constante). Ruedita que chilla, barreras que caen y acordeón muy tenue."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas  # noqa: E402

DUR, BAJAN, SUBEN = 23.0, [8.75, 10.55, 12.15], 16.15
fx = Mezcla(DUR, seed=71)
rng = np.random.default_rng(12)


def gota(ta, g, f, pan):
    d = 0.09
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * (f * t + f * 1.6 * t ** 2)) * np.exp(-t * 55) * np.minimum(1, t / 0.002), ta, g, pan=pan)


for ta in np.sort(rng.uniform(0.1, SUBEN + 0.6, 46)):
    gota(ta, rng.uniform(0.03, 0.10), rng.uniform(700, 1900), rng.uniform(-0.7, 0.7))


def chillido(ta, g, f=1500):
    d = 0.16
    t = Mezcla.t(d)
    v = np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * 21 * t)) + 0.3 * np.sin(2 * np.pi * 2.01 * f * t)
    fx.add(v * np.sin(np.pi * t / d) ** 2, ta, g)


for ta, g, f in ((7.35, 0.05, 1450), (7.72, 0.06, 1520), (8.08, 0.05, 1480), (14.5, 0.07, 1250), (14.85, 0.06, 1120), (16.95, 0.05, 1480), (17.3, 0.05, 1530), (17.62, 0.05, 1560), (18.3, 0.04, 1560), (18.7, 0.03, 1590)):
    chillido(ta, g, f)
for i, tb in enumerate(BAJAN):               # soplo corto, golpe y traqueteo del brazo
    d = 0.4
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 480, 0.9) * (t / d) ** 2, tb - 0.4, 0.14)
    fx.add(fx.golpe(82 - 6 * i, 0.22), tb, 0.8)
    for k in range(3):
        fx.add(fx.golpe(230 + 30 * k, 0.05), tb + 0.02 + 0.11 * k, 0.22 * 0.55 ** k)
for i in range(3):
    d = 0.5
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 620 + 90 * i, 0.9) * np.sin(np.pi * t / d) ** 2, SUBEN + 0.12 * i, 0.12)
t = Mezcla.t(1.8)
for k, m in enumerate((76, 72)):             # campanita de la puerta
    fx.add(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t) * np.exp(-t * 3) * np.minimum(1, t / 0.004), 19.0 + 0.3 * k, 0.13)

# acordeón: lengüetas apenas desafinadas, notas largas con aire entre una y otra
mus = Mezcla(DUR, seed=72)
NOTAS = [(0.6, (57,), 2.2), (3.2, (64,), 1.5), (4.9, (62, 57), 1.9), (7.3, (60,), 1.3), (9.2, (59, 56), 1.2), (11.0, (57,), 1.0), (14.2, (52, 57), 1.7),
         (16.3, (60, 64), 1.6), (18.1, (60, 67), 1.8), (20.1, (59, 65), 1.2), (21.4, (60, 64), 1.5)]
for ta, ns, d in NOTAS:
    t = Mezcla.t(d)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.5)
    for n, m in enumerate(ns):
        f = 440 * 2 ** ((m - 69) / 12)
        v = sum(np.sin(2 * np.pi * f * (1 + c) * h * t) / h ** 1.7 for h in range(1, 7) for c in (-0.0016, 0.0016))
        mus.add(Mezcla.lp(v, 1700) * env, ta + 0.05 * n, 0.16, pan=(-1) ** n * 0.2)
print(guardar_pistas(fx, (mus.L, mus.R), os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'carrito')))
