"""
«Página dos» — En criollo: la página dos de Google es el dorso de la hoja. Concepto: src/estudio/pagina/CONCEPTO.md.
Una mesa de luz sobre un banco de trabajo. El papel es traslúcido de verdad: con la luz de abajo se ve lo impreso del otro lado.

  Antes: python3 scripts/estudio/pagina_tex.py
  /opt/bpyenv/bin/python scripts/estudio/pagina.py --out out/pagina/frames --w 720 --h 1280 --samples 16
Los tiempos salen de src/estudio/pagina/tiempos.json (los comparten la edición y el sonido).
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

FPS = 24
Q = json.load(open(os.path.join(ROOT, 'src/estudio/pagina/tiempos.json')))
TOTAL = round(Q['dur'] * FPS)
TEX = os.path.join(ROOT, 'public/estudio/pagina/tex')
Z = 0.012                        # vidrio de la mesa
A4 = (2.1, 2.97)
A5 = (2.5, 1.767)


def img(nt, archivo, color=True):
    n = nt.nodes.new('ShaderNodeTexImage')
    n.image = bpy.data.images.load(f'{TEX}/{archivo}.png', check_existing=True)
    n.image.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
    n.extension = 'EXTEND'
    return n


def m_papel(nombre, frente, dorso=None, agua=None, opaco=0.42):
    """Papel de dos caras: se ve la cara que mira a la cámara; al trasluz se multiplican las dos."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    L = nt.links.new
    f, d = img(nt, frente), img(nt, dorso or 'blanca')
    geo = nt.nodes.new('ShaderNodeNewGeometry')

    def mix(tipo, fac, a, b):
        n = nt.nodes.new('ShaderNodeMix')
        n.data_type, n.blend_type = 'RGBA', tipo
        for i, v in ((0, fac), (6, a), (7, b)):
            if hasattr(v, 'links'):
                L(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[2]
    cara = mix('MIX', geo.outputs['Backfacing'], f.outputs[0], d.outputs[0])
    tras = mix('MULTIPLY', 1.0, f.outputs[0], d.outputs[0])
    val = nt.nodes.new('ShaderNodeValue')
    val.outputs[0].default_value = 0.0
    if agua:
        a = img(nt, agua, False)
        k = nt.nodes.new('ShaderNodeMath')
        k.operation = 'MULTIPLY'
        L(a.outputs[0], k.inputs[0])
        L(val.outputs[0], k.inputs[1])
        tras = mix('MIX', k.outputs[0], tras, srgb('#3E14C8'))
    # fibras: relieve y nubes que se ven al trasluz
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = 7, 10
    rng = nt.nodes.new('ShaderNodeMapRange')
    rng.inputs['To Min'].default_value, rng.inputs['To Max'].default_value = 0.72, 1.12
    L(nz.outputs[0], rng.inputs[0])
    tras = mix('MULTIPLY', 1.0, tras, rng.outputs[0])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.12, 0.01
    L(nz.outputs[0], bp.inputs['Height'])
    df, tr, mx = nt.nodes.new('ShaderNodeBsdfDiffuse'), nt.nodes.new('ShaderNodeBsdfTranslucent'), nt.nodes.new('ShaderNodeMixShader')
    L(cara, df.inputs['Color'])
    L(bp.outputs[0], df.inputs['Normal'])
    L(tras, tr.inputs['Color'])
    mx.inputs[0].default_value = 1 - opaco
    L(df.outputs[0], mx.inputs[1])
    L(tr.outputs[0], mx.inputs[2])
    L(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m, val, mx.inputs[0]


class Hoja:
    """Hoja que se puede enrollar sobre una línea. (cx, cy, giro) = lugar en la mesa."""
    def __init__(self, sc, nombre, tam, frente, dorso=None, agua=None, opaco=0.42, nx=36, ny=50, onda=0.006, seed=1):
        self.w, self.h = tam
        self.t0 = 1 - opaco
        self.mat, self.agua, self.tras = m_papel(nombre, frente, dorso, agua, opaco)
        x, y = np.meshgrid(np.linspace(-.5, .5, nx) * self.w, np.linspace(-.5, .5, ny) * self.h)
        self.x, self.y = x.ravel(), y.ravel()
        r = np.random.default_rng(seed)
        a, b = r.uniform(0, 6, 2)
        self.base = onda * (np.sin(self.x * 2.3 + a) * np.cos(self.y * 1.7 + b) + 1) + 0.03 * np.clip((np.hypot(self.x / self.w, self.y / self.h) - 0.5) * 2, 0, 1) ** 2
        me = bpy.data.meshes.new(nombre)
        fs = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
        me.from_pydata([(p, q, 0) for p, q in zip(self.x, self.y)], [], fs)
        uv = me.uv_layers.new(name='uv')
        idx = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get('vertex_index', idx)
        uv.data.foreach_set('uv', np.stack([self.x[idx] / self.w + .5, self.y[idx] / self.h + .5], 1).astype(np.float32).ravel())
        me.polygons.foreach_set('use_smooth', np.ones(len(fs), bool))
        me.materials.append(self.mat)
        self.ob = link(sc, bpy.data.objects.new(nombre, me))

    def poner(self, cx, cy, giro=0.0, alto=0.0, rollo=None, comba=0.0, caida=(0, 0), nivel=0):
        """rollo = (ángulo de la línea en grados, posición de la línea, radio): lo que queda del lado + se enrolla hacia arriba."""
        x, y, z = self.x.copy(), self.y.copy(), self.base.copy()
        if comba:
            z = z + comba * ((x / self.w) ** 2 * 1.3 + (y / self.h) ** 2) * 2
        if rollo:
            an, c, R = rollo
            nx, ny = math.cos(math.radians(an)), math.sin(math.radians(an))
            s = x * nx + y * ny - c
            m = s > 0
            th = np.minimum(s / R, math.pi)
            resto = np.maximum(0, s - math.pi * R)
            nuevo = R * np.sin(th) - resto
            alt = R * (1 - np.cos(th))
            x = np.where(m, x + (nuevo - s) * nx, x)
            y = np.where(m, y + (nuevo - s) * ny, y)
            z = np.where(m, z * np.cos(th) + alt, z)
        z = z + x * caida[0] + y * caida[1]
        g = math.radians(giro)
        v = np.stack([x * math.cos(g) - y * math.sin(g) + cx, x * math.sin(g) + y * math.cos(g) + cy, z + Z + alto + 0.006 * nivel], 1)
        self.ob.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
        self.ob.data.update()
        self.ob.hide_render = False

    def cae(self, t, a, cx, cy, giro, lado=1, nivel=1, dur=0.26):
        """Papel que cae y se asienta: baja inclinado, toca con un borde y suelta el aire."""
        if t < a - dur:
            self.ob.hide_render = True
            return
        k = p01(t, a - dur, dur)
        q = 1 - k ** 2.2
        amort = math.exp(-(t - a) * 9) * math.cos((t - a) * 26) if t >= a else 0
        self.poner(cx + lado * 1.5 * q, cy + 0.7 * q, giro + lado * 26 * q, 2.3 * q, comba=0.16 * q + 0.035 * max(0, amort), caida=(lado * 0.42 * q, 0.2 * q), nivel=nivel)


def cinta_lapiz(sc, puntos, mat, ancho=0.036):
    cu = bpy.data.curves.new('trazo', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = ancho, 3, 16
    s = cu.splines.new('BEZIER')
    s.bezier_points.add(len(puntos) - 1)
    for p, b in zip(puntos, s.bezier_points):
        b.co = p
        b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.materials.append(mat)
    o = link(sc, bpy.data.objects.new('trazo', cu))
    o.scale = (1, 1, 0.12)
    return o


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('mesa')
    cam, _ = camara(sc)
    # banco de trabajo
    m_mesa = madera('banco', '#86603F', '#765236', 0.8, 0.5)
    for i in range(-5, 6):
        o = box(sc, 'tabla', (1.55, 16, 0.3), (i * 1.565, 0, -0.45), m_mesa, 0.018)
        o.data.transform(__import__('mathutils').Matrix.Translation((0, i * 3.7, 0)))
        o.location.y = -i * 3.7
    # mesa de luz: marco de aluminio, vidrio opalino
    alu = metal('alu', '#B8B4BE', 0.3)
    W, H = 2.72, 3.72
    for s in (-1, 1):
        box(sc, 'marco', (0.24, H + 0.48, 0.42), (s * (W / 2 + 0.12), 0, -0.195), alu, 0.045)
        box(sc, 'marco', (W, 0.24, 0.42), (0, s * (H / 2 + 0.12), -0.195), alu, 0.045)
    vid = principled('opal', '#D9D6DC', rough=0.28, coat=0.3, emit='#FFF6E6', emit_str=0.0)
    box(sc, 'vidrio', (W + 0.02, H + 0.02, 0.1), (0, 0, -0.05), vid)
    emi = vid.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    cyl('perilla', 0.085, 0.07, (1.48, -1.6, 0.05), principled('perilla', '#663ADA', rough=0.35, coat=0.4), bevel=0.015)
    # utilería del banco
    crema, tinta = principled('loza', '#EFE7DA', rough=0.22, coat=0.8), principled('goma', '#201A26', rough=0.5)
    cyl('taza', 0.42, 0.8, (-2.2, 1.95, 0.1), crema, 96, 0.03)
    cyl('cafe', 0.355, 0.02, (-2.2, 1.95, 0.5), principled('cafe', '#2A1408', rough=0.06, coat=1), 96)
    tubo(sc, 'asa', [(-1.98, 2.3, 0.38), (-1.8, 2.58, 0.3), (-1.8, 2.58, 0.0), (-1.98, 2.3, -0.12)], 0.06, crema)
    lap = principled('lapiz', '#D8432E', rough=0.35, coat=0.5)
    mad = principled('mad', '#E2B884', rough=0.6)
    for (x, y, g, m) in ((1.86, 0.75, 9, lap), (2.1, 0.45, 4, principled('lapiz2', '#663ADA', rough=0.35, coat=0.5))):
        e = link(sc, bpy.data.objects.new('lapiz', None))
        e.location, e.rotation_euler = (x, y, -0.235), (0, 0, math.radians(g))
        for ob in (cyl('c', 0.065, 1.9, (0, 0, 0), m, 6, 0.008, (math.pi / 2, 0, 0)), ):
            ob.parent = e
        bpy.ops.mesh.primitive_cone_add(radius1=0.065, radius2=0.012, depth=0.24, vertices=24, location=(0, 1.07, 0), rotation=(-math.pi / 2, 0, 0))
        c = bpy.context.active_object
        c.data.materials.append(mad)
        c.parent = e
    cinta = principled('cinta', '#E9D9A8', rough=0.4, coat=0.3)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.1, location=(1.95, -2.3, -0.17), major_segments=64)
    bpy.context.active_object.data.materials.append(cinta)
    bpy.context.active_object.scale.z = 1.3
    bpy.ops.object.shade_smooth()
    acero = metal('acero', '#9A98A2', 0.22)
    r = box(sc, 'regla', (0.36, 4.4, 0.03), (-1.98, -0.9, -0.285), acero, 0.006)
    r.rotation_euler.z = math.radians(-4)
    for i in range(43):
        l = 0.13 if i % 5 == 0 else 0.07
        mk = box(sc, 'mm', (l, 0.012, 0.004), (0.17 - l / 2, -2.1 + i * 0.1, 0.017), tinta)
        mk.parent = r
    # cuentahílos (lupa de imprenta): plegable, de metal, con lente
    lupa = link(sc, bpy.data.objects.new('lupa', None))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.36, minor_radius=0.032, location=(0, 0, 0.42), major_segments=72)
    aro = bpy.context.active_object
    aro.data.materials.append(tinta)
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=64, ring_count=32, location=(0, 0, 0.42))
    len_ = bpy.context.active_object
    len_.scale = (0.345, 0.345, 0.07)
    bpy.ops.object.shade_smooth()
    len_.data.materials.append(vidrio())
    pies = [cyl('pie', 0.028, 0.42, (0.36 * math.cos(a), 0.36 * math.sin(a), 0.21), acero, 24, 0.004) for a in (0.5, 2.6, 4.7)]
    for o in [aro, len_] + pies:
        o.parent = lupa
    move_loose_objects(sc)
    cielo_color(sc, '#3A3350', 0.35)
    _, kob = area(sc, 'velador', 1.3, 330, '#FFDDB4', (-4.2, 3.4, 4.6), (0, 0, 0), sy=1.1)
    kl = kob.data
    fl, _ = area(sc, 'ventana', 3.0, 120, '#B4C2FF', (4.5, -2.0, 4.5), (0, 0, 0), sy=5)

    H_ = {
        'blanca': Hoja(sc, 'blanca', A4, 'blanca', 'nombre', seed=1),
        'uno': Hoja(sc, 'uno', A4, 'uno', 'nombre2', seed=2),
        'p1': Hoja(sc, 'p1', A5, 'p1', seed=3, ny=30), 'p2': Hoja(sc, 'p2', A5, 'p2', seed=4, ny=30),
        'p3': Hoja(sc, 'p3', A5, 'p3', seed=5, ny=30), 'p4': Hoja(sc, 'p4', A5, 'p4', seed=6, ny=30),
        'ficha': Hoja(sc, 'ficha', (2.75, 1.877), 'ficha', seed=7, ny=30, opaco=0.8, onda=0.002),
        'fin': Hoja(sc, 'fin', A4, 'fin', agua='agua', seed=8),
    }
    grasa = principled('grasa', '#D21F26', rough=0.55)
    eq = [cinta_lapiz(sc, [(-1.05, 0.66, 0.05), (-0.3, 0.12, 0.05), (0.45, -0.3, 0.05), (1.1, -0.72, 0.05)], grasa),
          cinta_lapiz(sc, [(1.08, 0.7, 0.055), (0.35, 0.16, 0.055), (-0.4, -0.25, 0.055), (-1.12, -0.7, 0.055)], grasa)]
    # sello de goma: la impronta es un plano con alfa
    ms, tx = image_mat('sello', f'{TEX}/sello.png', rough=0.7)
    ms.node_tree.links.new(tx.outputs['Alpha'], ms.node_tree.nodes['Principled BSDF'].inputs['Alpha'])
    sello = plano_foto('sello', ms, 0.9, 0.355, (0.62, -0.42, 0.06), (0, 0, math.radians(-9)))
    sello.visible_shadow = False
    taco = link(sc, bpy.data.objects.new('taco', None))
    ptaco = [box(sc, 'base', (1.25, 0.52, 0.2), (0, 0, 0.13), madera('taco', '#C58A52', '#8A5630', 5), 0.03),
             box(sc, 'gomita', (1.17, 0.46, 0.05), (0, 0, 0.02), principled('gomita', '#663ADA', rough=0.6), 0.006),
             cyl('cabo', 0.15, 0.62, (0, 0, 0.52), madera('cabo', '#A8693A', '#74451F', 5), 64, 0.05)]
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.23, segments=48, ring_count=24, location=(0, 0, 0.92))
    ptaco.append(bpy.context.active_object)
    ptaco[-1].data.materials.append(ptaco[-2].data.materials[0])
    bpy.ops.object.shade_smooth()
    for o in ptaco:
        o.parent = taco
    move_loose_objects(sc)

    def ver(ob, si):
        ob.hide_render = not si
        for c in ob.children:
            c.hide_render = not si

    def luz(f, vel=1.0, vent=1.0):
        emi.default_value, kl.energy, fl.energy = f, 620 * vel, 170 * vent
        for h in H_.values():                       # sin luz de abajo el papel casi no trasluce
            h.tras.default_value = lerp(0.035, h.t0, smooth(f / 1.2))

    def limpiar():
        for h in H_.values():
            h.ob.hide_render = True
        for o in (*eq, sello):
            o.hide_render = True
        ver(taco, False)
        ver(lupa, True)
        lupa.location = (1.95, 2.25, -0.3)

    PRENDIDA = 1.75

    def tubo_luz(t, a):
        """Encendido de tubo fluorescente: dos parpadeos y queda."""
        u = t - a
        return 0 if u < 0 else PRENDIDA * (0.55 if u < 0.05 else 0.05 if u < 0.13 else 0.8 if u < 0.2 else 0.15 if u < 0.27 else lerp(0.8, 1, p01(u, 0.27, 0.3)))

    def hoja_blanca(t, k):          # la hoja en blanco y la luz de abajo
        limpiar()
        f = tubo_luz(t, Q['luz'])
        luz(f, lerp(1, 0.22, p01(t, Q['luz'], 0.4)))
        H_['blanca'].poner(0, 0, -5)
        q = eio(p01(t, 0, Q['luz']))
        z = eio(p01(t, Q['luz'], 1.2))
        encuadrar(cam, (lerp(0.5, 0.28, q), lerp(-3.3, -3.0, q) + 1.2 * z, lerp(3.5, 3.9, q) + 1.25 * z), (0, lerp(0.05, 0.1, q), 0), lens=lerp(38, 42, q) , fstop=2.8, roll=lerp(3, 0, z))

    def vuelta(t, k):               # la hoja se da vuelta entera y se lee
        limpiar()
        luz(PRENDIDA * lerp(1, 0.3, p01(t, Q['vuelta'] + 0.15, 0.6)), lerp(0.22, 1.0, p01(t, Q['vuelta'] + 0.1, 0.6)))
        q = eio(p01(t, Q['vuelta'], 0.85))
        c = lerp(1.32, -1.32, q)
        # al terminar queda apoyada del otro lado: se corre para que siga centrada
        R = lerp(0.34, 0.012, eout(p01(t, Q['vuelta'] + 0.4, 0.55), 2)) if q < 1 else 0.012
        H_['blanca'].poner(2.62 * eio(p01(t, Q['vuelta'] + 0.22, 0.85)), 0, lerp(-5, 0, q), rollo=(0, c, max(R, 0.012)))
        encuadrar(cam, (lerp(-0.4, 0.0, k), lerp(-2.2, -1.2, k), lerp(5.1, 5.5, k)), (0, 0.02, 0.1), lens=lerp(38, 43, k), fstop=4)

    def pagina_uno(t, k):           # página uno, de cerca y bajando por los resultados
        limpiar()
        luz(0.22, 1.1)
        H_['uno'].poner(0, 0, 0)
        q = eio(k)
        encuadrar(cam, (lerp(0.0, 0.06, q), lerp(-0.5, -1.9, q), lerp(2.7, 3.9, q)), (lerp(-0.3, 0.0, q), lerp(0.75, -0.3, q), 0), lens=40, fstop=2.8, roll=lerp(-4, 2, q))

    def espia(t, k):                # la esquina se levanta, se asoma el nombre… y la hoja vuelve a caer
        limpiar()
        u = t - Q['espia']
        d = Q['p1'] - 0.2 - Q['espia']
        s = eio(p01(u, 0.15, 1.2)) - eio(p01(u, d - 1.15, 0.55))
        luz(lerp(0.22, 1.2, s), 1.0)
        H_['uno'].poner(-0.0, 0, 0, rollo=(-52, lerp(1.95, 0.12, s), 0.26), comba=0)
        lupa.location = (1.95, 2.25, -0.3)
        encuadrar(cam, (lerp(0.9, 0.55, k), lerp(-3.4, -2.9, k), lerp(4.9, 5.1, k)), (0.02, -0.02, 0.1), lens=lerp(41, 44, k), fstop=4, roll=-3)

    def prueba(t, k):               # un papel por golpe de voz; la cámara salta de uno a otro
        limpiar()
        luz(1.45, 0.8)
        H_['p1'].cae(t, Q['p1'], -0.05, 0.98, 4, 1, 1)
        H_['p2'].cae(t, Q['p2'], 0.03, -0.92, -3, -1, 2)
        for i, o in enumerate(eq):
            w = p01(t, Q['tacha'] + 0.2 * i, 0.16)
            o.hide_render = w <= 0
            o.data.bevel_factor_end = eio(w)
            o.location, o.rotation_euler.z = (0.03, -0.92, Z + 0.02), math.radians(-3)
        H_['p3'].cae(t, Q['p3'], -0.02, 0.86, -3, 1, 4)
        H_['p4'].cae(t, Q['p4'], 0.04, -0.98, 3.5, -1, 9)
        ms = [(Q['p1'] - 0.3, (0.0, 0.9), 5.2), (Q['p2'] - 0.12, (0.0, -0.75), 5.2), (Q['p3'] - 0.12, (0.0, 0.72), 5.2), (Q['p4'] - 0.08, (0, -0.06), 6.3)]
        x, y, h = ms[0][1][0], ms[0][1][1], ms[0][2]
        for a, (cx, cy), hh in ms[1:]:
            w = eio(p01(t, a, 0.34))
            x, y, h = lerp(x, cx, w), lerp(y, cy, w), lerp(h, hh, w)
        golpe = sum(math.exp(-(t - Q[n]) * 14) * math.sin((t - Q[n]) * 60) * 0.03 for n in ('p1', 'p2', 'p3', 'p4') if t >= Q[n])
        h -= 0.05 * (t - ms[0][0]) / 7
        encuadrar(cam, (x * 0.9, y - 0.9 + golpe, h), (x, y + golpe, 0), lens=43, fstop=5.6, roll=1.5 * math.sin(t * 0.8))

    def ficha(t, k):
        limpiar()
        luz(0.5, 1.2)
        H_['p4'].poner(0.06, -1.02, 4, nivel=0)
        H_['p1'].poner(-0.05, 1.05, -4, nivel=1)
        H_['ficha'].cae(t, Q['ficha'], 0, 0.05, -4, 1, 4)
        a = Q['sello']
        if t > a - 0.34:
            baja, sube = eio(p01(t, a - 0.34, 0.32)), eio(p01(t, a + 0.1, 0.34))
            ver(taco, sube < 1)
            taco.location = (0.86 + 1.9 * sube, -0.66 - 0.6 * (1 - baja) - 1.2 * sube, 0.06 + 2.2 * (1 - baja) + 1.9 * sube)
            taco.rotation_euler.z = math.radians(-9)
        sello.hide_render = t < a
        sello.location = (0.86, -0.66, 0.056)
        encuadrar(cam, (lerp(0.75, 0.2, eio(k)), lerp(-3.0, -2.5, k), lerp(5.0, 5.4, k)), (0.02, -0.02, 0.05), lens=lerp(41, 42, k), fstop=3.5, roll=lerp(-5, -1, k))

    def fin(t, k):                  # último papel; la marca de Ítera es la marca de agua
        limpiar()
        f = tubo_luz(t, Q['agua'])
        luz(0.12 + f * 0.75, lerp(1.1, 0.3, p01(t, Q['agua'], 0.4)))
        H_['fin'].agua.outputs[0].default_value = 0.93 * clamp(f / PRENDIDA)
        H_['fin'].cae(t, Q['fin'], 0, 0, -2, -1, 1, 0.3)
        q = eout(k, 2)
        encuadrar(cam, (0, lerp(-1.5, -0.8, q), lerp(4.6, 5.2, q)), (0, lerp(0.15, -0.02, q), 0), lens=lerp(43, 43, q), fstop=5.6)

    c = [Q['vuelta'], Q['uno'], Q['espia'], Q['p1'] - 0.3, Q['ficha'] - 0.3, Q['fin'] - 0.3]
    return [Plano('blanca', 0, c[0], sc, hoja_blanca), Plano('vuelta', c[0], c[1], sc, vuelta), Plano('uno', c[1], c[2], sc, pagina_uno), Plano('espia', c[2], c[3], sc, espia),
            Plano('prueba', c[3], c[4], sc, prueba), Plano('ficha', c[4], c[5], sc, ficha), Plano('fin', c[5], Q['dur'], sc, fin)]


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/pagina/frames')
    planos = armar()

    def elegir(t, f):
        p = plano_en(planos, t)
        setup_render(p.set, args.w, args.h, args.samples, FPS)
        p.set.view_settings.view_transform, p.set.view_settings.look = 'Khronos PBR Neutral', 'None'   # colores de imprenta, sin lavar
        p.update(t, p.k(t))
        return p.set

    render_cuadros(args, FPS, elegir)
