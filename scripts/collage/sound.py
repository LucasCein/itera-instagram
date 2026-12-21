"""Música, efectos y voz del Reel collage «¿Seguís haciendo todo a mano?» (100 % sintetizado + voz de Gemini).

Uso: python3 scripts/collage/sound.py  →  public/collage/sonido.wav
Lee src/collage/plan.json (cada frase con su archivo y recorte de voz). Música garage enérgica a 128 BPM,
golpes en cada corte, papel rasgado, marcador, sello, fotocopiadora; silencio seco antes del desgarro de Ítera.
"""
import json
import subprocess
import wave

import numpy as np

SR = 48000
P = json.load(open('src/collage/plan.json'))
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


def rip(d=0.5):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), 700, 9000)
    am = (0.4 + 0.6 * (np.sin(2 * np.pi * 38 * t * (1 + t)) > 0.2))
    return n * am * np.minimum(1, t / 0.02) * np.exp(-t / (d * 0.6))


def slap():
    t = tt(0.18)
    return filt(rng.standard_normal(len(t)), 200, 5000) * env(t, 0.0005, 0.03) + 0.6 * np.sin(2 * np.pi * 110 * t) * env(t, 0.001, 0.05)


def marker(d=0.3):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), 2500, 7000)
    sq = np.sin(2 * np.pi * np.cumsum(1800 + 600 * np.sin(2 * np.pi * 6 * t)) / SR)
    return (n * 0.5 + sq * 0.15) * np.sin(np.pi * t / d)


def xerox(d=0.6):
    t = tt(d)
    hum = filt(np.sign(np.sin(2 * np.pi * 120 * t)), None, 1200) * 0.3
    sweep = filt(rng.standard_normal(len(t)), 1000, 5000) * (0.5 + 0.5 * np.sin(np.pi * t / d))
    return (hum + sweep * 0.6) * np.sin(np.pi * t / d)


def snare():
    t = tt(0.3)
    return filt(rng.standard_normal(len(t)), 1200, 9000) * env(t, 0.001, 0.09) + 0.5 * np.sin(2 * np.pi * 190 * t) * env(t, 0.001, 0.06)


def stab(ch, d=0.22):
    t = tt(d)
    s = sum(np.sign(np.sin(2 * np.pi * nt(m) * t)) + 0.5 * np.sign(np.sin(2 * np.pi * nt(m) * 1.004 * t)) for m in ch)
    return filt(s, None, 3500) * env(t, 0.002, d * 0.5) / len(ch)


def dbass(f, d):
    t = tt(d)
    s = np.tanh(3 * (np.sin(2 * np.pi * f * t) + 0.5 * np.sign(np.sin(2 * np.pi * f * 2 * t))))
    return filt(s, None, 900) * env(t, 0.003, d * 0.8)


LN = {l['id']: l for l in P['lines']}
at = lambda i: LN[i]['at']

# ---------------- música ----------------
B = 60 / 128
cut_a, cut_b = at('p9') + 0.55, at('p10') - 0.35  # silencio seco antes del desgarro
prog = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]  # Am F G Em
roots = [33, 29, 31, 28]
t, s16 = 0.0, 0
clean = False
while t < END - 1.2:
    bar = int(t // (4 * B))
    ch, rt = prog[bar % 4], roots[bar % 4]
    clean = t >= cut_b
    if not (cut_a <= t < cut_b):
        if s16 % 4 == 0 or (s16 % 16 == 10 and not clean):
            add(kick(), t, 0.85)
        if s16 % 8 == 4:
            add(snare(), t, 0.42)
        add(hat(), t, 0.09 if s16 % 2 else 0.04, pan=0.25)
        if s16 % 2 == 0 and t > at('p1') - 0.1:
            add(dbass(nt(rt + (12 if s16 % 8 == 6 else 0)), B / 2), t, 0.33)
        if not clean and s16 % 16 in (0, 3, 6, 10) and t > at('p2') - 0.2:
            add(stab([m + 12 for m in ch]), t, 0.08, pan=-0.3)
        if clean and s16 % 2 == 0:  # ordenado: arpegio prolijo
            add(pluck(nt(ch[(s16 // 2) % 3] + 24), 0.25, 6000), t, 0.06, pan=0.3)
        if at('p7') <= t < cut_a and s16 % 2 == 1:  # el caos acelera
            add(hat(0.03), t, 0.07, pan=-0.4)
    t += B / 4
    s16 = (s16 + 1) % 16

add(riser(0.9, 200, 3000), at('p7') - 0.2, 0.15)
add(riser(cut_a - at('p8'), 300, 4000), at('p8'), 0.25)

# final
for m in [45, 52, 57, 60, 64, 69]:
    t2 = tt(2.4)
    add(filt(np.sign(np.sin(2 * np.pi * nt(m) * t2)), None, 2200) * np.minimum(1, t2 / 0.01) * np.exp(-t2 / 1.0), at('p13') - 0.05, 0.05)
add(kick(), at('p13') - 0.05, 0.9)
add(chime(nt(88)), at('p13'), 0.08)

# ---------------- efectos ----------------
add(slap(), at('p1') - 0.35, 0.6)
add(rip(0.3), at('p1') - 0.05, 0.25)
d1 = LN['p1']['dur']
for k, u in enumerate([0.22, 0.5, 0.66]):
    add(boom() if k == 1 else slap(), at('p1') + d1 * u, 0.45)
    add(rip(0.2), at('p1') + d1 * u - 0.03, 0.15, pan=(-0.4, 0.4, 0)[k])
add(marker(0.4), at('p1') + d1 * 0.66 + 0.12, 0.35)
for i in range(2, 7):
    a = at(f'p{i}')
    add(slap(), a - 0.12, 0.5)
    add(rip(0.25), a - 0.14, 0.2, pan=rng.uniform(-0.5, 0.5))
    add(xerox(0.25), a - 0.05, 0.1)
for b in range(4):
    add(slap(), at('p2') + 0.1 + b * 0.12, 0.25, pan=rng.uniform(-0.5, 0.5))
add(marker(0.18), at('p3') + 0.15, 0.35); add(marker(0.18), at('p3') + 0.3, 0.35); add(marker(0.3), at('p3') + 0.45, 0.3)
add(marker(0.3), at('p4') + 0.3, 0.3); add(marker(0.3), at('p4') + 0.45, 0.3)
for m in range(5):
    add(marker(0.08), at('p5') + 0.1 + m * 0.1, 0.3)
add(boom(), at('p6') + 0.45, 0.5); add(thock(90), at('p6') + 0.45, 0.6)  # sello
for k in range(14):
    add(slap(), at('p7') + k * (cut_a - at('p7')) / 14, 0.18 + 0.02 * k, pan=rng.uniform(-0.7, 0.7))
add(boom(), at('p9') - 0.05, 0.8)
add(rip(0.6), at('p10') - 0.35, 0.7)  # el desgarro
add(whoosh(0.5, False, 300, 6000), at('p10') - 0.3, 0.3)
for i in range(5):
    add(tick(2400 + i * 250), at('p10') - 0.35 + 1.0 + i * 0.16, 0.35)
add(xerox(0.5), at('p11') + 0.5, 0.2)
add(slap(), at('p12') - 0.05, 0.5)
add(marker(0.35), at('p12') + 0.75, 0.35)
add(whoosh(0.35, True, 500, 6000), at('p13') - 0.4, 0.2)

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
mix *= 10 ** (-17.5 / 20) / np.sqrt(np.mean(mix ** 2))
mix = np.clip(mix, -0.98, 0.98)
fo = int(0.4 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
with wave.open('public/collage/sonido.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('public/collage/sonido.wav', round(len(mix) / SR, 2))
