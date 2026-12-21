"""Música y diseño sonoro de «Ana» (corto con personaje), sintetizados desde cero (sin muestras de terceros).
Sincronizado con T de src/estudio/ana/TallerAna.tsx.  →  public/estudio/ana/sonido.wav
"""
import os
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 24.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)
mL = np.zeros(N)
mR = np.zeros(N)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T = dict(buzz=2.05, q1=5.72, q2=6.42, q3=7.23, q4=8.1, alud=8.8, zoom=10.25, tienda=11.0, contesta=12.55,
         precios=15.03, stock=16.06, envios=16.5, pagos=17.48, vuelve=18.3, card=21.15)
VOZ = [(0.3, 3.5), (4.1, 4.63), (11.0, 7.07), (18.6, 3.87)]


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


def main():
    M = (mL, mR)
    bpm = 104
    b = 60 / bpm
    # Fa mayor, juguetón: I – vi – IV – V
    prog = [(53, (65, 69, 72)), (50, (62, 65, 69)), (46, (58, 62, 65)), (48, (60, 64, 67))]
    mel = [72, 74, 76, 72, 77, 76, 74, 72, 69, 72, 74, 72, 70, 69, 67, 69]

    def compas(t0, k, dens=1.0, gain=1.0):
        root, ch = prog[k % 4]
        add(bajo(nota(root - 12) * 2, 0.5), t0, 0.5 * gain, bus=M)
        add(bajo(nota(root - 12) * 2, 0.4), t0 + 2.5 * b, 0.35 * gain, bus=M)
        for i in range(8):
            if dens < 1 and i % 2:
                continue
            m = ch[i % 3] + (12 if i in (3, 7) else 0)
            add(marimba(nota(m), 0.5), t0 + i * b / 2, 0.16 * gain, pan=(-0.4 if i % 2 else 0.4), bus=M)
        add(tick(), t0 + b, 0.08 * gain, bus=M)
        add(tick(), t0 + 3 * b, 0.08 * gain, bus=M)

    # A · calma (0 – buzz): sólo marimba suave
    t0, k = 0.0, 0
    while t0 < T['alud']:
        compas(t0, k, dens=0.5 if t0 < 4 else 1.0, gain=0.8 if t0 < 4 else 1.0)
        if t0 > 4:  # la melodía se pone ansiosa
            for i in range(4):
                add(pluck(nota(mel[(k * 4 + i) % 16] + 12), 0.3), t0 + i * b, 0.07, pan=0.2, bus=M)
        t0 += 4 * b
        k += 1
    # B · alud: frenético, sube de tono, corta en seco en el zoom
    t1 = T['alud']
    i = 0
    while t1 < T['zoom']:
        add(marimba(nota(72 + (i % 6) * 2 + (i // 6)), 0.25), t1, 0.14, pan=rng.uniform(-0.6, 0.6), bus=M)
        add(bajo(nota(41 + (i // 4)), 0.2), t1, 0.25, bus=M)
        t1 += b / 4
        i += 1
    # C · tienda: groove limpio y ordenado
    t0, k = T['tienda'] + 0.05, 0
    while t0 < T['vuelve']:
        compas(t0, k)
        for i in range(4):
            add(pluck(nota(mel[(k * 4 + i) % 16]), 0.4), t0 + i * b + b / 2, 0.06, pan=-0.2, bus=M)
        t0 += 4 * b
        k += 1
    # D · final: tranquilo, resuelve en la placa
    t0, k = T['vuelve'], 0
    while t0 < T['card']:
        compas(t0, k, dens=0.5, gain=0.85)
        t0 += 4 * b
        k += 1
    add(sum(campana(nota(m), 3.2) for m in (65, 69, 72, 77)) / 3, T['card'] + 0.1, 0.35, bus=M)
    add(bajo(nota(41), 2.0), T['card'] + 0.1, 0.4, bus=M)

    # torno: zumbido grave mientras gira
    for a, d in ((0, 8.9), (T['vuelve'], DUR - T['vuelve'] - 0.5)):
        t = ta(d)
        x = filt(rng.standard_normal(len(t)), 'low', 180) * 0.6 + np.sin(2 * np.pi * 55 * t) * 0.15
        env = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)
        add(x * env, a, 0.18)
    # vibraciones y mensajes
    for k in ('buzz', 'q1', 'q2', 'q3', 'q4'):
        add(vibra(), T[k] - 0.02, 0.32, pan=0.4)
        add(pop(1100), T[k], 0.3, pan=0.3)
    add(pop(1500), T['q4'] + 0.05, 0.25, pan=-0.2)
    # alud de mensajes (mismo orden que en el código: 11 filas)
    idx = 0
    for r in range(11):
        n = 3 if r < 6 else 2
        for kk in range(n):
            x = np.sin(idx * 127.1 + 7 * 127.1 + 311.7) * 43758.5453
            at = T['alud'] + r * 0.1 + (x - np.floor(x)) * 0.1 + 0.42
            add(pop(700 + (idx * 97) % 900), at, 0.22, pan=(kk - 1) * 0.5)
            idx += 1
    add(golpe(60, 0.6), 8.95, 0.5)  # la vasija se desploma
    # zoom al teléfono
    add(whoosh(0.75, 200, 7000), T['zoom'], 0.4)
    add(golpe(48, 0.7), T['tienda'], 0.4)
    # tienda
    for i in range(4):
        add(pop(1300 + i * 180), T['contesta'] + i * 0.22, 0.18, pan=(i - 1.5) * 0.3)
        add(tick(), T['precios'] + i * 0.12, 0.35)
        add(marimba(nota(84 + i * 2), 0.3), T['precios'] + i * 0.12 + 0.05, 0.12)
        add(pop(1800), T['stock'] + i * 0.08, 0.15)
    add(whoosh(0.4, 500, 5000, up=False), T['envios'] - 0.05, 0.25)
    add(tick(0.05), T['pagos'] - 0.1, 0.5)
    for k in range(3):
        at = T['pagos'] + 0.3 + k * 0.22
        add(campana(nota(88), 0.8), at, 0.16)
        add(campana(nota(93), 0.8), at + 0.07, 0.12)
    add(whoosh(0.5, 300, 6000, up=False), T['vuelve'] - 0.25, 0.3)
    for k in range(3):
        add(campana(nota(84 + k * 3), 1.0), T['vuelve'] + 0.6 + k * 0.95, 0.13, pan=0.5)

    duck = np.ones(N)
    for a, d in VOZ:
        duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.45
    kk = int(0.12 * SR)
    duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
    out = np.stack([L + mL * duck, R + mR * duck], axis=1)
    out = np.tanh(out * 1.3) / 1.3
    out /= max(1e-6, np.abs(out).max()) / 0.7
    out *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.5)[:, None]
    path = os.path.join(ROOT, 'public', 'estudio', 'ana', 'sonido.wav')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(path)


if __name__ == '__main__':
    main()
