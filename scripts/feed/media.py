"""Media tejida punto por punto, de cuatro láminas de largo (carrusel de bienvenida a Ozzi).
  /opt/bpyenv/bin/python scripts/feed/media.py <carpeta con logo.webp y koala.webp> [salida.png]
Baja antes el logo y el koala de la tienda: https://www.ozzisocks.com/assets/web/7-5-1600.webp y /assets/marca-koala.webp
El tejido corre a lo largo de la media, como en las de verdad: cada punto es una V acostada. Los dibujos se pasan a puntos y se tejen con otro hilo.
"""
import io, sys
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

mat = Path(sys.argv[1]); salida = sys.argv[2] if len(sys.argv) > 2 else 'public/estudio/feed/ozzi/media.png'
W, H, S = 4320, 1350, 2          # tamaño final y sobremuestreo
PX, PY = 8, 9                    # un punto: 8 px a lo largo, 9 a lo ancho
CREMA, TINTA, GRIS, VERDE = (240, 237, 228), (38, 37, 34), (128, 126, 120), (120, 158, 84)

def fuente(px, peso=900):
    f = TTFont('public/fonts/dmsans.woff2'); f.flavor = None
    if 'fvar' in f:
        ejes = {a.axisTag: a for a in f['fvar'].axes}
        f = instantiateVariableFont(f, {t: min(a.maxValue, max(a.minValue, peso if t == 'wght' else 14)) for t, a in ejes.items()})
    b = io.BytesIO(); f.save(b); b.seek(0)
    return ImageFont.truetype(b, px)

# --- contorno: puño a la izquierda, caña, talón arriba y puntera a la derecha
def contorno():
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.rounded_rectangle((-60, 118, 196, 992), 34, fill=255)
    d.rectangle((180, 130, 3000, 980), fill=255)
    pie = [(2900, 130), (3010, 112), (3110, 72), (3200, 62), (3300, 84), (3390, 134), (3470, 176), (3600, 196), (3800, 204), (3960, 222), (4090, 268), (4180, 350), (4226, 460),
           (4240, 580), (4226, 700), (4180, 810), (4090, 900), (3960, 954), (3800, 976), (3500, 984), (2900, 980)]
    d.polygon(pie, fill=255)
    return m.filter(ImageFilter.GaussianBlur(9)).point(lambda v: 255 if v > 127 else 0).filter(ImageFilter.GaussianBlur(1))
masc = contorno()

# --- carta de colores: un píxel por punto
cols, filas = W // PX + 2, H // PY + 2
carta = Image.new('RGB', (cols, filas), CREMA); cd = ImageDraw.Draw(carta)
g = lambda x: round(x / PX); v = lambda y: round(y / PY)
for x, a, c in [(216, 24, TINTA), (256, 16, VERDE)]: cd.rectangle((g(x), 0, g(x + a) - 1, filas), fill=c)
cd.ellipse((g(3000), v(-230), g(3400), v(196)), fill=GRIS)     # talón
cd.rectangle((g(4052), 0, cols, filas), fill=GRIS)              # puntera
cd.rectangle((g(4012), 0, g(4036), filas), fill=TINTA)

def tejer(dibujo, x, y, ancho, color):
    """dibujo: máscara L; se achica a puntos y se tiñe."""
    n = g(ancho); m = v(ancho * dibujo.height / dibujo.width)
    carta.paste(color, (g(x), v(y)), dibujo.resize((n, m), Image.BOX).point(lambda q: 255 if q > 118 else 0))
def palabra(t, x, y, alto, color, peso=900):
    f = fuente(400, peso); b = f.getbbox(t); im = Image.new('L', (b[2] - b[0], b[3] - b[1]), 0)
    ImageDraw.Draw(im).text((-b[0], -b[1]), t, font=f, fill=255)
    tejer(im, x, y, alto * im.width / im.height, color); return alto * im.width / im.height

logo = Image.open(mat / 'logo.webp').convert('L')
caja = logo.crop((705, 175, 890, 525))
caja = caja.point(lambda q: 255 if q < 95 else 0); bb = caja.getbbox(); caja = caja.crop(bb).rotate(90, expand=True).filter(ImageFilter.MedianFilter(9))
palabra('Bienvenidos', 318, 508, 90, TINTA, 800)
tejer(caja, 330, 652, 610, TINTA)
palabra('Elegís,', 1150, 200, 190, TINTA); palabra('combinás', 2226, 214, 150, TINTA)
palabra('y a', 3300, 330, 190, TINTA); palabra('estrenar.', 3300, 590, 98, TINTA)

k = Image.open(mat / 'koala.webp').convert('RGBA')
kw, kh = g(420), v(420 * k.height / k.width)
kk = k.resize((kw * 6, kh * 6), Image.LANCZOS)
pal = np.array([TINTA, (170, 166, 154), (222, 218, 204)], float)
ka = np.array(kk).astype(float).reshape(kh, 6, kw, 6, 4).mean((1, 3))
q = pal[np.abs(ka[:, :, None, :3] - pal[None, None]).sum(-1).argmin(-1)].astype('uint8')
carta.paste(Image.fromarray(q), (g(420), v(178)), Image.fromarray(((ka[..., 3] > 128) * 255).astype('uint8')))

# --- cada píxel sabe a qué punto pertenece: la V acostada corre el borde de la columna según la distancia al centro
C = np.array(carta).astype('float32'); rng = np.random.default_rng(7)
C *= rng.normal(1, .022, C.shape[:2] + (1,)).astype('float32')
out = Image.new('RGB', (W, H))
for x0 in range(0, W, 540):
    xs = (np.arange(540 * S, dtype='float32') / S + x0)[None]; ys = (np.arange(H * S, dtype='float32') / S)[:, None]
    onda = 1.6 * np.sin(ys / 47 + xs / 310) + 1.1 * np.sin(xs / 83 + ys / 190)
    fy = (ys + onda) / PY; j = np.floor(fy).astype('int32'); u = (fy - j) * 2 - 1
    fx = (xs + .8 * np.sin(ys / 61)) / PX - np.abs(u) * .82 + 1; i = np.floor(fx).astype('int32'); t = fx - i
    luz = (.60 + .46 * np.sin(np.pi * np.clip(t, 0, 1)) ** .7) * (1 - .34 * np.abs(u) ** 6) * (1 - .42 * np.exp(-(u / .13) ** 2))
    luz += .05 * np.sin((t * 3 + np.abs(u) * 2) * np.pi * 2)     # hebras
    puño = xs < 200                                              # elástico: canaletas a lo largo
    luz *= np.where(puño, .90 + .16 * np.cos(ys * 2 * np.pi / 36), 1)
    c = C[np.clip(j, 0, filas - 1), np.clip(i, 0, cols - 1)] * luz[..., None]
    out.paste(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).resize((540, H), Image.LANCZOS), (x0, 0))

# --- volumen: bordes que caen, arrugas suaves y pelusa
ch = masc.resize((W // 4, H // 4)); borde = np.array(ch.filter(ImageFilter.GaussianBlur(17))).astype('float32') / 255
yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype('float32')
arr = 0
for cx, inc, f in [(118, .10, .10), (300, -.16, .06), (545, .22, .08), (812, -.3, .12), (850, .35, .10), (985, .1, .05)]:
    dd = xx - cx - inc * (yy - 140); arr = arr + f * (np.exp(-(dd / 9) ** 2) - .9 * np.exp(-((dd - 15) / 12) ** 2))
sombra = np.clip(.50 + .56 * np.clip((borde - .5) * 2, 0, 1) ** .55 + arr * .3 - .10 * (yy / (H / 4) - .4), 0, 1.12)
sm = Image.fromarray(np.clip(sombra * 220, 0, 255).astype('uint8')).resize((W, H), Image.BICUBIC)
o = np.array(out)
for a0 in range(0, H, 270): o[a0:a0 + 270] = np.clip(o[a0:a0 + 270].astype('float32') * (np.array(sm.crop((0, a0, W, a0 + 270)))[..., None] / 188), 0, 255).astype('uint8')
res = Image.fromarray(o); res.putalpha(masc)
fondo = Image.new('RGBA', (W, H), (0, 0, 0, 0)); negro = Image.new('RGBA', (W, H), (28, 38, 12, 255))
s = Image.new('L', (W // 4, H // 4), 0); s.paste(ch, (3, 11)); negro.putalpha(s.filter(ImageFilter.GaussianBlur(9)).resize((W, H)).point(lambda q: int(q * .46)))
fondo.alpha_composite(negro); fondo.alpha_composite(res); fondo.save(salida)
