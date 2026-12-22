"""Sonido de «03:12 · Madrugada» (sintetizado, uso comercial libre). python3 scripts/estudio/madrugada_sound.py
Ambiente nocturno de depósito (zumbido de heladera/tubos, lejano tránsito), foley por evento (notificación, impresora,
e-ink, mensaje, impresora de rótulos), pulso suave mientras el sistema trabaja, amanecer y acorde de cierre.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from itera3d.sonido import Mezcla, SR  # noqa: E402

DUR = 19.0
VOZ = [(0.4, 2.52), (3.6, 5.13), (9.4, 3.67), (13.9, 3.49)]
T = dict(pedido=2.05, factura=3.6, stock=4.7, cliente=6.1, envio=7.7, nadie=9.2, amanecer=10.6, nueve=13.4, cierre=16.3)
CORTES = [2.0, 3.5, 4.65, 6.0, 7.6, 9.2, 13.6]

fx = Mezcla(DUR, seed=3)
mu = Mezcla(DUR, seed=4)
nota = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731

# ambiente: zumbido eléctrico 50 Hz + aire de depósito filtrado (se abre a pájaros al amanecer)
t = Mezcla.t(DUR)
# (Lucas 22/12: el zumbido de 50 Hz y el soplido de fondo molestaban → sin zumbido y aire muy bajo, solo como «sala»)
aire = Mezcla.lp(fx.ruido(DUR), 220) * 0.06
noche = np.clip((T['nueve'] - t) / 2.5, 0, 1)
fx.add(aire * (0.5 + 0.5 * noche), 0)
# pájaros al amanecer: chirridos cortos con glissando
for i, a in enumerate(np.arange(T['amanecer'] + 1.2, DUR - 0.5, 0.55)):
    d = 0.09
    tt = Mezcla.t(d)
    f0 = 3200 + (i * 431) % 1500
    ch = np.sin(2 * np.pi * (f0 + 1800 * tt / d) * tt) * Mezcla.env(d, 0.005, 0.07)
    fx.add(ch * 0.08, a + (i * 0.137) % 0.3, pan=-0.6 + (i % 3) * 0.3)

# foley por evento
fx.add(fx.ding(1568), T['pedido'], 0.35)
fx.add(fx.ding(2093), T['pedido'] + 0.09, 0.25)
# impresora láser: arrastre de papel con motor a pasos
d = 1.1
tt = Mezcla.t(d)
motor = (np.sign(np.sin(2 * np.pi * 180 * tt)) * 0.3 + Mezcla.bp(fx.ruido(d), 1400, 2)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * tt)))
fx.add(Mezcla.lp(motor, 900) * Mezcla.env(d, 0.05, 0.4, 0.7) * 0.12, T['factura'] - 0.1, pan=0.3)  # filtrado: sin zumbido áspero
fx.add(fx.click(1800), T['factura'] + 1.0, 0.5)
# e-ink: refresco (chasquido doble seco)
fx.add(fx.click(3200), T['stock'] + 0.33, 0.6, pan=0.4)
fx.add(fx.click(2600), T['stock'] + 0.4, 0.4, pan=0.4)
# mensaje enviado
fx.add(fx.swish(0.3), T['cliente'] + 0.1, 0.4)
fx.add(fx.ding(2637), T['cliente'] + 0.35, 0.2)
# impresora de rótulos
d = 0.8
tt = Mezcla.t(d)
fx.add(Mezcla.bp(fx.ruido(d), 2600, 3) * Mezcla.env(d, 0.02, 0.2, 0.8) * 0.25, T['envio'] - 0.05, pan=-0.3)
fx.add(fx.click(1500), T['envio'] + 0.8, 0.5)
# cortes: swish suave y sub en los cambios grandes
for c in CORTES:
    fx.add(fx.swish(0.25), c - 0.12, 0.18)
fx.add(fx.sub(41, 1.6), T['nadie'], 0.5)
# paso del tiempo: tictac que se acelera durante el amanecer
for a in fx.tictac(T['amanecer'], T['nueve'], 0.35, 0.06):
    fx.add(fx.click(4200, q=6, dec=0.004), a, 0.12)
fx.add(fx.barrido(1.2, 700), T['nueve'] - 1.0, 0.3)

# música: pulso nocturno en re menor (pad + bajo + clics), se vacía en «nadie», abre en mayor al amanecer
b = 60 / 96
pad_n = Mezcla.pad([nota(50), nota(57), nota(62), nota(65)], T['nadie'] + 0.6, 0.25)
mu.add(pad_n * Mezcla.env(len(pad_n) / SR, 1.0, 0.8, 1.0) * 0.22, 0.0)
tb = 2.0
k = 0
while tb < T['nadie']:
    mu.add(Mezcla.seno(nota(38), 0.35) * Mezcla.env(0.35, 0.005, 0.3) * 0.35, tb)
    mu.add(fx.click(5200, q=5, dec=0.003), tb + b / 2, 0.12)
    if k % 2 == 1:
        mu.add(Mezcla.seno(nota([69, 72, 74, 72][k // 2 % 4]), 0.4) * Mezcla.env(0.4, 0.005, 0.35) * 0.08, tb + b / 4, pan=0.3)
    tb += b
    k += 1
pad_d = Mezcla.pad([nota(50), nota(57), nota(62), nota(66), nota(69)], DUR - T['amanecer'], 0.4)
mu.add(pad_d * Mezcla.env(len(pad_d) / SR, 2.5, 1.0, 1.0) * 0.2, T['amanecer'])
tb = T['nueve']
k = 0
while tb < DUR - 0.8:
    mu.add(Mezcla.seno(nota(38), 0.4) * Mezcla.env(0.4, 0.005, 0.35) * 0.3, tb)
    mu.add(Mezcla.seno(nota([74, 78, 81, 78][k % 4]), 0.5) * Mezcla.env(0.5, 0.005, 0.45) * 0.07, tb + b / 2, pan=-0.3)
    tb += b
    k += 1
mu.add(fx.campana((nota(74), nota(78), nota(81), nota(86)), 0.06), T['cierre'] + 0.1, 0.35)

# ducking de la música bajo la voz
duck = np.ones(fx.n)
for a, d in VOZ:
    duck[int(max(0, a - 0.1) * SR):int(min(DUR, a + d + 0.15) * SR)] = 0.5
kk = int(0.12 * SR)
duck = np.convolve(duck, np.ones(kk) / kk, mode='same')
out = Mezcla(DUR)
out.L = fx.L + mu.L * duck
out.R = fx.R + mu.R * duck
print(out.guardar(os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'estudio', 'madrugada', 'sonido.wav'), dbfs=-20))
