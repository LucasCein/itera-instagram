"""Sonido de «Regalate tiempo» (sintetizado, uso comercial libre). python3 scripts/estudio/regalo_sound.py
Cajita de música en do mayor + bajo suave; tapas que saltan (papel + «pop»), etiquetas que cuelgan y golpecitos de madera
afinados mientras se arma el local. Sin ruido de ambiente continuo (pedido de Lucas).
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR = 21.0
VOZ = [(0.4, 2.45), (3.1, 5.14), (8.7, 2.45), (11.5, 4.79), (16.7, 2.88)]
fx, mu = Mezcla(DUR, seed=21), Mezcla(DUR, seed=22)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731
rng = np.random.default_rng(9)


def lamina(m, d=1.6):
    """Lámina de cajita de música: fundamental + parciales inarmónicos de barra, ataque metálico mínimo."""
    t = Mezcla.t(d)
    f = nota(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.0) + 0.32 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 5) + 0.1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 22)
    return s * np.minimum(1, t / 0.002)


def madera(m, d=0.16):
    t = Mezcla.t(d)
    f = nota(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 60)) * np.exp(-t * 32) * np.minimum(1, t / 0.001)


# tapas: roce de papel + pop + brillo
for i, a in enumerate((2.75, 4.3, 6.35, 8.55)):
    d = 0.4
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 3600, 0.9) * Mezcla.env(d, 0.06, 0.3) * 0.16, a - 0.12)
    p = Mezcla.t(0.14)
    fx.add(np.sin(2 * np.pi * (240 + 900 * p) * p) * np.exp(-p * 26) * 0.3, a + 0.05)
    for k, m in enumerate((84, 88, 91, 96)):
        fx.add(lamina(m, 0.9) * 0.06, a + 0.14 + k * 0.055, pan=-0.4 + 0.27 * k)
# etiquetas que caen
for a in (3.0, 4.55, 6.6):
    fx.add(fx.swish(0.3), a, 0.16)
# el local se arma: golpecitos afinados que suben (misma tabla de tiempos que regalo.py)
t0 = 8.55 + 0.45
esc = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
for k, r in enumerate([0.0, 0.15, 0.27, 0.45, 0.52, 0.66, 0.8, 0.95, 1.05, 1.2, 1.32, 1.46, 1.58, 1.65]):
    fx.add(madera(esc[k]) * 0.34, t0 + r * 0.95 + 0.26, pan=0.35 * (-1) ** k)
for k, m in enumerate((72, 76, 79, 84, 88)):
    fx.add(lamina(m, 1.8) * 0.12, t0 + 1.85 + k * 0.03)

# los tres deseos vuelven, uno por golpe (planos de 14,6 a 16,4 s): cinta que se tensa y una lámina que sube
for k, a in enumerate((14.6, 15.2, 15.8)):
    fx.add(fx.click(1500, q=4, dec=0.012), a, 0.3)
    fx.add(lamina((79, 84, 88)[k], 1.2) * 0.13, a + 0.02, pan=(-0.3, 0, 0.3)[k])

# música: notas sueltas y suaves, sin ritmo ni bajo (pedido de Lucas 22/12: la anterior era invasiva)
ACORDES = [(48, 72, 76, 79), (45, 72, 76, 81), (41, 72, 77, 81), (43, 71, 74, 79)]
musica = musica_calma(DUR, ACORDES, timbre='lamina', paso=1.0, seed=22)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'regalo')))
