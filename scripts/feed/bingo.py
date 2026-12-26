"""Imagen de humor «Bingo de mostrador»: cartón impreso sobre un mostrador de madera, porotos marcando frases.
  1) textura: scripts/feed/bingo_tex.html → public/estudio/feed/bingo.png (1500×1960)
  2) /opt/bpyenv/bin/python scripts/feed/bingo.py [--w 1080 --h 1350 --samples 96 --out archivo.png]"""
import argparse
import os
import random
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'estudio'))
from itera3d import *  # noqa: E402,F401,F403

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--samples', type=int, default=96)
ap.add_argument('--out', default=os.path.join(ROOT, 'public/estudio/feed/bingo-3d.png'))
a = ap.parse_args()
rng = random.Random(11)
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)
setup_render(sc, a.w, a.h, a.samples)
cielo_color(sc, '#BFD3E6', 0.35)

mesa = box(sc, 'mesa', (6, 6, 0.1), (0, 0, -0.05), madera('madera', '#4F8273', '#437466', escala=2.2, rough=0.42), bevel=0.01)

# Cartón: apenas curvo en una esquina, canto claro
W, H = 1.5, 1.96
n = 60
v, f, uv = [], [], []
for j in range(n + 1):
    for i in range(n + 1):
        x, y = i / n, j / n
        lev = max(0, (x + (1 - y)) - 1.62) ** 2 * 0.55 + max(0, ((1 - x) + y) - 1.7) ** 2 * 0.5
        v.append(((x - .5) * W, (y - .5) * H, 0.012 + lev))
        uv.append((x, y))
for j in range(n):
    for i in range(n):
        k = j * (n + 1) + i
        f.append((k, k + 1, k + n + 2, k + n + 1))
me = bpy.data.meshes.new('carton')
me.from_pydata(v, [], f)
lay = me.uv_layers.new()
for l in me.loops:
    lay.data[l.index].uv = uv[l.vertex_index]
for p in me.polygons:
    p.use_smooth = True
m, _ = image_mat('carton', os.path.join(ROOT, 'public/estudio/feed/bingo.png'), rough=0.6)
noise_rough(m, 0.6, 0.15, 220, bump=0.05)
me.materials.append(m)
me.materials.append(principled('canto', '#EFE2C4', rough=0.8))
ca = link(sc, bpy.data.objects.new('carton', me))
s = ca.modifiers.new('g', 'SOLIDIFY')
s.thickness = 0.016
s.material_offset_rim = 1
GIRO = math.radians(-3)
ca.rotation_euler.z = GIRO


def poroto(x, y, z, r, giro, mat):
    """Poroto: elipsoide con la panza curvada y un hilo claro en el ombligo."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1)
    o = bpy.context.active_object
    for w in o.data.vertices:
        c = w.co
        c.x, c.y, c.z = c.x * 1.0, c.y * 0.62 + 0.22 * c.x * c.x - 0.1, c.z * 0.5
    for p in o.data.polygons:
        p.use_smooth = True
    o.scale = (r, r, r)
    o.location = (x, y, z + r * 0.46)
    o.rotation_euler = (rng.uniform(-.12, .12), rng.uniform(-.12, .12), giro)
    o.data.materials.append(mat)
    return o


def mat_poroto(nombre, c1, c2, escala):
    m = principled(nombre, c1, rough=0.28, coat=0.5)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexNoise')
    t.inputs['Scale'].default_value = escala
    t.inputs['Detail'].default_value = 5
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = srgb(c1), srgb(c2)
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.5, 0.6
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
    nt.links.new(t.outputs['Fac'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = 0.1
    return m


mats = [mat_poroto('rojo', '#5A1420', '#7A2230', 1.5), mat_poroto('blanco', '#F3E9D6', '#EADBC0', 1.2), mat_poroto('pinto', '#D9B08C', '#6B2A2A', 2.6)]
# Celdas marcadas (columna, fila) — la fila 2 completa es la línea; el texto queda libre arriba
X0, DX, Y0, DY = -0.75 + 0.318, 0.432, 0.98 - 0.423 - 0.293, 0.335
marcas = [(0, 0), (2, 0), (1, 1), (0, 2), (1, 2), (2, 2), (1, 3)]
c, s_ = math.cos(GIRO), math.sin(GIRO)
for k, (i, j) in enumerate(marcas):
    x, y = X0 + i * DX + rng.uniform(-.05, .09), Y0 - j * DY + rng.uniform(-.008, .008)
    poroto(x * c - y * s_, x * s_ + y * c, 0.02, rng.uniform(.042, .048), rng.uniform(0, 6.2), mats[k % 3])
# Puñado suelto al costado
for k in range(26):
    ang, d = rng.uniform(0, 6.28), rng.gauss(0, 1) * 0.13
    x, y = 0.95 + math.cos(ang) * abs(d) * 0.55, -0.83 + math.sin(ang) * abs(d) * 1.6
    if x < 0.83 and y > -1.0:
        x = 0.86 + rng.uniform(0, .1)
    poroto(x, y, rng.choice([0, 0, 0, .045]), rng.uniform(.046, .055), rng.uniform(0, 6.2), mats[k % 3])
# Birome y vaso de mate no: solo una moneda y un lápiz corto, para dar escala sin distraer
amar = principled('lapiz', '#E0A21C', rough=0.35, coat=0.4)
g = -1.28
lap = cyl('lapiz', 0.03, 0.8, (-0.93, 0.72, 0.032), amar, verts=6, rot=(math.radians(90), 0, math.radians(14)))
for pl in lap.data.polygons:
    pl.use_smooth = False
d = Vector((math.sin(math.radians(-14)), math.cos(math.radians(-14)), 0))
bpy.ops.mesh.primitive_cone_add(radius1=0.03, radius2=0.004, depth=0.09, vertices=32, location=Vector((-0.93, 0.72, 0.032)) - d * 0.445, rotation=(math.radians(90), 0, math.radians(14)))
bpy.context.active_object.data.materials.append(principled('mad', '#E9C79A', rough=0.7))

# Sol de tarde por la ventana: sombra de cortina de listones, suave
sol = bpy.data.lights.new('sol', 'SUN')
sol.energy, sol.angle, sol.color = 5.4, math.radians(1.6), srgb('#FFE3B8')[:3]
so = link(sc, bpy.data.objects.new('sol', sol))
so.rotation_euler = (math.radians(38), math.radians(-34), 0)
area(sc, 'rell', 4, 60, '#FFF6EA', (2, 3, 4), (0, 0, 0))
hoja = principled('hoja', '#223322')
for k in range(16):   # sombra de planta arriba a la izquierda
    ang = rng.uniform(0, 6.28)
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type='NGON', location=(-2.0 + math.cos(ang) * rng.uniform(.1, .7), 2.45 + math.sin(ang) * rng.uniform(.1, .7), 1.6 + rng.uniform(0, .5)), rotation=(rng.uniform(-.5, .5), rng.uniform(-.5, .5), ang))
    o = bpy.context.active_object
    o.scale = (.34, .075, 1)
    o.data.materials.append(hoja)

cam, cd = camara(sc, 60)
encuadrar(cam, (0.03, -0.62, 4.42), (0.03, 0.0, 0), fstop=8)
sc.view_settings.exposure = 0.32
sc.render.filepath = os.path.abspath(a.out)
bpy.ops.render.render(write_still=True)
