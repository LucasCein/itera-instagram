"""Diseño sonoro y música de «Manos ocupadas», sintetizados desde cero (sin muestras de terceros: uso comercial
sin licencias). Sincronizado con scripts/estudio/manos.py, PantallaManos.tsx y la locución (VOZ).

  python3 scripts/estudio/manos_sound.py  →  public/estudio/manos/sonido.wav  (música + efectos, sin voz)
"""
import os
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 20.5
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

BUZZ = [0.35, 1.25, 2.05, 2.75, 3.6, 4.35, 5.05, 5.7]
TIP = 5.95
CHAT = 6.2
AGENDA = 10.6
FIN = 16.6
# locución: (inicio, duración) — se usa para bajar la música debajo de la voz
VOZ = [(0.1, 6.41), (6.6, 5.2), (12.0, 2.52), (14.8, 5.03)]


def ta(d):
    return np.arange(int(d * SR)) / SR


def add(sig, at, gain=1.0, pan=0.0, bus=None):
    i = int(at * SR)
    if i >= N:
        return
    s = sig[: N - i] * gain
    l, r = (L, R) if bus is None else bus
    l[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
    r[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))


def filt(x, kind, f):
    sos = butter(2, f, btype=kind, fs=SR, output='sos')
    return sosfilt(sos, x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)


# ------------------------------------------------------------ efectos
def zumbido(d=0.42):
    """Vibración del teléfono sobre mármol: motor ~165 Hz con armónicos + traqueteo agudo."""
    t = ta(d)
    motor = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.5 + np.sin(2 * np.pi * 330 * t) * 0.3
    puls = ((t % 0.21) < 0.16).astype(float)  # dos pulsos
    envl = np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.02)
    tr = bp(rng.standard_normal(len(t)), 1800, 5200) * (0.5 + 0.5 * np.sin(2 * np.pi * 165 * t) ** 8)
    s = filt(motor, 'lowpass', 1400) * 0.55 + tr * 0.35
    return s * puls * envl


def golpe(d=0.6, f=90):
    t = ta(d)
    return (np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 30))) * np.exp(-t * 9) + bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t * 40) * 0.4)


def campana(f, d=1.6):
    t = ta(d)
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (2.2 + m)) for m, a in ((1, 1.0), (2.01, 0.45), (3.02, 0.2), (4.2, 0.12)))
    return s * np.minimum(1, t / 0.004)


def tic(f=2400):
    t = ta(0.08)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + bp(rng.standard_normal(len(t)), 3000, 8000) * np.exp(-t * 120) * 0.3


def whoosh(d=1.0, lo=300, hi=3000, rev=False):
    t = ta(d)
    n = rng.standard_normal(len(t))
    e = np.sin(np.pi * t / d) ** 2
    if rev:
        e = (t / d) ** 2.5 * np.minimum(1, (d - t) / 0.03)
    return bp(n, lo, hi) * e


# ------------------------------------------------------------ música (lo-fi cálido, 84 bpm)
BPM = 84
BEAT = 60 / BPM


def ep(f, d):
    """Piano eléctrico: senos con armónicos que decaen y trémolo suave."""
    t = ta(d)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.15 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6))
    return s * np.exp(-t * 1.1) * np.minimum(1, t / 0.006) * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t))


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


ACORDES = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]  # Fmaj7 Em7 Dm7 Cmaj7
BAJOS = [41, 40, 38, 36]


def musica():
    mL, mR = np.zeros(N), np.zeros(N)
    bus = (mL, mR)
    t0 = CHAT + 0.25
    compas = 4 * BEAT
    k = 0
    at = t0
    while at < DUR:
        ch = ACORDES[k % 4]
        for i, m in enumerate(ch):
            add(ep(nota(m + 12), compas * 1.1), at + i * 0.018, 0.09, pan=(-0.4 + i * 0.25), bus=bus)
        add(filt(np.sin(2 * np.pi * nota(BAJOS[k % 4]) * ta(compas)) * np.exp(-ta(compas) * 0.8), 'lowpass', 300), at, 0.22, bus=bus)
        if at > CHAT + 2:
            for b in range(4):  # bombo y aro suaves
                add(golpe(0.35, 60), at + b * BEAT, 0.22 if b in (0, 2) else 0.0, bus=bus)
                add(filt(rng.standard_normal(int(0.05 * SR)) * np.exp(-ta(0.05) * 60), 'highpass', 2000), at + b * BEAT + BEAT / 2, 0.05, pan=0.3, bus=bus)
        k += 1
        at += compas
    # pulso grave de tensión en la primera parte
    tt = ta(CHAT)
    pulso = np.sin(2 * np.pi * 55 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * (1.0 + tt * 0.5) * tt)) * (tt / CHAT) ** 1.5
    add(filt(pulso, 'lowpass', 200), 0, 0.25, bus=bus)
    # cierre: acorde abierto largo
    add(sum(ep(nota(m + 12), 4.0) for m in (53, 60, 64, 67, 72)) / 3, FIN + 0.2, 0.16, bus=bus)
    # bajar la música debajo de la voz
    duck = np.ones(N)
    for a, d in VOZ:
        i0, i1 = int((a - 0.15) * SR), int((a + d + 0.2) * SR)
        duck[max(0, i0):min(N, i1)] = 0.45
    k = int(0.12 * SR)
    duck = np.convolve(duck, np.ones(k) / k, mode='same')
    return mL * duck, mR * duck


def main():
    # tono de ambiente del local (aire, lejano)
    amb = filt(rng.standard_normal(N), 'lowpass', 500) * 0.05 + filt(rng.standard_normal(N), 'highpass', 4000) * 0.004
    L[:] += amb
    R[:] += np.roll(amb, 977)
    # zumbidos cada vez más fuertes
    for i, b in enumerate(BUZZ):
        add(zumbido(), b, 0.35 + i * 0.05, pan=0.15)
    # vuelco sobre el borde: traqueteo + golpe seco, silencio y respiro
    add(zumbido(0.3), TIP, 0.7, pan=0.25)
    add(golpe(0.7, 70), TIP + 0.26, 0.5)
    add(whoosh(0.9, 200, 2500, rev=True), TIP - 0.85, 0.25)
    # Ítera responde: campanitas al aparecer cada respuesta
    add(campana(nota(84)), CHAT + 1.0, 0.18, pan=-0.2)
    add(campana(nota(88)), CHAT + 2.9, 0.16, pan=0.2)
    add(campana(nota(91), 2.0), CHAT + 2.95, 0.1, pan=0.2)
    # agenda: un tic por turno que se agenda
    for i in range(18):
        add(tic(2000 + (i % 5) * 180), AGENDA + 0.3 + i * 2.3 / 18 + 0.05, 0.12, pan=-0.5 + (i % 6) * 0.2)
    add(whoosh(1.2, 300, 3500), AGENDA - 0.5, 0.18)
    add(whoosh(1.6, 150, 1800), 13.4, 0.15)
    add(whoosh(0.8, 400, 5000), FIN - 0.3, 0.2)
    add(campana(nota(79), 2.5), 17.85, 0.22)
    add(golpe(0.5, 55), 17.85, 0.25)
    mL, mR = musica()
    out = np.stack([L + mL, R + mR], axis=1)
    out = np.tanh(out * 1.2) / 1.2
    out /= max(1e-6, np.abs(out).max()) / 0.7
    fade = np.minimum(1, (DUR - np.arange(N) / SR) / 0.6)[:, None]
    out *= fade
    path = os.path.join(ROOT, 'public', 'estudio', 'manos', 'sonido.wav')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(path)


if __name__ == '__main__':
    main()
