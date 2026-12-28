"""Sonido de «Las cinco preguntas»: chasquido de lámpara, llave, valija, agua, lupa y pisada. python3 scripts/estudio/preguntas_sound.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('preguntas', 14)
Q = fx.q


def chasquido(a):
    """La lámpara que se corta y vuelve: divide las preguntas."""
    fx.add(fx.click(1900, q=6, dec=.02), a, .7)
    fx.add(fx.golpe(75, .22), a + .03, .7)
    fx.add(fx.resonancia(((612, .2), (1530, .1), (2740, .05)), .5), a + .03, .25)


chasquido(0)
for i in range(3):                                                     # la chapa que se hamaca
    fx.corre(.35 + i * .87, .5, .16, 900)
fx.corre(Q['sienta'], .35, .4, 260)
fx.madera(Q['sienta'] + .38, .7, 120)
for k in ('codigo', 'voy', 'mantiene', 'incluye', 'pruebo', 'vuelve'):
    chasquido(Q[k])
g = Q['gira']
for i in range(4):
    fx.add(fx.click(2300 - 200 * i, q=9, dec=.02), g + i * .06, .5)
fx.add(fx.golpe(110, .12), g + .3, .8)
fx.add(fx.resonancia(((880, .25), (2100, .12)), .4), g + .3, .35)
fx.add(fx.golpe(70, .2), Q['voy'] + .3, .9)
for i in range(5):                                                     # la valija se va caminando
    fx.add(fx.golpe(95, .1), Q['parte'] + .92 + i * .37, .6 - .1 * i, .15 * i)
r = Q['riega']
fx.corre(r, .4, .25, 1300)
for i in range(44):
    fx.add(fx.ding(1500 + 1100 * fx.r.random()) * .5, r + .45 + i * .046, .05, fx.pan(.5))
for i in range(9):
    fx.boing(r + .55 + i * .17, 150 + 22 * i, .1, .3, 1.7)
for i in range(5):
    fx.add(fx.swish(.2), Q['incluye'] + .4 + i * .42, .2)
fx.raya(Q['incluye'] + .1, .8, .12, 3000)
fx.sello(Q['factura'], .8)
for a in (Q['pisa'], Q['pisa'] + 1.02):
    fx.add(fx.golpe(58, .3), a, 1)
    fx.add(fx.click(500, q=2, dec=.05), a, .5)
fx.boing(Q['pisa'] + .42, 130, .2)
fx.add(fx.swish(.7), Q['lista'] - .3, .35)
for i in range(5):
    fx.add(fx.tap(), Q['lista'] + .3 + i * .13, .5)
fx.add(fx.campana((659.3, 784, 988), .09), Q['lista'] + 1, .26)
fx.listo()
