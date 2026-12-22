"""Mezcla final con niveles FIJOS: la voz manda, la música queda muy atrás y no sube en los silencios.

  python3 scripts/estudio/mezclar.py VIDEO.mp4 SALIDA.mp4 public/estudio/<x> public/locucion/<y> id@seg [id@seg …]

No usar loudnorm sobre la mezcla: en una sola pasada levanta la música en cada pausa de la voz.
Objetivos (LUFS integrados): voz -15 · efectos -29 · música -32.
"""
import re
import subprocess
import sys

VOZ, FX, MUS = -15.0, -29.0, -32.0


def lufs(args, filtro=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', *args, '-filter_complex' if len(args) > 2 else '-af', filtro + 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])


def main():
    video, salida, pistas, voces, *ids = sys.argv[1:]
    ids = [(i.split('@')[0], float(i.split('@')[1])) for i in ids]
    dur = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().strip(',')
    arch = [f'{voces}/{i}.wav' for i, _ in ids]
    ent = [x for a in arch for x in ('-i', a)]
    n = len(arch)
    gv = VOZ - lufs(ent, ''.join(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo[a{i}];' for i in range(n)) + ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1,')
    gf, gm = FX - lufs(['-i', f'{pistas}/fx.wav']), MUS - lufs(['-i', f'{pistas}/musica.wav'])
    f = f'[1:a]volume={gf:.2f}dB,alimiter=limit=0.16:level=0:attack=1:release=60[fx];[2:a]volume={gm:.2f}dB[mu];'
    for k, (_, t) in enumerate(ids):
        f += f'[{k + 3}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gv:.2f}dB,adelay={int(t * 1000)}:all=1[v{k}];'
    f += '[fx][mu]' + ''.join(f'[v{k}]' for k in range(n)) + f'amix=inputs={n + 2}:duration=longest:normalize=0,alimiter=limit=0.84:level=0,apad,atrim=0:{dur}[a]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', f'{pistas}/fx.wav', '-i', f'{pistas}/musica.wav', *ent, '-filter_complex', f,
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida], check=True)
    print(salida, f'voz {gv:+.1f} dB · fx {gf:+.1f} dB · música {gm:+.1f} dB · total {lufs(["-i", salida]):.1f} LUFS')


if __name__ == '__main__':
    main()
