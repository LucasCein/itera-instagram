"""Maqueta «Domingo, 22:40»: una cabaña junto al lago que crece de la pantalla de un celular apoyado en la cama. Historia del 10/1/2027.
  /opt/bpyenv/bin/python scripts/feed/cabana.py [--w 1080 --h 1920 --samples 96 --out archivo.png]
Los árboles, los troncos, el muelle y el pasto sirven para otras maquetas; el encuadre y la escena, no: cada pieza tiene los suyos."""
import argparse
import os
import random
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'estudio'))
from itera3d import *  # noqa: E402,F401,F403
from mathutils import noise  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=1080)
ap.add_argument('--h', type=int, default=1920)
ap.add_argument('--samples', type=int, default=40)
ap.add_argument('--out', default=os.path.join(ROOT, 'public/estudio/feed/cabana.png'))
a = ap.parse_args()
rng = random.Random(8)
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)
setup_render(sc, a.w, a.h, a.samples, look='AgX - Medium High Contrast')
cielo_color(sc, '#33437C', 0.16)
PI = math.pi


def malla(nombre, vs, fs, mat, suave=False):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [suave] * len(fs))
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


# ---------- El celular, con la página del alojamiento prendida ----------
CW, CL = 3.7, 7.7
tex = '/tmp/cabana_pantalla.png'
TW, TH = 1110, 2310
im = Image.new('RGB', (TW, TH), '#F6EBD8')
d = ImageDraw.Draw(im)
from fontTools.ttLib import TTFont  # noqa: E402
for src, dst in (('dmsans.woff2', '/tmp/dmsans.ttf'), ('ebgaramond-700-normal.woff2', '/tmp/garamond.ttf')):
    t = TTFont(os.path.join(ROOT, 'public/fonts', src)); t.flavor = None; t.save(dst)


def fuente(p, s, peso=None):
    f = ImageFont.truetype(p, s)
    if peso:
        try:
            f.set_variation_by_axes([14, peso][-len(f.get_variation_axes()):])
        except Exception:
            pass
    return f


d.text((90, 120), 'Cabaña del lago', font=fuente('/tmp/garamond.ttf', 118), fill='#26332C')
d.rectangle((0, 330, TW, 1500), fill='#8FB4B0')
d.text((90, 1570), '5, 6 y 7 de febrero', font=fuente('/tmp/dmsans.ttf', 76, 700), fill='#26332C')
d.text((90, 1690), '2 noches, 4 personas', font=fuente('/tmp/dmsans.ttf', 56, 500), fill='#5E6B62')
d.text((90, 1820), 'Está libre.', font=fuente('/tmp/garamond.ttf', 150), fill='#C8452B')   # texto, no un botón: en una historia la gente lo tocaría
im.save(tex)
cel = bpy.data.objects.new('celular', None)
link(sc, cel)
cuerpo = rounded_rect_curve('cuerpo', CW, CL, .52, extrude=.13, bevel=.05, mat=metal('marco', '#23242B', .28))
link(sc, cuerpo); cuerpo.location = (0, 0, -.2)
m, _, em = pantalla_secuencia('pantalla', tex, CW - .16, CL - .16)
em.inputs['Strength'].default_value = .8
pan = link(sc, rounded_rect_curve('pantalla', CW - .16, CL - .16, .45, mat=m))
pan.location = (0, 0, .0)
Y0 = CL / 2 - (330 + 1500) / 2 / TH * CL   # centro del lugar de la foto

# ---------- Terreno: una isla con orilla irregular, que sale del lugar de la foto ----------
AN, PR = 1.74, 1.86


def orilla(ang):
    return 1 + .10 * noise.noise((math.cos(ang) * 1.6, math.sin(ang) * 1.6, 3.1)) + .04 * noise.noise((math.cos(ang) * 6, math.sin(ang) * 6, 1))


def alto(x, y):
    r = math.hypot(x / AN, y / PR)
    lago = clamp((-(y + .62) - .10 * math.sin(x * 2.1 + .6)) / .28)
    base = .20 + .07 * noise.noise((x * 1.3, y * 1.3, 0)) + .025 * noise.noise((x * 5, y * 5, 2))
    base += .22 * smooth((y - .5) / 1.1)
    return lerp(base, -.02, smooth(lago)) * (1 - smooth((r - .86) / .16)) - .01


N, R = 150, 60
vs = [(0, 0, alto(0, 0))]
for i in range(1, R + 1):
    for k in range(N):
        g = 2 * PI * k / N
        q = i / R * orilla(g)
        x, y = AN * q * math.cos(g), PR * q * math.sin(g)
        vs.append((x, y, alto(x, y) if i < R else -.03))
fs = [(0, 1 + k, 1 + (k + 1) % N) for k in range(N)]
fs += [(1 + (i - 1) * N + k, 1 + i * N + k, 1 + i * N + (k + 1) % N, 1 + (i - 1) * N + (k + 1) % N) for i in range(1, R) for k in range(N)]
tierra = noise_rough(principled('tierra', '#3E4A27', rough=.95), .95, .1, 25, bump=.5)
isla = malla('isla', vs, fs, tierra, True)
agua = noise_rough(principled('agua', '#0E3A44', rough=.06, coat=1), .06, .05, 7, bump=.05)
va = [(0, -.9, .075)] + [(AN * .93 * orilla(2 * PI * k / N) * math.cos(2 * PI * k / N), min(-.35, PR * .93 * orilla(2 * PI * k / N) * math.sin(2 * PI * k / N)), .075) for k in range(N)]
malla('agua', va, [(0, 1 + k, 1 + (k + 1) % N) for k in range(N)], agua, True)

# Pasto: miles de briznas, más secas cerca de la orilla
for j, (col, n) in enumerate((('#6F8A3A', 9000), ('#93A24B', 5200), ('#C2B061', 2200))):
    vs, fs = [], []
    while len(fs) < n:
        g, q = rng.uniform(0, 2 * PI), math.sqrt(rng.random()) * .93
        x, y = AN * q * math.cos(g), PR * q * math.sin(g)
        z = alto(x, y)
        if z < .11 or (abs(x - CX) < .74 and abs(y - CY) < .6 if (CX := .12) and (CY := .42) else False):
            continue
        if abs(x - (.02 - .25 * math.sin((y + .6) * 3))) < .085 and -.62 < y < -.05:
            continue
        h, w, r = rng.uniform(.03, .085), .0055, rng.uniform(0, PI)
        i = len(vs)
        dx, dy = rng.uniform(-.03, .03), rng.uniform(-.03, .03)
        vs += [(x - w * math.cos(r), y - w * math.sin(r), z - .01), (x + w * math.cos(r), y + w * math.sin(r), z - .01), (x + dx, y + dy, z + h)]
        fs.append((i, i + 1, i + 2))
    malla(f'pasto{j}', vs, fs, principled(f'pasto{j}', col, rough=.8))

# Piedras de la orilla y del camino
piedra = noise_rough(principled('piedra', '#8D8B84', rough=.85), .85, .2, 18, bump=.4)
piedra2 = noise_rough(principled('piedra2', '#6B6E70', rough=.85), .85, .2, 18, bump=.4)


def roca(x, y, r, z=None, chato=.62):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r)
    o = bpy.context.active_object
    s = rng.uniform(0, 90)
    for v in o.data.vertices:
        v.co *= 1 + .38 * noise.noise(v.co / r * .9 + Vector((s, s, s)))
        v.co.z *= chato
    o.location = (x, y, alto(x, y) if z is None else z)
    o.rotation_euler = (0, 0, rng.uniform(0, 6))
    bpy.ops.object.shade_smooth()
    o.data.materials.append(rng.choice([piedra, piedra2]))


for k in range(46):
    x = rng.uniform(-1.5, 1.5)
    roca(x, -.66 - .10 * math.sin(x * 2.1 + .6) + rng.uniform(-.09, .07), rng.choice([.03, .04, .05, .075, .11]), z=.08)
for k in range(8):
    y = -.56 + k * .075
    roca(.02 - .25 * math.sin((y + .6) * 3) + rng.uniform(-.02, .02), y, .043, chato=.22)

# ---------- Cabaña de troncos ----------
CX, CY = .12, .42
Z0 = .26
tronco = madera('tronco', '#A9713F', '#6B4022', escala=9, rough=.6)
tronco2 = madera('tronco2', '#96602F', '#5A351B', escala=11, rough=.6)
corte = principled('corte', '#D8A970', rough=.7)
teja = [noise_rough(principled(f'teja{i}', c, rough=.8), .8, .15, 40, bump=.2) for i, c in enumerate(('#7C3B2A', '#8D4630', '#6B3225', '#99523A'))]
BX, BY = .56, .40       # medio ancho y medio fondo
LR = .034
box(sc, 'platea', (BX * 2 + .1, BY * 2 + .5, .2), (CX, CY - .17, Z0 - .10), madera('deck', '#8A5F3C', '#5B3C25', 14), bevel=.008)
NZ = 9


def leno(p, q, r, mat):
    p, q = Vector(p), Vector(q)
    o = cyl('leno', r, (q - p).length, (p + q) / 2, mat, verts=18, bevel=.006)
    o.rotation_euler = (q - p).to_track_quat('Z', 'Y').to_euler()
    return o


VEN = [(-.30, .11), (.32, .11)]          # ventanas del frente (x, medio ancho)
for i in range(NZ):
    z = Z0 + LR + i * LR * 1.86
    mt = tronco if i % 2 else tronco2
    alto_v = 3 <= i <= 6
    cortes = [(-BX - .06, BX + .06)]
    huecos = [(-.02, .085)] if i < 7 else []
    if alto_v:
        huecos += VEN
    for cx, w in sorted(huecos):
        p, q = cortes.pop()
        cortes += [(p, cx - w), (cx + w, q)]
    for p, q in cortes:
        leno((CX + p, CY - BY, z), (CX + q, CY - BY, z), LR, mt)
    leno((CX - BX - .06, CY + BY, z), (CX + BX + .06, CY + BY, z), LR, mt)
    for s in (-1, 1):
        zz = z + LR * .93
        leno((CX + s * BX, CY - BY - .06, zz), (CX + s * BX, CY + BY + .06, zz), LR, mt)
ZP = Z0 + NZ * LR * 1.86 + LR
HT = .36
# Hastiales: tablas verticales recortadas por la pendiente (cumbrera a lo largo de X)
tabla = madera('tabla', '#9C6A3E', '#66421F', escala=16, rough=.6)
for s in (-1, 1):
    n = 16
    for k in range(n):
        y = -BY + (k + .5) * 2 * BY / n
        h = HT * (1 - abs(y) / (BY + .02))
        box(sc, 'hast', (.03, 2 * BY / n * .94, h), (CX + s * BX, CY + y, ZP + h / 2), tabla, bevel=.003)
# Techo de tejuelas
al, L = math.atan2(HT, BY), math.hypot(HT, BY) + .17
for s in (-1, 1):
    box(sc, 'chapa', (BX * 2 + .30, L, .018), (CX, CY + s * (L / 2 * math.cos(al)), ZP + HT + .02 - L / 2 * math.sin(al)), tabla).rotation_euler = (-s * al, 0, 0)
    filas = 11
    for f in range(filas):
        t = (f + .5) / filas * L
        x = -BX - .16 + (f % 2) * .02
        while x < BX + .13:
            w = rng.uniform(.045, .075)
            o = box(sc, 'teja', (w * .95, L / filas * 1.35, .013), (CX + x + w / 2, CY + s * t * math.cos(al), ZP + HT + .042 - t * math.sin(al) + rng.uniform(0, .004)), rng.choice(teja), bevel=.002, seg=1)
            o.rotation_euler = (-s * (al - .07), 0, rng.uniform(-.02, .02))
            x += w
leno((CX - BX - .17, CY, ZP + HT + .05), (CX + BX + .17, CY, ZP + HT + .05), .026, tronco2)
# Chimenea de piedra
for k in range(74):
    g, z = rng.uniform(0, 4), rng.uniform(ZP - .02, ZP + HT + .26)
    lado, t = int(g), rng.uniform(-.075, .075)
    px, py = [(t, -.075), (.075, t), (t, .075), (-.075, t)][lado]
    roca(CX + .36 + px, CY + .13 + py, rng.uniform(.028, .042), z=z, chato=.75)
box(sc, 'chim', (.14, .14, .62), (CX + .36, CY + .13, ZP + .28), piedra2)
box(sc, 'tapa', (.23, .23, .03), (CX + .36, CY + .13, ZP + HT + .30), piedra, bevel=.008)
# Ventanas: una sola prendida
luz_v = principled('prendida', '#FFC56E', rough=.5, emit='#FFAE4A', emit_str=14)
osc = principled('apagada', '#0B1420', rough=.04, coat=1)
marco = principled('marcov', '#EFE3CB', rough=.55)
zc, hv = Z0 + LR * 1.86 * 4.95 + LR * .5, .125
for (cx, w), mt in zip(VEN, (luz_v, osc)):
    y = CY - BY
    box(sc, 'vid', (w * 2, .012, hv * 2), (CX + cx, y + .012, zc), mt)
    for sx in (-1, 0, 1):
        box(sc, 'mv', (.02 if sx else .011, .05, hv * 2 + .03), (CX + cx + sx * w, y - .008, zc), marco, bevel=.003)
    for sz in (-1, 0, 1):
        box(sc, 'mh', (w * 2 + .03, .05 if sz else .03, .02 if sz else .011), (CX + cx, y - .008, zc + sz * hv), marco, bevel=.003)
for sx in (-1, 1):  # cortinas corridas a los costados
    box(sc, 'cort', (.045, .006, hv * 1.9), (CX - .30 + sx * .08, CY - BY + .004, zc), principled('cort', '#D7653E', rough=.9, emit='#C24A1E', emit_str=1.6))
pu = noise_rough(principled('puerta', '#2D5B50', rough=.45, coat=.3), .45, .1, 30)
box(sc, 'pu', (.17, .03, .42), (CX - .02, CY - BY - .005, Z0 + .21), pu, bevel=.005)
for z in (.12, .30):
    box(sc, 'pp', (.11, .02, .12), (CX - .02, CY - BY - .016, Z0 + z), pu, bevel=.012)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.011, location=(CX + .04, CY - BY - .035, Z0 + .2))
bpy.context.active_object.data.materials.append(metal('perilla', '#E0B65A', .2))
# Galería: postes, techito y baranda
yg = CY - BY - .33
for x in (-BX, -.19, .16, BX):
    leno((CX + x, yg, Z0), (CX + x, yg, Z0 + .49), .017, tronco)
for x0, x1 in ((-BX, -.19), (.16, BX)):
    for z in (.10, .19):
        leno((CX + x0, yg, Z0 + z), (CX + x1, yg, Z0 + z), .010, tronco2)
    for k in range(1, 7):
        x = lerp(x0, x1, k / 7)
        leno((CX + x, yg, Z0), (CX + x, yg, Z0 + .19), .007, tronco2)
leno((CX - BX - .1, yg, Z0 + .495), (CX + BX + .1, yg, Z0 + .495), .018, tronco)
gal = math.atan2(.10, .36)
for f in range(5):
    x = -BX - .13 + (f % 2) * .02
    while x < BX + .1:
        w = rng.uniform(.045, .075)
        o = box(sc, 'tg', (w * .95, .115, .012), (CX + x + w / 2, yg - .05 + f * .082, Z0 + .52 + f * .020), rng.choice(teja), bevel=.002, seg=1)
        o.rotation_euler = (gal - .06, 0, 0)
        x += w
for k, z in enumerate((.05, 0)):
    box(sc, 'esc', (.24, .07, .05), (CX - .02, yg - .06 - k * .07, Z0 - .05 - k * .05 + .02), tabla, bevel=.004)
# Banco y leña
box(sc, 'banco', (.22, .07, .016), (CX + .36, CY - BY - .10, Z0 + .09), tabla, bevel=.003)
for sx in (-1, 1):
    box(sc, 'pata', (.016, .06, .09), (CX + .36 + sx * .09, CY - BY - .10, Z0 + .045), tabla)
for f in range(4):
    for k in range(6 - f):
        leno((CX - BX - .24 + 0, CY - .18 + k * .062 + f * .031, Z0 - .03 + f * .053), (CX - BX - .07, CY - .18 + k * .062 + f * .031, Z0 - .03 + f * .053), .028, tronco2).data.materials.append(corte)

# ---------- Muelle y bote ----------
mu = madera('muelle', '#A48261', '#6F5237', escala=12, rough=.75)
for k in range(17):
    o = box(sc, 'tm', (.27, .046, .016), (-.02 + rng.uniform(-.006, .006), -.60 - k * .052, .155), mu, bevel=.003)
    o.rotation_euler = (0, 0, rng.uniform(-.02, .02))
for y in (-.72, -1.05, -1.42):
    for sx in (-1, 1):
        leno((-.02 + sx * .125, y, -.02), (-.02 + sx * .125, y, .22), .015, tronco2)
nb, mb = 22, 9
vs = []
for i in range(nb + 1):
    u = i / nb * 2 - 1
    w = .088 * (1 - abs(u) ** 2.4)
    for j in range(mb):
        g = PI * j / (mb - 1)
        vs.append((-w * math.cos(g), u * .30, -.075 * math.sin(g) * (1 - .55 * abs(u) ** 3) + .055 * abs(u) ** 3))
fs = [(i * mb + j, i * mb + j + 1, (i + 1) * mb + j + 1, (i + 1) * mb + j) for i in range(nb) for j in range(mb - 1)]
bote = malla('bote', vs, fs, noise_rough(principled('bote', '#C8452B', rough=.4, coat=.4), .4, .1, 30), True)
md = bote.modifiers.new('s', 'SOLIDIFY'); md.thickness = .012; md.offset = 1
bote.location, bote.rotation_euler = (.42, -1.05, .145), (0, .04, -.5)
for t in (-.09, .09):
    o = box(sc, 'as', (.15, .04, .01), (.42 + t * math.sin(.5), -1.05 + t * math.cos(.5), .155), mu)
    o.rotation_euler = (0, 0, -.5)

# ---------- Pinos: ramas de agujas en capas, cada uno distinto ----------
hoja = [noise_rough(principled(f'pino{i}', c, rough=.75), .75, .2, 30) for i, c in enumerate(('#23482F', '#2E5A37', '#1C3B2B'))]


def pino(x, y, h):
    z = alto(x, y)
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=h * .021, radius2=.001, depth=h, location=(x, y, z + h * .47))
    bpy.context.active_object.data.materials.append(tronco2)
    vs, fs, capas = [], [], 21
    for c in range(capas):
        t = c / (capas - 1)
        zc_, rad = z + h * (.13 + .88 * t), h * .235 * (1 - t) ** .8 + .022
        n = int(lerp(17, 6, t))
        for k in range(n):
            g = 2 * PI * (k + rng.random() * .7) / n + c
            r = rad * rng.uniform(.78, 1.15)
            ca, sa = math.cos(g), math.sin(g)
            caida = r * rng.uniform(.34, .52)
            i = len(vs)
            an = r * .13 + .006
            vs += [(x, y, zc_), (x + ca * r, y + sa * r, zc_ - caida)]
            pts = 9
            for e in range(1, pts + 1):     # agujas a los dos lados de la rama
                u = e / (pts + 1)
                px, py, pz = x + ca * r * u, y + sa * r * u, zc_ - caida * u ** 1.4
                q = an * (1.25 - u * .7)
                j = len(vs)
                for s in (-1, 1):
                    vs += [(px - ca * r * .05, py - sa * r * .05, pz + .004), (px + ca * r * .05, py + sa * r * .05, pz), (px + ca * r * .13 - s * sa * q, py + sa * r * .13 + s * ca * q, pz - q * .45)]
                    fs.append((j, j + 1, j + 2)); j += 3
            vs.append((x - sa * .006, y + ca * .006, zc_))
            fs.append((i, i + 1, len(vs) - 1))
    malla('pino', vs, fs, rng.choice(hoja))


for x, y, h in ((-1.02, .30, 1.75), (-.66, 1.12, 2.15), (-1.18, .92, 1.45), (.10, 1.40, 1.95), (.82, 1.18, 2.35), (1.22, .55, 1.65), (1.32, 1.0, 1.35), (-.25, 1.5, 1.4), (1.42, .02, .85), (-1.38, -.12, .95)):
    pino(x, y, h)
for k in range(16):
    g = rng.uniform(0, 2 * PI)
    x, y = 1.45 * math.cos(g) * rng.uniform(.7, 1), 1.5 * math.sin(g)
    if y > .1 and abs(x - CX) > .75:
        pino(x, y, rng.uniform(.22, .4))
# Farol en el muelle
leno((.16, -.62, .1), (.16, -.62, .47), .011, metal('poste', '#22252A', .4))
bpy.ops.mesh.primitive_uv_sphere_add(radius=.032, location=(.16, -.62, .49))
bpy.context.active_object.data.materials.append(emisivo('farol', '#FFC67A', 14))

# Todo lo que salió del celular se mueve con él
for o in sc.objects:
    if o.parent is None and o not in (cel, cuerpo, pan):
        o.location.y += Y0
for o in list(sc.objects):
    if o.parent is None and o is not cel:
        o.parent = cel
cel.rotation_euler = (0, 0, math.radians(-17))

# ---------- La cama: acolchado tejido con pliegues ----------
n = 260
vs = []
for j in range(n + 1):
    for i in range(n + 1):
        x, y = (i / n - .5) * 26, (j / n - .5) * 26 + 3
        lejos = smooth((math.hypot(x * .95, y) - 3.6) / 3)
        z = .55 * lejos * (noise.noise((x * .28 + 4, y * .20, 0)) + .5 * noise.noise((x * .7, y * .45, 5))) + .05 * noise.noise((x, y, 9))
        vs.append((x, y, z - .40 - .12 * (1 - lejos)))
fs = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
lana = principled('lana', '#4A3A63', rough=.95)
nt = lana.node_tree
b = nt.nodes['Principled BSDF']
b.inputs['Sheen Weight'].default_value = .5
tc = nt.nodes.new('ShaderNodeTexCoord')
w1, w2 = nt.nodes.new('ShaderNodeTexWave'), nt.nodes.new('ShaderNodeTexWave')
w1.bands_direction, w2.bands_direction = 'X', 'DIAGONAL'
for w, s, di in ((w1, 1.9, 0), (w2, 7.5, 1.2)):
    w.inputs['Scale'].default_value = s; w.inputs['Distortion'].default_value = di
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .35
nt.links.new(w2.outputs['Fac'], mx.inputs[0]); nt.links.new(w1.outputs['Fac'], mx.inputs[2])
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .09
nt.links.new(mx.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
malla('cama', vs, fs, lana, True)

# ---------- Luz: la del celular, la ventana prendida y la luna que entra de costado ----------
area(sc, 'luna', 2.4, 760, '#9DB4FF', (-7.5, 4.5, 7.5), (0, 1.2, .5), sy=1.6, spread=60)
area(sc, 'contra', 2.4, 420, '#8FA9FF', (5.5, 8.5, 5), (0, 1.6, .8), sy=1.6, spread=60)[1].visible_glossy = False
area(sc, 'relleno', 5, 85, '#A9B2FF', (3, -7, 9), (0, 1, .3))
R = cel.rotation_euler.to_matrix()


def punto(p, energia, color, radio):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = energia; l.color = srgb(color)[:3]; l.shadow_soft_size = radio
    o = link(sc, bpy.data.objects.new('p', l)); o.location = R @ Vector((p[0], p[1] + Y0, p[2]))


punto((CX - .30, CY - BY - .14, zc), 16, '#FFA64A', .06)
punto((.16, -.62, .56), 5, '#FFC67A', .03)
cam, _ = camara(sc, 58)
encuadrar(cam, (-3.9, -11.6, 4.7), (.16, .98, 1.10), lens=66, fstop=1.6, foco=R @ Vector((CX - .2, CY - BY + Y0, .5)))
sc.render.filepath = a.out
bpy.ops.render.render(write_still=True)
print(a.out)
