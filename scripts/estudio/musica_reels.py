"""Qué música lleva cada Reel de las 12:00 y dónde cambia. Un estilo por video, nunca el mismo dos días seguidos.

  python3 scripts/estudio/musica_reels.py 2027-01-10 VIDEO.mp4 SALIDA.mp4     (VIDEO: el render o queue/DIA/reel.mp4; la imagen no se toca)

Cada fila: (public/estudio/<x>, carpeta de voz, voces id@segundo, estilo, partes, frenos). Las partes y los frenos salen de los tiempos
del video: la música sube cuando llega la solución o el giro y se calla justo antes del remate.
"""
import subprocess
import sys

import mezclar as M
from itera3d.musica import guardar, musica

REELS = {
    '2026-12-26': ('migracion', 'migracion', 'v1@.3 v2@6.5 v3@11.5 v4@16.3 v5@22.65', 'jazz', [(0, 1), (6.4, 2), (21.4, 1)], [17.3]),
    '2026-12-27': ('pagar', 'pagar', 'p1@.15 p2@3.7 p3@5.95 p4@11.1 p5@15.6 p6@18.7', 'funk', [(0, 2), (18.6, 3)], [10.0, 15.4]),
    '2026-12-28': ('cuarta', 'cuarta2', 'k1@.2 k2@7.9 k3@13.55 k4@18.2', 'latino', [(0, 2), (7.9, 3)], [7.45]),
    '2026-12-29': ('bruno', 'bruno', 'b1@.2 b2@10.15 b3@15.25 b4@23.35', 'acustico', [(0, 2), (15.25, 3)], [14.75]),
    '2026-12-30': ('obra', 'obra', 'o1@.4 o2@5.8 o3@9.7 o4@15.8 o5@22 o6@25.3', 'curioso', [(0, 2), (5.8, 1), (9.7, 2), (15.8, 3)], [15.2]),
    '2026-12-31': ('ultima', 'ultima', 'u1@.35 u2@1.8 u3@10.4 u4@14.9 u5@18.9', 'emotivo', [(0, 1), (2.7, 2), (18.55, 3)], [12.6]),
    '2027-01-01': ('novedades', 'novedades', 'n1@.3 n2@4.15 n3@7.25 n4@11 n5@14.6 n6@19', 'tech', [(0, 2), (11, 3)], [18.55]),
    '2027-01-02': ('carrito', 'carrito', 'c1@.5 c2@3.2 c3@7.2 c4@13.7 c5@18.1', 'jazz', [(0, 1), (3.2, 2), (18.1, 3)], [17.5]),
    '2027-01-03': ('pagina', 'pagina', 'g1@.2 g2@3 g3@5.15 g4@12.35 g5@20.2 g6@23.45', 'lofi', [(0, 1), (5.15, 2), (12.35, 3)], [11.9]),
    '2027-01-04': ('ticket', 'ticket', 'k1@.25 k2@4.85 k3@8.6 k4@16.5 k5@19.5 ../ticket2/k6@23 ../ticket2/k7@28.1', 'acustico', [(0, 1), (8.6, 2), (16.5, 1), (22.8, 3)], []),
    '2027-01-05': ('parada', 'parada', 't1@.15 t2@5.1 t3@8.2 ../parada2/t4@14.4 t5@20.35 t6@24.1 t7@27.85', 'funk', [(0, 1), (8.15, 2), (20.25, 1), (24, 3)], [20.0]),
    '2027-01-06': ('zapatos', 'zapatos', 'z1@.35 z2@4.3 z3@6.95 z4@9.95 z5@13.6 z6@18.8 z7@24.2', 'emotivo', [(0, 1), (4, 2), (18.5, 3)], []),
    '2027-01-07': ('direccion2', 'direccion2', 'd1@.15 d2@3.4 d3@6.75 d4@12.3 d5@17.5 d6@21.5', 'curioso', [(0, 2), (3.25, 1), (12.2, 2), (21.3, 3)], [17.4]),
    '2027-01-08': ('diccionario', 'diccionario', 'd1@.15 d2@4.7 d3@5.25 d4@11.7 d5@17.2 d6@21.2 ../diccionario2/d7@23.95', 'jazz', [(0, 1), (5.25, 2), (11.7, 3)], [4.5, 11.2]),
    '2027-01-09': ('mesa', '.', 'mesa/m1@.12 mesa/m2@4.5 mesa/m3@8 mesa2/p1@11.55 mesa2/p2@15.35', 'fanfarria', [(0, 3), (11.45, 1)], [10.25]),
    '2027-01-10': ('pesado', 'pesado', 'g1@.12 g2@2 g3@5.27 g4@10.45 g5@12.8 g6@18.05', 'beat', [(0, 2), (12.72, 3)], [10.42]),
    '2027-01-11': ('planilla', 'planilla', 'x1@.15 x2@1.1 x3@6.1 x4@8.95 x5@12.6 x6@15.85 x7@19.2', 'lofi', [(0, 2), (6, 1), (8.85, 3), (19.1, 1), (22.95, 3)], [19.0]),
    '2027-01-12': ('cuaderno', 'cuaderno', 'c1@.35 c2@2.6 c3@8.6 c4@12.7 c5@15.3', 'acustico', [(0, 1), (2.55, 2), (17.9, 3)], [17.8]),
    '2027-01-13': ('raul', 'raul', 'a1@.25 a2@3.95 a3@8.2 a4@12.6 a5@17.4 a6@21.95', 'funk', [(0, 2), (3.8, 1), (12.55, 3), (21.8, 1), (25, 3)], [11.5, 21.7]),
    '2027-01-14': ('cemento', 'cemento', 'b1@.3 b2@1.95 b3@5 b4@8 b5@11.5 b6@17.5', 'tech', [(0, 1), (1.95, 2), (4.95, 1), (7.95, 3), (17.35, 2)], [4.85]),
    '2027-01-15': ('inmobiliaria', 'inmobiliaria', 'i1@.15 i2@3.8 i3@8.8 i4@14.05 i5@18.3 i6@21.75 i7@25.7', 'latino', [(0, 1), (3.8, 2), (14, 3), (21.7, 1), (25.6, 3)], []),
    '2027-01-16': ('zappos', 'zappos', 'h1@.12 h2@3.05 h3@10.15 h4@16.7 h5@23.4 h6@28.3', 'beat', [(0, 1), (3.05, 2), (16.7, 1), (23.4, 3), (28.3, 2)], [2.7, 23.1]),
    '2027-01-18': ('cajon', 'cajon/aj', 'c1@0.1 c2@3.05 c3@10.75 c4@15.95 c5@20.2 c6@22.15 c7@25.7', 'funk', [(0, 1), (2.95, 2), (20.15, 1), (29.9, 3)], [14.15, 21.5]),
    '2027-01-19': ('turno', 'turno/aj', 't1@0.1 t2@3.95 t3@7.85 t4@10.25 t5@15.1 t6@22.7', 'curioso', [(0, 1), (3.9, 2), (15.05, 3), (22.5, 1)], [14.35]),
    '2027-01-20': ('hotel', 'hotel/aj', 'h1@0.1 h2@3.2 h3@7.15 h4@10.15 h5@11.45 h6@16.15 h7@19.2', 'jazz', [(0, 1), (3.15, 2), (11.5, 3)], [9.3]),
    '2027-01-24': ('tinta', 'tinta/aj', 't1@0.1 t2@3.0 t3@8.1 t4@9.0 t5@15.85', 'tech', [(0, 1), (8.3, 3)], [8.1]),
    '2027-01-28': ('traje', 'traje/aj', 't1@0.12 t2@2.8 t3@4.6 t4@10.45 t5@13.65 t6@15.9', 'jazz', [(0, 2), (4.6, 1), (10.4, 2), (18.8, 3)], [7.4]),
    '2027-02-10': ('carta', 'carta/aj', 'c1@0.1 c2@2.1 c3@4.65 c4@6.9 c5@11.55 c6@17.25', 'latino', [(0, 1), (6.85, 2), (11.5, 3)], [6.7]),
    '2027-01-17': ('qr', 'qr/aj', 'q1@0.15 q2@1.95 q3@4.3 q4@7.75 q5@11.65 q6@15.6 q7@22.3', 'beat', [(0, 1), (4.25, 2), (15.6, 3)], [11.5, 22.1]),
    '2027-01-21': ('preguntas', 'preguntas/aj', 'c1@0.1 c2@6.8 c3@11.0 c4@14.45 c5@18.0 c6@21.85 c7@24.1', 'jazz', [(0, 1), (6.75, 2), (24.0, 3)], [6.6, 23.8]),
    '2027-01-22': ('presupuesto', 'presupuesto/aj', 'p1@0.1 p2@2.5 p3@3.75 p4@6.65 p5@10.95 p6@17.0 p7@22.2', 'funk', [(0, 2), (10.9, 1), (16.95, 3)], [10.75]),
    '2027-01-23': ('torre', 'torre/aj', 'o1@0.15 o2@2.4 o3@5.45 o4@10.65 o5@13.0 o6@15.05 o7@20.9', 'tech', [(0, 1), (2.6, 2), (11.45, 1), (18.2, 3)], [11.4]),
    '2027-01-25': ('nico', '.', 'nico/aj/n1@0.15 nico/aj/n2@2.4 beba/aj/b1@6.4 nico/aj/n3@7.4 nico/aj/n4@13.0 beba/aj/b2@15.0 nico/aj/n5@19.15 beba/aj/b3@20.65 beba/aj/b4@22.7', 'curioso', [(0, 2), (10.0, 3), (12.9, 1), (22.6, 2)], [12.8, 20.55]),
}

if __name__ == '__main__':
    dia, video, salida = sys.argv[1:]
    x, voz, ids, estilo, partes, frenos = REELS[dia]
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().strip(','))
    pistas = f'public/estudio/{x}'
    guardar(musica(estilo, dur, partes, frenos, seed=int(dia[-2:])), f'{pistas}/musica.wav')
    ok = M.mezclar(video, salida, pistas, f'public/locucion/{voz}', [(i.split('@')[0], float(i.split('@')[1])) for i in ids.split()])
    sys.exit(0 if ok >= M.MINIMO else 1)
