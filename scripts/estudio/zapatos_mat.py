"""Arma en Blender los zapatos de calzado.py: materiales con uso, costuras, ojales y cordones. Lo usa zapatos.py."""
import math
import os

import numpy as np
from itera3d import *  # noqa: F401,F403
from itera3d.base import bpy, link, srgb, ROOT

MALLAS = os.path.join(ROOT, 'public/estudio/zapatos/mallas')


def malla(sc, nombre, v, f, mats, masc=None):
    me = bpy.data.meshes.new(nombre)
    me.vertices.add(len(v))
    me.vertices.foreach_set('co', v.astype(np.float32).ravel())
    me.loops.add(len(f) * 3)
    me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3, dtype=np.int32))
    me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    for m in mats:
        me.materials.append(m)
    if masc is not None:
        me.polygons.foreach_set('material_index', np.minimum(np.median(masc[f], axis=1).astype(np.int32), len(mats) - 1))
    me.update()
    me.validate()
    return link(sc, bpy.data.objects.new(nombre, me))


def cuero(nombre, color, gasto, rough=0.5, grano=95, relieve=0.10, coat=0.0, polvo=None, manchas=None, ondas=0.16):
    """Cuero: dos tonos por zonas, poro fino, brillo desparejo; polvo en la parte baja y salpicaduras opcionales."""
    m = principled(nombre, color, rough=rough, coat=coat)
    nt = m.node_tree
    b, L, N = nt.nodes['Principled BSDF'], nt.links.new, nt.nodes.new
    co = N('ShaderNodeTexCoord').outputs['Object']

    def ruido(esc, det=6, rug=0.6, dist=0.0):
        n = N('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value, n.inputs['Distortion'].default_value = esc, det, rug, dist
        L(co, n.inputs['Vector'])
        return n.outputs['Fac']

    def rampa(x, a, c, v0=0.0, v1=1.0):
        r = N('ShaderNodeMapRange')
        L(x, r.inputs['Value'])
        for k, v in (('From Min', a), ('From Max', c), ('To Min', v0), ('To Max', v1)):
            r.inputs[k].default_value = v
        return r.outputs[0]

    def mezcla(f, a, c):
        x = N('ShaderNodeMix')
        x.data_type = 'RGBA'
        L(f, x.inputs[0])
        for i, v in ((6, a), (7, c)):
            if isinstance(v, str):
                x.inputs[i].default_value = srgb(v)
            else:
                L(v, x.inputs[i])
        return x.outputs[2]
    col = mezcla(rampa(ruido(2.6, 8, 0.65, 0.4), 0.42, 0.68), color, gasto)
    geo = N('ShaderNodeNewGeometry')
    col = mezcla(rampa(geo.outputs['Pointiness'], 0.515, 0.56, 0, 0.75), col, gasto)      # cantos gastados
    sep = N('ShaderNodeSeparateXYZ')
    L(co, sep.inputs[0])
    rg = rampa(ruido(7), 0.3, 0.75, rough - 0.12, rough + 0.16)
    if polvo:
        su = N('ShaderNodeMath')
        su.operation = 'MULTIPLY'
        L(rampa(sep.outputs['Z'], 0.75, 0.25), su.inputs[0])
        L(rampa(ruido(5, 9, 0.7), 0.35, 0.7), su.inputs[1])
        col = mezcla(su.outputs[0], col, polvo)
    if manchas:
        for col_m, esc, u in manchas:
            v = N('ShaderNodeTexVoronoi')
            v.inputs['Scale'].default_value = esc
            v.inputs['Randomness'].default_value = 1
            de = N('ShaderNodeVectorMath')                                               # gotas irregulares, no círculos
            de.operation = 'MULTIPLY_ADD'
            nz = N('ShaderNodeTexNoise')
            nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = esc * 1.7, 4
            L(co, nz.inputs['Vector'])
            L(nz.outputs['Color'], de.inputs[0])
            de.inputs[1].default_value = (0.9 / esc,) * 3
            L(co, de.inputs[2])
            L(de.outputs[0], v.inputs['Vector'])
            r = N('ShaderNodeSeparateColor')
            L(v.outputs['Color'], r.inputs[0])
            t = N('ShaderNodeMath')                                                      # radio distinto en cada gota
            t.operation = 'MULTIPLY_ADD'
            L(rampa(r.outputs[0], u, 1.0), t.inputs[0])
            t.inputs[1].default_value, t.inputs[2].default_value = 0.42, 0.0
            le = N('ShaderNodeMath')
            le.operation = 'LESS_THAN'
            L(v.outputs['Distance'], le.inputs[0])
            L(t.outputs[0], le.inputs[1])
            col = mezcla(le.outputs[0], col, col_m)
    L(col, b.inputs['Base Color'])
    L(rg, b.inputs['Roughness'])
    vo = N('ShaderNodeTexVoronoi')
    vo.inputs['Scale'].default_value = grano
    L(co, vo.inputs['Vector'])
    b1, b2 = N('ShaderNodeBump'), N('ShaderNodeBump')
    b1.inputs['Strength'].default_value, b1.inputs['Distance'].default_value = relieve, 0.02
    b2.inputs['Strength'].default_value, b2.inputs['Distance'].default_value = ondas, 0.03
    L(vo.outputs['Distance'], b1.inputs['Height'])
    L(ruido(16, 10, 0.7), b2.inputs['Height'])
    L(b1.outputs[0], b2.inputs['Normal'])
    L(b2.outputs[0], b.inputs['Normal'])
    return m


def lona(nombre, color, gasto, esc=70, polvo=None):
    """Tela tejida: trama y urdimbre en relieve."""
    m = cuero(nombre, color, gasto, rough=0.9, grano=200, relieve=0.02, polvo=polvo)
    nt = m.node_tree
    b, L, N = nt.nodes['Principled BSDF'], nt.links.new, nt.nodes.new
    co = N('ShaderNodeTexCoord').outputs['Object']
    alt = None
    for eje in ('X', 'Z'):
        w = N('ShaderNodeTexWave')
        w.wave_type, w.bands_direction = 'BANDS', eje
        w.inputs['Scale'].default_value = esc / 6
        w.inputs['Distortion'].default_value = 0.3
        L(co, w.inputs['Vector'])
        if alt is None:
            alt = w.outputs['Fac']
        else:
            x = N('ShaderNodeMath')
            x.operation = 'MAXIMUM'
            L(alt, x.inputs[0])
            L(w.outputs['Fac'], x.inputs[1])
            alt = x.outputs[0]
    bp = N('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.35, 0.01
    L(alt, bp.inputs['Height'])
    L(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Sheen Weight'].default_value = 0.25
    return m


def tubo_np(nombre, sc, caminos, radio, mat, plano=1.0, res=3):
    cu = bpy.data.curves.new(nombre, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u, cu.use_fill_caps = '3D', radio, res, 6, True
    for c in caminos:
        c = np.asarray(c, float)
        s = cu.splines.new('NURBS' if len(c) > 2 else 'POLY')
        s.points.add(len(c) - 1)
        s.points.foreach_set('co', np.c_[c, np.ones(len(c))].ravel())
        if len(c) > 2:
            s.order_u, s.use_endpoint_u = 4, True
    cu.materials.append(mat)
    return link(sc, bpy.data.objects.new(nombre, cu))


def mono(nudo, alto=0.0, semilla=1, piso=None, largo=0.42):
    """Moño: dos orejas que caen a los costados y dos puntas. Recorridos en coordenadas del zapato."""
    p, n = nudo[:3], nudo[3:] / np.linalg.norm(nudo[3:])
    r = np.random.default_rng(semilla)
    caer = np.array([0.35, 0, -1.0])                                         # para donde tira el peso, sobre la superficie
    ad = caer - n * (caer @ n)
    ad /= np.linalg.norm(ad)
    la = np.cross(n, ad)
    P = p + n * 0.075
    cam = []
    for s in (-1, 1):
        g = largo * r.uniform(0.92, 1.1)
        cam.append([P, P + la * s * g * .3 + n * .10 + ad * .02, P + la * s * g * .75 + n * .07 + ad * .16, P + la * s * g * 1.0 - n * .10 + ad * .24,
                    P + la * s * g * .82 - n * .06 + ad * .30, P + la * s * g * .35 + n * .03 + ad * .14, P + n * .01])
        q = r.uniform(0.9, 1.15)
        cam.append([P, P + la * s * .10 + n * .06 + ad * .10, P + la * s * .20 + n * .01 + ad * .26 * q, P + la * s * .31 - n * .09 + ad * .42 * q, P + la * s * .36 - n * .23 + ad * .55 * q])
    # el nudo: una vuelta corta que lo aprieta
    cam.append([P - la * .055 - n * .03 + ad * .03, P - la * .05 + n * .05, P + la * .0 + n * .068 + ad * .01, P + la * .05 + n * .05 + ad * .02, P + la * .055 - n * .03])
    return cam


MATS = {}


def materiales(tipo, variante):
    k = (tipo, variante)
    if k in MATS:
        return MATS[k]
    if tipo == 'borcego':
        r = dict(corte=[cuero('nobuk', '#6E4A2A', '#A17E55', 0.62, relieve=0.14, polvo='#B7A892', manchas=[('#D9D2C4', 7, 0.84), ('#D9D2C4', 15, 0.84), ('#7E9AA8', 5, 0.93)]),
                        cuero('lengueta', '#7A4E26', '#A87B46', 0.7), lona('forro', '#4A3A2A', '#5C4A36')],
                 suela=cuero('goma', '#2B2320', '#4A403A', 0.72, grano=160, relieve=0.05, polvo='#9C9082'), vira=cuero('vira', '#C79A5E', '#A67A44', 0.6, polvo='#B7A892'),
                 hilo=principled('hilo', '#E8D3A6', rough=0.8), ojal=metal('ojal', '#A98B52', 0.32), cordon=lona('cordon', '#5B4024', '#C9A565', 160), r=0.030)
    elif tipo == 'zapatilla':
        c = {'negra': ('#26272E', '#4A4B55', '#E9E4D8', '#EFEAE0'), 'nena': ('#B3324A', '#CC5D70', '#F0EBE0', '#F4EFE6')}[variante]
        goma = cuero('goma_' + variante, c[2], '#CFC5B2', 0.5, grano=150, relieve=0.03, ondas=0.03, polvo='#A89C8A' if variante == 'negra' else None)
        r = dict(corte=[lona('lona_' + variante, c[0], c[1]), lona('leng_' + variante, c[0], c[1]), lona('forro_' + variante, '#D9D2C4', '#BDB4A2'), goma],
                 suela=goma, tira=principled('tira_' + variante, '#23242A' if variante == 'negra' else '#7A2036', rough=0.5),
                 hilo=principled('hilo_' + variante, '#EDE7DA', rough=0.8), ojal=metal('ojal_' + variante, '#C9C6C0', 0.22), cordon=lona('cordon_' + variante, c[3], '#D8D0C0', 160), r=0.027)
    else:
        r = dict(corte=[cuero('charol', '#E9E4DA', '#D3CBBC', 0.32, grano=120, relieve=0.05, coat=0.3, ondas=0.06), cuero('ribete', '#DDD6C9', '#C6BDAC', 0.5), lona('forro_z', '#B9AE9C', '#9F9482')],
                 suela=cuero('madera_z', '#5A4636', '#7A6350', 0.6, grano=60, relieve=0.04, ondas=0.05, polvo='#B7A892'), hilo=principled('hilo_z', '#A89D8A', rough=0.8))
    MATS[k] = r
    return r


def calzado(sc, tipo, variante='', izquierdo=False, semilla=1, sin_mono=False):
    """Devuelve un Empty con el zapato adentro (origen en el talón, punta hacia +x)."""
    tipo, _, v2 = tipo.partition(':')
    variante = variante or v2 or {'zapatilla': 'negra'}.get(tipo, '')
    M = materiales(tipo, variante)
    d = np.load(f'{MALLAS}/{tipo}.npz')
    x = np.load(f'{MALLAS}/{tipo}_det.npz')
    raiz = link(sc, bpy.data.objects.new(f'{tipo}_{semilla}', None))
    obs = [malla(sc, 'corte', d['corte_v'], d['corte_f'], M['corte'], d['corte_m'].astype(int)), malla(sc, 'suela', d['suela_v'], d['suela_f'], [M['suela']])]
    for k in ('vira', 'tira'):
        if f'{k}_v' in d:
            obs.append(malla(sc, k, d[f'{k}_v'], d[f'{k}_f'], [M[k]]))
    obs.append(tubo_np('costura', sc, [c.reshape(2, 3) for c in x['costura']], 0.0085, M['hilo'], res=1))
    if 'ojal' in x:
        for o in x['ojal']:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.040, minor_radius=0.013, major_segments=28, minor_segments=10)
            t = bpy.context.active_object
            t.location = o[:3] + o[3:] * 0.004
            import mathutils
            t.rotation_euler = mathutils.Vector(o[3:]).to_track_quat('Z', 'Y').to_euler()
            t.data.materials.append(M['ojal'])
            bpy.ops.object.shade_smooth()
            obs.append(t)
        cam = [x[k] for k in x.files if k.startswith('cordon')]
        if not sin_mono:
            cam += mono(x['nudo'], semilla=semilla)
        obs.append(tubo_np('cordones', sc, cam, M['r'], M['cordon']))
    move_loose_objects(sc)
    for o in obs:
        o.parent = raiz
    if izquierdo:
        raiz.scale.y = -1
    return raiz
