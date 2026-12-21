"""Iluminación: esquema clave/recorte/relleno con lámparas de área, prácticas motivadas y cielo."""
from .base import bpy, math, srgb, link, aim

__all__ = ['area', 'rig_estudio', 'set_rig', 'practica', 'cielo_degradado', 'cielo_color']


def area(sc, name, size, energy, color, loc, tgt, sy=None, shape='RECTANGLE', spread=None):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape = shape
    l.size = size
    if sy:
        l.size_y = sy
    l.energy = energy
    l.color = srgb(color)[:3]
    if spread:
        l.spread = math.radians(spread)
    o = link(sc, bpy.data.objects.new(name, l))
    o.location = loc
    aim(o, tgt)
    return l, o


def rig_estudio(sc):
    """Las 4 luces del set de producto de la vidriera v2. Se reprograman por plano con set_rig.
    key = clave cálida grande; rim = recorte de color (separa el objeto del fondo); fill = relleno suave;
    moon = cenital fría para escenas de noche."""
    return {
        'key': area(sc, 'key', 3.0, 900, '#FFF4EA', (-3.0, 3.0, 4.0), (0, 0, 1), sy=1.5, spread=90),
        'rim': area(sc, 'rim', 2.0, 900, '#9D7BFF', (3.0, -3.0, 3.0), (0, 0, 1), sy=4, spread=50),
        'fill': area(sc, 'fill', 5.0, 200, '#DCD3FF', (3.5, 4.0, 1.0), (0, 0, 1)),
        'moon': area(sc, 'moon', 1.0, 0, '#7FA2FF', (0, 0, 6), (0, 0, 0), shape='DISK'),
    }


def set_rig(rig, key, rim, fill, moon=0, keyc='#FFF4EA', rimc='#9D7BFF', keypos=None, rimpos=None, target=(0, 0, 1)):
    """Regla de la v2: cada plano reubica la clave y el recorte respecto de la cámara (no se ilumina «todo igual»)."""
    (kl, ko), (rl, ro), (fl, fo), (ml, mo) = rig['key'], rig['rim'], rig['fill'], rig['moon']
    kl.energy, rl.energy, fl.energy, ml.energy = key, rim, fill, moon
    kl.color = srgb(keyc)[:3]
    rl.color = srgb(rimc)[:3]
    if keypos:
        ko.location = keypos
    if rimpos:
        ro.location = rimpos
    for o in (ko, ro, fo):
        aim(o, target)


def practica(sc, name, loc, tgt, energy=300, color='#FFD9A8', angulo=70, suave=0.6, radio=0.05):
    """Luz práctica (aplique, lámpara colgante, spot de vidriera): justifica la luz dentro del cuadro."""
    l = bpy.data.lights.new(name, 'SPOT')
    l.energy = energy
    l.color = srgb(color)[:3]
    l.spot_size = math.radians(angulo)
    l.spot_blend = suave
    l.shadow_soft_size = radio
    o = link(sc, bpy.data.objects.new(name, l))
    o.location = loc
    aim(o, tgt)
    return l, o


def cielo_degradado(sc, abajo='#F2A66B', arriba='#2B2350', fuerza=1.0):
    """Mundo con degradé vertical (atardecer, amanecer, «hora azul»). Devuelve el nodo Background."""
    w = bpy.data.worlds.new(sc.name + '_cielo')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.45
    ramp.color_ramp.elements[0].color = srgb(abajo)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = srgb(arriba)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = fuerza
    return bg


def cielo_color(sc, color='#1A1430', fuerza=0.3):
    w = bpy.data.worlds.new(sc.name + '_mundo')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = srgb(color)
    bg.inputs['Strength'].default_value = fuerza
    return bg
