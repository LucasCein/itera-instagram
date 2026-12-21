"""
«Equilibrio» — 3D abstracto en Blender / Cycles (referencias: ManvsMachine, FutureDeluxe, Builders Club).

Una escultura móvil (tipo Calder) de cerámica, vidrio y latón cuelga en un estudio. Cada pieza que llega
(ventas, stock, clientes, más pedidos) la desbalancea; una pieza violeta con la forma del isotipo de Ítera
conecta todo y el móvil encuentra el equilibrio. Las sombras se proyectan sobre la pared del fondo.

  /opt/bpyenv/bin/python scripts/estudio/equilibrio.py --out out/equilibrio/frames [--w 756 --h 1344 --samples 14]
      [--list 0,100,200] [--frames 0-431]
Unidad: metro. La física del móvil es un sistema de resortes amortiguados integrado una vez al inicio.
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector, Euler, Matrix

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vidriera2 as V  # noqa: E402
from vidriera2 import clamp, lerp, smooth, eio, eout, p01, vl, srgb, link, aim, principled, noise_rough, box, cyl, move_loose_objects  # noqa: E402

FPS = 24
# Tiempos (s): se ajustan a la locución (locucion/equilibrio.json)
T = dict(
    ventas=2.5, stock=3.85, clientes=5.25,  # «Más ventas. Más stock. Más clientes.»
    caos=6.5, extra=(7.2, 7.75, 8.3, 8.9),  # «Y cada cosa nueva desacomoda todo lo demás.»
    itera=10.3, conecta=11.4, calma=12.2,  # «Ítera conecta cada pieza en un solo sistema…»
    fin=16.2, end=19.5,
)
TOTAL = int(T['end'] * FPS)
TOP = 3.55  # punto de cuelgue

# Barras: (nombre, largo, pivote relativo al centro (-0.5..0.5), padre, extremo del padre, cuerda)
BARS = [
    ('A', 2.0, 0.18, None, None, 0.0),
    ('B', 1.4, 0.0, 'A', +1, 0.5),
    ('C', 0.95, 0.04, 'B', +1, 0.42),
]
# Piezas: (nombre, barra, extremo, cuerda, aparece, masa)
PIECES = [
    ('ventas', 'A', -1, 0.75, T['ventas'], 1.0),
    ('stock', 'B', -1, 0.55, T['stock'], 0.8),
    ('clientes', 'C', -1, 0.42, T['clientes'], 0.5),
    ('envios', 'C', +1, 0.5, T['clientes'] + 0.5, 0.45),
]
EXTRA = [('extra%d' % i, b, e, c, a, 0.35) for i, (b, e, c, a) in enumerate(
    zip(('A', 'B', 'C', 'A'), (-1, -1, +1, -1), (1.05, 0.85, 0.75, 1.3), T['extra']))]


# ------------------------------------------------------------ física
def targets(t):
    """Ángulo objetivo de cada barra (rad) y rigidez/amortiguación según la fase."""
    tg = {'A': 0.0, 'B': 0.0, 'C': 0.0}
    if t < T['itera']:
        if t > T['ventas']:
            tg['A'] = -0.22
        if t > T['stock']:
            tg['A'], tg['B'] = 0.05, -0.28
        if t > T['clientes']:
            tg['B'], tg['C'] = -0.1, -0.18
        if t > T['clientes'] + 0.45:
            tg['C'] = 0.06
        for i, a in enumerate(T['extra']):
            if t > a:
                tg['A'] += (-0.16, 0.0, 0.0, -0.14)[i]
                tg['B'] += (0.0, -0.22, 0.0, 0.05)[i]
                tg['C'] += (0.0, 0.0, 0.3, 0.0)[i]
        k, c = 22.0, 1.4  # poco amortiguado: el móvil se bambolea
    else:
        k, c = 16.0, 6.5  # Ítera: se asienta suave y queda horizontal
    return tg, k, c


def simulate():
    dt = 1 / 240
    th = {b: 0.0 for b in 'ABC'}
    w = {b: 0.0 for b in 'ABC'}
    out = []
    n = int(T['end'] / dt) + 2
    kicks = sorted([(p[4], p[1], p[2] * p[5]) for p in PIECES + EXTRA])
    ki = 0
    for i in range(n):
        t = i * dt
        tg, k, c = targets(t)
        while ki < len(kicks) and kicks[ki][0] <= t:
            _, b, imp = kicks[ki]
            w[b] += -imp * 2.6  # golpe de la pieza que se engancha
            ki += 1
        for b in 'ABC':
            acc = -k * (th[b] - tg[b]) - c * w[b]
            w[b] += acc * dt
            th[b] += w[b] * dt
        if i % 10 == 0:
            out.append(dict(th))
    return out, dt * 10


SIM, SIM_DT = None, None


def angles(t):
    i = min(len(SIM) - 1, int(t / SIM_DT))
    return SIM[i]


# ------------------------------------------------------------ escena
def emit_mat(name, color, s):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = srgb(color)
    em.inputs['Strength'].default_value = s
    nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m, em


def build(args):
    sc = bpy.data.scenes.new('EQUILIBRIO')
    V.setup_render(sc, args)
    sc.view_settings.look = 'AgX - Base Contrast'
    w = bpy.data.worlds.new('estudio')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#EDE6DC')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.12
    o = {}
    # piso y pared de yeso cálido (curva suave entre ambos)
    yeso = noise_rough(principled('yeso', '#DCD1C3', rough=0.85), 0.85, 0.1, 30, bump=0.08)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(yeso)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 2.6, 10), rotation=(math.radians(90), 0, 0))
    pared = bpy.context.active_object
    pared.data.materials.append(yeso)
    o['yeso'] = yeso
    # materiales de las piezas
    latón = noise_rough(principled('laton', '#C9A45C', rough=0.22, metal=1.0), 0.22, 0.1, 200)
    hilo = principled('hilo', '#2A2230', rough=0.5)
    mats = {
        'ventas': noise_rough(principled('cer_violeta', '#663ADA', rough=0.22, coat=0.8), 0.22, 0.08, 20),
        'stock': noise_rough(principled('cer_blanca', '#F3EEE6', rough=0.5, coat=0.2), 0.5, 0.15, 25, bump=0.05),
        'clientes': principled('vidrio', '#D9CCFF', rough=0.04, transm=1.0, ior=1.45),
        'envios': noise_rough(principled('cer_profunda', '#2C1A66', rough=0.3, coat=0.7), 0.3, 0.08, 20),
        'extra': noise_rough(principled('cer_lila', '#B9A4F5', rough=0.35, coat=0.5), 0.35, 0.1, 20),
    }
    o['objs'] = {}
    # piezas
    def esfera(name, r, m):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32)
        ob = bpy.context.active_object
        ob.name = name
        bpy.ops.object.shade_smooth()
        ob.data.materials.append(m)
        return ob
    o['objs']['ventas'] = esfera('ventas', 0.34, mats['ventas'])
    o['objs']['stock'] = box(sc, 'stock', (0.44, 0.44, 0.44), (0, 0, 0), mats['stock'], bevel=0.06, seg=6)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.26, minor_radius=0.09, major_segments=64, minor_segments=24, rotation=(math.radians(90), 0, 0))
    tor = bpy.context.active_object
    tor.name = 'clientes'
    bpy.ops.object.shade_smooth()
    tor.data.materials.append(mats['clientes'])
    o['objs']['clientes'] = tor
    o['objs']['envios'] = cyl('envios', 0.25, 0.1, (0, 0, 0), mats['envios'], bevel=0.03, rot=(math.radians(90), 0, 0))
    for i, e in enumerate(EXTRA):
        o['objs'][e[0]] = esfera(e[0], 0.15 + 0.03 * (i % 3), mats['extra'])
    # pieza de Ítera: isotipo extruido (dos trazos) en cerámica violeta
    iso = bpy.data.curves.new('iso', 'CURVE')
    iso.dimensions = '3D'
    iso.bevel_depth = 0.045
    iso.bevel_resolution = 4
    for pts in (((5, 31), (5, 19), (18, 6), (32, 6), (19, 19), (19, 29)), ((43, 17), (43, 29), (30, 42), (16, 42), (29, 29), (29, 19))):
        s = iso.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for i, (x, y) in enumerate(pts):
            s.points[i].co = ((x - 24) / 48 * 0.7, 0, (24 - y) / 48 * 0.7, 1)
    iso.materials.append(mats['ventas'])
    isob = link(sc, bpy.data.objects.new('itera', iso))
    o['objs']['itera'] = isob
    # barras y cuerdas (se reubican por cuadro)
    o['bars'] = {}
    for name, Lb, piv, *_ in BARS:
        o['bars'][name] = cyl('barra' + name, 0.012, Lb, (0, 0, 0), latón, verts=24, rot=(0, math.radians(90), 0))
        for side in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022)
            g = bpy.context.active_object
            g.name = f'gota{name}{side}'
            g.data.materials.append(latón)
    o['hilos'] = {}
    for k in ['A', 'B', 'C'] + [p[0] for p in PIECES + EXTRA]:
        o['hilos'][k] = cyl('hilo_' + k, 0.004, 1.0, (0, 0, 0), hilo, verts=8)
    # conexiones luminosas (aparecen con Ítera)
    o['glow_m'], o['glow_em'] = emit_mat('conexion', '#9D7BFF', 0.0)
    o['links'] = [cyl('link%d' % i, 0.006, 1.0, (0, 0, 0), o['glow_m'], verts=8) for i in range(4)]
    # luces: clave dura (sombras nítidas en la pared), relleno suave, contraluz violeta
    spot = bpy.data.lights.new('clave', 'SPOT')
    spot.energy = 4200
    spot.spot_size = math.radians(85)
    spot.spot_blend = 0.7
    spot.shadow_soft_size = 0.08
    spot.color = srgb('#FFF1E0')[:3]
    so = link(sc, bpy.data.objects.new('clave', spot))
    so.location = (-3.2, -6.0, 5.6)
    aim(so, (0, 1.5, 2.0))
    o['spot'] = spot
    fill = bpy.data.lights.new('relleno', 'AREA')
    fill.size = 6
    fill.energy = 220
    fill.color = srgb('#E8E2FF')[:3]
    fo = link(sc, bpy.data.objects.new('relleno', fill))
    fo.location = (4, -6, 3)
    aim(fo, (0, 0, 2))
    rim = bpy.data.lights.new('contra', 'AREA')
    rim.size = 2
    rim.energy = 300
    rim.color = srgb('#9D7BFF')[:3]
    ro = link(sc, bpy.data.objects.new('contra', rim))
    ro.location = (2.6, 1.3, 3.4)
    aim(ro, (-0.4, 0.4, 2.3))
    rim.spread = math.radians(30)
    o['rim'] = rim
    cd = bpy.data.cameras.new('cam')
    cd.dof.use_dof = True
    cam = link(sc, bpy.data.objects.new('cam', cd))
    sc.camera = cam
    o.update(cam=cam, cd=cd)
    move_loose_objects(sc)
    return sc, o


def segment(ob, a, b):
    a, b = Vector(a), Vector(b)
    d = b - a
    ob.location = (a + b) / 2
    ob.scale = (1, 1, max(1e-4, d.length))
    ob.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def update(o, t):
    th = angles(t)
    yaw = 0.15 * math.sin(t * 0.35) + (0.0 if t < T['calma'] else (t - T['calma']) * 0.22)
    R = Matrix.Rotation(yaw, 3, 'Z')
    origin = Vector((-0.55, 0.4, 0))

    def W(p):  # mundo con el giro lento de todo el móvil
        return origin + R @ Vector(p)
    # pieza de Ítera: baja y se ubica entre el techo y la barra A
    k_it = eout(p01(t, T['itera'], 1.0), 3)
    it_drop = lerp(1.2, 0.0, k_it) if t >= T['itera'] else 9.0
    hook = Vector((0, 0, TOP))
    iso_c = hook + Vector((0, 0, -0.55 + it_drop))
    pA = Vector((0, 0, 2.6))  # la pieza de Ítera baja por la cuerda de A, como una cuenta
    ends = {}
    pivots = {'A': pA}
    for name, Lb, piv, parent, pend, cuerda in BARS:
        if parent:
            pivots[name] = ends[(parent, pend)] + Vector((0, 0, -cuerda))
        P = pivots[name]
        a = th[name]
        u = Vector((math.cos(a), 0, math.sin(a)))
        cen = P - u * (piv * Lb)
        e1, e2 = cen - u * Lb / 2, cen + u * Lb / 2
        ends[(name, -1)], ends[(name, +1)] = e1, e2
        bar = o['bars'][name]
        segment(bar, W(e1), W(e2))
        bpy.data.objects[f'gota{name}-1'].location = W(e1)
        bpy.data.objects[f'gota{name}1'].location = W(e2)
        top = hook if name == 'A' else ends[(parent, pend)]
        segment(o['hilos'][name], W(top), W(P))
    o['objs']['itera'].location = W(iso_c)
    o['objs']['itera'].rotation_euler = (0, 0, yaw)
    o['objs']['itera'].hide_render = t < T['itera']
    # piezas colgantes con caída y péndulo propio
    for name, bar, end, cuerda, at, m in PIECES + EXTRA:
        ob = o['objs'][name]
        hid = t < at - 0.6
        ob.hide_render = hid
        o['hilos'][name].hide_render = hid
        if hid:
            continue
        E = ends[(bar, end)]
        fall = 1 - eout(p01(t, at - 0.6, 0.6), 2)
        sw = 0.25 * math.exp(-2.2 * max(0, t - at)) * math.sin(max(0, t - at) * 6.5) if t > at else 0
        if t > T['calma']:
            sw *= math.exp(-2 * (t - T['calma']))
        c = E + Vector((math.sin(sw) * cuerda, 0, -math.cos(sw) * cuerda + fall * 2.5))
        ob.location = W(c)
        ob.rotation_euler = (0.0, sw * 0.6, yaw + t * 0.3 * (1 if name in ('stock', 'envios') else 0))
        segment(o['hilos'][name], W(E), W(c + Vector((0, 0, 0.2))))
    # conexiones luminosas entre piezas (el «sistema»)
    g = eio(p01(t, T['conecta'], 1.0))
    o['glow_em'].inputs['Strength'].default_value = 6.0 * g
    pares = [('ventas', 'stock'), ('stock', 'clientes'), ('clientes', 'envios'), ('ventas', 'itera')]
    for ln, (a1, a2) in zip(o['links'], pares):
        ln.hide_render = g <= 0.01
        pa, pb = Vector(o['objs'][a1].location), Vector(o['objs'][a2].location)
        segment(ln, pa, pa.lerp(pb, g))
    # luz: más fría y dura en el caos; cálida y envolvente al equilibrarse
    calma = smooth(p01(t, T['calma'] - 0.5, 1.5))
    o['spot'].color = Vector(srgb('#FFF1E0')[:3]).lerp(Vector(srgb('#FFD9A8')[:3]), calma)
    o['rim'].energy = lerp(300, 900, calma)
    # cámara
    cam, cd = o['cam'], o['cd']
    if t < T['caos']:
        k = eio(p01(t, 0, T['caos']))
        pos = vl((-0.2, -7.0, 2.0), (-0.3, -7.6, 2.3), k)
        tgt = vl((-0.45, 0.4, 2.5), (-0.35, 0.4, 2.35), k)
        cd.lens = lerp(50, 42, k)
    elif t < T['itera']:
        k = eio(p01(t, T['caos'], T['itera'] - T['caos']))
        sh = 0.02 * math.sin(t * 13) * (1 - k * 0.5)
        pos = vl((-0.2, -7.6, 2.3), (-1.2, -7.2, 1.7), k) + Vector((sh, 0, sh * 0.6))
        tgt = Vector((-0.35, 0.4, 2.3))
        cd.lens = 40
    elif t < T['fin']:
        k = eio(p01(t, T['itera'], T['fin'] - T['itera']))
        pos = vl((-1.2, -7.2, 1.7), (-0.35, -6.6, 2.4), k)
        tgt = vl((-0.35, 0.4, 2.5), (-0.35, 0.4, 2.55), k)
        cd.lens = lerp(40, 38, k)
    else:
        k = eio(p01(t, T['fin'], T['end'] - T['fin']))
        a = lerp(-1.57, -1.2, k)
        pos = Vector((-0.35 + 6.8 * math.cos(a), 0.4 + 6.8 * math.sin(a), lerp(2.4, 2.9, k)))
        tgt = Vector((-0.35, 0.4, 2.45))
        cd.lens = 36
    cam.location = pos
    aim(cam, tgt)
    cd.dof.focus_distance = (Vector((0, 0.4, 2.4)) - pos).length
    cd.dof.aperture_fstop = 3.2


def main():
    global SIM, SIM_DT
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='out/equilibrio/frames')
    ap.add_argument('--w', type=int, default=756)
    ap.add_argument('--h', type=int, default=1344)
    ap.add_argument('--samples', type=int, default=14)
    ap.add_argument('--frames', default=f'0-{TOTAL - 1}')
    ap.add_argument('--list', default='')
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    SIM, SIM_DT = simulate()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc, o = build(args)
    os.makedirs(args.out, exist_ok=True)
    frames = [int(x) for x in args.list.split(',')] if args.list else list(range(*[int(x) + i for i, x in enumerate(args.frames.split('-'))]))
    for f in frames:
        path = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(path) and not args.force:
            continue
        update(o, f / FPS)
        sc.frame_set(f)
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        print('frame', f, flush=True)


if __name__ == '__main__':
    main()
