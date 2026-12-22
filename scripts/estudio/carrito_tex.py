"""Carteles y etiquetas de «El carrito». /opt/mallas/bin/python scripts/estudio/carrito_tex.py → out/carrito/tex/*.png"""
import os

from PIL import Image, ImageDraw, ImageFont

F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
os.makedirs('out/carrito/tex', exist_ok=True)


def ajustar(d, texto, ancho, alto):
    s = alto
    while d.textlength(texto, font=ImageFont.truetype(F % 'ExtraBold', s)) > ancho:
        s -= 2
    return ImageFont.truetype(F % 'ExtraBold', s)


for i, texto in enumerate(('CREÁ UNA CUENTA', 'CONFIRMÁ EL MAIL', 'CARGÁ TODO DE NUEVO')):
    W, H = 1700, 460
    im = Image.new('RGB', (W, H), '#F6F2E8')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((16, 16, W - 16, H - 16), 46, outline='#C8281E', width=26)
    d.text((W / 2, H / 2 + 4), texto, font=ajustar(d, texto, W - 190, 210), fill='#1B1B1D', anchor='mm')
    im.save(f'out/carrito/tex/cartel{i}.png')
im = Image.new('RGB', (420, 640), '#F3EDE0')
d = ImageDraw.Draw(im)
d.ellipse((186, 34, 234, 82), fill='#8D8576')
d.text((210, 200), 'TALLE', font=ImageFont.truetype(F % 'SemiBold', 70), fill='#1B1B1D', anchor='mm')
d.text((210, 420), 'M', font=ImageFont.truetype(F % 'ExtraBold', 330), fill='#1B1B1D', anchor='mm')
im.save('out/carrito/tex/talle.png')
im = Image.new('RGB', (1500, 300), '#14242B')
d = ImageDraw.Draw(im)
d.text((750, 152), 'ABIERTO', font=ImageFont.truetype(F % 'Bold', 210), fill='#FFE9C4', anchor='mm')
im.save('out/carrito/tex/abierto.png')
