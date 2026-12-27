"""«Lo sabe Raúl» — el mismo tornillo buscado en dos ferreterías, vistas desde arriba como maquetas abiertas. Un ovillo rojo marca cada recorrido.

  python3 scripts/estudio/raul_tex.py
  /opt/bpyenv/bin/python scripts/estudio/raul.py --out public/estudio/raul/frames     (o render/raul.json en Actions)

1 unidad = 1 m. Cada local mide 5,4 × 4,6; el de arriba (el de Raúl) está corrido DY hacia el fondo. Concepto: src/estudio/raul/CONCEPTO.md.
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
from mathutils import Euler, Matrix, Quaternion, Vector

Q = json.load(open(os.path.join(ROOT, 'src/estudio/raul/tiempos.json')))
TEX = os.path.join(ROOT, 'public/estudio/raul/tex')
FPS, PI = 24, math.pi
TOTAL = round(Q['dur'] * FPS)
DY = 6.6
AN, PR = 5.4, 4.6
CW, CH, CD = .30, .27, .42            # frente de cada cajón
rr = random.Random(11)


def malla(sc, nombre, vs, fs, mat, suave=True, uv=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [suave] * len(fs))
    if uv:
        c = me.uv_layers.new()
        for l in me.loops:
            c.data[l.index].uv = uv[l.vertex_index]
    for m in (mat if isinstance(mat, list) else [mat]):
        me.materials.append(m)
    return link(sc, bpy.data.objects.new(nombre, me))


def copia(sc, ob, loc=(0, 0, 0), rot=(0, 0, 0), esc=1.0, padre=None):
    c = link(sc, bpy.data.objects.new(ob.name, ob.data))
    for m in ob.modifiers:
        n = c.modifiers.new(m.name, m.type)
        for k in ('width', 'segments', 'limit_method', 'thickness', 'offset'):
            if hasattr(m, k):
                setattr(n, k, getattr(m, k))
    c.location, c.rotation_euler = loc, rot
    c.scale = (esc,) * 3
    c.parent = padre
    return c


def torno(sc, nombre, perfil, mat, n=40, uv_z=None):
    """Sólido de revolución: perfil [(r, z)]. uv_z: (z0, z1) para envolver una etiqueta."""
    vs = [(r * math.cos(2 * PI * a / n), r * math.sin(2 * PI * a / n), z) for r, z in perfil for a in range(n + 1)]
    fs = [(i * (n + 1) + a, i * (n + 1) + a + 1, (i + 1) * (n + 1) + a + 1, (i + 1) * (n + 1) + a) for i in range(len(perfil) - 1) for a in range(n)]
    uv = [(a / n, (z - uv_z[0]) / (uv_z[1] - uv_z[0])) for r, z in perfil for a in range(n + 1)] if uv_z else None
    ob = malla(sc, nombre, vs, fs, mat, uv=uv)
    ob.data.update()
    m = ob.modifiers.new('ang', 'EDGE_SPLIT')
    m.split_angle = math.radians(35)
    return ob


def tornillo(sc, mat, largo=1.0, r=.11, paso=.085, allen=True):
    """Tornillo allen con rosca helicoidal de verdad. Parado sobre la cabeza no: la cabeza queda arriba (z = largo)."""
    n, k = 36, 9
    nz = int(largo / paso * k)
    vs, fs = [], []
    for i in range(nz + 1):
        z = largo * i / nz
        for a in range(n):
            fase = ((z / paso) - a / n) % 1.0
            d = abs(fase - .5) * 2
            liso = smooth((z - largo * .72) / .03)
            punta = min(1, .62 + z / (r * 1.6))
            rad = lerp(r * (.80 + .20 * min(1, d * 1.5)), r * .97, liso) * punta
            vs.append((rad * math.cos(2 * PI * a / n), rad * math.sin(2 * PI * a / n), z))
    for i in range(nz):
        for a in range(n):
            fs.append((i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a))
    fs.append(tuple(reversed(range(n))))
    # cabeza cilíndrica moleteada con hexágono hundido
    R, H, hx = r * 1.72, r * 1.95, r * .92
    b = len(vs)
    anillos = [(R * .93, 0), (R, .012), (R, H * .86), (R * .92, H), (hx * 1.22, H)]
    for q, (rad, z) in enumerate(anillos):
        for a in range(72):
            m = 1 - .022 * (a % 2) if q in (1, 2) else 1
            vs.append((rad * m * math.cos(2 * PI * a / 72), rad * m * math.sin(2 * PI * a / 72), largo + z))
    for q in range(len(anillos) - 1):
        for a in range(72):
            fs.append((b + q * 72 + a, b + q * 72 + (a + 1) % 72, b + (q + 1) * 72 + (a + 1) % 72, b + (q + 1) * 72 + a))
    fs.append(tuple(b + a for a in reversed(range(72))))

    def hexr(a):
        t = (a % 60) - 30
        return hx * math.cos(math.radians(30)) / math.cos(math.radians(t))
    e = len(vs)
    for z in (H, H * .35):
        for a in range(72):
            q = hexr(a * 5)
            vs.append((q * math.cos(2 * PI * a / 72), q * math.sin(2 * PI * a / 72), largo + z))
    u = b + 4 * 72
    for a in range(72):
        fs.append((u + a, u + (a + 1) % 72, e + (a + 1) % 72, e + a))
        fs.append((e + a, e + (a + 1) % 72, e + 72 + (a + 1) % 72, e + 72 + a))
    fs.append(tuple(e + 72 + a for a in range(72)))
    ob = malla(sc, 'tornillo', vs, fs, mat)
    ob.modifiers.new('ang', 'EDGE_SPLIT').split_angle = math.radians(38)
    return ob


class Mueble:
    """Cajonera de ferretería: cuerpo de madera, cajones con tirador y portaetiqueta. Frente hacia -Y; origen al centro del frente, en el piso."""
    def __init__(self, M, cols, filas, etiqueta, x, y, giro=0, z0=.12, cuerpo=None, frente=None):
        sc = M.sc
        self.cols, self.filas = cols, filas
        self.root = link(sc, bpy.data.objects.new('mueble', None))
        self.root.location, self.root.rotation_euler = (x, y, 0), (0, 0, giro)
        W, H = cols * CW, filas * CH
        self.W, self.H, self.z0 = W, H, z0
        cu, fr = cuerpo or M.mad, frente or M.mad2
        g = .025
        for s, l in (((W + 2 * g, .02, H + .04), (0, CD, z0 + H / 2)), ((g, CD, H + g), (-W / 2 - g / 2, CD / 2, z0 + H / 2)), ((g, CD, H + g), (W / 2 + g / 2, CD / 2, z0 + H / 2)),
                     ((W + .1, CD + .05, .035), (0, CD / 2 - .01, z0 + H + .03)), ((W + .04, CD - .03, z0), (0, CD / 2 + .02, z0 / 2))):
            box(sc, 'cuerpo', s, l, cu, bevel=.006, seg=2).parent = self.root
        for i in range(filas + 1):
            box(sc, 'trav', (W, CD - .03, .012), (0, CD / 2 + .01, z0 + i * CH), cu, bevel=.002, seg=1).parent = self.root
        for i in range(1, cols):
            box(sc, 'mont', (.012, CD - .03, H), (-W / 2 + i * CW, CD / 2 + .01, z0 + H / 2), cu, bevel=.002, seg=1).parent = self.root
        self.caj = {}
        for f in range(filas):
            for c in range(cols):
                e = link(sc, bpy.data.objects.new('cajon', None))
                e.parent = self.root
                e.location = (-W / 2 + (c + .5) * CW, 0, z0 + (filas - 1 - f + .5) * CH)
                a, b = CW - .022, CH - .022
                box(sc, 'fr', (a, .022, b), (0, -.004, 0), fr, bevel=.005, seg=2).parent = e
                for s, l in (((a - .02, CD - .06, .008), (0, CD / 2, -b / 2 + .02)), ((.009, CD - .06, b * .72), (-a / 2 + .012, CD / 2, -.02)), ((.009, CD - .06, b * .72), (a / 2 - .012, CD / 2, -.02)), ((a - .02, .009, b * .72), (0, CD - .035, -.02))):
                    box(sc, 'caja', s, l, M.pino).parent = e
                t = copia(sc, M.tirador, (0, -.016, -.062), (PI / 2, 0, 0), 1, e)
                t.name = 'tir'
                im = etiqueta(f, c)
                if im:
                    p = copia(sc, M.chapita, (0, -.0165, .045), (PI / 2, 0, 0), 1, e)
                    q = plano_foto('et', M.im(im), .185, .088, (0, -.0222, .045), (PI / 2, 0, M.r.uniform(-.05, .05) if im[0] == 'v' else 0))
                    q.parent = e
                self.caj[f, c] = e

    def abrir(self, f, c, k):
        self.caj[f, c].location.y = -k * (CD - .1)

    def punto(self, f, c, sale=0.0):
        e = self.caj[f, c]
        return self.root.matrix_world @ Vector((e.location.x, -sale, e.location.z))


class Mundo:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = nueva_escena('raul')
        self.r = random.Random(7)
        self.cam, _ = camara(sc)
        self._im = {}
        self.mad = madera('mad', '#84532F', '#6B4125', 9, .42)
        self.mad2 = madera('mad2', '#B98350', '#A06C3E', 11, .4)
        self.pino = madera('pino', '#D9B27C', '#C3965F', 8, .6)
        self.verde = noise_rough(principled('verde', '#1F7A6C', rough=.4, coat=.3), .4, .1, 60)
        self.crema = noise_rough(principled('crema', '#EDE6D6', rough=.5, coat=.2), .5, .1, 60)
        self.acero = metal('acero', '#B9BCC2', .24)
        self.negro = metal('pavonado', '#2A2B30', .32)
        self.laton = metal('laton', '#C99A45', .28)
        self.oxido = noise_rough(principled('oxido', '#7A5A48', rough=.55, metal=.7), .55, .2, 30)
        self.rojo = principled('lana', '#D3281F', rough=.85)
        self.tirador = torno(sc, 'tirador', [(0, 0), (.011, 0), (.009, .014), (.018, .022), (.021, .030), (.016, .037), (0, .039)], self.laton, 20)
        self.chapita = rounded_rect_curve('chapita', .205, .108, .012, extrude=.002, bevel=.002, mat=self.laton)
        link(sc, self.chapita)
        self.tor = tornillo(sc, self.negro)
        self.torA = tornillo(sc, self.acero, largo=.62, r=.09)
        self.moldes()
        self.escondidos = [self.tirador, self.chapita, self.tor, self.torA] + self._moldes
        for o in self.escondidos:
            o.location = (0, 0, -50)
        self.A = self.local(DY, True)
        self.B = self.local(0, False)
        self.caminos()
        self.luces()

    def im(self, n):
        if n not in self._im:
            self._im[n] = image_mat('im_' + n, f'{TEX}/{n}.png', rough=.6)[0]
        return self._im[n]

    # ------------------------------------------------------------------ moldes de mercadería
    def moldes(self):
        sc = self.sc
        self._moldes = []
        g = self._moldes.append
        self.latas = []
        for k in range(5):
            o = torno(sc, 'lata', [(0, .004), (.082, .004), (.088, 0), (.09, .006), (.087, .012), (.087, .178), (.09, .184), (.088, .19), (.080, .19), (.078, .183), (.066, .181), (.064, .187), (0, .188)], [self.im(f'lata{k}'), self.acero], 40, (.012, .178))
            for p in o.data.polygons:
                zc = p.center.z
                p.material_index = 0 if .012 < zc < .178 and math.hypot(p.center.x, p.center.y) > .08 else 1
            self.latas.append(o)
            g(o)
        self.cajas = []
        for k in range(7):
            a, b, c = .17, .13, .11
            vs, uv = [], []
            for q in (((-a, -b, -c), (a, -b, -c), (a, -b, c), (-a, -b, c)), ((a, b, -c), (-a, b, -c), (-a, b, c), (a, b, c)), ((a, -b, -c), (a, b, -c), (a, b, c), (a, -b, c)),
                      ((-a, b, -c), (-a, -b, -c), (-a, -b, c), (-a, b, c)), ((-a, -b, c), (a, -b, c), (a, b, c), (-a, b, c))):
                vs += q
                uv += [(0, 0), (1, 0), (1, 1), (0, 1)]
            o = malla(sc, 'cajac', vs, [tuple(range(i * 4, i * 4 + 4)) for i in range(5)], self.im(f'caja{k}'), False, uv)
            w = o.modifiers.new('w', 'WELD')
            w.merge_threshold = .0005
            m = o.modifiers.new('bv', 'BEVEL')
            m.width, m.segments = .006, 2
            self.cajas.append(o)
            g(o)
        # rollo de manguera / cable: hélice aplastada
        def rollo(col, R, r, vueltas, capas, rough=.4):
            pts = []
            for i in range(vueltas * 24 + 1):
                a = i / 24 * 2 * PI
                c = (i / 24) % capas
                pts.append(((R + r * 1.8 * math.sin(i / 24 * 2.4)) * math.cos(a), (R + r * 1.8 * math.sin(i / 24 * 2.4)) * math.sin(a), r + (i / (vueltas * 24)) * r * 2 * vueltas / capas * .55))
            o = tubo(sc, 'rollo', pts, r, principled('rollo' + col, col, rough=rough, coat=.4), 4)
            g(o)
            return o
        self.rollos = [rollo('#2E8B4A', .2, .016, 11, 3), rollo('#E8A317', .15, .011, 12, 3), rollo('#23242A', .13, .010, 12, 3), rollo('#C6452E', .16, .012, 10, 3), rollo('#C9A673', .17, .017, 9, 3, .9)]
        self.balde = torno(sc, 'balde', [(0, .01), (.105, .01), (.11, 0), (.145, .27), (.155, .272), (.155, .285), (.138, .285), (.108, .02), (0, .02)], metal('zinc', '#A9AFB3', .38), 40)
        g(self.balde)
        self.foco = [torno(sc, 'foco', [(0, .15)] + [(.048 * math.sin(a), .10 - .048 * math.cos(a) * -1) for a in np.linspace(.12, 2.35, 14)] + [(.022, .045)], principled('vidrio_foco', '#FFF3D0', rough=.06, coat=1, emit='#FFE2A0', emit_str=.25), 28),
                     torno(sc, 'casq', [(.022, .046), (.0225, .04), (.020, .036), (.0225, .032), (.020, .028), (.0225, .024), (.020, .020), (.0225, .016), (.016, .010), (.006, .004), (0, .004)], self.acero, 28)]
        for o in self.foco:
            g(o)

    def bisagra(self, padre, loc, rot, esc=1.0, abre=2.2):
        sc = self.sc
        e = link(sc, bpy.data.objects.new('bis', None))
        e.parent, e.location, e.rotation_euler, e.scale = padre, loc, rot, (esc,) * 3
        for s, an in ((1, 0), (-1, PI - abre)):
            h = link(sc, bpy.data.objects.new('hoja', None))
            h.parent = e
            h.rotation_euler = (0, an * -s, 0)
            box(sc, 'pl', (.052, .10, .004), (s * .031, 0, 0), self.laton, bevel=.0015, seg=2).parent = h
            for y in (-.032, 0, .032):
                c = cyl('ag', .0065, .0046, (s * (.031 + (.008 if y else -.006)), y, .0002), self.negro, 16)
                c.parent = h
        for i in range(5):
            c = cyl('perno', .0072, .0186, (0, -.04 + i * .02, 0), self.laton, 18, .001, (PI / 2, 0, 0))
            c.parent = e
        return e

    # ------------------------------------------------------------------ un local
    def local(self, y0, raul):
        sc, r = self.sc, random.Random(31 if raul else 8)
        L = {'y0': y0}
        # piso de mosaico: placas con junta
        cols = (('#B9573A', '#E7D9BE') if raul else ('#2F6F66', '#E9E4D4'))
        ma = [noise_rough(principled(f'piso{y0}{i}', c, rough=.38, coat=.35), .4, .18, 9) for i, c in enumerate(cols)]
        n = 12
        s = AN / n
        for i in range(n):
            for j in range(int(PR / s) + 1):
                yy = y0 + (j + .5) * s
                if yy < y0 + PR + .1:
                    box(sc, 'placa', (s - .012, s - .012, .03), (-AN / 2 + (i + .5) * s, yy, -.015), ma[(i + j) % 2], bevel=.004, seg=2)
        pared = yeso(f'pared{y0}', '#E8B64A' if raul else '#9CCFC2', 60, .2)
        canto = principled(f'canto{y0}', '#FBF7EC', rough=.7)
        zoc = noise_rough(principled(f'zoc{y0}', '#7A3B26' if raul else '#1C5A50', rough=.5), .5, .1, 40)
        for sz, lo in (((AN + .3, .15, 1.95), (0, y0 + PR + .11, .975)), ((.15, PR + .1, .95), (-AN / 2 - .075, y0 + PR / 2 + .02, .475)), ((.15, PR + .1, .95), (AN / 2 + .075, y0 + PR / 2 + .02, .475))):
            box(sc, 'pared', sz, lo, pared, bevel=.008)
            box(sc, 'canto', (sz[0] + .02, sz[1] + .02, .03), (lo[0], lo[1], sz[2] + .01), canto, bevel=.008)
        box(sc, 'zocalo', (AN, .02, .12), (0, y0 + PR + .03, .06), zoc, bevel=.004)
        # mostrador
        mo = (0.0, y0 + .52)
        box(sc, 'most', (2.5, .5, .8), (mo[0], mo[1], .4), self.mad if raul else self.verde, bevel=.012)
        for i in range(6):
            box(sc, 'panel', (.36, .015, .58), (mo[0] - 1.02 + i * .41, mo[1] - .255, .41), self.mad2 if raul else self.crema, bevel=.008)
        box(sc, 'tapa', (2.66, .64, .05), (mo[0], mo[1], .825), self.mad2, bevel=.014)
        L['most'] = mo
        # el tornillo que se busca, parado sobre el mostrador
        L['tor'] = copia(sc, self.tor, (mo[0] + .55, mo[1] - .04, .85), (0, 0, .4), .36)
        if raul:
            e = link(sc, bpy.data.objects.new('cartel', None))
            e.location, e.rotation_euler = (mo[0] - .55, mo[1] + .02, .85), (0, 0, .10)
            for sgn in (1, -1):
                p = box(sc, 'cart', (.74, .012, .47), (0, 0, 0), self.pino, bevel=.003)
                p.parent, p.location, p.rotation_euler = e, (0, sgn * -.075, .222), (sgn * -.30, 0, 0)
            q = plano_foto('ct', self.im('cartel'), .71, .44, (0, -.0835, .2205), (PI / 2 - .30, 0, 0))
            q.parent = e
            L['cartel'] = e
        else:
            e = link(sc, bpy.data.objects.new('monitor', None))
            e.location, e.rotation_euler = (mo[0] - .55, mo[1] + .02, .85), (0, 0, .10)
            p = rounded_rect_curve('mon', .80, .55, .03, extrude=.012, bevel=.006, mat=self.negro)
            link(sc, p)
            p.parent, p.location, p.rotation_euler = e, (0, -.02, .33), (PI / 2 - .30, 0, 0)
            q = plano_foto('pt', image_mat('pant', f'{TEX}/pantalla.png', emit=.75, rough=.2)[0], .76, .51, (0, -.0392, .3360), (PI / 2 - .30, 0, 0))
            q.parent = e
            for sz, lo in (((.09, .05, .2), (0, .05, .1)), ((.3, .2, .018), (0, .05, .009))):
                b = box(sc, 'pie', sz, lo, self.negro, bevel=.006)
                b.parent = e
            L['monitor'] = e
        # cajoneras
        yb = y0 + PR - CD - .03
        if raul:
            et = lambda f, c: f'v{(f * 5 + c * 7 + f * c) % 12}' if (f * 3 + c * 5) % 7 else ''
            L['m1'] = Mueble(self, 7, 5, et, -1.45, yb)
            L['m2'] = Mueble(self, 6, 5, lambda f, c: et(f + 2, c + 3), 1.5, yb)
            L['m3'] = Mueble(self, 5, 3, lambda f, c: et(f + 1, c + 4), -AN / 2 + CD + .02, y0 + 2.1, PI / 2)
        else:
            L['m1'] = Mueble(self, 12, 4, lambda f, c: f'n{195 + f * 12 + c}', 0, yb, cuerpo=self.verde, frente=self.crema)
        self.gondolas(L, y0, raul, r)
        return L

    def estante(self, x, y, giro, r, orden, lleno=1.0):
        """Góndola baja: dos estantes de chapa con mercadería. Largo 1,5 sobre su eje x."""
        sc = self.sc
        e = link(sc, bpy.data.objects.new('gond', None))
        e.location, e.rotation_euler = (x, y, 0), (0, 0, giro)
        ch = self.crema if orden else self.mad
        for z in (.10, .46):
            b = box(sc, 'est', (1.5, .44, .03), (0, 0, z), ch, bevel=.006)
            b.parent = e
        for sx in (-1, 1):
            b = box(sc, 'lat', (.03, .44, .62), (sx * .75, 0, .31), ch, bevel=.006)
            b.parent = e
        for z in (.115, .475):
            px = -.66
            fam = r.randrange(5)
            while px < .62:
                q = r.random() if not orden else (.1 if z > .3 else .6)
                if q < .45:
                    k = fam if orden else r.randrange(5)
                    for yy in (-.1, .1):
                        for h in range(1 if z > .3 or orden else 2):
                            copia(sc, self.latas[k], (px, yy, z + h * .19), (0, 0, r.uniform(0, 6) if not orden else -PI / 2 - .9), 1, e)
                    px += .20
                    if orden and r.random() < .3:
                        fam = r.randrange(5)
                elif q < .8:
                    w = r.uniform(-.25, .25) if not orden else 0
                    copia(sc, self.cajas[r.randrange(7)], (px + .10, 0, z + .11), (0, 0, w), 1, e)
                    px += .37
                else:
                    copia(sc, self.rollos[r.randrange(5)], (px + .12, 0, z), (0, 0, r.uniform(0, 6)), .85, e)
                    px += .40
        return e

    def gondolas(self, L, y0, raul, r):
        sc = self.sc
        if raul:
            for x, y, g in ((-.75, 1.55, .06), (1.35, 1.75, -.10), (.35, 2.75, .13)):
                self.estante(x, y0 + y, g, r, False)
            sueltos = [(self.cajas, -1.95, .55, .3), (self.cajas, -2.15, .95, -.4), (self.cajas, 2.25, 2.6, .5), (self.cajas, 2.35, 2.95, .1), (self.cajas, -1.25, 2.45, .5),
                       (self.rollos, 2.2, .75, 0), (self.rollos, 1.75, .95, 1), (self.rollos, -1.7, 2.85, 2), (self.rollos, 2.45, .35, 2)]
            for gr, x, y, g in sueltos:
                copia(sc, gr[r.randrange(len(gr))], (x, y0 + y, .11 if gr is self.cajas else 0), (0, 0, g))
            copia(sc, self.cajas[2], (-2.1, y0 + .72, .33), (0, 0, .9))
            copia(sc, self.cajas[6], (2.28, y0 + 2.75, .33), (0, 0, -.3))
            for x, y in ((-2.35, 1.42), (2.5, 1.72)):
                copia(sc, self.balde, (x, y0 + y, 0))
            self.escalera(2.42, y0 + 3.35)
            for i in range(7):                                              # caños contra la pared
                c = cyl('cano', .022, 1.5, (-2.52 + i * .05, y0 + .16 + .01 * i, .78), [self.acero, self.oxido, self.crema][i % 3], 20, rot=(-.06, .05 * (i % 3) - .04, 0))
            for i in range(3):
                copia(sc, self.latas[(i * 2) % 5], (-.05 + .19 * i, y0 + 4.35, 0), (0, 0, i))
        else:
            for sx in (-1, 1):
                self.estante(sx * 1.95, y0 + 1.75, PI / 2, r, True)
                self.estante(sx * 1.95, y0 + 3.0, PI / 2, r, True) if False else None
                for i in range(3):
                    copia(sc, self.rollos[(i + (sx > 0)) % 5], (sx * 2.35, y0 + .5 + i * .001, .0 + i * .11), (0, 0, i), .95)
                self.estante(sx * 1.05, y0 + 1.95, PI / 2, r, True)
            for i in range(3):
                copia(sc, self.balde, (2.42, y0 + 2.75 + 0 * i, i * .045))
            self.escalera(-2.42, y0 + 2.85)

    def escalera(self, x, y):
        sc = self.sc
        al = metal('alu_esc', '#C7CBD0', .3)
        for s in (-1, 1):
            box(sc, 'larg', (.03, .05, 1.5), (x, y + s * .19, .74), al, bevel=.006).rotation_euler = (0, .12, 0)
        for i in range(5):
            z = .2 + i * .27
            box(sc, 'pel', (.08, .37, .02), (x + (z - .74) * .12, y, z), al, bevel=.004)

    # ------------------------------------------------------------------ ovillo y recorridos
    def ovillo(self, R):
        sc = self.sc
        e = link(sc, bpy.data.objects.new('ovillo', None))
        e.rotation_mode = 'QUATERNION'
        pts, r = [], random.Random(3)
        q = Quaternion()
        for v in range(46):
            ax = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
            u = ax.orthogonal().normalized()
            w = ax.cross(u)
            off = r.uniform(-.45, .45)
            rad = R * r.uniform(.93, 1.0)
            for i in range(15):
                a = 2 * PI * i / 15
                pts.append((u * math.cos(a) + w * math.sin(a)) * rad * math.sqrt(1 - off * off) + ax * rad * off)
        o = tubo(sc, 'hebra', pts, R * .062, self.rojo, 4)
        o.data.bevel_resolution = 2
        o.parent = e
        n = malla(sc, 'nucleo', *self._esfera(R * .93), self.rojo)
        n.parent = e
        return e

    @staticmethod
    def _esfera(R, n=24, m=14):
        vs = [(R * math.sin(PI * j / m) * math.cos(2 * PI * i / n), R * math.sin(PI * j / m) * math.sin(2 * PI * i / n), R * math.cos(PI * j / m)) for j in range(m + 1) for i in range(n)]
        return vs, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)]

    def camino(self, puntos, y0, seed):
        """Curva suave por los puntos (Catmull-Rom), remuestreada parejo. Devuelve posiciones y largo acumulado."""
        P = [Vector((x, y0 + y, 0)) for x, y in puntos]
        P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
        out = []
        for i in range(1, len(P) - 2):
            for k in range(30):
                t = k / 30
                a, b, c, d = P[i - 1:i + 3]
                out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        out.append(P[-2])
        ac = [0.0]
        for a, b in zip(out, out[1:]):
            ac.append(ac[-1] + (b - a).length)
        n = 420
        xs = np.linspace(0, ac[-1], n)
        X = np.interp(xs, ac, [p.x for p in out])
        Y = np.interp(xs, ac, [p.y for p in out])
        r = random.Random(seed)
        f1, f2 = r.uniform(0, 6), r.uniform(0, 6)
        X = X + .012 * np.sin(xs * 5.1 + f1) + .006 * np.sin(xs * 13 + f2)
        Y = Y + .012 * np.cos(xs * 4.3 + f2) + .006 * np.sin(xs * 11 + f1)
        cu = bpy.data.curves.new('hilo', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', .017, 4
        sp = cu.splines.new('POLY')
        sp.points.add(n - 1)
        for i in range(n):
            sp.points[i].co = (X[i], Y[i], .017 + .010 * (1 + math.sin(i * .11 + seed)) * (i % 97 > 40), 1)
        cu.materials.append(self.rojo)
        link(self.sc, bpy.data.objects.new('hilo', cu))
        return {'x': X, 'y': Y, 's': xs, 'L': float(ac[-1]), 'cu': cu}

    def caminos(self):
        # el de Raúl: vueltas y vueltas. Los puntos con nombre son los cajones que se prueban.
        self.pA = [(.55, .98), (-.6, 1.05), (-1.62, 1.75), (-1.95, 2.25), (-1.25, 2.05), (.2, 2.05), (.45, 1.35), (1.9, 1.22), (2.2, 2.05), (1.35, 2.3), (1.45, 3.1), (1.35, 3.78), (.45, 3.45), (-.65, 3.2), (-1.45, 3.80), (-2.0, 3.35), (-1.0, 2.95), (-.55, 2.2), (.3, 2.2), (1.75, 2.12), (1.95, 3.2), (.9, 3.3), (.1, 3.72), (-.62, 3.05), (-.58, 2.35), (.1, 1.95), (.30, 1.5)]
        self.cA = self.camino(self.pA, DY, 2)
        self.cB = self.camino([(.55, .98), (.5, 1.6), (.46, 2.6), (.45, 3.72)], 0, 5)
        self.oA, self.oB = self.ovillo(.125), self.ovillo(.125)

    def avanzar(self, cam, ov, u, R=.125):
        """u: 0-1 del recorrido. El ovillo rueda de verdad (gira según lo que avanza) y deja el hilo."""
        s = cam['L'] * u
        x, y = np.interp(s, cam['s'], cam['x']), np.interp(s, cam['s'], cam['y'])
        cam['cu'].bevel_factor_end = max(0.0, min(1.0, u))
        ov.location = (x, y, R + .01)
        q = Quaternion()
        n = max(1, int(s / .05))
        px, py = cam['x'][0], cam['y'][0]
        for i in range(1, n + 1):
            si = s * i / n
            a, b = np.interp(si, cam['s'], cam['x']), np.interp(si, cam['s'], cam['y'])
            d = Vector((a - px, b - py, 0))
            if d.length > 1e-6:
                q = Quaternion(Vector((-d.y, d.x, 0)).normalized(), d.length / R) @ q
            px, py = a, b
        ov.rotation_quaternion = q
        return Vector((x, y, R))

    def u_en(self, cam, x, y, desde=0.0):
        d = (cam['x'] - x) ** 2 + (cam['y'] - y) ** 2 + 9 * (cam['s'] / cam['L'] < desde)
        return float(cam['s'][int(np.argmin(d))] / cam['L'])

    def luces(self):
        sc = self.sc
        cielo_color(sc, '#C9D3E6', .55)
        sol = bpy.data.lights.new('sol', 'SUN')
        sol.energy, sol.angle, sol.color = 3.6, .05, (1, .90, .76)
        o = link(sc, bpy.data.objects.new('sol', sol))
        o.rotation_euler = (math.radians(38), math.radians(-30), 0)
        area(sc, 'rell', 6, 160, '#DCE6FF', (5, -3, 7), (0, 4, 0))
        mesa = noise_rough(principled('mesa', '#2B2140', rough=.7), .7, .1, 8)
        box(sc, 'mesa', (60, 60, .1), (0, 5, -.09), mesa)

    # ------------------------------------------------------------------ lo que hay en los cajones
    def llenar(self):
        sc, r = self.sc, random.Random(12)
        z = -CH / 2 + .04
        A, B = self.A, self.B
        self.cA1, self.cA2, self.cA3 = (A['m3'], 1, 2), (A['m2'], 2, 2), (A['m1'], 2, 3)
        e = self.cA1[0].caj[self.cA1[1:]]                                      # focos
        for i in range(9):
            l, q = (-.078 + .078 * (i % 3), .045 + .115 * (i // 3), z + .045), (-PI / 2, 0, r.uniform(-.12, .12))
            for m in self.foco:
                copia(sc, m, l, q, 1.0, e)
        e = self.cA2[0].caj[self.cA2[1:]]                                      # tornillos que no son
        for i in range(46):
            copia(sc, self.torA, (r.uniform(-.055, .055), r.uniform(.09, .29), z + r.uniform(0, .055)), (PI / 2 + r.uniform(-.25, .25), 0, r.uniform(0, 6.3)), .10, e)
        e = self.cA3[0].caj[self.cA3[1:]]                                      # bisagras
        for i in range(9):
            self.bisagra(e, (r.uniform(-.045, .045), .08 + .23 * i / 9, z + .012 + .010 * (i % 4)), (r.uniform(-.25, .25), r.uniform(-.3, .3), r.uniform(0, 6)), 1.15, r.uniform(1.4, 2.8))
        f, c = divmod(214 - 195, 12)
        self.cB1 = (B['m1'], f, c)
        e = B['m1'].caj[f, c]
        for i in range(34):
            copia(sc, self.tor, (r.uniform(-.075, .075), r.uniform(.14, .24), z + r.uniform(0, .045)), (PI / 2 + r.uniform(-.12, .12), 0, r.choice((0, PI)) + r.uniform(-.35, .35)), .115, e)
        self.sube = copia(sc, self.tor, (0, 0, -40), (0, 0, 0), .20)


def armar():
    M = Mundo()
    M.llenar()
    move_loose_objects(M.sc)
    M.sc.view_layers[0].update()
    return M


def update(M, t):
    q = Q
    A, B, cam = M.A, M.B, M.cam
    x1, x2, x3 = (M.cA1[0].punto(*M.cA1[1:]), M.cA2[0].punto(*M.cA2[1:]), M.cA3[0].punto(*M.cA3[1:]))
    u1, u2, u3 = M.u_en(M.cA, -1.95, DY + 2.25), M.u_en(M.cA, 1.35, DY + 3.78), M.u_en(M.cA, -1.45, DY + 3.80)
    # avance del ovillo de arriba: se frena en cada cajón y sigue dando vueltas mientras miramos abajo
    ks = [(q['sale'], 0), (q['cajA'] - .15, u1), (q['cajA'] + .45, u1), (q['cajB'], u2), (q['cajB'] + .6, u2), (q['cajC'] + .1, u3), (q['abajo'] - .2, u3), (q['arriba'] + 2.6, 1)]
    u = 0.0
    for (a, ua), (b, ub) in zip(ks, ks[1:]):
        if t >= a:
            u = lerp(ua, ub, eio(p01(t, a, b - a)))
    pa = M.avanzar(M.cA, M.oA, u)
    ub = eio(p01(t, q['sale214'], q['abre'] - q['sale214'] - .1))
    pb = M.avanzar(M.cB, M.oB, ub)
    for (mu, f, c), a in ((M.cA1, q['cajA']), (M.cA2, q['cajB']), (M.cA3, q['bis'])):
        k = eout(p01(t, a, .28))
        if mu is M.cA3[0] and q['cajC'] < t < a:                                # trabado: tironea dos veces antes de abrir
            k = .07 * max(0, math.sin((t - q['cajC']) * 2 * PI * 2.2)) * (((t - q['cajC']) % .9) < .5)
        mu.abrir(f, c, k)
    mu, f, c = M.cB1
    mu.abrir(f, c, eout(p01(t, q['abre'], .3)))
    # el tornillo sale del 214 y queda en el aire, girando
    k = p01(t, q['abre'] + .25, .7)
    p = mu.punto(f, c, .22)
    M.sube.location = p + Vector((0, 0, lerp(-.12, .30, eback(k)))) if k > 0 else (0, 0, -40)
    M.sube.rotation_euler = (.25, 0, t * 2.2)
    # tornillos del mostrador: caen al empezar
    for L, d in ((A, .0), (B, .12)):
        kk = p01(t, .02 + d, .24)
        z = .85 + (1 - kk * kk) * 1.1
        if kk >= 1:
            z = .85 + .05 * abs(math.sin((t - .26 - d) * 14)) * math.exp(-(t - .26 - d) * 9)
        L['tor'].location.z = z
    # cámara
    if t < q['macro']:
        k = t / q['macro']
        encuadrar(cam, (.55 + lerp(.42, .30, k), DY - lerp(.62, .50, k), 1.62), (.52, DY + .48, 1.07), lens=42, fstop=2.8, foco=(.55, DY + .48, 1.1))
    elif t < q['sale']:
        k = smooth((t - q['macro']) / (q['sale'] - q['macro']))
        encuadrar(cam, (0, lerp(-3.1, -2.8, k), lerp(18.6, 17.9, k)), (0, 5.28, 0), lens=56, fstop=11)
    elif t < q['cajA'] - .25:
        k = p01(t, q['sale'], q['cajA'] - .25 - q['sale'])
        k1 = eio(p01(k, .34, .5))
        o = Vector((-.25, DY + .5, 1.0)).lerp(Vector((pa.x * .75, pa.y + .1, .2)), k1)
        c = Vector((-.30, DY - 1.35, 2.75)).lerp(Vector((pa.x * .6, pa.y - 1.75, 3.5)), k1)
        encuadrar(cam, c, o, lens=lerp(36, 34, k1), fstop=5.6)
    elif t < q['abajo']:
        for (mu, f, c), a, b, lado in ((M.cA1, q['cajA'] - .25, q['cajB'] - .12, (1.0, -.38)), (M.cA2, q['cajB'] - .12, q['cajC'] - .22, (.22, -1)), (M.cA3, q['cajC'] - .22, q['abajo'], (-.18, -1))):
            if a <= t < b:
                k = (t - a) / (b - a)
                p = mu.punto(f, c, .17)
                d = Vector((lado[0], lado[1], 0)).normalized() * lerp(.95, .80, k)
                encuadrar(cam, p + d + Vector((0, 0, 1.12)), p + Vector((0, 0, -.02)), lens=40, fstop=5.6)
    elif t < q['arriba']:
        p = M.cB1[0].punto(*M.cB1[1:], .15)
        k0 = p01(t, q['abajo'], 2.6)
        k1 = eio(p01(t, q['sale214'] - .15, 1.35))
        a_, b_ = Vector((-.53, .5, 1.10)), Vector((-.62, -.98, 1.80))
        o = a_.lerp(p + Vector((-.02, 0, .08)), k1)
        c = (b_ + Vector((.05 * k0, .20 * k0, -.03 * k0))).lerp(p + Vector((-.25, -1.25, 1.05)), k1) + Vector((0, 0, 1.1 * math.sin(k1 * PI)))
        c.y += .12 * smooth(p01(t, q['abre'], q['arriba'] - q['abre']))
        encuadrar(cam, c, o, lens=36, fstop=5.6)
    elif t < q['cartel']:
        k = smooth(p01(t, q['arriba'], q['cartel'] - q['arriba']))
        encuadrar(cam, (0, lerp(-2.7, -2.9, k), lerp(17.7, 18.2, k)), (0, 5.28, 0), lens=56, fstop=11)
    else:
        k = smooth(p01(t, q['cartel'], q['dur'] - q['cartel']))
        encuadrar(cam, (-.62 + .1 * k, DY - 1.05 - .14 * k, 1.66 + .08 * k), (-.55, DY + .58, 1.10), lens=36, fstop=4)
    return M.sc


if __name__ == '__main__':
    args = args_render(TOTAL, 'public/estudio/raul/frames')
    M = armar()
    setup_render(M.sc, args.w, args.h, args.samples, FPS)
    render_cuadros(args, FPS, lambda t, f: update(M, t))
