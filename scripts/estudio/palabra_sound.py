"""Sonido de «La misma palabra» (sintetizado, uso comercial libre). python3 scripts/estudio/palabra_sound.py
Cada material suena una sola vez, cuando se mueve: cartón que se vence, tornillo que cede, globo que pierde aire, bronce.
Música: cuerda grave pulsada, notas sueltas y muy espaciadas. Sin ritmo ni ambiente continuo.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

DUR = 20.0
fx = Mezcla(DUR, seed=51)
rng = np.random.default_rng(7)

# cartón: crujidos breves que se aceleran mientras la C se dobla, y el golpe blando al quedar colgando
for k in range(16):
    d = 0.035
    s = Mezcla.bp(fx.ruido(d), rng.uniform(700, 1900), 1.1) * np.exp(-Mezcla.t(d) * 110)
    fx.add(s, 0.18 + 0.85 * (k / 16) ** 0.8 + rng.uniform(0, 0.02), rng.uniform(0.15, 0.4), pan=-0.3)
fx.add(fx.golpe(120, 0.16), 1.05, 0.35, pan=-0.3)
for ta in (2.35, 2.95):                      # dos gotas
    t = Mezcla.t(0.09)
    fx.add(np.sin(2 * np.pi * (900 + 5200 * t) * t) * np.exp(-t * 55), ta, 0.14, pan=0.3)

# tornillo que cede y chapa que se hamaca
t = Mezcla.t(0.9)
chapa = sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t * c) for f, g, c in ((311, 1.0, 5), (742, 0.5, 8), (1290, 0.28, 11), (2140, 0.14, 16)))
fx.add(fx.click(2600, 4, 0.01), 3.52, 0.5, pan=-0.35)
fx.add(chapa, 3.72, 0.26, pan=-0.35)
fx.add(chapa, 4.45, 0.12, pan=-0.35)

# globo: soplido corto que baja
d = 1.25
t = Mezcla.t(d)
aire = Mezcla.bp(fx.ruido(d), 2600, 0.8) * np.minimum(1, t / 0.05) * np.exp(-t * 2.2)
fx.add(aire, 5.2, 0.2)

# bronce: una sola campanada blanda cuando entra la luz, y otra en el cierre
for ta, g in ((6.75, 0.3), (15.1, 0.2)):
    t = Mezcla.t(2.6)
    fx.add(sum(q * np.sin(2 * np.pi * 196 * m * t) * np.exp(-t * c) for m, q, c in ((1, 1.0, 1.6), (2.0, 0.4, 2.4), (2.99, 0.2, 3.6), (4.2, 0.08, 6)))
           * np.minimum(1, t / 0.008), ta, g)

ACORDES = [(38, 50, 57, 62), (35, 50, 54, 59), (43, 50, 55, 62), (33, 49, 57, 61)]
musica = musica_calma(DUR, ACORDES, timbre='nylon', paso=1.45, seed=51, desde=0.6)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'palabra')))
