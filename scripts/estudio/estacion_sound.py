"""Sonido de «A horario» (sintetizado, uso comercial libre). python3 scripts/estudio/estacion_sound.py
Paletas: un «clac» por cada giro, en el instante exacto del guion. Reloj, campanita de andén y tren (dos toques de rieles
y aire de freno, breves). Música: contrabajo pizzicato, escobillas y vibráfono. Sin ruido de ambiente continuo.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402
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

# música: notas sueltas y suaves, sin ritmo ni bajo (pedido de Lucas 22/12: la anterior era invasiva)
ACORDES = [(48, 64, 67, 71), (45, 64, 67, 72), (50, 65, 69, 72), (43, 65, 69, 71)]
musica = musica_calma(DUR, ACORDES, timbre='rhodes', paso=1.15, seed=32)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'estacion')))
