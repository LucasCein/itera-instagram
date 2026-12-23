"""Papeles impresos de «Página dos». python3 scripts/estudio/pagina_tex.py → public/estudio/pagina/tex
Los resultados de la «página uno» son inventados y no nombran a nadie. Los dorsos se guardan espejados: se leen del otro lado."""
import os
import random

from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(RAIZ, 'public', 'estudio', 'pagina', 'tex')
os.makedirs(D, exist_ok=True)
TINTA, GRIS, VIOLETA = '#1B1226', '#6E6678', '#663ADA'
A4 = (1500, 2122)


def fuente(nombre, size, peso=None):
    p = f'/tmp/{nombre}.ttf'
    if not os.path.exists(p):
        f = TTFont(os.path.join(RAIZ, 'public', 'fonts', nombre + '.woff2'))
        f.flavor = None
        f.save(p)
    f = ImageFont.truetype(p, size)
    if peso:
        ejes = f.get_variation_axes()
        f.set_variation_by_axes([peso if b'eight' in a['name'] or 'eight' in str(a['name']) else a['maximum'] if 'ptical' in str(a['name']) else a['default'] for a in ejes])
    return f


def sans(s, p=800):
    return fuente('dmsans', s, p)


def serif(s):
    return fuente('instrumentserif-italic', s)


def apretado(d, xy, s, f, color, track=-0.045, centro=False):
    """Texto con interletrado negativo. xy = línea de base izquierda (o centro)."""
    paso = f.size * track
    w = sum(d.textlength(c, font=f) + paso for c in s) - paso
    x, y = xy
    if centro:
        x -= w / 2
    for c in s:
        d.text((x, y), c, font=f, fill=color, anchor='ls')
        x += d.textlength(c, font=f) + paso
    return w


def ancho(d, s, max_w, peso=800, track=-0.045):
    n = 100
    f = sans(n, peso)
    w = sum(d.textlength(c, font=f) + n * track for c in s)
    return int(n * max_w / w)


def papel(size, color, k=3, semilla=1):
    im = Image.new('RGB', size, color)
    n = Image.effect_noise((size[0] // 2, size[1] // 2), k * 2).resize(size)
    im = ImageChops.add(im, Image.merge('RGB', (n,) * 3), 1, -128)
    return im


def guardar(im, n, dorso=False):
    (ImageOps.mirror(im) if dorso else im).save(f'{D}/{n}.png', compress_level=3)


# hoja en blanco y su dorso
guardar(papel(A4, '#F7F3EA'), 'blanca')


def nombre(chico=None):
    im = papel(A4, '#F7F3EA', semilla=2)
    d = ImageDraw.Draw(im)
    s1, s2 = ancho(d, 'TU', 820), ancho(d, 'NOMBRE', 1290)
    apretado(d, (96, 1010), 'TU', sans(s1), TINTA)
    apretado(d, (100, 1010 + int(s2 * 0.92)), 'NOMBRE', sans(s2), TINTA)
    if chico:
        apretado(d, (106, 1640), chico, serif(150), VIOLETA, -0.01)
    return im


guardar(nombre(), 'nombre', True)
guardar(nombre('página dos'), 'nombre2', True)

# página uno de un buscador inventado
im = papel(A4, '#FBF9F4')
d = ImageDraw.Draw(im)
d.rounded_rectangle((90, 110, 1410, 262), 76, outline='#B9B2C4', width=5)
d.ellipse((132, 160, 180, 208), outline=GRIS, width=8)
d.line((174, 202, 196, 224), fill=GRIS, width=9)
d.text((240, 186), 'plomero en mi barrio', font=sans(68, 500), fill=TINTA, anchor='lm')
R = [('Otro plomero', 'Lun a sáb · a 6 cuadras', 'Destapaciones, termotanques y un perro que ladra.'),
     ('Otro plomero más', 'Abierto ahora', 'Contesta los mensajes. A veces, el mismo día.'),
     ('El cuñado de alguien', 'Sin horario fijo', '«Yo te lo arreglo.» 14 opiniones, todas de la familia.'),
     ('Las 10 mejores canillas', 'Nota', 'No es un plomero, pero está primero que vos.'),
     ('Foro: ¿conocen plomero?', 'Tema cerrado en 2009', 'Última respuesta: «ya lo solucioné, gracias».'),
     ('Uno que se mudó', 'Cerrado permanentemente', 'Hasta él aparece.')]
y = 372
for t, m, s in R:
    d.text((92, y), m, font=sans(37, 500), fill=GRIS, anchor='ls')
    apretado(d, (90, y + 80), t, sans(80, 700), '#4A25C4', -0.03)
    d.text((92, y + 140), s, font=sans(41, 450), fill='#3A3144', anchor='ls')
    y += 258
for i, n in enumerate('1234'):
    x = 540 + i * 140
    if n == '1':
        d.ellipse((x - 54, 1958 - 54, x + 54, 1958 + 54), fill=VIOLETA)
    d.text((x, 1958), n, font=sans(66, 700), fill='#FFFFFF' if n == '1' else GRIS, anchor='mm')
guardar(im, 'uno')

# la prueba: un papel por paso
A5 = (1500, 1060)


def cartel(n, lineas, color, tinta=TINTA, paso=None, size=A5, aire=0.07):
    im = papel(size, color, 4)
    d = ImageDraw.Draw(im)
    s = [min(ancho(d, t, size[0] - 190), int(size[1] * 0.5 if len(lineas) > 1 else 999)) for t in lineas]
    alto = sum(int(x * (0.79 + aire)) for x in s)
    y = (size[1] - alto) / 2 + (30 if paso else -10)
    for t, x in zip(lineas, s):
        y += int(x * 0.79)
        apretado(d, (92, y), t, sans(x), tinta)
        y += int(x * aire)
    if paso:
        d.text((size[0] - 80, 118), paso, font=serif(112), fill=tinta, anchor='rm')
    guardar(im, n)


cartel('p1', ['OTRO', 'CELULAR'], '#FFC53D', paso='uno')
cartel('p2', ['TU', 'NOMBRE'], '#F3EDE1', paso='dos')
cartel('p3', ['LO QUE', 'HACÉS'], '#B79CFF', aire=0.24)
cartel('p4', ['TU', 'BARRIO'], '#FF8A5C')

# ficha de cartulina
im = papel((1700, 1160), '#F4E8CF', 5)
d = ImageDraw.Draw(im)
d.line((0, 262, 1700, 262), fill='#D2553F', width=6)
apretado(d, (90, 205), 'Perfil de Negocio', sans(118, 800), TINTA)
d.text((1068, 205), 'de Google', font=serif(128), fill=TINTA, anchor='ls')
for i, t in enumerate(['Qué hacés, con las palabras del cliente', 'Zona o dirección', 'Horarios de verdad', 'Teléfono que alguien atienda', 'Tres fotos tuyas']):
    y = 412 + i * 152
    d.line((0, y + 42, 1700, y + 42), fill='#9DB7C9', width=4)
    d.rounded_rectangle((92, y - 46, 154, y + 16), 10, outline=TINTA, width=7)
    d.text((200, y - 14), t, font=sans(66, 600), fill=TINTA, anchor='lm')
guardar(im, 'ficha')
# sello
s = Image.new('RGBA', (760, 300), (0, 0, 0, 0))
d = ImageDraw.Draw(s)
d.rounded_rectangle((14, 14, 746, 286), 34, outline=VIOLETA, width=18)
apretado(d, (380, 208), 'GRATIS', sans(178, 800), VIOLETA, -0.02, True)
rng = random.Random(4)
m = Image.effect_noise((190, 75), 90).resize((760, 300)).point(lambda v: 255 if v > 78 else 90)
s.putalpha(ImageChops.multiply(s.getchannel('A'), m))
s.save(f'{D}/sello.png')

# última hoja: el pedido
im = papel(A4, '#F7F3EA')
d = ImageDraw.Draw(im)
for t, y in (('Mandáselo', 470), ('a un amigo', 700)):
    apretado(d, (96, y), t, sans(236), TINTA)
for t, y in (('y que te', 990), ('busque él.', 1300)):
    d.text((96, y), t, font=serif(310), fill='#4A25C4', anchor='ls')
guardar(im, 'fin')

# marca de agua: isotipo original de Ítera (dos trazos) y nombre; se ve cuando se prende la mesa
K = 3
g = Image.new('L', (A4[0], A4[1]), 0)
q = Image.new('L', (420 * K, 420 * K), 0)
dq = ImageDraw.Draw(q)
e = 420 * K / 48
for pts in (((5, 31), (5, 19), (18, 6), (32, 6), (19, 19), (19, 29)), ((43, 17), (43, 29), (30, 42), (16, 42), (29, 29), (29, 19))):
    dq.line([(x * e, y * e) for x, y in pts], fill=255, width=int(8 * e), joint='curve')
q = q.resize((270, 270), Image.LANCZOS)
g.paste(q, (330, 1640))
ImageDraw.Draw(g).text((640, 1880), 'Ítera', font=sans(262, 700), fill=255, anchor='ls')
g.save(f'{D}/agua.png')
print(sorted(os.listdir(D)))
