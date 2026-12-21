"""Música y efectos de «Tu negocio no es talle único» (100 % sintetizado, sin licencias de terceros).

Uso: python3 scripts/medida/sound.py  →  public/medida/sonido.wav
Tiempos tomados de src/medida/Medida.tsx (segundos). Música a 120 BPM: arranca tensa y medida
(solo pulso y cinta), se rompe en el corte y florece cuando aparece la solución (9,5 s).
"""
import wave

import numpy as np

SR = 48000
END = 26.0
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
Am = [57, 60, 64]
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
# 1) gancho: pulso seco tipo reloj, medido
t = 0.0
while t < 2.2:
    add(tick(1800), t, 0.12, pan=-0.2)
    if int(round(t / B)) % 2 == 0:
        add(kick(), t, 0.18)
    t += B / 2
add(pad([nt(45), nt(52), nt(57)], 2.4, 0.3), 0.0, 0.05)
# 2) problema: groove torcido (notas que no caen en su lugar)
t, k = 2.5, 0
while t < 6.4:
    if k % 4 == 0:
        add(kick(), t, 0.3)
    if k % 2 == 1:
        add(hat(), t + 0.03 * np.sin(k), 0.05, pan=0.4)
    if k % 3 == 0:
        add(pluck(nt([69, 72, 70, 75][(k // 3) % 4]), 0.4, 1800), t + 0.04 * (k % 2), 0.05, pan=-0.3)
    if k % 8 == 0:
        add(bass(nt(45), B * 3), t, 0.22)
    t += B / 2
    k += 1
add(pad([nt(45), nt(51), nt(57)], 4.2, 1.0), 2.4, 0.04)
# 3) medimos: todo se acomoda al pulso, sube
t, k = 6.5, 0
while t < 9.45:
    if k % 4 == 0:
        add(kick(), t, 0.3)
    if k % 2 == 1:
        add(hat(), t, 0.05, pan=0.3)
    add(pluck(nt([69, 72, 76, 79][k % 4] - 12 + 12 * (t > 8)), 0.3, 2400), t, 0.04, pan=0.2 if k % 2 else -0.2)
    t += B / 2
    k += 1
add(riser(1.3, 300, 1800), 8.2, 0.12)
# 4–5) solución: groove completo
t, k = 9.5, 0
while t < 21.0:
    bar = int((t - 9.5) // (4 * B))
    ch = prog[bar % 4]
    if k % 4 == 0:
        add(kick(), t, 0.5)
    if k % 8 == 4:
        add(clap(), t, 0.15)
    if k % 2 == 1:
        add(hat(), t, 0.06, pan=0.3)
    if k % 2 == 0:
        add(marimba(nt(ch[(k // 2) % 3] + 12), 0.6), t, 0.08, pan=-0.2)
    if k % 8 == 0:
        add(bass(nt(ch[0] - 12), B * 3.5), t, 0.26)
        add(pad([nt(x) for x in ch], 4 * B + 0.4, 0.2), t, 0.035)
    t += B / 2
    k += 1
add(whoosh(1.0, True, 300, 5000), 20.0, 0.1)
# cierre: acorde y pulso suave
for m in [45, 52, 57, 60, 64, 69]:
    add(marimba(nt(m), 2.5), 21.6, 0.06)
add(pad([nt(57), nt(60), nt(64), nt(71)], 4.4, 0.4), 21.6, 0.06)
t = 22.6
while t < 25.6:
    add(kick(), t, 0.16)
    add(hat(), t + B / 2, 0.035)
    t += B
for m in [57, 64, 69, 72, 76]:
    add(marimba(nt(m), 2.2), 24.36, 0.05)

# ---------------- efectos ----------------
add(whoosh(0.5, True, 200, 3000), 0.15, 0.12)
add(thock(120), 0.72, 0.45)
add(zip_tape(0.38, 20, 70), 0.74, 0.35, pan=0.3)
add(tick(2000), 1.12, 0.3)
add(thock(420), 1.15, 0.15, pan=0.3)
add(tension(0.6), 1.6, 0.18)
add(snap(), 2.2, 0.6)
add(boom(), 2.22, 0.3)
for i in range(4):
    add(whoosh(0.35, False, 600, 6000), 2.26 + i * 0.05, 0.06, pan=-0.5 + i / 3)
    add(thock(600 + i * 70), 2.62 + i * 0.05, 0.12)
for j in range(4):
    add(bonk(196), 3.8 + j * 0.1, 0.13, pan=-0.3 + 0.2 * j)
add(tick(2400), 5.0, 0.35)
add(whoosh(0.5, True, 400, 3000), 5.1, 0.07)
add(bonk(150), 5.66, 0.3)
add(bonk(143), 5.78, 0.2)
add(tick(2000), 5.86, 0.25)
add(thock(300), 6.38, 0.3)
add(whoosh(0.85, True, 200, 7000), 6.38, 0.22)
add(zip_tape(0.85, 30, 80), 6.4, 0.18)
for i, x in enumerate([300, 318, 752, 768]):
    a = 6.6 + x / 1080 * 0.42 + 0.7
    add(ceramic(1300 + i * 120), a, 0.2, pan=(x - 540) / 600)
add(zip_tape(0.5, 25, 60), 7.3, 0.25, pan=0.4)
add(tick(2200), 7.82, 0.3)
for i, f in enumerate([72, 76, 79, 84]):
    add(pop(800 + i * 150), 8.05 + i * 0.13, 0.2)
    add(marimba(nt(f), 0.6), 8.05 + i * 0.13, 0.07)
add(whoosh(0.65, False, 300, 6000), 8.85, 0.16)
add(zip_tape(0.6, 30, 50), 8.85, 0.12)
add(chime(nt(88)), 9.48, 0.08)
add(pop(1100), 10.0, 0.12)
add(tick(2600), 11.5, 0.35)
add(whoosh(0.4, True, 500, 5000), 11.6, 0.08)
add(whoosh(0.7, True, 200, 6000), 11.95, 0.2)
add(whoosh(0.8, True, 300, 6000), 12.0, 0.12, pan=0.4)
add(thock(240), 12.86, 0.4)
add(ceramic(1500), 12.88, 0.15)
add(whoosh(1.3, False, 800, 5000), 13.3, 0.05)
add(whoosh(0.6, True, 200, 6000), 15.0, 0.13, pan=-0.6)
add(whoosh(0.6, True, 200, 6000), 15.12, 0.13, pan=0.6)
add(zip_tape(0.48, 25, 70), 15.3, 0.2)
for i, a in enumerate([15.7, 15.8, 15.9]):
    add(thock(500 + i * 80), a + 0.05, 0.14, pan=(i - 1) * 0.5)
add(whoosh(0.5, True, 200, 6000), 17.85, 0.15)
add(riser(0.7, 200, 1200), 18.05, 0.1)
add(thock(180), 18.75, 0.3)
for i in range(3):
    add(pop(900 + i * 200), 18.98 + i * 0.1, 0.2, pan=(i - 1) * 0.5)
t = 19.5
while t < 20.9:
    add(tick(3200), t, 0.05, pan=rng.uniform(-0.5, 0.5))
    t += 0.25
add(whoosh(0.6, True, 300, 5000), 21.0, 0.15)
add(boom(), 21.6, 0.4)
add(chime(nt(81)), 21.62, 0.12)
add(chime(nt(88)), 21.8, 0.07, pan=0.3)
add(zip_tape(0.5, 25, 70), 22.5, 0.16)
add(pop(700), 23.27, 0.25)
add(tick(2600), 24.36, 0.35)
add(pop(1300), 24.38, 0.15)

mix = np.stack([L, R], 1)
mix = np.tanh(mix / (np.percentile(np.abs(mix), 99.9) * 0.9)) * 0.9
mix *= 10 ** (-15.0 / 20) / np.sqrt(np.mean(mix ** 2))
mix = np.clip(mix, -0.98, 0.98)
fo = int(0.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
import os
os.makedirs('public/medida', exist_ok=True)
with wave.open('public/medida/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/medida/sonido.wav', round(len(mix) / SR, 2))
