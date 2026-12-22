"""
«La cuarta gorra» — tienda real de KHAM (mayorista desde 4 combinadas). Cuatro gorras caen en pila sobre un mostrador;
con la cuarta se dan vuelta todas las etiquetas. Concepto: src/estudio/cuarta/CONCEPTO.md.

Escala: 1 unidad = ancho de una gorra. Mostrador en z=0, frente hacia -Y.
  Antes: /opt/mallas/bin/python scripts/estudio/cuarta_tex.py
  /opt/bpyenv/bin/python scripts/estudio/cuarta.py --out out/cuarta/frames --w 720 --h 1280 --samples 16
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, clamp, lerp, eio, eout, p01, srgb, link
from mathutils import Vector

FPS, DUR = 24, 24.5
TOTAL = int(FPS * DUR)
PASO = 0.235                                     # separación entre gorras apiladas
CAIDAS = [0.45, 2.20, 3.65, 6.10]                # instante en que cada gorra toca la pila
COLORES = ['#B8332A', '#E9E2D2', '#1F4F8F', '#1F7A5A']
AX, AY = 0.5, 0.57                               # semiejes de la boca
ALTO = 0.46                                      # alto de la copa
LARGO = 0.52                                     # largo de la visera
BASE = 0.30                                      # alto del exhibidor redondo


TOT, PANT = (2.35, 0.75, 1.55), (1.50, 1.50 * 1090 / 780)   # tótem: centro y tamaño de la pantalla


# ------------------------------------------------------------------ gorra
def malla_grilla(nombre, P, cierra_u=False):
    nv, nu, _ = P.shape
    f = []
    for j in range(nv - 1):
        for i in range(nu if cierra_u else nu - 1):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            f.append((a, b, b + nu, a + nu))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(P.reshape(-1, 3).tolist(), [], f)
    me.polygons.foreach_set('use_smooth', [True] * len(f))
    me.update()
    return me


def borde(a):
    return np.stack([AX * np.cos(a), AY * np.sin(a)], -1)


def copa():
    """Seis gajos con costura hundida y doble pespunte en relieve; los dos gajos de adelante, más parados."""
    nu, nv = 600, 150
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    v = np.linspace(0, 1, nv)
    A, V = np.meshgrid(a, v)
    frente = np.clip(-np.sin(A), 0, 1) ** 1.5
    phi = V * np.pi / 2
    exp = 0.70 - 0.20 * frente
    r = np.cos(phi) ** exp
    z = ALTO * (1 + 0.10 * frente) * np.sin(phi) ** 1.02
    d = np.abs((A - np.pi / 2 + np.pi / 6) % (np.pi / 3) - np.pi / 6) * np.maximum(r, 0.02) * 0.5      # distancia a la costura
    hund = -0.010 * np.exp(-(d / 0.007) ** 2)
    punt = 0.0035 * np.exp(-((d - 0.017) / 0.0035) ** 2) * (np.sin(V * 330) > -0.35)
    bombe = 0.006 * np.clip(d / 0.2, 0, 1) * np.sin(phi) ** 0.5
    R = r + (hund + punt + bombe) * 2 * np.clip(r * 6, 0, 1)
    # dobladillo de la boca con su pespunte
    R += 0.012 * np.exp(-((V - 0.045) / 0.03) ** 2) - 0.008 * np.exp(-((V - 0.10) / 0.008) ** 2)
    P = np.stack([AX * R * np.cos(A), AY * R * np.sin(A), z], -1)
    return malla_grilla('copa', P, True)


def visera():
    ns, nq = 240, 70
    s = np.linspace(-1, 1, ns)
    a = -np.pi / 2 + s * math.radians(66)
    base = borde(a) * 0.985
    q = np.linspace(0, 1, nq)
    largo = LARGO * (1 - np.abs(s) ** 3.2) ** 0.62
    P = np.zeros((nq, ns, 3))
    for j, k in enumerate(q):
        x = base[:, 0] * (1 + 0.10 * k * (1 - np.abs(s) ** 4))
        y = base[:, 1] - largo * k
        costura = 0.0022 * (np.sin(k * 7 * 2 * np.pi) > 0.86) * (k < 0.97)
        P[j] = np.stack([x, y, 0.035 - 0.42 * x ** 2 - 0.05 * k + 0.03 * k ** 2 + costura], -1)
    return malla_grilla('visera', P)


def m_tela(nombre, color):
    """Sarga: diagonal fina en relieve, con el color apenas irregular."""
    m = principled(nombre, color, rough=0.86)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Sheen Weight'].default_value = 0.35
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave')
    w.bands_direction = 'DIAGONAL'
    w.inputs['Scale'].default_value = 62
    w.inputs['Distortion'].default_value = 0.6
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 7, 8
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    c = srgb(color)
    mix.inputs[6].default_value = tuple(x * 0.72 for x in c[:3]) + (1,)
    mix.inputs[7].default_value = tuple(min(1, x * 1.12) for x in c[:3]) + (1,)
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.22, 0.004
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    nt.links.new(n.outputs['Fac'], mix.inputs['Factor'])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    nt.links.new(w.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


class Gorras:
    """Una sola malla para todas; el color va en el objeto."""
    def __init__(self, sc):
        self.sc, self.copa, self.vis = sc, copa(), visera()
        self.mat = {}
        self.forro = principled('forro', '#1C1A1D', rough=0.9)
        for me in (self.copa, self.vis):
            me.materials.append(self.forro)
        self.boton = cyl('boton', 0.032, 0.022, (0, 0, 0), self.forro, verts=40, bevel=0.010).data
        self.ojal = None
        bpy.ops.mesh.primitive_torus_add(major_radius=0.015, minor_radius=0.0042, major_segments=28, minor_segments=10)
        o = bpy.context.active_object
        self.ojal = o.data
        self.ojal.materials.append(self.forro)
        for x in list(bpy.context.scene.collection.objects):
            if x.data in (self.boton, self.ojal):
                bpy.data.objects.remove(x)

    def color(self, c):
        if c not in self.mat:
            self.mat[c] = m_tela('tela' + c, c)
        return self.mat[c]

    def nueva(self, c, simple=False):
        raiz = link(self.sc, bpy.data.objects.new('gorra', None))
        m = self.color(c)

        def pieza(me, loc=(0, 0, 0), rot=None):
            ob = link(self.sc, bpy.data.objects.new(me.name, me))
            ob.material_slots[0].link = 'OBJECT'
            ob.material_slots[0].material = m
            ob.parent, ob.location = raiz, loc
            if rot is not None:
                ob.rotation_euler = rot
            return ob
        k = pieza(self.copa)
        v = pieza(self.vis)
        if not simple:
            for ob, g in ((k, 0.010), (v, 0.022)):
                md = ob.modifiers.new('esp', 'SOLIDIFY')
                md.thickness, md.offset = g, -1
            bv = v.modifiers.new('bv', 'BEVEL')
            bv.width, bv.segments = 0.007, 3
        pieza(self.boton, (0, 0, ALTO + 0.005))
        for i in range(6):
            a = math.radians(60 * i)
            fr = max(0, -math.sin(a)) ** 1.5
            ph = 0.70 * math.pi / 2
            r = math.cos(ph) ** (0.70 - 0.20 * fr)
            p = Vector((AX * r * math.cos(a), AY * r * math.sin(a), ALTO * (1 + 0.10 * fr) * math.sin(ph) ** 1.02))
            n = Vector((math.cos(a) * 0.75, math.sin(a) * 0.75, 0.85)).normalized()
            pieza(self.ojal, p + n * 0.003, n.to_track_quat('Z', 'Y').to_euler())
        return raiz


# ------------------------------------------------------------------ tienda
def etiqueta(sc, M, padre):
    """Cartulina colgada del centro de la visera: gira sobre su hilo. Frente MINORISTA, dorso MAYORISTA."""
    eje = link(sc, bpy.data.objects.new('eje', None))
    eje.parent = padre
    eje.location = (0, -AY - LARGO + 0.004, -0.005)
    w, h = 0.40, 0.145
    for cara, mat, y, rz in (('min', M['min'], -0.0035, 0), ('may', M['may'], 0.0035, math.pi)):
        me = bpy.data.meshes.new(cara)
        me.from_pydata([(-w / 2, 0, -h), (w / 2, 0, -h), (w / 2, 0, 0), (-w / 2, 0, 0)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            uv.data[i].uv = c
        me.materials.append(mat)
        ob = link(sc, bpy.data.objects.new(cara, me))
        ob.parent, ob.location, ob.rotation_euler = eje, (0, y, -0.028), (0, 0, rz)
    c = box(sc, 'carton', (w, 0.006, h), (0, 0, -0.028 - h / 2), M['papel'], bevel=0.002)
    c.parent = eje
    hilo = cyl('hilo', 0.0025, 0.05, (0, 0, -0.012), M['hilo'], verts=8)
    hilo.parent = eje
    return eje


def armar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    setup_render(sc)
    G = Gorras(sc)
    tex = os.path.abspath('out/cuarta/tex')
    M = {
        'min': image_mat('min', f'{tex}/minorista.png', rough=0.7)[0], 'may': image_mat('may', f'{tex}/mayorista.png', rough=0.7)[0],
        'papel': principled('papel', '#EFE8DA', rough=0.8), 'hilo': principled('hilo', '#D9CDB4', rough=0.9),
        'mostrador': madera('mostrador', '#B98B5E', '#A87C50', escala=0.7, rough=0.38),
        'estante': madera('estante', '#CBA275', '#BB9262', escala=0.8, rough=0.5),
        'pared': yeso('pared', '#EDE7DC'), 'metal': metal('metal', '#2A2A2C', rough=0.4),
    }
    box(sc, 'mostrador', (6.4, 2.6, 0.16), (0, 0.1, -0.08), M['mostrador'], bevel=0.02)
    box(sc, 'frente', (6.2, 0.06, 3.0), (0, -1.12, -1.68), M['mostrador'], bevel=0.01)
    cyl('exhibidor', 0.46, 0.035, (0, 0, BASE - 0.0175), M['metal'], bevel=0.008)
    cyl('poste', 0.035, BASE, (0, 0, BASE / 2), M['metal'])
    cyl('pie', 0.3, 0.03, (0, 0, 0.015), M['metal'], bevel=0.008)
    box(sc, 'pared', (16, 0.2, 10), (0, 3.2, 2.2), M['pared'])
    # pared de gorras: seis estantes con pilas cortas, siempre lisas
    rng = random.Random(3)
    paleta = ['#B8332A', '#E9E2D2', '#1F4F8F', '#1F7A5A', '#26262A', '#D9A441', '#7FA7C4', '#C9C3B8', '#5B3A2E', '#663ADA']
    for r in range(6):
        z = -0.55 + r * 0.98
        box(sc, 'estante', (9.0, 0.95, 0.055), (0, 2.6, z), M['estante'], bevel=0.008)
        for c in range(7):
            x = (c - 3) * 1.22
            col = rng.choice(paleta)
            for k in range(rng.choice((1, 2, 2))):
                g = G.nueva(col, simple=True)
                g.location, g.rotation_euler = (x + rng.uniform(-.04, .04), 2.62, z + 0.10 + k * 0.17), (0, 0, rng.uniform(-.22, .22))
    for x in (-4.4, 4.4):
        box(sc, 'lat', (0.06, 0.95, 7), (x, 2.6, 2.4), M['metal'], bevel=0.006)
    # tótem con la web real de KHAM (la imagen nítida se pega en Remotion con las esquinas de cuarta_esquinas.py)
    box(sc, 'totem', (PANT[0] + 0.14, 0.10, PANT[1] + 0.14), (TOT[0], TOT[1] + 0.055, TOT[2]), M['metal'], bevel=0.03)
    for dx in (-0.55, 0.55):         # cuelga del techo con dos varillas
        cyl('varilla', 0.012, 4.0, (TOT[0] + dx, TOT[1] + 0.055, TOT[2] + PANT[1] / 2 + 2.05), M['metal'], verts=16)
    pant, _ = image_mat('web', f'{tex}/web.png', rough=0.25, emit=0.9)
    me = bpy.data.meshes.new('pantalla')
    a, b = PANT[0] / 2, PANT[1] / 2
    me.from_pydata([(-a, 0, -b), (a, 0, -b), (a, 0, b), (-a, 0, b)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    me.materials.append(pant)
    link(sc, bpy.data.objects.new('pantalla', me)).location = TOT
    pila = []
    for i, c in enumerate(COLORES):
        g = G.nueva(c)
        pila.append((g, etiqueta(sc, M, g)))
    cielo_color(sc, '#DCE8F5', 0.55)
    area(sc, 'ventana', 3.2, 330, '#FFF3DF', (-4.2, -3.0, 3.6), (0, 0.2, 0.7), sy=3.2)
    area(sc, 'relleno', 3.0, 90, '#E4EEFF', (4.2, -2.6, 1.8), (0, 0, 0.8))
    area(sc, 'pared_luz', 4.0, 260, '#FFF6E8', (0, 0.6, 5.6), (0, 3.0, 1.6), sy=1.2)
    cam, _ = camara(sc)

    def pose(t):
        """Caída con rebote chico; cada golpe comprime la pila que ya estaba."""
        apr = 0.0
        for i, (g, eje) in enumerate(pila):
            tc = CAIDAS[i]
            z0 = BASE + 0.03 + i * PASO
            golpe = sum(0.028 * math.exp(-(t - q) * 9) * math.sin(min(math.pi, (t - q) * 16)) * (i + 1) / 4 for q in CAIDAS[i + 1:] if t > q)
            if t < tc:
                if i == 3:       # la cuarta queda flotando en cámara lenta y después cae
                    k = p01(t, 4.7, tc - 0.24 - 4.7)
                    alto = 5.0 if t < 4.7 else lerp(1.35, 0.98, eout(k)) if t < tc - 0.24 else 0.98 * (1 - ((t - tc + 0.24) / 0.24) ** 2)
                else:
                    alto = 9.0 * (tc - t) ** 2 + 1.2 * (tc - t)
                rot = (0.10 * alto, 0.16 * alto * (-1) ** i, 0.5 * alto * (-1) ** i)
            else:
                u = t - tc
                alto = 0.075 * abs(math.sin(min(u, 0.42) / 0.21 * math.pi)) * math.exp(-u * 6)
                rot = (0, 0.05 * math.exp(-u * 6) * math.sin(u * 22), (-1) ** i * 0.03)
            g.location = (0.012 * (-1) ** i, 0, z0 + alto - golpe)
            g.rotation_euler = rot
            # etiqueta: vaivén por el golpe y media vuelta en cascada, de abajo hacia arriba
            ult = max([q for q in CAIDAS if q <= t], default=None)
            sw = 0.5 * math.exp(-(t - ult) * 3.2) * math.sin((t - ult) * 11 + i) if ult is not None else 0
            k = p01(t, CAIDAS[3] + 0.10 + 0.09 * i, 0.62)
            giro = math.pi * (eout(k, 3) + 0.10 * math.sin(k * math.pi * 2) * (1 - k))
            eje.rotation_euler = (sw * 0.6 - rot[0], -rot[1], giro + sw * 0.35)
        return apr

    def cam_en(t):
        c4 = CAIDAS[3]
        if t < 2.05:                     # una: bien de cerca, a la altura de la visera
            k = eout(p01(t, 0.35, 0.5))
            encuadrar(cam, (lerp(0.75, 0.6, k), lerp(-3.3, -3.55, k), 0.95), (0, -0.25, 0.44), lens=52, fstop=2.0, foco=(0, -0.8, 0.4))
        elif t < 3.5:                    # dos: del otro lado
            k = eout(p01(t, 2.1, 0.5))
            encuadrar(cam, (lerp(-1.75, -1.6, k), lerp(-3.5, -3.7, k), 1.15), (0, -0.25, 0.55), lens=50, fstop=2.0, foco=(0, -0.8, 0.5))
        elif t < 4.75:                   # tres: de frente, un poco más lejos
            k = eout(p01(t, 3.55, 0.5))
            encuadrar(cam, (0.85, lerp(-4.2, -4.5, k), 1.6), (0, -0.25, 0.78), lens=52, fstop=2.2, foco=(0, -0.8, 0.6))
        elif t < c4 - 0.24:              # la cuarta, desde abajo
            k = p01(t, 4.75, c4 - 0.24 - 4.75)
            encuadrar(cam, (lerp(-1.1, -0.8, k), -3.1, 0.75), (0, -0.1, 1.72), lens=42, fstop=2.0, foco=(0, -0.6, 2.0))
        elif t < 7.85:                   # impacto y vuelta de las etiquetas
            k = p01(t, c4 - 0.24, 7.85 - c4 + 0.24)
            encuadrar(cam, (lerp(0.1, 0.0, k), lerp(-5.0, -4.45, eio(k)), 1.0), (0, -0.4, 0.80), lens=52, fstop=2.4, foco=(0, -1.05, 0.8))
        elif t < 9.75:                   # travelling de la pila a la web real
            k = eio(p01(t, 7.85, 1.85))
            encuadrar(cam, (lerp(-0.6, 1.75, k), lerp(-4.6, -4.4, k), 1.35), (lerp(0.75, 2.05, k), 0.0, lerp(1.1, 1.38, k)), lens=lerp(40, 44, k), fstop=2.8,
                      foco=(lerp(0.0, 2.35, k), lerp(-0.8, 0.75, k), 1.3))
        elif t < 13.45:                  # la web, de cerca
            k = p01(t, 9.75, 3.7)
            encuadrar(cam, (lerp(2.95, 2.75, k), lerp(-3.5, -2.9, eio(k)), 1.75), (2.35, 0.75, lerp(1.62, 1.72, k)), lens=52, fstop=4.0)
        elif t < 15.55:                  # macro: etiqueta, pespunte y visera
            k = p01(t, 13.45, 2.1)
            encuadrar(cam, (lerp(-1.15, -0.75, k), -2.75, lerp(1.15, 1.0, k)), (lerp(-0.1, 0.03, k), -0.9, lerp(0.86, 0.74, k)), lens=80, fstop=2.0, foco=(0, -1.08, 0.75))
        elif t < 18.05:                  # sube por las cuatro etiquetas
            k = eio(p01(t, 15.55, 2.5))
            encuadrar(cam, (lerp(1.5, 1.1, k), -3.0, lerp(0.35, 1.45, k)), (0.02, -0.9, lerp(0.50, 0.95, k)), lens=70, fstop=2.2, foco=(0, -1.08, lerp(0.45, 1.0, k)))
        else:                            # cierre: la pared entera
            k = p01(t, 18.05, DUR - 18.05)
            encuadrar(cam, (lerp(0.9, 0.95, k), lerp(-6.6, -8.4, eout(k, 2)), 1.35), (0.95, 0, lerp(0.95, 0.55, k)), lens=45, fstop=4.0, foco=(0, -0.8, 0.7))
    return sc, pose, cam_en


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/cuarta/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS)

    def elegir(t, f):
        pose(t)
        cam_en(t)
        return sc

    render_cuadros(args, FPS, elegir)
