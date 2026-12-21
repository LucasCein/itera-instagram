"""Música y efectos de «Tu negocio evolucionó» (100 % sintetizado, sin licencias de terceros).

Uso: python3 scripts/evoluciono/sound.py  →  public/evoluciono/sonido.wav
Tiempos tomados de src/evoluciono/Evoluciono.tsx (segundos). 120 BPM: cada golpe de tipografía cae en el pulso.
"""
import wave

import numpy as np

SR = 48000
END = 23.5
N = int(END * SR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(21)
B = 0.5  # 120 BPM

def tt(d):
    return np.arange(int(d * SR)) / SR


def env(t, a=0.003, d=0.2):
    return np.minimum(1, t / a) * np.exp(-t / d)


def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi:
        X *= 1 / (1 + (f / hi) ** 4)
    if lo:
        X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))


def add(sig, t, g=1.0, pan=0.0, bus=None):
    i = int(t * SR)
    if i >= N:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: N - i]
    if bus is not None:
        bus[i: i + len(sig)] += sig * g
        return
    L[i: i + len(sig)] += sig * g * np.sqrt(1 - pan) 
    R[i: i + len(sig)] += sig * g * np.sqrt(1 + pan)


def nt(m):
    return 440 * 2 ** ((m - 69) / 12)


def kick():
    t = tt(0.45)
    return np.sin(2 * np.pi * np.cumsum(42 + 120 * np.exp(-t / 0.035)) / SR) * env(t, 0.002, 0.16)


def clap():
    t = tt(0.25)
    n = filt(rng.standard_normal(len(t)), 900, 6000)
    e = sum(env(np.maximum(0, t - k * 0.011), 0.001, 0.01) * (t >= k * 0.011) for k in range(3)) + env(t, 0.001, 0.08) * 0.6
    return n * e


def hat(d=0.05):
    t = tt(d)
    return filt(rng.standard_normal(len(t)), 7000, None) * env(t, 0.001, 0.018)


def pluck(f, d=0.5, bright=3000):
    t = tt(d)
    s = sum(np.sign(np.sin(2 * np.pi * f * k * 1.0005 * t)) / k for k in (1, 2)) * env(t, 0.002, 0.18)
    return filt(s, None, bright)


def bass(f, d):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sign(np.sin(2 * np.pi * f * t))
    return filt(s, None, 500) * env(t, 0.004, d * 0.7)


def boom():
    t = tt(1.2)
    s = np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t / 0.08)) / SR) * env(t, 0.003, 0.45)
    return s + 0.4 * filt(rng.standard_normal(len(t)), None, 400) * env(t, 0.002, 0.15)


def whoosh(d, rise=True, lo=300, hi=6000):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), lo, hi)
    shape = (t / d) ** 2.2 if rise else (1 - t / d) ** 2
    return n / (np.abs(n).max() + 1e-9) * shape


def riser(d, f0=200, f1=1400):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return filt(s, None, 3000) * (t / d) ** 2 * 0.5 + whoosh(d) * 0.6


def thock(f=180):
    t = tt(0.2)
    return np.sin(2 * np.pi * f * t * (1 + 0.8 * np.exp(-t / 0.01))) * env(t, 0.001, 0.05) + 0.3 * filt(rng.standard_normal(len(t)), 1500, 8000) * env(t, 0.001, 0.006)


def tick(f=2600):
    t = tt(0.04)
    return np.sin(2 * np.pi * f * t) * env(t, 0.0005, 0.006)


def chime(f, d=2.0):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * env(t, 0.002, dd) for k, a, dd in [(1, 1, 0.9), (2.0, 0.4, 0.5), (3.01, 0.2, 0.25)])


def marimba(f, d=0.9):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.05)) * np.minimum(1, t / 0.002)


def ceramic(f=1400):
    t = tt(0.35)
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd) for k, a, dd in [(1, 1, 0.08), (2.76, 0.5, 0.04), (5.4, 0.25, 0.02)])
    return s * np.minimum(1, t / 0.0008) + 0.3 * filt(rng.standard_normal(len(t)), 2000, 9000) * env(t, 0.0005, 0.006)


def rubber():
    t = tt(0.2)
    return np.sin(2 * np.pi * np.cumsum(180 + 120 * np.exp(-t / 0.02)) / SR) * env(t, 0.001, 0.05)


def glass_tink(f=3200):
    t = tt(0.6)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd) for k, a, dd in [(1, 1, 0.25), (2.32, 0.4, 0.12), (4.1, 0.2, 0.06)])


def pad(fs, d, a=1.5):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in fs)
    return filt(s, None, 2200) * np.minimum(1, t / a) * np.minimum(1, (d - t) / 1.0) / len(fs)


def zip_tape(d, n0=10, n1=60, g=1.0):
    """Cinta métrica que se desenrolla: clics que se aceleran + roce."""
    out = np.zeros(int(d * SR) + 4000)
    t, i = 0.0, 0
    while t < d:
        p = t / d
        rate = n0 + (n1 - n0) * p
        s = tick(3000 + rng.integers(-300, 300)) * (0.5 + 0.5 * p)
        j = int(t * SR)
        out[j:j + len(s)] += s
        t += 1 / rate
    out[: int(d * SR)] += whoosh(d, True, 1500, 8000) * 0.25
    return out * g


def snap():
    t = tt(0.3)
    return (filt(rng.standard_normal(len(t)), 1200, 9000) * env(t, 0.0005, 0.025)
            + np.sin(2 * np.pi * 95 * t) * env(t, 0.001, 0.09) * 0.8)


def bonk(f=220):
    t = tt(0.25)
    return np.sign(np.sin(2 * np.pi * f * t)) * env(t, 0.002, 0.06) * 0.5 + np.sin(2 * np.pi * f * 0.5 * t) * env(t, 0.002, 0.1)


def pop(f=900):
    t = tt(0.12)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t / 0.015))) / SR) * env(t, 0.001, 0.03)


def tension(d):
    t = tt(d)
    f = 70 * 2 ** (t / d * 1.0)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return (s * 0.6 + filt(rng.standard_normal(len(t)), 200, 1500) * 0.4) * (t / d) ** 1.5


# ---------------- música ----------------
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G


def groove(a, b, full=True, kick_g=0.45, hat_g=0.05, mel=True, sparse=False):
    t, k = a, 0
    while t < b - 0.01:
        ch = prog[int((t - a) // 2) % 4]
        if k % 4 == 0 and (not sparse or k % 8 == 0):
            add(kick(), t, kick_g)
        if full and k % 8 == 4:
            add(clap(), t, 0.14)
        if k % 2 == 1:
            add(hat(), t, hat_g, pan=0.3)
        if mel and k % 2 == 0:
            add(pluck(nt(ch[(k // 2) % 3] + 12), 0.35, 2600), t, 0.05, pan=-0.25)
        if k % 8 == 0:
            add(bass(nt(ch[0] - 12), 1.6), t, 0.24)
        t += 0.25
        k += 1


# 1: golpes secos (sin melodía) — 2: se corta, solo tecleo — 3: groove — 4: groove + reloj
groove(0.0, 1.95, full=False, mel=False)
add(pad([nt(57), nt(64)], 2.0, 0.05), 0.0, 0.05)
groove(4.5, 8.9, full=True)
groove(9.0, 11.4, full=True, mel=False)
t = 9.0
while t < 10.35:
    add(tick(1500), t, 0.12, pan=0.2)
    t += 0.5
# 5: media parte (aprieta) y vuelve en la liberación
groove(12.0, 13.3, full=False, mel=False, sparse=True, kick_g=0.3)
add(tension(1.25), 12.05, 0.14)
groove(13.3, 18.3, full=True)
add(pad([nt(x) for x in [57, 60, 64, 69]], 5.0, 0.3), 13.3, 0.04)
# cierre
for m in [45, 52, 57, 60, 64, 71]:
    add(marimba(nt(m), 2.6), 18.78, 0.07)
add(pad([nt(57), nt(64), nt(67), nt(71)], 4.6, 0.6), 18.8, 0.06)
t = 19.5
while t < 23.0:
    add(kick(), t, 0.15)
    add(hat(), t + 0.25, 0.035)
    t += 0.5

# ---------------- efectos ----------------
add(thock(110), 0.0, 0.55)
add(boom(), 0.0, 0.25)
add(thock(160), 0.08, 0.25)
add(riser(0.5, 400, 1600), 0.05, 0.06)
add(whoosh(0.5, False, 300, 6000), 0.55, 0.22)
add(thock(90), 1.05, 0.4)
for i in range(3):
    add(pop(500 - i * 80), 1.25 + i * 0.15, 0.14)
add(zip_tape(0.4, 30, 60, 0.6), 1.05, 0.08)
add(whoosh(0.5, True, 200, 6000), 1.95, 0.25)
add(thock(140), 2.45, 0.4)
for i in range(10):
    add(tick(1900 + (i % 3) * 300), 2.55 + i * 0.065, 0.3)
add(tick(2200), 3.15, 0.15)
for i in range(8):
    add(thock(260 + i * 40), 3.3 + i * 0.045 + 0.15, 0.18, pan=0.5 - i * 0.1)
add(pop(1200), 3.85, 0.25)
add(whoosh(0.35, True, 500, 7000), 4.0, 0.08)
add(zip_tape(0.27, 40, 90), 4.35, 0.25)
add(thock(100), 4.55, 0.45)
add(boom(), 4.55, 0.2)
for a in (4.75, 6.1, 7.5):
    for i in range(6):
        add(tick(1400 + rng.integers(0, 600)), a + i * 0.05, 0.18, pan=-0.3)
    add(thock(200), a + 0.12, 0.3)
    add(whoosh(0.3, True, 800, 6000), a - 0.1, 0.06)
add(whoosh(0.4, True, 200, 6000), 6.0, 0.1)
add(whoosh(0.4, True, 200, 6000), 7.4, 0.1)
add(whoosh(0.5, True, 200, 6000), 8.6, 0.2)
add(boom(), 9.0, 0.35)
for i in range(6):
    add(thock(180 + i * 30), 9.0 + i * 0.04 + 0.12, 0.22)
add(whoosh(0.7, True, 1500, 8000), 9.2, 0.05)
for i in range(5):
    add(tick(3200), 9.95 + i * 0.05, 0.2)
add(whoosh(0.3, False, 1000, 9000), 9.95, 0.15)
add(riser(0.6, 1600, 250), 10.35, 0.12)
add(chime(nt(88)), 10.95, 0.12)
add(chime(nt(83)), 11.05, 0.07, pan=0.3)
for i in range(4):
    add(whoosh(0.4, True, 300, 6000), 11.42 + i * 0.07, 0.07, pan=0.5 - i * 0.3)
add(thock(150), 12.0, 0.35)
add(snap(), 13.3, 0.45)
add(boom(), 13.3, 0.35)
add(whoosh(0.5, False, 200, 5000), 13.35, 0.12)
for i, a in enumerate([13.75, 13.85, 14.0]):
    add(pop(700 + i * 200), a, 0.15)
add(riser(0.35, 300, 1400), 15.0, 0.12)
add(boom(), 15.35, 0.3)
for i, a in enumerate([15.5, 16.15, 16.85, 17.55]):
    add(thock(140 + i * 20), a + (0.3 if i else 0.1), 0.35)
    add(whoosh(0.3, True, 300, 6000), a, 0.12, pan=0.6 if i % 2 else -0.6)
    add(chime(nt([76, 79, 81, 84][i]), 0.8), a + 0.3, 0.05)
add(whoosh(0.3, True, 300, 6000), 18.25, 0.15)
add(thock(90), 18.78, 0.6)
add(boom(), 18.78, 0.45)
add(chime(nt(81)), 18.8, 0.1)
add(whoosh(0.55, False, 300, 5000), 19.05, 0.1)
for i in range(10):
    add(tick(2000 + i * 60), 19.45 + i * 0.03, 0.08)
add(zip_tape(0.45, 30, 80), 20.15, 0.12)
add(pop(800), 20.85, 0.25)
add(tick(2600), 21.95, 0.35)
add(pop(1300), 21.97, 0.15)
for m in [69, 76, 81]:
    add(marimba(nt(m), 1.6), 21.97, 0.05)

mix = np.stack([L, R], 1)
mix = np.tanh(mix / (np.percentile(np.abs(mix), 99.9) * 0.9)) * 0.9
mix *= 10 ** (-15.0 / 20) / np.sqrt(np.mean(mix ** 2))
mix = np.clip(mix, -0.98, 0.98)
fo = int(0.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
import os
os.makedirs('public/evoluciono', exist_ok=True)
with wave.open('public/evoluciono/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/evoluciono/sonido.wav', round(len(mix) / SR, 2))
