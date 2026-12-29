"""Ajusta el ritmo de una locución sin volver a generarla: acorta las pausas largas y, si hace falta, la apura apenas (sin cambiar el tono).
Uso: voz_ajustar.py <nombre> [pausa máxima s] [tempo]   → public/locucion/<nombre>/aj/<id>.wav. Imprime dónde empieza cada frase, para sincronizar."""
import glob, json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
x = sys.argv[1]; tope = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3; tempo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
d = f'public/locucion/{x}'; os.makedirs(f'{d}/aj', exist_ok=True)
guion = {l['id']: l['text'] for l in json.load(open(f'locucion/{x}.json'))['lines']} if os.path.exists(f'locucion/{x}.json') else {}
for f in sorted(glob.glob(f'{d}/*.wav')):
    sr, a = wavfile.read(f)
    log = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=n=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    g = [float(v) for v in re.findall(r'silence_(?:start|end): ([\d.]+)', log)]
    partes, p, t, marcas = [], 0, 0.0, [0.0]
    for ini, fin in zip(g[::2], g[1::2]):
        sobra = max(0, fin - ini - tope); medio = (ini + fin) / 2
        i, j = int((medio - sobra / 2) * sr), int((medio + sobra / 2) * sr)
        tramo = a[p:i].astype(np.float32).copy()
        if sobra:                                                       # funde 8 ms a cada lado del corte
            n = min(int(sr * .008), len(tramo)); tramo[-n:] *= np.linspace(1, 0, n)
        partes.append(tramo); t += sobra; marcas += [round((ini + min(sobra, 0) - (t - sobra)) / tempo, 2), round((fin - t) / tempo, 2)]; p = j
    partes.append(a[p:].astype(np.float32)); y = np.concatenate(partes)
    tmp = f'{d}/aj/_t.wav'; wavfile.write(tmp, sr, y.astype(np.int16))
    out = f'{d}/aj/{os.path.basename(f)}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'atempo={tempo}', out], check=True); os.remove(tmp)
    print(os.path.basename(f)[:-4], 'dura', round(len(y) / sr / tempo, 2), '· frases', ' | '.join(f'{a}–{b}' for a, b in zip(marcas[::2], marcas[1::2] + [round(len(y) / sr / tempo, 2)])))
    letras = len(guion.get(os.path.basename(f)[:-4], ''))
    if letras > 20 and letras / (len(y) / sr / tempo) < 9.5: print('   AVISO: muy larga para su texto; puede haber dicho la frase dos veces o agregado un sonido. Mirar el espectro y recortar en aj/.')
