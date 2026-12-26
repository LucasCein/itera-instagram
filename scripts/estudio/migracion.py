"""
«No puedo atender» — documental de naturaleza sobre un teléfono que vibra. Concepto: src/estudio/migracion/CONCEPTO.md.

  node scripts/estudio/migracion_ui.mjs        (la pantalla)
  /opt/bpyenv/bin/python scripts/estudio/migracion.py --out public/estudio/migracion/frames   (o render/migracion.json en Actions)
1 unidad = 10 cm. Mesada (x: izquierda a derecha, borde en x = 9) y, más abajo, la palangana. Tiempos: src/estudio/migracion/tiempos.json.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, lerp, srgb, link, nueva_escena, aim, ROOT, eio, eout, clamp, smooth
from mathutils import Matrix

UI = os.path.join(ROOT, 'public/estudio/migracion/ui')
Q = json.load(open(os.path.join(ROOT, 'src/estudio/migracion/tiempos.json')))
FPS = 24
BORDE, AGUA = 9.0, -5.2                                                          # borde de la mesada y nivel del agua
CX, CY, RP = 11.6, 0.2, 2.65                                                     # palangana
ESMALTES = ['#E8456B', '#F7A8B8', '#7A1E3A', '#F2C14E', '#4FB3A5', '#8E6BE8', '#F4EDE4', '#E8785A', '#2B2D42', '#C9A0DC', '#FF8FA3', '#5C8DF6']


def torno(sc, nombre, perfil, mat, n=72, loc=(0, 0, 0)):
    P = np.array(perfil, float)
    vs = [(r * math.cos(2 * math.pi * a / n), r * math.sin(2 * math.pi * a / n), z) for r, z in P for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(P) - 1) for a in range(n)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = 2
    o.location = loc
    return o


def deja_pasar(m, tinte='#FFFFFF'):
    """El vidrio y el agua no hacen sombra negra: para los rayos de sombra y difusos son un filtro de color."""
    nt = m.node_tree
    N, L = nt.nodes.new, nt.links.new
    lp, tr, mx, ma = N('ShaderNodeLightPath'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader'), N('ShaderNodeMath')
    tr.inputs[0].default_value = srgb(tinte)
    ma.operation = 'MAXIMUM'
    L(lp.outputs['Is Shadow Ray'], ma.inputs[0])
    L(lp.outputs['Is Diffuse Ray'], ma.inputs[1])
    L(ma.outputs[0], mx.inputs[0])
    L(nt.nodes['Principled BSDF'].outputs[0], mx.inputs[1])
    L(tr.outputs[0], mx.inputs[2])
    L(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def esmalte(sc, x, y, color, giro=0.0, alto=1.0, abierto=False):
    """Frasquito: vidrio grueso, esmalte adentro y tapa larga."""
    p = link(sc, bpy.data.objects.new('frasco', None))
    v = deja_pasar(principled('vid', '#FFFFFF', rough=.02, transm=1.0, ior=1.45))
    e = principled('esm' + color, color, rough=.16, coat=1.0)
    t = principled('tapa', '#17131C', rough=.24, coat=.6)
    h = .62 * alto
    a = torno(sc, 'vidrio', [(0, 0), (.26, 0), (.31, .03), (.32, .10), (.32, h - .12), (.29, h - .03), (.16, h + .02), (.12, h + .06), (.12, h + .12)], v)
    b = torno(sc, 'dentro', [(0, .05), (.24, .05), (.28, .09), (.285, .14), (.285, h - .16), (.26, h - .10), (0, h - .09)], e)
    for o in (a, b):
        o.parent = p
    if not abierto:
        c = torno(sc, 'tapa', [(.13, h + .06), (.155, h + .07), (.155, h + .14), (.15, h + .5), (.125, h + .82), (.10, h + .87), (0, h + .88)], t)
        c.parent = p
    p.location, p.rotation_euler = (x, y, 0), (0, 0, giro)
    return p


def terrazo(nombre):
    """Mesada clara con chispas rosas y lilas."""
    m = principled(nombre, '#F6E9E4', rough=.22, coat=.5)
    nt = m.node_tree
    N, L = nt.nodes.new, nt.links.new
    b = nt.nodes['Principled BSDF']
    co = N('ShaderNodeTexCoord')
    ant = None
    for esc, corte, col in ((5.5, .115, '#E79AAE'), (8, .10, '#B79AE0'), (11, .10, '#F0C27B'), (15, .10, '#FFFFFF')):
        v = N('ShaderNodeTexVoronoi')
        v.inputs['Scale'].default_value = esc
        L(co.outputs['Object'], v.inputs['Vector'])
        r = N('ShaderNodeMath')
        r.operation = 'LESS_THAN'
        r.inputs[1].default_value = corte * 1.9
        L(v.outputs['Distance'], r.inputs[0])
        mx = N('ShaderNodeMix')
        mx.data_type = 'RGBA'
        L(r.outputs[0], mx.inputs[0])
        if ant:
            L(ant, mx.inputs[6])
        else:
            mx.inputs[6].default_value = srgb('#F6E9E4')
        mx.inputs[7].default_value = srgb(col)
        ant = mx.outputs[2]
    L(ant, b.inputs['Base Color'])
    return m


def lampara(sc, x, y, giro):
    """Lámpara de uñas: cúpula blanca abierta adelante con luz violeta adentro."""
    p = link(sc, bpy.data.objects.new('lampara', None))
    me = bpy.data.meshes.new('cupula')
    vs, fs, n, m = [], [], 40, 14
    for j in range(m + 1):                                                       # túnel: media luna extruida, más baja atrás
        k = j / m
        w, h = 1.25 * (1 - .10 * k ** 3), 1.15 * (1 - .22 * k ** 2.2)
        for i in range(n + 1):
            a = math.pi * i / n
            c, s = math.cos(a), math.sin(a)
            vs.append((w * math.copysign(abs(c) ** .62, c), 2.1 * k, h * s ** .62))
    for j in range(m):
        for i in range(n):
            q = j * (n + 1) + i
            fs.append((q, q + 1, q + n + 2, q + n + 1))
    fs.append(tuple(range(m * (n + 1), m * (n + 1) + n + 1)))
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    blanco = principled('blanco', '#FBF6F4', rough=.18, coat=.8)
    me.materials.append(blanco)
    o = link(sc, bpy.data.objects.new('cupula', me))
    s = o.modifiers.new('g', 'SOLIDIFY')
    s.thickness, s.offset = .13, -1
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method = .05, 4, 'ANGLE'
    o.parent = p
    base = box(sc, 'base', (2.3, 2.0, .07), (0, 1.02, .035), principled('esp', '#C9C2D8', rough=.12, metal=.7), .03)
    base.parent = p
    luz = emisivo('uv', '#7B4DFF', 9)
    for i in range(9):
        a = math.pi * (i + 1) / 10
        for y0 in (.35, .85, 1.35):
            l = cyl('led', .05, .03, (.98 * math.cos(a), y0, .88 * math.sin(a) + .05), luz, 20)
            l.parent = p
    dl = bpy.data.lights.new('uvl', 'AREA')
    dl.energy, dl.color, dl.size = 55, (.36, .16, 1), 1.0
    lo = link(sc, bpy.data.objects.new('uvl', dl))
    lo.parent, lo.location, lo.rotation_euler = p, (0, .5, .75), (math.radians(-50), 0, 0)
    dg = emisivo('digito', '#FF6B8A', 5)
    t = link(sc, text_obj('min', '0:38', .26, .004, dg))
    t.data.font = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf', check_existing=True)
    t.parent, t.location, t.rotation_euler = p, (0, -.004, 1.06), (math.radians(90), 0, 0)
    pan = rounded_rect_curve('pan', .8, .3, .08, extrude=.01, bevel=.008, mat=principled('pn', '#1A1420', rough=.1, coat=1))
    link(sc, pan)
    pan.parent, pan.location, pan.rotation_euler = p, (0, .012, 1.06), (math.radians(90), 0, 0)
    p.location, p.rotation_euler = (x, y, 0), (0, 0, giro)
    return p


def lima(sc, x, y, z, giro, color):
    o = rounded_rect_curve('lima', 1.75, .27, .13, extrude=.018, bevel=.01, mat=noise_rough(principled('li' + color, color, rough=.95), .95, .05, 300, .25))
    link(sc, o)
    o.location, o.rotation_euler = (x, y, z), (0, 0, giro)
    return o


def muestrario(sc, x, y, z=.03):
    """Abanico de uñas de muestra pintadas."""
    p = link(sc, bpy.data.objects.new('abanico', None))
    for i in range(12):
        a = math.radians(-62 + 124 * i / 11)
        tira = rounded_rect_curve('tira', .11, 1.0, .05, extrude=.008, bevel=.004, mat=principled('acr', '#FFFFFF', rough=.1, transm=.6))
        una = rounded_rect_curve('una', .23, .46, .11, extrude=.012, bevel=.018, mat=principled('un' + str(i), ESMALTES[i], rough=.12, coat=1))
        for o, d in ((tira, .7), (una, 1.36)):
            link(sc, o)
            o.parent = p
            o.location, o.rotation_euler = (d * math.sin(a), d * math.cos(a), .004 * i), (0, 0, -a)
    c = cyl('perno', .09, .08, (0, 0, .02), metal('pm', '#D9B36C', .2), 40, .015)
    c.parent = p
    p.location, p.rotation_euler = (x, y, z), (0, 0, 2.5)
    return p


def toalla(sc, x, y, giro):
    """Toalla enrollada y otra doblada: rizo con ruido fino."""
    m = tela('rizo', '#F3A9BC', 220)
    m2 = tela('rizo2', '#FBE4DC', 220)
    r = torno(sc, 'rollo', [(.02, 0), (.40, .0), (.52, .05), (.56, .16), (.55, 1.0), (.56, 1.84), (.52, 1.95), (.40, 2.0), (.36, 1.9), (.30, 2.0), (.22, 1.9), (.12, 1.98), (0, 1.94)], m)
    r.location, r.rotation_euler = (x, y, .56), (math.radians(90), 0, giro)
    for i in range(3):
        b = box(sc, 'doblada', (2.2 - i * .05, 1.6, .22), (x + 2.2, y - 1.1, .11 + i * .215), m2, .10, 6)
        b.rotation_euler = (0, 0, .12 + i * .02)
    return r


def agua_mat():
    return deja_pasar(principled('agua', '#E4F8F8', rough=.015, transm=1.0, ior=1.33), '#D5F2F0')


class Agua:
    """Superficie con ondas y corona de salpicadura (altura por anillo, recalculada en cada cuadro)."""
    def __init__(self, sc):
        self.nr, self.na = 90, 120
        vs = [(0, 0, 0)] + [((i + 1) / self.nr * RP * math.cos(2 * math.pi * a / self.na), (i + 1) / self.nr * RP * math.sin(2 * math.pi * a / self.na), 0) for i in range(self.nr) for a in range(self.na)]
        fs = [(0, 1 + a, 1 + (a + 1) % self.na) for a in range(self.na)]
        for i in range(self.nr - 1):
            for a in range(self.na):
                p, q = 1 + i * self.na + a, 1 + i * self.na + (a + 1) % self.na
                fs.append((p, p + self.na, q + self.na, q))
        me = bpy.data.meshes.new('agua')
        me.from_pydata(vs, [], fs)
        me.polygons.foreach_set('use_smooth', [True] * len(fs))
        me.materials.append(agua_mat())
        self.ob = link(sc, bpy.data.objects.new('agua', me))
        self.ob.location = (CX, CY, AGUA)
        self.v = np.array(vs, np.float32)
        r = random.Random(9)
        self.gotas = []
        g = agua_mat()
        for _ in range(110):
            bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=2)
            o = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            o.data.materials.append(g)
            a, v = r.uniform(0, 6.283), r.uniform(1.5, 7.5)
            self.gotas.append((o, a, r.uniform(.25, .5) * v, v * r.uniform(1.4, 2.0), r.uniform(.018, .065), r.uniform(.3, .75)))

    def poner(self, t, zumbido):
        """t: segundos desde el impacto (negativo: quieta). zumbido: segundos desde que empezó a vibrar bajo el agua (-1: no vibra)."""
        x, y = self.v[:, 0], self.v[:, 1]
        r = np.hypot(x - 0, y)
        an = np.arctan2(y, x)
        z = .006 * np.sin(2.1 * x + 1.3 * t) + .005 * np.sin(2.7 * y - 1.1 * t)
        if t > 0:
            f = 4.4 * t
            z += .42 * np.exp(-t * 2.3) * np.exp(-((r - f * .55) / (.20 + .35 * t)) ** 2) * np.cos((r - f * .55) * 7)
            z += .05 * np.exp(-t * .9) * np.sin(9 * r - 21 * t) * np.exp(-r * .35)
            if t < .55:                                                        # corona
                k = math.sin(math.pi * min(1, t / .55))
                z += (.85 + .20 * np.sin(11 * an + 1) + .08 * np.sin(23 * an)) * k * np.exp(-((r - .55 - 1.5 * t) / .14) ** 2)
                z -= .8 * k * np.exp(-(r / (.45 + t)) ** 4)
        if zumbido >= 0:                                                      # anillos suaves que salen del teléfono y se abren
            w = zumbido
            tren = np.clip((3.2 * w - r) / .5, 0, 1) * np.clip((r - 3.2 * (w - .5)) / .5, 0, 1)
            z += .017 * tren * np.sin(11 * r - 35 * w) * np.exp(-r * .30)
        self.v[:, 2] = np.where(r > RP * .985, 0, z)
        self.ob.data.vertices.foreach_set('co', self.v.ravel())
        self.ob.data.update()
        for o, a, vr, vz, s, r0 in self.gotas:
            h = vz * t - 9.8 * t * t if t > 0 else -1
            d = r0 + vr * t if t > 0 else 0
            visible = h > .02 and d < RP + 2
            o.hide_render = not visible
            if visible:
                vel = vz - 19.6 * t
                o.location = (CX + d * math.cos(a), CY + d * math.sin(a), AGUA + h)
                o.scale = (s, s, s * (1 + min(1.3, abs(vel) * .10)))


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('salon')
    cam, _ = camara(sc)
    r = random.Random(4)
    # mesada, frente y pared con estantes de esmaltes fuera de foco
    box(sc, 'mesada', (30, 9.0, .5), (BORDE - 15, .8, -.25), terrazo('terrazo'), .09, 6)
    box(sc, 'cajonera', (29.4, 8.4, 6), (BORDE - 15.1, .9, -3.5), principled('laca', '#E9A9B8', rough=.3, coat=.3), .05)
    box(sc, 'piso', (60, 40, .2), (4, 4, -7.1), terrazo('baldosa'), 0)
    box(sc, 'pared', (120, .3, 40), (4, 11.5, 8), yeso('pared', '#F3B7C0', 40, .06), 0)
    est = madera('estante', '#E8C9A6', '#CFA77E', 2, .5)
    for k, z in enumerate((2.2, 4.6, 7.0)):
        box(sc, 'estante', (26, 1.1, .16), (-1, 10.7, z), est, .03)
        for i in range(34):
            x = -13.4 + i * .74 + r.uniform(-.08, .08)
            c = ESMALTES[(i * 5 + k * 3) % 12]
            cyl('fr', .26, .7, (x, 10.6, z + .43), principled('f' + c, c, rough=.15, coat=1), 24, .05)
            cyl('ta', .12, .75, (x, 10.6, z + 1.15), principled('t', '#1B1620', rough=.3), 20, .03)
    # planta y espejo redondo con luz, desenfocados
    luzesp = emisivo('aro', '#FFE9D2', 5)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.7, minor_radius=.09, major_segments=96, location=(4.6, 6.6, 2.5), rotation=(math.radians(90), 0, 0))
    bpy.context.active_object.data.materials.append(luzesp)
    cyl('espejo', 1.62, .05, (4.6, 6.66, 2.5), metal('esp', '#EDE6EA', .03), 96, .01, (math.radians(90), 0, 0))
    cyl('pie', .08, 1.0, (4.6, 6.75, .5), metal('pie', '#D9B36C', .2), 32, .01)
    # el bosque de frascos: deja un sendero alrededor de y = 0
    puestos = [(-7.2, -1.5), (-6.3, 1.5), (-5.4, -2.1), (-4.9, 1.95), (-4.6, -2.7), (-3.3, 1.35), (-1.9, -1.62), (-1.9, 2.2), (-1.2, 1.35), (-.7, -1.35), (.3, -2.3), (.5, 1.55),
               (-6.9, -2.9), (-5.7, 3.0), (-3.7, -2.9), (-3.0, 3.0), (-1.6, -3.0), (1.5, -1.6), (6.9, 1.9), (7.7, 2.6), (6.2, 2.9), (7.3, -2.0)]
    for i, (x, y) in enumerate(puestos):
        esmalte(sc, x, y, ESMALTES[i % 12], r.uniform(0, 6), 1 + .25 * (i % 3 == 1))
    lampara(sc, 3.6, 1.5, 0)
    lima(sc, -5.9, .1 - 1.0, .03, .35, '#F2C14E')
    lima(sc, 1.9, -2.4, .03, -.5, '#8E6BE8')
    lima(sc, 2.3, -2.55, .07, .15, '#F7A8B8')
    muestrario(sc, 6.1, -1.75)
    toalla(sc, -8.6, 4.0, .3)
    for i in range(9):                                                          # algodones
        a = torno(sc, 'algodon', [(0, 0), (.24, 0), (.29, .035), (.24, .07), (0, .075)], tela('alg', '#FFFFFF', 160), 40, (.0 + r.uniform(-.1, .1), -3.0 + r.uniform(-.08, .08), .075 * i))
        a.rotation_euler = (0, 0, i)
    # palangana de vidrio esmerilado sobre banqueta
    pal = torno(sc, 'palangana', [(0, AGUA - 1.45), (1.7, AGUA - 1.45), (2.2, AGUA - 1.2), (2.62, AGUA - .3), (2.75, AGUA + .35), (2.86, AGUA + .48), (3.0, AGUA + .46), (3.02, AGUA + .36), (2.9, AGUA + .2), (2.78, AGUA - .4), (2.3, AGUA - 1.45), (1.8, AGUA - 1.7), (0, AGUA - 1.7)], ceramica('loza', '#BFE6E0', .15, .9), 96, (CX, CY, 0))
    pal.data.materials[0] = principled('loza', '#A9DED6', rough=.16, coat=.9)
    agua = Agua(sc)
    pet = [principled('petalo%d' % i, c, rough=.6) for i, c in enumerate(('#F25C7E', '#FF9FB4', '#FFD3DA'))]
    petalos = []
    for i in range(16):
        me = bpy.data.meshes.new('pet')
        vs, fs = [], []
        for j in range(7):
            for k in range(7):
                u, v = k / 6 - .5, j / 6
                w = math.sin(math.pi * min(1, v * .85 + .12)) ** .7
                vs.append((u * w * .55, (v - .5) * .62, .35 * (u * w) ** 2 + .10 * (v - .5) ** 2))
        for j in range(6):
            for k in range(6):
                q = j * 7 + k
                fs.append((q, q + 1, q + 8, q + 7))
        me.from_pydata(vs, [], fs)
        me.polygons.foreach_set('use_smooth', [True] * 36)
        me.materials.append(pet[i % 3])
        o = link(sc, bpy.data.objects.new('petalo', me))
        s = o.modifiers.new('s', 'SUBSURF')
        s.levels = s.render_levels = 2
        petalos.append((o, r.uniform(.9, 2.35), r.uniform(0, 6.28), r.uniform(0, 6.28), r.uniform(.75, 1.15)))
    move_loose_objects(sc)
    tel = telefono(sc, f'{UI}/28a.png', color_marco='#E9D7C8', color_dorso='#F2B9C6')
    tel['em'].inputs['Strength'].default_value = 1.5 if hasattr(tel['em'], 'inputs') else 1
    tel['root'].rotation_mode = 'QUATERNION'
    # sol de ventana a la izquierda, contraluz lila, relleno
    area(sc, 'ventana', 4, 3000, '#FFE6C8', (-9, -6, 9), (0, 0, 0), sy=6)
    area(sc, 'contra', 3, 900, '#C9A8FF', (7, 8, 6), (2, 0, 0), sy=8)
    area(sc, 'relleno', 12, 380, '#FFD9E2', (3, -12, 8), (2, 0, 0), sy=8)
    area(sc, 'fondo', 6, 900, '#FFDCC8', (0, 6, 12), (0, 11, 5), sy=16)
    area(sc, 'agua', 3, 900, '#FFF1E0', (CX + 4, CY - 4, 3.5), (CX, CY, AGUA), sy=3)
    cielo_color(sc, '#F0C9D2', .35)
    return sc, cam, tel, agua, petalos


# ---------------------------------------------------------------- actuación
def zumba(t):
    """1 mientras vibra: ráfagas de 0,34 s cada 0,56 s."""
    return 1.0 if (t % .56) < .34 else 0.0


def pasos(t):
    """Avance acumulado: solo camina cuando vibra."""
    return int(t // .56) + min(1.0, (t % .56) / .34)


def marcha(t0, x0, x1, n, y=0.0):
    """Camina como quien corre un ropero: gira sobre una esquina y después sobre la otra."""
    k = pasos(t0)
    x = lerp(x0, x1, k / n)
    i = int(k)
    f = eio(k - i)
    g = lerp(-1, 1, f) if i % 2 == 0 else lerp(1, -1, f)
    z = zumba(t0)
    tem = z * math.sin(t0 * FPS * 2.4) * .022
    lado = z * math.sin(t0 * FPS * 3.1)
    return Matrix.Translation((x, y + .10 * g + tem, .042 + .035 * math.sin(math.pi * f) * z)) @ Matrix.Rotation(math.radians(-90 + 13 * g + 1.4 * lado), 4, 'Z') @ Matrix.Rotation(math.radians(2.6 * g * math.sin(math.pi * f)), 4, 'Y')


def main():
    args = args_render(Q['total'], 'public/estudio/migracion/frames')
    sc, cam, tel, agua, petalos = armar()
    A, B, C, D, E, F = (Q[k] for k in ('cenital', 'lampara', 'borde', 'cae', 'hundido', 'final'))
    TOCA = D + .50

    def pantalla(n, nuevo):
        path = f"{UI}/{n}{'b' if nuevo else 'a'}.png"
        im = tel['tex'].image
        if im.filepath != path:
            im.filepath = path
            im.reload()

    def elegir(t, f):
        respira = (.03 * math.sin(t * 1.7), .03 * math.sin(t * 1.3 + 1), .02 * math.sin(t * 2.1))   # cámara de camarógrafo escondido
        z = zumba(t)
        nuevo = z > 0
        if t < A:                                                              # 1 · entre los pastos, lente larga
            M = marcha(t, -7.0, -3.6, A / .56)
            n = 28 if t < 1.7 else 29 if t < 4 else 30
            x = M.translation.x
            k = t / A
            if t < Q['seguir']:                                                # 0 · de cerca: algo se mueve
                q = t / Q['seguir']
                encuadrar(cam, (x + 1.05 + respira[0], -1.75 + .15 * q + respira[1], 2.15 - .25 * q + respira[2]), (x + .12, .02, .05), lens=44, fstop=1.6, foco=(x + .3, 0, .08), roll=-16)
            else:
                encuadrar(cam, (-1.2 + .3 * k + respira[0], -3.1 + respira[1], 1.75 + respira[2]), (x + .15, .05, .16), lens=50, fstop=.8, foco=(x + .2, -.2, .1))
        elif t < B:                                                            # 2 · toma aérea
            u = t - A
            M = marcha(u, -3.6, .3, (B - A) / .56)
            n = 30 if u < 1.9 else 31 if u < 3.7 else 32
            x = M.translation.x
            cenital(cam, (x + .25, 0, 0), 6.4 - .7 * u / (B - A), -90 + 6 * math.sin(u * .5) + 8, 50, 2.0)
        elif t < C:                                                            # 3 · pasa delante de la lámpara
            u = t - B
            M = marcha(u, 1.7, 5.6, (C - B) / .56, -.35)
            n = 32
            k = u / (C - B)
            encuadrar(cam, (lerp(5.2, 6.4, eio(k)) + respira[0], -4.6 + respira[1], .95 + respira[2]), (lerp(3.2, 4.4, eio(k)), .35, .42), lens=40, fstop=1.2, foco=(M.translation.x, -.4, .1))
        elif t < D:                                                            # 4 · el borde: medio cuerpo afuera, duda
            u = t - C
            k = u / (D - C)
            x = lerp(8.05, 9.0, eout(clamp(k * 1.5), 2)) + .02 * z * math.sin(t * 60)
            inc = 3 + 5 * math.sin(u * 5.2) * (.4 + k) if k > .35 else 0
            inc = max(0, inc) + 30 * clamp((k - .86) / .14) ** 2
            piv = Vector((BORDE, 0, .042))
            M = Matrix.Translation(piv) @ Matrix.Rotation(math.radians(inc), 4, 'Y') @ Matrix.Translation(-piv) @ Matrix.Translation((x, .05, .042)) @ Matrix.Rotation(math.radians(-90 + 3 * math.sin(u * 5.2)), 4, 'Z')
            n = 32
            encuadrar(cam, (12.6 + respira[0], -3.6 + respira[1], 1.0 - .5 * k), (9.0, .1, .05), lens=52, fstop=1.0, foco=(9.2, -.2, .1), roll=-4)
        else:                                                                  # 5 · cae  6 · se hunde  7 · quieto… hasta que no
            u = t - D
            n = 32 if t < F + .55 else 33
            fondo = AGUA - 1.05
            if t < TOCA:
                k = u / (TOCA - D)
                p = Vector((lerp(9.7, CX, k), lerp(0, CY, k), lerp(-.2, AGUA, k * k)))
                M = Matrix.Translation(p) @ Matrix.Rotation(math.radians(-90 + 25 * k), 4, 'Z') @ Matrix.Rotation(math.radians(-(35 + 300 * k)), 4, 'X')
            else:
                v = t - TOCA
                k = eout(clamp(v / 1.5), 2)
                h = math.sin(v * 2.4) * math.exp(-v * 1.1)
                p = Vector((CX + .14 * h, CY + .05, lerp(AGUA - .15, fondo, k)))
                tiem = (1 if F + .55 <= t and ((t - F - .55) % 1.5) < .5 else 0)
                M = Matrix.Translation(p + Vector((.04 * tiem * math.sin(t * 70), 0, 0))) @ Matrix.Rotation(math.radians(-65 + 75 * k + 3 * tiem * math.sin(t * 90)), 4, 'Z') @ Matrix.Rotation(math.radians(25 * (1 - k) + 14 * h), 4, 'X')
                nuevo = bool(tiem)
            if t < E:
                k = u / (E - D)
                encuadrar(cam, (CX - 1.4, CY - 6.4, AGUA + 5.6 - .8 * k), (CX, CY, AGUA + .75 - .8 * k), lens=38, fstop=2.8, foco=(CX, CY, AGUA), roll=5)
            else:
                k = (t - E) / (Q['dur'] - E)
                cenital(cam, (CX, CY - .05, AGUA - .6), 7.6 - 1.0 * eio(k), 4 - 7 * k, 50, 4.0)
        tel['root'].matrix_world = M
        pantalla(n, nuevo)
        zum = (t - F - .55) % 1.5 if t >= F + .55 else -1
        agua.poner(t - TOCA if t >= D else -1 - t, zum)
        v = max(0, t - TOCA)
        for i, (o, d, a, g, s) in enumerate(petalos):
            emp = 1 + .55 * (1 - math.exp(-v * 2.2)) * math.exp(-d * .35)
            dd = min(RP * .93, d * emp)
            salto = .5 * math.exp(-v * 4) * abs(math.sin(v * 9)) if v > 0 and d < 1.7 else 0
            o.location = (CX + dd * math.cos(a + .03 * t), CY + dd * math.sin(a + .03 * t), AGUA + .035 + salto + .02 * math.sin(t * 2 + i))
            o.rotation_euler = (.10 * math.sin(t * 1.4 + i) + salto, .10 * math.cos(t * 1.1 + i), g + .15 * t)
            o.scale = (s,) * 3
        setup_render(sc, args.w, args.h, args.samples, FPS)
        sc.render.use_motion_blur = False
        return sc

    render_cuadros(args, FPS, elegir)


if __name__ == '__main__':
    main()
