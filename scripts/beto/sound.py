"""Música, efectos y voz del corto "Beto" (100 % sintetizado + voz de Gemini).

Uso: python3 scripts/beto/sound.py  →  public/beto/sonido.wav
Lee src/beto/plan.json y public/locucion/beto/*.wav. Música juguetona en Do mayor a 120 BPM
que se va acelerando con el caos, se corta cuando Beto queda tapado y vuelve luminosa con Ítera.
"""
import json
import subprocess
import wave

import numpy as np

SR = 48000
P = json.load(open('src/beto/plan.json'))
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


def pop(f=900):
    t = tt(0.12)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-t / 0.015))) / SR) * env(t, 0.001, 0.035)


def paper(d=0.5):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), 1800, 9000)
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t + rng.random() * 6))
    return n * am * np.sin(np.pi * t / d) * 0.5


def bonk():
    t = tt(0.5)
    return np.sin(2 * np.pi * np.cumsum(260 * (1 + 0.6 * np.exp(-t / 0.03)) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))) / SR) * env(t, 0.002, 0.15)


def ding(f=1320):
    return chime(f, 0.8)


def buzz(d=0.45):
    t = tt(d)
    return filt(np.sign(np.sin(2 * np.pi * 150 * t)), None, 900) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * 0.4


def slurp():
    t = tt(0.6)
    n = filt(rng.standard_normal(len(t)), 600, 3000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t)))
    return n * np.sin(np.pi * t / 0.6) * 0.6


def T_(id_, n=0):
    return word_at(id_, n)


# tiempos (iguales a src/beto/Corto.tsx)
T = dict(wave=T_('b1') + 0.1, phone=LN['b2']['at'] + 0.15, bubbles=T_('b3'), sheet=T_('b3', 3), papers=T_('b3', 4),
         mas1=T_('b4', 1), mas2=T_('b4', 3), mas3=T_('b4', 4), bury=LN['b5']['at'] - 0.2, flag=LN['b5']['at'] + 1.2,
         itera=T_('b6', 2), order=T_('b6', 5), relax=LN['b8']['at'], water=LN['b9']['at'] - 0.2, logo=LN['b10']['at'])
T['reveal'] = T['order'] + 0.7
T['peel'] = LN['b7']['at'] + 1.6

# ---------------- música ----------------
prog = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [57, 60, 64]]  # C F G Am
roots = [36, 41, 43, 45]
mel = [72, 76, 79, 76, 74, 72, 74, 67, 69, 72, 74, 76, 79, 77, 76, 74]
quiet_a, quiet_b = T['bury'] + 0.6, T['itera'] - 0.05
t, step = 0.0, 0
while t < T['logo'] + 0.5:
    bar = int(t // 2.0)
    ch, rt = prog[bar % 4], roots[bar % 4]
    chaos = T['bubbles'] <= t < quiet_a
    after = t >= quiet_b
    if not (quiet_a <= t < quiet_b):
        if step % 4 == 0:
            add(kick(), t, 0.55 if (chaos or after) else 0.3)
        if step % 8 == 4:
            add(clap(), t, 0.25 if (chaos or after) else 0.12)
        if chaos or after:
            add(hat(), t, 0.08 if step % 2 else 0.04, pan=0.3)
        if step % 4 in (0, 3):
            add(bass(nt(rt + (7 if step % 8 == 3 else 0)), 0.3), t, 0.35)
        if step % 2 == 0:  # ukelele: rasgueo de acordes
            for j, m in enumerate(ch):
                add(pluck(nt(m + 12), 0.35, 4500), t + j * 0.012, 0.06, pan=-0.3)
        if step % 4 == 2 and (t < T['bubbles'] or after):
            add(pluck(nt(mel[(step // 4 + bar * 4) % 16] + 12), 0.4, 6000), t, 0.07, pan=0.35)
        if chaos and step % 2 == 1:  # nervio: notas rápidas
            add(pluck(nt(ch[step % 3] + 24), 0.15, 7000), t, 0.035 + 0.03 * (t > T['mas1']), pan=0.5)
    t += BEAT / 4
    step = (step + 1) % 16

# acorde final
for m in [48, 55, 60, 64, 67, 72]:
    t2 = tt(3.0)
    add(filt(np.sin(2 * np.pi * nt(m) * t2) + 0.3 * np.sign(np.sin(2 * np.pi * nt(m) * t2)), None, 2000) * np.minimum(1, t2 / 0.02) * np.exp(-t2 / 1.3), T['logo'] + 0.5, 0.06)
add(kick(), T['logo'] + 0.5, 0.8)
add(chime(nt(84)), T['logo'] + 0.55, 0.1, pan=0.3)
add(chime(nt(91)), T['logo'] + 0.7, 0.07, pan=-0.3)

# ---------------- efectos ----------------
add(slurp(), 0.2, 0.25)
add(whoosh(0.25, False, 800, 5000), T['wave'] + 0.1, 0.1)
add(buzz(), T['phone'], 0.25, pan=0.4)
add(ding(1568), T['phone'] + 0.05, 0.15, pan=0.4)
for i in range(7):
    add(pop(700 + i * 90), T['bubbles'] + i * 0.16, 0.3, pan=0.4)
add(paper(0.6), T['sheet'] - 0.05, 0.25, pan=-0.3)
add(bonk(), T['sheet'] + 0.35, 0.45)
for i in range(12):
    add(paper(0.4), T['papers'] + i * 0.07, 0.1, pan=rng.uniform(-0.6, 0.6))
for w, m in enumerate([T['mas1'], T['mas2'], T['mas3']]):
    add(boom(), m, 0.35 + 0.1 * w)
    for i in range(6 + w * 3):
        add(pop(600 + rng.integers(0, 900)) if i % 3 == 0 else paper(0.3), m + i * 0.035, 0.2, pan=rng.uniform(-0.7, 0.7))
    add(ding(1400 + w * 200), m + 0.05, 0.08, pan=0.5)
add(slurp(), T['mas2'] + 0.05, 0.15)  # post-it que se pega
add(slurp(), T['mas3'] + 0.05, 0.15)
add(paper(1.3), T['bury'] - 0.5, 0.35)
add(boom(), T['bury'] + 0.7, 0.4)
add(whoosh(0.4, False, 1500, 6000), T['flag'], 0.15)  # bandera blanca
for k in range(3):
    add(whoosh(0.3, True, 2000, 7000), T['flag'] + 0.4 + k * 0.22, 0.06)
add(riser(0.45, 400, 2600), T['itera'] - 0.45, 0.35)
add(chime(nt(88)), T['itera'], 0.14)
add(whoosh(0.8, False, 200, 4000), T['itera'], 0.45)  # succión
for i in range(10):
    add(pop(1200 - i * 60), T['itera'] + 0.15 + i * 0.05, 0.12)
add(thock(200), T['order'], 0.4)
for i, d in enumerate([0.35, 0.5, 0.65]):
    add(tick(2600 + i * 300), T['order'] + d + 0.1, 0.3)
add(whoosh(0.3, True, 1000, 6000), LN['b7']['at'] + 0.05, 0.15)
add(ding(1760), LN['b7']['at'] + 0.9, 0.18)
add(chime(nt(91)), LN['b7']['at'] + 0.92, 0.06)
add(paper(0.25), T['peel'] - 0.1, 0.2)
add(whoosh(0.5, False, 800, 5000), T['peel'] + 0.62, 0.15)
add(thock(120), T['peel'] + 1.35, 0.15)  # la bolita cae lejos
add(slurp(), T['relax'] + 0.4, 0.3)
for i in range(10):
    add(tick(3000 + rng.integers(0, 1500)), T['water'] + 0.45 + i * 0.1, 0.08)  # gotas
for i in range(5):
    add(pluck(nt([72, 76, 79, 84, 88][i]), 0.5, 8000), T['water'] + 0.7 + i * 0.25, 0.12)  # la planta crece
add(chime(nt(96)), T['water'] + 1.9, 0.08)
add(whoosh(0.35, True, 500, 6000), T_('b9') - 0.3, 0.2)

# ---------------- voz ----------------
for l in P['lines']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"public/locucion/beto/{l['id']}.wav", '-af',
                          f"atempo={P['tempo']},highpass=f=90", '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
    add(v / (np.abs(v).max() + 1e-9), l['at'], 1.0, bus=VO)
# ducking
ev = filt(np.abs(VO), None, 6)
ev = np.clip(ev / (ev.max() + 1e-9) * 4, 0, 1)
duck = 1 - 0.5 * ev
L *= duck
R *= duck
mix = np.stack([L, R], 1)
mix = np.tanh(mix / (np.percentile(np.abs(mix), 99.9) * 0.9)) * 0.9
mrms = np.sqrt(np.mean(mix ** 2))
vrms = np.sqrt(np.mean(VO[np.abs(VO) > 0.02] ** 2))
vs = np.tanh(VO * 1.6) / 1.6
mix = mix * 0.6 + vs[:, None] * (mrms * 3.0 / (vrms + 1e-9))
mix *= 10 ** (-17.5 / 20) / np.sqrt(np.mean(mix ** 2))
mix = np.clip(mix, -0.98, 0.98)
fo = int(0.4 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
with wave.open('public/beto/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/beto/sonido.wav', round(len(mix) / SR, 2))
