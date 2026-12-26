"""Música de los Reels: bases con onda, como las que se usan en marketing, compuestas acá (nada de temas ajenos: los de la biblioteca
comercial de TikTok solo se pueden usar dentro de TikTok).

Pedido de Lucas (25/12/2026): «que no tape la voz… bien marketinera, que pegue con los videos, que no haga tanto quilombo, pero que
acompañe». Instrumentos muestreados (FluidR3 GM y MuseScore General, licencia MIT) + batería y bajo 808 sintetizados.

    from itera3d.musica import musica
    L, R = musica('funk', 20.6, partes=[(0, 2), (12.7, 3)], frenos=[12.25], seed=3)

partes: (segundo, energía 1-3). 1 = armonía y percusión liviana · 2 = entra el beat · 3 = completo, con melodía.
frenos: segundos donde todo se calla un instante (remate, giro). El tempo se ajusta para que el último cambio de parte caiga en compás.
Hace falta: apt install fluidsynth fluid-soundfont-gm musescore-general-soundfont-small
"""
import os
import struct
import subprocess
import tempfile

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.io import wavfile

SR = 48000
SF = {'f': '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'm': '/usr/share/sounds/sf3/MuseScore_General_Lite.sf3'}

# instrumentos: (banco de sonidos, programa GM, ganancia, paneo, pasa-altos, pasa-bajos, sala)
INS = {
    'piano': ('m', 0, 1.0, -.1, 170, 6500, .16), 'rhodes': ('f', 4, 1.0, .12, 160, 3600, .14), 'marimba': ('m', 12, 1.1, .2, 180, 7000, .16),
    'vibra': ('m', 11, .8, -.2, 250, 6000, .22), 'glock': ('m', 9, .5, .3, 500, 9000, .25), 'nylon': ('m', 24, 1.1, -.25, 150, 6500, .12),
    'acustica': ('m', 25, 1.0, .3, 170, 7500, .10), 'limpia': ('f', 27, .8, .4, 220, 6000, .12), 'muteada': ('f', 28, .9, -.4, 220, 5200, .10),
    'bajo': ('m', 33, 1.15, 0, 38, 1500, .0), 'slap': ('m', 36, .95, 0, 42, 2600, .0), 'contrabajo': ('m', 32, 1.25, 0, 40, 1800, .03),
    'pizz': ('m', 45, 1.1, .15, 180, 7000, .20), 'cuerdas': ('m', 48, .55, 0, 260, 5000, .28), 'organo': ('m', 17, .5, .25, 220, 3800, .10),
    'pluck': ('f', 87, .5, .2, 260, 5200, .22), 'campanas': ('f', 88, .45, -.25, 300, 5000, .30), 'trompeta': ('m', 59, .55, .2, 260, 4200, .18),
    'melodica': ('m', 21, .6, .15, 260, 4200, .16), 'tuba': ('m', 58, 1.2, 0, 45, 1200, .06), 'clarinete': ('m', 71, .7, .2, 240, 5200, .20), 'banjo': ('m', 105, .8, .3, 220, 6500, .10),
}


def _f(x, tipo, fc, orden=2):
    return sosfilt(butter(orden, fc, tipo, fs=SR, output='sos'), x)


def _vlq(n):
    b = [n & 127]
    while n > 127:
        n >>= 7
        b.append((n & 127) | 128)
    return bytes(reversed(b))


def _tocar(inst, notas, bpm, dur):
    """notas: (tiempo en negras, duración en negras, altura MIDI, fuerza 0-1) → audio estéreo."""
    banco, prog, gan, pan, hp, lp, _ = INS[inst]
    ev = []
    for b, d, p, v in notas:
        ev += [(int(b * 480), 1, p, min(127, max(1, int(v * 127)))), (int((b + d) * 480), 0, p, 0)]
    ev.sort()
    tr, t0 = bytes([0, 0xC0, prog]), 0
    tr = b'\x00\xff\x51\x03' + struct.pack('>I', int(60e6 / bpm))[1:] + tr
    for t, on, p, v in ev:
        tr += _vlq(t - t0) + bytes([0x90 if on else 0x80, p, v])
        t0 = t
    tr += b'\x00\xff\x2f\x00'
    with tempfile.TemporaryDirectory() as d:
        open(f'{d}/a.mid', 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(tr)) + tr)
        subprocess.run(['fluidsynth', '-ni', '-q', '-r', str(SR), '-g', '0.7', '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0', '-F', f'{d}/a.wav', SF[banco], f'{d}/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x = wavfile.read(f'{d}/a.wav')[1].astype(np.float64) / 32768
    n = int(dur * SR)
    x = np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0))).mean(1)
    x = _f(_f(x, 'highpass', hp), 'lowpass', lp) * gan
    return np.stack([x * np.sqrt(.5 * (1 - pan)) * 1.414, x * np.sqrt(.5 * (1 + pan)) * 1.414])


# ------------------------------------------------------------------ batería
class Bateria:
    def __init__(self, seed, caracter):
        self.r = np.random.default_rng(seed)
        self.c = caracter                                                     # 'seca', 'polvo' (lo-fi), 'tech'

    def bombo(self):
        t = np.arange(int(.34 * SR)) / SR
        f0, fin, dec = {'seca': (150, 52, 11), 'polvo': (120, 50, 13), 'tech': (170, 48, 10)}[self.c]
        s = np.sin(2 * np.pi * (fin * t + (f0 - fin) * (1 - np.exp(-t * 34)) / 34)) * np.exp(-t * dec)
        s += .16 * _f(self.r.standard_normal(len(t)), 'lowpass', 2600) * np.exp(-t * 240)
        return np.tanh(1.7 * s) * .9

    def caja(self):
        t = np.arange(int(.26 * SR)) / SR
        c = (np.sin(2 * np.pi * 192 * t) + .6 * np.sin(2 * np.pi * 331 * t)) * np.exp(-t * 26)
        q = _f(_f(self.r.standard_normal(len(t)), 'highpass', 900), 'lowpass', 5200 if self.c == 'polvo' else 8200) * np.exp(-t * 19)
        return np.tanh(.75 * c + .62 * q) * .62

    def palma(self):
        t = np.arange(int(.24 * SR)) / SR
        e = sum(np.where(t >= a, np.exp(-(t - a) * k), 0) for a, k in ((0, 210), (.011, 210), (.022, 190), (.031, 24)))
        return _f(_f(self.r.standard_normal(len(t)), 'highpass', 850), 'lowpass', 6200) * e * .42

    def chasquido(self):
        t = np.arange(int(.12 * SR)) / SR
        x = _f(self.r.standard_normal(len(t)), 'bandpass', (1500, 3400)) * np.exp(-t * 62)
        return (x + .22 * np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 90)) * .75

    def aro(self):
        t = np.arange(int(.07 * SR)) / SR
        return (np.sin(2 * np.pi * 820 * t) + .5 * np.sin(2 * np.pi * 1690 * t)) * np.exp(-t * 95) * .4

    def hat(self, abierto=False):
        d = .2 if abierto else .05
        t = np.arange(int(d * SR)) / SR
        x = _f(self.r.standard_normal(len(t)), 'highpass', 6500, 4)
        return _f(x, 'lowpass', 9000 if self.c == 'polvo' else 13000) * np.exp(-t * (17 if abierto else 70)) * .62

    def maraca(self):
        t = np.arange(int(.075 * SR)) / SR
        return _f(self.r.standard_normal(len(t)), 'bandpass', (4200, 10500)) * np.sin(np.pi * np.minimum(1, t / .075)) ** 2 * .48

    def conga(self, alta=True):
        t = np.arange(int(.2 * SR)) / SR
        f = 330 if alta else 215
        return np.sin(2 * np.pi * (f * t + 5 * (1 - np.exp(-t * 60)) / 6)) * np.exp(-t * 20) * .45


def _808(p, d, fuerza):
    t = np.arange(int(d * SR)) / SR
    f = 440 * 2 ** ((p - 69) / 12)
    s = np.sin(2 * np.pi * (f * t + 2.0 * (1 - np.exp(-t * 40)) / 6)) * np.exp(-t * 1.5) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03)
    return np.tanh(2.3 * s) * .52 * fuerza                                     # la saturación lo hace audible en el celular


# ------------------------------------------------------------------ estilos
def P(s):
    """'x..x|..x.' → posiciones en semicorcheas; X = acento."""
    s = s.replace('|', '').replace(' ', '')
    return [(i / 4, {'x': .72, 'X': 1.0, 'o': .42}[c]) for i, c in enumerate(s) if c != '.']


m7, M7, dom, men, may = (0, 3, 7, 10), (0, 4, 7, 11), (0, 4, 7, 10), (0, 3, 7), (0, 4, 7)
# cada estilo: tempo, swing, carácter de batería, acordes (raíz, tipo) uno por compás, patrones y motivo (grado MIDI, inicio, duración)
ESTILOS = {
    # beat seguro, piano corto y 808: ideas de negocio, ventas
    'beat': dict(bpm=88, swing=.10, bat='seca', ac=[(57, m7), (53, M7), (60, may), (55, dom)], arm='piano', ritmo_arm='x..x..x.|..x...o.', largo=.55,
                 bajo='808', ritmo_bajo='X..x....|..x..x..', bombo='X..x....|..x.....', golpe='palma', pat_golpe='....X...|....X...', hat='x.x.x.xo|x.x.xoxo',
                 mel='campanas', motivo=[(76, 0, .5), (79, .75, .5), (81, 1.5, 1), (79, 4, .5), (76, 4.75, .5), (74, 5.5, 1.2)]),
    # bajo que camina y guitarra cortada: simpático, comercial
    'funk': dict(bpm=106, swing=.12, bat='seca', ac=[(52, m7), (57, dom), (52, m7), (59, m7)], arm='limpia', ritmo_arm='..x..x..|x..x..x.', largo=.18,
                 bajo='bajo', ritmo_bajo='X..x..x.|..xx..x.', octavas=True, bombo='X.....x.|..X.....', golpe='palma', pat_golpe='....X...|....X..o', hat='x.xox.xo|x.xox.xx',
                 mel='organo', motivo=[(71, .5, .4), (74, 1, .4), (76, 1.5, .8), (79, 5, .4), (76, 5.5, .4), (74, 6, .8)]),
    # rhodes y batería con polvo: consejos, educativo
    'lofi': dict(bpm=80, swing=.20, bat='polvo', ac=[(53, M7), (52, m7), (57, m7), (55, dom)], arm='rhodes', ritmo_arm='X.....x.|....x...', largo=1.3,
                 bajo='contrabajo', ritmo_bajo='X.....x.|..x...x.', bombo='X.....x.|..X.....', golpe='caja', pat_golpe='....x...|....x...', hat='x.o.x.o.|x.o.x.oo',
                 mel='vibra', motivo=[(76, .5, .7), (72, 1.5, .5), (74, 2, 1.4), (79, 4.5, .7), (76, 5.5, .5), (72, 6, 1.4)]),
    # arpegio y bombo suave en negras: sistemas, pantallas
    'tech': dict(bpm=116, swing=0, bat='tech', ac=[(57, m7), (53, M7), (48, M7), (55, may)], arm='pluck', arpegio='xoxxoxxo|xoxxoxxo', largo=.3, bombeo=True,
                 bajo='bajo', ritmo_bajo='..x...x.|..x...x.', bombo='X...X...|X...X...', golpe='palma', pat_golpe='....X...|....X...', hat='..x...x.|..x...xo',
                 mel='campanas', motivo=[(76, 0, 1), (72, 1.5, 1), (79, 4, 1), (74, 5.5, 1)]),
    # marimba, pizzicato y chasquidos: curiosidad, humor
    'curioso': dict(bpm=104, swing=.14, bat='seca', ac=[(60, may), (57, men), (62, men), (55, dom)], arm='pizz', ritmo_arm='..x...x.|..x...x.', largo=.25,
                    bajo='contrabajo', ritmo_bajo='X...x...|X...x...', quinta=True, bombo='X.......|X.....x.', golpe='chasquido', pat_golpe='....X...|....X...', hat='', extra=('maraca', 'x.o.x.o.|x.o.x.o.'),
                    mel='marimba', motivo=[(72, 0, .3), (76, .5, .3), (79, 1, .3), (76, 1.75, .3), (81, 2.5, .5), (79, 4, .3), (77, 4.5, .3), (74, 5, .3), (71, 5.75, .3), (74, 6.5, .5)]),
    # guitarra acústica, palmas y pandereta: cercano, de barrio
    'acustico': dict(bpm=98, swing=.06, bat='seca', ac=[(55, may), (62, may), (52, m7), (60, may)], arm='acustica', rasguido='X...x.xo|..x.x.xo', largo=.4,
                     bajo='bajo', ritmo_bajo='X.....x.|X.....x.', bombo='X.....x.|X.......', golpe='palma', pat_golpe='....X...|....X...', hat='', extra=('maraca', 'xoxoxoxo|xoxoxoxo'),
                     mel='glock', motivo=[(79, 0, .5), (83, .5, .5), (86, 1, 1), (81, 4, .5), (83, 4.5, .5), (79, 5, 1)]),
    # dembow suave con nylon: verano, ventas con calle
    'latino': dict(bpm=94, swing=0, bat='seca', ac=[(57, men), (53, may), (60, may), (55, may)], arm='nylon', arpegio='x..x..x.|x..x..x.', largo=.5,
                   bajo='808', ritmo_bajo='X..x..x.|X..x..x.', bombo='X...X...|X...X...', golpe='aro', pat_golpe='...X..X.|...X..X.', hat='..o...o.|..o...o.', extra=('conga', '......x.|.....xx.'),
                   mel='marimba', motivo=[(76, 0, .4), (76, .75, .4), (74, 1.5, .4), (72, 2, .8), (76, 4, .4), (79, 4.75, .4), (76, 5.5, 1)]),
    # piano que crece, cuerdas y bombo de a poco: historias
    'emotivo': dict(bpm=84, swing=0, bat='polvo', ac=[(53, M7), (60, may), (55, may), (57, m7)], arm='piano', arpegio='x.x.x.x.|x.x.x.x.', largo=1.2,
                    bajo='contrabajo', ritmo_bajo='X.......|........', colchon='cuerdas', bombo='X.......|..x.....', golpe='chasquido', pat_golpe='....x...|....x...', hat='', extra=('maraca', '..o...o.|..o...o.'),
                    mel='piano', motivo=[(77, 0, 1.4), (76, 1.5, .4), (72, 2, 1.8), (79, 4, 1.4), (76, 5.5, .4), (74, 6, 1.8)]),
    # contrabajo, escobillas y clarinete: elegante, con aire
    'jazz': dict(bpm=92, swing=.30, bat='polvo', ac=[(62, m7), (55, dom), (60, M7), (57, dom)], arm='rhodes', ritmo_arm='...x....|..x.....', largo=.5,
                 bajo='contrabajo', camina=True, bombo='o.......|o.......', golpe='chasquido', pat_golpe='....x...|....x...', hat='x...x.o.|x...x.o.',
                 mel='clarinete', motivo=[(77, .5, .4), (76, 1, .4), (74, 1.5, .9), (72, 4.5, .4), (74, 5, .4), (79, 5.5, 1.1)]),
    # tuba, banjo y palmas: chiste de pueblo
    'fanfarria': dict(bpm=108, swing=.16, bat='seca', ac=[(60, may), (55, dom), (60, may), (65, may)], arm='banjo', ritmo_arm='..x...x.|..x...xo', largo=.2,
                      bajo='tuba', ritmo_bajo='X...x...|X...x...', quinta=True, bombo='X.......|X.......', golpe='palma', pat_golpe='....x...|....x...', hat='', extra=('maraca', '..x...x.|..x...x.'),
                      mel='clarinete', motivo=[(72, 0, .3), (74, .5, .3), (76, 1, .3), (79, 1.5, .6), (77, 4, .3), (76, 4.5, .3), (74, 5, .3), (71, 5.5, .6)]),
}


def musica(estilo, dur, partes=((0, 2),), frenos=(), seed=1, tono=0):
    e = ESTILOS[estilo]
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    partes = sorted(partes)
    # tempo: que el último cambio de parte caiga en el comienzo de un compás
    bpm = e['bpm']
    cambio = partes[-1][0] if partes[-1][0] > 2 else 0
    if cambio:
        c = max(1, round(cambio * bpm / 240))
        nuevo = c * 240 / cambio
        if .9 < nuevo / bpm < 1.1:
            bpm = nuevo
        else:
            c2 = max(1, round(cambio * bpm / 120)) / 2                         # medio compás
            bpm = c2 * 240 / cambio
    neg = 60 / bpm
    compases = int(np.ceil(dur / neg / 4)) + 1

    def nivel(b):
        t = b * neg + .02
        return [k for a, k in partes if a <= t][-1]

    def swing(q):                                                             # posición en negras; atrasa las semicorcheas impares
        s = round(q * 4)
        return q + (e['swing'] * .25 if s % 2 else 0)

    pistas = {}

    def nota(inst, b, d, p, v):
        if b * neg < dur - .15:
            pistas.setdefault(inst, []).append((max(0, b + r.normal(0, .008)), d, p + tono, v * r.uniform(.88, 1.0)))

    bat = Bateria(seed, e['bat'])
    seco = np.zeros((2, n))                                                   # batería
    grave = np.zeros(n)                                                       # 808
    bombos = []

    def pega(x, b, g, pan=0.0):
        i = int((b * neg + abs(r.normal(0, .002))) * SR)
        if i >= n:
            return
        x = x[:n - i] * g * r.uniform(.9, 1.0)
        seco[0, i:i + len(x)] += x * np.sqrt(.5 * (1 - pan)) * 1.414
        seco[1, i:i + len(x)] += x * np.sqrt(.5 * (1 + pan)) * 1.414

    for c in range(compases):
        b0 = c * 4
        raiz, tipo = e['ac'][c % 4]
        voces = sorted((raiz + i - 60) % 12 + 60 + (0 if (raiz + i) % 12 < 9 else -12) for i in tipo)     # acorde cerrado alrededor del do central
        k = nivel(b0)
        ult = c % 4 == 3
        # armonía
        if 'ritmo_arm' in e:
            for q, v in P(e['ritmo_arm']):
                for i, p in enumerate(voces):
                    nota(e['arm'], b0 + swing(q) + .012 * i, e['largo'], p, v * .62)
        if 'arpegio' in e:
            for j, (q, v) in enumerate(P(e['arpegio'])):
                es = voces + [voces[0] + 12, voces[1] + 12]
                nota(e['arm'], b0 + swing(q), e['largo'], es[(0, 2, 1, 3, 2, 4)[j % 6] % len(es)], v * .72)
        if 'rasguido' in e:
            for q, v in P(e['rasguido']):
                arriba = round(q * 4) % 4 == 2
                cu = [voces[0] - 12] + voces + [voces[0] + 12]
                for i, p in enumerate(cu[::-1] if arriba else cu):
                    nota(e['arm'], b0 + swing(q) + .018 * i, e['largo'], p, v * .6)
        if 'colchon' in e and k >= 2:
            for p in voces:
                nota(e['colchon'], b0, 3.9, p, .45)
        # bajo
        rb = raiz % 12 + 36 - (12 if raiz % 12 > 7 else 0)
        if k >= 2 or e['bajo'] in ('contrabajo', 'tuba'):
            if e.get('camina'):
                sig = e['ac'][(c + 1) % 4][0] % 12 + 36
                for j, p in enumerate((rb, rb + tipo[1], rb + 7, sig - 1 if sig > rb else sig + 1)):
                    nota(e['bajo'], b0 + j, .85, p, .78)
            else:
                ps = P(e['ritmo_bajo'])
                for j, (q, v) in enumerate(ps):
                    p = rb + (7 if e.get('quinta') and j % 2 else 12 if e.get('octavas') and j % 3 == 1 else 0)
                    d = (ps[j + 1][0] if j + 1 < len(ps) else 4) - q
                    if e['bajo'] == '808':
                        i = int((b0 + swing(q)) * neg * SR)
                        if i < n:
                            x = _808(p + tono, max(.12, d * neg * .92), v)[:n - i]
                            grave[i:i + len(x)] += x
                    else:
                        nota(e['bajo'], b0 + swing(q), min(d * .8, 1.6), p, v * .85)
        # batería
        if k >= 2:
            for q, v in P(e['bombo']):
                bombos.append((b0 + swing(q)) * neg)
                pega(bat.bombo(), b0 + swing(q), v * .8)
            for q, v in P(e['pat_golpe']):
                pega(getattr(bat, e['golpe'])(), b0 + swing(q), v * .75, .05)
            if ult:                                                           # relleno corto para que no sea un bucle
                for q in (3.5, 3.75):
                    pega(getattr(bat, e['golpe'])(), b0 + q, .34 + .2 * (q - 3.5), .12)
        if e['hat']:
            for q, v in P(e['hat']):
                if k >= 2 or round(q * 4) % 4 == 0:
                    pega(bat.hat(k == 3 and abs(q - 3.5) < .01), b0 + swing(q), v * (.62 if k >= 2 else .4), .3)
        if 'extra' in e:
            for j, (q, v) in enumerate(P(e['extra'][1])):
                x = bat.conga(j % 2 == 0) if e['extra'][0] == 'conga' else bat.maraca()
                pega(x, b0 + swing(q), v * (.8 if k >= 2 else .5), -.3)
        # melodía: frase de dos compases; suena sola arriba y contesta un compás por medio
        if c % 2 == 0 and (k == 3 or c == 0):
            for p, q, d in e['motivo']:
                if d >= .7:                                                   # las notas largas caen siempre en el acorde que suena
                    ra, ti = e['ac'][(c + int(q // 4)) % 4]
                    p = min((x for x in range(p - 4, p + 5) if (x - ra) % 12 in ti), key=lambda x: abs(x - p))
                nota(e['mel'], b0 + swing(q), d, p, .66)

    # mezcla interna
    baj = np.zeros((2, n))
    tot = np.zeros((2, n))
    envio = np.zeros((2, n))
    for ins, ns in pistas.items():
        x = _tocar(ins, ns, bpm, dur)
        nivel_ref = np.sqrt(np.mean(x ** 2)) + 1e-9
        obj = {e['bajo']: .105, e['mel']: .040, e.get('colchon'): .026}.get(ins, .058)
        x *= obj / nivel_ref
        if ins == e['bajo']:
            baj += x
        else:
            tot += x
            envio += x * INS[ins][6] * 2.2
    if grave.any():
        baj += _f(grave, 'highpass', 32) * .20
    bom = np.ones(n)                                                          # el bombo le hace lugar al bajo (y a todo, en 'tech')
    fondo = .5 if e.get('bombeo') else .28
    w = int(.24 * SR)
    curva = 1 - fondo * (1 - np.linspace(0, 1, w)) ** 1.6
    for t in bombos:
        i = int(t * SR)
        if i < n:
            m = min(w, n - i)
            bom[i:i + m] = np.minimum(bom[i:i + m], curva[:m])
    tot *= bom if e.get('bombeo') else (1 + bom) / 2
    baj *= bom * .8
    tot += baj + seco * .30
    envio += seco * .035
    # sala corta
    q = int(1.1 * SR)
    ir = np.stack([_f(_f(r.standard_normal(q), 'lowpass', 4200), 'highpass', 280) * np.exp(-np.arange(q) / SR * 5.5) for _ in range(2)])
    ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    tot += np.stack([fftconvolve(envio[i], ir[i])[:n] for i in (0, 1)]) * .55
    if e['bat'] == 'polvo':
        tot = np.stack([_f(x, 'lowpass', 8500) for x in tot])
    tot += 1.5 * np.stack([_f(x, 'highpass', 3200, 1) for x in tot])                 # aire: que se escuche en el celular
    # frenos: todo se corta un pulso y vuelve en el golpe
    g = np.ones(n)
    for a in frenos:
        i, j = int(a * SR), int((a + max(.25, neg * .9)) * SR)
        sig = [t for t, _ in partes if a < t < a + 1.2]
        if sig:
            j = int(sig[0] * SR)
        g[i:j] = 0
    s = int(.012 * SR)
    g = np.convolve(np.pad(g, s, mode='edge'), np.ones(s) / s, 'same')[s:-s]
    tot *= g
    # final: último golpe y cola, no un fundido largo
    f = int(.9 * SR)
    tot[:, -f:] *= np.linspace(1, 0, f) ** 1.3
    pico = np.max(np.abs(tot)) + 1e-9
    return np.tanh(tot / pico * 1.25) / np.tanh(1.25) * .85


def guardar(pista, destino):
    wavfile.write(destino, SR, (np.clip(pista.T, -1, 1) * 32767).astype(np.int16))
    return destino
