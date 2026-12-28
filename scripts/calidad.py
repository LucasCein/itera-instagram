"""Control de calidad de un Reel antes de publicarlo (criterios en estrategia/calidad.md, límites en estrategia/config.json).

  python3 scripts/calidad.py DIA…                       mide queue/DIA/reel.mp4, su texto y su portada; escribe queue/DIA/calidad.json
  python3 scripts/calidad.py VIDEO.mp4                  lo mismo para un video suelto, sin escribir nada
  python3 scripts/calidad.py DIA --aprobar "nota"       después de verlo y escucharlo entero
  python3 scripts/calidad.py DIA --rechazar "motivo"    daily.mjs no lo publica

Deja en out/qc/DIA-seguro.jpg seis cuadros con las zonas que tapan los botones de Instagram, TikTok y Shorts.
Si el video cambia después de aprobado, la aprobación se cae sola.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(f'{RAIZ}/estrategia/config.json'))
L, DUR = C['calidad'], C['reels']['duracion']


def ff(*a):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *a], capture_output=True, text=True).stderr


def tramos(texto, nombre):
    """[(inicio, duración)] de blackdetect, freezedetect o silencedetect."""
    ini = [float(x) for x in re.findall(nombre + r'_start: ?(-?[\d.]+)', texto)]
    dur = [float(x) for x in re.findall(nombre + r'_duration: ?([\d.]+)', texto)]
    return list(zip(ini, dur))


def hoja(video, dur, salida):
    """Rojo: lo tapan los botones o el texto en alguna de las tres aplicaciones. Celeste: lo que se ve en la grilla del perfil (4:5 al centro)."""
    W, H, n = 270, 480, 6
    lienzo = Image.new('RGB', (W * n, H))
    for i in range(n):
        t = .3 if i == 0 else dur * i / n
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        q = Image.frombytes('RGB', (W, H), b)
        capa = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(capa)
        for z in ((0, 0, W, int(H * .115)), (0, int(H * .80), W, H), (int(W * .87), int(H * .42), W, int(H * .80))):
            d.rectangle(z, fill=(255, 40, 40, 70))
        m = int((H - W * 1.25) / 2)
        d.rectangle((1, m, W - 2, H - m), outline=(90, 200, 255, 200))
        q.paste(capa, (0, 0), capa)
        lienzo.paste(q, (i * W, 0))
    os.makedirs(os.path.dirname(salida), exist_ok=True)
    lienzo.save(salida, quality=88)


def medir(video, dia=None):
    errores, avisos = [], []
    info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', video], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in info['streams'] if s['codec_type'] == 'video')
    a = next((s for s in info['streams'] if s['codec_type'] == 'audio'), None)
    dur = float(info['format']['duration'])
    n, d = map(int, v['avg_frame_rate'].split('/'))
    fps = n / d
    if (v['width'], v['height']) != (L['ancho'], L['alto']):
        errores.append(f"mide {v['width']}×{v['height']} (tiene que ser {L['ancho']}×{L['alto']})")
    if v['codec_name'] != 'h264' or v['pix_fmt'] not in ('yuv420p', 'yuvj420p'):
        errores.append(f"formato de imagen {v['codec_name']} {v['pix_fmt']} (tiene que ser h264 yuv420p)")
    if not 23 <= fps <= 60:
        errores.append(f'{fps:.1f} cuadros por segundo (entre 23 y 60)')
    if not DUR['min'] <= dur <= DUR['max']:
        errores.append(f"dura {dur:.1f} s (entre {DUR['min']} y {DUR['max']})")
    with ThreadPoolExecutor(2) as ex:
        img = ex.submit(ff, '-i', video, '-an', '-vf', 'scale=270:-2,blackdetect=d=0.03:pix_th=0.1,freezedetect=n=0.0008:d=1.5', '-f', 'null', '-')
        son = ex.submit(ff, '-i', video, '-vn', '-af', 'ebur128=peak=true,silencedetect=n=-45dB:d=1', '-f', 'null', '-') if a else None
        img, son = img.result(), son.result() if son else ''
    negros = [(float(i), float(d)) for i, d in re.findall(r'black_start:([\d.]+).*?black_duration:([\d.]+)', img)]
    for i, d in negros:
        if d > L['negroMaximo'] or i < .2:
            errores.append(f'cuadro negro en {i:.2f} s durante {d:.2f} s')
    for i, d in tramos(img, 'freeze'):
        if d > L['quietoMaximo']:
            avisos.append(f'imagen quieta desde {i:.1f} s durante {d:.1f} s: ¿es a propósito?')
    # Arranque: cuántas veces cambia la imagen en los primeros 3 s, mirando 4 cuadros por segundo (estrategia/visualizaciones.md)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-t', '3', '-i', video, '-an', '-vf', 'fps=4,scale=54:96', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    q = [b[i:i + 5184] for i in range(0, len(b) - 5183, 5184)]
    cambios = sum(sum(abs(x - y) for x, y in zip(m, n)) / 5184 > 8 for m, n in zip(q, q[1:]))
    if cambios < L['cambiosArranque']:
        avisos.append(f'arranque quieto: {cambios} cambios en los primeros 3 s (buscar {L["cambiosArranque"]} o más, o que se sostenga por otra cosa)')
    lufs = pico = None
    if not a:
        errores.append('no tiene sonido')
    else:
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', son)[-1])
        pico = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', son)[-1])
        if not L['volumen'][0] <= lufs <= L['volumen'][1]:
            errores.append(f"volumen {lufs:.1f} LUFS (entre {L['volumen'][0]} y {L['volumen'][1]})")
        if pico > L['picoMaximo']:
            errores.append(f"pico de sonido {pico:.1f} dB (máximo {L['picoMaximo']})")
        for i, d in tramos(son, 'silence'):
            if d > L['silencioMaximo'] and i + d < dur - .3:
                avisos.append(f'silencio desde {i:.1f} s durante {d:.1f} s')
    if dia:
        cola = f'{RAIZ}/queue/{dia}'
        if not os.path.exists(f'{cola}/reel.txt'):
            errores.append('falta reel.txt')
        else:
            t = open(f'{cola}/reel.txt').read().strip()
            if len(t.split('\n')[0]) > L['primeraLinea']:
                avisos.append(f"la primera línea tiene {len(t.split(chr(10))[0])} letras: Instagram la corta cerca de las {L['primeraLinea']}")
            if len(t) > 2200:
                errores.append(f'el texto tiene {len(t)} letras (Instagram admite 2200)')
            if len(re.findall(r'#\w+', t)) > L['hashtags']:
                errores.append(f"más de {L['hashtags']} hashtags")
        if not os.path.exists(f'{cola}/portada.jpg'):
            errores.append('falta portada.jpg (node scripts/portada.mjs)')
        else:
            p = Image.open(f'{cola}/portada.jpg')
            if p.size != (L['ancho'], L['alto']) or p.format != 'JPEG' or os.path.getsize(f'{cola}/portada.jpg') > 8e6:
                errores.append(f'portada {p.format} {p.size}: tiene que ser JPEG 1080×1920 de menos de 8 MB')
    nombre = dia or os.path.basename(os.path.splitext(video)[0])
    hoja(video, dur, f'{RAIZ}/out/qc/{nombre}-seguro.jpg')
    medidas = {'duracion': round(dur, 2), 'cuadros': round(fps, 2), 'volumen': lufs, 'pico': pico, 'cambiosArranque': cambios}
    return medidas, errores, avisos


def huella(f):
    return hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]


def main():
    args, decision, nota = [], None, None
    it = iter(sys.argv[1:])
    for x in it:
        if x in ('--aprobar', '--rechazar'):
            decision, nota = x == '--aprobar', next(it, None)
            if not nota:
                sys.exit(f'{x} necesita una nota: qué se miró o qué está mal')
        else:
            args.append(x)
    mal = 0
    for x in args:
        dia = x if re.fullmatch(r'\d{4}-\d\d-\d\d', x) else None
        video = f'{RAIZ}/queue/{x}/reel.mp4' if dia else x
        f = f'{RAIZ}/queue/{x}/calidad.json'
        previo = json.load(open(f)) if dia and os.path.exists(f) else {}
        h = huella(video)
        if previo.get('video') == h and decision is not None and not previo.get('errores'):
            r = previo
        else:
            medidas, errores, avisos = medir(video, dia)
            r = {'video': h, 'aprobado': previo.get('aprobado') if previo.get('video') == h else None, 'fecha': None, 'nota': previo.get('nota') if previo.get('video') == h else None,
                 'medidas': medidas, 'errores': errores, 'avisos': avisos}
        if decision is not None:
            if decision and r['errores']:
                sys.exit(f"{x}: no se aprueba con errores: {'; '.join(r['errores'])}")
            r['aprobado'], r['nota'] = decision, nota
        r['fecha'] = datetime.now(timezone(timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
        if dia:
            json.dump(r, open(f, 'w'), ensure_ascii=False, indent=1)
        m = r['medidas']
        print(f"{x}: {m['duracion']} s · {m['volumen']} LUFS · pico {m['pico']} · {'ERRORES' if r['errores'] else 'medidas bien'} · revisión: {({None: 'pendiente', True: 'aprobado', False: 'rechazado'})[r['aprobado']]}")
        for e in r['errores']:
            print('   ERROR:', e)
        for e in r['avisos']:
            print('   aviso:', e)
        mal |= bool(r['errores'])
    sys.exit(mal)


if __name__ == '__main__':
    main()
