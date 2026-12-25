"""Sonido de «Lo pesado» (sintetizado, uso comercial libre). python3 scripts/estudio/pesado_sound.py
Hierro y tiza: discos que caen al caucho, trazo de tiza cuando algo se dibuja, metal que cede, discos que vuelan a la pantalla."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'pesado', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=20)
rng = np.random.default_rng(3)


def tiza(a, d, g=0.16, pan=0.0):
    """Trazo de tiza: golpecitos de ruido agudo con la presión que sube y baja."""
    t = Mezcla.t(d)
    s = Mezcla.bp(fx.ruido(d), 3600, 1.3) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 7 * t + rng.uniform(0, 3)))) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05)
    fx.add(s, a, g, pan)


def hierro(a, g=0.8, f=52):
    fx.add(fx.golpe(f, 0.5), a, g)
    fx.add(fx.golpe(f * 2.4, 0.16), a, g * 0.5)
    fx.add(fx.resonancia(((317, 0.22), (743, 0.12), (1310, 0.06)), 0.7), a + 0.004, g * 0.35)
    for k, v in enumerate((0.13, 0.22, 0.29)):                               # termina de apoyarse
        fx.add(fx.golpe(f * 2, 0.1), a + v, g * 0.28 / (k + 1))


hierro(0.09, 0.95)
tiza(0.16, 0.75)
for k in range(3):
    tiza(Q['fede'] + 0.32 * k, 0.28, 0.15, -0.3 + 0.3 * k)
fx.add(fx.swish(0.3), Q['alza'], 0.22)
fx.add(fx.resonancia(((520, 0.2), (1240, 0.1)), 0.4), Q['alza'] + 0.36, 0.2)
tiza(Q['alza'] + 0.3, 0.3, 0.13, 0.4)
for a, d in ((0.1, 0.3), (0.25, 0.4), (0.6, 0.25)):
    tiza(Q['mes'] + a, d, 0.14)
for k, c in enumerate(('d1', 'd2', 'd3', 'd4')):
    hierro(Q[c] + 0.10, 0.85, 56 - 4 * k)
    tiza(Q[c] + 0.06, 0.4, 0.11)
tiza(Q['nadie'] + 0.1, 0.55, 0.14)
d = 1.5                                                                       # la barra que cede
t = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 210, 6) * (t / d) ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * (6 + 9 * t) * t)), Q['nadie'] + 0.25, 0.9)
for k in range(6):
    fx.add(fx.click(620 + 70 * k, q=9, dec=0.03), Q['nadie'] + 0.5 + 0.17 * k, 0.16)
fx.add(fx.swish(0.3), Q['cae'], 0.2)
hierro(Q['cae'] + 0.3, 0.6, 60)
tiza(Q['tel'] - 0.1, 0.6, 0.18)
for i in range(4):
    a = Q['tel'] + 0.5 + i * 0.2
    fx.add(fx.swish(0.25), a, 0.16, -0.4 + 0.27 * i)
    fx.add(fx.tap(), a + 0.44, 0.55)
    fx.add(fx.ding(1175 * 2 ** (i / 6)), a + 0.55, 0.10)
tiza(Q['aviso'], 0.4, 0.15, 0.3)
fx.add(fx.ding(1046), Q['aviso'] + 0.34, 0.2)
fx.add(fx.ding(1396), Q['aviso'] + 0.45, 0.2)
tiza(Q['dedo'], 0.42, 0.17)
fx.add(fx.resonancia(((520, 0.2), (1240, 0.12), (2100, 0.05)), 0.8), Q['dedo'] + 0.5, 0.35)
tiza(Q['club'], 0.24, 0.16)
tiza(Q['club'] + 0.2, 0.45, 0.2)
fx.add(fx.ding(1568), Q['club'] + 0.6, 0.12)
musica = musica_calma(Q['dur'], [(40, 55, 59, 64), (40, 57, 60, 64), (45, 57, 60, 64), (43, 55, 59, 62)], timbre='rhodes', paso=0.6, seed=22)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'pesado')))
