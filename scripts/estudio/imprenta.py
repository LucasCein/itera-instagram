"""
«Hecha a mano» — desarrollo web a medida. Taller de imprenta tipográfica de tarde: tipos de plomo en su caja,
un componedor que arma «BRASA», el rodillo entinta un clisé con la web de la panadería, la prensa de pruebas
pasa, el pliego se levanta y aparece la web impresa; al lado, la misma web viva en una notebook.
Concepto: src/estudio/imprenta/CONCEPTO.md. Texturas: bash scripts/estudio/productos.sh && node scripts/estudio/imprenta_tex.mjs

Escala: 1 unidad = 1 m. Mesa de trabajo con tapa en z=0.9. La ventana está detrás (y≈+1.3), la cámara mira a +Y.

  Style frames: /opt/bpyenv/bin/python scripts/estudio/imprenta.py --out out/imprenta/sf --list 40,120,170,205,250,310,370 --w 1080 --h 1920 --samples 48
  Animatic:     ... --out out/imprenta/anim --w 270 --h 480 --samples 6 --step 3
  Final:        ... --out out/imprenta/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import clamp, lerp, smooth, eio, eout, p01, vl, srgb, link, aim  # noqa: F401

import bmesh
from mathutils import Vector, Matrix

FPS = 24
DUR = 20.0
TOTAL = int(DUR * FPS)
TEX = os.path.join(ROOT, 'out', 'imprenta', 'tex')
FUENTE = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'

# planos (s), medidos sobre la voz (locucion/imprenta: i1@0.5, i2@3.9, i3@9.3, i4@14.4)
PL = [(0.0, 3.7), (3.7, 6.3), (6.3, 7.8), (7.8, 9.3), (9.3, 11.6), (11.6, 14.4), (14.4, DUR)]

MESA_Z = 0.9
CAJA = Vector((-0.80, 0.18, MESA_Z))     # caja de tipos (centro, apoyada en la mesa)
COMP = Vector((-0.38, -0.12, MESA_Z))    # componedor
LOSA = Vector((-0.02, 0.30, MESA_Z))     # losa de tinta
PRENSA = Vector((0.42, 0.05, MESA_Z))    # cama de la prensa de pruebas
NOTE = Vector((1.25, 0.12, MESA_Z))      # notebook y pliego terminado

F = 0.012          # cuerpo del tipo (≈ 36 pt)
ALTO_TIPO = 0.0233  # altura del tipo (estándar)
CLISE = (0.32, 0.20)        # área impresa (misma proporción que la textura 1600×1000)
PAPEL = (0.356, 0.228)      # pliego (1780×1140)


# ---------------------------------------------------------------- materiales
def plomo(name='plomo', color='#5D5B60'):
    m = principled(name, color, rough=0.38, metal=1.0)
    return noise_rough(m, 0.4, 0.15, 900, bump=0.04)


def tinta_mat(name='tinta', color='#4A25C4'):
    return principled(name, color, rough=0.12, coat=0.6)


def papel_algodon(name='papel', color='#F1EADC'):
    m = principled(name, color, rough=0.9)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.08
    return noise_rough(m, 0.9, 0.05, 700, bump=0.06)


def imagen(name, file, rough=0.8, espejo=False, bump=0.0):
    """Imagen sobre papel (pliego impreso). espejo=True para el clisé."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Subsurface Weight'].default_value = 0.06
    uv = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    if espejo:
        mp.inputs['Scale'].default_value = (-1, 1, 1)
        mp.inputs['Location'].default_value = (1, 0, 0)
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(os.path.join(TEX, file), check_existing=True)
    tex.extension = 'CLIP'
    nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.invert = True
        nt.links.new(tex.outputs['Color'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def clise_mat():
    """Clisé de magnesio con la web en relieve (espejada). `entintado` (0-1 en X del objeto) avanza con el rodillo."""
    m = bpy.data.materials.new('clise')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    uv = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (-1, 1, 1)
    mp.inputs['Location'].default_value = (1, 0, 0)
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(os.path.join(TEX, 'clise.png'), check_existing=True)
    tex.extension = 'EXTEND'
    nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    # relieve: 1 donde hay tinta en la prueba (zonas oscuras)
    inv = nt.nodes.new('ShaderNodeMath')
    inv.operation = 'SUBTRACT'
    inv.inputs[0].default_value = 1.0
    bw = nt.nodes.new('ShaderNodeRGBToBW')
    nt.links.new(tex.outputs['Color'], bw.inputs[0])
    nt.links.new(bw.outputs[0], inv.inputs[1])
    rel = nt.nodes.new('ShaderNodeMath')
    rel.operation = 'GREATER_THAN'
    rel.inputs[1].default_value = 0.18
    nt.links.new(inv.outputs[0], rel.inputs[0])
    # frente de entintado: U < avance
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(uv.outputs['UV'], sep.inputs[0])
    avance = nt.nodes.new('ShaderNodeValue')
    avance.name = 'avance'
    avance.outputs[0].default_value = 0.0
    lt = nt.nodes.new('ShaderNodeMath')
    lt.operation = 'LESS_THAN'
    nt.links.new(sep.outputs['X'], lt.inputs[0])
    nt.links.new(avance.outputs[0], lt.inputs[1])
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    nt.links.new(rel.outputs[0], mul.inputs[0])
    nt.links.new(lt.outputs[0], mul.inputs[1])
    # magnesio: el fondo grabado queda oscuro y mate, el relieve brilla; la tinta cubre el relieve
    base = nt.nodes.new('ShaderNodeMix')
    base.data_type = 'RGBA'
    base.inputs['A'].default_value = srgb('#45424A')
    base.inputs['B'].default_value = srgb('#C4C1C8')
    nt.links.new(rel.outputs[0], base.inputs['Factor'])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    nt.links.new(base.outputs['Result'], mix.inputs['A'])
    mix.inputs['B'].default_value = srgb('#4A25C4')
    nt.links.new(mul.outputs[0], mix.inputs['Factor'])
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value = 0.55
    mr.inputs['To Max'].default_value = 0.1
    nt.links.new(mul.outputs[0], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    mm = nt.nodes.new('ShaderNodeMapRange')
    mm.inputs['To Min'].default_value = 0.25
    mm.inputs['To Max'].default_value = 0.0
    nt.links.new(mul.outputs[0], mm.inputs['Value'])
    nt.links.new(mm.outputs['Result'], b.inputs['Metallic'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.7
    bp.inputs['Distance'].default_value = 0.0008
    nt.links.new(rel.outputs[0], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m, avance


# ---------------------------------------------------------------- tipos de plomo
_TIPOS = {}


def malla_tipo(letra, mat_cuerpo, mat_cara):
    """Tipo móvil: cuerpo con bisel y cran (muesca) + ojo de la letra espejado en relieve. Una malla por letra (se comparte)."""
    if letra in _TIPOS:
        return _TIPOS[letra]
    cu = bpy.data.curves.new('g_' + letra, 'FONT')
    cu.body = letra
    cu.size = F * 0.95
    cu.extrude = 0.0006
    cu.bevel_depth = 0.00012
    cu.font = bpy.data.fonts.load(FUENTE, check_existing=True)
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    gob = bpy.data.objects.new('g_' + letra, cu)
    bpy.context.scene.collection.objects.link(gob)
    dg = bpy.context.evaluated_depsgraph_get()
    gme = bpy.data.meshes.new_from_object(gob.evaluated_get(dg))
    bpy.data.objects.remove(gob)
    xs = [v.co.x for v in gme.vertices] or [0.0]
    ancho = max(xs) - min(xs) + F * 0.16
    ancho = max(ancho, F * 0.42)
    prof = F * 1.02
    bm = bmesh.new()
    # cuerpo (z de 0 a ALTO_TIPO - 0.0008) con hombro biselado
    h = ALTO_TIPO - 0.0008
    r = bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(ancho, prof, h), verts=r['verts'])
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=r['verts'])
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges], offset=0.00025, segments=2, affect='EDGES')
    # cran: canaleta en el frente del cuerpo
    r2 = bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(ancho * 1.001, 0.0008, 0.0012), verts=r2['verts'])
    bmesh.ops.translate(bm, vec=(0, -prof / 2 - 0.0002, h * 0.35), verts=r2['verts'])
    for f in bm.faces:
        f.material_index = 0
    n0 = len(bm.faces)
    # ojo de la letra: espejado en X, sobre el cuerpo
    gbm = bmesh.new()
    gbm.from_mesh(gme)
    for v in gbm.verts:
        v.co.x = -v.co.x
        v.co.z += h + 0.0006
    bmesh.ops.reverse_faces(gbm, faces=gbm.faces)
    tmp = bpy.data.meshes.new('tmp')
    gbm.to_mesh(tmp)
    gbm.free()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
    bm.faces.ensure_lookup_table()
    for i in range(n0, len(bm.faces)):
        bm.faces[i].material_index = 1
    me = bpy.data.meshes.new('tipo_' + letra)
    bm.to_mesh(me)
    bm.free()
    bpy.data.meshes.remove(gme)
    me.materials.append(mat_cuerpo)
    me.materials.append(mat_cara)
    for p in me.polygons:
        p.use_smooth = False
    _TIPOS[letra] = (me, ancho, prof)
    return _TIPOS[letra]


def tipo(sc, letra, loc, rot=(0, 0, 0), mats=None):
    me, ancho, prof = malla_tipo(letra, *mats)
    ob = link(sc, bpy.data.objects.new('tipo_' + letra, me))
    ob.location = loc
    ob.rotation_euler = rot
    return ob, ancho, prof


# ---------------------------------------------------------------- piezas del taller
def caja_de_tipos(sc, centro, mats, madera_m, rng):
    """Caja de tipos (cajón de chibalete) con compartimentos de tamaños distintos, llenos de tipos parados."""
    W, D, H = 0.62, 0.40, 0.035
    fondo = box(sc, 'caja_fondo', (W, D, 0.006), (centro.x, centro.y, centro.z + 0.003), madera_m, bevel=0.001)
    for sx in (-1, 1):
        box(sc, 'caja_lado', (0.012, D, H), (centro.x + sx * (W / 2 - 0.006), centro.y, centro.z + H / 2), madera_m, bevel=0.0015)
    for sy in (-1, 1):
        box(sc, 'caja_frente', (W, 0.012, H), (centro.x, centro.y + sy * (D / 2 - 0.006), centro.z + H / 2), madera_m, bevel=0.0015)
    # tirador de bronce y portaetiqueta en el frente
    bronce = noise_rough(principled('bronce', '#B08A4E', rough=0.3, metal=1.0), 0.3, 0.12, 200)
    box(sc, 'portaetiqueta', (0.09, 0.003, 0.022), (centro.x, centro.y - D / 2 - 0.001, centro.z + H * 0.55), bronce, bevel=0.0008)
    eti = principled('etiqueta_caja', '#EDE3CF', rough=0.8)
    box(sc, 'etiqueta_caja', (0.078, 0.002, 0.014), (centro.x, centro.y - D / 2 - 0.0028, centro.z + H * 0.55), eti)
    # grilla: 8 columnas × 5 filas con algunas celdas dobles
    cols, filas = 8, 5
    cw, ch = (W - 0.024) / cols, (D - 0.024) / filas
    sep_m = madera_m
    for i in range(1, cols):
        x = centro.x - W / 2 + 0.012 + i * cw
        box(sc, 'div_v', (0.004, D - 0.024, H * 0.8), (x, centro.y, centro.z + H * 0.4), sep_m)
    for j in range(1, filas):
        y = centro.y - D / 2 + 0.012 + j * ch
        box(sc, 'div_h', (W - 0.024, 0.004, H * 0.8), (centro.x, y, centro.z + H * 0.4), sep_m)
    letras = 'AEIOUBCDFGHLMNPRSTVQJZXYK'
    k = 0
    for i in range(cols):
        for j in range(filas):
            letra = letras[k % len(letras)]
            k += 1
            me, aw, ap = malla_tipo(letra, *mats)
            x0 = centro.x - W / 2 + 0.012 + i * cw + 0.004
            y0 = centro.y - D / 2 + 0.012 + j * ch + 0.004
            nx = max(1, int((cw - 0.008) / (aw + 0.0004)))
            ny = max(1, int((ch - 0.008) / (ap + 0.0004)))
            vacio = rng.random() < 0.12
            for a in range(nx):
                for b in range(ny):
                    if vacio and rng.random() < 0.7:
                        continue
                    if rng.random() < 0.06:   # alguno volcado
                        ob = link(sc, bpy.data.objects.new('tipo', me))
                        ob.location = (x0 + (a + 0.5) * (aw + 0.0004), y0 + (b + 0.5) * (ap + 0.0004), centro.z + 0.006 + ap / 2)
                        ob.rotation_euler = (math.radians(90), 0, rng.uniform(0, 6.28))
                        continue
                    ob = link(sc, bpy.data.objects.new('tipo', me))
                    ob.location = (x0 + (a + 0.5) * (aw + 0.0004), y0 + (b + 0.5) * (ap + 0.0004), centro.z + 0.006 - rng.uniform(0, 0.0015))
                    ob.rotation_euler = (rng.uniform(-0.03, 0.03), rng.uniform(-0.03, 0.03), rng.uniform(-0.04, 0.04))


def componedor(sc, centro, acero):
    """Componedor de acero: platina, pared de fondo, escuadra fija y escuadra móvil con traba."""
    L, A = 0.24, 0.05
    box(sc, 'comp_platina', (L, A, 0.003), (centro.x, centro.y, centro.z + 0.0015), acero, bevel=0.0005)
    box(sc, 'comp_fondo', (L, 0.003, 0.028), (centro.x, centro.y + A / 2, centro.z + 0.014), acero, bevel=0.0005)
    box(sc, 'comp_cabeza', (0.003, A, 0.02), (centro.x - L / 2, centro.y, centro.z + 0.01), acero, bevel=0.0005)
    box(sc, 'comp_escuadra', (0.004, A * 0.92, 0.016), (centro.x + 0.075, centro.y, centro.z + 0.008), acero, bevel=0.0005)
    cyl('comp_traba', 0.006, 0.01, (centro.x + 0.075, centro.y + A / 2 + 0.006, centro.z + 0.02), principled('traba', '#2E2C30', rough=0.3, metal=1.0), verts=24, rot=(math.radians(90), 0, 0))


def rodillo(sc, madera_m, tinta):
    """Rodillo de entintar (brayer): goma entintada, horquilla de acero y mango de madera. Pivote en el eje."""
    root = link(sc, bpy.data.objects.new('rodillo', None))
    r = 0.028
    goma = cyl('goma', r, 0.15, (0, 0, 0), tinta, verts=64, bevel=0.003, rot=(0, math.radians(90), 0))
    goma.parent = root
    ac = principled('horquilla', '#9A979E', rough=0.25, metal=1.0)
    for sx in (-1, 1):
        b = box(sc, 'horq', (0.004, 0.012, 0.07), (sx * 0.08, 0, 0.03), ac, bevel=0.001)
        b.parent = root
    t = box(sc, 'horq_t', (0.164, 0.012, 0.004), (0, 0, 0.064), ac, bevel=0.001)
    t.parent = root
    # vástago de acero que sale del travesaño y mango de madera en el mismo eje (inclinado hacia atrás)
    d = Vector((0, -math.sin(math.radians(55)), math.cos(math.radians(55))))
    base = Vector((0, 0, 0.066))
    v = cyl('vastago', 0.004, 0.04, base + d * 0.02, ac, verts=16, rot=(math.radians(55), 0, 0))
    v.parent = root
    m = cyl('mango', 0.012, 0.12, base + d * 0.1, madera_m, verts=32, bevel=0.004, rot=(math.radians(55), 0, 0))
    m.parent = root
    return root, goma


def prensa(sc, centro, hierro, acero, madera_m):
    """Prensa de pruebas de mesa: cama de hierro, rieles, carro con cilindro forrado y manivela. Devuelve el carro."""
    BL, BA = 0.62, 0.42
    box(sc, 'cama', (BL, BA, 0.05), (centro.x, centro.y, centro.z + 0.025), hierro, bevel=0.004)
    for sy in (-1, 1):
        box(sc, 'riel', (BL + 0.04, 0.025, 0.02), (centro.x, centro.y + sy * (BA / 2 + 0.0125), centro.z + 0.04), acero, bevel=0.002)
    # rama (chase) de hierro con imposición de madera y cuñas alrededor del clisé
    z = centro.z + 0.05
    rama = principled('rama', '#3A3836', rough=0.45, metal=0.9)
    cw, cd = CLISE[0] + 0.12, CLISE[1] + 0.10
    for sx in (-1, 1):
        box(sc, 'rama_v', (0.014, cd + 0.028, 0.02), (centro.x + sx * (cw / 2 + 0.007), centro.y, z + 0.01), rama, bevel=0.001)
    for sy in (-1, 1):
        box(sc, 'rama_h', (cw, 0.014, 0.02), (centro.x, centro.y + sy * (cd / 2 + 0.007), z + 0.01), rama, bevel=0.001)
    imp = madera('imposicion', '#B98A5A', '#8D6440', escala=40)
    box(sc, 'imp_izq', (0.06 - 0.002, cd, 0.018), (centro.x - CLISE[0] / 2 - 0.03, centro.y, z + 0.009), imp, bevel=0.0008)
    box(sc, 'imp_der', (0.06 - 0.002, cd, 0.018), (centro.x + CLISE[0] / 2 + 0.03, centro.y, z + 0.009), imp, bevel=0.0008)
    box(sc, 'imp_sup', (CLISE[0], 0.05 - 0.002, 0.018), (centro.x, centro.y + CLISE[1] / 2 + 0.025, z + 0.009), imp, bevel=0.0008)
    box(sc, 'imp_inf', (CLISE[0], 0.05 - 0.002, 0.018), (centro.x, centro.y - CLISE[1] / 2 - 0.025, z + 0.009), imp, bevel=0.0008)
    for k in range(3):
        cyl('cuna', 0.006, 0.02, (centro.x + cw / 2 - 0.002, centro.y - 0.08 + k * 0.08, z + 0.019), acero, verts=24, rot=(0, math.radians(90), 0))
    # taco de madera + clisé
    box(sc, 'taco', (CLISE[0], CLISE[1], 0.016), (centro.x, centro.y, z + 0.008), madera('taco', '#C9A06E', '#9C7246', escala=30), bevel=0.0006)
    cm, avance = clise_mat()
    bpy.ops.mesh.primitive_plane_add(size=1)
    cl = bpy.context.active_object
    cl.name = 'clise'
    cl.scale = (CLISE[0], CLISE[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    cl.location = (centro.x, centro.y, z + 0.0185)
    cl.data.materials.append(cm)
    # carro: dos laterales que corren por los rieles + cilindro forrado de fieltro + manivela
    carro = link(sc, bpy.data.objects.new('carro', None))
    giro = link(sc, bpy.data.objects.new('giro', None))   # engranajes y manivela giran con el avance
    giro.parent = carro
    R = 0.075
    cil = cyl('cilindro', R, BA + 0.02, (0, 0, 0), noise_rough(principled('fieltro', '#2D2A33', rough=0.85), 0.85, 0.05, 400, bump=0.05), verts=96, bevel=0.004, rot=(math.radians(90), 0, 0))
    cil.parent = carro
    for sy in (-1, 1):
        # lateral de fundición con alivianamientos y rueda dentada que engrana en la cremallera del riel
        b = rounded_rect_curve('lateral', 0.2, 0.25, 0.05, extrude=0.01, bevel=0.003, mat=hierro)
        link(sc, b)
        b.parent = carro
        b.location = (0, sy * (BA / 2 + 0.025), 0.03)
        b.rotation_euler = (math.radians(90), 0, 0)
        for hx in (-0.05, 0.05):
            h = cyl('aliv', 0.022, 0.024, (hx, sy * (BA / 2 + 0.025), 0.095), principled('aliv', '#141716', rough=0.6), verts=32, rot=(math.radians(90), 0, 0))
            h.parent = carro
        g = cyl('engranaje', 0.062, 0.012, (0, sy * (BA / 2 + 0.04), 0), acero, verts=64, bevel=0.001, rot=(math.radians(90), 0, 0))
        g.parent = giro
        for d in range(28):
            a = d / 28 * math.tau
            t_ = box(sc, 'diente', (0.007, 0.012, 0.01), (0.066 * math.cos(a), sy * (BA / 2 + 0.04), 0.066 * math.sin(a)), acero)
            t_.rotation_euler = (0, -a, 0)
            t_.parent = giro
        for bx in (-0.07, 0.07):
            for bz in (-0.07, 0.13):
                bo = cyl('bulon', 0.006, 0.006, (bx, sy * (BA / 2 + 0.036), bz), acero, verts=6, rot=(math.radians(90), 0, 0))
                bo.parent = carro
        e = cyl('eje_tapa', 0.03, 0.03, (0, sy * (BA / 2 + 0.045), 0), acero, verts=48, bevel=0.003, rot=(math.radians(90), 0, 0))
        e.parent = carro
    pu = box(sc, 'puente', (0.05, BA + 0.07, 0.03), (0, 0, 0.14), hierro, bevel=0.004)
    pu.parent = carro
    mani = cyl('manivela', 0.009, 0.1, (0, -(BA / 2 + 0.06), 0.05), acero, verts=24, bevel=0.002, rot=(0, 0, 0))
    mani.parent = giro
    pomo = cyl('pomo', 0.016, 0.06, (0, -(BA / 2 + 0.095), 0.095), madera_m, verts=32, bevel=0.006, rot=(math.radians(90), 0, 0))
    pomo.parent = giro
    carro.location = (centro.x - BL / 2 - 0.1, centro.y, z + 0.0185 + 0.0004 + R)
    return carro, cil, giro, avance, z + 0.0185


def pliego_obj(sc, nombre, impreso):
    """Pliego de algodón: dos caras (blanca arriba, impresa abajo). Pivote en el borde del fondo (para levantarlo)."""
    root = link(sc, bpy.data.objects.new(nombre, None))
    for lado, mat in (('arriba', papel_algodon()), ('abajo', impreso)):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=24, size=1)
        p = bpy.context.active_object
        p.name = f'{nombre}_{lado}'
        p.scale = (PAPEL[0], PAPEL[1], 1)
        bpy.ops.object.transform_apply(scale=True)
        p.data.materials.append(mat)
        if lado == 'abajo':
            p.rotation_euler = (math.radians(180), 0, 0)   # la cara impresa mira hacia abajo
            p.location = (0, -PAPEL[1] / 2, -0.0002)
        else:
            p.location = (0, -PAPEL[1] / 2, 0)
        p.parent = root
        bd = p.modifiers.new('curva', 'SIMPLE_DEFORM')
        bd.deform_method = 'BEND'
        bd.deform_axis = 'X'
        bd.angle = 0.0
        p['bend'] = bd.name
    return root


def chibalete(sc, x, y, madera_m, bronce, etiqueta):
    """Mueble chibalete: columna de cajones de tipos con tiradores de bronce y portaetiquetas."""
    W, D, H = 0.95, 0.55, 1.35
    box(sc, 'chib', (W, D, H), (x, y, H / 2), madera_m, bevel=0.01)
    for i in range(14):
        z = 0.08 + i * 0.088
        box(sc, 'cajon', (W - 0.06, 0.01, 0.075), (x, y - D / 2 - 0.004, z + 0.04), madera_m, bevel=0.004)
        for sx in (-0.2, 0.2):
            box(sc, 'tirador', (0.07, 0.014, 0.012), (x + sx, y - D / 2 - 0.014, z + 0.045), bronce, bevel=0.003)
        box(sc, 'porta', (0.07, 0.004, 0.028), (x, y - D / 2 - 0.011, z + 0.045), bronce, bevel=0.001)
        box(sc, 'etq', (0.06, 0.002, 0.02), (x, y - D / 2 - 0.0135, z + 0.045), etiqueta)


def construir(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'TALLER'
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.view_settings.exposure = 0.35
    sc.render.use_persistent_data = True   # no rearma la escena en cada cuadro
    bg = cielo_degradado(sc, abajo='#F6C79A', arriba='#9BB2D6', fuerza=0.35)
    o = {'bg': bg}
    rng = random.Random(7)

    # --- arquitectura: piso de pinotea, pared de ladrillo a la vista con ventana grande, revoque a la izquierda
    box(sc, 'piso', (12, 12, 0.1), (0, 0, -0.05), madera('pinotea', '#8B5E3B', '#5E3C24', escala=1.4, rough=0.55))
    lad = ladrillo('ladrillo', '#8F5742', '#64392B', '#94887A', escala=3.2)
    # los ladrillos se dibujan en XY: se pasa la pared (XZ) a ese plano
    nt = lad.node_tree
    br = next(n for n in nt.nodes if n.type == 'TEX_BRICK')
    tc, sp, cb = (nt.nodes.new(k) for k in ('ShaderNodeNewGeometry', 'ShaderNodeSeparateXYZ', 'ShaderNodeCombineXYZ'))
    nt.links.new(tc.outputs['Position'], sp.inputs[0])
    nt.links.new(sp.outputs['X'], cb.inputs['X'])
    nt.links.new(sp.outputs['Z'], cb.inputs['Y'])
    nt.links.new(cb.outputs[0], br.inputs['Vector'])
    br.inputs['Mortar Size'].default_value = 0.011
    br.inputs['Mortar Smooth'].default_value = 0.3
    br.inputs['Brick Width'].default_value = 0.7
    br.inputs['Row Height'].default_value = 0.21
    # manchas y desgaste: ruido que oscurece por zonas
    ru, mz = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeMix')
    ru.inputs['Scale'].default_value = 5
    ru.inputs['Detail'].default_value = 8
    mz.data_type = 'RGBA'
    mz.blend_type = 'MULTIPLY'
    mz.inputs['Factor'].default_value = 0.75
    nt.links.new(tc.outputs['Position'], ru.inputs['Vector'])
    nt.links.new(br.outputs['Color'], mz.inputs['A'])
    nt.links.new(ru.outputs['Fac'], mz.inputs['B'])
    nt.links.new(mz.outputs['Result'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    wy = 1.35
    vx0, vx1, vz0, vz1 = -1.3, 0.9, 1.05, 2.75
    box(sc, 'pared_izq_f', (3.2, 0.25, 3.6), (vx0 - 1.6, wy, 1.8), lad)
    box(sc, 'pared_der_f', (3.2, 0.25, 3.6), (vx1 + 1.6, wy, 1.8), lad)
    box(sc, 'pared_abajo', (vx1 - vx0, 0.25, vz0), ((vx0 + vx1) / 2, wy, vz0 / 2), lad)
    box(sc, 'pared_arriba', (vx1 - vx0, 0.25, 3.6 - vz1), ((vx0 + vx1) / 2, wy, (3.6 + vz1) / 2), lad)
    box(sc, 'pared_lat', (0.25, 6, 3.6), (-3.2, -1.6, 1.8), yeso('revoque', '#D9CFC2', escala=50, bump=0.15))
    box(sc, 'techo', (12, 12, 0.1), (0, 0, 3.6), principled('techo', '#CFC6BA', rough=0.9))
    # ventana de hierro con vidrios repartidos
    hierro_v = principled('hierro_v', '#23262A', rough=0.5, metal=0.6)
    for k in range(5):
        x = vx0 + 0.02 + k * (vx1 - vx0 - 0.04) / 4
        box(sc, 'v_mont', (0.035, 0.05, vz1 - vz0), (x, wy, (vz0 + vz1) / 2), hierro_v)
    for k in range(5):
        z = vz0 + 0.02 + k * (vz1 - vz0 - 0.04) / 4
        box(sc, 'v_trav', (vx1 - vx0, 0.05, 0.035), ((vx0 + vx1) / 2, wy, z), hierro_v)
    vv = box(sc, 'vidrio', (vx1 - vx0, 0.006, vz1 - vz0), ((vx0 + vx1) / 2, wy, (vz0 + vz1) / 2), vidrio('vidrio', rough=0.06))
    vv.visible_shadow = False
    box(sc, 'alfeizar', (vx1 - vx0 + 0.1, 0.32, 0.05), ((vx0 + vx1) / 2, wy - 0.1, vz0 - 0.025), principled('alf', '#B9B2A6', rough=0.6))
    # exterior: patio con medianera y árbol (planos lejanos, sin sombra)
    foto = os.path.join(ROOT, 'public', 'estudio', 'productos', 'patio.jpg')
    ext, _ = image_mat('patio', foto, emit=1.4, rough=1.0)
    e = plano_foto('patio', ext, 7.0, 4.67, (-0.2, 4.2, 2.0), (math.radians(90), 0, 0))
    e.visible_shadow = False
    # sol de la tarde por la ventana: dibuja la carpintería en la mesa
    l = bpy.data.lights.new('sol', 'SUN')
    l.color = srgb('#FFC98E')[:3]
    l.energy = 8.0
    l.angle = math.radians(1.2)
    sol = link(sc, bpy.data.objects.new('sol', l))
    sol.location = (-2, 6, 5)
    aim(sol, (0.6, -0.4, 0.4))
    o['sol'] = l

    # --- mesa de trabajo (mármol de imprenta sobre bastidor de madera)
    mad = madera('mesa', '#7A5236', '#4E3322', escala=2.0)
    marmol = noise_rough(principled('platina_mesa', '#55514C', rough=0.42, metal=0.35), 0.42, 0.18, 9, bump=0.03)  # mármol de imprenta: platina de acero gastada
    box(sc, 'tapa_mesa', (3.4, 1.0, 0.05), (0.2, 0.15, MESA_Z - 0.025), marmol, bevel=0.004)
    box(sc, 'bastidor', (3.3, 0.9, 0.12), (0.2, 0.15, MESA_Z - 0.11), mad, bevel=0.005)
    for sx in (-1.55, 1.95):
        for sy in (-0.28, 0.58):
            box(sc, 'pata_mesa', (0.08, 0.08, MESA_Z - 0.17), (sx, sy, (MESA_Z - 0.17) / 2), mad, bevel=0.004)
    box(sc, 'estante_mesa', (3.2, 0.8, 0.03), (0.2, 0.15, 0.18), mad, bevel=0.003)
    # resmas y cajas de papel en el estante de abajo
    kraft = noise_rough(principled('kraft', '#A67C4E', rough=0.8), 0.8, 0.1, 90, bump=0.1)
    eti_r = papel_algodon('etiqueta_resma', '#F1EADC')
    for k in range(6):
        for n in range(1 + (k * 7) % 3):
            w = 0.36 + 0.03 * ((k + n) % 3)
            x, z = -1.2 + k * 0.52 + rng.uniform(-0.03, 0.03), 0.195 + n * 0.082 + 0.04
            box(sc, 'resma', (w, 0.3, 0.078), (x, 0.1, z), kraft, bevel=0.004)
            box(sc, 'resma_etq', (0.12, 0.002, 0.045), (x + 0.06, -0.051, z), eti_r)
            box(sc, 'resma_banda', (0.02, 0.304, 0.08), (x - 0.1, 0.1, z), principled('banda', '#5B3FC0', rough=0.5))

    bronce = noise_rough(principled('bronce', '#B08A4E', rough=0.3, metal=1.0), 0.3, 0.12, 200)
    chibalete(sc, -2.3, 0.85, madera('chib', '#6E4A30', '#4A311F', escala=2.5), bronce, principled('etq', '#EDE3CF', rough=0.8))
    chibalete(sc, 2.55, 0.85, madera('chib2', '#6E4A30', '#4A311F', escala=2.5), bronce, principled('etq2', '#EDE3CF', rough=0.8))

    # --- tipos
    mats = (plomo('plomo', '#77747C'), noise_rough(principled('cara_tipo', '#D2CFD8', rough=0.24, metal=1.0), 0.24, 0.1, 500))
    caja_de_tipos(sc, CAJA, mats, madera('caja', '#B08559', '#86603D', escala=18), rng)
    acero = noise_rough(principled('acero', '#A7A4AA', rough=0.22, metal=1.0), 0.22, 0.1, 300)
    componedor(sc, COMP, acero)
    o['comp'] = []
    # dos líneas ya compuestas (el titular de la web) contra el fondo, con interlíneas de plomo; «BRASA» entra delante
    def linea(texto, dy):
        xs, piezas = COMP.x - 0.118, []
        for ch in reversed(texto):   # espejado: así se lee en la prueba
            if ch == ' ':
                b = box(sc, 'espacio', (F * 0.35, F * 1.02, ALTO_TIPO * 0.8), (xs + F * 0.175, COMP.y + dy, COMP.z + 0.003 + ALTO_TIPO * 0.4), mats[0], bevel=0.0002)
                xs += F * 0.35 + 0.0002
                continue
            ob, aw, ap = tipo(sc, ch, (0, 0, 0), mats=mats)
            dest = Vector((xs + aw / 2, COMP.y + dy, COMP.z + 0.003 + rng.uniform(0, 0.0002)))
            ob.location = dest
            piezas.append((ob, dest))
            xs += aw + 0.0002
        return piezas
    paso = F * 1.02 + 0.0016
    y0 = 0.025 - 0.0015 - F * 0.51
    linea('PAN DE VERDAD', y0)
    linea('HECHO DESPACIO', y0 - paso)
    for k in range(2):
        box(sc, 'interlinea', (0.19, 0.0013, ALTO_TIPO * 0.82), (COMP.x - 0.022, COMP.y + y0 - paso * (k + 0.5), COMP.z + 0.003 + ALTO_TIPO * 0.41), mats[0])
    o['comp'] = linea('BRASA', y0 - 2 * paso)
    # prueba anterior debajo del componedor (color y contexto)
    plano_foto('prueba_debajo', imagen('prueba_debajo', 'pliego.png', rough=0.85), PAPEL[0], PAPEL[1], (COMP.x - 0.03, COMP.y - 0.01, MESA_Z + 0.0004), (0, 0, math.radians(-12)))
    # tipos sueltos sobre la mesa (detalle)
    for k, letra in enumerate('ITERA'):
        ob, aw, ap = tipo(sc, letra, (COMP.x - 0.02 + k * 0.026, COMP.y - 0.09 + rng.uniform(-0.01, 0.01), MESA_Z), mats=mats)
        if k % 2:
            ob.rotation_euler = (math.radians(90), 0, rng.uniform(0, 6))
            ob.location.z = MESA_Z + ap / 2

    # --- losa de tinta: vidrio grueso con tinta violeta extendida + lata de tinta + espátula
    box(sc, 'losa', (0.36, 0.26, 0.012), (LOSA.x, LOSA.y, LOSA.z + 0.006), vidrio('losa_vidrio', '#E9EEF0', rough=0.05), bevel=0.002)
    tinta = tinta_mat()
    capa = noise_rough(principled('tinta_capa', '#4A25C4', rough=0.1, coat=0.5), 0.12, 0.08, 30, bump=0.25)
    box(sc, 'tinta_capa', (0.24, 0.17, 0.0012), (LOSA.x, LOSA.y, LOSA.z + 0.0126), capa)
    cyl('lata', 0.05, 0.07, (LOSA.x + 0.28, LOSA.y + 0.05, LOSA.z + 0.035), metal('lata', '#B8B4AE', rough=0.3), verts=64, bevel=0.003)
    cyl('lata_tapa', 0.051, 0.006, (LOSA.x + 0.34, LOSA.y - 0.06, LOSA.z + 0.003), tinta, verts=64, bevel=0.002)
    esp = box(sc, 'espatula', (0.16, 0.028, 0.002), (LOSA.x - 0.1, LOSA.y - 0.17, LOSA.z + 0.001), acero, bevel=0.0008)
    esp.rotation_euler = (0, 0, math.radians(18))
    m_esp = cyl('espatula_mango', 0.01, 0.1, (LOSA.x - 0.22, LOSA.y - 0.21, LOSA.z + 0.01), mad, verts=24, bevel=0.003, rot=(0, math.radians(90), math.radians(18)))
    o['rod'], o['goma'] = rodillo(sc, mad, tinta)

    # --- prensa de pruebas con el clisé y el pliego
    hierro = noise_rough(principled('hierro', '#2F3A36', rough=0.45, metal=0.7), 0.45, 0.12, 60, bump=0.03)
    o['carro'], o['cilindro'], o['giro'], o['avance'], zc = prensa(sc, PRENSA, hierro, acero, mad)
    o['zclise'] = zc
    impreso = imagen('pliego_impreso', 'pliego.png', rough=0.85)
    o['pliego'] = pliego_obj(sc, 'pliego', impreso)
    o['pliego'].location = (PRENSA.x, PRENSA.y + PAPEL[1] / 2, zc + 0.0012)
    o['pliego'].hide_render = True

    # --- notebook con la web viva y el pliego terminado al lado
    lap = laptop(sc, os.path.join(TEX, 'web.png'), ancho=1.1, apertura=110)   # se arma grande y se escala (biseles y teclas en proporción)
    lap['root'].scale = (0.31, 0.31, 0.31)
    lap['root'].location = (NOTE.x + 0.12, NOTE.y + 0.05, MESA_Z)
    lap['root'].rotation_euler = (0, 0, math.radians(-14))
    hecho = plano_foto('pliego_hecho', imagen('pliego_hecho', 'pliego.png', rough=0.85), PAPEL[0], PAPEL[1], (NOTE.x - 0.24, NOTE.y - 0.08, MESA_Z + 0.0008), (0, 0, math.radians(7)))
    # taza y lápiz junto a la notebook
    cyl('taza', 0.04, 0.09, (NOTE.x + 0.36, NOTE.y - 0.2, MESA_Z + 0.045), ceramica('taza', '#EDE6DA'), verts=64, bevel=0.004)
    lapiz = cyl('lapiz', 0.004, 0.17, (NOTE.x - 0.02, NOTE.y - 0.24, MESA_Z + 0.004), principled('lapiz', '#E0B33C', rough=0.4), verts=6, rot=(0, math.radians(90), math.radians(-30)))

    # tipos sueltos y lata de tinta abierta en primer plano
    for k, ch in enumerate('BRASAWEB'):
        ob, aw, ap = tipo(sc, ch, (NOTE.x - 0.2 + k * 0.03 + rng.uniform(-0.01, 0.01), NOTE.y - 0.32 + rng.uniform(-0.03, 0.03), MESA_Z), (0, 0, rng.uniform(-1, 1)), mats=mats)
        if k % 3 == 1:
            ob.rotation_euler = (math.radians(90), 0, rng.uniform(0, 6))
            ob.location.z += ap / 2
    cyl('lata2', 0.045, 0.045, (NOTE.x + 0.2, NOTE.y - 0.3, MESA_Z + 0.0225), metal('lata2', '#B8B4AE', rough=0.3), verts=64, bevel=0.003)
    cyl('lata2_tinta', 0.04, 0.002, (NOTE.x + 0.2, NOTE.y - 0.3, MESA_Z + 0.0455), tinta, verts=64)

    # --- pliegos colgados secándose (fondo)
    hilo = principled('hilo', '#E8E0D2', rough=0.8)
    cyl('hilo', 0.0015, 3.0, (0.1, 1.05, 2.35), hilo, verts=8, rot=(0, math.radians(90), 0))
    mpl = imagen('colgado', 'pliego.png', rough=0.85)
    for k, x in enumerate((-0.95, -0.45, 0.6, 1.1)):
        pl = plano_foto(f'colgado{k}', mpl if k % 2 == 0 else papel_algodon('colg_b', '#EFE7D8'), 0.4, 0.26, (x, 1.04, 2.2), (math.radians(90), 0, math.radians(rng.uniform(-3, 3))))
        pl.visible_shadow = False
        for sx in (-0.15, 0.15):
            box(sc, 'pinza', (0.012, 0.01, 0.05), (x + sx, 1.035, 2.34), madera('pinza', '#D6B48A', '#B8946A', escala=50))

    # --- luces de estudio (se reprograman por plano) + cámara
    o['rig'] = rig_estudio(sc)
    cam, cd = camara(sc, 50)
    cd.clip_start = 0.005
    o['cam'] = cam
    return sc, o


# ---------------------------------------------------------------- animación
def entra_letra(i):
    """Momento (s) en que cae la letra i al componedor (siguiendo «Se eligen letra por letra»)."""
    return 3.95 + i * 0.4


def objetos(o, t):
    # componedor: cada tipo baja desde arriba y se acomoda con un pequeño rebote
    for i, (ob, dest) in enumerate(o['comp']):
        k = p01(t, entra_letra(i), 0.32)
        ob.hide_render = k <= 0
        ob.location = dest + Vector((0, -0.02 * (1 - eout(k)), 0.06 * (1 - eout(k, 4))))
        ob.rotation_euler = ((1 - eout(k)) * 0.4, (1 - eout(k)) * -0.15, 0)
    # rodillo: en la losa hasta 6.3; cruza el clisé de izq. a der. entre 6.45 y 7.6
    rod, zc = o['rod'], o['zclise']
    r = 0.028
    if t < 6.3 or t >= 7.8:   # en la losa (antes de entintar y después, ya apoyado)
        rod.location = (LOSA.x + 0.02, LOSA.y + 0.02, LOSA.z + 0.0128 + r)
        rod.rotation_euler = (0, 0, math.radians(-90))
        ang = 0
    else:
        k = eio(p01(t, 6.45, 1.15))
        xa, xb = PRENSA.x - CLISE[0] / 2 - 0.05, PRENSA.x + CLISE[0] / 2 + 0.05
        x = lerp(xa, xb, k)
        rod.location = (x, PRENSA.y, zc + 0.0006 + r)
        rod.rotation_euler = (0, 0, math.radians(-90))
        ang = (x - xa) / r
        o['avance'].outputs[0].default_value = clamp((x - (PRENSA.x - CLISE[0] / 2)) / CLISE[0], 0, 1)
    o['goma'].rotation_mode = 'ZYX'   # X al final: gira sobre su propio eje
    o['goma'].rotation_euler = (ang, math.radians(90), 0)
    if t < 6.3:
        o['avance'].outputs[0].default_value = 0.0
    elif t >= 7.8:
        o['avance'].outputs[0].default_value = 1.0
    # pliego: aparece apoyado en 7.8, pasa el cilindro (7.95-9.15), se levanta desde 9.5
    pl = o['pliego']
    pl.hide_render = t < 7.8
    for ch in pl.children:
        ch.hide_render = t < 7.8
    carro = o['carro']
    BL = 0.62
    k = eio(p01(t, 7.95, 1.2))
    xa, xb = PRENSA.x - BL / 2 - 0.1, PRENSA.x + BL / 2 - 0.04   # termina sobre la cama (no invade el plano de la notebook)
    carro.location.x = lerp(xa, xb, k) if t < 9.3 else xb
    o['cilindro'].rotation_euler = (math.radians(90), (carro.location.x - xa) / 0.075, 0)
    o['giro'].rotation_euler = (0, (carro.location.x - xa) / 0.075, 0)
    kl = eio(p01(t, 9.5, 1.4))
    pl.rotation_euler = (math.radians(-118) * kl, 0, 0)
    for ch in pl.children:
        ch.modifiers['curva'].angle = math.radians(-28) * math.sin(math.pi * min(1.0, kl * 1.3))
    # sol: cae un poco a lo largo del video (la tarde avanza)
    o['sol'].energy = lerp(8.0, 6.5, t / DUR)


def camara_en(o, t):
    cam = o['cam']
    i = next((n for n, (a, b) in enumerate(PL) if a <= t < b), len(PL) - 1)
    a, b = PL[i]
    k = (t - a) / (b - a)
    C, P, N = CAJA, PRENSA, NOTE
    if i == 0:    # macro rasante sobre la caja de tipos
        x = lerp(C.x - 0.2, C.x + 0.1, k)
        encuadrar(cam, (x, C.y - 0.3, C.z + 0.2), (x + 0.02, C.y - 0.04, C.z), lens=70, fstop=2.4, foco=(x + 0.02, C.y - 0.09, C.z + 0.024))
    elif i == 1:  # cenital sobre el componedor que se llena
        tgt = (COMP.x - 0.094, COMP.y - 0.003, COMP.z + 0.022)
        d = lerp(1.0, 0.86, eio(k))
        encuadrar(cam, (COMP.x - 0.094 + lerp(0.05, 0.02, eio(k)), COMP.y - 0.15 * d, COMP.z + 0.022 + 0.17 * d), tgt, lens=62, fstop=4, roll=lerp(-10, -5, eio(k)))
    elif i == 2:  # rodillo cruzando el clisé, bajo y lateral
        xr = o['rod'].location.x
        tgt = (xr - 0.06, P.y + 0.01, P.z + 0.06)
        encuadrar(cam, (xr + 0.03, P.y - 0.5, P.z + 0.5), tgt, lens=38, fstop=4.5)
    elif i == 3:  # la prensa pasa: dolly lateral amplio
        dolly(cam, k, (P.x - 0.55, P.y - 0.95, P.z + 0.42), (P.x - 0.2, P.y - 0.95, P.z + 0.38), (P.x, P.y, P.z + 0.06), lens=40, fstop=4)
    elif i == 4:  # el pliego se levanta hacia la cámara
        grua(cam, k, (P.x + 0.02, P.y - 0.62, P.z + 0.5), (P.x, P.y - 0.55, P.z + 0.38), (P.x, P.y + 0.05, P.z + 0.1), (P.x, P.y + 0.1, P.z + 0.16), lens=45, fstop=4)
    elif i == 5:  # pliego impreso junto a la web viva
        dolly(cam, k, (N.x - 0.42, N.y - 0.72, N.z + 0.42), (N.x - 0.24, N.y - 0.7, N.z + 0.37), (N.x + 0.0, N.y - 0.03, N.z + 0.07), lens=36, fstop=3.5)
    else:         # grúa hacia atrás: el taller entero, luz de tarde
        grua(cam, k, (1.45, -0.75, MESA_Z + 0.32), (1.75, -1.25, MESA_Z + 0.55), (0.2, 0.25, MESA_Z + 0.08), (-0.1, 0.35, MESA_Z + 0.2), lens=30, fstop=4,
             foco=(PRENSA.x, PRENSA.y, PRENSA.z + 0.1))


RIG = [  # por plano: (key, rim, rimc, rimpos, target, fill)
    (0, 25, '#FFD7A8', (-0.6, 0.7, 1.05), (CAJA.x, CAJA.y, CAJA.z), 3),
    (7, 46, '#FFDDB4', (COMP.x - 0.5, COMP.y + 0.75, COMP.z + 0.7), (COMP.x - 0.08, COMP.y, COMP.z), 6),
    (30, 30, '#FFD7A8', (0.9, 0.6, 1.2), (PRENSA.x, PRENSA.y, PRENSA.z), 4),
    (40, 35, '#FFD7A8', (1.2, 0.8, 1.6), (PRENSA.x, PRENSA.y, PRENSA.z), 4),
    (25, 30, '#FFD7A8', (0.6, 0.9, 1.3), (PRENSA.x, PRENSA.y, PRENSA.z), 3),
    (30, 35, '#FFD7A8', (1.8, 0.8, 1.4), (NOTE.x, NOTE.y, NOTE.z), 4),
    (25, 40, '#FFD7A8', (2.0, 1.0, 2.2), (0, 0.2, 1.0), 6),
]


def iluminar_plano(o, t):
    i = next((n for n, (a, b) in enumerate(PL) if a <= t < b), len(PL) - 1)
    key, rim, rimc, rimpos, tgt, fill = RIG[i]
    set_rig(o['rig'], key=key, rim=rim, fill=fill, rimc=rimc, rimpos=rimpos, keypos=(tgt[0] - 1.2, tgt[1] - 1.4, tgt[2] + 1.6), target=tgt)


def actualizar(sc, o, t, f):
    objetos(o, t)
    iluminar_plano(o, t)
    camara_en(o, t)
    return sc


def main():
    args = args_render(TOTAL, 'out/imprenta/frames')
    sc, o = construir(args)
    render_cuadros(args, FPS, lambda t, f: actualizar(sc, o, t, f))


if __name__ == '__main__':
    main()
