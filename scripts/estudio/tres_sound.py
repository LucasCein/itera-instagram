"""Música y diseño sonoro de «03:12» (motion tech), sintetizados desde cero (sin muestras de terceros).
Sincronizado con T de src/estudio/tres/Tres.tsx.  →  public/estudio/tres/sonido.wav
"""
import os
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 19.0
N = int(SR * DUR)
rng = np.random.default_rng(23)
L = np.zeros(N)
R = np.zeros(N)
mL = np.zeros(N)
mR = np.zeros(N)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T = dict(reloj=0.4, pedido=2.0, sale=2.35, factura=3.55, stock=4.63, cliente=6.05, envio=7.68, fin=8.75,
         nadie=9.2, automatizar=11.1, itera=12.5, nueve=13.15, llegas=14.6, hecho=15.15, card=16.35)
VOZ = [(0.4, 2.52), (3.6, 5.13), (9.4, 3.67), (13.9, 3.49)]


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


def marimba(f, d=0.7):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 40)) * np.exp(-t * 7)


def pluck(f, d=0.5):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 10)


def bajo(f, d=0.4):
    t = ta(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 6) * np.minimum(1, t / 0.005)


def campana(f, d=1.4):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5)


def pop(f=900, d=0.09):
    t = ta(d)
    return np.sin(2 * np.pi * f * t * (1 + 2.2 * np.exp(-t * 60))) * np.exp(-t * 45)


def vibra(d=0.42):
    t = ta(d)
    am = (np.sin(2 * np.pi * 22 * t) > -0.3).astype(float)
    x = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.5 + np.sin(2 * np.pi * 330 * t) * 0.3
    return filt(x, 'low', 900) * am * np.minimum(1, (d - t) / 0.03)


def whoosh(d=0.6, lo=300, hi=6000, up=True):
    t = ta(d)
    e = (t / d) ** 2.5 if up else np.sin(np.pi * t / d) ** 2
    return bp(rng.standard_normal(len(t)), lo, hi) * e * np.minimum(1, (d - t) / 0.02)


def golpe(f=70, d=0.5):
    t = ta(d)
    return np.sin(2 * np.pi * f * t * (1 + np.exp(-t * 30))) * np.exp(-t * 9) + filt(rng.standard_normal(len(t)), 'low', 600) * np.exp(-t * 25) * 0.6


def tick(d=0.03):
    t = ta(d)
    return bp(rng.standard_normal(len(t)), 2000, 8000) * np.exp(-t * 200)


def pad(f, d=1.0, det=0.004):
    t = ta(d)
    x = sum(np.sin(2 * np.pi * f * (1 + det * k) * t + k) for k in (-1, 0, 1)) / 3
    return filt(x, 'low', 2200) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3)


def main():
    M = (mL, mR)
    b = 60 / 112
    # A · noche: pulso grave + arpegio en la menor, del reloj hasta "nadie"
    arp = [57, 60, 64, 67, 64, 60]
    chords = [(45, (57, 60, 64)), (41, (53, 57, 60)), (43, (55, 59, 62)), (40, (52, 55, 59))]
    t0, k = 0.2, 0
    while t0 < T['nadie']:
        root, ch = chords[k % 4]
        add(pad(nota(ch[0]), 4 * b + 0.3) + pad(nota(ch[1]), 4 * b + 0.3) + pad(nota(ch[2]), 4 * b + 0.3), t0, 0.09, bus=M)
        for i in range(8):
            add(bajo(nota(root - 12) * 2, 0.22), t0 + i * b / 2, 0.22 if t0 > 2 else 0.1, bus=M)
            if t0 > 2.2:
                add(pluck(nota(arp[(k * 8 + i) % 6] + 12), 0.25), t0 + i * b / 2 + b / 4, 0.06, pan=(-0.5 if i % 2 else 0.5), bus=M)
            if t0 > 3.4 and i % 2 == 1:
                add(tick(), t0 + i * b / 2, 0.12, bus=M)
        t0 += 4 * b
        k += 1
    # reloj: tic tac
    for i in range(4):
        add(tick(0.02), 0.4 + i * 0.5, 0.3, pan=0.3 if i % 2 else -0.3)
    # aviso de pedido
    add(campana(nota(88), 1.0), T['pedido'], 0.18)
    add(campana(nota(95), 1.0), T['pedido'] + 0.09, 0.12)
    # viajes del pedido
    for a in (T['sale'], T['factura'] + 0.32, T['stock'] + 0.32, T['cliente'] + 0.32, T['envio'] + 0.32):
        add(whoosh(0.5, 400, 6000, up=False), a, 0.22, pan=0.2)
    # factura: impresora
    t = ta(0.45)
    imp = bp(rng.standard_normal(len(t)), 1500, 5000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * t))) * np.exp(-t * 2)
    add(imp, T['factura'], 0.22)
    add(golpe(90, 0.3), T['factura'] + 0.3, 0.4)
    # stock: rodillo de números
    for i in range(12):
        add(tick(0.015), T['stock'] + i * 0.05, 0.28)
    add(pop(1400), T['stock'] + 0.62, 0.25)
    # cliente: escribiendo + mensaje enviado
    add(pop(900), T['cliente'] + 0.25, 0.35)
    add(pop(1700, 0.06), T['cliente'] + 0.4, 0.22)
    # envío: caja que se cierra + etiqueta
    add(golpe(65, 0.4), T['envio'] + 0.3, 0.45)
    t = ta(0.3)
    add(bp(rng.standard_normal(len(t)), 800, 4000) * np.exp(-t * 8), T['envio'] + 0.15, 0.2)
    add(campana(nota(84), 1.2), T['fin'] + 0.15, 0.2)
    add(campana(nota(91), 1.2), T['fin'] + 0.22, 0.14)
    # B · se aleja: la música se apaga y queda un colchón
    add(whoosh(1.0, 200, 4000, up=False), T['nadie'], 0.3)
    add(pad(nota(57), 4.2) + pad(nota(64), 4.2), T['nadie'] + 0.2, 0.12, bus=M)
    add(pad(nota(60), 2.2) + pad(nota(67), 2.2), T['automatizar'], 0.1, bus=M)
    # C · amanecer: barrido y acorde mayor, groove luminoso
    add(whoosh(0.85, 300, 9000), T['nueve'] - 0.8, 0.35)
    add(sum(pad(nota(m), 3.5) for m in (60, 64, 67, 72)), T['nueve'] - 0.05, 0.12, bus=M)
    for i in range(14):
        add(tick(0.012), T['nueve'] - 0.1 + i * 0.045, 0.2)
    t0, k = T['nueve'], 0
    maj = [(48, (60, 64, 67)), (53, (65, 69, 72)), (45, (57, 60, 64)), (55, (59, 62, 67))]
    while t0 < T['card']:
        root, ch = maj[k % 4]
        for i in range(8):
            add(bajo(nota(root - 12) * 2, 0.25), t0 + i * b / 2, 0.2, bus=M)
            add(marimba(nota(ch[i % 3] + 12), 0.35), t0 + i * b / 2 + b / 4, 0.07, pan=(-0.4 if i % 2 else 0.4), bus=M)
        t0 += 4 * b
        k += 1
    for i in range(4):
        add(campana(nota(84 + i * 2), 0.9), T['llegas'] + i * 0.18 + 0.1, 0.13, pan=(i - 1.5) * 0.3)
    add(sum(campana(nota(m), 3.0) for m in (72, 76, 79, 84)) / 3, T['card'] + 0.1, 0.32, bus=M)
    add(bajo(nota(36) * 2, 2.0), T['card'] + 0.1, 0.4, bus=M)

    duck = np.ones(N)
    for a, d in VOZ:
        duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.5
    kk = int(0.12 * SR)
    duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
    out = np.stack([L + mL * duck, R + mR * duck], axis=1)
    out = np.tanh(out * 1.3) / 1.3
    out /= max(1e-6, np.abs(out).max()) / 0.7
    out *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.5)[:, None]
    path = os.path.join(ROOT, 'public', 'estudio', 'tres', 'sonido.wav')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(path)


if __name__ == '__main__':
    main()
