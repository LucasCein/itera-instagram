"""Publicidad conceptual «Abierto»: la puerta de un local con el cartel puesto y sin picaporte (quedan la marca y los agujeros).
  /opt/bpyenv/bin/python scripts/feed/puerta.py [--w 1080 --h 1350 --samples 96 --out archivo.png]"""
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
ap.add_argument('--cerca', action='store_true', help='solo el herraje sin picaporte, para la historia del 8/1/2027')
ap.add_argument('--out', default=os.path.join(ROOT, 'public/estudio/feed/puerta.png'))
a = ap.parse_args()
rng = random.Random(5)
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)
setup_render(sc, a.w, a.h, a.samples)
cielo_color(sc, '#A9C8EA', 0.55)

pared = yeso('pared', '#E58E6B', escala=55, bump=0.18)
verde = noise_rough(principled('verde', '#1F4A42', rough=0.32, coat=0.35), 0.32, 0.12, 30, bump=0.02)
claro = noise_rough(principled('marca', '#6FA396', rough=0.6), 0.6, 0.1, 50)
marco_m = noise_rough(principled('marco', '#F1E4CE', rough=0.5, coat=0.1), 0.5, 0.12, 40, bump=0.03)
negro = principled('negro', '#0B0A0C', rough=0.9)
bronce = metal('bronce', '#C69A4A', 0.24)
piedra = noise_rough(principled('piedra', '#CDBFAE', rough=0.8), 0.8, 0.15, 30, bump=0.2)

# Pared con hueco (cuatro cajas) y zócalo
PW, PH = 1.06, 2.32
Y = 0.0
box(sc, 'pi', (4, .4, 6), (-PW / 2 - .09 - 2, .2, 3), pared)
box(sc, 'pd', (4, .4, 6), (PW / 2 + .09 + 2, .2, 3), pared)
box(sc, 'pa', (PW + .18, .4, 4), (0, .2, PH + .09 + 2), pared)
zoc = yeso('zocalo', '#B95F43', escala=60, bump=0.2)
for sx in (-1, 1):
    box(sc, 'zo', (4, .05, .42), (sx * (PW / 2 + .13 + 2), -.02, .21), zoc, bevel=.012)
# Marco
for sx in (-1, 1):
    box(sc, 'ma', (.11, .2, PH + .06), (sx * (PW / 2 + .05), .06, PH / 2), marco_m, bevel=.012)
box(sc, 'mt', (PW + .3, .24, .13), (0, .05, PH + .065), marco_m, bevel=.014)
box(sc, 'umbral', (PW + .5, .62, .12), (0, -.13, -.02), piedra, bevel=.02)
vereda = noise_rough(principled('vereda', '#B9ADA0', rough=0.75), 0.75, 0.2, 14, bump=0.12)
for i in range(-6, 7):
    for j in range(-2, 5):
        box(sc, 'bal', (.585, .585, .1), (i * .6 + .1, -.72 - j * .6, -.13), vereda, bevel=.01)

# Hoja: bastidor, panel inferior con moldura y vidrio arriba
D = .12
for sx in (-1, 1):
    box(sc, 'larg', (.17, .06, PH), (sx * (PW / 2 - .085), D, PH / 2), verde, bevel=.006)
for z, h in ((.14, .28), (.93, .16), (PH - .09, .18)):
    box(sc, 'trav', (PW - .3, .06, h), (0, D, z), verde, bevel=.006)
box(sc, 'panel', (PW - .3, .03, .6), (0, D + .01, .57), verde)
box(sc, 'panel2', (PW - .48, .045, .42), (0, D - .002, .57), verde, bevel=.018)
box(sc, 'vidrio', (PW - .32, .012, PH - 1.18), (0, D + .01, 1.01 + (PH - 1.18) / 2), vidrio('v', '#E9F3F2', 0.015))
# Interior: local cálido, con estantes y cosas de verdad fuera de foco
cal = principled('int', '#E9C48F', rough=.9)
box(sc, 'fondo', (3.6, .05, 3), (0, 2.6, 1.5), cal)
box(sc, 'piso', (3.6, 2.4, .05), (0, 1.5, -.03), madera('pisoi', '#8A5E3C', '#5E3E28'))
est = madera('est', '#8C5E3A', '#6A4429')
cols = ['#C4402C', '#F0B23C', '#2C7A6B', '#F3E6CF', '#663ADA', '#D98B5F', '#7FA7C9']
for z in (.85, 1.25, 1.65, 2.05):
    box(sc, 'rep', (2.4, .3, .035), (0, 2.35, z), est, bevel=.004)
    x = -1.1
    while x < 1.1:
        w, h = rng.uniform(.07, .15), rng.uniform(.14, .29)
        mt = noise_rough(principled('p', rng.choice(cols), rough=.4, coat=.2), .4, .1, 20)
        if rng.random() < .5:
            box(sc, 'cj', (w, .14, h), (x + w / 2, 2.33, z + .02 + h / 2), mt, bevel=.006)
        else:
            cyl('fr', w / 2, h, (x + w / 2, 2.33, z + .02 + h / 2), mt, verts=32, bevel=.012)
        x += w + rng.uniform(.01, .05)
box(sc, 'most', (1.7, .5, .9), (.15, 1.55, .45), madera('most', '#A8744A', '#7F5433'), bevel=.02)
for x in (-.55, .1, .75):
    practica(sc, 'int', (x, 1.4, 2.6), (x, 1.9, .9), energy=70, color='#FFC98A', angulo=110, radio=.12)

# Lo que falta: marca del herraje, cuatro agujeros y el cuadradillo
MX, MZ = PW / 2 - .085, 1.0
mk = rounded_rect_curve('marca', .084, .33, .036, extrude=.0008, mat=claro)
link(sc, mk).location = (MX, D - .0312, MZ)
mk.rotation_euler = (math.radians(90), 0, 0)
for dz in (-.138, .138):
    cyl('ag', .0078, .01, (MX, D - .029, MZ + dz), negro, verts=24, rot=(math.radians(90), 0, 0))
cyl('eje', .019, .02, (MX, D - .024, MZ + .035), negro, verts=40, rot=(math.radians(90), 0, 0))
cyl('ojo', .0095, .02, (MX, D - .024, MZ - .05), negro, verts=30, rot=(math.radians(90), 0, 0))
box(sc, 'ojo2', (.009, .012, .032), (MX, D - .026, MZ - .068), negro)
# Bisagras del otro lado: la puerta es de verdad
for z in (.32, 1.95):
    cyl('bis', .012, .1, (-PW / 2 + .004, D - .035, z), bronce, verts=24, bevel=.002)

# Cartel ABIERTO colgado de un hilo
F = os.path.join(ROOT, 'public/fonts')
CZ = 1.56
cart = rounded_rect_curve('cartel', .56, .235, .03, extrude=.007, bevel=.003, mat=noise_rough(principled('cart', '#FBF2DF', rough=.45, coat=.2), .45, .1, 60))
borde = rounded_rect_curve('cartel2', .525, .2, .02, extrude=.001, mat=principled('rojo', '#C5331F', rough=.5))
adent = rounded_rect_curve('cartel3', .508, .183, .014, extrude=.0012, mat=principled('cr', '#FBF2DF', rough=.5))
RL = math.radians(-2.2)
for ob, dy in ((cart, 0), (borde, -.0105), (adent, -.0118)):
    link(sc, ob).location = (0, D - .058 + dy, CZ)
    ob.rotation_euler = (math.radians(90), RL, 0)
fuente = '/tmp/anton.ttf'
if not os.path.exists(fuente):
    raise SystemExit('Falta /tmp/anton.ttf: python3 -c "from fontTools.ttLib import TTFont as T;f=T(\'public/fonts/anton.woff2\');f.flavor=None;f.save(\'/tmp/anton.ttf\')"')
tx = text_obj('abierto', 'ABIERTO', .2, .002, principled('rojo2', '#C5331F', rough=.45), font=fuente)
link(sc, tx).location = (0, D - .0715, CZ - .004)
tx.rotation_euler = (math.radians(90), RL, 0)
hilo = principled('hilo', '#E8DCC4', rough=.9)
tubo(sc, 'h1', [(-.2, D - .058, CZ + .12), (0, D - .045, CZ + .33)], .0028, hilo)
tubo(sc, 'h2', [(.2, D - .058, CZ + .105), (0, D - .045, CZ + .33)], .0028, hilo)
cyl('ven', .017, .012, (0, D - .012, CZ + .33), bronce, verts=32, rot=(math.radians(90), 0, 0), bevel=.003)

# Felpudo, macetas y farol
fel = tela('fel', '#8A6B45', 180)
box(sc, 'felp', (.82, .42, .025), (.02, -.24, .052), noise_rough(fel, .95, .04, 420, bump=.8), bevel=.008)
hojas = [noise_rough(principled('h%d' % i, c, rough=.45, coat=.1), .45, .1, 30) for i, c in enumerate(('#3F7A3E', '#5C9A48', '#2F6236'))]
terra = noise_rough(principled('terra', '#B4583A', rough=.75), .75, .12, 40, bump=.08)


def planta(x, y, r, alto, n, tipo):
    bpy.ops.mesh.primitive_cone_add(radius1=r * .74, radius2=r, depth=r * 1.7, vertices=64, location=(x, y, r * .85 - .08))
    o = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(terra)
    cyl('bordem', r * 1.08, r * .28, (x, y, r * 1.6 - .08), terra, bevel=.012)
    cyl('tierra', r * .98, .02, (x, y, r * 1.72 - .08), principled('t', '#2B1D14', rough=1))
    base = Vector((x, y, r * 1.7 - .08))
    V, Fc = [[], [], []], [[], [], []]
    for _ in range(n):
        an, inc = rng.uniform(0, 6.283), rng.uniform(.12, 1.05)
        L, w = alto * rng.uniform(.55, 1.05), (.022 if tipo else .05) * rng.uniform(.8, 1.3)
        d = Vector((math.cos(an), math.sin(an), 0))
        lado = Vector((-d.y, d.x, 0))
        k = rng.randrange(3)
        i0 = len(V[k])
        for s in range(9):
            u = s / 8
            c = base + d * (L * math.sin(inc) * u * (1 + .25 * u)) + Vector((0, 0, L * math.cos(inc) * u - .42 * L * inc * u * u))
            ww = w * math.sin(math.pi * min(1, .12 + u * .88)) ** .8
            V[k] += [tuple(c - lado * ww), tuple(c + Vector((0, 0, -ww * .35))), tuple(c + lado * ww)]
        for s in range(8):
            j = i0 + s * 3
            Fc[k] += [(j, j + 1, j + 4, j + 3), (j + 1, j + 2, j + 5, j + 4)]
    for k in range(3):
        me = bpy.data.meshes.new('pl')
        me.from_pydata(V[k], [], Fc[k])
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(hojas[k])
        link(sc, bpy.data.objects.new('pl', me))


planta(-.93, -.3, .2, .95, 70, 0)
planta(.96, -.26, .17, .62, 110, 1)
planta(1.32, -.42, .12, .4, 60, 1)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.075, location=(.86, -.16, 1.98))
g = bpy.context.active_object
bpy.ops.object.shade_smooth()
g.data.materials.append(principled('globo', '#FFF3DC', rough=.4, emit='#FFE2B0', emit_str=1.2))
cyl('far', .05, .03, (.86, -.02, 1.98), bronce, rot=(math.radians(90), 0, 0), bevel=.004)
tubo(sc, 'brazo', [(.86, 0, 1.98), (.86, -.1, 1.98)], .012, bronce)

# Sol de costado con sombra de árbol
sol = bpy.data.lights.new('sol', 'SUN')
sol.energy, sol.angle, sol.color = 4.2, math.radians(1.1), srgb('#FFE6BE')[:3]
so = link(sc, bpy.data.objects.new('sol', sol))
so.rotation_euler = (math.radians(56), 0, math.radians(-33))
dirs = so.matrix_world  # noqa: F841
area(sc, 'rell', 4, 90, '#FFF2E2', (1.5, -5, 3), (0, 0, 1.2))
from mathutils import Euler  # noqa: E402
hacia = Euler(so.rotation_euler).to_matrix() @ Vector((0, 0, 1))
v, f = [], []
for _ in range(260):
    c = Vector((-1.15 + rng.gauss(0, .55), 0, 2.75 + rng.gauss(0, .4))) + hacia * 3.2
    an = rng.uniform(0, 6.283)
    p = Vector((math.cos(an), rng.uniform(-.4, .4), math.sin(an))).normalized()
    q = p.cross(hacia).normalized()
    L = rng.uniform(.05, .1)
    i = len(v)
    v += [tuple(c - p * L), tuple(c + q * L * .36), tuple(c + p * L), tuple(c - q * L * .36)]
    f.append((i, i + 1, i + 2, i + 3))
me = bpy.data.meshes.new('arbol')
me.from_pydata(v, [], f)
link(sc, bpy.data.objects.new('arbol', me)).visible_camera = False

cam, cd = camara(sc, 62)
encuadrar(cam, (.42, -6.3, 1.45), (.06, 0, 1.6), fstop=4, foco=(.2, D, 1.2))
if a.cerca:
    encuadrar(cam, (.62, -2.1, 1.22), (MX - .12, 0, 1.1), fstop=2.8, foco=(MX, D, 1.0))
sc.view_settings.exposure = 0.12
sc.render.filepath = os.path.abspath(a.out)
bpy.ops.render.render(write_still=True)
