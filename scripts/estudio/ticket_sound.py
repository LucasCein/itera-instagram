"""Sonido de «El primer ticket» (sintetizado, uso comercial libre). python3 scripts/estudio/ticket_sound.py
Piano suelto y lejano. Efectos solo de lo que se ve: birome, reloj, campanita de la puerta, impresora por renglón, golpes del
local que cambia, etiquetas que giran. Cuando todo se va, queda el piano solo.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'ticket', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=31)
rng = np.random.default_rng(5)


def roce(d, f, q=1.2, a=0.03):
    return Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, a, d * 0.8)


def imprime(a, n=5, g=0.22):
    for k in range(n):
        fx.add(roce(0.045, 2300 + 260 * (k % 2), 2.2, 0.004), a + k * 0.048, g)


def golpe(a, f=120, g=0.5):
    d = 0.22
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * f * (1 + 0.6 * np.exp(-t * 60)) * t) * np.exp(-t * 24), a, g)
    fx.add(roce(0.06, 1500, 1, 0.002), a, g * 0.45)


# birome sobre papel: un trazo que sigue al óvalo
d = 1.15
t = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 3400, 1.4) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 1.7 * t))) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.08), Q['birome'], 0.17)
for k in range(5):                                                         # segundero hasta que se abre la puerta
    fx.add(fx.click(1900 if k % 2 else 1500, q=5, dec=0.01), Q['reloj'] + 0.2 + k * 0.625, 0.34)
imprime(Q['reloj'] + 0.35)
fx.add(roce(0.5, 700, 1.0, 0.1), Q['cierra'], 0.12)
for k, (m, g) in enumerate(((2093, 0.2), (2637, 0.15), (2093, 0.1), (2637, 0.06))):   # campanita
    d = 1.3
    t = Mezcla.t(d)
    fx.add((np.sin(2 * np.pi * m * t) + 0.35 * np.sin(2 * np.pi * m * 2.71 * t) * np.exp(-t * 9)) * np.exp(-t * 4.2) * np.minimum(1, t / 0.002), Q['entra'] + k * 0.13, g, pan=0.35)
imprime(Q['entra'] + 0.05)
imprime(Q['local'] + 0.2)
for k in ('cartel', 'mostrador'):
    fx.add(fx.swish(0.2), Q[k] - 0.02, 0.2)
    golpe(Q[k] + 0.3, 105 if k == 'mostrador' else 150, 0.6)
    imprime(Q[k] + 0.08, 4, 0.14)
for i in range(5):                                                         # rodillo: cinco pasadas
    fx.add(roce(0.2, 900 + 120 * i, 0.8, 0.05), Q['pintura'] + i * 0.157, 0.26, pan=-0.5 + 0.25 * i)
for k in ('caja2', 'caja3'):
    golpe(Q[k] + 0.2, 135, 0.55)
    imprime(Q[k], 3, 0.14)
fx.add(fx.ding(1760), Q['caja2'] + 0.24, 0.16)                              # el «tin» de la caja vieja
fx.add(fx.ding(2350), Q['caja3'] + 0.26, 0.08)
n = int((Q['vacio'] - Q['precios']) * 12)
for k in range(n):                                                         # etiquetas: una por cuadro, cada vez más arriba
    fx.add(fx.click(1100 + 75 * k, q=3, dec=0.009), Q['precios'] + k / 12, 0.2 + 0.006 * k, pan=0.3)
fx.add(roce(0.6, 600, 0.7, 0.35), Q['vacio'], 0.34)
golpe(Q['vacio'] + 0.62, 70, 0.3)
imprime(Q['vacio'] + 0.52, 4, 0.12)
fx.add(roce(0.35, 2600, 1.0, 0.1), Q['frase'], 0.1)
ini = Q['voz']['../ticket2/k6']
imprime(ini + 0.1); imprime(ini + 1.55, 4)
for k, a in enumerate((2.62, 3.55, 4.05)):                                 # qué, cuándo, a quién
    fx.add(fx.click(1500 + 250 * k, q=5, dec=0.012), ini + a, 0.26)
for k in range(12):                                                        # la lista vuelve hasta 2004: un clic por fila
    fx.add(fx.click(2300, q=6, dec=0.006), ini + 1.9 + 2.0 * (k / 11) ** 0.9, 0.12)
fx.add(roce(0.45, 3200, 1.4, 0.05), Q['primera'], 0.18)                    # la misma birome la encierra
for k in range(9):                                                         # la mano escribe de memoria
    fx.add(roce(0.12, 3000 + 300 * (k % 3), 1.5, 0.04), 21.3 + k * 0.13, 0.15)

ACORDES = [(45, 69, 72, 76), (41, 69, 72, 77), (48, 67, 72, 76), (43, 67, 71, 74)]
musica = musica_calma(Q['dur'], ACORDES, timbre='piano', paso=1.2, seed=32)
print(guardar_pistas(fx, musica, os.path.join(RAIZ, 'public', 'estudio', 'ticket')))
