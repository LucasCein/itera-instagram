"""Sonido de «Mesa cuatro» (sintetizado, uso comercial libre). python3 scripts/estudio/mesa_sound.py
Contrabajo y guitarra mínimos que se callan cuando la comanda cae en la sopa: el silencio es parte del chiste. Pasos, salto, papel,
ventilador (solo mientras se ve), chapuzón, silbato final corto. Sin ruido de tribuna de fondo.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import SR, Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'mesa', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=51)


def roce(d, f, q=1.2, a=0.03):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * 0.8)


def golpe(a, f=120, g=0.5, pan=0.0):
    t = Mezcla.t(0.2)
    fx.add(np.sin(2 * np.pi * f * (1 + 0.6 * np.exp(-t * 60)) * t) * np.exp(-t * 26), a, g, pan)
    fx.add(roce(0.05, 1500, 1, 0.002), a, g * 0.4, pan)


def tono(a, notas, d=0.3, g=0.2):
    for k, m in enumerate(notas):
        t = Mezcla.t(d)
        f = 440 * 2 ** ((m - 69) / 12)
        fx.add(np.sin(2 * np.pi * f * t + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)) * np.exp(-t * 7) * np.minimum(1, t / 0.004), a + k * 0.09, g)


paso = np.pi / 12.5
for a in np.arange(0.12, Q['silla'], paso):                                 # pasos de Nati
    golpe(a, 170, 0.2, pan=-0.5 + a * 0.6)
fx.add(fx.swish(0.35), 1.85, 0.4); golpe(2.32, 100, 0.45)                  # salta la silla
for a in np.arange(Q['ocho'] + 0.05, Q['sigue'], paso):
    golpe(a, 170, 0.16)
fx.add(roce(0.14, 2600, 0.9, 0.04), Q['barra'] + 0.1, 0.3); golpe(Q['barra'] + 0.28, 130, 0.65)
for k in range(3):
    fx.add(fx.click(2100, q=6, dec=0.012), Q['barra'] + 0.66 + k * 0.09, 0.22)   # la línea de los 40 cm
d = Q['susto'] - Q['ventilador'] + 0.5                                      # ventilador: aspas que pasan
t = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 420, 0.7) * (0.5 + 0.5 * np.sin(2 * np.pi * (9 + 5 * t) * t)) * np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.4), Q['ventilador'], 0.42)
fx.add(roce(0.5, 1500, 0.8, 0.2), Q['vuela'] - 0.1, 0.4)
for k in range(9):                                                         # el papel aletea
    fx.add(roce(0.07, 2900 - 120 * k, 1.1, 0.02), Q['vuela'] + 0.15 + k * 0.16, 0.2, pan=0.5 * np.sin(k))
d = 0.75                                                                   # cae: silbido que baja
t = Mezcla.t(d)
fx.add(np.sin(2 * np.pi * (1500 * t - 620 * t ** 2)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.05), Q['sopa'] + 0.03, 0.09)
t = Mezcla.t(0.3)
fx.add(np.sin(2 * np.pi * (170 * t + 520 * t ** 2)) * np.exp(-t * 11), Q['plop'], 0.75)
fx.add(roce(0.45, 1300, 0.6, 0.02), Q['plop'], 0.42)
for k in range(5):
    t = Mezcla.t(0.07)
    fx.add(np.sin(2 * np.pi * (520 + 140 * (k % 3) + 1500 * t) * t) * np.exp(-t * 40), Q['plop'] + 0.3 + k * 0.13, 0.2, pan=(-1) ** k * 0.3)
for a in (12.95, 14.7):                                                    # pestañeo
    fx.add(fx.click(1300, q=5, dec=0.01), a, 0.22)
for k in range(6):                                                         # firma en el aire
    fx.add(roce(0.1, 2700, 1.2, 0.04), Q['cuenta'] + 0.05 + k * 0.2, 0.09)
tono(Q['cuenta'] + 1.25, (72, 67), g=0.24)                                  # marcador final
for a, d in ((Q['fin'] - 0.22, 0.13), (Q['fin'] - 0.06, 0.36)):             # silbato
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * 2350 * t + 5 * np.sin(2 * np.pi * 34 * t)) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.04), a, 0.1)
golpe(Q['fin'] + 0.12, 90, 0.4)

ACORDES = [(38, 65, 69, 72), (43, 65, 71, 74), (36, 64, 67, 71), (45, 64, 67, 73)]
L, R = musica_calma(Q['dur'], ACORDES, timbre='nylon', paso=0.62, compas=4, seed=52)
x = np.arange(len(L)) / SR
calla = np.clip((Q['plop'] - x) / 0.25, 0, 1) + np.clip((x - Q['fin']) / 0.3, 0, 1)
print(guardar_pistas(fx, (L * calla, R * calla), os.path.join(RAIZ, 'public', 'estudio', 'mesa')))
