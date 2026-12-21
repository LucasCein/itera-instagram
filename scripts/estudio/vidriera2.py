"""
«Tu vidriera no cierra» v2 — escenas 3D en Blender / Cycles.

Dos sets en escenas separadas del mismo .blend:
  * CALLE:  local de indumentaria («Vereda», marca ficticia) al anochecer; la persiana baja.
  * ESTUDIO: smartphone detallado con la tienda online (textura = secuencia de pantallas de Remotion)
             en varios planos, y el cierre con podios y vitrinas de producto.

Uso:
  /opt/bpyenv/bin/python scripts/estudio/vidriera2.py --out out/vidriera2/frames \
      [--w 810 --h 1440 --samples 20] [--list 10,80,200] [--frames 0-359] [--step 1]
El tiempo es global (24 fps, 15 s). Cada cuadro sabe a qué set y plano pertenece.
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector, Euler

FPS = 24
TOTAL = 360
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PROD = os.path.join(ROOT, 'public', 'estudio', 'productos')
SCREEN = os.path.join(ROOT, 'out', 'vidriera2', 'screen')

# Cortes (segundos)
T_CALLE = (0.0, 3.0)
T_TEL = (3.0, 6.0)
T_3A = (6.0, 7.4)
T_3B = (7.4, 8.5)
T_3C = (8.5, 9.5)
T_3D = (9.5, 11.0)
T_FIN = (11.0, 15.0)


# ------------------------------------------------------------ utilidades
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def eio(x):
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def eout(x, p=3):
    x = clamp(x)
    return 1 - (1 - x) ** p


def eback(x, s=1.5):
    x = clamp(x)
    return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2


def p01(t, a, d):
    return clamp((t - a) / d)


def vl(a, b, t):
    return Vector(a).lerp(Vector(b), t)


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def link(sc, ob):
    sc.collection.objects.link(ob)
    return ob


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ------------------------------------------------------------ materiales
def principled(name, color='#FFFFFF', rough=0.5, metal=0.0, coat=0.0, transm=0.0, ior=1.45, emit=None, emit_str=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.06
    b.inputs['Transmission Weight'].default_value = transm
    b.inputs['IOR'].default_value = ior
    b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit)
        b.inputs['Emission Strength'].default_value = emit_str
    return m


def noise_rough(m, base=0.35, amp=0.2, scale=40.0, bump=0.0):
    """Rugosidad con variación (desgaste, huellas) y bump opcional."""
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = 8
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value = base - amp / 2
    mr.inputs['To Max'].default_value = base + amp / 2
    nt.links.new(n.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def image_mat(name, path, emit=0.0, rough=0.5, mapping=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(path, check_existing=True)
    tex.extension = 'CLIP'
    if mapping:
        uv = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Location'].default_value = (mapping[0], mapping[1], 0)
        mp.inputs['Scale'].default_value = (mapping[2], mapping[3], 1)
        nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if emit:
        nt.links.new(tex.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emit
    return m, tex


# ------------------------------------------------------------ primitivas
def box(sc, name, size, loc, mat, bevel=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    ob.location = loc
    if bevel:
        md = ob.modifiers.new('bv', 'BEVEL')
        md.width = bevel
        md.segments = seg
        md.limit_method = 'ANGLE'
        md.harden_normals = True
        for p in ob.data.polygons:
            p.use_smooth = True
    ob.data.materials.append(mat)
    return ob


def cyl(name, r, h, loc, mat, verts=64, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    if bevel:
        md = ob.modifiers.new('bv', 'BEVEL')
        md.width = bevel
        md.segments = 4
        md.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def rounded_rect_curve(name, w, h, r, extrude=0.0, bevel=0.0, mat=None, fill='BOTH'):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = fill
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 6
    cu.resolution_u = 24
    sp = cu.splines.new('POLY')
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(17):
            a = math.radians(a0 + 90 * k / 16)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    if mat:
        cu.materials.append(mat)
    return ob


def text_obj(name, body, size, extrude, mat, font=None, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = extrude * 0.15
    cu.align_x = align
    cu.align_y = 'CENTER'
    if font:
        cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(mat)
    return bpy.data.objects.new(name, cu)


# ======================================================================
#                              SET 1: CALLE
# ======================================================================
OPEN_W, OPEN_H = 2.9, 3.0  # vano de la persiana


def build_calle(args):
    sc = bpy.data.scenes.new('CALLE')
    setup_render(sc, args)

    # cielo de anochecer (degradé por altura de la dirección de vista)
    w = bpy.data.worlds.new('dusk')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].position = 0.48
    ramp.color_ramp.elements[0].color = srgb('#E79A7A')
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = srgb('#2A3B78')
    e = ramp.color_ramp.elements.new(0.56)
    e.color = srgb('#8C6FB8')
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.55

    objs = {}
    # ---------- vereda y calle
    tile = principled('baldosa', '#7E7A80', rough=0.55)
    nt2 = tile.node_tree
    br = nt2.nodes.new('ShaderNodeTexBrick')
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Color1'].default_value = srgb('#8A858C')
    br.inputs['Color2'].default_value = srgb('#77727A')
    br.inputs['Mortar'].default_value = srgb('#3C3940')
    br.offset = 0.0
    br.inputs['Brick Width'].default_value = 0.4
    br.inputs['Row Height'].default_value = 0.4
    tcx = nt2.nodes.new('ShaderNodeTexCoord')
    nt2.links.new(tcx.outputs['Object'], br.inputs['Vector'])
    nt2.links.new(br.outputs['Color'], nt2.nodes['Principled BSDF'].inputs['Base Color'])
    bp = nt2.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.4
    nt2.links.new(br.outputs['Fac'], bp.inputs['Height'])
    nt2.links.new(bp.outputs['Normal'], nt2.nodes['Principled BSDF'].inputs['Normal'])
    noise_rough(tile, 0.45, 0.35, 6)
    bpy.ops.mesh.primitive_plane_add(size=1)
    vereda = bpy.context.active_object
    vereda.scale = (14, 5, 1)
    vereda.location = (0, 2.3, 0)
    vereda.data.materials.append(tile)
    asfalto = noise_rough(principled('asfalto', '#2A2A30', rough=0.6), 0.55, 0.4, 30, bump=0.15)
    bpy.ops.mesh.primitive_plane_add(size=1)
    calle = bpy.context.active_object
    calle.scale = (30, 12, 1)
    calle.location = (0, 10.8, -0.15)
    calle.data.materials.append(asfalto)
    cordon = box(sc, 'cordon', (14, 0.18, 0.15), (0, 4.85, -0.075), principled('cordon', '#9C9AA0', rough=0.7), bevel=0.02)

    # ---------- fachada (revoque pintado) con vano
    revoque = noise_rough(principled('revoque', '#D9D2C8', rough=0.8), 0.8, 0.15, 90, bump=0.25)
    facade_t = 0.25
    left = box(sc, 'pared_izq', (3.0, facade_t, 4.6), (-OPEN_W / 2 - 1.5, -facade_t / 2, 2.3), revoque)
    right = box(sc, 'pared_der', (3.0, facade_t, 4.6), (OPEN_W / 2 + 1.5, -facade_t / 2, 2.3), revoque)
    top = box(sc, 'pared_sup', (OPEN_W, facade_t, 4.6 - OPEN_H - 0.55), (0, -facade_t / 2, OPEN_H + 0.55 + (4.6 - OPEN_H - 0.55) / 2), revoque)
    zm = principled('zocalo', '#3B3644', rough=0.4, coat=0.3)
    for sx in (-1, 1):
        box(sc, 'zocalo', (3.0, 0.05, 0.35), (sx * (OPEN_W / 2 + 0.12 + 1.5), 0.03, 0.175), zm)
    # apliques de pared: luz cálida que baña la fachada
    apl = principled('aplique', '#1A1820', rough=0.3, metal=0.9)
    for sx in (-1, 1):
        x = sx * (OPEN_W / 2 + 0.55)
        box(sc, 'aplique', (0.12, 0.14, 0.3), (x, 0.07, 2.75), apl, bevel=0.01)
        box(sc, 'aplique_luz', (0.1, 0.02, 0.04), (x, 0.07, 2.6), principled('ap_em', '#FFFFFF', emit='#FFD29A', emit_str=40))
        sl = bpy.data.lights.new('aplique', 'SPOT')
        sl.energy = 140
        sl.spot_size = math.radians(95)
        sl.spot_blend = 0.8
        sl.shadow_soft_size = 0.05
        sl.color = srgb('#FFC98A')[:3]
        so = link(sc, bpy.data.objects.new('aplique', sl))
        so.location = (x, 0.16, 2.58)
        aim(so, (x, 0.05, 0.0))

    # ---------- cartel: placa oscura con letras retroiluminadas
    placa = box(sc, 'placa', (2.4, 0.08, 0.5), (0, 0.06, OPEN_H + 0.95), principled('placa', '#1B1724', rough=0.35, metal=0.4), bevel=0.01)
    letras_mat = principled('letras', '#F7E9D2', rough=0.3, emit='#FFE3B8', emit_str=6.0)
    font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    dm = os.path.join(ROOT, 'out', 'vidriera2', 'DMSans-Bold.ttf')
    fpath = dm if os.path.exists(dm) else (font if os.path.exists(font) else None)
    tx = text_obj('VEREDA', 'V E R E D A', 0.26, 0.02, letras_mat, fpath)
    tx.rotation_euler = (math.radians(90), 0, math.radians(180))
    tx.location = (0, 0.12, OPEN_H + 0.95)
    link(sc, tx)
    halo = principled('halo', '#000000', emit='#FFCF94', emit_str=1.5)

    # ---------- interior: foto real del local como fondo + luces cálidas + piso
    int_mat, _ = image_mat('interior', os.path.join(PROD, 'local.jpg'), emit=2.2, rough=0.9, mapping=(0.0, 0.0, 1.0, 1.0))
    bpy.ops.mesh.primitive_plane_add(size=1)
    fondo = bpy.context.active_object
    fondo.name = 'interior_foto'
    fondo.scale = (5.4, 3.6, 1)
    fondo.rotation_euler = (math.radians(90), 0, math.radians(180))
    fondo.location = (0, -3.2, 1.7)
    fondo.data.materials.append(int_mat)
    piso_int = noise_rough(principled('piso_int', '#9A7452', rough=0.3, coat=0.4), 0.3, 0.2, 12)
    bpy.ops.mesh.primitive_plane_add(size=1)
    pi = bpy.context.active_object
    pi.scale = (OPEN_W, 3.2, 1)
    pi.location = (0, -1.6, 0.005)
    pi.data.materials.append(piso_int)
    # perchero 3D delante de la foto (profundidad real) con prendas = paneles con foto de buzos
    acero = principled('acero', '#B8B4BC', rough=0.25, metal=1.0)
    for x in (-0.9, 0.9):
        cyl('perchero_pata', 0.018, 1.55, (x, -1.2, 0.78), acero)
    cyl('perchero_barra', 0.016, 1.85, (0, -1.2, 1.55), acero, rot=(0, math.radians(90), 0))
    # luces de techo del local (cilindros emisivos colgantes)
    lamp_m = principled('lampara', '#FFF1DC', emit='#FFD9A6', emit_str=25)
    lamps = []
    for x in (-0.9, 0.0, 0.9):
        l = cyl('lampara', 0.12, 0.05, (x, -1.4, 2.85), lamp_m)
        lamps.append(l)
        cyl('cable', 0.004, 0.4, (x, -1.4, 3.07), acero)
    luz_int = bpy.data.lights.new('luz_int', 'AREA')
    luz_int.shape = 'RECTANGLE'
    luz_int.size = 2.6
    luz_int.size_y = 1.5
    luz_int.color = srgb('#FFD6A0')[:3]
    li = bpy.data.objects.new('luz_int', luz_int)
    link(sc, li)
    li.location = (0, -1.0, 2.9)
    objs['luz_int'] = luz_int
    objs['lamp_m'] = lamp_m
    objs['int_mat'] = int_mat

    # vidrio de la vidriera + carpintería de aluminio negro
    vidrio = principled('vidrio', '#FFFFFF', rough=0.02, transm=1.0, ior=1.5)
    glass = box(sc, 'vidrio', (OPEN_W - 0.1, 0.012, OPEN_H - 0.05), (0, -0.32, OPEN_H / 2), vidrio)
    alu = principled('alu_negro', '#1A1820', rough=0.35, metal=0.8)
    for x in (-OPEN_W / 2 + 0.03, OPEN_W / 2 - 0.03, 0.35):
        box(sc, 'parante', (0.05, 0.06, OPEN_H), (x, -0.32, OPEN_H / 2), alu)
    box(sc, 'travesano', (OPEN_W, 0.06, 0.05), (0, -0.32, 2.35), alu)
    # vinilo de horarios en el vidrio
    vin = principled('vinilo', '#FFFFFF', rough=0.4, emit='#FFFFFF', emit_str=0.2)
    hor = text_obj('horario', 'LUN A SÁB  10 — 20 H', 0.07, 0.0, vin, fpath)
    hor.rotation_euler = (math.radians(90), 0, math.radians(180))
    hor.location = (-0.95, -0.305, 1.45)
    link(sc, hor)

    # ---------- persiana: caja, guías, tablillas acanaladas y zócalo con manija
    pint = noise_rough(principled('persiana', '#4A3E7A', rough=0.38, metal=0.55, coat=0.25), 0.4, 0.25, 25)
    box(sc, 'caja_persiana', (OPEN_W + 0.35, 0.42, 0.52), (0, 0.12, OPEN_H + 0.27), pint, bevel=0.04)
    guia = principled('guia', '#2C2638', rough=0.35, metal=0.8)
    for sx in (-1, 1):
        box(sc, 'guia', (0.09, 0.12, OPEN_H), (sx * (OPEN_W / 2 + 0.02), 0.02, OPEN_H / 2), guia, bevel=0.008)
    # tablilla: perfil ondulado con canal central, como malla (tira de quads + espesor)
    SL = 0.11  # alto de cada tablilla
    prof = []
    for k in range(25):
        z = -SL / 2 + SL * k / 24
        y = 0.012 * math.sin(k / 24 * math.pi) - 0.006 * math.exp(-((k - 12) / 2.2) ** 2)
        prof.append((y, z))
    xs = (-OPEN_W / 2 + 0.03, OPEN_W / 2 - 0.03)
    verts = [(x, y, z) for x in xs for (y, z) in prof]
    n = len(prof)
    faces = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    me = bpy.data.meshes.new('tablilla')
    me.from_pydata(verts, [], faces)
    for pg in me.polygons:
        pg.use_smooth = True
    me.materials.append(pint)
    NS = int(OPEN_H / SL) + 1
    slats = []
    for i in range(NS):
        o = link(sc, bpy.data.objects.new(f'tablilla{i}', me))
        if i == 0:
            md = o.modifiers.new('sol', 'SOLIDIFY')
            md.thickness = 0.008
        else:
            md = o.modifiers.new('sol', 'SOLIDIFY')
            md.thickness = 0.008
        slats.append(o)
    zocalo_p = box(sc, 'zocalo_persiana', (OPEN_W - 0.06, 0.07, 0.07), (0, 0.02, 0), principled('alu', '#C9C6CE', rough=0.22, metal=1.0), bevel=0.01)
    manija = box(sc, 'manija', (0.22, 0.05, 0.03), (0, 0.08, 0), principled('manija', '#8E8A94', rough=0.2, metal=1.0), bevel=0.01)
    candado = box(sc, 'candado', (0.07, 0.04, 0.09), (0.9, 0.07, 0), principled('candado', '#B89A5B', rough=0.25, metal=1.0), bevel=0.012)
    objs.update(slats=slats, zocalo=zocalo_p, manija=manija, candado=candado, SL=SL)

    # ---------- farol de calle (luz cálida fuera de cuadro) y luna fría
    farol = bpy.data.lights.new('farol', 'SPOT')
    farol.energy = 900
    farol.spot_size = math.radians(70)
    farol.spot_blend = 0.6
    farol.color = srgb('#FFB067')[:3]
    farol.shadow_soft_size = 0.25
    fo = link(sc, bpy.data.objects.new('farol', farol))
    fo.location = (-3.2, 3.6, 4.6)
    aim(fo, (-0.2, 0.3, 0.6))
    luna = bpy.data.lights.new('luna', 'SUN')
    luna.energy = 0.6
    luna.angle = math.radians(4)
    luna.color = srgb('#9DB4FF')[:3]
    lo = link(sc, bpy.data.objects.new('luna', luna))
    lo.rotation_euler = (math.radians(55), 0, math.radians(150))
    rim = bpy.data.lights.new('rim', 'AREA')
    rim.size = 3
    rim.energy = 120
    rim.color = srgb('#8E7BFF')[:3]
    ro = link(sc, bpy.data.objects.new('rim', rim))
    ro.location = (3.5, 2.5, 3.2)
    aim(ro, (0, 0, 1.5))

    # cámara
    cd = bpy.data.cameras.new('camCalle')
    cd.lens = 30
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = 4.0
    cam = link(sc, bpy.data.objects.new('camCalle', cd))
    sc.camera = cam
    objs.update(cam=cam, cd=cd)

    # mover todo lo creado con bpy.ops (quedó en la escena activa) a esta escena
    move_loose_objects(sc)
    return sc, objs


def update_calle(objs, t):
    # persiana: baja desde la caja con aceleración y frena con un pequeño rebote; queda una ranura y cae del todo
    SL = objs['SL']
    a = eio(p01(t, 0.25, 2.1))
    bottom = lerp(OPEN_H + 0.05, 0.035, a)
    bounce = 0.018 * math.exp(-8 * max(0, t - 2.35)) * math.sin(max(0, t - 2.35) * 28) if t > 2.35 else 0
    bottom += bounce
    # último tramo: se apoya en el piso (cierre total) a los 2.75 s
    bottom = lerp(bottom, 0.0, eout(p01(t, 2.7, 0.18)))
    for i, o in enumerate(objs['slats']):
        z = bottom + 0.035 + SL / 2 + i * SL * 0.995
        o.location = (0, 0.02, z)
        o.hide_render = z > OPEN_H + 0.02
    objs['zocalo'].location = (0, 0.02, bottom + 0.035)
    objs['manija'].location = (0, 0.075, bottom + 0.035)
    objs['candado'].location = (0.9, 0.065, bottom + 0.0)
    objs['candado'].hide_render = t < 2.8
    # interior: se apagan las luces cuando la persiana ya tapó casi todo
    off = smooth(p01(t, 1.9, 0.6))
    objs['luz_int'].energy = lerp(450, 60, off)
    objs['lamp_m'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = lerp(25, 6, off)
    objs['int_mat'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = lerp(2.2, 0.5, off)
    # cámara: grúa que acompaña la bajada (de plano general a primer plano del zócalo)
    k = eio(p01(t, 0.0, 2.9))
    pos = vl((0.55, 5.2, 2.15), (0.25, 1.35, 0.32), k)
    tgt = vl((0.0, 0.0, 2.05), (0.05, 0.0, 0.12), eio(p01(t, 0.15, 2.7)))
    cam = objs['cam']
    cam.location = pos
    aim(cam, tgt)
    cam.rotation_euler.rotate_axis('Z', math.radians(lerp(2.5, -1.5, k)))
    objs['cd'].lens = lerp(30, 34, k)
    objs['cd'].dof.focus_distance = (tgt - pos).length
    objs['cd'].dof.aperture_fstop = lerp(5.6, 2.8, k)


# ======================================================================
#                              SET 2: ESTUDIO
# ======================================================================
PH_W, PH_H, PH_D, PH_R = 0.72, 1.50, 0.078, 0.105


def build_phone(sc):
    """Smartphone: marco de aluminio anodizado, vidrio frontal, pantalla, botones, módulo de cámaras."""
    root = bpy.data.objects.new('telefono', None)
    link(sc, root)
    marco = noise_rough(principled('marco', '#3A3250', rough=0.28, metal=1.0), 0.26, 0.08, 120)
    body = rounded_rect_curve('cuerpo', PH_W, PH_H, PH_R, extrude=PH_D / 2 - 0.012, bevel=0.012, mat=marco)
    link(sc, body)
    body.parent = root
    # dorso: vidrio esmerilado
    dorso_m = principled('dorso', '#463C66', rough=0.45, coat=1.0)
    dorso = rounded_rect_curve('dorso', PH_W - 0.02, PH_H - 0.02, PH_R - 0.01, mat=dorso_m)
    link(sc, dorso)
    dorso.parent = root
    dorso.location = (0, 0, -PH_D / 2 - 0.001)
    dorso.rotation_euler = (0, math.radians(180), 0)
    # frente: vidrio negro con reflejo
    vidrio_m = principled('vidrio_frente', '#050507', rough=0.03, coat=1.0)
    frente = rounded_rect_curve('frente', PH_W - 0.012, PH_H - 0.012, PH_R - 0.006, mat=vidrio_m)
    link(sc, frente)
    frente.parent = root
    frente.location = (0, 0, PH_D / 2 + 0.0008)
    # pantalla (plano con la secuencia de Remotion)
    scr = bpy.data.materials.new('pantalla')
    scr.use_nodes = True
    nt = scr.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    out = nt.nodes['Material Output']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(os.path.join(SCREEN, '0000.png'))
    em = nt.nodes.new('ShaderNodeEmission')
    gl = nt.nodes.new('ShaderNodeBsdfGlossy')
    gl.inputs['Roughness'].default_value = 0.04
    fr = nt.nodes.new('ShaderNodeLayerWeight')
    fr.inputs['Blend'].default_value = 0.07
    gl.inputs['Color'].default_value = (0.55, 0.55, 0.6, 1)
    mix = nt.nodes.new('ShaderNodeMixShader')
    add = nt.nodes.new('ShaderNodeAddShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs[0], add.inputs[0])
    nt.links.new(fr.outputs['Fresnel'], mix.inputs[0])
    tr = nt.nodes.new('ShaderNodeHoldout')
    nt.links.new(gl.outputs[0], mix.inputs[2])
    blackem = nt.nodes.new('ShaderNodeEmission')
    blackem.inputs['Strength'].default_value = 0.0
    nt.links.new(blackem.outputs[0], mix.inputs[1])
    nt.links.new(mix.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs['Surface'])
    sw, sh = PH_W - 0.05, (PH_W - 0.05) * 1560 / 720
    # pantalla con esquinas redondeadas que siguen al marco (radio menor que el del cuerpo, sin sobresalir)
    pl = rounded_rect_curve('pantalla', sw, sh, PH_R - 0.022, mat=scr)
    link(sc, pl)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / sw, 1 / sh, 1)
    mp.inputs['Location'].default_value = (0.5, 0.5, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    pl.parent = root
    pl.location = (0, 0, PH_D / 2 + 0.0016)
    # botones laterales
    for z, L in ((0.33, 0.16), (0.12, 0.11), (-0.02, 0.11)):
        b = box(sc, 'boton', (0.012, L, 0.03), (-PH_W / 2 - 0.004, z, 0), marco, bevel=0.005)
        b.parent = root
    b = box(sc, 'boton', (0.012, 0.22, 0.03), (PH_W / 2 + 0.004, 0.22, 0), marco, bevel=0.005)
    b.parent = root
    # módulo de cámaras
    mod_m = principled('modulo', '#2E2742', rough=0.2, coat=1.0)
    mod = rounded_rect_curve('modulo', 0.3, 0.3, 0.07, extrude=0.008, bevel=0.006, mat=mod_m)
    link(sc, mod)
    mod.parent = root
    mod.location = (-PH_W / 2 + 0.2, PH_H / 2 - 0.2, -PH_D / 2 - 0.012)
    lens_ring = principled('anillo', '#9C96A8', rough=0.2, metal=1.0)
    lens_glass = principled('lente', '#0A0A14', rough=0.02, coat=1.0)
    for (x, y) in ((-0.06, 0.06), (0.06, -0.01), (-0.06, -0.08)):
        c = cyl('anillo', 0.052, 0.03, (mod.location.x + x, mod.location.y + y, -PH_D / 2 - 0.026), lens_ring, bevel=0.006)
        c.parent = root
        g = cyl('lente', 0.038, 0.032, (mod.location.x + x, mod.location.y + y, -PH_D / 2 - 0.027), lens_glass)
        g.parent = root
    return root, tex, em


def build_estudio(args):
    sc = bpy.data.scenes.new('ESTUDIO')
    setup_render(sc, args)
    w = bpy.data.worlds.new('estudio')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#1A1430')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.3
    objs = {'world_bg': w.node_tree.nodes['Background']}

    # ciclorama cerámico (piso que sube en curva)
    cyc = bpy.data.meshes.new('ciclo')
    verts, faces = [], []
    rows = 40
    for r in range(rows + 1):
        a = r / rows * math.pi / 2
        R = 3.0
        y = -6 + R * math.sin(a) - 0
        z = R - R * math.cos(a)
        verts += [(-20, y - 0, z), (20, y, z)]
    for r in range(rows):
        i = r * 2
        faces.append((i, i + 1, i + 3, i + 2))
    verts += [(-20, 20, 0), (20, 20, 0), (-20, -3, 20), (20, -3, 20)]
    n = len(verts)
    faces.append((0, 1, n - 3, n - 4))
    faces.append((rows * 2 + 1, rows * 2, n - 2, n - 1))
    cyc.from_pydata(verts, [], faces)
    for p in cyc.polygons:
        p.use_smooth = True
    ciclo = link(sc, bpy.data.objects.new('ciclorama', cyc))
    ciclo.rotation_euler = (0, 0, math.radians(180))
    piso = noise_rough(principled('ceramica', '#CBBEF0', rough=0.35, coat=0.2), 0.35, 0.18, 9)
    ciclo.data.materials.append(piso)
    objs['piso_m'] = piso

    phone, scr_tex, scr_em = build_phone(sc)
    objs.update(phone=phone, scr_tex=scr_tex, scr_em=scr_em)

    # ---------- podios y vitrinas del cierre (S4)
    cer_l = noise_rough(principled('podio_claro', '#E6DDFB', rough=0.3, coat=0.4), 0.3, 0.12, 14)
    cer_v = noise_rough(principled('podio_violeta', '#6A40E0', rough=0.28, coat=0.6), 0.28, 0.1, 14)
    cer_d = noise_rough(principled('podio_profundo', '#2C1A66', rough=0.3, coat=0.6), 0.3, 0.1, 14)
    fin = bpy.data.objects.new('cierre', None)
    link(sc, fin)
    p_main = cyl('podio_central', 0.95, 0.42, (0, 0, 0.21), cer_l, verts=128, bevel=0.03)
    p_l = cyl('podio_izq', 0.62, 0.78, (-1.45, -0.7, 0.39), cer_v, verts=128, bevel=0.03)
    p_r = cyl('podio_der', 0.55, 0.22, (1.35, 0.35, 0.11), cer_d, verts=128, bevel=0.03)
    fin_objs = [p_main, p_l, p_r]
    # vitrinas: marcos con foto real retroiluminada (lightbox)
    lights = []
    marco_v = principled('marco_vitrina', '#F4F0FC', rough=0.3, coat=0.5)
    for name, x, y, z, w_, h_, ry, pos in (
        ('zapatilla', -1.45, -0.9, 1.62, 1.25, 0.92, 18, (0.0, 0.0)),
        ('campera', 1.45, 0.2, 1.55, 0.95, 1.4, -16, (0.0, 0.0)),
        ('anteojos', 0.15, 1.1, 2.05, 1.35, 0.9, -4, (0.0, 0.0)),
    ):
        fr = box(sc, f'vitrina_{name}', (w_ + 0.08, 0.06, h_ + 0.08), (x, y, z), marco_v, bevel=0.02)
        fr.rotation_euler = (0, 0, math.radians(ry))
        m, _ = image_mat(f'foto_{name}', os.path.join(PROD, f'{name}.jpg'), emit=0.9, rough=0.4)
        bpy.ops.mesh.primitive_plane_add(size=1)
        ph = bpy.context.active_object
        ph.name = f'foto_{name}'
        ph.scale = (w_, h_, 1)
        bpy.ops.object.transform_apply(scale=True)
        ph.rotation_euler = (math.radians(90), 0, math.radians(ry))
        d = Vector((math.sin(math.radians(ry)) * -0.032, 0.032 * math.cos(math.radians(ry)), 0))
        ph.location = Vector((x, y, z)) + Vector((math.sin(math.radians(ry)), -math.cos(math.radians(ry)), 0)) * 0.032
        ph.data.materials.append(m)
        fin_objs += [fr, ph]
    # un par de productos «reales» en 3D sobre los podios: caja de zapatillas y bolsa de compra
    caja = box(sc, 'caja', (0.62, 0.42, 0.26), (-1.45, -0.7, 0.78 + 0.13), principled('caja', '#F2EDE6', rough=0.6), bevel=0.01)
    tapa = box(sc, 'tapa', (0.64, 0.44, 0.06), (-1.45, -0.7, 0.78 + 0.29), principled('tapa', '#663ADA', rough=0.45), bevel=0.01)
    bolsa = box(sc, 'bolsa', (0.46, 0.2, 0.56), (1.35, 0.35, 0.22 + 0.28), principled('bolsa', '#E9E3D9', rough=0.8), bevel=0.006)
    asa = bpy.data.curves.new('asa', 'CURVE')
    asa.dimensions = '3D'
    asa.bevel_depth = 0.008
    s = asa.splines.new('BEZIER')
    s.bezier_points.add(2)
    for i, (px, pz) in enumerate(((-0.12, 0), (0, 0.18), (0.12, 0))):
        bpt = s.bezier_points[i]
        bpt.co = (px, 0, pz)
        bpt.handle_left_type = bpt.handle_right_type = 'AUTO'
    asa.materials.append(principled('cordon_bolsa', '#2C1A66', rough=0.6))
    asa_o = link(sc, bpy.data.objects.new('asa', asa))
    asa_o.location = (1.35, 0.35, 0.22 + 0.56)
    fin_objs += [caja, tapa, bolsa, asa_o]
    objs['fin_objs'] = fin_objs

    # ---------- luces (se animan por plano)
    def area(name, size, energy, color, loc, tgt, sy=None, shape='RECTANGLE'):
        l = bpy.data.lights.new(name, 'AREA')
        l.shape = shape
        l.size = size
        if sy:
            l.size_y = sy
        l.energy = energy
        l.color = srgb(color)[:3]
        o = link(sc, bpy.data.objects.new(name, l))
        o.location = loc
        aim(o, tgt)
        return l, o
    objs['key'] = area('key', 3.0, 900, '#FFF4EA', (-3.0, 3.0, 4.0), (0, 0, 1), sy=1.5)
    objs['rim'] = area('rim', 2.0, 900, '#9D7BFF', (3.0, -3.0, 3.0), (0, 0, 1), sy=4)
    objs['rim'][0].spread = math.radians(50)
    objs['key'][0].spread = math.radians(90)
    objs['fill'] = area('fill', 5.0, 200, '#DCD3FF', (3.5, 4.0, 1.0), (0, 0, 1))
    objs['moon'] = area('moon', 1.0, 0, '#7FA2FF', (0, 0, 6), (0, 0, 0), shape='DISK')
    # cámara
    cd = bpy.data.cameras.new('camEstudio')
    cd.lens = 50
    cd.dof.use_dof = True
    cam = link(sc, bpy.data.objects.new('camEstudio', cd))
    sc.camera = cam
    objs.update(cam=cam, cd=cd)
    move_loose_objects(sc)
    return sc, objs


def set_lights(objs, key, rim, fill, moon, keyc='#FFF4EA', rimc='#9D7BFF', keypos=None, rimpos=None, target=(0, 0, 1)):
    (kl, ko), (rl, ro), (fl, fo), (ml, mo) = objs['key'], objs['rim'], objs['fill'], objs['moon']
    kl.energy, rl.energy, fl.energy, ml.energy = key, rim, fill, moon
    kl.color = srgb(keyc)[:3]
    rl.color = srgb(rimc)[:3]
    if keypos:
        ko.location = keypos
    if rimpos:
        ro.location = rimpos
    for o in (ko, ro, fo):
        aim(o, target)


def show_fin(objs, on):
    for o in objs['fin_objs']:
        o.hide_render = not on


def update_estudio(objs, t, f):
    # textura de la pantalla
    img = objs['scr_tex'].image
    path = os.path.join(SCREEN, f'{min(f, TOTAL - 1):04d}.png')
    if img.filepath != path:
        img.filepath = path
        img.reload()
    ph = objs['phone']
    cam, cd = objs['cam'], objs['cd']
    bgn = objs['world_bg']
    night = smooth(p01(t, 3.0, 1.0)) * (1 - smooth(p01(t, 10.2, 0.9)))
    objs['scr_em'].inputs['Strength'].default_value = lerp(1.0, 1.35, night)
    piso = objs['piso_m'].node_tree.nodes['Principled BSDF']
    show_fin(objs, t >= T_FIN[0])

    if t < T_TEL[1]:
        # S2: el teléfono aparece de canto (una línea de luz) y gira hasta mostrar la tienda
        lt = t - T_TEL[0]
        r = eio(p01(lt, 0.0, 1.9))
        ph.location = (0, 0, lerp(1.15, 1.2, r))
        ph.rotation_euler = Euler((math.radians(lerp(1, 84, r)), math.radians(lerp(0, 4, r)), math.radians(lerp(90, -12, r))), 'XYZ')
        # flota con una leve deriva
        ph.location.z += 0.02 * math.sin(lt * 1.6)
        ph.rotation_euler.y += math.radians(2.0 * math.sin(lt * 1.1))
        pos = vl((0.15, -2.1, 1.22), (0.55, -3.3, 1.45), eio(p01(lt, 0.2, 2.8)))
        cam.location = pos
        aim(cam, (0.0, 0, lerp(1.18, 1.40, eio(p01(lt, 0.2, 1.9)))))
        cd.lens = lerp(70, 50, eio(p01(lt, 0, 2.6)))
        cd.dof.focus_distance = (Vector((0, 0, 1.18)) - pos).length
        cd.dof.aperture_fstop = 2.8
        set_lights(objs, key=lerp(150, 700, r), rim=1100, fill=80, moon=0, keyc='#E9E2FF', rimc='#B07CFF',
                   keypos=(-2.4, -2.6, 3.2), rimpos=(2.4, 2.4, 2.6), target=(0, 0, 1.2))
        bgn.inputs['Color'].default_value = srgb('#140F26')
        piso.inputs['Base Color'].default_value = srgb('#3A2D6E')
    elif t < T_3A[1]:
        # 3a: macro sobre la pantalla (selección de producto y talle), cámara que se desliza
        lt = t - T_3A[0]
        ph.location = (0, 0, 1.2)
        ph.rotation_euler = Euler((math.radians(80), math.radians(6), math.radians(-10)), 'XYZ')
        k = eio(p01(lt, 0, 1.4))
        tgt = vl((0.02, 0.0, 1.42), (0.0, 0.0, 0.92), eio(p01(lt, 0.3, 0.9)))
        pos = vl((-0.75, -1.85, 1.55), (0.45, -1.75, 0.95), k)
        cam.location = pos
        aim(cam, tgt)
        cam.rotation_euler.rotate_axis('Z', math.radians(lerp(-6, 4, k)))
        cd.lens = 56
        cd.dof.focus_distance = (tgt - pos).length
        cd.dof.aperture_fstop = 2.0
        set_lights(objs, key=500, rim=1300, fill=60, moon=0, keyc='#F1EBFF', rimc='#B07CFF',
                   keypos=(-2.0, -2.2, 3.0), rimpos=(2.2, 2.0, 2.4), target=(0, 0, 1.2))
        bgn.inputs['Color'].default_value = srgb('#120D22')
        piso.inputs['Base Color'].default_value = srgb('#30245E')
    elif t < T_3B[1]:
        # 3b: vista lateral rasante: el teléfono inclinado, aparece el carrito; dolly lateral
        lt = t - T_3B[0]
        ph.location = (0, 0, 0.62)
        ph.rotation_euler = Euler((math.radians(30), 0, math.radians(28)), 'XYZ')
        k = eio(p01(lt, 0, 1.1))
        pos = vl((-1.35, -1.55, 1.35), (-0.55, -1.95, 1.45), k)
        cam.location = pos
        aim(cam, (0.02, 0, 0.6))
        cd.lens = 60
        cd.dof.focus_distance = (Vector((0, 0, 0.7)) - pos).length
        cd.dof.aperture_fstop = 2.4
        set_lights(objs, key=300, rim=650, fill=50, moon=0, keyc='#EDE6FF', rimc='#A874FF',
                   keypos=(-1.6, -2.4, 2.6), rimpos=(1.6, 2.6, 1.1), target=(0, 0, 0.6))
        bgn.inputs['Color'].default_value = srgb('#100B1E')
        piso.inputs['Base Color'].default_value = srgb('#2A1F55')
    elif t < T_3C[1]:
        # 3c: cenital: el teléfono apoyado sobre la cerámica, compra confirmada; giro lento
        lt = t - T_3C[0]
        ph.location = (0, 0, PH_D / 2 + 0.002)
        ph.rotation_euler = Euler((0, 0, math.radians(lerp(-18, -8, eio(p01(lt, 0, 1.0))))), 'XYZ')
        rot = math.radians(lerp(-6, 6, eio(p01(lt, 0, 1.0))))
        h = lerp(2.55, 2.3, eio(p01(lt, 0, 1.0)))
        cam.location = (0.02, -0.04, h)
        cam.rotation_euler = Euler((0, 0, rot), 'XYZ')
        cd.lens = 50
        cd.dof.focus_distance = h
        cd.dof.aperture_fstop = 5.6
        set_lights(objs, key=380, rim=500, fill=40, moon=120, keyc='#E8E0FF', rimc='#B07CFF',
                   keypos=(-1.8, -1.2, 2.6), rimpos=(1.6, 1.8, 1.2), target=(0, 0, 0))
        bgn.inputs['Color'].default_value = srgb('#100B1E')
        piso.inputs['Base Color'].default_value = srgb('#2C2158')
    elif t < T_3D[1]:
        # 3d: pasan las horas: el teléfono parado, llegan pedidos; la luz recorre la escena de luna a amanecer
        lt = t - T_3D[0]
        k = p01(lt, 0, 1.5)
        ph.location = (0, 0, 1.15)
        ph.rotation_euler = Euler((math.radians(86), math.radians(0), math.radians(lerp(14, 6, eio(k)))), 'XYZ')
        pos = vl((1.1, -3.4, 1.25), (0.75, -2.7, 1.3), eio(k))
        cam.location = pos
        aim(cam, (0.0, 0, 1.25))
        cd.lens = 55
        cd.dof.focus_distance = (Vector((0, 0, 1.2)) - pos).length
        cd.dof.aperture_fstop = 2.8
        # la luz «del cielo» gira: luna fría a la izquierda → amanecer cálido a la derecha
        ang = lerp(-60, 50, k)
        kp = (3.2 * math.sin(math.radians(ang)), -2.0, 2.2 + math.cos(math.radians(ang)))
        kc = '#7FA2FF' if k < 0.5 else '#FFB27A'
        set_lights(objs, key=lerp(380, 900, smooth(k)), rim=lerp(1300, 500, k), fill=lerp(40, 160, k), moon=0, keyc=kc, rimc='#B07CFF',
                   keypos=kp, rimpos=(2.0, 2.0, 2.4), target=(0, 0, 1.1))
        bgn.inputs['Color'].default_value = srgb('#140F26') if k < 0.6 else srgb('#3B2E5E')
        piso.inputs['Base Color'].default_value = srgb('#2E2360')
    else:
        # S4: composición nueva de cierre, de mañana: podios, vitrinas con producto, teléfono como protagonista
        lt = t - T_FIN[0]
        k = eio(p01(lt, 0, 3.6))
        ph.location = (0, 0, 0.42 + 0.78 + 0.03 * math.sin(lt * 1.4))
        ph.rotation_euler = Euler((math.radians(87), 0, math.radians(lerp(-14, -6, k))), 'XYZ')
        pos = vl((-1.25, -4.7, 1.6), (-0.35, -4.1, 1.4), k)
        cam.location = pos
        aim(cam, (0.0, 0, lerp(1.45, 1.38, k)))
        cd.lens = 40
        cd.dof.focus_distance = (Vector((0, 0, 1.2)) - pos).length
        cd.dof.aperture_fstop = 4.0
        set_lights(objs, key=1100, rim=900, fill=380, moon=0, keyc='#FFF3E6', rimc='#B59CFF',
                   keypos=(-3.2, -3.4, 4.2), rimpos=(3.0, 2.0, 3.0), target=(0, 0, 1.0))
        bgn.inputs['Color'].default_value = srgb('#E7DEFB')
        piso.inputs['Base Color'].default_value = srgb('#D9CCF7')


# ------------------------------------------------------------ render
def setup_render(sc, args):
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = args.samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 4
    sc.cycles.transmission_bounces = 6
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = args.w
    sc.render.resolution_y = args.h
    sc.render.fps = FPS
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'


def move_loose_objects(sc):
    """Los bpy.ops crean objetos en la escena activa: se mueven a la escena destino."""
    src = bpy.context.scene
    if src == sc:
        return
    for ob in list(src.collection.objects):
        src.collection.objects.unlink(ob)
        if ob.name not in sc.collection.objects:
            sc.collection.objects.link(ob)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='out/vidriera2/frames')
    ap.add_argument('--w', type=int, default=810)
    ap.add_argument('--h', type=int, default=1440)
    ap.add_argument('--samples', type=int, default=20)
    ap.add_argument('--frames', default=f'0-{TOTAL - 1}')
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--list', default='')
    ap.add_argument('--blend', default='')
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    base = bpy.context.scene
    calle, oc = build_calle(args)
    estudio, oe = build_estudio(args)
    os.makedirs(args.out, exist_ok=True)
    if args.list:
        frames = [int(x) for x in args.list.split(',')]
    else:
        a, b = [int(x) for x in args.frames.split('-')]
        frames = list(range(a, b + 1, args.step))
    for f in frames:
        t = f / FPS
        path = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(path) and not args.force:
            continue
        if t < T_CALLE[1]:
            sc = calle
            update_calle(oc, t)
        else:
            sc = estudio
            update_estudio(oe, t, f)
        sc.frame_set(f)
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        print('frame', f, flush=True)
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.blend))


if __name__ == '__main__':
    main()
