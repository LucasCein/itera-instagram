"""Utilidades: curvas de tiempo, color, escena."""
import math
import os

import bpy
from mathutils import Vector

__all__ = ['ROOT', 'clamp', 'lerp', 'smooth', 'eio', 'eout', 'eback', 'p01', 'vl', 'srgb', 'link', 'aim',
           'move_loose_objects', 'nueva_escena', 'math', 'Vector', 'bpy', 'os']

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def eio(x):
    """ease-in-out cúbica: la curva por defecto de cámara y objetos."""
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def eout(x, p=3):
    x = clamp(x)
    return 1 - (1 - x) ** p


def eback(x, s=1.5):
    """sobrepaso suave al llegar (rebote de objetos físicos: persiana, tapa, pieza que encaja)."""
    x = clamp(x)
    return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2


def p01(t, a, d):
    """progreso 0..1 de un tramo que empieza en a y dura d segundos."""
    return clamp((t - a) / d)


def vl(a, b, t):
    return Vector(a).lerp(Vector(b), t)


def srgb(h):
    """'#RRGGBB' → color lineal RGBA para Blender."""
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def link(sc, ob):
    sc.collection.objects.link(ob)
    return ob


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def move_loose_objects(sc):
    """bpy.ops crea objetos en la escena activa: pasarlos a la escena destino (un set por escena)."""
    src = bpy.context.scene
    if src == sc:
        return
    for ob in list(src.objects):             # incluye la colección «Collection» que trae el archivo por defecto
        if ob.name in ('Cube', 'Light', 'Camera'):
            continue
        for c in list(ob.users_collection):
            c.objects.unlink(ob)
        if ob.name not in sc.collection.objects:
            sc.collection.objects.link(ob)


def nueva_escena(nombre):
    """Un set = una escena del mismo .blend (calle, estudio, oficina…). Se elige por cuadro al renderizar."""
    return bpy.data.scenes.new(nombre)
