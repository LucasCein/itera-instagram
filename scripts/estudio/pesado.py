"""
«Lo pesado» — hierro de verdad para un personaje de tiza. Concepto: src/estudio/pesado/CONCEPTO.md.

  /opt/bpyenv/bin/python scripts/estudio/pesado.py fondo|barra [muestras] → public/estudio/pesado/{fondo.png,barra/}
  /opt/bpyenv/bin/python scripts/estudio/pesado.py --out public/estudio/pesado/frames → los discos (o render/pesado.json en Actions)
1 unidad = 10 cm. Los discos: cinco discos con palabra que caen al piso (18 cuadros cada uno). `barra`: de frente, con transparencia.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, lerp, srgb, link, nueva_escena, aim, ROOT
from mathutils import Matrix
from zapatos_mat import cuero, tubo_np

SAL = os.path.join(ROOT, 'public/estudio/pesado')
NEGRA = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
PALABRAS = [('CUOTAS', '#6A3BE0'), ('PAGOS', '#D8432F'), ('DEUDAS', '#E5A823'), ('ALTAS', '#1F8A62'), ('FALTAS', '#2B62C4')]
R, HOLGURA = 2.25, 0.27


def torno(sc, nombre, perfil, mat, n=160, sub=2):
    P = np.array(perfil, float)
    vs = [(r * math.cos(2 * math.pi * a / n), r * math.sin(2 * math.pi * a / n), z) for r, z in P for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(P) - 1) for a in range(n)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    me.polygons.foreach_set('use_smooth', [True] * len(fs))
    me.materials.append(mat)
    o = link(sc, bpy.data.objects.new(nombre, me))
    if sub:
        s = o.modifiers.new('s', 'SUBSURF')
        s.levels = s.render_levels = sub
    return o


def goma(nombre, color):
    """Caucho con tiza: el polvo blanco queda en los cantos y en manchas."""
    c = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    osc = '#%02X%02X%02X' % tuple(int(v * .72) for v in c)
    return cuero(nombre, color, osc, 0.52, grano=70, relieve=0.05, ondas=0.12, coat=0.08, manchas=[('#D9D2C8', 14, 0.955)])


def disco(sc, palabra, color, e=0.62):
    """Disco de goma con el nombre en relieve, arriba y abajo. El eje es z; la cara de arriba mira a +z."""
    p = link(sc, bpy.data.objects.new('disco', None))
    h = e / 2
    a = torno(sc, 'goma', [(.52, h * .55), (.60, h * .62), (.86, h * .62), (.95, h * .50), (1.95, h * .50), (2.02, h * .60), (2.05, h * .96), (2.10, h), (2.19, h), (2.245, h * .9), (R, h * .7), (R, -h * .7), (2.245, -h * .9), (2.19, -h), (2.0, -h), (.52, -h)], goma('g' + palabra, color))
    b = torno(sc, 'buje', [(.255, -h), (.255, h * .74), (.275, h * .80), (.50, h * .80), (.53, h * .76), (.54, h * .5)], metal('acero', '#C4C6CC', 0.24))
    a.parent = b.parent = p
    mt = principled('letra', '#F6F1E6', rough=0.55)
    noise_rough(mt, 0.55, 0.2, 60)
    f = bpy.data.fonts.load(NEGRA, check_existing=True)
    if palabra:
        n = len(palabra)
        paso = math.radians(25.5 if n >= 6 else 28)
        for lado in (0, 1):
            for i, l in enumerate(palabra):
                an = math.pi / 2 + (n - 1) / 2 * paso - i * paso + lado * math.pi
                o = link(sc, text_obj('l', l, .92, .035, mt))
                o.data.font = f
                o.parent = p
                o.location = (1.40 * math.cos(an), 1.40 * math.sin(an), h * .52)
                o.rotation_euler = (0, 0, an - math.pi / 2)
    return p


def discos(args):
    """Los cinco discos que caen: 18 cuadros cada uno, numerados de corrido (disco = n // 18). Se renderiza en GitHub Actions."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('piso')
    cam, _ = camara(sc)
    pis = cuero('caucho', '#1B1A1E', '#2A282E', 0.78, grano=26, relieve=0.10, ondas=0.10, manchas=[('#6A6670', 16, .74), ('#8E8A94', 34, .86), ('#5B4A8C', 21, .93)])
    # tiza en el piso: nube desparramada
    box(sc, 'piso', (60, 60, .4), (0, 0, -.2), pis, 0)
    for x in (-10, 0, 10):                                                     # juntas entre planchas
        box(sc, 'junta', (.05, 60, .02), (x + 3.1, 0, .001), principled('j', '#070709', rough=.9), 0)
    box(sc, 'junta', (60, .05, .02), (0, 4.4, .001), principled('j2', '#070709', rough=.9), 0)
    r = random.Random(3)
    tz = principled('tiza', '#F2EEE6', rough=.95)
    for k in range(60):
        g = r.uniform(.015, .06)
        box(sc, 'miga', (g * 1.4, g, g), (r.uniform(-5, 5), r.uniform(-7, 7), g / 2), tz, g * .2).rotation_euler = (0, 0, r.uniform(0, 3))
    cyl('barrita', .13, 1.0, (2.75, -4.0, .13), tz, 32, .03, (math.pi / 2, 0, .8))
    move_loose_objects(sc)
    ds = [disco(sc, p, c) for p, c in PALABRAS]
    kl, kob = area(sc, 'clave', 2.6, 900, '#FFE7C8', (-6, 4, 6), (0, 0, 0), sy=2.6)
    rl, rob = area(sc, 'corte', 1.2, 520, '#9C86FF', (6, -3, 2.4), (0, 0, 0), sy=6)
    area(sc, 'relleno', 8, 170, '#B9C6E8', (0, -8, 9), (0, 0, 0), sy=8)
    cielo_color(sc, '#20222C', 0.35)
    CAM = [((.3, -5.2, 10.2), 4, -9), ((-2.6, -5.6, 8.4), -7, 14), ((3.0, -4.2, 8.8), 8, -22), ((0, -7.4, 6.6), 0, 5), ((-1.0, -2.6, 10.6), -12, 30)]
    G = -98.0
    def elegir(_, n):
        i, f = n // 18, n % 18
        d = ds[i]
        for q in ds:
            for o in q.children_recursive:
                o.hide_render = q is not d
        pos, roll, giro = CAM[i]
        t = f / 24
        cae = 4.4 / 24                                                     # toca el piso en el cuadro 4 y pico
        if t < cae:
            z, inc = .31 + (cae - t) * 34 + .6, .42
        else:                                                             # apoya de canto y gira como una moneda hasta quedar plano
            u = t - cae
            inc = .30 * math.exp(-u * 7.5)
            z = .31 + R * math.sin(inc) * .97 + .28 * math.exp(-u * 9) * abs(math.sin(u * 17))
        fi = 2.2 + 26 * (t - cae) * (1 - .3 * t) if t >= cae else 2.2
        M = Matrix.Rotation(fi, 4, 'Z') @ Matrix.Rotation(inc, 4, 'X') @ Matrix.Rotation(-fi, 4, 'Z')
        d.matrix_world = Matrix.Translation((0, 0, z)) @ M @ Matrix.Rotation(math.radians(giro + (3 * math.exp(-(t - cae) * 5) if t >= cae else 3)), 4, 'Z')
        golpe = math.exp(-(t - cae) * 9) * math.sin((t - cae) * 60) * .10 if t >= cae else 0
        k = 1 - .035 * f / 17
        encuadrar(cam, (pos[0] * k, pos[1] * k, pos[2] * k + golpe), (0, -.25, 0), lens=35, fstop=.6, roll=roll, foco=(0, -.6, .6))
        setup_render(sc, args.w, args.h, args.samples, 24)
        sc.render.use_motion_blur = False
        return sc

    render_cuadros(args, 24, elegir)


def disco_de_canto(sc, padre, x, palabra, color, e, lado, r=R):
    d = link(sc, bpy.data.objects.new('canto', None))
    h = e / 2
    k = r / R
    a = torno(sc, 'goma', [(.27, h), (1.9 * k, h), (2.1 * k, h), (2.2 * k, h * .96), (2.245 * k, h * .84), (r, h * .7), (r, -h * .7), (2.245 * k, -h * .84), (2.2 * k, -h * .96), (2.1 * k, -h), (1.9 * k, -h), (.27, -h)], goma('c' + (palabra or color), color))
    a.rotation_euler = (0, math.pi / 2, 0)
    a.parent = d
    if palabra:
        mt = principled('letra', '#F6F1E6', rough=.6)
        f = bpy.data.fonts.load(NEGRA, check_existing=True)
        paso = .56 / R
        n = len(palabra)
        for i, l in enumerate(palabra):                                        # se lee de abajo hacia arriba, pegado al canto
            an = (i - (n - 1) / 2) * paso
            o = link(sc, text_obj('l', l, e * .86, .02, mt))
            o.data.font = f
            # normal hacia la cámara (-y) inclinada por el ángulo; el renglón corre hacia +z
            nor = Vector((0, -math.cos(an), math.sin(an)))
            der = Vector((0, math.sin(an), math.cos(an)))
            arr = Vector((-1, 0, 0))
            o.matrix_local = Matrix.Translation(nor * (r + .005)) @ Matrix((der, arr, nor)).transposed().to_4x4()
            o.parent = d
    d.parent = padre
    d.location.x = x
    return d


def barra(muestras):
    """Tres juegos: `real` (120 kg), `carga` (con los nombres, 9 pasos de doblado) y sola."""
    os.makedirs(f'{SAL}/barra', exist_ok=True)
    for juego in ('real', 'carga', 'sola'):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = nueva_escena('barra')
        cam, cd = camara(sc)
        cd.dof.use_dof = False
        cd.type, cd.ortho_scale = 'ORTHO', 15.0
        cam.location = (0, -20, .0)
        aim(cam, (0, 0, 0))
        ac = metal('cromo', '#D3D5DB', 0.18)
        lados = {}
        for s in (-1, 1):
            e = link(sc, bpy.data.objects.new('lado', None))
            lados[s] = e
            m = cyl('manga', .25, 2.75, (s * 1.45, 0, 0), ac, 64, .03, (0, math.pi / 2, 0))
            c = cyl('tope', .40, .18, (s * .02, 0, 0), ac, 64, .04, (0, math.pi / 2, 0))
            q = cyl('traba', .42, .34, (s * {'carga': 2.36, 'real': 1.75, 'sola': .30}[juego], 0, 0), principled('tr', '#6A3BE0', rough=.4, coat=.3), 64, .05, (0, math.pi / 2, 0))
            for o in (m, c, q):
                o.parent = e
            if juego == 'sola':
                pass
            elif juego == 'carga':
                ps = {-1: [('DEUDAS', '#E5A823'), ('PAGOS', '#D8432F')], 1: [('ALTAS', '#1F8A62'), ('FALTAS', '#2B62C4')]}[s]
                for j, (p, co) in enumerate(ps):
                    disco_de_canto(sc, e, s * (.62 + j * 1.04), p, co, 1.0, s)
            else:
                for j, (co, rr, ee) in enumerate((('#5B5866', 2.25, .62), ('#5B5866', 2.25, .62), ('#8A6BEA', 1.5, .3))):
                    disco_de_canto(sc, e, s * (.44 + j * .60), '', co, ee, s, rr)
        move_loose_objects(sc)
        area(sc, 'clave', 5, 1500, '#FFE9CC', (-7, -9, 9), (0, 0, 0), sy=5)
        area(sc, 'corte', 2, 700, '#9C86FF', (9, 2, 6), (0, 0, 0), sy=7)
        area(sc, 'relleno', 9, 300, '#C5CCE6', (5, -12, -3), (0, 0, 0), sy=5)
        cielo_color(sc, '#2A2C38', .5)
        tub = None
        A = 4.35                                                              # media distancia entre topes
        for k in range(9 if juego == 'carga' else 3 if juego == 'real' else 1):
            b = k / 8 if juego == 'carga' else k / 8 * .8
            caida = 1.9 * b
            if tub:
                bpy.data.objects.remove(tub)
            xs = np.linspace(-A, A, 41)
            tub = tubo_np('barra', sc, [[(x, 0, -caida * (x / A) ** 2 + caida * .55) for x in xs]], .145, ac, res=6)
            for s in (-1, 1):
                lados[s].location = (s * A, 0, -caida + caida * .55)
                lados[s].rotation_euler = (0, s * math.atan(2 * caida / A) * .85, 0)
            setup_render(sc, 1500, 760, muestras, 24)
            sc.render.film_transparent = True
            sc.render.image_settings.color_mode = 'RGBA'
            sc.render.filepath = f'{SAL}/barra/{juego}{k}.png'
            bpy.ops.render.render(write_still=True, scene=sc.name)
        print(juego, flush=True)


def fondo(muestras):
    """Pared pintada con pintura de pizarrón, piso de caucho y hierro a los costados."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = nueva_escena('pared')
    cam, _ = camara(sc)
    pared = cuero('pizarra', '#2A2838', '#363449', 0.86, grano=130, relieve=.05, ondas=.16, manchas=[])
    nt = pared.node_tree                                                      # restos de tiza borrada
    b, N, L = nt.nodes['Principled BSDF'], nt.nodes.new, nt.links.new
    co = N('ShaderNodeTexCoord')
    mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value, mp.inputs['Rotation'].default_value = (.16, 1, .55), (0, .75, 0)
    no = N('ShaderNodeTexNoise')
    no.inputs['Scale'].default_value, no.inputs['Detail'].default_value, no.inputs['Distortion'].default_value = 1.1, 12, .35
    ra = N('ShaderNodeMapRange')
    for q, v in (('From Min', .42), ('From Max', .8), ('To Min', 0), ('To Max', .085)):
        ra.inputs[q].default_value = v
    mx = N('ShaderNodeMix')
    mx.data_type = 'RGBA'
    ant = b.inputs['Base Color'].links[0].from_socket
    L(co.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], no.inputs['Vector']); L(no.outputs[0], ra.inputs[0])
    L(ra.outputs[0], mx.inputs[0]); L(ant, mx.inputs[6]); L(mx.outputs[2], b.inputs['Base Color'])
    mx.inputs[7].default_value = srgb('#B9B7BE')
    box(sc, 'pared', (60, .5, 50), (0, 6.25, 20), pared, 0)
    pis = cuero('caucho', '#1C1B1F', '#2A282E', 0.7, grano=26, relieve=0.10, ondas=0.10, manchas=[('#6A6670', 10, .78), ('#8E8A94', 22, .88), ('#5B4A8C', 14, .94)])
    box(sc, 'piso', (60, 40, .4), (0, -10, -.2), pis, 0)
    box(sc, 'zocalo', (60, .18, .9), (0, 5.95, .45), principled('zo', '#3B2A6E', rough=.5, coat=.2), .04)
    # discos apoyados contra la pared y pesas rusas
    for x, (p, c), g in ((-6.6, ('', '#6A3BE0'), .2), (-5.3, ('', '#26242B'), 1.1), (6.9, ('', '#D8432F'), .5)):
        d = disco(sc, p, c)
        d.location, d.rotation_euler = (x, 5.05 - (.6 if x > -6 else 0), R * .985), (math.radians(78), 0, g)
        d.rotation_euler = (math.radians(77), 0, 0)
    for x, y, s, c in ((5.2, 3.2, 1.0, '#E5A823'), (-7.2, 1.4, .82, '#2B62C4')):
        k = link(sc, bpy.data.objects.new('rusa', None))
        m = goma('ru' + c, '#2B2930')
        a = torno(sc, 'cuerpo', [(0, 0), (.62, 0), (.74, .06), (1.02, .62), (1.05, 1.02), (.90, 1.45), (.62, 1.72), (.36, 1.84), (0, 1.86)], m)
        f_ = torno(sc, 'franja', [(1.045, .80), (1.066, .82), (1.068, 1.04), (1.05, 1.08)], principled('fr', c, rough=.45, coat=.2))
        h = tubo(sc, 'asa', [(-.42, 0, 1.55), (-.72, 0, 2.15), (-.46, 0, 2.72), (0, 0, 2.84), (.46, 0, 2.72), (.72, 0, 2.15), (.42, 0, 1.55)], .165, m)
        for o in (a, f_, h):
            o.parent = k
        k.location, k.scale, k.rotation_euler = (x, y, 0), (s,) * 3, (0, 0, .5)
    tz = principled('tiza', '#F2EEE6', rough=.95)
    for x, y, g in ((2.6, 1.0, .4), (3.3, .6, 1.5)):
        cyl('barrita', .13, .95, (x, y, .13), tz, 32, .03, (math.pi / 2, 0, g))
    move_loose_objects(sc)
    area(sc, 'aplique', 3, 4600, '#FFDDB0', (-3.5, -1.5, 22), (0, 6, 11), sy=3)
    area(sc, 'corte', 3, 900, '#8E76FF', (13, 1, 9), (3, 6, 5), sy=8)
    area(sc, 'relleno', 10, 1100, '#B9C2E4', (0, -14, 8), (0, 5, 5), sy=10)
    area(sc, 'piso', 4, 700, '#FFE2BE', (0, -6, 9), (0, 1, 0), sy=2)
    cielo_color(sc, '#1A1C26', .4)
    encuadrar(cam, (0, -21, 9.4), (0, 6, 9.4), lens=36, fstop=1.0, foco=(0, 6, 9))
    setup_render(sc, 1080, 1920, muestras, 24)
    sc.render.filepath = f'{SAL}/fondo.png'
    bpy.ops.render.render(write_still=True, scene=sc.name)


if __name__ == '__main__':
    if sys.argv[1].startswith('--'):
        discos(args_render(90, 'public/estudio/pesado/frames'))
    else:
        for m in sys.argv[1].split(','):
            {'fondo': fondo, 'barra': barra}[m](int(sys.argv[2]) if len(sys.argv) > 2 else 24)
