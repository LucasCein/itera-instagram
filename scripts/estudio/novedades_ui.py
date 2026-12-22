"""Pantalla de «Novedades de la versión 2027»: un sistema propio estilo años 90, dibujado cuadro a cuadro a 640×480.
`pantalla(t)` devuelve la imagen; `tubo(im)` la agranda con líneas y fósforos de monitor de tubo.
Prueba: python3 scripts/estudio/novedades_ui.py 0.5,2,4 → /tmp/ui.jpg"""
import math
import os
import random
import sys
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 640, 480
L = '/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf'
GRIS, LUZ, SOMBRA, TINTA = (214, 208, 196), (255, 252, 244), (134, 126, 116), (28, 26, 34)
FONDO, BARRA, BARRA2 = (38, 132, 132), (232, 92, 62), (246, 160, 70)
VERDE, ROJO, AMAR = (34, 140, 84), (206, 48, 42), (250, 214, 92)

# Marcas (s). novedades.py, novedades_sound.py y Novedades.tsx usan las mismas.
AVISO, CLIC, DOM, ARCH, STOCK, PRECIO, LISTO, DUR = 0.45, 3.4, 4.05, 7.15, 10.9, 14.5, 17.75, 24.5


@lru_cache(None)
def fu(s, negrita=False):
    return ImageFont.truetype(L % ('Bold' if negrita else 'Regular'), s)


def c01(x):
    return max(0.0, min(1.0, x))


def suave(x):
    x = c01(x)
    return x * x * (3 - 2 * x)


class Lienzo:
    def __init__(self, fondo=FONDO):
        self.im = Image.new('RGB', (W, H), fondo)
        self.d = ImageDraw.Draw(self.im)
        self.d.fontmode = '1'

    def txt(self, xy, s, tam=15, col=TINTA, neg=False, anc='la'):
        self.d.text((int(xy[0]), int(xy[1])), s, font=fu(tam, neg), fill=col, anchor=anc)

    def relieve(self, x0, y0, x1, y1, hundido=False, relleno=GRIS):
        x0, y0, x1, y1 = map(int, (x0, y0, x1, y1))
        a, b = (SOMBRA, LUZ) if hundido else (LUZ, SOMBRA)
        self.d.rectangle((x0, y0, x1, y1), fill=relleno, outline=TINTA)
        for k in (1, 2):
            self.d.line((x0 + k, y1 - k, x0 + k, y0 + k, x1 - k, y0 + k), fill=a)
            self.d.line((x0 + k, y1 - k, x1 - k, y1 - k, x1 - k, y0 + k), fill=b)

    def ventana(self, x, y, w, h, titulo):
        x, y = int(x), int(y)
        self.d.rectangle((x + 6, y + 6, x + w + 6, y + h + 6), fill=(24, 88, 90))
        self.relieve(x, y, x + w, y + h)
        for i in range(w - 8):
            k = i / (w - 8)
            self.d.line((x + 4 + i, y + 4, x + 4 + i, y + 27), fill=tuple(int(a + (b - a) * k) for a, b in zip(BARRA, BARRA2)))
        self.txt((x + 12, y + 7), titulo, 16, (255, 255, 255), True)
        self.relieve(x + w - 26, y + 7, x + w - 8, y + 24)
        self.d.line((x + w - 21, y + 12, x + w - 13, y + 19), fill=TINTA, width=2)
        self.d.line((x + w - 13, y + 12, x + w - 21, y + 19), fill=TINTA, width=2)

    def boton(self, x, y, w, h, s, apretado=False, foco=False, tam=17):
        self.relieve(x, y, x + w, y + h, apretado)
        o = 1 if apretado else 0
        self.txt((x + w / 2 + o, y + h / 2 + o), s, tam, TINTA, True, 'mm')
        if foco:
            for i in range(x + 6, x + w - 6, 3):
                self.d.point([(i, y + 6), (i, y + h - 6)], fill=TINTA)
            for j in range(y + 6, y + h - 6, 3):
                self.d.point([(x + 6, j), (x + w - 6, j)], fill=TINTA)

    def cursor(self, x, y):
        p = [(0, 0), (0, 20), (5, 15), (9, 24), (13, 22), (9, 14), (16, 14)]
        self.d.polygon([(int(x) + a, int(y) + b) for a, b in p], fill=(255, 255, 255), outline=TINTA)

    def carpeta(self, x, y, nombre, col=AMAR):
        self.d.polygon([(x, y + 6), (x + 14, y + 6), (x + 18, y + 11), (x + 42, y + 11), (x + 42, y + 36), (x, y + 36)], fill=col, outline=TINTA)
        self.d.line((x + 2, y + 15, x + 40, y + 15), fill=(255, 240, 170))
        self.txt((x + 21, y + 42), nombre, 13, (255, 255, 255), False, 'ma')

    def documento(self, x, y, nombre, sel=False):
        x, y = int(x), int(y)
        self.d.polygon([(x, y), (x + 26, y), (x + 36, y + 10), (x + 36, y + 46), (x, y + 46)], fill=(255, 255, 255), outline=TINTA)
        self.d.line((x + 26, y, x + 26, y + 10, x + 36, y + 10), fill=TINTA)
        self.d.rectangle((x + 6, y + 16, x + 30, y + 38), outline=VERDE)
        for k in range(1, 3):
            self.d.line((x + 6 + 8 * k, y + 16, x + 6 + 8 * k, y + 38), fill=VERDE)
            self.d.line((x + 6, y + 16 + 7 * k, x + 30, y + 16 + 7 * k), fill=VERDE)
        w = fu(14).getlength(nombre)
        if sel:
            self.d.rectangle((x + 18 - w / 2 - 3, y + 50, x + 18 + w / 2 + 3, y + 68), fill=BARRA)
        self.txt((x + 18, y + 52), nombre, 14, (255, 255, 255), False, 'ma')

    def papelera(self, x, y, abierta=0.0, llena=False):
        d = self.d
        d.polygon([(x + 4, y + 16), (x + 52, y + 16), (x + 46, y + 74), (x + 10, y + 74)], fill=(176, 196, 200), outline=TINTA)
        for k in range(4):
            d.line((x + 14 + k * 10, y + 22, x + 16 + k * 8, y + 68), fill=(96, 118, 124), width=2)
        if llena:
            d.polygon([(x + 12, y + 16), (x + 20, y + 5), (x + 30, y + 11), (x + 38, y + 3), (x + 46, y + 16)], fill=(255, 255, 255), outline=TINTA)
        o = int(16 * abierta)
        d.polygon([(x, y + 14 - o // 3), (x + 56, y + 14 - o), (x + 56, y + 8 - o), (x, y + 8 - o // 3)], fill=(206, 222, 224), outline=TINTA)
        self.txt((x + 28, y + 80), 'Papelera', 14, (255, 255, 255), False, 'ma')


def escritorio(t):
    q = Lienzo()
    for y in range(0, H, 4):                          # trama del fondo
        for x in range((y // 4 % 2) * 4, W, 8):
            q.d.point((x, y), fill=(52, 148, 146))
    q.carpeta(24, 22, 'Clientes')
    q.carpeta(24, 100, 'Pedidos', (244, 170, 120))
    q.carpeta(24, 178, 'Proveedores', (170, 214, 160))
    q.relieve(0, H - 34, W - 1, H - 1)
    q.boton(6, H - 29, 84, 24, 'Negocio', tam=15)
    q.relieve(W - 92, H - 29, W - 7, H - 5, True)
    q.txt((W - 49, H - 17), '1 ene 9:%02d' % (int(t / 6) + 2), 14, TINTA, False, 'mm')
    return q


def abrir(t, a, x, y, w, h):
    """Rectángulo que crece, como al abrir una ventana vieja. Devuelve True cuando ya está abierta."""
    return c01((t - a) / 0.14)


def novedad(q, n, t, a, alto=300):
    q.ventana(88, 70, 474, alto, 'Novedades de la versión 2027')
    q.txt((108, 108), f'Novedad {n} de 4', 14, SOMBRA, True)


def tilde(q, x, y, k):
    if k <= 0:
        return
    q.d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=VERDE, outline=TINTA)
    pts = [(x - 8, y), (x - 2, y + 7), (x + 9, y - 7)]
    if k < 0.5:
        q.d.line(pts[:2], fill=(255, 255, 255), width=4)
    else:
        q.d.line(pts, fill=(255, 255, 255), width=4)


def pantalla(t):
    q = escritorio(t)
    if t < DOM:                                        # aviso de actualización
        k = c01((t - AVISO) / 0.16)
        if 0 < k < 1:
            w, h = int(430 * k), int(230 * k)
            q.d.rectangle((320 - w // 2, 222 - h // 2, 320 + w // 2, 222 + h // 2), outline=(255, 255, 255), width=2)
        elif k >= 1:
            q.ventana(105, 107, 430, 230, 'Actualización disponible')
            q.relieve(125, 155, 189, 219, True, AMAR)
            q.txt((157, 187), '27', 34, ROJO, True, 'mm')
            q.txt((206, 152), 'Tu negocio 2027', 27, TINTA, True)
            q.txt((206, 188), 'Hay una versión nueva', 17)
            q.txt((206, 209), 'lista para instalar.', 17)
            ap = CLIC <= t < CLIC + 0.16
            q.boton(150, 270, 160, 44, 'Instalar', ap, t > CLIC - 0.5, 20)
            q.boton(330, 270, 160, 44, 'Más tarde', False, False, 20)
        u = suave((t - 1.55) / 1.45)
        q.cursor(560 + (236 - 560) * u, 420 + (292 - 420) * u + 26 * math.sin(math.pi * u))
    elif t < ARCH:                                     # 1. los domingos
        novedad(q, 1, t, DOM)
        q.txt((108, 130), 'Se corrigió un error por el', 19, TINTA, True)
        q.txt((108, 153), 'que trabajabas los domingos.', 19, TINTA, True)
        x0, y0, cw, ch = 108, 190, 62, 28
        for i, d in enumerate(('Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do')):
            q.txt((x0 + i * cw + cw / 2, y0 + 8), d, 15, ROJO if i == 6 else TINTA, True, 'mm')
        tx = t - DOM
        for s in range(4):
            for i in range(7):
                a, b = x0 + i * cw, y0 + 20 + s * ch
                lib = i == 6 and tx > 1.15 + s * 0.22
                q.relieve(a, b, a + cw - 4, b + ch - 4, True, (196, 232, 196) if lib else LUZ)
                if i < 6 or not lib:
                    q.d.rectangle((a + 7, b + 7, a + cw - 12, b + ch - 11), fill=BARRA if i == 6 else (150, 170, 190))
                else:
                    q.txt((a + cw / 2 - 2, b + ch / 2 - 2), 'libre', 14, VERDE, True, 'mm')
        tilde(q, 528, 142, c01((tx - 2.15) / 0.16))
        fila = min(3.0, max(0.0, (tx - 0.95) / 0.22))
        k = suave((tx - 0.2) / 0.75)
        q.cursor(400 + (x0 + 6 * cw + 30 - 400) * k, 420 + (y0 + 32 - 420) * k + fila * ch)
    elif t < STOCK:                                    # 2. el archivo a la papelera
        tx = t - ARCH
        for i, (x, y, n) in enumerate(((230, 40, 'precios_final'), (400, 40, 'precios_final_2'), (230, 140, 'precios_FINAL'))):
            q.documento(x, y, n)
        ox, oy, px, py = 190, 268, 520, 296
        k = suave((tx - 1.0) / 0.95)
        cae = c01((tx - 1.98) / 0.22)
        q.papelera(px, py, c01((tx - 1.55) / 0.25) * (1 - c01((tx - 2.25) / 0.15)), tx > 2.2)
        x, y = ox + (px + 6 - ox) * k, oy + (py - 34 - oy) * k - 60 * math.sin(math.pi * k)
        if cae < 1:
            q.documento(x, y + 40 * cae, 'precios_final_FINAL_ahora_si' if k < 0.75 else '', tx > 0.6 and k < 0.75)
        if tx < 2.1:
            q.cursor(x + 22 + 140 * (1 - suave(tx / 0.55)), y + 22 + 90 * (1 - suave(tx / 0.55)))
        else:
            q.cursor(px + 28, py + 4)
        if tx > 2.35:
            q.ventana(150, 150, 330, 118, 'Novedad 2 de 4')
            q.txt((172, 196), 'Se eliminó 1 archivo', 21, TINTA, True)
            q.txt((172, 224), 'y ningún precio.', 19)
            tilde(q, 440, 214, c01((tx - 2.5) / 0.16))
    elif t < PRECIO:                                   # 3. el stock coincide
        tx = t - STOCK
        novedad(q, 3, t, STOCK)
        q.txt((108, 130), 'El stock de la pantalla ya', 19, TINTA, True)
        q.txt((108, 153), 'coincide con el del depósito.', 19, TINTA, True)
        k = suave((tx - 1.15) / 0.95)
        v = round(37 + (24 - 37) * k)
        ok = v == 24 and k >= 1
        for x, n, val in ((108, 'Pantalla', v), (334, 'Depósito', 24)):
            q.relieve(x, 200, x + 208, 336, True, (22, 34, 30))
            q.txt((x + 104, 220), n, 17, (170, 214, 190), True, 'mm')
            q.txt((x + 104, 284), str(val), 86, (120, 240, 160) if ok or n == 'Depósito' else (255, 150, 96), True, 'mm')
        tilde(q, 325, 268, c01((k - 1) + (tx - 2.1) / 0.16 + 0.0) if ok else 0)
    elif t < LISTO:                                    # 4. cascada de «¿precio?»
        tx = t - PRECIO
        rng = random.Random(8)
        cerrar = 1.95
        n = min(40, int((tx / 1.45) ** 1.6 * 40)) if tx < cerrar else max(0, 40 - int((tx - cerrar) / 0.42 * 40))
        for i in range(n):
            vx, vy = 18 + (i * 47) % 330 + rng.randint(-6, 6), 8 + (i * 31) % 270 + rng.randint(-6, 6)
            q.ventana(vx, vy, 250, 104, f'Mensaje {i + 1}')
            q.txt((vx + 18, vy + 44), ('¿Precio?', 'Hola, ¿precio?', 'Precio??', '¿Me pasás el precio?')[i % 4], 22, TINTA, True)
        if tx > cerrar + 0.42:
            q.ventana(110, 140, 420, 160, 'Novedad 4 de 4')
            q.txt((134, 188), 'Los precios se contestan', 23, TINTA, True)
            q.txt((134, 218), 'solos. Los 40.', 23, TINTA, True)
            tilde(q, 494, 226, c01((tx - cerrar - 0.55) / 0.16))
    else:                                              # instalado
        tx = t - LISTO
        q.ventana(95, 120, 450, 214, 'Instalando Tu negocio 2027')
        p = 0.72 + 0.28 * suave(tx / 0.7)
        listo = tx > 0.75
        q.txt((320, 180), '¡Listo!' if listo else f'{int(p * 100)} %', 40, TINTA, True, 'mm')
        q.relieve(125, 214, 515, 246, True, LUZ)
        for i in range(int(p * 24)):
            q.d.rectangle((130 + i * 16, 219, 130 + i * 16 + 12, 241), fill=VERDE if listo else BARRA)
        q.txt((320, 288), 'Tu negocio 2027 ya está instalado.' if listo else 'Un momento…', 20, TINTA, False, 'mm')
    return q.im


def _mascara():
    f = np.ones((H * 4, W * 4, 3), np.float32) * 0.80
    for c in range(3):                                 # tríadas de fósforo
        f[:, c::3, c] = 1.30
    f *= np.array([0.80, 1.10, 1.10, 0.80], np.float32)[np.arange(H * 4) % 4][:, None, None]
    return f


MASC = None


def tubo(im, fuerza=1.0):
    """Imagen final del tubo. `fuerza` 1 = macro (se ven líneas y fósforos); 0 = plano general, sin trama para que no haga muaré."""
    global MASC
    if fuerza <= 0:
        return im.resize((W * 2, H * 2), Image.BILINEAR)
    if MASC is None:
        MASC = _mascara()
    g = im.resize((W * 4, H * 4), Image.NEAREST)
    a = np.asarray(g, np.float32)
    a = (a + np.roll(a, 1, 1) + np.roll(a, 2, 1)) / 3
    return Image.fromarray(np.clip(a * (1 + (MASC - 1) * fuerza), 0, 255).astype(np.uint8))


if __name__ == '__main__':
    ts = [float(x) for x in sys.argv[1].split(',')]
    S = Image.new('RGB', (3 * W, -(-len(ts) // 3) * H))
    for i, t in enumerate(ts):
        S.paste(pantalla(t), (i % 3 * W, i // 3 * H))
    S.save('/tmp/ui.jpg', quality=90)
