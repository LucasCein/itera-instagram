"""Diseño sonoro y música de «Equilibrio», sintetizados desde cero (sin muestras de terceros).
Sincronizado con T de scripts/estudio/equilibrio.py.  →  public/estudio/equilibrio/sonido.wav
"""
import os
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 21.0
N = int(SR * DUR)
rng = np.random.default_rng(5)
L = np.zeros(N)
R = np.zeros(N)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T = dict(ventas=2.5, stock=3.85, clientes=5.25, envios=5.75, caos=6.5, extra=(7.2, 7.75, 8.3, 8.9), itera=10.3, conecta=11.4, calma=12.2, fin=16.2, card=19.1)
VOZ = [(0.3, 6.02), (6.6, 3.6), (10.5, 5.48), (16.3, 4.12)]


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



def tink(f, d=1.4):
    """Pieza cerámica que se engancha: golpe metálico corto + resonancia."""
    t = ta(d)
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (3 + 2 * m)) for m, a in ((1, 1), (2.76, 0.5), (5.4, 0.25), (8.9, 0.1)))
    return s * np.minimum(1, t / 0.002)


def crujido(d):
    t = ta(d)
    n = bp(rng.standard_normal(len(t)), 700, 2400)
    mod = np.abs(np.sin(2 * np.pi * 3.1 * t)) ** 6 + 0.3 * np.abs(np.sin(2 * np.pi * 1.7 * t + 1)) ** 8
    return n * mod


def pad(freqs, d):
    t = ta(d)
    s = sum(np.sin(2 * np.pi * f * (1 + det) * t + k) for k, f in enumerate(freqs) for det in (-0.0015, 0, 0.0017))
    return s / (len(freqs) * 3) * np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)


def main():
    mL, mR = np.zeros(N), np.zeros(N)
    bus = (mL, mR)
    # aire del estudio
    amb = filt(rng.standard_normal(N), 'lowpass', 900) * 0.03
    L[:] += amb
    R[:] += np.roll(amb, 1201)
    # colchón suave que se vuelve inestable (desafinado) en el caos y se resuelve con Ítera
    add(pad([nota(m) for m in (50, 57, 62, 66)], T['caos'] + 0.8), 0.0, 0.16, bus=bus)
    t = ta(T['itera'] - T['caos'] + 0.6)
    wob = sum(np.sin(2 * np.pi * nota(m) * t * (1 + 0.012 * np.sin(2 * np.pi * (0.7 + i * 0.3) * t))) for i, m in enumerate((49, 56, 63, 67)))
    add(wob / 4 * np.minimum(1, t / 0.6) * np.minimum(1, (t[-1] - t) / 0.6), T['caos'], 0.12, bus=bus)
    add(pad([nota(m) for m in (50, 57, 62, 66, 69, 74)], DUR - T['itera']), T['itera'], 0.2, bus=bus)
    # piezas que llegan y se enganchan
    for k, f0 in (('ventas', 880), ('stock', 660), ('clientes', 1320), ('envios', 990)):
        add(whoosh(0.6, 300, 3000), T[k] - 0.6, 0.12)
        add(tink(f0), T[k], 0.3, pan=-0.3 if k == 'ventas' else 0.3)
    for i, a in enumerate(T['extra']):
        add(whoosh(0.5, 400, 4000), a - 0.5, 0.12)
        add(tink(1100 + i * 170, 1.0), a, 0.26, pan=-0.4 + i * 0.25)
    # crujidos de alambre mientras se bambolea
    add(crujido(T['itera'] - T['caos']) * np.linspace(0.3, 1, int((T['itera'] - T['caos']) * SR)), T['caos'], 0.16)
    # Ítera: campana grave + brillo de vidrio; conexiones que se encienden
    add(golpe(46, 2.0), T['itera'] + 0.9, 0.4)
    add(tink(523.25, 3.0), T['itera'] + 0.95, 0.35)
    for i in range(4):
        add(campana(nota(81 + (0, 4, 7, 12)[i]), 2.0), T['conecta'] + i * 0.22, 0.12, pan=-0.4 + i * 0.27)
    # celesta lenta durante el giro final
    seq = [74, 78, 81, 86, 85, 81, 78, 76]
    for i in range(14):
        add(pluck(nota(seq[i % 8] + 12), 1.2), T['calma'] + 0.6 + i * 0.5, 0.08, pan=0.3 * np.sin(i), bus=bus)
    add(whoosh(0.8, 500, 5000), T['card'] - 0.4, 0.15)
    add(tink(784, 2.5), T['card'] + 0.3, 0.3)
    duck = np.ones(N)
    for a, d in VOZ:
        duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.55
    kk = int(0.1 * SR)
    duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
    out = np.stack([L + mL * duck, R + mR * duck], axis=1)
    out = np.tanh(out * 1.2) / 1.2
    out /= max(1e-6, np.abs(out).max()) / 0.7
    out *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.6)[:, None]
    path = os.path.join(ROOT, 'public', 'estudio', 'equilibrio', 'sonido.wav')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(path)


if __name__ == '__main__':
    main()
