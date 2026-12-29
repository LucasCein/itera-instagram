"""«Un almacén con torre de control»: un depósito que funciona como aeropuerto. Las cajas abren las solapas y son alas.

  python3 scripts/estudio/torre_tex.py
  /opt/bpyenv/bin/python scripts/estudio/torre.py --out public/estudio/torre/frames     (o render/torre.json en Actions)

La pista corre por el eje Y y sale por el portón (y = 12) hacia el amanecer. Calle de rodaje en x = -3,2; torre en (4, 2,6). Concepto: src/estudio/torre/CONCEPTO.md.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, eback, p01, smooth, srgb, link, nueva_escena, ROOT, move_loose_objects

Q = json.load(open(os.path.join(ROOT, 'src/estudio/torre/tiempos.json')))['render']                # tiempos de la toma; el video la estira con «mapa»
TEX = os.path.join(ROOT, 'public/estudio/torre/tex')
FPS, PI = 24, math.pi
TOTAL = round(Q['dur'] * FPS)
PORTON = 12.0
rr = random.Random(7)
CINTAS = ['#663ADA', '#E4572E', '#0F8B8D', '#E0A100', '#663ADA', '#C2185B']


def malla(sc, nombre, vs, fs, mat, uv=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    if uv:
        c = me.uv_layers.new()
        for l in me.loops:
            c.data[l.index].uv = uv[l.vertex_index]
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def copia(sc, ob, loc=(0, 0, 0), rot=(0, 0, 0), padre=None, esc=(1, 1, 1)):
    c = link(sc, bpy.data.objects.new(ob.name, ob.data))
    for m in ob.modifiers:
        n = c.modifiers.new(m.name, m.type)
        for k in ('width', 'segments', 'limit_method', 'harden_normals'):
            if hasattr(m, k):
                setattr(n, k, getattr(m, k))
    c.location, c.rotation_euler, c.scale, c.parent = loc, rot, esc, padre
    return c


def carton(nombre, tono=1.0):
    """Cartón corrugado: textura de fibra proyectada por caja y un relieve fino de ondas."""
    m = principled(nombre, '#C08F58', .82)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    im = nt.nodes.new('ShaderNodeTexImage')
    im.image = bpy.data.images.load(f'{TEX}/carton.png', check_existing=True)
    im.projection, im.projection_blend = 'BOX', .1
    hs = nt.nodes.new('ShaderNodeHueSaturation')
    hs.inputs['Value'].default_value = tono
    nt.links.new(tc.outputs['Object'], im.inputs['Vector'])
    nt.links.new(im.outputs['Color'], hs.inputs['Color'])
    nt.links.new(hs.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = .12
    nt.links.new(im.outputs['Color'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


class Caja:
    """Caja de envío. Origen en el centro de la base; avanza hacia +Y. Solapas laterales de dos tramos = alas; la trasera = timón."""
    def __init__(self, M, i, w=1.0, d=1.05, h=.72):
        sc, g = M.sc, .022
        self.w, self.d, self.h = w, d, h
        vac = lambda n, p=None, l=(0, 0, 0): (lambda o: (setattr(o, 'parent', p), setattr(o, 'location', l), o)[2])(link(sc, bpy.data.objects.new(n, None)))  # noqa: E731
        self.r = vac('caja')
        ca, bo = M.carton[i % 2], M.borde
        b = lambda s, l, m=ca, p=None, bv=.004: (lambda o: (setattr(o, 'parent', p or self.r), o)[1])(box(sc, 'c', s, l, m, bevel=bv, seg=2))  # noqa: E731
        b((w, d, g), (0, 0, g / 2))
        for s in (-1, 1):
            b((g, d, h), (s * (w / 2 - g / 2), 0, h / 2))
            b((w - 2 * g, g, h), (0, s * (d / 2 - g / 2), h / 2))
        b((w - .05, d - .05, .02), (0, 0, h * .80), M.papel)
        for q in range(9):                                     # papel de relleno abollado
            o = b((rr.uniform(.2, .34), rr.uniform(.2, .34), .12), (rr.uniform(-.3, .3), rr.uniform(-.3, .3), h * .83), M.papel, bv=.03)
            o.rotation_euler = (rr.uniform(-.5, .5), rr.uniform(-.5, .5), rr.uniform(0, 3))
        ci = M.cinta[i]
        for s in (-1, 1):
            b((.13, .004, h * .62), (0, s * (d / 2 + .001), h * .69), ci, bv=0)
        self.ala, self.punta = [], []
        L1, L2 = w * .50, w * .62
        for s in (-1, 1):
            a = vac('ala', self.r, (s * w / 2, 0, h))
            b((L1, d - .03, .018), (s * L1 / 2, 0, 0), ca, a)
            b((.012, d - .034, .021), (s * L1, 0, 0), bo, a, 0)
            p = vac('punta', a, (s * L1, 0, .02))
            vs = [(0, -d / 2 + .02, 0), (0, d / 2 - .02, 0), (s * L2, d / 2 - .34, 0), (s * L2, -d / 2 + .06, 0)]
            o = malla(sc, 'punta', vs, [(0, 1, 2, 3)], ca)
            m = o.modifiers.new('esp', 'SOLIDIFY')
            m.thickness, m.offset = .018, 0
            o.parent = p
            f = malla(sc, 'franja', [(s * L2 * .62, -d / 2 + .06, .0115), (s * L2 * .62, d / 2 - .235, .0115), (s * L2 * .82, d / 2 - .29, .0115), (s * L2 * .82, -d / 2 + .06, .0115)], [(0, 1, 2, 3)], ci)
            f.parent = p
            l = cyl('luz', .026, .03, (s * L2, d / 2 - .36, .01), M.lverde if s > 0 else M.lroja, 16)
            l.parent = p
            self.ala.append((a, s))
            self.punta.append((p, s))
        self.cola = vac('cola', self.r, (0, -d / 2, h))
        vs = [(-w * .42, 0, 0), (w * .42, 0, 0), (w * .27, 0, .46), (-w * .27, 0, .46)]
        o = malla(sc, 'cola', vs, [(0, 1, 2, 3)], ca)
        m = o.modifiers.new('esp', 'SOLIDIFY')
        m.thickness, m.offset = .018, 0
        o.parent = self.cola
        o = malla(sc, 'cola2', [(-w * .345, -.011, .23), (w * .345, -.011, .23), (w * .295, -.011, .385), (-w * .295, -.011, .385)], [(0, 1, 2, 3)], ci)
        o.parent = self.cola
        for y, giro in ((-d / 2 - .004, 0), (d / 2 + .004, PI)):
            e = plano_foto('et', M.et[i], .60, .426, (.13 if giro == 0 else -.13, y, h * .37), (PI / 2, 0, giro))
            e.parent = self.r
        # carrito
        self.car = vac('carrito')
        k = lambda s, l, m, bv=.02: (lambda o: (setattr(o, 'parent', self.car), o)[1])(box(sc, 'k', s, l, m, bevel=bv, seg=3))  # noqa: E731
        k((w * .94, d * .94, .06), (0, 0, .17), M.azul)
        k((w * .80, d * .80, .02), (0, 0, .206), M.goma, .008)
        self.ru = []
        for x in (-1, 1):
            for y in (-1, 1):
                k((.05, .07, .09), (x * w * .36, y * d * .36, .115), M.acero, .008)
                q = cyl('rueda', .062, .045, (x * w * .36, y * d * .36, .062), M.goma, 24, .008, (0, PI / 2, 0))
                q.parent = self.car
                self.ru.append(q)

    def pon(self, x, y, z=0, giro=0, cabeceo=0, ladeo=0, abre=1, bate=0, carro=None):
        """z = altura sobre el carrito. abre 0..1: solapas. carro = (x, y, giro) si quedó en la pista."""
        self.r.location, self.r.rotation_euler = (x, y, .216 + z), (cabeceo, ladeo, giro)
        for (a, s), (p, _) in zip(self.ala, self.punta):
            k1, k2 = eio(clamp(abre * 1.6)), eio(clamp(abre * 1.6 - .6))
            a.rotation_euler = (0, s * (lerp(-PI + .02, -.16, k1) - bate), 0)
            p.rotation_euler = (0, s * (lerp(-PI + .03, .07, k2) - bate * .8), 0)
            a.location.z = self.h + lerp(.03 if s > 0 else .012, 0, k1)
        self.cola.rotation_euler = (lerp(-PI / 2 + .02, -.18 + .3, eio(clamp(abre * 1.3))) if abre < 1 else .12, 0, 0)
        cx, cy, cg = carro or (x, y, giro)
        self.car.location, self.car.rotation_euler = (cx, cy, 0), (0, 0, cg)
        for q in self.ru:
            q.rotation_euler = (cy / .062, PI / 2, 0)


class Mundo:
    def __init__(self):
        sc = self.sc = nueva_escena('torre')
        self.carton = [carton('carton', 1.0), carton('carton2', .88)]
        self.borde = principled('borde', '#8A6236', .9)
        self.papel = principled('papel', '#D9BE93', .95)
        self.cinta = [principled(f'cinta{i}', c, .28, coat=.5) for i, c in enumerate(CINTAS)]
        self.et = [image_mat(f'et{i}', f'{TEX}/et{i}.png', rough=.45)[0] for i in range(6)]
        self.azul = noise_rough(principled('azul', '#2C59B8', .4), .4, .2, 30)
        self.goma = principled('goma', '#1B1B1F', .75)
        self.acero = metal('acero', '#A9ADB5', .32)
        self.estante = noise_rough(principled('estante', '#23407E', .42), .42, .25, 25)
        self.viga = noise_rough(principled('viga', '#E9702A', .42), .42, .25, 25)
        self.chapa = noise_rough(principled('chapa', '#5C6C7E', .5, metal=.35), .5, .25, 9)
        self.blanco = noise_rough(principled('blanco', '#EDE7DA', .5), .5, .2, 30)
        self.rojo = noise_rough(principled('rojo', '#D8402B', .45), .45, .2, 30)
        self.pallet = madera('pallet', '#B98A56', '#8D6238', 5, .75)
        self.lroja, self.lverde = emisivo('lroja', '#FF3B2E', 7), emisivo('lverde', '#3BFF8C', 7)
        self.cuenta = 0
        self.nave()
        self.balizas()
        self.torre()
        self.cajas = [Caja(self, i) for i in range(6)]
        self.luces()
        self.cam, _ = camara(sc, 35)
        move_loose_objects(sc)

    # ------------------------------------------------------------------ decorado
    def nave(self):
        sc = self.sc
        piso, _ = image_mat('piso', f'{TEX}/piso.png', rough=.34)
        piso.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .25
        malla(sc, 'piso', [(-8, -18, 0), (8, -18, 0), (8, 26, 0), (-8, 26, 0)], [(0, 1, 2, 3)], piso, [(0, 0), (1, 0), (1, 1), (0, 1)])
        box(sc, 'losa', (90, 90, .1), (0, 0, -.06), principled('afuera', '#4A4A55', .9))
        # frente con el portón: chapa acanalada, marco amarillo y la persiana enrollada
        W, H = 5.2, 5.4
        for s in (-1, 1):
            for i in range(17):
                box(sc, 'on', (.16, .14, 9), (s * (W / 2 + .30 + i * .32), PORTON, 4.5), self.chapa, .03, 2)
            box(sc, 'pl', (5.6, .06, 9), (s * (W / 2 + 2.8), PORTON + .05, 4.5), self.chapa)
            box(sc, 'marco', (.22, .34, H), (s * W / 2, PORTON - .04, H / 2), self.viga, .02)
            box(sc, 'pared', (.1, 32, 9), (s * 8, -3, 4.5), self.chapa)
            for y in range(-15, 12, 3):
                box(sc, 'col', (.22, .22, 9), (s * 7.8, y, 4.5), self.estante, .02)
        box(sc, 'fondo', (16.2, .1, 9), (0, -18.6, 4.5), self.chapa)
        for x, w in ((-6.3, 3.4), (0, 5.2), (6.3, 3.4)):          # techo con dos franjas de claraboya
            box(sc, 'techo', (w, 31, .08), (x, -3.2, 7.9), self.chapa)
        box(sc, 'dintel', (W + .4, .5, .55), (0, PORTON - .1, H + .2), self.viga, .03)
        box(sc, 'sobre', (W + 1, .1, 3.4), (0, PORTON + .05, H + 2), self.chapa)
        for i in range(5):
            box(sc, 'rollo', (W - .1, .05, .16), (0, PORTON - .05, H - .12 - i * .17), self.blanco, .02)
        for y in range(-15, 12, 3):                             # cabriadas
            box(sc, 'cab', (16, .16, .2), (0, y, 7.6), self.estante, .02)
            for x in (-4.5, 0, 4.5):
                box(sc, 'tubo', (.12, 1.5, .06), (x, y + 1.2, 7.3), self.tubos(), .02)
        # estanterías cargadas: a la izquierda las terminales, a la derecha detrás de la torre
        base = [box(sc, 'b', (1, 1, 1), (0, 0, -50), m, .012, 2) for m in self.carton]
        cintas = [box(sc, 'bc', (1, 1, 1), (0, 0, -50), m, 0) for m in self.cinta]
        for lado, x in ((1, -5.6), (-1, 6.6)):
            for y in (-13.4, -10.4, -7.4, -4.4, -1.4, 1.6, 4.6, 7.6):
                for yy in (y, y + 2.8):
                    for q in (-.5, .5):
                        box(sc, 'pie', (.09, .09, 5.6), (x + q, yy, 2.8), self.estante, .01, 2)
                for n in range(4):
                    z = .12 + n * 1.42
                    for q in (-.5, .5):
                        box(sc, 'larg', (.06, 2.8, .13), (x + q, y + 1.4, z), self.viga, .008, 2)
                    box(sc, 'tab', (.98, 2.76, .03), (x, y + 1.4, z + .07), self.pallet)
                    yy = y + .14
                    while yy < y + 2.35:
                        w, h, d = rr.uniform(.42, .85), rr.uniform(.36, .95), rr.uniform(.6, .85)
                        if rr.random() < .88 and yy + w < y + 2.75:
                            k = rr.randrange(2)
                            gi = rr.uniform(-.05, .05)
                            copia(sc, base[k], (x, yy + w / 2, z + .085 + h / 2), (0, 0, gi), None, (d, w, h))
                            copia(sc, cintas[rr.randrange(6)], (x, yy + w / 2, z + .085 + h / 2), (0, 0, gi), None, (d + .006, .09, h + .006))
                        yy += w + .05

    def tubos(self):
        if not hasattr(self, '_tubo'):
            self._tubo = emisivo('tubo', '#DCE8FF', 1.6)
        return self._tubo

    def balizas(self):
        """Luces de pista en seis tandas: se prenden y se apagan en ola."""
        sc = self.sc
        self.ola = [emisivo(f'ola{i}', '#FFD27A', 14) for i in range(8)]
        self.taxi = [emisivo(f'taxi{i}', '#4A7DFF', 14) for i in range(4)]
        self.cab = emisivo('cabecera', '#3BFF8C', 12)
        pie = cyl('bpie', .075, .05, (0, 0, -50), self.acero, 20, .01)
        def bal(x, y, m):
            copia(sc, pie, (x, y, .025))
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.062, segments=16, ring_count=10, location=(x, y, .075))
            o = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            o.data.materials.append(m)
        for i in range(32):
            y = -11.6 + i * 1.15
            for s in (-1, 1):
                bal(s * 1.95, y, self.ola[min(7, int((y + 11.6) / 3.0))])
        for i in range(7):
            bal(-1.35 + i * .45, -13.2, self.cab)
        for i in range(14):
            y = -12.6 + i * 1.6
            bal(-4.1, y, self.taxi[i % 4])

    def torre(self):
        """La torre, armada con cosas de depósito: pallets, un tubo de cartón y una cabina de vidrio."""
        sc, x, y = self.sc, 4.0, 2.6
        for n in range(3):
            for k in range(5):
                box(sc, 't', (1.5, .22, .035), (x, y - .6 + k * .3, .30 + n * .30 - .12), self.pallet, .006, 2)
            for k in (-1, 0, 1):
                box(sc, 't', (.10, 1.42, .15), (x + k * .66, y, .11 + n * .30 - .02), self.pallet, .006, 2)
        for n in range(6):
            cyl('fuste', .42 - n * .012, .46, (x, y, 1.05 + .23 + n * .46), self.blanco if n % 2 else self.rojo, 48, .012)
        z = 1.05 + 6 * .46
        for r1, r2, h, m in ((.40, .98, .34, self.blanco),):
            bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r1, radius2=r2, depth=h, location=(x, y, z + h / 2), rotation=(0, 0, PI / 8))
            bpy.context.active_object.data.materials.append(m)
        z += .34
        cyl('piso', 1.0, .07, (x, y, z + .035), self.blanco, 8, .015, (0, 0, PI / 8))
        self.vid = vidrio('cabina', '#FFF6E0', .03)
        self.int = emisivo('interior', '#FFC36B', 5)
        self.pan = emisivo('pantalla', '#9FD8FF', 5)
        cyl('techoint', .78, .03, (x, y, z + .80), self.int, 8, 0, (0, 0, PI / 8))
        for k in range(8):                                    # parantes inclinados y paños de vidrio
            a0, a1 = PI / 8 + k * PI / 4, PI / 8 + (k + 1) * PI / 4
            p = lambda a, r, zz: (x + r * math.cos(a), y + r * math.sin(a), zz)  # noqa: E731
            tubo(sc, 'par', [p(a0, .93, z + .07), p(a0, 1.10, z + .84)], .028, self.blanco)
            v = malla(sc, 'pano', [p(a0, .92, z + .08), p(a1, .92, z + .08), p(a1, 1.09, z + .83), p(a0, 1.09, z + .83)], [(0, 1, 2, 3)], self.vid)
            v.visible_shadow = False
            am = (a0 + a1) / 2                                  # consola con pantallitas
            if k % 2 == 0:
                q = box(sc, 'cons', (.10, .44, .20), p(am, .60, z + .17), self.goma, .01, 2)
                q.rotation_euler = (0, 0, am)
                q = box(sc, 'pant', (.012, .34, .19), p(am, .60, z + .37), self.pan, .004, 2)
                q.rotation_euler = (0, -.25, am)
        cyl('techo', 1.20, .10, (x, y, z + .90), self.rojo, 8, .02, (0, 0, PI / 8))
        cyl('techo2', .62, .16, (x, y, z + 1.02), self.blanco, 8, .02, (0, 0, PI / 8))
        self.ztorre = z
        tubo(sc, 'mast', [(x, y, z + 1.1), (x, y, z + 1.42)], .03, self.acero)
        self.radar = link(sc, bpy.data.objects.new('radar', None))
        self.radar.location = (x, y, z + 1.46)
        r = box(sc, 'antena', (.95, .06, .24), (0, .05, .10), self.rojo, .02)
        r.parent = self.radar
        for k in range(6):
            q = box(sc, 'cost', (.03, .05, .26), (-.40 + k * .16, .0, .10), self.blanco, .006, 2)
            q.parent = self.radar
        tubo(sc, 'ant', [(x + .7, y, z + .95), (x + .7, y, z + 1.95)], .014, self.acero)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.055, location=(x + .7, y, z + 1.98))
        self.faro = emisivo('faro', '#FF3B2E', 15)
        bpy.context.active_object.data.materials.append(self.faro)
        l = bpy.data.lights.new('interior', 'POINT')
        l.color, l.shadow_soft_size = srgb('#FFC36B')[:3], .3
        self.luzcab = l
        o = link(sc, bpy.data.objects.new('interior', l))
        o.location = (x, y, z + .62)
        o.visible_camera = o.visible_glossy = o.visible_transmission = False

    def luces(self):
        sc = self.sc
        cielo_degradado(sc, '#FFB27A', '#5B6BB0', .55)
        # amanecer: un cielo pintado detrás del portón y el sol rasante que entra por la pista
        m = principled('cielo', '#000000', 1)
        nt = m.node_tree
        tc, sp, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
        em = nt.nodes.new('ShaderNodeEmission')
        nt.links.new(tc.outputs['UV'], sp.inputs[0])
        nt.links.new(sp.outputs['Y'], ra.inputs['Fac'])
        cr = ra.color_ramp
        cr.elements[0].position, cr.elements[0].color = 0, srgb('#FFD9A0')
        cr.elements[1].position, cr.elements[1].color = 1, srgb('#5673C4')
        for q, c in ((.10, '#FFB066'), (.24, '#FF8E72'), (.46, '#C985A8')):
            e = cr.elements.new(q)
            e.color = srgb(c)
        nt.links.new(ra.outputs['Color'], em.inputs['Color'])
        em.inputs['Strength'].default_value = 1.7
        nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
        malla(sc, 'cielo', [(-60, 70, -1), (60, 70, -1), (60, 70, 42), (-60, 70, 42)], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)])
        sol = emisivo('sol', '#FFF0C4', 14)
        bpy.ops.mesh.primitive_circle_add(vertices=64, radius=3.6, fill_type='NGON', location=(-3.0, 69, 6.4), rotation=(PI / 2, 0, 0))
        bpy.context.active_object.data.materials.append(sol)
        area(sc, 'sol', 4.6, 1500, '#FFB877', (-1.0, 17.5, 4.2), (0, -4, .3), sy=4.2, spread=70)[1].visible_glossy = False
        self.cen = [area(sc, 'cenital', 5, 210, '#BFD0FF', (0, y, 7.1), (0, y, 0), sy=5)[0] for y in (-12, -5, 3)]
        self.frente = area(sc, 'frente', 5, 160, '#FFE3C4', (3.5, -17, 5), (0, -7, .4), sy=3)[0]

    # ------------------------------------------------------------------ película
    def pose(self, f):
        t, T, C = f / FPS, Q, self.cajas
        self.sc.frame_set(f)
        V, A = T['vuelve'], T['apaga']
        # torre y balizas
        def nivel(a_off, a_on):
            if t < a_off:
                return 1
            if t < a_on:
                u = t - a_off
                return 0 if u > .22 else (.15 if int(u * 24) % 2 else .8)
            u = t - a_on
            return 1 if u > .18 else (.7 if int(u * 24) % 2 else .1)
        cab = nivel(A + .45, V)
        em = lambda m, e: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', e)  # noqa: E731
        em(self.int, 5 * cab)
        em(self.pan, 5 * cab)
        em(self.faro, 15 * cab * (.25 + .75 * (math.sin(t * 6) > 0)))
        self.luzcab.energy = 70 * cab
        for i, m in enumerate(self.ola):
            em(m, 14 * nivel(A + 1.0 + i * .09, V + .35 + i * .11) * (.45 + .55 * (((t * 1.6 - i / 8) % 1) < .45) if t < T['aire'] or t > T['hacemos'] - .4 else 1))
        for i, m in enumerate(self.taxi):
            em(m, 14 * nivel(A + 1.1 + i * .05, V + .3 + i * .1))
        em(self.cab, 12 * nivel(A + 1.0, V + .35))
        em(self.tubos(), 1.6 * lerp(.25, 1, cab))
        for l in self.cen:
            l.energy = 210 * lerp(.42, 1, cab)
        ang = t * 2.4 if t < A + .45 else (A + .45) * 2.4 + (.9 * (1 - math.exp(-(t - A - .45) * 1.6)) if t < V else (t - V) * 2.4)
        self.radar.rotation_euler = (0, 0, ang)

        # cajas
        bamb = lambda i, v=1: .012 * v * math.sin(t * 19 + i * 2)  # noqa: E731
        cola = lambda i, y: C[i].pon(-3.2, y, giro=PI, abre=0, ladeo=bamb(i, .4))  # noqa: E731

        def vuela(i, t0, y0=-9.4, abierto=True):
            """Carretea desde y0, despega y sale por el portón. Tarda ~3,3 s."""
            u = max(0, t - t0)
            y = y0 + 1.15 * u ** 2.15
            s = clamp((y - (y0 + 7.4)) / 13)
            z = 4.6 * s ** 1.55 if y < 60 else 40
            cab_ = .30 * smooth(clamp((y - y0 - 6.4) / 2.2)) * (1 - .35 * s)
            y_car = y if s <= 0 else y0 + 7.4 + 4.4 * (1 - math.exp(-(y - y0 - 7.4) / 5.5))
            C[i].pon(.05 * math.sin(t * 2.1) * s, y, z, cabeceo=cab_, ladeo=.07 * math.sin(t * 3.2) * min(1, s * 3) + bamb(i) * (s == 0) * min(1, u), abre=1, bate=.10 * math.sin(t * 15) * smooth(clamp(u * .7)) * (1 - .5 * s), carro=(0, y_car, 0))
        if t < T['pista']:
            if t < T['torre']:
                d = T['despega'] - .55
                if t < d:
                    k = eback(clamp((t + .42) / .95))
                    C[0].pon(0, -9.4, abre=clamp((t + .42) / .95), bate=.20 * math.sin(max(0, t - .75) * 13) * math.exp(-max(0, t - .75) * 1.3) * (t > .75), cabeceo=.02 * math.sin(t * 24) * smooth(t - .8), ladeo=bamb(0, 1.2 * k))
                else:
                    vuela(0, d)
            else:
                C[0].pon(0, -40, abre=0)
            for i in range(1, 6):
                cola(i, -11 + (i - 1) * 2.0)
        elif t < T['tres'] - .8:
            # hora pico ordenada: una carretea, la otra entra, las demás avanzan un lugar
            s0 = T['pista']
            C[0].pon(0, -40, abre=0)
            vuela(1, s0 - .5, -9.4)
            k = eio(p01(t, s0 + .2, 1.5))
            if t < s0 + 1.9:
                g = PI + PI * k                                # gira en U hacia la cabecera
                C[2].pon(-1.6 - 1.6 * math.cos(PI * k), -11 - 1.0 * math.sin(PI * k) + 1.6 * k, giro=g, abre=clamp(k * 1.4 - .3))
            else:
                vuela(2, s0 + 1.9, -9.4)
            for i in range(3, 6):
                cola(i, -11 + (i - 2) * 2.0 - 2.0 * eio(p01(t, s0 + .5 + (i - 3) * .22, 1.0)))
        elif t < V + 3.0:
            # sin torre: tres entran al mismo cruce
            s0 = T['tres']
            bam = s0 + .95
            u, w = max(0, t - bam), t - V
            fr = lambda a, b: lerp(a, b, 1 - (1 - clamp((t - s0 + .7) / (bam - s0 + .7))) ** 1.5) if t < bam else b  # noqa: E731
            reb = .16 * math.exp(-u * 4) * math.sin(min(PI, u * 9)) if u else 0
            ti = math.exp(-u * 3.2) * math.cos(u * 11) if u else 0
            em_ = .035 * math.sin(t * 9) * smooth(u * 1.5) * (1 - smooth(u - 3.6))      # se empujan
            v = eio(p01(w, .7, 1.5))                         # vuelve la torre: retroceden y hacen fila
            ab = .55 + .45 * math.sin(clamp((t - s0) * 1.2) * PI / 2)
            vuelto = w > 0
            C[0].pon(0, fr(-8.6, -5.35) - reb + em_, giro=.05 * ti, cabeceo=-.14 * ti, abre=lerp(ab, 1, v) if vuelto else ab, bate=.16 * math.sin(t * 17) * (0 < u < 4.2))
            C[1].pon(lerp(fr(-4.6, -1.15) - reb, 0, v), lerp(-4.15, -7.55, v), giro=lerp(-PI / 2 + .12 * ti, 0, v), cabeceo=-.12 * ti, abre=lerp(ab, 1, v), bate=.16 * math.sin(t * 15 + 1) * (0 < u < 4.2))
            C[2].pon(lerp(fr(5.0, 1.15) + reb, 0, v), lerp(-4.0, -9.75, v), giro=lerp(PI / 2 - .1 * ti, 0, v), cabeceo=-.10 * ti, abre=lerp(ab, 1, v), bate=.16 * math.sin(t * 19 + 2) * (0 < u < 4.2))
            for i in range(3, 6):                              # las de atrás se amontonan
                y = -6.4 + (i - 3) * -1.35
                x0 = (-3.2, 3.4, -2.6)[i - 3]
                q = eio(p01(t, s0 + 1.2 + (i - 3) * .4, 1.2))
                C[i].pon(lerp(lerp(x0, x0 * .52, q), -3.2, v), lerp(lerp(y - 4, y, q), -9 + (i - 3) * 2.0, v), giro=lerp((-.5, .6, -.2)[i - 3], PI, v), abre=lerp(.75, 0, v) if i != 5 else 0, ladeo=bamb(i))
        else:
            s0 = V + 3.0
            for i, y0 in enumerate((-5.35, -7.55, -9.75)):
                vuela(i, s0 + (0, .85, 1.7)[i], y0)
            for i in range(3, 6):
                cola(i, -9 + (i - 3) * 2.0)
        for a, b, fn in self.planos():
            if a <= t < b or (t >= b and b >= T['dur']):
                fn((t - a) / (b - a))
                break

    def planos(self):
        T, cam, zt = Q, self.cam, self.ztorre
        ya = lambda: self.cajas[0].r.location  # noqa: E731
        return [
            (0, T['despega'], lambda k: grua(cam, k, (1.05, -14.9, 1.15), (.75, -14.0, .95), (0, -7.4, 1.02), (0, -7.4, .98), lens=33, fstop=3.2, foco=(0, -9.4, .7))),
            (T['despega'], T['aire'], lambda k: encuadrar(cam, (lerp(3.3, 2.7, k), ya().y + lerp(4.4, 3.4, k), lerp(.42, .55, k)), (0, ya().y + .3, .75 + ya().z * .6), lens=34, fstop=2.8, foco=(0, ya().y, .7))),
            (T['aire'], T['torre'], lambda k: encuadrar(cam, (.4, lerp(-6.4, -4.8, k), .55), (0, lerp(4, 9, k), lerp(1.3, 2.5, k)), lens=34, fstop=4, foco=(ya().x, min(ya().y, 14), 1.5))),
            (T['torre'], T['pista'], lambda k: grua(cam, k, (1.1, -3.6, zt + .25), (2.0, -2.5, zt + .55), (3.95, 2.6, zt + .42), (3.95, 2.6, zt + .55), lens=44, fstop=2.8, foco=(4, 1.7, zt + .4))),
            (T['pista'], T['apaga'], lambda k: grua(cam, k, (2.5, -17.4, 6.4), (1.2, -16.4, 5.7), (-.5, -5.0, .4), (-.2, -3.5, .8), lens=31, fstop=5.6, foco=(0, -7, .5))),
            (T['apaga'], T['apaga'] + .95, lambda k: dolly(cam, k, (1.9, -2.4, zt + .5), (2.0, -2.2, zt + .5), (3.95, 2.6, zt + .5), lens=44, fstop=2.8, foco=(4, 1.7, zt + .4))),
            (T['apaga'] + .95, T['tres'], lambda k: dolly(cam, k, (.5, -15.2, 1.5), (.4, -14.8, 1.45), (0, 2, 1.6), lens=30, fstop=5.6, foco=(0, -4, .5))),
            (T['tres'], T['falta'], lambda k: grua(cam, k, (1.0, -11.2, 4.3), (.5, -10.2, 3.7), (0, -4.6, .35), (0, -4.6, .45), lens=33, fstop=3.2, foco=(0, -4.9, .7))),
            (T['falta'], T['vuelve'], lambda k: cenital(cam, (0, -5.6, .5), lerp(6.95, 6.6, eio(k)), giro=lerp(-6, 4, k), lens=25, fstop=8)),
            (T['vuelve'], T['vuelve'] + 3.0, lambda k: grua(cam, k, (2.0, -17.2, 5.0), (1.4, -16.6, 4.4), (.2, -5.0, .8), (.1, -5.2, .7), lens=31, fstop=5.6, foco=(0, -7, .5))),
            (T['vuelve'] + 3.0, T['dur'], lambda k: grua(cam, eout(k), (1.1, -15.6, 1.5), (1.0, -14.9, 2.5), (.2, -2, 1.2), (.6, 6, 2.5), lens=31, fstop=4.5, foco=(0, -4, 1))),
        ]


if __name__ == '__main__':
    args = args_render(TOTAL, os.path.join(ROOT, 'public/estudio/torre/frames'))
    M = Mundo()
    setup_render(M.sc, args.w, args.h, args.samples)
    os.makedirs(args.out, exist_ok=True)
    for f in cuadros(args):
        p = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(p) and not args.force:
            continue
        M.pose(f)
        M.sc.render.filepath = p
        bpy.ops.render.render(write_still=True, scene=M.sc.name)
        print('cuadro', f, flush=True)
