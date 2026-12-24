"""
Calzado de trabajo modelado con campos de distancia (sin Blender): borcego, zapatilla, zueco. Largo ≈ 3 (30 cm), talón en x=0, punta en x=3,
suela en z=0, pie derecho. Deja mallas en public/estudio/zapatos/mallas/*.npz para scripts/estudio/zapatos.py.

  python3 scripts/estudio/calzado.py [paso]
"""
import os
import sys

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

SAL = os.path.join(os.path.dirname(__file__), '../../public/estudio/zapatos/mallas')
PASO = float(sys.argv[1]) if len(sys.argv) > 1 else 0.014
LIM = ((-0.16, 3.2), (-0.78, 0.78), (-0.03, 2.35))


def curva(*pts):
    x, y = zip(*pts)
    f = PchipInterpolator(x, y)
    return lambda v: f(np.clip(v, x[0], x[-1]))


def paso(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


class Campo:
    def __init__(self):
        ejes = [np.arange(a, b, PASO, dtype=np.float32) for a, b in LIM]
        self.x, self.y, self.z = np.meshgrid(*ejes, indexing='ij', sparse=True)
        self.o = np.array([e[0] for e in ejes])

    def dist(self, F):
        """F implícita → distancia con signo."""
        d = np.where(F < 0, -edt(F < 0), edt(F >= 0)).astype(np.float32) * PASO
        d += np.where(F < 0, 0.5, -0.5) * PASO
        return gaussian_filter(d, 0.017 / PASO)

    def malla(self, F, suave=0.6):
        v, f, n, _ = marching_cubes(gaussian_filter(F, suave), 0)
        return v * PASO + self.o, f[:, ::-1]


C = Campo()
# planta del pie (derecho): eje y medio ancho a lo largo de x
eje = curva((-0.1, -0.02), (0.5, 0.0), (1.2, 0.03), (2.0, 0.02), (2.6, 0.07), (3.1, 0.12))


def ancho(x, talon=0.40, cintura=0.385, bola=0.545, punta=0.47, x0=0.0, x1=2.98):
    w = curva((0, talon), (0.4, talon + 0.01), (1.1, cintura), (2.05, bola), (2.55, punta + 0.03), (3.0, punta))(x)
    a = np.sqrt(np.clip(1 - np.clip((x0 + 0.42 - x) / 0.42, 0, 1) ** 2.2, 0, 1))
    b = np.sqrt(np.clip(1 - np.clip((x - (x1 - 0.62)) / 0.62, 0, 1) ** 2.4, 0, 1))
    return np.where(a * b > 0.02, w * a * b, 1e-6)


def planta(borde, **k):
    """Distancia a la planta (en el plano xy), agrandada `borde`."""
    x, y = C.x[..., 0], C.y[..., 0]
    F = np.abs(y - eje(x)) / ancho(x, **k) - 1
    F = np.broadcast_to(F, (C.x.shape[0], C.y.shape[1])).astype(np.float32)
    dentro = F < 0
    d = (edt(~dentro) - edt(dentro)) * PASO
    return (gaussian_filter(d, 0.05 / PASO) - borde)[..., None]


def horma(alto, p=2.35, base=0.0, **k):
    """Capellada: sección de superelipse, con la altura `alto(x)` sobre z=base."""
    w = ancho(C.x, **k)
    h = np.maximum(alto(C.x), 0.02)
    zz = np.maximum(C.z - base, 0) / h
    return C.dist(((np.abs(C.y - eje(C.x)) / w) ** p + zz ** p) ** (1 / p) - 1)


def suela(perfil_bajo, alto, borde, taco=None, dibujo=0.0, canal=(), **k):
    d = planta(borde, **k)
    z = C.z
    F = np.maximum(d, np.maximum(z - alto, perfil_bajo(C.x) - z))
    F = F + 0.018 * paso(np.abs(z - alto), 0.03, 0.0)                         # canto redondeado
    for zc, prof, an in canal:
        F = F + prof * np.exp(-((z - zc) / an) ** 2) * (d > -0.08)
    if dibujo:                                                               # tacos: muescas en el borde y por debajo
        th = np.abs(((C.x * 5.2) % 1) - 0.5)
        F = F + dibujo * paso(th, 0.36, 0.30) * paso(z, 0.15, 0.11) * paso(d, -0.22, -0.16)
    return F


def pegar(mallas, nombre, **attr):
    np.savez_compressed(f'{SAL}/{nombre}.npz', **{f'{k}_{q}': a.astype(np.float32 if q != 'f' else np.int32) for k, m in mallas.items() for q, a in zip(('v', 'f', 'm'), m)})
    print(nombre, {k: len(m[0]) for k, m in mallas.items()}, flush=True)


class Superficie:
    """Consulta de la superficie del corte: dado (x, ángulo) o (x, z, lado) devuelve el punto exterior."""
    def __init__(self, F):
        self.F = F

    def val(self, p):
        q = (np.asarray(p, float).T - C.o[:, None]) / PASO
        return map_coordinates(self.F, q, order=1, mode='nearest')

    def rayo(self, o, d, L=1.6, afuera=0.0):
        """Desde o hacia adentro (−d): primer punto donde F = afuera, empezando de lejos."""
        o, d = np.atleast_2d(o).astype(float), np.asarray(d, float)
        d = d / np.linalg.norm(d)
        s = np.arange(L, 0, -PASO * 0.5)
        r = []
        for p in o:
            v = self.val(p + s[:, None] * d)
            i = np.argmax(v < afuera)
            r.append(p + s[i] * d if v[i] < afuera else p)
        return np.array(r)

    def normal(self, p):
        e = 0.03
        g = np.stack([self.val(p + e * np.eye(3)[i]) - self.val(p - e * np.eye(3)[i]) for i in range(3)], 1)
        return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)


def poli_dist(px, pz, pts):
    """Distancia con signo (lado) de (px, pz) a una polilínea abierta; negativa a la izquierda del recorrido."""
    pts = np.array(pts, float)
    best = np.full(np.broadcast(px, pz).shape, 1e9, np.float32)
    sg = np.ones_like(best)
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]):
        dx, dz = bx - ax, bz - az
        t = np.clip(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1)
        d = np.hypot(px - ax - t * dx, pz - az - t * dz)
        cr = np.sign(dx * (pz - az) - dz * (px - ax))
        m = d < best
        best, sg = np.where(m, d, best), np.where(m, -cr, sg)
    return best * sg


def suavizar(pts, n=60):
    pts = np.array(pts, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    q = np.linspace(0, s[-1], n)
    from scipy.interpolate import CubicSpline
    return np.stack([CubicSpline(s, pts[:, i])(q) for i in range(pts.shape[1])], 1)


def puntadas(sup, linea, corre, lado, z0=0.0, cada=0.052):
    """Costura: tramos cortos sobre la superficie, siguiendo una línea de la vista lateral corrida `corre`."""
    l = suavizar(linea, 400)
    t = np.gradient(l, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    l = l + corre * np.stack([-t[:, 1], t[:, 0]], 1)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(l, axis=0), axis=1))]
    r = []
    for a in np.arange(0.02, s[-1] - cada, cada):
        q = [np.array([np.interp(a + k, s, l[:, 0]), eje(np.interp(a + k, s, l[:, 0])), np.interp(a + k, s, l[:, 1])]) for k in (0, cada * 0.66)]
        p = sup.rayo(np.array(q), (0, lado, 0), L=0.75)
        if np.linalg.norm(p[0] - p[1]) < cada * 2.5 and abs(p[0][1] - q[0][1]) > 0.05:
            r.append(np.r_[p[0], p[1]])
    return r


def cordones(sup, xs, gap, tira=0.0):
    """Ojales y cordón en cruz, apoyado sobre la lengüeta. Devuelve ojales (p, n) y recorridos."""
    arr = {}
    for s in (-1, 1):
        o = np.array([[x, eje(x) + s * gap, z] for x, z in xs])
        n0 = np.array([0.55, s * 0.35, 1.0])
        arr[s] = np.array([sup.rayo(q[None], n0, L=1.0)[0] for q in o])
    nor = {s: sup.normal(arr[s]) for s in arr}
    cam = []
    n = len(xs)
    def tramo(a, na, b, nb, alza):
        k = np.linspace(0, 1, 9)[:, None]
        m = a * (1 - k) + b * k
        nn = na * (1 - k) + nb * k
        nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        r = []
        for q, v in zip(m, nn):                                              # sigue la panza del empeine
            p = sup.rayo((q - v * 0.25)[None], v, L=0.6)[0]
            r.append(p + v * alza)
        r = np.array(r)
        r[0], r[-1] = a - na * 0.012, b - nb * 0.012
        r[1] = r[1] + na * 0.012
        return r
    cam.append(tramo(arr[-1][0], nor[-1][0], arr[1][0], nor[1][0], 0.035))
    for i in range(n - 1):
        cam.append(tramo(arr[-1][i], nor[-1][i], arr[1][i + 1], nor[1][i + 1], 0.030))
        cam.append(tramo(arr[1][i], nor[1][i], arr[-1][i + 1], nor[-1][i + 1], 0.062))
    ojos = [np.r_[arr[s][i], nor[s][i]] for s in arr for i in range(n)]
    ult = (arr[-1][-1] + arr[1][-1]) / 2
    return np.array(ojos), cam, np.r_[ult, (nor[-1][-1] + nor[1][-1]) / 2]


def borcego():
    x, y, z = C.x, C.y, C.z
    alto = curva((0, 1.0), (0.9, 1.35), (1.35, 1.36), (1.75, 1.02), (2.2, 0.83), (2.6, 0.74), (2.85, 0.60), (3.0, 0.34))
    kw = dict(talon=0.41, cintura=0.40, bola=0.55, punta=0.47)
    vamp = horma(alto, 2.5, base=0.26, **kw)
    # caña: columna elíptica que se inclina apenas hacia atrás
    cx = 0.625 - 0.05 * (z - 1.2)
    rx, ry = curva((0.4, 0.60), (1.1, 0.585), (1.6, 0.56), (2.3, 0.62))(z), curva((0.4, 0.40), (1.1, 0.375), (1.6, 0.40), (2.3, 0.47))(z)
    cana = C.dist(((np.abs(x - cx) / rx) ** 2.15 + (np.abs(y - 0.005) / ry) ** 2.15) ** (1 / 2.15) - 1)
    cana = np.maximum(cana, 0.30 - z)
    U = smin(vamp, cana, 0.26)
    # arrugas de uso en el quiebre del empeine
    ar = sum(a * np.exp(-((x - c - 0.12 * (np.abs(y) / 0.5) ** 2 - 0.04 * np.sin(y * 9 + c * 7)) / 0.034) ** 2) for a, c in ((0.020, 1.83), (0.026, 1.95), (0.018, 2.08), (0.012, 1.72)))
    U = U + ar * paso(z, 0.55, 0.85)
    U = U + 0.010 * np.sin(z * 11 + 1.5 * np.sin(x * 5)) * paso(z, 1.2, 1.5) * paso(x, 0.5, 0.1)      # caña vencida
    liso = Superficie(U)
    # paneles cosidos (más cuero): caña con ojales, contrafuerte, puntera
    frente = [(1.62, 0.30), (1.70, 0.62), (1.77, 0.93), (1.72, 1.13), (1.50, 1.38), (1.33, 1.62), (1.24, 1.9), (1.2, 2.4)]
    talonera = [(1.06, 0.2), (0.96, 0.62), (0.72, 0.9), (0.3, 1.02), (-0.2, 1.06)]
    dc = poli_dist(x, z, frente)
    dy = np.abs(y - eje(x))
    abre = 0.105 + 0.035 * paso(z, 1.2, 2.0)                                  # luz entre las dos cañas (se ve la lengüeta)
    m_cana = paso(-dc, -0.004, 0.012) * paso(dy, abre, abre + 0.016)
    m_tal = paso(-poli_dist(x, z, talonera), -0.004, 0.012)
    dp = x - (2.42 - 0.35 * (dy / 0.5) ** 2)
    m_pun = paso(dp, -0.004, 0.012)
    G = U - 0.034 * m_cana - 0.030 * m_tal - 0.030 * m_pun
    collar = 2.06 + 0.10 * paso(x, 0.5, 1.2) - 0.03 * paso(np.abs(x - 0.55), 0.3, 0)
    corte = z - collar - 0.12 * paso(dy, abre + 0.02, abre - 0.02) * (x > 0.7)  # la lengüeta asoma
    hueco = U + 0.055
    G = np.maximum(G, corte)
    G = np.maximum(G, -np.maximum(hueco, 0.42 - z))
    G = np.maximum(G, 0.24 - z)
    v, f = C.malla(G)
    # máscaras por vértice: 0 capellada, 1 lengüeta, 2 forro
    yy = np.abs(v[:, 1] - eje(v[:, 0]))
    qs = Superficie(U + 0.028)
    dentro = qs.val(v) < 0
    leng = (yy < 0.105 + 0.035 * paso(v[:, 2], 1.2, 2.0) + 0.004) & (poli_dist(v[:, 0], v[:, 2], frente) < 0.02) & (v[:, 0] > 0.7) & ~dentro
    masc = np.where(dentro, 2, np.where(leng, 1, 0))
    out = Superficie(G)
    cost = []
    for s in (-1, 1):
        cost += puntadas(out, frente[1:-1], 0.045, s) + puntadas(out, frente[1:-1], 0.085, s)
        cost += puntadas(out, talonera[1:], 0.045, s) + puntadas(out, talonera[1:], 0.085, s)
    for k in (0.045, 0.085):                                                  # puntera, por arriba
        ang = np.linspace(-1.25, 1.25, 27)
        for a0, a1 in zip(ang[:-1], ang[1:]):
            a1 = a0 + (a1 - a0) * 0.62
            seg = []
            for a in (a0, a1):
                d = np.array([0, np.sin(a), np.cos(a)])
                yv = 0.5 * np.sin(a)
                xx = 2.42 - 0.35 * (abs(yv) / 0.5) ** 2 + k
                seg.append(out.rayo(np.array([[xx, eje(xx), 0.45]]), d, L=1.0)[0])
            cost.append(np.r_[seg[0], seg[1]])
    xs = [(1.55, 0.95), (1.42, 1.10), (1.28, 1.28), (1.15, 1.48), (1.08, 1.68), (1.04, 1.88)]
    ojos, cam, nudo = cordones(out, xs, 0.185)
    bajo = lambda q: 0.12 * paso(q, 0.98, 1.02) * paso(q, 1.42, 1.36) + 0.10 * paso(q, 2.5, 3.1)
    S = suela(bajo, 0.33, 0.055, dibujo=0.07, canal=((0.225, 0.02, 0.012),), **kw)
    vira = suela(lambda q: 0.32 + 0 * q, 0.385, 0.075, **kw)
    np.savez(f'{SAL}/borcego_det.npz', costura=np.array(cost), ojal=ojos, nudo=nudo, **{f'cordon{i}': c for i, c in enumerate(cam)})
    # puntadas de la vira
    pegar({'corte': (v, f, masc), 'suela': C.malla(S), 'vira': C.malla(vira)}, 'borcego')


def zapatilla():
    x, y, z = C.x, C.y, C.z
    alto = curva((0, 0.80), (0.5, 1.0), (1.0, 1.05), (1.35, 1.0), (1.8, 0.78), (2.3, 0.53), (2.65, 0.42), (2.85, 0.35), (3.0, 0.2))
    kw = dict(talon=0.385, cintura=0.37, bola=0.52, punta=0.41)
    U = horma(alto, 2.3, base=0.2, **kw)
    ar = sum(a * np.exp(-((x - c - 0.10 * (np.abs(y) / 0.5) ** 2 - 0.03 * np.sin(y * 11 + c * 7)) / 0.03) ** 2) for a, c in ((0.018, 1.98), (0.022, 2.1), (0.012, 1.88)))
    U = U + ar * paso(z, 0.38, 0.6)
    frente = [(2.02, 0.22), (2.04, 0.42), (2.05, 0.62), (1.98, 0.78), (1.7, 0.98), (1.4, 1.2), (1.25, 1.4)]
    tira_t = [(0.36, 0.1), (0.33, 0.5), (0.30, 0.9), (0.28, 1.3)]
    dc, dy = poli_dist(x, z, frente), np.abs(y - eje(x))
    abre = 0.10 + 0.03 * paso(z, 0.7, 1.1)
    m_c = paso(-dc, -0.004, 0.012) * paso(dy, abre, abre + 0.014)
    ojalera = paso(np.abs(dy - abre - 0.10), 0.085, 0.075) * (dc < 0) * paso(x, 1.0, 1.05)
    m_t = paso(-poli_dist(x, z, tira_t) * -1, 0.004, -0.012)
    G = U - 0.020 * m_c - 0.014 * ojalera - 0.016 * (1 - m_t)
    # puntera de goma
    dp = x - (2.60 - 0.42 * (dy / 0.5) ** 2)
    m_p = paso(dp, -0.004, 0.014)
    G = G - 0.034 * m_p
    collar = curva((0, 1.02), (0.25, 0.98), (0.7, 0.84), (1.05, 0.95), (1.25, 1.2), (1.5, 1.5))(x)
    corte = z - collar - 0.16 * paso(dy, abre + 0.03, abre - 0.02) * (x > 0.9)
    G = np.maximum(G, corte)
    G = np.maximum(G, -np.maximum(U + 0.05, 0.3 - z))
    v, f = C.malla(np.maximum(G, 0.18 - z))
    yy = np.abs(v[:, 1] - eje(v[:, 0]))
    dentro = Superficie(U + 0.026).val(v) < 0
    dcv = poli_dist(v[:, 0], v[:, 2], frente)
    leng = (yy < 0.10 + 0.03 * paso(v[:, 2], 0.7, 1.1) + 0.004) & (dcv < 0.02) & (v[:, 0] > 0.8) & ~dentro
    gom = (v[:, 0] - (2.60 - 0.42 * (yy / 0.5) ** 2) > 0.0) & ~dentro
    masc = np.where(dentro, 2, np.where(gom, 3, np.where(leng, 1, 0)))
    out = Superficie(G)
    cost = []
    for s in (-1, 1):
        cost += puntadas(out, frente[1:-1], 0.035, s, cada=0.045) + puntadas(out, frente[1:-1], 0.065, s, cada=0.045)
        cost += puntadas(out, [(p[0] + 0.035, p[1]) for p in tira_t[1:3]], 0.0, s, cada=0.045)
        cost += puntadas(out, [(0.1, 0.94), (0.4, 0.88), (0.7, 0.785), (0.95, 0.85), (1.12, 0.98)], 0, s, cada=0.045)
    xs = [(1.82, 0.50), (1.70, 0.58), (1.58, 0.66), (1.46, 0.74), (1.34, 0.82), (1.22, 0.90)]
    ojos, cam, nudo = cordones(out, xs, 0.19)
    np.savez(f'{SAL}/zapatilla_det.npz', costura=np.array(cost), ojal=ojos, nudo=nudo, **{f'cordon{i}': c for i, c in enumerate(cam)})
    sube = curva((0, 0.33), (0.6, 0.29), (1.6, 0.28), (2.4, 0.31), (2.75, 0.37), (3.1, 0.40))
    bajo = lambda q: 0.09 * paso(q, 2.5, 3.1)
    S = suela(bajo, sube(C.x), 0.045, canal=((0.055, 0.012, 0.012),), **kw)
    tira = np.maximum(np.abs(planta(0.047, **kw)) - 0.012, np.abs(C.z - sube(C.x) + 0.075) - 0.016)
    # nervaduras de la puntera de la suela
    S = S + 0.010 * paso(np.abs(((C.y * 14) % 1) - 0.5), 0.32, 0.22) * paso(C.x, 2.68, 2.74) * paso(np.abs(C.z - 0.2), 0.09, 0.07)
    pegar({'corte': (v, f, masc), 'suela': C.malla(S), 'tira': C.malla(tira, 0.4)}, 'zapatilla')


def zueco():
    x, y, z = C.x, C.y, C.z
    alto = curva((0, 0.62), (0.6, 0.70), (1.05, 0.82), (1.4, 0.92), (1.75, 0.90), (2.2, 0.75), (2.6, 0.62), (2.85, 0.50), (3.0, 0.26))
    kw = dict(talon=0.42, cintura=0.42, bola=0.55, punta=0.47)
    U = horma(alto, 2.6, base=0.36, **kw)
    U = U + 0.010 * np.exp(-((x - 1.95 - 0.1 * (y / 0.5) ** 2) / 0.05) ** 2) * paso(z, 0.7, 0.95) + 0.008 * np.exp(-((x - 2.08 - 0.1 * (y / 0.5) ** 2) / 0.04) ** 2) * paso(z, 0.7, 0.95)
    collar = curva((0, 0.96), (0.3, 0.92), (0.75, 0.84), (1.05, 0.95), (1.25, 1.2), (1.42, 1.5))(x)
    dy = np.abs(y - eje(x))
    borde = np.abs(z - collar)
    arco = x - (2.38 - 1.5 * (dy / 0.5) ** 3)
    U = U + 0.022 * np.exp(-(arco / 0.022) ** 2) * paso(z, 0.5, 0.56) - 0.012 * paso(arco, -0.02, 0.05) * paso(z, 0.5, 0.56)
    G = U - 0.022 * paso(borde, 0.075, 0.055)                                  # ribete acolchado en la boca
    G = np.maximum(G, z - collar)
    G = np.maximum(G, -np.maximum(U + 0.075, 0.5 - z))
    v, f = C.malla(np.maximum(G, 0.33 - z), 0.9)
    dentro = Superficie(U + 0.04).val(v) < 0
    masc = np.where(dentro, 2, np.where(np.abs(v[:, 2] - curva((0, 0.96), (0.3, 0.92), (0.75, 0.84), (1.05, 0.95), (1.25, 1.2), (1.42, 1.5))(v[:, 0])) < 0.062, 1, 0))
    out = Superficie(G)
    cost = []
    lc = [(0.05, 0.86), (0.3, 0.82), (0.75, 0.74), (1.02, 0.83), (1.2, 1.02), (1.32, 1.18)]
    for s in (-1, 1):
        cost += puntadas(out, lc, 0.0, s, cada=0.05)
    for k in (-0.05, 0.05):                                                   # doble costura a los lados del arco
        yv = np.linspace(-0.44, 0.44, 64)
        P = np.array([[2.38 - 1.5 * (abs(q) / 0.5) ** 3 + k, eje(2.1) + q, 0.4] for q in yv])
        P = P[P[:, 0] > 1.55]
        T = out.rayo(P, (0, 0, 1.0), L=0.9)
        largo = np.r_[0, np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))]
        for a in np.arange(0.02, largo[-1] - 0.05, 0.05):
            cost.append(np.r_[[np.interp(a, largo, T[:, i]) for i in range(3)], [np.interp(a + 0.033, largo, T[:, i]) for i in range(3)]])
    bajo = lambda q: 0.15 * paso(q, 0.95, 1.12) * paso(q, 1.75, 1.45) + 0.13 * paso(q, 2.35, 3.1)
    S = suela(bajo, 0.42 - 0.04 * paso(C.x, 0.8, 2.0), 0.05, canal=((0.30, 0.016, 0.014),), **kw)
    np.savez(f'{SAL}/zueco_det.npz', costura=np.array(cost))
    # remaches del costado
    pegar({'corte': (v, f, masc), 'suela': C.malla(S)}, 'zueco')


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for f in (borcego, zapatilla, zueco):
        f()
