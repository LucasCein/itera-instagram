"""Etiquetas de «Novedades 2027». python3 scripts/estudio/novedades_tex.py → public/estudio/novedades/tex/"""
import os

from PIL import Image, ImageDraw, ImageFont

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'estudio', 'novedades', 'tex')
os.makedirs(D, exist_ok=True)
F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
im = Image.new('RGB', (900, 420), '#F7D445')
d = ImageDraw.Draw(im)
d.rounded_rectangle((18, 18, 882, 402), 30, outline='#C2261C', width=14)
d.text((450, 135), 'HOY NO SE FÍA,', font=ImageFont.truetype(F % 'Black', 96), fill='#C2261C', anchor='mm')
d.text((450, 275), 'mañana sí', font=ImageFont.truetype(F % 'BlackItalic', 128), fill='#1D1B26', anchor='mm')
im.save(f'{D}/fia.png')
# gorrito: franjas en diagonal con lunares, para enrollar sobre un cono
im = Image.new('RGB', (1200, 600), '#E8487A')
d = ImageDraw.Draw(im)
for i in range(-6, 14):
    x = i * 200
    d.polygon([(x, 600), (x + 100, 600), (x + 400, 0), (x + 300, 0)], fill='#FFF3E2')
for i in range(12):
    for j in range(6):
        x, y = i * 100 + 50 * (j % 2), j * 100 + 50
        d.ellipse((x - 13, y - 13, x + 13, y + 13), fill='#F6B92E' if (i + j) % 2 else '#1E9C9A')
im.save(f'{D}/gorro.png')
print('ok')
