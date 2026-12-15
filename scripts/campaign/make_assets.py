"""Genera los recursos de la campaña "Copiar y pegar":
- public/campaign/grain.png: textura de grano de película.
- public/campaign/soundtrack.wav: música + diseño sonoro sincronizados con src/campaign/timeline.json.

Todo el audio se sintetiza acá (no usa samples de terceros), así que es 100 % propio
y se puede usar comercialmente sin licencias.
Uso: python3 scripts/campaign/make_assets.py
"""
import json, os, wave
import numpy as np
from PIL import Image
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/campaign/timeline.json')))
OUT = os.path.join(ROOT, 'public/campaign')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

# ---------- grano ----------
g = rng.normal(128, 38, (256, 256)).clip(0, 255).astype(np.uint8)
Image.fromarray(g, 'L').save(os.path.join(OUT, 'grain.png'))

# ---------- audio ----------
SR = 48000
FPS = TL['fps']
BPM = TL['bpm']
BEAT = 60 / BPM
TOTAL_FR = max(s['from'] + s['dur'] for s in TL['scenes'])
DUR = TOTAL_FR / FPS + 0.6
N = int(DUR * SR)
music = np.zeros((N, 2))
sfx = np.zeros((N, 2))
scene_from = {s['id']: s['from'] for s in TL['scenes']}

def t(n):
    return np.arange(n) / SR

def env_exp(n, decay):
    return np.exp(-t(n) / decay)

def adsr(n, a=0.005, r=0.05):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e

def filt(x, kind, f, order=2):
    if isinstance(f, (list, tuple)):
        sos = butter(order, [f[0] / (SR / 2), f[1] / (SR / 2)], btype=kind, output='sos')
    else:
        sos = butter(order, f / (SR / 2), btype=kind, output='sos')
    return sosfilt(sos, x)

def place(buf, sig, at_s, gain=1.0, pan=0.0):
    i = int(at_s * SR)
    if i >= len(buf):
        return
    if sig.ndim == 1:
        l = sig * np.cos((pan + 1) * np.pi / 4)
        r = sig * np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([l, r], 1) * np.sqrt(2)
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n] * gain

def noise(n):
    return rng.uniform(-1, 1, n)

def saw(freq, n, detune=0.0):
    ph = (np.arange(n) * freq * (1 + detune) / SR) % 1.0
    return 2 * ph - 1

def sweep_sine(f0, f1, n, curve=4.0):
    k = np.linspace(0, 1, n)
    fr = f1 + (f0 - f1) * np.exp(-k * curve)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR)

def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)

# --- instrumentos ---
def kick(gain=1.0):
    n = int(0.45 * SR)
    s = sweep_sine(150, 42, n, 18) * env_exp(n, 0.16)
    click = filt(noise(n), 'highpass', 2500) * env_exp(n, 0.004) * 0.4
    return (s + click) * gain

def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return filt(noise(n), 'highpass', 8000) * env_exp(n, 0.06 if open_ else 0.014) * 0.35

def clap():
    n = int(0.25 * SR)
    x = filt(noise(n), 'bandpass', (900, 3500)) * env_exp(n, 0.06)
    for d in (0.008, 0.017):
        k = int(d * SR)
        x[k:] += filt(noise(n - k), 'bandpass', (900, 3500)) * env_exp(n - k, 0.01) * 0.6
    return x * 0.55

def bass(m, dur, cutoff=420, gain=0.5):
    n = int(dur * SR)
    f0 = note(m)
    x = 0.6 * saw(f0, n) + 0.4 * np.sin(2 * np.pi * f0 * t(n))
    x = filt(x, 'lowpass', cutoff, 4)
    return x * adsr(n, 0.004, 0.04) * env_exp(n, dur * 1.2) * gain

def pad(ms, dur, cutoff=1800, gain=0.12):
    n = int(dur * SR)
    x = np.zeros(n)
    for m in ms:
        for d in (-0.004, 0.0, 0.005):
            x += saw(note(m), n, d)
    x = filt(x / (len(ms) * 3), 'lowpass', cutoff, 2)
    e = np.minimum(1, t(n) / 0.35) * np.minimum(1, (dur - t(n)) / 0.4).clip(0, 1)
    return x * e * gain

def pluck(m, dur=0.22, gain=0.16):
    n = int(dur * SR)
    f0 = note(m)
    x = np.sign(np.sin(2 * np.pi * f0 * t(n))) * 0.5 + np.sin(2 * np.pi * f0 * 2 * t(n)) * 0.3
    x = filt(x, 'lowpass', 3200, 2)
    return x * env_exp(n, 0.07) * adsr(n, 0.002, 0.02) * gain

# --- efectos ---
def fx(kind, *args):
    if kind == 'key':  # tecla mecánica: "thock" grave + clic
        n = int(0.12 * SR)
        body = np.sin(2 * np.pi * 180 * t(n)) * env_exp(n, 0.02) * 0.7
        clk = filt(noise(n), 'bandpass', (2500, 7000)) * env_exp(n, 0.006)
        bot = filt(noise(n), 'lowpass', 900) * env_exp(n, 0.015) * 0.6
        return (body + clk + bot) * 0.9
    if kind == 'pop':
        n = int(0.14 * SR)
        return sweep_sine(300, 1100, n, -6) * env_exp(n, 0.035) * 0.55
    if kind == 'select':
        n = int(0.22 * SR)
        return filt(noise(n), 'bandpass', (3000, 9000)) * np.linspace(0, 1, n) ** 2 * env_exp(n, 0.5) * 0.25
    if kind in ('whoosh', 'whoosh_soft', 'swipe'):
        d = {'whoosh': 0.55, 'whoosh_soft': 0.4, 'swipe': 0.3}[kind]
        n = int(d * SR)
        x = noise(n)
        out = np.zeros(n)
        seg = 1024
        for i in range(0, n, seg):
            k = i / n
            fc = 400 + 5000 * np.sin(np.pi * k) ** 2
            out[i:i + seg] = filt(x[i:i + seg], 'bandpass', (fc * 0.6, fc * 1.4), 1)
        e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
        return out * e * {'whoosh': 0.9, 'whoosh_soft': 0.45, 'swipe': 0.55}[kind]
    if kind == 'type':  # tipeo
        count, every = args
        n = int((count * every / FPS + 0.1) * SR)
        out = np.zeros(n)
        for i in range(count):
            m = int(0.04 * SR)
            c = filt(noise(m), 'bandpass', (1800, 6000)) * env_exp(m, 0.006) * (0.25 + 0.15 * rng.random())
            j = int(i * every / FPS * SR)
            out[j:j + m] += c[:max(0, min(m, n - j))]
        return out
    if kind == 'error':
        n = int(0.42 * SR)
        a = np.sign(np.sin(2 * np.pi * 185 * t(n))) * 0.5
        b = np.sign(np.sin(2 * np.pi * 139 * t(n))) * 0.5
        x = np.where(t(n) < 0.16, a, b)
        x = filt(x, 'lowpass', 1600, 2) * adsr(n, 0.003, 0.08)
        thud = sweep_sine(120, 40, n, 10) * env_exp(n, 0.12)
        return (x * 0.45 + thud * 0.8)
    if kind == 'glitch':
        n = int(0.28 * SR)
        x = np.zeros(n)
        for i in range(0, n, int(0.02 * SR)):
            m = int(0.015 * SR)
            fr = rng.choice([220, 440, 880, 1760, 3520])
            x[i:i + m] = np.sign(np.sin(2 * np.pi * fr * t(min(m, n - i)))) * rng.uniform(0.2, 0.5)
        return filt(x, 'lowpass', 6000) * 0.5
    if kind == 'zap':
        n = int(0.35 * SR)
        return sweep_sine(2400, 300, n, 6) * env_exp(n, 0.09) * 0.25 + filt(noise(n), 'highpass', 4000) * env_exp(n, 0.05) * 0.2
    if kind == 'suck':  # aspirado previo al zoom
        n = int(0.55 * SR)
        x = filt(noise(n), 'bandpass', (600, 4000)) * np.linspace(0, 1, n) ** 3
        x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
        return x * 0.7
    if kind == 'riser':
        n = int(2.05 * SR)
        k = np.linspace(0, 1, n)
        tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * k ** 2) / SR) * 0.15
        nz = np.zeros(n)
        x = noise(n)
        seg = 2048
        for i in range(0, n, seg):
            fc = 500 + 7000 * (i / n) ** 2
            nz[i:i + seg] = filt(x[i:i + seg], 'bandpass', (fc * 0.7, fc * 1.3), 1)
        return (tone + nz * 0.5) * k ** 2.2
    if kind == 'impact':
        n = int(2.2 * SR)
        boom = sweep_sine(90, 32, n, 3) * env_exp(n, 0.5) * 1.1
        crash = filt(noise(n), 'highpass', 3000) * env_exp(n, 0.6) * 0.35
        sparkle = sum(np.sin(2 * np.pi * f * t(n)) * env_exp(n, 0.9) for f in (1046.5, 1318.5, 1568, 2093)) * 0.05
        return boom + crash + sparkle
    if kind == 'tick':
        n = int(0.06 * SR)
        return np.sin(2 * np.pi * 2200 * t(n)) * env_exp(n, 0.008) * 0.35
    if kind == 'ding':
        n = int(1.2 * SR)
        return sum(np.sin(2 * np.pi * f * t(n)) * env_exp(n, d) for f, d in ((1567.98, 0.35), (2093, 0.25), (3136, 0.12))) * 0.16
    if kind == 'data':  # pulso de datos que viaja
        n = int(0.5 * SR)
        k = np.linspace(0, 1, n)
        x = np.sin(2 * np.pi * np.cumsum(500 + 1600 * k) / SR) * np.sin(np.pi * k) * 0.12
        sw = fx('swipe')
        x[:len(sw)] += sw * 0.4
        return x
    if kind == 'stamp':
        n = int(0.3 * SR)
        return sweep_sine(220, 60, n, 12) * env_exp(n, 0.06) * 0.9 + filt(noise(n), 'lowpass', 2500) * env_exp(n, 0.02) * 0.5
    if kind == 'logo':
        n = int(1.6 * SR)
        k = np.linspace(0, 1, n)
        shimmer = sum(np.sin(2 * np.pi * f * t(n)) for f in (523.25, 783.99, 1046.5, 1567.98)) * 0.04
        x = shimmer * np.minimum(1, k * 8) * env_exp(n, 0.7)
        wh = fx('whoosh_soft')
        x[:len(wh)] += wh
        return x
    if kind == 'click':
        n = int(0.1 * SR)
        return (filt(noise(n), 'bandpass', (2000, 6000)) * env_exp(n, 0.005) + np.sin(2 * np.pi * 900 * t(n)) * env_exp(n, 0.012) * 0.5) * 0.8
    raise ValueError(kind)

for cue in TL['sfx']:
    sc, lf, kind = cue[:3]
    args = cue[3:]
    at = (scene_from[sc] + lf) / FPS
    pan = {'whoosh': -0.2, 'swipe': 0.25, 'pop': 0.1}.get(kind, 0.0)
    place(sfx, fx(kind, *args), at, 1.0, pan)

# ---------- música (120 BPM; 1 pulso = 30 cuadros) ----------
def beat_s(b):
    return b * BEAT

# 0-6 gancho: pulso grave y tenso que acompaña las teclas
for b in range(0, 6):
    place(music, bass(33, BEAT * 0.9, 200, 0.35), beat_s(b))
place(music, pad([45, 52, 57], BEAT * 6, 700, 0.08), 0)

# 6-16 problema: Am - F, bombo en negras, hats en contratiempo
prog_dark = [(45, [57, 60, 64]), (41, [53, 57, 60])]
for bar in range(0, 3):
    root, ch = prog_dark[bar % 2]
    b0 = 6 + bar * 4
    if b0 >= 16:
        break
    place(music, pad(ch, BEAT * 4, 1200, 0.10), beat_s(b0))
    for b in range(4):
        bb = b0 + b
        if bb >= 15.5:
            break
        place(music, kick(0.75), beat_s(bb))
        place(music, hat(), beat_s(bb + 0.5), 0.8, 0.3)
        for e in (0, 0.5):
            place(music, bass(root - 12, BEAT * 0.45, 380, 0.42), beat_s(bb + e))
# corte en el error (glitch): silencio de música antes del giro

# 16-20 giro: solo pad que crece (el riser va en efectos)
place(music, pad([57, 60, 64, 69], BEAT * 4, 900, 0.09), beat_s(16))

# 20-52 solución, proyectos y cierre: F - G - Am - C, brillante
prog = [(41, [57, 60, 64, 65]), (43, [59, 62, 67]), (45, [60, 64, 67, 69]), (48, [60, 64, 67, 71])]
arp = {41: [65, 69, 72, 76], 43: [67, 71, 74, 79], 45: [69, 72, 76, 79], 48: [67, 72, 76, 79]}
END_B = 49
for bar in range(8):
    b0 = 20 + bar * 4
    if b0 >= END_B:
        break
    root, ch = prog[bar % 4]
    place(music, pad(ch, BEAT * 4, 2600, 0.11), beat_s(b0))
    for b in range(4):
        bb = b0 + b
        if bb >= END_B:
            break
        place(music, kick(0.8), beat_s(bb))
        if b in (1, 3):
            place(music, clap(), beat_s(bb), 0.8)
        for s16 in (0.25, 0.5, 0.75):
            place(music, hat(s16 == 0.5), beat_s(bb + s16), 0.55 if s16 != 0.5 else 0.7, 0.25)
        for e in (0, 0.5):
            place(music, bass(root - 12 + (12 if e == 0.5 and b % 2 else 0), BEAT * 0.45, 650, 0.38), beat_s(bb + e))
        for e, idx in ((0, b % 4), (0.5, (b + 2) % 4)):
            place(music, pluck(arp[root][idx], 0.22, 0.10), beat_s(bb + e), 1, -0.3 if e else 0.3)
# acorde final con el clic del botón
final = pad([48, 60, 64, 67, 71, 76], BEAT * 7, 3000, 0.16)
place(music, final, beat_s(END_B))
place(music, kick(0.9), beat_s(END_B))
place(music, fx('impact') * 0.35, beat_s(END_B))

# ---------- mezcla ----------
# ducking: la música baja un poco cuando suenan efectos fuertes
env = np.abs(sfx).max(1)
env = filt(env, 'lowpass', 8)
duck = 1 - np.clip(env * 0.6, 0, 0.35)
mix = music * duck[:, None] * 0.9 + sfx * 0.85
# fade final
fo = int(0.8 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
peak = np.abs(mix).max()
mix = mix / peak * 0.89 * 0.78  # ~ -14 LUFS, lo que recomienda Instagram
pcm = (mix * 32767).astype('<i2')
with wave.open(os.path.join(OUT, 'soundtrack.wav'), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('ok', DUR, 's')
