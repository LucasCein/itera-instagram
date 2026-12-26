"""«Tu cuaderno» — un cuaderno de discos que se desarma, se arma con lo que elige el cliente y termina existiendo.

  node scripts/estudio/cuaderno_tex.mjs      (hojas y tapas, una sola vez)
  /opt/bpyenv/bin/python scripts/estudio/cuaderno.py --out public/estudio/cuaderno/frames     (o render/cuaderno.json en Actions)

1 unidad = 10 cm. El cuaderno mide 1,48 × 2,07 y su lomo está en x = 0; las hojas apilan en z. Tiempos: src/estudio/cuaderno/tiempos.json.
Las hojas son mallas con curva propia en cada cuadro (Papel.curvar); el troquel sale del canal alfa de la imagen.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, lerp, srgb, link, nueva_escena, ROOT, smooth, eio, eout
from mathutils import Euler, Matrix, Quaternion, Vector

Q = json.load(open(os.path.join(ROOT, 'src/estudio/cuaderno/tiempos.json')))
TEX = os.path.join(ROOT, 'public/estudio/cuaderno/tex')
AN, AL, ND = 1.48, 2.07, 9
NX, NY = 22, 10
ZH = .0085                       # paso entre hojas
YD = [AL * (.5 - .075 - i * .85 / (ND - 1)) for i in range(ND)]
RD, ED = .165, .05
TIPOS = ['rayada'] * 7 + ['cuadriculada'] * 7 + ['punteada'] * 7 + ['lisa'] * 7
ORDEN = ['rayada', 'cuadriculada', 'punteada', 'lisa']


def p01_(t, a, d):
    return max(0., min(1., (t - a) / d))


def material(nombre, brillo=0.0, rough=.75):
    """Papel impreso con troquel: el alfa recorta y un poco de luz pasa de un lado al otro."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image = bpy.data.images.load(f'{TEX}/{nombre}.png', check_existing=True)
    tx.extension = 'EXTEND'
    nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tx.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = rough
    if brillo:
        b.inputs['Coat Weight'].default_value = brillo
        b.inputs['Coat Roughness'].default_value = .12
    return m


class Papel:
    def __init__(self, sc, nombre, mat, grosor=0.0):
        self.x = np.linspace(0, 1, NX + 1)
        self.y = np.linspace(0, 1, NY + 1)
        X, Y = np.meshgrid(self.x, self.y)
        self.X, self.Y = X.ravel(), Y.ravel()
        me = bpy.data.meshes.new(nombre)
        fs = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]
        me.from_pydata([(a, b, 0) for a, b in zip(self.X, self.Y)], [], fs)
        uv = me.uv_layers.new()
        for l in me.loops:
            uv.data[l.index].uv = (self.X[l.vertex_index], self.Y[l.vertex_index])
        me.polygons.foreach_set('use_smooth', [True] * len(fs))
        me.materials.append(mat)
        self.ob = link(sc, bpy.data.objects.new(nombre, me))
        self.ob.rotation_mode = 'QUATERNION'
        if grosor:
            s = self.ob.modifiers.new('g', 'SOLIDIFY')
            s.thickness = grosor
            s.offset = 0
        self.curvar(0)

    def curvar(self, k, torsion=0.0):
        """k: ángulo total (rad) con que se enrolla desde el lomo hacia afuera. torsion: diferencia entre arriba y abajo."""
        kk = k + torsion * (self.Y - .5)
        kk = np.where(np.abs(kk) < 1e-4, 1e-4, kk)
        an = kk * self.X
        v = np.stack([AN * np.sin(an) / kk - .032, (self.Y - .5) * AL, AN * (1 - np.cos(an)) / kk], 1).astype(np.float32)
        self.ob.data.vertices.foreach_set('co', v.ravel())
        self.ob.data.update()

    def poner(self, pos, rot=None):
        self.ob.hide_render = False
        self.ob.location = pos
        self.ob.rotation_quaternion = rot or Quaternion()


def disco_mesh(mat):
    """Disco de encuadernación: borde gordo y centro hundido. Eje en y."""
    perfil = [(0, .012), (.085, .012), (.10, .018), (.125, ED * .42), (.14, ED * .5), (.153, ED * .48), (RD, ED * .28), (RD, -ED * .28), (.153, -ED * .48), (.14, -ED * .5), (.125, -ED * .42), (.10, -.018), (.085, -.012), (0, -.012)]
    n = 72
    vs = [(r * math.cos(2 * math.pi * a / n), z, r * math.sin(2 * math.pi * a / n)) for r, z in perfil for a in range(n)]
    fs = [(i * n + a, (i + 1) * n + a, (i + 1) * n + (a + 1) % n, i * n + (a + 1) % n) for i in range(len(perfil) - 1) for a in range(n)]
    me = bpy.data.meshes.new('disco')
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    return me


class Mundo:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = nueva_escena('cuaderno')
        self.cam, _ = camara(sc)
        self.telon(principled('celeste', '#79B4EC', rough=.7))
        self.mantel()
        self.mats = {k: material(k) for k in ORDEN}
        self.mt = {k: material(k, .55, .38) for k in ('sol', 'lunares', 'rayas', 'dibujo')}
        self.root = link(sc, bpy.data.objects.new('cuaderno', None))
        self.root.rotation_mode = 'QUATERNION'
        self.hojas = [Papel(sc, k, self.mats[k]) for k in TIPOS]
        self.tapas = {k: Papel(sc, 't_' + k, m, .022) for k, m in self.mt.items()}
        self.contra = Papel(sc, 'contra', principled('contra', '#4A1127', rough=.4, coat=.4), .022)
        g = principled('bordo', '#5A1230', rough=.2, coat=.8)
        me = disco_mesh(g)
        self.discos = [link(sc, bpy.data.objects.new('d', me)) for _ in range(ND)]
        for d in self.discos:
            d.rotation_mode = 'QUATERNION'
        for o in [h.ob for h in self.hojas] + [p.ob for p in self.tapas.values()] + [self.contra.ob] + self.discos:
            o.parent = self.root
        r = random.Random(5)
        n = len(self.hojas)
        # destino de cada pieza cuando el cuaderno estalla
        self.vuelo = []
        for i in range(n + ND + 2):
            a = i * 2.39996 + r.uniform(-.2, .2)
            e = 1.2 + 3.1 * math.sqrt((i % n + .5) / n)
            self.vuelo.append((Vector((e * math.cos(a) * 1.0, r.uniform(-1.6, 2.6), e * math.sin(a) * 1.45)), Quaternion(Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(), r.uniform(1.2, 3.4)), r.uniform(-1.6, 1.6), r.uniform(-.7, .7)))
        self.tel = telefono(sc, self._recorte('curnuta-movil.jpg', 'movil'), color_marco='#C9A6B8', color_dorso='#E8C6D6')
        self.lap = laptop(sc, self._recorte('curnuta-web.jpg', 'web'), ancho=2.75, ui_aspecto=10 / 16, apertura=108, color='#D8D3DC')
        for o in self.lap['root'].children:
            if o.name.startswith(('tecla', 'pad', 'trackpad')):
                o.location.z += .011
        for q, alto in ((self.tel, 9978 / 780), (self.lap, 3973 / 1280)):
            mp = next(x for x in q['em'].id_data.nodes if x.type == 'MAPPING')
            q['mp'], q['alto'] = mp, alto
            q['tex'].extension = 'EXTEND'
        move_loose_objects(sc)
        # luces de estudio diurno, dura la principal para que las sombras dibujen
        self.key = area(sc, 'key', 1.0, 1500, '#FFF1DE', (-5.5, -5.5, 8.5), (0, 0, 0))[1]
        self.rim = area(sc, 'rim', 3, 520, '#FFD3E6', (6, 5, 5), (0, 0, .8), sy=5)[1]
        self.fill = area(sc, 'fill', 9, 200, '#DDEBFF', (4, -8, 6), (0, 0, 0))[1]
        cielo_color(sc, '#CFE3F7', .42)
        self.mundo = sc.world.node_tree.nodes['Background']

    def telon(self, mat):
        """Fondo infinito en una sola curva suave: piso, arco grande y pared."""
        P = [(-22, 0), (4, 0)] + [(4 + 9 * math.sin(a), 9 - 9 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 40)[1:]] + [(13, 40)]
        me = bpy.data.meshes.new('telon')
        me.from_pydata([(x, y, z) for y, z in P for x in (-45, 45)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(P) - 1)])
        me.polygons.foreach_set('use_smooth', [True] * (len(P) - 1))
        me.materials.append(mat)
        return link(self.sc, bpy.data.objects.new('telon', me))

    def mantel(self):
        """Paño vichy rosa, apenas arrugado, con los bordes levantados."""
        n = 90
        xs = np.linspace(-1, 1, n)
        X, Y = np.meshgrid(xs, xs)
        r = np.maximum(np.abs(X), np.abs(Y))
        Z = .012 + .028 * np.clip((r - .8) / .2, 0, 1) ** 2 * (1 + np.sin(9 * X + 4 * Y)) + .012 * np.clip((r - .5) * 2, 0, 1) * (1 + np.sin(5 * X - 7 * Y + 2 * np.sin(3 * Y)))
        me = bpy.data.meshes.new('mantel')
        fs = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)]
        me.from_pydata([(a * 2.05, b * 2.05, c) for a, b, c in zip(X.ravel(), Y.ravel(), Z.ravel())], [], fs)
        uv = me.uv_layers.new()
        for l in me.loops:
            v = me.vertices[l.vertex_index].co
            uv.data[l.index].uv = (v.x / 4.1 + .5, v.y / 4.1 + .5)
        me.polygons.foreach_set('use_smooth', [True] * len(fs))
        me.materials.append(material('vichy', rough=.95))
        self.pano = link(self.sc, bpy.data.objects.new('mantel', me))
        self.pano.rotation_euler = (0, 0, .16)

    @staticmethod
    def _recorte(nombre, _):
        return os.path.join(ROOT, 'public/projects', nombre)

    def pagina(self, q, k, aspecto):
        """Muestra el tramo k (0 arriba … 1 abajo, en pantallas) de una captura larga."""
        sx, sy = q['mp0'] if 'mp0' in q else (q['mp'].inputs['Scale'].default_value[0], q['mp'].inputs['Scale'].default_value[1])
        q['mp0'] = (sx, sy)
        f = aspecto / q['alto']                   # parte de la captura que entra en la pantalla
        q['mp'].inputs['Scale'].default_value = (sx, sy * f, 1)
        q['mp'].inputs['Location'].default_value = (.5, 1 - f * (.5 + k), 0)

    # ---------------------------------------------------------------- estados
    def oculta(self):
        for o in [h.ob for h in self.hojas] + [p.ob for p in self.tapas.values()] + [self.contra.ob] + self.discos:
            o.hide_render = True
        for q in (self.tel, self.lap):
            for o in [q['root']] + list(q['root'].children_recursive):
                o.hide_render = True

    def ver(self, q):
        for o in q['root'].children_recursive:
            o.hide_render = False

    def z(self, i):
        return (i - len(self.hojas) / 2) * ZH

    def armado(self, tapa, n=None, curva=0.0):
        """Cuaderno cerrado con n hojas (todas si no se dice)."""
        n = len(self.hojas) if n is None else n
        self.contra.curvar(0)
        self.contra.poner((0, 0, self.z(-2)))
        for i, h in enumerate(self.hojas[:n]):
            h.curvar(curva * i / len(self.hojas))
            h.poner((0, 0, self.z(i)))
        if tapa:
            self.tapas[tapa].curvar(curva)
            self.tapas[tapa].poner((0, 0, self.z(n + 1)))
        for y, d in zip(YD, self.discos):
            d.hide_render = False
            d.location = (-.02, y, 0)
            d.rotation_quaternion = Quaternion()

    def explota(self, k, t, tapa):
        """k 0 armado … 1 en el aire. Cada pieza sale con su retraso, flota y gira."""
        self.armado(tapa)
        piezas = [(h, i, self.z(i)) for i, h in enumerate(self.hojas)] + [(self.tapas[tapa], len(self.hojas) + ND, self.z(len(self.hojas) + 1)), (self.contra, len(self.hojas) + ND + 1, self.z(-2))]
        for p, i, z in piezas:
            pos, rot, cur, tor = self.vuelo[i]
            if p is self.tapas[tapa]:
                pos, rot = Vector((-.5, -.9, 1.75)), Quaternion((0, 1, 0), .5) @ Quaternion((1, 0, 0), .35)
            q = Quaternion(Vector((.3, 1, .2)).normalized(), .25 * math.sin(t * .9 + i))
            kk = smooth(k) if k < 1 else 1
            p.curvar(cur * kk * (1 if p in self.hojas else .12), tor * kk + .25 * kk * math.sin(t * 2.2 + i))
            p.poner(Vector((0, 0, z)).lerp(pos * (1 + .035 * (t - Q['estalla']) * (k >= 1)) + Vector((-.7, 0, .06 * math.sin(t * 1.3 + i))), k), Quaternion().slerp(rot @ q, kk))
        for j, d in enumerate(self.discos):
            pos, rot, _, _ = self.vuelo[len(self.hojas) + j]
            d.location = Vector((-.02, YD[j], 0)).lerp(Vector((pos.x * .8 - .6, pos.y * .6 - .8, pos.z * .8)), k)
            d.rotation_quaternion = Quaternion().slerp(rot @ Quaternion((0, 0, 1), t * 1.4 + j), k)

    def acostado(self, alto=0.0):
        """El cuaderno apoyado en la mesa: z de la raíz para que los discos toquen el piso."""
        self.root.location = (-AN / 2, 0, RD + .015 + alto)
        self.root.rotation_quaternion = Quaternion()

    def cae(self, papeles, t, a, desde, z0):
        """Un puñado que entra volando, se comba y calza en los discos justo en `a`."""
        d = .42
        k = p01_(t, a - d, d)
        if k <= 0:
            return False
        e = k * k * (3 - 2 * k)
        golpe = math.exp(-(t - a) * 9) * math.sin((t - a) * 34) if t >= a else 0
        for i, p in enumerate(papeles):
            q = max(0, min(1, k * 1.12 - .12 * i / max(1, len(papeles))))
            e = q * q * (3 - 2 * q)
            grueso = p.ob.modifiers
            p.curvar(((.95 * (1 - e) + .10 * golpe) * (.35 if grueso else 1)), .5 * (1 - e) * (-1) ** i)
            pos = Vector(desde) * (1 - e) + Vector((0, 0, z0 + i * ZH + .9 * math.sin(math.pi * e) * (1 - e)))
            p.poner(pos, Quaternion().slerp(Quaternion((0, 1, 0), -.7) @ Quaternion((0, 0, 1), .35), 1 - e))
        return True


W = None


def elegir(t, f):
    global W
    if W is None:
        W = Mundo()
        setup_render(W.sc, A.w, A.h, A.samples, look='AgX - High Contrast')
        W.sc.view_settings.exposure = .1
        W.sc.cycles.transparent_max_bounces = 24
    w, cam, C = W, W.cam, Q['caen']
    w.oculta()
    w.pano.hide_render = t < Q['discos'] or t >= Q['junta']
    w.key.data.energy, w.key.data.color, w.key.location = 1500, srgb('#FFF1DE')[:3], (-5.5, -5.5, 8.5)
    aim(w.key, (0, 0, 0))
    w.rim.data.energy, w.fill.data.energy = 520, 200
    w.mundo.inputs[1].default_value = .42
    w.mundo.inputs[0].default_value = srgb('#CFE3F7')
    resp = Vector((math.sin(t * 1.1) * .012, math.cos(t * .9) * .012, math.sin(t * .7) * .012))
    if t < Q['discos'] or t >= Q['junta']:                                       # en el aire: estalla / se junta
        fin = t >= Q['junta']
        w.root.location = (0, 0, 3.4)
        if not fin:
            k = eout(p01_(t, Q['estalla'], .62), 3)
            g = -.55 + .30 * t
        else:
            q = p01_(t, Q['junta'], Q['chas'] - Q['junta'])
            k = 1 - q ** 3
            g = lerp(-.95, -.32, eout(p01_(t, Q['junta'], 2.2), 3)) + .10 * math.sin((t - Q['chas']) * .9) * (t > Q['chas'])
        golpe = math.exp(-(t - Q['chas']) * 7) * math.sin((t - Q['chas']) * 30) * .06 if fin and t > Q['chas'] else 0
        # parado, de tres cuartos: la tapa mira a cámara (-y)
        w.root.rotation_quaternion = Quaternion((0, 0, 1), g) @ Quaternion((1, 0, 0), math.radians(90 - 9)) @ Quaternion((0, 0, 1), -.10 + golpe)
        w.root.location = Vector((-AN / 2 * math.cos(g), -AN / 2 * math.sin(g), 3.4 + .03 * math.sin(t * 1.5)))
        w.explota(k, t if not fin else t - Q['junta'] + 3, 'dibujo' if fin else 'sol')
        if fin:
            s = p01_(t, Q['chas'], 1.0)
            encuadrar(cam, (0, lerp(-5.1, -6.4, eio(s)), 3.45), (0, 0, lerp(3.4, 3.12, eio(s))), lens=50, fstop=3.2, foco=(0, -.1, 3.4))
        else:
            encuadrar(cam, (0, lerp(-4.9, -6.8, eout(p01_(t, Q['estalla'], 1.2), 3)), 3.5), (0, 0, 3.4), lens=lerp(50, 44, k), fstop=2.8, foco=(0, -.15 - .9 * k, 3.4))
    elif t < Q['hojas']:                                                         # los discos entran rodando y se alinean
        u = t - Q['discos']
        w.acostado()
        for j, d in enumerate(w.discos):
            a = .10 + j * .085
            k = p01_(u, a, .75)
            x = -3.6 * (1 - eout(k, 3))
            d.hide_render = k <= 0
            d.location = (-.02 + x, YD[j], .035 * abs(math.sin(k * 9)) * (1 - k))
            d.rotation_quaternion = Quaternion((0, 1, 0), x / RD) @ Quaternion((0, 0, 1), .10 * math.sin(k * 16) * (1 - k))
        k = eio(p01_(u, 0, 1.9))
        encuadrar(cam, Vector((lerp(.4, 1.0, k), lerp(-3.1, -2.5, k), lerp(.52, 1.05, k))) + resp, (lerp(-.95, -.72, k), lerp(-.35, .05, k), .10), lens=50, fstop=1.4, foco=(-.75, -.55, .16))
    elif t < Q['compra']:                                                        # hojas y tapas que calzan
        w.acostado()
        w.armado(None, 0)
        w.contra.ob.hide_render = t < Q['hojas'] + .05
        for j, k in enumerate(ORDEN):
            hs = [h for h, q in zip(w.hojas, TIPOS) if q == k]
            if not w.cae(hs, t, C[k], (3.6, (-1) ** j * 1.0, 1.2), w.z(j * 7)):
                for h in hs:
                    h.ob.hide_render = True
        ts = ['sol', 'lunares', 'rayas', 'dibujo']
        for j, k in enumerate(ts):
            p = w.tapas[k]
            if not w.cae([p], t, C[k], (-.4, -3.6, 1.6) if j % 2 else (3.4, .8, 1.6), w.z(30)):
                p.ob.hide_render = True
                continue
            if j < 3:                                                            # la siguiente la empuja afuera
                v = p01_(t, C[ts[j + 1]] - .34, .5)
                if v > 0:
                    e = v * v
                    p.curvar(-.5 * e, .4 * e)
                    p.poner((-.2 * e, 4.4 * e, w.z(30) + 2.0 * e), Quaternion((1, 0, 0), 1.1 * e) @ Quaternion((0, 0, 1), -.5 * e))
                p.ob.hide_render = v >= 1
        if t < Q['tapa']:
            k = p01_(t, Q['hojas'], Q['tapa'] - Q['hojas'])
            encuadrar(cam, Vector((lerp(1.5, .5, k), lerp(-3.7, -3.1, k), lerp(3.5, 4.3, k))) + resp, (lerp(.10, .02, k), lerp(-.08, 0, k), .15), lens=58, fstop=2.2, foco=(-.1, -.2, .25), roll=lerp(5, -2, k))
        else:
            k = p01_(t, Q['tapa'], 3.0)
            z = eio(p01_(t, C['dibujo'] - .1, 1.0))
            encuadrar(cam, Vector((lerp(-.9, .15, k), lerp(-2.4, -1.5, k), lerp(4.9, 5.0, k) - .75 * z)) + resp, (0, .04, .2), lens=50, fstop=2.8, foco=(0, 0, .3), roll=lerp(-7, 3, k))
    elif t < Q['tienda']:                                                        # la compra: pasan el día y la noche
        u = t - Q['compra']
        d = Q['tienda'] - Q['compra']
        w.armado('dibujo')
        w.root.location = (.12, .12, RD + .015)
        w.root.rotation_quaternion = Quaternion((0, 0, 1), -.16)
        T = w.tel
        w.ver(T)
        T['root'].scale = (1.12,) * 3
        T['root'].rotation_euler = (math.radians(4), 0, math.radians(10))
        T['root'].location = (-.62, -.42, .16)
        w.pagina(T, lerp(0, 1.12, eio(p01_(u, .25, 1.7))), 1560 / 720)
        h = u / d                                                                # 0 mediodía · .5 noche · 1 mañana
        n = smooth(p01_(h, .18, .22)) * (1 - smooth(p01_(h, .74, .2)))
        an = math.radians(lerp(-150, 30, h))
        w.key.location = (7 * math.cos(an), -5 + 1.5 * math.sin(an * 2), 7.5 - 3.4 * math.sin(math.pi * h) ** 2)
        aim(w.key, (0, 0, .4))
        ta = math.exp(-((h - .27) / .10) ** 2) + math.exp(-((h - .86) / .08) ** 2)
        w.key.data.energy = lerp(1500, 150, n)
        w.key.data.color = [lerp(lerp(a, b, min(1, ta)), c, n) for a, b, c in zip(srgb('#FFF1DE')[:3], srgb('#FF9A5A')[:3], srgb('#7FA2FF')[:3])]
        w.rim.data.energy, w.fill.data.energy = lerp(520, 60, n), lerp(200, 14, n)
        w.mundo.inputs[1].default_value = lerp(.42, .05, n)
        w.mundo.inputs[0].default_value = [lerp(a, b, n) for a, b in zip(srgb('#CFE3F7'), srgb('#2A3C7A'))]
        k = p01_(u, 0, d)
        encuadrar(cam, Vector((lerp(-1.1, .1, k), lerp(-3.9, -3.3, k), lerp(4.9, 4.5, k))) + resp, (.0, -.10, .15), lens=50, fstop=2.8, foco=(-.6, -.5, .2), roll=lerp(-5, 3, k))
    else:                                                                        # la tienda real
        u = t - Q['tienda']
        w.armado('dibujo')
        w.root.location = (.02, -1.62, RD + .015)
        w.root.rotation_quaternion = Quaternion((0, 0, 1), -.22)
        L = w.lap
        w.ver(L)
        L['root'].location = (-.05, .75, .02)
        L['root'].rotation_euler = (0, 0, math.radians(7))
        w.pagina(L, lerp(0, .92, eio(p01_(u, .55, 1.5))), 10 / 16)
        k = eio(p01_(u, 0, 2.7))
        encuadrar(cam, Vector((lerp(-2.2, -.9, k), lerp(-7.4, -6.9, k), lerp(4.6, 4.2, k))) + resp, (.05, -.1, .62), lens=52, fstop=4, foco=(0, .6, 1.0))
    return w.sc


if __name__ == '__main__':
    A = args_render(Q['total'], os.path.join(ROOT, 'public/estudio/cuaderno/frames'))
    render_cuadros(A, 24, elegir)
