"""Tiempos de «A horario»: planos, textos del cartel y estado de cada paleta. Lo usan la escena 3D y el sonido."""
import random

FPS = 24
DUR = 21.5
FILAS, COLS = 6, 9
CLIC_RELOJ = 11.9
PL = {'macro': (0.0, 1.6), 'filas': (1.6, 4.5), 'nave': (4.5, 7.1), 'ola': (7.1, 10.7), 'reloj': (10.7, 13.0), 'tren': (13.0, DUR)}
A, C, V = 'ambar', 'crema', 'lila'
# (cuándo empieza a girar, demora por columna, demora por fila, [(fila, texto, color)])
PANTALLAS = [
    (0.05, 0.05, 0.0, [(1, 'DEMORADO', A)]),
    (1.55, 0.03, 0.0, [(1, 'DEMORADO', A), (2, 'CANCELADO', A)]),
    (3.0, 0.03, 0.0, [(1, 'DEMORADO', A), (2, 'CANCELADO', A), (3, 'NO VINO', A)]),
    (4.45, 0.03, 0.07, [(1, '¿ASÍ ESTÁ', C), (2, 'TU AGENDA', C), (3, 'DE HOY?', C)]),
    (6.95, 0.05, 0.05, [(1, 'UN', C), (2, 'SISTEMA', C), (3, 'A MEDIDA', V)]),
    (8.45, 0.06, 0.0, [(1, 'TUS', C), (2, 'CLIENTES', C), (3, 'RESERVAN', V), (4, 'SOLOS', V)]),
    (13.1, 0.04, 0.09, [(0, 'A HORARIO', V), (1, 'A HORARIO', V), (2, 'A HORARIO', V), (3, 'A HORARIO', V), (4, 'A HORARIO', V), (5, 'A HORARIO', V)]),
    (16.5, 0.03, 0.05, [(1, 'TU', C), (2, 'NEGOCIO', C), (3, 'A HORARIO', V)]),
]
AZAR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
DT = 0.085          # un giro rápido
DT_FIN = 0.16       # el último cae con peso


def _linea(txt):
    return txt.ljust(COLS)[:COLS]


def _objetivo(i, r, c):
    if i < 0:
        return (' ', C)
    for fila, txt, col in PANTALLAS[i][3]:
        if fila == r:
            return (_linea(txt)[c], col)
    return (' ', C)


def _pasos(r, c):
    """Lista de giros de la celda: (inicio, duración, de, a)."""
    out = []
    rng = random.Random(r * 100 + c)
    for i, (t0, dc, dr, _) in enumerate(PANTALLAS):
        de, a = _objetivo(i - 1, r, c), _objetivo(i, r, c)
        if de == a:
            continue
        s = t0 + c * dc + r * dr + rng.uniform(0, 0.04)
        n = 3 + rng.randrange(4)
        cad = [de] + [(rng.choice(AZAR), a[1] if a[0] != ' ' else de[1]) for _ in range(n)] + [a]
        for k in range(len(cad) - 1):
            d = DT if k < len(cad) - 2 else DT_FIN
            out.append((s, d, cad[k], cad[k + 1]))
            s += d
    return out


PASOS = {(r, c): _pasos(r, c) for r in range(FILAS) for c in range(COLS)}


def estado(r, c, t):
    """(letra actual, letra siguiente, avance 0..1 de la paleta que cae)."""
    act = (' ', C)
    for s, d, de, a in PASOS[(r, c)]:
        if t < s:
            return act, act, 0.0
        if t < s + d:
            u = (t - s) / d
            return de, a, u * u * (1.6 - 0.6 * u)      # cae por gravedad
        act = a
    return act, act, 0.0


if __name__ == '__main__':
    for t in (1.4, 2.8, 4.4, 6.5, 8.3, 10.5, 15.5, 18.5):
        print(t, [''.join(estado(r, c, t)[0][0] for c in range(COLS)) for r in range(FILAS)])
