"""Diseño sonoro de "La máquina" (100 % sintetizado, sin samples de terceros).

Uso:
  node scripts/maquina/events.mjs > out/maquina/events.json
  python3 scripts/maquina/sound.py out/maquina/events.json public/maquina/sonido.wav

Capas:
  - Música: caja de música / marimba en Re mayor a 100 BPM durante la noche; al amanecer entra
    un colchón cálido y en el cierre un piano suave con bombo, que resuelve cuando aparece el logo.
  - Cada estación de la máquina suma una nota de la escala que sube (la máquina "toca" la canción).
  - Efectos sincronizados con la física: rodar, golpes, dominó, sello, timbre, avión, embudo, ticket, plop.
"""
import json
import sys
import wave

import numpy as np

SR = 48000
ev_path, out_path = sys.argv[1], sys.argv[2]
voice_path = sys.argv[3] if len(sys.argv) > 3 else None  # opcional: src/maquina/voz.json
D = json.load(open(ev_path))
EV, TL, FPS = D['ev'], D['tl'], D['fps']
DUR = D['duration'] + 0.2
N = int(DUR * SR)
L = np.zeros(N)
Rr = np.zeros(N)
rng = np.random.default_rng(7)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: N - i]
    lg = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    rg = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    L[i : i + len(sig)] += sig * gain * lg
    Rr[i : i + len(sig)] += sig * gain * rg


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(t, a=0.005, d=0.3):
    return np.minimum(1, t / a) * np.exp(-t / d)


def lp(x, cut):
    # pasabajos de un polo (barato y suficiente para texturas)
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cut):
    # pasabajos por FFT (para señales largas)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cut) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / lo) ** 4))
    return np.fft.irfft(X, len(x))


def note(f):
    return 440 * 2 ** ((f - 69) / 12)


def marimba(freq, d=0.9, bright=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * freq * t) * env(t, 0.002, 0.35)
    s += 0.35 * bright * np.sin(2 * np.pi * freq * 4 * t) * env(t, 0.001, 0.05)
    s += 0.15 * np.sin(2 * np.pi * freq * 10 * t) * env(t, 0.001, 0.01)
    return s


def musicbox(freq, d=1.4):
    t = tt(d)
    s = np.sin(2 * np.pi * freq * t) * env(t, 0.001, 0.5)
    s += 0.3 * np.sin(2 * np.pi * freq * 2.0 * t) * env(t, 0.001, 0.25)
    s += 0.12 * np.sin(2 * np.pi * freq * 5.4 * t) * env(t, 0.001, 0.08)
    return s


def epiano(freq, d=2.0):
    t = tt(d)
    m = np.sin(2 * np.pi * freq * 1.0 * t) * 1.2 * np.exp(-t / 0.4)
    s = np.sin(2 * np.pi * freq * t + m) * env(t, 0.004, 0.9)
    s += 0.25 * np.sin(2 * np.pi * freq * 2 * t) * env(t, 0.004, 0.4)
    return s


def pad(freqs, d, att=0.8, rel=1.2):
    t = tt(d)
    s = np.zeros_like(t)
    for fr in freqs:
        for det in (-0.12, 0.0, 0.13):
            s += np.sin(2 * np.pi * fr * (1 + det / 100) * t + rng.uniform(0, 6))
    s /= len(freqs) * 3
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel)
    return lp_fast(s * e, 1800)


def knock(freq=220, d=0.18, noise=0.5):
    t = tt(d)
    s = np.sin(2 * np.pi * freq * t * (1 + 0.6 * np.exp(-t / 0.01))) * env(t, 0.001, 0.045)
    n = rng.standard_normal(len(t)) * env(t, 0.0005, 0.008)
    return s + noise * bp_fast(n, 800, 5000)


def click(freq=2400, d=0.05):
    t = tt(d)
    return np.sin(2 * np.pi * freq * t) * env(t, 0.0005, 0.006) + 0.4 * rng.standard_normal(len(t)) * env(t, 0.0003, 0.003)


def thud(d=0.5):
    t = tt(d)
    s = np.sin(2 * np.pi * (55 + 90 * np.exp(-t / 0.03)) * t) * env(t, 0.001, 0.13)
    n = lp_fast(rng.standard_normal(len(t)), 900) * env(t, 0.001, 0.05)
    return s + 0.8 * n


def whoosh(d, lo=400, hi=3000, shape=None):
    t = tt(d)
    n = rng.standard_normal(len(t))
    n = bp_fast(n, lo, hi)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 if shape is None else shape(t / d)
    return n * e / (np.abs(n).max() + 1e-9)


def bell(freq=1760, d=2.2):
    t = tt(d)
    s = np.zeros_like(t)
    for k, a, dec in [(1, 1, 1.1), (2.76, 0.5, 0.5), (5.4, 0.25, 0.25), (8.93, 0.12, 0.12), (0.5, 0.2, 0.8)]:
        s += a * np.sin(2 * np.pi * freq * k * t) * env(t, 0.001, dec)
    return s * 0.5


def chirp(f0, f1, d):
    t = tt(d)
    f = f0 + (f1 - f0) * (t / d) ** 0.6
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.sin(np.pi * t / d) ** 2


# ---------------- música ----------------
BPM = 100
beat = 60 / BPM
eighth = beat / 2
# Re mayor: D, Bm, G, A (2 tiempos por acorde → cambia cada medio compás para que avance)
chords = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
end_music = TL['dive'] + TL['diveDur']
t = 0.25
i = 0
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
while t < end_music - 0.1:
    ch = chords[(i // 8) % 4]
    n = ch[pattern[i % 8]] + 12
    # durante el gancho la caja de música suena sola y más bajo
    g = 0.10 if t < D['pop'] else 0.14
    add(musicbox(note(n)), t, g, pan=-0.25 + 0.5 * ((i % 2)))
    if i % 8 == 0 and t > D['pop']:
        add(marimba(note(ch[0] - 12), 1.2, 0.5), t, 0.22)
    t += eighth
    i += 1

# notas de la máquina: cada estación sube un grado de la escala
scale = [74, 76, 78, 81, 83, 86, 88]
stations = [EV['touch_r2'], EV['touch_domino1'], EV['flap'], EV['touch_bell'], EV['funnel'] + 0.3, EV['plop']]
for k, ts in enumerate(stations):
    add(marimba(note(scale[k]), 1.2), ts, 0.30, pan=0.15)
    add(marimba(note(scale[k] + 12), 0.8, 0.6), ts + 0.005, 0.12, pan=-0.15)

# amanecer: colchón cálido
add(pad([note(50), note(57), note(62), note(66)], TL['sunDur'] + 2.2, 1.2, 1.4), TL['sunrise'] - 0.2, 0.42)

# cierre: piano suave + bombo, resuelve en el logo
e = TL['end'] - 0.35
endprog = [[50, 62, 66, 69], [47, 59, 62, 66], [43, 59, 62, 67], [45, 57, 61, 64], [50, 62, 66, 69, 74]]
for k, ch in enumerate(endprog):
    ts = e + k * beat * 2 * 0.7
    for j, n in enumerate(ch):
        add(epiano(note(n), 2.4 if k < 4 else 4.0), ts + j * 0.012, 0.13 if n > 52 else 0.2)
    # bombo suave
    tk = tt(0.4)
    kick = np.sin(2 * np.pi * (45 + 70 * np.exp(-tk / 0.04)) * tk) * env(tk, 0.002, 0.12)
    add(kick, ts, 0.45)
# arpegio brillante en el logo
logo_t = e + 2.8
for j, n in enumerate([74, 78, 81, 86, 90]):
    add(musicbox(note(n), 1.6), logo_t + j * 0.06, 0.12, pan=-0.4 + j * 0.2)

# ---------------- ambiente ----------------
amb = lp_fast(rng.standard_normal(N), 300) * 0.02
L += amb
Rr += amb[::-1]
# tic-tac del reloj durante la noche
k = 0
tk = 0.1
while tk < TL['sunrise']:
    add(click(3200 if k % 2 == 0 else 2700, 0.04), tk, 0.10, pan=-0.6)
    tk += 0.5
    k += 1
# reloj que gira rápido al amanecer
for j in range(26):
    add(click(3600, 0.03), TL['sunrise'] + j * (TL['sunDur'] / 26), 0.06, pan=-0.5)

# ---------------- efectos ----------------
# vibración del teléfono
tb = tt(0.6)
buzz = np.sign(np.sin(2 * np.pi * 165 * tb)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 5 * tb))) * env(tb, 0.01, 1.0)
add(lp_fast(buzz, 900), 0.35, 0.16)
# notificación
add(bell(1318.5, 0.8), 0.32, 0.20)
add(bell(1975.5, 0.9), 0.42, 0.16)
# "pop": la notificación se vuelve bolita
tp = tt(0.18)
pop = np.sin(2 * np.pi * np.cumsum(260 + 900 * np.exp(-tp / 0.03)) / SR) * env(tp, 0.002, 0.05)
add(pop, D['pop'], 0.55)
add(whoosh(0.35, 1200, 6000), D['pop'] - 0.15, 0.08)

# rodar: ruido filtrado según velocidad y contacto (calculado cuadro a cuadro)
fr = D['frames']
roll = np.zeros(N)
nz = lp_fast(rng.standard_normal(N), 700) + 0.3 * bp_fast(rng.standard_normal(N), 1500, 3500)
amp = np.zeros(N)
for f in range(1, len(fr)):
    a, b = fr[f - 1], fr[f]
    if not a or not b:
        continue
    sp = np.hypot(b[0] - a[0], b[1] - a[1]) * FPS
    on = 1.0 if b[3] else 0.0
    i0, i1 = int((f - 1) / FPS * SR), int(f / FPS * SR)
    amp[i0:i1] = on * min(1.0, sp / 900)
amp = lp_fast(amp, 30)
roll = nz * amp
# rumble tonal del rodado (madera)
L += roll * 0.5
Rr += roll * 0.5

# golpes contra topes y rampas
for key, fq, g in [('hit_r1', 260, 0.5), ('hit_stop1', 180, 0.7), ('hit_r2', 230, 0.5), ('hit_stop2', 170, 0.7),
                   ('hit_r3', 240, 0.5), ('hit_r4', 300, 0.45), ('hit_stop3', 175, 0.7), ('hit_r5', 280, 0.45)]:
    if key in EV:
        x = 0
        add(knock(fq), EV[key], g * 0.6)

# dominó
t0 = EV['touch_domino1']
add(knock(420, 0.15, 0.8), t0, 0.5, pan=0.4)
times = [t0 + i * 0.085 + (0.06 if i > 0 else 0) for i in range(6)]
for i, ti in enumerate(times):
    add(knock(520 + i * 45, 0.12, 0.9), ti + 0.17, 0.38, pan=0.35 + i * 0.08)
tlast = times[-1] + 0.17
add(knock(260, 0.2, 0.6), tlast + 0.02, 0.4, pan=0.7)
# dígitos del stock
add(click(1800, 0.04), tlast + 0.11, 0.35, pan=0.6)
add(click(2100, 0.04), tlast + 0.27, 0.35, pan=0.6)

# botón, hilo y sello
tf = EV['flap']
add(click(1500, 0.05), tf, 0.5, pan=-0.2)
tw_ = tt(0.35)
twang = np.sin(2 * np.pi * 196 * tw_ + 0.4 * np.sin(2 * np.pi * 6 * tw_)) * env(tw_, 0.002, 0.08)
add(twang, tf + 0.01, 0.18, pan=0.3)
impact = tf + np.sqrt(2 * 92 / 2700)
add(thud(0.5), impact, 0.85, pan=0.5)
add(click(900, 0.06), impact + 0.005, 0.3, pan=0.5)
add(whoosh(0.3, 800, 4000), impact + 0.5, 0.12, pan=0.5)  # el papel se levanta

# timbre y avión
hb = EV['touch_bell']
add(bell(2093, 2.4), hb, 0.42, pan=0.45)
add(whoosh(1.5, 500, 2500), hb + 0.08, 0.28, pan=0.6)
add(whoosh(1.2, 900, 4000), hb + 0.55, 0.15, pan=-0.6)
# mensaje enviado (doble tono tipo chat)
add(bell(1567, 0.5), hb + 0.35, 0.12, pan=-0.2)
add(bell(2349, 0.5), hb + 0.43, 0.12, pan=-0.2)

# embudo: giro que acelera
fs, fo = EV['funnel'], EV['funnel_out']
d = fo - fs + 0.1
t_ = tt(d)
p = t_ / d
rate = 2 + 22 * p ** 2
spin = bp_fast(rng.standard_normal(len(t_)), 600, 3200) * (0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) * (0.4 + 0.6 * p)
spin += 0.3 * np.sin(2 * np.pi * np.cumsum(180 + 500 * p ** 2) / SR) * (0.3 + 0.7 * p)
spin *= np.minimum(1, t_ / 0.1) * np.minimum(1, (d - t_) / 0.05)
add(spin, fs, 0.22)
# impresora de tickets y "ka-ching"
t0r = fs + 0.3
tpz = tt(1.5)
printer = bp_fast(rng.standard_normal(len(tpz)), 1500, 6000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 28 * tpz)))
add(printer * np.minimum(1, tpz / 0.05) * np.minimum(1, (1.5 - tpz) / 0.05), t0r, 0.07, pan=-0.6)
add(bell(2637, 1.2), t0r + 1.55, 0.28, pan=-0.6)
add(bell(3520, 1.0), t0r + 1.62, 0.2, pan=-0.6)

# caída y plop en el mate
add(whoosh(0.35, 800, 3000), fo, 0.1)
tpl = tt(0.35)
plop = np.sin(2 * np.pi * np.cumsum(140 + 700 * np.exp(-tpl / 0.04)) / SR) * env(tpl, 0.002, 0.07)
add(plop, EV['plop'], 0.8)
add(bp_fast(rng.standard_normal(int(0.4 * SR)), 1500, 7000) * env(tt(0.4), 0.002, 0.07), EV['plop'] + 0.01, 0.25)
# ronquido
ts_ = tt(1.2)
snore = lp_fast(rng.standard_normal(len(ts_)), 400) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * ts_)) * np.sin(np.pi * ts_ / 1.2) ** 2
add(snore / (np.abs(snore).max() + 1e-9), EV['plop'] + 0.5, 0.22, pan=0.5)

# pajaritos al amanecer
for k, (ts, f0, f1) in enumerate([(0.5, 3200, 4600), (0.62, 3400, 5000), (0.95, 4200, 3000), (1.3, 3600, 5200), (1.42, 3800, 5400)]):
    add(chirp(f0, f1, 0.09), TL['sunrise'] + ts, 0.08, pan=-0.5 + k * 0.2)

# zambullida por la ventana
add(whoosh(TL['diveDur'] + 0.2, 300, 5000, lambda q: np.clip(q, 0, 1) ** 2.5 * (1 - np.clip((q - 0.9) / 0.1, 0, 1))), TL['dive'], 0.45)
add(bell(1046.5, 2.0), TL['dive'] + TL['diveDur'], 0.12)

# bolita que vuelve a rodar en el cierre y se convierte en logo
tr = tt(0.8)
r2 = lp_fast(rng.standard_normal(len(tr)), 700) * np.exp(-tr / 0.4)
add(r2, e + 2.0, 0.35)
add(pop, e + 2.75, 0.4)
add(whoosh(0.4, 2000, 8000), e + 2.78, 0.1)

# ---------------- voz en off ----------------
VOICE = np.zeros(N)
if voice_path:
    import subprocess
    V = json.load(open(voice_path))
    for ln in V['lines']:
        src = f"{V['dir']}/{ln['id']}.wav"
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', f"atempo={V.get('tempo', 1.0)},highpass=f=90",
                              '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        v = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
        v = v / (np.abs(v).max() + 1e-9)
        i = int(ln['at'] * SR)
        v = v[: max(0, N - i)]
        VOICE[i : i + len(v)] += v
    # ducking: la música y los efectos bajan ~7 dB mientras se habla
    envv = lp_fast(np.abs(VOICE), 6)
    envv = np.clip(envv / (envv.max() + 1e-9) * 4, 0, 1)
    duck = 1 - 0.55 * envv
    L *= duck
    Rr *= duck

# ---------------- mezcla ----------------
mix = np.stack([L, Rr], axis=1)
# compresión suave + limitador
peak_ref = np.percentile(np.abs(mix), 99.9)
mix = np.tanh(mix / (peak_ref * 0.9)) * 0.9
if voice_path:
    vrms = np.sqrt(np.mean(VOICE[np.abs(VOICE) > 0.02] ** 2))
    mrms = np.sqrt(np.mean(mix ** 2))
    vs = np.tanh(VOICE * 1.6) / 1.6  # compresión suave de la voz
    mix = mix * 0.55 + vs[:, None] * (mrms * 3.2 / (vrms + 1e-9))
# loudness aproximado: RMS de -16 dBFS
rms = np.sqrt(np.mean(mix ** 2))
mix *= 10 ** (-16 / 20) / rms
mix = np.clip(mix, -0.98, 0.98)
# fundido final
fo_n = int(0.5 * SR)
mix[-fo_n:] *= np.linspace(1, 0, fo_n)[:, None]
data = (mix * 32767).astype(np.int16)
with wave.open(out_path, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(data.tobytes())
print(out_path, f'{len(data) / SR:.2f}s')
