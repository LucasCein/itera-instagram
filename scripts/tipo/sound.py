"""Música, efectos y voz del Reel tipográfico (100 % sintetizado + voz de Gemini).

Uso: python3 scripts/tipo/sound.py   →  public/tipo/sonido.wav
Lee src/tipo/plan.json (tiempos de cada frase) y public/locucion/tipografico/*.wav.
Música electrónica mínima a 120 BPM: se corta en la escena "siguen igual" (todo se queda quieto)
y vuelve con todo en "¿Tu tecnología también cambió?".
"""
import json
import subprocess
import wave

import numpy as np

SR = 48000
P = json.load(open('src/tipo/plan.json'))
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


# ---------------- música ----------------
quiet_a, quiet_b = LN['t5']['at'] - 0.05, LN['t6']['at']  # "siguen igual": silencio rígido
prog = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 60, 64]]  # Dm Bb C Am
roots = [38, 34, 36, 33]
music_end = LN['t11']['at'] + 0.0
t = 0.0
step = 0
while t < END:
    bar = int(t // 2.0)
    ch, rt = prog[bar % 4], roots[bar % 4]
    in_quiet = quiet_a <= t < quiet_b
    full = t >= LN['t2']['at'] - 0.01
    if t < music_end:
        if not in_quiet:
            if step % 4 == 0 and full:
                add(kick(), t, 0.9)
            if step % 8 == 4 and full:
                add(clap(), t, 0.35)
            add(hat(), t, 0.10 if step % 2 else 0.05, pan=0.3)
            if step % 2 == 0:
                add(bass(nt(rt + (12 if step % 4 == 2 else 0)), 0.24), t, 0.32 if full else 0.15)
            if step in (0, 3, 6) or step % 8 in (0, 3, 6):
                add(pluck(nt(ch[(step // 2) % 3] + 12)), t, 0.13, pan=-0.4 + 0.8 * ((step // 3) % 2))
        else:
            if step % 2 == 0:
                add(tick(1800), t, 0.25)  # metrónomo seco
    t += BEAT / 4
    step = (step + 1) % 16

# acorde final del logo
for m in [50, 57, 62, 65, 69, 74]:
    t2 = tt(3.0)
    add(filt(np.sign(np.sin(2 * np.pi * nt(m) * t2)) * 0.5 + np.sin(2 * np.pi * nt(m) * t2), None, 1800) * np.minimum(1, t2 / 0.02) * np.exp(-t2 / 1.4), LN['t11']['at'], 0.06)
add(kick(), LN['t11']['at'], 0.9)
add(chime(nt(86)), LN['t11']['at'] + 0.05, 0.12, pan=0.3)
add(chime(nt(93)), LN['t11']['at'] + 0.18, 0.08, pan=-0.3)

# ---------------- efectos sincronizados ----------------
for k in range(4):
    add(tick(3200), 0.08 + k * 0.12, 0.2)  # grilla que se dibuja
add(thock(140), word_at('t1', 1), 0.5)
add(thock(220), word_at('t1', 2), 0.45)
add(whoosh(0.35, False, 1500, 7000), word_at('t1', 2), 0.12)
a2 = LN['t2']['at']
add(riser(0.42), a2 - 0.42, 0.35)
add(boom(), a2, 0.55)
for a in (LN['t3']['at'], LN['t4']['at']):
    add(whoosh(0.45), a - 0.32, 0.3, pan=-0.2)
    add(thock(160), a + 0.12, 0.3)
for k in range(5):
    add(tick(2000 + k * 120), word_at('t4', 3) + k * 0.16, 0.18)  # el reloj que avanza
a5 = LN['t5']['at']
add(riser(0.45, 300, 2400), a5 - 0.45, 0.4)
add(boom(), a5, 0.7)
wsig, wig = word_at('t5', 3), word_at('t5', 4)
for r in range(6):
    add(thock(300 - r * 18), wsig + 0.05 + r * 0.06, 0.32)
add(thock(90), wig, 0.7)
add(tick(4000), wig, 0.5)
a6 = LN['t6']['at']
add(whoosh(0.4, True, 500, 8000), a6 - 0.4, 0.3)
add(boom(), a6 - 0.02, 0.55)
add(whoosh(0.6, False, 300, 2500), a6, 0.25, pan=0.4)
a7 = LN['t7']['at']
for k in range(3):
    add(whoosh(0.35, True, 400, 5000), a7 - 0.33 + k * 0.06, 0.25, pan=(-0.5, 0.5, -0.5)[k])
add(thock(120), word_at('t7', 1), 0.6)
for i in range(8):
    add(tick(1500 + i * 150), word_at('t8', 0) - 0.05 + i * 0.045, 0.3)
add(whoosh(1.2, True, 600, 9000), LN['t9']['at'], 0.25)
a10 = LN['t10']['at']
for k in range(3):
    add(whoosh(0.4, True, 400, 5000), a10 - 0.4 + k * 0.05, 0.22, pan=(0.5, -0.5, 0.5)[k])
wmed, whoy = word_at('t10', 3), word_at('t10', 7)
zt = tt(0.8)
zip_ = filt(rng.standard_normal(len(zt)), 2000, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * zt))) * np.exp(-zt / 0.4)
add(zip_, wmed - 0.2, 0.25, pan=0.3)  # cinta métrica
add(boom(), whoy, 0.6)
add(thock(100), whoy, 0.5)
add(riser(0.4, 400, 3000), LN['t11']['at'] - 0.4, 0.3)
add(thock(260), word_at('t11', 1), 0.35)

# ---------------- voz ----------------
for l in P['lines']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"public/locucion/tipografico/{l['id']}.wav", '-af',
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
with wave.open('public/tipo/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/tipo/sonido.wav', round(len(mix) / SR, 2))
