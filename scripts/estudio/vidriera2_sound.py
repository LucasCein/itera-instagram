"""Diseño sonoro de «Tu vidriera no cierra» v2, sintetizado desde cero (sin muestras de terceros:
uso comercial sin licencias). Sincronizado con los tiempos de scripts/estudio/vidriera2.py y Pantalla.tsx.

  python3 scripts/estudio/vidriera2_sound.py  →  public/estudio/vidriera2-sonido.wav
"""
import os
import sys

import numpy as np

SR = 48000
DUR = 15.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))


def env(n, a, d, sustain=0.0, rel=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))
    if sustain:
        e = np.maximum(e, sustain * np.minimum(1, t / max(a, 1e-4)))
    return e


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def bandpass(x, f0, q):
    # biquad band-pass (RBJ)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * q)
    b0, b1, b2 = alpha, 0, -alpha
    a0, a1, a2 = 1 + alpha, -2 * np.cos(w0), 1 - alpha
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        y0 = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, x[i], y1, y0
        y[i] = y0
    return y


def sine(f, d, ph=0):
    t = t_axis(d)
    return np.sin(2 * np.pi * f * t + ph)


def pad(freqs, d, bright=0.3):
    t = t_axis(d)
    s = np.zeros_like(t)
    for k, f in enumerate(freqs):
        for det in (-0.12, 0.0, 0.13):
            ff = f * (1 + det / 100)
            s += np.sin(2 * np.pi * ff * t + k) + bright * 0.5 * np.sin(4 * np.pi * ff * t + k * 2)
    s /= len(freqs) * 3
    fade = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)
    return s * fade


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------------------------------------------------------- 0-3 s: calle al anochecer
amb = onepole_lp(noise(3.3), 400) * 0.25 + onepole_lp(noise(3.3), 2500) * 0.03
amb *= np.minimum(1, t_axis(3.3) / 0.3) * np.minimum(1, (3.3 - t_axis(3.3)) / 0.4)

# persiana: un «clac» metálico por cada tablilla que pasa por la guía, cada vez más rápido
slat_times = []
tt = 0.3
while tt < 2.33:
    slat_times.append(tt)
    speed = 0.5 + 3.2 * np.sin(np.pi * min(1, (tt - 0.25) / 2.1))
    tt += 0.11 / max(0.6, speed)
click = bandpass(noise(0.05) * env(int(0.05 * SR), 0.0005, 0.008), 2400, 3)
click2 = bandpass(noise(0.05) * env(int(0.05 * SR), 0.0005, 0.01), 1300, 4)
for i, s in enumerate(slat_times):
    add(click if i % 2 else click2, s, 1.4 + 0.4 * rng.random(), pan=-0.2 + 0.4 * rng.random())
rumble = onepole_lp(noise(2.2), 140) * np.sin(np.linspace(0, np.pi, int(2.2 * SR))) * 1.8
add(rumble, 0.25, 0.6)
# golpe contra el piso + resonancia de chapa
thud = sine(55, 0.6) * env(int(0.6 * SR), 0.002, 0.12) * 1.2 + onepole_lp(noise(0.6), 300) * env(int(0.6 * SR), 0.001, 0.05)
ring = sum(sine(f, 1.2) * env(int(1.2 * SR), 0.001, 0.35) * g for f, g in ((431, 0.25), (1187, 0.12), (2210, 0.06)))
add(thud, 2.36, 0.9)
add(ring * 0.6, 2.36, 0.9)
add(bandpass(noise(0.2) * env(int(0.2 * SR), 0.001, 0.02), 1800, 5), 2.76, 1.2)  # apoyo final
add(bandpass(noise(0.1) * env(int(0.1 * SR), 0.0005, 0.006), 3500, 6), 2.86, 1.6)  # candado

# ---------------------------------------------------------- transición: la ranura de luz
d = 0.9
tw_ = t_axis(d)
sweep = bandpass(noise(d), 900, 0.7) * np.sin(np.pi * np.minimum(1, tw_ / d)) ** 2
add(sweep, 2.6, 0.9)
shimmer = sum(sine(f, 1.4) * env(int(1.4 * SR), 0.01, 0.5) for f in (1318.5, 1760, 2637))
add(shimmer * 0.12, 2.95)

# ---------------------------------------------------------- 3-11 s
# interfaz: toques, deslizamientos y campanitas
tap = sine(1800, 0.05) * env(int(0.05 * SR), 0.0005, 0.01) * 0.5 + bandpass(noise(0.05), 3000, 2) * env(int(0.05 * SR), 0.0003, 0.004)
for at in (5.98, 6.95, 7.18, 8.18):
    add(tap, at, 0.9)
swish = bandpass(noise(0.4), 2200, 0.8) * np.sin(np.linspace(0, np.pi, int(0.4 * SR))) ** 2
for at in (6.1, 7.38):
    add(swish, at, 0.45)
ok = sine(880, 0.9) * env(int(0.9 * SR), 0.004, 0.25) + sine(1318.5, 0.9) * env(int(0.9 * SR), 0.004, 0.3)
add(ok * 0.35, 8.48)
add(sine(1760, 0.6) * env(int(0.6 * SR), 0.003, 0.2) * 0.25, 8.6)
for i, at in enumerate((9.55, 10.05, 10.55)):
    f0 = (1046.5, 1174.7, 1318.5)[i]
    ding = sine(f0, 1.0) * env(int(1.0 * SR), 0.002, 0.3) + sine(f0 * 2, 1.0) * env(int(1.0 * SR), 0.002, 0.15) * 0.3
    add(ding * 0.4, at, pan=(-0.3, 0.0, 0.3)[i])
# reloj que acelera: pasan las horas
ct = 9.5
while ct < 11.0:
    add(bandpass(noise(0.02), 5000, 4) * env(int(0.02 * SR), 0.0003, 0.003), ct, 0.6)
    ct += 0.16 - 0.08 * (ct - 9.5) / 1.5
# golpes suaves en cada corte
for c in (7.4, 8.5, 9.5):
    add(onepole_lp(noise(0.25), 600) * env(int(0.25 * SR), 0.001, 0.05), c, 0.5)

# ---------------------------------------------------------- 11-15 s: cierre luminoso
whoosh = bandpass(noise(0.8), 1200, 0.6) * np.sin(np.linspace(0, np.pi, int(0.8 * SR))) ** 2
add(whoosh, 10.6, 0.8)
for i, f0 in enumerate((1568, 2093, 2637)):
    add(sine(f0, 0.8) * env(int(0.8 * SR), 0.002, 0.25) * 0.08, 13.4 + i * 0.08, pan=-0.4 + 0.4 * i)

# ---------------------------------------------------------- pistas (versión con voz, 22/12: música tranquila y aparte)
sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla  # noqa: E402
from itera3d.calma import guardar_pistas, musica_calma  # noqa: E402

fx = Mezcla(DUR)
fx.L, fx.R = L, R
musica = musica_calma(DUR, [(45, 60, 64, 71), (48, 64, 67, 71), (41, 60, 64, 69), (48, 62, 67, 72)], timbre='piano', paso=1.1, seed=8)
print(guardar_pistas(fx, musica, os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'vidriera2')))
