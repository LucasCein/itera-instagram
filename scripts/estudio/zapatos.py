"""
«Los zapatos» — noche de Reyes. Concepto: src/estudio/zapatos/CONCEPTO.md. Un zaguán de casa chorizo: puerta cancel, calcáreo, luna.

  Antes: python scripts/estudio/calzado.py 0.012 && python scripts/estudio/zapatos_tex.py
  /opt/bpyenv/bin/python scripts/estudio/zapatos.py --out public/estudio/zapatos/frames --w 810 --h 1440 --samples 20
1 unidad = 10 cm. Los tiempos salen de src/estudio/zapatos/tiempos.json.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, p01, smooth, srgb, link, nueva_escena, ROOT
from zapatos_mat import calzado, cuero, tubo_np

FPS = 24
Q = json.load(open(os.path.join(ROOT, 'src/estudio/zapatos/tiempos.json')))
TOTAL = round(Q['dur'] * FPS)
TEX = os.path.join(ROOT, 'public/estudio/zapatos/tex')
PARED = 5.2                                                                   # y de la puerta
#        tipo, variante, x, escala, carta, alto de la carta
FILA = [('borcego', '', -3.25, 1.0), ('zueco', '', -0.95, 0.94), ('zapatilla', 'negra', 1.25, 0.97), ('zapatilla', 'nena', 3.2, 0.62)]
CARTA = [(0.58, 1.98, 1.40), (0.62, 0.92, 1.40), (0.62, 0.95, 1.40), (0.70, 0.98, 1.75)]   # x y z locales donde se mete, ancho


def piso(sc):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -4, 0))
    o = bpy.context.active_object
    o.scale = (24, 32, 1)
    bpy.ops.object.transform_apply(scale=True)
    m = principled('calcareo', rough=0.3, coat=0.15)
    nt = m.node_tree
    b, N, L = nt.nodes['Principled BSDF'], nt.nodes.new, nt.links.new
    co = N('ShaderNodeTexCoord').outputs['Object']
    mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / 8, 1 / 8, 1)
    mp.inputs['Location'].default_value = (0.06, 0.03, 0)
    L(co, mp.inputs['Vector'])
    for arch, col in (('piso', 1), ('piso_alto', 0)):
        t = N('ShaderNodeTexImage')
        t.image = bpy.data.images.load(f'{TEX}/{arch}.png')
        if not col:
            t.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], t.inputs['Vector'])
        if col:
            L(t.outputs[0], b.inputs['Base Color'])
        else:
            bp = N('ShaderNodeBump')
            bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.5, 0.03
            L(t.outputs[0], bp.inputs['Height'])
            L(bp.outputs[0], b.inputs['Normal'])
    n = N('ShaderNodeTexNoise')                                               # encerado desparejo
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 1.4, 8
    L(co, n.inputs['Vector'])
    r = N('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value, r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 0.35, 0.7, 0.16, 0.42
    L(n.outputs[0], r.inputs[0])
    L(r.outputs[0], b.inputs['Roughness'])
    o.data.materials.append(m)


def puerta(sc):
    """Puerta cancel de dos hojas: tableros moldurados abajo, vidrios repartidos arriba, manija y herrajes."""
    pin = cuero('pintura', '#2F4A40', '#3F5D50', 0.42, grano=60, relieve=0.02, ondas=0.10, coat=0.25)
    mol = pin
    bronce = metal('bronce', '#B08B4A', 0.28)
    W, H, Y = 5.6, 15.0, PARED
    x0 = -0.2                                                                  # centro
    muro = yeso('muro', '#D9CBB4', 14, 0.18)
    zoc = madera('zocalo', '#4A3324', '#33221A', 2.0, 0.4)
    for s in (-1, 1):
        box(sc, 'muro', (9, 0.8, 20), (x0 + s * (W / 2 + 4.9), Y + 0.35, 10), muro, 0.02)
        box(sc, 'marco', (0.42, 0.95, H), (x0 + s * (W / 2 + 0.2), Y + 0.1, H / 2), mol, 0.05)
        box(sc, 'contramarco', (0.62, 0.12, H), (x0 + s * (W / 2 + 0.55), Y - 0.1, H / 2), mol, 0.05)
        box(sc, 'zoc', (8.4, 0.16, 1.2), (x0 + s * (W / 2 + 5.06), Y - 0.12, 0.6), zoc, 0.05)
    box(sc, 'umbral', (W + 0.8, 1.2, 0.16), (x0, Y + 0.05, 0.05), ceramica('marmol', '#D8D3CB', 0.22, 0.4), 0.03)
    for s in (-1, 1):                                                          # hojas
        cx = x0 + s * W / 4
        w = W / 2 - 0.03
        for lado in (-1, 1):
            box(sc, 'larguero', (0.46, 0.36, H), (cx + lado * (w / 2 - 0.23), Y, H / 2 + 0.14), pin, 0.035)
        for z, h in ((0.55, 0.85), (3.15, 0.5), (6.35, 0.13), (9.35, 0.13), (12.3, 0.13)):
            box(sc, 'travesano', (w - 0.86, 0.34 if h > 0.2 else 0.2, h), (cx, Y, z + 0.1), pin, 0.03)
        box(sc, 'parteluz', (0.12, 0.2, H - 3.4), (cx, Y, 3.4 + (H - 3.4) / 2), pin, 0.03)
        box(sc, 'tablero', (w - 0.9, 0.16, 1.95), (cx, Y + 0.02, 1.98), pin, 0.02)
        box(sc, 'realce', (w - 1.3, 0.22, 1.5), (cx, Y - 0.02, 1.98), pin, 0.10, 4)
        for zz in (1.14, 2.82):                                                # moldura del tablero
            box(sc, 'moldura', (w - 0.9, 0.1, 0.1), (cx, Y - 0.12, zz), pin, 0.04)
        for lado in (-1, 1):
            box(sc, 'moldura', (0.1, 0.1, 1.76), (cx + lado * (w / 2 - 0.5), Y - 0.12, 1.98), pin, 0.04)
    box(sc, 'tapajunta', (0.2, 0.1, H), (x0, Y - 0.2, H / 2 + 0.14), pin, 0.045)
    cyl('roseta', 0.2, 0.07, (x0 + 0.3, Y - 0.21, 8.6), bronce, bevel=0.02, rot=(math.pi / 2, 0, 0))
    # zapato de bronce al pie de la puerta
    for s in (-1, 1):
        box(sc, 'patada', (W / 2 - 0.5, 0.03, 0.62), (x0 + s * W / 4, Y - 0.19, 0.6), bronce, 0.008)
    move_loose_objects(sc)
    # afuera: patio de noche o de mañana (se cambia el color por plano)
    fondo = principled('afuera', '#000000', rough=1, emit='#2C3F78', emit_str=1.0)
    nt = fondo.node_tree
    e = nt.nodes['Principled BSDF']
    g, mp, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(g.outputs['Generated'], mp.inputs[0])
    nt.links.new(mp.outputs['Y'], ra.inputs[0])
    nt.links.new(ra.outputs[0], e.inputs['Emission Color'])
    p = plano_foto('afuera', fondo, 30, 24, (0, Y + 9, 8), (math.pi / 2, 0, 0))
    p.visible_shadow = False
    # enredadera afuera, a contraluz: hojas de verdad que recortan la luna
    r = random.Random(5)
    hoja = principled('hoja', '#2E4A2A', rough=0.5)
    vs, fs = [], []
    for k in range(420):
        a, rad = r.uniform(0, 6.28), r.uniform(0, 1)
        lado = r.choice((-1, 1, 1))
        c = np.array([lado * r.uniform(2.0, 4.8) + 0.2, Y + r.uniform(2.6, 3.6), r.uniform(4, 15)])
        t = r.uniform(0.22, 0.46)
        u, v = np.array([math.cos(a), r.uniform(-.5, .5), math.sin(a)]), np.array([-math.sin(a), r.uniform(-.5, .5), math.cos(a)])
        i = len(vs)
        for q, w in ((0, 0), (.3, .32), (.7, .27), (1, 0), (.7, -.27), (.3, -.32)):
            vs.append(tuple(c + u * q * t * 2 + v * w * t * 2))
        fs.append(tuple(range(i, i + 6)))
    me = bpy.data.meshes.new('hojas')
    me.from_pydata(vs, [], fs)
    me.materials.append(hoja)
    link(sc, bpy.data.objects.new('hojas', me))
    return ra.color_ramp, e.inputs['Emission Strength']


def carta(sc, i, zap, x, z, ancho):
    """Papel metido en la boca del zapato, apenas curvado."""
    prop = 1.25 if i == 3 else 1.15
    w, h = ancho, ancho * prop
    nx, ny = 24, 28
    vs, uv = [], []
    r = random.Random(i)
    for b in range(ny):
        for a in range(nx):
            u, v = a / (nx - 1), b / (ny - 1)
            c = 0.09 * (4 * (u - .5) ** 2) + 0.06 * v ** 2 * math.sin(u * 5 + i) - 0.05 * v
            vs.append((c - 0.22 * v * h, (u - .5) * w, v * h))
            uv.append((u, v))
    fs = [(b * nx + a, b * nx + a + 1, (b + 1) * nx + a + 1, (b + 1) * nx + a) for b in range(ny - 1) for a in range(nx - 1)]
    me = bpy.data.meshes.new('carta')
    me.from_pydata(vs, [], fs)
    l = me.uv_layers.new(name='uv')
    for q in me.loops:
        l.data[q.index].uv = uv[q.vertex_index]
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    m = image_mat(f'carta{i}', f'{TEX}/carta{i + 1}.png', rough=0.9)[0]
    me.materials.append(m)
    o = link(sc, bpy.data.objects.new('carta', me))
    s = o.modifiers.new('s', 'SOLIDIFY')
    s.thickness = 0.008
    o.parent = zap
    k = zap.scale.x
    o.scale = (1, 1 if zap.scale.y > 0 else -1, 1)
    o.location = (x, 0, z)
    o.rotation_euler = (r.uniform(-.07, .07), 0, r.uniform(-.06, .06))
    return o


def pasto(sc, cx, cy, n, seed, alto=0.55, radio=0.62, nombre='pasto'):
    r = random.Random(seed)
    cam = []
    for _ in range(n):
        a, d = r.uniform(0, 6.283), radio * math.sqrt(r.random())
        b = r.uniform(0, 6.283)
        L = r.uniform(0.5, 1.15)
        z = r.uniform(0.01, alto * max(0.1, 1 - (d / radio) ** 2))
        p = np.array([cx + d * math.cos(a), cy + d * math.sin(a), z])
        u = np.array([math.cos(b), math.sin(b), r.uniform(-.25, .5)])
        cam.append([p - u * L / 2 * [1, 1, 0.2] + [0, 0, 0], p + [0, 0, r.uniform(.02, .12)], p + u * L / 2 - [0, 0, L * 0.12]])
        for q in cam[-1]:
            q[2] = max(q[2], 0.015)
    m = principled('pasto' + nombre, '#4F7A2E', rough=0.55)
    nt = m.node_tree
    o = nt.nodes.new('ShaderNodeTexNoise')
    o.inputs['Scale'].default_value = 5
    g = nt.nodes.new('ShaderNodeValToRGB')
    g.color_ramp.elements[0].color, g.color_ramp.elements[1].color = srgb('#2F5A22'), srgb('#A3B04E')
    g.color_ramp.elements[0].position, g.color_ramp.elements[1].position = 0.35, 0.7
    nt.links.new(o.outputs[0], g.inputs[0])
    nt.links.new(g.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return tubo_np(nombre, sc, cam, 0.0105, m, res=1)


def torno(sc, nombre, perfil, mat, n=96):
    """Sólido de revolución a partir de un perfil (r, z)."""
    P = np.array(perfil, float)
    vs = [(r * math.cos(2 * math.pi * a / n), r * math.sin(2 * math.pi * a / n), z) for r, z in P for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(P) - 1) for a in range(n)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    s = o.modifiers.new('sub', 'SUBSURF')
    s.levels = s.render_levels = 2
    return o


def balde(sc, x, y):
    """Fuentón enlozado con agua para los camellos."""
    e = link(sc, bpy.data.objects.new('fuenton', None))
    loza = cuero('enlozado', '#E9E6DC', '#D8D3C6', 0.18, grano=40, relieve=0.0, ondas=0.02, coat=0.6)
    a = torno(sc, 'cuenco', [(0.0, 0.03), (0.5, 0.03), (0.56, 0.06), (0.86, 0.56), (0.93, 0.60), (0.95, 0.575), (0.93, 0.55), (0.90, 0.53), (0.62, 0.02), (0.55, 0.0), (0, 0)], loza)
    b = torno(sc, 'filete', [(0.925, 0.612), (0.965, 0.600), (0.972, 0.572), (0.955, 0.555)], principled('azul', '#24407E', rough=0.2, coat=0.6))
    ag = torno(sc, 'agua', [(0, 0.44), (0.4, 0.44), (0.775, 0.44)], principled('agua', '#0E1A22', rough=0.02, coat=1.0, transm=0.4, ior=1.33))
    for o in (a, b, ag):
        o.parent = e
    e.location = (x, y, 0)
    return e


def planta(sc, x, y):
    """Maceta de barro con una lengua de suegra."""
    e = link(sc, bpy.data.objects.new('maceta', None))
    ba = cuero('barro', '#A65A38', '#C98A66', 0.75, grano=50, relieve=0.05, ondas=0.12, polvo='#D8C8B4')
    o = torno(sc, 'maceta', [(0, 0), (0.98, 0), (1.02, 0.04), (1.35, 1.9), (1.36, 1.94), (1.5, 1.95), (1.53, 2.0), (1.53, 2.42), (1.48, 2.46), (1.38, 2.44), (1.34, 2.2), (0, 2.18)], ba)
    o.parent = e
    r = random.Random(11)
    m = principled('sanse', '#3E6B3A', rough=0.38, coat=0.2)
    nt = m.node_tree
    w = nt.nodes.new('ShaderNodeTexWave')
    w.bands_direction = 'Z'
    w.inputs['Scale'].default_value, w.inputs['Distortion'].default_value, w.inputs['Detail'].default_value, w.inputs['Detail Scale'].default_value = 1.1, 7, 3, 1.5
    g = nt.nodes.new('ShaderNodeValToRGB')
    g.color_ramp.elements[0].color, g.color_ramp.elements[1].color = srgb('#24482A'), srgb('#7E9C62')
    c = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(c.outputs['Object'], w.inputs['Vector'])
    nt.links.new(w.outputs[0], g.inputs[0])
    nt.links.new(g.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    for k in range(17):
        a, d, H = r.uniform(0, 6.28), r.uniform(0.1, 0.85), r.uniform(3.2, 6.6)
        gi, inc = r.uniform(0, 3.14), r.uniform(0.05, 0.22)
        vs, n = [], 22
        for i in range(n):
            t = i / (n - 1)
            an = 0.36 * (0.55 + 0.45 * math.sin(min(1, t * 1.6) * 1.57)) * max(0.0, 1 - max(0, t - 0.55) ** 1.8 * 4.3)
            tw = gi + 0.7 * t
            cx = d * math.cos(a) + inc * math.cos(a) * H * t ** 1.6 + 0.05 * math.sin(t * 7 + k)
            cy = d * math.sin(a) + inc * math.sin(a) * H * t ** 1.6
            for u, prof in ((-1, 0.0), (-.5, .05), (0, .08), (.5, .05), (1, 0.0)):
                vs.append((cx + u * an * math.cos(tw) - prof * math.sin(tw), cy + u * an * math.sin(tw) + prof * math.cos(tw), 2.1 + H * t))
        fs = [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(n - 1) for j in range(4)]
        me = bpy.data.meshes.new('hoja')
        me.from_pydata(vs, [], fs)
        me.polygons.foreach_set('use_smooth', [True] * len(fs))
        me.materials.append(m)
        q = link(sc, bpy.data.objects.new('hoja', me))
        s = q.modifiers.new('s', 'SOLIDIFY')
        s.thickness = 0.05
        s = q.modifiers.new('ss', 'SUBSURF')
        s.levels = s.render_levels = 1
        q.parent = e
    e.location = (x, y, 0)
    return e


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('zaguan')
    cam, _ = camara(sc)
    piso(sc)
    rampa, cielo = puerta(sc)
    pares = []
    for i, (tipo, var, x, k) in enumerate(FILA):
        g = random.Random(40 + i)
        par = []
        for s in (-1, 1):
            z = calzado(sc, tipo, var, izquierdo=(s == 1), semilla=i * 2 + (s > 0) + 1)   # s=-1: a la izquierda del cuadro
            z.scale = (k, k if s == -1 else -k, k)
            z.location = (x + s * 0.63 * k, 1.75 + g.uniform(-.10, .10) - (0.25 if i == 3 else 0), 0)
            z.rotation_euler.z = math.radians(-90 + s * g.uniform(2, 7))
            par.append(z)
        pares.append(par)
    # un borceguí quedó más adelante, como se los saca uno
    pares[0][1].location.y -= 0.55
    pares[0][1].rotation_euler.z += math.radians(7)
    cartas = [carta(sc, i, pares[i][0], *CARTA[i]) for i in range(4)]
    for i, c in enumerate(cartas):
        k = FILA[i][3]
        c.scale = (1 / k, c.scale.y / k, 1 / k)
    montania = pasto(sc, 0.75, -2.75, 900, 3)
    poquito = pasto(sc, 0.75, -2.75, 80, 9, alto=0.06, radio=0.95, nombre='restos')
    fu = balde(sc, -0.95, -3.05)
    planta(sc, -5.75, 3.4)
    tel = telefono(sc, os.path.join(TEX, 'carta1.png'), color_marco='#2A2A30', color_dorso='#2A2A30')
    tr = tel['root']
    tr.scale = (1, 1, 1)
    # luces: luna por los vidrios, velador cálido del pasillo, relleno
    sol = bpy.data.lights.new('luna', 'SUN')
    sob = link(sc, bpy.data.objects.new('luna', sol))
    kl, kob = area(sc, 'pasillo', 2.2, 300, '#FFC98A', (-6, -7, 7), (0, 1, 0), sy=3.2)
    fl, fob = area(sc, 'relleno', 7, 60, '#7F92D6', (6, -8, 6), (0, 1, 1), sy=7)
    rl, rob = area(sc, 'contra', 4, 100, '#9DB4FF', (2, 4.6, 7), (0, 0, 0), sy=2)
    w = cielo_color(sc, '#1B2246', 0.25)
    scr = tel['em']

    def luz(noche=True, clave=1.0, cx=0.0, cy=0.5, brillo=1.0, lado=-1):
        """La luna entra siempre por la puerta; la cálida del pasillo se corre con cada plano."""
        if noche:
            w.inputs[0].default_value, w.inputs[1].default_value = srgb('#1B2246'), 0.3
            sol.energy, sol.angle, sol.color = 10.0 * brillo, math.radians(1.2), srgb('#A9BEFF')[:3]
            sob.rotation_euler = (math.radians(-48), 0, math.radians(-13))
            for e, c, p in zip(rampa.elements, ('#1A2550', '#0B1230'), (0.25, 0.75)):
                e.color, e.position = srgb(c), p
            cielo.default_value = 1.6
            kl.energy, kl.color = 520 * clave, srgb('#FFC07A')[:3]
            fl.energy, rl.energy = 150, 140
            fl.color = srgb('#7F92D6')[:3]
        else:
            w.inputs[0].default_value, w.inputs[1].default_value = srgb('#FFE9CC'), 0.75
            sol.energy, sol.angle, sol.color = 34.0, math.radians(0.8), srgb('#FFE2B0')[:3]
            sob.rotation_euler = (math.radians(-50), 0, math.radians(16))
            for e, c, p in zip(rampa.elements, ('#FFF0CE', '#BFDcf5'), (0.2, 0.8)):
                e.color, e.position = srgb(c), p
            cielo.default_value = 1.5
            kl.energy, kl.color = 260, srgb('#FFE9CF')[:3]
            fl.energy, rl.energy = 700, 500
            fl.color = srgb('#FFF0DC')[:3]
        kob.location = (cx + 5.2 * lado, cy - 6.5, 6.4)
        aim(kob, (cx, cy + 0.5, 0.8))

    def ver(o, si):
        for q in [o] + list(o.children_recursive):
            q.hide_render = not si

    def base(nena=False, ofrenda=False):
        for i, p in enumerate(pares):
            for z in p:
                ver(z, i < 3 or nena)
        ver(montania, ofrenda)
        ver(poquito, False)
        ver(tr, False)
        ver(fu, ofrenda)
        scr.inputs['Strength'].default_value = 0.0 if hasattr(scr, 'inputs') else 0

    def fila(t, k):                 # la fila entera, casi a ras del piso
        base(ofrenda=True)
        luz(clave=1.15, cx=-1, cy=0)
        q = eio(min(1, k * 1.08))
        encuadrar(cam, (lerp(-4.0, -1.15, q), lerp(-5.2, -10.1, q), lerp(1.0, 2.6, q)), (lerp(-3.1, -1.22, q), 1.5, lerp(1.9, 3.1, q)), lens=lerp(32, 30, q), fstop=3.5, foco=(-1, 0.4, 1))

    def cerca(i, desde, hasta, foco, lens, roll=(0, 0), lado=-1):
        def f(t, k):
            base()
            x = FILA[i][2]
            luz(clave=0.95, cx=x, cy=0.5, lado=lado)
            q = eout(k, 2)
            c = [lerp(a, b, q) for a, b in zip(desde, hasta)]
            encuadrar(cam, (x + c[0], c[1], c[2]), (x + foco[0], foco[1], foco[2]), lens=lerp(*lens, q), fstop=2.2, roll=lerp(*roll, q), foco=(x - 0.6, 1.3, foco[2]))
        return f

    def paneo(t, k):                # del kiosco al par chiquito: la cámara baja a la altura de una nena
        base(nena=True)
        q = eio(p01(t, Q['nena'], 1.15))
        z = eio(p01(t, Q['nena'] + 1.0, Q['tel'] - Q['nena'] - 1.0))
        x = lerp(FILA[2][2], FILA[3][2] - 0.1, q)
        luz(clave=1.0, cx=x, cy=0.5)
        encuadrar(cam, (x + lerp(0.1, 0.35, q), lerp(-5.0, -3.9, z), lerp(2.0, 1.7, q)), (x - lerp(0.25, 0.12, q), 1.2, lerp(1.4, 1.3, q)), lens=lerp(42, 45, z), fstop=2.4, foco=(x - 0.4, 1.4, 1.4))

    def celular(t, k):              # el celular de la cocina, en el piso, al lado de los zuecos
        base(ofrenda=False)
        ver(tr, True)
        x = FILA[1][2]
        u = p01(t, Q['apaga'], 0.35)
        prende = p01(t, Q['pedido'] - 0.05, 0.12)
        s = 1.9 * prende * (1 - u)
        scr.inputs['Strength'].default_value = s
        luz(clave=lerp(0.55, 1.0, u), cx=x, cy=0)
        tr.scale = (1.55, 1.55, 1.55)
        tr.location, tr.rotation_euler = (x + 0.1, -1.95, 0.07), (0, 0, math.radians(-14))
        q = eio(k)
        encuadrar(cam, (x + lerp(0.75, 0.35, q), lerp(-5.0, -5.35, q), lerp(4.1, 3.7, q)), (x + 0.02, lerp(-1.15, -0.75, q), 0.35), lens=lerp(47, 43, q), fstop=4, roll=lerp(-4, 0, q), foco=(x + 0.1, -1.95, 0.1))

    def manana(t, k):               # sábado, 10:40: los borcegos todavía están ahí
        base(ofrenda=True)
        ver(montania, False)
        ver(poquito, True)
        luz(noche=False, cx=-1, cy=0)
        q = eio(k)
        encuadrar(cam, (lerp(-0.95, -1.25, q), lerp(-9.8, -10.8, q), lerp(2.5, 2.8, q)), (-1.22, 1.5, lerp(3.1, 3.6, q)), lens=30, fstop=5.6, foco=(-1, 0.4, 1))

    c = [Q['obra'], Q['cocina'], Q['kiosco'], Q['nena'], Q['tel'], Q['sabado']]
    planos = [Plano('fila', 0, c[0], sc, fila),
              Plano('obra', c[0], c[1], sc, cerca(0, (0.7, -5.2, 1.7), (0.1, -5.0, 2.5), (-0.30, 1.0, 1.95), (38, 40), (3, 0))),
              Plano('cocina', c[1], c[2], sc, cerca(1, (0.9, -4.6, 4.2), (0.55, -4.2, 3.4), (-0.32, 1.0, 1.25), (42, 44), (-3, -1), 1)),
              Plano('kiosco', c[2], c[3], sc, cerca(2, (-0.9, -4.6, 1.1), (-0.3, -5.0, 1.9), (-0.25, 1.0, 1.32), (42, 42), (2, 0))),
              Plano('nena', c[3], c[4], sc, paneo), Plano('celular', c[4], c[5], sc, celular), Plano('sabado', c[5], Q['dur'] + 1, sc, manana)]
    return planos, sc, cam, tel


if __name__ == '__main__':
    args = args_render(TOTAL, 'public/estudio/zapatos/frames')
    planos, *_ = armar()

    def elegir(t, f):
        p = plano_en(planos, t)
        setup_render(p.set, args.w, args.h, args.samples, FPS)
        p.update(t, p.k(t))
        return p.set

    render_cuadros(args, FPS, elegir)
