"""Sonido de «El plato que se enfría» (sintetizado, uso comercial libre). python3 scripts/estudio/plato_sound.py
Guitarra de nylon muy espaciada. Se escucha lo que se ve: la campanita de la puerta (es el personaje malo), el repasador, los
cubiertos, cada cosa que apoyan en el mostrador y los avisos del celular. Al final la campanita no suena."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'plato', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=33)


def campanita(a, g=0.5):
    """Campana de bronce chica: tres badajazos que se apagan."""
    for d, k in ((0, 1), (0.13, .7), (0.29, .5), (0.47, .28)):
        fx.add(fx.resonancia(((2093, 0.5), (3140, 0.34), (4710, 0.2), (6280, 0.1)), 1.2), a + d, g * k, 0.15)


def tela(a, g=0.4, d=0.34, f=1500):
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), f, 0.8) * np.sin(np.pi * t / d) ** 1.4, a, g)
    fx.add(fx.golpe(90, 0.12), a + d * 0.75, g * 0.5)


def loza(a, g=0.3, pan=0.0):
    fx.add(fx.resonancia(((2380, 0.09), (3910, 0.06), (5600, 0.03)), 0.25), a, g, pan)


def apoya(a, g=0.5):
    fx.add(fx.golpe(120, 0.14), a, g)
    fx.add(fx.click(520, q=2, dec=0.03), a, g * 0.6)


loza(0.02, 0.42)
loza(0.12, 0.18, 0.3)
for k in ('timbre1', 'timbre2', 'timbre3'):
    campanita(Q[k] - 0.02, 0.46)
tela(Q['tapa1'] + 0.12, 0.5)
tela(Q['saca1'] + 0.22, 0.42, 0.4, 1900)
loza(Q['saca1'] + 0.9, 0.2, -0.3)
tela(Q['tapa2'] + 0.06, 0.5, 0.28)
tela(Q['saca2'] + 0.12, 0.42, 0.36, 1900)
for i, k in enumerate(('m1', 'm2', 'm3', 'm4')):                                # cada corte: algo más arriba del mostrador
    apoya(Q[k] + 0.01, 0.55)
    if k == 'm1':
        for j in range(4):
            fx.add(fx.resonancia(((3300 + 300 * j, 0.07), (5200, 0.04)), 0.2), Q[k] + 0.08 + 0.05 * j, 0.16)
    if k == 'm3':
        for j in range(5):
            fx.add(fx.resonancia(((4100 + 260 * j, 0.05), (6400, 0.03)), 0.16), Q[k] + 0.06 + 0.045 * j, 0.15, 0.3)
loza(Q['frio'] + 0.35, 0.34)
loza(Q['frio'] + 3.9, 0.16, 0.2)
for i, d in enumerate((0.95, 1.3, 1.65, 2.65, 3.0)):
    fx.add(fx.tap(), Q['tel'] + d, 0.4)
    fx.add(fx.ding(880), Q['tel'] + d, 0.13)
for i in range(5):
    fx.add(fx.click(1900, q=5, dec=0.012), Q['tel'] + 4.15 + 0.2 * i, 0.24)
    fx.add(fx.ding(1046.5 * 2 ** ((0, 2, 4, 7, 9)[i] / 12)), Q['tel'] + 4.18 + 0.2 * i, 0.14)
loza(Q['otro'] + 0.06, 0.3)
loza(Q['medio'] + 0.1, 0.24, -0.2)
loza(Q['fin'] + 0.12, 0.38)
loza(Q['fin'] + 0.24, 0.22, 0.2)
musica = musica_calma(Q['dur'], [(45, 57, 64, 69), (41, 57, 60, 65), (48, 55, 64, 67), (43, 55, 62, 67)], timbre='nylon', paso=0.85, seed=34, desde=0.2)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'plato')))
