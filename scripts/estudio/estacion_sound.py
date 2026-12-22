"""Sonido de «A horario» (sintetizado, uso comercial libre). python3 scripts/estudio/estacion_sound.py
Paletas: un «clac» por cada giro, en el instante exacto del guion. Reloj, campanita de andén y tren (dos toques de rieles
y aire de freno, breves). Música: contrabajo pizzicato, escobillas y vibráfono. Sin ruido de ambiente continuo.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from estacion_guion import CLIC_RELOJ, COLS, DUR, PASOS, PL  # noqa: E402

VOZ = [(0.3, 3.88), (4.7, 2.04), (7.2, 5.2), (12.7, 3.82), (17.0, 3.2)]
fx, mu = Mezcla(DUR, seed=31), Mezcla(DUR, seed=32)
rng = np.random.default_rng(4)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731


def clac(peso):
    """Paleta de aluminio que cae: chasquido corto + cuerpo de baquelita."""
    d = 0.06
    t = Mezcla.t(d)
    f = rng.uniform(1500, 2300)
    s = Mezcla.bp(fx.ruido(d), f, 1.6) * np.exp(-t * 170) * 1.6
    s += np.sin(2 * np.pi * rng.uniform(420, 560) * t) * np.exp(-t * 120) * 0.35 * peso
    return s * np.minimum(1, t / 0.0006)


def cerca(t):
    return 1.0 if t < PL['macro'][1] else 0.62 if t < PL['filas'][1] else 0.3 if t < PL['nave'][1] else 0.55 if t < PL['reloj'][0] else 0.3


for (r, c), pasos in PASOS.items():
    for s, d, _, _ in pasos:
        t = s + d
        if t < DUR - 0.1:
            ult = d > 0.1
            fx.add(clac(1.0 if ult else 0.4), t, (0.2 if ult else 0.085) * cerca(t), pan=(c - COLS / 2) / COLS * 1.1)

# reloj: tres pasos y el salto de la aguja
for k in (3, 2, 1):
    fx.add(fx.click(3100, 4, 0.006), CLIC_RELOJ - 0.3 * k, 0.28)
fx.add(clac(1.0), CLIC_RELOJ, 0.75)
fx.add(np.sin(2 * np.pi * 180 * Mezcla.t(0.12)) * np.exp(-Mezcla.t(0.12) * 40), CLIC_RELOJ, 0.4)
# campanita de andén: tres notas
for k, m in enumerate((79, 76, 72)):
    t = Mezcla.t(1.8)
    fx.add((np.sin(2 * np.pi * nota(m) * t) + 0.25 * np.sin(2 * np.pi * nota(m) * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 2.6) * np.minimum(1, t / 0.004), 12.15 + 0.24 * k, 0.15)
# tren: pares de juntas de riel cada vez más lentos y soplido de freno al parar
ta, paso = 13.3, 0.34
while ta < 16.6:
    for q in (0.0, 0.11):
        fx.add(fx.golpe(82, 0.14), ta + q, 0.17, pan=0.45)
    ta += paso
    paso *= 1.22
d = 0.7
fx.add(Mezcla.bp(fx.ruido(d), 4200, 0.7) * Mezcla.env(d, 0.05, 0.6) * 0.06, 16.7, pan=0.45)

# música: swing suave a 104 bpm
b = 60 / 104


def bajo(m, d=0.55):
    t = Mezcla.t(d)
    f = nota(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3.2 + 2.2 * h)) / h ** 1.1 for h in (1, 2, 3, 4))
    return s * np.minimum(1, t / 0.004)


def vibra(m, d=1.8):
    t = Mezcla.t(d)
    f = nota(m)
    return (np.sin(2 * np.pi * f * t) * (1 + 0.18 * np.sin(2 * np.pi * 5.2 * t)) * np.exp(-t * 2.0) + 0.12 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 14)) * np.minimum(1, t / 0.003)


# menor y con dudas hasta el sistema (7,1 s); después, mayor
menor = [((38, 41, 45, 44), (65, 69, 72, 76)), ((43, 47, 50, 49), (65, 69, 71, 76))]
mayor = [((36, 40, 43, 45), (64, 67, 71, 74)), ((41, 45, 48, 47), (64, 69, 72, 76)), ((38, 41, 45, 44), (65, 69, 72, 76)), ((43, 47, 50, 47), (65, 69, 71, 76))]
ta, k = 0.0, 0
while ta < DUR - 1.4:
    comp, p = k // 4, k % 4
    ac = menor[comp % 2] if ta < 6.9 else mayor[comp % 4]
    mu.add(bajo(ac[0][p]) * 0.42, ta)
    if p in (1, 3):
        d = 0.16
        mu.add(Mezcla.bp(mu.ruido(d), 5200, 0.8) * Mezcla.env(d, 0.012, 0.12) * 0.075, ta, pan=0.2)
    mu.add(Mezcla.bp(mu.ruido(0.05), 7600, 1.2) * Mezcla.env(0.05, 0.003, 0.04) * 0.03, ta + b * 0.66, pan=-0.25)
    if p == 0 or (p == 2 and comp % 2):
        for q, m in enumerate(ac[1]):
            mu.add(vibra(m) * 0.055, ta + (b * 0.66 if p == 2 else 0) + 0.012 * q, pan=-0.35 + 0.22 * q)
    ta += b
    k += 1
for q, m in enumerate((60, 64, 67, 71, 74, 79)):
    mu.add(vibra(m, 3.0) * 0.08, DUR - 2.3 + 0.03 * q, pan=-0.4 + 0.16 * q)

duck = np.ones(fx.n)
for a, d in VOZ:
    duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.55
kk = int(0.15 * SR)
duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
out = Mezcla(DUR)
out.L, out.R = fx.L * (0.4 + 0.6 * duck) + mu.L * duck, fx.R * (0.4 + 0.6 * duck) + mu.R * duck
dest = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'estacion')
os.makedirs(dest, exist_ok=True)
print(out.guardar(os.path.join(dest, 'sonido.wav'), dbfs=-20))
