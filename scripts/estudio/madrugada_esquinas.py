"""Esquinas de la pantalla de la notebook en cámara, por cuadro (para superponer la UI nítida en Remotion).
Uso: /opt/bpyenv/bin/python scripts/estudio/madrugada_esquinas.py → src/estudio/madrugada/esquinas.json
Formato: {cuadro: [[x,y]×4]} en píxeles de 1080×1920, orden sup-izq, sup-der, inf-der, inf-izq (de la imagen de la UI)."""
import json
import os
import sys

sys.argv = [sys.argv[0], '--out', '/tmp/x', '--w', '1080', '--h', '1920', '--samples', '1']
sys.path.insert(0, os.path.dirname(__file__))
import madrugada as M  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

args = M.args_render(M.TOTAL, '/tmp/x')
sc, o = M.construir(args)
pl = sc.objects['pantalla_laptop']
xs = [v[0] for v in pl.bound_box]
ys = [v[1] for v in pl.bound_box]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
loc = [Vector((x0, y1, 0)), Vector((x1, y1, 0)), Vector((x1, y0, 0)), Vector((x0, y0, 0))]
res = {}
for a, b in ((2.0, 3.5), (6.0, 7.6)):
    for f in range(int(a * M.FPS), int(b * M.FPS) + 1):
        M.actualizar(sc, o, f / M.FPS, f)
        sc.frame_set(f)
        dg = bpyctx = None
        mw = pl.matrix_world
        pts = []
        for p in loc:
            c = world_to_camera_view(sc, sc.camera, mw @ p)
            pts.append([round(c.x * 1080, 2), round((1 - c.y) * 1920, 2)])
        res[f] = pts
dest = os.path.join(M.ROOT, 'src', 'estudio', 'madrugada', 'esquinas.json')
json.dump(res, open(dest, 'w'))
print(dest, len(res))
