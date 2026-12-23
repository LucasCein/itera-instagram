"""Sonido de «Hecha a mano» (sintetizado, uso comercial libre). python3 scripts/estudio/imprenta_sound.py
Foley de oficio por evento, pegado al corte (tipos de plomo, rodillo con tinta pegajosa, prensa con cremallera, pliego
que se despega, plantillas selladas en serie) y música de cuerdas suaves, muy atrás.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR = 18.5

fx = Mezcla(DUR, seed=11)
mu = Mezcla(DUR, seed=12)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731
rng = np.random.default_rng(5)


def pluck(f, d=1.6, brillo=0.5):
    """Cuerda pulsada (Karplus-Strong): guitarra/arpa de madera."""
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    buf = Mezcla.lp(buf, 2000 + 6000 * brillo) if p > 64 else buf
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * Mezcla.env(d, 0.002, d * 0.9, 0.0)


def tintineo(f0=3300, d=0.12):
    """Tipo de plomo contra tipo: golpecito metálico corto con dos parciales inarmónicos."""
    tt = Mezcla.t(d)
    s = np.sin(2 * np.pi * f0 * tt) + 0.6 * np.sin(2 * np.pi * f0 * 2.76 * tt) + 0.3 * Mezcla.bp(rng.uniform(-1, 1, len(tt)), f0 * 1.5, 4)
    return s * np.exp(-tt * 55)



def rodillo(a, d, g=0.3):
    """Tinta pegajosa: crepitar fino modulado por la rotación."""
    tt = Mezcla.t(d)
    cre = Mezcla.bp(fx.ruido(d), 3200, 1.2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * tt))) + Mezcla.lp(fx.ruido(d), 250) * 0.8
    fx.add(cre * Mezcla.env(d, 0.05, 0.25, 0.8) * g, a)


def prensa(a, d):
    """Engranaje en la cremallera y golpe al llegar."""
    fx.add(Mezcla.lp(fx.ruido(d), 120) * Mezcla.env(d, 0.08, 0.3, 0.8) * 0.8, a)
    for x in np.arange(a + 0.04, a + d - 0.12, 0.05):
        fx.add(fx.click(1100, q=6, dec=0.004), x, 0.15, pan=-0.2)
    fx.add(fx.golpe(48, 0.5), a + d - 0.12, 0.42)


def tipo(a, i=0):
    fx.add(fx.click(1900, q=4, dec=0.01), a, 0.45)
    fx.add(tintineo(3600 + i * 120, 0.08), a + 0.01, 0.18)


# tiempos = TOMAS de src/estudio/imprenta/Imprenta.tsx
rodillo(0.0, 0.95)
prensa(1.0, 0.9)
for i in range(5):                       # las letras caen: cuadros 95 + 9,6·i + 7 del render, a 1,55x
    tipo(1.95 + (101.5 + 9.6 * i - 92) / 24 / 1.55, i)
fx.add(fx.swish(0.25), 3.38, 0.2)
rodillo(3.55, 1.0, 0.36)
prensa(4.62, 1.05)
for k in range(5):                       # el freno: apenas unos tipos que tintinean
    fx.add(tintineo(2800 + rng.uniform(-400, 600)), 5.95 + k * 0.26, 0.09, pan=rng.uniform(-0.5, 0.5))
d = 0.9                                  # el pliego se despega
tt = Mezcla.t(d)
papel = Mezcla.bp(fx.ruido(d), 5200, 0.8) * (rng.uniform(0, 1, len(tt)) > 0.6) + Mezcla.bp(fx.ruido(d), 1800, 1.0) * 0.4
fx.add(papel * Mezcla.env(d, 0.05, 0.45, 0.5) * 0.24, 7.42)
fx.add(fx.campana((1046.5, 1568)), 8.62, 0.1)
for i, a in enumerate((11.8, 12.42, 13.02)):   # tres golpes
    tipo(a, i * 3)
for i in range(12):                      # las plantillas, selladas en serie
    fx.add(fx.click(700, q=3, dec=0.016), 13.6 + i * 0.075, 0.5, pan=(-0.4, 0, 0.4)[i % 3])
fx.add(fx.golpe(60, 0.4), 14.15, 0.4)
tipo(15.55, 1)

# música: notas sueltas y suaves, sin ritmo ni bajo (pedido de Lucas 22/12: la anterior era invasiva)
ACORDES = [(53, 65, 69, 72), (50, 65, 69, 74), (46, 62, 65, 70), (48, 64, 67, 72)]
musica = musica_calma(DUR, ACORDES, timbre='nylon', paso=1.05, seed=12)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'imprenta')))
