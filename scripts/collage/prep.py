"""Prepara los recortes del collage: semitono / fotocopia + borde de papel recortado a mano.

  python3 scripts/collage/prep.py <entrada.png|jpg> <salida.png> [modo] [tinta] [cell]
modo: 'semitono' (puntos de tinta), 'fotocopia' (alto contraste con grano), 'color' (foto con borde).
La entrada puede tener transparencia (recorte de rembg); se le agrega un borde blanco irregular de papel.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageOps

rng = np.random.default_rng(3)


def paper_border(alpha, px=18):
    a = alpha.filter(ImageFilter.MaxFilter(px * 2 + 1))
    # borde irregular: ruido de baja frecuencia sobre el contorno
    w, h = a.size
    n = Image.fromarray((rng.random((h // 70 + 2, w // 70 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    a = Image.fromarray(np.where(np.array(n) > 96, np.array(a), np.array(alpha.filter(ImageFilter.MaxFilter(px + 1)))).astype(np.uint8))
    return a.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 128 else 0)


def halftone(gray, cell=9, angle=45):
    w, h = gray.size
    big = gray.rotate(angle, expand=True, fillcolor=255)
    W, H = big.size
    small = np.array(big.resize((W // cell + 1, H // cell + 1), Image.BOX)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:H, 0:W]
    cx = (xx % cell) - cell / 2 + 0.5
    cy = (yy % cell) - cell / 2 + 0.5
    r = np.sqrt((1 - small[yy // cell, xx // cell]) / np.pi) * cell * 1.15
    dots = (np.sqrt(cx ** 2 + cy ** 2) < r).astype(np.uint8) * 255
    out = Image.fromarray(dots).rotate(-angle, expand=True)
    ox, oy = (out.size[0] - w) // 2, (out.size[1] - h) // 2
    return out.crop((ox, oy, ox + w, oy + h))  # 255 = tinta


def main(src, dst, modo='semitono', tinta='#141414', cell=9):
    im = Image.open(src).convert('RGBA')
    im.thumbnail((1400, 1400))
    pad = 40
    base = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    base.paste(im, (pad, pad), im)
    alpha = base.getchannel('A')
    rgb = Image.new('RGB', base.size, 'white'); rgb.paste(base, (0, 0), base)
    gray = ImageOps.autocontrast(rgb.convert('L'), cutoff=2)
    if modo == 'semitono':
        gray = gray.point(lambda v: int(255 * (v / 255) ** 0.55))
    ink = Image.new('RGB', base.size, tinta)
    paper = Image.new('RGB', base.size, (250, 247, 240))
    if modo == 'semitono':
        m = halftone(gray, int(cell))
        body = Image.composite(ink, paper, m)
    elif modo == 'fotocopia':
        g = np.array(gray).astype(np.float32)
        g = g + rng.normal(0, 22, g.shape)
        m = Image.fromarray(((g < 118) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
        body = Image.composite(ink, paper, m)
    else:
        body = rgb
    border = paper_border(alpha)
    out = Image.new('RGBA', base.size, (0, 0, 0, 0))
    out.paste(Image.new('RGB', base.size, (250, 247, 240)), (0, 0), border)
    out.paste(body, (0, 0), alpha)
    bb = out.getbbox()
    out.crop(bb).save(dst)
    print(dst, out.crop(bb).size)


if __name__ == '__main__':
    main(*sys.argv[1:3], *(sys.argv[3:5]), *([int(sys.argv[5])] if len(sys.argv) > 5 else []))
