"""Primitivas con biseles: ningún borde de 90° perfecto (la luz necesita un canto que atrapar)."""
from .base import bpy, math, link

__all__ = ['box', 'cyl', 'rounded_rect_curve', 'text_obj', 'ciclorama', 'podio', 'plano_foto', 'tubo']


def box(sc, name, size, loc, mat, bevel=0.0, seg=3):
    """Caja con bevel. Smooth solo si hay bevel (harden normals); sin bevel queda plana a propósito."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    ob.location = loc
    if bevel:
        md = ob.modifiers.new('bv', 'BEVEL')
        md.width = bevel
        md.segments = seg
        md.limit_method = 'ANGLE'
        md.harden_normals = True
        for p in ob.data.polygons:
            p.use_smooth = True
    ob.data.materials.append(mat)
    return ob


def cyl(name, r, h, loc, mat, verts=64, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    if bevel:
        md = ob.modifiers.new('bv', 'BEVEL')
        md.width = bevel
        md.segments = 4
        md.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def rounded_rect_curve(name, w, h, r, extrude=0.0, bevel=0.0, mat=None, fill='BOTH'):
    """Rectángulo redondeado como curva 2D rellena (cuerpos de dispositivos, pantallas, tarjetas, carteles)."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = fill
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 6
    cu.resolution_u = 24
    sp = cu.splines.new('POLY')
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(17):
            a = math.radians(a0 + 90 * k / 16)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    if mat:
        cu.materials.append(mat)
    return ob


def text_obj(name, body, size, extrude, mat, font=None, align='CENTER'):
    """Texto 3D (carteles, letras corpóreas). Si se ve espejado, rotar Z 180°."""
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = extrude * 0.15
    cu.align_x = align
    cu.align_y = 'CENTER'
    if font:
        cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(mat)
    return bpy.data.objects.new(name, cu)


def ciclorama(sc, mat, radio=3.0, fondo_y=6.0, ancho=40.0, alto=20.0, nombre='ciclorama'):
    """Piso que sube en curva hacia la pared (sin horizonte): base de todo set de estudio/producto."""
    me = bpy.data.meshes.new(nombre)
    verts, faces = [], []
    rows = 40
    for r in range(rows + 1):
        a = r / rows * math.pi / 2
        y = -fondo_y + radio * math.sin(a)
        z = radio - radio * math.cos(a)
        verts += [(-ancho / 2, y, z), (ancho / 2, y, z)]
    for r in range(rows):
        i = r * 2
        faces.append((i, i + 1, i + 3, i + 2))
    verts += [(-ancho / 2, 20, 0), (ancho / 2, 20, 0), (-ancho / 2, -fondo_y + radio, alto), (ancho / 2, -fondo_y + radio, alto)]
    n = len(verts)
    faces.append((0, 1, n - 3, n - 4))
    faces.append((rows * 2 + 1, rows * 2, n - 2, n - 1))
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    ob = link(sc, bpy.data.objects.new(nombre, me))
    ob.rotation_euler = (0, 0, math.radians(180))   # la pared queda en +Y, la cámara mira desde -Y
    ob.data.materials.append(mat)
    return ob


def podio(name, r, h, loc_xy, mat, z0=0.0):
    """Cilindro cerámico de exhibición con canto biselado."""
    return cyl(name, r, h, (loc_xy[0], loc_xy[1], z0 + h / 2), mat, verts=128, bevel=0.03)


def plano_foto(name, mat, w, h, loc, rot):
    """Plano para una foto (lightbox, póster, interior de vidriera)."""
    bpy.ops.mesh.primitive_plane_add(size=1)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = (w, h, 1)
    bpy.ops.object.transform_apply(scale=True)
    ob.location = loc
    ob.rotation_euler = rot
    ob.data.materials.append(mat)
    return ob


def tubo(sc, name, puntos, radio, mat, resol=24):
    """Cable/asa/tubo por puntos (Bezier automático)."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radio
    cu.bevel_resolution = 6
    cu.resolution_u = resol
    s = cu.splines.new('BEZIER')
    s.bezier_points.add(len(puntos) - 1)
    for i, p in enumerate(puntos):
        bp = s.bezier_points[i]
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cu.materials.append(mat)
    return link(sc, bpy.data.objects.new(name, cu))
