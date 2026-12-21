"""Música, efectos y voz de «Cuando todo funciona en conjunto» (100 % sintetizado + voz de Gemini).

Uso: python3 scripts/conjunto/sound.py  →  public/conjunto/sonido.wav
Cada interacción física tiene su sonido (cerámica, goma, vidrio, madera, metal). La música empieza con
cuatro ritmos sueltos que no coinciden y termina en un groove de marimba donde todo cae a tiempo.
"""
import json
import subprocess
import wave

import numpy as np

SR = 48000
P = json.load(open('src/conjunto/plan.json'))
LN = {l['id']: l for l in P['lines']}
END = P['end']
N = int((END + 0.3) * SR)
L = np.zeros(N)
R = np.zeros(N)
VO = np.zeros(N)
rng = np.random.default_rng(11)
BEAT = 0.5


def word_at(i, n):
    l = LN[i]
    w = l['text'].split(' ')
    tot = sum(len(x) + 1 for x in w)
    bef = sum(len(x) + 1 for x in w[:n])
    return l['at'] + bef / tot * l['dur'] * 0.94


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


LN = {l['id']: l for l in P['lines']}
at = lambda i: LN[i]['at']
LEN = 18.2


def solve(a, b, s):
    return (-b + np.sqrt(b * b + 4 * a * s)) / (2 * a)


connect = at('d2') - 0.15
launchA = at('d3') - 0.2
launchB = launchA + 0.3
automate = at('d4') - 0.1
ringLock = launchA + solve(1.6, 2.2, LEN)
cubeLand = launchB + solve(1.3, 2.0, LEN)
FLOWGAP, FLOWSPEED = 0.45, 6
END_T = at('d5')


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


def roll(d, bright=2500):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), 150, bright)
    return n * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.1)


def pad(fs, d, a=1.5):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in fs)
    return filt(s, None, 2200) * np.minimum(1, t / a) * np.minimum(1, (d - t) / 1.0) / len(fs)


# ---------------- música ----------------
# 1) desorden: cuatro mecanismos, cada uno con su pulso (no coinciden)
for period, f, g, pan, ph in [(0.72, nt(74), 0.10, -0.5, 0.0), (0.61, nt(79), 0.07, 0.4, 0.1), (0.83, nt(71), 0.07, 0.6, 0.2), (0.53, nt(76), 0.05, -0.3, 0.05)]:
    t = ph
    while t < connect:
        add(marimba(f, 0.5), t, g, pan=pan)
        t += period
add(pad([nt(50), nt(57), nt(64)], connect + 1.0, 2.0), 0.0, 0.05)
# 2) conexión: notas que suben con cada tramo
# 3) groove: todo a tiempo (BPM ligado al flujo de bolitas)
BPM = 60 / FLOWGAP / 2  # una bolita cada corchea
B = 60 / BPM
prog = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]  # D Bm G A
t, k = launchA, 0
while t < END_T + 3:
    bar = int((t - launchA) // (4 * B))
    ch = prog[bar % 4]
    full = t >= automate
    if k % 4 == 0:
        add(kick(), t, 0.5 if full else 0.25)
    if k % 8 == 4 and full:
        add(clap(), t, 0.16)
    if full and k % 2 == 1:
        add(hat(), t, 0.05, pan=0.3)
    if k % 2 == 0:
        add(marimba(nt(ch[(k // 2) % 3] + 12), 0.6), t, 0.08, pan=-0.2)
    if k % 8 == 0:
        add(bass(nt(ch[0] - 24), B * 3.5), t, 0.25)
    t += B / 2
    k += 1
add(pad([nt(62), nt(66), nt(69), nt(74)], END_T + 3 - automate, 1.5), automate, 0.06)
# acorde final
for m in [50, 57, 62, 66, 69, 74]:
    add(marimba(nt(m), 2.5), END_T - 0.05, 0.06)
add(chime(nt(86)), END_T, 0.1)
add(chime(nt(93)), END_T + 0.15, 0.06, pan=0.3)

# ---------------- efectos ----------------
# M1: la bolita rebota en la goma
t = 0.0
while t < launchA:
    for e in (0.0,):
        add(rubber(), t + 0.72 * 0.0 + e, 0.25, pan=-0.4)
    t += 0.72
# M3: el cubo de vidrio golpea en cada extremo del vaivén
t = np.pi / 2 / 2.3
while t < launchB:
    add(glass_tink(2800 + rng.integers(0, 600)), t, 0.06, pan=0.5)
    t += np.pi / 2.3
# M4: discos que traquetean
for i in range(int(cubeLand * 5)):
    tt0 = i * 0.2 + rng.random() * 0.1
    if tt0 < cubeLand - 0.1:
        add(ceramic(700 + rng.integers(0, 400)), tt0, 0.03 * (1 - tt0 / cubeLand), pan=0.3)
# tramos que suben y encajan: clic cerámico con nota ascendente
scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83]
for i in range(10):
    a = connect + (i // 2) * 0.32 + (i % 2) * 0.16
    add(whoosh(0.18, True, 400, 3000), a - 0.02, 0.06)
    add(ceramic(1100 + i * 90), a + 0.22, 0.32, pan=-0.4 if i % 2 == 0 else 0.4)
    add(marimba(nt(scale[i]), 0.8), a + 0.22, 0.12)
# simplificamos: rodar + caída en el anillo + clic de ajuste
add(roll(ringLock - launchA - 0.2), launchA + 0.1, 0.25, pan=-0.2)
add(rubber(), launchA, 0.3)
add(thock(160), ringLock, 0.5)
add(ceramic(900), ringLock + 0.05, 0.4)
add(roll(cubeLand - launchB - 0.2, 5000), launchB + 0.1, 0.12, pan=0.3)
add(glass_tink(2600), cubeLand, 0.3, pan=0.2)
add(ceramic(1300), cubeLand + 0.02, 0.25)
# automatizamos: cada bolita que llega = clic del anillo, a tiempo
for i in range(1, 18):
    arr = automate + (i - 1) * FLOWGAP + (LEN + 0.6) / FLOWSPEED
    add(ceramic(1500), arr, 0.18, pan=-0.3)
    add(tick(2600), arr, 0.15)
    add(rubber(), automate + (i - 1) * FLOWGAP + 0.6 / FLOWSPEED * 2.5, 0.12)
add(roll(END_T - automate, 3000), automate, 0.12)
add(whoosh(1.2, True, 300, 5000), END_T - 1.2, 0.12)

# ---------------- voz ----------------
for l in P['lines']:
    if 'file' not in l:
        continue
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(l['off']), '-t', str(l['srcdur']), '-i', l['file'], '-af',
                          f"atempo={P['tempo']},highpass=f=90", '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
    add(v / (np.abs(v).max() + 1e-9), l['at'], 1.0, bus=VO)
if np.abs(VO).max() == 0:
    VO[0] = 1e-6
# ducking
ev = filt(np.abs(VO), None, 6)
ev = np.clip(ev / (ev.max() + 1e-9) * 4, 0, 1)
duck = 1 - 0.5 * ev
L *= duck
R *= duck
mix = np.stack([L, R], 1)
mix = np.tanh(mix / (np.percentile(np.abs(mix), 99.9) * 0.9)) * 0.9
mrms = np.sqrt(np.mean(mix ** 2))
sel = VO[np.abs(VO) > 0.02]
vrms = np.sqrt(np.mean(sel ** 2)) if len(sel) else 1.0
vs = np.tanh(VO * 1.6) / 1.6
mix = mix * 0.6 + vs[:, None] * (mrms * 3.0 / (vrms + 1e-9))
mix *= 10 ** (-15.8 / 20) / np.sqrt(np.mean(mix ** 2))
mix = np.clip(mix, -0.98, 0.98)
fo = int(0.4 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
with wave.open('public/conjunto/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/conjunto/sonido.wav', round(len(mix) / SR, 2))
