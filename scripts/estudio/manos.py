"""
«Manos ocupadas» — escenas 3D en Blender / Cycles (estilo publicidad cinematográfica).

Una peluquería («Mía Estudio», ficticia) a media mañana. Sobre el mostrador de mármol, el teléfono vibra con cada
mensaje y avanza de a saltitos hacia el borde. Ítera responde sola: el teléfono se calma, la agenda se llena.

Uso:
  /opt/bpyenv/bin/python scripts/estudio/manos.py --out out/manos/frames [--w 810 --h 1440 --samples 16]
      [--list 10,80,200] [--frames 0-383] [--step 1]
La pantalla del teléfono es la secuencia de Remotion (composición PantallaManos → out/manos/screen/NNNN.png).
Unidad: 1 = 10 cm. Mostrador con la tapa en z = 0 y el borde derecho en x = 3.
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector, Euler, Matrix

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vidriera2 as V  # noqa: E402  (reutiliza utilidades, materiales y el teléfono)
from vidriera2 import (clamp, lerp, smooth, eio, eout, p01, vl, srgb, link, aim, principled, noise_rough, box, cyl,  # noqa: E402
                       rounded_rect_curve, move_loose_objects, PH_W, PH_H, PH_D)

FPS = 24
TOTAL = 384  # 16 s de 3D; el cierre gráfico lo agrega Remotion
ROOT = V.ROOT
V.SCREEN = os.path.join(ROOT, 'out', 'manos', 'screen')
EDGE = 3.0
BUZZ = [0.35, 1.25, 2.05, 2.75, 3.6, 4.35, 5.05, 5.7]
T_S1, T_S2, T_S3, T_S4, T_S5 = (0.0, 3.2), (3.2, 6.2), (6.2, 10.6), (10.6, 13.6), (13.6, 16.0)
X0, DX = 1.0, 0.17
TIP = 5.95


# ------------------------------------------------------------ materiales propios
def marmol(name='marmol'):
    m = principled(name, '#F1EEEA', rough=0.18, coat=0.5)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.wave_type = 'BANDS'
    wv.bands_direction = 'DIAGONAL'
    wv.inputs['Scale'].default_value = 0.22
    wv.inputs['Distortion'].default_value = 9.0
    wv.inputs['Detail'].default_value = 10
    wv.inputs['Detail Scale'].default_value = 1.6
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.0
    cr.color_ramp.elements[0].color = srgb('#B9B1AC')
    cr.color_ramp.elements[1].position = 0.07
    cr.color_ramp.elements[1].color = srgb('#F3F0EC')
    nt.links.new(wv.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    return noise_rough(m, 0.16, 0.12, 6)


def terrazo():
    m = principled('terrazo', '#D9D2C8', rough=0.4)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    vo = nt.nodes.new('ShaderNodeTexVoronoi')
    vo.inputs['Scale'].default_value = 3.0
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.0
    cr.color_ramp.elements[0].color = srgb('#7A6FA0')
    cr.color_ramp.elements[1].position = 0.12
    cr.color_ramp.elements[1].color = srgb('#DCD5CB')
    nt.links.new(vo.outputs['Distance'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    return m


def emisivo(name, color, s):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = srgb(color)
    em.inputs['Strength'].default_value = s
    nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def extruded_poly(name, pts, depth, mat, bevel=0.0):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.extrude = depth
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    cu.materials.append(mat)
    return bpy.data.objects.new(name, cu)


def torus(name, R, r, loc, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48, minor_segments=16)
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def grupo(sc, name, partes):
    root = bpy.data.objects.new(name, None)
    link(sc, root)
    for p in partes:
        if p.name not in sc.collection.objects:
            link(sc, p)
        p.parent = root
    return root


# ------------------------------------------------------------ utilería
def tijera(sc):
    acero = noise_rough(principled('acero', '#C9CBD2', rough=0.14, metal=1.0), 0.14, 0.08, 90)
    mango = principled('mango', '#3A2A7A', rough=0.35, coat=0.6)
    hoja = [(0.0, -0.05), (0.95, -0.012), (1.05, 0.0), (0.95, 0.03), (0.0, 0.07), (-0.1, 0.02)]
    partes = []
    for k, ang in ((0, 5), (1, -5)):
        h = extruded_poly(f'hoja{k}', hoja, 0.006, acero, 0.002)
        link(sc, h)
        h.rotation_euler = (0, 0, math.radians(ang))
        h.location = (0, 0, 0.012 + k * 0.014)
        brazo = box(sc, f'brazo{k}', (0.42, 0.05, 0.014), (-0.25, (0.08 if k else -0.08), 0.012 + k * 0.014), acero, bevel=0.006)
        brazo.rotation_euler = (0, 0, math.radians(-ang * 3))
        anillo = torus(f'anillo{k}', 0.13, 0.03, (-0.55, (0.15 if k else -0.15), 0.03), mango)
        partes += [h, brazo, anillo]
    tornillo = cyl('tornillo', 0.03, 0.05, (0, 0.01, 0.03), acero)
    partes.append(tornillo)
    return grupo(sc, 'tijera', partes)


def peine(sc):
    neg = principled('peine', '#141018', rough=0.3, coat=0.3)
    partes = [box(sc, 'lomo', (1.7, 0.08, 0.035), (0, 0.1, 0.018), neg, bevel=0.01)]
    for i in range(34):
        x = -0.8 + i * 0.048
        L = 0.24 if i % 2 == 0 or x < 0 else 0.2
        partes.append(box(sc, 'diente', (0.022, L, 0.03), (x, 0.06 - L / 2, 0.016), neg, bevel=0.004))
    return grupo(sc, 'peine', partes)


def rociador(sc):
    plas = principled('rociador', '#C88A4A', rough=0.08, transm=0.85, ior=1.46)
    tapa = principled('tapa_roc', '#1C1726', rough=0.35)
    partes = [cyl('botella', 0.32, 1.4, (0, 0, 0.7), plas, bevel=0.06),
              cyl('cuello', 0.16, 0.2, (0, 0, 1.5), tapa, bevel=0.02),
              box(sc, 'cabezal', (0.2, 0.42, 0.24), (0, -0.08, 1.7), tapa, bevel=0.05),
              box(sc, 'gatillo', (0.08, 0.06, 0.3), (0, -0.25, 1.48), tapa, bevel=0.02)]
    return grupo(sc, 'rociador', partes)


def toalla(sc):
    tela = noise_rough(principled('toalla', '#C9B8FF', rough=0.9), 0.9, 0.1, 160, bump=0.6)
    t = cyl('toalla', 0.3, 1.3, (0, 0, 0.3), tela, rot=(0, math.radians(90), 0), bevel=0.08)
    return grupo(sc, 'toalla_g', [t])


def vaso_pinceles(sc):
    cer = principled('vaso', '#F6F2EC', rough=0.25, coat=0.6)
    mad = principled('madera', '#8C5A3C', rough=0.5)
    cerda = principled('cerdas', '#2B2230', rough=0.8)
    partes = [cyl('vaso', 0.28, 0.65, (0, 0, 0.325), cer, bevel=0.03)]
    for i, (ax, ay) in enumerate(((10, 6), (-8, 12), (4, -12))):
        c = cyl(f'pincel{i}', 0.035, 1.1, (0, 0, 0.75), mad, rot=(math.radians(ax), math.radians(ay), 0))
        tip = cyl(f'punta{i}', 0.07, 0.22, (0, 0, 1.3), cerda, rot=(math.radians(ax), math.radians(ay), 0))
        tip.location = Vector((0, 0, 0.2)) + Matrix.Rotation(math.radians(ax), 3, 'X') @ Matrix.Rotation(math.radians(ay), 3, 'Y') @ Vector((0, 0, 1.1))
        c.location = Vector((0, 0, 0.2)) + Matrix.Rotation(math.radians(ax), 3, 'X') @ Matrix.Rotation(math.radians(ay), 3, 'Y') @ Vector((0, 0, 0.55))
        partes += [c, tip]
    return grupo(sc, 'pinceles', partes)


# Dos disposiciones de la utilería: «desorden» (S1–S3) y «orden» (S4–S5)
LAYOUT = {
    'desorden': {'tijera': (0.15, 0.95, 0, 24), 'peine': (-0.6, -0.75, 0, -14), 'rociador': (-1.9, 1.2, 0, 0),
                 'toalla_g': (-0.4, 2.1, 0, 8), 'pinceles': (-3.0, 0.1, 0, 0)},
    'orden': {'tijera': (-1.15, 0.0, 0, 90), 'peine': (0.0, -1.35, 0, 0), 'rociador': (-2.6, 1.3, 0, 0),
              'toalla_g': (0.05, 1.45, 0, 0), 'pinceles': (-2.6, -0.8, 0, 0)},
}


# ------------------------------------------------------------ escena
def build(args):
    sc = bpy.data.scenes.new('MANOS')
    V.setup_render(sc, args)
    sc.view_settings.look = 'AgX - Base Contrast'
    w = bpy.data.worlds.new('salon')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#3A3040')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.25
    o = {}

    # mostrador: tapa de mármol y mueble de madera clara
    tapa = box(sc, 'tapa', (11.4, 6.2, 0.4), (EDGE - 5.7, 0.4, -0.2), marmol(), bevel=0.05)
    mueble = box(sc, 'mueble', (11.0, 5.8, 8.6), (EDGE - 5.7 - 0.2, 0.4, -4.7), principled('roble', '#C9A57E', rough=0.55), bevel=0.04)
    # piso, paredes
    bpy.ops.mesh.primitive_plane_add(size=80, location=(10, 10, -9))
    piso = bpy.context.active_object
    piso.data.materials.append(terrazo())
    pared = principled('pared', '#E9DFD6', rough=0.85)
    acento = principled('pared_acento', '#B9A6E8', rough=0.8)
    box(sc, 'pared_fondo', (0.3, 40, 30), (17, 10, 5), acento)
    box(sc, 'pared_lado', (40, 0.3, 30), (10, 12, 5), pared)
    # espejo con luces de camarín
    espejo_m = principled('espejo', '#DDE0E8', rough=0.02, metal=1.0)
    marco_m = principled('marco_espejo', '#E7DCC9', rough=0.4, coat=0.3)
    box(sc, 'marco_espejo', (0.25, 5.4, 8.4), (16.75, 2.5, -1.0), marco_m, bevel=0.1)
    box(sc, 'espejo', (0.05, 4.8, 7.8), (16.6, 2.5, -1.0), espejo_m)
    foco = emisivo('foco', '#FFD7A0', 9.0)
    for i in range(9):
        z = -4.6 + i * 0.9
        for y in (0.05, 4.95):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, location=(16.5, y, z))
            bpy.context.active_object.data.materials.append(foco)
    # sillón de peluquería (terciopelo violeta)
    terciopelo = noise_rough(principled('terciopelo', '#4B2AA6', rough=0.7), 0.7, 0.2, 40)
    cromo = principled('cromo', '#D7D9E0', rough=0.1, metal=1.0)
    cyl('pie_sillon', 1.4, 0.15, (12.5, 2.5, -8.92), cromo)
    cyl('columna', 0.25, 2.4, (12.5, 2.5, -7.8), cromo)
    box(sc, 'asiento', (2.4, 2.4, 0.7), (12.5, 2.5, -6.4), terciopelo, bevel=0.3)
    box(sc, 'respaldo', (0.6, 2.4, 3.0), (13.6, 2.5, -4.6), terciopelo, bevel=0.3)
    for y in (1.2, 3.8):
        box(sc, 'brazo_s', (2.0, 0.35, 0.3), (12.6, y, -5.6), terciopelo, bevel=0.12)
    # estante con frascos
    est = principled('estante', '#C9A57E', rough=0.5)
    colores = ['#663ADA', '#F2EDE6', '#C88A4A', '#2B2230', '#C9B8FF', '#F2EDE6', '#8E6BFF']
    for k, z in enumerate((-2.0, 1.0)):
        box(sc, 'estante', (5.0, 1.0, 0.15), (7.5, 11.3, z), est)
        for i in range(7):
            h = 0.7 + (i * 37 % 5) * 0.15
            cyl('frasco', 0.22, h, (5.4 + i * 0.68, 11.3, z + 0.08 + h / 2), principled(f'frasco{k}{i}', colores[(i + k * 3) % 7], rough=0.25, coat=0.5), bevel=0.04)
    # planta
    cyl('maceta', 0.7, 1.6, (8.5, 9.8, -8.2), principled('maceta', '#E6DDFB', rough=0.4))
    hojaM = principled('hojas', '#3D6B3F', rough=0.6)
    for i in range(14):
        a = i * 2.4
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.7, location=(8.5 + 0.9 * math.cos(a), 9.8 + 0.9 * math.sin(a), -6.4 + (i % 5) * 0.55))
        s = bpy.context.active_object
        s.scale = (1.0, 0.35, 0.6)
        s.rotation_euler = (0.4, 0, a)
        s.data.materials.append(hojaM)
    # lámparas colgantes
    for x in (6.0, 11.0):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.6, location=(x, 4.5, 5.5))
        bpy.context.active_object.data.materials.append(emisivo('globo', '#FFE6C7', 6.0))
        cyl('cable', 0.02, 8, (x, 4.5, 9.8), principled('cable', '#222222'))

    # utilería y teléfono
    o['props'] = {'tijera': tijera(sc), 'peine': peine(sc), 'rociador': rociador(sc), 'toalla_g': toalla(sc), 'pinceles': vaso_pinceles(sc)}
    phone, scr_tex, scr_em = V.build_phone(sc)
    o.update(phone=phone, scr_tex=scr_tex, scr_em=scr_em)

    # luces: sol de ventana (sombras largas y cálidas), relleno, contraluz violeta
    sun = bpy.data.lights.new('sol', 'SUN')
    sun.angle = math.radians(2.5)
    sun.energy = 3.2
    sun.color = srgb('#FFD9B0')[:3]
    so = link(sc, bpy.data.objects.new('sol', sun))
    so.rotation_euler = Euler((math.radians(58), 0, math.radians(-128)), 'XYZ')
    o['sun'] = sun

    def area(name, size, energy, color, loc, tgt):
        l = bpy.data.lights.new(name, 'AREA')
        l.size = size
        l.energy = energy
        l.color = srgb(color)[:3]
        ob = link(sc, bpy.data.objects.new(name, l))
        ob.location = loc
        aim(ob, tgt)
        return l
    o['fill'] = area('relleno', 8, 900, '#F4EEFF', (-6, -9, 6), (0, 0, 0))
    o['rim'] = area('contraluz', 4, 700, '#9D7BFF', (8, 6, 4), (1.5, 0, 0))
    cd = bpy.data.cameras.new('cam')
    cd.dof.use_dof = True
    cd.sensor_width = 36
    cam = link(sc, bpy.data.objects.new('cam', cd))
    sc.camera = cam
    o.update(cam=cam, cd=cd)
    move_loose_objects(sc)
    return sc, o


# ------------------------------------------------------------ animación
def phone_state(t):
    """Posición x, sacudón (rz, dz) y vuelco sobre el borde (rot y) del teléfono en S1–S3."""
    x = X0
    rz = dz = 0.0
    for b in BUZZ:
        k = p01(t, b, 0.45)
        x += DX * eout(k, 2)
        if 0 < k < 1:
            env = math.sin(math.pi * k)
            rz += math.radians(1.6) * math.sin(t * 95) * env
            dz += 0.008 * abs(math.sin(t * 120)) * env
    tip = 0.0
    if t >= TIP:
        tau = t - TIP
        x += 0.12 * eout(p01(t, TIP, 0.25))
        if tau < 0.26:
            tip = math.radians(9.0) * math.sin(tau / 0.26 * math.pi / 2)
        else:
            tip = math.radians(9.0) * math.exp(-2.6 * (tau - 0.26)) * abs(math.cos((tau - 0.26) * 7.0))
        k = p01(t, TIP, 0.3)
        if k < 1:
            env = math.sin(math.pi * k)
            rz += math.radians(1.6) * math.sin(t * 95) * env
    return x, rz, dz, tip


def place_phone(o, x, y, yaw, rz=0.0, dz=0.0, tip=0.0):
    ph = o['phone']
    c = Vector((x, y, PH_D / 2 + dz))
    if tip > 0:
        piv = Vector((EDGE, y, 0))
        R = Matrix.Rotation(tip, 3, 'Y')
        c = piv + R @ (c - piv)
    ph.location = c
    ph.rotation_euler = (Matrix.Rotation(tip, 3, 'Y') @ Euler((0, 0, yaw + rz), 'XYZ').to_matrix()).to_euler()


def set_layout(o, nombre):
    for k, (x, y, z, rz) in LAYOUT[nombre].items():
        p = o['props'][k]
        p.location = (x, y, z)
        p.rotation_euler = (0, 0, math.radians(rz))


def update(o, t, f):
    img = o['scr_tex'].image
    path = os.path.join(V.SCREEN, f'{min(f, 431):04d}.png')
    if img.filepath != path:
        img.filepath = path
        img.reload()
    cam, cd = o['cam'], o['cd']
    o['scr_em'].inputs['Strength'].default_value = 1.15
    yaw = math.radians(-7)
    if t < T_S3[1]:
        set_layout(o, 'desorden')
        x, rz, dz, tip = phone_state(t)
        place_phone(o, x, 0.0, yaw, rz, dz, tip)
        ph = o['phone'].location
    if t < T_S1[1]:
        lt = p01(t, *T_S1)
        pos = vl((0.3, -3.1, 1.15), (0.85, -2.7, 0.85), eio(lt))
        tgt = Vector((ph.x + 0.15, 0.2, 0.03))
        cd.lens = lerp(50, 58, lt)
        cd.dof.aperture_fstop = 2.2
        o['sun'].energy = 3.2
    elif t < T_S2[1]:
        lt = p01(t, *T_S2)
        pos = vl((-1.2, -4.8, 2.7), (-0.5, -4.3, 2.25), eio(lt))
        tgt = vl((1.7, 0.35, 0.0), (2.2, 0.3, -0.1), eio(lt))
        cd.lens = 52
        cd.dof.aperture_fstop = 3.5
    elif t < T_S3[1]:
        lt = p01(t, *T_S3)
        k = eio(lt)
        a = lerp(math.radians(-115), math.radians(-60), k)
        r = lerp(2.2, 1.65, k)
        hgt = lerp(0.55, 2.1, eio(p01(t, T_S3[0], 2.6)))
        c = Vector((ph.x, ph.y, ph.z))
        pos = c + Vector((r * math.cos(a), r * math.sin(a), hgt))
        tgt = c + Vector((-0.05, 0, 0))
        cd.lens = lerp(55, 62, k)
        cd.dof.aperture_fstop = 2.8
    elif t < T_S5[1]:
        lt = p01(t, *T_S4)
        up = eio(p01(t, T_S5[0] - 0.4, 2.6))
        set_layout(o, 'orden')
        place_phone(o, -0.55, 0.05, math.radians(90))
        c = Vector((-0.75, 0.05, 0))
        cam.location = c + Vector((lerp(0, 0.9, up), 0, lerp(6.6, 5.6, eio(lt)) + 4.2 * up))
        cam.rotation_euler = Euler((0, 0, math.radians(90 + lerp(-7, 3, eio(lt)) + 6 * up)), 'XYZ')
        cd.lens = 50
        cd.dof.aperture_fstop = 5.6
        cd.dof.focus_distance = cam.location.z - 0.04
        return
    cam.location = pos
    aim(cam, tgt)
    cd.dof.focus_distance = (Vector(o['phone'].location) - pos).length


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='out/manos/frames')
    ap.add_argument('--w', type=int, default=810)
    ap.add_argument('--h', type=int, default=1440)
    ap.add_argument('--samples', type=int, default=16)
    ap.add_argument('--frames', default=f'0-{TOTAL - 1}')
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--list', default='')
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc, o = build(args)
    os.makedirs(args.out, exist_ok=True)
    if args.list:
        frames = [int(x) for x in args.list.split(',')]
    else:
        a, b = [int(x) for x in args.frames.split('-')]
        frames = list(range(a, b + 1, args.step))
    for f in frames:
        path = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(path) and not args.force:
            continue
        update(o, f / FPS, f)
        sc.frame_set(f)
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        print('frame', f, flush=True)


if __name__ == '__main__':
    main()
