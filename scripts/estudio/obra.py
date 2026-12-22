"""
«Obra de papel» — sistema de compras para constructoras. Maqueta de papel y cartón en stop motion (12 cuadros por segundo):
un edificio hecho con remitos se frena porque falta uno. Concepto: src/estudio/obra/CONCEPTO.md.

Escala: un piso mide 0,5. Mesa en z=0, frente del edificio en y=-0,45, la cámara mira a +Y.
  Antes: python scripts/estudio/obra_tex.py  (pide pillow, fonttools y brotli)
  /opt/bpyenv/bin/python scripts/estudio/obra.py --out out/obra/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, math, clamp, lerp, eio, eout, eback, p01, srgb, link, nueva_escena
from mathutils import Vector

FPS, DUR = 12, 30.0
TOTAL = int(FPS * DUR)
TEX = os.path.join(ROOT, 'public', 'estudio', 'obra', 'tex')
FH, PISOS = 0.50, 6
XS = (-0.57, 0.0, 0.57)
PW, PH = 0.55, 0.445
FRENTE = -0.46
HUECO = (3, 1)                  # piso y columna del remito perdido
GRUA = (1.62, -0.10)
# momentos de la historia (s), medidos sobre la voz
ENCAJA1, CRECE, FALTA, FRENA = 2.75, 3.0, 5.7, 8.3
BUSCA, CABINA, CAMION, BOLLO = 9.65, 11.35, 12.7, 14.2
ABRE, VUELVE, ENCAJA2, SIGUE, NOCHE = 15.7, 21.95, 23.0, 24.1, 25.15
NACE = {0: -9, 1: -9, 2: CRECE + 0.35, 3: CRECE + 1.45, 4: FRENA, 5: SIGUE + 0.33, 6: SIGUE + 0.75}
rng = random.Random(12)


def r12(seed, amp=1.0):
    return (random.Random(seed).random() - 0.5) * 2 * amp


# ------------------------------------------------------------------ materiales
def papel_mat(nombre, archivo=None, color='#FFFFFF', trasluz=0.35, bump=0.12, escala=(1, 1)):
    """Papel: difuso con fibra y algo de luz que lo atraviesa (se nota cuando se prenden las luces de adentro)."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.82
    b.inputs['Specular IOR Level'].default_value = 0.25
    sal = nt.nodes['Material Output']
    tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value = trasluz
    if archivo:
        tx = nt.nodes.new('ShaderNodeTexImage')
        tx.image = bpy.data.images.load(f'{TEX}/{archivo}', check_existing=True)
        if escala != (1, 1):
            uv, mp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (*escala, 1)
            nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
            nt.links.new(mp.outputs['Vector'], tx.inputs['Vector'])
        nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
        nt.links.new(tx.outputs['Color'], tr.inputs['Color'])
    else:
        b.inputs['Base Color'].default_value = tr.inputs['Color'].default_value = srgb(color)
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 60, 6
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.01
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(b.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], sal.inputs['Surface'])
    return m


def malla(sc, nombre, v, f, mat, uv=None, suave=False):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        lay = me.uv_layers.new()
        for l in me.loops:
            lay.data[l.index].uv = uv[l.vertex_index]
    for p in me.polygons:
        p.use_smooth = suave
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def hoja(sc, nombre, w, h, mat, ventanas=(), comba=0.0, uv0=(0, 0), uvk=1.0):
    """Hoja de pie en el plano XZ, centrada, con ventanas caladas y una comba leve. ventanas: (x0, z0, x1, z1) en 0..1."""
    cx = sorted({0, 1, *[i / 12 for i in range(13)], *[q for a in ventanas for q in (a[0], a[2])]})
    cz = sorted({0, 1, *[i / 8 for i in range(9)], *[q for a in ventanas for q in (a[1], a[3])]})
    v, uv, f = [], [], []
    for z in cz:
        for x in cx:
            v.append(((x - 0.5) * w, -comba * math.sin(x * math.pi) * (0.6 + 0.4 * z), (z - 0.5) * h))
            uv.append((uv0[0] + x * uvk, uv0[1] + z * uvk))
    n = len(cx)
    for j in range(len(cz) - 1):
        for i in range(n - 1):
            mx, mz = (cx[i] + cx[i + 1]) / 2, (cz[j] + cz[j + 1]) / 2
            if any(a[0] < mx < a[2] and a[1] < mz < a[3] for a in ventanas):
                continue
            k = j * n + i
            f.append((k, k + 1, k + n + 1, k + n))
    return malla(sc, nombre, v, f, mat, uv, True)


def carton(sc, nombre, w, d, h, M, loc=(0, 0, 0), rot=(0, 0, 0), padre=None):
    """Placa de cartón corrugado: caras lisas y el canto con la onda a la vista en las cuatro puntas."""
    x, y, z = w / 2, d / 2, h / 2
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(4, 5, 6, 7), (3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], f)
    me.materials.append(M['carton'])
    me.materials.append(M['canto'])
    lay = me.uv_layers.new()
    for p in me.polygons:
        a, b = [(w, d), (w, d), (w, h), (d, h), (w, h), (d, h)][p.index]
        cara = min(a, b) > 0.08                  # las tiras finas muestran la onda; las caras anchas, el liso
        p.material_index = 0 if cara else 1
        for k, li in enumerate(p.loop_indices):
            u, t = [(0, 0), (1, 0), (1, 1), (0, 1)][k]
            if cara:
                lay.data[li].uv = (u * a * 0.6, t * b * 0.6)
            else:
                lay.data[li].uv = (u * a / b * 0.0375, t) if a >= b else (t * b / a * 0.0375, u)
    ob = link(sc, bpy.data.objects.new(nombre, me))
    ob.location, ob.rotation_euler = loc, rot
    ob.parent = padre
    return ob


def recorte(sc, nombre, perfil, y, mat, canto, esp=0.03):
    """Silueta calada en cartulina gruesa (extruida en Y)."""
    n = len(perfil)
    v = [(a, y, b) for a, b in perfil] + [(a, y + esp, b) for a, b in perfil]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    ob = malla(sc, nombre, v, f, mat)
    ob.data.materials.append(canto)
    for p in ob.data.polygons:
        p.material_index = 1 if p.index > 1 else 0
    return ob


# ------------------------------------------------------------------ el remito perdido (bollo ↔ hoja)
class Bollo:
    """Hoja que se abolla de verdad: se dobla 22 veces por planos al azar (isometría), así el bollo tiene facetas de papel."""
    NX, NZ = 96, 78

    def __init__(self, sc, mat):
        u, w = np.meshgrid(np.linspace(0, 1, self.NX), np.linspace(0, 1, self.NZ))
        plana = np.stack([(u.ravel() - 0.5) * PW, np.zeros(u.size), (w.ravel() - 0.5) * PH], 1)
        r = np.random.default_rng(5)
        p = plana.copy()
        for _ in range(26):                      # cada doblez corta por el lado más largo: así queda redondo
            e = np.linalg.svd(p - p.mean(0), full_matrices=False)[2][0]
            n = e + r.normal(size=3) * 0.42
            n /= np.linalg.norm(n)
            c = p.mean(0) + n * r.uniform(-0.1, 0.45) * np.ptp(p @ n) * 0.5
            d = (p - c) @ n
            p = p - np.where(d > 0, 1.92 * d, 0)[:, None] * n
        p -= p.mean(0)
        p *= 0.082 / np.percentile(np.linalg.norm(p, axis=1), 90)
        p += r.normal(size=p.shape) * 0.0006
        self.plana, self.bola = plana, p
        f = [(j * self.NX + i, j * self.NX + i + 1, (j + 1) * self.NX + i + 1, (j + 1) * self.NX + i) for j in range(self.NZ - 1) for i in range(self.NX - 1)]
        self.ob = malla(sc, 'perdido', plana, f, mat, np.stack([u.ravel(), w.ravel()], 1).tolist())
        # arrugas que le quedan a la hoja abierta: los mismos dobleces, vistos como relieve
        self.arruga = (p[:, 1] - p[:, 1].mean()) * 0.07

    def forma(self, k):
        """k=0 bollo, k=1 hoja abierta (con arrugas)."""
        q = self.bola * (1 - k) + self.plana * k
        q[:, 1] += self.arruga * k
        self.ob.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
        self.ob.data.update()


# ------------------------------------------------------------------ set
def armar():
    sc = nueva_escena('obra')
    M = {'carton': papel_mat('carton', 'carton.jpg', trasluz=0.0), 'canto': papel_mat('canto', 'canto.jpg', trasluz=0.0, bump=0.05),
         'negro': principled('clip', '#17171B', rough=0.28, coat=0.5), 'acero': metal('acero', '#C9C9CE', 0.22),
         'hilo': principled('hilo', '#2A2320', rough=0.9)}
    for n, c in (('verde', '#5C9A58'), ('verde2', '#86B45E'), ('verde3', '#3F7C5A'), ('rojo', '#D8482F'), ('blanco', '#F7F2E6'), ('amarillo', '#F2B632'), ('azul', '#5E93AE'), ('azul2', '#8DB7C8'), ('azul3', '#B7D3D8'), ('violeta', '#7434D6'), ('tinta', '#28252B')):
        M[n] = papel_mat('p_' + n, color=c, trasluz=0.12)
    docs = [papel_mat(f'r{i}', f'r{i:02d}.jpg', trasluz=0.42) for i in range(12)]
    # mesa, cielo y ciudad de fondo
    piso = carton(sc, 'mesa', 16, 14, 0.06, M, (0, -2.4, -0.03))
    for i, (x, y, w, d, c) in enumerate(((-1.75, -0.35, 1.5, 1.5, 'verde2'), (2.3, 0.75, 1.3, 1.1, 'verde2'), (0, -1.55, 9, 0.62, 'tinta'))):
        malla(sc, f'calle{i}', [(x - w / 2, y - d / 2, 0.004), (x + w / 2, y - d / 2 + r12(i, 0.03), 0.004), (x + w / 2, y + d / 2, 0.004), (x - w / 2, y + d / 2 + r12(i + 9, 0.03), 0.004)], [(0, 1, 2, 3)], M[c])
    for i in range(9):
        x = -3.6 + i * 0.9
        malla(sc, f'raya{i}', [(x, -1.57, 0.007), (x + 0.42, -1.57 + r12(i, 0.01), 0.007), (x + 0.42, -1.52, 0.007), (x, -1.52, 0.007)], [(0, 1, 2, 3)], M['blanco'])
    cielos = {}
    for n in ('dia', 'noche'):
        cielos[n] = hoja(sc, 'cielo_' + n, 13, 10.4, papel_mat('cielo_' + n, f'cielo_{n}.jpg', trasluz=0.0, bump=0.03))
        cielos[n].location = (0, 3.6 if n == 'dia' else 3.5, 4.6)
    for k, (y, c, alt) in enumerate(((3.1, 'azul3', 2.7), (2.55, 'azul2', 2.0), (2.0, 'azul', 1.35))):
        x, perfil = -5.0, [(-5.0, 0)]
        while x < 5.0:
            w, h = rng.uniform(0.4, 0.95), alt * rng.uniform(0.6, 1.15)
            perfil += [(x, h), (x + w, h + r12(x, 0.03))]
            if rng.random() < 0.35:
                perfil += [(x + w, h * 0.8)]
            x += w
        perfil += [(x, 0)]
        recorte(sc, f'ciudad{k}', perfil, y, M[c], M['blanco'], 0.035)
    nubes = []
    for i, (x, z, s) in enumerate(((-1.7, 3.9, 0.75), (1.9, 4.7, 0.6), (0.3, 5.7, 0.9))):
        p = [(x + s * math.cos(a) * (1 + 0.18 * math.sin(a * 5 + i)), z + s * 0.42 * math.sin(a) * (1 + 0.22 * math.sin(a * 4 + i))) for a in np.linspace(0, 2 * math.pi, 34, endpoint=False)]
        nubes.append(recorte(sc, f'nube{i}', p, 1.75 + 0.2 * i, M['blanco'], M['blanco'], 0.03))
        nubes.append(tubo(sc, f'hilo_n{i}', [(x, 1.76 + 0.2 * i, z + s * 0.3), (x, 1.76 + 0.2 * i, 9)], 0.005, M['hilo'], 2))
    sol = recorte(sc, 'sol', [(-1.75 + 0.42 * math.cos(a) * (1 if i % 2 else 0.86), 5.1 + 0.42 * math.sin(a) * (1 if i % 2 else 0.86)) for i, a in enumerate(np.linspace(0, 2 * math.pi, 40, endpoint=False))], 2.3, M['amarillo'], M['blanco'])
    luna = recorte(sc, 'luna', [(-1.45 + 0.34 * math.cos(a), 4.15 + 0.34 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)], 2.3, M['blanco'], M['blanco'])

    # árboles: copa de discos de papel plegado, apilados
    def arbol(x, y, h, c, seed):
        g = link(sc, bpy.data.objects.new('arbol', None))
        g.location = (x, y, 0)
        t = cyl('tronco', 0.022, h * 0.4, (0, 0, h * 0.2), M['carton'], 10)
        t.parent = g
        for k in range(6):
            r, z0, z1 = h * 0.30 * (1 - k * 0.145), h * (0.26 + 0.115 * k), h * (0.26 + 0.115 * k + 0.20)
            n = 36
            v = [(0, 0, z1)] + [(r * (1 if i % 2 else 0.84) * math.cos(i / n * 2 * math.pi + seed + k), r * (1 if i % 2 else 0.84) * math.sin(i / n * 2 * math.pi + seed + k), z0 + (0.016 if i % 2 else 0)) for i in range(n)]
            o = malla(sc, 'copa', v, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], M[c])
            o.parent = g
        return g
    arboles = [arbol(x, y, h, c, i) for i, (x, y, h, c) in enumerate(((-1.45, -0.72, 0.62, 'verde'), (-1.95, -0.45, 0.85, 'verde3'), (-1.6, 0.35, 0.95, 'verde'), (-2.35, 0.3, 0.7, 'verde2'), (2.45, 0.5, 0.8, 'verde3'), (2.05, 1.05, 0.95, 'verde'), (-1.2, -1.02, 0.36, 'verde3'), (2.35, -0.55, 0.5, 'verde')))]

    # edificio: losa de cartón + tres remitos al frente, dos a los costados, uno atrás
    def persiana(k):
        return [((0.12, 0.30, 0.42, 0.78), (0.58, 0.30, 0.88, 0.78)), ((0.22, 0.26, 0.78, 0.80),), ((0.10, 0.12, 0.40, 0.80), (0.56, 0.34, 0.88, 0.78))][k % 3]
    pisos = []
    for i in range(PISOS + 1):
        g = link(sc, bpy.data.objects.new(f'piso{i}', None))
        carton(sc, f'losa{i}', 1.86, 1.06, 0.055, M, (0, 0, 0.0275), padre=g)
        pan = {}
        if i < PISOS:
            for c, x in enumerate(XS):
                if (i, c) == HUECO:
                    continue
                o = hoja(sc, f'pared{i}{c}', PW, PH, docs[(i * 5 + c * 3) % 12], persiana(i + c), 0.012 + 0.008 * rng.random())
                o.location, o.parent = (x, FRENTE, 0.055 + PH / 2), g
                pan[c] = o
            for s in (-1, 1):
                for k in (-1, 1):
                    o = hoja(sc, f'lado{i}{s}{k}', 0.46, PH, docs[(i * 3 + 5 + s + 2 * k) % 12], persiana(i + 1), 0.01)
                    o.location, o.rotation_euler, o.parent = (s * 0.87, k * 0.235, 0.055 + PH / 2), (0, 0, s * math.pi / 2), g
            o = hoja(sc, f'fondo{i}', 1.74, PH, M['blanco'])
            o.location, o.parent = (0, 0.47, 0.055 + PH / 2), g
            for x in (-0.285, 0.285, -0.86, 0.86):
                carton(sc, 'col', 0.05, 0.05, PH, M, (x, FRENTE + 0.045, 0.055 + PH / 2), padre=g)
        pisos.append((g, pan))
    # terraza: baranda de papel, tanque de agua de cartón y bandera
    top = pisos[PISOS][0]
    for s in (-1, 1):
        o = hoja(sc, 'baranda', 1.06, 0.13, M['blanco'])
        o.location, o.rotation_euler, o.parent = (s * 0.92, 0, 0.12), (0, 0, math.pi / 2), top
    o = hoja(sc, 'baranda_f', 1.84, 0.13, M['blanco'])
    o.location, o.parent = (0, -0.52, 0.12), top
    tq = cyl('tanque', 0.17, 0.30, (-0.45, 0.1, 0.34), M['carton'], 40)
    tq.parent = top
    for a in range(4):
        carton(sc, 'pata', 0.03, 0.03, 0.15, M, (-0.45 + 0.1 * (1 if a % 2 else -1), 0.1 + 0.1 * (1 if a > 1 else -1), 0.12), padre=top)
    mast = cyl('mastil', 0.012, 0.75, (0.45, -0.1, 0.42), M['blanco'], 12)
    mast.parent = top
    nb = 14
    v = [(0.46 + 0.52 * a / nb, 0, z) for z in (0.46, 0.78) for a in range(nb + 1)]
    band = malla(sc, 'bandera', v, [(a, a + 1, a + nb + 2, a + nb + 1) for a in range(nb)], M['violeta'], suave=True)
    band.location, band.parent = (0, -0.1, 0), top
    base_b = np.array(v)
    # isotipo original de Ítera, calado en papel blanco sobre la bandera (misma traza que CierreItera)
    iso = []
    for tr in ([(5, 31), (5, 19), (18, 6), (32, 6), (19, 19), (19, 29)], [(43, 17), (43, 29), (30, 42), (16, 42), (29, 29), (29, 19)]):
        cu = bpy.data.curves.new('iso', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.extrude = '3D', 0.0, 0.021
        cu.bevel_mode = 'ROUND'
        sp = cu.splines.new('POLY')
        sp.points.add(5)
        for q, (a, b) in zip(sp.points, tr):
            q.co = (0.60 + a / 48 * 0.24, 0, 0.74 - b / 48 * 0.24, 1)
            q.tilt = math.pi / 2
        cu.materials.append(M['blanco'])
        o = link(sc, bpy.data.objects.new('iso', cu))
        o.location, o.parent = (0, -0.108, 0), top
        iso.append(o)
    luces = []
    for i in range(PISOS):
        for x in (-0.45, 0.45):
            l = bpy.data.lights.new('interior', 'POINT')
            l.color, l.shadow_soft_size, l.energy = srgb('#FFC46B')[:3], 0.10, 0
            o = link(sc, bpy.data.objects.new('interior', l))
            o.location, o.parent = (x, -0.05, 0.32), pisos[i][0]
            luces.append((l, i, x))

    # grúa: torre y pluma reticuladas de tiras de cartón, contrapeso, cabina, hilo y clip de oficina
    gx, gy = GRUA
    H = 4.25
    for sx in (-1, 1):
        for sy in (-1, 1):
            carton(sc, 'torre', 0.035, 0.035, H, M, (gx + sx * 0.11, gy + sy * 0.11, H / 2))
    n = 17
    for k in range(n):
        z = (k + 0.5) * H / n
        ang = math.atan2(H / n, 0.22) * (1 if k % 2 else -1)
        for s in (-1, 1):
            carton(sc, 'diag', 0.33, 0.012, 0.028, M, (gx, gy + s * 0.12, z), (0, ang, 0))
            carton(sc, 'diag', 0.012, 0.33, 0.028, M, (gx + s * 0.12, gy, z), (ang, 0, 0))
    carton(sc, 'pie', 0.62, 0.62, 0.07, M, (gx, gy, 0.035))
    carton(sc, 'pie2', 0.44, 0.44, 0.07, M, (gx, gy, 0.105))
    pluma = link(sc, bpy.data.objects.new('pluma', None))
    pluma.location = (gx, gy, H + 0.05)
    for y, z in ((-0.09, 0), (0.09, 0), (0, 0.17)):
        carton(sc, 'larg', 3.7, 0.03, 0.03, M, (-1.05, y, z), padre=pluma)
    for k in range(20):
        x = -2.85 + k * 0.187
        for s in (-1, 1):
            carton(sc, 'cel', 0.012, 0.215, 0.022, M, (x + 0.09, s * 0.045, 0.085), (s * 1.08, 0, 0.35 * (1 if k % 2 else -1)), pluma)
    carton(sc, 'contrapeso', 0.32, 0.26, 0.34, M, (0.62, 0, -0.10), padre=pluma)
    cab = link(sc, bpy.data.objects.new('cabina', None))
    cab.location, cab.parent = (-0.02, -0.24, -0.16), pluma
    for s, c in ((-1, 'amarillo'), (1, 'amarillo')):
        o = hoja(sc, 'cab', 0.30, 0.32, M[c], ((0.18, 0.40, 0.82, 0.86),))
        o.location, o.parent = (0, s * 0.13, 0), cab
        o = hoja(sc, 'cab', 0.26, 0.32, M[c], ((0.15, 0.40, 0.85, 0.86),))
        o.location, o.rotation_euler, o.parent = (s * 0.15, 0, 0), (0, 0, math.pi / 2), cab
    carton(sc, 'cabt', 0.36, 0.32, 0.03, M, (0, 0, 0.175), padre=cab)
    carton(sc, 'cabp', 0.36, 0.32, 0.03, M, (0, 0, -0.165), padre=cab)
    carton(sc, 'asiento', 0.12, 0.10, 0.03, M, (0.02, 0, -0.06), padre=cab)
    carton(sc, 'respaldo', 0.03, 0.10, 0.13, M, (0.08, 0, 0.01), padre=cab)
    # clip: prisma negro abierto + dos orejas de alambre
    clip = link(sc, bpy.data.objects.new('clip', None))
    a, b, w = 0.050, 0.10, 0.17
    v = [(-w / 2, -a, 0), (w / 2, -a, 0), (w / 2, a, 0), (-w / 2, a, 0), (-w / 2, -0.004, -b), (w / 2, -0.004, -b), (w / 2, 0.004, -b), (-w / 2, 0.004, -b)]
    o = malla(sc, 'clip_c', v, [(0, 1, 2, 3), (0, 4, 5, 1), (3, 2, 6, 7)], M['negro'])
    md = o.modifiers.new('s', 'SOLIDIFY')
    md.thickness = 0.008
    o.parent = clip
    for s in (-1, 1):
        o = tubo(sc, 'oreja', [(-0.055, s * 0.006, -b), (-0.05, s * 0.055, -0.04), (-0.022, s * 0.035, 0.075), (0, s * 0.028, 0.095), (0.022, s * 0.035, 0.075), (0.05, s * 0.055, -0.04), (0.055, s * 0.006, -b)], 0.006, M['acero'], 12)
        o.parent = clip
    hilo = cyl('hilo', 0.0038, 1.0, (0, 0, 0), M['hilo'], 10)
    carro = carton(sc, 'carro', 0.16, 0.16, 0.06, M)

    # camión playo de cartón con terrones de azúcar como ladrillos
    cam_ob = link(sc, bpy.data.objects.new('camion', None))
    cam_ob.location, cam_ob.rotation_euler = (-0.95, -1.42, 0), (0, 0, 0)
    carton(sc, 'chasis', 1.10, 0.36, 0.05, M, (0, 0, 0.16), padre=cam_ob)
    for s in (-1, 1):
        o = hoja(sc, 'cabl', 0.34, 0.36, M['rojo'], ((0.34, 0.50, 0.86, 0.86),))
        o.location, o.parent = (0.44, s * 0.18, 0.36), cam_ob
        carton(sc, 'barandal', 0.72, 0.02, 0.10, M, (-0.16, s * 0.18, 0.24), padre=cam_ob)
        for x in (-0.36, 0.38):
            o = cyl('rueda', 0.115, 0.05, (x, s * 0.19, 0.115), M['tinta'], 36, rot=(math.pi / 2, 0, 0))
            o.parent = cam_ob
            o = cyl('taza', 0.055, 0.06, (x, s * 0.19, 0.115), M['carton'], 24, rot=(math.pi / 2, 0, 0))
            o.parent = cam_ob
    for x, vn in ((0.61, ((0.14, 0.50, 0.86, 0.86),)), (0.27, ())):
        o = hoja(sc, 'cabf', 0.36, 0.36, M['rojo'], vn)
        o.location, o.rotation_euler, o.parent = (x, 0, 0.36), (0, 0, math.pi / 2), cam_ob
    carton(sc, 'cabtecho', 0.38, 0.39, 0.025, M, (0.44, 0, 0.55), padre=cam_ob)
    az = noise_rough(principled('azucar', '#FFFDF8', rough=0.7), 0.7, 0.2, 180, 0.6)
    az.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.2
    for k in range(5):
        for j in range(3):
            for z in range(2 if (k + j) % 4 else 3):
                o = box(sc, 'terron', (0.10, 0.085, 0.075), (-0.42 + k * 0.118 + r12(k * 9 + j, 0.006), -0.105 + j * 0.103, 0.225 + z * 0.077), az, 0.008, 2)
                o.rotation_euler, o.parent = (0, 0, r12(k + j * 7 + z, 0.10)), cam_ob

    remito1 = hoja(sc, 'remito1', PW, PH, docs[(1 * 5 + 2 * 3) % 12], (), 0.02)
    perdido = Bollo(sc, papel_mat('perdido', 'perdido.jpg', trasluz=0.30, bump=0.05))
    move_loose_objects(sc)
    cam, _ = camara(sc)
    cielo_color(sc, '#DCE9F2', 0.5)
    w = sc.world.node_tree.nodes['Background']
    sol_l, _ = area(sc, 'sol_l', 1.4, 900, '#FFE7C2', (-4.2, -5.0, 6.2), (0, 0, 1.4))
    rel, _ = area(sc, 'relleno', 4.0, 170, '#DDEBFF', (4.2, -5.2, 3.0), (0, 0, 1.6))
    fon, _ = area(sc, 'fondo_l', 5.0, 330, '#FFF6E6', (0, 0.4, 7.4), (0, 3.2, 3.2), sy=1.2)
    ban, _ = area(sc, 'bandera_l', 0.3, 0, '#FFE2B8', (0.3, -2.2, 3.0), (0.7, -0.1, 3.7), spread=50)
    flash, _ = area(sc, 'flash', 0.5, 0, '#FFFFFF', (0.3, -3.2, 1.6), (0, -1.0, 0.9))

    def gancho(t):
        """(x, y, z) del clip y hamaca. La carga cuelga 0,1 por debajo."""
        y = FRENTE - 0.10
        sw = 0
        if t < ENCAJA1:
            k = eio(p01(t, 0.35, 1.9))
            x, z = lerp(-0.1, XS[2], eio(p01(t, 1.0, 1.4))), lerp(0.62, 1.42, k)
            z = lerp(z, 1.10, eio(p01(t, 2.3, 0.45)))
            y = lerp(-0.95, FRENTE - 0.012, eio(p01(t, 1.5, 1.2)))
            sw = 0.07 * math.sin(t * 5.5) * (1 - p01(t, 2.2, 0.5))
        elif t < FALTA:
            q = p01(t, ENCAJA1, 0.4)
            x, z = XS[2] + 0.75 * math.sin((t - ENCAJA1) * 3.0) - 0.75, lerp(1.10, 3.3, eio(q))
            y = -0.75
        elif t < VUELVE:
            x, z, y = 0.0, lerp(3.3, 2.28, eio(p01(t, FALTA + 0.1, 0.9))), -0.72
            sw = 0.24 * math.exp(-max(0, t - FALTA - 0.9) * 0.22) * math.sin((t - FALTA) * 3.4)
        else:
            k = eio(p01(t, VUELVE, 0.95))
            x, z = 0.0, lerp(0.8, 3 * FH + 0.055 + PH + 0.09, k)
            y = lerp(-1.35, FRENTE - 0.012, eio(p01(t, VUELVE + 0.3, 0.75)))
            sw = 0.10 * math.sin((t - VUELVE) * 6) * (1 - p01(t, VUELVE + 0.4, 0.5))
            if t > ENCAJA2 + 0.2:
                q = eio(p01(t, ENCAJA2 + 0.2, 0.8))
                x, y, z = lerp(0, -0.9, q), lerp(y, -0.8, q), lerp(z, 3.75, q)
        return x, y, z, sw

    def pose(t, f):
        j = f                                    # el temblor cambia en cada cuadro: es una maqueta movida a mano
        noche = t >= NOCHE - 0.42
        for i, (g, pan) in enumerate(pisos):
            a = NACE[i]
            if i == PISOS or i > 3:
                a2 = a
            else:
                a2 = a
            u = t - a2
            g.hide_render = u < 0
            vis = u >= 0
            for h_ in g.children_recursive:
                h_.hide_render = not vis
            z = i * FH
            caida = 0.62 * (1 - eout(clamp(u / 0.25), 2)) if u < 0.25 else 0.018 * math.exp(-(u - 0.25) * 9) * abs(math.sin((u - 0.25) * 22))
            g.location = (r12(f'x{i}{j // 2}', 0.0016), r12(f'y{i}{j // 2}', 0.0012), z + caida)
            tor = 0.0
            if i == 4 and FRENA <= t < SIGUE:    # la losa que no puede apoyar: queda torcida y sin paredes
                tor = 0.075 * eback(p01(t, FRENA + 0.2, 0.4)) + 0.006 * math.sin(t * 3)
            g.rotation_euler = (0, tor, r12(f'r{i}{j // 2}', 0.0022) + 0.012 * r12(i * 7))
            for c, o in pan.items():
                n0 = a2 + 0.28 + 0.11 * c if i > 1 else -9
                if i == 4:
                    n0 = SIGUE + 0.05 + 0.06 * c
                o.hide_render = not vis or t < n0
                if (i, c) == (1, 2):
                    o.hide_render = t < ENCAJA1
                q = p01(t, n0, 0.18)
                o.rotation_euler = (-0.9 * (1 - eout(q)) + r12(f'{i}{c}{j // 2}', 0.006), 0, 0.012 * r12(i * 3 + c))
        x, y, z, sw = gancho(t)
        clip.location = (x + sw * 1.2, y, z + 0.09)
        clip.rotation_euler = (0, -sw, 0)
        topz = H + 0.0
        c0, c1 = Vector((x, y, topz)), Vector((x + sw * 1.2 - 0.09 * sw, y, z + 0.18))
        d = c0 - c1
        hilo.location, hilo.scale = (c0 + c1) / 2, (1, 1, d.length)
        hilo.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        # la pluma gira hasta quedar encima del gancho
        dx, dy = x - gx, y - gy
        pluma.rotation_euler = (0, 0, math.atan2(-dy, -dx) + r12(f'p{j // 2}', 0.002))
        carro.location, carro.rotation_euler = (x, y, topz + 0.02), (0, 0, pluma.rotation_euler.z)
        remito1.hide_render = t >= ENCAJA1
        remito1.location = (x + sw * 1.2 + 0.30 * sw, y, z - PH / 2 + 0.02)
        remito1.rotation_euler = (0.03 * math.sin(t * 7), -sw * 1.2 + r12(f'q{j}', 0.008), 0.10 * math.sin(t * 2.1) * (1 - p01(t, 2.0, 0.6)))
        # el perdido
        ob = perdido.ob
        ob.hide_render = t < BUSCA - 0.1
        if t < ABRE:
            perdido.forma(0)
            ob.location, ob.rotation_euler = (-0.50, -1.60, 0.074), (0.4, 0.2, 0.8)
        elif t < VUELVE:
            u = t - ABRE
            salto = p01(u, 0.0, 0.45)
            pasos = [0, 0, 0.10, 0.22, 0.30, 0.52, 0.66, 0.84, 0.93, 1.0]
            perdido.forma(pasos[min(len(pasos) - 1, max(0, int((u - 0.35) * 9)))])
            ob.location = (lerp(-0.50, 0, eio(salto)), lerp(-1.60, -1.35, salto), lerp(0.074, 0.55, eio(salto)) + 0.25 * math.sin(math.pi * salto) + r12(f'o{j}', 0.002))
            ob.rotation_euler = (lerp(0.4, 0, eout(p01(u, 0.3, 1.0))), lerp(0.2, 0, eout(p01(u, 0.3, 1.0))) + 0.02 * math.sin(t * 2), lerp(0.8, 0, eout(p01(u, 0.3, 1.0))))
        else:
            perdido.forma(1.0)
            ob.location = (x + sw * 1.4, y, z - PH / 2 + 0.02)
            ob.rotation_euler = (0, -sw * 1.2, 0)
            if t >= ENCAJA2:
                ob.location, ob.rotation_euler = (0, FRENTE, 3 * FH + 0.055 + PH / 2), (0, r12(f'z{j // 3}', 0.004), 0)
        clip_abajo = ABRE <= t < VUELVE
        for o in clip.children:
            o.hide_render = clip_abajo
        hilo.hide_render = clip_abajo
        # camión: llega en su plano
        cam_ob.location.x = -0.95 if 7.25 <= t < NOCHE else -6.0
        # árboles y nubes con vida de maqueta
        for i, o in enumerate(arboles):
            o.rotation_euler = (r12(f'a{i}{j // 3}', 0.02), r12(f'b{i}{j // 3}', 0.02), 0)
        for i, o in enumerate(nubes):
            o.location.x = 0.10 * math.sin(t * 0.35 + i // 2)
            o.hide_render = noche and i < 2          # deja lugar a la luna
        # bandera
        q = base_b.copy()
        s = (q[:, 0] - 0.46) / 0.52
        q[:, 1] = 0.05 * s * np.sin(s * 7 - t * 7)
        band.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
        band.data.update()
        for o in iso:
            o.rotation_euler.z = -0.05 * math.sin(t * 7)
        # luz: de día a noche cuando cae la hoja nueva del cielo
        cielos['noche'].hide_render = not noche
        cielos['noche'].location.z = 4.6 + 9 * (1 - eout(p01(t, NOCHE - 0.42, 0.42)))
        kn = p01(t, NOCHE - 0.30, 0.45)
        sol.hide_render, luna.hide_render = kn > 0.5, kn <= 0.5
        sol_l.energy, sol_l.color = lerp(1080, 330, kn), srgb('#FFE7C2' if kn < 0.5 else '#A9B6FF')[:3]
        rel.energy, fon.energy = lerp(110, 90, kn), lerp(330, 260, kn)
        w.inputs['Strength'].default_value = lerp(0.36, 0.10, kn)
        for l, i, xx in luces:
            on = t > SIGUE + 0.10 * i + (0.05 if xx > 0 else 0)
            l.energy = (9.0 if kn > 0.5 else 6.0) * on * (0.92 + 0.08 * r12(f'l{i}{xx}{j // 2}'))
        ban.energy = 13 * (kn > 0.5)
        flash.energy = 260 if ABRE + 2.2 <= t < ABRE + 2.3 else 0

    def cam_en(t, f):
        s = (r12(f'cx{f}', 0.003), 0, r12(f'cz{f}', 0.003))
        if t < CRECE:                            # macro: sigue al remito
            x, y, z, _ = gancho(t)
            k = p01(t, 0, CRECE)
            pos, obj, le, fs, fo = (lerp(-0.55, 0.15, k), lerp(-2.7, -2.75, k), z - 0.05), (x * 0.75, -0.5, z - 0.13), 52, 2.2, (x, y, z - 0.2)
        elif t < FALTA:                          # el edificio crece, contrapicado
            k = p01(t, CRECE, FALTA - CRECE)
            pos, obj, le, fs, fo = (lerp(-2.0, -1.3, k), lerp(-4.4, -5.0, k), 0.55), (0.05, 0, lerp(1.0, 1.45, k)), 34, 4.0, (0, FRENTE, 1.4)
        elif t < 7.25:                           # el hueco, de frente
            k = p01(t, FALTA, 7.25 - FALTA)
            pos, obj, le, fs, fo = (0.45, lerp(-3.4, -2.7, eio(k)), 2.05), (0, -0.4, 1.88), 48, 2.4, (0, FRENTE, 1.85)
        elif t < BUSCA:                          # todo frenado: general con la losa torcida
            k = p01(t, 7.25, BUSCA - 7.25)
            pos, obj, le, fs, fo = (lerp(1.9, 2.15, k), -6.0, 2.5), (0.25, 0, 1.95), 36, 4.5, (0, FRENTE, 1.9)
        elif t < CABINA:                         # a ras del piso entre los árboles
            k = p01(t, BUSCA, CABINA - BUSCA)
            pos, obj, le, fs, fo = (lerp(-2.75, -2.15, k), lerp(-2.0, -1.9, k), 0.32), (lerp(-1.2, -0.6, k), 0, 0.55), 35, 2.4, (-1.3, -0.8, 0.4)
        elif t < CAMION:                         # la cabina de la grúa, vacía
            k = p01(t, CABINA, CAMION - CABINA)
            pos, obj, le, fs, fo = (lerp(0.35, 0.65, k), -2.1, 4.45), (1.52, -0.3, 4.10), 50, 2.4, (1.5, -0.35, 4.1)
        elif t < BOLLO:                          # el camión
            k = p01(t, CAMION, BOLLO - CAMION)
            pos, obj, le, fs, fo = (lerp(0.35, 0.05, k), -3.1, 0.95), (-0.92, -1.4, 0.30), 48, 2.8, (-0.9, -1.55, 0.3)
        elif t < ABRE:                           # al lado de la rueda: el bollo
            k = p01(t, BOLLO, ABRE - BOLLO)
            pos, obj, le, fs, fo = (lerp(-0.02, -0.12, k), lerp(-2.55, -2.3, eio(k)), 0.24), (-0.52, -1.58, 0.13), 60, 2.0, (-0.50, -1.65, 0.09)
        elif t < VUELVE:                         # se abre y posa para la foto
            k = eio(p01(t, ABRE, 1.2))
            q = p01(t, ABRE + 1.2, VUELVE - ABRE - 1.2)
            pos, obj, le, fs, fo = (lerp(-0.12, 0.0, k), lerp(-2.6, lerp(-2.95, -2.75, q), k), lerp(0.3, 0.62, k)), (lerp(-0.45, 0, k), -1.35, lerp(0.2, 0.50, k)), 50, 2.8, (lerp(-0.45, 0, k), -1.37, 0.5)
        elif t < SIGUE:                          # vuelve a su lugar
            x, y, z, _ = gancho(min(t, ENCAJA2))
            k = p01(t, VUELVE, SIGUE - VUELVE)
            pos, obj, le, fs, fo = (lerp(-0.9, -0.5, k), -3.3, max(0.9, z + 0.1)), (0, -0.45, z - 0.18), 46, 2.6, (0, y, z - 0.2)
        elif t < NOCHE:                          # la obra sigue: contrapicado
            k = p01(t, SIGUE, NOCHE - SIGUE)
            pos, obj, le, fs, fo = (lerp(-1.5, -1.7, k), lerp(-5.0, -5.8, eio(k)), 0.7), (0.1, 0, lerp(1.9, 2.1, k)), 33, 4.5, (0, FRENTE, 2)
        else:                                    # noche, edificio entero
            k = p01(t, NOCHE, DUR - NOCHE)
            pos, obj, le, fs, fo = (lerp(-1.1, -0.5, k), lerp(-7.4, -8.0, eout(k)), 1.7), (0.18, 0, lerp(1.72, 1.36, eio(k))), 40, 5.6, (0, FRENTE, 2)
        encuadrar(cam, tuple(a + b for a, b in zip(pos, s)), obj, lens=le, fstop=fs, foco=fo)
    return sc, pose, cam_en


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/obra/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS, look='AgX - Medium High Contrast')
    sc.view_settings.exposure = -0.08

    def elegir(t, f):
        pose(t, f)
        cam_en(t, f)
        return sc
    render_cuadros(args, FPS, elegir)
