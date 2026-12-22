"""
«La misma palabra» — primera impresión de una web. CONFIANZA, idéntica, en cartón mojado, chapa oxidada, globos de
plástico y bronce. Concepto y descartes: src/estudio/palabra/CONCEPTO.md.

Escala: 1 unidad = alto de una letra. Pared en y=0 mirando a -Y, piso en z=0, letras en grilla CON / FIA / NZA.
  Antes: /opt/mallas/bin/python scripts/estudio/palabra_mallas.py
  /opt/bpyenv/bin/python scripts/estudio/palabra.py --out out/palabra/frames --w 720 --h 1280 --samples 16
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, p01, srgb, link, nueva_escena
from mathutils import Vector

FPS, DUR = 24, 20.0
TOTAL = int(FPS * DUR)
FUENTE = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
GRILLA = ['CON', 'FIA', 'NZA']
PX, PZ = 1.14, 1.15
Z0 = 0.52                     # centro de la fila de abajo
C0 = (0, -0.1, Z0 + PZ)       # centro de la palabra


def lugar(r, c):
    return (c - 1) * PX, Z0 + (2 - r) * PZ


# ------------------------------------------------------------------ mallas
def letra_plana(sc, ch, esp, mat, bisel=0.012, cortes=0):
    """Letra corpórea con el centro de su caja en el origen; `cortes` agrega filas de vértices para poder doblarla."""
    ob = text_obj('tmp', ch, 1.0, esp / 2, mat, FUENTE)
    ob.data.bevel_depth, ob.data.bevel_resolution, ob.data.resolution_u = bisel, 3, 24
    me = bpy.data.meshes.new_from_object(ob)
    bpy.data.objects.remove(ob)
    v = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    alto = np.ptp(v[:, 1]) / (1.04 if ch in 'CO' else 1.0)      # mayúscula = 1; las curvas sobresalen un poco
    v[:, :2] -= (v[:, :2].max(0) + v[:, :2].min(0)) / 2
    v[:, :2] /= alto
    v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)      # de pie, mirando a -Y
    me.vertices.foreach_set('co', v.ravel())
    if cortes:
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        for i in range(1, cortes):
            z = -0.55 + 1.1 * i / cortes
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
        bm.to_mesh(me)
        bm.free()
    for p in me.polygons:
        p.use_smooth = False
    me.update()
    return link(sc, bpy.data.objects.new(ch, me))


def coords(ob):
    v = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get('co', v)
    return v.reshape(-1, 3)


def poner(ob, v):
    ob.data.vertices.foreach_set('co', np.ascontiguousarray(v, np.float32).ravel())
    ob.data.update()


def doblar(v, bisagra, ang, largo=0.2, sesgo=0.0):
    """Dobla hacia la cámara todo lo que está por encima de `bisagra` (arco suave de `largo`, luego recto)."""
    if ang < 1e-3:
        return v
    v = v.copy()
    s = np.maximum(0, v[:, 2] - bisagra - sesgo * v[:, 0])
    a = ang * np.minimum(1, s / largo)
    r = largo / ang
    recto = np.maximum(0, s - largo)
    cz = r * np.sin(a) + recto * np.cos(ang)
    cy = -(r * (1 - np.cos(a)) + recto * np.sin(ang))
    base = v[:, 2] - s
    y = v[:, 1]
    v[:, 1] = cy + y * np.cos(a)
    v[:, 2] = base + cz + y * np.sin(a)
    return v


# ------------------------------------------------------------------ materiales de nodos
class N:
    """Atajo para armar materiales por nodos."""
    def __init__(self, nombre):
        self.m = bpy.data.materials.new(nombre)
        self.m.use_nodes = True
        self.nt = self.m.node_tree
        self.b = self.nt.nodes['Principled BSDF']
        self.tc = self.nt.nodes.new('ShaderNodeTexCoord')

    def set(self, k, v):
        i = self.b.inputs[k]
        if hasattr(v, 'links'):
            self.nt.links.new(v, i)
        else:
            i.default_value = v
        return self

    def coord(self, tipo='Object', esc=(1, 1, 1)):
        mp = self.nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = esc
        self.nt.links.new(self.tc.outputs[tipo], mp.inputs['Vector'])
        return mp.outputs['Vector']

    def ruido(self, escala, detalle=8, vec=None, rug=0.55, dist=0.0):
        n = self.nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = escala, detalle
        n.inputs['Roughness'].default_value, n.inputs['Distortion'].default_value = rug, dist
        self.nt.links.new(vec or self.coord(), n.inputs['Vector'])
        return n.outputs['Fac']

    def rango(self, x, a, b, c=0.0, d=1.0):
        n = self.nt.nodes.new('ShaderNodeMapRange')
        for k, val in zip(('From Min', 'From Max', 'To Min', 'To Max'), (a, b, c, d)):
            n.inputs[k].default_value = val
        self.nt.links.new(x, n.inputs['Value'])
        return n.outputs['Result']

    def mezcla(self, f, a, b):
        n = self.nt.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        self.nt.links.new(f, n.inputs['Factor'])
        for k, val in ((6, a), (7, b)):
            if isinstance(val, str):
                n.inputs[k].default_value = srgb(val)
            else:
                self.nt.links.new(val, n.inputs[k])
        return n.outputs[2]

    def cuenta(self, op, a, b=0.0):
        n = self.nt.nodes.new('ShaderNodeMath')
        n.operation = op
        for i, val in enumerate((a, b)):
            if hasattr(val, 'links'):
                self.nt.links.new(val, n.inputs[i])
            else:
                n.inputs[i].default_value = val
        return n.outputs[0]

    def eje(self, vec, cual):
        n = self.nt.nodes.new('ShaderNodeSeparateXYZ')
        self.nt.links.new(vec, n.inputs[0])
        return n.outputs[cual]

    def bump(self, h, fuerza, dist=0.02):
        n = self.nt.nodes.new('ShaderNodeBump')
        n.inputs['Strength'].default_value, n.inputs['Distance'].default_value = fuerza, dist
        self.nt.links.new(h, n.inputs['Height'])
        return self.set('Normal', n.outputs['Normal'])


def m_carton():
    n = N('carton')
    gen, obj = n.tc.outputs['Generated'], n.coord()
    normal = n.eje(n.tc.outputs['Normal'], 'Y')
    frente = n.rango(n.cuenta('ABSOLUTE', normal), 0.55, 0.75)
    x, z = n.eje(obj, 'X'), n.eje(obj, 'Z')
    y = n.eje(obj, 'Y')
    # canal corrugado: rayas finas en el frente; en el canto, la onda entre dos tapas
    raya = n.cuenta('SINE', n.cuenta('MULTIPLY', x, 190.0))
    onda = n.cuenta('SINE', n.cuenta('MULTIPLY', n.cuenta('ADD', x, z), 130.0))
    hueco = n.rango(n.cuenta('ABSOLUTE', n.cuenta('SUBTRACT', n.cuenta('MULTIPLY', y, 28.0), onda)), 0.25, 0.55)
    kraft = n.mezcla(n.ruido(5), '#B98A58', '#A17446')
    kraft = n.mezcla(n.rango(n.ruido(120, 3), 0.62, 0.72), kraft, '#8A6138')
    # mojado: sube desde abajo y mancha con borde irregular
    m = n.cuenta('ADD', n.cuenta('MULTIPLY', n.ruido(3.2, 6), 1.0), n.cuenta('MULTIPLY', n.eje(gen, 'Z'), -0.35))
    mojado = n.rango(m, 0.27, 0.33)
    base = n.mezcla(mojado, kraft, '#5E3F22')
    canto = n.mezcla(hueco, '#C69A66', '#2E1D0F')
    n.set('Base Color', n.mezcla(frente, canto, base))
    n.set('Roughness', n.rango(mojado, 0, 1, 0.88, 0.42))
    n.bump(n.cuenta('ADD', n.cuenta('MULTIPLY', raya, 0.25), n.ruido(9, 4)), 0.35, 0.012)
    return n.m


def m_chapa():
    n = N('chapa')
    r = n.ruido(3.4, 12, rug=0.68, dist=0.4)
    oxido = n.rango(r, 0.535, 0.56)
    borde = n.rango(r, 0.51, 0.535)
    pintura = n.mezcla(n.ruido(14), '#E9DFC6', '#CFC2A2')
    ox = n.mezcla(n.ruido(26, 10), '#7A3414', '#2E130A')
    ox = n.mezcla(n.rango(n.ruido(60, 6), 0.58, 0.7), ox, '#B85A1E')
    n.set('Base Color', n.mezcla(oxido, n.mezcla(borde, pintura, '#A86A3A'), ox))
    n.set('Roughness', n.rango(oxido, 0, 1, 0.38, 0.92))
    n.bump(n.cuenta('ADD', n.cuenta('MULTIPLY', oxido, -0.8), n.cuenta('MULTIPLY', n.ruido(70, 8), 0.35)), 0.6, 0.012)
    return n.m


def m_globo(color):
    n = N('globo')
    n.set('Base Color', srgb(color)).set('Roughness', 0.16).set('Coat Weight', 0.8).set('Coat Roughness', 0.04)
    n.set('Subsurface Weight', 0.12).set('Subsurface Radius', (0.12, 0.05, 0.03))
    n.bump(n.ruido(16, 3), 0.12, 0.02)
    return n.m


def m_bronce():
    n = N('bronce')
    cep = n.ruido(3, 6, n.coord(esc=(1.5, 1.5, 110)))
    base = n.mezcla(n.ruido(2.2, 6), '#C08A4A', '#A46F35')
    n.set('Base Color', base).set('Metallic', 1.0)
    n.set('Roughness', n.cuenta('ADD', n.rango(cep, 0.3, 0.7, 0.17, 0.33), n.rango(n.ruido(7, 5), 0.4, 0.8, 0.0, 0.1)))
    n.bump(cep, 0.05, 0.004)
    return n.m


def m_travertino():
    n = N('travertino')
    capas = n.ruido(1.2, 10, n.coord(esc=(0.5, 0.5, 5.5)), dist=0.5)
    poros = n.rango(n.ruido(8, 5, n.coord(esc=(1.0, 1.0, 5.0))), 0.63, 0.68)
    base = n.mezcla(n.rango(capas, 0.3, 0.7), '#E9DDC9', '#CDB798')
    n.set('Base Color', n.mezcla(poros, base, '#9A8262')).set('Roughness', 0.62)
    n.bump(n.cuenta('MULTIPLY', poros, -1.0), 0.5, 0.02)
    return n.m


def m_hormigon():
    n = N('hormigon')
    a = n.ruido(1.1, 10)
    chorreo = n.ruido(2.0, 6, n.coord(esc=(2.4, 1, 0.18)))
    base = n.mezcla(n.rango(a, 0.3, 0.7), '#7F8284', '#5C6063')
    n.set('Base Color', n.mezcla(n.rango(chorreo, 0.5, 0.75), base, '#3E4245')).set('Roughness', 0.8)
    n.bump(n.ruido(18, 10), 0.3, 0.02)
    return n.m


def m_asfalto():
    n = N('asfalto')
    charco = n.rango(n.ruido(0.75, 3), 0.44, 0.52)
    n.set('Base Color', n.mezcla(charco, '#2C2E31', '#101215'))
    n.set('Roughness', n.rango(charco, 0, 1, 0.75, 0.03)).set('Specular IOR Level', 0.6)
    n.bump(n.cuenta('MULTIPLY', n.ruido(80, 6), n.rango(charco, 0, 1, 1.0, 0.0)), 0.6, 0.02)
    return n.m


def m_revoque():
    n = N('revoque')
    r = n.ruido(1.3, 12, rug=0.66, dist=0.3)
    cae = n.rango(r, 0.53, 0.55)
    pint = n.mezcla(n.ruido(3), '#5FA39B', '#4A8A86')
    n.set('Base Color', n.mezcla(cae, pint, n.mezcla(n.ruido(12), '#A79C8C', '#857868'))).set('Roughness', 0.9)
    n.bump(n.cuenta('ADD', n.cuenta('MULTIPLY', cae, -1.0), n.cuenta('MULTIPLY', n.ruido(30, 8), 0.3)), 0.7, 0.03)
    return n.m


# ------------------------------------------------------------------ sets
def base_set(nombre, pared, piso):
    sc = nueva_escena(nombre)
    setup_render(sc)
    box(sc, 'pared', (22, 0.3, 16), (0, 0.15, 7.9), pared)
    box(sc, 'piso', (22, 16, 0.3), (0, -7.9, -0.15), piso)
    cam, _ = camara(sc)
    return sc, cam


def infinito(sc, mat, y0=1.6, radio=2.6, ancho=30, alto=16):
    """Fondo de estudio sin horizonte: piso, curva cóncava y pared hacia +Y."""
    perfil = [(-16, 0)] + [(y0 + radio * math.sin(a), radio - radio * math.cos(a)) for a in np.linspace(0, math.pi / 2, 32)] + [(y0 + radio, alto)]
    v = [(s * ancho / 2, y, z) for y, z in perfil for s in (-1, 1)]
    me = bpy.data.meshes.new('infinito')
    me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(perfil) - 1)])
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new('infinito', me))


def sol(sc, dir_, fuerza, color, ang=0.6):
    l = bpy.data.lights.new('sol', 'SUN')
    l.energy, l.color, l.angle = fuerza, srgb(color)[:3], math.radians(ang)
    o = link(sc, bpy.data.objects.new('sol', l))
    o.rotation_euler = Vector(dir_).to_track_quat('-Z', 'Y').to_euler()
    return o


def set_carton():
    sc, cam = base_set('carton', m_hormigon(), m_asfalto())
    mat, cinta = m_carton(), principled('cinta', '#CDB98C', rough=0.35, coat=0.3)
    L = {}
    rng = random.Random(4)
    for r, fila in enumerate(GRILLA):
        for c, ch in enumerate(fila):
            ob = letra_plana(sc, ch, 0.05, mat, 0.003, cortes=44)
            x, z = lugar(r, c)
            ob.location = (x + rng.uniform(-.02, .02), -0.06, z)
            ob.rotation_euler = (0, math.radians(rng.uniform(-2.2, 2.2)), 0)
            L[r, c] = (ob, coords(ob))
            if (r, c) != (0, 0):
                ct = box(sc, 'cinta', (0.3, 0.004, 0.09), (x + rng.uniform(-.12, .12), -0.094, z + 0.45), cinta, bevel=0.001)
                ct.rotation_euler = (0, math.radians(rng.uniform(-16, 16)), 0)
    move_loose_objects(sc)
    cielo_color(sc, '#8FA0B4', 0.55)
    area(sc, 'nublado', 6, 520, '#C9D8EA', (-4.5, -5.5, 7), (0, 0, 1.6))
    area(sc, 'calle', 1.6, 130, '#FFB46A', (4.4, -2.2, 3.6), (0.6, 0, 1.4))

    def upd(t, k):
        for (r, c), (ob, v) in L.items():
            if (r, c) == (0, 0):
                q = p01(t, 0.15, 0.95)
                a = 2.0 * eout(q, 2) + (0.16 * math.sin((t - 1.1) * 9) * math.exp(-(t - 1.1) * 3.2) if t > 1.1 else 0)
                poner(ob, doblar(v, 0.02, a, 0.22, 0.12))
            elif (r, c) == (1, 2):
                poner(ob, doblar(v, 0.16, 0.75 * eio(p01(t, 1.3, 1.9)), 0.3, -0.2))
            elif (r, c) == (2, 1):
                poner(ob, doblar(v, 0.2, 0.42, 0.3, 0.1))
        q = eio(p01(t, 0.55, 1.3))
        deriva = (t - 0.5) * 0.05
        encuadrar(cam, (lerp(-0.35, -0.5 + deriva, q), lerp(-2.9, -8.9, q), lerp(2.3, 1.25, q)),
                  (lerp(-1.0, 0.0, q), -0.2, lerp(2.75, 1.93, q)), lens=lerp(60, 50, q), fstop=lerp(2.0, 4.0, q))
    return sc, upd


def set_chapa():
    sc, cam = base_set('chapa', m_revoque(), m_hormigon())
    mat, bulon = m_chapa(), principled('bulon', '#5A3A28', rough=0.6, metal=0.8)
    piv = None
    for r, fila in enumerate(GRILLA):
        for c, ch in enumerate(fila):
            ob = letra_plana(sc, ch, 0.11, mat, 0.008)
            x, z = lugar(r, c)
            if (r, c) == (1, 0):
                px, pz = -0.27, 0.4
                v = coords(ob)
                v[:, 0] -= px
                v[:, 2] -= pz
                poner(ob, v)
                ob.location = (x + px, -0.17, z + pz)
                piv = ob
                cyl('bulon', 0.035, 0.05, (x + px, -0.25, z + pz), bulon, verts=6, bevel=0.006, rot=(math.pi / 2, 0, 0))
                move_loose_objects(sc)
            else:
                ob.location = (x, -0.17, z)
    move_loose_objects(sc)
    cielo_color(sc, '#9EC3E6', 0.5)
    sol(sc, (-0.62, 0.62, -0.62), 5.0, '#FFE2B4')

    def upd(t, k):
        tt = t - 0.2
        a = 0 if tt < 0 else 0.6 * (1 - math.exp(-tt * 2.6) * math.cos(tt * 8.5))
        piv.rotation_euler = (0, a, 0)
        encuadrar(cam, (lerp(1.5, 1.25, k), lerp(-7.1, -6.7, k), 0.5), (0.12, -0.1, lerp(1.98, 1.92, k)), lens=lerp(36, 37, k), fstop=5.6)
    return sc, upd


def set_globos():
    sc = nueva_escena('globos')
    setup_render(sc)
    fondo = principled('fondo', '#EFA500', rough=0.6)
    infinito(sc, fondo)
    cam, _ = camara(sc)
    D = np.load('out/palabra/mallas.npz')
    mat = m_globo('#B3100A')
    rng = random.Random(9)
    L = []
    for r, fila in enumerate(GRILLA):
        for c, ch in enumerate(fila):
            v, f, d = D[ch + '_v'], D[ch + '_f'], D[ch + '_d']
            me = bpy.data.meshes.new(ch)
            me.from_pydata([], [], [])
            me.vertices.add(len(v))
            me.vertices.foreach_set('co', v.ravel())
            me.loops.add(f.size)
            me.loops.foreach_set('vertex_index', f.ravel())
            me.polygons.add(len(f))
            me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32))
            me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
            me.update(calc_edges=True)
            me.materials.append(mat)
            ob = link(sc, bpy.data.objects.new('g_' + ch, me))
            x, z = lugar(r, c)
            ob.location = (x, 0, z + 0.03)
            fase = [rng.uniform(0, 6.3) for _ in range(6)]
            L.append((ob, v, d, fase, {(0, 1): 0.0, (1, 2): 0.35, (2, 0): 0.6, (0, 2): 0.75}.get((r, c), 1.2), r))
    cielo_color(sc, '#FFF1D0', 0.32)
    area(sc, 'key', 2.6, 700, '#FFFFFF', (-3.8, -4.6, 5.4), (0, 0, 1.7), sy=1.2)
    area(sc, 'tira', 0.4, 260, '#FFFFFF', (3.6, -2.8, 2.6), (0, 0, 1.7), sy=4.5)

    def upd(t, k):
        for ob, v, d, F, ret, r in L:
            p = eio(p01(t, 0.1 + ret, 1.5))
            w = v.copy()
            arr = (np.sin(v[:, 0] * 19 + F[0]) * np.sin(v[:, 2] * 15 + F[1]) + 0.6 * np.sin((v[:, 0] + v[:, 2]) * 31 + F[2])
                   + 0.5 * np.sin((v[:, 0] - v[:, 2]) * 23 + F[3]))
            w[:, 1] = v[:, 1] * (1 - 0.68 * p) + np.sign(v[:, 1]) * arr * d * 0.02 * p
            w[:, 0] = v[:, 0] * (1 + 0.03 * p) + 0.015 * p * np.sin(v[:, 2] * 12 + F[4])
            w = doblar(w, -0.12, 1.5 * p ** 1.4, 0.5, 0.25 * math.sin(F[5]))
            w[:, 2] -= 0.05 * p
            poner(ob, w)
        encuadrar(cam, (lerp(-0.4, -0.1, k), lerp(-9.6, -9.1, k), 2.2), (0.02, 0, 1.92), lens=50, fstop=5.6)
    return sc, upd


def set_bronce():
    pi = m_travertino()
    sc, cam = base_set('bronce', pi, pi)
    mat = m_bronce()
    for r, fila in enumerate(GRILLA):
        for c, ch in enumerate(fila):
            ob = letra_plana(sc, ch, 0.2, mat, 0.014)
            x, z = lugar(r, c)
            ob.location = (x, -0.16, z)
    # juntas de la piedra
    junta = principled('junta', '#8E7A5E', rough=0.9)
    for z in (1.095 + 0.0, 2.245, 3.6, 5.1):
        box(sc, 'j', (22, 0.012, 0.012), (0, 0.0, z), junta)
    for x in (-3.4, 3.4):
        box(sc, 'j', (0.012, 0.012, 16), (x, 0.0, 7.9), junta)
    move_loose_objects(sc)
    cielo_color(sc, '#BFD4F2', 0.42)
    s = sol(sc, (0.62, 0.66, -0.52), 5.2, '#FFD9A0', 0.5)
    area(sc, 'rebote', 5, 130, '#FFE9CC', (3.5, -5.5, 2.4), (0, 0, 1.7))
    # follaje fuera de cuadro: su sombra se mueve sobre la piedra
    hoja = principled('hoja', '#3E5A34', rough=0.6)
    d = Vector((0.62, 0.66, -0.52)).normalized()
    centro = Vector((0.2, 0, 2.2)) - d * 8.5
    u = d.cross(Vector((0, 0, 1))).normalized()
    w = u.cross(d).normalized()
    follaje = link(sc, bpy.data.objects.new('follaje', None))
    follaje.location = centro
    rng = random.Random(21)
    me = bpy.data.meshes.new('hoja')
    me.from_pydata([(0, 0, 0), (0.06, 0, 0.14), (0, 0, 0.36), (-0.06, 0, 0.14)], [], [(0, 1, 2, 3)])
    me.materials.append(hoja)
    for _ in range(34):
        ox, oz = rng.uniform(-3.6, 3.6), rng.uniform(-2.6, 3.4)
        if abs(ox) < 0.7 and abs(oz) < 0.9:
            continue
        a0 = rng.uniform(-0.9, 0.9)
        for i in range(20):
            q = u * (ox + math.cos(a0) * i * 0.075) + w * (oz + math.sin(a0) * i * 0.075 - 0.004 * i * i)
            h = link(sc, bpy.data.objects.new('hoja', me))
            h.parent = follaje
            h.location = q
            h.rotation_euler = (rng.uniform(-0.6, 0.6), a0 + (1.1 if i % 2 else -1.1) + rng.uniform(-.3, .3), math.atan2(u.y, u.x) + rng.uniform(-.5, .5))

    def luz(t):
        follaje.location = centro + u * (0.22 * math.sin(t * 0.9)) + w * (0.09 * math.sin(t * 1.35 + 1))
        ang = lerp(-0.10, 0.10, t / 13.3)
        s.rotation_euler = Vector((0.62 + ang, 0.66, -0.52)).to_track_quat('-Z', 'Y').to_euler()

    def macro(t, k):          # 6,75–9,45 rasante sobre el canto de las letras
        luz(t - 6.7)
        q = eio(k)
        encuadrar(cam, (lerp(-2.5, -1.9, q), lerp(-1.35, -1.75, q), lerp(1.45, 1.75, q)), (lerp(-0.5, 0.1, q), -0.25, 1.72), lens=60, fstop=2.0)

    def bajo(t, k):           # 9,45–11,75 contrapicado
        luz(t - 6.7)
        encuadrar(cam, (lerp(1.4, 1.0, k), lerp(-5.5, -5.2, k), 0.32), (lerp(0.1, 0.0, k), -0.1, 2.0), lens=30, fstop=4.0)

    def detalle(t, k):        # 11,75–15,1 la luz cruza la Z
        luz(t - 6.7)
        encuadrar(cam, (lerp(0.9, 0.35, k), -3.0, lerp(0.75, 0.95, k)), (lerp(0.25, 0.0, k), -0.26, 0.62), lens=70, fstop=2.2)

    def cierre(t, k):         # 15,1–20 general de frente, cámara que retrocede
        luz(t - 6.7)
        q = eout(k, 2)
        encuadrar(cam, (0, lerp(-8.7, -10.2, q), lerp(1.9, 1.5, q)), (0, 0, lerp(1.85, 1.15, q)), lens=50, fstop=5.6)
    return sc, macro, bajo, detalle, cierre


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    a, ua = set_carton()
    b, ub = set_chapa()
    c, uc = set_globos()
    d, m, j, z, f = set_bronce()
    return [Plano('carton', 0, 3.35, a, ua), Plano('chapa', 3.35, 5.05, b, ub), Plano('globos', 5.05, 6.75, c, uc),
            Plano('macro', 6.75, 9.45, d, m), Plano('bajo', 9.45, 11.75, d, j), Plano('detalle', 11.75, 15.1, d, z),
            Plano('cierre', 15.1, DUR, d, f)]


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/palabra/frames')
    planos = armar()

    def elegir(t, f):
        p = plano_en(planos, t)
        sc = p.set
        setup_render(sc, args.w, args.h, args.samples, FPS)
        p.update(t if sc.name.startswith('bronce') else t - p.a, p.k(t))
        return sc

    render_cuadros(args, FPS, elegir)
