"""Esquinas de la pantalla del celular por cuadro (px de 1080×1920) → src/estudio/plato/esquinas.json, para pegar la interfaz nítida."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import plato as Z  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

planos, sc, cam, tel = Z.armar()
Z.setup_render(sc, 1080, 1920, 1, Z.FPS)
W, H = 0.67, 1.45
res = {}
for f in range(round(Z.Q['tel'] * Z.FPS), round(Z.Q['otro'] * Z.FPS) + 1):
    t = f / Z.FPS
    p = next(q for q in planos if q.nombre == 'tel')
    p.update(t, p.k(t))
    sc.view_layers[0].update()
    p.update(t, p.k(t))
    sc.frame_set(f)
    sc.view_layers[0].update()
    m = tel['root'].matrix_world
    res[f] = [[round(q.x * 1080, 2), round((1 - q.y) * 1920, 2)] for q in (world_to_camera_view(sc, cam, m @ Vector((x * W / 2, y * H / 2, 0.041))) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1)))]
json.dump(res, open(os.path.join(Z.ROOT, 'src/estudio/plato/esquinas.json'), 'w'))
print(len(res), res[min(res)], res[max(res)])
