"""
Sets fotorrealistas para el nivel intermedio (segundo Reel diario). Se renderizan UNA vez en Blender y se
commitean en public/sets/ (no llevan fotos de terceros). La interfaz de cada escena se proyecta en Remotion
sobre la pantalla del dispositivo usando las esquinas guardadas en public/sets/sets.json.

  /opt/bpyenv/bin/python scripts/estudio/sets_diarios.py [--solo id1,id2] [--w 1080 --h 1920 --samples 48]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.mockups import PH_W, PH_H, PH_D
from bpy_extras.object_utils import world_to_camera_view

OUT = os.path.join(ROOT, 'public', 'sets')
NEGRO = '/tmp/negro.png'


def escena_base(nombre, args, mundo, fuerza):
    sc = bpy.data.scenes.new(nombre)
    setup_render(sc, args.w, args.h, args.samples)
    cielo_color(sc, mundo, fuerza)
    return sc


def estudio(sc, noche):
    cer = ceramica('ciclo', '#2A2050' if noche else '#D9CEF5', rough=0.35, coat=0.2, escala=9)
    ciclorama(sc, cer)
    return cer


def escritorio(sc, noche):
    box(sc, 'escritorio', (4.0, 3.0, 0.06), (0, 0.4, -0.03), madera('nogal', '#6B4630' if noche else '#8A5E3F', '#3F2819' if noche else '#5A3A26', escala=16), bevel=0.008)
    box(sc, 'pared', (8, 0.1, 5), (0, 1.9, 1.5), yeso('pared', '#2B2440' if noche else '#D8CFE6'))
    taza_m = ceramica('taza', '#663ADA', rough=0.22, coat=0.6)
    cyl('taza', 0.075, 0.17, (-0.72, 0.35, 0.085), taza_m, bevel=0.01)
    tubo(sc, 'asa', [(-0.64, 0.35, 0.13), (-0.58, 0.35, 0.085), (-0.64, 0.35, 0.04)], 0.012, taza_m)
    cyl('cafe', 0.066, 0.005, (-0.72, 0.35, 0.155), principled('cafe', '#2A160C', rough=0.05, coat=1.0))
    cu = box(sc, 'cuaderno', (0.48, 0.64, 0.025), (0.78, 0.55, 0.0125), principled('tapa', '#E9E1D3', rough=0.7), bevel=0.004)
    cu.rotation_euler = (0, 0, math.radians(-12))
    l = box(sc, 'lapiz', (0.012, 0.34, 0.012), (0.66, 0.2, 0.006), principled('lapiz', '#1C1A22', rough=0.4), bevel=0.003)
    l.rotation_euler = (0, 0, math.radians(28))


def luces_noche(sc, practica_lampara=False):
    rig = rig_estudio(sc)
    set_rig(rig, key=260, rim=900, fill=40, moon=60, keyc='#E6DEFF', rimc='#8E5BFF', keypos=(-2.4, -2.2, 3.0), rimpos=(2.2, 1.8, 2.2), target=(0, 0, 0.8))
    if practica_lampara:
        practica(sc, 'lampara', (0.9, -0.1, 1.5), (0.0, 0.1, 0.0), energy=420, color='#FFC98A', angulo=75, suave=0.8)
    return rig


def luces_dia(sc):
    rig = rig_estudio(sc)
    set_rig(rig, key=700, rim=420, fill=120, moon=0, keyc='#FFF1DE', rimc='#B9A0FF', keypos=(-2.8, -1.2, 2.6), rimpos=(2.2, 1.8, 2.0), target=(0, 0, 0.6))
    return rig


def mundo(o):
    """matrix_world calculada a mano (sin depender de la evaluación del depsgraph en modo background)."""
    m = o.matrix_basis.copy()
    p = o.parent
    while p is not None:
        m = p.matrix_basis @ m
        p = p.parent
    return m


def quad(sc, cam, obj, w, h, z):
    """Esquinas de la pantalla en píxeles (TL, TR, BR, BL) según la orientación de la interfaz."""
    m = mundo(obj)
    cam.matrix_world = mundo(cam)
    pts = []
    for x, y in ((-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2), (-w / 2, -h / 2)):
        co = world_to_camera_view(sc, cam, m @ Vector((x, y, z)))
        pts.append([round(co.x * sc.render.resolution_x, 1), round((1 - co.y) * sc.render.resolution_y, 1)])
    return pts


def pantalla_obj(root, nombre):
    for o in bpy.data.objects:
        if o.parent is not None and o.name.startswith(nombre) and o.type == 'CURVE':
            p = o
            while p.parent is not None:
                p = p.parent
            if p == root:
                return o
    raise RuntimeError(nombre)


def apagar(d):
    d['em'].inputs['Strength'].default_value = 0.0


SETS = {}


def registrar(nombre):
    def deco(fn):
        SETS[nombre] = fn
        return fn
    return deco


@registrar('telefono-podio-noche')
def _(args):
    sc = escena_base('telefono-podio-noche', args, '#120D22', 0.25)
    estudio(sc, True)
    podio('podio', 0.62, 0.36, (0, 0.1), ceramica('podio', '#3B2585', rough=0.28, coat=0.6))
    t = telefono(sc, NEGRO)
    t['root'].location = (0, 0.1, 0.36 + PH_H / 2 * math.sin(math.radians(84)) + 0.01)
    t['root'].rotation_euler = (math.radians(84), 0, math.radians(-8))
    luces_noche(sc)
    cam, cd = camara(sc)
    encuadrar(cam, (0.55, -3.3, 1.35), (0.02, 0.1, 1.30), lens=43, fstop=3.2, foco=(0, 0.1, 1.1))
    return sc, cam, t, 'telefono'


@registrar('telefono-podio-dia')
def _(args):
    sc = escena_base('telefono-podio-dia', args, '#EDE6F8', 0.5)
    estudio(sc, False)
    podio('podio', 0.62, 0.36, (0, 0.1), ceramica('podio', '#F3EEFC', rough=0.3, coat=0.4))
    podio('podio2', 0.4, 0.7, (-1.35, 0.9), ceramica('podio2', '#663ADA', rough=0.28, coat=0.6))
    t = telefono(sc, NEGRO, color_marco='#CFC9D8', color_dorso='#E9E4F2')
    t['root'].location = (0, 0.1, 0.36 + PH_H / 2 * math.sin(math.radians(84)) + 0.01)
    t['root'].rotation_euler = (math.radians(84), 0, math.radians(10))
    luces_dia(sc)
    cam, cd = camara(sc)
    encuadrar(cam, (-0.5, -3.3, 1.3), (0.0, 0.1, 1.30), lens=43, fstop=3.2, foco=(0, 0.1, 1.1))
    return sc, cam, t, 'telefono'


@registrar('telefono-escritorio-dia')
def _(args):
    sc = escena_base('telefono-escritorio-dia', args, '#EDE6F8', 0.45)
    escritorio(sc, False)
    t = telefono(sc, NEGRO)
    t['root'].location = (0.02, 0.0, PH_D / 2 + 0.002)
    t['root'].rotation_euler = (0, 0, math.radians(-6))
    luces_dia(sc)
    cam, cd = camara(sc)
    encuadrar(cam, (0.1, -1.35, 2.15), (0.02, 0.40, 0.0), lens=34, fstop=4.0, foco=(0.02, 0.0, 0.0))
    return sc, cam, t, 'telefono'


@registrar('telefono-escritorio-noche')
def _(args):
    sc = escena_base('telefono-escritorio-noche', args, '#0E0A1A', 0.2)
    escritorio(sc, True)
    t = telefono(sc, NEGRO)
    t['root'].location = (0.02, 0.0, PH_D / 2 + 0.002)
    t['root'].rotation_euler = (0, 0, math.radians(7))
    luces_noche(sc, practica_lampara=True)
    cam, cd = camara(sc)
    encuadrar(cam, (-0.15, -1.35, 2.15), (0.02, 0.40, 0.0), lens=34, fstop=4.0, foco=(0.02, 0.0, 0.0))
    return sc, cam, t, 'telefono'


def _cenital(nombre, noche):
    def fn(args):
        sc = escena_base(nombre, args, '#120D22' if noche else '#EDE6F8', 0.25 if noche else 0.45)
        escritorio(sc, noche)
        ob = bpy.data.objects
        ob['escritorio'].scale = (1.6, 2.2, 1.0)  # que el borde no entre en el plano cenital
        for n, d in (('taza', (0.12, 0.66)), ('asa', (0.12, 0.66)), ('cafe', (0.12, 0.66)),
                     ('cuaderno', (-0.22, 0.12)), ('lapiz', (-0.02, 0.5))):
            ob[n].location.x += d[0]
            ob[n].location.y += d[1]
        t = telefono(sc, NEGRO)
        t['root'].location = (0.02, 0.0, PH_D / 2 + 0.002)
        t['root'].rotation_euler = (0, 0, math.radians(8))
        luces_noche(sc, True) if noche else luces_dia(sc)
        cam, cd = camara(sc)
        # plano cenital: cámara casi vertical sobre el escritorio
        encuadrar(cam, (0.05, 0.12, 2.3), (0.05, 0.16, 0.0), lens=30, fstop=5.6, foco=(0.02, 0.0, 0.0))
        return sc, cam, t, 'telefono'
    return fn


SETS['cenital-escritorio-dia'] = _cenital('cenital-escritorio-dia', False)
SETS['cenital-escritorio-noche'] = _cenital('cenital-escritorio-noche', True)


@registrar('laptop-oficina-dia')
def _(args):
    sc = escena_base('laptop-oficina-dia', args, '#EDE6F8', 0.4)
    escritorio(sc, False)
    lp = laptop(sc, NEGRO, ancho=1.1, apertura=104)
    lp['root'].location = (0.0, 0.55, 0)
    lp['root'].rotation_euler = (0, 0, math.radians(-10))
    luces_dia(sc)
    cam, cd = camara(sc)
    encuadrar(cam, (-0.55, -1.55, 1.05), (-0.02, 0.4, 0.42), lens=40, fstop=3.2, foco=(0.0, 0.6, 0.4))
    return sc, cam, lp, 'laptop'


@registrar('laptop-oficina-noche')
def _(args):
    sc = escena_base('laptop-oficina-noche', args, '#0E0A1A', 0.2)
    escritorio(sc, True)
    lp = laptop(sc, NEGRO, ancho=1.1, apertura=104, color='#7E7890')
    lp['root'].location = (0.0, 0.55, 0)
    lp['root'].rotation_euler = (0, 0, math.radians(10))
    luces_noche(sc, practica_lampara=True)
    cam, cd = camara(sc)
    encuadrar(cam, (0.55, -1.55, 1.05), (0.02, 0.4, 0.42), lens=40, fstop=3.2, foco=(0.0, 0.6, 0.4))
    return sc, cam, lp, 'laptop'


def fondo(nombre, noche, mesa):
    def fn(args):
        sc = escena_base(nombre, args, '#120D22' if noche else '#EDE6F8', 0.25 if noche else 0.5)
        if mesa:
            escritorio(sc, noche)
            luces_noche(sc, True) if noche else luces_dia(sc)
            cam, cd = camara(sc)
            encuadrar(cam, (0.05, -1.35, 0.95), (0.0, 0.5, 0.2), lens=22, fstop=2.0, foco=(-0.72, 0.35, 0.1))
        else:
            estudio(sc, noche)
            podio('p1', 0.7, 0.3, (-1.2, 0.6), ceramica('p1', '#3B2585' if noche else '#F3EEFC'))
            podio('p2', 0.45, 0.8, (1.3, 1.2), ceramica('p2', '#663ADA'))
            podio('p3', 0.35, 0.18, (0.6, -0.4), ceramica('p3', '#21164A' if noche else '#D9CEF5'))
            luces_noche(sc) if noche else luces_dia(sc)
            cam, cd = camara(sc)
            encuadrar(cam, (0.0, -4.2, 1.6), (0.0, 0.4, 0.9), lens=35, fstop=2.0, foco=(0, -1.6, 0.6))
        return sc, cam, None, 'fondo'
    return fn


for _n, _noche, _mesa in (('fondo-estudio-noche', True, False), ('fondo-estudio-dia', False, False),
                          ('fondo-escritorio-noche', True, True), ('fondo-escritorio-dia', False, True)):
    SETS[_n] = fondo(_n, _noche, _mesa)


POST_SHIFT = {'telefono-podio-noche': -0.2, 'telefono-podio-dia': -0.2, 'telefono-escritorio-dia': -0.17,
              'telefono-escritorio-noche': -0.17, 'laptop-oficina-dia': 0.0, 'laptop-oficina-noche': 0.0,
              'cenital-escritorio-dia': -0.17, 'cenital-escritorio-noche': -0.17}


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--w', type=int, default=1080)
    ap.add_argument('--h', type=int, default=1920)
    ap.add_argument('--samples', type=int, default=48)
    ap.add_argument('--solo', default='')
    ap.add_argument('--out', default=OUT)
    ap.add_argument('--post', action='store_true', help='versión 1080×1350 para la imagen diaria (post-<set>.png, equipo corrido a la derecha)')
    args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    os.makedirs(args.out, exist_ok=True)
    meta_path = os.path.join(args.out, 'sets.json')
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    nombres = args.solo.split(',') if args.solo else list(SETS)
    for n in nombres:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc, cam, disp, tipo = SETS[n](args)
        if args.post:
            # mismo encuadre vertical; el desplazamiento de óptica corre el equipo a la derecha y deja aire para el texto
            cam.data.shift_x = POST_SHIFT.get(n, 0.0)
        move_loose_objects(sc)
        bpy.context.window_manager  # noqa
        info = {'tipo': tipo, 'w': args.w, 'h': args.h}
        if disp:
            apagar(disp)
            sc.frame_set(0)
            sc.view_layers[0].update()
            if tipo == 'telefono':
                scr = pantalla_obj(disp['root'], 'pantalla')
                sw = PH_W - 0.05
                sh = min(sw * 1560 / 720, PH_H - 0.05)
                info['quad'] = quad(sc, cam, scr, sw, sh, 0)
                info['aspecto'] = sh / sw
            else:
                scr = pantalla_obj(disp['root'], 'pantalla_laptop')
                sw = 1.1 - 0.08
                sh = sw * 10 / 16
                info['quad'] = quad(sc, cam, scr, sw, sh, 0)
                info['aspecto'] = sh / sw
        salida = ('post-' if args.post else '') + n
        # JPEG 92: ~10 veces más liviano que PNG y sin diferencia visible (se commitean al repo)
        sc.render.image_settings.file_format = 'JPEG'
        sc.render.image_settings.quality = 92
        sc.render.filepath = os.path.join(args.out, salida + '.jpg')
        bpy.ops.render.render(write_still=True, scene=sc.name)
        meta[salida] = info
        json.dump(meta, open(meta_path, 'w'), indent=1)
        print('set', n, info.get('quad'), flush=True)


if __name__ == '__main__':
    main()
