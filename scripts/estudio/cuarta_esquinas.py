"""Esquinas de la pantalla del tótem por cuadro, en px de 1080×1920 (sup-izq, sup-der, inf-der, inf-izq).
/opt/bpyenv/bin/python scripts/estudio/cuarta_esquinas.py → src/estudio/cuarta/esquinas.json"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import cuarta as C  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

sc, pose, cam_en = C.armar()
C.setup_render(sc, 1080, 1920, 1, C.FPS)
a, b = C.PANT[0] / 2, C.PANT[1] / 2
esq = [Vector(C.TOT) + Vector(v) for v in ((-a, 0, b), (a, 0, b), (a, 0, -b), (-a, 0, -b))]
res = {}
for f in range(int(7.85 * C.FPS), C.TOTAL):
    cam_en(f / C.FPS)
    sc.frame_set(f)
    if 13.45 <= f / C.FPS < 18.05:
        continue
    res[f] = [[round(p.x * 1080, 1), round((1 - p.y) * 1920, 1)] for p in (world_to_camera_view(sc, sc.camera, v) for v in esq)]
dest = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'estudio', 'cuarta', 'esquinas.json')
json.dump(res, open(dest, 'w'))
print(len(res), 'cuadros')
