"""Materiales con imperfección: nada de colores planos sin rugosidad variable."""
from .base import bpy, srgb

__all__ = ['principled', 'noise_rough', 'image_mat', 'ceramica', 'vidrio', 'metal', 'yeso', 'ladrillo',
           'madera', 'tela', 'emisivo', 'pantalla_secuencia']


def principled(name, color='#FFFFFF', rough=0.5, metal=0.0, coat=0.0, transm=0.0, ior=1.45, emit=None, emit_str=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.06
    b.inputs['Transmission Weight'].default_value = transm
    b.inputs['IOR'].default_value = ior
    b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit)
        b.inputs['Emission Strength'].default_value = emit_str
    return m


def noise_rough(m, base=0.35, amp=0.2, scale=40.0, bump=0.0):
    """Rugosidad con variación (desgaste, huellas) y bump opcional. Es lo que hace creíble un material."""
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = 8
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value = base - amp / 2
    mr.inputs['To Max'].default_value = base + amp / 2
    nt.links.new(n.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def image_mat(name, path, emit=0.0, rough=0.5, mapping=None):
    """Foto real como material (producto, póster, lightbox). mapping=(x, y, sx, sy) recorta/encuadra."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(path, check_existing=True)
    tex.extension = 'CLIP'
    if mapping:
        uv = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Location'].default_value = (mapping[0], mapping[1], 0)
        mp.inputs['Scale'].default_value = (mapping[2], mapping[3], 1)
        nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if emit:
        nt.links.new(tex.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emit
    return m, tex


# --- recetas probadas -------------------------------------------------------------------------
def ceramica(name, color, rough=0.3, coat=0.5, escala=14):
    """Cerámica esmaltada (podios, cicloramas, objetos de marca)."""
    return noise_rough(principled(name, color, rough=rough, coat=coat), rough, 0.12, escala)


def vidrio(name='vidrio', color='#F4F7FF', rough=0.02):
    """Vidrio de vidriera. Ojo: en cajas sin bevel NO usar shade smooth (lente «ojo de pez»)."""
    return principled(name, color, rough=rough, transm=1.0, ior=1.5)


def metal(name, color='#9C96A8', rough=0.25, anodizado=True):
    m = principled(name, color, rough=rough, metal=1.0)
    return noise_rough(m, rough, 0.08, 120) if anodizado else m


def yeso(name, color='#E9E1D8', escala=90, bump=0.25):
    """Revoque/pared: rugosidad alta con relieve."""
    return noise_rough(principled(name, color, rough=0.85), 0.85, 0.1, escala, bump=bump)


def ladrillo(name, c1='#8C5A48', c2='#6E4436', mortero='#B9ADA2', escala=6.0):
    """Vereda/pared de ladrillo con textura procedural (Brick Texture) y bump."""
    m = principled(name, c1, rough=0.8)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Color1'].default_value = srgb(c1)
    br.inputs['Color2'].default_value = srgb(c2)
    br.inputs['Mortar'].default_value = srgb(mortero)
    br.inputs['Scale'].default_value = escala
    nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.3
    nt.links.new(br.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def madera(name, c1='#7A5236', c2='#4E3322', escala=3.0, rough=0.45):
    """Madera con veta (Wave Texture) — escritorios, pisos, mostradores."""
    m = principled(name, c1, rough=rough, coat=0.15)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, 0.08, 1.0)  # veta larga a lo largo de Y
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.inputs['Scale'].default_value = escala
    wv.inputs['Distortion'].default_value = 9
    wv.inputs['Detail'].default_value = 6
    wv.inputs['Detail Roughness'].default_value = 0.6
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb(c2)
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[1].color = srgb(c1)
    ramp.color_ramp.elements[1].position = 0.85
    nt.links.new(wv.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return noise_rough(m, rough, 0.15, 60)


def tela(name, color, escala=300):
    """Tela/textil: rugosidad alta y microrelieve."""
    return noise_rough(principled(name, color, rough=0.9), 0.9, 0.05, escala, bump=0.08)


def emisivo(name, color, fuerza):
    return principled(name, color, emit=color, emit_str=fuerza)


def pantalla_secuencia(name, primera_imagen, w, h, reflejo=0.07):
    """Pantalla encendida: emisión de una imagen (se cambia por cuadro) + reflejo fresnel tenue.
    Se mapea por coordenadas de objeto: sirve para planos y para formas con esquinas redondeadas.
    Devuelve (material, nodo_imagen, nodo_emision)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    out = nt.nodes['Material Output']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(primera_imagen)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / w, 1 / h, 1)
    mp.inputs['Location'].default_value = (0.5, 0.5, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], tex.inputs['Vector'])
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    gl = nt.nodes.new('ShaderNodeBsdfGlossy')
    gl.inputs['Roughness'].default_value = 0.04
    gl.inputs['Color'].default_value = (0.55, 0.55, 0.6, 1)
    fr = nt.nodes.new('ShaderNodeLayerWeight')
    fr.inputs['Blend'].default_value = reflejo
    negro = nt.nodes.new('ShaderNodeEmission')
    negro.inputs['Strength'].default_value = 0.0
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(fr.outputs['Fresnel'], mix.inputs[0])
    nt.links.new(negro.outputs[0], mix.inputs[1])
    nt.links.new(gl.outputs[0], mix.inputs[2])
    add = nt.nodes.new('ShaderNodeAddShader')
    nt.links.new(em.outputs[0], add.inputs[0])
    nt.links.new(mix.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs['Surface'])
    return m, tex, em
