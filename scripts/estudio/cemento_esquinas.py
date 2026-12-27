"""Esquinas de la pantalla del teléfono por cuadro (px de 1080×1920) → src/estudio/cemento/esquinas.json, para pegar la grabación real."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import cemento as Z  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402

M = Z.armar()
Z.setup_render(M.sc, 1080, 1920, 1, Z.FPS)
root = M.tel['root']
p = next(o for o in root.children if o.name.startswith('pantalla'))
b = [Z.Vector(c) for c in p.bound_box]
W, H = max(v.x for v in b), max(v.y for v in b)
res = {}
for f in range(round((Z.Q['tel'] - .06) * Z.FPS), round(Z.Q['etiqueta'] * Z.FPS) + 1):
    Z.update(M, f / Z.FPS)
    M.sc.frame_set(f)
    M.sc.view_layers[0].update()
    Z.update(M, f / Z.FPS)
    M.sc.view_layers[0].update()
    m = p.matrix_world
    res[f] = [[round(q.x * 1080, 2), round((1 - q.y) * 1920, 2)] for q in (world_to_camera_view(M.sc, M.cam, m @ Z.Vector((x * W, y * H, 0))) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1)))]
json.dump(res, open(os.path.join(Z.ROOT, 'src/estudio/cemento/esquinas.json'), 'w'))
print(len(res), H / W, res[min(res)], res[max(res)])
