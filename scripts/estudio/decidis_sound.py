"""Diseño sonoro y música de «Mirás. Entendés. Decidís.», sintetizados desde cero (sin muestras de terceros).
Sincronizado con TL de src/estudio/decidis/Decidis.tsx.  →  public/estudio/decidis/sonido.wav
"""
import os
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 20.0
N = int(SR * DUR)
rng = np.random.default_rng(5)
L = np.zeros(N)
R = np.zeros(N)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TL = dict(q1=0.1, q2=1.6, q3=3.62, hojas=5.0, tarde=8.0, itera=9.25, tablero=10.2, vivo=13.2, miras=14.65, entendes=15.6, decidis=16.62, fin=17.6)
VOZ = [(0.1, 4.55), (5.1, 3.76), (9.3, 5.08), (14.7, 4.07)]


def ta(d):
    return np.arange(int(d * SR)) / SR


def add(sig, at, gain=1.0, pan=0.0, bus=None):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    s = sig[: N - i] * gain
    l, r = (L, R) if bus is None else bus
    l[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
    r[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))


def filt(x, kind, f):
    return sosfilt(butter(2, f, btype=kind, fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


def golpe(f=55, d=0.7):
    t = ta(d)
    return np.sin(2 * np.pi * f * t * (1 + 1.5 * np.exp(-t * 35))) * np.exp(-t * 6)


def click(f=3200, d=0.03):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t) + bp(rng.standard_normal(len(t)), 2500, 9000) * 0.6) * np.exp(-t * 180)


def whoosh(d=0.5, lo=400, hi=5000, rev=False):
    t = ta(d)
    e = np.sin(np.pi * t / d) ** 2 if not rev else (t / d) ** 3 * np.minimum(1, (d - t) / 0.02)
    return bp(rng.standard_normal(len(t)), lo, hi) * e


def pluck(f, d=0.6):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 10)) * np.exp(-t * 7) * np.minimum(1, t / 0.003)


def campana(f, d=1.8):
    t = ta(d)
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (2 + m)) for m, a in ((1, 1), (2.0, 0.4), (3.01, 0.2), (4.1, 0.1))) * np.minimum(1, t / 0.003)


def papel(d=0.35):
    t = ta(d)
    return bp(rng.standard_normal(len(t)), 1500, 7000) * np.sin(np.pi * t / d) ** 1.5


def main():
    mL, mR = np.zeros(N), np.zeros(N)
    bus = (mL, mR)
    # A · preguntas: tic-tic de cifras que no se asientan, golpe seco en cada pregunta
    for a, b in ((TL['q1'] + 0.4, TL['q2']), (TL['q2'] + 0.5, TL['q3']), (TL['q3'] + 0.5, TL['hojas'])):
        k = a
        while k < b - 0.05:
            add(click(2600 + rng.integers(0, 1600)), k, 0.05, pan=rng.uniform(-0.5, 0.5))
            k += 1 / 18
    for q in ('q1', 'q2', 'q3'):
        add(golpe(52), TL[q], 0.55)
        add(click(5200, 0.05), TL[q], 0.25)
    for c in ('q2', 'q3', 'hojas', 'miras', 'entendes', 'decidis', 'fin'):
        add(whoosh(0.44, 500, 6000), TL[c] - 0.22, 0.22, pan=0.2)
    # drone de tensión que crece hasta «ya es tarde»
    tt = ta(TL['tarde'])
    dr = (np.sin(2 * np.pi * 73.4 * tt) + 0.5 * np.sin(2 * np.pi * 110 * tt * (1 + 0.002 * np.sin(tt * 3)))) * (tt / TL['tarde']) ** 2
    add(filt(dr, 'lowpass', 400), 0, 0.22, bus=bus)
    # B · planillas: papeles que entran, teclado nervioso, «ya es tarde» con golpe grave
    for i in range(3):
        add(papel(), TL['hojas'] + 0.1 + i * 0.55, 0.35, pan=-0.3 + i * 0.3)
        add(golpe(80, 0.25), TL['hojas'] + 0.5 + i * 0.55, 0.2)
    k = TL['hojas'] + 0.6
    while k < TL['tarde'] - 0.2:
        add(click(1800 + rng.integers(0, 900), 0.025), k, 0.12, pan=rng.uniform(-0.3, 0.3))
        k += rng.uniform(0.06, 0.16)
    add(whoosh(1.0, 200, 3000, rev=True), TL['tarde'] - 1.0, 0.35)
    add(golpe(38, 1.6), TL['tarde'], 0.8)
    # planillas que caen
    add(whoosh(0.7, 150, 2000), TL['itera'], 0.25)
    # C · música: pulso a 120 bpm desde Ítera, arpegio que ordena
    beat = 0.5
    prog = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64]]
    at = TL['itera']
    n = 0
    while at < DUR - 0.5:
        ch = prog[(n // 4) % 4]
        add(pluck(nota(ch[n % 4] + 12), 0.5), at, 0.13, pan=(-0.3 + (n % 4) * 0.2), bus=bus)
        add(pluck(nota(ch[(n + 2) % 4] + 24), 0.4), at + beat / 2, 0.06, pan=0.3, bus=bus)
        if n % 2 == 0:
            add(golpe(50, 0.4), at, 0.3, bus=bus)
        else:
            add(filt(rng.standard_normal(int(0.08 * SR)) * np.exp(-ta(0.08) * 50), 'highpass', 1500), at, 0.08, bus=bus)
        if n % 4 == 0:
            b = nota(ch[0] - 24)
            add(filt(np.sin(2 * np.pi * b * ta(2.0)) * np.exp(-ta(2.0) * 1.2), 'lowpass', 250), at, 0.3, bus=bus)
        at += beat
        n += 1
    # aparición del tablero: tres «pops» y campanita
    for i, d in enumerate((0, 0.35, 0.55)):
        add(pluck(nota(76 + i * 3), 0.3), TL['tablero'] + d, 0.25, pan=-0.3 + i * 0.3)
        add(whoosh(0.25, 2000, 9000), TL['tablero'] + d - 0.08, 0.12)
    add(campana(nota(88)), TL['tablero'] + 1.1, 0.12)
    # en vivo: blips cada medio segundo
    k = TL['vivo']
    while k < TL['miras'] - 0.2:
        add(campana(nota(96), 0.25), k, 0.05, pan=0.4)
        k += 0.5
    # D · Mirás / Entendés / Decidís: tres golpes ascendentes; botón y confirmación
    for i, c in enumerate(('miras', 'entendes', 'decidis')):
        add(golpe(55 + i * 8, 0.8), TL[c], 0.5)
        add(campana(nota(72 + i * 4), 1.2), TL[c] + 0.02, 0.14)
    add(click(1400, 0.05), TL['decidis'] + 0.47, 0.4)
    add(campana(nota(84)), TL['decidis'] + 0.55, 0.18)
    add(campana(nota(91)), TL['decidis'] + 0.6, 0.1)
    # cierre: acorde
    add(sum(campana(nota(m), 2.8) for m in (69, 72, 76, 81)) / 3, TL['fin'] + 0.2, 0.3)
    duck = np.ones(N)
    for a, d in VOZ:
        duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.5
    kk = int(0.1 * SR)
    duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
    out = np.stack([L + mL * duck, R + mR * duck], axis=1)
    out = np.tanh(out * 1.3) / 1.3
    out /= max(1e-6, np.abs(out).max()) / 0.7
    out *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.5)[:, None]
    path = os.path.join(ROOT, 'public', 'estudio', 'decidis', 'sonido.wav')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(path)


if __name__ == '__main__':
    main()
