"""Sonido de «Hay, no hay»: prensa de tipos, platos, mordidas, tiza, madera que cruje y taps. python3 scripts/estudio/carta_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('carta', 6)
Q = fx.q


def loza(a, g=.5, f=1180):
    fx.add(fx.resonancia(((f, .3), (f * 2.32, .16), (f * 3.9, .07)), .7), a, g, fx.pan())
    fx.add(fx.golpe(130, .1), a, g)


loza(.01, .6)
for i in range(9):                                                                         # mordidas
    a = .42 + i * (Q['nohay'] - .3) / 9
    fx.raya(a, .06, .5, 1500 + 90 * (i % 4))
    fx.add(fx.click(1200, q=3, dec=.02), a + .02, .4, fx.pan())
fx.raya(Q['nohay'] - .12, .2, .6, 1200)
fx.sello(Q['nohay'] + .22, 1.1)
for a in (Q['flan'], Q['bife'], Q['nora'], Q['cocina'], Q['cierre']):                       # la hoja que cae
    fx.add(fx.swish(.3), a - .02, .4)
    fx.add(fx.golpe(75, .2), a + .2, .7)
fx.sello(Q['flan'] + .16, .7)
loza(Q['flan'] + .24, .3, 1320)
fx.raya(Q['flan'] + .75, .22, .4)
fx.sello(Q['flan'] + .8, .4)
q = Q['quedaba']
fx.boing(q - .3, 240, .35, .35, 2.4)
fx.add(fx.swish(.45), q - .25, .5, .6)
fx.raya(q, .26, .45)
fx.sello(Q['bife'] + .16, .7)
loza(Q['bife'] + .24, .35, 980)
fx.add(fx.swish(.25), Q['marzo'] - .25, .35)
fx.papel(Q['marzo'] - .15, .7)
for i in range(7):
    fx.raya(Q['marzo'] + .35 + i * .05, .1, .12, 4200)
fx.boing(Q['marzo'] + .75, 520, .1, .3, .6)
m = Q['miente']
for a in (m - .3, m - .24):
    fx.add(fx.click(700, q=6, dec=.03), a, .8)
fx.corre(m, .75, .5, 620)
for i in range(7):                                                                         # la madera cruje mientras crece
    fx.madera(m + i * .1, .24, 260 + 34 * i)
fx.sello(Q['nueve'] + .14, .9)
fx.add(fx.swish(.45), Q['cocina'] + .1, .4)
for i in range(5):                                                                        # los platos se encienden de a uno
    fx.add(fx.click(1200 + 130 * i, q=6, dec=.02), Q['cocina'] + .84 + i * .36, .5)
for i in range(2):
    fx.add(fx.tap(), Q['toca'] + i * .42, 1.2)
    fx.add(fx.click(1500, q=6, dec=.02), Q['toca'] + i * .42 + .1, .6)
for i in range(4):
    fx.raya(Q['borra'] + i * .09, .22, .4, 1300 + 120 * i)
    fx.papel(Q['borra'] + .4 + i * .09, .3)
fx.add(fx.ding(1568), Q['borra'] + .95, .3)
for a in (.2, .55, .9, 1.1):
    fx.sello(Q['cierre'] + a, .8 if a < 1 else 1.2)
loza(Q['cierre'] + 1.5, .5, 1050)
fx.add(fx.campana((784, 988, 1175), .08), Q['marca'], .25)
fx.listo()
