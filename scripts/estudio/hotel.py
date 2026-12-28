"""«La habitación 12» — un hotel de casa de muñecas y dos valijas que van a la misma puerta. Lenguaje: miniatura-3d.

  python3 scripts/estudio/hotel_tex.py
  /opt/bpyenv/bin/python scripts/estudio/hotel.py --out public/estudio/hotel/frames      (o render/hotel.json en Actions)

La maqueta mide 6,4 × 1,9 × 6 y está abierta hacia -Y: abajo la recepción, arriba el pasillo de las habitaciones 10, 12 y 14.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, move_loose_objects, clamp, lerp, eio, eout, eback, p01, smooth, srgb, link, nueva_escena, ROOT
from mathutils import Vector
from raul import malla, torno

Q = json.load(open(os.path.join(ROOT, 'src/estudio/hotel/tiempos.json')))['render']                # tiempos de la toma; el video la estira con «mapa»
TEX = os.path.join(ROOT, 'public/estudio/hotel/tex')
FPS, PI = 24, math.pi
TOTAL = round(Q['dur'] * FPS)
W, D, H1, Z2, H2 = 6.4, 1.9, 2.8, 3.0, 2.6
PX = {'10': -2.05, '12': 0.0, '14': 2.05}


class Mundo:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = nueva_escena('hotel')
        self.r = random.Random(4)
        self.cam, _ = camara(sc)
        self.nogal = madera('nogal', '#6B3F25', '#5A331D', 5, .35)
        self.roble = madera('roble', '#B98350', '#AC7644', 5, .4)
        self.laton = metal('laton', '#D3A24C', .22)
        self.crema = noise_rough(principled('crema', '#F3E9D6', rough=.55, coat=.2), .5, .1, 30)
        self.verde = noise_rough(principled('verde', '#1E4A3C', rough=.4, coat=.4), .4, .1, 20)
        self.negro = principled('baquelita', '#17181B', rough=.18, coat=.8)
        self.rojo = noise_rough(principled('rojo', '#B8332A', rough=.45, coat=.3), .45, .1, 20)
        self.casa()
        self.pasillo()
        self.recepcion()
        self.tableros()
        self.A = self.valija_cuero()
        self.B = self.valija_rigida()
        self.luces()
        move_loose_objects(sc)

    def im(self, n, rep=None, rough=.7, emit=0.0):
        m = image_mat('im_' + n, f'{TEX}/{n}.png', rough=rough, emit=emit)[0]
        for n in m.node_tree.nodes:
            if n.type == 'TEX_IMAGE':
                n.extension = 'REPEAT'
        return m

    def vacio(self, loc=(0, 0, 0), padre=None):
        e = link(self.sc, bpy.data.objects.new('e', None))
        e.location, e.parent = loc, padre
        return e

    def caja(self, s, l, m, b=.01, p=None):
        o = box(self.sc, 'c', s, l, m, bevel=b, seg=2)
        o.parent = p
        return o

    def cartel(self, n, w, h, loc, p=None, rot=(PI / 2, 0, 0), **k):
        o = plano_foto('pl', self.im(n, **k), w, h, loc, rot)
        o.parent = p
        return o

    # ------------------------------------------------------------------ la casa
    def casa(self):
        c, n = self.caja, self.nogal
        for x in (-W / 2 - .07, W / 2 + .07):
            c((.14, D + .16, Z2 + H2 + .1), (x, D / 2, (Z2 + H2 + .1) / 2), n, .015)
        c((W + .5, D + .4, .16), (0, D / 2, -.08), n, .03)
        c((W, D, .20), (0, D / 2, H1 + .10), n, .01)
        c((W + .16, .05, .24), (0, -.05, H1 + .10), self.crema, .015)
        c((W + .5, D + .3, .16), (0, D / 2, Z2 + H2 + .16), n, .03)
        c((W + .36, .06, .14), (0, -.10, Z2 + H2 + .02), self.crema, .015)
        for i in range(26):                                  # dentículos de la cornisa
            c((.11, .05, .09), (-W / 2 + .05 + i * (W - .1) / 25, -.14, Z2 + H2 + .02), self.crema, .008)
        c((W, .08, H1), (0, D + .04, H1 / 2), n, 0)
        for z, h in ((0, H1), (Z2, H2)):                     # empapelado en paños
            for k in range(4):
                a = 1.6
                vs = [(-W / 2 + k * a, D - .002, z), (-W / 2 + (k + 1) * a, D - .002, z), (-W / 2 + (k + 1) * a, D - .002, z + h), (-W / 2 + k * a, D - .002, z + h)]
                if z:
                    continue
                malla(self.sc, 'papel', vs, [(0, 1, 2, 3)], self.im('papel1'), False, [(0, 0), (1, 0), (1, 1), (0, 1)])
            for x, s in ((-W / 2 + .001, 1), (W / 2 - .001, -1)):
                vs = [(x, D, z), (x, 0, z), (x, 0, z + h), (x, D, z + h)]
                malla(self.sc, 'papel', vs if s < 0 else vs[::-1], [(0, 1, 2, 3)], self.im('papel1' if not z else 'papel2'), False, [(0, 0), (1, 0), (1, 1), (0, 1)])
        # letrero del techo
        t = text_obj('hotel', 'HOTEL', .95, .07, emisivo('letras', '#FFD9A0', 2.6), font=f'{TEX}/caprasimo.ttf')
        if t.name not in self.sc.collection.objects:
            link(self.sc, t)
        t.location, t.rotation_euler = (0, .25, Z2 + H2 + .70), (PI / 2, 0, 0)
        for x in (-1.5, -.5, .5, 1.5):
            cyl('pie', .018, .5, (x, .35, Z2 + H2 + .45), self.laton, 12)
        c((3.9, .04, .04), (0, .35, Z2 + H2 + .66), self.laton, .006)
        # mesa y pared de la habitación donde está la maqueta
        me = madera('mesa', '#7A4C2C', '#693F24', 1.6, .3)
        c((26, 14, .3), (0, 0, -.32), me, .02)
        c((40, .2, 26), (0, 7.5, 8), yeso('fondo', '#5E2E28', 8, .15), 0)

    def puerta(self, n, x):
        """Vano real: marco, hoja con bisagra, número y una habitación tibia detrás."""
        c = self.caja
        y = D
        for s in (-1, 1):
            c((.09, .10, 2.12), (x + s * .52, y - .02, Z2 + 1.06), self.crema, .012)
        c((1.20, .13, .12), (x, y - .03, Z2 + 2.16), self.crema, .012)
        e = self.vacio((x - .47, y - .01, Z2))
        c((.94, .05, 2.08), (.47, 0, 1.05), self.roble, .01, e)
        for z, h in ((.52, .62), (1.38, .74)):
            for s in (-1, 1):
                c((.33, .02, h), (.47 + s * .205, -.028, z), self.nogal, .02, e)
                c((.25, .03, h - .08), (.47 + s * .205, -.030, z), self.roble, .02, e)
        q = self.cartel('n' + n, .22, .28, (.47, -.052, 1.90), e, rough=.35)
        q.modifiers.new('s', 'SOLIDIFY').thickness = .01
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.042, location=(.85, -.075, .98))
        o = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        o.data.materials.append(self.laton)
        o.parent = e
        # habitación
        ca = noise_rough(principled('cuarto' + n, '#E9B98A', rough=.8), .8, .1, 9)
        for s, l in (((1.5, .05, 2.4), (x, y + 1.5, Z2 + 1.2)), ((.05, 1.5, 2.4), (x - .75, y + .75, Z2 + 1.2)), ((.05, 1.5, 2.4), (x + .75, y + .75, Z2 + 1.2)), ((1.5, 1.5, .05), (x, y + .75, Z2 + 2.4)), ((1.5, 1.5, .04), (x, y + .75, Z2 - .0))):
            c(s, l, ca, 0)
        c((1.1, .8, .34), (x + .1, y + 1.0, Z2 + .30), self.crema, .08)
        c((1.1, .5, .10), (x + .1, y + .85, Z2 + .48), self.rojo, .05)
        c((.7, .22, .16), (x + .1, y + 1.28, Z2 + .52), self.crema, .06)
        l, o = area(self.sc, 'l' + n, .5, 0, '#FFB765', (x, y + .7, Z2 + 2.3), (x, y + .6, Z2))
        return {'hoja': e, 'luz': l}

    def pasillo(self):
        c = self.caja
        # pared del fondo con vanos: paños entre puertas
        xs = [-W / 2] + [v for x in PX.values() for v in (x - .5, x + .5)] + [W / 2]
        for i in range(0, len(xs), 2):
            a, b = xs[i], xs[i + 1]
            u0, u1 = a / 1.6, b / 1.6
            malla(self.sc, 'papel', [(a, D, Z2), (b, D, Z2), (b, D, Z2 + H2), (a, D, Z2 + H2)], [(0, 1, 2, 3)], self.im('papel2'), False, [(u0, 0), (u1, 0), (u1, 1), (u0, 1)])
        for x in PX.values():
            malla(self.sc, 'papel', [(x - .5, D, Z2 + 2.1), (x + .5, D, Z2 + 2.1), (x + .5, D, Z2 + H2), (x - .5, D, Z2 + H2)], [(0, 1, 2, 3)], self.im('papel2'), False, [(x / 1.6, .8), ((x + 1) / 1.6, .8), ((x + 1) / 1.6, 1), (x / 1.6, 1)])
        for i in range(0, len(xs), 2):                       # boiserie
            a, b = xs[i], xs[i + 1]
            c((b - a - .06, .04, .72), ((a + b) / 2, D - .02, Z2 + .36), self.nogal, .008)
            c((b - a - .06, .06, .05), ((a + b) / 2, D - .03, Z2 + .74), self.laton, .008)
        c((W, D, .03), (0, D / 2, Z2 + .012), self.roble, 0)
        malla(self.sc, 'alf', [(-W / 2, .30, Z2 + .04), (W / 2, .30, Z2 + .04), (W / 2, 1.50, Z2 + .04), (-W / 2, 1.50, Z2 + .04)], [(0, 1, 2, 3)], self.im('alfombra', rough=.95), False, [(0, 0), (1.55, 0), (1.55, 1), (0, 1)])
        self.P = {n: self.puerta(n, x) for n, x in PX.items()}
        pa = principled('pantalla', '#FFE2B0', rough=.7, emit='#FFC67A', emit_str=2.2)
        for x in (-1.02, 1.02, -3.0, 3.0):                   # apliques
            torno(self.sc, 'aplique', [(.075, 0), (.11, .20), (.105, .20), (.07, .0)], pa, 32).location = (x, D - .16, Z2 + 1.62)
            cyl('brazo', .014, .16, (x, D - .08, Z2 + 1.60), self.laton, 12, rot=(PI / 2, 0, 0))
            torno(self.sc, 'base', [(0, -.05), (.05, -.05), (.055, 0), (.05, .05), (0, .05)], self.laton, 24).location = (x, D - .16, Z2 + 1.58)
            pl = bpy.data.lights.new('ap', 'POINT')
            pl.energy, pl.color, pl.shadow_soft_size = 16, srgb('#FFB765')[:3], .07
            link(self.sc, bpy.data.objects.new('ap', pl)).location = (x, D - .22, Z2 + 1.92)
        self.planta(-2.95, .5, Z2)

    def planta(self, x, y, z):
        torno(self.sc, 'maceta', [(0, 0), (.13, 0), (.17, .28), (.185, .28), (.185, .32), (.15, .32), (.14, .27), (0, .27)], self.laton, 40).location = (x, y, z + .03)
        m = noise_rough(principled('hoja', '#3E7D4C', rough=.4, coat=.2), .4, .1, 9)
        for i in range(34):
            g, h, e = self.r.uniform(0, 6.28), self.r.uniform(.35, .85), self.r.uniform(.2, .55)
            c, s = math.cos(g), math.sin(g)
            c1 = (x + c * e * .45, y + s * e * .45, z + .3 + h * .7)
            c2 = (x + c * e, y + s * e, z + .3 + h * .72)
            w = .035
            malla(self.sc, 'h', [(x, y, z + .3), (c1[0] - s * w, c1[1] + c * w, c1[2]), c2, (c1[0] + s * w, c1[1] - c * w, c1[2])], [(0, 1, 2, 3)], m)

    # ------------------------------------------------------------------ recepción
    def recepcion(self):
        c = self.caja
        ma = [noise_rough(principled(f'baldosa{i}', k, rough=.25, coat=.4), .3, .1, 9) for i, k in enumerate(('#EFE4CF', '#2B2724'))]
        s = W / 16
        for i in range(16):
            for j in range(5):
                c((s - .008, s - .008, .03), (-W / 2 + (i + .5) * s, (j + .5) * s - .03, .005), ma[(i + j) % 2], .004)
        c((W, .05, .62), (0, D - .03, .31), self.nogal, .008)
        c((W, .07, .05), (0, D - .04, .64), self.laton, .008)
        # mostrador
        c((3.3, .62, 1.0), (0, .72, .52), self.nogal, .02)
        for i in range(6):
            c((.42, .03, .66), (-1.32 + i * .528, .40, .52), self.roble, .02)
            c((.32, .03, .56), (-1.32 + i * .528, .39, .52), self.nogal, .02)
        c((3.5, .80, .07), (0, .72, 1.055), noise_rough(principled('marmol', '#EDE6DA', rough=.15, coat=.6), .15, .08, 6), .02)
        c((3.36, .02, .04), (0, .395, .10), self.laton, .006)
        # campanita
        torno(self.sc, 'camp', [(0, .13), (.02, .13), (.02, .11), (.07, .09), (.105, .04), (.11, .025), (.12, .02), (.12, 0), (0, 0)], self.laton, 48).location = (.10, .52, 1.09)
        # teléfono de disco
        t = self.tel = self.vacio((-1.05, .62, 1.09))
        cu = malla(self.sc, 'cuerpo', [(-.26, -.20, 0), (.26, -.20, 0), (.26, .18, 0), (-.26, .18, 0), (-.13, -.02, .24), (.13, -.02, .24), (.13, .14, .24), (-.13, .14, .24)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], self.negro)
        b = cu.modifiers.new('b', 'BEVEL')
        b.width, b.segments = .035, 5
        cu.parent = t
        di = self.vacio((0, -.135, .125), t)
        di.rotation_euler = (math.radians(53), 0, 0)
        torno(self.sc, 'disco', [(0, .02), (.045, .02), (.05, .012), (.115, .012), (.12, 0), (0, 0)], self.crema, 48).parent = di
        for k in range(10):
            a = 2 * PI * k / 12 + .5
            cyl('ag', .014, .006, (math.cos(a) * .083, math.sin(a) * .083, .014), self.negro, 16).parent = di
        tu = self.tubo_tel = self.vacio((0, .06, .30), t)
        c((.44, .07, .05), (0, 0, .03), self.negro, .022, tu)
        for x in (-.22, .22):
            q = torno(self.sc, 'oreja', [(0, .03), (.05, .03), (.075, -.01), (.078, -.05), (0, -.05)], self.negro, 32)
            q.location, q.parent = (x, 0, .02), tu
        # computadora
        e = self.vacio((1.08, .70, 1.09))
        e.rotation_euler = (0, 0, -.16)
        c((.80, .05, .54), (0, 0, .42), self.crema, .03, e)
        self.pc = self.cartel('pc', .70, .45, (0, -.030, .42), e, emit=1.0, rough=.2)
        self.pc0 = c((.70, .004, .45), (0, -.0275, .42), self.negro, 0, e)
        c((.08, .05, .18), (0, .03, .08), self.crema, .01, e)
        c((.34, .22, .025), (0, .02, .012), self.crema, .012, e)
        # nota del teléfono
        self.nota = self.cartel('nota', .34, .21, (-.52, .47, 1.20), None, (math.radians(68), 0, .08), rough=.9)
        self.nota.modifiers.new('s', 'SOLIDIFY').thickness = .004
        # tablero de llaves
        c((1.9, .06, 1.15), (0, D - .05, 1.78), self.roble, .02)
        c((1.76, .03, 1.02), (0, D - .075, 1.78), self.verde, .02)
        self.llave = None
        for i in range(5):
            for j in range(3):
                x, z = -.68 + i * .34, 2.12 - j * .33
                cyl('gancho', .010, .06, (x, D - .12, z), self.laton, 12, rot=(PI / 2, 0, 0))
                k = self.vacio((x, D - .14, z))
                bpy.ops.mesh.primitive_torus_add(major_radius=.032, minor_radius=.007, location=(0, 0, -.035), rotation=(PI / 2, 0, 0))
                o = bpy.context.active_object
                o.data.materials.append(self.laton)
                o.parent = k
                c((.012, .008, .10), (0, 0, -.115), self.laton, .003, k)
                c((.03, .008, .025), (.014, 0, -.150), self.laton, .003, k)
                f = cyl('ficha', .042, .010, (.034, -.012, -.10), self.rojo if (i, j) == (2, 1) else self.crema, 24, .003, (PI / 2, 0, 0))
                f.parent = k
        # lámpara de pie, sillón y planta
        self.planta(-2.75, .6, 0)
        x = 2.55
        for s, l, b in (((.82, .72, .24), (x, .85, .32), .08), ((.82, .20, .80), (x, 1.22, .62), .09), ((.18, .72, .52), (x - .42, .85, .42), .08), ((.18, .72, .52), (x + .42, .85, .42), .08), ((.60, .56, .16), (x, .80, .48), .07)):
            c(s, l, self.rojo, b)
        for a in (-.32, .32):
            for y in (.55, 1.15):
                cyl('pata', .03, .20, (x + a, y, .10), self.nogal, 16, .006)
        cyl('pie', .018, 1.75, (-2.0, 1.45, .90), self.laton, 16)
        torno(self.sc, 'pieb', [(0, .05), (.03, .05), (.16, .02), (.17, 0), (0, 0)], self.laton, 40).location = (-2.0, 1.45, .02)
        torno(self.sc, 'pant', [(.13, .32), (.24, 0), (.235, 0), (.125, .32)], principled('pant', '#FFE2B0', rough=.7, emit='#FFC67A', emit_str=1.6), 48).location = (-2.0, 1.45, 1.70)

    def tableros(self):
        """Tres canales que bajan colgados delante de la recepción y se dan vuelta juntos."""
        self.tab = []
        for k, n in enumerate(('tel', 'web', 'por')):
            e = self.vacio((0, -.55, 0))
            c = self.caja((1.94, .05, 1.40), (0, 0, 0), self.nogal, .03, e)
            self.cartel(n + '0', 1.80, 1.26, (0, -.030, 0), e, rough=.6)
            self.cartel(n + '1', 1.80, 1.26, (0, .030, 0), e, (PI / 2, 0, PI), rough=.6)
            h = [cyl('cuerda', .012, 9, (s * .8, -.55, 0), self.laton, 8) for s in (-1, 1)]
            self.tab.append((e, h))

    # ------------------------------------------------------------------ valijas (frente a -Y, base en z = 0, avanzan en x)
    def ruedas(self, e, xs, r=.055):
        rs = []
        for x in xs:
            for y in (-.12, .12):
                o = cyl('rueda', r, .05, (x, y, r), self.negro, 28, .012, (PI / 2, 0, 0))
                o.parent = e
                c = cyl('eje', r * .5, .054, (x, y, r), self.laton, 20, .004, (PI / 2, 0, 0))
                c.parent = e
                rs.append(o)
        return rs

    def valija_cuero(self):
        e = self.vacio()
        cu = noise_rough(principled('cuero', '#A4602F', rough=.42, coat=.25), .42, .2, 22, .25)
        os_ = noise_rough(principled('cuero2', '#5E3218', rough=.4, coat=.3), .4, .15, 26, .25)
        c = self.caja
        c((.98, .36, .66), (0, 0, .44), cu, .05, e)
        c((1.0, .012, .67), (0, 0, .44), os_, .004, e)
        for x in (-.28, .28):                                 # correas con hebilla
            c((.085, .385, .69), (x, 0, .44), os_, .012, e)
            c((.12, .02, .10), (x, -.20, .52), self.laton, .008, e)
            c((.07, .024, .055), (x, -.203, .52), os_, .004, e)
        for x in (-.47, .47):
            for z in (.13, .75):
                for y in (-.16, .16):
                    c((.10, .08, .10), (x, y, z), os_, .03, e)
        tubo(self.sc, 'manija', [(-.13, 0, .77), (-.11, 0, .86), (.11, 0, .86), (.13, 0, .77)], .022, os_).parent = e
        self.cartel('cal_salta', .23, .16, (.02, -.186, .57), e, (PI / 2, .12, 0), rough=.5)
        self.cartel('cal_mar', .23, .16, (-.01, -.187, .30), e, (PI / 2, -.10, 0), rough=.5)
        return e, self.ruedas(e, (-.36, .36))

    def valija_rigida(self):
        e = self.vacio()
        am = noise_rough(principled('policarbonato', '#F2B62B', rough=.22, coat=.7), .22, .06, 30)
        c = self.caja
        c((.62, .34, .92), (0, 0, .57), am, .075, e)
        for i in range(6):                                    # nervaduras
            c((.045, .375, .80), (-.235 + i * .094, 0, .57), am, .02, e)
        c((.635, .02, .935), (0, 0, .57), self.negro, .004, e)
        for x in (-.13, .13):
            c((.024, .024, .42), (x, .10, 1.20), self.laton, .006, e)
        c((.32, .045, .045), (0, .10, 1.42), self.negro, .018, e)
        self.cartel('cal_sur', .22, .154, (.03, -.1895, .76), e, (PI / 2, -.14, 0), rough=.5)
        return e, self.ruedas(e, (-.22, .22), .06)

    def luces(self):
        sc = self.sc
        cielo_color(sc, '#3A2A3C', .35)
        area(sc, 'ventana', 3.4, 620, '#FFE0B2', (-6.5, -7, 8.5), (0, .6, 3), sy=4, spread=80)
        area(sc, 'relleno', 6, 130, '#BFD0FF', (7, -8, 4), (0, .5, 3))
        for z, e in ((H1 - .06, 34), (Z2 + H2 - .06, 26)):
            for x in (-1.6, 1.6):
                area(sc, 'techo', 1.6, e, '#FFD29A', (x, .8, z), (x, .9, 0), sy=.8)
        practica(sc, 'pared', (3.5, 3.5, 9), (2, 7.4, 6), 500, '#FF9E5A', 90)

    # ------------------------------------------------------------------ película
    def rodar(self, v, x, y=.85, z=None, giro=0.0, inclina=0.0, salto=0.0):
        e, rs = v
        e.location = (x, y, (Z2 + .045 if z is None else z) + salto)
        e.rotation_euler = (0, inclina, giro)
        for o in rs:
            o.rotation_euler = (PI / 2, 0, 0)
            o.rotation_euler.rotate_axis('Z', x / .055)

    def pose(self, f):
        t, T = f / FPS, Q
        self.sc.frame_set(f)
        A, B = self.A, self.B
        bam = T['choque'] + .55
        abre12 = abre14 = 0
        if t < T['rebobina']:
            # las dos llegan desde los extremos y chocan frente a la 12
            k = clamp((t + .3) / (bam + .3))
            k = .62 * k + .38 * k ** 3
            u = max(0, t - bam)
            reb = .16 * math.sin(min(PI, u * 7)) * math.exp(-u * 2)
            tr = .012 * abs(math.sin(t * 17)) * (u == 0)
            ti = .05 * math.sin(t * 9) * (u == 0)
            self.rodar(A, lerp(-2.85, -.50, k) - reb, inclina=ti + .10 - (.32 * math.exp(-u * 3.5) * math.cos(u * 11) if u else 0), salto=tr)
            self.rodar(B, lerp(2.85, .33, k) + reb, inclina=-ti - .08 + (.36 * math.exp(-u * 3.2) * math.cos(u * 10) if u else 0), salto=tr * .8)
        else:
            # con un solo calendario: la de cuero entra en la 12, la amarilla llega, gira y va a la 14
            d = t - T['dobla']
            abre12 = eio(p01(d, -.6, .7))
            a = eio(p01(d, -1.5, 1.4))
            self.rodar(A, lerp(-2.6, 0, a), y=lerp(.85, 2.35, eio(p01(d, .1, 1.0))), giro=PI / 2 * eio(p01(d, -.1, .5)), inclina=.05 * math.sin(t * 9) * (0 < a < 1))
            cierra = eio(p01(d, 1.15, .5))
            abre12 *= 1 - cierra
            b = eio(p01(d, -.2, 1.3))
            v = eio(p01(d, 1.55, 1.1))
            xb = lerp(2.9, .95, b)
            xb = lerp(xb, PX['14'], v)
            abre14 = eio(p01(d, 1.9, .7))
            self.rodar(B, xb, y=lerp(.80, 2.35, eio(p01(d, 2.7, 1.0))), giro=PI * eio(p01(d, 1.15, .5)) - PI / 2 * eio(p01(d, 2.55, .4)), inclina=-.05 * math.sin(t * 9) * (0 < b < 1 or 0 < v < 1) + .16 * math.sin(PI * p01(d, 1.05, .35)))
            abre14 *= 1 - .75 * eio(p01(d, 3.6, .5))
        for n, k in (('10', 0), ('12', abre12), ('14', abre14)):
            p = self.P[n]
            p['hoja'].rotation_euler = (0, 0, 1.75 * k)
            p['luz'].energy = 40 * min(1, k * 4) if n != '10' else 0
        # teléfono y computadora
        s = t - T['general'] - .7
        suena = 0 < s < 1.1
        self.tel.rotation_euler = (0, .035 * math.sin(t * 75) * suena, 0)
        self.tubo_tel.location.z = .30 + .035 * abs(math.sin(t * 40)) * suena
        self.nota.hide_render = not (T['general'] + 1.9 < t)
        pc = t > T['general'] + 2.4
        self.pc.hide_render, self.pc0.hide_render = not pc, pc
        # tableros
        c0 = T['calendario']
        baja = eout(p01(t, c0 - .1, .7), 4) * (1 - eio(p01(t, T['dobla'] - 1.0, .55)))
        for i, (e, h) in enumerate(self.tab):
            z = 4.55 - i * 1.52
            zz = lerp(z + 8, z, baja)
            gira = eio(p01(t, c0 + 1.35 + i * .07, .55))
            e.location, e.rotation_euler = (0, -.75, zz), (0, .02 * math.sin(t * 2 + i), PI * gira)
            for q in h:
                q.location.z, q.location.y = zz + 4.5, -.75
                q.hide_render = i > 0 or baja < .01
            for q in e.children_recursive:
                q.hide_render = baja < .01
        cam = self.cam
        for a, b, fn in self.planos():
            if a <= t < b or (t >= b and b >= T['dur']):
                fn((t - a) / (b - a))
                break

    def planos(self):
        T, cam = Q, self.cam
        z = Z2
        return [
            (0, 1.3, lambda k: dolly(cam, k, (-3.1, -1.15, z + .42), (-2.7, -1.35, z + .45), (-1.6, .85, z + .52), lens=30, fstop=2.8, foco=(-2.2, .7, z + .4))),
            (1.3, T['general'], lambda k: dolly(cam, k, (3.0, -1.7, z + .62), (2.55, -1.8, z + .60), (1.5, .85, z + .72), lens=30, fstop=2.8, foco=(2.0, .7, z + .5))),
            (T['general'], T['general'] + 1.8, lambda k: dolly(cam, k, (-1.5, -2.6, 1.75), (-1.35, -1.9, 1.62), (-.85, .62, 1.30), lens=42, fstop=2.4, foco=(-1.0, .5, 1.25))),
            (T['general'] + 1.8, T['mostrador'], lambda k: dolly(cam, k, (1.7, -2.4, 1.85), (1.45, -1.9, 1.75), (.95, .66, 1.45), lens=42, fstop=2.4, foco=(1.05, .6, 1.5))),
            (T['mostrador'], T['choque'], lambda k: dolly(cam, k, (.6, -17.5, 3.9), (.2, -15.2, 3.7), (0, .8, 3.35), lens=50, fstop=4, foco=(0, .3, 4))),
            (T['choque'], T['rebobina'], lambda k: dolly(cam, k, (0, -3.3, z + .75), (0, -2.8, z + .72), (0, .9, z + .92), lens=30, fstop=2.8, foco=(0, .7, z + .6))),
            (T['rebobina'], T['calendario'], lambda k: dolly(cam, k, (0, -12, 3.6), (0, -14.0, 3.4), (0, 0, 3.2), lens=50, fstop=4, foco=(0, -.7, 3))),
            (T['calendario'], T['dobla'] - 1.0, lambda k: dolly(cam, k, (-.7, -10.6, 3.3), (.45, -9.0, 3.1), (0, -.6, 3.05), lens=50, fstop=4, foco=(0, -.8, 3))),
            (T['dobla'] - 1.0, T['dobla'] + .75, lambda k: grua(cam, k, (-1.9, -3.3, z + 1.0), (-.6, -3.4, z + 1.0), (-.9, .9, z + 1.08), (.15, 1.0, z + 1.16), lens=34, fstop=2.8, foco=(-.3, .9, z + .6))),
            (T['dobla'] + .75, T['cierre'], lambda k: grua(cam, k, (.6, -3.3, z + 1.0), (1.7, -3.3, z + 1.0), (.9, .9, z + 1.12), (1.95, 1.2, z + 1.18), lens=34, fstop=2.8, foco=(1.3, .9, z + .6))),
            (T['cierre'], T['dur'], lambda k: dolly(cam, eout(k), (-.7, -14.6, 3.6), (0, -17.0, 3.9), (0, .6, 3.55), lens=50, fstop=4, foco=(0, .3, 3.5))),
        ]


if __name__ == '__main__':
    args = args_render(TOTAL, os.path.join(ROOT, 'public/estudio/hotel/frames'))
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
