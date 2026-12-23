"""Mide el ritmo de un video y arma la hoja para revisarlo como lo ve quien scrollea.

    python3 scripts/estudio/ritmo.py video.mp4 [salida.jpg]

Informa cortes, cambios visuales, tramos en los que casi no pasa nada y silencios de voz/sonido. La hoja muestra
arriba los primeros 2 segundos (cada 0,25 s) y abajo el video entero (cada 0,5 s) con su tiempo. No aprueba ni
rechaza: un video pausado puede tener pocos cortes y ser excelente. Señala dónde mirar.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

video = sys.argv[1]
salida = sys.argv[2] if len(sys.argv) > 2 else 'out/qc/' + os.path.basename(os.path.dirname(os.path.abspath(video))) + '-ritmo.jpg'
os.makedirs(os.path.dirname(salida) or '.', exist_ok=True)
FPS, W, H = 12, 90, 160
crudo = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo',
                        '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
q = np.frombuffer(crudo, np.uint8).reshape(-1, H, W, 3)
dur = len(q) / FPS
dif = np.abs(np.diff(q.astype(np.int16), axis=0)).mean((1, 2, 3))
# Corte: un salto grande y aislado respecto de sus vecinos.
cortes = [i + 1 for i in range(len(dif)) if dif[i] > 14 and dif[i] >= 2.2 * np.median(dif[max(0, i - 4):i + 5])]
cortes = [c for k, c in enumerate(cortes) if k == 0 or c - cortes[k - 1] > 3]
# Cambio acumulado: cuánto se aleja la imagen de la última que «contó». Cada vez que pasa el umbral, hubo algo nuevo.
eventos, ref = [0], q[0].astype(np.int16)
for i in range(1, len(q)):
    if np.abs(q[i] - ref).mean() > 9:
        eventos.append(i); ref = q[i].astype(np.int16)
marcas = eventos + [len(q)]
quietos = [(a / FPS, b / FPS) for a, b in zip(marcas, marcas[1:]) if (b - a) / FPS >= 2]
log = subprocess.run(['ffmpeg', '-i', video, '-af', 'silencedetect=n=-38dB:d=0.7', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
silencios = [(round(float(a), 1), round(float(d), 1)) for a, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', log)]
planos = [0, *[c / FPS for c in cortes], dur]
largo = max(zip(planos, planos[1:]), key=lambda p: p[1] - p[0])
print(json.dumps({'video': video, 'segundos': round(dur, 1), 'cortes': [round(c / FPS, 1) for c in cortes],
                  'cambios': len(eventos), 'segundos_por_cambio': round(dur / len(eventos), 2),
                  'plano_mas_largo': f'{largo[0]:.1f}-{largo[1]:.1f}', 'primer_cambio': round(marcas[1] / FPS, 2),
                  'tramos_quietos': [f'{a:.1f}-{b:.1f}' for a, b in quietos], 'silencios_fin_duracion': silencios}, ensure_ascii=False))

with tempfile.TemporaryDirectory() as t:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', 'fps=4,scale=162:288', '-q:v', '3', f'{t}/%04d.jpg'], check=True)
    fs = sorted(os.listdir(t))
    ims = [Image.open(f'{t}/{f}').convert('RGB') for f in fs]
inicio, resto = [(i, ims[i]) for i in range(min(8, len(ims)))], [(i, ims[i]) for i in range(0, len(ims), 2)]
COL = 12
filas = 1 + -(-len(resto) // COL)
hoja = Image.new('RGB', (COL * 166, filas * 306), '#111')
d = ImageDraw.Draw(hoja)
for fila0, grupo in ((0, inicio), (1, resto)):
    for k, (i, im) in enumerate(grupo):
        x, y = (k % COL) * 166, (fila0 + k // COL) * 306
        hoja.paste(im, (x, y + 16)); d.text((x + 4, y + 2), f'{i / 4:.2f} s', fill='#FFD84A' if fila0 == 0 else '#ddd')
hoja.save(salida, quality=88)
print(salida)
