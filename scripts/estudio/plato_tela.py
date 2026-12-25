"""El repasador de «El plato que se enfría»: simulación de tela, una sola vez. /opt/bpyenv/bin/python scripts/estudio/plato_tela.py
Deja scripts/estudio/datos/plato_tela.npz: `cae` (tapa el plato) y `tira` (alguien lo saca de cuadro). 1 unidad = 10 cm."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d.base import bpy, link, nueva_escena

NX, NY, W, H = 74, 58, 5.0, 3.9
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'plato_tela.npz')
RND = np.random.default_rng(4)


def malla(sc, nombre, co):
    fs = [(j * NX + i, j * NX + i + 1, (j + 1) * NX + i + 1, (j + 1) * NX + i) for j in range(NY - 1) for i in range(NX - 1)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(c) for c in co], [], fs)
    return link(sc, bpy.data.objects.new(nombre, me))


def choca(sc, nombre, perfil, n=64):
    vs = [(r * math.cos(2 * math.pi * a / n), r * math.sin(2 * math.pi * a / n), z) for r, z in perfil for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(perfil) - 1) for a in range(n)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    o = link(sc, bpy.data.objects.new(nombre, me))
    o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer, o.collision.cloth_friction, o.collision.use_culling = 0.03, 12, False
    return o


def simular(co, n, pin=None, mueve=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.gravity, sc.frame_start, sc.frame_end = (0, 0, -98), 1, n
    choca(sc, 'mesa', [(0.001, 0), (9, 0), (9, -0.6), (0.001, -0.6)])
    choca(sc, 'plato', [(0.001, 0.30), (1.2, 0.30), (1.46, 0.27), (1.49, 0.22), (0.9, 0.0)])
    # la comida, un poco más gorda que la de verdad: milanesa, puré y limón
    g = np.linspace(-1.75, 1.75, 90)
    X, Y = np.meshgrid(g, g)
    c, q = math.cos(math.radians(11)), math.sin(math.radians(11))
    a, b = (X + .10) * c + (Y + .40) * q, -(X + .10) * q + (Y + .40) * c
    Z = np.where((a / 1.50) ** 2 + (b / 0.95) ** 2 < 1, 0.46, -0.3)
    d = np.hypot(X - .42, Y - .62) / .86
    Z = np.maximum(Z, np.where(d < 1, .12 + .62 * np.clip(1 - d ** 2.3, 0, 1) ** .55, -0.3))
    Z = np.maximum(Z, np.where(np.hypot(X + .68, Y - .62) < .44, .76, -0.3))
    me = bpy.data.meshes.new('comida')
    me.from_pydata([tuple(p) for p in np.stack([X, Y, Z], -1).reshape(-1, 3)], [], [(j * 90 + i, j * 90 + i + 1, (j + 1) * 90 + i + 1, (j + 1) * 90 + i) for j in range(89) for i in range(89)])
    k = link(sc, bpy.data.objects.new('comida', me))
    k.modifiers.new('c', 'COLLISION')
    k.collision.thickness_outer, k.collision.cloth_friction, k.collision.use_culling = 0.03, 12, False
    o = malla(sc, 'tela', co)
    if pin is not None:
        g = o.vertex_groups.new(name='pin')
        g.add([int(i) for i in pin], 1, 'REPLACE')
        o.shape_key_add(name='base')
        k = o.shape_key_add(name='va')
        for i in pin:
            k.data[int(i)].co = tuple(co[int(i)] + mueve)
        for f in range(1, n + 1):
            u = min(1, max(0, (f - 2) / 13))
            k.value = u * u * (3 - 2 * u)
            k.keyframe_insert('value', frame=f)
    m = o.modifiers.new('tela', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = 20, 0.25, 2.0
    s.tension_stiffness = s.compression_stiffness = 35
    s.shear_stiffness, s.bending_stiffness, s.bending_damping = 12, 0.9, 0.6
    if pin is not None:
        s.vertex_group_mass = 'pin'
    c = m.collision_settings
    c.collision_quality, c.distance_min, c.use_self_collision, c.self_distance_min = 5, 0.02, True, 0.02
    m.point_cache.frame_start, m.point_cache.frame_end = 1, n
    r = []
    for f in range(1, n + 1):
        sc.frame_set(f)
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        a = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get('co', a)
        r.append(a.reshape(-1, 3).copy())
    return np.array(r)


u, v = np.meshgrid(np.linspace(-.5, .5, NX), np.linspace(-.5, .5, NY))
x, y = (u * W).ravel(), (v * H).ravel()
z = 1.75 + 0.34 * x + 0.10 * np.sin(x * 2.1 + y) + 0.12 * np.cos(y * 1.7 - x * .6)
g = 0.32
co = np.c_[x * .96 * math.cos(g) - y * math.sin(g) + 0.25, x * .96 * math.sin(g) + y * math.cos(g) - .05, z]
cae = simular(co, 40)
fin = cae[-1]
esq = [j * NX + i for j in range(5) for i in range(NX - 6, NX)]                # la punta de adelante a la derecha
tira = simular(fin, 24, esq, np.array([7.5, -5.0, 4.2]))
os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
np.savez_compressed(SALIDA, cae=cae[::1].astype(np.float16), tira=tira.astype(np.float16), nx=NX, ny=NY)
print(cae.shape, tira.shape, os.path.getsize(SALIDA) // 1024, 'KB', cae[-1].min(0), cae[-1].max(0))
