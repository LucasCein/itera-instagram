"""Música de fondo tranquila (pedido de Lucas 22/12: «la música de fondo es muy invasiva, algo más tranquilo»).

Reglas: sin batería, sin bajo marcado, sin colchones sostenidos; notas sueltas, suaves y espaciadas, con cola de sala.
`musica_calma` devuelve (L, R). La mezcla con la voz se hace en scripts/estudio/mezclar.py, con niveles fijos.
"""
import numpy as np

from .sonido import Mezcla, SR

TIMBRES = {
    # parciales (múltiplo, nivel, caída por segundo), ataque, corte del filtro
    'piano': (((1, 1.0, 1.5), (2, 0.28, 2.6), (3, 0.09, 4.2), (4, 0.03, 6.0)), 0.014, 1900),
    'nylon': (((1, 1.0, 2.1), (2, 0.42, 3.4), (3, 0.16, 5.5), (5, 0.03, 9.0)), 0.006, 2100),
    'lamina': (((1, 1.0, 2.2), (4, 0.09, 9.0)), 0.006, 2600),
    'rhodes': (((1, 1.0, 1.3), (2, 0.12, 2.0), (7, 0.02, 10.0)), 0.012, 1700),
}


def _nota(m, d, timbre):
    parc, ataque, corte = TIMBRES[timbre]
    t = Mezcla.t(d)
    f = 440 * 2 ** ((m - 69) / 12)
    s = sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t * c) for k, g, c in parc)
    s *= np.minimum(1, t / ataque) * np.minimum(1, (d - t) / 0.4)
    return Mezcla.lp(s, corte)


def musica_calma(dur, acordes, timbre='piano', paso=1.15, compas=4, seed=1, desde=0.0):
    """acordes: lista de tuplas de notas MIDI (de grave a aguda). Una nota cada `paso` segundos, con leve rubato."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    L, R = np.zeros(n), np.zeros(n)
    orden = (0, 2, 1, 3, 2, 1)
    t, k = desde + 0.1, 0
    while t < dur - 1.6:
        ac = acordes[(k // compas) % len(acordes)]
        notas = [ac[0]] if k % compas == 0 else []
        notas.append(ac[1 + orden[k % len(orden)] % (len(ac) - 1)])
        for j, m in enumerate(notas):
            s = _nota(m, 3.6, timbre) * rng.uniform(0.7, 1.0) * (0.6 if j == 0 and len(notas) > 1 else 1.0)
            i = int((t + 0.03 * j + rng.uniform(0, 0.03)) * SR)
            s = s[:max(0, n - i)]
            p = rng.uniform(-0.35, 0.35)
            L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - p))
            R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + p))
        t += paso
        k += 1
    # sala: cola corta y oscura
    tt = Mezcla.t(1.9)
    out = []
    for x in (L, R):
        ir = Mezcla.lp(rng.standard_normal(len(tt)), 1500) * np.exp(-tt * 3.4)
        ir /= np.sqrt(np.sum(ir ** 2))
        m = 1 << int(np.ceil(np.log2(n + len(ir))))
        cola = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]
        y = x + 0.35 * cola
        nf = int(1.2 * SR)
        y[-nf:] *= np.linspace(1, 0, nf)
        out.append(y)
    return out[0], out[1]


def guardar_pistas(fx, musica, destino):
    """fx.wav y musica.wav por separado (mezclar.py fija los niveles) + sonido.wav (escucha rápida en Remotion Studio)."""
    import os
    m = Mezcla(len(fx.L) / SR)
    m.L, m.R = musica[0].copy(), musica[1].copy()
    os.makedirs(destino, exist_ok=True)
    fx.guardar(os.path.join(destino, 'fx.wav'), dbfs=-26)
    m.guardar(os.path.join(destino, 'musica.wav'), dbfs=-26)
    j = Mezcla(len(fx.L) / SR)
    r = lambda a, b: np.sqrt(np.mean(np.stack([a, b]) ** 2)) + 1e-9  # noqa: E731
    gf, gm = 1 / r(fx.L, fx.R), 0.45 / r(*musica)
    j.L, j.R = fx.L * gf + musica[0] * gm, fx.R * gf + musica[1] * gm
    return j.guardar(os.path.join(destino, 'sonido.wav'), dbfs=-30)
