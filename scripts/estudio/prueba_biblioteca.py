"""
Prueba de la biblioteca itera3d: un plano nuevo (no teléfono, no comercio) armado SOLO con la biblioteca.
Oficina temprano a la mañana: notebook con un sistema de gestión demo sobre un escritorio de madera,
luz de ventana lateral, taza cerámica y cuaderno. Sirve de ejemplo mínimo para arrancar un video nuevo.

  node scripts/estudio/frames.mjs TableroDemo 0  → out/estudio/TableroDemo/f0000.jpg → out/prueba-lib/pantalla/0000.png
  /opt/bpyenv/bin/python scripts/estudio/prueba_biblioteca.py --out out/prueba-lib/frames --list 0,47 --w 1080 --h 1920 --samples 48
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403

FPS, TOTAL = 24, 48
PANT = os.path.join(ROOT, 'out', 'prueba-lib', 'pantalla')


def construir(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'OFICINA'
    setup_render(sc, args.w, args.h, args.samples, FPS)
    cielo_color(sc, '#EDE6F6', 0.35)
    o = {}
    # escritorio de madera con canto biselado y pared de revoque con zócalo
    box(sc, 'escritorio', (3.2, 1.6, 0.06), (0, 0.1, -0.03), madera('nogal'), bevel=0.008)
    box(sc, 'pared', (8, 0.1, 5), (0, 1.6, 1.5), yeso('pared', '#CFC4DE'), bevel=0.0)
    box(sc, 'piso', (8, 8, 0.1), (0, 0, -0.85), tela('alfombra', '#5B5170'))
    # notebook con el sistema demo
    lap = laptop(sc, os.path.join(PANT, '0000.png'), ancho=1.1, apertura=108)
    lap['root'].location = (0.05, 0.25, 0)
    lap['root'].rotation_euler = (0, 0, math.radians(-14))
    o['lap'] = lap
    # objetos de escena: taza cerámica con asa, cuaderno, lápiz
    taza_m = ceramica('taza', '#663ADA', rough=0.22, coat=0.6)
    cyl('taza', 0.075, 0.17, (-0.78, -0.25, 0.085), taza_m, bevel=0.01)
    tubo(sc, 'asa', [(-0.70, -0.25, 0.13), (-0.64, -0.25, 0.085), (-0.70, -0.25, 0.04)], 0.012, taza_m)
    cyl('cafe', 0.066, 0.005, (-0.78, -0.25, 0.155), principled('cafe', '#2A160C', rough=0.05, coat=1.0))
    box(sc, 'cuaderno', (0.42, 0.56, 0.025), (0.95, -0.45, 0.0125), principled('tapa', '#E9E1D3', rough=0.7), bevel=0.004)
    box(sc, 'lapiz', (0.012, 0.32, 0.012), (0.9, -0.42, 0.032), principled('lapiz', '#1C1A22', rough=0.4), bevel=0.003)
    # luz de ventana (clave lateral cálida) + recorte violeta + relleno; práctica: lámpara fuera de cuadro
    o['rig'] = rig_estudio(sc)
    set_rig(o['rig'], key=420, rim=320, fill=70, keyc='#FFE9CF', rimc='#9D7BFF',
            keypos=(-2.6, -0.6, 1.9), rimpos=(1.9, 1.3, 1.6), target=(0, 0.2, 0.3))
    practica(sc, 'lampara', (1.4, 0.9, 1.6), (0.6, 0.2, 0), energy=120, color='#FFD3A0', angulo=60)
    o['cam'], o['cd'] = camara(sc, 50)
    move_loose_objects(sc)
    return sc, o


def actualizar(sc, o, t, f):
    k = f / (TOTAL - 1)
    # dolly lateral lento con objetivo en la pantalla: plano medio 3/4, foco en la UI, taza desenfocada delante
    dolly(o['cam'], k, (-1.25, -2.0, 1.35), (-0.9, -2.15, 1.3), (-0.22, 0.05, 0.3), lens=40, fstop=2.8, foco=(0.1, 0.4, 0.42))
    return sc


def main():
    args = args_render(TOTAL, 'out/prueba-lib/frames')
    sc, o = construir(args)
    render_cuadros(args, FPS, lambda t, f: actualizar(sc, o, t, f))


if __name__ == '__main__':
    main()
