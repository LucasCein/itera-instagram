"""Piezas de «Vendía zapatos que no tenía»: cámara compacta, caja de envío, chinche, depósito y pared, renderizadas para usarlas como fotos.
/opt/bpyenv/bin/python scripts/estudio/zappos_piezas.py [muestras] [pieza…] → public/estudio/zappos/*.png|jpg"""
import math
import os
import random
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from itera3d.base import aim, move_loose_objects, nueva_escena  # noqa: E402
from itera3d.geometria import box, cyl, text_obj  # noqa: E402
from itera3d.luces import area, cielo_color  # noqa: E402
from itera3d.materiales import noise_rough, principled  # noqa: E402

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SAL = os.path.join(RAIZ, 'public/estudio/zappos')
S = int(sys.argv[1]) if len(sys.argv) > 1 else 64
CUALES = sys.argv[2:] or ['camara', 'caja', 'chinche', 'deposito', 'pared']
FUENTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def salida(sc, cam, w, h, archivo, transp):
    sc.camera = cam
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = S
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.film_transparent = transp
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG' if transp else 'JPEG'
    sc.render.image_settings.color_mode = 'RGBA' if transp else 'RGB'
    sc.render.image_settings.quality = 92
    sc.render.filepath = os.path.join(SAL, archivo)
    move_loose_objects(sc)
    bpy.ops.render.render(write_still=True, scene=sc.name)
    print(archivo, flush=True)


def camara_en(sc, pos, obj, lens=70, orto=None):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(c)
    c.location = pos
    aim(c, obj)
    c.data.lens = lens
    if orto:
        c.data.type, c.data.ortho_scale = 'ORTHO', orto
    return c


def carton(nombre='carton', c='#B98A58'):
    return noise_rough(principled(nombre, c, .85), .82, .12, 60, .12)


def cilindro_y(nombre, r, h, x, y, z, mat, bevel=.01):
    return cyl(nombre, r, h, (x, y, z), mat, bevel=bevel, rot=(math.pi / 2, 0, 0))


def camara():
    sc = nueva_escena('camara')
    cielo_color(sc, '#DDE2EA', .55)
    plata = noise_rough(principled('plata', '#B9BBC0', .32, .85), .3, .1, 220)
    negro = noise_rough(principled('negro', '#17171A', .5), .5, .15, 90, .1)
    brillo = principled('brillo', '#0B0B0D', .12, coat=1.0)
    vid = principled('lente', '#0A1020', .03, coat=1.0)
    box(sc, 'cuerpo', (3.7, .95, 2.0), (0, 0, 0), plata, .2, 8)
    box(sc, 'grip', (.78, 1.06, 1.94), (-1.42, -.03, -.01), negro, .19, 8)
    box(sc, 'panel', (2.7, .06, .5), (.42, -.47, .66), brillo, .03, 4)
    box(sc, 'flash', (.8, .08, .34), (1.22, -.5, .67), principled('flash', '#F4F6F2', .2, transm=.35), .03, 4)
    for i in range(9):
        box(sc, f'fl{i}', (.012, .02, .30), (.88 + i * .085, -.545, .67), principled(f'flr{i}', '#C9CCC8', .3), 0)
    box(sc, 'visor', (.42, .08, .24), (.42, -.5, .69), vid, .03, 4)
    for i in range(2):
        cilindro_y(f'af{i}', .075, .06, -.10 - .24 * i, -.5, .68, vid)
    x, z = .28, -.24
    cilindro_y('aro0', .78, .16, x, -.52, z, plata, .03)
    cilindro_y('aro1', .67, .3, x, -.66, z, negro, .03)
    cilindro_y('aro2', .56, .26, x, -.84, z, plata, .03)
    cilindro_y('aro3', .47, .06, x, -.985, z, negro, .015)
    cilindro_y('lente', .31, .05, x, -1.0, z, vid, .02)
    cilindro_y('lente2', .17, .05, x, -1.012, z, principled('azul', '#20305E', .02, coat=1.0), .02)
    cyl('boton', .19, .14, (-1.38, 0, 1.05), plata, bevel=.03)
    cyl('dial', .26, .12, (1.25, 0, 1.03), negro, bevel=.03)
    cilindro_y('led', .05, .05, -1.02, -.5, .3, principled('led', '#B3201B', .2), .01)
    t = text_obj('t', '35 mm', .13, .004, principled('blanco', '#E8E8E8', .5), FUENTE)
    t.location, t.rotation_euler = (1.42, -.483, -.72), (math.pi / 2, 0, 0)
    area(sc, 'k', 3, 520, '#FFFFFF', (-3, -5, 5), (0, 0, 0))
    area(sc, 'r', 2, 260, '#DDE8FF', (4, -2, 3), (0, 0, 0))
    salida(sc, camara_en(sc, (-1.7, -9, 1.9), (0, 0, 0), 62), 1500, 1100, 'camara.png', True)


def caja():
    sc = nueva_escena('caja')
    cielo_color(sc, '#E6E2DA', .6)
    c = carton()
    cinta = principled('cinta', '#D8B98A', .22, coat=.6)
    box(sc, 'caja', (3.4, 2.1, 1.5), (0, 0, 0), c, .035, 3)
    box(sc, 'ranura', (3.3, .02, .01), (0, 0, .751), principled('ran', '#5A3C20', .9))
    box(sc, 'cinta', (3.43, .42, .008), (0, 0, .756), cinta)
    for s in (-1, 1):
        box(sc, f'cola{s}', (.008, .42, .5), (s * 1.707, 0, .51), cinta)
    pap = principled('papel', '#F6F2E8', .8)
    box(sc, 'etiqueta', (1.25, .008, .8), (-.55, -1.056, -.08), pap)
    tin = principled('tinta', '#1C1A1A', .7)
    for i, w in enumerate((.9, .72, .82)):
        box(sc, f'l{i}', (w, .006, .045), (-1.05 + w / 2, -1.062, .16 - i * .13), tin)
    random.seed(4)
    x = -1.05
    while x < -.08:
        w = random.choice((.012, .02, .034))
        box(sc, 'b', (w, .006, .2), (x, -1.062, -.31), tin)
        x += w + random.choice((.012, .02))
    t = text_obj('t', 'FRÁGIL', .3, .003, principled('rojo', '#B3271E', .8), FUENTE)
    t.location, t.rotation_euler = (.95, -1.054, -.12), (math.pi / 2, math.radians(-7), 0)
    area(sc, 'k', 3, 620, '#FFFFFF', (-4, -6, 6), (0, 0, 0))
    area(sc, 'r', 2, 200, '#FFE9CC', (5, -2, 3), (0, 0, 0))
    salida(sc, camara_en(sc, (3.4, -8, 4.6), (0, 0, -.05), 58), 1400, 1100, 'caja.png', True)


def chinche():
    sc = nueva_escena('chinche')
    cielo_color(sc, '#E6E6EA', .7)
    r = principled('r', '#C9261C', .22, coat=.8)
    cyl('a', .55, .16, (0, 0, .2), r, bevel=.05)
    cyl('b', .30, .75, (0, 0, .6), r, bevel=.04)
    cyl('c', .50, .20, (0, 0, 1.05), r, bevel=.08)
    area(sc, 'k', 2, 260, '#FFFFFF', (-3, 3, 6), (0, 0, 0))
    salida(sc, camara_en(sc, (.9, -1.6, 9), (0, 0, .6), 120), 400, 400, 'chinche.png', True)


def deposito():
    sc = nueva_escena('deposito')
    cielo_color(sc, '#1A1D24', .25)
    piso = noise_rough(principled('piso', '#6E6C68', .5), .45, .2, 5, .05)
    box(sc, 'piso', (30, 60, .1), (0, 20, -.05), piso)
    box(sc, 'fondo', (30, .1, 12), (0, 34, 5), principled('fon', '#3C4048', .9))
    az, na = principled('azul', '#23467E', .45), principled('nar', '#D9641E', .45)
    cs = [carton(f'c{i}', h) for i, h in enumerate(('#B98A58', '#A97A4A', '#C79A67', '#9C6E42'))]
    cin, pap = principled('cin', '#DCC39A', .3), principled('pap', '#F1EDE2', .8)
    random.seed(12)
    for lado in (-1, 1):
        for n in range(5):
            y0 = 1 + n * 5
            for y in (y0, y0 + 4.9):
                for x in (2.1, 3.7):
                    box(sc, 'p', (.1, .1, 8), (lado * x, y, 4), az, .01)
            for z in (.12, 2.2, 4.3, 6.4):
                box(sc, 'v', (.08, 4.9, .16), (lado * 2.1, y0 + 2.45, z), na, .01)
                box(sc, 'e', (1.6, 4.9, .04), (lado * 2.9, y0 + 2.45, z + .06), principled('ch', '#8A8D92', .5, .6))
                y = y0 + .1
                while y < y0 + 4.2:
                    w = random.uniform(.6, 1.0)
                    alto = 0
                    for _ in range(random.choice((1, 2, 2, 3))):
                        h = random.uniform(.42, .62)
                        if alto + h > 1.8:
                            break
                        dx, m = random.uniform(-.06, .1), random.choice(cs)
                        cx = lado * (2.75 + dx)
                        box(sc, 'c', (1.15, w, h), (cx, y + w / 2, z + .08 + alto + h / 2), m, .012, 2)
                        box(sc, 't', (.006, .12, h * .99), (cx - lado * .578, y + w / 2, z + .08 + alto + h / 2), cin)
                        if random.random() < .6:
                            box(sc, 'q', (.006, .2, .14), (cx - lado * .579, y + w * .76, z + .08 + alto + h * .55), pap)
                        alto += h
                    y += w + random.uniform(.03, .12)
    for i in range(5):
        area(sc, f'l{i}', 1.4, 420, '#FFF3DE', (0, 3 + i * 6, 8.6), (0, 3 + i * 6, 0))
    area(sc, 'flash', .4, 260, '#FFFFFF', (.3, -3.4, 2.3), (0, 8, 2.6))
    salida(sc, camara_en(sc, (.35, -3.6, 1.9), (-.1, 10, 2.75), 27), 1500, 1150, 'deposito.jpg', False)


def pared():
    sc = nueva_escena('pared')
    cielo_color(sc, '#FFFFFF', .35)
    m = principled('pared', '#2E5E58', .7)
    nt, b = m.node_tree, m.node_tree.nodes['Principled BSDF']
    N = nt.nodes.new
    co, n1, n2, mz, bu, rg = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise'), N('ShaderNodeMath'), N('ShaderNodeBump'), N('ShaderNodeValToRGB')
    n1.inputs['Scale'].default_value, n1.inputs['Detail'].default_value = 34, 6
    n2.inputs['Scale'].default_value, n2.inputs['Detail'].default_value = 1.4, 8
    mz.operation = 'ADD'
    bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = .55, .02
    rg.color_ramp.elements[0].color, rg.color_ramp.elements[1].color = (.020, .085, .078, 1), (.045, .150, .135, 1)
    rg.color_ramp.elements[0].position, rg.color_ramp.elements[1].position = .3, .7
    for n in (n1, n2):
        nt.links.new(co.outputs['Object'], n.inputs['Vector'])
    nt.links.new(n1.outputs[0], mz.inputs[0])
    nt.links.new(n2.outputs[0], mz.inputs[1])
    nt.links.new(mz.outputs[0], bu.inputs['Height'])
    nt.links.new(bu.outputs[0], b.inputs['Normal'])
    nt.links.new(n2.outputs[0], rg.inputs[0])
    nt.links.new(rg.outputs[0], b.inputs['Base Color'])
    box(sc, 'pared', (10, 14, .1), (0, 0, -.05), m)
    area(sc, 'k', 1.2, 900, '#FFFFFF', (-9, 9, 5), (0, 0, 0))
    area(sc, 'k2', 6, 500, '#FFF6E8', (3, 4, 10), (0, 0, 0))
    salida(sc, camara_en(sc, (0, 0, 10), (0, 0, 0), orto=9.6), 2100, 2900, 'pared.jpg', False)


for q in CUALES:
    globals()[q]()
