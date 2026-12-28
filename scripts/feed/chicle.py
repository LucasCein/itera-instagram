"""Un paquete de diez tiras de chicles sin marca, con su código de barras, para «El chicle que estrenó todas las cajas» (carrusel del 11/1/2027).
  /opt/bpyenv/bin/python scripts/feed/chicle.py [--w 1400 --h 1100 --samples 64 --out archivo.png]      fondo transparente"""
import argparse
import os
import random
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'estudio'))
from itera3d import *  # noqa: E402,F401,F403
from fontTools.ttLib import TTFont  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=1400)
ap.add_argument('--h', type=int, default=1100)
ap.add_argument('--samples', type=int, default=64)
ap.add_argument('--out', default=os.path.join(ROOT, 'public/estudio/feed/chicle.png'))
a = ap.parse_args()
rng = random.Random(4)
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)
setup_render(sc, a.w, a.h, a.samples, look='AgX - Medium High Contrast')
sc.render.film_transparent = True
sc.render.image_settings.color_mode = 'RGBA'
cielo_color(sc, '#FFF6E0', 0.32)
t = TTFont(os.path.join(ROOT, 'public/fonts/bowlbyone.woff2')); t.flavor = None; t.save('/tmp/bowlby.ttf')

# Envoltorio: código UPC-A de muestra (0 12345 67890 5), el que se usa en los ejemplos
IZQ = '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split()
COD = '012345678905'
BITS = '101' + ''.join(IZQ[int(c)] for c in COD[:6]) + '01010' + ''.join(''.join('10'[int(b)] for b in IZQ[int(c)]) for c in COD[6:]) + '101'


def etiqueta(ruta, w, h, texto, codigo):
    im = Image.new('RGB', (w, h), '#FFC814')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w, h * .10), fill='#D9301F'); d.rectangle((0, h * .90, w, h), fill='#D9301F')
    f = ImageFont.truetype('/tmp/bowlby.ttf', int(h * (.275 if codigo else .40)))
    d.text((w * (.345 if codigo else .5), h * .50), texto, font=f, fill='#D9301F', anchor='mm')
    if codigo:
        m = w * .25 / 95
        x0 = w * .70
        d.rectangle((x0 - 9 * m, h * .16, x0 + 104 * m, h * .84), fill='#FFFDF4')
        for i, b in enumerate(BITS):
            if b == '1':
                d.rectangle((x0 + i * m, h * .21, x0 + (i + 1) * m - 1, h * .79), fill='#14100C')
    im.save(ruta)


etiqueta('/tmp/chicle_a.png', 2200, 600, 'CHICLES', False)
etiqueta('/tmp/chicle_b.png', 2200, 1000, 'CHICLES', True)
papel = noise_rough(principled('papel', '#FFC814', rough=.42, coat=.35), .42, .12, 60, bump=.03)
rojo = noise_rough(principled('rojo', '#D9301F', rough=.42, coat=.35), .42, .12, 60, bump=.03)
foil = principled('foil', '#D9DBE0', rough=.22, metal=1.0)
nt = foil.node_tree
wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 9; wv.inputs['Distortion'].default_value = 1.5
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .05
nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], nt.nodes['Principled BSDF'].inputs['Normal'])
goma = noise_rough(principled('goma', '#E9DDC4', rough=.7), .7, .1, 80, bump=.1)
mat_a, _ = image_mat('ma', '/tmp/chicle_a.png', rough=.4)
mat_b, _ = image_mat('mb', '/tmp/chicle_b.png', rough=.4)


def paquete(L, W, H, loc, rz=0.0, rx=0.0, arriba=None):
    """Tira de chicles: papel, puntas de aluminio plisado y la etiqueta impresa arriba y al frente."""
    e = link(sc, bpy.data.objects.new('tira', None))
    p = [box(sc, 'papel', (L, W, H), (0, 0, 0), papel, bevel=.05)]
    for s in (-1, 1):
        p.append(box(sc, 'foil', (.22, W * .955, H * .93), (s * (L / 2 + .06), 0, 0), foil, bevel=.05))
    p.append(plano_foto('et', arriba or mat_a, L * .985, W * .93, (0, 0, H / 2 + .004), (0, 0, 0)))
    p.append(plano_foto('ef', mat_a, L * .985, H * .90, (0, -W / 2 - .004, 0), (math.radians(90), 0, 0)))
    for o in p:
        o.parent = e
    e.location, e.rotation_euler = loc, (rx, 0, rz)
    return e


# Diez tiras: cinco pisos de a dos, con una faja que las une
L, W, H = 7.4, 1.95, .80
grupo = link(sc, bpy.data.objects.new('grupo', None))
for i in range(5):
    for j in range(2):
        paquete(L, W, H, (rng.uniform(-.04, .04), j * 2.0 - 1, i * .83 + .42), rng.uniform(-.006, .006)).parent = grupo
tapa = plano_foto('faja', mat_b, 6.6, 3.0, (0, 0, 4.185), (0, 0, 0)); tapa.parent = grupo
faja = noise_rough(principled('faja', '#FFFDF4', rough=.4, coat=.3), .4, .1, 50)
for s in (-1, 1):
    o = box(sc, 'fj', (1.5, .02, 4.08), (0, s * 1.995, 2.05), rojo); o.parent = grupo
grupo.rotation_euler = (0, 0, math.radians(24))
# Una tira suelta adelante y dos chicles asomados
sue = paquete(L, W, H, (-1.1, -4.3, .42), math.radians(-12))
for k, (dx, dy, r) in enumerate(((1.25, .28, .05), (.8, -.30, -.04))):
    for nm, sz, mt, off in (('pap', (6.4, .82, .13), foil, 0), ('gom', (6.9, .74, .09), goma, .12)):
        o = box(sc, nm, sz, (dx + off + .3, dy, -.10 + k * .16), mt, bevel=.02); o.parent = sue; o.rotation_euler = (0, 0, r)

area(sc, 'key', 5, 430, '#FFF1DC', (-7, -7, 11), (0, -1, 1), sy=3, spread=100)
area(sc, 'rim', 3, 420, '#FFFFFF', (8, 7, 8), (0, 0, 2), sy=5, spread=80)
area(sc, 'fill', 7, 90, '#FFE9C4', (7, -10, 4), (0, -1, 1))
bpy.ops.mesh.primitive_plane_add(size=60); piso = bpy.context.active_object; piso.is_shadow_catcher = True
cam, _ = camara(sc, 60)
encuadrar(cam, (-3.4, -21, 14.5), (-.1, -1.35, 1.35), lens=62, fstop=11)
sc.render.filepath = a.out
bpy.ops.render.render(write_still=True)
print(a.out)
