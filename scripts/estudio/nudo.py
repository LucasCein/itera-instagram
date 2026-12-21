"""
«El nudo» — Reel 3D abstracto de Ítera (Blender / Cycles).

Dos hebras de cerámica esmaltada (los dos trazos del isotipo) arrancan
enredadas en un nudo. Se tensan (anticipación), se desenredan con una onda que
recorre cada hebra y terminan dibujando el isotipo de Ítera. Cuentas de vidrio
(«datos») quedan trabadas en el nudo y después corren libres por las hebras.

Uso:
  /opt/bpyenv/bin/python scripts/estudio/nudo.py --out out/nudo/frames \
      [--w 1080 --h 1920] [--samples 40] [--frames 1-390] [--step 1]
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector

FPS = 24
TOTAL = 264  # 11 s

# ---------------------------------------------------------------- utilidades
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease_in_out_cubic(x):
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def ease_out_back(x, s=1.4):
    x = clamp(x)
    c3 = s + 1
    return 1 + c3 * (x - 1) ** 3 + s * (x - 1) ** 2


def ease_out_expo(x):
    x = clamp(x)
    return 1 if x >= 1 else 1 - 2 ** (-10 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def vlerp(a, b, t):
    return Vector((lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t)))


def hex_rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    # sRGB -> lineal
    return tuple((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


# ------------------------------------------------------------ geometría base
N = 180  # puntos por hebra
SCALE = 0.1

# Trazos del isotipo (viewBox 48x48, y hacia abajo)
LOGO_A = [(5, 31), (5, 19), (18, 6), (32, 6), (19, 19), (19, 29)]
LOGO_B = [(43, 17), (43, 29), (30, 42), (16, 42), (29, 29), (29, 19)]


def round_corners(pts, r):
    """Polilínea con esquinas redondeadas (arcos aproximados)."""
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[i + 1])
        d0 = (p0 - p1)
        d2 = (p2 - p1)
        rr = min(r, d0.length * 0.45, d2.length * 0.45)
        a = p1 + d0.normalized() * rr
        b = p1 + d2.normalized() * rr
        for k in range(9):
            t = k / 8
            q = (1 - t) ** 2 * a + 2 * (1 - t) * t * p1 + t * t * b
            out.append((q.x, q.y))
    out.append(pts[-1])
    return out


def resample(pts, n):
    pts = [Vector(p) for p in pts]
    seg = [(pts[i + 1] - pts[i]).length for i in range(len(pts) - 1)]
    total = sum(seg)
    res = []
    for k in range(n):
        d = total * k / (n - 1)
        acc = 0
        for i, L in enumerate(seg):
            if acc + L >= d or i == len(seg) - 1:
                t = 0 if L == 0 else (d - acc) / L
                res.append(pts[i].lerp(pts[i + 1], clamp(t)))
                break
            acc += L
    return res


def logo_path(pts):
    rp = round_corners(pts, 2.2)
    res = resample(rp, N)
    # centrar el isotipo en el origen; x -> x, y -> z (vertical), y svg hacia abajo
    return [Vector(((p.x - 24) * SCALE, 0.0, (24 - p.y) * SCALE)) for p in res]


def knot_path(seed):
    """Curva enredada: suma de senoidales, con densidad alta en el centro."""
    pts = []
    for k in range(N):
        s = k / (N - 1)
        th = s * math.tau
        ph = seed * 1.7
        x = 0.95 * math.sin(2 * th + ph) + 0.45 * math.sin(5 * th + 0.4 + ph) + 0.18 * math.cos(9 * th + ph)
        z = 0.95 * math.cos(3 * th + 0.3 * seed) + 0.40 * math.sin(4 * th + 1.1 + ph) + 0.15 * math.sin(11 * th)
        y = 0.75 * math.sin(3 * th + 1.3 + ph) + 0.35 * math.cos(7 * th + ph)
        # los extremos salen del nudo hacia afuera (cabos sueltos)
        tail = smooth((abs(s - 0.5) * 2 - 0.78) / 0.22)
        dirx = (-1 if s < 0.5 else 1) * (1 if seed == 0 else -1)
        x += dirx * tail * 1.3
        z += (0.9 if s < 0.5 else -0.9) * tail * (1 if seed == 0 else -1)
        pts.append(Vector((x * 1.12, y * 1.25, z * 1.12)))
    return pts


def taut_path(knot, logo, amount):
    """Estado intermedio: el nudo «se tensa» (se encoge hacia su centro)."""
    c = Vector((0, 0, 0))
    return [c + (p - c) * (1 - 0.22 * amount) for p in knot]


# ------------------------------------------------------------------- escena
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, base, rough=0.3, coat=0.0, metal=0.0, transm=0.0, ior=1.45, sss=0.0, emit=None, emit_str=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hex_rgb(base)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.08
    b.inputs['Transmission Weight'].default_value = transm
    b.inputs['IOR'].default_value = ior
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.4, 0.2, 0.6)
        b.inputs['Subsurface Scale'].default_value = 0.08
    if emit:
        b.inputs['Emission Color'].default_value = hex_rgb(emit)
        b.inputs['Emission Strength'].default_value = emit_str
    return m


def make_strand(name, mat, radius):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = 7
    cu.resolution_u = 3
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(N - 1)
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    caps = []
    for i in range(2):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=48, ring_count=24)
        c = bpy.context.active_object
        c.name = f'{name}_cap{i}'
        bpy.ops.object.shade_smooth()
        c.data.materials.append(mat)
        caps.append(c)
    return ob, caps


def set_strand(ob, caps, pts):
    sp = ob.data.splines[0]
    for i, p in enumerate(pts):
        sp.points[i].co = (p.x, p.y, p.z, 1)
    caps[0].location = pts[0]
    caps[1].location = pts[-1]


def build(args):
    reset()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = args.samples
    sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8
    sc.cycles.transmission_bounces = 6
    sc.cycles.glossy_bounces = 4
    sc.cycles.diffuse_bounces = 3
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = args.w
    sc.render.resolution_y = args.h
    sc.render.resolution_percentage = 100
    sc.render.fps = FPS
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    sc.render.use_motion_blur = False  # el blur de movimiento se agrega en post

    # mundo: estudio lavanda suave
    w = bpy.data.worlds.new('W')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = hex_rgb('#E9E2FA')
    bg.inputs['Strength'].default_value = 0.35

    # ciclorama (fondo curvo) con degradé lavanda -> violeta profundo
    bpy.ops.mesh.primitive_plane_add(size=1)
    cyc = bpy.context.active_object
    cyc.name = 'ciclorama'
    me = cyc.data
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.delete(type='VERT')
    bpy.ops.object.mode_set(mode='OBJECT')
    verts, faces = [], []
    cols, rows = 2, 40
    for r in range(rows + 1):
        t = r / rows
        ang = t * math.pi / 2
        # piso que sube en curva hacia una pared detrás
        R = 6
        y = 4 + R * math.sin(ang) - R
        z = -2.6 + R - R * math.cos(ang)
        if t > 0.999:
            pass
        verts.append((-30, y + 0, z))
        verts.append((30, y + 0, z))
    # extender pared y piso
    verts = [(x, y + 0, z) for (x, y, z) in verts]
    for r in range(rows):
        a = r * 2
        faces.append((a, a + 1, a + 3, a + 2))
    # piso hacia la cámara y pared hacia arriba
    verts += [(-30, -40, -2.6), (30, -40, -2.6), (-30, 4, 30), (30, 4, 30)]
    n = len(verts)
    faces.append((n - 4, n - 3, 1, 0))
    last = rows * 2
    faces.append((last, last + 1, n - 1, n - 2))
    me.from_pydata(verts, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    mcyc = bpy.data.materials.new('ciclorama')
    mcyc.use_nodes = True
    nt = mcyc.node_tree
    pb = nt.nodes['Principled BSDF']
    pb.inputs['Roughness'].default_value = 0.85
    tex = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tex.outputs['Object'], sep.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -2.6
    mr.inputs['From Max'].default_value = 9.0
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].color = hex_rgb('#F4F0FC')
    ramp.color_ramp.elements[1].color = hex_rgb('#9C82EC')
    e = ramp.color_ramp.elements.new(0.45)
    e.color = hex_rgb('#D6C8F7')
    nt.links.new(ramp.outputs['Color'], pb.inputs['Base Color'])
    cyc.data.materials.append(mcyc)

    # luces: softbox principal, recorte trasero, relleno frío
    def area(name, loc, rot, size, energy, color='#FFFFFF', shape='RECTANGLE', sy=None):
        ld = bpy.data.lights.new(name, 'AREA')
        ld.shape = shape
        ld.size = size
        if sy:
            ld.size_y = sy
        ld.energy = energy
        ld.color = hex_rgb(color)[:3]
        ob = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = rot
        return ob

    def aim(ob, target=(0, 0, 0)):
        d = Vector(target) - ob.location
        ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

    k = area('key', (-4.5, -5.0, 6.0), (0, 0, 0), 5, 1600, '#FFF6EE', 'RECTANGLE', 2.2)
    aim(k)
    r = area('rim', (3.5, 5.5, 4.0), (0, 0, 0), 3, 1400, '#C9B6FF', 'RECTANGLE', 6)
    aim(r)
    f = area('fill', (6, -4, -0.5), (0, 0, 0), 6, 350, '#E8E4FF')
    aim(f)
    top = area('top', (0, 0, 7), (0, 0, 0), 2.0, 500, '#FFFFFF', 'DISK')
    aim(top)

    # materiales: cerámica esmaltada (base + capa de laca)
    mA = material('violeta', '#5A22E8', rough=0.28, coat=1.0, sss=0.12)
    mB = material('profundo', '#24105A', rough=0.26, coat=1.0, sss=0.05)
    mGlass = material('vidrio', '#FFFFFF', rough=0.02, transm=1.0, ior=1.47)
    mPearl = material('perla', '#F4F0FC', rough=0.18, coat=1.0, sss=0.3)

    RADIUS = 0.33
    A, capsA = make_strand('hebraA', mA, RADIUS)
    B, capsB = make_strand('hebraB', mB, RADIUS)

    beads = []
    for i in range(18):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13 if i % 3 else 0.17, segments=40, ring_count=20)
        b = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        b.data.materials.append(mGlass if i % 2 == 0 else mPearl)
        beads.append(b)

    # cámara
    cd = bpy.data.cameras.new('cam')
    cam = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    cd.lens = 70
    cd.sensor_width = 36
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = 2.2

    return dict(sc=sc, A=A, B=B, capsA=capsA, capsB=capsB, beads=beads, cam=cam, cd=cd)


# -------------------------------------------------------------- animación
KA = knot_path(0)
KB = knot_path(1)
LA = logo_path(LOGO_A)
LB = logo_path(LOGO_B)
# el isotipo final queda un poco hacia el fondo (y) y arriba (z) para dejar aire al texto
for P in (LA, LB):
    for p in P:
        p.z += 0.55


def strand_at(K, L, f, delay_dir):
    """Puntos de una hebra en el cuadro f (0..TOTAL)."""
    t = f / FPS
    pts = []
    # 0-2.6 s: nudo que respira y gira; 2.6-3.4 s: se tensa; 3.4-8.2 s: se desenreda
    tension = smooth((t - 1.6) / 0.8) * (1 - smooth((t - 2.6) / 0.5))
    for i in range(N):
        s = i / (N - 1)
        u = s if delay_dir > 0 else 1 - s
        # la onda de desenredo recorre la hebra de un extremo al otro
        start = 2.6 + 1.3 * u
        dur = 2.4
        x = (t - start) / dur
        m = ease_out_back(x, 1.15) if x > 0 else 0.0
        k = K[i]
        # respiración y torsión del nudo
        breathe = 1 + 0.035 * math.sin(t * 2.1 + s * 9)
        ang = 0.25 * t
        ca, sa = math.cos(ang), math.sin(ang)
        kk = Vector((k.x * ca - k.y * sa, k.x * sa + k.y * ca, k.z)) * breathe
        kk = kk * (1 - 0.2 * tension)
        p = vlerp(kk, L[i], m)
        # pequeña ondulación residual que se apaga
        if 0 < m < 1.2:
            wob = math.sin(s * 22 - t * 9) * 0.06 * (1 - smooth(x)) * smooth(x * 3)
            p.y += wob
        pts.append(p)
    return pts


def frame_points(pts, s):
    """Punto, tangente y normal aproximados a la posición s (0..1)."""
    s = clamp(s, 0, 0.9999)
    x = s * (N - 1)
    i = int(x)
    fr = x - i
    p = pts[i].lerp(pts[min(i + 1, N - 1)], fr)
    tng = (pts[min(i + 1, N - 1)] - pts[max(i - 1, 0)]).normalized()
    up = Vector((0, -1, 0)) if abs(tng.y) < 0.9 else Vector((1, 0, 0))
    nrm = tng.cross(up).normalized()
    bin_ = tng.cross(nrm).normalized()
    return p, tng, nrm, bin_


def place_beads(st, f, PA, PB):
    t = f / FPS
    flow = smooth((t - 5.4) / 1.4)  # las cuentas se liberan cuando la hebra ya se ordenó
    for j, b in enumerate(st['beads']):
        P = PA if j % 2 == 0 else PB
        base = (j // 2) / 9
        # trabadas: oscilan en un tramo corto; libres: corren a lo largo de la hebra
        stuck = base * 0.35 + 0.33 + 0.02 * math.sin(t * 3 + j)
        free = (base + t * 0.16) % 1.0
        s = lerp(stuck, free, flow)
        p, tng, nrm, bn = frame_points(P, s)
        ang = j * 2.1 + t * (0.6 + 2.4 * flow)
        off = (nrm * math.cos(ang) + bn * math.sin(ang)) * (lerp(0.25, 0.33, smooth((t - 3.4) / 2.6)) + 0.16)
        b.location = p + off
        sc_ = 1.0
        # aparecen al final de cada hebra y desaparecen al llegar (escala)
        if flow > 0.5:
            edge = min(free, 1 - free)
            sc_ = smooth(edge / 0.05)
        b.scale = (sc_, sc_, sc_)


def place_camera(st, f):
    t = f / FPS
    cam, cd = st['cam'], st['cd']
    # 0-3 s macro dentro del nudo; 3-8 s retrocede orbitando; 8-13 s frontal y quieta (con deriva mínima)
    a = ease_in_out_cubic((t - 2.2) / 4.8)
    orbit = lerp(math.radians(-38), math.radians(0), a) + 0.03 * math.sin(t * 0.7) * (1 - a)
    elev = lerp(math.radians(16), math.radians(1.5), a)
    dist = lerp(6.0, 12.8, a) - 0.6 * smooth((t - 7) / 4)
    target = vlerp(Vector((0.15, 0, 0.1)), Vector((0, 0, 0.05)), a)
    # empuje inicial (gancho): la cámara entra rápido y frena con inercia
    push = 1 - ease_out_expo(t / 1.6)
    dist += push * 3.5
    orbit += push * math.radians(-18)
    cam.location = target + Vector((math.sin(orbit) * math.cos(elev), -math.cos(orbit) * math.cos(elev), math.sin(elev))) * dist
    d = target - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.rotation_euler.rotate_axis('Z', math.radians(lerp(-4, 0, a)))  # leve roll que se endereza
    cd.lens = lerp(60, 50, a)
    cd.dof.focus_distance = (target - cam.location).length - 0.2
    cd.dof.aperture_fstop = lerp(1.6, 5.6, a)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='out/nudo/frames')
    ap.add_argument('--w', type=int, default=1080)
    ap.add_argument('--h', type=int, default=1920)
    ap.add_argument('--samples', type=int, default=40)
    ap.add_argument('--frames', default=f'0-{TOTAL - 1}')
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--list', default='')
    ap.add_argument('--blend', default='')
    args = ap.parse_args(sys.argv[1:])
    st = build(args)
    os.makedirs(args.out, exist_ok=True)
    if args.list:
        frames = [int(x) for x in args.list.split(',')]
    else:
        a, b = [int(x) for x in args.frames.split('-')]
        frames = list(range(a, b + 1, args.step))
    for f in frames:
        PA = strand_at(KA, LA, f, +1)
        PB = strand_at(KB, LB, f, -1)
        t = f / FPS
        rad = lerp(0.25, 0.33, smooth((t - 3.4) / 2.6))
        for ob, caps in ((st['A'], st['capsA']), (st['B'], st['capsB'])):
            ob.data.bevel_depth = rad
            for c in caps:
                c.scale = (rad / 0.33,) * 3
        set_strand(st['A'], st['capsA'], PA)
        set_strand(st['B'], st['capsB'], PB)
        place_beads(st, f, PA, PB)
        place_camera(st, f)
        st['sc'].frame_set(f)
        path = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(path):
            continue
        st['sc'].render.filepath = path
        bpy.ops.render.render(write_still=True)
        print('frame', f, flush=True)
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.blend))


if __name__ == '__main__':
    main()
