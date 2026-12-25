"""Fondo de la historia del 27/12: el gato de papel durmiendo la siesta en la cornisa (set de direccion.py).
  /opt/bpyenv/bin/python scripts/estudio/gato_siesta.py SALIDA.png [ancho alto muestras]"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from direccion import VX, armar, bpy, disco, encuadrar, grupo, lam, math, np, papel_mat, setup_render  # noqa: E402

sal, w, h, n = sys.argv[1], *(int(a) for a in (sys.argv[2:5] or ('1080', '1920', '48')))
sc, pose, cam_en = armar()
pose(18.6, 223)
cam_en(18.6, 223)
for o in sc.objects:
    if o.name.startswith(('gato', 'otro', 'nube', 'hilo', 'chapa', 'clavo')) or (o.parent and o.parent.name.startswith(('gato', 'nube', 'chapa', 'clavo'))):
        o.hide_render = True
        for c in o.children_recursive:
            c.hide_render = True
for o in sc.objects:                                          # sin árboles detrás del texto
    if o.name.startswith('arbol') and o.location.y > 1:
        for c in o.children_recursive:
            c.hide_render = True
C = {k: papel_mat('g_' + k, v) for k, v in dict(pelo='#E8893A', raya='#C5642A', claro='#FFF1D6', nariz='#D9607A', linea='#3B2F4A').items()}
g = grupo(sc, 'siesta', (VX - 0.42, -0.045, 1.362))


def capa(p, c, y, esp=0.010):
    lam(sc, p, C[c], esp, loc=(0, y, 0), padre=g)


def curva(pts, k=10):
    """Contorno suave que pasa por los puntos (Catmull-Rom cerrado)."""
    P, r = np.array(pts, float), []
    for i in range(len(P)):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for t in np.linspace(0, 1, k, endpoint=False):
            r.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return r


# cola que cuelga, cuerpo enroscado, muslo, cabeza apoyada en las patas
capa(curva([(-0.235, 0.05), (-0.19, 0.055), (-0.185, -0.03), (-0.20, -0.12), (-0.165, -0.165), (-0.185, -0.20), (-0.235, -0.17), (-0.25, -0.08)]), 'raya', -0.030)
capa(curva([(-0.25, 0.0), (0.12, 0.0), (0.18, 0.05), (0.13, 0.13), (0.02, 0.185), (-0.12, 0.19), (-0.22, 0.135), (-0.265, 0.06)]), 'pelo', 0.0, 0.014)
for x, z, a in ((-0.15, 0.150, 0.25), (-0.085, 0.158, 0.08), (-0.02, 0.152, -0.12), (0.045, 0.132, -0.3)):
    p = [(-0.013, 0.036), (0.013, 0.036), (0.004, -0.045), (-0.004, -0.045)]
    capa([(x + u * math.cos(a) - v * math.sin(a), z + u * math.sin(a) + v * math.cos(a)) for u, v in p], 'raya', -0.010, 0.005)
capa(curva([(-0.245, 0.0), (-0.07, 0.0), (-0.065, 0.05), (-0.11, 0.105), (-0.18, 0.108), (-0.24, 0.06)]), 'pelo', -0.018)
capa(curva([(-0.13, 0.0), (0.0, 0.0), (0.012, 0.016), (0.0, 0.034), (-0.12, 0.034)], 6), 'claro', -0.028)
capa(curva([(0.05, 0.0), (0.245, 0.0), (0.262, 0.018), (0.245, 0.038), (0.06, 0.040)], 6), 'claro', -0.020)
for s in (-1, 1):
    x = 0.145 + s * 0.058
    capa([(x - 0.036, 0.120), (x + 0.036, 0.120), (x + s * 0.014, 0.192)], 'pelo', -0.026)
    capa([(x - 0.018, 0.128), (x + 0.018, 0.128), (x + s * 0.010, 0.170)], 'nariz', -0.034, 0.004)
capa(curva([(0.145, 0.018), (0.215, 0.030), (0.248, 0.080), (0.215, 0.135), (0.145, 0.150), (0.075, 0.135), (0.042, 0.080), (0.075, 0.030)]), 'pelo', -0.038, 0.012)
for u in (-0.026, 0, 0.026):
    capa([(0.145 + u - 0.006, 0.148 - abs(u) * 0.3), (0.145 + u + 0.006, 0.148 - abs(u) * 0.3), (0.145 + u * 0.8, 0.112)], 'raya', -0.046, 0.004)
capa(curva([(0.145, 0.026), (0.180, 0.034), (0.186, 0.056), (0.145, 0.068), (0.104, 0.056), (0.110, 0.034)]), 'claro', -0.046, 0.005)
capa([(0.134, 0.068), (0.156, 0.068), (0.145, 0.054)], 'nariz', -0.052, 0.005)
for s in (-1, 1):                                            # ojos cerrados y bigotes
    a = np.linspace(math.pi * 1.1, math.pi * 1.9, 9)
    capa([(0.145 + s * 0.046 + 0.021 * math.cos(q), 0.096 + 0.016 * math.sin(q)) for q in a] + [(0.145 + s * 0.046 + 0.015 * math.cos(q), 0.098 + 0.011 * math.sin(q)) for q in a[::-1]], 'linea', -0.047, 0.004)
    for d in (-0.012, 0.006):
        capa([(0.145 + s * 0.040, 0.050 + d * 0.4), (0.145 + s * 0.130, 0.050 + d * 1.8), (0.145 + s * 0.040, 0.0535 + d * 0.4)], 'claro', -0.050, 0.002)
cam = sc.camera
encuadrar(cam, (VX - 0.26, -2.15, 1.50), (VX - 0.40, 0, 1.60), lens=54, fstop=2.6, foco=(VX - 0.3, -0.05, 1.45))
setup_render(sc, w, h, n, 12, look='AgX - Punchy')
sc.view_settings.exposure = 1.0
sc.render.filepath = os.path.abspath(sal)
bpy.ops.render.render(write_still=True, scene=sc.name)
