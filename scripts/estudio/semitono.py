"""Semitono de imprenta (puntos a 45°) para las pruebas impresas de «Hecha a mano».
Uso: python3 scripts/estudio/semitono.py DIR nombre1 nombre2 … → DIR/<nombre>-semitono.png (tinta negra sobre transparente)."""
import sys
from PIL import Image, ImageDraw, ImageOps

d = sys.argv[1]
for n in sys.argv[2:]:
    im = ImageOps.autocontrast(Image.open(f'{d}/{n}.jpg').convert('L'), cutoff=2)
    im.thumbnail((900, 900))
    W, H = im.size
    paso = 7
    g = im.rotate(45, expand=True, fillcolor=255)
    out = Image.new('L', g.size, 0)
    dr = ImageDraw.Draw(out)
    for y in range(0, g.height, paso):
        for x in range(0, g.width, paso):
            v = g.getpixel((x + paso // 2 if x + paso // 2 < g.width else x, y + paso // 2 if y + paso // 2 < g.height else y))
            r = (1 - v / 255) ** 0.8 * paso * 0.72
            if r > 0.35:
                dr.ellipse((x + paso / 2 - r, y + paso / 2 - r, x + paso / 2 + r, y + paso / 2 + r), fill=255)
    out = out.rotate(-45, expand=False)
    cx, cy = out.width // 2, out.height // 2
    out = out.crop((cx - W // 2, cy - H // 2, cx - W // 2 + W, cy - H // 2 + H))
    rgba = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    rgba.putalpha(out)
    rgba.save(f'{d}/{n}-semitono.png')
    print(n, W, H)
