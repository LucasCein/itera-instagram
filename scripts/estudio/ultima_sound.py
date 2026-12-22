"""Sonido de «Última hoja» (sintetizado, uso comercial libre). python3 scripts/estudio/ultima_sound.py
Gotas sueltas, papel, interruptores y fuegos lejanos, apagados. Los tiempos salen de ultima.py. Música: piano solo, muy suelto."""
import os
import re
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

src = open(os.path.join(AQUI, 'ultima.py')).read()
DUR = float(re.search(r'FPS, DUR = 24, ([\d.]+)', src)[1])
LLUVIA, NOCHE, SABADO, LOCAL, ARRANCA, BLANCA, FINAL = eval(re.search(r'BLANCA, FINAL = (.+)', src)[1])
APAGA = eval(re.search(r'APAGA = (\(.+\))', src)[1])
FUEGOS = [eval(x) for x in re.findall(r"\(((?:LOCAL|ARRANCA|BLANCA|FINAL) \+ [\d.]+), ", src)]
fx = Mezcla(DUR, seed=101)
rng = np.random.default_rng(41)


def papel(ta, d, g):
    t = Mezcla.t(d)
    n = Mezcla.bp(fx.ruido(d), 2100, 0.8)
    grano = 0.5 + 0.5 * np.interp(t, np.linspace(0, d, 26), rng.uniform(0, 1, 26))
    fx.add(n * grano * np.sin(np.pi * (t / d) ** 0.8) ** 1.5, ta, g)


for ta in np.sort(rng.uniform(LLUVIA, NOCHE - 0.15, 17)):
    d = 0.09
    t = Mezcla.t(d)
    f = rng.uniform(700, 1700)
    fx.add(np.sin(2 * np.pi * (f * t + f * 1.5 * t ** 2)) * np.exp(-t * 55) * np.minimum(1, t / 0.002), ta, rng.uniform(0.03, 0.09), pan=rng.uniform(-0.6, 0.6))
papel(LLUVIA - 0.05, 0.22, 0.20)
papel(NOCHE - 0.42, 0.42, 0.26)
papel(SABADO - 0.42, 0.42, 0.26)
for ta in APAGA:                              # interruptor de los de antes
    fx.add(fx.golpe(1100, 0.02), ta - 0.03, 0.30)
    fx.add(fx.golpe(240, 0.05), ta, 0.45)
papel(ARRANCA + 0.1, 0.5, 0.14)
papel(ARRANCA + 0.55, 0.75, 0.36)
papel(ARRANCA + 1.9, 0.35, 0.12)
for k, ta in enumerate(FUEGOS):               # lejos: el golpe llega sordo, sin chasquido
    d = 0.9
    t = Mezcla.t(d)
    pan = rng.uniform(-0.3, 0.5)
    fx.add(Mezcla.lp(fx.ruido(d), 210) * np.exp(-t * 6) * np.minimum(1, t / 0.012), ta + 0.12, 0.55, pan=pan)
    fx.add(fx.golpe(62, 0.35), ta + 0.12, 0.28, pan=pan)

ACORDES = [(48, 64, 67, 72), (45, 60, 64, 69), (41, 60, 65, 69), (43, 59, 62, 67)]
musica = musica_calma(DUR, ACORDES, timbre='piano', paso=1.05, seed=101)
print(guardar_pistas(fx, musica, os.path.join(AQUI, '..', '..', 'public', 'estudio', 'ultima')))
