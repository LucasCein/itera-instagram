"""
«Regalate tiempo» — sistemas a medida, Nochebuena. Tres regalos se abren y adentro hay un mundo en miniatura (patio,
mesa familiar, laguna); en el cuarto, violeta, se arma solo un local: «eso se puede construir».
Concepto: src/estudio/regalo/CONCEPTO.md. Voz: locucion/regalo (r1@0.4 r2@3.1 r3@8.7 r4@11.5 r5@16.7).

Escala: 1 unidad ≈ 20 cm (cajas de 1 unidad). Mesa en z=0; la cámara mira a +Y.
  Style frames: /opt/bpyenv/bin/python scripts/estudio/regalo.py --out out/regalo/sf --list 40,98,146,190,255,350 --w 1080 --h 1920 --samples 40
  Final:        ... --out out/regalo/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import clamp, lerp, eio, eout, eback, p01, srgb, link, aim  # noqa: F401

from mathutils import Vector

FPS = 24
DUR = 21.0
TOTAL = int(DUR * FPS)
PL = [(0.0, 3.0), (3.0, 4.5), (4.5, 6.55), (6.55, 8.5), (8.5, 11.3),
      (11.3, 13.05), (13.05, 14.6), (14.6, 15.2), (15.2, 15.8), (15.8, 16.4), (16.4, DUR)]   # 22/12: el final ya no es un solo plano
# caja: (x, y, abre en s)
CAJAS = {'patio': (-1.2, 0.12, 2.75), 'cena': (0.0, 0.95, 4.3), 'laguna': (1.2, 0.12, 6.35), 'local': (0.0, -1.05, 8.55)}
PISO = 0.40        # altura del piso de cada mundo dentro de la caja
ALTO = 0.52        # alto de las paredes de la caja
rng = random.Random(24)


# ---------------------------------------------------------------- materiales
def papel_regalo(nombre, base, tipo, c2):
    """Papel de regalo satinado con motivo procedural: lunares, rayas o espigado."""
    m = principled(nombre, base, rough=0.32, coat=0.25)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Object'], sep.inputs[0])
    add = nt.nodes.new('ShaderNodeMath')   # x+y recorre las cuatro caras sin estirarse
    nt.links.new(sep.outputs['X'], add.inputs[0])
    nt.links.new(sep.outputs['Y'], add.inputs[1])

    def mat(op, a, v=None):
        n = nt.nodes.new('ShaderNodeMath')
        n.operation = op
        for i, k in enumerate((a, v)):
            if k is None:
                continue
            if isinstance(k, (int, float)):
                n.inputs[i].default_value = k
            else:
                nt.links.new(k, n.inputs[i])
        return n.outputs[0]
    u, z = add.outputs[0], sep.outputs['Z']
    if tipo == 'rayas':
        fac = mat('GREATER_THAN', mat('SINE', mat('MULTIPLY', u, 48.0)), 0.35)
    elif tipo == 'lunares':
        du = mat('SUBTRACT', mat('FRACT', mat('MULTIPLY', u, 7.0)), 0.5)
        dz = mat('SUBTRACT', mat('FRACT', mat('MULTIPLY', z, 7.0)), 0.5)
        fac = mat('LESS_THAN', mat('ADD', mat('MULTIPLY', du, du), mat('MULTIPLY', dz, dz)), 0.045)
    else:
        zz = mat('PINGPONG', mat('MULTIPLY', u, 10.0), 0.5)
        fac = mat('GREATER_THAN', mat('FRACT', mat('ADD', mat('MULTIPLY', z, 10.0), zz)), 0.72)
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = srgb(base)
    mix.inputs['B'].default_value = srgb(c2)
    nt.links.new(fac, mix.inputs['Factor'])
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m


def cinta_mat(nombre, color):
    m = principled(nombre, color, rough=0.28, coat=0.2)
    m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = 0.4
    return m


def hoja_mat(nombre, color):
    m = principled(nombre, color, rough=0.55)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.15
    return noise_rough(m, 0.55, 0.1, 40)


# ---------------------------------------------------------------- piezas
def follaje(nombre, centro, radio, n, mat, hoja=0.022, aplaste=0.8, padre=None):
    """Copa de hojas sueltas: n hojitas (rombos doblados) repartidas en una esfera irregular, en una sola malla."""
    v, f = [], []
    for _ in range(n):
        d = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
        p = d * radio * rng.uniform(0.55, 1.05)
        p.z *= aplaste
        a = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
        b = a.cross(d).normalized()
        s = hoja * rng.uniform(0.6, 1.2)
        i = len(v)
        v += [p - a * s, p + b * s * 0.45 + d * s * 0.2, p + a * s, p - b * s * 0.45 + d * s * 0.2]
        f.append((i, i + 1, i + 2, i + 3))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(x) for x in v], [], f)
    me.materials.append(mat)
    ob = link(bpy.context.scene, bpy.data.objects.new(nombre, me))
    ob.location = centro
    ob.parent = padre
    return ob


def pino(sc, base, ang, largo, mat, tallo, n=420):
    """Rama de pino apoyada en la mesa: tallo curvo, ramitas laterales y agujas finas."""
    v, f = [], []
    d0 = Vector((math.cos(ang), math.sin(ang), 0))
    lado = Vector((-d0.y, d0.x, 0))

    def eje(u):
        return Vector(base) + d0 * largo * u + lado * largo * 0.12 * math.sin(u * 2.4) + Vector((0, 0, 0.035 + 0.05 * math.sin(u * math.pi)))
    ejes = [[eje(i / 8) for i in range(9)]]
    for k in range(7):
        u = 0.12 + k * 0.12
        q, sg = eje(u), 1 if k % 2 else -1
        l2 = largo * 0.42 * (1 - u * 0.65)
        dd = (d0 * 0.8 + lado * sg * 0.75).normalized()
        ejes.append([q + dd * l2 * j / 5 + Vector((0, 0, 0.02 * math.sin(j / 5 * math.pi))) for j in range(6)])
    for pts in ejes:
        tubo(sc, 'tallo', [tuple(x) for x in pts], 0.0045, tallo, resol=6)
        m = int(n * (1.0 if pts is ejes[0] else 0.45))
        for _ in range(m):
            w = rng.uniform(0.03, 0.999) * (len(pts) - 1)
            i = int(w)
            q = pts[i].lerp(pts[i + 1], w - i)
            t = (pts[i + 1] - pts[i]).normalized()
            rad = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0.25, 0.8)))
            rad = (rad - t * rad.dot(t)).normalized()
            dire = (t * 0.75 + rad).normalized()
            h = rng.uniform(0.045, 0.075)
            an = dire.cross(t).normalized() * 0.0021
            pt = q + dire * h
            pt.z = max(pt.z, 0.004)
            j = len(v)
            v += [q - an, q + an, pt + an * 0.3, pt - an * 0.3]
            f.append((j, j + 1, j + 2, j + 3))
    me = bpy.data.meshes.new('agujas')
    me.from_pydata([tuple(x) for x in v], [], f)
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new('agujas', me))


def cinta_plana(sc, puntos, ancho, mat, n=160, rulo=0):
    """Cinta de raso apoyada en la mesa; `rulo` = vueltas del bucle final."""
    P = [Vector(q) for q in puntos]
    L = []
    for i in range(n + 1):     # Catmull-Rom por los puntos de control
        w = i / n * (len(P) - 1)
        k = min(int(w), len(P) - 2)
        u = w - k
        a, b, c, d = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, len(P) - 1)]
        L.append(0.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    v, f = [], []
    for i, q in enumerate(L):
        t = (L[min(i + 1, n)] - L[max(i - 1, 0)]).normalized()
        an = t.cross(Vector((0, 0, 1))).normalized()
        g = math.radians(38) * math.sin(i / n * 9.0)      # la cinta se tuerce y agarra luz
        an = an * math.cos(g) + Vector((0, 0, 1)) * math.sin(g)
        alza = ancho * 0.5 * abs(math.sin(g)) + 0.004
        for sg in (-1, 1):
            v.append(tuple(q + an * sg * ancho / 2 + Vector((0, 0, alza))))
        if i:
            j = 2 * i
            f.append((j - 2, j - 1, j + 1, j))
    q = L[-1]
    t = (L[-1] - L[-2]).normalized()
    m0 = len(v) // 2 - 1
    for i in range(1, int(rulo * 28) + 1):   # bucle en espiral, de canto
        a = i / 28 * math.tau
        rr = 0.075 * (1 - 0.4 * i / (rulo * 28))
        c = q + t * (rr * math.sin(a)) + Vector((0, 0, rr * (1 - math.cos(a)) + 0.004))
        an = t.cross(Vector((0, 0, 1))).normalized()
        c = c + an * 0.055 * i / 28
        v += [tuple(c - an * ancho / 2), tuple(c + an * ancho / 2)]
        j = 2 * (m0 + i)
        f.append((j - 2, j - 1, j + 1, j))
    me = bpy.data.meshes.new('cinta')
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    ob = link(sc, bpy.data.objects.new('cinta', me))
    md = ob.modifiers.new('esp', 'SOLIDIFY')
    md.thickness = 0.003
    return ob


def mono(sc, mat, padre, r=0.17):
    """Moño: seis lazos de cinta ancha + nudo + dos colas."""
    raiz = link(sc, bpy.data.objects.new('mono', None))
    raiz.parent = padre
    for k in range(6):
        a = k * math.tau / 6
        pts, n = [], 18
        for i in range(n + 1):
            u = i / n * math.tau
            pts.append((r * (0.5 - 0.5 * math.cos(u)), r * 0.42 * math.sin(u) * (0.5 - 0.5 * math.cos(u)) + 0.0))
        v, f = [], []
        for i, (x, z) in enumerate(pts):
            w = 0.018 + 0.03 * math.sin(i / n * math.pi)
            for s in (-w, w):
                v.append((x * math.cos(a) - s * math.sin(a), x * math.sin(a) + s * math.cos(a), z + 0.079 + 0.03 * (k % 2)))
            if i:
                j = 2 * i
                f.append((j - 2, j - 1, j + 1, j))
        me = bpy.data.meshes.new('lazo')
        me.from_pydata(v, [], f)
        me.materials.append(mat)
        for p in me.polygons:
            p.use_smooth = True
        ob = link(sc, bpy.data.objects.new('lazo', me))
        md = ob.modifiers.new('esp', 'SOLIDIFY')
        md.thickness = 0.004
        ob.parent = raiz
    nudo = box(sc, 'nudo', (0.05, 0.05, 0.065), (0, 0, 0.062), mat, bevel=0.02)
    nudo.parent = raiz
    return raiz


def caja(sc, nombre, papel, cinta, interior):
    """Caja de regalo abierta con cinta en las cuatro caras + tapa con moño (objeto aparte, se anima)."""
    x, y, _ = CAJAS[nombre]
    raiz = link(sc, bpy.data.objects.new('caja_' + nombre, None))
    raiz.location = (x, y, 0)
    e = 0.022
    piezas = [box(sc, 'fondo', (0.97, 0.97, e), (0, 0, e / 2 + 0.002), papel)]
    for s in (-1, 1):
        piezas.append(box(sc, 'par', (e, 1, ALTO), (s * (0.5 - e / 2), 0, ALTO / 2), papel, bevel=0.004))
        piezas.append(box(sc, 'par', (1 - 2 * e, e, ALTO), (0, s * (0.5 - e / 2), ALTO / 2), papel, bevel=0.004))
        piezas.append(box(sc, 'forro', (0.002, 1 - 2 * e, ALTO - 0.01), (s * (0.5 - e - 0.001), 0, ALTO / 2), interior))
        piezas.append(box(sc, 'forro', (1 - 2 * e, 0.002, ALTO - 0.01), (0, s * (0.5 - e - 0.001), ALTO / 2), interior))
        piezas.append(box(sc, 'cin', (0.11, 0.004, ALTO), (0, s * 0.502, ALTO / 2), cinta))
        piezas.append(box(sc, 'cin', (0.004, 0.11, ALTO), (s * 0.502, 0, ALTO / 2), cinta))
    for p in piezas:
        p.parent = raiz
    tapa = link(sc, bpy.data.objects.new('tapa_' + nombre, None))
    tapa.parent = raiz
    tapa.location = (0, 0, ALTO)
    h = 0.13
    ts = [box(sc, 'tapa', (1.05, 1.05, 0.024), (0, 0, 0.012), papel, bevel=0.006)]
    for s in (-1, 1):
        ts.append(box(sc, 'falda', (0.02, 1.05, h), (s * 0.516, 0, -h / 2 + 0.012), papel, bevel=0.004))
        ts.append(box(sc, 'falda', (1.05, 0.02, h), (0, s * 0.516, -h / 2 + 0.012), papel, bevel=0.004))
        ts.append(box(sc, 'cin', (0.11, 0.004, h), (0, s * 0.528, -h / 2 + 0.012), cinta))
        ts.append(box(sc, 'cin', (0.004, 0.11, h), (s * 0.528, 0, -h / 2 + 0.012), cinta))
    ts += [box(sc, 'cin', (0.11, 1.056, 0.004), (0, 0, 0.026), cinta), box(sc, 'cin', (1.056, 0.11, 0.004), (0, 0, 0.027), cinta)]
    for p in ts:
        p.parent = tapa
    mono(sc, cinta, tapa)
    mundo = link(sc, bpy.data.objects.new('mundo_' + nombre, None))
    mundo.parent = raiz
    return raiz, tapa, mundo


class Set:
    """Atajos para armar un mundo: cada pieza queda colgada de `padre`."""
    def __init__(self, sc, padre):
        self.sc, self.p = sc, padre

    def b(self, size, loc, mat, bevel=0.003, rot=None):
        o = box(self.sc, 'p', size, loc, mat, bevel=bevel, seg=2)
        if rot:
            o.rotation_euler = [math.radians(a) for a in rot]
        o.parent = self.p
        return o

    def c(self, r, h, loc, mat, rot=(0, 0, 0), verts=32, bevel=0.0):
        o = cyl('c', r, h, loc, mat, verts=verts, bevel=bevel, rot=[math.radians(a) for a in rot])
        o.parent = self.p
        return o

    def e(self, r, loc, mat, esc=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=16, location=loc)
        o = bpy.context.active_object
        o.scale = esc
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat)
        o.parent = self.p
        return o

    def t(self, puntos, radio, mat):
        o = tubo(self.sc, 't', puntos, radio, mat, resol=12)
        o.parent = self.p
        return o

    def h(self, centro, radio, n, mat, **k):
        return follaje('h', centro, radio, n, mat, padre=self.p, **k)

    def luz(self, loc, energia, color, radio=0.03):
        l = bpy.data.lights.new('l', 'POINT')
        l.energy, l.color, l.shadow_soft_size = energia, srgb(color)[:3], radio
        o = link(self.sc, bpy.data.objects.new('l', l))
        o.location = loc
        o.parent = self.p
        return l


def patio(s, M):
    """Una tarde libre: patio de baldosas con parra, reposera rayada, mate y termo."""
    s.b((0.95, 0.95, 0.03), (0, 0, -0.015), M['junta'], bevel=0)
    for i in range(9):
        for j in range(9):
            s.b((0.1, 0.1, 0.008), (-0.424 + i * 0.106, -0.424 + j * 0.106, 0.004), M['bald1'] if (i + j) % 2 else M['bald2'], bevel=0.0015)
    s.b((0.95, 0.04, 0.5), (0, 0.45, 0.25), M['cal'], bevel=0.008)
    s.b((0.04, 0.9, 0.5), (-0.45, 0, 0.25), M['cal'], bevel=0.008)
    s.b((0.95, 0.07, 0.02), (0, 0.45, 0.51), M['teja'], bevel=0.006)
    # puerta y ventana con postigos
    s.b((0.19, 0.012, 0.36), (0.22, 0.426, 0.18), M['verde'], bevel=0.003)
    for k in range(3):
        s.b((0.15, 0.006, 0.09), (0.22, 0.418, 0.07 + k * 0.11), M['verde2'], bevel=0.003)
    s.e(0.009, (0.29, 0.408, 0.18), M['bronce'])
    s.b((0.17, 0.012, 0.17), (-0.12, 0.426, 0.28), M['vidrio_calido'], bevel=0)
    for d in (-1, 1):
        s.b((0.075, 0.01, 0.19), (-0.12 + d * 0.13, 0.422, 0.28), M['verde'], bevel=0.002)
    # pérgola con parra
    for x in (-0.38, 0.38):
        s.b((0.026, 0.026, 0.62), (x, -0.12, 0.31), M['madera'])
        s.b((0.03, 0.66, 0.03), (x, 0.16, 0.635), M['madera'])
    for k in range(6):
        s.b((0.88, 0.018, 0.022), (0, -0.12 + k * 0.11, 0.66), M['madera'])
    for k in range(9):
        s.h((rng.uniform(-0.38, 0.38), rng.uniform(0.02, 0.42), 0.69 + rng.uniform(-0.02, 0.03)), 0.11, 260, M['hoja1'] if k % 2 else M['hoja2'], aplaste=0.45, hoja=0.02)
    for k in range(4):   # racimos
        x, y = -0.25 + k * 0.17, 0.0 + 0.09 * (k % 2)
        for n in range(16):
            s.e(0.009, (x + rng.uniform(-0.016, 0.016), y + rng.uniform(-0.016, 0.016), 0.61 - n * 0.0035), M['uva'])
    # reposera
    lona = M['lona']
    for y in (-0.1, 0.1):
        s.b((0.4, 0.014, 0.014), (0.0, -0.16 + y, 0.1), M['madera_c'], rot=(0, -28, 0))
        s.b((0.34, 0.014, 0.014), (0.02, -0.16 + y, 0.09), M['madera_c'], rot=(0, 32, 0))
    n = 14
    for i in range(n):   # lona combada en franjas de color
        u0, u1 = i / n, (i + 1) / n
        def pto(u):
            return Vector((-0.17 + 0.35 * u, 0, 0.19 - 0.2 * math.sin(u * math.pi * 0.62) + 0.13 * u ** 2.6 - 0.0))
        a, b = pto(u0), pto(u1)
        d = b - a
        s.b((d.length + 0.002, 0.185, 0.005), ((a.x + b.x) / 2, -0.16, (a.z + b.z) / 2), lona[i % 2], bevel=0, rot=(0, -math.degrees(math.atan2(d.z, d.x)), 0))
    # mesita con mate y termo
    s.c(0.075, 0.012, (0.29, -0.24, 0.14), M['madera_c'], bevel=0.003)
    for k in range(3):
        a = k * math.tau / 3
        s.c(0.007, 0.14, (0.29 + 0.045 * math.cos(a), -0.24 + 0.045 * math.sin(a), 0.07), M['madera_c'], verts=12)
    s.e(0.024, (0.265, -0.255, 0.168), M['mate'], (1, 1, 1.05))
    s.c(0.017, 0.006, (0.265, -0.255, 0.19), M['yerba'])
    s.t([(0.265, -0.255, 0.18), (0.275, -0.262, 0.215), (0.285, -0.268, 0.235)], 0.0024, M['bronce'])
    s.c(0.02, 0.085, (0.32, -0.225, 0.19), M['termo'], bevel=0.004)
    s.c(0.013, 0.02, (0.32, -0.225, 0.241), M['negro'], bevel=0.003)
    # macetas
    for x, y, r, m in ((-0.34, -0.33, 0.055, 'flor1'), (-0.36, 0.3, 0.065, 'hoja2'), (0.4, 0.33, 0.055, 'flor2'), (-0.36, -0.02, 0.045, 'hoja1')):
        s.c(r, r * 1.5, (x, y, r * 0.75 + 0.008), M['teja'], bevel=0.006)
        s.h((x, y, r * 2.4), r * 1.35, 240, M['hoja1'], hoja=0.02, aplaste=0.95)
        if m.startswith('flor'):
            s.h((x, y, r * 2.6), r * 1.45, 60, M[m], hoja=0.017)
    s.luz((-0.12, 0.38, 0.3), 0.7, '#FFC98A')


def cena(s, M):
    """Una cena sin el celular: mesa larga bajo guirnaldas, copas, velas, pan dulce; el teléfono, boca abajo."""
    for i in range(12):
        s.b((0.076, 0.95, 0.03), (-0.434 + i * 0.079, 0, -0.012), M['madera'] if i % 3 else M['madera_c'], bevel=0.003)
    for x in (-0.44, 0.44):
        for k in range(8):
            s.h((x, -0.42 + k * 0.12, 0.09), 0.075, 220, M['hoja1'] if k % 2 else M['hoja2'], hoja=0.018, aplaste=1.2)
    for k in range(8):
        s.h((-0.42 + k * 0.12, 0.44, 0.13), 0.085, 240, M['hoja2'] if k % 2 else M['hoja1'], hoja=0.018, aplaste=1.5)
    # postes y guirnaldas
    P = [(-0.4, -0.38), (0.4, -0.38), (0.4, 0.38), (-0.4, 0.38)]
    for x, y in P:
        s.c(0.011, 0.72, (x, y, 0.36), M['madera'], verts=16)
    tramos = [(P[0], P[2]), (P[1], P[3]), (P[3], P[2]), (P[0], P[3]), (P[1], P[2])]
    for a, b in tramos:
        pts = []
        for i in range(10):
            u = i / 9
            z = 0.71 - 0.13 * math.sin(u * math.pi)
            q = (lerp(a[0], b[0], u), lerp(a[1], b[1], u), z)
            pts.append(q)
            if 0 < i < 9:
                s.c(0.006, 0.012, (q[0], q[1], z - 0.008), M['negro'], verts=12)
                s.e(0.0125, (q[0], q[1], z - 0.024), M['foquito'])
        s.t(pts, 0.0022, M['negro'])
    # mesa con mantel que cae
    s.b((0.27, 0.62, 0.014), (0, 0, 0.2), M['mantel'], bevel=0.004)
    for d in (-1, 1):
        s.b((0.005, 0.62, 0.07), (d * 0.135, 0, 0.168), M['mantel'], bevel=0.002)
        s.b((0.27, 0.005, 0.07), (0, d * 0.31, 0.168), M['mantel'], bevel=0.002)
        for y in (-0.25, 0.25):
            s.b((0.02, 0.02, 0.19), (d * 0.1, y, 0.1), M['madera_c'])
    s.b((0.08, 0.6, 0.002), (0, 0, 0.2085), M['camino'], bevel=0)
    for k in range(4):
        y = -0.225 + k * 0.15
        for d in (-1, 1):
            s.c(0.038, 0.005, (d * 0.085, y, 0.21), M['loza'], bevel=0.002)
            s.c(0.026, 0.003, (d * 0.085, y, 0.214), M['plato2'], bevel=0.001)
            s.c(0.0022, 0.03, (d * 0.052, y + 0.045, 0.223), M['cristal'], verts=12)
            s.c(0.012, 0.028, (d * 0.052, y + 0.045, 0.25), M['cristal'], verts=24, bevel=0.003)
            s.c(0.0105, 0.016, (d * 0.052, y + 0.045, 0.246), M['vino'], verts=24)
            for q in (-1, 1):
                s.b((0.034, 0.003, 0.002), (d * 0.085, y + q * 0.045, 0.2095), M['bronce'], bevel=0)
            # silla
            x = d * 0.2
            s.b((0.085, 0.085, 0.01), (x, y, 0.12), M['madera_c'])
            s.b((0.01, 0.085, 0.1), (x + d * 0.04, y, 0.19), M['madera_c'], rot=(0, d * 8, 0))
            for px in (-0.035, 0.035):
                for py in (-0.035, 0.035):
                    s.b((0.008, 0.008, 0.12), (x + px, y + py, 0.06), M['madera_c'], bevel=0)
    # centro: velas, pan dulce, sidra, ramas
    for y in (-0.15, 0.0, 0.15):
        s.c(0.009, 0.045, (0.012, y, 0.23), M['cera'], bevel=0.002)
        s.e(0.0065, (0.012, y, 0.262), M['llama'], (1, 1, 1.9))
        s.h((-0.01, y + 0.03, 0.218), 0.028, 90, M['hoja1'], hoja=0.012, aplaste=0.4)
    s.c(0.034, 0.045, (0.0, 0.075, 0.231), M['pan'], bevel=0.006)
    s.e(0.037, (0.0, 0.075, 0.255), M['pan'], (1, 1, 0.55))
    s.e(0.03, (0.0, 0.075, 0.266), M['loza'], (1, 1, 0.4))
    s.c(0.014, 0.07, (-0.02, -0.075, 0.244), M['botella'], bevel=0.004)
    s.c(0.0055, 0.035, (-0.02, -0.075, 0.292), M['oro'], verts=16)
    s.b((0.024, 0.048, 0.004), (0.115, -0.285, 0.21), M['negro'], bevel=0.0015, rot=(0, 0, 20))
    s.luz((0, 0, 0.55), 3.2, '#FFC27A', 0.12)


def laguna(s, M):
    """Un domingo entero: laguna con muelle, bote, carpa encendida, fogón y árboles."""
    s.b((0.95, 0.95, 0.03), (0, 0, -0.03), M['arena'], bevel=0)
    s.b((0.95, 0.6, 0.012), (0, -0.175, -0.004), M['agua'], bevel=0)
    # costa irregular de pasto
    for k in range(26):
        x = -0.45 + k * 0.036
        s.e(0.09, (x, 0.3 + 0.045 * math.sin(k * 0.9), -0.035), M['pasto'], (1, 1.5, 0.75))
    s.b((0.95, 0.2, 0.06), (0, 0.375, 0.0), M['pasto'], bevel=0.015)
    for k in range(26):
        s.h((rng.uniform(-0.45, 0.45), rng.uniform(0.22, 0.45), 0.034), 0.035, 70, M['hoja2' if k % 2 else 'hoja1'], hoja=0.012, aplaste=0.5)
    # árboles
    for x, y, h in ((-0.37, 0.36, 0.36), (-0.2, 0.42, 0.28), (0.39, 0.38, 0.4), (0.27, 0.43, 0.27)):
        s.c(0.014, h, (x, y, h / 2), M['madera'], verts=14)
        for q in range(5):
            s.h((x + rng.uniform(-0.05, 0.05), y + rng.uniform(-0.04, 0.03), h + rng.uniform(-0.05, 0.09)), 0.085, 330, M['hoja1' if q % 2 else 'hoja2'], hoja=0.019)
    # carpa (dos aguas) con luz adentro
    for d in (-1, 1):
        s.b((0.004, 0.17, 0.175), (0.05 + d * 0.05, 0.33, 0.105), M['carpa'], bevel=0, rot=(0, -d * 35, 0))
    s.b((0.19, 0.15, 0.006), (0.05, 0.33, 0.033), M['camino'], bevel=0.002)
    s.luz((0.05, 0.33, 0.08), 0.6, '#FFB45E')
    # fogón
    for k in range(9):
        a = k * math.tau / 9
        s.e(0.011, (-0.12 + 0.034 * math.cos(a), 0.27 + 0.034 * math.sin(a), 0.036), M['piedra'], (1, 1, 0.8))
    for k in range(3):
        s.c(0.006, 0.05, (-0.12, 0.27, 0.045), M['madera'], rot=(70, 0, k * 60), verts=10)
    for k in range(4):
        s.e(0.011, (-0.12 + rng.uniform(-0.008, 0.008), 0.27, 0.06 + k * 0.009), M['llama'], (1 - k * 0.2, 1 - k * 0.2, 1.7))
    s.luz((-0.12, 0.25, 0.09), 0.45, '#FF9A3C')
    # muelle
    for k in range(13):
        s.b((0.12, 0.026, 0.008), (0.24, 0.21 - k * 0.031, 0.045), M['madera_c'], bevel=0.0015, rot=(0, 0, rng.uniform(-1.5, 1.5)))
    for k in range(4):
        for d in (-1, 1):
            s.c(0.008, 0.09, (0.24 + d * 0.056, 0.19 - k * 0.115, 0.02), M['madera'], verts=12)
    # bote: casco por secciones
    v, f = [], []
    n, m = 14, 9
    for i in range(n + 1):
        u = i / n * 2 - 1
        w = 0.062 * max(0.02, (1 - abs(u) ** 2.4))
        sube = 0.022 * u * u
        for j in range(m):
            a = math.pi * j / (m - 1)
            v.append((w * math.cos(a), u * 0.16, 0.036 + sube - 0.044 * math.sin(a) * (1 - 0.35 * u * u)))
    for i in range(n):
        for j in range(m - 1):
            q = i * m + j
            f.append((q, q + 1, q + m + 1, q + m))
    me = bpy.data.meshes.new('bote')
    me.from_pydata(v, [], f)
    me.materials.append(M['bote'])
    for p in me.polygons:
        p.use_smooth = True
    bote = link(s.sc, bpy.data.objects.new('bote', me))
    md = bote.modifiers.new('esp', 'SOLIDIFY')
    md.thickness = 0.006
    bote.parent = s.p
    bote.location = (-0.12, -0.17, 0.012)
    bote.rotation_euler = (0, 0, math.radians(38))
    for y in (-0.06, 0.05):
        b = box(s.sc, 'banco', (0.108, 0.026, 0.006), (0, y, 0.032), M['madera_c'], bevel=0.001)
        b.parent = bote
    for d in (-1, 1):
        r = cyl('remo', 0.003, 0.24, (d * 0.075, 0, 0.044), M['madera_c'], verts=10, rot=(math.radians(75), 0, math.radians(d * 50)))
        r.parent = bote
    for k in range(18):   # juncos
        x = -0.43 + rng.uniform(0, 0.09)
        s.c(0.0025, 0.13, (x, rng.uniform(-0.1, 0.18), 0.06), M['hoja2'], verts=6, rot=(rng.uniform(-8, 8), rng.uniform(-8, 8), 0))
    return bote


def local(s, M):
    """El local que se arma solo. Devuelve [(pieza, retardo)] para animar la caída de cada parte."""
    A = []

    def ad(ob, t):
        A.append((ob, ob.location.copy(), t))
        return ob
    s.b((0.95, 0.95, 0.03), (0, 0, -0.015), M['vereda'], bevel=0.003)
    for k in range(5):
        s.b((0.003, 0.95, 0.002), (-0.32 + k * 0.16, 0, 0.001), M['junta'], bevel=0)
    ad(s.b((0.72, 0.42, 0.03), (0, 0.14, 0.015), M['madera_c']), 0.0)
    ad(s.b((0.72, 0.025, 0.46), (0, 0.34, 0.26), M['pared_v']), 0.15)
    for k, d in enumerate((-1, 1)):
        ad(s.b((0.025, 0.42, 0.46), (d * 0.3475, 0.14, 0.26), M['pared_v']), 0.27 + k * 0.1)
    # frente: zócalo, columnas, vidriera, puerta
    ad(s.b((0.4, 0.025, 0.1), (-0.14, -0.06, 0.08), M['madera']), 0.45)
    for k, x in enumerate((-0.335, 0.075, 0.335)):
        ad(s.b((0.03, 0.03, 0.42), (x, -0.06, 0.24), M['madera']), 0.52 + k * 0.07)
    ad(s.b((0.38, 0.006, 0.26), (-0.13, -0.06, 0.26), M['cristal'], bevel=0), 0.72)
    ad(s.b((0.2, 0.02, 0.37), (0.205, -0.056, 0.215), M['puerta']), 0.8)
    ad(s.b((0.13, 0.008, 0.22), (0.205, -0.068, 0.26), M['vidrio_calido'], bevel=0), 0.86)
    ad(s.e(0.01, (0.135, -0.078, 0.2), M['oro']), 0.95)
    # interior: estantes con cajitas y mostrador
    for k in range(3):
        ad(s.b((0.62, 0.07, 0.012), (0, 0.3, 0.16 + k * 0.1), M['madera_c']), 0.6 + k * 0.06)
        for q in range(9):
            c = M[('kraft', 'loza', 'violeta', 'verde2', 'camino')[(q * 3 + k) % 5]]
            h = rng.uniform(0.035, 0.065)
            ad(s.b((0.045, 0.045, h), (-0.27 + q * 0.067, 0.295, 0.167 + k * 0.1 + h / 2), c, bevel=0.003), 0.85 + 0.03 * q + 0.06 * k)
    ad(s.b((0.26, 0.08, 0.14), (-0.12, 0.12, 0.1), M['madera']), 0.7)
    # cornisa, toldo, cartel, techo
    ad(s.b((0.78, 0.46, 0.03), (0, 0.13, 0.5), M['madera']), 1.05)
    ad(s.b((0.7, 0.02, 0.085), (0, -0.075, 0.445), M['violeta'], bevel=0.005), 1.2)
    tx = text_obj('cartel', 'TU NEGOCIO', 0.066, 0.004, M['letra'], font=os.path.join('/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'))
    link(s.sc, tx)
    tx.rotation_euler = (math.radians(90), 0, 0)
    tx.location = (0, -0.09, 0.445)
    tx.parent = s.p
    ad(tx, 1.32)
    for k in range(12):
        ad(s.b((0.058, 0.2, 0.006), (-0.325 + k * 0.059, -0.155, 0.36), M['lona'][k % 2], bevel=0.001, rot=(24, 0, 0)), 1.25 + k * 0.035)
    for k, (x, y) in enumerate(((-0.4, -0.2), (0.4, -0.2))):
        ad(s.c(0.045, 0.07, (x, y, 0.035), M['teja'], bevel=0.005), 1.5)
        ad(s.h((x, y, 0.14), 0.085, 420, M['hoja1'], hoja=0.018, aplaste=1.1), 1.58 + k * 0.08)
    ad(s.b((0.12, 0.006, 0.12), (-0.24, -0.33, 0.07), M['negro'], rot=(-12, 0, 8)), 1.65)
    for k, (txt, tam) in enumerate((('HOY', 0.024), ('ABIERTO', 0.024))):   # pizarra de la vereda
        tz = text_obj('pizarra', txt, tam, 0.0006, M['cal'], font='/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf')
        link(s.sc, tz)
        z = 0.022 - k * 0.036
        tz.rotation_euler = (math.radians(78), 0, math.radians(8))
        tz.location = (-0.24 + 0.0055 * math.sin(math.radians(8)), -0.33 - 0.0055 + z * math.sin(math.radians(12)), 0.07 + z)
        tz.parent = s.p
        ad(tz, 1.65)
    l = s.luz((-0.05, 0.08, 0.4), 0.0, '#FFC27A', 0.08)
    return A, l


# ---------------------------------------------------------------- escena
def construir(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'REGALOS'
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.view_settings.exposure = 0.25
    sc.render.use_persistent_data = True
    cielo_color(sc, '#241733', 0.35)
    o = {}
    pr = principled
    agua = noise_rough(pr('agua', '#1E5A63', rough=0.06, coat=1.0), 0.05, 0.03, 26, bump=0.12)
    M = dict(
        junta=pr('junta', '#B8A48C', 0.9), bald1=noise_rough(pr('bald1', '#C2694A', 0.5), 0.5, 0.15, 30), bald2=noise_rough(pr('bald2', '#E7D3B1', 0.5), 0.5, 0.15, 30),
        cal=yeso('cal', '#F3E8D6', 60, 0.15), teja=noise_rough(pr('teja', '#B4583A', 0.75), 0.75, 0.1, 40, bump=0.08), verde=pr('verde', '#2F6B57', 0.45), verde2=pr('verde2', '#3F8069', 0.45),
        bronce=metal('bronce', '#C49A55', 0.28), vidrio_calido=pr('vc', '#FFD9A0', 0.2, emit='#FFB765', emit_str=0.75), madera=madera('m1', '#6E4529', '#472B19', 1.6), madera_c=madera('m2', '#B98654', '#8F6239', 1.8),
        hoja1=hoja_mat('hoja1', '#6BA84A'), hoja2=hoja_mat('hoja2', '#438A45'), flor1=hoja_mat('flor1', '#D9418B'), flor2=hoja_mat('flor2', '#F2B632'), uva=pr('uva', '#4A2463', 0.25, coat=0.5),
        lona=(tela('lona1', '#F5EEDF'), tela('lona2', '#663ADA')), mate=noise_rough(pr('mate', '#6B3F22', 0.35), 0.35, 0.1, 30), yerba=pr('yerba', '#5E7A2E', 0.95), termo=metal('termo', '#3E6E62', 0.3), negro=pr('negro', '#15131A', 0.3),
        foquito=pr('foquito', '#FFE3B0', 0.3, emit='#FFB450', emit_str=7), mantel=tela('mantel', '#F6F1E8'), camino=tela('camino', '#B23A3F'), loza=ceramica('loza', '#F7F3EA'), plato2=ceramica('plato2', '#D9A25C'),
        cristal=vidrio('cristal', rough=0.03), vino=pr('vino', '#6E1530', 0.1, coat=1.0), cera=pr('cera', '#F8EBD0', 0.5), llama=pr('llama', '#FFD27A', 0.4, emit='#FFB347', emit_str=18), pan=noise_rough(pr('pan', '#A8622B', 0.6), 0.6, 0.15, 50, bump=0.15),
        botella=pr('botella', '#1F4A2E', 0.08, coat=1.0), oro=metal('oro', '#E2B65A', 0.22), arena=pr('arena', '#CBB286', 0.95), agua=agua, pasto=noise_rough(pr('pasto', '#5C8A3C', 0.9), 0.9, 0.1, 120, bump=0.4), carpa=tela('carpa', '#E8A23D'),
        piedra=pr('piedra', '#7D7A78', 0.85), bote=pr('bote', '#C8443A', 0.3, coat=0.5), vereda=noise_rough(pr('vereda', '#BDB6AB', 0.8), 0.8, 0.1, 60, bump=0.08), pared_v=yeso('pared_v', '#EFE6F7', 70, 0.12), puerta=pr('puerta', '#382078', 0.3, coat=0.4),
        letra=pr('letra', '#FFF3DC', 0.4, emit='#FFE9C4', emit_str=0.9), violeta=pr('violeta', '#663ADA', 0.3, coat=0.4), kraft=pr('kraft', '#B98F5E', 0.85),
    )
    # mesa y fondo: roble oscuro + pared verde inglés con guirnalda desenfocada
    box(sc, 'mesa', (18, 14, 0.2), (0, -2.0, -0.1), madera('mesa', '#5E3823', '#3A2114', 1.1, 0.35), bevel=0.02)
    box(sc, 'pared', (16, 0.2, 8), (0, 5.2, 3), yeso('pared', '#1F3D35', 20, 0.1))
    bok = [pr('bk0', '#FFD08A', emit='#FFA63E', emit_str=7), pr('bk1', '#B79BFF', emit='#7A48FF', emit_str=7)]
    for k in range(70):
        x = -4.6 + (k % 24) * 0.4
        fila = k // 24
        z = 1.2 + fila * 1.15 - 0.45 * math.sin((k % 8) / 8 * math.pi) + rng.uniform(-0.05, 0.05)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, segments=32, ring_count=20, location=(x + fila * 0.17, 4.7, z))
        bpy.context.active_object.data.materials.append(bok[0] if k % 5 else bok[1])

    papeles = dict(patio=papel_regalo('p1', '#F1E6D2', 'rayas', '#C9493F'), cena=papel_regalo('p2', '#1F5243', 'lunares', '#EBC777'),
                   laguna=papel_regalo('p3', '#C9493F', 'espiga', '#F1E6D2'), local=papel_regalo('p4', '#663ADA', 'lunares', '#8F6BF0'))
    cintas = dict(patio=cinta_mat('c1', '#2F6B57'), cena=cinta_mat('c2', '#D2433B'), laguna=cinta_mat('c3', '#E2B65A'), local=cinta_mat('c4', '#F4F0FC'))
    interior = pr('forro', '#EADFCB', 0.8)
    o['cajas'] = {}
    for n in CAJAS:
        raiz, tapa, mundo = caja(sc, n, papeles[n], cintas[n], interior)
        o['cajas'][n] = (raiz, tapa, mundo)
        s = Set(sc, mundo)
        if n == 'patio':
            patio(s, M)
        elif n == 'cena':
            cena(s, M)
        elif n == 'laguna':
            o['bote'] = laguna(s, M)
        else:
            o['partes'], o['luz_local'] = local(s, M)
    # sobre la mesa: rollos de papel, carrete de cinta, tijera, ramas, bolitas
    for x, y, m, g in ((-2.75, 0.9, papeles['cena'], 20), (-2.6, 1.15, papeles['patio'], 26), (2.7, 1.0, papeles['local'], -24)):
        cyl('rollo', 0.09, 1.5, (x, y, 0.09), m, verts=48, rot=(math.radians(90), 0, math.radians(g)))
    for x, y, c in ((-1.0, -1.25, 'laguna'), (1.25, -1.2, 'cena')):
        cyl('carrete', 0.13, 0.1, (x, y, 0.13), cintas[c], verts=64, rot=(math.radians(90), 0, math.radians(35 if x < 0 else -30)))
        for d in (-1, 1):
            a = math.radians(35 if x < 0 else -30)
            cyl('disco', 0.16, 0.012, (x - d * 0.056 * math.sin(-a), y - d * 0.056 * math.cos(a), 0.16), M['kraft'], verts=64, bevel=0.003, rot=(math.radians(90), 0, a))
    cinta_plana(sc, [(-1.05, -1.4, 0), (-0.75, -1.85, 0), (-0.25, -1.72, 0), (0.15, -2.0, 0), (0.62, -1.88, 0)], 0.075, cintas['laguna'], rulo=2.4)
    cinta_plana(sc, [(1.35, -1.35, 0), (1.15, -1.75, 0), (0.98, -2.15, 0), (1.25, -2.5, 0)], 0.075, cintas['cena'], rulo=1.6)
    for x, y, r, m in ((-0.72, -0.72, 0.085, 'oro'), (0.78, -0.62, 0.1, 'violeta'), (0.95, -0.8, 0.07, 'oro'), (-0.86, 0.75, 0.1, 'bote'), (0.8, 0.95, 0.09, 'oro'), (2.3, -0.6, 0.09, 'violeta'), (-2.3, -0.65, 0.09, 'oro')):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=32, location=(x, y, r))
        b = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        b.data.materials.append(M[m])
        cyl('capuchon', r * 0.22, r * 0.25, (x, y + r * 0.25, r * 1.98), M['oro'], verts=24)
    aguja, tallo = hoja_mat('aguja', '#2F7A48'), pr('tallo', '#5B3A22', 0.8)
    baya = pr('baya', '#D22B2B', 0.18, coat=0.8)
    for x, y, a, l in ((-0.55, -1.3, 2.75, 0.62), (-0.6, -1.12, 2.2, 0.5), (0.6, -1.25, 0.25, 0.6), (0.62, -1.1, 0.85, 0.48),
                       (2.05, 0.5, 0.2, 0.5), (-2.05, 0.5, 2.9, 0.5)):
        pino(sc, (x, y, 0), a, l, aguja, tallo)
        for k in range(4):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.021, segments=24, ring_count=16, location=(x + 0.13 * math.cos(a) + rng.uniform(-0.05, 0.05), y + 0.13 * math.sin(a) + rng.uniform(-0.05, 0.05), 0.07 + rng.uniform(0, 0.03)))
            bpy.ops.object.shade_smooth()
            bpy.context.active_object.data.materials.append(baya)

    o['clave'] = area(sc, 'clave', 2.6, 210, '#FFE2BC', (-3.0, -2.2, 4.2), (0, 0, 0.3), sy=1.6)[0]
    o['relleno'] = area(sc, 'relleno', 4.0, 45, '#BBA6FF', (4.0, -2.0, 2.2), (0, 0, 0.3))[0]
    o['contra'] = area(sc, 'contra', 3.0, 230, '#FFC387', (1.8, 3.8, 3.2), (0, 0, 0.3), sy=1.0)[0]
    o['frente'] = area(sc, 'frente', 2.2, 70, '#FFD9AE', (-1.6, -5.2, 2.2), (0, -1.0, 0.3), sy=1.2)[0]
    cam, cd = camara(sc, 50)
    cd.clip_start = 0.01
    o['cam'] = cam
    return sc, o


# ---------------------------------------------------------------- animación
def objetos(o, t):
    for n, (raiz, tapa, mundo) in o['cajas'].items():
        ta = CAJAS[n][2]
        k = p01(t, ta, 0.75)
        # la tapa salta, gira y queda apoyada detrás de la caja
        e = eio(k)
        tapa.location = (0.0, lerp(0, 0.74, e), ALTO + 0.62 * math.sin(math.pi * min(1, k * 1.0)) * (1 - 0.0 * k) - 0.13 * e + 0.0)
        tapa.rotation_euler = (math.radians(-78) * e, 0, 0)
        # el mundo sube desde el fondo con un rebote corto
        s = p01(t, ta + 0.12, 0.8)
        v = eback(s, 1.1)
        mundo.location = (0, 0, lerp(0.03, PISO + (0.07 if n == 'local' else 0), v))
        f = 0.35 + 0.65 * clamp(v, 0, 1.05)
        mundo.scale = (1, 1, f)
        # anticipación: la caja tiembla antes de abrirse
        w = clamp(1 - abs(t - (ta - 0.18)) / 0.2)
        raiz.rotation_euler = (0, 0, math.radians(2.2) * w * math.sin(t * 60))
    b = o['bote']
    b.location.z = 0.012 + 0.004 * math.sin(t * 2.2)
    b.rotation_euler = (math.radians(1.6) * math.sin(t * 1.7), math.radians(2.4) * math.sin(t * 2.1), math.radians(38 + 3 * math.sin(t * 0.6)))
    t0 = CAJAS['local'][2] + 0.45
    for ob, dest, d in o['partes']:
        k = p01(t, t0 + d * 0.95, 0.34)
        ob.hide_render = k <= 0
        ob.location = dest + Vector((0, 0, 0.55 * (1 - eout(k, 3))))
    o['luz_local'].energy = 4.5 * eio(p01(t, t0 + 1.75, 0.35))


def camara_en(o, t):
    cam = o['cam']
    i = next((n for n, (a, b) in enumerate(PL) if a <= t < b), len(PL) - 1)
    a, b = PL[i]
    k = (t - a) / (b - a)

    def rel(n, v):
        x, y, _ = CAJAS[n]
        return (x + v[0], y + v[1], v[2])
    if i == 0:    # rasante entre los regalos cerrados
        grua(cam, k, (-0.75, -3.3, 0.72), (0.12, -4.55, 1.3), (-0.12, -0.6, 0.62), (0.0, 0.0, 0.6), lens=42, fstop=0.8, foco=(0, -1.45, 0.4))
    elif i == 1:
        grua(cam, k, rel('patio', (0.75, -1.9, 1.5)), rel('patio', (0.45, -1.6, 1.32)), rel('patio', (0, 0, 0.62)), rel('patio', (0, 0.02, 0.66)), lens=48, fstop=0.8, foco=rel('patio', (0, -0.15, 0.55)))
    elif i == 2:
        grua(cam, k, rel('cena', (-0.75, -1.75, 1.35)), rel('cena', (0.25, -1.75, 1.2)), rel('cena', (0, 0, 0.7)), rel('cena', (0, 0, 0.7)), lens=50, fstop=0.8, foco=rel('cena', (0, -0.2, 0.62)))
    elif i == 3:
        grua(cam, k, rel('laguna', (-0.35, -1.45, 1.95)), rel('laguna', (-0.6, -1.65, 1.25)), rel('laguna', (0, -0.02, 0.5)), rel('laguna', (0, 0.05, 0.58)), lens=48, fstop=0.8, foco=rel('laguna', (-0.05, -0.05, 0.45)))
    elif i == 4:  # el local se arma
        grua(cam, k, rel('local', (0.6, -1.95, 1.5)), rel('local', (-0.35, -2.0, 1.2)), rel('local', (0, 0, 0.55)), rel('local', (0, 0.05, 0.66)), lens=48, fstop=1.0, foco=rel('local', (0, -0.1, 0.62)))
    elif i == 5:  # el local, muy cerca: de la puerta al cartel
        grua(cam, k, rel('local', (0.32, -0.98, 0.74)), rel('local', (-0.2, -1.12, 0.95)), rel('local', (0.05, -0.1, 0.66)), rel('local', (0, 0, 0.84)), lens=46, fstop=2.2, foco=rel('local', (0, -0.3, 0.8)))
    elif i == 6:  # rasante sobre la mesa: el local trabaja solo, los regalos atrás
        grua(cam, k, (-0.95, -2.55, 0.62), (0.75, -2.7, 0.78), (0.0, -0.95, 0.62), (0.0, -0.9, 0.66), lens=40, fstop=0.8, foco=(0, -1.25, 0.6))
    elif i == 7:  # y te devuelve los tres deseos, uno por golpe
        grua(cam, k, rel('patio', (-0.35, -1.25, 1.12)), rel('patio', (-0.2, -1.05, 1.02)), rel('patio', (0, 0, 0.6)), rel('patio', (0, 0, 0.6)), lens=50, fstop=0.8, foco=rel('patio', (0, -0.1, 0.52)))
    elif i == 8:
        grua(cam, k, rel('cena', (0.5, -1.15, 1.2)), rel('cena', (0.32, -1.0, 1.08)), rel('cena', (0, 0, 0.62)), rel('cena', (0, 0, 0.62)), lens=50, fstop=0.8, foco=rel('cena', (0, -0.15, 0.6)))
    elif i == 9:
        grua(cam, k, rel('laguna', (0.25, -1.2, 1.05)), rel('laguna', (0.08, -1.05, 0.95)), rel('laguna', (0, 0, 0.52)), rel('laguna', (0, 0, 0.52)), lens=50, fstop=0.8, foco=rel('laguna', (0, -0.1, 0.46)))
    else:         # los cuatro mundos encendidos
        grua(cam, k, (0.35, -4.4, 2.2), (0.0, -5.9, 2.9), (0, -0.3, 0.6), (0, -0.05, 0.45), lens=38, fstop=1.4, foco=(0, -0.7, 0.6))


def actualizar(sc, o, t, f):
    objetos(o, t)
    camara_en(o, t)
    return sc


def main():
    args = args_render(TOTAL, 'out/regalo/frames')
    sc, o = construir(args)
    render_cuadros(args, FPS, lambda t, f: actualizar(sc, o, t, f))


if __name__ == '__main__':
    main()
