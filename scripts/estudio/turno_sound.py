"""Sonido de «El turno de las diez»: carrera descalza, camillas, elásticos, celulares que vibran, papelitos y siesta. python3 scripts/estudio/turno_sound.py"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('turno', 9)
Q = fx.q
c = Q['corren']
fx.pasos(0, c, 62)
fx.pasos(c, c + .6, 34, .24)
fx.add(fx.tap(), Q['seis'], .6)
fx.add(fx.swish(.5), c + .05, .45)
for i in range(6):
    fx.madera(c + .56 + i * .03, .5, 120 + 18 * i)
fx.corre(c + .7, .5, .4)
for i, f in enumerate((392, 440, 494)):
    fx.boing(c + .75 + i * .07, f, .14, .3, 1.35)
for i in range(3):
    fx.add(fx.click(2200, q=9, dec=.02), c + .95 + i * .4, .5)
fx.add(fx.swish(.5), Q['caro'] - .1, .4)
fx.add(fx.pad([220, 277.2, 329.6], 4.2), Q['caro'] + .1, .12)
g = Q['agenda']
fx.boing(g + .05, 160, .3, .5, 2.2)
fx.madera(g + .42, .5, 170)
for a, p, f in ((Q['una'], -.6, 170), (Q['otra'], .6, 200), (Q['tercera'], .4, 235)):
    if a != Q['tercera']:
        fx.vibra(a - .28, .5, .3, p)
        fx.vibra(a + .5, .4, .2, p)
    else:
        fx.papel(a - .3, .6)
    fx.boing(a - .02, f, .34, .5, 1.9)
    fx.add(fx.tap(), a + .28, .7, p)
t = fx.t(Q['revienta'] - Q['tercera'])                                                      # elástico al límite
fr = 210 + 260 * (t / t[-1]) ** 2 + 14 * np.sin(t * 70)
fx.add(np.sin(2 * np.pi * np.cumsum(fr) / 48000) * (t / t[-1]) ** 2, Q['tercera'], .1)
x = Q['revienta']
fx.add(fx.click(1300, q=2, dec=.05), x, 1.6)
fx.add(fx.golpe(90, .25), x, 1.1)
for i in range(30):
    fx.raya(x + .03 + i * .03, .07, .28 * (1 - i / 40), 2600 + fx.r.uniform(-600, 900))
fx.add(fx.barrido(.6, 1400), Q['online'] - .1, .35)
fx.add(fx.swish(.4), Q['online'] + .1, .3)
for i in range(6):
    a = Q['llena'] + i * .27
    fx.pasos(a - .4, a, 3, .16)
    fx.add(fx.ding([523.3, 587.3, 659.3, 784, 880, 1046.5][i]), a + .1, .34, fx.pan())
    fx.add(fx.tap(), a + .1, .5)
fx.pasos(Q['septima'] - .3, Q['septima'] + .3, 6, .2)
fx.add(fx.click(1500, q=8, dec=.03), Q['septima'] + .35, .6)
fx.pasos(Q['falta'], Q['falta'] + .9, 9, .2)
fx.add(fx.ding(440), Q['falta'] + .45, .3)
fx.pasos(Q['entra'], Q['entra'] + .5, 7, .24)
fx.add(fx.swish(.35), Q['entra'], .35)
fx.madera(Q['entra'] + .5, .5, 150)
fx.add(fx.campana((784, 988, 1318.5), .07), Q['entra'] + .55, .34)
e = Q['estira']
fx.add(fx.barrido(1.0, 700), e - .4, .35)
fx.corre(e + .1, 1.3, .35, 300)
fx.add(fx.pad([196, 246.9, 293.7, 392], 4.0), e, .16)
for i in range(2):                                                                         # la agenda ronca bajito
    d = .9
    t = fx.t(d)
    fx.add(fx.bp(fx.ruido(d), 240, 2) * np.sin(np.pi * t / d) ** 2 * (.6 + .4 * np.sign(np.sin(t * 170))), e + 1.1 + i * 1.7, .3, .5)
fx.add(fx.campana((659.3, 784, 987.8), .09), Q['marca'], .24)
for a in (1.15, 2.55):                                                                    # Caro cambia de lado
    fx.add(fx.swish(.4), Q['caro'] + a, .4)
    fx.madera(Q['caro'] + a + .42, .6, 130)
fx.listo()
