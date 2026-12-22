"""
«Novedades de la versión 2027» — 1° de enero a la mañana: una computadora vieja con gorrito de fiesta actualiza un negocio.
Concepto: src/estudio/novedades/CONCEPTO.md. La pantalla se dibuja cuadro a cuadro en novedades_ui.py y se ve en un tubo curvo real.
Escala: 1 unidad = 10 cm. El mostrador está en z=0 y la cámara mira a +Y.

  Antes: python scripts/estudio/novedades_tex.py
  /opt/bpyenv/bin/python scripts/estudio/novedades.py --out out/novedades/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys
import tempfile

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import novedades_ui as ui
from novedades_ui import AVISO, CLIC, DOM, ARCH, STOCK, PRECIO, LISTO, DUR
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, math, clamp, lerp, eio, eout, p01, srgb, link, move_loose_objects, nueva_escena
import bmesh
from mathutils import Euler, Vector

FPS = 24
TOTAL = int(FPS * DUR)
TEX = os.path.join(ROOT, 'public', 'estudio', 'novedades', 'tex')
TMP = tempfile.mkdtemp()
SW, SH, SZ = 3.24, 2.43, 2.62          # pantalla: ancho, alto y altura del centro
POP = LISTO + 0.75                     # termina de instalar: papel picado
CINCO = ('#E8487A', '#F6B92E', '#1E9C9A', '#F2F0E6', '#5B6FD8', '#EF6A3A')
rng = random.Random(27)


def malla(sc, nombre, v, f, mat, uv=None, suave=False):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        lay = me.uv_layers.new()
        for l in me.loops:
            lay.data[l.index].uv = uv[l.vertex_index]
    for p in me.polygons:
        p.use_smooth = suave
    if mat:
        for m in (mat if isinstance(mat, list) else [mat]):
            me.materials.append(m)
    return link(sc, bpy.data.objects.new(nombre, me))


def rrect(w, h, r, y, z, n=10):
    """Contorno de rectángulo redondeado en el plano XZ."""
    p = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            p.append((cx + r * math.cos(a), y, z + cz + r * math.sin(a)))
    return p


def piel(sc, nombre, aros, mat, tapa0=False, tapa1=False):
    n = len(aros[0])
    v = [p for a in aros for p in a]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(aros) - 1) for i in range(n)]
    if tapa0:
        f.append(tuple(range(n)))
    if tapa1:
        f.append(tuple((len(aros) - 1) * n + i for i in reversed(range(n))))
    ob = malla(sc, nombre, v, f, mat, suave=True)
    m = ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    m.keep_sharp = True
    return ob


def normales(ob):
    """Normales hacia afuera (el vidrio con normales al revés se ve negro)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()


def comba(u, v):
    """Curva del vidrio: u, v en -1..1; el centro sale hacia la cámara."""
    return -0.02 - 0.17 * (1 - 0.55 * u * u - 0.45 * v * v)


def en_pantalla(px, py, fuera=0.0):
    """Punto del mundo que corresponde a un píxel (640×480) de la interfaz."""
    u, v = px / 320 - 1, 1 - py / 240
    return Vector((u * SW / 2, comba(u, v) - fuera, SZ + v * SH / 2))


def armar():
    sc = nueva_escena('novedades')
    M = {'plast': noise_rough(principled('plast', '#D9CDB2', rough=0.42), 0.42, 0.10, 60, 0.05), 'plast2': noise_rough(principled('plast2', '#C8BB9E', rough=0.5), 0.5, 0.1, 60, 0.05),
         'tecla': principled('tecla', '#E6DCC6', rough=0.38), 'tecla2': principled('tecla2', '#B9AD94', rough=0.4), 'roja': principled('roja', '#D8432F', rough=0.35), 'negro': principled('negro', '#1B1A1E', rough=0.45),
         'mesa': madera('mesa', '#C48D58', '#B27E4B', 2.2, 0.35), 'pared': noise_rough(yeso('pared', '#86B3C6', escala=14, bump=0.10), 0.8, 0.1, 6), 'est': madera('est', '#8A5A34', '#6A4124', 1.5),
         'vid': vidrio('copa', '#FBFFFC', 0.01), 'oro': metal('oro', '#D9A441', 0.25), 'corcho': noise_rough(principled('corcho', '#C79A68', rough=0.9), 0.9, 0.1, 12, 0.5)}
    PAP = [principled(f'pap{i}', c, rough=0.6) for i, c in enumerate(CINCO)]

    M['papel'], M['acero'] = principled('papel', '#F4EEDF', rough=0.8), metal('acero', '#C9C6C0', 0.3)
    COL = [noise_rough(principled(f'col{i}', c, rough=0.55), 0.55, 0.12, 20, 0.08) for i, c in enumerate(('#D9583B', '#2F8C8A', '#F0DDB8', '#E9A93A', '#7C3F58', '#4C6FA8', '#3F7A55'))]

    # ---- mostrador y fondo desenfocado: estante con cajas y tarros de colores
    box(sc, 'mostrador', (30, 24, 0.5), (0, -6.5, -0.25), M['mesa'], 0.06)
    box(sc, 'pared', (60, 0.4, 30), (0, 13.5, 8), M['pared'])
    r = random.Random(5)
    for z in (1.4, 5.2, 9.0):
        box(sc, 'estante', (26, 2.4, 0.22), (0, 12.0, z), M['est'], 0.03)
        x = -11.5
        while x < 11.5:                                # biblioratos, cajas de archivo con tapa y latas con etiqueta
            m = COL[r.randrange(len(COL))]
            q, z0, y = r.random(), z + 0.11, 11.9
            if q < 0.55:
                for _ in range(r.randint(2, 5)):
                    w, h = r.uniform(0.62, 0.74), 2.55
                    c = COL[r.randrange(len(COL))]
                    box(sc, 'bibliorato', (w - 0.03, 1.9, h), (x + w / 2, y, z0 + h / 2), c, 0.035)
                    box(sc, 'lomo_et', (w * 0.70, 0.02, 0.95), (x + w / 2, y - 0.955, z0 + 1.62), M['papel'], 0.004)
                    for k in range(3):
                        box(sc, 'renglon', (w * 0.46, 0.01, 0.045), (x + w / 2, y - 0.968, z0 + 1.88 - k * 0.2), M['negro'])
                    bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.028, location=(x + w / 2, y - 0.955, z0 + 0.55), rotation=(math.pi / 2, 0, 0))
                    bpy.context.active_object.data.materials.append(M['acero'])
                    x += w
            elif q < 0.8:
                w, h = r.uniform(1.7, 2.2), r.uniform(1.1, 1.5)
                box(sc, 'archivo', (w, 1.8, h), (x + w / 2, y, z0 + h / 2), m, 0.03)
                box(sc, 'tapa', (w + 0.08, 1.88, 0.34), (x + w / 2, y, z0 + h - 0.02), m, 0.03)
                box(sc, 'porta', (0.66, 0.03, 0.36), (x + w / 2, y - 0.91, z0 + h * 0.42), M['acero'], 0.01)
                box(sc, 'porta_et', (0.56, 0.02, 0.26), (x + w / 2, y - 0.93, z0 + h * 0.42), M['papel'])
                x += w + 0.08
            else:
                w, h = r.uniform(0.95, 1.15), r.uniform(1.2, 1.6)
                cyl('lata', w / 2, h, (x + w / 2, y - 0.2, z0 + h / 2), M['acero'], 48, 0.03)
                cyl('lata_et', w / 2 + 0.008, h * 0.80, (x + w / 2, y - 0.2, z0 + h / 2), m, 48)
                cyl('lata_fr', w / 2 + 0.014, h * 0.26, (x + w / 2, y - 0.2, z0 + h * 0.52), M['papel'], 48)
                x += w
            x += r.uniform(0.08, 0.45)

    # ---- monitor: un solo cuerpo, desde la panza de atrás hasta el marco de la pantalla
    mon = link(sc, bpy.data.objects.new('monitor', None))
    zc = 2.42
    A = [rrect(2.1, 2.0, 0.30, 4.0, zc), rrect(2.3, 2.2, 0.30, 3.9, zc), rrect(3.0, 2.75, 0.30, 2.6, zc), rrect(3.9, 3.55, 0.25, 1.35, zc), rrect(4.05, 3.70, 0.22, 1.15, zc), rrect(4.05, 3.70, 0.22, 1.10, zc),
         rrect(4.30, 3.92, 0.26, 1.02, zc), rrect(4.32, 3.94, 0.26, 0.95, zc), rrect(4.32, 3.94, 0.26, 0.10, zc)]
    for k in range(1, 7):                             # canto redondeado
        a = math.radians(15 * k)
        q = 0.16 * (1 - math.cos(a))
        A.append(rrect(4.32 - 2 * q, 3.94 - 2 * q, 0.26, 0.10 - 0.16 * math.sin(a), zc))
    A += [rrect(SW + 0.34, SH + 0.34, 0.28, -0.06, SZ), rrect(SW + 0.28, SH + 0.28, 0.26, -0.055, SZ), rrect(SW + 0.02, SH + 0.02, 0.20, 0.16, SZ), rrect(SW - 0.02, SH - 0.02, 0.18, 0.30, SZ)]
    cuerpo = piel(sc, 'cuerpo', A, M['plast'], tapa0=True)
    cuerpo.data.polygons.foreach_set('use_smooth', [True] * len(cuerpo.data.polygons))
    for i in range(11):                               # rejillas de arriba
        box(sc, 'rejilla', (2.3, 0.045, 0.05), (0, 0.42 + i * 0.075, zc + 1.955), M['negro'], 0.01).parent = mon
    cyl('cuello', 0.9, 0.34, (0, 1.4, 0.40), M['plast2'], 64, 0.03).parent = mon
    pie = cyl('pie', 1.55, 0.20, (0, 1.2, 0.10), M['plast2'], 96, 0.06)
    pie.parent = mon
    zb = 0.86                                          # botonera del marco
    for i in range(4):
        box(sc, 'boton', (0.24, 0.10, 0.11), (0.42 + i * 0.32, -0.10, zb), M['plast2'], 0.02).parent = mon
    box(sc, 'power', (0.34, 0.12, 0.17), (1.80, -0.10, zb), M['plast2'], 0.03).parent = mon
    led = emisivo('led', '#5CFF7E', 6)
    cyl('led', 0.028, 0.05, (1.52, -0.075, zb), led, 20, rot=(math.pi / 2, 0, 0)).parent = mon
    fia, _ = image_mat('fia', f'{TEX}/fia.png', rough=0.5)[:2]
    st = malla(sc, 'fia', [(-0.45, 0, -0.21), (0.45, 0, -0.21), (0.45, 0, 0.21), (-0.45, 0, 0.21)], [(0, 1, 2, 3)], fia, [(0, 0), (1, 0), (1, 1), (0, 1)])
    st.location, st.rotation_euler, st.parent = (-1.42, -0.066, 0.88), (0, 0.05, 0), mon
    cuerpo.parent = mon

    # ---- vidrio del tubo con la interfaz
    img_p = os.path.join(TMP, 'ui.png')
    ui.tubo(ui.pantalla(0)).save(img_p)
    img = bpy.data.images.load(img_p)
    mp = principled('tubo', '#050607', rough=0.07, coat=0.0)
    nt = mp.node_tree
    b = nt.nodes['Principled BSDF']
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image, tx.extension = img, 'EXTEND'
    nt.links.new(tx.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.0
    nx, nz = 48, 36
    v, uv = [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, w = i / nx * 2 - 1, j / nz * 2 - 1
            v.append((u * SW / 2 * 1.005, comba(u, w) + 0.0, SZ + w * SH / 2 * 1.005))
            uv.append((i / nx, j / nz))
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    malla(sc, 'tubo', v, f, mp, uv, True).parent = mon
    brillo, _ = area(sc, 'brillo_pantalla', 3.0, 7, '#8FD6CC', (0, -0.45, SZ), (0, -5, 0.2), sy=2.2)

    # ---- gorrito de cotillón: cono con pompón
    gorro = link(sc, bpy.data.objects.new('gorro', None))
    n = 64
    v, uv = [], []
    for j in range(9):
        for i in range(n + 1):
            a = 2 * math.pi * i / n
            R = 0.72 * (1 - j / 8) + 0.012
            v.append((R * math.cos(a), R * math.sin(a), 1.65 * j / 8))
            uv.append((i / n, j / 8))
    cono = malla(sc, 'cono', v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(8) for i in range(n)], image_mat('gorro_m', f'{TEX}/gorro.png', rough=0.45)[0], uv, True)
    cono.parent = gorro
    v, f, r = [], [], np.random.default_rng(3)
    for d in r.normal(size=(620, 3)):                  # pompón de papel: tiritas
        d /= np.linalg.norm(d)
        s = np.cross(d, r.normal(size=3))
        s = s / np.linalg.norm(s) * 0.017
        k, p = len(v), d * 0.30 * r.uniform(0.75, 1.08)
        v += [s, -s, p - s, p + s]
        f.append((k, k + 1, k + 2, k + 3))
    pom = malla(sc, 'pompon', v, f, PAP[1])
    pom.location, pom.parent = (0, 0, 1.66), gorro

    # ---- teclado y mouse
    tec = link(sc, bpy.data.objects.new('teclado', None))
    base = box(sc, 'tec_base', (4.6, 1.75, 0.20), (0, 0, 0.12), M['plast'], 0.05)
    base.parent = tec
    filas = [[1] * 13 + [1.9], [1.4] + [1] * 12 + [1.5], [1.7] + [1] * 11 + [2.2], [2.2] + [1] * 10 + [2.7], [1.4, 1.2, 1.2, 6.3, 1.2, 1.2, 2.4]]
    enter = None
    for j, fila in enumerate(filas):
        x = -2.15
        paso = 4.3 / sum(fila)
        for i, a in enumerate(fila):
            w = a * paso
            mt = M['tecla'] if a == 1 or a > 5 else M['tecla2']
            if j == 2 and i == len(fila) - 1:
                mt = M['roja']
            t = box(sc, 'tecla', (w - 0.045, 0.255, 0.13), (x + w / 2, 0.60 - j * 0.30, 0.27), mt, 0.035, 2)
            t.parent = tec
            enter = t if mt is M['roja'] else enter
            x += w
    tec.location, tec.rotation_euler = (-0.35, -2.0, 0.02), (0.07, 0, 0.05)
    mou = link(sc, bpy.data.objects.new('mouse', None))
    aros = [rrect(0.62 * s, 1, 0.2, 0, 0) for s in (1,)]
    v, f = [], []
    nu, nw = 32, 14
    for j in range(nw + 1):                            # lomo del mouse
        q = j / nw
        for i in range(nu):
            a = 2 * math.pi * i / nu
            k = math.cos(q * math.pi / 2) ** 0.35 if j < nw else 0
            v.append((0.34 * k * abs(math.cos(a)) ** 0.7 * math.copysign(1, math.cos(a)), 0.56 * k * abs(math.sin(a)) ** 0.75 * math.copysign(1, math.sin(a)), 0.34 * math.sin(q * math.pi / 2)))
    f = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nw) for i in range(nu)]
    malla(sc, 'mouse_c', v, f, M['plast'], suave=True).parent = mou
    for s in (-1, 1):
        box(sc, 'mouse_b', (0.25, 0.40, 0.03), (s * 0.135, 0.26, 0.285), M['tecla'], 0.02).parent = mou
        mou.children[-1].rotation_euler = (-0.28, 0, 0)
    mou.location, mou.rotation_euler = (2.75, -1.95, 0.0), (0, 0, -0.15)
    tubo(sc, 'cable', [(2.83, -1.4, 0.12), (2.95, -0.9, 0.05), (2.7, 0.0, 0.05), (2.9, 1.2, 0.05), (2.2, 2.6, 0.05)], 0.035, M['plast2'])
    tubo(sc, 'cable2', [(-0.4, -1.15, 0.12), (-0.5, -0.7, 0.05), (-1.6, 0.2, 0.05), (-1.9, 2.6, 0.05)], 0.035, M['plast2'])

    # ---- restos de la fiesta: copa, corcho, corneta, serpentinas y papel picado
    perfil = [(0.42, 0.0), (0.40, 0.025), (0.06, 0.07), (0.045, 0.15), (0.045, 0.75), (0.10, 0.88), (0.24, 1.10), (0.29, 1.45), (0.27, 2.05), (0.255, 2.05), (0.272, 1.45), (0.225, 1.13), (0.0, 0.95)]
    v = [(R * math.cos(2 * math.pi * i / 48), R * math.sin(2 * math.pi * i / 48), z) for R, z in perfil for i in range(48)]
    copa = malla(sc, 'copa', v, [(j * 48 + i, j * 48 + (i + 1) % 48, (j + 1) * 48 + (i + 1) % 48, (j + 1) * 48 + i) for j in range(len(perfil) - 1) for i in range(48)], M['vid'], suave=True)
    normales(copa)
    copa.visible_shadow = False
    sidra = principled('sidra', '#F2C45A', rough=0.02, transm=1.0, ior=1.33)
    pl = [(0.0, 0.955), (0.215, 1.135), (0.255, 1.36), (0.255, 1.362), (0.0, 1.362)]
    v = [(R * math.cos(2 * math.pi * i / 48), R * math.sin(2 * math.pi * i / 48), z) for R, z in pl for i in range(48)]
    liq = malla(sc, 'sidra', v, [(j * 48 + i, j * 48 + (i + 1) % 48, (j + 1) * 48 + (i + 1) % 48, (j + 1) * 48 + i) for j in range(4) for i in range(48)], sidra, suave=True)
    normales(liq)
    liq.visible_shadow = False
    copa.location = liq.location = (-2.75, -0.55, 0.0)
    co = cyl('corcho', 0.15, 0.42, (-2.15, -1.05, 0.15), M['corcho'], 32, 0.02, rot=(math.pi / 2, 0, 0.8))
    for k in range(3):                                 # serpentinas: cintas en espiral
        v, f, m = [], [], 170
        r = random.Random(k + 40)
        P = ([(-2.2, 0.5, 4.42), (-1.2, -0.12, 4.45), (-2.25, -0.25, 3.0), (-2.35, -0.35, 1.0)], [(0.9, 0.9, 4.42), (1.7, 0.1, 4.46), (2.28, -0.2, 3.7), (2.40, -0.1, 1.9)], [(3.6, -3.0, 0.16), (3.1, -0.9, 0.16), (3.9, 0.3, 0.16), (3.4, 1.9, 0.16)])[k]
        P = [Vector(p) for p in P]
        for i in range(m + 1):
            q = i / m
            c = P[0] * (1 - q) ** 3 + P[1] * 3 * q * (1 - q) ** 2 + P[2] * 3 * q * q * (1 - q) + P[3] * q ** 3
            a = q * 2 * math.pi * (11 + 2 * k)
            off = Vector((math.cos(a) * 0.15, math.sin(a) * 0.05, math.sin(a) * 0.15)) if k < 2 else Vector((math.cos(a) * 0.16, 0, math.sin(a) * 0.16))
            e = Vector((0, 0, 0.065)) if k < 2 else Vector((0, 0.065, 0))
            v += [c + off - e, c + off + e]
        malla(sc, 'serpentina', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(m)], PAP[(0, 1, 4)[k]], suave=True)
    v, f, mi = [], [], []
    r = random.Random(9)
    for i in range(900):                               # papel picado sobre el mostrador
        x, y = r.gauss(0, 3.0), r.uniform(-9.5, 1.0)
        if -2.7 < x < 2.0 and -2.95 < y < -1.05:
            if r.random() < 0.8:
                continue
            z = 0.36
        else:
            z = 0.012
        R, a0, ti, ta = r.uniform(0.045, 0.075), r.uniform(0, 6), r.uniform(-0.25, 0.25), r.uniform(-0.25, 0.25)
        k = len(v)
        for q in range(8):
            a = a0 + q * math.pi / 4
            dx, dy = R * math.cos(a), R * math.sin(a)
            v.append((x + dx, y + dy, z + abs(ti) * R + abs(ta) * R + dx * ti + dy * ta))
        f.append(tuple(range(k, k + 8)))
        mi.append(i % 6)
    pic = malla(sc, 'picado', v, f, PAP)
    pic.data.polygons.foreach_set('material_index', mi)
    lluvia = malla(sc, 'lluvia', [(0, 0, 0)], [], PAP)

    # ---- luz de mañana por una ventana con listones, a la izquierda
    cielo_color(sc, '#CFE3F2', 0.55)
    sol = bpy.data.lights.new('sol', 'SUN')
    sol.energy, sol.angle, sol.color = 4.6, 0.012, srgb('#FFDDAE')[:3]
    so = link(sc, bpy.data.objects.new('sol', sol))
    so.location = (-9, -9, 11)
    aim(so, (0, 0, 1.0))
    d = Vector((-9, -9, 10)).normalized()
    for i in range(9):                                 # listones de la persiana americana: sombras sobre el mostrador
        o = box(sc, 'liston', (9, 0.05, 0.55), Vector((-0.5, 0.2, 1.2)) + d * 14 + Vector((0, 0, -4.6 + i * 1.12)), M['negro'])
        o.rotation_euler = (0.0, 0, -math.pi / 4)
        o.visible_camera = o.visible_glossy = False
    area(sc, 'ventana', 6, 520, '#FFF1DC', (-8, -7, 7), (0, 0, 2), sy=5)
    area(sc, 'relleno', 8, 170, '#BFD8FF', (8, -6, 6), (0, 0, 2), sy=6)
    area(sc, 'fondo', 14, 560, '#FFF0DA', (-6, 4, 12), (0, 13, 5), sy=6)

    move_loose_objects(sc)
    vel = np.random.default_rng(12)
    NP = 300
    v0 = np.stack([vel.normal(0, 2.3, NP), vel.normal(-0.6, 1.3, NP), vel.uniform(4.5, 10.5, NP)], 1)
    ori = np.stack([np.where(np.arange(NP) % 2, 2.9, -2.9), np.full(NP, 1.6), np.full(NP, 0.6)], 1)
    v0[:, 0] -= np.sign(ori[:, 0]) * 1.1
    giro = vel.uniform(-9, 9, (NP, 3))
    fase = vel.uniform(0, 6.28, (NP, 3))

    def pose(t):
        macro = not (t < CORTE_BOTON or PRECIO <= t < CORTE_SOLOS or t >= LISTO)
        ui.tubo(ui.pantalla(t), 0.85 if macro else 0).save(img_p, compress_level=1)
        img.reload()
        # el monitor cabecea cuando entra algo: aviso, avalancha de mensajes y final
        g = 0.030 * math.exp(-max(0, t - AVISO) * 7) * math.sin(max(0, t - AVISO) * 34) * (t > AVISO)
        g += 0.010 * math.sin(t * 61) * clamp((t - PRECIO - 0.3) / 0.8) * (PRECIO < t < PRECIO + 1.95)
        s = t - POP
        salto = max(0, 4 * 0.28 * (s / 0.34) * (1 - s / 0.34)) if 0 < s < 0.34 else 0
        mon.rotation_euler = (0, g, 0)
        mon.location = (0, 0, salto)
        sq = 0.05 * math.exp(-max(0, s - 0.34) * 9) * math.cos(max(0, s - 0.34) * 30) * (s > 0.34)
        mon.scale = (1 + sq * 0.6, 1, 1 - sq)
        alto = max(0, 4 * 1.15 * (s / 0.8) * (1 - s / 0.8)) if 0 < s < 0.8 else 0
        gorro.location = Vector((0.62, 1.15, 4.36 + alto + salto * 0.3))
        gorro.rotation_euler = (0.05, 0.22 + g * 2.5 + (0.5 * math.sin(s / 0.8 * math.pi) if 0 < s < 0.8 else 0), 0.4 + (s / 0.8 * 6.28 if 0 < s < 0.8 else 0))
        if enter:
            enter.location.z = 0.27 - 0.06 * (CLIC <= t < CLIC + 0.14)
        me = lluvia.data
        me.clear_geometry()
        if s > 0:
            k = 1.15
            q = (1 - np.exp(-k * s)) / k
            p = ori + v0 * q
            p[:, 2] = ori[:, 2] + (v0[:, 2] + 9.8 / k) * q - 9.8 / k * s
            p[:, 0] += 0.25 * np.sin(fase[:, 0] + s * 3)
            piso = p[:, 2] < 0.03
            p[piso, 2] = 0.03
            vs, fs, ms = [], [], []
            for i in range(NP):
                R = 0.085 if i % 3 else 0.06
                e = Euler((0, 0, fase[i, 2])) if piso[i] else Euler(tuple(fase[i] + giro[i] * s))
                mt = e.to_matrix()
                c = Vector(p[i])
                kk = len(vs)
                for a, b in ((-R, -R * 0.62), (R, -R * 0.62), (R, R * 0.62), (-R, R * 0.62)):
                    vs.append(c + mt @ Vector((a, b, 0)))
                fs.append((kk, kk + 1, kk + 2, kk + 3))
                ms.append(i % 6)
            me.from_pydata([tuple(x) for x in vs], [], fs)
            me.polygons.foreach_set('material_index', ms)

    cam, _ = camara(sc, 50)

    def mac(a, b, k, dist, lado, sube, lens=70, f=0.55):
        """Macro sobre la pantalla: del píxel a al píxel b, con la cámara corrida hacia un lado."""
        p = en_pantalla(lerp(a[0], b[0], k), lerp(a[1], b[1], k))
        encuadrar(cam, (p.x + lado, p.y - dist, p.z + sube), tuple(p), lens=lens, fstop=f, foco=tuple(p))

    def cam_en(t):
        if t < CORTE_BOTON:
            k = eout(p01(t, 0, CORTE_BOTON), 2)
            encuadrar(cam, (lerp(2.2, 1.1, k), lerp(-10.6, -8.5, k), lerp(3.7, 3.1, k)), (0.05, 0, lerp(2.95, 2.85, k)), lens=lerp(50, 54, k), fstop=0.7, foco=(0, -0.1, 2.6))
        elif t < DOM:
            k = p01(t, CORTE_BOTON, DOM - CORTE_BOTON)
            mac((300, 262), (244, 262), eout(k, 2), lerp(3.6, 2.9, k), -0.9, 0.35)
        elif t < CORTE_LIBRE:
            k = p01(t, DOM, CORTE_LIBRE - DOM)
            mac((262, 205), (270, 212), k, lerp(6.9, 6.4, k), lerp(-1.3, -0.9, k), 0.5, 62, 0.9)
        elif t < ARCH:
            k = eio(p01(t, CORTE_LIBRE, ARCH - CORTE_LIBRE))
            mac((490, 215), (480, 268), k, 3.1, lerp(1.5, 1.1, k), 0.55)
        elif t < CORTE_BORRA:
            k = eio(p01(t, ARCH + 0.95, 1.0))
            mac((222, 262), (480, 292), k, lerp(4.5, 4.0, k), lerp(-1.1, 0.9, k), 0.5)
        elif t < STOCK:
            k = p01(t, CORTE_BORRA, STOCK - CORTE_BORRA)
            mac((312, 212), (314, 212), k, lerp(5.7, 5.2, k), 0.5, 0.2, 62, 0.8)
        elif t < CORTE_DOS:
            k = p01(t, STOCK, CORTE_DOS - STOCK)
            mac((205, 270), (225, 275), k, lerp(3.4, 3.0, k), -1.0, -0.35)
        elif t < PRECIO:
            k = p01(t, CORTE_DOS, PRECIO - CORTE_DOS)
            mac((325, 215), (325, 228), k, lerp(7.6, 7.0, k), lerp(0.7, 0.4, k), 0.3, 62, 0.9)
        elif t < CORTE_SOLOS:
            k = p01(t, PRECIO, CORTE_SOLOS - PRECIO)
            encuadrar(cam, (lerp(-1.9, -1.2, k), lerp(-9.2, -8.2, k), lerp(2.3, 2.6, k)), (0, 0, 2.7), lens=52, fstop=1.2, foco=(0, -0.1, 2.6))
        elif t < LISTO:
            k = p01(t, CORTE_SOLOS, LISTO - CORTE_SOLOS)
            mac((318, 215), (318, 218), k, lerp(6.9, 6.3, k), -0.5, 0.25, 62, 0.8)
        elif t < POP - 0.05:
            k = p01(t, LISTO, 0.7)
            mac((320, 222), (320, 222), k, lerp(7.4, 7.0, k), 0.0, 0.1, 62, 1.0)
        else:
            k = eout(p01(t, POP - 0.05, DUR - POP), 3)
            encuadrar(cam, (lerp(0.4, -1.2, k), lerp(-10.5, -14.6, k), lerp(2.6, 3.7, k)), (0, 0, lerp(3.0, 2.55, k)), lens=46, fstop=0.8, foco=(0, -0.1, 2.6))
    return sc, pose, cam_en


CORTE_BOTON = 2.2
CORTE_LIBRE, CORTE_BORRA, CORTE_DOS, CORTE_SOLOS = DOM + 1.05, ARCH + 2.32, STOCK + 1.75, PRECIO + 2.36

if __name__ == '__main__':
    args = args_render(TOTAL, 'out/novedades/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.view_settings.view_transform, sc.view_settings.look = 'Khronos PBR Neutral', 'None'
    sc.cycles.max_bounces, sc.cycles.transmission_bounces = 12, 12

    def elegir(t, f):
        pose(t)
        cam_en(t)
        return sc
    render_cuadros(args, FPS, elegir)
