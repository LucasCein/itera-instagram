"""Cámara cinematográfica: lente, profundidad de campo y movimientos con nombre.

Regla de la v2: cada plano cambia al menos dos de {lente, altura, distancia, ángulo, movimiento}.
Rango usado: 30 mm (general) · 50-56 mm (medio) · 60-70 mm (detalle/macro). f/2-2.8 en detalle, f/5.6 cenital.
"""
from .base import bpy, math, link, aim, vl, eio, lerp

from mathutils import Euler, Vector

__all__ = ['camara', 'encuadrar', 'grua', 'dolly', 'orbita', 'cenital', 'Plano', 'plano_en']


def camara(sc, lens=50, nombre='cam'):
    cd = bpy.data.cameras.new(nombre)
    cd.lens = lens
    cd.dof.use_dof = True
    cd.sensor_fit = 'AUTO'
    cam = link(sc, bpy.data.objects.new(nombre, cd))
    sc.camera = cam
    return cam, cd


def encuadrar(cam, pos, objetivo, lens=None, fstop=2.8, foco=None, roll=0.0):
    """Ubica la cámara, la apunta y enfoca (al objetivo o a `foco`)."""
    cam.location = Vector(pos)
    aim(cam, objetivo)
    if roll:
        cam.rotation_euler.rotate_axis('Z', math.radians(roll))
    cd = cam.data
    if lens:
        cd.lens = lens
    cd.dof.focus_distance = (Vector(foco or objetivo) - Vector(pos)).length
    cd.dof.aperture_fstop = fstop


def grua(cam, k, desde, hasta, obj_desde, obj_hasta, **kw):
    """Movimiento de grúa: posición y objetivo interpolan juntos (bajada con la persiana, subida de revelado)."""
    k = eio(k)
    encuadrar(cam, vl(desde, hasta, k), vl(obj_desde, obj_hasta, k), **kw)


def dolly(cam, k, desde, hasta, objetivo, **kw):
    """Dolly lateral o de avance con objetivo fijo (paralaje)."""
    encuadrar(cam, vl(desde, hasta, eio(k)), objetivo, **kw)


def orbita(cam, k, centro, radio, ang0, ang1, altura, **kw):
    """Órbita alrededor del objeto (grados, 0 = frente desde -Y)."""
    a = math.radians(lerp(ang0, ang1, eio(k)))
    c = Vector(centro)
    pos = (c.x + radio * math.sin(a), c.y - radio * math.cos(a), altura)
    encuadrar(cam, pos, centro, **kw)


def cenital(cam, centro, altura, giro=0.0, lens=50, fstop=5.6):
    """Plano cenital (mirando hacia abajo) con giro lento."""
    cam.location = (centro[0], centro[1], altura)
    cam.rotation_euler = Euler((0, 0, math.radians(giro)), 'XYZ')
    cam.data.lens = lens
    cam.data.dof.focus_distance = altura - centro[2]
    cam.data.dof.aperture_fstop = fstop


class Plano:
    """Un plano del guion: tramo [a, b) en segundos, set (escena) y función update(objs, t_local, k, f)."""
    def __init__(self, nombre, a, b, set_, update):
        self.nombre, self.a, self.b, self.set, self.update = nombre, a, b, set_, update

    def k(self, t):
        return max(0.0, min(1.0, (t - self.a) / (self.b - self.a)))


def plano_en(planos, t):
    for p in planos:
        if p.a <= t < p.b:
            return p
    return planos[-1]
