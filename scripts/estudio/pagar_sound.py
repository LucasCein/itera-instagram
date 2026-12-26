"""Efectos de «Qué pasa cuando tocás Pagar» (sintetizados, uso comercial libre). python3 scripts/estudio/pagar_sound.py
Botas que corren, escotilla, barrera, sellos, latigazo del regreso, lápiz, lluvia corta y el freno del final. La música va aparte (funk)."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import SR, Mezcla  # noqa: E402

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src', 'estudio', 'pagar', 'tiempos.json')))
fx = Mezcla(Q['dur'], seed=71)


def roce(a, d, f, g, q=1.0, at=0.03, pan=0.0):
    fx.add(Mezcla.bp(fx.ruido(d), f, q) * Mezcla.env(d, at, d * 0.8), a, g, pan)


def toc(a, f=150, g=0.4, pan=0.0, d=0.16):
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * f * (1 + 0.7 * np.exp(-t * 70)) * t) * np.exp(-t * 30), a, g, pan)
    roce(a, 0.04, 1700, g * 0.35, 1, 0.002, pan)


def resorte(a, d=0.4, f0=220, f1=620, g=0.25):
    t = Mezcla.t(d)
    fx.add(np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t ** 2 / (2 * d))) * np.exp(-t * 5) * np.minimum(1, t / 0.01), a, g)


def pasos(a, b, cada, g):
    for i, x in enumerate(np.arange(a, b, cada)):
        toc(x, 210 if i % 2 else 180, g, 0.12 * (-1) ** i, 0.09)


def sello(a, no=False):
    roce(a - 0.16, 0.16, 900, 0.35, 0.8, 0.1)
    toc(a, 62, 0.95, d=0.4)
    toc(a + 0.01, 240, 0.4)
    if no:
        for k, f in enumerate((196, 147)):
            t = Mezcla.t(0.3)
            fx.add(np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 6) * np.minimum(1, t / 0.01), a + 0.32 + k * 0.2, 0.2)
    else:
        fx.add(fx.campana((784, 988, 1175), 0.08), a + 0.32, 0.26)


toc(Q['toca'], 120, 0.6)
fx.add(fx.click(1700, q=5, dec=0.012), Q['toca'] + 0.15, 0.3)
roce(Q['sale'] - 0.3, 0.25, 700, 0.3)                      # se abre la escotilla
resorte(Q['sale'] - 0.02)
toc(Q['sale'] + 0.62, 95, 0.5)
pasos(Q['sale'] + 0.72, Q['garita'] - 0.05, 0.1, 0.22)
roce(Q['garita'] - 0.18, 0.3, 1900, 0.3)                   # frena
fx.add(fx.swish(0.25), Q['garita'] - 0.2, 0.22)            # lupa
fx.add(fx.ding(1175), Q['gl1'] + 0.55, 0.12)
resorte(Q['barrera'], 0.35, 160, 420, 0.2)
toc(Q['barrera'] + 0.32, 130, 0.35)
pasos(Q['barrera'] + 0.2, Q['banco'] - 0.05, 0.1, 0.2)
roce(Q['banco'] - 0.15, 0.25, 1900, 0.25)
for k, x in enumerate(np.arange(Q['banco'] + 1.0, Q['sella'] - 0.45, 0.42)):   # piensa
    fx.add(fx.click(1500 if k % 2 else 1200, q=9, dec=0.018), x, 0.26, 0.2)
sello(Q['sella'])
for k in range(2):
    resorte(Q['sella'] + 0.56 + k * 0.17, 0.14, 420, 700, 0.12)
roce(Q['vuelve'], 1.1, 1100, 0.5, 0.6, 0.5)               # el regreso, de un tirón
pasos(Q['vuelve'] + 0.05, Q['negocio'], 0.07, 0.16)
roce(Q['negocio'] - 0.05, 0.25, 1900, 0.25)
for x in np.arange(Q['escribe'], Q['stock'] - 0.3, 0.13):  # lápiz
    roce(x, 0.1, 3300, 0.13, 1.4, 0.03, -0.2)
fx.add(fx.swish(0.4), Q['stock'], 0.3)
for k in range(3):
    fx.add(fx.click(1500 - 200 * k, q=5, dec=0.014), Q['stock'] + 0.32 + k * 0.08, 0.3)
d = Q['telefono'] - Q['no']                               # lluvia: solo mientras se ve
n = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 2600, 0.5) * np.minimum(1, n / 0.08) * np.minimum(1, (d - n) / 0.12), Q['no'], 0.085)
sello(Q['noSella'], no=True)
for k in range(2):
    toc(Q['noVuelve'] + 0.05 + k * 0.24, 110, 0.22)
toc(Q['noNegocio'], 90, 0.4)
pasos(Q['telefono'] + 0.2, Q['ok'] - 0.3, 0.1, 0.2)
resorte(Q['ok'] - 0.28, 0.28, 300, 700, 0.18)
fx.add(fx.campana((1047, 1319, 1568), 0.07), Q['ok'], 0.3)
resorte(Q['ok'] + 0.12, 0.3, 260, 640, 0.16)
fx.add(fx.swish(0.3), Q['freno'] - 0.32, 0.3)
toc(Q['freno'], 170, 0.55)
roce(Q['freno'] + 0.03, 0.2, 1700, 0.25)
fx.add(fx.swish(0.3), Q['final'], 0.2)
fx.guardar(os.path.join(RAIZ, 'public', 'estudio', 'pagar', 'fx.wav'), dbfs=-16)
