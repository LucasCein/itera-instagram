"""
«El plato que se enfría» — Detrás del mostrador. Concepto: src/estudio/plato/CONCEPTO.md.

  Antes (una vez): plato_tela.py (ya está en datos/) y public/estudio/plato/calle.jpg (Pexels 32784079)
  /opt/bpyenv/bin/python scripts/estudio/plato.py --out public/estudio/plato/frames --w 810 --h 1440 --samples 20
1 unidad = 10 cm. El mostrador está en z = 0; se mira hacia la puerta (+y). Tiempos: src/estudio/plato/tiempos.json.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, lerp, eio, eout, p01, srgb, link, nueva_escena, aim, ROOT
from zapatos_mat import cuero, tubo_np

FPS = 24
Q = json.load(open(os.path.join(ROOT, 'src/estudio/plato/tiempos.json')))
TOTAL = round(Q['dur'] * FPS)
TEX = os.path.join(ROOT, 'public/estudio/plato')
TELA = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'plato_tela.npz'))
PUERTA = (0.6, 25.0)
PISO = -9.5


# ---------------------------------------------------------------- ruido para la comida
def _hash(i, j, s):
    n = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
    return n - np.floor(n)


def ruido(x, y, s=0):
    i, j = np.floor(x), np.floor(y)
    f, g = x - i, y - j
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (_hash(i, j, s) * (1 - f) + _hash(i + 1, j, s) * f) * (1 - g) + (_hash(i, j + 1, s) * (1 - f) + _hash(i + 1, j + 1, s) * f) * g


def fbm(x, y, s=0, o=4):
    return sum(ruido(x * 2 ** k, y * 2 ** k, s + k) / 2 ** k for k in range(o)) / (2 - 2 ** (1 - o))


def grumos(x, y, esc, s=0):
    """Celdas (pan rallado): 1 en el centro de cada grumo, 0 en el borde."""
    x, y = x * esc, y * esc
    i0, j0 = np.floor(x), np.floor(y)
    d = np.full(x.shape, 9.0)
    al = np.zeros(x.shape)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i, j = i0 + a, j0 + b
            q = np.hypot(i + _hash(i, j, s) - x, j + _hash(i, j, s + 9) - y)
            al = np.where(q < d, _hash(i, j, s + 5), al)
            d = np.minimum(d, q)
    return np.clip(1 - d / 0.75, 0, 1) * (0.35 + 0.65 * al), al


def malla_polar(sc, nombre, P, C, mat, n):
    me = bpy.data.meshes.new(nombre)
    m = len(P) // n
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(m - 1) for a in range(n)]
    me.from_pydata([tuple(p) for p in P], [], [f[::-1] for f in fs])
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def mat_comida(nombre, rough=0.5, sss=0.25, radio=(0.10, 0.05, 0.02), coat=0.0, bump=0.0, esc=60):
    m = principled(nombre, '#FFFFFF', rough=rough, coat=coat)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    a = nt.nodes.new('ShaderNodeVertexColor')
    a.layer_name = 'col'
    nt.links.new(a.outputs[0], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Radius'].default_value, b.inputs['Subsurface Scale'].default_value = sss, radio, 1.0
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = esc, 6
        c = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(c.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.02
        nt.links.new(n.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m


def col(h):
    return np.array(srgb(h)[:3])


def mezcla(a, b, k):
    k = np.clip(k, 0, 1)[..., None]
    return a * (1 - k) + b * k


def milanesa(sc, nombre, cortes=(), fria=False, apoyo=(-.10, -.40, math.radians(11))):
    """Milanesa: contorno irregular, pan rallado en grumos, zonas más doradas y el borde quebrado. `cortes`: (ángulo, distancia) del cuchillo."""
    n, m = 1000, 290
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    R = 1 / np.sqrt((np.cos(th) / 1.30) ** 2 + (np.sin(th) / 0.80) ** 2)
    R *= 1 + 0.06 * np.sin(2 * th + 1) + 0.06 * np.sin(3 * th + 2.2) + 0.025 * np.sin(5 * th) + 0.03 * (fbm(np.cos(th) * 4 + 9, np.sin(th) * 4 + 9, 3) - .5) + 0.05 * (fbm(np.cos(th) * 16 + 9, np.sin(th) * 16 + 9, 7) - .5)
    corte = np.zeros(n, bool)
    for a, d in cortes:
        c = np.cos(th - a)
        L = np.where(c > 0.05, d / np.maximum(c, 0.05), 99)
        L = L * (1 + 0.012 * np.sin(th * 60))
        corte |= L < R
        R = np.minimum(R, L)
    s = np.r_[np.linspace(0.001, 0.9, 200), np.linspace(0.9, 1, m - 200 - 24 + 1)[1:], np.ones(24)]
    pared = np.r_[np.zeros(m - 24), np.linspace(0, 1, 24)]
    S, TH = np.meshgrid(s, th, indexing='ij')
    RR = S * R[None]
    X, Y = RR * np.cos(TH), RR * np.sin(TH)
    g1, al = grumos(X + 5, Y + 5, 24, 1)
    g2, al2 = grumos(X + 3, Y + 8, 52, 4)
    ond = fbm(X * 1.7 + 4, Y * 1.7 + 4, 11, 3)
    canto = np.where(corte[None], 1.0, np.clip(1 - np.clip((S - 0.80) / 0.20, 0, 1) ** 2.6, 0, 1) ** 0.5)
    alto = 0.115 + 0.09 * (ond - .5)
    top = alto * (0.42 + 0.58 * canto) + 0.022 * g1 + 0.013 * g2
    W = pared[:, None]
    Z = top * (1 - W)
    gw, aw = grumos(TH * 22, W * 2.6 + 3, 1.0, 13)
    abul = np.where(corte[None], 0.0, 0.03 * np.sin(np.pi * np.clip(W, 0, 1)) + 0.030 * gw * np.sin(np.pi * np.clip(W * .9 + .1, 0, 1)) * (W > 0))
    g1, al = np.where(W > 0, gw, g1), np.where(W > 0, aw, al)
    X, Y = X + abul * np.cos(TH), Y + abul * np.sin(TH)
    if apoyo:                                                                  # se acomoda a la curva del plato y cuelga apenas del borde
        d = np.hypot(X * math.cos(apoyo[2]) - Y * math.sin(apoyo[2]) + apoyo[0], X * math.sin(apoyo[2]) + Y * math.cos(apoyo[2]) + apoyo[1])
        Z = Z + np.interp(d, [0, .8, .92, 1.02, 1.40, 1.48, 1.7], [.078, .078, .10, .16, .245, .262, .235])
    dor = fbm(X * 2.2 + 20, Y * 2.2 + 20, 21, 4)
    base = mezcla(col('#D0842A'), col('#93480F'), (dor - .42) * 3.2)
    base = mezcla(base, col('#E3AE5C'), (g1 * 0.9 + al * .25 - .30) * 0.95)
    base = mezcla(base, col('#4E230A'), ((1 - g1) * 0.55 + (S > .9) * (S - .9) * 1.5 + (al2 > .93) * .5 - .28) * 0.9)
    if fria:
        base = base * 0.78 + col('#5C3A1E') * 0.12
    carne = mezcla(np.broadcast_to(col('#D9BFA6'), base.shape), col('#A9836A'), fbm(TH * 14, W * 3 + 2, 31))
    capa = np.where((W > 0.16) & (W < 0.86), 1.0, 0.0) * corte[None]
    base = mezcla(base, carne, capa)
    o = malla_polar(sc, nombre, np.stack([X, Y, Z], -1).reshape(-1, 3), base.reshape(-1, 3), MAT['mila'], n)
    # miguitas sueltas arriba
    r = np.random.default_rng(3)
    vs, fs, cs = [], [], []
    ico = np.array([(0, 0, 1), (.94, 0, -.33), (-.47, .82, -.33), (-.47, -.82, -.33), (.5, .5, .6), (-.6, .2, .7)])
    ca = [(0, 1, 4), (0, 4, 2), (0, 5, 3), (0, 2, 5), (0, 3, 1), (1, 3, 2), (1, 2, 4), (2, 3, 5)]
    for _ in range(1500):
        a, q = r.integers(0, n), r.uniform(0.05, 0.985) ** 0.6
        k = np.searchsorted(s[:m - 24], q)
        k = min(k, m - 26)
        p = np.array([X[k, a], Y[k, a], Z[k, a]])
        e = r.uniform(0.005, 0.013)
        i = len(vs)
        M = np.linalg.qr(r.normal(size=(3, 3)))[0]
        vs += [tuple(p + M @ (w * e * r.uniform(.6, 1.3)) + [0, 0, e * .1]) for w in ico]
        cs += [mezcla(col('#E0A550'), col('#7C3E12'), np.array(r.uniform(0, 1)))] * 6
        fs += [tuple(i + j for j in f) for f in ca]
    me = bpy.data.meshes.new('migas')
    me.from_pydata(vs, [], fs)
    at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[np.array(cs), np.ones(len(cs))].astype(np.float32).ravel())
    me.materials.append(MAT['mila'])
    mi = link(sc, bpy.data.objects.new('migas', me))
    mi.parent = o
    return o


def pure(sc, nombre, comido=0.0):
    """Puré: montañita con surcos de tenedor en espiral, manteca que se derrite y pimienta."""
    n, m = 420, 190
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    R = 0.74 * (1 + 0.07 * np.sin(2 * th + .5) + 0.05 * np.sin(5 * th + 1) + 0.05 * (fbm(np.cos(th) * 3 + 9, np.sin(th) * 3 + 9, 5) - .5))
    s = np.linspace(0.001, 1, m)
    S, TH = np.meshgrid(s, th, indexing='ij')
    X, Y = S * R * np.cos(TH), S * R * np.sin(TH)
    dom = np.clip(1 - S ** 2.3, 0, 1) ** 0.62
    esp = 0.5 + 0.5 * np.cos(2 * np.pi * (S * 4.6 - TH / (2 * np.pi)))
    Z = dom * 0.50 + 0.050 * esp ** 1.6 * np.clip(dom * 2, 0, 1) + 0.05 * (fbm(X * 3 + 2, Y * 3 + 2, 41) - .5) * dom + 0.02 * (fbm(X * 11, Y * 11, 47) - .5) * dom
    hoyo = np.exp(-((X + .02) ** 2 + (Y + .06) ** 2) / 0.028)
    Z -= 0.13 * hoyo
    if comido:
        k = np.clip((X * -.5 - Y * .86 + 0.55 - (1 - comido) * .9) * 7, 0, 1)
        Z = Z * (1 - k) + np.minimum(Z, 0.035 + 0.03 * fbm(X * 9, Y * 9, 3)) * k
    c = mezcla(np.broadcast_to(col('#F3D98C'), X.shape + (3,)), col('#E2BC5E'), 1 - esp * .7 - dom * .5)
    c = mezcla(c, col('#F2B52C'), hoyo * 1.1)
    p, _ = grumos(X + 2, Y + 2, 13, 51)
    c = mezcla(c, col('#2E2013'), (p - .86) * 14)
    return malla_polar(sc, nombre, np.stack([X, Y, Z], -1).reshape(-1, 3), c.reshape(-1, 3), MAT['pure'], n)


def limon(sc):
    """Medio limón con la cara cortada hacia arriba: gajos, membranas y cáscara."""
    n, m1, m2 = 360, 80, 60
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    R = 0.34
    s = np.linspace(0.001, 1, m1)
    S, TH = np.meshgrid(s, th, indexing='ij')
    gaj = np.abs(((TH / (2 * np.pi) * 9) % 1) - .5) * 2                            # 1 en la membrana
    memb = np.clip((gaj - (1 - 0.075 / np.maximum(S, .12))) * 14, 0, 1)
    memb = np.maximum(memb, np.maximum(np.clip((S - .845) * 40, 0, 1), np.clip((.12 - S) * 30, 0, 1)))
    vesi = fbm(TH * 26, S * 3, 61, 2)
    c = mezcla(mezcla(np.broadcast_to(col('#EFCB3A'), S.shape + (3,)), col('#D9A31C'), vesi), col('#F6EFD2'), memb)
    c = mezcla(c, col('#EDC21F'), np.clip((S - .955) * 50, 0, 1))
    X, Y, Z = S * R * np.cos(TH), S * R * np.sin(TH), 0.010 * memb + 0.010 * vesi * (1 - memb) - 0.02 * np.clip((S - .97) * 33, 0, 1)
    f = np.linspace(0, 1, m2)[1:]
    F, TH2 = np.meshgrid(f, th, indexing='ij')
    pf = np.cos(F * np.pi / 2) ** 0.85
    poro = 0.006 * grumos(TH2 * 8, F * 9, 3, 71)[0]
    X2, Y2, Z2 = (R * pf + poro) * np.cos(TH2), (R * pf + poro) * np.sin(TH2), -0.02 - 0.42 * F ** 1.1
    c2 = np.broadcast_to(col('#E9BE1C'), X2.shape + (3,))
    P = np.r_[np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([X2, Y2, Z2], -1).reshape(-1, 3)]
    return malla_polar(sc, 'limon', P, np.r_[c.reshape(-1, 3), c2.reshape(-1, 3)], MAT['limon'], n)


def torno(sc, nombre, perfil, mat, n=128, sub=2):
    P = np.array(perfil, float)
    vs = [(r * math.cos(2 * math.pi * a / n), r * math.sin(2 * math.pi * a / n), z) for r, z in P for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(P) - 1) for a in range(n)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    if sub:
        s = o.modifiers.new('sub', 'SUBSURF')
        s.levels = s.render_levels = sub
    return o


def cinta_sup(sc, nombre, eje, anchos, grosor, mat):
    """Cubierto: una lámina que sigue un eje (x, z) con ancho variable; grosor con cantos redondeados."""
    n = len(eje)
    cruz = [(-1, 0), (-.8, .5), (0, .72), (.8, .5), (1, 0), (.8, -.5), (0, -.72), (-.8, -.5)]
    vs = [(x, w * a, z + grosor * b) for (x, z), w in zip(eje, anchos) for a, b in cruz]
    k = len(cruz)
    fs = [(i * k + a, i * k + (a + 1) % k, (i + 1) * k + (a + 1) % k, (i + 1) * k + a) for i in range(n - 1) for a in range(k)] + [tuple(range(k))[::-1], tuple((n - 1) * k + a for a in range(k))]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = 2
    return o


def tenedor(sc):
    e = link(sc, bpy.data.objects.new('tenedor', None))
    x = np.linspace(0, 1.35, 16)
    a = cinta_sup(sc, 'mango', [(q, 0.05 + .05 * math.sin(q * 2.2)) for q in x], [0.085 - 0.045 * min(1, q / .9) for q in x], 0.022, MAT['acero'])
    b = cinta_sup(sc, 'palma', [(1.33, .062), (1.40, .055), (1.48, .04), (1.60, .03), (1.68, .03)], [0.038, .075, .125, .14, .135], 0.020, MAT['acero'])
    a.parent = b.parent = e
    for i in range(4):
        y = (i - 1.5) * 0.077
        d = cinta_sup(sc, 'diente', [(1.62, .03), (1.75, .03), (1.90, .045), (2.02, .075), (2.08, .10)], [.027, .026, .023, .017, .008], 0.017, MAT['acero'])
        d.parent, d.location.y = e, y
    return e


def cuchillo(sc):
    e = link(sc, bpy.data.objects.new('cuchillo', None))
    a = cinta_sup(sc, 'mango', [(q, .05) for q in np.linspace(0, 1.0, 10)], [.07, .085, .085, .08, .075, .072, .07, .07, .072, .07], 0.045, MAT['mango'])
    b = cinta_sup(sc, 'hoja', [(q, .05) for q in np.linspace(.98, 2.2, 12)], [.06, .085, .09, .092, .094, .094, .094, .092, .085, .07, .045, .01], 0.012, MAT['acero'])
    a.parent = b.parent = e
    return e


def caja(sc, w, d, h, x, y, z, rot, n):
    e = link(sc, bpy.data.objects.new('caja', None))
    c = MAT['carton']
    for o in (box(sc, 'cuerpo', (w, d, h), (0, 0, h / 2), c, 0.035), box(sc, 'solapa', (w - .02, d / 2 - .012, .03), (0, d / 4 + .004, h + .012), c, .008), box(sc, 'solapa', (w - .02, d / 2 - .012, .03), (0, -d / 4 - .004, h + .012), c, .008),
              box(sc, 'cinta', (w + .012, .42, .012), (0, 0, h + .032), MAT['cinta'], .003), box(sc, 'cinta', (.012, .42, h * .4), (w / 2 + .004, 0, h * .82), MAT['cinta'], .003), box(sc, 'cinta', (.012, .42, h * .4), (-w / 2 - .004, 0, h * .82), MAT['cinta'], .003),
              box(sc, 'rotulo', (w * .42, .006, h * .46), (-w * .18, -d / 2 - .003, h * .52), MAT['papel'], 0)):
        o.parent = e
    for i in range(4):
        b = box(sc, 'renglon', (w * (.30 - .05 * (i % 3)), .004, .035), (-w * .18, -d / 2 - .008, h * .66 - i * .09 * h), MAT['tinta'], 0)
        b.parent = e
    e.location, e.rotation_euler = (x, y, z), (0, 0, math.radians(rot))
    return e


_encuadrar = encuadrar


def encuadrar(cam, pos, objetivo, fstop=3.0, **kw):                             # noqa: F811
    """La escena está a escala 10:1, así que el diafragma también: sin esto el fondo sale nítido."""
    _encuadrar(cam, pos, objetivo, fstop=fstop / 5, **kw)


def cuadrille():
    """Repasador a cuadros: trama en relieve y rayas rojas cruzadas por UV."""
    m = principled('repasador', '#F3EEE2', rough=0.95)
    nt = m.node_tree
    b, N, L = nt.nodes['Principled BSDF'], nt.nodes.new, nt.links.new
    uv = N('ShaderNodeUVMap')
    sep = N('ShaderNodeSeparateXYZ')
    L(uv.outputs[0], sep.inputs[0])

    def mt(op, a, c=None):
        q = N('ShaderNodeMath')
        q.operation = op
        for i, v in enumerate((a, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            else:
                L(v, q.inputs[i])
        return q.outputs[0]

    def rayas(o, k):
        f = mt('FRACT', mt('MULTIPLY', o, k))
        g = mt('GREATER_THAN', f, 0.52)
        fina = mt('MULTIPLY', mt('GREATER_THAN', f, 0.22), mt('LESS_THAN', f, 0.27))
        return mt('MAXIMUM', g, fina)
    a, c = rayas(sep.outputs[0], 9), rayas(sep.outputs[1], 7)
    s = mt('MULTIPLY', mt('ADD', a, c), 0.5)
    r = N('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = srgb('#F4EFE4'), srgb('#A81F22')
    e = r.color_ramp.elements.new(0.5)
    e.color = srgb('#D77A70')
    L(s, r.inputs[0])
    L(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Sheen Weight'].default_value = 0.35
    alt = None
    for i, k in ((0, 330), (1, 260)):
        w = mt('ABSOLUTE', mt('SINE', mt('MULTIPLY', sep.outputs[i], k * 3.1416)))
        alt = w if alt is None else mt('MAXIMUM', alt, w)
    bp = N('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.5, 0.012
    L(alt, bp.inputs['Height'])
    L(bp.outputs[0], b.inputs['Normal'])
    return m


def tela(sc):
    nx, ny = int(TELA['nx']), int(TELA['ny'])
    fs = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    me = bpy.data.meshes.new('repasador')
    me.from_pydata([tuple(map(float, c)) for c in TELA['cae'][-1]], [], fs)
    l = me.uv_layers.new(name='uv')
    for q in me.loops:
        l.data[q.index].uv = ((q.vertex_index % nx) / (nx - 1), (q.vertex_index // nx) / (ny - 1))
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(cuadrille())
    o = link(sc, bpy.data.objects.new('repasador', me))
    s = o.modifiers.new('s', 'SOLIDIFY')
    s.thickness = 0.022
    s = o.modifiers.new('ss', 'SUBSURF')
    s.levels = s.render_levels = 1

    def poner(cual, k):
        F = TELA[cual].astype(np.float32)
        x = min(max(k, 0), len(F) - 1.001)
        i = int(x)
        co = F[i] * (1 - (x - i)) + F[i + 1] * (x - i)
        me.vertices.foreach_set('co', co.ravel())
        me.update()
    return o, poner


MAT = {}


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('mostrador')
    cam, _ = camara(sc)
    MAT.update(mila=mat_comida('mila', 0.55, 0.12, (.08, .03, .01), coat=0.12), pure=mat_comida('pure', 0.42, 0.35, (.16, .11, .04), coat=0.15, bump=0.12, esc=26),
               limon=mat_comida('limon', 0.28, 0.3, (.14, .10, .02), coat=0.4, bump=0.05), acero=metal('acero', '#C9CBD0', 0.2), mango=cuero('mango', '#2A1A12', '#4B3020', 0.4, grano=40, relieve=.03),
               carton=cuero('carton', '#B98A58', '#A5774A', 0.85, grano=160, relieve=0.04, ondas=0.10), cinta=principled('cinta', '#C79B5C', rough=0.2, coat=0.6), papel=principled('papel', '#F5F2EA', rough=0.8), tinta=principled('tinta', '#26222C', rough=0.7))
    # mostrador de madera lustrada, con canto
    mad = madera('mostrador', '#A56B3C', '#6E3F20', 1.35, 0.34)
    mad.node_tree.nodes['Mapping'].inputs['Rotation'].default_value = (0, 0, math.pi / 2)
    top = box(sc, 'mostrador', (26, 6.4, 0.5), (0, 0.4, -0.25), mad, 0.09)
    fre = cuero('frente', '#2F5A4C', '#3C6B5B', .45, grano=50, relieve=.02, ondas=.08, coat=.2)      # frente pintado con tablas
    for i in range(27):
        box(sc, 'tabla', (.96, .2, 9), (-13 + i, -2.55, -5.0), fre, .05)
    box(sc, 'canto', (26.1, .16, .54), (0, -2.84, -.26), cuero('canto', '#7A4526', '#93582F', .38, grano=70, relieve=.02, ondas=.05, coat=.35), .05)
    # local: piso, paredes, estantes y puerta de vidrio a la calle
    box(sc, 'piso', (60, 60, 0.2), (0, 18, PISO - .1), ceramica('piso', '#B9A792', 0.35, 0.2, 3), 0)
    muro = yeso('muro', '#C9D3C4', 6, 0.15)
    px, py = PUERTA
    box(sc, 'muro', (20, .8, 34), (px - 14.6, py, 6), muro, 0)
    box(sc, 'muro', (20, .8, 34), (px + 14.6, py, 6), muro, 0)
    box(sc, 'dintel', (9.4, .8, 13), (px, py, PISO + 21 + 6.5), muro, 0)
    for q in (-1, 1):
        box(sc, 'lateral', (.8, 40, 34), (px + q * 24, py - 18, 6), muro, 0).visible_shadow = False
    marco = principled('marco', '#23453C', rough=0.4, coat=0.3)
    for s in (-1, 1):
        box(sc, 'jamba', (.55, 1.1, 21), (px + s * 4.5, py - .1, PISO + 10.5), marco, .05)
    box(sc, 'cabezal', (9.6, 1.1, .6), (px, py - .1, PISO + 21), marco, .05)
    hoja = link(sc, bpy.data.objects.new('hoja', None))
    hoja.location = (px - 4.2, py - .2, PISO)
    vid = vidrio('vidrio')
    for o in (box(sc, 'v', (6.9, .1, 17.6), (4.2, 0, 11), vid, 0), box(sc, 'h', (.8, .34, 20.6), (.45, 0, 10.4), marco, .05), box(sc, 'h', (.8, .34, 20.6), (7.95, 0, 10.4), marco, .05),
              box(sc, 'h', (7.2, .34, 1.7), (4.2, 0, 1.0), marco, .05), box(sc, 'h', (7.2, .34, .8), (4.2, 0, 20.2), marco, .05), box(sc, 'cartel', (3.0, .06, 1.7), (4.2, -.12, 14), principled('cart', '#B8322B', rough=.4, coat=.4), .05),
              box(sc, 'manija', (.18, .5, 2.6), (7.4, -.4, 10), metal('br', '#C09A50', .25), .06)):
        o.parent = hoja
    tx = link(sc, text_obj('tire', 'TIRE', 1.0, .01, principled('blanco', '#FFF6E6', rough=.5), '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'))
    tx.parent, tx.location, tx.rotation_euler = hoja, (4.2, -.17, 13.98), (math.pi / 2, 0, 0)
    calle = image_mat('calle', f'{TEX}/calle.jpg', emit=1.0, rough=1)[0]
    pc = plano_foto('calle', calle, 30, 45, (px + 2.5, py + 10, 12.5), (math.pi / 2, 0, 0))
    pc.visible_shadow = False
    # estantería con mercadería al costado (queda fuera de foco)
    r = random.Random(8)
    est = madera('est', '#8A5A34', '#5E3A20', 2, .5)
    tonos = [principled(f't{i}', c, rough=.45, coat=.25) for i, c in enumerate(('#C8452F', '#E3B23C', '#2E6E63', '#EADFC8', '#7B4FC9', '#D9793A', '#40629A', '#8FAF5A'))]
    for lado in (-1, 1):
        for z in range(6):
            zz = PISO + 3 + z * 3.3
            box(sc, 'estante', (9.5, 1.9, .22), (px + lado * 10.6, py - 1.4, zz), est, .03)
            x = -4.4
            while x < 4.3:
                w = r.uniform(.45, 1.0)
                h = r.uniform(1.1, 2.5)
                et = MAT['papel'] if r.random() < .6 else r.choice(tonos)
                if r.random() < .5:
                    box(sc, 'et', (w * .8, .02, h * r.uniform(.2, .45)), (px + lado * 10.6 + x + w / 2, py - 2.07, zz + h * r.uniform(.4, .65) + .11), et, 0)
                    box(sc, 'prod', (w, 1.1, h), (px + lado * 10.6 + x + w / 2, py - 1.5, zz + h / 2 + .11), r.choice(tonos), .06)
                else:
                    cyl('et', w / 2 + .012, h * .42, (px + lado * 10.6 + x + w / 2, py - 1.5, zz + h * .4 + .11), et, 24)
                    cyl('lata', w / 2, h * .8, (px + lado * 10.6 + x + w / 2, py - 1.5, zz + h * .4 + .11), r.choice(tonos), 24, .05)
                x += w + r.uniform(.05, .3)
    # campanita de la puerta: resorte y campana de bronce
    br = metal('bronce', '#C79A45', 0.18)
    camp = link(sc, bpy.data.objects.new('campana', None))
    camp.location = (px + 1.2, py - 1.5, PISO + 20.0)
    c = torno(sc, 'campana', [(.02, .0), (.13, -.02), (.24, -.10), (.30, -.28), (.34, -.50), (.44, -.70), (.50, -.76), (.485, -.78), (.40, -.71), (.31, -.50), (.27, -.28), (.2, -.12), (.02, -.05)], br)
    ba = torno(sc, 'badajo', [(.012, -.05), (.012, -.55), (.05, -.60), (.10, -.70), (.09, -.80), (.02, -.84)], metal('hierro', '#4A4650', .4), 32)
    argolla = torno(sc, 'perno', [(.02, .16), (.05, .14), (.05, .02), (.1, 0), (.02, -.01)], br, 32)
    for o in (c, ba, argolla):
        o.parent = camp
    brazo = [(px + 1.2, py - .5, PISO + 20.9)] + [(px + 1.2 + .1 * math.cos(a), py - .55 - a * .012, PISO + 20.9 + .1 * math.sin(a)) for a in np.arange(0, 38, .5)] + [(px + 1.2, py - 1.35, PISO + 20.62), (px + 1.2, py - 1.5, PISO + 20.14)]
    tubo_np('brazo', sc, [brazo], .028, br, res=3)
    move_loose_objects(sc)
    # plato
    loza = cuero('loza', '#F1EEE6', '#E6E1D6', 0.12, grano=30, relieve=0.0, ondas=0.012, coat=0.8)
    P = link(sc, bpy.data.objects.new('plato', None))
    a = torno(sc, 'plato', [(0, .07), (.80, .07), (.92, .09), (1.02, .15), (1.40, .235), (1.47, .25), (1.485, .238), (1.46, .22), (1.04, .10), (.90, .02), (.86, .0), (.78, .0), (.76, .03), (0, .03)], loza, 160)
    b1 = torno(sc, 'filete', [(1.30, .2165), (1.33, .2225), (1.36, .2285)], principled('verde', '#1F6B52', rough=.15, coat=.8), 160, 1)
    b2 = torno(sc, 'filete', [(1.245, .2055), (1.262, .209)], principled('verde2', '#1F6B52', rough=.15, coat=.8), 160, 1)
    for q in (b1, b2):
        q.location.z = .006
    for o in (a, b1, b2):
        o.parent = P
    ent = milanesa(sc, 'mila')
    cor = milanesa(sc, 'mila_cortada', ((math.radians(200), .62),), True)
    med = milanesa(sc, 'mila_media', ((math.radians(188), .05), (math.radians(262), .42)))
    bocado = milanesa(sc, 'bocado', ((0, .13), (math.pi, .13), (math.pi / 2, .16), (-math.pi / 2, .15)), True, None)
    for o in (ent, cor, med):
        o.location, o.rotation_euler = (-.10, -.40, 0), (0, 0, math.radians(11))
        o.parent = P
    pu, pum = pure(sc, 'pure'), pure(sc, 'pure_medio', .62)
    for o in (pu, pum):
        o.location, o.parent = (.42, .62, .085), P
    li = limon(sc)
    li.location, li.rotation_euler, li.parent = (-.68, .66, .43), (math.radians(33), math.radians(-14), .4), P
    # perejil picado sobre el puré
    r2 = np.random.default_rng(12)
    vs, fs = [], []
    for _ in range(90):
        an, d = r2.uniform(0, 6.28), .52 * math.sqrt(r2.random())
        p = np.array([.42 + d * math.cos(an), .62 + d * math.sin(an), .085 + .58 * max(0, 1 - (d / .74) ** 2.3) ** .62 + .004])
        g, e = r2.uniform(0, 6.28), r2.uniform(.015, .035)
        u, v = np.array([math.cos(g), math.sin(g), r2.uniform(-.3, .5)]), np.array([-math.sin(g), math.cos(g), r2.uniform(-.3, .5)])
        i = len(vs)
        vs += [tuple(p + e * (u * x + v * y)) for x, y in ((-1, 0), (-.2, .5), (.3, .2), (1, .4), (.5, -.3), (-.3, -.5))]
        fs.append(tuple(range(i, i + 6)))
    me = bpy.data.meshes.new('perejil')
    me.from_pydata(vs, [], fs)
    me.materials.append(principled('perejil', '#3E7A25', rough=.5))
    pe = link(sc, bpy.data.objects.new('perejil', me))
    pe.parent = P
    # migas y rastros del plato vacío
    r3 = np.random.default_rng(6)
    vs, fs = [], []
    for _ in range(170):
        an, d = r3.uniform(0, 6.28), 1.0 * math.sqrt(r3.random())
        p = np.array([d * math.cos(an) - .1, d * math.sin(an) * .8 - .2, .075 if d < .8 else .10])
        e = r3.uniform(.008, .03)
        i = len(vs)
        vs += [tuple(p + e * np.array(q) * r3.uniform(.7, 1.3)) for q in ((1, 0, 0), (-.5, .8, 0), (-.5, -.8, 0), (0, 0, 1.1))]
        fs += [(i, i + 1, i + 3), (i + 1, i + 2, i + 3), (i + 2, i, i + 3)]
    me = bpy.data.meshes.new('restos')
    me.from_pydata(vs, [], fs)
    me.materials.append(principled('miga', '#A9641F', rough=.6))
    rest = link(sc, bpy.data.objects.new('restos', me))
    rest.parent = P
    te, cu = tenedor(sc), cuchillo(sc)
    # vaso con agua
    va = link(sc, bpy.data.objects.new('vaso', None))
    v1 = torno(sc, 'vaso', [(0, .0), (.30, .0), (.335, .03), (.36, .5), (.385, 1.12), (.375, 1.13), (.362, 1.12), (.335, .5), (.305, .10), (0, .09)], vid, 96)
    v2 = torno(sc, 'agua', [(0, .095), (.30, .10), (.333, .5), (.345, .72), (.33, .725), (0, .725)], principled('agua', '#EAF4F6', rough=.01, transm=1, ior=1.33), 96)
    v1.parent = v2.parent = va
    va.location = (1.72, 1.35, 0)
    # frasco de caramelos: siempre está
    fr = link(sc, bpy.data.objects.new('frasco', None))
    f1 = torno(sc, 'frasco', [(0, 0), (.62, 0), (.72, .06), (.74, .3), (.74, 1.35), (.66, 1.55), (.60, 1.6), (.60, 1.72), (.57, 1.72), (.57, 1.58), (.63, 1.52), (.705, 1.33), (.705, .3), (.68, .09), (.6, .05), (0, .05)], vid, 96)
    f2 = torno(sc, 'tapa', [(0, 1.98), (.55, 1.96), (.66, 1.90), (.67, 1.72), (.62, 1.70), (0, 1.70)], principled('tapa', '#B8322B', rough=.3, coat=.5), 96)
    f1.parent = f2.parent = fr
    for q in (f1, v1, v2):
        q.visible_shadow = False
    r4 = random.Random(2)
    for k in range(64):
        a_, d_ = r4.uniform(0, 6.28), .52 * math.sqrt(r4.random())
        q = cyl('caramelo', .13, .13, (d_ * math.cos(a_), d_ * math.sin(a_), .16 + (k // 9) * .165 + r4.uniform(0, .06)), r4.choice(tonos), 20, .04, (r4.uniform(0, 3), r4.uniform(0, 3), 0))
        q.parent = fr
    fr.location = (-2.35, 2.35, 0)
    # lo que se va juntando
    cosas = []
    cosas.append([caja(sc, 2.3, 1.7, 1.35, 2.9, 2.35, 0, -14, 0)])
    mo = []
    for k in range(9):
        q = cyl('moneda', .115 + .012 * (k % 3), .022, (-1.95 + r4.uniform(-.28, .28), -.75 + r4.uniform(-.25, .25), .012 + .021 * (k > 5)), br if k % 2 else MAT['acero'], 48, .006)
        mo.append(q)
    for k in range(3):                                                        # tickets
        g = np.linspace(0, 1, 24)
        an = math.radians(68 + 21 * k)
        vs = []
        for t_ in g:
            for w in (-.22, .22):
                X, Y = (t_ - .5) * 1.25, w
                vs.append((-2.2 + .16 * k + X * math.cos(an) - Y * math.sin(an), .42 + .12 * k + X * math.sin(an) + Y * math.cos(an), .012 + .01 * k + .16 * max(0, t_ - .72) ** 1.6 * 4))
        me = bpy.data.meshes.new('ticket')
        me.from_pydata(vs, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(23)])
        me.polygons.foreach_set('use_smooth', [True] * 23)
        me.materials.append(MAT['papel'])
        mo.append(link(sc, bpy.data.objects.new('ticket', me)))
        for j in range(9):
            t_ = .08 + .075 * j
            X = (t_ - .5) * 1.25
            q = box(sc, 'rengl', (.022, .30 - .08 * (j % 3), .002), (-2.2 + .16 * k + X * math.cos(an), .42 + .12 * k + X * math.sin(an), .017 + .01 * k), MAT['tinta'], 0)
            q.rotation_euler.z = an
            mo.append(q)
    cosas.append(mo)
    cosas.append([caja(sc, 1.9, 1.5, 1.0, 2.7, 2.3, 1.42, 9, 1)])
    # llaves con llavero y cuaderno con birome
    ll = []
    aro = [(2.05 + .17 * math.cos(a_), -.95 + .17 * math.sin(a_), .03) for a_ in np.linspace(0, 6.28, 30)]
    ll.append(tubo_np('aro', sc, [aro], .013, MAT['acero']))
    for k, gi in enumerate((-20, 14, 47)):
        e = link(sc, bpy.data.objects.new('llave', None))
        for o in (cyl('cabeza', .14, .028, (.30, 0, 0), br if k % 2 else MAT['acero'], 40, .008), box(sc, 'tija', (.46, .07, .024), (.62, 0, 0), br if k % 2 else MAT['acero'], .006),
                  *[box(sc, 'diente', (.05, .05, .022), (.62 + .07 * j, -.05 - .012 * (j % 2), 0), br if k % 2 else MAT['acero'], .004) for j in range(3)]):
            o.parent = e
        e.location, e.rotation_euler = (2.05, -.95, .03 + .025 * k), (0, 0, math.radians(gi))
        ll.append(e)
    cosas.append(ll)
    cosas.append([caja(sc, 2.6, 2.0, 1.7, -3.1, 1.0, 0, 21, 2)])
    move_loose_objects(sc)
    rep, poner = tela(sc)
    tel = telefono(sc, os.path.join(TEX, 'negro.png'), color_marco='#33313A', color_dorso='#33313A')
    tr, scr = tel['root'], tel['em']
    # luces
    sol = bpy.data.lights.new('sol', 'SUN')
    sob = link(sc, bpy.data.objects.new('sol', sol))
    kl, kob = area(sc, 'vidriera', 5, 300, '#FFF0DC', (-9, 3, 7), (0, 0, 0), sy=6)
    fl, fob = area(sc, 'relleno', 6, 90, '#DCE6FF', (6, -7, 6), (0, 0, 0), sy=6)
    rl, rob = area(sc, 'contra', 5, 150, '#FFE9CC', (2, 9, 6), (0, 0, .3), sy=3)
    amb, _ = area(sc, 'local', 14, 900, '#FFE8CC', (0, 14, 13), (0, 18, -4), sy=14)
    w = cielo_color(sc, '#CFE0F2', 0.45)
    # parteluces de la vidriera (fuera de cuadro): dibujan la ventana en el mostrador
    par = principled('par', '#101010', rough=1)
    gob = link(sc, bpy.data.objects.new('gobo', None))
    for x in (-6, -3.0, 0, 3.0, 6):
        q = box(sc, 'par', (.26, .05, 16), (x, 0, 0), par, 0)
        q.parent = gob
    for z in (-6, -2.6, .8, 4.2, 8):
        q = box(sc, 'par', (14, .05, .26), (0, 0, z), par, 0)
        q.parent = gob
    for s, z in ((1, 13), (-1, -13)):                                          # toldo y antepecho
        q = box(sc, 'par', (40, .05, 12), (0, 0, z), par, 0)
        q.parent = gob
    for q in gob.children:
        q.visible_camera = q.visible_glossy = q.visible_diffuse = False
    move_loose_objects(sc)

    def luz(h, clave=1.0):
        """h: hora decimal. El sol entra por la vidriera de la izquierda y baja con la tarde."""
        u = min(1, max(0, (h - 14.1) / 2.6))
        az, el = math.radians(lerp(118, 176, u)), math.radians(lerp(52, 24, u))      # de dónde viene
        d = np.array([math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)])
        sob.location = d * 20
        aim(sob, (0, 0, 0))
        sol.energy, sol.angle = lerp(7.0, 8.5, u), math.radians(.9)
        sol.color = srgb('#FFF0D6')[:3] if u < .05 else tuple(lerp(a_, b_, u) for a_, b_ in zip(srgb('#FFEFD2')[:3], srgb('#FF9A45')[:3]))
        gob.location = d * 11
        gob.rotation_euler = (0, 0, az - math.pi / 2)
        gob.location.x += lerp(-.6, 1.2, u)
        kl.energy, kl.color = lerp(330, 190, u) * clave, tuple(lerp(a_, b_, u) for a_, b_ in zip(srgb('#FFF3E0')[:3], srgb('#FFB877')[:3]))
        fl.energy = lerp(85, 110, u)
        fl.color = tuple(lerp(a_, b_, u) for a_, b_ in zip(srgb('#E4ECFF')[:3], srgb('#9FB2EE')[:3]))
        rl.energy = lerp(170, 120, u)
        amb.energy = lerp(900, 620, u)
        w.inputs[1].default_value = lerp(.45, .28, u)

    def ver(o, si):
        for q in [o] + list(o.children_recursive):
            q.hide_render = not si

    def estado(comida='entera', tapa=None, n=0, tel_=False, cub='al_lado', abre=0.0, vaso=True):
        """comida: entera, cortada, media, nada · tapa: None o (secuencia, cuadro) · n: cuántas cosas se juntaron."""
        ver(ent, comida == 'entera')
        ver(cor, comida == 'cortada')
        ver(med, comida == 'media')
        ver(bocado, comida == 'cortada')
        ver(pu, comida in ('entera', 'cortada'))
        ver(pum, comida == 'media')
        ver(pe, comida in ('entera', 'cortada'))
        ver(li, comida != 'nada')
        ver(rest, comida in ('nada', 'media'))
        ver(rep, tapa is not None)
        if tapa:
            poner(*tapa)
        for i, g in enumerate(cosas):
            for o in g:
                ver(o, i < n)
        ver(tr, tel_)
        ver(va, vaso)
        scr.inputs['Strength'].default_value = 0.0
        if cub == 'al_lado':
            te.location, te.rotation_euler = (-1.95, -1.05, .0), (0, 0, math.radians(82))
            cu.location, cu.rotation_euler = (1.78, -1.15, .0), (0, 0, math.radians(94))
        elif cub == 'plato':                                                  # terminó: cruzados sobre el plato
            te.location, te.rotation_euler = (.75, -1.72, .21), (0, math.radians(2), math.radians(103))
            cu.location, cu.rotation_euler = (1.05, -1.66, .21), (0, math.radians(2), math.radians(108))
        elif cub == 'pinchado':
            te.location, te.rotation_euler = (-2.62, -1.42, 1.02), (math.radians(10), math.radians(24), math.radians(27))
            cu.location, cu.rotation_euler = (1.45, -1.35, .0), (0, 0, math.radians(82))
            sc.view_layers[0].update()
            bocado.location = te.matrix_world @ Vector((1.99, 0, .03))
            bocado.rotation_euler = (.2, math.radians(24), .7)
        ver(hoja, True)
        hoja.rotation_euler.z = math.radians(-58) * abre
    campanazo = lambda t, a: math.sin((t - a) * 34) * math.exp(-(t - a) * 3.2) if t >= a else 0.0

    def s_abre(t, k):                # 14:10 · recién servido
        estado('entera', abre=eout(p01(t, Q['timbre1'] - .12, .3)))
        luz(14.1)
        q = eio(min(1, k * 1.05))
        encuadrar(cam, (lerp(-1.5, -.55, q), lerp(-3.7, -5.0, q), lerp(1.15, 2.35, q)), (lerp(.05, .0, q), lerp(.2, .35, q), lerp(.3, .62, q)), lens=lerp(56, 46, q), fstop=lerp(2.2, 2.4, q), foco=(-.1, -.5, .28))

    def timbre(a, lado, lens):
        def f(t, k):
            estado(abre=eout(p01(t, a - .1, .4)))
            ver(hoja, False)                                                  # al abrirse pasaba por delante de la cámara
            luz(14.3)
            g = campanazo(t, a - .06)
            camp.rotation_euler = (.35 * g, .62 * g, 0)
            ba.rotation_euler = (0, -.42 * campanazo(t, a - .02), 0)
            c = camp.location
            encuadrar(cam, (c.x + lado * lerp(1.5, 1.25, k), c.y - lerp(5.6, 5.0, k), c.z - 1.5), (c.x + lado * .12, c.y, c.z - .28), lens=lens, fstop=3.5, roll=lado * 4, foco=(c.x, c.y - .3, c.z - .5))
        return f

    def tapa1(t, k):                 # desde arriba cae el repasador
        estado('entera', ('cae', (t - Q['tapa1'] - .02) * FPS * 1.55))
        luz(14.2)
        q = eout(k)
        encuadrar(cam, (lerp(.15, -.05, q), lerp(-1.35, -1.15, q), lerp(8.6, 8.1, q)), (0, lerp(.15, .25, q), .1), lens=42, fstop=5, roll=lerp(-7, -3, q))

    def saca1(t, k):                 # 14:31
        estado('entera', ('tira', max(0, (t - Q['saca1'] - .22)) * FPS), n=1, abre=eout(p01(t, Q['timbre2'] - .1, .3)))
        luz(14.55)
        q = eio(k)
        encuadrar(cam, (lerp(2.9, 2.2, q), lerp(-4.0, -4.25, q), lerp(1.5, 1.8, q)), (lerp(.25, .1, q), .25, .5), lens=lerp(46, 50, q), fstop=3, roll=lerp(2, 0, q), foco=(.1, -.4, .3))

    def tapa2(t, k):
        estado('entera', ('cae', (t - Q['tapa2'] + .03) * FPS * 1.7), n=1)
        luz(14.7)
        encuadrar(cam, (lerp(-2.6, -2.3, k), lerp(-3.1, -3.3, k), lerp(3.9, 3.6, k)), (-.05, .1, .2), lens=44, fstop=4, roll=5)

    def saca2(t, k):                 # 15:08
        estado('entera', ('tira', max(0, (t - Q['saca2'] - .12)) * FPS * 1.1), n=2, abre=eout(p01(t, Q['timbre3'] - .1, .3)))
        luz(15.13)
        q = eio(k)
        encuadrar(cam, (lerp(-.9, -.35, q), lerp(-5.9, -5.3, q), lerp(1.9, 2.1, q)), (lerp(-.1, 0, q), .4, lerp(.75, .85, q)), lens=lerp(42, 47, q), fstop=1.9, foco=(0, -.3, .3))

    def pila(h, n, pos, obj, lens, roll):
        def f(t, k):
            estado('entera', ('cae', 39), n=n, abre=1 - eout(k))
            luz(h + .25 * k)
            encuadrar(cam, [lerp(a_, b_, k) for a_, b_ in zip(pos, [p_ * .97 for p_ in pos])], obj, lens=lens, fstop=4, roll=roll, foco=(0, -.5, .5))
        return f

    def frio(t, k):                  # 16:40 · fría y de parado
        estado('cortada', None, n=5, cub='pinchado')
        luz(16.55 + .15 * k)
        q = eio(k)
        encuadrar(cam, (lerp(.35, -.35, q), lerp(-7.4, -6.2, q), lerp(2.7, 2.5, q)), (lerp(0, -.12, q), .4, lerp(1.05, .95, q)), lens=lerp(38, 42, q), fstop=1.7, foco=(-.3, -.6, .5))

    def celular(t, k):
        estado('entera', None, n=0, tel_=True, vaso=True)
        luz(14.2)
        q = eio(k)
        tr.scale = (1.9, 1.9, 1.9)
        tr.location, tr.rotation_euler = (.16, -2.35, 1.34), (math.radians(71), math.radians(0), math.radians(-9))
        encuadrar(cam, (lerp(-1.15, -.35, q), lerp(-7.6, -7.0, q), lerp(1.9, 1.75, q)), (lerp(.05, .18, q), -2.0, lerp(1.52, 1.44, q)), lens=lerp(52, 55, q), fstop=2.6, roll=lerp(-2, 0, q), foco=(.16, -2.45, 1.3))

    def otro(t, k):                  # otro día, 14:10
        estado('entera')
        luz(14.1)
        q = eout(k)
        encuadrar(cam, (lerp(1.7, 1.3, q), lerp(-3.4, -3.8, q), lerp(1.6, 1.9, q)), (.1, .2, .3), lens=54, fstop=3, foco=(0, -.4, .3))

    def medio(t, k):
        estado('media')
        luz(14.25)
        encuadrar(cam, (lerp(-1.6, -1.4, k), lerp(-3.7, -3.9, k), lerp(2.6, 2.7, k)), (.05, .15, .2), lens=52, fstop=3.4, foco=(0, -.4, .3))

    def fin(t, k):
        estado('nada', cub='plato')
        luz(14.4)
        q = eout(k)
        encuadrar(cam, (lerp(.35, .1, q), lerp(-5.6, -6.3, q), lerp(3.1, 3.5, q)), (0, lerp(.6, .95, q), lerp(.9, 1.35, q)), lens=lerp(44, 40, q), fstop=1.9, foco=(0, -.5, .2))

    T = [('abre', 0, s_abre), ('t1', Q['timbre1'], timbre(Q['timbre1'], 1, 62)), ('tapa1', Q['tapa1'], tapa1), ('saca1', Q['saca1'], saca1), ('t2', Q['timbre2'], timbre(Q['timbre2'], -1, 75)), ('tapa2', Q['tapa2'], tapa2), ('saca2', Q['saca2'], saca2),
         ('t3', Q['timbre3'], timbre(Q['timbre3'], 1, 85)), ('m1', Q['m1'], pila(15.4, 2, (.2, -5.0, 6.8), (0, .3, 0), 40, -3)), ('m2', Q['m2'], pila(15.8, 3, (-3.6, -4.2, 2.4), (.4, .5, .6), 40, 2)),
         ('m3', Q['m3'], pila(16.05, 4, (3.1, -4.2, 3.2), (0, .3, .4), 40, -4)), ('m4', Q['m4'], pila(16.35, 5, (0, -7.2, 3.6), (0, .6, .9), 38, 0)), ('frio', Q['frio'], frio), ('tel', Q['tel'], celular), ('otro', Q['otro'], otro), ('medio', Q['medio'], medio), ('fin', Q['fin'], fin)]
    planos = [Plano(n, a_, T[i + 1][1] if i + 1 < len(T) else Q['dur'] + 1, sc, f) for i, (n, a_, f) in enumerate(T)]
    return planos, sc, cam, tel


if __name__ == '__main__':
    args = args_render(TOTAL, 'public/estudio/plato/frames')
    planos, *_ = armar()

    def elegir(t, f):
        p = plano_en(planos, t)
        setup_render(p.set, args.w, args.h, args.samples, FPS)
        p.update(t, p.k(t))
        return p.set

    render_cuadros(args, FPS, elegir)
