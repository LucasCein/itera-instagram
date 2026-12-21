"""Render Cycles CPU con los ajustes de la vidriera v2 y bucle de cuadros reanudable.

Tiempos medidos (4 núcleos, sin GPU): set de calle con vidrio y luces ~37 s/cuadro a 810×1440 y 20 muestras;
set de estudio 10-35 s; style frame 1080×1920 × 48 muestras ~1,5 min. NO correr dos renders a la vez.
"""
import argparse
import os
import sys

from .base import bpy

__all__ = ['setup_render', 'args_render', 'cuadros', 'render_cuadros']


def setup_render(sc, w=810, h=1440, samples=20, fps=24, look='AgX - Medium High Contrast'):
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 4
    sc.cycles.transmission_bounces = 6
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.fps = fps
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = look


def args_render(total, out_default):
    """CLI común: --out --w --h --samples --frames a-b --step --list 10,80 --force --blend.
    Flujo: style frames (--list, 1080×1920, 48 muestras) → animatic (360×640, 8) → final (810×1440, 20)."""
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=out_default)
    ap.add_argument('--w', type=int, default=810)
    ap.add_argument('--h', type=int, default=1440)
    ap.add_argument('--samples', type=int, default=20)
    ap.add_argument('--frames', default=f'0-{total - 1}')
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--list', default='')
    ap.add_argument('--blend', default='')
    ap.add_argument('--force', action='store_true')
    return ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])


def cuadros(args):
    if args.list:
        return [int(x) for x in args.list.split(',')]
    a, b = [int(x) for x in args.frames.split('-')]
    return list(range(a, b + 1, args.step))


def render_cuadros(args, fps, elegir):
    """elegir(t, f) → escena ya actualizada para ese cuadro. Saltea cuadros existentes (reanudable)."""
    os.makedirs(args.out, exist_ok=True)
    for f in cuadros(args):
        path = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(path) and not args.force:
            continue
        sc = elegir(f / fps, f)
        sc.frame_set(f)
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
        print('frame', f, flush=True)
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.blend))
