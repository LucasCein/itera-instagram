"""Foley sintetizado de uso común (papel, tiza, madera, sellos, tela): `from itera3d.foley import Foley`. Suma sobre Mezcla.
Cada función recibe el segundo del evento. Guardar con fx.guardar(ruta, dbfs=-26): la música sale de musica_reels.py."""
import json
import os

import numpy as np

from itera3d.sonido import Mezcla

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')


class Foley(Mezcla):
    def __init__(self, reel, seed=5):
        self.q = json.load(open(os.path.join(RAIZ, f'src/estudio/{reel}/tiempos.json')))
        self.reel = reel
        super().__init__(self.q['dur'], seed)
        self.r = np.random.default_rng(seed)

    def pan(self, g=.35):
        return self.r.uniform(-g, g)

    def papel(self, a, g=.6):
        """Tira de papel que baja y pega."""
        p, d = self.pan(), .14
        t = self.t(d)
        self.add(self.bp(self.ruido(d), 2400, .8) * (t / d) ** 2, a + .03, g * .35, p)
        self.add(self.golpe(110, .09), a + .17, g, p)
        self.add(self.click(2100, q=5, dec=.02), a + .175, g * .5, p)

    def raya(self, a, d=.25, g=.25, f=1700):
        """Tiza, marcador o lápiz."""
        t = self.t(d)
        self.add(self.bp(self.ruido(d), f, 1.4) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .04) * (.7 + .3 * np.sin(t * 55)), a, g, self.pan())

    def sello(self, a, g=.9):
        self.add(self.golpe(82, .16), a, g)
        self.add(self.click(700, q=3, dec=.05), a, g * .5)

    def madera(self, a, g=.8, f=150):
        """Golpe seco de madera."""
        self.add(self.golpe(f, .12), a, g)
        self.add(self.resonancia(((f * 2.7, .3), (f * 4.9, .16), (f * 7.7, .07)), .22), a, g * .6)
        self.add(self.click(900, q=3, dec=.02), a, g * .5)

    def corre(self, a, d=.5, g=.3, f=420):
        """Algo que se desliza sobre madera (cajón, camilla)."""
        t = self.t(d)
        self.add(self.bp(self.ruido(d), f, .9) * np.sin(np.pi * t / d) * (.75 + .25 * np.sin(t * 90)), a, g, self.pan(.2))

    def boing(self, a, f=180, g=.3, d=.45, sube=1.6):
        """Elástico que se estira."""
        t = self.t(d)
        fr = f * (1 + (sube - 1) * (t / d) ** .6) * (1 + .05 * np.sin(t * 60) * np.exp(-t * 6))
        self.add(np.sin(2 * np.pi * np.cumsum(fr) / 48000) * np.minimum(1, t / .01) * np.exp(-t * 5), a, g, self.pan())

    def pasos(self, a, b, n, g=.16, f=210):
        for a_ in np.sort(self.r.uniform(a, b, n)):
            self.add(self.golpe(f * self.r.uniform(.8, 1.25), .05), a_, g * self.r.uniform(.6, 1), self.pan(.6))

    def vibra(self, a, d=.42, g=.22, p=0):
        t = self.t(d)
        self.add(self.lp(np.sign(np.sin(2 * np.pi * 155 * t)), 900) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03), a, g, p)

    def listo(self, db=-26):
        print(self.guardar(os.path.join(RAIZ, f'public/estudio/{self.reel}/fx.wav'), dbfs=db))
