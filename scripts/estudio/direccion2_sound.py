"""Efectos de la versión nueva de «La dirección y el terreno»: los mismos de direccion_sound.py, ubicados según el orden nuevo (tiempos2.json)."""
import json
import os
import runpy
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from itera3d import calma, sonido  # noqa: E402

RAIZ = os.path.join(AQUI, '..', '..')
Q = json.load(open(os.path.join(RAIZ, 'src/estudio/direccion/tiempos2.json')))
T = Q['tramos']
FIN = [t[0] for t in T[1:]] + [Q['dur']]


class Rearmada(sonido.Mezcla):
    def __init__(self, dur, seed=0):
        super().__init__(Q['dur'], seed=seed)

    def add(self, x, ta, *a, **k):
        for (sale, src, vel), fin in zip(T, FIN):
            t = sale + (ta - src) / vel
            if ta >= src and t < fin:
                super().add(x, t, *a, **k)


sonido.Mezcla = Rearmada
guardar = calma.guardar_pistas
calma.musica_calma = lambda *a, **k: None
DEST = os.path.join(RAIZ, 'public/estudio/direccion2')
os.makedirs(DEST, exist_ok=True)


def solo_fx(fx, musica, dest):
    import numpy as np
    return guardar(fx, np.zeros((2, int(Q['dur'] * 48000))), DEST)


calma.guardar_pistas = solo_fx
runpy.run_path(os.path.join(AQUI, 'direccion_sound.py'))
