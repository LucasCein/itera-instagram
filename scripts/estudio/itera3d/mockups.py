"""Mockups realistas. La interfaz NO se modela: se diseña completa en Remotion (con fotos reales y datos demo),
se renderiza cuadro a cuadro y se aplica como pantalla emisiva (pantalla_secuencia)."""
import os

from .base import bpy, math, Vector, link
from .materiales import principled, noise_rough, pantalla_secuencia, image_mat
from .geometria import rounded_rect_curve, box, cyl, plano_foto

__all__ = ['telefono', 'laptop', 'vitrina_foto', 'set_pantalla']

PH_W, PH_H, PH_D, PH_R = 0.72, 1.50, 0.078, 0.105


def set_pantalla(tex, carpeta, f, total=None):
    """Cambia la imagen de una pantalla al cuadro f (carpeta/NNNN.png)."""
    if total:
        f = min(f, total - 1)
    path = os.path.join(carpeta, f'{f:04d}.png')
    img = tex.image
    if img.filepath != path:
        img.filepath = path
        img.reload()


def telefono(sc, primera_pantalla, color_marco='#3A3250', color_dorso='#463C66', ui_aspecto=1560 / 720):
    """Smartphone: marco de aluminio anodizado biselado, dorso esmerilado, vidrio frontal, pantalla con
    esquinas redondeadas que nunca sobresalen del cuerpo, botones y módulo de 3 cámaras.
    La UI de Remotion debe tener esquinas redondeadas y dynamic island dibujadas (ver vidriera2/Pantalla.tsx).
    Devuelve dict(root, tex, em). Rotar/ubicar root."""
    root = bpy.data.objects.new('telefono', None)
    link(sc, root)
    marco = noise_rough(principled('marco', color_marco, rough=0.28, metal=1.0), 0.26, 0.08, 120)
    body = rounded_rect_curve('cuerpo', PH_W, PH_H, PH_R, extrude=PH_D / 2 - 0.012, bevel=0.012, mat=marco)
    link(sc, body)
    body.parent = root
    dorso = rounded_rect_curve('dorso', PH_W - 0.02, PH_H - 0.02, PH_R - 0.01, mat=principled('dorso', color_dorso, rough=0.45, coat=1.0))
    link(sc, dorso)
    dorso.parent = root
    dorso.location = (0, 0, -PH_D / 2 - 0.001)
    dorso.rotation_euler = (0, math.radians(180), 0)
    frente = rounded_rect_curve('frente', PH_W - 0.012, PH_H - 0.012, PH_R - 0.006, mat=principled('vidrio_frente', '#050507', rough=0.03, coat=1.0))
    link(sc, frente)
    frente.parent = root
    frente.location = (0, 0, PH_D / 2 + 0.0008)
    sw = PH_W - 0.05
    sh = min(sw * ui_aspecto, PH_H - 0.05)
    mat, tex, em = pantalla_secuencia('pantalla', primera_pantalla, sw, sh)
    pl = rounded_rect_curve('pantalla', sw, sh, PH_R - 0.022, mat=mat)
    link(sc, pl)
    pl.parent = root
    pl.location = (0, 0, PH_D / 2 + 0.0016)
    for z, L in ((0.33, 0.16), (0.12, 0.11), (-0.02, 0.11)):
        b = box(sc, 'boton', (0.012, L, 0.03), (-PH_W / 2 - 0.004, z, 0), marco, bevel=0.005)
        b.parent = root
    b = box(sc, 'boton', (0.012, 0.22, 0.03), (PH_W / 2 + 0.004, 0.22, 0), marco, bevel=0.005)
    b.parent = root
    mod = rounded_rect_curve('modulo', 0.3, 0.3, 0.07, extrude=0.008, bevel=0.006, mat=principled('modulo', '#2E2742', rough=0.2, coat=1.0))
    link(sc, mod)
    mod.parent = root
    mod.location = (-PH_W / 2 + 0.2, PH_H / 2 - 0.2, -PH_D / 2 - 0.012)
    anillo = principled('anillo', '#9C96A8', rough=0.2, metal=1.0)
    lente = principled('lente', '#0A0A14', rough=0.02, coat=1.0)
    for (x, y) in ((-0.06, 0.06), (0.06, -0.01), (-0.06, -0.08)):
        c = cyl('anillo', 0.052, 0.03, (mod.location.x + x, mod.location.y + y, -PH_D / 2 - 0.026), anillo, bevel=0.006)
        c.parent = root
        g = cyl('lente', 0.038, 0.032, (mod.location.x + x, mod.location.y + y, -PH_D / 2 - 0.027), lente)
        g.parent = root
    return {'root': root, 'tex': tex, 'em': em}


def laptop(sc, primera_pantalla, ancho=1.6, ui_aspecto=10 / 16, apertura=105, color='#B9B4C2'):
    """Notebook de aluminio: base con teclado y trackpad, bisagra y tapa con pantalla emisiva.
    Pivote en la bisagra (root). `apertura` en grados (0 cerrada, 90 vertical). Devuelve dict(root, tapa, tex, em)."""
    prof = ancho * 0.68
    esp = 0.035
    alu = noise_rough(principled('aluminio', color, rough=0.32, metal=1.0), 0.3, 0.08, 160)
    root = bpy.data.objects.new('laptop', None)
    link(sc, root)
    base = rounded_rect_curve('base', ancho, prof, 0.05, extrude=esp / 2, bevel=0.006, mat=alu)
    link(sc, base)
    base.parent = root
    base.location = (0, -prof / 2, esp / 2)
    teclas = principled('teclas', '#1C1A22', rough=0.55)
    tw_, th_ = ancho * 0.84, prof * 0.38
    filas, cols = 5, 14
    for r in range(filas):
        for c in range(cols):
            kx = -tw_ / 2 + (c + 0.5) * tw_ / cols
            ky = -0.1 * prof - (r + 0.5) * th_ / filas
            k = box(sc, 'tecla', (tw_ / cols * 0.84, th_ / filas * 0.8, 0.008), (kx, ky, esp + 0.004), teclas, bevel=0.003, seg=2)
            k.parent = root
    pad = rounded_rect_curve('trackpad', ancho * 0.38, prof * 0.26, 0.02, mat=principled('pad', color, rough=0.2, metal=0.8))
    link(sc, pad)
    pad.parent = root
    pad.location = (0, -prof * 0.78, esp + 0.0008)
    tapa = bpy.data.objects.new('tapa', None)
    link(sc, tapa)
    tapa.parent = root
    tapa.location = (0, 0, esp)
    tapa.rotation_euler = (math.radians(180 - apertura), 0, 0)  # 90 = vertical, >90 reclinada hacia atrás
    h_tapa = prof
    cuerpo = rounded_rect_curve('tapa_cuerpo', ancho, h_tapa, 0.05, extrude=0.012, bevel=0.005, mat=alu)
    link(sc, cuerpo)
    cuerpo.parent = tapa
    cuerpo.location = (0, h_tapa / 2, 0.012)
    cuerpo.rotation_euler = (0, math.radians(180), 0)
    bisel = rounded_rect_curve('marco_pantalla', ancho - 0.02, h_tapa - 0.02, 0.04, mat=principled('vidrio_negro', '#060608', rough=0.04, coat=1.0))
    link(sc, bisel)
    bisel.parent = tapa
    bisel.location = (0, h_tapa / 2, 0.031)   # cara interior de la tapa (+Z local mira al usuario)
    sw = ancho - 0.08
    sh = min(sw * ui_aspecto, h_tapa - 0.08)
    mat, tex, em = pantalla_secuencia('pantalla_laptop', primera_pantalla, sw, sh)
    pl = rounded_rect_curve('pantalla_laptop', sw, sh, 0.012, mat=mat)
    link(sc, pl)
    pl.parent = tapa
    pl.location = (0, h_tapa / 2 + 0.01, 0.0318)
    return {'root': root, 'tapa': tapa, 'tex': tex, 'em': em}


def vitrina_foto(sc, nombre, foto, w, h, loc, giro_z=0.0, emision=0.9, marco='#F4F0FC'):
    """Lightbox: marco cerámico con una foto real retroiluminada (cierres de producto, vitrinas, pósters)."""
    m_marco = principled('marco_' + nombre, marco, rough=0.3, coat=0.5)
    fr = box(sc, 'vitrina_' + nombre, (w + 0.08, 0.06, h + 0.08), loc, m_marco, bevel=0.02)
    fr.rotation_euler = (0, 0, math.radians(giro_z))
    m, _ = image_mat('foto_' + nombre, foto, emit=emision, rough=0.4)
    frente = Vector((math.sin(math.radians(giro_z)), -math.cos(math.radians(giro_z)), 0))
    ph = plano_foto('foto_' + nombre, m, w, h, Vector(loc) + frente * 0.032, (math.radians(90), 0, math.radians(giro_z)))
    return fr, ph
