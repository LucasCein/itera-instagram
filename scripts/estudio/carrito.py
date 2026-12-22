"""
«El carrito» — abandono del carrito. Un chango lleno de ropa espera bajo la lluvia; tres barreras le cortan el paso
hasta la tienda. Concepto y planos: src/estudio/carrito/CONCEPTO.md.

Metros. El chango avanza hacia +Y; la tienda está en y=16.
  Antes: scripts/estudio/productos.sh y /opt/mallas/bin/python scripts/estudio/carrito_tex.py
  /opt/bpyenv/bin/python scripts/estudio/carrito.py --out out/carrito/frames --w 720 --h 1280 --samples 16
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, eback, p01, srgb, link
from mathutils import Vector

FPS, DUR = 24, 23.0
TOTAL = int(FPS * DUR)
CORTES = [3.1, 7.0, 13.6, 16.0, 18.0]
BAJAN = [8.75, 10.55, 12.15]                      # cada barrera termina de bajar con su frase
SUBEN = 16.15
BARRERAS = [(3.4, 0.98, 1.75), (5.6, 1.78, 2.15), (7.8, 2.80, 2.60)]   # y, alto del brazo, ancho del cartel
TIENDA = 16.0


def vacio(sc, nombre, padre=None, loc=(0, 0, 0)):
    o = link(sc, bpy.data.objects.new(nombre, None))
    o.parent, o.location = padre, loc
    return o


def alambres(sc, nombre, lineas, radio, mat, padre=None):
    """Muchas polilíneas en un solo objeto: (puntos, cerrada)."""
    cu = bpy.data.curves.new(nombre, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', radio, 3
    for pts, cerrada in lineas:
        s = cu.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
        s.use_cyclic_u, s.use_smooth = cerrada, True
    cu.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, cu))
    o.parent = padre
    return o


def malla(sc, nombre, V, F, mat, padre=None, suave=True, uvs=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(v) for v in V], [], F)
    if suave:
        me.polygons.foreach_set('use_smooth', [True] * len(F))
    if uvs:
        uv = me.uv_layers.new()
        for i, c in enumerate(uvs):
            uv.data[i].uv = c
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    o.parent = padre
    return o


def cartel(sc, nombre, w, h, mat, padre, y, z, atras=False):
    s = -1 if atras else 1
    o = malla(sc, nombre, [(-s * w / 2, 0, -h / 2), (s * w / 2, 0, -h / 2), (s * w / 2, 0, h / 2), (-s * w / 2, 0, h / 2)],
              [(0, 1, 2, 3)], mat, padre, False, [(0, 0), (1, 0), (1, 1), (0, 1)])
    o.location = (0, y, z)
    return o


# ------------------------------------------------------------------ materiales
def m_asfalto():
    """Asfalto con charcos: la misma máscara baja la rugosidad, alisa el relieve y oscurece."""
    m = principled('asfalto', '#1B1D20', rough=0.5)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    N, L = nt.nodes.new, nt.links.new
    tc = N('ShaderNodeTexCoord')
    g, f = N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise')
    g.inputs['Scale'].default_value, g.inputs['Detail'].default_value = 0.9, 5
    f.inputs['Scale'].default_value, f.inputs['Detail'].default_value = 60, 10
    ch = N('ShaderNodeMapRange')
    ch.interpolation_type = 'SMOOTHSTEP'
    ch.inputs['From Min'].default_value, ch.inputs['From Max'].default_value = 0.50, 0.59      # 1 = charco
    ro, co, bu = N('ShaderNodeMapRange'), N('ShaderNodeMix'), N('ShaderNodeBump')
    ro.inputs['To Min'].default_value, ro.inputs['To Max'].default_value = 0.46, 0.03
    co.data_type = 'RGBA'
    co.inputs[6].default_value, co.inputs[7].default_value = srgb('#24272B'), srgb('#0C0E10')
    inv = N('ShaderNodeMath')
    inv.operation = 'SUBTRACT'
    inv.inputs[0].default_value = 1.0
    bu.inputs['Distance'].default_value = 0.03
    for n in (g, f):
        L(tc.outputs['Object'], n.inputs['Vector'])
    L(g.outputs['Fac'], ch.inputs['Value'])
    for n, k in ((ro, 'Value'), (co, 'Factor')):
        L(ch.outputs['Result'], n.inputs[k])
    L(ch.outputs['Result'], inv.inputs[1])
    L(inv.outputs[0], bu.inputs['Strength'])
    L(f.outputs['Fac'], bu.inputs['Height'])
    L(ro.outputs['Result'], b.inputs['Roughness'])
    L(co.outputs[2], b.inputs['Base Color'])
    L(bu.outputs['Normal'], b.inputs['Normal'])
    return m


def m_punto(nombre, color, escala=210):
    """Tejido de punto: canales verticales finos y un poco de pelusa."""
    m = principled(nombre, color, rough=0.95)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Sheen Weight'].default_value = 0.4
    tc, w, n = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexWave'), nt.nodes.new('ShaderNodeBump')
    w.bands_direction = 'X'
    w.inputs['Scale'].default_value, w.inputs['Distortion'].default_value = escala / 6, 0.5
    n.inputs['Strength'].default_value, n.inputs['Distance'].default_value = 0.8, 0.003
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    nt.links.new(w.outputs['Fac'], n.inputs['Height'])
    nt.links.new(n.outputs['Normal'], b.inputs['Normal'])
    return m


def m_haz():
    """Haz de la luminaria: emisión muy tenue que se apaga hacia el piso."""
    m = bpy.data.materials.new('haz')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    out, add, tr, em = N('ShaderNodeOutputMaterial'), N('ShaderNodeAddShader'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeEmission')
    tc, sep, lw, mul = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeLayerWeight'), N('ShaderNodeMath')
    r, p = N('ShaderNodeMapRange'), N('ShaderNodeMapRange')
    em.inputs['Color'].default_value = srgb('#FFC07A')
    r.inputs['To Max'].default_value = 0.013
    p.inputs['From Min'].default_value, p.inputs['From Max'].default_value = 1.0, 0.25     # se desvanece en el contorno
    mul.operation = 'MULTIPLY'
    lw.inputs['Blend'].default_value = 0.5
    L(tc.outputs['Generated'], sep.inputs[0])
    L(sep.outputs['Z'], r.inputs['Value'])
    L(lw.outputs['Facing'], p.inputs['Value'])
    L(r.outputs['Result'], mul.inputs[0])
    L(p.outputs['Result'], mul.inputs[1])
    L(mul.outputs[0], em.inputs['Strength'])
    L(tr.outputs[0], add.inputs[0])
    L(em.outputs[0], add.inputs[1])
    L(add.outputs[0], out.inputs['Surface'])
    return m


# ------------------------------------------------------------------ chango
def prenda(sc, nombre, w, d, h, mat, padre, loc, rz=0.0, seed=0):
    """Suéter doblado: tres dobleces redondeados adelante, con caída irregular."""
    rng = np.random.default_rng(seed)
    capas, V, F = 3, [], []
    nx = 26
    for c in range(capas):
        e = h / capas
        a = np.linspace(-np.pi / 2, np.pi / 2, 9)
        perfil = [(d / 2, 0.03 * e)] + [(-d / 2 + e / 2 - e / 2 * math.cos(q), e / 2 + e / 2 * math.sin(q)) for q in a] + [(d / 2, 0.97 * e)]
        # más puntos sobre las caras planas para que pueda ondular
        P = []
        for (y0, z0), (y1, z1) in zip(perfil, perfil[1:]):
            n = 9 if abs(y1 - y0) > d / 2 else 1
            P += [(lerp(y0, y1, k / n), lerp(z0, z1, k / n)) for k in range(n)]
        P.append(perfil[-1])
        np_, base = len(P), len(V)
        f1, f2, corr = rng.uniform(0, 6, 3), rng.uniform(5, 12, 2), rng.uniform(-.008, .008)
        for i in range(nx):
            u = i / (nx - 1) * 2 - 1
            x = u * w / 2 * (1 - 0.02 * c)
            baja = 0.30 * e * abs(u) ** 6
            for y, z in P:
                ond = 0.0045 * math.sin(f2[0] * u * 2 + f1[0] + y * 14) + 0.003 * math.sin(f2[1] * u * 2 + f1[1])
                V.append((x + 0.004 * math.sin(y * 30 + f1[2]), y + corr + 0.4 * ond, c * e + z * (1 if z < e / 2 else 1 - 0.3 * abs(u) ** 6) + ond * (0.4 + c * 0.5) - baja * 0.2))
        for i in range(nx - 1):
            for j in range(np_ - 1):
                q = base + i * np_ + j
                F.append((q, q + 1, q + np_ + 1, q + np_))
        for i in (0, nx - 1):
            F.append(tuple(base + i * np_ + j for j in range(np_)))
    o = malla(sc, nombre, V, F, mat, padre)
    o.location, o.rotation_euler = loc, (0, 0, rz)
    return o


def chango(sc, M):
    raiz = vacio(sc, 'chango')
    cuerpo = vacio(sc, 'cuerpo', raiz)
    Z0, Z1 = 0.44, 0.99

    def anillo(v):
        x, a, b, z = lerp(0.205, 0.285, v), lerp(-0.34, -0.43, v), lerp(0.40, 0.53, v), lerp(Z0, Z1, v)
        return x, a, b, z

    def rect(v, r=0.045):
        x, a, b, z = anillo(v)
        P = []
        for cx, cy, q in ((x - r, b - r, 0), (-x + r, b - r, 1), (-x + r, a + r, 2), (x - r, a + r, 3)):
            P += [(cx + r * math.cos((q + k / 5) * math.pi / 2), cy + r * math.sin((q + k / 5) * math.pi / 2), z) for k in range(6)]
        return P
    finos = [(rect(v), True) for v in np.linspace(0, 1, 9)[1:-1]]
    (x0, a0, b0, z0), (x1, a1, b1, z1) = anillo(0), anillo(1)
    for s in (-1, 1):
        for k in np.linspace(0.04, 0.96, 19):
            finos.append(([(s * x0, lerp(a0, b0, k), z0), (s * x1, lerp(a1, b1, k), z1)], False))
    for k in np.linspace(0.08, 0.92, 10):
        for a, b in ((a0, a1), (b0, b1)):
            finos.append(([(lerp(-x0, x0, k), a, z0), (lerp(-x1, x1, k), b, z1)], False))
        finos.append(([(lerp(-x0, x0, k), a0, z0), (lerp(-x0, x0, k), b0, z0)], False))
    for k in np.linspace(0.06, 0.94, 11):
        finos.append(([(-x0, lerp(a0, b0, k), z0), (x0, lerp(a0, b0, k), z0)], False))
    alambres(sc, 'canasto', finos, 0.0026, M['cromo'], cuerpo)
    alambres(sc, 'bordes', [(rect(1), True), (rect(0), True)], 0.0062, M['cromo'], cuerpo)
    tubos = []
    for s in (-1, 1):
        tubos.append(([(s * 0.262, -0.52, 1.055), (s * 0.262, -0.47, 1.00), (s * 0.262, -0.43, 0.93), (s * 0.240, -0.41, 0.70), (s * 0.232, -0.40, 0.42), (s * 0.228, -0.39, 0.20),
                       (s * 0.215, -0.30, 0.165), (s * 0.165, 0.40, 0.165)], False))
        tubos.append(([(s * 0.165, 0.36, 0.165), (s * 0.18, 0.30, 0.30), (s * 0.20, 0.22, 0.44)], False))
    tubos += [([(-0.165, 0.40, 0.165), (0.165, 0.40, 0.165)], False), ([(-0.22, -0.30, 0.165), (0.22, -0.30, 0.165)], False),
              ([(-0.235, -0.40, 0.44), (0.235, -0.40, 0.44)], False)]
    alambres(sc, 'chasis', tubos, 0.0125, M['cromo'], cuerpo)
    alambres(sc, 'rejilla', [([(x, -0.28, 0.172), (x * 0.76, 0.38, 0.172)], False) for x in np.linspace(-0.18, 0.18, 7)], 0.0035, M['cromo'], cuerpo)
    for n, h, r, mat in (('manija', 0.44, 0.0175, 'plastico'), ('barra', 0.524, 0.0125, 'cromo')):
        cyl(n, r, h, (0, -0.52, 1.055), M[mat], bevel=0.004, rot=(0, math.pi / 2, 0)).parent = cuerpo
    ruedas, horquillas = [], []
    for x, y, giratoria in ((-0.225, -0.37, 0), (0.225, -0.37, 0), (-0.165, 0.36, 1), (0.165, 0.36, 1)):
        h = vacio(sc, 'horquilla', raiz, (x, y, 0.165))
        cyl('buje', 0.017, 0.035, (0, 0, -0.012), M['cromo'], verts=24, bevel=0.003).parent = h
        for s in (-1, 1):
            alambres(sc, 'pata', [([(s * 0.012, 0, -0.025), (s * 0.021, -0.012, -0.045), (s * 0.021, -0.034, -0.102)], False)], 0.0052, M['cromo'], h)
        eje = vacio(sc, 'eje', h, (0, -0.034, -0.1035))
        cyl('goma', 0.0615, 0.026, (0, 0, 0), M['goma'], verts=56, bevel=0.007, rot=(0, math.pi / 2, 0)).parent = eje
        cyl('llanta', 0.040, 0.029, (0, 0, 0), M['llanta'], verts=40, bevel=0.003, rot=(0, math.pi / 2, 0)).parent = eje
        cyl('tuerca', 0.010, 0.046, (0, 0, 0), M['cromo'], verts=6, rot=(0, math.pi / 2, 0)).parent = eje
        for k in range(5):
            a = k * 2 * math.pi / 5
            cyl('agujero', 0.0075, 0.0305, (0, 0.025 * math.cos(a), 0.025 * math.sin(a)), M['goma'], verts=20, rot=(0, math.pi / 2, 0)).parent = eje
        ruedas.append(eje)
        horquillas.append((h, giratoria))
    # lo que ya había elegido
    z = Z0 + 0.012
    for i, (c, h) in enumerate((('crema', 0.085), ('verde', 0.080), ('teja', 0.088), ('azul', 0.078), ('crema', 0.082))):
        prenda(sc, 'sueter', 0.365 + 0.014 * i, 0.33 + 0.006 * i, h, M[c], cuerpo, (0.004 * (-1) ** i, 0.185, z), 0.035 * (-1) ** i, i + 3)
        z += h * 0.985
    for i, (dy, zz, rz) in enumerate(((-0.17, Z0 + 0.012, 0.0), (-0.165, Z0 + 0.157, 0.06), (-0.17, Z0 + 0.302, -0.05))):
        c = vacio(sc, 'caja', cuerpo, (0, dy, zz))
        c.rotation_euler = (0, 0, rz)
        for n, s, q, mat in (('base', (0.345, 0.205, 0.10), 0.05, 'kraft'), ('tapa', (0.357, 0.217, 0.042), 0.118, ('tapa', 'crema_c', 'tapa')[i])):
            box(sc, n, s, (0, 0, q), M[mat], bevel=0.004).parent = c
    # etiqueta de talle, colgada del suéter de arriba hacia el costado
    et = vacio(sc, 'etiqueta', cuerpo, (0.2, 0.05, 0.86))
    # bufanda: cae por el borde derecho; es la que «siente»
    buf = []
    nu, nv = 15, 60
    me = bpy.data.meshes.new('bufanda')
    F = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
    me.from_pydata([(0, 0, 0)] * (nu * nv), [], F)
    me.polygons.foreach_set('use_smooth', [True] * len(F))
    me.materials.append(M['mostaza'])
    ob = link(sc, bpy.data.objects.new('bufanda', me))
    ob.parent = cuerpo
    md = ob.modifiers.new('esp', 'SOLIDIFY')
    md.thickness = 0.011
    ss = ob.modifiers.new('sub', 'SUBSURF')
    ss.levels = ss.render_levels = 1
    flecos = alambres(sc, 'flecos', [([(0, 0, 0)] * 4, False) for _ in range(nu)], 0.0034, M['mostaza'], cuerpo)
    top = z

    def bufanda(sw, sw2):
        """Cruza por encima de la ropa, dobla en el borde y cuelga por afuera; sw = vaivén en y, sw2 = se separa."""
        s = np.linspace(0, 1, nv)
        V = np.zeros((nv, nu, 3))
        lado = np.linspace(-0.5, 0.5, nu)
        for j, q in enumerate(s):
            if q < 0.42:
                k = q / 0.42
                x, zz = lerp(-0.14, 0.292, k), top + 0.012 + 0.016 * math.sin(k * 5) + (Z1 + 0.012 - top) * k ** 4
                cu = 0
            else:
                k = (q - 0.42) / 0.58
                cu = k
                x = 0.292 + 0.022 * math.sin(min(1, k * 6) * math.pi / 2) - 0.026 * k + sw2 * k ** 2
                zz = Z1 + 0.012 - 0.47 * k ** 1.02
            for i, l in enumerate(lado):
                ond = 0.010 * math.sin(l * 9 + q * 7) * (0.35 + cu)
                V[j, i] = (x + ond * (cu > 0), 0.17 + l * 0.135 * (1 - 0.18 * cu) + 0.02 * math.sin(q * 6) + sw * cu ** 2, zz + ond * (cu == 0))
        me.vertices.foreach_set('co', V.reshape(-1))
        me.update()
        for i, sp in enumerate(flecos.data.splines):
            p = V[-1, i]
            for n, pt in enumerate(sp.points):
                pt.co = (p[0] - 0.005 + sw2 * 0.10 * n + 0.002 * math.sin(i * 3 + n), p[1] + sw * 0.12 * n + 0.0025 * math.sin(i * 5 + n * 2), p[2] + 0.004 - 0.021 * n, 1)
    bufanda(0, 0)
    et.location = (0.12, -0.02, top - 0.012)
    alambres(sc, 'hilo', [([(0, 0, 0), (0.004, -0.02, 0.006), (0.004, -0.045, -0.01)], False)], 0.0011, M['kraft'], et)
    t = cartel(sc, 'talle', 0.075, 0.114, M['talle'], et, 0, 0)
    t.location, t.rotation_euler = (0.004, -0.058, -0.052), (-0.32, 0, 0.12)
    return raiz, cuerpo, ruedas, horquillas, bufanda


# ------------------------------------------------------------------ estacionamiento
def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    setup_render(sc)
    tex = os.path.abspath('out/carrito/tex')
    fotos = os.path.abspath('public/estudio/productos')
    M = {
        'cromo': metal('cromo', '#C9CDD2', rough=0.16), 'plastico': principled('plastico', '#C8281E', rough=0.35, coat=0.4),
        'goma': noise_rough(principled('goma', '#1A1A1C', rough=0.6), 0.55, 0.2, 60), 'llanta': principled('llanta', '#A9ADB2', rough=0.45),
        'crema': m_punto('crema', '#E6DAC2'), 'verde': m_punto('verde', '#2F6B57'), 'teja': m_punto('teja', '#B5533A'),
        'azul': m_punto('azul', '#2F4E7E'), 'mostaza': m_punto('mostaza', '#E0A021', 260),
        'kraft': noise_rough(principled('kraft', '#B58E62', rough=0.8), 0.75, 0.15, 80, bump=0.05),
        'tapa': principled('tapa', '#B5533A', rough=0.55), 'crema_c': principled('crema_c', '#EFE6D4', rough=0.6),
        'talle': image_mat('talle', f'{tex}/talle.png', rough=0.7)[0], 'asfalto': m_asfalto(),
        'pintura': noise_rough(principled('pintura', '#C9C6BB', rough=0.4), 0.35, 0.3, 30, bump=0.1),
        'poste': metal('poste', '#3B4247', rough=0.45), 'cordon': yeso('cordon', '#8E8C86'),
        'blanco': principled('blanco', '#F1EEE6', rough=0.35, coat=0.3), 'rojo': principled('rojo', '#C8281E', rough=0.35, coat=0.3),
        'gabinete': principled('gabinete', '#E8B021', rough=0.4, coat=0.3), 'negro': principled('negro', '#141619', rough=0.5),
        'lampara': principled('lampara', '#FFFFFF', emit='#FFC98A', emit_str=40), 'baliza': principled('baliza', '#FF7A2A', emit='#FF5A1F', emit_str=14),
        'pared': yeso('pared', '#39464C', escala=30), 'marco': metal('marco', '#1B1F22', rough=0.4), 'vidrio': vidrio(),
        'edif': principled('edif', '#0E161B', rough=0.9), 'seto': noise_rough(principled('seto', '#16281E', rough=0.9), 0.9, 0.1, 25, bump=1.0),
    }
    box(sc, 'piso', (90, 90, 0.1), (0, 15, -0.05), M['asfalto'])
    for x in (-7.8, -5.2, -2.6, 2.6, 5.2, 7.8):          # cocheras a los costados del carril
        for y in (-7.0, -1.4):
            box(sc, 'linea', (0.11, 4.6, 0.004), (x, y, 0.002), M['pintura'])
    for y in np.arange(1.2, 13.5, 1.5):
        box(sc, 'eje', (0.10, 0.75, 0.004), (-2.3, y, 0.002), M['pintura'])
        box(sc, 'eje', (0.10, 0.75, 0.004), (2.3, y, 0.002), M['pintura'])

    # farol
    L = Vector((1.75, 1.15, 0))
    cyl('base', 0.17, 0.5, (L.x, L.y, 0.25), M['cordon'], bevel=0.03)
    cyl('poste', 0.055, 5.6, (L.x, L.y, 2.9), M['poste'])
    tubo(sc, 'brazo', [(L.x, L.y, 5.6), (L.x - 0.12, L.y - 0.1, 5.95), (L.x - 0.7, L.y - 0.5, 6.05), (L.x - 1.35, L.y - 0.9, 6.0)], 0.04, M['poste'])
    cab = Vector((L.x - 1.6, L.y - 1.05, 5.98))
    box(sc, 'cabezal', (0.62, 0.30, 0.10), cab, M['poste'], bevel=0.03).rotation_euler = (0, 0, 0.58)
    box(sc, 'led', (0.50, 0.21, 0.012), cab - Vector((0, 0, 0.056)), M['lampara'], bevel=0.004).rotation_euler = (0, 0, 0.58)
    farol, _ = practica(sc, 'farol', cab - Vector((0, 0, 0.09)), (0.05, 0.0, 0), energy=5200, color='#FFBE80', angulo=84, suave=0.75, radio=0.13)
    bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=3.3, radius2=0.2, depth=5.8, end_fill_type='NOTHING', location=(cab.x, cab.y, 3.0))
    haz = bpy.context.active_object
    haz.data.materials.append(m_haz())
    haz.data.polygons.foreach_set('use_smooth', [True] * len(haz.data.polygons))
    haz.visible_shadow = haz.visible_glossy = haz.visible_diffuse = False

    # barreras
    brazos = []
    for i, (y, z, w) in enumerate(BARRERAS):
        x = -1.62 - 0.12 * i
        box(sc, 'isla', (0.62, 0.9, 0.15), (x, y, 0.075), M['cordon'], bevel=0.03)
        box(sc, 'gabinete', (0.32, 0.36, z + 0.12), (x, y, 0.15 + (z + 0.12) / 2 - 0.07), M['gabinete'], bevel=0.025)
        box(sc, 'puerta', (0.24, 0.012, min(0.7, z * 0.6)), (x, y - 0.181, 0.62), M['negro'], bevel=0.006)
        cyl('baliza', 0.055, 0.09, (x, y, z + 0.265), M['baliza'], bevel=0.02)
        piv = vacio(sc, 'brazo', None, (x + 0.05, y - 0.23, z))
        largo = 3.35 + 0.24 * i
        n = 9
        for k in range(n):
            box(sc, 'franja', (largo / n, 0.045, 0.095), (0.05 + largo * (k + 0.5) / n, 0, 0), M['rojo' if k % 2 else 'blanco']).parent = piv
        cyl('eje', 0.075, 0.10, (0, 0.03, 0), M['negro'], bevel=0.01, rot=(math.pi / 2, 0, 0)).parent = piv
        box(sc, 'contrapeso', (0.34, 0.06, 0.17), (-0.18, 0, 0), M['negro'], bevel=0.02).parent = piv
        h = w * 460 / 1700
        cx = -x - 0.05
        placa = vacio(sc, 'placa', piv, (cx, 0, 0.09 + h / 2))
        box(sc, 'dorso', (w + 0.03, 0.022, h + 0.03), (0, 0, 0), M['marco'], bevel=0.008).parent = placa
        mt = image_mat(f'cartel{i}', f'{tex}/cartel{i}.png', rough=0.4, emit=0.22)[0]
        cartel(sc, 'cartel', w, h, mt, placa, -0.0125, 0)
        cartel(sc, 'cartel_b', w, h, mt, placa, 0.0125, 0, atras=True)
        for s in (-1, 1):
            box(sc, 'taco', (0.05, 0.03, 0.12), (cx + s * w * 0.36, 0.012, 0.06), M['marco']).parent = piv
        practica(sc, f'spot{i}', (x + 1.6, y - 1.9, z + 1.7), (0, y - 0.24, z + 0.3), energy=260, color='#FFF0DC', angulo=62, radio=0.10)
        brazos.append(piv)

    # tienda
    T, ANCHO, ALTO = TIENDA, 8.4, 3.5
    box(sc, 'alero', (ANCHO + 0.8, 2.0, 0.20), (0, T - 0.3, ALTO + 0.1), M['marco'], bevel=0.02)
    box(sc, 'frente', (ANCHO + 0.8, 0.3, 1.5), (0, T + 0.2, ALTO + 0.95), M['pared'], bevel=0.02)
    for s in (-1, 1):
        box(sc, 'lado', (0.4, 5, ALTO), (s * (ANCHO / 2 + 0.2), T + 2.2, ALTO / 2), M['pared'], bevel=0.02)
    piso_t = madera('piso_t', '#A67B50', '#8E663F', escala=1.2, rough=0.35)
    box(sc, 'piso_t', (ANCHO, 5, 0.05), (0, T + 2.5, 0.03), piso_t)
    cartel(sc, 'abierto', 2.6, 0.52, image_mat('abierto', f'{tex}/abierto.png', rough=0.4, emit=3.2)[0], None, T + 0.04, ALTO + 0.95)
    for i, (f, x, w) in enumerate((('local2', 0.0, 8.6),)):
        im = bpy.data.images.load(f'{fotos}/{f}.jpg', check_existing=True)
        r = im.size[0] / im.size[1]
        mt = image_mat(f, f'{fotos}/{f}.jpg', rough=0.6, emit=0.55)[0]
        hh = max(ALTO, w / r)
        ob = cartel(sc, f, hh * r, hh, mt, None, T + 3.6 + 0.1 * i, hh / 2 - (hh - ALTO) * 0.35)
        ob.location.x = x
    for x in (-4.2, -2.75, -1.25, 1.25, 2.75, 4.2):
        box(sc, 'parante', (0.07, 0.10, ALTO), (x, T, ALTO / 2), M['marco'])
    box(sc, 'dintel', (ANCHO, 0.10, 0.09), (0, T, 2.55), M['marco'])
    for x, w in ((-3.475, 1.4), (-2.0, 1.45), (2.0, 1.45), (3.475, 1.4)):
        box(sc, 'vidrio', (w, 0.012, ALTO), (x, T, ALTO / 2), M['vidrio'])
    hojas = []
    for s in (-1, 1):
        h = vacio(sc, 'hoja', None, (s * 0.62, T - 0.09, 1.25))
        box(sc, 'vidrio', (1.16, 0.012, 2.4), (0, 0, 0), M['vidrio']).parent = h
        for dx in (-0.58, 0.58):
            box(sc, 'canto', (0.05, 0.035, 2.46), (dx, 0, 0), M['marco']).parent = h
        cyl('tirador', 0.014, 0.6, (-s * 0.46, -0.05, -0.1), M['cromo'], verts=20).parent = h
        hojas.append((h, s))
    # percheros y mesa del interior, para que haya profundidad detrás del vidrio
    rng = random.Random(5)
    for s in (-1, 1):
        x0 = s * 2.6
        alambres(sc, 'perchero', [([(x0 - 0.9, T + 1.7, 0.05), (x0 - 0.9, T + 1.7, 1.5), (x0 + 0.9, T + 1.7, 1.5), (x0 + 0.9, T + 1.7, 0.05)], False)], 0.016, M['marco'])
        for k in range(15):
            c = rng.choice(('crema', 'verde', 'teja', 'azul', 'mostaza', 'crema'))
            box(sc, 'prenda', (0.035, 0.46, rng.uniform(0.72, 0.95)), (x0 - 0.8 + k * 0.114, T + 1.7, 1.02), M[c], bevel=0.015).rotation_euler = (0, 0, rng.uniform(-.12, .12))
    area(sc, 'interior', 6.5, 260, '#FFD9A6', (0, T + 1.6, 3.35), (0, T + 1.6, 0), sy=2.6)
    box(sc, 'fondo', (ANCHO, 0.1, ALTO), (0, T + 4.6, ALTO / 2), M['crema_c'])
    box(sc, 'techo', (ANCHO, 4.6, 0.06), (0, T + 2.4, ALTO + 0.02), M['crema_c'])
    area(sc, 'derrame', 5.0, 260, '#FFCF96', (0, T + 0.25, 2.3), (0, T - 7, 0.0), sy=2.2)
    area(sc, 'bajo_alero', 6.0, 60, '#FFDDB0', (0, T - 0.7, ALTO - 0.05), (0, T - 0.9, 0), sy=0.4)

    # alrededor: seto, edificios con ventanas y luces lejanas
    for s in (-1, 1):
        box(sc, 'seto', (9, 1.0, 1.1), (s * 9.6, T + 0.2, 0.55), M['seto'], bevel=0.2)
        box(sc, 'seto', (1.0, 30, 1.0), (s * 11.5, 0, 0.5), M['seto'], bevel=0.2)
    box(sc, 'seto', (24, 1.0, 1.1), (0, -14, 0.55), M['seto'], bevel=0.2)
    vent = [principled(f'v{i}', c, emit=c, emit_str=e) for i, (c, e) in enumerate((('#FFC98A', 0.8), ('#FFE3BD', 0.55), ('#9FD0E6', 0.4)))]
    for lado, y in ((1, 34), (-1, -30)):
        for k in range(9):
            w, h = rng.uniform(4, 7), rng.uniform(6, 17)
            x = (k - 4) * 6.6 + rng.uniform(-1, 1)
            box(sc, 'edif', (w, 4, h), (x, y, h / 2), M['edif'])
            for a in np.arange(-w / 2 + 0.6, w / 2 - 0.4, 0.95):
                for b in np.arange(2.0, h - 0.8, 1.3):
                    if rng.random() < 0.26:
                        box(sc, 'ventana', (0.42, 0.02, 0.62), (x + a, y - lado * 2.02, b), rng.choice(vent))
        for k in range(14):
            cyl('luz', 0.07, 0.10, (rng.uniform(-26, 26), y - lado * rng.uniform(4, 9), rng.uniform(1.6, 4.5)), rng.choice(vent[:2] + [M['baliza']]), verts=12)
    cielo_degradado(sc, abajo='#1E3A47', arriba='#050C12', fuerza=0.42)
    area(sc, 'cielo', 14, 620, '#6FA8C4', (-7, -6, 11), (0, 3, 0), sy=14)
    area(sc, 'contra', 2.2, 190, '#8FCBE6', (-3.4, 2.6, 2.6), (0, 0, 0.7), sy=1.4)

    raiz, cuerpo, ruedas, horq, bufanda = chango(sc, M)

    # lluvia: prismas finos en una sola malla, con una caída continua que se repite
    ND = 3000
    r = np.random.default_rng(4)
    gx, gy, gz, gl = r.uniform(-7, 7, ND), r.uniform(-7, 9, ND), r.uniform(0, 7.5, ND), r.uniform(0.16, 0.34, ND)
    orden = r.random(ND)
    F = []
    for i in range(ND):
        a = i * 6
        F += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4), (a + 2, a, a + 3, a + 5)]
    ml = principled('gota', '#DCEBF2', rough=0.15, alpha=0.42, emit='#BFD9E6', emit_str=0.05)
    lluvia = malla(sc, 'lluvia', np.zeros((ND * 6, 3)), F, ml, None, False)
    lluvia.visible_shadow = False
    tri = np.array([(math.cos(a), math.sin(a), 0) for a in (0, 2.1, 4.2)])
    # salpicaduras: anillos que se abren en el piso
    agua = principled('agua', '#CFE3EC', rough=0.05, alpha=0.3)
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.05, major_segments=36, minor_segments=6)
    a0 = bpy.context.active_object
    a0.data.materials.append(agua)
    a0.data.polygons.foreach_set('use_smooth', [True] * len(a0.data.polygons))
    anillos = [a0] + [link(sc, bpy.data.objects.new('anillo', a0.data)) for _ in range(150)]
    sem = [(random.Random(900 + i).uniform(0, 0.5), i) for i in range(len(anillos))]
    # gotas quietas sobre tapas y manija
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1)
    g0 = bpy.context.active_object
    g0.data.polygons.foreach_set('use_smooth', [True] * len(g0.data.polygons))
    g0.data.materials.append(vidrio('gotita', '#FFFFFF', 0.0))
    for i in range(130):
        o = g0 if i == 0 else link(sc, bpy.data.objects.new('gotita', g0.data))
        s = rng.uniform(0.0015, 0.0045)
        o.parent, o.scale = cuerpo, (s, s, s * 0.55)
        o.location = (rng.uniform(-0.165, 0.165), rng.uniform(-0.265, -0.075), 0.44 + 0.012 + 0.302 + 0.1395)
    clave = area(sc, 'clave', 1.3, 0, '#FFC48C', (0, 0, 3), (0, 0, 0), sy=1.3)
    for o in sc.objects:                 # las luces de área no se ven como paneles blancos detrás del vidrio
        if o.type == 'LIGHT':
            o.visible_camera = o.visible_transmission = False
    cam, _ = camara(sc)

    def y_chango(t):
        """Se anima, frena con la primera barrera, y retrocede un poco más con cada una."""
        y = 1.55 * eio(p01(t, 7.15, 1.30))
        for tb, d in zip(BAJAN, (0.30, 0.42, 0.55)):
            y -= d * eout(p01(t, tb + 0.02, 0.55))
        if t >= SUBEN:
            y += 3.6 * eio(p01(t, SUBEN + 0.45, 2.1))
        if t >= CORTES[4]:
            y = lerp(6.8, 14.6, 1 - (1 - p01(t, CORTES[4], 3.0)) ** 2)
        return y

    def pose(t):
        y, dt = y_chango(t), 1 / 48
        vel = (y_chango(t + dt) - y_chango(t - dt)) / (2 * dt)
        # sacudón al frenar: el canasto cabecea sobre las ruedas
        cab = sum(0.045 * math.exp(-(t - q) * 6) * math.sin((t - q) * 21) for q in BAJAN if t > q)
        temblor = 0.0035 * math.sin(t * 31) * (t < CORTES[1]) * max(0, math.sin(t * 2.3)) ** 6      # tirita de frío
        raiz.location = (0.0, y, 0)
        l, o = clave                      # refuerzo del farol sobre el chango, plano por plano
        P, e = next((q[1], q[2]) for q in ((CORTES[0], (1.5, -1.6, 3.0), 90), (CORTES[1], (-1.1, 0.9, 2.3), 16), (CORTES[2], (1.3, -2.2, 2.6), 110),
                                           (CORTES[3], (1.6, 1.7, 0.9), 26), (CORTES[4], (1.0, 2.8, 1.9), 120), (99, (1.2, -2.2, 2.4), 60)) if t < q[0])
        l.energy, o.location = e, (P[0], y + P[1], P[2])
        aim(o, (0, y, 0.6 if e > 30 else 0.1))
        raiz.rotation_euler = (0, 0, 0.16 * (1 - eio(p01(t, 7.15, 1.0))) + temblor + 0.03 * math.sin(t * 1.7) * min(1, abs(vel)))
        cuerpo.rotation_euler = (cab + 0.006 * vel, 0, 0)
        for r_ in ruedas:
            r_.rotation_euler = (-y / 0.0615, 0, 0)
        # la rueda delantera se da vuelta de costado, como quien baja la mirada
        mira = 1.35 * eio(p01(t, 14.35, 0.95)) * (t < CORTES[3])
        for (h, gira), s in zip(horq, (0, 0, 1, 0.82)):
            h.rotation_euler = (0, 0, gira * (mira * s + 0.5 * math.sin(t * 9) * math.exp(-max(0, t - 7.15) * 2) * (t > 7.15) + 0.55 * (t < 7.15)))
        sw = -0.045 * vel + sum(0.09 * math.exp(-(t - q) * 2.4) * math.sin((t - q) * 7.5) for q in BAJAN if t > q) + 0.012 * math.sin(t * 1.9)
        bufanda(sw, 0.010 + 0.008 * math.sin(t * 2.6 + 1))
        for piv, tb in zip(brazos, BAJAN):
            k = p01(t, tb - 0.55, 0.55)
            a = math.radians(84) * (1 - k * k) + 0.05 * math.exp(-(t - tb) * 7) * abs(math.sin((t - tb) * 14)) * (t > tb)
            if t >= SUBEN:
                a = math.radians(84) * eback(p01(t, SUBEN + 0.12 * brazos.index(piv), 0.75), 0.9)
            piv.rotation_euler = (0, -a, 0)
        ab = eio(p01(t, CORTES[4] + 0.9, 1.1))
        for h, s in hojas:
            h.location.x = s * (0.62 + 1.12 * ab)
        # afloja cuando se levantan las barreras
        fuerza = 1 - p01(t, SUBEN - 0.1, 1.5)
        cy = cam_y(t)
        z = (gz - 7.6 * t) % 7.5
        vis = orden < fuerza
        c = np.stack([gx + 0.035 * z, gy + cy, z], -1)
        V = np.zeros((ND, 6, 3), np.float32)
        rad = np.where(vis, 0.0016, 0)[:, None, None]
        V[:, :3] = c[:, None] + tri * rad
        V[:, 3:] = c[:, None] + tri * rad + np.stack([0.035 * gl * vis, 0 * gl, gl * vis], -1)[:, None]
        lluvia.data.vertices.foreach_set('co', V.reshape(-1))
        lluvia.data.update()
        for o, (fase, i) in zip(anillos, sem):
            n = (t + fase) / 0.5
            q = random.Random(int(n) * 1000 + i)
            k = n % 1
            s = (0.008 + 0.055 * k) * (q.random() < fuerza)
            o.location = (q.uniform(-2.6, 2.6), cy + q.uniform(-3.2, 4.5), 0.001)
            o.scale = (s, s, s * 0.35 * (1 - k))

    def cam_y(t):
        return 0.0 if t < CORTES[3] else (4.0 if t < CORTES[4] else 9.0)

    def cam_en(t):
        c1, c2, c3, c4, c5 = CORTES
        if t < c1:
            k = eio(p01(t, -0.4, c1 + 0.8))
            encuadrar(cam, (lerp(2.3, 1.85, k), lerp(-5.6, -4.3, k), 0.72), (0.10, 0.2, lerp(1.62, 1.38, k)), lens=38, fstop=2.8, foco=(0, 0, 0.7))
        elif t < c2:
            k = p01(t, c1, c2 - c1)
            encuadrar(cam, (lerp(1.30, 1.12, k), lerp(-1.02, -0.62, k), lerp(1.72, 1.60, k)), (lerp(0.04, 0.07, k), lerp(0.0, 0.08, k), 0.88), lens=60, fstop=2.8, foco=(0.10, -0.05, 0.90))
        elif t < c3:
            k = eio(p01(t, c2, c3 - c2))
            encuadrar(cam, (lerp(0.75, 0.35, k), lerp(-3.3, -4.6, k), lerp(0.62, 1.20, k)), (0, 3.0, lerp(1.05, 1.72, k)), lens=lerp(38, 40, k), fstop=4.0, foco=(0, lerp(1.5, 3.2, k), 1.0))
        elif t < c4:
            k = p01(t, c3, c4 - c3)
            y = y_chango(t)
            encuadrar(cam, (0.92, y + 1.42 - 0.08 * k, 0.17), (0.12, y + 0.34, 0.135), lens=80, fstop=2.2, foco=(0.165, y + 0.36, 0.08))
        elif t < c5:
            k = eio(p01(t, c4, c5 - c4))
            encuadrar(cam, (lerp(0.5, 0.25, k), lerp(9.4, 8.5, k), 0.62), (0, 2.0, lerp(1.45, 1.10, k)), lens=60, fstop=1.2, foco=(0, lerp(1.5, 3.8, k), 0.8))
        else:
            k = eout(p01(t, c5, DUR - c5), 2)
            encuadrar(cam, (lerp(0.95, 0.35, k), lerp(4.6, 5.6, k), lerp(0.95, 2.3, k)), (0, TIENDA - 1.0, lerp(1.7, 2.25, k)), lens=34, fstop=4.0, foco=(0, 14.0, 1.0))
    return sc, pose, cam_en


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/carrito/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.view_settings.exposure = 0.35
    sc.cycles.transparent_max_bounces = 24

    def elegir(t, f):
        pose(t)
        cam_en(t)
        return sc

    render_cuadros(args, FPS, elegir)
