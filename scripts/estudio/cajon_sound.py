"""Sonido de «El invento del cajón»: cajón de madera, piezas que saltan, balanza, casete, rollos, sello y portazo. python3 scripts/estudio/cajon_sound.py"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.foley import Foley  # noqa: E402

fx = Foley('cajon', 8)
Q = fx.q
fx.corre(0, .3, .5)
fx.madera(.02, .7, 120)
for i in range(5):
    fx.add(fx.swish(.42), Q['arma'] + i * .17 - .15, .32, fx.pan())
    fx.madera(Q['arma'] + i * .17 + .4, .45, 210 + 40 * i)
fx.papel(.42)
fx.madera(1.6, .9, 95)
fx.add(fx.swish(.3), Q['sinRollo'] - .28, .3, .4)
fx.raya(Q['sinRollo'] + .12, .11, .55, 1300)
fx.raya(Q['sinRollo'] + .25, .11, .55, 1300)
fx.add(fx.swish(.4), Q['sinRollo'] + .55, .4, .6)
for a in (Q['anio'], Q['graba'], Q['kodak'], Q['reunion'], Q['vuelve']):                    # hoja que barre la pantalla
    fx.raya(a, .24, .5, 2600)
    fx.add(fx.swish(.32), a - .03, .35)
for i in range(4):
    fx.papel(Q['anio'] + .12 + i * .09, .5)
fx.add(fx.golpe(70, .3), Q['peso'] + .02, 1)
fx.add(fx.resonancia(((523, .3), (1240, .16), (2310, .07)), .8), Q['peso'] + .02, .5)
fx.papel(Q['peso'] + .3)
t = fx.t(3.0)                                                                               # el casete: motor, roce y tic por segundo
g = Q['graba']
fx.add(fx.bp(fx.ruido(3.0), 3100, 1.2) * .12 + np.sin(2 * np.pi * 92 * t) * .05, g + .3, .9 * .5)
fx.add(fx.click(1100, q=3, dec=.04), g + .28, 1)
for i in range(23):
    fx.add(fx.click(1900 + 25 * i, q=8, dec=.014), g + .35 + i * (Q['kodak'] - .75 - g - .35) / 23, .22, .3)
fx.add(fx.click(900, q=3, dec=.05), Q['kodak'] - .75, 1)
fx.add(fx.ding(1320), Q['kodak'] - .72, .3)
fx.papel(Q['kodak'] + .2)
fx.sello(Q['kodak'] + 1.15, .7)
for i in range(35):
    fx.add(fx.golpe(170 + fx.r.uniform(-30, 50), .06), Q['rollos'] - .1 + i * .034, .3, fx.pan(.7))
    fx.add(fx.click(2500, q=7, dec=.012), Q['rollos'] - .1 + i * .034, .25, fx.pan(.7))
fx.papel(Q['rollos'] + .6, .8)
fx.madera(Q['reunion'] + .5, .7, 120)
for s in (0, .13, .24):                                                                    # los tres dicen que no: la película suena adentro
    for i in range(5):
        fx.raya(Q['no'] + s + i * .24, .1, .16, 3600)
fx.sello(Q['no'] + .52, 1.1)
fx.add(fx.swish(.4), Q['vuelve'] + .15, .4)
fx.madera(Q['vuelve'] + .62, .8, 140)
fx.corre(Q['portazo'] - .22, .22, .7)
fx.madera(Q['portazo'], 1.7, 75)
fx.add(fx.sub(44, 1.4), Q['portazo'], .8)
for i in range(19):
    fx.add(fx.click(1500, q=8, dec=.018), Q['dosmildoce'] + .35 + i * .042, .24)
fx.madera(Q['dosmildoce'] + 1.15, .6, 200)
fx.papel(Q['quiebra'] - .02, .9)
for i in range(46):
    a = Q['quiebra'] + .1 + fx.r.beta(1.5, 2.6) * 1.5
    fx.add(fx.golpe(150 + fx.r.uniform(-40, 80), .06), a, .34, fx.pan(.8))
    fx.add(fx.click(2300 + fx.r.uniform(-500, 900), q=7, dec=.014), a, .24, fx.pan(.8))
fx.corre(Q['idea'] + .15, .85, .45, 360)
fx.add(fx.pad([220, 277.2, 329.6, 440], 4.5), Q['idea'] + .4, .16)
fx.papel(Q['idea'] + .02, .5)
fx.papel(Q['idea'] + .52, .5)
fx.corre(Q['cierre'], .6, .35, 360)
fx.add(fx.campana((659.3, 880, 1108.7), .09), Q['cierre'] + .2, .3)
fx.listo()
