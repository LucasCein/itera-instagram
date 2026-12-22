"""Sonido de «Novedades 2027» (sintetizado, uso comercial libre). python3 scripts/estudio/novedades_sound.py
Clics, avisos y papelera de computadora vieja, corneta apagada y papel picado. Los tiempos salen de novedades_ui.py.
Música: lámina muy suelta, sin ritmo."""
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from novedades_ui import AVISO, CLIC, DOM, ARCH, STOCK, PRECIO, LISTO, DUR  # noqa: E402
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

fx = Mezcla(DUR, seed=27)
rng = np.random.default_rng(27)


def tono(f, ta, d=0.22, g=0.12, pan=0.0):
    """Aviso de parlantito: dos parciales y caída corta."""
    t = Mezcla.t(d)
    s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 16) * np.minimum(1, t / 0.004)
    fx.add(Mezcla.lp(s, 2600), ta, g, pan=pan)


def clic(ta, g=0.22):
    fx.add(fx.golpe(1500, 0.012), ta, g)
    fx.add(fx.golpe(900, 0.014), ta + 0.075, g * 0.6)


def papel(ta, d, g, f=2100):
    t = Mezcla.t(d)
    grano = 0.5 + 0.5 * np.interp(t, np.linspace(0, d, 24), rng.uniform(0, 1, 24))
    fx.add(Mezcla.bp(fx.ruido(d), f, 0.8) * grano * np.sin(np.pi * (t / d) ** 0.8) ** 1.5, ta, g)


tono(660, AVISO + 0.1)
tono(880, AVISO + 0.22)
clic(CLIC)
for k in range(4):                                     # cada domingo que se libera
    clic(DOM + 1.15 + 0.22 * k, 0.14)
    tono(520 + 70 * k, DOM + 1.17 + 0.22 * k, 0.16, 0.06)
clic(ARCH + 0.6)
papel(ARCH + 2.0, 0.38, 0.30)                          # bollo de papel en la papelera
fx.add(fx.golpe(300, 0.06), ARCH + 2.3, 0.35)
for k in range(11):                                    # el contador baja
    fx.add(fx.golpe(1250, 0.010), STOCK + 1.2 + 0.85 * (k / 11) ** 0.85, 0.12)
for ta in (DOM + 2.2, ARCH + 2.55, STOCK + 2.15, PRECIO + 2.55):   # tilde
    tono(784, ta, 0.2, 0.09)
    tono(1046, ta + 0.09, 0.3, 0.09)
for k in range(1, 26):                                 # avalancha de mensajes, apagada y repartida
    tono(rng.choice((440, 494, 523)), PRECIO + 1.45 * (k / 26) ** 0.62, 0.09, 0.028 + 0.0012 * k, pan=rng.uniform(-0.6, 0.6))
for k in range(8):
    fx.add(fx.golpe(700, 0.012), PRECIO + 1.95 + 0.05 * k, 0.12)
POP = LISTO + 0.75
for k, f in enumerate((523, 659, 784, 1046)):
    tono(f, POP + 0.07 * k, 0.5, 0.09)
fx.add(fx.golpe(170, 0.10), POP, 0.55)
papel(POP, 0.7, 0.20, 3000)
fx.add(fx.golpe(120, 0.12), POP + 0.34, 0.5)           # cae el monitor
for ta in np.sort(rng.uniform(POP + 0.9, POP + 2.4, 14)):
    fx.add(fx.golpe(2400, 0.006), ta, rng.uniform(0.02, 0.05), pan=rng.uniform(-0.7, 0.7))
for k in range(20):                                    # la pregunta se escribe
    fx.add(fx.golpe(1000 + rng.uniform(-150, 150), 0.012), 19.8 + k / 26, 0.08)

ACORDES = [(48, 64, 67, 71), (53, 64, 69, 72), (45, 60, 64, 71), (43, 62, 67, 71)]
musica = musica_calma(DUR, ACORDES, timbre='lamina', paso=0.95, seed=27)
print(guardar_pistas(fx, musica, os.path.join(AQUI, '..', '..', 'public', 'estudio', 'novedades')))
