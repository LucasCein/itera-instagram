"""«El traje de otro» — una panadería vestida con un saco que no es suyo, y después con uno a medida. Lenguaje: surrealista (una sola regla rota).

  /opt/bpyenv/bin/python scripts/estudio/traje_tela.py {cg,cj,mg,mj} y sin argumentos (solo si cambia el saco; el resultado está en datos/)
  python3 scripts/estudio/traje_tex.py
  /opt/bpyenv/bin/python scripts/estudio/traje.py --out public/estudio/traje/frames      (o render/traje.json en Actions)

1 unidad = 1 m. El frente mira a -Y. La panadería mide 3 × 2,3 × 3,3. Concepto: src/estudio/traje/CONCEPTO.md.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, move_loose_objects, clamp, lerp, eio, eout, eback, p01, smooth, srgb, link, nueva_escena, ROOT
from mathutils import Vector

Q = json.load(open(os.path.join(ROOT, 'src/estudio/traje/tiempos.json')))['render']                # tiempos de la toma; el video la estira con «mapa»
TEX = os.path.join(ROOT, 'public/estudio/traje/tex')
TELA = {k: v.astype(np.float32) for k, v in np.load(os.path.join(ROOT, 'scripts/estudio/datos/traje_tela.npz')).items()}
FPS, PI = 24, math.pi
TOTAL = round(Q['dur'] * FPS)


def letra(nombre):
    return f'{TEX}/{nombre}.ttf'                  # las deja traje_tex.py


def malla(sc, nombre, vs, fs, mat, suave=True, uv=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(map(float, v)) for v in vs], [], fs)
    me.polygons.foreach_set('use_smooth', [suave] * len(fs))
    if uv is not None:
        c = me.uv_layers.new()
        for l in me.loops:
            c.data[l.index].uv = uv[l.vertex_index]
    me.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, me))


def pano(nombre, color, raya, paso=44.0):
    """Paño de lana con raya diplomática: trama fina con relieve y rayas de tiza irregulares sobre el UV."""
    m = principled(nombre, color, rough=.92)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    if 'Sheen Weight' in b.inputs:
        b.inputs['Sheen Weight'].default_value = .35
        b.inputs['Sheen Roughness'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['UV'], sep.inputs[0])

    def mate(op, a, c=None):
        n = nt.nodes.new('ShaderNodeMath')
        n.operation = op
        for i, v in enumerate((a, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    fr = mate('ABSOLUTE', mate('SUBTRACT', mate('FRACT', mate('MULTIPLY', sep.outputs[0], paso)), .5))
    linea = mate('LESS_THAN', fr, .05)
    no = nt.nodes.new('ShaderNodeTexNoise')
    no.inputs['Scale'].default_value = 90
    nt.links.new(tc.outputs['UV'], no.inputs['Vector'])
    tiza = mate('MULTIPLY', linea, mate('MULTIPLY', no.outputs[0], 1.25))
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    nt.links.new(tiza, mx.inputs[0])
    mx.inputs[6].default_value, mx.inputs[7].default_value = srgb(color), srgb(raya)
    nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    w = nt.nodes.new('ShaderNodeTexNoise')
    w.inputs['Scale'].default_value = 260
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    bu = nt.nodes.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = .35, .01
    nt.links.new(w.outputs[0], bu.inputs['Height'])
    nt.links.new(bu.outputs[0], b.inputs['Normal'])
    return m


class Saco:
    """Cuerpo, mangas, solapas, bolsillos y botones a partir de las grillas simuladas."""
    def __init__(self, M, cuerpo, m0, m1, boton, alto_solapa, dobla=False):
        self.M, self.sc = M, M.sc
        self.root = link(self.sc, bpy.data.objects.new('saco', None))
        self.C = TELA[cuerpo]
        nv, nu = self.C.shape[:2]
        self.pieza(self.C, False, M.pano, .035)
        for k in (m0, m1):
            t = TELA[k]
            self.pieza(t, True, M.pano, .035, 9)
            self.puno(t)
        n = self.normales(self.C)
        self.N = n
        z = self.C[:, 0, 2]
        self.jb = jb = int(np.argmin(np.abs(z - boton)))
        # solapas: copia de la superficie, corrida hacia afuera, con muesca
        for lado in (0, 1):
            filas = range(jb + 1, nv - 3)
            vs, uv, an = [], [], 15
            for q, j in enumerate(filas):
                t = q / (len(filas) - 1)
                a = (.05 + .44 * smooth(min(1, t / .70))) * alto_solapa     # ancho en metros, medido sobre el paño
                if t > .74:
                    a *= .70 if t < .80 else .92
                orden = range(nu) if lado == 0 else range(nu - 1, -1, -1)
                P = self.C[j, list(orden)[:70]]
                L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
                for i in range(an):
                    u = float(np.interp(a * i / (an - 1), L, np.arange(70)))
                    i0 = min(int(u), 68)
                    f = u - i0
                    p = P[i0] * (1 - f) + P[i0 + 1] * f
                    m = n[j, i0 if lado == 0 else nu - 1 - i0]
                    vs.append(p + m * (.045 + .06 * math.sin(PI * min(1, .15 + i / (an - 1) * .85))))
                    uv.append((a * i / (an - 1) / 9 + t * .03, t))
            fs = [(q * an + i, q * an + i + 1, (q + 1) * an + i + 1, (q + 1) * an + i) for q in range(len(filas) - 1) for i in range(an - 1)]
            o = malla(self.sc, 'solapa', vs, fs, M.pano2, uv=uv)
            s = o.modifiers.new('s', 'SOLIDIFY')
            s.thickness, s.offset = .03, 0
            o.parent = self.root
        # botones: uno que cierra y dos de adorno
        paso = 9 if dobla else 7
        self.bot = [self.boton(jb - k * paso, 6, .085) for k in range(3 if not dobla else 2) if jb - k * paso > 1]
        # bolsillos con tapa y pañuelo
        jp = int(nv * (.20 if not dobla else .24))
        for i0 in (17, nu - 31):
            self.parche(jp, i0, 5, 14, .035)
        self.panuelo(int(nv * .58), nu - 27)
        if not dobla:
            jj, ii = int(np.argmin(np.abs(self.C[:, nu // 2, 2] - 2.05))), nu // 2
            self.disco(self.C[jj, ii] + n[jj, ii] * .06, n[jj, ii], .24)
        if dobla:
            self.guantes((m0, m1))

    def normales(self, C):
        a, b = np.gradient(C, axis=1), np.gradient(C, axis=0)
        n = np.cross(a, b)
        return n / (np.linalg.norm(n, axis=2, keepdims=True) + 1e-9)

    def pieza(self, C, cerrado, mat, esp, ancho=26):
        nv, nu = C.shape[:2]
        vs, uv, fs = [], [], []
        cols = nu + 1 if cerrado else nu
        for j in range(nv):
            for i in range(cols):
                vs.append(C[j, i % nu])
                uv.append((i / (cols - 1) * (1 if not cerrado else .33), j / nv))
        for j in range(nv - 1):
            for i in range(cols - 1):
                fs.append((j * cols + i, j * cols + i + 1, (j + 1) * cols + i + 1, (j + 1) * cols + i))
        o = malla(self.sc, 'saco', vs, fs, mat, uv=uv)
        if cerrado:
            w = o.modifiers.new('w', 'WELD')
            w.merge_threshold = .0005
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness, s.offset = esp, 1
        o.modifiers.new('sub', 'SUBSURF').render_levels = 1
        o.parent = self.root
        return o

    def puno(self, T):
        """Puño de camisa que asoma y botones de manga."""
        c = T[-1].mean(0)
        d = c - T[-6].mean(0)
        d /= np.linalg.norm(d)
        vs = [c + (T[-1, i] - c) * r + d * s for r, s in ((.90, -.18), (.91, .0), (.91, .10), (.86, .105), (.84, -.1)) for i in range(T.shape[1])]
        n = T.shape[1]
        fs = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(4) for i in range(n)]
        malla(self.sc, 'puno', vs, fs, self.M.camisa).parent = self.root
        N = self.normales(np.concatenate([T, T[:, :1]], 1))
        k = int(np.argmax(T[-8, :, 2]))
        s = 1 if (T[-8, k] - T[-8].mean(0)) @ N[-8, k] > 0 else -1
        for j in (-6, -11, -16):
            self.disco(T[j, k] + s * N[j, k] * .06, s * N[j, k], .05)

    def guantes(self, ms):
        """Manoplas de horno: las manos en la cintura de la panadería."""
        m = self.M.im('repasador', rough=.9)
        for k, s in zip(ms, (-1, 1)):
            c = TELA[k][-1].mean(0)
            d = c - TELA[k][-8].mean(0)
            d /= np.linalg.norm(d)
            for q, (av, r, es) in enumerate(((.17, .24, (.80, .42, 1.15)), (.06, .10, (.85, .8, 1.5)))):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=24)
                o = bpy.context.active_object
                bpy.ops.object.shade_smooth()
                o.scale = es
                o.rotation_euler = Vector(d).to_track_quat('Z', 'X').to_euler()
                o.location = c + d * av + (np.array([0, -.06, .20]) if q else 0)
                o.data.materials.append(m)
                o.parent = self.root

    def disco(self, p, n, r):
        o = link(self.sc, bpy.data.objects.new('boton', self.M.boton.data))
        o.location, o.rotation_euler, o.scale = p, Vector(n).to_track_quat('Z', 'Y').to_euler(), (r / .1,) * 3
        o.parent = self.root
        return o

    def boton(self, j, i, r):
        return self.disco(self.C[j, -i] + self.N[j, -i] * .055, self.N[j, -i], r)

    def parche(self, j, i0, alto, ancho, sep):
        vs, uv = [], []
        for a in range(alto):
            for b in range(ancho):
                vs.append(self.C[j - a, i0 + b] + self.N[j - a, i0 + b] * (sep + .02 * math.sin(PI * b / (ancho - 1))))
                uv.append(((i0 + b) / 150, (j - a) / 64))
        fs = [(a * ancho + b, a * ancho + b + 1, (a + 1) * ancho + b + 1, (a + 1) * ancho + b) for a in range(alto - 1) for b in range(ancho - 1)]
        o = malla(self.sc, 'tapa', vs, fs, self.M.pano2, uv=uv)
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness, s.offset = .035, 0
        o.parent = self.root

    def panuelo(self, j, i0):
        p, n = self.C[j, i0 + 5], self.N[j, i0 + 5]
        ta = self.C[j, i0 + 10] - self.C[j, i0]
        ta /= np.linalg.norm(ta)
        up = np.cross(n, ta)
        up = up if up[2] > 0 else -up
        self.parche(j, i0, 2, 11, .035)
        for k, (dx, h, g) in enumerate(((-.07, .15, .02), (.02, .20, .035), (.10, .13, .02))):
            b = p + ta * dx + n * (.05 + g * .4)
            vs = [b - ta * .10, b + ta * .10, b + up * h + ta * .02 + n * .015, b + up * h * .5 - ta * .07 + n * .02, b + up * h * .5 + ta * .075 + n * .02]
            o = malla(self.sc, 'panuelo', vs, [(0, 1, 4, 3), (3, 4, 2)], self.M.camisa, False)
            s = o.modifiers.new('s', 'SOLIDIFY')
            s.thickness = .012
            o.parent = self.root

    def ver(self, si):
        for o in self.root.children_recursive:
            o.hide_render = not si


class Mundo:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = nueva_escena('traje')
        self.r = random.Random(5)
        self.cam, _ = camara(sc)
        self.pano = pano('pano', '#2C3A5C', '#D9DCE6')
        self.pano2 = pano('pano2', '#1F2A47', '#D9DCE6')
        self.camisa = noise_rough(principled('camisa', '#F6F1E6', rough=.8), .8, .1, 80)
        self.laton = metal('laton', '#C99A45', .25)
        self.negro = metal('hierro', '#26272B', .45)
        self.madera = madera('puerta', '#7A4A2B', '#5B341D', 7, .4)
        self.boton = self.molde_boton()
        self.panaderia()
        self.calle()
        self.grande = Saco(self, 'cg', 'mg0', 'mg1', 1.45, 1.0)
        self.b0, self.b0r = tuple(self.grande.bot[0].location), tuple(self.grande.bot[0].rotation_euler)
        self.justo = Saco(self, 'cj', 'mj0', 'mj1', 2.62, .95, True)
        self.corbata()
        self.etiqueta()
        self.metro()
        self.luces()
        move_loose_objects(sc)

    def im(self, n, **k):
        return image_mat('im_' + n, f'{TEX}/{n}.png', rough=k.pop('rough', .7), **k)[0]

    def molde_boton(self):
        m = noise_rough(principled('asta', '#6B4326', rough=.28, coat=.6), .28, .1, 20)
        n, per = 48, [(0, .012), (.072, .012), (.082, .022), (.094, .022), (.1, .012), (.096, 0), (0, 0)]
        vs = [(r * math.cos(2 * PI * a / n), r * math.sin(2 * PI * a / n), z) for r, z in per for a in range(n)]
        fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(per) - 1) for a in range(n)]
        o = malla(self.sc, 'molde', vs, fs, m)
        for x in (-.024, .024):                                # hilo en cruz
            for v in (((x, -.024), (x, .024)),):
                pass
        o.location = (0, 0, -40)
        return o

    def panaderia(self):
        sc = self.sc
        mu = yeso('muro', '#F0DFC0', 30, .35)
        zo = noise_rough(principled('zocalo', '#2F6B5E', rough=.3, coat=.4), .3, .1, 20)
        # muros con huecos: puerta al medio, vidrieras a los lados
        box(sc, 'fondo', (3.0, .12, 3.14), (0, 1.09, 1.57), mu, .01)
        for s in (-1, 1):
            box(sc, 'lado', (.12, 2.3, 3.14), (s * 1.44, 0, 1.57), mu, .01)
            box(sc, 'pilar', (.14, .14, 2.2), (s * 1.43, -1.08, 1.1), mu, .01)
            box(sc, 'pilar', (.10, .14, 2.2), (s * .50, -1.08, 1.1), mu, .01)
            box(sc, 'antep', (.86, .16, .62), (s * .96, -1.08, .31), zo, .012)
            box(sc, 'alfeizar', (.92, .26, .05), (s * .96, -1.12, .64), self.camisa, .012)
            self.vidriera(s * .96)
        box(sc, 'dintel', (3.0, .14, .96), (0, -1.08, 2.66), mu, .01)
        box(sc, 'techo', (2.86, 2.16, .08), (0, 0, 3.12), mu, .02)
        box(sc, 'pisoint', (2.8, 2.1, .06), (0, 0, .03), madera('pisoint', '#B98350', '#A06C3E', 5), 0)
        # puerta de madera con vidrio
        for x in (-.41, .41):
            box(sc, 'hoja', (.10, .06, 2.1), (x, -1.06, 1.08), self.madera, .01)
        for z, h in ((.28, .46), (2.05, .14), (1.0, .08)):
            box(sc, 'hoja', (.74, .06, h), (0, -1.06, z), self.madera, .01)
        self.vid = vidrio('vid')
        box(sc, 'vp', (.72, .012, 1.5), (0, -1.06, 1.25), self.vid)
        cyl('manija', .018, .34, (.36, -1.13, 1.12), self.laton, 20, .004)
        box(sc, 'umbral', (1.0, .3, .06), (0, -1.2, .05), noise_rough(principled('marmol', '#DDD6CB', rough=.3), .3, .1, 9), .01)
        # el tanque de agua: la cabeza del que lleva el traje
        g = noise_rough(principled('tanque', '#C9CDD0', rough=.55), .55, .15, 14)
        per = [(0, 3.86), (.40, 3.86), (.45, 3.90), (.45, 4.52), (.43, 4.58), (.30, 4.70), (.16, 4.74), (.16, 4.80), (0, 4.82)]
        n = 64
        vs = [((r + (.010 * math.sin(z * 60) if .44 < r else 0)) * math.cos(2 * PI * a / n), r * math.sin(2 * PI * a / n), z) for r, z in per for a in range(n)]
        malla(sc, 'tanque', vs, [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(per) - 1) for a in range(n)], g)
        for z in (4.00, 4.46):
            bpy.ops.mesh.primitive_torus_add(major_radius=.452, minor_radius=.012, location=(0, 0, z), major_segments=64)
            bpy.context.active_object.data.materials.append(g)
        t = text_obj('cartel', 'PAN', .34, .012, principled('rojo', '#B3261E', rough=.4), font=letra('caprasimo'))
        act = bpy.context.scene                                  # la malla se pide en la escena activa
        if t.name not in act.collection.objects:
            act.collection.objects.link(t)
        dg = bpy.context.evaluated_depsgraph_get()
        dg.update()
        me = bpy.data.meshes.new_from_object(t.evaluated_get(dg))
        t.hide_render = True
        t = link(sc, bpy.data.objects.new('rotulo', me))
        t.location, t.rotation_euler = (0, 0, 4.115), (PI / 2, 0, 0)
        c = np.array([v.co for v in t.data.vertices])            # el rótulo se curva sobre el tanque
        for v, (x, y, z) in zip(t.data.vertices, c - [(c[:, 0].min() + c[:, 0].max()) / 2, 0, 0]):
            v.co = (.462 * math.sin(x / .462), y, .462 * math.cos(x / .462) + z)
        cyl('cuello', .52, .50, (0, 0, 3.62), self.camisa, 64, .03)   # cuello de la camisa
        for s in (-1, 1):                                             # puntas del cuello
            vs = [(s * .02, -.60, 3.80), (s * .46, -.40, 3.88), (s * .50, -.62, 3.48), (s * .14, -.70, 3.62)]
            o = malla(sc, 'punta', vs, [(0, 1, 2, 3)], self.camisa, False)
            o.modifiers.new('s', 'SOLIDIFY').thickness = .025
        tubo(sc, 'cano', [(.42, .1, 4.0), (.75, .2, 4.0), (.8, .3, 3.7), (.8, .3, 3.3)], .025, self.negro)

    def vidriera(self, x):
        sc, r = self.sc, self.r
        ma = madera('estante', '#C59058', '#A06C3E', 6)
        co = [noise_rough(principled(f'pan{i}', c, rough=.75), .75, .2, 25, .5) for i, c in enumerate(('#B8692B', '#CF8A3D', '#9A5120', '#E2B06A'))]
        for z in (.72, 1.18, 1.64):
            box(sc, 'est', (.82, .5, .03), (x, -.78, z), ma, .006)
            tipo = r.randrange(3)
            for k in range(5 if tipo else 7):
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=.09)
                o = bpy.context.active_object
                o.data.materials.append(r.choice(co))
                bpy.ops.object.shade_smooth()
                if tipo:
                    o.scale, o.location = (1.0, 1.15, .72), (x - .32 + k * .16, -.90 + r.uniform(-.02, .04), z + .075)
                else:
                    o.scale, o.location, o.rotation_euler = (.48, 2.3, .45), (x - .33 + k * .11, -.80, z + .055), (.0, 0, r.uniform(-.08, .08))
        box(sc, 'vv', (.84, .012, 1.5), (x, -1.07, 1.42), vidrio('vv'))
        box(sc, 'marco', (.88, .05, .04), (x, -1.08, 2.17), self.madera, .006)
        for s in (-1, 1):
            box(sc, 'marco', (.04, .05, 1.5), (x + s * .42, -1.08, 1.42), self.madera, .006)

    def calle(self):
        sc, r = self.sc, self.r
        # vereda de vainillas, cordón y asfalto
        ta = [noise_rough(principled(f'vain{i}', c, rough=.7), .7, .15, 12, .15) for i, c in enumerate(('#C9BDA8', '#BFB29C', '#D2C7B4'))]
        for i in range(-18, 19):
            for j in range(-13, 5):
                box(sc, 'losa', (.394, .394, .06), (i * .4, j * .4 - .2, -.03 + r.uniform(-.004, .004)), r.choice(ta), .008, 2)
        box(sc, 'cordon', (16, .22, .24), (0, -5.72, -.12), noise_rough(principled('cordon', '#A8A297', rough=.8), .8, .1, 9, .3), .03)
        box(sc, 'asfalto', (30, 14, .1), (0, -12.8, -.23), noise_rough(principled('asfalto', '#3A3B40', rough=.62), .55, .3, 40, .5), 0)
        # vecinos
        la = yeso('ladr', '#A65A40', 30, .4)
        re = yeso('vecino', '#D98B6A', 30, .4)
        box(sc, 'v1', (3.4, 4, 6.2), (-5.9, 1.2, 3.1), la, .01)
        box(sc, 'v2', (3.4, 4, 5.2), (5.9, 1.2, 2.6), re, .01)
        box(sc, 'v3', (20, .3, 4.2), (0, 3.6, 2.1), yeso('mediana', '#B9A58A', 20, .5), .01)
        for x, z, m in ((-5.9, 3.9, self.madera), (5.9, 3.5, self.madera), (-5.9, 1.3, self.negro), (5.9, 1.1, self.madera)):
            y = -.84
            box(sc, 'vano', (1.3, .12, 1.8), (x, y, z), self.camisa, .02)
            for k in range(14):
                box(sc, 'tab', (1.1, .03, .10), (x, y - .07, z - .8 + k * .123), m, .006).rotation_euler = (.35, 0, 0)
        for k, x in enumerate((-4.3, 4.2)):                       # macetas con planta
            cyl('maceta', .24, .4, (x, -1.0, .2), noise_rough(principled('barro', '#B0573A', rough=.8), .8, .1, 20), 40, .03)
            ho = noise_rough(principled('hoja', '#3F7A45', rough=.45), .45, .1, 9)
            for a in range(46):
                g, e, h = r.uniform(0, 6.28), r.uniform(.3, 1.2), r.uniform(.35, .75)
                b = (x + math.cos(g) * .06, -1.0 + math.sin(g) * .06, .4)
                p1 = (b[0] + math.cos(g) * h * math.sin(e) * .5, b[1] + math.sin(g) * h * math.sin(e) * .5, .4 + h * .75)
                p2 = (b[0] + math.cos(g) * h * math.sin(e) * 1.05, b[1] + math.sin(g) * h * math.sin(e) * 1.05, .4 + h * math.cos(e) + .1)
                w = (-math.sin(g) * .035, math.cos(g) * .035)
                malla(sc, 'h', [b, (p1[0] + w[0], p1[1] + w[1], p1[2]), p2, (p1[0] - w[0], p1[1] - w[1], p1[2])], [(0, 1, 2, 3)], ho)
        for z, d in ((5.3, .5), (5.0, .7)):                         # cables
            tubo(sc, 'cable', [(-9, 1, z + .4), (-3, .6, z - d * .4), (3, .6, z - d * .4), (9, 1, z + .4)], .012, self.negro)
        # pizarra y cajón de pan en la vereda
        e = link(sc, bpy.data.objects.new('piz', None))
        e.location, e.rotation_euler = (1.0, -1.75, 0), (0, 0, -.28)
        for s in (1, -1):
            p = plano_foto('pz', self.im('pizarra'), .62, .44, (0, s * -.12, .52), (PI / 2 - s * .22, 0, 0 if s > 0 else PI))
            p.parent = e
            for x in (-.30, .30):
                box(sc, 'pata', (.04, .03, .86), (x, s * -.12, .42), self.madera, .005).parent = e
        self.pizarra = e

    def corbata(self):
        sc = self.sc
        m = self.im('corbata')
        filas = [(3.70, .10), (3.62, .13), (3.52, .085), (3.2, .11), (2.8, .15), (2.42, .19), (2.22, .20), (2.02, .0)]
        P = np.array([(z, w) for z, w in filas])
        zs = np.linspace(3.70, 2.02, 40)
        vs, uv, n = [], [], 9
        for z in zs:
            w = np.interp(-z, -P[:, 0], P[:, 1])
            for i in range(n):
                u = i / (n - 1) * 2 - 1
                nudo = .06 * math.exp(-((z - 3.62) / .08) ** 2)
                vs.append((u * w + .03 * math.sin(z * 2.2), -.70 - .56 * smooth((3.62 - z) / .5) - nudo - .035 * (1 - u * u), z))
                uv.append((u * w + .5, z * .5 % 1))
        o = malla(sc, 'corbata', vs, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(39) for i in range(n - 1)], m, uv=uv)
        o.modifiers.new('s', 'SOLIDIFY').thickness = .02
        self.corb = o

    def etiqueta(self):
        """Etiqueta colgada de la manga que se arrastra."""
        c = TELA['mg1'][-1]
        p = c[int(np.argmax(c[:, 2]))]
        self.boca = c.mean(0)
        e = link(self.sc, bpy.data.objects.new('etq', None))
        e.location, e.rotation_euler = (p[0] + .10, p[1] - .13, p[2] + .02), (-.10, 0, .16)
        q = plano_foto('eq', self.im('etiqueta', rough=.85), .58, .36, (0, 0, -.30), (PI / 2, 0, 0))
        q.modifiers.new('s', 'SOLIDIFY').thickness = .012
        q.parent = e
        tubo(self.sc, 'hilo', [(-.02, .14, .02), (0, .03, .0), (0, -.004, -.13)], .007, self.laton).parent = e
        self.etq = e

    def metro(self):
        """Cinta métrica que da la vuelta a la panadería: se dibuja con el modificador de construcción por UV."""
        n, pts = 220, []
        for i in range(n):
            a = -PI / 2 - .5 + (2 * PI + .9) * i / (n - 1)
            c, s = math.cos(a), math.sin(a)
            r = (abs(c / 2.10) ** 5 + abs(s / 1.76) ** 5) ** (-1 / 5)
            pts.append((r * c, r * s - (.03 if i > n * .8 else 0), 2.05 + .10 * math.sin(a * 2 + .6) - (.35 * max(0, (i / n - .9) / .1) ** 2)))
        vs, uv = [], []
        L = 0
        for i, p in enumerate(pts):
            L += math.dist(p, pts[i - 1]) if i else 0
            for z in (-.075, .075):
                vs.append((p[0], p[1], p[2] + z))
                uv.append((L / 3.0, .5 + z / .15))
        self.metro_m = self.im('metro', rough=.5)
        self.mt = malla(self.sc, 'metro', vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n - 1)], self.metro_m, uv=uv)
        self.mt.modifiers.new('s', 'SOLIDIFY').thickness = .008
        b = self.mt.modifiers.new('b', 'BUILD')
        self.mt.modifiers.move(1, 0)
        b.frame_start, b.frame_duration = 0, 1000
        self.mtb = b

    def luces(self):
        sc = self.sc
        cielo_degradado(sc, '#FFD9A6', '#7FB0DA', .75)
        l = bpy.data.lights.new('sol', 'SUN')
        l.energy, l.angle, l.color = 4.2, math.radians(1.6), srgb('#FFD7A0')[:3]
        self.sol = link(sc, bpy.data.objects.new('sol', l))
        self.sol.rotation_euler = (math.radians(56), 0, math.radians(-38))
        for x, e in ((-.96, 26), (.96, 26), (0, 30)):
            area(sc, 'int', .7, e, '#FFC27A', (x, -.75, 2.12), (x, -.8, 0))
        practica(sc, 'cart', (0, -1.75, 3.35), (0, -1.15, 2.7), 60, '#FFD9A8', 80)

    # ------------------------------------------------------------------ película
    def pose(self, f):
        self.sc.frame_set(f)
        t = f / FPS
        T = Q
        justo = t >= T['justo']
        self.grande.ver(not justo)
        self.justo.ver(justo)
        self.etq.hide_render = justo
        for o in self.etq.children_recursive:
            o.hide_render = justo
        self.corb.hide_render = False
        for o in self.pizarra.children_recursive:
            o.hide_render = not justo
        k = p01(t, T['metro'], T['justo'] - T['metro'] - .1)
        self.mt.hide_render = not (T['metro'] <= t < T['justo'] + .0)
        self.mtb.frame_start, self.mtb.frame_duration = f - max(1, eio(k) * 1000), 1000
        # vida: la corbata y la etiqueta se mueven con el aire; el botón tiembla, no aguanta y sale volando
        g = .045 * math.sin(t * 2.3) + .02 * math.sin(t * 5.1)
        self.corb.rotation_euler = (0, g, 0)
        self.corb.location = (-3.7 * math.sin(g), 0, 3.7 * (1 - math.cos(g)))
        self.etq.rotation_euler = (-.10, .10 * math.sin(t * 3.1), .16)
        b, u = self.grande.bot[0], t - T['puerta']
        base = Vector(self.b0)
        if 0 <= u:
            q = max(0, u - 1.05)
            tem = .012 * min(1, u) * math.sin(u * 70) if not q else 0
            b.location = base + Vector((tem + q * .5, -q * 5.2, q * 2.6 - 4.9 * q * q + tem * .5))
            b.rotation_euler = (self.b0r[0] + q * 9, self.b0r[1] + q * 5, self.b0r[2])
        else:
            b.location, b.rotation_euler = base, self.b0r
        j = p01(t, T['justo'], .45)
        self.justo.root.scale = (lerp(.93, 1, eback(j)),) * 2 + (lerp(1.03, 1, eback(j)),)
        cam = self.cam
        for a, b, fn in self.planos():
            if a <= t < b or (t >= b and b >= Q['dur']):
                fn((t - a) / (b - a))
                break

    def planos(self):
        T, cam, B = Q, self.cam, Vector(map(float, self.boca))
        return [
            (0, T['otro'], lambda k: dolly(cam, k, (-.6, -9.4, .7), (-.2, -8.0, .9), (0, 0, 2.35), lens=39, fstop=5.6, foco=(0, -1.3, 2))),
            (T['otro'], T['mangas'], lambda k: grua(cam, k, B + Vector((.2, -1.5, .12)), B + Vector((.6, -2.5, .5)), B + Vector((0, 0, .02)), B + Vector((-.3, .6, .3)), lens=40, fstop=4, foco=B)),
            (T['mangas'], T['puerta'], lambda k: grua(cam, k, (-4.6, -7.4, 1.0), (-3.6, -7.8, .9), (-2.4, -2.4, .6), (-1.6, -2.0, 1.5), lens=34, fstop=5.6)),
            (T['puerta'], T['boton'], lambda k: dolly(cam, k, (1.0, -4.8, 1.2), (.5, -3.7, 1.35), (0, -1.6, 1.40), lens=48, fstop=2.8, foco=(0, -1.7, 1.45))),
            (T['boton'], T['generico'], lambda k: grua(cam, k, (1.9, 3.05, 1.7), (1.1, 3.3, 2.1), (.1, 1.6, 2.0), (.1, 1.6, 2.05), lens=26, fstop=4)),
            (T['vos'], T['metro'], lambda k: dolly(cam, k, (-1.7, -4.6, 2.2), (-1.2, -3.9, 2.4), (0, -.4, 3.75), lens=42, fstop=2.8, foco=(0, -.6, 3.9))),
            (T['generico'], T['vos'], lambda k: dolly(cam, k, (3.2, -8.0, 3.4), (2.0, -9.0, 2.8), (0, 0, 2.0), lens=38, fstop=5.6, foco=(0, -1.3, 2))),
            (T['metro'], T['justo'], lambda k: grua(cam, k, (-2.6, -6.4, 2.2), (1.7, -7.0, 2.0), (0, 0, 2.2), (0, 0, 2.15), lens=40, fstop=4, foco=(0, -1.5, 2))),
            (T['justo'], T['dur'], lambda k: dolly(cam, eout(k), (.5, -7.2, .9), (0, -8.9, 1.05), (0, 0, 2.30), lens=39, fstop=5.6, foco=(0, -1.3, 2))),
        ]


if __name__ == '__main__':
    args = args_render(TOTAL, os.path.join(ROOT, 'public/estudio/traje/frames'))
    M = Mundo()
    setup_render(M.sc, args.w, args.h, args.samples)
    M.sc.cycles.max_bounces = 6
    os.makedirs(args.out, exist_ok=True)
    for f in cuadros(args):
        p = os.path.join(args.out, f'{f:04d}.png')
        if os.path.exists(p) and not args.force:
            continue
        M.pose(f)
        M.sc.render.filepath = p
        bpy.ops.render.render(write_still=True, scene=M.sc.name)
        print('cuadro', f, flush=True)
