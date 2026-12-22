"""Etiquetas de «La cuarta gorra». /opt/mallas/bin/python scripts/estudio/cuarta_tex.py → out/cuarta/tex/*.png"""
import os

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 435
F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
os.makedirs('out/cuarta/tex', exist_ok=True)
for nombre, fondo, tinta in (('MINORISTA', '#F7F1E4', '#1C1A1D'), ('MAYORISTA', '#0E7C86', '#FFFFFF')):
    im = Image.new('RGB', (W, H), fondo)
    d = ImageDraw.Draw(im)
    d.ellipse((W / 2 - 17, 22, W / 2 + 17, 56), fill='#8D8576')
    d.text((W / 2, 118), 'PRECIO', font=ImageFont.truetype(F % 'SemiBold', 62), fill=tinta, anchor='mm')
    d.text((W / 2, 265), nombre, font=ImageFont.truetype(F % 'ExtraBold', 186), fill=tinta, anchor='mm')
    im.save(f'out/cuarta/tex/{nombre.lower()}.png')
# la web real de KHAM (captura del celular): del encabezado a los botones, sin llegar a las fotos de producto
Image.open('public/projects/kham-movil.jpg').convert('RGB').crop((0, 0, 780, 1090)).save('out/cuarta/tex/web.png')
