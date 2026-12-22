"""Sonido de «Regalate tiempo» (sintetizado, uso comercial libre). python3 scripts/estudio/regalo_sound.py
Cajita de música en do mayor + bajo suave; tapas que saltan (papel + «pop»), etiquetas que cuelgan y golpecitos de madera
afinados mientras se arma el local. Sin ruido de ambiente continuo (pedido de Lucas).
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402

DUR = 21.0
VOZ = [(0.4, 2.45), (3.1, 5.14), (8.7, 2.45), (11.5, 4.79), (16.7, 2.88)]
fx, mu = Mezcla(DUR, seed=21), Mezcla(DUR, seed=22)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731
rng = np.random.default_rng(9)


def lamina(m, d=1.6):
    """Lámina de cajita de música: fundamental + parciales inarmónicos de barra, ataque metálico mínimo."""
    t = Mezcla.t(d)
    f = nota(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.0) + 0.32 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 5) + 0.1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 22)
    return s * np.minimum(1, t / 0.002)


def madera(m, d=0.16):
    t = Mezcla.t(d)
    f = nota(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 60)) * np.exp(-t * 32) * np.minimum(1, t / 0.001)


# tapas: roce de papel + pop + brillo
for i, a in enumerate((2.75, 4.3, 6.35, 8.55)):
    d = 0.4
    t = Mezcla.t(d)
    fx.add(Mezcla.bp(fx.ruido(d), 3600, 0.9) * Mezcla.env(d, 0.06, 0.3) * 0.16, a - 0.12)
    p = Mezcla.t(0.14)
    fx.add(np.sin(2 * np.pi * (240 + 900 * p) * p) * np.exp(-p * 26) * 0.3, a + 0.05)
    for k, m in enumerate((84, 88, 91, 96)):
        fx.add(lamina(m, 0.9) * 0.06, a + 0.14 + k * 0.055, pan=-0.4 + 0.27 * k)
# etiquetas que caen
for a in (3.0, 4.55, 6.6):
    fx.add(fx.swish(0.3), a, 0.16)
# el local se arma: golpecitos afinados que suben (misma tabla de tiempos que regalo.py)
t0 = 8.55 + 0.45
esc = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
for k, r in enumerate([0.0, 0.15, 0.27, 0.45, 0.52, 0.66, 0.8, 0.95, 1.05, 1.2, 1.32, 1.46, 1.58, 1.65]):
    fx.add(madera(esc[k]) * 0.34, t0 + r * 0.95 + 0.26, pan=0.35 * (-1) ** k)
for k, m in enumerate((72, 76, 79, 84, 88)):
    fx.add(lamina(m, 1.8) * 0.12, t0 + 1.85 + k * 0.03)

# música: vals lento de cajita (3/4, 108 bpm); se suma bajo en la segunda mitad
b = 60 / 108
ac = [(48, (72, 76, 79)), (45, (72, 76, 81)), (41, (72, 77, 81)), (43, (71, 74, 79))]
mel = [84, 83, 79, 81, 79, 76, 77, 81, 84, 83, 79, 74]
ta, k = 0.15, 0
while ta < DUR - 1.6:
    comp, puls = k // 3, k % 3
    raiz, trio = ac[comp % 4]
    mu.add(lamina(trio[puls]) * 0.13, ta, pan=-0.2)
    if puls == 0:
        mu.add(lamina(mel[(comp * 3) % 12], 2.2) * 0.17, ta, pan=0.25)
        if ta > 8.5:
            d = 1.3
            mu.add(Mezcla.seno(nota(raiz), d) * Mezcla.env(d, 0.02, 1.1) * 0.24, ta)
    elif comp % 2 == 1:
        mu.add(lamina(mel[(comp * 3 + puls) % 12]) * 0.12, ta, pan=0.25)
    ta += b
    k += 1
pad = Mezcla.pad([nota(m) for m in (60, 64, 67, 72)], DUR - 11.0, 0.2)
mu.add(pad * Mezcla.env(len(pad) / SR, 2.0, 1.5, 1.0) * 0.07, 11.0)
mu.add(fx.campana((nota(84), nota(88), nota(91), nota(96)), 0.08), 16.6, 0.25)

duck = np.ones(fx.n)
for a, d in VOZ:
    duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.55
kk = int(0.15 * SR)
duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
out = Mezcla(DUR)
out.L, out.R = fx.L + mu.L * duck, fx.R + mu.R * duck
dest = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'regalo')
os.makedirs(dest, exist_ok=True)
print(out.guardar(os.path.join(dest, 'sonido.wav'), dbfs=-20))
