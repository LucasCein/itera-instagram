"""Sonido de «Hecha a mano» (sintetizado, uso comercial libre). python3 scripts/estudio/imprenta_sound.py
Ambiente de taller de tarde (aire de sala, pájaros lejanos), foley de oficio por evento (tipos de plomo que tintinean,
tipos que caen en el componedor, rodillo con tinta pegajosa, prensa con engranaje y cremallera, pliego que se despega)
y música acústica cálida: cuerdas pulsadas (Karplus-Strong) en fa mayor que se arman con la historia.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR = 20.0
VOZ = [(0.5, 3.03), (3.9, 4.79), (9.3, 4.45), (14.4, 2.86)]
CORTES = [3.7, 6.3, 7.8, 9.3, 11.6, 14.4]
CIERRE = 16.2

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


t = Mezcla.t(DUR)
# ambiente: aire de sala cálido + calle lejana + pájaros de tarde espaciados
for i, a in enumerate(np.arange(1.0, DUR - 1, 2.3)):
    for j in range(2 + i % 2):
        d = 0.08
        tt = Mezcla.t(d)
        f0 = 2600 + (i * 389 + j * 211) % 1400
        fx.add(np.sin(2 * np.pi * (f0 - 900 * tt / d) * tt) * Mezcla.env(d, 0.004, 0.06) * 0.035, a + j * 0.13, pan=-0.5)

# 1 · caja de tipos: la cámara pasa y los tipos tintinean (dedos revolviendo)
for k in range(14):
    fx.add(tintineo(2800 + rng.uniform(-400, 600)), 0.3 + k * 0.23 + rng.uniform(0, 0.08), 0.12, pan=rng.uniform(-0.5, 0.5))
# 2 · componedor: cada tipo cae y asienta (golpe seco + tintineo)
for i in range(5):
    a = 3.95 + i * 0.4 + 0.28
    fx.add(fx.click(1900, q=4, dec=0.01), a, 0.45)
    fx.add(tintineo(3600 + i * 120, 0.08), a + 0.01, 0.16)
# 3 · rodillo: tinta pegajosa (crepitar fino modulado por la rotación)
d = 1.25
tt = Mezcla.t(d)
cre = Mezcla.bp(fx.ruido(d), 3200, 1.2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * tt))) + Mezcla.lp(fx.ruido(d), 250) * 0.8
fx.add(cre * Mezcla.env(d, 0.12, 0.3, 0.8) * 0.3, 6.42)
# 4 · prensa: retumbe grave + engranaje en la cremallera
d = 1.3
tt = Mezcla.t(d)
fx.add(Mezcla.lp(fx.ruido(d), 120) * Mezcla.env(d, 0.15, 0.4, 0.8) * 0.9, 7.92)
for a in np.arange(7.98, 9.1, 0.055):
    fx.add(fx.click(1100, q=6, dec=0.004), a, 0.13, pan=-0.2)
fx.add(fx.golpe(48, 0.7), 9.12, 0.4)
# 5 · el pliego se despega de la tinta (crujido de papel + tirón)
d = 1.1
tt = Mezcla.t(d)
papel = Mezcla.bp(fx.ruido(d), 5200, 0.8) * (rng.uniform(0, 1, len(tt)) > 0.6) + Mezcla.bp(fx.ruido(d), 1800, 1.0) * 0.4
fx.add(papel * Mezcla.env(d, 0.05, 0.5, 0.5) * 0.22, 9.5)
fx.add(fx.swish(0.5), 9.7, 0.25)
# 6 · la web: un respiro limpio
fx.add(fx.barrido(0.9, 1100), 11.45, 0.18)
# cortes suaves
for c in CORTES:
    fx.add(fx.swish(0.22), c - 0.1, 0.12)

# música: notas sueltas y suaves, sin ritmo ni bajo (pedido de Lucas 22/12: la anterior era invasiva)
ACORDES = [(53, 65, 69, 72), (50, 65, 69, 74), (46, 62, 65, 70), (48, 64, 67, 72)]
musica = musica_calma(DUR, ACORDES, timbre='nylon', paso=1.05, seed=12)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'imprenta')))
