"""
«La dirección y el terreno» — En criollo: dominio, hosting y página web explicados con una casa. Barrio de cartulina en stop motion
(12 cuadros por segundo). Concepto: src/estudio/direccion/CONCEPTO.md.

Frente de las casas en y=0, vereda hacia -Y, la cámara mira a +Y. La casa propia está en x=0 y la del vecino en x=VX.
  Antes: python scripts/estudio/direccion_tex.py
  /opt/bpyenv/bin/python scripts/estudio/direccion.py --out out/direccion/frames --w 540 --h 960 --samples 12
"""
import json
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, math, clamp, lerp, eio, eout, eback, p01, srgb, link, nueva_escena
from mathutils import Vector

Q = json.load(open(os.path.join(ROOT, 'src', 'estudio', 'direccion', 'tiempos.json')))
FPS = 12
TOTAL = round(Q['dur'] * FPS)
TEX = os.path.join(ROOT, 'public', 'estudio', 'direccion', 'tex')
PI = math.pi
VX = 2.35                       # casa del vecino
LOTE = 0.10                     # alto de la placa de terreno
CHAPA_Z, CW, CH = 0.80, 1.02, 0.193


def r12(seed, amp=1.0):
    return (random.Random(str(seed)).random() - 0.5) * 2 * amp


# ------------------------------------------------------------------ cartulina
def papel_mat(nombre, color='#FFFFFF', archivo=None, trasluz=0.06, bump=0.16, escala=70):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b, sal = nt.nodes['Principled BSDF'], nt.nodes['Material Output']
    b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = 0.85, 0.2
    tr, mix = nt.nodes.new('ShaderNodeBsdfTranslucent'), nt.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value = trasluz
    co, n = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = escala, 7
    nt.links.new(co.outputs['Object'], n.inputs['Vector'])
    if archivo:
        c = nt.nodes.new('ShaderNodeTexImage')
        c.image = bpy.data.images.load(f'{TEX}/{archivo}', check_existing=True)
    else:                                         # el color de la cartulina no es parejo: fibras y manchas suaves
        c = nt.nodes.new('ShaderNodeValToRGB')
        r, g, bl, _ = srgb(color)
        c.color_ramp.elements[0].position, c.color_ramp.elements[1].position = 0.32, 0.68
        c.color_ramp.elements[0].color = (r * 0.84, g * 0.84, bl * 0.84, 1)
        c.color_ramp.elements[1].color = (min(1, r * 1.08), min(1, g * 1.08), min(1, bl * 1.08), 1)
        nt.links.new(n.outputs['Fac'], c.inputs['Fac'])
    nt.links.new(c.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(c.outputs['Color'], tr.inputs['Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.006
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(b.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], sal.inputs['Surface'])
    return m


def lam(sc, perfil, mat, esp=0.016, huecos=(), loc=(0, 0, 0), rot=(0, 0, 0), padre=None, nombre='lam'):
    """Cartulina calada: perfil y huecos en (x, z), de pie; espesor en Y, centrado."""
    cu = bpy.data.curves.new(nombre, 'CURVE')
    cu.dimensions, cu.fill_mode, cu.extrude = '2D', 'BOTH', esp / 2
    cu.bevel_depth, cu.bevel_resolution = min(0.0022, esp * 0.2), 1
    for p in (perfil, *huecos):
        s = cu.splines.new('POLY')
        s.points.add(len(p) - 1)
        for q, (a, b) in zip(s.points, p):
            q.co = (a, b, 0, 1)
        s.use_cyclic_u = True
    cu.materials.append(mat)
    ob = link(sc, bpy.data.objects.new(nombre, cu))
    # el plano de la curva (XY) se para en XZ con una rotación en un vacío intermedio
    if loc != (0, 0, 0) or rot != (0, 0, 0) or padre is not None:
        g = link(sc, bpy.data.objects.new(nombre + '_g', None))
        g.location, g.rotation_euler, g.parent = loc, rot, padre
        ob.parent = g
        ob.rotation_euler = (PI / 2, 0, 0)
        return g
    ob.rotation_euler = (PI / 2, 0, 0)
    return ob


def rect(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def disco(cx, cz, r, n=28, rz=None):
    return [(cx + r * math.cos(a), cz + (rz or r) * math.sin(a)) for a in np.linspace(0, 2 * PI, n, endpoint=False)]


def arco(x0, z0, x1, z1, n=12):
    """Rectángulo con la punta de arriba en medio punto."""
    r = (x1 - x0) / 2
    return [(x0, z0), (x1, z0)] + [(x0 + r + r * math.cos(a), z1 - r + r * math.sin(a)) for a in np.linspace(0, PI, n)]


def contorno(P, g):
    """Contorno de un trazo abierto de semiancho g, con uniones redondas por afuera."""
    P = [Vector(p) for p in P]
    N = []
    for a, b in zip(P, P[1:]):
        u = (b - a).normalized()
        N.append(Vector((-u.y, u.x)))
    izq, der = [P[0] + N[0] * g], [P[0] - N[0] * g]
    for k in range(1, len(P) - 1):
        n1, n2 = N[k - 1], N[k]
        m = (n1 + n2) / (1 + n1.dot(n2)) * g
        gira = n1.x * n2.y - n1.y * n2.x                # >0: dobla a la izquierda, el borde de afuera es el derecho
        s = -1 if gira > 0 else 1
        a1, a2 = math.atan2(s * n1.y, s * n1.x), math.atan2(s * n2.y, s * n2.x)
        d = (a2 - a1 + PI) % (2 * PI) - PI
        arco_ = [P[k] + Vector((math.cos(a1 + d * q / 6), math.sin(a1 + d * q / 6))) * g for q in range(7)]
        (der if s < 0 else izq).extend(arco_)
        (izq if s < 0 else der).append(P[k] - s * m)
    izq.append(P[-1] + N[-1] * g)
    der.append(P[-1] - N[-1] * g)
    return [tuple(p) for p in izq + der[::-1]]


def malla(sc, nombre, v, f, mat, uv=None, padre=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        lay = me.uv_layers.new()
        for l in me.loops:
            lay.data[l.index].uv = uv[l.vertex_index]
    me.materials.append(mat)
    ob = link(sc, bpy.data.objects.new(nombre, me))
    ob.parent = padre
    return ob


def cara(sc, nombre, w, h, mat, loc=(0, 0, 0), padre=None, comba=0.0, n=14):
    """Papel impreso de pie, centrado, mirando a la cámara (−Y)."""
    v, uv, f = [], [], []
    for z in (0, 1):
        for i in range(n + 1):
            u = i / n
            v.append(((u - 0.5) * w, -comba * math.sin(u * PI), (z - 0.5) * h))
            uv.append((u, z))
    f = [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)]
    ob = malla(sc, nombre, v, f, mat, uv, padre)
    ob.location = loc
    return ob


def grupo(sc, nombre, loc=(0, 0, 0), padre=None):
    g = link(sc, bpy.data.objects.new(nombre, None))
    g.location, g.parent = loc, padre
    return g


def tejas(sc, padre, largo, caida, filas, mats, seed, paso=0.115):
    """Faldón de tejas: tiras de cartulina con borde de escamas, montadas una sobre otra. Va de z=0 (cumbrera) hacia −Z local."""
    for k in range(filas):
        z = -caida * (k + 1) / filas
        n = max(3, round(largo / paso))
        x0 = -largo / 2 - (paso / 2 if k % 2 else 0)
        p = [(-largo / 2, z + caida / filas + 0.03)]
        for i in range(n + (1 if k % 2 else 0)):
            for a in np.linspace(PI, 2 * PI, 7):
                x = x0 + (i + 0.5) * largo / n + math.cos(a) * largo / n / 2
                p.append((clamp(x, -largo / 2, largo / 2), z + math.sin(a) * 0.035 + r12(f'{seed}{k}{i}', 0.003)))
        p.append((largo / 2, z + caida / filas + 0.03))
        lam(sc, p, mats[(k + int(r12(f'{seed}m{k}') * 2)) % len(mats)], 0.007, loc=(0, -0.012 - 0.006 * (filas - k) * 0.0 - 0.004 * (k % 2), 0), rot=(-0.045, 0, r12(f'{seed}r{k}', 0.004)), padre=padre, nombre='teja')


def ventana(sc, padre, x, z, w, h, M, marco, postigo, y=-0.012, flores=None, medio=False):
    fig = arco if medio else rect
    lam(sc, fig(x - w / 2 - 0.025, z - 0.025, x + w / 2 + 0.025, z + h + 0.025), M[marco], 0.012, [fig(x - w / 2, z, x + w / 2, z + h)], (0, y, 0), padre=padre)
    lam(sc, rect(x - 0.008, z, x + 0.008, z + h), M[marco], 0.008, loc=(0, y + 0.004, 0), padre=padre)
    lam(sc, rect(x - w / 2, z + h * 0.52, x + w / 2, z + h * 0.52 + 0.014), M[marco], 0.008, loc=(0, y + 0.005, 0), padre=padre)
    # cortinas de papel, un poco adentro
    for s in (-1, 1):
        q = [(x + s * w / 2, z), (x + s * w / 2, z + h), (x + s * 0.01, z + h), (x + s * w * 0.20, z + h * 0.55), (x + s * w * 0.32, z)]
        lam(sc, q, M['crema'], 0.004, loc=(0, 0.05, 0), padre=padre)
    if postigo:
        for s in (-1, 1):
            ancho = w * 0.52
            tab = [rect(0.018, z0, ancho - 0.018, z0 + 0.012) for z0 in np.arange(0.03, h - 0.03, 0.034)]
            lam(sc, rect(0, 0, ancho, h) if s > 0 else [(-a, b) for a, b in rect(0, 0, ancho, h)], M[postigo], 0.010,
                tab if s > 0 else [[(-a, b) for a, b in t] for t in tab], (x + s * (w / 2 + 0.026), y - 0.004, z), (0, 0, s * -0.42), padre)
    if flores:
        lam(sc, rect(x - w / 2 - 0.02, z - 0.10, x + w / 2 + 0.02, z - 0.03), M['teja2'], 0.012, loc=(0, y - 0.075, 0), padre=padre)
        for s in (-1, 1):
            lam(sc, rect(-0.036, z - 0.10, 0.036, z - 0.03), M['teja2'], 0.010, loc=(x + s * (w / 2 + 0.015), y - 0.04, 0), rot=(0, 0, PI / 2), padre=padre)
        for i in range(9):
            fx = x - w / 2 + (i + 0.5) * w / 9
            hz = z - 0.03 + 0.035 + r12(f'f{x}{i}', 0.022)
            lam(sc, [(fx + 0.024 * (1 if j % 2 else 0.5) * math.cos(a), hz + 0.024 * (1 if j % 2 else 0.5) * math.sin(a)) for j, a in enumerate(np.linspace(0, 2 * PI, 12, endpoint=False))],
                M[flores[i % len(flores)]], 0.004, loc=(0, y - 0.05 - 0.03 * (i % 2), 0), rot=(r12(i, 0.02), 0, 0), padre=padre)
            lam(sc, [(fx - 0.012, z - 0.05), (fx + 0.012, z - 0.05), (fx + 0.03 * r12(i * 3 + 1), hz + 0.012)], M['hoja1'], 0.004, loc=(0, y - 0.045, 0), padre=padre)


# ------------------------------------------------------------------ personaje: el sobre
class Sobre:
    W, H = 0.44, 0.293

    def __init__(self, sc, M):
        self.g = grupo(sc, 'sobre')
        self.c = grupo(sc, 'sobre_c', padre=self.g)
        w, h = self.W, self.H
        lam(sc, rect(-w / 2, -h / 2, w / 2, h / 2), M['crema'], 0.026, loc=(0, 0.014, 0), padre=self.c)
        cara(sc, 'sobre_f', w - 0.004, h - 0.004, M['sobre'], (0, -0.0035, 0), self.c, 0.006)
        # solapa: se levanta como una boina cuando algo le llama la atención
        self.sol = grupo(sc, 'solapa', (0, 0.030, h / 2), self.c)
        lam(sc, [(-w / 2 + 0.01, 0), (w / 2 - 0.01, 0), (0.03, 0.17), (-0.03, 0.17)], M['crema2'], 0.006, loc=(0, 0, 0), padre=self.sol)
        self.patas, self.pies = [], []
        self.n = 7
        for s in (-1, 1):
            nv = self.n + 1
            v = [(x, 0, 0) for _ in range(nv) for x in (-0.021, 0.021)]
            f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(self.n)]
            self.patas.append(malla(sc, 'pata', v, f, M['azulsobre'], padre=self.g))
            p = grupo(sc, 'pie', padre=self.g)
            lam(sc, [(-0.034, 0), (0.060, 0), (0.060, 0.012), (0.034, 0.034), (-0.034, 0.034)], M['rojosobre'], 0.055, loc=(0, 0, 0), padre=p)
            self.pies.append(p)

    def pose(self, x, y, z, paso, giro=0.0, tilt=0.0, solapa=0.0, dirx=1, sq=0.0, visible=True):
        """paso: fase de caminata; z: alto del salto; sq: aplaste; giro: hacia dónde mira."""
        for o in self.g.children_recursive:
            o.hide_render = not visible
        self.g.location, self.g.rotation_euler = (x, y, 0), (0, 0, giro)
        base = 0.150 * (1 - 0.45 * sq) + z
        self.c.location = (0, 0, base + self.H / 2 * (1 - 0.12 * sq))
        self.c.scale = (1 + 0.07 * sq, 1, 1 - 0.12 * sq)
        self.c.rotation_euler = (0, tilt, 0)
        self.sol.rotation_euler = (-2.95 + solapa * 2.6, 0, 0)
        for i, s in enumerate((-1, 1)):
            ph = paso * 2 * PI + (PI if i else 0)
            fx, fz = s * 0.095 + 0.075 * math.cos(ph) * dirx * (paso != 0), max(0, math.sin(ph)) * 0.055 * (paso != 0) + z * 0.72
            tx, tz = s * 0.095, base + 0.012
            v = []
            for k in range(self.n + 1):
                q = k / self.n
                v += [(lerp(tx, fx, q) + dx, 0.014 + (0.018 if k % 2 else -0.018), lerp(tz, fz + 0.03, q)) for dx in (-0.021, 0.021)]
            me = self.patas[i].data
            me.vertices.foreach_set('co', np.array(v, np.float32).ravel())
            me.update()
            self.pies[i].location, self.pies[i].scale = (fx, 0.0, fz), (dirx, 1, 1)


# ------------------------------------------------------------------ set
def armar():
    sc = nueva_escena('direccion')
    M = {}
    for n, c in dict(amarillo='#F6BE3B', amarillo2='#FFD76B', violeta='#663ADA', violeta2='#4A27A8', crema='#FFF6E2', crema2='#F3E3C2', teja='#D9553A', teja2='#C2452F', teja3='#E66B48',
                     verdeagua='#3FA796', verdeagua2='#2C8577', azulteja='#2F5D8C', azulteja2='#274E78', azulteja3='#3A6FA3', rosa='#F08A8F', rosa2='#DB6A73', cielo='#8FD0EA', cielo2='#C5E8F2',
                     pasto='#7DB552', pasto2='#5E9A42', hoja1='#4C9250', hoja2='#6FB04E', hoja3='#357A57', vereda='#E9DDC8', vereda2='#DCCDB3', calle='#5B5A66', tronco='#9A6A43', hueco='#3B2F4A',
                     azulsobre='#345CAA', rojosobre='#CE342E', marca='#FFDB86', acero='#B9BCC4', monte='#7FC1B0', monte2='#A5D6C6', lila='#B79BF0').items():
        M[n] = papel_mat('p_' + n, c)
    M['sobre'], M['chapa'] = papel_mat('sobre', archivo='sobre.jpg'), papel_mat('chapa', archivo='chapa.jpg', bump=0.08)
    for n, c in (('letra', '#FFFDF4'), ('letra2', '#FFD34D')):
        M[n] = papel_mat(n, c)
        b = M[n].node_tree.nodes['Principled BSDF']
        b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = srgb(c), 0.35
    M['clavo'] = metal('clavo', '#D9A441', 0.25)
    M['madera'] = papel_mat('palito', '#D9B27A')
    M['pared_i'] = papel_mat('interior', '#C98F3C')
    carton_l, carton_o = papel_mat('carton_l', '#C99B62'), papel_mat('carton_o', '#8E6536')

    # suelo: calle, cordón y vereda de baldosas
    malla(sc, 'calle', [(-14, -9, -0.07), (14, -9, -0.07), (14, -1.12, -0.07), (-14, -1.12, -0.07)], [(0, 1, 2, 3)], M['calle'])
    malla(sc, 'fondo_p', [(-14, 0.0, -0.004), (14, 0.0, -0.004), (14, 9, -0.004), (-14, 9, -0.004)], [(0, 1, 2, 3)], M['pasto'])
    lam(sc, rect(-14, -0.07, 14, 0.004), M['crema2'], 0.05, loc=(0, -1.10, 0), padre=grupo(sc, 'cordon'))
    malla(sc, 'contrapiso', [(-14, -1.09, -0.012), (14, -1.09, -0.012), (14, 0.02, -0.012), (-14, 0.02, -0.012)], [(0, 1, 2, 3)], M['tronco'])
    for i in range(-18, 24):
        for j in range(4):
            x, y = i * 0.27, -1.07 + j * 0.27
            o = box(sc, 'baldosa', (0.262, 0.262, 0.012), (x + 0.135 + r12(f'{i}{j}a', 0.003), y + 0.135 + r12(f'{i}{j}b', 0.003), -0.006 + r12(f'{i}{j}c', 0.0018)), M['vereda' if (i + j) % 2 else 'vereda2'], 0.002, 1)
            o.rotation_euler = (0, 0, r12(f'{i}{j}d', 0.012))
    for i in range(-6, 9):
        malla(sc, 'raya', [(i * 1.1, -2.16, -0.064), (i * 1.1 + 0.55, -2.17, -0.064), (i * 1.1 + 0.55, -2.08, -0.064), (i * 1.1, -2.07, -0.064)], [(0, 1, 2, 3)], M['crema'])

    # terreno: placa de cartón corrugado con pasto encima
    lote = grupo(sc, 'lote', (0, 0.62, 0))
    LW, LD = 1.92, 1.50
    o = box(sc, 'l1', (LW, LD, 0.010), (0, 0, 0.006), carton_l, 0.002, 1); o.parent = lote
    o = box(sc, 'l2', (LW, LD, 0.010), (0, 0, LOTE - 0.022), carton_l, 0.002, 1); o.parent = lote
    for s, largo, rz in ((-1, LW, 0), (1, LD, PI / 2), (2, LD, PI / 2)):       # la onda del corrugado, a la vista en los cantos
        n = int(largo / 0.011)
        v, f = [], []
        for i in range(n + 1):
            u = -largo / 2 + i * largo / n
            z = 0.045 + 0.033 * math.sin(i * PI / 3)
            for d in (-0.03, 0.03):
                v += [(u, d, z - 0.004), (u, d, z + 0.004)]
        for i in range(n):
            a, b = i * 4, i * 4 + 4
            f += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 3, a + 3)]
        o = malla(sc, 'onda', v, f, carton_l, padre=lote)
        o.location = (0, -LD / 2 + 0.031, 0) if s < 0 else ((-1 if s == 1 else 1) * (LW / 2 - 0.031), 0, 0)
        o.rotation_euler = (0, 0, rz)
    o = box(sc, 'l3', (LW - 0.10, LD - 0.10, LOTE - 0.03), (0, 0, LOTE / 2 - 0.006), carton_o, 0, 1); o.parent = lote
    o = box(sc, 'pastol', (LW + 0.012, LD + 0.012, 0.014), (0, 0, LOTE - 0.008), M['pasto'], 0.003, 1); o.parent = lote
    pasto_borde = [(-LW / 2 - 0.006, 0.02)]
    for i in range(64):
        x = -LW / 2 + (i + 0.5) * LW / 64
        pasto_borde += [(x - 0.012, -0.004 - 0.010 * random.Random(i).random()), (x + 0.004, -0.028 - 0.018 * random.Random(i + 99).random()), (x + 0.014, -0.002)]
    pasto_borde += [(LW / 2 + 0.006, 0.02)]
    lam(sc, pasto_borde, M['pasto2'], 0.006, loc=(0, -LD / 2 - 0.010, LOTE - 0.014), padre=lote)
    for i in range(46):                                # matas
        rx, ry = random.Random(i * 5).uniform(-0.9, 0.9), random.Random(i * 5 + 1).uniform(-0.72, -0.60)
        if abs(rx) < 0.22:
            continue
        lam(sc, [(-0.022, 0), (0.022, 0), (0.030, 0.050), (0.008, 0.018), (0.002, 0.066), (-0.008, 0.018), (-0.028, 0.046)], M[('hoja1', 'hoja2', 'pasto2')[i % 3]], 0.004, loc=(rx, ry, LOTE - 0.002), rot=(0, 0, r12(i, 0.8)), padre=lote)
    for i in range(3):
        o = box(sc, 'laja', (0.24, 0.11, 0.012), (r12(i, 0.02), -0.70 + i * 0.0, LOTE + 0.004), M['crema2'], 0.003, 1)
        o.parent, o.location.y = lote, -0.69 + 0.0 * i
        if i:
            o.hide_render = True
    for s in (-1, 1):                                  # cerquito
        for i in range(5):
            x = s * (0.34 + i * 0.135)
            lam(sc, [(-0.036, 0), (0.036, 0), (0.036, 0.19), (0, 0.235), (-0.036, 0.19)], M['crema'], 0.012, loc=(x, -0.715, LOTE), rot=(0, r12(f'c{x}', 0.03), 0), padre=lote)
        for z in (0.06, 0.145):
            lam(sc, rect(s * 0.61 - 0.33, z, s * 0.61 + 0.33, z + 0.026), M['crema'], 0.008, loc=(0, -0.703, LOTE), padre=lote)

    # ---------------- la casa propia (se despliega): paredes con bisagra en el piso
    casa = grupo(sc, 'casa', (0, 0.12, LOTE))
    HW, HD, HZ, CUM = 1.36, 1.05, 1.00, 1.66
    frente = grupo(sc, 'frente', (0, 0, 0), casa)
    puerta = arco(-0.155, 0.0, 0.155, 0.62)
    v1, v2 = rect(-0.545, 0.30, -0.305, 0.60), rect(0.305, 0.30, 0.545, 0.60)
    lam(sc, [(-HW / 2, 0), (HW / 2, 0), (HW / 2, HZ), (0, CUM), (-HW / 2, HZ)], M['amarillo'], 0.022, [puerta, v1, v2, disco(0, 1.22, 0.115)], padre=frente)
    lam(sc, rect(-HW / 2 - 0.004, 0, HW / 2 + 0.004, 0.12), M['teja'], 0.012, [rect(-0.175, -0.01, 0.175, 0.13)][:0], (0, -0.018, 0), padre=frente) if False else None
    for s in (-1, 1):
        lam(sc, rect(min(s * 0.19, s * HW / 2), 0, max(s * 0.19, s * HW / 2), 0.11), M['teja'], 0.012, loc=(0, -0.018, 0), padre=frente)
    ventana(sc, frente, -0.425, 0.30, 0.24, 0.30, M, 'crema', 'violeta', flores=('rosa', 'rojosobre', 'crema'))
    ventana(sc, frente, 0.425, 0.30, 0.24, 0.30, M, 'crema', 'violeta', flores=('amarillo2', 'rosa', 'crema'))
    lam(sc, disco(0, 1.22, 0.145), M['crema'], 0.012, [disco(0, 1.22, 0.115)], (0, -0.014, 0), padre=frente)
    for a in (0, PI / 2):
        lam(sc, rect(-0.115, -0.007, 0.115, 0.007), M['crema'], 0.006, loc=(0, -0.010, 1.22), rot=(0, a, 0), padre=frente)
    lam(sc, arco(-0.195, 0.0, 0.195, 0.66), M['crema'], 0.014, [arco(-0.155, -0.02, 0.155, 0.62)], (0, -0.016, 0), padre=frente)
    hoja_p = grupo(sc, 'puerta', (-0.153, -0.002, 0), frente)
    lam(sc, [(a + 0.153, b) for a, b in arco(-0.150, 0.006, 0.150, 0.615)], M['violeta'], 0.012, [rect(0.045, 0.08, 0.135, 0.24), rect(0.170, 0.08, 0.260, 0.24), rect(0.045, 0.28, 0.135, 0.44), rect(0.170, 0.28, 0.260, 0.44)], padre=hoja_p)
    lam(sc, rect(0.02, 0.05, 0.285, 0.47), M['violeta2'], 0.004, loc=(0, 0.007, 0), padre=hoja_p)
    o = cyl('picaporte', 0.012, 0.02, (0.272, -0.016, 0.27), M['clavo'], 16, 0.003, rot=(PI / 2, 0, 0)); o.parent = hoja_p
    o = box(sc, 'umbral', (0.42, 0.13, 0.03), (0, -0.075, 0.012), M['crema2'], 0.003, 1); o.parent = frente
    # marca que dejó la chapa: papel sin descolorir y dos agujeritos
    lam(sc, rect(-CW / 2 + 0.012, CHAPA_Z - CH / 2 + 0.008, CW / 2 - 0.012, CHAPA_Z + CH / 2 - 0.008), M['marca'], 0.003, loc=(0, -0.0125, 0), padre=frente)
    for s in (-1, 1):
        o = cyl('agujero', 0.010, 0.004, (s * (CW / 2 - 0.045), -0.0150, CHAPA_Z), M['hueco'], 14, rot=(PI / 2, 0, 0)); o.parent = frente
    lados = []
    for s in (-1, 1):
        g = grupo(sc, 'lado', (s * (HW / 2 - 0.004), 0, 0), casa)
        lam(sc, rect(0, 0, HD, HZ), M['amarillo'], 0.020, [rect(0.34, 0.34, 0.70, 0.70)], loc=(0, 0, 0), rot=(0, 0, PI / 2), padre=g)
        lam(sc, rect(0.315, 0.315, 0.725, 0.725), M['crema'], 0.012, [rect(0.34, 0.34, 0.70, 0.70)], loc=(s * 0.014, 0, 0), rot=(0, 0, PI / 2), padre=g)
        lam(sc, rect(0, 0, HD, 0.11), M['teja'], 0.010, loc=(s * 0.016, 0, 0), rot=(0, 0, PI / 2), padre=g)
        lados.append((g, s))
    atras = grupo(sc, 'atras', (0, HD, 0), casa)
    lam(sc, [(-HW / 2, 0), (HW / 2, 0), (HW / 2, HZ), (0, CUM), (-HW / 2, HZ)], M['pared_i'], 0.02, padre=atras)
    techo = grupo(sc, 'techo', (0, HD / 2, CUM + 0.012), casa)
    ang = math.atan2(CUM - HZ, HW / 2)
    caida = math.hypot(CUM - HZ, HW / 2) + 0.17
    faldones = []
    for s in (-1, 1):
        f = grupo(sc, 'faldon', (0, 0, 0), techo)
        f.rotation_euler = (0, 0, s * PI / 2)          # el faldón se dibuja de frente y se acuesta sobre la pendiente
        h = grupo(sc, 'faldon_h', (0, 0, 0), f)
        h.rotation_euler = (-(PI / 2 - ang), 0, 0)
        lam(sc, rect(-HD / 2 - 0.10, -caida, HD / 2 + 0.10, 0), M['teja2'], 0.018, padre=h, loc=(0, 0.0, 0.0001))
        tejas(sc, h, HD + 0.22, caida, 8, (M['teja'], M['teja3'], M['teja2'], M['teja']), 'a%d' % s)
        faldones.append(h)
    for i in range(9):                                  # cumbrera
        o = lam(sc, [(-0.055, -0.045), (0, 0.012), (0.055, -0.045), (0.066, -0.035), (0, 0.030), (-0.066, -0.035)], M['teja3'], 0.14, loc=(0, -HD / 2 - 0.05 + i * (HD + 0.10) / 8, 0.0), rot=(0, r12(i, 0.03), 0), padre=techo)
    # guarda calada en el frente del techo
    for s in (-1, 1):
        n, L = 13, caida - 0.02
        p = [(0, 0.02), (L, 0.02)]
        for i in range(n - 1, -1, -1):
            for a in np.linspace(0, -PI, 6):
                p.append(((i + 0.5) * L / n + math.cos(a) * L / n / 2, -0.030 + math.sin(a) * 0.026))
        lam(sc, p, M['crema'], 0.010, [disco((i + 0.5) * L / n, -0.022, 0.008, 10) for i in range(n)], loc=(0, -HD / 2 - 0.118, 0.0), rot=(0, ang if s > 0 else PI - ang, 0) if s > 0 else (0, ang, PI), padre=techo)
    chim = grupo(sc, 'chimenea', (0.36, 0.12, -0.20), techo)
    for w_, d_, h_, z_, c_ in ((0.17, 0.17, 0.42, 0.13, 'crema'), (0.21, 0.21, 0.04, 0.35, 'teja'), (0.11, 0.11, 0.06, 0.40, 'hueco')):
        o = box(sc, 'ch', (w_, d_, h_), (0, 0, z_), M[c_], 0.004, 1); o.parent = chim
    humo = []
    for i in range(3):
        g = grupo(sc, 'humo', padre=chim)
        lam(sc, [(0.07 * (1 + 0.3 * math.sin(a * 3 + i)) * math.cos(a), 0.055 * (1 + 0.25 * math.sin(a * 4)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 24, endpoint=False)], M['crema'], 0.010, loc=(0, 0, 0), padre=g)
        humo.append(g)

    # chapa con la dirección, y sus dos clavitos de bronce
    chapa = grupo(sc, 'chapa')
    lam(sc, rect(-CW / 2, -CH / 2, CW / 2, CH / 2), M['azulteja2'], 0.016, loc=(0, 0.010, 0), padre=chapa)
    cara(sc, 'chapa_c', CW, CH, M['chapa'], (0, -0.0010, 0), chapa, 0.003)
    clavos = []
    for s in (-1, 1):
        g = grupo(sc, 'clavo')
        for r_, l_, y_ in ((0.020, 0.010, 0), (0.007, 0.05, 0.025)):
            o = cyl('clavo', r_, l_, (0, y_, 0), M['clavo'], 24, 0.003, rot=(PI / 2, 0, 0)); o.parent = g
        clavos.append(g)

    # ---------------- vecino: frente recto con cornisa
    vec = grupo(sc, 'vecino', (VX, 0.0, 0.0))
    lam(sc, [(-0.74, 0), (0.74, 0), (0.74, 1.36), (0.40, 1.36), (0.40, 1.50), (0.22, 1.60), (-0.22, 1.60), (-0.40, 1.50), (-0.40, 1.36), (-0.74, 1.36)], M['verdeagua'], 0.022,
        [arco(-0.17, 0, 0.17, 0.64), rect(-0.60, 0.26, -0.34, 0.62), rect(0.34, 0.26, 0.60, 0.62)], padre=vec)
    for z, e in ((1.30, 0.06), (1.345, 0.035), (0.98, 0.022)):
        o = box(sc, 'cornisa', (1.50 + e, e, 0.035 if z > 1.2 else 0.018), (0, -0.01 - e / 2, z), M['crema'], 0.003, 1); o.parent = vec
    for i in range(12):
        o = box(sc, 'mensula', (0.035, 0.045, 0.05), (-0.66 + i * 0.12, -0.03, 1.262), M['crema'], 0.003, 1); o.parent = vec
    for s in (-1, 1):
        lam(sc, rect(min(s * 0.21, s * 0.74), 0, max(s * 0.21, s * 0.74), 0.13), M['verdeagua2'], 0.012, loc=(0, -0.018, 0), padre=vec)
        ventana(sc, vec, s * 0.47, 0.26, 0.26, 0.36, M, 'crema', None, flores=('crema', 'amarillo2', 'rosa'))
        o = lam(sc, rect(0, 0, 1.0, 1.36), M['verdeagua2'], 0.02, loc=(s * 0.73, 0, 0), rot=(0, 0, PI / 2), padre=vec)
    lam(sc, arco(-0.21, 0, 0.21, 0.68), M['crema'], 0.014, [arco(-0.17, -0.02, 0.17, 0.64)], (0, -0.016, 0), padre=vec)
    malla(sc, 'techo_v', [(-0.73, 0, 1.30), (0.73, 0, 1.30), (0.73, 1.0, 1.30), (-0.73, 1.0, 1.30)], [(0, 1, 2, 3)], M['crema2'], padre=vec)
    pv = grupo(sc, 'puerta_v', (-0.168, -0.002, 0), vec)
    lam(sc, [(a + 0.168, b) for a, b in arco(-0.165, 0.006, 0.165, 0.635)], M['teja'], 0.012, [disco(0.168, 0.44, 0.075)], padre=pv)
    lam(sc, disco(0.168, 0.44, 0.09), M['cielo2'], 0.004, loc=(0, 0.007, 0), padre=pv)
    o = box(sc, 'interior', (1.4, 0.02, 1.25), (0, 0.42, 0.63), M['hueco'], 0, 1); o.parent = vec
    otro = cara(sc, 'otro', 0.40, 0.24, papel_mat('otro', archivo='otro.jpg'), (0, -0.030, 1.455), vec)
    interior = box(sc, 'interior', (1.2, 0.02, 0.9), (0, 0.62, 0.46), M['hueco'], 0, 1); interior.parent = casa

    # ---------------- vecino de la izquierda: tejado hacia la calle y toldo
    izq = grupo(sc, 'izq', (-2.12, 0.05, 0))
    lam(sc, rect(-0.78, 0, 0.78, 0.98), M['rosa'], 0.022, [rect(-0.56, 0.26, -0.18, 0.62), arco(0.14, 0, 0.46, 0.64)], padre=izq)
    lam(sc, rect(0, 0, 1.0, 0.98), M['rosa2'], 0.02, loc=(0.77, 0, 0), rot=(0, 0, PI / 2), padre=izq)
    ventana(sc, izq, -0.37, 0.26, 0.38, 0.36, M, 'crema', 'azulteja', flores=('amarillo2', 'crema'))
    lam(sc, arco(0.10, 0, 0.50, 0.68), M['crema'], 0.014, [arco(0.14, -0.02, 0.46, 0.64)], (0, -0.016, 0), padre=izq)
    lam(sc, arco(0.145, 0, 0.455, 0.635), M['azulteja'], 0.010, padre=izq, loc=(0, 0.002, 0))
    ti = grupo(sc, 'techo_i', (0, 0.62, 1.46), izq)
    hi = grupo(sc, 'techo_ih', (0, 0, 0), ti)
    hi.rotation_euler = (-(PI / 2 - 0.60), 0, 0)
    lam(sc, rect(-0.88, -0.86, 0.88, 0), M['azulteja2'], 0.018, padre=hi, loc=(0, 0, 0.0001))
    tejas(sc, hi, 1.80, 0.86, 7, (M['azulteja'], M['azulteja3'], M['azulteja2']), 'z')
    for i in range(8):                                  # toldo a rayas
        lam(sc, [(0, 0), (0.056, 0), (0.056, -0.20)] + [(0.028 + 0.028 * math.cos(a), -0.20 + 0.028 * math.sin(a)) for a in np.linspace(0, -PI, 7)] + [(0, -0.20)], M['crema' if i % 2 else 'rojosobre'], 0.006, loc=(0.076 + i * 0.056, -0.02, 0.84), rot=(-0.95, 0, 0), padre=izq)

    # ---------------- fondo: lomas, casitas lejanas, árboles, nubes, sol
    cz = papel_mat('cielo_p', '#7CCBE8', bump=0.05, escala=3)
    lam(sc, rect(-16, -2, 16, 15), cz, 0.02, loc=(0, 7.4, 0), padre=grupo(sc, 'cielo'))
    for k, (y, c, a, h0) in enumerate(((6.4, 'cielo2', 0.55, 2.5), (5.6, 'monte2', 0.5, 1.9), (4.6, 'monte', 0.42, 1.35))):
        p = [(-12, -1)] + [(12, -1)] + [(x, h0 + a * math.sin(x * 0.55 + k * 2.1) + a * 0.35 * math.sin(x * 1.3 + k)) for x in np.linspace(12, -12, 70)]
        lam(sc, p, M[c], 0.03, loc=(0, y, 0), padre=grupo(sc, 'loma'))
    cols = ('rosa', 'crema', 'amarillo2', 'verdeagua', 'lila', 'crema2', 'teja3')
    for i in range(15):
        x, y, h_ = -6.4 + i * 0.92 + r12(i, 0.12), 3.5 + (i % 3) * 0.33, 0.95 + 0.5 * random.Random(i + 40).random()
        w_ = 0.40
        g = grupo(sc, 'lejos', (x, y, 0))
        lam(sc, [(-w_, 0), (w_, 0), (w_, h_), (0, h_ + (0.40 if i % 2 else 0.0)), (-w_, h_)], M[cols[i % 7]], 0.03, [rect(-0.24, h_ - 0.36, -0.08, h_ - 0.12), rect(0.08, h_ - 0.36, 0.24, h_ - 0.12)], loc=(0, 0, 0), padre=g)
        lam(sc, rect(-0.3, h_ - 0.4, 0.3, h_ - 0.08), M['hueco'], 0.01, loc=(0, 0.04, 0), padre=g)
        if i % 2:
            for s in (-1, 1):
                lam(sc, [(0, h_ + 0.43), (s * (w_ + 0.09), h_ - 0.05), (s * (w_ + 0.09), h_ + 0.03), (0, h_ + 0.52)], M[('teja', 'azulteja', 'violeta')[i % 3]], 0.05, loc=(0, -0.02, 0), padre=g)

    def arbol(x, y, h, seed, tipo=0):
        g = grupo(sc, 'arbol', (x, y, 0))
        o = cyl('tronco', 0.032 * h, h * 0.5, (0, 0, h * 0.25), M['tronco'], 10); o.parent = g
        if tipo == 0:                                   # copa plisada
            for k in range(6):
                r, z0, z1, n = h * 0.30 * (1 - k * 0.145), h * (0.26 + 0.115 * k), h * (0.46 + 0.115 * k), 40
                v = [(0, 0, z1)] + [(r * (1 if i % 2 else 0.82) * math.cos(i / n * 2 * PI + seed + k), r * (1 if i % 2 else 0.82) * math.sin(i / n * 2 * PI + seed + k), z0 + (0.02 if i % 2 else 0)) for i in range(n)]
                malla(sc, 'copa', v, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], M[('hoja3', 'hoja1', 'hoja3')[k % 3]], padre=g)
        else:                                           # copa redonda: discos ondulados cruzados
            for k in range(7):
                R = h * 0.27
                p = [(R * (1 + 0.07 * math.sin(a * 9 + k)) * math.cos(a), h * 0.66 + R * 1.08 * (1 + 0.07 * math.sin(a * 9 + k)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 60, endpoint=False)]
                lam(sc, p, M[('hoja2', 'hoja1', 'pasto')[k % 3]], 0.008, loc=(0, 0, 0), rot=(0, 0, k * PI / 7 + seed), padre=g)
        return g
    arboles = [arbol(*a) for a in ((-1.13, 0.35, 1.25, 1, 1), (1.27, 0.55, 1.05, 2, 1), (-0.9, 2.1, 2.2, 3, 0), (1.5, 1.9, 2.5, 4, 0), (3.6, 0.4, 1.4, 5, 1), (-3.4, 0.6, 1.7, 6, 0), (0.55, 2.6, 1.9, 7, 1), (3.0, 2.2, 2.2, 8, 0), (-2.2, 2.2, 2.0, 9, 1), (4.6, 1.3, 2.1, 10, 0))]
    nubes = []
    for i, (x, z, s) in enumerate(((-2.7, 4.5, 0.6), (2.3, 5.2, 0.8), (3.6, 3.7, 0.6), (-0.5, 6.4, 0.7))):
        g = grupo(sc, 'nube', (x, 4.0 - 0.3 * i, z))
        for k in range(2):
            p = [(s * (1 - 0.22 * k) * math.cos(a) * (1 + 0.16 * math.sin(a * 5 + i + k)), s * 0.42 * (1 - 0.15 * k) * math.sin(a) * (1 + 0.22 * math.sin(a * 4 + i))) for a in np.linspace(0, 2 * PI, 44, endpoint=False)]
            lam(sc, p, M['crema'], 0.022, loc=(0.16 * k, -0.07 * k, -0.06 * k), padre=g)
        tubo(sc, 'hilo', [(x, 4.0 - 0.3 * i, z + s * 0.3), (x, 4.0 - 0.3 * i, 14)], 0.006, M['crema'], 2)
        nubes.append(g)
    # farol y gato durmiendo la siesta en la medianera
    far = grupo(sc, 'farol', (1.16, -0.86, 0))
    for r_, h_, z_ in ((0.050, 0.05, 0.025), (0.018, 1.75, 0.88)):
        o = cyl('farol', r_, h_, (0, 0, z_), M['violeta2'], 16, 0.003); o.parent = far
    for k in range(4):
        lam(sc, [(-0.055, 0), (0.055, 0), (0.085, 0.17), (-0.085, 0.17)], M['violeta2'], 0.006, [[(-0.042, 0.02), (0.042, 0.02), (0.066, 0.15), (-0.066, 0.15)]], loc=(0, 0, 1.74), rot=(0, 0, k * PI / 4), padre=far)
    lam(sc, [(-0.11, 1.91), (0.11, 1.91), (0.0, 2.0)], M['violeta2'], 0.012, padre=far, loc=(0, 0, 0)); lam(sc, [(-0.11, 1.91), (0.11, 1.91), (0.0, 2.0)], M['violeta2'], 0.012, padre=far, loc=(0, 0, 0), rot=(0, 0, PI / 2))
    cu = [(-0.23, 0), (0.22, 0), (0.25, 0.03), (0.235, 0.10), (0.205, 0.125), (0.20, 0.165), (0.17, 0.135), (0.135, 0.137), (0.105, 0.165), (0.095, 0.12), (0.03, 0.135), (-0.07, 0.145), (-0.17, 0.115), (-0.225, 0.06)]
    gato = grupo(sc, 'gato', (VX - 0.56, -0.02, 1.36))
    lam(sc, cu, M['hueco'], 0.03, loc=(0, 0, 0), padre=gato)
    cola = lam(sc, [(0, 0), (0.03, 0.005), (0.035, -0.12), (0.075, -0.17), (0.06, -0.195), (0.005, -0.14)], M['hueco'], 0.02, loc=(-0.21, -0.012, 0.03), padre=gato)

    # ---------------- etiquetas con palito
    etq = {}
    for n in ('web', 'hosting', 'dominio'):
        g = grupo(sc, 'et_' + n)
        cara(sc, 'et', 0.66, 0.336, papel_mat('et_' + n, archivo=f'et_{n}.jpg'), (0, -0.008, 0), g, 0.012)
        lam(sc, rect(-0.33, -0.168, 0.33, 0.168), M['crema2'], 0.006, loc=(0, 0.001, 0), padre=g)
        o = cyl('palito', 0.010, 0.9, (0, 0.014, -0.52), M['madera'], 10); o.parent = g
        etq[n] = g
    meses = []
    for i in range(12):
        meses.append(cara(sc, f'mes{i}', 0.42, 0.485, papel_mat(f'mes{i}', archivo=f'mes{i:02d}.jpg', trasluz=0.2), (0, 0, -9), None, 0.05))
    # título de letras recortadas
    tit = grupo(sc, 'titulo')
    F = f'{TEX}/dmsans.ttf'
    for i, (s, c, k) in enumerate((('Nadie encuentra', 'letra', 0.44), ('esta casa.', 'letra2', 0.62))):
        for dy, mm, e in ((0.012, 'violeta2', 0.02), (0, c, 0.012)):
            o = link(sc, text_obj('tit', s, k, e, M[mm], os.path.join(TEX, 'anton.ttf') if os.path.exists(os.path.join(TEX, 'anton.ttf')) else F))
            o.rotation_euler, o.location, o.parent = (PI / 2, 0, 0), (0.014 * (dy > 0), dy * 2.5, -0.60 * i - 0.014 * (dy > 0)), tit
    ficha = grupo(sc, 'ficha')
    cara(sc, 'ficha_c', 1.08, 1.425, papel_mat('ficha', archivo='ficha.jpg'), (0, -0.007, 0), ficha, 0.02)
    lam(sc, rect(-0.54, -0.7125, 0.54, 0.7125), M['crema2'], 0.006, loc=(0, 0.004, 0), padre=ficha)
    tildes = []
    for z in (0.7125 - 1.425 * 0.340, 0.7125 - 1.425 * 0.561):
        g = grupo(sc, 'tilde', (-0.54 + 1.08 * 0.145, -0.034, z), ficha)
        lam(sc, [(-0.075, 0.010), (-0.045, 0.038), (-0.018, 0.002), (0.075, 0.105), (0.105, 0.075), (-0.018, -0.060)], M['violeta'], 0.012, loc=(0, 0, 0), padre=g)
        tildes.append(g)
    # isotipo original de Ítera (misma traza que CierreItera) y nombre, en cartulina colgada de hilos
    marca = grupo(sc, 'marca')
    for tr, c in (([(5, 31), (5, 19), (18, 6), (32, 6), (19, 19), (19, 29)], 'violeta'), ([(43, 17), (43, 29), (30, 42), (16, 42), (29, 29), (29, 19)], 'violeta2')):
        P = [(-0.52 + a / 48 * 0.36, 0.18 - b / 48 * 0.36) for a, b in tr]
        lam(sc, contorno(P, 0.030), M[c], 0.014, loc=(0, 0.0001, 0), padre=marca)   # trazo de 8 sobre 48
    o = link(sc, text_obj('itera', 'Ítera', 0.40, 0.008, M['violeta2'], f'{TEX}/dmsans.ttf', 'LEFT'))
    o.rotation_euler, o.location, o.parent = (PI / 2, 0, 0), (-0.10, 0, 0.0), marca
    for x in (-0.34, 0.42):
        o = cyl('hilo', 0.003, 3, (x, 0.01, 1.66), M['crema'], 8); o.parent = marca
    sobre = Sobre(sc, M)

    move_loose_objects(sc)
    cam, _ = camara(sc)
    cielo_color(sc, '#BFE0F5', 0.55)
    sl = bpy.data.lights.new('sol', 'SUN')
    sl.energy, sl.angle, sl.color = 5.0, math.radians(2.2), srgb('#FFE0AE')[:3]
    sol = link(sc, bpy.data.objects.new('sol', sl))
    area(sc, 'relleno', 3.5, 60, '#DCEBFF', (-3.5, -5.5, 2.6), (0, 0, 0.8))

    def ver(g, si):
        g.hide_render = not si
        for o in g.children_recursive:
            o.hide_render = not si

    # ---- recorrido del sobre: (desde, x0, y0, x1, y1, hasta)
    T = Q
    CAM = [(-0.3, -0.85, -0.78, 0.02, -0.66, 1.15), (2.55, 0.02, -0.66, 1.35, -0.80, 3.85),
           (T['llega'] - 0.25, -1.25, -0.72, 0.04, -0.52, T['llega'] + 1.0),
           (T['otro'] - 0.25, 0.45, -0.70, VX, -0.55, T['otro'] + 1.05), (T['otro'] + 1.15, VX, -0.55, VX, 0.30, T['otro'] + 1.75)]

    def pose(t, f):
        # la casa se despliega
        a = T['arma']
        if t < a:
            fr = la = at = te = 1.0
        else:
            at, la = eback(p01(t, a + 0.10, 0.42), 1.2), eback(p01(t, a + 0.28, 0.42), 1.2)
            fr, te = eback(p01(t, a + 0.50, 0.45), 1.3), p01(t, a + 0.92, 0.38)
        frente.rotation_euler = (PI / 2 * 0.985 * (1 - fr) + r12(f'fr{f // 2}', 0.003), 0, 0)
        for g, s in lados:
            g.rotation_euler = (0, s * PI / 2 * 0.985 * (1 - la), 0)
        atras.rotation_euler = (-PI / 2 * 0.985 * (1 - at), 0, 0)
        interior.hide_render = a <= t < a + 1.0
        ver(techo, te > 0)
        techo.location.z = CUM + 0.012 + 0.9 * (1 - eout(te, 2)) + 0.03 * math.exp(-max(0, t - a - 1.3) * 9) * abs(math.sin((t - a - 1.3) * 20)) * (t > a + 1.3)
        techo.rotation_euler = (0, 0.14 * (1 - eout(te)), r12(f't{f // 2}', 0.003))
        # sube para mostrar el terreno
        k = eback(p01(t, T['sube'], 0.55), 1.4) * (1 - eio(p01(t, T['baja'], 0.35)))
        reb = 0.035 * math.exp(-max(0, t - T['baja'] - 0.35) * 8) * abs(math.sin((t - T['baja'] - 0.35) * 18)) * (t > T['baja'] + 0.35)
        casa.location = (r12(f'cx{f // 2}', 0.0015), 0.12, LOTE + 0.72 * k + reb)
        casa.rotation_euler = (0, 0.035 * k * math.sin(t * 5), 0)
        lote.location.z = 0.05 * math.sin(PI * p01(t, T['sube'] + 0.7, 0.4)) + 0.05 * math.sin(PI * p01(t, T['sube'] + 1.3, 0.4))
        for i, g in enumerate(humo):
            q = ((t * 0.42 + i / 3) % 1)
            g.location, g.scale = (0.10 * math.sin(q * 5 + i) + 0.10 * q, 0, 0.46 + 0.62 * q), (0.4 + 1.2 * q,) * 3
            ver(g, (t < a or a + 1.5 < t < T['ficha']) and q < 0.93)
        # chapa
        yf = casa.location.y - 0.026
        z0 = LOTE + CHAPA_Z
        en_vecino = t >= T['otro'] - 0.3
        vis = T['chapa'] <= t < T['cae'] + 0.95 or en_vecino
        x, y, z, rx, ry = 0, yf, z0, 0, 0
        if t < T['clava']:
            q = eout(p01(t, T['chapa'], T['clava'] - T['chapa'] - 0.12))
            x, y, z, rx, ry = lerp(1.3, 0, q), yf - 0.7 * (1 - q), lerp(1.9, z0, q), 0.5 * (1 - q), 0.8 * (1 - q)
        elif t >= T['pin'] and t < T['cae']:             # cuelga de un solo clavo
            u = t - T['pin']
            an = 1.02 * (1 - math.exp(-u * 5) * math.cos(u * 11))
            px, pz = -(CW / 2 - 0.045), z0
            x, z, ry = px + math.cos(an) * (CW / 2 - 0.045), pz - math.sin(an) * (CW / 2 - 0.045), an
            y, rx = yf - 0.135 * min(1, u * 5), -0.10 * min(1, u * 5)
        elif t >= T['cae'] and not en_vecino:
            u = t - T['cae']
            an = lerp(1.02, 0.10, eio(p01(u, 0.12, 0.42)))
            alto = CW / 2 * abs(math.sin(an)) + CH / 2 * abs(math.cos(an)) + 0.012
            x, y = lerp(-0.22, -0.05, eout(p01(u, 0, 0.5))), yf - 0.135 - 0.90 * eout(p01(u, 0, 0.42))
            z = max(alto, 0.52 + LOTE - 4.5 * u * u) + 0.05 * abs(math.sin((u - 0.34) * 16)) * math.exp(-max(0, u - 0.34) * 9) * (u > 0.34)
            ry, rx = an, -0.30 * p01(u, 0.2, 0.3)
        if en_vecino:
            x, y, z, rx, ry = VX, -0.030, CHAPA_Z + 0.02, 0, 0
        ver(chapa, vis)
        chapa.location, chapa.rotation_euler = (x, y, z), (rx, ry + r12(f'ch{f // 2}', 0.003), 0)
        for i, (g, s) in enumerate(zip(clavos, (-1, 1))):
            h = T['clava'] + 0.10 * i + 0.05
            q = eout(p01(t, h - 0.18, 0.18))
            si = T['clava'] - 0.12 <= t < (T['pin'] if s > 0 else T['cae']) or en_vecino
            gx, gz = s * (CW / 2 - 0.045), z0
            gy = yf - 0.006 - 0.35 * (1 - q)
            if s > 0 and T['pin'] - 0.9 <= t < T['pin']:   # se va aflojando
                gy -= 0.045 * p01(t, T['pin'] - 0.9, 0.9)
            if s > 0 and T['pin'] <= t < T['pin'] + 0.6:
                u = t - T['pin']
                si, gy, gz = True, yf - 0.09 - 0.5 * u, max(0.02, z0 - 3.2 * u * u)
            if en_vecino:
                gx, gy, gz = VX + gx, -0.038, CHAPA_Z + 0.02
            ver(g, si)
            g.location, g.rotation_euler = (gx, gy, gz), (0, t * 9 * (T['pin'] - 0.9 <= t < T['pin'] + 0.6), 0)
        # sobre
        vis, x, y, z, paso, dirx, tilt, sol_, sq, giro = False, 0, 0, 0, 0, 1, 0, 0, 0, 0
        for (t0, x0, y0, x1, y1, t1) in CAM:
            if t0 <= t:
                q = p01(t, t0, t1 - t0)
                dist = math.hypot(x1 - x0, y1 - y0)
                n = max(1, round(dist / 0.24))
                vis, x, y = True, lerp(x0, x1, q), lerp(y0, y1, q)
                dirx = 1
                if 0 < q < 1:
                    paso = q * n * 0.5 + 0.01
                    z = 0.050 * abs(math.sin(q * n * PI))
                    tilt = 0.07 + 0.05 * math.sin(q * n * PI * 2)
                    sq = 0.5 * max(0, math.cos(q * n * 2 * PI)) ** 6
        if 1.15 <= t < 2.55:                              # mira la pared sin dirección, busca, se encoge de hombros
            giro = 0.0
            sol_ = eback(p01(t, 1.2, 0.25))
            tilt = 0.16 * math.sin((t - 1.15) * 5.2)
            sq = 0.6 * math.exp(-(t - 1.15) * 7)
        if t >= T['arma'] and t < T['llega'] - 0.25:
            vis = False
        if T['llega'] + 1.0 <= t < T['renueva']:          # festeja: dos saltos
            u = t - T['llega'] - 1.0
            z = 0.20 * abs(math.sin(u * PI / 0.42)) * (u < 0.84)
            sol_, tilt = 1.0, 0.10 * math.sin(u * 7)
            sq = 0.7 * max(0, 1 - abs(math.sin(u * PI / 0.42)) * 5) * (u < 0.9)
        if T['renueva'] <= t < T['otro'] - 0.25 or t >= T['ficha'] - 0.1:
            vis = False
        if t >= T['otro'] + 1.75:
            vis = False
        sobre.pose(x, y, z, paso, giro, tilt + r12(f's{f}', 0.012), sol_, dirx, sq, vis)
        # puerta del vecino: abre, entra, cierra
        o = T['otro'] + 0.85
        pv.rotation_euler = (0, 0, 1.9 * eio(p01(t, o, 0.3)) * (1 - eio(p01(t, o + 0.95, 0.25))) * -1)
        # etiquetas
        for n, (t0, t1, px, py, pz, al) in dict(web=(a + 1.45, T['terreno'], 0.40, -0.42, 0.42, 0), hosting=(T['sube'] + 0.62, T['baja'] - 0.05, 0.0, -0.18, 0.62, 0), dominio=(T['clava'] + 0.35, T['llega'] + 0.0, 0.10, -0.52, 0.34, 0)).items():
            q = eback(p01(t, t0, 0.3), 1.6)
            g = etq[n]
            ver(g, t0 <= t < t1)
            g.location, g.rotation_euler = (px, py, pz - 0.9 * (1 - q)), (0.03, 0.05 * math.sin(t * 6) * math.exp(-(t - t0) * 2) + 0.03, -0.06)
        # un año entero en dos segundos: hojas que vuelan y sombras que giran
        for i, g in enumerate(meses):
            t0 = T['renueva'] + 0.15 + i * (T['pin'] - 0.7 - T['renueva']) / 12
            u = (t - t0) / 0.75
            g.hide_render = not 0 <= u <= 1
            g.location = (lerp(1.05, -1.25, u) + r12(i, 0.10), -0.75 - 0.25 * (i % 3) / 2, 0.62 + 0.26 * math.sin(u * PI + i) + 0.20 * r12(i + 70))
            g.rotation_euler = (0.5 * math.sin(u * 4 + i), 0.5 * math.sin(u * 3 + i * 2) - 0.2, 0.7 * math.sin(u * 5 + i))
        giro_sol = 0.0
        if T['renueva'] <= t < T['pin']:
            giro_sol = ((t - T['renueva']) / (T['pin'] - 0.6 - T['renueva']) * 3) % 1 if t < T['pin'] - 0.6 else 0
        sol.rotation_euler = (math.radians(50 - 22 * math.sin(giro_sol * PI)), 0, math.radians(-52 + 104 * giro_sol))
        # título, ficha
        ver(tit, t < T['arma'])
        tit.location, tit.rotation_euler = (0.0, -0.35, 2.74), (0.0, 0.012 * math.sin(t * 2.2) + r12(f'ti{f // 2}', 0.003), 0)
        ver(ficha, t >= T['ficha'])
        q = eback(p01(t, T['ficha'], 0.45), 1.2)
        ficha.location, ficha.rotation_euler = (0.0, -1.32, 0.72 - 1.7 * (1 - q)), (-0.05, 0.022 * math.sin(t * 1.4) + r12(f'fi{f // 2}', 0.002), 0.03)
        ver(marca, t >= T['logo'])
        q = eback(p01(t, T['logo'], 0.5), 1.3)
        marca.location, marca.rotation_euler = (0.0, -1.32, 1.70 + 1.2 * (1 - q)), (0, 0.02 * math.sin(t * 3) + 0.05 * (1 - q), 0)
        for g, tc in zip(tildes, (T['check1'], T['check2'])):
            q = eback(p01(t, tc, 0.25), 2.2)
            ver(g, t >= tc)
            g.scale = (max(0.01, 1.7 - 0.7 * q),) * 3
            g.location.y = -0.034 - 0.25 * (1 - min(1, q))
        for i, g in enumerate(arboles):
            g.rotation_euler = (r12(f'a{i}{f // 3}', 0.010), r12(f'b{i}{f // 3}', 0.010), 0)
        for i, g in enumerate(nubes):
            g.location.x = (-2.7, 2.3, 3.6, -0.5)[i] + 0.035 * t
        gato.scale = (1, 1, 1 + 0.025 * math.sin(t * 2.4))
        cola.rotation_euler = (0, 0.12 * math.sin(t * 1.6), 0)

    def cam_en(t, f):
        s = (r12(f'kx{f // 2}', 0.0022), 0, r12(f'kz{f // 2}', 0.0022))
        L = lambda a, b, k: tuple(lerp(p, q, k) for p, q in zip(a, b))  # noqa: E731
        if t < 1.95:
            k = p01(t, 0, 1.95)
            pos, obj, le, fs, fo = L((0.55, -3.95, 0.95), (0.36, -3.75, 1.0), k), (0, 0, 1.42), 32, 5.0, (0, -0.3, 0.8)
        elif t < T['arma']:                               # cerca: el sobre y la marca vacía
            k = p01(t, 1.95, T['arma'] - 1.95)
            pos, obj, le, fs, fo = L((-0.62, -2.7, 0.52), (-0.10, -2.7, 0.56), eio(k)), L((0.06, 0, 0.66), (0.42, 0, 0.62), eio(k)), 40, 3.2, (0.2, -0.35, 0.6)
        elif t < T['terreno']:                            # se arma, de arriba
            k = p01(t, T['arma'], T['terreno'] - T['arma'])
            pos, obj, le, fs, fo = L((-1.9, -3.4, 3.1), (-0.9, -4.1, 1.7), eio(k)), L((0, 0.2, 0.45), (0.05, 0.1, 0.88), eio(k)), 36, 5.0, (0, 0, 0.6)
        elif t < T['chapa']:                              # el terreno, bajito
            k = p01(t, T['terreno'], T['chapa'] - T['terreno'])
            pos, obj, le, fs, fo = L((1.0, -3.6, 0.55), (0.55, -3.7, 0.62), k), (0.02, 0, 0.86), 35, 5.0, (0, -0.15, 0.4)
        elif t < T['llega']:                              # la chapa se clava
            k = p01(t, T['chapa'], T['llega'] - T['chapa'])
            pos, obj, le, fs, fo = L((-0.75, -2.75, 0.95), (-0.35, -2.55, 0.88), eio(k)), (0.03, 0, 0.80), 40, 3.6, (0, 0, 0.9)
        elif t < T['renueva']:                            # lo encuentran
            k = p01(t, T['llega'], T['renueva'] - T['llega'])
            pos, obj, le, fs, fo = L((0.75, -3.9, 0.42), (0.45, -3.6, 0.50), k), (0, 0, 0.90), 36, 4.5, (0, -0.3, 0.7)
        elif t < T['cae']:                                # pasa el año
            k = p01(t, T['renueva'], T['cae'] - T['renueva'])
            pos, obj, le, fs, fo = L((0.0, -3.0, 0.86), (0.10, -2.15, 0.80), eio(k)), (0.0, 0, lerp(0.86, 0.74, k)), 40, 3.2, (0, 0.05, 0.9)
        elif t < T['otro'] - 0.25:                        # cae a la vereda
            k = p01(t, T['cae'], 0.9)
            pos, obj, le, fs, fo = (0.25, -2.9, 0.30), (-0.05, 0, lerp(0.62, 0.42, k)), 38, 3.2, (0, -0.3, 0.3)
        elif t < T['ficha']:                              # la puede usar otro
            k = eio(p01(t, T['otro'] - 0.25, 1.35))
            pos, obj, le, fs, fo = L((0.9, -4.1, 0.75), (VX - 0.25, -3.7, 0.72), k), L((0.75, 0, 0.88), (VX, 0, 0.86), k), 36, 4.5, L((0.5, -0.4, 0.7), (VX, -0.2, 0.7), k)
        else:
            k = eio(p01(t, T['ficha'], 1.6))
            pos, obj, le, fs, fo = L((0.25, -4.7, 0.78), (0.06, -4.25, 0.78), k), (0.0, 0, 0.93), 42, 3.4, (0, -1.32, 0.8)
        encuadrar(cam, tuple(a + b for a, b in zip(pos, s)), obj, lens=le, fstop=fs, foco=fo)
    return sc, pose, cam_en


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/direccion/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS, look='AgX - Punchy')
    sc.view_settings.exposure = 1.0

    def elegir(t, f):
        pose(t, f)
        cam_en(t, f)
        return sc
    render_cuadros(args, FPS, elegir)
