"""Hierro nervado en panorama para el carrusel del sistema de Ceyba («Falta hierro»): una varilla atraviesa las seis láminas.
/opt/bpyenv/bin/python scripts/feed/hierro.py [muestras=48] [escala=100]  →  public/estudio/feed/hierro/panorama.png (6480×1350, transparente, con sombra)
Las medidas están en píxeles de la lámina, con el eje Y hacia abajo."""
import math, os, sys
import bpy
import numpy as np

MUESTRAS = int(sys.argv[1]) if len(sys.argv) > 1 else 48
ESCALA = int(sys.argv[2]) if len(sys.argv) > 2 else 100
W, H, U = 6480, 1350, 100.0
rng = np.random.default_rng(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene


def camino(puntos, radio=62, paso=2.6):
    """Quiebres redondeados, como los hace la dobladora."""
    P = [np.array(p, float) for p in puntos]
    out = []
    ini = P[0]
    for i in range(1, len(P)):
        fin = P[i]
        if i < len(P) - 1:
            a = P[i] - P[i - 1]; b = P[i + 1] - P[i]
            a2, b2 = a / np.linalg.norm(a), b / np.linalg.norm(b)
            r = min(radio, np.linalg.norm(a) / 2, np.linalg.norm(b) / 2)
            p1, p2 = P[i] - a2 * r, P[i] + b2 * r
        else:
            p1 = p2 = fin
        n = max(2, int(np.linalg.norm(p1 - ini) / paso))
        out += [ini + (p1 - ini) * k / n for k in range(n)]
        if i < len(P) - 1:
            m = max(3, int(r * 1.6 / paso))
            for k in range(m):
                t = k / m
                out.append((1 - t) ** 2 * p1 + 2 * t * (1 - t) * P[i] + t * t * p2)
        ini = p2
    out.append(P[-1])
    return np.array(out)


def varilla(nombre, puntos, r=15.5, mat=None):
    C = camino(puntos)
    n, G = len(C), 30
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    Z = np.array([0, 0, 1.0])
    A = np.cross(T, Z); A /= np.linalg.norm(A, axis=1)[:, None]
    B = np.cross(A, T)
    th = np.linspace(0, 2 * math.pi, G, endpoint=False)
    giro = rng.uniform(0, 6.28)
    fase = ((s[:, None] + 9 * np.cos(th + giro)) / 21.0 + (np.sin(th + giro) > 0) * 0.5) % 1
    media = np.clip(np.abs(np.sin(th + giro)) * 1.5, 0, 1)
    nervio = np.clip(1 - np.abs(fase - 0.5) / 0.17, 0, 1) ** 0.7 * media * 0.17
    largo = np.exp(-((np.abs(np.cos(th + giro)) - 1) / 0.03) ** 2) * 0.13
    R = r * (1 + nervio + largo)
    V = C[:, None, :] + R[..., None] * (np.cos(th)[None, :, None] * A[:, None, :] + np.sin(th)[None, :, None] * B[:, None, :])
    V = V.reshape(-1, 3) / U
    V[:, 1] *= -1
    i = np.arange(n - 1)[:, None] * G; j = np.arange(G)[None, :]; k = (j + 1) % G
    F = np.stack([i + j, i + k, i + G + k, i + G + j], -1).reshape(-1, 4)
    caras = F.tolist() + [list(range(G)), list(range((n - 1) * G, n * G))]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(V.tolist(), [], caras)
    me.polygons.foreach_set('use_smooth', np.ones(len(caras), bool))
    ob = bpy.data.objects.new(nombre, me)
    me.materials.append(mat)
    esc.collection.objects.link(ob)


def acero():
    m = bpy.data.materials.new('acero'); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']
    co = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 2.2; n1.inputs['Detail'].default_value = 9
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 26; n2.inputs['Detail'].default_value = 6
    mz = N.new('ShaderNodeMath'); mz.operation = 'MULTIPLY_ADD'; mz.inputs[1].default_value = 0.45
    r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.52; r.color_ramp.elements[0].color = (0.055, 0.052, 0.055, 1)
    r.color_ramp.elements[1].position = 0.95; r.color_ramp.elements[1].color = (0.2, 0.075, 0.03, 1)
    e = r.color_ramp.elements.new(0.68); e.color = (0.12, 0.055, 0.03, 1)
    r2 = N.new('ShaderNodeMapRange'); r2.inputs[1].default_value = 0.5; r2.inputs[2].default_value = 0.8; r2.inputs[3].default_value = 0.34; r2.inputs[4].default_value = 0.8
    L.new(co.outputs['Object'], n1.inputs['Vector']); L.new(co.outputs['Object'], n2.inputs['Vector'])
    L.new(n2.outputs['Fac'], mz.inputs[0]); L.new(n1.outputs['Fac'], mz.inputs[2])
    L.new(mz.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
    L.new(mz.outputs[0], r2.inputs[0]); L.new(r2.outputs[0], b.inputs['Roughness'])
    b.inputs['Metallic'].default_value = 0.75
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.inputs['Distance'].default_value = 0.03
    L.new(n2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


M = acero()
Z1, Z2 = 17, 50  # dos capas: las verticales apoyan sobre las horizontales


def tramos(eje, fijo, desde, hasta, hueco, nombre, z):
    lista = [(desde, hasta)] if not hueco else [(desde, hueco[0]), (hueco[1], hasta)]
    for i, (a, b) in enumerate(lista):
        d = rng.uniform(-3, 3, 2)
        p = [(a, fijo + d[0], z), (b, fijo + d[1], z)] if eje == 'x' else [(fijo + d[0], a, z), (fijo + d[1], b, z)]
        varilla(f'{nombre}{i}', p, mat=M)


# Lámina 1: la malla, con el hueco del pedazo que falta.
for k, y in enumerate((70, 235, 400, 565, 730, 895, 1225)):
    j = rng.uniform(-14, 14, 2)
    tramos('x', y, -40, 1010, (96 + j[0], 960 + j[1]) if 300 < y < 1000 else None, f'h{k}', Z1)
for k, x in enumerate((75, 235, 395, 555, 715, 875, 985)):
    j = rng.uniform(-14, 14, 2)
    tramos('y', x, -40, 1390, (305 + j[0], 975 + j[1]) if 100 < x < 960 else None, f'v{k}', Z2)
# La varilla que sigue: sale de la malla y atraviesa todo.
varilla('hilo', [(-40, 1060, Z1), (1080 + 1210, 1130, Z1), (2160 + 130, 470, Z1), (3240 + 960, 470, Z1), (3240 + 960, 1190, Z1),
                 (4320 + 975, 1190, Z1), (4320 + 975, 500, Z1 + 6), (4320 + 105, 500, Z1 + 12), (4320 + 105, 1085, Z1 + 22), (4320 + 700, 1085, 54), (5400 + 60, 1085, 54), (5400 + 260, 1085, Z1), (6520, 1085, Z1)], mat=M)
# Lámina 6: la malla entera.
for k, y in enumerate((755, 920, 1250)):
    tramos('x', y, 5400 + 40, 6520, None, f'H{k}', Z1)
for k in range(7):
    tramos('y', 5400 + 115 + k * 160, 690, 1390, None, f'V{k}', Z2)

# Piso que solo recibe sombra
bpy.ops.mesh.primitive_plane_add(size=200, location=(W / 2 / U, -H / 2 / U, 0))
bpy.context.object.is_shadow_catcher = True
sol = bpy.data.lights.new('sol', 'SUN'); sol.energy = 4.2; sol.angle = 0.09; sol.color = (1, 0.94, 0.86)
so = bpy.data.objects.new('sol', sol); so.rotation_euler = (math.radians(-30), math.radians(-30), 0); esc.collection.objects.link(so)
w = bpy.data.worlds.new('w'); esc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.88, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.75
for k in range(4):
    a = bpy.data.lights.new(f'a{k}', 'AREA'); a.energy = 1500; a.size = 6; a.size_y = 14; a.shape = 'RECTANGLE'
    o = bpy.data.objects.new(f'a{k}', a); o.location = (k * 20, 9, 9); o.rotation_euler = (math.radians(-60), 0, 0); esc.collection.objects.link(o)

cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = W / U
co = bpy.data.objects.new('c', cam); co.location = (W / 2 / U, -H / 2 / U, 30); esc.collection.objects.link(co); esc.camera = co
r = esc.render
r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, ESCALA
r.film_transparent = True; esc.cycles.samples = MUESTRAS; esc.cycles.use_denoising = True
esc.view_settings.view_transform = 'AgX'; esc.view_settings.look = 'AgX - Medium High Contrast'; esc.view_settings.exposure = 0.35
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
os.makedirs('public/estudio/feed/hierro', exist_ok=True)
r.filepath = os.path.abspath('public/estudio/feed/hierro/panorama.png')
bpy.ops.render.render(write_still=True)
