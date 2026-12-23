"""Sonido de «Bruno tiene una panadería» (sintetizado, uso comercial libre). python3 scripts/estudio/bruno_sound.py
Hojas de papel que caen en cada cambio, tijera, vibración corta del teléfono, impresora de tickets. Música: guitarra de nylon suelta.
Los tiempos salen de src/estudio/bruno/tiempos.ts: si cambia la voz, alcanza con tocar ese archivo."""
import os
import re
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

src = open(os.path.join(AQUI, '..', '..', 'src', 'estudio', 'bruno', 'tiempos.ts')).read()
Q = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', src.split('Q = {')[1].split('}')[0])}
DUR = eval(re.search(r'BRUNO_DUR = ([\d *.]+)', src).group(1)) / 24
fx = Mezcla(DUR, seed=81)
rng = np.random.default_rng(18)


def papel(ta, g=1.0):                     # una hoja que cae sobre otra: roce corto y golpe blando
    d = 0.2
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), rng.uniform(1500, 2100), 0.8) * np.sin(np.pi * (t / d) ** 0.6) ** 2, ta - 0.04, 0.3 * g)
    fx.add(fx.golpe(rng.uniform(105, 125), 0.13), ta + 0.1, 0.6 * g)


def pegar(ta, g=0.5, pan=0.0):            # tira de papel que se pega
    d = 0.07
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 1300, 0.9) * np.exp(-t * 60), ta, g, pan=pan)
    fx.add(fx.golpe(170, 0.06), ta, g * 0.7, pan=pan)


def nota(ta, m, g=0.12):
    t = Mezcla.t(1.3)
    fx.add(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t) * np.exp(-t * 4) * np.minimum(1, t / 0.004), ta, g)


for k in ('cuatro', 'amasa', 'celu', 'manos', 'nadie', 'peor', 'quema', 'pagina', 'lista', 'nombre', 'final', 'cierre'):
    papel(Q[k], 1.35 if k in ('nadie', 'quema') else 1.0)
for ta, pan in ((1.0, 0.2), (Q['amasa'] + 0.12, -0.2), (Q['amasa'] + 0.3, 0.2), (Q['manos'] + 0.24, 0.2), (Q['peor'] + 0.7, 0.1), (Q['explota'], 0), (Q['encargos'], 0), (Q['quema'] + 0.35, 0.2),
                (Q['que'], -0.3), (Q['cuanto'], 0.3), (Q['cuando'], -0.3), (Q['nombre'] + 0.45, -0.2), (Q['nombre'] + 0.7, 0.2), (Q['palabra'], 0)):
    pegar(ta, 0.5, pan)
for i in range(6):                        # reloj hacia atrás
    fx.add(fx.golpe(900 + 60 * (i % 2), 0.02), Q['cuatro'] + 0.1 + 0.07 * i, 0.16)
for d_ in (1.05, 1.75):   # el dedo desliza el catálogo
    fx.add(fx.swish(0.25), Q['pagina'] + d_ - 0.02, 0.16)
for ta in (Q['amasa'] + 0.3, Q['amasa'] + 0.8):   # la masa contra la mesa
    fx.add(fx.golpe(80, 0.2), ta, 0.8)
for k in ('m1', 'm2', 'm3'):              # dos vibraciones cortas por mensaje
    for j in range(2):
        d = 0.13
        t = Mezcla.t(d)
        fx.add(Mezcla.lp(np.sign(np.sin(2 * np.pi * 155 * t)), 520) * np.sin(np.pi * t / d) ** 0.7, Q[k] - 0.04 + 0.18 * j, 0.16)
    nota(Q[k], 79, 0.07)
for i in range(11):                       # impresora de tickets, a tirones
    d = 0.04
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 2300, 1.4) * np.exp(-t * 60), Q['lista'] + 0.02 + 0.077 * i, 0.22)
for i in range(5):
    pegar(Q['lista'] + 1.0 + 0.13 * i, 0.2, 0.3)
nota(Q['cierre'] + 0.15, 72)
nota(Q['cierre'] + 0.3, 79)

ACORDES = [(43, 59, 62, 67), (40, 59, 64, 67), (48, 60, 64, 67), (50, 57, 62, 66)]
musica = musica_calma(DUR, ACORDES, timbre='nylon', paso=0.62, seed=81)
print(guardar_pistas(fx, musica, os.path.join(AQUI, '..', '..', 'public', 'estudio', 'bruno')))
