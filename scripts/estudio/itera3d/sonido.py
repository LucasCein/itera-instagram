"""Diseño sonoro sintetizado (numpy): sin muestras de terceros → uso comercial libre.
No depende de Blender; usar con python3 normal:

    from itera3d.sonido import Mezcla
    m = Mezcla(15.0)
    m.add(m.click(2400), 0.3)                 # foley: cada evento visual tiene su sonido
    m.add(m.pad([110, 164.8, 196, 246.9], 3.4) * 0.35, 0.0)
    m.guardar('public/estudio/mi-video-sonido.wav')   # normaliza a ~-16 dBFS RMS

Recetas de la vidriera v2: ambiente filtrado, clics por evento mecánico, golpe + resonancia metálica,
barrido de ruido en transiciones, sub en el corte, pulso suave 100-120 bpm durante la acción,
taps y swishes de interfaz, campana de éxito, «ding» por notificación, tictac acelerado para el paso del
tiempo, acorde abierto en el cierre y golpe de logo con chispas.
"""
import os
import wave

import numpy as np

try:
    from scipy.signal import lfilter
except ImportError:  # pragma: no cover
    lfilter = None

SR = 48000


class Mezcla:
    def __init__(self, dur, seed=7):
        self.dur = dur
        self.n = int(SR * dur)
        self.L = np.zeros(self.n)
        self.R = np.zeros(self.n)
        self.rng = np.random.default_rng(seed)

    # --- generadores
    @staticmethod
    def t(d):
        return np.arange(int(d * SR)) / SR

    def ruido(self, d):
        return self.rng.standard_normal(int(d * SR))

    @staticmethod
    def env(d, a, dec, sustain=0.0):
        t = np.arange(int(d * SR)) / SR
        e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(dec, 1e-4))
        return np.maximum(e, sustain * np.minimum(1, t / max(a, 1e-4))) if sustain else e

    @classmethod
    def seno(cls, f, d, ph=0.0):
        return np.sin(2 * np.pi * f * cls.t(d) + ph)

    @staticmethod
    def lp(x, fc):
        a = np.exp(-2 * np.pi * fc / SR)
        if lfilter is not None:
            return lfilter([1 - a], [1, -a], x)
        y, acc = np.empty_like(x), 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc
            y[i] = acc
        return y

    @staticmethod
    def bp(x, f0, q):
        w0 = 2 * np.pi * f0 / SR
        al = np.sin(w0) / (2 * q)
        b = np.array([al, 0, -al]) / (1 + al)
        a = np.array([1, -2 * np.cos(w0) / (1 + al), (1 - al) / (1 + al)])
        if lfilter is not None:
            return lfilter(b, a, x)
        y = np.zeros_like(x)
        x1 = x2 = y1 = y2 = 0.0
        for i in range(len(x)):
            y0 = b[0] * x[i] + b[2] * x2 - a[1] * y1 - a[2] * y2
            x2, x1, y2, y1 = x1, x[i], y1, y0
            y[i] = y0
        return y

    @classmethod
    def pad(cls, freqs, d, brillo=0.3):
        t = cls.t(d)
        s = np.zeros_like(t)
        for k, f in enumerate(freqs):
            for det in (-0.12, 0.0, 0.13):
                ff = f * (1 + det / 100)
                s += np.sin(2 * np.pi * ff * t + k) + brillo * 0.5 * np.sin(4 * np.pi * ff * t + k * 2)
        s /= len(freqs) * 3
        return s * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)

    # --- recetas
    def click(self, f0=2400, q=3, dec=0.008):
        return self.bp(self.ruido(0.05) * self.env(0.05, 0.0005, dec), f0, q)

    def golpe(self, f=55, d=0.6):
        return self.seno(f, d) * self.env(d, 0.002, 0.12) * 1.2 + self.lp(self.ruido(d), 300) * self.env(d, 0.001, 0.05)

    def resonancia(self, parciales=((431, 0.25), (1187, 0.12), (2210, 0.06)), d=1.2):
        return sum(self.seno(f, d) * self.env(d, 0.001, 0.35) * g for f, g in parciales)

    def barrido(self, d=0.9, f0=900):
        tt = self.t(d)
        return self.bp(self.ruido(d), f0, 0.7) * np.sin(np.pi * np.minimum(1, tt / d)) ** 2

    def sub(self, f=41, d=1.6):
        return self.seno(f, d) * self.env(d, 0.01, 0.5)

    def kick(self, f=52):
        return self.seno(f, 0.35) * self.env(0.35, 0.001, 0.09)

    def hat(self):
        return self.bp(self.ruido(0.06) * self.env(0.06, 0.0005, 0.012), 8000, 1.5)

    def tap(self):
        return self.bp(self.ruido(0.04) * self.env(0.04, 0.0005, 0.006), 3200, 4) + self.seno(1800, 0.04) * self.env(0.04, 0.0005, 0.01) * 0.3

    def swish(self, d=0.35):
        tt = self.t(d)
        return self.bp(self.ruido(d), 2500, 0.8) * np.sin(np.pi * tt / d) ** 2

    def campana(self, notas=(1046.5, 1318.5, 1568), sep=0.07):
        d = 1.2
        out = np.zeros(int((d + sep * len(notas)) * SR))
        for i, f in enumerate(notas):
            s = self.seno(f, d) * self.env(d, 0.002, 0.35) * 0.3
            j = int(i * sep * SR)
            out[j:j + len(s)] += s
        return out

    def ding(self, f=1760):
        return (self.seno(f, 0.9) + 0.4 * self.seno(f * 2.01, 0.9)) * self.env(0.9, 0.002, 0.22) * 0.25

    def tictac(self, desde, hasta, inicio=0.5, fin=0.12):
        """Devuelve los tiempos de un tictac que se acelera (paso de las horas)."""
        tiempos, tt = [], desde
        while tt < hasta:
            tiempos.append(tt)
            k = (tt - desde) / (hasta - desde)
            tt += inicio + (fin - inicio) * k
        return tiempos

    # --- mezcla
    def add(self, sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= self.n:
            return
        s = np.asarray(sig)[: self.n - i] * gain
        self.L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
        self.R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))

    def guardar(self, path, dbfs=-16.0, fade_out=0.6):
        mix = np.stack([self.L, self.R], 1)
        nf = int(fade_out * SR)
        mix[-nf:] *= np.linspace(1, 0, nf)[:, None]
        rms = np.sqrt(np.mean(mix ** 2))
        mix *= 10 ** (dbfs / 20) / max(rms, 1e-9)
        peak = np.max(np.abs(mix))
        if peak > 0.95:
            mix = np.tanh(mix / peak * 1.2) * 0.95
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with wave.open(path, 'wb') as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((mix * 32767).astype('<i2').tobytes())
        return os.path.abspath(path)
