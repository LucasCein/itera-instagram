"""El saco de «El traje de otro»: simulación de paño sobre una panadería, una sola vez. /opt/bpyenv/bin/python scripts/estudio/traje_tela.py
Deja scripts/estudio/datos/traje_tela.npz: cuerpo y mangas, `grande` (el de otro) y `justo` (a medida). 1 unidad = 1 m; el frente mira a -Y."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d.base import bpy, link, nueva_escena  # noqa: F401

SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'traje_tela.npz')
NU, NV, MU, MV = 150, 64, 36, 96
PI = math.pi


def catmull(P, n):
    P = np.array(P, float)
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    r = []
    for s in np.linspace(0, len(P) - 1 - 1e-6, n):
        i, t = int(s), s - int(s)
        a, b, c, d = Q[i:i + 4]
        r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(r)


def torso(alt, holgura, boton):
    """alt: z del ruedo. boton: z donde cierra. Filas de abajo hacia arriba; columnas desde el borde izquierdo del frente, por la espalda, al derecho."""
    perfil = catmull([(alt, 1.62 + holgura, 1.24 + holgura), ((alt + 3.0) / 2, 1.60 + holgura * .7, 1.22 + holgura * .7), (3.05, 1.80 + holgura * .5, 1.30 + holgura * .4), (3.36, 1.66 + holgura * .3, 1.16), (3.52, 1.18, .86), (3.60, .80, .62), (3.78, .72, .55)], NV)
    co = np.empty((NV, NU, 3))
    for j, (z, a, b) in enumerate(perfil):
        ab = max(0, min(1, (z - boton) / (3.6 - boton)))
        g = -.05 + .62 * ab ** .85 if z > boton else -.05 - .0 * z + max(0, (boton - z - .5)) * .10
        ang = np.linspace(g, 2 * PI - g, NU) - PI / 2
        n = 2 + 2.2 * max(0, min(1, (3.45 - z) / .4))
        c, s = np.cos(ang), np.sin(ang)
        r = (np.abs(c / a) ** n + np.abs(s / b) ** n) ** (-1 / n)
        co[j, :, 0], co[j, :, 1], co[j, :, 2] = r * c, r * s, z
        # el borde derecho monta sobre el izquierdo
        co[j, -14:, 1] -= .05 * np.linspace(0, 1, 14)
    return co


def manga(P, R, lado):
    c = catmull(P, MV)
    r = np.interp(np.linspace(0, 1, MV), np.linspace(0, 1, len(R)), R)
    t = np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    co = np.empty((MV, MU, 3))
    u = np.array([0, 1.0, 0])
    for j in range(MV):
        u = u - t[j] * (u @ t[j])
        u /= np.linalg.norm(u)
        w = np.cross(t[j], u)
        a = np.linspace(0, 2 * PI, MU, endpoint=False)
        co[j] = c[j] + r[j] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w)
    co[:, :, 0] *= lado
    return co


def objeto(sc, co, cerrado):
    nv, nu = co.shape[:2]
    m = nu if cerrado else nu - 1
    fs = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(m)]
    me = bpy.data.meshes.new('t')
    me.from_pydata([tuple(p) for p in co.reshape(-1, 3)], [], fs)
    return link(sc, bpy.data.objects.new('t', me))


def caja(sc, s, l):
    x, y, z = (v / 2 for v in s)
    vs = [(l[0] + a * x, l[1] + b * y, l[2] + c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    me = bpy.data.meshes.new('c')
    me.from_pydata(vs, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = link(sc, bpy.data.objects.new('c', me))
    o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer, o.collision.cloth_friction, o.collision.use_culling = .02, 10, False


def simular(co, cerrado, pin, cuadros, crece, presion=0, rigidez=6.0, grav=-9.8):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.gravity, sc.frame_start, sc.frame_end = (0, 0, grav), 1, cuadros
    caja(sc, (3.0, 2.3, 3.3), (0, 0, 1.65))
    caja(sc, (30, 30, .4), (0, 0, -.2))
    o = objeto(sc, co, cerrado)
    g = o.vertex_groups.new(name='pin')
    g.add([int(i) for i in pin], 1, 'REPLACE')
    m = o.modifiers.new('tela', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = 6, .35, 2.5
    s.tension_stiffness = s.compression_stiffness = 40
    s.shear_stiffness, s.bending_stiffness, s.bending_damping = 15, rigidez, 1.0
    s.vertex_group_mass = 'pin'
    s.shrink_min = -crece
    if presion:
        s.use_pressure, s.uniform_pressure_force = True, presion
    c = m.collision_settings
    c.collision_quality, c.distance_min, c.use_self_collision, c.self_distance_min = 2, .02, cerrado, .025
    m.point_cache.frame_start, m.point_cache.frame_end = 1, cuadros
    for f in range(1, cuadros + 1):
        sc.frame_set(f)
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    a = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', a)
    return a.reshape(co.shape)


def cuerpo(alt, holgura, boton, cuadros=45):
    co = torso(alt, holgura, boton)
    idx = np.arange(NV * NU).reshape(NV, NU)
    pin = list(idx[-5:].ravel())
    jb = int(np.argmin(np.abs(co[:, 0, 2] - boton)))
    for d in (0, -1):                                       # el botón: los dos bordes tomados
        pin += list(idx[jb + d, :4]) + list(idx[jb + d, -4:])
    r = simular(co, False, pin, cuadros, .035)
    print('cuerpo', alt, 'z', r[..., 2].min(), r[..., 2].max(), flush=True)
    return r


def par(P, R, cuadros, crece, presion, pin2=False, grav=-9.8):
    r = []
    for lado in (-1, 1):
        Q = [(x, y + (.12 if lado > 0 else 0) * i / len(P), z) for i, (x, y, z) in enumerate(P)]
        co = manga(Q, R, 1)
        idx = np.arange(MV * MU).reshape(MV, MU)
        pin = list(idx[:3].ravel()) + (list(idx[-3:].ravel()) if pin2 else [])
        s = simular(co, True, pin, cuadros, crece, presion, 4.0, grav)
        s[..., 0] *= lado
        r.append(s)
        print('manga', lado, s.reshape(-1, 3).min(0), s.reshape(-1, 3).max(0), flush=True)
    return r


if __name__ == '__main__':
    # cada pieza en su proceso (cg cj mg mj), después sin argumentos junta todo
    que = sys.argv[1] if len(sys.argv) > 1 else ''
    tmp = lambda k: f'/tmp/traje_{k}.npy'
    if que == 'cg':
        np.save(tmp('cg'), cuerpo(.42, .34, 1.45))
    elif que == 'cj':
        np.save(tmp('cj'), cuerpo(2.28, .06, 2.62))
    elif que in ('mg', 'mj'):
        r = par([(1.80, 0, 3.02), (2.25, -.05, 2.3), (2.45, -.25, 1.3), (2.6, -.9, .55), (2.75, -2.0, .46), (2.7, -3.2, .42), (2.3, -4.3, .42)], [.40, .48, .46, .42, .38], 45, .10, 2.2) if que == 'mg' else \
            par([(1.62, 0, 3.05), (2.05, -.05, 2.72), (2.35, -.2, 2.2), (2.1, -.75, 1.86), (1.68, -1.22, 1.72)], [.36, .36, .31, .26, .22], 30, .05, 1.2, True, -3)
        np.save(tmp(que + '0'), r[0])
        np.save(tmp(que + '1'), r[1])
    else:
        np.savez_compressed(SALIDA, **{k: np.load(tmp(k)).astype(np.float16) for k in ('cg', 'cj', 'mg0', 'mg1', 'mj0', 'mj1')})
        print(os.path.getsize(SALIDA))
