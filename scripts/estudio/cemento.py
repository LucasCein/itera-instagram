"""«140 bolsas de cemento» — proyecto real (el sistema de Ceyba, demo con datos ficticios). Dos pallets en una obra, a la mañana.

  python3 scripts/estudio/cemento_tex.py
  /opt/bpyenv/bin/python scripts/estudio/cemento.py --out public/estudio/cemento/frames     (o render/cemento.json en Actions)

1 unidad = 1 m. Pallets de 1,20 × 1,00 con 14 capas de 5 bolsas (70 cada uno). La pantalla del teléfono se pega después
con cemento_esquinas.py. Concepto: src/estudio/cemento/CONCEPTO.md.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, eback, p01, smooth, srgb, link, nueva_escena, ROOT
from mathutils import Euler, Quaternion, Vector

Q = json.load(open(os.path.join(ROOT, 'src/estudio/cemento/tiempos.json')))
TEX = os.path.join(ROOT, 'public/estudio/cemento/tex')
FPS, PI = 24, math.pi
TOTAL = round(Q['dur'] * FPS)
BA, BL, BH = .405, .605, .112                 # ancho, largo y alto de una bolsa apilada
Z0 = .145                                     # alto del pallet
PX = .74                                      # centro de cada pallet en x


def malla(sc, nombre, vs, fs, mat, uv=None, suave=True):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [suave] * len(fs))
    if uv:
        c = me.uv_layers.new()
        for l in me.loops:
            c.data[l.index].uv = uv[l.vertex_index]
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def papel(nombre, archivo, rough=.82, bump=.25):
    """Papel kraft impreso, con arrugas finas."""
    m, tex = image_mat(nombre, f'{TEX}/{archivo}.png', rough=rough)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    co, n = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Distortion'].default_value = 16, 5, 1.6
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, .012
    nt.links.new(co.outputs['Object'], n.inputs['Vector'])
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def bolsa(sc, nombre, mat, seed, nx=26, ny=36, inflada=1.0):
    """Bolsa llena: almohada de cantos blandos con hombros, arrugas en las puntas y la solapa cosida."""
    r = np.random.default_rng(seed)
    u, v = np.meshgrid(np.linspace(-1, 1, nx + 1), np.linspace(-1, 1, ny + 1))
    alto = np.clip(1 - np.abs(u) ** 5, 0, 1) ** .55 * np.clip(1 - np.abs(v) ** 7, 0, 1) ** .60
    fase = r.uniform(0, 6, 6)
    onda = .035 * np.sin(3.1 * u + fase[0]) * np.cos(2.3 * v + fase[1]) + .025 * np.sin(6 * v + 2 * u + fase[2])
    punta = np.clip((np.abs(v) - .62) / .38, 0, 1)
    arr = .10 * punta * np.sin(u * 17 + fase[3] + 2 * np.sign(v)) * (1 - np.abs(u) ** 4)
    lados = np.clip((np.abs(u) - .7) / .3, 0, 1)
    arr2 = .05 * lados * np.sin(v * 19 + fase[4])
    x = u * BA / 2 * (1 - .035 * np.abs(v) ** 6) + .004 * np.sin(v * 9 + fase[5])
    y = v * BL / 2 * (1 - .02 * np.abs(u) ** 4)
    vs, fs, uv = [], [], []
    for s in (1, -1):
        z = s * (BH / 2) * inflada * alto * (1 + (onda + arr + arr2) * (1 if s > 0 else .6))
        b = len(vs)
        vs += list(zip(x.ravel(), y.ravel(), z.ravel()))
        uv += list(zip(((u + 1) / 2).ravel(), ((v + 1) / 2).ravel()))
        for j in range(ny):
            for i in range(nx):
                q = (b + j * (nx + 1) + i, b + j * (nx + 1) + i + 1, b + (j + 1) * (nx + 1) + i + 1, b + (j + 1) * (nx + 1) + i)
                fs.append(q if s > 0 else q[::-1])
    o = malla(sc, nombre, vs, fs, mat, uv)
    m = o.modifiers.new('w', 'WELD')
    m.merge_threshold = .0004
    return o


def inst(sc, ob, loc=(0, 0, 0), rot=(0, 0, 0), esc=1):
    c = link(sc, bpy.data.objects.new(ob.name, ob.data))
    for m in ob.modifiers:
        n = c.modifiers.new(m.name, m.type)
        n.merge_threshold = m.merge_threshold
    c.location, c.rotation_euler, c.scale = loc, rot, (esc,) * 3
    return c


class Mundo:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = nueva_escena('cemento')
        self.cam, _ = camara(sc)
        self.r = r = random.Random(5)
        mats = [papel(f'b{i}', f'b{i}') for i in range(3)]
        self.moldes = [bolsa(sc, f'bolsa{i}', mats[i % 3], i) for i in range(6)]
        self.preg = [bolsa(sc, f'preg{i}', papel(f'q{i}', f'q{i}', bump=.16), 20 + i, inflada=1.05) for i in range(3)]
        for o in self.moldes:
            o.location = (0, 0, -50)
        self.pallets()
        self.bolsas = []
        for capa in range(14):
            for p in (-1, 1):
                esp = (capa + (p > 0)) % 2
                sit = [(-.40, .20, 0), (0, .20, 0), (.40, .20, 0), (-.30, -.30, 1), (.30, -.30, 1)]
                for x, y, g in sit:
                    if esp:
                        x, y = -x, -y
                    k = len(self.bolsas)
                    o = inst(sc, self.moldes[r.randrange(6)])
                    self.bolsas.append((o, Vector((p * PX + x + r.uniform(-.008, .008), y + r.uniform(-.008, .008), Z0 + BH * (capa + .5) * .985)),
                                        (r.uniform(-.012, .012), r.uniform(-.012, .012), g * PI / 2 + PI * r.randrange(2) + r.uniform(-.025, .025)), k))
        self.alto = Z0 + BH * 14 * .985
        self.apoyo = box(sc, 'apoyo', (.18, .12, .30), (0, 0, 0), noise_rough(principled('barro2', '#C4643C', rough=.9), .9, .08, 40, bump=.3), bevel=.005)
        self.tel = telefono(sc, self._pantalla(), color_marco='#2B2F33', color_dorso='#3A3F44')
        self.obra()
        self.luces()
        self.etiqueta()

    def _pantalla(self):
        from PIL import Image
        f = os.path.join(TEX, 'pantalla.png')
        Image.new('RGB', (390, 844), '#EEF3F2').save(f)
        return f

    def pallets(self):
        ma = [madera(f'pal{i}', c, d, 6, .8) for i, (c, d) in enumerate((('#C39A66', '#9A7446'), ('#B98E5A', '#8C683E'), ('#CDA777', '#A98253')))]
        r = random.Random(2)
        for p in (-1, 1):
            for i in range(7):
                box(self.sc, 'tab', (1.22, .105, .022), (p * PX, -.445 + i * .148, .131), ma[r.randrange(3)], bevel=.004, seg=2)
            for x in (-.55, 0, .55):
                box(self.sc, 'lar', (.09, 1.0, .10), (p * PX + x, 0, .07), ma[r.randrange(3)], bevel=.005, seg=2)
                box(self.sc, 'pie', (.10, 1.0, .02), (p * PX + x, 0, .01), ma[r.randrange(3)], bevel=.004, seg=2)

    def obra(self):
        sc, r = self.sc, random.Random(9)
        piso = noise_rough(principled('piso', '#A39B8E', rough=.9), .9, .1, 5, bump=.5)
        nt = piso.node_tree
        b = nt.nodes['Principled BSDF']
        co, n, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeValToRGB')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = 1.6, 14, .68
        ra.color_ramp.elements[0].color, ra.color_ramp.elements[1].color = srgb('#7F766A'), srgb('#C3BAAB')
        ra.color_ramp.elements[0].position, ra.color_ramp.elements[1].position = .35, .68
        nt.links.new(co.outputs['Object'], n.inputs['Vector'])
        nt.links.new(n.outputs['Fac'], ra.inputs['Fac'])
        nt.links.new(ra.outputs['Color'], b.inputs['Base Color'])
        box(sc, 'piso', (40, 40, .2), (0, 6, -.1), piso)
        horm = noise_rough(principled('horm', '#A9A59C', rough=.85), .85, .1, 14, bump=.35)
        hierro = noise_rough(principled('hierro', '#7B4630', rough=.7, metal=.5), .7, .15, 80)
        for x, y in ((-3.3, 3.6), (0.2, 5.2), (3.4, 3.8), (-1.9, 8.2), (3.0, 8.8), (-5.2, 6.4), (5.9, 6.6)):
            h = r.uniform(2.6, 3.0)
            box(sc, 'col', (.34, .34, h), (x, y, h / 2), horm, bevel=.012)
            for a in (-.11, .11):
                for c in (-.11, .11):
                    cyl('fe', .009, .9, (x + a, y + c, h + .42), hierro, 10, rot=(r.uniform(-.06, .06), r.uniform(-.06, .06), 0))
            for k in range(3):
                box(sc, 'estr', (.25, .25, .008), (x, y, h + .15 + k * .2), hierro)
        box(sc, 'losa', (16, 5.5, .22), (0, 9.6, 3.12), horm, bevel=.02)
        for x in np.arange(-4.6, 5, .92):                                         # puntales
            cyl('punt', .03, 3.0, (x, 7.1, 1.5), principled('punt', '#C7462B', rough=.5, metal=.3), 16)
        # ladrillos huecos apilados
        lad, _ = image_mat('lad', f'{TEX}/ladrillo.png', rough=.9)
        barro = noise_rough(principled('barro', '#C4643C', rough=.9), .9, .08, 40, bump=.3)
        for i in range(6):
            for j in range(6):
                for k in range(2):
                    x, y, z = -2.35 + i * .185 + (j % 2) * .0, 1.75 + k * .34, .07 + j * .125
                    box(sc, 'ladr', (.178, .33, .12), (x, y, z), barro, bevel=.004, seg=1)
                    if not k:
                        plano_foto('cara', lad, .172, .114, (x, y - .1665, z), (PI / 2, 0, 0))
        mad = [madera(f'tab{i}', c, d, 5, .75) for i, (c, d) in enumerate((('#C79B62', '#9D7443'), ('#D8B27C', '#B28C55')))]
        for i in range(9):
            box(sc, 'tabla', (2.6, .2, .03), (2.95 + r.uniform(-.1, .1), 1.75 + (i % 3) * .21, .03 + (i // 3) * .034), mad[i % 2], bevel=.004, seg=2)
        for i in range(12):
            cyl('barra', .010, 4.2, (2.7, 1.15 + i * .022, .02 + (i % 3) * .016), hierro, 10, rot=(0, PI / 2, r.uniform(-.01, .01)))
        # cono y cinta de obra
        nar = principled('nar', '#E8571E', rough=.5)
        bl = principled('blc', '#F3EFE6', rough=.5)
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.15, radius2=.025, depth=.62, location=(-1.72, -.42, .33))
        o = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        o.data.materials.append(nar)
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.1045, radius2=.074, depth=.14, location=(-1.72, -.42, .30 + .06))
        bpy.context.active_object.data.materials.append(bl)
        bpy.ops.object.shade_smooth()
        box(sc, 'bcono', (.38, .38, .03), (-1.72, -.42, .016), nar, bevel=.01)

    def luces(self):
        sc = self.sc
        cielo_degradado(sc, '#F3C48D', '#6F9BCB', .62)
        s = bpy.data.lights.new('sol', 'SUN')
        s.energy, s.angle, s.color = 5.6, .03, (1, .80, .56)
        self.sol = link(sc, bpy.data.objects.new('sol', s))
        area(sc, 'rell', 4, 60, '#CFE0FF', (-3, -4, 4), (0, 0, 1))

    def etiqueta(self):
        """Etiqueta de papel abrochada a la bolsa: lo que el sistema sabe de esta pila."""
        sc = self.sc
        nx, ny = 24, 14
        m, _ = image_mat('etq', f'{TEX}/etiqueta.png', rough=.75)
        self.etx = malla(sc, 'etq', [(i / nx, j / ny, 0) for j in range(ny + 1) for i in range(nx + 1)],
                         [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], m,
                         [(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)])
        self.enx = (nx, ny)
        self.br = box(sc, 'broche', (.05, .006, .006), (0, 0, -50), metal('broche', '#C9CDD2', .25), bevel=.002)

    def poner_etiqueta(self, t):
        a = Q['etiqueta'] + .15
        k = p01(t, a, .4)
        W, H = .92, .5725
        nx, ny = self.enx
        ang = (1 - eback(k, 1.1)) * 1.5 + .03 * math.sin((t - a) * 7) * math.exp(-max(0, t - a - .3) * 2.2) + .05
        vs = []
        for j in range(ny + 1):
            for i in range(nx + 1):
                u, v = i / nx, 1 - j / ny                                          # v = 0 arriba, donde se abrocha
                b = ang * v ** 1.0
                vs.append(((u - .5) * W, -math.sin(b) * v * H - .012 * v * math.sin(u * PI), -math.cos(b) * v * H))
        self.etx.data.vertices.foreach_set('co', np.array(vs, np.float32).ravel())
        self.etx.data.update()
        y, z = -.545, 1.36
        self.etx.location = (PX, y, z) if k > 0 else (0, 0, -50)
        self.br.location = (PX, y - .004, z - .02) if k > 0 else (0, 0, -50)


def armar():
    M = Mundo()
    move_loose_objects(M.sc)
    M.sc.view_layers[0].update()
    return M


SITIO = Vector((0, -1.75, 0))                      # donde caen las tres bolsas con preguntas


def update(M, t):
    q, cam = Q, M.cam
    # las 140: caen por capas, cada vez más rápido
    n = len(M.bolsas)
    for o, pos, rot, k in M.bolsas:
        a = -.55 + 1.62 * (k / n) ** .8
        d = .30
        u = p01(t, a, d)
        z = (1 - u * u) * 2.3
        s = max(0.0, t - a - d)
        z -= .012 * math.sin(s * 30) * math.exp(-s * 14) if u >= 1 else 0
        o.location = pos + Vector((0, 0, z))
        o.rotation_euler = (rot[0] + .25 * (1 - u) * math.sin(k * 7.1), rot[1] + .25 * (1 - u) * math.cos(k * 3.3), rot[2])
        o.hide_render = u <= 0
    # las tres preguntas caen una arriba de otra
    for i, o in enumerate(M.preg):
        a = q[f'q{i}'] - .17
        u = p01(t, a, .2)
        s = max(0.0, t - a - .2)
        z = .10 + BH * i * .97 + (1 - u * u) * 2.2 + (.016 * math.exp(-s * 13) * math.cos(s * 38) if u >= 1 else 0)
        o.location = SITIO + Vector((.012 * (i - 1), .014 * (1 - i), z))
        o.rotation_euler = (.30 * (1 - u), -.2 * (1 - u) * (-1) ** i, math.radians((-3.5, 2.8, -1.2)[i]) + .5 * (1 - u) * (-1) ** i)
        o.hide_render = u <= 0
    # teléfono parado contra una bolsa, arriba de la pila
    k = p01(t, q['tel'] - .05, .55)
    r = M.tel['root']
    base = Vector((0, -1.72, .10 + BH * 2.55))
    r.scale = (.30,) * 3
    r.location = base + Vector((0, lerp(-.5, 0, eout(k)), .30 * .72 * math.sin(math.radians(74)) + .03 + .5 * (1 - eback(k, 1.1))))
    r.rotation_euler = (math.radians(74 - 30 * (1 - eout(k))), 0, math.radians(lerp(20, -5, eout(k))))
    M.apoyo.location = (.02, -1.53, .10 + BH * 2.5 + .155)
    M.apoyo.rotation_euler = (0, 0, -.12)
    M.apoyo.hide_render = not q['tel'] <= t < q['etiqueta']
    ver = q['tel'] - .06 <= t < q['etiqueta']
    for o in r.children_recursive:
        o.hide_render = not ver
    M.poner_etiqueta(t)
    # sol: en «cuatro llamados y un cuaderno» pasa la mañana entera
    k = smooth(p01(t, q['lejos'], q['tel'] - q['lejos']))
    M.sol.rotation_euler = (math.radians(lerp(58, 40, k)), math.radians(lerp(-38, 42, k)) if t < q['tel'] else math.radians(-30), 0)
    # cámara
    if t < q['cenital']:
        k = t / q['cenital']
        z = lerp(.62, 1.62, smooth(k))
        encuadrar(cam, (lerp(-1.0, -.55, k), lerp(-4.1, -5.3, smooth(k)), z), (0, 0, lerp(1.0, 1.42, smooth(k))), lens=35, fstop=4)
    elif t < q['lejos']:
        golpe = sum(math.exp(-max(0, t - q[f'q{i}'] - .03) * 13) * math.sin(max(0, t - q[f'q{i}'] - .03) * 60) for i in range(3) if t > q[f'q{i}'] + .03)
        i = sum(t > q[f'q{j}'] - .02 for j in range(3))
        cenital(cam, (SITIO.x, SITIO.y, .3), 1.46 + .018 * golpe + .03 * (t - q['cenital']), giro=lerp(-2.5, 1.5, (t - q['cenital']) / (q['lejos'] - q['cenital'])), lens=56, fstop=9)
    elif t < q['tel']:
        k = (t - q['lejos']) / (q['tel'] - q['lejos'])
        encuadrar(cam, (lerp(1.5, .95, k), lerp(-5.9, -6.3, k), lerp(1.15, 1.3, k)), (0, .2, 1.98), lens=36, fstop=5.6)
    elif t < q['etiqueta']:
        k = smooth(p01(t, q['tel'], 1.2))
        k2 = p01(t, q['tel'], q['etiqueta'] - q['tel'])
        o = r.location if k >= 1 else Vector((0, -1.72, .62))
        encuadrar(cam, (lerp(.38, .10 - .14 * k2, k), lerp(-2.85, -2.44, k), lerp(.98, .76, k)), (0, -1.72, .618), lens=46, fstop=5.6, foco=(0, -1.74, .62))
    else:
        k = smooth(p01(t, q['etiqueta'], q['dur'] - q['etiqueta']))
        encuadrar(cam, (PX + lerp(-.42, -.22, k), lerp(-2.75, -3.15, k), 1.12), (PX, -.5, .98), lens=40, fstop=4, foco=(PX, -.56, 1.1))
    for i, o in enumerate(M.preg):                          # en los planos de los pallets no están
        if t < q['cenital'] or q['lejos'] <= t < q['tel'] or t >= q['etiqueta']:
            o.hide_render = True
    return M.sc


if __name__ == '__main__':
    args = args_render(TOTAL, 'public/estudio/cemento/frames')
    M = armar()
    setup_render(M.sc, args.w, args.h, args.samples, FPS)
    render_cuadros(args, FPS, lambda t, f: update(M, t))
