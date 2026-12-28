"""Texturas de «La habitación 12»: empapelado, alfombra, números, tableros, calcomanías. python3 scripts/estudio/hotel_tex.py"""
import math
import os
import random

from fuentes import _ttf, fuente as F
from PIL import Image, ImageDraw, ImageFilter

S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/estudio/hotel/tex')
os.makedirs(S, exist_ok=True)
r = random.Random(3)


def guarda(im, n):
    im.save(f'{S}/{n}.png')


def empapelado(n, fondo, a, b):
    """Damasco: hoja y tallo espejados, dos tintas."""
    w, h = 256, 384
    im = Image.new('RGB', (w * 6, h * 4), fondo)
    d = ImageDraw.Draw(im)

    def motivo(cx, cy, s):
        for lado in (-1, 1):
            for k in range(5):
                t = k / 4
                x, y, l = cx + lado * (18 + 46 * math.sin(t * 3.1)) * s, cy + (t - .5) * 210 * s, (34 - 14 * t) * s
                an = lado * (.6 + t)
                p = [(x + math.cos(an + q) * l * m, y + math.sin(an + q) * l * m * .55) for q, m in ((0, 1.3), (1.2, .55), (2.2, .6), (3.14, 1), (4.1, .6), (5.1, .55))]
                d.polygon(p, fill=a if k % 2 else b)
        d.ellipse((cx - 15 * s, cy - 34 * s, cx + 15 * s, cy + 20 * s), fill=b)
        d.line((cx, cy - 110 * s, cx, cy + 110 * s), fill=a, width=int(5 * s))
    for j in range(-1, 5):
        for i in range(-1, 7):
            motivo(i * w + (w / 2 if j % 2 else 0) + w / 2, j * h * .86 + h / 2, 1)
    guarda(im, n)


def alfombra():
    im = Image.new('RGB', (1800, 520), '#1E4A3C')
    d = ImageDraw.Draw(im)
    for y in (26, 470):
        d.rectangle((0, y, 1800, y + 22), fill='#C99A45')
    for i in range(0, 1800, 100):
        for y in (140, 260, 380):
            x = i + (50 if y == 260 else 0)
            d.polygon([(x, y - 44), (x + 36, y), (x, y + 44), (x - 36, y)], outline='#C99A45', width=5)
            d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#B8432F')
    guarda(im, 'alfombra')


def numero(n):
    im = Image.new('RGB', (300, 380), '#1E2B26')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((14, 14, 286, 366), 26, outline='#E0B964', width=9)
    d.text((150, 196), n, font=F('caprasimo', 210), fill='#E0B964', anchor='mm')
    guarda(im, 'n' + n)


def tablero(n, titulo, ocupada, color):
    """Un canal con las habitaciones 10 a 15: el mismo dato en tres soportes."""
    im = Image.new('RGB', (900, 640), '#FBF5E8')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 900, 130), fill=color)
    d.text((450, 66), titulo, font=F('dmsans', 78, 800), fill='#FFF8EA', anchor='mm')
    for k in range(6):
        x, y = 40 + (k % 3) * 280, 165 + (k // 3) * 230
        es = str(10 + k) == '12' and ocupada
        d.rounded_rectangle((x, y, x + 260, y + 205), 24, fill='#C4382B' if es else '#DDE9DC', outline='#C4382B' if es else '#9DBBA4', width=6)
        d.text((x + 130, y + (78 if es else 102)), str(10 + k), font=F('dmsans', 108, 800), fill='#FFF8EA' if es else '#1E4A3C', anchor='mm')
        if es:
            d.text((x + 130, y + 164), 'RESERVADA', font=F('dmsans', 36, 800), fill='#FFF8EA', anchor='mm')
    guarda(im, f'{n}{int(ocupada)}')


def calcos():
    for n, tx, c1, c2 in (('salta', 'SALTA', '#C4382B', '#FFF1D2'), ('mar', 'MAR DEL\nPLATA', '#2C6E9E', '#FFF1D2'), ('sur', 'SUR', '#1E4A3C', '#F2C22E')):
        im = Image.new('RGB', (400, 280), c1)
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((14, 14, 386, 266), 30, outline=c2, width=9)
        d.multiline_text((200, 140), tx, font=F('anton', 88 if '\n' in tx else 128), fill=c2, anchor='mm', align='center', spacing=2)
        guarda(im, 'cal_' + n)
    im = Image.new('RGB', (420, 260), '#F5E3A0')
    d = ImageDraw.Draw(im)
    d.text((210, 78), 'HAB.', font=F('reeniebeanie', 90), fill='#2B3A67', anchor='mm')
    d.text((210, 172), '12', font=F('reeniebeanie', 190), fill='#2B3A67', anchor='mm')
    guarda(im, 'nota')
    im = Image.new('RGB', (640, 420), '#143A2E')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 90, 580, 330), 34, fill='#E0B964')
    d.text((320, 168), 'Reserva nueva', font=F('dmsans', 62, 700), fill='#143A2E', anchor='mm')
    d.text((320, 262), 'Hab. 12', font=F('dmsans', 92, 800), fill='#143A2E', anchor='mm')
    guarda(im, 'pc')


empapelado('papel1', '#D9A78F', '#C98F76', '#E8BFA8')
empapelado('papel2', '#274F48', '#1F433D', '#33635A')
alfombra()
for n in ('10', '12', '14'):
    numero(n)
for o in (False, True):
    tablero('tel', 'TELÉFONO', o, '#7A4A2B')
    tablero('web', 'TU PÁGINA', o, '#663ADA')
    tablero('por', 'PORTALES', o, '#2C6E9E')
calcos()
open(S + '/caprasimo.ttf', 'wb').write(_ttf('caprasimo'))
