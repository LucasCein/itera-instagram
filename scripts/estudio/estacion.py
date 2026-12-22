"""
«A horario» — sistemas de turnos. Un cartel mecánico de paletas en una gran estación dice la copy: DEMORADO, CANCELADO,
NO VINO… hasta que todo pasa a A HORARIO y entra el tren. Concepto: src/estudio/estacion/CONCEPTO.md.

Escala: 1 unidad = 1 m. Andén en z=0; el cartel cuelga en y=0 mirando a -Y; el tren viene desde +Y.
  Antes: python3 scripts/estudio/estacion_tex.py
  /opt/bpyenv/bin/python scripts/estudio/estacion.py --out out/estacion/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import clamp, lerp, eio, eout, p01, srgb, link  # noqa: F401
from estacion_guion import FPS, DUR, PL, FILAS, COLS, estado, CLIC_RELOJ  # tiempos compartidos con el sonido

from mathutils import Vector

TOTAL = int(DUR * FPS)
CHARS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ 0123456789:¿?ÁÍ·'
ACOLS, AFIL = 12, 4
PW, PH = 0.30, 0.44          # paleta
DX, DZ = 0.345, 0.53         # paso entre celdas
BZ = 5.35                    # centro del cartel
FUENTE = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
rng = random.Random(12)


def celda(r, c):
    return ((c - (COLS - 1) / 2) * DX, 0.0, BZ + ((FILAS - 1) / 2 - r) * DZ)


# ---------------------------------------------------------------- cartel
def mallas_letras(mat):
    """Por letra y color: mitad de arriba, mitad de abajo y dorso (la mitad de abajo que aparece al caer la paleta)."""
    M = {}
    g = 0.004      # luz entre mitades
    for ic, color in enumerate(('crema', 'ambar', 'lila')):
        for i, ch in enumerate(CHARS):
            cx, cy = i % ACOLS, ic * AFIL + i // ACOLS
            u0, u1 = cx / ACOLS, (cx + 1) / ACOLS
            v1, v0 = 1 - cy / (3 * AFIL), 1 - (cy + 1) / (3 * AFIL)
            vm = (v0 + v1) / 2
            w, h = PW / 2, PH / 2
            for tipo in ('arriba', 'abajo', 'dorso'):
                if tipo == 'arriba':
                    v, uv = [(-w, 0, g), (w, 0, g), (w, 0, h), (-w, 0, h)], [(u0, vm), (u1, vm), (u1, v1), (u0, v1)]
                elif tipo == 'abajo':
                    v, uv = [(-w, 0, -h), (w, 0, -h), (w, 0, -g), (-w, 0, -g)], [(u0, v0), (u1, v0), (u1, vm), (u0, vm)]
                else:
                    v, uv = [(-w, 0.003, h), (w, 0.003, h), (w, 0.003, g), (-w, 0.003, g)], [(u0, v0), (u1, v0), (u1, vm), (u0, vm)]
                me = bpy.data.meshes.new(f'{ch}_{color}_{tipo}')
                me.from_pydata(v, [], [(0, 1, 2, 3)])
                capa = me.uv_layers.new()
                for k in range(4):
                    capa.data[k].uv = uv[k]
                me.materials.append(mat)
                M[(ch, color, tipo)] = me
    return M


def cartel(sc, M):
    negro, grafito, acero = M['negro'], M['grafito'], M['acero']
    W, H = COLS * DX + 0.16, FILAS * DZ + 0.16
    tex, _ = image_mat('atlas', os.path.abspath('out/estacion/tex/atlas.png'), rough=0.42, emit=0.10)
    tex.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 0.15
    L = mallas_letras(tex)
    box(sc, 'fondo', (W, 0.34, H), (0, 0.27, BZ), negro, bevel=0.02)
    # marco y reja entre celdas
    for s in (-1, 1):
        box(sc, 'marco', (0.09, 0.5, H + 0.18), (s * (W / 2 + 0.045), 0.18, BZ), grafito, bevel=0.018)
    box(sc, 'marco', (W + 0.18, 0.5, 0.09), (0, 0.18, BZ - H / 2 - 0.045), grafito, bevel=0.018)
    for c in range(COLS + 1):
        box(sc, 'v', (DX - PW - 0.008, 0.075, H), ((c - COLS / 2) * DX, 0.03, BZ), grafito, bevel=0.004)
    for r in range(FILAS + 1):
        box(sc, 'h', (W, 0.075, DZ - PH - 0.012), (0, 0.03, BZ + (FILAS / 2 - r) * DZ), grafito, bevel=0.004)
    # cabezal luminoso
    zc = BZ + H / 2 + 0.27
    box(sc, 'cabezal', (W + 0.18, 0.5, 0.54), (0, 0.18, zc), M['violeta'], bevel=0.03)
    tx = text_obj('titulo', 'TURNOS DE HOY', 0.3, 0.006, M['luz_letra'], font='/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf')
    tx.data.space_character = 1.12
    link(sc, tx)
    tx.rotation_euler = (math.radians(90), 0, 0)
    tx.location = (0, -0.085, zc)
    # celdas
    C = []
    for r in range(FILAS):
        for c in range(COLS):
            x, y, z = celda(r, c)
            fijo_a = link(sc, bpy.data.objects.new('fa', L[(' ', 'crema', 'arriba')]))
            fijo_b = link(sc, bpy.data.objects.new('fb', L[(' ', 'crema', 'abajo')]))
            fijo_a.location = (x, 0.012, z)
            fijo_b.location = (x, 0.004, z)
            pal = link(sc, bpy.data.objects.new('pal', L[(' ', 'crema', 'arriba')]))
            dor = link(sc, bpy.data.objects.new('dor', L[(' ', 'crema', 'dorso')]))
            pal.location = (x, -0.004, z)
            dor.parent = pal
            C.append((r, c, fijo_a, fijo_b, pal, dor))
            for s in (-1, 1):       # ejes de bronce y canto del mazo de paletas
                cyl('eje', 0.011, 0.014, (x + s * (PW / 2 + 0.006), -0.004, z), M['bronce'], verts=20, bevel=0.002, rot=(0, math.radians(90), 0))
            for k in range(3):
                box(sc, 'mazo', (PW - 0.01, 0.0016, 0.012), (x, -0.004 - k * 0.0045, z - PH / 2 + 0.004 - k * 0.003), M['canto'])
    # tensores y viga
    for x in (-1.3, 1.3):
        cyl('tensor', 0.025, 4.2, (x, 0.25, zc + 2.3), acero, verts=24)
        cyl('brida', 0.07, 0.05, (x, 0.25, zc + 0.29), acero, verts=32, bevel=0.008)
    return L, C


def reloj(sc, M):
    """Reloj de andén de doble faz, colgado de un brazo al costado del cartel. Aguja de minutos que salta."""
    c = Vector((-2.75, -0.35, 5.2))
    R = 0.52
    cyl('aro', R + 0.07, 0.26, c, M['grafito'], verts=128, bevel=0.03, rot=(math.radians(90), 0, 0))
    cyl('esfera', R, 0.02, c + Vector((0, -0.135, 0)), M['esfera'], verts=128, rot=(math.radians(90), 0, 0))
    cyl('bisel', R + 0.035, 0.03, c + Vector((0, -0.125, 0)), M['acero'], verts=128, bevel=0.008, rot=(math.radians(90), 0, 0))
    yf = c.y - 0.149
    for k in range(60):
        a = k * math.tau / 60
        g = k % 5 == 0
        l, w = (0.115, 0.032) if g else (0.035, 0.011)
        rr = R - 0.035 - l / 2
        m = box(sc, 'marca', (w, 0.004, l), (c.x + rr * math.sin(a), yf, c.z + rr * math.cos(a)), M['negro'])
        m.rotation_euler = (0, a, 0)
    ag = []
    for nombre, l, w, cola, y, mat in (('hora', 0.27, 0.042, 0.09, 0.010, M['negro']), ('min', 0.42, 0.032, 0.1, 0.018, M['negro']), ('seg', 0.36, 0.010, 0.12, 0.026, M['violeta'])):
        piv = link(sc, bpy.data.objects.new(nombre, None))
        piv.location = (c.x, yf - y, c.z)
        b = box(sc, nombre, (w, 0.006, l + cola), (0, 0, (l - cola) / 2), mat, bevel=0.002)
        b.parent = piv
        if nombre == 'seg':
            d = cyl('disco', 0.042, 0.007, (0, 0, l - 0.02), mat, verts=48, bevel=0.002, rot=(math.radians(90), 0, 0))
            d.parent = piv
        ag.append(piv)
    cyl('tapa', 0.028, 0.02, (c.x, yf - 0.032, c.z), M['acero'], verts=48, bevel=0.004, rot=(math.radians(90), 0, 0))
    # brazo de hierro con voluta
    tubo(sc, 'brazo', [(c.x, c.y, c.z + R + 0.05), (c.x, c.y + 0.1, c.z + R + 0.42), (c.x + 0.5, 0.2, c.z + R + 0.62), (-1.7, 0.25, c.z + R + 0.62)], 0.03, M['grafito'])
    tubo(sc, 'voluta', [(c.x + 0.1, c.y + 0.12, c.z + R + 0.38), (c.x + 0.42, 0.1, c.z + R + 0.3), (c.x + 0.55, 0.2, c.z + R + 0.48), (c.x + 0.38, 0.2, c.z + R + 0.52)], 0.016, M['grafito'])
    return ag, c


# ---------------------------------------------------------------- estación
def arco(sc, y, R, z0, mat, detalle):
    """Cercha en arco: dos cordones curvos y celosía entre ambos."""
    n = 36
    ext = [(R * math.cos(math.pi * i / n), y, z0 + R * 0.82 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    r2 = R - 0.75
    inte = [(r2 * math.cos(math.pi * i / n), y, z0 + r2 * 0.82 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for pts, g in ((ext, 0.11), (inte, 0.085)):
        cu = bpy.data.curves.new('cordon', 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = g
        cu.bevel_resolution = 2
        s = cu.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            s.points[i].co = (*p, 1)
        cu.materials.append(mat)
        link(sc, bpy.data.objects.new('cordon', cu))
    if detalle:
        cu = bpy.data.curves.new('celosia', 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = 0.035
        cu.bevel_resolution = 1
        s = cu.splines.new('POLY')
        s.points.add(2 * n)
        for i in range(2 * n + 1):
            p = ext[i // 2] if i % 2 == 0 else inte[min(n, i // 2 + 1)]
            s.points[i].co = (*p, 1)
        cu.materials.append(mat)
        link(sc, bpy.data.objects.new('celosia', cu))


def nave(sc, M):
    R, Z0 = 11.0, 4.6
    ys = [-9 + 6 * k for k in range(13)]
    for k, y in enumerate(ys):
        arco(sc, y, R, Z0, M['hierro'], k < 8)
        for s in (-1, 1):       # columnas de fundición con base y capitel
            x = s * (R - 0.35)
            cyl('col', 0.2, Z0, (x, y, Z0 / 2), M['hierro'], verts=32)
            cyl('base', 0.36, 0.5, (x, y, 0.25), M['hierro'], verts=32, bevel=0.05)
            cyl('cap', 0.34, 0.22, (x, y, Z0 - 0.1), M['hierro'], verts=32, bevel=0.05)
    L = ys[-1] - ys[0]
    ym = (ys[-1] + ys[0]) / 2
    for i in range(1, 24):      # correas longitudinales
        a = math.pi * i / 24
        box(sc, 'correa', (0.09, L, 0.09), ((R + 0.08) * math.cos(a), ym, Z0 + (R + 0.08) * 0.82 * math.sin(a)), M['hierro'])
    # vidrios de la bóveda: paneles que dejan ver el cielo y toman el sol
    v, f = [], []
    n = 24
    for j, y in enumerate((ys[0], ys[-1])):
        for i in range(n + 1):
            a = math.pi * i / n
            v.append(((R + 0.16) * math.cos(a), y, Z0 + (R + 0.16) * 0.82 * math.sin(a)))
    for i in range(n):
        if 3 <= i < n - 3:
            continue
        f.append((i, i + 1, i + n + 2, i + n + 1))
    me = bpy.data.meshes.new('chapa')
    me.from_pydata(v, [], f)
    me.materials.append(M['chapa'])
    link(sc, bpy.data.objects.new('chapa', me))
    # muros laterales de ladrillo con ventanales
    for s in (-1, 1):
        box(sc, 'muro', (0.4, L, 1.6), (s * (R + 0.5), ym, 0.8), M['piedra'])
        box(sc, 'muro2', (0.4, L, 0.8), (s * (R + 0.5), ym, Z0 - 0.3), M['piedra'])
    # frente: abanico de hierro contra el sol
    y = ys[-1]
    for i in range(1, 14):
        a = math.pi * i / 14
        tubo(sc, 'rayo', [(2.6 * math.cos(a), y, Z0 + 2.3 * math.sin(a)), (R * math.cos(a), y, Z0 + R * 0.82 * math.sin(a))], 0.07, M['hierro'], resol=2)
    for rr in (2.6, 5.4, 8.2):
        tubo(sc, 'aro', [(rr * math.cos(math.pi * i / 16), y, Z0 + rr * 0.85 * math.sin(math.pi * i / 16)) for i in range(17)], 0.07, M['hierro'], resol=3)
    box(sc, 'dintel', (2 * R, 0.4, 0.5), (0, y, Z0), M['hierro'])
    # andén central, vías a los costados
    box(sc, 'anden', (7.4, L + 8, 1.0), (-0.3, ym, -0.5), M['piso'], bevel=0.04)
    for x in (3.05, -3.65):
        box(sc, 'borde', (0.42, L + 8, 0.012), (x, ym, 0.004), M['borde'])
        box(sc, 'linea', (0.12, L + 8, 0.014), (x - 0.42 * (1 if x > 0 else -1), ym, 0.005), M['amarillo'])
    box(sc, 'balasto', (24, L + 30, 0.1), (0, ym, -1.15), M['balasto'])
    for x0 in (5.3, -6.0):
        for d in (-0.72, 0.72):
            box(sc, 'riel', (0.07, L + 30, 0.14), (x0 + d, ym, -0.98), M['riel'], bevel=0.01)
        for k in range(60):
            box(sc, 'durm', (2.4, 0.24, 0.1), (x0, -12 + k * 0.75, -1.08), M['durmiente'])
    # farolas con globo y bancos
    for y in (3.5, 12.5, 21.5, 30.5, 39.5):
        for x in (-2.1,):
            cyl('fuste', 0.055, 3.4, (x, y, 1.7), M['hierro'], verts=24)
            cyl('pie', 0.16, 0.4, (x, y, 0.2), M['hierro'], verts=32, bevel=0.05)
            tubo(sc, 'cruz', [(x - 0.55, y, 3.35), (x - 0.3, y, 3.6), (x, y, 3.4), (x + 0.3, y, 3.6), (x + 0.55, y, 3.35)], 0.028, M['hierro'])
            for d in (-0.55, 0.55):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, segments=32, ring_count=20, location=(x + d, y, 3.18))
                bpy.ops.object.shade_smooth()
                bpy.context.active_object.data.materials.append(M['globo'])
        yb = y + 3.0
        for k in range(5):      # banco de listones
            box(sc, 'liston', (0.085, 2.0, 0.035), (-2.3 + k * 0.1, yb, 0.46), M['madera'], bevel=0.008)
        for k in range(4):
            box(sc, 'resp', (0.03, 2.0, 0.085), (-2.36 - k * 0.025, yb, 0.58 + k * 0.105), M['madera'], bevel=0.008)
        for d in (-0.85, 0.85):
            tubo(sc, 'pata', [(-1.88, yb + d, 0.0), (-1.95, yb + d, 0.25), (-1.86, yb + d, 0.43), (-2.3, yb + d, 0.42), (-2.42, yb + d, 0.95)], 0.024, M['hierro'])
            tubo(sc, 'pata2', [(-2.28, yb + d, 0.42), (-2.25, yb + d, 0.2), (-2.4, yb + d, 0.0)], 0.024, M['hierro'])
    # bruma: velos de luz por profundidad (barato y sin ruido, en vez de volumen)
    for y, al in ((10, 0.05), (22, 0.09), (36, 0.15), (50, 0.24)):
        plano = box(sc, 'bruma', (40, 0.001, 24), (0, y, 9), M[f'bruma{y}'])
        plano.visible_shadow = False
        plano.visible_glossy = False
        plano.visible_diffuse = False


def tren(sc, M):
    """Tren de tres coches; devuelve el vacío que lo mueve por la vía derecha."""
    raiz = link(sc, bpy.data.objects.new('tren', None))

    def ad(o):
        o.parent = raiz
        return o
    for c in range(3):
        y0 = c * 19.0
        ad(box(sc, 'caja', (2.8, 18.4, 3.0), (0, y0 + 9.2, 1.75), M['tren'], bevel=0.34, seg=8))
        ad(box(sc, 'faldon', (2.6, 18.0, 0.9), (0, y0 + 9.2, 0.0), M['negro'], bevel=0.08))
        for s in (-1, 1):
            ad(box(sc, 'franja', (0.012, 17.4, 0.3), (s * 1.402, y0 + 9.2, 0.98), M['violeta']))
            for k in range(7):
                ad(box(sc, 'vent', (0.03, 1.55, 0.95), (s * 1.395, y0 + 2.6 + k * 2.2, 2.05), M['vent_tren'], bevel=0.012))
            for k in (0, 1):
                ad(box(sc, 'puerta', (0.02, 1.3, 2.2), (s * 1.402, y0 + 3.7 + k * 11.0, 1.5), M['grafito'], bevel=0.01))
                ad(box(sc, 'vp', (0.03, 0.95, 0.9), (s * 1.405, y0 + 3.7 + k * 11.0, 2.05), M['vent_tren'], bevel=0.01))
        ad(box(sc, 'techo', (1.7, 14, 0.25), (0, y0 + 9.2, 3.3), M['grafito'], bevel=0.08))
    ad(box(sc, 'testera', (2.5, 0.5, 2.6), (0, -0.02, 1.7), M['tren'], bevel=0.22, seg=8))
    ad(box(sc, 'parabrisas', (2.15, 0.08, 1.05), (0, -0.27, 2.2), M['vidrio_osc'], bevel=0.03))
    ad(box(sc, 'banda', (2.52, 0.03, 0.3), (0, -0.275, 1.12), M['violeta'], bevel=0.01))
    ad(box(sc, 'destino', (1.2, 0.04, 0.22), (0, -0.3, 2.86), M['negro'], bevel=0.01))
    tx = text_obj('destino', 'A HORARIO', 0.17, 0.002, M['led'], font=FUENTE)
    link(sc, tx)
    tx.rotation_euler = (math.radians(90), 0, 0)
    tx.location = (0, -0.325, 2.86)
    ad(tx)
    for s in (-1, 1):
        ad(cyl('faro_aro', 0.17, 0.06, (s * 0.88, -0.28, 0.78), M['acero'], verts=48, bevel=0.01, rot=(math.radians(90), 0, 0)))
        ad(cyl('faro', 0.13, 0.07, (s * 0.88, -0.29, 0.78), M['faro'], verts=48, rot=(math.radians(90), 0, 0)))
    ad(box(sc, 'enganche', (0.4, 0.5, 0.25), (0, -0.35, 0.05), M['negro'], bevel=0.05))
    return raiz


def bruma_mat(nombre, alfa):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o, mx = nt.nodes.new('ShaderNodeOutputMaterial'), nt.nodes.new('ShaderNodeMixShader')
    tr, em = nt.nodes.new('ShaderNodeBsdfTransparent'), nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = srgb('#FFD3A6')
    em.inputs['Strength'].default_value = 1.0
    mx.inputs[0].default_value = alfa
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs['Surface'])
    return m


def construir(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'ESTACION'
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.render.use_persistent_data = True
    sc.cycles.transparent_max_bounces = 12
    cielo_degradado(sc, abajo='#FFC58A', arriba='#7FA6E8', fuerza=0.85)
    pr = principled
    M = dict(
        negro=pr('negro', '#121016', 0.45), grafito=noise_rough(pr('grafito', '#26232E', 0.4, metal=0.6), 0.4, 0.12, 30), acero=metal('acero', '#B9B6C4', 0.25),
        violeta=pr('violeta', '#5A2FD0', 0.3, coat=0.5), luz_letra=pr('luz_letra', '#FFF6E2', 0.4, emit='#FFF1D6', emit_str=0.7), bronce=metal('bronce', '#C49A55', 0.3), canto=pr('canto', '#3A3642', 0.5),
        esfera=pr('esfera', '#F8F3E6', 0.35, coat=0.6, emit='#FFF3DC', emit_str=0.22), hierro=noise_rough(pr('hierro', '#2C4A46', 0.5, metal=0.3), 0.5, 0.15, 12), chapa=pr('chapa', '#6E6A72', 0.6),
        piedra=noise_rough(pr('piedra', '#C8B79C', 0.8), 0.8, 0.12, 8, bump=0.1), piso=noise_rough(pr('piso', '#A59C92', 0.22, coat=0.4), 0.2, 0.16, 5), borde=pr('borde', '#D8CFC0', 0.6), amarillo=pr('amarillo', '#F2B632', 0.5),
        balasto=noise_rough(pr('balasto', '#6A625C', 0.95), 0.95, 0.05, 60, bump=0.8), riel=metal('riel', '#A9A4A0', 0.2), durmiente=madera('durm', '#5A4434', '#3A2C22', 2.0, 0.8),
        globo=pr('globo', '#FFF2DC', 0.3, emit='#FFDDA6', emit_str=2.2), madera=madera('banco', '#8A5A36', '#5E3A22', 2.0, 0.4), tren=pr('tren', '#E9E6EE', 0.22, coat=0.7), vidrio_osc=pr('vo', '#0E1018', 0.05, coat=1.0),
        vent_tren=pr('vt', '#2A2430', 0.08, coat=1.0, emit='#FFCF94', emit_str=0.55), faro=pr('faro', '#FFFFFF', 0.2, emit='#FFF2D8', emit_str=12), led=pr('led', '#FFB02E', 0.4, emit='#FFA21A', emit_str=3.0),
    )
    for y, al in ((10, 0.035), (22, 0.07), (36, 0.13), (50, 0.22)):
        M[f'bruma{y}'] = bruma_mat(f'bruma{y}', al)
    o = {}
    o['L'], o['C'] = cartel(sc, M)
    o['agujas'], o['reloj'] = reloj(sc, M)
    nave(sc, M)
    o['tren'] = tren(sc, M)
    # sol bajo desde el fondo, a la izquierda; rebote cálido frontal para leer el cartel
    sol = bpy.data.lights.new('sol', 'SUN')
    sol.energy, sol.angle, sol.color = 6.5, math.radians(1.2), srgb('#FFC184')[:3]
    so = link(sc, bpy.data.objects.new('sol', sol))
    so.rotation_euler = (math.radians(-62), 0, math.radians(-24))
    area(sc, 'rebote', 5.0, 620, '#FFE9D0', (-3.2, -7.5, 7.5), (0, 0, BZ), sy=4.0)
    area(sc, 'contra', 2.5, 160, '#A98CFF', (4.2, -2.6, 8.2), (0, 0, BZ), sy=2.0)
    cam, cd = camara(sc, 50)
    cd.clip_start, cd.clip_end = 0.02, 400
    o['cam'] = cam
    return sc, o


# ---------------------------------------------------------------- animación
def objetos(o, t):
    L = o['L']
    for r, c, fa, fb, pal, dor in o['C']:
        (a, ca), (b, cb), k = estado(r, c, t)
        fa.data = L[(b, cb, 'arriba')]
        fb.data = L[(a, ca, 'abajo')]
        pal.data = L[(a, ca, 'arriba')]
        dor.data = L[(b, cb, 'dorso')]
        pal.rotation_euler = (math.pi * k, 0, 0)
        # un pelito de desalineación por celda: es mecánico, no digital
        j = ((r * 37 + c * 91) % 17 - 8) / 8
        fa.rotation_euler = (0, 0, math.radians(0.5 * j))
        fb.rotation_euler = (math.radians(0.7 + 0.4 * j), 0, 0)
    h, m, s = o['agujas']
    # 8:59 → 9:00: la aguja de minutos salta en CLIC_RELOJ con rebote
    e = t - CLIC_RELOJ
    salto = 0 if e < 0 else 1 - math.exp(-e * 16) * math.cos(e * 55)
    m.rotation_euler = (0, math.radians(-6 + 6 * salto), 0)
    h.rotation_euler = (0, math.radians(270 - 0.5 + 0.5 * salto), 0)
    # segundero de estación: llega arriba y espera el salto
    seg = min(0.0, (t - CLIC_RELOJ + 0.35) * 6.0)
    s.rotation_euler = (0, math.radians(seg if e < 0 else e * 6), 0)
    # tren: entra frenando
    k = p01(t, PL['tren'][0] - 0.4, 4.6)
    o['tren'].location = (5.3, lerp(58, 5.5, eout(k, 2.6)), 0.0 - 0.35)


def camara_en(o, t):
    cam = o['cam']
    n = next((x for x, (a, b) in PL.items() if a <= t < b), 'tren')
    a, b = PL[n]
    k = (t - a) / (b - a)
    if n == 'macro':
        x0, _, z = celda(1, 0)
        x1 = celda(1, 2)[0]
        dolly(cam, k, (x0 - 1.0, -1.75, z - 0.75), (x1 - 0.55, -1.75, z - 0.5), (x0 + 0.42 + 0.5 * k, 0, z), lens=50, fstop=0.7, foco=(x0 + 0.42 + 0.5 * k, -0.02, z))
    elif n == 'filas':
        z = BZ + 0.15
        grua(cam, k, (1.5, -7.6, z - 2.1), (0.5, -7.2, z - 1.3), (0.0, 0, z - 0.1), (0, 0, z - 0.05), lens=42, fstop=1.6, foco=(0, 0, z))
    elif n == 'nave':
        grua(cam, k, (-1.6, -10.5, 1.5), (-0.7, -9.2, 1.2), (0.2, 0, 5.0), (0.1, 0, 5.2), lens=27, fstop=4.0, foco=(0, 0, BZ))
    elif n == 'ola':
        z = celda(2, 0)[2]
        grua(cam, k, (-3.6, -4.6, z - 1.5), (-1.9, -6.6, z - 1.0), (-0.12, 0, z - 0.1), (0, 0, z - 0.1), lens=40, fstop=1.4, foco=(-0.1, 0, z))
    elif n == 'reloj':
        c = o['reloj']
        grua(cam, k, (c.x - 0.75, c.y - 2.7, c.z - 0.55), (c.x - 0.45, c.y - 2.35, c.z - 0.25), (c.x + 0.05, c.y, c.z + 0.06), (c.x + 0.02, c.y, c.z + 0.05), lens=50, fstop=1.0, foco=(c.x, c.y - 0.15, c.z))
    else:
        kk = clamp((t - a) / (b - a))
        grua(cam, kk, (-0.9, -7.6, 2.6), (-0.9, -10.2, 2.2), (0.35, 0, 4.7), (0.62, 0, 3.95), lens=30, fstop=4.0, foco=(0, 0, BZ))


def main():
    args = args_render(TOTAL, 'out/estacion/frames')
    sc, o = construir(args)

    def act(t, f):
        objetos(o, t)
        camara_en(o, t)
        return sc
    render_cuadros(args, FPS, act)


if __name__ == '__main__':
    main()
