"""Mezcla final: la voz manda siempre. La música acompaña y se corre sola cada vez que alguien habla.

  python3 scripts/estudio/mezclar.py VIDEO.mp4 SALIDA.mp4 public/estudio/<x> public/locucion/<y> id@seg [id@seg …]

public/estudio/<x> tiene fx.wav y musica.wav (itera3d/musica.py). Objetivos (LUFS): voz -15 · efectos -29 · música -22,5 sola y -32
debajo de la voz, con un hueco de ecualización donde vive la voz. La baja empieza 0,18 s antes de cada frase y solo vuelve en pausas
de más de 0,7 s, para que no «respire». Al final imprime cuántos dB queda la voz por encima de la música en la zona de las palabras
(300-4000 Hz): si da menos de 18 baja la música sola hasta llegar; también muestra
el peor tramo (el 10 % de ventanas de 0,4 s donde la música queda más cerca). No usar loudnorm sobre la mezcla.
"""
import re
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
VOZ, FX, MUS, BAJA, MINIMO = -15.0, -29.0, -22.5, 9.5, 18.0


def lufs(x):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, SR, x.T.astype(np.float32))
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f.name, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])


def leer(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).T.astype(np.float64)


def banda(x, a, b):
    return sosfilt(butter(2, (a, b), 'bandpass', fs=SR, output='sos'), x)


def limitar(x, techo, suelta=.06):
    pico = np.abs(x).max(0)
    w = int(.004 * SR)
    m = np.lib.stride_tricks.sliding_window_view(np.pad(pico, (0, w)), w + 1).max(1)   # mira 4 ms adelante
    g = np.minimum(1, techo / np.maximum(m, 1e-9))
    paso, k, act = 480, np.exp(-480 / SR / suelta), 1.0
    gb = np.array([g[i:i + paso].min() for i in range(0, len(g), paso)])
    for i, v in enumerate(gb):
        act = v if v < act else 1 - (1 - act) * k if 1 - (1 - act) * k < v else v
        gb[i] = act
    gg = np.interp(np.arange(len(g)), np.arange(len(gb)) * paso, gb)
    return np.clip(x * np.minimum(g, gg), -techo, techo)


def mezclar(video, salida, pistas, voces, ids):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().strip(','))
    n = int(dur * SR)

    def caber(x):
        return np.pad(x[:, :n], ((0, 0), (0, max(0, n - x.shape[1]))))
    tomas = [(leer(f'{voces}/{i}.wav'), t) for i, t in ids]
    gv = 10 ** ((VOZ - lufs(np.concatenate([a for a, _ in tomas], 1))) / 20)
    voz, habla = np.zeros((2, n)), np.zeros(n)
    for a, t in tomas:
        i = int(t * SR)
        a = a[:, :n - i] * gv
        voz[:, i:i + a.shape[1]] += a
    voz = limitar(voz, .84)
    fx = caber(leer(f'{pistas}/fx.wav'))
    fx = limitar(fx * 10 ** ((FX - lufs(fx)) / 20), .16)
    mu = caber(leer(f'{pistas}/musica.wav'))
    mu *= 10 ** ((MUS - lufs(mu)) / 20)
    # dónde se habla: ventanas de 20 ms
    v = 960
    e = np.array([np.sqrt(np.mean(voz[:, i:i + v] ** 2)) for i in range(0, n, v)])
    on = e > 10 ** (-42 / 20)
    k = np.flatnonzero(on)
    for a, b in zip(k[:-1], k[1:]):
        if (b - a) * .02 < .7:
            on[a:b] = True
    k = np.flatnonzero(on)
    for a in k:
        on[max(0, a - 9):a] = True                                             # se adelanta 0,18 s
    habla = np.interp(np.arange(n), (np.arange(len(on)) + .5) * v, np.convolve(np.pad(on.astype(float), 6, 'edge'), np.hanning(13) / np.hanning(13).sum(), 'valid'))
    pocket = np.stack([banda(c, 1000, 3800) for c in mu])
    m = habla > .95
    vb, solo = np.stack([banda(c, 300, 4000) for c in voz]), mu - .42 * habla * pocket
    extra = 0.0
    for _ in range(3):
        mu = solo * 10 ** (-(BAJA + extra) * habla / 20)
        mb = np.stack([banda(c, 300, 4000) for c in mu])
        ventaja = 20 * np.log10(np.sqrt(np.mean(vb[:, m] ** 2) / np.mean(mb[:, m] ** 2)))
        if ventaja >= MINIMO:
            break
        extra += MINIMO + .1 - ventaja
    w = int(.4 * SR)
    tramos = [10 * np.log10(np.mean(vb[:, i:i + w] ** 2) / np.mean(mb[:, i:i + w] ** 2)) for i in range(0, n - w, w) 
              if m[i:i + w].all() and np.mean(e[i // v:(i + w) // v] > 10 ** (-32 / 20)) > .7]       # solo donde de verdad se está hablando
    peor = np.percentile(tramos, 10)
    x = limitar(voz + fx + mu, .84)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, SR, x.T.astype(np.float32))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', f.name, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-ar', str(SR), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida], check=True)
    print(f'{salida} · total {lufs(x):.1f} LUFS · voz {ventaja:.1f} dB por encima de la música (peor tramo {peor:.1f}) · {"OK" if ventaja >= MINIMO else "MAL: la música tapa"}', flush=True)
    return ventaja


if __name__ == '__main__':
    video, salida, pistas, voces, *ids = sys.argv[1:]
    sys.exit(0 if mezclar(video, salida, pistas, voces, [(i.split('@')[0], float(i.split('@')[1])) for i in ids]) >= MINIMO else 1)
