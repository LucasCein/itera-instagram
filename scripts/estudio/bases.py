"""Bases de música para los Reels de las 19:00: public/music/base-<estilo>.mp3, 48 s cada una. Las usa scripts/pro/sound.mjs."""
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

from itera3d.musica import ESTILOS, guardar, musica


def hacer(k):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        guardar(musica(k, 48, [(0, 2), (8, 3), (24, 2), (32, 3)], seed=11), f.name)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-b:a', '128k', f'public/music/base-{k}.mp3'], check=True)
    return k


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        print(*ex.map(hacer, ESTILOS))
