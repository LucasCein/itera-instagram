"""
«03:12 · Madrugada» — automatización de pedidos. Depósito y oficina de una distribuidora, de noche, sin nadie:
el pedido se factura, descuenta stock, avisa al cliente y prepara el envío solo. Amanece y está todo hecho.
Concepto y storyboard: src/estudio/madrugada/CONCEPTO.md. Texturas: node scripts/estudio/madrugada_tex.mjs

Escala: 1 unidad = 1 m. Piso z=0. La cámara mira hacia +Y (pared del fondo en y=4).

  Style frames: /opt/bpyenv/bin/python scripts/estudio/madrugada.py --out out/madrugada/sf --list 20,70,98,125,210,300,400 --w 1080 --h 1920 --samples 48
  Animatic:     ... --out out/madrugada/anim --w 360 --h 640 --samples 8 --step 2
  Final:        ... --out out/madrugada/frames --w 810 --h 1440 --samples 20
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itera3d import *  # noqa: F401,F403
from itera3d.base import clamp, lerp, smooth, eio, p01, vl, srgb, link, aim  # noqa: F401

from mathutils import Vector

FPS = 24
DUR = 19.0
TOTAL = int(DUR * FPS)
TEX = os.path.join(ROOT, 'out', 'madrugada', 'tex')
PANT = os.path.join(ROOT, 'out', 'madrugada', 'pantalla')  # secuencia de la UI (si existe)

# tiempos (s), medidos sobre la voz (locucion/tres)
T = dict(pedido=2.0, factura=3.6, stock=4.7, cliente=6.1, envio=7.7, nadie=9.2, amanecer=10.6, nueve=13.4, cierre=13.6)
# planos: (inicio, fin)
PL = [(0.0, 2.0), (2.0, 3.5), (3.5, 4.65), (4.65, 6.0), (6.0, 7.6), (7.6, 9.2), (9.2, 13.6), (13.6, DUR)]

DESK = Vector((0.55, 2.95, 0.75))   # centro de la tapa del escritorio
RACK_X = 2.55                       # estantería contra la pared derecha
PACK = Vector((-2.05, 1.55, 0.86))  # mesa de embalaje


# ---------------------------------------------------------------- materiales
def carton(name='carton', color='#B48A5C'):
    m = principled(name, color, rough=0.85)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 9
    n.inputs['Detail'].default_value = 6
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb('#9C7449')
    ramp.color_ramp.elements[1].color = srgb('#C29A6B')
    nt.links.new(n.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return noise_rough(m, 0.85, 0.08, 220, bump=0.12)


def cinta():
    return principled('cinta', '#C6A066', rough=0.18, coat=0.4, transm=0.15)


def hormigon():
    m = principled('hormigon', '#8E8A86', rough=0.6)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.5
    n.inputs['Detail'].default_value = 8
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb('#77736F')
    ramp.color_ramp.elements[1].color = srgb('#A19C96')
    nt.links.new(n.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return noise_rough(m, 0.5, 0.25, 30, bump=0.05)


def plastico(name, color, rough=0.35):
    return noise_rough(principled(name, color, rough=rough, coat=0.1), rough, 0.06, 400, bump=0.02)


def papel_img(name, file, rough=0.7):
    m, tex = image_mat(name, os.path.join(TEX, file), rough=rough)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.05
    return m, tex


def cielo_ventana():
    """Plano emisivo detrás de la ventana: noche → amanecer (se anima mezclando dos colores)."""
    m = bpy.data.materials.new('cielo_ventana')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Y'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m, ramp, em


# ---------------------------------------------------------------- objetos
def caja_carton(sc, name, size, loc, rot=0.0, cerrada=True, rotulo=None, mat=None):
    """Caja de cartón con solapas, cinta y (opcional) rótulo impreso."""
    w, d, h = size
    mat = mat or carton()
    c = box(sc, name, (w, d, h), (loc[0], loc[1], loc[2] + h / 2), mat, bevel=0.006, seg=2)
    c.rotation_euler = (0, 0, rot)
    parts = [c]
    if cerrada:
        # junta de solapas y cinta
        t = box(sc, name + '_cinta', (w * 0.16, d + 0.004, 0.002), (loc[0], loc[1], loc[2] + h + 0.001), cinta())
        t2 = box(sc, name + '_cinta2', (w * 0.16, 0.002, h * 0.35), (loc[0], loc[1] - d / 2 - 0.001, loc[2] + h * 0.82), cinta())
        j = box(sc, name + '_junta', (0.003, d * 0.98, 0.0015), (loc[0], loc[1], loc[2] + h + 0.0022), principled('junta', '#4A3520', rough=0.9))
        parts += [t, t2, j]
    if rotulo:
        m, _ = papel_img(name + '_rot', rotulo, rough=0.5)
        r = plano_foto(name + '_rotulo', m, w * 0.55, w * 0.55 * 0.625, (loc[0] - w * 0.12, loc[1] - d / 2 - 0.0015, loc[2] + h * 0.45), (math.radians(90), 0, 0))
        parts.append(r)
    for p in parts[1:]:
        p.parent = c
        p.matrix_parent_inverse = c.matrix_world.inverted()
    return c


def silla(sc, loc, giro=0.0):
    root = bpy.data.objects.new('silla', None)
    link(sc, root)
    tapiz = tela('tapiz', '#2B2733', 500)
    neg = plastico('negro', '#16151A', 0.4)
    cromo = principled('cromo', '#C9CCD2', rough=0.12, metal=1.0)
    parts = [
        box(sc, 'asiento', (0.48, 0.46, 0.08), (0, 0, 0.47), tapiz, bevel=0.03),
        box(sc, 'respaldo', (0.46, 0.06, 0.52), (0, 0.24, 0.84), tapiz, bevel=0.03),
        box(sc, 'resp_brazo', (0.05, 0.05, 0.32), (0, 0.24, 0.5), neg, bevel=0.01),
        cyl('piston', 0.028, 0.3, (0, 0, 0.29), cromo),
        cyl('base_c', 0.05, 0.06, (0, 0, 0.12), neg),
    ]
    for k in range(5):
        a = math.radians(k * 72)
        pt = (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.09)
        brazo = box(sc, f'pata{k}', (0.3, 0.045, 0.035), (math.cos(a) * 0.15, math.sin(a) * 0.15, 0.1), neg, bevel=0.01)
        brazo.rotation_euler = (0, 0, a)
        rueda = cyl(f'rueda{k}', 0.03, 0.03, (pt[0], pt[1], 0.03), neg, rot=(math.radians(90), 0, a))
        parts += [brazo, rueda]
    for p in parts:
        p.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, giro)
    return root


def impresora(sc, loc, giro=0.0):
    """Impresora láser de escritorio con bandeja de salida; devuelve root y la hoja que sale."""
    root = bpy.data.objects.new('impresora', None)
    link(sc, root)
    cuerpo = plastico('imp_cuerpo', '#E7E5E1', 0.35)
    gris = plastico('imp_gris', '#55545A', 0.4)
    parts = [
        box(sc, 'imp_base', (0.42, 0.38, 0.2), (0, 0, 0.1), cuerpo, bevel=0.015),
        box(sc, 'imp_tapa', (0.4, 0.2, 0.03), (0, 0.08, 0.215), cuerpo, bevel=0.01),
        box(sc, 'imp_ranura', (0.3, 0.012, 0.02), (0, -0.191, 0.16), gris, bevel=0.003),
        box(sc, 'imp_bandeja', (0.3, 0.26, 0.008), (0, -0.3, 0.125), gris, bevel=0.003),
        box(sc, 'imp_tope', (0.3, 0.008, 0.025), (0, -0.428, 0.14), gris, bevel=0.002),
        box(sc, 'imp_panel', (0.12, 0.05, 0.012), (0.13, -0.15, 0.2), gris, bevel=0.004),
        box(sc, 'imp_entrada', (0.3, 0.14, 0.012), (0, 0.24, 0.2), gris, bevel=0.003),
        box(sc, 'imp_resma', (0.21, 0.12, 0.03), (0, 0.24, 0.22), principled('resma', '#F4F2EC', rough=0.8), bevel=0.002),
    ]
    lcd = box(sc, 'imp_lcd', (0.06, 0.03, 0.002), (0.11, -0.15, 0.2065), emisivo('lcd', '#9FD8FF', 1.2))
    parts.append(lcd)
    for i in range(6):
        parts.append(box(sc, f'imp_rejilla{i}', (0.004, 0.12, 0.003), (-0.17 + i * 0.012, 0.02, 0.2015), gris))
    led = cyl('imp_led', 0.006, 0.006, (0.17, -0.165, 0.208), emisivo('led_verde', '#57F08A', 0))
    parts.append(led)
    for p in parts:
        p.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, giro)
    m, _ = papel_img('factura', 'factura.png', 0.65)
    hoja = plano_foto('hoja_factura', m, 0.21, 0.297, (0, 0, 0), (0, 0, 0))
    bend = hoja.modifiers.new('curva', 'SIMPLE_DEFORM')
    bend.deform_method = 'BEND'
    bend.deform_axis = 'X'
    bend.angle = math.radians(8)
    sub = hoja.modifiers.new('sub', 'SUBSURF')
    sub.levels = 3
    sub.render_levels = 3
    sub.subdivision_type = 'SIMPLE'
    hoja.modifiers.move(1, 0)
    return root, hoja, led


def mate_y_termo(sc, loc):
    cuero = noise_rough(principled('calabaza', '#3B2418', rough=0.5, coat=0.3), 0.5, 0.1, 80, bump=0.1)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(loc[0], loc[1], loc[2] + 0.05))
    m = bpy.context.active_object
    m.name = 'mate'
    m.scale = (1, 1, 1.15)
    bpy.ops.object.shade_smooth()
    m.data.materials.append(cuero)
    yerba = cyl('yerba', 0.036, 0.004, (loc[0], loc[1], loc[2] + 0.107), noise_rough(principled('yerba', '#6C7A3A', rough=0.9), 0.9, 0.1, 300, bump=0.3))
    virola = cyl('virola', 0.039, 0.012, (loc[0], loc[1], loc[2] + 0.104), principled('alpaca', '#C9C6C0', rough=0.18, metal=1.0))
    tubo(sc, 'bombilla', [(loc[0] + 0.01, loc[1], loc[2] + 0.06), (loc[0] + 0.03, loc[1] - 0.01, loc[2] + 0.16), (loc[0] + 0.045, loc[1] - 0.015, loc[2] + 0.2)], 0.0035,
         principled('alpaca2', '#D3D0CA', rough=0.15, metal=1.0))
    acero = noise_rough(principled('termo', '#A9AEB3', rough=0.28, metal=1.0), 0.28, 0.1, 120)
    tx, ty = loc[0] - 0.22, loc[1] + 0.22
    cyl('termo', 0.045, 0.3, (tx, ty, loc[2] + 0.15), acero, bevel=0.006)
    cyl('termo_tapa', 0.046, 0.06, (tx, ty, loc[2] + 0.33), plastico('termo_tapa', '#2C5E3F', 0.4), bevel=0.008)
    cyl('termo_pico', 0.025, 0.03, (tx, ty, loc[2] + 0.375), plastico('termo_tapa2', '#2C5E3F', 0.4), bevel=0.006)
    return m


def estanteria(sc, x0, y0, y1):
    """Estantería metálica de depósito (parantes perforados, 4 niveles) contra la pared derecha, frente hacia -X."""
    azul = noise_rough(principled('parante', '#2F4E7A', rough=0.35, metal=0.6), 0.35, 0.1, 90)
    naranja = noise_rough(principled('larguero', '#D26A2C', rough=0.4, metal=0.5), 0.4, 0.1, 90)
    chapa = noise_rough(principled('estante', '#9EA2A6', rough=0.45, metal=0.8), 0.45, 0.15, 60, bump=0.02)
    prof = 0.6
    niveles = [0.12, 0.8, 1.48, 2.16]
    ys = [y0 + (y1 - y0) * k / 3 for k in range(4)]
    for y in ys:
        for dx in (0, prof):
            box(sc, 'parante', (0.05, 0.05, 2.6), (x0 + dx, y, 1.3), azul, bevel=0.004)
    for z in niveles:
        for dx in (0, prof):
            box(sc, 'larguero', (0.04, y1 - y0, 0.08), (x0 + dx, (y0 + y1) / 2, z), naranja, bevel=0.004)
        box(sc, 'estante', (prof, y1 - y0, 0.02), (x0 + prof / 2, (y0 + y1) / 2, z + 0.05), chapa, bevel=0.003)
    return niveles, prof


def reloj(sc, loc):
    """Reloj de pared con esfera impresa, agujas animables y vidrio."""
    root = bpy.data.objects.new('reloj', None)
    link(sc, root)
    marco = cyl('reloj_marco', 0.17, 0.05, (0, 0, 0), plastico('reloj_marco', '#202024', 0.3), bevel=0.01, rot=(math.radians(90), 0, 0))
    m, _ = image_mat('esfera', os.path.join(TEX, 'reloj.png'), rough=0.6)
    bpy.ops.mesh.primitive_circle_add(radius=0.155, vertices=64, fill_type='NGON', location=(0, -0.026, 0), rotation=(math.radians(90), 0, 0))
    esfera = bpy.context.active_object
    esfera.name = 'esfera'
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.cube_project(cube_size=0.31)
    bpy.ops.object.mode_set(mode='OBJECT')
    esfera.data.materials.append(m)
    negro = principled('aguja', '#141414', rough=0.3)
    ah = bpy.data.objects.new('aguja_h', None)
    am = bpy.data.objects.new('aguja_m', None)
    link(sc, ah)
    link(sc, am)
    for o in (ah, am):
        o.parent = root
        o.location = (0, -0.03, 0)
    h = box(sc, 'ah', (0.012, 0.004, 0.09), (0, 0, 0.035), negro)
    mm = box(sc, 'am', (0.008, 0.004, 0.13), (0, -0.003, 0.055), negro)
    h.parent = ah
    mm.parent = am
    eje = cyl('eje', 0.008, 0.01, (0, -0.034, 0), negro, rot=(math.radians(90), 0, 0))
    vid = cyl('reloj_vidrio', 0.158, 0.002, (0, -0.04, 0), vidrio('vidrio_reloj'), rot=(math.radians(90), 0, 0))
    for p in (marco, esfera, eje, vid):
        p.parent = root
    root.location = loc
    return ah, am


def construir(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'DEPOSITO'
    setup_render(sc, args.w, args.h, args.samples, FPS)
    sc.view_settings.exposure = 0.9
    bg = cielo_color(sc, '#0B0E1C', 0.03)
    o = {'bg': bg}

    # --- arquitectura: piso de hormigón, paredes de bloque pintado, ventana con parteluces, cielorraso
    box(sc, 'piso', (9, 9, 0.1), (0, 1.0, -0.05), hormigon())
    pared_m = yeso('pared', '#C9CDC4', escala=40, bump=0.1)
    zocalo = principled('zocalo', '#3A3D44', rough=0.5)
    # pared del fondo (y=4) con hueco de ventana x[-2.6,-0.7] z[1.05,2.55]
    wy = 4.05
    box(sc, 'pared_fondo_izq', (1.4, 0.2, 3.4), (-3.3, wy, 1.7), pared_m)
    box(sc, 'pared_fondo_der', (3.9, 0.2, 3.4), (1.25, wy, 1.7), pared_m)
    box(sc, 'pared_fondo_abajo', (1.9, 0.2, 1.05), (-1.65, wy, 0.525), pared_m)
    box(sc, 'pared_fondo_arriba', (1.9, 0.2, 0.85), (-1.65, wy, 2.975), pared_m)
    box(sc, 'pared_der', (0.2, 6.5, 3.4), (3.3, 1.0, 1.7), pared_m)
    box(sc, 'pared_izq', (0.2, 6.5, 3.4), (-4.0, 1.0, 1.7), pared_m)
    box(sc, 'techo', (9, 9, 0.1), (0, 1.0, 3.45), principled('techo', '#B9BBB6', rough=0.9))
    box(sc, 'zocalo_f', (7.6, 0.03, 0.1), (0, wy - 0.115, 0.05), zocalo)
    box(sc, 'zocalo_d', (0.03, 6.4, 0.1), (3.185, 1.0, 0.05), zocalo)
    # ventana: marco de aluminio, parteluces, vidrio, alféizar
    alu = noise_rough(principled('marco_v', '#2C2E33', rough=0.35, metal=0.7), 0.35, 0.1, 100)
    vx0, vx1, vz0, vz1 = -2.6, -0.7, 1.05, 2.55
    for x in (vx0 + 0.03, (vx0 + vx1) / 2, vx1 - 0.03):
        box(sc, 'parteluz_v', (0.05, 0.08, vz1 - vz0), (x, wy, (vz0 + vz1) / 2), alu, bevel=0.004)
    for z in (vz0 + 0.03, (vz0 + vz1) / 2, vz1 - 0.03):
        box(sc, 'parteluz_h', (vx1 - vx0, 0.08, 0.05), ((vx0 + vx1) / 2, wy, z), alu, bevel=0.004)
    vv = box(sc, 'vidrio_v', (vx1 - vx0, 0.01, vz1 - vz0), ((vx0 + vx1) / 2, wy, (vz0 + vz1) / 2), vidrio('vidrio_ventana', rough=0.04))
    vv.visible_shadow = False
    box(sc, 'alfeizar', (vx1 - vx0 + 0.16, 0.3, 0.04), ((vx0 + vx1) / 2, wy - 0.12, vz0 - 0.02), principled('alfeizar', '#D8D6CF', rough=0.4), bevel=0.006)
    # exterior: cielo + silueta de galpones y un poste de luz lejano
    cm, ramp, em = cielo_ventana()
    cielo = plano_foto('cielo', cm, 9, 5, (-1.6, 8.5, 2.2), (math.radians(90), 0, 0))
    o['cielo'] = (ramp, em)
    cielo.visible_shadow = False
    sil = principled('galpon', '#0B0C12', rough=0.9)
    for i, (x, w, h) in enumerate([(-3.4, 2.4, 1.6), (-1.4, 1.8, 1.25), (0.2, 2.6, 1.45)]):
        g = box(sc, f'galpon{i}', (w, 0.3, h), (x, 7.8, h / 2 + 0.6), sil)
        g.visible_shadow = False
    # cuerpo de la luna (luz que entra por la ventana) y sol de la mañana (misma posición, se cruzan)
    def astro(nombre, color, desde, hacia, ang):
        l = bpy.data.lights.new(nombre, 'SUN')
        l.color = srgb(color)[:3]
        l.angle = math.radians(ang)
        ob = link(sc, bpy.data.objects.new(nombre, l))
        ob.location = desde
        aim(ob, hacia)
        return l, ob
    # luz direccional por la ventana: dibuja los parteluces en el piso y el escritorio
    l_luna, o_luna = astro('luna', '#86A2FF', (-2.6, 9.0, 6.0), (0.2, 1.2, 0.0), 1.5)
    l_sol, o_sol = astro('sol', '#FFB26A', (-4.5, 9.0, 3.6), (0.8, 1.0, 0.4), 2.0)
    o['luna'], o['sol'] = l_luna, l_sol

    # --- escritorio con notebook, impresora, reloj, corcho
    nog = madera('escritorio', '#8A5E3C', '#5A3B25', escala=2.2)
    box(sc, 'escritorio', (1.8, 0.8, 0.04), (DESK.x, DESK.y, DESK.z - 0.02), nog, bevel=0.006)
    pata = noise_rough(principled('pata', '#26272C', rough=0.4, metal=0.8), 0.4, 0.1, 80)
    for sx in (-0.85, 0.85):
        box(sc, 'pata', (0.05, 0.7, 0.04), (DESK.x + sx, DESK.y, 0.02), pata, bevel=0.004)
        box(sc, 'pata_v', (0.05, 0.05, 0.72), (DESK.x + sx, DESK.y, 0.38), pata, bevel=0.004)
    box(sc, 'cajonera', (0.42, 0.6, 0.62), (DESK.x + 0.55, DESK.y + 0.05, 0.32), plastico('cajonera', '#DAD7D0', 0.35), bevel=0.01)
    primera = os.path.join(PANT, '0000.png') if os.path.exists(os.path.join(PANT, '0000.png')) else os.path.join(TEX, 'pantalla-pedido.png')
    lap = laptop(sc, primera, ancho=1.1, apertura=112)
    lap['root'].location = (DESK.x - 0.18, DESK.y + 0.02, DESK.z)
    lap['root'].rotation_euler = (0, 0, math.radians(8))
    lap['root'].scale = (0.31, 0.31, 0.31)
    o['lap'] = lap
    # luz que la pantalla arroja sobre el escritorio
    l_scr, o_scr = area(sc, 'luz_pantalla', 0.3, 6, '#D9D2FF', (DESK.x - 0.2, DESK.y + 0.02, DESK.z + 0.2), (DESK.x - 0.25, DESK.y - 0.5, DESK.z), sy=0.2)
    o['luz_pantalla'] = l_scr
    imp, hoja, led = impresora(sc, (DESK.x + 0.55, DESK.y + 0.12, DESK.z), giro=math.radians(-12))
    o['imp'], o['hoja'], o['led'] = imp, hoja, led
    # reloj LED de pared (cuenta la historia: 03:12 → 09:00)
    box(sc, 'led_caja', (0.5, 0.06, 0.2), (DESK.x, wy - 0.13, 2.2), plastico('led_caja', '#111114', 0.25), bevel=0.01)
    ml, tled = image_mat('led', os.path.join(TEX, 'led', '192.png'), emit=2.5, rough=0.1)
    plano_foto('led', ml, 0.46, 0.1725, (DESK.x, wy - 0.162, 2.2), (math.radians(90), 0, 0))
    o['led_tex'] = tled
    l_led, _ = area(sc, 'luz_led', 0.4, 1.5, '#FF5A4E', (DESK.x, wy - 0.3, 2.2), (DESK.x, wy - 1.0, 1.6), sy=0.1)
    # corcho con papeles
    corcho = noise_rough(principled('corcho', '#A77B4F', rough=0.9), 0.9, 0.05, 200, bump=0.4)
    box(sc, 'corcho', (0.9, 0.03, 0.6), (DESK.x + 1.15, wy - 0.115, 1.55), corcho, bevel=0.004)
    papel = principled('papel', '#EFEBE2', rough=0.8)
    for i, (x, z, r, w, h) in enumerate([(-0.25, 0.1, 3, 0.21, 0.28), (0.05, 0.12, -4, 0.18, 0.24), (0.3, -0.08, 2, 0.15, 0.2), (-0.1, -0.15, -2, 0.22, 0.14)]):
        pp = box(sc, f'papel{i}', (w, 0.003, h), (DESK.x + 1.15 + x, wy - 0.135, 1.55 + z), papel)
        pp.rotation_euler = (0, math.radians(r), 0)
    # pizarra blanca con anotaciones y estante con biblioratos
    box(sc, 'pizarra_marco', (0.96, 0.03, 0.64), (-0.08, wy - 0.115, 1.6), principled('marco_piz', '#B8BBBF', rough=0.3, metal=0.8), bevel=0.006)
    mp, _ = image_mat('pizarra', os.path.join(TEX, 'pizarra.png'), rough=0.15)
    plano_foto('pizarra', mp, 0.92, 0.6, (-0.08, wy - 0.132, 1.6), (math.radians(90), 0, 0))
    box(sc, 'bandeja_piz', (0.5, 0.06, 0.02), (-0.08, wy - 0.15, 1.27), principled('bandeja', '#B8BBBF', rough=0.3, metal=0.8))
    box(sc, 'estante_bib', (0.9, 0.25, 0.025), (DESK.x + 1.15, wy - 0.24, 2.12), nog, bevel=0.004)
    cols = ['#2F4E7A', '#2F4E7A', '#B3261E', '#2F4E7A', '#E2B629', '#3A3D44', '#2F4E7A', '#3E6B5A']
    xb = DESK.x + 0.75
    for i, c in enumerate(cols):
        w = 0.075
        b = box(sc, f'bib{i}', (w, 0.22, 0.3), (xb, wy - 0.25, 2.285), plastico(f'bib{i}', c, 0.45), bevel=0.004)
        if i == 7:
            b.rotation_euler = (0, math.radians(-14), 0)
        box(sc, f'bib_et{i}', (0.045, 0.004, 0.09), (xb, wy - 0.362, 2.3), papel)
        xb += w + 0.008
    o['silla'] = silla(sc, (DESK.x - 0.15, DESK.y - 0.85, 0), giro=math.radians(160))
    # taza de lápices, cuaderno, cable de la notebook
    cyl('lapicero', 0.04, 0.1, (DESK.x - 0.7, DESK.y + 0.22, DESK.z + 0.05), ceramica('lapicero', '#663ADA', rough=0.25, coat=0.6), bevel=0.004)
    for k in range(4):
        lp = cyl(f'lapiz{k}', 0.004, 0.16, (DESK.x - 0.7 + (k - 1.5) * 0.012, DESK.y + 0.22, DESK.z + 0.13), principled(f'lap{k}', ['#E8B02E', '#1C1C1C', '#C63D2F', '#2F5DAA'][k], rough=0.4),
                 rot=(math.radians((k - 1.5) * 6), math.radians((k - 1.5) * 5), 0))
    box(sc, 'cuaderno', (0.2, 0.27, 0.015), (DESK.x - 0.62, DESK.y - 0.18, DESK.z + 0.008), principled('tapa_cuad', '#24365A', rough=0.6), bevel=0.003).rotation_euler = (0, 0, math.radians(-12))
    tubo(sc, 'cable', [(DESK.x - 0.02, DESK.y + 0.2, DESK.z + 0.01), (DESK.x + 0.15, DESK.y + 0.36, DESK.z + 0.01), (DESK.x + 0.25, DESK.y + 0.4, DESK.z - 0.2), (DESK.x + 0.3, DESK.y + 0.42, 0.01)], 0.004,
         principled('cable', '#1A1A1E', rough=0.5))
    o['mate'] = mate_y_termo(sc, (DESK.x - 0.42, DESK.y - 0.22, DESK.z))

    # --- estantería con stock y etiqueta electrónica
    niveles, prof = estanteria(sc, RACK_X, -0.6, 3.6)
    cart = carton()
    cart2 = carton('carton2', '#A98055')
    k = 0
    for zi, z in enumerate(niveles):
        y = -0.5
        while y < 3.45:
            w = 0.38 + ((k * 37) % 5) * 0.03
            h = [0.32, 0.38, 0.3, 0.42][(k * 7) % 4]
            if y + w > 3.5:
                break
            if zi == 3 and k % 3 == 0:
                y += w + 0.05
                k += 1
                continue
            cc = caja_carton(sc, f'c{k}', (prof * 0.82, w, h), (RACK_X + prof / 2 - 0.02 + ((k * 13) % 5 - 2) * 0.01, y + w / 2, z + 0.06),
                             rot=math.radians(((k * 11) % 7 - 3) * 0.6), cerrada=True, mat=cart if k % 2 else cart2)
            y += w + 0.04
            k += 1
    # etiqueta e-ink en el larguero del segundo nivel, mirando a -X
    m340, t340 = papel_img('eink', 'etiqueta-340.png', 0.5)
    o['eink_tex'] = t340
    o['eink_img'] = (bpy.data.images.load(os.path.join(TEX, 'etiqueta-340.png'), check_existing=True),
                     bpy.data.images.load(os.path.join(TEX, 'etiqueta-328.png'), check_existing=True))
    eink_y = 1.6
    box(sc, 'eink_marco', (0.02, 0.2, 0.11), (RACK_X - 0.035, eink_y, niveles[1] + 0.0), plastico('eink_marco', '#F2F2EF', 0.3), bevel=0.006)
    plano_foto('eink', m340, 0.17, 0.085, (RACK_X - 0.047, eink_y, niveles[1]), (math.radians(90), 0, math.radians(-90)))
    for j in range(5):
        yy = -0.2 + j * 0.8
        if abs(yy - eink_y) < 0.3:
            continue
        box(sc, f'eti{j}', (0.005, 0.12, 0.06), (RACK_X - 0.03, yy, niveles[1]), papel)
    # luz práctica cálida de guardia sobre la estantería
    practica(sc, 'guardia', (RACK_X - 0.6, 1.6, 3.2), (RACK_X + 0.2, 1.6, 1.0), energy=90, color='#FFC98A', angulo=70)

    # --- mesa de embalaje con caja lista, impresora de rótulos, cinta
    mesa_m = madera('mesa', '#B58A5F', '#8C6542', escala=1.6, rough=0.55)
    box(sc, 'mesa', (1.4, 0.75, 0.04), (PACK.x, PACK.y, PACK.z - 0.02), mesa_m, bevel=0.006)
    for sx in (-0.65, 0.65):
        for sy in (-0.32, 0.32):
            box(sc, 'mesa_pata', (0.05, 0.05, PACK.z - 0.04), (PACK.x + sx, PACK.y + sy, (PACK.z - 0.04) / 2), pata, bevel=0.004)
    o['caja_envio'] = caja_carton(sc, 'caja_envio', (0.5, 0.36, 0.34), (PACK.x + 0.1, PACK.y - 0.05, PACK.z), rot=math.radians(-8), rotulo='rotulo.png')
    caja_carton(sc, 'caja_lista1', (0.5, 0.36, 0.34), (PACK.x - 0.95, PACK.y + 0.1, 0), rot=math.radians(5), rotulo='rotulo.png')
    caja_carton(sc, 'caja_lista2', (0.5, 0.36, 0.34), (PACK.x - 0.92, PACK.y + 0.12, 0.34), rot=math.radians(-3))
    # impresora de rótulos y la tira que sale
    box(sc, 'rot_imp', (0.16, 0.22, 0.14), (PACK.x + 0.52, PACK.y + 0.15, PACK.z + 0.07), plastico('rot_imp', '#2A2A30', 0.3), bevel=0.012)
    m_rot, _ = papel_img('rotulo_tira', 'rotulo.png', 0.5)
    tira = plano_foto('rotulo_tira', m_rot, 0.1, 0.16, (0, 0, 0), (0, 0, 0))
    o['tira'] = tira
    cyl('cinta_rollo', 0.06, 0.05, (PACK.x - 0.45, PACK.y + 0.18, PACK.z + 0.025), cinta(), rot=(0, math.radians(90), 0))
    cyl('cinta_nucleo', 0.04, 0.052, (PACK.x - 0.45, PACK.y + 0.18, PACK.z + 0.025), principled('nucleo', '#7A5A3A', rough=0.8), rot=(0, math.radians(90), 0))
    cyl('film', 0.05, 0.45, (PACK.x - 0.2, PACK.y + 0.3, PACK.z + 0.05), principled('film', '#D9E4EA', rough=0.1, transm=0.6), rot=(0, math.radians(90), math.radians(10)))

    # --- tubos fluorescentes del techo (apagados de noche, prendidos a la mañana no: la mañana es luz natural)
    for i, (x, y) in enumerate([(0.5, 2.0), (-1.8, 2.0), (2.0, 0.6)]):
        box(sc, f'tubo{i}', (1.2, 0.12, 0.05), (x, y, 3.37), plastico('artefacto', '#DADAD4', 0.3), bevel=0.01)
    # conducto eléctrico por la pared
    tubo(sc, 'conducto', [(3.18, 3.9, 0.3), (3.18, 3.9, 3.3)], 0.012, principled('conducto', '#A8ACAE', rough=0.4, metal=0.6))

    # --- más vida de depósito: pallet con cajas envueltas, zorra, matafuego, salida de emergencia, puerta, líneas de piso
    pino = madera('pallet', '#C9A47A', '#9E7B55', escala=5, rough=0.8)
    px, py = -1.0, 0.2
    for dx in (-0.5, 0, 0.5):
        box(sc, 'pallet_taco', (0.1, 1.0, 0.1), (px + dx, py, 0.05), pino, bevel=0.004)
    for dy in range(7):
        box(sc, 'pallet_tabla', (1.2, 0.1, 0.022), (px, py - 0.45 + dy * 0.15, 0.111), pino, bevel=0.003)
    for zi in range(3):
        for xi in range(3):
            for yi in range(2):
                caja_carton(sc, f'pc{zi}{xi}{yi}', (0.38, 0.46, 0.32), (px - 0.4 + xi * 0.4, py - 0.24 + yi * 0.48, 0.122 + zi * 0.33), cerrada=(zi == 2))
    film = principled('film_pallet', '#E6EEF2', rough=0.12, transm=0.75, coat=0.5)
    fp = box(sc, 'film_pallet', (1.24, 1.0, 0.8), (px, py, 0.53), film, bevel=0.02)
    fp.visible_shadow = False
    amarillo = principled('linea', '#E2B629', rough=0.6)
    box(sc, 'linea1', (0.08, 5.5, 0.002), (-0.25, 0.9, 0.001), amarillo)
    box(sc, 'linea2', (0.08, 5.5, 0.002), (1.95, 0.9, 0.001), amarillo)
    rojo = principled('matafuego', '#B3201C', rough=0.25, coat=0.6)
    cyl('matafuego', 0.08, 0.5, (3.1, 0.2, 0.55), rojo, bevel=0.02)
    cyl('matafuego_v', 0.03, 0.06, (3.1, 0.2, 0.83), principled('valvula', '#2A2A2A', rough=0.3, metal=0.8))
    box(sc, 'cartel_mataf', (0.02, 0.2, 0.3), (3.19, 0.2, 1.05), principled('cartel_m', '#C0261F', rough=0.5))
    # puerta en la pared izquierda + salida de emergencia verde (luz práctica de noche)
    box(sc, 'puerta', (0.06, 1.0, 2.1), (-3.88, 2.6, 1.05), noise_rough(principled('puerta', '#4B5563', rough=0.4, metal=0.5), 0.4, 0.1, 50), bevel=0.01)
    box(sc, 'marco_puerta', (0.08, 1.12, 2.18), (-3.9, 2.6, 1.09), principled('marco_p', '#2B2F36', rough=0.4))
    box(sc, 'salida', (0.04, 0.36, 0.14), (-3.86, 2.6, 2.4), emisivo('salida', '#2FD36B', 3.0), bevel=0.006)
    l_ex, _ = area(sc, 'luz_salida', 0.3, 1.2, '#3BE07A', (-3.7, 2.6, 2.35), (-2.5, 2.6, 0.8), sy=0.12)
    # zorra de carga apoyada en la estantería
    acero = noise_rough(principled('zorra', '#C23B22', rough=0.35, metal=0.5), 0.35, 0.1, 80)
    for dy in (-0.18, 0.18):
        cyl(f'zorra_l{dy}', 0.015, 1.2, (2.1, -0.3 + dy, 0.62), acero, rot=(0, math.radians(-12), 0))
    box(sc, 'zorra_pala', (0.25, 0.42, 0.012), (2.0, -0.3, 0.03), acero, bevel=0.003)
    for dy in (-0.22, 0.22):
        cyl(f'zorra_r{dy}', 0.09, 0.05, (2.18, -0.3 + dy, 0.09), principled('goma', '#151515', rough=0.7), rot=(math.radians(90), 0, 0))
    # aire con polvo en suspensión: hace visibles los haces de luna y de sol
    vm = bpy.data.materials.new('aire')
    vm.use_nodes = True
    nt = vm.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    pv = nt.nodes.new('ShaderNodeVolumePrincipled')
    pv.inputs['Density'].default_value = 0.0
    pv.inputs['Anisotropy'].default_value = 0.55
    nt.links.new(pv.outputs['Volume'], nt.nodes['Material Output'].inputs['Volume'])
    aire = box(sc, 'aire', (7.6, 6.2, 3.35), (-0.35, 0.95, 1.7), vm)
    aire.visible_shadow = False
    aire.hide_render = True
    o['aire'] = pv
    o['rig'] = rig_estudio(sc)
    o['cam'], o['cd'] = camara(sc, 35)
    move_loose_objects(sc)
    return sc, o


# ---------------------------------------------------------------- animación
def luces(o, t):
    """Noche (luna fría + pantalla + guardia) → amanecer (sol cálido) entre T.amanecer y T.nueve."""
    d = smooth(clamp((t - T['amanecer']) / (T['nueve'] - T['amanecer'])))
    o['luna'].energy = lerp(3.5, 0, d)
    o['sol'].energy = lerp(0, 14.0, d)
    ramp, em = o['cielo']
    ramp.color_ramp.elements[0].color = tuple(vl(srgb('#0E1428')[:3], srgb('#FFB070')[:3], d)) + (1,)
    ramp.color_ramp.elements[1].color = tuple(vl(srgb('#1C2550')[:3], srgb('#9CC3F0')[:3], d)) + (1,)
    em.inputs['Strength'].default_value = lerp(0.6, 3.0, d)
    o['bg'].inputs['Strength'].default_value = lerp(0.12, 0.35, d)
    o['bg'].inputs['Color'].default_value = tuple(vl(srgb('#0B0E1C')[:3], srgb('#E8DCCB')[:3], d)) + (1,)
    o['luz_pantalla'].energy = lerp(12, 4, d)
    # reloj: 3:12 → 9:00 durante el amanecer
    mins = lerp(3 * 60 + 12, 9 * 60, smooth(clamp((t - T['amanecer'] + 0.3) / (T['nueve'] - T['amanecer'] + 0.3))))
    if t < T['amanecer']:
        mins = 192 if t < 6.0 else (193 if t < 9.0 else 194)  # el minuto avanza apenas
    m = int(mins)
    if m >= 540:
        m = 540
    elif m > 194:
        m = 192 + ((m - 192) // 6) * 6
    o['led_tex'].image = bpy.data.images.load(os.path.join(TEX, 'led', f'{m}.png'), check_existing=True)
    # led de la impresora parpadea mientras imprime
    on = 1.0 if T['factura'] - 0.3 < t < T['factura'] + 1.0 and int(t * 6) % 2 == 0 else 0.15
    o['led'].active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = on * 8


def objetos(o, t):
    # factura que sale de la impresora (empieza en la ranura y avanza hacia la bandeja)
    k = smooth(clamp((t - T['factura'] + 0.25) / 1.15))
    imp = o['imp']
    base = imp.matrix_world
    hoja = o['hoja']
    local = Vector((0, 0.0 - 0.33 * k, 0.15 - 0.01 * k))
    hoja.location = base @ local
    hoja.rotation_euler = (math.radians(-4), 0, imp.rotation_euler.z)
    hoja.hide_render = t < T['factura'] - 0.3
    # e-ink 340 → 328
    o['eink_tex'].image = o['eink_img'][1 if t > T['stock'] + 0.35 else 0]
    # rótulo que sale de la impresora de rótulos
    kr = smooth(clamp((t - T['envio'] + 0.1) / 0.9))
    o['tira'].location = (PACK.x + 0.52, PACK.y + 0.04 - 0.1 * kr, PACK.z + 0.11 - 0.02 * kr)
    o['tira'].rotation_euler = (math.radians(lerp(80, 8, kr)), 0, 0)
    o['tira'].scale = (1, max(0.02, kr), 1)
    o['tira'].hide_render = t < T['envio'] - 0.1
    # pantalla de la notebook: secuencia si existe; si no, imágenes fijas por estado
    tex = o['lap']['tex']
    f = int(round(t * FPS))
    seq = os.path.join(PANT, f'{f:04d}.png')
    if os.path.exists(seq):
        tex.image = bpy.data.images.load(seq, check_existing=True)
    else:
        name = 'pantalla-pedido.png' if t < 6.0 else ('pantalla-chat.png' if t < 7.6 else ('pantalla-flujo.png' if t < T['nueve'] else 'pantalla-resumen.png'))
        tex.image = bpy.data.images.load(os.path.join(TEX, name), check_existing=True)


def camara_en(o, t):
    cam = o['cam']
    lap = o['lap']['root'].location
    i = next((n for n, (a, b) in enumerate(PL) if a <= t < b), len(PL) - 1)
    a, b = PL[i]
    k = (t - a) / (b - a)
    if i == 0:   # general: grúa que baja desde lo alto de la estantería hacia el escritorio
        grua(cam, k, (2.05, 0.15, 1.9), (1.95, 0.55, 1.25), (0.2, 3.2, 1.3), (0.3, 3.0, 0.95), lens=30, fstop=3.2, foco=(0.45, 2.95, 0.9))
    elif i == 1:  # detalle de la pantalla: dolly in
        tgt = (lap.x + 0.02, lap.y + 0.12, DESK.z + 0.17)
        dolly(cam, k, (lap.x - 0.35, lap.y - 0.85, DESK.z + 0.3), (lap.x - 0.2, lap.y - 0.55, DESK.z + 0.25), tgt, lens=70, fstop=2.4)
    elif i == 2:  # macro rasante de la factura
        mw = o['imp'].matrix_world
        tgt = mw @ Vector((0, -0.3, 0.13))
        dolly(cam, k, mw @ Vector((-0.12, -0.95, 0.55)), mw @ Vector((-0.06, -0.82, 0.46)), tgt, lens=60, fstop=2.4, foco=mw @ Vector((0, -0.32, 0.14)))
    elif i == 3:  # dolly lateral por la estantería, foco en la etiqueta
        dolly(cam, k, (RACK_X - 1.0, 0.7, 1.05), (RACK_X - 0.95, 1.25, 1.0), (RACK_X, 1.75, 0.85), lens=50, fstop=2.8, foco=(RACK_X - 0.05, 1.6, 0.8))
    elif i == 4:  # notebook de costado, sobre el teclado
        tgt = (lap.x + 0.02, lap.y + 0.1, DESK.z + 0.15)
        dolly(cam, k, (lap.x + 0.5, lap.y - 0.5, DESK.z + 0.12), (lap.x + 0.38, lap.y - 0.58, DESK.z + 0.16), tgt, lens=60, fstop=2.4)
    elif i == 5:  # mesa de embalaje 3/4
        dolly(cam, k, (PACK.x + 0.75, PACK.y - 1.4, PACK.z + 0.5), (PACK.x + 0.6, PACK.y - 1.2, PACK.z + 0.42), (PACK.x + 0.22, PACK.y - 0.12, PACK.z + 0.16), lens=38, fstop=3.2)
    elif i == 6:  # grúa hacia atrás, general, silla vacía; la luz cuenta el tiempo
        grua(cam, k, (0.6, -0.1, 1.2), (0.7, -2.9, 2.1), (0.4, 2.6, 0.9), (-0.1, 2.6, 1.25), lens=28, fstop=4)
    else:         # cierre: mañana, mate y notebook con el resumen
        tgt = (DESK.x - 0.3, DESK.y + 0.0, DESK.z + 0.1)
        dolly(cam, k, (DESK.x - 0.15, DESK.y - 1.45, DESK.z + 0.6), (DESK.x - 0.2, DESK.y - 1.15, DESK.z + 0.48), tgt, lens=45, fstop=2.8, foco=(DESK.x - 0.2, DESK.y + 0.05, DESK.z + 0.12))


RIG = [  # por plano: (rim, rimc, rimpos, target, fill)
    (90, '#8FA8FF', (2.8, 3.8, 2.6), (0.5, 2.6, 0.9), 25),
    (25, '#B9A4FF', (0.9, 3.8, 1.3), (0.37, 2.97, 0.85), 2),
    (40, '#FFE2C4', (1.6, 3.6, 1.1), (1.1, 3.07, 0.9), 10),
    (60, '#8FA8FF', (2.0, 3.6, 2.2), (2.55, 1.6, 0.9), 15),
    (20, '#B9A4FF', (-0.2, 3.8, 1.2), (0.37, 2.97, 0.85), 2),
    (70, '#8FA8FF', (-1.0, 2.8, 1.6), (-2.05, 1.55, 0.9), 15),
    (90, '#8FA8FF', (2.8, 3.8, 2.6), (0.5, 2.6, 0.9), 25),
    (40, '#FFD7A8', (1.6, 3.8, 1.6), (0.3, 2.9, 0.85), 30),
]


def iluminar_plano(o, t):
    i = next((n for n, (a, b) in enumerate(PL) if a <= t < b), len(PL) - 1)
    rim, rimc, rimpos, tgt, fill = RIG[i]
    set_rig(o['rig'], key=0, rim=rim, fill=fill, rimc=rimc, rimpos=rimpos, target=tgt)


def actualizar(sc, o, t, f):
    luces(o, t)
    iluminar_plano(o, t)
    objetos(o, t)
    camara_en(o, t)
    return sc


def main():
    args = args_render(TOTAL, 'out/madrugada/frames')
    sc, o = construir(args)
    render_cuadros(args, FPS, lambda t, f: actualizar(sc, o, t, f))


if __name__ == '__main__':
    main()
