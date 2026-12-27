"""«La pregunta repetida»: hoja cuadriculada con espiral sobre el escritorio y birome, vistas desde arriba (ortográfica).
  /opt/bpyenv/bin/python scripts/estudio/palitos_set.py [muestras]   → public/estudio/palitos/{hoja.jpg, birome.png}
La tinta se dibuja encima en Remotion (multiplicada). 1 unidad = alto del cuadro / 1,9."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, math, link, nueva_escena, ROOT
from PIL import Image, ImageDraw

O = os.path.join(ROOT, 'public/estudio/palitos')
os.makedirs(O + '/tex', exist_ok=True)
S = int(sys.argv[1]) if len(sys.argv) > 1 else 96
PI = math.pi
r = random.Random(3)
# hoja: 0,98 × 1,86; cuadrícula de 5 mm a escala
W, H = 2940, 5580
rng = np.random.default_rng(1)
a = np.full((H, W, 3), (251, 249, 242), np.float32)
n = np.array(Image.fromarray(rng.integers(0, 255, (H // 4, W // 4), dtype=np.uint8)).resize((W, H), 3), np.float32) / 255 - .5
a += n[..., None] * 7
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(im)
P = 147
for i, x in enumerate(range(60, W, P)):
    d.line((x, 330, x, H), fill=(172, 200, 224), width=5)
for y in range(330, H, P):
    d.line((0, y, W, y), fill=(172, 200, 224), width=5)
d.line((60 + 2 * P, 0, 60 + 2 * P, H), fill=(226, 132, 128), width=7)
for i in range(15):
    x = 150 + i * (W - 300) / 14
    d.rounded_rectangle((x - 42, 90, x + 42, 190), 30, fill=(70, 52, 40))
im.save(f'{O}/tex/papel.png')

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = nueva_escena('set')
cam, cd = camara(sc)
cd.type, cd.ortho_scale = 'ORTHO', 1.92
cd.dof.use_dof = False
cam.location, cam.rotation_euler = (0, 0, 5), (0, 0, 0)
box(sc, 'mesa', (4, 4, .1), (0, 0, -.06), madera('mesa', '#6B4227', '#553319', 5, .4))
mat, _ = image_mat('papel', f'{O}/tex/papel.png', rough=.8)
nx, ny = 30, 60
AN, AL = .98, 1.86
vs = [((i / nx - .5) * AN, (j / ny - .5) * AL, .012 + .012 * ((i / nx) ** 6) * (1 - j / ny) ** 3 * 4 + .0015 * math.sin(i * .5 + j * .2)) for j in range(ny + 1) for i in range(nx + 1)]
for k, (dx, dz) in enumerate(((.008, -.006), (.004, -.003), (0, 0))):
    me = bpy.data.meshes.new('hoja')
    me.from_pydata([(x + dx, y - dx, z + dz) for x, y, z in vs], [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    uv = me.uv_layers.new()
    for l in me.loops:
        i, j = l.vertex_index % (nx + 1), l.vertex_index // (nx + 1)
        uv.data[l.index].uv = (i / nx, j / ny)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(mat)
    link(sc, bpy.data.objects.new('hoja', me))
al = metal('alambre', '#C9CCD2', .2)
for i in range(15):
    x = (150 + i * (W - 300) / 14) / W * AN - AN / 2
    for s in (-.006, .006):
        tubo(sc, 'esp', [(x + s, AL / 2 - .047, .0), (x + s, AL / 2 - .035, .035), (x + s * 1.3, AL / 2 - .005, .045), (x + s * 1.5, AL / 2 + .025, .025), (x + s * 1.5, AL / 2 + .03, .0)], .0028, al, 8)
cielo_color(sc, '#DCE6F5', .55)
sol = bpy.data.lights.new('sol', 'SUN')
sol.energy, sol.angle, sol.color = 4.9, .05, (1, .92, .80)
o = link(sc, bpy.data.objects.new('sol', sol))
o.rotation_euler = (math.radians(-38), math.radians(-40), 0)
# hojas de una planta en la ventana: solo dejan sombra
vh = principled('v', '#335533')
for i in range(11):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=(-.72 + r.uniform(-.35, .35), 1.98 + r.uniform(-.30, .45), 1.5 + r.uniform(-.2, .2)), rotation=(0, 0, r.uniform(0, 6)))
    q = bpy.context.active_object
    q.scale = (.20, .045, .004)
    q.visible_camera = False
    q.data.materials.append(vh)
move_loose_objects(sc)
setup_render(sc, 1620, 2880, S, 24, 'AgX - Medium High Contrast')
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 95
sc.render.filepath = f'{O}/hoja.jpg'
bpy.ops.render.render(write_still=True, scene=sc.name)

# birome, con transparencia; la punta queda en el borde inferior izquierdo
for q in list(sc.objects):
    if q.type == 'MESH' or q.type == 'CURVE':
        bpy.data.objects.remove(q)
L = 1.0
azul = principled('azul', '#1B45B8', rough=.25, coat=.6)
crist = principled('crist', '#E9F0F8', rough=.08, transm=.75, ior=1.3)
lat = metal('lat', '#D2A650', .22)
root = link(sc, bpy.data.objects.new('bir', None))


def pieza(m, r0, r1, z0, z1, nv=6):
    bpy.ops.mesh.primitive_cone_add(vertices=nv, radius1=r0, radius2=r1, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2))
    q = bpy.context.active_object
    b = q.modifiers.new('b', 'BEVEL')
    b.width, b.segments = .002, 3
    if nv > 12:
        bpy.ops.object.shade_smooth()
    q.data.materials.append(m)
    q.parent = root


pieza(lat, .002, .010, 0, .035, 40)
pieza(lat, .010, .016, .035, .075, 40)
pieza(crist, .024, .036, .075, .14, 6)
pieza(crist, .036, .036, .14, .92, 6)
pieza(azul, .012, .012, .08, .80, 32)
pieza(azul, .037, .037, .92, .985, 40)
root.rotation_euler = (math.radians(68), 0, math.radians(142))
root.location = (-.42, -.42, .02)
move_loose_objects(sc)
cd.ortho_scale = 1.0
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 1100
sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGBA'
sc.render.filepath = f'{O}/birome.png'
bpy.ops.render.render(write_still=True, scene=sc.name)
print('ok')
