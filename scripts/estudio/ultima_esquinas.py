"""Esquinas de la hoja en blanco por cuadro, en px de 1080×1920, para escribir encima con lápiz desde Remotion.
/opt/bpyenv/bin/python scripts/estudio/ultima_esquinas.py → src/estudio/ultima/esquinas.json"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import ultima as U  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

sc, pose, cam_en = U.armar()
U.setup_render(sc, 1080, 1920, 1, U.FPS)
a, b = U.HW / 2, U.HH / 2
esq = [Vector((U.AX + x, -0.0095, U.AZ + z)) for x, z in ((-a, b), (a, b), (a, -b), (-a, -b))]
res = {}
for f in range(int(U.BLANCA * U.FPS), round(U.FINAL * U.FPS)):
    cam_en(f / U.FPS)
    sc.frame_set(f)
    sc.view_layers[0].update()
    res[f] = [[round(p.x * 1080, 1), round((1 - p.y) * 1920, 1)] for p in (world_to_camera_view(sc, sc.camera, v) for v in esq)]
json.dump(res, open(os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'estudio', 'ultima', 'esquinas.json'), 'w'))
print(len(res), 'cuadros', res[max(res)])
