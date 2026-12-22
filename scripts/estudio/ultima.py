"""
«Última hoja» — fin de año en una dietética de barrio: se arranca la última hoja del almanaque y atrás hay una en blanco.
Concepto: src/estudio/ultima/CONCEPTO.md. Escala real: 1 unidad = 1 m. Pared del fondo en y=0, la cámara mira a +Y.

  Antes: python scripts/estudio/ultima_tex.py
  /opt/bpyenv/bin/python scripts/estudio/ultima.py --out out/ultima/frames --w 720 --h 1280 --samples 16
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, math, clamp, lerp, eio, eout, p01, srgb, link, nueva_escena
from mathutils import Vector

FPS, DUR = 24, 26.0
TOTAL = int(FPS * DUR)
TEX = os.path.join(ROOT, 'public', 'estudio', 'ultima', 'tex')
# planos (s), medidos sobre la voz
LLUVIA, NOCHE, SABADO, LOCAL, ARRANCA, BLANCA, FINAL = 2.7, 4.8, 7.5, 10.1, 12.85, 15.0, 18.55
APAGA = (LOCAL + 1.5, LOCAL + 1.95, LOCAL + 2.4)
AX, AZ = -0.62, 1.60                  # centro de la hoja del almanaque
HW, HH = 0.30, 0.34
VX0, VX1, VZ0, VZ1 = -0.18, 1.42, 0.98, 2.62   # vidriera
rng = random.Random(31)


def papel(nombre, archivo=None, color='#F6EEDC', trasluz=0.25):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.8
    tr, mix = nt.nodes.new('ShaderNodeBsdfTranslucent'), nt.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value = trasluz
    if archivo:
        tx = nt.nodes.new('ShaderNodeTexImage')
        tx.name = 'foto'
        tx.image = bpy.data.images.load(f'{TEX}/{archivo}', check_existing=True)
        nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
        nt.links.new(tx.outputs['Color'], tr.inputs['Color'])
    else:
        b.inputs['Base Color'].default_value = tr.inputs['Color'].default_value = srgb(color)
    n, bp = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump')
    n.inputs['Scale'].default_value = 260
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.12, 0.002
    nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(b.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def malla(sc, nombre, v, f, mat, uv=None, suave=False):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        lay = me.uv_layers.new()
        for l in me.loops:
            lay.data[l.index].uv = uv[l.vertex_index]
    if suave:
        for p in me.polygons:
            p.use_smooth = True
    if mat:
        me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def granos(nombre, c1, c2, escala):
    """Contenido de los frascos: celdas con relieve y color irregular (semillas, legumbres)."""
    m = principled(nombre, c1, rough=0.55)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc, vo = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexVoronoi')
    vo.inputs['Scale'].default_value = escala
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    sep, mx = nt.nodes.new('ShaderNodeSeparateColor'), nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs['A'].default_value, mx.inputs['B'].default_value = srgb(c1), srgb(c2)
    nt.links.new(vo.outputs['Color'], sep.inputs[0])
    nt.links.new(sep.outputs[0], mx.inputs['Factor'])
    oc = nt.nodes.new('ShaderNodeMix')
    oc.data_type, oc.blend_type = 'RGBA', 'MULTIPLY'
    oc.inputs['Factor'].default_value = 0.8
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = (1, 1, 1, 1), (0.12, 0.08, 0.05, 1)
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.35, 0.75
    nt.links.new(vo.outputs['Distance'], rp.inputs['Fac'])
    nt.links.new(mx.outputs['Result'], oc.inputs['A'])
    nt.links.new(rp.outputs['Color'], oc.inputs['B'])
    nt.links.new(oc.outputs['Result'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.invert = True
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.9, 0.006
    nt.links.new(vo.outputs['Distance'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


class Hoja:
    """Hoja que se despega desde abajo: se enrolla sobre un cilindro y, cuando se suelta, cae meciéndose."""
    NX, NZ = 48, 56

    def __init__(self, sc, mat):
        u, w = np.meshgrid(np.linspace(0, 1, self.NX), np.linspace(0, 1, self.NZ))
        self.x, self.z = (u.ravel() - 0.5) * HW, (w.ravel() - 0.5) * HH
        f = [(j * self.NX + i, j * self.NX + i + 1, (j + 1) * self.NX + i + 1, (j + 1) * self.NX + i) for j in range(self.NZ - 1) for i in range(self.NX - 1)]
        self.ob = malla(sc, 'hoja', np.stack([self.x, self.x * 0, self.z], 1), f, mat, np.stack([u.ravel(), w.ravel()], 1).tolist(), True)
        self.d = np.array([-0.30, 1.0]) / math.hypot(0.30, 1.0)      # se levanta desde la esquina de abajo a la derecha

    def forma(self, k, r=0.055):
        s = self.x * self.d[0] + self.z * self.d[1]
        s0, s1 = s.min(), s.max()
        c = s0 + (s1 - s0) * k                                      # frente del rollo
        dist = np.maximum(0, c - s)
        ang = np.minimum(dist / r, 2.3)
        resto = np.maximum(0, dist - 2.3 * r)
        a = c - r * np.sin(ang) - resto * math.cos(2.3)
        out = r * (1 - np.cos(ang)) + resto * math.sin(2.3)
        a = np.where(dist > 0, a, s)
        x, z = self.x + (a - s) * self.d[0], self.z + (a - s) * self.d[1]
        y = -out - 0.004 * np.sin((self.z / HH + 0.5) * 3.1)
        self.ob.data.vertices.foreach_set('co', np.stack([x, y, z], 1).astype(np.float32).ravel())
        self.ob.data.update()


class Fuegos:
    """Fuegos artificiales: chispas con estela que se abren, frenan y caen. Se rehace la malla en cada cuadro."""
    #      inicio, x, z, radio, color (r, g, b), n
    LISTA = [(LOCAL + 1.6, 0.28, 3.72, 1.7, '#FFB04A', 90), (LOCAL + 2.35, 2.75, 4.34, 1.3, '#FF5A6E', 80),
             (ARRANCA + 0.5, 1.04, 4.09, 1.8, '#8FA8FF', 90), (ARRANCA + 1.5, 2.37, 3.60, 1.5, '#FFD27A', 80),
             (BLANCA + 0.3, 0.66, 3.97, 1.8, '#FF7A9A', 90), (BLANCA + 1.25, 2.18, 4.22, 1.6, '#7FE0C2', 90), (BLANCA + 2.3, 0.85, 3.72, 1.8, '#FFC25C', 90),
             (FINAL + 0.15, 0.56, 4.16, 1.9, '#B48CFF', 110), (FINAL + 0.8, 2.65, 3.78, 1.6, '#FFB04A', 100), (FINAL + 1.5, 1.51, 4.59, 1.9, '#FF6E7E', 110),
             (FINAL + 2.35, 0.47, 3.66, 1.5, '#7FD4FF', 90), (FINAL + 3.1, 2.18, 4.28, 2.0, '#FFD27A', 120), (FINAL + 4.9, 2.7, 3.7, 1.7, '#FF6E7E', 100), (FINAL + 5.7, 0.7, 4.3, 1.8, '#7FE0C2', 100), (FINAL + 6.4, 1.9, 3.9, 1.9, '#FFB04A', 110),
             (FINAL + 4.0, 1.04, 3.97, 1.8, '#B48CFF', 110)]
    Y = 11.0

    def __init__(self, sc):
        self.obs = []
        for i, (t0, x, z, R, c, n) in enumerate(self.LISTA):
            m = emisivo(f'chispa{i}', c, 1.0)
            r = np.random.default_rng(i)
            d = r.normal(size=(n, 3))
            d /= np.linalg.norm(d, axis=1)[:, None]
            v = d * r.uniform(0.78, 1.05, (n, 1)) * R
            ob = malla(sc, f'fuego{i}', [(0, 0, 0)], [], m)
            self.obs.append((ob, m, v, r.uniform(0.7, 1.25, n)))
        self.luz, self.luz_o = area(sc, 'luz_fuego', 1.8, 0, '#FFFFFF', (2.6, 3.6, 4.2), (-0.5, -0.8, 1.3), sy=1.0)
        self.luz_o.visible_camera = False
        # rebote dentro del local: es lo que tiñe la hoja en blanco con cada estallido
        self.reb, _ = area(sc, 'rebote', 1.4, 0, '#FFFFFF', (1.1, -2.6, 2.5), (AX, 0, AZ))

    def pose(self, t):
        total, col = 0.0, np.zeros(3)
        for i, (t0, x, z, R, c, n) in enumerate(self.LISTA):
            ob, m, v, vida = self.obs[i]
            u = t - t0
            ob.hide_render = not (0 <= u < 2.1)
            if ob.hide_render:
                continue
            vs, fs = [], []
            for q in range(7):                      # estela: posiciones de hace instantes, cada vez más chicas
                w = max(0.0, u - q * 0.045)
                p = v * (1 - math.exp(-w * 2.6)) + np.array([x, self.Y, z - 0.42 * w * w])
                s = 0.030 * (1 - q / 8) * np.clip(1.15 - u / (1.9 * vida), 0, 1)
                for (a, b, d), g in zip(p, s):
                    if g < 0.002:
                        continue
                    k = len(vs)
                    vs += [(a - g, b, d), (a, b, d - g), (a + g, b, d), (a, b, d + g)]
                    fs.append((k, k + 1, k + 2, k + 3))
            me = ob.data
            me.clear_geometry()
            me.from_pydata(vs, [], fs)
            fuerza = 34 * math.exp(-u * 1.1)
            m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = fuerza
            e = math.exp(-u * 1.9) * min(1, u * 14 + 0.3)
            total += e
            col += e * np.array(srgb(c)[:3])
        self.luz.energy, self.reb.energy = 2200 * total, 62 * min(total, 1.3)
        if total > 0:
            col = col / total
            self.luz.color = self.reb.color = tuple(0.45 + 0.55 * col / max(col.max(), 1e-3))
        return total


def armar():
    sc = nueva_escena('ultima')
    M = {'pared': noise_rough(yeso('pared', '#7E9A8A', escala=70, bump=0.12), 0.75, 0.15, 9), 'zocalo': madera('zocalo', '#5B3B25', '#3A2415', 4), 'mad': madera('mad', '#9C683C', '#825329', 5),
         'osc': madera('osc', '#5F3C24', '#4A2D1A', 5), 'piso': madera('pisom', '#7C573A', '#50341F', 3), 'corcho': noise_rough(principled('corcho', '#B98A57', rough=0.85), 0.85, 0.1, 90, 0.4),
         'laton': metal('laton', '#C79A4B', 0.28), 'negro': metal('negro', '#22211F', 0.4), 'esm': principled('esm', '#22463B', rough=0.22, coat=0.7), 'blanco_l': principled('blanco_l', '#F2EDE2', rough=0.35),
         'vid': vidrio('frasco', '#F8FFFC', 0.02), 'hilo': principled('hilo', '#D8CDB8', rough=0.9), 'kraft': noise_rough(principled('kraft', '#B8915F', rough=0.85), 0.85, 0.1, 30, 0.25)}
    # pared del fondo con el hueco de la vidriera, lados, piso y techo
    for n, x0, x1, z0, z1 in (('izq', -2.3, VX0, 0, 3.7), ('der', VX1, 2.3, 0, 3.7), ('ab', VX0, VX1, 0, VZ0), ('arr', VX0, VX1, VZ1, 3.7)):
        box(sc, 'pared_' + n, (x1 - x0, 0.18, z1 - z0), ((x0 + x1) / 2, 0.09, (z0 + z1) / 2), M['pared'])
    for s in (-1, 1):
        box(sc, 'lateral', (0.1, 7, 3.7), (s * 2.35, -3.4, 1.85), M['pared'])
    for i in range(24):
        box(sc, 'tabla', (0.19, 7, 0.03), (-2.25 + i * 0.195, -3.4, -0.015 + r_(i, 0.0015)), M['piso'], 0.003, 2)
    box(sc, 'techo', (4.8, 7, 0.1), (0, -3.4, 3.72), M['blanco_l'])
    box(sc, 'zoc', (4.6, 0.03, 0.14), (0, -0.015, 0.07), M['zocalo'], 0.004)
    # marco, parteluces y repisa de la vidriera
    for x in (VX0, (VX0 + VX1) / 2, VX1):
        box(sc, 'parante', (0.055, 0.12, VZ1 - VZ0 + 0.05), (x, 0.0, (VZ0 + VZ1) / 2), M['osc'], 0.006)
    for z in (VZ0, 2.14, VZ1):
        box(sc, 'travesano', (VX1 - VX0 + 0.05, 0.12, 0.055), ((VX0 + VX1) / 2, 0.0, z), M['osc'], 0.006)
    box(sc, 'repisa', (VX1 - VX0 + 0.24, 0.26, 0.035), ((VX0 + VX1) / 2, -0.10, VZ0 - 0.04), M['mad'], 0.006)

    # calle: vereda de enfrente con ventanas prendidas y cielo de noche
    cielo_degradado(sc, '#2A2748', '#070A1C', 0.55)
    fach = principled('fachadas', '#151627', rough=0.9)
    vent = [emisivo(f'v{i}', c, 1.6) for i, c in enumerate(('#FFC878', '#FFE0A8', '#9FC2FF'))]
    x = -4.0
    while x < 8:
        w, h = rng.uniform(1.3, 2.4), rng.uniform(1.3, 2.5)
        box(sc, 'casa', (w, 0.5, h), (x + w / 2, 9.0, h / 2), fach)
        for a in range(int(w / 0.42)):
            for b in range(int(h / 0.62)):
                if rng.random() < 0.38:
                    box(sc, 'vent', (0.17, 0.02, 0.27), (x + 0.28 + a * 0.42, 8.74, 0.55 + b * 0.62), rng.choice(vent))
        x += w + 0.04

    # frascos: vidrio, granos, tapa de corcho y etiqueta escrita a mano
    G = [granos(f'g{i}', a, b, e) for i, (a, b, e) in enumerate((('#D9BE8C', '#B8945A', 90), ('#8A5A34', '#5E3A1E', 48), ('#7C6A3A', '#A08B4C', 110), ('#E0B872', '#C99548', 62), ('#3A2220', '#1E1312', 60), ('#E9DDC0', '#CBB88E', 150), ('#4A1F2A', '#2C1018', 60), ('#A86F42', '#7D4A26', 56), ('#F0B838', '#D98F1E', 64), ('#6B4A2C', '#8D6A40', 170)))]
    ets = [papel(f'et{i}', f'et{i}.jpg', trasluz=0) for i in range(10)]

    def frasco(x, y, z, r, h, k):
        cuerpo = cyl('vidrio', r, h, (x, y, z + h / 2), M['vid'], 48, 0.006)
        cuerpo.visible_shadow = False                     # el vidrio no apaga lo que tiene adentro
        ll = h * rng.uniform(0.62, 0.9)
        cyl('granos', r * 0.93, ll, (x, y, z + ll / 2 + 0.004), G[k % 10], 48, 0.008)
        cyl('tapa', r * 0.90, 0.035, (x, y, z + h + 0.008), M['corcho'], 40, 0.005)
        n, an = 14, r * 1.15
        v, uv = [], []
        for j in range(2):
            for i in range(n + 1):
                a = -math.pi / 2 + (i / n - 0.5) * an / r
                v.append((x + math.cos(a) * r * 1.012, y + math.sin(a) * r * 1.012, z + h * 0.34 + j * an * 0.5))
                uv.append((i / n, j))
        malla(sc, 'et', v, [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)], ets[k % 10], uv, True)
        return cuerpo
    k = 0
    for z in (0.42, 0.98, 2.22, 2.74):                 # estantes de la izquierda, arriba y abajo del almanaque
        box(sc, 'estante', (1.72, 0.27, 0.035), (-1.36, -0.15, z), M['mad'], 0.005)
        for x in (-2.0, -1.36, -0.72):
            box(sc, 'mensula', (0.025, 0.20, 0.10), (x, -0.11, z - 0.065), M['negro'], 0.004)
        x = -2.12
        while x < -0.62:
            r = rng.uniform(0.062, 0.092)
            if x + 2 * r > -0.50:
                break
            frasco(x + r, -0.155 + r_(k, 0.015), z + 0.018, r, rng.uniform(0.20, 0.33), k)
            x += 2 * r + rng.uniform(0.012, 0.035)
            k += 1
    box(sc, 'estante_v', (1.75, 0.27, 0.035), (0.62, -0.15, 0.42), M['mad'], 0.005)
    x = -0.18
    while x < 1.36:
        r = rng.uniform(0.07, 0.095)
        frasco(x + r, -0.155, 0.438, r, rng.uniform(0.22, 0.36), k)
        x += 2 * r + rng.uniform(0.015, 0.04)
        k += 1
    # mostrador en primer plano: balanza de platos, bolsas y frascos
    box(sc, 'mostrador', (2.1, 0.55, 0.05), (0.55, -2.15, 0.86), M['mad'], 0.008)
    for i in range(11):
        box(sc, 'frente', (0.185, 0.03, 0.84), (-0.40 + i * 0.19, -2.38, 0.42), M['esm'], 0.004)
    frasco(1.22, -2.16, 0.885, 0.085, 0.30, 3)
    frasco(1.02, -2.05, 0.885, 0.075, 0.24, 7)
    for i, (x, y, h, g) in enumerate(((-0.28, -2.12, 0.30, 0.15), (-0.06, -2.03, 0.24, -0.25))):    # bolsas de papel llenas, cerradas con un doblez
        n, m, v, fs = 40, 26, [], []
        r = np.random.default_rng(i + 4)
        fa = r.uniform(0, 6.3, 12)
        for j in range(m + 1):
            q = j / m
            for a in range(n):
                th = 2 * math.pi * a / n
                cx, cy = abs(math.cos(th)) ** 0.38 * math.copysign(1, math.cos(th)), abs(math.sin(th)) ** 0.38 * math.copysign(1, math.sin(th))
                fuelle = 1 - 0.93 * eio(clamp((q - 0.55) / 0.33))          # se afina arriba hasta quedar chata
                arr = 0.0045 * sum(math.sin(th * (2 + w) + fa[w] + q * (6 + 3 * w)) for w in range(5)) * (0.3 + q)
                v.append((cx * (0.082 + 0.006 * q) + arr * cx, cy * 0.055 * fuelle + arr * 0.7, q * h + 0.004 * math.sin(th * 3 + fa[6]) * q))
        fs = [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for j in range(m) for a in range(n)]
        bo = malla(sc, 'bolsa', v, fs, M['kraft'], suave=True)
        bo.location, bo.rotation_euler = (x, y, 0.886), (0, 0, g)
        dob = box(sc, 'doblez', (0.178, 0.011, 0.034), (0, -0.004, h - 0.012), M['kraft'], 0.003)
        dob.parent = bo
        e = malla(sc, 'et_b', [(-0.048, -0.0605, 0.055), (0.048, -0.0605, 0.055), (0.048, -0.0605, 0.103), (-0.048, -0.0605, 0.103)], [(0, 1, 2, 3)], ets[(3, 7)[i]], [(0, 0), (1, 0), (1, 1), (0, 1)])
        e.parent = bo
    bx, by, bz = 0.52, -2.12, 0.885
    box(sc, 'bal_base', (0.34, 0.16, 0.05), (bx, by, bz + 0.025), M['esm'], 0.012)
    cyl('bal_col', 0.016, 0.20, (bx, by, bz + 0.15), M['laton'], 24)
    box(sc, 'bal_brazo', (0.40, 0.018, 0.022), (bx, by, bz + 0.25), M['laton'], 0.004).rotation_euler = (0, 0.05, 0)
    for s in (-1, 1):
        cyl('bal_eje', 0.007, 0.05, (bx + s * 0.185, by, bz + 0.275 - s * 0.009), M['laton'], 16)
        cyl('bal_plato', 0.10, 0.012, (bx + s * 0.185, by, bz + 0.30 - s * 0.009), M['laton'], 48, 0.004)
    # lámparas de campana
    lamp = []
    foco = [emisivo(f'foco{i}', '#FFD79A', 0) for i in range(3)]
    for i, (x, y, z) in enumerate(((-1.05, -1.1, 2.62), (0.25, -1.35, 2.78), (1.35, -1.0, 2.62))):
        cyl('cable', 0.005, 3.7 - z - 0.1, (x, y, (3.7 + z + 0.1) / 2), M['negro'], 8)
        n, perfil = 48, [(0.022, 0.13), (0.035, 0.10), (0.05, 0.07), (0.10, 0.045), (0.155, 0.0), (0.165, -0.03)]
        v = [(x + r * math.cos(2 * math.pi * a / n), y + r * math.sin(2 * math.pi * a / n), z + h) for r, h in perfil for a in range(n)]
        o = malla(sc, 'campana', v, [(j * n + a, j * n + (a + 1) % n, (j + 1) * n + (a + 1) % n, (j + 1) * n + a) for j in range(len(perfil) - 1) for a in range(n)], M['esm'], suave=True)
        md = o.modifiers.new('s', 'SOLIDIFY')
        md.thickness = 0.004
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.034, location=(x, y, z - 0.005), segments=24, ring_count=16)
        bpy.context.active_object.data.materials.append(foco[i])
        l, _ = practica(sc, f'lamp{i}', (x, y, z - 0.05), (x, y + (0.35 if i == 0 else 0.1), 0), 0, '#FFC98A', 130, 0.8, 0.04)
        lamp.append(l)

    # almanaque: cartón con cabezal, varilla de lata, clavo, taco finito y lápiz colgando
    box(sc, 'respaldo', (0.345, 0.006, 0.52), (AX, -0.004, AZ + 0.055), M['kraft'], 0.002)
    cab = malla(sc, 'cabezal', [(AX - 0.165, -0.0085, AZ + 0.18), (AX + 0.165, -0.0085, AZ + 0.18), (AX + 0.165, -0.0085, AZ + 0.306), (AX - 0.165, -0.0085, AZ + 0.306)], [(0, 1, 2, 3)], papel('cabezal', 'cabezal.jpg', trasluz=0), [(0, 0), (1, 0), (1, 1), (0, 1)])
    box(sc, 'varilla', (0.315, 0.012, 0.016), (AX, -0.014, AZ + HH / 2 + 0.002), M['laton'], 0.003)
    cyl('clavo', 0.007, 0.02, (AX, -0.012, AZ + 0.322), M['laton'], 20, rot=(math.pi / 2, 0, 0))
    mblanca = papel('blanca', 'blanca.jpg', trasluz=0)
    q = [(AX - HW / 2, -0.0095, AZ - HH / 2), (AX + HW / 2, -0.0095, AZ - HH / 2), (AX + HW / 2, -0.0095, AZ + HH / 2), (AX - HW / 2, -0.0095, AZ + HH / 2)]
    abajo = malla(sc, 'abajo', q, [(0, 1, 2, 3)], mblanca, [(0, 0), (1, 0), (1, 1), (0, 1)])
    mhoja = papel('hoja', 'ultima.jpg', trasluz=0.22)
    hoja = Hoja(sc, mhoja)
    foto = {n: bpy.data.images.load(f'{TEX}/{n}.jpg', check_existing=True) for n in ('lluvia', 'noche', 'sabado', 'ultima', 'blanca')}
    lap = link(sc, bpy.data.objects.new('lapiz', None))
    lap.location = (AX + 0.205, -0.022, AZ + 0.19)
    cu = tubo(sc, 'hilo', [(0, 0, 0), (0.002, 0, -0.08), (0, 0, -0.155)], 0.0014, M['hilo'], 8)
    cu.parent = lap
    amar = principled('lapiz', '#E8A91E', rough=0.35, coat=0.4)
    for r, h, z, mt, vs, r2 in ((0.0055, 0.15, -0.235, amar, 6, None), (0.0057, 0.012, -0.156, M['laton'], 20, None)):
        o = cyl('lap', r, h, (0, 0, z), mt, vs)
        o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons))
        o.parent = lap
    for r1, r2, h, z, mt in ((0.0055, 0.0016, 0.016, -0.318, M['corcho']), (0.0016, 0.0002, 0.006, -0.329, M['negro'])):
        bpy.ops.mesh.primitive_cone_add(radius1=r2, radius2=r1, depth=h, location=(0, 0, z), vertices=20)
        o = bpy.context.active_object
        o.data.materials.append(mt)
        o.parent = lap

    # sombras que cuentan el día: gotas que bajan y hojas de árbol (solo se ven sus sombras)
    nada = principled('nada', '#000000', rough=1)
    gotas = []
    for i in range(70):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8)
        o = bpy.context.active_object
        s = rng.uniform(0.003, 0.0085)
        o.scale = (s, s, s * rng.uniform(1.3, 4.5))
        o.data.materials.append(nada)
        o.visible_camera = False
        gotas.append((o, rng.uniform(-0.42, 0.42), rng.uniform(0, 1.2), rng.uniform(0.10, 0.75)))
    ramas = []
    for i in range(60):
        a = rng.uniform(0, 6.28)
        s = rng.uniform(0.025, 0.055)
        o = malla(sc, 'hojita', [(-s, 0, 0), (0, 0, s * 0.45), (s, 0, 0), (0, 0, -s * 0.45)], [(0, 1, 2, 3)], nada)
        o.visible_camera = False
        ramas.append((o, rng.uniform(-0.75, 0.55), rng.uniform(-0.55, 0.75), a, rng.uniform(0.6, 1.6)))
    dura, dura_o = area(sc, 'dura', 0.05, 0, '#FFFFFF', (AX + 1.1, -2.2, AZ + 0.9), (AX, 0, AZ))
    suave, suave_o = area(sc, 'suave', 0.9, 0, '#FFFFFF', (AX - 0.9, -1.5, AZ + 0.6), (AX, 0, AZ))
    general, _ = area(sc, 'general', 2.6, 0, '#FFE3BE', (0.2, -4.2, 3.2), (0, -0.5, 1.2))
    azul, _ = area(sc, 'azul', 1.6, 0, '#7C93FF', (0.7, 1.6, 2.7), (0.2, -2.0, 0.8), sy=1.4)
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.visible_camera = False
            o.visible_transmission = False
            o.visible_glossy = o.name.startswith(('lamp', 'general', 'luz_fuego'))
    fuegos = Fuegos(sc)
    move_loose_objects(sc)
    cam, _ = camara(sc)

    def pose(t, f):
        fuegos.pose(t)
        # qué hoja se ve y cuál se está yendo
        orden = [(0, 'ultima'), (LLUVIA, 'lluvia'), (NOCHE, 'noche'), (SABADO, 'sabado'), (LOCAL, 'ultima')]
        act = [n for a, n in orden if t >= a][-1]
        nx = {'lluvia': NOCHE, 'noche': SABADO}.get(act)
        mhoja.node_tree.nodes['foto'].image = foto[act]
        abajo_n = 'blanca'
        k, u = 0.0, -1.0
        if nx and t > nx - 0.42:                        # la hoja vieja se va y descubre la siguiente
            k = eio(p01(t, nx - 0.42, 0.42)) * 0.95
            abajo_n = {'lluvia': 'noche', 'noche': 'sabado'}[act]
        mblanca.node_tree.nodes['foto'].image = foto[abajo_n]
        ob = hoja.ob
        ob.hide_render = False
        ob.location, ob.rotation_euler = (AX, -0.0125, AZ), (0, 0, 0)
        if t >= ARRANCA:
            k = 0.10 * eout(p01(t, ARRANCA, 0.5)) + 0.86 * eio(p01(t, ARRANCA + 0.45, 0.9))
            u = t - ARRANCA - 1.28
        if u >= 0:                                      # se soltó: cae meciéndose
            sw = math.sin(u * 5.2)
            ob.location = (AX + 0.05 * u + 0.11 * sw * min(1, u * 2), -0.06 - 0.30 * u, AZ + 0.05 * math.sin(min(u, 0.25) * 6) - 0.55 * u - 0.75 * u * u)
            ob.rotation_euler = (0.9 * u + 0.35 * math.sin(u * 4), 0.55 * sw * min(1, u * 2), 0.5 * u)
            hoja.forma(max(0.42, 0.96 - 0.8 * u), 0.11)
            ob.hide_render = t >= BLANCA + 0.5
        else:
            hoja.forma(k + 0.012 * math.sin(t * 1.7), 0.05)
        g = 0.10 * math.sin(t * 2.6) * (0.35 if t < ARRANCA else 0.35 + 1.0 * math.exp(-max(0, t - ARRANCA - 1.2) * 0.55) * (t > ARRANCA + 1.2))
        lap.rotation_euler = (0, g, 0)
        for o, x, z0, v in gotas:
            on = LLUVIA <= t < NOCHE
            o.hide_render = not on
            if on:                                       # a mitad de camino entre la luz y la pared
                z = (z0 - v * (t - LLUVIA) * 0.55) % 1.2 - 0.6
                p = Vector((AX, 0, AZ)).lerp(dura_o.location, 0.33)
                o.location = p + Vector((x * 0.8, 0, z * 0.7))
        for o, x, z, a, v in ramas:
            on = SABADO <= t < LOCAL
            o.hide_render = not on
            if on:
                p = Vector((AX, 0, AZ)).lerp(dura_o.location, 0.38)
                o.location = p + Vector((x + 0.03 * math.sin(t * v + a), 0, z + 0.02 * math.sin(t * v * 1.3)))
                o.rotation_euler = (0, a + 0.25 * math.sin(t * v * 1.6 + a), 0)
        # luces por momento
        L = [0.0, 0.0, 0.0]
        dura.energy = suave.energy = general.energy = azul.energy = 0
        if t < LLUVIA:
            L = [90, 60, 60]
            general.energy, suave.energy = 60, 6
        elif t < NOCHE:
            dura.energy, dura.color, suave.energy, suave.color = 75, srgb('#C9DCEF')[:3], 7, srgb('#A9C3DC')[:3]
        elif t < SABADO:
            L = [105, 0, 0]
            suave.energy, suave.color, azul.energy = 2.5, srgb('#6E86D8')[:3], 10
        elif t < LOCAL:
            dura.energy, dura.color, suave.energy, suave.color = 150, srgb('#FFDFA6')[:3], 9, srgb('#FFE9CC')[:3]
        elif t < ARRANCA:
            L = [150 if t < APAGA[i] else 0 for i in (2, 1, 0)]
            quedan = sum(1 for x in L if x)
            general.energy, azul.energy = 16 + 48 * quedan, 70
        else:
            azul.energy, general.energy, suave.energy, suave.color = 110, 34, (12 if t < FINAL else 0), srgb('#8E9DE8')[:3]
        for i in range(3):
            lamp[i].energy = L[i]
            foco[i].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 22 if L[i] else 0.0

    def cam_en(t):
        P = Vector((AX, -0.01, AZ))
        if t < LLUVIA:
            k = eio(p01(t, 0, LLUVIA))
            encuadrar(cam, (lerp(-1.12, -1.0, k), lerp(-1.02, -0.92, k), 1.50), (AX + 0.02, 0, AZ + 0.03), lens=52, fstop=1.6, foco=P)
        elif t < NOCHE:
            k = p01(t, LLUVIA, NOCHE - LLUVIA)
            encuadrar(cam, (lerp(-0.42, -0.50, k), -0.66, lerp(1.50, 1.47, k)), (AX, 0, lerp(AZ, AZ - 0.045, k)), lens=46, fstop=2.0, foco=P)
        elif t < SABADO:
            k = p01(t, NOCHE, SABADO - NOCHE)
            encuadrar(cam, (lerp(-0.92, -0.84, k), -0.62, lerp(1.72, 1.66, k)), (AX + 0.01, 0, lerp(AZ, AZ - 0.04, k)), lens=46, fstop=2.0, foco=P)
        elif t < LOCAL:
            k = p01(t, SABADO, LOCAL - SABADO)
            encuadrar(cam, (lerp(-0.60, -0.55, k), lerp(-0.62, -0.72, k), 1.56), (AX, 0, AZ - 0.03), lens=46, fstop=2.0, foco=P)
        elif t < ARRANCA:
            k = eio(p01(t, LOCAL, ARRANCA - LOCAL))
            encuadrar(cam, (lerp(0.42, 0.25, k), lerp(-5.3, -4.75, k), 1.52), (0.12, 0, 1.62), lens=38, fstop=4.0, foco=(0, 0, 1.6))
        elif t < BLANCA:
            k = eio(p01(t, ARRANCA, BLANCA - ARRANCA))
            encuadrar(cam, (lerp(-0.20, -0.12, k), lerp(-1.25, -1.4, k), 1.44), (lerp(-0.52, -0.46, k), 0, lerp(AZ, AZ - 0.02, k)), lens=44, fstop=2.0, foco=(AX, -0.03, AZ))
        elif t < FINAL:
            k = p01(t, BLANCA, FINAL - BLANCA)
            encuadrar(cam, (lerp(-0.80, -0.74, k), lerp(-1.0, -0.78, eio(k)), 1.58), (AX + 0.03, 0, AZ - 0.01), lens=46, fstop=2.0, foco=P)
        else:
            k = eout(p01(t, FINAL, DUR - FINAL), 2)
            encuadrar(cam, (lerp(0.15, 0.30, k), lerp(-3.7, -4.7, k), 1.50), (lerp(0.12, 0.14, k), 0, lerp(1.72, 1.36, k)), lens=38, fstop=3.5, foco=(0, 0, 1.6))
    return sc, pose, cam_en


def r_(s, amp):
    return (random.Random(s * 7919 + 3).random() - 0.5) * 2 * amp


if __name__ == '__main__':
    args = args_render(TOTAL, 'out/ultima/frames')
    sc, pose, cam_en = armar()
    setup_render(sc, args.w, args.h, args.samples, FPS, look='AgX - Medium High Contrast')
    sc.view_settings.exposure = 0.3
    sc.cycles.max_bounces, sc.cycles.transmission_bounces, sc.cycles.transparent_max_bounces = 10, 8, 8

    def elegir(t, f):
        pose(t, f)
        cam_en(t)
        return sc
    render_cuadros(args, FPS, elegir)
